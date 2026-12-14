import { streets } from './roads.js'
import { canal } from './layout.js'

// Follow the water west, weaving between banks. Keep the run-up straight.
const slalom = Array.from({ length: 431 }, (_, i) => {
  const x = 215 - i
  return { x, z: canal(x) + 5.2 * Math.sin((Math.max(0, i - 32) * Math.PI) / 55) }
})

const routes = [
  { type: 'Foundry Dash', road: streets[0].points, seconds: 27, pace: [8, 12], reward: 275 },
  { type: 'Temple Descent', road: streets[8].points, seconds: 36, pace: [12, 17], reward: 400 },
]
const airways = [
  { type: 'Canal Slalom', road: slalom, altitude: 22, seconds: 48, pace: [18, 26], reward: 500 },
  { type: 'Express Sky', road: streets[6].points, altitude: 26, seconds: 55, pace: [21, 30], reward: 600 },
]

export function vehicleEvents(air) {
  const entries = air
    ? [
        ['Swift', 'Agile courier', 1],
        ['Atlas', 'Heavy shuttle', 1.24],
      ]
    : [
        ['Talon', 'Tuned motor', 1],
        ['Taxi', 'Extra grip', 1.18],
      ]
  return (air ? airways : routes).flatMap((route) =>
    entries.map(([vehicle, handling, factor]) => ({
      ...route,
      vehicle,
      handling,
      airborne: air,
      route: vehicle + ' • ' + handling,
      key: vehicle + route.type.replaceAll(' ', ''),
      pace: route.pace.map((t) => t * factor),
    })),
  )
}
