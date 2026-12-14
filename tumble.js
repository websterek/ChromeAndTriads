// Planck owns X/Z, collisions and yaw. In its rotating local frame we solve
// the three remaining degrees of freedom (height, pitch and roll) against
// the street. All impulses here are per unit mass, in metres and seconds.
import { Box, Circle, Polygon } from 'planck'
import { Quaternion, Vector3 } from 'three'

const active = new Set()
const up = new Vector3(0, 1, 0)
const axis = new Vector3(),
  rot = new Quaternion(),
  tmp = new Vector3()
const direction = new Vector3(),
  point = new Vector3()
const gravity = 12
const corners = []
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push(new Vector3(x, y, z))

export function cargoShape(o) {
  const geo = o.g.children[0].geometry
  if (!geo.boundingBox) geo.computeBoundingBox()
  const size = geo.boundingBox.getSize(new Vector3()).multiplyScalar(0.5)
  const center = geo.boundingBox.getCenter(new Vector3())
  if (o.round) size.x = size.z = 0.48
  const { x, y, z } = size
  const inertia = o.round ? (3 * x * x + 4 * y * y) / 12 : 0
  o.tumble = {
    size,
    extent: size.clone(),
    center,
    rotation: new Quaternion(),
    height: y,
    vy: 0,
    wx: 0,
    wz: 0,
    inv: new Vector3(
      1 / (inertia || (y * y + z * z) / 3),
      o.round ? 2 / (x * x) : 3 / (x * x + z * z),
      1 / (inertia || (x * x + y * y) / 3),
    ),
    timerSound: 0,
    quiet: 0,
    hull: new Quaternion(),
    timer: 0,
    lift: 0,
    rolling: false,
  }
  return o.round ? Circle(x) : Box(x, z)
}

function wake(o) {
  active.add(o)
  o.tumble.quiet = 0
  o.rigid.setAwake(true)
}

// Horizontal contact at a height above or below the centre produces a
// tipping torque. The horizontal lever arm is already handled by Planck.
export function tumbleImpact(o, dx, dz, arm, lift) {
  const s = o.tumble
  const speed = Math.hypot(dx, dz)
  if (!s || speed < 1.6) return
  wake(o)
  const local = o.rigid.getLocalVector({ x: dx, y: dz })
  const lever = arm * Math.min(s.height, 1)
  s.wx += local.y * lever * s.inv.x
  s.wz -= local.x * lever * s.inv.z
  const limit = Math.max(1, Math.hypot(s.wx, s.wz) / 13)
  s.wx /= limit
  s.wz /= limit
  s.vy = Math.max(s.vy, Math.min(6.6, lift))
}

// A shove has a finite impulse budget. Light drums travel farther than
// loaded carts, and a glancing strike spins the body about its centre.
export function pushCargo(o, vx, vz, source, loft = 0.24, arm = .36) {
  const b = o.rigid,
    m = b.getMass()
  const scale = Math.min(1.35, Math.sqrt(58 / m))
  const x = vx * scale,
    z = vz * scale
  const d = Math.hypot(x, z)
  if (d < 0.001) return
  const p = b.getPosition()
  const offset = Math.max(-0.42, Math.min(0.42, ((source.x - p.x) * z - (source.z - p.y) * x) / d))
  b.applyLinearImpulse({ x: m * x, y: m * z }, { x: p.x + (z * offset) / d, y: p.y - (x * offset) / d }, true)
  tumbleImpact(o, x, z, arm, d * loft)
}

const support = Array.from({ length: 8 }, () => new Vector3())
function contacts(s, round) {
  const { size, rotation: q } = s
  let bottom = 0
  if (round) {
    // Continuous circular rim support avoids the chatter of a rolling
    // polygon. On a flat end cap use the four cardinal points instead.
    direction.copy(up).applyQuaternion(q)
    const radial = Math.hypot(direction.x, direction.z)
    if (radial > 0.012) {
      tmp
        .copy(direction)
        .multiplyScalar(direction.y)
        .sub(up)
        .multiplyScalar(size.x / radial)
      support[0].copy(direction).multiplyScalar(size.y).add(tmp)
      support[1].copy(direction).multiplyScalar(-size.y).add(tmp)
      s.bottom = size.y * Math.abs(direction.y) + size.x * radial
      return 2
    }
    for (let i = 0; i < 4; i++) {
      const v = support[i].set(i === 0 ? 1 : i === 1 ? -1 : 0, 0, i === 2 ? 1 : i === 3 ? -1 : 0)
      v.multiplyScalar(size.x).addScaledVector(direction, direction.y > 0 ? -size.y : size.y)
    }
    s.bottom = size.y
    return 4
  }
  for (let i = 0; i < 8; i++) {
    const v = support[i].copy(corners[i]).multiply(size).applyQuaternion(q)
    bottom = Math.max(bottom, -v.y)
  }
  s.bottom = bottom
  return 8
}

