import { schedule, planCommute, arrive, workPose } from './commutes.js'
import { turretHead } from './devices.js'
import { medicRange } from './crowd.js'
import { randomChoice } from './variety.js'
import { tr } from './locale.js'
import { footTraffic } from './footTraffic.js'
import { curbs, margin } from './roads.js'
import * as T from 'three'
import {
  scene,
  bots,
  places,
  addresses,
  markets,
  cars,
  props,
  fixtures,
  dist,
  voxels,
  stride,
  walkStride,
} from './world.js'
import { clear, level } from './layout.js'
import { lineOpen, pathTo } from './navigation.js'

// Power is shared by traffic, street lights, shops and police dispatch.
const faults = new Set()
export function outageAt(p) {
  for (const site of faults) if ((p.x - site.x) ** 2 + (p.z - site.z) ** 2 < 32 ** 2) return site
}
function cabinet(turret) {
  const g = voxels(0.1, (f) => {
    f(-6, 0, -5, 12, 2, 10, '#4c5778')
    f(-5, 2, -4, 10, 16, 8, '#1c2343')
    f(-6, 18, -5, 12, 2, 10, '#ffb32a')
    for (const s of [-5, 4]) {
      f(s, 3, -4, 1, 14, 9, '#fe7828')
      for (let y = 4; y < 16; y += 4) f(s, y, -4, 1, 2, 9, '#311431')
    }
    for (let y = 3; y <= 6; y += 2) f(-3, y, 4, 6, 1, 1, '#57759a')
    for (let y = 0; y < 7; y++) f(-1 + Math.floor(y / 3), 8 + y, 4, 2, 1, 1, '#fdf98e')
    f(-3, 11, 4, 6, 1, 1, '#fff291')
    f(-2, 20, -2, 4, 1, 4, '#0c1937')
  })
  const indicator = new T.MeshBasicMaterial({ color: turret ? '#ffffff' : '#53ffcc', vertexColors:turret })
  const beacon = turret ? turretHead() : new T.Mesh(new T.BoxGeometry(0.52,0.38,0.52),indicator)
  beacon.material=indicator
  beacon.position.y = turret ? 2 : 2.28
  g.add(beacon)
  const ring = new T.Mesh(new T.RingGeometry(1.24, 1.34, 24), indicator)
  if (turret) {
    const color=new T.Color('#b57bff')
    const rgb=[]
    for(let i=0;i<ring.geometry.attributes.position.count;i++) rgb.push(color.r,color.g,color.b)
    ring.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  }
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.12
  g.add(ring)
  return g
}
const stops = [...places, ...markets, ...addresses]
const everydayStops = stops.filter((s) => !['Precinct', 'Clinic', 'Circuit'].includes(s.name))
const onPavement=(x,z)=>margin(x,z)>=.3
export const junctions = (() => {
  const sites = []
  function install(x, z) {
    if (
      !clear(x, z, 0.85) ||
      sites.some((s) => dist(s, { x, z }) < 57) ||
      stops.some((s) => dist(s, { x, z }) < 4)
    )
      return
    sites.push({ x, z })
  }
  install(14, 31.5)
  for (const { x, z } of curbs(14)) install(x, z)
  return sites
})()

