import { ink, snow, mint, gold, pink, blue, move, use, random } from './cabinet.js'
import { tr } from './locale.js'
const food = ['Egg', 'Chili', 'Leek']
const colors = [gold, pink, mint]
const art = [
  ['..www..', '.wwwww.', 'wwwwwww', 'wwcccww', 'wwcccww', '.wwwww.', '..www..'],
  ['.....gg', '....gg.', '...ccc.', '..cwwc.', '..ccc..', '.ccc...', 'cc.....'],
  ['g.g.c..', 'gcgcc..', '.gcgc..', '..gc...', '..ww...', '..ww...', '..ww...'],
  ['.......', '..gwwc.', 'ccgwccc', 'wwwwwww', '.ccccc.', '.ccccc.', '..www..'],
]
function item(g, x, y, id, s = 3) {
  g.sprite(x, y, art[id], { w: snow, c: colors[id] || pink, g: '#34ad7f' }, s)
}
function shiftOpening(g, name, color, steps, goal, tone, diagram) {
  let phase=0, remaining=2.4, elapsed=0, beat=3
  return {
    key(k){
      if(phase===2)return false
      if(phase===0&&use(k)){
        phase=1
        tone(410)
      }
      return true
    },
    tick(dt){
      elapsed+=dt
      if(phase===2)return false
      if(phase===1){
        remaining=Math.max(0,remaining-dt)
        const next=Math.ceil(remaining)
        if(next!==beat){beat=next;tone(beat?410:730)}
        if(!remaining)phase=2
      }
      return true
    },
    draw(){
      if(phase===2)return false
      g.frame(name,phase===0?'SHIFT BRIEF':'SHIFT START',color,'Enter / Space to start • Esc to leave')
      g.text(goal,240,58,snow,14)
      for(const [i,[label,detail]] of steps.entries()){
        const x=12+i*155, lit=Math.floor(elapsed*1.35)%3===i
        g.tile(x,82,145,99,'#192b3a',lit?color:'#456071')
        g.text(i+1,x+17,99,lit?color:snow,12)
        diagram(i,x+72,113,lit)
        g.text(label,x+72,146,snow,13,'center',132)
        g.text(detail,x+72,166,'#c2d6d3',10,'center',136)
      }
      if(phase===1)g.text(beat,240,226,color,34)
      else g.text('Ready when you are',240,224,color,16)
      return true
    },
  }
}

