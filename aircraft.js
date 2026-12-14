import { gameplayView } from './viewBounds.js'
import { scene, vehicle, voxels, dist } from './world.js'
import { streets } from './roads.js'
import { lines } from './rail.js'

const ink = '#12152e',
  metal = '#465276',
  glass = '#295887',
  ice = '#a6ffff'

// Pod positions and fuselage share a 12 cm grid. The pods tuck in for street travel.
function buildCraft(type, x, z, height, yaw, thrust) {
  const swift = type === 'Swift'
  const paint = swift ? '#ff503c' : '#ffc12b',
    light = swift ? '#76ffef' : '#c897ff'
  const hull = voxels(0.12, (f) => {
    f(-5, 2, -16, 10, 5, 33, ink)
    for (const s of [-1, 1]) {
      f(s < 0 ? -8 : 6, 0, -13, 2, 3, 27, metal)
      f(s < 0 ? -9 : 6, 3, -14, 3, 2, 29, light)
    }
    if (swift) {
      for (let i = 0; i < 6; i++) {
        const w = 3 + i
        f(-w, 5, -19 + i * 2, 2 * w, 4, 36 - i * 2, paint)
        f(-4, 9 + i, -12 + i * 2, 8, 1, 18 - i * 2, glass)
        f(-3, 9 + i, -12 + i * 2, 3, 1, 1, ice)
        for (const s of [-1, 1]) {
          f(s < 0 ? -9 - i : 8 + i, 7, 1 + i * 2, 1, 2, 13 - i * 2, i === 5 ? light : paint)
          f(s < 0 ? -7 : 5, 9 + i, 10 + i, 2, 1, 8 - i, i === 5 ? light : ink)
        }
      }
      f(-3, 14, -2, 6, 1, 7, ink)
      f(-2, 9, 6, 4, 1, 10, metal)
      for (let i = 0; i < 4; i++) f(-2, 10, 7 + i * 2, 4, 1, 1, light)
    } else {
      f(-9, 5, -16, 18, 9, 34, paint)
      f(-9, 9, -16, 18, 5, 32, ink)
      f(-8, 9, -17, 16, 4, 1, glass)
      f(-7, 12, -17, 10, 1, 1, ice)
      for (let i = 0; i < 5; i++) f(-9, 10, -13 + i * 6, 18, 3, 4, glass)
      f(-8, 14, -14, 16, 1, 30, '#fff4ce')
      f(-5, 15, -9, 10, 1, 21, metal)
      for (let i = 0; i < 5; i++) f(-4, 16, -7 + i * 4, 8, 1, 2, ink)
      f(-4, 15, -13, 8, 2, 2, light)
    }
    for (const s of [-1, 1]) {
      f(s < 0 ? -7 : 3, 6, -17, 4, 2, 2, ice)
      f(s < 0 ? -7 : 3, 6, 17, 4, 2, 2, '#ff2277')
    }
  })
  const pod = voxels(0.12, (f) => {
    const d = swift ? 8 : 5
    f(-2, -2, -d, 4, 4, d * 2, ink)
    f(-3, -1, 1 - d, 6, 2, d * 2 - 2, paint)
    f(-2, -2, 2 - d, 4, 1, d * 2 - 4, light)
    f(-1, 2, 2 - d, 2, 1, d * 2 - 4, metal)
    f(-1, -1, d, 2, 2, 1, light)
  })
  const pad = { x, z }
  const car = vehicle(pad.x, pad.z, type)
  car.g.children[0].geometry = hull.geometry
  car.sensor.visible = false
  const pods = []
  for (const side of [-1, 1])
    for (const offset of swift ? [0] : [-10, 10]) {
      const mesh = pod.clone()
      car.g.add(mesh)
      pods.push({ mesh, side, offset })
    }
  return Object.assign(car, { canFly: true, taken: true, height, yaw, thrust, home: pad, pods, light })
}

