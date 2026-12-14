import * as T from 'three'

// Parcel-specific randomness is independent of traffic, save progress and build order.
export function lotPlan(x, z) {
  let state = Math.imul(Math.round(x * 37), 1013904223) ^ Math.imul(Math.round(z * 63), 1664525)
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const choose = (list) => list[Math.floor(random() * list.length)]
  const dock = x < -120 || z > 155
  const central = Math.hypot(x, z) < 105
  const form = choose(
    dock
      ? ['shed', 'silo', 'shed', 'stack', 'garden', 'shed', 'twin']
      : central
        ? ['spire', 'twin', 'garden', 'drum', 'spire', 'stack', 'gate']
        : z < -100
          ? ['gate', 'garden', 'stack', 'silo', 'twin', 'shed', 'spire']
          : ['drum', 'spire', 'garden', 'stack', 'gate', 'twin', 'shed'],
  )
  const pigment = choose([
    '#40525b', '#303c48', '#264455', '#413e3a',
    '#394549', '#24404c', '#373f4a', '#293445',
  ])
  const lamp = choose(['#ffd09b','#96dedd','#ffe7b0','#78bdbb','#e2c29c','#d6e8df'])
  const floors = { shed: 2, silo: 4, gate: 3, spire: 12, twin: 8, drum: 6, garden: 3, stack: 4 }[form]
  const height = 2.15 * (floors + Math.floor(random() * floors * 0.86))
  return { form, pigment, lamp, random, choose, height }
}

