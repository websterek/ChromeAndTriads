import { CatmullRomCurve3, Vector3 } from 'three'

export const bend = (z) => 14 * Math.sin(z * 0.023) - 5 * Math.sin(z * 0.055)
export const express = (z) =>
  76 - 0.76 * z + 14 * Math.sin(z * 0.035) - 17 * Math.exp(-(((z + 48) / 32) ** 2))
export const streets = []
function street(width, controls, loop = false, skyway) {
  const curve = new CatmullRomCurve3(
    controls.map(([x, z]) => new Vector3(x, 0, z)),
    loop,
  )
  curve.arcLengthDivisions = 800
  const points = curve.getSpacedPoints(Math.ceil(curve.getLength()))
  streets.push({ points, r: width / 2, loop, skyway })
}
const deck = (offset, start, end) =>
  Array.from({ length: 1 + (end - start) / 4 }, (_, i) => {
    const z = start + i * 4
    return [offset + bend(z), z]
  })
// The old trade road splits at the Foundry instead of cutting through it.
street(15, [
  [-233, 0],
  [-181, 0],
  [-131, 9],
  [-91, 6],
  [-54, -5],
  [-31, 0],
  [-10, 0],
])
street(11, [
  [10, 0],
  [32, 0],
  [66, -15],
  [85, -31],
  [112, -33],
  [141, -34],
  [175, -6],
  [198, 0],
  [233, 0],
])
street(
  8,
  Array.from({ length: 16 }, (_, i) => [
    9.5 * Math.cos((i * Math.PI) / 8),
    9.5 * Math.sin((i * Math.PI) / 8),
  ]),
  true,
)
street(14, [
  [13, -233],
  [1, -202],
  [0, -171],
  [-13, -129],
  [-5, -79],
  [-2, -40],
  [0, -10],
])
street(13, [[0, 10], ...deck(0, 24, 188), [-13, 212], [-13, 233]], false, 0)
street(11, [[-132, 9], ...deck(-120, 24, 188), [-161, 200], [-173, 233]], false, -120)
street(
  16,
  Array.from({ length: 91 }, (_, i) => [express(i * 4 - 136), i * 4 - 136]),
)
// North bank. Sweeping fan of tram streets, a temple ring and a dock spur.
street(12, [
  [-233, -160],
  [-177, -166],
  [-143, -200],
  [-96, -198],
  [-50, -175],
  [0, -171],
  [58, -189],
  [115, -180],
  [176, -160],
  [233, -160],
])
street(8, [
  [-147, -233],
  [-143, -200],
  [-119, -154],
  [-84, -120],
  [-45, -92],
  [-35, -53],
  [-54, -5],
])
street(7, [
  [-177, -166],
  [-125, -137],
  [-96, -110],
  [-114, -79],
  [-132, -80],
  [-175, -80],
  [-182, -108],
])
street(10, [
  [-175, -80],
  [-139, -55],
  [-99, -48],
  [-35, -53],
  [-2, -40],
  [28, -39],
  [66, -15],
])
street(6, [
  [-132, 9],
  [-110, -10],
  [-99, -48],
  [-76, -68],
  [-45, -92],
])
street(5, [
  [-139, -55],
  [-166, -35],
  [-181, 0],
])
street(5, [
  [-91, 6],
  [-74, -18],
  [-76, -68],
])
street(4, [
  [-35, -53],
  [-15, -69],
  [-5, -79],
])
street(7, [
  [-119, -154],
  [-77, -171],
  [-50, -175],
])
street(9, [
  [-84, -120],
  [-52, -132],
  [-13, -129],
  [22, -103],
  [55, -99],
  [95, -124],
  [115, -180],
])
street(6, [
  [-52, -132],
  [-45, -92],
  [-5, -79],
  [32, -83],
  [55, -99],
])
street(8, [
  [53, -233],
  [58, -189],
  [48, -153],
  [22, -103],
  [28, -39],
])
street(6, [
  [48, -153],
  [73, -161],
  [91, -146],
  [95, -124],
])
street(5, [
  [173, -233],
  [151, -202],
  [115, -180],
])
street(11, [
  [176, -160],
  [175, -125],
  [154, -93],
  [141, -34],
])
street(6, [
  [95, -124],
  [133, -134],
  [175, -125],
  [207, -114],
])
street(8, [
  [55, -99],
  [75, -72],
  [81, -50],
  [85, -31],
])
street(5, [
  [66, -15],
  [70, -46],
  [75, -72],
  [111, -85],
  [154, -93],
])
street(4, [
  [198, 0],
  [194, -26],
  [173, -48],
  [141, -34],
])
// Exchange district and the port. Quay roads collect short freight branches.
street(12, [
  [-205, 60],
  [-179, 79],
  [-115, 80],
  [-77, 80],
  [-27, 80],
  [21, 78],
  [72, 75],
  [122, 67],
  [155, 60],
  [191, 47],
  [233, 40],
])
street(7, [
  [-233, 40],
  [-180, 40],
  [-125, 29],
  [-91, 6],
  [-67, 31],
  [-77, 80],
])
street(6, [
  [-181, 0],
  [-180, 40],
  [-205, 60],
])
street(8, [
  [-67, 31],
  [-42, 40],
  [7, 38],
  [35, 31],
  [66, -15],
])
street(5, [[-42, 40], [-29, 47], [-26, 62], [-27, 80], ...deck(-40, 88, 116), [-45, 147], [-81, 200]])
street(5, [
  [35, 31],
  [49, 59],
  [72, 75],
])
street(7, [
  [85, -31],
  [84, 3],
  [104, 17],
  [145, 20],
  [175, -6],
])
street(5, [
  [145, 20],
  [155, 60],
])
street(8, [
  [104, 17],
  [93, 47],
  [122, 67],
])
street(5, [
  [191, 47],
  [204, 26],
  [198, 0],
])
// South bank. Offset bridge approaches, fishing village and tidal delta.
street(9, [[-205, 60], [-189, 81], ...deck(-200, 88, 116), [-196, 156], [-201, 211]])
street(10, [
  [-233, 160],
  [-196, 156],
  [-142, 147],
  [-95, 122],
  [-39, 123],
  [5, 128],
  [34, 150],
  [69, 157],
  [118, 167],
  [166, 154],
  [213, 120],
])
street(8, [[72, 75], [93, 84], ...deck(80, 88, 116), [69, 157], [79, 194], [120, 200], [147, 233]],false,80)
street(7, [[155, 60], [172, 84], ...deck(160, 88, 116), [166, 154], [145, 185], [120, 200]],false,160)
street(6, [[191, 47], [211, 76], ...deck(200, 88, 116), [213, 120], [233, 160]])
street(5, [
  [-196, 156],
  [-165, 174],
  [-161, 200],
  [-115, 185],
  [-81, 200],
  [-49, 219],
  [-13, 212],
])
street(6, [
  [-95, 122],
  [-81, 153],
  [-115, 185],
])
street(7, [
  [-81, 153],
  [-45, 147],
  [-11, 170],
  [30, 189],
  [79, 194],
])
street(5, [
  [34, 150],
  [30, 189],
  [49, 220],
])
street(4, [
  [118, 167],
  [110, 142],
  [125, 121],
  [159, 126],
])
// The narrow approach from Tide Cut and the split level ferry docks.
street(7, [
  [-53, 233],
  [-49, 219],
  [-49, 193],
  [-45, 147],
])
street(8, [
  [-233, -40],
  [-202, -43],
  [-166, -35],
])
street(5, [
  [-202, -43],
  [-212, -21],
  [-181, 0],
])
street(6, [
  [193, -136],
  [175, -125],
])
street(6, [
  [-89, 224],
  [-81, 200],
  [-92, 173],
  [-81, 153],
])
// Distance field shared by paving, land reclamation, routing and parcel fitting.
// Distances in sixteenths of a metre. R = axis, G = half width with three
// low bits for approach markings, B = dash phase, A = second curb biased by 4 m.
const bias = 64
export const resolution = 2048
export const pavement = new Uint8Array(resolution * resolution * 4).fill(255)
const scale = resolution / 512
function bake() {
  const owner = new Uint8Array(resolution * resolution)
  const station = new Uint16Array(owner.length)
  for (const [id, { points, r }] of streets.entries()) {
    const pad = r + 4
    for (let i = 0; i < points.length - 1; i += 3) {
      const a = points[i],
        b = points[Math.min(i + 3, points.length - 1)]
      const dx = b.x - a.x,
        dz = b.z - a.z,
        len = dx * dx + dz * dz
      for (
        let y = Math.floor((Math.min(a.z, b.z) - pad + 256) * scale);
        y < (Math.max(a.z, b.z) + pad + 256) * scale;
        y++
      ) {
        for (
          let x = Math.floor((Math.min(a.x, b.x) - pad + 256) * scale);
          x < (Math.max(a.x, b.x) + pad + 256) * scale;
          x++
        ) {
          const u = (x + 0.5) / scale - 256 - a.x,
            v = (y + 0.5) / scale - 256 - a.z
          const t = Math.max(0, Math.min(1, (u * dx + v * dz) / len))
          const d = Math.round(16 * Math.sqrt((u - t * dx) ** 2 + (v - t * dz) ** 2))
          if (d > pad * 16) continue
          const key = y * resolution + x,
            k = key * 4
          const delta = d - r * 16,
            old = owner[key] ? pavement[k] - pavement[k + 1] : 999
          if (owner[key] !== id + 1)
            pavement[k + 3] = Math.min(pavement[k + 3], Math.max(0, bias + Math.max(delta, old)))
          if (delta >= old) continue
          owner[key] = id + 1
          pavement[k] = d
          pavement[k + 1] = r * 16
          const along = i + t * Math.min(3, points.length - 1 - i)
          station[key] = Math.round(along * 4)
          pavement[k + 2] = Math.floor(along * 64) % 256
        }
      }
    }
  }
  // Measure where each approach first touches the other carriageway,
  // across its whole width. This keeps zebra bars square to the approach
  // even where two roads meet at a shallow angle.
  const approaches = streets.map(({ points, r, loop }, id) => {
    const gaps = new Uint8Array(points.length).fill(8)
    if (r < 3.5 || loop) return gaps
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i],
        q = points[i + 1]
      for (let side = -1; side <= 1; side++) {
        const x = p.x + side * (r - 0.7) * (q.z - p.z)
        const z = p.z - side * (r - 0.7) * (q.x - p.x)
        const key = Math.floor((x + 256) * scale) + resolution * Math.floor((z + 256) * scale)
        if (owner[key] !== id + 1 || pavement[key * 4 + 3] <= bias + 4) gaps[i] = 0
      }
    }
    for (let i = 1; i < gaps.length; i++) gaps[i] = Math.min(gaps[i], gaps[i - 1] + 1)
    for (let i = gaps.length - 2; i >= 0; i--) gaps[i] = Math.min(gaps[i], gaps[i + 1] + 1)
    return gaps
  })
  for (let key = 0; key < owner.length; key++) {
    if (!owner[key]) continue
    const gaps = approaches[owner[key] - 1]
    const along = station[key] / 4
    const i = Math.floor(along)
    const gap = gaps[i] + ((gaps[i + 1] ?? gaps[i]) - gaps[i]) * (along - i)
    pavement[key * 4 + 1] |= Math.max(0, 7 - Math.round(gap * 2))
  }
}
bake()
export function margin(x, z) {
  if (Math.max(Math.abs(x), Math.abs(z)) >= 256) return Infinity
  const i = 4 * (Math.floor((x + 256) * scale) + resolution * Math.floor((z + 256) * scale))
  return pavement[i] === 255 ? Infinity : (pavement[i] - (pavement[i + 1] & 248)) / 16
}
export function* curbs(spacing) {
  for (const { points, r } of streets) {
    for (let i = 4; i < points.length - 2; i += spacing) {
      const p = points[i],
        q = points[i + 1],
        angle = Math.atan2(q.x - p.x, q.z - p.z)
      for (const side of [-1, 1]) {
        const x = p.x + side * (r + 1.6) * Math.cos(angle),
          z = p.z - side * (r + 1.6) * Math.sin(angle)
        if (margin(x, z) > 1) yield { x, z, angle, side, r }
      }
    }
  }
}
