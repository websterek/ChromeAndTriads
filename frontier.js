import { arteries, outerLand } from './ranges.js'
import { margin } from './roads.js'
import { CatmullRomCurve3, Vector3 } from 'three'

export const limit = 560
export const mapSpan = 2 * limit + 20
export const regions = [
  {
    name: 'GLASS PINES',
    x: 0,
    z: -330,
    color: '#a2e8ff',
    ground: '#1e3854',
    site: 'Aurora Observatory',
    role: 'Scout',
    message:
      'The stars didn’t go out. They’re waiting for a reply. We built this observatory to hear a voice from Earth.',
  },
  {
    name: 'EMBER FLATS',
    x: 330,
    z: 0,
    color: '#ffae55',
    ground: '#592f32',
    site: 'Turbine Nine',
    role: 'Engineer',
    message:
      'We kept the rotors turning for eighty years after the last order arrived. I finally asked what we were powering.',
  },
  {
    name: 'MOSS DELTA',
    x: 0,
    z: 330,
    color: '#67ffaf',
    ground: '#133a36',
    site: 'Spore Nursery',
    role: 'Medic',
    message:
      'An orchard, underwater. Each seed carries an entire season of birdsong. We were supposed to grow a home for someone.',
  },
  {
    name: 'ION COAST',
    x: -330,
    z: 0,
    color: '#db9bff',
    ground: '#342a54',
    site: 'Last Light',
    role: 'Courier',
    message: 'I carried the last transmission. It was four words long. “Build it for yourselves.”',
  },
]
export function relayPoint(r) {
  return { x: r.x + (r.x === 0 ? 10 : 0), z: r.z - (r.x === 0 ? 0 : 10) }
}
export function regionAt(x, z) {
  if (Math.max(Math.abs(x), Math.abs(z)) < 240) return null
  return Math.abs(x) > Math.abs(z) ? regions[x > 0 ? 1 : 3] : regions[z > 0 ? 2 : 0]
}
const innerCoast = (z) => -365 + 10 * Math.sin(z * 0.036) + 6 * Math.sin(z * 0.082)
function spline(points, loop = false) {
  const path = new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, 0, z)),
    loop,
  )
  return path.getSpacedPoints(Math.ceil(path.getLength() / 3))
}
export const ring = spline(
  [
    [0, -312],
    [83, -278],
    [175, -320],
    [282, -314],
    [339, -233],
    [305, -148],
    [319, -90],
    [312, 0],
    [295, 90],
    [355, 197],
    [317, 273],
    [208, 343],
    [122, 292],
    [0, 312],
    [-106, 346],
    [-201, 295],
    [-285, 311],
    [-319, 252],
    [-274, 145],
    [-308, 82],
    [-312, 0],
    [-283, -102],
    [-317, -194],
    [-266, -291],
    [-145, -341],
    [-75, -302],
  ],
  true,
)
// Coastal freight travels on a one-way lane alongside the timed circuit.
export const freight = ring.slice(0, -1).map((p, i) => {
  const next = ring[i + 1],
    dx = next.x - p.x,
    dz = next.z - p.z,
    scale = 11.7 / Math.hypot(dx, dz)
  return { x: p.x + dz * scale, z: p.z - dx * scale }
})
const roads = [ring, [...freight, freight[0]]]
// Each feeder meets a particular bend or fork on the coast.
const feeders = [
  [
    8,
    [
      [-147, -228],
      [-141, -257],
      [-154, -302],
      [-145, -341],
    ],
  ],
  [
    12,
    [
      [13, -228],
      [18, -253],
      [0, -312],
    ],
  ],
  [
    7,
    [
      [53, -228],
      [44, -251],
      [18, -253],
    ],
  ],
  [
    8,
    [
      [173, -228],
      [148, -267],
      [175, -320],
    ],
  ],
  [
    7,
    [
      [228, -160],
      [254, -161],
      [287, -145],
      [305, -148],
    ],
  ],
  [
    12,
    [
      [228, 0],
      [267, -19],
      [290, -12],
      [312, 0],
    ],
  ],
  [
    8,
    [
      [228, 40],
      [250, 31],
      [267, -19],
    ],
  ],
  [
    9,
    [
      [228, 160],
      [262, 134],
      [295, 90],
    ],
  ],
  [
    7,
    [
      [147, 228],
      [164, 257],
      [149, 278],
      [122, 292],
    ],
  ],
  [
    11,
    [
      [-13, 228],
      [-12, 268],
      [0, 312],
    ],
  ],
  [
    6,
    [
      [-53, 228],
      [-44, 257],
      [-12, 268],
    ],
  ],
  [
    8,
    [
      [-173, 228],
      [-167, 260],
      [-201, 295],
    ],
  ],
  [
    7,
    [
      [-228, 160],
      [-251, 164],
      [-274, 145],
    ],
  ],
  [
    13,
    [
      [-228, 0],
      [-260, -6],
      [-312, 0],
    ],
  ],
  [
    8,
    [
      [-228, -40],
      [-260, -37],
      [-274, -15],
      [-312, 0],
    ],
  ],
  [
    9,
    [
      [-228, -160],
      [-266, -150],
      [-296, -171],
      [-317, -194],
    ],
  ],
]
for (const [, controls] of feeders) roads.push(spline(controls))
// Ferry spurs connect the islands to the ring.
const causeways = [
  spline([
    [-312, 0],
    [-260, -37],
    [-217, -65],
    [-175, -80],
    [-132, -80],
  ]),
  spline([
    [-285, 311],
    [-243, 254],
    [-201, 211],
    [-161, 200],
  ]),
  spline([
    [175, -320],
    [210, -270],
    [219, -221],
    [212, -201],
    [196, -173],
    [176, -160],
  ]),
  spline([
    [355, 197],
    [301, 176],
    [260, 134],
    [213, 120],
  ]),
  spline([
    [-312, 0],
    [-250, 23],
    [-218, 40],
    [-180, 40],
  ]),
  spline([
    [319, -90],
    [267, -103],
    [240, -136],
    [205, -160],
  ]),
  spline([
    [-201, 295],
    [-167, 260],
    [-111, 233],
    [-81, 200],
  ]),
  spline([
    [-266, -291],
    [-230, -256],
    [-175, -227],
    [-143, -200],
  ]),
]
roads.push(...causeways)
const widths = [13, 7, ...feeders.map(([w]) => w), 9, 7, 10, 9, 10, 8, 7, 8]
export const feederRoads = roads.slice(2)
export const highways = arteries.map(([, points]) => spline(points))
roads.push(...highways)
widths.push(...arteries.map(([w]) => w))
// The same metre cells define the shoreline for Planck, pedestrians, the atlas and GPU.
// Channels are water even far inside the old rectangular city. The outer raceway
// and the few designated bridges have continuous paved decks across those channels.
const width = limit * 2
export const coast = new Uint8Array(width * width * 4)
const offset = (x, z) => ((Math.floor(z) + limit) * width + Math.floor(x) + limit) * 4
function stamp(path, r) {
  for (const p of path) {
    for (let z = Math.floor(p.z - r); z <= p.z + r; z++)
      for (let x = Math.floor(p.x - r); x <= p.x + r; x++)
        if ((x + 0.5 - p.x) ** 2 + (z + 0.5 - p.z) ** 2 <= r * r) coast[offset(x, z) + 3] = 255
  }
}
stamp(ring, 15)
stamp(freight, 7)
for (const route of feederRoads) stamp(route, 7)
for (const [i, route] of highways.entries()) stamp(route, arteries[i][0] / 2 + 3)
export function sea(x, z) {
  return Math.max(Math.abs(x), Math.abs(z)) >= limit || coast[offset(x, z)] === 255
}
export function dry(x, z, r = 0) {
  if (sea(x, z)) return false
  if (!r) return true
  return (
    !sea(x - r, z - r) &&
    !sea(x + r, z - r) &&
    !sea(x - r, z + r) &&
    !sea(x + r, z + r) &&
    !sea(x - r, z) &&
    !sea(x + r, z) &&
    !sea(x, z + r) &&
    !sea(x, z - r)
  )
}
const sq = (v) => v * v
for (let z = -limit; z < limit; z++) {
  const shore = innerCoast(z)
  for (let x = -limit; x < limit; x++) {
    const k = offset(x, z)
    const ripple =
      6 * Math.sin(x * 0.067 + z * 0.051) +
      3 * Math.sin(x * 0.13 - z * 0.079) +
      1.5 * Math.cos(z * 0.32 + x * 0.23)
    const edge = (sq(sq(x / 382)) + sq(sq(z / 372))) ** 0.25
    const bay = sq((x + 287) / 206) + sq((z + 112 + 25 * Math.sin(x * 0.014)) / 89)
    const south = sq((x + 230) / 103) + sq((z - 263) / 110)
    const inlet = sq((x - 259) / 92) + sq((z + 174) / 139)
    const sound = sq((x - 244) / 102) + sq((z - 234) / 89)
    const island =
      (Math.abs(x + 182) < 13 && z >= -34 && z < 5) ||
      (Math.abs(x - 206) < 13 && Math.abs(z + 100) < 16) ||
      (x > 142 && x < 210 && Math.abs(z + 120) < 8) ||
      sq((x + 170) / 36) + sq((z + 100) / 35) < 1
    // Two estuaries meet the freight canal. Reclaimed quays break up the inner shoreline.
    const estuary =
      x < -78 && Math.abs(z - 104 - 9 * Math.sin(x * 0.053)) < Math.min(54, (-78 - x) * 0.31) + ripple * 0.6
    const cut = z > -95 && z < 98 && Math.abs(x + 147 + 28 * Math.sin(z * 0.039)) < 14 + ripple * 0.5
    const cove =
      x > 100 && Math.abs(z - 94 - 16 * Math.sin(x * 0.023)) < Math.min(37, (x - 100) * 0.29) + ripple * 0.5
    const basin = z > 85 && z < 257 && Math.abs(x - 95 - 33 * Math.sin(z * 0.038)) < 14 + ripple * 0.55
    const tidal =
      estuary ||
      cut ||
      cove ||
      basin ||
      x < shore ||
      edge > 1 + ripple * 0.003 ||
      Math.min(bay, south, inlet, sound) < 1 + ripple * 0.013
    const causeway = coast[k + 3] > 0
    const dock =
      margin(x, z) < 2.6 ||
      (Math.abs(x + 205) < 13 && Math.abs(z - 60) < 14) ||
      (Math.abs(x + 148) < 6 && Math.abs(z - 72) < 8) ||
      (Math.abs(x - 134) < 16 && Math.abs(z - 140) < 15) ||
      (Math.abs(x - 155) < 12 && Math.abs(z - 60) < 14) ||
      (Math.abs(x - 94) < 12 && Math.abs(z - 140) < 14) ||
      (Math.abs(x - 49) < 12 && Math.abs(z - 220) < 14) ||
      (Math.abs(x + 182) < 12 && Math.abs(z + 100) < 16)
    const reserve =
      Math.min(sq(x + 330) + sq(z), sq(x - 330) + sq(z), sq(x) + sq(z - 330), sq(x) + sq(z + 330)) < 26 * 26
    const wet = tidal && !reserve && !island && !causeway && !dock && !outerLand(x, z, ripple)
    coast[k] = wet ? 255 : 0
    const city =
      Math.hypot((x - 10) / 237, z / 227) -
      0.071 * Math.sin(x * 0.035 + z * 0.017) -
      0.052 * Math.cos(z * 0.051)
    coast[k + 1] = Math.min(255, Math.max(0, Math.round((1.05 - city + ripple * 0.004) * 2300)))
    coast[k + 3] = causeway ? 255 : 0
  }
}
export const waterRuns = []
for (let z = -limit; z < limit; z++) {
  let start = null
  for (let x = -limit; x <= limit; x++) {
    if (x < limit && sea(x, z)) {
      if (start === null) start = x
      if (!sea(x + 1, z) || !sea(x - 1, z) || !sea(x, z + 1) || !sea(x, z - 1)) coast[offset(x, z) + 2] = 255
    } else if (start !== null) {
      waterRuns.push([start, z, x - start])
      start = null
    }
  }
}
export function drawWater(ctx) {
  ctx.fillStyle = '#063452'
  for (const [x, z, w] of waterRuns) ctx.fillRect(x, z, w, 1.3)
  ctx.fillStyle = '#27a7bd'
  for (const [x, z, w] of waterRuns)
    for (let u = x; u < x + w; u++) if (coast[offset(u, z) + 2]) ctx.fillRect(u, z, 1.2, 1.2)
}
export function roadDistance(x, z) {
  let d = Infinity
  for (const route of roads)
    for (const p of route) {
      const dx = p.x - x,
        dz = p.z - z
      d = Math.min(d, dx * dx + dz * dz)
    }
  return Math.sqrt(d)
}
function lanes(ctx, color, width) {
  ctx.strokeStyle = color
  ctx.lineJoin = 'round'
  for (const [i, path] of roads.entries()) {
    ctx.lineWidth = width < 1 ? width : widths[i] + width - 11
    ctx.beginPath()
    ctx.moveTo(path[0].x, path[0].z)
    for (let p of path) ctx.lineTo(p.x, p.z)
    ctx.stroke()
  }
}
// Interpolate distances before drawing the paint. A magnified bitmap would
// bake the texture's stair steps into the shoulder and centre line.
export function highwayField() {
  const density = 3,
    size = 2 * limit * density
  const data = new Uint8Array(size * size * 2)
  for (const [i, path] of roads.entries()) {
    const radius = widths[i] / 2
    let along = 0
    for (let j = 1; j < path.length; j++) {
      const a = path[j - 1],
        b = path[j]
      const dx = b.x - a.x,
        dz = b.z - a.z
      const length = Math.hypot(dx, dz)
      if (!length) continue
      const low = (x, y) => Math.max(0, Math.floor((Math.min(x, y) + limit - radius - 2) * density))
      const high = (x, y) => Math.min(size, Math.ceil((Math.max(x, y) + limit + radius + 2) * density))
      const x0 = low(a.x, b.x),
        x1 = high(a.x, b.x)
      const z0 = low(a.z, b.z),
        z1 = high(a.z, b.z)
      for (let z = z0; z < z1; z++) {
        const v = (z + 0.5) / density - limit - a.z
        for (let x = x0; x < x1; x++) {
          const u = (x + 0.5) / density - limit - a.x
          const t = Math.min(length, Math.max(0, (u * dx + v * dz) / length))
          const d = Math.sqrt((u - (dx * t) / length) ** 2 + (v - (dz * t) / length) ** 2)
          const k = 2 * (z * size + x)
          // Signed clearance, 64 levels per metre. Max merges intersecting roads.
          data[k] = Math.min(255, Math.max(data[k], Math.round(128 + 64 * (radius - d))))
          if (d < 2) {
            const gap = Math.abs(((along + t + 1.5) % 6) - 3) - 1.5
            const stripe = Math.min(0.255 - d, -gap)
            data[k + 1] = Math.max(data[k + 1], Math.round(128 + 64 * stripe))
          }
        }
      }
      along += length
    }
  }
  return { data, size }
}
export function drawFrontier(ctx) {
  ctx.save()
  ctx.fillStyle = '#142437'
  ctx.fillRect(-limit, -limit, limit * 2, limit * 2)
  // Follow the ecoregions with offset contour bands instead of radial wedges.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = regions[i].ground
    ctx.beginPath()
    ctx.moveTo(-limit, -limit)
    ctx.lineTo(limit, -limit)
    for (let x = limit; x >= -limit; x -= 5)
      ctx.lineTo(x, -207 + 24 * Math.sin(x * 0.025 + i) + 12 * Math.cos(x * 0.054))
    ctx.fill()
    ctx.rotate(Math.PI / 2)
  }
  lanes(ctx, '#0e172c', 14)
  lanes(ctx, '#76889e', 11)
  ctx.restore()
}

