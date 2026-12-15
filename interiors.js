import { looks } from './retail.js'
// Floor plans use local coordinates. The upper wing can face either side
// of the entrance. Fixtures and walkable surfaces share these coordinates.
const ink = '#10152e',
  iron = '#374461',
  trim = '#7488a3',
  cream = '#ffeab4',
  mint = '#49ffe1',
  sun = '#ffbc43',
  pink = '#ff4368',
  leaf = '#21a887'
const height = 3.2
const between = (n, a, b) => n >= a && n <= b
const locations = [
  'Kitchen',
  'Recovery ward',
  'Signal room',
  'Test bench',
  'Records office',
  'Game floor',
  'Recording booth',
  'Dispatch',
  'Workshop',
]
// A cutaway at night. Keep the street and adjoining roofs several floors
// below the playable surfaces, outside the dialogue camera's line of sight.
function cityBelow(b) {
  b(0, -11, 0, 110, 1, 100, '#10142d')
  for (const z of [-12, 11]) {
    for (let i = -16; i <= 16; i++) b(i * 2.7, -10.44, z, 1.3, 0.07, 0.11, '#645473')
    for (const s of [-1, 1]) b(0, -10.43, z + s * 2.6, 92, 0.08, 0.08, '#3b466b')
    for (let i = -3; i <= 3; i++) {
      const x = i * 9 + (z < 0 ? 1 : -2)
      b(x, -9.98, z + (i % 2 ? 1 : -1), 3, 0.92, 1.32, '#252341')
      b(x, -9.4, z + (i % 2 ? 1 : -1), 1.85, 0.35, 1.2, '#30365a')
      b(x + 1.46, -9.79, z + (i % 2 ? 1 : -1), 0.16, 0.22, 1.26, i % 2 ? '#ac4760' : '#82cbdc')
    }
  }
  for (const z of [-21, 20, 0]) {
    for (let i = -5; i <= 5; i++) {
      if (!z && Math.abs(i) < 3) continue
      const x = i * 8 + (z < 0 ? 2 : 0)
      const h = 3 + (Math.abs(i * 13 + z) % 5)
      b(x, -10.46 + h / 2, z, 7.6, h, 11, '#181e3b')
      b(x, -10.42 + h, z, 7, 0.14, 10.4, '#242f4d')
      b(x + 1, -9.9 + h, z - 1, 3, 1, 3.8, ink)
      for (let j = 0; j < 4; j++) b(x + 1, -9.36 + h, z - 2.2 + j * 0.76, 2.4, 0.15, 0.23, '#303a5d')
      for (let j = -2; j <= 2; j++) {
        for (let k = 0; k < 2; k++) {
          b(
            x + j * 1.35,
            -11.2 + h - k * 1.24,
            z + 5.52,
            0.83,
            0.44,
            0.07,
            (i + j + k) % 3 ? '#313b64' : '#766379',
          )
        }
      }
      b(x - 2.4, -9.48 + h, z + 2, 0.16, 2, 0.16, ink)
      b(x - 2.4, -8.44 + h, z + 2, 0.21, 0.21, 0.21, '#e34963')
    }
  }
}

