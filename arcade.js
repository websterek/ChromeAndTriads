import { cabinet } from './cabinet.js'
import { kitchen, dispatch } from './shifts.js'
import { memory as cards, studio, power as circuit } from './puzzles.js'
export const lockPosition = (phase, step) => 1 - Math.abs(1 - ((phase + (step % 2)) % 2))

export function arcade(context) {
  const { menu, panel, earn, hub } = context
  function result(name, retry, won, detail = '', prize = 0) {
    if (won && prize) earn(prize)
    menu(
      name,
      (won ? 'Complete' : 'Try again') + (won && prize ? '　+₡' + prize : '') + '<br>' + detail,
      [
        ['Play again', retry],
        ['Play Mini Games', hub],
      ],
      'arcade',
    )
  }
  function game(name, factory, prize = 0) {
    function start() {
      cabinet(context, name, factory, (won, detail) => result(name, start, won, detail, prize))
    }
    return start
  }
  const metro = game('Metro Switch', dispatch, 100)
  const ramen = game('Ramen Rush', kitchen, 150)
  const memory = game('Memory game', cards, 75)
  const power = game('Power bypass', circuit)
  const song = game('The missing beat', studio())
  const bypass = done => cabinet(context, 'Power bypass', circuit, done)
  const refrain = (done) => cabinet(context, 'The missing beat', studio([1, 3, 2, 3]), done)
  function link() {
    let count = 0
    function lock() {
      let phase = 0,
        cursor = 0
      const center = (count % 2 ? 0.24 : 0.68) + Math.random() * 0.1
      menu(
        'Link timing',
        'Tap each time the line crosses cyan<br>' +
          count +
          ' / 3' +
          '<div class="signal-track"><i style="left:' +
          (center - 0.118) * 100 +
          '%"></i><b id="signal-line"></b></div>',
        [
          [
            'Space',
            () => {
              if (Math.abs(cursor - center) > 0.118) return result('Link timing', link, false, count + ' / 3')
              if (++count === 3) return result('Link timing', link, true, '3 / 3')
              lock()
            },
          ],
        ],
        'arcade',
      )
      panel.tick = (dt) => {
        phase += dt * 1.04 * (1 + count * 0.105)
        cursor = lockPosition(phase, count)
        document.getElementById('signal-line').style.left = cursor * 100 + '%'
      }
      panel.hotkeys = ' '
    }
    lock()
  }
  const pairs = (name,done) => cabinet(context,name,cards,done)
  return { pairs, metro, ramen, memory, link, power, song, refrain, bypass }
}
