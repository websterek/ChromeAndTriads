import * as T from 'three'
import { destinations } from './ranges.js'

const names = ['Root lattice', 'Amber seam', 'Sunken garden']
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const cell = (x, z) => Math.round(x) + 128 * Math.round(z)
const stone = new T.BoxGeometry()
// Per-face shading for the unlit pixel pass.
const shades = []
for (let i = 0; i < stone.attributes.normal.count; i++) {
  const n = stone.attributes.normal
  const w = 0.63 + 0.37 * n.getY(i) + 0.15 * n.getZ(i) - 0.12 * n.getX(i)
  shades.push(w, w, w)
}
stone.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
const material = new T.MeshBasicMaterial({ vertexColors: true })

function excavate(id) {
  const scene = new T.Scene()
  scene.background = new T.Color('#08071c')
  const [base, rock, light] = [
    ['#2b4560', '#26556a', '#58ffcb'],
    ['#75394d', '#502844', '#ffb742'],
    ['#42387a', '#342952', '#e586ff'],
  ][id]
  const tiles = new Set(),
    boxes = []
  const box = (...args) => boxes.push(args)
  const line = Array.from({ length: 73 }, (_, i) => {
    const x = i - 36
    return { x, z: Math.round((4 + id) * Math.sin(x * 0.14 + id) + 2 * Math.cos(x * 0.29)) }
  })
  const exits = destinations.filter((s) => s.cave === id).map((site, i) => ({ ...line[i * 72], site }))
  const fork = line[27 + id * 9],
    dir = id === 1 ? 1 : -1
  const branch = Array.from({ length: 19 }, (_, i) => ({
    x: fork.x + Math.round(4 * Math.sin(i * 0.22)),
    z: fork.z + dir * i,
  }))
  const core = branch.at(-1)
  function carve(p, r) {
    for (let u = -r; u <= r; u++)
      for (let v = -r; v <= r; v++) if (u * u + v * v <= r * r) tiles.add(cell(p.x + u, p.z + v))
  }
  line.forEach((p, i) => carve(p, i % 17 < 2 ? 5 : 3))
  branch.forEach((p) => carve(p, 2))
  carve(core, 5)
  exits.forEach((e) => carve(e, 4))
  const height = (x, z) => -4 - 0.24 * Math.round((36 - Math.min(36, Math.abs(x))) * 0.94 + Math.abs(z) * 0.5)
  const noise = (x, z) => Math.abs(Math.sin(x * 108.2 + z * 352.1 + id) * 5467.54) % 1
  for (let x = -44; x <= 44; x++)
    for (let z = -34; z <= 34; z++) {
      const y = height(x, z),
        f = noise(x, z)
      if (tiles.has(cell(x, z))) {
        box(x, y - 0.62, z, 1, 1.24, 1, new T.Color(base).multiplyScalar(0.73 + f * 0.42))
      } else if ([1, -1, 128, -128].some((d) => tiles.has(cell(x, z) + d))) {
        const h = 0.6 + Math.floor(f * 5) * 0.49
        box(x, y + h / 2 - 0.65, z, 1, h + 1.3, 1, rock)
        box(x, y + h, z, 1, 0.16, 1, base)
        if (id === 0 && f > 0.82) {
          for (let j = 0; j < 4; j++)
            box(x + j * 0.18, y + h + 0.35 + j * 0.48, z, 0.54, 0.56, 0.54, j === 3 ? light : '#137e72')
          box(x + 0.56, y + h + 2.2, z, 1.46, 0.18, 1.24, light)
        } else if (id === 2 && f > 0.75) {
          box(x, y + h + 0.68, z, 0.18, 1.4, 0.18, '#66fbd6')
          for (let j = 0; j < 5; j++)
            box(
              x + 0.5 * Math.sin(j * 1.257),
              y + h + 1.5,
              z + 0.5 * Math.cos(j * 1.257),
              0.52,
              0.38,
              0.48,
              light,
            )
          box(x, y + h + 1.6, z, 0.4, 0.4, 0.4, '#ffb680')
        } else if (f > 0.72) {
          for (let j = -1; j <= 1; j++) {
            const len = (j === 0 ? 2 : 1) * f
            box(x + j * 0.3, y + h + len / 2, z, 0.24, len, 0.32, j === 0 ? light : base)
          }
        }
      }
    }
  for (const path of [line, branch])
    path.forEach(({ x, z }, i) => {
      if (i % 3 === 0) box(x, height(x, z) + 0.02, z, 0.38, 0.04, 0.32, path === branch ? '#ffe975' : light)
    })
  for (const { x, z } of exits) {
    const y = height(x, z)
    for (const s of [-1, 1]) box(x + s * 1.35, y + 1.6, z, 0.24, 3.2, 0.24, light)
    for (let j = 0; j < 7; j++) box(x, y + 0.4 * j, z - 1, 2.4, 0.15, 0.25, j % 2 ? '#faf8cf' : '#64768b')
    box(x, y + 3.26, z, 3, 0.32, 0.4, light)
  }
  const blocks = new T.InstancedMesh(stone, material, boxes.length)
  boxes.forEach(([x, y, z, w, h, d, c], i) => {
    blocks.setMatrixAt(i, new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z))
    blocks.setColorAt(i, new T.Color(c))
  })
  const gem = new T.Mesh(stone, new T.MeshBasicMaterial({ color: '#fff378', vertexColors: true }))
  scene.add(blocks, gem)
  return { scene, exits, tiles, core, gem, height, line, branch }
}

