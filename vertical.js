import {collisionBase, collisionHeight} from './collisionHeight.js'
import { roofBelow,openAt,deckHeights,walkway } from './exteriors.js'
import { landCargo } from './tumble.js'
import { terraces } from './ranges.js'
import * as T from 'three'
import { deckX, clear, level, streetOpen, streetFloor, deckSurfaces } from './layout.js'

const mint = '#58ffe0',
  pink = '#ff579f',
  gold = '#ffd356',
  steel = '#38456a',
  ink = '#101931'
const run = 12.8,
  offset = 8.15
export const stairs = [
  { route: 0, side: -1, z: 69, dir: 1 },
  { route: 0, side: 1, z: 139, dir: -1 },
  { route: -120, side: -1, z: 69, dir: 1 },
  { route: -120, side: 1, z: 141, dir: -1 },
].map((s) => ({ ...s, foot: s.z - s.dir * (run + 2) }))
export const opening = (route, z, side) =>
  stairs.some((s) => s.route === route && s.side === side && Math.abs(z - s.z) <= 1)
const across = (s, x, z) => (x - deckX(s.route, z)) * s.side
const progress = (s, z) => (z - s.foot) * s.dir
const stairHeight = (s, z) => Math.min(8, Math.max(0, (progress(s, z) * 8) / run))
const inGate = (s, z) => Math.abs(z - s.z) <= 1.58
function onStair(s, x, z) {
  const u = across(s, x, z),
    d = progress(s, z)
  return (
    (inGate(s, z) && u >= 4.8 && u <= offset + 1) || (d >= 0 && d <= run + 2 && Math.abs(u - offset) <= 1)
  )
}
export function onPad(r, x, z) {
  return Math.abs(x - r.x) <= 3 && Math.abs(z - r.z) <= 1.5
}
// Keep the anchor in body coordinates so turning, rolling and elevator
// travel move the rider along with the support.
function onBody(body,local){
  const point=body.rigid.getWorldPoint(local)
  return body.rigid.getFixtureList().testPoint(point)
}
function bodyTop(body,local){
  return collisionBase(body)+collisionHeight(body,local.y)
}
function onRoof(r, x, z) {
  const dx = x - r.cx,
    dz = z - r.cz
  return (
    (Math.abs(dx) <= 7.6 && Math.abs(dz) <= 7.6) ||
    (Math.abs(x - r.x) <= 1.25 && dz * r.side >= 7 && dz * r.side <= 10.36) ||
    (r.cab.position.y === r.h && onPad(r, x, z)) ||
    (r.bridge && Math.abs(dz) <= 1.4 && x >= r.bridge.left && x <= r.bridge.right)
  )
}