export function cityLife({ tip, tone, menu, crime, earn, save, data, energy, spend, scatter, voice, present }) {
  const sites = junctions.map(({ x, z }, i) => {
    const mounted = i%3===0
    const g = cabinet(mounted)
    g.position.set(x, 0, z)
    scene.add(g)
    return { g, x, z, turret:mounted?g.children[0]:null, name: 'Grid ' + String(i + 1).padStart(2, '0'), cool: 0 }
  })
  let controlled, passenger
  let now = 0,
    serial = 0,
    nextPlan = 0
  const locals = bots.filter((o) => o.ambient)
  function joinCrowd(o) {
    o.planAt = now + 3
    o.serial = serial++
    locals.push(o)
  }
  const exchanges = [
    ['Still on nights?', 'Until they fix the sun.'],
    ['Is the last train running?', 'Only as far as the docks.'],
    ['How was your shift?', 'I could sleep for a week.'],
    ['Did you get my message?', 'All six of them.'],
    ['Ramen after work?', 'Save me a seat.'],
  ]
  const bubbles = []
  const pedestrians = footTraffic()
  // Stagger decisions so the pathfinder never has to plan a whole district at once.
  for (const o of locals) {
    o.serial = serial++
    o.planAt = (o.serial % 21) * 0.11
    if (o.role === 'Engineer') {
      const station = sites.reduce((a,b)=>dist(o,a)<dist(o,b)?a:b)
      if (dist(o,station)<34) o.station = station
    }
    if (o.role === 'Resident' && o.serial % 3 === 0) schedule(o, places)
  }
  function say(o, line, ttl = 3, urgent = false) {
    if (!o.g || (!urgent && o.said > now)) return
    if (urgent) {
      for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].o === o) bubbles.splice(i, 1)
    }
    o.said = now + ttl + 3
    bubbles.push({ o, line, urgent, end: now + ttl })
  }
  function breakGrid(s, source) {
    if (!s || s.cool > now || faults.has(s)) return false
    faults.add(s)
    s.outage = (s.outage || 0) + 1
    s.backupAt = now + 6
    s.support = false
    s.dispatch = now + 2
    s.repair = 0
    s.source = source
    s.notice = now + 9
    s.g.children[0].material.color.set('#ff384a')
    scatter(s, s, 0xffac20)
    if (source === 'raid') crime(15)
    tone(135)
    if (source !== 'storm' && source !== 'reserve') tip('Power diverted • Traffic slows and cameras go dark')
    return true
  }
  function restore(s) {
    faults.delete(s)
    s.support = false
    if (s.worker) {
      s.worker.call = null
      s.worker.route = null
      s.worker = null
    }
    s.g.children[0].material.color.set(s.turret?'#ffffff':'#53ffcc')
    s.g.children[0].scale.setScalar(1)
    s.g.children[1].scale.setScalar(1)
    s.cool = now + 65
    tone(870)
  }
  function service(s, host) {
    if (faults.has(s)) {
      const cost = freeRestart(host,s) ? 0 : 25
      if (energy() < cost) return tip('Need 25 link energy or an Engineer')
      spend(cost)
      restore(s)
      if (s.source === 'storm') {
        data.rep++
        data.restarts = (data.restarts || 0) + 1
        earn(220)
        tip('Power restored • ₡220 • +1 REP')
      } else tip('Power restored • Cameras online')
      return
    }
    const silent = host.role === 'Engineer' || host.role === 'Weaver' || data.ledger === 'public'
    menu(
      s.name + '  /  Junction',
      'Divert this block’s reserve into your shell. Traffic slows, market games shut down and police lose long-range tracking until a technician arrives. An Engineer or Weaver can hide the diversion.',
      [
        [
          silent ? 'Bypass meter • +40 link' : 'Siphon power • +40 link • 1 star',
          () => {
            if (breakGrid(s, silent ? 'bypass' : 'raid')) spend(-40)
          },
        ],
      ],
      'utility',
    )
  }
  const casualties = new Set()
  function injury(o, liable) {
    if (!o.ambient || casualties.has(o)) return
    casualties.add(o)
    const witness = locals.find(
      (v) =>
        v !== o &&
        v !== controlled &&
        v !== passenger &&
        v.g &&
        !v.aid &&
        !v.call &&
        !v.motorist &&
        !v.fall &&
        !(v.fear > now) &&
        margin(v.x, v.z) > 0 &&
        dist(v, o) < 9 &&
        lineOpen(v, o),
    )
    if (witness) {
      witness.watching = o
      witness.pause = now + 2.4
      say(witness, 'Crash here! Sending the location.', 2.4, true)
    }
    o.aid = { backupAt: now + 10, dispatch: now + (witness ? 0.4 : 1.5), liable, repair: 0 }
    o.route = null
    o.pause = 0
    say(o, 'My servos! Anyone got a cell?')
  }
  function recover(o) {
    const medic = o.aid.worker
    if (medic) {
      medic.call = null
      medic.route = null
    }
    casualties.delete(o)
    o.aid = null
    o.said = 0
    o.pause = now + 1
    say(o, 'Back online. Thanks.')
  }
  function firstAid(host, run) {
    const patient = [...casualties].find(
      (o) =>
        o !== host && !o.fall && dist(host, o) < (host.role === 'Medic' ? 6 : 2.7) && lineOpen(host, o, 0.1),
    )
    if (!patient) return ''
    const cost = host.role === 'Medic' ? 0 : 20
    if (run) {
      if (energy() < cost) {
        tip('Need a Medic shell or 20 link')
        return 'Low energy'
      }
      spend(cost)
      if (!patient.aid.liable) {
        data.rep++
        data.rescues = (data.rescues || 0) + 1
        earn(120)
        tip('Street rescue • ₡120 • +1 REP')
      } else tip('Shell rebooted • No bounty for your own crash')
      recover(patient)
    }
    return cost ? 'Reboot victim • 20 link' : 'Medic • Reboot victim'
  }
  function dispatch(t, dt, available, host, rider) {
    for (const o of casualties) {
      const call = o.aid
      if (o === host || o === rider) {
        recover(o)
        continue
      }
      if (call.worker && !available(call.worker)) {
        call.worker.call = null
        call.worker.route = null
        call.worker = null
        call.repair = 0
      }
      if (!o.g || o.fall) continue
      if (!call.worker && !call.support && t > call.dispatch) {
        call.dispatch = t + 3
        const medics = locals.filter(
          (m) => m.role === 'Medic' && !m.call && available(m) && dist(o, m) < medicRange,
        )
        const m = medics.sort((a, b) => dist(o, a) - dist(o, b)).find((m) => assign(m, o))
        if (m) {
          call.worker = m
          m.call = call
          m.pause = 0
          say(m, 'Medic coming through!')
        }
      }
      if (call.worker && dist(o, call.worker) < 2.1) {
        call.repair += dt
        if (call.repair > 3) {
          recover(o)
          continue
        }
      }
      say(o, call.worker ? 'Stay with me.' : 'Need a reboot!')
    }
  }
  function action(host, run) {
    if (level(host) > 1) return ''
    const help = firstAid(host, run)
    if (help) return help
    return powerAction(host, run)
  }
  function freeRestart(host, site) {
    return host.tool === 'service' || host.role === 'Engineer' || props.some(o=>o.role==='Drum' && level(o)<.4 && dist(o,site)<2.4 && o.tumble.lift<.35)
  }
  function powerAction(host, run) {
    const s = sites.find((s) => {
      const down = faults.has(s)
      const range = down && host.role === 'Engineer' ? 6 : 2.5
      return dist(s, host) < range && lineOpen(host, s, 0.1)
    })
    if (!s) return ''
    if (s.cool > now) return ''
    const down = faults.has(s)
    if (run) service(s, host)
    return down ? 'Restart ' + s.name + (freeRestart(host,s) ? ' • Free' : ' • 25 link') : 'Divert ' + s.name
  }
  function hit(p) {
    if (p.y > 2.65) return false
    const s = sites.find((s) => dist(s, p) < 0.85)
    return breakGrid(s, 'raid')
  }
  function assign(o, to) {
    const nodes = lineOpen(o, to) ? [] : pathTo(o, to)
    if (!nodes.length && !lineOpen(o, to)) return false
    o.route = [...nodes, to]
    o.retries = 0
    o.destination = to
    o.progressAt = now + 4
    o.check = { x: o.x, z: o.z }
    return true
  }
  // The diversion uses a real worker and the same routes, traffic rules
  // and repair callbacks as outages caused by storms.
  let diversion = null
  function hire(site, host, rider) {
    if (diversion) return tip('A crew is already en route to ' + diversion.site.name)
    if (data.cash < 160) return tip('Need ₡160 for an off-book call')
    if (faults.has(site) || site.cool > now) return tip(site.name + ' is offline or resetting')
    const engineers = locals.filter(
      (o) =>
        o.role === 'Engineer' &&
        o !== host &&
        o !== rider &&
        o.g &&
        !o.aid &&
        !o.fall &&
        !o.call &&
        dist(o, site) < 34 &&
        !(o.fear > now || o.dazed > now),
    )
    engineers.sort((a, b) => dist(a, site) - dist(b, site))
    const o = engineers.find((o) => assign(o, site))
    if (!o) return tip('No free Engineer nearby • Move closer to the junction')
    diversion = { site, o, until: now + 28 }
    o.call = diversion
    o.pause = o.talk = 0
    o.said = 0
    say(o, 'Inspection at ' + site.name)
    tip('Engineer en route • Keep the crew safe • Payment on arrival')
  }
  function workOrder(host, rider) {
    if (!diversion) return
    const { site, o, until } = diversion
    const stopped =
      now > until ||
      o.call !== diversion ||
      !o.route ||
      o === host ||
      o === rider ||
      !o.g ||
      o.fall ||
      o.aid ||
      o.dazed > now ||
      o.fear > now ||
      faults.has(site) ||
      data.cash < 160
    if (!stopped && dist(site, o) > 1.65) return
    if (o.call === diversion) {
      o.call = null
      o.route = null
      o.pause = now + 3
    }
    diversion = null
    if (stopped || !breakGrid(site, 'bypass')) return tip('Diversion interrupted • No charge')
    data.cash -= 160
    save()
    site.dispatch = now + 14
    site.backupAt = now + 19
    o.said = 0
    say(o, 'Fourteen seconds. Go.')
  }
  function tick(t, dt, p, host, rider, inside) {
    now = t
    controlled = host
    passenger = rider
    workOrder(host, rider)
    pedestrians.observe(t, dt, p, host, rider, bots, cars, props, fixtures,present)
    const available = (o) =>
      !o.journey && !o.aid && !o.linkRecovery &&
      o.g &&
      o !== host &&
      o !== rider &&
      !o.fall &&
      !(o.fear > now || o.dazed > now || o.talk > now)
    dispatch(t, dt, available, host, rider)
    for (const s of sites) {
      s.g.visible = !inside && dist(s, p) < 52
      if (!faults.has(s)) continue
      s.g.children[1].scale.setScalar(1.15 + 0.22 * Math.sin(now * 6))
      if (!s.turret) s.g.children[0].scale.y = 1 + 0.44 * Math.sin(now * 10)
      if (s.worker && !available(s.worker)) {
        s.worker.call = null
        s.worker.route = null
        s.worker = null
        s.repair = 0
      }
      if (!s.worker && !s.support && s.g.visible && s.dispatch < t) {
        s.dispatch = t + 3
        const crew = locals
          .filter((o) => available(o) && o.role === 'Engineer' && !o.call && dist(o, s) < 42)
          .sort((a, b) => dist(a, s) - dist(b, s))
        const o = crew.find((o) => assign(o, s))
        if (o) {
          s.worker = o
          o.call = s
          o.pause = 0
          say(o, 'On my way to ' + s.name)
        }
      }
      if (s.worker && dist(s.worker, s) < 1.9) {
        s.repair += dt
        say(s.worker, 'Rewiring…')
        if (s.repair > 7) {
          const o = s.worker
          restore(s)
          o.said = 0
          say(o, 'Lights are back!')
          if (s.source !== 'storm' && dist(s, p) < 34) tip('Engineer restored ' + s.name + ' • Cameras live')
        }
      }
    }
    if (inside || nextPlan > t) return
    nextPlan = t + 0.09
    let selected
    for (const o of locals) {
      if (!available(o) || o.call || o.volunteer || o.route || o.pause > t || o.planAt > t || dist(o, p) > 44) continue
      if (!selected || o.planAt < selected.planAt) selected = o
    }
    if (!selected) return
    const o = selected
    o.planAt = t + 6
    if (planCommute(o,t,assign,outageAt,say)) return
    // Inspect the local power junction between errands, so the district
    // retains an engineer even as other pedestrians commute across town.
    if (o.station && !(o.inspectedUntil > now) && !outageAt(o.station) && assign(o,o.station)) {
      o.inspectedUntil = now + 30
      return
    }
    const destinations = o.role === 'Resident' ? everydayStops : stops
    const options = destinations.filter((s) => dist(o, s) > 6 && dist(o, s) < 39 && (!o.station || dist(s,o.station)<25) && !outageAt(s))
    if (options.length) {
      const dest = randomChoice(options, o.destination)
      const goal = { x: dest.x + 0.8 * Math.sin(o.serial), z: dest.z, name: dest.name }
      assign(o, clear(goal.x, goal.z, 0.55) ? goal : dest)
    }
  }
  // The static navigation mesh doesn't include vehicles. Add two temporary
  // corners around a stopped car when it blocks the next few steps.
  function skirtCar(o, car) {
    const goal = o.route[0]
    if (goal.around || o.detourAt > now || car === o.motorist || dist(o, goal) < 2) return
    const c = Math.cos(car.angle),
      s = Math.sin(car.angle)
    const x = (o.x - car.x) * c - (o.z - car.z) * s,
      z = (o.x - car.x) * s + (o.z - car.z) * c
    const u = (goal.x - car.x) * c - (goal.z - car.z) * s,
      v = (goal.x - car.x) * s + (goal.z - car.z) * c
    const span = dist(o, goal)
    let blocked = false
    for (let d = 0.35; d < Math.min(4, span); d += 0.35) {
      if (Math.abs(x + ((u - x) * d) / span) < 1.76 && Math.abs(z + ((v - z) * d) / span) < 3) {
        blocked = true
        break
      }
    }
    if (!blocked) return
    o.detourAt = now + 0.6
    const corner = (a, b) => ({ x: car.x + a * c + b * s, z: car.z - a * s + b * c, around: true })
    const side = Math.abs(x) / 1.7 > Math.abs(z) / 2.9
    let best,
      cost = Infinity
    for (const dir of [-1, 1]) {
      const a = side ? corner(Math.sign(x) * 2.35, dir * 3.6) : corner(dir * 2.35, Math.sign(z) * 3.6)
      const b = side ? corner(Math.sign(u) * 2.35, dir * 3.6) : corner(dir * 2.35, Math.sign(v) * 3.6)
      if (!lineOpen(o, a, 0.4) || !lineOpen(a, b, 0.4) || !clear(b.x, b.z, 0.4)) continue
      const length =
        dist(o, a) +
        dist(a, b) +
        dist(b, goal) +
        (cars.some((other) => other !== car && (dist(other, a) < 3 || dist(other, b) < 3)) ? 10 : 0)
      if (length < cost) {
        cost = length
        best = dist(a, b) < 0.1 ? [a] : [a, b]
      }
    }
    if (best) o.route.unshift(...best)
  }
  function reroute(o) {
    if (!o.destination || o.retries >= 2) return false
    const obstacles = [...cars, ...props].filter(
      (b) =>
        b !== o.motorist &&
        level(b) < 1 &&
        dist(o, b) < 15 &&
        b.rigid.getLinearVelocity().lengthSquared() < 1,
    )
    const nodes = pathTo(o, o.destination, false, (q) =>
      obstacles.some((b) => dist(q, b) < (b.type ? 3.25 : 1.4)),
    )
    if (!nodes.length) return false
    o.route = [...nodes.slice(1), o.destination]
    o.retries = (o.retries || 0) + 1
    o.passUntil = 0
    return true
  }
  function advanceWalker(o, dx, dz, speed, dt, allowed) {
    const step = pedestrians.steer(o, dx, dz, speed, dt,allowed)
    const {x,z}=o
    o.x += step.x * speed * dt
    o.z += step.z * speed * dt
    o.g.position.set(o.x, 0, o.z)
    walkStride(o,x,z,dt)
  }
  function walk(o, dt, p) {
    if (!o.ambient) return false
    if (o.aid) {
      stride(o, 0, dt)
      o.g.children[0].rotation.x = -0.65
      o.g.children[3].rotation.x = 1.95 + Math.sin(now * 3) * 0.35
      o.g.children[5].rotation.y = 0.34 * Math.sin(now * 2)
      return true
    }
    if(o.journey?.phase==='browse'){
      const {s,age}=o.journey
      const beat=Math.sin(age*7)
      const dance=s.role==='Jukebox'
      o.g.rotation.y=Math.atan2(o.x-s.x,o.z-s.z)+(dance?.28*beat:0)
      stride(o,dance?3:0,dt)
      o.g.children[2].rotation.x=1.1+.45*beat
      if(dance)o.g.children[4].rotation.x=1.1-.45*beat
      else o.g.children[2].children[1].rotation.x=1+beat*.55
      return true
    }
    if (o.motorist && !o.route?.length) return true
    if (o.yieldCar) {
      const c = o.yieldCar
      const lateral = (o.x - c.x) * c.fz - (o.z - c.z) * c.fx
      if (o.call || o.motorist || !c.step || !c.wait || Math.abs(lateral) > 2.35 || dist(o, c) > 6.5)
        o.yieldCar = null
      else {
        const sign = Math.sign(lateral) || -1
        advanceWalker(o, c.fz * sign, -c.fx * sign, 3.6, dt)
        return true
      }
    }
    if (o.watching && (o.pause <= now || !o.watching.aid || o.call)) o.watching = null
    if (o.commute?.phase === 'working' && !o.call && !o.volunteer && !o.route) {
      if (outageAt(o.commute.work)) o.pause = o.planAt = now
      else if (o.pause > now) {
        workPose(o,now,dt,o.commute.work)
        return true
      }
    }
    if (o.pause > now && !o.call) {
      if (o.watching) o.g.rotation.y = Math.atan2(o.x - o.watching.x, o.z - o.watching.z)
      stride(o, 0, dt)
      o.g.children[3].rotation.x = 0.85 + 0.45 * Math.sin(now * 6)
      return true
    }
    if (!o.route) {
      if (dist(o, p) > 44) return false
      const angle = o.walkAngle ?? (o.axis === 'x' ? Math.PI / 2 : 0)
      const sign = Math.sign(o.step)
      const dx=Math.sin(angle)*sign,dz=Math.cos(angle)*sign
      const edge=margin(o.x,o.z)
      if(edge<.4){
        // Move across a lane to the closest free curb instead of strolling along it.
        if(!o.curb||dist(o,o.curb)>12){
          let best=Infinity
          for(let i=0;i<16;i++){
            const x=Math.sin(i*Math.PI/8),z=Math.cos(i*Math.PI/8)
            for(let d=1;d<Math.min(best,13);d++){
              const q={x:o.x+x*d,z:o.z+z*d}
              if(!clear(q.x,q.z,.4))break
              if(margin(q.x,q.z)>.85){best=d;o.curb=q;break}
            }
          }
        }
        if(o.curb){
          const d=Math.max(.1,dist(o,o.curb))
          advanceWalker(o,(o.curb.x-o.x)/d,(o.curb.z-o.z)/d,2.6,dt)
          return true
        }
      }else o.curb=null
      const open=sign=>margin(o.x+dx*.7*sign,o.z+dz*.7*sign)>=.3 &&
        clear(o.x+dx*.7*sign,o.z+dz*.7*sign,.44)
      if(open(1))advanceWalker(o,dx,dz,Math.abs(o.step),dt,onPavement)
      else if(open(-1)){
        o.step*=-1
        advanceWalker(o,-dx,-dz,Math.abs(o.step),dt,onPavement)
      }else advanceWalker(o,dx,dz,Math.abs(o.step),dt,onPavement)
      return true
    }
    if (!o.volunteer && !o.call && !o.motorist && o.destination && o.destination !== o.commute?.home && outageAt(o.destination)) {
      say(o, 'No power there. Change of plans.')
      o.route = null
      o.planAt = now
      stride(o, 0, dt)
      return true
    }
    if (now > o.progressAt) {
      if (o.route.length && dist(o, o.check) < 0.85 && !reroute(o)) {
        o.route = null
        if (o.call) {
          o.call.worker = null
          o.call.repair = 0
          o.call = null
        }
        o.pause=now+.7
        stride(o,0,dt)
        return true
      }
      o.progressAt = now + 4
      o.check = { x: o.x, z: o.z }
    }
    while (o.route.length && dist(o, o.route[0]) < (o.route.length === 1 ? 1.26 : 0.62)) o.route.shift()
    if (!o.route.length) {
      stride(o, 0, dt)
      if (o.call) {
        o.progressAt = now + 5
        o.g.children[3].rotation.x = 1.6 + Math.sin(now * 12) * 0.4
        return true
      }
      if (o.motorist || o.volunteer || arrive(o,now,say)) return true
      const near = locals.find((v) => v !== o && v.g && v.pause > now && dist(o, v) < 3.6)
      if (near) {
        o.g.rotation.y = Math.atan2(o.x - near.x, o.z - near.z)
        near.g.rotation.y = Math.atan2(near.x - o.x, near.z - o.z)
        const [question, answer] =
          exchanges[(o.serial + near.serial + Math.floor(now / 8)) % exchanges.length]
        say(o, question)
        say(near, answer)
      } else if (o.station && o.destination === o.station) say(o,'Power check complete.')
      else if (o.serial % 3 === 0)
        say(
          o,
          {
            Ramen: 'Two cells, extra broth.',
            Clinic: 'Still got that twitch.',
            Metro: 'Missed it again.',
            Karaoke: 'Play the old one.',
          }[o.destination.name] || 'Put it on my tab.',
        )
      o.pause = now + 3 + Math.random() * 4
      o.planAt = o.pause
      o.route = null
      return true
    }
    const target = o.route[0]
    let dx = target.x - o.x,
      dz = target.z - o.z
    const d = Math.hypot(dx, dz) || 1
    dx /= d
    dz /= d
    const speed = o.call ? 3.9 : 1.55 + Math.abs(o.step)
    // Check both lanes before stepping off the curb.
    for (const c of cars) {
      if (level(c) > 1 || Math.abs(c.x - o.x) > 11 || Math.abs(c.z - o.z) > 11) continue
      const v = c.rigid.getLinearVelocity()
      if (v.lengthSquared() < 4) {
        if (v.lengthSquared() < 0.65 && dist(c, o) < 6) skirtCar(o, c)
        continue
      }
      if (
        margin(o.x, o.z) > -0.5 &&
        Math.hypot(c.x + v.x * 0.67 - o.x - dx * 1.35, c.z + v.y * 0.67 - o.z - dz * 1.35) < 3.2
      ) {
        stride(o, 0, dt)
        return true
      }
    }
    advanceWalker(o, dx, dz, speed, dt)
    return true
  }
  const labels = Array.from({ length: 3 }, () => {
    const b = document.createElement('span')
    b.className = 'remark'
    document.getElementById('hud').append(b)
    return b
  })
  function draw(p, camera, hidden, indoors=false) {
    let used = 0
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const bubble=bubbles[i]
      const { o, end, line, urgent } = bubble
      if (end < now || !o.g) {
        bubbles.splice(i, 1)
        continue
      }
      if (hidden || used === 3 || !o.g.visible || !!o.indoor!==indoors || dist(o, p) > 15) continue
      const v = new T.Vector3(o.x, level(o)+3.35, o.z).project(camera)
      if (Math.abs(v.x) > 0.7 || Math.abs(v.y) > 0.65) continue
      const label = labels[used++]
      if(!bubble.spoken && !urgent && dist(o,p)<9){
        bubble.spoken=true
        voice?.(o,line)
      }
      label.className = urgent ? 'remark alarm' : 'remark'
      label.textContent = tr(line)
      label.style.left = (v.x + 1) * 50 + '%'
      label.style.top = (1 - v.y) * 50 + '%'
    }
    labels.forEach((b, i) => (b.hidden = i >= used))
  }
  function status(p) {
    const s = outageAt(p)
    if (!s || now > s.notice) return ''
    return (
      'Local blackout • Traffic slowed • ' +
      (s.worker
        ? s.repair
          ? 'Repairing'
          : 'Engineer inbound'
        : s.support ? 'Grid crew inbound' : 'Dispatching Engineer')
    )
  }
  return {
    advanceWalker,
    outageAt,
    joinCrowd,
    assign,
    say,
    hire,
    tick,
    walk,
    sites,
    injury,
    recover,
    restore,
    casualties,
    faults,
    breakGrid,
    service,
    action,
    powerAction,
    hit,
    status,
    draw,
  }
}
