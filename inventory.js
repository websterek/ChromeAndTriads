import { supply } from './gear.js'
import { arsenal } from './armory.js'
import { cells, hands, width, occupant } from './packing.js'
import { looks } from './retail.js'
import { icon } from './menus.js'
import { tr, trHTML } from './locale.js'

const gear = (id) => supply(id) || arsenal.find((item) => item.id === id)
const handName = (hand) => (hand === 'left' ? 'Left hand' : 'Right hand')

export function createInventory({ data, armory, menu, panel, heal, directory, hull, consume, currency }) {
  const { pack } = armory
  function open(selected = null, message = '') {
    const layout = pack.contents(),
      access = pack.canStore()
    const reserve = Object.keys(layout).filter((id) => layout[id] === 'locker')
    const options = [],
      tiles = []
    const chosen = gear(selected),
      active = gear(data.equipped)
    function button(label, action, content = label, cls = '', style = '', id = null, target = null) {
      options.push([label, action])
      tiles.push({ content, id, target, label })
      return '<div data-action-slot class="' + cls + '" style="' + style + '"></div>'
    }
    function transfer(id, target) {
      const error = pack.move(id, target)
      open(error ? id : null, error)
    }
    function slot(pos, id, style = '') {
      const hand = hands.includes(pos),
        item = gear(id),
        current = hand && pos === data.activeHand
      const title = hand ? handName(pos) : pos === 'locker' ? 'Locker' : 'Cell ' + (pos + 1)
      const name = item?.name || 'Empty'
      const content =
        '<small>' +
        (hand
          ? title + (current ? ' • Active' : '')
          : item
            ? (arsenal.indexOf(item) >= 0 && arsenal.indexOf(item) < 6
                ? '[' + (arsenal.indexOf(item) + 1) + ']　'
                : '') +
              width(id) +
              '×1'
            : title) +
        '</small>' +
        (item ? icon(item.icon) + '<strong>'+name+'</strong>' : '<span class="kit-empty">Empty</span>')
      return button(
        title + ' / ' + name,
        () => {
          if (selected && selected !== id && !(pos==='locker' && layout[selected]==='locker')) return transfer(selected, pos)
          if (hand) {
            if (id) pack.select(id)
            else if (!current) pack.switchHand()
          }
          open(selected === id ? null : id)
        },
        content,
        'kit-slot ' +
          (current ? 'live ' : '') +
          (id && id === selected ? 'picked ' : '') +
          (item ? 'filled' : ''),
        style,
        id,
        pos,
      )
    }
    const equipped =
      slot('right', occupant(layout, 'right')) +
      button(
        'Clothing',
        () => directory('Clothing'),
        icon('shirt') + '<strong>Outfit</strong><small>' + looks[data.look][0] + '</small>',
        'kit-look',
      ) +
      slot('left', occupant(layout, 'left'))
    const cell = button(
      'Repair cell',
      heal,
      icon('bolt') + (data.cell ? 'Use repair cell [H] • +55 hull' : 'No repair cell'),
    )
    const used = cells.filter((i) => occupant(layout, i)).length
    const grid = cells
      .map((i) => {
        const id = occupant(layout, i)
        if (id === 'parcel') {
          const parcel = pack.cargo()
          return button(
            parcel.name,
            () => open(null, parcel.status() + ' → ' + parcel.destination),
            '<small>Quest cargo</small>' + icon('parcel') + '<strong>' + parcel.name + '</strong>',
            'kit-slot kit-parcel',
            'grid-column:' + ((i % 3) + 1) + ';grid-row:' + (1 + Math.floor(i / 3)),
          )
        }
        if (id && layout[id] !== i) return ''
        return slot(
          i,
          id,
          'grid-column:' + ((i % 3) + 1) + ' / span ' + width(id) + ';grid-row:' + (1 + Math.floor(i / 3)),
        )
      })
      .join('')
    const locker = access ? reserve.map((id) => slot('locker', id)).join('') : ''
    const info = chosen || active
    let controls = button(
      'Switch hands',
      () => {
        pack.switchHand()
        open()
      },
      'Switch hands [7]',
    )
    if (supply(selected) && Number.isInteger(layout[selected]))
      controls += button('Use item', () => consume(selected))
    if (selected && !Number.isInteger(layout[selected]))
      controls += button('Stow', () => transfer(selected, 'pack'))
    if (selected) controls += button('Deselect', () => open())
    if (access)
      controls += button(
        'Store',
        () => (selected ? transfer(selected, 'locker') : open(null, 'Select an item first')),
        'Store ↓',
        '',
        '',
        null,
        'locker',
      )
    else controls += button('Find armory', () => directory('Armory'))
    controls += button(
      access ? 'Browse gear' : 'My gear',
      () => armory.open(),
      access ? 'Browse gear' : 'My gear',
      'kit-catalog',
    )
    menu(
      'Inventory',
      `
      <div class="kit-balance">${currency(data.cash)}</div>
      <div class="kit-columns">
        <section><h3>Equipment <small>Hull ${Math.ceil(hull())}%</small></h3>
        <div class="kit-grid">${equipped}</div>${cell}</section>
        <section><h3>Backpack <small>${used} / 6 slots</small></h3>
        <div class="kit-grid">${grid}</div></section>
      </div>
      ${pack.cargo() ? '<div class="cargo-rule">' + pack.cargo().status() + ' → ' + pack.cargo().destination + '</div>' : ''}
      ${info || message ? '<div class="kit-info">'+(info?'<strong>'+info.name+(info.cost===undefined?'':' · '+info.cost+' Link')+'</strong> '+info.effect:'')+
        '<div role="status">'+(message?'<em>'+message+'</em>':selected?'Choose a hand or cell to move this item.':'')+'</div></div>' : ''}
      ${access && reserve.length?'<details class="kit-locker" '+(layout[selected]==='locker'?'open':'')+'><summary>Locker · '+reserve.length+'</summary><div class="kit-grid">'+locker+'</div></details>':
        reserve.length?'<small class="kit-remote">Locker · '+reserve.length+' stored • Visit an armory or your garage</small>':''}
      <div class="kit-actions">${controls}</div>`,
      options,
      'inventory',
    )
    let dragging = null
    tiles.forEach(({ content, id, target, label }, i) => {
      const el = panel.actions[i]
      el.innerHTML = trHTML(content)
      el.setAttribute('aria-label', tr(label))
      const item=gear(id)
      if(item?.effect)el.setAttribute('data-tooltip',tr(item.name)+' • '+tr(item.effect))
      else if(target!==null && label!=='Store')el.setAttribute('data-tooltip',tr('Select this slot to place or move an item here.'))
      if (id) {
        el.draggable = true
        el.ondragstart = (e) => {
          dragging = id
          e.dataTransfer.setData('text/plain', id)
        }
        el.ondragend = () => {
          dragging = null
        }
        if (id === selected) el.focus?.()
      }
      if (target !== null) {
        el.ondragover = (e) => {
          if (dragging) e.preventDefault()
        }
        el.ondrop = (e) => {
          if (!dragging) return
          e.preventDefault()
          panel.close()
          transfer(dragging, target)
        }
      }
    })
  }
  return { open }
}
