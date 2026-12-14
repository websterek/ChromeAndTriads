import * as T from 'three'
import { bots, cars, dist, props, robot, scene, stride, walkStride } from './world.js'
import { clear, level } from './layout.js'
import { lineOpen, chasePoint } from './navigation.js'

// The arm meshes pivot at the shoulder and the second child pivots at the elbow.
// Rebuild the pose from the current animation phase, even on a missed attack.
export function strikePose(o, melee, phase, left = false) {
  const [chest, , a, , b, head] = o.g.children
  const arm = left ? a : b, guard = left ? b : a
  const side = left ? -1 : 1
  const reach = Math.sin(Math.PI * Math.min(1, phase))
  const snap = 1 - Math.min(1, phase * 1.6)
  chest.rotation.y = melee ? -0.64 * reach : -0.25 * snap * side
  chest.rotation.x = melee ? -0.28 * reach : 0.22 * snap
  head.rotation.y = -chest.rotation.y * 0.5
  arm.rotation.x = melee ? 0.7 + reach * 1.02 : 1.42 + 0.4 * snap
  arm.rotation.z = (0.23 - 0.48 * reach) * side
  arm.children[1].rotation.x = melee ? 1.4 * (1 - reach) : 0.22 + 0.46 * snap
  guard.rotation.x = 0.55 + 0.23 * reach
  guard.children[1].rotation.x = 1.68
}
export function flinch(o, phase, side) {
  if (!o.g || o.machine || o.inDoor) return
  const amount = Math.sin(Math.PI * Math.sqrt(phase))
  const [chest, left, arm, right, other, head] = o.g.children
  chest.rotation.x = 0.52 * amount
  chest.rotation.z = side * 0.38 * amount
  head.rotation.y = -side * 0.58 * amount
  chest.position.y = -0.14 * amount
  arm.rotation.z = -0.12 - amount * 0.98
  other.rotation.z = 0.12 + amount * 0.98
  left.rotation.x = 0.53 * amount
  right.rotation.x = -0.48 * amount
}

const red = 0xff375e,
  amber = 0xff9926
