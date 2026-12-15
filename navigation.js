import { clear, rampConnection } from './layout.js'
import { margin } from './roads.js'
import { limit } from './frontier.js'

// A small, lazily populated navigation grid shared by dispatch and the dashboard.
// The two clearance profiles keep drivers off footpaths and pedestrians out of walls.
const spacing = 2,
  width = (2 * limit) / spacing,
  count = width * width
const costs = [new Uint8Array(count), new Uint8Array(count)]
const score = new Float32Array(count),
  parent = new Int32Array(count),
  seen = new Int32Array(count)
let epoch = 0
const dirs = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1]
export function invalidateNavigationAround(point, radius) {
  const x = Math.floor((point.x + limit) / spacing)
  const z = Math.floor((point.z + limit) / spacing)
  const cells = Math.ceil(radius / spacing)
  const left = Math.max(0, x-cells), right = Math.min(width, x+cells+1)
  for (let row = Math.max(0,z-cells); row < Math.min(width,z+cells+1); row++) {
    for (const cache of costs) cache.fill(0,row*width+left,row*width+right)
  }
}
function position(id) {
  return { x: (id % width) * spacing - limit, z: Math.floor(id / width) * spacing - limit }
}
function cost(id, car) {
  const cache = costs[Number(car)]
  if (cache[id]) return cache[id]
  const { x, z } = position(id)
  if (!clear(x, z, car ? 1.75 : 0.6)) return (cache[id] = 255)
  if (!car || Math.max(Math.abs(x), Math.abs(z)) > 237) return (cache[id] = 10)
  return (cache[id] = margin(x, z) < -1 ? 10 : 21)
}
// Temporary crossings belong to the walker requesting this route. Keep them
// out of the cached street grid shared with traffic and dispatch.
function routeCost(id, car, crossing) {
  const base=cost(id,car)
  if(base!==255||car||!crossing)return base
  const p=position(id)
  return crossing(p.x,p.z)?10:base
}
function anchor(p, car, crossing) {
  const x = Math.round((p.x + limit) / spacing),
    z = Math.round((p.z + limit) / spacing)
  for (let r = 0; r <= 10; r++) {
    let best = -1,
      d = Infinity
    for (let i = x - r; i <= x + r; i++)
      for (let j = z - r; j <= z + r; j++) {
        if (i < 0 || j < 0 || i >= width || j >= width) continue
        const id = j * width + i
        if (routeCost(id, car, crossing) === 255) continue
        const q = position(id),
          delta = (p.x - q.x) ** 2 + (p.z - q.z) ** 2
        if (delta < d) {
          best = id
          d = delta
        }
      }
    if (best !== -1) return best
  }
  return -1
}
export function lineOpen(a, b, r = 0.48, airborne = false) {
  const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.7)
  for (let i = 1; i < n; i++)
    if (!clear(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, r, airborne,0,a,b)) return false
  return true
}
export function routeLineOpen(a,b,r,car) {
  if(!lineOpen(a,b,r))return false
  if(!car)return true
  const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/2)
  let previous=a
  for(let i=1;i<=n;i++){
    const point={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    if(!rampConnection(previous,point))return false
    previous=point
  }
  return true
}
export function pathTo(a, b, car = false, blocked = null, budget = Infinity, crossing = null) {
  const start = anchor(a, car, crossing),
    end = anchor(b, car, crossing)
  if (start < 0 || end < 0) return []
  const destination = position(end)
  const heap = []
  function push(id) {
    const p = position(id)
    const dx = Math.abs(p.x - destination.x) / spacing,
      dz = Math.abs(p.z - destination.z) / spacing
    let f = score[id] + Math.max(dx, dz) * 10 + Math.min(dx, dz) * 4
    let i = heap.length
    while (i) {
      const up = (i - 1) >> 1
      if (heap[up].f <= f) break
      heap[i] = heap[up]
      i = up
    }
    heap[i] = { id, f }
  }
  function pop() {
    const id = heap[0].id,
      last = heap.pop()
    if (!heap.length) return id
    let i = 0
    while (i * 2 + 1 < heap.length) {
      let c = i * 2 + 1
      if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++
      if (heap[c].f >= last.f) break
      heap[i] = heap[c]
      i = c
    }
    heap[i] = last
    return id
  }
  epoch++
  seen[start] = epoch
  score[start] = 0
  parent[start] = -1
  push(start)
  while (heap.length && budget-- > 0) {
    const id = pop()
    if (seen[id] === -epoch) continue
    if (id === end) {
      const points = []
      for (let n = id; n !== -1; n = parent[n]) points.push(position(n))
      points.reverse()
      const route = []
      for (let i = 0; i < points.length;) {
        route.push(points[i])
        // A retry preserves each bend around a temporary street obstruction.
        if (blocked) {
          i++
          continue
        }
        let j = Math.min(points.length - 1, i + 12)
        while (j > i + 1 && !routeLineOpen(points[i], points[j], car ? 1.5 : 0.5, car)) j--
        i = Math.max(i + 1, j)
      }
      return route
    }
    seen[id] = -epoch
    for (let i = 0; i < dirs.length; i++) {
      const next = id + dirs[i]
      if (next < 0 || next >= count || seen[next] === -epoch || Math.abs((id % width) - (next % width)) > 1)
        continue
      const c = routeCost(next, car, crossing)
      if (c === 255 || (blocked && next !== end && blocked(position(next)))) continue
      if (car && !rampConnection(position(id),position(next))) continue
      if (
        i >= 4 &&
        (routeCost(id + ((next % width) - (id % width)), car, crossing) === 255 ||
          routeCost(id + (i < 6 ? -width : width), car, crossing) === 255)
      )
        continue
      const val = score[id] + (i < 4 ? c : Math.round(1.4 * c))
      if (seen[next] === epoch && score[next] <= val) continue
      seen[next] = epoch
      score[next] = val
      parent[next] = id
      push(next)
    }
  }
  return []
}
export function chasePoint(cop, p, time) {
  if (lineOpen(cop, p)) {
    cop.route = null
    return p
  }
  if (!cop.route || time >= cop.routeTime) {
    cop.route = pathTo(cop, p)
    cop.routeTime = time + 0.68
  }
  while (cop.route.length && Math.hypot(cop.x - cop.route[0].x, cop.z - cop.route[0].z) < 1.1)
    cop.route.shift()
  return cop.route[0] || cop
}
