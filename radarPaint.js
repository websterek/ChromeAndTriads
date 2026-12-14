// Shapes are drawn in backing-canvas pixels so the maps can enlarge them
// with nearest-neighbor sampling, independently of the rotating map.
const arrows = [
  ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '##...##'],
  ['...####', '....###', '..#####', '.######', '#####.#', '####..#', '.##....'],
]

export function radarPulse(ctx,x,z,phase) {
  const radius=6+phase
  ctx.save()
  ctx.resetTransform()
  ctx.globalAlpha=1-phase*.19
  ctx.fillStyle='#78ffdf'
  for(const dx of [-1,1])for(const dz of [-1,1]){
    const left=x+dx*radius, top=z+dz*radius
    ctx.fillRect(left-(dx>0?2:0),top,3,1)
    ctx.fillRect(left,top-(dz>0?2:0),1,3)
  }
  ctx.restore()
}

export function radarArrow(ctx, xCenter, zCenter, angle) {
  const heading = (Math.round(angle / (Math.PI / 4)) % 8 + 8) % 8
  const bitmap = arrows[heading % 2]
  ctx.save()
  ctx.resetTransform()
  for (const outline of [true, false]) {
    ctx.fillStyle = outline ? '#071321' : '#9af4e7'
    for (let row = 0; row < bitmap.length; row++)
      for (let column = 0; column < bitmap[row].length; column++) {
        if (bitmap[row][column] !== '#') continue
        let x = column - 3, z = row - 3
        for (let i = 0; i < Math.floor(heading / 2); i++) [x, z] = [-z, x]
        const pad = Number(outline)
        ctx.fillRect(xCenter + x - pad, zCenter + z - pad, 1 + pad * 2, 1 + pad * 2)
      }
  }
  ctx.restore()
}

export function mapPixel(ctx, point) {
  const { a, b, c, d, e, f } = ctx.getTransform()
  return {
    x: Math.round(a * point.x + c * point.z + e),
    z: Math.round(b * point.x + d * point.z + f),
  }
}

export function radarMarker(ctx, point, color, radius, diamond = false) {
  const { x, z } = mapPixel(ctx, point)
  const size = Math.max(1, Math.round(radius * 2))
  ctx.save()
  ctx.resetTransform()
  ctx.fillStyle = color
  if (diamond) {
    const half = Math.floor(size / 2)
    for (let row = -half; row <= half; row++) {
      const span = half - Math.abs(row)
      ctx.fillRect(x - span, z + row, span * 2 + 1, 1)
    }
  } else ctx.fillRect(x - Math.floor(size / 2), z - Math.floor(size / 2), size, size)
  ctx.restore()
}
