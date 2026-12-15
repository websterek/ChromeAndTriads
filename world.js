import { signTexture } from './signPaint.js'
import { gameplayView } from './viewBounds.js'
import { closedRampEdges, surfaceMesh } from './layout.js'
import { StreetPaint, finishType as surface, paintSurface } from './surfacePaint.js'
import { groundPaint, groundTileMetres } from './groundPaint.js'
import { foundation, tier,deckHeights } from './exteriors.js'
import { drawbridge, freightX } from './drawbridge.js'
import { tenants, looks } from './retail.js'
import { floorPlan } from './interiors.js'
import { lines, service } from './rail.js'
import { equipment, curbPair } from './streetObjects.js'
import { buildingView } from './occlusion.js'
import { bargeCount, waterShader } from './water.js'
import { unit, shellUnit, snap } from './render-grid.js'
import { outfits } from './crowd.js'
import { margin, resolution, pavement, curbs } from './roads.js'
import { lotPlan, superstructure } from './urban.js'
import { clubs, makeSigns } from './festival.js'
import {
  limit,
  feederRoads,
  ring,
  coast,
  dry,
  sea,
  relayPoint,
  highwayField,
  regions,
  regionAt,
  roadDistance,
} from './frontier.js'
import { bend, canal, canalAccess, solid, clear, inCanal, level } from './layout.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// Keep the entire skyline in front of the orthographic near plane, even
// at the bottom of the widest view. Fog uses the original eye distance.
export const skylinePadding = 64
export const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-16, 16, 10, -10, 0.15, 180 + skylinePadding)
scene.background = new T.Color(0x1b2b36)
scene.fog = new T.Fog(0x20323d, 51, 98)
const buildings = buildingView(scene)
export const {foreground,renderCover} = buildings
let seed = 913
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export const pick = (a) => a[Math.floor(rand() * a.length)]
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const vacant = []
export const blocks = [],
  lights = [],
  bots = [],
  cars = [],
  places = []
export const roles = ['Courier', 'Medic', 'Engineer', 'Scout', 'Officer']
export const venues = ['Ramen', 'Clinic', 'Metro', 'Circuit', 'Precinct', 'Arcade', 'Karaoke', 'Market']
const cyan = '#55dcd9',
  pink = '#fa5161',
  gold = '#ffac50',
  violet = '#8396b8',
  blue = '#508fb2'
const ink = '#0b1124',
  steel = '#344160',
  dark = '#161e36'
