import { gameplayView } from './viewBounds.js'
import {collisionBase, collisionHeight, bandsOverlap, rampOverlap} from './collisionHeight.js'
import {openSpan, ceilingAbove} from './exteriors.js'
import { drawbridge, freightX } from './drawbridge.js'
import { handling, lift, aircraftMotion } from './handling.js'
import { cargoShape, tumbleImpact, cargoStep, drawCargo, wakeRoller } from './tumble.js'
import { startPass, followPass, guardPass, roomToAdvance, overlaps } from './passing.js'
import { planVisit } from './drivers.js'
import { streets } from './roads.js'
import { outageAt } from './life.js'
import { limit, waterRuns, freight, sea } from './frontier.js'
import { World, Vec2, Box, Circle } from 'planck'
import { clear, solid, removeSolid, level, deckHeight, deckX, deckSurfaces, deckWidth, deckSlab, rampEntry, rampConnection, viaducts, crossings, obstacles, inCanal, canal } from './layout.js'
import { opening } from './vertical.js'
import { damageStep, drawDamage, shatter, topple } from './destruction.js'
import { bots, cars, props, dist, fixtures, streetDetails } from './world.js'

// The physics plane is X/Z. Planck positive rotation is negative Three.js yaw.
const world = new World(Vec2(0, 0))
export { world as streetWorld }
const ground = world.createBody()
const clamp = (v, n) => Math.max(-n, Math.min(v, n))
const step = 1 / 60
let backlog = 0,
  clock = 0,
  driver = null,
  impact,
  landing
function wall(x, z, w, d, metadata = false, turn = 0) {
  return ground.createFixture(Box(w / 2, d / 2, Vec2(x, z), -turn), {
    friction: 0.29,
    restitution: 0.14,
    userData: metadata,
  })
}
// Late street furniture is placed after stores and parking have claimed their frontage.
export function streetFixture(x,z,w,d,angle,top) {
  const shape=solid(x,z,w,d,0,angle)
  shape.top=top
  shape.fixture = wall(x,z,w,d,top ? shape : false,angle)
  return shape
}
export function removeStreetFixture(shape) {
  if (!shape.fixture) return
  ground.destroyFixture(shape.fixture)
  shape.fixture = null
  shape.removed = true
  removeSolid(shape)
}
// The traffic clock continues during closed-course sessions.
export function slowTrafficNear(origin) {
  for (const car of cars)
    if (car.step && level(car) < 1 && dist(car, origin) < 16)
      car.dangerUntil = Math.max(car.dangerUntil || 0, clock + 6)
}
export function attachBody(o, trafficOffset = 0) {
  let car = !!o.type
  let body = world.createDynamicBody({
    position: Vec2(o.x, o.z),
    angle: -(o.angle || 0),
    linearDamping: car ? 0.24 : 2.1,
    angularDamping: car ? 2 : 3,
    bullet: car,
    userData: o,
  })
  body.createFixture(car ? (o.bike ? Box(.48, 1.75) : Box(1.13, 2.38)) : cargoShape(o), {
    density: car ? (o.reinforced ? 200 : 132) : o.round ? 49 : (o.spec?.density ?? 85),
    friction: 0.49,
    restitution: car ? 0.23 : 0.39,
  })
  o.routeSeed = trafficOffset + Math.floor(Math.abs(o.x * 7 + o.z * 11))
  o.rigid = body
  o.damage = 0
  o.shake = 0
  o.turn = 0
  o.lane = o.axis === 'x' ? o.z : o.x
}
// Keep the contact point in world coordinates so glancing blows impart yaw.
export function joltCar(car,point,dx,dz,power=1) {
  const b=car.rigid
  if(!b.isActive())return
  const impulse=power*1480/Math.max(1,Math.hypot(dx,dz))
  b.applyLinearImpulse({x:dx*impulse,y:dz*impulse},{x:point.x,y:point.z},true)
  car.shake=Math.max(car.shake,Math.min(1,.62*power))
  car.reelingUntil=clock+Math.min(.36,.18*power)
  if(car.suspension){
    const local=b.getLocalVector({x:dx*impulse,y:dz*impulse})
    car.suspension.dr+=clamp(local.x/b.getMass()*1.7,2.4)
    car.suspension.dp-=clamp(local.y/b.getMass()*1.25,1.8)
  }
}

function drivenCollisionWear(car, deltaV) {
  const excess = Math.max(0, deltaV - 3.2)
  const dent = Math.min(.34, excess * .014 + excess * excess * .00035) * (car.reinforced ? .55 : 1)
  if(!(dent>0))return 0
  // A bumper can touch several fixtures during one impact. Only charge the
  // strongest dent in that contact burst, including a harder follow-up hit.
  const sameImpact=clock<(car.crashWearUntil||0)
  const previous=sameImpact?car.crashWearPeak:0
  if(!sameImpact)car.crashWearUntil=clock+.2
  car.crashWearPeak=Math.max(previous,dent)
  return car.crashWearPeak-previous
}

