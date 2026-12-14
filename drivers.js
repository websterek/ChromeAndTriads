import { gameplayView } from './viewBounds.js'
import { overlaps } from './passing.js'
import { workPose } from './commutes.js'
import * as T from 'three'
import { bots, cars, dist, markets, places, props, robot, scene, stride } from './world.js'
import { clear, level } from './layout.js'
import { margin } from './roads.js'
import { lineOpen } from './navigation.js'

// Shared lamps, one pair of turn indicators per side on a visiting car.
const lamp = new T.Mesh(new T.BoxGeometry(0.32, 0.2, 0.16), new T.MeshBasicMaterial({ color: 0xffae26 }))
function indicators(car, v, t) {
  if (!v.lamps) {
    v.lamps = [-1, 1].map((side) => {
      const group = new T.Group()
      for (const end of [-1, 1]) {
        const bulb = lamp.clone()
        bulb.position.set(side * 0.96, 1.12, end * 2.43)
        group.add(bulb)
      }
      car.g.add(group)
      return group
    })
  }
  const blink = Math.floor(t * 3) % 2 === 0
  v.lamps[0].visible = blink && (!v.shop || v.state === 'waiting' || v.state === 'merging')
  v.lamps[1].visible = blink && (!v.shop || v.state === 'pulling')
}

const shift = (p, side) => ({ x: p.x - p.dz * side, z: p.z + p.dx * side })
function doorPoint(car, side) {
  return { x: car.x + side * 2 * Math.cos(car.angle), z: car.z - side * 2 * Math.sin(car.angle) }
}
function openDoor(car, p, sides = [1, -1]) {
  for (const side of sides) {
    const at = doorPoint(car, side)
    if (
      clear(at.x, at.z, 0.58) &&
      dist(at, p) > 1.3 &&
      !cars.some((c) => c !== car && dist(c, at) < 3 && level(c) < 1)
    )
      return { side, at }
  }
}
function blockedBy(car, p) {
  if (Math.abs(level(car) - level(p)) > 1.3) return false
  const dx = p.x - car.x,
    dz = p.z - car.z
  const along = dx * car.fx + dz * car.fz
  return (
    along > 1 && along < (p.type ? 6.6 : 5.2) && Math.abs(dx * car.fz - dz * car.fx) < (p.type ? 3.5 : 1.9)
  )
}

// Reserve a pull-in and a departure on the already committed lane.
// Leave intersections and bends free, and keep a clear path to the shop.
function parkingPlan(car, p, destinations) {
  const path = car.path
  if (
    !path ||
    path.length < 22 ||
    path.some((q) => q.deck !== undefined) ||
    car.limit < 4 ||
    car.rigid.getLinearVelocity().length() < 3
  )
    return
  const mid = path[10]
  if (
    path.some(
      (q, i) =>
        q.lane !== mid.lane || (i >= 3 && i <= 17 && q.exits.length) || q.dx * mid.dx + q.dz * mid.dz < 0.96,
    )
  )
    return
  // Busy station entrances need room for people walking to the curb.
  // Check adjacent parking depths with the same door and path clearances.
  for(const offset of [0,2.4,-2.4]){
    for(const depth of [4.6,4.1,5.2]){
      const plan=parkingBay(car,p,destinations,path,mid,depth,offset)
      if(plan)return plan
    }
  }
}
function parkingBay(car,p,destinations,path,mid,depth,offset){
  // Ease the longitudinal adjustment in and out with the lateral one.
  // Both ends still meet the original committed path.
  function pointAt(q,t){
    const point=shift(q,depth*t)
    point.x+=q.dx*offset*t
    point.z+=q.dz*offset*t
    return point
  }
  const bay = pointAt(mid,1)
  if (
    margin(bay.x, bay.z) < 1 ||
    [-2.4, 2.4].some((d) => margin(bay.x + d * mid.dx, bay.z + d * mid.dz) < 0.35) ||
    dist(bay, p) < 5 ||
    cars.some((c) => c !== car && (dist(c, bay) < 6 || (c.visit?.bay && dist(c.visit.bay, bay) < 7))) ||
    bots.some((o) => o.g && !o.inDoor && level(o) < 1 && dist(o, bay) < 3.2) ||
    props.some((o) => dist(o, bay) < 4)
  )
    return
  const walk = shift({...mid,...bay},2)
  if (!clear(walk.x, walk.z, 0.55)) return
  // A new storefront can share a block with a much older venue. Prefer
  // a short, unobstructed walk over the order the shops were registered.
  let shop, distance=27
  for(const d of destinations){
    const meters=dist(d,walk)
    if(meters<=3 || meters>=distance || (d.x-walk.x)*-mid.dz+(d.z-walk.z)*mid.dx<=0)continue
    if(lineOpen(walk,d)){shop=d;distance=meters}
  }
  if (!shop) return
  const curve = []
  for (let i = 0; i <= 20; i++) {
    const q = path[i]
    const point = pointAt(q, .5 * (1 - Math.cos((i * Math.PI) / 10)))
    // A free bay is useless if a crate blocks the turn into or out of it.
    if (!clear(point.x, point.z, 1.65) || props.some((o) => dist(o, point) < 2.65)) return
    // Keep an occupied bay clear along the entire turn, including departure.
    const pose={...point,dx:q.dx,dz:q.dz}
    if(cars.some(c=>c!==car && ((c.visit?.bay && dist(c.visit.bay,point)<5.4) ||
      (!c.step && level(c)<1 && overlaps(pose,c)))))return
    curve.push(point)
  }
  return { bay, shop, curve, index: 0, state: 'pulling', age: 0 }
}