export function buildVertical({ scene, blocks, box, finish, panel, buildings, surface }) {
  // The six full-size story buildings have fixed, pedestrian-accessible pads.
  const roofs = [...blocks.slice(0, 6), ...terraces].map((b, id) => {
    const side = 1
    const linked = id < 2 || id >= 6
    const h = b.h ?? deckHeights[id]
    const x = b.x + 6,
      z = b.z + side * 11.8,
      c = id % 2 ? pink : mint
    const deck = new T.Group()
    scene.add(deck)
    deck.position.set(b.x, 0, b.z)
    buildings.register(deck, 8, 12, h, null)
    // The finish owns the entire walking plane. The structural slab ends below it.
    box(0, h - 0.34, 0, 16, 0.44, 16, ink)
    box(0, h - 0.06, 0, 15.8, 0.12, 15.8, steel)
    for (let i = -7; i <= 7; i += 2) {
      box(i, h + 0.01, 0, 0.04, 0.02, 15.8, ink)
      box(0, h + 0.014, i, 15.8, 0.02, 0.04, ink)
    }
    for (const s of [-1, 1]) {
      for (let j = -7; j <= 7; j += 2) {
        if (!(s === side && j >= 5)) box(j, h + 0.62, s * 7.9, 2, 0.12, 0.12, c)
        if (!(linked && s === (id % 2 ? -1 : 1) && Math.abs(j) < 2))
          box(s * 7.9, h + 0.62, j, 0.12, 0.12, 2, c)
        if (!linked || s !== (id % 2 ? -1 : 1) || j !== -1)
          box(s * 7.9, h + 0.28, j + 1, 0.16, 0.72, 0.16, ink)
        if (s !== side || j <= 3) box(j + 1, h + 0.28, s * 7.9, 0.16, 0.72, 0.16, ink)
      }
      // Plant beds and stepped foliage on the far edge.
      box(-5, h + 0.26, 5 * s, 3, 0.52, 1.8, ink)
      for (let k = 0; k < 3; k++) {
        box(k - 6, h + 0.75, 5 * s, 0.96, 0.6, 1.4, '#168674')
        box(k - 6, h + 1.12, 5 * s, 0.72, k === 1 ? 0.72 : 0.32, 0.96, '#73db88')
      }
      if (b.height) box(s * 5, (h + 5.4) / 2, 0, 0.64, h - 6, 0.64, steel)
    }
    box(6, h - 0.18, side * 9.15, 3.2, 0.36, 2.4, ink)
    box(6, h + 0.02, side * 9.15, 0.24, 0.04, 2.4, c)
    box(0, h + 0.06, 0, 2.6, 0.12, 2.6, ink)
    finish(deck)
    box(0, 0.55, 0, 0.68, 0.68, 0.68, gold)
    box(0, 0.55, 0, 0.78, 0.24, 0.78, '#fff6b8')
    const prize = finish(deck)
    prize.position.set(0, h, 0)
    const shaft = new T.Group()
    scene.add(shaft)
    shaft.position.set(x, 0, z)
    for (const s of [-1, 1]) {
      box(s * 3.24, h / 2 + 1, 0, 0.24, h + 2, 0.36, steel)
      box(s * 3.24, h / 2 + 1, 0.2, 0.12, h + 2, 0.08, c)
      box(0, 0.04, s * 1.42, 6.4, 0.08, 0.14, c)
      for (let y = 1; y < h; y += 2) box(s * 3.24, y, 0, 0.34, 0.2, 0.48, ink)
    }
    finish(shaft)
    panel(shaft, 0, 3.24, -1.48, 2.9, 0.85, c, 'LIFT  ↑').material.side = T.DoubleSide
    const cab = new T.Group()
    shaft.add(cab)
    box(0, -0.08, 0, 6.24, 0.24, 3, steel,0,surface.tread)
    for (const s of [-1, 1]) {
      box(s * 3.04, 0.46, 0, 0.12, 0.92, 2.84, ink)
      box(s * 3.04, 0.96, 0, 0.16, 0.12, 2.84, gold)
      box(0, 0.04, s * 1.3, 5.96, 0.08, 0.14, gold)
    }
    finish(cab)
    return { id, block: b, x, z, cx: b.x, cz: b.z, side, h, cab, prize, deck, shaft }
  })
  for (const first of [0, 6, 8]) {
    const left = roofs[first].cx + 8,
      right = roofs[first + 1].cx - 8,
      h = roofs[first].h
    roofs[first].bridge = roofs[first + 1].bridge = { left: left - 1, right: right + 1 }
    const bridge = new T.Group()
    scene.add(bridge)
    bridge.position.set((left + right) / 2, 0, roofs[first].cz)
    walkway(bridge.position.x,bridge.position.z,right-left+1.2,3.8,h)
    buildings.register(bridge, (right - left) / 2, 2, h, null)
    box(0, h - 0.2, 0, right - left, 0.4, 4, ink)
    for (const s of [-1, 1]) {
      box(0, h + 0.8, s * 1.92, right - left, 0.12, 0.12, mint)
      for (let i = -(right - left) / 2; i < (right - left) / 2; i += 2) {
        box(i, h + 0.4, s * 1.92, 0.16, 0.8, 0.16, steel)
        box(i + 1, h + 0.02, s * 0.85, 1.8, 0.04, 1.6, steel)
      }
    }
    finish(bridge)
  }
  for (const s of stairs) {
    s.x = deckX(s.route, s.foot) + s.side * offset
    const color = s.route === 0 ? mint : pink
    for (const side of [-1, 1]) {
      box(s.x + side * 1.35, 0.72, s.foot, 0.2, 1.44, 0.2, ink)
      box(s.x + side * 1.35, 1.5, s.foot, 0.28, 0.32, 0.28, color)
      for (let j = 0; j < 4; j++)
        box(s.x + side * j * 0.2, 0.04, s.foot - s.dir * (0.36 + j * 0.2), 0.28, 0.08, 0.28, gold)
    }
    for (let i = 0; i < 32; i++) {
      const z = s.foot + s.dir * (i + 0.5) * 0.4,
        x = deckX(s.route, z) + s.side * offset,
        y = (i + 1) * 0.25
      box(x, y - 0.22, z, 2.96, 0.44, 0.42, steel)
      box(x, y + 0.014, z - s.dir * 0.16, 2.96, 0.028, 0.08, i % 4 ? ink : gold)
      for (const side of [-1, 1]) {
        box(x + side * 1.38, y + 0.72, z, 0.12, 0.28, 0.42, color)
        if (i % 4 === 0) box(x + side * 1.38, y + 0.32, z, 0.16, 0.76, 0.16, ink)
      }
    }
    box(deckX(s.route, s.z) + s.side * 7.3, 7.77, s.z, 5.6, 0.46, 4.04, ink)
    s.mesh = finish()
    s.material = s.mesh.material
    s.glass = s.material.clone()
    Object.assign(s.glass, { transparent: true, opacity: 0.2, depthWrite: false })
  }
  return roofs
}