function integrate(o, h) {
  const s = o.tumble,
    q = s.rotation
  s.vy -= gravity * h
  s.height += h * s.vy
  const w = Math.hypot(s.wx, s.wz)
  if (w > 1e-6) {
    axis.set(s.wx / w, 0, s.wz / w)
    q.premultiply(rot.setFromAxisAngle(axis, w * h)).normalize()
  }
  const n = contacts(s, o.round)
  s.lift = Math.max(0, s.height - s.bottom)
  if (s.lift > 0.001) return 0
  s.height = s.bottom
  // Horizontal block of the inverse inertia tensor R I^-1 R^T.
  let xx = 0,
    xz = 0,
    zz = 0
  for (const k of ['x', 'y', 'z']) {
    tmp.set(0, 0, 0)
    tmp[k] = 1
    tmp.applyQuaternion(q)
    xx += tmp.x * tmp.x * s.inv[k]
    xz += tmp.x * tmp.z * s.inv[k]
    zz += tmp.z * tmp.z * s.inv[k]
  }
  let hard = 0,
    normal = 0
  // Sequential impulses let multiple corners come to rest together.
  for (let pass = 0; pass < 4; pass++)
    for (let i = 0; i < n; i++) {
      const v = support[i]
      if (v.y + s.bottom > 0.008) continue
      const speed = s.vy + s.wz * v.x - s.wx * v.z
      if (speed >= 0) continue
      const rx = xz * v.x - xx * v.z,
        rz = zz * v.x - xz * v.z
      const j = (-speed * (speed < -1.3 ? 1.26 : 1)) / (1 + rz * v.x - rx * v.z)
      s.vy += j
      s.wx += rx * j
      s.wz += rz * j
      normal += j
      hard = Math.max(hard, -speed)
    }
  // Coulomb-limited slip at the bottom transfers sliding momentum into
  // rotation. A horizontal drum naturally rolls as its rim catches up.
  const body = o.rigid
  const v = body.getLocalVector(body.getLinearVelocity())
  const slipX = v.x + s.wz * s.bottom,
    slipZ = v.y - s.wx * s.bottom
  const d = Math.hypot(slipX, slipZ)
  if (normal > 0 && d > 0.005) {
    const f = Math.min((0.38 * normal) / d, 1 / (1 + s.bottom * s.bottom * Math.max(xx, zz)))
    const x = -slipX * f,
      z = -slipZ * f
    s.wx += s.bottom * (xz * x - xx * z)
    s.wz += s.bottom * (zz * x - xz * z)
    body.setLinearVelocity(body.getWorldVector({ x: v.x + x, y: v.y + z }))
  }
  const drag = Math.exp(-h * (o.round ? 1.1 : 2.4))
  s.wx *= drag
  s.wz *= drag
  return hard
}

// Refit the 2D collision silhouette outside Planck's locked world step.
// Keep the original mass as the projected area changes.
function refit(o, force) {
  const b = o.rigid,
    s = o.tumble,
    q = s.rotation
  if (!force && (s.timer < 0.075 || q.angleTo(s.hull) < 0.17)) return
  if (q.angleTo(s.hull) < 0.001) return
  s.hull.copy(q)
  s.timer = 0
  const { x, y, z } = s.size
  let shape
  if (o.round) {
    const a = axis.copy(up).applyQuaternion(q)
    const r = Math.hypot(a.x, a.z)
    shape = r < 0.25 ? Circle(x) : Box(x, y * r + x * Math.abs(a.y), { x: 0, y: 0 }, Math.atan2(-a.x, a.z))
  } else {
    shape = Polygon(
      corners.map((c) => {
        point.copy(c).multiply(s.size).applyQuaternion(q)
        return { x: point.x, y: point.z }
      }),
    )
  }
  const old = b.getFixtureList(),
    mass = b.getMass()
  // Attach first so the centre of mass never passes through a massless state.
  const fixture = b.createFixture(shape, {
    density: 1,
    friction: old.getFriction(),
    restitution: old.getRestitution(),
  })
  b.destroyFixture(old)
  fixture.setDensity(mass / b.getMass())
  b.resetMassData()
}