const mat = new StreetPaint({ vertexColors: true })
let parts = []
function add(g, c, x, y, z, r = 0, pattern = surface.plain) {
  paintSurface(g,pattern)
  g.rotateY(r)
  g.translate(x, y, z)
  let col = new T.Color(c),
    n = g.attributes.normal,
    a = []
  for (let i = 0; i < n.count; i++) {
    let f = 0.74 + 0.26 * n.getY(i) + 0.15 * n.getZ(i) - 0.12 * n.getX(i)
    a.push(col.r * f, col.g * f, col.b * f)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(a, 3))
  parts.push(g)
}
function box(x, y, z, w, h, d, c, r = 0, pattern) {
  const area=Math.max(w*h,h*d,w*d)
  pattern ??= area>18 ? surface.slab : area>1.3 ? surface.plate : surface.plain
  add(new T.BoxGeometry(w, h, d), c, x, y, z, r, pattern)
}
function finish(parent = scene) {
  const mesh = new T.Mesh(mergeGeometries(parts), mat)
  parts = []
  parent.add(mesh)
  return mesh
}
function texture(w, h, draw) {
  let canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  let tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.NearestFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  return tex
}
const halo = texture(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [r, v] of [
    [0, 1],
    [0.12, 0.6],
    [0.34, 0.23],
    [0.65, 0.06],
    [1, 0],
  ])
    g.addColorStop(r, 'rgba(255,255,255,' + v + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
const mats = new Map()
function glow(parent, x, y, z, w, h, color, opacity = 0.55) {
  let key = color + opacity
  if (!mats.has(key))
    mats.set(
      key,
      new T.SpriteMaterial({
        map: halo,
        color,
        opacity,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    )
  let s = new T.Sprite(mats.get(key))
  s.scale.set(w, h, 1)
  s.position.set(x, y, z)
  parent.add(s)
  return s
}
const shadow = new T.MeshBasicMaterial({
  map: halo,
  color: 0,
  transparent: true,
  depthWrite: false,
  opacity: 1,
})
function shade(g, w, h) {
  let m = new T.Mesh(new T.PlaneGeometry(w, h), shadow)
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.045
  g.add(m)
  return m
}
const textures = new Map()
const doorLeaf = new T.BoxGeometry(.94,2.96,.14)
const doorFinishes=[0x38536b,0x44647a].map(color=>new T.MeshBasicMaterial({color}))
export function slidingEntrance(parent,x,y,z,yaw=0) {
  const frame=new T.Group()
  frame.position.set(x,y,z)
  frame.rotation.y=yaw
  for(const finish of doorFinishes){
    const leaf=new T.Mesh(doorLeaf,finish)
    leaf.position.y=1.48
    frame.add(leaf)
  }
  parent.add(frame)
  openEntrance(frame,0)
  return frame
}
export function openEntrance(frame,amount) {
  frame.children[0].position.x=-.48-.87*amount
  frame.children[1].position.x=.48+.87*amount
}
function panel(g, x, y, z, w, h, color, label, r = 0, type = 'sign') {
  const aspect = Math.round(w / h * 100) / 100
  const key = JSON.stringify([color,label,type,aspect])
  if (!textures.has(key)) {
    const background = type === 'paint' ? '#101b26' : ink
    const map = signTexture(label,aspect,color,background)
    textures.set(key, new T.MeshBasicMaterial({ map, polygonOffset:true, polygonOffsetUnits:-2 }))
  }
  let m = new T.Mesh(new T.PlaneGeometry(w, h), textures.get(key))
  m.rotation.y = r
  m.position.set(x, y, z)
  g.add(m)
  return m
}
function building(x, z, id, sx = 1, sz = 1, kind = 0, turn = 0) {
  solid(x, z, 19.5 * sx, 19.5 * sz, 0, turn)
  let g = new T.Group()
  scene.add(g)
  g.position.set(x, 0, z)
  let name = venues[id],
    color = [pink, cyan, blue, violet, cyan, gold, pink, '#21fac1'][id]
  const plan = lotPlan(x, z)
  const height = plan.height
  // Districts share a footprint, so doorways, elevators and climb routes stay aligned.
  const quay=x < -95 || z > 170
  const arcade=!quay && x > 82 && z > -65
  const oldTown=!quay && z < -90 && x < 82
  const exchange=x>=82 && z<=-65
  const body = oldTown ? '#533f39' : exchange ? '#254451' : plan.pigment
  const shop = plan.form === 'shed' || plan.form === 'gate'
  const rib = plan.form === 'silo' || plan.form === 'twin'
  g.scale.set(sx, 1, sz)
  g.rotation.y = turn
  const block = { x, z, turn, g, height, sx, sz, kind, form: plan.form }
  blocks.push(block)
  foundation(g,19.5*sx,19.5*sz,6.23,block)
  buildings.register(g, 10 * sx, 10 * sz, height + 10, block)
  // The footprint stays solid and marks the actual collision boundary.
  box(0, 0.1, 0, 19.5, 0.2, 19.5, ink)
  for (const sign of [-1, 1]) {
    box(0, 0.22, sign * 9.6, 19.3, 0.04, 0.12, steel)
    box(sign * 9.6, 0.22, 0, 0.12, 0.04, 19.3, steel)
    box(0, 0.23, sign * 9.6, 2.4, 0.06, 0.18, color)
  }
  const footprint = finish()
  footprint.position.copy(g.position)
  footprint.scale.copy(g.scale)
  footprint.rotation.copy(g.rotation)
  const zone = (x > 80 ? 2 : x < -80 ? 0 : 1) + (z > 80 ? 6 : z < -80 ? 0 : 3)
  const tint = [
    '#568888','#a77a57','#778381',
    '#8d6653','#40969e','#a34e43',
    '#418582','#b59068','#8b4942',
  ][zone]
  // South-facing service catwalks give climbers a surface even where the tower steps back.
  if (sx >= 0.7) {
    const top = Math.min(height + 5, 15)
    for (let i = 0; i < 5; i++) {
      box(i * 4 - 8, (top + 6) / 2, 9.52, 0.23, top - 5.8, 0.22, steel)
      box(i * 4 - 8, top, 9.55, 0.24, 0.29, 0.26, tint)
    }
    for (let y = 6.6; y <= top; y += 2.4) {
      box(0, y, 9.3, 16.3, 0.16, 0.79, ink)
      for (let i = 0; i < 8; i++) box(i * 2 - 7, y, 9.71, 1.3, 0.11, 0.08, i % 4 ? steel : tint)
    }
  }
  if (parts.length) finish(g)
  // Fit the generated storeys below the six fixed lift decks. The visual
  // mesh and climbable surfaces must agree, including at the roof hatch.
  const sections=[]
  const tower=superstructure(plan,{box,add,finish},g,tint,(...s)=>sections.push(s))
  const deck=deckHeights[blocks.length-1]
  const base=tower.position.y
  if(deck){
    // Fans, antennae and trim can extend above the climbable roof.
    tower.geometry.computeBoundingBox()
    tower.scale.y=(deck-base-.56)/Math.max(tower.geometry.boundingBox.max.y,...sections.map(s=>s[5]))
  }
  for(const [u,v,w,d,low,high,round] of sections)
    tier(block,u,v,w,d,base+low*tower.scale.y,base+high*tower.scale.y,round)
  if(deck) tier(block,0,0,16,16,deck-.56,deck)
  block.shadowTop=deck ?? (base+Math.max(...sections.map(s=>s[5])))
  box(0, 2.6, 0, 19, 5.2, 19, body,0,oldTown?surface.brick:quay?surface.ribbed:surface.slab)
  box(0, 5.5, 0, 19.7, 0.8, 19.7, ink)
  box(0, 5.96, 0, 19.8, 0.12, 19.8, plan.lamp)
  box(0, 6.04, 0, 19.29, 0.1, 19.29, dark)
  for (const s of [-1, 1])
    for (let n = 0; n < 9; n++) {
      box(s * 8.95, 6.15, 1.92 * n - 7.68, 0.78, 0.26, 1.67, n % 3 ? steel : body)
      box(1.92 * n - 7.68, 6.14, 8.94 * s, 1.65, 0.17, 0.62, n % 2 ? steel : ink)
    }
  finish(g)
  for (let j = 0; j < 4; j++) {
    let a = (Math.PI * j) / 2,
      dx = Math.sin(a + turn),
      dz = Math.cos(a + turn)
    let side = new T.Group()
    side.rotation.y = a
    g.add(side)
    let accent = j % 2 ? pick([pink, violet, cyan, gold]) : color
    if (x === -20 && z === 20 && j === 1) accent = cyan
    if ((j === 1 || j === 3) && !shop && !rib) {
      box(5.5, 6.7, 10.87, 1.54, 5.6, 1.23, ink)
      const signColor = accent === pink ? cyan : pink
      panel(side, 5.5, 6.7, 11.51, 1.49, 5.55, signColor, ['深夜営業', '電脳街', '無限夢'][id % 3])
      glow(side, 5.5, 6.8, 11.8, 5, 8, signColor)
    }
    for (let u of [-9, -5, 5, 9]) {
      if(oldTown){
        box(u,2.6,9.68,.64,5.2,.72,'#38292a')
        box(u,3.15,10.22,.55,1.05,.55,plan.lamp)
      }else if(quay){
        box(u,2.6,9.66,.72,5.2,.74,steel)
        box(u,1.1,10.06,.83,1.75,.24,'#c38b46')
      }else{
        box(u,2.6,9.56,exchange ? .92:.5,5.2,.6,steel)
        box(u,2.3,9.89,arcade ? .3:.1,3.8,.12,accent)
      }
      if (rib) {
        box(u, 3.54, 10, 0.57, 6.65, 0.53, ink)
        for (let n = 0; n < 4; n++) box(u, 1.5 + n * 1.35, 10, 0.64, 0.19, 0.64, plan.lamp)
      }
    }

    const panes = []
    for (let u = -8; u <= 8; u += 2) {
      // Keep a dark recess behind the removable glass and shutter slats.
      box(u, 2, 9.515, 1.9, 3, 0.02, ink)
      const start = parts.length
      if (shop) {
        for (let k = 0; k < 4; k++)
          box(u - 0.75 + k * 0.5, 3.41, 10.38, 0.49, 0.39, 1.97, k % 2 ? plan.lamp : body)
        box(u, 2.78, 10.92, 0.68, 0.86, 0.61, gold)
      }
      box(u, 2, 9.55, 1.9, 3, 0.1, shop ? gold : accent)
      box(u, 2.05, 9.63, 1.88, 2.37, 0.1, '#182447',0,surface.glass)
      for (let v = 0; v < 4; v++) {
        if(quay) box(u,1.2+v*.49,9.71,1.85,.41,.13,v===2?body:steel)
        else if(exchange) box(u-.75+v*.5,2.08,9.71,.075,2.42,.16,steel)
        else if(oldTown) box(u-.75+v*.5,2.08,9.71,.13,2.42,.12,'#76513e')
        else if(arcade) box(u,3.95+v*.28,10.14,1.96,.21,1.18,v===0?plan.lamp:body)
        else box(u,1.2+v*.49,9.71,1.85,.055,.09,steel)
      }
      if (u) panes.push({ u, start, end: parts.length })
    }
    const awning = oldTown?2.45:arcade?2.1:exchange ? .9:1.35
    const awningWidth=j%2 ? 19.8-awning-.04 : 19.7
    box(0,3.67,9.9,awningWidth,oldTown ? .48:.3,awning,oldTown?'#425454':ink)
    box(0,3.77,9.91+awning/2,awningWidth-.14,arcade ? .21:.08,.04,oldTown?plan.lamp:accent)
    box(0, 5.8, 9.9, 19.7, 0.1, 0.1, accent)
    box(0, 1.65, 9.8, 2.5, 3.3, 0.28, ink)
    box(0, 1.6, 9.96, 2.2, 3.2, 0.08, accent)
    box(0, 1.6, 10.02, 2, 3.1, 0.07, dark)
    if(!(j%2)){
      for(const s of [-1,1])box(s*1.12,1.52,10.22,.13,2.95,.09,accent)
      for(let step=0;step<3;step++)box(0,.045,10.52+step*.34,1.65-step*.41,.025,.13,accent)
    }
    const marquee = panel(
      side,
      0,
      4.55,
      10,
      8,
      1.43,
      accent,
      j % 2
        ? pick(['KAIRO', 'HYPER', 'NOVA', 'NIGHT  //  24', 'SYNTH'])
        : [
            '一 蘭  RAMEN',
            '✚ MEDICA',
            'M  METRO',
            'CIRCUIT',
            'GCPD  //  09',
            'ARCADE',
            'KARAOKE',
            '夜市  MART',
          ][id],
    )
    if (!shop && plan.random() > 0.43) {
      box(-7, 8.35, 10.45, 1.85, 7, 1.2, ink)
      panel(
        side,
        -7,
        8.35,
        11.08,
        1.82,
        6.98,
        accent,
        pick(['電脳都市', '不夜城', '東京物語', '新世界', '極楽街', '未来電気']),
      )
      glow(side, -7, 8, 11.6, 4, 10, accent, 0.31)
    }
    for (let u of [6, 7, 8]) {
      box(u, 4.52, 10, 0.83, 0.79, 0.43, steel)
      box(u, 4.52, 10.24, 0.65, 0.61, 0.08, ink)
    }
    glow(side, 0, 4.4, 11, 12, 5, accent, 0.27)
    // Preserve batching. Each pane owns a contiguous range in the merged index buffer.
    const offsets = [0]
    for (const part of parts) offsets.push(offsets.at(-1) + part.index.count)
    const facade = finish(side)
    const entrance=slidingEntrance(side,0,.1,10.17)
    for (const pane of panes) {
      pane.start = offsets[pane.start]
      pane.end = offsets[pane.end]
    }
    lights.push({
      panes, facade, shop, scale: j % 2 ? sz : sx,
      x: x + dx * 10 * (j % 2 ? sx : sz),
      z: z + dz * 10 * (j % 2 ? sx : sz),
      dx,
      dz,
      color: new T.Color(accent),
      block,
    })
    if (j % 2) vacant.push({ block, side, marquee, dx, dz, entrance,
      x: x + dx * (10 * sx + 1.65), z: z + dz * (10 * sx + 1.65) })
    if (!(j % 2) && Math.abs(x) < 237)
      places.push({
        x: x + dx * (10 * sz + 1.65),
        z: z + dz * (10 * sz + 1.65),
        name,
        id,
        block,
        entrance,
        front: j === 0,
      })
  }
}
// Story addresses retain their entrances. Other parcels face their own curb.
for (const [x, z, id] of [
  [-21.76, -20, 0],
  [18.24, -20, 2],
  [-18.24, 20, 4],
  [-45.4653, 60, 4],
  [45.4653, -60, 3],
  [133.96, 140, 6],
]) {
  building(x, z, id, 1, 1)
}
const squares = [{ x: 22, z: 20, kind: 4 }]
function fits(x, z, w, d, a) {
  const radius = Math.hypot(w, d)
  if (Math.max(Math.abs(x), Math.abs(z)) > 218 || !clear(x, z, radius + 2) || !dry(x, z, radius + 1))
    return false
  if (Math.abs(z - 100) < radius + 14 || Math.hypot(x, z) < radius + 15) return false
  if (places.some((p) => Math.hypot(p.x - x, p.z - z) < radius + 1.5)) return false
  if (Math.abs(z + 83.5) < radius + 2 || Math.abs(z - 76.5) < radius + 2) return false
  if (squares.some((p) => Math.hypot(p.x - x, p.z - z) < radius + 14)) return false
  for (const [u, v, r] of [
    [10, 25, 11],
    [106, 33, 8],
    [110, -48, 23],
    [-148, 72, 6],
    [-61, 78, 20],
    [14, 31, 5],
    [0, -200, 20],
  ]) {
    if (Math.hypot(x - u, z - v) < radius + r) return false
  }
  const c = Math.cos(a),
    s = Math.sin(a)
  for (let i = -w; i <= w + 0.01; i += w / 5)
    for (let j = -d; j <= d + 0.01; j += d / 5) {
      const u = x + c * i + s * j,
        v = z - s * i + c * j
      if (margin(u, v) < 2.15 || (v < -16 && v > -90 && Math.abs(u - bend(v) - 8) < 2)) return false
    }
  return true
}
const parcels = Array.from(curbs(7))
const rollLot = lotPlan(15, 12).random
for (let n = parcels.length - 1; n > 0; n--) {
  const j = Math.floor(rollLot() * (n + 1))
  ;[parcels[n], parcels[j]] = [parcels[j], parcels[n]]
}
for (const { x: u, z: v, angle, side } of parcels) {
  const x = u + side * 13 * Math.cos(angle),
    z = v - side * 13 * Math.sin(angle)
  if (fits(x, z, 9, 9, 0)) squares.push({ x, z, kind: squares.length < 17 ? 4 : 7 })
  if (squares.length === 25) break
}
for (const size of [10, 7, 5])
  for (const { x: u, z: v, angle, side, r } of parcels) {
    const w = size * (0.66 + 0.43 * rollLot()),
      d = size * (0.71 + 0.36 * rollLot())
    const turn = angle - (side * Math.PI) / 2
    const x = u - (d + 2) * Math.sin(turn),
      z = v - (d + 2) * Math.cos(turn)
    if (!fits(x, z, w, d, turn)) continue
    if (
      ![-1, 1].every((s) =>
        clear(x + s * (d + 1.9) * Math.sin(turn), z + s * (d + 1.9) * Math.cos(turn), 0.85),
      )
    )
      continue
    building(x, z, Math.floor(rollLot() * 8), w / 9.75, d / 9.75, r >= 6 ? 3 : 1, turn)
  }
const streetMap = new T.DataTexture(pavement, resolution, resolution)
streetMap.needsUpdate = true
const highway = highwayField()
const paths = new T.DataTexture(highway.data, highway.size, highway.size, T.RGFormat)
const waterMask = new T.DataTexture(coast, limit*2, limit*2)
for (const map of [paths, waterMask]) {
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
}
const road = new T.ShaderMaterial({
  uniforms: {
    streetMap: { value: streetMap },
    shorelineMap: { value: waterMask },
    paths: { value: paths },
    groundPaint: { value: groundPaint() },
    rampEdges: { value: closedRampEdges.map(({route,width,from,to})=>new T.Vector4(route,width,from,to)) },
    freightRaised: { value: 0 },
    clock: { value: 0 },
    weatherHaze: { value: 0 },
    snowCover: { value: 0 },
    wake: { value: Array.from({ length: bargeCount }, () => new T.Vector4(0, 0, 0, 0)) },
    viewRay: { value: new T.Vector3() },
    bazaar: { value: new T.Vector4() },
    beamFade: {value:new Float32Array(12)},
    beams: { value: Array.from({ length: 12 }, () => new T.Vector4()) },
    lamps: { value: Array.from({ length: 16 }, () => new T.Vector4()) },
    hues: { value: Array.from({ length: 16 }, () => new T.Color()) },
  },
  vertexShader: `varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: `varying vec3 p;
 uniform sampler2D paths,shorelineMap,streetMap,groundPaint;
 uniform float clock,weatherHaze,snowCover,freightRaised;
 uniform vec4 rampEdges[${closedRampEdges.length}];
 uniform vec4 bazaar;
 uniform vec3 viewRay;
 uniform vec4 lamps[16],beams[12];
 uniform float beamFade[12];
 uniform vec3 hues[16];
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 ${waterShader}
 // Decode the four nearby road samples in metres. Dash phase is periodic:
 // the midpoint of 3.9 m and 0.1 m is 0 m, not 2 m.
 vec4 street(vec2 pos,out float approach){
   approach=0.;
   vec2 dims=vec2(textureSize(streetMap,0));
   vec2 grid=clamp((pos/512.+.5)*dims-.5,vec2(0.),dims-1.001);
   ivec2 ij=ivec2(grid);
   vec2 t=fract(grid);
   vec4 a=texelFetch(streetMap,ij,0)*255.;
   vec4 b=texelFetch(streetMap,ij+ivec2(1,0),0)*255.;
   vec4 c=texelFetch(streetMap,ij+ivec2(0,1),0)*255.;
   vec4 d=texelFetch(streetMap,ij+ivec2(1,1),0)*255.;
   vec4 weights=vec4((1.-t.x)*(1.-t.y),t.x*(1.-t.y),(1.-t.x)*t.y,t.x*t.y);
   vec4 width=vec4(a.g,b.g,c.g,d.g);
   vec4 markings=mod(width,8.);
   width-=markings;
   vec4 axis=vec4(a.r,b.r,c.r,d.r);
   vec4 phase=vec4(a.b,b.b,c.b,d.b);
   vec4 crossDist=vec4(a.a,b.a,c.a,d.a);
   // Don't invent intermediate lane counts at a junction or outside the field.
   vec4 ref=t.y<.5?(t.x<.5?a:b):(t.x<.5?c:d);
   if(ref.r>254.)return vec4(20.,0.,0.,16.);
   ref.g-=mod(ref.g,8.);
   vec4 same=1.-step(.5,abs(width-ref.g));
   vec4 w=weights*same;
   w/=dot(w,vec4(1.));
   approach=dot(markings,w);
   phase-=256.*floor((phase-ref.b+128.)/256.);
   // Blend signed curb distances across different-width roads, while
   // retaining the selected road's own dash phase and lane count.
   float curb=dot(axis-width,weights);
   if(any(greaterThan(axis,vec4(254.))))curb=dot(axis-width,w);
   return vec4((curb+ref.g)/16.,ref.g/16.,mod(dot(phase,w)/64.,4.),dot(crossDist,weights)/16.-4.);
 }
 void main(){
 vec2 uv=p.xz;
 vec2 footprintX=dFdx(uv),footprintY=dFdy(uv);
 float footprint=max(length(footprintX),length(footprintY));
 vec2 waterUV=(floor(uv/${unit})+.5)*${unit};
 vec4 shoreCell=texture2D(shorelineMap,waterUV/${limit*2}.+.5);
 float river=abs(waterUV.y-100.-3.2*sin(waterUV.x*.044));
 float approach;
 vec4 field=street(uv,approach);
 float a=field.r,r=field.g,b=field.b,edge=a-r;
 // Round only the inside corners of the pavement. Keep the centre lines
 // on their original axes and the road network unchanged for traffic.
 float junction=field.a;
 // Ease the paved shoulders of the expressway into the junction.
 edge-=.48*step(7.99,r)*smoothstep(.75,3.8,junction);
 float corner=max(0.,1.-abs(junction-edge)/2.8);
 edge-=.7*corner*corner;
 bool bridge=edge<=1.65;
 bool drawSpan=abs(uv.y-102.)<6. && abs(uv.x-160.-14.*sin(uv.y*.023)+5.*sin(uv.y*.055))<6.;
 bool channel=abs(uv.x)<240.&&river<9.5&&(!bridge||drawSpan);
 bool sea=shoreCell.r>.5||max(abs(uv.x),abs(uv.y))>=${limit-1}.;
 if(sea||channel){
   // The estuary overlaps the canal. Foam belongs only on dry banks.
   float bank=shoreCell.b;
   if(channel){
     float side=sign(waterUV.y-100.-3.2*sin(waterUV.x*.044));
     float beyond=texture2D(shorelineMap,(waterUV+vec2(0.,side*(10.-river)))/${limit*2}.+.5).r;
     bank=drawSpan?0.:max(beyond>.5 ? 0. : river-8.5,2.65-edge);
   }
   vec3 water=pixelWater(waterUV,bank,channel,footprint);
   if(channel){
     float shelf=smoothstep(6.6,9.5,river);
     water=mix(water,vec3(.039,.16,.17),shelf*.45);
   }
   gl_FragColor=vec4(water,1.);
   #include <colorspace_fragment>
   return;
 }
 vec2 paint=(texture2D(paths,uv/${limit*2}.+.5).rg*255.-128.)/64.;
 float feather=clamp(.2*footprint,.012,.085);
 // Keep thin paint readable on the logical pixel grid at street level.
 // Cap widening so the overview still preserves gaps between markings.
 float paintWidth=clamp(footprint*.42,.12,.27);
 float feeder=-paint.x-.5;
 float cityPaint=smoothstep(0.,1.45,feeder);
 float shoulder=max(0.,1.-abs(feeder-edge)/1.5);
 float joined=min(feeder,edge)-.375*shoulder*shoulder;
 float highwayPaint=smoothstep(.1,2.4,edge);
 float wet=(noise(uv*.62)+noise(uv*.25))*.5;
 vec4 material=textureGrad(groundPaint,uv/${groundTileMetres}.,footprintX/${groundTileMetres}.,footprintY/${groundTileMetres}.);
 float fineDetail=1.-smoothstep(.16,.42,footprint);
 float patchDetail=1.-smoothstep(.30,.85,footprint);
 float repairTone=(material.g-.5)*patchDetail;
 vec3 asphalt=vec3(.015,.021,.029)*(1.+(material.r-.5)*fineDetail*.8+repairTone*1.65);
 vec3 col=asphalt;
 float clearLane=smoothstep(.55,1.15,junction);
 float curbDetail=smoothstep(.15,1.8,junction-edge);
 if(edge>0.){
 vec2 slab=waterUV/vec2(1.7,1.3);
 slab.x+=.5*mod(floor(slab.y),2.);
 vec2 seam=abs(fract(slab+.5)-.5);
 float grout=1.-smoothstep(.018,.035+min(footprint*.25,.10),min(seam.x,seam.y));
 col=vec3(.045,.064,.076)*(.74+.44*hash(floor(slab))+.35*(material.a-.5));
 col*=1.-grout*patchDetail*.48;
 col*=1.+(material.r-.5)*fineDetail*.45;
 if(edge<.31)col=mix(vec3(.15,.16,.19),b<2.?vec3(.36,.3,.22):vec3(.026,.036,.065),curbDetail);
 if(edge>.44&&edge<.69)col=mix(vec3(.025,.19,.24),vec3(.03),curbDetail*step(.85,mod(b,1.)));
 }else{
 vec3 surface=asphalt;
 // Surface details stay on the same pixel grid as the canal.
 vec2 paving=waterUV;
 float blend=smoothstep(.15,3.,junction);
 if(r<2.75){
   vec2 brick=paving/vec2(.64,.32);
   brick.x+=.5*mod(floor(brick.y),2.);
   vec3 clay=vec3(.125,.051,.056)*(.75+.4*hash(floor(brick)));
 if(fract(brick.x)<.125||fract(brick.y)<.25)clay*=mix(.48,1.,smoothstep(.15,.55,footprint));
   surface=mix(asphalt,clay,blend);
 }else if(r<3.5){
   vec2 slab=paving/1.6;
   vec3 tile=vec3(.047,.054,.084)*(.74+.44*hash(floor(slab)));
   if(min(fract(slab.x),fract(slab.y))<.075)tile*=.48;
   surface=mix(asphalt,tile,blend);
 }else if(r<=4.){
   surface=mix(asphalt,vec3(.026,.034,.054)*(1.+repairTone*1.35+(material.r-.5)*fineDetail*.48),blend);
 }else if(r>=7.99){
   surface=mix(asphalt,vec3(.017,.023,.037)*(1.+repairTone*1.35+(material.r-.5)*fineDetail*.72),blend);
   if(edge> -1.55)surface=mix(surface,vec3(.023,.076,.085),blend);
 }
 // Cast access covers sit in the asphalt layer so road paint remains above them.
 vec2 coverCell=floor(uv/12.);
 if(junction>2.&&edge<-.85&&hash(coverCell+9.)>.46){
   vec2 offset=vec2(hash(coverCell+12.),hash(coverCell-17.))*.54-.27;
   vec2 cover=(fract(uv/12.)-.5-offset)*12.;
   float disk=length(cover);
   if(disk<.58){
     vec3 metal=vec3(.045,.058,.063);
     float rim=1.-smoothstep(.025,.075+footprint*.24,abs(disk-.47));
     float slots=step(.49,fract(cover.x*9.))*step(abs(cover.y),.29)*step(disk,.37);
     surface=mix(surface,metal*(.69+.38*rim-.31*slots*fineDetail),patchDetail);
   }
 }
 if(edge<-.21&&edge>-.76&&b<.58&&junction>2.8&&hash(floor(uv/8.)+23.)>.55){
   float grating=step(.5,fract(b*8.));
   surface=mix(surface,vec3(.025,.034,.043)*(.75+grating*.65*fineDetail),patchDetail);
 }
 vec3 lines=surface;
 if(r<3.5){
 if(abs(edge+.48)<max(.15,paintWidth)&&b<1.)lines=vec3(.92,.26,.12);
 }else{
 if(r>=6.&&a<.62)lines=abs(a-.4)<.14?vec3(.96,.41,.035):vec3(.036,.024,.044);
 if(r<6.&&a<max(.15,paintWidth)&&b<2.)lines=vec3(.69,.58,.34);
 if(r>=6.&&abs(a-r*.54)<paintWidth&&b<2.)lines=vec3(.34,.46,.54);
 if(abs(edge+.52)<paintWidth)lines=vec3(.24,.33,.41);
 if(r<=4. && edge> -1.2 && abs(b-2.)<paintWidth)lines=vec3(.26,.39,.45);
 if(r>=7.99 && abs(edge+1.55)<paintWidth)lines=vec3(.95,.55,.09);
 if(r>=7.99 && edge> -1.44 && edge<-.36 && mod(b+edge,2.)<.22)lines=vec3(.12,.37,.36);
 }
 if(abs(edge+.92)<.21&&b<1.)lines=mod(b,.32)<.17?vec3(.002,.003,.008):vec3(.09,.1,.14);
 col=mix(surface,lines,clearLane*(1.-smoothstep(.1,1.,approach)));
 if(approach>1.&&approach<5.&&a<r-.7&&fract(a*.95)<.53)col=vec3(.29,.36,.46);
 if(edge>-.26)col*=.26;
 if(wet<.34)col*=.57;
 }
 // Clear the city curb up to the shared shoulder at a highway entrance.
 col=mix(asphalt,col,mix(cityPaint,1.,smoothstep(0.,.65,joined)));
 // Terminate paint before the low slab. The apron and hazard bars stay at
 // street height, while the ramp above keeps its own uninterrupted lane.
 if(edge<.12 && uv.y>24. && uv.y<190.){
   float bend=14.*sin(uv.y*.023)-5.*sin(uv.y*.055);
   for(int i=0;i<${closedRampEdges.length};i++){
     vec4 ramp=rampEdges[i];
     if(uv.y<ramp.z || uv.y>ramp.w)continue;
     if(ramp.x==160. && freightRaised>.01 && abs(uv.y-102.)<6.)continue;
     float shoulder=abs(uv.x-ramp.x-bend)-ramp.y;
     if(shoulder>2.65)continue;
     float finish=smoothstep(ramp.z,ramp.z+.38,uv.y)*(1.-smoothstep(ramp.w-.38,ramp.w,uv.y));
     float apron=(1.-smoothstep(1.75,2.65,shoulder))*finish;
     vec3 concrete=vec3(.055,.067,.079)*(1.+repairTone*.7+(material.r-.5)*fineDetail*.8);
     col=mix(col,concrete,apron);
     float bars=step(.49,fract((uv.y+shoulder)*1.1));
     if(shoulder>-.07 && shoulder<.72)col=mix(col,mix(vec3(.026,.029,.035),vec3(.68,.4,.11),bars),finish);
     if(abs(shoulder-1.6)<paintWidth)col=mix(col,vec3(.47,.45,.36),finish*.92);
   }
 }
 float radius=length(uv);
 if(radius<13.){
 col=mix(vec3(.016,.022,.042),col,smoothstep(11.,13.,radius));
 if(abs(radius-9.)<paintWidth&&sin(atan(uv.x,uv.y)*21.)>.0)col=vec3(.6,.64,.76);
 if(abs(radius-5.35)<min(.17,paintWidth)||abs(radius-5.75)<min(.12,paintWidth))col=vec3(.83,.41,.026);
 if(radius<5.)col=vec3(.031,.046,.09);
 }
 if(river<10.&&river>9.5&&!bridge)col=vec3(.024,.68,.82);
 col*=.68+wet*.32;
 vec3 eye=p-cameraPosition-viewRay*${skylinePadding.toFixed(1)};
 vec3 ray=reflect(viewRay,vec3(0,1,0));
 ray.xz+=floor((vec2(noise(uv*vec2(.65,2.)),noise(uv*.9))-.5)*4.)*.006;
 // Trace a reflected ray against rectangular storefronts in the nearby blocks.
 vec3 bounce=vec3(0.);

 for(int i=0;i<16;i++){
 vec4 l=lamps[i];vec2 d=l.xy-uv,n=l.zw;
 float angle=dot(ray.xz,n);
 if(angle>=-.001)continue;
 float t=dot(d,n)/angle;
 if(t<0.||t>65.)continue;
 float h=t*ray.y,x=dot(ray.xz*t-d,vec2(n.y,-n.x));
 if(abs(x)>9.7||h>35.)continue;

 float light=.08+.46*exp(-abs(h-4.)*2.)+.45*exp(-abs(h-5.8)*5.);
 light+=.75*(1.-smoothstep(.45,1.35,abs(x+7.)))*step(5.,h)*step(h,12.);
 light+=.12*step(.55,fract(x*.5))*step(.48,fract(h*.46))*step(6.,h);
 float border=(1.-smoothstep(8.,9.7,abs(x)))*(1.-smoothstep(26.,35.,h));
 bounce=max(bounce,hues[i]*1.55*light*exp(-t*.055)*border);
 }
 float extent=max(abs(uv.x),abs(uv.y));

 vec3 wash=mix(vec3(1.28,.86,.73),vec3(.87,1.04,1.15),smoothstep(-88.,-72.,uv.x));
 wash=mix(wash,vec3(1.31,.65,1.32),smoothstep(72.,88.,uv.x));
 wash*=mix(vec3(.83,1.14,1.3),vec3(1.),smoothstep(-88.,-72.,uv.y));
 wash*=mix(vec3(1.),vec3(.86,1.31,.83),smoothstep(72.,88.,uv.y));
 // Moving bands of rain leave concentric rings on the wettest paving.
 if(extent<235.&&wet>.48){
 vec2 cell=floor(uv*1.6);
 float cycle=floor(fract(clock*1.77+hash(cell)*25.)*5.)/5.;
 float radius=length(fract(uv*1.6)-.5);
 float ripple=1.-step(.072,abs(radius-cycle*.44));
 col+=vec3(.11,.29,.45)*ripple*(1.-cycle)*step(.95,hash(cell+floor(clock*1.77)));
 }
 col*=wash;
 if(shoreCell.g<1.||shoreCell.a>.5){
 vec3 track=smoothstep(vec3(-feather),vec3(feather),vec3(paint.x+.5,-paint.x,paint.y));
 float contour=noise(uv*.041)*.6+noise(uv*.16)*.25+noise(uv*.52)*.15;
 float band=mix(contour,floor(contour*16.+.5)/16.,.32);
 float split=smoothstep(-22.,22.,abs(uv.x)-abs(uv.y)+16.*(contour-.5));
 vec3 frost=mix(vec3(.032,.077,.148),vec3(.46,.61,.8),band);
 vec3 marsh=mix(vec3(.008,.015,.045),vec3(.038,.20,.117),band);
 if(contour<.46)marsh=vec3(.012,.065,.09)+vec3(.02,.13,.1)*step(.69,noise(uv*vec2(.5,5.)+clock*.18));
 vec3 sand=mix(vec3(.106,.021,.034),vec3(.58,.186,.059),band);
 sand+=vec3(.038,.013,.008)*step(.62,sin(uv.y*3.+uv.x*.72+contour*19.));
 vec3 salt=mix(vec3(.051,.031,.087),vec3(.19,.132,.264),band);
 vec3 land=mix(uv.y<0.?frost:marsh,uv.x>0.?sand:salt,split);
 // Contours push each transition away from the straight survey boundaries.
 vec2 ridge=uv+vec2(54.,-38.)*(contour-.5);
 float north=1.-smoothstep(-389.,-347.,ridge.y);
 land=mix(land,mix(vec3(.006,.026,.057),vec3(.044,.26,.21),band),
   north*(1.-smoothstep(192.,244.,ridge.x)));
 land=mix(land,mix(vec3(.036,.024,.087),vec3(.205,.092,.225),band),
   smoothstep(239.,295.,ridge.x)*(1.-smoothstep(-362.,-325.,ridge.y)));
 land=mix(land,mix(vec3(.097,.024,.041),vec3(.59,.22,.059),band),
   smoothstep(361.,402.,ridge.x)*smoothstep(-364.,-323.,ridge.y));
 land=mix(land,mix(vec3(.014,.032,.093),vec3(.07,.24,.21),band),smoothstep(357.,402.,ridge.y));
 // At feeder mouths the two pavements share a single unpainted throat.

 float terrainDetail=(material.b-.44)*(.3+.70*fineDetail)+(material.a-.5)*.62;
 land*=1.+terrainDetail*.74;
 vec3 highway=mix(asphalt,vec3(.021,.029,.048)*(1.+repairTone*1.4+(material.r-.5)*fineDetail*.42),highwayPaint);
 highway=mix(highway,vec3(.28,.35,.40),track.g*highwayPaint);
 highway=mix(highway,vec3(.96,.54,.11),track.b*highwayPaint);
 vec3 outskirts=mix(land,highway,track.r);
 float terrain=(1.-shoreCell.g)*smoothstep(.15,2.,edge);
 col=mix(col,outskirts,terrain);
 col=mix(col,highway,(1.-terrain)*track.r*highwayPaint);
 if(extent>${limit-2.2}&&extent<${limit-1}.)col=mod(uv.x+uv.y,2.)<1.?vec3(.76,.19,.014):vec3(.015,.018,.03);
 }
 if(abs(uv.x)<240.&&river>=9.5&&river<14.&&edge>2.9){
   float wetBank=1.-smoothstep(9.55,13.4,river);
   float silt=clamp(material.a*.72+material.b*.28,0.,1.);
   vec3 bankSoil=mix(vec3(.047,.068,.061),vec3(.20,.175,.105),silt);
   col=mix(col,bankSoil,wetBank*.86);
 }
 // Exposed coast cells fade from dark wet sediment into the dry terrain.
 if(extent>218.){
   vec2 coastUV=waterUV/${limit*2}.+.5;
   float n=1.5/${limit*2}.;
   float nearby=max(max(texture2D(shorelineMap,coastUV+vec2(n,0.)).r,texture2D(shorelineMap,coastUV-vec2(n,0.)).r),
                    max(texture2D(shorelineMap,coastUV+vec2(0.,n)).r,texture2D(shorelineMap,coastUV-vec2(0.,n)).r));
   col=mix(col,vec3(.135,.108,.073)*(.75+.25*noise(waterUV*1.4)),nearby*smoothstep(.5,2.6,edge)*.78);
 }
 float lamp=length(vec2(edge,b-2.));
 if(extent<236.)col+=cityPaint*vec3(.014,.093,.15)*exp(-lamp*.74);
 // Pool rainwater beside the curb. Smooth patches keep the reflected
 // sign colours while dry tarmac scatters them into a darker fringe.
 float pool=smoothstep(.52,.74,wet+.12*exp(-abs(edge+.8)));
 col*=1.-pool*.21;
 col+=bounce*(edge>0.?.28:1.)*(.38+wet+pool*.42);
 if(extent<235.&&radius>11.&&abs(edge)<2.){
 vec3 strip=r<3.5?vec3(.98,.18,.04):mix(vec3(.04,.53,.85),vec3(.72,.16,.08),smoothstep(72.,88.,uv.x));
 float sweep=pow(max(0.,cos(b*1.570796-clock*2.7)),6.);
 col+=cityPaint*clearLane*smoothstep(11.,14.,radius)*strip*exp(-abs(edge-.44)*2.1)*(.055+.28*sweep)*(.48+wet);
 }
 for(int j=0;j<12;j++){
 if(beamFade[j]<=0.)continue;
 vec4 car=beams[j];
 vec2 d=uv-car.xy;
 float along=dot(d,car.zw),side=abs(dot(d,vec2(car.w,-car.z)));
 float spread=abs(side-.72);
 if(along>1.8)col+=beamFade[j]*vec3(.17,.52,.78)*exp(-.51*(along-2.)-spread*spread*5./max(.1,along));
 if(along< -1.9)col+=beamFade[j]*vec3(.84,.006,.064)*exp(1.2*(along+2.)-spread*spread*4.);
 }
 if(bazaar.w>0.){
 vec2 v=uv-bazaar.xy;
 vec3 tint=bazaar.z<.5?vec3(1.,.026,.155):bazaar.z<1.5?vec3(.19,.17,1.):bazaar.z<2.5?vec3(.93,.04,.65):vec3(1.,.22,.01);
 vec2 corner=abs(v)-vec2(6.4,6.);
 float lamp=length(vec2(max(0.,abs(v.x)-5.8),abs(v.y)-2.));
 float court=length(v-vec2(0.,4.7));
 col+=tint*(.58*exp(-lamp*.64)+.52*exp(-length(corner)*.77))*(.48+wet)*bazaar.w;
 if(court<4.2&&abs(v.y)>1.8){
 float lines=abs(court-3.98);
 col+=tint*(1.-smoothstep(.02,.09,lines))*step(.15,fract(atan(v.y-4.7,v.x)*6.))*bazaar.w;
 }
 }
 float snow=snowCover*smoothstep(227.,265.,-p.z)*smoothstep(0.,38.,-p.z-abs(p.x));
 col=mix(col,vec3(.44,.55,.62),snow*(.18+.28*noise(floor(uv*1.7))));
 col=mix(col,vec3(.026,.051,.07),smoothstep(53.,98.,length(eye))*.45);
 col=mix(col,vec3(.16,.23,.27),weatherHaze*smoothstep(39.,92.,length(eye))*.68);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
})
const floor = new T.Mesh(new T.PlaneGeometry(2*limit+180, 2*limit+180), road)
floor.rotation.x = -Math.PI / 2
scene.add(floor)
export function cull(p, vista = 0, dt = 0, y = p.altitude || 0, view = camera, subject=p, haze=0, snow=0,door=null) {
  floor.visible = !room.visible
  const density=room.visible?0:haze
  scene.fog.near = skylinePadding + 51 + 22 * vista - density * 28
  scene.fog.far = skylinePadding + 98 + 52 * vista - density * 31
  road.uniforms.weatherHaze.value=density
  road.uniforms.snowCover.value=snow
  road.uniforms.freightRaised.value=drawbridge.rise
  view.getWorldDirection(road.uniforms.viewRay.value)
  let closest = 38
  const pool = road.uniforms.bazaar.value
  pool.w = 0
  for (const market of markets) {
    const d = dist(market, p)
    if (d < closest) {
      closest = d
      pool.set(market.x, market.g.position.z, market.club, Math.min(1, (38 - d) / 10))
    }
  }
  let close = []
  const nearby = cars.filter((c) => dist(c, p) < 48 && (c.altitude||0)<4).sort((a, b) => dist(a, p) - dist(b, p))
  const beamBoundary=Math.min(48,nearby[12]?dist(nearby[12],p):48)
  road.uniforms.beams.value.forEach((v, i) => {
    let c = nearby[i]
    road.uniforms.beamFade.value[i]=c?T.MathUtils.smoothstep(beamBoundary-dist(c,p),0,7)*
      (1-T.MathUtils.smoothstep(c.altitude||0,0,4)):0
    if (c) v.set(c.x, c.z, -Math.sin(c.angle), -Math.cos(c.angle))
    else v.set(0, 0, 0, 0)
  })
  buildings.update(view, road.uniforms.viewRay.value, subject, y, dt, door)
  for (let l of lights) if (dist(l, p) < 49 && (p.x - l.x) * l.dx + (p.z - l.z) * l.dz > -7) close.push(l)
  close.sort((a, b) => dist(a, p) - dist(b, p))
  const signBoundary=Math.min(49,close[16]?dist(close[16],p):49)
  road.uniforms.lamps.value.forEach((v, i) => {
    let l = close[i]
    if (l) {
      v.set(l.x, l.z, l.dx, l.dz)
      const front=(p.x-l.x)*l.dx+(p.z-l.z)*l.dz
      road.uniforms.hues.value[i].copy(l.color).multiplyScalar(
        T.MathUtils.smoothstep(signBoundary-dist(l,p),0,9)*T.MathUtils.smoothstep(front,-7,0))
    } else v.set(0, 0, 0, 0)
  })
}
const lampGreen = new T.MeshBasicMaterial({ color: 0x42ffab })
const lampRed = new T.MeshBasicMaterial({ color: 0xff3546 })
const signalShape = new T.BoxGeometry(0.4, 0.36, 0.15)
export const fixtures = []
// Keep detail placement independent of the order in which the city is generated.
// Install these in the pedestrian grid and the vehicle solver together at startup.
export const streetDetails = []
function detail(g,u,v,w,d,top) {
  const turn=g.rotation.y, c=Math.cos(turn),s=Math.sin(turn)
  streetDetails.push({x:g.position.x+c*u+s*v,z:g.position.z-s*u+c*v,w,d,turn,top,curb:g.userData.curb?g:null})
}
for (const { x, z, side: s, angle } of curbs(38)) {
  if (!clear(x, z, 0.6) || Math.hypot(x, z) < 16) continue
  const g = new T.Group(),
    signals = []
  scene.add(g)
  g.position.set(x, 0, z)
  g.rotation.y = angle
  const pole = { x, z, g, signals, angle, side: s }
  // The short spans carry their own rail lights. Keep the tall lamps at
  // street level on the approaches, clear of the bridge surfaces.
  if(z>88 && z<116 && [...crossings].some(([n,span])=>Math.abs(deckX(n,z)-x)<span.width/2+2)){
    scene.remove(g)
  }else fixtures.push(pole)
  const a = 0,
    b = 0
  box(a, 2.7, b, 0.16, 5.4, 0.16, steel)
  box(a, 0.49, b, 0.4, 0.98, 0.4, ink)
  finish(g)
  box(a - s * 1.25, 5.4, b, 2.65, 0.16, 0.29, steel)
  pole.arm = finish(g)
  // The lens seats under the arm with a visible rim around it.
  box(a - s * 2, 5.3, b, 1.4, 0.1, 0.23, '#ddffff')
  pole.strip = finish(g)
  pole.glow = glow(g, a - s * 2, 5.2, b, 4, 3, cyan)
  box(a, 3.8, b, 0.62, 1.5, 0.58, ink)
  for (let k = 0; k < 3; k++) box(a, 4.23 - k * 0.45, b + s * 0.31, 0.3, 0.28, 0.05, dark)
  const light = new T.Mesh(signalShape, lampRed)
  light.position.set(a, 4.23, b + s * 0.32)
  g.add(light)
  signals.push(light)
  finish(g)
}
export function localProps(p, time, offline, reach=0, view=gameplayView) {
  for (let o of fixtures) {
    const {x,y,z} = o.g.position
    o.g.visible = dist(p, o.g.position) < Math.max(65,reach) || view.contains(x,y+2.7,z,3)
    if (o.g.visible && !o.fall)
      for (const bulb of o.signals) {
        bulb.position.y = offline(o) ? 4.23 : 3.33
        bulb.visible = !offline(o) || Math.sin(time * 7) > 0
        bulb.material = offline(o) ? lampRed : lampGreen
      }
  }
}
// Exposed faces only. Templates share geometry across the whole crowd.
const models = new Map()
export function voxels(size, paint) {
  // Preserve the model's dimensions while lining up all authored boundaries
  // with the same detail grid. Never collapse a thin visor or antenna.
  const pitch = Math.max(unit, size)
  const cells = new Map(),
    key = (x, y, z) => x + 128 * y + 16384 * z
  function fill(x, y, z, w, h, d, c) {
    for (let i = x; i < x + w; i++)
      for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) cells.set(key(i, j, k), [i, j, k, c])
  }
  paint(fill)
  const pos = [],
    rgb = [],
    idx = []
  for (let [x, y, z, c] of cells.values()) {
    let col = new T.Color(c)
    for (let axis = 0; axis < 3; axis++)
      for (let s of [-1, 1]) {
        let n = [0, 0, 0]
        n[axis] = s
        if (cells.has(key(x + n[0], y + n[1], z + n[2]))) continue
        let start = pos.length / 3
        for (let [a, b] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          let p = [x, y, z]
          p[axis] += s > 0 ? 1 : 0
          p[(axis + 1) % 3] += a
          p[(axis + 2) % 3] += b
          pos.push(...p.map((v) => snap(v * pitch)))
          const f = [0.65, 0.62, 0.64][axis] + [0.10, 0.38, 0.12][axis] * s
          rgb.push(col.r * f, col.g * f, col.b * f)
        }
        for (let i of s > 0 ? [0, 1, 2, 2, 3, 0] : [0, 3, 2, 2, 1, 0]) idx.push(start + i)
      }
  }
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(idx)
  paintSurface(geo,size>=.12 ? surface.plate : surface.plain)
  return new T.Mesh(geo, mat)
}
export function openRetail(avoid,fixture) {
  const stores = tenants(vacant, avoid, dist)
  for (const store of stores) {
    const { side, marquee, name, color, brand, dx, dz } = store
    side.remove(marquee)
    marquee.geometry.dispose()
    panel(side, 0, 4.55, 10.05, 9.5, 1.58, color, name.toUpperCase())
    panel(side, 0, 3.04, 10.22, 3.8, 0.85, color, brand.kind.toUpperCase())
    const {x,z,sx,sz}=store.block
    const yaw=Math.atan2(dx,dz)
    // Tenant doors are on the two side faces, so their width follows local Z.
    fixture(x+dx*9.93*sx,z+dz*9.93*sx,2.5*sz,.38*sx,yaw,3.3)
    for (const s of [-1, 1]) {
      const u=s*1.25
      box(u, 1.47, 10.16, 0.22, 2.95, 0.22, color)
      fixture(x+dx*10.16*sx+dz*u*sz,z+dz*10.16*sx-dx*u*sz,.22*sz,.22*sx,yaw,2.95)
    }
    for(let step=0;step<3;step++)box(0,.047,10.52+step*.34,1.65-step*.41,.025,.13,color)
    finish(side)
    const mat = panel(scene, store.x, 0.09, store.z, 3.1, 1.28, color, brand.kind.toUpperCase(), 0, 'paint')
    mat.rotation.set(-Math.PI / 2, Math.atan2(dx, dz), 0, 'YXZ')
  }
  return stores
}

export function dressVale(actor, index, lens = '') {
  const key = 'Boss' + index + lens
  if (!models.has(key)) models.set(key, robotModel('Boss', 0, looks[index], lens))
  const source = models.get(key)
  // Preserve the animated rig and any live attachments when changing clothes.
  function apply(target, part) {
    if (part.geometry) target.geometry = part.geometry
    part.children.forEach((child, i) => apply(target.children[i], child))
  }
  apply(actor.g, source)
  actor.g.userData.look = index
}
export function robotModel(role, v, look, lens = '') {
  const g = new T.Group(),
    cop = role === 'Officer',
    med = role === 'Medic',
    eng = role === 'Engineer',
    boss = role === 'Boss',
    fast = role === 'Courier'
  const outfit = role === 'Resident' ? outfits[v] : null
  if (outfit) g.userData.outfit = v
  const plate = look ? look[1] : outfit ? outfit[0] : boss
    ? '#9a24ef'
    : cop
      ? '#245fff'
      : med
        ? ['#def6ff', '#c6ffe7', '#fff2c7', '#eccbff'][v]
        : eng
          ? ['#ff8b14', '#fe643a', '#ffd638', '#cb8736'][v]
          : fast
            ? ['#ec2362', '#ff6559', '#c52f87', '#ff3050'][v]
            : [violet, '#26caae', '#ff6dac', blue][v]
  const trim = look ? look[2] : outfit ? outfit[1] : boss
    ? cyan
    : cop
      ? '#ff3655'
      : med
        ? '#ff357a'
        : eng
          ? '#fcff5c'
          : fast
            ? '#ffdf55'
            : '#61ffda'
  const size = shellUnit
  const metal = '#637aa1',
    white = '#deffff'
  const shell=(fill)=> (x,y,z,w,h,d,c)=>fill(2*x,2*y,2*z,2*w,2*h,2*d,c)
  // Shell, battery and exposed hydraulic spine
  function torso(f) {
    f(-3, 9, -2, 6, 9, 4, ink)
    f(-4, 9, -2, 8, 2, 4, steel)
    f(-4, 12, -3, 8, 5, 6, plate)
    f(-3, 11, -2, 6, 1, 4, metal)
    for (let s of [-1, 1]) {
      f(s === 1 ? 3 : -4, 12, -3, 1, 4, 6, dark)
      f(s === 1 ? 2 : -3, 16, -3, 1, 1, 6, white)
      f(s === 1 ? 1 : -3, 13, -4, 2, 1, 1, trim)
    }
    f(-2, 17, -2, 4, 2, 4, metal)
    f(-3, 12, 3, 6, 5, 1, ink)
    f(-2, 13, 4, 4, 1, 1, trim)
    if (outfit) {
      // Everyday jackets with a folded collar, pockets or a cross-body strap.
      f(-4, 16, -3, 8, 2, 6, plate)
      f(-3, 15, 3, 6, 2, 1, plate)
      f(-1, 11, -4, 1, 6, 1, steel)
      if (v % 3 === 0) {
        for (let i = 0; i < 7; i++) f(i - 3, 16 - i, -4, 1, 2, 1, dark)
        f(2, 9, -4, 3, 3, 4, '#715148')
      } else if (v % 3 === 1) f(-4, 16, -4, 8, 2, 8, trim)
      else for (const x of [-4, 1]) f(x, 12, -4, 3, 2, 1, plate)
    } else if (boss) {
      if(look){
        f(-4,10,-3,8,2,6,plate)
        f(-4,16,-4,8,2,8,trim)
        f(-1,11,-4,1,5,1,steel)
        for(const x of [-4,1]) f(x,12,-4,3,2,1,plate)
      }
      f(-3, 15, 4, 6, 1, 1, cyan)
      for (let x of [-3, -1, 2]) f(x, 16, 4, 1, 1, 1, cyan)
    } else if (cop) {
      f(-3, 14, 4, 3, 2, 1, pink)
      f(0, 14, 4, 3, 2, 1, cyan)
    } else if (fast) {
      f(-4, 11, 3, 8, 7, 3, gold)
      f(-4, 15, 3, 8, 1, 3, ink)
      f(-1, 11, 6, 2, 7, 1, ink)
    } else if (med) f(-1, 12, 4, 2, 4, 1, pink)
    else for (let y of [12, 14, 16]) f(-2, y, 4, 4, 1, 1, metal)
  }
  const body = outfit ? voxels(size,torso) : voxels(unit, (f) => {
    torso(shell(f))
    for (let i = 0; i < 4; i++) f(-5 + i * 3, 21, -6, 2, 2, 2, i === v ? trim : metal)
    for (const s of [-1, 1]) {
      const x = s > 0 ? 5 : -9
      if (med || eng) {
        f(x, 19, 6, 4, 16, 6, ink)
        f(x, 21, 6, 4, 11, 6, med ? cyan : gold)
        f(x, 25, 6, 4, 2, 6, white)
        f(x + 1, 35, 7, 2, 2, 3, metal)
      } else if (fast || role === 'Scout') {
        for (let i = 0; i < 7; i++) f(s * (6 + i), 25 + i, 7 + i, 2, 4, 3, i % 3 === 0 ? trim : plate)
      }
      f(x, 24, -7, 4, 9, 2, ink)
      for (let j = 0; j < 4; j++) f(x, 25 + 2 * j, -8, 3, 1, 1, j === 3 ? trim : metal)
    }
    if (boss) {
      f(-9, 32, -8, 18, 4, 16, '#b71250')
      f(-10, 34, -8, 20, 2, 16, '#ff4266')
      f(-3, 33, -9, 6, 2, 1, gold)
    }
  })
  g.add(body)
  for (let side of [-1, 1]) {
    let leg = new T.Group(),
      arm = new T.Group()
    leg.position.set(2 * size * side, 9 * size, 0)
    leg.add(
      voxels(size, (f) => {
        f(-1, -5, -1, 2, 5, 2, metal)
        f(-2, -3, -2, 4, 3, 4, dark)
        f(-2, -4, -2, 4, 1, 4, steel)
      }),
    )
    let shin = voxels(size, (f) => {
      f(-2, -4, -2, 4, 3, 4, plate)
      f(-2, -1, -2, 4, 1, 4, steel)
      f(-2, -5, -3, 4, 2, 5, ink)
      f(-1, -3, 2, 2, 1, 1, trim)
    })
    shin.position.y = -4 * size
    leg.add(shin)
    arm.position.set(5.5 * size * side, 16 * size, 0)
    arm.add(
      voxels(size, (f) => {
        f(-1, -5, -1, 2, 5, 2, metal)
        f(-2, -2, -2, 4, 4, 4, plate)
        f(-2, 1, -2, 4, 1, 4, cop ? white : trim)
        f(-1, 0, 2, 2, 1, 1, ink)
      }),
    )
    let hand = voxels(size, (f) => {
      f(-2, -4, -2, 4, 4, 4, eng ? gold : steel)
      f(-2, -2, -2, 4, 1, 4, trim)
      f(-1, -5, -1, 2, 2, 2, ink)
      f(-2, -6, -2, 1, 2, 3, metal)
      f(1, -6, -2, 1, 2, 3, metal)
    })
    hand.position.y = -4 * size
    arm.add(hand)
    g.add(leg, arm)
  }
  function face(f) {
    f(-4, 0, -3, 8, 6, 6, plate)
    f(-3, 6, -3, 6, 1, 6, metal)
    f(-4, 1, -4, 8, 4, 1, ink)
    f(-3, 1, 3, 6, 4, 1, dark)
    for (let x of [-5, 4]) f(x, 2, -1, 1, 3, 3, metal)
    for (let x of [-3, 1]) f(x, 2, -4, 2, 2, 1, trim)
    f(-2, 2, 4, 4, 1, 1, trim)
    if (cop) {
      f(-4, 3, -4, 8, 1, 1, cyan)
      f(-4, 6, -2, 4, 1, 4, pink)
      f(0, 6, -2, 4, 1, 4, cyan)
      f(4, 4, 0, 1, 5, 1, ink)
      f(4, 9, 0, 1, 1, 1, pink)
    } else if (boss) {
      f(-4, 2, -4, 8, 1, 1, lens||cyan)
      f(-3, 6, -3, 6, 1, 6, ink)
      f(-1, 7, -3, 2, 1, 6, cyan)
      f(-1, 8, -2, 2, 1, 4, cyan)
      for (let x of [-4, 3]) f(x, 4, 0, 1, 4, 2, plate)
    } else if (eng) {
      f(-5, 5, -4, 10, 1, 7, gold)
      f(-2, 2, -4, 4, 2, 1, trim)
    } else if (!outfit) {
      f(-4, 5, 0, 1, 4, 1, steel)
      f(-4, 9, 0, 1, 1, 1, trim)
      if (fast) f(3, 5, 0, 1, 5, 1, trim)
      if (med) {
        f(-1, 1, 4, 2, 4, 1, pink)
        f(-2, 2, 4, 4, 2, 1, pink)
      }
    }
  }
  // Author accessories on the finer grid, then extract the exterior once.
  const detail = unit
  if (outfit) {
    const hat = outfit[2]
    const head=voxels(detail, f=>{
      face(shell(f))
      if (hat === 'cap') {
        f(-9, 11, -7, 18, 4, 14, plate)
        f(-8, 10, -12, 16, 2, 6, dark)
        f(-2, 12, -8, 4, 2, 1, trim)
      } else if (hat === 'phones') {
        f(-10, 14, -2, 20, 2, 4, dark)
        for (const x of [-11, 9]) {
          f(x, 6, -2, 2, 9, 4, dark)
          f(x-1, 3, -4, 4, 8, 8, plate)
          f(x-1, 6, -4, 4, 2, 8, trim)
        }
      } else if (hat === 'beanie') {
        f(-9, 10, -7, 18, 3, 14, dark)
        f(-8, 13, -6, 16, 3, 12, plate)
        f(-6, 16, -5, 12, 2, 10, plate)
        f(-2, 18, -2, 4, 3, 4, trim)
      }
    })
    head.position.y = 18 * size
    g.add(head)
    shade(g, 2.7, 2)
    return g
  }
  const head = voxels(detail, (f) => {
    face(shell(f))
    for (const s of [-1, 1]) {
      const x = s > 0 ? 8 : -11
      f(x, 3, -3, 3, 7, 8, ink)
      f(x, 4, -2, 3, 5, 6, plate)
      f(s > 0 ? 11 : -12, 5, -1, 1, 3, 4, trim)
      f(s > 0 ? 2 : -5, 7, -9, 3, 1, 1, white)
      for (let j = 0; j < 3; j++) f(s > 0 ? 4 : -6, 3 + j * 2, 8, 2, 1, 1, metal)
      if ((boss && (!look || look[3]==='crest')) || fast) {
        for (let j = 0; j < 6; j++) {
          f(x + (s > 0 ? 0 : 1), 9 + j, -1 + j, 2, 2, 4, boss ? '#6722cc' : plate)
          f(x + (s > 0 ? 1 : 0), 10 + j, -1 + j, 1, 1, 2, j === 5 ? white : trim)
        }
      }
      if (eng) f(x, 6, -6, 3, 2, 12, ink)
      if (cop) f(x, 11, -7, 3, 2, 10, white)
    }
    if (boss && look && look[3] !== 'crest') {
      const hat=look[3]
      if(hat==='phones'){
        f(-10,14,-3,20,3,6,trim)
        for(const x of [-13,9]){
          f(x,4,-5,4,10,10,plate)
          f(x,8,-5,4,2,10,trim)
        }
      } else if(hat==='hood'){
        f(-11,11,-9,22,6,19,plate)
        f(-8,17,-6,16,2,14,trim)
        for(const x of [-11,8])f(x,2,-8,3,10,18,plate)
      } else {
        f(-10,12,-8,20,5,16,plate)
        f(-10,11,-8,20,2,16,trim)
        if(hat==='cap')f(-9,12,-14,18,2,8,trim)
        else {f(-7,17,-6,14,3,12,plate); f(-3,20,-2,6,4,5,trim)}
      }
    } else if (boss) {
      for (let j = -2; j <= 2; j++) {
        const h = 7 - Math.abs(j) * 2
        f(j * 2, 14, -3, 2, h, 6, look ? plate : '#691eda')
        f(j * 2, 14 + h, -3, 2, 1, 6, j === 0 ? white : cyan)
      }
      f(-7, 1, -9, 14, 2, 3, '#ec275a')
      f(-5, 2, -10, 10, 1, 1, '#ffb757')
    } else if (med) {
      f(-7, 13, -6, 14, 2, 12, white)
      f(-2, 15, -5, 4, 1, 10, pink)
      f(-5, 15, -2, 10, 1, 4, pink)
    } else if (eng) {
      f(-5, 13, -9, 10, 4, 3, ink)
      f(-4, 14, -10, 8, 2, 2, trim)
      for (let i = 0; i < 4; i++) f(-7 + i * 4, 14, -4, 2, 1, 9, trim)
    } else if (cop) {
      f(-9, 9, -12, 18, 2, 5, ink)
      f(-7, 11, -12, 14, 1, 2, blue)
    } else if (fast) {
      for (let i = 0; i < 4; i++) f(-2, 14 + i, -4 + i * 3, 4, 2, 3, trim)
    } else {
      f(-3, 4, -10, 6, 6, 2, metal)
      f(-2, 5, -11, 4, 4, 2, trim)
      f(-1, 6, -12, 2, 2, 1, ink)
      f(6, 9, 0, 1, 10, 1, white)
      f(5, 19, -1, 3, 3, 3, gold)
    }
  })
  if (boss) {
    const sash = voxels(detail, (f) => {
      for (let j = 0; j < 18; j++)
        f(
          -3 + Math.floor(j / 5),
          -Math.floor(j * 0.53),
          j,
          6,
          2,
          1,
          j === 14 ? gold : look ? trim : j < 6 ? '#ff5363' : '#ec2259',
        )
    })
    sash.position.set(-8 * detail, 35 * detail, 8 * detail)
    sash.name = 'scarf'
    g.children[0].add(sash)
  }
  head.position.y = 18 * size
  g.add(head)
  shade(g, 2.7, 2)
  return g
}
// Ambient pedestrians keep their identity and position when their animated rig is released.
// Load beyond the draw radius and unload farther away to avoid churn at the boundary.
export function streamCrowd(p, host, rider, radius=60, view=gameplayView) {
  for (const o of bots) {
    if (!o.ambient || o.motorist) continue
    const d = (p.x - o.x) ** 2 + (p.z - o.z) ** 2
    const y = o.g?.position.y ?? 0
    if (o === host || o === rider || o.journey || d < radius ** 2 ||
        view.contains(o.x, y+1, o.z, o.g ? 7 : 3)) {
      if (!o.g) {
        o.g = models.get(o.model).clone()
        o.g.position.set(o.x, 0, o.z)
        o.g.rotation.y = o.axis === 'x' ? (-Math.sign(o.step) * Math.PI) / 2 : o.step > 0 ? Math.PI : 0
        scene.add(o.g)
      }
    } else if (o.g && d > (radius+18) ** 2) {
      scene.remove(o.g)
      o.g = null
      o.fall = 0
      o.toss = null
      o.blend = 0
    }
  }
}
export function robot(x, z, role, hero = false, ambient = false, variant) {
  const randomVariant = hero ? 0 : Math.floor(rand() * (role === 'Resident' ? outfits.length : 4))
  const v = variant ?? randomVariant,
    key = role + v
  if (!models.has(key)) models.set(key, robotModel(role, v))
  const g = ambient ? null : models.get(key).clone()
  if (g) {
    scene.add(g)
    g.position.set(x, 0, z)
  }
  let o = { x, z, g, role, hero, ambient, model: key, phase: rand() * 7 }
  bots.push(o)
  return o
}
export function stride(o, speed, dt) {
  o.blend = (o.blend || 0) + (Math.min(1, speed / 6) - (o.blend || 0)) * (1 - Math.exp(-dt * 13))
  const b = o.blend
  o.phase += dt * Math.min(speed,10) * 1.95
  o.idlePhase=(o.idlePhase||0)+dt*2.5
  const torso = o.g.children[0],
    head = o.g.children[5]
  if (o.hero) {
    const sash = torso.getObjectByName('scarf')
    sash.rotation.x = 0.22 * Math.sin(o.phase * 1.6) - 0.54 * b
    sash.rotation.y = 0.24 * Math.cos(o.phase)
  }
  head.rotation.y = 0.27 * Math.sin(o.idlePhase * 0.43) * (1 - b)
  head.position.y =
    2 * o.g.children[1].position.y + 0.035 * Math.sin(o.idlePhase) + 0.074 * b * Math.abs(Math.sin(o.phase))
  torso.rotation.set(-0.14 * b, 0.17 * Math.cos(o.phase) * b, 0.055 * b * Math.sin(o.phase))
  torso.position.y = 0.018 * Math.sin(o.phase) + 0.074 * b * Math.abs(Math.sin(o.phase))
  for (let i = 0; i < 2; i++) {
    let leg = o.g.children[i * 2 + 1],
      arm = o.g.children[i * 2 + 2],
      t = o.phase + i * Math.PI
    // The stance leg sweeps at a nearly constant speed as the body moves.
    // Only the opposite leg bends and lifts during recovery.
    leg.rotation.x = Math.asin(Math.sin(t)) * .49 * b
    leg.rotation.z = 0
    leg.children[1].rotation.x = -0.96 * b * Math.max(0, Math.cos(t))
    arm.rotation.x = -Math.sin(t) * 0.72 * b
    arm.rotation.z = (i === 0 ? -1 : 1) * (0.08 + 0.06 * b)
    arm.children[1].rotation.x = 0.16 + 0.96 * b
  }
}
export function walkStride(o,x,z,dt,face=true) {
  const dx=o.x-x, dz=o.z-z
  const speed=dt>0?Math.hypot(dx,dz)/dt:0
  if(face && speed>.12){
    const turn=Math.atan2(-dx,-dz)-o.g.rotation.y
    o.g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*10))
  }
  stride(o,speed>.12?speed:0,dt)
}
const civilianBodies = {
  Sedan: { front:-9, rear:7, roof:14 },
  Hatchback: { front:-11, rear:13, roof:15 },
  Wagon: { front:-9, rear:15, roof:15 },
}
export function vehicle(x, z, type, angle = 0) {
  let g = new T.Group()
  scene.add(g)
  const police = type === 'Patrol',
    taxi = type === 'Taxi'
  let paint =
    ['Talon', 'Swift', 'Atlas'].includes(type)
      ? '#444858'
      : police
        ? '#d9e7ff'
        : taxi
          ? '#ffb400'
          : pick(['#ad4034', '#425e70', '#286467', '#bab9ac', '#444858'])
  const bike = type === 'Motorcycle'
  const skiff = type === 'Canal skiff'
  const civilian = civilianBodies[type]
  const model = bike || skiff || civilian ? type + paint : paint
  if (skiff && !models.has(model)) models.set(model,voxels(.14,f=>{
    for(let i=0;i<5;i++)f(-7+i,1,-10-i,14-i*2,4,30+i,paint)
    f(-7,4,-10,2,4,26,steel)
    f(5,4,-10,2,4,26,steel)
    f(-5,5,10,10,2,6,ink)
    f(-2,7,-4,4,4,4,ink)
    f(-2,10,-4,4,1,1,cyan)
    f(-2,0,15,4,5,3,steel)
  }))
  if (bike && !models.has(model)) models.set(model, voxels(.14, f => {
    for (const z of [-9, 8]) {
      f(-2,1,z-2,4,6,5,ink)
      f(-2,2,z-3,4,4,7,ink)
      f(-2,3,z-1,4,2,3,steel)
    }
    f(-2,5,-11,4,3,21,steel)
    f(-3,6,-5,6,4,8,paint)
    f(-3,9,-7,6,2,7,paint)
    f(-2,8,0,4,2,8,dark)
    f(-2,7,6,4,2,6,paint)
    f(-2,8,12,4,1,1,'#ff1545')
    f(-1,7,-10,2,5,2,steel)
    f(-4,12,-7,8,1,1,ink)
    f(-2,10,-10,4,2,1,'#eeffff')
  }))
  if (!models.has(model))
    models.set(
      model,
      voxels(0.14, (f) => {
        f(-8, 2, -17, 16, 4, 34, ink)
        f(-8, 5, -17, 16, 3, 34, paint)
        f(-8, 6, -17, 16, 1, 34, police ? blue : dark)
        f(-7, 8, -16, 14, 1, 32, police ? ink : paint)
        if (civilian) {
          const {front,rear,roof}=civilian
          f(-7,9,front,14,roof-9,rear-front,'#304b66')
          f(-6,roof,front+2,12,1,rear-front-3,paint)
          for(const side of [-1,1]){
            const x=side<0?-7:6
            f(x,9,front,1,roof-9,2,steel)
            f(x,9,rear-2,1,roof-9,2,paint)
            f(x,9,0,1,roof-9,1,paint)
          }
          if(type==='Wagon'){
            for(const x of [-5,4])f(x,roof+1,2,1,1,10,steel)
          }
          if(type==='Hatchback')f(-4,roof,rear-3,8,1,3,dark)
        } else {
          for (let i = 0; i < 5; i++) {
            const w = 7 - Math.floor(i / 3)
            f(-w, 9 + i, -10 + i, w * 2, 1, 23 - i * 2, '#172648')
            f(-w, 9 + i, 0, w * 2, 1, 1, ink)
            f(-w, 9 + i, -10 + i, w * 2, 1, 1, i % 3 ? '#285181' : '#356593')
            f(-w, 9 + i, 12 - i, w * 2, 1, 1, '#24365c')
          }
          f(-6, 14, -5, 12, 1, 14, paint)
          f(-5, 15, 1, 10, 1, 2, ink)
          f(-4, 15, -5, 8, 1, 5, dark)
          for (const x of [-3, 1]) f(x, 16, -4, 2, 1, 1, taxi ? '#5effd3' : cyan)
          for (let i = 0; i < 3; i++) f(-4, 15, 4 + 2 * i, 8, 1, 1, steel)
        }
        f(-3, 9, -16, 6, 1, 5, steel)
        f(-2, 10, -15, 4, 1, 3, ink)
        f(-1, 11, -14, 2, 1, 1, cyan)
        if (!police && !taxi) {
          f(-7, 9, 13, 14, 2, 2, dark)
          f(-8, 11, 13, 16, 1, 3, paint)
        }
        if (police || taxi) {
          f(-5, 16, 1, 5, 1, 2, taxi ? gold : '#ff0033')
          f(0, 16, 1, 5, 1, 2, taxi ? gold : blue)
        }
        for (let s of [-1, 1]) {
          let x = s === 1 ? 8 : -9
          // Paint existing cells so the livery follows the vehicle without
          // a second surface fighting the body for depth.
          const flank=s===1?7:-8
          if(taxi){
            for(let k=0;k<8;k++){
              const shade=k%2?ink:'#f3d880'
              f(flank,6,-8+k*2,1,1,2,shade)
              f(flank,7,-8+k*2,1,1,2,k%2?'#f3d880':ink)
              f(s===1?5:-6,14,-5+k,1,1,1,shade)
            }
          }else if(police){
            for(let k=0;k<3;k++){
              f(flank,5+k,-3+k,1,1,4,blue)
              f(s===1?4:-6,14,-4+k*2,2,1,1,steel)
            }
          }else{
            f(s===1?4:-5,8,-16,1,1,5,steel)
            f(flank,6,-1,1,1,1,paint)
          }
          f(s === 1 ? 3 : -8, 6, -17, 5, 1, 1, '#eeffff')
          f(s === 1 ? 2 : -8, 6, 16, 6, 1, 1, '#ff1545')
          f(x, 9, -7, 1, 1, 2, paint)
          for (let z of [-11, 11]) {
            f(x, 0, z - 2, 1, 7, 4, ink)
            f(x, 1, z - 3, 1, 5, 6, ink)
            f(x, 2, z - 2, 1, 3, 4, cyan)
            f(x, 3, z - 1, 1, 1, 2, dark)
            f(x === 8 ? 6 : -9, 7, z - 3, 3, 2, 6, steel)
            f(x === 8 ? 7 : -9, 9, z - 2, 2, 1, 4, police ? blue : paint)
          }
        }
      }),
    )
  g.add(models.get(model).clone())
  if (type === 'Hauler' || type === 'Manta' || (type === 'Apex' && Math.abs(x) > 28 && Math.abs(x)<limit)) {
    const cargo = type === 'Hauler' ? 1 : type === 'Manta' ? 2 : Math.abs(Math.floor(z + x)) % 3
    if (cargo === 1) {
      type = 'Hauler'
      box(0, 2.06, 0.65, 2.25, 1.6, 3.22, '#73446b',0,surface.ribbed)
      for (let j = 0; j < 5; j++) box(0, 2.89, -0.58 + j * 0.61, 2.28, 0.09, 0.13, gold)
      box(0, 2.12, 2.31, 1.84, 0.22, 0.07, pink)
      finish(g)
    } else if (cargo === 2) {
      type = 'Manta'
      for (let side of [-1, 1]) {
        box(side * 1.04, 1.49, 1.5, 0.23, 1.32, 1.3, ink)
        box(side * 1.04, 2.17, 1.5, 0.24, 0.14, 1.4, cyan)
      }
      box(0, 2.08, 1.96, 2.65, 0.18, 0.48, violet)
      finish(g)
    }
  }
  const tailLights = [], emergencyLights=[]
  for (let s of bike ? [0] : [-1, 1]) {
    if (police) {
      const light=glow(g,s*.52,2.37,.21,3.7,3,s===1?'#008aff':'#ff0033',.95)
      light.visible=false
      emergencyLights.push(light)
    }
    tailLights.push(glow(g, s * 0.7, 1, bike ? 1.75 : 2.45, 2, 1.35, '#ff003c'))
    glow(g, s * 0.73, 1, bike ? -1.55 : -2.45, 3, 2, cyan)
    if (police) panel(g, s * 1.17, 0.87, 0, 1.64, 0.42, '#ffffff', 'POLICE', (s * Math.PI) / 2)
  }
  if (police || taxi) panel(g, 0, 0.58, 2.4, 1.16, 0.33, '#ffffff', police ? 'POLICE' : 'TAXI')
  const footprint = shade(g, bike ? 2.6 : 5.2, bike ? 5.4 : 8)
  g.rotation.y = angle
  g.position.set(x, 0, z)
  let sensor = new T.Group()
  g.add(sensor)
  box(0, 0.15, 0, 0.13, 0.36, 0.13, steel)
  box(0, 0.36, 0, 0.43, 0.24, 0.31, ink)
  box(0, 0.36, -0.17, 0.23, 0.14, 0.08, cyan)
  box(0, 0.36, 0.17, 0.23, 0.14, 0.08, taxi ? gold : pink)
  finish(sensor)
  sensor.position.set(0, 2.2, 0.92)
  sensor.visible=police
  let o = { x, z, g, type, angle, speed: 0, sensor, tailLights, emergencyLights, footprint, civilian:!!civilian }
  if (bike) {
    o.bike = true
    sensor.visible = false
    o.riderModel = voxels(.14, f => {
      f(-2,10,0,4,4,4,ink)
      f(-2,14,-2,4,4,4,steel)
      f(-2,15,-3,4,1,2,cyan)
      for (const x of [-3,2]) {
        f(x,11,-6,1,2,8,dark)
        f(x,7,1,1,4,3,dark)
      }
    })
    o.riderModel.visible = false
    g.add(o.riderModel)
  }
  cars.push(o)
  return o
}
export const room = new T.Group()
scene.add(room)
room.position.x = 600
room.visible = false
// Display merchandise at the camera's dialogue height, keeping the clerk in view.
function counterDetails(id, tint) {
  // One-sided rear wall for the reverse dialogue shot, invisible from outside.
  function rear(x, y, w, h, c, depth = 0) {
    const face = new T.PlaneGeometry(w, h)
    face.rotateY(Math.PI)
    add(face, c, x, y, 6.99 - depth)
  }
  rear(0, 3.8, 16, 7.6, dark)
  for (let i = -7; i <= 7; i++) {
    rear(i, 3.25, 0.95, 6.5, i % 2 ? ink : steel, 0.02)
    rear(i, 3.8, 0.12, 3, i % 3 ? tint : pink, 0.04)
  }
  for (let i = 0; i < 13; i++) rear(0, i * 0.34 + 0.21, 4.6, 0.32, i % 3 ? steel : dark, 0.05)
  for (const s of [-1, 1]) rear(s * 2.35, 2.2, 0.12, 4.45, gold, 0.06)
  rear(0, 4.57, 5, 0.12, tint, 0.06)
  const shop = id !== 8
  const z = shop ? -3.5 : -3.8,
    h = shop ? 1.31 : 1.41
  const ivory = '#ffedb9'
  for (const s of [-1, 1]) {
    const x = s * 2.15
    box(x, 0.66, z + 0.54, 1.52, 1.1, 0.12, ink)
    for (let i = 0; i < 9; i++) {
      box(x - 0.64 + 0.16 * i, 0.63, z + 0.62, 0.09, 0.75, 0.07, steel)
      box(x - 0.64 + 0.16 * i, 0.5 + 0.18 * Math.sin(i), z + 0.68, 0.09, 0.12, 0.04, i % 3 ? tint : gold)
    }
    if (id === 0) {
      // Red lacquer bowls, noodles, egg, scallion and angled pairs of chopsticks.
      for (let i = 0; i < 4; i++)
        add(
          new T.CylinderGeometry(0.42 - 0.045 * i, 0.39 - 0.045 * i, 0.095, 12),
          i === 1 ? ivory : '#c72843',
          x,
          h + 0.35 - 0.085 * i,
          z,
        )
      add(new T.CylinderGeometry(0.38, 0.38, 0.04, 12), gold, x, h + 0.41, z)
      for (let i = 0; i < 8; i++) {
        box(x - 0.2 + i * 0.05, h + 0.45, z, 0.036, 0.034, 0.42, ivory, i * 0.17)
        box(x + 0.25 * Math.cos(i), h + 0.49, z + 0.24 * Math.sin(i), 0.065, 0.044, 0.085, '#62ed5a')
      }
      for (const dx of [-0.22, -0.13])
        add(new T.BoxGeometry(0.035, 0.87, 0.035).rotateZ(0.33), ivory, x + dx, h + 0.78, z - 0.08)
      box(x + 0.12, h + 0.51, z + 0.12, 0.23, 0.05, 0.22, '#fffada')
      box(x + 0.12, h + 0.55, z + 0.12, 0.13, 0.05, 0.13, gold)
    } else if (id === 8 || id === 2 || id === 5 || id === 4) {
      // Bent-screen diagnostic console.
      box(x, h + 0.1, z, 0.98, 0.2, 0.65, ink)
      box(x, h + 0.46, z - 0.17, 1.13, 0.77, 0.34, steel)
      box(x, h + 0.46, z + 0.02, 1.04, 0.7, 0.07, ink)
      for (let row = 0; row < 5; row++) {
        const len = 0.21 + 0.57 * Math.abs(Math.sin(row * 1.73 + s))
        box(
          x - 0.43 + len / 2,
          h + 0.68 - row * 0.1,
          z + 0.067,
          len,
          0.048,
          0.03,
          row === 0 ? ivory : row === 2 ? pink : tint,
        )
      }
      for (let i = 0; i < 6; i++)
        box(x - 0.39 + i * 0.14, h + 0.23, z + 0.18, 0.11, 0.08, 0.105, i === 5 ? gold : steel)
    } else {
      for (let i = 0; i < 4; i++) {
        const u = x - 0.56 + 0.37 * i
        box(u, h + 0.35, z, 0.29, 0.7, 0.38, ink)
        box(u, h + 0.43, z, 0.24, 0.31, 0.4, i % 2 ? tint : ivory)
        box(u, h + 0.74, z, 0.16, 0.09, 0.22, gold)
        box(u, h + 0.19, z, 0.3, 0.06, 0.41, tint)
      }
    }
    for (let k = 0; k < 6; k++) {
      const x = s * (0.87 + 0.34 * k),
        y = 2.2 + 0.22 * Math.sin(k * 1.4)
      box(x, y, -6.64, 0.26, 0.45, 0.17, steel)
      box(x, y, -6.54, 0.18, 0.17, 0.04, k % 2 ? tint : ivory)
    }
    for (let i = 0; i < 7; i++) {
      const u = s * (3.28 + 0.57 * i),
        y = 4.67 - 0.56 * Math.sin(i * 0.48)
      box(u, y, -6.48, 0.61, 0.09, 0.12, ink)
      if (i % 2) continue
      box(u, y - 0.35, -6.48, 0.26, 0.82, 0.26, ink)
      box(u, y - 0.37, -6.48, 0.34, 0.52, 0.36, i % 4 ? tint : pink)
      box(u, y - 0.37, -6.48, 0.37, 0.11, 0.38, ivory)
    }
  }
}
export function furnish(place) {
  for (let o of room.children) if (o.isMesh) o.geometry.dispose()
  room.clear()
  room.visible = true
  const color = place.color || [pink, cyan, blue, violet, cyan, gold, pink, '#21fac1', cyan][place.id]
  const roof = roofs.find(r => r.entry && r.block === place.block)
  room.userData.plan = floorPlan(place,room,roof,{box,finish,panel,glow},color)
  room.userData.entrance=slidingEntrance(room,0,0,6.35)
  if (place === den) return buildDen()
  counterDetails(place.id, color)
  finish(room)
  panel(room, 0, 3.55, -6.75, 6, 1.5, color, place.name.toUpperCase())
  glow(room, 0, 3.55, -6, 9, 5, color)
  const key = 'clerk' + (place.brand?.kind || place.id)
  if (!models.has(key)) {
    const role = place.brand ? (place.brand.parts ? 'Engineer' : place.brand.styles ? 'Resident' : 'Scout') : roles[[3, 1, 0, 2, 4, 3, 3, 2][place.id]]
    const variant = [2, 1, 1, 0, 1, 1, 0, 1][place.id]
    models.set(key, robotModel(role, variant))
  }
  let clerk = models.get(key).clone()
  clerk.position.set(0, 0, -5)
  clerk.rotation.y = Math.PI
  room.add(clerk)
}
export const props = []
const cargoModels = new Map()
export function streetCargo(x, z, role, angle) {
  const spec = equipment[role]
  const round = role === 'Drum'
  const g = new T.Group()
  if (spec) {
    if (!cargoModels.has(role)) cargoModels.set(role, voxels(.12, spec.paint))
    g.add(cargoModels.get(role).clone())
  } else {
    if (round) {
      add(new T.CylinderGeometry(0.46, 0.46, 1.05, 10), blue, 0, 0.525, 0,0,surface.plate)
      for (let a of [0.12, 0.76, 0.98]) add(new T.CylinderGeometry(0.48, 0.48, 0.08, 10), steel, 0, a, 0)
    } else {
      box(0, 0.54, 0, 1.04, 1.08, 1.04, '#8e4a35',0,surface.timber)
      for (let a of [0.13, 0.91]) box(0, a, 0, 1.09, 0.12, 1.09, gold)
      box(0, 0.57, 0.53, 0.46, 0.32, 0.04, '#eedbb7')
    }
    finish(g)
  }
  scene.add(g)
  shade(g, 2, 2)
  g.position.set(x, 0, z)
  g.rotation.y = spec ? angle : 0
  props.push({ x, z, g, round, machine: true, cargo: true, role, boost: 0, angle: g.rotation.y, spec })
}
let curbIndex = 0
for (const { x: u, z: v, angle, side } of curbs(43)) {
  const pair = curbPair(u, v, curbIndex++)
  for (let k = 0; k < 2; k++) {
    const x = u + (4 + k * 1.35) * Math.sin(angle),
      z = v + (4 + k * 1.35) * Math.cos(angle)
    if (!clear(x, z, 0.85) || margin(x, z) < 1 || Math.hypot(x, z) < 22) continue
    streetCargo(x, z, pair[k], angle - side * Math.PI / 2)
  }
}
// First-night vendors on the east pavement of Foundry Circle.
streetCargo(9.4, 12.5, 'Noodle cart', -Math.PI / 2)
streetCargo(11.5, 12.5, 'Bloom cart', -Math.PI / 2)
streetCargo(9.6, 16, 'Solar tree', 0)
const train = new T.Group()
scene.add(train)
const railCover=[]
function overheadCover(x,z,height,width,depth,featherX,featherZ){
  return (p,y,ray)=>{
    const rise=height-y
    if(rise<=.35 || ray.y>=-.01)return 0
    const sight=Math.max(0,rise-.9)/ray.y
    const edgeX=Math.abs(p.x+ray.x*sight-x)-width
    const edgeZ=Math.abs(p.z+ray.z*sight-z)-depth
    return T.MathUtils.smoothstep(rise,.35,1.45) *
      (1-T.MathUtils.smoothstep(edgeX,0,featherX)) *
      (1-T.MathUtils.smoothstep(edgeZ,0,featherZ))
  }
}
for (const line of lines) {
  const z = line.z+3.5
  const rise=line.height-7
  for (const x of line.supports) {
    streetDetails.push({x,z:z-7.7,w:.65,d:.65,top:6.2+rise})
    box(x, 3.1-rise/2, z - 7.7, 0.65, 6.2+rise, 0.65, steel)
    box(x, 5.8, z - 5, 1.2, 0.65, 6.1, dark)
  }
  finish()
  for(let x=line.start;x<line.end;x+=8){
    const length=Math.min(8,line.end-x), center=x+length/2
    box(center,6.5+rise,line.z,length,.66,3.3,ink)
    box(center,6.56+rise,line.z+1.67,length,.13,.08,line.color)
    railCover.push({g:finish(),coverWeight:overheadCover(center,line.z,line.height-.5,3,1.65,7,2.4)})
  }
}
for (let i = 0; i < 4; i++) {
  const x = i * 10
  const stripe = [pink, gold, violet, cyan][i]
  box(x, 7.27, 0, 9.52, 0.47, 2.7, ink)
  box(x, 8.29, 0, 9.54, 1.76, 2.84, steel)
  box(x, 9.25, 0, 9.46, 0.38, 2.54, '#58709b')
  box(x, 9.5, 0, 9.38, 0.13, 2.22, ink)
  for (let s of [-1, 1]) {
    box(x, 7.74, s * 1.45, 9.54, 0.18, 0.11, stripe)
    box(x, 9.51, s * 1.14, 9.41, 0.12, 0.17, stripe)
    box(x + s * 3.5, 8.42, 0, 1.22, 1.91, 2.92, dark)
    for (let k = 0; k < 2; k++) box(x + s * (3.25 + k * 0.57), 8.56, 0, 0.4, 0.79, 2.96, cyan)
    for (let k = 0; k < 8; k++) box(x + s * (1.9 + k * 0.16), 9.64, 0, 0.11, 0.14, 1.48, steel)
    for (let j = 0; j < 7; j++) {
      box(x + j * 0.8 - 2.4, 8.56, s * 1.45, 0.76, 1.06, 0.08, ink)
      box(x + j * 0.8 - 2.4, 8.54, s * 1.5, 0.61, 0.8, 0.06, (i + j) % 3 ? '#ffc664' : '#fff4c9')
      if ((i + j) % 2) box(x + j * 0.8 - 2.4, 8.35, s * 1.54, 0.35, 0.43, 0.05, dark)
    }
  }
  for (let k = 0; k < 3; k++)
    box(x, 9.63 + k * 0.04, 0, 2.6 - k * 0.45, 0.09, 1.92 - k * 0.45, [steel, ink, stripe][k])
  if (i < 3) box(x + 5, 8, 0, 0.6, 0.87, 1.53, ink)
}
for (let s of [-1, 1]) {
  const x = 15 + s * 19.75
  for (let k = 0; k < 5; k++)
    box(x + s * k * 0.3, 8.15 - 0.06 * k, 0, 0.34, 2.23 - 0.29 * k, 2.79 - k * 0.18, k < 3 ? ink : steel)
  for (let side of [-1, 1]) {
    box(x + 1.53 * s, 7.94, 0.76 * side, 0.11, 0.23, 0.42, s > 0 ? '#ffffcc' : pink)
    glow(train, x + 1.58 * s, 7.94, 0.76 * side, 2, 2, s > 0 ? cyan : pink)
  }
}
finish(train)
const trainCover=[]
export function buildRail() {
  for (const [i, line] of lines.entries()) {
    if (line.train) continue
    line.train = i ? train.clone() : train
    trainCover.push({g:line.train,coverRadius:44})
    line.body = line.train.children.find((o) => o.isMesh)
    if (i) scene.add(line.train)
    const y = line.height
    for (const stop of line.stops) {
      const { x, z, side, name } = stop
      const color = line.color
      box(x, y - 0.32, z, 17, 0.48, 4.6, steel)
      box(x, y - 0.05, z, 16.9, 0.08, 4.5, dark,0,surface.tread)
      box(x, y, z - side * 2.08, 16.8, 0.06, 0.24, color)
      for (const sign of [-1, 1]) {
        box(x + sign * 5, y + 1.35, z + side * 1.72, 0.24, 2.7, 0.24, steel)
        box(x + sign * 5, y + 0.52, z + side, 2.6, 0.24, 0.68, '#54759b')
        for (let j = 0; j < 6; j++)
          box(x + sign * (0.44 + j * 1.32), y + 0.02, z - side * 1.68, 0.7, 0.04, 0.18, gold)
      }
      box(x, y + 2.8, z + side * 1.32, 12, 0.24, 1.48, ink)
      box(x, y + 2.96, z + side * 1.32, 12, 0.08, 0.2, color)
      stop.platform = finish()
      railCover.push({g:stop.platform,coverWeight:overheadCover(x,z,y,8.5,2.4,3.5,3.5)})
      panel(scene, x, y + 2.28, z + side * 1.3, 5.6, 0.96, color, name.toUpperCase())
      // The beacon sits at the pavement entrance, under the lift.
      box(x, 0.04, z, 2.6, 0.08, 2.6, ink)
      for (const sign of [-1, 1]) {
        box(x + sign * 1.2, y / 2, z, 0.2, y, 0.2, steel)
        box(x + sign * 1.2, 1.36, z + 0.13, 0.12, 2.64, 0.08, color)
        box(x, 0.1, z + sign * 1.2, 2.56, 0.04, 0.16, color)
      }
      box(x, 3, z, 2.72, 0.88, 0.4, ink)
      finish()
      panel(scene, x, 3, z + 0.22, 2.6, 0.84, color, 'RAIL')
      box(x, 3.56, z, 2.64, 0.2, 0.4, '#68ff97')
      stop.signal = finish()
      box(0, 0, 0, 2.14, 0.16, 2.14, color,0,surface.tread)
      stop.lift = finish()
      stop.lift.position.set(x, 0.04, z)
    }
  }
}
// Slide the two door panels apart only on the platform side of the train.
function trainDoors(line, side, opening) {
  if (!line.panels) {
    line.panels = [-1, 1].map((sign) => {
      for (const x of [11.5, 18.5]) {
        box(x + sign * 0.31, 8.4, 0, 0.59, 1.81, 0.08, ink)
        box(x + sign * 0.31, 8.6, 0, 0.4, 0.86, 0.1, line.color)
        box(x + sign * 0.31, 7.63, 0, 0.6, 0.16, 0.11, gold)
      }
      return finish(line.train)
    })
    for (const x of [11.5, 18.5]) box(x, 8.4, 0, 1.21, 1.8, 0.06, '#ffe7a4')
    line.entry = finish(line.train)
  }
  line.entry.visible = opening > 0
  line.entry.position.z = side * 1.52
  line.panels.forEach((panel, i) => {
    panel.visible = opening > 0
    panel.position.set((i ? 1 : -1) * opening * 0.68, 0, side * 1.6)
  })
}
export function cityMotion(t, p, reach=0) {
  road.uniforms.clock.value = t
  for (let c of cars)
    if (c.g.visible) {
      if (c.type === 'Patrol') {
        c.sensor.rotation.y = 1.6 * Math.sin(t * 2 + c.x * 0.09)
        const redPhase=Math.sin(t*12)>0
        c.emergencyLights[0].visible=!!(c.priority && !c.taken && redPhase)
        c.emergencyLights[1].visible=!!(c.priority && !c.taken && !redPhase)
      }
    }
  animateFreight(t,p)
  animateCity(t, p, reach)
  animateFrontier(t, p)

  for (const line of lines) {
    if (!line.train) continue
    const { x, stopped, leg, doors } = service(line, t)
    line.train.position.set(x - 15, line.height - 7, line.z)
    // Remove the shell on board to expose the continuous articulated aisle.
    if (line.aboard && !line.aisle) {
      box(15,6.93,0,39.6,.14,2.9,ink)
      for(let i=0;i<4;i++){
        const center=i*10
        box(center,7.01,0,9.52,.04,2.84,steel)
        for(const side of [-1,1]){
          box(center,7.08,side*1.41,9.54,.18,.1,line.color)
          box(center,7.04,side*.73,9.52,.04,.06,gold)
          for(const j of [-3.5,3.5]) box(center+j,7.04,side*1.1,1.26,.04,.54,gold)
          for(let j=-2;j<=2;j++){
            box(center+j,7.24,side*1.12,.84,.42,.54,ink)
            box(center+j,7.48,side*1.12,.84,.1,.54,line.color)
            box(center+j,7.65,side*1.35,.84,.76,.1,steel)
          }
        }
      }
      line.aisle=finish(line.train)
    }
    if(line.aisle)line.aisle.visible=!!line.aboard
    line.body.visible=!line.aboard
    if(line.panels || (stopped && Math.abs(p.x-x)<28 && Math.abs(p.z-line.z)<24)) {
      const remaining=line.driver?doors:(leg.depart-(t+line.offset)%line.period)
      const open=stopped ? Math.min(remaining,(line.driver?2.5:3)-remaining) : 0
      trainDoors(line,leg.from.side,T.MathUtils.smoothstep(open,0,.48))
    }
    for (const stop of line.stops) {
      stop.signal.visible = stopped && leg.from === stop
    }
  }
}
// The first machine, suspended in the induction ring at Foundry Circle.
solid(0, 0, 0, 0, 4.7).walkTop=1.05
const core = new T.Group()
scene.add(core)
for (let [r, y, c] of [
  [4.7, 0.1, ink],
  [4.45, 0.29, cyan],
  [4.3, 0.46, steel],
  [3.75, 0.65, dark],
  [3.4, 0.81, pink],
  [3.15, 0.96, ink],
  [1.5, 1.12, violet],
]) {
  add(new T.CylinderGeometry(r, r, 0.21, 32), c, 0, y, 0)
}
for (let k = 0; k < 32; k++) {
  const a = (k * Math.PI) / 16
  box(Math.sin(a) * 3.95, 0.83, Math.cos(a) * 3.95, 0.56, 0.45, 0.53, k % 4 ? steel : cyan, a)
}
finish()
const head = voxels(0.21, (f) => {
  f(-7, -3, -5, 14, 9, 10, '#7c3ca8')
  f(-6, 6, -4, 12, 1, 9, '#984ded')
  f(-5, 7, -3, 10, 1, 7, violet)
  f(-4, -5, -3, 8, 2, 7, dark)
  f(-6, -2, 5, 12, 6, 1, ink)
  f(-5, -1, 6, 10, 4, 1, dark)
  for (let s of [-1, 1]) {
    const x = s > 0 ? 2 : -4
    f(x, 0, 7, 2, 3, 1, cyan)
    f(x, 2, 7, 2, 1, 1, '#eaffff')
    f(s > 0 ? 7 : -9, -1, -2, 2, 5, 6, gold)
    f(s > 0 ? 7 : -9, 1, -1, 2, 1, 4, pink)
    f(s > 0 ? 5 : -7, 6, -1, 2, 4, 3, gold)
  }
  f(-1, 7, -1, 2, 4, 3, gold)
  f(-4, -3, 5, 8, 1, 1, pink)
})
core.add(head)
glow(core, 0, 0, 1.2, 6, 5, violet, 0.35)
const wheel = new T.Group()
scene.add(wheel)
wheel.position.y = 2.2
for (let k = 0; k < 48; k++) {
  let a = (k * Math.PI) / 24
  box(3.43 * Math.sin(a), 0, 3.43 * Math.cos(a), 0.32, 0.19, 0.24, k % 6 ? cyan : gold, a)
}
finish(wheel)
const lots = [],
  emitters = []
function lot(x, z, building = false) {
  let g = new T.Group()
  scene.add(g)
  g.position.set(x, 0, z)
  if (!building) lots.push({ x, z, g })
  return g
}
function gear(g, x, y, z, r, color, rot = 0) {
  let hub = new T.Group()
  hub.position.set(x, y, z)
  hub.rotation.y = rot
  g.add(hub)
  const disc = new T.CylinderGeometry(r * 0.83, r * 0.83, 0.45, 16)
  disc.rotateX(Math.PI / 2)
  add(disc, steel, 0, 0, 0)
  const rim = new T.TorusGeometry(r * 0.65, 0.13, 4, 20)
  add(rim, color, 0, 0, 0.28)
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6
    let tooth = new T.BoxGeometry(0.37 * r, 0.36 * r, 0.49)
    tooth.rotateZ(-a)
    add(tooth, dark, r * 0.88 * Math.sin(a), r * 0.88 * Math.cos(a), 0)
  }
  box(0, 0, 0.3, 0.38 * r, 0.38 * r, 0.16, color)
  finish(hub)
  emitters.push(hub)
}
for (let b of blocks) {
  const { g, kind, height } = b
  if (kind === 1 || kind === 5 || kind === 6) {
    // Compact refuel depots with animated compressor fans.
    for (let x of [-4, 4]) {
      box(x, height + 6.6, -2, 6, 1.4, 6, dark)
      for (let k = 0; k < 8; k++) box(x, height + 7.4, -4.5 + k * 0.7, 5.6, 0.24, 0.31, steel)
    }
    finish(g)
    gear(g, 0, 7.7, 10, 1.8, cyan)
    gear(g, 10, 7.7, 0, 1.7, pink, Math.PI / 2)
  } else if (kind === 2 || kind === 8) {
    for (let side of [-1, 1]) {
      for (let k = 0; k < 5; k++) box(side * 6, 7 + 2 * k, 9.7, 3.7, 1.4, 0.5, k % 2 ? dark : steel)
    }
    finish(g)
    gear(g, 0, 10, 10, 3.2, gold)
  }
}
// Motorized festival lanterns orbit the market canopies. Their tails pivot independently.
function carp(body, accent) {
  const fish = new T.Group()
  fish.add(
    voxels(0.105, (f) => {
      for (let z = -13; z <= 11; z++) {
        const r = Math.max(1, Math.round(5 * Math.sqrt(Math.max(0, 1 - ((z + 2) / 13) ** 2))))
        for (let x = -r; x <= r; x++)
          for (let y = -r; y <= r; y++)
            if (x * x + y * y <= r * r) {
              const patch = (z < -6 && y > 0) || (z > 0 && z < 6 && x < 2) || z > 7
              f(x, y, z, 1, 1, 1, patch ? accent : y < 0 ? '#ffe9c9' : body)
            }
      }
      for (const s of [-1, 1]) {
        f(s * 4 - 1, 0, -10, 3, 3, 3, ink)
        f(s * 5, 2, -10, 1, 1, 2, '#ffffff')
        for (let j = 0; j < 6; j++) {
          f((5 + j) * s, -1, j - 4, 1, 1, 6, accent)
          f((5 + j) * s, 0, j - 4, 1, 1, 1, gold)
          f((2 + j) * s, -1, -13 + Math.floor(j / 2), 1, 1, 1, gold)
        }
      }
      for (let j = 0; j < 9; j++) f(0, 4, -3 + j, 1, 3 - Math.floor(j / 4), 1, gold)
    }),
  )
  const tail = voxels(0.105, (f) => {
    for (let z = 0; z < 9; z++) {
      f(-z, 0, z, z * 2 + 1, 1, 1, z % 3 === 0 ? gold : accent)
      f(-1, -1, z, 3, 2, 1, body)
    }
  })
  tail.position.z = 1.2
  fish.add(tail)
  glow(fish, 0, 0.2, 0, 4.7, 3, accent, 0.36)
  return fish
}
const koi = [carp('#fff5d5', '#ff3256'), carp('#40ffff', '#7c3dff')]
export const markets = []
const signs = makeSigns(voxels)

