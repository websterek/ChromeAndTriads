import { streets } from './roads.js'
import { dist, scene, voxels } from './world.js'
import { level } from './layout.js'

// Both courier routes leave Foundry Circle on the same roads as city traffic.
export const pursuits = [
  {
    type: 'Lost Signal',
    road: streets[0].points.slice().reverse(),
    route: 'West from Foundry Circle',
    speed: 9,
    layers: 4,
    reward: 480,
  },
  {
    type: 'Ghost Freight',
    road: streets[3].points.slice().reverse(),
    route: 'North from Foundry Circle • Weaving drone',
    speed: 10.5,
    layers: 6,
    reward: 850,
    weave: true,
  },
]

export function dispatch(event) {
  const { x, z } = event.road[14]
  return {
    ...event,
    chase: true,
    target: { x, z, name: 'Drive to the pickup beacon' },
    limit: 150,
    progress: 0,
    shield: 0,
    remaining: event.layers,
  }
}

export function pursue(job, car, dt) {
  const { road, target } = job
  if (!job.progress) {
    if (!car || car.flying || level(car) > 0 || dist(car, target) > 6) return
    job.progress = 24
    job.limit = (road.length - 12 - job.progress) / job.speed + (job.weave ? 5 : 0)
  }
  job.shield = Math.max(0, job.shield - dt)
  job.progress = Math.min(road.length - 12, job.progress + job.speed * dt)
  const i = Math.floor(job.progress)
  const a = road[i],
    b = road[i + 1]
  const angle = Math.atan2(a.x - b.x, a.z - b.z)
  const shift = job.weave ? 2.4 * Math.sin((job.progress - 24) / 9) : 0
  target.x = a.x + (b.x - a.x) * (job.progress - i) + shift * Math.cos(angle)
  target.z = a.z + (b.z - a.z) * (job.progress - i) - shift * Math.sin(angle)
  target.angle = angle
  const extracting=job.weave&&job.progress>=road.length-12
  target.name =
    !car || car.flying || level(car) > 0
      ? 'Return to a car on the street'
      : (job.shield ? 'Shield charging' : extracting ? 'Pickup imminent • Shoot the drone' : 'J • Pulse drone') +
        '  ' +
        (job.layers - job.remaining) +
        '/' +
        job.layers
}

let model, shield
export const pursuitTarget = () => model?.visible ? model : null
export function drawPursuit(job, time, hidden) {
  if (!job?.chase || !job.progress || hidden) {
    if (model) model.visible = false
    return
  }
  if (!model) {
    model = voxels(0.12, (f) => {
      f(-6, -3, -5, 12, 6, 10, '#32204a')
      f(-5, 3, -4, 10, 2, 8, '#ffb122')
      f(-3, 5, -2, 6, 1, 4, '#fff6b8')
      for (const s of [-1, 1]) {
        f(-4, -1, s === 1 ? 5 : -6, 8, 2, 1, '#ff366e')
        f(s === 1 ? 6 : -11, -1, -3, 5, 3, 6, '#9352be')
        f(s === 1 ? 7 : -12, -2, -4, 5, 1, 8, '#38ffe6')
      }
    })
    shield = voxels(0.12, (f) => {
      for (const s of [-1, 1]) {
        f(-10, 0, s === 1 ? 10 : -11, 20, 1, 1, '#83ffff')
        f(s === 1 ? 12 : -13, 0, -8, 1, 1, 16, '#83ffff')
      }
    })
    model.add(shield)
    scene.add(model)
  }
  const { target } = job
  model.visible = true
  model.position.set(target.x, 1.8 + 0.14 * Math.sin(time * 7), target.z)
  model.rotation.set(0, target.angle, 0.12 * Math.sin(time * 4), 'YXZ')
  shield.visible = job.shield > 0
  shield.rotation.y = time * 4
}
