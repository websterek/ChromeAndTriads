import { stage, streetCourse, personalColor, replayCar } from './midnight.js'
import * as T from 'three'
import { deckX, level } from './layout.js'
import { limit, rallyCourse } from './frontier.js'

export const races = [
  {
    type: 'Canal Run',
    key: 'best',
    deck: 0,
    seconds: 23,
    reward: 620,
    pace: [12, 17],
    route: 'South on the cyan skyway',
  },
  {
    type: 'Violet Rush',
    key: 'violetBest',
    deck: -120,
    seconds: 18,
    reward: 850,
    pace: [10, 14],
    route: 'North on the magenta skyway',
  },
  {
    type: 'Outer Loop',
    key: 'outerBest',
    seconds: 165,
    reward: 1750,
    pace: [124, 149],
    route: 'Clockwise around all four regions',
  },
  stage(3, true, 'Polar Sprint', 'polarBest', 'North from Foundry Circle', 23, [9, 14], 510),
  stage(26, true, 'Last Local', 'localBest', 'Chase the Canal Line west', 46, [21, 29], 980),
]
export const rivals = [
  { name: 'Zip', color: '#ff5189', lane: -1.65 },
  { name: 'Rill', color: '#b5ff56', lane: 1.65 },
]
export const clockText = (seconds) => Math.max(0, seconds).toFixed(2) + 's'

export function prepareRace(event, origin) {
  const { deck } = event
  const gatesZ = [25, 55, 94, 137, 171, 189]
  if (deck === -120) gatesZ.reverse()
  let course, path, length
  if (event.road) {
    ;({ course, path, length } = streetCourse(event.road))
    if (event.airborne) for (const gate of course) gate.altitude = event.altitude
  } else {
    course =
      deck === undefined
        ? rallyCourse(origin)
        : gatesZ.map((z, i) => ({
            x: deckX(deck, z),
            z,
            deck,
            name: i === 0 ? 'Starting line' : i === gatesZ.length - 1 ? 'Finish line' : 'Gate ' + i,
          }))
    // Measure distance along the road, including the skyway curves between gates.
    path = []
    length = 0
    for (const [i, gate] of course.entries()) {
      const prev = course[i - 1]
      const count = !prev || deck === undefined ? 1 : Math.ceil(Math.abs(gate.z - prev.z) / 3)
      for (let j = 1; j <= count; j++) {
        const z = j === count ? gate.z : prev.z + ((gate.z - prev.z) * j) / count
        const x = deck === undefined ? gate.x : deckX(deck, z)
        const last = path.at(-1)
        if (last) length += Math.hypot(x - last.x, z - last.z)
        path.push({ x, z, deck, length })
      }
      gate.along = length
    }
  }
  // Roll once per attempt so the radar, finish order and payouts share one pace.
  const pace = event.pace.map((seconds) => +(seconds * (0.95 + Math.random() * 0.1)).toFixed(2))
  if (Math.random() < 0.5) pace.reverse()
  return {
    ...event,
    pace,
    base: pace.slice(),
    sides: [0, 0],
    contactUntil: [0, 0],
    course,
    path,
    length,
    index: 0,
    target: course[0],
    limit: 160,
  }
}

export function elapsed(race) {
  return race.index ? race.seconds - race.limit : 0
}

// Rivals follow the racing line. Contact shifts the line sideways and costs
// the driver time. The violet replay is excluded from all contact tests.
export function raceContact(race, car, dt) {
  const time = elapsed(race)
  let impact = 0
  const { ghosts } = standings(race, car)
  for (let i = 0; i < rivals.length; i++) {
    const g = ghosts[i]
    race.sides[i] *= Math.exp(-dt * 1.65)
    if (g.finished || time < race.contactUntil[i] || Math.abs(level(car) - level(g)) > 1.3) continue
    const dx = car.x - g.x,
      dz = car.z - g.z
    if (dx * dx + dz * dz > 22) continue
    // Approximate both hulls with three overlapping circles down their spines.
    const sx = Math.sin(g.angle),
      sz = Math.cos(g.angle)
    let nx,
      nz,
      d = 1.94
    for (const a of [-1.12, 0, 1.12])
      for (const b of [-1.12, 0, 1.12]) {
        const x = dx + a * Math.sin(car.angle) - b * sx,
          z = dz + a * Math.cos(car.angle) - b * sz
        const gap = Math.hypot(x, z)
        if (gap < d) {
          d = gap
          nx = x
          nz = z
        }
      }
    if (nx === undefined) continue
    if (d < 0.01) {
      nx = sx
      nz = sz
    } else {
      nx /= d
      nz /= d
    }
    const v = car.rigid.getLinearVelocity(),
      speed = race.length / race.base[i]
    const closing = -(nx * (v.x + sx * speed) + nz * (v.y + sz * speed))
    if (closing <= 0 && d > 1.75) continue
    const impulse = T.MathUtils.clamp(closing * 0.55 + (1.94 - d) * 4, 1, 8)
    car.rigid.setLinearVelocity({ x: v.x + nx * impulse, y: v.y + nz * impulse })
    const lateral = nx * sz - nz * sx
    race.sides[i] = T.MathUtils.clamp(race.sides[i] - lateral * 1.2, -1.15, 1.15)
    // Rear-ending a rival propels them forward. Sideswipes slow them down.
    const loss = ((0.1 - 0.21 * (nx * sx + nz * sz)) * impulse) / 5
    race.pace[i] = Math.max(time + 0.01, race.pace[i] + loss)
    race.contactUntil[i] = time + 0.18
    impact = Math.max(impact, impulse)
  }
  return impact
}

