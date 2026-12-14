// File URLs stay explicit so Vite embeds every master in the offline edition.
export const channels = [
  {name:'Radio off', tracks:[]},
  {name:'Night Drive',genre:'Synthwave',fm:'88.4',tracks:[
    {title:'Night Drive',bpm:108,files:[new URL('./night-drive.mp3', import.meta.url), new URL('./night-drive-pursuit.mp3', import.meta.url)]},
    {title:'Afterburn',bpm:116,files:[new URL('./afterburn.mp3', import.meta.url), new URL('./afterburn-pursuit.mp3', import.meta.url)]},
  ]},
  {name:'Glass Signal',genre:'Ambient electronica',fm:'91.7',tracks:[
    {title:'Glass Signal',bpm:82,files:[new URL('./glass-signal.mp3', import.meta.url), new URL('./glass-signal-pursuit.mp3', import.meta.url)]},
    {title:'Paper Moon',bpm:76,files:[new URL('./paper-moon.mp3', import.meta.url), new URL('./paper-moon-pursuit.mp3', import.meta.url)]},
  ]},
  {name:'Oil Den',genre:'Jazz-hop',fm:'94.2',tracks:[
    {title:'Steam Tables',bpm:87,files:[new URL('./steam-tables.mp3', import.meta.url), new URL('./steam-tables-pursuit.mp3', import.meta.url)]},
    {title:'Rent Due',bpm:94,files:[new URL('./rent-due.mp3', import.meta.url), new URL('./rent-due-pursuit.mp3', import.meta.url)]},
  ]},
  {name:'Furnace',genre:'Industrial techno',fm:'97.5',tracks:[
    {title:'Slag Line',bpm:136,files:[new URL('./slag-line.mp3', import.meta.url), new URL('./slag-line-pursuit.mp3', import.meta.url)]},
    {title:'Red Shift',bpm:128,files:[new URL('./red-shift.mp3', import.meta.url), new URL('./red-shift-pursuit.mp3', import.meta.url)]},
  ]},
  {name:'Express 7',genre:'Jungle • Drum & bass',fm:'102.3',tracks:[
    {title:'Overpass',bpm:172,files:[new URL('./overpass.mp3', import.meta.url), new URL('./overpass-pursuit.mp3', import.meta.url)]},
    {title:'Fast Mail',bpm:164,files:[new URL('./fast-mail.mp3', import.meta.url), new URL('./fast-mail-pursuit.mp3', import.meta.url)]},
  ]},
  {name:'Canal Sound',genre:'Dub reggae',fm:'106.8',tracks:[
    {title:'Floating Market',bpm:78,files:[new URL('./floating-market.mp3', import.meta.url), new URL('./floating-market-pursuit.mp3', import.meta.url)]},
    {title:'Low Tide',bpm:84,files:[new URL('./low-tide.mp3', import.meta.url), new URL('./low-tide-pursuit.mp3', import.meta.url)]},
  ]},
]
export const stations = channels.map(c=>c.name)
