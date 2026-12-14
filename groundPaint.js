import { DataTexture, NearestFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'

export const groundTileMetres = 64

function hash(x, y, seed) {
  const bits = Math.imul(x + seed, 0x9e3779b1) ^ Math.imul(y - seed, 0x85ebca77)
  const mixed = Math.imul(bits ^ (bits >>> 16), 0x7feb352d)
  return ((mixed ^ (mixed >>> 15)) >>> 24) / 255
}

function sediment(x,z,spacing,period,seed) {
  const u=(x%spacing)/spacing, v=(z%spacing)/spacing
  const tx=u*u*(3-2*u), tz=v*v*(3-2*v)
  const a=Math.floor(x/spacing), b=Math.floor(z/spacing)
  const nextX=(a+1)%period, nextZ=(b+1)%period
  const upper=hash(a,b,seed)*(1-tx)+hash(nextX,b,seed)*tx
  const lower=hash(a,nextZ,seed)*(1-tx)+hash(nextX,nextZ,seed)*tx
  return upper*(1-tz)+lower*tz
}

// Each 12.5 cm texel holds asphalt aggregate, repairs, stone and sediment.
// Bake the repeat once. The floor samples all four masks in one lookup.
export function groundPaint() {
  const size = 512
  const data = new Uint8Array(size * size * 4)
  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      const i = (z * size + x) * 4
      const grit = hash(x, z, 17)
      const aggregate = hash(x >> 1, z >> 1, 29)
      data[i] = 45 + grit * 118 + aggregate * 48

      const repairX = x >> 5, repairZ = z >> 5
      const variation = hash(repairX, repairZ, 53)
      const u = (x & 31) - 16 + Math.floor(hash(repairX, repairZ, 89) * 9) - 4
      const v = (z & 31) - 16 + Math.floor(hash(repairX, repairZ, 97) * 9) - 4
      const patchDistance = Math.max(Math.abs(u) - (6 + Math.floor(variation * 5)), Math.abs(v) - 5)
      let repair = 128
      if (variation > .7 && patchDistance <= 0) {
        repair = patchDistance === 0 ? 49 : 166 + (aggregate - .5) * 36
      } else if (variation < .22 && Math.abs(v) < 11 && u === Math.floor(v / 3) + ((v + 16) >> 2) % 2) {
        repair = 62
      }
      data[i + 1] = repair

      const pebble = hash(x >> 2, z >> 2, 107)
      const chip = pebble>.73 && grit>.40
      data[i + 2] = 44 + (chip ? 142 : 45) + grit * 51
      const broad=sediment(x,z,32,size/32,113)
      const fine=sediment(x,z,8,size/8,127)
      data[i + 3] = 24 + broad*131 + fine*72
    }
  }
  const tile = new DataTexture(data, size, size)
  tile.wrapS = tile.wrapT = RepeatWrapping
  tile.magFilter = NearestFilter
  tile.minFilter = LinearMipmapLinearFilter
  tile.generateMipmaps = true
  tile.needsUpdate = true
  return tile
}
