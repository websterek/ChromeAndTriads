import { circuits, endings } from './districts.js'
import { conversation } from './story.js'

// Live jobs are session-only. Reconstruct completed cases from the same
// checkpoints and decisions the game uses, including on older saves.
function completedCases(data, briefs, ledgerResult) {
  const cases = []
  circuits.forEach(([,title,,ids],i)=>{if(ids.every(id=>data.districtStops?.includes(id)))cases.push([title,endings[i]])})
  if (data.shiftEnding) cases.push(['Clocked Out', data.shiftEnding==='published'
    ? 'Sixty workers filed a complaint using the recording.' : 'The workers got their wages back anonymously.'])
  if (data.survey >= 6) cases.push(['Blind Spots', 'Iona saved both survivors and sent the real street map to every clinic.'])
  if (data.relay === 3) cases.push(['Borrowed Time', 'You rebuilt Lumen’s voice with the Roller, Weaver and Kite.'])
  if (ledgerResult) cases.push(['Eleven Seconds', ledgerResult])
  if (data.echo) cases.push(['Last backup', data.echo === 'saved' ? 'Pip kept a backup of Lumen.' : 'You sold the backup.'])
  if (data.air[3]) cases.push(['Dead Air', data.air[2] === 'Sold'
    ? 'The buyer cut the third voice. The crowd sings the missing part.'
    : 'The third voice comes in a beat late. Rill laughs and starts again.'])
  if (data.signals.length === 4) cases.push(['Lost Frequency', 'All four recordings recovered. Outpost service is free.'])
  if (data.visits.length === 4) cases.push(['Four witnesses', 'All four witnesses gave their testimony.'])
  const reports = [
    'The runner’s address led to a station beneath the canal.',
    'Five recovered memory banks led Mika to June and the cold store.',
    data.crew[2] === 'sold'
      ? 'The buyer cleared the debt. You earn 25% more on paid jobs.'
      : 'Sixty thousand dreams went home. Pip now repairs the Talon for free at the garage.',
  ]
  briefs.slice(0, data.crew.length).forEach(([name], i) => cases.push([name, reports[i]]))
  return cases.length ? '<details><summary>Completed cases · ' + cases.length + '</summary>' +
    cases.map(([name, result]) => '<p><strong>✓ ' + name + '</strong><br>' + result + '</p>').join('') + '</details>' : ''
}

export function journalPage({ data, briefs, recap, log, ledgerResult, missions, quests, map }) {
  // The gold route comes first. The remaining entries retain campaign order.
  missions.sort((a,b) => Number(!!b.tracked) - Number(!!a.tracked))
  const options = []
  function button(label, action, detail, css = '') {
    options.push([label, action, detail])
    return '<div class="' + css + '" data-action-slot></div>'
  }
  const cards = missions.map(({title, hint, icon, action, tracked, key}) =>
    button(title, action, [icon, hint, key], tracked ? 'tracking' : '')).join('')
  const tools = button('Quests', quests, ['job', 'Browse available missions']) +
    button('Map', map, ['map', 'View the city and your route', 'M'])
  const stats = [
    ['Jobs',data.jobs],['Taxi fares',data.fares],['Caches',data.found.length+'/13'],
    ['Four witnesses',data.visits.length+'/4'],['Lost Frequency',data.signals.length+'/4'],
    ...(data.notes?.includes('puck')?[['Puck League',data.cups.length+'/4']]:[]),
  ]
  const body = `<div class="journal-grid">
    <div><h3>Active missions</h3>
      ${missions.some(m=>m.tracked) ? '<small class="route-label">◆ Gold route</small>' : ''}
      <div class="mission-list">${cards || '<p>No active missions. Open Quests to choose one.</p>'}</div>
      <div class="journal-tools">${tools}</div>
    </div>
    <div><h3>Story so far</h3>${recap}
      ${completedCases(data,briefs,ledgerResult)}
      ${log.length ? '<details><summary>Recent radio calls · ' + log.length + '</summary>' + conversation(log) + '</details>' : ''}
      <details><summary>City progress</summary><dl>${stats.map(([name,n])=>'<dt>'+name+'</dt><dd>'+n+'</dd>').join('')}</dl></details>
    </div>
  </div>`
  return {body, options}
}
