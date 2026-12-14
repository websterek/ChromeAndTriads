// Service runs in both directions. Each stop has a street entrance beside
// the track. Time here is simulation time, so menus pause the schedule.
export const lines = [
  {
    name: 'North Line',
    color: '#53eaff',
    z: -83.5,
    height: 7,
    start: -76,
    end: 173,
    offset: 0,
    supports: [-61, -18, 12, 30, 73, 102, 161],
    stops: [
      [-50, 1, 'Lantern Row'],
      [8, -1, 'North Gate'],
      [77, -1, 'Juno Market'],
      [142, 1, 'East Works'],
    ],
  },
  {
    name: 'Canal Line',
    color: '#ffac41',
    z: 76.5,
    height: 12,
    start: -196,
    end: 140,
    offset: 9,
    supports: [-175, -129, -81, -42, -12, 134, 139],
    stops: [
      [-171, -1, 'Salt Wharf'],
      [-61, -1, 'Exchange'],
      [-17, -1, 'Canal Steps'],
      [112, 1, 'Ruby Pier'],
    ],
  },
]
const dwell = 3
for (const line of lines) {
  line.stops = line.stops.map(([x, side, name], index) => ({
    x,
    z: line.z + side * 4,
    side,
    name,
    index,
    line,
  }))
  const path = [...line.stops, ...line.stops.slice(1, -1).reverse()]
  line.period = 0
  line.legs = path.map((from, i) => {
    const to = path[(i + 1) % path.length]
    const start = line.period
    line.period += dwell + 2 + Math.abs(to.x - from.x) / 19
    return { from, to, start, depart: start + dwell, end: line.period }
  })
}
export const platforms = lines.flatMap((line) => line.stops)
export function service(line, time) {
  if (line.driver) return line.driver
  const phase = (time + line.offset) % line.period
  const leg = line.legs.find((l) => phase < l.end)
  const t = Math.max(0, (phase - leg.depart) / (leg.end - leg.depart))
  const x = leg.from.x + (leg.to.x - leg.from.x) * t * t * (3 - 2 * t)
  return { x, leg, stopped: phase < leg.depart }
}
export function departure(from, to, time) {
  const line = from.line
  const direction = Math.sign(to.index - from.index)
  const first = line.legs.find((l) => l.from === from && Math.sign(l.to.index - l.from.index) === direction)
  const last = line.legs.find((l) => l.to === to && Math.sign(l.to.index - l.from.index) === direction)
  const wait = (first.depart - ((time + line.offset) % line.period) + line.period) % line.period
  return { from, to, line, wait, travel: last.end - first.depart }
}

// A linked driver temporarily owns the same train used by the timetable.
export function takeTrain(line, time) {
  const { x, leg, stopped } = service(line, time)
  const speed = stopped ? 0 : (service(line, time + 0.01).x - x) * 100
  return (line.driver = { x, speed, direction: Math.sign(leg.to.x - leg.from.x), doors: 0, leg, stopped })
}
function manualLeg(line, d) {
  const east = d.direction > 0
  return (
    line.legs.find(
      (l) =>
        l.to.x > l.from.x === east &&
        (east ? l.from.x <= d.x && l.to.x > d.x : l.from.x >= d.x && l.to.x < d.x),
    ) || line.legs.find((l) => l.from.x === d.x)
  )
}
export function driveTrain(line, throttle, brake, dt) {
  const d = line.driver
  if (d.doors > 0) {
    d.doors = Math.max(0, d.doors - dt)
    return
  }
  if (brake || !throttle) {
    d.speed = Math.sign(d.speed) * Math.max(0, Math.abs(d.speed) - (brake ? 22 : 1.6) * dt)
  } else d.speed = Math.max(-24, Math.min(24, d.speed + throttle * dt * 9))
  if (d.speed) d.direction = Math.sign(d.speed)
  d.x += d.speed * dt
  const west = line.stops[0].x,
    east = line.stops.at(-1).x
  if (d.x <= west || d.x >= east) {
    d.direction = d.x <= west ? 1 : -1
    d.x = Math.max(west, Math.min(east, d.x))
    d.speed = 0
  }
  d.leg = manualLeg(line, d)
  d.stopped = false
}
export function berth(line) {
  const d = line.driver
  if (d.doors || Math.abs(d.speed) > 1.5) return
  const stop = line.stops.find((s) => Math.abs(s.x - d.x) <= 3)
  if (!stop) return
  d.x = stop.x
  d.speed = 0
  d.doors = 2.5
  d.stopped = true
  d.leg = manualLeg(line, d)
  return stop
}
export function releaseTrain(line, time) {
  const d = line.driver
  if (!d) return
  const leg = manualLeg(line, d)
  // Invert the scheduled ease curve so returning control never teleports the train.
  const fraction = (d.x - leg.from.x) / (leg.to.x - leg.from.x)
  const t = 0.5 - Math.sin(Math.asin(Math.max(-1, Math.min(1, 1 - 2 * fraction))) / 3)
  const phase = fraction === 0 ? leg.start : leg.depart + t * (leg.end - leg.depart)
  line.offset = (phase - (time % line.period) + line.period) % line.period
  line.driver = null
}
