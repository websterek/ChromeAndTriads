import { clear, level, deckX, deckWidth } from './layout.js'
import { margin } from './roads.js'
import { freight } from './frontier.js'

// Sweep the chassis along the proposed path. Sideways motion on the wheel pods
// doesn't turn the long axis of the vehicle toward the neighbouring lane.
export function overlaps(q, other, predict = 0) {
  const v = predict && other.rigid ? other.rigid.getLinearVelocity() : null
  const x = other.x + (v ? v.x * predict : 0) - q.x
  const z = other.z + (v ? v.y * predict : 0) - q.z
  if (Math.abs(x) > 6 || Math.abs(z) > 6) return false
  const along = Math.abs(x * q.dx + z * q.dz)
  const side = Math.abs(x * q.dz - z * q.dx)
  if (!other.type) {
    const radius = other.signals ? 0.45 : other.cargo ? 0.86 : 0.82
    return side < 1.15 + radius && along < 2.4 + radius
  }
  const sin = Math.sin(other.angle),
    cos = Math.cos(other.angle)
  const a = Math.abs(q.dx * sin + q.dz * cos)
  const b = Math.abs(q.dz * sin - q.dx * cos)
  const width = 1.32 + 1.13 * a + 2.38 * b
  const length = 2.5 + 2.38 * a + 1.13 * b
  return (
    side < width &&
    along < length &&
    Math.abs(x * cos - z * sin) < width &&
    Math.abs(x * sin + z * cos) < length
  )
}

function laneSamples(car) {
  if (car.axis !== 'loop') return car.path
  // The freight ring is sampled every three metres instead of every metre.
  const path = []
  for (let i = 0; i < 8; i++) {
    const a = freight[(car.cursor + i) % freight.length],
      b = freight[(car.cursor + i + 1) % freight.length]
    const d = Math.hypot(b.x - a.x, b.z - a.z)
    for (let k = 0; k < 3; k++)
      path.push({
        x: a.x + ((b.x - a.x) * k) / 3,
        z: a.z + ((b.z - a.z) * k) / 3,
        dx: (b.x - a.x) / d,
        dz: (b.z - a.z) / d,
      })
  }
  return path
}

function corridor(car, path, shift, distance, finish, clearance) {
  const points = []
  const start = path[0]
  const lead = Math.max(0, distance - clearance)
  const steps = Math.ceil(Math.abs(shift) * 1.6)
  // Smooth the entry when we have room. From a dead stop, slide out first.
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    points.push({
      x: car.x + (start.dx * lead + start.dz * shift) * t,
      z: car.z + (start.dz * lead - start.dx * shift) * t,
      dx: start.dx,
      dz: start.dz,
    })
  }
  for (let i = Math.floor(lead) + 1; i <= finish + 4; i++) {
    const q = path[i]
    if (!q || q.deck !== car.deck || q.dx * start.dx + q.dz * start.dz < 0.78) return
    const offset = shift * Math.min(1, (finish + 4 - i) / 4)
    points.push({ x: q.x + q.dz * offset, z: q.z - q.dx * offset, dx: q.dx, dz: q.dz })
  }
  let previous = car,
    elapsed = 0
  for (const q of points) {
    const d = Math.hypot(q.x - previous.x, q.z - previous.z)
    if (d > 2.3) return
    elapsed += d / (Math.abs((q.x - previous.x) * q.dz - (q.z - previous.z) * q.dx) > 0.45 ? 2.8 : 4.6)
    q.eta = elapsed
    for (const n of [-1.6, 0, 1.6]) {
      const x = q.x + n * q.dx,
        z = q.z + n * q.dz
      if (car.deck !== undefined) {
        if (Math.abs(x - deckX(car.deck, z)) > deckWidth(car.deck)/2-1.4) return
      } else if (!clear(x, z, 1.34) || (car.axis !== 'loop' && margin(x, z) > -1.22)) return
    }
    previous = q
  }
  return points
}

