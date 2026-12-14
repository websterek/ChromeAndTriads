import {openAt} from './exteriors.js'
import { clear,streetOpen } from './layout.js'

const limit = (x, max) => Math.max(-max, Math.min(max, x))
const damp = (x, target, rate, dt) => target + (x - target) * Math.exp(-rate * dt)
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Grip is the lateral acceleration budget at each axle. Crawler drives
// steer by differential track speed even when the centre is stationary.
const chassis = {
  'Canal skiff': { drive: 8.6, lock: 1.15, grip: .62, rear: .72, response: .15 },
  Motorcycle: { brake: 13, drive: 14, lock: 1.28, grip: 1.05, rear: .87, response: .32 },
  Apex: { brake: 17, drive: 11.5, lock: 1.04, grip: 1.06, rear: 0.94, response: 0.23 },
  Sedan: { brake: 15, drive: 9.5, lock: 1.06, grip: 1.04, rear: 1.09, response: .2 },
  Hatchback: { brake: 16, drive: 10, lock: 1.2, grip: 1.03, rear: .95, response: .24 },
  Wagon: { brake: 14, drive: 8.6, lock: .98, grip: 1.02, rear: 1.14, response: .17 },
  Taxi: { brake: 14, drive: 9.6, lock: 1.18, grip: 1.02, rear: 1.08, response: 0.18 },
  Patrol: { brake: 18, drive: 12, lock: 1.02, grip: 1.12, rear: 1.1, response: 0.22 },
  carrier: { brake: 12, drive: 8.4, lock: 0.84, grip: 0.94, rear: 1.1, response: 0.12 },
  Swift: { drive: 12, lock: 1.13, grip: 1.04, rear: 0.95, response: 0.24 },
  Atlas: { drive: 8, lock: 0.82, grip: 0.94, rear: 1.08, response: 0.13 },
  crane: { brake: 11, drive: 7, lock: 0.78, grip: 0.9, rear: 1.1, response: 0.11 },
  drill: { drive: 8, lock: 1, grip: 1.2, rear: 1, response: 0.15, tracks: 1.45 },
  dozer: { drive: 9, lock: 1, grip: 1.4, rear: 1, response: 0.16, tracks: 1.8 },
  excavator: { drive: 7.5, lock: .9, grip: 1.3, rear: 1.1, response: .14, tracks: 1.55 },
  tow: { brake: 13, drive: 10, lock: 0.95, grip: 0.98, rear: 1.2, response: 0.16 },
  service: { drive: 10.8, lock: 1.12, grip: 1.1, rear: 1.04, response: 0.21 },
  foam: { brake: 14, drive: 8.2, lock: .9, grip: 1.03, rear: 1.16, response: .15 },
  amphibious: { brake: 13, drive: 10, lock: 1.05, grip: .92, rear: .98, response: .18 },
  hopper: { drive: 13, lock: 1.1, grip: 1, rear: 0.88, response: 0.26 },
  Talon: { brake: 16, drive: 10, lock: 1, grip: 1, rear: 1, response: 0.2 },
}
export const handling = (c) => (c && chassis[c.heavy ? 'carrier' : c.tool || c.type]) || chassis.Talon

// Store rotor lift separately from hull height. Reversing the lift switch
// midway through a transition follows the same curve back to the ground.
export function lift(c, dt) {
  const height = c.liftSpan ?? c.height ?? 4.2
  const old = c.altitude || 0
  if (!old || old === height) c.lift = old / height
  const duration = c.type === 'Swift' ? 1.18 : c.type === 'Atlas' ? 1.34 : 0.85
  c.lift = Math.max(0, Math.min(1, (c.lift ?? old / height) + (c.flying ? dt : -dt) / duration))
  c.altitude = height * c.lift ** 2 * (3 - 2 * c.lift)
  c.climb = (c.altitude - old) / dt
  if (!c.altitude) c.bank = c.pitch = c.climb = 0
}

export function aircraftMotion(c, steering, gas, brake, speed, dt) {
  const b = c.rigid
  const swift = c.type === 'Swift',
    atlas = c.type === 'Atlas'
  const turn = steering * (c.yaw ?? 1.65)
  const rate = damp(b.getAngularVelocity(), turn, swift ? 22 : atlas ? 15 : 17, dt)
  b.setAngularVelocity(rate)
  // Tilt into a turn, then let the hull settle as lateral velocity bleeds off.
  const blend = Math.min(1, c.altitude / 2)
  const roll = -rate * limit(speed / 12, 1) * (atlas ? 0.21 : 0.27) - steering * 0.07
  const pitch = brake ? limit(speed * 0.035, 0.26) : -0.16 * gas - 0.05 * limit(speed / 14, 1)
  c.bank = damp(c.bank || 0, blend * roll, atlas ? 5 : 8, dt)
  c.pitch = damp(c.pitch || 0, blend * (pitch + 0.009 * c.climb), 7, dt)
  return brake ? 18 : (swift ? 10 : atlas ? 5 : 7) + Math.abs(rate) * 1.6
}

