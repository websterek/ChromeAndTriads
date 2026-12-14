// Street equipment shares a 12 cm grid. Each shape is built once, then cloned.
const ink = '#14172f',
  steel = '#536283',
  ice = '#bffaff',
  pink = '#ff358d',
  orange = '#ff831c',
  yellow = '#ffda47',
  mint = '#5bffd1',
  red = '#ef4144',
  plum = '#8446cd',
  blue = '#337aff'

function wheels(f) {
  for (const x of [-5, 3])
    for (const z of [-4, 2]) {
      f(x, 0, z, 2, 4, 3, ink)
      f(x, 1, z + 1, 2, 2, 1, steel)
    }
  f(-4, 3, -4, 8, 2, 9, steel)
}

export const equipment = {
  'Noodle cart': {
    skill: 'Serve ramen',
    hint: 'Restore 30 hull',
    color: orange,
    density: 64,
    paint(f) {
      wheels(f)
      f(-4, 4, -4, 8, 4, 8, red)
      f(-5, 8, -5, 10, 1, 10, yellow)
      for (const x of [-4, 3]) f(x, 9, -4, 1, 6, 1, ink)
      for (let x = -5; x < 5; x += 2) {
        f(x, 15, -5, 2, 1, 10, (x + 5) % 4 === 0 ? red : ice)
        f(x, 14, 4, 2, 1, 1, (x + 5) % 4 === 0 ? red : ice)
        f(x, 16, -3, 2, 1, 6, (x + 5) % 4 === 0 ? red : ice)
      }
      f(-3, 9, -1, 5, 2, 4, steel)
      f(-3, 11, -1, 5, 1, 4, ice)
      f(-2, 11, 0, 3, 1, 2, orange)
      f(3, 10, -3, 2, 4, 2, pink)
      f(-2, 5, 4, 4, 2, 1, ice)
    },
  },
  'Bloom cart': {
    skill: 'Calm crowd',
    hint: 'Calm frightened pedestrians within 12 m',
    color: pink,
    density: 38,
    paint(f) {
      wheels(f)
      f(-4, 4, -4, 8, 3, 8, '#b56346')
      f(-5, 6, -5, 10, 1, 10, '#ffc079')
      f(-4, 6, -4, 8, 1, 8, '#352438')
      for (const [x, z, h, c] of [
        [-3, -2, 10, yellow],
        [0, -3, 14, pink],
        [3, 0, 12, plum],
        [-2, 2, 12, red],
        [1, 3, 9, ice],
      ]) {
        f(x, 7, z, 1, h - 7, 1, '#58cc57')
        f(x - 1, 8, z, 3, 1, 1, '#85ee58')
        f(x - 1, h, z - 1, 3, 1, 3, c)
        f(x, h + 1, z, 1, 1, 1, yellow)
      }
    },
  },
  Jukebox: {
    skill: 'Ghost song',
    hint: 'Project a distraction for five seconds',
    color: pink,
    density: 95,
    paint(f) {
      f(-5, 0, -3, 10, 2, 6, ink)
      f(-4, 2, -3, 8, 10, 6, plum)
      f(-3, 12, -2, 6, 2, 4, pink)
      f(-2, 14, -2, 4, 1, 4, yellow)
      for (const x of [-4, 3]) f(x, 2, -4, 1, 10, 8, pink)
      for (const z of [-4, 3]) {
        f(-3, 2, z, 6, 6, 1, ink)
        f(-2, 3, z, 4, 4, 1, steel)
        f(-1, 4, z, 2, 2, 1, pink)
        f(-3, 9, z, 6, 2, 1, mint)
      }
      for (let x = -2; x < 3; x++) f(x, 12, -1, 1, 1, 2, x % 2 ? mint : ice)
    },
  },
  'Jet fan': {
    skill: 'Gust',
    hint: 'Push loose cargo outward',
    color: mint,
    density: 55,
    paint(f) {
      f(-5, 0, -4, 10, 2, 8, ink)
      f(-2, 2, -2, 4, 3, 4, steel)
      for (let x = -5; x < 5; x++)
        for (let y = -5; y < 5; y++) {
          const d = Math.hypot(x + 0.5, y + 0.5)
          if (d > 5.1) continue
          const blade = Math.cos(Math.atan2(y + 0.5, x + 0.5) * 4 + d * 0.42) > 0.05
          f(x, y + 9, -3, 1, 1, 6, d > 4 ? orange : d < 1.6 ? yellow : blade ? mint : ink)
        }
    },
  },
  'Road beacon': {
    skill: 'Slow traffic',
    hint: 'Slow traffic within 16 m for six seconds',
    color: orange,
    density: 36,
    paint(f) {
      f(-5, 0, -3, 10, 2, 6, ink)
      for (const x of [-4, 3]) f(x, 2, -1, 1, 10, 2, steel)
      for (const y of [4, 9]) {
        f(-5, y, -2, 10, 3, 4, ice)
        for (let i = 0; i < 3; i++) for (const x of [-5, 0]) f(x + i, y + i, -2, 3, 1, 4, orange)
      }
      for (const x of [-4, 2]) f(x, 12, -1, 2, 2, 2, yellow)
    },
  },
  'Parcel trike': {
    skill: 'Courier rush',
    hint: 'Sprint for four seconds with cargo',
    color: yellow,
    density: 48,
    paint(f) {
      for (const [x, z] of [[-5, -4], [3, -4], [-1, 2]]) {
        f(x, 1, z, 2, 3, 5, ink)
        f(x, 0, z + 1, 2, 5, 3, ink)
        f(x, 2, z + 1, 2, 1, 3, steel)
        f(x, 2, z + 2, 2, 1, 1, mint)
      }
      f(-2, 3, -4, 4, 2, 8, red)
      f(-2, 5, 0, 4, 1, 2, ink)
      f(-1, 4, 3, 2, 6, 2, red)
      f(-4, 10, 3, 8, 1, 1, mint)
      f(-1, 7, 5, 2, 2, 1, ice)
      f(-4, 5, -5, 8, 4, 5, yellow)
      f(-1, 5, -5, 2, 4, 5, orange)
      f(1, 6, 0, 2, 2, 1, ice)
    },
  },
  Recycler: {
    skill: 'Collect scrap',
    hint: 'Pull loose cargo toward the bin',
    color: mint,
    density: 58,
    paint(f) {
      wheels(f)
      f(-4, 3, -4, 8, 8, 8, '#119787')
      f(-5, 10, -4, 10, 2, 8, mint)
      f(-4, 12, -3, 8, 1, 6, ink)
      for (const z of [-5, 4]) {
        f(-2, 5, z, 4, 1, 1, ice)
        f(0, 6, z, 2, 1, 1, ice)
        f(-1, 7, z, 2, 1, 1, ice)
      }
      f(-3, 12, -2, 2, 2, 3, yellow)
      f(1, 12, 1, 2, 3, 2, blue)
    },
  },
  'Solar tree': {
    skill: 'Top up',
    hint: 'Recharge 35 link energy',
    color: ice,
    density: 72,
    paint(f) {
      f(-4, 0, -4, 8, 3, 8, steel)
      f(-3, 3, -3, 6, 2, 6, mint)
      f(-1, 5, -1, 2, 10, 2, ink)
      f(-1, 10, -3, 2, 1, 6, steel)
      f(-1, 12, -3, 2, 1, 3, steel)
      for (const x of [-5, 1])
        for (const z of [-5, 1]) {
          const h = z < 0 ? 14 : 12
          f(x, h - 1, z, 4, 1, 4, steel)
          f(x, h, z, 4, 1, 4, blue)
          f(x + 1, h, z, 1, 1, 4, ice)
          f(x, h, z + 1, 4, 1, 1, ice)
          f(x < 0 ? -3 : 0, h - 2, z < 0 ? -3 : 0, 3, 1, 3, ink)
        }
    },
  },
}

const pairs = [
  ['Crate', 'Drum'],
  ['Bloom cart', 'Noodle cart'],
  ['Road beacon', 'Jet fan'],
  ['Parcel trike', 'Crate'],
  ['Recycler', 'Drum'],
  ['Solar tree', 'Jukebox'],
  ['Road beacon', 'Drum'],
  ['Crate', 'Recycler'],
  ['Bloom cart', 'Solar tree'],
  ['Jukebox', 'Noodle cart'],
  ['Jet fan', 'Parcel trike'],
]
export function curbPair(x, z, index) {
  if (index === 0) return pairs[0]
  const cell = Math.floor(x / 28) * 17 + Math.floor(z / 28) * 31
  return pairs[Math.abs(cell + index * 7) % pairs.length]
}
