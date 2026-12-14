import { portrait } from './dialogue.js'
import {cupComplete} from './midnight.js'
import { dist } from './world.js'
import { level } from './layout.js'
import { outageAt } from './life.js'
import { briefs } from './operations.js'

const calls = [
  [
    'MIKA',
    'Ghost Signal',
    'I watched your sister go into the furnace. Now her voice is putting a price on us. Come to the ramen bar. I saved you the bowl with the chipped rim.',
    'E at the door, then walk up to the counter and press E again.',
  ],
  [
    'MIKA',
    'Borrowed Steel',
    'Rook, the red courier, agreed to lend you his eyes. He wants that bounty gone too. He’s outside the bar.',
    'Q to scan. Select ◆ and tap Space in each cyan window. His link is authorized.',
  ],
  [
    'CIRCUIT',
    'Dead Drop',
    'Bring Rook’s recording here. The message key is in his optical implant. And Vale? The sender used your family code.',
    'Stay in a Courier shell through the counter check. If you left it, the route leads back to the courier.',
  ],
  [
    'LUMEN',
    'Cold Storage',
    'They trained the archive on every second you took from us. My voice is in three service bots. Put it back together and the door will know me.',
    'Follow the Roller, Weaver and Kite signals or borrow a live Officer badge. A blackout at the precinct silences its alarm.',
  ],
  [
    'PIP',
    'One Last Verse',
    'The booth at Karaoke still has two microphones. I wired the second one to your sister’s reel. What you play there goes out to every shell in Kairo.',
    'Visit me by the garage before you play the reel if you want to keep a backup.',
  ],
]
const endings = {
  'Twin crowns': 'We kept the reel. The bosses pay us to keep quiet now. Check your contract rates.',
  'Free voices':
    'The old neighbourhood woke up singing. I left the second mic on until morning. The patrols are losing your trail faster.',
  Duet: 'Lumen here. Pip gave me the space above the glovebox. I can divert some of the damage to your shell now. You still owe me a ride.',
}
export function line(
  data,
  {
    menu,
    save,
    tone,
    tip,
    earn,
    crime,
    story,
    precinct,
    circuit,
    witness,
    life,
    track,
    neighborhood,cityNet,leads,
    briefing,
    timetable,
    contract,
    tree,
    has,
    order,
    context,
  },
) {
  const reader = { x: precinct.x - 5.5, z: precinct.z - 1, name: 'Read the impound ledger' }
  const grid = life.sites.reduce((a, b) => (dist(a, reader) < dist(b, reader) ? a : b))
  const pip = { x: witness.x, z: witness.z, name: 'Give Pip the original' }
  const buyer = { x: circuit.x, z: circuit.z, name: 'Sell outside Circuit' }
  const state = () => data.ledger || 'offer'
  const resolved = () => ['safe', 'sold', 'public'].includes(state())
  const active = () => data.followLedger && !resolved()
  const goal = () =>
    state() === 'copy' ? { pip, buyer, grid }[data.drop] || pip : data.findGrid ? grid : reader
  const result = () =>
    ({
      safe: 'Pip wiped the addresses. Sol can go home. The crew can now borrow civilian shells without a dispatch report.',
      sold: 'Circuit paid for the addresses. Sol has gone dark. Your buyer pays an extra 25% on deliveries.',
      public:
        'Every city receiver heard the precinct taking payments. Grid diversions now go unreported. Sol is moving everyone to new shells.',
    })[state()]
  const name = () =>
    state() === 'copy' ? 'Who gets the list?' : resolved() ? 'After the leak' : 'Eleven Seconds'
  const head = () =>
    calls[data.chapter] || [
      'PIP',
      data.ending,
      endings[data.ending],
      'The main story is complete. Crew contracts, side cases and street jobs remain available.',
    ]
  const key = () => [data.chapter, state(), data.crew.length, data.echo || '-', data.relay].join('/')
  let last = '',
    until = 0,
    notice = '',
    completed = data.crew.length
  function tick(time) {
    if (key() !== last) {
      const unread = data.readLine !== key()
      last = key()
      if (unread) {
        const subject =
          completed !== data.crew.length
            ? 'MIKA  /  ' + (briefs[data.crew.length]?.[0] || 'Vault closed')
            : resolved() && !data.readResolution
              ? 'SOL  /  After the leak'
              : state() === 'copy'
                ? 'SOL  /  Who gets the list?'
                : head().slice(0, 2).join('  /  ')
        completed = data.crew.length
        notice = subject
        until = time + 6
        tone(740)
        tone(1110)
      }
    }
    return (
      '[P]  ' + (data.readLine === key() ? 'NIGHTLINE' : time < until ? '●  ' + notice : '●  NEW MESSAGES')
    )
  }
  function screen(title, body, options, back = null) {
    menu(title, body, options, 'phone', null, back)
  }
  function thread(who, title, body, hint, options) {
    screen(
      title,
      '<b>' + portrait(who) +
        who +
        '　 /　 ENCRYPTED</b><span>' +
        body +
        '</span><small>' +
        hint +
        '</small>',
      [...options, ['‹  Inbox', open]],
    )
  }
  function storyThread() {
    const [who, title, body, hint] = head()
    const before = calls
      .slice(0, data.chapter)
      .map(([sender, title, text]) => '<br><br><b>' + sender + '　•　' + title + '</b><br>' + text)
      .join('')
    thread(
      who,
      title,
      body,
      (data.chapter === 4 && data.echo
        ? data.echo === 'saved'
          ? 'Pip has the backup. Call him at the booth.'
          : 'The backup was sold. Only the reel remains.'
        : hint) + (before ? '<details><summary>Earlier messages</summary>' + before + '</details>' : ''),
      story[data.chapter]
        ? [
            [
              'Track story',
              () => {
                data.followLedger = false
                data.trace = false
                save()
                track(null)
              },
            ],
          ]
        : [],
    )
  }
  function route(drop, findGrid = false) {
    if (context().job) return tip('Finish the timed job or cancel it in Tab before switching')
    data.ledger = state() === 'offer' ? 'accepted' : state()
    data.followLedger = true
    data.findGrid = findGrid
    data.drop = drop
    save()
    track(null)
    tip(goal().name)
  }
  function sol() {
    if (resolved()) {
      data.readResolution = true
      data.readLine = key()
      save()
      return thread('SOL', name(), result(), 'Closed • ' + data.entry, [])
    }
    if (state() === 'copy')
      return thread(
        'SOL',
        name(),
        'Lumen paid for the bounty with your eleven seconds. Circuit brokered the sale. My address is on the receipt. So are fourteen others.',
        'Pip can redact the names. Circuit buys the original. Broadcasting exposes the racket and every address on the list.',
        [
          ['Protect Sol  /  Pip  +₡450', () => route('pip'), ['home', 'Redact the addresses • +3 REP']],
          [
            'Sell the list  /  Circuit  +₡1100',
            () => route('buyer'),
            ['job', 'Hand over the original • +1 REP'],
          ],
          [
            'Broadcast  /  ' + grid.name + '  +₡600',
            () => route('grid'),
            ['radio', 'Publish every address • +3 REP'],
          ],
        ],
      )
    thread(
      'SOL',
      name(),
      'I clean the precinct at night. I saw your serial on an invoice. Eleven seconds of Vale, billed to a dead girl. Get the ledger before they sell my memories too.',
      'West of the precinct door. Use an Engineer, a live badge or a blackout. A Weaver or Kite can reach the exposed port at 6 m. The emergency release trips an alarm.',
      [
        [active() ? 'Track reader' : 'Accept  /  Investigate the invoice', () => route(null)],
        ['Track power junction  /  ' + grid.name, () => route(null, true)],
      ],
    )
  }
  function dispatch() {
    thread(
      'DISPATCH',
      'On call',
      'Couriers are short tonight. We also have riders waiting for taxis.',
      'Deliveries pay ₡400. Meet the parcel condition for an extra ₡100–160. Take a taxi before accepting a fare.',
      [
        ['Accept delivery', () => contract('Delivery'), ['job', '₡400 • Courier +₡100 • Roller +₡200']],
        ['Request fare', () => contract('Taxi'), ['car', 'Board a taxi first • ₡280 plus tips']],
      ],
    )
  }
  const caseHint = () =>
    resolved()
      ? 'Case closed • Read the outcome'
      : state() === 'copy'
        ? 'Choose who gets the ledger'
        : 'Side case • Investigate your missing memories'
  function open(section) {
    data.readLine = key()
    save()
    const options = [
      [
        head()[0] + ' / ' + head()[1],
        storyThread,
        [
          'book',
          data.ending
            ? 'Main story complete • Read the last message'
            : 'Main story • Chapter ' + (data.chapter + 1) + '/5 • Read and track',
        ],
      ],
      ['SOL / ' + name(), sol, ['mail', caseHint()]],
    ]

    if (!data.echo && !data.ending)
      options.push([
        'PIP   /   Last backup',
        () =>
          thread(
            'PIP',
            'Last backup',
            'There’s a voice in my battery that calls you by your childhood name. I can keep it alive if you help.',
            'Meet me by the garage. Bring a repair cell, ₡250 or a Medic or Engineer shell.',
            [['Find Pip', () => track({ ...pip, name: 'Pip  /  Last backup' })]],
          ),
        ['home', 'Optional • Help Pip before the finale'],
      ])
    if (briefs[data.crew.length])
      options.push([
        'MIKA   /   ' + briefs[data.crew.length][0],
        briefing,
        ['job', 'Crew contract • Read the brief before accepting'],
      ])
    options.push(
      ['DISPATCH / Street jobs', dispatch, ['car', 'Deliver parcels or pick up passengers']],

    )
    const { p, job } = context()
    const nearby = life.sites.reduce((a, b) => (dist(a, p) < dist(b, p) ? a : b))
    const site = active() && state() === 'accepted' ? grid : nearby
    const gridOption=[
      'GRID   /   Off-book work',
      () =>
        thread(
          'SOL',
          'Power diversion',
          'I can put a maintenance ticket through. A local Engineer has to reach the junction. Stay close. If they get spooked, we lose the window.',
          site.name +
            '  •  ' +
            Math.round(dist(p, site)) +
            ' m  •  ₡160 on arrival. The blackout disrupts cameras, traffic and markets. Repair dispatch waits 14 seconds.',
          [
            ['Request Engineer', () => order(site)],
            ['Track junction', () => track(site)],
          ],
        ),
      ['bolt', 'Arrange a local blackout • ₡160 on arrival'],
    ]
    const jobs=options.splice(2)
    jobs.push(gridOption)
    if(section==='jobs')return screen('Nightline  /  Work','Contracts and requests from your contacts.',jobs,open)
    if(section==='services')return screen('Nightline  /  Services','Local transport and training.',[
      ['MARA / Night bus',timetable,['car',cupComplete(data)?'Timetable • Free rides with Cup pass':'Check arrivals and mark stops']],
      ['Skills',tree,['skills','Review upgrades','K']],
      ['CityNet',cityNet,['map','Local pages, market and venue directions']],
      ['Quick-save',()=>{save();tip('Progress saved')},['home','Save your current progress']],
    ],open)
    options.push(
      ['Work',()=>open('jobs'),['job','Crew contracts, street jobs and grid requests']],
      ['Services',()=>open('services'),['rail','Night bus and training']],
    )
    options.push(['THE BLOCK   /   Neighborhood',neighborhood,['home','Payroll heist, housing, banking, Nix & photo mode']])
    if (job) options.push(['Resume  /  ' + job.type, () => track(null), ['play', job.target.name]])
    options.push(['District leads',leads,['radio','Read outpost signals and other local requests']])
    screen(
      'Nightline',
      '<b>' + portrait('VALE') + 'VALE　 /　 NIGHT CREW　　 ▂▄▆</b><small>' +
        data.rep +
        ' REP　 •　 '+(data.block?.cred||0)+' CRED　 •　 ' +
        (active() ? goal().name : 'Private channel') +
        '</small>',
      options,
    )
  }
  function copy(method) {
    data.entry = method
    data.ledger = 'copy'
    data.findGrid = false
    data.drop = 'pip'
    save()
    tone(920)
    sol()
  }
  function action(p, run, badge) {
    if (!active()) return ''
    if (state() === 'copy') {
      const target = goal()
      if (dist(target, p) > 2.7 || level(p) > 1) return ''
      if (data.drop === 'grid' && outageAt(grid)) {
        if (run) life.action(p, true)
        return 'Restore power to broadcast • E again to transmit'
      }
      if (run) {
        const id = data.drop || 'pip'

        menu('Eleven Seconds', target.name + '? This decision is permanent.', [
          [
            'Confirm',
            () => {
              if (state() !== 'copy') return
              data.ledger = { pip: 'safe', buyer: 'sold', grid: 'public' }[id]
              data.followLedger = false
              data.rep += id === 'buyer' ? 1 : 3
              data.jobs++
              earn({ pip: 450, buyer: 1100, grid: 600 }[id])
              sol()
            },
          ],
          ['Change destination', sol],
        ], 'confirm')
      }
      return target.name
    }
    if (data.findGrid && dist(p, grid) < 3) {
      if (run) {
        data.findGrid = false
        save()
        tip('Reader marked • E again to operate the junction')
      }
      return 'Mark reader and use junction'
    }
    if (dist(reader, p) > 2.9) return ''
    const method =
      (p.role === 'Kite' || p.role === 'Weaver') && level(p) >= 5 && level(p) <= 9
        ? 'Service port'
        : badge
          ? 'Badge'
          : p.role === 'Engineer'
            ? 'Maintenance'
            : outageAt(reader)
              ? 'Blackout'
              : has('Ghost key')
                ? 'Ghost key'
                : null
    if (run) {
      if (method) copy(method)
      else
        thread(
          'SOL',
          'Reader locked',
          'The release is wired to dispatch. The upper port isn’t.',
          'Try another shell or cut power nearby.',
          [
            ['Locate junction', () => route(null, true)],
            ['Hire Engineer  /  ₡160', () => order(grid)],
            [
              'Break seal  /  2 stars',
              () => {
                crime(30)
                copy('Emergency release')
              },
            ],
          ],
        )
    }
    return method ? 'Copy ledger • ' + method : 'Inspect reader'
  }
  return { open, tick, goal, active, result, action, reader, grid, sol, name, caseHint, dispatch }
}
