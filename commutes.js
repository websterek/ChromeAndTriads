import { dist, stride } from './world.js'

// One minute on the city clock lasts five seconds. Stagger short shifts
// across a half-hour rota so neighbors don't all leave at once.
const period = 30 * 5
export function schedule(o, workplaces) {
  const home = {x:o.x, z:o.z}
  const nearby = workplaces.filter(s => dist(s,home)>9 && dist(s,home)<32)
  if (!nearby.length) return
  o.commute = {
    home, work:nearby[o.serial % nearby.length], next:(o.serial * 17) % 35,
    phase:'home', duration:25 + (o.serial % 5) * 5,
  }
}

export function workLine(o) {
  const shift = o.commute
  if (!shift) return
  if (shift.phase === 'outbound') return 'Clocking in soon • ' + shift.work.name
  if (shift.phase === 'working') return 'On shift • ' + shift.work.name
  if (shift.phase === 'returning') return 'Shift over. Heading home.'
}

// Only the normal pedestrian planner issues routes. A resident interrupted
// by traffic, dialogue or an emergency can resume from their actual position.
export function planCommute(o, now, assign, outage, say) {
  const shift = o.commute
  if (!shift) return false
  if (shift.phase === 'home') {
    if (now < shift.next) return false
    shift.next = now + period
    shift.phase = 'outbound'
    shift.until = now + 40
    say(o,workLine(o))
  }
  if (shift.phase !== 'returning' && (outage(shift.work) || now >= shift.until)) {
    shift.phase = 'returning'
    shift.until = now + 45
    say(o,outage(shift.work) ? 'No power. They sent us home.' : workLine(o))
  }
  if (shift.phase === 'returning' && now >= shift.until) {
    shift.phase = 'home'
    return false
  }
  const dest = shift.phase === 'returning' ? shift.home : shift.work
  if (!assign(o,dest)) o.planAt = now + 2
  return true
}

export function arrive(o, now, say) {
  const shift = o.commute
  if (!shift || shift.phase === 'home') return false
  if (o.destination === shift.home) {
    shift.phase = 'home'
    o.pause = now + 8
    say(o,'Finally home.')
  } else if (o.destination === shift.work) {
    if (shift.phase === 'outbound') {
      shift.phase = 'working'
      shift.until = now + shift.duration
      say(o,workLine(o))
    }
    o.pause = shift.until
  } else return false
  o.planAt = o.pause
  o.route = null
  return true
}

export function workPose(o, now, dt, site) {
  stride(o,0,dt)
  o.g.rotation.y = Math.atan2(o.x-site.x,o.z-site.z)
  const reach = Math.sin(now*3 + o.serial)
  o.g.children[2].rotation.x = 1.15 + .35*reach
  o.g.children[4].rotation.x = .9 - .35*reach
}
