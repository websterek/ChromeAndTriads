import { Box, Vec2 } from 'planck'
import * as T from 'three'
import { scene, fixtures, lights, dist, cars, voxels } from './world.js'
import { clear } from './layout.js'
import { unit } from './render-grid.js'

// Loose chips only need vertical motion and short rebounds. Draw the entire
// pool together and keep its cost bounded even after a chain of collisions.
const capacity = 384
const chips = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), capacity)
chips.frustumCulled = false
chips.count = 0
scene.add(chips)
const pose = new T.Object3D()
const debris = [],
  fallen = new Set(),
  broken = new Map()
const metal = [0x516384, 0x203150, 0x9db0ce, 0xffae38]
let sound = () => {}
export function listenForDamage(fn) {
  sound = fn
}

function scatter(x, y, z, dx, dz, colors, n, spread = 0) {
  for (let i = 0; i < n; i++) {
    const t = (Math.random() - 0.5) * spread
    const size = unit * (2 + Math.floor(Math.random() * 4))
    const speed = 1 + Math.random() * 4
    if (debris.length === capacity) debris.shift()
    debris.push({
      x: x + dz * t,
      y: y + Math.random() * spread,
      z: z - dx * t,
      vx: dx * speed + Math.random() * 4 - 2,
      vy: 1 + Math.random() * 4,
      vz: dz * speed + Math.random() * 4 - 2,
      color: new T.Color(colors[i % colors.length]),
      size,
      spin: Math.random() * 16 - 8,
      angle: 0,
      yaw: i * 1.3,
      age: 0,
    })
  }
}
const wood = [0x885237,0xcb9261,0xe3bc86]
export function impactChips(at,y,dx,dz,timber,floor) {
  const palette=timber?wood:metal
  for(let i=0;i<8;i++){
    const a=i*2.4+y
    const speed=1+i%3
    if(debris.length===capacity)debris.shift()
    debris.push({
      x:at.x,y,z:at.z,floor,
      vx:Math.cos(a)*speed-dx,vy:1+i*.36,vz:Math.sin(a)*speed-dz,
      size:.065+.013*(i%4),color:new T.Color(palette[i%palette.length]),
      spin:i*2-7,angle:0,yaw:a,age:0,
    })
  }
}
function tickChips(dt) {
  for (let i = debris.length - 1; i >= 0; i--) {
    const c = debris[i]
    c.age += dt
    if (c.age > 7) {
      debris.splice(i, 1)
      continue
    }
    if (c.rest) continue
    c.angle += c.spin * dt
    c.vy -= 16 * dt
    c.y += c.vy * dt
    const x = c.x + c.vx * dt,
      z = c.z + c.vz * dt
    if (clear(x, z, 0.02, true)) {
      c.x = x
      c.z = z
    } else {
      c.vx *= -0.42
      c.vz *= -0.42
    }
    const limit=(c.floor || 0)+c.size*.5
    if (c.y <= limit) {
      c.y = limit
      c.spin *= .62
      c.vy *= -0.36
      c.vx *= 0.6
      c.vz *= 0.6
      if (c.vy < 0.65) {
        c.rest = true
        c.spin = 0
        c.angle=0
      }
    }
  }
}
export function drawDamage() {
  chips.count = debris.length
  if (!chips.count) return
  debris.forEach((c, i) => {
    const s = c.size * Math.min(1, 7 - c.age)
    pose.position.set(c.x, c.y, c.z)
    pose.rotation.set(c.angle, c.yaw, c.angle * 0.64)
    pose.scale.set(s * 1.6, s, s * 0.8)
    pose.updateMatrix()
    chips.setMatrixAt(i, pose.matrix)
    chips.setColorAt(i, c.color)
  })
  chips.instanceMatrix.needsUpdate = chips.instanceColor.needsUpdate = true
}

// Shared stepped edges leave the damage legible once the loose glass settles.
const jagged = voxels(unit * 2, (fill) => {
  const edge = [7, 5, 2, 1, 0, 1, 3, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 2, 1, 4, 9, 6]
  for (let i = 0; i < edge.length; i++) {
    for (const sign of [-1, 1]) {
      const n = edge[sign === 1 ? i : edge.length - 1 - i]
      if (!n) continue
      const y = sign === 1 ? 18 - n : -18
      fill(i - 11, y, 0, 1, n, 1, '#295378')
      fill(i - 11, sign === 1 ? y : y + n - 1, 0, 1, 1, 1, '#91e6f4')
    }
  }
  fill(-12, -19, 0, 24, 1, 2, '#495674')
  fill(-12, 18, 0, 24, 1, 2, '#495674')
})