export function standings(race, player) {
  const time = elapsed(race)
  let progress = 0
  if (race.index) {
    const a = race.course[race.index - 1],
      b = race.target
    const dx = b.x - a.x,
      dz = b.z - a.z
    const fraction = ((player.x - a.x) * dx + (player.z - a.z) * dz) / (dx * dx + dz * dz)
    progress = a.along + T.MathUtils.clamp(fraction, 0, 1) * (b.along - a.along)
  }
  const ghosts = rivals.map(({ lane, color }, i) => {
    lane += race.sides[i]
    const along = T.MathUtils.clamp(1 - (race.pace[i] - time) / race.base[i], 0, 1) * race.length
    const end = race.path.findIndex((point) => point.length >= along)
    const b = race.path[Math.max(1, end)],
      a = race.path[Math.max(1, end) - 1]
    const t = (along - a.length) / (b.length - a.length)
    const angle = Math.atan2(a.x - b.x, a.z - b.z)
    const x = a.x + (b.x - a.x) * t + lane * Math.cos(angle)
    const z = a.z + (b.z - a.z) * t - lane * Math.sin(angle)
    return {
      x,
      z,
      angle,
      color,
      altitude: race.altitude,
      deck: race.deck,
      along,
      finished: time >= race.pace[i],
    }
  })
  const position = 1 + ghosts.filter((g) => g.finished || g.along > progress).length
  const personal = race.replay && replayCar(race.replay, time)
  if (personal) ghosts.push({ ...personal, altitude: race.altitude })
  return { ghosts, position }
}

export function ghostCars(scene, body) {
  const models = [...rivals, { color: personalColor }].map(({ color }) => {
    const car = body.clone()
    car.material = new T.MeshBasicMaterial({
      color,
      transparent: color === personalColor,
      opacity: color === personalColor ? 0.32 : 1,
      depthWrite: color !== personalColor,
    })
    const stripe = new T.Mesh(new T.BoxGeometry(0.27, 0.05, 2.4), new T.MeshBasicMaterial({ color }))
    stripe.position.y = 1.65
    car.add(stripe)
    car.visible = false
    scene.add(car)
    return car
  })
  return (ghosts, player, vehicle) =>
    models.forEach((car, i) => {
      const g = ghosts?.[i]
      car.visible = !!g && !g.finished && Math.hypot(player.x - g.x, player.z - g.z) < 70
      if (!car.visible) return
      // Reuse the selected hull and its deployed lift pods for all three ghosts.
      const hull = vehicle?.g.children[0].geometry ?? body.geometry
      if (car.geometry !== hull) {
        car.geometry = hull
        while (car.children.length > 1) car.remove(car.children.at(-1))
        for (const { mesh } of vehicle?.pods ?? []) {
          const pod = mesh.clone()
          pod.material = car.material
          car.add(pod)
        }
      }
      const y = level(g)
      const pitch =
        level({ ...g, z: g.z - Math.cos(g.angle) * 0.5 }) - level({ ...g, z: g.z + Math.cos(g.angle) * 0.5 })
      car.position.set(g.x, y + 0.09, g.z)
      car.rotation.set(Math.atan(pitch), g.angle, 0, 'YXZ')
    })
}

export function racePreview(canvas, race) {
  const ctx=canvas.getContext('2d')
  const points=race.path
  const x=points.map(p=>p.x), z=points.map(p=>p.z)
  const left=Math.min(...x), top=Math.min(...z)
  const width=Math.max(...x)-left, height=Math.max(...z)-top
  const scale=Math.min((canvas.width-16)/Math.max(1,width),(canvas.height-16)/Math.max(1,height))
  const at=p=>[Math.round(canvas.width/2+(p.x-left-width/2)*scale),Math.round(canvas.height/2+(p.z-top-height/2)*scale)]
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.beginPath()
  ctx.moveTo(...at(points[0]))
  for(const p of points.slice(1))ctx.lineTo(...at(p))
  ctx.strokeStyle='#e4be7e'
  ctx.lineWidth=2
  ctx.stroke()
  for(const gate of race.course){
    const [x,y]=at(gate)
    ctx.fillStyle=gate===race.course[0]?'#a2dac5':'#e5eee7'
    ctx.fillRect(x-2,y-2,4,4)
  }
}

