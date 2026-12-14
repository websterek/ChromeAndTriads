import * as T from 'three'

export const clubs = [
  ['Lucky Nine', '#ff295a', '#ffcf44', '#fff1cb'],
  ['Moon Rabbit', '#673aff', '#34ffef', '#dbfaff'],
  ['Hot Springs', '#ff40ac', '#8fff40', '#ff9db4'],
  ['Red Oni', '#ff5221', '#fff035', '#e6334e'],
]

// One articulated sign per club, shared by every branch.
export function makeSigns(voxels) {
  return clubs.map(([, paint, trim, shell], id) => {
    const navy = '#150e30',
      light = '#fffce3',
      gold = '#ffa125'
    const head = voxels(0.135, (f) => {
      for (let y = -10; y < 10; y++) {
        const w = 14 - Math.max(0, Math.abs(y) - 6)
        const d = 9 - Math.max(0, Math.abs(y) - 5)
        f(-w, y, -d, w * 2, 1, d * 2, shell)
        if (y < -7) f(-w, y, d - 1, 2 * w, 1, 1, paint)
      }
      f(-11, -4, 8, 22, 8, 2, navy)
      f(-8, -5, 8, 16, 10, 1, navy)
      f(-3, -8, 8, 6, 3, 2, light)
      f(-1, -6, 10, 2, 2, 1, paint)
      f(-10, -11, -4, 20, 2, 8, paint)
      f(-3, -13, 4, 6, 5, 3, gold)
      f(-2, -12, 7, 4, 3, 1, trim)
      f(-1, -12, 8, 2, 1, 1, navy)
      for (const s of [-1, 1]) {
        const side = (x, y, z, w, h, d, c) => f(s > 0 ? x : -x - w, y, z, w, h, d, c)
        side(10, -6, 7, 3, 2, 2, paint)
        side(13, -3, -4, 2, 7, 8, navy)
        side(15, -2, -3, 1, 5, 6, trim)
        if (id === 0) {
          for (let j = 0; j < 9; j++) {
            side(4 + j, 7 + j, -4, 10 - j, 1, 7, shell)
            if (j < 6) side(6 + j, 8 + j, 3, 7 - j, 1, 1, paint)
          }
          for (let j = 0; j < 3; j++) side(10, -2 - j * 2, 9, 7, 1, 1, gold)
          side(1, 6, 3, 2, 3, 4, gold)
        } else if (id === 1) {
          for (let j = 0; j < 16; j++) {
            const x = 4 + Math.floor(j / 4)
            side(x, 7 + j, -4, j > 13 ? 4 : 6, 1, 6, shell)
            if (j < 14) side(x + 1, 7 + j, 2, 3, 1, 1, paint)
          }
        } else if (id === 2) {
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 8; j++) {
              side(12 + j, i * 6 - 7 + Math.round(j * (i - 1) * 0.65), 0, 1, 3, 4, paint)
              if (j % 2) side(12 + j, i * 6 - 6 + Math.round(j * (i - 1) * 0.65), 1, 1, 4, 2, trim)
            }
        } else {
          for (let j = 0; j < 11; j++)
            side(6 + Math.floor(j * 0.65), 7 + j, -3, 6 - Math.floor(j * 0.5), 1, 6, gold)
          for (let j = 0; j < 4; j++) side(3 + j * 2, 2 + j, 10, 3, 2, 2, light)
          side(4, -8, 9, 2, 4, 2, light)
        }
      }
    })
    const eyes = voxels(0.135, (f) => {
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          f(s * 6 + i - 2, id === 3 ? 0 : 1 - Math.abs(i - 1), 10, 1, id === 3 ? 2 : 1, 1, trim)
          if (id === 1 || id === 2) f(s * 6 - 1, -2, 10, 2, 4, 1, light)
        }
    })
    head.add(eyes)
    const paw = voxels(0.135, (f) => {
      f(-3, 0, -3, 6, 10, 6, shell)
      f(-4, 6, -3, 8, 5, 6, shell)
      for (let i = -1; i <= 1; i++) f(i * 2 - 1, 9, 3, 1, 2, 1, paint)
      f(-2, 6, 3, 4, 2, 1, paint)
      f(-4, 1, -4, 8, 2, 8, trim)
    })
    paw.position.set(2.16, -1.35, 0.96)
    head.add(paw)
    return head
  })
}
