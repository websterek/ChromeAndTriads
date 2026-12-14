import { fieldGear } from './gear.js'
import { icon } from './menus.js'
import { createPack, width } from './packing.js'
// Stable ids keep saves independent of translated names and keyboard slots.
export const arsenal = [
  {
    id: 'pulse',
    shot: true,
    car: true,
    name: 'Pulse',
    icon: 'bolt',
    price: 350,
    cost: 6,
    effect: 'Send a single blue pulse. It can also trip a power junction.',
    goal: 'Complete a job',
    count: (d) => d.jobs,
    required: 1,
  },
  {
    id: 'stasis',
    name: 'Stasis',
    icon: 'radio',
    price: 850,
    cost: 22,
    effect: 'Freeze nearby robots for 3.5 seconds. Witnesses may report you.',
    goal: 'Recover hidden caches',
    count: (d) => d.found.length,
    required: 3,
  },
  {
    id: 'decoy',
    name: 'Decoy',
    icon: 'ghost',
    price: 700,
    cost: 30,
    effect: 'Leave a hologram behind to distract patrols for five seconds.',
    goal: 'Win a street drone trial',
    count: (d) => d.trials,
    required: 1,
  },
  {
    id: 'prism',
    shot: true,
    car: true,
    name: 'Prism',
    icon: 'prism',
    price: 1100,
    cost: 18,
    effect: 'Split a pulse into three pink shards that fan out together.',
    goal: 'Defeat a Puck League club',
    count: (d) => d.cups.length,
    required: 1,
  },
  {
    id: 'repulsor',
    name: 'Repulsor',
    icon: 'repel',
    price: 1400,
    cost: 26,
    effect: 'Push nearby robots and loose cargo away in a gold shockwave.',
    goal: 'Finish crew contracts',
    count: (d) => d.crew.length,
    required: 2,
  },
  {
    id: 'siphon',
    name: 'Siphon',
    icon: 'drain',
    price: 1650,
    cost: 32,
    effect: 'Stun a pursuing patrol robot and recover up to 25 hull. Requires a damaged shell.',
    goal: 'Rescue crash victims',
    count: (d) => d.rescues || 0,
    required: 3,
  },
  ...fieldGear,
]