export function floorPlan(place, room, roof, { box, finish, panel, glow }, tint) {
  const id = place.id,
    den = id === 8
  const side = den || place.front ? 1 : -1
  const elevator = [1, 2, 4, 8].includes(id)
  const barriers = []
  const b = (x, y, z, w, h, d, c, r = 0) => box(side * x, y, z, w, h, d, c, r * side)
  const block = (x, z, w, d) => barriers.push([x, z, w / 2 + 0.38, d / 2 + 0.38])
  const sign = (x, y, z, w, text, color = tint) => panel(room, side * x, y, z, w, 0.86, color, text)
  const halo = (x, y, z, c) => glow(room, side * x, y, z, 3.2, 2.4, c, 0.42)
  function rail(x, y, z, w, d, c = tint) {
    b(x, y + 0.9, z, w, 0.1, d, c)
    b(x, y + 0.42, z, w, 0.08, d, iron)
    const n = Math.ceil(Math.max(w, d) / 1.6)
    for (let i = 0; i <= n; i++)
      b(x + (i / n - 0.5) * w, y + 0.45, z + (i / n - 0.5) * d, 0.12, 0.9, 0.12, ink)
  }
  function plant(x, y, z) {
    b(x, y + 0.32, z, 0.88, 0.64, 0.88, iron)
    b(x, y + 0.6, z, 0.96, 0.08, 0.96, cream)
    for (let j = 0; j < 5; j++)
      b(
        x + 0.28 * Math.sin(j * 3),
        y + 0.86 + j * 0.1,
        z + 0.24 * Math.cos(j * 2),
        0.36,
        0.6 + j * 0.11,
        0.36,
        j % 2 ? leaf : '#86de79',
      )
  }
  function bench(x, z, w, c, y = 0) {
    b(x, y + 0.29, z, w, 0.58, 0.86, ink)
    b(x, y + 0.64, z, w, 0.18, 0.9, c)
    b(x, y + 0.93, z - 0.38, w, 0.66, 0.23, c)
    for (let i = -1; i <= 1; i++) b(x + i * w * 0.29, y + 0.75, z, 0.045, 0.04, 0.64, cream)
  }
  function terminal(x, z, c, y = 0) {
    b(x, y + 0.58, z, 1.42, 1.16, 0.94, ink)
    b(x, y + 1.23, z, 1.62, 0.16, 1.08, trim)
    b(x, y + 1.84, z - 0.32, 1.64, 1.14, 0.32, iron)
    b(x, y + 1.85, z - 0.14, 1.44, 0.95, 0.08, ink)
    for (let i = 0; i < 5; i++)
      b(x - 0.46 + i * 0.21, y + 1.76, z - 0.08, 0.12, 0.18 + ((i * 3) % 5) * 0.11, 0.06, i % 2 ? c : cream)
    b(x, y + 1.33, z + 0.24, 0.88, 0.07, 0.28, c)
  }
  function lightStrip(x, z, w, c) {
    b(x, 0.045, z, w, 0.04, 0.14, c)
    for (const s of [-1, 1]) b(x + s * (w / 2 - 0.2), 0.05, z - 0.15, 0.12, 0.05, 0.38, c)
  }
  function cabinet(x, z, c) {
    b(x, 0.51, z, 1.36, 1.02, 1.45, ink)
    b(x, 1.1, z, 1.38, 0.21, 1.62, c)
    b(x, 1.83, z - 0.35, 1.38, 1.64, 0.8, iron)
    b(x, 1.87, z + 0.07, 1.13, 1.05, 0.08, ink)
    for (let i = 0; i < 7; i++)
      b(
        x + ((i % 3) - 1) * 0.27,
        1.57 + Math.floor(i / 3) * 0.28,
        z + 0.13,
        0.17,
        0.14,
        0.05,
        i % 2 ? c : cream,
      )
    b(x, 2.65, z - 0.26, 1.48, 0.26, 1, c)
    b(x - 0.34, 1.36, z + 0.5, 0.14, 0.32, 0.14, pink)
    for (let j = 0; j < 2; j++) b(x + j * 0.24, 1.23, z + 0.52, 0.16, 0.12, 0.16, sun)
  }
  function rack(x, z, w, c) {
    for (let k = 0; k < 4; k++) {
      b(x, 0.24 + k * 0.52, z, w, 0.12, 0.95, iron)
      for (let j = 0; j < 6; j++)
        b(
          x - w * 0.4 + j * w * 0.16,
          0.5 + k * 0.52,
          z,
          w * 0.14,
          0.38,
          0.72,
          [c, cream, leaf, pink, sun][(j + 2 * k) % 5],
        )
    }
    for (const s of [-1, 1]) b(x + (s * w) / 2, 1.05, z, 0.12, 2.1, 1, ink)
  }
  const depth = [8, 10, 6, 8, 10, 9, 7, 10, 0][id]
  cityBelow(b)
  b(0, -5.3, 0, 15.92, 10, 13.95, ink)
  b(11.98, -3.9, -4.75, 7.95, 13.48, 4.4, ink)
  b(13.5, 1.37, 1, 4.95, 2.8, 6.88, ink)
  for (const x of [11.4, 15.52]) b(x, -4.9, 3.8, 0.46, 10, 0.48, iron)
  if (!den) {
    b(-10.5, -5.3, 0, 4.96, 10, depth - 0.08, ink)
    const floor = ['#743c3d', '#457785', '#38476a', '#342b53', '#2c4054', '#312755', '#582344', '#635144'][id]
    b(0, -0.2, 0, 16, 0.4, 14, floor)
    // Planks, tiles, platform markings and a light-up dance floor.
    for (let i = 0; i < 16; i++) {
      if (id === 0 || id === 7) b(i - 7.5, 0.008, 0, 0.94, 0.016, 14, i % 3 ? floor : '#975941')
      else
        for (let j = 0; j < 14; j++) {
          const dance = id === 6 && i > 4 && i < 11 && j >= 6 && j < 11
          b(
            i - 7.5,
            0.009,
            j - 6.5,
            0.96,
            0.018,
            0.96,
            dance ? [pink, '#ab55ec', '#318cef'][(i + j * 3 + i * j) % 3] : (i + j) % 2 ? floor : iron,
          )
        }
    }
    if (id === 2) {
      b(0, 0.48, -7, 16, 0.96, 0.32, ink)
      b(0, 4.91, -7, 16, 0.98, 0.32, ink)
      for (let i = -8; i <= 8; i += 2) b(i, 2.7, -7, 0.16, 5.4, 0.32, ink)
    } else b(0, 2.7, -7, 16, 5.4, 0.32, ink)
    b(0, 5, -6.8, 16, 0.16, 0.12, tint)
    for (let i = -7; i <= 7; i++) {
      if (id !== 2) b(i, 2.4, -6.78, 0.92, 4.6, 0.1, iron)
      if (Math.abs(i) > 3) b(i, 3.6, -6.53, 0.1, 2.25, 0.12, tint)
    }
    const width = [6.6, 7, 6, 6.4, 8, 6, 6, 6.2][id]
    b(0, 0.62, -3.5, width, 1.24, 1, ink)
    b(0, 1.24, -3.5, width + 0.24, 0.14, 1.26, id === 0 ? cream : trim)
    b(0, 1, -2.95, width, 0.1, 0.12, tint)
    b(0, 0.05, 6, 3, 0.04, 1, mint)
    for (const s of [-1, 1]) {
      b(s * 4.85, 0.07, 6.66, 6.3, 0.14, 0.2, ink)
      b(s * 1.6, 0.18, 6, 0.12, 0.36, 1.2, mint)
    }
    // A recessed side room with a real partition and doorway.
    b(-10.5, -0.2, 0, 5, 0.4, depth, iron)
    b(-13, 1.6, 0, 0.24, 3.2, depth, ink)
    b(-10.5, 1.6, -depth / 2, 5, 3.2, 0.22, ink)
    b(-10.5, 0.2, depth / 2, 5, 0.4, 0.24, trim)
    for (const s of [-1, 1]) {
      b(-7.93, 1.1, s * 4.4, 0.23, 2.2, 5.2, ink)
      b(-7.93, 2.21, s * 4.4, 0.25, 0.08, 5.2, tint)
      b(-7.93, 1.1, s * 1.8, 0.28, 2.2, 0.16, cream)
    }
    sign(-10.5, 2.5, -depth / 2 + 0.15, 4.3, (place.brand?.kind || locations[id]).toUpperCase())
    lightStrip(-8, 1.46, 1.7, sun)
    // Each activity has its own equipment at the work position.
    if (place.brand) {
      terminal(-10.6, -1.26, tint)
      bench(-10.45, 2.83, 3, tint)
      block(-10.45, 2.83, 3, 0.9)
    } else if (id === 0) {
      b(-10.6, 0.59, -1.26, 1.72, 1.18, 1.22, iron)
      b(-10.6, 1.18, -1.26, 1.8, 0.14, 1.28, cream)
      for (let j = 0; j < 4; j++) b(-10.96 + j * 0.26, 1.31, -1.26, 0.17, 0.14, 0.7, j < 2 ? leaf : pink)
      for (let j = 0; j < 4; j++) b(-10.3, 1.66 + j * 0.18, -2.36, 3.8, 0.11, 0.21, j % 2 ? sun : trim)
    } else if (id === 5) {
      cabinet(-10.6, -1.26, sun)
      for (let i = 0; i < 5; i++) {
        b(-10.5, 0.15 + i * 0.3, 3.51, 4, 0.09, 0.75, iron)
        for (let j = 0; j < 7; j++)
          b(-12 + j * 0.5, 0.31 + i * 0.3, 3.51, 0.35, 0.23, 0.41, [mint, pink, sun][(i + j) % 3])
      }
      block(-10.5, 3.51, 4, 0.8)
    } else if (id === 6) {
      b(-10.6, 0.53, -1.26, 2, 1.06, 1.24, ink)
      for (let i = 0; i < 10; i++) {
        b(-11.41 + i * 0.18, 1.12, -1, 0.15, 0.12, 0.65, cream)
        if (i % 3) b(-11.48 + i * 0.18, 1.23, -1.2, 0.09, 0.14, 0.38, ink)
        b(-11.41 + i * 0.18, 1.18, -1.67, 0.12, 0.23, 0.14, i % 3 ? pink : sun)
      }
      b(-9.36, 1, -1.38, 0.1, 2, 0.1, trim)
      b(-9.36, 2, -1.32, 0.19, 0.19, 0.58, mint)
      block(-9.36, -1.38, 0.2, 0.4)
    } else if (id === 7) {
      b(-10.6, 0.48, -1.26, 2, 0.96, 1.15, iron)
      for (let i = 0; i < 7; i++) b(-11.44 + i * 0.28, 1, -1.26, 0.18, 0.12, 1, trim)
      b(-10.8, 1.38, -1.28, 0.72, 0.72, 0.79, sun)
      b(-10.8, 1.39, -1.28, 0.15, 0.76, 0.82, cream)
      rack(-10.5, -3.69, 3.8, leaf)
      block(-10.5, -3.69, 3.8, 1)
    } else {
      terminal(-10.6, -1.26, id === 1 ? mint : sun)
      if (id === 3) {
        for (const x of [-12.1, -8.93]) {
          for (let i = 0; i < 8; i++) b(x, 0.16 + i * 0.33, -2.7, 0.78, 0.3, 0.78, i % 2 ? tint : ink)
          block(x, -2.7, 0.78, 0.78)
        }
      }
      if (id === 4) {
        for (let i = 0; i < 5; i++) {
          b(-10.5, 0.38 + i * 0.62, -4.12, 4, 0.61, 0.8, iron)
          for (let j = 0; j < 4; j++)
            b(-12 + j, 0.42 + i * 0.62, -3.69, 0.75, 0.22, 0.11, j === i ? sun : trim)
        }
        block(-10.5, -4.12, 4, 0.9)
      }
    }

    block(-10.6, -1.26, 1.65, 1.2)
    if (place.brand) {
      // The centre aisle always leads to the clerk. Display the local collection.
      const { styles, gear } = place.brand
      for (const x of [-4.6, 4.6]) {
        if (styles) {
          for (let i = 0; i < 3; i++) {
            const [, cloth, edge, hat] = looks[styles[i]]
            const z = -1.52 + i * 2.35
            b(x, 0.16, z, 2.4, 0.32, 1.56, ink)
            b(x, 0.34, z, 2.26, 0.08, 1.45, edge)
            b(x, 0.73, z, 0.26, 0.78, 0.26, trim)
            b(x, 1.42, z, 1.12, 1.07, 0.75, cloth)
            b(x, 1.85, z, 1.68, 0.42, 0.8, cloth)
            b(x, 1.93, z, 0.66, 0.28, 0.96, edge)
            for (const s of [-1, 1]) b(x + 0.72 * s, 1.33, z, 0.28, 0.66, 0.6, edge)
            b(x, 2.38, z, 0.74, 0.66, 0.63, iron)
            b(x, 2.5, z + 0.33, 0.52, 0.11, 0.08, edge)
            b(x, 2.77, z, 0.82, 0.22, hat === 'cap' ? 1.26 : 0.8, cloth)
            block(x, z, 2.4, 1.56)
          }
        } else if (gear) {
          for (let i = 0; i < 3; i++) {
            const z = -1.45 + i * 2.26
            const c = {
              pulse: mint,
              prism: pink,
              stasis: '#649bff',
              repulsor: sun,
              decoy: '#a480ff',
              siphon: leaf,
            }[gear[i]]
            b(x, 0.6, z, 2.56, 1.2, 1.6, ink)
            b(x, 1.16, z, 2.6, 0.12, 1.64, c)
            b(x, 1.26, z, 2.4, 0.13, 1.45, iron)
            for (const s of [-1, 1]) b(x + s * 0.68, 1.54, z, 0.32, 0.5, 0.75, trim)
            for (let j = 0; j < 5; j++) b(x - 0.44 + j * 0.22, 1.61, z, 0.18, 0.42, 0.65, c)
            halo(x, 1.8, z, c)
            block(x, z, 2.6, 1.6)
          }
        } else {
          // Service platforms with a suspended chassis and overhead gantry.
          b(x, 0.18, 0.48, 3, 0.36, 5.2, ink)
          for (const s of [-1, 1]) {
            b(x + s * 1.28, 1.46, 0.48, 0.36, 2.92, 0.56, sun)
            b(x + s * 1.28, 1.44, 0.48, 0.38, 0.32, 0.61, iron)
            for (const z of [-1, 2]) b(x + s * 1.02, 1.18, z, 0.54, 0.91, 0.94, ink)
          }
          b(x, 1.26, 0.5, 1.9, 0.55, 4.2, trim)
          b(x, 1.78, 0.5, 1.55, 0.62, 2.42, x < 0 ? tint : mint)
          b(x, 1.86, -0.68, 1.36, 0.41, 0.42, ink)
          b(x, 3, 0.48, 2.91, 0.36, 0.56, sun)
          block(x, 0.48, 3, 5.2)
        }
      }
    } else if (id === 0) {
      // Ramen booths, a return counter and an open hob line.
      for (const z of [-1.4, 2.7]) {
        bench(-4.6, z, 3, '#cf3443')
        b(-4.6, 0.48, z + 1, 2, 0.96, 0.78, ink)
        b(-4.6, 1, z + 1, 2.4, 0.14, 0.92, cream)
        for (const x of [-5.2, -4]) b(x, 1.16, z + 1, 0.44, 0.28, 0.44, pink)
        block(-4.6, z + 0.5, 3, 2)
      }
      b(3.3, 0.62, -2, 1, 1.24, 3.3, ink)
      b(3.3, 1.24, -2, 1.2, 0.14, 3.3, cream)
      block(3.3, -1.9, 1.2, 3.3)
      for (let j = 0; j < 3; j++) {
        b(-12, 0.46, j * 0.94 - 1, 1, 0.92, 0.9, trim)
        b(-12, 1, j * 0.94 - 1, 0.8, 0.2, 0.7, pink)
        b(-12, 1.28, j * 0.94 - 1, 0.68, 0.46, 0.61, ink)
      }
      block(-12, 0, 1, 3)
      for (const x of [-6, -4, 4, 6]) {
        b(x, 3.8, -5.7, 0.08, 2, 0.08, ink)
        b(x, 2.9, -5.7, 0.84, 1.08, 0.84, pink)
        b(x, 2.9, -5.7, 0.86, 0.54, 0.86, cream)
        halo(x, 3, -5.6, pink)
      }
    } else if (id === 1) {
      for (const x of [-5.5, 4.8]) {
        b(x, 0.52, 0.45, 2, 1.04, 4, cream)
        b(x, 1.1, 0.45, 1.8, 0.18, 3.82, mint)
        b(x, 1.34, -0.88, 1.53, 0.3, 0.75, cream)
        for (const s of [-1, 1]) b(x + s * 1.04, 1.4, 1, 0.26, 2.8, 0.46, trim)
        b(x, 2.8, 1, 2.36, 0.22, 0.46, mint)
        block(x, 0.45, 2.35, 4)
        b(x, 3, -6.4, 2, 0.5, 0.28, mint)
        b(x, 3, -6.4, 0.5, 2, 0.28, mint)
      }
      bench(-10.5, 3.7, 3.8, leaf)
      block(-10.5, 3.7, 3.8, 0.9)
    } else if (id === 2) {
      for (const x of [-5.6, -3.6, 3.6, 5.6]) {
        b(x, 0.58, 0.3, 0.85, 1.16, 2.8, trim)
        b(x, 1.21, 0.3, 0.88, 0.14, 2.9, ink)
        b(x, 1.3, 1.25, 0.58, 0.08, 0.6, mint)
        block(x, 0.3, 0.86, 2.8)
      }
      for (let j = -13; j <= 13; j++) b(j * 0.5, 0.04, 2.66, 0.35, 0.04, 0.28, sun)
      for (const x of [-5.5, 5.5])
        for (let i = 0; i < 4; i++) b(x, 1.8 + i * 0.48, -6.3, 3, 0.22, 0.28, [sun, pink, mint, cream][i])
    } else if (id === 3) {
      for (const x of [-5.2, 4.6]) {
        for (let i = 0; i < 3; i++) {
          b(x, 1.3, -4 + i * 1.4, 1.6, 2.6, 1.24, ink)
          for (let k = 0; k < 6; k++)
            b(x, 0.32 + k * 0.38, -3.36 + i * 1.4, 1.31, 0.1, 0.08, k % 3 ? tint : mint)
        }
        block(x, -2.6, 1.6, 4.2)
        terminal(x, 2.7, tint)
        block(x, 2.7, 1.7, 1.2)
        for (let j = 0; j < 3; j++) b(x + 0.24 * j, 0.04, 0.93, 0.1, 0.04, 2.4, j ? mint : pink)
      }
    } else if (id === 4) {
      for (let i = 0; i < 11; i++) b(-5.4 + i * 0.31, 1.7, -1.58, 0.1, 3.4, 0.1, trim)
      for (const y of [0.5, 2.9]) b(-3.85, y, -1.58, 3.4, 0.14, 0.14, iron)
      block(-3.85, -1.58, 3.4, 0.14)
      for (const z of [0.24, 2.9]) {
        bench(4, z, 3.6, trim)
        block(4, z, 3.6, 0.9)
      }
      rack(-10.5, 3.3, 3.5, trim)
      block(-10.5, 3.3, 3.5, 1)
    } else if (id === 5) {
      for (const x of [-5, -3.2, 3.2, 5])
        for (const z of [-1.6, 2.6]) {
          cabinet(x, z, x * z < 0 ? pink : mint)
          block(x, z, 1.4, 1.6)
          halo(x, 2, z + 0.5, x * z < 0 ? pink : mint)
        }
      for (let i = 0; i < 6; i++) b(0, 0.04, i - 1, 0.24, 0.04, 0.6, i % 2 ? sun : mint)
    } else if (id === 6) {
      for (const x of [-4.6, 4.6]) {
        for (const z of [-1, 2.7]) {
          bench(x, z, 2.9, pink)
          block(x, z, 3, 0.9)
        }
        b(x, 1.5, -5.8, 1.85, 3, 1.4, ink)
        for (const y of [0.8, 2.2]) {
          b(x, y, -5, 1.1, 1.1, 0.26, tint)
          b(x, y, -4.85, 0.78, 0.78, 0.1, ink)
        }
        halo(x, 2, -4.5, tint)
      }
      for (let j = 0; j < 11; j++)
        b(-10.6 + j * 0.21, 1.2, 2.45, 0.18, 0.15 + (j % 4) * 0.55, 0.18, j % 2 ? pink : tint)
      block(-9.5, 2.45, 2.5, 0.4)
    } else {
      for (const x of [-5, 3.9])
        for (const z of [-1.55, 2.4]) {
          rack(x, z, 3.2, tint)
          block(x, z, 3.2, 1)
        }
      for (let i = 0; i < 9; i++)
        b(-12 + (i % 3) * 1.1, 0.46 + Math.floor(i / 3) * 0.92, 3.6, 1, 0.9, 0.92, i % 2 ? sun : '#99533a')
      block(-10.9, 3.6, 3.4, 1)
    }
  } else {
    block(-4.9, 1.35, 3.7, 4.32)
    block(5.5, 2, 1.4, 3.5)
  }
  // The upstairs landing is offset from the shop to keep both floors visible.
  b(12, height - 0.22, -4.75, 8, 0.44, 4.5, iron)
  b(13.5, height - 0.22, 1, 5, 0.44, 7, iron)
  b(12, height + 1.76, -7, 8, 3.52, 0.28, ink)
  b(12, height + 3.46, -6.8, 8, 0.1, 0.12, tint)
  b(12.12, height + 1.32, -2.45, 2.24, 2.64, 0.32, ink)
  b(15.6, height + 1.32, -2.45, 0.8, 2.64, 0.32, ink)
  sign(13.5, height + 2.42, -6.8, 4, den?'LOFT':'BALCONY')
  if(den){
    // Use the existing landing bench as the bunk and keep the roof hatch clear.
    b(13.4,height+.82,-5.93,2.4,.15,.78,'#617f80')
    b(12.58,height+.98,-5.97,.65,.2,.6,cream)
    b(15.09,height+.54,0,.68,1.08,1.4,iron)
    b(15.09,height+1.47,0,.65,.8,.67,ink)
    b(14.78,height+1.48,0,.1,.4,.48,trim)
    b(14.78,height+1.27,.46,.23,.33,.23,cream)
    block(15.09,0,.68,1.4)
    sign(5.5,2.12,1.4,2.45,'GYM',sun)
    b(10.03,height+1.12,-6.63,2.1,1.65,.24,iron)
    for(const z of [-6.47,-6.38])b(10.03,height+1.2,z,1.65,.12,.14,tint)
    sign(10.1,height+2.26,-6.55,2,'LOCKER')
    b(15.6,height+.06,3.55,.63,.1,1.34,iron)
    b(15.82,height+1.12,3.55,.11,2.18,1.34,'#496873')
    b(15.65,height+1.9,3.55,.36,.19,.28,mint)
    b(11.45,height+1.86,-6.7,.85,.55,.18,ink)
    b(11.45,height+1.86,-6.58,.72,.44,.03,'#51828b')
  }
  if(id===5)sign(5.8,2.3,2.9,3.2,'GAMES',sun)
  if(id===6){
    sign(4.6,2.36,2.47,2.98,'DARTS',sun)
    for(let i=0;i<5;i++)b(4.6,1.52,2.31+i*.026,1.1-.22*i,1.1-.22*i,.04,i%2?cream:ink)
  }
  for (let i = 0; i < 17; i++)
    b(13.5, height + 0.02, -2.35 + i * 0.4, 4.88, 0.04, 0.36, i % 2 ? '#864f48' : '#704545')
  rail(15.94, height, -1.2, 0.12, 11.3)
  rail(13.5, height, 4.43, 5, 0.12)
  rail(11.05, height, 1, 0.1, 7)
  plant(15.27, height, -3.63)
  if (id === 1 || id === 7) {
    for (let i = 0; i < 5; i++) plant(11.84, height, 3.6 - i * 0.91)
    block(11.84, 1.78, 1, 4.55)
  } else if (id === 0 || id === 6) {
    for (let i = 0; i < 3; i++) {
      const x = 11.8 + i * 1.68
      b(x, height + 1.87, 4.32, 0.08, 2.2, 0.08, iron)
      b(x, height + 2.42, 4.32, 0.48, 0.76, 0.44, pink)
      b(x, height + 2.45, 4.32, 0.52, 0.45, 0.48, cream)
    }
  } else plant(11.8, height, 3.6)
  bench(13.4, -5.98, 2.52, tint, height)
  block(13.4, -5.98, 2.6, 0.9)
  block(15.27, -3.63, 1, 1)
  if (id !== 0 && id !== 6) block(11.8, 3.6, 1, 1)
  block(12.12, -2.45, 2.24, 0.32)
  block(15.6, -2.45, 0.8, 0.32)
  // Binocular station, aimed out over the rail.
  b(14, height + 0.68, 3.35, 0.32, 1.36, 0.32, ink)
  for (const x of [13.76, 14.24]) {
    b(x, height + 1.48, 3.35, 0.43, 0.48, 1.12, sun)
    b(x, height + 1.48, 2.75, 0.34, 0.36, 0.15, mint)
  }
  block(14, 3.35, 1, 1.2)
  if (roof) {
    b(9.55, height + 1.45, -6.75, 2.44, 2.9, 0.35, iron)
    b(9.55, height + 1.4, -6.5, 2, 2.8, 0.2, mint)
    b(9.55, height + 1.37, -6.34, 1.7, 2.74, 0.16, ink)
    sign(9.55, height + 2.35, -6.2, 1.65, 'ROOF', mint)
    b(9.55, height + 0.04, -5.3, 2, 0.08, 0.36, mint)
  } else {
    plant(9.4, height, -6)
    block(9.4, -6, 1, 1)
  }
  // Visible through the booking hall windows. The shuttle pauses at the station.
  let train
  if (id === 2) {
    b(0, -0.55, -9.6, 86, 0.88, 4.6, iron)
    for (const z of [-10.65, -8.55]) b(0, 0.01, z, 86, 0.22, 0.12, trim)
    finish(room)
    for (let i = -1; i <= 1; i++) {
      const x = i * 7.9
      b(x, 1.52, -9.6, 7.66, 2.52, 3.1, cream)
      b(x, 1.96, -9.6, 7.68, 1.07, 3.13, ink)
      b(x, 1.17, -9.6, 7.69, 0.28, 3.16, tint)
      for (let j = -3; j <= 3; j++) b(x + j, 2, -8, 0.81, 0.76, 0.1, j % 3 ? mint : sun)
      b(x, 2.82, -9.6, 7.29, 0.17, 2.84, trim)
      b(x, 3, -9.6, 3, 0.32, 1.5, iron)
    }
    train = finish(room)
  }
  let cab
  if (elevator) {
    b(9.5, -0.22, 1, 3, 0.36, 3, iron)
    b(9.5, height - 0.22, -1.5, 3, 0.44, 2, iron)
    for (const x of [8.14, 10.86]) {
      b(x, height * 0.5 + 1, -0.38, 0.22, height + 2, 0.28, ink)
      b(x, height * 0.5 + 1, -0.22, 0.12, height + 2, 0.08, sun)
    }
    finish(room)
    b(9.5, -0.14, 1, 3, 0.28, 3, ink)
    b(9.5, 0.015, 1, 2.72, 0.03, 2.72, iron)
    for (const x of [8.31, 10.69]) b(x, 0.04, 1, 0.12, 0.06, 2.5, sun)
    for (const s of [-1, 1]) b(9.5 + s * 0.22, 0.05, 1, 0.66, 0.04, 0.16, sun, s * 0.58)
    cab = finish(room)
  } else {
    b(9.5, -0.16, 5.25, 3, 0.32, 3.5, iron)
    for (let i = 0; i < 16; i++) {
      const z = 3.5 - (i + 0.5) * 0.375,
        h = (i + 1) * 0.2
      b(9.5, h / 2, z, 3, h, 0.375, iron)
      b(9.5, h - 0.02, z + 0.14, 2.98, 0.04, 0.08, i % 4 ? trim : sun)
      for (const x of [8.12, 10.88]) {
        b(x, h + 0.78, z, 0.12, 0.13, 0.4, sun)
        if (i % 3 === 0) b(x, h + 0.38, z, 0.14, 0.82, 0.16, ink)
      }
    }
  }
  for (const x of [8.14, 10.86]) b(x, height + 1.48, -1.3, 0.16, 3, 0.18, ink)
  b(9.5, height + 2.88, -1.3, 3, 0.98, 0.15, ink)
  sign(9.5, height + 2.88, -1.2, 2.6, elevator ? 'LIFT' : 'STAIRS', sun)
  return {
    side,
    roof,
    height,
    arcade: id === 5,
    train,
    depth,
    barriers,
    elevator,
    cab,
    trip: null,
    zone: locations[id],
  }
}

