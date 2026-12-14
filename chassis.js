import { nearby, local, covers, openAt, roofBelow } from './exteriors.js'
import { dry } from './frontier.js'
import { pilot, stopShell } from './handling.js'
import { canLink, requirement, targetLevel } from './links.js'
import { shellUnit as size } from './render-grid.js'
import { curbs } from './roads.js'
import * as T from 'three'
import { scene, voxels, bots, blocks, dist } from './world.js'
import { clear, level, canal, streetFloor, streetOpen, waterDepth, inCanal } from './layout.js'
import { lineOpen } from './navigation.js'

const ink = '#0b102b',
  alloy = '#485576',
  white = '#eaffff',
  sun = '#ffce31',
  ice = '#2efbea',
  rose = '#ff3168'
const colors = { Roller: '#aaff37', Kite: '#ffab28', Weaver: '#ff56ce' }
export const specs = {
  Roller: ['U by Vale to carry • Space high jump • G turbo', 'Turbo'],
  Kite: ['Fly over canals • collect gold mail at 7 m', 'Rise'],
  Weaver: ['Repair pink wall panels • S descends to street • G grips', 'Grip'],
}
function model(role) {
  const body = new T.Group(),
    color = colors[role],
    wheel = role === 'Roller',
    fly = role === 'Kite'
  body.add(
    voxels(size, (f) => {
      // Chamfered armor, heat sinks, split optical strip and a service hatch.
      const width = wheel ? 7 : fly ? 6 : 8
      for (let y = 0; y < 11; y++) {
        const w = width - Math.max(0, Math.abs(y - 5) - 3)
        f(-w, y, -7, w * 2, 1, 14, y < 3 ? alloy : y === 7 ? white : color)
        f(1 - w, y, -9, 2 * w - 2, 1, 2, ink)
      }
      f(-4, 3, -10, 8, 5, 1, alloy)
      f(-4, 4, -11, 8, 3, 1, ink)
      for (let s of [-1, 1]) {
        const x = s < 0 ? -3 : 1
        f(x, 5, -12, 2, 2, 1, fly ? rose : ice)
        f(s < 0 ? -5 : 3, 2, 7, 2, 6, 2, ink)
        f(s < 0 ? -5 : 3, 3, 9, 2, 2, 1, rose)
      }
      f(-4, 11, -4, 8, 1, 9, ink)
      for (let j = 0; j < 4; j++) f(-3, 12, -3 + j * 2, 6, 1, 1, j === 0 ? ice : alloy)
      if (wheel) {
        f(-10, 6, 7, 20, 2, 3, ink)
        f(-10, 8, 7, 20, 1, 2, color)
        f(-2, 10, -8, 4, 2, 4, white)
      } else if (fly) {
        f(-17, 4, -3, 34, 2, 7, alloy)
        f(-12, 6, -1, 24, 1, 3, white)
        for (let x of [-12, 12])
          for (let a = -8; a <= 8; a++)
            for (let b = -8; b <= 8; b++) {
              const d = Math.hypot(a, b)
              if (d >= 5.5 && d <= 7.1) f(x + a, 6, b, 1, 3, 1, d > 6.25 ? color : ink)
              if (d > 5.5 && d <= 6.25) f(x + a, 9, b, 1, 1, 1, ice)
            }
      } else {
        for (const x of [-6, 5]) {
          f(x, 7, -6, 1, 9, 1, alloy)
          f(x - 1, 15, -7, 3, 2, 3, ice)
        }
        for (let i = 0; i < 5; i++) f(-5 + i, 11, 6 - i, 10 - i * 2, 1, 1, sun)
      }
    }),
  )
  for (const s of [-1, 1]) {
    if (fly) {
      const fan = voxels(size, (f) => {
        for (let i = -5; i <= 5; i++) f(i, 0, i < 0 ? -1 : 0, 1, 1, 2, white)
        f(-1, 0, -1, 3, 2, 3, ink)
      })
      fan.geometry.translate(-size / 2, 0, -size / 2)
      fan.position.set((12 * s + 0.5) * size, 8 * size, 0.5 * size)
      body.add(fan)
    } else if (wheel) {
      for (const z of [-6, 6]) {
        const tire = voxels(size, (f) => {
          for (let y = -5; y <= 5; y++)
            for (let v = -5; v <= 5; v++) {
              const d = Math.hypot(y, v)
              if (d < 5.35)
                f(-3, y, v, 6, 1, 1, d > 4 ? ink : d > 3 ? color : Math.abs(y) < 1 ? white : alloy)
            }
        })
        // Voxel coordinates mark cell corners. Centre the hub on the axle.
        tire.geometry.translate(0, -size / 2, -size / 2)
        tire.position.set(s * 9 * size, 2 * size, z * size)
        body.add(tire)
      }
    } else {
      for (let k = -1; k <= 1; k++) {
        const leg = voxels(size, (f) => {
          for (let j = 0; j < 10; j++) {
            const h = j < 5 ? j : 4 - (j - 4) * 2
            f(s * j - 1, h, -1, 3, 3, 3, j === 5 ? white : j < 5 ? alloy : color)
          }
          f(9 * s - 1, -8, -2, 3, 2, 4, ink)
          f(9 * s - 1, -7, -2, 3, 1, 4, ice)
        })
        leg.position.set(s * 6 * size, 2 * size, k * 6 * size)
        body.add(leg)
      }
    }
  }
  return body
}
const templates = Object.fromEntries(Object.keys(colors).map((r) => [r, model(r)]))
const up = new T.Vector3(0, 1, 0)
const face = (b) => b.z + 9.75 * b.sz + 0.8
function facade(b, u) {
  const d = 9.75 * b.sz + 0.8,
    c = Math.cos(b.turn),
    s = Math.sin(b.turn)
  return { x: b.x + c * u + s * d, z: b.z - s * u + c * d }
}
// Each face owns half of each adjacent arc. Measure travel in metres so
// crossing a seam costs the same distance at every frame rate.
const radius = 0.8
const halfArc = (radius * Math.PI) / 4
function frame(b, side) {
  const a = b.turn + (side * Math.PI) / 2
  return {
    c: Math.cos(a),
    s: Math.sin(a),
    w: 9.75 * (side % 2 ? b.sz : b.sx) + halfArc,
    d: 9.75 * (side % 2 ? b.sx : b.sz),
  }
}
function offset(o, b, side) {
  const { c, s, w, d } = frame(b, side)
  const x = o.x - b.x,
    z = o.z - b.z
  const u = x * c - z * s,
    edge = w - halfArc
  if (Math.abs(u) <= edge) return u
  const angle = Math.atan2(Math.abs(u) - edge, x * s + z * c - d)
  return Math.sign(u) * (edge + radius * Math.min(Math.PI / 4, angle))
}
function bendAt(w, u) {
  return (Math.sign(u) * Math.max(0, Math.abs(u) - w + halfArc)) / radius
}
function gripPoint(b, side, u) {
  const { c, s, w, d } = frame(b, side)
  const bend = bendAt(w, u)
  const tangent = u - radius * (bend - Math.sin(bend)),
    normal = d + radius * Math.cos(bend)
  return { x: b.x + c * tangent + s * normal, z: b.z - s * tangent + c * normal }
}
export function wallAngle(o) {
  const b = o.wall,
    side = o.side || 0
  if(b.round)return b.turn+Math.atan2(Math.sin(o.theta)/b.sx,Math.cos(o.theta)/b.sz)
  return b.turn + (side * Math.PI) / 2 + bendAt(frame(b, side).w, offset(o, b, side))
}
function arc(s,theta){
  const c=Math.cos(s.turn),a=Math.sin(s.turn)
  const x=(s.sx*9.75+radius)*Math.sin(theta),z=(s.sz*9.75+radius)*Math.cos(theta)
  return {x:s.x+x*c+z*a,z:s.z-x*a+z*c,theta}
}
function nearestGrip(o,b){
  if(b.round){
    const p=local(b,o.x,o.z)
    return {...arc(b,Math.atan2(p.x/b.sx,p.z/b.sz)),side:0}
  }
  let best, gap=Infinity
  for(let side=0;side<4;side++){
    const pt=gripPoint(b,side,offset(o,b,side))
    const d=dist(o,pt)
    if(d<gap){gap=d;best={...pt,side}}
  }
  return best
}
function attach(o,wall,point,y){
  Object.assign(o,point,{wall,perch:null,air:null,footing:null,altitude:y})
}
function latch(o) {
  let best=2.9, match
  const y=o.altitude||0
  for(const s of nearby(o.x,o.z)){
    if(y<s.bottom-.15 || y>s.top+(s.root?.1:1.9))continue
    const at=nearestGrip(o,s)
    const gap=dist(o,at)
    if(gap<best){
      best=gap
      match={s,at}
    }
  }
  if(!match)return false
  attach(o,match.s,match.at,Math.max(.55,y))
  return true
}
function stand(o,s,heading){
  o.perch=s
  o.heading=heading
  o.wall=o.air=null
  o.altitude=s.top
}
function crawl(o,along,up,precinct){
  const b=o.wall
  if(b.round){
    const t=o.theta
    const rate=Math.hypot((b.sx*9.75+radius)*Math.cos(t),(b.sz*9.75+radius)*Math.sin(t))
    Object.assign(o,arc(b,t+along/rate))
  }else{
    let side=o.side||0
    const {w}=frame(b,side)
    let u=offset(o,b,side)+along
    if(Math.abs(u)>w){
      side=(side+Math.sign(u)+4)%4
      u-=Math.sign(u)*(w+frame(b,side).w)
    }
    Object.assign(o,gripPoint(b,side,u),{side})
  }
  if(!up)return
  const heading=wallAngle(o)
  const y=o.altitude+up
  // The precinct's south service ladder continues above its canopy.
  const limit=b===precinct && o.side===0 ? 8.6 : b.top
  if(up>0 && y>=limit){
    const x=o.x-Math.sin(heading)*(radius+.16)
    const z=o.z-Math.cos(heading)*(radius+.16)
    // An overhang may meet the next wall before there is room to stand.
    const next=nearby(x,z).find(s=>s!==b && s.bottom<=limit+.05 && s.top>limit+.05 && covers(s,x,z))
    if(next)attach(o,next,nearestGrip(o,next),limit)
    else{
      o.x=x
      o.z=z
      stand(o,b,heading)
    }
  }else if(up<0){
    const floor=roofBelow(o.x,o.z,o.altitude+.01,y)
    if(floor)stand(o,floor,heading)
    else if(y<b.bottom){
      launch(o,false)
    }else if(y<=.45 && clear(o.x,o.z,.51)){
      o.wall=null
      o.altitude=0
    }else o.altitude=Math.max(.45,y)
  }else o.altitude=y
}
function walkTop(o,dx,dz){
  if(!dx&&!dz)return
  const x=o.x+dx,z=o.z+dz,y=o.altitude
  for(const s of nearby(x,z)){
    if(s.bottom>y+.05||s.top<=y+.05||!covers(s,x,z,.32))continue
    const grip=nearestGrip(o,s)
    if((grip.x-x)*dx+(grip.z-z)*dz>=0)continue
    attach(o,s,grip,y)
    return
  }
  const floor=roofBelow(x,z,y+.05,y-.35)
  if(!floor){
    launch(o,false)
  }else stand(o,floor,o.heading)
  o.x=x
  o.z=z
}
export const wadingLimit = .55

