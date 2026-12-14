import * as T from 'three'
import { scene, voxels, robotModel, stride } from './world.js'
import { unit } from './render-grid.js'

const colors = { fire: '#ff4029', grid: '#ffb421', road: '#ffb421', medical: '#32ffd4' }
const models = new Map()
function equipment(kind) {
  if (models.has(kind)) return models.get(kind)
  const color = colors[kind],
    ink = '#16253e',
    white = '#e1ffff'
  const craft = voxels(0.12, (f) => {
    f(-7, -3, -14, 14, 7, 28, ink)
    f(-8, -2, -13, 16, 6, 26, color)
    f(-7, 4, -12, 14, 4, 10, ink)
    f(-6, 4, -13, 12, 3, 1, '#58d4fa')
    f(-7, 8, -12, 14, 1, 11, white)
    for (const s of [-1, 1]) {
      f(s < 0 ? -9 : 7, 0, -12, 2, 2, 24, white)
      for (const z of [-11, 5]) {
        f(s * 11 - 4, 0, z, 8, 2, 7, ink)
        f(s * 11 - 3, -1, z + 1, 6, 4, 5, '#546681')
        f(s * 11 - 2, -2, z + 2, 4, 1, 3, '#71faff')
      }
    }
    f(-6, 4, 0, 12, 1, 12, ink)
    f(-4, 5, 5, 8, 1, 2, color)
    if (kind !== 'road') f(-1, 5, 2, 2, 1, 8, color)
    if (kind === 'fire') for (const s of [-1, 1]) f(s * 5 - 1, 5, -2, 2, 2, 15, white)
  })
  const worker = robotModel(kind === 'medical' ? 'Medic' : 'Engineer', 1, ['', color, '#fff484'])
  if (kind === 'fire')
    worker.children[5].add(
      voxels(0.1, (f) => {
        f(-5, 5, -5, 10, 1, 10, '#fff467')
        f(-4, 6, -4, 8, 3, 8, color)
        f(-1, 6, -5, 2, 3, 2, white)
      }),
    )
  const model = { craft, worker }
  models.set(kind, model)
  return model
}

// Allocate visuals only for visible calls. Reuse them across dispatches.
const pool = []
function acquire(kind) {
  let view = pool.find((v) => !v.used && v.kind === kind)
  if (!view) {
    const model = equipment(kind)
    const craft = model.craft.clone(),
      g = model.worker.clone()
    const flasher = voxels(0.12, (f) => {
      f(-5, 9, -7, 4, 2, 2, '#ff3151')
      f(1, 9, -7, 4, 2, 2, '#50ebff')
    })
    craft.add(flasher)
    const cable = new T.Mesh(new T.BoxGeometry(0.06, 1, 0.06), new T.MeshBasicMaterial({ color: 0xb8dffa }))
    scene.add(craft, g, cable)
    view = { kind, craft, g, cable, flasher, phase: 0 }
    pool.push(view)
  }
  view.used = true
  return view
}
let pixels, pose, tint
function cube(x, y, z, size, color) {
  if (!pixels) {
    pixels = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 640)
    pixels.frustumCulled = false
    pixels.count = 0
    scene.add(pixels)
    pose = new T.Object3D()
    tint = new T.Color()
  }
  const i = pixels.count
  if (i >= 640) return
  const snap = (n) => Math.round(n / unit) * unit
  pose.position.set(snap(x), snap(y), snap(z))
  pose.scale.setScalar(Math.max(unit, snap(size)))
  pose.updateMatrix()
  pixels.setMatrixAt(i, pose.matrix)
  pixels.setColorAt(i, tint.setHex(color))
  pixels.count++
}
function flame(call, t) {
  const high = call.facade,
    base = high ? 1.1 : 1.35
  const height = Math.min(1, call.strength * 1.6)
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      phase = (i * 0.373 + t * 1.48) % 1
    const radius = (high ? 1.75 : 1.25) * (1 - phase * 0.75)
    cube(
      call.x + Math.sin(a) * radius,
      base + phase * (high ? 4.7 : 2.9) * height,
      call.z + Math.cos(a) * radius,
      (0.72 - 0.4 * phase) * height,
      phase < 0.26 ? 0xffef82 : phase < 0.7 ? 0xff891c : 0xf83826,
    )
  }
  for (let i = 0; i < 15; i++) {
    const age = (i * 0.323 + t * 0.28) % 1
    cube(
      call.x + Math.sin(i * 18 + age) * 0.86 + age * 2,
      base + height * 2 + age * 6,
      call.z + Math.cos(i * 13) * 0.92,
      (0.55 + age * 0.64) * (1 - age ** 5),
      i % 2 ? 0x433e59 : 0x626079,
    )
  }
}
export function hideCrew(call) {
  const v = call.view
  if (!v) return
  v.used = v.g.visible = v.craft.visible = v.cable.visible = false
  call.view = null
}
function showCrew(call, t) {
  const v = (call.view ??= acquire(call.kind))
  const { craft, g, cable, flasher } = v,
    { x, y, z, drop } = call.flight
  craft.visible = true
  flasher.visible = Math.sin(t * 16) > 0
  craft.position.set(x, y + 0.12 * Math.sin(t * 3), z)
  craft.rotation.y = call.heading
  craft.rotation.z = 0.05 * Math.sin(t * 3)
  g.visible = cable.visible = drop > 0
  if (!g.visible) return
  const foot = (y - 2.6) * (1 - drop)
  g.position.set(x, foot, z)
  g.rotation.y = Math.atan2(x - call.x, z - call.z)
  stride(v, 0, 0.02)
  cable.visible = drop < 1
  cable.position.set(x, (foot + 1.9 + y) / 2, z)
  cable.scale.y = Math.max(0.1, y - foot - 1.9)
  if (drop < 1) return
  const fire = call.kind === 'fire'
  g.children[4].rotation.x = fire ? 1.45 : 1.1 + 0.44 * Math.sin(t * 8)
  g.children[2].rotation.x = fire ? 1.32 : 0.55
  if (fire) {
    for (let i = 0; i < 23; i++) {
      const u = (i / 23 + t * 1.8) % 1
      cube(
        x + (call.x - x) * u,
        1.55 + u * (call.facade ? 1.5 : 0) + 2.4 * u * (1 - u),
        z + (call.z - z) * u + 0.12 * Math.sin(t * 12 + i),
        0.16 + u * 0.14,
        i % 3 ? 0x75daff : 0xf0ffff,
      )
    }
  } else
    for (let i = 0; i < 8; i++) {
      cube(
        call.x + 0.55 * Math.sin(i * 5 + t * 9),
        0.25 + ((i * 0.27 + t * 2) % 1),
        call.z + 0.55 * Math.cos(i * 3 + t * 5),
        0.17,
        i % 2 ? 0x8cffff : 0xffe57a,
      )
    }
}
export function drawResponse(calls, t, p, hidden) {
  if (pixels) pixels.count = 0
  for (const call of calls) {
    if (hidden || Math.hypot(p.x - call.x, p.z - call.z) > 55) {
      hideCrew(call)
      continue
    }
    if (call.kind === 'fire' && !call.done) flame(call, t)
    if (call.flight) showCrew(call, t)
  }
  if (pixels) {
    pixels.instanceMatrix.needsUpdate = true
    pixels.instanceColor.needsUpdate = true
  }
}