// Build the vacant parcels as public gardens, charging ports and circular silos.
function tree(g, x, z, palette) {
  const color = palette[2]
  box(x, 1.7, z, 0.48, 3.4, 0.48, '#502549')
  for (let k = 0; k < 102; k++) {
    const a = k * 2.39,
      r = Math.sqrt(k / 102) * 2.2,
      h = 4.7 - r * 0.68
    box(
      x + Math.cos(a) * r,
      h + Math.sin(k * 17) * 0.49,
      z + Math.sin(a) * r,
      0.53 + (k % 4) * 0.13,
      0.54 + (k % 3) * 0.17,
      0.56 + (k % 5) * 0.11,
      palette[(k * 7 + Math.floor(k / 6)) % 4],
    )
  }
  for (let n = 0; n < 42; n++) {
    const a = n * 2.39,
      r = 1 + (n % 13) * 0.11
    box(
      x + Math.cos(a) * r,
      3.3 + Math.sin(n * 17) * 0.7,
      z + Math.sin(a) * r,
      0.21,
      0.23,
      0.22,
      palette[n % 4],
    )
    box(x + Math.sin(a) * r, 0.079, z + Math.cos(a) * r, 0.17, 0.08, 0.15, palette[n % 4])
  }
  box(x, 0.34, z, 1.83, 0.68, 1.83, steel)
  box(x, 0.74, z, 1.9, 0.15, 1.9, color)
}
for (const [i, { x, z, kind }] of squares.entries()) {
  const j = 1
  const g = lot(x, z, true)
  if (kind === 7) {
    const base=foundation(g,16.6,16.6,3,{},true)
    tier(base,0,0,13.2,13.2,3,10,true)
    tier(base,0,0,11.4,11.4,10,13,true)
    buildings.register(g, 8, 8, 13,base)
    solid(x, z, 0, 0, 8.35)
    for (let y = 0; y < 13; y++) {
      let r = y < 3 ? 8.3 : y < 10 ? 6.6 : 5.7
      add(new T.CylinderGeometry(r, r, 0.99, 20), y % 3 ? steel : ink, 0, y + 0.5, 0)
      add(new T.CylinderGeometry(r + 0.04, r + 0.04, 0.14, 20), y % 4 ? cyan : gold, 0, y + 0.04, 0)
    }
    for (let k = 0; k < 12; k++) {
      let a = (k * Math.PI) / 6
      box(6 * Math.cos(a), 7, 6 * Math.sin(a), 0.4, 10, 0.4, dark)
    }
    finish(g)
    gear(g, 0, 7, 6.8, 2.4, pink)
  } else {
    buildings.register(g, 7, 2.2, 8,foundation(g,13.9,4.2,4.35))
    const palette =
      x < -80
        ? ['#df67fa', '#ffac54', '#ff5262', '#ffdd95']
        : z > 80
          ? ['#146459', '#1ca984', '#52fac5', '#bbf735']
          : z < -80
            ? ['#375990', '#7deeff', '#69a4fa', '#bbddff']
            : ['#90215f', '#df2575', '#ff6098', '#ffbca3']
    const fish = koi[Math.abs(i + j) % 2].clone()
    g.add(fish)
    const club = x < -80 ? 3 : z < -80 ? 1 : z > 80 || x > 80 ? 2 : 0
    const [name, paint, trim] = clubs[club]
    const sign = signs[club].clone()
    const rig = new T.Group()
    rig.add(sign)
    rig.position.set(0, 5.94, -0.4)
    rig.rotation.set(-0.86, 0.13, 0, 'YXZ')
    g.add(rig)
    glow(g, 0, 5, -0.4, 11, 10, paint, 0.86)
    markets.push({ fish, g, phase: i * 3 + j, sign, club, x, z: z + 3.45, name })
    // An inset rink, stepped eaves, ribbed paper lanterns and a backlit counter.
    for (let i = -12; i <= 12; i++) {
      const h = 3.96 + 0.016 * Math.max(0, Math.abs(i) - 6) ** 2
      for (const s of [-1, 1]) {
        const u = i * 0.572
        box(u, h, s * 1.03, 0.565, 0.24, 2.1, i % 2 ? steel : ink)
        box(u, h + 0.11, s * 1.03, 0.071, 0.11, 2.1, i % 3 ? paint : trim)
        box(u, h, s * 2.08, 0.57, 0.22, 0.11, paint)
        box(u, h - 0.16, s * 2.08, 0.57, 0.068, 0.14, trim)
        if (i % 4 === 0) {
          box(u, h - 0.79, s * 2.11, 0.48, 1.42, 0.48, ink)
          for (let j = 0; j < 7; j++)
            box(
              u,
              h - 0.39 - j * 0.135,
              s * 2.11,
              0.65 - (j % 2) * 0.05,
              0.125,
              0.64,
              j === 3 ? '#ffffba' : j % 2 ? paint : trim,
            )
          box(u, h - 1.6, s * 2.11, 0.1, 0.4, 0.1, paint)
        }
      }
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const x = s * (2.18 + i * 0.81)
        box(x, 0.07, 2.3, 0.28, 0.05, 0.38, i % 2 ? trim : paint)
        for (let k = 0; k < 4; k++) box(x, 0.45 + k * 0.33, 1.53, 0.71, 0.25, 0.19, k % 2 ? steel : dark)
        box(x, 0.86, 1.64, 0.08, 1.34, 0.08, trim)
      }
      glow(g, s * 4.2, 2.1, 2.28, 7, 5, paint, 0.7)
      glow(g, s * 3, 1.25, 3, 5, 4, trim, 0.44)
    }
    detail(g,0,1.68,3.9,1.06,1.82)
    for(const side of [-1,1]) {
      detail(g,side*4.2,1.55,4.76,.28,1.56)
      detail(g,side*4.52,1.9,.12,.12,6.6)
    }
    box(0, 0.82, 1.53, 3.8, 1.64, 0.34, paint)
    box(0, 1.72, 1.68, 3.9, 0.2, 1.06, ink)
    for (const s of [-1, 1]) box(s * 0.88, 1.85, 1.8, 0.34, 0.2, 0.34, trim)
    panel(g, 0, 0.98, 1.72, 3.54, 0.99, trim, 'PUCK  /  09')
    const marquee = panel(g, 0, 0.051, 5.1, 6.45, 1.28, trim, name.toUpperCase(), 0, 'paint')
    marquee.rotation.x = -Math.PI / 2

    // Paper lanterns, corner braces, striped awnings and rows of tiny salvage batteries.
    for (let n = -9; n <= 9; n++) {
      const dx = n * 0.5,
        h = 4.8 + 0.018 * n * n
      box(dx, h, 1.9, 0.52, 0.064, 0.08, ink)
      if (n % 3 === 0) {
        box(dx, h - 0.43, 1.9, 0.34, 0.76, 0.34, ink)
        box(dx, h - 0.43, 1.9, 0.41, 0.58, 0.41, n % 2 ? gold : pink)
        box(dx, h - 0.43, 1.9, 0.44, 0.15, 0.44, '#fff1c4')
        box(dx, h - 0.91, 1.9, 0.06, 0.33, 0.06, pink)
      }
    }
    for (const s of [-1, 1]) {
      box(s * 4.52, 3.3, 1.9, 0.12, 6.6, 0.12, steel)
      for (let n = 0; n < 16; n++)
        box(
          s * (3.25 + n * 0.19),
          0.08,
          4.6 + 0.5 * Math.sin(n * 0.6),
          0.15,
          0.06,
          0.13,
          n % 3 ? palette[1] : gold,
        )
    }
    for (let u of [-6.4, 6.4])
      for (let v of [-6, 6]) {
        tree(g, u, v, palette)
        solid(x + u, z + v, 1.8, 1.8).walkTop=4.9
      }
    for (let k = 0; k < 3; k++) {
      const a = k * 4.65 - 4.65
      solid(x + a, z, 3.6, 3).walkTop=3.985
      box(a, 0.8, 0, 3.6, 1.6, 3, ink)
      for (let s of [-1, 1]) box(a + s * 1.6, 2.36, 0, 0.19, 2.4, 0.19, steel)
      for (let t = 0; t < 6; t++)
        box(a - 1.6 + t * 0.64, 3.83, 0, 0.64, 0.31, 4, t % 2 ? dark : [gold, pink, cyan][k])
      for (let q = 0; q < 7; q++)
        box(a - 1.4 + q * 0.45, 1.86, 0.42, 0.3, 0.52, 0.66, [cyan, gold, pink][q % 3])
    }
    for (let n = -19; n <= 19; n++) {
      const c = [gold, pink, cyan][Math.floor((n + 19) / 13)]
      box(n * 0.34, 3.58, 2, 0.29, n % 2 ? 0.35 : 0.6, 0.22, n % 2 ? c : steel)
      for (let k = 0; k < 3; k++)
        box(n * 0.338, 1.84, 1 + k * 0.26, 0.24, 0.31 + 0.13 * Math.cos(n), 0.23, k === 1 ? '#fff5b4' : c)
    }

    finish(g)
  }
}
// Voxel lanterns, cables and a maintenance gantry at the syndicate entrance.
const gate = lot(-10, 15)
for (let z of [-5, 5]) {
  box(0, 2.7, z, 0.52, 5.4, 0.52, steel)
  box(0.33, 2.8, z, 0.16, 4.5, 0.16, pink)
}
for (let i = 0; i < 32; i++) {
  const y = 5.7 - 1.2 * Math.sin((i * Math.PI) / 32),
    z = -5 + i * 0.32
  box(0, y, z, 0.1, 0.13, 0.36, ink)
  if (i % 4 === 0) {
    box(0, y - 0.62, z, 0.59, 0.9, 0.57, pink)
    box(0, y - 0.62, z, 0.65, 0.55, 0.63, gold)
    glow(gate, 0.25, y - 0.62, z, 2, 2, pink)
  }
}
finish(gate)
const barges = []
for (let k = 0; k < bargeCount; k++) {
  const boat = new T.Group()
  scene.add(boat)
  barges.push(boat)
  box(0, 0.35, 0, 8, 0.64, 3, ink)
  box(0, 0.7, 0, 7, 0.21, 2.8, cyan)
  box(-1.9, 1.49, 0, 2, 1.6, 2.4, steel)
  box(-1.9, 1.8, 0, 2.1, 0.53, 2.5, gold)
  for (let h of [0, 1]) box(0.7 + h * 1.8, 1.39, 0, 1.7, 1.2, 2.4, h ? pink : blue)
  finish(boat)
}
for (let x = -160; x <= 158; x += 2) {
  for (const side of [-1,1]) {
    const z = canal(x) + side * 9.7
    if (margin(x,z)<2.9 || !dry(x,z) || !inCanal(x,z-side*.8)) continue
    if (canalAccess.some(entry => Math.abs(x-entry)<3.2)) continue
    const turn = -Math.atan((canal(x+1)-canal(x-1))/2)
    if (!clear(x,z,.4)) continue
    box(x,.15,z,2.04,.3,.44,'#4e5962',turn)
    box(x,1.02,z,2.04,.10,.12,'#b4bec1',turn)
    box(x,.62,z,2.04,.07,.10,'#526976',turn)
    box(x,.58,z,.13,1.14,.18,x%6===0?'#b49d68':'#536b75')
    Object.assign(solid(x,z,2.02,.18,0,turn),{top:1.07,quayRail:true})
  }
}
for (const x of canalAccess) {
  for(const side of [-1,1]){
    const bank=canal(x)+side*9.5
    if (!dry(x,bank+side*2) || margin(x,bank+side*2)<2.6 || !inCanal(x,bank-side)) continue
    // Slipway treads meet a shallow shelf. Their edges carry reflective paint.
    for(let i=0;i<6;i++){
      const z=bank+side*(2.6-i*.65)
      box(x,.009+i*.001,z,4.2,.018,.63,i%2?'#59666a':'#687476')
      for(const edge of [-1,1])box(x+edge*1.98,.026,z,.17,.025,.59,'#c7ab69')
    }
    for(const edge of [-1,1]){
      box(x+edge*2.35,.55,bank+side*2.9,.26,1.1,.26,'#2d4d56')
      box(x+edge*2.35,1.08,bank+side*2.9,.36,.15,.36,'#98e6dc')
    }
  }
}
finish()
// One draw call for drifting blossoms across the nearest market.
const petals = new T.InstancedMesh(new T.BoxGeometry(0.14, 0.043, 0.09), new T.MeshBasicMaterial(), 112)
const flake = new T.Object3D()
petals.frustumCulled = false
scene.add(petals)
function festivalWind(p, t) {
  let near = 24,
    local
  for (const market of markets) {
    const d = dist(market, p)
    if (d < near) {
      local = market
      near = d
    }
  }
  petals.visible = !!local
  if (!local) return
  petals.position.copy(local.g.position)
  const colors = clubs[local.club].slice(1).map((hex) => new T.Color(hex))
  for (let i = 0; i < petals.count; i++) {
    const age = (i * 0.618 + t * (0.16 + (i % 5) * 0.021)) % 1
    const x = (i % 2 ? 6.4 : -6.4) + Math.sin(i * 53.7) * 1.6
    const z = (i % 4 < 2 ? 6 : -6) + Math.cos(i * 31.7) * 1.7
    flake.position.set(
      x + 4 * age + Math.sin(7 * age + i),
      4.3 - 4.2 * age,
      z + Math.sin(age * 5 + i) * 1.25,
    )
    flake.rotation.set(i + t * 2, t * 3 + i, age * 8)
    flake.scale.setScalar(Math.min(1, (24 - near) / 6, age * 10, (1 - age) * 9))
    flake.updateMatrix()
    petals.setMatrixAt(i, flake.matrix)
    if (petals.club !== local.club) petals.setColorAt(i, colors[i % 3])
  }
  if (petals.club !== local.club) petals.instanceColor.needsUpdate = true
  petals.club = local.club
  petals.instanceMatrix.needsUpdate = true
}
function animateCity(t, p, reach) {
  festivalWind(p, t)
  core.position.y = 3 + 0.23 * Math.sin(t * 2.4)
  core.rotation.y = 0.46 * Math.sin(t * 0.8) + 0.22
  wheel.rotation.set(0.23, t * 0.57, 0.12)
  for (let item of lots) item.g.visible = dist(item, p) < Math.max(52,reach+8)
  for (const { fish, g, phase, sign } of markets) {
    if (!g.visible) continue
    sign.rotation.y = 0.27 * Math.sin(t * 1.35 + phase)
    sign.position.y = 0.12 * Math.sin(t * 2.1 + phase)
    sign.children[0].scale.y = Math.cos(t * 2 + phase) > 0.988 ? 0.1 : 1
    sign.children[1].rotation.x = 0.44 + 0.45 * Math.sin(t * 4 + phase)
    const a = t * 0.54 + phase
    fish.position.set(Math.sin(a) * 6.9, 6.7 + 0.61 * Math.sin(a * 2), Math.cos(a) * 4.9)
    fish.rotation.set(
      0.16 * Math.sin(a * 2),
      Math.atan2(-4.8 * Math.cos(a), 3.1 * Math.sin(a)),
      0.18 * Math.cos(a),
    )
    fish.children[1].rotation.y = 0.52 * Math.sin(6 * t + phase)
  }
  for (let hub of emitters) hub.rotation.z = t * 0.65
  barges.forEach((g, i) => {
    const x = drawbridge.bargeX(i)
    const gap=Math.abs(x-freightX(102))
    const lane=T.MathUtils.smoothstep(gap,10,26)
    const z=102+(canal(x)+(i%2?4:-3)-102)*lane
    g.position.set(x, 0.12 * Math.sin(t * 2 + i), z)
    g.rotation.y = -lane*Math.atan(0.14 * Math.cos(x * 0.044))
    g.visible = (gap<14 && drawbridge.rise===1) || (inCanal(x - 3, z) && inCanal(x + 3, z))
    const wake = road.uniforms.wake.value[i]
    if (g.visible) wake.set(x, z, Math.cos(g.rotation.y), -Math.sin(g.rotation.y))
    else wake.set(0, 0, 0, 0)
  })
}
import { buildVertical, opening } from './vertical.js'
import { viaducts, crossings, deckX, deckHeight } from './layout.js'
const spans = []
for (let route of viaducts) {
  for (let z = 25; z < 189; z += 2) {
    let x = deckX(route, z + 1),
      y = deckHeight(z + 1)
    const chunk = new T.Group()
    scene.add(chunk)
    chunk.position.set(x, y, z + 1)
    spans.push({ x, z: z + 1, chunk, g:chunk, route,
      coverWeight:overheadCover(x,z+1,y,5.75,4,3,10) })
    // Shear the section across its width so adjacent ramps share the same seam.
    const shear = new T.Matrix4().makeShear(
      0,
      0,
      0,
      0,
      (deckX(route, z + 2) - deckX(route, z)) / 2,
      (deckHeight(z + 2) - deckHeight(z)) / 2,
    )
    function deckBox(x, y, w, h, d, c, pattern) {
      let geom = new T.BoxGeometry(w, h, d)
      geom.applyMatrix4(shear)
      add(geom, c, x, y, 0,0,pattern)
    }
    const rail = route === 0 ? cyan : pink
    deckBox(0, -0.31, 11.8, 0.62, 2, '#233044',surface.asphalt)
    deckBox(0, 0.01, 11.4, 0.02, 0.055, ink)
    for (const s of [-1, 1]) {
      deckBox(1.48 * s, 0.012, 1.58, 0.021, 1.995, '#1b263b',surface.asphalt)
      deckBox(3.75 * s, 0.012, 1.44, 0.021, 1.995, '#192338',surface.asphalt)
      deckBox(5.15 * s, 0.024, 0.37, 0.046, 1.99, ink)
      for (let k = 0; k < 6; k++) {
        box(
          s * 5.2,
          0.049 + (k - 2.5) * 0.32 * (deckHeight(z + 2) - deckHeight(z)) * 0.5,
          (k - 2.5) * 0.32,
          0.29,
          0.035,
          0.16,
          k === 1 ? rail : steel,
        )
        if (z % 10 === 5)
          for (const d of [-1, 1]) {
            const v = (k * 0.153 - 0.34) * s
            box(
              s * 1.52 + d * k * 0.137,
              0.05 + v * (deckHeight(z + 2) - deckHeight(z)) * 0.5,
              v,
              0.18,
              0.04,
              0.22,
              rail,
            )
          }
      }
    }
    for (let side of [-1, 1]) {
      if (opening(route, z + 1, side)) continue
      deckBox(side * 5.72, 0.35, 0.34, 0.82, 2, steel)
      deckBox(side * 5.72, 0.8, 0.42, 0.13, 2, route === 0 ? cyan : pink)
      deckBox(side * 4.85, 0.02, 0.1, 0.036, 2, gold)
      deckBox(side * 0.16, 0.02, 0.09, 0.036, 2, '#ffc554')
      if (z % 6 === 1) deckBox(side * 2.6, 0.02, 0.1, 0.036, 1.65, '#94bbd2')
      if (z % 14 === 1) {
        box(side * 5.6, 1.5, 0, 0.27, 2.9, 0.27, dark)
        box(side * 5.6, 2.5, 0, 0.3, 1, 0.31, cyan)
        glow(chunk, side * 5.6, 2.65, 0, 2, 2, cyan)
      }
    }
    finish(chunk)
    if (y === 8 && z % 14 === 1 && Math.abs(z - 100) > 14) {
      for (let s of [-1, 1]) {
        box(x + s * 5.3, 3.8, z + 1, 0.75, 7.6, 1.2, dark)
        box(x + s * 5.3, 6.6, z + 1, 0.91, 0.29, 1.31, gold)
      }
      finish()
    }
  }
}
export const roofs = buildVertical({scene,blocks,box,finish,panel,buildings,surface})
// One shared hatch mesh for the six roofs with an interior below.
export function markRoofDoors() {
  const edge = '#58ffe0'
  box(0, 0.08, 0, 2.8, 0.16, 2.8, ink)
  for (const s of [-1, 1]) {
    box(s * 1.22, 0.18, 0, 0.12, 0.08, 2.5, edge)
    box(0, 0.18, s * 1.22, 2.5, 0.08, 0.12, edge)
    box(s * 0.32, 0.2, 0, 0.88, 0.08, 0.2, edge, s * 0.65)
  }
  const hatch = finish(roofs[0].deck)
  for (const roof of roofs.slice(0, 6)) {
    const door = roof.id ? hatch.clone() : hatch
    door.position.set(4, roof.h, -4)
    if (roof.id) roof.deck.add(door)
    roof.entry = places.find(o => o.block === roof.block && o.front)
  }
}
export function buildCrossings() {
  for (const [route, span] of crossings) {
    const w = span.width,
      rail = w / 2 + span.walk
    function section(from, to) {
      for (let z = from; z < to; z += 2) {
        const x0 = deckX(route, z),
          x1 = deckX(route, z + 2)
        const y0 = deckHeight(z, route),
          y1 = deckHeight(z + 2, route)
        const shear = new T.Matrix4().makeShear(0, 0, 0, 0, (x1 - x0) / 2, (y1 - y0) / 2)
        function strip(u, h, width, height, color, depth = 2, offset = 0, pattern) {
          const geometry = new T.BoxGeometry(width, height, depth)
          geometry.translate(u, h, offset).applyMatrix4(shear)
          add(geometry, color, (x0 + x1) / 2, (y0 + y1) / 2, z + 1,0,pattern)
        }
        strip(
          0,
          -0.17,
          rail * 2 + 0.32,
          0.34,
          route === -40 ? '#4b2c37' : route === 80 ? '#202f49' : '#303745',
          2,0,route===-40?surface.timber:surface.asphalt,
        )
        if (route === -40) {
          for (let i = 0; i < 5; i++)
            strip(0, 0.01, w, 0.02, i % 2 ? '#845448' : '#724342', 0.36, -0.8 + i * 0.4,surface.timber)
        } else {
          strip(0, 0.02, 0.12, 0.04, gold, 1.3)
          strip(0, 0.009, w, 0.018, ink, 0.05)
        }
        for (const sign of [-1, 1]) {
          strip(sign * (rail + 0.08), 0.29, 0.16, 0.68, steel)
          strip(sign * (rail + 0.08), 0.66, 0.2, 0.08, span.color)
          strip(sign * (w / 2 - 0.28), 0.04, 0.16, 0.05, span.color, route === 160 ? 0.92 : 2)
          if (route === 80) strip(sign * 3.76, 0.02, 1.04, 0.04, '#1f565d')
          if (route === 160) for (const d of [-1, 1]) strip(sign * 2 + d * 0.42, 0.017, 0.24, 0.034, ink)
          if (z % 6 === 0) strip(sign * (rail + 0.08), 0.8, 0.24, 0.32, '#fff6b8', 0.24)
        }
      }
      return finish()
    }
    span.mesh = section(88, 116)
    if (route === 160) span.section = section
  }
}

