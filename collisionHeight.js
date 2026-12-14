import {level} from './layout.js'

export function collisionBase(body) {
  return level(body) + (body.tumble?.lift || 0)
}

export function vehicleRoof(body, length = 0) {
  if (body.bike) return 1.82
  if (body.type === 'Hauler' || body.heavy) return 2.92
  if (body.tool) return 2.4
  const taper = Math.min(1, Math.max(0, (Math.abs(length) - 1.1) / .85))
  return 2.24 - .72 * taper * taper * (3 - 2 * taper)
}

export function collisionHeight(body, length) {
  if (body.scrap) return .34
  if (body.tumble) return 2 * body.tumble.extent.y
  return body.type ? vehicleRoof(body,length) : 1.66
}

export function bandsOverlap(bottom, height, otherBottom, otherHeight) {
  return bottom + height > otherBottom + .025 && otherBottom + otherHeight > bottom + .025
}