export function kitchen({ g, keys, tone, finish }) {
  const { tile, box, text } = g,
    p = { x: 236, y: 175, face: 1, walk: 0 }
  const orders = Array.from({ length: 5 }, (_, i) => {
    const a = (i + random(3)) % 3
    return i < 3 ? [a] : [a, (a + 1 + random(2)) % 3]
  })
  let left = 90,
    served = 0,
    held = null,
    chopped = false,
    plate = [],
    pot = -1,
    notice = '',
    flash = 0,
    chops = 0
  const opening=shiftOpening(g,'Ramen Rush',pink,[
    ['Chop toppings','Hit Chop three times'],['Start noodles','Let the pot finish'],['Plate and serve','Match all toppings'],
  ],'Serve five bowls in 90 seconds',tone,(step,x,y,lit)=>{
    if(step===0){
      item(g,x-9,y+3,2,2)
      box(x+3,y-10,15,4,snow)
      box(x+13,y-6,9,4,ink)
    }else if(step===1){
      box(x-14,y-2,28,12,ink)
      box(x-10,y+9,20,3,gold)
      box(x-8,y-10,2,5,lit?snow:gold)
      box(x+2,y-14,2,6,lit?snow:gold)
    }else item(g,x,y,3,3)
  })
  const stations = ['Egg', 'Chili', 'Leek', 'Noodles', 'Chop', 'Assemble', 'Serve', 'Bin']
  const coords = (i) => [66 + (i % 4) * 116, i < 4 ? 97 : 236]
  function near() {
    return stations.findIndex((_, i) => {
      const [x, y] = coords(i)
      return Math.abs(x - p.x) < 54 && Math.abs(y - p.y) < 68
    })
  }
  function hint(str, ok = false) {
    notice = str
    flash = 1.1
    tone(ok ? 720 : 190)
  }
  function interact(i) {
    if (i < 0) return hint('Move closer')
    const order = orders[served]
    if (i === 7) {
      if (held !== null) {
        held = null
        chopped = false
        chops = 0
      } else plate = []
      return hint('Cleared', true)
    }
    if (i === 3 && pot < 0) {
      pot = 4
      return hint('Noodles cooking', true)
    }
    if (i === 6) {
      if (held !== 3) return hint('Bring a finished bowl')
      held = null
      if (++served === 5) return finish(true, '5 / 5  •  ' + Math.ceil(left) + 's')
      return hint('Order served!', true)
    }
    if (i === 4) {
      if (held === null || held === 3 || chopped) return hint('Bring a fresh topping')
      chopped = ++chops === 3
      tone(320 + chops * 130)
      return
    }
    if (i === 5) {
      if (held === null && plate.length === order.length && pot === 0) {
        held = 3
        plate = []
        pot = -1
        return hint('Take it to Serve', true)
      }
      if (held === null && plate.length === order.length)
        return hint(pot < 0 ? 'Start the noodles' : 'Noodles cooking')
      if (!chopped) return hint('Chop toppings first')
      if (!order.includes(held) || plate.includes(held)) return hint('Wrong topping • Use Bin')
      plate.push(held)
      held = null
      chopped = false
      chops = 0
      return hint(plate.length === order.length ? 'E to assemble bowl' : 'Add next topping', true)
    }
    if (i === 3) return hint(pot > 0 ? 'Noodles cooking' : 'Ready at Assemble', true)
    if (held !== null) return hint('Hands full')
    held = i
    tone(530)
  }
  return {
    key(k) {
      if(opening.key(k))return
      if (use(k)) interact(near())
    },
    tick(dt) {
      flash -= dt
      if (opening.tick(dt))return
      if ((left -= dt) <= 0) return finish(false, served + ' / 5')
      if (pot > 0) pot = Math.max(0, pot - dt)
      move(p, keys, dt, [25, 455, 158, 205], 151)
    },
    draw() {
      if(opening.draw())return
      g.frame(
        'Ramen Rush',
        served + ' / 5    ' + Math.ceil(left) + 's',
        pink,
        'WASD / arrows • E at counter • Chop 3× • E again to plate',
      )
      const order = orders[served]
      tile(9, 34, 274, 31, '#412638')
      text('ORDER', 18, 50, gold, 11, 'left')
      order.forEach((v, i) => {
        item(g, 79 + i * 73, 49, v, 2)
        text(food[v], 104 + i * 73, 50, held === 3 || plate.includes(v) ? mint : snow, 11, 'center', 33)
      })
      text('NEXT', 297, 50, blue, 10, 'left')
      orders[served + 1]?.forEach((v, i) => item(g, 353 + i * 24, 49, v, 2))
      item(g, 449, 49, 3, 3)
      for (let i = 0; i < 20; i++)
        for (let j = 0; j < 6; j++) box(i * 24, 96 + j * 24, 23, 23, (i + j) % 2 ? '#593951' : '#50334c')
      const index = near()
      stations.forEach((name, i) => {
        const [x, y] = coords(i),
          c = i === index ? gold : '#99576c'
        tile(x - 54, y - 26, 108, 52, '#372137', c)
        box(x - 49, y - 22, 98, 28, '#865162')
        if (i < 3) item(g, x, y - 8, i)
        if (i === 3) {
          box(x - 15, y - 13, 30, 15, ink)
          box(x - 13, y - 12, 26, 4, gold)
          box(x - 18, y - 8, 36, 3, '#9399ac')
          if (pot > 0)
            for (let j = 0; j < 3; j++) box(x - 10 + j * 9, y - 16 - ((left * 20 + j * 4) % 9), 4, 5, snow)
          if (pot >= 0) box(x - 40, y + 4, 80 * (1 - pot / 4), 3, mint)
        }
        if (i === 4) {
          box(x - 20, y - 16, 40, 17, '#e19457')
          box(x - 10, y - 18, 18, 8, snow)
          box(x + 8, y - 18, 9, 4, ink)
          for (let j = 0; j < 3; j++) box(x - 14 + j * 10, y, 8, 4, j < chops ? mint : ink)
        }
        if (i === 5) {
          item(g, x, y - 8, 3)
          plate.forEach((v, j) => item(g, x - 27 + j * 54, y - 8, v, 2))
        }
        if (i === 6) {
          for (const d of [-1, 1]) g.runner({ x: x + d * 21, y: y + 3, face: d, walk: 0 })
        }
        if (i === 7) {
          box(x - 9, y - 15, 18, 17, ink)
          box(x - 12, y - 19, 24, 4, blue)
          box(x - 4, y - 22, 8, 3, blue)
        }
        text(
          i === 3 && pot >= 0 ? (pot === 0 ? 'Ready' : Math.ceil(pot) + 's') : name,
          x,
          y + 15,
          c === gold ? gold : snow,
          11,
          'center',
          98,
        )
      })
      const hint = held === 3
          ? 'Deliver at Serve'
          : held !== null
            ? chopped
              ? 'Add at Assemble'
              : 'Chop 3×'
            : plate.length === order.length && pot >= 0
              ? 'Plate at Assemble'
              : pot < 0
                ? 'Start noodles at the pot'
                : 'Collect a topping'
      const x = p.x > 240 ? 118 : 362
      tile(x - 102, 151, 204, 26, ink)
      text(flash > 0 ? notice : hint, x, 165, flash > 0 ? gold : mint, 11, 'center', 194)
      g.runner(p, true)
      if (held !== null) {
        item(g, p.x + 15, p.y - 17, held, 2)
        if (chopped) box(p.x + 8, p.y - 9, 14, 3, mint)
      }
    },
  }
}

