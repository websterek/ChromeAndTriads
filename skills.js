import { linkGuide } from './links.js'
export const branches = [
  [
    '↟ Motion',
    [
      ['Spring', 'Hold Space for a higher leap.'],
      ['Air step', 'Upgrade the midair hop to a full second jump.'],
      ['Slipstream', 'Boost steering and acceleration in any car.'],
    ],
  ],
  [
    '◈ Signal',
    [
      ['Reserve', 'Recover 0.5 extra link per second.'],
      ['Fast reboot', 'Cut shell skill cooldown from 16 to 10 seconds. Gain one Link level.'],
      ['Echo', 'Successful transfers return 15 energy.'],
    ],
  ],
  [
    '⬡ Survival',
    [
      ['Plating', 'Reduce collision and patrol damage by 25%.'],
      ['Feedback', 'Close strikes restore 12 energy on contact.'],
      ['Rebound', 'Recover 20 hull when you escape a pursuit.'],
    ],
  ],
  [
    '⌁ Infiltration',
    [
      ['Blind spot', 'Officers must be within 4 m to see a theft or shell link.'],
      ['Fine tuning', 'Widen the timing window on every shell lock by 25%.'],
      ['Ghost key', 'Read sealed ledgers and open the Quiet Vault without a badge.'],
    ],
  ],
  [
    '⟡ Chassis',
    [
      ['Mag drive', 'Sprint 30% faster in machines, including on walls.'],
      ['Cold trail', 'Lose police attention 35% faster.'],
      ['Capacitor', 'Machine boosts use half as much energy.'],
    ],
  ],
]
export function talents(data, menu, save, tone, trains, track) {
  const has = (name) => data.skills.includes(name)
  const points = () => 1 + Math.floor(data.rep / 2) - data.skills.length
  function tree() {
    const buttons = []
    const rows = branches.map(([label, skills], branch) => {
      if(branches.some((_,i)=>trains(i))&&!trains(branch))return ''
      const index = skills.findIndex(([name]) => !has(name))
      const available = index !== -1 && points() > 0
      if (available) {
        const [name] = skills[index]
        buttons.push([
          trains(branch) ? 'Learn ' + name : 'Find mechanic',
          () => {
            if (!trains(branch)) return track('branches', branch)
            if (!has(name) && points() > 0) {
              data.skills.push(name)
              save()
              tone(790)
            }
            tree()
          },
        ])
      }
      const nodes = skills
        .map(([name, effect], i) => {
          const state = has(name) ? 'owned' : i === index ? 'next' : 'locked'
          const hint = has(name) ? 'Learned' : i === index ? 'Costs 1 SP' : 'Requires ' + skills[i - 1][0]
          return `<div class="node ${state}"><strong>${has(name) ? '✓ ' : ''}${name}</strong>
            <span>${effect}</span><small>${hint}</small></div>`
        })
        .join('')
      const action = available
        ? '<div data-action-slot></div>'
        : `<small>${index === -1 ? 'Complete' : 'Need 1 SP'}</small>`
      return `<div class="branch"><div class="training"><strong>${label}</strong>${action}</div>
        <div class="nodes">${nodes}</div></div>`
    })
    menu(
      'Skills  /  ' + points() + ' SP',
      data.rep +
        ' REP　•　Next point at ' +
        2 * (Math.floor(data.rep / 2) + 1) +
        ' REP<br>Earn 1 skill point (SP) per 2 reputation (REP). Learn from left to right for 1 SP each.<br>Visit a mechanic to learn skills. Select Find mechanic to mark a trainer.' +
        '<details><summary>Link level • Q</summary>' + linkGuide(data) + '</details>' +
        rows.join(''),
      buttons,
      'skills',
    )
  }
  return { has, points, tree }
}