// Split just the freight span into two hinged leaves when the district loads.
function animateFreight(t, p) {
  const span = crossings.get(160)
  if (!span.mesh) return
  const nearby = Math.hypot(p.x - freightX(102), p.z - 102) < 90
  if (!nearby && !span.leaves) return
  if (!span.leaves) {
    span.mesh.visible = false
    span.section(88, 96)
    span.section(108, 116)
    span.leaves = [-1, 1].map((side) => {
      const z = 102 + side * 6,
        x = freightX(z),
        h = deckHeight(z, 160)
      const leaf = side < 0 ? span.section(96, 102) : span.section(102, 108)
      leaf.geometry.translate(-x, -h, -z)
      leaf.position.set(x, h, z)
      const edge = z + side * 1.6,
        y = deckHeight(edge, 160),
        cx = freightX(edge)
      const gates = [-1, 1].map((sign) => {
        const ax = cx + sign * 5
        box(ax, y + 0.84, edge, 0.54, 1.8, 0.56, ink)
        box(ax, y + 1.42, edge, 0.6, 0.36, 0.62, gold)
        finish()
        box(ax, y + 1.94, edge, 0.56, 0.52, 0.56, '#ff3344')
        const lamp = finish()
        for (let i = 0; i < 10; i++)
          box(-sign * (i + 0.5) * 0.49, 0, 0, 0.49, 0.25, 0.24, i % 2 ? '#ff3e47' : '#fffad1')
        const arm = finish()
        arm.position.set(ax, y + 1, edge)
        return { arm, lamp, sign }
      })
      return { leaf, side, gates }
    })
  }
  for (const { leaf, side, gates } of span.leaves) {
    leaf.rotation.x = side * 1.34 * T.MathUtils.smoothstep(drawbridge.rise, 0, 1)
    for (const { arm, lamp, sign } of gates) {
      arm.rotation.z = -sign * 1.52 * (1 - drawbridge.gate)
      lamp.visible = drawbridge.closing && Math.sin(t * 10) > -0.3
    }
  }
}
export function showDeck(p, reach=0) {
  for (let span of spans) {
    span.chunk.visible = dist(span, p) < Math.max(52,reach)
  }
}