// Grounded service machines use the same shallow shelf as pedestrians.
function afloat(o){
  return !o.altitude&&!o.air&&(inCanal(o.x,o.z)||!dry(o.x,o.z,.51))
}
function settleShell(o,before,heading){
  const wasAirborne=!!o.air
  const bottom=wasAirborne?o.altitude:before-.4
  const roof=roofBelow(o.x,o.z,before+.05,bottom)
  const prop=streetFloor(o.x,o.z,before+.05,bottom)
  if(prop&&(!roof||prop.h>roof.top)){
    o.footing=prop.fixture
    o.altitude=prop.h
    o.air=null
  }else if(roof){
    o.footing=null
    stand(o,roof,heading)
  }else if(!wasAirborne)launch(o,false)
  else if(!o.altitude){
    o.air=null
    o.pitch=-.16
  }
}
function launch(o, kick = true) {
  if (o.role === 'Kite' || o.air || (o.role==='Roller' && afloat(o) && waterDepth(o.x,o.z)>=wadingLimit)) return false
  const angle = o.wall ? wallAngle(o) : 0
  const normal = o.wall && { s: Math.sin(angle), c: Math.cos(angle) }
  o.air = {
    vx: (normal?.s || 0) * (kick ? 10 : 1),
    vz: (normal?.c || 0) * (kick ? 10 : 1),
    vy: kick ? (normal ? 7 : o.carrying ? 28 : 10) : 0,
  }
  o.wall = o.perch = o.footing = null
  return true
}
function spawn(role, x, z, wall = null) {
  const g = templates[role].clone()
  g.position.set(x, wall ? 2 : role === 'Kite' ? 4 : 0.29, z)
  scene.add(g)
  const o = {
    g,
    x,
    z,
    role,
    machine: true,
    home: { x, z, wall },
    wall,
    altitude: wall ? 2 : role === 'Kite' ? 4 : 0,
    phase: x + z,
    yaw: 0,
  }
  bots.push(o)
  return o
}
export function fleet(precinct,stairs=[],precinctPatrol=false) {
  const b = precinct.block
  const trio = [spawn('Roller', -77, 78), spawn('Weaver', b.x - 4, face(b), b), spawn('Kite', -40, 76)]
  let index = 0
  for (const { x, z } of curbs(74)) if (clear(x, z, 0.45)) spawn(index++ % 3 === 0 ? 'Kite' : 'Roller', x, z)
  for (const wall of blocks) {
    const { x, z } = facade(wall, 0)
    if (wall === b || wall.sx < 0.7 || !clear(x, z, 0.4)) continue
    spawn('Weaver', x, z, wall)
  }
  spawn('Roller', 5, 23)
  spawn('Kite', 12, 20)
  let policeKite
  if(precinctPatrol){
    const bay=[5.5,4.2,7.2,9].flatMap(radius=>Array.from({length:16},(_,i)=>({
      x:precinct.x+Math.cos(i*Math.PI/8)*radius,z:precinct.z+Math.sin(i*Math.PI/8)*radius,
    }))).find(p=>clear(p.x,p.z,1.7)&&lineOpen(precinct,p,.4))
    if(bay){
      policeKite=spawn('Kite',bay.x,bay.z)
      Object.assign(policeKite,{jade:'kite',name:'Precinct patrol Kite',shortPatrol:true,altitude:2.2})
      policeKite.g.position.y=2.32
    }
  }
  const machines = bots.filter((o) => o.machine)
  // Keep the entire rolling patrol, including its turnaround, off stair landings.
  for(const o of machines){
    if(o.role!=='Roller')continue
    for(const s of stairs){
      if(Math.abs(o.home.z-s.foot)>2 || Math.abs(o.home.x-s.x)>4)continue
      const x=s.x+4.4*Math.sign(o.home.x-s.x||1)
      if(clear(x,o.z,.55))o.x=o.home.x=x
    }
  }
  function animate(dt, time, p, host) {
    for (const o of machines) {
      if (o !== host && dist(o, p) > 58 && dist(o.home, p) > 58) continue
      const { g, home, role } = o
      const fly = role === 'Kite'
      // Keep a released shell in place while it is still within view.
      if (o === host) o.borrowed = true
      else if (o.borrowed && (fly || role === 'Roller') && dist(o, p) <= 42) {
        control(o, dt, 0, 0, 0, 1, false, time)
      } else if (o.borrowed && dist(o, p) > 42) {
        o.borrowed = false
        o.boost = 0
        stopShell(o)
      }
      if (!o.borrowed) {
        const previousX = o.x
        const a = time * 0.47 + home.x * 0.3
        const patrolX=o.shortPatrol ? 1.1 : 4
        const patrolZ=o.shortPatrol ? 1.1 : 2
        const x = home.x + Math.sin(a) * (home.wall ? 3 * Math.cos(home.wall.turn) : fly ? patrolX : 2.4)
        const z = home.z - 3 * Math.sin(a) * Math.sin(home.wall?.turn || 0) + (fly ? Math.cos(a) * patrolZ : 0)
        if (clear(x, z, 0.42, fly)) {
          o.x = x
          o.z = z
        } else {
          o.x = home.x
          o.z = home.z
        }
        o.footing=null
        o.perch=null
        o.wall = home.wall
        o.side = 0
        o.air = null
        o.altitude = o.wall ? 3 + Math.sin(a * 1.6) * 2 : fly ? (o.shortPatrol?2.2:4) + Math.sin(a) * 0.5 : 0
        if (role === 'Roller') {
          // Back up on the return leg instead of snapping through half a turn.
          o.yaw = -Math.PI / 2
          if (Math.abs(o.x - previousX) < 1) o.phase += o.x - previousX
        } else {
          o.yaw = Math.atan2(-Math.cos(a), fly ? Math.sin(a) * .5 : 0)
          o.phase += dt * 3
          if (fly) o.bank = -.09 * Math.cos(a)
        }
      }
      const lift = role === 'Roller' ? 3.5 * size : fly ? 0.12 : 0.49
      g.position.set(o.x, o.altitude + lift + (fly ? 0.09 * Math.sin(time * 5) : 0), o.z)
      if (o.wall) g.rotation.set(Math.PI / 2, o.yaw, 0, 'XYZ')
      else g.rotation.set(o.pitch || 0, o.yaw, o.bank || 0, 'YXZ')
      if (o.wall) g.rotateOnWorldAxis(up, wallAngle(o))
      if (o.air) g.rotation.x = T.MathUtils.clamp(o.air.vy * 0.035, -0.4, 0.48)
      for (let i = 1; i < g.children.length; i++) {
        const limb = g.children[i]
        if (fly) {
          const spinRate = 22 + Math.abs(o.vy || 0) * 2 + Math.hypot(o.vx || 0, o.vz || 0)
          limb.rotation.y += dt * spinRate * (i === 1 ? 1 : -1)
        } else if (role === 'Roller') {
          const steer = limb.position.z < 0 ? (o.steer || 0) * .55 : 0
          limb.rotation.set(-o.phase / (5.5 * size), steer, 0, 'YXZ')
        } else {
          const phase = o.phase * 2.4 + i * Math.PI
          limb.rotation.z = Math.sin(phase) * 0.31
          limb.rotation.y = Math.cos(phase) * 0.44 + (i % 3 === 1 ? -0.35 : i % 3 === 0 ? 0.35 : 0)
        }
      }
    }
  }
  function toggle(o) {
    if (o.role !== 'Weaver') return
    if (o.wall) {
      launch(o, false)
      return 'Released • G to catch another wall'
    }
    if(o.perch){
      const s=o.perch
      const grip=nearestGrip(o,s)
      if(dist(o,grip)<2.5){
        attach(o,s,grip,s.top-.15)
        return 'Grip on • S to climb down'
      }
    }
    return latch(o)
      ? 'Grip on • WASD climb and turn corners • Space kick off'
      : 'Get closer to any building face'
  }
  function control(o, dt, u, v, sn, cs, sprint, time, mag = false) {
    const fly = o.role === 'Kite',
      wheel = o.role === 'Roller',
      hot = o.boost > time
    const wet = !fly && afloat(o)
    if(wheel && wet && waterDepth(o.x,o.z)>=wadingLimit){
      stopShell(o)
      return
    }
    const speed = wheel ? (hot ? 27 : sprint ? 18 : 11) : fly ? (sprint ? 15 : 9) : sprint ? 10 : 6
    const pace = wet ? (wheel ? 1.8 : 3) : o.carrying ? (hot?14:sprint?11:7) : speed * (mag && sprint ? 1.3 : 1)
    const dx = o.wall ? u : u * cs + v * sn,
      dz = o.wall ? v : v * cs - u * sn
    if (fly || wheel) {
      const norm = Math.max(1, Math.hypot(dx, dz))
      const before=o.altitude
      pilot(o, dt, dx / norm, dz / norm, pace, hot, wheel)
      if (o.air) {
        o.air.vy -= 22 * dt
        o.altitude = Math.max(0, o.altitude + o.air.vy * dt)
        if(o.air.vy<0)settleShell(o,before,0)
      }else if(o.footing||o.perch)settleShell(o,before,0)
      return
    }
    const scale = pace * dt / Math.max(1, Math.hypot(u, v))
    if (o.air) {
      const a=o.air, before=o.altitude
      a.vy-=22*dt
      o.altitude=Math.max(0,before+a.vy*dt)
      const x=o.x+dx*scale+a.vx*dt,z=o.z+dz*scale+a.vz*dt
      const free=(x,z)=>streetOpen(x,z,o.altitude)&&openAt(x,z,Math.max(before,o.altitude),0)
      if(free(x,o.z))o.x=x
      if(free(o.x,z))o.z=z
      a.vx*=Math.exp(-1.6*dt)
      a.vz*=Math.exp(-1.6*dt)
      if(a.vy<0)settleShell(o,before,Math.atan2(sn,cs))
    } else if (o.wall) {
      crawl(o,dx*scale,-dz*scale,b)
    } else if(o.perch){
      walkTop(o,dx*scale,dz*scale)
    } else {
      const free=(x,z)=>o.footing ? streetOpen(x,z,o.altitude)&&openAt(x,z,o.altitude) : clear(x,z,.51,afloat(o))
      if (free(o.x + dx * scale, o.z)) o.x += dx * scale
      if (free(o.x, o.z + dz * scale)) o.z += dz * scale
      if(o.footing)settleShell(o,o.altitude,Math.atan2(sn,cs))
    }
    if (dx || dz) {
      const turn = Math.atan2(-dx, -dz) - o.yaw
      o.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 15))
      o.phase += scale * Math.hypot(dx, dz)
    }
  }
  return { trio, policeKite, animate, toggle, control, machines, launch }
}

