import { foundation } from './exteriors.js'
import * as T from 'three'
import { destinations, terraces } from './ranges.js'
import { clear, solid, surfaceMesh } from './layout.js'
import { roadDistance, highways } from './frontier.js'

export function buildRanges({ lot, box, finish, panel, glow, buildings, robotModel }) {
  let seed = 32873
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const ink = '#11162e',
    steel = '#3d4564'
  const reserved = (x, z, r) =>
    destinations.some((s) => Math.hypot(s.x - x, s.z - z) < r + 9) ||
    terraces.some((s) => Math.hypot(s.x - x, s.z - z) < r + 16)
  function house(x, z, h, w, d, color, village = false, pad = false) {
    const g = lot(x, z, true)
    const angle = pad ? 0 : (random() - 0.5) * 1.3
    g.rotation.y = angle
    solid(x, z, w, d, 0, angle)
    const paint = village ? '#985145' : '#373764'
    box(0, h / 2, 0, w * 0.85, h, d * 0.9, ink)
    box(-w * 0.32, h / 2, 0, w * 0.34, h, d, paint)
    for (let y = 1.6; y < h; y += 2.6) {
      box(0, y - 0.8, 0, w, 0.35, d, steel)
      for (let i = 0; i < 5; i++) {
        const c = random() < 0.6 ? color : '#335073'
        box((i - 1) * w * 0.12, y, d * 0.45, w * 0.086, 0.68, 0.1, c)
        box(w * 0.43, y, (i - 2) * d * 0.16, 0.1, 0.76, d * 0.12, c)
      }
    }
    if (!pad) {
      const tiers = village ? 4 : 2
      for (let i = 0; i < tiers; i++)
        box(0.25 * i, h + i * 0.5, 0, w + 1 - i * 0.95, 0.56, d + 1 - i * 0.88, i % 2 ? paint : steel)
      box(-w * 0.26, h + 1.6, 0, w * 0.26, 3, d * 0.4, ink)
      box(-w * 0.26, h + 3.1, 0, w * 0.27, 0.2, d * 0.44, color)
      box(w * 0.26, h + 2.35, 0, 0.16, 4.7, 0.16, steel)
      box(w * 0.26, h + 4.8, 0, 0.24, 0.46, 0.24, color)
    }
    box(0.6, 1.1, d * 0.46, 1.8, 2.2, 0.23, steel)
    box(0.6, 2.3, d * 0.5, 2.5, 0.22, 1, color)
    finish(g)
    const shell=foundation(g,w,d,h+(pad?.56:village?1.78:.78))
    buildings.register(g, w / 2, d / 2, h + (pad ? 0 : 5),shell)
  }
  for (const t of terraces) house(t.x, t.z, t.h - 0.56, 15, 15, t.z < 0 ? '#ff8ed4' : '#63dcff', false, true)
  for (const s of destinations) {
    const { x, z, color, kind } = s
    const g = lot(x, z)
    box(0, 0.04, 0, 6, 0.08, 6, ink)
    for (const sign of [-1, 1]) {
      box(sign * 2.7, 0.09, 0, 0.18, 0.1, 6, color)
      box(sign * 2.45, 2, -2.4, 0.42, 4, 0.45, steel)
      box(sign * 2.45, 2, -2.13, 0.14, 4, 0.1, color)
      glow(g, sign * 2.45, 2, -2, 2, 4, color)
    }
    box(0, 4.3, -2.4, 6, 1.3, 0.55, ink)
    panel(g, 0, 4.3, -2.09, 5.9, 1.2, color, s.name.toUpperCase()).material.side = T.DoubleSide
    if (kind === 'cave') {
      for (let i = -5; i <= 5; i++) {
        const h = 7 - Math.floor(i * i * 0.18) + random()
        box(i, h / 2, -4.5, 1.04, h, 2 + random(), i % 2 ? '#354062' : '#252641')
        if (Math.abs(i) > 2) box(i, h * 0.39, -2, 1.1, h * 0.78, 3, steel)
      }
      box(0, 1.81, -2.89, 4.6, 3.62, 0.25, '#040622')
      for (let i = 0; i < 7; i++) box(0, 0.1 + i * 0.12, -2.52 + i * 0.39, 4, 0.16, 0.39, i % 2 ? steel : ink)
      for (let i = 0; i < 3; i++) box(0, 1.5 + i * 0.48, -2.71, 1 + i * 0.56, 0.15, 0.1, color)
      solid(x, z - 4.1, 10.8, 3.6).walkTop=7
    } else {
      box(0, 1.16, -2.4, 4.8, 2.32, 1, steel)
      box(0, 1.4, -1.88, 4, 1, 0.1, ink)
      for (let i = -2; i <= 2; i++) box(i * 0.72, 1.39, -1.8, 0.33, 0.72, 0.16, i === 0 ? '#fff189' : color)
      box(0, 2.7, -2.1, 6, 0.3, 2.4, color)
      const keeper = robotModel('Resident', destinations.indexOf(s) % 4)
      keeper.position.set(-1.36, 0, -1.28)
      g.add(keeper)
      solid(x, z - 2.4, 5.4, 1).walkTop=2.85
      // Local trades give the three waystations different silhouettes.
      if (s.name === 'Lantern Hollow') {
        for (const side of [-1, 1]) {
          box(side * 4, 3, -2, 0.34, 6, 0.34, steel)
          for (let i = 0; i < 5; i++) {
            const u = side * (4 - i * 0.82),
              y = 6.9 - Math.sin(i * 0.68) * 0.66
            box(u, y, -2, 0.94, 0.13, 0.16, ink)
            box(u, y - 0.62, -2, 0.55, 0.88, 0.55, i % 2 ? color : '#ffc34d')
            box(u, y - 1.09, -2, 0.39, 0.19, 0.39, steel)
          }
        }
      } else if (s.name === 'Kiln Bazaar') {
        box(0, 4.2, -4, 0.64, 8.4, 0.64, steel)
        for (let i = 0; i < 3; i++) {
          const a = (i * 2 * Math.PI) / 3
          for (let j = 1; j <= 6; j++)
            box(
              Math.cos(a) * j * 0.68,
              8.4 + Math.sin(a) * j * 0.68,
              -3,
              0.88,
              0.84,
              0.42,
              j === 6 ? color : steel,
            )
        }
        box(0, 8.4, -3, 1.3, 1.3, 0.9, color)
      } else if (s.name === 'Kite Anchorage') {
        for (let i = 0; i < 3; i++) {
          const u = (i - 1) * 3,
            h = 7 + 2 * i
          box(u, h / 2, -3, 0.14, h, 0.14, steel)
          for (let j = -3; j <= 3; j++)
            box(
              u + 0.12 * j,
              h + j * 0.55,
              -3,
              2.7 - Math.abs(j) * 0.73,
              0.56,
              0.27,
              j % 2 ? color : '#dc4176',
            )
        }
      } else {
        for (let j = 0; j < 20; j++) {
          const a = (j * Math.PI) / 10
          box(
            Math.sin(a) * 3.2,
            6 + 0.5 * Math.cos(a),
            Math.cos(a) * 3.2 - 2,
            1.08,
            0.22,
            0.35,
            j % 5 ? color : '#ffffff',
            a,
          )
        }
      }
    }
    finish(g)
    if (kind === 'cave') continue
    const small = kind === 'village'
    for (let i = 0; i < (small ? 110 : 330); i++) {
      const a = random() * 6.28,
        radius = 14 + random() * (small ? 36 : 68)
      const u = x + radius * Math.cos(a),
        v = z + radius * Math.sin(a)
      const w = 5 + Math.floor(random() * (small ? 4 : 8)),
        d = 5 + Math.floor(random() * 4)
      const r = Math.hypot(w, d) / 2 + 1
      if (reserved(u, v, r) || roadDistance(u, v) < r + 7 || !clear(u, v, r + 1)) continue
      house(
        u,
        v,
        3 + 2.6 * Math.floor(random() * (small ? 2 : 11)),
        w,
        d,
        random() < 0.7 ? color : '#ffca77',
        small,
      )
    }
  }
  // Reuse a handful of branching crowns and wind-cut columns in uneven stands.
  function template(zone, n) {
    const g = new T.Group()
    const h = 4 + n * 2
    if (zone === 1) {
      for (let k = 0; k < h; k++) {
        const w = 2.3 + Math.sin(k * 1.72 + n) * 0.5
        box(k * 0.12, k + 0.5, 0, w, 1, w, k % 3 ? '#763547' : '#b6563b', k * 0.17)
      }
      box(0.12 * h, h, 0, 2.6, 0.24, 2.6, '#ef8e47')
      if (n % 2)
        for (let k = 0; k < 6; k++)
          box(1 + k * 0.5, h + k * 0.55, 0, 0.64, 0.78, 0.62, k === 5 ? '#ffcf55' : steel)
    } else {
      const c = ['#4bffcb', null, '#ff96e4', '#af91ff'][zone]
      const leaf = ['#15738d', null, '#307f69', '#4b488b'][zone]
      box(0, h * 0.45, 0, 0.7, h * 0.9, 0.7, ink)
      box(0.36, h * 0.34, 0.15, 0.06, h * 0.68, 0.13, c)
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4 + n,
          u = Math.sin(a),
          v = Math.cos(a),
          y = h - i * 0.56
        for (let j = 1; j <= 3; j++)
          box(j * u * 0.52, y - 1.6 + j * 0.4, j * v * 0.52, 0.78, 0.65, 0.78, steel)
        box(u * 1.7, y, 1.7 * v, 2.6, 0.55, 2.3, leaf, a)
        box(u * 1.7, y + 0.36, 1.7 * v, 1.65, 0.24, 1.54, i % 2 ? leaf : c, a)
        box(u * 2.6, y - 0.66, v * 2.6, 0.12, 1.37, 0.12, c)
      }
    }
    finish(g)
    return g
  }
  const shapes = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => template(i, j)))
  for (let i = 0; i < 13500; i++) {
    const x = random() * 1090 - 545,
      z = random() * 1090 - 545
    if (Math.max(Math.abs(x), Math.abs(z)) < 377 || !clear(x, z, 2)) continue
    if (
      Math.cos(x * 0.12) + Math.sin(z * 0.09 + x * 0.034) < -0.91 ||
      reserved(x, z, 3) ||
      roadDistance(x, z) < 10
    )
      continue
    const zone = z > 380 ? 2 : x > 390 ? 1 : x < -375 ? 3 : 0
    const n = Math.floor(random() * 4),
      g = lot(x, z, true)
    g.add(shapes[zone][n].clone())
    g.rotation.y = random() * 6.28
    const r = zone === 1 ? 1.65 : 0.46
    surfaceMesh(solid(x, z, 0, 0, r),g.children[0].children[0])
    buildings.register(g, 2.6, 2.6, 6 + n * 2)
  }
  // Reflectors follow the curvature even on the open-water crossings.
  for (const path of highways) {
    for (let i = 1; i < path.length; i += 7) {
      const p = path[i],
        dir = p
          .clone()
          .sub(path[i - 1])
          .normalize()
      for (const sign of [-1, 1]) {
        const x = p.x + dir.z * sign * 8.6,
          z = p.z - dir.x * sign * 8.6
        if (!clear(x, z) || roadDistance(x, z) < 7.8) continue
        const g = lot(x, z)
        box(0, 0.55, 0, 0.28, 1.1, 0.28, ink)
        box(0, 1, 0, 0.31, 0.34, 0.31, sign > 0 ? '#ffae46' : '#52fff6')
        finish(g)
      }
    }
  }
}
