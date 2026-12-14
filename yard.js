import * as T from 'three'
import { RopeJoint } from 'planck'
import { buildFleet } from './rigs.js'
import { scene, cars, bots, props, dist, voxels, streetCargo } from './world.js'
import { clear, level, waterDepth } from './layout.js'
import { lineOpen } from './navigation.js'
import { attachBody } from './physics.js'
import { pushCargo, dropCargo } from './tumble.js'

const seams = [
  [469, -32],
  [433, 169],
  [459, -237],
  [495, 193],
  [342, 10],
  [-276, -413],
  [162, -424],
  [183, 443],
  [-207, 442],
  [24, 329],
  [-327, -30],
  [-5, -337],
]
const gold = '#ffc54e'
function ahead(c, d) {
  return { x: c.x - Math.sin(c.angle) * d, z: c.z - Math.cos(c.angle) * d }
}
function bucketPosition(c) {
  const angle = c.mount.rotation.x
  const p = ahead(c, 1.3 + Math.cos(angle) * 2.64)
  return { ...p, height: 1.65 + Math.sin(angle) * 2.64 }
}
function facing(c, p) {
  return ((c.x - p.x) * Math.sin(c.angle) + (c.z - p.z) * Math.cos(c.angle)) / Math.max(0.1, dist(c, p))
}
function seamModel() {
  return voxels(0.12, (f) => {
    for (let i = 0; i < 12; i++) {
      const x = Math.floor(10 * Math.sin(i * 2.4)),
        z = Math.floor(9 * Math.cos(i * 2.4))
      f(x - 3, 0, z - 3, 6, 2, 6, '#4e4256')
      f(x - 1, 2, z - 1, 3, 1 + (i % 3), 3, gold)
    }
    for (let i = 0; i < 4; i++) f(-5 + i, 2 + i, -5 + i, 10 - i * 2, 1, 10 - i * 2, i % 2 ? gold : '#b05736')
  })
}

