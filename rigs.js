import * as T from 'three'
import { clear, canal } from './layout.js'
import { vehicle, voxels } from './world.js'

const ink = '#10152c',
  steel = '#445775',
  glass = '#244170',
  ice = '#9cfaff',
  white = '#efffff'
const specs = [
  [
    'crane',
    'Mag Crane',
    '#ffbd32',
    -246,
    -436,
    18,
    'Lift cargo',
    'Lift a street object within 7 m. Press G again to drop it ahead.',
  ],
  [
    'drill',
    'Bore Rig',
    '#fb683f',
    467,
    -65,
    19,
    'Drill ore',
    'Stop within 6 m of a gold seam. G marks the nearest seam when out of range.',
  ],
  [
    'tow',
    'Tow Truck',
    '#47d7ff',
    -42,
    481,
    23,
    'Winch car',
    'Hook a parked vehicle within 11 m behind you. Press G to release.',
  ],
  [
    'dozer',
    'Bulldozer',
    '#bbe34b',
    351,
    -416,
    16,
    'Blade shove',
    'Press G to shove loose objects with the power blade. Use [ and ] to lower and raise it.',
  ],
  [
    'service',
    'Grid Medic',
    '#65ffd1',
    -450,
    -284,
    25,
    'Repair pulse',
    'Restore nearby vehicles and restart a failed grid within 10 m.',
  ],
  [
    'hopper',
    'Springtail',
    '#f480ff',
    124,
    -433,
    31,
    'Jump',
    'Launch over traffic. Steer toward an open landing.',
  ],
  [
    'excavator',
    'Excavator',
    '#db983f',
    338,
    -427,
    13,
    'Scoop cargo',
    'Use [ and ] to lower and raise the bucket. Press G to scoop loose cargo or dump it.',
  ],
]
export function buildFleet() {
  // Park across the canal from the bridge contract’s loading area.
  const shoreline=[39,81,-47,-89].map(x=>[x,canal(x)+14])
    .find(([x,z])=>clear(x,z,2.7)&&clear(x,2*canal(x)-z,1.3))
  const additions=[
    ['foam','Foam tender','#e35f58',-443,-284,22,'Foam cannon','Aim the truck at a fire within 20 m and press G to put it out.'],
    ...(shoreline?[['amphibious','Mudskipper','#35b4aa',...shoreline,20,'Deploy pontoons','Press G to deploy pontoons before driving down a slipway. Retract them on shore.']]:[]),
  ]
  return [...specs,...additions].map(([tool, name, paint, x, z, top, action, help]) => {
    const car = vehicle(x, z, name)
    Object.assign(car, { tool, top, action, help, taken: true, light: paint, ready: 0, reinforced: top < 22 })
    car.sensor.visible = false
    const crawler = tool === 'drill' || tool === 'dozer' || tool === 'excavator'
    const hopper = tool === 'hopper'
    const hull = voxels(0.12, (f) => {
      f(-8, 3, -19, 16, 5, 38, ink)
      f(-8, 6, -18, 16, 3, 36, paint)
      for (const s of [-1, 1]) {
        const side = s < 0 ? -10 : 7
        if (crawler) {
          f(side, 0, -16, 3, 7, 32, ink)
          for (let j = -16; j < 16; j += 3) f(side, 1, j, 3, 7, 1, steel)
        } else
          for (const j of hopper ? [-12, 12] : [-12, 6, 13]) {
            f(side, 0, j - 2, 3, 7, 5, ink)
            f(side, 1, j - 3, 3, 5, 7, ink)
            f(side, 2, j - 1, 3, 3, 3, paint)
            f(side, 7, j - 3, 3, 1, 7, steel)
          }
        f(s < 0 ? -8 : 4, 6, -20, 4, 2, 1, ice)
        f(s < 0 ? -8 : 4, 5, 19, 4, 2, 1, '#ff334c')
        for (let j = 0; j < 4; j++) f(s < 0 ? -9 : 8, 8, 2 + j * 4, 1, 2, 2, white)
      }
      const cab = crawler ? 0 : -11
      const high = hopper ? 6 : 10
      f(-7, 9, cab - 6, 14, high, 13, glass)
      f(-7, 9, cab - 6, 14, 2, 13, paint)
      f(-6, 9 + high - 2, cab - 6, 8, 1, 1, ice)
      for (const a of [-7, 6]) f(a, 9, cab - 6, 1, high, 13, steel)
      f(-7, 9 + high, cab - 6, 14, 1, 13, paint)
      if (!hopper) f(-3, 10 + high, cab - 1, 6, 1, 2, '#ff973e')
      if (tool === 'service') {
        f(-9, 8, -4, 18, 12, 22, white)
        f(-9, 12, -4, 18, 3, 22, paint)
        f(-7, 20, -2, 14, 1, 18, ink)
        f(-2, 21, 1, 4, 1, 12, paint)
        f(-6, 21, 5, 12, 1, 4, paint)
      }
      if (tool === 'tow') {
        for (const a of [-6, 4]) for (let i = 0; i < 9; i++) f(a, 9 + i, 3 + i, 2, 3, 3, paint)
        f(-6, 18, 11, 12, 3, 3, steel)
        for (let i = -4; i <= 4; i += 2) f(i, 17, 10, 1, 5, 5, ink)
        f(-2, 7, 18, 4, 3, 3, paint)
      }
      if (tool === 'crane') {
        f(-6, 9, 2, 12, 4, 13, steel)
        f(-4, 13, 4, 8, 6, 8, paint)
      }
      if (crawler) {
        f(-7, 9, 8, 14, 4, 9, steel)
        for (let i = 0; i < 4; i++) f(-6, 13, 9 + i * 2, 12, 1, 1, ink)
        for (const a of [-7, 5]) f(a, 8, -21, 2, 2, 15, paint)
      }
      if (hopper) {
        for (const a of [-9, 5]) {
          f(a, 9, -2, 4, 4, 21, steel)
          for (let i = 0; i < 4; i++) f(a, 13, i * 4, 4, 2, 2, ice)
          f(a, 11, 14, 4, 6, 3, paint)
        }
        f(-10, 16, 14, 20, 2, 4, paint)
      }
    })
    car.g.children[0].geometry = hull.geometry
    const toolMount = new T.Group()
    car.g.add(toolMount)
    car.mount = toolMount
    if (tool === 'crane') {
      toolMount.position.set(0, 2.1, 0.96)
      toolMount.add(
        voxels(0.12, (f) => {
          for (let j = 0; j < 20; j++) f(-2, j, -2 * j, 4, 4, 5, j % 5 === 0 ? ink : paint)
          f(-1, 20, -41, 2, 2, 9, white)
          f(-4, -2, 2, 8, 4, 7, steel)
        }),
      )
      car.cable = voxels(0.12, (f) => f(0, -8, 0, 1, 8, 1, white))
      car.cable.position.set(0, 4.52, -3.84)
      car.g.add(car.cable)
      car.magnet = voxels(0.12, (f) => {
        f(-4, 0, -4, 8, 2, 8, ink)
        f(-3, 2, -3, 6, 1, 6, paint)
        f(-4, 0, -4, 8, 1, 8, ice)
      })
      car.g.add(car.magnet)
    }
    if (tool === 'drill') {
      toolMount.position.set(0, 1, -1.84)
      toolMount.add(
        voxels(0.12, (f) => {
          for (let i = 0; i < 7; i++) {
            const r = 7 - i
            f(-r, -r, -2 * i, 2 * r, 2 * r, 2, i % 2 ? steel : white)
            f(-r, 0, -2 * i, 2 * r, 1, 2, paint)
          }
        }),
      )
    }
    if (tool === 'dozer') {
      toolMount.position.set(0, 0.15, -2.36)
      toolMount.add(
        voxels(0.12, (f) => {
          f(-13, 0, -1, 26, 10, 2, paint)
          f(-13, 0, -3, 26, 2, 4, steel)
          for (let x = -13; x < 13; x += 4) f(x, 6, -2, 2, 4, 1, ink)
          for (let x of [-13, 11]) f(x, 0, -4, 2, 10, 4, paint)
        }),
      )
    }
    if (tool === 'excavator') {
      toolMount.position.set(0, 1.65, -1.3)
      toolMount.rotation.x = -.3
      toolMount.add(voxels(.12, f => {
        for (const x of [-5, 3]) {
          f(x, 0, -22, 2, 4, 23, paint)
          f(x, -1, -22, 2, 1, 23, steel)
          f(x, 4, -14, 2, 1, 12, steel)
        }
        f(-5, 0, -22, 10, 4, 3, ink)
      }))
      car.bucket = new T.Group()
      car.bucket.position.z = -2.64
      car.bucket.add(voxels(.12, f => {
        f(-8, -2, -6, 16, 2, 10, steel)
        f(-8, 0, 2, 16, 5, 2, paint)
        for (const x of [-8, 6]) f(x, 0, -5, 2, 4, 7, paint)
        for (let x = -7; x <= 6; x += 3) f(x, -2, -8, 2, 2, 3, white)
      }))
      toolMount.add(car.bucket)
    }
    if (tool === 'service')
      toolMount.add(
        voxels(0.12, (f) => {
          for (const x of [-8, 6]) f(x, 21, 14, 2, 2, 4, ice)
        }),
      )
    if(tool==='foam'){
      toolMount.add(voxels(.12,f=>{
        f(-7,8,-3,14,9,21,paint)
        f(-7,11,0,14,2,17,white)
        f(-3,17,2,6,3,7,steel)
        f(-2,20,-12,4,3,19,ink)
        f(-3,19,-13,6,5,3,white)
      }))
    }
    if(tool==='amphibious'){
      car.floatPods=[-1,1].map(side=>{
        const pod=voxels(.12,f=>{
          f(-3,0,-15,6,5,30,paint)
          f(-3,4,-12,6,1,24,white)
          f(-2,1,-17,4,3,2,steel)
        })
        pod.position.set(side, .76, 0)
        toolMount.add(pod)
        return pod
      })
    }
    if (hopper)
      toolMount.add(
        voxels(0.12, (f) => {
          for (const x of [-9, 5]) for (let i = 0; i < 4; i++) f(x, -i * 2, 5, 4, 1, 8, i % 2 ? paint : ice)
        }),
      )
    return car
  })
}
