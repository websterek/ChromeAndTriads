import * as T from 'three'
import { scene, cars, bots, props, vehicle, voxels, dist } from './world.js'
import { clear, level } from './layout.js'
import { lineOpen, pathTo } from './navigation.js'
import { margin } from './roads.js'
import { attachBody, relocate, resumePatrol } from './physics.js'

const white = '#dce6fc',
  navy = '#202747',
  steel = '#4d5b79',
  black = '#090e23',
  red = '#ff304c',
  blue = '#438aff',
  amber = '#ffac32'
const radius = 5.6

function walker(index) {
  const g = new T.Group()
  const body = voxels(0.12, (f) => {
    f(-8, 0, -6, 16, 12, 12, navy)
    f(-6, -4, -4, 12, 6, 8, steel)
    f(-9, 6, -7, 18, 6, 14, white)
    f(-6, 12, -5, 12, 4, 10, black)
    f(-5, 15, -5, 10, 2, 10, white)
    f(-5, 13, -6, 10, 2, 1, red)
    f(-4, 17, -5, 8, 1, 2, red)
    f(-2, 17, -2, 4, 1, 6, navy)
    f(-1, 18, 0, 2, 1, 2, amber)
    f(-7, 3, 7, 14, 9, 3, steel)
    for (let j = -6; j <= 6; j += 2) f(j, 12, 7, 1, 1, 3, black)
    f(-7, 8, -8, 14, 2, 1, black)
    for (let j = -2; j <= 2; j++) f(j * 2, 2, -7, 1, 3, 1, steel)
    for (const s of [-1, 1]) {
      const x = s < 0 ? -15 : 10
      f(x - 1, 7, -6, 7, 5, 12, steel)
      f(x, 13, 1, 5, 1, 4, white)
      f(x, 6, -5, 5, 7, 10, navy)
      f(x, 11, -5, 5, 2, 10, s < 0 ? blue : red)
      f(x, 7, -6, 5, 3, 1, white)
      f(s < 0 ? -8 : 5, 12, 3, 3, 6, 3, steel)
      f(s < 0 ? -8 : 5, 18, 3, 3, 1, 3, amber)
    }
  })
  const legs = [],
    arms = []
  for (const s of [-1, 1]) {
    const leg = voxels(0.12, (f) => {
      f(-2, -8, -2, 4, 9, 5, steel)
      f(-3, -13, -4, 6, 7, 7, navy)
      f(-3, -9, -5, 6, 3, 2, white)
      f(-2, -12, -5, 4, 1, 1, amber)
      f(-4, -16, -6, 8, 4, 10, black)
      f(-4, -15, -6, 8, 1, 9, steel)
    })
    leg.position.set(s * 0.62, 1.92, 0)
    legs.push(leg)
    g.add(leg)
    const arm = voxels(0.12, (f) => {
      f(-2, -8, -2, 4, 10, 4, steel)
      f(-3, -12, -5, 6, 8, 8, white)
      f(-3, -14, -5, 6, 3, 8, navy)
      f(-3, -10, -6, 6, 2, 1, s < 0 ? blue : red)
    })
    arm.position.set(s * 1.5, 0.85, 0)
    arms.push(arm)
    body.add(arm)
  }
  const warning = new T.Mesh(
    new T.RingGeometry(radius - 0.22, radius, 48),
    new T.MeshBasicMaterial({ color: amber, side: T.DoubleSide }),
  )
  warning.rotation.x = -Math.PI / 2
  const core = warning.clone()
  warning.add(
    new T.Mesh(
      new T.CircleGeometry(radius, 48),
      new T.MeshBasicMaterial({
        color: amber,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    ),
  )
  core.material = new T.MeshBasicMaterial({ color: red, side: T.DoubleSide })
  const shadow = new T.Mesh(
    new T.CircleGeometry(1.6, 16),
    new T.MeshBasicMaterial({ color: black, transparent: true, opacity: 0.46, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.045
  g.add(body, shadow)
  g.visible = warning.visible = core.visible = false
  scene.add(g, warning, core)
  return {
    g,
    index,
    body,
    legs,
    arms,
    warning,
    core,
    shadow,
    active: false,
    x: 0,
    z: 0,
    phase: 0,
    altitude: 0,
  }
}

function animate(m, dt, speed, now) {
  m.phase += speed * dt * 1.65
  const swing = Math.sin(m.phase) * Math.min(1, speed * 0.3)
  const wind = m.charge ? 1 - (m.charge - now) / 1.35 : 0
  m.body.position.y = 2.24 + 0.09 * Math.abs(swing) + 0.035 * Math.sin(now * 3) - wind * 0.47
  m.body.rotation.x = m.dazed > now ? -0.4 : wind * -0.26
  m.body.rotation.y = swing * 0.11
  for (let i = 0; i < 2; i++) {
    const step = (i ? 1 : -1) * swing
    m.legs[i].position.y = 1.92 + Math.max(0, step) * 0.45
    m.legs[i].position.z = step * 0.46
    m.legs[i].rotation.x = -step * 0.16
    m.arms[i].rotation.x = 0.35 + step * 0.45 + wind * 1.6
  }
  m.g.position.set(m.x, m.altitude, m.z)
  m.shadow.position.y = 0.045 - m.altitude
}

// Recalculate a short local route only when a clear approach is blocked.
// Cars use the wider clearance grid and reserve room to stop at the target.
function steer(o, target, now, car) {
  const width = car ? 1.72 : 1.04
  if (now >= o.replan) {
    o.replan = now + (car ? 0.36 : 0.52)
    const jam = car ? o.wait > .42 && dist(o, target) > 9 : o.blocked
    const obstacles = jam
      ? cars.filter((c) => c !== o && c !== target && dist(c, o) < 13 && dist(c, o) > 2.5)
      : []
    o.route =
      !jam && lineOpen(o, target, width)
        ? []
        : pathTo(
            o,
            target,
            true,
            obstacles.length ? (q) => obstacles.some((c) => dist(c, q) < 3.3) : null,
            jam ? 3200 : 1600,
          )
  }
  while (o.route.length && dist(o, o.route[0]) < (car ? 2.7 : 1.5)) o.route.shift()
  const next = o.route[0] || target
  const d = dist(o, next) || 1
  return [(next.x - o.x) / d, (next.z - o.z) / d]
}

function blockSite(p,now){
  const v=p.rigid?.getLinearVelocity()
  const speed=v?.length()||0
  if(speed<5||p.boat)return null
  const dx=v.x/speed,dz=v.y/speed
  for(const distance of [32,38,44,50]){
    const x=p.x+dx*distance,z=p.z+dz*distance
    if(margin(x,z)<-2.5&&clear(x,z,2.4)&&clear(x+dz*2,z-dx*2,1.2)&&clear(x-dz*2,z+dx*2,1.2))
      return {x,z,dx:dz,dz:-dx,expires:now+17}
  }
  return null
}

function planCar(c, target, now, stars) {
  const d = dist(c, target)
  const v = target.rigid?.getLinearVelocity()
  const lead = v && c.slot === 1 ? Math.min(0.85, d / 22) : 0
  const ahead = { x: target.x + (v?.x || 0) * lead, z: target.z + (v?.y || 0) * lead }
  const goal = lead && clear(ahead.x, ahead.z, 1.8) ? ahead : target
  const [dx, dz] = steer(c, goal, now, true)
  c.fx = dx
  c.fz = dz
  const speed = v ? v.length() : 0
  c.limit = Math.max(
    0,
    Math.min(c.heavy ? 20 : 21 + stars * 2, (d - (v ? 6 : 5)) * 1.65 + Math.min(speed, 14)),
  )
  if (c.route.length > 1) c.limit = Math.min(c.limit, 7 + dist(c, c.route[0]))
  for (const group of [cars, bots, props])
    for (const other of group) {
      if (other === c || other === target || !other.g?.visible || level(other) > 1.3) continue
      const x = other.x - c.x,
        z = other.z - c.z,
        front = x * dx + z * dz
      if (front <= 0 || front > 19 || Math.abs(x * dz - z * dx) > (other.type ? 2.75 : 1.95)) continue
      const ov = other.rigid?.getLinearVelocity()
      const along = ov ? Math.max(0, ov.x * dx + ov.y * dz) : 0
      c.limit = Math.min(c.limit, Math.max(0, along + (front - (other.type ? 5.8 : 4)) * 1.45))
    }
  if (c.jammed > now || c.unloading) c.limit = 0
  else if (!v && d < 19 && lineOpen(c,target,.45))
    c.limit = Math.min(c.limit, Math.max(0, (d-10)*1.25))
}

export function enforcement({ fx, tone, impact, sound, kick, visible }) {
  const mechs = [walker(0), walker(1)]
  const fleet = Array.from({ length: 8 }, (_, i) => {
    const c = vehicle(-700 - i * 8, 0, 'Patrol')
    c.heavy = i % 4 === 3
    c.reinforced = c.heavy
    if (c.heavy) {
      c.g.add(
        voxels(0.12, (f) => {
          f(-10, 6, 0, 20, 14, 18, navy)
          f(-10, 13, 0, 20, 4, 18, white)
          f(-9, 20, 0, 18, 2, 18, steel)
          for (let j = 0; j < 4; j++) f(-8, 22, 3 + 3 * j, 16, 1, 1, black)
          f(-8, 22, -1, 8, 2, 3, blue)
          f(0, 22, -1, 8, 2, 3, red)
          f(-8, 22, 14, 16, 1, 3, navy)
          for (const x of [-7, 4]) f(x, 23, 14, 3, 1, 3, white)
          for (const x of [-10, 8]) f(x, 6, -20, 2, 4, 20, steel)
        }),
      )
    }
    attachBody(c)
    relocate(c)
    return c
  })
  // Include regular patrol traffic, but never the stationary precinct display car.
  const units = cars.filter(c=>c.type==='Patrol' && c.step)
  const active = []
  const attended = new WeakSet()
  let incidentUnit = null, reportedUnit = null
  // Count simulation seconds independently for each escalation. Starting a
  // new tier late in a pursuit still gives its crew time to mobilize.
  const elapsed = [0,0,0,0,0,0]
  const ready = (tier,delay) => elapsed[tier]+1e-6 >= delay
  function mobilize(dt,stars) {
    for(let i=1;i<=5;i++) elapsed[i]=stars>=i ? elapsed[i]+dt : 0
  }
  let nextCall = 0,
    nextStomp = 0
  function standDown(c) {
    c.priority = c.responding = false
    c.rejoining = true
    c.nextMerge = 0
    c.route = null
    c.block=null
    c.localResponse=false
    if(c===incidentUnit){
      incidentUnit=null
      c.incident=null
    }else active.splice(active.indexOf(c), 1)
  }
  function disable(m) {
    m.active = m.g.visible = m.warning.visible = m.core.visible = false
    m.charge = 0
    m.withdrawing = false
  }
  function reset() {
    for (const m of mechs) {
      disable(m)
      m.retry=0
    }
    for (const c of [...active]) standDown(c)
    if(incidentUnit)standDown(incidentUnit)
    reportedUnit=null
    elapsed.fill(0)
    nextCall = nextStomp = 0
  }
  function availableUnits(){
    return units.filter(c =>
      !c.taken && !c.towed && !c.visit && !c.burning && !c.unloading && !c.dropping &&
      !c.pass && !c.responding && !c.officer && c.damage < .88 && c.deck === undefined && c.rigid.isActive()
    )
  }
  function send(c,slot){
    // Keep the existing transform and velocity while changing the destination.
    Object.assign(c,{
      step:0, responding:true, priority:true, rejoining:false,
      path:null, node:null, hold:null, route:[], slot, wait:0, stopped:0, replan:0,
    })
  }
  function reportHit(car,now){
    if(!units.includes(car) || active.includes(car) || reportedUnit?.car===car)return
    reportedUnit={car,readyAt:now+.85,expires:now+8}
  }
  function dispatch(p, stars, now) {
    if(reportedUnit){
      const {car,readyAt,expires}=reportedUnit
      if(now>=expires || car.taken || car.towed || car.burning || car.damage>=.88)reportedUnit=null
      else if(stars && !active.some(c=>c.slot===0) && now>=readyAt && availableUnits().includes(car)){
        send(car,0)
        active.push(car)
        car.localResponse=true
        reportedUnit=null
      }
    }
    const count = !stars ? 0 : ready(5,20) ? 3 : ready(3,9) ? 2 : ready(1,4) ? 1 : 0
    if(!stars)nextCall=0
    for (const c of [...active]) {
      if (c.taken || c.towed || c.burning || c.damage >= 0.88 || (!c.localResponse && c.slot >= count) || !stars) standDown(c)
    }
    for (const c of units) {
      if (!c.rejoining || c.unloading || c.taken || c.towed || c.damage >= 0.88 || now < c.nextMerge) continue
      c.nextMerge = now + 1
      if (dist(c,p)>120) c.rejoining = !relocate(c,120)
      else if (!c.officer) c.rejoining = !resumePatrol(c,[...bots.filter(o=>o.g),p])
    }
    if (active.length >= count || now < nextCall) return
    nextCall = now + 4
    const slot = [0, 1, 2].find((i) => !active.some((c) => c.slot === i))
    const candidates=availableUnits()
    candidates.sort(
      (a, b) =>
        Number(!!b.heavy === (slot === 2)) - Number(!!a.heavy === (slot === 2)) || dist(a, p) - dist(b, p),
    )
    if(!candidates.length)return
    send(candidates[0],slot)
    active.push(candidates[0])
  }
  function assistIncidents(now, stars, viewer, calls){
    if(incidentUnit){
      const car=incidentUnit, incident=car.incident
      if(stars || car.taken || car.towed || car.burning || car.damage>=.88 ||
         incident.call.done || now>=incident.until){
        standDown(car)
        return
      }
      if(!incident.arrived && dist(car,incident.call)<11 && car.rigid.getLinearVelocity().length()<1.6){
        incident.arrived=true
        incident.until=now+7
      }
      car.priority=!incident.arrived && !(car.jammed>now)
      if(incident.arrived)car.limit=0
      else planCar(car,incident.call,now,1)
      return
    }
    if(stars)return
    const call=[...calls].find(c=>!c.done && !attended.has(c) &&
      (c.kind==='road'||c.kind==='fire'||c.kind==='medical') &&
      c.age>=Math.max(3,c.delay) && dist(c,viewer)<65)
    if(!call)return
    const car=availableUnits().filter(c=>dist(c,call)<105).sort((a,b)=>dist(a,call)-dist(b,call))[0]
    if(!car)return
    attended.add(call)
    send(car,null)
    car.incident={call,arrived:false,until:now+35}
    incidentUnit=car
    planCar(car,call,now,1)
  }
  function deploy(m, target, now) {
    for (let i = 0; i < 24; i++) {
      const a = m.index * Math.PI + i * 0.58
      const x = target.x + Math.sin(a) * 16,
        z = target.z + Math.cos(a) * 16
      if (
        !clear(x, z, 2) ||
        cars.some((c) => dist(c, { x, z }) < 4) ||
        mechs.some((o) => o.active && dist(o, { x, z }) < 7)
      )
        continue
      Object.assign(m, {
        x,
        z,
        active: true,
        altitude: 36,
        ready: now + 5.2,
        replan: 0,
        route: [],
        dazed: 0,
        hits: 0,
      })
      m.g.visible = true
      return
    }
  }
  function tick(dt, now, stars, p, target, jump, calls=[], viewer=p, holding=false) {
    mobilize(dt,stars)
    const ground=level(p)<1.3
    dispatch(p, ground ? stars : 0, now)
    assistIncidents(now,stars,viewer,calls)
    for (const c of active) {
      c.priority=!c.unloading && !(c.jammed>now)
      if(c.slot===1&&target===p&&p.type&&ready(4,16)){
        if(c.block && (now>=c.block.expires||dist(p,c.block)>75)){
          c.block=null
          c.nextBlock=now+9
        }
        if(!c.block&&now>=(c.nextBlock||0))c.block=blockSite(p,now)
      }else c.block=null
      if(c.block){
        const point=c.block
        const d=dist(c,point)
        if(d>2.3){
          point.ready=false
          planCar(c,point,now,stars)
          if(!c.unloading&&!(c.jammed>now)&&d<10)c.limit=Math.min(6,(d-1.6)*1.4)
        }else{
          point.ready=true
          c.priority=false
          const v=c.rigid.getLinearVelocity()
          if(v.length()<1.25){c.fx=point.dx;c.fz=point.dz}
          c.limit=0
        }
        continue
      }
      planCar(c,target,now,stars)
      if(stars===1 && c.officer && dist(c,p)<32){
        c.limit=0
      }
      if(c.officer && c.limit<.25)c.priority=false
    }
    for (const m of mechs) {
      const deployed = ready(4+m.index,m.index ? 25 : 16)
      if (m.active && (!deployed || dist(m,p)>64 || m.withdrawing)) {
        // Extract the walker in view instead of removing it at a star or range boundary.
        if (!m.withdrawing) fx.spray(m,m.altitude+.4,amber,14)
        m.withdrawing = true
        m.charge = 0
        m.warning.visible = m.core.visible = false
        m.altitude += 11*dt
        animate(m,dt,0,now)
        if (m.altitude>=36 && !visible(m)) {
          disable(m)
          m.retry=now+14
        }
        continue
      }
      if (!m.active && ground && deployed && !(m.retry > now)) {
        m.retry = now + 1
        deploy(m, target, now)
      }
      if (!m.active) continue
      let speed = 0
      const d = dist(m, target)
      if (m.altitude > 0) {
        m.altitude = Math.max(0, m.altitude - 9 * dt)
        if (!m.altitude) {
          fx.burst(m,.1,amber)
          fx.shockwave(m,.07,3.8,amber,.44)
          sound('land',m)
          if (dist(m,p)<16) kick(.62 * (1-dist(m,p)/16))
        }
      } else if (!ground || (holding && d<6.5) || m.dazed > now) {
        m.charge = 0
      } else if (!holding && m.charge) {
        if (now >= m.charge) {
          m.charge = 0
          m.ready = now + (stars>=5?2.45:3)
          fx.burst(m,.16,amber)
          fx.shockwave(m,.08,radius,amber,.65)
          fx.shockwave(m,.19,radius*.72,0xfff0a2,.42)
          fx.spray(m,.4,0xff8d48,30)
          sound('blast',m)
          if (dist(p, m) < radius && level(p) + jump < 1.3 && lineOpen(m, p, 0.18)) impact(m)
          if (dist(p, m) < 16) kick(.94 * (1-dist(p,m)/19))
        }
      } else if (!holding && d < 4.7 && lineOpen(m, target, 0.3)) {
        if (now > m.ready && now > nextStomp) {
          m.charge = now + 1.35
          nextStomp = now + 2.35
          m.sparkAt = now
          tone(380)
          sound('charge',m)
        }
      } else {
        if(holding)m.charge=0
        const [dx, dz] = steer(m, target, now, false)
        const step = dt * (m.index ? 6.8 : 5.7)
        const next = { x: m.x + dx * step, z: m.z + dz * step }
        m.blocked = cars.some(
          (c) => c !== target && level(c) < 1.3 && dist(c, next) < 3.1 && dist(c, m) > dist(c, next),
        )
        if (
          !m.blocked &&
          clear(next.x, next.z, 1.02) &&
          !mechs.some((o) => o !== m && o.active && dist(next, o) < 2.7)
        ) {
          m.x = next.x
          m.z = next.z
          speed = step / (dt || 1)
        }
        m.g.rotation.y = Math.atan2(-dx, -dz)
      }
      m.warning.visible = m.core.visible = !!m.charge
      if (m.charge) {
        m.warning.position.set(m.x, 0.16, m.z)
        m.core.position.set(m.x, 0.18, m.z)
        const progress = 1 - Math.max(0,(m.charge-now)/1.35)
        m.core.scale.setScalar(Math.max(.02,1-progress))
        m.warning.material.opacity = .55 + progress * .38
        if(now >= m.sparkAt){
          m.sparkAt=now+.16-progress*.07
          fx.spray(m,2.4,progress>.72?0xffefac:amber,6)
        }
      }
      animate(m, dt, speed, now)
    }
  }
  function jam(p, range, now) {
    let count = 0
    for (const o of [...active, ...mechs.filter((m) => m.active)]) {
      if (dist(p, o) > range || !lineOpen(p, o, 0.1)) continue
      o.dazed = o.jammed = now + 5
      if (o.responding) o.limit = 0
      else o.charge = 0
      fx.spray(o, 1.8, blue, 10)
      count++
    }
    return count
  }
  function hit(b, now) {
    for (const m of mechs) {
      if (!m.active || b.y < m.altitude || b.y > m.altitude + 4.5 || dist(b, m) > 1.5) continue
      if (++m.hits >= 3) {
        m.hits = 0
        m.dazed = now + 3.5
        m.charge = 0
        fx.burst(m, m.altitude + 2, blue)
      }
      return true
    }
    return false
  }
  return { fleet, active, mechs, tick, reset, jam, hit, ready, reportHit,
    get onSignal(){return units.filter(c=>c.priority && !c.taken)},
    get incidentUnit(){return incidentUnit} }
}
