import * as T from 'three'

// The camera selects copies of a repeating world-space field. Crossing a tile
// boundary never moves a particle that is still in view.
const tile = 50
export function weatherField(geometry, count, streaks = false) {
  const vertices = streaks ? 2 : 1
  let positions
  function reserve(copies) {
    if (positions && positions.count >= count * vertices * copies) return
    // Release the old WebGL buffer when a wider view needs more space.
    if (positions) geometry.dispose()
    positions = new T.BufferAttribute(new Float32Array(count * vertices * copies * 3), 3)
    positions.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('position', positions)
  }
  reserve(4)

  return function update(camera, seeds, time, snow = false, dust = false) {
    // Intersect the orthographic view with each particle's horizontal plane.
    // The upper part of the snow column projects farther toward the camera.
    const m = camera.matrixWorld.elements
    const slopeX = m[8] / m[9],
      slopeZ = m[10] / m[9]
    const radius = (axis, slope) =>
      Math.abs(m[axis]) * camera.right + Math.abs(m[axis + 4] - m[5] * slope) * camera.top + 1
    const rx = radius(0, slopeX),
      rz = radius(2, slopeZ)
    reserve(Math.ceil((2 * rx) / tile) * Math.ceil((2 * rz) / tile))
    let n = 0
    for (let i = 0; i < count; i++) {
      const phase = seeds[3 * i + 1]
      const y = streaks
        ? 26 - ((26 - phase + time * 12) % 26)
        : snow
          ? 26 - ((phase + time * 1.65) % 26)
          : 1.55 + Math.sin(time * 1.9 + i) * 1.25
      const cx = m[12] + (y - m[13]) * slopeX
      const cz = m[14] + (y - m[13]) * slopeZ
      const wind = streaks ? 0 : time * (dust ? 6 : 0.65)
      const z0 = seeds[3 * i + 2]
      for (let row = Math.ceil((cz - rz - z0) / tile); z0 + row * tile < cz + rz; row++) {
        const z = z0 + row * tile
        const x0 = seeds[3 * i] + wind + row * 19
        for (let x = x0 + tile * Math.ceil((cx - rx - x0) / tile); x < cx + rx; x += tile) {
          positions.setXYZ(n++, x, y, z)
          if (streaks) positions.setXYZ(n++, x + 0.04, y + 0.27, z)
        }
      }
    }
    geometry.setDrawRange(0, n)
    positions.clearUpdateRanges()
    if (n) positions.addUpdateRange(0, n * 3)
    positions.needsUpdate = true
  }
}