function floorOpen(plan, u, v, altitude) {
  if (plan.trip) return between(u, 8.56, 10.44) && between(v, 0.04, 2.04)
  const main = between(u, -7.5, 7.56) && between(v, -2.46, 6.52)
  const door = plan.depth && between(u, -8.6, -7.4) && Math.abs(v) < 1.36
  const wing = plan.depth && between(u, -12.52, -8.42) && Math.abs(v) < plan.depth / 2 - 0.48
  const landing = between(u, 8.48, 15.46) && between(v, -6.04, -2.95)
  const balcony = between(u, 11.55, 15.46) && between(v, -3, 3.98)
  const lane = between(u, 8.56, 10.44)
  const upper = altitude === height
  const access = plan.elevator
    ? upper
      ? lane && between(v, -3.2, 2.04)
      : between(u, 7.44, 10.44) && between(v, 0.04, 2.04)
    : (lane && between(v, -3.2, 6.5)) || (between(u, 7.4, 10.44) && between(v, 3.66, 6.5))
  if (!(
    access ||
    ((!plan.elevator || upper) && (landing || balcony)) ||
    (!upper && (main || door || wing))
  ))
    return false
  return !plan.barriers.some(([a, b, w, d]) => Math.abs(a - u) < w && Math.abs(v - b) < d)
}