let cube, ring, arc
function mesh(geometry, color, alpha = 1) {
  const m = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      color,
      transparent: alpha < 1,
      opacity: alpha,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  m.visible = false
  scene.add(m)
  return m
}
function cover(at, except) {
  for (const c of cars) {
    if (c === except || Math.abs(c.x - at.x) > 3 || Math.abs(c.z - at.z) > 3 || level(c) > 1.3) continue
    const local = c.rigid.getLocalPoint({ x: at.x, y: at.z })
    if (Math.abs(local.x) < 1.17 && Math.abs(local.y) < 2.42) return c
  }
  return props.find((c) => level(c) < 1 && dist(c, at) < 0.72)
}
export function streetFights({ move, fx, tone, sound, alarm, impact, hitCover, underFire, tip, earn }) {
  const fighters = new Map(),
    shots = []
  const gang = []
  let arena, finishAt, onVictory
  function equip(o) {
    if (fighters.has(o)) return fighters.get(o)
    cube ??= new T.BoxGeometry(1, 1, 1)
    ring ??= new T.RingGeometry(0.85, 1, 32)
    arc ??= new T.RingGeometry(1.76, 2.1, 24, 1, -1.03, 2.06)
    const color = o.gang ? amber : red
    const cue = mesh(ring, color, 0.85),
      hand = mesh(cube, color),
      aimLine = mesh(cube, color, .36)
    scene.remove(hand)
    hand.scale.set(0.36, 0.24, 0.36)
    hand.position.y = -0.42
    o.g.children[4].children[1].add(hand)
    const state = { cue, hand, aimLine, color, ready: 0, turn: 1 }
    fighters.set(o, state)
    return state
  }
  function cancel(o) {
    const s = fighters.get(o)
    if (!s) return
    if (s.attack?.melee || s.recovery?.melee) {
      o.g.position.x = o.x
      o.g.position.z = o.z
    }
    s.cue.visible = s.hand.visible = s.aimLine.visible = false
    s.attack = s.recovery = s.shelter = s.flank = null
  }
  function release(o) {
    const s = fighters.get(o)
    if (!s) return
    cancel(o)
    for (let i=shots.length-1;i>=0;i--) if (shots[i].owner===o) shots.splice(i,1)
    for (const mesh of [s.cue,s.aimLine,s.hand,s.bolt]) {
      if (!mesh) continue
      mesh.removeFromParent()
      mesh.material.dispose()
    }
    fighters.delete(o)
  }
  function clearShots() {
    for (const shot of shots) shot.g.visible = false
    shots.length = 0
    for (const o of fighters.keys()) cancel(o)
  }
  function fire(o, s, a) {
    // One bolt per combatant. Reuse its mesh across shots.
    const g = (s.bolt ??= mesh(cube, s.color))
    const width=a.plasma ? .36 : .24
    g.scale.set(width,width,a.plasma ? 2.1 : o.cop ? 1.3 : .86)
    g.rotation.y = o.g.rotation.y
    g.position.set(o.x, level(o) + 1.3, o.z)
    g.visible = true
    shots.push({ g, x:o.x, z:o.z, dx:a.dx, dz:a.dz, range:a.plasma?27:21, speed:a.speed,
      owner:o, controlled:!!(o.jade||o.linkRecovery), plasma:a.plasma })
    const muzzle = {x:o.x+a.dx*.65,z:o.z+a.dz*.65}
    fx.spray(muzzle,level(o)+1.4,s.color,12,a.dx*7,a.dz*7)
    fx.spray(muzzle,level(o)+1.4,0xffeee0,5,a.dx*4,a.dz*4)
    alarm(o, 14)
    sound(a.plasma?'beam':'pulse',o)
  }
  function advance(dt, police, controlled) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const b = shots[i]
      const {p,jump,ride}=b.owner.gang||b.controlled ? controlled : police
      let amount = dt * (b.speed ?? 13),
        stop = false
      while (amount > 0 && !stop) {
        const step = Math.min(0.25, amount)
        amount -= step
        b.range -= step
        b.x += b.dx * step
        b.z += b.dz * step
        stop = b.range <= 0 || !clear(b.x, b.z, 0.1)
        const obstacle = !stop && cover(b, ride)
        if (obstacle) {
          hitCover(obstacle,b,.65)
          stop = true
        }
        if (!stop && p && level(p) + jump < 1.3 && dist(b, p) < (ride ? 1.65 : 0.78)) {
          impact(b.owner, ride ? 5 : b.plasma ? 19 : 10,b)
          stop = true
        }
      }
      b.g.position.set(b.x, 1.3, b.z)
      if (stop) {
        fx.spray(b, 1.3, b.g.material.color, 8, -b.dx * 3, -b.dz * 3)
        b.g.visible = false
        shots.splice(i, 1)
      }
    }
  }
  // Commit to the advertised reach. Animate the step without extending the
  // hit area or dragging the warning arc along with the character.
  function lunge(o, a, amount) {
    const shift = Math.min(0.76, Math.max(0, a.distance - 1.08)) * amount
    o.g.position.x = o.x + a.dx * shift
    o.g.position.z = o.z + a.dz * shift
    o.g.children[1].rotation.x = 0.64 * amount
    o.g.children[3].rotation.x = -0.58 * amount
  }
  // Check real projectile blockers and reserve a different refuge for each actor.
  function shelter(o,target,s) {
    let best, cost=5.5
    for (const block of [...props,...cars]) {
      if(block===target || dist(block,o)>5 || level(block)>1 ||
          (block.type && Math.abs(block.speed)>1)) continue
      const d=dist(block,target)
      if(d<3)continue
      const dx=(block.x-target.x)/d, dz=(block.z-target.z)/d
      for(const r of block.type?[1.85,2.5,3.2]:[1.42]){
        const q={x:block.x+dx*r,z:block.z+dz*r}
        if(dist(o,q)>=cost || cover(q) || !clear(q.x,q.z,.54) || !lineOpen(o,q,.44))continue
        if([...fighters.values()].some(other=>other.shelter && dist(q,other.shelter)<2))continue
        for(const side of [s.turn,-s.turn]){
          const offset=block.type?3.35:1.55
          const peek={x:q.x+side*dz*offset,z:q.z-side*dx*offset}
          if(cover(peek)||!clear(peek.x,peek.z,.55)||!lineOpen(q,peek,.45)||!lineOpen(peek,target,.18))continue
          let blocked=false
          const n=Math.ceil(dist(peek,target)*2)
          for(let i=1;i<n;i++)if(cover({x:peek.x+(target.x-peek.x)*i/n,z:peek.z+(target.z-peek.z)*i/n},target)){blocked=true;break}
          if(blocked)continue
          cost=dist(o,q)
          best={...q,peek,block,bx:block.x,bz:block.z}
          break
        }
      }
    }
    return best
  }
  function takeCover(o,target,s,time,tactical){
    s.shelter=shelter(o,target,s)
    if(!s.shelter)return false
    s.shelter.peekAt=time+dist(o,s.shelter)/4.85+(tactical ? .15 : .22)
    s.ready=Math.max(s.ready+(tactical ? .30 : .76),s.shelter.peekAt+.43)
    return true
  }
  function clearLane(o,target){
    if(!lineOpen(o,target,.17))return false
    const dx=target.x-o.x,dz=target.z-o.z
    const length=dx*dx+dz*dz
    if(length<.1)return true
    for(const group of [cars,props])for(const obstacle of group){
      if(obstacle===target || level(obstacle)>1.3 || !obstacle.rigid.isActive())continue
      const rx=obstacle.x-o.x,rz=obstacle.z-o.z
      const along=(rx*dx+rz*dz)/length
      if(along<.04||along>.96)continue
      const gap=Math.hypot(rx-dx*along,rz-dz*along)
      if(gap>(obstacle.type?2.6:.74))continue
      if(!obstacle.type)return false
      const local=obstacle.rigid.getLocalPoint({x:o.x+dx*along,y:o.z+dz*along})
      if(Math.abs(local.x)<1.17&&Math.abs(local.y)<2.42)return false
    }
    return true
  }
  function flank(o,target,s,time,dt,side){
    if(!s.flank || s.flank.until<=time || dist(o,s.flank)<.65){
      s.flank=null
      if(s.flankCheck>time)return false
      s.flankCheck=time+.3
      const d=dist(o,target)||1
      const dx=(target.x-o.x)/d,dz=(target.z-o.z)/d
      position: for(const sign of [side,-side])for(const spacing of [3.8,6]){
        const q={x:o.x+sign*dz*spacing+dx,z:o.z-sign*dx*spacing+dz,until:time+1.6}
        if(!clear(q.x,q.z,.6) || !clearLane(o,q) || !clearLane(q,target) ||
          [...fighters.values()].some(other=>other!==s&&other.flank&&dist(other.flank,q)<2.5))continue
        s.flank=q
        break position
      }
    }
    if(!s.flank)return false
    const {x,z}=o, to=s.flank
    const step=Math.min(1,dt*4.9/Math.max(.05,dist(o,to)))
    move(o,(to.x-x)*step,(to.z-z)*step)
    walkStride(o,x,z,dt)
    return true
  }
  function engage(o, target, ctx, brawler = false) {
    const { time, dt, p, jump, ride } = ctx
    const pressure = o.cop ? (ctx.stars ?? 1) : 0
    const tactical=!!ctx.campaign||pressure>=3||o.factionGuard||o.gang&&!o.practice
    const plasma=o.jade==='torq'
    const range = plasma ? 21 : tactical ? 16 : 13
    const d = dist(o, target),
      dx = (target.x - o.x) / (d || 1),
      dz = (target.z - o.z) / (d || 1)
    // A passing car will be out of range before the charge completes.
    // Keep pursuing until it slows. A committed shot stays on its original line.
    if (
      !fighters.get(o)?.attack &&
      !fighters.get(o)?.recovery &&
      (d >= range || (ride && Math.abs(ride.speed) > (pressure >= 3 ? 13 : 9)))
    )
      return false
    const s = equip(o)
    const track=s.track
    const since=time-(track?.at??time)
    const tracking=tactical && track?.target===target && since>0 && since<.2 &&
      Math.hypot(target.x-track.x,target.z-track.z)<since*14
    const lead=tracking?Math.min(.33,d/55)/since:0
    const leadX=lead*(target.x-(track?.x??target.x))
    const leadZ=lead*(target.z-(track?.z??target.z))
    s.track={target,x:target.x,z:target.z,at:time}
    const melee = !ride && d < 2.1
    if(s.shelter){
      const q=s.shelter
      if(melee || time>=s.ready || Math.hypot(q.block.x-q.bx,q.block.z-q.bz)>1)s.shelter=null
      else {
        const to=time<q.peekAt?q:q.peek
        const range=dist(o,to), step=Math.min(1,dt*4.85/(range||1))
        const {x,z}=o
        move(o,(to.x-x)*step,(to.z-z)*step)
        walkStride(o,x,z,dt,false)
        o.g.rotation.y=Math.atan2(-dx,-dz)
        if(range<.3 && to===q)o.g.children[0].position.y=-.24
        return true
      }
    }
    const planningShot=tactical&&!melee&&!brawler&&!s.attack&&!s.recovery
    const sight=d<range&&(planningShot
      ? clearLane(o,{x:target.x+leadX,z:target.z+leadZ})
      : lineOpen(o,target,.17))
    if(planningShot){
      if(sight && !(s.coverCheck>time) && underFire(o,target)){
        s.coverCheck=time+1.6
        if(takeCover(o,target,s,time,true))return true
      }
      if(!sight&&d<range+3&&flank(o,target,s,time,dt,ctx.side??s.turn))return true
      if(sight)s.flank=null
    }
    if (!s.attack && !s.recovery && sight && time >= s.ready && (melee || !brawler)
        && ![...fighters.entries()].some(([ally,other])=>ally!==o && other.attack &&
          dist(ally,o)<18 && time-other.attack.start<(tactical?.18:.27))) {
      const duration = melee ? (tactical?.39:.48) : plasma ? .56 : tactical ? .36 : pressure ? .49 : .56
      const ax=target.x-o.x+(melee?0:leadX), az=target.z-o.z+(melee?0:leadZ)
      const reach=Math.hypot(ax,az)
      s.attack = { start:time,duration,melee,dx:reach?ax/reach:0,dz:reach?az/reach:-1,distance:reach,
        speed:plasma?24:tactical?22:15,plasma }
      s.flank=null
      s.cue.geometry = melee ? arc : ring
      s.cue.visible = s.hand.visible = true
      tone(melee ? 180 : 490)
    }
    const a = s.attack
    if (a) {
      const t = Math.min(1, (time - a.start) / a.duration)
      stride(o, 0, dt)
      o.g.rotation.y = Math.atan2(-a.dx, -a.dz)
      const [chest, , guard, , arm] = o.g.children
      chest.rotation.y = a.melee ? 0.54 * t : -0.18 * t
      chest.rotation.x = -0.14 * t
      arm.rotation.x = a.melee ? -0.65 * t : 0.6 + t * 0.9
      arm.children[1].rotation.x = a.melee ? 1.86 : 1.35 - t * 1.22
      arm.rotation.z = 0.2 + (a.melee ? 0.76 : 0.08) * t
      guard.rotation.x = 0.75
      guard.children[1].rotation.x = 1.44
      if (a.melee && t > 0.75) {
        const step = (t - 0.75) * 4
        lunge(o, a, step)
        strikePose(o, true, 0.5 * step)
      }
      const mark = a.melee ? 0 : a.distance
      s.cue.position.set(o.x + a.dx * mark, 0.13, o.z + a.dz * mark)
      s.cue.rotation.set(-Math.PI / 2, 0, o.g.rotation.y + Math.PI / 2, 'YXZ')
      s.cue.scale.setScalar(a.melee ? 0.78 + 0.22 * t : 1.65 - t)
      s.cue.material.opacity = 0.52 + 0.46 * t
      if (!a.melee) {
        const y = level(o) + 1.35
        s.aimLine.visible = true
        s.aimLine.position.set(o.x+a.dx*mark*.5,y,o.z+a.dz*mark*.5)
        s.aimLine.rotation.y = o.g.rotation.y
        s.aimLine.scale.set(.026+t*.023,.025,mark)
        s.aimLine.material.opacity = .22 + t*.25
      }
      if (t >= 1) {
        s.attack = null
        s.recovery = { ...a, start: time }
        const delay=a.melee ? (tactical ? .69 : .98) : plasma ? .84 : tactical ? .59 : pressure ? .87 : 1.15
        s.ready=time+delay
        s.turn *= -1
        if (a.melee) {
          const x = p.x - o.x,
            z = p.z - o.z
          const hit =
            target === p &&
            !ride &&
            jump + level(p) < 1.1 &&
            dist(p, o) < 2.22 &&
            x * a.dx + z * a.dz >= 0.48 * dist(p, o) &&
            lineOpen(o, p, 0.15)
          if (hit) impact(o, o.jade==='kael'?21:14)
          sound(hit?'hit':'swing',o)
        } else {
          s.cue.visible = s.aimLine.visible = false
          fire(o, s, a)
        }
      }
      return true
    }
    if (s.recovery) {
      const t = (time - s.recovery.start) / (tactical?.25:.34)
      if (t < 1) {
        stride(o, 0, dt)
        if (s.recovery.melee) lunge(o, s.recovery, 1 - t)
        strikePose(o, s.recovery.melee, s.recovery.melee ? 0.5 + 0.5 * t : t)
        s.hand.visible = t < 0.44
        s.cue.material.opacity = 1 - t
        return true
      }
      const ranged=!s.recovery.melee
      cancel(o)
      if(ranged && !melee && time<s.ready && !ride)takeCover(o,target,s,time,tactical)
    }
    if (!sight || (brawler && !melee) || d > 10) return false
    // Keep an opening for a counterattack. Step away or circle during recovery.
    const retreat = d < 4 ? -2.4 : 0
    const side = s.turn * (d < 2 ? 0.65 : 2)
    const x = (dx * retreat + dz * side) * dt,
      z = (dz * retreat - dx * side) * dt
    const next = { x: o.x + x, z: o.z + z }
    const beforeX=o.x,beforeZ=o.z
    if (!cover(next) && !bots.some((b) => b !== o && b.g && (!b.cop || b.active) && dist(next, b) < 1.1))
      move(o, x, z)
    walkStride(o,beforeX,beforeZ,dt,false)
    o.g.rotation.y = Math.atan2(-dx, -dz)
    return true
  }
  function start(p, time, victory, practice=false) {
    if (gang.length) return
    const spots = []
    for (let i = 0; i < 32 && spots.length < 2; i++) {
      const a = i * 2.4,
        r = 8 + (i % 4)
      const q = { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r }
      if (
        clear(q.x, q.z, 1) &&
        lineOpen(q, p) &&
        !cover(q) &&
        !spots.some((s) => dist(s, q) < 6) &&
        !bots.some((o) => o.g && dist(q, o) < 1.8)
      )
        spots.push(q)
    }
    if (spots.length < 2) return tip('Find an open street for the fight')
    arena = { x: p.x, z: p.z }
    onVictory = victory
    finishAt = 0
    for (const [i, q] of spots.entries()) {
      const o = robot(q.x, q.z, i ? 'Scout' : 'Courier')
      o.gang = true
      o.practice = practice
      o.resolve = 2
      const s = equip(o)
      s.ready = time + 0.8 + i * 0.55
      s.badge = mesh(ring, amber, 0.9)
      s.badge.rotation.x = -Math.PI / 2
      s.badge.visible = true
      s.badge.position.set(o.x, 0.1, o.z)
      gang.push(o)
    }
    tip(practice?'Sparring • Two hits each • Leave the block to withdraw':'Wire Dogs • Two hits each • Leave the block to withdraw')
  }
  function recruit(o) {
    cancel(o)
    o.recruited = true
    o.resolve = 0
    o.dazed = 0
    fighters.get(o).badge.visible = false
  }
  function finish(win = false) {
    if (!gang.length) return
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].owner.gang) shots.splice(i, 1)
    for (const o of gang) {
      cancel(o)
      const s = fighters.get(o)
      for (const m of [s.cue, s.hand, s.aimLine, s.badge, s.bolt])
        if (m) {
          m.removeFromParent()
          m.material.dispose()
        }
      fighters.delete(o)
      if (o.recruited) {
        o.gang = false
        continue
      }
      scene.remove(o.g)
      bots.splice(bots.indexOf(o), 1)
    }
    gang.length = 0
    const victory = onVictory
    onVictory = null
    if (win) {
      if (victory) victory()
      else earn(250)
    }
  }
  function tickGang(ctx) {
    if (!gang.length) return
    const { time, dt, p } = ctx
    if (!ctx.holding && (dist(p, arena) > 26 || ctx.ride || level(p) > 1.3)) return finish()
    for (const [i, o] of gang.entries()) {
      if (o.recruited || o.linkRecovery) continue
      const s = fighters.get(o)
      s.badge.position.set(o.x, 0.1, o.z)
      s.badge.scale.setScalar(o.resolve === 2 ? 1 : 0.72)
      if (!o.resolve || o.fall || o.dazed > time) {
        cancel(o)
        if (!o.resolve) {
          s.badge.visible = false
          if (!o.fall) o.g.rotation.z = 1.45
        }
        continue
      }
      if(ctx.holding){
        cancel(o)
        if(dist(o,p)<4+i*1.5 && lineOpen(o,p,.2)){
          stride(o,0,dt)
          o.g.rotation.y=Math.atan2(o.x-p.x,o.z-p.z)
          continue
        }
      }else if (engage(o, p, ctx, o.practice || i === 0)) continue
      const dPlayer=dist(o,p)
      const flank={x:p.x+(p.z-o.z)*.62,z:p.z-(p.x-o.x)*.62}
      const next = chasePoint(o, !ctx.holding && i===0 && dPlayer>4 && clear(flank.x,flank.z) && lineOpen(o,flank,.5)?flank:p, time)
      const {x,z}=o
      const scale=Math.min(1,dt*5.85/Math.max(.01,dist(o,next)))
      move(o,(next.x-x)*scale,(next.z-z)*scale)
      walkStride(o,x,z,dt)
    }
    if (gang.every((o) => !o.resolve)) {
      if (!finishAt) finishAt = time + 0.6
      if (time >= finishAt) finish(true)
    }
  }
  return { engage, advance, recruit, shots, clearShots, cancel, release, fighters, start, gang, tickGang, finish }
}