export function initPhysics(onImpact, onLand = () => {}, trafficCenter) {
  landing = onLand
  impact = onImpact
  for(const {x,z,w,d,turn,top,cabinet} of streetDetails)
    Object.assign(solid(x,z,w,d,0,turn),{top,cabinet})
  for (let b of obstacles) {
    const height = b.top || b.walkTop || b.sample
    if (b.r) ground.createFixture(Circle(Vec2(b.x, b.z), b.r),{userData:height ? b : false})
    else wall(b.x, b.z, b.w, b.d, height ? b : false, b.turn)
  }
  for (let z = 87; z < 113; z++) {
    let start = null
    for (let x = -240; x <= 240; x++) {
      if (inCanal(x + 0.5, z + 0.5)) start ??= x
      else if (start !== null) {
        wall((start + x) / 2, z + 0.5, x - start, 1.01, true)
        start = null
      }
    }
  }
  for (const [x, z, w] of waterRuns) wall(x + w / 2, z + 0.5, w, 1.01, true)
  for (let s of [-1, 1]) {
    wall(limit * s, 0, 2, 2 * limit)
    wall(0, limit * s, 2 * limit, 2)
  }
  // Match the visible slab and rails. At street height the slab is a
  // barrier only where there isn't enough room to drive below it.
  for (const route of [...viaducts,...crossings.keys()]) {
    const span=crossings.get(route)
    for(let z=span?88:25;z<(span?116:189);z+=2){
      const offset=deckWidth(route,true)/2+(span ? .08 : .22)
      const x0=deckX(route,z), x1=deckX(route,z+2)
      const grade=(deckHeight(z+2,route)-deckHeight(z,route))/2
      if(grade && deckHeight(z+1,route)>.5)
        wall((x0+x1)/2,z+1,offset*2,.12,{rampRoute:route,rail:0,underGrade:grade})
      for(const side of [-1,1]){
        wall((x0+x1)/2+side*offset,z+1,span ? .28 : .36,Math.hypot(x1-x0,2)+.04,{
          rampRoute:route,rail:span ? .7 : opening(route,z+1,side) ? 0 : .86,
        },Math.atan2(x1-x0,2))
      }
    }
  }
  // Same stop lines as the hinged barrier arms. Let the solver handle yaw,
  // rebound and secondary contacts with queued traffic and loose cargo.
  for (const side of [-1,1]) {
    const z=102+side*7.6
    ground.createFixture(Box(5.2,.15,Vec2(freightX(z),z)),{
      friction:.45,restitution:.14,userData:{gate:true}
    })
  }
  for (const pole of fixtures) {
    const base=solid(pole.x,pole.z,0,0,.21)
    Object.assign(base,{pole,top:5.48})
    ground.createFixture(Circle(Vec2(pole.x,pole.z),base.r), {userData:base,friction:.32})
  }
  const trafficOffset = Math.floor(Math.random() * 10000)
  for (const o of [...cars, ...props]) attachBody(o, trafficOffset)
  buildLanes()
  const fleet = cars.filter((c) => c.step)
  const neighborhoodStarts=trafficCenter ? starts.filter(p=>
    p.deck===undefined && dist(p,trafficCenter)<42 && dist(p,trafficCenter)>9) : []
  let localCars=0
  fleet.forEach((car, i) => {
    if (i < 24) setHighway(car, Math.floor((i * loopLength) / 24))
    else if (car.civilian && localCars<6 && relocate(car,0,neighborhoodStarts)) localCars++
    else relocate(car)
  })
  const driverRams=new WeakSet()
  world.on('pre-solve', (contact) => {
    const fa = contact.getFixtureA(),
      fb = contact.getFixtureB()
    if((fa.getUserData()===true&&fb.getBody().getUserData()?.boat) ||
      (fb.getUserData()===true&&fa.getBody().getUserData()?.boat)){
      contact.setEnabled(false)
      return
    }
    if(driver && ((fa.getUserData()===true && fb.getBody()===driver.rigid) ||
      (fb.getUserData()===true && fa.getBody()===driver.rigid))){
      contact.setEnabled(false)
      return
    }
    if(fa.getUserData()?.gate || fb.getUserData()?.gate) {
      const o=(fa.getUserData()?.gate?fb:fa).getBody().getUserData()
      if(!drawbridge.blocked || o?.altitude>1.8 || o?.tumble?.lift>1.8)contact.setEnabled(false)
      return
    }
    const a=fa.getBody().getUserData(), b=fb.getBody().getUserData()
    const hit=contact.getWorldManifold(null)?.points[0]
    const heightAt=(body,fixture)=>{
      const local=hit && fixture.getBody().getLocalPoint(hit)
      return collisionHeight(body,local?.y)
    }
    if(a && b){
      if(!bandsOverlap(collisionBase(a),heightAt(a,fa),collisionBase(b),heightAt(b,fb))){
        contact.setEnabled(false)
        return
      }
      if(driver && (a===driver || b===driver) && (a===driver?b:a).type==='Patrol'){
        const normal=contact.getWorldManifold(null)?.normal
        const velocity=driver.rigid.getLinearVelocity()
        const approach=normal ? (a===driver?1:-1)*(velocity.x*normal.x+velocity.y*normal.y) : 0
        if(approach>2)driverRams.add(contact)
        else driverRams.delete(contact)
      }
      return
    }
    const body=a||b
    if(!body)return
    const detail=(a?fb:fa).getUserData()
    const bottom=collisionBase(body)
    if(detail?.rampRoute!==undefined){
      const route=detail.rampRoute
      const z=hit?.y ?? body.z
      // These cross-sections catch a hull driving into a descending
      // underside from the high-clearance side of the ramp.
      if(detail.underGrade && (body.deck===route ||
        (a?fa:fb).getBody().getLinearVelocity().y*detail.underGrade>=0))return contact.setEnabled(false)
      if(!rampOverlap(detail,z,bottom,heightAt(body,a?fa:fb),body.deck))contact.setEnabled(false)
      return
    }
    if(detail?.sample||detail?.top||detail?.walkTop){
      const top=(hit && detail.sample?.(hit.x,hit.y)) || detail.walkTop || detail.top
      if(top!=null && bottom>=top-.025)return contact.setEnabled(false)
      if(!detail.pole)return
    }
    const pole = fa.getUserData()?.pole || fb.getUserData()?.pole
    if (pole) {
      const fixture = fa.getUserData()?.pole ? fb : fa
      const body = fixture.getBody(),
        car = body.getUserData()
      if (pole.fall || car.scrap) return contact.setEnabled(false)
      const normal = contact.getWorldManifold(null)?.normal
      if (!normal) return
      const v = body.getLinearVelocityFromWorldPoint({ x: pole.x, y: pole.z })
      const speed = (fixture === fa ? 1 : -1) * (v.x * normal.x + v.y * normal.y)
      if (speed >= (car.type ? 4.5 : 10)) {
        // Break away before the static solver can stop the whole vehicle.
        contact.setEnabled(false)
        topple(pole, v.x, v.y, speed)
        strikes.push({ car, pole, speed })
      }
      return
    }
    // Lower street fixtures have no elevated volume. Building geometry
    // does, so a skimmer at the same X/Z must test the actual facade slice.
    if(bottom>1.3 && hit && Math.max(Math.abs(hit.x),Math.abs(hit.y))<limit-2 &&
        openSpan(hit.x,hit.y,bottom,bottom+heightAt(body,a?fa:fb),.3))contact.setEnabled(false)
  })
  world.on('post-solve', (contact, result) => {
    let impulse = result.normalImpulses.reduce((sum, n) => sum + n, 0)
    let a = contact.getFixtureA().getBody().getUserData(),
      b = contact.getFixtureB().getBody().getUserData()
    if (a?.cargo || b?.cargo) {
      const normal = contact.getWorldManifold(null)?.normal
      if (normal) {
        for (const o of [a, b]) {
          if (!o?.cargo) continue
          const dv = impulse / o.rigid.getMass()
          const sign = o === a ? -1 : 1
          // The bumper makes low contact. A hard hit sends the cargo
          // upward, while glancing hits retain Planck's yaw impulse.
          const car = (o === a ? b : a)?.type
          tumbleImpact(
            o,
            normal.x * sign * dv,
            normal.y * sign * dv,
            car ? -0.34 : 0.22,
            Math.max(0, dv - 3) * (car ? 0.28 : 0.14),
          )
        }
      }
    }
    if (impulse < 230 || a?.scrap || b?.scrap) return
    if (impulse > 5300 && (!a || !b) && level(a || b) < 2.8) {
      const hit = contact.getWorldManifold(null)
      if (hit)
        for (let i = 0; i < hit.pointCount; i++) shatter(hit.points[i].x, hit.points[i].y, impulse > 14500)
    }
    for (let o of [a, b]) {
      if (!o) continue
      o.shake = Math.min(1, impulse / (o.type ? 4000 : 360))
      if (o.type && !o.exploded && impulse > 2600) {
        const driven=o===driver
        const deltaV=impulse/o.rigid.getMass()
        const wear=driven ? drivenCollisionWear(o,deltaV) : impulse/(o.derbyTarget ? 33000 : o.reinforced ? 82000 : 45000)
        if(!wear)continue
        o.damage=Math.min(1,o.damage+wear)
        const fireRisk=driven
          ? (deltaV>=12 && o.damage>=.88) || o.damage>=.99
          : (impulse>8500 && o.damage>=.72) || (impulse>16000 && o.damage>=.58)
        if(fireRisk)o.overheat=true
        o.g.children[0].scale.z = 1 - o.damage * 0.12
        if (o !== driver) o.disabled = clock + 1.6
      }
    }
    if (driver && (a === driver || b === driver)) {
      const point=impulse>14500 && contact.getWorldManifold(null)?.points[0]
      const other=a===driver?b:a
      impact(driver, impulse, other?.type ? other : null, point && {x:point.x,z:point.y}, driverRams.has(contact))
    }
  })
}
function impulse(body, axis, value, at) {
  body.applyLinearImpulse(Vec2(axis.x * value, axis.y * value), at, true)
}
function tire(body, z, angle, grip) {
  let wheel = body.getWorldPoint(Vec2(0, z)),
    velocity = body.getLinearVelocityFromWorldPoint(wheel)
  let right = body.getWorldVector(Vec2(Math.cos(angle), Math.sin(angle)))
  let slip = Vec2.dot(velocity, right)
  impulse(body, right, -clamp(slip * 0.31, step * grip) * body.getMass(), wheel)
}
function control(car, gas, steering, brake, slip = 0) {
  const b = car.rigid
  const m = b.getMass()
  const pos = b.getPosition()
  const forward = b.getWorldVector(Vec2(0, -1))
  const speed = Vec2.dot(b.getLinearVelocity(), forward)
  const pace = Math.abs(speed)
  const spec = handling(car === driver ? car : null)
  const load = car.load ? .72 : car.joint ? .84 : 1
  const flying = car.canFly && car.altitude > 0
  const afloat = car.boat || (car.pontoons && !level(car) && (inCanal(car.x,car.z)||sea(car.x,car.z)))
  if(car.pontoons || car.afloat)car.afloat=afloat
  const road = !flying && !afloat
  const playerCar = car === driver && road && !car.bike && !spec.tracks
  let lock = .61 * spec.lock * load / (1 + pace * .043 + (pace * .037) ** 2)
  // Add steering lock in corners and parking manoeuvres. Fade it out
  // near highway speed so a short steering input cannot snap the hull around.
  const lowSpeedLock = Math.max(0, 1 - pace / 19) ** 1.5
  if (playerCar) lock *= (1.04 + .43 * lowSpeedLock) / (1 + pace * .02)
  else if (car === driver && car.bike && road) lock *= 1.05 + .22 * lowSpeedLock
  if (car.pilotBoost) steering *= 1.14
  car.speed = speed
  const response = spec.response * (steering ? playerCar ? .88 + .21 * lowSpeedLock : 1 : 1.45)
  car.turn += (steering * lock - car.turn) * response
  if (car.hop) {
    b.setAngularVelocity(b.getAngularVelocity() * .87 + steering * .13)
    // A small lateral jet corrects the arc without restoring tire grip.
    impulse(b, b.getWorldVector(Vec2(1, 0)), steering * m * step * 3, pos)
    return
  }
  const traction = road ? 1 - clamp(slip,1.8) * .26 : 1
  const brakeForce = (road ? spec.brake ?? 15 : 14) * traction * (.65 + .35 * load)
  const drive = flying && car.thrust ? car.thrust : car.tuned ? 14 : spec.drive
  const speedScale = car === driver ? .94 : 1
  const boost = car.boosting ? 8 : 0
  const top = ((car.top ?? (car.tuned ? 37 : 30)) + boost) *
    (car === driver && !afloat ? .87 : speedScale)
  let thrust = gas * (car.pontoons ? .74 : 1) * (car.pilotBoost ? 1.2 : 1) * drive * load * (1 - car.damage * 0.4)
  if (car === driver && car.boosting && gas > 0) thrust += 12
  const stopping = gas * speed < 0 && pace > .15
  if (stopping) thrust = -clamp(speed / step, brakeForce)
  else thrust *= speedScale
  if ((speed < -9 * speedScale && gas < 0) || (speed > top && gas > 0)) thrust = 0
  if (brake) thrust = -clamp(speed * 6, brakeForce)
  else if (!gas) thrust = -clamp(speed * 1.6, 2.4)

  if (flying) {
    tire(b, 0, 0, aircraftMotion(car, steering, gas, brake, speed, step))
  } else if (spec.tracks) {
    const yaw = steering * spec.tracks / (1 + pace * .08)
    b.setAngularVelocity(b.getAngularVelocity() * .82 + yaw * .18)
    tire(b, 0, 0, spec.grip * 14 * traction)
  } else if (afloat) {
    tire(b, -1.55, car.turn, 7.5 * spec.grip)
    tire(b, 1.55, 0, (brake ? 1.1 : 7) * spec.rear)
  } else {
    const axle = car.bike ? 1.18 : 1.55
    const front = (car.sportSuspension ? 10.8 : car.stabilized ? 10 : 8.3) * spec.grip
    const rear = (car.sportSuspension ? 10 : car.stabilized ? 9 : 8.1) * spec.rear
    // Ease rear grip at speed and let braking into a turn loosen it further.
    const transfer = clamp(-thrust * .012, .22)
    const slidePace = Math.max(0, Math.min(1, (pace - 3) / 8))
    const turnLoad = Math.min(1, Math.abs(car.turn) * 4)
    const roadGrip = playerCar ? 1 - slidePace * .08 : 1
    const brakeSlide = !car.bike && (brake || (playerCar && stopping))
      ? slidePace * turnLoad * (playerCar ? .84 : .75) : 0
    tire(b, -axle, car.turn, front * traction * (1 + transfer))
    tire(b, axle, 0, rear * traction * roadGrip * (1 - transfer) * (1 - brakeSlide))
  }
  impulse(b, forward, thrust * m * step, pos)
}
// Offset each carriageway along its own normal. Narrow alleys stay clear
// of through traffic. Merge candidates are actual crossings of offset lanes.
let observer,
  tick = 0,
  cycle = 0
