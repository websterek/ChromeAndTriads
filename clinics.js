import * as T from 'three'
import { bots, cars, dist, props, scene, voxels } from './world.js'
import { level } from './layout.js'
import { lineOpen } from './navigation.js'
import { outageAt } from './life.js'

// A drum can power one nearby service without restoring the entire district.
export const portablePower = (p) => props.some((o) => o.round && level(o)<.4 && !o.tumble.lift && dist(o, p) < 2.4 && lineOpen(o, p, 0.1))
const gold = 0xffc248,
  mint = 0x54ffcd,
  dark = 0x354361,
  red = 0xff5979
const plans = [
  [
    'Foundry',
    20,
    27.5,
    [
      [16, 29.5],
      [24, 23.7],
    ],
  ],
  [
    'East Cut',
    46,
    -18.8,
    [
      [45, -14.8],
      [43, -22.8],
    ],
  ],
  [
    'Canal',
    84.4,
    60.7,
    [
      [78.4, 61.7],
      [90.4, 62.7],
      [85.4, 56.7],
    ],
  ],
  [
    'Juno',
    103.2,
    -45.1,
    [
      [97.2, -46.1],
      [107.2, -41.1],
      [108.2, -49.1],
    ],
  ],
]

function hardware() {
  const shell = voxels(0.12, (f) => {
    f(-7, 0, -5, 14, 2, 10, '#23294c')
    f(-6, 2, -4, 12, 16, 8, '#465582')
    f(-7, 18, -5, 14, 2, 10, '#cbe9ff')
    f(-5, 3, 4, 10, 14, 1, '#0e1331')
    f(-4, 5, 5, 8, 2, 1, '#9baccb')
    for (const x of [-7, 6]) f(x, 2, -4, 1, 16, 8, '#183356')
    for (let i = 0; i < 4; i++) f(-4, 20, -4 + i * 2, 8, 1, 1, '#293659')
  })
  const cross = voxels(0.12, (f) => {
    for (const z of [-5, 5]) {
      f(-1, 9, z, 2, 7, 1, '#ffffff')
      f(-3, 11, z, 6, 2, 1, '#ffffff')
    }
    f(-1, 21, -4, 2, 1, 8, '#ffffff')
    f(-4, 21, -1, 8, 1, 2, '#ffffff')
  })
  const pad = voxels(0.12, (f) => {
    f(-11, 0, -11, 22, 1, 22, '#1d2241')
    f(-9, 0, -9, 18, 1, 18, '#394867')
    for (const s of [-11, 9]) {
      f(s, 0, -11, 2, 1, 22, '#ffffff')
      f(-11, 0, s, 22, 1, 2, '#ffffff')
    }
    for (let i = -1; i <= 1; i++) f(i * 4 - 1, 0, -4, 2, 1, 8, '#ffffff')
  })
  return plans.map(([name, x, z, points]) => {
    const g = new T.Group()
    scene.add(g)
    g.position.set(x, 0, z)
    const lamp = cross.clone()
    lamp.material = cross.material.clone()
    g.add(shell.clone(), lamp)
    const pads = points.map(([px, pz]) => {
      const plate = pad.clone()
      plate.material = pad.material.clone()
      plate.position.set(px - x, 0.04, pz - z)
      g.add(plate)
      const cable = new T.Mesh(
        new T.BoxGeometry(0.12, 0.04, Math.hypot(px - x, pz - z)),
        new T.MeshBasicMaterial(),
      )
      cable.position.set((px - x) / 2, 0.06, (pz - z) / 2)
      cable.rotation.y = Math.atan2(px - x, pz - z)
      g.add(cable)
      return { x: px, z: pz, plate, cable }
    })
    return { name, x, z, g, lamp, pads, charge: 0 }
  })
}

// Test the oriented vehicle footprint, so a bumper can hold a plate too.
function touches(o, pad) {
  if (Math.abs(o.x - pad.x) > 4 || Math.abs(o.z - pad.z) > 4 || level(o) > 0.4) return false
  if (!o.type) return !o.tumble?.lift && dist(o, pad) < 1.48
  const dx = pad.x - o.x,
    dz = pad.z - o.z,
    c = Math.cos(o.angle),
    s = Math.sin(o.angle)
  return Math.abs(dx * c - dz * s) < 1.95 && Math.abs(dx * s + dz * c) < 3.15
}