// Service ports sit on the side or rear, away from story sockets at the entrance.
export function wallRepairs(data, { earn, bypass }) {
  const panel = voxels(0.1, (fill) => {
    fill(-8, -9, -3, 16, 18, 3, ink)
    fill(-7, -8, 0, 14, 16, 1, alloy)
    fill(-6, -7, 1, 12, 14, 1, ink)
    for (const side of [-1, 1]) for (const y of [-7, 6]) fill(side * 7 - 1, y, 1, 2, 2, 1, white)
  })
  const lamp = new T.Mesh(new T.BoxGeometry(0.8, 0.22, 0.12), new T.MeshBasicMaterial({ color: rose }))
  for (let i = -1; i <= 1; i++) {
    const bar = lamp.clone()
    bar.position.set(0, i * 0.41, 0.26)
    panel.add(bar)
  }
  const done = new T.MeshBasicMaterial({ color: ice })
  const ports = new Map()
  for (const [index, b] of blocks.entries()) {
    const side = 1 + (index % 3)
    const at = gripPoint(b, side, 0)
    if (!clear(at.x, at.z, 0.42, true)) continue
    const height = 5 + (index % 3) * .35
    const key = b.x + ',' + b.z
    const g = panel.clone()
    g.rotation.y = b.turn + (side * Math.PI) / 2
    g.position.set(at.x, height + 0.5, at.z)
    g.translateZ(-0.35)
    g.visible = false
    scene.add(g)
    ports.set(b, { ...at, side, key, height, g, pattern: 1 + ((index * 73 + 84) % 511) })
  }
  const fixed = (port) => data.repairs.includes(port.key)
  function tick(time, host) {
    lamp.material.color.setHex(Math.sin(time * 5) > 0 ? 0xff388e : 0xff9edb)
    for (const [wall, port] of ports) {
      port.g.visible = host.wall === wall
      if (port.g.visible) for (const bar of port.g.children) bar.material = fixed(port) ? done : lamp.material
    }
  }
  function guide(host) {
    const b = host.wall,
      port = ports.get(b)
    if (!port || fixed(port)) return ''
    const side = host.side || 0
    const span = frame(b, 0).w + frame(b, 1).w
    let gap = (port.side - side) * span - offset(host, b, side)
    gap -= 4 * span * Math.round(gap / (4 * span))
    const dy = port.height - host.altitude
    return (
      'Wall panel • ' +
      (Math.abs(gap) > 1.3 ? (gap > 0 ? 'D → ' : '← A ') + Math.round(Math.abs(gap)) + ' m • ' : '') +
      (Math.abs(dy) > 1 ? (dy > 0 ? 'W ↑ ' : 'S ↓ ') : '') +
      port.height +
      ' m'
    )
  }
  function action(host, run) {
    const port = ports.get(host.wall)
    if (!port || fixed(port) || dist(host, port) > 1.9 || Math.abs(host.altitude - port.height) > 1.4)
      return ''
    if (run)
      bypass(port.pattern, () => {
        if (fixed(port)) return
        data.repairs.push(port.key)
        data.rep++
        earn(180)
      })
    return 'Repair wall panel • ₡180 • +1 REP'
  }
  return { tick, guide, action }
}

