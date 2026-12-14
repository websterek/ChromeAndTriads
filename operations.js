import { conversation } from './story.js'
import { bend, clear, level } from './layout.js'
import { robot, dist, stride, den, vaultDoor, scene } from './world.js'
import * as T from 'three'

const mark = (x, z, name, altitude = 0) => ({ x, z, name, altitude })
export const briefs = [
  [
    'Second Hand',
    'A runner is auctioning memories stolen from the Night Crew. Follow him until your receiver copies the address. Keep 7–30 m away. A borrowed courier shell can walk right beside him.',
  ],
  [
    'Low Water',
    'The address leads to a drowned station. Use Y → Flight parking for a free aircraft or take your own over the canal and catch five drifting memory banks. Press V to deploy the lift fans, then fly west through the gold rings.',
  ],
  [
    'The Quiet Vault',
    'Mika found the collector. Get inside the cold store using a stolen badge, reroute the power, or force the doors. Lose the patrol and bring the archive back to the crew.',
  ],
]
const transmissions = [
  [
    ['VALE', 'Got the address. It’s a station under the canal. They shut that line years ago.'],
    ['MIKA', 'Play the sample again. Someone just called me June’s better half.'],
    ['VALE', 'June. That gives us a name. Let’s see what’s left of that station.'],
  ],
  [
    ['PIP', 'That voice counting them in. That’s my dad. He played piano at the wedding.'],
    ['MIKA', 'Pip, I found June’s address. I could throw a spoon from my window and hit her door.'],
    ['PIP', 'There’s a stamp on every bank. Cold store, Bay 09. That’s where they keep the originals.'],
  ],
]
export function operations(data, { menu, tip, crime, earn, save, tone, finish, finale, say }) {
  const runner = robot(bend(-18) + 7.9, -18, 'Courier')
  runner.g.rotation.y = 0
  const arrow = new T.Mesh(new T.OctahedronGeometry(0.34), new T.MeshBasicMaterial({ color: 0xffe569 }))
  scene.add(arrow)
  const banks = [60, 32, 5, -29, -60].map((x, i) =>
    mark(x, 100 + 2 * Math.sin(x * 0.044), 'Air pickup ' + (i + 1) + ' / 5', 4.2),
  )
  const vault = mark(vaultDoor.x, vaultDoor.z, 'Open the vault on foot')
  const terminal = mark(den.x, den.z, 'Return the archive to the crew')
  const next = () => data.crew.length
  function start() {
    const id = next()
    if (!briefs[id]) return null
    const [type] = briefs[id]
    const target = id === 0 ? mark(runner.x, runner.z, 'Find the runner') : id === 1 ? banks[0] : vault
    return {
      type,
      target,
      op: id,
      phase: 0,
      progress: 0,
      direction: -1,
      limit: 210,
      reward: [500, 850, 1400][id],
    }
  }
  function complete(job, outcome) {
    data.crew.push(outcome)
    data.rep += outcome === 'sold' ? 1 : 2
    finish()
    if (job.op < 2) {
      menu(
        'Night Crew  /  ' + job.type,
        conversation(transmissions[job.op]) +
          '₡' +
          job.reward +
          ' credited. Press Tab for the next contract, ' +
          briefs[next()][0] +
          '.',
        [], 'brief',
      )
    } else {
      save()
      const sold = outcome === 'sold'
      const ending = sold
        ? [
            ['MIKA', 'June came over at opening time. Asked if I wanted to get coffee.'],
            ['VALE', 'What did you tell her?'],
            ['MIKA', 'Yes. We’ll have to start somewhere. Keep your money, Vale.'],
          ]
        : [
            ['MIKA', 'June woke me up at sunrise banging on the shutters. Know what she said?'],
            ['VALE', 'Good morning?'],
            ['MIKA', '“You still owe me a honeymoon.” We’re taking the first train out.'],
            ['PIP', 'I found the rest of Dad’s joke. It was terrible. I’ve played it six times.'],
          ]
      menu(
        'Night Crew  /  ' + (sold ? 'Private collection' : 'The morning after'),
        conversation(ending) +
          (sold
            ? 'The buyer cleared the debt. You earn 25% more on paid jobs.'
            : 'Sixty thousand dreams went home. Pip now repairs the Talon for free at the garage.'),
        [], 'brief',
      )
    }
  }
  function breach(job, method) {
    job.method = method
    job.phase = 1
    if (method === 'alarm') crime(60)
    job.target = terminal
    job.limit = 180
    say(
      job,
      ['JUNE', 'Mika gave me your frequency. She’s gone very quiet.'],
      ['VALE', 'We have the archive. We’re heading back to the garage.'],
      ['JUNE', 'Tell her I still know how she takes her coffee. I wish I knew why.'],
    )
    tip(
      method === 'alarm'
        ? 'Alarm tripped • Lose the patrol before returning'
        : 'Archive recovered • Return to Night Crew',
    )
  }
  const toggles = [11, 23, 38, 89, 186, 308, 200, 464, 416]
  function repairBoard(pattern, done) {
    // Scramble from the solved state so every service panel can be reset.
    const bits = toggles.reduce((grid, mask, i) => pattern & (1 << i) ? grid ^ mask : grid, 0)
    switchboard(null, bits, done)
  }
  function switchboard(job, bits = 0b101010101, onSuccess = () => breach(job, 'power')) {
    // Each illuminated switch toggles its horizontal and vertical neighbours.
    if (!bits) return onSuccess()
    menu(
      'Power bypass',
      'Turn every light off. Each switch also flips its immediate neighbours. The grid resets if you leave.',
      toggles.map((mask, i) => [
        (bits & (1 << i) ? '◆ ' : '◇ ') + (i + 1),
        () => switchboard(job, bits ^ mask, onSuccess),
      ]),
      'switchboard',
    )
  }
  function interaction(job, run, { ride, host, disguised, heat }) {
    if (job.op !== 2 || dist(ride || host, job.target) > 4) return ''
    if (ride) return 'Exit the vehicle with F'
    if (job.phase === 0) {
      if (run) {
        const choices = [
          ['Reroute power', () => switchboard(job)],
          ['Force the doors  •  +4 stars', () => breach(job, 'alarm')],
        ]
        if (data.skills.includes('Ghost key'))
          choices.unshift(['Clone maintenance key', () => breach(job, 'ghost')])
        if (disguised) choices.unshift(['Use stolen badge', () => breach(job, 'badge')])
        if (host.role === 'Engineer')
          choices.unshift(['Bridge with engineer shell', () => breach(job, 'engineer')])
        menu(
          'Cold store  /  Bay 09',
          'The lock carries a fresh coat of precinct blue. An engineer can open the maintenance panel. A valid badge opens the front door.',
          choices,
          'utility',
        )
      }
      return 'Access the cold store'
    }
    if (heat > 0 && !disguised) {
      if (run) tip('Shake the patrol or borrow a badge')
      return 'Police still on your trail'
    }
    if (run)
      finale([
        ['Return the dreams  •  Free garage repairs', () => complete(job, 'returned')],
        [
          'Sell the archive  •  ₡900 extra',
          () => {
            earn(900)
            complete(job, 'sold')
          },
        ],
      ])
    return 'Decide who owns the archive'
  }
  function tick(dt, job, { p, ride, host, inside }) {
    arrow.visible = job?.op === 0 && host !== runner && !inside
    if (job?.op === 0) {
      if (host === runner) {
        complete(job, 'linked')
        return
      }
      if (!runner.fall) {
        const z = runner.z + job.direction * 3.2 * dt,
          x = bend(z) + 7.9
        if (z < -86 || z > -18 || !clear(x, z, 0.35)) job.direction *= -1
        else {
          runner.g.rotation.y = Math.atan2(runner.x - x, runner.z - z)
          runner.x = x
          runner.z = z
          runner.g.position.set(x, 0, z)
          stride(runner, 3.2, dt)
        }
      }
      arrow.position.set(runner.x, 3.2 + 0.22 * Math.sin(job.limit * 4), runner.z)
      arrow.rotation.y += dt * 2
      const d = dist(runner, p)
      if (d < 30 && !job.phase) {
        job.phase = 1
        say(
          job,
          ['RUNNER', 'Lot forty. Two gold rings, one reception, rain all afternoon.'],
          ['MIKA', 'I kept a gold ring in the till for years. Thought it was a tip.'],
        )
      }
      const exposed = d < 7 && host.role !== 'Courier'
      if (job.phase) {
        if (d < 30 && !exposed) job.progress += dt
        else if (exposed) job.progress = Math.max(0, job.progress - dt * 1.6)
      }
      Object.assign(job.target, {
        x: runner.x,
        z: runner.z,
        name: exposed
          ? 'Too close • back off'
          : d >= 30
            ? 'Catch up to the runner'
            : 'Copying ' + Math.floor((job.progress * 100) / 12) + '%',
      })
      if (job.progress >= 12) complete(job, 'shadow')
    } else if (job?.op === 1) {
      const rings=job.rings??banks
      if (ride?.canFly && level(ride) > 3.8 && ride.flying && dist(p, job.target) < 5.4) {
        tone(480 + job.phase * 90)
        if (++job.phase === rings.length) {
          if (!job.air) complete(job, 'salvaged')
        }
        else {
          job.target = rings[job.phase]
          if (job.phase === 1) {
            if(!job.air)job.limit = 35
            if (!job.air) say(job, ['JUNE', 'Mika, if you step on my foot again, I’m leading.'])
          }
        }
      }
    } else if (job?.op === 2 && job.phase === 1) {
      job.target.name = 'Return to the crew'
    }
  }
  function flight(slalom) {
    const rings=slalom?[100,109,96,109,96,109,100].map((z,i)=>
      mark(60-29*i,z,'Air pickup '+(i+1)+' / 7',4.2)):banks
    return {air:true,op:1,type:briefs[1][0],route:slalom?'Tidal slalom':briefs[1][0],rings,phase:0,target:rings[0],limit:slalom?22:35,reward:0}
  }
  return { flight, start, interaction, tick, runner, switchboard, repairBoard }
}
