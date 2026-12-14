// Session choices are independent of the fixed seed used to build the city.
export function randomChoice(list, previous) {
  let options = previous !== undefined && list.length > 1 ? list.filter((item) => item !== previous) : list
  if (!options.length) options = list
  return options[Math.floor(Math.random() * options.length)]
}

// Draw without replacement. Keep the last draw out of the first slot on refill.
export function shuffleBag(items) {
  let remaining = [],
    last
  return () => {
    if (!remaining.length) remaining = [...items]
    last = randomChoice(remaining, last)
    remaining.splice(remaining.indexOf(last), 1)
    return last
  }
}

export function nightWeather() {
  const next = shuffleBag([0, 0.1, 0.2, 0.34])
  let target = next(),
    intensity = target,
    remaining = 20 + Math.random() * 35
  return (dt) => {
    remaining -= dt
    if (remaining <= 0) {
      target = next()
      remaining = 30 + Math.random() * 55
    }
    intensity += (target - intensity) * (1 - Math.exp(-dt / 3))
    return intensity
  }
}

export const nextParcel = shuffleBag([
  {
    name: 'Hot ramen',
    rule: 'Deliver within 45 seconds',
    bonus: 120,
    line: 'Mika packed the broth separately. Get it there before the noodles go soft.',
    seconds: 45,
    failed: (job) => job.bonusDeadline != null && job.limit < job.bonusDeadline,
  },
  {
    name: 'Glass record',
    rule: 'Avoid hull damage',
    bonus: 100,
    line: 'One scratch and that whole concert skips. Take it easy on the corners.',
    failed: (_, state) => state.hurt,
  },
  {
    name: 'Quiet parcel',
    rule: 'Keep a clean record',
    bonus: 140,
    line: 'Our customer gets nervous around patrol lights. Keep the stars off your dashboard.',
    failed: (_, state) => state.wanted,
  },
  {
    name: 'Foot courier',
    rule: 'No cars or taxis',
    bonus: 160,
    line: 'The client paid for a silent delivery. Leave the engine off. Service bots are fine.',
    failed: (_, state) => state.driving,
  },
])

export function parcelStatus(job) {
  if (!job?.parcel) return ''
  const { name, rule, bonus } = job.parcel
  const countdown = job.parcel.seconds
    ? ' (' + Math.max(0, Math.ceil(job.limit - job.bonusDeadline)) + ' s)'
    : ''
  return name + ' • ' + (job.missed ? 'Base pay only' : rule + countdown + ' • +₡' + bonus)
}

const passengers = [
  [
    'I left a voice message for myself ten years ago. It arrived this morning.',
    'What did it say?',
    'Take the long way home. I wish I had.',
  ],
  [
    'The night market sells rain in little blue bottles.',
    'Who buys rain in this city?',
    'I send it to my brother in Ember Flats. He misses the sound.',
  ],
  [
    'My neighbour just taught a streetlight to whistle.',
    'Can it carry a tune?',
    'Only when the crossing is clear.',
  ],
  [
    'I’m bringing a spare seat to the concert.',
    'For a friend?',
    'For my old shell. We still like the same songs.',
  ],
  [
    'The last train keeps stopping at a platform that no longer exists.',
    'Does anybody get on?',
    'Every night. Same yellow umbrella.',
  ],
]
export const nextPassenger = shuffleBag(passengers)