export function createCaves({ keys, pixels, data, earn, leave, label, stride, tr }) {
  const levels = [],
    camera = new T.OrthographicCamera(-16, 16, 10, -10, 0.1, 80)
  let trip = null,
    t = 0
  function enter(site, host) {
    const level = (levels[site.cave] ??= excavate(site.cave))
    const start = level.exits.find((e) => e.site === site)
    const g = host.g.clone()
    g.visible = true
    level.scene.add(g)
    trip = {
      ...level,
      viewY: level.height(start.x, start.z),
      x: start.x,
      z: start.z,
      site,
      actor: { g, hero: host.hero, phase: 0 },
    }
    keys.clear()
    label.hidden = false
    pixels.lighting(data.enhanced)
  }
  function exit(site) {
    trip.scene.remove(trip.actor.g)
    trip = null
    keys.clear()
    label.hidden = true
    leave(site)
  }
  function nearby() {
    return trip.exits.find((e) => distance(trip, e) < 2.4)
  }
  function key(code) {
    if (code === 'Escape') return exit(trip.site)
    if (code !== 'KeyE') return
    const door = nearby()
    if (door) return exit(door.site)
    const id = trip.site.cave
    if (distance(trip, trip.core) < 2 && !data.geodes.includes(id)) {
      data.geodes.push(id)
      earn(300)
    }
  }
  function frame(dt) {
    const p = trip,
      id = p.site.cave
    t += dt
    const held = (k, a) => Number(keys.has(k) || keys.has(a))
    const dx = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft')
    const dz = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
    const speed = held('ShiftLeft', 'ShiftRight') ? 9 : 5.5
    const step = (dt * speed) / (Math.hypot(dx, dz) || 1)
    const fits = (x, z) => [-0.3, 0.3].every((u) => [-0.3, 0.3].every((v) => p.tiles.has(cell(x + u, z + v))))
    if (fits(p.x + dx * step, p.z)) p.x += dx * step
    if (fits(p.x, p.z + dz * step)) p.z += dz * step
    const y = p.height(Math.round(p.x), Math.round(p.z))
    const g = p.actor.g
    g.position.set(p.x, y, p.z)
    if (dx || dz) g.rotation.y = Math.atan2(-dx, -dz)
    stride(p.actor, dx || dz ? speed : 0, dt)
    p.gem.visible = !data.geodes.includes(id)
    p.gem.position.set(p.core.x, p.height(p.core.x, p.core.z) + 1.4 + 0.22 * Math.sin(3 * t), p.core.z)
    p.gem.rotation.set(0.7, t, 0.7)
    const w = (10 * innerWidth) / innerHeight
    camera.left = -w
    camera.right = w
    camera.top = 10
    camera.bottom = -10
    p.viewY = T.MathUtils.damp(p.viewY, y, 9, dt)
    camera.position.set(p.x, p.viewY + 26, p.z + 12)
    camera.lookAt(p.x, p.viewY, p.z)
    camera.updateProjectionMatrix()
    pixels.draw(p.scene, camera)
    const door = nearby()
    const hint = door
      ? 'E ↑ ' + door.site.name
      : p.gem.visible
        ? distance(p, p.core) < 2
          ? 'E ◆ ₡300'
          : '◆ ' + tr('Follow gold for a geode')
        : tr('Geode recovered') + '   +₡300'
    label.textContent =
      tr(names[id]) +
      '   ' +
      Math.round(y) +
      ' m   /   ' +
      hint +
      '\n← ' +
      p.exits[0].site.name +
      '    WASD    ' +
      p.exits[1].site.name +
      ' →    /    Esc ↩'
  }
  return {
    get active() {
      return trip
    },
    enter,
    key,
    frame,
  }
}
