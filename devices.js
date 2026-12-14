import { onPad } from './vertical.js'
import { voxels } from './world.js'
import { level } from './layout.js'

// The rotating head replaces the junction beacon and shares its power indicator.
export function turretHead() {
  return voxels(0.1, (f) => {
    f(-5, 0, -5, 10, 2, 10, '#273454')
    f(-4, 2, -4, 8, 5, 8, '#8959ef')
    f(-4, 4, -5, 8, 2, 1, '#73ffff')
    f(-2, 3, -12, 4, 3, 7, '#283e66')
    f(-2, 3, -13, 4, 3, 2, '#73ffff')
    f(-3, 7, -2, 6, 1, 5, '#ffc252')
  })
}

// Fixed devices reference the real moving meshes. They never enter walker AI.
export function cityDevices(roofs, sites) {
  const lifts = roofs.map((roof) => ({
    role: 'Elevator',
    machine: true,
    roof,
    g: roof.cab,
    x: roof.x,
    z: roof.z,
    get altitude() {
      return roof.cab.position.y
    },
    spec: { hint: 'W/S raise or lower • Release to hold', skill: 'Go to other floor' },
  }))
  const turrets = sites
    .filter((site) => site.turret)
    .map((site) => {
      const g = site.turret
      return {
        role: 'Pulse turret',
        machine: true,
        turret: true,
        site,
        g,
        x: site.x,
        z: site.z,
        spec: { hint: 'A/D rotate • J or click to fire', skill: 'Fire pulse' },
      }
    })
  return [...lifts, ...turrets]
}

export function linkLift(device, hero) {
  const { roof, altitude } = device
  device.destination = null
  device.passenger =
    onPad(roof, hero.x, hero.z) &&
    Math.abs(level(hero) - altitude) < 0.05 &&
    (!hero.upper || hero.upper === roof)
}
export function liftControl(device, dir, dt, tone) {
  const { roof, altitude: y } = device
  if (dir) device.destination = null
  const to = dir ? (dir > 0 ? roof.h : 0) : device.destination
  if (to == null) return
  const next = y + Math.sign(to - y) * Math.min(9 * dt, Math.abs(to - y))
  roof.cab.position.y = next
  if (next === to) {
    device.destination = null
    if (y !== next) tone(880)
  }
}
export function deviceHints(o, skill) {
  const end = '<br>Transfer <kbd>Q</kbd><br>Return <kbd>R</kbd>'
  if (o.rail)
    return 'West / east <kbd>A/D</kbd><br>Brake <kbd>Space</kbd><br>Open doors <kbd>E</kbd><br>Return <kbd>R</kbd>'
  if (o.roof)
    return 'Raise / lower <kbd>W/S</kbd><br>Other floor <kbd>G</kbd><br>Stop <kbd>Space</kbd><br>Return <kbd>R</kbd>'
  if (o.turret) return 'Rotate <kbd>A/D</kbd><br>Fire <kbd>J / Click</kbd>' + end
  const drive = o.role === 'Parcel trike' ? 'Drive <kbd>WASD</kbd><br>Brake <kbd>Space</kbd><br>' : ''
  return drive + skill + ' <kbd>G</kbd>' + end
}