// Each section is built in parcel space and merged once.
export function superstructure(plan, { box, add, finish }, parent, tint, surface) {
  const { random, form, pigment: wall, lamp, height: h } = plan
  const steel = '#374953',
    ink = '#111b24',
    glass = '#152732',
    gold = '#ffae35'
  const cast = (x, y, z, rx, ry, c, n = 12) => add(new T.CylinderGeometry(rx, rx, ry, n), c, x, y, z)
  function mast(x, z, y) {
    const m = 1 + random() * 3.4
    box(x, y + m * 0.5, z, 0.23, m, 0.23, steel)
    box(x, y + m, z, 0.34, 0.45, 0.34, '#ff3159')
    for (let j = 0; j < 3; j++) box(x, y + 0.28 + j * 0.4, z, 1.3 - j * 0.25, 0.09, 0.13, ink)
  }
  function windows(x, z, w, d, y, k) {
    const period = 2.4
    const n = Math.max(2, Math.floor(w / period))
    for (let i = 0; i < n; i++) {
      const c = random() < 0.37 ? lamp : random() < 0.58 ? steel : glass
      box(x - w / 2 + (w * (i + 0.5)) / n, y, z + d / 2 + 0.03, (w / n) * 0.72, 0.69, 0.095, c)
    }
    if (k % 2 === 0) box(x, y - 0.8, z, w + 0.32, 0.16, d + 0.29, ink)
  }
  function volume(x, z, w, d, bottom, height, paint) {
    surface(x,z,w,d,bottom,bottom+height+.48)
    box(x, bottom + height / 2, z, w, height, d, paint)
    box(x, bottom + height + 0.03, z, w + 0.42, 0.29, d + 0.42, ink)
    const roof = bottom + height + 0.22
    box(x, roof, z, w + 0.19, 0.1, d + 0.25, tint)
    box(x, roof + 0.07, z, w - 0.41, 0.12, d - 0.32, steel)
    for (let j = 0; j < 4; j++) {
      const u = x - w * 0.36 + w * 0.24 * j
      box(u, roof + 0.17, z, w * 0.21, 0.19, d * 0.82, ink)
      for (let n = -2; n <= 2; n++)
        box(u, roof + 0.3, z + n * d * 0.15, w * 0.18, 0.12, d * 0.119, (n + j) % 3 ? glass : wall)
    }
    for (let s of [-1, 1]) box(x + s * (w / 2 - 0.63), roof + 0.43, z, 0.11, 0.24, d * 0.85, lamp)
    for (let k = 0; k < Math.floor(height / 2.1); k++) {
      const y = bottom + 1.18 + k * 2.1
      windows(x, z, w, d, y, k)
      for (const s of [-1, 1]) {
        box(x + (s * w) / 2, y, z, 0.14, 0.95, d * 0.88, glass)
        for (let i = -1; i <= 1; i++)
          if (random() < 0.52)
            box(
              x + s * (w / 2 + 0.08),
              y,
              z + i * d * 0.26,
              0.1,
              0.76,
              d * 0.19,
              random() < 0.6 ? lamp : steel,
            )
      }
    }
  }
  function fans(x, z, y, n) {
    for (let j = 0; j < n; j++) {
      const u = x + j * 2.14
      box(u, y + 0.45, z, 1.96, 0.89, 2, steel)
      cast(u, y + 0.9, z, 0.86, 0.14, ink, 8)
      for (let i = 0; i < 5; i++) box(u, y + 1, z + i * 0.27 - 0.54, 1.2, 0.1, 0.11, i === 2 ? tint : wall)
    }
  }
  if (form === 'drum') {
    const r = 6 + random() * 2,
      n = Math.floor(h / 2.15)
    surface(0,0,r*2,r*2,0,h+.66,true)
    for (let k = 0; k < n; k++) {
      const radius = r + Math.sin(k * 0.7) * 0.78,
        y = k * 2.15
      cast(0, y + 1, 0, radius, 2.1, k % 3 ? glass : wall, 20)
      cast(0, y + 1.85, 0, radius + 0.39, 0.36, ink, 20)
      cast(0, y + 2, 0, radius + 0.43, 0.12, k % 3 ? tint : lamp, 20)
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI) / 10
        if (random() < 0.53)
          box(
            radius * Math.sin(a),
            y + 0.92,
            radius * Math.cos(a),
            1.25,
            0.78,
            0.2,
            random() < 0.45 ? lamp : steel,
            a,
          )
      }
    }
    cast(0, h, 0, r * 0.78, 1, steel, 20)
    cast(0, h + 0.5, 0, r * 0.7, 0.24, ink, 20)
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7
      box(3.43 * Math.sin(a), h + 0.67, 3.43 * Math.cos(a), 1.26, 0.11, 0.44, lamp, a)
    }
    for (const s of [-1, 1]) box(s, h + 0.67, 0, 0.62, 0.18, 4, lamp)
    box(0, h + 0.67, 0, 2, 0.19, 0.56, lamp)
  } else if (form === 'spire') {
    const skew = random() > 0.5 ? 1 : -1
    for (let k = 0; k < 4; k++) {
      const w = 17 - k * 2.9
      const bottom = h * k * 0.25
      volume(skew * k * 0.78, -k * 0.84, w, 17 - k * 3, bottom, h * 0.25, k % 2 ? wall : glass)
      for (let s of [-1, 1])
        box(
          skew * k * 0.78 + s * (w * 0.5 - 0.6),
          bottom + h * 0.125,
          8.74 - k * 2.34,
          0.23,
          h * 0.25,
          0.29,
          tint,
        )
    }
    mast(2 * skew, -2, h + 0.2)
    fans(0, 0, h + 0.2, 2)
  } else if (form === 'twin') {
    const shorter = h * (0.51 + random() * 0.29)
    for (const s of [-1, 1]) {
      const top = s < 0 ? shorter : h
      volume(s * 5, -1.7 * s, 7.3, 12, 0, top, s < 0 ? wall : steel)
      fans(s * 5 - 1, -1.7 * s, top + 0.25, 2)
      mast(s * 5, -1.7 * s - 3, top + 0.2)
    }
    for (const y of [shorter * 0.38, shorter * 0.86]) {
      surface(0,0,4,4.7,y-.8,y+.8)
      box(0, y, 0, 4, 1.6, 4.7, ink)
      box(0, y, 0, 3.92, 0.63, 4.75, lamp)
    }
  } else if (form === 'garden') {
    const n = Math.max(3, Math.floor(h / 2))
    for (let k = 0; k < n; k++) {
      const d = 18 - k * 2,
        y = (k * h) / n,
        w = 17 - k
      surface(0,-k,w,d,y,y+h/n+.03)
      box(0, y + (h / n) * 0.5, -k, w, h / n, d, wall)
      box(0, y + 0.34, -k, w + 0.53, 0.2, d + 0.35, tint)
      box(0, y + h / n - 0.1, -k, w + 0.31, 0.25, d + 0.45, '#186864')
      for (let i = -3; i <= 3; i++) {
        const u = (i * w) / 8,
          r = 0.55 + random()
        box(u, y + h / n + r * 0.5, 8.23 - k * 2, 1.56, r, 1.27, random() < 0.3 ? '#ea637f' : '#27ad85')
        box(u, y + h / n + r, 8.23 - k * 2, 1, 0.25, 0.98, '#a5e885')
      }
    }
    fans(-3, -6, h, 3)
  } else if (form === 'gate') {
    for (let k = 0; k < 3; k++) {
      const w = 17 - 3 * k,
        y = (k * h) / 3
      surface(0,0,w-2,w-2,y,y+h/3+.9)
      box(0, y + h / 6, 0, w - 2, h / 3, w - 2, '#80284b')
      for (let i = -3; i <= 3; i++) box((i * (w - 2)) / 8, y + h / 6, 0, 0.66, 1.36, w - 1.8, gold)
      for (let l = 0; l < 3; l++)
        box(0, y + h / 3 + l * 0.36, 0, w + 2 - l * 1.2, 0.38, w + 2 - l * 1.2, l === 0 ? tint : ink)
      for (let x of [-1, 1])
        for (let z of [-1, 1]) box((x * w) / 2, y + h / 3 + 0.51, (z * w) / 2, 1, 1, 0.99, gold)
    }
    mast(0, 0, h + 1)
  } else if (form === 'shed') {
    // Clerestory windows and parallel sawtooth ridges.
    surface(0,0,18,18,0,3.35)
    box(0, 1.23, 0, 18, 2.46, 18, wall)
    for (let k = -2; k <= 2; k++) {
      const x = k * 3.6
      for (let i = 0; i < 5; i++)
        box(x - 1.44 + i * 0.72, 2.37 + i * 0.22, 0, 0.73, 0.68, i % 2 ? 17.92 : 17.96, i % 2 ? steel : wall)
      box(x + 1.81, 2.94, 0, 0.065, 0.63, 17, lamp)
      for (let i = -3; i <= 3; i++) box(x, 2.96, i * 2.58, 3.62, 0.08, 0.19, ink)
      box(x, 1.25, 9.12, 3, 0.97, 0.18, k % 2 ? tint : ink)
    }
    fans(-2, -4, 3.55, 3)
    for (let s of [-1, 1]) {
      cast(7 * s, 3.7, -6, 0.67, 7.4, ink, 8)
      for (let i = 0; i < 3; i++) cast(7 * s, 6 + i * 0.6, -6, 0.71, 0.24, gold, 8)
    }
  } else if (form === 'silo') {
    for (const x of [-4.25, 4.25])
      for (const z of [-4.25, 4.25]) {
        const top = h * (0.46 + 0.64 * random())
        surface(x,z,7.9,7.9,0,top+.51,true)
        cast(x, top / 2, z, 3.95, top, wall)
        for (let k = 0; k < 5; k++) cast(x, (top * (k + 0.6)) / 5, z, 4.04, 0.29, k % 2 ? ink : tint)
        cast(x, top, z, 3.66, 0.47, steel)
        cast(x, top + 0.2, z, 2.96, 0.22, ink)
        cast(x, top + 0.39, z, 1.27, 0.26, lamp)
        for (let k = 0; k < 6; k++) box(x, top + 0.66, z, 5.6, 0.18, 0.12, steel, (k * Math.PI) / 6)
      }
  } else {
    for (let k = 0; k < 4; k++) {
      const w = 11 + 4 * random(),
        d = 11 + 4 * random()
      const x = (random() - 0.5) * (18 - w),
        z = (random() - 0.5) * (18 - d)
      volume(x, z, w, d, (h * k) / 4, h / 4, k % 2 ? wall : steel)
      box(x, (h * k) / 4 + 1, z + d / 2 + 0.33, w * 0.45, 0.45, 0.4, lamp)
      if (k === 3) fans(x - 2, z, h + 0.25, 3)
    }
  }
  const mesh = finish(parent)
  mesh.position.y = 5.91
  return mesh
}