export function createArmory(
  data,
  { menu, save, tip, counter, track, cargo, canStore = () => !!counter()?.brand?.gear },
) {
  const pack = createPack(data, canStore, save, cargo)
  const soldHere = (item) => counter()?.brand?.gear?.includes(item.id)
  const owns = (item) => data.weapons.includes(item.id)
  const earned = (item) => item.count(data) >= item.required
  const current = () => arsenal.find((item) => item.id === data.equipped && owns(item))
  const ready = () => arsenal.some((item) => !owns(item) && earned(item))

  function equip(item) {
    if (item && !owns(item)) {
      tip(item.name + ' • ' + (earned(item) ? 'Claim free' : 'Locked') + ' • I / Loadout')
      return false
    }
    const problem = pack.select(item?.id)
    if (problem) {
      tip(problem)
      return false
    }
    tip(item ? item.name + ' selected' : 'Unarmed')
    return true
  }

  // Only paid gear has a resale value. Claimable rewards can't generate cash.
  const paid = data.gearPurchases = arsenal.filter(item =>
    Array.isArray(data.gearPurchases) && data.gearPurchases.includes(item.id) && owns(item)
  ).map(item => item.id)
  const resale = item => owns(item) && paid.includes(item.id) ? Math.floor(item.price / 2) : 0

  function sell(item, shop) {
    const value = resale(item)
    if (!shop?.brand?.gear || counter() !== shop || !value) return
    data.weapons = data.weapons.filter(id => id !== item.id)
    paid.splice(paid.indexOf(item.id), 1)
    delete data.inventory[item.id]
    if (data.equipped === item.id) data.equipped = null
    data.cash += value
    save()
    tip(item.name + ' • Sold for ₡' + value)
    open('sell')
  }

  function acquire(item) {
    if (!owns(item)) {
      if (!soldHere(item)) return track('gear', item.id)
      const cost = earned(item) ? 0 : item.price
      if (data.cash < cost) return tip('Not enough credits')
      data.cash -= cost
      data.weapons.push(item.id)
      if (cost) paid.push(item.id)
    }
    equip(item)
    save()
  }

  function detail(item) {
    const owned = owns(item),
      free = earned(item)
    const shop = counter()
    const options = []
    if (!owned && !soldHere(item)) {
      options.push(['Track nearest stockist', () => track('gear', item.id)])
    } else if (owned || free || data.cash >= item.price) {
      options.push([
        owned ? 'Equip' : free ? 'Claim & equip' : 'Buy & equip  ₡' + item.price,
        () => { if (owned || (shop && counter() === shop && !owns(item))) acquire(item) },
      ])
    }
    if (shop?.brand?.gear && resale(item)) options.push(['Sell  ₡' + resale(item), () => sell(item, shop)])
    options.push([shop?.brand?.gear ? 'Back to stock' : 'Loadout', () => open()])
    const progress = Math.min(item.required, item.count(data)) + ' / ' + item.required
    menu(
      item.name,
      '<div class="trade-item">' + icon(item.icon) + '<div><strong>Link energy ϟ ' +
        item.cost +
        '　•　' +
        width(item.id) +
        '×1' +
        (owned || free ? '' : '　•　Price ₡' + item.price) +
        '　•　Balance ₡' +
        data.cash +
        '</strong><br>' +
        item.effect +
        (owned
          ? ''
          : '<br><br>' + (free ? 'Reward ready' : 'Earn for free') + ' • ' + item.goal + '　' + progress) +
        (!owned && soldHere(item) && !free && data.cash < item.price ? '<br>Not enough credits • Shortfall ₡' + (item.price - data.cash) : '') + '</div></div>',
      options,
      'gear',
    )
  }

  function list(){
    return arsenal.filter(counter()?.brand?.gear?soldHere:owns)
  }
  function open(tab = 'buy') {
    const shop = counter()
    if (tab === 'sell' && shop?.brand?.gear) {
      const options = arsenal.filter(resale).map(item => [
        item.name, () => {
          if (counter() !== shop || !resale(item)) return
          menu(item.name, '<div class="trade-item">' + icon(item.icon) + '<div>' + item.effect +
            '<br><strong>Sell for ₡' + resale(item) + '</strong></div></div>', [
              ['Confirm sale', () => sell(item, shop)],
              ['Back to sell', () => open('sell')],
            ], 'gear')
        }, [item.icon, data.inventory[item.id] === 'locker' ? 'Locker' : 'Owned', '₡' + resale(item)],
      ])
      return menu(shop.name + '  /  Sell', 'Balance ₡' + data.cash +
        '<br>Purchased weapons sell for half their original price. ' +
        (options.length ? '' : 'No purchased weapons to sell.'), [
          ...options, ['Buy gear', () => open()],
        ], 'armory')
    }
    const active = current()
    const store = counter()?.brand
    const options = list().map(item => {
      const state =
        item === active
          ? 'Equipped'
          : owns(item)
            ? data.inventory[item.id] === 'locker'
              ? 'Locker'
              : 'Owned'
            : earned(item)
                ? 'Claim free'
                : '₡' + item.price
      return [
        item.name,
        () => detail(item),
        [item.icon, item.effect, state],
      ]
    })
    if(!store?.gear&&!options.length)options.push(['Find Pulse',()=>track('gear','pulse')])
    if (store?.gear) options.push(['Sell gear', () => open('sell'), ['bolt', 'Browse weapons you can sell']])
    if (active) options.push(['Stow weapon  [0]', () => equip(null)])
    menu(
      store?.gear ? store.name + '  /  Armory' : 'Loadout',
      '<strong>₡' +
        data.cash +
        '</strong>　' +
        data.weapons.length +
        ' / ' +
        arsenal.length +
        '　•　' +
        (active?.name || 'Unarmed') +
        '<br>' +
        (store?.gear
          ? 'Other shops carry different stock.'
          : 'Left click uses your active hand. Middle switches hands. Right punches.'),
      options,
      'armory',
    )
  }

  function label() {
    const item = current()
    const hint = item?.scopedRange ? 'Z • Scope' : ready() ? 'I / Reward ready' : 'I / Inventory'
    return item
      ? (data.activeHand === 'left' ? 'L ' : 'R ') +
          (arsenal.indexOf(item) < 6 ? '[' + (arsenal.indexOf(item) + 1) + '] ' : '') +
          item.name +
          '  ϟ' +
          item.cost +
          '  •  ' +
          hint
      : 'Unarmed • ' + hint
  }
  return { pack, list, open, equip, current, label, ready }
}