export function workYard({ data, life, fx, earn, tip, tone, motion, nearest, mark, suppress, sound }) {
  const fleet = buildFleet()
  for (const c of fleet) {
    attachBody(c)
    if (c.tool === 'crane' || c.tool === 'dozer' || c.bucket) {
      const p = ahead(c, 3.8)
      if (clear(p.x, p.z, 0.8)) {
        streetCargo(p.x, p.z, c.tool === 'dozer' ? 'Drum' : 'Crate', 0)
        attachBody(props.at(-1))
      }
    }
  }
  const model = seamModel()
  const ore = seams.map(([x, z], id) => {
    const g = model.clone()
    g.position.set(x, 0, z)
    scene.add(g)
    return { id, x, z, g, name: 'Ore seam ' + (id + 1) }
  })
  const uncut = (s) => !data.mined.includes(s.id)
  const cable = new T.Mesh(new T.BoxGeometry(0.09, 0.09, 1), new T.MeshBasicMaterial({ color: '#ffdf77' }))
  cable.visible = false
  scene.add(cable)
  const axis = new T.Vector3(0, 0, 1)
  function beam(a, b) {
    const delta = b.clone().sub(a)
    cable.position.lerpVectors(a, b, 0.5)
    cable.scale.z = delta.length()
    cable.quaternion.setFromUnitVectors(axis, delta.normalize())
    cable.visible = true
  }
  function cue(c, delay, at = c) {
    c.ready = delay
    fx.spray(at, level(at) + 0.6, c.light, 10)
    tone(510)
    if(c.tool==='foam')sound('foam',c)
    else if(c.mount&&!['service','hopper'].includes(c.tool))sound('hydraulic',c)
  }
  function release(c, reset = false) {
    if (c.joint) {
      c.rigid.getWorld().destroyJoint(c.joint)
      c.joint = null
      c.target.towed = false
      c.target = null
    }
    if (c.load) {
      const o = c.load
      const p = reset ? c.pickup : c.bucket ? bucketPosition(c) : ahead(c, 3.84)
      o.altitude = 0
      o.platform = reset ? null : c.platform
      o.supportY = reset ? 0 : c.supportY || 0
      o.supportX = c.x
      o.supportZ = c.z
      o.heave = c.heave || 0
      o.x = p.x
      o.z = p.z
      o.rigid.setTransform({ x: p.x, y: p.z }, o.rigid.getAngle())
      o.rigid.setActive(true)
      o.rigid.setLinearVelocity(reset ? { x: 0, y: 0 } : c.rigid.getLinearVelocity())
      dropCargo(o, reset ? 0 : p.height ?? 1.55)
      c.load = null
    }
    c.seam = null
    cable.visible = false
  }
  function usable(c, o, r) {
    return (
      dist(c, o) < r &&
      Math.abs(level(c) - level(o)) < 0.6 &&
      ((c.platform && o.platform === c.platform) || lineOpen(c, o, 0.25))
    )
  }
  function canDrop(c, p) {
    return !(
      (!(c.platform && level(c) === c.platform.h) && (!clear(p.x, p.z, 1.3) || !lineOpen(c, p, 0.5))) ||
      cars.some((o) => o !== c && Math.abs(level(o) - level(c)) < 1.6 && dist(o, p) < 3.6) ||
      props.some((o) => o !== c.load && Math.abs(level(o) - level(c)) < 1.6 && dist(o, p) < 2) ||
      bots.some((o) => o.g && o.g.visible && Math.abs(level(o) - level(c)) < 1.6 && dist(o, p) < 1.6)
    )
  }
  function cargoTarget(c) {
    return nearest(props, c, (o) => o.rigid.isActive() && o.tumble.lift < 0.25 && usable(c, o, 7))
  }
  function bucketTarget(c, p) {
    return nearest(props, p, o => o.rigid.isActive() && o.tumble.lift < .25 &&
      dist(p, o) < 1.5 && facing(c, o) > .65 && usable(c, o, 5.5))
  }
  function secure(c, o, delay) {
    c.pickup = { x: o.x, z: o.z }
    c.load = o
    o.platform = null
    o.supportY = 0
    o.rigid.setActive(false)
    o.rigid.setAngularVelocity(0)
    cue(c, delay, o)
  }
  function towTarget(c) {
    return nearest(
      cars,
      c,
      (o) =>
        o !== c &&
        !o.step &&
        !o.responding &&
        !o.visit &&
        o.rigid.isActive() &&
        !o.altitude &&
        !o.towed &&
        !o.burning &&
        o.rigid.getLinearVelocity().length() < 1 &&
        facing(c, o) < -0.4 &&
        usable(c, o, 11),
    )
  }

  // Preview the same object and clearance checks used by the tool.
  const cursor = new T.Mesh(new T.RingGeometry(0.9, 1, 16), new T.MeshBasicMaterial({ color: gold }))
  cursor.rotation.x = -Math.PI / 2
  cursor.visible = false
  scene.add(cursor)
  function preview(c) {
    let target,
      radius = 1.35,
      valid = true
    if (c.tool === 'crane') {
      target = c.load ? ahead(c, 3.84) : cargoTarget(c)
      if (c.load) valid = canDrop(c, target)
    } else if (c.bucket) {
      const bucket = bucketPosition(c)
      target = c.load ? bucket : bucketTarget(c, bucket) || bucket
      valid = c.load ? canDrop(c, bucket) : bucket.height < 1 && target !== bucket
    } else if (c.tool === 'tow' && !c.joint) {
      target = towTarget(c)
      radius = 2.85
    } else if (c.tool === 'dozer') {
      target = ahead(c, 3.1)
      radius = 2.9
      valid = c.mount.position.y < .45
    } else if (c.tool === 'drill') {
      const s = nearest(ore, c, uncut)
      if (s && dist(c, s) < 24) {
        target = s
        valid = usable(c, s, 6)
        radius = 2
      }
    }
    if (!target) return
    cursor.visible = true
    cursor.position.set(target.x, level(c) + 0.1, target.z)
    cursor.scale.setScalar(radius)
    cursor.material.color.set(valid ? c.light : '#ff4858')
  }
  function use(c) {
    if (c.burning) return tip('Equipment offline • Vehicle fire')
    if (c.ready > 0 || c.hop) return tip('Equipment cooling down')
    if (c.joint) {
      release(c)
      return tip('Tow released')
    }
    if (c.dropping || c.deck !== undefined || (level(c) && !c.platform)) return tip('Wait for landing')
    const moving = c.rigid.getLinearVelocity().length() > 2
    switch (c.tool) {
      case 'crane': {
        if (moving) return tip('Brake to use the crane')
        if (c.load) {
          const p = ahead(c, 3.84)
          if (!canDrop(c, p)) return tip('Clear the landing spot ahead')
          release(c)
          cue(c, 0.6, p)
          return tip('Cargo released')
        }
        const o = cargoTarget(c)
        if (!o) return tip('Move within 7 m of loose cargo')
        secure(c, o, .75)
        return tip('Cargo secured • G to drop ahead')
      }
      case 'excavator': {
        if (moving) return tip('Brake to use the bucket')
        const p = bucketPosition(c)
        if (c.load) {
          if (!canDrop(c, p)) return tip('Clear the landing spot ahead')
          release(c)
          c.dump = .55
          cue(c, .55, p)
          motion.kick(.2)
          return tip('Bucket emptied')
        }
        if (p.height >= 1) return tip('Lower the bucket with [')
        const o = bucketTarget(c, p)
        if (!o) return tip('Line up the bucket with loose cargo')
        secure(c, o, .4)
        return tip('Cargo scooped • ] Raise • G Dump')
      }
      case 'tow': {
        if (moving) return tip('Brake to attach a tow')
        const target = towTarget(c)
        if (!target) return tip('Back up within 11 m of a parked car')
        c.target = target
        target.towed = true
        const rear = c.rigid.getWorldPoint({ x: 0, y: 2 })
        c.joint = c.rigid.getWorld().createJoint(
          new RopeJoint({
            bodyA: c.rigid,
            bodyB: target.rigid,
            localAnchorA: { x: 0, y: 2 },
            localAnchorB: { x: 0, y: 0 },
            maxLength: Math.hypot(rear.x - target.x, rear.y - target.z),
            collideConnected: true,
          }),
        )
        cue(c, 0.4, target)
        return tip('Tow connected • G to release')
      }
      case 'drill': {
        const s = nearest(ore, c, uncut)
        if (!s) return tip('All seams extracted')
        mark(s)
        if (!usable(c, s, 6)) return tip('Ore marked • Stop within 6 m')
        if (moving) return tip('Brake to drill')
        c.seam = s
        cue(c, 2, s)
        return tip('Drilling • Stay stopped')
      }
      case 'dozer': {
        if (c.mount.position.y >= .45) return tip('Lower the blade with [')
        const blade = ahead(c, 3.1)
        for (const o of props)
          if (o.rigid.isActive() && dist(blade, o) < 2.9 && usable(c, o, 6) && facing(c, o) > 0.54) {
            const force = 16 / Math.max(1, dist(o, c))
            pushCargo(o, (o.x - c.x) * force, (o.z - c.z) * force, c, 0.31)
          }
        cue(c, 1.2, blade)
        motion.kick(0.28)
        break
      }
      case 'service': {
        if (suppress(c)) return cue(c, 6)
        const site = nearest([...life.faults], c, (s) => usable(c, s, 10))
        let count = 0
        for (const o of cars)
          if (o.damage > 0 && usable(c, o, 10)) {
            o.damage = 0
            o.exploded = false
            o.disabled = 0
            o.g.children[0].scale.z = 1
            fx.spray(o, 1.4, c.light, 12)
            count++
          }
        if (!site && !count) return tip('No damage or outage within 10 m')
        cue(c, 6)
        fx.burst(c, 0.2, c.light)
        if (site) life.service(site, c)
        else tip('Vehicles repaired • ' + count)
        break
      }
      case 'foam':
        if(!suppress(c,20,p=>facing(c,p)>.72))return tip('Aim the cannon at a fire within 20 m')
        cue(c,4,ahead(c,4))
        fx.spray(ahead(c,4),2.1,0xc0eaff,24)
        return
      case 'amphibious':
        if(c.pontoons && waterDepth(c.x,c.z)>0)return tip('Reach shore before retracting the pontoons')
        c.pontoons=!c.pontoons
        cue(c,.6)
        return tip(c.pontoons?'Pontoons deployed':'Pontoons retracted')
      case 'hopper':
        c.hop = 1.2
        c.altitude = 0.01
        cue(c, 3)
        fx.burst(c, 0, c.light)
        break
    }
  }
  function update(dt, ride, blocked, equipmentAxis=0) {
    cable.visible = false
    for (const c of fleet) {
      const was = c.ready
      c.ready = Math.max(0, c.ready - dt)
      if (blocked && c === ride && (c.load || c.joint || c.seam)) release(c, true)
      const adjust = c === ride && !blocked && !c.burning && !c.dropping &&
        c.deck === undefined && (!level(c) || c.platform) && c.rigid.getLinearVelocity().length() < 3
        ? equipmentAxis * dt : 0
      c.floatPods?.forEach((pod,i)=>{
        const side=i*2-1
        pod.position.x=T.MathUtils.lerp(pod.position.x,side*(c.pontoons?1.52:1),Math.min(1,dt*7))
        pod.position.y=T.MathUtils.lerp(pod.position.y,c.pontoons ? .23 : .76,Math.min(1,dt*7))
      })
      if(adjust && (c.bucket || c.tool==='dozer')){
        c.adjustSound=(c.adjustSound||0)-dt
        if(c.adjustSound<=0){
          sound('hydraulic',c)
          c.adjustSound=.38
        }
      }else c.adjustSound=0
      if (c.bucket) {
        c.mount.rotation.x = T.MathUtils.clamp(c.mount.rotation.x + adjust, -.56, .78)
        const p = bucketPosition(c)
        c.dump = Math.max(0, (c.dump || 0) - dt)
        c.bucket.rotation.x = -c.mount.rotation.x - c.dump * 2
        if (c.load) {
          const o = c.load
          const t = T.MathUtils.smoothstep(.4 - c.ready, 0, .4)
          o.x = T.MathUtils.lerp(c.pickup.x, p.x, t)
          o.z = T.MathUtils.lerp(c.pickup.z, p.z, t)
          o.altitude = level(c) + Math.max(.08,p.height) * t
          o.rigid.setTransform({ x: o.x, y: o.z }, o.rigid.getAngle())
          o.g.position.set(o.x,o.altitude,o.z)
          o.g.children[1].visible = false
        }
      }
      if (c.tool === 'dozer') c.mount.position.y = T.MathUtils.clamp(c.mount.position.y + adjust, .15, 1.3)
      if (c.landed) {
        c.landed = false
        motion.kick(0.38)
        fx.spray(c, 0.1, c.light, 18)
        tone(175)
      }
      if (c.joint) {
        const a = c.joint.getAnchorA(),
          b = c.joint.getAnchorB()
        if (
          c.deck !== undefined ||
          Math.abs(level(c) - level(c.target)) > 2 ||
          dist(c, c.target) > 13 ||
          !lineOpen(c, c.target, 0.12)
        ) {
          release(c)
          tip('Tow released')
        } else {
          c.joint.setMaxLength(Math.max(4, c.joint.getMaxLength() - dt * 2.6))
          c.target.rigid.setAwake(true)
          beam(new T.Vector3(a.x, level(c) + 1, a.y), new T.Vector3(b.x, level(c.target) + 0.72, b.y))
        }
      }
      if (c.tool === 'crane') {
        const p = ahead(c, 3.84)
        let y = 3.1
        if (c.load) {
          const o = c.load,
            t = T.MathUtils.smoothstep(0.75 - c.ready, 0, 0.75)
          o.x = T.MathUtils.lerp(c.pickup.x, p.x, t)
          o.z = T.MathUtils.lerp(c.pickup.z, p.z, t)
          o.altitude = level(c) + 1.55 * Math.min(1, t * 3)
          o.rigid.setTransform({ x: o.x, y: o.z }, o.rigid.getAngle())
          o.g.position.set(o.x, o.altitude, o.z)
          o.g.children[1].visible = false
          y = o.altitude - level(c) + 2 * o.tumble.extent.y
          if (c.ready) beam(new T.Vector3(p.x, level(c) + 4.52, p.z), new T.Vector3(o.x, level(c) + y, o.z))
        }
        c.magnet.position.set(0, y, -3.84)
        c.cable.scale.y = Math.max(0.1, (4.52 - y) / 0.96)
      }
      if (c.seam) {
        const s = c.seam
        if (!usable(c, s, 6) || c.rigid.getLinearVelocity().length() > 2) {
          c.seam = null
          c.ready = 0
          tip('Drilling interrupted')
        } else {
          c.mount.rotation.z += dt * 17
          const head = ahead(c, 2.7)
          beam(new T.Vector3(head.x, 0.96, head.z), new T.Vector3(s.x, 0.23, s.z))
          if (Math.floor(was * 8) !== Math.floor(c.ready * 8)) fx.spray(s, 0.4, gold, 5)
          if (!c.ready) {
            data.mined.push(s.id)
            c.seam = null
            cable.visible = false
            mark(null, s)
            earn(250)
            fx.burst(s, 0.2, gold)
            motion.kick(0.4)
          }
        }
      }
      if (c.tool === 'dozer') c.mount.position.z = -2.36 - Math.max(0, c.ready - 0.7) * 2
      if (c.tool === 'service') c.mount.visible = c.ready < 4 || Math.floor(c.ready * 10) % 2 === 0
      if (c.tool === 'hopper') c.mount.position.y = c.hop ? -0.04 : 1.15
    }
  }
  function draw(p, hide, blocked) {
    cursor.visible = false
    if (!hide && !blocked && p.tool && !p.ready && p.deck === undefined) preview(p)
    for (const s of ore) s.g.visible = !hide && uncut(s) && dist(p, s) < 55
    if (hide) cable.visible = false
  }
  function label(c) {
    if (c.seam) return 'Drilling • ' + Math.floor(100 - 50 * c.ready) + '%'
    if(c.floatPods && !c.ready)return c.pontoons?'Retract pontoons':c.action
    if (c.ready) return Math.ceil(c.ready) + ' s'
    return c.load ? (c.bucket ? 'Dump bucket' : 'Drop cargo') : c.joint ? 'Release tow' : c.action
  }
  return { fleet, ore, uncut, update, use, release, draw, label }
}