export function interiorFloor(plan, origin, point) {
  return floorOpen(plan,(point.x-origin)*plan.side,point.z,point.altitude||0)
}

export function interiorLine(plan, origin, a, b) {
  const count=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15)
  const altitude=a.altitude||0
  if(Math.abs(altitude-(b.altitude||0))>1)return false
  for(let i=1;i<count;i++){
    const f=i/count
    const u=(a.x+(b.x-a.x)*f-origin)*plan.side
    const v=a.z+(b.z-a.z)*f
    if(!floorOpen(plan,u,v,altitude))return false
  }
  return true
}

export function walkInside(plan, o, dx, dz, origin) {
  let x = (o.x - origin) * plan.side, z = o.z
  const allowed = (u, v) => floorOpen(plan,u,v,o.altitude)
  const n = Math.ceil(Math.hypot(dx, dz) / 0.16)
  for (let i = 0; i < n; i++) {
    if (allowed(x + (dx * plan.side) / n, z)) x += (dx * plan.side) / n
    if (allowed(x, z + dz / n)) z += dz / n
    if (!plan.elevator)
      o.altitude = x < 8 ? 0 : x > 11 ? height : height * Math.max(0, Math.min(1, (3.5 - z) / 6))
  }
  o.x = origin + plan.side * x
  o.z = z
  o.g.position.set(o.x, o.altitude, o.z)
}
export function localAction(plan, o, origin) {
  if (plan.trip) return 'moving'
  const x = (o.x - origin) * plan.side,
    z = o.z
  if (plan.elevator && between(x, 8.56, 10.44) && between(z, 0.04, 2.04)) return 'lift'
  if (o.altitude === height) {
    if (plan.roof && Math.hypot(x - 9.55, z + 5.88) < 1.72) return 'roof'
    if (Math.hypot(x - 14, z - 3.35) < 2.16) return 'scan'
  }
  if (o.altitude > 0) return ''
  if (plan.arcade) {
    for (const [i, u] of [-5, -3.2, 3.2, 5].entries())
      for (const v of [-1.6, 2.6])
        if (Math.hypot(x - u, z - v - 1.42) < 0.94) return ['memory', 'power', 'song', 'link'][i]
  }
  if (plan.depth && Math.hypot(x + 10.6, z + 1.26) < 2.45) return 'station'
  if (Math.abs(x) < 2.5 && z > 3.6) return 'exit'
  if (Math.abs(x) < 3.15 && z < -0.4) return 'counter'
  return ''
}
export function liftInside(plan, o, dt) {
  if (!plan.trip) return false
  const t = plan.trip
  t.progress = Math.min(1, t.progress + dt / 1.35)
  const k = t.progress
  plan.cab.position.y = o.altitude = o.g.position.y = t.from + (height - 2 * t.from) * k * k * (3 - 2 * k)
  if (k === 1) plan.trip = null
  return true
}