const lineColors = [blue, gold, pink]
export function dispatch({ g, keys, tone, finish }) {
  const { box, tile, text } = g,
    p = { x: 240, y: 256, walk: 0, face: 1 }
  const switches = [0, 0, 0],
    trains = []
  let clock = 0,
    next = 0,
    sent = 0,
    miss = 0,
    count = 0
  const pad = (i) => 80 + 160 * i
  const near = () => switches.findIndex((_, i) => Math.abs(p.x - pad(i)) < 52)
  function spawn() {
    const lane = count % 3
    trains.push({
      lane,
      goal: count < 3 || random(3) ? 1 - switches[lane] : switches[lane],
      x: 40,
      speed: 45 + count * 2,
    })
    next = clock + Math.max(1.95, 3.8 - count * 0.22)
    count++
  }
  spawn()
  const opening=shiftOpening(g,'Metro Switch',blue,[
    ['Read the train','Look for A or B'],['Reach the switch','Walk across the platform'],['Set the route','Press E before the fork'],
  ],'Route ten trains • The shift ends on three misses',tone,(step,x,y,lit)=>{
    if(step===0){
      box(x-21,y+9,42,3,blue)
      tile(x-16,y-8,29,15,'#2d4457',blue)
      text('B',x+23,y,snow,13)
    }else if(step===1){
      tile(x-17,y-11,34,22,'#1c3947',blue)
      box(x-7,y+1,14,4,lit?mint:blue)
    }else{
      box(x-19,y,19,3,blue)
      for(let j=0;j<7;j++){
        box(x+j*3,y-j,3,2,'#456071')
        box(x+j*3,y+j,3,2,lit?mint:blue)
      }
    }
  })
  return {
    key(k) {
      if(opening.key(k))return
      if (use(k) && near() >= 0) {
        switches[near()] ^= 1
        tone(480 + near() * 135)
      }
    },
    tick(dt) {
      if(opening.tick(dt))return
      clock += dt
      move(p, keys, dt, [25, 455, 254, 254], 188)
      if (clock >= next && count < 10) spawn()
      for (const t of trains) {
        if (t.arrived) continue
        t.x += t.speed * dt
        if (t.x >= 299 && t.route == null) {
          t.route = switches[t.lane]
          tone(t.route === t.goal ? 850 : 145)
        }
        if (t.x >= 429) {
          t.arrived = true
          if (t.route === t.goal) sent++
          else miss++
          if (miss > 2 || sent + miss === 10) return finish(miss <= 2, sent + ' / 10')
        }
      }
    },
    draw() {
      if(opening.draw())return
      g.frame(
        'Metro Switch',
        sent + ' / 10    ' + tr('Misses') + ' ' + miss + ' / 3',
        blue,
        'A / D run • E switch • Match A or B before the fork',
      )
      for (let i = 0; i < 3; i++) {
        const c = lineColors[i],
          y = 60 + 55 * i,
          x = pad(i),
          sel = switches[i]
        tile(5, y - 25, 470, 50, '#152041')
        text(i + 1, 19, y, c, 15)
        for (let j = 32; j < 301; j += 9) box(j, y - 6, 3, 14, '#53607a')
        for (let d of [-4, 4]) box(32, y + d, 268, 2, c)
        for (let r = 0; r < 2; r++) {
          const yy = y + (r ? 12 : -12),
            col = r === sel ? c : '#4d5975'
          for (let j = 0; j < 12; j++) box(299 + j * 4, y + (r ? 1 : -1) * j - 1, 5, 4, col)
          box(347, yy - 1, 94, 4, col)
          tile(441, yy - 10, 28, 19, col)
          text('AB'[r], 455, yy, ink, 13)
        }
        box(297, y - 8, 4, 16, snow)
        tile(x - 56, 207, 112, 56, '#243154', i === near() ? snow : c)
        box(x - 52, 211, 104, 4, c)
        text(i + 1, x - 40, 235, c, 18)
        text('AB'[sel], x + 34, 235, c, 18)
        box(x + 24, 248, 20, 3, c)
      }
      for (const t of trains) {
        if (t.arrived) continue
        const c = t.route == null ? lineColors[t.lane] : t.goal === t.route ? mint : pink
        for (let j = 2; j >= 0; j--) {
          const x = t.x - 24 * j
          if (x < 26) continue
          const y = 60 + 55 * t.lane + Math.min(12, Math.max(0, (x - 299) / 4)) * (t.route ? 1 : -1)
          tile(x - 20, y - 9, 22, 17, c)
          box(x - 17, y - 5, 16, 6, ink)
          box(x - 10, y - 5, 2, 6, c)
          if (!j) {
            tile(x + 4, y - 12, 23, 22, t.route == null ? snow : c)
            text('AB'[t.goal], x + 15, y, ink, 15)
          }
        }
      }
      g.runner(p)
    },
  }
}
