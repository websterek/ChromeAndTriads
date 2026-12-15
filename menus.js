import { tr } from './locale.js'
import { optionHelp } from './tooltips.js'
// Each icon stores 16 rows of 16 pixels, one hexadecimal mask per row.
const sprites = {
  flame: '0000018001c001c007e00f300f181a181188118813c813c81bd80ff007e00000',
  rocket: '0000000c007e00c6018403641f2c3e1866707fe07bc016c036c0678047000000',
  katana: '00000006100e3c1c3c3c107810d803b037603cc01f801f003f00730060000000',
  coil: '00800180038c639c36880c8018fc181c3f1803300370037c03ce038003000300',
  blade: '0000001e003e006400cc019c01b01b601ec00f800f001f803980300000000000',
  baton: '0000008000800198013c007c00f801f403fc1fc00f801f003a00700020000000',
  spark: '000001800180038003c006c006f07c7e7c7e1cf006c002c00380018001800000',
  burst: '00000000001800307fe0000000001ffc1ffc000000007fe00030001800000000',
  laser: '0000001018383c703ce019c6038e071c0e381c7038e071c06380070002000000',
  scope: '0180018007e00ff01998318c300cfc3ffc3f300c318c19980ff007e001800180',
  nova: '0000000c00fc019e07c60ef018301018301830083018101818300fe003800000',
  frost: '0000018007e003c06186399c0ff007e007e00ff0399c618603c007e001800000',
  grid: '00003e7c7e7e6246624662467e7e000000187e306230627c627c7e183e300030',
  parcel: '000003c00e703e1c778e79fe5e7a47f24192419241824182718e1db807e00180',
  buy: '0000000001800180018001803ffc3ffc01800180018001800000000000000000',
  sell: '0000000000000000000000003ffc3ffc00000000000000000000000000000000',
  wallet: '000000000ffc1ffc380030003ffe3002300630e6300630023ffe1ffc00000000',
  chip: '0000145014503ffc20046ff660066bd66bd660066ff620043ffc145014500000',
  shirt: '000004201c383e7c63c660062004381c181808100810081008100ff00ff00000',
  air: '00000180018003c003c0024006601c38700e7e7e7a5e0240024007e007e00000',
  puck: '00000000000000000ff03e7c700e6006700e7ffe67e6700e3ffc0ff000000000',
  bowl: '00000106010c09180930096000007ffe60066006300c381c1ff80ff007e00000',
  rail: '00001ff81ff81008100810081ff810081008166814281ff818181818300c0000',
  flag: '00001f001fc610fe10061006100610061f061f8610fe10381000100010000000',
  play: '000008001c001f001b8018e01830181c181c183018e01b801f001c0008000000',
  replay: '000003c06ff07838700c600c7e04000600060004000c100c18380ff003c00000',
  keys: '0000000000007ffe40024a4a4a4a4a4a4a4a47e247e240027ffe000000000000',
  settings: '000000000f000f0079fe09000f000000000000f000907f9e00f000f000000000',
  job: '0000000007e007e07ffe6006600660067ffe67e66186600660067ffe00000000',
  home: '0000018003c00e701c38300c600627e4242427e427e4242424243ffc3ffc0000',
  car: '0000000000001ff81008300c300c7ffe68167c3e68167ffe1008100800000000',
  mail: '0000000000007ffe6006700e5c3a4e7243c24182400240027ffe000000000000',
  radio: '0000000020046006c813d81b918993c993c99189d81bc8136006200400000000',
  skills: '000003c007e00660066007e003c001801ff81c387e7e666666667e7e3c3c0000',
  cup: '000000001ff8781e781e581a781e781e3c3c07e003c0018001800ff00ff00000',
  book: '00001ffc3ffc2004200427e42004238423842004300c3ffc30043ffc1ffc0000',
  map: '000006021f9e7ffa466246624662466246624662466246625ffe79f840600000',
  sound: '0000000000800388078c3ca678b26092609278b63ca6078c0388008000000000',
  pixels: '00003e7c7e7e6246624662467e7e000000007e7e6246624662467e7e3e7c0000',
  camera: '0000000000007fc27fee407e4072406240624072407e7fee7fc2000000000000',
  close: '00000000000018181c380e7007e003c003c007e00e701c381818000000000000',
  ghost: '000007e00c301818300c300c2664266420042004200424243e7c3bdc21840000',
  prism: '00000180018003c4027c06700cf07ffe7ffe18f8303c600e60067ffe00000000',
  repel: '0000018003c006601818318c33cc6666666633cc318c1818066003c001800000',
  drain: '0000018003c003c006600c3008101998118817e81188118818180c3007e00000',
  bolt: '000000c001c001c003c006c00cfc181c38183f30036003c00380038003000000',
}

