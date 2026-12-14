// The main story pays 2 REP before Rook, then reaches 6, 8 and 10
// before the three consecutive relay handoffs.
const tiers = [
  [0, 'Resident', 'Scout'],
  [2, 'Courier', 'Medic', 'Signal tech', 'Elevator', 'Solar tree'],
  [4, 'Engineer', 'Salvage tech', 'Roller', 'Recycler', 'Parcel trike', 'Road beacon', 'Skyrail train', 'Bascule bridge'],
  [8, 'Officer', 'Weaver', 'Pulse turret', 'Jukebox', 'Jet fan'],
  [10, 'Kite', 'Patrol officer'],
]
const levels = new Map(tiers.flatMap(([, ...roles], i) => roles.map((role) => [role, i + 1])))
export const targetLevel = (o) => o.network ? 2 : levels.get(o.cop ? 'Patrol officer' : o.role) ?? Infinity
export const unlockText = (level) => 'Link level ' + level + '　•　' + tiers[level - 1].slice(1).join(' · ')
const bonus = (data) => Number(data.skills.includes('Fast reboot'))
export const linkLevel = (data) =>
  Math.min(tiers.length, tiers.findLastIndex(([rep]) => data.rep >= rep) + 1 + bonus(data))
export const canLink = (data, o) => targetLevel(o) <= linkLevel(data)
export function requirement(data, level) {
  const tier = tiers[Math.max(0, level - 1 - bonus(data))]
  return tier ? 'Link level ' + level + ' • ' + tier[0] + ' REP' : 'Unavailable'
}
export function linkGuide(data) {
  const current = linkLevel(data)
  const rows = tiers
    .map(([, ...roles], i) => {
      const state = i + 1 <= current ? 'open' : i === current ? 'next' : ''
      return '<li class="' + state + '"><b>' + (i + 1) + '</b>' + roles.join(' · ') + '</li>'
    })
    .join('')
  return (
    '<section class="link-guide"><strong>Link level ' +
    current +
    ' / ' +
    tiers.length +
    '</strong>　' +
    (current === tiers.length ? 'All targets unlocked' : 'Next • ' + requirement(data, current + 1)) +
    '<ol>' +
    rows +
    '</ol>Q • Scan people, robots and powered equipment. Fast reboot grants one extra Link level.</section>'
  )
}
