import * as T from 'three'
import { scene, props, dist } from './world.js'
import { lineOpen } from './navigation.js'
import { pushCargo } from './tumble.js'
import { level } from './layout.js'

// Pull through the existing physics body. Walls, traffic and other cargo
// can resist the tether, and a corner breaks line of sight.
export function cargoTether(tip) {
  const beam = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 1), new T.MeshBasicMaterial({ color: 0x63ffe4 }))
  scene.add(beam)
  beam.visible = false
  let target, owner, anchor
  function reachable(host, o) {
    return Math.abs(level(host) - level(o)) < 1 && (host.upper?.h || lineOpen(host, o, 0.2))
  }
  function grab(host) {
    if ((host.machine && host.role!=='Roller') || host.carrying || host.air || (level(host) && !host.upper?.h)) return
    target = props
      .filter((o) => dist(o, host) < 3.8 && reachable(host, o))
      .sort((a, b) => dist(host, a) - dist(host, b))[0]
    owner = host
    if (!target) return tip('Hold U within 3.8 m of a movable object')
    const d = Math.max(0.1, dist(host, target))
    const b = target.rigid
    anchor = b.getLocalPoint({
      x: target.x + ((host.x - target.x) * 0.34) / d,
      y: target.z + ((host.z - target.z) * 0.34) / d,
    })
    tip('Cargo tethered • Space to throw • Release U to drop')
  }
  function tick(dt, host, held) {
    beam.visible = false
    if (!target) return
    const d = dist(host, target)
    if (!held || host.carrying || host.air || owner !== host || d > 5 || !reachable(host, target)) {
      target = null
      return
    }
    const body = target.rigid
    const hook = body.getWorldPoint(anchor)
    const v = body.getLinearVelocityFromWorldPoint(hook)
    const x = host.x - hook.x,
      z = host.z - hook.y
    const length = Math.max(0.01, Math.hypot(x, z))
    const pull = Math.min(9, Math.max(0, (length - 0.94) * 6)) / length
    const grip = body.getMass() * (1 - Math.exp(-dt * 12))
    body.applyLinearImpulse({ x: (x * pull - v.x) * grip, y: (z * pull - v.y) * grip }, hook, true)
    beam.visible = true
    const height = target.tumble.height + level(target) - level(host)
    beam.position.set((host.x + hook.x) / 2, level(host) + (0.83 + height) / 2, (host.z + hook.y) / 2)
    beam.lookAt(host.x, level(host) + 0.83, host.z)
    beam.scale.z = Math.hypot(length, height - 0.83)
  }
  function toss(host) {
    if (!target || owner !== host || !reachable(host, target)) return false
    const d = dist(host, target)
    if (d < 0.05 || d > 5) return false
    const force = 9 / d
    pushCargo(target, (target.x - host.x) * force, (target.z - host.z) * force, host, 0.55)
    target = null
    beam.visible = false
    return true
  }
  return { grab, tick, toss, release(o){if(target===o){target=null;beam.visible=false}} }
}
