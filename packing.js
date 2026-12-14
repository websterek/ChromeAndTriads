import { supplies, supply } from './gear.js'
export const hands = ['right', 'left']
export const width = (id) =>
  ['prism', 'repulsor', 'siphon', 'carbine', 'laser', 'sniper', 'rocket', 'flarecaster'].includes(id) ? 2 : 1
export const cells = Array.from({ length: 6 }, (_, i) => i)
export const occupant = (layout, slot) =>
  Object.keys(layout).find(
    (id) => layout[id] === slot || (Number.isInteger(slot) && layout[id] === slot - 1 && width(id) === 2),
  )

function fits(layout, id, slot) {
  if (slot === 'locker') return true
  if (hands.includes(slot)) return !supply(id) && !occupant(layout, slot)
  return (
    cells.includes(slot) &&
    !occupant(layout, slot) &&
    (width(id) === 1 || (slot % 3 !== 2 && !occupant(layout, slot + 1)))
  )
}

function pack(layout, id) {
  const pos = cells.find((i) => fits(layout, id, i))
  if (pos === undefined) return false
  layout[id] = pos
  return true
}

// Only automatic stowing can rearrange other items. Discard the draft on failure.
function stow(layout, id) {
  if (pack(layout, id)) return true
  const items = Object.keys(layout).filter((k) => k !== 'parcel' && Number.isInteger(layout[k]))
  for (const k of items) delete layout[k]
  return [...items, id].sort((a, b) => width(b) - width(a)).every((k) => pack(layout, k))
}

export function restoreInventory(data) {
  const layout = {}
  const owned = [
    ...data.weapons,
    ...supplies.filter((s) => Object.hasOwn(data.inventory ?? {}, s.id)).map((s) => s.id),
  ]
  for (const id of owned) {
    const slot = data.inventory?.[id]
    if (fits(layout, id, slot)) layout[id] = slot
  }
  if (data.equipped && !hands.includes(layout[data.equipped])) {
    const hand = hands.find((h) => !occupant(layout, h)) || 'right'
    delete layout[occupant(layout, hand)]
    layout[data.equipped] = hand
  }
  for (const id of owned) if (layout[id] === undefined && !pack(layout, id)) layout[id] = 'locker'
  data.inventory = layout
  data.activeHand = layout[data.equipped] || (hands.includes(data.activeHand) ? data.activeHand : 'right')
  data.equipped = occupant(layout, data.activeHand) || null
}

export function createPack(data, canStore, save, cargo = () => null) {
  restoreInventory(data)
  const full = 'No room in pack'
  const locked = 'Visit an armory or the garage to open your locker'
  function commit(layout, hand = data.activeHand) {
    delete layout.parcel
    data.inventory = layout
    data.activeHand = hand
    data.equipped = occupant(layout, hand) || null
    save()
    return ''
  }

  // The job owns the parcel. It disappears on cancellation and never enters a save.
  function contents() {
    const delivery = cargo()
    return delivery ? { ...data.inventory, parcel: delivery.slot } : data.inventory
  }
  function freeCell() {
    const layout = contents()
    return [...cells].reverse().find((i) => !occupant(layout, i))
  }
  function move(id, to) {
    if (!data.weapons.includes(id) && !(supply(id) && Object.hasOwn(data.inventory, id))) return 'Locked'
    if (supply(id) && hands.includes(to)) return 'Select Use item in your backpack'
    const layout = { ...contents() },
      from = layout[id]
    if ((from === 'locker' || to === 'locker') && !canStore()) return locked
    if (from === to) return hands.includes(to) ? commit(layout, to) : ''
    delete layout[id]
    if (to === 'pack') {
      if (!stow(layout, id)) return full
    } else {
      const other = to === 'locker' ? null : occupant(layout, to)
      if (supply(other) && hands.includes(from)) return 'Select Use item in your backpack'
      if (other === 'parcel') return 'Reserved for delivery'
      if (other) delete layout[other]
      if (!fits(layout, id, to)) return 'Choose adjacent free cells in one row'
      layout[id] = to
      if (other) {
        if (fits(layout, other, from)) layout[other] = from
        else if (!hands.includes(to) || !stow(layout, other)) return full
      }
    }
    return commit(layout, hands.includes(to) ? to : data.activeHand)
  }

  function select(id) {
    if (!id) return data.equipped ? move(data.equipped, 'pack') : ''
    const from = data.inventory[id]
    if (hands.includes(from)) return commit(data.inventory, from)
    const error = move(id, data.activeHand)
    if (error !== full) return error
    const spare = hands.find((h) => !occupant(data.inventory, h))
    if (spare) return move(id, spare)
    // New purchases must always have a home, even with both hands full.
    if (from === undefined && canStore()) {
      const layout = { ...data.inventory, [data.equipped]: 'locker', [id]: data.activeHand }
      return commit(layout)
    }
    return error
  }
  return {
    cargo,
    contents,
    freeCell,
    move,
    select,
    canStore,
    switchHand: () =>
      commit(
        data.inventory,
        hands.find((h) => h !== data.activeHand),
      ),
  }
}
