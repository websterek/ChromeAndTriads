// One detail unit for painted surfaces and authored voxel meshes, in metres.
// Larger forms can occupy several cells. Keep mirrored parts symmetric.
export const unit = 0.04
export const shellUnit = unit * 2
export const snap = x => Math.sign(x) * Math.round(Math.abs(x) / unit) * unit

// One sample always covers an integer square of display pixels. Only the
// outermost row/column may be clipped when the window isn't an exact multiple.
export function pixelGrid(width, height, fine, extra = 0) {
  const fineScale = Math.max(1, Math.round(Math.max(width / 640, height / 360)))
  const scale = (fine ? fineScale : Math.max(fineScale + 1, Math.round(Math.max(width / 480, height / 270)))) + extra
  return { scale, width: Math.ceil(width / scale), height: Math.ceil(height / scale) }
}
