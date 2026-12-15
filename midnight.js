import { streets } from './roads.js'

// Use the same metre-spaced splines as the pavement and traffic. Leave a run-up
// at either end so the grid can move back if another car is waiting there.
export function stage(id, reverse, name, key, route, seconds, pace, reward, calls, outro) {
  const road = streets[id].points.slice()
  if (reverse) road.reverse()
  return { type: name, key, route, seconds, pace, reward, road, calls, outro }
}

export const cup = [
  stage(
    1,
    false,
    'Market Lights',
    'marketBest',
    'East from Foundry Circle',
    36,
    [14, 21],
    550,
    [
      ['ZIP', 'See that empty bus in the photo? My sister drove it the night the city went dark.'],
      ['RILL', 'Zip, I was on the bus. I remember every stop.'],
      ['ZIP', 'So why did you come home alone?'],
    ],
    'RILL  /  The driver gave me a route card. Hold it up to the light.',
  ),
  stage(
    7,
    true,
    'Northbound Static',
    'staticBest',
    'West along the northern ridge',
    60,
    [27, 39],
    850,
    [
      ['VALE', 'The pinholes in this card spell out a radio frequency.'],
      ['RILL', 'Tune in. She kept broadcasting until every passenger got home.'],
      ['ZIP', 'That little whistle at the end. She used to do that to call me in for dinner.'],
    ],
    'ZIP  /  There’s a new timestamp on this recording. It’s from tonight.',
  ),
  stage(
    37,
    false,
    'Last Bus Home',
    'busBest',
    'East across the southern waterfront',
    53,
    [26, 37],
    1050,
    [
      ['RILL', 'I promised her I’d keep the route open. We need the prize money to run the bus.'],
      ['ZIP', 'Wait. Is that a headlight behind the finish line?'],
      ['MARA', 'Last service to Foundry Circle. Zip, save me a seat for the ride back.'],
    ],
    'MARA  /  I can drive myself home, kid. I just wanted someone to come with me.',
  ),
  stage(
    9,
    false,
    'Lantern Hairpin',
    'lanternBest',
    'Hook west around the lantern district',
    32,
    [12, 17],
    680,
  ),
  stage(16, true, 'Ridge Reverb', 'ridgeBest', 'Dive through the northern S bends', 35, [13, 19], 810),
]

// The encore tracks leave previously earned bus passes and trails intact.
export const cupComplete = (data) => cup.slice(0, 3).every((event) => data[event.key] != null)
export const unlocked = (data, i) => i === 0 || data[cup[i - 1].key] != null

export function streetCourse(road) {
  const first = 32,
    last = road.length - 12
  const path = []
  let length = 0
  for (let i = first; i <= last; i++) {
    const { x, z } = road[i]
    if (i > first) length += Math.hypot(x - road[i - 1].x, z - road[i - 1].z)
    path.push({ x, z, length })
  }
  const count = Math.ceil(length / 32)
  const course = Array.from({ length: count + 1 }, (_, i) => {
    const point = path[Math.round(((path.length - 1) * i) / count)]
    return {
      ...point,
      along: point.length,
      name: i === 0 ? 'Starting line' : i === count ? 'Finish line' : 'Gate ' + i,
    }
  })
  return { path, course, length }
}

export function startGrid(event, available) {
  for (let i = 22; i >= 4; i -= 2) {
    const p = event.road[i],
      q = event.road[i + 3]
    const angle = Math.atan2(p.x - q.x, p.z - q.z)
    for (const offset of [0, 2.7, -2.7]) {
      const x = p.x + offset * Math.cos(angle),
        z = p.z - offset * Math.sin(angle)
      if (available(x, z, angle)) return { x, z, angle }
    }
  }
}

