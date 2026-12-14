import * as T from 'three'
import { scene, dist } from './world.js'
import { level } from './layout.js'

export const sites = [
  {
    x: -12,
    z: 8,
    name: 'The missing beat',
    icon: ['0000110', '0000100', '0000100', '0011100', '0111100', '0111000'],
  },
  {
    x: 92,
    z: -48,
    name: 'Run the wire',
    icon: ['0001100', '0011000', '0111110', '0001100', '0011000', '0010000'],
  },
  {
    x: -148,
    z: 72,
    name: 'Emergency reserve',
    icon: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'],
  },
  {
    x: 18,
    z: 8,
    name: 'Dawn chorus',
    icon: ['0001000', '0101010', '1101011', '1111111', '0111110', '0000000'],
  },
]
export const pads = [103, 116, 129].map((x, i) => ({
  x,
  z: -48,
  name: 'Cross light ' + (i + 1) + ' / 3 on foot',
}))
const pink = 0xff4a99,
  mint = 0x44fff4
function build(site) {
  const root = new T.Group()
  root.position.set(site.x, 0, site.z)
  root.userData.focusHeight = 1.9
  root.rotation.y = Math.PI
  const icon = new T.Group()
  const color = new T.MeshBasicMaterial({ color: pink })
  const dark = new T.MeshBasicMaterial({ color: 0x233555 })
  const cube = new T.BoxGeometry()
  function block(parent, x, y, z, w, h, d, m) {
    const cell = new T.Mesh(cube, m)
    cell.scale.set(w, h, d)
    cell.position.set(x, y, z)
    parent.add(cell)
  }
  block(root, 0, 0.19, 0, 1.9, 0.38, 1.3, dark)
  block(root, 0, 0.46, 0, 1.63, 0.18, 1.12, color)
  for (const side of [-1, 1]) {
    block(root, side * 0.73, 0.84, 0, 0.25, 0.73, 0.92, dark)
    block(root, side * 0.73, 1.23, 0, 0.24, 0.1, 0.84, color)
  }
  site.icon.forEach((row, i) =>
    [...row].forEach((v, j) => {
      if (v === '1') block(icon, (j - 3) * 0.255, (5 - i) * 0.255, 0, 0.25, 0.25, 0.25, color)
    }),
  )
  icon.rotation.x = -0.8
  root.add(icon)
  const ring = new T.Mesh(new T.RingGeometry(1.84, 1.96, 32), color)
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.12
  root.add(ring)
  scene.add(root)
  return { root, icon, color, ring }
}
export function airwaves(data, { menu, tip, earn, crime, music, track, start, finish, refrain }) {
  const units = sites.map(build)
  const lights = pads.map((p) => {
    const ring = new T.Mesh(new T.RingGeometry(1.58, 2, 12), new T.MeshBasicMaterial({ color: pink }))
    ring.position.set(p.x, 0.17, p.z)
    ring.rotation.x = -Math.PI / 2
    ring.visible = false
    scene.add(ring)
    return ring
  })
  // One instanced draw for the equalizer and the shower of pixel confetti.
  const stage = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 112)
  stage.visible = false
  stage.frustumCulled = false
  scene.add(stage)
  const matrix = new T.Matrix4()
  for (let i = 0; i < 112; i++) stage.setColorAt(i, new T.Color([mint, pink, 0xffdb56, 0xa478ff][i % 4]))
  let concert = 0,
    lastBeat = -1
  const performing = () => concert > 0
  function show(t) {
    stage.visible = performing()
    if (!stage.visible) return
    for (let i = 0; i < 112; i++) {
      if (i < 16) {
        const height = 0.3 + 2.25 * Math.abs(Math.sin(t * 7 + i * 0.49) * Math.cos(i * 0.32 + t * 4))
        matrix.makeScale(0.46, height, 0.38).setPosition(13.875 + i * 0.55, height * 0.5, 6.6)
      } else {
        const phi = i * 2.39996,
          age = (i * 0.417 + t * 0.62) % 1
        matrix.makeRotationY(t * 4 + i).scale(size)
        matrix.setPosition(
          18 + Math.cos(phi) * age * 9,
          1 + age * (1 - age) * 21,
          8 + Math.sin(phi) * age * 9,
        )
      }
      stage.setMatrixAt(i, matrix)
    }
    stage.instanceMatrix.needsUpdate = true
  }
  const size = new T.Vector3(0.13, 0.21, 0.13)
  const done = (i) => !!data.air[i]
  const ready = (i) => i < 3 || data.air.slice(0, 3).filter(Boolean).length === 3
  function collect(i, outcome, line) {
    if (done(i)) return
    data.air[i] = outcome
    data.rep++
    if (i === 1) finish()
    else earn(i === 3 ? 750 : 250)
    music.play([1, 3, 2, 3])
    menu(
      sites[i].name,
      line +
        '<br><br>' +
        (i === 3
          ? 'Dawn chorus unlocked • Return here to play it again.'
          : data.air.filter(Boolean).length + ' / 3 voices recovered • Open Dead Air in the crew deck.'),
      [], 'brief',
    )
  }
  function play() {
    if (performing()) return
    concert = 16
    lastBeat = -1
    if (done(3)) return tip('Dawn chorus • Live in Foundry Circle')
    const mix =
      data.air[2] === 'Sold'
        ? 'The buyer cut the third voice. The crowd sings the missing part.'
        : 'The third voice comes in a beat late. Rill laughs and starts again.'
    collect(
      3,
      'Live',
      mix +
        '<br><br>' +
        (data.ending === 'Duet'
          ? 'Your sister takes the high notes.'
          : 'For sixteen seconds every cab in Kairo carries the same song.'),
    )
  }
  function interact(p, run, job, energy, drain) {
    if (level(p) > 0) return ''
    const i = sites.findIndex((s, k) => ready(k) && (!done(k) || k === 3) && dist(p, s) < 3)
    if (i < 0 || job || (i === 3 && performing())) return ''
    if (run) {
      if (i === 0) {
        refrain(() => collect(0,'Song','“I can hear my own refrain again.” A tiny credit rolls across the speaker. Words and music by Lumen.'))
      }
      if (i === 1)
        menu(
          'Zip  /  Run the wire',
          '“The beat is leaking out of the streetlights. Run east through three rings in seven seconds. Sprint with Shift. Courier legs help.”',
          [
            [
              'Run',
              () =>
                start({
                  wire: true,
                  type: 'Run the wire',
                  target: pads[0],
                  phase: 0,
                  limit: 7,
                  reward: 380,
                }),
            ],
          ],
          'talk', units[1].root,
        )
      if (i === 2) {
        const specialist = ['Medic', 'Engineer'].includes(p.role)
        menu(
          'Vox  /  Emergency reserve',
          '“I have just enough charge to say my name. Please don’t auction the rest of me.”<br><br>Medic and engineer shells can restore Vox for free.',
          [
            [
              specialist ? 'Repair with this shell' : 'Share 45 link energy',
              () => {
                if (!specialist && energy < 45) return tip('Recharge to 45 link energy and try again')
                if (!specialist) drain(45)
                collect(2, 'Saved', 'Vox sings a scale. Every light in the street blinks in time.')
              },
            ],
            [
              'Sell the voice • Extra ₡400 and two stars',
              () => {
                crime(30)
                earn(400)
                collect(
                  2,
                  'Sold',
                  'The buyer sends you a receipt. Vox tries to speak. A price flashes on the screen.',
                )
              },
            ],
          ],
          'talk', units[2].root,
        )
      }
      if (i === 3) play()
    }
    return sites[i].name
  }
  function update(dt, p, job, ride, inside, bots, host) {
    if (job?.wire && !ride && !inside && !level(p) && dist(p, job.target) < 2) {
      music.play([job.phase + 1])
      if (++job.phase === 3)
        collect(1, 'Beat', 'Zip catches the last pulse. Beneath the static you can hear a crowd clapping.')
      else job.target = pads[job.phase]
    }
    if (concert > 0) {
      if (inside || dist(p, sites[3]) > 36) {
        concert = 0
        return
      }
      const step = Math.floor((16 - concert) * 4)
      if (step !== lastBeat) {
        lastBeat = step
        const riff = data.air[2] === 'Sold' ? [1, 3, 2, 3, 1, 1, 1, 2] : [1, 3, 2, 3, 1, 2, 3, 2]
        music.play([riff[step % 8]])
      }
      concert = Math.max(0, concert - dt)
      for (const o of bots)
        if (o.g && o.step && o !== host && !o.fall && dist(o, sites[3]) < 15 && o !== job?.rider) {
          const beat = Math.abs(Math.sin(concert * Math.PI * 4))
          o.g.position.y = 0.32 * beat
          o.g.children[3].rotation.x = 2.2 + beat
        }
    }
  }
  function draw(p, t, job) {
    show(16 - concert)
    units.forEach(({ root, icon, color, ring }, i) => {
      root.visible = ready(i) && dist(sites[i], p) < 48
      if (!root.visible) return
      icon.position.y = 1.6 + 0.18 * Math.sin(t * 3 + i)
      icon.rotation.y = 0.36 + 0.35 * Math.sin(t * 2)
      color.color.set(done(i) ? mint : pink)
      ring.scale.setScalar(
        i === 3 && concert > 0 ? 1 + (((16 - concert) * 2) % 1) * 3 : 1 + 0.07 * Math.sin(t * 5),
      )
    })
    lights.forEach((m, i) => {
      m.visible = !!job?.wire && (job.route ? job.route.includes(i,job.phase) : i>=job.phase)
      m.material.color.set(pads[i]===job?.target ? mint : pink)
    })
  }
  function guide() {
    const hints = [
      'Play back a four-note melody',
      'Sprint through three rings in 7 seconds',
      'Decide what to do with the third voice',
      'Perform at Foundry Circle • ₡750',
    ]

    menu(
      'Dead Air  /  Pirate radio',
      'Three broken transmitters hold one song. Follow the pink holograms and press E on foot. Restored sites turn cyan.' +
        (ready(3) ? '<br><br>The stage in Foundry Circle is live.' : ''),
      sites.flatMap((s, i) =>
        ready(i)
          ? [
              [
                (done(i) ? '✓ ' + data.air[i] + ' • ' : '') + s.name,
                () => track(s),
                [
                  'radio',
                  done(i)
                    ? i === 3
                      ? 'Return for another performance'
                      : 'Recovered • Revisit the transmitter'
                    : hints[i],
                ],
              ],
            ]
          : [],
      ),
      'brief',
    )
  }
  return { interact, update, draw, guide, ready, done, performing }
}