// A three-part relay stores completed handoffs. Losing a body never removes a checkpoint.
export function relayNetwork(data, fleet, precinct, { save, earn, tone, tip, menu }) {
  const b = precinct.block
  const targets = [
    { x: -68, z: 78 },
    { x: -58, z: 78 },
    { x: -48, z: 78 },
    { x: b.x + 4, z: face(b), altitude: 8 },
    { x: -60, z: 101, altitude: 7 },
  ]
  const roles = ['Roller', 'Weaver', 'Kite']
  const group = new T.Group()
  scene.add(group)
  const rings = targets.map((p, i) => {
    const g = new T.Group()
    const mat = new T.MeshBasicMaterial({ color: colors[roles[Math.max(0, i - 2)]], side: T.DoubleSide })
    const ring = new T.Mesh(new T.RingGeometry(1.37, 1.66, 24), mat)
    if (i !== 3) ring.rotation.x = -Math.PI / 2
    g.add(ring)
    for (let j = 0; j < 4; j++) {
      const m = new T.Mesh(new T.BoxGeometry(0.37, 0.37, 0.37), mat)
      const a = (j * Math.PI) / 2
      m.position.set(Math.sin(a) * 1.92, i === 3 ? Math.cos(a) * 1.92 : 0, i === 3 ? 0 : Math.cos(a) * 1.92)
      g.add(m)
    }
    if (i > 2) {
      const core = voxels(size, (f) => {
        f(-4, -4, -4, 8, 8, 8, ink)
        for (let k = -3; k <= 3; k += 2) f(k, -5, -5, 1, 10, 10, i === 3 ? rose : sun)
        f(-2, -2, 5, 4, 4, 1, ice)
      })
      g.add(core)
    }
    g.position.set(p.x, level(p) + 0.19, p.z)
    group.add(g)
    return g
  })
  let step = 0
  const active = () => data.relay < 3 && (data.trace || data.chapter === 3)
  const role = () => roles[data.relay]
  const goal = (o) =>
    o.role === role() ? targets[data.relay === 0 ? step : data.relay + 2] : fleet.trio[data.relay]
  const instruction = (o) =>
    o.role !== role()
      ? canLink(data, fleet.trio[data.relay])
        ? 'Q • Link to the marked ' + role()
        : role() + ' • ' + requirement(data, targetLevel(fleet.trio[data.relay]))
      : [
          'Roll through the lime gates east • ' + (step + 1) + '/3',
          o.wall === b
            ? 'W climb • A/D across • E at the pink socket, 8 m'
            : o.wall
              ? 'S descend • G release • reach the precinct'
              : 'G grip the precinct’s south wall',
          'Fly to the gold recorder • G rise to 7 m • E recover',
        ][data.relay]
  function complete() {
    const i = data.relay++
    data.rep += 2
    data.trace = data.relay < 3 && data.trace
    step = 0
    earn(300)
    const lines = [
      [
        'WHEEL 17',
        'You just borrowed my morning route. The pink Weaver scrubs names off the precinct. Climb to the one it missed.',
      ],
      [
        'THREAD',
        'There. Lumen carved her name into the power bus. Switch to the amber Kite with Q. The last recording is hanging above the canal.',
      ],
      [
        'KITE',
        'I remember the night she jumped. She landed in every one of us. The precinct will recognize her voice now. Return to Vale with R.',
      ],
    ]
    menu(
      'Borrowed Time  /  ' + lines[i][0],
      lines[i][1] + '<br><br>Checkpoint ' + (i + 1) + ' / 3　•　+2 REP　•　₡300',
      [],
      'brief',
    )
  }
  function interact(o, run) {
    if (!active() || !o.machine || o.role !== role() || !data.relay) return ''
    const point = goal(o)
    if (dist(o, point) > 2.3) return ''
    if (data.relay === 1 && o.wall !== b) return ''
    if (Math.abs(level(o) - level(point)) > 1.3) return ''
    if (run) complete()
    return 'Retrieve voice fragment'
  }
  function tick(time, host, visible) {
    group.visible = active() && visible
    if (!group.visible) return
    if (data.relay === 0 && host.role === 'Roller' && dist(host, targets[step]) < 2.6) {
      tone(400 + step * 120)
      if (++step === 3) complete()
    }
    rings.forEach((g, i) => {
      g.visible = data.relay === 0 ? i >= step && i < 3 : i === data.relay + 2
      g.scale.setScalar(1 + Math.sin(time * 5 + i) * 0.06)
      if (i > 2) g.children.at(-1).rotation.y = time * 1.7
    })
  }
  function briefing() {
    menu(
      'Borrowed Time  /  ' + data.relay + ' of 3',
      '<strong>' +
        role() +
        ' • ' +
        requirement(data, targetLevel(fleet.trio[data.relay])) +
        '</strong><br>' +
        '“Every shell you borrow leaves a second behind. Find three of mine.”<br><br>Roll through the street gates, scale the precinct, then fly over the canal. Use Q to switch directly between machines. Transfers cost 30 link energy and alert the police. Each stage saves automatically.',
      [
        [
          'Track the relay',
          () => {
            data.surveyActive = false
            data.trace = true
            save()
            tip('Follow gold • Q scans the marked shell')
          },
        ],
      ],
      'brief',
    )
  }
  return { active, goal, instruction, interact, tick, briefing, targets }
}
export function inspection(pixels, element) {
  const stage = new T.Scene(),
    camera = new T.OrthographicCamera(-1.75, 1.75, 1.75, -1.75, 0.1, 18)
  stage.background = new T.Color('#08132b')
  const ring = new T.Mesh(
    new T.RingGeometry(1.13, 1.18, 32),
    new T.MeshBasicMaterial({ color: ice, side: T.DoubleSide }),
  )
  ring.rotation.x = -Math.PI / 2
  stage.add(ring)
  let rig, selected, angle
  function select(o) {
    if (rig) stage.remove(rig)
    selected = o
    angle = -0.52
    rig = o.g.clone()
    rig.visible = true
    if(o.rail || o.bridge){
      const model=rig
      rig=new T.Group()
      rig.add(model)
      model.position.set(o.rail?-15:-173,o.rail?-7:0,o.rail?0:-102)
      rig.scale.setScalar(o.rail?.074:.096)
    }
    if (o.cargo) rig.scale.setScalar(o.spec ? 1.13 : 1.55)
    rig.position.set(0, o.machine ? 0.45 : 0, 0)
    rig.rotation.set(0, 0, 0)
    const h = o.machine ? 0.83 : 1.26
    camera.position.set(0, o.machine ? 5 : 3.1, -6)
    camera.lookAt(0, h, 0)
    ring.material.color.set(colors[o.role] || ice)
    stage.add(rig)
  }
  function render(dt) {
    if (!selected) return
    const bounds = element.getBoundingClientRect()
    if (!bounds.width) return
    angle += dt * 0.84
    rig.rotation.y = angle
    if (selected.role === 'Kite')
      for (let i = 1; i < 3; i++) rig.children[i].rotation.y += dt * 13 * (i === 1 ? 1 : -1)
    const rect = [
      Math.round(bounds.left),
      Math.round(innerHeight - bounds.bottom),
      Math.round(bounds.width),
      Math.round(bounds.height),
    ]
    pixels.draw(stage, camera, null, rect)
  }
  return { select, render }
}

