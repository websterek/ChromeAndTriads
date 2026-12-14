import { bend } from './roads.js'
import { bargeCount } from './water.js'

// The two road gates, both leaves and the barges share one simulation clock.
export const freightX = (z) => 160 + bend(z)
const center = freightX(102)
export function onFreight(x, z, padding = 0) {
  return Math.abs(z - 102) < 6 + padding && Math.abs(x - freightX(z)) < 5.7 + padding
}
export function bridgeCycle() {
  const boats = Array.from({ length: bargeCount }, (_, i) => (i * 480) / bargeCount - 240)
  const next = new Float64Array(bargeCount)
  let warning = 0,
    manual = 0,
    waiting = false
  const bridge = {
    phase: 'Road open',
    rise: 0,
    gate: 0,
    get blocked() {
      return (
        this.phase === 'Raising' ||
        this.phase === 'Canal open' ||
        this.phase === 'Lowering' ||
        this.phase === 'Opening road'
      )
    },
    get closing() {
      return this.phase !== 'Road open'
    },
    bargeX(i) {
      return boats[i]
    },
    request() {
      if (waiting) return 'Barge has priority'
      if (this.phase === 'Lowering' || this.phase === 'Opening road') return this.phase
      manual = manual ? 0 : 10
      return manual ? 'Bridge requested' : 'Returning to automatic'
    },
    tick(dt, occupied) {
      waiting = false
      for (let i = 0; i < bargeCount; i++) {
        const x = boats[i]
        const gap = (boats[(i + 1) % bargeCount] - x + 480) % 480
        // Spread a queue back out once the boats clear the span.
        const cruise = 4 + Math.max(-1.5, Math.min(1.5, (gap - 480 / bargeCount) * .04))
        let dx = Math.min(cruise * dt, Math.max(0, gap - 11))
        const ahead = center - x
        if (ahead < 27 && ahead > -14) {
          waiting = true
          if (this.rise < 1) dx = Math.min(dx, Math.max(0, ahead - 13))
        }
        next[i] = x + dx >= 240 ? x + dx - 480 : x + dx
      }
      for (let i = 0; i < bargeCount; i++) boats[i] = next[i]
      manual = Math.max(0, manual - dt)
      if (!this.blocked && (waiting || manual)) {
        warning += dt
        this.phase = warning < 3 ? 'Stop for bridge' : occupied() ? 'Clear the bridge' : 'Raising'
      } else if (!this.blocked) {
        this.phase = 'Road open'
        warning = 0
      }
      if (this.phase === 'Raising') {
        this.rise = Math.min(1, this.rise + dt / 2.5)
        if (this.rise === 1) this.phase = 'Canal open'
      } else if (this.phase === 'Canal open' && !waiting && !manual) {
        this.phase = 'Lowering'
      } else if (this.phase === 'Lowering') {
        this.rise = Math.max(0, this.rise - dt / 2.5)
        if (!this.rise) {
          this.phase = 'Opening road'
          warning = 0
        }
      }
      this.gate = Math.min(
        1,
        Math.max(0, this.gate + dt * (this.closing && this.phase !== 'Opening road' ? 1 : -1)),
      )
      if (!this.gate && this.phase === 'Opening road') this.phase = 'Road open'
    },
  }
  return bridge
}
export const drawbridge = bridgeCycle()