// The public lots use separate physical vehicles. A delivery or a race
// should never remove the craft someone just saw in a parking bay.
export const parkingSites = [
  ['Foundry',35,9], ['West',-100,-8], ['East',118,-60], ['Canal',90,130],
]
function publicParking() {
  const paint = voxels(.2, f => {
    f(-28,0,-18,56,1,36,'#273451')
    for (const x of [-27,0,26]) f(x,1,-17,1,1,34,ice)
    for (const center of [-15,15]) {
      const color = center < 0 ? '#3dfff4' : '#ffc12b'
      for (const z of [-17,16]) f(center-9,1,z,18,1,1,color)
      for (const side of [-1,1]) for (let z=-14;z<15;z+=5)
        f(center+(side<0?-11:10),1,z,1,1,2,color)
    }
  })
  paint.scale.y = .14
  const sign = voxels(.2, f => {
    f(-1,0,0,2,12,1,metal)
    f(-5,12,0,10,12,1,ink)
    for (const z of [-1,1]) {
      f(-3,14,z,1,8,1,ice)
      f(-2,21,z,5,1,1,ice)
      f(-2,17,z,5,1,1,ice)
      f(2,18,z,1,3,1,ice)
      f(-5,12,z,10,1,1,'#23ebe4')
    }
  })
  return parkingSites.map(([label,x,z]) => {
    const pad = paint.clone(), beacon = sign.clone()
    pad.position.set(x,.023,z)
    beacon.position.set(x,0,z-3.4)
    scene.add(pad,beacon)
    const bays = [buildCraft('Swift',x-3,z,7.2,2.15,16),buildCraft('Atlas',x+3,z,5.4,1.22,8)]
    return {name:'Flight parking • '+label,x,z,bays,pad,beacon}
  })
}