// Called by the lane planner before its normal yielding and braking pass.
export function planVisit(car) {
  const v = car.visit
  if (v.state !== 'pulling' && v.state !== 'merging') {
    if (v.bay) {
      car.fx = car.path[10].dx
      car.fz = car.path[10].dz
    }
    car.limit = 0
    return
  }
  const end = v.state === 'pulling' ? 10 : 20
  while (v.index < end && dist(car, v.curve[v.index]) < 1.6) v.index++
  const target = v.curve[Math.min(end, v.index + 1)]
  const d = dist(car, target)
  if (d > 0.15) {
    car.fx = (target.x - car.x) / d
    car.fz = (target.z - car.z) / d
  }
  car.limit = Math.min(v.creep && v.index<17 ? 1.7 : 4.5, dist(car, v.curve[end]) * 1.9)
}

export function driverLife({ life, music, hatch, animateDoor }) {
  const destinations = [...places, ...markets]
  function addWorkplaces(stops) {
    destinations.push(...stops)
  }
  let visits = 0, nextStop = 3,
    nextHorn = 0
  function leave(car, v, p) {
    const exit = openDoor(car, p)
    if (!exit) return false
    const { at, side } = exit
    if (v.shop) {
      // Public offices receive staff. Retail customers make short stops.
      // Shared venues such as clubs and diners alternate staff and guests.
      const staff = v.shop.name==='Precinct' || v.shop.id===21 || v.shop.id===12
      if (staff || (!v.shop.brand && ++visits % 2 === 1))
        v.shift = 20 + (car.routeSeed % 4) * 5
    }
    const person = robot(at.x, at.z, 'Resident', false, false, car.routeSeed % 12)
    Object.assign(person, { ambient: true, motorist: car, step: 0.85, serial: car.routeSeed })
    Object.assign(v, { person, side, state: 'exiting', age: 0 })
    beginDoor(car, v, true)
    return true
  }
  function beginDoor(car, v, leaving) {
    const { person, side } = v
    const door = hatch.clone()
    door.position.set(1.16 * side, 1.29, -1.05)
    car.g.add(door)
    person.inDoor = true
    v.motion = { car, side, leaving, x: person.x, z: person.z, t: 0, door }
  }
  function release(car) {
    const v = car.visit
    car.pass = car.hold = null
    if (!v) return
    if (v.lamps) car.g.remove(...v.lamps)
    if (v.motion) car.g.remove(v.motion.door)
    if (v.person) {
      const o = v.person
      o.inDoor = o.motorist = false
      o.g.rotation.z = 0
      o.route = null
      o.g.position.set(o.x, level(o), o.z)
      life.say(o, 'Hey! That’s my car!', 2.5, true)
      life.joinCrowd(o)
    }
    car.visit = null
    car.wait = car.obstructed = 0
  }
  function resume(car, t) {
    const v = car.visit
    if (v.person) {
      const o = v.person
      scene.remove(o.g)
      bots.splice(bots.indexOf(o), 1)
      o.g = null
      v.person = null
    }
    if (v.bay) {
      v.state = 'waiting'
      v.age = 0
    } else {
      release(car)
      // Already asked once. Look for an opening instead of repeating the visit.
      car.clearedToPass = true
    }
    car.restUntil = t + 40
  }
  function visit(car, v, dt, t, p, host, inside) {
    v.age += dt
    if (!car.step) return release(car)
    if (
      !inside &&
      v.person &&
      v.person !== host &&
      !v.person.aid &&
      dist(p, v.person) > 80 &&
      !gameplayView.contains(v.person.x, v.person.g.position.y+1, v.person.z, 3) &&
      dist(p, car) > 80 &&
      v.age > 35
    ) {
      if (v.motion) car.g.remove(v.motion.door)
      v.motion = null
      return resume(car, t)
    }
    indicators(car, v, t)
    if (v.state === 'pulling') {
      if (dist(car, v.bay) < 0.55 && car.rigid.getLinearVelocity().length() < 0.7) {
        v.index = 10
        if (car.dangerUntil > t || !leave(car, v, p)) resume(car, t)
      } else if (v.age > 9) {
        nextStop = Math.min(nextStop, t + 0.5)
        // A newly occupied bay can interrupt a pull-in.
        car.path.splice(0, Math.min(v.index, 9))
        release(car)
        car.restUntil = t + 25
      }
      return
    }
    if (v.state === 'waiting') {
      // Allow a full shift of cross traffic before recycling a distant bay.
      if (!inside && v.age > 35 && dist(p, car) > 80) {
        car.path.splice(0, 10)
        release(car)
        car.wait = 7
        return
      }
      // Check the actual merge path. A parked vehicle on the opposite
      // curb can be close to the lane without blocking the departure.
      // When traffic queues beyond the bay, creep to the first gap. The
      // lane solver still checks people and vehicles on every physics step.
      const horizon=v.age>6 ? 14 : 20
      for (let i=11;i<=horizon;i++) {
        const {dx,dz} = car.path[i]
        const q = {...v.curve[i],dx,dz}
        if (level(p)<1 && overlaps(q,p)) return
        for (const other of cars) {
          if (other===car || level(other)>=1 || dist(q,other)>18) continue
          if (overlaps(q,other) || overlaps(q,other,Math.min(1.25,(i-10)/4))) return
        }
      }
      v.creep=horizon<20
      v.state = 'merging'
      v.age = 0
      return
    }
    if (v.state === 'merging') {
      if (dist(car, v.curve[20]) < 1.4 || v.age > 10) {
        car.path.splice(0, Math.min(20, v.index))
        release(car)
      }
      return
    }
    const o = v.person
    if (v.motion) {
      if (!animateDoor(o, v.motion, dt)) return
      v.motion = null
      o.inDoor = false
      if (v.state === 'entering') return resume(car, t)
      v.age = 0
      if (car.burning) v.state = 'evacuating'
      else if (v.shop) {
        v.state = 'walking'
        life.assign(o, v.shop)
        if (v.shift) life.say(o,'Clocking in soon • ' + v.shop.name)
      } else {
        v.state = 'asking'
        life.say(o, 'Can you give me some room?', 3)
      }
    }
    if (car.burning && o !== host && !o.aid) {
      v.state = 'evacuating'
      if (!(o.fear > t)) {
        life.say(o, 'Fire! Move away!', 2, true)
        o.fleeX = car.x
        o.fleeZ = car.z
        o.fear = t + 3.4
        o.route = null
      }
      return
    }
    if (v.state === 'evacuating') v.state = 'returning'
    if (o === host || o.aid || o.fall || o.fear > t || o.dazed > t || o.talk > t) {
      o.route = null
      return
    }
    if (v.state === 'asking') {
      o.g.rotation.y = Math.atan2(o.x - p.x, o.z - p.z)
      stride(o, 0, dt)
      o.g.children[4].rotation.x = 1.6 + 0.45 * Math.sin(t * 7)
      if (!v.apology && (v.age < 2 || (blockedBy(car, p) && v.age < 12))) return
      life.say(o, blockedBy(car, p) ? 'I’ll wait.' : 'Thanks!', 2, true)
      v.state = 'returning'
    }
    if ((v.state === 'walking' || v.state === 'working') && life.outageAt(v.shop)) {
      o.route = null
      v.state = 'returning'
      life.say(o,'No power. They sent us home.')
    }
    if (v.state === 'walking') {
      if (dist(o, v.shop) < 1.7) {
        v.state = v.shift ? 'working' : 'shopping'
        v.age = 0
        o.route = null
        if (v.shift) life.say(o,'On shift • ' + v.shop.name)
        else life.say(o, v.shop.name === 'Ramen' ? 'One to go, please.' : 'Just picking something up.')
      } else if (v.age > 14) v.state = 'returning'
      else if (!o.route) life.assign(o, v.shop)
    }
    if (v.state === 'working') {
      workPose(o,t,dt,v.shop)
      if (v.age < v.shift) return
      life.say(o,'Shift over. Heading home.')
      v.state = 'returning'
    }
    if (v.state === 'shopping') {
      stride(o, 0, dt)
      if (v.age < 3 + (car.routeSeed % 5)) return
      v.state = 'returning'
    }
    if (v.state === 'returning') {
      const at = doorPoint(car, v.side)
      if (dist(o, at) < 1.5 && dist(p, at) > 1.1 && dist(car, o) < 3.5 && lineOpen(o, at, 0.25)) {
        if (!openDoor(car, p, [v.side]) && dist(car, p) < 45) return
        o.route = null
        v.state = 'entering'
        beginDoor(car, v, false)
      } else if (!o.route || dist(o.destination, at) > 0.75 || !o.route.length) {
        life.assign(o, at)
      }
    }
  }
  function tick(dt, t, p, host, inside) {
    let visiting = 0
    const candidates = []
    for (const car of cars) {
      if (car.step && car.pass) {
        const pass = car.pass
        indicators(car, pass, t)
        pass.lamps[pass.shift > 0 ? 1 : 0].visible = false
        car.signalling = pass
        car.obstructed = 0
        continue
      }
      if (car.signalling) {
        car.g.remove(...car.signalling.lamps)
        car.signalling = null
      }
      if (car.visit) {
        visit(car, car.visit, dt, t, p, host, inside)
        visiting++
        continue
      }
      if (
        !car.step ||
        car.burning ||
        inside ||
        car.dangerUntil > t ||
        dist(car, p) > 60 ||
        car.restUntil > t ||
        car.disabled > t
      ) {
        car.obstructed = 0
        continue
      }
      if (blockedBy(car, p) && car.rigid.getLinearVelocity().length() < 0.55) {
        const prev = car.obstructed || 0
        car.obstructed = prev + dt
        if (prev < 2 && car.obstructed >= 2 && t >= nextHorn) {
          nextHorn = t + 3
          music.horn()
          life.say(car, 'Beep! Beep!', 1.4)
        }
        if (car.obstructed > 6 + (car.routeSeed % 3) && visiting < 5 && car.type !== 'Patrol') {
          const v = {}
          if (leave(car, v, p)) {
            car.visit = v
            visiting++
          }
        }
      } else {
        car.obstructed = 0
        if (car.type !== 'Patrol' && car.axis !== 'loop' && t >= nextStop) candidates.push(car)
      }
    }
    if (t < nextStop || inside || visiting >= 4) return
    nextStop = t + 0.45
    for (const c of candidates) {
      const plan = parkingPlan(c, p, destinations)
      if (!plan) continue

      c.visit = plan
      nextStop = t + 4 + (c.routeSeed % 4)
      return
    }
  }
  function talk(o, menu) {
    const v = o.motorist.visit
    if (v.state === 'asking') {
      menu(
        'Driver',
        'Could you clear the lane? There’s a queue behind me.',
        [
          [
            'Sorry, I’ll move.',
            () => {
              v.apology = true
              o.talk = 0
            },
          ],
          [
            'I need a moment.',
            () => {
              v.age = 0
            },
          ],
        ],
        'talk',
        o.g,
      )
    } else {
      menu(
        'Driver',
        v.shift && v.state === 'working' ? 'On shift • ' + v.shop.name :
        v.shift && v.state === 'walking' ? 'Clocking in soon • ' + v.shop.name :
        v.state === 'walking' ? 'I hope they’re still open.' : 'Just heading back to my car.',
        [],
        'talk',
        o.g,
      )
    }
  }
  function evacuate(car, p) {
    const v = {}
    if (!car.visit && leave(car, v, p)) car.visit = v
  }
  return { tick, release, talk, evacuate, addWorkplaces }
}
