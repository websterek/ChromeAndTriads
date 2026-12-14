// Neighbourhood clothing, visor light and accessory. Shared by the voxel models
// and the small portraits used when someone stops to talk.
export const outfits = [
  ['#6385ac', '#ffe4ad', 'cap'],
  ['#a97354', '#baffec', 'phones'],
  ['#5b928b', '#fcdda2', 'beanie'],
  ['#926fa2', '#ffd6da', 'plain'],
  ['#bd8959', '#ecfaff', 'phones'],
  ['#77617d', '#afffee', 'cap'],
  ['#86a274', '#ffec9f', 'plain'],
  ['#427393', '#c4f6ff', 'beanie'],
  ['#ba7479', '#fff0d2', 'plain'],
  ['#567671', '#a8e8ff', 'phones'],
  ['#7a79ba', '#fdf6cf', 'beanie'],
  ['#a59a80', '#ccfafa', 'cap'],
]

export const smallTalk = [
  'I keep missing the last train. At this point the station cat knows my name.',
  'My upstairs neighbour just took up drums. I’m out for a very long walk.',
  'The market stalls start packing up soon. That’s when the fruit gets cheap.',
  'I promised I’d be home before the streetlights came on. That was three hours ago.',
  'The ramen place saves the corner seat for me. Best view of the rain.',
  'My kid made the school choir. We’ve been singing the same four notes all week.',
  'I walk home the long way. You can see the lights on the water from the bridge.',
  'We’re taking turns looking after the garden on our roof. Tonight’s my turn.',
]

export const refusals = {
  busy: ['Sorry, I’m late for my shift.', 'I can’t stop right now.'],
  rude: ['Keep walking, scraphead.', 'Do I look like a directory?'],
}

export function streetDisposition() {
  const roll = Math.random()
  return roll < .18 ? 'rude' : roll < .38 ? 'busy' : roll < .7 ? 'chatty' : 'helpful'
}

export const medicRange = 36

// Keep the existing sidewalk positions. Reserve a worker near each workplace,
// then fill remaining shifts in areas with the least coverage for that role.
export function staffStreets(walkers, places, junctions) {
  const d2 = (a,b) => (a.x-b.x)**2 + (a.z-b.z)**2
  for (const o of walkers) o.role = 'Resident'
  // Count potential patients once, then discount streets already served by a medic.
  const neighbors = walkers.map(o => walkers.filter(p => p !== o && d2(o,p) < medicRange**2))
  const covered = new Set()
  function staff(role, anchors, fraction) {
    const target = Math.round(walkers.length * fraction)
    const gap = new Float64Array(walkers.length).fill(Infinity)
    for (let n = 0; n < target; n++) {
      const anchor = anchors[n]
      let best, score = -Infinity
      for (const [i, o] of walkers.entries()) {
        if (o.role !== 'Resident') continue
        // Avoid adjacent uniforms outside busy venues. Some jitter keeps
        // workers from standing on the very same corner every night.
        const spacing = o.nearWorker ? 160 : 0
        let value = anchor ? -d2(o,anchor) - spacing + o.luck * 90
          : Math.min(gap[i], 6400) * (0.8 + o.luck * 0.2) - spacing
        if (role === 'Medic' && !anchor) {
          for (const p of neighbors[i]) if (!covered.has(p)) value += 1200
        }
        if (value > score) {
          score = value
          best = o
        }
      }
      if (!best) break
      best.role = role
      if (role === 'Medic') {
        for (const p of neighbors[walkers.indexOf(best)]) covered.add(p)
      }
      for (const [i, o] of walkers.entries()) {
        const d = d2(o,best)
        gap[i] = Math.min(gap[i], d)
        if (d < 100) o.nearWorker = true
      }
    }
  }
  const venues = (...names) => places.filter(o => names.includes(o.name))
  staff('Engineer', junctions, .06)
  staff('Medic', venues('Clinic'), .055)
  staff('Courier', venues('Metro','Market'), .05)
  staff('Officer', venues('Precinct'), .04)
  staff('Scout', [], .045)
}