// Project the contact onto the nearest rotated and scaled shop front.
// The load-bearing wall, door and upper floors remain intact.
export function shatter(x, z, heavy = false) {
  let face,
    along,
    best = 0.78
  for (const f of lights) {
    const u = x - f.x,
      v = z - f.z
    const gap = Math.abs(u * f.dx + v * f.dz)
    if (gap >= best) continue
    const t = (u * f.dz - v * f.dx) / f.scale
    if (Math.abs(t) > 9.7) continue
    face = f
    along = t
    best = gap
  }
  if (!face) return false
  let hit = false
  const { dx, dz, scale, facade, color } = face
  const index = facade.geometry.index
  for (const pane of face.panes) {
    if (broken.has(pane) || Math.abs(pane.u - along) > (heavy ? 2.36 : 1.04)) continue
    const rim = jagged.clone()
    rim.position.set(pane.u, 2, 9.56)
    facade.add(rim)
    broken.set(pane, { index, face, rim, age: 0, saved: index.array.slice(pane.start, pane.end) })
    index.array.fill(0, pane.start, pane.end)
    index.needsUpdate = true
    scatter(
      face.x + dz * pane.u * scale,
      0.8,
      face.z - dx * pane.u * scale,
      dx,
      dz,
      [color, 0xe6ffff, 0x557fb1, 0x283765],
      26,
      1.8,
    )
    if (face.shop)
      scatter(
        face.x + dz * pane.u * scale,
        3,
        face.z - dx * pane.u * scale,
        dx,
        dz,
        [color, 0xffbb33, 0x243152],
        14,
        1.3,
      )
    hit = true
  }
  if (hit) sound({ x, z }, 'glass', heavy ? face : null)
  return hit
}
export function topple(pole, dx, dz, speed) {
  if (pole.fall) return
  const length = Math.hypot(dx, dz) || 1
  dx /= length
  dz /= length
  pole.fall = {
    dx,
    dz,
    axis: new T.Vector3(dz, 0, -dx),
    base: pole.g.quaternion.clone(),
    angle: 0,
    omega: Math.min(4, speed * 0.13),
    age: 0,
  }
  pole.glow.visible = pole.strip.visible = false
  for (const light of pole.signals) light.visible = false
  fallen.add(pole)
  scatter(pole.x, 0.3, pole.z, dx, dz, metal, 15)
  sound(pole, 'snap')
}
function tickPole(p, dt) {
  const f = p.fall
  f.age += dt
  if (f.rest) return
  // Uniform rod pivoting around its foot, with a damped bounce at the curb.
  f.omega += ((1.5 * 9.81) / 5.4) * Math.sin(f.angle) * dt
  f.angle += f.omega * dt
  const { dx, dz } = f
  const reach = 5.4 * Math.sin(f.angle)
  const x = p.x + reach * dx,
    z = p.z + reach * dz,
    y = 5.4 * Math.cos(f.angle)
  const armDrop = -p.side * 2.65 * (dx * Math.cos(p.angle) - dz * Math.sin(p.angle)) * Math.sin(f.angle)
  if (p.arm.visible && y - armDrop < 0.17) {
    p.arm.visible = false
    scatter(x, y, z, dx, dz, metal, 16)
  }
  if (!clear(x, z, 0.08, true)) {
    if (y < 3.6) shatter(x, z)
    f.angle -= f.omega * dt
    f.rest = true
    scatter(x, y, z, -dx, -dz, metal, 14)
    sound(p, 'clank')
  } else if (f.angle >= Math.PI / 2) {
    f.angle = Math.PI / 2
    if (!f.bounced) {
      scatter(x, 0.2, z, dx, dz, metal, 18)
      sound(p, 'clank')
      f.bounced = true
    }
    f.omega *= -0.19
    if (Math.abs(f.omega) < 0.24) f.rest = true
  }
  p.g.quaternion.setFromAxisAngle(f.axis, f.angle).multiply(f.base)
  p.g.position.y = 0.23 * Math.sin(f.angle)
}
// Once the hinge gives way the shaft slides and spins freely on the street.
const up = new T.Vector3(0, 1, 0)
function loosePole(p, world) {
  const f = p.fall
  if (!f.body) {
    p.arm.visible = false
    f.restPose = p.g.quaternion.clone()
    f.heading = Math.atan2(f.dz, f.dx)
    f.body = world.createDynamicBody({
      position: Vec2(p.x + 2.7 * f.dx, p.z + 2.7 * f.dz),
      angle: f.heading,
      linearDamping: 2.6,
      angularDamping: 3.1,
      linearVelocity: Vec2(f.dx * 1.6, f.dz * 1.6),
      userData: { scrap: true },
    })
    f.body.createFixture(Box(2.7, 0.16), { density: 14, friction: 0.23, restitution: 0.21 })
  }
  const pos = f.body.getWorldPoint(Vec2(-2.7, 0))
  p.g.position.set(pos.x, 0.23, pos.y)
  p.g.quaternion.setFromAxisAngle(up, f.heading - f.body.getAngle()).multiply(f.restPose)
}
export function restorePole(p) {
  const body = p.fall.body
  if (body) body.getWorld().destroyBody(body)
  p.g.position.set(p.x, 0, p.z)
  p.g.quaternion.copy(p.fall.base)
  p.glow.visible = p.strip.visible = p.arm.visible = true
  for (const light of p.signals) light.visible = true
  p.fall = null
  fallen.delete(p)
}
export function damageStep(dt, p, world) {
  if (debris.length) tickChips(dt)
  for (const pole of fallen) {
    tickPole(pole, dt)
    if (pole.fall.rest && pole.fall.bounced) loosePole(pole, world)
    if (
      pole.fall.age > 60 &&
      dist(pole, p) > 70 &&
      dist(pole.g.position, p) > 70 &&
      !cars.some((c) => dist(c, pole) < 4)
    )
      restorePole(pole)
  }
  for (const [pane, b] of broken) {
    b.age += dt
    if (b.age > 60 && dist(b.face.block, p) > 72) {
      b.index.array.set(b.saved, pane.start)
      b.index.needsUpdate = true
      b.rim.removeFromParent()
      broken.delete(pane)
    }
  }
}

export function sceneryHit(b) {
  if (b.y < 5.55)
    for (const pole of fixtures) {
      if (pole.fall || dist(pole, b) > (b.y < 1 || b.y > 3 ? 0.45 : 0.31)) continue
      topple(pole, b.dx, b.dz, 8)
      return true
    }
  return b.y > 0.5 && b.y < 3.5 && shatter(b.x, b.z)
}
