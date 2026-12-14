import * as T from 'three'
import { canvasPixelFont } from './pixelType.js'

const fontReady = Promise.resolve().then(() => document.fonts?.load(canvasPixelFont(8))).catch(() => [])
const mask = document.createElement('canvas')
const glyphs = mask.getContext('2d', { willReadFrequently: true })

export function signTexture(label, aspect, color, background) {
  const face = document.createElement('canvas')
  const texture = new T.CanvasTexture(face)
  texture.colorSpace = T.SRGBColorSpace
  texture.magFilter = T.NearestFilter
  texture.minFilter = T.NearestMipmapNearestFilter

  const vertical = aspect < 1
  const letters = Array.from(label)
  const fontSize = letters.some(letter => letter.codePointAt(0) > 255) ? 16 : 8
  const font = canvasPixelFont(fontSize)
  function paint() {
    glyphs.font = font
    const advance = value => Math.ceil(glyphs.measureText(value)?.width ?? value.length * (fontSize - 2))
    const height = fontSize + 4
    // Fit the whole line at native glyph size. The plane sets its physical
    // proportions without Canvas maxWidth resampling each glyph.
    face.width = mask.width = vertical ? height : Math.max(advance(label) + 6, Math.round(height * aspect))
    face.height = mask.height = vertical ? Math.max(letters.length * fontSize + 5, Math.round(height / aspect)) : height
    glyphs.font = font
    glyphs.textAlign = 'left'
    glyphs.textBaseline = 'middle'
    glyphs.fillStyle = color
    if (vertical) {
      const top = Math.floor((face.height - letters.length * fontSize) / 2)
      letters.forEach((letter, i) => glyphs.fillText(letter, Math.floor((face.width - advance(letter)) / 2), top + i * fontSize + fontSize / 2))
    } else glyphs.fillText(label, Math.floor((face.width - advance(label)) / 2), Math.floor(face.height / 2))
    const pixels = glyphs.getImageData(0, 0, mask.width, mask.height)
    if (pixels) {
      for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] >= 100 ? 255 : 0
      glyphs.putImageData(pixels, 0, 0)
    }

    const ctx = face.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = background
    ctx.fillRect(0, 0, face.width, face.height)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, face.width, 1)
    ctx.fillRect(0, face.height - 1, face.width, 1)
    ctx.fillRect(0, 0, 1, face.height)
    ctx.fillRect(face.width - 1, 0, 1, face.height)
    ctx.drawImage(mask, 0, 0)
    texture.needsUpdate = true
  }
  paint()
  fontReady.then(fonts => { if (fonts?.length) paint() })
  return texture
}