const laneCells = new Map()
const lanes = [],
  starts = []
function buildLanes() {
  const parked = cars.filter((c) => !c.step)
  const cells = laneCells
  for (const { points, r, loop, skyway } of streets) {
    if (r < 3.5) continue
    for (const sign of [-1, 1]) {
      const line = sign === 1 ? points : points.slice().reverse()
      const lane = {
        path: [],
        loop,
        offset: r >= 6 ? r * 0.68 : r * 0.51,
        speed: r >= 6 ? 10 : r >= 5 ? 8 : 6,
        id: lanes.length,
      }
      lanes.push(lane)
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i],
          b = line[i + 1],
          angle = Math.atan2(b.x - a.x, b.z - a.z)
        const dx = Math.sin(angle),
          dz = Math.cos(angle),
          offset = lane.offset
        const p = { lane, i, x: a.x - offset * dz, z: a.z + offset * dx, dx, dz, exits: [] }
        if (skyway !== undefined && deckHeight(a.z, skyway) > 0) {
          p.deck = skyway
          p.z = a.z
          p.x = deckX(skyway, a.z) - sign * Math.min(3.35, offset)
        }
        const previous=lane.path.at(-1)
        p.open = p.deck !== undefined || (clear(p.x, p.z, 1.65) &&
          (!previous || rampConnection(previous,p,skyway)) && !parked.some((c) => dist(c, p) < 3.75))
        lane.path.push(p)
        const key = Math.floor(p.x / 3) + 256 * Math.floor(p.z / 3)
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(p)
      }
    }
  }
  for (const lane of lanes)
    for (const p of lane.path) {
      if (!p.open) continue

      const key = Math.floor(p.x / 3) + 256 * Math.floor(p.z / 3)
      for (let x = -1; x <= 1; x++)
        for (let y = -1; y <= 1; y++) {
          for (const q of cells.get(key + x + 256 * y) || []) {
            if (
              q.deck !== p.deck ||
              q.lane === lane ||
              p.dx * q.dx + p.dz * q.dz < -0.5 ||
              dist(p, q) > 1.65 ||
              !rampConnection(p,q,p.deck) ||
              !usable(q)
            )
              continue
            p.exits.push(q)
          }
        }
    }
  // Trim dead ends backwards, including branches that only feed other dead ends.
  // A turn must lead to at least ten metres of uninterrupted travel.
  let changed
  do {
    changed = false
    for (const { path } of lanes) {
      for (let i = path.length - 1; i >= 0; i--) {
        const p = path[i]
        if (!p.open) continue
        p.exits = p.exits.filter((q) => ahead(q, 10)?.open)
        if (!ahead(p, 1)?.open && !p.exits.length) {
          p.open = false
          changed = true
        }
      }
    }
  } while (changed)
  for (const { path } of lanes)
    for (const p of path) {
      if (!p.open) continue
      if (p.i % 5 === 0 && usable(p) && Math.hypot(p.x, p.z) > 25) starts.push(p)
      p.exits.sort((a, b) => dist(p, a) - dist(p, b))
    }
}
function ahead(p, d) {
  const { path, loop } = p.lane
  return path[loop ? (p.i + d + path.length) % path.length : p.i + d]
}
function usable(p) {
  for (let d = 0; d <= 16; d++) if (!ahead(p, d)?.open) return false
  return true
}
function join(o, p) {
  o.axis = p.lane.id
  o.road = p.lane
  o.deck = p.deck
  o.node = p
  o.step = p.lane.speed
}
export function relocate(o, clearance=55, candidates=starts) {
  if (o.burning || gameplayView.contains(o.x, level(o)+1, o.z, 4)) return false
  let best, bestScore = Infinity, eligible = 0
  for (let j = 0; j < candidates.length; j++) {
    const p = candidates[(o.routeSeed + 137 * j + Math.floor(clock)) % candidates.length]
    if ((observer && dist(p, observer) < clearance) || gameplayView.contains(p.x, level(p)+1, p.z, 4)) continue
    if (o.node && j < 100 && congestion(p) > 0) continue
    let score = 0
    for (const car of cars) {
      if (car === o) continue
      const d = dist(p, car)
      if (d < 10) { score = Infinity; break }
      if (!car.step || d > 65) continue
      score += d < 28 ? 4 : 1
      if (d < 48 && car.road === p.lane && car.type === o.type) score += 5
    }
    if (score === Infinity) continue
    if (score < bestScore) { best = p; bestScore = score }
    if (++eligible >= 18 || score === 0) break
  }
  if (best) {
    const p = best
    join(o, p)
    o.pass = o.hold = null
    o.path = [p]
    o.straight = 0
    o.x = p.x
    o.z = p.z
    o.wait = 0
    o.rigid.setTransform(Vec2(p.x, p.z), Math.atan2(p.dx, -p.dz))
    o.rigid.setLinearVelocity(Vec2(0, 0))
    o.rigid.setAngularVelocity(0)
    return true
  }
  return false
}
function congestion(p) {
  let load = 0
  for (let i = 1; i <= 38; i++) {
    const q = ahead(p, i)
    if (!q?.open) break
    if (q.occupied === cycle) load += q.queued === cycle ? 4 : 1
    if (q.blockedUntil > clock) load += i < 13 ? 16 : 6
  }
  return load
}
// Share temporary blockages between approach lanes. A driver can still
// take an earlier turn even if the obstacle sits between two lane samples.
function markBlockage(o, radius) {
  const key = Math.floor(o.x / 3) + 256 * Math.floor(o.z / 3)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const cell = laneCells.get(key + i + 256 * j)
      if (cell)
        for (const q of cell)
          if (q.open && Math.abs(level(q) - level(o)) < 1.3 && dist(q, o) < radius)
            q.blockedUntil = clock + 1.25
    }
}
// If the intended exit stays blocked, look for a connected street at the
// current junction, including turns just behind the nearest lane sample.
function escapeTurn(car, people, merging = false) {
  const key = Math.floor(car.x / 3) + 256 * Math.floor(car.z / 3)
  const near = []
  for (const group of [cars, people, props, fixtures]) {
    for (const o of group) {
      if (o !== car && !(o.signals && o.fall) && level(o) < 1.3 && dist(o, car) < (o.type ? 22 : 14))
        near.push(o)
    }
  }
  let best,
    score = Infinity
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      for (const q of laneCells.get(key + i + 256 * j) || []) {
        const distance = dist(q, car)
        if (q.deck !== car.deck || distance > 3 || !q.open || !usable(q)) continue
        const dot = q.dx * car.fx + q.dz * car.fz
        if ((!merging && dot > 0.94 && q.lane===car.road) || dot < -0.45) continue
        const cost = distance + congestion(q) - dot
        if (cost >= score) continue
        const end = ahead(q, 4)
        let blocked = false
        for (let d = 0; d <= 10; d++) {
          const point =
            d < 4
              ? {
                  x: car.x + ((end.x - car.x) * d) / 4,
                  z: car.z + ((end.z - car.z) * d) / 4,
                  dx: q.dx,
                  dz: q.dz,
                }
              : ahead(q, d)
          if (
            !clear(point.x, point.z, 1.5) ||
            near.some((o) => overlaps(point, o) || overlaps(point, o, d / 5))
          ) {
            blocked = true
            break
          }
        }
        if (!blocked) {
          score = cost
          best = q
        }
      }
    }
  if (best) {
    car.path = [best]
    car.straight = 0
    car.hold = null
    car.reviewAt = clock + 2
    car.turnSlowUntil = clock + 1
    if (merging) {
      join(car, best)
      car.wait = car.limit = 0
    }
    return true
  }
  return false
}
export function resumePatrol(car, people) {
  car.fx = -Math.sin(car.angle)
  car.fz = -Math.cos(car.angle)
  return escapeTurn(car, people, true)
}
// Commit to a short route so steering and yielding use the same future positions.
function planStreet(o) {
  const path = o.path
  let nearest = 0
  for (let i = 1; i < Math.min(6, path.length); i++) {
    if (dist(o, path[i]) < dist(o, path[nearest])) nearest = i
  }
  path.splice(0, nearest)
  if (o.node.lane !== path[0].lane) o.turns = (o.turns || 0) + 1
  join(o, path[0])
  // A queue can form after this driver committed to a turn. Reconsider the
  // next junction while there is still room to take a different exit.
  if (!o.pass && path.length && !(o.reviewAt > clock)) {
    const jam = path.findIndex((q, i) => i > 2 && q.blockedUntil > clock)
    if (jam > 0) {
      const fork = path.findIndex((q, i) => i >= 2 && i < jam && q.exits.length)
      if (fork >= 0) {
        path.length = fork + 1
        o.straight = 14
        o.reviewAt = clock + 1.5
      }
    }
  }
  while (path.length < 22) {
    const p = path.at(-1)
    let next = ahead(p, 1)
    const queuedAhead=p.exits.length && [3,6,9,12].some(i=>ahead(p,i)?.blockedUntil>clock)
    if (p.exits.length && (!next?.open || o.straight >= 14 || queuedAhead)) {
      const turn = (o.routeSeed + p.i + (o.turns || 0)) % 9 === 0
      let best = next?.open ? congestion(p) + (turn ? 1 : -1) : Infinity
      let exit
      for (const q of p.exits) {
        const load = congestion(q)
        if (load < best) {
          exit = q
          best = load
        }
      }
      if (exit) {
        next = ahead(exit, 1)
        o.straight = 0
      }
    }
    o.straight++
    path.push(next)
  }
  const to = path[4]
  const d = Math.max(0.1, dist(o, to))
  o.fx = (to.x - o.x) / d
  o.fz = (to.z - o.z) / d
  o.limit = outageAt(o) ? 3 : o.step
  // Leave crossing lanes open when the queue ahead has no room for another car.
  for (let i = 4; i <= 10; i++) {
    if (!path[i].exits.length) continue
    for (let j = i + 2; j <= i + 10; j++) {
      if (path[j].queued === cycle) {
        o.limit = Math.min(o.limit, Math.max(0, (i - 4.5) * 1.35))
        break
      }
    }
    break
  }
  for (let i = 0; i < 12; i += 2) {
    const p = path[i],
      q = path[i + 3]
    const dot = p.dx * q.dx + p.dz * q.dz
    if (dot < 0.94) o.limit = Math.min(o.limit, (dot < 0.7 ? 3.5 : 5) + Math.max(0, i - 3) * 0.65)
  }
}
const loopLength = freight.length
function coastPoint(index) {
  return freight[(index + loopLength) % loopLength]
}
function setHighway(o, index) {
  const p = coastPoint(index),
    q = coastPoint(index + 1)
  o.axis = 'loop'
  o.road = 'coast'
  o.cursor = index
  o.step = 11
  o.x = p.x
  o.z = p.z
  o.rigid.setTransform(Vec2(p.x, p.z), Math.atan2(q.x - p.x, p.z - q.z))
}
function planHighway(o) {
  // Reacquire the lane after a collision, then steer toward the second sample.
  let nearest = Infinity,
    k = o.cursor
  for (let j = -4; j <= 6; j++) {
    const i = (o.cursor + j + loopLength) % loopLength
    const d = dist(o, coastPoint(i))
    if (d < nearest) {
      nearest = d
      k = i
    }
  }
  o.cursor = k
  const to = coastPoint(k + 2),
    d = Math.max(0.1, dist(o, to))
  o.fx = (to.x - o.x) / d
  o.fz = (to.z - o.z) / d
  o.limit = clear(to.x, to.z, 1.4) ? o.step : 3
}
function planTraffic(host, roadSlip) {
  cycle++
  const blocks=new Map()
  const trafficCell=(x,z)=>Math.floor(x/24)+128*Math.floor(z/24)
  for(const car of cars){
    const key=trafficCell(car.x,car.z)
    let group=blocks.get(key)
    if(!group)blocks.set(key,group=[])
    group.push(car)
  }
  function* nearbyTraffic(car){
    for(let z=Math.floor((car.z-35)/24);z<=Math.floor((car.z+35)/24);z++){
      for(let x=Math.floor((car.x-35)/24);x<=Math.floor((car.x+35)/24);x++){
        const group=blocks.get(x+z*128)
        if(group)yield* group
      }
    }
  }
  // Pedestrians already crossing have priority. Those on the sidewalk
  // check approaching traffic in life.walk before stepping into a lane.
  const crossing = bots.filter(
    (o) =>
      o !== observer &&
      o.g &&
      !o.machine &&
      (!o.cop || o.active) &&
      !o.inDoor &&
      dist(o, observer) < 48 &&
      !(driver && o === host),
  )
  if (!observer.upper?.carrier && (!driver || Math.abs(driver.speed) < 1)) markBlockage(observer, driver ? 2.8 : 1.9)
  for (const c of cars) if ((!c.step || c.burning) && level(c) < 1.3) markBlockage(c, 2.7)
  // Mark the current sample only. The cycle stamp expires without clearing the map.
  for (const c of cars)
    if (c.step && c.node && !c.visit?.bay) {
      c.node.occupied = cycle
      if(c.wait>.65)for(let i=-2;i<=2;i++){
        const q=ahead(c.node,i)
        if(q?.open && dist(c,q)<3.6)q.queued=cycle
      }
      if (c.wait > 1.4 && !c.pass) markBlockage(c, 2.8)
    }
  for (const o of cars) {
    if (!o.step || o.burning) continue
    if (o.visit) {
      planVisit(o)
      continue
    }
    if (o.axis === 'loop') planHighway(o)
    else {
      if (
        o.deck === undefined &&
        !o.pass &&
        o.wait > 1.8 &&
        !(o.retryExit > clock) &&
        dist(o, observer) < 54 &&
        (o.hold?.target !== observer || o.wait > 3.5)
      ) {
        o.retryExit = clock + 1.25
        escapeTurn(o, driver ? crossing : [...crossing, observer])
      }
      planStreet(o)
      if (o.turnSlowUntil > clock) o.limit = Math.min(2.5, o.limit)
    }
    if(roadSlip)o.limit*=1-roadSlip(o)*.14
    if (o.pass) followPass(o)
  }
  for (const o of cars) {
    if (!o.step || o.burning) continue
    const local = dist(o, observer) < 54
    let blocker = null
    if (o.pass) {
      for (const c of nearbyTraffic(o)) if (c !== o) guardPass(o, c)
      for (const b of crossing) guardPass(o, b)
      for (const b of props) if (level(b) < 1.3) guardPass(o, b)
      if (!driver) guardPass(o, observer)
      if (o.dangerUntil > clock) o.limit = Math.min(o.limit, 4)
      continue
    }
    if (local) {
      // Brake for anyone actually occupying the lane, including shoppers,
      // mission contacts and people awaiting medical help.
      const yieldTo = (person, width, length) => {
        if (Math.abs(level(person) - level(o)) > 1.3) return
        const x = person.x - o.x,
          z = person.z - o.z
        const forward = x * o.fx + z * o.fz
        if (forward <= 0 || forward > 15 || Math.abs(x * o.fz - z * o.fx) >= width) return
        const safe = Math.max(0, (forward - length) * 1.55)
        if (safe <= o.limit) {
          o.limit = safe < 0.08 ? 0 : safe
          if (safe < .55 || ((person.cargo || person===observer) && forward < 8)) blocker = person
        }
      }
      for (const person of crossing) yieldTo(person, 1.8, 4)
      for (const cargo of props) if (level(cargo) < 1) yieldTo(cargo, 2, 4.4)
      if (!driver) yieldTo(observer, 1.9, 4)
      if (o.dangerUntil > clock) o.limit = Math.min(o.limit, 4)
    }
    for (const c of nearbyTraffic(o)) {
      if (
        c === o ||
        Math.abs(c.x - o.x) > (c === driver || c.priority ? 35 : 19) ||
        Math.abs(c.z - o.z) > (c === driver || c.priority ? 35 : 19) ||
        Math.abs(level(o) - level(c)) > 1.3
      )
        continue
      const x = c.x - o.x,
        z = c.z - o.z
      const f = x * o.fx + z * o.fz,
        l = x * o.fz - z * o.fx
      const v = c.rigid.getLinearVelocity()
      // The player and emergency units can cross outside the lane graph.
      // Yield before the intersection, including to a unit in the opposite lane.
      if ((c.priority || (c === driver && !o.visit)) && o.path && v.lengthSquared() > 9) {
        const lateralSpeed = v.x * o.fz - v.y * o.fx
        const eta = -l / lateralSpeed
        const junction = f + eta * (v.x * o.fx + v.y * o.fz)
        // Do not stop in the middle if already committed to crossing.
        if (
          Math.abs(lateralSpeed) > 3 &&
          eta > 0 &&
          eta < (c.priority ? 3 : 2.2) &&
          junction > 4 &&
          junction < (c.priority ? 25 : 19) &&
          junction - 5 < (eta + 0.55) * Math.max(3, o.rigid.getLinearVelocity().length())
        ) {
          o.limit = Math.min(o.limit, Math.max(0, (junction - 6) * 1.5))
        }
      }
      if (f < 0 || f > 18) continue
      const along = v.x * o.fx + v.y * o.fz
      const dot = c.step ? o.fx * c.fx + o.fz * c.fz : 0
      const same = c.step && !c.pass && (c.road===o.road || dot>.88 && Math.abs(l)<2.05)
      // Only vehicles occupying the lane constrain following distance.
      const cross = Math.abs(o.fx * Math.cos(c.angle) - o.fz * Math.sin(c.angle))
      const width =
        !c.step || c.wait > 0.6 || c.pass ? 2.28 + 2.35 * cross : same ? 2.9 : 2.25 + 2.05*cross
      // Preserve room for a merging car to pass a pedestrian near the crossing.
      const merging =
        !same &&
        dot > 0 &&
        dot < 0.95 &&
        !driver &&
        dist(c, observer) < 12 &&
        dist(c, observer) < dist(o, observer)
      if (f > 0 && Math.abs(l) < (merging ? 5 : width)) {
        if (!same && !c.priority && c.wait > 0.6 && roomToAdvance(o, c)) {
          o.limit = Math.min(o.limit, 3)
          continue
        }
        const gap = f - (merging ? 9 : same ? 5.8 : 5.25)
        const parked = c.burning || !c.step || c.visit?.state === 'shopping' || c.disabled > clock
        // Don't overtake a moving queue. A car that hasn't advanced for
        // several seconds may itself be wedged across this lane.
        if (
          f < 9 &&
          v.lengthSquared() < 0.45 &&
          (parked || (c.wait > 2.5 && !c.visit && !c.pass)) &&
          (!blocker || dist(o, c) < dist(o, blocker))
        )
          blocker = c
        o.limit = Math.min(o.limit, Math.max(0, gap * 1.35 + Math.max(0, along) * 0.72))
        continue
      }
      if (o.visit || c.visit || !o.path || !c.step || !c.path || same) continue
      // Locate the actual merge or crossing on the committed routes.
      // Score both paths symmetrically so only one driver yields.
      let first = Infinity,
        own,
        other
      for (let n = 1; n <= 17; n += 2) {
        const p = o.path[n]
        for (let m = 1; m <= 17; m += 2) {
          const q = c.path[m]
          if (Math.abs(level(p) - level(q)) > 1.3) continue
          const dx = p.x - q.x,
            dz = p.z - q.z
          const d = dx * dx + dz * dz
          if (d > 8.4) continue
          const score = d + 0.15 * (m + n)
          if (score < first) {
            first = score
            own = n
            other = m
          }
        }
      }
      if (own === undefined) continue
      // Drivers already crossing clear the box before either approach goes.
      // A stopped car waiting farther back must not reserve the junction.
      if (own <= 4 || (other > 7 && c.wait > 1.2)) continue
      if (own < 10 && other < 12) o.limit = Math.min(o.limit, dot < -0.4 ? 3.7 : 5.5)
      const arrival = own/o.step-Math.min(1.7,o.wait*.24)
      const crossArrival = other/c.step-Math.min(1.7,c.wait*.24)
      const yields = other <= 4 || arrival > crossArrival+.18 ||
        (Math.abs(arrival-crossArrival)<=.18 && (o.axis>c.axis || o.axis===c.axis && o.routeSeed>c.routeSeed))
      if (yields && crossArrival < arrival+1.6)
        o.limit = Math.min(o.limit, Math.max(0, (own - (dot < -0.45 ? 8 : 6)) * 1.5))
    }
    if (!local || !blocker || o.visit) {
      if (o.wait === 0 && !o.visit) o.clearedToPass = false
      o.hold = null
      continue
    }
    if (o.hold?.target !== blocker) {
      // Give the player time to react to the horn and driver conversation.
      const junction =
        o.path?.some((q, i) => i < 10 && q.exits.length) ||
        cars.some((c) => c.step && c.axis !== o.axis && dist(c, o) < 9 && Math.abs(level(c) - level(o)) < 1.3)
      const delay =
        blocker === observer && !driver && !o.clearedToPass
          ? junction
            ? 1.1
            : o.type === 'Patrol'
            ? 2.6
            : 10
          : blocker.cargo || blocker.type
            ? 0.25
            : 1.25
      o.hold = { target: blocker, retry: clock + delay }
    }
    if (
      o.wait > 0.8 &&
      blocker.ambient &&
      blocker !== host &&
      blocker.step &&
      !blocker.aid &&
      !blocker.motorist &&
      !blocker.call &&
      !blocker.fall
    ) {
      // A walker already in the lane can clear it before the driver tries a pass.
      blocker.yieldCar = o
    }
    const stationary = blocker.cargo || blocker.type || blocker===observer
    if (
      (o.wait > 0.6 || (stationary && o.rigid.getLinearVelocity().lengthSquared() < 12)) &&
      clock >= o.hold.retry
    ) {
      o.hold.retry = clock + 0.55
      const people = driver ? crossing : [...crossing, observer]
      startPass(o, blocker, cars, people, props, fixtures)
      // A sharp committed turn may leave no room to pass. Try staying on
      // this street and only abandon the turn if the bypass is clear.
      if (!o.pass && o.node && o.path.some((q) => q.lane !== o.road)) {
        const planned = o.path
        const straight = planned.map((_, i) => ahead(o.node, i))
        if (straight.every((q) => q?.open)) {
          o.path = straight
          startPass(o, blocker, cars, people, props, fixtures)
          if (!o.pass) o.path = planned
        }
      }
      if (o.pass) {
        o.hold = null
        followPass(o)
      }
    }
  }
}
function traffic(o) {
  if(drawbridge.closing && Math.abs(o.z-102)<28 && Math.abs(o.x-freightX(o.z))<9 &&
      Math.abs(o.z-102)>8.5 && (102-o.z)*o.fz>0){
    o.limit=Math.min(o.limit,Math.max(0,Math.abs(o.z-102)-11)*1.5)
  }
  const b = o.rigid,
    v = b.getLinearVelocity()
  if (o.limit < 0.5 || v.length() > o.limit + 0.75) o.brakingUntil = clock + 0.25
  const x = o.fx * o.limit,
    z = o.fz * o.limit
  const a = (o.pass ? Math.atan2(o.pass.dx, -o.pass.dz) : Math.atan2(o.fx, -o.fz)) - b.getAngle()
  b.setAngularVelocity(clamp(Math.atan2(Math.sin(a), Math.cos(a)) * 6, o.priority ? 3 : 2.4))
  const braking = v.x * x + v.y * z < v.lengthSquared()
  const accel = braking ? (o.priority ? .43 : .34) : (o.priority ? .18 : .105)
  b.setLinearVelocity(Vec2(v.x + clamp(x - v.x, accel), v.y + clamp(z - v.y, accel)))
  o.wait = v.lengthSquared() < 0.35 ? (o.wait || 0) + step : 0
  if (o.responding || o.axis === 'loop') return
  const clearance=o.type==='Patrol' ? 120 : 55
  if (!o.visit && o.wait > 6 && dist(o, observer) > clearance && clock >= (o.retryRelocate ?? 0)) {
    o.retryRelocate = clock + 1
    relocate(o,clearance)
  }
}
// Car suspension reacts to changes in velocity, including collision impulses.
// Integrate on the fixed clock so turns have the same weight at every FPS.
function suspension(car, body) {
  const v = body.getLinearVelocity()
  const s = (car.suspension ??= { x: v.x, z: v.y, pitch: 0, roll: 0, dp: 0, dr: 0 })
  if(car.landingSpeed){
    s.bounce=-Math.min(5.5,car.landingSpeed*.31)
    car.landingSpeed=0
  }
  if(s.bounce || s.travel){
    s.travel ??= 0
    s.bounce-=(s.travel*285+s.bounce*11)*step
    s.travel+=s.bounce*step
    if(Math.abs(s.travel)+Math.abs(s.bounce)<.003)s.travel=s.bounce=0
  }
  const a = body.getLocalVector({ x: v.x - s.x, y: v.y - s.z })
  s.x = v.x
  s.z = v.y
  const road = car.altitude ? 0 : 1
  s.dp += clamp(-a.y * 0.07, 0.95) * road - (s.pitch * 192 + s.dp * 15) * step
  s.dr += clamp(a.x * 0.09, 1.3) * road - (s.roll * 155 + s.dr * 13) * step
  s.pitch = clamp(s.pitch + s.dp * step, 0.075)
  s.roll = clamp(s.roll + s.dr * step, 0.11)
}
const strikes = []
function resolveStrikes() {
  for (const { car, pole, speed } of strikes) {
    const body = car.rigid,
      v = body.getLinearVelocity()
    const loss = Math.min(1.9, speed * 0.17) * body.getMass()
    impulse(body, v, -loss / Math.max(1, v.length()), Vec2(pole.x, pole.z))
    car.shake = 0.66
    if (car.type) {
      const divisor=car===driver?(car.reinforced?3000:1650):(car.reinforced?1200:600)
      car.damage = Math.min(1, car.damage + Math.min(speed, 30) / divisor)
      car.g.children[0].scale.z = 1 - car.damage * 0.12
      if (car === driver) impact(car, loss, false, pole)
    }
  }
  strikes.length = 0
}
function liftWithClearance(car, dt) {
  const previous = car.altitude || 0
  const previousLift = car.lift
  lift(car, dt)
  if (car.altitude <= previous) return
  const hull = car.rigid
  // Check under the cabin and the four corners before raising the hull.
  for (const [x,z] of [[0,0],[-1,-2.16],[1,-2.16],[-1,2.16],[1,2.16]]) {
    const point = hull.getWorldPoint({x,y:z})
    const height = collisionHeight(car,z)
    const floor=car.supportY||0
    const from = floor+previous+height, to = floor+car.altitude+height
    const blocked = ceilingAbove(point.x,point.y,from,to,.12) < Infinity ||
      deckSurfaces(point.x,point.y).some(deck=>{
        const underside=deck.height-deckSlab(deck.route)
        return underside>=from-.025 && underside<=to
      })
    if (blocked) {
      car.altitude = previous
      car.lift = previousLift
      car.climb = 0
      return
    }
  }
}

