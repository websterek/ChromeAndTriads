import { cars, fixtures, lights, dist } from './world.js'
import { clear, level } from './layout.js'
import { lineOpen } from './navigation.js'
import { restorePole } from './destruction.js'
import { drawResponse, hideCrew } from './rescueView.js'

const names = { fire: 'Fire brigade', grid: 'Grid repair', road: 'Street maintenance', medical: 'Air medics' }
const workTime = { fire: 7, grid: 7, medical: 3, road: 4 }
const clamp = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => x * x * (3 - 2 * x)
const phases = ['Dispatch', 'Crew inbound', 'Deploying crew', 'On scene', 'Returning to base']

// Crews lower from a hovering vehicle onto an open spot facing the incident.
function landing(call) {
  const reach = call.kind === 'fire' ? 4.4 : 1.75
  for (let i = 0; i < 16; i++) {
    const a = call.heading + (i * Math.PI) / 8
    const x = call.x + Math.sin(a) * reach,
      z = call.z + Math.cos(a) * reach
    if (
      clear(x, z, 0.55) &&
      lineOpen({ x, z }, call, 0.1) &&
      !cars.some((c) => level(c) < 1 && dist(c, { x, z }) < 2.3)
    )
      return { x, z }
  }
}
export function emergencyService({ life, data, tip, earn, tone, alarm, damage, explode, evacuate, energy, spend }) {
  const calls = new Set(),
    fires = new Set()
  let now = 0,
    id = 0,
    ambient = 65,
    rotation = 0,
    nextDamage = 0
  function report(kind, target, delay) {
    const c = {
      kind,
      target,
      x: target.x,
      z: target.z,
      name: names[kind],
      age: 0,
      progress: 0,
      stage: 0,
      delay,
      heading: ++id * 2.4,
    }
    calls.add(c)
    return c
  }
  function ignite(target, liable = false, secondary = false, cause = 'Engine overheated') {
    if (
      !target ||
      target.burning ||
      (target.exploded && target.damage >= .9) ||
      target.coolFire > now ||
      fires.size >= 3 ||
      level(target) > 1 ||
      target.tool ||
      target.flying ||
      target.towed ||
      target.responding ||
      target.type === 'Patrol'
    )
      return
    const c = report('fire', target, 5)
    c.facade = !!target.facade
    c.liable = liable
    c.secondary = secondary
    c.name = c.facade ? 'Building fire' : 'Vehicle fire'
    c.strength = 0.6
    if (!c.facade) {
      c.fuse = target.damage >= .8 ? 18 : 26
      c.cause=cause
      target.fireCall=c
    }
    c.panic = 0
    if (c.facade) {
      c.x += target.dx * 0.9
      c.z += target.dz * 0.9
      c.heading = Math.atan2(target.dx, target.dz)
    } else {
      target.boosting = false
      target.pass = target.hold = null
      target.damage = Math.max(target.damage, 0.48)
      target.g.children[0].scale.z = 1 - 0.12 * target.damage
    }
    target.burning = true
    fires.add(c)
    return c
  }
  function finish(c, helped = false) {
    if (c.done) return
    c.done = true
    c.stage = 4
    c.departed = c.age
    if (c.kind === 'fire') {
      fires.delete(c)
      c.target.burning = false
      c.target.fireCall=null
      c.target.coolFire = now + 95
      if (helped) {
        if (!c.liable) {
          data.rep++
          earn(160)
          tip('Fire contained • ₡160 • +1 REP')
        } else tip('Fire contained')
      }
    }
    if (!c.flight) {
      hideCrew(c)
      calls.delete(c)
    }
  }
  function extinguish(target) {
    const fire = [...fires].find(call=>call.target===target)
    if(fire)finish(fire)
  }
  function stillNeeded(c) {
    const o = c.target
    if (c.kind === 'grid') return life.faults.has(o) && o.outage === c.ticket
    if (c.kind === 'medical') return o.aid && o.aid === c.ticket
    if (c.kind === 'road') return o.fall && o.fall === c.ticket
    return true
  }
  function work(c, dt, p) {
    const o = c.target
    if (c.kind === 'road' && (cars.some((car) => dist(car, o) < 3) || dist(p, o) < 1.2)) return
    c.progress += dt
    if (c.kind === 'fire') c.strength = Math.max(0, 1 - c.progress / workTime.fire)
    if (c.kind === 'grid') o.repair = c.progress
    if (c.progress < workTime[c.kind]) return
    if (c.kind === 'road') restorePole(o)
    if (c.kind === 'medical') life.recover(o)
    if (c.kind === 'grid') life.restore(o)
    finish(c)
    if (dist(p, c) < 35) {
      tone(860)
      tip(
        c.kind === 'fire'
          ? 'Fire contained'
          : c.kind === 'grid'
            ? 'Grid service • Power restored'
            : c.name + ' • All clear',
      )
    }
  }
  function flight(c, dt, p) {
    if (!c.flight && !c.done) {
      if (c.age < c.delay) return
      const spot = landing(c)
      if (!spot && c.age < c.delay + 6) return
      c.spot = spot || { x: c.x + 1, z: c.z }
      c.arrived = c.age
      c.stage = 1
      c.flight = {}
      if (dist(p, c) < 24) tone(680)
    }
    const f = c.flight
    if (!f) return
    const t = c.age - c.arrived
    if (c.done) {
      const out = c.age - c.departed
      f.drop = Math.max(0, f.drop - dt * 0.8)
      f.y += dt * 4
      f.x += Math.sin(c.heading) * out * dt * 5
      f.z += Math.cos(c.heading) * out * dt * 5
      if (out > 4) {
        hideCrew(c)
        calls.delete(c)
      }
      return
    }
    // Maintenance and medical calls have already waited for local workers.
    // Give every crew a visible flight in and a separate deployment phase.
    const approach = 8
    const remaining = 1 - smooth(clamp(t / approach))
    f.x = c.spot.x + Math.sin(c.heading) * remaining * 68
    f.z = c.spot.z + Math.cos(c.heading) * remaining * 68
    f.y = 4.8 + remaining * 38
    f.drop = clamp((t - approach) / 2)
    c.stage = t < approach ? 1 : f.drop < 1 ? 2 : 3
    if (c.stage === 3) work(c, dt, p)
  }
  function fireTick(c, dt, p, inside, ride) {
    if (!c.facade) {
      c.x = c.target.x
      c.z = c.target.z
      if (
        c.target.step &&
        !c.target.visit &&
        c.target.rigid.getLinearVelocity().length() < 0.75 &&
        dist(p, c) < 40 &&
        !inside
      )
        evacuate(c.target, p)
    }
    if (!c.facade) {
      // Crews can stabilize the hull while they work. A car already in
      // the canal is cooled by the water before the next fire tick.
      if (c.target.immersion > .4) return finish(c)
      if (!c.progress) c.fuse -= dt
      if (c.fuse <= 0) {
        finish(c)
        explode(c.target,c.cause)
        if (!inside && c.target!==ride && dist(c,p)<32) tip('Vehicle exploded • '+c.cause)
        return
      }
      if (!c.evacuateWarning && c.fuse <= 6 && dist(c,p)<32) {
        c.evacuateWarning = true
        tip('Vehicle about to explode • Keep clear')
      }
    }
    if (!c.progress) c.strength = clamp(c.strength + dt * 0.11)
    if (c.panic <= c.age) {
      c.panic = c.age + 3.5
      if (!inside && dist(c, p) < 45) alarm(c, 10)
      if (!c.warned && dist(c, p) < 30) {
        c.warned = true
        tip(c.name + ' • Fire brigade dispatched')
      }
    }
    if (
      !inside &&
      level(p) < 1.2 &&
      now >= nextDamage &&
      (ride === c.target || dist(c, p) < 2.25) &&
      lineOpen(c, p, 0.05)
    ) {
      nextDamage = now + 1
      damage(ride === c.target ? 5 : 3, c.name)
    }
    // A single neighbouring ignition is possible. Never cascade across the map.
    if (!c.secondary && !c.spread && c.age >= 15 && c.strength > 0.7) {
      c.spread = true
      const next = cars.find(
        (o) =>
          o !== c.target &&
          !o.canFly &&
          !o.step &&
          !o.burning &&
          !o.tool &&
          level(o) < 1 &&
          dist(c, o) < 4.8 &&
          lineOpen(c, o, 0.1),
      )
      if (next) ignite(next, true, true)
    }
  }
  function ambientCall(p) {
    const nearby = (o) => !o.burning && !(o.coolFire > now) && dist(o, p) > 13 && dist(o, p) < 34
    const building = () => lights.find((o) => nearby(o) && clear(o.x + o.dx, o.z + o.dz, 0.3))
    const car = () =>
      cars.find(
        (o) =>
          nearby(o) &&
          !o.canFly &&
          !o.tool &&
          !o.visit &&
          !o.taken &&
          !o.towed &&
          o.rigid.isActive() &&
          o.type !== 'Patrol' &&
          !o.responding &&
          level(o) < 1,
      )
    return ignite(rotation % 2 ? car() || building() : building() || car())
  }
  function tick(t, dt, p, ride, inside, free, protectedRun) {
    now = t
    for (const o of cars)
      if (o.overheat) {
        o.overheat = false
        if (!inside && !protectedRun && dist(o, p) < 45) ignite(o,true,false,'Collision damaged the engine')
      }
    if (free && !fires.size && !life.faults.size && (ambient -= dt) <= 0) {
      if (ambientCall(p)) {
        rotation++
        ambient = 155 + (rotation % 3) * 14
      } else ambient = 15
    }
    for (const o of life.faults) {
      if (o.support || now < o.backupAt || (o.worker && now < o.backupAt + 16 + (o.repair ? 7 : 0))) continue
      const c = report('grid', o, 0)
      c.ticket = o.outage
      o.support = true
      if (o.worker) {
        o.worker.call = null
        o.worker.route = null
        o.worker = null
      }
    }
    for (const o of life.casualties) {
      if (o.aid.support || now < o.aid.backupAt || (o.aid.worker && now < o.aid.backupAt + 7)) continue
      const c = report('medical', o, 0)
      c.ticket = o.aid
      o.aid.support = true
      if (o.aid.worker) {
        o.aid.worker.call = null
        o.aid.worker.route = null
        o.aid.worker = null
      }
    }
    for (const o of fixtures) {
      if (!o.fall?.rest || o.fall.support || o.fall.age < 8 || dist(o, p) > 50) continue
      if ([...calls].filter((c) => c.kind === 'road').length >= 2) break
      const c = report('road', o, 0)
      c.ticket = o.fall
      o.fall.support = true
    }
    for (const c of calls) {
      c.age += dt
      if (!c.done && !stillNeeded(c)) finish(c)
      if (!c.done && c.kind === 'fire') fireTick(c, dt, p, inside || protectedRun, ride)
      flight(c, dt, p)
    }
  }
  function help(p, range, run, free = false, accept = () => true) {
    const c = [...fires].find((o) => dist(o, p) < range && accept(o) && lineOpen(o, p, 0.1))
    if (!c || level(p) > 1) return ''
    if (run) {
      if (!free && energy() < 20) tip('Need 20 link or an Engineer')
      else {
        if (!free) spend(20)
        finish(c, true)
        tone(570)
      }
    }
    return free ? 'Suppress fire' : 'Suppress fire • 20 link'
  }
  function status(p) {
    const c = [...fires].find(c=>dist(c,p)<24) || [...calls].find(c => !c.done && dist(c,p)<24)
    if (!c) return ''
    return (
      c.name +
      ' • ' +
      (c.kind==='fire'&&!c.facade&&!c.progress ? 'Blast in '+ Math.ceil(c.fuse) +' s' : phases[c.stage]) +
      (c.stage === 3 ? ' ' + Math.floor((100 * c.progress) / workTime[c.kind]) + '%' : '')
    )
  }
  return {
    calls,
    fires,
    ignite,
    extinguish,
    tick,
    help,
    status,
    draw: (p, hidden) => drawResponse(calls, now, p, hidden),
  }
}