// Buildings have their own cutaway. Only overhead transport infrastructure
// and trains use the additional cover pass. Street objects keep their depth.
export function fadeCover(p,y,dt,view){
  buildings.updateCover(view,p,y,dt,[spans,trainCover,railCover])
}

// Beyond the city the same voxel materials are used for cliffs, vegetation and relics.
const rotors = [],
  beacons = []
function rotor(parent, x, y, z) {
  const turbine = new T.Group()
  turbine.position.set(x, y, z)
  parent.add(turbine)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3
    for (let k = 0; k < 8; k++) {
      const radius = 0.45 + k * 0.58
      box(
        Math.cos(a) * radius,
        Math.sin(a) * radius,
        0,
        k < 4 ? 0.98 : 0.63,
        k < 4 ? 0.98 : 0.63,
        0.35,
        k === 6 ? pink : '#b9c9ed',
      )
    }
  }
  box(0, 0, 0.25, 1.14, 1.14, 0.86, steel)
  box(0, 0, 0.72, 0.72, 0.72, 0.12, gold)
  finish(turbine)
  rotors.push(turbine)
}
function landmark(region) {
  const { x, z } = relayPoint(region),
    { color } = region
  const g = lot(x, z)
  // Keep the terminal, parking bay and radio tower outside the through lanes.
  const towerX = region === regions[1] ? 6.5 : 0,
    towerZ = region === regions[2] ? 6.5 : -5.5
  const tower = lot(x + towerX, z + towerZ, true)
  const index=regions.indexOf(region)
  const width=[6.4,2.4,6.6,4.8][index]
  const shell=foundation(tower,width,width,[6.2,10.5,6.4,12.62][index],{},index!==1)
  buildings.register(tower, 3, 3, region === regions[1] ? 15 : 12,shell)
  solid(x + towerX, z + towerZ, 5.6, 5.6)
  box(0, 0.35, 0, 6, 0.7, 6, steel)
  box(0, 0.79, 0, 5.8, 0.18, 5.8, color)
  if (region === regions[0]) {
    for (let j = 0; j < 7; j++) {
      let r = 3.36 - Math.max(0, j - 2) * 0.42
      add(
        new T.CylinderGeometry(r, r, 0.76, 12),
        j === 3 ? cyan : j % 2 ? steel : '#aac5e6',
        0,
        1.25 + j * 0.75,
        0,
      )
    }
    finish(tower)
    const scope = new T.Group()
    scope.position.y = 6.7
    scope.rotation.x = 0.92
    tower.add(scope)
    for (let j = 0; j < 4; j++)
      add(
        new T.CylinderGeometry(1 + j * 0.68, 0.55 + j * 0.68, 0.53, 12),
        j === 3 ? cyan : '#7491cd',
        0,
        j * 0.51,
        0,
      )
    box(0, 1.63, 0, 0.15, 3, 0.15, ink)
    box(0, 3.2, 0, 0.41, 0.41, 0.41, pink)
    finish(scope)
    beacons.push(scope)
  } else if (region === regions[1]) {
    for (let j = 0; j < 10; j++) box(0, j + 1, 0, 2.4 - j * 0.15, 1, 2.4 - j * 0.15, j % 3 ? steel : gold)
    finish(tower)
    rotor(tower, 0, 10.45, 1.24)
  } else if (region === regions[2]) {
    for (let j = 0; j < 6; j++) {
      const r = 3.45 - 0.14 * j * j * 0.65
      add(new T.CylinderGeometry(r, r, 0.86, 10), j % 2 ? '#158677' : '#41ffac', 0, 1.35 + j * 0.85, 0)
    }
    for (let s of [-1, 1]) box(s * 2.35, 2.3, 1.86, 0.34, 4.6, 0.34, steel)
    box(0, 6.1, 0, 2, 0.61, 2, ink)
    finish(tower)
    glow(tower, 0, 4, 0, 13, 12, color)
  } else {
    for (let k = 0; k < 9; k++) {
      const r = 2.55 - k * 0.13
      add(new T.CylinderGeometry(r, r + 0.13, 1.05, 10), k % 3 ? '#a1accb' : '#9e42d2', 0, 1.46 + k, 0)
    }
    box(0, 10.4, 0, 3.1, 0.4, 3.1, ink)
    box(0, 11.38, 0, 1.7, 1.7, 1.7, gold)
    box(0, 12.41, 0, 3.1, 0.43, 3.1, ink)
    finish(tower)
    const lamp = new T.Group()
    lamp.position.y = 11.4
    tower.add(lamp)
    for (let i = 1; i <= 9; i++) box(i * 0.87, 0, 0, 0.55, 0.18, 0.5 + i * 0.14, '#ffd899')
    finish(lamp)
    glow(lamp, 0, 0, 0, 8, 7, gold)
    beacons.push(lamp)
  }
  panel(tower, 0, 2.2, 3.54, 5.6, 1.3, color, region.site.toUpperCase())
  shade(tower, 14, 14)
  box(-1.6, 0.5, -1.7, 1.3, 1, 1.2, ink)
  box(-1.6, 1.21, -1.7, 1.4, 0.46, 1.3, color)
  box(-1.6, 1.64, -1.7, 1.26, 0.34, 1.27, steel)
  finish(g)
  glow(g, -1.6, 1.5, -1.7, 4, 4, color)
  const ring = new T.Mesh(new T.RingGeometry(2.2, 2.35, 16), new T.MeshBasicMaterial({ color }))
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.078
  g.add(ring)
}
for (let region of regions) landmark(region)