export function raceMap(canvas, atlas, race, player, yaw, ghosts) {
  const ctx = canvas.getContext('2d')
  const radius = canvas.width / 2
  const scale = radius / (race.deck === undefined ? 112 : 80)
  ctx.save()
  ctx.translate(radius, radius)
  ctx.rotate(yaw)
  ctx.scale(scale, scale)
  ctx.translate(-player.x, -player.z)
  ctx.fillStyle = '#050b22'
  ctx.fillRect(player.x - 180, player.z - 180, 360, 360)
  ctx.globalAlpha = 0.46
  ctx.drawImage(atlas, -limit, -limit, limit * 2, limit * 2)
  ctx.globalAlpha = 1
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.beginPath()
  for (const p of race.path) ctx.lineTo(p.x, p.z)
  ctx.lineWidth = 9
  ctx.strokeStyle = '#070922'
  ctx.stroke()
  ctx.lineWidth = 5
  ctx.strokeStyle = '#657699'
  ctx.stroke()
  ctx.beginPath()
  for (const p of race.path) if (p.length >= race.course[race.index - 1].along) ctx.lineTo(p.x, p.z)
  ctx.strokeStyle = '#ffcb47'
  ctx.stroke()

  function dot(point, color, size) {
    ctx.beginPath()
    ctx.arc(point.x, point.z, size / scale, 0, Math.PI * 2)
    ctx.lineWidth = 4 / scale
    ctx.strokeStyle = '#070922'
    ctx.stroke()
    ctx.fillStyle = color
    ctx.fill()
  }
  for (const gate of race.course.slice(race.index + 1)) dot(gate, '#fff', 6)
  const dx = race.target.x - player.x,
    dz = race.target.z - player.z
  const edge = Math.min(1, (radius - 24) / (Math.hypot(dx, dz) * scale))
  const next = { x: player.x + dx * edge, z: player.z + dz * edge }
  ctx.setLineDash([2, 4])
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.moveTo(player.x, player.z)
  ctx.lineTo(next.x, next.z)
  ctx.stroke()
  ctx.setLineDash([])
  dot(next, '#ffdc39', 17)
  dot(next, '#16122c', 7)
  // Offset rivals to either side and the personal marker behind the arrow.
  for (const [i, g] of ghosts.entries()) {
    if (g.finished) continue
    const gap = Math.hypot(g.x - player.x, g.z - player.z) * scale
    if (gap >= 32) dot(g, g.color, 10)
    else if (g.color === personalColor) {
      const offset = (32 - gap) / scale
      dot({ x: g.x + offset * Math.sin(g.angle), z: g.z + offset * Math.cos(g.angle) }, g.color, 8)
    } else {
      const offset = (Math.sign(rivals[i].lane) * (32 - gap)) / scale
      dot({ x: g.x + offset * Math.cos(g.angle), z: g.z - offset * Math.sin(g.angle) }, g.color, 10)
    }
  }
  ctx.translate(player.x, player.z)
  ctx.rotate(-(player.angle ?? player.g.rotation.y))
  ctx.scale(1 / scale, 1 / scale)
  ctx.beginPath()
  ctx.moveTo(0, -23)
  ctx.lineTo(16, 16)
  ctx.lineTo(0, 9)
  ctx.lineTo(-16, 16)
  ctx.closePath()
  ctx.strokeStyle = '#061229'
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.fillStyle = '#4bffff'
  ctx.fill()
  ctx.restore()
}