export function simulate(dt, ride, person, gas, turn, brake, closedCourse = false, slip = 0, roadSlip) {
  observer = ride || person
  driver = ride
  backlog += dt
  while (backlog >= step) {
    clock += step
    if (!closedCourse && tick++ % 5 === 0) planTraffic(person,roadSlip)
    backlog -= step
    for (let c of cars) {
      if (closedCourse && c !== ride) continue
      if (c.dropping && !closedCourse) {
        c.speed = c.rigid.getLinearVelocity().length()
        continue
      }
      if(c.rampDrop && c.altitude>0){
        const drop=c.rampDrop
        drop.velocity-=18*step
        drop.roll+=drop.spin*step
        drop.pitch+=drop.tilt*step
        c.altitude=Math.max(0,c.altitude+drop.velocity*step)
        if(c.altitude>0)continue
        c.rampDrop=null
        c.shake=Math.max(c.shake,Math.min(1,-drop.velocity/12))
        c.landingSpeed=-drop.velocity
        landing(c,c.landingSpeed)
      }else if(c.rampDrop)c.rampDrop=null
      if (c.exploded && c.damage>=.9 && !closedCourse) {
        c.wreckTime=(c.wreckTime||0)+step
        if (c.step && !c.taken && !c.visit && c.wreckTime>30 && dist(c,observer)>110 && relocate(c,90)) {
          c.damage=0
          c.exploded=false
          c.g.children[0].scale.z=1
        }
        control(c,0,0,false)
        continue
      }
      if (c.burning && !closedCourse) {
        control(c, 0, 0, true)
        continue
      }
      if (c === ride) {
        if (c.hop) {
          c.hop -= step
          c.altitude = Math.max(0, 10 * c.hop * (1.2 - c.hop))
          if (c.hop <= 0) {
            c.hop = 0
            c.landed = true
            c.landingSpeed = 12
          }
        }
        if (c.canFly) liftWithClearance(c, step)
        control(c, gas, turn, brake, slip)
      } else if(c.derbyTarget){
        const target=c.derbyTarget
        const at=c.rigid.getPosition()
        const desired=Math.atan2(at.x-target.x,at.y-target.z)+c.rigid.getAngle()
        const error=Math.atan2(Math.sin(desired),Math.cos(desired))
        if(c.damage>=.9)control(c,0,0,true)
        else control(c,Math.abs(error)>1.65?-.65:1,clamp(error*(Math.abs(error)>1.65?1.5:-1.5),1),false)
      } else if (c.towed) {
        tire(c.rigid, 1.55, 0, 4)
      } else if (c.reelingUntil > clock) {
        // Give the body time to slide before lane steering or brakes resume.
        tire(c.rigid, .45, 0, 1)
      } else if ((c.step || c.responding) && !(c.disabled > clock)) traffic(c)
      else if (c.rigid.isAwake()) control(c, 0, 0, true)
    }
    if (!ride && !closedCourse && (!level(person) || person.upper?.h))
      for (let o of props) {
        let d = dist(o, person)
        if (Math.abs(level(o)-level(person))<.8 && o !== person && o.tumble.lift < 0.35 && d < 1.02 && d > 0.001)
          impulse(
            o.rigid,
            Vec2((o.x - person.x) / d, (o.z - person.z) / d),
            o.rigid.getMass() * (1.02 - d) * 1.5,
            o.rigid.getPosition(),
          )
      }
    world.step(step)
    if (!closedCourse) cargoStep(step, landing, !ride && brake && person.cargo ? person : null)
    if (strikes.length) resolveStrikes()
    damageStep(step, observer, world)
    for (let o of cars) {
      if (closedCourse) {
        o.overheat = false
        if (o !== ride) continue
      }
      let body = o.rigid,
        at = body.getPosition()
      if(o.boat){
        if(Math.abs(at.x)>237 || Math.abs(at.y-canal(at.x))>8.35){
          body.setTransform(Vec2(o.waterPoint.x,o.waterPoint.z),body.getAngle())
          const v=body.getLinearVelocity()
          body.setLinearVelocity(Vec2(v.x*.49,v.y*-.18))
          at=body.getPosition()
        }else o.waterPoint={x:at.x,z:at.y}
      }
      suspension(o, body)
      const previousZ=o.z
      o.x = at.x
      o.z = at.y
      if (!o.boat && (o === ride || o.deck !== undefined) && !o.altitude && !o.platform) {
        if(o.deck===undefined)o.deck=rampEntry(o.x,o.z,previousZ,false,.6)
        if(o.deck!==undefined){
          const height=deckHeight(o.z,o.deck)
          const across=o.x-deckX(o.deck,o.z)
          if(!height)o.deck=undefined
          else if(Math.abs(across)>deckWidth(o.deck,true)/2+.34){
            const velocity=body.getLinearVelocity()
            const local=body.getLocalVector(velocity)
            const grade=(deckHeight(o.z+.5,o.deck)-deckHeight(o.z-.5,o.deck))
            o.deck=undefined
            o.altitude=height
            const yaw=-body.getAngle()
            o.rampDrop={
              velocity:velocity.y*grade,
              roll:(o.suspension?.roll||0)-Math.atan(grade)*Math.sin(yaw),
              pitch:(o.suspension?.pitch||0)-Math.atan(grade)*Math.cos(yaw),
              spin:clamp(-local.x*.25,2.4),
              tilt:clamp(-local.y*.08,1.3),
            }
          }else{
            const grade=deckHeight(o.z+.5,o.deck)-deckHeight(o.z-.5,o.deck)
            impulse(body,Vec2(0,1),-8.5*grade*step*body.getMass(),at)
          }
        }
      }
    }
  }
  drawDamage()
  for (let o of [...cars, ...props]) {
    if (closedCourse && o !== ride) continue
    let b = o.rigid,
      v = b.getPosition()
    o.x = v.x
    o.z = v.y
    o.angle = -b.getAngle()
    if (o.tailLights) {
      const braking = o === ride ? brake || gas * o.speed < 0 : o.step && o.brakingUntil > clock
      for (const light of o.tailLights) light.scale.set(braking ? 3.6 : 2, braking ? 2.45 : 1.35, 1)
    }
    o.g.position.set(o.x, level(o) + (o.canFly && o.altitude ? Math.sin(clock * 3.5) * 0.085 * Math.min(1, o.altitude) : 0), o.z)
    o.shake *= Math.exp(-dt * 5)
    if (o.cargo) {
      wakeRoller(o)
      o.g.rotation.set(0, o.angle, 0)
      drawCargo(o)
      continue
    }
    const travel=o.suspension?.travel || 0
    o.g.position.y+=travel
    const grade =
      o.deck === undefined ? 0 : Math.atan((deckHeight(o.z + 1, o.deck) - deckHeight(o.z - 1, o.deck)) / 2)
    o.deckPitch=(o.deckPitch||0)+(grade-(o.deckPitch||0))*(1-Math.exp(-dt*13))
    const slope=o.rampDrop?0:o.deckPitch
    o.g.rotation.set(
      (o.hop ? (o.hop - .6) * .45 : o.rampDrop ? o.rampDrop.pitch : o.altitude ? o.pitch || 0 : o.suspension?.pitch || 0) - slope * Math.cos(o.angle) + o.shake * 0.055 * Math.sin(clock * 31),
      o.angle,
      (o.hop ? -o.turn * .55 : o.rampDrop ? o.rampDrop.roll : o.altitude ? o.bank || 0 : o.suspension?.roll || 0) -
        slope * Math.sin(o.angle) +
        o.shake * 0.065 * Math.cos(clock * 23) +
        (o.bike ? clamp(-o.rigid.getAngularVelocity() * o.speed * .022, .48) : 0),
      'YXZ',
    )
    if (o.footprint) {
      // Cancel banking and lift so the shadow stays flat beneath the aircraft.
      const shadow = o.footprint
      shadow.quaternion.copy(o.g.quaternion).invert()
      shadow.position.set(0, 0.045 - (o.altitude ? o.g.position.y : travel), 0).applyQuaternion(shadow.quaternion)
      shadow.rotateY(o.angle)
      shadow.rotateX(-Math.PI / 2)
    }
  }
}