export function verticalRoutes(roofs, data, { tone, earn }) {
  const surfaces = [...roofs, ...stairs]
  function mount(o, upper, y) {
    o.upper = upper
    o.altitude = y
    o.deck = undefined
  }
  function reset(o) {
    if (o.upper) mount(o, null, 0)
  }
  function request(r, to, automatic=false) {
    r.motion = { from: r.cab.position.y, to, automatic }
    if(!automatic){
      r.playerCall=6
      tone(540)
    }
  }
  function action(o, run) {
    if (o.upper?.carrier) return ''
    if (!o.rigid && o.upper?.id != null && o.upper.h) {
      const r = o.upper
      if (Math.hypot(o.x - r.cx, o.z - r.cz) < 2 && !data.rooftops.includes(r.id)) {
        if (run) {
          data.rooftops.push(r.id)
          earn(180)
        }
        return 'Collect rooftop cache • ₡180'
      }
    }
    const r = roofs.find(
      (r) => onPad(r, o.x, o.z) || (!o.rigid && Math.abs(r.x - o.x) < 2.9 && Math.abs(r.z - o.z) < 2.5),
    )
    if (!r || o.deck !== undefined || o.flying || o.hop || o.dropping || (o.upper && o.upper !== r)) return ''
    const y = level(o)
    const aboard = onPad(r, o.x, o.z) && Math.abs(r.cab.position.y - y) < 0.05
    if (!aboard && o.rigid) return ''
    if (!aboard && Math.abs(y - r.cab.position.y) < 0.05) {
      if (run) request(r, y ? 0 : r.h)
      return 'Send elevator'
    }
    const to = !aboard ? y : r.motion ? r.h - r.motion.to : y >= r.h / 2 ? 0 : r.h
    if (run) request(r, to)
    return !aboard
      ? 'Call elevator'
      : r.motion
        ? 'Reverse elevator'
        : to
          ? 'Elevator • Roof +' + r.h + ' m'
          : 'Elevator • Street'
  }
  function releaseLift(device, actor) {
    const { roof: r, altitude: y } = device
    if (device.passenger) {
      mount(actor, y ? r : null, y)
      actor.g.position.y = y
      device.passenger = false
    }
    if (y > 0 && y < r.h) request(r, device.destination ?? (y >= r.h / 2 ? r.h : 0))
  }
  // Platforms own their motion. Only objects touching the old surface get its displacement.
  function tick(dt, actor, bodies, manual, people=[],host,impact=()=>{},land=()=>{}) {
    for (const r of roofs) {
      const cab = r.cab.position
      const old = r.lastY ?? 0
      r.previousY = old
      if (r === manual) r.motion = null
      if (r.playerCall && !r.motion) r.playerCall=Math.max(0,r.playerCall-dt)
      if (r.motion) {
        const { from, to } = r.motion
        const speed = Math.min(9, 2 + Math.min(Math.abs(cab.y - from), Math.abs(cab.y - to)) * 3)
        cab.y += T.MathUtils.clamp(to - cab.y, -speed * dt, speed * dt)
        if (Math.abs(to - cab.y) < 0.001) {
          cab.y = to
          if(!r.motion.automatic)tone(880)
          r.motion = null
        }
      }
      r.lastY = cab.y
      if (old === cab.y) continue
      r.velocity = (cab.y - old) / dt
      for(const o of people){
        if(!o.g||o===host||o.machine||o.inDoor||o.passenger||o.deck!==undefined||o.cop&&!o.active||!onPad(r,o.x,o.z))continue
        const height=level(o)
        if(Math.abs(height-old)<.05){
          mount(o,cab.y?r:null,cab.y)
          o.g.position.y=cab.y
          if(!cab.y)o.route=null
        }else if(old>height+1.6&&cab.y<=height+1.6)impact(o)
      }
      if(actor&&onPad(r,actor.x,actor.z)&&old>level(actor)+1.6&&cab.y<=level(actor)+1.6)impact(actor)
      if (
        actor &&
        !actor.upper?.carrier &&
        onPad(r, actor.x, actor.z) &&
        Math.abs(level(actor) - old) < 0.05
      ) {
        mount(actor, cab.y ? r : null, cab.y)
        actor.g.position.y = cab.y
      }
      for (const b of bodies) {
        const roof=level(b)+(b.type?1.9:1)
        if(old>roof&&cab.y<=roof&&onPad(r,b.x,b.z)&&b.rigid.isActive())impact(b)
        if (
          !onPad(r, b.x, b.z) ||
          !b.rigid.isActive() ||
          b.deck !== undefined ||
          b.flying ||
          b.dropping ||
          b.step ||
          b.tumble?.lift > 0.1 ||
          Math.abs(level(b) - old) > 0.05
        )
          continue
        support(b, r, cab.y)
        b.heave = r.motion || manual === r ? r.velocity : 0
      }
    }
    for (const b of bodies) if (b.platform) settle(b, dt, land)
    if(actor?.upper?.fixture?.removed || actor?.upper?.fixture?.pole?.fall)return 'drop'
    if (actor?.upper?.carrier) {
      const { carrier, local } = actor.upper
      if(!bodies.includes(carrier)||!carrier.rigid.isActive()||carrier.flying||!onBody(carrier,local))return 'drop'
      const pt = carrier.rigid.getWorldPoint(local)
      const y=bodyTop(carrier,local)
      if(!streetOpen(pt.x,pt.y,y)||!openAt(pt.x,pt.y,y,.1))return 'drop'
      actor.x = pt.x
      actor.z = pt.y
      actor.altitude = y
      actor.g.position.set(actor.x, actor.altitude, actor.z)
    }
  }
  function support(b, r, y) {
    b.platform = y ? r : null
    b.supportX = b.x
    b.supportZ = b.z
    b.supportY = y
    b.g.position.y = level(b)
  }
  function settle(b, dt, land) {
    const r = b.platform
    if (!b.dropping) {
      if (onPad(r, b.x, b.z) && r.cab.position.y === b.supportY) {
        b.supportX = b.x
        b.supportZ = b.z
        return
      }
      const top = roofs.find((t) => t.h === b.supportY && onRoof(t, b.x, b.z))
      if (top) {
        support(b, top, top.h)
        b.heave = 0
        return
      }
      // A load can leave the exposed edge, but cannot drop inside a tower.
      if (!clear(b.x, b.z, 0.3, true)) {
        const v = b.rigid.getLinearVelocity()
        b.rigid.setTransform({ x: b.supportX, y: b.supportZ }, b.rigid.getAngle())
        b.rigid.setLinearVelocity({ x: -v.x * 0.2, y: -v.y * 0.2 })
        b.x = b.supportX
        b.z = b.supportZ
        b.g.position.set(b.x, level(b), b.z)
        return
      }
      b.dropping = true
      if(b.type){
        const v=b.rigid.getLocalVector(b.rigid.getLinearVelocity())
        b.spin={pitch:0,roll:0,wx:T.MathUtils.clamp(-v.y*.14,-2,2),wz:T.MathUtils.clamp(-v.x*.25,-3,3)}
      }
    }
    b.heave = (b.heave || 0) - 23 * dt
    if(b.type&&b.spin){
      const spin=b.spin
      spin.pitch+=spin.wx*dt
      spin.roll+=spin.wz*dt
      b.g.rotation.x+=spin.pitch
      b.g.rotation.z+=spin.roll
    }
    const next = b.supportY + b.heave * dt
    const pad = roofs.find(
      (t) => onPad(t, b.x, b.z) && b.supportY >= t.cab.position.y && next <= t.cab.position.y,
    )
    if (next <= 0 || pad) {
      if (b.tumble) landCargo(b, b.heave)
      b.shake = Math.min(1, Math.abs(b.heave) / 18)
      if (b.type && b.heave < -12) {
        b.damage = Math.min(1, b.damage + (-b.heave - 12) * 0.018)
        b.g.children[0].scale.z = 1 - 0.12 * b.damage
        if (b.damage > 0.72) b.overheat = true
      }
      const speed=-b.heave
      b.heave = 0
      b.dropping = false
      b.spin=null
      support(b, pad, pad?.cab.position.y || 0)
      if(b.type)b.landingSpeed=speed
      land(b,speed)
    } else support(b, r, next)
  }
  function walk(o, dx, dz) {
    if(o.upper?.carrier||o.upper?.fixture||o.upper?.surface){
      const x=o.x+dx,z=o.z+dz
      if(!openAt(x,z,o.altitude,.1)||!streetOpen(x,z,o.altitude))return true
      o.x=x
      o.z=z
      const body=o.upper.carrier
      if(body){
        const local=body.rigid.getLocalPoint({x,y:z})
        if(onBody(body,local)){
          o.upper.local=local
          o.altitude=bodyTop(body,local)
          return true
        }
      }
      const floor=roofBelow(x,z,o.altitude+.05,o.altitude-.4)
      const prop=streetFloor(x,z,o.altitude+.05,o.altitude-.4)
      if(prop&&(!floor||prop.h>floor.top))mount(o,prop,prop.h)
      else if(floor)mount(o,{surface:floor,h:floor.top,block:floor.root||floor},floor.top)
      else return 'drop'
      return true
    }
    if (o.upper?.h) {
      const current = o.upper
      const x = o.x + dx,
        z = o.z + dz
      const next = roofs.find((r) => r.h === o.altitude && onRoof(r, x, z))
      if (next) {
        o.upper = next
        o.x = x
        o.z = z
      } else if (onPad(current, o.x, o.z) && current.cab.position.y === o.altitude) {
        if (z < current.z - 1.5 && o.altitude < current.h) return true
        o.x = x
        o.z = z
        if (!onPad(current, x, z)) return 'drop'
      } else {
        if (onRoof(current, x, o.z)) o.x = x
        if (onRoof(current, o.x, z)) o.z = z
      }
      return true
    }
    const x = o.x + dx,
      z = o.z + dz
    let s = o.upper
    if (!s) {
      s = stairs.find((s) =>
        o.deck !== undefined
          ? o.deck === s.route && inGate(s, z) && across(s, x, z) > 5
          : progress(s, o.z) < 0.55 && progress(s, z) > 0 && onStair(s, x, z),
      )
      if (!s) return false
      mount(o, s, stairHeight(s, z))
    }
    if (inGate(s, z) && across(s, x, z) <= 5) {
      reset(o)
      o.deck = s.route
      o.x = x
      o.z = z
    } else if (progress(s, z) <= 0 && clear(x, z, 0.48)) {
      reset(o)
      o.x = x
      o.z = z
    } else {
      if (onStair(s, x, o.z)) o.x = x
      // Slide along the curved handrail even when the camera is angled.
      if (onStair(s, o.x, z)) o.z = z
      else if (progress(s, z) > 0 && progress(s, z) < run + 2 && across(s, o.x, o.z) >= offset - 1) {
        o.x = deckX(s.route, z) + s.side * T.MathUtils.clamp(across(s, o.x, z), offset - 0.99, offset + 0.99)
        o.z = z
      }
      o.altitude = stairHeight(s, o.z)
    }
    return true
  }
  function land(o, before, after, bodies) {
    // A long falling step can cross several surfaces. Select the highest
    // valid contact rather than relying on registration order.
    let upper, height=-Infinity
    function offer(s,y){
      if(y>height){upper=s; height=y}
    }
    for (const body of bodies) {
      if(body.flying||Math.abs(body.x-o.x)>4||Math.abs(body.z-o.z)>4||!body.rigid.isActive())continue
      const local=body.rigid.getLocalPoint({x:o.x,y:o.z})
      const y=bodyTop(body,local)
      if(before+.001>=y&&after<=y&&onBody(body,local))offer({carrier:body,local},y)
    }
    for (const r of roofs) {
      const y = r.cab.position.y
      if (y && onPad(r, o.x, o.z) && before >= (r.previousY ?? y) && after <= y)offer(r,y)
    }
    for (const s of surfaces) {
      const y = s.h ?? stairHeight(s, o.z)
      if (before >= y && after <= y && (s.h ? onRoof(s, o.x, o.z) : onStair(s, o.x, o.z)))offer(s,y)
    }
    const floor=roofBelow(o.x,o.z,before,after)
    if(floor)offer({surface:floor,h:floor.top,block:floor.root||floor},floor.top)
    const prop=streetFloor(o.x,o.z,before,after)
    if(prop)offer(prop,prop.h)
    for(const deck of deckSurfaces(o.x,o.z,.42)){
      if (before+.001>=deck.height && after<=deck.height) offer(deck,deck.height)
    }
    if(!upper)return false
    if(upper.route!==undefined && upper.height!==undefined){
      mount(o,null,0)
      o.deck=upper.route
    }else mount(o,upper,height)
    return true
  }
  function draw(p, t, jump, reach=0) {
    for (const r of roofs) {
      r.prize.visible = !data.rooftops.includes(r.id)
      r.prize.rotation.y = t * 2
      r.prize.position.y = r.h + 0.18 * Math.sin(t * 3)
      r.shaft.visible = Math.hypot(p.x - r.x, p.z - r.z) < Math.max(64,reach+10)
    }
    for (const s of stairs) {
      s.mesh.visible = Math.hypot(p.x - s.x, p.z - s.foot) < Math.max(72,reach)
      s.mesh.material =
        p.deck === undefined &&
        p.upper !== s &&
        onStair(s, p.x, p.z) &&
        stairHeight(s, p.z) > jump + (p.altitude || 0) + 0.7
          ? s.glass
          : s.material
    }
  }
  return {
    walk,
    land,
    tick,
    action,
    draw,
    reset,
    releaseLift,
    request,
    busy: () => roofs.some((r) => r.motion),
    onRoof,
  }
}