export function startPass(car, blocker, cars, people, props, poles) {
  if (car.visit || car.pass) return
  const path = laneSamples(car)?.slice()
  if (!path || path.length < 20) return
  // At a fork the first sample may still point along the incoming street.
  // Interpolate from the actual pose toward the committed exit instead.
  const exit = path[4],
    span = Math.hypot(exit.x - car.x, exit.z - car.z)
  if (span < 1 || span > 8) return
  const dx = (exit.x - car.x) / span,
    dz = (exit.z - car.z) / span
  for (let i = 0; i < 4; i++)
    path[i] = { x: car.x + (dx * span * i) / 4, z: car.z + (dz * span * i) / 4, dx, dz, deck: car.deck }
  const lane = path[0]
  const x = blocker.x - car.x,
    z = blocker.z - car.z
  const along = x * lane.dx + z * lane.dz,
    side = x * lane.dz - z * lane.dx
  if (along < 2.8 || along > 10 || Math.abs(side) > 3.6) return
  const others = [blocker]
  for (const group of [cars, people, props, poles])
    for (const o of group) {
      if (o === car || o === blocker || Math.abs(level(car) - level(o)) > 1.3 || (o.fall && o.signals))
        continue
      const range = o.type ? 55 : 25
      if (Math.abs(o.x - car.x) < range && Math.abs(o.z - car.z) < range) others.push(o)
    }
  const clearance = blocker.type ? 5.3 : 3.65
  const end = Math.ceil(along + clearance)
  const width = blocker.type ? 3.1 : car.axis === 'loop' ? 2.15 : 2.6
  for (const finish of [end, Math.min(end + 5, path.length - 5)]) {
    for (const extra of [0, .55, 1.15, 1.65])
      for (const sign of side > 0 ? [-1, 1] : [1, -1]) {
        const shift = sign * Math.max(1.35, width + extra + sign * side)
        if (Math.abs(shift) > 5 || (car.axis === 'loop' && Math.abs(shift) > 2.25)) continue
        const points = corridor(car, path, shift, along, finish, clearance)
        if (!points) continue
        const unsafe = others.some((o) => {
          const moving = o.step && o.rigid?.getLinearVelocity().lengthSquared() > 4
          return points.some((q) => {
            const eta = Math.min(q.eta, 4)
            // A car already leaving the intersection may have cleared the
            // far end before we get there. Recheck the live gap while passing.
            const occupied = moving
              ? overlaps(q,o,Math.max(0,eta-.55)) || overlaps(q,o,eta) || overlaps(q,o,eta+.45)
              : overlaps(q,o) || overlaps(q,o,eta)
            return occupied || o.pass?.points.some(
              (p,i)=>i>=o.pass.index && Math.abs(p.x-q.x)<3 && Math.abs(p.z-q.z)<3,
            )
          })
        })
        if (unsafe) continue
        car.wait = 0
        car.pass = { dx: lane.dx, dz: lane.dz, shift, blocker, points, index: 0 }
        return
      }
  }
}

export function followPass(car) {
  const p = car.pass
  while (p.index < p.points.length) {
    const q = p.points[p.index]
    const d = Math.hypot(q.x - car.x, q.z - car.z)
    if (d < 0.45) {
      p.index++
      continue
    }
    if (car.wait > 3 || d > 4) break
    p.dx = q.dx
    p.dz = q.dz
    car.fx = (q.x - car.x) / d
    car.fz = (q.z - car.z) / d
    const sideways = Math.abs(car.fx * q.dz - car.fz * q.dx)
    car.limit = sideways > 0.6 ? 2.8 : 4.6
    return
  }
  car.pass = null
}

// Recheck the next few metres during a pass. A pedestrian or a new car may
// have entered the opening since the original decision.
export function guardPass(car, other) {
  const p = car.pass
  if (
    Math.abs(level(car) - level(other)) > 1.3 ||
    Math.abs(other.x - car.x) > 14 ||
    Math.abs(other.z - car.z) > 14
  )
    return
  for (let i = p.index; i < Math.min(p.index + 5, p.points.length); i++) {
    const q = p.points[i]
    const d = Math.hypot(q.x - car.x, q.z - car.z)
    if (overlaps(q, other) || overlaps(q, other, Math.min(0.8, d / 4))) {
      car.limit = Math.min(car.limit, Math.max(0, (d - 1.3) * 1.6))
      return
    }
  }
}

// A stopped vehicle across the intersection may already be clear of our
// actual path, even if it is still inside the normal following distance.
export function roomToAdvance(car, other) {
  for (const distance of [0.35, 1, 1.7, 2.4, 3.1]) {
    const q = { x: car.x + car.fx * distance, z: car.z + car.fz * distance, dx: car.fx, dz: car.fz }
    if (overlaps(q, other)) return false
  }
  return true
}