// A posthumous mail route. The order of recovery is up to the pilot.
export function airmail(data, { earn, tip, menu }) {
  const letters = [
    [
      -164,
      'To the night shift',
      'When my last battery dies, leave the kettle on. The little sweepers come in at six.',
    ],
    [-98, 'To Wheel 17', 'I hid the new tires behind the shrine. Try a road that isn’t on your route.'],
    [
      -34,
      'To Thread',
      'The city pays you to scrub the names off those walls. I know who keeps putting them back. Thank you.',
    ],
    [
      44,
      'To the ferryman',
      'I never paid for my last crossing. Take the coins in this envelope. I won’t need them here.',
    ],
    [118, 'To my sister', 'We have the same serial number. You are still the older one. By eleven seconds.'],
    [190, 'To whoever finds this', 'You heard me. That makes two of us who know I lived.'],
  ]
  const stamp = voxels(size, (f) => {
    f(-7, -5, -1, 14, 10, 2, ink)
    f(-6, -4, -1, 12, 8, 2, sun)
    for (let i = 0; i < 6; i++) f(-6 + i, 3 - i, -2, 12 - 2 * i, 1, 4, white)
    f(-1, -2, -3, 2, 2, 6, rose)
  })
  const drops = letters.map(([x, title, message], i) => {
    const g = stamp.clone(),
      z = canal(x)
    g.visible = false
    scene.add(g)
    return { g, x, z, title, message, i }
  })
  function tick(time, p) {
    for (const { g, x, z, i } of drops) {
      g.visible = !data.mail.includes(i) && dist(p, { x, z }) < 42
      if (!g.visible) continue
      g.position.set(x, 7.6 + 0.23 * Math.sin(time * 2 + i), z)
      g.rotation.y = time * 1.6 + i
    }
  }
  function collect(p, run) {
    const letter = drops.find((o) => !data.mail.includes(o.i) && dist(o, p) < 2.8)
    if (!letter) return ''
    if (level(p) < 7) {
      if (run) tip('Press G to rise above 7 m')
      return 'Air mail • Rise with G'
    }
    if (run) {
      data.mail.push(letter.i)
      data.rep++
      earn(220)
      letter.g.visible = false
      menu(
        'Dead Letters  /  ' + data.mail.length + ' of ' + drops.length,
        letter.title + '<br><br>“' + letter.message + '”<br><br>+1 REP　•　₡220',
        [],
        'brief',
      )
    }
    return 'Open lost letter'
  }
  return { drops, tick, collect }
}
