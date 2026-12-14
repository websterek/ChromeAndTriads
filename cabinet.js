import { canvasPixelFont } from './pixelType.js'
import { tr } from './locale.js'
export const ink = '#0b1026',
  snow = '#fff6d8',
  mint = '#5dffd0',
  gold = '#ffcb59',
  pink = '#ff6289',
  blue = '#55cdff',
  violet = '#ba94ff'
export const random = (n) => Math.floor(Math.random() * n)
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const use = (key) => ['KeyE', 'Space', 'Enter'].includes(key)
export function cursor(i, k, w, h) {
  const step =
    { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -w, KeyW: -w, ArrowDown: w, KeyS: w }[k] || 0
  return (i + step + w * h) % (w * h)
}
export function move(p, keys, dt, bounds, speed) {
  const down = (a, b) => Number(keys.has(a) || keys.has(b))
  let x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
    y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
  const s = (speed * dt) / Math.max(1, Math.hypot(x, y))
  p.x = clamp(p.x + x * s, bounds[0], bounds[1])
  p.y = clamp(p.y + y * s, bounds[2], bounds[3])
  p.walk = x || y ? p.walk + dt * 13 : 0
  if (x) p.face = x
}
// Logical pixels stay fixed at every display size.
export function graphics(ctx) {
  function box(x, y, w, h, c) {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function text(str, x, y, c = snow, size = 11, align = 'center', max = 464) {
    ctx.fillStyle = c
    ctx.font = canvasPixelFont(size)
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillText(tr(String(str)), Math.round(x), Math.round(y), max)
  }
  function tile(x, y, w, h, c, edge) {
    box(x, y + 3, w, h, '#070d1d')
    box(x, y, w, h, edge || c)
    box(x + 2, y + 2, w - 4, h - 4, c)
  }
  function sprite(x, y, rows, colors, s = 2) {
    rows.forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (colors[v]) box(x + (i - row.length / 2) * s, y + (j - rows.length / 2) * s, s, s, colors[v])
      }),
    )
  }
  function runner(p, chef = false) {
    const { x, y } = p,
      c = chef ? pink : blue
    const step = Math.round(Math.sin(p.walk) * 3)
    box(x - 12, y - 2, 24, 5, '#111731')
    for (const d of [-1, 1]) box(x + d * 5 - 3, y - 6 + d * step, 6, 6, ink)
    box(x - 9, y - 16, 18, 11, c)
    box(x - 6, y - 15, 12, 10, chef ? snow : '#38478e')
    box(x - 10, y - 26, 20, 13, ink)
    box(x - 7 + p.face * 2, y - 22, 14, 5, mint)
    for (const d of [-1, 1]) {
      box(x - 1 + p.face * 2 + d * 4, y - 22, 2, 4, ink)
      box(x - 2 + d * 10, y - 12 - d * step, 5, 6, gold)
    }
    box(x - 10, y - 30, 20, 6, chef ? snow : c)
    if (chef) box(x - 13, y - 35, 26, 8, snow)
    else box(x - 6, y - 27, 19, 3, ink)
  }
  function frame(name, score, accent, help) {
    box(0, 0, 480, 300, ink)
    for (let i = 0; i < 480; i += 24) box(i, 30, 1, 242, '#171f3d')
    for (let j = 30; j < 272; j += 24) box(0, j, 480, 1, '#171f3d')
    box(0, 0, 6, 26, accent)
    text(name, 14, 14, accent, 14, 'left', 198)
    text(score, 468, 14, snow, 12, 'right', 250)
    box(0, 27, 480, 2, accent)
    text(help, 240, 287, snow, 11)
  }
  return { box, text, tile, sprite, runner, frame }
}
export function cabinet({ menu, panel, keys, music, tone }, name, factory, done) {
  menu(name, '', [], 'cabinet')
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 300
  canvas.setAttribute('aria-label', tr(name))
  const g = graphics(canvas.getContext('2d'))
  panel.querySelector('.menu-body').append(canvas)
  let ended = false
  const finish = (...result) => {
    if (ended) return
    ended = true
    const back = panel.gamePage
    panel.close()
    keys.clear()
    done(...result)
    if (back && panel.open) panel.gamePage = true
  }
  const game = factory({ g, finish, keys, music, tone })
  panel.cabinet = game
  panel.tick = (dt) => {
    if (ended) return
    game.tick?.(dt)
    if (!ended) game.draw()
  }
  canvas.onpointerdown = (e) => {
    const r = canvas.getBoundingClientRect()
    music.unlock()
    game.tap?.(((e.clientX - r.left) * 480) / r.width, ((e.clientY - r.top) * 300) / r.height)
  }
  panel.tick(0)
}