// Reuse each small diorama as a template. Separate randomness preserves city saves.
let landscapeSeed = 91453
const roll = () => (landscapeSeed = (landscapeSeed * 16807) % 2147483647) / 2147483647
function terrainModel(index, variant) {
  const g = new T.Group()
  if (index === 0) {
    if (variant === 0) {
      for (let j = 0; j < 9; j++) {
        const w = 10 - j * 0.94
        box(
          0.22 * j,
          0.57 + j * 1.1,
          0,
          w,
          1.15,
          w * 0.78,
          j > 5 ? '#cbecff' : j % 2 ? '#55678b' : '#334061',
        )
      }
    } else {
      box(0, 1.7, 0, 0.64, 3.4, 0.64, '#36243a')
      for (let j = 0; j < 6; j++) {
        const w = 4.2 - j * 0.62
        box(0, 2 + 0.82 * j, 0, w, 0.93, w, variant === 2 ? '#1a6769' : '#254a6a', j * 0.38)
        box(0, 2.53 + 0.82 * j, 0, w * 0.96, 0.21, w * 0.96, '#bbdaff', j * 0.38)
      }
      box(0, 7, 0, 0.61, 0.8, 0.61, cyan)
    }
  } else if (index === 1) {
    if (variant === 1) {
      for (let s of [-1, 1]) box(s * 0.8, 1, 0, 0.35, 2, 0.44, steel)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 4; k++) {
          box(-2.2 + k * 1.5, 2 + j * 0.24, j - 1, 1.4, 0.21, 0.94, j % 2 ? '#4244a4' : '#25418c')
          box(-2.2 + k * 1.5, 2.12 + j * 0.24, j - 1, 1.4, 0.04, 0.05, cyan)
        }
    } else {
      for (let i = 0; i < 7; i++) {
        let w = 7.6 - i * 0.65
        box(
          0.23 * i,
          0.58 + i * 1.09,
          0,
          w,
          1.13,
          w * 0.87,
          ['#63263a', '#893338', '#e47442', '#ae4938'][i % 4],
        )
      }
      box(1.3, 7.77, 0, 3.7, 0.26, 3.57, '#ffb156')
    }
  } else if (index === 2) {
    for (let i = 0; i < 5; i++) {
      let a = i * 2.4,
        h = 1.5 + (i % 3) * 1.25,
        r = i ? 1.9 : 0
      let x = Math.cos(a) * r,
        z = Math.sin(a) * r
      box(x, h * 0.5, z, 0.28, h, 0.28, '#46bc93')
      for (let j = 0; j < 3; j++) {
        let w = (i === 2 ? 3 : 2) - 0.58 * j
        box(x, h + j * 0.42, z, w, 0.45, w, j === 0 ? '#64fdcc' : variant === 1 ? '#357fc6' : '#9b37aa')
      }
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const h = 1 + i * 0.84,
        x = Math.sin(i * 1.72) * 1.7,
        z = Math.cos(i * 1.72) * 1.7
      box(x, h * 0.5, z, 1.55, h, 1.55, variant === 0 ? '#263452' : '#413863')
      box(x, h, z, 1.44, 0.27, 1.44, i % 2 ? '#8f68f2' : '#4de5ed')
    }
  }
  finish(g)
  shade(g, 10, 10)
  return g
}
// Service villages follow curved feeder roads outside the dense core.
export const villages = []
for (const [i, region] of regions.entries()) {
  const name = ['Snowline Baths', 'Kiln Exchange', 'Orchid Freight', 'Breakwater Radio'][i]
  const turn = (x, z) =>
    [
      [x, z],
      [-z, x],
      [-x, -z],
      [z, -x],
    ][i]
  for (let j = 0; j < 9; j++) {
    const [x, z] =
      i === 3
        ? [-290 + 12 * j, 28]
        : i === 1
          ? [255 + 14 * j, 20]
          : turn(45 + j * 10, -258 - Math.sin(j * 0.68) * 14 - (j % 2 ? 13 : -13))
    if ((i % 2 && j > 2) || !clear(x, z, 6) || roadDistance(x, z) < 9) continue
    const g = lot(x, z, true)
    g.rotation.y = Math.sin(j) * 0.34
    const h = 3 + (j % 3)
    buildings.register(g, 4, 3.5, h + 2,foundation(g,7,6,h+1.84))
    box(0, h / 2, 0, 7, h, 6, dark)
    for (let s of [-1, 1]) {
      box(0, 1.8, s * 3.02, 6, 0.86, 0.12, region.color)
      for (let k = -2; k <= 2; k++) box(k, 1.8, s * 3.12, 0.12, 1, 0.12, ink)
    }
    for (let k = 0; k < 4; k++)
      box(
        0,
        h + 0.25 + k * 0.45,
        0,
        8 - k * 1.2,
        0.48,
        7 - k * 1.1,
        k === 0 ? region.color : i === 0 ? '#99bddb' : steel,
      )
    box(2, h + 2.2, 0, 0.2, 3, 0.2, steel)
    box(2, h + 3.8, 0, 0.39, 0.39, 0.39, region.color)
    finish(g)
    solid(x, z, 8, 7.8)
    if (!villages[i]) {
      const dx = 5 * Math.sin(g.rotation.y),
        dz = 5 * Math.cos(g.rotation.y)
      const site = { x: x + dx, z: z + dz, name, color: region.color }
      // Witnesses stay at their counters and stream with the village lot.
      const speaker = robotModel(['Medic', 'Engineer', 'Courier', 'Scout'][i], i)
      speaker.position.set(0, 0, 4.65)
      speaker.rotation.y = Math.PI
      g.add(speaker)
      site.speaker = speaker
      villages[i] = site
      panel(g, 0, 4.4, 3.8, 8, 1.55, region.color, name.toUpperCase())
      glow(g, 0, 3, 4, 8, 4, region.color)
    }
  }
}

