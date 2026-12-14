import { ink, snow, mint, gold, pink, blue, violet, cursor, use, random } from './cabinet.js'
import { tr } from './locale.js'
const icons = [
  ['...c...', '..cc...', '.ccc...', 'ccccccc', '...ccc.', '...cc..', '...c...'],
  ['..www..', '.wcccw.', 'wcccccw', 'wcwcwcw', 'wcccccw', '.wcccw.', '..www..'],
  ['.cc.cc.', 'ccccccc', 'ccccccc', '.ccccc.', '..ccc..', '...c...'],
  ['c.....c', 'cc...cc', 'ccccccc', 'cwcccwc', 'cccwccc', '.ccccc.'],
  ['..cccc.', '..c..c.', '..c..c.', '..c..c.', 'ccc.ccc', 'ccc.ccc'],
  ['..ccc..', '.ccccc.', 'ccccccc', 'cwcccwc', 'ccccccc', 'c.c.c.c'],
  ['...c...', '..cwc..', '.cwwwc.', 'ccccccc', '.ccccc.', '..ccc..', '...c...'],
  ['....w.w', '...w.w.', '..cccc.', 'ccccccc', '.wwwww.', '..ccc..'],
]
const shades = [gold, blue, pink, mint, violet, '#ff8849', '#a4e969', '#f4a7dc']
export function memory({ g, finish, tone }) {
  const deck = Array.from({ length: 16 }, (_, i) => i % 8)
  for (let i = 15; i > 0; i--) {
    const j = random(i + 1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const found = new Set()
  let selected = 0,
    open = [],
    preview = 0,
    ready = false,
    delay = 0,
    turns = 0,
    flipTime = 0
  function reveal() {
    ready = true
    preview = 5
    tone(530)
  }
  function flip(i) {
    if (delay || preview || found.has(i) || open.includes(i)) return
    selected = i
    open.push(i)
    flipTime = 0.14
    tone(300 + deck[i] * 60)
    if (open.length === 2) {
      turns++
      delay = 0.72
    }
  }
  return {
    key(k) {
      if(!ready){if(use(k))reveal();return}
      selected = cursor(selected, k, 4, 4)
      if (use(k)) flip(selected)
    },
    tap(x, y) {
      if(!ready){reveal();return}
      const i = Math.floor((x - 60) / 90),
        j = Math.floor((y - 35) / 59)
      if (i >= 0 && i < 4 && j >= 0 && j < 4) flip(i + j * 4)
    },
    tick(dt) {
      if(!ready)return
      flipTime = Math.max(0, flipTime - dt)
      preview = Math.max(0, preview - dt)
      if (delay > 0 && (delay = Math.max(0, delay - dt)) === 0) {
        if (deck[open[0]] === deck[open[1]]) {
          open.forEach((i) => found.add(i))
          tone(940)
        } else tone(165)
        open = []
        if (found.size === 16 || turns === 20)
          finish(found.size === 16, found.size / 2 + ' / 8   •   ' + tr('Turns') + ' ' + turns)
      }
    },
    draw() {
      g.frame(
        'Memory game',
        found.size / 2 + ' / 8     ' + tr('Turns') + ' ' + turns + ' / 20',
        violet,
        !ready ? 'Press Enter, Space or click to reveal the board' : preview ? 'Memorize the pairs' : 'Click or move with arrows • Space flips a card',
      )
      if(!ready){
        g.tile(68,73,344,142,'#2d2850',violet)
        g.text('Find eight pairs',240,107,violet,20)
        g.text('You have five seconds to memorize the board.',240,150,snow,12)
        g.text('Match the cards in 20 turns or fewer.',240,177,mint,12)
        return
      }
      if (preview) g.box(0, 27, (480 * preview) / 5, 3, snow)
      deck.forEach((v, i) => {
        const x = 64 + (i % 4) * 90,
          y = 37 + Math.floor(i / 4) * 59,
          up = preview || open.includes(i) || found.has(i)
        const c = found.has(i) ? mint : up ? shades[v] : '#7561bd'
        if (i === open.at(-1) && flipTime > 0) {
          const half = Math.round(40 * Math.abs(1 - flipTime / 0.07))
          g.tile(x + 39 - half, y, 4 + 2 * half, 52, flipTime > 0.07 ? '#382e77' : '#211d42', c)
          return
        }
        g.tile(
          x,
          y,
          82,
          52,
          found.has(i) ? '#113d43' : up ? '#211d42' : '#382e77',
          i === selected && !preview ? snow : c,
        )
        if (up) {
          g.sprite(x + 41, y + 26, icons[v], { w: snow, c }, 5)
          if (found.has(i)) g.text('✓', x + 70, y + 11, mint)
        } else {
          for (let j = 0; j < 7; j++)
            for (let k = 0; k < 4; k++)
              g.box(x + 8 + j * 10, y + 8 + k * 10, 6, 6, (j + k) % 2 ? '#594799' : '#4b3985')
          g.tile(x + 30, y + 14, 22, 22, '#251c53', violet)
          g.text('?', x + 41, y + 26, snow, 14)
        }
      })
    },
  }
}

// The story uses Rill's four notes. Free play adds rests and a second bar.
export function studio(pattern) {
  return ({ g, music, finish, tone }) => {
    const target =
      pattern || Array.from({ length: 8 }, (_, i) => (i % 4 === 3 && random(2) ? 0 : 1 + random(3)))
    const notes = target.map(() => 0),
      n = notes.length,
      w = 384 / n
    const colors = [ink, blue, mint, pink],
      commands = ['R  Listen', 'P  Play mix', 'C  Clear', 'Enter  Send']
    let col = 0,
      row = 1,
      playing,
      head = -1,
      phase = 0,
      feedback = false
    function play(source) {
      playing = source
      head = -1
      phase = 0
    }
    play(target)
    function write(v) {
      playing = null
      feedback = false
      notes[col] = v
      if (v) music.play([v])
    }
    function command(i) {
      if (i === 0) play(target)
      if (i === 1) play(notes)
      if (i === 2) {
        notes.fill(0)
        feedback = false
        playing = null
        col = 0
      }
      if (i === 3) {
        if (notes.every((v, i) => v === target[i])) return finish(true)
        feedback = true
        tone(175)
        play(notes)
      }
    }
    return {
      key(k) {
        if (['KeyR', 'KeyP', 'KeyC', 'Enter'].includes(k))
          return command(['KeyR', 'KeyP', 'KeyC', 'Enter'].indexOf(k))
        if (/^Digit[0-3]$/.test(k)) {
          write(+k.at(-1))
          col = (col + 1) % n
          return
        }
        if (use(k)) return write(notes[col] === 3 - row ? 0 : 3 - row)
        const i = cursor(row * n + col, k, n, 3)
        col = i % n
        row = Math.floor(i / n)
      },
      tap(x, y) {
        if (y >= 225 && y < 264) return command(Math.floor(x / 120))
        if (x < 76 || x >= 460 || y < 78 || y >= 204) return
        col = Math.floor((x - 76) / w)
        row = Math.floor((y - 78) / 42)
        write(notes[col] === 3 - row ? 0 : 3 - row)
      },
      tick(dt) {
        if (!playing) return
        phase -= dt
        while (phase <= 0) {
          if (++head === n) {
            playing = null
            return
          }
          phase += 0.36
          music.drum(head)
          if (playing[head]) music.play([playing[head]])
        }
      },
      draw() {
        const { box, tile, text } = g
        g.frame(
          'The missing beat',
          playing === target
            ? 'LISTEN'
            : playing
              ? 'YOUR MIX'
              : feedback
                ? 'Fix the red beats'
                : 'Rebuild the loop',
          mint,
          'Click grid • 1–3 notes • 0 rest • R listen • Enter send',
        )
        for (let i = 0; i < 3; i++) text(['High', 'Mid', 'Low'][i], 37, 98 + i * 42, colors[3 - i])
        notes.forEach((v, i) => {
          const x = 76 + i * w,
            lit = playing && head === i
          text(i + 1, x + w / 2, 59, lit ? gold : snow, 13)
          if (i % 4 === 0) box(x - 3, 42, 2, 163, violet)
          for (let j = 0; j < 3; j++) {
            const c = colors[3 - j],
              on = playing !== target && v === 3 - j,
              ref = lit && playing[head] === 3 - j
            tile(
              x + 2,
              78 + j * 42,
              w - 5,
              36,
              ref ? snow : on ? c : lit ? '#37576b' : '#242d50',
              col === i && row === j ? gold : undefined,
            )
            if (ref || on)
              for (let k = 0; k < 5; k++)
                box(x + w / 2 - 11 + k * 5, 94 + j * 42 - (k % 3) * 3, 3, 6 + (k % 3) * 5, ink)
          }
          if (feedback) box(x + 2, 207, w - 5, 5, v === target[i] ? mint : pink)
        })
        if (playing) box(76 + (head + 1 - phase / 0.36) * w, 40, 2, 165, gold)
        commands.forEach((s, i) => {
          tile(i * 120 + 6, 226, 108, 33, i === 3 ? mint : '#283761')
          text(s, i * 120 + 60, 243, i === 3 ? ink : snow, 11, 'center', 100)
        })
      },
    }
  }
}

export function power({ g, finish, tone }) {
  // Generate each board by making legal moves from black.
  const masks = Array.from({ length: 16 }, (_, i) =>
    [i, i - 4, i + 4, i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1].reduce(
      (m, j) => (j >= 0 && j < 16 ? m | (1 << j) : m),
      0,
    ),
  )
  let stage = 0,
    board = 0,
    selected = 5,
    history = [],
    moves = 0,
    flash = 0
  function deal() {
    stage++
    history = []
    const pool = masks.slice()
    for (let i = 0; i < stage + 1; i++) board ^= pool.splice(random(pool.length), 1)[0]
  }
  deal()
  function toggle(i) {
    board ^= masks[i]
    history.push(i)
    moves++
    flash = 0.2
    tone(board ? 420 : 910)
    if (!board) {
      if (stage === 3) return finish(true, '3 / 3  •  ' + tr('Turns') + ' ' + moves)
      deal()
    }
  }
  return {
    key(k) {
      selected = cursor(selected, k, 4, 4)
      if (k === 'KeyZ' && history.length) board ^= masks[history.pop()]
      if (use(k)) toggle(selected)
    },
    tap(x, y) {
      const i = Math.floor((x - 128) / 56),
        j = Math.floor((y - 38) / 56)
      if (i >= 0 && i < 4 && j >= 0 && j < 4) toggle((selected = i + j * 4))
    },
    tick(dt) {
      flash = Math.max(0, flash - dt)
    },
    draw() {
      g.frame(
        'Power bypass',
        stage + ' / 3     ' + tr('Turns') + ' ' + moves,
        gold,
        'Black out all circuits • Click or Space flips a cross • Z undo',
      )
      masks.forEach((_, i) => {
        const x = 131 + (i % 4) * 56,
          y = 41 + Math.floor(i / 4) * 56,
          on = board & (1 << i)
        if (i % 4 !== 3) g.box(x + 50, y + 22, 6, 6, on ? gold : '#374068')
        if (i < 12) g.box(x + 22, y + 50, 6, 6, on ? gold : '#374068')
        g.tile(
          x,
          y,
          50,
          50,
          on ? '#844631' : '#172544',
          selected === i ? snow : masks[selected] & (1 << i) ? blue : undefined,
        )
        g.sprite(
          x + 25,
          y + 25,
          icons[0],
          { c: on ? gold : '#495c77' },
          flash && history.at(-1) === i ? 5 : 4,
        )
      })
    },
  }
}
