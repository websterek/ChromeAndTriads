import * as T from 'three'
import { clubs } from './festival.js'

const clamp = T.MathUtils.clamp
const blue = '#18fff2',
  red = '#ff2754'
export function rink(tone) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-16, 16, 10, -10, 0.1, 80)
  camera.position.set(0, 32, 14)
  camera.lookAt(0, 0, 0)
  scene.background = new T.Color('#07051b')
  const geometry = new T.BoxGeometry()
  const cells = []
  function box(x, y, z, w, h, d, c) {
    cells.push([new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z), new T.Color(c)])
  }
  const paint = new T.MeshBasicMaterial()
  const ring = (x, y, r, w, c) => {
    const m = new T.Mesh(new T.RingGeometry(r - w, r, 48), new T.MeshBasicMaterial({ color: c }))
    m.rotation.x = -Math.PI / 2
    m.position.set(x, y, 0)
    scene.add(m)
    return m
  }
  for (let i = -16; i <= 16; i++)
    for (let j = -10; j <= 10; j++) {
      box(i * 0.8, -0.4, j * 0.8, 0.79, 0.78, 0.79, (i + j) % 2 ? '#152144' : '#121b3b')
    }
  for (const s of [-1, 1]) {
    const c = s === 1 ? red : blue
    box(0, 0.35, s * 7.26, 25, 0.75, 0.52, '#341d52')
    box(0, 0.76, s * 7.26, 25, 0.08, 0.2, '#d9b5ff')
    for (let j = 0; j < 2; j++) {
      const z = (j === 0 ? -1 : 1) * 4.85
      for (let k = 0; k < 8; k++)
        box((10 + k * 0.25) * s, 0.3, Math.sign(z) * (7 - k * 0.125), 0.26, 0.66, k * 0.25 + 0.1, c)
      box(s * 12.23, 0.36, z, 0.46, 0.74, 4.35, c)
      box(s * 12.26, 0.79, z, 0.48, 0.12, 4.35, '#fff6bb')
    }
    for (let k = 0; k < 8; k++) box((k * 1.6 + 0.5) * s, 0.02, 0, 0.68, 0.03, 0.07, c)
    for (let j = -4; j <= 4; j++) box(s * 12, 0.06, j * 0.61, 0.23, 0.04, 0.45, c)
    for (let j = 0; j < 5; j++) box(s * (12.5 + j * 0.29), 0, 0, 0.08, 0.05, 5, c)
    ring(8 * s, 0.025, 2.4, 0.07, c)
    for (let j = -1; j <= 1; j += 2)
      for (let k = 0; k < 16; k++) {
        const x = (k + 0.5) * 0.8 * s
        box(x, 0.65, 7.27 * j, 0.56, 0.63, 0.54, c)
        for (let row = 0; row < 3; row++) {
          const z = j * (8.1 + row * 0.88),
            h = 0.9 + row * 0.59 + 0.24 * Math.cos(k * 11 + row)
          box(x, h, z, 0.69, 0.76, 0.66, '#32284e')
          box(x, h + 0.1, z, 0.7, 0.15, 0.68, (k + row) % 3 ? c : '#ffdc4c')
        }
      }
  }
  ring(0, 0.025, 2.45, 0.09, '#8244ff')
  ring(0, 0.03, 2.16, 0.045, '#ffbaff')
  box(0, 0.01, 0, 0.06, 0.02, 14, '#ac78ff')
  const field = new T.InstancedMesh(geometry, paint, cells.length)
  cells.forEach(([m, c], i) => {
    field.setMatrixAt(i, m)
    field.setColorAt(i, c)
  })
  scene.add(field)
  function disk(r, c) {
    const m = new T.Mesh(new T.CylinderGeometry(r, r, 0.4, 24), new T.MeshBasicMaterial({ color: c }))
    scene.add(m)
    const rim = ring(0, 0, r * 0.93, r * 0.7, '#100d2b')
    m.add(rim)
    rim.position.y = 0.22
    return { x: 0, z: 0, vx: 0, vz: 0, m }
  }
  const a = disk(1.29, blue),
    b = disk(1.29, red),
    p = disk(0.57, '#ffdc38')
  p.m.children[0].material.color.set('#ffffcc')
  const trail = Array.from({ length: 11 }, () => disk(0.38, '#ff8134').m)
  let corner, wait, score, cooldown, dash, angle, club, elapsed, body, enemy, serve, think, goalZ
  let teams, guards, pickup, power, powerLeft, spawn, cycle
  function reset() {
    powerLeft = 0
    spawn = 1.5
    pickup.visible = false
    for (const [i, o] of guards.entries()) {
      Object.assign(o, { x: i ? 10 : -10, z: 0, vx: 0, vz: 0 })
      o.m.visible = teams
    }
    for (const o of [a, b, p]) Object.assign(o, { x: o === p ? 0 : o === a ? -8 : 8, z: 0, vx: 0, vz: 0 })
    for (const m of trail) m.position.set(0, 0.25, 0)
    corner = 0
    wait = 1.1
    dash = 0
    cooldown = 0
    think = 0
    goalZ = 0
  }
  function start(site, host, doubles = false) {
    teams = doubles
    guards ??= [disk(1.29, blue), disk(1.29, red)]
    pickup ??= new T.Mesh(new T.OctahedronGeometry(0.84), new T.MeshBasicMaterial())
    if (!pickup.parent) scene.add(pickup)
    cycle = site.club
    club = site.club
    score = [0, 0]
    elapsed = 0
    serve = 1
    if (body) a.m.remove(body)
    if (enemy) b.m.remove(enemy)
    body = host.g.clone()
    body.visible = true
    body.position.set(0, 0.23, 0)
    body.rotation.set(0, -Math.PI / 2, 0)
    body.scale.setScalar(0.85)
    enemy = site.sign.clone()
    enemy.position.set(0, 1.15, 0)
    enemy.rotation.set(-1.18, 0, 0)
    enemy.scale.setScalar(0.44)
    a.m.add(body)
    b.m.add(enemy)
    reset()
  }
  function slide(o, x, z, speed, dt) {
    const k = speed / Math.max(1, Math.hypot(x, z))
    o.vx = T.MathUtils.damp(o.vx, x * k, 22, dt)
    o.vz = T.MathUtils.damp(o.vz, z * k, 22, dt)
    const side = o === a || o === guards[0] ? -1 : 1
    o.x = side * clamp((o.x + dt * o.vx) * side, 0.65, 10.7)
    o.z = clamp(o.z + dt * o.vz, -5.7, 5.7)
  }
  function hit(o) {
    let x = p.x - o.x,
      z = p.z - o.z
    const d = Math.hypot(x, z) || 0.001
    if (d > 1.86) return
    x /= d
    z /= d
    p.x = o.x + x * 1.862
    p.z = o.z + z * 1.862
    const closing = (o.vx - p.vx) * x + (o.vz - p.vz) * z
    if (closing <= 0) return
    p.vx += x * closing * 1.85
    p.vz += z * closing * 1.85
    if (o === a && dash > 0 && x > 0.35) {
      p.vx = 23
      p.vz = clamp(o.vz * 0.55 - p.z * 0.72, -16, 16)
    }
    const smash = o === a && powerLeft > 0 && power === 'SMASH' && x > 0
    if (smash) {
      p.vx = 32
      p.vz = clamp(o.vz * 0.55 - p.z * 2, -16, 16)
    }
    const vel = Math.hypot(p.vx, p.vz) || 1
    const k = clamp(vel, 9, smash ? 34 : 26) / vel
    p.vx *= k
    p.vz *= k
    tone(o === a ? 810 : 460)
  }
  function tick(dt, input) {
    elapsed += dt
    cooldown -= dt
    dash -= dt
    if (wait > 0) {
      wait -= dt
      if (wait <= 0) {
        p.vx = -serve * 9
        p.vz = 4 * Math.sin(elapsed * 8)
        tone(720)
      }
      return
    }
    powerLeft -= dt
    if (!pickup.visible && (spawn -= dt) <= 0) {
      power = cycle % 2 ? 'RUSH' : 'SMASH'
      pickup.position.set(-3.4, 0.84, (cycle % 4 < 2 ? 1 : -1) * 4.9)
      pickup.material.color.set(power === 'RUSH' ? 0x71ff74 : 0xffbd3c)
      pickup.visible = true
      cycle++
    }
    if (pickup.visible) {
      pickup.rotation.y += dt * 4
      pickup.position.y = 0.95 + 0.26 * Math.sin(elapsed * 6)
      if (Math.hypot(a.x - pickup.position.x, a.z - pickup.position.z) < 1.9) {
        pickup.visible = false
        powerLeft = 5
        spawn = 7
        tone(1280)
      }
    }
    const rush = powerLeft > 0 && power === 'RUSH'
    const { x, z, burst } = input
    if (burst && cooldown <= 0) {
      dash = 0.16
      cooldown = rush ? 0.48 : 1.25
      angle = Math.atan2(z, x || 1)
    }
    if (dash > 0) slide(a, Math.cos(angle), Math.sin(angle), 32, dt)
    else slide(a, x, z, rush ? 15 : 13, dt)
    think -= dt
    if (think <= 0) {
      think = 0.18 - 0.032 * club
      goalZ = p.x > 0 ? p.z + p.vz * 0.09 + Math.sin(elapsed * 3) * (0.72 - club * 0.12) : p.z * 0.35
    }
    const target = p.x > 1 && p.vx > 0 ? Math.max(3, p.x - 0.6) : p.x > 6 ? 8 : 9
    slide(b, target - b.x, goalZ - b.z, 4.5 + club * 1.03, dt)
    p.x += dt * p.vx
    p.z += dt * p.vz
    hit(a)
    hit(b)
    if (teams) {
      for (const [i, o] of guards.entries()) {
        const side = i ? 1 : -1,
          partner = i ? b : a
        const defend = p.x * side > 0 && p.vx * side > 0
        let z = defend ? clamp(p.z + p.vz * 0.13, -3.6, 3.6) : p.z * 0.2
        if (partner.x * side > 7.5 && Math.abs(partner.z - z) < 2.6) z = partner.z > 0 ? -3 : 3
        slide(o, side * 10 - o.x, z - o.z, 4.2, dt)
        hit(o)
      }
    }
    // Bevels return corner shots to play. Eject a puck pinned against a rail.
    const slope = Math.abs(p.x) + Math.abs(p.z) - 15.95
    if (slope > 0) {
      const sx = Math.sign(p.x),
        sz = Math.sign(p.z)
      p.x -= sx * slope * 0.5
      p.z -= sz * slope * 0.5
      const v = p.vx * sx + p.vz * sz
      if (v > 0) {
        p.vx -= sx * v
        p.vz -= sz * v
      }
    }
    corner = Math.abs(p.x) > 10.4 || Math.abs(p.z) > 6 ? corner + dt : 0
    if (corner > 0.28) {
      p.x *= 0.93
      p.z *= 0.91
      p.vx = -Math.sign(p.x || 1) * 13
      p.vz = -Math.sign(p.z || 1) * 6
      corner = 0
      tone(380)
    }
    if (Math.abs(p.z) > 6.43) {
      p.z = Math.sign(p.z) * 6.43
      p.vz = -Math.sign(p.z) * Math.abs(p.vz)
      tone(250)
    }
    if (Math.abs(p.x) > 11.43) {
      if (Math.abs(p.z) < 2.62) {
        const i = p.x > 0 ? 0 : 1
        score[i]++
        tone(i ? 139 : 1100)
        serve = i ? 1 : -1
        reset()
      } else {
        p.x = Math.sign(p.x) * 11.43
        p.vx = -Math.sign(p.x) * Math.abs(p.vx)
        tone(330)
      }
    }
    // The magnetic centre strip breaks perfectly vertical rallies.
    if (Math.abs(p.vx) < 2) p.vx += dt * (p.vx < 0 ? -5 : 5)
  }
  function frame(dt, input, pixels) {
    for (let left = dt; left > 0; left -= 1 / 120) {
      tick(Math.min(left, 1 / 120), input)
      if (score.includes(3)) return score[0] === 3
    }
    for (let j = trail.length - 1; j >= 0; j--) {
      trail[j].position.copy((trail[j - 1] || p.m).position)
      trail[j].scale.setScalar(1 - j / 11)
    }
    for (const o of [a, b, p, ...guards]) o.m.position.set(o.x, o === p ? 0.49 : 0.27, o.z)
    body.rotation.z = -a.vx * 0.013
    enemy.children[1].rotation.x = Math.sin(elapsed * 7) * 0.56
    const h = Math.max(10, (14.4 * innerHeight) / innerWidth)
    camera.top = h
    camera.bottom = -h
    camera.right = (h * innerWidth) / innerHeight
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    pixels.draw(scene, camera)
  }
  function label() {
    return (
      (teams ? '2v2  ' : '') +
      'VALE　' +
      score[0] +
      '　/　' +
      score[1] +
      '　' +
      clubs[club][0].toUpperCase() +
      '　 •　' +
      (powerLeft > 0 ? power + ' ' + Math.ceil(powerLeft) + 's • ' : '') +
      (wait > 0 ? 'SERVE IN '+Math.ceil(wait) : cooldown > 0 ? 'RECHARGING' : 'DASH READY')
    )
  }
  return { start, frame, label, skater: a, puck: p }
}
