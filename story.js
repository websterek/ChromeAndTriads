import { portrait, voiceColor } from './dialogue.js'
import { tr } from './locale.js'
// Each entry is what Vale knows on entering the chapter, including after a reload.
const discoveries = [
  'Sable stole Vale’s original body. While Vale was offline, two calls came in using the voice of his dead sister, Lumen. One announced a bounty on the Night Crew. In the other, she counted down from eleven. Mika traced the calls to the ramen bar.',
  'Rook delivered a plate from Lumen’s old body. On the way, he recorded the tune Vale and Lumen used to find each other in the dark. Rook can lend Vale his body to carry the recording to Circuit.',
  'Rook gave Vale access to the recording. It points to Circuit, a dealer who can recover the message hidden inside.',
  'Circuit recovered Lumen’s message. The police made a copy of her from memories lost when robots’ bodies are taken over. Vale can open the archive with her reconstructed voice or an officer’s badge.',
  'Reel 09 holds Lumen’s copy and the stolen memories. The archivist heard Lumen singing on it. Play the reel in the karaoke booth to speak to her and decide what to do with the memories.',
]
const outcomes = {
  'Free voices':
    'You sang the final line and sent the stolen seconds home. Lumen’s voice faded from the reel. The city helps you lose heat 50% faster.',
  'Twin crowns':
    'You kept the reel. You and Lumen now hold the city’s missing memories. Paid jobs earn 20% more.',
  Duet: 'You sent the memories home. Pip saved Lumen in the Talon, where she absorbs 30% of incoming damage.',
}

export function storyJournal(data, story, needsCourier, badge, crown) {
  const { chapter, ending, relay, echo } = data
  const next = [
    'Follow the gold diamond to Ramen. Press E at the door, then E at Mika’s counter.',
    'Leave the bar. Press Q near Rook, select the marked courier and tap Space each time the line crosses cyan.',
    needsCourier
      ? 'Return to Rook. Use Q to link to a courier again, then visit Circuit.'
      : 'Stay in the courier shell. Press E at Circuit’s door and again at the counter.',
    badge || relay === 3
      ? 'Enter the precinct on foot and press E at the counter for Reel 09.' +
        (relay === 3 ? ' Press R outside to leave a machine.' : ' Your badge must still be active.')
      : [
          'Link to the Roller and drive through three lime gates.',
          'Link to the Weaver. Press G to grip the precinct wall and climb to the pink socket.',
          'Link to the Kite. Press G to rise to the gold recorder and E to collect the last fragment.',
        ][relay] + ' A live officer badge also gets you in.',
    'Go to Karaoke and press E at the counter to play the reel. ' +
      (echo === 'saved'
        ? 'Pip can keep a backup.'
        : echo === 'sold'
          ? 'You sold the backup.'
          : 'Optional • Talk to Pip near the garage first. He may be able to save Lumen.'),
  ]
  const file = crown.current()
  const finished = crown.files.slice(0, data.crown)
  const previous = finished.at(-1)
  const title = story[chapter]?.[1]
  const heading = title ? 'Chapter ' + (chapter + 1) + ' / 5　' + title
    : file ? 'Lost Crown　' + (data.crown + 1) + ' / ' + crown.files.length + '　' + file[0]
    : 'Lost Crown complete'
  // Only disclose testimony after the player has finished that case.
  const recap = title ? discoveries[chapter] : !file
    ? (data.verdict === 'Published' ? 'You published the ledger.' : 'You kept the syndicate.') +
      ' ' + 'Your Crown chassis is yours again.'
    : previous ? previous[3] : outcomes[ending]
  const objective = title ? next[chapter] : file?.[2]
  const history = story.slice(0,chapter).map((entry,i) =>
    [entry[1], discoveries[i+1] || outcomes[ending]])
  for (const [name,,,clue,reply] of finished) history.push([name, clue + ' ' + reply])
  return `<div class="chapter"><strong>${heading}</strong>
    <p>${recap}</p>${objective ? '<strong>Next story objective</strong><br>' + objective : ''}</div>
    ${history.length ? '<details><summary>Earlier chapters · ' + history.length + '</summary>' +
      '<ol class="timeline">' + history.map(([name, text], i) =>
        '<li><strong>' + name + '</strong><p>' + text + '</p>' +
        (i === 4 ? '<strong>Complete　' + escapeText(ending) + '</strong>' : '') + '</li>').join('') +
      '</ol></details>' : ''}`
}

function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// Short radio conversations use game time so they pause in menus and cutscenes.
export function missionRadio(element, data, save, voice) {
  let queue = [],
    remaining = 0,
    owner
  const log = data.radioLog = (Array.isArray(data.radioLog) ? data.radioLog : [])
    .slice(-16).filter(line => Array.isArray(line) && line.length === 2 &&
      line.every(part => typeof part === 'string' && part.length <= 512))
  function play(job, ...lines) {
    voice?.silenceVoice('radio')
    owner = job
    queue = lines
    remaining = 0
  }
  let current
  function refresh() {
    if (!current) return
    element.querySelector('i').innerHTML = portrait(current[0])
    element.style.setProperty('--a', voiceColor(current[0]))
    element.querySelector('strong').textContent = tr(current[0])
    element.querySelector('span').textContent = tr(current[1])
  }
  function tick(dt, job) {
    if (owner && owner !== job) play(null)
    remaining -= dt
    if (remaining > 0) return
    if (!queue.length) {
      element.hidden = true
      return
    }
    current = queue.shift()
    // Queued dialogue may be interrupted. Archive only lines actually heard.
    log.push(current)
    if (log.length > 16) log.shift()
    save()
    element.hidden = false
    refresh()
    voice?.speak(current[0],tr(current[1]),'radio')
    remaining = Math.max(3, tr(current[1]).length / 15)
  }
  return { play, tick, log, refresh }
}

// Radio history can come from an existing browser save.
export function conversation(lines) {
  return lines
    .map(
      ([who, text]) =>
        `<div class="exchange"><strong>${portrait(who)}${escapeText(who)}</strong>${escapeText(text)}</div>`,
    )
    .join('')
}

export const crewCalls = [
  [
    ['MIKA', 'Someone put my wedding up for auction. Starting bid, twelve credits.'],
    ['VALE', 'You were married?'],
    ['MIKA', 'Apparently. Get close enough to copy the runner’s signal. I’d like to know who I married.'],
  ],
  [
    ['PIP', 'Five memory banks just broke loose under the canal. One of them’s singing.'],
    ['MIKA', 'That’s the song from my wedding. Can you hear somebody counting us in?'],
    ['VALE', 'Get me a clean channel. I’ll take the Talon out over the water.'],
  ],
  [
    [
      'MIKA',
      'I found my wife. Her name’s June. She’s been running the noodle stall across from mine for nine years.',
    ],
    ['VALE', 'Did she remember you?'],
    ['MIKA', 'She showed me a ring. Same one I keep in my till. Both our names are on the list for Bay 09.'],
  ],
]
