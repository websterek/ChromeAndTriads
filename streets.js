import { shuffleBag } from './variety.js'
import { courierDrone as drone, dist } from './world.js'
import { level } from './layout.js'
export const trials = [
  ['Cold cargo', 'Stay between 25 and 55 km/h for 8 seconds', 8],
  ['Glass run', 'Travel 125 m without taking damage', 125],
  ['Switchback', 'Make three alternating turns above 18 km/h', 3],
]
export function streets(data, { earn, tip, tone }) {
  const nextTrial = shuffleBag(trials)
  let run,
    km = 0,
    distance = 40 + Math.random() * 20,
    offer,
    quietUntil = 0,
    remaining = 0
  function accept(car, done) {
    if (!car || !offer || run) return
    const [name, rule, goal] = offer
    run = { done, name, rule, goal, car, start: car.damage, progress: 0, last: 0, turn: 0, limit: 25 }
    offer = null
    tone(630)
    tip(rule)
  }
  function end(won) {
    const { name, done } = run
    run = null
    km = 0
    drone.visible = false
    if (done) return done(won)
    if (!won) return tip(name + ' lost • Watch for another drone')
    data.trials++
    data.rep++
    earn(240)
    tip(name + ' complete • +1 REP • ₡240')
  }
  function tick(dt, t, car, job, quiet = false) {
    if (run && (car !== run.car || job || level(car) > 1 || car.flying)) return end(false)
    if (!car || job || level(car) > 1 || car.flying) {
      drone.visible = false
      offer = null
      km = 0
      return
    }
    const speed = Math.abs(car.speed)
    if (!offer && !run) {
      if (quiet || t < quietUntil) return
      km += dt * speed
      if (km < distance) return
      distance = 40 + Math.random() * 20
      offer = nextTrial()
      remaining = 10
      tone(710)
    }
    drone.visible = true
    drone.position.set(
      car.x + 3 * Math.cos(car.angle),
      3.1 + Math.sin(t * 4) * 0.26,
      car.z - 3 * Math.sin(car.angle),
    )
    drone.rotation.set(0.1 * Math.sin(t * 2), car.angle, 0.22 * Math.sin(t * 3))
    if (offer) {
      if ((remaining -= dt) < 0) {
        quietUntil = t + 90
        offer = null
        km = 0
        drone.visible = false
      }
      return
    }
    const r = run
    if ((r.limit -= dt) <= 0 || car.damage > r.start + 0.006) return end(false)
    if (r.name === 'Cold cargo') {
      if (speed * 3.6 >= 25 && speed * 3.6 <= 55) r.progress += dt
    } else if (r.name === 'Glass run') r.progress += speed * dt
    else {
      const rate = car.rigid.getAngularVelocity()
      if (speed > 5 && Math.abs(rate) > 0.3 && Math.sign(rate) !== r.last) {
        if (Math.sign(rate) !== Math.sign(r.turn)) r.turn = 0
        r.turn += rate * dt
        if (Math.abs(r.turn) > 1.05) {
          r.last = Math.sign(rate)
          r.turn = 0
          r.progress++
          tone(520)
        }
      }
    }
    if (r.progress >= r.goal) end(true)
  }
  function status() {
    if (offer) return '◈  B  /  ' + offer[0] + '　•　' + Math.ceil(remaining) + 's to accept'
    if (!run) return ''
    return (
      run.rule + '　' + Math.floor(run.progress) + ' / ' + run.goal + '　•　' + Math.ceil(run.limit) + 's'
    )
  }
  return {
    tick,
    accept,
    status,
    active: () => !!run,
    practice(index, car, done) {
      offer = trials[index]
      accept(car, done)
    },
    cancel() {
      run = null
      drone.visible = false
    },
  }
}