export function stopShell(o) {
  o.vx = o.vz = o.vy = o.steer = o.bank = o.pitch = 0
}

function shellClear(o,x,z,fly,wading){
  if(!fly&&(o.perch||o.air&&o.altitude>2))
    return openAt(x,z,o.altitude,.45)&&streetOpen(x,z,o.altitude,.45)
  const airborne=fly||!!o.air||!!o.footing||wading
  return clear(x,z,.51,airborne,o.altitude||0)&&(fly||!airborne||streetOpen(x,z,o.altitude))
}

// Camera-relative steering for the two service machines. Integrate in
// short steps so a boosted Roller cannot skip a thin wall at low FPS.
export function pilot(o, dt, dx, dz, speed, high, wading=false) {
  const fly = o.role === 'Kite'
  if (o.vx == null) stopShell(o)
  const input = Math.hypot(dx, dz)
  const target = Math.atan2(-dx, -dz)
  const count = Math.ceil(dt * 120)
  const h = dt / count
  for (let i = 0; i < count; i++) {
    const vx = o.vx,
      vz = o.vz
    const moving = Math.hypot(vx, vz)
    const error = input ? angle(target - o.yaw) : 0
    if (fly) {
      // The flight controller applies counter-thrust on release.
      const gain = input ? 5.2 : 7.5
      o.vx = damp(vx, dx * speed, gain, h)
      o.vz = damp(vz, dz * speed, gain, h)
      o.yaw += error * (1 - Math.exp(-7 * h))
      o.vy += ((high ? 8 : 4) - o.altitude) * 82 * h - 13 * o.vy * h
      o.altitude += o.vy * h
    } else if(o.air&&o.carrying){
      // The stabilizers allow small corrections above a narrow roof.
      o.vx=damp(vx,dx*speed,9,h)
      o.vz=damp(vz,dz*speed,9,h)
      o.yaw+=limit(error,4*h)
    } else if (o.air) {
      // Preserve takeoff momentum. Allow a small correction in the air.
      o.vx += limit(dx * speed - vx, 8) * h
      o.vz += limit(dz * speed - vz, 8) * h
      o.yaw += limit(error, 2 * h)
      o.steer = damp(o.steer, 0, 10, h)
    } else {
      const rate = 11 / (1 + moving * 0.092)
      o.steer = damp(o.steer, limit(error * 1.65, 1), 18, h)
      o.yaw += limit(o.steer * rate * h, Math.abs(error))
      const s = Math.sin(o.yaw),
        c = Math.cos(o.yaw)
      const forward = -vx * s - vz * c,
        side = vx * c - vz * s
      const desired = input ? speed * Math.max(0, Math.cos(error)) : 0
      const drive = forward + limit(desired - forward, h * (desired < forward ? 31 : speed > 20 ? 47 : 32))
      const slip = damp(side, 0, speed > 20 ? 7 : 12, h)
      o.vx = -drive * s + slip * c
      o.vz = -drive * c - slip * s
    }
    const s = Math.sin(o.yaw),
      c = Math.cos(o.yaw)
    const ax = (o.vx - vx) / h,
      az = (o.vz - vz) / h
    o.pitch = damp(o.pitch, limit((ax * s + az * c) * (fly ? 0.009 : -0.0025), fly ? 0.38 : 0.085), 10, h)
    o.bank = damp(o.bank, limit((ax * c - az * s) * (fly ? -0.012 : 0.003), fly ? 0.5 : 0.13), 9, h)
    if (shellClear(o,o.x+o.vx*h,o.z,fly,wading))o.x+=o.vx*h
    else o.vx=0
    if (shellClear(o,o.x,o.z+o.vz*h,fly,wading))o.z+=o.vz*h
    else o.vz=0
    if (!fly) o.phase += (-o.vx * s - o.vz * c) * h
  }
}

// The parcel trike is a loose physics object. Its single front wheel is on
// local +Z, so steer the actual body and keep impacts and tipping intact.
export function trike(body, x, z, speed, brake, dt) {
  const v = body.getLinearVelocity()
  const a = body.getAngle()
  const target = Math.atan2(-x, z)
  const error = x || z ? angle(target - a) : 0
  body.setAngularVelocity(damp(body.getAngularVelocity(), limit(error * 7, 6), 16, dt))
  const s = Math.sin(a),
    c = Math.cos(a)
  const forward = -s * v.x + c * v.y
  const side = damp(c * v.x + s * v.y, 0, 12, dt)
  const goal = brake || !(x || z) ? 0 : speed * Math.max(0, Math.cos(error))
  const drive = damp(forward, goal, brake ? 30 : goal ? 6 : 3, dt)
  body.setLinearVelocity({ x: side * c - drive * s, y: side * s + drive * c })
}