function settle(o) {
  const s = o.tumble,
    q = s.rotation
  // Remove residual solver jitter by seating the nearest face exactly.
  let alignment = 0
  for (const k of ['x', 'y', 'z']) {
    tmp.set(0, 0, 0)
    tmp[k] = 1
    tmp.applyQuaternion(q)
    if (o.round && k === 'y' && Math.abs(tmp.y) < 0.2) {
      direction.set(tmp.x, 0, tmp.z).normalize()
      q.premultiply(rot.setFromUnitVectors(tmp, direction))
      alignment = 0
      break
    }
    if (Math.abs(tmp.y) > alignment) {
      alignment = Math.abs(tmp.y)
      axis.copy(tmp).multiplyScalar(Math.sign(tmp.y))
    }
  }
  // A slow body balancing on an edge is not at rest. Let gravity
  // continue to tip it until a face (or the curved rim) is supported.
  if (alignment && alignment < 0.999) {
    s.quiet = 0
    return
  }
  if (alignment) q.premultiply(rot.setFromUnitVectors(axis, up))
  contacts(s, o.round)
  s.height = s.bottom
  s.lift = s.vy = s.wx = s.wz = 0
  active.delete(o)
}

// A linked machine can spend braking time righting itself. Keep its feet
// on the street throughout the rotation and allow a fresh hit to interrupt.
function rightCargo(o, dt) {
  const s = o.tumble
  if (s.lift > 0.01 || o.rigid.getLinearVelocity().length() > 1.4) return false
  if (s.rotation.angleTo(identity) < 0.001) return false
  s.rotation.rotateTowards(identity, dt * 4.8)
  contacts(s, o.round)
  s.height = s.bottom
  s.lift = s.vy = s.wx = s.wz = 0
  s.timer += dt
  const done = s.rotation.angleTo(identity) < 0.001
  refit(o, done)
  if (done) active.delete(o)
  return true
}
const identity = new Quaternion()
export function cargoStep(dt, land, braked) {
  if (braked && braked.tumble.rotation.angleTo(identity) > 0.001) active.add(braked)
  for (const o of active) {
    if (!o.rigid.isActive()) continue
    if (o === braked && rightCargo(o, dt)) {
      o.rigid.setLinearDamping(2.1)
      o.tumble.rolling = false
      continue
    }
    const s = o.tumble
    const impact = Math.max(integrate(o, dt * 0.5), integrate(o, dt * 0.5))
    if (impact > 3.5 && s.timerSound <= 0) {
      land(o, impact)
      s.timerSound = 0.18
    }
    s.timerSound = (s.timerSound || 0) - dt
    const rolling = o.round && Math.abs(axis.copy(up).applyQuaternion(s.rotation).y) < 0.25
    s.rolling = rolling
    o.rigid.setLinearDamping(s.lift > 0.03 ? 0.14 : rolling ? 0.64 : 2.1)
    s.timer += dt
    if (
      !s.lift &&
      Math.abs(s.vy) < 0.17 &&
      Math.hypot(s.wx, s.wz) < 0.23 &&
      o.rigid.getLinearVelocity().length() < 0.18
    )
      s.quiet += dt
    else s.quiet = 0
    if (s.quiet > 0.24) settle(o)
    refit(o, !active.has(o))
  }
}

export function wakeRoller(o) {
  if (o.tumble.rolling && !active.has(o) && o.rigid.getLinearVelocity().length() > 0.3) wake(o)
}

export function drawCargo(o) {
  const s = o.tumble,
    mesh = o.g.children[0]
  mesh.quaternion.copy(s.rotation)
  mesh.position.copy(s.center).negate().applyQuaternion(mesh.quaternion)
  mesh.position.y += s.height
  // Only the mesh tilts. The shadow remains on the pavement.
  mesh.updateMatrix()
  const e = mesh.matrix.elements,
    { x, y, z } = s.size
  s.extent.set(
    Math.abs(e[0]) * x + Math.abs(e[4]) * y + Math.abs(e[8]) * z,
    s.height - s.lift,
    Math.abs(e[2]) * x + Math.abs(e[6]) * y + Math.abs(e[10]) * z,
  )
  const shadow = o.g.children[1]
  shadow.scale.set(1.8 * s.extent.x, 1.8 * s.extent.z, 1)
  shadow.visible = s.lift < 0.32
}

// Hand a suspended load back to the same contact solver as a collision.
export function dropCargo(o, height) {
  const s = o.tumble
  s.height = s.extent.y + height
  s.lift = height
  s.vy = s.wx = s.wz = 0
  wake(o)
}

// Feed relative landing velocity into the existing corner contact solver.
export function landCargo(o, speed) {
  o.tumble.vy = Math.min(o.tumble.vy, speed)
  wake(o)
}
export function forgetCargo(o){active.delete(o)}
