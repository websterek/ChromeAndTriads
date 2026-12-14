const axes = ['x', 'y', 'z']

// Exact critically damped spring step for a fixed target over this frame.
export function springFollow(position, velocity, target, horizontal, vertical, dt) {
  for (const axis of axes) {
    const rate = axis === 'y' ? vertical : horizontal
    const offset = position[axis] - target[axis]
    const step = (velocity[axis] + rate * offset) * dt
    const decay = Math.exp(-rate * dt)
    position[axis] = target[axis] + (offset + step) * decay
    velocity[axis] = (velocity[axis] - rate * step) * decay
  }
}

// Motion is visual only. Keep the steering axes and physics clock untouched.
export function cameraResponse() {
  let strength = 0, age = 0, duration = .2
  let pushX = 0, pushY = 0, boosting = false
  const envelope = () => strength * (1 - age / duration) ** 2

  // Keep the strongest impulse. Repeated small hits cannot stack into drift.
  function kick(amount, x = 0, y = 0) {
    if (amount <= envelope()) return
    strength = Math.min(1, amount)
    duration = .105 + strength * .135
    age = 0
    pushX = x
    pushY = y
  }
  function reset() {
    strength = age = pushX = pushY = 0
    boosting = false
  }
  function tick(dt, still, pushing) {
    if (still) return reset()
    if (pushing && !boosting) kick(.29, 0, -.75)
    boosting = !!pushing
    age = Math.min(duration, age + dt)
  }
  function apply(camera, height) {
    const amplitude = envelope() * Math.min(height, 18) * .022
    if (!amplitude) return
    const directed = pushX || pushY
    const recoil = Math.cos(age * 30)
    const vibration = directed ? .38 : 1
    camera.translateX(amplitude * (pushX * recoil + vibration * .75 * Math.sin(age * 81)))
    camera.translateY(amplitude * (pushY * recoil - vibration * Math.cos(age * 66)))
  }
  return { kick, tick, apply, reset }
}

// Use actual lateral velocity so a slow turn never sounds like a skid.
export function tireFeedback(fx, music) {
  let sprayDelay = 0,
    soundDelay = 0
  return (car, dt, wet, y) => {
    sprayDelay -= dt
    soundDelay -= dt
    if (!car || car.altitude || car.flying || Math.abs(car.speed) < 7) return
    const velocity = car.rigid.getLinearVelocity()
    const c = Math.cos(car.angle),
      s = Math.sin(car.angle)
    const slip = Math.abs(velocity.x * c - velocity.y * s)
    const power = Math.min(1, (slip - 1.8) / 4)
    if (power < 0.15) return
    if (soundDelay <= 0) {
      music.contact('skid', power)
      soundDelay = 0.16
    }
    if (sprayDelay > 0) return
    sprayDelay = 0.055
    for (const side of [-0.9, 0.9]) {
      const wheel = { x: car.x + s * 1.6 + c * side, z: car.z + c * 1.6 - s * side }
      fx.spray(
        wheel,
        y,
        wet ? 0x85e2ff : 0xb19cb7,
        Math.ceil(power * 4),
        -velocity.x * 0.16,
        -velocity.y * 0.16,
      )
    }
  }
}
