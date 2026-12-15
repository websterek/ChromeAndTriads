import { outfits } from './crowd.js'
import * as T from 'three'

// Shell paint, display light and headgear. Names stay stable across translations.
const cast = {
  'VEX-9': ['#d89b3f','#79f6bd','crown'],
  TWEAK: ['#52857d','#b3eee0','goggles'],
  'KAEL-ZERO': ['#84949f','#ff8066','aerial'],
  SABLE: ['#92334a','#ffd592','cap'],
  VALE: ['#923ef4','#64ffff','crown'],
  PIP: ['#28b799','#fbff86','aerial'],
  MIKA: ['#ff5698','#ffedb4','bow'],
  ROOK: ['#ef405c','#ffe650','wings'],
  CIRCUIT: ['#ff953c','#ebff60','goggles'],
  ARCHIVIST: ['#526ddd','#99faff','cap'],
  LUMEN: ['#ac82ff','#fff3fe','halo'],
  SOL: ['#eb7534','#fff097','aerial'],
  IONA: ['#bf90ff','#89ffdc','medic'],
  NIX: ['#9fcefc','#ff84be','medic'],
  GROUT: ['#de6627','#ffe76c','helmet'],
  PETAL: ['#fe628b','#f4ff97','bow'],
  SHORTWAVE: ['#41aaba','#92ffff','aerial'],
  RILL: ['#61bc6e','#efff82','phones'],
  ZIP: ['#ff528f','#fff599','wings'],
  VOX: ['#c765c2','#fff7a4','phones'],
  MARA: ['#e75885','#85ffff','cap'],
  MEDIC: ['#d4ffff','#ff508e','medic'],
  ENGINEER: ['#f9912f','#fff674','helmet'],
  SCOUT: ['#37b6a2','#83ffda','aerial'],
  COURIER: ['#fc5557','#ffe866','wings'],
  OFFICER: ['#3669ef','#57faff','cap'],
}
const gear = {
  plain: 'M10 9h12v1H10Z',
  beanie: 'M6 10V8h3V6h5V3h4v3h5v2h3v2Z',
  crown: 'M8 11V5h3v3h3V3h4v5h3V5h3v6Z',
  aerial: 'M8 12H6V6H4V3h5v3H8ZM21 10V7h3v3Z',
  bow: 'M18 10V4h4v2h3V4h4v7h-5V9h-2v2Z',
  wings: 'M3 16H1V6h2v3h3v3h2v4Zm26 0h2V6h-2v3h-3v3h-2v4Z',
  goggles: 'M4 13h24v4H4ZM9 8h14v2H9Z',
  cap: 'M5 10V7h3V5h16v2h3v3ZM8 11h20v2H8Z',
  halo: 'M7 3h18v2H7ZM5 5h2v2H5Zm20 0h2v2h-2Z',
  medic: 'M14 4h4v3h3v3h-3v3h-4v-3h-3V7h3Z',
  helmet: 'M4 13v-3h3V7h5V5h8v2h5v3h3v3Z',
  phones: 'M3 19V9h3V6h4V4h12v2h4v3h3v10h-4V9h-3V7H10v2H7v10Z',
}
function palette(name, outfit) {
  if (name.toUpperCase() === 'RESIDENT') return outfits[outfit ?? 0]
  return cast[name.toUpperCase().split(/\s/)[0]] || ['#4c82d2','#8efcff','phones']
}
export const voiceColor = (name, outfit) => palette(name, outfit)[1]

export function portrait(name, outfit) {
  const [paint, light, kit] = palette(name, outfit)
  const eyes = kit === 'goggles' ? 'M9 15h14v3H9Z' : kit === 'halo'
    ? 'M10 15h2v4h-2Zm10 0h2v4h-2Z' : 'M10 15h4v3h-4Zm8 0h4v3h-4Z'
  return `<svg class="portrait" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#0c1530" d="M0 0h32v32H0Z"/>
    <path fill="${paint}" opacity=".28" d="M0 26 26 0h6v6L6 32H0ZM14 32l18-18v4L18 32Z"/>
    <path fill="#060b1e" d="M8 7h16v2h3v5h2v7h-4v4h-3v2h6v2h3v3H1v-3h3v-2h6v-2H7v-4H3v-7h2V9h3Z"/>
    <path fill="${paint}" d="M9 8h14v2h2v12h-3v2H10v-2H7V10h2ZM4 32v-3h4v-2h4v2h8v-2h4v2h4v3Z"/>
    <path fill="#fff" opacity=".45" d="M9 10h10v1H9ZM7 11h2v8H7ZM5 15h1v4H5Z"/>
    <path fill="#070e24" d="M8 13h16v7H8Zm5 9h6v1h-6Z"/>
    <path fill="${light}" d="${gear[kit]}"/>
    <path class="eyes" fill="${light}" d="${eyes}"/>
    <path fill="${kit === 'crown' ? '#ff446e' : light}" d="M10 25h12v2H10Zm4 3h4v2h-4Z"/>
  </svg>`
}

// Isolate shot framing from the steering camera, including its zoom and heading.
export function dialogueCamera() {
  const view = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65)
  const head = new T.Vector3()
  const direction = new T.Vector3()
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  return function frameSpeaker(actor, elapsed, street, steady, remote = false) {
    const wide = innerWidth > 760 && innerHeight > 480
    const aspect = innerWidth / innerHeight
    const push = steady || reduceMotion?.matches ? 0 : Math.exp(-elapsed * 4)
    actor.getWorldDirection(direction)
    const angle = Math.atan2(direction.x, direction.z) + (street ? 0.23 : -0.31)
    actor.getWorldPosition(head)
    head.y += actor.userData.focusHeight ?? ((actor.children[5]?.position.y || 1.65) + 0.18)
    const distance = (remote ? 4.3 : 3.1) + push * (street ? 2.8 : 1.15)
    view.position.set(head.x - Math.sin(angle) * distance, head.y + 0.38 + push * 0.65,
      head.z - Math.cos(angle) * distance)
    view.lookAt(head)
    // Cut away traffic or the back wall when the camera starts behind scenery.
    view.near = distance - (street ? 1.05 : 1.8)
    // Resize the view rectangle for a gentle push with parallel edges.
    const span = Math.max(1.34, .94/aspect) * (remote ? 1.3 : 1) * (1 + push*.13)
    view.top = span
    view.bottom = -span
    view.left = -span*aspect
    view.right = span*aspect
    view.setViewOffset(innerWidth, innerHeight, street && wide ? innerWidth * 0.22 : 0,
      innerHeight * (street && wide ? 0.1 : 0.21), innerWidth, innerHeight)
    view.updateMatrixWorld()
    return view
  }
}
