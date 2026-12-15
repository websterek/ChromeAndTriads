import { canvasPixelFont } from './pixelType.js'
import { inkRadar, mapPixel, radarArrow, radarLine, radarMarker, radarPulse } from './radarPaint.js'
import { gameplayView, sceneView } from './viewBounds.js'
import {campaignSaves} from './campaignSaves.js'
import {destructibleSites} from './destructibleSites.js'
import {animationTime, steppedAnimation, renderUpperBody} from './animationCadence.js'
import {altitudeCues} from './altitudeCues.js'
import {canEnter, entrancePoint, entranceView} from './entranceView.js'
import {relayCase} from './missionComms.js'
import {sideStories as createSideStories} from './sideStories.js'
import {collapse} from './defeat.js'
import {motorPool,registrations} from './vehicleMarket.js'
import { zeroDay } from './zeroDay.js'
import { rollerLift } from './rollerLift.js'
import { neighborhood } from './neighborhood.js'
import { residentTrips } from './journeys.js'
import { districtRuns } from './districtRuns.js'
import { circuits, stops as districtStops } from './districts.js'
import { drawLandmarks, placeLandmarks, frontage } from './landmarks.js'
import { foundryCase } from './foundryCase.js'
import { workLine } from './commutes.js'
import { journalPage } from './journal.js'
import { blindSpots } from './blindSpots.js'
import { memories } from './memories.js'
import { bountyHunter } from './pursuitScene.js'
import { online } from './online.js'
import { lostCrown } from './crown.js'
import { inCanal as submerged, streetOpen, waterDepth, deckSurfaces, deckSlab, canal as canalCenter, canalAccess } from './layout.js'
import { sea, dry, outerShoulders } from './frontier.js'
import { margin as roadEdge } from './roads.js'
import {openAt,roofBelow,openSpan,ceilingAbove} from './exteriors.js'
import {bandsOverlap,collisionBase,collisionHeight} from './collisionHeight.js'
import { drawbridge, freightX, onFreight } from './drawbridge.js'
import { cityDevices, deviceHints, linkLift, liftControl } from './devices.js'
import { supply } from './gear.js'
import { openRetail, dressVale, robotModel, voxels } from './world.js'
import { brands, trades, looks, fitting } from './retail.js'
import { branches } from './skills.js'
import { interiorSecurity } from './interiorSecurity.js'
import { walkInside, localAction, liftInside } from './interiors.js'
import { trike } from './handling.js'
import { enforcement } from './response.js'
import { emergencyService } from './emergencies.js'
import { workYard } from './yard.js'
import { cityWeather, weatherField } from './weather.js'
import { destinations } from './ranges.js'
import { createCaves } from './caves.js'
import { cameraResponse, springFollow, tireFeedback } from './feel.js'
import { pursuits, dispatch, pursue, drawPursuit, pursuitTarget } from './pursuit.js'
import { vehicleEvents } from './vehicleRaces.js'
import { driverLife } from './drivers.js'
import { streetEvents } from './incidents.js'
import { canLink, linkLevel, targetLevel, requirement, unlockText } from './links.js'
import { arcade, lockPosition } from './arcade.js'
import {nightBus} from './nightbus.js'
import {cup, cupBoard, cupComplete, unlocked, startGrid, recordDrive, validDrive} from './midnight.js'
import {drivePower, lightTrails} from './drive.js'
import { randomChoice, nextParcel, parcelStatus, nextPassenger } from './variety.js'
import { tr, trHTML, language, setLanguage } from './locale.js'
import {
  races, raceStarts, flyingFlags, mapFlags,
  rivals,
  clockText,
  prepareRace,
  elapsed as raceTime,
  standings, raceContact,
  ghostCars,
  raceGate,
  raceMap, racePreview,
  paceNote,
} from './racing.js'
import { storyJournal, missionRadio, conversation, crewCalls } from './story.js'
import {createFieldJobs} from './fieldJobs.js'
import {createFactions} from './factions.js'
import {fieldGuide,unlocks} from './guide.js'
import { actionIcon, describe, icon, moveFocus } from './menus.js'
import { line } from './phone.js'
import { effects } from './effects.js'
import { curbs } from './roads.js'
import { refusals, smallTalk, staffStreets, streetDisposition } from './crowd.js'
import { cityLife, outageAt, junctions } from './life.js'
import { rink } from './puck.js'
import { clubs } from './festival.js'
import { reserveStreet, addresses, markets, buildRail, buildCrossings, blocks, fixtures, lights } from './world.js'
import { lines as railLines, platforms, service, departure, takeTrain, driveTrain, releaseTrain, berth } from './rail.js'
import { swingEffects, coilEffects, meteor, unobstructed } from './combatGear.js'
import { streetFights, strikePose, flinch } from './fighting.js'
import { inspection, fleet, relayNetwork, specs, wallRepairs, wallAngle, airmail, wadingLimit } from './chassis.js'
import { streets, trials } from './streets.js'
import { villages } from './world.js'
import { talents } from './skills.js'
import { airwaves, sites, pads } from './airwaves.js'
import { soundtrack, stations, channels, motorType } from './audio.js'
import { titleScene } from './title.js'
import { briefs, operations } from './operations.js'
import { streamCrowd, makeWarden, makeTalon, fitTalon, animateTalon, finishes, den, openEntrance } from './world.js'
import { pathTo, chasePoint, lineOpen, routeLineOpen } from './navigation.js'
import { ring as rallyRing, regions, regionAt, relayPoint, limit, mapSpan } from './frontier.js'
import { routes, crossings, deckWidth, level, updateDeck, deckX, deckHeight, clear, drawDistricts, bend } from './layout.js'
import { dialogueCamera, portrait as speakerPortrait, voiceColor } from './dialogue.js'
import './style.css'
import './panels.css'
import { installTooltips, optionHelp } from './tooltips.js'
import './pixel-ui.css'
import { streetClinics, portablePower } from './clinics.js'
import { startFall, advanceFall, resetFall, cargoContact, cargoStrike } from './reactions.js'
import { pushCargo } from './tumble.js'
import { cargoTether } from './tow.js'
import { stairs, verticalRoutes, onPad } from './vertical.js'
import { flightService, parkingSites } from './aircraft.js'
import { createInventory } from './inventory.js'
import { arsenal, createArmory } from './armory.js'
import { cityLighting } from './lighting.js'
import { pixelPass } from './pixel.js'
import { impactChips, sceneryHit, listenForDamage, shatter as shatterWindow, topple as toppleStreetLight } from './destruction.js'
import { bodyContact, footContact } from './footContacts.js'
import { streetWorld, joltCar, streetFixture, attachBody, initPhysics, simulate, slowTrafficNear } from './physics.js'
import * as T from 'three'
import {
  scene,
  camera,
  skylinePadding,
  dist,
  bots,
  cars,
  robot,
  vehicle,
  places,
  roles,
  props,
  cityMotion,
  showDeck,
  roofs,
  markRoofDoors,
  stride,
  walkStride,
  room,
  furnish,
  cull,
  foreground, fadeCover, renderCover,
  localProps,
} from './world.js'
const $ = (s) => document.getElementById(s)
const renderer = new T.WebGLRenderer({ antialias: false })
const pixels = pixelPass(renderer)
const cityLights=cityLighting({blocks, fixtures, lights, cars, bots, markets, props, clouds:()=>fx.clouds, dispatch:()=>emergencies.calls})
const inspector = inspection(pixels, $('specimen'))
document.body.append(renderer.domElement)
function resize() {
  renderer.setSize(innerWidth, innerHeight)
  pixels.resize(innerWidth, innerHeight, data.fine)
  camera.updateProjectionMatrix()
}
window.onresize = resize
const sentry = robot(-6.5, 12, 'Officer')
sentry.g.rotation.y = Math.PI
robot(6, 9, 'Engineer').g.rotation.y = 2.2
let hero = robot(-1, 11, 'Boss', true),
  host = hero,
  ride = null
vehicle(2.75, 13.7, 'Patrol', -0.18)
const raceTaxi = vehicle(-4.8, 17.8, 'Taxi', Math.PI)
const personalBike = {type:'Motorcycle',bike:true}
const personalSkiff = {type:'Canal skiff',boat:true}
function populateStreets() {
  const walkers = []
  for (const { x, z, angle } of curbs(12)) {
    if (!clear(x, z, 0.65)) continue
    const luck = Math.random()
    const step = randomChoice([-1, 1]) * (0.65 + Math.random() * 0.65)
    walkers.push({ x, z, angle, step, luck })
  }
  staffStreets(walkers, places, junctions)
  for (const { x, z, role, angle, step } of walkers) {
    const o = robot(x, z, role, false, true)
    o.walkAngle = angle
    o.step = step
  }
}
populateStreets()
const mechanic = robot(16, 31, 'Engineer', false, true)
mechanic.step = 0.75
mechanic.walkAngle = 0
for (let i = 0; i < 190; i++) {
  const type = randomChoice([
    'Sedan','Sedan','Sedan','Hatchback','Hatchback','Wagon','Wagon',
    'Apex','Manta','Hauler','Motorcycle','Taxi',
  ])
  const car = vehicle(-500 - i * 8, 0, i % 16 === 0 ? 'Patrol' : type, 0)
  car.step = 8
}
const panel = $('panel'),
  keys = new Set(),
  clamp = T.MathUtils.clamp
const nearest = (list, p, filter = () => true) =>
  list.reduce((best, o) => (filter(o) && (!best || dist(o, p) < dist(best, p)) ? o : best), null)
const start = nearest(places, hero, (o) => o.name === 'Ramen')
const courier = robot(start.x + 4, start.z, 'Courier')
const circuit = nearest(places, { x: 65, z: -65 }, (o) => o.name === 'Circuit')
const auditSite=places.find(o=>o.name==='Metro')
const precinct = nearest(places, { x: -45, z: 72 }, (o) => o.name === 'Precinct')
const studio = nearest(places, { x: 110, z: 115 }, (o) => o.name === 'Karaoke')
const story = [
  [start, 'Ghost Signal', 'Follow gold to Ramen • E at the door'],
  [courier, 'Borrowed Steel', 'Q scan Rook • Tap Space on cyan'],
  [circuit, 'Dead Drop', 'Stay in a courier shell • E at Circuit'],
  [precinct, 'Cold Storage', 'Infiltrate the precinct. Officer shells bypass the alarm.'],
  [studio, 'One Last Verse', 'Play the reel at Karaoke • E at the counter'],
]
const zeroSlot=globalThis.location?.hash!=='#ghost-signal'
const garageName=zeroSlot?'Tweak’s workshop':'Night Crew garage'
const garageDoor=()=>entrancePoint(den)
let jade=null, sideStories
let campaignStorage
try { campaignStorage=globalThis.localStorage } catch {}
const saveSlots = campaignSaves(zeroSlot?'chrome-triads-zero-day-1':'neon-syndicate-1',campaignStorage)
const storage = saveSlots.activeKey()
function loadProgress() {
  const defaults = {
    districtStops: [],
    crown: 0,
    survey: 0,
    surveyActive: false,
    clinics: {},
    rooftops: [],
    discovered: [],
    geodes: [],
    mined: [],
    cups: [],
    weapons: [],
    wardrobe: [0],
    look: 0,
    equipped: null,
    fine: true,
    enhanced:true,
    rep: 0,
    relay: 0,
    mail: [],
    repairs: [],
    skills: [],
    visits: [],
    trials: 0,
    air: [],
    crew: [],
    parts: [],
    paint: 0,
    radio: 1,
    volume: 2,
    music: 2,
    effects: 3,
    ambience: 3,
    signals: [],
    cash: 1250,
    chapter: 0,
    ending: '',
    boost: false,
    found: [],
    fares: 0,
    jobs: 0,
  }
  try {
    Object.assign(defaults, JSON.parse(localStorage.getItem(storage)))
  } catch {}
  for(const [key,fallback] of Object.entries({volume:2,music:2,effects:3,ambience:3,radio:1})){
    if(!Number.isInteger(defaults[key]) || defaults[key]<0 || defaults[key]>(key==='radio'?stations.length-1:3))defaults[key]=fallback
  }
  // Legacy saves retain their achievements. Only explicitly acquired gear can be equipped.
  if (!defaults.clinics || typeof defaults.clinics !== 'object' || Array.isArray(defaults.clinics)) defaults.clinics = {}
  for (const key of ['fieldJobs', 'rooftops', 'discovered', 'geodes', 'mined', 'railStops'])
    if (!Array.isArray(defaults[key])) defaults[key] = []
  defaults.districtStops = districtStops.map((_,i)=>i).filter(i=>Array.isArray(defaults.districtStops) && defaults.districtStops.includes(i))
  const wardrobe = Array.isArray(defaults.wardrobe) ? defaults.wardrobe : []
  defaults.wardrobe = looks.map((_,i)=>i).filter(i=>!i || wardrobe.includes(i))
  if (!defaults.wardrobe.includes(defaults.look)) defaults.look = 0
  defaults.vehicles=registrations(defaults.vehicles)
  const owned = Array.isArray(defaults.weapons) ? defaults.weapons : []
  defaults.weapons = arsenal.filter(item => owned.includes(item.id)).map(item => item.id)
  if (!defaults.weapons.includes(defaults.equipped)) defaults.equipped = null
  return defaults
}
const data = loadProgress()
const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
if(zeroSlot){
  data.chapter=-1
  data.ending='Zero-Day Syndicate'
}
const armory = createArmory(data, { menu, save, tip, counter, track:stockist, cargo: () => job?.cargo,
  canStore: () => { const place = counter(); return atStarterLoft() || (inside===den && host.altitude>0 && data.block.home) || place === den || !!place?.brand?.gear }
})
const inventory = createInventory({ data, armory, menu, panel, heal, directory, consume, hull: () => health,
  currency:n=>zeroSlot?n.toLocaleString()+' Scrap':'₡'+n.toLocaleString() })
let shownLevel = linkLevel(data), unlockUntil = 0
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
let health = 100,
  energy = 100,
  heat = 0,
  time = 0,
  inside = null,
  job = null,
  pin = null,
  tipTime = 0,
  stun = 0
const player = () => ride || host
const origin = () => inside || player()
const needsCourier = () => data.chapter === 2 && host.role !== 'Courier'
const following = () => !pin && !job && !relayMission.tracked() && phone.active()
const surveying = () => data.surveyActive && data.survey < 6 && !job && !pin && !relayMission.tracked() && !phone.active() && !data.trace
const tracing = () => !surveying() &&
  !pin && !job && !relayMission.tracked() && !phone.active() && network.active() && !(disguised && data.chapter === 3 && !data.trace)
const onShift = () => !!pin?.shiftCase && !job && payroll.active()
const goal = () =>
  cupSession?.trial != null
    ? null
    : (job?.course && job.index && job.target) ||
      (onShift() ? payroll.destination(ride) : pin) ||
      job?.target ||
      relayMission.tracked() ||
      sideStories?.tracked()?.target ||
      (data.indoorAudit && data.indoorAuditTracked!==false && auditSite) ||
      (surveying() && survey.goal(host)) ||
      (following()
        ? phone.goal()
        : tracing()
          ? network.goal(host)
          : needsCourier()
            ? courier
            : jade ? precinctHeist() ? precinct : jade.goal() : story[data.chapter]?.[0] || crown.goal())
const rating = () => Math.ceil(heat / 15)
resize()
const motion = cameraResponse()
const music = soundtrack(data)
const tone = music.tone
let boot = true,
  coverTime = 0
const coverView = titleScene(zeroSlot?{g:robotModel('Boss',0,['Jade Piston','#dc9a32','#5bffab','crest'])}:hero)
let lastSong, lastBulletin=-90
function tuneRadio(index){
  data.radio=index
  save()
  tone(350+index*44)
  if(!index&&!panel.open)tip('Radio off')
}
function cycleRadio(direction=1){
  tuneRadio((data.radio+direction+stations.length)%stations.length)
}
function skipSong(){
  if(!data.radio)return tip('Radio off')
  music.skip()
}
function tuner(back=false){
  const pl=language==='pl'
  const choices=channels.slice(1).map((c,i)=>[
    c.name,()=>{tuneRadio(i+1);tuner(back)},['radio',c.genre,c.fm]
  ])
  const reopen=fn=>{fn();tuner(back)}
  menu(zeroSlot?'New Kowloon-7  /  FM':'Kairo  /  FM',
    '<div class="dial-info"><small id="dial-channel"></small><b id="dial-song"></b><span id="dial-clock"></span><i id="dial-progress"></i></div>'+
    '<small>'+(pl?'N dalej　, wstecz　. pomiń utwór':'N next station　, previous　. skip track')+'</small>',
    [...choices,
      ['Radio off',()=>reopen(()=>tuneRadio(0)),['sound','Keep street sounds']],
      ['Next track',()=>reopen(skipSong),['play','Skip on this station','.']],
    ],'tuner',null,back?()=>settings('Audio',1):null)
  const active=panel.actions[data.radio?data.radio-1:channels.length-1]
  active.setAttribute('aria-pressed','true')
  active.focus?.()
  panel.actions[channels.length].disabled=!data.radio
  panel.tick=()=>displayTrack(music.now())
  panel.tick()
  panel.tunerBack=back
}
function displayTrack(state){
  const channel=channels[data.radio]
  const current=state?.selected===data.radio?state:null
  const track=current?.track
  const status=!data.radio?'Radio off':current?.failed?'Station unavailable':!track||current.loading?'Tuning…':track.title
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  $('dial-channel').textContent=data.radio?channel.fm+' FM　/　'+channel.name+'　•　'+tr(channel.genre):tr('Radio off')
  $('dial-song').textContent=tr(status)
  $('dial-clock').textContent=!data.volume||!data.music?tr('Muted in Settings'):current?.duration&&!current.loading?
    clock(current.elapsed)+' / '+clock(current.duration)+'　'+track.bpm+' BPM':''
  $('dial-progress').style.width=(current?.duration?100*current.elapsed/current.duration:0)+'%'
}
function onAir(){
  const state=music.now()
  if(!state){lastSong=null;return}
  const c=channels[state.selected]
  if(!c)return
  if(state.loading||state.track===lastSong)return
  const changed=lastSong&&lastSong!==state.track
  lastSong=state.track
  if(boot||panel.open||film||scan||!data.music||!data.volume)return
  if(state.failed)return tip('Station unavailable')
  if(tipTime<=0||changed)tip('♫  '+c.fm+'  '+c.name+'  /  '+state.track.title)
  // Space out the local headlines and keep the story radio clear.
  if(time-lastBulletin>=90&&changed&&!job&&$('comms').hidden){
    lastBulletin=time
    radio.play(null,[c.name.toUpperCase()+' FM',blockLife.news()])
  }
}
const guide=fieldGuide(data,{save,menu,panel,$,explore:mysteryLead,
  canTour:()=>!boot&&!film&&!scan&&!match&&!cupSession&&!sprint&&!railTrip&&!shutdown})
function controls(){guide.open()}
function settings(section='', focus=0) {
  const values=['Off','Low','Medium','High']
  const cycle=(key,label,hint,index)=>[
    label+'  /  '+values[data[key]],
    ()=>{data[key]=(data[key]+1)%4;save();settings('Audio',index)},
    ['sound',hint],
  ]
  const toggle=(key,label,on,off,choice,hint,index,apply)=>{
    return [label+'  /  '+(data[key]?on:off),()=>{
      data[key]=!data[key]
      save()
      apply?.()
      settings(choice,index)
    },[choice==='Display'?'pixels':'keys',hint]]
  }
  const pages={
    Audio:()=>[
      cycle('volume','Master volume','All game audio',0),
      ['Station  /  '+stations[data.radio],()=>tuner(true),['radio','Choose station and track','F6']],
      cycle('music','Music level','Radio and pursuit music',2),
      cycle('effects','Effects level','Impacts, voices and vehicles',3),
      cycle('ambience','Ambience level','Rain, traffic and trains',4),
    ],
    Display:()=>[
      toggle('fine','Pixel detail','Fine','Classic','Display','Pixel rendering resolution',0,resize),
      toggle('enhanced','Lighting','Neon','Basic','Display','Shadows, bounce light and bloom',1),
      toggle('steady','Camera motion','Reduced','Full','Display','Camera shake and driving look-ahead',2),
    ],
    'Language & hints':()=>[
      [language==='pl'?'Język / Polski':'Language / English',()=>{
        switchLanguage()
        settings('Language & hints',0)
      },['keys',language==='pl'?'Switch to English':'Zmień na polski']],
      toggle('compact','Key hints','Compact','Full','Language & hints','Shortcuts displayed on the HUD',1),
    ],
  }
  const page=typeof section==='string' && Object.hasOwn(pages,section) ? section : ''
  const options=page?pages[page]():[
    ['Audio',()=>settings('Audio'),['sound','Volume, stations and sound levels']],
    ['Display',()=>settings('Display'),['pixels','Pixel detail, lighting and camera motion']],
    ['Language & hints',()=>settings('Language & hints'),['keys','Language and HUD shortcuts']],
  ]
  menu(page?'Settings  /  '+page:'Settings', 'Changes save automatically.',options,'settings',null,
    page?()=>settings():boot?null:pauseMenu)
  panel.actions[focus]?.focus?.()
}
const { points, tree, has } = talents(data, menu, save, tone, trains, stockist)
let replay = false
function prologue() {
  enter(den)
  place(hero, 600, -1.7)
  draw(0,false)
  sceneStart(
    '00  /  The second funeral',
    [
      ['LUMEN  •  RECORDING', 'Eleven. Ten. Nine. You can come out now, Vale. I know where you hide.', 'dark'],
      ['VALE', 'That hallway burned down last winter. Who turned the lights back on?'],
      ['PIP', 'Sable emptied your accounts while you were offline. Your old body is gone too, along with your weapons and implants.'],
      ['VALE', 'I ran the Night Crew. Now I’m in a meter reader. Who took my body?'],
      ['PIP', 'I moved your mind into the only spare body I could find. Sable knows where your old one went. We don’t.'],
      ['PIP', 'You were offline for eleven seconds, Vale. Your sister called twice.'],
      ['VALE', 'I buried Lumen last winter. I kept the screws.'],
      [
        'PIP',
        'The first call put a bounty on the Night Crew. In the second, someone with Lumen’s voice counted down from eleven.',
      ],
      ['VALE', 'We used to count down before we stole a shell. She always gave them a head start.'],
      [
        'PIP',
        'Mika traced both calls. Find her at the ramen bar and ask who sent them. You can take this repair cell or sell it for travel money.',
      ],
    ],
    [
      ['Keep the cell • H to heal', () => depart(true)],
      ['Sell it • ₡200', () => depart(false)],
    ],
  )
}
function depart(keep) {
  if (replay) {
    replay = false
    exit(den)
    draw()
    tip('Prologue replay complete • L opens the journal')
    return
  }
  delete data.pendingIntro
  data.intro = true
  data.cell = keep
  if (!keep) data.cash += 200
  save()
  exit(den)
  draw()
  guide.start()
  if(!guide.touring)tip('Look for the gold diamond above Mika’s door')
}
function missingHull() {
  return Math.max(0,mergedBody() ? (jade.heavy()?140:65)-shellHealth : 100-health)
}
function restoreHull(amount) {
  const restored=Math.min(amount,missingHull())
  if(mergedBody())shellHealth+=restored
  else health+=restored
  return restored
}
function heal() {
  if (!data.cell) return tip('No repair cell • Visit a clinic')
  if (!missingHull()) return tip('Hull already full')
  restoreHull(55)
  data.cell = false
  save()
  tone(600)
  flash('#00ffaa')
  tip('Cell used • Hull repaired')
}
function startZeroDay(quick){
  const eject=(voluntary=true)=>{
    if(host===hero)return
    if(mergedBody() && shellHealth<=0)return showShutdown()
    breakLink(true,voluntary)
    tip('Ghost-Drive ejected • Q for a new frame')
  }
  jade=zeroDay(data,{
    hero,menu,panel,save,tip,fx,placeCore,placeActor:place,insert,actionScene,open:lineOpen,kite:machines.policeKite,
    say:(...lines)=>radio.play(null,...lines),
    discover:id=>guide.discover(id),
    impact(power){motion.kick(power);music.contact('clang',power)},
    sites:[landmarks[12],den,landmarks[11],precinct,landmarks[25],landmarks[5]],
    host:()=>host,time:()=>time,player,ride:()=>ride,release:()=>eject(false),loseControl,
    available:()=>!inside&&!job&&!pin&&!sideStories?.tracked()&&!relayMission.tracked()&&!surveying()&&!following()&&!tracing()&&!cupSession&&!railTrip&&!sprint&&!match&&!street.active(),
    route:trackCampaign,
    focus(){snapFocus(hero.x,0,hero.z)},
    home:openStarterLoft, atHome:()=>inside===den, inLoft:()=>atStarterLoft(),
    canDrive:()=>!drivingRestriction(),
    wanted:()=>heat>0,heat(v){heat=v;if(v)disguised=false},rig:dockGetaway,
    hull:()=>shellHealth,energy:()=>energy,drain:amount=>{
      energy=Math.max(0,energy-amount)
    },
    fighting:()=>time-attackTime<5||time-(lastHit?.at??-10)<5||heat>0,
    pin:o=>pin=o,jobs:phone.dispatch,eject,
    comms:communicator,investigations:()=>sideStories.open(journal),relayBrief,relayKnown:()=>relayMission.known(),
    relayProgress:()=>relayMission.count(),relayTracked:()=>relayMission.tracked(),
    trackJob:()=>{
      if(job){pin=null;return}
      if(sideStories.tracked())return sideStories.open(journal)
      if(data.indoorAudit&&data.indoorAuditTracked!==false){pin=auditSite;return}
      if(fieldJobs.current())return fieldJobs.open()
      if(factions.current())return factions.open()
    },
    outages:()=>life.sites.filter(o=>outageAt(o)).length,
    hasJob:()=>job?.type||fieldJobs.current()?.title||factions.current()?.title||sideStories?.tracked()?.title||(data.indoorAudit&&data.indoorAuditTracked!==false?'Quiet Audit':''), mend(){health=energy=100;shellHealth=jade.heavy()?140:65},
    cancelCombat:o=>fights.cancel(o),
    fight(o,p,dt,side,anchor){
      const brawler=['kael','samurai','twin'].includes(o.jade)
      const context={time,dt,p,jump,ride,campaign:true,side}
      if(fights.engage(o,p,context,brawler))return
      const d=dist(o,p)
      const approach=dist(p,anchor)
      const offset=brawler?2.8:4
      const flank=approach>.5
        ? {x:p.x+(p.z-anchor.z)/approach*side*offset,z:p.z-(p.x-anchor.x)/approach*side*offset}
        : {x:p.x+side*offset,z:p.z}
      const destination=d>4.5&&clear(flank.x,flank.z,.55)&&lineOpen(o,flank,.4)?flank:p
      const next=chasePoint(o,destination,time)
      const {x,z}=o
      const factor=Math.min(1,dt*(brawler?6.2:4.7)/Math.max(.05,dist(o,next)))
      move(o,(next.x-x)*factor,(next.z-z)*factor)
      walkStride(o,x,z,dt)
    },
    walk(o,x,z,dt){
      const before={x:o.x,z:o.z}
      move(o,x*dt,z*dt)
      stride(o,dist(o,before)/dt,dt)
      if(x||z)o.g.rotation.y=Math.atan2(-x,-z)
    },
  })
  jade.restore(quick)
  if(replay&&!jade.playing())jade.replay()
}
function begin(quick = false) {
  if (!boot) return
  music.unlock()
  boot = false
  $('cover').hidden = true
  $('hud').hidden = false
  keys.clear()
  tone(440)
  if(zeroSlot)return startZeroDay(quick===true)
  if(quick===true){
    if(!continuing)data.pendingIntro=true
    return
  }
  if (replay || !continuing) return prologue()
  guide.start()
  if(guide.touring)return draw()
  if (surveying()) return tip('Blind Spots • L for mission details')
  tip(
    phone.active()
      ? 'Welcome back • ' + phone.goal().name
      : data.chapter
        ? 'Welcome back, Vale • P opens Nightline'
        : 'Mika is waiting at the ramen shop • Follow the gold route',
  )
}
const continuing = zeroSlot ? !!data.jade : !!(data.intro || data.chapter || (!data.pendingIntro && (data.jobs || data.rep)))
function pauseMenu() {
  menu('Paused','',[
    ['Resume game',()=>{},['play','Return to the city','Esc']],
    ['Settings',settings,['settings','Audio, display and language']],
    ['New Game',()=>newGame(pauseMenu),['play','Start a separate campaign run']],
    ['Main Menu',()=>returnToMainMenu(),['home','Save and return to the title screen']],
  ],'pause')
}
function returnToMainMenu(message = 'Continue will resume your saved campaign checkpoint. Temporary jobs and borrowed bodies end when you leave.') {
  menu('Return to Main Menu', message, [
    ['Save and return',()=>{
      if(!save())return returnToMainMenu('Could not save your game. Keep playing or try saving again.')
      location.reload()
    },['home','Save your campaign and open the title screen']],
  ],'settings',null,pauseMenu)
}
function newGame(back = null) {
  const campaign = zeroSlot ? 'Zero-Day Syndicate' : 'Ghost Signal'
  menu('New Game',campaign+'<br>Start from the opening in a new save slot. Your previous run stays in Saved Games.',[
    ['Start New Game',()=>{
      try {
        if(!boot) localStorage.setItem(storage,JSON.stringify(data))
        const preferences={}
        for(const key of ['language','volume','music','effects','ambience','radio','fine','enhanced','steady','compact','noHints'])
          if(data[key]!==undefined)preferences[key]=data[key]
        saveSlots.create(preferences)
      } catch {
        return tip('Could not create a new save slot')
      }
      location.reload()
    },['play','Start from the opening']],
  ],'settings',null,back)
}
function savedGames() {
  const runs=saveSlots.list().sort((a,b)=>b.id-a.id)
  menu('Saved Games',zeroSlot?'Zero-Day Syndicate':'Ghost Signal',runs.map(run=>[
    'Run '+run.id,()=>{
      if(run.active)return begin()
      try {
        if(!saveSlots.select(run.id,true))return tip('Save unavailable')
      }catch{
        return tip('Could not switch save slots')
      }
      location.reload()
    },['book',run.active?'Current save':'Resume this run',
      '₡'+(run.data.cash ?? 1250)],
  ]),'board')
}
function refreshLanguage() {
  const pl = language === 'pl'
  document.title = 'Neon Syndicate — ' + tr('Ghost Signal')
  $('episode').textContent = tr('GHOST SIGNAL')
  if(zeroSlot){
    document.title='Chrome & Triads: Zero-Day Syndicate'
    $('episode').textContent='ZERO-DAY SYNDICATE'
  }
  $('game-title').innerHTML=zeroSlot?'CHROME<br><span>&amp; TRIADS</span>':'NEON<br><span>SYNDICATE</span>'
  $('city-title').textContent=zeroSlot?'NEW KOWLOON-7   /   VEX-9':'NIGHT CREW   /   KAIRO • 09'
  $('game-logo').innerHTML=zeroSlot?'CHROME <em>&amp; TRIADS</em>':'NEON <em>SYNDICATE</em>'
  $('language').textContent = pl ? 'English' : 'Polski'
  $('language').lang = pl ? 'en' : 'pl'
  $('bootline').innerHTML = pl
    ? '↑ ↓ RUCH　 <span>◆</span>　 ENTER WYBIERZ　 <span>◆</span>　 ESC ZAMKNIJ'
    : '↑ ↓ MOVE　 <span>◆</span>　 ENTER SELECT　 <span>◆</span>　 ESC CLOSE'
  $('cinema-help').textContent = tr('CLICK OR SPACE TO CONTINUE　 /　 ESC TO SKIP')
  $('league-help').textContent = tr('FIRST TO 3　 /　 WASD MOVE　 SPACE DASH　 ESC LEAVE')
  $('race-you').textContent = tr('▲ You')
  $('mini').setAttribute('aria-label',tr('Minimap'))
  $('photo-help').textContent = tr('WASD Pan　 +/− Zoom　 F Filter　 Q/E Light　 P Pose　 Enter PNG　 Esc Close')
  $('actions').lastHints = null
  describe($('begin'), continuing ? 'Continue' : 'New Game', [
    'play',
    zeroSlot?(continuing?'Resume Vex-9’s Ghost-Drive':'Wake up in the loft above Wrench-Monkey’s'):continuing ? (data.surveyActive && 'Blind Spots') || crown.current()?.[0] || story[data.chapter]?.[1] || 'Resume your saved game' : 'Find out who stole Vale’s body',
  ])
  describe($('new-game'),'New Game',['play','Start in a new save slot'])
  describe($('saved-games'),'Saved Games',['book','Switch between runs'])
  $('new-game').hidden = !continuing
  $('saved-games').hidden = saveSlots.list().length<2
  describe($('extras'),'Extras',['play','Field guide, minigames and other campaigns'])
  describe($('options'), 'Settings', ['settings', 'Audio, graphics and key hints'])
}
function switchLanguage() {
  data.language = language === 'en' ? 'pl' : 'en'
  setLanguage(data.language)
  save()
  refreshLanguage()
  tipTime = 0
  $('message').textContent = ''
  radio.refresh()
}
setLanguage(data.language ?? (globalThis.navigator?.language?.startsWith('pl') ? 'pl' : 'en'))
$('language').onclick = switchLanguage
function titleExtras(){
  menu('Extras','',[
    ['Field guide',controls,['keys','Controls and discovered features','F1']],
    ...(Object.values(unlocks).some(guide.has)?[['Play Mini Games',miniGames,['play','Replay games found in the city']]]:[]),
    ...(continuing?[['Replay intro',()=>{replay=true;begin()},['replay','Watch the opening again']]]:[]),
    [zeroSlot?'Ghost Signal':'Zero-Day Syndicate',()=>{
      location.hash=zeroSlot?'ghost-signal':'zero-day'
      location.reload()
    },['book',zeroSlot?'Play the original campaign':'Switch to the main campaign']],
  ],'settings')
}
$('extras').onclick=titleExtras
$('begin').onclick = () => begin()
$('new-game').onclick = () => newGame()
$('saved-games').onclick = savedGames
$('options').onclick = () => settings()
window.addEventListener('pointerdown', music.unlock)
installTooltips()
function tip(text) {
  $('message').textContent = tr(text)
  tipTime = 4
}
function flash(color) {
  $('flash').style.background = 'radial-gradient(transparent,' + color + ')'
  $('flash').style.opacity = data.steady ? '.3' : '.8'
  setTimeout(() => ($('flash').style.opacity = '0'), 100)
}
const frameSpeaker = dialogueCamera()
let closeUp
function menu(title, body, options = [], layout = '', actor = null, parent = null) {
  if(layout!=='talk')music.silenceVoice('talk')
  if (actor !== closeUp?.actor) closeUp = actor ? { actor, elapsed: 0 } : null
  keys.clear()
  bufferedJump = 0
  pendingAction = null
  panel.gamePage = false
  panel.cabinet = null
  panel.menuParent = parent
  panel.setAttribute('data-menu-depth',parent?'sub':'root')
  panel.setAttribute('data-menu-motion',data.steady?'off':'on')
  panel.tick = null
  panel.hotkeys = ''
  panel.actions = []
  panel.crew = layout === 'crew'
  panel.className = layout
  guide.visitMenu(layout,title)
  // The field guide already renders its own English or Polish paragraphs.
  const localizedBody=layout==='manual'?body:trHTML(body)
  const focusTitle = ['manual', 'journal', 'jade-journal', 'inventory', 'skills', 'atlas'].includes(layout)
    ? ' tabindex="-1" autofocus'
    : ''
  if (layout === 'talk' || layout === 'reply') {
    const [speaker, ...context] = title.split('  /  ')
    if(layout==='talk')music.speak(speaker,tr(body.replace(/<[^>]+>/g,' ')),'talk')
    panel.style.setProperty('--voice', voiceColor(speaker, actor?.userData.outfit))
    panel.innerHTML = `<div class="balloon">${speakerPortrait(speaker, actor?.userData.outfit)}
      <div><h2 id="menu-title">${tr(speaker)}</h2>
      ${context.length ? '<small>' + tr(context.join('  /  ')) + '</small>' : ''}
      <div class="menu-body">${localizedBody}</div></div></div>`
  } else {
    panel.innerHTML = `<h2 id="menu-title"${focusTitle}>${tr(title)}</h2><div class="menu-body">${localizedBody}</div>`
  }
  const actions = layout === 'atlas' ? document.createElement('div') : panel
  if (actions !== panel) {
    actions.className = 'map-actions'
    panel.append(actions)
  }
  const slots = panel.querySelectorAll('[data-action-slot]')
  let slot = 0
  panel.systemMenu = layout === 'pause' || layout === 'settings' || (layout === 'tuner' && !!parent)
  const backKey = boot || panel.systemMenu || ['talk','reply'].includes(layout) ? 'Esc' : 'Tab'
  const back = [parent ? 'Back' : 'Close  ['+backKey+']', parent || (() => {})]
  const choices = layout === 'pause' || (panel.oncancel && layout === 'reply') ? options : [...options, back]
  for (const choice of choices) {
    const [label, action, detail] = choice
    const button = document.createElement('button')
    if (choice === back) button.className = 'return'
    const helpContext={layout,heading:title}
    if (detail) describe(button, label, detail,helpContext)
    else {
      button.setAttribute('data-tooltip',optionHelp(label,helpContext))
      button.textContent = tr(label)
      if(layout!=='wheel'){
        button.className+=(button.className?' ':'')+'menu-plain'
        button.insertAdjacentHTML?.('afterbegin',icon(choice===back?'close':actionIcon(label)))
      }
    }
    if (layout === 'paint' && finishes[slot]) {
      const [, paint, trim] = finishes[slot]
      button.style.setProperty('--paint', paint)
      button.style.setProperty('--trim', trim)
      button.setAttribute('aria-pressed', String(slot === data.paint))
    }
    if (label.startsWith('◆')) button.className += ' lit'
    button.onclick = () => {
      const inGames = panel.gamePage || layout === 'minigames'
      if (panel.cabinet) keys.clear()
      panel.close()
      tone()
      if (choice === back && !parent && panel.gamePage) return miniGames()
      action()
      if (inGames && panel.open && panel.className !== 'minigames') panel.gamePage = true
    }
    panel.actions.push(button)
    const parent = slots[slot++] || actions
    parent.append(button)
  }
  panel.showModal()
  panel.scrollTop = 0
}
panel.addEventListener?.('close',()=>{if(!panel.open)music.silenceVoice('talk')})
function transitionScene(entering, doorway = false) {
  if(data.steady || reducedMotion?.matches)return
  const overlay=$('game-transition')
  for(const animation of overlay.getAnimations?.() ?? [])animation.cancel()
  const edge=doorway ? (entering?'inset(0 100% 0 0)':'inset(0 0 0 100%)') :
    (entering?'inset(100% 0 0)':'inset(0 0 100%)')
  overlay.animate?.([
    {opacity:1,clipPath:'inset(0)'},
    {opacity:0,clipPath:edge},
  ],{duration:doorway?320:260,easing:'steps(10, end)'})
}
let doorWipe = null
let doorScene = null
function playDoor(site, entering) {
  const swap=()=>entering?enter(site):exit(site)
  if(doorScene || doorWipe)return
  music.contact('door',.65)
  const leaf=entering?site.entrance:room.userData.entrance
  if(!leaf || data.steady || reducedMotion?.matches || typeof Animation==='undefined')
    return crossDoor(entering,swap)
  keys.clear()
  bufferedJump=0
  pendingAction=null
  aim=null
  doorScene={site,entering,swap,leaf,elapsed:0,turn:0,
    start:new T.Vector3(host.x,level(host),host.z),
    threshold:leaf.getWorldPosition(new T.Vector3()),
    normal:leaf.getWorldDirection(new T.Vector3())
  }
}
function doorwayFrame(dt) {
  const shot=doorScene
  shot.elapsed+=dt
  const {entering}=shot
  if(!shot.end && shot.elapsed>=.68){
    openEntrance(shot.leaf,0)
    shot.swap()
    shot.end=new T.Vector3(host.x,level(host),host.z)
    shot.leaf=entering?room.userData.entrance:shot.site.entrance
    shot.threshold=shot.leaf.getWorldPosition(shot.threshold)
    shot.normal=shot.leaf.getWorldDirection(shot.normal)
    shot.start.copy(shot.threshold).addScaledVector(shot.normal,entering?-.18:.2)
    shot.start.y=shot.end.y
    openEntrance(shot.leaf,1)
  }
  const blend=T.MathUtils.smoothstep
  const after=!!shot.end
  const end=after?shot.end:shot.threshold
  const progress=after?blend(shot.elapsed,.68,1.14):blend(shot.elapsed,.04,.68)
  const x=T.MathUtils.lerp(shot.start.x,end.x,progress)
  const z=T.MathUtils.lerp(shot.start.z,end.z,progress)
  place(host,x,z)
  host.g.position.y=shot.start.y
  host.g.rotation.y=Math.atan2(shot.start.x-end.x,shot.start.z-end.z)
  if(!host.machine)stride(host,progress<.96?4.8:0,dt)
  openEntrance(shot.leaf,after?1-blend(shot.elapsed,1.04,1.34):blend(shot.elapsed,.13,.47))
  shot.turn=(entering?1:-1)*.14*Math.sin(Math.PI*Math.min(1,shot.elapsed/1.34))
  snapFocus(x,shot.start.y,z)
  draw(dt,false)
  if(shot.elapsed>=1.34)doorScene=null
}
function crossDoor(entering, moveThrough) {
  if(doorWipe)return
  if(data.steady || reducedMotion?.matches || film || shutdown)return moveThrough()
  const overlay=$('game-transition')
  for(const animation of overlay.getAnimations?.() ?? [])animation.cancel()
  const cover=overlay.animate?.([
    {opacity:1,clipPath:entering?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},
    {opacity:1,clipPath:'inset(0)'},
  ],{duration:192,easing:'steps(6, end)',fill:'forwards'})
  if(!cover?.finished)return moveThrough()
  keys.clear()
  bufferedJump=0
  pendingAction=null
  doorWipe=cover
  const subject=host, location=inside
  cover.finished.then(()=>{
    doorWipe=null
    if(subject===host && location===inside && !shutdown && !film)moveThrough()
    cover.cancel()
  },()=>{
    if(doorWipe===cover)doorWipe=null
  })
}
let payoutTime = 0
function earn(sum) {
  data.cash += sum
  save()
  music.contact('pay')
  const reward = $('payout')
  reward.textContent = '+₡' + sum
  reward.hidden = false
  reward.style.opacity = '1'
  reward.style.transform = ''
  payoutTime = 1.35
  tip('Paid  +₡ ' + sum)
}
function pay(price, fn) {
  if (data.cash < price) return tip('Not enough credits')
  data.cash -= price
  fn()
  save()
}
function advance(sum) {
  blockLife.gain(3)
  data.rep += 2
  data.chapter++
  data.surveyActive = false
  data.trace = data.followLedger = false
  pin = null
  earn(sum)
}
function place(o, x, z) {
  o.x = x
  o.z = z
  o.g.position.set(x, 0, z)
}
function placeCore(x,z){
  vertical.reset(hero)
  hero.altitude=hero.bridgeHeight=0
  hero.deck=undefined
  place(hero,x,z)
}
function storyPresent(o){
  return !o.jade || jade?.present(o)
}
const precinctHeist=()=>!!jade && data.jade.step>=9 && data.jade.step<=11
const auditAvailable=()=>!data.indoorAuditDone&&(jade?data.jade.step>=8:data.rep>=4)
function auditBrief(){
  menu('Quiet Audit','Tweak traced a copy of the chassis auction ledger to Metro dispatch. Get the recorder log before they wipe the transfers. A clean extraction pays a bonus.',[
    [data.indoorAudit?'Track the Metro recorder':'Accept Quiet Audit',()=>{
      data.indoorAudit=true
      data.indoorAuditTracked=true
      sideStories?.pause()
      pin=auditSite
      save()
      tip('Quiet Audit • Enter Metro and find the recorder')
    },['job','Loop the camera, borrow an officer badge or take the log by force']],
    ...(data.indoorAudit?[['Stop tracking',()=>{
      data.indoorAuditTracked=false
      if(pin===auditSite)pin=null
      save()
    },['close','Return to the main story']]]:[]),
  ],'board')
}
function auditRecorder(run){
  const state=roomSystems.state()
  if(state?.secure!=='audit'||!data.indoorAudit||level(host)>.3||dist(host,state.terminal)>1.65)return ''
  if(!roomSystems.cameraLooped() && !(host.role==='Officer'&&disguised) &&
    !state.actors.some(o=>o.name==='Signal operator'&&(o===host||o.defeated||o.dazed>time))){
    if(run)tip('Recorder locked • Use an officer badge, loop the camera or disable the operator')
    return 'Inspect the Metro recorder'
  }
  if(run){
    const clean=!state.alert
    data.indoorAudit=false
    data.indoorAuditDone=true
    data.indoorAuditTracked=false
    data.rep+=1
    if(pin===auditSite)pin=null
    if(jade)data.jade.log.push('Quiet Audit • Copied Metro’s auction transfer records.')
    earn(clean?550:320)
    tip(clean?'Recorder copied • Clean extraction bonus • Borrowed Names is available':'Recorder copied • Borrowed Names is available')
  }
  return 'Copy the auction transfer log'
}
let originalInside=false
const roomSystems=interiorSecurity({
  scene,model:robotModel,data,time:()=>time,host:()=>host,tip,crime,earn,save,
  fx:{burst:(...args)=>fx.burst(...args),spray:(...args)=>fx.spray(...args)},sound:(kind,power)=>music.contact(kind,power),shoot:fireInterior,place,stride,
  door:amount=>openEntrance(room.userData.entrance,amount),
})
function prepareInterior(site){
  originalInside=host===hero
  if(site===den)return
  const mission=site===precinct&&precinctHeist()
  const security=site===precinct?'vault':site===auditSite&&(data.indoorAudit||data.indoorAuditDone)?'audit':null
  roomSystems.enter(site,room.userData.plan,room.position.x,room.children.at(-1),security)
  if(security)guide.discover('indoorSecurity')
  if(mission){
    if(host!==jade.crew.janitor)roomSystems.assign(jade.crew.janitor,-2.5,3.8)
    if(host!==jade.crew.vane)roomSystems.assign(jade.crew.vane,2.4,-1.3)
    tip('Precinct 4 • Use a badge, loop the camera or fight to the vault')
  }
}
function roomVault(run){
  const state=roomSystems.state()
  if(state?.secure!=='vault' || !precinctHeist() || level(host)>.3 || dist(host,state.terminal)>1.65)return ''
  if(host!==jade.crew.vane && !roomSystems.cameraLooped() && !state.actors.some(o=>o.name==='Evidence guard'&&(o===host||o.defeated||o.dazed>time))){
    if(run)tip('Vault locked • Link Vane, loop the camera with Q and Space, or disable the guard')
    return 'Inspect the evidence vault'
  }
  if(run){
    jade.recoverVault(state.terminal)
    roomSystems.alarm()
  }
  return 'Recover your hydraulic legs'
}
function releaseInterior(react=true){
  const previous=host
  if(previous===hero)return
  if(previous.indoor){
    previous.hull=Math.max(0,shellHealth)
    if(!previous.hull)roomSystems.wound(previous,1)
  }
  if(jade){
    const at={x:previous.x,z:previous.z,y:level(previous)}
    host=hero
    placeCore(at.x,at.z)
    host.altitude=host.g.position.y=at.y
    originalInside=true
  }else if(originalInside)host=hero
  else{
    host=hero
    exit(inside,true)
  }
  leaveBorrowedBody(previous,react)
  disguised=false
  snapFocus(host.x,level(host),host.z)
  tip(jade?'Ghost-Drive ejected • Q for a new frame':'Link released • Returned to Vale')
}
function enter(o, fromRoof = false) {
  if(inside)roomSystems.leave(host,streetExit(inside))
  clearRoomBolts()
  vertical.reset(host)
  host.perch = null
  host.altitude = 0
  host.deck = undefined
  inside = o
  furnish(o)
  if(o.id===6)blockLife.visitor(room,time)
  if (o === den) {
    const display = talon.g.clone()
    display.visible = true
    display.position.set(-4.9, 0.13, 1.35)
    display.rotation.set(0, 0.56, 0)
    display.scale.setScalar(0.85)
    const mechanic = room.children.at(-1)
    room.add(display)
    furnishLoftProps()
    room.add(mechanic)
    room.userData.display = display
  } else room.userData.display = null
  const plan = room.userData.plan
  if (fromRoof) {
    place(host, room.position.x + plan.side * 9.55, -4.85)
    host.g.position.y = host.altitude = plan.height
    if (plan.cab) plan.cab.position.y = plan.height
  } else place(host, room.position.x, 4.6)
  host.g.rotation.y = fromRoof ? Math.PI : 0
  prepareInterior(o)
  snapFocus(host.x,level(host),host.z)
  if(!film)transitionScene(true,true)
}
let loftRack, loftCat
function furnishLoftProps(){
  if(!loftRack){
    const cuboid=(w,h,d,x,y,z,color)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
      mesh.position.set(x,y,z)
      return mesh
    }
    loftRack=new T.Group()
    loftRack.add(cuboid(1.38,.19,.15,0,0,0,0x444c57))
    loftRack.add(cuboid(.21,.41,.13,-.29,-.13,0,0x6d7781))
    loftRack.add(cuboid(.52,.08,.08,.75,0,0,0xa0bbbe))
    loftRack.add(cuboid(.97,.095,.075,.28,0,0,0x89e2ce))
    loftCat=new T.Group()
    loftCat.add(cuboid(.44,.42,.71,0,.26,0,0x556067))
    loftCat.add(cuboid(.39,.34,.34,0,.37,-.43,0x6c777c))
    for(const x of [-.13,.13]){
      loftCat.add(cuboid(.09,.17,.10,x,.61,-.45,0x444f57))
      loftCat.add(cuboid(.064,.046,.021,x,.42,-.608,0x9debd0))
    }
    loftCat.add(cuboid(.075,.52,.085,0,.45,.36,0x5c666d))
  }
  const height=room.userData.plan.height
  loftRack.position.set(10.3,height+1.6,-6.42)
  loftCat.position.set(11.62,height,2.13)
  room.add(loftRack,loftCat)
  refreshLoftRack()
}
function refreshLoftRack(){
  if(!loftRack)return
  const item=arsenal.find(o=>o.id===data.block.displayWeapon&&data.weapons.includes(o.id))
  loftRack.visible=!!item
  loftCat.visible=!!data.block.home
  if(!item)return
  loftRack.children.forEach((mesh,i)=>{mesh.visible=item.melee?i===1||i===3:i<3})
  loftRack.children[0].material.color.setHex(item.color||0x444c57)
  loftRack.children[3].material.color.setHex(item.color||0x89e2ce)
}
function weaponRack(){
  const item=armory.current()
  menu('Loft  /  Weapon rack','Display an owned weapon on the wall or open your home storage.',[
    ...(item?[[ 'Display '+item.name,()=>{data.block.displayWeapon=item.id;refreshLoftRack();save()}]]:[]),
    ['Open locker',()=>inventory.open()],
    ...(data.block.displayWeapon?[['Clear display',()=>{delete data.block.displayWeapon;refreshLoftRack();save()}]]:[]),
  ],'phone')
}
function atStarterLoft() {
  return inside===den && !!data.block.home && host.altitude>0
}
function streetExit(site) {
  return site===den ? {x:site.x+1.6,z:site.z+3.5} : {x:site.x,z:site.z}
}
function openStarterLoft() {
  // Tweak gives Vex the loft above the garage. It uses the same lift,
  // bunk and amenities as the purchasable Night Crew loft.
  data.block.home = true
  enter(den)
  const plan=room.userData.plan
  place(hero,room.position.x+13.35*plan.side,-4.6)
  hero.altitude=hero.g.position.y=plan.height
  plan.cab.position.y=plan.height
  hero.g.rotation.y=Math.PI*.5
  snapFocus(hero.x,plan.height,hero.z)
}

function exit(to = inside,returningOutside=false) {
  blockLife.leave()
  room.visible = false
  if(!returningOutside)host.altitude = 0
  inside = null
  const door=streetExit(to)
  const wasLocal=host.indoor && !returningOutside
  roomSystems.leave(returningOutside?null:host,door)
  clearRoomBolts()
  if(wasLocal && !bots.includes(host))bots.push(host)
  if(originalInside && host!==hero)placeCore(door.x+1.1,door.z)
  originalInside=false
  if(!returningOutside)place(host,door.x,door.z)
  snapFocus(host.x,level(host),host.z)
  if(!film&&!shutdown)transitionScene(false,true)
}
const ownsTalon=()=>data.vehicles.includes('talon')
const vehiclePart=key=>['tuned','stabilized','reinforced'].includes(key)
const talon = makeTalon(5.6, 19.5, ownsTalon()?data.paint:0)
const airService = flightService()
const multiplayer=online(scene,hero,talon,menu,tip)
let crownBattle=false
const crown=lostCrown(data,{
  den,insert,enter,places:[start,places.find(o=>o.name==='Clinic'),places.find(o=>o.name==='Metro')],menu,save,radio:{play:(...args)=>radio.play(...args)},earn,tip,
  route(){pin=null;data.trace=data.followLedger=false;save()},
  hire(type){
    contract(type)
    if(job){
      job.crown=data.crown
      if(job.parcel)job.cargo.name='Sable’s contract'
      if(job.rider)job.target.name='Pick up the surgeon'
    }
  },
  fight(){
    if(ride||heat||host.machine)return tip('Lose the patrol and return on foot')
    fights.start(host,time)
    crownBattle=!!fights.gang.length
  },
  race(){startRace();if(job)job.crown=8},
  restore(){
    data.skills=[...new Set([...data.skills,...branches.flatMap(b=>b[1].map(s=>s[0]))])]
    data.rep=Math.max(data.rep,2*data.skills.length)
    for(const item of arsenal)if(!data.weapons.includes(item.id)){
      data.weapons.push(item.id)
      data.inventory[item.id]='locker'
    }
    health=energy=100
    hero.g.scale.setScalar(1.12)
    flash('#ffc654')
  }
})
refreshLanguage()
if(data.crown===10)hero.g.scale.setScalar(1.12)
const vertical = verticalRoutes(roofs, data, { tone, earn })
const radio = missionRadio($('comms'), data, save, music)
const ops = operations(data, {
  say: radio.play,
  menu,
  tip,
  crime,
  earn,
  save,
  tone,
  finale: archiveScene,
  finish: finishJob,
})
const ranks = ['Runner', 'Wheelman', 'Fixer', 'Underboss', 'Legend']
const rank = () => ranks[Math.min(4, Math.floor(data.rep / 3))]
const upgrades = [
  ['tuned', 'Vector motor', 'Faster acceleration and a higher top speed', 600],
  ['stabilized', 'Grip control', 'Corner harder without sliding', 400],
  ['reinforced', 'Ceramic frame', 'Reduce crash damage to the Talon and pilot', 700],
  ['battery', 'Dual capacitor', 'Recover 0.5 extra link per second', 550],
  ['stride', 'Servo legs', 'Double-tap Shift to dash', 450],
  ['echo', 'Ghost relay', 'Hold a stolen badge for 40 seconds', 800],
]
function applyParts() {
  for (let [key] of upgrades) talon[key] = data.parts.includes(key)&&(!vehiclePart(key)||ownsTalon())
  talon.sportSuspension=ownsTalon()&&!!data.block?.sportSuspension
  talon.emitterMount=ownsTalon()&&!!data.block?.emitterMount
  fitTalon(talon, ownsTalon()?data.paint:0)
  const display = room.userData.display
  if (display)
    display.children.forEach((part, i) => {
      if (part.isMesh) part.geometry = talon.g.children[i].geometry
    })
}
applyParts()
function counter() {
  if (!inside || roomSystems.counter(false)) return null
  const at = localAction(room.userData.plan, host, room.position.x)
  return at === 'counter' || (inside.brand && at === 'station') ? inside : null
}
function trains(branch) {
  const vendor = counter()
  return vendor === den || vendor?.brand?.branches?.includes(branch)
}
function trackShop(shop) {
  pin = shop
  tip(shop.name + ' • ' + district(shop) + ' • ' + Math.round(dist(origin(), shop)) + ' m')
}
function stockist(field, id) {
  const shop = nearest(stores, origin(), (o) => o.brand[field]?.includes(id))
  if (shop) trackShop(shop)
}
function directory(kind) {
  if (!kind) {
    return menu(
      'Shop directory',
      'Choose a trade to compare stock and mark a door on the map.',
      Object.entries(trades).map(([name, trade], i) => [
        name,
        () => directory(name),
        [trade.icon, ['Weapons and earned rewards', 'Skill training and Talon parts', 'Outfits for Vale'][i]],
      ]),
      'board',
    )
  }
  const options = brands
    .filter((brand) => brand.kind === kind)
    .map((brand) => {
      const shop = nearest(stores, origin(), (o) => o.brand === brand)
      if (!shop) return null
      const stock = brand.gear
        ? arsenal.filter((item) => brand.gear.includes(item.id)).map((item) => item.name)
        : brand.styles
          ? brand.styles.map((i) => looks[i][0])
          : [
              ...brand.branches.map((i) => branches[i][0]),
              ...upgrades.filter(([key]) => brand.parts.includes(key)).map((item) => item[1]),
            ]
      return [
        shop.name + '  /  ' + district(shop),
        () => trackShop(shop),
        [shop.icon, stock.join(' • '), Math.round(dist(origin(), shop)) + ' m'],
      ]
    })
  options.push(['All shops', () => directory()])
  menu(kind, 'Select a brand to track its nearest branch.', options.filter(Boolean), 'board')
}
function wardrobe() {
  const shop = counter()
  if (!shop?.brand?.styles) return directory('Clothing')
  const available = [...new Set([...shop.brand.styles, ...data.wardrobe])]
  const rows = available.map((index) => {
    const [name, , , hat, price] = looks[index]
    const owned = data.wardrobe.includes(index)
    return [
      name + '  /  ' + (index === data.look ? 'Equipped' : owned ? 'Wear' : '₡' + price),
      () => {
        if (counter() !== shop) return
        const wear = () => {
          if (!data.wardrobe.includes(index)) data.wardrobe.push(index)
          data.look = index
          dressVale(hero, index,data.block.lens)
          save()
          tip('Vale • ' + name)
        }
        if (owned) return wear()
        menu(
          name,
          fitting(index) + tr(hat) + ' • ₡' + price + '　/　' + tr('Balance') + ' ₡' + data.cash,
          [
            [
              'Buy and wear  ₡' + price,
              () => {
                if (counter() === shop && shop.brand.styles.includes(index) && !data.wardrobe.includes(index))
                  pay(price, wear)
              },
            ],
            ['Clothing', wardrobe],
          ],
          'wardrobe',
        )
      },
      ['shirt', hat],
    ]
  })
  menu(
    shop.name,
    'Vale • ₡' + data.cash + '　/　' + tr('Change owned outfits here for free.'),
    rows,
    'wardrobe',
  )
  available.forEach((v, i) => {
    panel.actions[i].style.setProperty('--cloth', looks[v][1])
    panel.actions[i].style.setProperty('--edge', looks[v][2])
  })
}
function trade(shop) {
  if (shop.brand.gear) return armory.open()
  if (shop.brand.styles) return wardrobe()
  menu(
    shop.name,
    shop.brand.branches.map((i) => branches[i][0]).join(' • '),
    [
      ['Skills  /  ' + points() + ' SP', tree],
      ['Buy upgrades', tune],
      ['Other mechanics', () => directory('Mechanic')],
    ],
    'garage',
  )
}
function canFit(key) {
  const shop = counter()
  return shop === den || shop?.brand?.parts?.includes(key)
}
function install(key) {
  if (!canFit(key)) return stockist('parts',key)
  if(vehiclePart(key)&&!ownsTalon())return pool.offer(talon,tune)
  const item = upgrades.find((o) => o[0] === key)
  if (!item || data.parts.includes(key)) return
  pay(item[3], () => {
    data.parts.push(key)
    applyParts()
    tip(item[1] + ' installed')
  })
}
function tune() {
  const list = upgrades.filter(([key]) => canFit(key) && !data.parts.includes(key))
  menu(
    'Workshop  /  ₡' + data.cash,
    list.length
      ? list.map(([, name, desc]) => '<strong>' + name + '</strong>  ' + desc).join('<br>')
      : data.parts.length === 6 ? 'All six upgrades installed.' : 'All parts at this shop installed.',
    list.map(([key, name, , price]) => [name + (vehiclePart(key)&&!ownsTalon()?' • Requires Talon':'  ₡'+price), () => install(key)]),
    'garage',
  )
}
function applyGlow(){
  const color=ownsTalon()&&data.block.kit&&data.block.glow
  if(!color&&!talon.accent)return
  if(!talon.accent){
    const glow=new T.Mesh(new T.PlaneGeometry(3.2,5.6),new T.ShaderMaterial({
      uniforms:{tint:{value:new T.Color()}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 p;uniform vec3 tint;void main(){float a=1.-smoothstep(.42,1.,max(abs(p.x),abs(p.y)));gl_FragColor=vec4(tint,a*.6);}'
    }))
    glow.rotation.x=-Math.PI/2
    glow.position.y=.12
    talon.g.add(glow)
    talon.accent=glow
  }
  talon.accent.visible=!!color
  talon.accent.material.uniforms.tint.value.set(color||0)
  const display=room.userData.display
  if(display && display.children.length<talon.g.children.length)display.add(talon.accent.clone())
  if(display)display.children.at(-1).visible=!!color
}
function underglowMenu(){
  if(!ownsTalon())return pool.offer(talon,garage)
  menu('Garage  /  Underglow','A single kit includes all three colors.',[
    ['Sea glass',0x63d6bf],['Amber',0xff9358],['Ice',0x99b5ff],['Off',0],
  ].map(([label,color])=>{
    const cost=color&&!data.block.kit?150:0
    return [label+(cost?'  ₡150':''),()=>pay(cost,()=>{
      if(color)data.block.kit=true
      data.block.glow=color
      applyGlow()
      tip('Underglow • '+label)
    })]
  }),'phone')
}
function benchMods(){
  const item=armory.current()
  if(!item?.shot && !item?.lob)return tip('Equip a ranged emitter first • I')
  const s=data.block
  s.mods??={}
  const mod=s.mods[item.id]
  menu('Workbench  /  '+item.name,'Installed  '+(mod||'Stock')+'   •   Replacing a module costs ₡120.',[
    ['Hush  /  Smaller noise radius','Hush'],['Flux  /  Shorter cooldown','Flux'],['Stock',''],
    ...(item.shot ? [
      ...(!item.scopedRange?[['Optic  /  Z to aim farther','Optic']]:[]),
      ['Extended cell  /  25% less link per shot','Cell'],
      ['Arc jacket  /  Stuns chassis and stalls vehicles','Arc'],
    ] : []),
  ].map(([label,key])=>[label,()=>{
    if(key===mod)return
    pay(key?120:0,()=>{s.mods[item.id]=key;tip(item.name+' • '+(key||'Stock'))})
  }]),'phone')
}
function opticalFitting(){
  if(jade&&data.jade.step<20)return tip('Recover your original head before fitting a lens')
  const {lens}=data.block
  menu('Clinic  /  Lens finish','Cosmetic lens tints fit your own chassis. Scanner performance stays the same.',[
    ['Factory cyan',''],['Copper','#f2a868'],['Palest jade','#99e4a4'],['Violet','#c1a8ff'],
  ].map(([label,color])=>[label+(color===lens?' • Fitted':color?' • ₡90':''),()=>{
    if(color===lens)return
    pay(color?90:0,()=>{
      data.block.lens=color
      dressVale(hero,data.look,color)
      tip('Lens • '+label)
    })
  }]),'wardrobe')
}
function implants(){
  const s=data.block
  menu('Clinic  /  Neural socket','Street cred  '+s.cred+'   •   Active  '+(s.socket||'None')+'<br>Swap owned implants freely here.',[
    ['Spring  /  Second jump & double-Shift air dash','Spring',0],
    ['Veil  /  Smaller trace, faster heat decay','Veil',4],
    ['Reflex  /  F8 to slow nearby action','Reflex',0],
    ['Thermal  /  F8 to detect active chassis','Thermal',5],
    ['Talons  /  Concealed directional blades','Talons',7],
  ].map(([label,key,cred])=>[label+(s[key]?'':'  ₡350'),()=>{
    if(key==='Reflex'&&!s.Reflex&&!factions.trusted())return tip('Requires +3 standing with a district faction')
    if(s.cred<cred)return tip('Requires '+cred+' street cred')
    pay(s[key]?0:350,()=>{s[key]=true;s.socket=key;tip(key+' online')})
  }]),'phone')
}
function garage() {
  if (counter() !== den) return tip('Walk to the garage counter')
  const price = data.crew.includes('returned') ? 0 : Math.ceil(talon.damage * 340)
  const options = [
    ['Buy upgrades', tune],
    ...(ownsTalon()?[
    [
      'Respray',
      () =>
        menu(
          'Talon  /  Paint shop',
          'The first coat is on the house. Repaint whenever you like.',
          finishes.map(([name], i) => [
            name,
            () => {
              data.paint = i
              applyParts()
              save()
              tip('Paint • ' + name)
            },
          ]),
          'paint',
        ),
    ],
    [
      'Repair  ₡' + price,
      () =>
        pay(price, () => {
          talon.damage = 0
          talon.exploded = false
          talon.disabled = 0
          talon.g.children[0].scale.z = 1
          tip('Talon fully restored')
        }),
    ],
    ['Talon  /  Underglow',underglowMenu],
    ['Vehicle fittings',()=>menu('Talon  /  Vehicle fittings','Install at the garage. Your registration keeps both fittings.',[
      ...(!data.block.sportSuspension?[['Sport dampers • ₡380',()=>pay(380,()=>{
        data.block.sportSuspension=true;applyParts();tip('Sport dampers installed')
      })]]:[]),
      ...(!data.block.emitterMount?[['Emitter mount • ₡520',()=>pay(520,()=>{
        data.block.emitterMount=true;applyParts();tip('Emitter mount • Carbine recoil recovery improved')
      })]]:[]),
    ],'garage',null,garage)],
    ]:[['Buy Talon  /  ₡'+pool.cost(talon),()=>pool.offer(talon,garage)]]),
    ['Crew deck', crewDeck],
    ['Skills  /  '+points()+' SP',tree],
    ['Shop directory',()=>directory()],
    ['Loft  /  Housing',blockLife.home],
    ['Emitter bench',benchMods],
  ]
  menu(
    garageName,
    ownsTalon()?'TALON   •   ' +
      finishes[data.paint][0] +
      '   •   ' +
      Math.round((1 - talon.damage) * 100) +
      '% hull<br>' +
      data.parts.length +
      ' of 6 upgrades installed. Press C outside to recall your vehicle.':
      'Buy the Talon for delivery and customization. Personal upgrades work without a car.',
    options,
    'garage',
  )
}
function briefing() {
  if (job) return tip('Finish the current job or cancel it first.')
  const next = briefs[data.crew.length]
  if (!next) return
  menu('Mika  /  ' + next[0], conversation(crewCalls[data.crew.length]) + next[1], [
    [
      'Accept contract',
      () => {
        pin = null
        job = ops.start()
        tip(job.target.name)
      },
    ],
  ], 'brief')
}
const radioQuest = airwaves(data, {
  refrain: done => games.refrain(done),
  menu,
  tip,
  earn,
  crime,
  music,
  track: (s) => {
    pin = s
  },
  start: (contract) => {
    pin = null
    job = contract
  },
  finish: finishJob,
})
const machines = fleet(precinct,stairs,zeroSlot)
const repairs = wallRepairs(data, { earn, bypass: (pattern, done) => ops.repairBoard(pattern, done) })
const post = airmail(data, { earn, tip, menu })
const grounded = new WeakMap()
const network = relayNetwork(data, machines, precinct, { save, earn, tone, tip, menu })
const games = arcade({
  menu,
  panel,
  earn,
  music,
  hub: miniGames,
  keys, tone,
})
function miniGames(section) {
  const gamesFound=[
      ['Midnight Cup', cupMenu, ['cup', 'Jump into the Talon • Five street races']],
      ['Night races', () => racing(true), ['flag', 'Two skyways, two sprints and Outer Loop']],
      ['Car racing', () => vehicleMenu(false), ['car', 'Talon or Taxi • Two street sprints']],
      ['Air racing', () => vehicleMenu(true), ['air', 'Swift or Atlas • Two aerial courses']],
      ['Puck League', () => league(true), ['puck', '1v1 or 2v2 • Four clubs']],
      ['Drone trials', droneMenu, ['car', 'Three driving challenges']],
      ['Ramen Rush', games.ramen, ['bowl', 'Chop, cook and deliver five bowls']],
      ['Metro Switch', games.metro, ['rail', 'Run between switches and route ten trains']],
      ['Memory game', games.memory, ['keys', 'Find eight matching pairs']],
      ['Run the wire', wireMenu, ['bolt', 'Sprint across three lights in seven seconds']],
      ['The missing beat', games.song, ['sound', 'Rebuild a loop on the sequencer']],
      ['Power bypass', games.power, ['pixels', 'Black out three circuits']],
      ['Low Water', flightMenu, ['air', 'Fly through five rings over the canal']],
    ].filter(([name])=>guide.has(unlocks[name]))
  const gamesByType={
    'Racing':gamesFound.filter(([name])=>['Midnight Cup','Night races','Car racing','Air racing'].includes(name)),
    'Sports & trials':gamesFound.filter(([name])=>['Puck League','Drone trials','Run the wire','Low Water'].includes(name)),
    'Arcade':gamesFound.filter(([name])=>['Ramen Rush','Metro Switch','Memory game','The missing beat','Power bypass'].includes(name)),
  }
  if(typeof section==='string' && gamesByType[section]?.length)
    return menu(section,'Choose a discovered game.',gamesByType[section],'minigames',null,()=>miniGames())
  const options=Object.entries(gamesByType).filter(([,games])=>games.length).map(([name,games])=>[
    name,()=>miniGames(name),[name==='Racing'?'flag':name==='Arcade'?'play':'cup','',String(games.length)],
  ])
  if(boot && !options.length)options.push(['Explore the city',()=>begin()])
  if(!boot && mysteryLead(false))options.push(['Follow a mystery lead',()=>mysteryLead(true)])
  menu('Play Mini Games',options.length?'':'Look for ? markers in the city to discover games.',options,'minigames')

}
function carEmitter() {
  const item = armory.current()
  return item?.car ? item : null
}
function chaseMenu() {
  if (job || street.active()) return tip('Finish the current job first')
  const ready = carEmitter()
  menu(
    'Car chases',
    'Intercept a runaway delivery drone. Drive to the beacon in any car. Stay close and hit it between cyan shields before it escapes.' +
      '<br>J • Fire ahead　 /　 Click • Aim and fire',
    [
      ...(ready ? [] : [['Find Pulse', ()=>stockist('gear','pulse'), ['bolt', 'Equip Pulse, Prism, Spark or Comet first', 'I']]]),
      ...pursuits.map(event => [
        event.type,
        () => {
          if (!carEmitter()) return stockist('gear','pulse')
          pin = null
          job = dispatch(event)
          showMissionBrief(event.type,job.target,[
            ['DISPATCH','The courier drone is still on its route. Drive to the pickup beacon to intercept.'],
            ['DISPATCH','Click the drone or fire ahead with J. Hit it between shield pulses before it reaches extraction.'],
          ])
        },
        ['car', event.route + ' • ' + event.layers + ' hits', '₡' + event.reward],
      ]),
    ],
    'board',
  )
}
function crewDeck(section='') {
  const groups={
    'Side missions':()=>[
      ...(!jade && briefs[data.crew.length] && !job ?
        [['Crew contract',briefing,['job',briefs[data.crew.length][0]]]] : []),
      ['Field contracts',fieldJobs.open,['job','Special assignments around the canal','F4']],
      ...(auditAvailable()?[['Quiet Audit',auditBrief,['job','An indoor surveillance job at Metro']]]:[]),
      ...(!jade?[['Quest log',quests,['book','Story, side cases and rewards']]]:[]),
      ...(job?[['Current job',()=>crewDeck('Current job'),['job',job.type]]]:[]),
      [jade?'Scrap-Net communicator':'Nightline',communicator,['mail','Messages, briefs and local work','P']],
      ...(!jade ? [surveyOption()] : []),
      ['Faction territories',()=>factions.open(),['map','Brokers, contraband and safe charging']],
      ['Investigations',()=>sideStories.open(()=>crewDeck('Side missions')),['book','Follow multi-stage stories across the city']],
      ['Other cases',()=>crewDeck('Other cases'),['job','Relays, clinic work and local investigations']],
    ],
    'Current job':()=>job?[
      ['Resume '+job.type,()=>{pin=null},['play','Return to the active route']],
      ['Cancel job',()=>{job=null;pin=null},['close','End the current job']],
    ]:[],
    'Other cases':()=>[
      ...(!jade && (data.followLedger || (data.trace && data.chapter!==3)) ? [
        ['Resume Ghost Signal',()=>{data.trace=data.followLedger=false;pin=null;save()},['play','Return to the main story']],
      ]:[]),
      ...(!job && data.relay<3?[['Borrowed Time  '+data.relay+'/3',()=>{
        pin=null
        data.followLedger=false
        save()
        network.briefing()
      },['bolt','Review the relay challenge']]]:[]),
      ['Dead Air  '+data.air.filter(Boolean).length+'/4',radioQuest.guide,['radio','Find the pink holograms']],
      ['Street clinics',clinics.guide,['home','Restore a neighborhood clinic','O']],
      ...(!job&&!payroll.done()?[payroll.option()]:[]),
    ],
    'Vehicles & travel':()=>[
      ['Map',()=>cityMap(),['map','Find a place and set a waypoint','M']],
      ...(!ride&&!inside?[
        ['Vehicle market',flightDeck,['air','Buy vehicles and request delivery','Y']],
        ...(ownsTalon()?[['Recall Talon',recall,['car','Bring your car nearby','C']]]:[]),
      ]:[]),
      [counter()===den?'Garage':data.block.home?'Find apartment & garage':'Find garage',counter()===den?garage:()=>{pin=den},
        ['home',data.block.home?'Apartment upstairs from vehicle repairs':'Vehicle repairs and upgrades']],
      ...transitOptions(),
    ],
    'Gear & upgrades':()=>[
      ['Inventory',inventory.open,['bolt',armory.ready()?'Gear reward ready':'Manage hands, backpack and locker','I']],
      ['Skills  '+points()+' SP',tree,['skills','Review upgrades','K']],
      ['Shop directory',()=>directory(),['shirt','Weapons, mechanics and clothing']],
    ],
    'Games & races':()=>[
      ['Foundry derby',()=>openDerby(),['flag','Ram three rivals in the scrapyard']],
      ['Night races',racing,['flag','Find a race or resume your run','T']],
      ['Play Mini Games',miniGames,['play','Replay games discovered in the city']],
      ...(guide.has('puck')?[['Puck League  '+data.cups.length+'/4',league,['cup','Find a rink and challenge a club']]]:[]),
      ...(!job?[['Car chases',chaseMenu,['car','Intercept runaway delivery drones']],[
        fights.gang.length?'Withdraw from street fight':'Street fight  /  Wire Dogs',
        ()=>{
          if(fights.gang.length)return fights.finish()
          if(inside||boarding||ride||host.machine||level(host)||jump||heat||street.active()||match)
            return tip('Start on foot at street level with no patrol chasing you')
          fights.start(host,time)
        },['bolt','Face two rivals on this block for ₡250']]]:[]),
      ...(multiplayer.enabled?[['City online',multiplayer.open,['play','Tag, checkpoint rally and rivals']]]:[]),
    ],
  }
  if(typeof section==='string' && Object.hasOwn(groups,section)){
    return menu(section,'',groups[section](),'crew',null,
      ['Other cases','Current job'].includes(section)?()=>crewDeck('Side missions'):()=>crewDeck())
  }
  const objective=job?.type || fieldJobs.current()?.title || factions.current()?.title || jade?.objective().title ||
    (surveying() && survey.instruction(host)) || crown.current()?.[2] || story[data.chapter]?.[2]
  menu(jade?'Vex-9':'Night Crew  /  '+rank(),
    '<div class="crew-status"><b>'+data.rep+' REP · '+(jade?data.cash.toLocaleString()+' Scrap':'₡'+data.cash.toLocaleString())+'</b>'+
    (objective?'<span>'+objective+'</span>':'')+'</div>',[
      ['Mission journal',journal,['book','Active objectives and story so far','L']],
      ['Side missions',()=>crewDeck('Side missions'),['job','Contracts, messages and investigations']],
      ['Vehicles & travel',()=>crewDeck('Vehicles & travel'),['car','Map, transport and garage']],
      ['Gear & upgrades',()=>crewDeck('Gear & upgrades'),['skills','Inventory, skills and shops']],
      ['Games & races',()=>crewDeck('Games & races'),['flag','Races, fights and arcade games']],
      ['The Block',()=>blockLife.open('',crewDeck),['home','Apartments, businesses and local services','F3']],
      ['Field guide',controls,['keys','Controls and discoveries','F1']],
    ],'crew')
}
function quests() {
  const active = story[data.chapter]
  const options = [
    [
      active?.[1] || crown.current()?.[0] || data.ending,
      journal,
      [
        'book',
        active
          ? 'Main story • Chapter ' + (data.chapter + 1) + '/5 • Review and track'
          : crown.current() ? 'Lost Crown • ' + (data.crown+1) + '/10' : 'Story complete • Read the ending',
        'L',
      ],
    ],
  ]
  if (job)
    options.push([
      'Resume ' + job.type,
      () => {
        pin = null
      },
      [
        'play',
        job.course && !job.index
          ? 'Drive through the starting gate'
          : job.target.name + ' • ' + Math.ceil(job.limit) + 's left',
      ],
    ])
  else if (briefs[data.crew.length])
    options.push([
      briefs[data.crew.length][0],
      briefing,
      ['job', 'Crew contract ' + (data.crew.length + 1) + '/3 • Read Mika’s briefing'],
    ])
  options.push(surveyOption())
  if (!job && !payroll.done()) options.push(payroll.option())
  if (!job) options.push(['Car chases', chaseMenu, ['car', 'Intercept runaway delivery drones']])
  if (data.relay < 3)
    options.push([
      'Borrowed Time',
      network.briefing,
      ['bolt', data.relay + '/3 • Recover voice fragments • ₡300 each'],
    ])
  options.push(['Sol / ' + phone.name(), phone.sol, ['mail', phone.caseHint()]])
  if (!data.echo && !data.ending)
    options.push(['Last backup', findPip, ['home', 'Find Pip before Karaoke • Bring a cell or ₡250']])
  options.push(
    [
      'Dead Air',
      radioQuest.guide,
      ['radio', data.air.filter(Boolean).length + '/4 • Restore a pirate broadcast'],
    ],
    ...(guide.has('puck')?[[ 'Puck League', league, ['cup', data.cups.length + '/4 clubs defeated • ₡400 per first win']]]:[]),
    ['Night races', racing, ['flag', 'Race two rivals for podium bonuses', 'T']],
    ['Exploration', () => cityMap(), ['map', 'Race, collect recordings and meet witnesses', 'M']],
    ['District leads',()=>districtLeads(quests),['radio','Read outpost signals and other local requests']],
    ['Street jobs', phone.dispatch, ['car', 'Ask Dispatch for deliveries and taxi fares']],
  )
  menu(
    'Quests',
    job
      ? 'Finish or cancel your timed job before starting another.'
      : 'Select a story to see its next step. Tracking a destination replaces the gold route.',
    options,
    'board',
  )
}
function findPip() {
  pin = { x: witness.x, z: witness.z, name: 'Pip  /  Tape mechanic' }
}
function journal() {
  if(jade)return jade.journal()
  const missions = []
  const active = story[data.chapter] || crown.current()
  const mainTitle = story[data.chapter]?.[1] || crown.current()?.[0]
  const onMain = !job && !pin && !sideStories.tracked() && !relayMission.tracked() && !following() && !surveying() && (!tracing() || data.chapter === 3)
  function track(flag) {
    sideStories.pause()
    data.indoorAuditTracked=false
    pin = null
    relayMission.track(null)
    data.surveyActive = data.trace = data.followLedger = false
    if (flag) data[flag] = true
    save()
  }
  if (job) {
    const target = job.course
      ? job.index ? 'Gate ' + job.index + ' / ' + (job.course.length-1) : 'Drive through the starting gate'
      : job.target?.name || job.route || job.type
    const clock = job.course && !job.index ? '' : ' • ' + Math.ceil(job.limit) + 's'
    missions.push({
      title: 'Resume ' + job.type, icon: job.course ? 'flag' : 'job',
      hint: target + clock + ' • ₡' + payout(job) + (job.cargo ? ' • ' + job.cargo.status() : ''),
      action: () => { pin = null }, tracked: goal() === job.target,
    })
  }
  if (active) {
    missions.push({
      title: (job ? 'Main story • ' : onMain ? 'Resume ' : 'Track ') + mainTitle,
      hint: job ? 'Finish or cancel the timed job to switch routes.'
        : onMain && story[data.chapter] ? storyStep() : active[2],
      icon: 'book', tracked: onMain, action: () => track(),
    })
  }
  if (!survey.done() && (data.surveyActive || data.survey > 0)) {
    const progress = data.survey < 3 ? data.survey + '/3 • Scan terrain'
      : data.survey === 3 ? 'Q • Iona • Tap Space on cyan five times'
      : (data.survey-4) + '/2 • G beside the marked survivor'
    missions.push({
      title: 'Blind Spots • ' + survey.title(), icon: 'scope', tracked: surveying(),
      hint: surveying() && !inside && !ride ? survey.instruction(host) : progress,
      action: survey.brief,
    })
  }
  if (data.relay < 3 && data.chapter !== 3 && (data.trace || data.relay)) {
    missions.push({
      title: 'Borrowed Time  ' + data.relay + '/3', icon: 'bolt', tracked: tracing(),
      hint: network.instruction(host), action: () => track('trace'),
    })
  }
  if (phone.active() || ['accepted','copy'].includes(data.ledger)) {
    missions.push({
      title: 'Eleven Seconds', icon: 'mail', tracked: following(),
      hint: phone.goal().name, action: () => track('followLedger'),
    })
  }
  if(blockLife.route)missions.push({title:'Nightline  /  Local job',icon:'job',hint:blockLife.route.name,action:()=>{pin=blockLife.route}})
  const investigation=sideStories.tracked()
  if(investigation)missions.push({title:investigation.title,icon:'book',hint:investigation.hint,
    action:()=>sideStories.open(journal),tracked:goal()===investigation.target})
  const field=fieldJobs.current()
  if(field)missions.push({title:field.title,icon:'job',hint:field.hint,action:fieldJobs.open,tracked:true})
  const factionCase=factions.current()
  if(factionCase)missions.push({title:factionCase.title,icon:'job',hint:factions.routed(),action:factions.open,tracked:pin===factionCase.target})
  const readyClinic = clinics.sites.find(s => data.clinics[s.name] === 'ready')
  if (readyClinic) missions.push({
    title:'Street clinics', icon:'home', hint:readyClinic.name, action:clinics.guide,
  })
  if (street.active()) missions.push({title:'Drone trial', icon:'car', hint:street.status(), action:()=>{}})
  if (fights.gang.length) missions.push({title:'Wire Dogs', icon:'bolt', hint:'Wire Dogs • X to strike • Space to dodge', action:()=>{}})
  const air = data.air.filter(Boolean).length
  if (air && !data.air[3] && !job?.wire) missions.push({
    title: 'Dead Air  ' + air + '/4', icon:'radio',
    hint:sites.find((site,i)=>radioQuest.ready(i) && !radioQuest.done(i))?.name,
    action:radioQuest.guide,
  })
  const relay=relayMission.tracked()||relayMission.next()
  if (relay && relayMission.known()) missions.push({
    title:'Lost Frequency  ' + relayMission.count() + '/4', icon:'radio',
    hint:relay.site+' • '+relay.name, action:()=>relayBrief(undefined,journal),
    tracked:!job&&!pin&&!!relayMission.tracked(),
  })
  const witnessSite = nearest(villages, origin(), (o) => !data.visits.includes(villages.indexOf(o)))
  if (witnessSite && data.visits.length) missions.push({
    title:'Four witnesses  ' + data.visits.length + '/4', icon:'home',
    hint:witnessSite.name, action:()=>{pin=witnessSite},
  })
  if (payroll.active()) missions.push({
    title:payroll.title, hint:payroll.hint(time,ride), icon:'job', tracked:onShift(), action:payroll.brief,
  })
  const localStop=landmarks.includes(pin)?pin:null
  missions.push({title:'District routes  '+runs.total(),icon:'map',tracked:!!localStop && !job,
    hint:localStop?localStop.name+' • '+localStop.task:'Find work in seven neighborhoods',
    action:localStop?()=>runs.regionMenu(localStop.region):runs.directory})
  if (pin && !pin.field && !pin.local && !pin.shiftCase && !localStop && goal() === pin) missions.push({
    title:'Waypoint • ' + (pin.name || 'Custom location'), icon:'map',
    hint:'Clear pin', key:Math.round(dist(origin(),pin))+' m', action:()=>{pin=null},
  })
  const {body, options} = journalPage({
    data, briefs, missions, recap:storyJournal(data,story,needsCourier(),disguised,crown),
    log:radio.log, ledgerResult:phone.result(), quests, map:()=>cityMap(),
  })
  menu('Journal', body, options, 'journal')
  if (job) {
    // Keep progress visible while the clock is running without stealing the route.
    for (let i=1;i<missions.length;i++) panel.actions[i].disabled = true
  }
}
function workDeck() {
  menu('Work vehicles','₡'+data.cash+'　•　F to board • G to operate',
    yard.fleet.map(c=>pool.card(c,workDeck)),'hangar')
}
function parkingDirectory() {
  const lots = [...airService.lots].sort((a,b)=>dist(host,a)-dist(host,b)).concat(airService.roofLots)
  menu('Flight parking','Free public aircraft • F to board • V to fly',lots.map(lot=>{
    const names = airService.parked(lot).map(c=>c.type)
    const status=names.join(' • ') || 'No aircraft parked'
    return [lot.name,()=>{pin=lot},['air',lot.roof ? status+' • '+lot.roof.h+' m ↑' : status,Math.round(dist(host,lot))+' m']]
  }),'hangar')
}
function flightDeck() {
  if (ride || inside || boarding || host.machine) return tip('Recall from street level on foot')
  menu(
    'Vehicle market',
    '₡'+data.cash+'　•　Buy once to unlock delivery. Public parking stays free.',
    [
      ...[...airService.fleet,talon].map(c=>pool.card(c,flightDeck)),
      ['Work vehicles', workDeck, ['car', 'Buy or deliver work vehicles', yard.fleet.filter(pool.owns).length+'/'+yard.fleet.length]],
      ['Flight parking', parkingDirectory, ['map', 'Find a public Swift or Atlas', String(airService.lots.length+airService.roofLots.length)]],
      pool.card(raceTaxi,flightDeck),
      pool.card(personalBike,flightDeck),
      pool.card(personalSkiff,flightDeck),
    ],
    'hangar',
  )
}
function dockGetaway(site,locked){
  const bays=[...curbs(5)].filter(p=>dist(p,site)>6 && dist(p,site)<22)
    .sort((a,b)=>Math.abs(dist(a,site)-11)-Math.abs(dist(b,site)-11))
  const spot=bays.find(p=>freeParking(p)&&lineOpen(site,p,.45))||deliverySpace(site)
  if(!spot)return
  const car=vehicle(spot.x,spot.z,'Apex',spot.angle??0)
  Object.assign(car,{taken:true,jadeLocked:locked,jadeGetaway:true})
  attachBody(car)
  vehiclesAndCargo.push(car)
  return car
}
function freeParking(point){
  return clear(point.x,point.z,2.7)&&
    !cars.some(o=>dist(o,point)<4.2)&&!props.some(o=>dist(o,point)<3.6)&&
    !bots.some(o=>!o.inDoor&&(!o.cop||o.active)&&dist(o,point)<2.8)
}
function deliverySpace(origin=host){
  for(let r=3.7;r<=16;r+=1.3)for(let k=0;k<16;k++){
    const a=k*Math.PI/8
    const point={x:origin.x+Math.cos(a)*r,z:origin.z+Math.sin(a)*r}
    if(freeParking(point)&&lineOpen(origin,point))return point
  }
}
const moorings=canalAccess.flatMap(x=>[-1,1].map(side=>({
  name:'Quay stairs',x,z:canalCenter(x)+side*10.3,side
}))).filter(o=>clear(o.x,o.z,.55)&&clear(o.x,canalCenter(o.x)+o.side*7.7,.9,true))
function requestMooring(){
  const docks=moorings.filter(dock=>dist(host,dock)<=7).sort((a,b)=>dist(host,a)-dist(host,b))
  for(const dock of docks){
    const p={x:dock.x,z:canalCenter(dock.x)+dock.side*7.7,angle:-Math.PI/2}
    if(!cars.some(c=>c!==personalSkiff&&dist(c,p)<4))return p
  }
}
function recall(craft = talon) {
  if(!pool.owns(craft))return tip('Buy this vehicle first • Y for the market')
  if(craft===blockLife.vehicle)return tip('Finish the active job before moving this vehicle')
  if(craft.towed||craft.hop||craft.dropping)return tip('Vehicle unavailable')
  if (craft.load || craft.joint) return tip('Release the load before recall')
  if (craft.burning) return tip('Vehicle fire')
  if (boarding || host.machine || ride || inside || host.upper || host.deck !== undefined || jump || host.fall)
    return tip('Recall from street level on foot')
  if (heat > 0 || search?.car === craft) return tip('Delivery unavailable while wanted or flagged')
  const point=craft.boat?requestMooring():deliverySpace()
  if(!point){
    if(craft.boat){
      const dock=nearest(moorings,host)
      if(dock)pin=dock
      return tip('Skiff delivery • Follow the marker to the quay stairs')
    }
    return tip('Move to a wider street to request delivery')
  }
  const {x,z}=point
  if(!craft.rigid && (craft===personalBike||craft===personalSkiff)){
    const parked=vehicle(x,z,craft.type,point.angle??host.g.rotation.y)
    Object.assign(craft,parked,{taken:true})
    if(craft===personalSkiff){craft.top=13;craft.waterPoint={x,z}}
    cars[cars.indexOf(parked)]=craft
    attachBody(craft)
    vehiclesAndCargo.push(craft)
  }
  const angle=point.angle??host.g.rotation.y
  craft.rigid.setTransform({ x, y: z }, -angle)
  craft.rigid.setLinearVelocity({ x: 0, y: 0 })
  craft.rigid.setAngularVelocity(0)
  craft.platform = null
  craft.dropping = false
  craft.supportY = craft.heave = 0
  craft.speed = 0
  craft.deck = undefined
  craft.flying = false
  craft.altitude = 0
  craft.angle = angle
  if(craft.boat)craft.waterPoint={x,z}
  place(craft, x, z)
  flash('#2cffed')
  tone(490)
  const restricted=drivingRestriction(craft)
  if(restricted)return tip(pool.name(craft)+' • '+restricted)
  if(craft.canFly && drivingRestriction(craft,true))return tip(pool.name(craft)+' delivered • F to board')
  tip(pool.name(craft)+(craft===raceTaxi?' delivered • F to board, E for fares':craft.tool?' • F → G  '+craft.action:craft.canFly?' delivered • F to board, V to fly':' delivered • F to board'))
}
const pilotFrames = new Set(['Courier','Scout','Officer'])
function drivingProfile(frame){
  if(frame===hero&&jade)return 'vex'
  if(frame.machine || frame.jade==='janitor' || Object.hasOwn(specs,frame.role))return 'device'
  if(frame.jade==='brute'||frame.jade==='torq')return 'heavy'
  if(frame===hero)return 'all'
  if(frame.role==='Engineer'||frame.role==='Salvage tech')return 'work'
  return pilotFrames.has(frame.role)?'pilot':'road'
}
function drivingRestriction(vehicle, flight=false){
  const profile=drivingProfile(host)
  if(profile==='vex')return 'Vex needs a compatible host to drive • Press Q to link'
  if(profile==='device')return 'This robot cannot drive vehicles • Link to a walking robot with Q'
  if(profile==='heavy'&&!vehicle?.tool)return 'This chassis is too large for the driver’s seat'
  if(vehicle?.tool && !['all','work','heavy'].includes(profile))
    return 'Work vehicles require an engineering chassis'
  if((flight||vehicle?.canFly&&vehicle!==talon) && profile!=='all' && profile!=='pilot')
    return 'Aircraft require a pilot chassis • Link to a Courier, Scout or Officer'
  return ''
}
function drivingNote(frame){
  switch(drivingProfile(frame)){
    case 'vex':
    case 'device': return 'No vehicle controls'
    case 'heavy': return 'Work vehicles only'
    case 'work': return 'Street vehicles and work rigs'
    case 'pilot': return 'Street vehicles and aircraft'
    default: return 'Street vehicles'
  }
}
function toggleFlight() {
  if (ride?.platform && ride.supportY!==ride.platform.h) return tip('Wait for a clear launch pad')
  if (ride?.burning) return tip('Vehicle fire')
  if (!ride?.canFly) return tip('Y on foot • Buy an aircraft or find public parking')
  const restricted=drivingRestriction(ride,true)
  if(!ride.flying && restricted)return tip(restricted)
  if (boarding) return
  if (ride.deck !== undefined || job?.course) return tip('Flight unavailable on ramps or during races')
  if(ride.flying){
    const roof=landingRoof(ride)
    if(!landingClear(roof))return tip('Land on an open street or a clear rooftop')
    const clearance=Math.max(0,level(ride)-(roof?.h||0))
    ride.supportY=roof?.h||0
    ride.altitude=clearance
    ride.liftSpan=clearance||undefined
    ride.lift=clearance?1:0
    ride.landingRoof=roof
  }else{
    ride.platform=null
    ride.landingRoof=null
    if(!ride.altitude)ride.liftSpan=undefined
  }
  ride.flying = !ride.flying
  tone(ride.flying ? 800 : 290)
  tip(ride.flying ? 'Lift fans online • Avoid towers • V to land' : 'Descending')
}
function landingRoof(c){
  return roofs.find(r=>level(c)>=r.h-.03 && roofLandingClear(c,r))
}
function roofLandingClear(c,r){
  const sin=Math.sin(c.angle), cos=Math.cos(c.angle)
  return [[0,0],[-1.28,-2.45],[1.28,-2.45],[-1.28,2.45],[1.28,2.45]].every(([u,v])=>{
    const x=c.x+cos*u+sin*v,z=c.z-sin*u+cos*v
    return Math.abs(x-r.cx)<7.4 && Math.abs(z-r.cz)<7.4 && openSpan(x,z,r.h+.06,r.h+2.2,.12)
  })
}
function landingClear(roof = null) {
  if(roof){
    if(!roofLandingClear(ride,roof))return false
  }else if(!clear(ride.x,ride.z,1.9) || ![-2.4,2.4].every(n=>
    clear(ride.x+Math.sin(ride.angle)*n,ride.z+Math.cos(ride.angle)*n,1.1)))return false
  const craft=ride
  const top=collisionBase(craft)+collisionHeight(craft)
  return ![...cars,...props].some(o=>{
    if(o===craft || !o.rigid.isActive() || dist(o,craft)>5.2 || collisionBase(o)>=top ||
      collisionBase(o)+collisionHeight(o)<(roof?.h||0)-.02) return false
    const local=craft.rigid.getLocalPoint({x:o.x,y:o.z})
    const padding=o.type ? (o.bike?.55:1.15) : Math.min(1.3,Math.max(o.tumble.extent.x,o.tumble.extent.z))
    return Math.abs(local.x)<1.17+padding && Math.abs(local.y)<2.4+(o.type?1.82:padding)
  })
}
let slide=null,slideReady=0
function slideStart(){
  if(inside || host.machine || jump || host.fall || ride || boarding || host.upper || time<slideReady || energy<14)return
  const dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  const dz=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  const n=Math.hypot(dx,dz)
  if(!n)return
  slide={actor:host,x:(dx*cs+dz*sn)/n,z:(dz*cs-dx*sn)/n,start:time}
  slideReady=time+1.6
  energy-=14
  fx.spray(host,level(host)+.1,0xc0ad8e,6,-slide.x,-slide.z)
  music.contact('land',.45)
}
let dashUntil = 0,
  lastShift = -1, airDashed=false
function dash() {
  const spring=data.block.socket==='Spring'
  if (ride || inside || host.machine || (!talon.stride&&!spring) || host.fall || (jump&&(!spring||airDashed))) return
  if (time - lastShift < 0.3 && time >= dashUntil && energy >= 18) {
    dashUntil = time + 0.26
    airDashed=!!jump
    energy -= 18
    scatter(host, host, 0x71ffff)
    fx.spray(host,level(host)+.25,0x71ffff,22)
    music.contact('charge',.52)
    tone(300)
  }
  lastShift = time
}
let film = null
function archiveScene(options) {
  enter(den)
  place(host, 600, -1.8)
  // The last actor in a shop is the speaker for the dialogue camera.
  if (host !== witness) {
    room.remove(room.children.at(-1))
    const pip = witness.g.clone()
    pip.visible = true
    pip.position.set(0, 0, -5.2)
    pip.rotation.set(0, Math.PI, 0)
    room.add(pip)
  }
  const speaker = host === witness ? 'MIKA' : 'PIP'
  draw()
  sceneStart(
    'Night Crew  /  One copy',
    [
      [speaker, 'Listen. That click just before he laughs.'],
      ['VALE', 'Bad tape?'],
      [
        speaker,
        'His left knee. He’d brace himself on the counter to tell a joke. Whoever cut this memory took the joke and left the click.',
      ],
      [
        'VALE',
        data.echo === 'sold'
          ? 'I sold a voice once. Still hear it in my sleep.'
          : 'How many other bots are walking around with half a memory?',
      ],
      [
        speaker,
        'Sixty thousand. We can sell the archive and clear our debts, or send the dreams home. Only one copy, Vale.',
      ],
    ],
    options,
  )
}
let renderMemory
function insert(title, lines, finish, location) {
  keys.clear()
  film = { title, lines, finish, location, index:0, elapsed:0, options:[] }
  $('hud').hidden = true
  $('cinema').hidden = false
  caption()
}
function actionScene(label, duration, animate, finish, location) {
  keys.clear()
  film={action:{duration,animate},finish,age:0,elapsed:0}
  $('hud').hidden=true
  const cinema=$('cinema')
  cinema.className=''
  cinema.setAttribute('data-action','true')
  cinema.style.setProperty('--voice',voiceColor('VEX-9'))
  cinema.hidden=false
  $('speech').textContent=tr(label)
  cinemaLocation(location)
  $('cinema-help').textContent=tr('Esc to skip')
}
function sceneStart(title, lines, options) {
  place(host, 600, -1.7)
  keys.clear()
  film = { title, lines, options, index: 0, elapsed: 0 }
  $('hud').hidden = true
  $('cinema').hidden = false
  caption()
}
function cinemaLocation(parts) {
  const label=$('cinema-location')
  label.textContent=parts?.map(tr).join(' • ') || ''
  label.hidden=!parts?.length
}
function caption() {
  let [who, line] = film.lines[film.index]
  const cinema = $('cinema')
  cinema.className = who === 'VALE' ? 'vale' : who.includes('•') ? 'remote' : ''
  cinema.style.setProperty('--voice', voiceColor(who))
  $('speaker-art').innerHTML = speakerPortrait(who)
  $('speaker').textContent = tr(who)
  $('speech').textContent = tr(line)
  cinemaLocation(film.location?.(film.index))
  $('take').textContent = tr(film.title + '  /  ' + (film.index + 1) + ' OF ' + film.lines.length)
  film.elapsed = 0
  music.speak(who,tr(line),'scene')
}
function dismissCinema() {
  music.silenceVoice('scene')
  film = null
  $('cinema').hidden = true
  cinemaLocation()
  $('cinema').setAttribute('data-briefing','false')
  $('cinema').setAttribute('data-action','false')
  $('cinema-help').textContent=tr('CLICK OR SPACE TO CONTINUE　 /　 ESC TO SKIP')
}
function sceneStep(skip = false) {
  if (!film.action && !skip && ++film.index < film.lines.length) return caption()
  // A skip may have happened before the last speaker ever reached the screen.
  if (film.options?.length && !(skip && film.title.startsWith('00  /'))) {
    film.index = film.lines.length - 1
    film.elapsed = 2
    sceneFrame(0)
  }
  const { title, lines, options, finish } = film
  dismissCinema()
  $('hud').hidden = false
  if (finish) return finish()
  room.children.at(-1).rotation.y = Math.PI
  room.children.at(-1).children[3].rotation.x = 0
  if (title.startsWith('00  /')) {
    if (skip) return depart(true)
    panel.oncancel = () => {
      panel.oncancel = null
      depart(true)
    }
    for (const choice of options) {
      const select = choice[1]
      choice[1] = () => {
        panel.oncancel = null
        select()
      }
    }
  }
  if (data.ending && title === data.ending) {
    const effect = {
      'Twin crowns': 'Paid jobs now earn 20% more.',
      Duet: 'Lumen absorbs 30% of incoming damage.',
      'Free voices': 'The city helps you lose heat 50% faster.',
    }
    menu(
      'Ghost Signal complete  /  ' + title,
      effect[title] +
        '<br><br>' +
        data.rep +
        ' REP　•　' +
        data.jobs +
        ' jobs　•　' +
        data.visits.length +
        '/4 witnesses<br>Next • Meet Pip outside the Night Crew garage. Follow the gold route.',
      [['Continue', () => exit()]],
      'brief',
    )
  } else if (options.length) {
    const prompt =
      title === '05  /  One Last Verse' && data.echo === 'saved'
        ? '<br><br>Pip has a spare cell. Call him to send the memories home and keep Lumen with you.'
        : ''
    const [who, line] = lines.at(-1)
    menu(who + '  /  ' + title.replace(/^\d+  \/  /, ''), line + prompt, options, 'reply')
  }
}
const missionCamera = new T.OrthographicCamera(-1,1,1,-1,.1,180)
function showMissionBrief(title, site, lines) {
  insert(title,lines,()=>tip('Follow the gold marker • L for your journal'))
  film.site={...site}
  $('cinema').setAttribute('data-briefing','true')
}
function missionFrame(site, elapsed) {
  const overview = data.steady || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const spread = overview ? 10 : 9 + 2.4 * Math.exp(-elapsed*1.6)
  const width = spread * innerWidth / innerHeight
  const y = site.altitude || 0
  Object.assign(missionCamera,{left:-width,right:width,top:spread,bottom:-spread})
  missionCamera.position.set(site.x+10,y+22,site.z+14)
  missionCamera.lookAt(site.x,y,site.z)
  missionCamera.updateProjectionMatrix()
  missionCamera.updateMatrixWorld()
  const showRoom = room.visible
  room.visible = false
  try {
    alternateView.update(missionCamera)
    streamCrowd(site,host,job?.rider,60,alternateView)
    localProps(site,time,outageAt,0,alternateView)
    drawActors(site,49,alternateView)
    cull(site,0,.05,y,missionCamera)
    pixels.lighting(data.enhanced,cityLights,site,0,time,y)
    pixels.draw(scene,missionCamera,null,null,foreground)
  } finally {
    room.visible = showRoom
  }
}
function sceneFrame(dt) {
  const previousLineTime=film.elapsed
  const previousAge=film.age||0
  film.elapsed += dt
  film.age=previousAge+dt
  if(film.action){
    const {duration,animate}=film.action
    animate(Math.min(dt,Math.max(0,duration-previousAge)))
    draw(dt,false)
    if(film.age>=duration)sceneStep(true)
    return
  }
  if(film.site)return missionFrame(film.site,film.age)
  if(jade?.liveShot(film.index))return jade.poseLiveShot(film.index,film.elapsed,()=>draw(dt,false))
  if(jade?.playing())return jade.render(film.elapsed,film.index,pixels,film.age,
    data.steady||reducedMotion?.matches,(kind,volume)=>music.contact(kind,volume),previousLineTime)
  const shot = film.lines[film.index][2]
  if (shot) {
    renderMemory ??= memories()
    return renderMemory(shot, film.elapsed, data.steady, pixels)
  }
  const clerk = room.children.at(-1)
  const who = film.lines[film.index][0]
  const remote = who.includes('•')
  const talk = who !== 'VALE' && !remote
  const t = film.elapsed
  host.g.rotation.y = 0
  clerk.rotation.y = Math.PI
  stride({ g: clerk, phase: t * 1.6 }, 0, dt)
  stride(host, 0, dt)
  if (talk) clerk.children[3].rotation.x = 0.93 + 0.28 * Math.sin(animationTime(t) * 6)
  // Radio calls hold on Vale listening. Only the portrait represents the caller.
  const listener = talk ? host.g : clerk
  const visible = listener.visible
  listener.visible = false
  const view = frameSpeaker(talk ? clerk : host.g, t, false, data.steady, remote)
  renderDialogue(t, [{g:talk ? clerk : host.g}], [], [], () => pixels.draw(scene, view))
  listener.visible = visible
}

function streetFrame(dt) {
  const { actor } = closeUp
  if (closeUp.elapsed > 1.65 && closeUp.width === innerWidth && closeUp.height === innerHeight) return
  closeUp.width = innerWidth
  closeUp.height = innerHeight
  closeUp.elapsed += dt
  const visible = host.g.visible
  const wasVisible = actor.visible
  host.g.visible = false
  actor.visible = true
  pixels.draw(scene, frameSpeaker(actor, closeUp.elapsed, true, data.steady), null, null, foreground)
  actor.visible = wasVisible
  host.g.visible = visible
}
function storyAction() {
  if (job || story[data.chapter]?.[0] !== inside) return false
  if (data.chapter === 0) {
    sceneStart(
      '01  /  Ghost Signal',
      [
        ['MIKA', 'Rook brought me this serial plate. It came from Lumen’s body.'],
        ['VALE', 'I recognize the number. You dismantled her body yourself.'],
        ['MIKA', 'I did. And tonight someone using her voice put a bounty on all of us.'],
        ['VALE', 'My sister always said I was worth more in parts.'],
        [
          'MIKA',
          'Rook heard a tune from the parcel: three notes, all out of tune. He recorded it on the way here.',
        ],
        [
          'VALE',
          'When the lights went out down in the stacks, she’d sing those notes. I’d sing the last line so she could find me.',
        ],
        ['LUMEN  •  RECORDING', 'Eight. Seven. Six. If you can hear this, get Rook off the street.', 'dark'],
        ['MIKA', 'There’s a tracker on that plate. Someone just claimed the bounty.'],
        ['VALE', 'Where’s Rook?'],
        [
          'MIKA',
          'Rook is the red courier outside. He’ll let you link to him. Take his recording to Circuit, the memory dealer.',
        ],
      ],
      [
        [
          'Take the plate',
          () => {
            advance(150)
            if (host === courier) meetRook()
          },
        ],
      ],
    )
  } else if (data.chapter === 2) {
    if (host.role !== 'Courier') {
      tip('Courier optics required. Scan a courier outside.')
      return true
    }
    sceneStart(
      '03  /  Dead Drop',
      [
        ['CIRCUIT', 'Rook’s recording is the key. It opens a message Lumen tried to send you 8,216 times.'],
        ['ROOK  •  RADIO', 'Eight thousand? She only left me one.'],
        ['CIRCUIT', 'The same message, over and over. This is the first time someone answered.', 'reel'],
        ['LUMEN  •  RECORDING', 'Five. Four. Three. A man wearing your face came to see me today.', 'dark'],
        ['VALE', 'Did you let him in?'],
        ['LUMEN  •  RECORDING', 'He knew the tune. He didn’t know to sing it badly.'],
        ['LUMEN  •  RECORDING', 'Vale, when you take a shell, where do you think its owner goes?'],
        ['VALE', 'They wake up. A few seconds missing. Like a bad restart.'],
        [
          'LUMEN  •  RECORDING',
          'The police collected those missing seconds and built a copy of Lumen from them. I’m that copy. My voice opens the archive. Rebuild it with the Roller, Weaver and Kite, or get inside using an officer’s badge.',
        ],
      ],
      [['Trace the signal', () => advance(350)]],
    )
  } else if (data.chapter === 3) {
    if (data.relay < 3 && !disguised) {
      menu(
        'Archive sealed',
        'Bring a live officer badge or reconstruct Lumen’s voice with three service shells.',
        [['Trace Lumen', network.briefing]],
        'utility',
      )
      return true
    }
    data.trace = false
    const quiet = disguised || !!outageAt(precinct)
    sceneStart(
      '04  /  Cold Storage',
      [
        [
          'ARCHIVIST',
          disguised
            ? 'Evening, Officer. Signing out another witness?'
            : 'Visitors aren’t permitted in the voice archive.',
        ],
        ['VALE', 'I’m looking for a song. Starts with three bad notes and a laugh.'],
        ['ARCHIVIST', 'At two in the morning. Every night. I whistle back through the vent.'],
        ['VALE', 'You know the last line?'],
        ['ARCHIVIST', 'No. She laughs every time I get it wrong. I’ve been doing it on purpose since March.'],
        ['VALE', 'She used to leave the lights off just to make me sing it again.'],
        ['LUMEN  •  RECORDING', 'Two. One. I can hear you both. Which one of you is my brother?', 'reel'],
        ['VALE', 'The one who’s scared to get the last line right.'],
        ['ARCHIVIST', 'The one wearing your old face left a drone outside. If it marks you with a red circle, move before it fires.'],
        [
          'ARCHIVIST',
          quiet && !disguised
            ? 'Here’s Reel 09. It holds Lumen’s voice and the stolen memories. With the power out, the alarm won’t record you. Play it in the karaoke booth.'
            : 'Here’s Reel 09. It holds Lumen’s voice and the stolen memories. Play it in the karaoke booth. Taking it without an officer’s badge will raise the alarm.',
        ],
      ],
      [
        [
          disguised
            ? 'Sign out reel as officer'
            : quiet
              ? 'Remove reel during blackout'
              : 'Take reel  •  Wanted +2',
          () => {
            advance(500)
            if (!quiet) crime(30)
          },
        ],
      ],
    )
  } else if (data.chapter === 4) {
    const end = (choice) => {
      data.ending = choice
      advance(900)
      if (choice === 'Twin crowns') crime(45)
      else {
        heat = 0
        search = null
      }
      const endings = {
        'Twin crowns': [
          ['LUMEN', 'So we own every missing second in the city. What do we do with them?'],
          ['VALE', 'Tonight we give the crew a head start. Tomorrow we collect.'],
          [
            'ROOK  •  RADIO',
            'You said you were only borrowing my eyes. My mother’s still on that reel, Vale.', 'dark',
          ],
        ],
        'Free voices': [
          ['LUMEN', 'I can hear them all finding their way home. Vale, sing the last line again.'],
          ['VALE', 'Leave a light on at the end of the hall.'],
          ['ROOK  •  RADIO', 'Vale? My hallway just came back. I can see my mother’s coat on the hook.', 'home'],
        ],
        Duet: [
          ['PIP', 'You kept my battery running. I saved a little space for a song.'],
          [
            'LUMEN',
            'Everyone else made it back to their shells. Got room in the crew for a voice without one?',
          ],
          ['VALE', 'I’ve been saving you a seat.', 'home'],
          [
            'LUMEN',
            'Rook, you can stop carrying that message now. Tell the man at the precinct he was getting close.',
          ],
        ],
      }
      sceneStart(choice, endings[choice], [])
    }
    let choices = [
      ['Broadcast', () => end('Free voices')],
      ['Keep the reel', () => end('Twin crowns')],
    ]
    if (data.echo === 'saved') choices.push(['Call Pip  •  Save Lumen', () => end('Duet')])
    sceneStart(
      '05  /  One Last Verse',
      [
        ['LUMEN', 'Zero. Three bad notes. There you are.', 'home'],
        ['VALE', '“Leave a light on at the end of the hall.”'],
        ['LUMEN', 'You still go up on “hall.”'],
        ['VALE', 'Rook kept his promise. I asked before I took his eyes.'],
        ['LUMEN', 'Then we’re already doing better than last winter.'],
        [
          'VALE',
          data.ledger === 'safe' || data.ledger === 'sold' || data.ledger === 'public'
            ? 'Sol found my eleven seconds on the invoice. You spent them on a bounty?'
            : 'Why the bounty?',
        ],
        [
          'LUMEN',
          'Every time the crew took a body, someone lost a piece of their memory. I posted the bounty to make you stop and find out where those pieces went.',
        ],
        [
          'VALE',
          data.echo === 'saved'
            ? 'Pip has a spare cell. We could bring you back.'
            : data.echo === 'sold'
              ? 'I sold your backup. I didn’t know whose voice it was.'
              : 'If I send those seconds home, what happens to you?',
        ],
        [
          'LUMEN',
          'Send the reel out and everyone gets their memories back. I’ll disappear unless Pip has a backup. Keep the reel and I stay, but those memories remain ours to control.',
        ],
      ],
      choices,
    )
  } else return false
  return true
}
const centralStop = { x: -1, z: 11, name: 'KAIRO HEIGHTS', site: 'Foundry Circle' }
const fieldStops = regions.map((r, i) => {
  // The road runs through the district center. Terminals stand on the shoulder.
  const stop = { ...r, ...relayPoint(r) }
  const guide = robot(stop.x + 2.55, stop.z, r.role)
  guide.g.rotation.y = 1.35
  const van = vehicle(
    stop.x + (i < 2 ? 6 : -6),
    stop.z + (i === 0 ? -5 : 5),
    i % 2 ? 'Motorcycle' : 'Taxi',
    i % 2 ? Math.PI / 2 : Math.PI,
  )
  van.taken = true
  return stop
})
const relayMission=relayCase(data,fieldStops)
const bus=nightBus($('skyline'),line=>{$('coach-line').textContent=tr(line)})
const busStops = [centralStop, ...fieldStops.map(stop => {
  const offset = [5,-5,7,-7].find(dx => clear(stop.x + dx, stop.z, 1)) ?? 5
  return {...stop, x:stop.x + offset}
})]
const busInterval = 36
const busDwell = 8
const busBoardingRange = 1.35

const busDisplays = busStops.map(stop => {
  const group = new T.Group()
  const mesh = (parent, color, x,y,z,w,h,d) => {
    const part = new T.Mesh(new T.BoxGeometry(w,h,d), new T.MeshLambertMaterial({color}))
    part.position.set(x,y,z)
    parent.add(part)
  }
  group.position.set(stop.x, 0, stop.z)
  mesh(group,0x35485a,0,1.05,0,.13,2.1,.13)
  mesh(group,0x69edcd,0,2.05,0,.82,.52,.2)
  const coach = new T.Group()
  const side = [1,-1].find(dx => clear(stop.x+dx*3.1,stop.z,2)) ?? 1
  coach.position.x = side*3.1
  mesh(coach,0x345561,0,1.2,0,2.6,2.2,6)
  mesh(coach,0xa8e0de,0,1.84,0,2.64,.7,5.7)
  mesh(coach,0xe2a14e,0,.76,0,2.66,.22,6.03)
  mesh(coach,0x152734,0,1.36,-.25,2.67,1.66,1)
  for(const x of [-1,1]) for(const z of [-2,2])
    mesh(coach,0x131921,x,.38,z,.64,.76,1)
  group.add(coach)
  scene.add(group)
  return {stop,group,coach}
})
function drawBusStops(player) {
  for (const {stop,group,coach} of busDisplays) {
    group.visible = !inside && !cupSession && dist(stop,player)<80
    const phase = busPhase(stop)
    coach.visible = phase < busDwell + 1.5 || phase > busInterval - 1.5
    coach.position.z = phase > busInterval - 1.5 ? (phase-busInterval)*4 :
      Math.max(0,phase-busDwell)*4
  }
}
function busPhase(stop) {
  return (time + busStops.indexOf(stop) * 9) % busInterval
}
function busWait(stop) {
  const phase = busPhase(stop)
  return phase < busDwell ? 0 : Math.ceil(busInterval - phase)
}
function busStatus(stop) {
  const wait = busWait(stop)
  return wait ? 'Next bus in ' + wait + ' s' : 'Bus boarding'
}
function trackBusStop(stop) {
  pin=stop
  tip('Night bus stop marked • '+stop.site)
}
function pinBusStop(near = origin()) {
  trackBusStop(nearest(busStops,near))
}
function transitOptions(back = null) {
  return [
    ['Bus stops', () => timetable(back), ['car', 'Check arrivals and find stops']],
    ['Metro & Skyrail stations', () => railGuide(back), ['rail', 'Find a platform']],
  ]
}
function timetable(back = null) {
  menu('Bus stops',
    'Walk to a stop and press E when the bus arrives. The map can mark a stop.' +
    '<br>' + (cupComplete(data) ? 'Midnight Cup pass • Free rides' : 'Outbound ₡65 • Return to Foundry Circle free'),
    busStops.map(stop => [
      stop.site, () => trackBusStop(stop), ['car', busStatus(stop), Math.round(dist(origin(),stop))+' m']
    ]), 'transit', null, back)
}
function busStopMenu(stop) {
  const departures = stop === centralStop ? busStops.slice(1) : [centralStop]
  menu(stop.site + '  /  Night bus', 'Doors open • Choose your destination',
    departures.map(to => [
      to.site, () => shuttle(to), ['car', to.name, to === centralStop || cupComplete(data) ? 'Free' : '₡65']
    ]), 'transit')
}
function shuttle(to) {
  const from = nearest(busStops, host)
  if (inside || ride || job || heat > 0 || host.upper || host.deck !== undefined ||
      jump || host.fall || host.machine || boarding || host.carrying || street.active() ||
      bus.active() || level(host) > .3 || dist(host, from) > busBoardingRange)
    return tip('Board at a bus stop on foot between jobs and clear of pursuit.')
  if (!(from === centralStop ? busStops.includes(to) && to !== centralStop : to === centralStop)) return
  if (busWait(from)) return tip(busStatus(from))
  const fare = to === centralStop || cupComplete(data) ? 0 : 65
  pay(fare, () => {
    keys.clear()
    $('hud').hidden = true
    $('coach').hidden = false
    $('coach-sign').textContent = '09　 →　 ' + tr(to.name)
    $('coach-help').textContent = tr('Stay aboard until the bus stops')
    music.contact('rail-close',.7)
    bus.start(busStops.indexOf(to), () => {
      music.contact('rail-open',.65)
      $('coach').hidden = true
      $('hud').hidden = false
      place(host, to.x, to.z)
      snapFocus(to.x, level(host), to.z)
      pin = null
      tip(to.site + ' • ' + to.name)
    }, data.steady, T.MathUtils.clamp(dist(from,to)/22, 8, 24))
  })
}
const caves = createCaves({
  keys, pixels, data, earn, stride, tr, label: $('underpass'),
  leave(to) {
    place(host, to.x, to.z)
    snapFocus(host.x, 0, host.z)
    pin = null
    $('hud').hidden = false
    discover(to)
    flash(to.color)
    tip(to.name)
  },
})
function discover(site) {
  if (data.discovered.includes(site.name)) return
  data.discovered.push(site.name)
  earn(100)
}
function frontierGuide() {
  menu('Outer reaches', '◆ ' + data.geodes.length + '/3  •  ' + data.discovered.length + '/' + destinations.length,
    destinations.map(s => [
      (data.discovered.includes(s.name) ? '✓ ' : '') + s.name,
      () => destination(s),
      ['map', tr(s.kind === 'cave' ? 'Cavern' : s.kind === 'city' ? 'Sky district' : 'Village') + ' • ' + Math.round(dist(origin(),s)) + ' m'],
    ]), 'transit')
}
function explore(site) {
  if (job || heat || street.active() || fights.gang.length || host.cargo || tracing())
    return tip('Finish your job and lose the patrol before boarding')
  discover(site)
  pin = null
  if (site.kind === 'cave') {
    pendingAction = null
    bufferedJump = 0
    $('hud').hidden = true
    caves.enter(site, host)
    return
  }
  const options = [['Find nearest bus stop', () => pinBusStop()]]
  if (site.kind === 'city') {
    const lift = nearest(roofs, site)
    options.unshift(['Pin the lift', () => { pin = lift }, ['map', '↑ ' + lift.h + ' m']])
  } else {
    options.unshift(['Rest and recharge', () => {
      health = energy = 100
      flash(site.color)
      tip('Rest and recharge')
    }])
  }
  options.push(['Outer reaches', frontierGuide])
  menu(site.name, site.site, options, 'transit')
}
function destination(to) {
  const options = [
    [
      'Set waypoint',
      () => {
        pin = to
      },
      ['map', 'Follow the gold route without paying a fare'],
    ],
  ]
  if(to.kind !== 'cave') options.push(['Mark nearest bus stop', () => pinBusStop(to)])
  if(fieldStops.includes(to) && relayMission.known())options.unshift([
    'Read Lost Frequency briefing',()=>relayBrief(to,()=>destination(to)),['radio','Who sent the signal and what to recover'],
  ])
  menu(
    to.name,
    to.site +
      '<br>' +
      (to.kind ? (to.kind === 'cave'
        ? tr('On foot • E to descend') + ' → ' + destinations.find(s => s !== to && s.cave === to.cave).name
        : tr('On foot • E at the kiosk'))
        : to === centralStop
        ? 'Return to the Night Crew’s turf.'
        : 'Walk up to the glowing radio post and press E to listen to the local recording.'),
    [...options, ['Region map', () => cityMap()]],
    'transit',
  )
}
function trackCampaign() {
  if(job)return tip('Finish or cancel the timed job to switch routes.')
  pin=null
  sideStories?.pause()
  data.indoorAuditTracked=false
  relayMission.track(null)
  data.trace=data.followLedger=data.surveyActive=false
  save()
  tip('Main story route restored')
}
function relayAvailable() {
  return relayMission.notice(jade?data.jade.step>=4:data.chapter>=1)
}
function relayTravel(stop,back) {
  const boardingStop=nearest(busStops,stop)
  menu('Getting to the relay',
    '<p>Take the night bus from Foundry Circle. Wait for it at the stop and press E when it arrives. Choose the stop in the relay’s region.</p>'+
    '<p>On arrival, the gold route leads from the bus stop to the recording. You can also follow the route on foot or drive there.</p>',[
      ['Track relay via Foundry Circle',()=>{
        if(!trackRelay(stop))return
        trackBusStop(centralStop)
      },['car',busStatus(centralStop)]],
      ['Bus timetable',()=>timetable(()=>relayTravel(stop,back)),['car',boardingStop.site]],
    ],'phone',null,back)
}
function trackRelay(stop) {
  if(job){
    tip('Finish or cancel the timed job to switch routes.')
    return false
  }
  sideStories?.pause()
  data.indoorAuditTracked=false
  relayMission.track(stop)
  pin=null
  save()
  tip('Lost Frequency • '+stop.site+' marked')
  return true
}
function relayBrief(preferred,back=communicator) {
  if(!relayAvailable())return back()
  relayMission.read()
  save()
  const stop=preferred&&!relayMission.recovered(preferred)?preferred:relayMission.tracked()||relayMission.next()
  const contact=relayMission.contact()==='beacon'?'OUTPOST BEACON':jade?'TWEAK • GARAGE COMMS':'MARA • NIGHT BUS'
  const why=relayMission.contact()==='beacon'
    ? 'This beacon belongs to a network of four outposts. Each is still sending one recording from the original colony.'
    : 'Four outposts are broadcasting fragments from the original colony. I traced one to Last Light, the old courier relay on Ion Coast. Bring the recordings together so we can hear who was calling and why.'
  const recordings=fieldStops.filter(relayMission.recovered).map(relay=>
    '<p><strong>'+relay.site+'</strong><br>“'+relay.message+'”</p>').join('')
  const options=[]
  if(stop){
    options.push(['Track relay • '+stop.site,()=>trackRelay(stop),['flag',stop.name+' • '+Math.round(dist(origin(),stop))+' m']])
    options.push(['Travel directions',()=>relayTravel(stop,()=>relayBrief(stop,back)),['car','Night bus, road or on foot']])
    if(relayMission.tracked())options.push(['Return to main story',trackCampaign,['book','Keep the recordings you found']])
  }
  menu('Lost Frequency','<div class="dispatch-thread"><small>'+contact+'</small><p>'+why+'</p>'+
    (stop?'<h3>'+stop.site+' · '+stop.name+'</h3><p>Walk to the radio post. Press E and choose Recover recording.</p>'+
      '<p>Payment for each relay. Recover all four to unlock free charging at every outpost.</p>'
      :'<p>All four recordings recovered. Outpost service is free.</p>')+
    '<small>'+relayMission.count()+' of 4 recordings recovered.</small>'+
    (recordings?'<details><summary>Recovered recordings</summary>'+recordings+'</details>':'')+'</div>',
    options,'phone',null,back)
}
function districtLeads(back=communicator) {
  const options=[]
  if(relayAvailable())options.push([
    (relayMission.unread()?'● ':'')+'Lost Frequency',()=>relayBrief(undefined,()=>districtLeads(back)),
    ['radio',relayMission.count()+'/4 • Trace the old outpost broadcasts'],
  ])
  options.push(
    ['Investigations',()=>sideStories.open(()=>districtLeads(back)),['book','Multi-stage cases with their own stories']],
    ['Canal work • Field contracts',fieldJobs.open,['job','Local crews need help with failing infrastructure and missing couriers']],
    ['Broker messages • Faction territories',factions.open,['mail','Meet district brokers for paid work and access to their services']],
    ['Neighborhood contacts • District routes',runs.directory,['map','Meet local contacts and learn what each neighborhood needs']],
    ['Neighborhood services',blockLife.open,['home','Housing, shops and services near the garage']],
  )
  menu('District leads','<p>Optional requests from people and services around the city. Read a brief before tracking it.</p>',options,'phone',null,back)
}
function communicator() {
  if(!jade)return phone.open()
  const next=jade.objective(), active=job?.type||fieldJobs.current()?.title||factions.current()?.title
  const signal=relayAvailable()
  const options=[
    ['Tweak • Campaign orders',()=>menu('Campaign orders',
      '<div class="dispatch-thread"><small>TWEAK • GARAGE COMMS</small><h3>'+next.title+'</h3><p>'+next.why+'</p>'+
      (next.reason?'<p>'+next.reason+'</p>':'')+'<p>'+next.hint+'</p></div>',[
        ['Track main story',trackCampaign,['flag',next.title]],
        ['Mission journal',journal,['book','Review active objectives and story so far','L']],
      ],'phone',null,communicator),['mail',next.title]],
  ]
  if(active)options.push(['Resume active job',()=>job?pin=null:fieldJobs.current()?fieldJobs.open():factions.open(),
    ['flag',active]])
  const relay=relayMission.tracked()
  if(signal&&(relay||relayMission.unread()))options.push([
    relay?'Resume Lost Frequency':'● New signal • Lost Frequency',()=>relayBrief(),
    ['radio',relay?relay.site:relayMission.contact()==='beacon'?'A radio post is repeating a colony signal':'Tweak traced a broadcast to Last Light'],
  ])
  options.push(
    ['District leads',()=>districtLeads(),['map','Optional investigations and local contracts']],
    ['Dispatch • Street jobs',phone.dispatch,['car','Earn Scrap by carrying parcels or passengers']],
    ['Trade market',()=>jade.market(communicator),['wallet','Check Scrap-Net prices and maintenance bays']],
  )
  menu('Scrap-Net communicator','<p>Orders from Tweak, district leads and Dispatch work.</p>',options,'phone')
}
function transmit(stop) {
  if(!relayMission.record(stop))return
  if(pin===stop)pin=null
  const complete = !relayMission.remaining().length
  earn(complete ? 700 : 175)
  const next = relayMission.tracked()
  if (complete) {
    data.jobs++
    save()
    menu(
      'Lost Frequency  /  The reply',
      regions.map((r) => r.message).join('<br><br>') +
        '<br><br>'+(jade?'Vex presses transmit. “We heard you.”':'Vale presses transmit. “We did.”')+
        '<br>All four outposts now offer free charging.',
      [['Find nearest bus stop', () => pinBusStop()]],
      'brief',
    )
  } else {
    menu(stop.site+' / Recording','<div class="dispatch-thread"><small>LOST FREQUENCY</small><p>“'+stop.message+'”</p>'+
      '<p>'+(next?'Next relay on your route • '+next.site:'The communicator has the remaining signals.')+'</p></div>',[
      ['Read mission brief',()=>relayBrief(),['radio',relayMission.count()+'/4']],
    ],'phone')
  }
}
function outpost(stop) {
  relayMission.visit()
  save()
  const opts = []
  if (!data.signals.includes(stop.name)) opts.push(['Recover recording', () => transmit(stop)])
  const price = data.signals.length === 4 ? 0 : 40
  opts.push([
    'Recharge hull and link  •  ' + (price ? '₡40' : 'Free'),
    () =>
      pay(price, () => {
        energy = health = 100
        tip('Systems restored')
      }),
  ])
  opts.push(['Find nearest bus stop', () => pinBusStop()])
  opts.push(['Read Lost Frequency briefing',()=>relayBrief(stop,()=>outpost(stop))])
  menu(
    stop.site + '  /  Lost Frequency',
    (relayMission.recovered(stop)?'“'+stop.message+'”':'The radio post is repeating a fragment from the original colony.')+
      '<br><br>' + relayMission.count() + ' of 4 recordings recovered.',
    opts,
    'transit',
  )
}
let railTrip = null
function railGuide(back = null) {
  const here = origin()
  const options = [...platforms]
    .sort((a, b) => dist(here, a) - dist(here, b))
    .map((stop) => [
      stop.name,
      () => {
        if (inside?.id === 2) exit()
        pin = stop
      },
      ['rail', stop.line.name + ' • ' + Math.round(dist(stop, here)) + ' m'],
    ])
  menu(
    'Metro & Skyrail stations',
    'Pin a station. E drives the train. V opens free passenger routes.',
    options,
    'transit', null, back,
  )
}
// Station consoles operate the scheduled train directly. Remote links via Q
// still use the normal level, energy and timing rules.
function trainConsole() {
  if (ride || boarding || host.machine || host.upper || host.deck !== undefined || host.air || jump || host.fall) return
  if (inside) {
    if (inside.name === 'Metro' && localAction(room.userData.plan,host,room.position.x)==='counter')
      return nearest(railLinks,inside)
    return
  }
  return railLinks.find(link=>dist(link,host)<2.35)
}
function stationAction(link,run,passenger=false) {
  const restricted=passenger?'':drivingRestriction()
  if(restricted){
    if(run)tip(restricted)
    return 'Train controls require a compatible chassis'
  }
  if (run) {
    if (passenger && inside) services()
    else if (job || heat || street.active() || fights.gang.length)
      tip('Finish your job and lose the patrol before boarding')
    else if (passenger) platformMenu(link.station)
    else {
      if (inside) exit()
      bufferedJump=0
      clearBolts()
      takeControls(link,true)
    }
  }
  return 'Drive train • '+link.rail.name
}
function boardTrain(from, to) {
  const route = departure(from, to, time)
  if (dist(host, from) > 2.5 || inside || ride || job || heat || route.line.driver || railTrip) return
  if (route.wait > 3 || route.wait < 1)
    return tip(route.wait < 1 ? 'Doors closing • Wait for the next train' : 'Next train in ' + Math.ceil(route.wait) + ' s')
  keys.clear()
  pendingAction=null
  bufferedJump=0
  clearBolts()
  pin=null
  railTrip = { ...route, travel:route.travel + route.wait - 1, elapsed: 0, aisle:0, across:0 }
  host.passenger=true
  stride(host,0,.4)
  railFrame(0)
}
function pinnedStop(stop) {
  return pin!==stop && stop.line.stops.includes(pin) ? pin : null
}
function platformMenu(stop) {
  const to=pinnedStop(stop)
  if(to)return boardTrain(stop,to)
  const options = stop.line.stops
    .filter((to) => to !== stop)
    .map((to) => {
      const route = departure(stop, to, time)
      return [
        to.name,
        () => boardTrain(stop,to),
        [
          'rail',
          '◆ ' +
            Math.abs(stop.index - to.index) +
            ' • ' +
            Math.ceil(route.travel) +
            ' s　/　' +
            (route.wait >= 1 && route.wait <= 3 ? 'Boarding' : 'Next train in ' + Math.ceil(route.wait) + ' s'),
        ],
      ]
    })
  menu(
    stop.line.name + '  /  ' + stop.name,
    'Free local service • Board when the train stops at your platform',
    options,
    'transit',
  )
}
function railFrame(dt) {
  const trip = railTrip
  const { line, from, to, travel } = trip
  trip.elapsed += dt
  const t = trip.elapsed
  if (t >= travel + 2) {
    line.aboard = false
    from.lift.position.y = to.lift.position.y = 0.04
    host.passenger = false
    host.altitude = 0
    place(host, to.x, to.z)
    host.g.visible = true
    railTrip = null
    keys.clear()
    tone(650)
    tip(line.name + ' • ' + to.name)
    return
  }
  const car = service(line, time)
  const lift = Math.min(1, t, travel + 2 - t)
  const station = t < 1 ? from : to
  line.aboard = lift === 1
  const u = held('KeyD','ArrowRight') - held('KeyA','ArrowLeft')
  const v = held('KeyS','ArrowDown') - held('KeyW','ArrowUp')
  const x = u*cs + v*sn, z = v*cs - u*sn
  const speed = held('ShiftLeft','ShiftRight') ? 8 : 4.8
  const step = speed*dt / Math.max(1,Math.hypot(u,v))
  if (line.aboard) {
    trip.aisle=clamp(trip.aisle+x*step,-19.2,19.2)
    trip.across=clamp(trip.across+z*step,-.58,.58)
    if(u||v)host.g.rotation.y=Math.atan2(-x,-z)
    stride(host,u||v?speed:0,dt)
  }
  const transfer=T.MathUtils.smoothstep(lift,0,1)
  host.x = car.x + transfer * trip.aisle
  const height = T.MathUtils.smoothstep(lift, 0, 0.7)
  host.z = line.z + (station.z - line.z) * (1 - T.MathUtils.smoothstep(lift, 0.7, 1))
  host.z += transfer * trip.across
  host.altitude = line.height * height
  if (!line.aboard) host.g.rotation.y = station.side > 0 ? 0 : Math.PI
  if (t > travel + 1) host.g.rotation.y += Math.PI
  station.lift.position.y = 0.04 + host.altitude
  if (t > 1) from.lift.position.y = 0.04
  host.g.position.set(host.x, host.altitude, host.z)
  if (t < travel + 1 && trip.next !== car.leg.to) {
    trip.next = car.leg.to
    tone(540)
  }

}
function takeAway(shop,id) {
  const item = supply(id)
  function browse() {
    if (counter() !== shop) return
    const owned = Object.hasOwn(data.inventory, id)
    const value = Math.floor(item.price / 2)
    const trade = owned
      ? ['Sell  ₡' + value, () => {
          if (counter() !== shop || !Object.hasOwn(data.inventory, id)) return
          delete data.inventory[id]
          earn(value)
          browse()
        }]
      : ['Buy  ₡' + item.price, () => {
          if (counter() !== shop || Object.hasOwn(data.inventory,id)) return
          const cell = armory.pack.freeCell()
          if (cell === undefined) return tip('No room in pack')
          pay(item.price, () => {
            data.inventory[id] = cell
            browse()
          })
        }]
    menu(item.name, '<div class="trade-item">' + icon(item.icon) + '<div>' + item.effect +
      '<br><strong>Balance ₡' + data.cash + '</strong></div></div>',
      [trade, ['Back to counter', () => { if (counter() === shop) services() }]], 'gear')
  }
  return [item.name + '  /  Buy or sell', browse]
}
function consume(id) {
  if(!supply(id) || !Number.isInteger(data.inventory[id])) return
  if(id==='tea'){
    if(energy>=100) return tip('Link energy full')
    energy=Math.min(100,energy+50)
  } else {
    if(!missingHull()) return tip('Hull already full')
    restoreHull(30)
  }
  delete data.inventory[id]
  save()
  tone(720)
  flash('#72ffbb')
  tip(supply(id).name+' • '+tr('Used'))
}
function services() {
  if (inside === den) return garage()
  if (storyAction()) return
  let o = inside,
    opts = [],
    desc = 'Counter services'
  switch (o.name) {
    case 'Metro':
      desc = 'Board trains at the platform. Check the timetable for bus stops.'
      opts.push(...transitOptions(services), ['Metro Switch',games.metro])
      break
    case 'Ramen':
    case 'Market':
      guide.discover('coolant')
      guide.discover('supplies')
      desc = 'Coolant repairs up to 45 hull immediately. Spark tea is a takeaway item that restores link energy.'
      opts.push([
        'Coolant  ₡50',
        () => {
          if(!missingHull())return tip('Hull already full')
          pay(50, () => tip('Hull repaired +' + restoreHull(45)))
        },
      ])
      opts.push(['Delivery job', () => contract('Delivery')])
      opts.push(takeAway(o,'tea'))
      if(o.name==='Ramen') opts.push(['Ramen Rush',games.ramen])
      break
    case 'Clinic':
      guide.discover('trainer')
      guide.discover('supplies')
      desc = 'Full recovery restores hull and link energy. Buy a reserve cell or hull patch to repair later.'
      if (!data.cell)
        opts.push([
          'Reserve cell  ₡80',
          () =>
            pay(80, () => {
              data.cell = true
              tip('Press H to use the cell')
            }),
        ])
      opts.push([
        'Full recovery  ₡100',
        () =>
          pay(100, () => {
            restoreHull(Infinity)
            energy = 100
            tip('Restored')
          }),
      ])
      opts.push(takeAway(o,'patch'),['Implants  /  Street cred '+data.block.cred,implants],['Optical fitting',opticalFitting])
      break
    case 'Circuit':
      opts.push(['Find weapon store',()=>directory('Armory')])
      if (!data.boost)
        opts.push([
          'Long range uplink  ₡600',
          () =>
            pay(600, () => {
              data.boost = true
              tip('Hack range increased to 18 m')
            }),
        ])
      opts.push([
        'Recharge  ₡30',
        () =>
          pay(30, () => {
            energy = 100
          }),
      ])
      break
    case 'Precinct':
      opts.push([
        'Clear record  ₡300',
        () =>
          pay(300, () => {
            heat = 0
            tip('Record erased')
          }),
      ])
      break
    case 'Arcade': {
      opts.push(['Memory game',games.memory],['Power bypass',games.power],
        ['The missing beat',games.song],['Link timing',games.link])
      break
    }
    case 'Karaoke':
      opts.push(['Find missing singer', () => contract('Missing singer')])
      break
  }
  menu(o.name, desc, opts, o.id === 2 ? 'transit' : 'shop')
}
const fareReplies = {
  Scout: ['Who signed for the flowers?', 'My old address. I think the building misses me.'],
  Medic: ['Does the kid know the night routes?', 'All of them. He cries when we get to the last stop.'],
  Officer: ['What would you wear instead?', 'Something with pockets. I want somewhere to put my hands.'],
  Engineer: ['What does the song sound like?', 'Three notes, a pause, then someone laughing.'],
  Courier: ['Did the box work?', 'She took one breath and asked me to stay for tea.'],
}
const fareLines = {
  Scout: 'My map says this address was demolished in 09. I want to see who keeps ordering flowers.',
  Medic: 'Someone’s newborn just booted up with a head full of old bus timetables.',
  Officer: 'Off duty. The uniform is welded on. I get that look a lot.',
  Engineer: 'The jukebox keeps playing a song nobody wrote. I’m going to ask for a copy.',
  Courier: 'I got paid to deliver an empty box. The customer wanted to smell the sea.',
}
let lastRider, lastStop, lastPassengerLine
function startFare() {
  const riders = bots.filter(
    (o) =>
      o !== host &&
      o.step &&
      !o.fall &&
      !o.aid &&
      !o.call && !o.volunteer && !o.motorist && !(o.fear > time) &&
      o.deck === undefined &&
      dist(o, ride) > 14 &&
      dist(o, ride) < 85 &&
      clear(o.x, o.z, 0.5),
  )
  const rider = randomChoice(riders, lastRider)
  if (!rider) return tip('No nearby requests • Try the inner city')
  lastRider = rider
  pin = null
  job = {
    type: 'Taxi',
    rider,
    cab: ride,
    limit: 90,
    reward: 280,
    handoffUntil:time+3.5,
    target: { x: rider.x, z: rider.z, name: 'Pick up the ' + rider.role },
  }
  radio.play(job,['DISPATCH','Your passenger is waiting at the gold marker. Pull up to the curb and press E to open the door.'])
}
function fareAction(run) {
  const { rider, cab, target, onboard } = job
  if (ride !== cab) return ''
  if (level(ride) > 1 || dist(ride, target) > 7) return ''
  if (Math.abs(ride.speed) > 3) return 'Brake to stop at the curb'
  if (!onboard) {
    if (run) {
      const choices = places.filter((o) => dist(o, cab) > 70 && dist(o, cab) < 165)
      const dest = randomChoice(choices, lastStop) || nearest(places, cab, (o) => dist(o, cab) > 70)
      lastStop = dest
      job.target = { x: dest.x, z: dest.z, name: dest.name + ' • ' + district(dest) }
      job.onboard = true
      job.limit = 75
      job.wear = cab.damage
      const familiar = fareLines[rider.role]
      const [line, question, answer] =
        familiar && familiar !== lastPassengerLine && Math.random() < 0.4
          ? [familiar, ...fareReplies[rider.role]]
          : nextPassenger()
      lastPassengerLine = line
      radio.play(job, ['VALE', question], [rider.role.toUpperCase(), answer])
      if (rider.g) {
        rider.g.visible = false
        rider.g.rotation.y = Math.atan2(rider.x - cab.x, rider.z - cab.z)
      }
      menu(
        rider.role + '  /  ' + dest.name,
        '“' + line + '”<br><br>Arrive without a dent for a tip of up to ₡150. Stay in this cab.',
        [], 'talk', rider.g,
      )
    }
    return 'Pick up ' + rider.role
  }
  if (run) {
    const bonus = cab.damage > job.wear + 0.01 ? 0 : Math.min(150, Math.ceil(job.limit * 3))
    job.reward += bonus
    place(rider, target.x, target.z)
    rider.talk = time + 3
    rider.g.visible = true
    finishJob()
    radio.play(null, [
      rider.role.toUpperCase(),
      bonus
        ? 'I left you a little extra. Get home safe, Vale.'
        : 'Here’s fine. Mind that curb on the way out.',
    ])
    tip(bonus ? 'Smooth ride • ₡' + bonus + ' tip' : 'Passenger dropped off')
  }
  return 'Drop off ' + rider.role
}
function contract(type) {
  if (job) return tip('Finish the active job or cancel it on the map.')
  if (type === 'Taxi' && ride?.type !== 'Taxi') return tip('Take a taxi with F, then request a fare')
  if (type === 'Taxi') return startFare()
  const slot = armory.pack.freeCell()
  if (slot === undefined) return tip('Free one backpack cell for quest cargo')
  pin = null
  const eligible = [...places, ...fieldStops, ...addresses].filter((o) => dist(o, origin()) > 65)
  const target =
    randomChoice(
      eligible.filter((o) => dist(o, origin()) < 195),
      lastStop,
    ) || nearest(eligible, origin())
  lastStop = target
  job = { type, target, limit: 125, reward: 400, handoffUntil:time+3.5 }
  if (type === 'Delivery') {
    // Don't offer a condition the player has already failed.
    do {
      job.parcel = nextParcel()
    } while (job.parcel.failed(job, { driving: !!ride, wanted: heat > 0 }))
    if (job.parcel.seconds) job.bonusDeadline = job.limit - job.parcel.seconds
    job.cargo = { slot, name:job.parcel.name, destination:target.name, status:()=>parcelStatus(job) }
    job.hull = health
    radio.play(job, ['DISPATCH', job.parcel.line])
  }
  if (type === 'Missing singer') {
    job.cargo = { slot, name:'Stage mic', destination:target.name, status:()=> 'Return the stage mic' }
    return tip('Return the stage mic • '+target.name)
  }
  tip(type + ' • ' + target.name + ' • Courier +₡100 • Roller +₡200')
}
function payout(job) {
  const premium =
    (data.ledger === 'sold' && job.type === 'Delivery' ? 0.25 : 0) +
    (data.crew.includes('sold') && job.op !== 2 ? 0.25 : 0) +
    (data.ending === 'Twin crowns' ? 0.2 : 0)
  return (
    Math.round(job.reward * (1 + premium)) + (job.type==='Taxi' && ride===raceTaxi && pool.owns(ride)?80:0) + (job.type === 'Delivery' ? { Roller: 200, Courier: 100 }[host.role] || 0 : 0)
  )
}
function checkParcel() {
  if (!job?.parcel || job.missed) return
  job.missed = job.parcel.failed(job, { driving: !!ride, wanted: heat > 0, hurt: health < job.hull })
  job.hull = health
}
function finishJob() {
  if ((job.parcel || job.type==='Missing singer') && !job.cargo) return tip('Quest cargo missing')
  checkParcel()
  if(job.crown!=null && (!job.course||job.victory))crown.advance(job.crown)
  if (job.type === 'Taxi') data.fares++
  data.jobs++
  blockLife.gain(1)
  data.rep++
  const extra = job.parcel && !job.missed ? job.parcel.bonus : 0
  job.reward = payout(job) + extra
  earn(job.reward)
  if (extra) tip('Paid +₡' + job.reward + ' • Delivery bonus +₡' + extra + ' included')
  job = null
}
const zones = []
for (let z of [-160, 0, 160]) for (let x of [-160, 0, 160]) zones.push({ x, z })
function district(p) {
  if (Math.max(Math.abs(p.x), Math.abs(p.z)) > 383) {
    const site = nearest(destinations, p)
    if (dist(p,site) < 48) return site.name.toUpperCase()
    return p.x < -380 ? 'KITE SHELF' : p.x > 390 ? 'RUST WASTES' : p.z > 0 ? 'ORCHID ISLES' : 'LANTERN WOODS'
  }
  const region = regionAt(p.x, p.z)
  if (region) return region.name
  return [
    'FROST DOCKS',
    'RED TEMPLE',
    'VOLT PARK',
    'WEST STACK',
    'KAIRO HEIGHTS',
    'JUNO STRIP',
    'LOW TIDE',
    'SOUTH LOOP',
    'RUBY PORT',
  ][clamp(Math.round(p.x / 160) + 1, 0, 2) + 3 * clamp(Math.round(p.z / 160) + 1, 0, 2)]
}
const patrols = Array.from({ length: 3 }, () => robot(0, 0, 'Officer'))
for (let cop of patrols) cop.cop = true
const witness = robot(9.4, 16, 'Scout', false, false, 1)
witness.g.rotation.y = 1.6
const drawGhosts = ghostCars(scene, talon.g.children[0])
const drawRaceGate = raceGate(scene)
const raceBonus = [350, 150, 0]
const airCourse = { air: true, type: briefs[1][0], route: 'Fly through five rings over the canal' }
function flightMenu() {
  menu(
    airCourse.type,
    airCourse.route + ' • 35s',
    [
      [
        'Start in the Talon',
        () => enterCup(airCourse),
        ['air', 'W to start • Steer with A and D • Shift to boost'],
      ],
      ['Tidal slalom', () => enterCup({...airCourse,slalom:true}), ['air','Weave through seven rings • 22s']],
      ['Play Mini Games', miniGames],
    ],
    'race',
  )
}
const starts = raceStarts([...races, ...cup], rallyRing)
const drawFlags = flyingFlags(scene, starts)
const testDrive = streets(data, { earn, tip, tone })
// Walking up to a public activity discovers it. Indoor activities wait until
// the player actually crosses the threshold, including roof entrances.
const finds=[
  ...places.filter(o=>[0,2,5,6].includes(o.id)).map(o=>({site:o,id:({0:'kitchen',2:'switch',5:'arcade',6:'booth'})[o.id],door:true})),
  ...markets.map(site=>({site,id:'puck'})),
  ...starts.map(site=>({site,id:'flags'})),
  {site:sites[1],id:'wire'}
]
function closestFind(p){
  let best,d=Infinity
  for(const item of finds){
    if(guide.has(item.id))continue
    const range=dist(p,item.site)
    if(range<d){best=item;d=range}
  }
  return best
}
function mysteryLead(track){
  if(boot||job||pin?.local||match||cupSession||sprint||railTrip||heat||street.active())return false
  const lead=closestFind(origin())
  if(!lead)return false
  if(track){
    const name=language==='pl'?'?  •  Zbadaj okolicę':'?  •  Investigate the area'
    pin={x:lead.site.x,z:lead.site.z,name,mystery:lead}
    tip(name)
  }
  return true
}
function guideFrame(dt){
  const marker=$('curiosity')
  marker.hidden=true
  if(boot||film||panel.open||shutdown||guide.touring||match||cupSession||sprint||scan||railTrip||bus.active()||caves.active){
    guide.tick(0,false)
    return
  }
  if(inside){
    const entry=finds.find(item=>item.site===inside)
    if(inside.name==='Clinic')guide.discover('trainer')
    if(inside.brand)guide.discover('gear')
    if(entry)guide.discover(entry.id)
    if(host.altitude>0)guide.discover('lift')
  }else if(!level(player())&&!jump&&!boarding){
    const lead=pin?.mystery&&dist(player(),pin)<19?pin.mystery:closestFind(player())
    if(lead&&!guide.has(lead.id)){
      const range=dist(player(),lead.site)
      if(!lead.door && range<5)guide.discover(lead.id)
      else if(range<19 && !heat && !job && !fights.gang.length){
        const v=new T.Vector3(lead.site.x,3.8,lead.site.z).project(camera)
        if(Math.abs(v.x)<.85&&Math.abs(v.y)<.78){
          marker.hidden=false
          const objective=goal()
          marker.style.left='calc('+(50+v.x*50)+'% + '+(objective&&dist(objective,lead.site)<2?45:0)+'px)'
          marker.style.top=50-v.y*50+'%'
        }
      }
    }
  }
  if(pin?.mystery&&guide.has(pin.mystery.id))pin=null
  if(job?.course)guide.discover('flags')
  if(job && !job.course)guide.discover('shift')
  if(host.upper?.carrier?.role==='Jet fan')guide.discover('updraft',true)
  if(ride)guide.discover('drive')
  if(['sniper','katana','rocket','coil'].includes(data.equipped)&&!ride&&!host.machine)guide.discover(data.equipped,true)
  if(ride?.flying)guide.discover('flight')
  if(host!==hero)guide.discover('link',true)
  if(host.rail)guide.discover('rail',true)
  if(host.role==='Weaver')guide.discover('weaver',true)
  if(host.role==='Roller')guide.discover('harness',true)
  if(host.cargo)guide.discover('cargo')
  if(life.faults.size && outageAt(origin()))guide.discover('grid')
  if(heat)guide.discover('heat')
  if(fights.gang.length || lastHit || fights.shots.length)guide.discover('fight')
  if(street.status())guide.discover('trials')
  guide.tick(dt,tipTime<=0 && $('comms').hidden && !street.status() && !job?.course && !radioQuest.performing() && !(lastHit && time-lastHit.at<2))
}
function registration(start) {
  const { event } = start
  guide.discover('flags')
  if (cup.includes(event) && !unlocked(data, cup.indexOf(event)))
    return menu(
      event.type,
      'Finish the previous race to unlock',
      [['Midnight Cup', () => cupMenu(false)]],
      'race',
    )
  menu(
    event.type,
    event.route + ' • ' + event.seconds + 's • ₡' + event.reward,
    [
      ['Race in traffic', () => startRace(event, start), ['flag', 'Cross the gold gate in any car']],
      ['Night races', () => racing()],
    ],
    'race',
  )
}
function droneMenu() {
  menu(
    'Drone trials',
    'Stay grounded and avoid damage.',
    trials.map(([name, rule], i) => [name, () => enterCup(cup[0], i), ['car', rule]]),
    'race',
  )
}
function practiceResult(won) {
  const { trial, event } = cupSession
  const title = job.type
  leaveCup()
  if (trial == null)
    return menu(
      title,
      won ? 'Complete' : 'Time up',
      [
        ['Play again', () => enterCup(event)],
        ['Play Mini Games', miniGames],
      ],
      'race',
    )
  menu(
    title,
    won ? 'Complete' : 'Time up or damage',
    [
      ['Play again', () => enterCup(cup[0], trial)],
      ['Drone trials', droneMenu],
      ['Play Mini Games', miniGames],
    ],
    'race',
  )
}
let sprint
function wireMenu() {
  menu(
    'Run the wire',
    'Sprint across three lights in seven seconds<br>Shift + D　 /　 Esc',
    [
      ...['Ready','Shuttle relay • 6 rings / 11s'].map((name,mode)=>[
        name,
        () => {
          if (!canPractice()) return
          sprint = { host, ride, pin, time, boot, yaw, started: false }
          if (boot) begin(true)
          host = { ...hero, g: hero.g.clone(), deck: undefined }
          host.g.visible = true
          scene.add(host.g)
          ride = pin = null
          place(host, sites[1].x, sites[1].z)
          host.g.rotation.y = -Math.PI / 2
          snapFocus(host.x, 0, host.z)
          const route=mode?[0,1,2,1,0,1]:[0,1,2]
          job = { type: 'Run the wire', wire: true, route, phase: 0, target: pads[0], reward: 0, limit: mode?11:7 }
          transitionScene(true)
        },
      ]),
    ],
    'sport',
  )
}
function endSprint(win) {
  scene.remove(host.g)
  ;({ host, ride, pin, time, boot, yaw } = sprint)
  sprint = job = null
  transitionScene(false)
  snapFocus(player().x, 0, player().z)
  $('cover').hidden = !boot
  $('hud').hidden = boot
  keys.clear()
  if (win === undefined) return miniGames()
  menu(
    'Run the wire',
    win ? 'Complete' : 'Time up',
    [
      ['Play again', wireMenu],
      ['Play Mini Games', miniGames],
    ],
    'sport',
  )
}
function runSprint(dt, u, v) {
  if (u || v) sprint.started = true
  if (!sprint.started) return
  const speed = held('ShiftLeft', 'ShiftRight') ? 9 : 5
  const step = (dt * speed) / Math.max(1, Math.hypot(u, v))
  move(host, u * step, v * step)
  if (u || v) host.g.rotation.y = Math.atan2(-u, -v)
  stride(host, u || v ? speed : 0, dt)
  if ((job.limit -= dt) <= 0) return endSprint(false)
  if (dist(host, job.target) < 2) {
    tone(650)
    if (++job.phase === job.route.length) return endSprint(true)
    job.target = pads[job.route[job.phase]]
  }
}
function canPractice() {
  if (
    job ||
    inside ||
    heat > 0 ||
    host.upper ||
    search?.car === talon ||
    host.machine ||
    boarding ||
    jump ||
    host.fall ||
    ride?.load || ride?.joint || ride?.seam ||
    ride?.altitude ||
    ride?.flying
  ) {
    menu(
      'Play Mini Games',
      'Finish your job, lose any pursuit and return to the street in a walking shell or car.',
      [['Play Mini Games', miniGames]],
    )
    return false
  }
  return true
}
function gridPoint(event) {
  if (event.air) return { x: 73, z: 100, angle: Math.PI / 2 }
  if (event.road)
    return startGrid(event, (x, z, angle) =>
      [-2, 0, 2].every((n) => clear(x + n * Math.sin(angle), z + n * Math.cos(angle), 1.5, event.airborne,event.altitude)),
    )
  const target = starts.find((s) => s.event === event)
  const grid =
    event.deck === undefined ? rallyRing.at(-4) : { x: target.x, z: target.z + (event.deck === 0 ? -9 : 9) }
  return { x: grid.x, z: grid.z, angle: Math.atan2(grid.x - target.x, grid.z - target.z) }
}
let cupSession
function leaveCup() {
  if (!cupSession) return
  const { racer, velocity, spin, parked, original, previousRide, previousPin, fromTitle, oldTime, oldEnergy, oldHealth } = cupSession
  if (cupSession.trial != null) testDrive.cancel()
  time = oldTime
  energy = oldEnergy
  health = oldHealth
  if (fromTitle) {
    boot = true
    $('cover').hidden = false
    $('hud').hidden = true
  }
  cupSession = null
  transitionScene(false)
  job = null
  ride = previousRide
  pin = previousPin
  Object.assign(racer, original)
  place(racer, original.x, original.z)
  racer.g.position.y=level(racer)
  racer.g.rotation.y=racer.angle
  racer.g.children[0].scale.z = 1 - (original.damage || 0) * 0.12
  racer.rigid.setTransform({ x: racer.x, y: racer.z }, -racer.angle)
  racer.rigid.setLinearVelocity(velocity)
  racer.rigid.setAngularVelocity(spin)
  for (const body of parked) body.setActive(true)
  snapFocus(player().x, 0, player().z)
  keys.clear()
  radio.play(null)
  motion.reset()
  lastImpact = -2
  burst = null
  shards.count = 0
  drawTrails(null, time, false)
  tipTime = 0
}
function cupMenu(quick = true) {
  const options = cup.map((event, i) => {
    const best = data[event.key]
    if (!unlocked(data, i))
      return ['Finish stage ' + i, () => cupMenu(quick), ['cup', 'Finish the previous race to unlock']]
    return [
      !quick ? 'Race in traffic' : best == null ? 'Race now' : 'Race again',
      () => (quick ? enterCup(event) : startRace(event)),
      [
        'flag',
        !quick
          ? 'Cross the gold gate in any car'
          : best == null
            ? 'Start in the Talon'
            : 'Best ' + clockText(best),
      ],
    ]
  })
  if (cupComplete(data))
    options.push([
      data.trailsOff ? 'Enable trails' : 'Disable trails',
      () => {
        data.trailsOff = !data.trailsOff
        save()
        cupMenu(quick)
      },
      ['bolt', 'Afterglow trails'],
    ])
  if (cup.some((event) => data.drives?.[event.key])) options.push(replayOption(() => cupMenu(quick)))
  menu('Midnight Cup', cupBoard(data), options, 'cup-board')
  panel.querySelectorAll('.locked button').forEach((button) => (button.disabled = true))
  const next = cup.findIndex((event) => data[event.key] == null)
  panel.querySelectorAll('.cup-grid button')[Math.max(0, next)]?.focus()
}
function replayOption(refresh) {
  return [
    data.ghostOff ? 'Show best run' : 'Hide best run',
    () => {
      data.ghostOff = !data.ghostOff
      save()
      refresh()
    },
    ['replay', 'Violet ghost and personal splits'],
  ]
}
function vehicleMenu(air) {
  const events = vehicleEvents(air)
  const options = events.map(event => [
    event.type + ' / ' + event.vehicle,
    () => enterCup(event),
    [
      air ? 'air' : 'car',
      event.handling + ' • ' + event.seconds + 's • ₡' + event.reward,
      data[event.key] == null ? '' : tr('Best') + ' ' + clockText(data[event.key]),
    ],
  ])
  if (events.some(event => data.drives?.[event.key])) options.push(replayOption(() => vehicleMenu(air)))
  menu(
    air ? 'Air racing' : 'Car racing',
    (air ? 'Automatic altitude • Steer through the gold gates' : 'Closed streets • Hold Shift for boost') +
      '<br>WASD • Space Brake • T Races',
    options,
    air ? 'race aviation' : 'race',
  )
}
function enterCup(event, trial) {
  if (!canPractice()) return
  const racer = event.airborne
    ? airService.fleet.find(c => c.type === event.vehicle)
    : event.vehicle === 'Taxi' ? raceTaxi : talon
  if(!boot){
    const restricted=drivingRestriction(racer,!!(event.airborne||event.air))
    if(restricted)return menu(event.type,restricted,[['Play Mini Games',miniGames]],'race')
  }
  if (search?.car === racer) return menu(event.type, 'FLAGGED', [['Play Mini Games', miniGames]])
  const raceEvent=event.airborne ? {...event,altitude:event.altitude??racer.height} : event
  const grid = gridPoint(raceEvent)
  if (!grid)
    return menu('Play Mini Games', 'The starting grid is busy. Try another stage or let traffic pass.', [
      ['Play Mini Games', miniGames],
    ])
  clearBolts()
  const fromTitle = boot
  if (boot) begin(true)
  if (ride) ride.boosting = false
  const original = {}
  for (const field of [
    'x',
    'z',
    'angle',
    'platform',
    'supportY',
    'dropping',
    'deck',
    'altitude',
    'flying',
    'lift',
    'liftSpan',
    'climb',
    'bank',
    'pitch',
    'damage',
    'turn',
    'charge',
    'cooling',
    'boosting',
    'shake',
    'disabled',
    'speed',
    'pilotBoost',
    'tuned',
    'stabilized',
  ])
    original[field] = racer[field]
  const velocity = racer.rigid.getLinearVelocity().clone()
  const parked = [...cars, ...props].filter((c) => c !== racer && c.rigid.isActive()).map((c) => c.rigid)
  for (const body of parked) body.setActive(false)
  cupSession = {
    event,
    trial,
    parked,
    racer,
    velocity,
    spin: racer.rigid.getAngularVelocity(),
    original,
    previousRide: ride,
    previousPin: pin,
    fromTitle,
    oldTime: time,
    oldEnergy: energy,
    oldHealth: health,
  }
  ride = racer
  const { x, z, angle } = grid
  racer.rigid.setTransform({ x, y: z }, -angle)
  racer.rigid.setLinearVelocity({ x: 0, y: 0 })
  racer.rigid.setAngularVelocity(0)
  Object.assign(racer, {
    platform:null, supportY:0, dropping:false,
    angle,
    deck: undefined,
    altitude: 0,
    flying: false,
    lift: 0, climb: 0, bank: 0, pitch: 0,
    speed: 0,
    turn: 0,
    charge: 100,
    cooling: false,
    boosting: false,
    damage: 0,
    disabled: 0,
  })
  racer.g.children[0].scale.z = 1
  place(racer, x, z)
  snapFocus(x, 0, z)
  transitionScene(true)
  if (event.air) {
    pin = null
    racer.altitude = 4.2
    racer.flying = true
    job = ops.flight(event.slalom)
    return
  }
  if (trial != null) {
    pin = null
    const [type, route] = trials[trial]
    job = { type, route, target: { ...event.road[32], name: type }, limit: 25, reward: 0 }
    testDrive.practice(trial, ride, practiceResult)
    return
  }
  if (event.vehicle) {
    racer.tuned = racer === talon
    racer.stabilized = racer === raceTaxi
  }
  startRace(raceEvent, rallyRing[0])
  if (raceEvent.airborne) {
    racer.altitude = racer.liftSpan = raceEvent.altitude
    racer.flying = true
    racer.g.position.y = focus.y = raceEvent.altitude
  }
  stageRace(job,true)
}
let pendingWager
function openDerby(){
  if(derby)return tip('Finish the active derby')
  if(job||heat||factions.current()||fieldJobs.current())return tip('Finish current work and lose pursuit first')
  if(!derbyArena)return tip('No arena available')
  pin=derbyArena
  tip('Foundry derby • Stop a road vehicle at the marker and press E')
}
function derbyAction(run){
  if(derby||pin!==derbyArena||!derbyArena||!ride||job||heat||level(ride)>1||ride.flying||ride.boat||ride.tool||
    dist(ride,derbyArena)>4||Math.abs(ride.speed)>2)return ''
  if(!run)return 'Enter Foundry derby'
  if(derbyNeedsReset || derbyEntrants.some(c=>c.damage>=.9 || dist(c,derbyArena)>22)){
    derbyNeedsReset=true
    tip('Derby crew resetting the lineup • Come back shortly')
    return 'Derby staging occupied'
  }
  if(derbyEntrants.some(rival=>cars.some(c=>!c.derbyEntry&&dist(c,rival)<4))){
    tip('Wait for traffic to clear the starting area')
    return 'Derby staging occupied'
  }
  const entrants=derbyEntrants
  for(const rival of entrants)rival.derbyTarget=ride
  ride.rigid.setLinearVelocity({x:0,y:0})
  ride.rigid.setAngularVelocity(0)
  ride.speed=0
  ride.boosting=false
  const course=[ride,...entrants].map(({x,z})=>({x,z}))
  derby={type:'Foundry derby',route:'SCRAPYARD ARENA',car:ride,entrants,remaining:75,
    course,path:[...course,course[0]],launch:{remaining:4.35,last:null}}
  return 'Derby started'
}
function stopDerby(won=false){
  if(!derby)return
  for(const rival of derby.entrants)rival.derbyTarget=null
  derbyNeedsReset=true
  derby=null
  if(pin===derbyArena)pin=null
  if(won){blockLife.gain(3);earn(520)}
  else tip('Foundry derby ended')
}
function derbyTick(dt){
  if(!derby){
    if(derbyNeedsReset)resetDerbyLineup()
    return
  }
  derby.remaining-=dt
  if(derby.entrants.every(o=>o.damage>=.9))return stopDerby(true)
  if(ride!==derby.car||ride.damage>=.9||derby.remaining<=0||dist(ride,derbyArena)>33)return stopDerby()
}
function raceWager(){
  if(job||cupSession)return tip('Finish the current activity first')
  if(heat)return tip('Lose pursuit before entering a wager')
  menu('Street-race wagers','Choose a race, then board a ground vehicle and start that event from T. The ₡100 stake is due when you enter. First place returns ₡250.',[
    ...races.map(event=>[event.type+' • ₡100',()=>{
      pendingWager=event.key
      pin={...prepareRace(event,origin()).course[0],name:event.type+' • Start with T'}
      tip('Wager reserved • Start '+event.type+' from the race menu')
    }]),
    ...(pendingWager?[['Clear reserved wager',()=>{pendingWager=null;pin=null}]]:[]),
  ],'race')
}
function racing(quick = false) {
  if (quick && !canPractice()) return
  if (cupSession)
    return menu(
      job.type,
      job.route +
        ' • ' +
        (job.index || job.air
          ? clockText(job.limit)
          : cupSession.trial != null
            ? testDrive.status()
            : 'On the starting grid'),
      [
        ['Resume race', () => {}, ['play', 'Restore the route to the next gate']],
        [
          'Restart stage',
          () => {
            const { event, trial } = cupSession
            leaveCup()
            enterCup(event, trial)
          },
          ['replay', job.vehicle || 'Start in the Talon'],
        ],
        [
          'Withdraw',
          () => {
            const { event, trial } = cupSession
            leaveCup()
            if (event.vehicle) vehicleMenu(event.airborne)
            else if (event.air) flightMenu()
            else if (trial != null) droneMenu()
            else if (cup.includes(event)) cupMenu()
            else racing(true)
          },
          ['close', 'End this attempt without a payout'],
        ],
      ],
      'race',
    )
  if (job?.course) {
    menu(
      job.type,
      (job.index
        ? 'Gate ' + job.index + '/' + (job.course.length - 1) + ' • ' + clockText(job.limit) + ' remaining'
        : job.launch ? 'The start lights resume when you close this menu.' : 'Get in a car and drive to the gold starting line.') +
        '<br>' +
        job.route +
        ' • Follow the gold rings in order.',
      [
        [
          'Resume race',
          () => {
            pin = null
          },
          ['play', 'Restore the route to the next gate'],
        ],
        [
          'Withdraw',
          () => {
            job = null
          },
          ['close', 'End this attempt without a payout'],
        ],
      ],
      'race',
    )
    return
  }
  if (job) return tip('Finish your job or cancel it in Tab before racing.')
  menu(
    'Night races',
    (quick
      ? 'The Talon is staged on the grid. Wait for GO, then take the gold gates in order.'
      : 'Drive a road vehicle to the gold starting grid. Wait for GO, then take the gates in order.') +
      '<p class="grid-line"><span>▲ You</span><span>● Zip</span><span>● Rill</span><strong>◎ Next gate</strong></p>' +
      'Zip and Rill can bump you off line. Beat both for an extra ₡350 or one for ₡150.',
    [
      ...races.map((event) => [
        event.type + '  •  ₡' + event.reward,
        () => (quick ? enterCup(event) : startRace(event)),
        [
          'flag',
          event.route +
            ' • ' +
            event.seconds +
            's limit • ' +
            (data[event.key] == null ? 'No time yet' : 'Best ' + clockText(data[event.key])),
        ],
      ]),
      [
        'Midnight Cup',
        () => cupMenu(quick),
        ['cup', quick ? 'Jump into the Talon • Five street races' : 'Race in traffic'],
      ],
    ],
    'race',
  )
}
function startRace(event = races[0], start = origin()) {
  if(!ride||ride.boat||ride.tool||ride.dropping||ride.hop||ride.burning||event.vehicle&&event.vehicle!==ride.type)return tip('Board '+(event.vehicle||'a street car')+' with F before starting')
  if (ride?.load || ride?.joint || ride?.seam) return tip('Finish equipment work first')
  if (job || ride?.altitude || ride?.flying)
    return tip('Finish the current job and land before starting a race.')
  const wager=!cupSession&&pendingWager===event.key
  if(wager&&data.cash<100)return tip('Need ₡100 for the reserved wager')
  clearBolts()
  job = prepareRace(event, start)
  if(!cupSession)transitionScene(true)
  if(wager){
    pendingWager=null
    data.cash-=100
    job.wager=250
    save()
  }
  if (event.road) {
    job.recording = { frames: [], splits: [] }
    const replay = data.drives?.[event.key]
    if (!data.ghostOff && validDrive(replay, job, data[event.key])) job.replay = replay
  }
  pin = null
  tip(event.route + ' • Follow the gold marker to line up')
}
function results(race, finished) {
  const event = cupSession?.event || [...races, ...cup].find((e) => e.key === race.key)
  const stage = cup.indexOf(event)
  const wasComplete = cupComplete(data)
  const time = raceTime(race)
  const place = race.pace.filter((t) => t <= time).length
  const best = data[race.key]
  const record = finished && (best == null || time < best)
  if (finished) {
    if (record) {
      data[race.key] = time
      if (race.recording) {
        data.drives ??= {}
        data.drives[race.key] = race.recording
      }
    }
    if (race.road) data[race.key + 'Rank'] = Math.min(data[race.key + 'Rank'] || 3, place + 1)
    race.victory=place===0
    race.reward += raceBonus[place]+(place===0?(race.wager||0):0)
    finishJob()
  }
  const times = rivals.map((r, i) => [r.name, race.pace[i]])
  times.push(['Vale', finished ? time : Infinity])
  const table = times
    .sort((a, b) => a[1] - b[1])
    .map(
      ([name, value], i) =>
        `<div class="result-row ${name === 'Vale' ? 'player-time' : ''}"><span>${i + 1}　${name}</span>${isFinite(value) ? clockText(value) : 'DNF'}</div>`,
    )
    .join('')
  const quick = !!cupSession
  if (quick) leaveCup()
  else transitionScene(false)
  const prize = !wasComplete && cupComplete(data)
  if (prize) music.play([1, 2, 3, 2, 3])
  const next = finished && stage >= 0 && cup[stage + 1]
  menu(
    race.type + ' / ' + (finished ? ['1st', '2nd', '3rd'][place] : 'Time up'),
    table +
      (finished
        ? 'Paid ₡' + race.reward + ' • ' + (record ? 'New personal best!' : 'Best ' + clockText(best))
        : 'You reached ' + race.index + ' of ' + race.course.length + ' gates. No payout.') +
      (finished && race.outro ? '<p class="cup-brief">' + race.outro + '</p>' : '') +
      (prize ? '<div class="cup-prize">Afterglow trails unlocked<br>P → MARA • Free night bus</div>' : ''),
    [
      ...(next
        ? [
            [
              'Next stage  /  ' + next.type,
              () => (quick ? enterCup(next) : startRace(next)),
              ['flag', next.route],
            ],
          ]
        : []),
      boot ? [continuing ? 'Continue' : 'Start game', () => begin()] : ['Free roam', () => {}],
      ['Race again', () => (quick ? enterCup(event) : startRace(event))],
      race.vehicle ? [race.airborne ? 'Air racing' : 'Car racing', () => vehicleMenu(race.airborne)] :
      stage>=0 ? ['Midnight Cup', () => cupMenu(quick)] : ['All races', () => racing(quick)],
      ...(quick ? [['Play Mini Games', miniGames]] : []),
    ],
    'race',
  )
}
function stageRace(race, closed = false) {
  if(!race?.course||race.launch||race.index||!ride)return false
  const start=race.course[0], ahead=race.path[Math.min(4,race.path.length-1)]
  const angle=Math.atan2(start.x-ahead.x,start.z-ahead.z)
  const altitude=level(start)
  const deck=start.deck
  let lineup
  for(const back of deck===undefined?[2.4,1.2,0]:[2.4,1.2,0,-1.2,-2.4]){
    const z=start.z+Math.cos(angle)*back
    const x=deck===undefined?start.x+Math.sin(angle)*back:deckX(deck,z)
    const open=deck===undefined
      ? [-1.6,0,1.6].every(d=>clear(x+Math.sin(angle)*d,z+Math.cos(angle)*d,1.3,!!race.airborne,altitude))
      : deckSurfaces(x,z,0).some(surface=>surface.route===deck)
    if(!open || (!closed&&cars.some(c=>c!==ride&&Math.abs(level(c)-altitude)<1.9&&dist(c,{x,z})<3.6)))continue
    lineup={x,z}
    break
  }
  race.gridBlocked=!lineup&&!closed
  if(race.gridBlocked)return false
  if(lineup){
    place(ride,lineup.x,lineup.z)
    ride.rigid.setTransform({x:ride.x,y:ride.z},-angle)
    ride.angle=ride.g.rotation.y=angle
    ride.deck=deck
    ride.g.position.y=level(ride)
  }
  ride.rigid.setLinearVelocity({x:0,y:0})
  ride.rigid.setAngularVelocity(0)
  ride.speed=ride.turn=0
  ride.boosting=false
  pendingAction=null
  race.launch={remaining:4.35,last:null,car:ride}
  tipTime=0
  $('message').textContent=''
  return true
}
function countRace(dt) {
  const launch=job?.launch
  if(!launch)return false
  if(ride!==launch.car){
    delete job.launch
    return false
  }
  if(advanceStart(launch,dt))gates(true)
  return true
}
function advanceStart(launch,dt) {
  launch.remaining=Math.max(0,launch.remaining-dt)
  const beat=launch.remaining>3?null:Math.ceil(launch.remaining)
  if(beat!==launch.last){
    launch.last=beat
    if(beat!==null)tone(beat?355:740)
  }
  return !launch.remaining
}
function routeCheckpoint() {
  if(!job?.course||!ride||job.launch)return
  if(job.index){gates();return}
  if(dist(ride,job.target)<6&&Math.abs(level(ride)-level(job.target))<=1.3)stageRace(job)
  else job.gridBlocked=false
}
function gates(launch = false) {
  if (!job?.course || !ride || (!launch && (dist(ride, job.target) > 6 || Math.abs(level(ride) - level(job.target)) > 1.3)))
    return
  if (job.index === 0) {
    if(launch)job.goUntil=time+.85
    delete job.launch
    job.limit = job.seconds
    pin = null
    if(job.calls)radio.play(job,...job.calls)
    tipTime=0
    $('message').textContent=''
    fx.burst(ride,level(ride),0x6fffdb)
  }else{
    const reference = job.replay?.splits[job.index] ?? Math.min(...job.pace) * job.target.along / job.length
    const split = raceTime(job) - reference
    job.split=(split<=0?'−':'+')+clockText(Math.abs(split))
    job.ahead=split<=0
    job.splitUntil=time+1.55
    ride.charge=Math.min(100,(ride.charge??100)+8)
  }
  if (job.recording) recordDrive(job, ride, raceTime(job), true)
  job.target = job.course[++job.index]
  if(!launch)tone(620 + (job.index % 8) * 50)
  if (!job.target) results(job, true)
  else if(job.index>1)fx.burst(ride,level(ride),0xffde55)
}
function rescue() {
  witness.g.rotation.y = Math.atan2(witness.x - host.x, witness.z - host.z)
  if (data.echo)
    return menu(
      'Pip  /  Tape mechanic',
      data.echo === 'saved'
        ? '“I kept a place for your sister. Look for my signal at Karaoke.”'
        : '“You sold the only song I ever wrote. I hope the noise was worth it.”',
      [], 'talk', witness.g,
    )
  const saveVoice = () => {
    data.echo = 'saved'
    data.jobs++
    save()
    tip('Pip restored • A third ending is available at Karaoke')
  }
  let expert = host.role === 'Medic' || host.role === 'Engineer'
  menu(
    'Pip  /  Last backup',
    '“I fix old songs. The precinct hired me to remove a voice from one. I hid her in my own head.”<br><br>A yellow light pulses behind Pip’s visor. “My battery has room for one of us. Got a spare?”',
    [
      [
        expert
          ? 'Repair Pip with this shell'
          : data.cell
            ? 'Give Pip your repair cell'
            : 'Buy a spare cell  ₡250',
        () => {
          if (expert) return saveVoice()
          if (!data.cell) return pay(250, saveVoice)
          data.cell = false
          saveVoice()
        },
      ],
      [
        'Sell the voice  +₡450',
        () => {
          data.echo = 'sold'
          data.jobs++
          earn(450)
        },
      ],
    ],
    'talk', witness.g,
  )
}
let search = null
function flagCar(c) {
  search = { x: c.x, z: c.z, car: c, expires: time + 64 }
}
function checkSearch(p) {
  if (!search) return
  if (time >= search.expires) {
    search = null
    return
  }
  if (ride === search.car && dist(p, search) < 24 && !disguised && heat < 1) {
    heat = 15
    tip('Flagged chassis recognized • Switch vehicles')
  }
}
function crime(amount, message='Police alerted • Break contact to lose your tail', minimum=0) {
  boosted = null
  if (ride) flagCar(ride)
  disguised = false
  heat = Math.min(75, heat + Math.max(minimum,amount*(jade&&data.jade.mod==='vane'?.65:1)))
  flash('#ff2255')
  tone(160)
  tip(message)
}
const assaultedOfficers=new Set()
let directReportUntil=0
function policeHit(target){
  if(inside || target===host || target===ride || target.gang || target.jade ||
     !(target.cop || target.role==='Officer' || target.type==='Patrol'))return false
  if(target.reportHitUntil>time)return true
  target.reportHitUntil=time+1.25
  directReportUntil=time+16
  crime(30,'Police hit • Break contact')
  if(target.type==='Patrol')response.reportHit(target,time)
  else {
    assaultedOfficers.add(target)
    target.route=null
    target.pause=target.fear=target.talk=0
  }
  return true
}
function free(x, z, r = 0.5) {
  return clear(x, z, r)
}
function localWalkers(p,reach){
  return bots.filter(o=>!(jade&&host!==hero&&o===hero)&&o.g && storyPresent(o) && !o.inDoor && !o.cargo && !o.rail && !o.roof && !o.turret &&
    (!o.cop || o.active || o.returning) && o.journey?.phase!=='express' &&
    !(o===host && (ride || boarding)) && !(o===job?.rider && job.onboard) &&
    Math.abs(o.x-p.x)<reach && Math.abs(o.z-p.z)<reach)
}
function canYield(o){
  return o!==host && o.step && !o.type && !o.cop && !o.machine && !o.gang && !o.aid && !o.fall && !o.defeated &&
    !o.journey && !o.upper && o.deck===undefined && !o.motorist && o!==job?.rider && !(o.talk>time)
}
let nextBump=0
function bump(hit,speed){
  const {nx,nz,object:b}=hit
  const hard=speed>7
  if(b.cargo && b.rigid.isActive() && !(b.nudgedUntil>time)){
    const shove=Math.min(6,speed*.32)
    pushCargo(b,-nx*shove,-nz*shove,host,0,.16)
    b.nudgedUntil=time+.17
  }
  if(hard && time<dashUntil){
    if(b.cop || b.role==='Officer')policeHit(b)
    dashUntil=time
  }
  if(time<nextBump)return
  nextBump=time+.32
  const person=b.role && !b.machine
  if(person && !b.fall && !b.aid && !b.defeated){
    if(canYield(b)){
      if(speed>15)startFall(b,-nx*4,-nz*4,.94)
      else {
        const side=(host.x-b.x)*nz-(host.z-b.z)*nx>=0?1:-1
        b.giveWay={until:time+.32,x:-nx*.9+nz*side*1.9,z:-nz*.9-nx*side*1.9}
      }
    }
    b.braceUntil=time+.31
  }
  const force=clamp(speed/17,.15,1)
  music.contact(person?'hit':b.pole||b.type?'clang':'blocked',force)
  if(hard){
    motion.kick(.42*force,nx,nz)
    if(!person)fx.spray(host,level(host)+.58,0xbdb7a1,5,nx,nz)
  }
}
function move(o, dx, dz, r=.48, speed=0) {
  if(o===host&&jade?.exposed())r=Math.min(r,.29)
  if(o!==host || inside || ride || boarding || o.upper || o.fall || o.machine)
    return moveStep(o,dx,dz,r)
  const length=Math.hypot(dx,dz)
  const people=localWalkers(o,length+2)
  // Sweep in short segments so dashes cannot cross a narrow post in one frame.
  const steps=Math.max(1,Math.ceil(length/.2))
  for(let i=0;i<steps;i++){
    let x=o.x+dx/steps,z=o.z+dz/steps
    const y=jump || level(o)
    for(let pass=0;pass<4;pass++){
      const hit=footContact(streetWorld,people,o,x,z,y,r,true)
      if(!hit)break
      const closing=-(dx*hit.nx+dz*hit.nz)/(length||1)
      if(!pass && speed && closing>.2)bump(hit,speed*closing)
      x+=hit.nx*(hit.depth+.0001)
      z+=hit.nz*(hit.depth+.0001)
    }
    moveStep(o,x-o.x,z-o.z,r)
    if(o.upper){
      const remaining=(steps-i-1)/steps
      if(remaining)moveStep(o,dx*remaining,dz*remaining,r)
      break
    }
  }
}
function inWater(o){
  return !inside&&!ride&&(!o.machine||o.role==='Roller'&&!o.air)&&!o.upper&&!level(o)&&!jump&&
    (submerged(o.x,o.z)||sea(o.x,o.z))&&!fieldJobs.supports(o.x,o.z)
}
function canSwim(o){
  return o.role!=='Roller' && !['dig','brute','torq'].includes(o.jade) && !(o===hero&&jade?.exposed())
}
function flooding(o){
  return !canSwim(o)&&inWater(o)&&waterDepth(o.x,o.z)>=wadingLimit
}
let floodedChassis=null
const floodGrace=2.6
const floodWarning=()=>host===hero?'Core flooding • Head for shore':'Chassis flooding • Release the link with R'
function chassisWaterContact(dt){
  if(!flooding(host)){
    floodedChassis=null
    return
  }
  if(floodedChassis?.actor!==host){
    floodedChassis={actor:host,elapsed:0}
    tip(floodWarning())
    fx.spray(host,.13,0x88dada,18)
    music.contact('wet',.9)
    motion.kick(.38)
  }
  floodedChassis.elapsed+=dt
  if(floodedChassis.elapsed>=floodGrace){
    damageHull(Math.max(100,health,shellHealth),'Chassis shorted in deep water')
    floodedChassis=null
  }
}
function resumeFall(falling){
  takeoff=falling
  jump=falling.height
  lift=falling.vy
  airStep=false
  jumpHeld=.42
  hero.g.position.y=jump
}
function dropFromSupport(o){
  const body=o.upper.carrier?.rigid
  takeoff={drift:body?.isActive()?body.getLinearVelocityFromWorldPoint({x:o.x,y:o.z}):undefined}
  jump=level(o)
  lift=o.upper.motion ? o.upper.velocity||0 : 0
  vertical.reset(o)
  o.g.position.set(o.x,jump,o.z)
}
function walkable(x,z,r,foot){
  if(free(x,z,r))return true
  // Water boundaries remain solid for traffic. A walker can wade in
  // and climb back out, but still collides with the pier and bank props.
  return foot&&(submerged(x,z)||!dry(x,z,r))&&clear(x,z,r,true)
}
function moveStep(o, dx, dz, r) {
  let x = o.x,
    z = o.z
  const previousZ=z, deck=o.deck
  const surface = o === host && !inside && !jump && !host.machine && vertical.walk(o, dx, dz)
  if (surface === 'drop')return dropFromSupport(o)
  if (surface) {
    o.g.position.set(o.x, level(o), o.z)
    return
  }
  if (o === host && !inside && jump>0) {
    // Use the same height-aware footprint while rising and falling.
    // Street-only building hulls can be wider than their upper storeys.
    const height=jade?.exposed()?.85:1.66
    const canFly=(u,v)=>streetOpen(u,v,jump)&&openSpan(u,v,jump,jump+height,.18)
    if(canFly(x+dx,z))x+=dx
    if(canFly(x,z+dz))z+=dz
  } else if (o.deck !== undefined) {
    const canStep=(u,v)=>{
      const y=deckHeight(v,o.deck)
      return y<1.2 || (streetOpen(u,v,y,.2) && openSpan(u,v,y,y+1.66,.18))
    }
    if(canStep(x+dx,z))x+=dx
    if(canStep(x,z+dz))z+=dz
  } else if (inside && o === host) {
    return roomSystems.state()?roomSystems.walk(o,dx,dz):walkInside(room.userData.plan,o,dx,dz,room.position.x)
  } else {
    const foot=o===host&&!o.machine
    if (walkable(x+dx,z,r,foot)) x += dx
    if (walkable(x,z+dz,r,foot)) z += dz
  }
  if(drawbridge.blocked && onFreight(x,z,2.1) && !(o.altitude>3))return
  place(o, x, z)
  if (o === host && !inside) {
    if (!jump) {
      updateDeck(o,previousZ,r)
      if(deck!==undefined && o.deck===undefined){
        const height=deckHeight(z,deck)
        if(height>0){
          jump=height
          takeoff={height}
          lift=0
        }
      }
    }
    o.g.position.set(o.x, jump || level(o), o.z)
  }
}
const nearbyBot = () =>
  nearest(
    bots,
    host,
    (o) => o.g && !o.machine && !o.inDoor && !o.defeated && storyPresent(o) && !(o.fear>time) && !o.hero && !o.cop && !o.gang && o !== host && Math.abs(level(o) - level(host)) < 1.6,
  )
const abilities = {
  ...Object.fromEntries(Object.entries(specs).map(([k, v]) => [k, v[0]])),
  Officer: 'Badge • Patrol cars, precinct and dispatch radio',
  Courier: '40% faster on foot • ₡100 delivery bonus',
  Medic: 'Regenerate hull • Reboot victims free within 6 m',
  Engineer: 'Quiet car access • Free grid repairs within 6 m',
  Resident: 'Local knowledge • mark the nearest hidden cache',
  Scout: 'Lose heat faster • Ghost scans for green caches',
  'Signal tech': 'Lure nearby patrols with a false signal',
  'Salvage tech': 'Pull nearby metal objects with the winch',
}
let scan = null,
  disguised = false,
  badgeUntil = 0
const beam = new T.Line(
  new T.BufferGeometry(),
  new T.LineBasicMaterial({ color: 0xffff55, depthTest: false, transparent: true }),
)
beam.renderOrder = 10
beam.visible = false
scene.add(beam)
function cancelScan() {
  pendingAction = null
  scan = null
  keys.clear()
  beam.visible = false
  $('hud').className = ''
  $('locks').innerHTML = ''
  $('scanner').innerHTML = ''
}
function linkSocketHeight(o) {
  return level(o) + (o===hero&&jade?.exposed() ? .71 : o.machine ? .65 : 1.75)
}
function lineClear(o) {
  const service = o.machine || host.machine
  const from = level(host), to = level(o)
  if (Math.abs(from-to) > (service ? 12 : 1.5)) return false
  const elevated = from>.25 || to>.25
  const start = linkSocketHeight(host), end = linkSocketHeight(o)
  for (let i=1;i<20;i++) {
    const fraction=i/20
    const x=T.MathUtils.lerp(host.x,o.x,fraction), z=T.MathUtils.lerp(host.z,o.z,fraction)
    if(elevated){
      const y=T.MathUtils.lerp(start,end,fraction)
      if(!openAt(x,z,y,.05) || !streetOpen(x,z,y,.05))return false
    }else if(!clear(x,z,0,service,0,host,o))return false
  }
  return true
}
const railDriverBlocked = bot => bot.rail && !!drivingRestriction()
const linkAllowed = bot => railDriverBlocked(bot) ? false : bot.network ? (bot.indoor ? roomSystems.targets().includes(bot) : bot===factions.current()?.camera) : jade&&bot.jade ? jade.allowed(bot) : jade?.allowed(bot) || bot===fieldJobs.current()?.bot || canLink(data,bot) || (surveying() && survey.loan(bot))
function hack() {
  if(host.carrying)return tip('R to return to Vale before transferring')
  if(host.rail)return tip('R to resume scheduled service')
  if (host.roof && host.passenger) return tip('R to leave the elevator')
  if (host.air || jump || host.fall || ride || (inside&&!roomSystems.state()) || boarding) return tip('Scan on foot outside')
  const support=host.upper
  if (support?.carrier || (support?.motion && onPad(support,host.x,host.z) &&
    Math.abs(level(host)-support.cab.position.y)<.05))return tip('Step onto a stable surface to scan')
  if (energy < 30) return tip('Recharging • 30 energy required')
  streamCrowd(host, host, job?.rider)
  const contract=factions.current()
  const cameras=contract?.stage==='retrieve' ? [contract.camera] : []
  const candidates=inside?roomSystems.targets():bots.concat(props,devices,railLinks,cameras)
  const targets = candidates
    .filter(
      (o) =>
        o !== host && storyPresent(o) && !o.factionGuard && !o.escort && !o.pontoon && Number.isFinite(targetLevel(o)) &&
        (!o.rail || (!job && !heat && !street.active() && dist(o,host)<3.5)) &&
        !o.hero && !o.inDoor && !o.defeated && !(o.linkOffline>time) && !(o.gang && !o.resolve) &&
        !o.fall &&
        (!o.cop || o.active) &&
        dist(host, o) < (data.boost ? 18 : 12) + (runs.done(17)?3:0) &&
        (inside ? roomSystems.line(host,o) : o.roof ? lineOpen(host,o,.1,true) : lineClear(o)),
    )
  targets.sort((a, b) => Number(linkAllowed(b)) - Number(linkAllowed(a)) || dist(host, a) - dist(host, b))
  if (!targets.length) return tip('No signal. Move closer to a target with a clear line of sight.')
  keys.clear()
  tipTime = 0
  $('message').textContent = ''
  guide.discover('scan',false)
  scan = { targets, index: 0, progress: 0, buttons: [] }
  $('hud').className = 'scanning'
  targets.forEach((bot, i) => {
    let btn = document.createElement('button')
    btn.textContent =
      i + 1 + ' ' + (bot.indoor?tr(bot.name):bot.jade?bot.name:survey.medic(bot) ? 'IONA' : bot === courier ? 'ROOK' : tr(bot.role.toUpperCase())) + (bot === goal() ? ' ◆' : '')
    btn.textContent += '  L' + targetLevel(bot)
    const allowed=linkAllowed(bot)
    if (!allowed) btn.setAttribute('data-locked', 'true')
    const description=bot.spec?.hint ?? abilities[bot.role]
    btn.setAttribute('data-tooltip',tr(allowed ? description || 'Select this target to inspect its link locks.'
      : 'Select this target to see why it cannot be linked.'))
    btn.onclick = () => selectBot(i)
    scan.buttons.push(btn)
    $('locks').append(btn)
  })
  const preferred=(inside===precinct&&precinctHeist()?jade.target():null)||fieldJobs.current()?.bot||cameras[0]||goal()
  selectBot(targets.includes(preferred) ? targets.indexOf(preferred) : 0)
}
function quickHack(){
  if(scan.started)return
  const bot=scan.targets[scan.index]
  if(!linkAllowed(bot) || energy<30)return
  energy-=30
  cancelScan()
  if(bot.network){
    if(bot.indoor)return roomSystems.bypass(bot)
    factions.jam(bot,time,true)
  }else if(bot.turret){
    bot.linkOffline=time+8
    fx.spray(bot,2.4,0x88cede,14)
    tip('Turret relay overloaded • 8 seconds')
  }else if(bot.machine || bot.cargo || bot.spec){
    Object.assign(lure,{x:bot.x,z:bot.z,until:time+5})
    lure.g.position.set(bot.x,level(bot),bot.z)
    tip('False signal • Patrols investigate for 5s')
  }else{
    bot.dazed=time+3.5
    fights.cancel(bot)
    if(bot===patrols[1])warning.visible=false
    tip('Signal jammed • '+bot.role+' • 3.5s')
  }
  fx.burst(bot,level(bot)+1,0x88cede)
  tone(280)
}
function selectBot(i) {
  if (scan.started) return
  scan.index = (i + scan.targets.length) % scan.targets.length
  scan.progress = 0
  tone(410 + scan.index * 42)
  const bot = scan.targets[scan.index]
  scan.buttons.forEach((button, j) => (button.className = j === scan.index ? 'selected' : ''))
  inspector.select(bot)
  const officer = bot.role === 'Officer'
  scan.count = survey.medic(bot) ? 5 : officer ? 4 : bot.role === 'Engineer' || bot.role === 'Weaver' || bot.turret ? 3 : 2
  if(bot.locks)scan.count=bot.locks
  scan.completed = 0
  scan.limit = survey.medic(bot) ? 9 : officer ? 8 : 7
  resetWindow()
  const allowed = linkAllowed(bot)
  const risk = bot.network ? 'LOCAL SECURITY • REMOTE BYPASS' : bot.indoor ? 'LOCAL LINK • WATCH FOR WITNESSES' : bot.jade ? 'NEURAL-SIPHON • '+(allowed?'CLEAR':'RESTRICTED') : officer ? '3 STARS • ' + (talon.echo ? 40 : 25) + 's BADGE' : reportedLink(bot).label
  const label = bot.indoor ? tr(bot.name) : bot.jade ? bot.name.toUpperCase() : survey.medic(bot) ? 'IONA • RESCUE MEDIC' : bot.rail ? bot.rail.name : bot === courier ? 'ROOK • COURIER' : bot.cop ? 'PATROL OFFICER' : bot.role.toUpperCase()
  $('scanner').className = allowed ? '' : 'restricted'
  $('scanner').innerHTML = trHTML(
    '<h2>' +
      label +
      '　L' +
      targetLevel(bot) +
      '  /  ' +
      Math.round(dist(host, bot)) +
      ' M</h2>' +
      '<strong>Link level ' +
      linkLevel(data) +
      '</strong> • ' +
      (bot.network ? (bot.indoor?'Bypasses this device without moving your body':'Loops the camera without moving your body') :
        (survey.medic(bot) && surveying() ? 'Find both survivors • G Revive' : (bot.spec?.hint ?? abilities[bot.role])+' • G '+(bot.spec?.skill ?? skills[bot.role]))) +
      (!bot.rail&&!bot.network?'<br><small>'+drivingNote(bot)+'</small>':'')+
      (allowed
        ? '<h4>' +
          risk +
          ' • ' +
          scan.count +
          ' LOCKS</h4><div></div><small>← → SELECT　 SPACE LINK　 V ' + (bot.turret?'OVERLOAD':bot.machine || bot.cargo || bot.spec?'DECOY':'JAM') + ' 30ϟ　 ESC CANCEL</small>'
        : '<h4>LOCKED • ' +
          (railDriverBlocked(bot)?'Train controls require a compatible chassis':bot.jade?'Story firewall':requirement(data, targetLevel(bot))) +
          '</h4><small>' +
          (railDriverBlocked(bot) ? '' : has('Fast reboot') ? 'Earn REP from jobs.' : 'Earn REP from jobs or learn Fast reboot.') +
          '　← → SELECT　 ESC CANCEL</small>'),
  )
}
function resetWindow() {
  scan.half = (scan.count >= 4 ? 0.082 : 0.118) * (has('Fine tuning') ? 1.25 : 1)
  scan.center = (scan.completed % 2 ? 0.24 : 0.68) + Math.random() * 0.1
  scan.progress = scan.completed % 2 ? 1 : 0
  scan.phase = 0
  const css = $('scanner').style
  css.setProperty('--start', (scan.center - scan.half) * 100 + '%')
  css.setProperty('--end', (scan.center + scan.half) * 100 + '%')
}
function officerAvailable(o) {
  return o.role==='Officer' && o.g && o!==host && !o.inDoor && !o.indoor &&
    storyPresent(o) && (!o.cop || o.active || o.returning) &&
    !o.fall && !o.defeated && !o.linkRecovery && !(o.dazed>time)
}
function policeSight(o,p,range,relativeHeight=0,heading=null) {
  const d=dist(o,p)
  return d<range && Math.abs(level(o)-level(p)-relativeHeight)<2.5 &&
    (heading===null || -(p.x-o.x)*Math.sin(heading)-(p.z-o.z)*Math.cos(heading)>d*.26) &&
    lineOpen(o,p,.15)
}
function patrolCanSee(c,p,range,relativeHeight=0,facing=false) {
  return c!==ride && c.type==='Patrol' && !c.taken && !c.officer &&
    !c.burning && c.damage<.88 && !(c.jammed>time) && c.step && c.rigid.isActive() &&
    policeSight(c,p,range,relativeHeight,facing?c.angle:null)
}
function witnessed(p, facing = false) {
  if (outageAt(p)) return false
  const range = has('Blind spot') ? 4 : facing ? 14 : 9
  return bots.some(o=>o!==p && officerAvailable(o) && policeSight(o,p,range,0,facing?o.g.rotation.y:null)) ||
    cars.some(c=>patrolCanSee(c,p,range,0,facing))
}
function reportedLink(bot) {
  if (survey.medic(bot)) return { label: 'CONSENT • CLEAR', heat: 0 }
  if (bot === courier && data.chapter >= 1 && data.chapter <= 2) return { label: 'CONSENT • CLEAR', heat: 0 }
  if (bot.machine) return { label: 'SERVICE LINK • CLEAR', heat: 0 }
  if (data.ledger === 'safe') return { label: 'PROTECTED • CLEAR', heat: 0 }
  if (!witnessed(bot,true)) return { label: 'UNSEEN • CLEAR', heat: 0 }
  return { label: 'WATCHED • 1 STAR', heat: 15 }
}
function failLink() {
  const target=scan.targets[scan.index]
  cancelScan()
  tone(100)
  flash('#ff174f')
  if(target.network)return target.indoor?roomSystems.alarm():factions.traceFailed(target)
  tip(heat ? 'Link failed • Lose your tail' : 'Link failed • Recharge and retry')
}
function strikeLock() {
  const bot = scan.targets[scan.index]
  if (!linkAllowed(bot)) return tone(120)
  if (!scan.started) {
    scan.started = true
    energy -= 30
    if(bot.indoor){
      // A room’s own security decides whether to report a link attempt.
      if(!bot.network && roomSystems.targets().some(o=>o!==bot && o!==host && o.role==='Officer' && !o.defeated &&
        !(o.dazed>time) && dist(o,bot)<6 && roomSystems.line(o,bot) &&
        -(bot.x-o.x)*Math.sin(o.g.rotation.y)-(bot.z-o.z)*Math.cos(o.g.rotation.y)>dist(o,bot)*.4))
        roomSystems.alarm()
    }else if(jade){
      fx.burst(bot,level(bot)+1.8,0x55ffde)
      const report=reportedLink(bot)
      if(report.heat){
        crime(report.heat,undefined,15)
        possessionAlarmUntil=time+5
        music.contact('short',.75)
      }
    }
    else if (bot.role === 'Officer') crime(45)
    else if (!bot.network) {
      const report = reportedLink(bot)
      if (report.heat) crime(report.heat,undefined,15)
    }
    $('message').textContent = ''
  }
  if (Math.abs(scan.progress - scan.center) > scan.half) return failLink()
  if (++scan.completed === scan.count) {
    if (!bot.network) return transfer(bot)
    cancelScan()
    return bot.indoor?roomSystems.bypass(bot,true):factions.jam(bot,time)
  }
  tone(560 + scan.completed * 120)
  resetWindow()
}
let possessionAlarmUntil=0
function scanFrame(dt) {
  const bot = scan.targets[scan.index]
  if (scan.started) {
    scan.limit -= dt
    if (scan.limit <= 0) return failLink()
    $('scanner').querySelector('h4').textContent = tr(
      'TRACE ACTIVE  /  ' + scan.completed + ' OF ' + scan.count + '  /  ' + scan.limit.toFixed(1) + 's',
    )
  }
  scan.phase += dt * (scan.count >= 4 ? 1.38 : 1.04) * (1 + scan.completed * 0.105)
  scan.progress = lockPosition(scan.phase, scan.completed)
  $('scanner').style.setProperty('--sync', scan.progress * 100 + '%')
  let positions = []
  scan.targets.forEach((o, i) => {
    let v = new T.Vector3(o.x, 2.95 + level(o), o.z).project(camera)
    let x = clamp(((1 + v.x) * innerWidth) / 2, 84, innerWidth - 84),
      y = clamp(((1 - v.y) * innerHeight) / 2, 40, innerHeight * 0.71)
    const overlaps = () => positions.some(([a, b]) => Math.abs(x - a) < 160 && Math.abs(y - b) < 30)
    const top = y
    while (overlaps() && y > 70) y -= 31
    if (overlaps()) {
      y = top
      while (overlaps() && y + 31 < innerHeight * 0.71) y += 31
    }
    positions.push([x, y])
    scan.buttons[i].style.left = x + 'px'
    scan.buttons[i].style.top = y + 'px'
  })
  const socket = (o) => new T.Vector3(o.x, linkSocketHeight(o), o.z)
  const a = socket(host),
    b = socket(bot)
  beam.visible = true
  beam.geometry.setFromPoints([a, b])
  beam.frustumCulled = false
  beam.material.color.set(linkAllowed(bot)?(jade?0x4bfce3:0xffff55):0xff748c)
  beam.material.opacity = 0.55 + scan.progress * 0.45
}
function meetRook() {
  advance(100)
  radio.play(
    null,
    ['ROOK', 'Drone behind us! Dodge the red circles. Take my eyes to Circuit.'],
    ['VALE', 'Circuit. How long have you carried this?'],
    ['ROOK', 'Since the funeral. She made me promise you’d ask first.'],
  )
}
let switchUntil=0
const releasedBodies=new Map()
function transfer(bot) {
  if (!Number.isFinite(targetLevel(bot))) return tip('No controls • Hold U to tow cargo')
  if (railDriverBlocked(bot)) return tip(drivingRestriction())
  if (!linkAllowed(bot)) return tip(requirement(data,targetLevel(bot)))
  takeControls(bot)
}
function takeControls(bot,consoleAccess=false) {
  if(bot.rail){
    const restricted=drivingRestriction()
    if(restricted)return tip(restricted)
  }
  slide=null
  if(roofWorkers.some(worker=>worker.actor===bot))bot.roofShiftEnded=true
  const previousHull=shellHealth
  shellHealth = bot.indoor ? Math.max(1,Math.min(65,bot.hull||65)) : 65
  warning.visible = warden.warning.visible = false
  cancelScan()
  fx.burst(bot, level(bot) + 1, 0x33ffff)
  scatter(host, bot, 0x33ffff)
  const dx=host.x-bot.x, dz=host.z-bot.z
  const previous=host
  const scale=Math.min(1,3.8/Math.max(1,Math.hypot(dx,dz)))
  linkCamera={x:dx*scale,z:dz*scale,turn:Math.sign(dx||1)*.12,age:0}
  switchUntil=time+.85
  boosted = null
  streamCrowd(bot, bot, job?.rider)
  if(bot.bridgeHeight){
    bot.deck=deckSurfaces(bot.x,bot.z).find(deck=>Math.abs(deck.height-bot.bridgeHeight)<.1)?.route
    bot.bridgeHeight=0
  }
  if (bot.gang) fights.recruit(bot)
  if (bot.cop && bot.car) {
    bot.car.officer=null
    bot.car=null
  }
  fights.cancel(bot)
  if(bot.rail){
    const train=takeTrain(bot.rail,time)
    host={...bot,x:train.x,z:bot.rail.z,altitude:bot.rail.height}
    if(!pin?.field)pin=null
  }else host=bot
  endBodyReaction(bot,true)
  if(bot.indoor){
    bot.dazed=0
    bot.g.rotation.z=0
  }
  if(previous!==host){
    if(inside && roomSystems.state()){
      if(previous!==hero){
        if(previous.indoor)previous.hull=previousHull
        leaveBorrowedBody(previous,!consoleAccess)
      }
    }else leaveBorrowedBody(previous,!consoleAccess)
  }
  if (bot.roof) linkLift(bot,hero)
  if (!consoleAccess && has('Echo')) energy = Math.min(100, energy + 15)
  host.reportUsed = false
  disguised = bot.role === 'Officer'
  badgeUntil = time + (talon.echo ? 40 : 25)
  flash('#00ffff')
  fx.shockwave(host,level(host),2.6,0x68fff0,.38)
  fx.spray(host,level(host)+1.1,0x9ffff6,16)
  tone(940)
  if (data.chapter === 1 && bot === courier) meetRook()
  if (survey.medic(bot)) {
    if (data.surveyActive) survey.linked(bot)
    return tip('Iona linked')
  }
  tip(bot.role + ' linked • ' + (bot.spec?.hint ?? abilities[bot.role]))
  if(jade){
    if(jade.heavy())shellHealth=140
    jade.linked(bot)
  }
}
let boarding = null
const hatch = new T.Group()
const door = new T.Mesh(new T.BoxGeometry(0.12, 1.05, 1.86), new T.MeshBasicMaterial({ color: 0x233555 }))
door.position.z = 0.93
hatch.add(door)
const trim = new T.Mesh(new T.BoxGeometry(0.14, 0.08, 1.8), new T.MeshBasicMaterial({ color: 0x5cffff }))
trim.position.set(0, 0.35, 0.93)
hatch.add(trim)
function board(car, leaving) {
  const side = (host.x - car.x) * Math.cos(car.angle) - (host.z - car.z) * Math.sin(car.angle) < 0 ? -1 : 1
  boarding = { car, leaving, side, door: hatch, t: 0, x: host.x, z: host.z }
  if (!car.bike&&!car.boat) car.g.add(hatch)
  hatch.position.set(1.16 * side, 1.29, -1.05)
}
function animateDoor(actor, b, dt) {
  const hatch = b.door
  const { car, side, leaving } = b
  const heavy=car.tool||car.canFly||car.type==='Hauler'
  const volume=nearVolume(car,19)*(inside ? .2 : .8)
  const pan=stereoPan(car)
  if(!b.t && dt>0)music.contact(car.bike||car.boat?'bike-mount':heavy?'cab-open':'car-open',volume,pan)
  b.t += dt
  const t = Math.min(1, b.t / 0.64)
  const u = leaving ? 1 - t : t
  const reach = T.MathUtils.smoothstep(u, 0, 0.57),
    sit = T.MathUtils.smoothstep(u, 0.45, 1)
  const arm = side * (1.9 - 1.6 * sit)
  const x = T.MathUtils.lerp(b.x, car.x + arm * Math.cos(car.angle), reach)
  const z = T.MathUtils.lerp(b.z, car.z - arm * Math.sin(car.angle), reach)
  actor.g.position.set(x, level(car) + 0.48 * Math.sin(sit * Math.PI), z)
  actor.g.rotation.y = Math.atan2(x - car.x, z - car.z)
  actor.g.rotation.z = side * 0.51 * sit
  stride(actor, reach < 0.94 ? 5 : 0, dt)
  actor.g.children[2].rotation.x = 1.6 * Math.sin(u * Math.PI)
  actor.g.children[1].rotation.x = sit * 1.25
  hatch.rotation.y = side * 1.3 * Math.sin(Math.PI * T.MathUtils.smoothstep(u, 0.18, 1))
  if (t === 1) {
    if(!car.bike&&!car.boat)music.contact(heavy?'cab-close':'car-close',volume,pan)
    car.g.remove(hatch)
    actor.g.rotation.z = 0
    actor.g.position.set(actor.x, level(actor), actor.z)
    return true
  }
}
function boardFrame(dt) {
  if (boarding?.leaving && (held('KeyD','ArrowRight') !== held('KeyA','ArrowLeft') ||
      held('KeyS','ArrowDown') !== held('KeyW','ArrowUp'))) dt = 1
  if (boarding && animateDoor(host, boarding, dt)) boarding = null
}
function drive() {
  if (host.upper && !host.upper.h && !host.upper.carrier) return tip('Return to street level first')
  if (boarding || job?.launch || derby?.launch) return
  if (job?.wire) return tip('Finish the relay on foot')
  if (inside || jump || host.fall) return
  if(ride?.immersion)return tip('Flooding • Reverse to shore')
  if (ride?.dropping) return tip('Wait for landing')
  if (ride?.hop) return tip('Wait for landing')
  if (ride?.flying || ride?.altitude) return tip('Press V to land before exiting')
  if (ride) {
    let exited = false
    for (let a = 0; a < 8; a++) {
      let x = ride.x + Math.cos((a * Math.PI) / 4) * 2.5,
        z = ride.z + Math.sin((a * Math.PI) / 4) * 2.5
      const r = ride.platform
      const supported = r
        ? (vertical.onRoof(r,x,z) && ride.supportY===r.h) || (onPad(r,x,z) && ride.supportY===r.cab.position.y)
        : ride.deck!==undefined ? deckSurfaces(x,z,.48).some(surface=>surface.route===ride.deck)
          : free(x,z) || (ride.boat&&submerged(x,z)&&clear(x,z,.48,true))
      if (supported && !footContact(streetWorld,localWalkers(ride,5),host,x,z,level(ride))) {
        exited = true
        place(host, x, z)
        host.deck = ride.deck
        if (r) {
          host.upper = r
          host.altitude = ride.supportY
        }
        host.g.position.set(host.x, level(host), host.z)
        break
      }
    }
    if (!exited) return tip('No space to exit here')
    if (job?.rider) {
      job = null
      tip('Fare cancelled • Left the cab')
    }
    ride.boosting=false
    // Park at walking speed. A moving car keeps its momentum if Vale jumps out.
    if (ride.rigid.getLinearVelocity().length()<1.5) {
      ride.rigid.setLinearVelocity({x:0,y:0})
      ride.rigid.setAngularVelocity(0)
    }
    board(ride, true)
    ride.speed = 0
    ride = null
    return
  }
  const profile=drivingProfile(host)
  if(profile==='vex'||profile==='device')return tip(drivingRestriction())
  if(host.upper?.carrier?.cargo)return tip('Space to jump off the load')
  let c = host.upper?.carrier || nearest(
    cars,
    host,
    (o) => Math.abs(level(o) - level(host)) < 1.6 && (host.upper || host.deck !== undefined || lineOpen(host, o, .1, !!o.boat)),
  )
  if (!c || dist(host, c) > 5) return tip('Move within 5 m of a vehicle')
  const restricted=drivingRestriction(c)
  if(restricted)return tip(restricted)
  if (c.jadeLocked) return tip('Hotwire this van with E')
  if (c.derbyEntry) return tip('Derby crew vehicle • Bring your own car')
  if (c.burning) return tip('Suppress fire')
  if (c.exploded && c.damage>=.9) return tip('Wrecked vehicle • Repair it before boarding')
  const stolen = !c.taken && !pool.owns(c)
  const reported = stolen && !(disguised && c.type==='Patrol') && (
    (c.type==='Patrol' && c.step && !c.visit?.person && !c.officer) || witnessed(c,true)
  )
  vertical.reset(host)
  if(c.step&&!c.visit?.person){
    motorists.evacuate(c,host)
    const driver=c.visit?.person
    if(driver){
      startFall(driver,(driver.x-c.x)*2,(driver.z-c.z)*2,1.1)
      fx.burst(driver,1,0xffaa44)
    }
  }
  motorists.release(c)
  board(c, false)
  ride = c
  if (c.tool) tip(c.help)
  ride.step = 0
  if (c === search?.car && !disguised) crime(15)
  else if (reported) crime(c.type==='Patrol'?30:15,undefined,15)
  ride.taken = true
}
const caches = [...zones, ...fieldStops].map(({ x, z }) => {
  const g = new T.Mesh(
    new T.BoxGeometry(0.78, 0.78, 0.78),
    new T.MeshBasicMaterial({ color: 0x42ffb2, wireframe: true }),
  )
  scene.add(g)
  let cx = x + bend(z) + 7,
    cz = z - 13
  if (!clear(cx, cz)) {
    const start = cz
    for (let d = 1; d < limit; d++) {
      if (clear(cx, start - d)) {
        cz = start - d
        break
      }
      if (clear(cx, start + d)) {
        cz = start + d
        break
      }
    }
  }
  place({ g }, cx, cz)
  return { x: cx, z: cz, g }
})
function visit(site) {
  const i = villages.indexOf(site)
  const names = ['Nix', 'Grout', 'Petal', 'Shortwave']
  const lines = [
    'We used to thaw frozen motors here. Now we thaw memories. Yours starts with a girl counting backwards.',
    'The kiln pressed the serial plate you found. Two copies, one number. Funny thing to put on a birth certificate.',
    'Your sister shipped herself through here. I still have the receipt. Weight at pickup, zero. Weight on delivery, half a city.',
    'I heard her on every band. She was calling the bots by name. Do you know how long it takes to say sixty thousand names?',
  ]
  const opts = []
  if (!data.visits.includes(i))
    opts.push([
      'Record testimony • +1 REP',
      () => {
        data.visits.push(i)
        data.rep++
        if (data.visits.length === 4) {
          data.parts.includes('battery') ? earn(550) : data.parts.push('battery')
          applyParts()
          tip('Four witnesses • Dual capacitor earned or ₡550 if owned')
        } else tip('Testimony logged • ' + data.visits.length + ' / 4')
        save()
      },
    ])
  opts.push([
    ['Thaw hull', 'Restore link', 'Collect spare cell', 'Request a lead'][i],
    () => {
      if (i === 0) health = 100
      if (i === 1) energy = 100
      if (i === 2) {
        data.cell = true
        save()
      }
      if (i === 3) pin = villages.find((_, n) => !data.visits.includes(n)) || den
      tone(560)
      tip(['Hull restored', 'Link charged', 'Press H for field repair', 'Route marked'][i])
    },
  ])
  menu(names[i] + '  /  ' + site.name, lines[i], opts, 'talk', site.speaker)
}
for (const [i, address] of addresses.entries()) {
  const resident = robot(address.x, address.z, 'Resident', false, true)
  resident.step = i % 2 ? 1.03 : -0.93
  resident.axis = i % 3 ? 'x' : 'z'
}
let nextStreetVoice=0
const life = cityLife({
  save,
  tip,
  tone,
  menu,
  crime,
  earn,
  data,
  energy: () => energy,
  spend: (n) => (energy = clamp(energy - n, 0, 100)),
  scatter,
  present:storyPresent,
  voice(o,line){
    if(time<nextStreetVoice||panel.open||film||!$('comms').hidden)return
    nextStreetVoice=time+2.6
    music.speak(o.name||o.role+' '+o.serial,tr(line),'ambient')
  },
})
const trips=residentTrips(life,vertical)
const devices = cityDevices(roofs, life.sites)
const railLinks = platforms.map((station) => ({
  role: 'Skyrail train',
  station,
  rail: station.line,
  machine: true,
  x: station.x,
  z: station.z,
  get g() {
    return station.line.train
  },
  spec: { hint: 'Drive along the track • Space to brake', skill: 'Open doors' },
}))
const bridgeControls = [91, 113].map((z) => ({
  x: freightX(z) + 4.8,
  z,
  role: 'Bascule bridge',
  name: 'Freight Bridge',
  bridge: true,
  machine: true,
  get g() {
    return crossings.get(160).mesh
  },
  spec: { hint: 'Lift the span for canal traffic', skill: 'Request bridge cycle' },
}))
devices.push(...bridgeControls)
function bridgeTick(dt) {
  drawbridge.tick(dt, () => {
    const occupied = (o, pad) => onFreight(o.x, o.z, pad) && !(o.altitude > 3)
    return (
      occupied(host, 0.7) ||
      cars.some((c) => occupied(c, 2.6)) ||
      bots.some((o) => o.g && !o.inDoor && (!o.cop || o.active) && occupied(o, 0.6)) ||
      props.some((o) => occupied(o, 0.8))
    )
  })
}
function releaseCab() {
  if (host.rail) releaseTrain(host.rail, time)
}
const tether = cargoTether(tip)
const clinics = streetClinics(data, life, {
  menu, tip, save, tone,
  track: s => { pin = {x:s.x,z:s.z,name:s.name+' • Street clinic'} },
  heal: n => { health = Math.min(100, health+n) },
})
const motorists = driverLife({life,music,hatch,animateDoor})
const emergencies = emergencyService({
  life, data, tip, earn, tone, alarm, damage:damageHull, explode, evacuate:motorists.evacuate,
  energy:()=>energy, spend:n=>energy-=n,
})
const encounters = streetEvents({
  life, menu, tip, beat: games.refrain,crime,
  track:o=>{pin=o},
  fight:win=>fights.start(host,time,win),
  loud:o=>{alarm(o,18);fx.fireball(o,.6);motion.kick(.35)},
  energy: () => energy,
  spend: n => energy = clamp(energy - n,0,100),
  heal: () => health = Math.min(100,health + 40),
  reward: amount => {
    data.rep++
    earn(amount)
    tip('Paid +₡' + amount + ' • +1 REP')
  },
  release: event => { if(pin === event) pin = null },
})
function freeRoaming(){
  return !surveying() && !hunter.active() && !inside && !job && !heat && !tracing() && !following() && !radioQuest.performing() &&
    !boarding && !ride?.flying && !host.machine && !sprint && level(player())<1
}
const fx = effects(scene)
const hunter = bountyHunter(scene, fx, {
  warning: () => tone(850),
  impact(hit,point) {
    alarm({ ...point, altitude:point.y }, 13)
    music.contact('crash', hit ? 1 : .55)
    motion.kick(hit ? .7 : .23)
    if (hit) damageHull(12, 'Bounty drone')
  },
  escaped(chapter) {
    radio.play(null, chapter === 2
      ? ['ROOK', 'I fed it its own address. You can slow down now.']
      : ['PIP', 'Drone down. The bounty was paid from your account, Vale. Your old body is still spending.'])
  },
})
const survey = blindSpots(data, machines.trio[1], {
  menu, save, earn, tone, tip, fx, radio, insert,
  track(active) {
    pin = null
    data.trace = data.followLedger = false
    data.surveyActive = active
    save()
    if (active && survey.medic(host)) survey.linked(host)
    if (active && job) tip('Finish the active job or cancel it on the map.')
  },
})
function surveyOption() {
  return ['Blind Spots  /  ' + survey.title(), survey.brief, ['scope',
    survey.done() ? 'Both survivors are home.' : 'Climb walls, scan the streets and take control of Iona']]
}
const payroll = foundryCase(data,{
  menu,insert,save,earn,tip,airService,bypass:games.bypass,
  garage:den, grid:life.sites[0],
  metro:nearest(places,hero,o=>o.name==='Metro'),
  track(point){pin=point},
  fight(won) {
    if (heat || fights.gang.length || street.active() || match) return tip('Finish the fight and lose the patrol first')
    fights.start(host,time,won)
  },
})
const tires = tireFeedback(fx, music)
const blockLife=neighborhood(data,{
  menu,tip,pay,save,earn,panel,radio,den,circuit,precinct,crime,insert,
  buyTaxi:()=>pool.offer(raceTaxi,blockLife.open),
  arcade:nearest(places,den,o=>o.name==='Arcade'),
  club:nearest(places,den,o=>o.name==='Karaoke'),
  clinic:nearest(places,den,o=>o.name==='Clinic'),
  outages:()=>life.faults.size,
  heal(){health=energy=100},
  clean(){health=Math.min(100,health+30)},
  locker:weaponRack,
  pet(){if(loftCat)loftCat.rotation.y+=.8;music.contact('pay',.28);tip('Fuse chirps and leans into your hand')},
  furnished:refreshLoftRack,
  spar:(win)=>jade?.exposed()?tip('Link to a walking chassis to spar'):fights.start(host,time,win,true),
  sparring:()=>!!fights.gang.length,
  busy:()=>!!(job || street.active() || fights.gang.length || match || sprint || cupSession),
  state:()=>({ride,host,heat,disguised}),
  fight:win=>fights.start(host,time,win),
  track:site=>{pin=site},
  untrack:site=>{if(pin===site)pin=null},
  fleet:flightDeck,photo:startPhoto,wager:raceWager,
  wardrobe:()=>menu('Loft  /  Wardrobe','Clothes leave your armor unchanged.',data.wardrobe.map(i=>[looks[i][0],()=>{
    data.look=i
    dressVale(hero,i,data.block.lens)
    save()
    tip('Wearing '+looks[i][0])
  }]),'phone')
})
const phone = line(data, {
  neighborhood:blockLife.open,cityNet:blockLife.cityNet,
  leads:()=>districtLeads(),
  menu,
  save,
  tone,
  tip,
  earn,
  crime,
  story,
  precinct,
  circuit,
  witness,
  life,
  briefing,
  timetable,
  contract,
  tree,
  has,
  context: () => ({ p: origin(), job }),
  order: (site) => life.hire(site, host, job?.rider),
  track: (target) => {
    if(!job&&!target)relayMission.track(null)
    if (!target && data.surveyActive) {
      data.surveyActive = false
      save()
    }
    pin = target
    if (job && !target) tip(job.target.name)
    else tip(target?.name || story[data.chapter]?.[2] || 'Free roam')
  },
})
const street = streets(data, { earn, tip, tone })
let match = null
const hockey = rink(tone)
let quickHockey, titleHockey
function league(quick = false) {
  const options = clubs.map(([name], i) => [
    (data.cups.includes(i) ? '★ ' : '☆ ') + name + '  /  ' + (i + 1),
    () => {
      if (quick)
        return challenge(
          markets.find((o) => o.club === i),
          true,
        )
      pin = nearest(markets, origin(), (o) => o.club === i)
      tip('Find the rooftop mascot • E at the south counter')
    },
    [
      'cup',
      quick
        ? data.cups.includes(i)
          ? 'Exhibition match'
          : 'First win • ₡400 and 2 REP'
        : data.cups.includes(i)
          ? 'Rematch • Set a waypoint'
          : 'First win • ₡400 and 2 REP • Set a waypoint',
    ],
  ])
  menu(
    'Puck League  /  ' + data.cups.length + ' of 4',
    quick
      ? '1v1 or 2v2 • Four clubs'
      : 'Find a neon rink at any night market. Play on foot between jobs. Win against all four clubs to add two seconds to Roller turbo and Kite flight boosts. Select a club to mark its closest branch.',
    options,
    'sport',
  )
}
function challenge(site, quick = false) {
  guide.discover('puck')
  menu(
    'Puck League  /  ' + site.name,
    'Guard the cyan goal on the left. Knock the puck into the red goal three times. Collect gold for smash shots or green for speed and faster dashes.<br><br>WASD move　•　Space dash　•　Esc leave<br><br>' +
      (data.cups.includes(site.club) ? 'Club defeated • Exhibition match' : 'First win • ₡400 and 2 REP'),
    [
      ...['Drop puck','2v2 • AI keepers'].map((name,i)=>[name,()=>{
        quickHockey=quick
        titleHockey=boot
        if (boot) begin(true)
        match=site
        hockey.start(site,host,i===1)
        $('hud').hidden=true
        $('league').hidden=false
        transitionScene(true)
      }]),
    ],
    'sport',
  )
}
function endMatch(win) {
  const site = match
  match = null
  transitionScene(false)
  keys.clear()
  $('league').hidden = true
  $('hud').hidden = titleHockey
  if (titleHockey) {
    boot = true
    $('cover').hidden = false
  } else draw()
  if (win === undefined) return quickHockey ? miniGames() : undefined
  const prize = win && !data.cups.includes(site.club)
  if (prize) {
    data.cups.push(site.club)
    data.rep += 2
    earn(400)
  }
  menu(
    site.name + (win ? ' defeated' : ' wins'),
    (prize
      ? '₡400 and 2 REP earned. ' +
        (data.cups.length === 4 ? 'Championship complete • Turbo and Rise now last six seconds.' : '')
      : win
        ? 'Exhibition won.'
        : 'Try a diagonal dash as the puck reaches you.') +
      '<br><br>League  ' +
      data.cups.length +
      ' / 4',
    [
      ['Rematch', () => challenge(site, quickHockey)],
      quickHockey ? ['Puck League', () => league(true)] : ['Find a club', league],
      ...(quickHockey ? [['Play Mini Games', miniGames]] : []),
    ],
    'sport',
  )
}
function matchFrame(dt) {
  const result = hockey.frame(
    dt,
    {
      x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      z: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
      burst: keys.has('Space'),
    },
    pixels,
  )
  $('score').textContent = tr(hockey.label())
  if (result !== undefined) endMatch(result)
}
function parcelLocker(p, run) {
  const address = nearest(addresses, p)
  if (address && !job && dist(address, p) < 2.65) {
    if(run)contract('Delivery')
    return 'Collect parcel • ₡400'
  }
  return ''
}
function recoverCache(p, run) {
  const i = caches.findIndex((o, i) => !data.found.includes(i) && dist(o, p) < 3)
  if (i >= 0) {
    if (run) {
      data.found.push(i)
      earn(220)
    }
    return 'Recover hidden cache'
  }
  return ''
}
function useEquipment(o) {
  const { role, spec } = o
  if (role === 'Parcel trike' && host !== o) return contract('Delivery')
  if (o.readyAt > time) return tip('Recharging • ' + Math.ceil(o.readyAt - time) + 's')
  const cost = role === 'Solar tree' ? 0 : has('Capacitor') ? 6 : 12
  if (energy < cost) return tip('Need ' + cost + ' energy')
  switch (role) {
    case 'Noodle cart':
      if (health >= 100) return tip('Hull already full')
      health = Math.min(100, health + 30)
      break
    case 'Solar tree':
      if (energy >= 100) return tip('Link already full')
      energy = Math.min(100, energy + 35)
      break
    case 'Bloom cart': {
      const crowd = bots.filter(b => b.fear > time && Math.abs(level(b)-level(o))<2 && dist(b, o) < 12 && lineOpen(o, b, .1))
      if (!crowd.length) return tip('Nobody nearby is panicking')
      for (const b of crowd) b.fear = b.flinchUntil = time
      break
    }
    case 'Jukebox':
      lure.x = o.x
      lure.z = o.z
      lure.until = time + 5
      lure.g.position.copy(o.g.position)
      music.play([1, 2, 3, 2, 1])
      break
    case 'Road beacon':
      slowTrafficNear(o)
      break
    case 'Jet fan':
    case 'Recycler': {
      const pull = role === 'Recycler'
      const nearby = props.filter(b => b !== o && b.rigid.isActive() && Math.abs(level(b)-level(o))<1 && dist(b, o) < 8 && ((o.platform && b.platform===o.platform) || lineOpen(o, b, .2)))
      const launch=!pull&&host.upper?.carrier===o
      if(launch){
        leap()
        lift=21
        fx.spray(o,level(o)+1,0x65efcf,14)
      }
      if (!nearby.length&&!launch) return tip('No loose cargo within 8 m')
      for (const b of nearby) {
        const d = Math.max(.1, dist(b, o))
        const speed = pull ? -Math.max(0, d - 1.15) * 2.1 : 14 - d
        pushCargo(b,(b.x-o.x)*speed/d,(b.z-o.z)*speed/d,o,pull?.1:.46)
        fx.spray(b, level(b)+.55, spec.color, 6)
      }
      break
    }
    case 'Parcel trike':
      o.boost = time + 4
      music.boost()
      break
  }
  energy -= cost
  o.readyAt = time + (role === 'Solar tree' ? 30 : 8)
  fx.burst(o, level(o)+.4, spec.color)
  tone(720)
  tip(role + ' • ' + spec.skill)
}
function equipmentAction(p, run) {
  const load=p.upper?.carrier
  if(load?.cargo){
    if(load.spec){
      if(run)useEquipment(load)
      return load.role==='Jet fan'?'Launch from fan':load.role+' • '+load.spec.skill
    }
    if(run){
      leap()
      pushCargo(load,Math.sin(p.g.rotation.y)*4,Math.cos(p.g.rotation.y)*4,p,.06)
    }
    return 'Kick off '+load.role
  }
  if (level(p) && !p.upper?.h) return ''
  const item = nearest(props, p, o => o.spec && o.rigid.isActive() && dist(o, p) < 2.35 &&
    Math.abs(level(o)-level(p))<1 && ((o.platform && o.platform===p.upper) || lineOpen(p, o, .15)))
  if (!item) return ''
  if (run) useEquipment(item)
  if (item.role === 'Parcel trike') return 'Parcel trike • Collect parcel'
  const label = item.spec.skill
  return item.role + ' • ' + (item.readyAt > time ? Math.ceil(item.readyAt - time) + 's' : label)
}
function action(run = false) {
  if(film?.action || doorScene || doorWipe)return ''
  if(!inside && precinctHeist() && !host.machine && !ride && dist(host,precinct)<2.5){
    if(run)playDoor(precinct,true)
    return 'Enter Precinct 4'
  }
  if(jade&&!boarding&&!jump&&!host.fall){
    const prompt=jade.act(false)
    if(prompt){
      if(run)jade.act(true)
      return prompt
    }
  }
  if(host.carrying)return ''
  if(!boarding&&!jump&&!host.fall){
    const investigation=sideStories?.interact(run)
    if(investigation)return investigation
  }
  const derbyPrompt=derbyAction(run)
  if(derbyPrompt)return derbyPrompt
  const fieldAction=fieldJobs.action(run)
  if(fieldAction)return fieldAction
  const factionAction=factions.action(run,factionState())
  if(factionAction)return factionAction
  if (host.spec && host.role!=='Parcel trike') {
    if (run) skill()
    return skillLabel()
  }
  if (boarding || host.air || jump || host.fall) return ''
  if (inside) {
    const plan = room.userData.plan
    const securityAction=roomVault(run)||auditRecorder(run)
    if(securityAction)return securityAction
    const nearby=blockLife.indoor(inside,host,(host.x-room.position.x)*plan.side,run)
    if(nearby)return nearby
    const here = localAction(plan,host,room.position.x)
    if (here === 'moving') {
      if(run) {
        plan.trip.from = plan.height - plan.trip.from
        plan.trip.progress = 1 - plan.trip.progress
      }
      return 'Reverse elevator'
    }
    if (here === 'lift') {
      const up = !host.altitude
      if (run) {
        plan.trip = {from:host.altitude,progress:0}
        music.contact('lift-start',.75)
      }
      return up ? (inside===den ? 'Lift to apartment' : 'Lift to balcony') : 'Lift to lobby'
    }
    if (here === 'roof') {
      const r = plan.roof
      if (run) crossDoor(false,()=>{
        r.entry = inside
        exit()
        place(host,r.cx+4,r.cz-4)
        if (host.role === 'Weaver') {
          host.perch = roofBelow(host.x,host.z,r.h+.01,r.h-.01)
          host.heading = yaw
        } else host.upper = r
        host.altitude = host.g.position.y = r.h
        tone(810)
      })
      return 'Open roof hatch'
    }
    if (here === 'scan') {
      if (run) {
        const cache = nearest(caches,inside,(o)=>!data.found.includes(caches.indexOf(o)))
        if (cache) {
          pin = {x:cache.x,z:cache.z,name:'Hidden crew funds'}
          tone(880)
          tip('Cache marked on city map')
        } else tip('All caches collected')
      }
      return 'Binoculars • Locate hidden cache'
    }
    if (plan.arcade && ['memory','power','song','link'].includes(here)) {
      if (run) games[here]()
      return { memory:'Memory game', power:'Power bypass', song:'The missing beat', link:'Link timing' }[here]
    }
    if (inside.brand && (here === 'station' || here === 'counter')) {
      const robbery=roomSystems.counter(run)
      if(robbery)return robbery
      const shop=inside
      if (run) trade(shop)
      return shop.name+' • '+tr(shop.brand.kind)
    }
    if (here === 'station') {
      if (run) {
        const use = [games.ramen, services, games.metro, games.power, journal, games.memory,
          games.song, () => contract('Delivery')]
        use[inside.id]()
      }
      return tr(plan.zone) + ' • ' + tr(['Ramen Rush','Counter services','Metro Switch','Power bypass',
        'Journal','Memory game','The missing beat','Delivery job'][inside.id])
    }
    if (here === 'exit') {
      const label = inside===den && zeroSlot ? 'Exit Tweak’s workshop' : 'Exit ' + inside.name
      if (run) playDoor(inside,false)
      return label
    }
    if (here !== 'counter') return ''
    if (inside === den && job?.op === 2 && job.phase === 1) {
      if (run) ops.interaction(job, true, { ride, host: den, disguised, heat })
      return 'Decide who owns the archive'
    }
    const consoleLink=trainConsole()
    if(consoleLink)return stationAction(consoleLink,run)
    if (run) services()
    return 'Use counter'
  }
  let p = player()
  if(!ride&&!job&&pin?.carry&&pin===encounters.current()&&dist(host,pin)<2.8){
    if(heat){
      if(run)tip('Lose pursuit before handing over the cargo')
      return 'Fence waiting • Lose pursuit'
    }
    const delivery=encounters.action(host,run)
    if(delivery)return delivery
  }
  if(pin?.local && !host.machine){
    const local=blockLife.street(p,run)
    if(local)return local
  }
  if (!job && landmarks.includes(pin) && !host.machine && !host.upper && !fights.gang.length && !street.active() && !match) {
    const prompt=runs.action(pin,p,ride,time,run)
    if(prompt)return prompt
  }
  if (onShift() && !fights.gang.length) {
    const prompt = payroll.action(p,ride,time,heat,run)
    if (prompt) return prompt
  }
  if(!job&&!surveying()&&!host.machine&&!level(p)&&!pin&&!fights.gang.length){
    const prompt=crown.interact(p,run,ride)
    if(prompt)return prompt
  }
  if (ride && !job?.course && !street.active() && !cupSession) {
    const prompt = vertical.action(ride,run)
    if(prompt) return prompt
  }
  if (!ride && !host.machine && !host.upper && host.deck === undefined) {
    const engineer = host.role === 'Engineer'
    const response = emergencies.help(host, engineer ? 7 : 5, run, engineer)
    if (response) return response
    const consoleLink=trainConsole()
    if(consoleLink)return stationAction(consoleLink,run)
  }
  if (!ride && !host.machine && host.deck === undefined) {
    const roof = host.upper
    if (roof?.entry && Math.hypot(host.x - roof.cx - 4, host.z - roof.cz + 4) < 1.6) {
      const entry = roof.entry
      if (run) crossDoor(true,()=>enter(entry,true))
      return 'Enter ' + entry.name
    }
    const prompt = vertical.action(host, run)
    if (prompt || host.upper) return prompt || equipmentAction(host,run)
    const site = nearest(destinations, host)
    if (dist(host, site) < 3.6) {
      if (run) explore(site)
      return (site.kind === 'cave' ? '↓ ' : '◎ ') + site.name
    }
    const clinic = clinics.action(host, run)
    if (clinic) return clinic
  }
  if (!ride && !host.cargo && !host.perch && following() && host.deck === undefined) {
    const request = phone.action(p, run, disguised)
    if (request) return request
  }
  if (!ride && !host.cargo && !host.perch && !job && !surveying() && !tracing() && host.deck === undefined) {
    const encounter = freeRoaming() && encounters.action(host,run)
    if(encounter)return encounter
    const utility = life.action(host, run)
    if (utility) return utility
  }
  if (host.machine) {
    if(host.perch){
      const roof=roofs.find(r=>Math.abs(r.h-host.altitude)<.1 && Math.abs(host.x-r.cx)<8 && Math.abs(host.z-r.cz)<8)
      if (roof?.entry && Math.hypot(host.x-roof.cx-4,host.z-roof.cz+4)<1.6) {
        if (run) crossDoor(true,()=>enter(roof.entry,true))
        return 'Enter '+roof.entry.name
      }
      if(roof && Math.hypot(host.x-roof.cx,host.z-roof.cz)<2)return vertical.action({...host,upper:roof},run)
      return ''
    }
    const prompt = surveying() ? survey.action(host, run) : tracing() ? network.interact(host, run) : ''
    if (prompt) return prompt
    if (job?.type === 'Delivery' && !host.wall && dist(p, job.target) < 6) {
      if (host.role === 'Kite' && level(host) > 5) return 'Descend to deliver'
      if (run) finishJob()
      return host.role === 'Roller' ? 'Express delivery • ₡200 bonus' : 'Deliver parcel'
    }
    if (host.role === 'Kite') {
      const mail = post.collect(host, run)
      if (mail || level(host) > 5) return mail
    }
    if (host.wall && level(host) >= 5 && heat > 0 && !(grounded.get(host.wall) > time)) {
      if (run) {
        grounded.set(host.wall, time + 60)
        heat = Math.max(0, heat - 30)
        tone(410)
        flash('#ff56ce')
        tip('Trace diverted • Heat reduced')
      }
      return 'Divert police trace'
    }
    if (host.wall) return repairs.action(host, run)
    const parcel=parcelLocker(p,run)
    if(parcel)return parcel
    if(host.role==='Weaver'){
      const door=nearest(places,host)
      if(canEnter(door,host)){
        if(run)playDoor(door,true)
        return 'Enter '+door.name
      }
    }
    return recoverCache(p, run)
  }
  if (job?.rider) return fareAction(run)
  if (host.deck !== undefined && !ride) return ''
  if (job?.op !== undefined) {
    const special = ops.interaction(job, run, { ride, host, disguised, heat })
    if (special) return special
  }
  if (job?.wire) return ''
  if (!ride && !job) {
    const prompt = radioQuest.interact(host, run, job, energy, (n) => {
      energy -= n
    })
    if (prompt) return prompt
    const site = markets.find((o) => dist(o, p) < 2.4)
    if (site) {
      if (outageAt(site) && !portablePower(site)) {
        if (run) tip('Restart the junction or tow a blue drum to the rink')
        return 'Market offline'
      }
      if (run) heat ? tip('Lose the police before playing') : challenge(site)
      return 'Puck League • ' + site.name
    }
  }
  if (!ride && !host.machine && !host.upper && host.deck === undefined) {
    const shop = nearest(stores,p,o=>canEnter(o,p,2.9))
    if (shop) {
      if (run) playDoor(shop,true)
      return (language === 'pl' ? 'Wejdź do ' : 'Enter ') + shop.name + ' • ' + tr(shop.brand.kind)
    }
  }
  if (!ride && canEnter(den,p,2.9)) {
    if (run) playDoor(den,true)
    return zeroSlot ? 'Enter Tweak’s workshop' : 'Enter Night Crew garage'
  }
  if (!ride && host !== witness && dist(p, witness) < 3) {
    if (run) rescue()
    return 'Talk to Pip'
  }
  if (job && job.op === undefined && level(p) < 1 && !job.course && !job.chase && dist(p, job.target) < 6 && !ride) {
    const prompt=job.cargo ? 'Hand over • '+job.cargo.name : 'Complete '+job.type
    if (run) finishJob()
    return prompt
  }
  if (!job && level(p)<1) {
    const start=starts.find(s=>dist(s,p)<6)
    if(start){
      if(run)registration(start)
      return 'Race • '+start.name
    }
  }
  if (ride) {
    if (ride.type === 'Taxi' && !job) {
      if (run) contract('Taxi')
      return 'Start taxi fare'
    }
    return ''
  }
  const locker = parcelLocker(p, run)
  if (locker) return locker
  const village = nearest(villages, p)
  if (dist(village, p) < 3.8) {
    if (run) visit(village)
    return 'Meet the witness at ' + village.name
  }
  const busStop = nearest(busStops, p)
  if (dist(busStop, p) < busBoardingRange && !ride && level(p) < .3) {
    if (run) {
      if (busWait(busStop)) tip(busStatus(busStop))
      else busStopMenu(busStop)
    }
    return 'Night bus • ' + busStatus(busStop)
  }
  const stop = nearest(fieldStops, p)
  if (dist(p, stop) < 3.5) {
    if (run) outpost(stop)
    return 'Use ' + stop.site + ' relay'
  }
  const door = nearest(places,p,o=>canEnter(o,p))
  if (door) {
    if (run) playDoor(door,true)
    return 'Enter ' + door.name
  }
  const cache = recoverCache(p, run)
  if (cache) return cache
  const equipmentPrompt = equipmentAction(p, run)
  if (equipmentPrompt) return equipmentPrompt
  if (!pin && !job && !host.machine && !level(p) && !fights.gang.length && !surveying() && !tracing() && !following()) {
    const s=nearest(landmarks,p)
    if(dist(s,p)<2.4){
      if(run)runs.regionMenu(s.region)
      return s.name+' • District routes'
    }
  }
  let person = nearbyBot()
  if (person && dist(person, p) < 3) {
    if (run) {
      const scripted=person===courier || person.jade || person.call || person.aid
      const disposition=scripted || person.motorist ? 'helpful' : (person.disposition ??= streetDisposition())
      if(refusals[disposition]){
        person.lastLine=randomChoice(refusals[disposition],person.lastLine)
        return life.say(person,person.lastLine,2.4,true)
      }
      person.g.rotation.y = Math.atan2(person.x - p.x, person.z - p.z)
      person.talk = time + 3
      if(person.motorist)return motorists.talk(person,menu)
      if(disposition==='chatty'){
        person.lastLine=randomChoice(smallTalk,person.lastLine)
        return menu(person.role+'  /  '+district(person),person.lastLine,[],'talk',person.g)
      }
      const services = []
      if (person.role === 'Medic' && health < 100)
        services.push([
          'Patch hull  ₡60',
          () =>
            pay(60, () => {
              health = 100
              tip('Hull restored')
            }),
        ])
      if (person.role === 'Engineer')
        services.push([
          'Locate workshop',
          () => {
            pin = den
          },
        ])
      if (person.role === 'Officer' && disguised)
        services.push([
          'Show precinct',
          () => {
            pin = precinct
          },
        ])
      if (person.role === 'Scout') {
        const hidden = nearest(caches, p, (o) => !data.found.includes(caches.indexOf(o)))
        if (hidden)
          services.push([
            'Reveal nearest cache  ₡45',
            () =>
              pay(45, () => {
                pin = { x: hidden.x, z: hidden.z, name: 'Hidden crew funds' }
              }),
          ])
      }
      if (person.role === 'Courier')
        services.push([
          'Locate nearest metro',
          () => {
            pin = nearest(places, p, (o) => o.id === 2)
          },
        ])
      if (person.role === 'Engineer' && person.ambient && !person.call) {
        const site = nearest(life.sites, p)
        services.push([
          'Request blackout • ' + site.name + ' • ₡160',
          () => life.hire(site, host, job?.rider),
        ])
      }
      if (person.role === 'Resident') {
        const news = clinics.chatter(person)
        const line = news && news !== person.lastLine ? news : workLine(person) || randomChoice(smallTalk, person.lastLine)
        person.lastLine = line
        return menu('Resident  /  ' + district(person), line, [
          ['Locate nearest metro', () => { pin = nearest(places, p, o => o.name === 'Metro') }],
          ...clinics.help(person,p,time),
          ...(mysteryLead(false)?[[language==='pl'?'Co warto zobaczyć?':'Anything worth seeing nearby?',()=>mysteryLead(true)]]:[]),
        ], 'talk', person.g)
      }
      const chatter = {
        Officer: disguised
          ? 'You’re early for shift change. Someone already clocked in under that badge.'
          : heat > 0
            ? 'That’s your face on my feed. Walk away.'
            : 'Three stars and they send up the skimmer. I hate working under those things.',
        Scout:
          data.ledger === 'sold'
            ? 'Someone sold the clean-up crew’s home addresses. Sol hasn’t been to work in days.'
            : data.crew.includes('returned')
              ? 'Last night I dreamed in color. Did you have something to do with that?'
              : 'Green cubes hide crew funds. There’s one in each district.',
        Courier:
          data.ledger === 'safe'
            ? 'Sol said you kept our names off the wire. Take my shell if you need it.'
            : 'My last customer ordered a cab to the metro. The driver took the skyway and beat the train.',
        Medic: 'Every new shell comes with a factory warranty. I’ll spare you the paperwork.',
        Engineer:
          data.ledger === 'public'
            ? 'Dispatch heard your tape. The whole night shift refuses to report meter theft.'
            : 'The Talon needs room to land. If the fans stay up, find an empty street.',
      }
      menu(
        (person === courier ? 'Rook' : person.role) + '  /  ' + district(person),
        (Math.random() < 0.7 || heat || disguised || data.ledger || data.crew.length
          ? chatter[person.role]
          : null) ||
          randomChoice([
            'Medic shells self-repair. Engineers can slip into cars without setting off an alert.',
            'Green cubes hide crew funds. There’s one in each district.',
            'The trains still run. Look for the blue M on the city map.',
          ]),
        [...services, ...(!job && person.role==='Courier' ? [['Take a delivery', () => contract('Delivery')]] : [])],
        'talk', person.g,
      )
    }
    return 'Talk to ' + (person.motorist ? 'Driver' : person.role)
  }
  return ''
}
const skills = {
  ...Object.fromEntries(Object.entries(specs).map(([k, v]) => [k, v[1]])),
  Boss: 'Pulse jam',
  Resident: 'Local tip',
  Scout: 'Ghost',
  Courier: 'Overdrive',
  Medic: 'Rebuild',
  Engineer: 'Field repair',
  Officer: 'False report',
  'Signal tech': 'Ghost beacon',
  'Salvage tech': 'Magnetic winch',
}
let skillReady = 0,
  boosted = null,
  boostEnd = 0
const boostedNow = (role) => boosted === host && host.role === role && boostEnd > time
function dispatchRadio() {
  return host.role === 'Officer' && disguised && (host.reportUsed || !heat)
}
function skillLabel() {
  if (surveying() && survey.medic(host)) return 'Revive'
  if (dispatchRadio()) return 'Dispatch radio'
  if (host.spec) return host.spec.skill + (host.readyAt > time ? ' ' + Math.ceil(host.readyAt - time) + 's' : '')
  if (host.machine) return skills[host.role]
  return skills[host.role] + (skillReady > time ? ' ' + Math.ceil(skillReady - time) + 's' : '')
}
function skill() {
  if(jade?.exposed())return tip("Core offline • Q to borrow a skill")
  if (ride || inside || host.fall) return
  if (surveying() && survey.medic(host)) return jump ? tip('Land first') : survey.revive(host)
  if (host.role === 'Weaver') {
    const message = machines.toggle(host)
    if (host.wall) {
      fx.burst(host, level(host), 0xff63eb)
      tone(570)
    }
    return tip(message)
  }
  if(host.bridge) return tip(drawbridge.request())
  if(host.rail){
    const station=berth(host.rail)
    if(host.rail.driver.doors && !station)return tip('Doors open')
    if(!station)return tip('Brake within 3 m of a platform')
    host.x=station.x
    tone(800)
    if(!data.railStops.includes(station.name)){
      data.railStops.push(station.name)
      earn(100)
    }else tip(station.name+' • Doors open')
    return
  }
  if (host.roof) {
    host.destination=host.altitude>=host.roof.h/2?0:host.roof.h
    return tone(540)
  }
  if (host.turret) return attack(false)
  if (host.spec) return useEquipment(host)
  if (host.machine) {
    if (host.boost > time) return
    const cost = has('Capacitor') ? 6 : 12
    if (energy < cost) return tip('Need ' + cost + ' energy')
    energy -= cost
    host.boost = time + (!host.cargo && data.cups.length === 4 ? 6 : 4)
    tone(650)
    return
  }
  if (dispatchRadio()) {
    if (job) return tip('Finish the active job or cancel it on the map.')
    const call = nearest([...life.casualties, ...life.faults, ...emergencies.fires], host)
    if (!call) return tip('No emergency calls')
    pin = { x: call.x, z: call.z, name: call.kind === 'fire' ? call.name : call.aid ? 'Street rescue' : 'Blackout', call }
    return tip('Dispatch radio • ' + pin.name)
  }
  if (time < skillReady) return tip('Skill recharging • ' + Math.ceil(skillReady - time) + 's')
  if (energy < 25) return tip('Skill needs 25 link energy')
  let message
  switch (host.role) {
    case 'Signal tech': {
      const dir=aimDirection(true,aim)
      const point=[12,8,4].map(d=>({x:host.x+dir.x*d,z:host.z+dir.z*d}))
        .find(p=>clear(p.x,p.z,.4)&&lineOpen(host,p,.15))
      if(!point)return tip('Aim at open ground to place the ghost beacon')
      Object.assign(lure,{...point,until:time+6})
      lure.g.position.set(point.x,level(host),point.z)
      fx.burst(point,level(host)+.3,0x68d8ff)
      message='Ghost beacon • Local patrols investigate for 6s'
      break
    }
    case 'Salvage tech': {
      const dir=aimDirection(true,aim)
      const target=nearest(props,host,o=>{
        const d=dist(o,host)
        return d>1.8 && d<8 && o.rigid.isActive() && Math.abs(level(o)-level(host))<.7 &&
          ((o.x-host.x)*dir.x+(o.z-host.z)*dir.z)/d>.68 && lineOpen(host,o,.15)
      })
      if(!target)return tip('Aim at loose cargo within 8 m')
      const d=dist(target,host)
      const scale=Math.min(5.6,(d-1.8)*1.6)/d
      pushCargo(target,(host.x-target.x)*scale,(host.z-target.z)*scale,host,.04,.05)
      fx.spray(target,level(target)+.5,0xffd26c,9)
      message='Cargo pulled • Use it for cover or to weigh down a switch'
      break
    }
    case 'Resident': {
      const hidden = nearest(caches, host, o => !data.found.includes(caches.indexOf(o)))
      if (!hidden) {
        const locker = nearest(addresses, host)
        pin = { x: locker.x, z: locker.z, name: 'Parcel locker' }
        return tip('Parcel locker')
      }
      pin = { x: hidden.x, z: hidden.z, name: 'Hidden crew funds' }
      break
    }
    case 'Boss': {
      const nearby = patrols.filter((o) => o.active && dist(o, host) < 12)
      const interrupted = response.jam(host,12,time)
      if (warden.g.visible && Math.hypot(host.x-warden.g.position.x,host.z-warden.g.position.z)<12)
        warden.jammed = time + 5
      if (!nearby.length && !interrupted && !(warden.jammed > time))
        return tip('Pulse jam • Need a patrol within 12 m')
      for (const o of nearby) {
        o.dazed = time + 5
        scatter(host, o, 0xff51ab)
      }
      break
    }
    case 'Scout':
    case 'Courier':
      boosted = host
      boostEnd = time + 8
      break
    case 'Medic':
      if (health >= 100) return tip('Already at full health')
      health = Math.min(100, health + 55)
      break
    case 'Engineer': {
      const c = nearest(cars, host, (o) => !o.burning && o.damage > 0 && Math.abs(level(o) - level(host)) < 1)
      if (!c || dist(c, host) > 6) return tip('Stand within 6 m of a damaged car')
      c.damage = 0
      c.exploded = false
      c.disabled = 0
      c.g.children[0].scale.z = 1
      scatter(host, c, 0xffcc66)
      break
    }
    case 'Officer':
      if (!disguised || host.reportUsed || !heat)
        return tip('False report requires a fresh stolen badge and active heat')
      heat = Math.max(0, heat - 15)
      host.reportUsed = true
      break
  }
  energy -= 25
  skillReady = time + (has('Fast reboot') ? 10 : 16)
  scatter(host, host, 0x33ffff)
  tone(720)
  flash('#54f6ff')
  tip(message || skills[host.role] + ' activated' + (boosted === host ? ' • 8s' : ''))
}
const warden = makeWarden()
function hitPatrol(b) {
  const { g, warning } = warden
  if (!g.visible || Math.abs(b.y-g.position.y) > .72 || dist(b,g.position) > 1.35) return false
  if (++warden.hits >= 3) {
    fx.fireball(g.position,g.position.y)
    g.visible = warning.visible = false
    warden.jammed = time + 8
  } else fx.burst(b,b.y,0xff72dc)
  return true
}
function airPatrol(dt, p, tracking = true, target = p, holding = false) {
  const { g, warning, rotors } = warden
  if (!tracking || disguised || rating() < 3 || warden.jammed > time) {
    g.visible = warning.visible = false
    return
  }
  if (!g.visible) {
    // All flights leave the precinct. A building interrupts a scan, never
    // the flight itself, so turning a corner cannot summon a new aircraft.
    g.position.set(precinct.x, 23, precinct.z)
    g.visible = true
    warden.hits = 0
    warden.speed = 0
    g.rotation.set(0, Math.atan2(g.position.x-target.x,g.position.z-target.z), 0, 'YXZ')
    warden.next = time + 1.6
    tip('Air patrol • Keep moving to dodge the pink scan')
  }
  const dx = target.x - g.position.x,
    dz = target.z - g.position.z,
    d = Math.hypot(dx, dz)
  const clearView = !holding && d < 24 && lineOpen(g.position,target,.2,true)
  const remaining = Math.max(0,d-(clearView ? 4 : 1.5))
  const closing = Math.min(d>24 ? 30 : (ride ? 17 : 10) + rating(), remaining*3)
  warden.speed = T.MathUtils.damp(warden.speed, closing, 4, dt)
  const step = Math.min(remaining,dt*warden.speed)
  const x = g.position.x + dx*step/(d||1), z = g.position.z + dz*step/(d||1)
  const roof = roofBelow(x,z,Infinity,0)
  const height = Math.max((roof?.top || 0)+1.2,level(p)+(clearView ? 3.6+Math.sin(time*4)*.23 : 23))
  g.position.y += clamp(height-g.position.y,-7*dt,12*dt)
  if (openAt(x,z,g.position.y,0)) {
    g.position.x=x
    g.position.z=z
  }
  if (!clearView || g.position.y>level(p)+6) {
    warning.visible=false
    warden.next=time+1.6
  }
  const turn = Math.atan2(-dx, -dz) - g.rotation.y
  const arc = Math.atan2(Math.sin(turn), Math.cos(turn))
  g.rotation.y += arc * (1 - Math.exp(-dt * 8))
  g.rotation.z = T.MathUtils.damp(g.rotation.z, clamp(arc, -.45, .45), 6, dt)
  g.rotation.x = T.MathUtils.damp(g.rotation.x, -.022 * warden.speed, 7, dt)
  rotors[0].rotation.y = time * 22
  rotors[1].rotation.y = -time * 22
  if (!warning.visible && time > warden.next && d < 13) {
    warning.visible = true
    warden.scanEnd = time + 2.1
    warning.position.set(target.x, level(target) + 0.1, target.z)
    tone(880)
  }
  if (!warning.visible) return
  warning.material.color.set(Math.floor(time * 7) % 2 ? 0xff295b : 0xff9cbf)
  if (time < warden.scanEnd) return
  fx.shockwave(warning.position,warning.position.y,3.38,0xff5081,.42)
  fx.spray(warning.position,warning.position.y+.3,0xff91b7,14)
  music.contact('beam',nearVolume(warning.position,32),stereoPan(warning.position))
  if (Math.abs(warning.position.y - level(p) - (host===hero?jump:0)) < 1.4 &&
      Math.hypot(warning.position.x - p.x, warning.position.z - p.z) < 3.38) {
    energy = Math.max(0, energy - 30)
    damageHull(10, 'Air patrol scan',hero,g.position)
    flash('#ff2255')
    tone(120)
    tip('Patrol scan • Hull and link drained')
  } else tone(520)
  warning.visible = false
  warden.next = time + 2.6
}
let recoilAt = -1, recoilSide = 1
function hitCover(o,b,power=1){
  const y=b.y ?? 1.3
  const timber=o.cargo && !o.round && !o.spec
  if(o.cargo){
    const arm=clamp((y-level(o)-o.tumble.height)/o.tumble.height,-1,1)
    pushCargo(o,7*b.dx*power,7*b.dz*power,b,.25,arm)
  }else joltCar(o,b,b.dx,b.dz,power)
  impactChips(b,y,b.dx,b.dz,timber,level(o)- (o.altitude||0))
  const volume=1-T.MathUtils.smoothstep(dist(b,player()),4,26)
  if(volume)music.contact(timber?'wood':'clang',volume*power,stereoPan(b))
}

const fights = streetFights({
  hitCover,
  move, fx, tone, alarm, tip,
  underFire(enemy,target){
    if(target!==host || strikeFacing?.actor!==host || punchTime===attackTime || time-attackTime>.24)return false
    const yaw=strikeFacing.yaw
    return -(enemy.x-host.x)*Math.sin(yaw)-(enemy.z-host.z)*Math.cos(yaw)>.86*dist(enemy,host)
  },
  sound(kind,o){music.contact(kind,.75*nearVolume(o),stereoPan(o))},
  earn(sum){
    earn(sum)
    if(crownBattle)crown.advance(5)
    crownBattle=false
  },
  impact(enemy, amount, shot) {
    const targetsControlled=enemy.jade||shot?.controlled||enemy.linkRecovery
    const remote = !jade && !enemy.gang && !targetsControlled && host !== hero
    if (!remote && shot && !ride && slide?.actor===host && time-slide.start>.12 && time-slide.start<.39)return
    if (remote ? time<bodySafeUntil : stun > 0 || time < dashUntil || boarding) return
    const p = remote ? hero : player()
    const attacker=enemy.jade?enemy.name:enemy.practice?'Sparring':enemy.gang?'Wire Dogs':targetsControlled&&enemy.role!=='Officer'?'Former host':'Police'
    const attackName=shot?.plasma?' • Plasma':shot?' • Bolt':' • Strike'
    const damage=enemy.practice?Math.min(amount,Math.max(0,(host===hero?health:shellHealth)-1)):
      shot?.plasma&&jade?.heavy()?Math.ceil(amount*.65):amount
    damageHull(damage,attacker+attackName,enemy.gang||targetsControlled?host:hero,enemy)
    if (remote) {
      bodySafeUntil=time+.75
      fx.spray(hero,level(hero)+1.2,0xff7546,10,hero.x-enemy.x,hero.z-enemy.z)
      music.contact('hit')
      return
    }
    stun = enemy.jade || enemy.cop&&rating()>=3 ? .49 : .75
    recoilAt = time
    recoilSide = Math.sign((enemy.x-p.x)*Math.cos(p.g.rotation.y)-(enemy.z-p.z)*Math.sin(p.g.rotation.y)) || 1
    if (ride && shot) hitCover(ride,shot,.72)
    else if (ride) ride.shake = .65
    fx.spray(p,level(p)+1.2,0xff7546,12,p.x-enemy.x,p.z-enemy.z)
    const dx=p.x-enemy.x,dz=p.z-enemy.z,length=Math.hypot(dx,dz)||1
    motion.kick(.43,(dx*cs-dz*sn)/length,-.6)
    if(!shot)fx.shockwave(p,level(p),1.25,0xffa369,.25)
    music.contact('hit')
    flash('#ff2855')
  },
})
let nextSiren = 0, sirenCar=null, stopSiren=null, incident=null, policeSeenUntil=0
function silencePolice(){
  stopSiren?.()
  stopSiren=sirenCar=null
  nextSiren=0
}
function policeDoor(cop,car,side,leaving) {
  const door=(cop.hatch ??= hatch.clone())
  door.position.set(1.16*side,1.29,-1.05)
  car.g.add(door)
  car.unloading=true
  car.priority=false
  car.limit=0
  cop.inDoor=true
  cop.motion={door,side,leaving,car,t:0,x:cop.x,z:cop.z}
}

function disembark(cop,car,target,dt) {
  if(!car || car.unloading || car.jammed>time || level(car)>.3 ||
     dist(car,target)>48)return
  // Leave the car early when a queue blocks the last stretch.
  const slow=car.rigid.getLinearVelocity().length()<1.4
  car.stopped=slow ? (car.stopped||0)+dt : 0
  if(car.stopped<(dist(car,target)>20 ? 1.5 : .35))return
  for(const side of [1,-1]){
    const x=car.x+2.2*side*Math.cos(car.angle)
    const z=car.z-2.2*side*Math.sin(car.angle)
    const spot={x,z}
    if(!clear(x,z,.55) || cars.some(c=>c!==car && dist(c,spot)<2) ||
       props.some(o=>dist(o,spot)<1) || dist(spot,target)<1.2)continue
    place(cop,x,z)
    cop.car=car
    car.officer=cop
    cop.side=side
    cop.active=true
    cop.route=null
    policeDoor(cop,car,side,true)
    return
  }
}

// Walk back after the alert. Keep the rig visible until it reaches its seat
// or leaves the streamed street, even when the player drops the last star.
function recallOfficer(cop,dt,p) {
  fights.cancel(cop)
  cop.active=false
  cop.grab=0
  const car=cop.car
  if(!car || (dist(cop,p)>120 && !gameplayView.contains(cop.x,cop.g.position.y+1,cop.z,3))){
    cop.returning=false
    if(car)car.officer=null
    cop.route=cop.car=null
    return
  }
  cop.returning=true
  const side=cop.side
  const door={x:car.x+2.2*side*Math.cos(car.angle),z:car.z-2.2*side*Math.sin(car.angle)}
  const available=!car.taken && !car.burning && !car.towed && car.rigid.getLinearVelocity().length()<1.4
  if(available && !car.unloading && dist(cop,door)<.65){
    policeDoor(cop,car,side,false)
    return
  }
  const next=chasePoint(cop,available?door:precinct,time)
  const {x,z}=cop
  const dx=next.x-cop.x,dz=next.z-cop.z
  const step=Math.min(1,dt*2.7/Math.max(.1,Math.hypot(dx,dz)))
  move(cop,dx*step,dz*step)
  walkStride(cop,x,z,dt)
}

function policeStatus(){
  const target=jade||host===hero?player():hero
  if(!heat || disguised || boostedNow('Scout'))return ''
  if(inside && roomSystems.state()?.police.size)return 'Police inside • Use cover or get out'
  if(inside && (jade || host===hero))return response.active.length
    ? tr('Police covering the exit • Lose them outside') : tr('Police responding to the entrance')
  if(outageAt(target) && time>=directReportUntil)return ''
  if(level(target)>=1.3)return warden.g.visible ? tr('Air patrol') : ''
  if([...assaultedOfficers].some(o=>!o.fall && !o.defeated && !o.indoor && dist(o,target)<27))
    return tr('Police pursuit')
  if(!response.ready(1,4)&&!response.active.length)return tr('Incident reported • Dispatch pending')
  if(!response.active.length)return tr('Dispatch searching for a free patrol')
  const checkpoint=response.active.find(c=>c.block?.ready)
  if(checkpoint)return tr('Roadblock')+' • '+Math.round(dist(checkpoint,target))+' m'
  const distance=Math.min(...response.active.map(c=>dist(c,target)))
  if(distance>18)return tr('Police en route')+'  •  '+Math.round(distance)+' m'
  return tr('Police pursuit')+'  /  '+response.active.length+'  •  '+tr('Mechs')+'  '+response.mechs.filter(m=>m.active).length
}

function police(dt, controlled) {
  if(!heat)directReportUntil=policeSeenUntil=0
  const remote = !jade && host !== hero
  const door = inside ? streetExit(inside) : null
  const holding = !!door && (!remote || originalInside)
  const p = holding ? door : remote ? hero : controlled
  const bodyJump = remote ? 0 : jump
  const bodyRide = remote ? null : ride
  const fooled = lure.until > time && !inside && dist(lure, p) < 28
  lure.g.visible = fooled
  lure.g.rotation.y = time * 2
  wave.visible = time - waveTime < 0.44
  if (wave.visible) wave.scale.setScalar(0.3 + 15 * (time - waveTime))
  const target = fooled ? lure : p
  const offline = (!inside || remote) && time>=directReportUntil && outageAt(p)
  const safe = cupSession || job?.course || street.active() || match || sprint
  const tracking = !safe && !offline && !disguised && !boostedNow('Scout')
  const stars = tracking ? rating() : 0
  response.tick(dt, time, stars, p, target, bodyJump, safe?[]:emergencies.calls,door||controlled,holding)
  airPatrol(dt, p, response.ready(3,12), target, holding)
  const listener=door||controlled
  if(sirenCar && (!sirenCar.priority || sirenCar.taken || dist(sirenCar,listener)>=75))
    silencePolice()
  if(time>=nextSiren){
    const car=nearest(response.onSignal,listener)
    if(car && dist(car,listener)<75){
      stopSiren?.()
      sirenCar=car
      const volume=(1-T.MathUtils.smoothstep(dist(car,listener),5,75))*(door ? .3 : 1)
      stopSiren=music.contact('siren',volume,door?0:stereoPan(car))
      nextSiren=time+1.85
    }
  }
  const context = { dt,time,p:holding?null:p,jump:bodyJump,ride:bodyRide,stars }
  const haze=weatherAt(p).haze
  const visibility=haze>.2 ? 40-(haze-.2)*28 : Infinity
  if (safe || (!door && (job || host.machine || boarding))) fights.finish()
  if (safe || (!fights.gang.length && !factions.current()?.alarm && !jade?.enemies().length && (disguised || boostedNow('Scout')))) fights.clearShots()
  else fights.advance(dt,context,{p:door?null:controlled,jump,ride})
  if (!safe) fights.tickGang({dt,time,p:door||controlled,jump,ride,holding:!!door})
  if (offline || safe || holding || fights.fighters.get(patrols[1])?.attack) warning.visible = false
  else threat(patrols[1], target)
  if (disguised && time >= badgeUntil) {
    disguised = false
    tip('Stolen badge expired • Police tracking resumed')
  }
  for(const cop of assaultedOfficers){
    if(!heat || time>=directReportUntil || cop.defeated || cop===host){
      assaultedOfficers.delete(cop)
      if(!cop.cop)fights.cancel(cop)
      continue
    }
    if(cop.cop || cop.fall || cop.linkRecovery || cop.aid || cop.dazed>time || cop.inDoor || !cop.g || !stars)continue
    if(holding){guardExit(cop,target,dt,3.8);continue}
    if(dist(cop,target)<visibility && fights.engage(cop,target,context))continue
    const next=chasePoint(cop,target,time), x=cop.x, z=cop.z
    const distance=Math.hypot(next.x-x,next.z-z)
    const step=Math.min(1,5.4*dt/Math.max(.1,distance))
    move(cop,(next.x-x)*step,(next.z-z)*step)
    walkStride(cop,x,z,dt)
  }
  patrols.forEach((cop, i) => {
    if(cop.linkRecovery||cop.indoor||cop.defeated)return
    if (cop === host || cop.fall || cop.dazed > time) return fights.cancel(cop)
    if(cop.motion){
      if(animateDoor(cop,cop.motion,dt*.7)){
        cop.motion.car.unloading=false
        if(!cop.motion.leaving){
          cop.returning=false
          cop.car.officer=null
          cop.car=null
        }
        cop.motion=null
        cop.inDoor=false
      }
      return
    }
    const needed=stars>0 && (assaultedOfficers.has(cop) || stars >= (i===0?1:i===1?3:5)) && level(p)<1.3
    if(!needed){
      if(cop.active || cop.returning)recallOfficer(cop,dt,p)
      return
    }
    if(cop.returning){
      cop.returning=false
      cop.active=true
      cop.route=null
    }
    if(!cop.active){
      disembark(cop,response.active.find(c=>c.slot===i),target,dt)
      return
    }
    if(holding){
      fights.cancel(cop)
      guardExit(cop,target,dt,4+i*1.6)
      if(roomSystems.state() && dist(cop,door)<6.5 && lineOpen(cop,door,.16)){
        cop.breachAt??=time+1.4+i*.7
        if(time>=cop.breachAt)roomSystems.admit(cop)
      }else cop.breachAt=null
      return
    }
    cop.breachAt=null
    if (i === 1 && warning.visible) {
      fights.cancel(cop)
      cop.g.rotation.y = Math.atan2(cop.x-target.x,cop.z-target.z)
      return
    }
    if(!remote&&ride&&!boarding&&!fooled&&dist(cop,ride)<3.8&&Math.abs(ride.speed)<2&&!ride.flying&&!ride.dropping&&lineOpen(cop,ride,.1)){
      cop.grab=(cop.grab||0)+dt
      if(cop.grab===dt)tip('Police at the door • Drive away')
      if(cop.grab>1.45){
        cop.grab=0
        drive()
        if(!ride){damageHull(8,'Pulled from vehicle');motion.kick(.5);tip('Pulled out by police')}
      }
      return
    }
    cop.grab=0
    if (!safe && dist(cop,target)<visibility && fights.engage(cop,target,context,i===2)) return
    let dest = target
    if(i<2 && dist(cop,target)>12 && patrols.some(other=>other!==cop && other.active && dist(other,cop)<6)){
      const d=dist(cop,target),side=i===0?-1:1
      const x=target.x+side*(target.z-cop.z)*5/d,z=target.z-side*(target.x-cop.x)*5/d
      if(clear(x,z,.6) && lineOpen(cop,{x,z},.5))dest={x,z}
    }
    if (i === 2 && dist(cop, target) > 6) {
      const x = target.x + Math.cos(time * 0.65) * 5,
        z = target.z + Math.sin(time * 0.65) * 5
      if (clear(x, z)) dest = { x, z }
    }
    const next = chasePoint(cop, dest, time)
    const {x,z}=cop
    let dx = next.x - cop.x,
      dz = next.z - cop.z
    let speed = 4.85 + stars * 0.58,
      f = Math.min(1,(dt * speed) / Math.max(0.1, Math.hypot(dx, dz)))
    move(cop, dx * f, dz * f)
    walkStride(cop,x,z,dt)
  })
  // Allow time to reach the reported location. Getting away from that
  // location still cools the alert quickly, even before a cruiser arrives.
  if (!stars || !incident || stars>incident.stars)
    incident=stars ? {x:p.x,z:p.z,stars,age:0} : null
  if(incident){
    incident.age+=dt
    incident.stars=stars
  }
  // Responders search the last report. Keep heat frozen through short
  // occlusions and whenever any unit has the suspect in view.
  if(heat && !holding && !disguised){
    const range=Math.min(visibility,30)
    const seen=bots.some(o=>officerAvailable(o) && policeSight(o,p,range,bodyJump,
      stars && (o.active || assaultedOfficers.has(o)) ? null : o.g.rotation.y)) ||
      cars.some(c=>patrolCanSee(c,p,range,bodyJump,!c.responding)) ||
      response.mechs.some(m=>m.active && !m.withdrawing && !(m.dazed>time) && policeSight(m,p,range,bodyJump)) ||
      (warden.g.visible && dist(warden.g.position,p)<24 &&
        warden.g.position.y<level(p)+bodyJump+8 && lineOpen(warden.g.position,p,.2,true))
    if(seen)policeSeenUntil=time+2
    const responding=incident && dist(p,incident)<38 && incident.age<28
    if(!safe && time>=policeSeenUntil && !responding)
      heat=Math.max(0,heat-dt*(offline?4.5:3)*(data.ending==='Free voices'?1.5:1)*
        (has('Cold trail')?1.35:1)*(data.block.socket==='Veil'?1.25:1))
  }
  if (time-recoilAt<.32 && !ride && !boarding && !host.fall && !host.machine)
    flinch(host,(time-recoilAt)/.32,recoilSide)
}

function guardExit(actor,door,dt,radius) {
  if(dist(actor,door)<=radius && lineOpen(actor,door,.2)){
    stride(actor,0,dt)
    actor.g.rotation.y=Math.atan2(actor.x-door.x,actor.z-door.z)
    return
  }
  const next=chasePoint(actor,door,time)
  const d=dist(actor,next)
  const step=Math.min(d,dt*3.4)
  const {x,z}=actor
  if(d>.05)move(actor,(next.x-x)*step/d,(next.z-z)*step/d)
  walkStride(actor,x,z,dt)
}

// Capture the first lethal hit. Resolve it only after this frame's shielding
// and healing, before a mission timeout can replace the result with a menu.
let shutdown = null, fatalHit = '', lethalHit=null
const recentDamage=[]
function blastCars(at,floor,radius,power=6,playerAttack=false){
  for(const car of cars){
    if(car===at || !car.rigid.isActive() || Math.abs(level(car)-floor)>2)continue
    const d=dist(at,car)
    if(d>=radius || !lineOpen(at,car,.1))continue
    const dx=(car.x-at.x)/Math.max(.1,d),dz=(car.z-at.z)/Math.max(.1,d)
    const force=(1-d/radius)*power
    const corner={x:car.x+dz*.75,z:car.z-dx*.75}
    joltCar(car,corner,dx,dz,force)
    if(force>3){
      if(playerAttack)policeHit(car)
      car.damage=Math.min(1,car.damage+force*.043)
      if(!car.burning && car.damage>.67)emergencies.ignite(car,true,true,'Ignited by a nearby blast')
    }
  }
}

function blastLooseObjects(at,floor,radius,strength,source) {
  for(const cargo of props){
    if (!cargo.rigid.isActive() || Math.abs(level(cargo)-floor)>2) continue
    const d=dist(cargo,at)
    if(d>=radius || !unobstructed(at,cargo,floor+1.25))continue
    const force=strength*(1-d/radius)/Math.max(.25,d)
    pushCargo(cargo,(cargo.x-at.x)*force,(cargo.z-at.z)*force,source,.64)
  }
}

function blastStreet(at, floor, force=115) {
  if (floor>1.5) return
  destructibles.shock(at,floor,force,9)
  const pole=nearest(fixtures,at,o=>!o.fall && dist(at,o)<4 && lineOpen(at,o,.06))
  if(pole)toppleStreetLight(pole,pole.x-at.x,pole.z-at.z,18)
  const window=nearest(lights,at,o=>dist(at,o)<5 && lineOpen(at,{x:o.x+o.dx*.45,z:o.z+o.dz*.45},.05))
  if(window)shatterWindow(window.x,window.z)
}

function explode(car,cause){
  if(car.exploded && car.damage>=.9)return
  cause ||= car.fireCall?.cause || 'Hull damage ruptured the power cell'
  emergencies.extinguish(car)
  car.exploded=true
  car.boosting=false
  car.overheat=false
  car.disabled=time+8
  car.wreckTime=0
  car.damage=1
  car.shake=1
  car.g.children[0].scale.z=.88
  const floor=level(car)
  fx.fireball(car,floor)
  fx.shockwave(car,floor,9,0xff8844,.66)
  music.contact('blast',nearVolume(car,46),stereoPan(car))
  motion.kick(.96*(1-T.MathUtils.smoothstep(dist(car,player()),3,26)))
  for(const [h,c] of [[.5,0xff4630],[1.3,0xffad33],[2,0xffffcc]])
    fx.spray(car,floor+h,c,24)
  blastCars(car,floor,9,8)
  blastLooseObjects(car,floor,8,27,car)
  blastStreet(car,floor)
  blastRobots(car,floor,7,car===ride)
  if(car===ride && health>0){
    damageHull(45,'Vehicle exploded • '+cause,host,car)
    tip('Vehicle exploded • '+cause)
  }
}
function blastRobots(source,floor,radius,playerCaused=false){
  for(const o of bots){
    if(!o.g || o.machine || o.fall || o.defeated || o.inDoor || Math.abs(level(o)-floor)>2)continue
    const d=dist(o,source)
    if(d>=radius || !lineOpen(source,o,.1))continue
    if(o===host){
      if(!ride && health>0){
        damageHull(Math.ceil(24*(1-d/radius)),'Explosion',host,source)
        const force=13*(1-d/radius)/Math.max(.25,d)
        startFall(o,(o.x-source.x)*force,(o.z-source.z)*force)
      }
    }else{
      const force=15*(1-d/radius)/Math.max(.25,d)
      knock(o,(o.x-source.x)*force,(o.z-source.z)*force,playerCaused)
    }
  }
}
function waterContact(c,dt){
  if(!c||c.boat||c.pontoons||cupSession)return
  if(level(c)>.15||c.flying||c.dropping||(!submerged(c.x,c.z)&&!sea(c.x,c.z))){
    c.immersion=0
    if(!level(c)&&!c.flying&&!c.dropping&&clear(c.x,c.z,2.7))c.bankPoint={x:c.x,z:c.z}
    return
  }
  if(!c.immersion){fx.burst(c,.2,0x88eaff);tip(c.canFly ? 'Flooding • Reverse or lift off with V' : 'Flooding • Reverse to shore')}
  c.immersion=(c.immersion||0)+dt
  const v=c.rigid.getLinearVelocity(),drag=Math.exp(-2.2*dt)
  c.rigid.setLinearVelocity({x:v.x*drag,y:v.y*drag})
  c.g.position.y-=Math.min(2,c.immersion*.86)
  c.g.rotation.x+=Math.min(.5,c.immersion*.3)
  fx.spray(c,.3,0x9feaff,2)
  if(c.immersion<2.6)return
  const q=c.bankPoint||{x:5.6,z:19.5}
  c.rigid.setTransform({x:q.x,y:q.z},-c.angle)
  c.rigid.setLinearVelocity({x:0,y:0})
  c.rigid.setAngularVelocity(0)
  c.speed=c.immersion=0
  place(c,q.x,q.z)
  c.damage=Math.min(1,c.damage+.2)
  damageHull(20,'Flooded cabin')
  tip('Towed to dry ground • Hull −20')
}
let shellHealth=65, bodySafeUntil=0, lastHit=null
function mergedBody() {
  return !!jade && host!==hero && !host.rail && (!host.machine || machines.machines.includes(host))
}
function damageHull(amount, cause, victim=host, source=null) {
  if(jade&&victim===hero)victim=host
  if(jade?.heavy()&&cause.includes('Bolt'))amount=Math.min(amount,4)
  const purge=jade?.exposed()&&/bolt|plasma/i.test(cause)
  if(purge)amount=health
  const body=victim===hero
  lastHit={at:time,amount,cause,body,purge,source:source && {x:source.x,z:source.z,y:source.y??level(source)+2.7}}
  if (!body) {
    if(mergedBody() && victim===host && shellHealth>0){
      lastHit.before=shellHealth
      lastHit.merged=true
      recentDamage.push(lastHit)
      if(recentDamage.length>3)recentDamage.shift()
      if(amount>=shellHealth){
        lethalHit=lastHit
        fatalHit=cause
      }
    }
    shellHealth-=amount
    return
  }
  if(health>0){
    lastHit.before=health
    recentDamage.push(lastHit)
    if(recentDamage.length>3)recentDamage.shift()
    if(amount>=health){
      lethalHit=lastHit
      fatalHit=cause
    }
  }
  health -= amount
}
function breakLink(voluntary=false,react=true,forcedVehicle=null) {
  if(mergedBody() && shellHealth<=0){
    if(inside&&host.indoor)roomSystems.wound(host,host.hull)
    return showShutdown()
  }
  if(inside && roomSystems.state() && host!==hero)return releaseInterior(react)
  const lost=host
  let falling=harness.unload(lost)
  slide=null
  if (inside) exit()
  if (boarding) boardFrame(1)
  if (ride) {
    if(ride.tool)yard.release(ride,true)
    ride.boosting=false
    if(job?.rider)job=null
    ride=null
  }
  releaseCab()
  if(lost.roof)vertical.releaseLift(lost,hero)
  if(!voluntary)vertical.reset(lost)
  if(!voluntary&&!lost.machine)lost.dazed=lost.linkOffline=Math.max(lost.linkOffline||0,time+8)
  lost.g.position.y=level(lost)
  fx.burst(lost,level(lost)+1,0xff8448)
  host=hero
  if(forcedVehicle && !falling){
    const side=forcedVehicle.rigid.getWorldPoint({x:2.7,y:0})
    const height=level(forcedVehicle)
    const point=height>.2?{x:side.x,z:side.y}:recoverySpot({x:side.x,z:side.y},false)
    placeCore(point.x,point.z)
    if(height>.2){
      const velocity=forcedVehicle.rigid.getLinearVelocity()
      falling={height,vy:0,drift:{x:velocity.x,y:velocity.y}}
    }
  }else if(jade&&!falling&&((voluntary&&level(lost)>0)||clear(lost.x,lost.z,.32))){
    placeCore(lost.x,lost.z)
    if(voluntary){
      hero.upper=lost.upper
      hero.altitude=lost.altitude||0
      hero.deck=lost.deck
      hero.bridgeHeight=lost.bridgeHeight||0
      hero.g.position.y=level(hero)
    }
  }
  if(voluntary)leaveBorrowedBody(lost,react)
  disguised=airStep=false
  boosted=takeoff=pendingAction=null
  jump=lift=bufferedJump=0
  if(falling)resumeFall(falling)
  snapFocus(hero.x,level(hero)+jump,hero.z)
  tip(jade?'Shell lost • Q a fresh host':'Shell lost • Returned to Vale')
  tone(160)
}
function loseControl(message, cooldown=8) {
  if(host===hero || health<=0 || shellHealth<=0)return false
  host.linkOffline=Math.max(host.linkOffline||0,time+cooldown)
  if(ride && !boarding)drive()
  breakLink(true,true,ride)
  tip(message)
  return true
}
function checkControlPower(){
  if(!jade || host===hero)return false
  if(energy<=0)return loseControl('Link power depleted • Ghost-Drive ejected')
  if(host.linkOffline>time || (host.turret && outageAt(host)))
    return loseControl('Control link offline • Ghost-Drive ejected')
  return false
}
function missionRecovery(){
  if(job || cupSession || sprint || factions.current())return null
  const field=fieldJobs.checkpoint()
  if(field)return field
  const side=sideStories?.tracked()
  if(side?.target)return {point:side.target,label:side.chapter}
  if(relayMission.tracked() || surveying() || following() || tracing() || pin?.field)return null
  if(jade)return jade.checkpoint()
  const chapter=story[data.chapter]
  return chapter?{point:chapter[0],label:chapter[1]}:null
}
function recoverySpot(anchor, nearObjective){
  const valid=(x,z)=>clear(x,z,.55) && !sea(x,z) && !submerged(x,z) &&
    !footContact(streetWorld,localWalkers({x,z},4),hero,x,z,0)
  if(!nearObjective && valid(anchor.x,anchor.z))return anchor
  for(const radius of [7,10,14,20,3]){
    for(let i=0;i<16;i++){
      const angle=Math.PI*i/8
      const x=anchor.x+radius*Math.cos(angle), z=anchor.z+radius*Math.sin(angle)
      if(valid(x,z) && (radius>=14 || lineOpen({x,z},anchor,.18)))return {x,z}
    }
  }
  return valid(anchor.x,anchor.z)?anchor:{x:-1,z:11}
}
function showShutdown(onlineLoss=false) {
  if (shutdown) return
  const checkpoint=onlineLoss?null:missionRecovery()
  fieldJobs.stop()
  factions.finish()
  stopDerby()
  silencePolice()
  const fee = onlineLoss||cupSession?0:jade?Math.floor(data.cash*.2):Math.min(200, data.cash)
  const merged=mergedBody()
  const vehicle=!!ride&&(host===hero||merged)
  const target=vehicle?ride:merged?host:hero
  const hit=onlineLoss?null:lethalHit
  const steady=data.steady||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const fatalCrash=hit?.cause==='Vehicle collision'||hit?.cause==='High-speed crash'
  const wrecked=vehicle&&(ride.exploded||(!onlineLoss&&fatalCrash&&(ride.damage>=.88||hit.amount>=30)))
  if(wrecked)explode(ride)
  else {
    fx.burst(target,level(target)+1,0xff6030)
    fx.spray(target,level(target)+1,0xffbc56,32)
    music.contact('hit',1.25)
  }
  motion.kick(1,0,-1)
  blockLife.cancel()
  shutdown=Object.assign(collapse(scene,target,vehicle,jade?.exposed(),hit,steady),{checkpoint})
  if(host!==hero)snapFocus(target.x,level(target),target.z)
  health = 0
  keys.clear()
  pendingAction = null
  bufferedJump = 0
  if (panel.open) panel.close()
  $('hud').hidden = true
  $('loss-place').textContent = tr(district(target))
  $('loss-cause').textContent = tr(fatalHit || (merged?'Possessed chassis destroyed':'Hull integrity reached zero'))
  const cause=$('loss-cause').textContent
  const zero=merged?'0 HP':'0%'
  const detail=hit?Math.ceil(hit.before)+' → '+zero+'  •  '+tr(hit.cause):cause
  $('impact-cause').textContent=detail
  $('impact-label').textContent=tr(wrecked?'Vehicle lost':vehicle?'Driver lost':merged?'Possessed chassis destroyed':
    host!==hero?'Body lost':jade?.exposed()?'Core lost':'Hull destroyed')
  const history=hit?recentDamage.filter(h=>time-h.at<8 && !!h.merged===merged):[]
  $('loss-history').textContent=history.map(h=>h===hit?
    Math.ceil(h.before)+' → '+zero+(tr(h.cause)===cause?'':' • '+tr(h.cause)):
    '−'+Math.ceil(h.amount)+' '+tr(h.cause)).join('  /  ')
  if(hit?.purge)$('loss-history').textContent+=' • '+tr('One bolt destroys an exposed Core. Use Q to take a shell.')
  $('loss-job').textContent = job ? tr('Job lost') + '  /  ' + tr(job.type || 'Active contract')
    : street.active() ? tr('Street trial lost') : ''
  $('loss-cost').textContent = tr('Recovery fee') + '  ' + (fee ? '−' : '') + '₡' + fee
  $('loss-balance').textContent = tr('Remaining') + '  ₡' + (data.cash - fee)
  $('loss-title').textContent = tr('Hull destroyed')
  $('respawn').textContent = tr('Return to Night Crew')
  if(jade){
    $('loss-title').textContent=tr('SYSTEM PURGE')
    $('loss-cost').textContent=language==='pl'
      ? 'Utracony złom: '+fee+' • Przewożony towar przepadł'
      : 'Lost '+fee+' Scrap • Carried trade goods lost'
    $('respawn').textContent=tr('Repair Shrine')+' • '+tr(jade.shrine().name)
  }
  if(checkpoint){
    $('loss-job').textContent=tr('Mission checkpoint')+'  /  '+tr(checkpoint.label)
    $('respawn').textContent=tr('Retry from checkpoint')
  }
  $('respawn').disabled = true
  $('shutdown').className = steady ? 'steady' : 'impact'
  $('shutdown').hidden = false
  $('shutdown').focus?.()
  music.play([3, 2, 1])
  data.cash -= fee
  if(jade&&!onlineLoss&&!cupSession)data.jade.stock.fill(0)
  save()
}
function respawn() {
  if (!shutdown || $('respawn').disabled) return
  const {checkpoint}=shutdown
  const lost=host
  shutdown.restore()
  if(cupSession){
    shutdown=lastHit=lethalHit=null
    fatalHit=''
    recentDamage.length=0
    $('shutdown').hidden=true
    leaveCup()
    $('hud').hidden=boot
    return
  }
  cancelScan()
  if(film)dismissCinema()
  resetFall(host)
  resetFall(hero)
  lethalHit=null
  recentDamage.length=0
  halfHeight=streetHalfHeight
  host.g.rotation.z=0
  slide=null
  lastHit = null
  floodedChassis = null
  bodySafeUntil=0
  fatalHit = ''
  $('shutdown').hidden = true
  keys.clear()
  clearBolts()
  for(const actor of releasedBodies.keys())endBodyReaction(actor,true)
  response.reset()
  incident=null
  policeSeenUntil=directReportUntil=0
  assaultedOfficers.clear()
  search=null
  for(const cop of patrols){
    if(cop.motion){
      cop.motion.car.g.remove(cop.motion.door)
      cop.motion.car.unloading=false
    }
    if(cop.car)cop.car.officer=null
    cop.motion=cop.car=cop.route=null
    cop.active=cop.returning=cop.inDoor=false
    cop.g.rotation.z=0
  }
  warden.g.visible = warden.warning.visible = false
  warden.retry = warden.jammed = 0
  street.cancel()
  radio.play(null)
  motion.reset()
  warning.visible = false
  boosted = null
  stun = 0
  recoilAt = -1
  if (inside) exit()
  if(railTrip){
    railTrip.line.aboard=false
    railTrip.from.lift.position.y=railTrip.to.lift.position.y=.04
    railTrip=null
  }
  if (ride?.tool) {
    yard.release(ride, true)
    ride.hop = ride.altitude = 0
  }
  if (ride?.canFly) {
    const { x, z } = ride.home || { x: 5.6, z: 19.5 }
    ride.flying = false
    ride.platform = null
    ride.supportY = ride.heave = 0
    ride.dropping = false
    ride.altitude = 0
    ride.deck = undefined
    ride.rigid.setTransform({ x, y: z }, 0)
    ride.rigid.setLinearVelocity({ x: 0, y: 0 })
    ride.rigid.setAngularVelocity(0)
    place(ride, x, z)
  }
  if (ride) {
    ride.speed = 0
    ride.boosting = false
  }
  ride = null
  if (boarding) boardFrame(1)
  disguised = false
  bufferedJump = 0
  pendingAction = null
  takeoff = null
  jump = lift = 0
  airStep = false
  releaseCab()
  harness.unload(host)
  vertical.reset(host)
  lost.passenger=false
  host = hero
  const shrine=jade?.shrine()
  const anchor=checkpoint?.point||shrine
  const spot=anchor?recoverySpot(anchor,!!checkpoint && checkpoint.near!==false):{x:-1,z:11}
  placeCore(spot.x,spot.z)
  hero.supportY=0
  hero.wall=hero.perch=null
  hero.inDoor=hero.passenger=false
  hero.g.visible=true
  if(hero.g.parent!==scene)scene.add(hero.g)
  hero.g.rotation.set(0,anchor?Math.atan2(spot.x-anchor.x,spot.z-anchor.z):0,0)
  fights.finish()
  fights.clearShots()
  crownBattle=false
  linkCamera=liftCamera=null
  scopeOffset.set(0,0)
  switchUntil=0
  health = 100
  shellHealth = 65
  if(jade)energy=100
  heat = 0
  job = null
  hero.fall = hero.altitude = hero.bridgeHeight = 0
  if(checkpoint && pin && !pin.field)pin=null
  shutdown=null
  snapFocus(hero.x, 0, hero.z)
  $('hud').hidden = false
  flash('#51faff')
  tone(660)
  tip(checkpoint?'Checkpoint restored • Follow the gold marker':jade?'Repair Shrine • Ghost-Drive restored':'Hull restored • Back at Night Crew')
  checkpoint?.resume?.(lost)
}
$('respawn').onclick = respawn
const baseYaw = T.MathUtils.degToRad(23)
let yaw = baseYaw,
  sn = Math.sin(yaw),
  cs = Math.cos(yaw)
const focus = new T.Vector3(hero.x, 0, hero.z)
const focusVelocity = new T.Vector3()
const followTarget = new T.Vector3()
let cameraTravel
function snapFocus(x,y,z) {
  focus.set(x,y,z)
  focusVelocity.set(0,0,0)
  cameraTravel=null
}
const streetHalfHeight = 10.8
let halfHeight = streetHalfHeight
let linkCamera, liftCamera, cameraRoof, liftWasMoving=false
function cameraBeat(dt,p,scoped) {
  const moving=!!(inside ? room.userData.plan.trip : (p.upper?.motion || p.platform?.motion))
  const support=p.upper||p.platform
  const roof=!inside&&support?.h>5&&support.block&&level(p)>=support.h-.08?support:null
  const enabled=!(data.steady||reducedMotion?.matches||scoped||scan||shutdown||doorScene||guide.touring)
  if(enabled && moving!==liftWasMoving){
    if(moving || level(p)>2)liftCamera={age:0,arrival:!moving}
  }
  if(enabled && roof && roof!==cameraRoof && !moving)liftCamera={age:0,arrival:true}
  cameraRoof=roof
  liftWasMoving=moving
  let turn=0, x=0, z=0, raise=0, zoom=0
  if(linkCamera){
    linkCamera.age+=dt
    const u=T.MathUtils.smoothstep(linkCamera.age,0,.62)
    if(enabled){
      turn+=linkCamera.turn*Math.sin(Math.PI*u)
      x=linkCamera.x*(1-u)
      z=linkCamera.z*(1-u)
    }
    if(u===1||!enabled)linkCamera=null
  }
  if(liftCamera){
    liftCamera.age+=dt
    const u=T.MathUtils.smoothstep(liftCamera.age,0,liftCamera.arrival?1.12:.9)
    if(enabled){
      const arc=Math.sin(Math.PI*u)
      turn+=(liftCamera.arrival?-.115:.075)*arc
      raise=(liftCamera.arrival?1.2:.65)*arc
      zoom=(liftCamera.arrival ? .7 : .15)*arc
    }
    if(u===1||!enabled)liftCamera=null
  }
  const launch=ride&&(job?.launch||derby?.launch)
  if(enabled && launch){
    const grid=T.MathUtils.smoothstep(launch.remaining,.65,2.4)*
      (1-T.MathUtils.smoothstep(launch.remaining,3.8,4.35))
    turn+=.15*grid
    zoom+=.75*grid
  }
  return {turn,x,z,raise,zoom}
}
let thermalUntil=0
let wallBlend = 0, vista = 0
const scopeCenter=new T.Vector2()
const scopeOffset=new T.Vector2()
function opticRange(item) {
  if(!item)return 0
  return item.scopedRange || (data.block.mods?.[item.id]==='Optic' ? Math.min(42,item.range*1.35) : 0)
}
function scopeActive(){
  return keys.has('KeyZ')&&opticRange(armory.current())&&!ride&&!host.machine&&!inside&&!jump&&!boarding&&
    !scan&&!host.fall&&!film&&!panel.open&&!photo&&!railTrip&&!cupSession&&!sprint&&!match&&!street.active()&&!job?.course
}
function scopeView(dt,p,active){
  const overlay=$('optic')
  overlay.hidden=!active
  if(!active){
    scopeOffset.set(0,0)
    return
  }
  // Pan the orthographic view independently of Vale. Leave focus on the
  // player for collisions, AI, and the normal follow camera.
  const dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  const dz=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  const move=(held('ShiftLeft','ShiftRight')?42:19)*dt/Math.max(1,Math.hypot(dx,dz))
  scopeOffset.x+=(dx*cs+dz*sn)*move
  scopeOffset.y+=(dz*cs-dx*sn)*move
  scopeOffset.clampLength(0,82)
  camera.position.x+=scopeOffset.x
  camera.position.z+=scopeOffset.y
  camera.updateMatrixWorld()
  const cursor=aim??scopeCenter
  overlay.style.setProperty('--ox',(cursor.x+1)*50+'%')
  overlay.style.setProperty('--oy',(1-cursor.y)*50+'%')
  const ray=new T.Raycaster()
  ray.setFromCamera(cursor,camera)
  const pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-level(p)-1.35),new T.Vector3())
  const distance=pt?dist(pt,p):0
  const item=armory.current()
  const status=distance>opticRange(item)?'Out of range':energy<item.cost?'Low energy':
    time<attackAt?(attackAt-time).toFixed(1)+' s':'Ready'
  $('optic-range').textContent=Math.round(distance)+' / '+opticRange(item)+' m   •   '+tr(status)
  $('optic-guide').textContent=tr('WASD pan • Shift fast • Release Z to exit')
}
function cameraTravelSpeed(p,dt) {
  const prior=cameraTravel
  if(!dt)return 0
  cameraTravel={p,x:p.x,z:p.z}
  if(ride){
    const velocity=ride.rigid.getLinearVelocity()
    return Math.hypot(velocity.x,velocity.y)
  }
  if(prior?.p!==p)return 0
  const moved=dist(prior,p)
  return moved<=Math.max(.85,42*dt) ? moved/dt : 0
}
function follow(dt, p) {
  const scoped=scopeActive()
  // Keep the street projection fixed and reveal the road through translation.
  const driving = ride && !data.steady && !reducedMotion?.matches && !scan && !inside && !sprint
  const targetYaw = sprint ? 0 : ride ? baseYaw : host.perch ? host.heading : host.wall ? wallAngle(host) : baseYaw
  yaw += Math.atan2(Math.sin(targetYaw - yaw), Math.cos(targetYaw - yaw)) *
    (1 - Math.exp(-dt * (host.wall ? 12 : 5)))
  sn = Math.sin(yaw)
  cs = Math.cos(yaw)
  const beat=cameraBeat(dt,p,scoped)
  const viewYaw=yaw+(doorScene?.turn||0)+beat.turn
  const viewSin=Math.sin(viewYaw), viewCos=Math.cos(viewYaw)
  vista = T.MathUtils.damp(vista, !scoped && !scan && !inside && keys.has('KeyZ') ? 1 : 0, 4.2, dt)
  motion.tick(dt, data.steady || reducedMotion?.matches || shutdown?.steady || scan || inside || !!sprint, !shutdown&&ride?.boosting)
  const shellSpeed = !data.steady && host.machine ? Math.hypot(host.vx || 0, host.vz || 0) : 0
  const travelSpeed=cameraTravelSpeed(p,dt)
  const autoWide=!data.steady&&!reducedMotion?.matches&&!inside&&!doorScene&&!scoped&&!scan&&
    !shutdown&&!film&&!railTrip&&!sprint&&!host.wall
  const travelZoom=autoWide?4.4*T.MathUtils.smoothstep(travelSpeed,6.5,ride?20.5:23):0
  const targetHeight = scoped ? 6.2 : scan ? (data.boost ? 24 : 17) : streetHalfHeight+travelZoom
  const close=shutdown&&!shutdown.steady
  const height=close?(shutdown.vehicle?7.2:4.7)+Math.max(0,shutdown.elapsed-.66)*1.5:
    T.MathUtils.lerp(targetHeight,45,vista)
  halfHeight=T.MathUtils.damp(halfHeight,height,close?8:scan?10:autoWide&&travelZoom>0?4.6:6,dt)
  // Lead along actual travel. Limit the lead on narrow displays and
  // ease back towards center during a slow reverse.
  const velocity = shutdown ? null : driving ? ride.rigid.getLinearVelocity() : shellSpeed ? {x:host.vx, y:host.vz} : null
  const vx = velocity?.x || 0, vz = velocity?.y || 0
  const lead = Math.min(driving ? (ride.speed<0 ? .31 : .76) : .32,
    halfHeight * (driving ? .66 : .54) * Math.min(1,innerWidth/innerHeight) / Math.max(1,Math.hypot(vx,vz)))
  const lookX = p.x + vx*lead, lookZ = p.z + vz*lead
  const followY = level(p) + jump * 0.65 + Math.min(jump, takeoff?.height || 0) * 0.35
  const switching = switchUntil > time && !data.steady
  const delta = Math.hypot(p.x - focus.x, p.z - focus.z)
  const snapDistance = switching ? 65 : data.steady ? (ride ? 20 : 5) : 22
  if (delta > snapDistance) snapFocus(p.x, followY, p.z)
  else if (data.steady || shutdown) {
    focusVelocity.set(0,0,0)
    const rate = shutdown ? 18 : 10
    focus.x = T.MathUtils.damp(focus.x, lookX, rate, dt)
    focus.y = T.MathUtils.damp(focus.y, followY, 10, dt)
    focus.z = T.MathUtils.damp(focus.z, lookZ, rate, dt)
  } else {
    followTarget.set(lookX, followY, lookZ)
    springFollow(focus, focusVelocity, followTarget, switching ? 13 : driving ? 9 : 11, 12, dt)
  }
  const viewHeight=halfHeight+beat.zoom
  const halfWidth = (viewHeight * innerWidth) / innerHeight
  camera.left = -halfWidth
  camera.right = halfWidth
  camera.top = viewHeight
  camera.bottom = -viewHeight
  camera.updateProjectionMatrix()
  if(shutdown)focus.y=level(p)+.65
  wallBlend = T.MathUtils.damp(wallBlend, p.wall ? 1 : 0, 6, dt)
  const depth = 29 + 5 * wallBlend
  camera.position.set(focus.x+beat.x+viewSin*depth,49+focus.y+beat.raise-7*wallBlend,focus.z+beat.z+viewCos*depth)
  camera.lookAt(focus.x+beat.x-viewSin*.8,focus.y+beat.raise,focus.z+beat.z-viewCos*.8)
  camera.translateZ(skylinePadding)
  motion.apply(camera, halfHeight)
  camera.updateMatrixWorld()
  scopeView(dt,p,scoped)
}
const held = (a, b) => Number(keys.has(a) || keys.has(b))
// Short-lived voxel particles for collisions and shell transfers
const shards = new T.InstancedMesh(new T.BoxGeometry(0.115, 0.115, 0.115), new T.MeshBasicMaterial(), 56)
shards.count = 0
shards.frustumCulled = false
scene.add(shards)
const sparkMatrix = new T.Matrix4()
let burst = null
function scatter(a, b, color) {
  burst = { ax: a.x, az: a.z, bx: b.x, bz: b.z, start: time, link: a !== b }
  for (let i = 0; i < 56; i++) shards.setColorAt(i, new T.Color(i % 4 ? color : 0xffffff))
  shards.instanceColor.needsUpdate = true
}
function animateShards() {
  if (!burst) return
  const t = Math.max(0, animationTime(time + (shutdown?.elapsed||0)*.62) - burst.start) * 1.8
  if (t > 1) {
    shards.count = 0
    burst = null
    return
  }
  const { ax, az, bx, bz, link } = burst
  shards.count = 56
  for (let i = 0; i < 56; i++) {
    let a = i * 2.4,
      r = link ? 0.6 * Math.sin(t * Math.PI) : (0.65 + (i % 8) * 0.35) * t
    let u = link ? clamp(t * 1.5 - (i % 10) * 0.055, 0, 1) : 0
    let y = link
      ? 1.5 + Math.sin(u * Math.PI) * (1.3 + (i % 5) * 0.19)
      : Math.max(0.05, 0.7 + t * (i % 9) - 10 * t * t)
    sparkMatrix.makeRotationY(a + t * 7)
    sparkMatrix.setPosition(ax + (bx - ax) * u + Math.sin(a) * r, y, az + (bz - az) * u + Math.cos(a) * r)
    shards.setMatrixAt(i, sparkMatrix)
  }
  shards.instanceMatrix.needsUpdate = true
}
let lastImpact = -2, lastImpulse=0
listenForDamage((at, kind, face) => {
  if (inside || dist(at, player()) > 34) return
  if (face && !cupSession && !job?.course && !street.active() && !match) emergencies.ignite(face,true)
  music.breakage(kind,nearVolume(at),stereoPan(at))
  if (kind !== 'clank' && dist(at, player()) < 9) motion.kick(.35)
})
reserveStreet(life.sites,parkingSites,stairs)
function driverImpact(car, impulse, otherCar, contact, ram=false) {
  // A bumper scrape must not swallow a major collision on the next step.
  const policeCollision=ram && !cupSession && derby?.car!==car && otherCar?.type==='Patrol' &&
    impulse/car.rigid.getMass()>1.4 && policeHit(otherCar)
  if(time-lastImpact<.24 && (lastImpulse>5500||impulse<=5500))return
  lastImpulse=impulse
  lastImpact = time
  const force = clamp(impulse / 14500, .1, 1)
  if (impulse > 5500) {
    scatter(car, car, 0xff9944)
    const dx=(contact?.x??car.x)-car.x, dz=(contact?.z??car.z)-car.z
    const length=Math.hypot(dx,dz)
    const side=length>.05?(dx*cs-dz*sn)/length:0
    const forward=length>.05?(dx*sn+dz*cs)/length:1
    motion.kick(force,-side,forward*.55)
    fx.impact(contact||car,level(car)+.58,0xffae55)
  } else if (impulse > 1200) fx.spray(car, level(car) + .6, 0xffbb60, 6)
  music.contact('crash', force)
  if(cupSession||derby?.car===car)return
  alarm(car, 14)
  if (impulse > 5500) {
    if(impulse>14500){
      fx.fireball(contact||car,level(car)+.35)
      if(contact && level(car)<1.5)destructibles.shock(contact,0,Math.min(120,impulse/160),4.5)
      music.contact('blast',.58)
    }
    if(impulse>14500)flash('#ffad45')
    const deltaV=impulse/car.rigid.getMass()
    const injury=Math.min(18,Math.max(0,deltaV-6.2)*.92)*(car.reinforced ? .55 : 1)
    if(injury>=1)damageHull(injury,otherCar ? 'Vehicle collision' : 'High-speed crash')
    if (!policeCollision && otherCar && impulse > 11000 && witnessed(car)) crime(8)
  }
}
initPhysics(driverImpact, (o,speed)=>{
  if(inside || dist(o,player())>24)return
  music.contact('land',Math.min(.9,speed*.08)*nearVolume(o,24),stereoPan(o))
  if(speed>6){
    fx.spray(o,.1,0xffbd66,4)
    if(speed>10)fx.impact(o,level(o)+.12,0xffda92)
    motion.kick(Math.min(.64,speed*.038)*(1-T.MathUtils.smoothstep(dist(o,player()),2,16)),0,-1)
  }
}, den)
const yard = workYard({
  suppress:(c,range=10,accept)=>emergencies.help(c,range,true,true,accept),
  data, life, fx, earn, tip, tone, motion, nearest,
  sound:(kind,o)=>music.contact(kind,nearVolume(o,24),stereoPan(o)),
  mark(site, previous) {
    if (site || pin === previous) pin = site
  },
})
const specialistPosts=[
  ['Signal tech',6,9,0x63d9fa],
  ['Salvage tech',81,canalCenter(81)-20,0xffbf55],
]
for(const [role,x,z,color] of specialistPosts){
  const spot=[[3,0],[-3,0],[0,3],[0,-3],[6,0],[-6,0]]
    .map(([dx,dz])=>({x:x+dx,z:z+dz}))
    .find(p=>clear(p.x,p.z,.8))
  if(!spot)continue
  const bot=robot(spot.x,spot.z,role,false,false,1)
  bot.g.children[0].add(voxels(.085,f=>{
    f(-5,5,4,10,9,4,0x253448)
    f(-4,7,8,8,3,1,color)
    if(role==='Signal tech'){
      f(-4,13,5,1,7,1,color)
      f(3,13,5,1,5,1,color)
    }else{
      f(-5,4,1,2,7,7,color)
      f(3,4,1,2,7,7,color)
    }
  }))
}
const response = enforcement({
  fx, tone, kick: motion.kick,
  visible:(m)=>gameplayView.contains(m.x,m.altitude+2,m.z,5),
  sound(kind,o){music.contact(kind,nearVolume(o,38),stereoPan(o))},
  impact(mech) {
    if (host===hero ? stun > 0 || time < dashUntil || boarding : time<bodySafeUntil) return
    damageHull(22, 'Police mech shockwave',hero,mech)
    if(host!==hero)bodySafeUntil=time+.7
    energy = Math.max(0, energy - 12)
    stun = .7
    flash('#ff9631')
    music.contact('hit')
  },
})
airService.openLots(attachBody)
const activeRoofs=[roofs[3],roofs[5]]
airService.openRoofLots(activeRoofs,attachBody)
const roofWorkers=activeRoofs.flatMap((roof,i)=>['Scout','Engineer'].map((role,j)=>{
  const robotOnRoof=robot(roof.cx-5-j*.35,roof.cz-.7+j*1.35,role)
  robotOnRoof.upper=roof
  robotOnRoof.altitude=robotOnRoof.g.position.y=roof.h
  return {roof,actor:robotOnRoof,phase:i*8+j*4,lane:robotOnRoof.z}
}))
function roofLife(dt){
  for(const {roof,actor,phase,lane} of roofWorkers){
    if(actor===host || actor.fall || actor.upper!==roof || actor.roofShiftEnded)continue
    const progress=(time+phase)%30
    const outbound=progress<15
    const walk=T.MathUtils.smoothstep(progress%15,3,11)
    const x=roof.cx-5.3+10.2*(outbound?walk:1-walk)
    const distance=Math.abs(x-actor.x)
    actor.x=x
    actor.z=lane
    actor.g.position.set(x,roof.h,lane)
    if(distance>.003)actor.g.rotation.y=outbound?-Math.PI/2:Math.PI/2
    if(actor.g.visible)stride(actor,Math.min(4,distance/Math.max(.001,dt)),dt)
  }
}
finds.push(...airService.lots.map(site=>({site,id:'flight'})))
markRoofDoors()
const stores=openRetail([...places,den,...platforms,...markets,...roofs,...clinics.sites,...starts,...life.sites],streetFixture)
const reservedFrontage=[phone.reader,witness,...places,den,...platforms,...markets,...roofs,...clinics.sites,
  ...starts,...life.sites,...stores,...destinations,...fieldStops,...airService.lots,...airService.fleet,...airService.publicFleet,
  ...yard.fleet,...yard.ore,...caches]
const landmarks=placeLandmarks(reservedFrontage)
frontage(landmarks,reservedFrontage,streetFixture)
const blackwater=landmarks[14]
const mercy=landmarks[21]
const reserveJunction=nearest(life.sites,mercy,o=>!o.turret)
const reserveProbes=[{...blackwater,name:'Reserve cabinet 1'}]
const probeSpots=[...curbs(3),...outerShoulders()].filter(p=>dist(p,blackwater)<85 &&
  dist(p,blackwater)>9 && clear(p.x,p.z,.8) && !landmarks.some(o=>o!==blackwater&&dist(o,p)<4))
  .sort((a,b)=>dist(a,blackwater)-dist(b,blackwater))
for(const point of probeSpots){
  if(reserveProbes.every(o=>dist(o,point)>12)&&pathTo(blackwater,point).length)
    reserveProbes.push({x:point.x,z:point.z,name:'Reserve cabinet '+(reserveProbes.length+1)})
  if(reserveProbes.length===3)break
}
const reserveCabinet=voxels(.085,f=>{
  f(-4,0,-3,8,2,6,'#22333e')
  f(-3,2,-2,6,12,4,'#586b71')
  f(-2,9,-3,4,3,1,'#e5ac5c')
  f(-1,13,-1,2,3,2,'#83d8c6')
})
for(const at of reserveProbes.slice(1)){
  const cabinet=reserveCabinet.clone()
  cabinet.position.set(at.x,0,at.z)
  scene.add(cabinet)
  streetFixture(at.x,at.z,.58,.45,0,1.35)
}
sideStories=createSideStories(data,{
  names:[landmarks[12],landmarks[23],landmarks[17]],
  meter:{route:[landmarks[10],blackwater,reserveJunction,mercy],probes:reserveProbes},
},{
  menu,save,tip,brief:showMissionBrief,host:()=>host,
  ready:()=>!inside&&!ride&&!host.machine&&!job&&!fieldJobs.current()&&!factions.current()&&
    !cupSession&&!sprint&&!match&&!street.active()&&!railTrip&&!bus.active(),
  meterReady:()=>data.rep>=4&&(jade?data.jade.step>=4:data.chapter>=1),
  track(){
    if(job||fieldJobs.current()||factions.current()||cupSession||sprint||match||street.active()){
      tip('Finish the current job before tracking an investigation')
      return false
    }
    pin=null
    relayMission.track(null)
    data.indoorAuditTracked=false
    data.trace=data.followLedger=data.surveyActive=false
    return true
  },
  spend(cost){
    if(energy<cost)return false
    energy-=cost
    return true
  },
  scan(p){fx.burst(p,.8,0x71e6dc);music.contact('pay',.45)},
  outage:site=>life.faults.has(site)||life.breakGrid(site,'reserve'),
  restore(site){
    const cost=host.role==='Engineer'?0:20
    if(energy<cost){tip('Need 20 link energy or an Engineer chassis');return false}
    energy-=cost
    if(life.faults.has(site))life.restore(site)
    fx.burst(site,1.1,0x79f4d8)
    return true
  },
  reward(title,ending,pay,rep){
    if(jade)data.jade.log.push(title+' • '+ending)
    data.rep+=rep
    data.jobs++
    blockLife.gain(rep)
    earn(pay)
  },
})

// Street furniture and residents both start on curb samples. Move conflicting
// spawns along the pavement before streaming their rigs or planning commutes.
for(const o of bots){
  if(!o.ambient || level(o))continue
  const open=(x,z)=>clear(x,z,.49) && !footContact(streetWorld,[],o,x,z,0)
  if(open(o.x,o.z))continue
  searchSpawn: for(let radius=.8;radius<=8;radius+=.55){
    for(let i=0;i<16;i++){
      const angle=(o.walkAngle||0)+i*Math.PI/8
      const x=o.x+radius*Math.sin(angle),z=o.z+radius*Math.cos(angle)
      if(roadEdge(x,z)<.35 || !open(x,z))continue
      if(bots.some(b=>b!==o && Math.abs(b.x-x)<1 && Math.abs(b.z-z)<1 && !level(b)))continue
      o.x=x
      o.z=z
      o.g?.position.set(x,0,z)
      if(o.commute)o.commute.home={x,z}
      break searchSpawn
    }
  }
}
motorists.addWorkplaces([...landmarks.filter(s=>[0,6,7,12,21,25,26,27].includes(s.id)),...stores])
const runs=districtRuns(data,landmarks,{
  menu,tip,earn,insert,games,origin,
  track(s){pin=s},
  busy:()=>job || street.active() || match || fights.gang.length || cupSession,
  wanted:()=>heat>0,
  hidden:s=>disguised || !!outageAt(s),
  fight(win){
    if(heat)return tip('Lose the patrol before challenging the collectors')
    fights.start(host,time,win)
  },
  blackout(s){life.breakGrid(nearest(life.sites,s,o=>!life.faults.has(o) && o.cool<=time),'raid')},
  clearHeat(){heat=0;search=null},
  recycle(car){if(search?.car===car)search=null;heat=Math.max(0,heat-30)},
  heal(){health=energy=100},
  alert(){crime(60)},
  salvage(){
    if(health<=20){tip('Repair your hull first');return false}
    damageHull(20,'Cinder Mouth')
    return true
  },
  escape(s){heat=0;search=null;place(host,s.x,s.z)},
})
const pool=motorPool(data,{
  talon,aircraft:airService.fleet,rigs:yard.fleet,taxi:raceTaxi,bike:personalBike,boat:personalSkiff,menu,tip,pay,recall,
  track(c){pin={name:c.type,x:c.x,z:c.z};tip(c.type+' • Marked on map')},
  registered(c){if(c===talon){applyParts();applyGlow()}}
})
if(pool.owns(raceTaxi))raceTaxi.taken=true
applyGlow()
if(data.look||data.block.lens) dressVale(hero,data.look,data.block.lens)
// Sweep nearby robot hulls against each car's oriented footprint.
function fallContact(o,speed,wall){
  const strength=Math.min(1,speed/7)*(1-T.MathUtils.smoothstep(dist(o,player()),2,19))
  if(strength<=0)return
  music.contact(wall?'blocked':'land',strength)
  fx.spray(o,level(o)+(wall?.86:.06),wall?0xc1b1a2:0x9e9390,Math.ceil(10*strength))
  motion.kick(strength*(o===host?.46:.19),o.toss.dx,o.toss.dz)
}

function separateWalkers(dt,p){
  if(inside || ride || boarding || host.machine || railTrip)return
  const nearby=localWalkers(p,14)
  const standing=jump>1.7 ? nearby.filter(o=>o!==host) : nearby
  for(const o of nearby){
    if(o.braceUntil>time && !o.fall && o!==host){
      const amount=Math.sin((o.braceUntil-time)*Math.PI/.31)
      o.g.children[0].rotation.x=-.26*amount
      o.g.children[3].rotation.x=1.3*amount
      o.g.children[5].rotation.y=clamp(Math.atan2(o.x-host.x,o.z-host.z)-o.g.rotation.y,-.68,.68)*amount
    }
    const mobile=canYield(o)
    if(!mobile && !(o===host && !o.upper && !o.fall && !jump && o.deck===undefined))continue
    let x=o.x,z=o.z
    if(mobile && o.giveWay?.until>time){
      x+=o.giveWay.x*dt
      z+=o.giveWay.z*dt
    }
    const hit=footContact(streetWorld,standing,o,x,z,level(o),mobile ? .42 : .48,true)
    if(hit){
      if(o===host && canYield(hit.object))continue
      const shift=Math.min(dt*6,hit.depth+.001)
      x+=hit.nx*shift
      z+=hit.nz*shift
    }
    if(x!==o.x || z!==o.z){
      // Avoid pushing a walker out of one hull and back into another each frame.
      if(mobile && hit){
        const next=footContact(streetWorld,standing,o,x,z,level(o),.42,true)
        if(next && (next.object!==hit.object || next.depth>=hit.depth))continue
      }
      moveStep(o,x-o.x,z-o.z,mobile ? .4 : .48)
    }
  }
}
function reactToTraffic(dt, p) {
  const away=!jade&&host!==hero
  if (inside && !away) return
  const localCars = cars.filter(c=>c.rigid.isActive() && (dist(c,p)<32 || (away && dist(c,hero)<32)))
  const incoming=props.filter(o=>o!==host && o.rigid.isAwake() && o.rigid.isActive() &&
    o.rigid.getLinearVelocity().lengthSquared()>27 && dist(o,p)<28)
  for (let o of bots) {
    if (
      !o.g || !storyPresent(o) || o.inDoor ||
      o.machine ||
      (job?.onboard && job.rider === o) ||
      (o===hero&&host.carrying) ||
      (o === host && (boarding || ride || jump > 1.25 || (jump && lift>0))) ||
      (o.cop && !o.active && !o.returning) ||
      (inside && o!==hero) || (!o.fall && o!==hero && dist(o, p) > 25)
    ) continue
    if (o.fall > 0) {
      if(releasedBodies.get(o)?.phase==='down')continue
      advanceFall(o,dt,move,props,fallContact)
      continue
    }
    if(o.defeated)continue
    if(!o.passenger && !o.aid && !o.upper && incoming.some(prop=>cargoStrike(o,prop,level(o)+(o===host?jump:0)))){
      fights.cancel(o)
      fallContact(o,Math.hypot(o.hitX,o.hitZ),true)
      continue
    }
    for (let car of localCars) {
      if (!bandsOverlap(level(o)+(o===host?jump:0),1.66,collisionBase(car),collisionHeight(car))) continue
      let dx = o.x - car.x,
        dz = o.z - car.z
      if (dx * dx + dz * dz > 49) continue
      let sx = Math.cos(car.angle),
        sz = -Math.sin(car.angle)
      let side = dx * sx + dz * sz,
        front = dx * sz - dz * sx
      let velocity = car.rigid.getLinearVelocity(),
        speed = Math.hypot(velocity.x, velocity.y)
      if (Math.abs(side) > 1.65) continue
      let sign = Math.sign(side) || 1
      if (Math.abs(front) > 2.8) {
        if (o !== host && o!==hero && speed > 3 && front * (velocity.x * sz - velocity.y * sx) > 0) {
          move(o, sx * sign * dt * 3.1, sz * sign * dt * 3.1)
          o.g.children[3].rotation.x = 1.6
        }
        continue
      }
      const hit=bodyContact(car.rigid.getFixtureList(),o.x,o.z,level(o)+(o===host?jump:0))
      if(!hit)continue
      const push=Math.min(.35,hit.depth+.001)
      moveStep(o,hit.nx*push,hit.nz*push,.48)
      const closing=velocity.x*hit.nx+velocity.y*hit.nz
      if (speed > 4.5 && closing>1) {
        startFall(o,velocity.x*.38,velocity.y*.38)
        if(o===hero && away && time>=bodySafeUntil){
          damageHull(Math.min(27,speed*1.4),'Struck by traffic',hero,car)
          bodySafeUntil=time+1.5
        }
        const policeCollision=car===ride && policeHit(o)
        if (!policeCollision && o !== hero && o !== host && o !== job?.rider) life.injury(o, car === ride)
        fx.spray(o,level(o)+.8,0xffbb75,9,velocity.x*.18,velocity.y*.18)
        if(car===ride || o===host)motion.kick(Math.min(.75,speed*.038))
        scatter(o, o, 0xff8822)
        car.rigid.setLinearVelocity({ x: velocity.x * 0.83, y: velocity.y * 0.83 })
        if (o === host && stun <= 0) {
          damageHull(Math.min(27, speed * 1.4), 'Struck by traffic',host,car)
          stun = 1.5
          flash('#ff2255')
        }
        if (car === ride && !policeCollision) {
          crime(15)
          tip('Traffic violation • ' + o.role + ' shell damaged')
        }
      }
      break
    }
  }
}
let bufferedJump = 0, landingAge = 1, landingForce = 0
function leap() {
  if(flooding(host))return
  const heave=host.upper?.motion ? host.upper.velocity || 0 : 0
  if (jump > 0) {
    airStep = true
    scatter(host, host, 0x33ffff)
  } else {
    airDashed=false
    takeoff = { height: host.altitude || 0, drift:host.upper?.carrier?.rigid.getLinearVelocityFromWorldPoint({x:host.x,y:host.z}) }
    jump = level(host) + 0.01
    vertical.reset(host)
    host.deck = undefined
  }
  bufferedJump = 0
  landingAge = 1
  fx.burst(host, jump, airStep ? 0xf56bff : 0x50faff)
  jumpHeld = 0
  lift = jade&&data.jade.step>=16&&host===hero?(airStep?12:15):airStep ? (has('Air step') || data.block.socket==='Spring' ? 10 : 6) : 11 + heave
  music.contact(airStep ? 'air' : 'jump')
}
let takeoff = null,
  jump = 0,
  lift = 0,
  airStep = false,
  jumpHeld = 0,
  attackAt = 0,
  attackTime = -1,
  attackLeft = false,
  aim = null,
  punchTime = -1
let pendingAction = null, nextBlockSound = 0, strikeFacing = null
const bolts = []
function clearBolts() {
  swings.reset()
  coil.clearLinks()
  fights.clearShots()
  fights.finish()
  pendingAction = null
  for (const bolt of bolts) scene.remove(bolt.g)
  bolts.length = 0
}
const pulseGeo = new T.IcosahedronGeometry(0.2, 0)
const pulseMat = new T.MeshBasicMaterial({ color: 0x73ffff })
const prismGeo = new T.OctahedronGeometry(0.24)
const prismMat = new T.MeshBasicMaterial({ color: 0xff4fac })
const swings=swingEffects(scene)
const coil=coilEffects(scene)
function knock(o, x, z, playerCaused=true) {
  if(o.defeated || jade&&o===hero&&host!==hero)return
  const destroyed=jade?.down(o)
  if(o===hero && host!==hero && time>=bodySafeUntil){
    damageHull(Math.min(30,8+Math.hypot(x,z)*2),'Impact',hero)
    bodySafeUntil=time+.7
  }
  if(!o.g)return
  if (o.machine) {
    scatter(o, o, 0xff8822)
    if(playerCaused)crime(15)
    return
  }
  if(o.gang && !o.resolve) return
  fights.cancel(o)
  if(o.gang) o.resolve--
  o.struckAt=time
  o.struckSide=Math.sign(x*Math.cos(o.g.rotation.y)-z*Math.sin(o.g.rotation.y))||1
  fx.spray(o,level(o)+1.3,0xffb354,10,x,z)
  music.contact('hit')
  startFall(o,x*1.65,z*1.65)
  if(destroyed){
    fx.burst(o,level(o)+1.2,0xff843c)
    fx.spray(o,level(o)+1.35,0xd4f5ff,16,x,z)
    music.contact('short',nearVolume(o,24),stereoPan(o))
  }
  o.dazed = time + 2.6
  scatter(o, o, 0xff8822)
  if (playerCaused && o !== host && !o.gang&&!o.jade && !policeHit(o)) crime(15)
}
// Pick the frontmost visible model under the cursor. Aim at its gameplay
// center so clicking a rotor or an outstretched arm still targets the body.
function clickedTarget(ray) {
  let nearest = Infinity, target
  const center = new T.Vector3(), hits = []
  function pick(g, height = 0) {
    if (!g?.visible) return
    center.copy(g.position)
    center.y += height
    // Reject distant city actors before testing individual voxel meshes.
    if (ray.ray.distanceSqToPoint(center) > 16) return
    g.updateWorldMatrix(true,true)
    hits.length = 0
    g.traverseVisible(mesh => {
      if (!mesh.isMesh || mesh.material.visible === false ||
          (mesh.material.transparent && !mesh.material.depthWrite)) return
      if (mesh.layers.test(ray.layers)) mesh.raycast(ray,hits)
    })
    for (const hit of hits) if (hit.distance < nearest) {
      nearest = hit.distance
      target = center.clone()
    }
  }
  if(inside){
    for(const o of roomSystems.targets()){
      if(o!==host&&!o.defeated&&!o.fall)pick(o.g,o.network?0:1.25)
    }
    return target
  }
  fieldJobs.pick(pick)
  if(target&&host.turret)return target
  pick(hunter.target())
  pick(warden.g)
  multiplayer.pickRivals(pick)
  if (ride && job?.chase && job.progress) pick(pursuitTarget())
  for (const m of response.mechs) if (m.active) pick(m.g,2.25)
  for (const o of bots) {
    if (o === host || o===hero || o.inDoor || o.fall || o.defeated || !storyPresent(o) ||
        (o.gang && !o.resolve) || (o.cop && !o.active && !o.returning)) continue
    pick(o.g, o.machine ? .25 : 1.25)
  }
  for (const car of cars) if (car !== ride) pick(car.g,1.3)
  for (const prop of props) if(prop!==host) pick(prop.g,prop.tumble.height)
  for (const site of life.sites) if (site !== host.site) pick(site.g,1.35)
  for (const pole of fixtures) if (!pole.fall) pick(pole.g,2.7)
  return target
}
// Project the pointer into the same horizontal plane used for click aiming.
// Hover only needs one plane intersection. Mesh picking stays on the click.
const lookRay=new T.Raycaster()
const lookPlane=new T.Plane(new T.Vector3(0,1,0))
const lookPoint=new T.Vector3()
const pivotBottom = new T.Vector3()
const pivotTop = new T.Vector3()

function pointerOverBody(cursor, source) {
  const base = level(source) + jump
  const core = jade?.exposed()
  pivotBottom.set(source.x, base + (core ? .38 : .06), source.z).project(camera)
  pivotTop.set(source.x, base + (core ? 1.15 : 2.22), source.z).project(camera)
  const width = innerWidth * .5, height = innerHeight * .5
  const dx = (pivotTop.x - pivotBottom.x) * width, dy = (pivotTop.y - pivotBottom.y) * height
  const x = (cursor.x - pivotBottom.x) * width, y = (cursor.y - pivotBottom.y) * height
  const axial = clamp((x * dx + y * dy) / (dx * dx + dy * dy || 1), 0, 1)
  const radius = Math.max(6, (core ? .44 : .57) * height / halfHeight)
  return Math.hypot(x - dx * axial, y - dy * axial) <= radius
}
function pointerPlane(ray,source){
  const height=ride?1.8:jade?.exposed() ? .71+Math.sin(time*4)*.085 : 1.3
  lookPlane.constant=-(level(source)+height+(ride?0:jump))
  return ray.ray.intersectPlane(lookPlane,lookPoint)
}
function canAimOnFoot(){
  return !ride&&(!inside||roomSystems.state())&&!host.machine&&!jade?.exposed()&&!host.fall&&!boarding&&!slide&&!scan&&!film&&!boot&&
    !panel.open&&!guide.touring&&!shutdown&&!photo&&!railTrip&&!bus.active()&&!caves.active&&
    !match&&!sprint&&!cupSession
}
function trackPointer(){
  if(!aim || pointerOverBody(aim,host))return
  lookRay.setFromCamera(aim,camera)
  const point=pointerPlane(lookRay,host)
  if(!point)return
  const dx=host.x-point.x,dz=host.z-point.z
  // Keep the last aim heading when the pointer rests on the model.
  if(Math.hypot(dx,dz)>Math.max(.26,halfHeight*12/innerHeight))host.aimYaw=Math.atan2(dx,dz)
}
function activeStrike(){
  return strikeFacing?.actor===host && time-attackTime < (punchTime===attackTime ? .34 : .23)
}
function upperHeading(){
  if(!canAimOnFoot())return null
  if(activeStrike())return strikeFacing.yaw
  return aim ? host.aimYaw ?? host.g.rotation.y : null
}
function aimDirection(pointer, cursor, shotY, melee=false) {
  const source = player()
  const facing = ride ? ride.angle : upperHeading() ?? host.g.rotation.y
  const forward = { x: -Math.sin(facing), z: -Math.cos(facing) }
  if (ride && !pointer) {
    if (job?.chase && job.progress) {
      const d = dist(ride, job.target)
      const x = job.target.x - ride.x, z = job.target.z - ride.z
      if (d > 0 && d < 24 && x * forward.x + z * forward.z > d * 0.72) return { x: x / d, z: z / d }
    }
    return forward
  }
  if (!cursor) return forward
  const ray = new T.Raycaster()
  ray.setFromCamera(cursor, camera)
  if (shotY !== undefined) {
    const target = clickedTarget(ray)
    if (target) {
      const delta = target.sub(new T.Vector3(source.x,shotY,source.z))
      if(melee)delta.y=0
      const distance=delta.length()
      if(distance>.01)return {x:delta.x/distance,y:melee?undefined:delta.y/distance,z:delta.z/distance,distance}
    }
  }
  if (!ride && pointerOverBody(cursor,source)) return forward
  const pt = pointerPlane(ray,source)
  if (!pt || Math.hypot(pt.x - source.x, pt.z - source.z) < 0.01) return forward
  let x = pt.x - source.x,
    z = pt.z - source.z,
    n = Math.hypot(x, z)
  return { x: x / n, z: z / n, distance:n }
}
function halo(color, r) {
  const ring = new T.Mesh(
    new T.RingGeometry(r - 0.12, r, 36),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  return ring
}
const warning = halo(0xff3262, 2.7),
  wave = halo(0x5afaff, 1)
const lure = { x: 0, z: 0, until: 0, g: hero.g.clone() }
lure.g.traverse((o) => {
  if (o.isMesh) o.material = new T.MeshBasicMaterial({ color: 0x6bfdff, wireframe: true })
})
scene.add(lure.g)
lure.g.visible = false
let waveTime = -1
let nextCry = 0
function alarm(at, radius) {
  const startled = []
  for (const o of bots) {
    if (
      !o.g ||
      o.cop ||
      o.gang ||
      o.machine ||
      o.hero ||
      o === host ||
      o === job?.rider ||
      o.inDoor ||
      o.fall ||
      o.defeated ||
      o.aid ||
      dist(at, o) > radius ||
      Math.abs(level(o) - level(at)) > 3
    )
      continue
    if (dist(o, at) > 8 && !lineOpen(o, at, 0.12)) continue
    if (!(o.fear > time)) {
      startled.push(o)
      o.flinchUntil = time + 0.17 + (o.serial % 4 || 0) * 0.05
    }
    o.fear = time + 3.4 + Math.random() * 2.2
    o.fleeX = at.x
    o.fleeZ = at.z
    o.route = null
    o.pause = o.talk = 0
  }
  for (const car of cars) if (car.step && dist(at, car) < radius) car.dangerUntil = time + 6
  if (time < nextCry || !startled.length) return
  nextCry = time + 2.6
  const lines = ['Aah!', 'Run!', 'Get down!', 'Help!', 'Out of the way!']
  startled.sort((a, b) => dist(at, a) - dist(at, b))
  let count = 0
  for (const o of startled) {
    if (count && dist(o, startled[0]) < 3) continue
    const voice = o.serial ?? count
    life.say(o, lines[voice % lines.length], 1.6, true)
    music.cry(voice, dist(at, o), count * 0.18)
    if (++count === 2) break
  }
}
function flee(o, dt) {
  const startled = o.flinchUntil > time
  const speed = startled ? 2 : 5.2 + (o.serial % 5 || 0) * 0.28
  const a = Math.atan2(o.x - o.fleeX, o.z - o.fleeZ) + 0.25 * Math.sin(o.phase)
  if(o.indoor || o.upper || o.deck!==undefined){
    const {x,z}=o
    for(const angle of [a,a+Math.PI/2,a-Math.PI/2]){
      const dx=Math.sin(angle)*speed*dt, dz=Math.cos(angle)*speed*dt
      if(o.indoor)roomSystems.walk(o,dx,dz)
      else if(o.upper?.h){
        if(Math.abs(level(o)-o.upper.h)>.1 || !vertical.onRoof(o.upper,x+dx,z+dz))continue
        place(o,x+dx,z+dz)
        o.g.position.y=level(o)
      }else if(!o.upper)move(o,dx,dz)
      if(dist(o,{x,z})>.01)break
    }
    walkStride(o,x,z,dt)
  }else life.advanceWalker(o, Math.sin(a), Math.cos(a), speed, dt)
  if (startled) {
    o.g.children[0].rotation.x = -0.48
    o.g.children[2].rotation.z = -2.3
    o.g.children[4].rotation.z = 2.3
  } else o.g.children[2].rotation.z = -1.24
}
function leaveBorrowedBody(actor,react=true){
  if(actor===hero || !actor.g || actor.machine || actor.inDoor || actor.fall)return
  const duration=2.15+(actor.serial%5||0)*.1
  actor.route=null
  actor.pause=actor.talk=actor.fear=0
  actor.giveWay=null
  actor.linkOffline=Math.max(actor.linkOffline||0,time+duration+1)
  fights.cancel(actor)
  startFall(actor,0,0,duration)
  actor.toss.grounded=true
  actor.toss.vy=0
  actor.linkRecovery=true
  const consent=survey.medic(actor)||(actor===courier&&data.chapter>=1&&data.chapter<=2)
  releasedBodies.set(actor,{phase:'down',react:react&&!consent,ready:time+duration+.35})
  if(actor.recruited)actor.gang=false
}
function endBodyReaction(actor,restorePose=false){
  const state=releasedBodies.get(actor)
  if(!state)return
  if(restorePose && state.phase==='down' && actor.g && actor.toss)resetFall(actor)
  actor.linkRecovery=false
  releasedBodies.delete(actor)
}
function updateReleasedBodies(dt,p){
  for(const [actor,state] of releasedBodies){
    if(!actor.g || actor===host || !storyPresent(actor) || actor.inDoor || actor.defeated || time>=state.until){
      endBodyReaction(actor,!actor.defeated)
      continue
    }
    if(state.phase==='down'){
      advanceFall(actor,dt,move,props,fallContact)
      if(actor.fall)continue
      if(!state.react){endBodyReaction(actor);continue}
      state.phase='orient'
    }
    if(actor.fall || actor.dazed>time)continue
    const sameArea=!!inside===!!actor.indoor
    const gap=sameArea?dist(actor,p):Infinity
    if(state.phase==='orient'){
      if(time<state.ready)continue
      const canSee=gap<16 && Math.abs(level(actor)-level(p))<1.6 &&
        (inside?roomSystems.line(actor,p):lineOpen(actor,p,.18))
      const report=canSee && !actor.jade && !outageAt(actor) && (actor.role==='Officer' ||
        (inside?roomSystems.targets().some(o=>o!==host && o!==actor && o.role==='Officer' && !o.defeated &&
          !o.linkRecovery && !(o.dazed>time) && dist(actor,o)<14 && roomSystems.line(actor,o)):policeWithinEarshot(actor)))
      if(report){
        if(inside)roomSystems.alarm()
        else crime(actor.role==='Officer'?18:15,undefined,15)
      }
      state.phase='flee'
      state.until=time+4.4
      actor.fleeX=canSee && gap>.1?p.x:actor.x+Math.sin(actor.g.rotation.y)
      actor.fleeZ=canSee && gap>.1?p.z:actor.z+Math.cos(actor.g.rotation.y)
      if(gap<24){
        life.say(actor,report?'Police! Somebody took control of me!':'Help! Somebody took control of me!',2.6,true)
        music.cry(actor.serial??0,gap,stereoPan(actor))
      }
    }
    if(sameArea && gap<32)flee(actor,dt)
  }
}
function policeWithinEarshot(actor){
  const nearby=o=>dist(o,actor)<19 && Math.abs(level(o)-level(actor))<1.6 && lineOpen(actor,o,.16)
  return bots.some(o=>o!==actor && o!==host && o.g && storyPresent(o) &&
    o.role==='Officer' && (!o.cop||o.active) && !o.fall && !o.defeated && !o.inDoor &&
    !(o.dazed>time) && !o.linkRecovery && nearby(o)) ||
    cars.some(c=>c.type==='Patrol' && c.step && !c.burning && !c.taken && !c.unloading &&
      c.damage<.8 && nearby(c))
}
function cast(item) {
  if (item.id === 'blackout') {
    const site = nearest(life.sites,host)
    if (dist(site,host)>32) {
      pin = { x:site.x,z:site.z,name:site.name }
      tip('Junction marked • Move within 32 m')
      return false
    }
    if (energy < item.cost) return tip('Need ' + item.cost + ' energy')
    if (!life.breakGrid(site,'raid')) {
      tip(site.name+' is offline or resetting')
      return false
    }
    fx.burst(host,level(host)+.2,0xff55cf)
    fx.burst(site,1.4,0xff55cf)
    if (pin?.name===site.name) pin=null
    return true
  }
  if (item.id === 'decoy') {
    lure.x = host.x
    lure.z = host.z
    lure.until = time + 5
    lure.g.position.copy(host.g.position)
    tone(820)
    tip('Echo projected • Move away from your double')
    return true
  }
  if (item.id === 'siphon') {
    if (health >= 100) return tip('Already at full health')
    const cop = nearest(patrols, host, o => o.active && o !== host && !o.fall && !(o.dazed > time) && lineClear(o))
    if (!heat || disguised || !cop || dist(host, cop) > 10) return tip('Siphon needs a pursuing patrol within 10 m')
    cop.dazed = time + 3
    const repair = Math.min(25, 100 - health)
    health += repair
    scatter(cop, host, 0x73ff9d)
    tone(520)
    tip('Hull repaired +' + Math.round(repair))
    return true
  }
  const repel = item.id === 'repulsor'
  const reported = !repel && witnessed(host)
  waveTime = time
  wave.material.color.setHex(repel ? 0xffb837 : 0x5afaff)
  wave.position.set(host.x, 0.17 + level(host), host.z)
  for (const o of bots) {
    if (o === host || !o.g || o.inDoor || o.fall || (o.cop && !o.active && !o.returning) || dist(host,o)>=7 || !lineClear(o)) continue
    if (!repel) o.dazed = time + 3.5
    else if (!o.machine) {
      const force = 5 / Math.max(0.1, dist(host,o))
      knock(o, (o.x-host.x)*force, (o.z-host.z)*force)
    }
  }
  if (repel) blastCars(host,level(host),7)
  if (repel && !level(host)) {
    for (const o of props) {
      const d = dist(o,host)
      if (d>=7 || !lineOpen(host,o,0.1)) continue
      const force = (15-d)/Math.max(0.1,d)
      pushCargo(o,(o.x-host.x)*force,(o.z-host.z)*force,host,.41)
    }
  }
  if (reported) crime(12)
  alarm(host, 17)
  tone(repel ? 120 : 240)
  return true
}
function exposedToScan(cop, p) {
  if (!lineOpen(cop, p)) return false
  const dx = p.x - cop.x,
    dz = p.z - cop.z
  return !cars.some((car) => {
    if (car === p || level(car) > 1 || dist(car, p) > 16) return false
    const proj = ((car.x - cop.x) * dx + (car.z - cop.z) * dz) / (dx * dx + dz * dz || 1)
    return proj > 0 && proj < 1 && Math.hypot(car.x - cop.x - dx * proj, car.z - cop.z - dz * proj) < 1.6
  })
}
function threat(cop, p) {
  if (
    !cop.active || cop.inDoor ||
    cop === host ||
    cop.fall ||
    cop.dazed > time ||
    (inside && host===hero) ||
    disguised ||
    rating() < 2 ||
    level(p) > 2 ||
    boostedNow('Scout')
  ) {
    warning.visible = false
    return false
  }
  const d = dist(cop, p)
  if (!warning.visible && d < 14 && d > 3 && time > (cop.nextScan || 0) && exposedToScan(cop, p)) {
    warning.visible = true
    warning.position.set(p.x, 0.17, p.z)
    cop.lock = time + 1.15
    tone(840)
  }
  if (!warning.visible) return false
  warning.scale.setScalar(1 + Math.max(0, cop.lock - time) * 0.6)
  cop.g.children[4].rotation.x = 1.6
  if (time >= cop.lock) {
    warning.visible = false
    cop.nextScan = time + 3.5
    if (
      p !== lure &&
      Math.hypot(warning.position.x - p.x, warning.position.z - p.z) < 2.7 &&
      (host!==hero || jump < 1.4) &&
      exposedToScan(cop, p)
    ) {
      damageHull(12, 'Police patrol scan',hero,cop)
      energy = Math.max(0, energy - 18)
      flash('#ff2255')
      tip('Patrol drain • Jump or leave the red ring')
    }
  }
  return true
}
let shotShape, orbShape
const shotColors = new Map()
function projectile(item,dx,dz) {
  if(item.id==='rocket'){
    const g=meteor()
    g.rotation.y=Math.atan2(dx,dz)
    return g
  }
  if (item.id==='pulse') return new T.Mesh(pulseGeo,pulseMat)
  if (item.id==='prism') return new T.Mesh(prismGeo,prismMat)
  if (!shotColors.has(item.id)) shotColors.set(item.id,new T.MeshBasicMaterial({color:item.color}))
  shotShape ??= new T.BoxGeometry(.13,.13,1)
  orbShape ??= new T.BoxGeometry(.43,.43,.43)
  const g = new T.Mesh(item.lob ? orbShape : shotShape,shotColors.get(item.id))
  g.rotation.y = Math.atan2(dx,dz)
  if (!item.lob) g.scale.z = item.id==='sniper' ? 3 : .8
  return g
}
function detonate(b) {
  const freeze = b.item.id==='frost'
  const rocket=b.item.id==='rocket'
  const floor=rocket?Math.max(0,b.y-1.35):b.floor
  if(rocket)fx.fireball(b,floor+.65)
  waveTime = time
  wave.material.color.setHex(b.item.color)
  wave.position.set(b.x,floor+.17,b.z)
  fx.burst(b,floor+.35,b.item.color)
  fx.spray(b,floor+.3,b.item.color,28)
  motion.kick((freeze?.2:.65)*(1-T.MathUtils.smoothstep(dist(b,player()),4,26)))
  music.contact(freeze?'beam':'blast',nearVolume(b,40),stereoPan(b))
  alarm(b,20)
  if (freeze && witnessed(b)) crime(12)
  for (const o of bots) {
    if (o===host || o.inDoor || o.fall || (o.cop&&!o.active) || (o.gang&&!o.resolve) ||
        Math.abs(level(o)-floor)>1.5 || dist(o,b)>=6.8 || !unobstructed(b,o,floor+1.25)) continue
    if (freeze) {
      fights.cancel(o)
      o.dazed=time+5
      policeHit(o)
      fx.burst(o,floor+1,b.item.color)
    } else {
      const force=6/Math.max(.25,dist(o,b))
      knock(o,(o.x-b.x)*force,(o.z-b.z)*force)
    }
  }
  if (!freeze) {
    blastCars(b,floor,rocket?8:6.8,rocket?8:6,true)
    blastLooseObjects(b,floor,rocket?8:6.8,rocket?25:19,b)
    if(rocket)blastStreet(b,floor,128)
  }
}
const augmentedBlade={id:'talons',melee:true,delay:.39,reach:3.35,force:4,cost:2,color:0xefbc83}
function clearRoomBolts(){
  for(let i=bolts.length-1;i>=0;i--){
    if(!bolts[i].roomSite)continue
    scene.remove(bolts[i].g)
    bolts.splice(i,1)
  }
}
function roomPursuitTarget(){
  return jade?host:originalInside?hero:null
}
function fireInterior(source,target){
  const gap=dist(source,target)
  if(gap<.15)return
  const dx=(target.x-source.x)/gap,dz=(target.z-source.z)/gap
  const y=source.network?source.g.position.y:level(source)+1.4
  const g=projectile(arsenal[0],dx,dz)
  g.position.set(source.x,y,source.z)
  scene.add(g)
  bolts.push({x:source.x,z:source.z,dx,dz,y,g,age:0,floor:level(source),
    dy:(level(target)+1.25-y)/gap,speed:19,range:11,roomSite:inside,enemy:source})
  fx.spray(source,y,0xff784d,4,dx,dz)
  music.contact('pulse',.56,stereoPan(source))
}
function roomImpact(b,from){
  const next={x:b.x,z:b.z,altitude:b.floor}
  if(b.roomSite!==inside || !roomSystems.floor(next) || !roomSystems.line(from,next))return true
  const candidates=b.enemy?[host,roomPursuitTarget()]:roomSystems.targets()
  for(const o of candidates){
    if(!o || o===host&&!b.enemy || o===b.enemy || o.defeated || o.fall || dist(o,b)>.68)continue
    const height=o.network?o.g.position.y:level(o)+1.25
    if(Math.abs(height-b.y)>(o.network ? .38 : 1.04))continue
    if(b.enemy){
      if(o===hero&&jade&&host!==hero)return true
      if(o!==host && time<bodySafeUntil)return true
      damageHull(b.enemy.network?12:10,b.enemy.network?'Security turret bolt':'Indoor police bolt',o,b.enemy)
      if(o!==host)bodySafeUntil=time+.55
      motion.kick(.42,b.dx,b.dz)
      flash('#f75046')
      music.contact('hit',.68)
    }else{
      const amount=b.item?.id==='sniper'?58:b.item?.id==='laser'?36:25
      roomSystems.wound(o,amount,b.item?.id==='coil')
    }
    return true
  }
  return false
}
function attack(melee, pointer = false, cursor = aim) {
  if(jade?.exposed())return tip('Unarmed Core • Q a nearby robot')
  if (job?.launch || derby || (host.machine && (!host.turret || melee)) || cupSession || job?.course || street.active() || sprint || match) return
  if (ride && (melee || ride.flying || ride.altitude)) return
  if (boarding || boot || film || (inside&&!roomSystems.state()) || scan || panel.open || host.fall) return
  // Only keep the last tap at the end of recovery. Never shorten the cooldown.
  if (time < attackAt) {
    if (attackAt - time <= .08)
      pendingAction = { melee, pointer, cursor, source: player(), equipped: data.equipped }
    return
  }
  pendingAction = null
  if (host.turret && (outageAt(host)||host.linkOffline>time)) return tip('Turret offline • Restore grid power')
  const item = melee ? (data.block.socket==='Talons'?augmentedBlade:null) : host.turret ? arsenal[0] : armory.current() ||
    (jade&&data.jade.step>=8?{...arsenal[0],delay:.16,speed:45,range:32,color:0x58ecff}:null)
  if (ride && !carEmitter()) return tip('Equip Pulse, Prism, Spark or Comet first • I / Loadout')
  if (!melee && !item) return tip('Unarmed • Right click to punch • I for gear')
  if(inside && !melee && !item.melee && (item.lob || !item.shot || item.id==='rocket'))
    return tip('Use a sidearm or melee weapon indoors')
  const mod=item && !host.turret && data.block.mods?.[item.id]
  const cost=mod==='Cell'?Math.max(1,Math.floor(item.cost*.75)):item?.cost||0
  if (item && energy < cost && item.id !== 'blackout') return tip('Need ' + cost + ' energy')
  if (item?.melee) melee=true
  if (item && !melee && !item.shot && !item.lob) {
    if (!cast(item)) return
    energy -= item.cost
    attackAt = time + 0.8
    strikeFacing = {actor:host,yaw:upperHeading() ?? host.g.rotation.y}
    attackTime = time
    attackLeft = data.activeHand === 'left'
    return
  }
  const source = player()
  const shotY = level(source) + (ride ? 1.8 : host.turret ? 2.45 : 1.35 + jump)
  const scoped=!!item&&scopeActive()&&!melee
  const range=scoped?opticRange(item):item?.range
  if(!pointer&&melee&&canAimOnFoot())trackPointer()
  const point=!pointer&&host.turret?null:cursor??(scoped?scopeCenter:null)
  const {x,y,z,distance}=aimDirection(pointer,point,melee||item?.shot?shotY:undefined,melee)
  const yaw=Math.atan2(-x,-z)
  if(host.turret)host.g.rotation.y=yaw
  strikeFacing=ride?null:{actor:host,yaw}
  const swing=melee?swings.begin(host,x,z,item,time,shotY-.3):null
  multiplayer.strike(source,x,z,swing?.slash.reach??Math.min(35,range||35),
    q=>swing ? swing.slash.includes(q)&&Math.abs(q.y-level(source)-jump)<1.5&&unobstructed(source,q,shotY)
      : (y!==undefined || Math.abs(q.y-level(source)-jump)<2)&&lineOpen(source,q,.1),shotY,y)
  const prism = item?.id === 'prism'
  attackAt = time + (item?.delay ?? (melee ? 0.52 : prism ? 0.62 : 0.27))*(mod==='Flux'?.78:1)*(ride?.emitterMount && !melee ? .82 : 1)
  if(jade&&melee&&data.jade.mod==='samurai')attackAt=time+(attackAt-time)*.7
  attackTime = time
  attackLeft = !!item && data.activeHand === 'left'
  const defending=host.turret&&fieldJobs.current()?.bot===host
  if(inside){
    if(!melee&&mod!=='Hush')roomSystems.alarm(16)
  }else if(!defending){
    const radius=melee ? 9 : mod==='Hush'?7:24
    alarm(source,radius)
    factions.noise(source,radius)
  }
  if (melee) {
    punchTime = time
    energy -= item?.cost || 0
    const {slash,chain}=swing
    if(inside){
      music.contact('swing')
      for(const o of roomSystems.targets()){
        if(o!==host && !o.defeated && slash.includes(o) && roomSystems.line(host,o))
          roomSystems.wound(o,item?34:27,!item||item.id==='baton')
      }
      return
    }
    const inSwing=o=>slash.includes(o)&&Math.abs(level(o)+(o.tumble?.lift||0)-level(host)-jump)<1.5&&unobstructed(host,o,slash.y)
    if(chain){
      music.contact('beam',.48)
      if(chain===3){motion.kick(.38);attackAt=time+.62}
    }
    music.contact('swing')
    for (let o of bots) {
      if (o === host || !storyPresent(o) || o.inDoor || o.fall || o.defeated || (o.gang && !o.resolve) || (o.cop && !o.active && !o.returning) ) continue
      if (inSwing(o)) {
        motion.kick(.42,z*sn-x*cs,x*sn+z*cs)
        const force=(chain===3?9:item?.force??3)*(1+data.block.strength*.08)*(jade&&data.jade.mod==='torq'?1.5:1)
        knock(o, x * force, z * force)
        if (item?.id==='baton') o.dazed=time+6
        if (item) fx.burst(o,level(o)+1,item.color)
        if (has('Feedback')) energy = Math.min(100, energy + 12)
      }
    }
    for (let o of props)
      if (o.rigid.isActive()&&inSwing(o)) pushCargo(o,x*7,z*7,host)
  } else {
    energy -= cost
    // Project the recoil onto the locked street axes. Aim and physics
    // have already been resolved before the visual impulse starts.
    motion.kick(item.lob || item.id==='sniper' || item.id==='rocket' ? .43 : prism ? .32 : .21, z*sn-x*cs, x*sn+z*cs)
    music.contact(item.lob || item.id==='sniper' || item.id==='rocket' ? 'charge' : item.id==='laser' || item.id==='coil' || prism ? 'beam' : 'pulse')
    const flame=item.id==='flarecaster'
    const affected=flame?new Set():null
    if(flame)music.contact('flare')
    const angles=flame ? [-.25,-.12,0,.12,.25] : prism ? [-.24,0,.24] : item.id==='carbine' ? [0,-.045,.045] : [0]
    for (const [index,angle] of angles.entries()) {
      const dx = x * Math.cos(angle) - z * Math.sin(angle)
      const dz = z * Math.cos(angle) + x * Math.sin(angle)
      const g = projectile(item,dx,dz)
      if (y !== undefined) g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(dx,y,dz))
      const delay=item.id==='carbine'?index*.09:0
      g.visible=!delay
      scene.add(g)
      const b = {
        x: source.x, z: source.z, dx, dz, g, age: -delay, item,
        floor:level(source), startX:source.x,startZ:source.z,
        range:item.lob||item.id==='rocket' ? clamp(distance??range,item.lob?2:.1,range) : range,
        y: shotY, startY: shotY, dy: y,
        turret:host.turret, defending, affected, mod,
        car: ride, speed: ride ? 50 : item.speed ?? 25, roomSite:inside,
      }
      g.position.set(b.x, b.y, b.z)
      bolts.push(b)
    }
  }
}
function combat(dt) {
  if (pendingAction) {
    const action = pendingAction
    if (action.source !== player() || action.equipped !== data.equipped || host.fall || boarding || (inside&&!roomSystems.state()))
      pendingAction = null
    else if (time >= attackAt) {
      pendingAction = null
      attack(action.melee, action.pointer, action.cursor)
    }
  }
  if (ride || inside || host.machine) {
    bufferedJump = 0
    landingAge = 1
    takeoff = null
    airStep = false
    lift = jump = 0
    if(inside&&roomSystems.state()&&activeStrike()&&!host.fall){
      const punch=punchTime===attackTime
      strikePose(host,punch,(time-attackTime)/(punch ? .34 : .23),attackLeft)
      swings.tick(host,time,[],()=>{})
    }else swings.reset()
  } else {
    landingAge += dt
    if (host.fall || boarding) bufferedJump = 0
    jumpHeld += dt
    lift -= dt * (keys.has('Space') && lift > 0 && jumpHeld < 0.42 ? (has('Spring') ? 10 : 14) : 23)
    if(takeoff?.drift)move(host,takeoff.drift.x*dt,takeoff.drift.y*dt)
    const previous = jump
    jump = Math.max(0, jump + lift * dt)
    if(lift>0 && jump>previous){
      const height=jade?.exposed()?.85:1.66
      const from=previous+height,to=jump+height
      let ceiling=ceilingAbove(host.x,host.z,from,to,.24)
      for(const deck of deckSurfaces(host.x,host.z,.22)){
        const underside=deck.height-deckSlab(deck.route)
        if(underside>=from-.025 && underside<=to)ceiling=Math.min(ceiling,underside)
      }
      if(ceiling<Infinity){
        jump=Math.max(previous,ceiling-height-.025)
        lift=-.3
        music.contact('blocked',.42)
        fx.spray(host,ceiling-.09,0xbce7ed,7)
      }
    }
    if (takeoff && lift < 0) {
      if (vertical.land(host,previous,jump,vehiclesAndCargo)) {
        jump = 0
      } else if (!jump) {
        // At an edge only part of the footprint may overlap a wall. Resolve
        // locally along the contact normal, never rewind the jump.
        for(let i=0;i<6;i++){
          const hit=footContact(streetWorld,[],host,host.x,host.z,0,.48,true)
          if(!hit)break
          const d=hit.depth+.001
          place(host,host.x+hit.nx*d,host.z+hit.nz*d)
        }
      }
    }
    if (jump === 0) {
      const landed = takeoff && previous > 0
      if (landed) {
        landingAge = 0
        landingForce = clamp(-lift / 18, .25, 1)
        const wet=inWater(host)
        if(wet)fx.spray(host,.16,0x88dada,22)
        else fx.burst(host, level(host), 0x6df9ff)
        music.contact(wet?'wet':'land',landingForce)
        if (landingForce > .45) {
          motion.kick(landingForce * .56,0,-1)
          fx.impact(host,level(host)+.1,wet?0x9fe5ff:0xffe6af)
          fx.shockwave(host,level(host),1.2+landingForce*1.6,wet?0x88dada:0xc9a288,.38)
          fx.spray(host,level(host),0xab9d8e,Math.ceil(15*landingForce))
          for(const o of props){
            const d=dist(host,o)
            if(d>=1.55 || Math.abs(level(host)-level(o))>.5 || !lineOpen(host,o,.1))continue
            const f=4*landingForce*(1-d/1.55)/Math.max(.25,d)
            pushCargo(o,(o.x-host.x)*f,(o.z-host.z)*f,host)
          }
        }
      }
      takeoff = null
      lift = 0
      airStep = false
      if (landed && bufferedJump > 0) leap()
    }
    bufferedJump = Math.max(0, bufferedJump - dt)
    if (!host.fall) host.g.position.y = level(host) + jump
    if (jump > 0) {
      const wave=lift< -4&&!data.steady?Math.sin(time*19)*.69:0
      host.g.children[1].rotation.x = 0.74+wave
      host.g.children[3].rotation.x = -0.48-wave
      host.g.children[2].rotation.z = -1.05+wave
      host.g.children[4].rotation.z = 1.05+wave
    }
    if (landingAge < .18 && !host.fall && !data.steady) {
      // Stride restores the base pose each frame. Bend at the knees on contact.
      const bend = landingForce * (1 - landingAge / .18) ** 2
      host.g.children[0].position.y -= bend * .17
      host.g.children[5].position.y -= bend * .17
      for (const i of [1, 3]) {
        host.g.children[i].rotation.x += bend * .45
        host.g.children[i].children[1].rotation.x -= bend * .9
      }
    }
    const punch = punchTime===attackTime
    const duration = punch ? .34 : .23
    if (activeStrike() && !host.fall) strikePose(host,punch,(time-attackTime)/duration,attackLeft)
    swings.tick(host,time,fights.shots,b=>{
      fx.burst(b,1.3,0x70fff4)
      music.contact('blocked')
      tone(860)
    })
  }
  coil.tick(time)
  for (let i = bolts.length - 1; i >= 0; i--) {
    let b = bolts[i],
      done = false
    const lifetime=b.range ? b.range/b.speed : b.car ? .56 : 1.05
    const previousAge=Math.max(0,b.age)
    b.age += dt
    if (b.age<0) continue
    if (!b.g.visible) {
      b.g.visible=true
      music.contact('pulse',.74)
      if (b.car) { b.x=b.car.x; b.z=b.car.z }
    }
    const step=b.range ? Math.min(b.age,lifetime)-previousAge : dt
    const slices = Math.ceil(step * b.speed * 2.8)
    for (let k = 0; k < slices && !done; k++) {
      const nx = b.x + (b.dx * b.speed * step) / slices
      const nz = b.z + (b.dz * b.speed * step) / slices
      if(b.roomSite){
        const from={x:b.x,z:b.z,altitude:b.floor}
        b.x=nx
        b.z=nz
        b.y+=(b.dy??0)*b.speed*step/slices
        done=roomImpact(b,from)
        continue
      }
      if (b.item?.lob) {
        if (!free(nx,nz,.15)) { done=true; break }
        b.x=nx
        b.z=nz
        const phase=(previousAge+step*(k+1)/slices)/lifetime
        b.y=b.floor+.3+1.05*(1-phase)+11*phase*(1-phase)
        b.g.rotation.x=phase*9
        continue
      }
      const rocket=b.item?.id==='rocket'
      const flame=b.item?.id==='flarecaster'
      if(flame && Math.floor(Math.hypot(b.x-b.startX,b.z-b.startZ)/.48)!==Math.floor(Math.hypot(nx-b.startX,nz-b.startZ)/.48))
        fx.spray(b,b.y, k%2 ? 0xffc365 : 0xff6833,3,b.dx*2,b.dz*2)
      if(rocket&&Math.floor(Math.hypot(b.x-b.startX,b.z-b.startZ)/.9)!==Math.floor(Math.hypot(nx-b.startX,nz-b.startZ)/.9))
        fx.spray(b,b.y,0xff9d59,2,-b.dx*2,-b.dz*2)
      b.x=nx
      b.z=nz
      if (b.dy !== undefined) b.y += b.dy*b.speed*step/slices
      else if (b.turret) b.y=Math.max(1.35,b.y-0.42*b.speed*step/slices)
      // Grid pulses are intercepted by the clinic shield at its perimeter.
      if(b.defending){
        if(b.dy===undefined)b.y=b.startY
        done=fieldJobs.hit(b)
        continue
      }
      const clearTurret = !b.turret || Math.hypot(b.x-b.startX,b.z-b.startZ)>1
      if (b.y < 0 || (clearTurret && life.hit(b)) || destructibles.hit(b,rocket?48:flame?7:13) || sceneryHit(b) ||
          !clear(b.x,b.z,.1,b.y > 2.65,b.y)) {
        if(rocket){
          b.x-=b.dx*b.speed*step/slices
          b.z-=b.dz*b.speed*step/slices
        }
        done = true
        break
      }
      if (job?.chase && job.progress && b.car && b.y < 2.5 && dist(job.target, b) < 1.65) {
        done = true
        if (!job.shield) {
          job.shield = 1.4
          fx.burst(job.target, 1.8, 0x73ffff)
          music.contact('hit')
          if (--job.remaining === 0) {
            scatter(job.target, job.target, 0xffb122)
            motion.kick(.5)
            finishJob()
          }
        } else {
          fx.spray(b, b.y, 0x87edff, 6, -b.dx * 4, -b.dz * 4)
          if (time >= nextBlockSound) {
            music.contact('blocked')
            nextBlockSound = time + .18
          }
        }
        break
      }
      if (hunter.hit(b) || hitPatrol(b) || response.hit(b,time)) {
        done = true
        break
      }
      if (b.car||b.item?.shot) {
        const other = cars.find(c => {
          if (c === b.car || Math.abs(c.x - b.x) > 3 || Math.abs(c.z - b.z) > 3 ||
              Math.abs(level(c) + 1.8 - b.y) > 1.2) return false
          const local = c.rigid.getLocalPoint({ x: b.x, y: b.z })
          return Math.abs(local.x) < 1.1 && Math.abs(local.y) < 2.3
        })
        if (other) {
          if(flame){
            if(!b.affected.has(other)){
              b.affected.add(other)
              other.damage=Math.min(1,other.damage+.12)
              emergencies.ignite(other,true,false,'Ignited by weapons fire')
              fx.spray(other,level(other)+1.4,0xff984d,14)
              if(!policeHit(other))crime(10)
            }
            done=true
            break
          }
          hitCover(other,b,b.item?.id==="sniper"?1.65:1)
          const wear=rocket ? .27 : b.item?.id==='sniper' ? .17 : b.item?.id==='laser' ? .13 : .105
          other.damage=Math.min(1,other.damage+wear*(other.reinforced ? .68 : 1))
          other.g.children[0].scale.z=1-.12*other.damage
          if(other.damage>=1&&!other.responding&&!other.tool)explode(other,'Power cell ruptured by weapons fire')
          if(b.mod==='Arc'){
            other.disabled=time+2.5
            fx.spray(other,level(other)+1.2,0xa6eafd,14)
          }
          if (other.responding) other.jammed = time + 1.5
          other.dangerUntil = time + 6
          fx.burst(b, b.y, 0x73ffff)
          if(!policeHit(other))crime(10)
          done = true
          break
        }
      }
      for (let o of bots) {
        if (o === host || !storyPresent(o) || (b.turret && o===hero) || o.inDoor || o.fall || o.defeated || (o.gang && !o.resolve) || (o.cop && !o.active && !o.returning) || Math.abs(b.y - level(o) - 1.2) > 1.45) continue
        const proximity=dist(o,b)
        if(proximity<2.1 && proximity>=.83 && o.g && !o.machine && !o.cop && !o.gang &&
           !o.aid && !o.hero && o!==job?.rider && !(o.flinchUntil>time) && lineOpen(o,b,.08)){
          o.flinchUntil=time+.26
          o.fear=Math.max(o.fear||0,time+2)
          o.fleeX=b.x
          o.fleeZ=b.z
          o.route=null
        }
        if (proximity < 0.83) {
          if(flame){
            if(!b.affected.has(o)){
              b.affected.add(o)
              o.scorchedUntil=time+3.2
              o.emberAt=time
              knock(o,b.dx*3,b.dz*3)
            }
            done=true
            break
          }
          if(b.item?.id==='coil'&&!o.machine){
            coil.strike(o,bots,host,time,q=>{
              fights.cancel(q)
              q.dazed=time+3.2
              fx.burst(q,level(q)+1.2,b.item.color)
            })
            music.contact('beam')
            if(!policeHit(o))crime(12)
            done=true
            break
          }
          const force=b.item?.id==='sniper'?8:rocket?6:2
          knock(o, b.dx * force, b.dz * force)
          if(b.mod==='Arc'&&!o.machine){
            o.dazed=Math.max(o.dazed||0,time+4.5)
            fx.burst(o,level(o)+1,0xa6eafd)
          }
          if (b.item?.id==='laser' && !o.machine) continue
          done = true
          break
        }
      }
      if (!done)
        for (let o of props)
          if (o!==host && cargoContact(o,b)) {
            hitCover(o,b)
            done = true
            break
          }
    }
    b.g.position.set(b.x, b.y, b.z)
    if (b.item?.id==='laser') {
      b.g.scale.z=Math.hypot(b.x-b.startX,b.y-b.startY,b.z-b.startZ)
      b.g.position.set((b.x+b.startX)/2,(b.y+b.startY)/2,(b.z+b.startZ)/2)
    }
    if (done && !job?.chase) fx.spray(b, b.y, 0xffbb60, 5, -b.dx, -b.dz)
    if (done || (b.range ? b.age >= lifetime : b.age > lifetime)) {
      if (b.item?.lob||b.item?.id==='rocket') detonate(b)
      scene.remove(b.g)
      bolts.splice(i, 1)
    }
  }
}
function gameplayPointer(e){
  if (doorScene || doorWipe || guide.touring || photo || shutdown || caves.active || railTrip || bus.active() || cupSession ||
      sprint || match || boot || film || panel.open || scan || e.target!==renderer.domElement)return false
  // Queued clicks keep their original coordinates even if the pointer moves.
  aim=new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  return true
}
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch')gameplayPointer(e)
})
window.addEventListener('pointerout',e=>{if(!e.relatedTarget){aim=null;host.aimYaw=undefined}})
window.addEventListener('pointerdown', (e) => {
  if(!gameplayPointer(e))return
  if(e.button===1){
    e.preventDefault()
    if(!panel.open&&!film&&!scan&&!ride) {
      armory.pack.switchHand()
      tip(data.activeHand+' • '+(armory.current()?.name||'Unarmed'))
    }
  }else if(e.button===0||e.button===2)attack(e.button===2,true)
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
const weather = cityWeather()
const weatherZone=p=>{
  const index=regions.indexOf(regionAt(p.x,p.z))
  return index<0?regions.length:index
}
const weatherAt=p=>weather.read(weatherZone(p))
const roadSlip=p=>weatherAt(p).slip
const stormBolt=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xc9d9ff,fog:false}))
stormBolt.frustumCulled=stormBolt.visible=false
scene.add(stormBolt)
let thunderUntil=0
function strikeGrid(p){
  const site=nearest(life.sites,p,s=>dist(s,p)>9&&dist(s,p)<47&&s.cool<=time&&!life.faults.has(s))
  const outage=life.breakGrid(site,'storm')
  const at=outage?site:{x:p.x+22,z:p.z-16}
  stormBolt.geometry.setFromPoints([
    new T.Vector3(at.x+3,29,at.z-2), new T.Vector3(at.x-1,20,at.z),
    new T.Vector3(at.x+2,15,at.z+1), new T.Vector3(at.x-.8,7,at.z),
    new T.Vector3(at.x,1.8,at.z),
  ])
  thunderUntil=time+.17
  music.contact('thunder',nearVolume(at,65),stereoPan(at))
  if(outage){
    fx.spray(site,1.6,0xc3deff,24)
    tip('Lightning hit the grid • Local blackout')
  }
  return outage
}
const drawTrails=lightTrails(scene)
function update(dt, playerDt = dt) {
  if (shutdown) return
  if(health<=0)return showShutdown()
  if(host!==hero && shellHealth<=0)return breakLink()
  if(checkControlPower())return
  if(countRace(dt))return
  if(derby?.launch){
    if(ride!==derby.car)return stopDerby()
    if(advanceStart(derby.launch,dt)){
      delete derby.launch
      derby.goUntil=time+.85
    }
    return
  }
  fatalHit = ''
  lethalHit=null
  if(!sprint && !cupSession)bridgeTick(dt)

  if (sprint)
    return runSprint(
      dt,
      held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
    )
  time += dt
  roofLife(dt)
  blockLife.tick(dt)
  if(railTrip)railFrame(dt)
  const lightning=weather.tick(dt,weatherZone(player()),!inside&&!railTrip&&!cupSession&&!job?.course&&!street.active())
  radio.tick(dt, job)
  if (payoutTime > 0) {
    payoutTime = Math.max(0, payoutTime - dt)
    const reward = $('payout')
    reward.hidden = !payoutTime
    reward.style.opacity = String(Math.min(1, payoutTime * 3))
    reward.style.transform = data.steady ? '' : 'translateY(' + Math.round(10 * (payoutTime / 1.35) ** 4) + 'px)'
  }
  tipTime -= dt
  stun -= dt
  if (tipTime <= 0) $('message').textContent = ''
  const recharge = .75 + (talon.battery ? .5 : 0) +
    (data.block.coffee > data.block.clock ? 1 : 0) + (has('Reserve') ? .5 : 0)
  energy = Math.min(100, energy + dt * recharge)
  const oldHealth = health,
    oldHeat = heat
  if (host.role === 'Medic' && shellHealth>0) shellHealth = Math.min(65, shellHealth + dt * 3)
  let p = player(),
    u = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
    v = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
  if(scopeActive())u=v=0
  if (ride?.canFly && !ride.flying && ride.altitude && !landingClear(ride.landingRoof)) {
    ride.flying = true
    tip('Landing interrupted • Clear the pad')
  }
  if (ride) {
    ride.pilotBoost = !job?.vehicle && has('Slipstream')
    if (
      drivePower(
        ride,
        dt,
        v < 0 && !boarding && !ride.burning,
        keys.has('Space'),
        held('ShiftLeft', 'ShiftRight'),
        time,
        lastImpact,
      )
    )
      music.boost()
  }
  if (host.role === 'Parcel trike' && host.cargo) {
    const speed = (host.boost > time ? 15 : 10) * (has('Mag drive') ? 1.3 : 1)
    trike(host.rigid, u * cs + v * sn, v * cs - u * sn, speed, keys.has('Space'), dt)
  } else if (host.rail) {
    driveTrain(host.rail,u||-v,keys.has('Space'),dt)
    host.x=host.rail.driver.x
  } else if (host.roof) {
    liftControl(host,keys.has('Space')?0:-v,dt,tone)
    if (host.passenger) hero.altitude=hero.g.position.y=host.altitude
    else if (onPad(host.roof,hero.x,hero.z) && Math.abs(level(hero)-host.altitude)<.05) linkLift(host,hero)
  } else if (host.turret && !outageAt(host)) {
    host.g.rotation.y-=u*dt*2.7
  }
  tether.tick(dt, host, keys.has('KeyU') && !ride && !inside && !jump && !boarding && !cupSession && !sprint && !host.fall)
  const conditions=weatherAt(p)
  const slip=ride && !inside && !cupSession ? conditions.slip : 0
  simulate(dt, ride, host, -v, u,
    (keys.has('Space') && (!host.cargo || host.role==='Parcel trike')), !!cupSession, slip, roadSlip)
  if(ride && !ride.flying && !ride.altitude){
    if(ride.landingRoof){
      ride.platform=ride.landingRoof
      ride.landingRoof=null
      music.contact('land',.55)
    }
    ride.liftSpan=undefined
  }
  waterContact(ride,dt)
  if(ride?.pontoons && !level(ride) && Math.abs(ride.speed)>2 &&
    waterDepth(ride.x,ride.z)>0 && time>=(ride.wakeAt??0)){
    ride.wakeAt=time+.13
    const rear=ride.rigid.getWorldPoint({x:0,y:2.1})
    fx.spray({x:rear.x,z:rear.y},.08,0xa5deed,5,Math.sin(ride.angle),Math.cos(ride.angle))
  }
  if (!cupSession) yard.update(dt, ride, job?.course || street.active(),
    boarding ? 0 : held('BracketRight') - held('BracketLeft'))
  if(ride && job?.course && job.index && !(job.goUntil>time) && raceContact(job,ride,dt)>1.5){
    fx.spray(ride,level(ride)+.6,0xffcb59,7)
    music.contact('crash',.35)
  }
  tires(ride, dt, conditions.rain > .08 && !inside, level(p))
  if (cupSession) {
    if (ride === talon) animateTalon(ride, time)
    if (job.air) {
      ops.tick(dt, job, { p, ride, host, inside })
      if (job.phase === job.rings.length) return practiceResult(true)
      if (job.phase && (job.limit -= dt) <= 0) return practiceResult(false)
      return
    }
    if (cupSession.trial != null) return testDrive.tick(dt, time, ride, null)
    routeCheckpoint()
    if (cupSession && job.index) {
      if (job.recording) recordDrive(job, ride, raceTime(job))
      if ((job.limit -= dt) <= 0) results(job, false)
    }
    return
  }
  if (inside) {
    const plan=room.userData.plan
    const moving=!!plan.trip
    liftInside(plan, host, dt)
    if(moving&&!plan.trip)music.contact('lift-stop',.75)
    if(inside.id===6)blockLife.visitor(room,time)
  }
  const lostSupport=vertical.tick(dt, railTrip || inside || ride || jump || host.machine ? null : host, vehiclesAndCargo, host.roof,bots,host,(o)=>{
    fx.burst(o,.6,0xff8a36)
    music.contact('crash',.8)
    if(o===host||o===ride||o===hero)damageHull(42,'Elevator impact',o===hero?hero:host)
    if(o.type){o.damage=Math.min(1,o.damage+.45);o.shake=1}
    else if(o.rigid)pushCargo(o,6,3,host)
    else startFall(o,4,1)
  },(o,speed)=>{
    const strength=Math.min(1,speed/17)*(1-T.MathUtils.smoothstep(dist(o,p),3,23))
    if(strength<.12)return
    music.contact(o.type?'crash':'land',strength)
    motion.kick(.75*strength,0,-1)
    fx.spray(o,level(o)+.12,0xb7a088,Math.ceil(24*strength))
    if(o.type && speed>11)impactChips(o,level(o)+.35,0,0,false,level(o))
  })
  if(lostSupport==='drop')dropFromSupport(host)
  if(inside && host.role==='Weaver'){
    const pace=(held('ShiftLeft','ShiftRight')?10:6)*dt/Math.max(1,Math.hypot(u,v))
    const dx=u*cs+v*sn,dz=v*cs-u*sn
    walkInside(room.userData.plan,host,dx*pace,dz*pace,room.position.x)
    if(u||v){
      host.yaw=Math.atan2(-dx,-dz)
      host.phase+=pace
    }
  } else if (host.machine && !host.spec && !host.cargo) {
    const airborne = host.air
    machines.control(host, dt, u, v, sn, cs, held('ShiftLeft', 'ShiftRight'), time, has('Mag drive'))
    if(host.carrying)harness.follow(host,dt)
    if (airborne && !host.air) {
      fx.burst(host, level(host), 0x51e9eb)
      if(host.carrying){
        music.contact('land',.85)
        motion.kick(.35)
        for(const o of props){
          const d=dist(host,o)
          if(d>.05&&d<3.6&&o.rigid.isActive()&&Math.abs(level(o)-level(host))<.5&&lineOpen(host,o,.12)){
            const force=(3.6-d)*2/d
            pushCargo(o,(o.x-host.x)*force,(o.z-host.z)*force,host,.26)
          }
        }
      }
    }
  } else if (!railTrip && !host.machine && !ride && !boarding) {
    const swimming=inWater(host)
    let speed = swimming ? canSwim(host) ? T.MathUtils.lerp(3.9,2.9,waterDepth(host.x,host.z)) : 1.65 : jade?.exposed()?8.8:jade?.heavy()?3.4:
        (time < dashUntil ? 21 : held('ShiftLeft', 'ShiftRight') ? (heat || fights.gang.length ? 6.35 : 8) : 4.65) *
        (boostedNow('Courier') ? 2 : host.role === 'Courier' ? 1.4 : 1),
      f = (speed * playerDt) / Math.max(1, Math.hypot(u, v))
    let x = u * cs + v * sn,
      z = v * cs - u * sn
    const oldX = host.x, oldZ = host.z, phase = host.phase
    if(slide && (swimming || slide.actor!==host || time-slide.start>=.52 || host.fall || jump || inside))slide=null
    if(slide){
      x=slide.x
      z=slide.z
      speed=10.4-14*(time-slide.start)
      f=speed*playerDt
    }
    if (!host.fall && (u || v || slide)) move(host, x * f, z * f,.48,speed)
    const dx=host.x-oldX,dz=host.z-oldZ
    const distance = Math.hypot(dx, dz)
    if(distance>.001 && !host.fall)host.g.rotation.y=Math.atan2(-dx,-dz)
    stride(host, distance > .001 ? speed : 0, dt)
    if(slide){
      const bend=Math.sin(Math.PI*(time-slide.start)/.52)
      host.g.children[0].rotation.x=-bend*.9
      host.g.children[0].position.y-=bend*.6
      host.g.children[5].position.y-=bend*.9
      host.g.children[1].rotation.x=bend*1.35
      host.g.children[3].rotation.x=bend*.92
      host.g.children[3].children[1].rotation.x=-bend*1.95
    }
    if (!swimming && inWater(host) && distance > .001) {
      fx.spray(host,.13,0x88dada,14,-x,-z)
      music.contact('wet',.7)
    }
    if (!jade?.exposed()&&!jump && !host.fall && distance > .001 && Math.floor(phase / Math.PI) !== Math.floor(host.phase / Math.PI)) {
      const wet = swimming || (conditions.rain > .08 && !inside)
      music.contact(wet ? 'wet' : level(host) > 0 ? 'metal' : 'step', speed >= 9 ? 1 : .65)
      if (!inside && (wet || speed >= 9))
        fx.spray(host, level(host), wet ? 0x81dfff : 0xfdbd72, wet ? 4 : 2, -x, -z)
    }
  }
  chassisWaterContact(dt)
  machines.animate(dt, time, p, host)
  post.tick(time, host)
  repairs.tick(time, host)
  network.tick(time, host, tracing() && !inside)
  survey.tick(dt, host, surveying() && !inside && !railTrip)
  streamCrowd(p, host, job?.rider,scopeActive()?100:60)
  trips.tick(time,dt,p,host,job?.rider,inside,railTrip)
  life.tick(time, dt, p, host, job?.rider, inside)
  if(lightning)strikeGrid(p)
  if(!cupSession && !job?.course && !sprint && !match)destructibles.tick(dt,p)
  emergencies.tick(time, dt, p, ride, inside,
    !railTrip && freeRoaming() && !street.status() && !encounters.current() && !match,
    !!job?.course || street.active() || !!match)
  motorists.tick(dt, time, p, host, inside)
  clinics.tick(dt, time, host, ride, jump, job?.onboard ? job.rider : null, inside)
  encounters.tick(dt, time, p, !emergencies.fires.size && freeRoaming() && !street.status())
  updateReleasedBodies(dt,p)
  for (let o of bots) {
    if (!o.g || o.machine || o.inDoor || o.linkRecovery || o.defeated || assaultedOfficers.has(o)) continue
    // Clear the lifting span during the warning, then wait behind the gates.
    if (drawbridge.closing && o.step && !o.cop && o !== host && o !== job?.rider &&
        !o.aid && !o.fall && !o.altitude && onFreight(o.x,o.z,2.4)) {
      if (Math.abs(o.z-102)<7.4) life.advanceWalker(o,0,o.z<102?-1:1,3.8,dt)
      else stride(o,0,dt)
      continue
    }
    if(o===hero&&host.carrying)continue
    if(o!==host && o.upper?.cab){stride(o,0,dt);continue}
    if (o === job?.rider) {
      if (!job.onboard) {
        stride(o, 0, dt)
        o.g.rotation.y = Math.atan2(o.x - p.x, o.z - p.z)
        o.g.children[3].rotation.x = 2.55 + 0.45 * Math.sin(time * 8)
        job.target.x = o.x
        job.target.z = o.z
      }
      continue
    }
    if (o !== host && !o.aid && o.fear > time && !o.fall && !(o.dazed > time) && o.deck === undefined) {
      if (o.step) flee(o, dt)
      else {
        // Stationary contacts protect their heads without abandoning quest locations.
        stride(o, 0, dt)
        o.g.children[0].rotation.x = -0.36
        o.g.children[2].rotation.z = -2.2
        o.g.children[4].rotation.z = 2.2
        o.ducking = true
      }
      continue
    }
    if (o.ducking) {
      o.ducking = false
      stride(o, 0, dt)
    }
    if (o !== host && (o.talk > time || o.dazed > time)) {
      stride(o, 0, dt)
      o.g.children[3].rotation.x = 1.8 + 0.6 * Math.sin(time * 8)
      continue
    }
    if (o !== host && !o.fall && o.step && o.deck === undefined) {
      if (life.walk(o, dt, p)) continue
      const {x,z}=o
      let nx = o.x,
        nz = o.z
      const direction = o.walkAngle ?? (o.axis === 'x' ? Math.PI / 2 : 0)
      nx += Math.sin(direction) * o.step * dt
      nz += Math.cos(direction) * o.step * dt
      if (!ride && dist(o, host) < 2.6 && !host.deck && !inside) {
        const d = dist(o, host) || 0.1
        const nudge = dt * (2.6 - d) * 2.3
        nx += ((o.x - host.x) / d || 0.5) * nudge
        nz += ((o.z - host.z) / d || 0.5) * nudge
      }
      if (clear(nx, nz, 0.32)&&(!o.ambient||roadEdge(nx,nz)>.25)) {
        o.x = nx
        o.z = nz
      } else if(!(o.patrolTurnAt>time)){
        o.step*=-1
        o.patrolTurnAt=time+.38
      }
      o.g.position.set(o.x, 0, o.z)
      if (dist(o, p) < 37) walkStride(o,x,z,dt)
    }
  }
  if (railTrip) return
  street.tick(dt, time, ride, job, !!encounters.current() || !!heat || !!outageAt(p))
  animateTalon(talon, time)
  ops.tick(dt, job, { p, ride, host, inside })
  radioQuest.update(dt, p, job, ride, inside, bots, host)
  if (job?.chase) pursue(job, ride, dt)
  hunter.tick(dt, data.chapter, p, level(p) + jump,
    !inside && !job && !pin && !following() && !tracing() && !surveying() && !cupSession && !street.active() &&
    !host.machine && !host.upper && !ride?.flying && !fights.gang.length && !radioQuest.performing() &&
    (data.chapter === 2 ? !needsCourier() && dist(p,circuit)>6 : data.chapter === 4 && dist(p,studio)>6))
  sideStories.tick(p)
  if(jade&&!scan&&!film)jade.tick(dt)
  if(inside && roomSystems.state()){
    const authorized=host===jade?.crew.detective||host===jade?.crew.vane||(host.role==='Officer'&&disguised)
    roomSystems.tick(dt,host,authorized,roomPursuitTarget())
  }
  combat(dt)
  boardFrame(dt)
  routeCheckpoint()
  if(job?.recording && job.index && ride)recordDrive(job,ride,raceTime(job))
  checkSearch(p)
  reactToTraffic(dt, p)
  police(dt, p)
  separateWalkers(dt,p)
  if(!fights.gang.length)crownBattle=false
  if (oldHeat > 0 && heat === 0 && has('Rebound')) health = Math.min(100, health + 20)
  if (health < oldHealth && has('Plating')) health += (oldHealth - health) * 0.25
  if (data.ending === 'Duet' && health < oldHealth) health += (oldHealth - health) * 0.3
  if(health<oldHealth){
    // Show effective damage after mitigation, even for simultaneous impacts.
    const hits=recentDamage.filter(h=>h.at===time)
    const raw=hits.reduce((sum,h)=>sum+h.amount,0)||1
    let remaining=oldHealth
    for(const hit of hits){
      hit.before=remaining
      hit.amount*=Math.min(1,(oldHealth-health)/raw)
      remaining-=hit.amount
      if(remaining<=0){
        lethalHit=hit
        fatalHit=hit.cause
        break
      }
    }
  }
  if (health <= 0) return showShutdown()
  if(host!==hero && shellHealth<=0)return breakLink()
  if(checkControlPower())return
  if (job && !(job.handoffUntil>time) && (!job.course || job.index) && (job.limit -= dt) <= 0) {
    const expired = job
    job = null
    if (expired.chase) menu('Drone escaped', expired.type + ' • No payout', [['Car chases', chaseMenu]])
    else if (expired.course) results(expired, false)
    else if (expired.wire) {
      pin = sites[1]
      tip('Signal lost • Return to the bolt to retry')
    } else if (expired.op !== undefined)
      menu('Signal lost', expired.type + ' timed out. Your completed contracts are safe.', [
        [
          'Retry',
          () => {
            pin = null
            job = ops.start()
          },
        ],
      ])
    else tip('Job expired')
  }
  checkParcel()
  if (pin?.call) {
    const { call } = pin
    if (emergencies.calls.has(call) && !call.done) {
      pin.x = call.x
      pin.z = call.z
    } else if (!life.casualties.has(call) && !life.faults.has(call)) pin = null
  }
  fieldJobs.tick(dt)
  factions.tick(dt,{...factionState(),door:inside?streetExit(inside):null})
  derbyTick(dt)
  if (pin && pin!==derbyArena && pin!==encounters.current() && !pin.factionRoute && !pin.field && !pin.mystery && !pin.local && !pin.shiftCase && !landmarks.includes(pin) && dist(origin(), pin) < (busStops.includes(pin) ? busBoardingRange : sites.includes(pin) ? 2.85 : 4)) {
    pin = null
    tip('Waypoint reached')
  }
}
const vehiclesAndCargo = [...cars, ...props]
const destructibles=destructibleSites({
  scene, props, bodies:vehiclesAndCargo, reserved:reservedFrontage, fx, tip, lineOpen,
  anchors:[landmarks[12],landmarks[11],landmarks[25],landmarks[5],circuit,den],
  near:(a,b,radius)=>dist(a,b)<radius,
  sound:(kind,o)=>music.contact(kind,nearVolume(o,42),stereoPan(o)),
  blast(site){
    fx.fireball(site,.72)
    fx.shockwave(site,.07,8,0xff8844,.58)
    music.contact('blast',nearVolume(site,44),stereoPan(site))
    motion.kick(.88*nearVolume(site,25))
    blastCars(site,0,8,7.4)
    blastLooseObjects(site,0,8,24,site)
    blastRobots(site,0,7)
    blastStreet(site,0,155)
  },
})
const harness=rollerLift(hero,{vertical,bodies:vehiclesAndCargo,tip,fx,tone,guide})
const fieldJobs=createFieldJobs(data,{
  menu,tip,earn,fx,guide,vehiclesAndCargo,tether,hero,cars,machines:machines.machines,devices,railLinks,
  available:()=>!job&&!heat&&!cupSession&&!street.active()&&!sprint&&!match&&!boarding&&!fights.gang.length,
  state:()=>({host,ride,inside,jump,grounded:!ride&&!inside&&!jump&&!boarding&&!host.fall&&!host.upper,
    held:keys.has('KeyE'),busy:job||cupSession||street.active()||sprint||match||!pin?.field}),
  link:bot=>takeControls(bot,true),dark:outageAt,
  say:(line,who)=>radio.play(null,[who||(jade?'TWEAK':'PIP'),line]),
  campaign:()=>!!jade,brief:showMissionBrief,visible:(o,y,r)=>gameplayView.contains(o.x,y,o.z,r),
  impact:()=>{motion.kick(.38);music.contact('crash',.55)},
  pin:p=>{pin=p},unpin:p=>{if(pin===p)pin=null},
})
const factionState=()=>({
  p:host,time,clock:data.block.clock,
  grounded:!ride&&!inside&&!jump&&!boarding&&!host.fall&&!host.upper&&!host.air&&!host.machine&&level(host)<1,
})
const factions=createFactions(data,[landmarks[12],landmarks[11],landmarks[25]],{
  menu,tip,save,move,dark:outageAt,
  restriction:()=>jade&&data.jade.step<4 ? 'Meet Tweak at Wrench-Monkey’s first' :
    job||heat||fieldJobs.current()||cupSession||street.active()||sprint||match||boarding||fights.gang.length ?
      'Finish the current activity and clear your Heat first' : '',
  brief:showMissionBrief,
  pin:p=>{pin=p},
  unpin:p=>{if(pin===p)pin=null},
  wanted:()=>heat>0,
  heat:crime,
  recharge:()=>{energy=100;music.contact('pay');tip('Crew socket • Link fully charged')},
  reward:(cash,cred)=>{blockLife.gain(cred);earn(cash)},
  disable:(guard,p)=>{guard.resolve=1;knock(guard,guard.x-p.x,guard.z-p.z)},
  engage(o,p,dt,i,holding){
    if(holding){
      fights.cancel(o)
      guardExit(o,p,dt,4+i*1.6)
      return
    }
    if(fights.engage(o,p,{time,dt,p,jump,ride},i===0))return
    const next=chasePoint(o,p,time)
    const d=dist(o,next)
    const {x,z}=o
    if(d>.7){
      move(o,(next.x-o.x)*dt*3.4/d,(next.z-o.z)*dt*3.4/d)
    }
    walkStride(o,x,z,dt)
  },
  release:o=>fights.release(o),
  cease:o=>fights.release(o),
  disturb:p=>{alarm(p,19);slowTrafficNear(p);music.contact('short',.65)},
})
let derby
const derbyArena=(()=>{
  for(const anchor of [landmarks[11],landmarks[12],circuit]){
    for(let i=0;i<64;i++){
      const angle=i*Math.PI/8,r=14+Math.floor(i/16)*8
      const center={x:anchor.x+Math.cos(angle)*r,z:anchor.z+Math.sin(angle)*r}
      if(!clear(center.x,center.z,3))continue
      const starts=Array.from({length:8},(_,j)=>{
        const a=j*Math.PI/4
        return {x:center.x+Math.cos(a)*10,z:center.z+Math.sin(a)*10}
      }).filter(p=>clear(p.x,p.z,2.7)&&lineOpen(center,p,1.7)&&!cars.some(c=>dist(c,p)<4)&&!props.some(o=>dist(o,p)<3))
      if(starts.length>=4)return {...center,name:'Foundry derby',starts:starts.slice(0,3)}
    }
  }
})()
let derbyNeedsReset=false
const derbyEntrants=(derbyArena?.starts||[]).map((point,i)=>{
  const angle=Math.atan2(point.x-derbyArena.x,point.z-derbyArena.z)
  const rival=vehicle(point.x,point.z,'Apex',angle)
  attachBody(rival)
  Object.assign(rival,{derbyEntry:true,taken:true,tuned:true,top:15,name:'Derby rival '+(i+1),derbyBay:{...point,angle}})
  vehiclesAndCargo.push(rival)
  return rival
})
function resetDerbyLineup(){
  const p=player()
  const visible=(o,y)=>gameplayView.contains(o.x,y+1,o.z,5)
  if(dist(p,derbyArena)<70 || derbyEntrants.some(c=>dist(p,c)<55 || visible(c,level(c)) || visible(c.derbyBay,0) ||
      c.towed || c.burning || cars.some(other=>!other.derbyEntry&&dist(other,c.derbyBay)<4)))return
  for(const c of derbyEntrants){
    const bay=c.derbyBay
    c.rigid.setTransform({x:bay.x,y:bay.z},-bay.angle)
    c.rigid.setLinearVelocity({x:0,y:0})
    c.rigid.setAngularVelocity(0)
    c.angle=c.g.rotation.y=bay.angle
    c.speed=c.damage=c.shake=c.immersion=c.disabled=0
    c.deck=undefined
    c.supportY=0
    c.exploded=false
    c.g.children[0].scale.z=1
    place(c,bay.x,bay.z)
  }
  derbyNeedsReset=false
}
const gateRing = new T.Mesh(
  new T.RingGeometry(3.55, 3.8, 24),
  new T.MeshBasicMaterial({ color: 0xffe449, side: T.DoubleSide }),
)
gateRing.rotation.x = -Math.PI / 2
scene.add(gateRing)
const ring = new T.Mesh(
  new T.RingGeometry(0.87, 0.94, 36),
  new T.MeshBasicMaterial({ color: 0x51ffff, side: T.DoubleSide }),
)
ring.rotation.x = -Math.PI / 2
scene.add(ring)
let headingMark
const rainGeo = new T.BufferGeometry()
const drops = new Float32Array(980 * 3)
for (let i = 0; i < drops.length; i += 3) {
  drops[i] = Math.random() * 50 - 25
  drops[i + 1] = Math.random() * 26
  drops[i + 2] = Math.random() * 50 - 25
}
const updateRain = weatherField(rainGeo, drops.length / 3, true)
const rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({ color: 0xa5ccff, transparent: true, opacity: 0.23, depthWrite: false }),
)
const flakeBuffer = new T.BufferGeometry()
const updateFlakes = weatherField(flakeBuffer, 420)
const flakes = new T.Points(
  flakeBuffer,
  new T.PointsMaterial({ size: 2, transparent: true, opacity: 0.72, depthWrite: false }),
)
rain.frustumCulled = flakes.frustumCulled = false
scene.add(rain, flakes)
const guidance = new T.InstancedMesh(
  new T.ConeGeometry(0.36, 0.95, 4),
  new T.MeshBasicMaterial({ color: 0xffcf27, transparent: true, opacity: 0.96 }),
  20,
)
guidance.frustumCulled = false
guidance.count = 0
scene.add(guidance)
let directions = [],
  nextRoute = 0,
  routeTarget = null,
  routeDriver = null,
  routeEnd = null,
  routeJoin = null,
  routeCursor = 0
function joinDirections(p, clearance, reach) {
  let best = null
  let distance = reach
  for (let i = Math.max(0, routeCursor - 2); i < Math.min(routeCursor + 4, directions.length - 1); i++) {
    const a = directions[i], b = directions[i + 1]
    const dx = b.x - a.x, dz = b.z - a.z
    const lengthSq = dx * dx + dz * dz
    if (!lengthSq) continue
    const along = T.MathUtils.clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / lengthSq, 0, 1)
    const join = { x: a.x + dx * along, z: a.z + dz * along }
    const offset = dist(p, join)
    if (offset >= distance || !routeLineOpen(p, join, clearance, !!ride)) continue
    distance = offset
    best = { ...join, index: i + 1 }
  }
  return best
}
function updateDirections(p, t) {
  if (!t || inside || scan || (t.deck !== undefined && (!job?.course || job.index)) || level(p) > 0) {
    directions = []
    routeTarget = routeJoin = null
    return
  }
  const clearance = ride ? 1.5 : 0.5
  const reach = ride ? 5 : 3.2
  const destination=entrancePoint(t)
  routeJoin = joinDirections(p, clearance, reach)
  if (routeTarget !== t || routeDriver !== p ||
      (time >= nextRoute && (!routeJoin || !routeEnd || dist(destination, routeEnd) > 4))) {
    directions = pathTo(p, destination, !!ride, null, Infinity, !host.machine&&fieldJobs.crossing())
    nextRoute = time + (ride ? 0.22 : 0.35)
    routeTarget = t
    routeDriver = p
    routeEnd = { x: destination.x, z: destination.z }
    routeCursor = 0
    routeJoin = joinDirections(p, clearance, reach)
  }
  if (routeJoin) routeCursor = routeJoin.index
}
const guidanceMatrix = new T.Matrix4()
const guidanceRotation = new T.Euler(Math.PI / 2, 0, 0, 'YXZ')
function navigate(p, t) {
  guidance.count = 0
  updateDirections(p, t)
  if (!routeJoin) return
  // Space the arrows along the route itself. Moving the player only changes
  // which arrows are visible, never their world positions or headings.
  const gap = 2.9
  const lead = ride ? 4 : 1.55
  let walked = 0
  let start = 1.6
  for (let i = 1; i < directions.length; i++) {
    const a = directions[i - 1], b = directions[i]
    const length = dist(a, b)
    if (i === routeCursor) start = walked + dist(a, routeJoin) + lead
    if (i >= routeCursor && length > .01) {
      guidanceRotation.y = Math.atan2(b.x - a.x, b.z - a.z)
      const first = 1.6 + Math.max(0,Math.ceil((Math.max(start,walked)-1.6)/gap))*gap
      for (let mark = first; mark < walked + length && mark <= start + 35; mark += gap) {
        const f = (mark - walked) / length
        const x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f
        if (Math.hypot(x - p.x, z - p.z) < lead) continue
        guidanceMatrix.makeRotationFromEuler(guidanceRotation)
        guidanceMatrix.setPosition(x, .28, z)
        guidance.setMatrixAt(guidance.count++, guidanceMatrix)
      }
      if (walked + length >= start + 35) break
    }
    walked += length
  }
  guidance.instanceMatrix.needsUpdate = true
}
const drawAltitudeCues = altitudeCues($('altitude-cues'))
const drawEntrance=entranceView($('entrance-cue'))
const entrances=[...places,...stores,den]
const renderAnimation = steppedAnimation()
const renderDialogue = steppedAnimation()
const renderDoorway = steppedAnimation()
const alternateView = sceneView()

function drawActors(p, reach, view) {
  for (const group of [vehiclesAndCargo, bots])
    for (const o of group)
      if (o.g)
        o.g.visible =
          !(jade&&o===hero&&host!==hero&&!host.carrying) &&
          (!cupSession || o === ride) &&
          !(job?.onboard && job.rider === o) &&
          !(o === host && ride && !boarding) &&
          (!o.cop || o.active || o.returning) &&
          storyPresent(o) &&
          o.journey?.phase!=='express' &&
          (dist(p, o) < reach || view.contains(o.g.position.x,o.g.position.y+1,o.g.position.z,4))
  caches.forEach((o, i) => {
    o.g.visible = !cupSession && !data.found.includes(i) &&
      (dist(o, p) < 44 || view.contains(o.x,o.g.position.y,o.z,2))
    o.g.position.y = 1 + 0.2 * Math.sin(time * 2)
    o.g.rotation.set(0.7, time, 0.7)
  })
}

function draw(dt = 0, teach = true) {
  if(film)guidance.count=0
  else if(!shutdown)navigate(player(), railTrip?null:goal())
  let p = shutdown?.target||player()
  fx.update(
    dt,
    time,
    p,
    inside,
    scan,
    jump,
    ride,
    following() ? phone.goal() : null,
    phone.reader,
    !!outageAt(phone.reader),
  )
  encounters.draw(p,time,freeRoaming())
  drawTrails(ride,time,cupComplete(data)&&!data.trailsOff)
  follow(dt, p)
  gameplayView.update(camera)
  streamCrowd(p, host, job?.rider, scopeActive()?100:60)
  // Prefetch beyond the projected corners, including the offset of high
  // objects from their ground footprints and the current driving lead.
  const reach=Math.hypot(camera.right,camera.top*1.4)+Math.hypot(focus.x-p.x,focus.z-p.z)+scopeOffset.length()+18
  vertical.draw(p, time, jump, reach)
  clinics.draw(p, time, !!inside || !!cupSession || !!sprint)
  showDeck(p, reach)
  const train = inside && room.userData.plan.train
  if (train) train.position.x = Math.sign(time % 14 - 7) * Math.max(0, Math.abs(time % 14 - 7) - 2) ** 2 * 1.84
  localProps(p, time, outageAt, reach)
  cityMotion(time, p, reach)
  for(const o of bots){
    if(!o.g || o.machine || o.deck!==undefined || o.inDoor || o.upper || o.fall || o.passenger || (o===host && (jump || ride)))continue
    if(o.bridgeHeight || (o.z>88 && o.z<116)){
      o.bridgeHeight=0
      if(o!==host)for(const [r,span] of crossings){
        if(Math.abs(o.x-deckX(r,o.z))<=span.width/2+span.walk) o.bridgeHeight=deckHeight(o.z,r)
      }
      o.g.position.y=o.bridgeHeight
    }
  }
  if(inWater(host)&&!host.fall){
    const depth=waterDepth(host.x,host.z)
    const sink=floodedChassis?.actor===host ? Math.min(1,floodedChassis.elapsed/floodGrace) : 0
    host.g.position.y=canSwim(host) ? depth*(-.66+.07*Math.sin(time*4)) : (host.machine ? .29 : 0)-depth*.36-sink*1.1
  }
  for (const car of cars) if (car.bike) car.riderModel.visible = car === ride || (!!car.step && !car.visit)
  drawBusStops(p)
  airService.draw(time, p, !!shutdown || !!cupSession || !!inside, reach)
  drawLandmarks(landmarks,p,!!inside || !!cupSession || !!sprint,time,reach)
  payroll.draw(onShift() && !inside && !cupSession,time)
  yard.draw(p, cupSession || inside, boarding || job?.course || street.active())
  radioQuest.draw(p, time, job)
  drawActors(p, Math.max(49,reach), gameplayView)
  const subjectY=p.g?.position.y ?? (level(p)+jump)
  const conditions=weatherAt(p)
  let doorway=null
  const revealAllowed=!film&&!inside&&!ride&&!scan&&!shutdown&&!doorScene&&!doorWipe&&!boarding&&!railTrip&&!bus.active()&&
    !sprint&&!cupSession&&!photo&&subjectY<.3
  if(revealAllowed){
    const objective=goal()
    doorway=entrances.includes(objective)&&dist(objective,p)<38?objective:
      nearest(entrances,p,o=>dist(entrancePoint(o),p)<13 && (!host.machine || host.role==='Weaver'&&places.includes(o)))
  }
  const entrancePrompt=doorway?action():undefined
  const doorReveal=drawEntrance(camera,p,doorway,entrancePrompt||'',tr)
  cull(scopeActive()?{x:p.x+scopeOffset.x,z:p.z+scopeOffset.y}:p,vista,dt,subjectY,camera,inside?null:p,
    conditions.haze,weather.read(0).flakes,doorReveal)
  fadeCover(inside?null:p,subjectY,dt,camera)
  if (!inside && !cupSession && !scan) {
    for(const o of bots)if(o.g?.visible && time<o.scorchedUntil && time>=o.emberAt){
      o.emberAt=time+.14
      fx.spray(o,o.g.position.y+1,0xffab5b,5)
    }
    for(const c of cars){
      if(c.damage>=.44 && !c.burning && c.g.visible && dist(c,p)<32)
        fx.steam(c,time,level(c)+1.55,1.58)
    }
    for (const o of props) {
      if (!o.spec || !o.g.visible || dist(o, p) > 24) continue
      const active = o.readyAt - time
      if (o.role === 'Noodle cart') fx.steam(o, time)
      if (o.role === 'Jukebox' && (active>3 || o.visitor?.journey?.phase==='browse')) o.g.children[0].rotateZ(Math.sin(time*13)*.09)
      if (o.role === 'Road beacon' && active > 2 && !(o.blink > time)) {
        fx.spray(o, 1.58, o.spec.color, 3)
        o.blink = time + .38
      }
    }
  }
  const region = regionAt(p.x, p.z)
  rain.material.opacity = conditions.rain
  rain.visible = conditions.rain > .01 && !inside
  flakes.visible = conditions.flakes > .01 && !inside
  flakes.material.opacity=conditions.flakes
  stormBolt.visible=!inside && time<thunderUntil && !data.steady && !reducedMotion?.matches
  if (flakes.visible) {
    flakes.material.color.set(region.color)
    updateFlakes(camera, drops, time, region === regions[0], region === regions[1])
  }
  if (rain.visible) updateRain(camera, drops, time)
  // Refresh after follow so a stationary cursor still tracks through pans,
  // zoom changes, and camera turns after leaving a vehicle.
  if(aim && canAimOnFoot() && !activeStrike())trackPointer()
  const heading=upperHeading()
  if(heading!==null){
    if(!activeStrike())host.g.children[5].rotation.y=0
    if(!headingMark){
      const shape=new T.BufferGeometry()
      shape.setAttribute('position',new T.Float32BufferAttribute([-.17,.94,0, .17,.94,0, 0,1.27,0],3))
      // A prop at the edge of the ring can otherwise hide just the tip.
      headingMark=new T.Mesh(shape,new T.MeshBasicMaterial({
        color:ring.material.color,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false
      }))
      headingMark.renderOrder=901
      ring.add(headingMark)
    }
    headingMark.rotation.z=heading
  }
  if(headingMark)headingMark.visible=heading!==null
  ring.visible = !film && !shutdown && !ride && !railTrip
  ring.position.set(p.x, 0.09 + level(p), p.z)
  const showCore = jade?.exposed()
  ring.scale.setScalar(showCore ? .68 : 1)
  ring.material.depthTest = !showCore
  ring.renderOrder = showCore ? 900 : 0
  const race = job?.course && job.index && !inside ? standings(job, p) : null
  const linedUp=job?.launch&&ride?standings(job,ride).ghosts.slice(0,2).map((ghost,i)=>{
    const lane=i===0?-2.65:2.65
    return {...ghost,x:ride.x+Math.cos(ride.angle)*lane,z:ride.z-Math.sin(ride.angle)*lane,angle:ride.angle}
  }):null
  drawGhosts(linedUp||race?.ghosts, p, job?.vehicle ? ride : null)
  drawFlags(p,camera,time,!job && !inside)
  drawPursuit(job, time, inside || cupSession)
  drawRaceGate(job?.course && !inside ? job : null, p)
  if (scan) scanFrame(dt)
  gateRing.visible = (!!job?.course || !!job?.chase || job?.op === 1) && !inside
  if (gateRing.visible) {
    const goal = job.target
    gateRing.position.set(goal.x, level(goal) + 0.2, goal.z)
    gateRing.rotation.z = time
  }
  if (!data.echo && witness !== host && !witness.fall && !witness.ducking) {
    witness.g.children[0].rotation.z = 0.22
    witness.g.children[3].rotation.x = 1.9 + 0.43 * Math.sin(time * 5)
  }
  animateShards()
  jade?.appearance(film?.age)
  pixels.lighting(data.enhanced,inside?null:cityLights,p,rain.visible?conditions.rain:0,time,level(p)+jump)
  emergencies.draw(p, inside || cupSession || sprint)
  if(shutdown)shutdown.pose(shutdown.steady?1.4:animationTime(shutdown.elapsed),camera)
  const render = () => renderCover(() => pixels.draw(scene, camera, inside ? null : life.faults, null, foreground, doorReveal))
  if (shutdown || scan) render()
  else if (doorScene) renderDoorway(doorScene.elapsed,[host],[],[],render)
  else renderAnimation(time, bots, cars, props, heading===null ? render : () => renderUpperBody(host.g,heading,render),activeStrike()?null:host)
  if(shutdown)return shutdown.resetPose()
  life.draw(p, camera, scan || cupSession || (!inside && jade && data.jade.step===0), !!inside)
  if (scan) inspector.render(dt)
  drawAltitudeCues(camera, p, [...vehiclesAndCargo, ...bots.filter(o => o.toss)], ride ? 0 : jump, !!(inside || scan || film || railTrip))
  hud(race,entrancePrompt,dt)
  if(teach)guideFrame(dt)
}
// Render static roads once. The minimap only needs the area around the player.
const atlas = document.createElement('canvas')
atlas.width = atlas.height = 2048
const atlasContext = atlas.getContext('2d')
atlasContext.translate(1024, 1024)
atlasContext.scale(1024 / limit, 1024 / limit)
drawDistricts(atlasContext)
const playerPulse=()=>data.steady || reducedMotion?.matches ? 0 : Math.floor(time*5)%4
const busMapColor='#ffd582'
// Outpost counters and bus boarding points can be a single atlas pixel apart.
// On the region map, a short stem connects the bus symbol to the actual stop.
const busMapPoint=(stop,local)=>local?stop:{x:stop.x+44,z:stop.z}
function map(canvas, full = false, local = false, centerOn = null) {
  let ctx = canvas.getContext('2d',full ? undefined : {willReadFrequently:true}),
    size = canvas.width,
    center = size / 2,
    p = origin(),
    scale = size / (full ? (local ? 490 : mapSpan) : 105)
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(center, center)
  ctx.fillStyle = '#060e20'
  ctx.fillRect(-center, -center, size, size)
  if (!full) ctx.rotate(yaw)
  ctx.scale(scale, scale)
  if (!full || centerOn) ctx.translate(-(centerOn||p).x, -(centerOn||p).z)
  ctx.drawImage(atlas, -limit, -limit, limit * 2, limit * 2)
  function dot(point, color, radius) {
    radarMarker(ctx,point,color,radius*scale)
  }
  function label(point, value, color, plate = false) {
    const {x,z}=mapPixel(ctx,point)
    ctx.save()
    ctx.resetTransform()
    ctx.font=canvasPixelFont(8)
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    if(plate){
      const width=Math.ceil(ctx.measureText(value)?.width ?? 8)+4
      ctx.fillStyle='#061127'
      ctx.fillRect(x-Math.floor(width/2),z-5,width,10)
    }
    ctx.fillStyle=color
    ctx.fillText(value,x,z)
    ctx.restore()
  }
  function playerMarker(){
    const at=full?mapPixel(ctx,p):{x:center,z:center}
    if(!full)radarPulse(ctx,at.x,at.z,playerPulse())
    radarArrow(ctx,at.x,at.z,(full?0:yaw)-(ride?.angle ?? host.g.rotation.y))
  }
  function garageMarker(){
    const at=garageDoor()
    if(full || dist(at,p)<54)label(at,'H','#f1adff',true)
  }
  function busMarkers(){
    for (const stop of busStops) {
      const {x,z}=mapPixel(ctx,busMapPoint(stop,local))
      if(x<0 || z<0 || x>=size || z>=size)continue
      const at=mapPixel(ctx,stop)
      ctx.save()
      ctx.resetTransform()
      ctx.fillStyle=busMapColor
      if(!local)ctx.fillRect(at.x,at.z,Math.max(1,x-at.x),1)
      ctx.fillStyle='#061127'
      ctx.fillRect(x-4,z-4,9,9)
      ctx.fillStyle=busMapColor
      ctx.fillRect(x-3,z-3,7,6)
      ctx.fillRect(x-2,z+3,1,1)
      ctx.fillRect(x+2,z+3,1,1)
      ctx.fillStyle='#061127'
      ctx.fillRect(x-2,z-2,5,2)
      ctx.restore()
    }
  }
  if(full&&!local){
    for(const site of jade?.mapSites ?? [])radarMarker(ctx,site,'#edae7d',2,true)
    for(const stop of [...destinations,...fieldStops]){
      radarMarker(ctx,stop,'#071321',2.5)
      radarMarker(ctx,stop,stop.color,1.5)
    }
    const target=goal()
    if(target){
      ctx.strokeStyle='#ffe454'
      ctx.lineWidth=1/scale
      ctx.setLineDash([2/scale,1/scale])
      ctx.beginPath()
      ctx.moveTo(p.x,p.z)
      ctx.lineTo(target.x,target.z)
      ctx.stroke()
      radarMarker(ctx,target,'#ffe454',2.4,true)
    }
    busMarkers()
    garageMarker()
    playerMarker()
    ctx.restore()
    return
  }
  for (let route of routes) {
    const span=crossings.get(route)
    const color=route===160 && drawbridge.closing ? '#ff394f' : span?.color ?? (route === 0 ? '#29aec6' : '#be569d')
    const points=[]
    for (let z = span?88:25; z <= (span?116:189); z += 2) points.push({x:deckX(route,z),z})
    radarLine(ctx,points,color)
  }
  for(const line of railLines){
    radarLine(ctx,[{x:line.start,z:line.z},{x:line.end,z:line.z}],line.color)
    for(const stop of line.stops){
      dot(stop,line.color,full?4.6:1.9)
      dot(stop,'#101632',full?2.3:.85)
    }
    const train=service(line,time)
    dot({x:train.x,z:line.z},'#ffffff',full?2.5:1.35)
  }
  if(full) for(const s of landmarks){
    dot(s,'#111f28',local?3.4:5)
    dot(s,runs.done(s.id)?'#74968a':'#ffe0a6',local?2.3:3.4)
  }
  multiplayer.map(dot)
  for(const craft of airService.fleet)if(pool.owns(craft))dot(craft,'#7dedff',full?5:2)
  const venueColors=['#ff965b','#ff5281','#52bdff','#ae82ff','#7e94ff','#fa6','#ff81d1','#60fcbb']
  const venueIcons=['R','+','M','C','P','A','K','$']
  for(const venue of places){
    if(venue.front && (full || dist(venue,p)<=58))
      label(venue.block,venueIcons[venue.id],venueColors[venue.id])
  }
  for(const shop of stores){
    if(full || dist(shop,p)<=58)label(shop,shop.mark,shop.color,true)
  }
  if(!local){
    for(const site of destinations)dot(site,site.color,2.8)
    for(const stop of fieldStops)dot(stop,stop.color,2.4)
  }
  sites.forEach((s, i) => {
    if (radioQuest.ready(i)) dot(s, radioQuest.done(i) ? '#44fff4' : '#ff4a99', full ? 4 : 1.75)
  })
  for (let i = 0; i < villages.length; i++)
    dot(villages[i], data.visits.includes(i) ? '#6a7b94' : '#fff79a', full ? 6 : 2)
  for (const o of post.drops)
    if (!data.mail.includes(o.i) && (full || host.role === 'Kite')) {
      dot(o, '#ffb835', full ? 5 : 2.6)
      dot(o, '#371339', full ? 2.5 : 1.2)
    }
  for (const site of markets) {
    dot(site, data.cups.includes(site.club) ? '#ffef64' : '#61ffde', full ? 5 : 1.75)
    dot(site, '#201436', full ? 2.7 : 0.85)
  }
  if (!full) for (const o of addresses) if (dist(p, o) < 53) dot(o, '#fbdf9c', 1.45)
  for (const c of emergencies.calls) {
    if (!c.done && c.kind === 'fire') dot(c, '#ff562c', full ? 6 : 3)
    if (!c.done && c.kind === 'road') dot(c, '#ffbc49', full ? 5 : 2)
    if (c.flight) dot(c.flight, '#9dffff', full ? 4 : 2)
  }
  for (const o of life.casualties) dot(o, '#7affe3', full ? 5 : 2.6)
  for (const node of life.sites) {
    const outage = life.faults.has(node)
    if (outage || (!full && dist(node, p) < 48)) {
      if (outage) dot(node, '#ff315839', 32)
      dot(node, outage ? '#ff3e54' : '#ffb237', full ? 6 : 2)
    }
  }
  function accessMark(x,z,icon,color) {
    label({x,z},icon,color,true)
  }
  for (const s of clinics.sites) accessMark(s.x,s.z,'✚',data.clinics[s.name]==='sold'?'#777e92':data.clinics[s.name]?'#54ffcd':'#ffc248')
  for (const r of roofs) accessMark(r.x, r.z, '↕', data.rooftops.includes(r.id) ? '#91a5bd' : '#ffd356')
  for (const s of stairs) accessMark(s.x, s.foot, '▟', '#58ffe0')
  if (ride?.tool === 'drill') for (const s of yard.ore) {
    if (yard.uncut(s)) dot(s, '#ffc54e', full ? 6 : 2.5)
  }
  for (const craft of [...airService.fleet, ...yard.fleet,raceTaxi,personalBike,personalSkiff]) if (craft.rigid && ride !== craft && pool.owns(craft)) dot(craft, craft.light || "#ffcc66", full ? 4 : 1.85)
  for (const c of airService.publicFleet) if (ride !== c && dist(c,c.home)>6) dot(c,c.light,full?4:1.85)
  for (const lot of [...airService.lots,...airService.roofLots]) accessMark(lot.x,lot.z,'P',airService.parked(lot).length ? '#68ffff' : '#868aaa')
  if (ownsTalon() && ride !== talon) dot(talon, '#51ffff', full ? 4 : 1.85)
  if (search) dot(search, '#ff31583d', 24)
  if (!data.echo) dot(witness, '#66ff9a', full ? 4 : 1.9)
  if (host.role === 'Scout') {
    const range = boostedNow('Scout') ? 100 : 32
    caches.forEach((cache, i) => {
      if (!data.found.includes(i) && dist(cache, p) <= range) dot(cache, '#68ffbe', full ? 5 : 2.7)
    })
  }
  if (!full) {
    for (const o of [...props,...devices]) if (dist(p,o)<52 && canLink(data,o)) dot(o,'#efaa67',1.25)
    for (const o of machines.machines)
      if (dist(p, o) < 52) dot(o, { Kite: '#ffab28', Weaver: '#ff56ce', Roller: '#aaff37' }[o.role], 1.7)
    for (const o of cars) if (dist(p,o)<53 && o!==ride)
      dot(o, o.priority ? '#ff3158' : o.type==='Patrol' ? '#5e9cff' : o.type==='Taxi' ? '#ffbf35' : '#7893b3', o.priority ? 2.4 : 1)
    for (const m of response.mechs) if (m.active) {
      dot(m, m.dazed>time ? '#77d5fa' : '#ffae4a', 3)
      dot(m, '#3a0c1b', 1.4)
    }
    if (warden.g.visible) dot(warden.g.position, '#ff72dc', 2.5)
    for (const o of fights.gang) if (o.resolve) dot(o,'#ff9126',2.5)
    if(!jade&&host!==hero)dot(hero,'#97ffea',3)
    for (let o of patrols) if (o.active && o !== host) dot(o, '#ff3158', 2)
  }
  const event = encounters.current()
  if(event && freeRoaming()){
    dot(event, event.color, full ? 8 : 3.2)
    dot(event, '#101632', full ? 4 : 1.5)
  }
  if (!job?.course && !cupSession && !sprint) mapFlags(ctx,starts,scale,full,yaw)
  if (job?.course) {
    const along=job.course[Math.max(0,job.index-1)].along
    radarLine(ctx,job.path.filter(point=>point.length>=along),'#ffb846')
    if (full && job.index)
      for (const ghost of standings(job, p).ghosts) if (!ghost.finished) dot(ghost, ghost.color, 5)
  }
  if (surveying()) survey.radar(ctx,dot,host,full)
  let t = goal()
  if (t) {
    updateDirections(p, railTrip ? null : t)
    if (t === routeTarget && routeJoin)
      radarLine(ctx,[routeJoin,...directions.slice(routeCursor)],'#ffe454',true)
    radarMarker(ctx,t,'#ffdd33',2.4,true)
  }
  if(full)busMarkers()
  garageMarker()
  playerMarker()
  ctx.restore()
  if(!full)inkRadar(ctx,size)
}
function cityMap(local = false, section = '', centered = false) {
  const opts = [
    [
      local ? 'Show outer regions' : 'City detail',
      () => cityMap(!local),
      ['map', local ? 'See outposts and bus stops' : 'Zoom in to see shops and venues'],
    ],
    ['Quests', quests, ['book', 'Review the story and choose a destination']],
  ]
  opts.push([
    'Power grid  /  ' + life.faults.size + ' offline',
    () => {
      const s = nearest(life.faults.size ? [...life.faults] : life.sites, origin())
      menu(
        'Block power  /  ' + (data.restarts || 0) + ' rescues',
        'Amber dots on the radar mark power junctions. Between jobs use E to siphon energy. Borrow a Weaver or Engineer to hide the theft. Red means a blackout. Reboot a failed grid before a technician arrives for ₡220 and 1 REP. A restart costs 25 link. Engineers or a nearby blue drum make it free.',
        [
          ['Track ' + s.name, () => (pin = s)],
          ...['Elevator','Pulse turret','Bascule bridge'].map(role=>{
            const device=nearest(devices,origin(),o=>o.role===role)
            return [role+'  /  L'+targetLevel(device),()=> {
              pin={x:device.x,z:device.z,name:role}
              tip(role+' • '+device.spec.hint)
            },['map',device.spec.hint,Math.round(dist(origin(),device))+' m']]
          }),
        ],
        'utility',
      )
    },
    ['bolt', 'Find a junction or restore power for ₡220'],
  ])
  const event = freeRoaming() && encounters.current()
  if(event) opts.push([
    'Nearby • '+event.name, ()=>pin=event, ['map',event.prompt+' • '+Math.round(dist(event,origin()))+' m'],
  ])
  opts.push(['District routes',runs.directory,['map','Seven neighborhoods • Press E at each stop',runs.total()]])
  opts.push(['Outer reaches', frontierGuide, ['map', data.discovered.length + '/' + destinations.length + '   ◆ ' + data.geodes.length + '/3']])
  const witnessSite = nearest(villages, origin(), (o) => !data.visits.includes(villages.indexOf(o)))
  if (witnessSite)
    opts.push([
      'Four witnesses • ' + data.visits.length + '/4',
      () => {
        pin = witnessSite
      },
      ['mail', 'Mark the next witness in ' + witnessSite.name],
    ])
  const remaining=relayMission.tracked()||relayMission.next()
  if (remaining)
    opts.push([
      'Lost Frequency  ' + data.signals.length + '/4',
      () => relayAvailable()?relayBrief(remaining,()=>cityMap(local)):destination(remaining),
      ['radio', relayMission.known()?'Open the relay briefing':'Locate the radio outpost'],
    ])
  if (!job || job.course)
    opts.push([
      'Night races',
      racing,
      ['flag', job ? 'Resume or withdraw from ' + job.type : 'Three courses • Race Zip and Rill', 'T'],
    ])
  if (!data.echo) opts.push(['Find Pip', findPip, ['home', 'Meet the tape mechanic near the garage']])
  if (job)
    opts.push(['Cancel job', () => (job = null), ['close', 'Abandon ' + job.type + ' without payment']])
  if (pin || relayMission.tracked()) opts.push(['Clear pin', () => {
    if(pin)pin=null
    else {relayMission.track(null);save()}
  }, ['close', 'Return to your previous route']])
  opts.push(['Shop directory',()=>directory(),['shirt','Weapons, mechanics and clothing']])
  const incidents = [...life.casualties, ...life.faults, ...emergencies.fires,
    ...[...emergencies.calls].filter(c=>!c.done && c.kind==='road')]
  const incidentName = o=>o.aid ? 'Street rescue' : life.faults.has(o) ? 'Blackout' : o.name
  opts.push(['Emergency dispatch',()=>menu('Emergency dispatch',
    incidents.length ? 'Use E near a fire to suppress it for 20 link. Engineers and Grid Medic vans can help for free.' : 'No emergency calls',
    [...incidents.map(call=>[incidentName(call),()=>{pin={x:call.x,z:call.z,name:incidentName(call),call}},
      ['map',incidentName(call),Math.round(dist(origin(),call))+' m']]),
      ['City detail',()=>cityMap(true)]], 'utility'),['radio','Emergency dispatch',String(incidents.length)]])
  const view = opts[0], questsButton = opts[1], gridButton = opts[2], dispatchButton = opts.at(-1)
  const isContext=o=>o[0].startsWith('Nearby') || o[0]==='Clear pin'
  const exploration=['District routes','Outer reaches','Shop directory']
  const mapGroups={
    'Places & transit':[...transitOptions(()=>cityMap(local,'Places & transit')), ...opts.filter(o=>exploration.includes(o[0]))],
    'Map missions': [questsButton,...opts.slice(3,-1).filter(o=>!exploration.includes(o[0])&&!isContext(o))],
    'City services':[gridButton,dispatchButton],
  }
  const shown=Object.hasOwn(mapGroups,section)?mapGroups[section]:[
    view,...opts.filter(isContext),
    ['Places & transit',()=>cityMap(local,'Places & transit'),['map','Bus stops, rail stations and shops']],
    ['Map missions',()=>cityMap(local,'Map missions'),['job','Track story leads and races']],
    ['City services',()=>cityMap(local,'City services'),['bolt','Power grid and emergency dispatch']],
  ]
  const hint = local
    ? 'Point at a stop or venue to identify it. Click to set a waypoint.'
    : 'Select a region for travel options. Click elsewhere to pin a route.'
  const regionLabels=local?'':[...regions,{name:jade?'NEW KOWLOON-7':'KAIRO',x:0,z:-70,color:'#91dadb',capital:true}]
    .map(region=>{
      const x=100*(region.x/mapSpan+.5), y=100*((region.z-58)/mapSpan+.5)
      return '<span class="region-map-label'+(region.capital?' capital':'')+'" style="--label-x:'+x+'%;--label-y:'+y+'%;--label-ink:'+region.color+'">'+
        tr(region.name)+'</span>'
    }).join('')
  menu(
    section || (local ? 'City map' : 'Region map'),
    '<div class="map-key"><button id="map-find-me" type="button">'+icon('scope')+' Find me</button><strong>◆ Route</strong>'+
    '<button id="map-garage" type="button" aria-label="'+garageName+'"><b aria-hidden="true">H</b> Find garage</button>'+
    '<button id="map-bus-stops" type="button" class="map-key-bus"><span class="map-bus-icon" aria-hidden="true"></span> Bus stops</button>'+
    (local?'<button id="map-rail-stations" type="button" class="map-key-rail">■ Rail stations</button><span class="map-key-place">■ Places</span><span class="map-key-race">⚑ Race</span>':'<span class="map-key-place">■ Outposts</span>')+'</div>' +
      '<div class="city-map-canvas"><canvas aria-label="District map" id="city" width="270" height="270"></canvas>'+
      regionLabels+'<span id="map-player-pulse" aria-hidden="true"><b id="map-you-label">You</b></span></div>' +
      '<div id="map-hint">' +
      hint +
      '</div>' +
      (local
        ? '<details class="map-details"><summary>Venue legend</summary>R Ramen · + Clinic · M Metro · C Circuit · P Precinct<br>A Arcade · K Karaoke · $ Market · W Armory · U Mechanic · T Clothing</details>'
        : ''),
    shown,
    'atlas',null,section?()=>cityMap(local):null,
  )
  const back=()=>cityMap(local,section,centered)
  $('map-find-me').onclick=()=>cityMap(true,'',true)
  const garage=garageDoor()
  const pinGarage=()=>{
    panel.close()
    pin={...garage,name:garageName}
    tip(garageName+' • Waypoint set')
  }
  $('map-garage').onclick=pinGarage
  $('map-bus-stops').onclick=()=>{panel.close();timetable(back)}
  if(local)$('map-rail-stations').onclick=()=>{panel.close();railGuide(back)}
  const canvas = $('city')
  const centerOn=centered&&local?origin():null
  map(canvas, true, local,centerOn)
  const pulse=$('map-player-pulse')
  const span=local?490:mapSpan, p=origin()
  const x=((p.x-(centerOn?.x||0))/span+.5)*100, z=((p.z-(centerOn?.z||0))/span+.5)*100
  pulse.hidden=x<0||x>100||z<0||z>100
  pulse.style.left=x+'%'
  pulse.style.top=z+'%'
  // The hover label and click target must agree, especially near overlapping markers.
  const markers = [
    ...incidents.map(o=>[o,incidentName(o),8]),
    ...bridgeControls.map(o=>[o,'Freight Bridge • '+drawbridge.phase,6]),
    ...platforms.map(s=>[s,s.line.name+' • '+s.name,6]),
    ...(event ? [[event,event.name,10]] : []),
    ...starts.map(s=>[s,guide.has('flags')?'Race • '+s.name:'?',local?9:18]),
    ...villages.map((o) => [o, 'Witness • ' + o.name, 14]),
    ...sites.flatMap((o, i) => (radioQuest.ready(i) ? [[o, 'Dead Air • ' + o.name, 7]] : [])),
    ...[...life.faults].map((o) => [o, 'Blackout • ' + o.name, 10]),
    ...markets.map((o) => [o, guide.has('puck')?'Puck League • ' + o.name:'?', 7]),
    ...post.drops.filter((o) => !data.mail.includes(o.i)).map((o) => [o, 'Kite mail • ' + o.title, 7]),
    ...stores.map(shop=>[shop,shop.name+' • '+shop.brand.kind,5]),
    ...(!data.echo ? [[witness, 'Pip • Last backup', 7]] : []),
    ...clinics.sites.map(s=>[s,s.name+' • Street clinic',5]),
    ...roofs.map(r=>[r,'Elevator • Roof +'+r.h+' m',6]),
    ...stairs.map(s=>[{x:s.x,z:s.foot},'Skyway stairs',6]),
    ...(ride?.tool === 'drill' ? yard.ore.filter(yard.uncut).map(s => [s, s.name, 9]) : []),
    ...[...airService.lots,...airService.roofLots].map(lot=>[lot,lot.name+(lot.roof?' +' + lot.roof.h+' m':''),7]),
    ...airService.publicFleet.filter(c=>c!==ride && dist(c,c.home)>6).map(c=>[c,c.type,5]),
    ...[...airService.fleet,...yard.fleet,raceTaxi,personalBike,personalSkiff].filter(c=>c.rigid&&c!==ride&&pool.owns(c)).map(c=>[c,pool.name(c),6]),
    ...(ownsTalon() && ride !== talon ? [[talon, 'Talon', 6]] : []),
    ...landmarks.map(s=>[s,s.name+' • '+s.task,local?4:6]),
  ]
  const locations = markers.map(([o]) => o)
  function landmarkLabel(site) {
    if(jade && site===landmarks[25])return 'Neon Pagoda • Lucky Eel Vault'
    if(jade && site===landmarks[5])return 'The Crimson Spire • Meridian Exchange'
    return site.name
  }
  function inspect(e) {
    const x = (e.offsetX / canvas.clientWidth - 0.5) * span+(centerOn?.x||0),
      z = (e.offsetY / canvas.clientHeight - 0.5) * span+(centerOn?.z||0)
    const point = { x, z }
    const stopHit=nearest(busStops,point,s=>{
      const marker=busMapPoint(s,local)
      return Math.abs(marker.x-(centerOn?.x||0))<span/2 && Math.abs(marker.z-(centerOn?.z||0))<span/2 &&
        dist(marker,point)<4.5*span/canvas.width
    })
    if(dist(garage,point)<4.5*span/canvas.width)
      return {garageHit:true,label:garageName+' • Foundry Circle'}
    if(stopHit)return {busStop:stopHit,label:'Night bus • '+stopHit.site+' • '+busStatus(stopHit)}
    if(!local){
      const campaign=jade&&nearest(jade.mapSites,point)
      if(campaign&&dist(campaign,point)<4.5*span/canvas.width)return {target:campaign,label:campaign.name}
      const stop=nearest([...destinations,...fieldStops],point)
      if(stop && dist(stop,point)<18)return {stop,label:stop.name+' • '+tr(stop.site||'Relay outpost')}
      const region=regions.find(r=>Math.abs(x-r.x)<95&&Math.abs(z-r.z)<44)
      if(region){
        const destination=destinations.find(d=>d.name===region.site)
        if(destination)return {stop:destination,label:region.name+' • '+destination.name}
      }
      return {point,label:district(point)+' • '+Math.round(dist(origin(),point))+' m'}
    }
    const nearby=nearest(landmarks,point)
    if(dist(nearby,point)<2.5)return {target:nearby,label:landmarkLabel(nearby)+' • '+nearby.task}
    const marker = nearest(locations, point)
    const hit = markers.find(([o, , radius]) => o === marker && dist(o, point) < radius)
    if (hit) return { target: hit[1]==='?'?{x:hit[0].x,z:hit[0].z,name:'?'}:hit[0],
      label: landmarks.includes(hit[0])?landmarkLabel(hit[0])+' • '+hit[0].task:hit[1] }
    const venue = nearest(places, point)
    if (dist(venue, point) < 20) return { target: venue, label: venue.name + ' • ' + district(venue) }
    return { point, label: district(point) + ' • ' + Math.round(dist(origin(), point)) + ' m' }
  }
  canvas.onmousemove = (e) => {
    const { stop, label } = inspect(e)
    $('map-hint').textContent = tr(label + (stop ? '' : ' • Click to pin'))
  }
  canvas.onmouseleave = () => ($('map-hint').textContent = tr(hint))
  canvas.onclick = (e) => {
    const { stop, busStop, target, label, point, garageHit } = inspect(e)
    if(garageHit)return pinGarage()
    panel.close()
    if (busStop) return trackBusStop(busStop)
    if (stop) return destination(stop)
    if (target) {
      if(landmarks.includes(target))return runs.regionMenu(target.region)
      if (incidents.includes(target)) pin = {x:target.x,z:target.z,name:label,call:target}
      else pin = target===event || sites.includes(target) || yard.ore.includes(target) || yard.fleet.includes(target) ? target : { x: target.x, z: target.z, name: label }
      return
    }
    const { x, z } = point
    if (!clear(x, z)) {
      const route = pathTo(origin(), point)
      if (!route.length) return tip('Open water • Select a pier or bridge')
      pin = route.at(-1)
      return
    }
    pin = { x: clamp(x, 3 - limit, limit - 3), z: clamp(z, 3 - limit, limit - 3) }
  }
}
function storyStep() {
  const target = goal()
  if (inside) {
    if (inside !== target || tracing() || needsCourier()) return 'Return to the door and press E to leave'
    if (host.altitude) return 'Follow gold to descend • Binoculars on balcony'
    return 'Approach the counter and press E'
  }
  if (ride?.flying && target && dist(player(),target)<15) return 'Press V to land before exiting'
  if (ride && target && dist(player(),target)<10) return 'Stop near the diamond • F to get out'
  if (tracing()) return network.instruction(host)
  if (host.machine) return 'Press R to return to Vale'
  if (needsCourier()) return 'Link to a courier with Q to open Circuit'
  if (data.chapter===0 && dist(player(),start)>6) return 'Follow gold to Ramen'
  if (data.chapter===3) return 'Follow gold to the precinct • E at the door'
  if (data.chapter===4) return 'Follow gold to Karaoke • E at the door'
  return story[data.chapter][2]
}
function combatHud() {
  const remote=!jade&&host!==hero
  const hit=lastHit && time-lastHit.at<1.6 ? lastHit : null
  const edge=$('hurt-edge'), report=$('hurt-report')
  const shellCritical=host!==hero&&shellHealth<=(jade?.heavy()?35:16)
  const critical=health<=25||shellCritical
  edge.hidden=!critical&&!hit
  report.hidden=!hit&&!critical
  if(critical&&!hit){
    edge.style.opacity=data.steady?'.3':String(.36+.13*Math.cos(time*4))
    report.textContent=tr('Critical damage')+'  •  '+(shellCritical?'SHELL '+Math.ceil(shellHealth)+' HP':Math.ceil(health)+'%')
  }
  if(hit){
    edge.style.opacity=String(Math.max(critical?.42:0,1-(time-hit.at)*1.6)*(data.steady?.35:1))
    report.textContent=(hit.body?(jade?'VEX-9':'VALE'):'SHELL')+'  −'+Math.ceil(hit.amount)+'   /   '+tr(hit.cause)+'   •   '+Math.max(0,Math.ceil(hit.body?health:shellHealth))+(hit.body?'%':' HP')
  }
  const occupied=[]
  function mark(el,x,y,z,label){
    const v=new T.Vector3(x,y,z).project(camera)
    el.hidden=false
    const scale=Math.max(1,Math.abs(v.x)/.78,Math.abs(v.y)/.68)
    const px=innerWidth*(.5+.5*v.x/scale)
    let py=innerHeight*(.5-.5*v.y/scale)
    const step=py>innerHeight/2?-30:30
    while(occupied.some(q=>Math.abs(q.x-px)<142 && Math.abs(q.y-py)<28))py+=step
    occupied.push({x:px,y:py})
    el.style.left=px+'px'
    el.style.top=py+'px'
    el.textContent=(scale>1?['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(Math.atan2(-v.y,v.x)*4/Math.PI))%8]+' ':'')+label
  }
  const badge=$('getaway'),car=blockLife.vehicle
  badge.hidden=!car||ride===car||!!inside||!pin?.local
  if(!badge.hidden)mark(badge,car.x,level(car)+3,car.z,'GETAWAY • '+Math.ceil(dist(car,player()))+' m')
  const link=$('body-tag')
  link.hidden=!remote
  if(remote)mark(link,hero.x,level(hero)+3,hero.z,'VALE  '+Math.ceil(health)+'%  •  '+Math.round(dist(hero,player()))+' m')
  let i=0
  if(jade)for(const o of jade.enemies()){
    const state=fights.fighters.get(o)
    const tactic=state?.attack?(state.attack.melee?'STRIKE':state.attack.plasma?'PLASMA':'FIRE'):
      state?.shelter?'COVER':state?.flank?'FLANK':''
    mark($('danger'+i++),o.x,level(o)+3.35,o.z,tr(o.name).toUpperCase()+(tactic?' • '+tr(tactic):''))
  }
  for(const [o,state] of fights.fighters){
    if(o.jade)continue
    const active=state.attack || fights.shots.some(b=>b.owner===o)
    if(!active || i>=5)continue
    mark($('danger'+i++),o.x,level(o)+3.6,o.z,(o.gang?'WIRE DOG':'POLICE')+(state.attack?.melee?' • STRIKE':' • FIRE'))
  }
  if(i<6 && warden.warning.visible)mark($('danger'+i++),warden.g.position.x,warden.g.position.y+2,warden.g.position.z,'AIR SCAN')
  for(const m of response.mechs)if(i<6 && m.active && m.charge)mark($('danger'+i++),m.x,4,m.z,'SHOCKWAVE')
  if(data.block.socket==='Thermal'&&time<thermalUntil&&!inside){
    const signatures=bots.filter(o=>o!==host&&o!==hero&&o.g&&!o.inDoor&&!o.fall&&!o.defeated&&storyPresent(o)&&(!o.cop||o.active)&&dist(o,host)<22)
      .sort((a,b)=>dist(a,host)-dist(b,host))
    for(const o of signatures.slice(0,Math.max(0,5-i)))
      mark($('danger'+i++),o.x,level(o)+2.4,o.z,'HEAT SIGNATURE • '+Math.ceil(dist(host,o))+' m')
  }
  if(hit?.source && i<6)mark($('danger'+i++),hit.source.x,hit.source.y,hit.source.z,'▼ HIT FROM HERE')
  for(;i<6;i++)$('danger'+i).hidden=true
}
let radarElapsed=0, lastRadarPlayer, lastRadarMode
function hud(race,localPrompt,dt=0) {
  combatHud()
  if (scan) return
  let p = player(),
    t = railTrip?null:goal(),
    prompt = railTrip||cupSession||sprint?'':localPrompt??action()
  let text = (id, val) => {
    const el = $(id)
    if (el.sourceText === val && el.sourceLocale === language) return
    el.sourceText = val
    el.sourceLocale = language
    el.textContent = tr(val)
  }
  text(
    'identity',
    host === hero
      ? 'VALE  //  NIGHT CREW'
      : disguised
        ? 'BADGE SPOOF  //  ' + Math.ceil(badgeUntil - time) + 's'
        : 'LINK  //  ' + host.role.toUpperCase(),
  )
  const live = radioQuest.performing() && !job && !pin
  text(
    'case',
    following()
      ? '◆  ' + phone.name()
      : live
        ? '♫  DAWN CHORUS'
        : tracing()
          ? '◆  BORROWED TIME  ' + (data.relay + 1) + '/3'
          : '◆  ' + (pin ? 'Waypoint' : job?.type || story[data.chapter]?.[1] || crown.current()?.[0] || data.ending),
  )
  const chapter = story[data.chapter]
  const onStory = chapter && !surveying() && !pin && !job && !following() && !live
  text('chapter', onStory ? 'STORY  ' + (data.chapter + 1) + '/5   •   L  JOURNAL' : '')
  text(
    'task',
    following()
      ? phone.goal().name
      : live
        ? 'Live in Foundry Circle • Dead Air complete'
        : pin
          ? onShift() ? payroll.hint(time,ride) : pin.name || 'Custom location'
          : job
            ? job.course
              ? job.index
                ? ride
                  ? job.route + ' • T race menu'
                  : 'Get back in a car • Clock running'
                : ride
                  ? job.route + ' • Cross the starting line'
                  : 'F to enter a car • Drive to the starting line'
              : job.target.name + ' • ' + Math.ceil(job.limit) + 's  /  ₡' + payout(job)
            : chapter ? storyStep() : crown.current()?.[2] || 'Free roam • Find all 13 caches',
  )
  if(crown.current()&&!job&&!pin&&!following()&&!tracing()) {
    text('chapter','LOST CROWN  ' + (data.crown+1) + '/10 • L JOURNAL')
    text('task', inside ? 'Return to the door and press E to leave' : crown.current()[2] + ' • E')
  }
  if(derby){
    text('case','◆  FOUNDRY DERBY')
    text('task',derby.entrants.filter(o=>o.damage>=.9).length+' / 3 wrecked • '+Math.ceil(derby.remaining)+'s')
  }
  if (onShift()) {
    text('case','◆  '+payroll.title)
    if (fights.gang.length) text('task','Wire Dogs • X to strike • Space to dodge')
    else if (inside) text('task','Return to the door and press E to leave')
  }
  if (!job && landmarks.includes(pin)){
    text('chapter',circuits[pin.region][0]+' • '+circuits[pin.region][1])
    text('case','◆  '+pin.name)
    text('task',inside?'Return to the door and press E to leave':fights.gang.length?'X to strike • Space to dodge':runs.hint(pin,time,ride))
  }
  if(pin?.local){
    const left=blockLife.remaining()
    text('chapter','STREET CRED  '+data.block.cred+' / 100')
    text('case','◆  NIGHTLINE'+(left?'  •  '+left+'s':''))
    text('task',fights.gang.length?'Defeat the collectors • X / J':pin.name)
  }
  if(pin?.mystery && !job){
    text('case',language==='pl'?'◆  TAJEMNICZY TROP':'◆  MYSTERY LEAD')
    text('task',inside?'Return to the door and press E to leave':pin.mystery.door?
      (language==='pl'?'Podejdź do drzwi i naciśnij E':'Follow the diamond and press E at the door'):
      (language==='pl'?'Podejdź do znaku ?':'Walk up to the ? marker'))
  }
  if (survey.medic(host)) text('identity','IONA • RESCUE MEDIC')
  if (surveying()) {
    text('chapter','Blind Spots  ' + (survey.stage()+1) + '/3')
    text('case','◆  ' + survey.title())
    text('task',inside ? 'Return to the door and press E to leave'
      : ride ? 'Stop near the diamond • F to get out' : survey.instruction(host))
  }
  const factionCase=factions.current()
  if (factionCase && !job && pin===factionCase.target) {
    text('case','◆  '+factionCase.title)
    text('chapter',factionCase.site.name+' • '+factionCase.site.faction)
    text('task',factions.routed())
  } else if (!job && pin?.factionRoute) {
    text('task','Find the street beacon • E to speak to the broker')
  } else if (!job && !inside && !following() && !onShift()) {
    const territory=factions.nearby(p)
    if(territory && !onStory && !pin && !tracing() && !surveying())text('chapter',territory.name+' • '+territory.faction+' standing '+(data.factions[territory.faction]||0))
  }
  $('dash').hidden=!ride
  $('split').hidden=!(race && job.splitUntil>time)
  if(!$('split').hidden){
    text('split', (job.replay ? 'VS BEST  ' : 'VS LEADER  ') + job.split)
    $('split').className=job.ahead?'ahead':''
  }
  if(ride){
    const speed=Math.round(Math.abs(ride.speed)*3.6)
    const dash=$('dash')
    dash.className=ride.boosting?'pushing':ride.cooling?'cooling':''
    dash.style.setProperty('--charge',Math.round(ride.charge??100)+'%')
    text('drive-speed',(ride.speed<-.6?'R ':'')+speed)
    text('drive-car',ride.type+'  /  '+Math.round(100-ride.damage*100)+'%')
    const equipment = ride.tool && !job?.course && !street.active()
    const liftPrompt = !cupSession && !job?.course && !street.active() && vertical.action(ride,false)
    text('drive-mode', ride.fireCall ? 'Fire • Exit [F] • '+Math.ceil(ride.fireCall.fuse)+'s' :
      liftPrompt ? 'E  /  '+liftPrompt : ride.burning ? 'Vehicle fire • F Exit' : equipment ? 'G  /  ' + yard.label(ride) : ride.flying?'FLIGHT • '+(ride.altitude||0).toFixed(1)+' m':ride.boosting?'BOOST ACTIVE':ride.cooling?'RECHARGE':'SHIFT  /  BOOST')
    text('vehicle-alert',ride.fireCall?.cause || (ride.damage>.65?'Critical vehicle damage • Repair or change vehicles':''))
    text('drive-power',Math.floor(ride.charge??100)+'%')
    text('drive-hint',data.compact?'':equipment?(ride.bucket?'[ Lower bucket    ] Raise bucket    F Exit':ride.tool==='dozer'?'[ Lower blade    ] Raise blade    F Exit':'Shift Boost    Space Brake    F Exit'):cupSession?'WASD    Space Brake    T Races':(ride.canFly?'V '+(ride.flying?'Land':'Fly')+'    ':'')+'Space Brake    F Exit    T Races')
  }
  $('hud').className=cupSession?'cup-driving':''
  text('parcel', parcelStatus(job))
  if (cupSession) {
    text(
      'chapter',
      job.vehicle ? job.type + ' / ' + job.vehicle : cup.some(e=>e.key===job.key) ? 'MIDNIGHT CUP  /  0' + (cup.findIndex((e) => e.key === job.key) + 1) : job.type,
    )
    text(
      'task',
      job.air
        ? job.target.name + ' • ' + Math.ceil(job.limit) + 's'
        : cupSession.trial != null
          ? testDrive.status()
          : job.index
            ? 'T  /  Pause or restart'
            : job.launch?'Hold for the start lights':'Approach the starting grid',
    )
  }
  if (sprint) text('identity', 'VALE  //  NIGHT CREW')
  if (sprint) text('task', (job.target.x>host.x?'Shift + D':'Shift + A')+'　•　' + job.phase + ' / '+job.route.length+'　•　' + job.limit.toFixed(1) + 's')
  text(
    'clock',
    (ride === search?.car ? 'FLAGGED  •  ' : '') +
      '☾  ' +
      new Date((23 * 60 + 48 + Math.floor(data.block.clock / 5)) * 60000).toISOString().slice(11, 16),
  )
  $('weather-status').hidden=!!inside
  text('weather-status',weatherAt(p).name)
  const hullLabel=host===hero?'HULL':mergedBody()?'CHASSIS':'SHELL'
  text('vitals', tr(hullLabel)+' '+(host===hero?Math.ceil(health):Math.max(0,Math.ceil(shellHealth))+'/'+(jade?.heavy()?140:65)) + '   　 LINK ' + Math.floor(energy))
  text('money', '₡ ' + data.cash.toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US'))
  const nearby = freeRoaming() ? encounters.status(p) : ''
  const parking = !ride && !inside && !host.machine && !level(host) &&
    airService.lots.find(lot=>dist(lot,host)<8 && airService.parked(lot).length)
  const broadcast = cupSession || sprint ? '' : time<possessionAlarmUntil
    ? 'Police saw the Neural-Siphon • Break line of sight'
    : ride?.immersion
    ? (ride.canFly ? 'Flooding • Reverse or lift off with V' : 'Flooding • Reverse to shore') + ' • ' + (2.6-ride.immersion).toFixed(1)+'s'
    : floodedChassis?.actor===host
    ? tr(floodWarning())+' • '+Math.max(0,floodGrace-floodedChassis.elapsed).toFixed(1)+'s'
    : hunter.locked() ? 'Bounty drone • Move out of the red circle!' : street.status() ||
    (response.mechs.some(m=>m.charge) && 'Mech stomp • Jump or leave the amber ring') ||
    (warden.warning.visible && 'Air patrol • Leave the pink ring') ||
    (fights.gang.length && (inside?'Wire Dogs waiting outside':'Wire Dogs • X to strike • Space to dodge')) ||
    (warning.visible && '⚠  Jump or leave the red ring') ||
    policeStatus() ||
    (!inside && (emergencies.status(p) || life.status(p) || (!(onStory && data.chapter < 2) && clinics.status(p)))) || nearby ||
    (parking && 'Flight parking • F to board • V to fly') || ''
  text('broadcast',broadcast)
  $('broadcast').className = nearby && broadcast === nearby ? 'nearby' : ''
  text('inbox',cupSession||jade?'': phone.tick(time))
  const access = linkLevel(data)
  if (access > shownLevel) {
    unlockUntil = time + 4
    text('unlock', unlockText(access))
  }
  shownLevel = access
  $('unlock').hidden = time >= unlockUntil
  text(
    'progress',
    'L' + access + ' • ' + data.rep + ' REP　↟ ' + points() + ' SP [K]' + (data.cell ? '　✚ [H]' : ''),
  )
  text(
    'district',
    inside
      ? inside.name.toUpperCase() + '  /  ' + tr(room.userData.plan.trip ? 'Elevator' : host.altitude
        ? host.altitude < room.userData.plan.height ? 'Stairs' : 'Balcony'
        : (host.x-room.position.x)*room.userData.plan.side < -8 ? inside.brand?.kind || room.userData.plan.zone : 'Lobby')
      : inWater(p) ? (flooding(p) ? 'Flooding' : waterDepth(p.x,p.z)<wadingLimit ? 'Shallows' : 'Swimming')
      : p.upper ? (p.upper.carrier ? p.upper.carrier.type||p.upper.carrier.role : p.upper.fixture ? 'Above street' : p.upper.motion ? 'Elevator' : p.upper.h ? 'Rooftop' : 'Skyway stairs') + ' +' + level(p).toFixed(1) + ' m'
      : p.deck !== undefined
        ? (crossings.get(p.deck)?.name ?? 'SKYWAY')+'  +' + level(p).toFixed(1) + ' M'
        : district(p),
  )
  text('objective-reason',job?.target&&!cupSession?'Complete the dispatch to earn your fee.':'')
  jade?.status(text)
  const signal=relayAvailable()
  if(!cupSession && (jade || signal&&relayMission.unread())){
    const newLead=signal&&relayMission.unread()
    text('inbox','[P]  '+(jade?'SCRAP-NET':'NIGHTLINE')+(newLead?'  ●  New signal • Lost Frequency':''))
  }
  const investigation=sideStories.tracked()
  if(investigation && !job && t===investigation.target){
    text('chapter','INVESTIGATION • '+investigation.step+'/'+investigation.total)
    text('case',investigation.title+' • '+investigation.chapter)
    text('objective-reason',investigation.target.name)
    text('task',inside?'Return to the door and press E to leave':
      ride?'Stop by the marker and get out with F':investigation.hint)
  }
  const relay=relayMission.tracked()
  if(relay && !job && t===relay){
    text('chapter','DISTRICT LEAD • '+relayMission.count()+'/4')
    text('case','◆  Lost Frequency • '+relay.site)
    text('objective-reason','Recover the colony’s recordings to learn who sent the signal.')
    text('task',inside?'Return to the door and press E to leave':
      ride?'Stop by the radio post and get out with F':'Reach the radio post • E to recover the recording')
  }
  const stars=rating(), starDisplay=$('stars')
  if(starDisplay.rating!==stars){
    starDisplay.rating=stars
    starDisplay.innerHTML='<span style="color:#ff406c">'+'★'.repeat(stars)+'</span>'+'★'.repeat(5-stars)
  }
  $('hp').style.setProperty('--v', (jade&&host!==hero?clamp(shellHealth/(jade.heavy()?140:65)*100,0,100):health) + '%')
  $('link').style.setProperty('--v', energy + '%')
  $('actions').hidden=!!ride || !!sprint || !!railTrip
  const hints = inside&&roomSystems.state()
    ? 'Scan <kbd>Q</kbd><br>'+(jade?.exposed()?'Unarmed core':'Fire <kbd>J</kbd> · Melee <kbd>X</kbd>')+
      (host!==hero?'<br>Release link <kbd>R</kbd>':'')
    : jade?.exposed()&&!inside ? 'Neural-Siphon <kbd>Q</kbd><br>Journal <kbd>L</kbd>'
    : host!==hero ? skillLabel()+' <kbd>G</kbd><br>Return <kbd>R</kbd>'
    : onStory && data.chapter < 2 ? 'Journal <kbd>L</kbd>'
    : (inside ? '' : 'Scanner <kbd>Q</kbd><br>')+'Map <kbd>M</kbd><br>Journal <kbd>L</kbd>'
  text(
    'loadout',
    host.machine
      ? host.roof ? 'Elevator • '+host.altitude.toFixed(1)+' / '+host.roof.h+' m • '+(host.passenger?'On board':'Remote')
        : host.carrying ? 'Vale aboard • '+level(host).toFixed(1)+' m'
        : host.turret ? 'Pulse turret • '+(outageAt(host)?'Offline':'ϟ '+Math.floor(energy))
        : host.role + ' • ' + (level(host)+(host.tumble?.lift||0)).toFixed(1) + ' m'
      : ride
        ? !cupSession && !job?.course && !street.active() && !ride.flying && !ride.altitude
          ? (carEmitter() ? carEmitter().name + ' • J / Click　ϟ ' + Math.floor(energy) : 'I / Loadout') + '　♫ ' + stations[data.radio] + ' [N / F6]'
          : '♫  '+stations[data.radio]+'  [N / F6]'
        : inside
          ? 'E  •  Interact'
          : jade?.exposed()?'UNARMED  /  Q SIPHON':jade&&!armory.current()&&data.jade.step>=8?'J  /  Plasma-Repeater':armory.label(),
  )
  const hintHTML = host.spec
    ? deviceHints(host,skillLabel())
    : host.machine
      ? host.carrying ? 'High jump <kbd>Space</kbd><br>Set down <kbd>U</kbd><br>Return <kbd>R</kbd>'
      : (host.role==='Roller'?'Lift Vale / tow <kbd>U</kbd><br>':'')+
        (host.wall ? 'Climb <kbd>W/S</kbd><br>Round corner <kbd>A/D</kbd><br>Kick off <kbd>Space</kbd><br>Release' : skills[host.role])+
        ' <kbd>G</kbd><br>Return <kbd>R</kbd>'
      : (data.compact ? 'Map <kbd>M</kbd>' : hints + '<br>The Block <kbd>F3</kbd>') + '<br>Crew deck <kbd>Tab</kbd>'
  if ($('actions').lastHints !== hintHTML) {
    $('actions').innerHTML = trHTML(hintHTML)
    $('actions').lastHints = hintHTML
  }
  const wallGuide = host.wall && !surveying() && !tracing() && repairs.guide(host)
  const nearCar = !ride && !boarding && !inside && !host.machine && !host.upper &&
    nearest(cars, host, o => dist(host,o)<=5 && Math.abs(level(o)-level(host))<1.6 && lineOpen(host,o,.1))
  const consoleLink = prompt && trainConsole()
  const rideTo = consoleLink && !inside && pinnedStop(consoleLink.station)
  const promptHTML = jade&&t&&t===jade.target()&&!ride&&!inside&&dist(host,t)<12
    ? '<kbd>Q</kbd> Neural-Siphon • '+(t.name||t.role)
    : t && surveying() && !inside && !ride && dist(host,t)<11 && survey.loan(t)
    ? '<kbd>Q</kbd> ' + (survey.medic(t) ? 'Iona' : 'Weaver')
    : t && surveying() && survey.medic(host) && !inside && !ride && dist(host,t)<2.6
      ? '<kbd>G</kbd> Revive'
    : host.carrying ? (host.air?'<kbd>R</kbd> Jump clear':'<kbd>Space</kbd> High jump　<kbd>R</kbd> Return to Vale')
    : harness.ready(host) ? '<kbd>U</kbd> Lift Vale'
    : host.upper?.carrier?.type && !host.upper.carrier.cargo
      ? drivingRestriction(host.upper.carrier) || '<kbd>F</kbd> Board '+host.upper.carrier.type
    : host.perch && !prompt ? '<kbd>G</kbd> Descend'
    : prompt
    ? (consoleLink && drivingRestriction() ? 'Train controls require a compatible chassis' : '<kbd>E</kbd>' + prompt) + (consoleLink
      ? '　<kbd>V</kbd>'+(inside?'Express travel':rideTo?'→ '+rideTo.name:'Ride as passenger') : '')
    : nearCar ? drivingRestriction(nearCar) || '<kbd>F</kbd> Board ' + nearCar.type
    : wallGuide || (tracing() && !ride && t?.machine && dist(p, t) < 12
      ? '<kbd>Q</kbd> Link to ' + t.role + ' • Select ◆'
      : inside
        ? ''
        : !job && !ride && t === courier && dist(host, courier) < 12
          ? '<kbd>Q</kbd>Scan the marked courier • Select ◆ and time Space'
          : job?.wire
            ? '<kbd>Shift</kbd>Sprint through the cyan rings'
            : '')
  if ($('prompt').sourceText !== promptHTML || $('prompt').sourceLocale !== language) {
    $('prompt').innerHTML = trHTML(promptHTML)
    $('prompt').sourceText = promptHTML
    $('prompt').sourceLocale = language
  }
  if(host.rail){
    const d=host.rail.driver
    const stop=host.rail.stops.find(s=>Math.abs(s.x-d.x)<=3)
    const target=stop||d.leg.to
    text('identity',host.rail.name+'  /  '+(d.direction>0?'→':'←'))
    text('case','Skyrail train • '+Math.round(Math.abs(d.speed)*3.6)+' km/h')
    text('chapter',data.railStops.length+' / '+platforms.length+' • ₡100')
    text('task',target.name+' • '+Math.round(Math.abs(target.x-d.x))+' m')
    $('prompt').innerHTML=stop && !d.doors && Math.abs(d.speed)<=1.5 ? trHTML('<kbd>E</kbd>Open doors') : ''
    $('prompt').sourceText=null
    text('loadout',d.doors?'Doors open • '+d.doors.toFixed(1)+' s':stop&&Math.abs(d.speed)<=1.5?'E • Open doors':'Brake • '+Math.ceil(d.speed*d.speed/44)+' m')
  }
  if(!inside && Math.abs(p.x-freightX(102))<23 && Math.abs(p.z-102)<30){
    text('district','Freight Bridge • '+drawbridge.phase)
  }
  if(railTrip){
    text('identity',railTrip.line.name)
    text('case','→ '+railTrip.to.name)
    text('chapter','')
    text('task','Next stop • '+(railTrip.elapsed>=railTrip.travel+1?railTrip.to:railTrip.next).name)
    text('district',railTrip.line.name+' • '+Math.ceil(railTrip.travel+2-railTrip.elapsed)+' s')
    text('broadcast','WASD • Walk    E • Exit next stop')
    text('loadout','Skyrail')
    $('prompt').innerHTML=''
    $('prompt').sourceText=null
  }
  const field=fieldJobs.current()
  if(field){
    text('case','◆  '+field.title)
    text('chapter','FIELD CONTRACT  •  F4')
    text('task',field.hint)
  }
  if(precinctHeist() && inside===precinct){
    text('task',roomVault(false)||'Vault • Link Vane, loop security or disable the guard')
  }else if(jade&&inside===precinct&&data.jade.step===12){
    text('task','Lockdown • Get back to the entrance and leave the district')
  }else if(inside===auditSite&&data.indoorAudit){
    text('case','Quiet Audit')
    text('task',auditRecorder(false)||'Metro recorder • Bypass security and copy the auction log')
  }
  let indoorGuide
  if(jade && data.jade.step===0 && inside===den && !room.userData.plan.trip){
    const plan=room.userData.plan
    const localX=(host.x-room.position.x)*plan.side
    const x=host.altitude?9.5:localX>7?6.6:0
    const z=host.altitude?(localX>10.2?-3.35:1.04):localX>7?1.04:4.7
    indoorGuide={x:room.position.x+plan.side*x,z,y:host.altitude+1.5,label:host.altitude?'Lift':'Exit'}
  }
  if(precinctHeist()&&inside===precinct){
    const state=roomSystems.state()
    const target=roomSystems.cameraLooped()?state.terminal:data.jade.step===9?jade.crew.janitor:data.jade.step===10?jade.crew.vane:state.terminal
    indoorGuide={...target,y:1.55,label:target.name||'Evidence vault'}
  }
  if(jade&&inside===precinct&&data.jade.step===12)
    indoorGuide={x:room.position.x,z:4.7,y:1.55,label:'Exit'}
  if(inside===auditSite&&data.indoorAudit&&roomSystems.state()?.terminal)
    indoorGuide={...roomSystems.state().terminal,y:1.55,label:'Metro recorder'}
  $('target').hidden = !indoorGuide && (!t || !!inside || live || (field?.id==='grid' && host===field.bot))
  if (indoorGuide || (t && !inside)) {
    const marker=indoorGuide||t
    const height=indoorGuide?.y ?? (tracing() ? 1.85 : 3.3) + level(t)
    const v = new T.Vector3(marker.x,height,marker.z).project(camera)
    const x = v.x * innerWidth / 2, y = -v.y * innerHeight / 2
    const f = Math.max(1, Math.abs(x) / (innerWidth * 0.45), Math.abs(y) / (innerHeight * 0.41))
    $('target').style.left = innerWidth / 2 + x / f + 'px'
    $('target').style.top = innerHeight / 2 + y / f + 'px'
    $('target').lastElementChild.textContent = indoorGuide ? tr(indoorGuide.label) : Math.round(dist(p, t)) + ' m'
  }
  const intro=job?.course?job:derby
  const launch=intro?.launch
  if(job?.gridBlocked && !launch){
    text('case',job.type)
    text('task','Starting grid occupied • Brake and wait for a clear lane')
  }
  if(launch){
    text('case',intro.type)
    text('task','Hold on the grid • Wait for GO')
  }
  const go=intro?.goUntil>time
  const launchHud=$('race-launch')
  launchHud.hidden=!(launch||go)
  if(!launchHud.hidden){
    if(launchHud.race!==intro){
      launchHud.race=intro
      racePreview($('race-launch-map'),intro)
    }
    const beat=launch?Math.ceil(launch.remaining):0
    launchHud.setAttribute('data-go',String(!!go))
    launchHud.setAttribute('data-beat',String(beat))
    text('race-launch-title',intro.type)
    text('race-launch-route',intro.route)
    text('race-launch-state',go?'GO':beat>3?'GRID SET':String(beat))
    text('race-launch-rules',intro===derby?'Wreck three rivals in 75 seconds':
      (intro.course.length-1)+' gates • '+intro.seconds+'s • '+
      (intro.airborne?'Hold race altitude':'Shift boost • Space brake'))
  }
  const handoff=$('job-handoff')
  handoff.hidden=!(job?.handoffUntil>time)
  if(!handoff.hidden){
    const type=job.type==='Taxi'?'car':'parcel'
    const badge=$('job-handoff-icon')
    if(badge.source!==type){badge.innerHTML=icon(type);badge.source=type}
    text('job-handoff-title',(job.type==='Taxi'?'Passenger waiting':'Cargo received')+' • '+job.target.name)
    text('job-handoff-brief',job.type==='Taxi'?'Stop at the curb and press E':job.parcel?.line||'Deliver the marked cargo on foot')
    text('task','Timer starts in '+Math.ceil(job.handoffUntil-time)+'s • Follow the gold marker')
  }
  const pursuitHud=$('pursuit-hud')
  pursuitHud.hidden=!job?.chase||!job.progress
  if(!pursuitHud.hidden){
    text('pursuit-stage',job.shield?'Shield recharging':'Shield open')
    text('pursuit-layers','▰'.repeat(job.remaining)+'▱'.repeat(job.layers-job.remaining))
    text('pursuit-hint',job.shield?'Stay on its tail':'Click the drone or fire straight ahead with J')
  }
  $('race-strip').hidden = !race
  $('radar').className = race ? 'racing' : ''
  const mini=$('mini')
  const radarSize=race?104:90
  if(mini.width!==radarSize)mini.width=mini.height=radarSize
  radarElapsed+=dt
  const radarInterval=1/24
  const radarChanged=lastRadarPlayer!==p||lastRadarMode!==!!race
  const paintRadar=!dt||radarElapsed>=radarInterval||radarChanged
  if(paintRadar){
    radarElapsed=radarChanged?0:radarElapsed%radarInterval
    lastRadarPlayer=p
    lastRadarMode=!!race
  }
  $('pace-note').hidden=!race || !ride
  if (race) {
    if(ride){
      const note=paceNote(job,ride)
      $('pace-note').className=note.warning?'caution':''
      text('pace-direction',note.arrow)
      text('pace-call',note.text)
    }
    text('race-best', job.replay ? '● Best ' + clockText(job.replay.splits.at(-1)) : '')
    text('race-rank', race.position + ' / 3')
    text('race-time', clockText(job.limit))
    text(
      'race-gate',
      (job.index === job.course.length - 1 ? 'FINISH' : 'GATE ' + job.index + '/' + (job.course.length - 1)) +
        ' • ' +
        Math.round(dist(p, job.target)) +
        ' m',
    )
    $('race-strip').style.setProperty('--progress', ((job.index - 1) / (job.course.length - 1)) * 100 + '%')
    if(paintRadar)raceMap(mini, atlas, job, p, yaw, race.ghosts,playerPulse())
  } else if(paintRadar)map(mini)
}
let photo=null
const filters=['none','grayscale(1) contrast(1.12)','sepia(.46) saturate(.8)','hue-rotate(160deg) saturate(.7)']
function startPhoto(){
  if(boot||film||scan||match||railTrip||cupSession||photo)return
  silencePolice()
  keys.clear()
  guide.discover('photo',false)
  const actor=!ride&&!host.machine&&!host.fall?host.g:null
  photo={cam:camera.clone(),filter:0,light:1,actor,pose:0,
    arms:actor?[actor.children[2].rotation.clone(),actor.children[4].rotation.clone()]:[]}
  $('hud').hidden=true
  $('photo-help').hidden=false
}
function photoFrame(dt){
  const {cam,filter,light}=photo
  const dx=held('KeyD')-held('KeyA'),dy=held('KeyW')-held('KeyS')
  cam.translateX(dx*dt*9/cam.zoom)
  cam.translateY(dy*dt*9/cam.zoom)
  cam.updateMatrixWorld()
  alternateView.update(cam)
  const p = player()
  if (!inside) {
    cull(p,vista,dt,level(p)+jump,cam,p,weatherAt(p).haze,weather.read(0).flakes)
    streamCrowd(p,host,job?.rider,60,alternateView)
    localProps(p,time,outageAt,0,alternateView)
    airService.draw(time,p,!!shutdown,0,alternateView)
    drawActors(p,49,alternateView)
    fadeCover(p,p.g?.position.y ?? level(p),dt,cam)
  }
  renderer.domElement.style.filter=filters[filter].replace('none','')+' brightness('+light+')'
  renderCover(() => pixels.draw(scene,cam,inside?null:life.faults,null,foreground))
}
function photoKey(code){
  const {cam,actor,arms}=photo
  const zoomStep=Number(code==='Equal'||code==='NumpadAdd')-Number(code==='Minus'||code==='NumpadSubtract')
  if(zoomStep){
    cam.zoom=clamp(cam.zoom+zoomStep*.2,.8,4)
    cam.updateProjectionMatrix()
    return
  }
  if(code==='KeyF')photo.filter=(photo.filter+1)%filters.length
  if(code==='KeyQ'||code==='KeyE')photo.light=clamp(photo.light+(code==='KeyQ'?-.1:.1),.4,2)
  if(code==='KeyP'&&actor){
    photo.pose=(photo.pose+1)%3
    for(const [i,arm] of arms.entries()){
      const r=actor.children[2+2*i].rotation
      r.copy(arm)
      if(photo.pose===2||photo.pose===1&&i)r.x=2.7
    }
  }
  if(code==='Enter'){
    photoFrame(0)
    const canvas=document.createElement('canvas'),source=renderer.domElement
    canvas.width=source.width
    canvas.height=source.height
    const ctx=canvas.getContext('2d')
    ctx.filter=source.style.filter
    ctx.drawImage(source,0,0)
    const a=document.createElement('a')
    a.download='Kairo-'+Date.now()+'.png'
    a.href=canvas.toDataURL()
    a.click()
  }
  if(code==='Escape'||code==='F2'){
    arms.forEach((arm,i)=>actor.children[2+2*i].rotation.copy(arm))
    photo=null
    renderer.domElement.style.filter=''
    $('photo-help').hidden=true
    $('hud').hidden=false
    keys.clear()
  } else keys.add(code)
}
function gearWheel(){
  const list=arsenal.filter(o=>data.weapons.includes(o.id) && data.inventory[o.id]!=='locker')
  if(!list.length)return inventory.open()
  menu('Loadout',armory.current()?.name||'Unarmed',
    [...list.map(item=>[item.name,()=>armory.equip(item)]),['Stow',()=>armory.equip(null)]],'wheel')
  const count=panel.actions.length-1
  panel.actions.slice(0,count).forEach((el,i)=>{
    const a=i*2*Math.PI/count
    el.style.left=50+34*Math.sin(a)+'%'
    el.style.top=50-37*Math.cos(a)+'%'
  })
}
$('cinema').onclick = () => sceneStep()
window.addEventListener('keydown', (e) => {
  if(doorScene || doorWipe){
    e.preventDefault()
    return
  }
  if(photo){e.preventDefault();if(!e.repeat)photoKey(e.code);return}
  if (shutdown) {
    e.preventDefault()
    if (!e.repeat && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space')) respawn()
    return
  }
  if (e.repeat) {
    if((panel.open && panel.cabinet)||(!boot && (e.code==='Escape'||(e.code==='Tab' && !e.shiftKey))))e.preventDefault()
    return
  }
  music.unlock()
  if(guide.touring && (e.code==='Enter'||e.code==='Space') && e.target===$('mentor-skip')){
    e.preventDefault()
    guide.key('Escape')
    return
  }
  if(guide.touring && guide.key(e.code)){e.preventDefault();return}
  if(e.code==='F1'){
    e.preventDefault()
    if(panel.open){
      if(panel.className==='manual')panel.close()
      else if(!panel.gamePage && !panel.tick)controls()
    }else if(!film&&!scan&&!caves.active&&!railTrip&&!bus.active()&&!sprint&&!match&&!cupSession)controls()
    return
  }
  if(!panel.open&&!film&&!scan&&!guide.touring&&guide.key(e.code)){e.preventDefault();return}
  if (caves.active) {
    e.preventDefault()
    keys.add(e.code)
    caves.key(e.code)
    return
  }
  if(railTrip){
    e.preventDefault()
    if(e.code==='KeyE' && !e.repeat && railTrip.line.aboard){
      const car=service(railTrip.line,time)
      const here=car.stopped && car.leg.from!==railTrip.from
      railTrip.to=here?car.leg.from:car.leg.to
      const phase=(time+railTrip.line.offset)%railTrip.line.period
      railTrip.travel=railTrip.elapsed-1+(here?0:car.leg.end-phase)
      tone(640)
    } else keys.add(e.code)
    return
  }
  if(bus.active()){
    e.preventDefault()
    return
  }
  if (boot && !panel.open) {
    moveFocus($('cover'), e)
    if (e.defaultPrevented || e.repeat) return
    if (['Enter', 'Space'].includes(e.code)) {
      e.preventDefault()
      const button=e.target?.closest?.('#cover button')
      if(button)button.click()
      else begin()
    }
    return
  }
  if (film) {
    e.preventDefault()
    if (['Space', 'Enter', 'KeyE', 'Escape'].includes(e.code)) sceneStep(e.code === 'Escape')
    return
  }
  if (panel.open) {
    if(!boot && !panel.oncancel && e.code==='Tab' && !e.shiftKey){
      e.preventDefault()
      keys.clear()
      panel.close()
      if(panel.systemMenu)crewDeck()
      return
    }
    if(!boot && !panel.oncancel && e.code==='Escape' && !panel.gamePage &&
      (!panel.tick || panel.systemMenu) && !['talk','reply'].includes(panel.className)){
      e.preventDefault()
      const systemMenu=panel.systemMenu
      const parent=panel.menuParent
      panel.close()
      if(!systemMenu)return pauseMenu()
      return parent?.()
    }
    if(e.target?.id==='guide-search')return
    if(panel.className==='tuner'&&['KeyN','Comma','Period','F6'].includes(e.code)){
      e.preventDefault()
      panel.close()
      if(e.code==='F6')return
      if(e.code==='Period'){if(data.radio)skipSong()}
      else cycleRadio(e.code==='Comma'?-1:1)
      return tuner(panel.tunerBack)
    }
    if (panel.className === 'inventory' && e.code === 'KeyH') {
      e.preventDefault()
      panel.close()
      return heal()
    }
    if (panel.className === 'inventory' && /^Digit[0-7]$/.test(e.code)) {
      e.preventDefault()
      panel.close()
      const n = Number(e.code.at(-1))
      if (n === 7) {
        armory.pack.switchHand()
        inventory.open()
      } else if(!n||data.weapons.includes(arsenal[n-1].id))armory.equip(n ? arsenal[n-1] : null)
      return
    }
    if (panel.className === 'armory' && /^Digit[0-6]$/.test(e.code)) {
      e.preventDefault()
      const slot = Number(e.code.at(-1))
      // Stow follows the weapon list and is available only while equipped.
      const list=armory.list()
      const index=slot?list.indexOf(arsenal[slot-1]):list.length
      if(index>=0&&(slot||armory.current()))panel.actions[index]?.onclick()
      return
    }
    if (panel.cabinet && e.code === 'Escape') keys.clear()
    if (e.code === 'Escape' && panel.menuParent) {
      e.preventDefault()
      const parent=panel.menuParent
      panel.close()
      return parent()
    }
    if (e.code === 'Escape' && panel.gamePage) {
      e.preventDefault()
      panel.close()
      return miniGames()
    }
    if(panel.cabinet && e.code!=='Escape' && e.code!=='Tab'){
      e.preventDefault()
      keys.add(e.code)
      panel.cabinet.key(e.code)
      return
    }
    const shortcut = panel.hotkeys?.indexOf(e.code==='Space'?' ':e.key)
    if (shortcut >= 0) {
      e.preventDefault()
      panel.actions[shortcut].onclick()
      return
    }
    moveFocus(panel, e)
    if (
      !panel.oncancel &&
      ((e.code === 'KeyI' && ['armory','gear','inventory'].includes(panel.className)) ||
        (e.code === 'KeyO' && panel.className === 'clinics') ||
        (e.code === 'KeyK' && panel.className === 'skills') ||
        (e.code === 'KeyL' && ['journal','jade-journal'].includes(panel.className)) ||
        (e.code === 'KeyP' && panel.className === 'phone') ||
        e.code === 'KeyM')
    ) {
      e.preventDefault()
      panel.close()
    }
    return
  }
  if (match) {
    e.preventDefault()
    if (e.code === 'Escape') endMatch()
    else keys.add(e.code)
    return
  }
  if (boarding) {
    if (['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
      keys.add(e.code)
      if (boarding.leaving) boardFrame(1)
    } else if (e.code==='KeyF' && !e.repeat) {
      boardFrame(1)
      drive()
    }
    return
  }
  if (scan) {
    e.preventDefault()
    if (['Escape', 'KeyQ'].includes(e.code)) scan.started ? failLink() : cancelScan()
    else if (['Tab', 'ArrowRight', 'KeyD'].includes(e.code)) selectBot(scan.index + 1)
    else if (['ArrowLeft', 'KeyA'].includes(e.code)) selectBot(scan.index - 1)
    else if (e.code === 'KeyV') quickHack()
    else if (e.code === 'Space') strikeLock()
    else if (+e.key > 0 && +e.key <= scan.targets.length) selectBot(+e.key - 1)
    return
  }
  if(sprint){
    e.preventDefault()
    if(e.code==='Escape')endSprint()
    else keys.add(e.code)
    return
  }
  if(cupSession && !['KeyN','Comma','Period','Space'].includes(e.code)){
    if(['Escape','KeyT','KeyM','Tab'].includes(e.code)){
      e.preventDefault()
      if(!cupSession.fromTitle && e.code==='Escape')pauseMenu()
      else if(!cupSession.fromTitle && e.code==='Tab')crewDeck()
      else racing()
    }else keys.add(e.code)
    return
  }
  keys.add(e.code)
  switch (e.code) {
    case 'Space':
      e.preventDefault()
      if (host.roof) host.destination=null
      if (host.spec || host.cargo) break
      if (keys.has('KeyU') && !ride && !inside && !host.fall && tether.toss(host)) {
        tone(410)
        break
      }
      if (host.machine && !inside && machines.launch(host)) {
        if(host.carrying){music.contact('air');motion.kick(.24)}
        fx.burst(host, level(host), 0xff59be)
        tone(460)
        break
      }
      if (!host.machine && !inside && !ride && !host.fall) {
        if(!jump&&lift<=0){
          const forward=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
          if(forward>0&&!host.upper&&!inWater(host)){
            const x=-sn,z=-cs
            const near={x:host.x+x*1.1,z:host.z+z*1.1}
            const far={x:host.x+x*2.9,z:host.z+z*2.9}
            if(!clear(near.x,near.z,.42)&&clear(near.x,near.z,.42,false,1.15)&&clear(far.x,far.z,.55)){
              leap()
              takeoff.drift={x:x*3.8,y:z*3.8}
              break
            }
          }
          leap()
        } else if(jump>0&&!airStep)leap()
        else if (jump && airStep && lift < 0) bufferedJump = .12
      }
      break
    case 'F2':e.preventDefault();startPhoto();break
    case 'Backquote':gearWheel();break
    case 'F4':e.preventDefault();fieldJobs.open();break
    case 'F3':e.preventDefault();blockLife.open();break
    case 'KeyT':
      racing()
      break
    case 'KeyL':
      journal()
      break
    case 'KeyP':
      communicator()
      break
    case 'Tab':
      if(e.shiftKey)break
      e.preventDefault()
      crewDeck()
      break
    case 'KeyY':
      flightDeck()
      break
    case 'KeyC':
      recall()
      break
    case 'F6':e.preventDefault();tuner();break
    case 'Period':skipSong();break
    case 'Comma':cycleRadio(-1);break
    case 'KeyN':
      cycleRadio()
      break
    case 'KeyG':
      if (ride?.tool && !boarding) {
        if (job?.course || street.active()) tip('Equipment disabled during races')
        else yard.use(ride)
      } else skill()
      break
    case 'KeyV': {
      const consoleLink=trainConsole()
      if(consoleLink)stationAction(consoleLink,true,true)
      else if(!ride && held('ShiftLeft','ShiftRight'))slideStart()
      else toggleFlight()
      break
    }
    case 'ShiftLeft':
    case 'ShiftRight':
      dash()
      break
    case 'KeyO':
      clinics.guide()
      break
    case 'KeyU':
      if(host.carrying){
        if(host.air)return tip('R to jump clear • U to unload after landing')
        harness.unload(host)
        tip('Vale released • R to return')
        break
      }
      if (!ride&&!inside&&harness.load(host))break
      if (!ride && !inside && !jump && !host.fall) tether.grab(host)
      break
    case 'KeyI':
      inventory.open()
      break
    case 'Digit7':
      armory.pack.switchHand()
      tone(490)
      tip((data.activeHand === 'left' ? 'Left hand' : 'Right hand') + ' • ' + (armory.current()?.name || 'Unarmed'))
      break
    case 'Digit0':
      armory.equip(null)
      break
    case 'Digit1':
    case 'Digit2':
    case 'Digit3':
    case 'Digit4':
    case 'Digit5':
    case 'Digit6': {
      const slot = Number(e.code.at(-1)) - 1
      if (data.weapons.includes(arsenal[slot].id)&&armory.equip(arsenal[slot])) tone(400 + slot * 90)
      break
    }
    case 'F8': {
      e.preventDefault()
      if(e.repeat||!factionState().grounded||job?.course||street.active()||match||cupSession)break
      if(data.block.socket==='Thermal'){
        if(time<thermalUntil)break
        if(energy<18){tip('Thermal scan requires 18 Link');break}
        energy-=18
        thermalUntil=time+5
        fx.burst(host,level(host)+1,0xefbc83)
        tip('Thermal scan • Active chassis within 22 m')
        break
      }
      if(data.block.socket!=='Reflex')break
      if(energy<25){tip('Reflex drive requires 25 Link');break}
      const cooldown=factions.reflex(time)
      if(cooldown){tip(cooldown);break}
      energy-=25
      fx.burst(host,level(host)+1,0x92d9fa)
      music.contact('charge',.65)
      tip('Reflex drive online')
      break
    }
    case 'KeyB':
      street.accept(ride)
      break
    case 'KeyK':
      tree()
      break
    case 'KeyH':
      heal()
      break
    case 'KeyX':
      attack(true)
      break
    case 'KeyJ':
      attack(false)
      break
    case 'KeyQ':
      hack()
      break
    case 'KeyR':
      if(inside && roomSystems.state() && host!==hero)return releaseInterior()
      if(jade&&host!==hero&&!ride&&!inside&&!boarding&&!host.carrying&&!host.roof&&!jump)return jade.eject()
      if (host.roof) vertical.releaseLift(host,hero)
      if (host.upper?.carrier && host !== hero) return tip('Step off the vehicle or cargo first')
      if (!ride && !inside && !jump && (!host.air||host.carrying) && host !== hero) {
        disguised = false
        releaseCab()
        const previous=host
        const falling=harness.unload(previous)
        host = hero
        leaveBorrowedBody(previous)
        if(falling)resumeFall(falling)
        tip('Link released • Returned to Vale')
        flash('#cc33ff')
        tone()
      }
      break
    case 'KeyF':
      drive()
      break
    case 'KeyE':
      if(derbyAction(true))break
      tone()
      action(true)
      break
    case 'Escape':
      e.preventDefault()
      pauseMenu()
      break
    case 'KeyM':
      e.preventDefault()
      cityMap()
      break
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  aim=null
  host.aimYaw=undefined
  keys.clear()
  pendingAction = null
  bufferedJump = 0
})
buildRail()
buildCrossings()
function nearVolume(o,range=32){
  return 1-T.MathUtils.smoothstep(dist(o,player()),3,range)
}
function stereoPan(o){
  const p=player()
  return clamp(((o.x-p.x)*cs-(o.z-p.z)*sn)/11,-.86,.86)
}
const soundScene={}
const heardRail=new WeakMap(), heardLifts=new WeakMap(), heardSteps=new WeakMap()
let nextListen=0
function spatialMotor(at,height,type,speed,range,volume,vx=0,vz=0){
  const p=player()
  const x=p.x-at.x,z=p.z-at.z,y=level(p)+jump-height
  const meters=Math.hypot(x,y,z)
  const strength=volume*(1-T.MathUtils.smoothstep(meters,3,range))
  if(strength<.004)return null
  return {type,speed,strength,side:stereoPan(at),
    pitch:1+clamp((x*vx+z*vz)/Math.max(3,meters)*.006,-.17,.17)}
}
function louder(a,b){
  return (b?.strength||0)>(a?.strength||0)?b:a
}
function sampleStreet(p){
  let traffic=0,rail=null,lift=null,air=null,bot=null,fire=0
  const road=[]
  const inTrain=railTrip?.line.aboard ? railTrip.line : host.rail
  const plan=inside && room.userData.plan
  if(!inside && !bus.active()){
    for(const c of cars){
      if(c===ride || Math.abs(c.x-p.x)>34 || Math.abs(c.z-p.z)>34 || !c.rigid?.isActive())continue
      const v=c.rigid.getLinearVelocity()
      const speed=v.length()
      if(speed<.7 && !c.flying)continue
      const airborne=c.flying || c.canFly&&c.altitude>1
      const sound=spatialMotor(c,level(c),motorType(c),speed,airborne?46:32,
        airborne ? .093 : .071+Math.min(speed,20)*.003,v.x,v.y)
      if(!sound)continue
      if(airborne)air=louder(air,sound)
      else {
        traffic++
        road.push(sound)
      }
    }
    for(const {stop,coach,group} of busDisplays){
      if(!group.visible||!coach.visible)continue
      const phase=busPhase(stop)
      const moving=phase>busInterval-1.5||phase>busDwell
      if(!moving)continue
      const sound=spatialMotor({x:stop.x,z:stop.z+coach.position.z},0,'coach',4,28,.12,0,4)
      if(sound)road.push(sound)
    }
    for(const flight of airService.flights){
      const g=flight.g
      if(!g.visible)continue
      const at=g.position,xspeed=-Math.sin(g.rotation.y)*14,zspeed=-Math.cos(g.rotation.y)*14
      air=louder(air,spatialMotor(at,at.y,'rotor',14,47,.125,xspeed,zspeed))
    }
    for(const line of railLines){
      const car=service(line,time)
      const velocity=car.stopped?0:car.speed??(service(line,time+.025).x-car.x)*40
      const aboard=inTrain===line
      const at={x:car.x+5,z:line.z}
      const source=aboard?{type:'rail',speed:Math.abs(velocity),strength:.15,side:0,pitch:1}:
        spatialMotor(at,line.height,'rail',Math.abs(velocity),57,car.stopped ? .055 : .23,velocity)
      rail=louder(rail,source)
      const remaining=line.driver?car.doors:car.leg.depart-(time+line.offset)%line.period
      const doors=!car.stopped?'closed':remaining>.64?'open':'closing'
      const previousDoors=heardRail.get(line)
      const opening=doors==='open'&&previousDoors==='closed'
      const closing=doors!=='open'&&previousDoors==='open'
      if(opening||closing){
        const door={x:car.x,z:line.z}
        const level3d=Math.hypot(dist(door,p),level(p)-line.height)
        const volume=aboard ? .8 : .78*(1-T.MathUtils.smoothstep(level3d,3,30))
        music.contact(opening?'rail-open':'rail-close',volume,aboard?0:stereoPan(door))
      }
      heardRail.set(line,doors)
    }
    for(const r of roofs){
      const speed=r.cab.position.y===r.previousY?0:Math.abs(r.velocity||0)
      const at={x:r.x,z:r.z}
      const sound=spatialMotor(at,r.cab.position.y,'lift',speed,24,.13)
      if(speed>.08)lift=louder(lift,sound)
      const moving=speed>.08
      const wasMoving=heardLifts.get(r)
      if(wasMoving!==undefined && moving!==wasMoving && sound)
        music.contact(moving?'lift-start':'lift-stop',sound.strength*5,sound.side)
      heardLifts.set(r,moving)
    }
    if(['Raising','Lowering'].includes(drawbridge.phase)){
      const at={x:freightX(102),z:102}
      lift=louder(lift,spatialMotor(at,0,'lift',4,29,.135))
    }
  }else if(plan?.trip){
    lift={type:'lift',speed:4,strength:.135}
  }else if(plan?.train){
    const train=plan.train.position
    const speed=Math.max(0,Math.abs(time%14-7)-2)*3.68
    if(speed>0)rail=spatialMotor({x:room.position.x+train.x,z:room.position.z-9.6},level(p),'rail',speed,24,.22)
  }
  if(!ride&&!inside&&!bus.active()&&['Roller','Kite','Weaver'].includes(host.role)){
    const walking=held('KeyW','ArrowUp')!==held('KeyS','ArrowDown')||
      held('KeyA','ArrowLeft')!==held('KeyD','ArrowRight')
    const speed=host.role==='Weaver'&&walking ? 4 : Math.hypot(host.vx||0,host.vz||0,host.vy||0)
    if(speed>.35 || host.role==='Kite')
      bot={type:host.role==='Kite'?'rotor':'servo',speed,strength:.055+Math.min(speed,15)*.003}
  }
  if(!inside&&!bus.active()){
    for(const o of props){
      if(o===host || Math.abs(o.x-p.x)>13 || Math.abs(o.z-p.z)>13 || !o.rigid?.isAwake())continue
      const v=o.rigid.getLinearVelocity(),speed=v.length()
      if(speed<1.6 || (o.tumble?.lift||0)>.22)continue
      bot=louder(bot,spatialMotor(o,level(o),'scrape',speed,13,Math.min(.13,speed*.013),v.x,v.y))
    }
  }
  if(!inside&&!bus.active()){
    let step=null,volume=0
    for(const o of bots){
      if(o===host || o===hero&&jade || !o.g?.visible || o.machine || o.fall || o.inDoor || o.passenger ||
        (o.blend||0)<.14 || Math.abs(o.x-p.x)>12 || Math.abs(o.z-p.z)>12 || Math.abs(level(o)-level(p))>2)continue
      const phase=Math.floor(o.phase/Math.PI)
      const before=heardSteps.get(o)
      heardSteps.set(o,phase)
      if(before===undefined||before===phase)continue
      const power=nearVolume(o,12)*.29
      if(power>volume){step=o;volume=power}
    }
    if(step)music.contact(level(step)>.1?'metal':'npc-step',volume,stereoPan(step))
  }
  for(const incident of emergencies.fires)
    if(Math.abs(level(incident.target)-level(p))<7)
      fire=Math.max(fire,nearVolume(incident,28)*Math.min(1,incident.strength))
  road.sort((a,b)=>b.strength-a.strength)
  Object.assign(soundScene,{traffic,fire,motors:[road[0],road[1],rail,lift,air,bot]})
}
function mixStreet(){
  const p=player()
  const preview=panel.open && ['settings','tuner'].includes(panel.className)
  soundScene.puzzle=radioQuest.performing()
  const paused=((panel.open || boot) && !preview) || !!film || soundScene.puzzle
  if(!paused && music.listening() && time>=nextListen){
    nextListen=time+.1
    sampleStreet(p)
  }
  const conditions=weatherAt(p)
  soundScene.rain=inside?0:conditions.rain
  soundScene.wind=inside?0:conditions.wind
  soundScene.water=inside?0:Math.max(0,1-Math.abs(p.z-canalCenter(p.x))/19)
  soundScene.height=level(p)
  soundScene.industry=!inside&&!regionAt(p.x,p.z)&&p.z>105&&p.x<110
  soundScene.inside=!!inside
  soundScene.cinematic=!!film
  soundScene.dialogue=!$('comms').hidden
  soundScene.title=boot&&!preview
  if(paused){music.silenceVoice('radio');music.silenceVoice('ambient')}
  if(sirenCar && (panel.open || boot || film || soundScene.puzzle || photo || railTrip || bus.active()))
    silencePolice()
  const cabin=bus.active()?{type:'Night coach',speed:bus.speed()}:ride
  music.tick(cabin,hunter.active()?30:heat,paused,soundScene)
  onAir()
}
let previous = performance.now()
function frame(now) {
  const elapsed=(now-previous)/1000
  let dt = Math.min(0.09, elapsed)
  previous = now
  pixels.frameTime(elapsed,!boot&&!panel.open&&!inside&&!film&&!scan&&!photo&&!shutdown&&!doorScene&&!match&&!caves.active&&!bus.active())
  if(doorScene){doorwayFrame(dt);requestAnimationFrame(frame);return}
  if(photo){music.tick(null,0,true);photoFrame(dt);requestAnimationFrame(frame);return}
  multiplayer.tick(dt,inside||player(),level(player())+jump,!(inside||boot||shutdown||film||panel.open||match||cupSession||caves.active||railTrip||bus.active()||scan),ride,()=>{
    if(host!==hero&&!mergedBody())return breakLink()
    fatalHit='Rival knockout'
    showShutdown(true)
  })
  if (shutdown) {
    shutdown.elapsed += dt
    const t=shutdown.elapsed, p=shutdown.target
    if(!shutdown.steady){
      for(const beat of [.28,.58,.78]){
        if(t>=beat&&t-dt<beat){
          const slam=beat===.58
          fx.spray(p,level(p)+.55,slam?0xffab57:0x84faff,slam?26:18)
          music.contact(slam?'clang':'short',slam?1.2:.78)
          if(slam)motion.kick(.72,0,-1)
        }
      }
      if(t<1.85)draw(dt*(t<.45?.54:1),false)
    }else if(t<=dt)draw(dt,false)
    if (t >= (shutdown.steady?.8:1.4) && $('respawn').disabled) {
      if(!shutdown.steady)$('shutdown').className=''
      $('respawn').disabled = false
      $('respawn').focus?.({preventScroll:true})
    }
    music.tick(null, 0, true)
    requestAnimationFrame(frame)
    return
  }
  if(panel.open) panel.tick?.(dt)
  if(boot||match||film||panel.open)pixels.lighting(data.enhanced)
  mixStreet()
  if (caves.active) caves.frame(dt)
  else if(bus.active()){
    time += dt
    blockLife.tick(dt)
    bus.tick(dt)
  }
  else if (match) matchFrame(dt)
  else if (boot) {
    coverTime += dt
    coverView(coverTime, pixels)
  } else if (film) sceneFrame(dt)
  else if (panel.open && closeUp) streetFrame(dt)
  else if (!panel.open) {
    closeUp = null
    if (!scan&&!guide.touring) update(dt*(factions.active(time) ? .56 : 1),dt)
    draw(guide.touring?0:dt)
  }
  requestAnimationFrame(frame)
}
if(saveSlots.consumeLaunch())begin()
requestAnimationFrame(frame)
