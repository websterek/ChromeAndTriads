import { clear, level } from './layout.js'

// Sample both sides of the intended heading. Right-hand passing breaks the
// symmetry when two walkers meet head-on. A short commitment avoids weaving.
const headings = [0, 0.42, -0.42, 0.84, -0.84, 1.3, -1.3, 1.68, -1.68, 2.25, -2.25, Math.PI].map((angle) => ({
  c: Math.cos(angle),
  s: Math.sin(angle),
  side: Math.sign(angle),
}))
const neighbours = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
]
const cell = (x, z) => Math.floor(x / 5) + 1024 * Math.floor(z / 5)
const idle = { x: 0, z: 0 }
export function footTraffic() {
  const grid = new Map()
  let now = 0
  function add(x, z, r, vx, vz, owner, vehicle = false) {
    const key = cell(x, z)
    if (!grid.has(key)) grid.set(key, [])
    grid.get(key).push({ x, z, r, vx, vz, owner, vehicle })
  }
  function observe(t, dt, p, host, rider, bots, cars, props, poles, present = () => true) {
    now = t
    grid.clear()
    const nearby = (o) => Math.abs(p.x - o.x) < 67 && Math.abs(p.z - o.z) < 67 && level(o) < 1.25
    for (const o of bots) {
      if (
        !o.g || !present(o) ||
        o.inDoor ||
        o.machine ||
        (o.cop && !o.active) ||
        (o === host && p.type) ||
        (o === rider && p.type) ||
        !nearby(o)
      )
        continue
      const old = o.lastWalk
      const vx = old ? (o.x - old.x) / dt : 0,
        vz = old ? (o.z - old.z) / dt : 0
      const valid = dt > 0 && old && t - old.time < 0.2 && vx * vx + vz * vz < 144
      o.lastWalk = { x: o.x, z: o.z, time: t }
      add(o.x, o.z, o.aid || o.fall ? 0.86 : 0.55, valid ? vx : 0, valid ? vz : 0, o)
    }
    for (const pole of poles) if (!pole.fall && nearby(pole)) add(pole.x, pole.z, 0.32, 0, 0, pole)
    for (const o of props)
      if (o.rigid.isActive() && nearby(o)) {
        const v = o.rigid.getLinearVelocity()
        add(o.x, o.z, 0.68, v.x, v.y, o)
      }
    for (const o of cars)
      if (o.rigid.isActive() && nearby(o)) {
        const v = o.rigid.getLinearVelocity()
        for (const d of [-1.4, 0, 1.4])
          add(o.x + d * Math.sin(o.angle), o.z + d * Math.cos(o.angle), 1.25, v.x, v.y, o, true)
      }
  }

  // If steering stops gaining ground, search the local pavement for a way
  // around the whole cluster. Walking straight at the next waypoint again
  // would leave a pedestrian trapped in the same pocket.
  function findWayOut(o, dx, dz, goal) {
    const fixed = []
    const key = cell(o.x, o.z)
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        for (const b of grid.get(key + i + j * 1024) || []) {
          if (b.owner !== o && b.vx * b.vx + b.vz * b.vz < 0.36) fixed.push(b)
        }
      }
    const span = goal ? Math.min(6, Math.hypot(goal.x - o.x, goal.z - o.z)) : 5
    const tx = o.x + dx * span,
      tz = o.z + dz * span
    const queue = [{ x: o.x, z: o.z, i: 0, j: 0, depth: 0 }]
    const visited = new Uint8Array(17 * 17)
    visited[144] = 1
    let best,
      cost = span - 0.45
    for (let n = 0; n < queue.length; n++) {
      const q = queue[n]
      const score = Math.hypot(tx - q.x, tz - q.z) + q.depth * 0.105
      if (score < cost) {
        best = q
        cost = score
      }
      if (score < 1 || q.depth >= 14) break
      for (const [a, b] of neighbours) {
        const i = q.i + a,
          j = q.j + b,
          id = 144 + i + j * 17
        if (Math.abs(i) > 8 || Math.abs(j) > 8 || visited[id]) continue
        const x = o.x + i * 0.75,
          z = o.z + j * 0.75
        if (!clear(x, z, 0.44) || fixed.some((v) => (v.x - x) ** 2 + (v.z - z) ** 2 < (v.r + 0.62) ** 2)) {
          visited[id] = 1
          continue
        }
        const mx = (q.x + x) / 2,
          mz = (q.z + z) / 2
        if (!clear(mx, mz, 0.4) || fixed.some((v) => (v.x - mx) ** 2 + (v.z - mz) ** 2 < (v.r + 0.46) ** 2))
          continue
        visited[id] = 1
        queue.push({ x, z, i, j, prev: q, depth: q.depth + 1 })
      }
    }
    const path = []
    for (let q = best; q?.prev; q = q.prev) path.push(q)
    return path
  }
  function waypoint(o, dx, dz, speed) {
    const goal = o.route?.[0]
    let progress = o.walkProgress
    if (!progress || progress.goal !== goal || progress.yieldCar!==o.yieldCar || now - progress.at > 1.5) {
      progress = o.walkProgress = { x: o.x, z: o.z, dx, dz, at: now, goal, yieldCar:o.yieldCar }
    }
    if (!o.yieldCar && now - progress.at > 0.78) {
      const gain = (o.x - progress.x) * progress.dx + (o.z - progress.z) * progress.dz
      if (gain < Math.min(0.5, speed * 0.26) && now >= (o.retryWalk || 0)) {
        progress.path = findWayOut(o, dx, dz, goal)
        o.retryWalk = now + 1
        if(!progress.path.length)progress.waitUntil=now+.36
      }
      Object.assign(progress, { x: o.x, z: o.z, dx, dz, at: now })
    }
    if(progress.waitUntil>now)return idle
    while (progress.path?.length) {
      const q = progress.path.at(-1),
        d = Math.hypot(q.x - o.x, q.z - o.z)
      if (d > 0.48) return { x: (q.x - o.x) / d, z: (q.z - o.z) / d }
      progress.path.pop()
    }
  }
  const near = []
  function steer(o, dx, dz, speed, dt, allowed=null) {
    const via = waypoint(o, dx, dz, speed)
    if(via===idle)return idle
    if (via) {
      dx = via.x
      dz = via.z
    }
    const key = cell(o.x, o.z)
    near.length = 0
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const group = grid.get(key + i + j * 1024)
        if (!group) continue
        for (const b of group) {
          if (b.owner === o) continue
          const x = b.x - o.x,
            z = b.z - o.z
          if (x * x + z * z < (b.vehicle ? 36 : 20)) near.push(b)
        }
      }
    const distance = Math.min(speed * 0.85, 3.2)
    const travel=speed*dt
    const previous=o.walkHeading
    let best = -Infinity,
      choice
    for (const h of headings) {
      const x = dx * h.c - dz * h.s,
        z = dz * h.c + dx * h.s
      const stepX=o.x+x*travel, stepZ=o.z+z*travel
      if (!clear(stepX,stepZ,.42) || (allowed && !allowed(stepX,stepZ))) continue
      let score = 2 * h.c
      if(previous && now-previous.at<.3)score+=(previous.x*x+previous.z*z)*.55
      if (h.side && now < o.passUntil) score += h.side === o.passSide ? .45 : -.28
      if (h.side > 0) score += 0.04
      if (!clear(o.x + x * 0.62, o.z + z * 0.62, 0.38)) score -= 6
      else if (!clear(o.x + x * distance, o.z + z * distance, 0.42)) score -= 1.4
      for (const b of near) {
        const rx = b.x - o.x,
          rz = b.z - o.z
        const vx = x * speed - b.vx,
          vz = z * speed - b.vz
        const closing = rx * vx + rz * vz
        const radius = b.r + 0.46
        const ahead=rx*x+rz*z
        const gapSquared=rx*rx+rz*rz
        if(ahead>0 && gapSquared-2*ahead*travel+travel*travel<(radius-.04)**2){
          score=-Infinity
          break
        }
        if (closing <= 0) {
          if (gapSquared < radius * radius) score += Math.min(1, -closing * 0.32)
          continue
        }
        const t = Math.min(0.96, closing / (vx * vx + vz * vz + 0.001))
        const gap = Math.hypot(rx - vx * t, rz - vz * t) - radius
        if (gap < 0) score -= (4 - 6 * gap) * (1.3 - t * 0.68)
        else if (gap < 0.46) score -= (0.46 - gap) * (b.owner.call ? 4 : 1.55)
      }
      if (score > best) {
        best = score
        choice = { x, z, side: h.side }
      }
      if (!h.side && score >= (previous?2.5:2)) break
    }
    if (!choice || best < -2.4) {
      o.walkProgress.waitUntil=now+.14
      return idle
    }
    o.walkHeading={x:choice.x,z:choice.z,at:now}
    if (choice.side) {
      o.passSide = choice.side
      o.passUntil = now + 0.52
    }
    return choice
  }
  return { observe, steer }
}