export function streetClinics(data, life, { menu, tip, save, tone, track, heal }) {
  const sites = hardware()
  const result = (s) => data.clinics[s.name]
  const powered = (s) => !outageAt(s) || s.backup || portablePower(s)
  const nearest = (p) => sites.reduce((best, s) => (dist(p, s) < dist(p, best) ? s : best))
  function state(s) {
    if (result(s) === 'sold') return 'Stripped'
    if (!powered(s)) return 'Offline • Bring a blue drum'
    if (result(s) === 'open') return 'Open • Free repairs'
    if (result(s) === 'ready') return 'Core ready • E at the cross'
    return (
      'Plates ' +
      s.pads.filter((p) => p.down).length +
      '/' +
      s.pads.length +
      ' • ' +
      Math.floor((s.charge * 100) / 3) +
      '%'
    )
  }
  function guide() {
    menu(
      'Street clinics',
      'Hold all linked plates for three seconds. Weight counts, whoever put it there. A blue drum supplies backup power during blackouts. Use E at the cross once the core is ready.',
      sites.map((s) => [s.name, () => track(s), ['home', state(s), '↗']]),
      'clinics',
    )
  }
  function decide(s, choice) {
    if (result(s) !== 'ready' || !powered(s)) return
    data.clinics[s.name] = choice
    if (choice === 'open') {
      data.rep += 2
      tip('Clinic open • Free repairs • +2 REP')
    } else {
      data.cash += 650
      tip('Core sold • ₡650 • Clinic permanently closed')
    }
    save()
    tone(740)
  }
  function action(o, run) {
    const s = nearest(o)
    if (dist(o, s) > 2 || level(o) > 0.4) return ''
    if (run) {
      const options = []
      const ready = result(s) === 'ready' && powered(s)
      if (ready)
        options.push(
          ['Reopen clinic • +2 REP', () => decide(s, 'open')],
          ['Sell core • ₡650', () => decide(s, 'sold')],
        )
      options.push(['Street clinics', guide])
      const body = ready
        ? 'Permanent choice. Reopen for free hull repairs and automatic aid for nearby crash victims. Selling the core closes this clinic forever.'
        : result(s) === 'sold'
          ? 'The core was sold. This clinic cannot reopen.'
          : result(s) === 'open'
            ? 'Stand within 5 m for hull repair. Crash victims within 16 m get emergency aid while powered.'
            : 'Keep all plates pressed for three seconds. Hold U near cargo to tow it. Residents can help if you ask. A grounded vehicle or a spare shell also has weight.'
      menu(s.name + '  /  ' + state(s), body, options, 'clinics')
    }
    return 'Street clinic • ' + state(s)
  }
  function release(pad) {
    const o = pad.helper
    if (!o) return
    if (o.destination === pad) o.route = null
    o.volunteer = null
    o.pause = 0
    pad.helper = null
  }
  function chatter(o) {
    if (!o.ambient || o.call || o.aid || o.fall || !o.step) return
    const s = nearest(o)
    if (dist(o, s) > 14) return
    if (o.volunteer) return 'I can hold it for a little while.'
    if (result(s) === 'sold') return 'Someone sold our clinic core. The next repair shop is a long walk.'
    if (!powered(s)) return 'The lights went out. A blue drum could keep the clinic running.'
    if (result(s) === 'open') return 'The clinic fixes crash damage for free now.'
    if (result(s) === 'ready') return 'The core is charged. Are you going to put it back?'
    return 'You take one plate. I can stand on another.'
  }
  function help(o, p, t) {
    if (!o.ambient || o.motorist || o.call || o.aid || o.fall || o.volunteer || !o.step) return []
    const s = nearest(p)
    if (dist(p, s) > 26 || result(s)) return []
    const pad = s.pads.find((q) => !q.down && !q.helper)
    if (!pad) return []
    return [
      [
        'Ask for help • ' + s.name,
        () => {
          if (!life.assign(o, pad)) return tip('No clear path to the plate')
          pad.helper = o
          pad.until = t + 40
          o.volunteer = pad
          o.talk = o.pause = 0
          life.say(o, 'I can hold it for a little while.', 3, true)
        },
      ],
    ]
  }
  function tick(dt, t, host, ride, jump, rider, inside) {
    for (const s of sites) {
      if (result(s) === 'sold') continue
      let backup = false,
        all = true
      for (const pad of s.pads) {
        const helper = pad.helper
        if (
          helper &&
          (helper === host ||
            helper === rider ||
            !helper.g ||
            helper.fall ||
            helper.aid ||
            helper.fear > t ||
            t >= pad.until ||
            result(s) ||
            helper.destination !== pad ||
            !helper.route)
        )
          release(pad)
        const drum = props.some((o) => o.round && touches(o, pad))
        backup ||= drum
        pad.down =
          drum ||
          props.some((o) => !o.round && touches(o, pad)) ||
          cars.some((o) => touches(o, pad)) ||
          bots.some(
            (o) =>
              o.g &&
              !o.inDoor &&
              !o.cargo &&
              (!o.cop || o.active) &&
              !(o === host && (ride || inside || jump > 0.4)) &&
              o !== rider &&
              touches(o, pad),
          )
        all &&= pad.down
      }
      s.backup = backup
      const power = powered(s)
      if (!result(s)) {
        s.charge = all && power ? Math.min(3, s.charge + dt) : 0
        if (s.charge >= 3) {
          data.clinics[s.name] = 'ready'
          for (const pad of s.pads) release(pad)
          save()
          tone(930)
          tip(s.name + ' • Core ready • E at the cross')
        }
      }
      if (result(s) === 'open' && power) {
        if (!inside && !ride && level(host) < 1 && dist(host, s) < 5) heal(dt * 8)
        for (const victim of life.casualties) {
          if (victim.fall || dist(victim, s) > 16) continue
          victim.aid.clinic = (victim.aid.clinic || 0) + dt
          if (victim.aid.clinic >= 4) {
            life.recover(victim)
            life.say(victim, 'Clinic link restored. I can move again!', 3, true)
          }
        }
      }
    }
  }
  function draw(p, t, hidden) {
    for (const s of sites) {
      s.g.visible = !hidden && dist(p, s) < 55
      if (!s.g.visible) continue
      const color = result(s) === 'sold' ? dark : !powered(s) ? red : result(s) ? mint : gold
      s.lamp.material.color.setHex(color)
      for (const pad of s.pads) {
        const on = result(s) !== 'sold' && (pad.down || result(s) === 'ready')
        pad.plate.position.y = pad.down ? -0.04 : 0.04
        pad.plate.material.color.setHex(on ? mint : color)
        pad.cable.material.color
          .setHex(on ? mint : color)
          .multiplyScalar(on ? 1 : 0.6 + 0.3 * Math.sin(t * 4))
      }
    }
  }
  function status(p) {
    const s = nearest(p)
    return result(s) !== 'sold' && level(p) < 1 && dist(p, s) < 10 ? s.name + ' • ' + state(s) : ''
  }
  return { sites, guide, action, tick, draw, help, chatter, status }
}
