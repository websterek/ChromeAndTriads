export const pixelFamily = '"Kowloon Pixel", monospace'

export function canvasPixelFont(size) {
  // At 8px each drawn square occupies one logical canvas pixel.
  return Math.max(8, Math.round(size / 8) * 8) + 'px ' + pixelFamily
}