const templates = regions.map((r, i) => [0, 1, 2].map((n) => terrainModel(i, n)))
const wilderness = []
for (let i = 0; i < 3400; i++) {
  const x = Math.floor(roll() * 790) - 395,
    z = Math.floor(roll() * 790) - 395
  if (Math.max(Math.abs(x), Math.abs(z)) < 249) continue
  const region = regionAt(x, z),
    index = regions.indexOf(region)
  if (dist({ x, z }, region) < 21) continue
  const variant = Math.floor(roll() * 3),
    size = 0.54 + roll() * 0.8
  const radius =
    [
      [5, 0.62, 0.62],
      [4, 2.6, 4],
      [2.46, 2.46, 2.46],
      [2.35, 2.35, 2.35],
    ][index][variant] * size
  if (roadDistance(x, z) < radius + 11 || !clear(x, z, radius + 1.6)) continue
  const g = templates[index][variant].clone()
  g.rotation.y = roll() * Math.PI
  g.position.set(x, 0, z)
  g.scale.setScalar(size)
  scene.add(g)
  wilderness.push({ x, z, g })
  surfaceMesh(solid(x, z, 0, 0, radius),g.children[0])
}
for (let z = -275; z <= 275; z += 50) {
  const x = 374 + Math.round(roll() * 10)
  if (!clear(x, z, 3)) continue
  const g = lot(x, z)
  box(0, 5, 0, 0.87, 10, 0.87, steel)
  box(0, 1, 0, 2, 2, 2, gold)
  finish(g)
  rotor(g, 0, 10, 1)
  solid(x, z, 2, 2).walkTop=10
}
function animateFrontier(t, p) {
  for (let blade of rotors) blade.rotation.z = t * 0.86
  for (let beacon of beacons) beacon.rotation.y = t * 0.66
  for (let item of wilderness) {
    const x = item.x - p.x,
      z = item.z - p.z
    item.g.visible =
      Math.abs(x) < 53 && Math.abs(z) < 53 && !(z > 0 && z < 5 && Math.abs(x - z * 0.2) < 1.9)
  }
}
// Service aprons and lighting make the radio posts visible from the highway.
for (const region of regions) {
  const { x, z } = relayPoint(region)
  const g = lot(x, z)
  for (let n = -4; n <= 4; n++) {
    for (let j = -4; j <= 3; j++) box(n, 0.019, j, 0.97, 0.038, 0.97, (n + j) % 2 ? dark : '#202b45')
  }
  for (let s of [-1, 1]) {
    box(4.5 * s, 0.05, 0, 0.14, 0.08, 7.8, region.color)
    box(4.5 * s, 1.3, -4, 0.23, 2.6, 0.24, steel)
    box(4.5 * s, 2.95, -4, 0.27, 1, 0.28, region.color)
    glow(g, 4.5 * s, 2.8, -4, 4, 4, region.color)
  }
  for (let k = 0; k < 8; k++) box(-3.5 + k, 0.06, 3.8, 0.53, 0.08, 0.28, region.color)
  finish(g)
  const index = regions.indexOf(region)
  for (const [a, b] of [
    [7, -6],
    [11, -4],
    [9, 0],
    [6, 4],
    [12, 7],
    [-8, -5],
    [-10, 1],
    [-9, -10],
  ]) {
    const u = x + a,
      v = z + b
    if (roadDistance(u, v) < 8 || !clear(u, v, 2.3)) continue
    const prop = templates[index][index === 1 ? 1 : 2].clone()
    prop.scale.setScalar(0.78)
    prop.position.set(a, 0, b)
    g.add(prop)
    surfaceMesh(solid(u, v, 0, 0, index === 0 ? 0.6 : 1.75),prop.children[0])
  }
}

// Set houses back from the curved roads, with their doors facing the local tangent.
// Use round hulls to leave clearance at the corners of rotated lots.
export const addresses = []
for (const path of feederRoads) {
  for (let j = 2; j < path.length - 2; j += 4) {
    const at = path[j],
      next = path[j + 1]
    const angle = Math.atan2(next.z - at.z, next.x - at.x)
    for (let s of [-1, 1]) {
      const nx = Math.sin(angle) * s,
        nz = -Math.cos(angle) * s
      const x = at.x + nx * 13.8,
        z = at.z + nz * 13.8
      if (
        Math.max(Math.abs(x), Math.abs(z)) < 246 ||
        !dry(x, z, 6) ||
        !clear(x, z, 5.6) ||
        roadDistance(x, z) < 12.4
      )
        continue
      if (regions.some((r) => dist(r, { x, z }) < 29) || villages.some((v) => dist(v, { x, z }) < 15))
        continue
      if (ring.some((v) => dist(v, { x, z }) < 18)) continue
      if (!clear(x - 6 * nx, z - 6 * nz, 1.6)) continue
      const plan = lotPlan(x, z),
        g = lot(x, z, true)
      g.rotation.y = Math.atan2(-nx, -nz)
      const h = plan.random() < 0.54 ? 2 : plan.random() < 0.65 ? 3 : 5
      const w = 5.75 + plan.random() * 1.74
      buildings.register(g, w / 2 + 0.5, 3, h * 2.52 + 2,foundation(g,w,5.6,h*2.52+.18))
      const color = regionAt(x, z).color
      for (let k = 0; k < h; k++) {
        const u = Math.sin(j + k * 3) * 0.51,
          y = k * 2.52
        box(u, y + 1.23, 0, w, 2.46, 5.4, k % 2 ? plan.pigment : dark)
        box(u, y + 2.42, 0, w + 0.34, 0.25, 5.98, steel)
        box(u, y + 2.28, 2.89, w + 0.14, 0.12, 0.17, color)
        for (let i = -2; i <= 2; i++) {
          box(u + i * 1.1, y + 1.35, 2.74, 0.94, 1.26, 0.14, ink)
          box(u + i * 1.1, y + 1.39, 2.84, 0.77, 0.91, 0.08, plan.random() < 0.52 ? plan.lamp : steel)
        }
        if (k > 0 && k % 2) {
          box(u, y + 0.1, 3.35, w * 0.71, 0.18, 1.54, ink)
          for (let i = -2; i <= 2; i++) box(u + i * 0.9, y + 0.56, 4.05, 0.08, 0.91, 0.08, steel)
          box(u, y + 1, 4.05, w * 0.7, 0.1, 0.1, plan.lamp)
        }
      }
      box(0, 1.12, 2.96, 1.65, 2.24, 0.12, ink)
      box(0, 2.31, 3.22, 2.1, 0.14, 1.09, plan.lamp)
      box(0, 0.1, 3.82, 1.93, 0.19, 1.85, steel)
      for (let k = 0; k < 4; k++) box(0, 0.05, 4.85 + k * 0.42, 1.42, 0.06, 0.18, color)
      for (let k = -1; k <= 1; k++) box(k * 1.68, h * 2.52 + 0.08, 0, 1.48, 0.21, 4.12, ink)
      box(-1.6, h * 2.52 + 1, 1, 0.09, 2, 0.09, steel)
      box(-1.6, h * 2.52 + 2, 1, 0.19, 0.26, 0.19, pink)
      finish(g)
      solid(x, z, 0, 0, 4.62)
      addresses.push({
        x: x - nx * 6.6,
        z: z - nz * 6.6,
        name: 'Unit ' + (addresses.length + 1) + ' • ' + regionAt(x, z).name,
      })
    }
  }
}