function courseArt(event) {
  const { path } = streetCourse(event.road)
  const left = Math.min(...path.map((p) => p.x)),
    right = Math.max(...path.map((p) => p.x))
  const top = Math.min(...path.map((p) => p.z)),
    bottom = Math.max(...path.map((p) => p.z))
  const scale = Math.min(228 / (right - left), 62 / (bottom - top))
  const xy = (p) => [125 + (p.x - (left + right) / 2) * scale, 44 + (p.z - (top + bottom) / 2) * scale]
  const line = path
    .filter((_, i) => i % 4 === 0 || i === path.length - 1)
    .map((p) => xy(p).map(Math.round).join(','))
    .join(' ')
  const [x, z] = xy(path[0]),
    [u, v] = xy(path.at(-1))
  return (
    '<svg viewBox="0 0 250 88" aria-hidden="true"><polyline fill="none" stroke="#010718" stroke-width="10" points="' +
    line +
    '"/><polyline fill="none" stroke="currentColor" stroke-width="3" points="' +
    line +
    '"/><circle fill="#071127" stroke="white" stroke-width="3" r="5" cx="' +
    x +
    '" cy="' +
    z +
    '"/><rect fill="#ffe665" width="11" height="11" x="' +
    (u - 5) +
    '" y="' +
    (v - 5) +
    '"/></svg>'
  )
}

export function cupBoard(data) {
  const cards = cup
    .map((event, i) => {
      const best = data[event.key],
        open = unlocked(data, i)
      return (
        '<article class="' +
        (open ? '' : 'locked') +
        '"><div class="cup-code">0' +
        (i + 1) +
        '　 /　 ' +
        (best == null
          ? open
            ? 'OPEN'
            : 'LOCKED'
          : ['', 'GOLD', 'SILVER', 'BRONZE'][data[event.key + 'Rank'] || 3]) +
        '</div>' +
        '<h3>' +
        event.type +
        '</h3>' +
        courseArt(event) +
        '<div>' +
        event.route +
        '</div><small>' +
        Math.round(streetCourse(event.road).length) +
        ' m　•　' +
        event.seconds +
        ' s　•　₡' +
        event.reward +
        '</small>' +
        '<div data-action-slot></div></article>'
      )
    })
    .join('')
  return (
    '<div class="cup-brief"><strong>ZIP & RILL　 /　 01:10</strong>It’s been a year since the last night bus. Win us a route back home.</div>' +
    '<div class="cup-grid">' +
    cards +
    '</div><div class="cup-help">W accelerates. Steer with A and D. Hold Shift for boost. Brake with Space. Cross every gold gate before time runs out.</div>' +
    '<div class="cup-prize">' +
    (cupComplete(data)
      ? 'Afterglow trails unlocked<br>P → MARA • Free night bus'
      : 'Finish the first three stages for trails, free bus rides and two encore races.') +
    '</div>'
  )
}

// Keep replay data small and independent of display refresh rate. Always retain
// gate crossings so the car reaches each split at its recorded time.
export function recordDrive(race, car, seconds, gate = false) {
  const { frames, splits } = race.recording
  const ms = Math.round(seconds * 1000)
  if (gate) splits.push(seconds)
  if (frames.length && ms === frames.at(-4)) return
  if (!gate && frames.length && ms - frames.at(-4) < 100) return
  // Keep the frame identical before and after JSON serialization, which drops negative zero.
  frames.push(ms, Math.round(car.x * 100) + 0, Math.round(car.z * 100) + 0, Math.round(car.angle * 1000) + 0)
}

export function validDrive(replay, race, best) {
  const { frames, splits } = replay ?? {}
  return (
    Array.isArray(splits) &&
    splits.length === race.course.length &&
    splits.every(Number.isFinite) &&
    splits.at(-1) === best &&
    Array.isArray(frames) &&
    frames.length >= 8 &&
    frames.length % 4 === 0 &&
    frames[0] === 0 &&
    frames.at(-4) === Math.round(best * 1000) &&
    frames.every((v, i) => Number.isFinite(v) && (i % 4 || !i || v > frames[i - 4]))
  )
}

export const personalColor = '#bb95ff'
export function replayCar({ frames }, seconds) {
  const ms = seconds * 1000
  if (ms >= frames.at(-4)) return
  let lo = 0,
    hi = frames.length / 4 - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (frames[4 * mid] <= ms) lo = mid
    else hi = mid
  }
  const i = 4 * lo
  const f = (ms - frames[i]) / (frames[i + 4] - frames[i])
  const position = (j) => (frames[j] + f * (frames[j + 4] - frames[j])) / 100
  const turn = (frames[i + 7] - frames[i + 3]) / 1000
  const angle = frames[i + 3] / 1000 + f * Math.atan2(Math.sin(turn), Math.cos(turn))
  return { x: position(i + 1), z: position(i + 2), angle, color: personalColor }
}
