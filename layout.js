import * as T from 'three'
import { drawbridge, onFreight } from './drawbridge.js'
import { limit, drawFrontier, dry, drawWater, sea } from './frontier.js'
// Street centerlines shared by traffic, physics, the pavement shader and maps.
export const canal = (x) => 100 + 3.2 * Math.sin(x * 0.044)
import { streets, bend, margin } from './roads.js'
export { bend }
export function inCanal(x, z) {
  return Math.abs(x) < 240 && Math.abs(z - canal(x)) < 9.5 && (margin(x, z) > 1.65 || (drawbridge.blocked && onFreight(x,z)))
}
// Quiet openings in the quay rails give swimmers a way in and out on either bank.
export const canalAccess = [-133, -89, -47, -3, 39, 81, 125]
export function waterDepth(x, z) {
  if (inCanal(x, z)) return Math.min(1, (9.5 - Math.abs(z - canal(x))) / 2.8)
  if (!sea(x, z)) return 0
  for (const distance of [.75,1.5,2.25]) {
    if (!sea(x+distance,z) || !sea(x-distance,z) || !sea(x,z+distance) || !sea(x,z-distance))
      return distance / 3
  }
  return 1
}
export const obstacles = []
// Keep collision queries local even in the dense pine forest.
const buckets = new Map()
const cell = (x, z) => Math.floor(x / 20) + 64 * Math.floor(z / 20)
export function solid(x, z, w, d, r = 0, turn = 0) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    obj = { x, z, w, d, r, turn, c, s }
  obstacles.push(obj)
  const rx = (r || (Math.abs(c * w) + Math.abs(s * d)) / 2) + 2,
    rz = (r || (Math.abs(s * w) + Math.abs(c * d)) / 2) + 2
  for (let ix = Math.floor((x - rx) / 20); ix <= Math.floor((x + rx) / 20); ix++) {
    for (let iz = Math.floor((z - rz) / 20); iz <= Math.floor((z + rz) / 20); iz++) {
      const id = ix + 64 * iz
      if (!buckets.has(id)) buckets.set(id, [])
      buckets.get(id).push(obj)
    }
  }
  return obj
}
export function removeSolid(shape) {
  const index = obstacles.indexOf(shape)
  if (index !== -1) obstacles.splice(index, 1)
  for (const [key, list] of buckets) {
    const index = list.indexOf(shape)
    if (index !== -1) list.splice(index, 1)
    if (!list.length) buckets.delete(key)
  }
}
// Irregular scenery has a coarse street hull. Sample the actual triangles
// under the rider only after the cell and footprint tests pass. Visual
// culling and material fades must not take away the floor.
const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
const hits=[]
export function surfaceMesh(shape,mesh){
  if(!shape)return
  mesh.updateWorldMatrix(true,false)
  shape.sample=(x,z)=>{
    down.ray.origin.set(x,150,z)
    hits.length=0
    mesh.raycast(down,hits)
    let top=0
    for(const hit of hits)if(hit.point.y>top)top=hit.point.y
    return top
  }
}
// Street collision footprints are already indexed in local cells. Use the same
// orientation for landing as for side contacts, even when a mesh fades out.
function touches(b,x,z,pad){
  const u=x-b.x,v=z-b.z
  if(b.r)return u*u+v*v<=(b.r+pad)**2
  return Math.abs(u*b.c-v*b.s)<=b.w/2+pad && Math.abs(u*b.s+v*b.c)<=b.d/2+pad
}
export function streetFloor(x,z,before,after){
  let best
  for(const b of buckets.get(cell(x,z))||[]){
    if(b.pole?.fall||!touches(b,x,z,.06))continue
    const top=b.sample?b.sample(x,z):b.walkTop??b.top
    if(top&&top<=before+.001&&top>=after&&(!best||best.h<top))best={fixture:b,h:top}
  }
  return best
}
export function streetOpen(x,z,y,pad=.18){
  if(Math.max(Math.abs(x),Math.abs(z))>limit-1-.48)return false
  for(const b of buckets.get(cell(x,z))||[]){
    if(b.pole?.fall||!touches(b,x,z,pad))continue
    const top=b.sample?b.sample(x,z):b.walkTop??b.top
    if(top>y+.05)return false
  }
  return true
}
export function clear(x, z, r = 0.5, airborne = false, height = 0, from, to) {
  if (
    Math.max(Math.abs(x), Math.abs(z)) > limit - 1 - r ||
    (!airborne && ((drawbridge.blocked && onFreight(x,z,r)) || inCanal(x, z) || !dry(x, z, r)))
  )
    return false
  for (let b of r > 2 ? obstacles : buckets.get(cell(x,z)) || []) {
    if (b.pole?.fall || height >= b.top) continue
    // A cabinet can be the source or destination of a service interaction.
    if (b.cabinet && ((from?.x===b.x && from.z===b.z) || (to?.x===b.x && to.z===b.z))) continue
    const u = x - b.x,
      v = z - b.z,
      dx = Math.abs(u * b.c - v * b.s),
      dz = Math.abs(u * b.s + v * b.c)
    if (b.top && !b.r && r>0) {
      if(Math.max(0,dx-b.w/2)**2+Math.max(0,dz-b.d/2)**2 < r*r)return false
      continue
    }
    if (b.r ? dx * dx + dz * dz < (b.r + r) ** 2 : dx < r + b.w * 0.5 && dz < r + b.d * 0.5) return false
  }
  return true
}
export function drawDistricts(ctx) {
  drawFrontier(ctx)
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.strokeStyle = '#086486'
  ctx.lineWidth = 19
  ctx.beginPath()
  for (let x = -240; x <= 240; x += 2) ctx.lineTo(x, canal(x))
  ctx.stroke()
  for (const casing of [true, false])
    for (const { points, r } of streets) {
      ctx.strokeStyle = casing ? '#0c1930' : r >= 6 ? '#497997' : r >= 3.5 ? '#304d69' : '#263951'
      ctx.lineWidth = r * 2 + (casing ? 5 : 0)
      ctx.beginPath()
      for (let i = 0; i < points.length; i += 3) ctx.lineTo(points[i].x, points[i].z)
      ctx.lineTo(points.at(-1).x, points.at(-1).z)
      ctx.stroke()
    }
  drawWater(ctx)
  ctx.strokeStyle = '#b98242'
  ctx.lineWidth = .82
  ctx.lineCap = 'butt'
  for(const {route,width,from,to} of closedRampEdges){
    for(const side of [-1,1]){
      ctx.beginPath()
      for(let z=from;z<to;z+=.8){
        const x=deckX(route,z)+side*(width+.5)
        if(margin(x,z)<-.7){
          ctx.moveTo(x,z)
          ctx.lineTo(deckX(route,z+.68)+side*(width+.5),z+.68)
        }
      }
      ctx.stroke()
    }
  }
  ctx.fillStyle = '#050e20'
  for (let b of obstacles) {
    if (Math.max(b.r, b.w, b.d) < 3) continue
    if (b.r) {
      ctx.beginPath()
      ctx.arc(b.x, b.z, b.r, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        ctx.lineTo(b.x + (u * b.w * b.c + v * b.d * b.s) / 2, b.z + (v * b.d * b.c - u * b.w * b.s) / 2)
      ctx.fill()
    }
  }
}

// Skyrail service lanes. Both ramps meet the road at grade.
export const viaducts = [0, -120]
// The shorter spans follow existing streets over the water. Use a single
// elevation profile for meshes, wheels, jump landings and navigation.
export const crossings = new Map([
  [-40, { name: 'Timber Walk', width: 5.6, walk: 1.6, height: 1.6, color: '#ffc269' }],
  [80, { name: 'Pearl Boulevard', width: 10.4, walk: 1.2, height: 3.2, color: '#81ffdb' }],
  [160, { name: 'Freight Bridge', width: 7.6, walk: 1.6, height: 2.4, color: '#ff763a' }],
])
export const routes = [...viaducts, ...crossings.keys()]
export function deckWidth(route, foot = false) {
  const span = crossings.get(route)
  return span ? span.width + (foot ? 2 * span.walk : 0) : 11
}
export function deckHeight(z, route) {
  const span = crossings.get(route)
  if (span) return span.height * Math.max(0, Math.min(1, (z - 88) / 10, (116 - z) / 10))
  return Math.max(0, Math.min(8, (z - 25) * 0.25, (189 - z) * 0.25))
}
export const deckX = (route, z) => route + bend(z)
export const deckSlab = route => crossings.has(route) ? .34 : .62
// Road vehicles need clearance below the slab as well as a connection to
// its deck. These bands describe the ramp edges that are closed at street level.
export const closedRampEdges = routes.flatMap(route => {
  const span = crossings.get(route)
  const start = span ? 88 : 25
  const end = span ? 116 : 189
  const rise = span ? span.height / 10 : .25
  const width = deckWidth(route, true) / 2 + (span ? .08 : .22)
  const clearance = (deckSlab(route) + 2.24 - .025) / rise
  const approach = .025 / rise
  return clearance * 2 >= end - start
    ? [{route, width, from:start + approach, to:end - approach}]
    : [{route, width, from:start + approach, to:start + clearance},
       {route, width, from:end - clearance, to:end - approach}]
})

// Allow travel along a ramp or under a high span. Reject only crossings of
// the low slab's side edges, which cannot join the road at that height.
export function rampConnection(a,b,deck) {
  const near=Math.min(a.z,b.z),far=Math.max(a.z,b.z)
  const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x)
  for(const {route,width,from,to} of closedRampEdges){
    if(deck===route || far<from || near>to || left>route+width+19 || right<route-width-19)continue
    for(const side of [-1,1]){
      const ax=a.x-deckX(route,a.z)-side*width
      const bx=b.x-deckX(route,b.z)-side*width
      if((ax>0)===(bx>0))continue
      const t=ax/(ax-bx)
      const z=a.z+(b.z-a.z)*t
      if(z>=from && z<=to && !(route===160 && drawbridge.rise>.01 && Math.abs(z-102)<6))return false
    }
  }
  return true
}
export function rampEntry(x, z, previousZ, foot = false, inset = 0) {
  return routes.find((n) => {
    const h = deckHeight(z, n)
    return h > 0 && deckHeight(previousZ,n)===0 &&
      Math.abs(deckX(n,z)-x)<deckWidth(n,foot)/2-inset
  })
}
export function deckSurfaces(x,z,edge=0) {
  const decks=[]
  for(const route of routes){
    if(route===160 && drawbridge.rise>.01 && Math.abs(z-102)<6)continue
    const height=deckHeight(z,route)
    if(height>0 && Math.abs(x-deckX(route,z))<deckWidth(route,true)/2-edge)
      decks.push({route,height})
  }
  return decks
}
export function level(o) {
  return (o.supportY || 0) + (o.deck === undefined ? o.bridgeHeight || 0 : deckHeight(o.z, o.deck)) + (o.altitude || 0)
}
export function updateDeck(o, previousZ, inset) {
  if(o.deck===undefined)o.deck=rampEntry(o.x,o.z,previousZ,!o.type,inset)
  else if(!deckSurfaces(o.x,o.z).some(surface=>surface.route===o.deck))o.deck=undefined
}