// A checkered road stripe at the start and finish, with luminous posts at each gate.
export function raceGate(scene) {
  const group = new T.Group()
  const block = new T.BoxGeometry()
  const paint = (color) => new T.MeshBasicMaterial({ color })
  const gold = paint('#ffe345'),
    ink = paint('#100f2b'),
    white = paint('#efffff')
  for (const side of [-1, 1]) {
    const post = new T.Mesh(block, gold)
    post.scale.set(0.24, 3.8, 0.24)
    post.position.set(side * 4.9, 1.8, 0)
    group.add(post)
  }
  const stripe = new T.Group()
  for (let x = 0; x < 16; x++)
    for (let z = 0; z < 2; z++) {
      const tile = new T.Mesh(block, (x + z) % 2 ? ink : white)
      tile.scale.set(0.6, 0.05, 0.6)
      tile.position.set((x - 7.5) * 0.6, 0.12, (z - 0.5) * 0.6)
      stripe.add(tile)
    }
  let wings
  function flightMarkers() {
    const wings = new T.Group()
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const chevron = new T.Mesh(block, i === 3 ? white : gold)
        chevron.scale.set(0.84, 0.24, 0.24)
        chevron.position.set(side * (4.6 - i * 0.84), 3.8 + i * 0.24, 0)
        wings.add(chevron)
      }
    }
    group.add(wings)
    return wings
  }
  group.add(stripe)
  group.visible = false
  scene.add(group)
  return (race, p) => {
    group.visible = !!race && Math.hypot(p.x - race.target.x, p.z - race.target.z) < 70
    if (!group.visible) return
    const { index, course, target } = race
    const a = course[Math.max(index - 1, 0)],
      b = course[Math.min(index + 1, course.length - 1)]
    if (race.airborne) wings ??= flightMarkers()
    if (wings) wings.visible = !!race.airborne
    stripe.visible = index === 0 || index === course.length - 1
    group.position.set(target.x, level(target) + 0.08, target.z)
    group.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
  }
}

// Call the bend at the next gate in the car's frame of reference, independently
// of camera rotation. A missed gate takes priority over the following bend.
export function paceNote(race, car) {
  const gate = race.target
  const dx = gate.x - car.x,
    dz = gate.z - car.z
  const distance = Math.hypot(dx, dz)
  const front = -Math.sin(car.angle) * dx - Math.cos(car.angle) * dz
  if (front < -0.25 * distance && distance > 6) {
    return { arrow: '↶', text: 'Turn back', warning: true }
  }
  const next = race.course[race.index + 1]
  if (!next) return { arrow: '⚑', text: 'Finish line' }
  const prev = race.course[race.index - 1]
  const x = gate.x - prev.x,
    z = gate.z - prev.z
  const u = next.x - gate.x,
    v = next.z - gate.z
  const angle = Math.atan2(x * v - z * u, x * u + z * v)
  if (Math.abs(angle) < 0.2) return { arrow: '↑', text: 'Straight' }
  const warning = distance < Math.max(14, car.speed * 1.35) && car.speed > 16 && Math.abs(angle) > 0.42
  return { arrow: angle > 0 ? '↱' : '↰', text: warning ? 'Brake' : Math.round(distance) + ' m', warning }
}

// A fixed meeting point for each event. Outer Loop still allows rolling
// registration anywhere on the ring from the in-car race menu.
export function raceStarts(events, ring) {
  return events.map((event) => {
    const z = event.deck === 0 ? 25 : 189
    const start = event.road?.[32] ?? (event.deck === undefined ? ring[0] : { x: deckX(event.deck, z), z })
    return { x: start.x, z: start.z, name: event.type, event }
  })
}
export function flyingFlags(scene, starts) {
  const shape = new T.BoxGeometry()
  const colors = [0x071429, 0xffffff, 0xffd953].map((color) => new T.MeshBasicMaterial({ color }))
  const flag = new T.Group()
  function block(x, y, w, h, ink) {
    const mesh = new T.Mesh(shape, colors[ink])
    mesh.position.set(x, y, 0)
    mesh.scale.set(w, h, 0.09)
    flag.add(mesh)
  }
  block(-0.9, 0, 0.12, 2, 2)
  block(0, 1, 1.96, 0.1, 2)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) block((i - 2) * 0.36, 0.77 - j * 0.36, 0.36, 0.36, (i + j) % 2)
  const flags = starts.map(() => flag.clone())
  scene.add(...flags)
  return (player, camera, time, show) => {
    flags.forEach((g, i) => {
      const { x, z } = starts[i]
      g.visible = show && Math.hypot(player.x - x, player.z - z) < 52
      if (!g.visible) return
      g.position.set(x, 3.8 + 0.15 * Math.sin(time * 3), z)
      g.quaternion.copy(camera.quaternion)
    })
  }
}
export function mapFlags(ctx, starts, scale, full, yaw) {
  for (const { x, z } of starts) {
    ctx.save()
    ctx.translate(x, z)
    if (!full) ctx.rotate(-yaw)
    const unit = (full ? 5 : 3) / scale
    ctx.scale(unit, unit)
    ctx.fillStyle = '#ffdb59'
    ctx.fillRect(-2, -4, 1, 5)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        ctx.fillStyle = (i + j) % 2 ? 'white' : '#05132a'
        ctx.fillRect(i - 1, j - 4, 1, 1)
      }
    ctx.restore()
  }
}