// Batch roadside tufts and stones by cell for frustum culling.
for (let ix = -10; ix < 10; ix++)
  for (let iz = -10; iz < 10; iz++) {
    if (ix >= -6 && ix < 6 && iz >= -6 && iz < 6) continue
    const rocks = []
    for (let k = 0; k < 50; k++) {
      const x = (ix + roll()) * 40,
        z = (iz + roll()) * 40
      const index = regions.indexOf(regionAt(x, z))
      if (index < 0 || sea(x, z) || roadDistance(x, z) < 6.8) continue
      for (let j = 0; j < 3; j++) {
        const h = (0.12 + roll() * 0.64) * (index === 2 ? 1.8 : 1)
        const w = index === 2 ? 0.11 : 0.14 + roll() * 0.52
        const color = [
          ['#92c4df', '#537793'],
          ['#da6b30', '#874333'],
          ['#33ba8c', '#0a6e66'],
          ['#8855be', '#4c568b'],
        ][index][j % 2]
        rocks.push({ x: x + j * 0.28, z: z + roll() * 0.58, h, w, color })
      }
    }
    if (!rocks.length) continue
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), rocks.length)
    const matrix = new T.Matrix4()
    rocks.forEach(({ x, z, h, w, color }, i) => {
      mesh.setMatrixAt(i, matrix.makeScale(w, h, w).setPosition(x, h / 2, z))
      mesh.setColorAt(i, new T.Color(color))
    })
    scene.add(mesh)
  }

// The Night Crew's Talon folds its two lift fans against the hull when parked.
export const finishes = [
  ['Ultraviolet', '#8336e9', '#51ffff'],
  ['Hotwire', '#ff3058', '#ffe178'],
  ['Glacier', '#cfedff', '#178dff'],
  ['Viper', '#16b589', '#caff32'],
]
const talonBodies = new Map()
function chassis(index) {
  if (talonBodies.has(index)) return talonBodies.get(index)
  const [, paint, accent] = finishes[index]
  const hull = voxels(0.135, (f) => {
    f(-6, 2, -16, 12, 5, 33, ink)
    f(-5, 5, -18, 10, 3, 33, paint)
    for (let s of [-1, 1]) {
      const flank = s < 0 ? -8 : 5
      f(flank, 3, -14, 3, 5, 29, dark)
      f(flank, 7, -14, 3, 2, 27, paint)
      f(flank, 5, -15, 3, 1, 29, accent)
      f(flank, 7, -16, 3, 1, 2, '#eeffff')
      f(flank, 8, 7, 3, 4, 8, steel)
      for (let z of [-11, 11]) {
        const x = s < 0 ? -9 : 7
        f(x, 1, z - 3, 2, 5, 6, ink)
        f(x, 0, z - 2, 2, 7, 4, ink)
        f(x, 2, z - 2, 2, 3, 4, steel)
        f(x, 3, z - 1, 2, 1, 2, accent)
      }
      for (let i = 0; i < 5; i++) {
        f(s < 0 ? -7 : 6, 10 + i, 10 + i, 1, 2, 5, paint)
        f(s < 0 ? -7 : 6, 11 + i, 13 + i, 1, 1, 2, accent)
      }
    }
    for (let i = 0; i < 5; i++) {
      f(-5, 8 + i, -12 + i * 2, 10, 1, 19 - i * 2, '#101932')
      f(-4, 8 + i, -12 + i * 2, 8, 1, 1, i % 2 ? '#255078' : '#4291bb')
    }
    f(-5, 13, -3, 10, 1, 8, paint)
    f(-2, 14, -3, 4, 1, 7, ink)
    f(-1, 15, -3, 2, 1, 5, accent)
    f(-5, 8, 7, 10, 2, 9, steel)
    for (let i = 0; i < 4; i++) f(-4, 10, 8 + 2 * i, 8, 1, 1, ink)
    f(-6, 5, 16, 12, 1, 1, pink)
    f(-2, 8, -17, 4, 1, 5, ink)
    f(-1, 9, -16, 2, 1, 3, accent)
  })
  const fan = voxels(0.11, (f) => {
    f(-3, -1, -5, 6, 2, 10, dark)
    f(-4, -1, -3, 8, 2, 6, steel)
    f(-3, 1, -3, 6, 1, 6, accent)
    f(-2, 1, -2, 4, 1, 4, ink)
    f(-1, 2, -1, 2, 1, 2, paint)
  })
  talonBodies.set(index, { hull, fan })
  return { hull, fan }
}
export function fitTalon(car, index) {
  const { hull, fan } = chassis(index)
  car.g.children[0].geometry = hull.geometry
  for (let rotor of car.fans) rotor.geometry = fan.geometry
  car.finish = index
}
export function makeTalon(x, z, index) {
  const car = vehicle(x, z, 'Talon', 0)
  car.taken = true
  car.canFly = true
  car.sensor.visible = false
  car.fans = []
  for (let side of [-1, 1]) {
    const fan = chassis(index).fan.clone()
    car.fans.push(fan)
    car.g.add(fan)
    glow(fan, 0, -0.17, 0, 1.9, 1.9, cyan, 0.63)
  }
  fitTalon(car, index)
  return car
}
export function animateTalon(car, t) {
  const blend = (car.altitude || 0) / 4.2
  const dt = Math.max(0, Math.min(.1, t - (car.rotorTime ?? t)))
  car.rotorTime = t
  car.rotorPhase = ((car.rotorPhase || 0) + dt * (blend * 16 + Math.abs(car.climb || 0))) % (Math.PI * 2)
  if (!blend) car.rotorPhase = Math.atan2(Math.sin(car.rotorPhase), Math.cos(car.rotorPhase)) * Math.exp(-dt * 9)
  car.fans.forEach((f, i) => {
    const s = i ? 1 : -1
    f.position.set((1.05 + blend * 0.54) * s, 0.98 + 0.11 * Math.sin(t * 5) * blend, 0.24)
    f.rotation.set(0, s * car.rotorPhase, (s * (1 - blend) * Math.PI) / 2, 'ZXY')
  })
}
export const den = { x: 10, z: 25, name: 'Night Crew', id: 8 }
const workshop = lot(den.x, den.z)
detail(workshop,2.4,0,.92,2.24,2.42)
box(2.5, 1.12, 0, 0.62, 2.24, 2.1, dark)
box(2.5, 2.3, 0, 0.8, 0.24, 2.24, cyan)
box(2.1, 1.35, 0, 0.3, 0.85, 1.1, violet)
for (let i = 0; i < 3; i++) box(0.65 - i * 0.65, 0.05, 0, 0.26, 0.055, 2.2 - i * 0.5, cyan)
finish(workshop)
den.entrance=slidingEntrance(workshop,2.87,0,0,Math.PI/2)
den.entrance.scale.y=.74
den.approach={x:den.x+3.45,z:den.z}
panel(workshop, 2.55, 3.2, 0, 3.9, 0.94, cyan, 'CREW  //  09')
glow(workshop, 2.3, 2.4, 0, 5, 4, cyan)
function buildDen() {
  box(0, -0.17, 0, 16, 0.34, 14, ink)
  for (let i = -7; i <= 7; i++) box(i, 0.02, 0, 0.035, 0.02, 14, steel)
  for (let i = -6; i <= 6; i++) box(0, 0.02, i, 16, 0.02, 0.035, steel)
  box(0, 2.5, -7, 16, 5, 0.3, dark)
  box(-8, 2.5, 0, 0.3, 5, 14, dark)
  for (let s of [-1, 1]) {
    box(5.6 * s, 2.4, -6.5, 0.4, 4.8, 0.4, violet)
    box(5.5 * s, 1.1, -3.6, 3, 2.2, 2, steel)
    for (let j = 0; j < 4; j++) box(5.5 * s, j * 0.43 + 0.33, -2.58, 2.56, 0.26, 0.11, ink)
    box(5.5 * s, 2.3, -3.6, 3.1, 0.14, 2.1, pink)
  }
  for (let i = 0; i < 4; i++) box(-7.73, 3, i * 2.7 - 5, 0.14, 3, 0.13, cyan)
  box(0, 0.65, -3.8, 6, 1.3, 1, dark)
  box(0, 1.35, -3.8, 6.1, 0.09, 1.2, cyan)
  box(0, 0.05, 6, 3, 0.04, 1, cyan)
  for (let k = 0; k < 4; k++) box(5.5, 0.4 + k * 0.27, 2, 1.3, 0.16, 3.44, steel)
  counterDetails(8, cyan)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (4.36 + j * 0.29)
      box(x, 2.1, -6.61, 0.22, 4.2, 0.25, j % 2 ? steel : '#9f385f')
      for (let y = 1; y < 4; y++) box(x, y, -6.58, 0.25, 0.16, 0.32, ink)
    }
    for (let k = 0; k < 12; k++) {
      const x = s * (4.32 + (k % 4) * 0.52),
        y = 2.55 + 0.41 * Math.floor(k / 4)
      box(x, y, -4.18, 0.49, 0.39, 0.45, ink)
      box(x, y, -3.93, 0.44, 0.31, 0.09, k % 3 ? steel : '#ac4361')
      box(x, y, -3.87, 0.21, 0.062, 0.03, k % 5 ? '#ffd881' : cyan)
    }
    for (let k = 0; k < 5; k++) {
      const x = s * (4.58 + k * 0.36)
      box(x, 2.64, -3.24, 0.3, 0.55, 0.31, ink)
      box(x, 2.64, -3.24, 0.31, 0.25, 0.32, [cyan, pink, gold, violet, blue][k])
      box(x, 2.97, -3.24, 0.15, 0.13, 0.18, steel)
    }
    for (let k = 0; k < 13; k++)
      box(s * 3.47, 0.038, k * 0.73 - 3.4, 0.64, 0.04, 0.32, k % 3 ? gold : steel, 0.32 * s)
    for (let j = 0; j < 4; j++) box(s * 5.5, 0.37 + j * 0.43, -2.5, 1.07, 0.062, 0.095, '#95a4be')
    box(s * 4.02, 2.55, -6.64, 0.086, 4.57, 0.14, cyan)
    glow(room, s * 4.1, 2.5, -5.7, 4.8, 5, violet)
  }
  for (let i = -16; i <= 16; i++) {
    box(i * 0.23, 4.63, -6.69, 0.13, 0.14, 0.12, i % 3 ? steel : gold)
    box(i * 0.23, 2.63, -6.69, 0.2, 0.06, 0.17, i % 3 ? cyan : blue)
  }
  for (let i = -20; i <= 20; i++) box(i * 0.14, 0.69, -3.27, 0.086, 0.79, 0.05, i % 3 ? steel : ink)
  box(0, 0.68, -3.19, 1.87, 0.62, 0.16, ink)
  for (let k = -3; k <= 3; k++)
    box(k * 0.22, 0.73, -3.08, 0.12, 0.11 + 0.37 * Math.abs(Math.cos(k)), 0.08, k % 2 ? gold : pink)
  box(0, 1.425, -3.8, 5.91, 0.068, 1.07, '#313958')
  for (let k = -4; k <= 4; k++) box(k * 0.21, 1.478, -3.9, 0.13, 0.051, 0.37, k % 3 ? ink : gold)
  finish(room)
  panel(room, 0, 3.56, -6.76, 8, 1.64, cyan, 'NIGHT CREW')
  glow(room, 0, 3, -6, 9, 6, violet)
  if (!models.has('pip')) models.set('pip', robotModel('Scout', 1))
  const mech = models.get('pip').clone()
  mech.position.set(0, 0, -5.2)
  mech.rotation.y = Math.PI
  room.add(mech)
}

// A precinct skimmer with a pair of counter-rotating, shielded fans.
export function makeWarden() {
  const g = new T.Group()
  box(0, 0, 0, 1.35, 0.72, 1.22, ink)
  box(0, 0.41, 0, 1, 0.18, 1, steel)
  box(0, 0, -0.63, 1.1, 0.22, 0.07, pink)
  box(0, -0.44, -0.24, 0.54, 0.22, 0.54, blue)
  const rotors = []
  for (let side of [-1, 1]) {
    const c = side === 1 ? pink : cyan
    box(1.3 * side, 0.03, 0, 1.5, 0.15, 0.4, steel)
    box(0.45 * side, 0.54, 0, 0.4, 0.14, 0.27, c)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      box(1.54 * side + 0.74 * Math.sin(a), 0.22, 0.74 * Math.cos(a), 0.62, 0.28, 0.14, i % 4 ? dark : c, a)
    }
    glow(g, 0.45 * side, 0.6, 0, 2.1, 2.1, c)
  }
  finish(g)
  for (let side of [-1, 1]) {
    for (let i = 0; i < 2; i++) box(0, 0, 0, 1.36, 0.1, 0.15, steel, (i * Math.PI) / 2)
    const rotor = finish(g)
    rotor.position.set(side * 1.54, 0.21, 0)
    rotors.push(rotor)
  }
  const warning = new T.Mesh(
    new T.RingGeometry(3.1, 3.38, 32),
    new T.MeshBasicMaterial({ color: 0xff3060, side: T.DoubleSide }),
  )
  warning.rotation.x = -Math.PI / 2
  g.visible = warning.visible = false
  scene.add(g, warning)
  return { g, warning, rotors }
}

export const vaultDoor = { x: 106, z: 32.6 }
const coldStore = lot(vaultDoor.x, vaultDoor.z)
box(0, 1.9, -2.14, 6, 3.8, 0.47, steel)
box(0, 1.8, -1.85, 4, 3.6, 0.18, ink)
for (let i = 0; i < 8; i++) box(0, 0.27 + i * 0.42, -1.7, 3.85, 0.32, 0.19, dark)
for (let s of [-1, 1]) {
  box(2.36 * s, 1.9, -1.77, 0.4, 3.8, 0.44, blue)
  box(2.36 * s, 2, -1.53, 0.14, 3, 0.12, cyan)
  for (let i = 0; i < 5; i++) box(s * (i * 0.38 + 0.29), 0.04, -0.24, 0.15, 0.06, 0.64, gold, Math.PI * 0.2)
}
box(0, 3.95, -1.86, 6.6, 0.32, 1.3, ink)
box(0, 3.73, -1.26, 6.6, 0.09, 0.16, cyan)
box(0, 1.85, -1.54, 0.8, 0.8, 0.24, blue)
box(0, 1.85, -1.35, 0.44, 0.44, 0.19, cyan)
finish(coldStore)
panel(coldStore, 0, 4.7, -1.76, 6.2, 1.27, cyan, 'VAULT   //   09')
glow(coldStore, 0, 2.1, -0.8, 5, 4, blue)

// Municipal scrubbers, parcel drones and a radio co-pilot. Geometry is shared.
function serviceUnit(flying) {
  const g = new T.Group()
  box(0, 0.52, 0, 1.04, 0.55, 0.88, flying ? gold : '#00c5b1')
  box(0, 0.85, 0, 0.79, 0.19, 0.68, steel)
  box(0, 0.62, -0.46, 0.86, 0.27, 0.12, ink)
  for (const s of [-1, 1]) {
    box(0.2 * s, 0.62, -0.54, 0.12, 0.15, 0.08, cyan)
    if (flying) {
      box(s * 0.73, 0.62, 0, 0.53, 0.2, 0.26, steel)
      add(new T.CylinderGeometry(0.39, 0.32, 0.21, 8), dark, s * 0.98, 0.73, 0)
      add(new T.CylinderGeometry(0.28, 0.28, 0.05, 8), cyan, s * 0.98, 0.86, 0)
    } else {
      box(0.49 * s, 0.27, 0, 0.22, 0.46, 0.99, ink)
      box(0.43 * s, 0.24, -0.56, 0.35, 0.08, 0.28, gold)
    }
  }
  finish(g)
  glow(g, 0, 0.58, -0.54, 1.08, 0.72, cyan)
  return g
}
export const courierDrone = serviceUnit(true)
scene.add(courierDrone)
courierDrone.visible = false
// District transit signs face up towards the orthographic camera.
const neighborhoodNames = [
  'FROST DOCKS',
  'RED TEMPLE',
  'VOLT PARK',
  'WEST STACK',
  'KAIRO HEIGHTS',
  'JUNO STRIP',
  'LOW TIDE',
  'SOUTH LOOP',
  'RUBY PORT',
]
const routeColors = [
  '#8cffff',
  '#ff394b',
  '#c4ff55',
  '#ff8a36',
  '#46dbff',
  '#ff4ef6',
  '#3bedbc',
  '#ffe15e',
  '#fa455a',
]
let stall = 0
for (const { x, z, angle, side, r } of curbs(54)) {
  const zone = (x > 80 ? 2 : x < -80 ? 0 : 1) + (z > 80 ? 6 : z < -80 ? 0 : 3)
  const tint = routeColors[zone]
  if (!clear(x, z, 2.1) || Math.hypot(x, z) < 20 || places.some((p) => Math.hypot(x - p.x, z - p.z) < 4))
    continue
  const g = lot(x, z)
  g.userData.curb=true
  g.rotation.y = angle - (side * Math.PI) / 2
  if (stall++ % 3 === 0) {
    panel(g, 0, 0.068, r + 1.6, 7.8, 1.56, tint, neighborhoodNames[zone], 0, 'paint')
    g.children.at(-1).rotation.x = -Math.PI / 2
  }
  for (let k = -6; k <= 6; k++) box(k * 0.62, 0.055, 1.88, 0.37, 0.045, 0.16, k % 3 ? tint : ink)
  const u = 0,
    v = 0
  if (zone === 1 || zone === 5 || zone === 4) {
    // Street food stalls with slatted sun shades.
    detail(g,0,0,4,1.3,2.84)
    box(u, 0.52, v, 3.8, 1, 1.24, dark)
    box(u, 1.07, v, 4, 0.09, 1.3, tint)
    for (let s of [-1, 1]) box(u + 1.73 * s, 1.89, v, 0.1, 1.65, 0.12, steel)
    for (let k = 0; k < 9; k++) {
      box(u - 1.76 + k * 0.44, 2.77, v, 0.43, 0.13, 1.98, k % 2 ? tint : ink)
      box(u - 1.76 + k * 0.44, 2.58, v + 0.91, 0.43, 0.31, 0.14, k % 2 ? tint : dark)
    }
    glow(g, u, 1.66, v, 4, 3, tint)
  } else if (zone === 2 || zone === 6) {
    for (let k = 0; k < 3; k++) {
      const dx = u + k * 1.34
      detail(g,dx,0,1.32,1.32,2.44)
      box(dx, 0.43, v, 1.3, 0.82, 1.3, steel)
      for (let l = 0; l < 3; l++)
        box(
          dx,
          1.1 + l * 0.52,
          v,
          1.57 - 0.33 * l,
          0.6,
          1.57 - 0.33 * l,
          l === 2 ? tint : '#00775e',
          l * 0.3,
        )
    }
  } else {
    for (let k = 0; k < 3; k++) {
      const dx = u + k * 1.35
      detail(g,dx,0,1.22,1.22,1.29)
      box(dx, 0.58, v, 1.22, 1.12, 1.22, steel)
      box(dx, 1.18, v, 1.2, 0.09, 1.22, ink)
      box(dx, 1.25, v, 0.91, 0.08, 0.23, tint)
    }
  }
  finish(g)
}

// Lamps, stalls and utilities sample the same curbs at different intervals.
// Reserve each occupied frontage once, including the ends of angled rows.
export function reserveStreet(grid,parking,stairs) {
  const close=(a,b,r)=>Math.abs(a.x-b.x)<r && Math.abs(a.z-b.z)<r && dist(a,b)<r
  const bays=parking.flatMap(([,x,z])=>[{x:x-3,z},{x:x+3,z}])
  const keepClear=(p,r)=>grid.some(s=>close(p,s,r+1.1)) ||
    places.some(s=>close(p,s,r+1.2)) || bays.some(s=>close(p,s,r+2.7)) ||
    stairs.some(s=>close(p,{x:s.x,z:s.foot},r+1.6))
  for(let i=fixtures.length-1;i>=0;i--){
    const pole=fixtures[i]
    if(!keepClear(pole,.21))continue
    scene.remove(pole.g)
    fixtures.splice(i,1)
  }
  for(const cart of props){
    if(!stairs.some(s=>close(cart,{x:s.x,z:s.foot},2.1)))continue
    for(const delta of [-3,3,-5,5]){
      const spot={x:cart.x,z:cart.z+delta}
      if(!clear(spot.x,spot.z,1) || keepClear(spot,1) || margin(spot.x,spot.z)<.85 ||
        props.some(p=>close(p,spot,1.55)) || fixtures.some(p=>close(p,spot,1.1)))continue
      cart.g.position.z=cart.z=spot.z
      break
    }
  }
  const omit=new Set()
  for(const item of streetDetails){
    if(!item.curb)continue
    const radius=Math.hypot(item.w,item.d)/2
    if(keepClear(item,radius) || margin(item.x,item.z)<.88 ||
      viaducts.some(n=>deckHeight(item.z,n)>0 && Math.abs(item.x-deckX(n,item.z))<10) ||
      fixtures.some(p=>close(p,item,radius+.24)) || props.some(p=>close(p,item,radius+.74)))
      omit.add(item.curb)
  }
  for(const g of omit)scene.remove(g)
  for(let i=lots.length-1;i>=0;i--)if(omit.has(lots[i].g))lots.splice(i,1)
  for(let i=streetDetails.length-1;i>=0;i--)if(omit.has(streetDetails[i].curb))streetDetails.splice(i,1)
  for(const {x,z} of grid)streetDetails.push({x,z,w:1.2,d:1,top:2.4,cabinet:true})
}

import {buildRanges} from './outlands.js'
buildRanges({lot,box,finish,panel,glow,buildings,robotModel})