// Start the rally on the highway nearest the driver and run one full clockwise lap.
export function rallyCourse(p) {
  const stride = 14
  let start = 0
  const distance = (a) => Math.hypot(p.x - a.x, p.z - a.z)
  for (let i = 1; i < ring.length - 1; i++) if (distance(ring[i]) < distance(ring[start])) start = i
  const count = Math.round((ring.length - 1) / stride)
  return Array.from({ length: count + 1 }, (_, i) => {
    const point = ring[(start + Math.round((i * (ring.length - 1)) / count)) % (ring.length - 1)]
    return {
      x: point.x,
      z: point.z,
      name: i === 0 ? 'Starting line' : i === count ? 'Finish line' : 'Gate ' + i + ' / ' + count,
    }
  })
}

// Give roadside installations the same setback as the outer road renderer.
export function* outerShoulders() {
  for (const [i, path] of roads.entries()) {
    for (let k=1; k<path.length; k++) {
      const p=path[k], q=path[k-1]
      const angle=Math.atan2(p.x-q.x,p.z-q.z)
      for (const side of [-1,1]) {
        const d=side*(widths[i]/2+1.6)
        yield {x:p.x+d*Math.cos(angle),z:p.z-d*Math.sin(angle),angle,side,r:widths[i]/2}
      }
    }
  }
}

export function besideHighway(x,z,clearance) {
  return roads.some((road,i)=>{
    const limit=(widths[i]*.5+clearance)**2
    return road.some(p=>(p.x-x)**2+(p.z-z)**2<limit)
  })
}