export function flightService() {
  const lots = [], roofLots=[], publicFleet = []
  function openLots(attachBody) {
    lots.push(...publicParking())
    publicFleet.push(...lots.flatMap(lot=>lot.bays))
    for (const craft of publicFleet) attachBody(craft)
    all.push(...publicFleet)
  }
  function parked(lot) {
    return publicFleet.filter(c=>!c.altitude && !c.flying && !c.burning &&
      Math.abs((c.supportY||0)-(lot.roof?.h||0))<.15 && dist(c,lot)<5.5)
  }
  const fleet = [buildCraft('Swift', 16, 8, 7.2, 2.15, 16), buildCraft('Atlas', 18, -34, 5.4, 1.22, 8)]
  // Civilian flights follow the wide avenues above player airspace. Parallel
  // outbound and return lanes join in a semicircle at either terminus.
  const flights = []
  for (const street of streets.filter((s) => s.r >= 6 && !s.loop && s.points.length > 120)) {
    const length = street.points.length - 17
    const count = Math.ceil(length / 95)
    for (let i = 0; i < count; i++) {
      const craft = fleet[i % 2]
      const g = craft.g.children[0].clone()
      craft.pods.forEach(({ mesh, side, offset }) => {
        const fan = mesh.clone()
        fan.position.set(side * 1.52, 0.88, offset * 0.12)
        g.add(fan)
      })
      g.visible = false
      scene.add(g)
      flights.push({ g, street, length, phase: i / count, alt: 10 + (streets.indexOf(street) % 3) * 3 })
    }
  }
  const all = [...fleet]
  function openRoofLots(roofs,attachBody){
    for(const roof of roofs){
      const {cx,cz,h}=roof
      const craft=buildCraft('Swift',cx-3.5,cz-4,7.2,2.15,16)
      Object.assign(craft,{platform:roof,supportY:h})
      craft.g.position.y=h
      attachBody(craft)
      const pad=voxels(.25,f=>{
        for(const x of [-10,10])f(x,0,-12,1,1,25,'#57d5cb')
        for(const z of [-12,12])f(-10,0,z,21,1,1,'#57d5cb')
        f(-4,0,-5,1,1,11,ice); f(4,0,-5,1,1,11,ice); f(-4,0,0,9,1,1,ice)
      })
      pad.scale.y=.12
      pad.position.set(craft.x,h+.019,craft.z)
      scene.add(pad)
      const landing={x:cx+3.6,z:cz+2.9,h}
      const shuttle=flights[roofLots.length]
      if(shuttle)shuttle.pad=landing
      roofLots.push({name:'Rooftop flight parking',x:craft.x,z:craft.z,roof,pad,landing,bays:[craft]})
      publicFleet.push(craft)
      all.push(craft)
    }
  }
  function draw(t, p, hidden, reach=0, view=gameplayView) {
    for (const lot of lots) {
      lot.pad.visible = lot.beacon.visible = !hidden && dist(lot,p)<Math.max(85,reach)
    }
    for(const lot of roofLots)lot.pad.visible=!hidden&&view.contains(lot.x,lot.roof.h,lot.z,5)
    for (const craft of all) {
      const blend = (craft.altitude || 0) / craft.height
      for (const { mesh, side, offset } of craft.pods) {
        mesh.position.set(side * (1.14 + 0.42 * blend), 0.72 + 0.16 * blend, offset * 0.12)
        mesh.rotation.z = (side * (1 - blend) * Math.PI) / 2
        mesh.rotation.x = blend * (Math.min(0.35, (craft.speed || 0) * 0.014) - (craft.pitch || 0) + side * (craft.bank || 0) * .32)
      }
    }
    for (const { g, street, length, phase, alt, pad } of flights) {
      if(pad){
        const cycle=(t+phase*18)%48
        const approach=Math.min(1,cycle/7), leave=Math.max(0,Math.min(1,(cycle-34)/8))
        const travel=approach<1?1-approach:leave
        const horizontal=Math.max(0,(travel-.36)/.64)
        const progress=horizontal*horizontal*(3-2*horizontal)
        const y=pad.h+Math.min(1,travel/.36)*24
        const x=pad.x+(leave>0?1:-1)*progress*65
        const z=pad.z+progress*28
        g.visible=!hidden&&cycle<42&&view.contains(x,y+1,z,4)
        if(g.visible){
          g.position.set(x,y,z)
          g.rotation.set(.03*progress,Math.PI*.5*(leave>0?1:-1),0)
        }
        continue
      }
      const radius = 2.5,
        half = length + Math.PI * radius
      const d = (t * 14 + phase * 2 * half) % (2 * half)
      const sign = d < half ? 1 : -1,
        u = d % half
      const angle = Math.max(0, u - length) / radius
      const at = 8 + (sign === 1 ? Math.min(u, length) : Math.max(0, length - u))
      const a = street.points[Math.floor(at)],
        b = street.points[Math.floor(at) + 1]
      const yaw = Math.atan2(b.x - a.x, b.z - a.z)
      const x = a.x + (b.x - a.x) * (at % 1) + sign * radius * Math.cos(yaw - angle)
      const z = a.z + (b.z - a.z) * (at % 1) - sign * radius * Math.sin(yaw - angle)
      // Rise gradually to clear the roof of a passing train.
      let height = alt
      for (const line of lines) {
        const gap = Math.max(line.start - x, x - line.end, Math.abs(z - line.z))
        const lift = Math.min(1, Math.max(0, (25 - gap) / 17))
        height += Math.max(0, line.height + 5 - alt) * lift * lift * (3 - 2 * lift)
      }
      g.visible = !hidden && (Math.hypot(p.x - x, p.z - z) < Math.max(55,reach) || view.contains(x,height+1,z,4))
      if (!g.visible) continue
      g.position.set(x, height + 0.16 * Math.sin(t * 2 + phase * 6), z)
      g.rotation.set(0.05, yaw - angle + (sign === 1 ? Math.PI : 0), -.32 * Math.sin(angle), 'YXZ')
    }
  }
  return { fleet, draw, flights, openLots, openRoofLots, lots, roofLots, parked, publicFleet }
}