const paths = Object.fromEntries(Object.entries(sprites).map(([name, sprite]) => {
  let path = ''
  for (let y = 0; y < 16; y++) {
    const row = parseInt(sprite.slice(y * 4, y * 4 + 4), 16)
    for (let x = 0; x < 16; x++) {
      if (row & (0x8000 >> x)) path += 'M' + x + ' ' + y + 'h1v1h-1z'
    }
  }
  return [name, path]
}))

export function icon(name) {
  return `<svg class="menu-icon" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="${paths[name] ?? paths.pixels}"/></svg>`
}
export function actionIcon(label) {
  if(/back|close|cancel|leave|withdraw|exit/i.test(label))return 'close'
  if(/map|track|locate|find|waypoint|direction/i.test(label))return 'map'
  if(/bus|metro|rail|train|platform/i.test(label))return 'rail'
  if(/car|garage|vehicle|parking|drive|repair/i.test(label))return 'car'
  if(/mission|journal|recap|brief|story/i.test(label))return 'book'
  if(/radio|signal|recording|call|message|inbox/i.test(label))return 'radio'
  if(/buy|sell|trade|scrap|payment|reward/i.test(label))return 'parcel'
  if(/recharge|heal|power|hack|link/i.test(label))return 'bolt'
  if(/settings|volume|controls|configure/i.test(label))return 'settings'
  if(/race|replay|continue|start|resume/i.test(label))return 'play'
  return 'job'
}

export function describe(button, label, [name, hint, key], context) {
  button.setAttribute('data-tooltip', optionHelp(label,{...context,hint,key}))
  button.className = 'choice'
  button.innerHTML = icon(name) + '<span><span></span><small></small></span>' + (key ? '<kbd></kbd>' : '')
  button.querySelector('span span').textContent = tr(label)
  button.querySelector('small').textContent = tr(hint)
  if (key) button.querySelector('kbd').textContent = key
}

export function moveFocus(container, event) {
  const { code } = event
  if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(code)) return
  const buttons = [...container.querySelectorAll('button:enabled, summary')]
    .filter(button => button.getClientRects().length)
  if (!buttons.length) return
  event.preventDefault()
  const current = document.activeElement
  if (!buttons.includes(current)) return buttons[0].focus()
  // Measure actual rows so wide items, translated labels and collapsed grids work alike.
  const horizontal = code === 'ArrowLeft' || code === 'ArrowRight'
  const sign = code === 'ArrowUp' || code === 'ArrowLeft' ? -1 : 1
  const from = current.getBoundingClientRect()
  let best, score = Infinity
  for (const button of buttons) {
    const to = button.getBoundingClientRect()
    const dx = (to.left + to.right - from.left - from.right) / 2
    const dy = (to.top + to.bottom - from.top - from.bottom) / 2
    const forward = sign * (horizontal ? dx : dy)
    if (forward <= 1) continue
    const gap = horizontal
      ? Math.max(0, from.top - to.bottom, to.top - from.bottom)
      : Math.max(0, from.left - to.right, to.left - from.right)
    const cost = forward + gap * 3 + Math.abs(horizontal ? dy : dx) * .22
    if (cost < score) {
      score = cost
      best = button
    }
  }
  const adjacent = (buttons.indexOf(current) + sign + buttons.length) % buttons.length
  ;(best || buttons[adjacent]).focus()
}
