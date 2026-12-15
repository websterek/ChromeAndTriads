globalThis.location={hash:process.argv.some(arg=>['--zero-day','--interior-security','--side-stories'].includes(arg))?'#zero-day':'#ghost-signal',protocol:'file:'}
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
// Reproduce a session with NIGHT_SEED=... node smoke.js.
let nightSeed = Number(process.env.NIGHT_SEED || 42)
assert(Number.isInteger(nightSeed) && nightSeed>0 && nightSeed<2147483647)
Math.random = () => (nightSeed = nightSeed * 16807 % 2147483647) / 2147483647
const noop = () => {}
const context = new Proxy(
  { createLinearGradient: () => ({ addColorStop: noop }), createRadialGradient: () => ({ addColorStop: noop }),
    getTransform: () => ({a:1,b:0,c:0,d:1,e:0,f:0}) },
  { get: (obj, key) => obj[key] ?? noop },
)
const elements = {}
function element() {
  return {
    width: 400,
    getContext: () => context,
    getBoundingClientRect: () => ({width:0}),
    style: { setProperty: noop },
    querySelector: element,
    querySelectorAll: () => [],
    lastElementChild: {},
    children: [],
    setAttribute: noop,
    append(el) {
      this.children.push(el)
    },
    showModal() {
      this.open = true
    },
    close() {
      this.open = false
      this.children = []
    },
  }
}
globalThis.document = {
  documentElement: {},
  body: element(),
  getElementById: (id) => (elements[id] ??= element()),
  createElement: element,
}
globalThis.window = {
  handlers: {},
  addEventListener(key, fn) {
    this.handlers[key] = fn
  },
}
Object.assign(globalThis, {
  innerWidth: 1280,
  innerHeight: 800,
  devicePixelRatio: 1,
  requestAnimationFrame: noop,
})
const saves = new Map()
// Keep the baseline deterministic on machines with Polish system locales.
saves.set('neon-syndicate-1', JSON.stringify({language: 'en', ...(process.argv.includes('--guide') ? { notes: ['perches'] } : {})}))
globalThis.localStorage = {
  getItem: (key) => saves.get(key) ?? null,
  setItem: (key, val) => saves.set(key, val),
}
registerHooks({
  load(url, context, next) {
    if (url.endsWith('.css')) return { source: '', format: 'module', shortCircuit: true }
    if (url.endsWith('/main.js')) {
      let source = fs
        .readFileSync(new URL(url), 'utf8')
        .replace(/new T.WebGLRenderer\([^)]*\)/, '{setSize(){},setRenderTarget(){},render(){}}')
      return { source: source + String.fromCharCode(10) + tests, format: 'module', shortCircuit: true }
    }
    return next(url, context)
  },
})
globalThis.assert = assert
globalThis.streetTest = await import('./roads.js')
if (process.argv.includes('--response')) globalThis.testLayout = await import('./layout.js')
globalThis.gridTest = await import('./render-grid.js')
if (process.argv.includes('--survey-resume')) {
  saves.set('neon-syndicate-1',JSON.stringify({language:'pl',intro:true,chapter:3,relay:1,surveyActive:true,survey:5,rep:8}))
}
if (process.argv.includes('--journal')) {
  saves.set('neon-syndicate-1',JSON.stringify({language:'en',intro:true,chapter:2,survey:4,
    surveyActive:true,relay:1,ledger:'accepted',air:['Song'],signals:['Beacon'],
    radioLog:[['IONA','Previous call'],['broken'],['PIP','<img src=x>']]}))
}
const tests = process.argv.includes('--race-intro') ? `
begin(true)
const event=vehicleEvents(false)[0]
enterCup(event)
assert(job.launch && job.index===0)
const entry=job
const position=ride.rigid.getPosition().clone()
const timeBefore=time
const savedSteady=data.steady
data.steady=false
job.launch.remaining=2.2
assert(cameraBeat(.016,ride,false).turn>.1,'Starting grid has its own camera angle')
job.launch.remaining=.5
assert.equal(cameraBeat(.016,ride,false).turn,0,'Camera settles before GO')
job.launch.remaining=4.35
data.steady=savedSteady
keys.add('KeyW')
for(let i=0;i<36;i++)update(.1)
assert(entry.launch&&entry.index===0&&time===timeBefore)
assert.equal(ride.rigid.getPosition().x,position.x)
assert.equal(ride.rigid.getPosition().y,position.y)
assert.equal(ride.speed,0)
hud()
assert(!$('race-launch').hidden)
for(let i=0;i<8;i++)update(.1)
assert(entry.index===1&&!entry.launch&&entry.limit===entry.seconds)
hud()
assert.equal($('race-launch-state').textContent,'GO')
update(.1)
assert(entry.limit<entry.seconds&&ride.rigid.getLinearVelocity().length()>0)
leaveCup()
keys.clear()
ride=talon
startRace(races[0])
const liveEvent=job
const gate=job.target
ride.deck=gate.deck
ride.rigid.setTransform({x:gate.x,y:gate.z},0)
ride.rigid.setLinearVelocity({x:0,y:0})
place(ride,gate.x,gate.z)
for(const o of cars)if(o!==ride&&dist(o,gate)<8)place(o,gate.x+20,gate.z)
routeCheckpoint()
assert(liveEvent.launch)
assert(Math.abs(ride.g.rotation.y-ride.angle)<.001)
racing()
panel.actions[1].onclick()
assert(!job)
ride=null
contract('Delivery')
const deliveryLimit=job.limit
update(.1)
assert.equal(job.limit,deliveryLimit)
hud()
assert(!$('job-handoff').hidden)
time=job.handoffUntil
update(.1)
assert(job.limit<deliveryLimit)
console.log('Closed and street race lineup, frozen grid, counted launch, clock and withdrawal OK')
` :
process.argv.includes('--mechanics') ? `
begin(true)
data.cash=12000
blockLife.open('Money & property')
panel.actions[2].onclick()
panel.actions[0].onclick()
assert(data.block.arcadeOwned)
const previousTill=data.block.arcadeTill
blockLife.tick(90)
assert.equal(data.block.arcadeTill,previousTill+125)
assert.equal(data.block.arcadeStock,1)
blockLife.bank()
panel.actions.find(o=>o.textContent.includes('Signal chips')).onclick()
panel.actions[0].onclick()
assert.equal(data.block.signalShares,1)
panel.actions[1].onclick()
assert.equal(data.block.signalShares,0)
panel.close()
assert(moorings.length>0)
const dock=moorings[0]
place(hero,dock.x,dock.z)
pool.offer(personalSkiff,flightDeck)
panel.actions[0].onclick()
assert(pool.owns(personalSkiff))
assert(registrations(data.vehicles).includes('skiff'))
panel.close()
recall(personalSkiff)
assert(personalSkiff.rigid && personalSkiff.boat)
drive()
assert(ride===personalSkiff,'Board the skiff from the quay')
boardFrame(1)
const initialX=ride.x
for(let i=0;i<60;i++)simulate(1/60,ride,host,1,0,false)
assert(Math.abs(ride.x-initialX)>1)
assert(Math.abs(ride.z-canalCenter(ride.x))<=8.35)
assert(!ride.immersion)
drive()
assert(!ride,'Disembark the skiff')
boardFrame(1)
place(hero,-1,11)
pool.offer(personalBike,flightDeck)
panel.actions[0].onclick()
panel.close()
recall(personalBike)
assert(personalBike.rigid && personalBike.bike && pool.owns(personalBike))
const gamesModule=await import('./tableGames.js')
assert.equal(gamesModule.pokerRank([0,1,2,3,12]),8)
assert.equal(gamesModule.pokerRank([0,13,26,39,12]),7)
assert.equal(gamesModule.pokerRank([9,22,36,47,5]),1)
const table=gamesModule.tableGames({menu,panel,pay,earn,tip,gain:blockLife.gain,random:()=>0})
const previousCash=data.cash
table.casino(()=>{})
panel.actions[0].onclick()
panel.actions[2].onclick()
assert.equal(data.cash,previousCash+1750)
table.play('Golf',()=>{})
panel.actions[3].onclick()
for(let i=0;i<120&&panel.tick;i++)panel.tick(.05)
assert(panel.actions.length>=2)
panel.close()
assert(derbyArena,'A physical derby arena exists')
const parkedRivals=[...derbyEntrants]
const carCountBeforeDerby=cars.length
openDerby()
ride=talon
place(talon,derbyArena.x,derbyArena.z)
talon.rigid.setTransform({x:talon.x,y:talon.z},0)
talon.speed=0
assert.equal(derbyAction(true),'Derby started')
const lineup=[...derby.entrants]
assert.deepEqual(lineup,parkedRivals,'the starter uses the cars already parked at the arena')
assert.equal(cars.length,carCountBeforeDerby)
const derbyTime=derby.remaining
for(let i=0;i<44;i++)update(.1)
assert(!derby.launch && derby.remaining===derbyTime)
assert(lineup.every((o,i)=>dist(o,derbyArena.starts[i])<.001))
for(let i=0;i<60;i++)simulate(1/60,talon,hero,0,0,false)
assert(lineup.some((o,i)=>dist(o,derbyArena.starts[i])>1))
const derbyCash=data.cash
for(const o of lineup)o.damage=.95
derbyTick(.05)
assert(!derby && lineup.every(o=>cars.includes(o)&&!o.derbyTarget) && data.cash===derbyCash+520)
assert(derbyNeedsReset,'the wrecks remain while the player is at the arena')
ride=null
place(hero,derbyArena.x,derbyArena.z)
derbyTick(.05)
assert(derbyNeedsReset && lineup.every(o=>o.damage>=.9),'the crew cannot reset wrecks in view')
place(hero,derbyArena.x+120,derbyArena.z+120)
snapFocus(hero.x,0,hero.z)
follow(.1,hero)
gameplayView.update(camera)
derbyTick(.05)
assert(!derbyNeedsReset && lineup.every((o,i)=>dist(o,derbyArena.starts[i])<.001&&!o.damage))
enter(den)
data.block.home=true
host.altitude=room.userData.plan.height
host.z=2.13
assert.equal(blockLife.indoor(den,host,11.62,true),'Pet Fuse')
data.weapons.push('pulse')
armory.equip(arsenal[0])
host.z=-5
assert.equal(blockLife.indoor(den,host,11.55,true),'Weapon rack & locker')
panel.actions[0].onclick()
assert(loftRack.visible && data.block.displayWeapon==='pulse')
let dryRoad
for(const street of streetTest.streets){
  if(dryRoad)break
  for(let i=1;i<street.points.length;i+=6){
    const from=street.points[i-1],to=street.points[i]
    const d=dist(from,to)
    if(d<.1)continue
    const dx=(to.x-from.x)/d,dz=(to.z-from.z)/d
    const x=from.x+dx*32,z=from.z+dz*32
    if(roadEdge(x,z)<-2.5&&clear(x,z,2.4)&&clear(x+dz*2,z-dx*2,1.2)&&clear(x-dz*2,z+dx*2,1.2)){
      dryRoad={x:from.x,z:from.z,dx,dz};break
    }
  }
}
assert(dryRoad)
const mobileTarget={...dryRoad,type:'Taxi',rigid:{getLinearVelocity:()=>new T.Vector2(dryRoad.dx*10,dryRoad.dz*10)}}
response.reset()
for(let n=0;n<200;n++)response.tick(.1,n*.1,4,mobileTarget,mobileTarget,0)
const interceptor=response.active.find(c=>c.block)
assert(interceptor?.slot===1 && dist(interceptor,mobileTarget)>0)
const checkpoint=interceptor.block
place(interceptor,checkpoint.x,checkpoint.z)
interceptor.rigid.setLinearVelocity({x:0,y:0})
response.tick(.1,20,4,mobileTarget,mobileTarget,0)
assert(checkpoint.ready && interceptor.limit===0)
response.reset()
assert(!interceptor.block)
console.log('Economy, registered vehicles, derby, apartment props, table games and roadblock state OK')
` :
process.argv.includes('--factions') ? `
begin(true)
assert.equal(factions.sites.length,3)
const site=factions.sites[0]
const cash=data.cash, cred=data.block.cred
function takeContract(){
  place(host,site.contact.x,site.contact.z)
  assert.equal(action(true),'Talk to '+site.faction+' broker')
  panel.actions[0].onclick()
  assert(film?.site)
  sceneStep(true)
  assert.equal(factions.current().site,site)
  return factions.current()
}
let factionTest=takeContract()
place(host,site.cache.x+.08,site.cache.z+.08)
energy=100
hack()
assert(scan && scan.targets[scan.index]===factionTest.camera)
scan.progress=scan.center
strikeLock()
scan.progress=scan.center
strikeLock()
assert(!scan && host===hero && factionTest.jamUntil===Infinity)
assert.equal(action(true),'Lift the sealed cargo')
assert.equal(factionTest.stage,'deliver')
place(host,site.contact.x,site.contact.z)
action(true)
panel.actions[0].onclick()
assert(!factions.current() && factionTest.guards.every(o=>!bots.includes(o)))
assert.equal(data.cash,cash+460)
assert.equal(data.block.cred,cred+2)
assert.equal(data.factions[site.faction],2)
factionTest=takeContract()
place(host,site.cache.x,site.cache.z)
factions.noise(host,24)
assert(factionTest.alarm)
assert.notEqual(action(true),'Lift the sealed cargo')
for(const guard of factionTest.guards){guard.resolve=1;knock(guard,2,1)}
assert.equal(action(true),'Lift the sealed cargo')
place(host,site.contact.x,site.contact.z)
action(true)
panel.actions[0].onclick()
assert.equal(data.cash,cash+820)
assert.equal(data.factions[site.faction],3)
assert(factions.trusted())
assert.equal(factions.reflex(time),'')
assert(factions.active(time+1) && !factions.active(time+2))
assert(factions.reflex(time+2))
factionTest=takeContract()
const guard=factionTest.guards[0]
place(host,guard.x+1.3*Math.sin(guard.g.rotation.y),guard.z+1.3*Math.cos(guard.g.rotation.y))
assert.equal(action(true),'Disable guard from behind')
assert(!guard.resolve&&!factionTest.alarm)
factions.jam(factionTest.camera,time)
place(host,site.cache.x,site.cache.z)
action(true)
place(host,site.contact.x,site.contact.z)
action(true)
panel.actions[1].onclick()
assert.equal(data.cash,cash+1540)
assert.equal(data.factions[site.faction],1)
assert(heat>0 && !factions.current())
heat=0
data.factions[site.faction]=2
place(host,site.contact.x,site.contact.z)
action(true)
panel.actions[1].onclick()
assert(film?.site)
sceneStep(true)
factionTest=factions.current()
assert(factionTest.captive)
factions.jam(factionTest.camera,time)
place(host,site.cache.x,site.cache.z)
assert.equal(action(true),'Release the courier')
assert.equal(factionTest.stage,'deliver')
place(host,site.contact.x,site.contact.z)
action(true)
panel.actions[0].onclick()
assert(factions.current(),'Cannot collect without the courier')
const escort=factionTest.captive
const startX=escort.x,startZ=escort.z
for(let n=0;n<100;n++)factions.tick(.05,{...factionState(),time:time+n*.05})
assert(Math.hypot(escort.x-startX,escort.z-startZ)>1)
assert(dist(escort,site.contact)<5)
action(true)
panel.actions[0].onclick()
assert(!factions.current()&&data.cash===cash+1540+575)
console.log('Faction approaches, fencing, Reflex and standing-gated courier rescue OK')
` :
process.argv.includes('--new-game') ? `
begin(true)
data.chapter=3
data.cash=4170
data.vehicles.push('talon')
let reloads=0
location.reload=()=>reloads++
newGame()
panel.actions.at(-1).onclick()
assert(!reloads&&saveSlots.activeKey()===storage)
newGame()
panel.actions[0].onclick()
assert.equal(reloads,1)
const fresh=saveSlots.activeKey()
assert(fresh!==storage)
assert.deepEqual(JSON.parse(localStorage.getItem(storage)).vehicles,['talon'])
assert.equal(JSON.parse(localStorage.getItem(storage)).chapter,3)
assert.equal(JSON.parse(localStorage.getItem(fresh)).chapter,undefined)
assert.equal(JSON.parse(localStorage.getItem(fresh)).cash,undefined)
assert(saveSlots.consumeLaunch()&&!saveSlots.consumeLaunch())
savedGames()
panel.actions[1].onclick()
assert.equal(reloads,2)
assert.equal(saveSlots.activeKey(),storage)
assert.equal(loadProgress().cash,4170)
assert.equal(campaignSaves('chrome-triads-zero-day-1',localStorage).activeKey(),'chrome-triads-zero-day-1')
assert(saveSlots.consumeLaunch())
pauseMenu()
panel.actions.at(-1).onclick()
assert(panel.innerHTML.includes('Return to Main Menu'))
panel.actions.at(-1).onclick()
assert.equal(reloads,2,'Back leaves the current session open')
panel.actions.at(-1).onclick()
const setItem=localStorage.setItem
localStorage.setItem=()=>{throw Error('Storage unavailable')}
panel.actions[0].onclick()
assert.equal(reloads,2,'failed save keeps the game open')
assert(panel.innerHTML.includes('Could not save your game'))
localStorage.setItem=setItem
data.cash+=90
panel.actions[0].onclick()
assert.equal(reloads,3)
assert.equal(saveSlots.activeKey(),storage)
assert(!saveSlots.consumeLaunch(),'returning loads the title without auto-resuming')
assert.equal(loadProgress().cash,4260)
console.log('Main Menu save and cancellation, retry, new slots, resume and campaign isolation OK')
` : process.argv.includes('--ownership') ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=i=>panel.actions[i].onclick()
place(hero,0,-184)
const old={x:talon.x,z:talon.z}
assert.deepEqual(registrations(['swift','unknown','swift','taxi']),['swift'])
assert(!pool.owns(talon)&&!pool.owns(raceTaxi))
key('KeyC')
assert.equal(dist(old,talon),0)
const borrowed=cars.find(c=>c.canFly&&c!==talon&&!airService.fleet.includes(c))
assert(borrowed&&!pool.owns(borrowed))
const parking={x:borrowed.x,z:borrowed.z}
recall(borrowed)
assert.equal(dist(borrowed,parking),0)
data.cash=100
key('KeyY');choose(3);choose(0);choose(0)
assert(pin&&dist(pin,yard.fleet[0])===0&&!pool.owns(yard.fleet[0]))
pin=null
key('KeyY');choose(2)
assert(panel.innerHTML.includes('Need ₡1100'))
choose(0)
assert(!pool.owns(talon)&&data.cash===100)
data.cash=2000
choose(2);choose(1)
assert(!pool.owns(talon)&&data.cash===2000)
choose(2)
const buy=panel.actions[0]
buy.onclick();buy.onclick()
assert(pool.owns(talon)&&data.cash===800)
assert.deepEqual(loadProgress().vehicles,['talon'])
assert.equal(dist(old,talon),0)
panel.close()
heat=1;key('KeyC');assert.equal(dist(old,talon),0)
heat=0;key('KeyC');assert(dist(hero,talon)<17)
blockLife.open();choose(2);choose(1);choose(0)
assert(pool.owns(raceTaxi)&&loadProgress().block.taxi&&data.cash===150)
panel.close();key('KeyY');choose(5)
assert(dist(hero,raceTaxi)<17&&data.cash===150)
assert(!pool.owns(cars.find(c=>c.type==='Taxi'&&c!==raceTaxi)))
blockLife.begin('supply')
assert(!blockLife.route)
data.block.business=true
blockLife.begin('supply')
ride=raceTaxi
place(ride,pin.x,pin.z)
blockLife.street(ride,true)
ride=null
assert(blockLife.vehicle===raceTaxi)
recall(raceTaxi)
assert($('message').textContent.includes('Finish the active job'))
console.log('Market, ownership, public vehicles, saves, wanted lock and Night Cab OK')
` : process.argv.includes('--radio') ? `
{
 begin(true)
 const key=code=>window.handlers.keydown({code,preventDefault(){}})
 key('F6')
 assert.equal(panel.className,'tuner')
 assert.equal(panel.actions.length,9)
 panel.actions[5].onclick()
 assert.equal(data.radio,6)
 assert.equal(loadProgress().radio,6)
 key('KeyN')
 assert.equal(data.radio,0)
 assert(panel.actions[7].disabled)
 key('Comma')
 assert.equal(data.radio,6)
 key('Period')
 key('F6')
 assert(!panel.open)
 key('KeyN')
 assert.equal(data.radio,0)
 key('Comma')
 assert.equal(data.radio,6)
 settings()
 panel.actions[0].onclick()
 panel.actions[1].onclick()
 assert.equal(panel.className,'tuner')
 panel.actions[8].onclick()
 assert.equal(panel.className,'settings')
 console.log('Six station presets, controls, settings, off and saved station OK')
}
` :
process.argv.includes('--side-stories') ? `
{
begin(true)
if(inside)exit()
data.jade.step=8
data.rep=10
const finishFilm=()=>{if(film)sceneStep(true)}
const go=()=>{
  const entry=sideStories.tracked()
  assert(entry?.target)
  assert.equal(goal(),entry.target)
  placeCore(entry.target.x+.9,entry.target.z)
  assert(action())
  return entry
}
assert(!sideStories.available('names'))
data.indoorAuditDone=true
assert(sideStories.follow('names'))
const locations=[]
locations.push(go().target)
action(true);finishFilm()
const checkpoint=loadProgress()
assert.equal(checkpoint.sideStories.names.stage,1)
const reloaded=createSideStories(checkpoint,{
  names:[landmarks[12],landmarks[23],landmarks[17]],
  meter:{route:[landmarks[10],blackwater,reserveJunction,mercy],probes:reserveProbes},
},{meterReady:()=>true})
assert.equal(reloaded.tracked().target,landmarks[23])
trackCampaign()
assert(!sideStories.tracked() && data.sideStories.names.stage===1)
assert(sideStories.follow('names'))
locations.push(go().target)
action(true)
panel.actions[0].onclick()
assert.equal(data.sideStories.names.stage,1)
action(true)
panel.actions[1].onclick()
finishFilm()
assert.equal(loadProgress().sideStories.names.stage,2)
locations.push(go().target)
assert.equal(new Set(locations.map(o=>o.region)).size,3)
const namesCash=data.cash
action(true)
const publish=panel.actions[0].onclick
publish();finishFilm();publish()
assert.equal(data.cash,namesCash+1350)
assert(loadProgress().sideStories.names.ending.includes('anonymous'))
assert(!sideStories.follow('names') && !sideStories.tracked())
assert(sideStories.follow('meter'))
go();action(true);finishFilm()
assert.equal(data.sideStories.meter.stage,1)
assert.equal(reserveProbes.length,3)
for(const probe of reserveProbes){
  assert(pathTo(blackwater,probe).length,probe.name)
  const entry=go()
  assert.equal(entry.target,probe)
  energy=0
  const read=data.sideStories.meter.read.length
  action(true)
  assert.equal(data.sideStories.meter.read.length,read)
  energy=50
  action(true);finishFilm()
  assert.equal(energy,36)
  assert.equal(loadProgress().sideStories.meter.read.length,read+1)
}
const junction=go().target
assert.equal(junction,reserveJunction)
sideStories.tick(host)
assert(life.faults.has(junction))
action(true);finishFilm()
assert(!life.faults.has(junction))
assert.equal(loadProgress().sideStories.meter.stage,3)
go();action(true)
const meterCash=data.cash
panel.actions[1].onclick()
finishFilm()
assert.equal(data.cash,meterCash+800)
assert(loadProgress().sideStories.meter.ending.includes('share'))
assert(!sideStories.tracked())
assert.equal(new Set(jade.sites.map(o=>o.x+','+o.z)).size,6)
assert(Math.hypot(jade.sites[0].x-jade.sites[5].x,jade.sites[0].z-jade.sites[5].z)>400)
console.log('Two saved investigations, multi-district routing, evidence puzzle, grid repair, choices and campaign geography OK')
}
` :
process.argv.includes('--interior-security') ? `
{
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const completeLink=bot=>{
  energy=100
  key('KeyQ')
  assert(scan?.targets.includes(bot),bot.name)
  selectBot(scan.targets.indexOf(bot))
  for(let n=0;n<6 && scan;n++){
    scan.progress=scan.center
    strikeLock()
  }
  assert(!scan)
}
data.jade.step=9
data.rep=10
if(inside)exit()
takeControls(jade.crew.detective)
place(host,precinct.x,precinct.z)
assert.equal(action(),'Enter Precinct 4')
action(true)
assert(inside===precinct)
const security=roomSystems.state()
assert(security?.secure && security.camera && security.turret)
const local=(x,z)=>place(host,security.origin+x*security.plan.side,z)
const reach=point=>{
  const security=roomSystems.state()
  for(let x=-7;x<=7;x+=.5)for(let z=-2;z<6.5;z+=.5){
    const p={x:security.origin+x*security.plan.side,z,altitude:0}
    if(roomSystems.floor(p)&&dist(p,point)<10&&roomSystems.line(p,point)){
      place(host,p.x,p.z)
      return
    }
  }
  assert.fail('No visible approach to '+point.name)
}
reach(jade.crew.janitor)
completeLink(jade.crew.janitor)
assert(host===jade.crew.janitor && data.jade.step===10 && inside===precinct)
reach(security.camera)
completeLink(security.camera)
assert(security.bypassed && security.camera.offline>time && data.jade.step===10)
local(-1.3,-1.03)
assert.equal(roomVault(false),'Recover your hydraulic legs')
action(true)
assert(data.jade.step===12 && security.alert && heat>0 && inside===precinct && film?.action)
key('Escape')
assert(!film && inside===precinct)
reach(security.turret)
roomSystems.tick(.1,host,false)
assert(bolts.some(b=>b.enemy===security.turret),'the armed turret fires at a visible intruder')
clearRoomBolts()
const cop=patrols[0]
const door=streetExit(precinct)
Object.assign(cop,{active:true,dazed:0,defeated:false,returning:false})
place(cop,door.x,door.z+4.4)
police(.02,host)
assert(!cop.indoor,'police wait at the entrance before breaching')
time+=2
police(.02,host)
assert(cop.indoor && cop.inDoor && security.police.has(cop),'street police begin at the physical doorway')
const threshold=cop.z
time+=.3
roomSystems.tick(.02,host,false)
assert(cop.inDoor && cop.z<threshold,'the officer walks through the opening instead of appearing inside')
time+=.35
roomSystems.tick(.02,host,false)
assert(!cop.inDoor)
clearRoomBolts()
const before=shellHealth
place(host,cop.x,cop.z-1.6)
fireInterior(cop,host)
combat(.14)
assert(shellHealth<before,'an indoor police bolt damages the occupied chassis')
const after=health
exit()
assert(!cop.indoor && !bolts.some(b=>b.roomSite),'indoor projectiles do not cross the doorway')
assert(health===after)
const shop=stores.find(o=>o.brand)
enter(shop)
const clerk=roomSystems.state().clerk
assert(clerk?.g.visible)
const at=roomSystems.state().origin
energy=100
data.weapons.push('pulse')
armory.equip(arsenal[0])
place(host,clerk.x,clerk.z+1.05)
host.g.rotation.y=0
for(let n=0;n<3&&!clerk.defeated;n++){
  time+=.7
  attack(false)
  combat(.14)
}
assert(clerk.defeated,'player shots can destroy a shopkeeper')
const balance=data.cash
place(host,at,-.75)
assert.equal(action(),'Empty the till')
action(true)
assert.equal(data.cash,balance+210)
action(true)
assert.equal(data.cash,balance+210)
exit()
enter(shop)
assert.equal(roomSystems.counter(false),'Till empty • Counter closed')
assert.equal(data.cash,balance+210)
assert(loadProgress().robbedCounters.includes(roomSystems.state().key))
exit()
heat=0
auditBrief()
panel.actions[0].onclick()
assert(data.indoorAudit && goal()===auditSite)
enter(auditSite)
const audit=roomSystems.state()
assert(audit.secure==='audit' && !audit.turret)
reach(audit.camera)
completeLink(audit.camera)
assert(audit.bypassed)
place(host,audit.terminal.x,audit.terminal.z+.65)
const cleanPay=data.cash
assert.equal(action(),'Copy the auction transfer log')
action(true)
assert(data.indoorAuditDone && !data.indoorAudit && data.cash===cleanPay+550)
assert(loadProgress().indoorAuditDone)
audit.camera.offline=0
time=Math.ceil(time/(Math.PI*2/1.35))*(Math.PI*2/1.35)
const exposed={x:audit.camera.x,z:audit.camera.z+3,altitude:0}
assert(roomSystems.line(audit.camera,exposed),'the camera can see down its illuminated aisle')
roomSystems.tick(.35,exposed,false)
roomSystems.tick(.35,exposed,false)
assert(audit.alert,'remaining in the camera cone triggers the alarm')
console.log('Precinct route, Metro surveillance, body links, camera bypass, police breach, shooting and persistent robbery OK')
}
` :
process.argv.includes('--zero-day') ? `
{
 switchLanguage()
 begin()
 assert(jade)
 const intro=[
   ['orbital elevator','windy orbitalnej'],
   ['Uncle Bao','wujem Bao'],
   ['your own lieutenant','twój zastępca'],
   ['routine pickup','zwykły odbiór'],
   ['Sell the arm','ramię, nogi i korpus na sprzedaż'],
   ['Memory intact','Pamięć nienaruszona'],
   ['upstairs at my garage','piętrze nad moim warsztatem'],
   ['who bought my parts','kto kupił moje części'],
   ['press Q','naciśnij Q'],
 ]
 for(const [index,[english,polish]] of intro.entries()){
   const [,line]=film.lines[index]
   assert.equal(film.index,index)
   assert(tr(line).toLocaleLowerCase().includes(polish.toLocaleLowerCase()),tr(line))
   assert(line.includes(english),line)
   if(index===1)assert($('speech').textContent.includes('przyjaźnimy się od lat'))
   if(index>=6){
     assert(jade.liveShot(index)&&atStarterLoft(),'the opening ends at the actual starting loft')
     assert($('cinema-location').textContent.includes('Małe Shenzhen'))
   }else assert($('cinema-location').textContent.includes('Retrospekcja'))
   sceneFrame(.25)
   if(index<intro.length-1)sceneStep()
 }
 switchLanguage()
 function skip(){
   if(film){sceneFrame(.2);sceneStep(true)}
 }
 function check(n){
   skip()
   assert.equal(data.jade.step,n)
   update(.01);draw()
   const english=$('task').textContent
   switchLanguage()
   hud()
   assert.notEqual($('task').textContent,english,'missing Polish objective at Zero-Day step '+n)
   switchLanguage()
   hud()
   console.log(n,english)
 }
 function at(o){if(host===hero)placeCore(o.x,o.z);else place(host,o.x,o.z)}
 function link(o=goal()){
   while(releasedBodies.has(o) && (o.fall || o.linkOffline>time)){
     time+=.05
     updateReleasedBodies(.05,player())
   }
   energy=100
   hack()
   assert(scan&&scan.targets.includes(o),'cannot link '+o.name+' at '+dist(host,o)+' (sight '+lineClear(o)+', height '+level(host)+' to '+level(o)+', present '+jade.present(o)+', fall '+o.fall+', boarding '+!!boarding+', scan '+!!scan+')')
   selectBot(scan.targets.indexOf(o))
   while(scan){scan.progress=scan.center;strikeLock()}
   assert(host===o)
 }
 function use(){at(goal());action(true)}
 function pulse(){
   for(let i=0;panel.open&&i<5;i++){
     panel.tick([.68/1.12,.3/1.35,.56/1.58][i])
     panel.actions[0].onclick()
   }
   assert(!panel.open)
 }
 skip()
 assert(atStarterLoft() && data.block.home && armory.pack.canStore())
 journal()
 panel.actions[1].onclick()
 assert(panel.innerHTML.includes('Before the ambush') && panel.innerHTML.includes('Betrayed at the docks'))
 assert(!panel.innerHTML.includes('The list of buyers') && !panel.innerHTML.includes('Vex-9 returns'))
 panel.close()
 assert(action().includes('Loft'))
 const openingObjective=jade.goal()
 const parkedVan=cars.find(c=>c.jadeGetaway)
 assert(parkedVan?.jadeLocked && dist(parkedVan,jade.sites[0])<22,'the delivery van is parked before meeting the dock guards')
 move(host,-3.85,0)
 move(host,0,5.6)
 assert.equal(action(),'Lift to lobby')
 action(true)
 for(let i=0;i<32;i++)update(.05)
 assert.equal(host.altitude,0)
 move(host,-9.5,0)
 move(host,0,3.8)
 move(host,room.position.x-host.x,0)
 cityMap(true)
 $('map-garage').onclick()
 assert(pin.name==='Tweak’s workshop' && dist(pin,garageDoor())===0)
 pin=null
 assert.equal(action(),'Exit Tweak’s workshop')
 action(true)
 assert(!inside && jade.goal()===openingObjective)
 assert(pathTo(hero,openingObjective).length,'the first objective is reachable from the apartment')
 place(hero,openingObjective.x+2.25,openingObjective.z)
 check(0)
 const purse=data.cash
 damageHull(1,'Plasma bolt')
 assert.equal(health,0)
 showShutdown()
 assert($('loss-history').textContent.includes('exposed Core'))
 assert($('impact-label').textContent==='Core lost')
 assert.equal(data.cash,purse-Math.floor(purse*.2))
 $('respawn').disabled=false
 respawn()
 assert(dist(hero,jade.sites[0])<16 && clear(hero.x,hero.z,.48))
 assert.equal($('respawn').textContent,'Retry from checkpoint')
 assert(!guide.has('exchange') && !guide.has('maintenance') && !guide.has('coolant'))
 jade.market()
 assert.equal(panel.className,'exchange')
 assert(guide.has('exchange') && guide.has('commodities') && !guide.has('maintenance') && !guide.has('marketLeak'))
 assert.equal((panel.innerHTML.match(/exchange-row/g)||[]).length,4)
 assert(panel.actions[1].disabled)
 const beforeTrade=data.cash
 panel.actions[0].onclick()
 assert.equal(data.jade.stock[0],1)
 assert(!panel.actions[1].disabled)
 data.jade.bays[0]=[0,0,0,0]
 panel.actions[8].onclick()
 assert(panel.innerHTML.includes('Maintenance bay') && guide.has('maintenance'))
 assert(!panel.actions[0].disabled && panel.actions[1].disabled)
 panel.actions[0].onclick()
 assert.equal(data.jade.bays[0][0],1)
 assert(panel.actions[0].disabled && !panel.actions[1].disabled)
 panel.actions[1].onclick()
 assert.equal(data.jade.bays[0][0],0)
 assert.equal(data.jade.stock[0],1)
 delete data.jade.bays[0]
 panel.actions.at(-1).onclick()
 assert(panel.innerHTML.includes('Trade market'))
 panel.actions[1].onclick()
 assert.equal(data.jade.stock[0],0)
 assert.equal(data.cash,beforeTrade)
 panel.close()
 attack(true);assert(attackTime<0)
 const dockWorker=jade.goal()
 const checkpointGuards=[jade.crew.lotus,jade.crew.watch]
 assert(checkpointGuards.every(guard=>jade.present(guard)))
 checkpointGuards.forEach(guard=>{guard.inDoor=true})
 const oldSentry=[sentry.x,sentry.z], sentryAngle=sentry.g.rotation.y
 place(sentry,dockWorker.x,dockWorker.z+1)
 sentry.g.rotation.y=0
 assert(witnessed(dockWorker,true),'an officer facing the tether can report it')
 sentry.g.rotation.y=Math.PI
 assert(!witnessed(dockWorker,true),'an officer looking away cannot see the tether')
 sentry.g.rotation.y=0
 link()
 assert(heat>0&&possessionAlarmUntil>time)
 checkpointGuards.forEach(guard=>{guard.inDoor=false})
 place(sentry,...oldSentry)
 sentry.g.rotation.y=sentryAngle
 heat=0
 check(1)
 assert(!film && !$('comms').hidden, 'the dock encounter keeps the street camera and plays live dialogue')
 assert(!jade.present(jade.crew.vane) && !jade.allowed(jade.crew.vane))
 const guards=checkpointGuards
 time+=.65
 jade.tick(.05)
 assert(guards.some(guard=>fights.fighters.has(guard)),'the campaign uses the shared real-time fighter AI')
 for(const guard of guards){
   const approach=Array.from({length:16},(_,i)=>({
     x:guard.x+2.25*Math.sin(i*Math.PI/8),z:guard.z+2.25*Math.cos(i*Math.PI/8),
   })).find(p=>clear(p.x,p.z,.48)&&unobstructed(p,guard,1.05)&&pathTo(host,p).length)
   assert(approach,'the player can reach melee range of '+guard.name)
   place(host,approach.x,approach.z)
   host.g.rotation.y=Math.atan2(host.x-guard.x,host.z-guard.z)
   aim=null
   time+=1
   attack(true)
   assert(guard.defeated && guard.fall>0,'a real melee attack destroys '+guard.name)
   assert(!jade.allowed(guard),'a wreck cannot be hijacked')
   for(let i=0;i<80&&guard.fall;i++)advanceFall(guard,.025,move,props,fallContact)
   const up=new T.Vector3(0,1,0).applyQuaternion(guard.g.quaternion)
   assert(!guard.fall && up.y<.4,'the wreck stays down after knockback')
 }
 assert.equal(jade.enemies().length,0)
 assert(guards.every(guard=>loadProgress().jade.defeated.includes(guard.jade)))
 const oldTalon={x:talon.x,z:talon.z},count=cars.length
 const parkingSpot={x:parkedVan.x,z:parkedVan.z}
 use()
 assert(film?.action && !inside && dist(host,jade.sites[0])<5,'the gate animates at the dock checkpoint')
 const sceneTime=time, gateActor=host, gatePosition={x:host.x,z:host.z}
 window.handlers.keydown({code:'KeyW',preventDefault(){}})
 frame(previous+16)
 assert.equal(time,sceneTime)
 assert.equal(dist(gateActor,gatePosition),0)
 assert(!keys.has('KeyW'),'control is locked while the gate is opening')
 while(film)sceneFrame(.12)
 check(2)
 assert(loadProgress().jade.log.includes('Broke the checkpoint.'),'clearing the guards opens the combat route')
 jade.eject()
 assert(!film && data.jade.step===2)
 const van=parkedVan
 assert(cars.length===count&&dist(van,parkingSpot)<.05&&!pool.owns(van),'opening the gate neither spawns nor moves the van')
 assert.equal(goal(),van)
 place(host,van.x+1.9,van.z)
 drive()
 assert(!ride && van.jadeLocked)
 use();pulse();check(3)
 assert(!pool.owns(talon)&&dist(oldTalon,talon)===0&&!van.jadeLocked)
 assert.equal(goal(),jade.crew.tweak)
 drive()
 assert(!ride && !boarding, 'hotwiring does not let the exposed Core drive')
 takeControls(railLinks[0],true)
 assert.equal(host,hero,'the exposed Core cannot take manual train controls')
 time+=9
 const worker=jade.crew.dig
 place(host,worker.x,worker.z)
 link(worker)
 assert.equal(host,worker)
 assert.equal(goal(),van)
 assert.equal(drivingRestriction(yard.fleet[0]),'')
 assert(drivingRestriction(airService.fleet[0]).includes('pilot chassis'))
 place(host,van.x+1.9,van.z)
 drive();boardFrame(1)
 assert.equal(ride,van)
 assert.equal(goal(),jade.crew.tweak)
 drive();boardFrame(1)
 assert(!ride)
 at(jade.crew.tweak);action(true)
 assert(film && jade.liveShot(0) && !inside && dist(host,jade.sites[1])<12)
 assert($('cinema-location').textContent.includes('Wrench-Monkey’s'))
 check(4)
 assert(relayMission.unread(),'The district lead arrives after the workshop briefing')
 assert(!relayMission.tracked() && goal()===jade.goal(),'Receiving an optional lead keeps the campaign route')
 window.handlers.keydown({code:'KeyP',preventDefault(){}})
 assert(panel.innerHTML.includes('Scrap-Net communicator'))
 panel.actions[1].onclick()
 assert(panel.innerHTML.includes('Last Light') && panel.innerHTML.includes('original colony'))
 assert(!panel.innerHTML.includes(fieldStops[3].message),'Unrecovered recordings stay hidden')
 panel.actions[0].onclick()
 const firstRelay=fieldStops.find(stop=>stop.site==='Last Light')
 assert.equal(goal(),firstRelay)
 assert.equal(loadProgress().relayInbox.track,firstRelay.name)
 trackBusStop(centralStop)
 assert.equal(goal(),centralStop)
 pin=null
 assert.equal(goal(),firstRelay,'A temporary travel waypoint preserves the tracked case')
 trackCampaign()
 assert.equal(goal(),jade.goal())
 use();panel.actions[0].onclick();check(5)
 at(jade.sites[2]);link();check(6)
 const brute=host
 const beforeDrain={x:brute.x,z:brute.z}
 const drainCash=data.cash, drainHull=shellHealth
 energy=.1
 update(.05)
 assert(host===hero && !shutdown && health===100 && shellHealth===drainHull)
 assert(energy===0 && data.cash===drainCash && data.jade.step===6 && brute.linkOffline>time)
 assert(dist(hero,beforeDrain)<3 && $('message').textContent.includes('Link power depleted'))
 time=brute.linkOffline+.1
 at(brute);link(brute)
 brute.linkOffline=time+2
 update(.01)
 assert(host===hero && !shutdown && data.cash===drainCash && data.jade.step===6)
 assert($('message').textContent.includes('Control link offline'))
 time=brute.linkOffline+.1
 at(brute);link(brute)
 use();pulse()
 assert(film?.action && !jade.act(false),'wait for the crane magnet to land before reclaiming the arm')
 sceneFrame(.2)
 assert(film?.action,'crane animation lasts long enough to show the drop')
 check(7)
 use();check(8)
 at(jade.sites[3]);link();check(9)
 assert.equal(drivingRestriction(airService.fleet[0]),'')
 assert(drivingRestriction(yard.fleet[0]).includes('engineering chassis'))
 at(precinct)
 assert.equal(action(),'Enter Precinct 4')
 action(true)
 assert(inside===precinct)
 at(jade.crew.janitor);link(jade.crew.janitor);check(10)
 assert(drivingRestriction(van).includes('cannot drive vehicles'))
 at(jade.crew.vane);link(jade.crew.vane);check(11)
 const vaultStep=data.jade.step
 const vaultLog=data.jade.log.length
 const oldHero=hero.g.position.clone()
 hero.g.visible=false
 hero.g.removeFromParent()
 damageHull(100,'Police • Bolt',host)
 breakLink()
 assert(shutdown && $('loss-job').textContent.includes('Mission checkpoint'))
 $('respawn').disabled=false
 respawn()
 draw(0,false)
 assert(host===hero && !inside && !ride && hero.g.visible && hero.g.parent===scene)
 assert(level(hero)===0 && hero.g.position.distanceTo(oldHero)>2 && clear(hero.x,hero.z,.48))
 assert(dist(hero,precinct)<=20 && goal()===precinct && !heat)
 assert(data.jade.step===vaultStep && data.jade.log.length===vaultLog,'retry preserves the current vault objective without awarding it twice')
 at(precinct);action(true)
 assert(inside===precinct)
 at(jade.crew.vane);link(jade.crew.vane)
 check(11)
 const securityKite=jade.crew.kite
 const patrolPosition={x:securityKite.x,z:securityKite.z}
 assert(jade.present(securityKite) && !jade.allowed(securityKite),'the Kite is already patrolling before the vault alarm')
 const publicKiteHome={...machines.trio[2].home}
 at(roomSystems.state().terminal)
 action(true)
 assert(film?.action && inside===precinct,'the lockdown runs inside the active evidence room')
 assert.equal($('cinema-location').textContent,'Precinct 4 • Evidence vault')
 check(12);assert.equal(rating(),5)
 assert(jade.goal()===securityKite && dist(securityKite,patrolPosition)<2.3)
 assert.deepEqual(machines.trio[2].home,publicKiteHome)
 assert(!film,'lockdown plays in the live mission space')
 damageHull(100,'Police • Bolt',host)
 breakLink()
 assert(shutdown)
 $('respawn').disabled=false
 respawn()
 assert(host===hero && !inside && hero.g.visible && dist(hero,precinct)<=20)
 assert(data.jade.step===12 && rating()===5,'lockdown retry keeps recovered legs and restarts the escape')
 link();check(13)
 jade.eject()
 at(jade.sites[4]);link();check(14)
 use();pulse();check(15)
 link(jade.crew.samurai)
 use()
 assert.equal(data.jade.step,15)
 assert(film?.action && jade.objective().hint.includes('pod'))
 while(film)sceneFrame(.12)
 check(16)
 assert(jade.goal()!==den && dist(jade.goal(),den)<12,'the booster has its own marked launch pad nearby')
 use();pulse()
 assert.equal(data.jade.step,16,'the player stays at the launch site until the flight scene finishes')
 assert(film && jade.liveShot(0) && $('cinema-location').textContent.includes('Launch pad'))
 sceneStep()
 assert(!jade.liveShot(1) && $('cinema-location').textContent.includes('Meridian Exchange'))
 sceneStep(true)
 assert(film?.action && dist(hero,jade.sites[5])<6,'the flight hands off to the real landing court')
 check(17)
 assert(dist(hero,jade.sites[5])<6 && hero.g.position.y===0)
 use();check(18)
 use();assert(data.jade.emp && film?.action);skip()
 knock(jade.crew.kael,1,1);check(19)
 use()
 assert(film?.action && dist(hero,jade.sites[5])<5,'the head is fitted at the Spire safe')
 check(20)
 assert.equal(loadProgress().jade.step,20)
 assert(!JSON.parse(localStorage.getItem('neon-syndicate-1')).jade)
 assert(host===hero && !jade.exposed(),'Vex has his original chassis')
 place(hero,van.x+1.9,van.z)
 drive()
 assert(!ride && !boarding && $('message').textContent.includes('Vex needs a compatible host'))
 for(const craft of [personalBike,personalSkiff,airService.fleet[0],yard.fleet[0]])
   assert(drivingRestriction(craft).includes('Press Q to link'))
 takeControls(railLinks[0],true)
 assert.equal(host,hero,'rebuilt Vex cannot drive a train in his own chassis')
 heat=0
 enterCup(airCourse)
 assert(panel.innerHTML.includes('Vex needs a compatible host') && !ride && !cupSession)
 panel.close()
 journal();assert(panel.open && panel.className==='jade-journal')
 panel.actions[4].onclick()
 assert(data.jade.ghost)
 const civilian=robot(goal().x+2,goal().z,'Resident')
 at(goal());link(civilian)
 use();pulse()
 assert.equal(loadProgress().jade.turf,1)
 switchLanguage()
 draw()
 assert($('case').textContent.includes('Nowy start New Kowloon-7'))
 assert($('inbox').textContent.includes('SCRAP-NET'))
 assert($('money').textContent.endsWith('ZŁOM'))
 jade.market()
 assert(panel.innerHTML.includes('Płynne Złoto') && panel.innerHTML.includes('Czysty Krzem'))
 assert(panel.innerHTML.includes('Giełda towarów') && panel.innerHTML.includes('Cena'))
 panel.close()
 journal()
 assert(panel.innerHTML.includes('Odzyskane części korpusu'))
 panel.actions[1].onclick()
 const recap=panel.innerHTML
 assert(recap.indexOf('Zdrada w dokach')>=0 && recap.indexOf('Zdrada w dokach')<recap.indexOf('Lista kupców'))
 assert(recap.includes('Powrót Vexa-9') && !recap.includes('The Crimson Spire'))
 panel.close()
 const volunteer=robot(hero.x+2,hero.z,'Resident')
 takeControls(volunteer)
 assert(mergedBody())
 enter(places.find(o=>o.name==='Market'))
 shellHealth=26
 const coreHull=health, coolantBalance=data.cash
 services()
 assert(guide.has('coolant') && guide.has('supplies') && panel.innerHTML.includes('Chłodziwo od razu'))
 panel.actions[0].onclick()
 assert.equal(shellHealth,65,'coolant repairs the chassis shown in the HUD')
 assert.equal(health,coreHull)
 assert.equal(data.cash,coolantBalance-50)
 panel.actions[0].onclick()
 assert.equal(data.cash,coolantBalance-50,'the counter does not charge for a full hull')
 panel.close()
 controls()
 assert(panel.innerHTML.includes('Giełda towarów') && panel.innerHTML.includes('Chłodziwo • natychmiastowa naprawa'))
 assert(panel.innerHTML.includes('Zmagazynowane towary zostają'))
 panel.close()
 exit()
 jade.eject()
 assert(host===hero && !shutdown,'Voluntary ejection still saves the Core')
 const finalHost=robot(hero.x+2,hero.z,'Resident')
 takeControls(finalHost)
 const balance=data.cash, repair=jade.shrine()
 damageHull(20,'Collision',finalHost)
 assert(!shutdown && shellHealth===45)
 damageHull(70,'Collision',finalHost)
 update(.01)
 assert(shutdown && shutdown.target===finalHost && host===finalHost)
 assert.equal(data.cash,balance-Math.floor(balance*.2))
 assert.equal($('impact-cause').textContent,'45 → 0 HP  •  '+tr('Collision'))
 $('respawn').disabled=false
 respawn()
 assert(!shutdown && host===hero && dist(hero,repair)<.01 && health===100)
 for(const officer of bots.filter(o=>o.role==='Officer'))officer.inDoor=true
 for(const car of cars.filter(c=>c.type==='Patrol'))car.taken=true
 const witness=robot(5,-184,'Officer')
 const resident=robot(0,-184,'Resident')
 const stepBodies=seconds=>{
   for(let i=0;i<Math.round(seconds*20);i++){time+=.05;updateReleasedBodies(.05,player())}
 }
 const originalCry=music.cry
 let hostCries=0
 music.cry=(...args)=>{hostCries++;originalCry(...args)}
 takeControls(resident)
 window.handlers.keydown({code:'KeyR',preventDefault(){}})
 placeCore(-3,-184)
 stepBodies(1)
 assert(resident.fall && heat===0,'a released host is unconscious before reacting')
 stepBodies(2)
 assert(!resident.fall && releasedBodies.get(resident)?.phase==='flee' && heat>0,'a nearby officer picks up the resident’s call')
 assert.equal(hostCries,1,'recovering from an ejection plays an audible panic cry')
 music.cry=originalCry
 endBodyReaction(resident)
 heat=0
 witness.inDoor=true
 place(resident,0,-184)
 takeControls(resident)
 jade.eject()
 placeCore(-3,-184)
 stepBodies(3)
 assert(releasedBodies.get(resident)?.phase==='flee' && heat===0,'a civilian flees if no officer is nearby')
 endBodyReaction(resident)
 witness.inDoor=false
 place(resident,0,-184)
 takeControls(resident)
 jade.eject()
 placeCore(-24,-184)
 stepBodies(3)
 assert(releasedBodies.get(resident)?.phase==='flee' && heat===0,'the resident still flees but cannot report Vex after losing sight')
 takeControls(witness)
 const nextBody=robot(1,-184,'Resident')
 takeControls(nextBody)
 assert(witness.fall && host===nextBody,'switching directly also drops the former host')
 stepBodies(3)
 assert(releasedBodies.get(witness)?.phase==='flee' && heat>0 && dist(witness,{x:5,z:-184})>.4,'the released officer cries for help and runs after recovery')
 const {roof,actor}=roofWorkers[0]
 place(nextBody,actor.x+2,actor.z)
 nextBody.upper=roof
 nextBody.altitude=nextBody.g.position.y=roof.h
 jade.eject()
 assert(host===hero && hero.upper===roof && level(hero)===roof.h,'Vex ejects onto the same rooftop')
 energy=100
 hack()
 assert(scan?.targets.includes(actor),'Vex can scan a nearby rooftop worker after ejecting')
 cancelScan()
 console.log('All six chapters, Polish subtitles, trade, purge, released host recovery and legacy save isolation OK')
}
` :
process.argv.includes('--combat-gear') ? `
{
  begin(true)
  for(const o of bots)if(o!==host)o.inDoor=true
  place(hero,0,-184)
  function equip(id){
    clearBolts()
    time+=2
    energy=100
    attackAt=0
    data.inventory={[id]:'right'}
    data.weapons=[id]
    data.activeHand='right'
    data.equipped=id
    hero.g.rotation.y=0
    aim=null
  }
  const front=robot(0,-186,'Resident'),rear=robot(0,-183,'Resident'),side=robot(2,-184,'Resident')
  const [a,b]=props.filter(o=>o.role==='Crate')
  function park(o,x,z){
    o.rigid.setTransform({x,y:z},0)
    o.rigid.setLinearVelocity({x:0,y:0})
    place(o,x,z)
  }
  park(a,1,-187);park(b,0,-182)
  for(const id of ['blade','baton','katana','punch']){
    equip(id)
    attack(id==='punch')
    assert(front.fall&&!rear.fall&&!side.fall,'forward contact '+id)
    assert(!b.rigid.getLinearVelocity().length(),'rear crate is untouched')
    resetFall(front)
  }
  assert(a.rigid.getLinearVelocity().length()>0)
  equip('katana')
  follow(.1,hero)
  const clickAt=(x,z)=>new T.Vector3(x,1.3,z).project(camera)
  attack(false,true,clickAt(side.x,side.z))
  assert(side.fall&&!front.fall&&!rear.fall,'pointer directs the swing')
  const incoming={x:1.75,z:hero.z,dx:-1,dz:0,g:{visible:true}}
  const behind={x:-1.75,z:hero.z,dx:1,dz:0,g:{visible:true}}
  fights.shots.push(incoming,behind)
  hero.g.rotation.y=0
  combat(.01)
  assert(!incoming.g.visible&&behind.g.visible,'parry stays locked to the original direction')
  place(front,0,-189)
  time+=.4
  attack(false)
  assert(!front.fall)
  time+=.4
  attack(false)
  assert(front.fall,'third sweep extends reach')
  for(const o of [front,side,rear]){resetFall(o);o.inDoor=true}
  equip('rocket')
  park(a,2,-193);park(b,-2,-193)
  attack(false,true,clickAt(0,-193))
  assert(Math.abs(bolts[0].range-9)<.1)
  combat(.5)
  assert(!bolts.length&&waveTime===time)
  assert(a.rigid.getLinearVelocity().x>0&&b.rigid.getLinearVelocity().x<0)
  equip('coil')
  const chain=[-187,-191,-195,-199].map(z=>robot(0,z,'Resident'))
  attack(false)
  combat(.15)
  assert(chain.slice(0,3).every(o=>o.dazed>time)&&!chain[3].dazed)
  equip('sniper')
  attack(false)
  assert.equal(bolts[0].range,62)
  clearBolts()
  attackAt=0
  keys.add('KeyZ')
  keys.add('KeyD')
  for(let n=0;n<12;n++){update(.05);follow(.05,hero)}
  assert.equal(hero.x,0)
  assert.equal(hero.z,-184)
  assert(scopeOffset.length()>10&&halfHeight<7&&!$('optic').hidden)
  attack(false)
  assert.equal(bolts[0].range,90)
  keys.delete('KeyD')
  place(hero,-16,-186)
  const distant=robot(56,-186,'Resident')
  function distantShot(){
    equip('sniper')
    scopeOffset.set(72,0)
    follow(.1,hero)
    attack(false,true,clickAt(distant.x,distant.z))
    for(let i=0;i<60&&bolts.length;i++)combat(.04)
  }
  const cover=cars.find(c=>!c.flying&&!c.altitude&&!c.responding)
  // Live traffic can cross the test corridor during the earlier scope-pan simulation.
  for(const car of cars){
    if(car!==cover && car.x>-19 && car.x<59 && Math.abs(car.z+186)<3)park(car,car.x,-205)
  }
  park(cover,20,-186)
  distantShot()
  assert(!distant.fall&&cover.damage>0,'a parked car blocks a scoped shot')
  park(cover,2,-193)
  distantShot()
  assert(distant.fall,'scoped hit at 72 m')
  keys.clear()
  follow(.1,hero)
  assert(!scopeOffset.length()&&$('optic').hidden)
  console.log('Forward arcs, cursor aim, parry, finisher, rocket impact, chain stun and scope pan OK')
}
` :
process.argv.includes('--harness') ? `
{
  begin(true)
  const key=code=>{window.handlers.keydown({code,preventDefault(){}});keys.delete(code)}
  function park(o,x,z){
    o.rigid.setTransform({x,y:z},0)
    o.rigid.setLinearVelocity({x:0,y:0})
    o.rigid.setAngularVelocity(0)
    place(o,x,z)
  }
  function accept(){
    key('F4')
    panel.actions[5].onclick()
    panel.actions[0].onclick()
    if(film)sceneStep(true)
    return fieldJobs.current()
  }
  const station=accept()
  assert.equal(station.id,'lift')
  park(talon,station.plate.x,station.plate.z)
  fieldJobs.tick(.5)
  assert(!station.power)
  fieldJobs.tick(.6)
  assert(station.power)
  fieldJobs.stop()
  park(talon,0,-184)
  const r=accept()
  const roller=r.bot
  const crate=props.find(o=>o.role==='Crate'&&dist(o,r.plate)<5)
  assert(crate)
  place(hero,21,54)
  keys.add('KeyU')
  tether.grab(hero)
  for(let i=0;i<80;i++){
    if(i<30)move(hero,-.02,-.115)
    tether.tick(.04,host,i<40)
    simulate(.04,null,hero,0,0,false)
    fieldJobs.tick(.04)
  }
  keys.clear()
  assert(r.power,'tow a real street crate onto the relay pad')
  assert.equal(r.target,roller)
  place(hero,roller.x,roller.z+1.6)
  action(true)
  assert.equal(host,roller)
  key('KeyU')
  assert(host.carrying&&guide.has('harness'))
  key('KeyQ')
  assert(!scan)
  key('KeyU')
  assert(!host.carrying&&!level(hero))
  key('KeyU')
  place(host,r.launch.x,r.launch.z)
  key('Space')
  for(let i=0;i<55;i++){
    machines.control(host,.05,host.x<r.roof.x-.6?1:0,0,0,1,false,time)
    harness.follow(host,.05)
    assert.equal(hero.x,host.x)
    assert.equal(hero.altitude,host.altitude+1.25)
    fieldJobs.tick(.05)
  }
  assert(r.delivered&&!host.air&&host.perch)
  key('KeyR')
  assert.equal(host,hero)
  assert.equal(level(hero),r.roof.altitude)
  assert(action().includes('Transmit'))
  action(true)
  assert(loadProgress().fieldJobs.includes('lift'))
  assert(!fieldJobs.current())
  // The landing may be completed on foot after separating in midair.
  const second=accept()
  fieldJobs.tick(1.1)
  assert(second.power)
  vertical.reset(hero)
  place(hero,20,50)
  place(roller,20,49)
  roller.perch=null
  roller.altitude=roller.vx=roller.vz=0
  takeControls(roller)
  key('KeyU')
  key('Space')
  for(let i=0;i<30;i++){
    machines.control(roller,.05,roller.x<24.5?1:0,0,0,1,false,time)
    harness.follow(roller,.05)
    fieldJobs.tick(.05)
  }
  key('KeyR')
  assert(jump>15&&!second.delivered)
  for(let i=0;i<24;i++){combat(.04);fieldJobs.tick(.04)}
  assert(second.delivered&&level(hero)===r.roof.altitude)
  action(true)
  assert(!fieldJobs.current())

  vertical.reset(hero)
  place(hero,0,-180)
  const spare=machines.trio[0]
  place(spare,0,-179)
  takeControls(spare)
  for(const manual of [true,false]){
    if(host===hero)takeControls(spare)
    key('KeyU')
    assert(host.carrying)
    key('Space')
    for(let i=0;i<12;i++)update(.05)
    assert(level(hero)>10)
    if(manual)key('KeyR')
    else {shellHealth=0;update(.05)}
    assert(host===hero&&!spare.carrying&&jump>10)
    for(let i=0;i<60;i++)update(.05)
    assert(!jump&&!level(hero)&&!hero.upper)
  }
  // Empty Rollers can pull the same loads independently of the passenger.
  place(spare,6,-179)
  spare.vx=spare.vz=0
  park(crate,8.8,-179)
  takeControls(spare)
  keys.add('KeyU')
  tether.grab(host)
  for(let i=0;i<20;i++)update(.03)
  keys.clear()
  assert(crate.x<8.4&&!spare.carrying)
  key('KeyR')
  const fan=props.find(o=>o.role==='Jet fan')
  park(fan,5,-184)
  place(hero,5,-184)
  assert(vertical.land(hero,3,0,[fan]))
  guideFrame(.01)
  action(true)
  assert(lift>20&&guide.has('updraft'))
  for(let i=0;i<16;i++)combat(.05)
  assert(jump>9)
  console.log('Rescue harness, tow and vehicle switch, roof delivery, ejection, link loss and fan launch OK')
}
` :
process.argv.includes('--landings') ? `
import {obstacles as hulls, canal,streetFloor} from './layout.js'
import {topple as dropLamp} from './destruction.js'
import {walkway as testWalkway} from './exteriors.js'
{
  begin(true)
  for(const body of vehiclesAndCargo)body.rigid.setActive(false)
  for(const o of bots)if(o!==host)o.inDoor=true
  function descend(){
    for(let n=0;n<250&&jump;n++)combat(1/60)
    assert(!jump&&!takeoff)
  }
  function hop(x,z){
    leap()
    keys.add('Space')
    for(let i=0;i<26;i++)combat(1/60)
    keys.clear()
    move(host,x,z)
    descend()
  }
  const b=hulls.find(b=>b.top===2.84&&clear(b.x+b.s*1.6,b.z+b.c*1.6)&&Math.abs(b.z)<80)
  place(host,b.x+1.6*b.s,b.z+1.6*b.c)
  hop(-1.6*b.s,-1.6*b.c)
  assert.equal(host.upper?.fixture,b,'land on the canopy')
  assert.equal(level(host),b.top)
  move(host,.45*b.c,-.45*b.s)
  assert(Math.abs(dist(b,host)-.45)<.01)
  move(host,1.1*b.s,1.1*b.c)
  assert(jump>0)
  descend()
  assert(!level(host)&&clear(host.x,host.z,.47))
  const lamp=fixtures.find(o=>Math.abs(o.z)<20 && clear(o.x-1,o.z) && clear(o.x+1,o.z))
  place(host,lamp.x-1,lamp.z)
  hop(.75,0)
  assert(host.x>lamp.x-1&&host.x<lamp.x-.68,'glance off a post without resetting')
  place(host,lamp.x,lamp.z)
  assert(vertical.land(host,6,5,vehiclesAndCargo))
  dropLamp(lamp,0,1,7)
  update(.02)
  assert(!host.upper&&jump>4,'lose support with the lamp')
  descend()
  const load=props.find(o=>o.role==='Crate')
  const park=(o,x,z)=>{
    o.rigid.setActive(true)
    o.rigid.setTransform({x,y:z},0)
    o.rigid.setLinearVelocity({x:0,y:0})
    place(o,x,z)
  }
  park(load,0,-184)
  place(host,-2,-184)
  hop(2,0)
  assert.equal(host.upper?.carrier,load,'ride a crate')
  assert(action().includes('Kick off'))
  drive()
  assert(!ride&&!boarding)
  load.rigid.setLinearVelocity({x:3,y:0})
  for(let n=0;n<10;n++)update(.016)
  assert(host.x>.1&&dist(host,load)<.01)
  action(true)
  assert(jump>0&&takeoff.drift)
  move(host,0,3)
  descend()
  assert(!host.upper)
  const truck=cars.find(c=>c.tool)
  park(truck,0,-177)
  place(host,2,-177)
  hop(-2,0)
  assert.equal(host.upper?.carrier,truck,'work vehicle')
  move(host,2,0)
  descend()
  const rail=hulls.find(o=>o.quayRail && Math.abs(o.x-39)<12 && o.z<canal(o.x))
  assert(rail)
  place(host,rail.x,rail.z-1.6)
  move(host,0,2.4)
  assert(host.z<rail.z && !inWater(host),'quay rail blocks walking')
  const z=canal(39)
  place(host,39,z-12)
  move(host,0,3.2)
  assert(inWater(host)&&waterDepth(host.x,host.z)<.55,'slipway opens into the shallows')
  move(host,0,-3.2)
  assert(!inWater(host),'walk back out at the slipway')
  place(host,39,z-12)
  hop(0,6)
  assert(inWater(host)&&Math.abs(host.z-(z-6))<.1,'splash down in place')
  move(host,0,18)
  assert(!inWater(host)&&host.z>z+10,'swim out on the opposite bank')
  for(const shell of machines.trio.slice(0,2)){
    Object.assign(shell,{x:39,z:z-11,wall:null,altitude:0,vx:0,vz:6,vy:0,steer:0,pitch:0,bank:0})
    machines.launch(shell)
    for(let i=0;i<60;i++)machines.control(shell,1/60,0,1,0,1,false,time)
    assert(!shell.air&&submerged(shell.x,shell.z),'robot keeps its water landing')
    for(let i=0;i<500;i++)machines.control(shell,1/60,0,1,0,1,false,time)
    if(shell.role==='Roller'){
      assert(waterDepth(shell.x,shell.z)>=wadingLimit && shell.z<z+9.5,'wheeled shell stalls in deep water')
      assert(!machines.launch(shell),'a flooded Roller cannot jump out of deep water')
      const previousHost=host
      host=shell
      const previousHull=shellHealth
      chassisWaterContact(.1)
      assert(floodedChassis?.actor===shell && shellHealth===previousHull,'flooding has a warning period')
      chassisWaterContact(2.6)
      assert(shellHealth<=0 && lastHit.cause==='Chassis shorted in deep water')
      shellHealth=previousHull
      Object.assign(shell,{x:39,z:z-9.75,yaw:Math.PI,vx:0,vz:0})
      for(let i=0;i<24;i++)machines.control(shell,1/60,0,1,0,1,false,time)
      assert(inWater(shell)&&waterDepth(shell.x,shell.z)<wadingLimit,'Roller can enter the shallows from land')
      chassisWaterContact(3)
      assert(!floodedChassis&&shellHealth===previousHull,'shallows do not damage a Roller')
      host=previousHost
    }else assert(shell.z>z+10,'swimming shell clears the far bank')
    Object.assign(shell,{x:b.x,z:b.z,altitude:3.1,air:{vx:0,vz:0,vy:-2},vx:0,vz:0})
    for(let i=0;i<15;i++)machines.control(shell,1/60,0,0,0,1,false,time)
    assert.equal(shell.footing,b)
  }
  const rock=hulls.find(b=>b.sample&&b.r>2&&b.sample(b.x,b.z)>1)
  assert(rock)
  assert(streetFloor(rock.x,rock.z,100,0).h>1)
  testWalkway(0,-184,5,5,3.8)
  place(host,0,-184)
  leap()
  let peak=0
  for(let n=0;n<40;n++){combat(1/60);peak=Math.max(peak,jump)}
  assert(peak>1 && peak<1.8,'jump stops at the underside of an elevated walkway')
  descend()
  assert(vertical.land(host,5,3,vehiclesAndCargo)&&level(host)===3.8,'the same walkway supports a landing from above')
  vertical.reset(host)
  park(talon,0,-184)
  talon.flying=true
  talon.altitude=talon.lift=0
  for(let n=0;n<75;n++)simulate(1/60,talon,host,0,0,false)
  assert(talon.altitude>1 && talon.altitude<1.6,'aircraft lift stops under the walkway')
  park(talon,0,-193)
  for(let n=0;n<75;n++)simulate(1/60,talon,host,0,0,false)
  assert.equal(talon.altitude,talon.height??4.2,'lift resumes in clear air')
  const wall=lights.find(f=>f.block.x===-21.76 && f.dz===1)
  park(talon,wall.x+4,wall.z+4.5)
  talon.rigid.setLinearVelocity({x:0,y:-11})
  for(let n=0;n<45;n++)simulate(1/60,talon,host,0,0,false)
  assert(talon.z>wall.z && Math.abs(talon.speed)<2,'flying hull stops at a building facade')
  talon.rigid.setActive(false)
  const bike=cars.find(c=>c.bike)
  park(bike,0,-184)
  place(host,.95,-184)
  assert(!bodyContact(bike.rigid.getFixtureList(),host.x,host.z,0,.29),'motorcycle does not have a sedan-sized hull')
  assert(!vertical.land(host,3,0,[bike]),'cannot land on an invisible motorcycle shoulder')
  const roadCar=cars.find(c=>c.type==='Apex'&&!c.canFly)
  const moving=cars.find(c=>c.tool==='tow')
  function runPast(height){
    park(roadCar,0,-208)
    park(moving,0,-201)
    roadCar.step=0
    roadCar.deck=moving.deck=undefined
    moving.altitude=height
    moving.rigid.setLinearVelocity({x:0,y:-11})
    for(let n=0;n<60;n++)simulate(1/60,moving,host,0,0,false)
    return moving.z
  }
  assert(runPast(1.55)>-207,'partially overlapping hulls collide at different heights')
  assert(runPast(3.2)<-208,'a clear gap lets one vehicle pass over another')
  console.log('Canopy, roofs, ceiling hits, precise landings, stacked vehicles, swimming and terrain OK')
}
` :
process.argv.includes('--field') ? `
{
  begin(true)
  guide.key('Escape')
  const key=code=>window.handlers.keydown({code,preventDefault(){}})
  const click=i=>panel.actions[i].onclick()
  function accept(i){
    key('F4')
    assert.equal(panel.className,'crew')
    click(i)
    click(0)
    const r=fieldJobs.current()
    assert(film?.site && film.lines.length===2)
    sceneFrame(.2)
    sceneStep(true)
    assert.equal(goal(),r.pin)
    assert(guide.has('field'+r.id))
    if(r.bot){
      place(hero,r.bot.x,r.bot.z+2)
      action(true)
      fieldJobs.tick(.05)
      assert(host===r.bot||(host.rail&&host.rail===r.line))
    }
    return r
  }
  const initial=data.rep
  const grid=accept(0)
  action(true)
  assert.equal(grid.side,0)
  let arrived=false
  for(let i=0;i<1000&&fieldJobs.current();i++){
    const e=grid.enemies[0]
    if(e && !e.arrival){
      host.g.rotation.y=Math.atan2(host.x-e.x,host.z-e.z)
      attack(false)
    }
    combat(.05)
    energy=Math.min(100,energy+.2)
    time+=.05
    fieldJobs.tick(.05)
    if(!arrived && grid.enemies.length){
      const e=grid.enemies[0]
      assert(e.arrival && dist(e,grid.bot)>30 && e.g.position.y>20,'the first attacker flies in high from outside the defense area')
      arrived=true
    }
  }
  assert(arrived && grid.n===12)
  assert.equal(grid.hp,4)
  assert(data.fieldJobs.includes('grid'))
  key('KeyR')
  const failedGlass=accept(1)
  damageHull(100,'Police • Bolt',hero)
  showShutdown()
  assert(shutdown.checkpoint?.label===failedGlass.title)
  $('respawn').disabled=false
  respawn()
  const glass=fieldJobs.current()
  assert(glass && glass!==failedGlass && glass.id==='glass' && !film)
  assert(host===hero && hero.g.visible && clear(hero.x,hero.z,.48) && goal()===glass.pin)
  place(hero,glass.bot.x,glass.bot.z+2)
  action(true)
  assert(host===glass.bot)
  keys.add('KeyE')
  for(const p of glass.windows){
    const dx=p.x-host.x,dy=p.altitude-host.altitude
    for(let i=0;i<120;i++)machines.control(host,1/60,dx/12,-dy/12,0,1,false,time)
    assert(dist(host,p)<.1)
    assert(Math.abs(host.altitude-p.altitude)<.1)
    for(let i=0;i<46;i++)fieldJobs.tick(.05)
  }
  keys.clear()
  assert(data.fieldJobs.includes('glass'))
  key('KeyR')
  const count=props.length
  const supply=props.filter(o=>o.pontoon)
  assert.equal(supply.length,3)
  let span=accept(2)
  assert.equal(props.length,count)
  assert.deepEqual(span.crates,supply,'the bridge supplies were already at the bank')
  fieldJobs.stop()
  assert.equal(props.length,count)
  span=accept(2)
  assert.deepEqual(span.crates,supply,'abandoning does not remove or move the supplies')
  const p=span.target
  place(hero,p.x,p.z)
  assert(!fieldJobs.supports(p.x,p.z+12))
  for(const o of [...span.crates]){
    const dx=p.x-o.x,dz=p.z-o.z
    place(hero,o.x+dx*.38,o.z+dz*.38)
    tether.grab(hero)
    for(let i=0;i<80;i++){
      if(i<30)move(hero,dx*.026,dz*.026)
      tether.tick(.04,host,true)
      simulate(.04,null,hero,0,0,false)
      fieldJobs.tick(.04)
    }
  }
  assert.equal(span.n,3)
  navigate(hero,span.pin)
  assert(directions.some(o=>fieldJobs.supports(o.x,o.z)))
  assert(!pathTo(hero,span.pin,true).some(o=>fieldJobs.supports(o.x,o.z)))
  assert.equal(props.length,count-3)
  for(let i=0;i<120;i++){move(hero,0,.2);fieldJobs.tick(.04)}
  assert(data.fieldJobs.includes('span'))
  assert(fieldJobs.supports(p.x,p.z+12))
  const echo=accept(3)
  place(host,39,103)
  host.boost=0
  for(let i=0;i<450&&fieldJobs.current();i++){
    const p=echo.target
    if(echo.n!==1&&host.boost<=time)skill()
    machines.control(host,.05,(p.x-host.x)/2,(p.z-host.z)/2,0,1,true,time)
    time+=.05
    fieldJobs.tick(.05)
  }
  assert(data.fieldJobs.includes('echo'))
  key('KeyR')
  const rail=accept(4)
  for(const i of [1,3]){
    const d=rail.line.driver
    for(let k=0;k<600;k++){
      const delta=rail.line.stops[i].x-d.x
      if(Math.abs(delta)<3&&Math.abs(d.speed)<1.5)break
      driveTrain(rail.line,Math.sign(delta),Math.abs(delta)<1+d.speed*d.speed/44,.05)
      host.x=d.x
      fieldJobs.tick(.05)
    }
    action(true)
    fieldJobs.tick(.05)
  }
  assert(data.fieldJobs.includes('rail'))
  assert.equal(data.rep,initial+10)
  assert.equal(loadProgress().fieldJobs.length,5)
  key('KeyR')
  accept(0)
  for(let i=0;i<600;i++)fieldJobs.tick(.05)
  assert(!fieldJobs.current())
  assert.equal(data.rep,initial+10)
  console.log('Field contracts • tower defense, wall surveillance, cargo bridge, Kite pursuit and train evacuation OK')
}
` : process.argv.includes('--guide') ? `
{
  const key=code=>window.handlers.keydown({code,preventDefault(){}})
  const click=i=>panel.actions[i].onclick()
  key('F1')
  assert.equal(panel.className,'manual')
  assert(!panel.innerHTML.includes('Ramen Rush') && !panel.innerHTML.includes('Two bodies'))
  key('F1')
  miniGames()
  assert.equal(panel.actions.length,2)
  assert.equal(panel.actions[0].textContent,'Explore the city')
  assert(!panel.innerHTML.includes('Memory game'))
  panel.close()
  begin()
  sceneStep(true)
  assert(guide.touring && !$('mentor').hidden)
  const then=time
  frame(previous+16)
  assert.equal(time,then)
  for(const id of ['move','bars']){
    key('Enter')
    assert(guide.touring,id)
  }
  key('Enter')
  assert(!guide.touring && loadProgress().toured)
  guide.start()
  assert(!guide.touring)
  key('F1')
  click(0)
  assert(guide.touring)
  key('Escape')
  assert(!guide.touring && !panel.open)
  key('KeyI')
  assert(guide.has('inventory') && !panel.innerHTML.includes('guide-inline'))
  key('F1')
  assert.equal(panel.className,'manual')
  assert(panel.innerHTML.includes('Inventory') && !panel.innerHTML.includes('Arcade cabinets'))
  assert(!panel.innerHTML.includes('Landing on objects') && !data.notes.includes('perches'))
  click(1)
  assert(pin.mystery && !pin.name.includes(pin.mystery.site.name))
  const lead=pin.mystery
  place(hero,pin.x,pin.z)
  if(lead.door)enter(lead.site)
  guideFrame(.01)
  assert(guide.has(lead.id) && !pin)
  if(inside)exit()
  const arcadeSite=places.find(o=>o.id===5)
  enter(arcadeSite)
  guideFrame(.02)
  assert(guide.has('arcade'))
  assert(loadProgress().notes.includes('arcade'))
  assert(!guide.discover('arcade') && $('mentor').hidden)
  exit()
  host.upper={carrier:talon}
  guideFrame(.02)
  assert($('mentor').hidden && !data.notes.includes('perches'))
  host.upper=null
  assert(guide.discover('weaver',true))
  guide.tick(.01,true)
  assert(!$('mentor').hidden && $('mentor-title').textContent==='Weaver')
  assert(guide.discover('cargo',true))
  guide.tick(.01,false)
  guide.tick(.01,true)
  assert($('mentor').hidden && data.notes.includes('cargo'))
  miniGames()
  assert(panel.actions.length<=5)
  panel.close()
  controls()
  assert(panel.innerHTML.includes('Arcade cabinets'))
  click(panel.actions.length-2)
  assert(data.noHints)
  panel.close()
  guide.discover('rail',true)
  guide.tick(1,true)
  assert($('mentor').hidden)
  setLanguage('pl')
  controls()
  assert(panel.innerHTML.includes('Sterowanie metrem'))
  console.log('HUD tour, skip and replay, contextual hints, mystery lead, hidden entries, saved unlocks and Polish guide OK')
}
` : process.argv.includes('--block') ? `
{
  begin(true)
  const click=i=>panel.actions[i].onclick()
  const at=(p=pin)=>place(hero,p.x,p.z)
  const testCar=talon
  blockLife.open()
  assert(panel.open)
  panel.close()
  blockLife.bank()
  const cash=data.cash
  click(0)
  assert.equal(data.block.bank,100)
  click(1)
  assert.equal(data.cash,cash)
  click(1)
  assert.equal(data.block.shares,1)
  blockLife.tick(36)
  blockLife.bank()
  click(2)
  assert(data.cash>cash && !data.block.shares)
  panel.close()
  blockLife.business()
  click(0)
  panel.close()
  blockLife.tick(90)
  assert.equal(data.block.till,95)
  blockLife.begin('supply')
  at()
  ride=testCar
  place(ride,hero.x,hero.z)
  action(true)
  assert.equal(pin.stage,'deliver')
  place(ride,pin.x,pin.z)
  action(true)
  ride=null
  assert(!pin && data.block.stock===5)
  blockLife.begin('date')
  const club=nearest(places,pin,p=>p.name==='Karaoke')
  enter(club)
  place(hero,room.position.x+room.userData.plan.side*4.6,1.55)
  assert.equal(action(),'Meet Nix')
  action(true)
  click(0)
  assert(data.block.trust===1 && !pin)
  exit()
  blockLife.begin('scout')
  at()
  update(.02)
  assert.equal(pin.stage,'scout','reaching the door preserves the interact prompt')
  action(true)
  click(1)
  assert.equal(pin.stage,'park')
  ride=testCar
  place(ride,pin.x,pin.z+5)
  action(true)
  ride=null
  at()
  action(true)
  click(2)
  assert.equal(pin.stage,'escape')
  ride=testCar
  place(ride,pin.x,pin.z)
  const before=data.cash
  action(true)
  assert.equal(data.cash,before+1125)
  assert(data.block.heists===1 && !pin)
  assert(film && film.title==='Missing hours')
  sceneFrame(.02)
  sceneStep(true)
  ride=null
  for(const approach of ['stealth','hack','fight']){
    blockLife.begin('scout')
    at()
    action(true)
    click(0)
    ride=testCar
    place(ride,pin.x,pin.z+6)
    action(true)
    ride=null
    at()
    if(approach==='stealth'){
      data.block.clock=200
      action(true)
      click(0)
      assert.equal(pin.stage,'entry')
      blockLife.tick(7)
      action(true)
      click(0)
    }else if(approach==='hack'){
      host=robot(hero.x,hero.z,'Engineer')
      action(true)
      click(1)
      host=hero
    }else{
      action(true)
      click(2)
      assert.equal(fights.gang.length,2)
      fights.finish(true)
      assert(heat)
      heat=0
    }
    assert.equal(pin.stage,'escape')
    blockLife.tick(181)
    assert(!pin && !blockLife.route && data.block.heists===1)
  }
  enter(den)
  assert.equal(blockLife.indoor(den,{altitude:4,z:0},14,true),'Loft • purchase')
  assert(!data.block.coffee&&!data.block.home)
  panel.close()
  blockLife.home()
  click(0)
  assert(data.block.home)
  place(hero,room.position.x+13.5,-4.5)
  hero.altitude=room.userData.plan.height
  action(true)
  health=47
  click(0)
  assert(health===100 && data.block.rest>data.block.clock)
  assert(loadProgress().block.home)
  data.cash+=1200
  underglowMenu()
  assert(!data.block.kit)
  click(0)
  assert(ownsTalon())
  panel.close()
  underglowMenu()
  click(0)
  assert(talon.accent.visible && data.block.kit)
  implants()
  click(1)
  assert.equal(data.block.socket,'Veil')
  data.weapons.push('pulse')
  data.inventory.pulse='right'
  gearWheel()
  click(0)
  benchMods()
  click(0)
  assert.equal(data.block.mods.pulse,'Hush')
  exit()
  renderer.domElement={style:{}}
  startPhoto()
  const photoZoom=photo.cam.zoom
  photoKey('Equal')
  assert(photo.cam.zoom>photoZoom)
  photoKey('NumpadSubtract')
  assert(Math.abs(photo.cam.zoom-photoZoom)<.001)
  const frozen=time
  photoKey('KeyF')
  photoKey('KeyP')
  frame(previous+20)
  assert(photo.filter===1 && time===frozen)
  photoKey('Escape')
  assert(!photo && !$('hud').hidden)
  place(hero,0,-184)
  keys.add('KeyW')
  slideStart()
  assert(slide && energy===86)
  update(.08)
  assert(Math.hypot(hero.x,hero.z+184)>.6)
  keys.clear()
  const bystander=robot(0,-182,'Resident')
  scan={targets:[bystander],index:0}
  quickHack()
  assert(!scan && bystander.dazed>time)
  console.log('Bank, market movement, club, delivery, Nix, social heist, loft and photo pause OK')
}
` : process.argv.includes('--body') ? `
{
  begin(true)
  const officer=patrols[0]
  place(hero,0,-184)
  place(officer,0,-192)
  officer.active=true
  heat=14
  const crate=props[0]
  place(crate,1.8,-190.5)
  const other=robot(40,-184,'Engineer')
  takeControls(other)
  for(let i=0;i<60;i++){
    time+=.025
    police(.025,other)
    if(i===12){
      combatHud()
      assert(!$('danger0').hidden)
      assert(fights.fighters.get(officer).attack.distance===8)
    }
  }
  combatHud()
  assert.equal(health,90)
  const state=fights.fighters.get(officer)
  assert($('hurt-report').textContent.includes('Police • Bolt'))
  assert.equal(state.shelter?.block,crate,'the officer reserves nearby cover after firing')
  let reachedCover=false
  for(let i=0;i<17;i++){
    time+=.025
    police(.025,other)
    if(state.shelter && dist(officer,state.shelter)<.3)reachedCover=true
  }
  assert(reachedCover,'officer moves behind crate before stepping out to peek')
  assert(shellHealth===65 && !$('body-tag').hidden && !$('hurt-report').hidden)
  damageHull(70,'Collision')
  update(.01)
  assert(host===hero && !shutdown && health===90 && other.dazed>time)
  takeControls(other)
  health=2
  damageHull(20,'Police patrol scan',hero,officer)
  update(.01)
  assert(shutdown && health===0 && shellHealth===65)
  assert(shutdown.target===hero&&$('impact-label').textContent==='Body lost')
  frame(previous+50)
  assert(dist(focus,hero)<1&&$('impact-cause').textContent.includes('Police patrol scan'))
  console.log('Remote police aim, warnings, separated health, shell loss and fatal body damage OK')
}
` : process.argv.includes('--contacts') ? `
import { obstacles as streetHulls } from './layout.js'
import { topple,restorePole } from './destruction.js'
{
  begin(true)
  assert(bots.every(o=>!o.ambient || clear(o.x,o.z,.4)),'no pedestrian spawned in a fixture')
  assert(stores.every(s=>!footContact(streetWorld,[],host,s.x,s.z,0)),'unoccupied entry mats')
  for(const o of [...cars,...props])o.rigid.setActive(false)
  const citizen=robot(0,-184,'Resident')
  for(const o of bots)if(o!==host && o!==citizen)o.inDoor=true
  citizen.step=1
  place(hero,-2,-184)
  move(hero,5,0,.48,5)
  assert(hero.x<-.96 && hero.x>-.99,'cannot cross a person with a long step')
  assert(citizen.giveWay && citizen.braceUntil>time)
  separateWalkers(.05,hero)
  assert(citizen.x>0 && Math.abs(citizen.z+184)>.04,'walker steps aside')
  time+=1
  place(citizen,0,-184)
  move(hero,3,0,.48,23)
  assert(citizen.fall && citizen.toss.vx>0,'dash transfers momentum')
  resetFall(citizen)
  citizen.altitude=4
  move(hero,3,0)
  assert(hero.x>1,'upper floors stay independent')
  citizen.inDoor=true
  for(const item of [raceTaxi,props.find(o=>o.round)]){
    item.rigid.setActive(true)
    item.rigid.setTransform({x:0,y:-184},Math.PI/2)
    item.rigid.setLinearVelocity({x:0,y:0})
    place(item,0,-184)
    place(hero,-4,-184)
    move(hero,8,0,.48,9)
    assert(Math.abs(hero.x+(item.type?2.87:.96))<.02,'rotated vehicle or round drum')
    if(item.cargo)assert(item.rigid.getLinearVelocity().x>0,'foot shove')
    item.rigid.setActive(false)
  }
  const lamp=fixtures.find(o=>Math.abs(o.z)<20 && clear(o.x-1,o.z) && clear(o.x+1,o.z))
  assert(lamp && !clear(lamp.x,lamp.z))
  place(hero,lamp.x-1,lamp.z)
  move(hero,2,0)
  assert(Math.abs(hero.x-lamp.x+.69)<.02,'pole stops dash')
  topple(lamp,0,1,7)
  assert(clear(lamp.x,lamp.z))
  move(hero,1,0)
  assert(hero.x>lamp.x,'no invisible upright shaft')
  restorePole(lamp)
  assert(!clear(lamp.x,lamp.z))
  const stalls=streetHulls.filter(b=>b.top===2.84)
  assert(stalls.length>0)
  const b=stalls.find(b=>clear(b.x+b.s*1.6,b.z+b.c*1.6) && Math.abs(b.z)<80)
  place(hero,b.x+b.s*1.6,b.z+b.c*1.6)
  move(hero,-b.s*3.2,-b.c*3.2)
  assert(dist(hero,b)>1.11 && dist(hero,b)<1.17,'counter stops player along local normal')
  for(const shop of stores){
    assert(clear(shop.x,shop.z,.5),'clear entry mat')
    const {x,z,sx,sz}=shop.block
    assert(!clear(x+shop.dx*10.16*sx+shop.dz*1.25*sz,z+shop.dz*10.16*sx-shop.dx*1.25*sz,.03),'solid door jamb')
  }
  console.log('Foot contacts • pedestrian yield, dash, floors, car, drum, lamps and '+stalls.length+' stalls OK')
}
` : process.argv.includes('--journeys') ? `{
begin(true)
function visitService(s){
  const rail=!!s.line
  place(hero,s.x+6,s.z+2)
  streamCrowd(hero,host)
  let person,held=0
  const states=new Set()
  for(let i=0;i<1800;i++){
    time+=.05
    vertical.tick(.05,hero,vehiclesAndCargo,null,bots,hero)
    const manual=s.cab && person?.journey?.phase==='enter' && held<40
    trips.tick(time,.05,hero,manual?{roof:s,x:s.x,z:s.z}:host,null,false,null)
    if(manual){
      held++
      assert(!s.motion && person.journey.phase==='enter','resident waits for manual control')
    }
    life.tick(time,.05,hero,host,null,false)
    for(const o of trips.active)if(!o.inDoor)life.walk(o,.05,hero)
    if(!person && s.visitor)person=s.visitor
    if(!person)continue
    if(!person.journey){
      if(!states.has('enter')){person=null;continue}
      break
    }
    const phase=person.journey.phase
    if(phase==='browse'){
      s.rigid.setLinearVelocity({x:3,y:0})
      trips.tick(time,.05,hero,host,null,false,null)
      assert(!s.visitor && !person.journey,'moving the cart interrupts the visit')
      return
    }
    states.add(phase)
    if(phase==='ride')assert(Math.abs(person.x-service(s.line,time).x)<4)
    if(phase==='riding')assert(Math.abs(level(person)-s.cab.position.y)<.01)
  }
  assert(person && !person.journey && !person.inDoor && !level(person))
  if(s.name==='Metro'){
    assert(states.has('express') && states.has('exit'))
    assert(places.some(q=>q.name==='Metro' && q.block!==s.block && dist(q,person)<.1))
    return
  }
  for(const name of rail?['approach','wait','board','ride','alight','down']:['approach','board','riding','view','return','exit'])
    assert(states.has(name),name)
  if(rail)assert(s.line.stops.some(q=>q!==s && dist(q,person)<2))
  else assert(held===40 && dist(s,person)<3 && !s.motion)
}
visitService(platforms[1])
visitService(roofs[1])
visitService(props.find(o=>o.role==='Noodle cart'))
visitService(places.find(s=>s.name==='Metro'))
const deck=roofs[1].cab.children[0]
assert(deck.geometry.attributes.finishId.array.some(v=>v>0))
assert.equal(deck.material.clone().onBeforeCompile,deck.material.onBeforeCompile)
console.log('Express metro, scheduled rail, roof trip, manual lift priority, interrupted cart visit and surface materials OK')
}
` : process.argv.includes('--reactions') ? `
{
begin(true)
const walk=(o,x,z)=>place(o,o.x+x,o.z+z)
const origin={x:hero.x,z:hero.z}
const yaw=hero.g.rotation.y
function trajectory(rate){
  place(hero,origin.x,origin.z)
  startFall(hero,9,0)
  let contacts=0,peak=0
  for(let i=0;i<rate*2 && hero.fall;i++){
    advanceFall(hero,1/rate,walk,[],()=>contacts++)
    peak=Math.max(peak,hero.g.position.y)
  }
  assert(contacts>=1 && peak>.7)
  assert.equal(hero.toss,null)
  assert.equal(hero.g.rotation.y,yaw)
  assert.equal(hero.g.position.y,level(hero))
  return hero.x-origin.x
}
const travel=trajectory(30)
assert(travel>2 && Math.abs(travel-trajectory(120))<.001)
startFall(hero,7,0)
let bounced=false
advanceFall(hero,.04,(o,x,z)=>walk(o,Math.min(x,0),z),[],(o,speed,wall)=>bounced=wall)
assert(bounced && hero.toss.vx<0)
resetFall(hero)
const box=props.find(o=>!o.round && !o.spec)
const center={x:box.x,z:box.z,y:level(box)+box.tumble.height,dx:1,dz:0}
assert(cargoContact(box,center))
box.tumble.height+=2
assert(!cargoContact(box,center))
assert(cargoContact(box,{...center,y:center.y+2}))
box.tumble.height-=2
place(hero,box.x-.82,box.z)
box.rigid.setLinearVelocity({x:8,y:0})
assert(!cargoStrike(hero,box,level(box)))
box.rigid.setLinearVelocity({x:-8,y:0})
assert(!cargoStrike(hero,box,level(box)+4))
assert(cargoStrike(hero,box,level(box)))
assert(hero.hitX<0 && box.rigid.getLinearVelocity().x>-8)
resetFall(hero)
box.rigid.setLinearVelocity({x:0,y:0})
startFall(hero,8,0)
advanceFall(hero,.03,walk,[box],()=>{})
assert(hero.toss.transferred && box.rigid.getLinearVelocity().x>0)
resetFall(hero)
place(hero,origin.x,origin.z)
hitCover(box,{...center,y:center.y+.4})
assert(Math.hypot(box.tumble.wx,box.tumble.wz)>1)
const car=cars.find(c=>c.rigid.isActive()&&!c.step&&!c.reinforced)
const body=car.rigid
body.setAngularVelocity(0)
hitCover(car,{x:car.x,z:car.z+1.6,dx:1,dz:0,y:1.2})
assert(body.getAngularVelocity()<-.1 && body.getLinearVelocity().x>0)
body.setAngularVelocity(0)
hitCover(car,{x:car.x,z:car.z-1.6,dx:1,dz:0,y:1.2})
assert(body.getAngularVelocity()>.1)
car.landingSpeed=16
simulate(.05,null,hero,0,0,false)
assert(car.suspension.travel<-.05)
for(let i=0;i<45;i++)simulate(.05,null,hero,0,0,false)
assert(Math.abs(car.suspension.travel)<.002)
console.log('Reactions • fall timing, wall rebound, recovery, cargo transfer, airborne hits, torque and suspension OK')
}
` : process.argv.includes('--districts') ? `
begin(true)
assert.equal(landmarks.length,48)
assert(landmarks[47].lots.length,'Orchard needs growing space')
for(const s of landmarks){
  if(['motor','speed','scrap','pass','rig'].includes(s.mode))assert(pathTo(hero,s,true).length,s.name+' driving access')
}
assert.equal(new Set(circuits.flatMap(c=>c[3])).size,48)
runs.directory()
panel.actions[0].onclick()
panel.actions[0].onclick()
assert.equal(pin,landmarks[0])
place(hero,pin.x,pin.z)
update(.016);draw(.016)
assert.equal(goal(),pin)
action(true)
assert(panel.cabinet)
panel.close()
const random=Math.random
const initialCash=data.cash
for(const [i,[region,title,intro,ids]] of circuits.entries()){
 for(const id of ids){
  const s=landmarks[id]
  assert.equal(s.region,i)
  assert(pathTo(den,s).length,s.name)
  drawLandmarks(landmarks,s,false,time)
  assert(s.mesh?.visible && s.mesh.geometry.attributes.position.count>100,s.name)
  pin=s
  heat=0
  place(hero,s.x,s.z)
  ride=null
  if(['air','breach','motor','pass','speed','scrap'].includes(s.mode)){
    ride=talon
    ride.flying=['air','breach'].includes(s.mode)
    ride.altitude=ride.flying?7:0
    ride.speed=20
    ride.x=s.x;ride.z=s.z
    if(s.mode==='speed'){ride.speed=0;action(true);assert(!runs.done(id));ride.speed=20}
  }
  if(s.mode==='quiet'){
    time=(Math.PI*20-id)/.65
    action(true);assert(!runs.done(id))
    time+=Math.PI/1.3
  }
  Math.random=()=>0
  action(true)
  if(s.mode==='memory'){
    const game=panel.cabinet
    game.key('Enter')
    game.tick(6)
    for(let n=0;n<8;n++){
      for(const k of [n,n+8])game.tap(70+90*(k%4),45+59*Math.floor(k/4))
      game.tick(1)
    }
  }else if(panel.cabinet && panel.open){
    for(let stage=2;stage<=4;stage++)for(let n=0;n<stage;n++)panel.cabinet.tap(142+56*n,48)
  }else if(s.mode==='fight'){
    assert.equal(fights.gang.length,2,s.name)
    fights.finish(true)
  }else if(panel.open)panel.actions[0].onclick()
  Math.random=random
  assert(runs.done(id),s.name+' • '+s.task)
  if(s.mode==='breach')assert(heat>=60)
  if(s.mode==='tunnel')assert(dist(hero,landmarks[0])<1)
  if(id!==ids.at(-1))assert.equal(pin,landmarks[ids[ids.indexOf(id)+1]])
 }
 assert(film && !pin,region)
 sceneStep(true)
}
ride=null
assert.equal(loadProgress().districtStops.length,48)
const paid=data.cash
assert(paid>=initialCash+48*150)
pin=landmarks[21];place(hero,pin.x,pin.z);action(true)
assert.equal(data.cash,paid)
journal()
for(const [,title] of circuits)assert(panel.innerHTML.includes(title),title)
console.log('District routes • 48 reachable streets, 7 endings, sentries, puzzles, travel, combat, one-time payouts and journal OK')
`
  : process.argv.includes('--camera')
  ? `
begin(true)
const samplePose=steppedAnimation()
const sampleActor={g:new T.Group()}
const joint=new T.Group()
sampleActor.g.add(joint)
samplePose(0,[sampleActor],[],[],()=>{})
sampleActor.g.position.set(.5,.8,.2)
sampleActor.g.rotation.y=.3
joint.position.y=.12
joint.rotation.y=.6
samplePose(.05,[sampleActor],[],[],()=>{
  sampleActor.g.updateMatrixWorld(true)
  assert.equal(sampleActor.g.matrix.elements[12],.5)
  assert.equal(sampleActor.g.matrix.elements[13],.8)
  assert(sampleActor.g.matrix.elements[0]<1)
  assert.equal(joint.matrix.elements[0],1)
  assert.equal(joint.matrix.elements[13],.12)
})
assert.equal(sampleActor.g.position.x,.5)
assert.equal(sampleActor.g.matrix.elements[12],.5)
assert(sampleActor.g.matrixAutoUpdate && joint.matrixAutoUpdate)
samplePose(.09,[sampleActor],[],[],()=>{
  assert.equal(sampleActor.g.matrix.elements[12],.5)
  joint.updateMatrix()
  assert(joint.matrix.elements[0]<1)
})
const stageShots=memories()
for(const shot of ['dark','home','reel'])for(const [w,h] of [[1280,720],[390,844]]){
 innerWidth=w;innerHeight=h
 stageShots(shot,.6,false,{draw(scene,view){
   assert(view.isOrthographicCamera)
   assert(Math.abs(view.right/view.top-w/h)<.001)
   assert(view.projectionMatrix.elements.every(Number.isFinite))
 }})
}
innerWidth=1280;innerHeight=720
ride=talon
const advanceCamera=()=>{for(let i=0;i<120;i++)follow(1/60,ride)}
ride.angle=Math.PI-.05
ride.speed=0
advanceCamera()
assert.equal(yaw,baseYaw)
const parkedHeight=halfHeight
const streetOrientation=camera.quaternion.clone()
const checkStreetAngle=()=>{
  assert(Math.abs(streetOrientation.dot(camera.quaternion))>.999999,'driving preserves the orthographic camera angle')
}
assert.equal(parkedHeight,streetHalfHeight)
assert.equal(window.handlers.wheel,undefined,'the mouse wheel does not control camera zoom')
keys.add('KeyZ')
advanceCamera()
assert(halfHeight>streetHalfHeight+25,'holding Z opens the wide view')
checkStreetAngle()
keys.delete('KeyZ')
for(let i=0;i<240;i++)follow(1/60,ride)
assert(Math.abs(halfHeight-parkedHeight)<.001,'releasing Z restores the fixed view')
ride.speed=20
ride.rigid.setLinearVelocity({x:0,y:20})
follow(1/60,ride)
assert.equal(yaw,baseYaw)
advanceCamera()
assert(yaw===baseYaw && focus.z>ride.z+7 && halfHeight>parkedHeight+3 && halfHeight<parkedHeight+4.4)
checkStreetAngle()
ride.angle=-Math.PI+.05
advanceCamera()
assert.equal(yaw,baseYaw)
ride.angle=-Math.PI/2
ride.rigid.setLinearVelocity({x:20,y:0})
advanceCamera()
assert(yaw===baseYaw && focus.x>ride.x+7)
checkStreetAngle()
ride.speed=-8
ride.rigid.setLinearVelocity({x:0,y:-8})
advanceCamera()
assert(focus.z<ride.z && yaw===baseYaw)
checkStreetAngle()
ride.speed=0
ride.angle=0
ride.rigid.setLinearVelocity({x:0,y:0})
advanceCamera()
assert.equal(yaw,baseYaw)
assert(Math.abs(halfHeight-parkedHeight)<.001,'the camera eases back in after stopping')
ride=null
for(let i=0;i<60;i++){
  place(hero,hero.x+.25,hero.z)
  follow(1/60,hero)
}
assert(halfHeight>streetHalfHeight+1.5,'fast movement widens the camera on foot')
data.steady=true
for(let i=0;i<90;i++){
  place(hero,hero.x+.25,hero.z)
  follow(1/60,hero)
}
assert(Math.abs(halfHeight-streetHalfHeight)<.01,'reduced camera motion keeps normal framing')
data.steady=false
const walkingYaw=yaw
for(let i=0;i<60;i++){host.g.rotation.y=i/10;follow(1/60,host)}
assert(Math.abs(walkingYaw-yaw)<.001)
const shifted={x:hero.x+6,z:hero.z}
function followAtRate(fps){
  snapFocus(hero.x,0,hero.z)
  follow(1/fps,shifted)
  assert(focus.x>hero.x && focus.x<shifted.x,'short camera moves ease in')
  for(let i=1;i<fps/2;i++)follow(1/fps,shifted)
  return focus.x
}
assert(Math.abs(followAtRate(30)-followAtRate(120))<.001,'camera smoothing is frame-rate independent')
assert(focus.x<shifted.x && shifted.x-focus.x<.2,'camera settles without overshooting')
const arrival={x:hero.x+80,z:hero.z,altitude:4}
follow(1/60,arrival)
assert.equal(focus.x,arrival.x,'long relocations snap to the destination')
assert.equal(focus.y,arrival.altitude)
data.steady=true
ride=talon
advanceCamera()
assert(Math.abs(yaw-baseYaw)<.001 && Math.abs(focus.z-ride.z)<.01)
ride=null
const distant=bots.find(o=>o.ambient&&!o.g&&!o.journey&&!o.motorist)
assert(distant)
distant.x=hero.x+92
distant.z=hero.z
const wide=new T.OrthographicCamera(-12,12,8,-8,0.1,150)
function watch(x,y,z){
  wide.position.set(x,y+20,z+16)
  wide.lookAt(x,y,z)
  wide.updateMatrixWorld()
  gameplayView.update(wide)
}
watch(distant.x,0,distant.z)
streamCrowd(hero,host)
const rig=distant.g
assert(rig, 'a visible pedestrian outside the local streaming radius loads')
streamCrowd(hero,host)
assert.equal(distant.g,rig)
drawActors(hero,49,gameplayView)
assert(rig.visible, 'a camera-visible pedestrian stays drawn beyond the local range')
const trafficCar=cars.find(c=>c.step&&!c.cop)
const {relocate}=await import('./physics.js')
watch(trafficCar.x,level(trafficCar),trafficCar.z)
assert.equal(relocate(trafficCar),false,'visible traffic cannot be recycled')
watch(hero.x,0,hero.z)
streamCrowd(hero,host)
assert.equal(distant.g,null,'offscreen distant pedestrians can still unload')
const fixture=fixtures.find(o=>dist(o,hero)>65)
watch(fixture.x,fixture.g.position.y,fixture.z)
localProps(hero,time,outageAt)
assert(fixture.g.visible,'visible distant street fixtures are drawn')
console.log('Orthographic inserts, fixed driving heading, reverse, locked zoom, steady mode and camera-edge streaming OK')
`
  : process.argv.includes('--payroll')
  ? `
begin(true)
const choose=i=>{assert(panel.open);panel.actions[i].onclick()}
for (const [i,route] of ['quiet','grid','street','flight'].entries()){
  data.shiftRoute=data.shiftEnding=null
  data.shiftCopy=false
  const before=data.cash
  payroll.brief()
  sceneStep(true)
  choose(i)
  assert(onShift() && data.shiftRoute===route)
  if (route==='flight') {
    assert.equal(goal().x,airService.lots[0].x)
    ride=airService.lots[0].bays[0]
    const destination=goal()
    assert.equal(destination.name,'Metro')
    place(ride,destination.x,destination.z)
    ride.altitude=5
    action(true)
    ride.altitude=0
    ride=null
  } else {
    place(hero,goal().x,goal().z)
    if(route==='quiet'){
      time=2
      draw(.05)
      action(true)
      assert(!film&&!data.shiftCopy)
      time=9
      draw(.05)
      action(true)
    }
    if(route==='grid'){
      const random=Math.random
      Math.random=()=>0
      action(true)
      assert(panel.cabinet)
      for(let stage=2;stage<=4;stage++)for(let n=0;n<stage;n++)panel.cabinet.tap(142+56*n,48)
      Math.random=random
    }
    if(route==='street'){
      action(true)
      assert.equal(fights.gang.length,2)
      fights.finish()
      assert(!data.shiftCopy)
      action(true)
      assert.equal(fights.gang.length,2)
      fights.finish(true)
    }
  }
  assert(film && data.shiftCopy,route)
  sceneStep(true)
  assert.equal(goal(),den)
  pin=null
  journal();panel.close()
  payroll.brief()
  assert.equal(goal(),den)
  place(hero,den.x,den.z)
  action(true)
  choose(i%2)
  assert(film && payroll.done())
  sceneStep(true)
  assert.equal(data.cash,before+(i%2?400:750))
  assert(!onShift()&&!pin)
  journal()
  assert(panel.innerHTML.includes('Clocked Out'))
  panel.close()
}
console.log('Clocked Out • Four routes, withdrawal, evidence, both payouts and journal OK')
`
  : process.argv.includes('--city')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
key('KeyY')
panel.children[4].onclick()
assert(panel.innerHTML.includes('Free public aircraft'))
panel.children[0].onclick()
assert.equal(pin,airService.lots[0])
assert.equal(airService.lots.length,4)
pin=null
const commuters=bots.filter(o=>o.commute&&dist(o,hero)<44)
const history=new Map()
function track(o,state){
  const events=history.get(o)||[]
  if(events.at(-1)!==state)events.push(state)
  history.set(o,events)
}
const returned=()=>commuters.some(o=>history.get(o)?.join(' ').includes('outbound working returning home'))
const drove=()=>cars.some(c=>history.get(c)?.join(' ').includes('pulling exiting walking working returning entering waiting merging moving'))
for(let i=0;i<2200;i++){
  update(.05)
  for(const o of commuters)track(o,o.commute.phase)
  for(const c of cars)if(c.visit||history.has(c))track(c,c.visit?.state||'moving')
  if(returned()&&drove())break
}
if(!returned()||!drove())console.log([...history.values()])
assert(returned())
assert(drove())
console.log('Complete walking and driving shift cycles OK')
for(const lot of airService.lots){
  assert.equal(airService.parked(lot).length,2)
  for(const c of lot.bays){
    assert(clear(c.x,c.z,2.7))
    place(hero,c.x+1.9,c.z)
    key('KeyF')
    assert.equal(ride?.type,c.type)
    assert(ride===c && !heat)
    boardFrame(1)
    key('KeyV')
    assert(c.flying && landingClear())
    assert.equal(airService.parked(lot).length,1)
    key('KeyV')
    assert(!c.flying)
    key('KeyF')
    boardFrame(1)
    assert(!ride)
  }
}
console.log('Flight parking navigation, availability, boarding and launch at all eight bays OK')
`
  : process.argv.includes('--aim')
  ? `
begin(true)
data.weapons.push('pulse')
armory.equip(arsenal[0])
draw(.05)
function fireAt(point) {
  const cursor=point.clone().project(camera)
  window.handlers.pointerdown({button:0,target:renderer.domElement,
    clientX:(1+cursor.x)*innerWidth/2,clientY:(1-cursor.y)*innerHeight/2})
  assert.equal(bolts.length,1)
  return bolts[0]
}
hunter.tick(.05,2,host,0,true)
const drone=hunter.target()
const pos=drone.position
pos.set(host.x+1,5,host.z)
const bolt=fireAt(pos)
assert(bolt.dy>.9)
assert(Math.abs(Math.hypot(bolt.dx,bolt.dy,bolt.dz)-1)<1e-6)
assert(Math.abs(bolt.dx*(pos.y-bolt.y)-bolt.dy*(pos.x-host.x))<1e-6)
for(let i=0;i<3;i++){
  if(i)fireAt(pos)
  combat(.24)
  assert(!bolts.length)
  assert.equal(hunter.active(),i<2)
  time+=.4
}
hunter.tick(.05,2,host,0,true)
assert(!hunter.active() && !hunter.locked())
const flat=fireAt(pos)
assert.equal(flat.dy,undefined)
clearBolts()
time+=.4
heat=60
airPatrol(.02,host)
assert(warden.g.visible)
warden.warning.visible=true
warden.g.position.set(host.x,4,host.z-1)
for(let i=0;i<3;i++){
  const rotor=warden.g.localToWorld(new T.Vector3(1.54,.21,0))
  const shot=fireAt(rotor)
  assert(shot.dy>.8 && Math.abs(shot.dx)<1e-6)
  combat(.24)
  time+=.4
}
assert(!warden.g.visible && !warden.warning.visible && warden.jammed>time)
const kite=machines.trio[2]
kite.x=host.x
kite.z=host.z
kite.altitude=6
kite.g.position.set(host.x,6,host.z)
kite.g.visible=true
const overheadBolt=fireAt(kite.g.position)
assert(Math.abs(overheadBolt.dy-1)<1e-6)
combat(.25)
assert(!bolts.length)
time+=.4
jump=8
const down=fireAt(kite.g.position)
assert(down.dy<-.99)
clearBolts()
jump=lift=0
time+=1
heat=0
place(hero,0,-184)
draw(.05)
function pointAt(x,z) {
  const pos=new T.Vector3(x,level(host)+1.3+jump,z).project(camera)
  window.handlers.pointermove({target:renderer.domElement,clientX:(pos.x+1)*innerWidth/2,clientY:(1-pos.y)*innerHeight/2})
}
function aligned(){
  const direction=aimDirection(true,aim)
  const yaw=upperHeading()
  assert(-Math.sin(yaw)*direction.x-Math.cos(yaw)*direction.z>.9999)
  assert(headingMark.visible && headingMark.rotation.z===yaw)
}
const idleYaw=host.g.rotation.y
pointAt(host.x+5,host.z)
draw(0)
assert(Math.abs(upperHeading()+Math.PI/2)<.00001)
assert.equal(host.g.rotation.y,idleYaw,'turning the aim leaves the walking rig in place')
aligned()
function walkFacing(key){
  const before={x:host.x,z:host.z}
  keys.add(key)
  update(.04)
  draw(.04)
  keys.delete(key)
  const dx=host.x-before.x,dz=host.z-before.z
  const yaw=host.g.rotation.y
  assert(-Math.sin(yaw)*dx-Math.cos(yaw)*dz>Math.hypot(dx,dz)*.999)
  assert.equal(host.g.children[1].rotation.z,0,'feet move forward in their own frame')
  aligned()
}
walkFacing('KeyA')
pointAt(host.x+5*cs,host.z-5*sn)
walkFacing('KeyW')
const yawBefore=host.g.rotation.y, aimedBefore=upperHeading()
const [chest,leg]=host.g.children
chest.updateMatrix()
leg.updateMatrix()
const chestBase=chest.matrix.clone(),legBase=leg.matrix.clone()
renderUpperBody(host.g,aimedBefore,()=>{
  const expected=chestBase.clone().premultiply(new T.Matrix4().makeRotationY(aimedBefore-yawBefore))
  assert(chest.matrix.equals(expected),'upper shell pivots independently of the feet')
  assert(leg.matrix.equals(legBase))
})
assert(chest.matrix.equals(chestBase) && chest.matrixAutoUpdate && leg.matrix.equals(legBase))
for(const height of [.09,.5,1.3,1.95,2.2]){
  const pos=new T.Vector3(host.x,level(host)+height+jump,host.z).project(camera)
  window.handlers.pointermove({target:renderer.domElement,clientX:(1+pos.x)*innerWidth/2,clientY:(1-pos.y)*innerHeight/2})
  draw(0)
  assert.equal(host.g.rotation.y,yawBefore)
  assert.equal(upperHeading(),aimedBefore,'cursor crossing the body leaves aim stable')
}
pointAt(host.x+5,host.z)
time+=1
draw(0)
attack(false,true)
assert(bolts.at(-1).dx>.999,'a click still aims the projectile independently')
assert.equal(host.g.rotation.y,yawBefore,'shooting leaves the lower body facing the travel direction')
const firedHeading=upperHeading()
pointAt(host.x-5,host.z)
draw(0)
assert.equal(upperHeading(),firedHeading,'recoil stays aligned with the shot')
clearBolts()
ride=talon
draw(.02)
assert(!headingMark.visible)
assert.equal(host.g.rotation.y,yawBefore)
ride=null
window.handlers.blur()
assert.equal(aim,null)
time+=1
keys.add('KeyS')
update(.05)
assert.notEqual(host.g.rotation.y,yawBefore)
assert.equal(upperHeading(),null)
keys.clear()
console.log('Split locomotion and upper-body aiming, shot pose, dead zone, driving and keyboard fallback OK')
console.log('Pointer targeting, vertical shots, bounty drone defeat, police rotor clicks, ground fallback and downward aim OK')
`
  : process.argv.includes('--journal')
  ? `
begin()
const openBook=()=>window.handlers.keydown({code:'KeyL',preventDefault(){}})
openBook()
assert.equal(panel.className,'journal')
assert(panel.innerHTML.includes('Active missions') && panel.innerHTML.includes('Story so far'))
assert(panel.innerHTML.includes('Previous call') && panel.innerHTML.includes('&lt;img src=x&gt;'))
assert(!panel.innerHTML.includes('Reel 09'))
assert.equal(radio.log.length,2)
panel.actions.at(-4).onclick()
assert(panel.innerHTML.includes('District routes'))
panel.close();openBook()
assert.equal(panel.actions.length,10)
panel.actions[0].onclick()
assert(panel.innerHTML.includes('Play as Iona'))
panel.close()
openBook();panel.actions[1].onclick()
assert.equal(goal(),courier)
assert(!loadProgress().surveyActive)
radio.play(null,['PIP','Already heard'],['PIP','Still queued'])
radio.tick(.016,null)
assert.equal(loadProgress().radioLog.at(-1)[1],'Already heard')
openBook()
assert(panel.innerHTML.includes('Already heard') && !panel.innerHTML.includes('Still queued'))
openBook();assert(!panel.open)
job=ops.start()
pin=den
openBook()
assert.equal(panel.actions[1].disabled,true)
panel.actions[0].onclick()
assert.equal(goal(),job.target)
assert.equal(job.limit,210)
job=null
Object.assign(data,{chapter:5,ending:'Duet',crown:2,relay:3,survey:6,ledger:'safe',crew:['shadow','salvaged','returned']})
openBook()
for(const clue of ['Complete　Duet','Ash in the register','Completed cases','Blind Spots','Pip wiped the addresses','Sixty thousand dreams','Previous call'])
 assert(panel.innerHTML.includes(clue),clue)
assert(!panel.innerHTML.includes('Two people signed the transfer'))
panel.close()
data.crown=10;data.verdict='Published'
setLanguage('pl')
openBook()
for(const label of ['Aktywne misje','Dotychczasowa fabuła','Zakończone sprawy','Księga została upubliczniona.'])
 assert(panel.innerHTML.includes(label),label)
console.log('Unified journal, detours, timed jobs, radio persistence, hidden clues, both acts and Polish recap OK')
`
  : process.argv.includes('--survey-resume')
  ? `
begin()
update(.016);draw()
assert(surveying() && !tracing())
const medic=goal()
assert(survey.medic(medic))
const balance=data.cash
pin=den;assert.equal(goal(),den);assert(!surveying())
pin=null;assert.equal(goal(),medic)
survey.brief();assert(panel.innerHTML.includes('Iona'))
panel.actions[1].onclick()
assert(!surveying() && tracing())
assert.equal(goal(),machines.trio[1])
survey.brief();panel.actions[0].onclick()
assert.equal(goal(),medic)
place(hero,medic.x,medic.z+1)
hack()
assert.equal(scan.count,5)
for(let i=0;i<5;i++){scan.progress=scan.center;strikeLock()}
assert.equal(host,medic)
assert.equal(data.cash,balance)
assert.equal(goal().name,'East signal')
place(host,goal().x,goal().z);skill()
assert.equal(data.cash,balance+800)
assert(!loadProgress().surveyActive && tracing())
assert.equal(loadProgress().survey,6)
console.log('Blind Spots • Polish save, detours, relay handoff, relink and remaining payout OK')
`
  : process.argv.includes('--survey')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const cash=data.cash, rep=data.rep
crewDeck()
panel.actions[1].onclick()
panel.actions[4].onclick()
assert(panel.innerHTML.includes('Two people'))
panel.actions[0].onclick()
assert(surveying())
const thread=goal()
assert.equal(thread,machines.trio[1])
assert(!canLink(data,thread))
place(hero,thread.x,74)
update(.016);draw()
function link(count){
  hack()
  assert.equal(scan.targets[scan.index],goal())
  assert.equal(scan.count,count)
  for(let i=0;i<count;i++){
    for(let n=0;n<100 && Math.abs(scan.progress-scan.center)>.04;n++)draw(.016)
    strikeLock()
  }
  assert(!scan)
}
link(3)
assert.equal(host,thread)
function walk(target,wall){
  for(let i=0;i<600;i++){
    // Traffic can knock Iona into revive range before she gets back up.
    if(host.fall){keys.clear();update(1/60);follow(1/60,host);continue}
    const dx=target.x-host.x, dz=wall?level(host)-target.altitude:target.z-host.z
    if(Math.hypot(dx,dz)<(wall?.55:1.4))break
    const u=wall?dx:dx*cs-dz*sn,v=wall?dz:dx*sn+dz*cs
    keys.clear()
    if(Math.abs(u)>.25)keys.add(u>0?'KeyD':'KeyA')
    if(Math.abs(v)>.25)keys.add(v>0?'KeyS':'KeyW')
    if(!wall)keys.add('ShiftLeft')
    update(1/60);follow(1/60,host)
  }
  keys.clear()
  assert(dist(host,target)<(wall?1:1.5),JSON.stringify([host.x,host.z,target.x,target.z]))
}
for(let i=0;i<3;i++){
  walk(goal(),true)
  assert.equal(action(),'Scan terrain')
  key('KeyE')
  if(!i){
    keys.add('KeyD')
    for(let n=0;n<24;n++)update(.02)
    keys.clear()
    assert.equal(data.survey,0)
    walk(goal(),true)
    key('KeyE')
  }
  for(let n=0;n<80&&!film;n++){update(.02);if(n===30)draw(.02)}
  assert.equal(loadProgress().survey,i+1)
}
assert(film);sceneFrame(.2);sceneStep(true)
const iona=goal()
assert(survey.medic(iona))
hack();assert.equal(scan.count,5)
strikeLock();assert(!scan && data.survey===3 && host===thread)
link(5)
assert.equal(host,iona)
assert.equal(loadProgress().survey,4)
skill();assert.equal(data.survey,4)
for(let i=0;i<2;i++){
  walk(goal(),false)
  key('KeyG')
  assert.equal(loadProgress().survey,5+i)
}
assert(film);sceneFrame(.2);sceneStep(true)
assert(!surveying());assert.equal(goal(),start)
assert.equal(data.cash,cash+1600);assert.equal(data.rep,rep+6)
assert.equal(data.chapter,0)
key('KeyR');assert.equal(host,hero)
survey.brief();assert.equal(panel.actions.length,1)
console.log('Blind Spots • loan, interrupted sweep, three wall scans, lock failure, Iona transfer, two revivals and rewards OK')
`
  : process.argv.includes('--ui')
  ? `
import { inCanal } from './layout.js'
import { signTexture } from './signPaint.js'
{
  const { unit, shellUnit, pixelGrid } = globalThis.gridTest
  const streetSign=signTexture('KAIRO HEIGHTS',5,'#cfffff','#101b26')
  const towerSign=signTexture('電脳街',.27,'#cfffff','#101b26')
  assert(streetSign.image.width>=60 && streetSign.image.height===12)
  assert(towerSign.image.width===20 && towerSign.image.height>=53)
  for(const sign of [streetSign,towerSign]){
    assert.equal(sign.minFilter,T.NearestMipmapNearestFilter)
    assert.equal(sign.magFilter,T.NearestFilter)
  }
  for (const [w,h] of [[1280,720],[1365,767],[1920,1080],[2560,1440],[3840,2160]]) {
    const fine = pixelGrid(w,h,true)
    const classic = pixelGrid(w,h,false)
    assert(fine.scale < classic.scale)
    if(w*9===h*16)assert.deepEqual([fine.width,fine.height],[640,360])
    for (const {width,height,scale} of [fine,classic]) {
      assert(Number.isInteger(scale) && scale >= 1)
      assert(width*scale >= w && width*scale-w < scale)
      assert(height*scale >= h && height*scale-h < scale)
    }
  }
  for(const o of [hero,courier,talon,...machines.trio]){
    const coords=o.g.children[0].geometry.attributes.position.array
    assert(coords.every(v=>Math.abs(v/unit-Math.round(v/unit))<.0001),o.role||o.type)
  }
  for(const o of [hero,courier,sentry,...machines.trio,...bots.filter(b=>b.ambient&&b.g&&!b.machine)]){
    const coords=o.g.children[0].geometry.attributes.position.array
    assert(coords.every(v=>Math.abs(v/unit-Math.round(v/unit))<.0001),o.role)
  }
  for(const role of ['Boss','Officer','Resident']){
    const model=robotModel(role,0)
    assert.equal(model.children[5].children.length,0,'Head accessories share the shell surface')
    for(const leg of [model.children[1],model.children[3]]){
      const [thigh,shin]=leg.children
      thigh.geometry.computeBoundingBox()
      shin.geometry.computeBoundingBox()
      const knee=shin.geometry.boundingBox.max.y+shin.position.y
      const thighFaces=thigh.geometry.attributes.position
      for(let i=0;i<thighFaces.count;i++){
        if(thighFaces.getY(i)<knee-.0001)
          assert(Math.abs(thighFaces.getX(i))<=shellUnit+.0001,'Only the narrow hinge extends past the knee')
      }
    }
  }
  const water=scene.children.find(o=>o.material?.uniforms?.shorelineMap).material
  const wakes=water.uniforms.wake.value
  let moving=false, hidden=false
  for(const t of [0,5,17,28]){
    cityMotion(t,hero)
    for(const v of wakes){
      if(!v.z&&!v.w){hidden=true;continue}
      moving=true
      assert(Math.abs(Math.hypot(v.z,v.w)-1)<1e-6)
      assert(inCanal(v.x-3,v.y)&&inCanal(v.x+3,v.y))
    }
  }
  assert(moving && hidden)
  settings('Display')
  panel.actions[1].onclick()
  assert(!loadProgress().enhanced)
  panel.actions[1].onclick()
  assert(loadProgress().enhanced)
  panel.close()
  // Two signs exchange the last two places as the camera crosses x=0.
  // Neither can switch on at full power in the middle of the street.
  const source=x=>({x,z:0,dx:0,dz:1,color:new T.Color('#ffbb57')})
  const signs=Array.from({length:31},(_,i)=>source(i/3)).concat([source(-18),source(18)])
  const crossingLight=cityLighting({blocks:[],fixtures:[],lights:signs,cars:[],bots:[],markets:[],props:[]})
  const frames=[],passes=[]
  const gridPass=pixelPass({
    extensions:{has:name=>name==='EXT_color_buffer_float'},
    setRenderTarget(){}, setViewport(){}, setScissor(){}, setScissorTest(){},
    render(s){
      if(s===scene){
        if(frames.length!==1){
          const projected=new T.Vector3().project(camera)
          for(const n of [projected.x*641/2,projected.y*361/2])assert(Math.abs(n-Math.round(n))<1e-6)
        }
        return
      }
      const u=s.children[0].material.uniforms
      if(u.depthMap){
        assert(u.frame.value.generateMipmaps)
        assert.equal(u.frame.value.type,T.HalfFloatType)
        assert.equal(u.altitude.value,frames.length===0?7:0)
        assert.equal(u.flightMark.value.z,frames.length===0?1:0)
        assert(u.inverseVP.value.elements.every(Number.isFinite))
        passes.push(u.enhanced.value)
        if(frames.length===0){
          assert(u.numBoxes.value>0 && u.numLights.value>0)
          for(const x of [-.01,0,.01]){
            crossingLight(u,{x,z:2},0,0)
            assert.equal(u.numLights.value,32)
            assert(u.lampRGB.value[0].w>2 && u.lampRGB.value[31].w<.001)
          }
          for(const k of ['lampPos','lampRGB','centers','extents'])assert(u[k].value.every(v=>v.toArray().every(Number.isFinite)))
        }
        return
      }
      assert.equal(u.frame.value.magFilter,T.NearestFilter)
      assert.equal(u.frame.value.minFilter,T.NearestFilter)
      assert(!u.frame.value.generateMipmaps)
      frames.push([u.frame.value.image.width,u.frame.value.image.height,u.pixelScale.value,...u.origin.value.toArray()])
    }
  })
  const previousCamera=camera.projectionMatrix.clone()
  gridPass.resize(1921,1081,true)
  gridPass.lighting(true,cityLights,{x:hero.x,z:hero.z,type:"Swift",altitude:7},.25,0,7)
  gridPass.draw(scene,camera)
  gridPass.lighting(false)
  gridPass.draw(scene,camera,null,[23,41,185,185])
  gridPass.draw(scene,camera)
  assert.deepEqual(passes,[true,false,false])
  assert(camera.projectionMatrix.equals(previousCamera))
  assert.deepEqual(frames,[[641,361,3,0,0],[62,62,3,23,41],[641,361,3,0,0]])
  const viewFrames=[]
  const performancePass=pixelPass({
    setRenderTarget(){},
    render(s){
      if(s===scene)return
      const u=s.children[0].material.uniforms
      if(u.depthMap)viewFrames.push([u.lightBudget.value,u.frame.value.image.width])
    }
  })
  const outOfView=new T.Group()
  outOfView.visible=false
  scene.add(outOfView)
  let updated=0
  outOfView.updateMatrixWorld=()=>updated++
  performancePass.resize(1280,800,true)
  performancePass.draw(scene,camera)
  for(let f=0;f<18;f++)performancePass.frameTime(.06,true)
  performancePass.draw(scene,camera)
  assert.equal(updated,0)
  outOfView.visible=true
  for(let f=0;f<330;f++)performancePass.frameTime(1/60,true)
  performancePass.draw(scene,camera)
  assert.equal(updated,1)
  scene.remove(outOfView)
  assert.deepEqual(viewFrames,[[0,640],[2,427],[0,640]])
  const maps=scene.children.find(o=>o.material?.uniforms?.streetMap).material.uniforms
  for(const r of roofs.slice(0,6)){
    assert.equal(r.block.shadowTop,r.h)
    const deck=r.deck.children[0].geometry.attributes.position
    assert(Math.abs(deck.getY(0)-(r.h-.12))<.001)
  }
  cull(hero,0,.016)
  assert(maps.beamFade.value.every(f=>Number.isFinite(f)&&f>=0&&f<=1))
  // Foundry Circle's east exit uses one crossing across all lanes.
  const {pavement,resolution,streets,margin}=globalThis.streetTest
  assert(streets.every(s=>Number.isInteger(2*s.r)),'Reserve low width bits for paint')
  const roadIndex=(x,z)=>4*(Math.floor((x+256)*resolution/512)+resolution*Math.floor((z+256)*resolution/512))
  assert(pavement[roadIndex(11,0)+3]<64,'Second curb stays signed inside the junction')
  for(const z of [-3,0,3]){
    const i=roadIndex(14.5,z)
    assert((pavement[i+1]&7)>=2 && (pavement[i+1]&7)<=4)
    assert.equal(pavement[roadIndex(18,z)+1]&7,0)
    assert.equal(margin(14.5,z),pavement[i]/16-5.5,'Paint cannot move the curb')
  }
  assert.equal(maps.paths.value.magFilter,T.LinearFilter)
  assert.equal(maps.shorelineMap.value.magFilter,T.LinearFilter)
  console.log('Voxel grid, integer display scale, highway filtering and scanner viewport restore OK')
}
frame(previous+16)
begin()
const takeShot = (actor, street, t, steady = false) => {
  const view = frameSpeaker(actor, t, street, steady)
  assert(view.isOrthographicCamera)
  assert.equal(view.projectionMatrix.elements[11],0)
  const face = actor.getWorldPosition(new T.Vector3())
  face.y += actor.children[5].position.y + .18
  const distance = face.distanceTo(view.position)
  const { x, y, z } = face.project(view)
  assert(z > -1 && z < 1)
  assert(Math.abs(x - (street && innerWidth > 760 ? -.44 : 0)) < .001)
  assert(y > .15 && y < .45)
  return distance
}
assert.equal(film.lines[0][2],'dark')
sceneFrame(.2);sceneStep();sceneFrame(.2);sceneStep()
const pipArt = $('speaker-art').innerHTML
assert(pipArt.includes('<svg'))
sceneFrame(.2)
const clerk = room.children.at(-1)
assert(takeShot(clerk,false,0) > takeShot(clerk,false,1))
sceneStep();sceneFrame(.2)
assert.equal($('cinema').className,'vale')
assert.notEqual($('speaker-art').innerHTML,pipArt)
assert.equal(takeShot(host.g,false,0,true),takeShot(host.g,false,2,true))
while(film)sceneStep()
assert.equal(panel.className,'reply')
assert.equal(panel.children.length,2)
assert(panel.innerHTML.includes(pipArt))
panel.children[0].onclick()
assert(!panel.open && !inside && data.cell)
place(hero,witness.x-1,witness.z)
draw()
const oldTime = time, oldView = camera.projectionMatrix.clone()
action(true)
assert.equal(panel.className,'talk')
assert.equal(closeUp.actor,witness.g)
assert(panel.innerHTML.includes(pipArt))
for (const [w,h] of [[1280,800],[390,844]]) {
  innerWidth=w;innerHeight=h
  frame(previous+40)
  assert(takeShot(witness.g,true,0)>takeShot(witness.g,true,1))
  assert.equal(time,oldTime)
  assert(camera.projectionMatrix.equals(oldView))
}
innerWidth=1280;innerHeight=800
panel.children.at(-1).onclick()
frame(previous+16)
assert(!panel.open && !closeUp && time>oldTime && !data.echo)
for (const site of villages) {
  place(hero,site.x,site.z);draw();visit(site)
  assert.equal(closeUp.actor,site.speaker)
  assert(site.speaker.parent.visible)
  streetFrame(.2)
  takeShot(site.speaker,true,1)
  panel.close()
}
enter(den);place(host,600,-1);garage()
assert.equal(panel.className,'garage')
data.cash=2000;panel.children[1].onclick();panel.actions[0].onclick();assert(ownsTalon())
panel.actions[1].onclick()
assert.equal(panel.className,'paint')
assert.equal(panel.children.length,finishes.length+1)
panel.close();exit()
for (const [open,layout] of [[crewDeck,'crew'],[quests,'board'],[journal,'journal'],[settings,'settings'],
  [racing,'race'],[league,'sport'],[timetable,'transit'],[controls,'manual'],[tree,'skills']]) {
  open()
  assert.equal(panel.className,layout)
  panel.close()
}
crewDeck()
assert.equal(panel.actions.length,8)
panel.actions[5].onclick()
assert(panel.innerHTML.includes('The Block') && panel.menuParent)
panel.actions[1].onclick()
assert(panel.innerHTML.includes('Money & property'))
panel.actions[3].onclick()
assert.equal(pin.x,den.x)
assert.equal(pin.z,den.z)
assert(!panel.open)
crewDeck()
panel.actions[2].onclick()
assert(panel.menuParent && panel.actions.length<=7)
const menuKey=code=>window.handlers.keydown({code,preventDefault(){}})
menuKey('Escape')
assert(panel.open && panel.className==='pause')
panel.actions.at(-1).onclick()
assert(panel.innerHTML.includes('Return to Main Menu'))
menuKey('Escape')
assert(panel.className==='pause')
panel.actions[1].onclick()
assert(panel.systemMenu && panel.className==='settings')
menuKey('Escape')
assert(panel.className==='pause')
menuKey('Tab')
assert(panel.open && panel.className==='crew')
assert(!panel.systemMenu)
panel.actions[2].onclick()
assert(panel.menuParent)
menuKey('Tab')
assert(!panel.open,'Tab closes a menu from a nested page')
menuKey('Escape')
assert(panel.open && panel.className==='pause')
menuKey('Escape')
assert(!panel.open,'Esc resumes from the pause menu')
menuKey('KeyM')
assert(panel.open && panel.className==='atlas')
panel.close()
settings()
assert.equal(panel.actions.length,4)
panel.actions[0].onclick()
assert(panel.menuParent && panel.actions.length===6)
panel.actions.at(-1).onclick()
assert(panel.open && panel.className==='settings' && panel.menuParent===pauseMenu)
panel.close()
cityMap()
assert(panel.actions.length<=7)
assert(panel.innerHTML.includes('width="270" height="270"'))
assert(panel.innerHTML.includes('map-garage'))
$('map-garage').onclick()
assert(!panel.open && pin.name==='Night Crew garage' && dist(pin,garageDoor())===0)
pin=null
cityMap()
assert(panel.innerHTML.includes('map-find-me'))
assert(!$('map-player-pulse').hidden && $('map-player-pulse').style.left.endsWith('%'))
$('map-find-me').onclick()
assert(panel.innerHTML.includes('City map'))
assert.equal($('map-player-pulse').style.left,'50%')
assert.equal($('map-player-pulse').style.top,'50%')
cityMap()
const mapCanvas=$('city')
mapCanvas.clientWidth=mapCanvas.clientHeight=432
const stop=fieldStops[0]
mapCanvas.onmousemove({offsetX:(stop.x/mapSpan+.5)*432,offsetY:(stop.z/mapSpan+.5)*432})
assert($('map-hint').textContent.includes(stop.name),'regional tooltips use the displayed canvas size')
const regionalBus=busStops[1]
const busPointer=(stop,local)=>{
  const marker=busMapPoint(stop,local), scope=local?490:mapSpan
  return {offsetX:(marker.x/scope+.5)*432,offsetY:(marker.z/scope+.5)*432}
}
mapCanvas.onmousemove(busPointer(regionalBus,false))
assert($('map-hint').textContent.includes('Night bus • '+regionalBus.site+' • '+busStatus(regionalBus)))
mapCanvas.onclick(busPointer(regionalBus,false))
assert.equal(pin,regionalBus,'the regional bus marker tracks the boarding point rather than the outpost')
cityMap(true)
assert(panel.innerHTML.includes('map-bus-icon') && panel.innerHTML.includes('Rail stations'))
mapCanvas.onmousemove(busPointer(garageDoor(),true))
assert($('map-hint').textContent.includes('Night Crew garage'))
mapCanvas.onclick(busPointer(garageDoor(),true))
assert(!panel.open && pin.name==='Night Crew garage' && dist(pin,garageDoor())===0)
cityMap(true)
mapCanvas.onmousemove(busPointer(centralStop,true))
assert($('map-hint').textContent.includes('Night bus • '+centralStop.site+' • '+busStatus(centralStop)))
mapCanvas.onclick(busPointer(centralStop,true))
assert.equal(pin,centralStop)
cityMap(true)
$('map-bus-stops').onclick()
assert(panel.innerHTML.includes('Bus stops') && panel.menuParent)
panel.actions.at(-1).onclick()
assert(panel.innerHTML.includes('City map'))
cityMap(true)
const station=platforms[0]
const stationPointer={offsetX:(station.x/490+.5)*432,offsetY:(station.z/490+.5)*432}
mapCanvas.onmousemove(stationPointer)
assert($('map-hint').textContent.includes(station.name),'the city marker still matches its tooltip')
mapCanvas.onclick(stationPointer)
assert.equal(pin.name,station.line.name+' • '+station.name)
panel.close()
for(const local of [false,true]){
  cityMap(local,'Places & transit')
  panel.actions[0].onclick()
  assert(panel.innerHTML.includes('Bus stops') && panel.menuParent)
  panel.actions[0].onclick()
  assert.equal(pin,busStops[0],'choosing a bus stop only sets a waypoint')
  cityMap(local,'Places & transit')
  panel.actions[0].onclick()
  panel.actions.at(-1).onclick()
  panel.actions[1].onclick()
  assert(panel.innerHTML.includes('Metro & Skyrail stations') && panel.menuParent)
  panel.actions[0].onclick()
  assert(platforms.includes(pin) && !railTrip,'choosing a station only sets a waypoint')
}
pin=null
const waypoint={x:12,z:-174,name:'Route test'}
pin=waypoint
routeTarget=waypoint
routeDriver=hero
routeCursor=0
nextRoute=time+2
directions=[{x:0,z:-180},{x:0,z:-174},{x:6,z:-174},waypoint]
const cachedRoute=directions
place(hero,0,-177)
navigate(hero,waypoint)
assert.equal(routeCursor,1)
assert(guidance.count>0)
const arrow=new T.Matrix4()
guidance.getMatrixAt(0,arrow)
assert(arrow.elements[14]>hero.z,'street arrows should lead forward before the next search')
const fixedArrow=arrow.clone()
place(hero,.65,-177)
navigate(hero,waypoint)
guidance.getMatrixAt(0,arrow)
assert.deepEqual(arrow.elements,fixedArrow.elements,'A sidestep must not drag or rotate the route arrows')
place(hero,3,-174)
map($('mini'))
assert.equal(routeCursor,2,'minimap advances past a passed turn without waiting for a refresh')
assert.equal(directions,cachedRoute,'movement along the route reuses the current search')
pin=null
place(hero,0,10)
draw()
const local=bots.find(o=>o.role==='Resident' && o.g && !o.fall)
place(local,hero.x+.1,hero.z)
assert.equal(action(),'Talk to Resident')
local.disposition='rude'
action(true)
assert(!panel.open && refusals.rude.includes(local.lastLine) && !(local.talk>time))
local.disposition='busy'
action(true)
assert(!panel.open && refusals.busy.includes(local.lastLine))
local.disposition='chatty'
action(true)
assert(panel.open && panel.actions.length===1 && smallTalk.includes(local.lastLine))
panel.close()
local.disposition='helpful'
action(true)
assert.equal(closeUp.actor,local.g)
assert(panel.innerHTML.includes(speakerPortrait('Resident',local.g.userData.outfit)))
panel.children[0].onclick()
assert.equal(pin.name,'Metro')
hack()
selectBot(scan.targets.indexOf(local))
assert(!$('scanner').innerHTML.includes('undefined'))
transfer(local)
skillReady=0;energy=100;skill()
assert.equal(pin.name,'Hidden crew funds')
assert.equal(energy,75)
setLanguage('pl')
assert(smallTalk.every(line=>tr(line)!==line))
assert(Object.values(refusals).flat().every(line=>tr(line)!==line))
assert.equal(tr('RESIDENT'),'MIESZKANIEC')
assert.equal(tr('Map ŚMap'), 'Mapa ŚMap')
refreshLanguage()
assert.equal(document.documentElement.lang,'pl')
assert($('photo-help').textContent.includes('Zapisz PNG'))
assert.equal(trHTML('Scanner <kbd>Q</kbd><br>Journal <kbd>L</kbd>'), 'Skaner <kbd>Q</kbd><br>Dziennik <kbd>L</kbd>')
assert.equal(tr('Ghost-Drive'), 'Napęd Widmo')
assert.equal(tr('Neon Pagoda • Night Market'), 'Neonowa Pagoda • Nocny Targ')
assert.equal(trHTML('<kbd>Enter</kbd> <kbd>Space</kbd>'), '<kbd>Enter</kbd> <kbd>Spacja</kbd>')
const shippingClue = 'Morrow said the duplicate shipment used <b>Seal 17</b>. Find that seal in the court’s transfer records.'
assert.equal(trHTML(shippingClue), 'Morrow powiedział, że drugi transport miał <b>plombę 17</b>. Znajdź ją w rejestrze sądu.')
guide.discover('photo')
controls()
assert(panel.innerHTML.includes('Enter zapisuje PNG.'))
panel.close()
assert.equal(tr('G  /  Dump bucket'), 'G  /  Opróżnij łyżkę')
settings('Display')
assert(panel.innerHTML.includes('Ustawienia'))
assert(tr('Camera motion / Full').startsWith('Ruch kamery'))
assert(tr('Camera shake and driving look-ahead').startsWith('Drgania kamery'))
panel.close()
switchLanguage()
assert.equal(document.documentElement.lang,'en')
assert($('photo-help').textContent.includes('Enter PNG'))
assert.equal(trHTML(shippingClue), shippingClue)
console.log('Resident dialogue, directions, scanner, local tip and Polish translations OK')
{
 const impacts=[],exits=[]
 const drone=bountyHunter(scene,fx,{warning(){},impact(hit){impacts.push(hit)},escaped(n){exits.push(n)}})
 const point={x:0,z:0}
 for(const chapter of [2,4]){
   drone.tick(.05,chapter,point,0,true)
   assert(drone.active())
   for(let i=0;i<42;i++)drone.tick(.05,chapter,point,0,true)
   assert(drone.locked())
   drone.tick(.1,chapter,point,0,false)
   assert(!drone.locked())
   for(let i=0;i<400;i++){
     if(chapter===2)point.x+=.22
     drone.tick(.05,chapter,point,0,true)
   }
   assert(!drone.active())
 }
 assert.deepEqual(exits,[2,4])
 assert.deepEqual(impacts,[false,false,false,true,true,true,true,true])
}
console.log('Speaker framing, reduced motion, portraits, dialogue choices, street pause, witnesses and panel layouts OK')
`
  : process.argv.includes('--clinics')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=i=>panel.children[i].onclick()
const [s,t]=clinics.sites
for(const site of clinics.sites)for(const obj of [site,...site.pads]){
 assert(clear(obj.x,obj.z,1.3),'clear floor at '+obj.x+','+obj.z)
}
key('KeyO')
assert.equal(panel.className,'clinics')
choose(0)
assert.equal(pin.x,s.x)
const [a,b]=s.pads,crate=props.find(o=>!o.round),drum=props.find(o=>o.round)
function park(o,p){
 o.x=p.x;o.z=p.z
 o.rigid.setTransform({x:p.x,y:p.z},0)
 o.rigid.setLinearVelocity({x:0,y:0})
 o.rigid.setAngularVelocity(0)
}
const tick=dt=>clinics.tick(dt,time,host,ride,jump,null,inside)
const far={x:0,z:-185}
park(crate,a)
place(hero,b.x,b.z)
tick(1)
assert.equal(s.charge,1)
jump=1.2;tick(.2);jump=0
assert.equal(s.charge,0)
life.breakGrid(life.sites[0],'storm')
tick(3.2)
assert.equal(s.charge,0)
park(crate,far);park(drum,b)
const testRink=nearest(markets,b)
assert(outageAt(testRink)&&portablePower(testRink))
place(hero,testRink.x,testRink.z)
assert(action().includes('Puck League'))
park(drum,a);place(hero,b.x,b.z)
assert(!portablePower(testRink))
tick(3.2)
assert.equal(data.clinics[s.name],'ready')
assert.equal(loadProgress().clinics[s.name],'ready')
place(hero,s.x,s.z)
const rep=data.rep
key('KeyE');choose(0)
assert.equal(data.rep,rep+2)
assert.equal(loadProgress().clinics[s.name],'open')
health=50;tick(.5)
assert.equal(health,54)
park(drum,far);tick(.5)
assert.equal(health,54)
park(drum,s)
assert(portablePower(s))
streamCrowd(hero,host)
const citizen=bots.find(o=>o.role==='Resident'&&o.g&&o.ambient&&!o.aid)
place(citizen,s.x+1,s.z)
life.injury(citizen,false)
tick(4)
assert(!citizen.aid)
park(talon,t.pads[0])
place(hero,t.pads[1].x,t.pads[1].z)
talon.altitude=4.2
tick(1);assert.equal(t.charge,0)
talon.altitude=0
tick(3.1)
assert.equal(data.clinics[t.name],'ready')
const cash=data.cash
place(hero,t.x,t.z)
key('KeyE');choose(1)
assert.equal(data.cash,cash+650)
assert.equal(loadProgress().clinics[t.name],'sold')
tick(5);assert.equal(data.cash,cash+650)
const site=clinics.sites[2],pt=site.pads[0]
place(hero,pt.x,pt.z+4)
place(citizen,pt.x,pt.z+3)
citizen.fear=0
clinics.help(citizen,hero,time)[0][1]()
assert.equal(pt.helper,citizen)
for(let i=0;i<80;i++){life.walk(citizen,.05,host);tick(.05)}
assert(pt.down&&citizen.volunteer)
citizen.fear=time+4;tick(.05)
assert(!pt.helper&&!citizen.volunteer)
place(citizen,t.x,t.z)
assert(clinics.chatter(citizen).includes('sold'))
place(citizen,s.x,s.z)
assert(clinics.chatter(citizen).includes('free'))
park(crate,pt)
park(drum,site.pads[1])
place(hero,site.pads[2].x,site.pads[2].z)
for(let i=0;i<61;i++)tick(.05)
assert.equal(loadProgress().clinics[site.name],'ready')
setLanguage('pl')
key('KeyO')
assert(panel.innerHTML.includes('Kliniki uliczne'))
key('KeyO')
setLanguage('en')
place(hero,0,-184);park(crate,{x:-3,z:-184})
key('KeyU')
for(let i=0;i<30;i++)update(1/60)
assert(dist(crate,hero)<1.9)
window.handlers.keyup({code:'KeyU'})
draw(.05)
console.log('Street clinics, real weight, backup power, permanent choices, emergency aid, volunteers and towing OK')
`
  : process.argv.includes('--platforms')
  ? `
{
 begin(true)
 const key=code=>window.handlers.keydown({code,preventDefault(){}})
 const advance=n=>{for(let i=0;i<n;i++)update(1/60)}
 const r=roofs[0]
 const crate=props.find(o=>!o.spec)
 const park=(o,x,z,angle=0)=>{
   o.rigid.setTransform({x,y:z},angle)
   o.rigid.setLinearVelocity({x:0,y:0})
   o.rigid.setAngularVelocity(0)
   place(o,x,z)
 }
 for(const o of [...cars,...props])if(o!==talon && o!==crate)o.rigid.setActive(false)
 park(crate,r.x-1.6,r.z)
 place(hero,r.x+.4,r.z)
 sampleStreet(hero)
 const contact=music.contact, liftCues=[]
 music.contact=(kind,...args)=>{if(kind.startsWith('lift-'))liftCues.push(kind);return contact(kind,...args)}
 key('KeyE')
 advance(40)
 sampleStreet(hero)
 assert.equal(soundScene.motors[3]?.type,'lift')
 assert(soundScene.motors[3].strength>.08 && liftCues.includes('lift-start'))
 music.contact=contact
 assert(level(crate)>1 && level(crate)===level(hero))
 key('KeyD');advance(5);keys.clear()
 assert(dist(hero,r)>.4 && level(hero)===r.cab.position.y)
 key('Space')
 assert(jump>0)
 advance(140)
 assert(hero.upper===r && level(hero)===level(crate),'jump and land back aboard')
 keys.clear()
 move(hero,0,2)
 assert(jump>0)
 advance(150)
 assert(!level(hero)&&!hero.upper && level(crate)===r.h,'step off independently')
 place(hero,r.x,r.z)
 assert.equal(action(),'Call elevator')
 key('KeyE');advance(300)
 assert(!level(crate) && !level(hero))
 move(hero,0,2)
 assert.equal(action(),'Send elevator')
 key('KeyE');advance(55)
 assert(!level(hero)&&level(crate)>2)
 crate.rigid.setLinearVelocity({x:0,y:9})
 advance(25)
 assert(crate.dropping && level(crate)>0)
 advance(90)
 assert(!level(crate) && !crate.platform)
 move(hero,0,-2)
 assert(!level(hero),'walk beneath moving cab')
 key('KeyE');advance(300)
 // Leave the crate clear of the later car-roof jump run-up.
 park(crate,0,-194)
 park(talon,r.x,r.z,Math.PI/2)
 ride=talon
 key('KeyE');advance(45)
 assert(level(ride)>1 && level(ride)===r.cab.position.y)
 key('KeyE');advance(120)
 assert(!level(ride) && !ride.platform,'reverse and dock')
 key('KeyE');advance(100)
 const before=ride.x
 key('KeyW');advance(14)
 assert(ride.x>before && ride.platform,'engine works during lift travel')
 advance(52);keys.clear()
 assert(ride.dropping||!ride.platform,'drive off')
 advance(140)
 assert(!level(ride)&&ride.damage>0)
 ride=null
 park(talon,0,-184)
 place(hero,2,-184)
 leap()
 advance(25)
 move(hero,-2,0)
 advance(35)
 assert(hero.upper?.carrier===talon,'land on car roof')
 talon.rigid.setLinearVelocity({x:0,y:-9})
 advance(12)
 assert(hero.z<-184.6 && dist(hero,talon)<.2,'follow car')
 move(hero,2,0)
 advance(80)
 assert(!hero.upper&&!level(hero))
 // Jump from beside a moving car, carry through steering, then hop off.
 park(talon,0,-184)
 place(hero,1.8,-184)
 talon.rigid.setLinearVelocity({x:0,y:-4})
 leap()
 for(let n=0;n<65&&!hero.upper;n++){
   if(n<36)move(hero,-.1,0)
   update(1/60)
 }
 assert(hero.upper?.carrier===talon,'moving car landing')
 const rider=hero.upper.local
 talon.rigid.setAngularVelocity(1.3)
 advance(8)
 const pos=talon.rigid.getWorldPoint(rider)
 assert(Math.hypot(pos.x-hero.x,pos.y-hero.z)<.01)
 leap()
 assert(jump>2 && takeoff.drift)
 console.log('Moving loads, walking, jumping, recall, reversal, driving off, impact damage and car surfing OK')
}
`
  : process.argv.includes('--vertical')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const cash=data.cash
const travel=()=>{
 const y=level(host)
 key('KeyE')
 assert(vertical.busy())
 for(let i=0;i<50&&level(host)===y;i++)update(.05)
 assert(host.altitude>0&&host.altitude<host.upper.h)
 draw(.05)
 assert.equal(host.g.position.y,host.upper.cab.position.y)
 const startX=host.x
 move(host,.36,0)
 assert(Math.abs(host.x-startX-.36)<.001)
 move(host,-.36,0)
 for(let i=0;i<140&&vertical.busy();i++)update(.05)
 assert(!vertical.busy())
}
for(const r of roofs){
 assert(clear(r.x,r.z,1.4))
 place(host,r.x,r.z)
 assert(action().includes('Elevator'))
 travel()
 assert.equal(level(host),r.h)
 assert.equal(host.g.position.y,r.h)
 for(let i=0;i<59;i++)move(host,0,-.2*r.side)
 for(let i=0;i<30;i++)move(host,-.2,0)
 assert(dist(host,{x:r.cx,z:r.cz})<.1)
 key('Space')
 for(let i=0;i<35;i++)update(.05)
 assert.equal(level(host),r.h)
 key('KeyE');key('KeyE')
 assert.equal(data.cash,cash+180*(r.id+1))
 for(let i=0;i<30;i++)move(host,.2,0)
 for(let i=0;i<59;i++)move(host,0,.2*r.side)
 travel()
 assert(!host.upper&&!level(host))
}
assert.equal(loadProgress().rooftops.length,roofs.length)
for(const first of [0,6,8]){
place(host,roofs[first].x,roofs[first].z)
travel()
for(let i=0;i<59;i++)move(host,0,-.2)
for(let i=0;i<Math.round((roofs[first+1].x-roofs[first].x)*5);i++)move(host,.2,0)
assert.equal(host.upper.id,first+1)
for(let i=0;i<59;i++)move(host,0,.2)
assert.equal(action(),'Call elevator')
action(true)
for(let i=0;i<140&&vertical.busy();i++)update(.05)
for(let i=0;i<8;i++)move(host,0,.2)
travel()
}
for(const s of stairs){
 const pos=(z,offset)=>deckX(s.route,z)+s.side*offset
 place(host,pos(s.foot-.2*s.dir,8.15),s.foot-.2*s.dir)
 const walk=dir=>{for(let i=0;i<75;i++){
   const z=host.z+.2*dir*s.dir
   move(host,pos(z,8.15)-host.x,z-host.z)
   if(i===35)assert(level(host)>3&&level(host)<5)
 }}
 walk(1)
 assert.equal(level(host),8)
 for(let i=0;i<20;i++)move(host,-.2*s.side,0)
 assert.equal(host.deck,s.route)
 for(let i=0;i<20;i++)move(host,.2*s.side,0)
 assert(host.upper===s)
 walk(-1)
 assert(!host.upper&&!level(host))
}
const lowZ=30
const lowEdge=deckX(0,lowZ)+5.72
place(host,lowEdge+1.5,lowZ)
move(host,-3,0)
assert(host.x>lowEdge+.35 && !level(host) && !jump,'Walking into the ramp side hits the wall at street height')
place(host,deckX(0,24),24)
for(let i=0;i<30;i++)move(host,0,.2)
assert.equal(host.deck,0,'Walking forward from the toe takes the ramp')
assert(Math.abs(level(host)-deckHeight(host.z,0))<.001)
host.deck=undefined
const highZ=60, highEdge=deckX(0,highZ)+5.72
const highSide={x:highEdge+1,z:highZ}
const contactAt=y=>footContact(streetWorld,[],highSide,highEdge,highZ,y)
assert(contactAt(deckHeight(highZ,0)-.5)?.object?.rampRoute===0,'Airborne characters hit the slab side')
assert(contactAt(0)?.object?.rampRoute===undefined,'Walking under the high span clears the slab')
setLanguage('pl')
assert.equal(tr('Elevator • Street'),'Winda • Ulica')
console.log('Elevators, rooftop jumps, footbridge, skyway stairs and height-aware ramp collisions OK')
`
  : process.argv.includes('--interiors')
  ? `
{
begin(true)
let visited=0, hatches=0
const wipes=[]
$('game-transition').animate=(frames,options)=>wipes.push({frames,options})
data.steady=false
for(const site of [...Array.from({length:8},(_,id)=>places.find(o=>o.id===id&&!roofs.some(r=>r.block===o.block))),den,...places.filter(o=>roofs.some(r=>r.block===o.block))]){
  enter(site)
  assert.equal(wipes.at(-1).frames[1].clipPath,'inset(0 100% 0 0)')
  const {side,depth,height,elevator,roof}=room.userData.plan
  const x=()=>side*(host.x-room.position.x)
  const walk=(u,z)=>{
    const dx=u-x(),dz=z-host.z
    assert(Math.min(Math.abs(dx),Math.abs(dz))<.001)
    move(host,side*dx,dz)
    assert(Math.hypot(u-x(),z-host.z)<.01,site.name+' blocked going to '+[u,z]+' at '+[x(),host.z])
    assert.equal(host.altitude,host.g.position.y)
  }
  function liftTrip(){
    assert(action().includes('Lift'))
    const before=host.altitude
    action(true)
    update(.05)
    assert(host.altitude!==before && host.altitude>0 && host.altitude<height)
    assert.equal(room.userData.plan.cab.position.y,host.altitude)
    const oldX=host.x
    move(host,.36,0)
    assert(Math.abs(host.x-oldX-.36)<.01)
    move(host,-.36,0)
    for(let i=0;i<30;i++)update(.05)
    assert.equal(host.altitude,height-before)
  }
  assert(action().includes('Exit'))
  walk(0,-1)
  if(site.name==='Metro')assert(action().includes('Drive train'))
  else assert.equal(action(),'Use counter')
  move(host,0,-6)
  assert(host.z>=-2.5)
  walk(0,5.25)
  if(depth){
    walk(-7.12,5.25);walk(-7.12,.88);walk(-10.56,.88)
    assert.equal(localAction(room.userData.plan,host,room.position.x),'station')
    assert(action().includes('•'))
    if([0,2,3,5,6].includes(site.id)){
      action(true)
      assert(panel.open && panel.cabinet)
      panel.close()
    }
    walk(-7.12,.88);walk(-7.12,5.25);walk(0,5.25)
  }
  if(elevator){
    walk(7.31,5.25);walk(7.31,1);walk(9.5,1)
    liftTrip()
  } else {
    walk(9.5,5.25);walk(9.5,.5)
    assert(Math.abs(host.altitude-height/2)<.01)
    move(host,-3*side,0)
    assert(x()>8.5)
    walk(9.5,.5)
  }
  walk(9.5,-4.76)
  assert.equal(host.altitude,height)
  if(roof){
    assert.equal(action(),'Open roof hatch')
    action(true)
    assert(!inside && host.upper===roof && host.altitude===roof.h)
    assert(action().includes('Enter'))
    action(true)
    assert(inside===site && !host.upper && host.altitude===height)
    walk(9.55,-4.76)
    hatches++
  }
  walk(14.35,-4.76);walk(14.35,2)
  assert(action().includes('Binoculars'))
  action(true)
  assert(pin && pin.name==='Hidden crew funds')
  move(host,4*side,0)
  assert(x()<15.5)
  walk(14.35,2);walk(14.35,-4.76);walk(9.5,-4.76)
  if(elevator){
    walk(9.5,1);liftTrip()
    walk(7.31,1);walk(7.31,5.25)
  } else walk(9.5,5.25)
  walk(0,5.25)
  action(true)
  assert(!inside && !host.altitude && !room.visible && !host.upper)
  assert.equal(wipes.at(-1).frames[1].clipPath,'inset(0 0 0 100%)')
  visited++
}
assert.equal(hatches,12)
enter(den)
move(host,0,.65)
const overlay=$('game-transition')
let revealDoor
overlay.animate=(frames,options)=>{
  wipes.push({frames,options})
  if(options.fill==='forwards')return {finished:new Promise(resolve=>{revealDoor=resolve}),cancel(){}}
}
action(true)
assert(inside===den && doorWipe,'Keep the old scene visible while the door wipe closes')
action(true)
revealDoor()
await Promise.resolve()
assert(!inside && !doorWipe && !room.visible,'Move through the doorway only when the screen is covered')
globalThis.Animation=class {}
place(host,den.x,den.z)
playDoor(den,true)
assert(doorScene && !inside)
for(let i=0;i<8;i++)doorwayFrame(.05)
assert(!inside && doorScene.turn>0 && den.entrance.children[0].position.x<-.8,'Open the exterior door and turn the camera before moving inside')
assert(camera.isOrthographicCamera)
for(let i=0;i<20&&doorScene;i++)doorwayFrame(.05)
assert(inside===den && !doorScene && host.z===4.6)
playDoor(den,false)
for(let i=0;i<28&&doorScene;i++)doorwayFrame(.05)
assert(!inside && !doorScene && den.entrance.children[0].position.x===-.48)
delete globalThis.Animation
data.steady=true
const beforeReducedMotion=wipes.length
enter(den)
exit()
assert.equal(wipes.length,beforeReducedMotion)
console.log(visited,'venue routes, service stations, stairs, lifts, balcony scans and',hatches,'two-way roof connections OK')
}
`
  : process.argv.includes('--handling')
  ? `
{
begin(true)
const [roller,,kite]=machines.trio
const runShell=(o,n,x,z,dt=1/60)=>{
  for(let i=0;i<n;i++) machines.control(o,dt,x,z,0,1,false,10)
}
const resetShell=o=>Object.assign(o,{x:0,z:-180,yaw:0,phase:0,altitude:o===kite?4:0,boost:0,vx:0,vz:0,vy:0,bank:0,pitch:0,steer:0})
resetShell(roller)
runShell(roller,1,0,-1)
assert(-roller.vz>0 && -roller.vz<1)
runShell(roller,29,0,-1)
const z=roller.z
assert(-roller.vz>10)
assert(Math.abs(roller.phase+roller.z+180)<.001)
runShell(roller,5,1,0)
assert(roller.z<z && roller.x>0 && roller.yaw<0 && roller.yaw> -1)
machines.animate(.016,10,roller,roller)
for(const tire of roller.g.children.slice(1)){
  tire.geometry.computeBoundingBox()
  assert(tire.geometry.boundingBox.getCenter(new T.Vector3()).length()<.001)
  assert.equal(!!tire.rotation.y,tire.position.z<0)
}
runShell(roller,12,-1,0)
assert(roller.steer>0)
runShell(roller,60,0,0)
assert(Math.hypot(roller.vx,roller.vz)<.01)
resetShell(roller)
runShell(roller,30,0,-1)
machines.launch(roller)
const takeoffZ=roller.z
runShell(roller,12,0,0)
assert(roller.z<takeoffZ-1 && roller.altitude>1)
runShell(roller,65,0,0)
assert(!roller.air && !roller.altitude)
resetShell(kite)
kite.boost=20
runShell(kite,6,0,-1)
assert(kite.altitude>4 && kite.altitude<6 && kite.pitch<-.05)
runShell(kite,24,0,-1)
assert(kite.altitude>7)
runShell(kite,6,1,0)
assert(kite.bank<-.05 && kite.vz<0 && kite.vx>0)
const x=kite.x
kite.boost=0
runShell(kite,90,0,0)
assert(kite.x>x && Math.hypot(kite.vx,kite.vz)<.01 && Math.abs(kite.altitude-4)<.01)
for(const o of [roller,kite]){
  resetShell(o)
  runShell(o,30,1,0)
  const pos={x:o.x,z:o.z}
  resetShell(o)
  runShell(o,15,1,0,1/30)
  assert(dist(o,pos)<.001)
}
const rigs=Object.fromEntries(yard.fleet.map(c=>[c.tool,c]))
const fleet=[talon,raceTaxi,cars.find(c=>c.type==='Apex'),...response.fleet.slice(2,4),...yard.fleet,...airService.fleet]
for(const b of [...cars,...props]) b.rigid.setActive(false)
function prep(c){
  c.rigid.setActive(true)
  c.rigid.setTransform({x:0,y:-180},0)
  c.rigid.setLinearVelocity({x:0,y:0})
  c.rigid.setAngularVelocity(0)
  Object.assign(c,{x:0,z:-180,turn:0,damage:0,altitude:0,flying:false,speed:0,boosting:false})
}
function run(c,n,gas,turn,brake=false){
  for(let i=0;i<n;i++)simulate(1/60,c,hero,gas,turn,brake,true)
}
const speeds={}
for(const c of fleet){
  prep(c)
  run(c,30,1,0)
  const v=c.speed
  speeds[c.heavy?'carrier':c.tool||c.type]=v
  assert(v>2 && v<8)
  run(c,6,0,0)
  assert(c.speed>v*.7)
  run(c,45,0,0,true)
  assert(Math.abs(c.speed)<.25)
  c.rigid.setActive(false)
}
assert(speeds.hopper>speeds.crane && speeds.Patrol>speeds.carrier && speeds.Apex>speeds.Taxi)
function steeringSample(speed, frames){
  prep(talon)
  talon.rigid.setLinearVelocity({x:0,y:-speed})
  run(talon,frames,0,1)
  const result={lock:talon.turn,yaw:Math.abs(talon.angle)}
  talon.rigid.setActive(false)
  return result
}
const laneChange=steeringSample(16,8)
const parkingTurn=steeringSample(4,24)
assert(laneChange.lock>0 && laneChange.lock<.21,'a brief steering tap at speed eases into a wider turn')
assert(parkingTurn.lock>.4 && parkingTurn.yaw>.12,'low-speed steering still works for parking')
function brakeSample(turn, wet=0, gas=0){
  prep(talon)
  talon.rigid.setLinearVelocity({x:0,y:-16})
  for(let i=0;i<24;i++)simulate(1/60,talon,hero,gas,turn,!gas,true,wet)
  const velocity=talon.rigid.getLinearVelocity()
  const result={ speed:velocity.length(), side:Math.abs(talon.rigid.getLocalVector(velocity).x), angle:Math.abs(talon.angle) }
  talon.rigid.setActive(false)
  return result
}
const straight=brakeSample(0)
const rainStop=brakeSample(0,1)
const snowStop=brakeSample(0,1.8)
const drift=brakeSample(1)
assert(straight.speed<11 && straight.side<.05)
assert(rainStop.speed>straight.speed+1,'rain increases stopping distance')
assert(snowStop.speed>rainStop.speed+1,'blizzard traction lengthens braking further')
assert(drift.angle>.15 && drift.side>straight.side+.5,'braking into a turn lets the rear slide')
assert(brakeSample(0,0,-1).speed<11,'reverse input slows forward motion before engaging reverse')

for(const c of [rigs.drill,rigs.dozer]){
  prep(c)
  run(c,30,0,1)
  assert(c.angle<-.4 && dist(c,{x:0,z:-180})<.05)
  c.rigid.setActive(false)
}
prep(rigs.crane)
rigs.crane.load={}
run(rigs.crane,30,1,0)
assert(rigs.crane.speed<speeds.crane*.8)
rigs.crane.rigid.setActive(false)
for(const c of [talon,...airService.fleet]){
  prep(c)
  c.flying=true
  run(c,8,0,0)
  assert(c.altitude>0 && c.altitude<1)
  run(c,84,0,0)
  run(c,24,1,1)
  assert(c.bank<-.06 && c.pitch<-.05)
  const spin=c.rigid.getAngularVelocity()
  run(c,1,0,0,true)
  assert(c.rigid.getAngularVelocity()>0 && c.rigid.getAngularVelocity()<spin)
  run(c,35,0,0,true)
  assert(Math.abs(c.bank)<.025 && c.rigid.getLinearVelocity().length()<.5)
  c.rigid.setActive(false)
}
const bike=props.find(o=>o.role==='Parcel trike').rigid
bike.setActive(true)
bike.setTransform({x:0,y:-180},0)
bike.setLinearVelocity({x:0,y:0})
for(let i=0;i<60;i++){
  trike(bike,1,0,10,false,1/60)
  simulate(1/60,null,hero,0,0,false,true)
}
assert(bike.getAngle()<-1.4 && bike.getLinearVelocity().x>5)
trike(bike,1,0,10,true,.1)
assert(bike.getLinearVelocity().length()<1)
console.log('Trike steering, Roller hubs, grip, air momentum, drone thrust, frame rates, chassis, tracks, loads, dry/wet braking, drift and air brakes OK')
}
`
  : process.argv.includes('--response')
  ? `
{
begin(true)
place(hero,0,-184)
assert.equal(cars.filter(c=>c.type==='Patrol'&&c.step).length,20)
const tick=(stars,seconds)=>{
 for(let i=0;i<Math.round(seconds*20);i++){
   time+=.05
   heat=15*stars
   simulate(.05,ride,hero,0,0,false)
   const positions=cars.map(c=>[c.x,c.z])
   police(.05,player())
   for(const c of response.active)assert.deepEqual([c.x,c.z],positions[cars.indexOf(c)],'dispatch cannot teleport vehicles')
 }
 draw(.04)
}
tick(1,3)
assert(!response.active.length&&!warden.g.visible&&!patrols.some(c=>c.active))
assert(!response.onSignal.length && cars.filter(c=>c.type==='Patrol').every(c=>c.emergencyLights.every(light=>!light.visible)))
assert(policeStatus().includes('pending'))
tick(0,.05)
tick(2,3.95)
assert(!response.active.length,'cancelled incident cannot skip dispatch')
tick(2,.05)
assert.equal(response.active.length,1)
const first=response.active[0],distance=dist(hero,first)
assert(response.onSignal.includes(first))
first.g.visible=true
cityMotion(time,hero)
assert.equal(first.emergencyLights.filter(light=>light.visible).length,1)
assert(!patrols.some(c=>c.active))
tick(2,3)
console.log('First interceptor',distance,dist(hero,first))
assert(dist(hero,first)<distance-2)
for(let i=0;i<400 && !patrols[0].active;i++)tick(2,.05)
console.log('Officer disembarking',Math.round(time*10)/10,'s',Math.round(dist(first,hero)),'m')
assert(patrols[0].motion?.leaving && dist(patrols[0],first)<2.5)
assert(first.rigid.getLinearVelocity().length()<1.5)
assert(!first.priority,'the signal stops when the officer gets out')
tick(2,1.1)
assert(!patrols[0].inDoor && patrols[0].active)
const last={x:patrols[0].x,z:patrols[0].z}
place(hero,0,-80)
tick(2,.05)
assert(dist(patrols[0],last)<1,'officer cannot leapfrog a fleeing player')
place(hero,0,-184)
tick(3,8.95)
assert.equal(response.active.length,1)
tick(3,.1)
assert.equal(response.active.length,2)
assert(!warden.g.visible)
tick(3,3)
assert(warden.g.visible && dist(warden.g.position,precinct)<2)
const [a,b]=response.mechs
tick(5,15.95)
assert(!a.active&&!b.active)
tick(5,.1)
assert(a.active && a.altitude>34 && !b.active)
tick(5,4.1)
assert(!a.altitude&&!b.active)
assert.equal(response.active.length,3)
assert(response.active.some(c=>c.heavy))
tick(5,5)
assert(b.active)
const call=()=>response.tick(.05,time,4,hero,hero,jump)
time+=5
Object.assign(a,{x:hero.x,z:hero.z+3,ready:0,charge:0})
call()
assert(a.charge&&a.warning.visible)
const before=health
time+=1.36;jump=2;call()
assert.equal(health,before)
assert(scene.children.some(o=>o.visible&&o.userData.radius===5.6),'a dodged stomp still renders the full shockwave')
time+=4;jump=0;stun=0;call()
time+=1.36;call()
assert.equal(health,before-22)
time+=5;call()
assert(a.charge)
assert(response.jam(hero,12,time))
call()
assert(!a.charge&&!a.warning.visible)
time+=6;call()
for(let i=0;i<3;i++)assert(response.hit({x:a.x,z:a.z,y:1.5},time))
assert(a.dazed>time&&!a.charge)
const roofTarget={x:hero.x,z:hero.z,altitude:4}
response.tick(.05,time,5,roofTarget,roofTarget,0)
assert(a.active && a.g.visible && !a.withdrawing,'going above street level leaves the same ground mech in place')
const beforeExtraction=a.altitude
disguised=true;badgeUntil=time+3
tick(5,.05)
assert(!response.active.length&&!warden.g.visible)
assert(a.active && a.g.visible && a.withdrawing && a.altitude>beforeExtraction && !a.charge,
  'a standing mech extracts visibly after police lose tracking')
disguised=false
job={course:[{}]}
for(let i=0;i<200 && (a.active||b.active);i++){time+=.05;police(.05,hero)}
assert(!response.active.length&&!warden.g.visible&&!a.active&&!b.active,'mechs retire after clearing the view')
job=null
time+=3
tick(5,4.1)
const stolen=response.active[0]
stolen.taken=true
tick(5,.05)
assert(!stolen.responding&&!stolen.step)
tick(0,1)
assert(!warden.warning.visible&&!response.active.length&&!a.active&&!b.active)
place(hero,0,320)
follow(1,hero)
gameplayView.update(camera)
const settled=c=>c===stolen||c.damage>=.88 ? !c.step&&!c.responding : c.step&&c.path?.length
for(let i=0;i<160&&!response.fleet.every(settled);i++){
 time+=.05
 simulate(.05,ride,hero,0,0,false)
 police(.05,hero)
}
assert(response.fleet.every(settled),'roadworthy cruisers rejoin traffic while stolen and wrecked units stand down')
heat=45
time+=3
airPatrol(.02,hero)
assert(warden.g.visible)
assert(dist(warden.g.position,precinct)<2)
place(hero,0,-184)
const pos=warden.g.position
pos.set(0,4,-194)
warden.next=time-1
airPatrol(.02,hero)
assert(warden.warning.visible)
const startFlight=pos.clone()
testLayout.solid((pos.x+hero.x)/2,(pos.z+hero.z)/2,3,3)
airPatrol(.02,hero)
assert(!warden.warning.visible && warden.g.visible && pos.distanceTo(startFlight)<1)
heat=15
for(let i=0;i<80;i++){
  time+=.05
  police(.05,hero)
}
assert(heat>0 && response.active.length===1,'ordinary report survives mobilization')
const watchedHeat=heat
const sentryPosition={x:sentry.x,z:sentry.z,heading:sentry.g.rotation.y}
place(sentry,hero.x,hero.z+4)
sentry.g.rotation.y=0
incident.age=40
for(let i=0;i<60;i++){time+=.05;police(.05,hero)}
assert.equal(heat,watchedHeat,'an officer with line of sight stops wanted decay even after the report expires')
place(sentry,sentryPosition.x,sentryPosition.z)
sentry.g.rotation.y=sentryPosition.heading
const seenFrom={x:hero.x,z:hero.z}
place(hero,0,320)
time+=.05;police(.05,hero)
assert.equal(heat,watchedHeat,'briefly breaking sight does not drop stars')
time+=2.1;police(.05,hero)
assert(heat<watchedHeat,'heat decays after escaping police sight')
place(hero,seenFrom.x,seenFrom.z)
const dispatched=response.active[0]
fights.start(hero,time)
const enemies=[...fights.gang]
assert(enemies.length)
const entryHeat=heat
enter(den)
const hull=health
for(let i=0;i<120;i++){
  time+=.05
  police(.05,hero)
}
assert.equal(heat,entryHeat,'entering a separate interior does not clear Heat')
assert.equal(health,hull,'outdoor attackers cannot hit the player through the transition')
assert(response.active.includes(dispatched),'the original patrol keeps the call')
assert.deepEqual(fights.gang,enemies,'the same enemies wait outside')
assert(policeStatus().includes('covering the exit'))
exit()
const door=streetExit(den)
assert.equal(dist(hero,door),0)
police(.05,hero)
assert(response.active.includes(dispatched),'exiting resumes the existing police pursuit')
heat=0
police(.05,hero)
assert(!response.active.length && !policeStatus())
fights.finish()
response.reset()
place(hero,0,-184)
place(sentry,-.6,-187)
disguised=true
knock(sentry,-.2,-1)
assert(heat>=30 && !disguised && assaultedOfficers.has(sentry) && sentry.fall,'the struck officer reports the assault immediately')
for(let i=0;i<60 && sentry.fall;i++)advanceFall(sentry,.05,move,props,fallContact)
time=sentry.dazed+.05
const beforeChase=dist(hero,sentry)
for(let i=0;i<12;i++){
  time+=.05
  police(.05,hero)
}
assert(dist(hero,sentry)<beforeChase || fights.fighters.has(sentry),'the officer pursues or fights after recovering')
heat=0
police(.05,hero)
response.reset()
const cruiser=cars.find(c=>c.type==='Patrol' && c.step && c.damage<.4 && !c.taken && !c.officer)
assert(cruiser,'a staffed street patrol is available')
ride=talon
for(const [car,z] of [[talon,-179],[cruiser,-185]]){
  car.rigid.setActive(true)
  car.rigid.setTransform({x:0,y:z},0)
  car.rigid.setLinearVelocity({x:0,y:0})
  car.rigid.setAngularVelocity(0)
  car.deck=undefined
  car.altitude=0
  place(car,0,z)
}
talon.rigid.setLinearVelocity({x:0,y:-11})
for(let i=0;i<18 && !heat;i++){
  time+=1/60
  simulate(1/60,talon,hero,0,0,false,true)
}
assert(heat>=30,'ramming an identified patrol car reports the actual collision')
assert(!response.active.length,'local police take a moment to react')
time+=.95
police(.05,player())
assert(response.active.includes(cruiser) && response.onSignal.includes(cruiser),'the struck patrol begins pursuit from its actual position')
ride=null
boarding=null
heat=0
search=null
response.reset()
const testCar=vehicle(1,-184,'Apex',0)
attachBody(testCar)
place(hero,1,-182)
place(sentry,1,-179)
sentry.g.rotation.y=0
assert(witnessed(testCar,true))
drive()
assert(ride===testCar && rating()>=1,'a visible theft immediately adds a star')
boarding=null
ride=null
heat=0
search=null
testCar.taken=false
sentry.g.rotation.y=Math.PI
assert(!witnessed(testCar,true),'the officer is looking away')
drive()
assert(ride===testCar && heat===0,'boarding the same car unseen does not raise an alert')
console.log('Patrol traffic, pursuit, Warden, carrier, mech charges, jump, jam, disguise, race, stand-down and direct assaults OK')
}
`
  : process.argv.includes('--shutdown')
  ? `
begin(true)
const key=(code,repeat=false)=>window.handlers.keydown({code,repeat,preventDefault(){}})
const collision=()=>{
  place(hero,0,-184)
  raceTaxi.rigid.setTransform({x:0,y:-182},0)
  raceTaxi.rigid.setLinearVelocity({x:0,y:-10})
  raceTaxi.rigid.setAngularVelocity(0)
  frame(previous+17)
}
data.skills=['Plating']
health=12
collision()
assert(health>0&&health<12&&!shutdown)
assert(!$('hurt-edge').hidden&&$('hurt-report').textContent.includes('Struck by traffic'))
hero.fall=0;stun=0
data.skills=[]
data.cash=82
health=1
heat=9
job={type:'Delivery',target:den,limit:.005,reward:200}
key('KeyW')
collision()
assert(shutdown&&health===0&&!keys.size)
assert($('hud').hidden&&!$('shutdown').hidden)
assert.equal($('shutdown').className,'impact')
assert($('impact-cause').textContent.includes('1 → 0%'))
assert($('loss-history').textContent.includes('Struck by traffic'))
assert.equal($('loss-cause').textContent,'Struck by traffic')
assert($('loss-job').textContent.includes('Delivery'))
assert($('loss-cost').textContent.includes('−₡82'))
assert.equal(loadProgress().cash,0)
const frozen=time
key('KeyF');key('KeyM');key('Enter')
$('respawn').onclick()
assert(!panel.open&&!ride&&shutdown)
for(let i=0;i<8;i++)frame(previous+50)
assert(halfHeight<7&&$('respawn').disabled&&airService.flights.every(f=>!f.g.visible))
assert(scene.children.some(o=>o.isInstancedMesh&&o.count===24&&o.material.color?.getHex()===0x98faff))
for(let i=0;i<22;i++)frame(previous+50)
assert.equal($('shutdown').className,'')
key('Space',true)
assert(shutdown&&!$('respawn').disabled&&time===frozen&&hero.z< -180)
key('Enter')
assert(!shutdown&&$('shutdown').hidden&&!$('hud').hidden)
assert(!job&&!heat&&!hero.fall&&health===100&&host===hero)
assert.equal(hero.z,11)
setLanguage('pl')
data.steady=true
data.cash=500
ride=talon
damageHull(100,'Vehicle collision')
showShutdown()
assert.equal($('loss-cause').textContent,'Zderzenie pojazdów')
assert($('loss-job').textContent.includes('Punkt kontrolny misji'))
assert.equal($('shutdown').className,'steady')
assert(shutdown.vehicle&&shutdown.target===talon&&fx.clouds.some(c=>c.visible))
for(let i=0;i<18;i++)frame(previous+50)
$('respawn').onclick()
$('respawn').onclick()
assert(!ride&&!shutdown&&health===100&&data.cash===300)
setLanguage('en')
host=courier
key('KeyR')
assert(host===hero&&!shutdown&&$('message').textContent.includes('Returned to Vale'))
assert.equal(loadProgress().cash,300)
data.steady=false
ride=talon
lastImpact=-2
driverImpact(talon,500,false)
const nose={x:talon.x+1,z:talon.z-2}
driverImpact(talon,19000,false,nose)
assert(health<100&&!shutdown)
assert(fx.clouds.some(c=>c.visible&&dist(c.position,nose)<.01))
damageHull(100,'Vehicle collision')
showShutdown()
assert($('loss-history').textContent.includes('High-speed crash'))
assert($('impact-cause').textContent.includes('Vehicle collision'))
for(let i=0;i<30;i++)frame(previous+50)
respawn()
assert(!shutdown&&health===100&&!ride)
ride=raceTaxi
ride.damage=.25
damageHull(100,'Police • Bolt')
showShutdown()
assert(!ride.exploded && ride.damage===.25 && $('impact-label').textContent==='Driver lost',
  'losing the driver to gunfire leaves the usable car intact')
console.log('Lethal traffic hit, shielding, freeze, fee cap, lost job, keyboard lockout, Polish, vehicle recovery and crash effects OK')
`
  : process.argv.includes('--yard')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const [crane,drill,tow,dozer,serviceVan,hopper,excavator,foam,mudskipper]=yard.fleet
assert.equal(yard.fleet.length,9)
function park(c,x,z){
 c.rigid.setTransform({x,y:z},0)
 c.rigid.setLinearVelocity({x:0,y:0})
 c.rigid.setAngularVelocity(0)
 c.speed=0;c.angle=0;c.deck=undefined
 place(c,x,z)
}
function boardRig(c){
 place(hero,c.x+1.9,c.z)
 key('KeyF');assert.equal(ride?.type,c.type)
 boardFrame(1)
 draw(.05)
}
function exitRig(){
 key('KeyF');assert(!ride)
 boardFrame(1)
}
function rigFrames(n){
 for(let i=0;i<n;i++)update(1/60)
 draw(.016)
}
for(const c of yard.fleet)assert(clear(c.x,c.z,2.7),c.type)
for(const s of yard.ore)assert(clear(s.x,s.z,2.6)&&pathTo(hero,s,true).length,s.name)
const contact=music.contact, doors=[]
music.contact=(kind,...args)=>{if(kind.startsWith('cab-'))doors.push(kind);return contact(kind,...args)}
boardRig(crane)
assert.deepEqual(doors,['cab-open','cab-close'])
music.contact=contact
key('KeyG')
const load=crane.load
assert(load && !load.rigid.isActive(),$('message').textContent)
rigFrames(50)
assert(load.g.position.y>1)
const liftStart={x:load.x,z:load.z}
keys.add('KeyS');rigFrames(28);keys.delete('KeyS')
keys.add('Space');rigFrames(40);keys.delete('Space')
assert(dist(load,liftStart)>.6&&Math.abs(dist(load,crane)-3.84)<.02)
exitRig()
rigFrames(15)
assert(crane.load===load && !load.rigid.isActive(),'magnet holds while parked')
boardRig(crane)
key('KeyG')
assert(!crane.load && load.rigid.isActive(),$('message').textContent)
rigFrames(95)
assert(load.tumble.lift<.25)
exitRig()
boardRig(drill)
key('KeyG')
assert(yard.ore.includes(pin))
const seam=pin, cash=data.cash
park(drill,seam.x,seam.z+2)
key('KeyG')
assert(drill.seam===seam)
exitRig()
rigFrames(130)
boardRig(drill)
assert.equal(data.cash,cash+250)
assert(loadProgress().mined.includes(seam.id)&&!seam.g.visible)
key('KeyG')
assert(pin!==seam && !drill.seam)
exitRig()
boardRig(tow)
park(tow,0,-184);park(raceTaxi,0,-175)
key('KeyG')
assert(tow.joint&&raceTaxi.towed,$('message').textContent)
rigFrames(95)
assert(dist(raceTaxi,tow)<8)
key('KeyG');assert(!tow.joint&&!raceTaxi.towed)
exitRig()
boardRig(excavator)
const crate=nearest(props,excavator)
assert(dist(crate,excavator)<5)
key('BracketRight');rigFrames(55);keys.delete('BracketRight')
assert(excavator.mount.rotation.x>.5)
key('KeyG');assert(!excavator.load)
key('BracketLeft');rigFrames(65);keys.delete('BracketLeft')
key('KeyG')
assert.equal(excavator.load,crate)
assert(!crate.rigid.isActive())
rigFrames(26)
const low=crate.g.position.y
key('BracketRight');rigFrames(55);keys.delete('BracketRight')
assert(crate.g.position.y>low+1.5)
key('KeyG')
assert(!excavator.load && crate.rigid.isActive() && crate.tumble.lift>2)
rigFrames(90)
assert(crate.tumble.lift<.25)
exitRig()
boardRig(dozer)
key('BracketRight');rigFrames(50);keys.delete('BracketRight')
assert(dozer.mount.position.y>.8)
key('KeyG')
assert.equal(dozer.ready,0)
key('BracketLeft');rigFrames(60);keys.delete('BracketLeft')
const drum=nearest(props,dozer)
assert(dist(drum,dozer)<5)
key('KeyG')
assert(drum.rigid.getLinearVelocity().length()>3)
rigFrames(30)
assert(dist(drum,dozer)>5)
exitRig()
boardRig(serviceVan)
serviceVan.damage=.4
key('KeyG');assert.equal(serviceVan.damage,0)
const site=life.sites[0]
life.breakGrid(site,'storm')
park(serviceVan,site.x+2,site.z)
serviceVan.ready=0
key('KeyG');assert(!life.faults.has(site))
exitRig()
boardRig(hopper)
park(hopper,0,-184)
park(raceTaxi,0,-192)
hopper.rigid.setLinearVelocity({x:0,y:-15})
key('KeyG');rigFrames(35)
assert(hopper.altitude>3.4)
assert(hopper.z<raceTaxi.z&&dist(hopper,raceTaxi)<2)
assert.equal(hopper.damage,0)
key('KeyF');assert(ride===hopper)
rigFrames(45)
assert(!hopper.hop && !hopper.altitude)
exitRig()
boardRig(foam)
park(foam,0,-184)
park(raceTaxi,0,-175)
emergencies.ignite(raceTaxi,false,false,'Test fire')
assert(raceTaxi.burning)
key('KeyG')
assert(raceTaxi.burning && !foam.ready,'the cannon requires the target in front')
foam.angle=Math.PI
key('KeyG')
assert(!raceTaxi.burning && foam.ready,'foam extinguishes the actual vehicle fire')
exitRig()
boardRig(mudskipper)
key('KeyG')
assert(mudskipper.pontoons)
keys.add('KeyW')
for(let i=0;i<320 && !submerged(mudskipper.x,mudskipper.z);i++)update(1/60)
assert(submerged(mudskipper.x,mudskipper.z),'amphibious rig enters the canal under its own power')
rigFrames(75)
assert(!mudskipper.immersion && !mudskipper.altitude)
mudskipper.ready=0
key('KeyG')
assert(mudskipper.pontoons,'pontoons cannot retract on water')
const crossed=()=>mudskipper.z<canalCenter(mudskipper.x)-9.5 && !waterDepth(mudskipper.x,mudskipper.z)
for(let i=0;i<500 && !crossed();i++)update(1/60)
keys.clear()
assert(crossed(),'amphibious rig drives out on the opposite bank')
key('KeyG')
assert(!mudskipper.pontoons)
exitRig()
const signalTech=bots.find(o=>o.role==='Signal tech')
const salvageTech=bots.find(o=>o.role==='Salvage tech')
assert(signalTech && salvageTech && targetLevel(signalTech)===2 && targetLevel(salvageTech)===3)
host=signalTech
place(host,0,-180)
host.g.rotation.y=0
energy=100
key('KeyG')
assert(lure.until>time && lure.z<host.z && energy===75)
host=salvageTech
place(host,0,-180)
host.g.rotation.y=0
skillReady=0
crate.rigid.setActive(true)
crate.rigid.setTransform({x:0,y:-186},0)
crate.rigid.setLinearVelocity({x:0,y:0})
place(crate,0,-186)
key('KeyG')
assert(crate.rigid.getLinearVelocity().y>0 && energy===50)
host=hero
data.cash=24000
for(const [i,c] of yard.fleet.entries()){
 place(hero,0,-184)
 key('KeyY')
 panel.actions[3].onclick()
 panel.actions[i].onclick()
 assert(!pool.owns(c));panel.actions[0].onclick();assert(pool.owns(c));panel.actions[i].onclick()
 assert(dist(c,hero)<17,$('message').textContent)
 boardRig(c)
 job={course:[{}]}
 c.ready=0
 key('KeyG')
 assert.equal(c.ready,0)
 assert(!c.joint&&!c.load&&!c.hop&&!c.seam)
 job=null
 exitRig()
 park(c,420+i*8,80)
}
assert(registrations(loadProgress().vehicles).includes('foam') && registrations(loadProgress().vehicles).includes('amphibious'))
console.log('Work rig deliveries, cargo tools, foam cannon, amphibious crossing, specialist skills and race lock OK')
`
  : process.argv.includes('--flight')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
assert(airService.flights.length>2)
airService.draw(1,hero,false)
assert(airService.flights.some(f=>f.g.visible))
airService.draw(1,hero,true)
assert(airService.flights.every(f=>!f.g.visible))
data.cash=5000
for(const [i,craft] of airService.fleet.entries()){
 assert.equal(hero.deck,undefined)
 assert(clear(craft.x,craft.z,2.8))
 place(hero,0,-184)
 key('KeyY')
 assert.equal(panel.className,'hangar')
 panel.children[i].onclick()
 assert(!pool.owns(craft));panel.actions[0].onclick();assert(pool.owns(craft));panel.actions[i].onclick()
 assert(dist(hero,craft)<17,$('message').textContent)
 place(hero,craft.x+1.9,craft.z)
 key('KeyF');assert.equal(ride?.type,craft.type)
 boardFrame(1)
 key('KeyV');assert(ride.flying)
 const step=()=>simulate(1/60,ride,host,0,0,false)
 for(let n=0;n<85;n++)step()
 assert.equal(ride.altitude,i?5.4:7.2)
 airService.draw(2,ride,false)
 assert(Math.abs(ride.pods[0].mesh.position.x)>1.5)
 for(let n=0;n<12;n++)simulate(1/60,ride,host,1,1,false)
 assert(ride.speed>1 && Math.abs(ride.rigid.getAngularVelocity())>1)
 assert(Math.abs(ride.footprint.getWorldPosition(new T.Vector3()).y-.045)<.001)
 ride.rigid.setLinearVelocity({x:0,y:0})
 ride.rigid.setAngularVelocity(0)
 key('KeyF');assert(ride===craft)
 craft.rigid.setTransform({x:60,y:101},0);step()
 key('KeyV');assert(ride.flying)
 craft.rigid.setTransform({x:craft.home.x,y:craft.home.z},0);step()
 key('KeyV');assert(!ride.flying)
 for(let n=0;n<85;n++)step()
 assert.equal(ride.altitude,0)
 key('KeyF');assert(!ride);boardFrame(1)
}
const roofLot=airService.roofLots[0]
const roofCraft=roofLot.bays[0]
assert.equal(roofCraft.platform,roofLot.roof)
assert(airService.parked(roofLot).includes(roofCraft))
place(hero,roofCraft.x+1.9,roofCraft.z)
hero.upper=roofLot.roof
hero.altitude=hero.g.position.y=roofLot.roof.h
key('KeyF');assert.equal(ride,roofCraft)
boardFrame(1)
key('KeyV');assert(roofCraft.flying)
for(let n=0;n<85;n++)simulate(1/60,ride,host,0,0,false)
assert(roofCraft.altitude>5)
key('KeyV');assert(!roofCraft.flying && roofCraft.landingRoof===roofLot.roof)
for(let n=0;n<85;n++)update(1/60)
assert.equal(roofCraft.platform,roofLot.roof)
assert.equal(level(roofCraft),roofLot.roof.h)
assert(airService.parked(roofLot).includes(roofCraft))
console.log('Flight deck, air traffic, boarding, altitude, water refusal and rooftop landing OK')
`
  : process.argv.includes('--feel')
  ? `
begin(true)
place(hero,0,-184)
const press=()=>window.handlers.keydown({code:'Space',preventDefault(){}})
const release=()=>window.handlers.keyup({code:'Space'})
const sounds=[]
music.contact=(kind,force)=>sounds.push(kind)
for(const hz of [30,60,120]){
 const dt=1/hz
 press()
 for(let n=0;n<hz*.2;n++)combat(dt)
 release()
 press()
 assert(airStep)
 release()
 for(let n=0;n<3*hz && !(jump<.75 && lift<0);n++)combat(dt)
 assert(jump>0 && airStep)
 press()
 release()
 assert(bufferedJump>0)
 for(let n=0;n<Math.ceil(.11*hz);n++)combat(dt)
 assert(jump>0 && lift>0 && !airStep && !bufferedJump)
 for(let n=0;n<2*hz;n++)combat(dt)
 assert(!jump && !takeoff)
}
assert(sounds.includes('land') && sounds.includes('air'))
data.weapons.push('pulse')
armory.equip(arsenal[0])
attackAt=time+.07
attack(false)
assert(pendingAction && !bolts.length)
time+=.03
combat(.03)
assert(!bolts.length)
time+=.05
combat(.05)
assert(!pendingAction && bolts.length===1)
clearBolts()
time=attackAt-.04
attack(false)
armory.equip(null)
time+=.05
combat(.05)
assert(!pendingAction && !bolts.length)
press()
combat(.1)
release()
press()
release()
while(lift>=0)combat(.02)
press()
release()
for(let n=0;n<100;n++)combat(.02)
assert(!jump && !bufferedJump)
const view=cameraResponse(),cam=new T.OrthographicCamera()
data.steady=false
linkCamera={x:3,z:-1,turn:.12,age:0}
const linkView=cameraBeat(.24,hero,false)
assert(linkView.x>0 && linkView.turn>0)
assert.equal(cameraBeat(.5,hero,false).x,0)
const roof=roofs.find(r=>r.h>5)
const landingView={x:hero.x,z:hero.z,upper:roof,altitude:roof.h}
assert(cameraBeat(.34,landingView,false).turn<0,'Rooftop arrival gets a short reveal')
data.steady=true
assert.equal(cameraBeat(.05,landingView,false).turn,0)
data.steady=false
const effectsScene=new T.Scene()
const localFx=effects(effectsScene)
localFx.fireball(hero,0)
const impactFlash=effectsScene.children.find(o=>o.userData.queued)
const drawEffect=()=>localFx.update(1/60,time,hero,null,false,0,null,null,hero,false)
drawEffect()
assert(impactFlash.visible)
drawEffect()
assert(!impactFlash.visible,'Impact flash lasts one rendered frame')
const smokeShader={fragmentShader:'#include <alphatest_fragment>'}
localFx.clouds[0].children[0].material.onBeforeCompile(smokeShader)
assert(smokeShader.fragmentShader.includes('gl_FragCoord.xy'))
view.kick(1)
view.tick(.02,false,true)
view.apply(cam,15)
assert(cam.position.length()>0 && cam.position.length()<.3)
cam.position.set(0,0,0)
view.tick(.25,false,false)
view.apply(cam,15)
assert(!cam.position.length())
view.kick(1)
view.tick(.01,true,true)
view.apply(cam,15)
assert(!cam.position.length())
view.kick(.48,-1,0)
view.tick(.016,false,false)
view.apply(cam,12)
assert(cam.position.x<0)
cam.position.set(0,0,0)
view.tick(.3,false,false)
view.apply(cam,12)
assert(!cam.position.length())
const spray=[]
const tire=tireFeedback({spray:(...args)=>spray.push(args)},music)
const car={speed:20,angle:0,rigid:{getLinearVelocity:()=>({x:0,y:-20})},x:0,z:0}
tire(car,.01,false,0)
assert.equal(spray.length,0)
car.rigid.getLinearVelocity=()=>({x:5,y:-20})
tire(car,.01,true,0)
assert.equal(spray.length,2)
assert(sounds.includes('skid'))
car.flying=true
tire(car,.25,true,0)
assert.equal(spray.length,2)
earn(100)
assert.equal($('payout').textContent,'+₡100')
for(let i=0;i<30;i++)update(.05)
assert($('payout').hidden)
console.log('Jump buffering at 30/60/120 Hz, expiry, camera decay, steady mode, skids and payout feedback OK')
// With time frozen, driving and turning should reveal new particles while
// every particle in the shared part of both views keeps its world position.
ride=talon
const forecast=cityWeather(()=>0)
assert(forecast.read(0).slip>forecast.read(4).slip)
forecast.tick(25,4,false)
assert(forecast.read(4).name.startsWith('Rain'))
forecast.tick(29,4,false)
assert(forecast.read(4).thunder && forecast.read(0).name.startsWith('Blizzard'))
assert(!forecast.tick(4,4,true))
assert(forecast.tick(3,4,true),'an exposed district can get a scheduled strike')
assert(!forecast.tick(1,4,true),'lightning cannot strike again immediately')
const grid=life.sites.find(o=>!life.faults.has(o) && o.cool<=time)
const wanted=heat
assert(strikeGrid({x:grid.x+10,z:grid.z}))
assert(life.faults.has(grid) && grid.source==='storm' && heat===wanted,'lightning uses the local outage system without blaming the player')
for(let i=0;i<240&&weather.read(4).rain<.26;i++)weather.tick(.5,4,false)
function weatherSample(effect){
  draw(.5)
  assert(effect.visible)
  effect.updateMatrixWorld()
  const geo=effect.geometry, a=geo.attributes.position
  assert(geo.drawRange.count<=a.count)
  const points=[]
  for(let i=0;i<geo.drawRange.count;i+=effect===rain?2:1){
    const p=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(effect.matrixWorld)
    if(effect===rain){
      assert(Math.abs(a.getX(i+1)-a.getX(i)-.04)<.0001)
      assert(Math.abs(a.getY(i+1)-a.getY(i)-.27)<.0001)
      assert.equal(a.getZ(i+1),a.getZ(i))
    }
    const screen=p.clone().project(camera)
    if(Math.max(Math.abs(screen.x),Math.abs(screen.y))<.55)points.push(p)
  }
  assert(points.length>20)
  return points
}
for(const [x,z,effect,wind] of [[-50,-350,flakes,.65],[350,-50,flakes,6],[50,350,flakes,.65],[-350,50,rain,0],[0,0,rain,0]]){
  Object.assign(ride,{x:x-2,z:z-2,angle:-.6,speed:30})
  const before=weatherSample(effect)
  Object.assign(ride,{x:x+2,z:z+2,angle:.6})
  const after=weatherSample(effect)
  const a=effect.geometry.attributes.position
  const world=new Set()
  for(let i=0;i<effect.geometry.drawRange.count;i++)
    world.add(new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(effect.matrixWorld).toArray().join(','))
  for(const p of before)assert(world.has(p.toArray().join(',')))
  time+=.1
  const later=weatherSample(effect)
  assert(after.some(p=>later.some(q=>Math.abs(q.x-p.x-wind*.1)<.0001 && q.z===p.z && q.y!==p.y)))
}
keys.add('KeyZ')
const wide=weatherSample(rain)
assert(wide.length>500)
console.log('World-space rain, snow, dust and spores survive driving, turning and wide zoom OK')
`
  : process.argv.includes('--emergencies')
  ? `
import { topple, shatter } from './destruction.js'
{
 begin(true)
 place(hero,0,-184)
 const car=cars.find(c=>c.step&&!c.tool&&!c.canFly&&c.type!=='Patrol'&&!level(c))
 place(car,5,-184)
 car.rigid.setTransform({x:5,y:-184},0)
 car.rigid.setLinearVelocity({x:0,y:0})
 car.overheat=true
 const hub=life.sites.find(o=>dist(o,hero)>100)
 life.breakGrid(hub,'storm')
 const step=n=>{for(let i=0;i<n;i++)update(.05)}
 step(30)
 assert(car.burning && car.visit?.person?.fear>time,'driver evacuated')
 const blaze=[...emergencies.fires].find(c=>c.target===car)
 step(165)
 assert(blaze.flight && !blaze.progress,'crew still approaching')
 step(110)
 draw(.016)
 assert(blaze.view.g.visible && blaze.progress>0,'firefighter on scene')
 assert(hub.support && life.faults.has(hub),'repair crew inbound')
 step(270)
 assert(!car.burning && !life.faults.has(hub) && hub.repair>=7)
 assert(!emergencies.calls.has(blaze))
 const face=lights.find(o=>clear(o.x+o.dx*4,o.z+o.dz*4,.6))
 place(hero,face.x+face.dx*4,face.z+face.dz*4)
 assert(shatter(face.x,face.z,true))
 assert(face.burning)
 energy=42
 const cash=data.cash
 assert(action(true).includes('Suppress fire'))
 assert.equal(energy,22)
 assert(!face.burning && data.cash===cash)
 const parked=cars.find(c=>!c.step&&!c.tool&&!c.canFly&&c.type!=='Patrol'&&!level(c)&&!c.coolFire)
 const other=emergencies.ignite(parked)
 assert(other)
 step(60)
 assert(!other.flight)
 step(55)
 assert(other.flight)
 const charged=energy
 assert(emergencies.help(parked,5,true,true))
 assert.equal(data.cash,cash+160)
 assert.equal(energy,charged)
 const victim=bots.find(o=>o.ambient&&o.role==='Resident'&&!o.aid&&!o.motorist)
 life.injury(victim,false)
 victim.aid.dispatch=Infinity
 const pole=fixtures.find(o=>!o.fall&&cars.every(c=>dist(c,o)>7))
 place(hero,pole.x+5,pole.z)
 topple(pole,1,0,9)
 step(225)
 assert(pole.fall?.support && victim.aid?.support)
 assert(!emergencies.calls.has(other))
 cityMap(false,'City services')
 panel.actions[1].onclick()
 assert(panel.actions.length>=4)
 panel.close()
 step(350)
 assert(!victim.aid)
 assert(!pole.fall)
 // A real Planck collision should ignite a badly damaged car.
 ride=talon
 const front=lights.find(f=>f.block.x===-21.76 && f.dz===1)
 for(const c of [...cars,...props])if(c!==ride)c.rigid.setActive(false)
 ride.rigid.setTransform({x:front.x+4,y:front.z+3},0)
 ride.rigid.setLinearVelocity({x:0,y:-30})
 ride.damage=.8
 step(3)
 assert(ride.burning,'collision caused ignition')
 // Test the timer without advancing the rescue crew past its arrival.
 const doomed=ride
 const bystander=cars.find(c=>c!==doomed&&!c.tool&&!c.exploded&&c.type!=='Patrol'&&!c.responding&&!c.towed)
 const cargo=props[0]
 const witness=robot(4,-186,'Resident')
 ride=null
 const parkAt=(o,x,z)=>{
   o.rigid.setActive(true)
   o.rigid.setTransform({x,y:z},0)
   o.rigid.setLinearVelocity({x:0,y:0})
   o.rigid.setAngularVelocity(0)
   o.deck=undefined
   o.altitude=o.supportY=0
   place(o,x,z)
 }
 parkAt(doomed,0,-184);parkAt(bystander,3,-184);parkAt(cargo,-3,-184)
 bystander.damage=.65; bystander.coolFire=0
 place(hero,0,-194)
 const fire=[...emergencies.fires].find(c=>c.target===doomed)
 fire.progress=0
 fire.fuse=.2
 emergencies.tick(time,.1,hero,null,false,false,false)
 assert(doomed.burning&&!doomed.exploded,'warning precedes detonation')
 emergencies.tick(time+.15,.15,hero,null,false,false,false)
 assert(doomed.exploded&&!doomed.burning&&!emergencies.fires.has(fire))
 assert(bystander.rigid.getLinearVelocity().x>1&&cargo.rigid.getLinearVelocity().x< -1&&witness.fall)
 assert(bystander.burning,'blast can ignite an already damaged vehicle')
 const after=bystander.rigid.getLinearVelocity().x
 explode(doomed)
 assert.equal(bystander.rigid.getLinearVelocity().x,after,'wreck detonates once')
 emergencies.extinguish(bystander)
 if(bystander.burning)throw new Error('test target still burning')
 parkAt(bystander,0,-203)
 bystander.coolFire=0
 place(hero,0,-198)
 hero.g.rotation.y=0
 data.weapons.push('flarecaster')
 armory.equip(arsenal.find(item=>item.id==='flarecaster'))
 energy=100;attackAt=0;aim=null
 attack(false)
 for(let i=0;i<20;i++)combat(.025)
 assert(bystander.burning,'Flarecaster starts a vehicle fire on contact')
 const call=[...emergencies.fires].find(c=>c.target===bystander)
 const patrol=response.fleet.find(o=>!o.taken&&!o.responding)
 parkAt(patrol,0,-220)
 const dispatch=()=>response.tick(.05,time,0,hero,hero,0,[call])
 dispatch()
 assert(!response.incidentUnit,'a newly reported accident still has a dispatch delay')
 call.age=call.delay+.05
 dispatch()
 assert.equal(response.incidentUnit,patrol)
 assert(response.onSignal.includes(patrol) && !response.active.length)
 assert.equal(patrol.z,-220,'dispatch retasks a physical vehicle')
 parkAt(patrol,0,-209)
 dispatch()
 assert.equal(response.incidentUnit,patrol)
 assert(!patrol.priority && patrol.limit===0,'the unit switches off its signal on arrival')
 emergencies.extinguish(bystander)
 dispatch()
 assert(!response.incidentUnit&&!patrol.responding)
 const kiosk=destructibles.sites.find(o=>!o.tank && o.stage==='standing')
 const tank=destructibles.sites[destructibles.sites.indexOf(kiosk)+1]
 assert(kiosk && tank?.tank && !clear(kiosk.x,kiosk.z,.1))
 const beforeDebris=props.length
 assert(destructibles.hit({x:tank.x,z:tank.z,y:.75},32))
 destructibles.tick(.8,hero)
 assert.equal(tank.stage,'breaking','venting gives nearby players time to move')
 destructibles.tick(.8,hero)
 assert(tank.fixture.removed && tank.stage==='gone')
 destructibles.tick(.7,hero)
 assert(kiosk.fixture.removed && kiosk.stage==='gone','tank blast brings down the kiosk')
 assert(clear(kiosk.x,kiosk.z,.1),'the old collider is removed')
 assert.equal(props.length,beforeDebris+7)
 assert(props.slice(beforeDebris).some(o=>o.tumble.lift>.6&&o.rigid.getLinearVelocity().length()>2))
 console.log('Driver evacuation, fire response, power repairs, suppression, medical backup and street maintenance OK')
}
`
  : process.argv.includes('--infrastructure')
  ? `
{
 begin(true)
 data.rep=10
 const key=code=>window.handlers.keydown({code,preventDefault(){}})
 const complete=()=>{while(scan){scan.progress=scan.center;strikeLock()}}
 const north=railLines[0],start=north.stops[0]
 place(hero,start.x,start.z)
 key('KeyE')
 assert(!scan && !panel.open && north.driver)
 assert.equal(host.rail,north)
 draw(.016)
 const cash=data.cash
 key('KeyE')
 assert.equal(data.cash,cash+100)
 assert.equal(north.driver.doors,2.5)
 key('KeyD')
 for(let n=0;n<40;n++)update(.05)
 assert.equal(host.x,start.x)
 draw(.016)
 assert(north.entry.visible && north.panels[0].position.x<-.5)
 for(let n=0;n<34;n++)update(.05)
 assert(host.x>start.x+3)
 keys.clear()
 key('Space')
 for(let n=0;n<16;n++)update(.05)
 assert.equal(north.driver.speed,0)
 const at=host.x
 keys.clear()
 key('KeyA')
 for(let n=0;n<8;n++)update(.05)
 assert(host.x<at)
 const x=host.x
 draw(.016)
 assert(Math.abs(north.train.position.x+15-x)<.001)
 key('KeyR');keys.clear()
 assert(!north.driver && host===hero && Math.abs(service(north,time).x-x)<.001)
 assert.equal(loadProgress().railStops[0],start.name)
 const canalLine=railLines[1],platform=canalLine.stops[2]
 place(hero,platform.x,platform.z)
 energy=100
 key('KeyQ')
 const trainIndex=scan.targets.findIndex(t=>t.rail===canalLine)
 assert(trainIndex>=0)
 selectBot(trainIndex)
 complete()
 assert.equal(host.rail,canalLine)
 key('KeyS')
 for(let n=0;n<20;n++)update(.05)
 const handback=host.x
 key('KeyR');keys.clear()
 assert(!canalLine.driver && Math.abs(service(canalLine,time).x-handback)<.001)
 const bridge=bridgeControls[0]
 place(hero,bridge.x,bridge.z)
 const report=()=>[...cars,...bots,...props].filter(o=>onFreight(o.x,o.z,o.type?2.6:.8)).map(o=>[o.role||o.type,o.x,o.z])
 const phases=new Set()
 let passed=false
 for(let n=0;n<760;n++){
   update(.05)
   if(!(n%20))draw(.02)
   phases.add(drawbridge.phase)
   if(drawbridge.rise===1){
     assert(!clear(freightX(102),102))
     for(let i=0;i<5;i++)if(Math.abs(drawbridge.bargeX(i)-freightX(102))<1)passed=true
   }
 }
 assert(phases.has('Raising') && phases.has('Opening road'))
 for(let n=0;n<600&&drawbridge.closing;n++)update(.05)
 assert.equal(drawbridge.phase,'Road open')
 assert(passed && phases.has('Road open') && phases.has('Lowering'))
 assert(crossings.get(160).leaves)
 energy=100
 hack()
 assert(scan.targets.includes(bridge))
 selectBot(scan.targets.indexOf(bridge));complete()
 assert.equal(host,bridge)
 key('KeyG');key('KeyR');keys.clear()
 for(let n=0;n<220&&drawbridge.rise<1;n++)update(.05)
 assert.equal(drawbridge.rise,1,drawbridge.phase+JSON.stringify(report()))
 draw(.016)
 const [a,b]=crossings.get(160).leaves
 assert(a.leaf.rotation.x < -1 && b.leaf.rotation.x>1)
 const car=talon
 const z=92
 car.rigid.setTransform({x:freightX(z),y:z},0)
 car.rigid.setLinearVelocity({x:0,y:18})
 place(car,freightX(z),z)
 for(let n=0;n<12;n++)simulate(1/60,car,hero,0,0,false,true)
 assert(car.z<94)
 console.log('Live train control, stops, schedule resumption, automatic and manual bridge, barriers and barge clearance OK')
}
`
  : process.argv.includes('--transit')
  ? `
{
  begin(true)
  const press=code=>window.handlers.keydown({code,preventDefault(){}})
  const metro=places.find(o=>o.name==='Metro')
  enter(metro)
  move(hero,0,-6)
  assert.equal(action(),'Drive train • '+nearest(platforms,metro).line.name)
  press('KeyV')
  assert(panel.open && panel.className==='transit' && inside===metro)
  panel.close()
  press('KeyE')
  assert(!inside && !scan && !panel.open && host.rail===nearest(platforms,metro).line)
  press('KeyR')
  assert(host===hero && dist(host,metro)<.01)
  keys.clear()
  const at=platforms[0]
  place(hero,at.x,at.z)
  heat=15
  press('KeyE')
  assert(host===hero && !panel.open && !at.line.driver)
  heat=0
  job={type:'Delivery'}
  press('KeyV')
  assert(!panel.open && !railTrip)
  job=null
  energy=10
  assert.equal(linkLevel(data),1)
  for(const stop of platforms){
    place(hero,stop.x,stop.z)
    const trainX=service(stop.line,time).x
    assert(action().includes(stop.line.name))
    press('KeyE')
    assert(!panel.open && !scan && host.rail===stop.line && host.x===trainX)
    assert.equal(energy,10)
    press('KeyR')
    assert(host===hero && !stop.line.driver && dist(hero,stop)<.01)
  }
  energy=100
  keys.clear()
  railGuide()
  panel.actions[0].onclick()
  assert(platforms.includes(pin))
  const before=data.cash
  pin=null
  const railView=new T.OrthographicCamera(-12,12,10,-10,.1,100)
  for(const line of railLines){
    const under={x:service(line,time).x,z:line.z}
    railView.position.set(under.x,35,under.z+.01)
    railView.lookAt(under.x,0,under.z)
    railView.updateMatrixWorld()
    cityMotion(time,under)
    const originalBody=line.body.material
    fadeCover(under,0,1,railView)
    renderCover(()=>{
      assert.equal(line.train.parent,foreground)
      assert(line.body.material.opacity<.25)
      assert(foreground.children.some(mesh=>{
        if(!mesh.isMesh || mesh.material.opacity>=.5)return false
        mesh.geometry.computeBoundingBox()
        const {max,min}=mesh.geometry.boundingBox
        return max.x-min.x<=8.01 && min.z<line.z && max.z>line.z && Math.abs(max.y-line.height)<.5
      }), 'the track overhead fades in the same pass')
    })
    assert.equal(line.body.material,originalBody)
    fadeCover({...under,z:under.z-35},0,1,railView)
    renderCover(()=>assert.equal(line.train.parent,scene))
    for(const stop of line.stops){
      assert(clear(stop.x,stop.z,.6) && pathTo(hero,stop).length,stop.name)
      for(const to of line.stops){
        if(to===stop)continue
        const plan=departure(stop,to,time)
        assert(plan.wait>=0 && plan.travel>0)
        assert(Math.abs(service(line,time+plan.wait).x-stop.x)<.001)
        assert(Math.abs(service(line,time+plan.wait+plan.travel).x-to.x)<.001)
      }
    }
    const start=line.stops[0], end=line.stops.at(-1)
    place(hero,start.x,start.z)
    press('KeyV')
    assert(panel.open && panel.actions.length===line.stops.length)
    const plan=departure(start,end,time)
    time+=plan.wait+2
    panel.actions[2].onclick()
    assert(!railTrip)
    time+=departure(start,end,time).wait-1.5
    press('KeyV')
    panel.actions[2].onclick()
    assert(railTrip && railTrip.to===end)
    for(let i=0;i<1000 && railTrip;i++){
      update(.05)
      if(i%20===0)draw(.05)
      if(railTrip && i===60){
        assert.equal(level(hero),line.height)
        assert(Math.abs(line.train.position.x+15-hero.x)<.01)
        assert(hero.g.visible && line.aisle.visible)
        sampleStreet(hero)
        assert(soundScene.motors[2]?.type==='rail' && soundScene.motors[2].side===0)
        window.handlers.keydown({code:'KeyD',preventDefault(){}})
      }
      if(railTrip && i===72){
        keys.clear()
        assert(Math.abs(railTrip.aisle)>.2)
      }
    }
    assert(!railTrip && !level(hero) && dist(hero,end)<.01)
    pin=start
    time+=departure(end,start,time).wait-1.5+line.period
    press('KeyV')
    assert(!panel.open && railTrip.to===start && !pin)
    window.handlers.keydown({code:'Space',preventDefault(){}})
    assert(railTrip)
    for(let i=0;i<1000 && railTrip;i++)update(.05)
    assert(!railTrip && dist(hero,start)<.01 && hero.g.visible)
    time+=departure(start,end,time).wait-1.5+line.period
    press('KeyV')
    panel.actions[2].onclick()
    for(let i=0;i<32;i++)update(.05)
    window.handlers.keydown({code:'KeyE',preventDefault(){}})
    assert(railTrip.to===line.stops[1])
    for(let i=0;i<400 && railTrip;i++)update(.05)
    assert(!railTrip && dist(hero,line.stops[1])<.01)

  }
  assert.equal(data.cash,before)
  // The driving loop below advances car physics only. Wait for the road to reopen first.
  for(let n=0;n<500 && drawbridge.closing;n++)update(.05)
  assert(!drawbridge.closing)
  const { closedRampEdges, rampConnection } = await import('./layout.js')
  for(const z of [30,184]){
    const x=deckX(0,z), edge=closedRampEdges.find(b=>b.route===0 && z>b.from && z<b.to)
    assert(edge)
    for(const side of [-1,1]){
      const outside={x:x+side*(edge.width+2),z}
      const inside={x:x+side*(edge.width-2),z}
      assert(!rampConnection(outside,inside) && !rampConnection(inside,outside))
    }
    assert(rampConnection({x,z:z-1},{x:deckX(0,z+1),z:z+1}))
  }
  const spanX=deckX(0,60)
  assert(rampConnection({x:spanX-9,z:60},{x:spanX+9,z:60}),'High underpasses remain open')
  // Probe the ramp and slab collisions without traffic left by the transit ride.
  // Three's material UUIDs share the seeded RNG with traffic in this harness.
  const trafficBodies=cars.filter(car=>car!==talon && car.rigid.isActive()).map(car=>car.rigid)
  for(const body of trafficBodies)body.setActive(false)
  for(const [route,span] of crossings){
    for(const sign of [-1,1]){
      const walker={}
      for(let i=0;i<=30;i++){
        const previousZ=walker.z
        walker.z=102+(i-15)*sign
        walker.x=deckX(route,walker.z)
        updateDeck(walker,previousZ,.48)
        if(i===15)assert.equal(level(walker),span.height)
      }
      assert.equal(level(walker),0)
      assert.equal(walker.deck,undefined)
      // Drive from the approach, following the bend with actual Planck steering.
      const car=talon
      const startZ=102-sign*16
      const x=deckX(route,startZ)
      car.rigid.setTransform({x,y:startZ},Math.atan2(deckX(route,startZ+sign)-x,-sign))
      car.rigid.setLinearVelocity({x:0,y:0})
      car.rigid.setAngularVelocity(0)
      car.deck=undefined
      place(car,x,startZ)
      let peak=0
      for(let f=0;f<360 && sign*(car.z-102)<16;f++){
        const ahead=car.z+4*sign
        const delta=Math.atan2(deckX(route,ahead)-car.x,car.z-ahead)-car.rigid.getAngle()
        simulate(1/30,car,host,car.speed<7?1:0,clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*2.35,-1,1),false,true)
        peak=Math.max(peak,level(car))
      }
      assert.equal(peak,span.height,span.name)
      assert(!level(car) && (car.z-102)*sign>=16,span.name+' exit')
    }
  }
  // Enter the viaduct from the side with the bumper below the ramp deck.
  const rampZ=30
  const edge=deckX(0,rampZ)+5.72
  talon.deck=undefined
  talon.altitude=0
  talon.rigid.setTransform({x:edge+3.1,y:rampZ},-Math.PI/2)
  talon.rigid.setLinearVelocity({x:-10,y:0})
  talon.rigid.setAngularVelocity(0)
  place(talon,edge+3.1,rampZ)
  for(let f=0;f<18;f++)simulate(1/60,talon,host,1,0,false,true)
  assert(talon.x>edge+1.6,'Slab stops a vehicle approaching from underneath')
  assert.equal(talon.deck,undefined,'A side impact cannot move a car onto the deck')
  for(const body of trafficBodies)body.setActive(true)
  console.log('Eight station entrances, 24 timetables, scheduled rides and bridge approach collisions OK')
}
`
  : process.argv.includes('--fights')
  ? `
{
  begin(true)
  const create=document.createElement
  document.createElement=tag=>{
    const button=create(tag),label={}
    button.querySelector=selector=>selector==='span span'?label:create(tag)
    return button
  }
  crewDeck('Games & races')
  document.createElement=create
  const challenge=panel.actions.find(button=>button.querySelector('span span').textContent?.includes('Wire Dogs'))
  assert(challenge)
  challenge.onclick()
  assert.equal(fights.gang.length,2,'crew deck fight at spawn')
  fights.finish()
  const officer=patrols[0]
  heat=14
  officer.active=true
  place(hero,0,-184)
  place(officer,0,-185.5)
  // Compare the same officer and clear firing lane at low and high heat.
  place(officer,0,-192)
  fights.engage(officer,hero,{time,dt:.02,p:hero,jump:0,ride:null,stars:1})
  const normalAim=fights.fighters.get(officer).attack.duration
  fights.cancel(officer)
  fights.engage(officer,hero,{time,dt:.02,p:hero,jump:0,ride:null,stars:4})
  assert(fights.fighters.get(officer).attack.duration<normalAim)
  assert(fights.fighters.get(officer).aimLine.visible)
  fights.cancel(officer)
  assert(!fights.fighters.get(officer).aimLine.visible)
  place(officer,0,-185.5)
  const stepFight=(n)=>{
    for(let i=0;i<n;i++){
      time+=.025
      stun-=.025
      police(.025,hero)
    }
  }
  stepFight(12)
  const state=fights.fighters.get(officer)
  assert(state.attack.melee && state.cue.visible && state.hand.visible)
  assert.equal(health,100,'no contact damage')
  assert(officer.g.children[4].rotation.x<0)
  place(hero,3,-184)
  stepFight(10)
  assert.equal(health,100,'strike missed')
  stepFight(14)
  place(hero,0,-184)
  state.ready=0
  stepFight(24)
  assert.equal(health,86)
  assert(officer.g.position.z>officer.z,'committed step')
  assert(hero.g.children[0].rotation.x>.1,'hit flinch')
  stepFight(16)
  place(officer,0,-192)
  state.ready=0
  stepFight(33)
  assert.equal(fights.shots.length,1)
  assert.equal(health,86,'projectile travels before impact')
  state.ready=time+2
  jump=2
  stepFight(58)
  assert.equal(health,86)
  assert(!fights.shots.length)
  jump=0
  const crate=props[0], old=[crate.x,crate.z]
  fights.clearShots()
  place(crate,0,-188)
  place(officer,0,-192)
  state.ready=0
  stepFight(60)
  assert(!fights.shots.length && health===86,'crate intercepts shot')
  fights.clearShots()
  place(crate,...old)
  place(officer,0,-192)
  state.ready=0
  stepFight(60)
  assert.equal(health,76,'visible projectile connected')
  place(officer,0,-185.5)
  state.ready=0
  stepFight(6)
  assert(state.attack)
  hero.g.rotation.y=0
  attack(true)
  assert(officer.fall && !state.cue.visible && !state.attack)
  time+=.1
  combat(.1)
  assert(hero.g.children[4].rotation.x>1.3,'player strike extends')
  stepFight(23)
  assert.equal(health,76,'interrupted punch')
  heat=0
  officer.active=false
  const originalCount=bots.length, cash=data.cash
  fights.start(hero,time)
  assert.equal(fights.gang.length,2)
  const pair=[...fights.gang]
  let gangAttacked=false
  for(let i=0;i<80;i++){
    stepFight(1)
    if(pair.some(o=>fights.fighters.get(o).attack || fights.fighters.get(o).recovery))gangAttacked=true
  }
  assert(gangAttacked)
  for(const enemy of pair){
    knock(enemy,1,0)
    assert.equal(enemy.resolve,1)
    for(let i=0;i<30;i++)reactToTraffic(.05,hero)
    assert(!enemy.fall)
    knock(enemy,1,0)
  }
  stepFight(30)
  assert(!fights.gang.length && bots.length===originalCount && data.cash===cash+250)
  assert(!heat && !fights.shots.length)
  fights.start(hero,time)
  const member=fights.gang[0]
  fights.recruit(member)
  fights.finish()
  assert(bots.includes(member) && !member.gang && !fights.fighters.has(member))
  const marksman=robot(0,-192,'Officer'),partner=robot(-3,-192,'Officer')
  const tactical={dt:.025,p:hero,jump:0,ride:null,campaign:true,side:1}
  place(hero,0,-184)
  place(crate,0,-188)
  time+=1
  fights.engage(marksman,hero,{...tactical,time})
  const marksmanState=fights.fighters.get(marksman)
  assert(!marksmanState.attack && marksmanState.flank && marksman.x>.03,'an obstructed gunner moves to a clear angle')
  place(crate,...old)
  place(marksman,0,-192)
  fights.cancel(marksman)
  time+=1
  fights.engage(marksman,hero,{...tactical,time})
  fights.engage(partner,hero,{...tactical,time})
  assert(marksmanState.attack?.duration<normalAim && !fights.fighters.get(partner).attack)
  time+=.21
  place(hero,.9,-184)
  fights.engage(partner,hero,{...tactical,time})
  assert(fights.fighters.get(partner).attack && marksmanState.attack,'squad members stagger their fire without waiting a whole attack cycle')
  fights.cancel(partner)
  place(hero,0,-184)
  time+=1
  fights.engage(partner,hero,{...tactical,time})
  fights.cancel(partner)
  time+=.05
  place(hero,.25,-184)
  fights.engage(partner,hero,{...tactical,time})
  const leadShot=fights.fighters.get(partner).attack
  assert(leadShot.dx*leadShot.distance>hero.x-partner.x+.2,'a moving target is led before the shot commits')
  console.log('Punch windup, dodge, recoil, jumping, cover, interrupts, flanking, staggered fire and target leading OK')
}
`
  : process.argv.includes('--chases')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
ride=talon
key('KeyJ')
assert(!bolts.length && energy===100)
chaseMenu();choose(0)
if(film)sceneStep(true)
assert(!armory.current() && pin.brand.gear.includes('pulse'))
ride=null;enter(pin);move(host,0,-6);action(true);choose(0);choose(0);exit();ride=talon
assert.equal(armory.current().id,'pulse')
const click=()=>window.handlers.pointerdown({button:0,target:renderer.domElement,clientX:10,clientY:100})
draw(.05)
camera.updateMatrixWorld()
click()
assert.equal(bolts.length,1)
assert.equal(bolts[0].car,talon)
assert.equal(bolts[0].x,ride.x)
assert.equal(energy,94)
assert(Number.isFinite(bolts[0].dx) && Math.abs(bolts[0].dx)>.01)
key('KeyJ')
assert.equal(bolts.length,1)
attackAt=0
startRace(races[0])
key('KeyJ');click();attack(false)
assert(!bolts.length && energy===94)
job=null
enterCup(vehicleEvents(false)[0])
attack(false);click();key('KeyJ')
assert(!bolts.length && energy===94)
leaveCup()
ride.flying=true
key('KeyJ')
ride.flying=false
key('KeyX')
assert(!bolts.length)
data.weapons.push('prism','decoy')
key('Digit3');key('KeyJ')
assert(!bolts.length)
key('Digit4');key('KeyJ')
assert.equal(bolts.length,3)
assert.equal(energy,76)
clearBolts()
key('Digit1')
for(let index=0;index<2;index++){
  chaseMenu();choose(index)
  assert(film?.site)
  sceneStep(true)
  assert(job.chase)
  const mission=job, cash=data.cash, completed=data.jobs
  const p=mission.road[12], q=mission.road[15]
  const angle=Math.atan2(p.x-q.x,p.z-q.z)
  const savedRide=ride
  ride=null
  place(host,p.x,p.z)
  action(true)
  assert.equal(job,mission)
  ride=savedRide
  ride.rigid.setTransform({x:p.x,y:p.z},-angle)
  ride.rigid.setLinearVelocity({x:0,y:0})
  ride.rigid.setAngularVelocity(0)
  ride.angle=angle
  place(ride,p.x,p.z)
  keys.clear()
  energy=100
  attackAt=0
  let k=12
  for(let n=0;n<1200 && job===mission;n++){
    while(k<mission.road.length-1 && dist(mission.road[k],ride)<7)k++
    const atExtraction=mission.progress>=mission.road.length-12
    const point=atExtraction?mission.target:mission.road[k]
    const delta=Math.atan2(ride.x-point.x,ride.z-point.z)-ride.angle
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
    keys.clear()
    if(Math.abs(turn)>.035)keys.add(turn>0?'KeyA':'KeyD')
    if(atExtraction&&dist(ride,mission.target)<8)keys.add('Space')
    else if(ride.speed<mission.speed+1)keys.add('KeyW')
    if(!atExtraction&&ride.speed<mission.speed && dist(ride,mission.target)>10)keys.add('ShiftLeft')
    if(mission.progress && !mission.shield && n%8===0 && dist(ride,mission.target)<11 && lineOpen(ride,mission.target,.18)){
      draw(0)
      const point=new T.Vector3(mission.target.x,1.8,mission.target.z).project(camera)
      attack(false,true,new T.Vector2(point.x,point.y))
    }
    update(1/30)
    if(n%15===0)draw(.03)
  }
  console.log(mission.type,mission.layers-mission.remaining,"layers cleared in traffic with",mission.limit.toFixed(2),"s left")
  assert.equal(mission.remaining,0)
  assert(!job && data.jobs===completed+1 && data.cash===cash+payout(mission))
}
chaseMenu();choose(0)
if(film)sceneStep(true)
const beforeTimeout=data.cash
job.limit=.01
update(.05)
assert(!job && panel.open && data.cash===beforeTimeout)
console.log('Car fire, loadout gates, live and closed races, both pursuits and timeout OK')
`
  : process.argv.includes('--shops')
  ? `
{
begin(true)
const choose=i=>panel.actions[i].onclick()
assert.equal(stores.length,27)
assert.equal(new Set(stores.map(s=>s.block)).size,27)
for(const brand of brands)assert.equal(stores.filter(s=>s.brand===brand).length,3)
const startCash=data.cash
armory.open();assert.equal(armory.list().length,0);choose(0)
assert(pin.brand.gear.includes('pulse') && data.cash===startCash && !data.weapons.length)
tree();choose(0)
assert(pin.brand.branches.includes(0) && !data.skills.length)
install('stride')
assert(pin.brand.parts.includes('stride') && !data.parts.length)
directory();choose(2);choose(1)
assert(pin.brand.styles.includes(4))
pin=null
for(const shop of stores){
  const insideWall={x:shop.x-shop.dx*2.7,z:shop.z-shop.dz*2.7}
  assert(!canEnter(shop,insideWall,2.9),'A nearby shop cannot be entered through its facade')
  place(hero,shop.x,shop.z)
  assert(action().includes(shop.name),shop.name+' at '+shop.x+','+shop.z+' '+action())
  action(true)
  assert.equal(inside,shop)
  assert.equal(counter(),null)
  move(hero,0,-6)
  assert.equal(counter(),shop)
  action(true)
  assert(panel.open)
  assert.equal(panel.className,shop.brand.styles?'wardrobe':shop.brand.gear?'armory':'garage')
  panel.close()
  exit()
}
const visit=brand=>{enter(stores.find(s=>s.brand===brands[brand]));move(hero,0,-6);action(true)}
visit(0);assert(armory.list().every(item=>brands[0].gear.includes(item.id)))
assert(!data.weapons.length && !armory.list().includes(arsenal[5]))
armory.open();choose(0)
const stale=panel.actions[0]
panel.close();exit();stale.onclick()
assert.equal(data.cash,startCash)
visit(3);choose(0)
assert(!has('Reserve') && !panel.innerHTML.includes('Reserve'))
tree();choose(0);panel.close()
assert(has('Spring'))
action(true);choose(1);choose(0)
assert(!talon.tuned && data.cash===startCash);data.cash+=pool.cost(talon);choose(0);assert(ownsTalon());choose(0)
assert(talon.tuned && data.cash===startCash-600)
exit()
const base=hero.g.children[0].geometry
visit(6);choose(0)
assert(panel.innerHTML.includes('fitting'))
choose(0)
assert.equal(data.look,1)
assert.notEqual(hero.g.children[0].geometry,base)
assert.equal(data.cash,startCash-780)
assert.equal(loadProgress().look,1)
assert.deepEqual(loadProgress().wardrobe,[0,1])
exit()
visit(8);choose(3)
assert.equal(data.look,0)
assert.equal(hero.g.children[0].geometry,base)
assert.equal(data.cash,startCash-780)
action(true);choose(4)
assert.equal(data.look,1)
assert.equal(data.cash,startCash-780)
exit()
visit(0)
const beforeTrade=data.cash
choose(0);choose(0)
assert(data.weapons.includes('pulse') && data.cash===beforeTrade-350)
armory.open('sell');choose(0)
const confirmSale=panel.actions[0]
confirmSale.onclick();confirmSale.onclick()
assert(!data.weapons.includes('pulse') && !data.equipped && !Object.hasOwn(data.inventory,'pulse'))
assert.equal(loadProgress().cash,beforeTrade-175)
data.jobs=1
armory.open();choose(0);choose(0)
assert(data.weapons.includes('pulse') && data.cash===beforeTrade-175)
armory.open('sell')
assert(panel.innerHTML.includes('No purchased weapons to sell'))
exit()
for(let i=0;i<looks.length;i++){dressVale(hero,i);stride(hero,3,.04)}
setLanguage('pl')
assert.equal(tr('Loadout'),'Ekwipunek')
assert.equal(tr('Shop directory'),'Katalog sklepów')
console.log('27 store entrances, nine inventories, locked remote purchases, skill training, parts, wardrobe and saves OK')
}
`
  : process.argv.includes('--gear')
  ? `
begin(true)
{
const choose=i=>panel.actions[i].onclick()
for(const [shop,id] of [['Market','tea'],['Clinic','patch']]){
  enter(places.find(s=>s.name===shop))
  move(hero,0,-6)
  assert.equal(inside,counter())
  services()
  const item=supply(id)
  const cash=data.cash
  panel.actions.find(b=>b.textContent?.includes(item.name)).onclick()
  choose(0)
  assert.equal(data.cash,cash-item.price)
  assert.equal(loadProgress().inventory[id],5)
  assert(armory.pack.move(id,'right'))
  exit()
  energy=20;health=20
  inventory.open()
  panel.actions.find(b=>b.textContent.includes(item.name)).onclick()
  panel.actions.find(b=>b.textContent==='Use item').onclick()
  assert.equal(id==='tea'?energy:health,id==='tea'?70:50)
  assert(!Object.hasOwn(loadProgress().inventory,id))
}
const fresh=arsenal.slice(6)
assert.equal(fresh.length,13)
data.cash=30000
for(const item of fresh){
  const shop=stores.find(o=>o.brand.gear?.includes(item.id))
  assert(shop)
  enter(shop);move(host,0,-6);action(true)
  choose(armory.list().indexOf(item))
  const before=data.cash
  choose(0)
  assert.equal(data.cash,before-item.price)
  assert.equal(armory.current(),item)
  exit()
  place(hero,0,-184);hero.g.rotation.y=0
  energy=100;attackAt=0;aim=null
  if(item.id==='blackout'){
    const site=life.sites[0]
    place(hero,site.x,site.z+5)
    attack(false)
    assert.equal(outageAt(hero),site)
    assert.equal(energy,62)
    attackAt=0;attack(false)
    assert.equal(energy,62)
  }else{
    const [a,b]=patrols
    for(const o of [a,b])Object.assign(o,{active:true,dazed:0,fall:0,inDoor:false})
    place(a,0,item.lob?-197:-187)
    place(b,0,-190)
    attack(false)
    assert.equal(energy,100-item.cost)
    assert.equal(bolts.length,item.melee?0:item.id==='carbine'?3:item.id==='flarecaster'?5:1)
    if(item.id==='carbine')assert.equal(bolts.filter(b=>b.g.visible).length,1)
    if(item.lob){
      combat(.25)
      assert(bolts[0].y>2)
      combat(.6)
      assert.equal(waveTime,time)
      assert(!bolts.length)
      if(item.id==='frost') assert.equal(a.dazed,time+5)
      else assert(a.fall)
    }else{
      combat(.11)
      if(item.melee)assert(a.fall)
      if(item.id==='baton')assert.equal(a.dazed,time+6)
      if(item.id==='laser')assert(a.fall && b.fall)
      if(item.id==='sniper')assert.equal(a.hitZ,-8*1.65)
    }
    clearBolts()
  }
}
assert.equal(loadProgress().weapons.length,fresh.length)
assert(Object.values(data.inventory).includes('locker'))
data.inventory={blade:0,baton:1,pistol:2,laser:3,nova:5,carbine:'left',sniper:'right',frost:'locker',blackout:'locker'}
data.activeHand='right';data.equipped='sniper'
contract('Delivery')
assert(!job)
enter(stores.find(o=>o.brand.gear));move(hero,0,-6)
assert(!armory.pack.move('nova','locker'))
exit()
contract('Delivery')
assert.equal(job.cargo.slot,5)
assert.equal(armory.pack.move('sniper',4),'Choose adjacent free cells in one row')
assert.equal(armory.pack.move('blade',5),'Reserved for delivery')
assert(armory.pack.select(null))
assert(!('parcel' in loadProgress().inventory))
inventory.open()
assert(panel.innerHTML.includes(job.parcel.name))
panel.close()
finishJob()
assert.equal(armory.pack.freeCell(),5)
contract('Missing singer')
assert.equal(job.cargo.name,'Stage mic')
job=null
assert.equal(armory.pack.freeCell(),5)
console.log('Thirteen field gear purchases, attacks, outage, pack constraints, handoff and quest cancellation OK')
}
`
  : process.argv.includes('--inventory')
  ? `
import {restoreInventory,occupant} from './packing.js'
begin(true)
{
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=text=>panel.actions.find(b=>b.textContent===text).onclick()
data.weapons=['pulse','prism']
data.equipped='pulse'
restoreInventory(data)
assert.equal(data.inventory.pulse,'right')
key('KeyI')
assert.equal(panel.className,'inventory')
choose('Cell 1 / Prism')
choose('Left hand / Empty')
assert.equal(data.inventory.prism,'left')
assert.equal(data.equipped,'prism')
choose('Left hand / Prism')
choose('Right hand / Pulse')
assert.equal(data.inventory.prism,'right')
assert.equal(data.inventory.pulse,'left')
choose('Right hand / Prism')
choose('Left hand / Pulse')
key('Digit7')
assert.equal(data.equipped,'pulse')
choose('Left hand / Prism')
choose('Cell 3 / Empty')
assert(panel.innerHTML.includes('adjacent'))
assert.equal(data.inventory.prism,'left')
choose('Cell 4 / Empty')
assert.equal(data.inventory.prism,3)
panel.actions[0].ondragstart({dataTransfer:{setData(){}}})
panel.actions[2].ondrop({preventDefault(){}})
assert.equal(data.inventory.pulse,'left')
assert.equal(loadProgress().activeHand,'left')
health=20;data.cell=true
choose('Repair cell')
assert.equal(health,75)
assert(!data.cell)
key('Digit7')
assert.equal(data.activeHand,'right')
key('Digit7')
assert.equal(armory.current().id,'pulse')
data.weapons=arsenal.slice(0,6).map(g=>g.id)
data.inventory={pulse:0,decoy:0,prism:5,repulsor:'left',siphon:'left'}
data.equipped=null
restoreInventory(data)
const locker=data.weapons.find(id=>data.inventory[id]==='locker')
assert(locker)
assert.equal(Object.keys(data.inventory).length,6)
assert.equal(occupant(data.inventory,0),'pulse')
assert(!armory.equip(arsenal.find(g=>g.id===locker)))
assert.equal(data.inventory[locker],'locker')
enter(stores.find(o=>o.brand.gear));move(host,0,-6)
key('KeyI')
choose('Locker / '+arsenal.find(g=>g.id===locker).name)
choose('Right hand / Empty')
assert.equal(data.equipped,locker)
choose('Right hand / '+armory.current().name)
choose('Store')
assert.equal(data.inventory[locker],'locker')
panel.close()
exit()
data.inventory={pulse:0,stasis:1,decoy:2,prism:3,repulsor:'right',siphon:'left'}
data.equipped='repulsor';data.activeHand='right'
const before=JSON.stringify(data.inventory)
assert(!armory.equip(null))
assert.equal(JSON.stringify(data.inventory),before)
assert.equal(data.equipped,'repulsor')
save()
const copy=loadProgress()
restoreInventory(copy)
assert.deepEqual(copy.inventory,data.inventory)
setLanguage('pl')
key('KeyI')
assert(panel.innerHTML.includes('Plecak'))
assert(panel.actions[0].innerHTML.includes('Prawa ręka'))
data.cell=true
key('KeyH')
assert.equal(health,100)
assert(!panel.open && !data.cell)
console.log('Inventory hand slots, drag, failed moves, locker, repair, migration and save round trip OK')
}
`
  : process.argv.includes('--armory')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
place(hero,0,-184)
assert(!armory.current() && !data.weapons.length && !armory.ready())
assert(armory.label().includes('Unarmed'))
const initial=data.cash
for(let n=1;n<=6;n++){
 key('Digit'+n);key('KeyJ')
 assert(!armory.current() && !bolts.length && energy===100 && attackAt===0)
}
window.handlers.pointerdown({button:0,target:renderer.domElement,clientX:100,clientY:100})
assert.equal(bolts.length,0)
aim=null
enter(stores.find(o=>o.brand.gear?.includes('siphon')));move(host,0,-6)
action(true)
assert.equal(panel.className,'armory')
key('Digit6')
assert(panel.innerHTML.includes('Not enough credits'))
choose(0)
assert.equal(panel.className,'armory')
assert.equal(data.cash,initial)
panel.close();exit()
enter(stores.find(o=>o.brand.gear?.includes('pulse')));move(host,0,-6);action(true)
choose(0)
assert(panel.innerHTML.includes('Complete a job'))
assert(!armory.current())
choose(0)
assert.equal(data.cash,initial-350)
assert.deepEqual(loadProgress().weapons,['pulse'])
assert.equal(loadProgress().equipped,'pulse')
exit();place(hero,0,-184)
key('Digit4')
assert.equal(armory.current().id,'pulse')
key('KeyJ')
assert.equal(bolts.length,1);assert.equal(energy,94)
key('KeyI');key('Digit0')
assert(!panel.open && !loadProgress().equipped)
key('Digit1');key('Digit0');assert(!loadProgress().equipped)
key('Digit1')
key('KeyI');panel.actions.find(b=>b.textContent==='My gear').onclick();choose(0);choose(0)
assert.equal(data.cash,initial-350)
assert.equal(data.weapons.length,1)
data.cash=0
Object.assign(data,{found:[0,1,2],trials:1,cups:[0],crew:['shadow','salvaged'],rescues:3})
for(let slot=2;slot<=6;slot++){
 assert(armory.ready())
 armory.open();assert(!armory.list().includes(arsenal[slot-1]));panel.close();stockist('gear',arsenal[slot-1].id)
 assert(pin.brand.gear.includes(arsenal[slot-1].id) && !data.weapons.includes(arsenal[slot-1].id))
 enter(pin);move(host,0,-6);action(true);key('Digit'+slot)
 assert(panel.innerHTML.includes('Reward ready'))
 choose(0)
 exit();place(hero,0,-184)
 assert.equal(armory.current().id,arsenal[slot-1].id)
 assert.equal(data.cash,0)
}
assert(!armory.ready())
assert.equal(loadProgress().weapons.length,6)
key('Digit4')
energy=17;attackAt=0;attack(false)
assert.equal(bolts.length,1);assert.equal(energy,17)
energy=100;attack(false)
assert.equal(bolts.length,4)
assert.equal(new Set(bolts.slice(1).map(o=>o.dx)).size,3)
assert.equal(energy,82)
const cargo=props[0]
place(cargo,2,-184)
cargo.rigid.setLinearVelocity({x:0,y:0})
key('Digit5');attackAt=0;attack(false)
assert(cargo.rigid.getLinearVelocity().x>0)
assert.equal(energy,56)
key('Digit6');attackAt=0
health=55;heat=0;attack(false)
assert.equal(energy,56);assert.equal(health,55)
const cop=patrols[0]
place(cop,0,-188)
cop.active=true;cop.fall=0;cop.dazed=0;heat=15
attack(false)
assert.equal(health,80);assert.equal(energy,24);assert(cop.dazed>time)
localStorage.setItem(storage,JSON.stringify({jobs:1,equipped:'pulse'}))
const legacy=loadProgress()
assert(!legacy.equipped && !legacy.weapons.length)
enter(stores.find(o=>o.brand.gear?.includes('pulse')));move(host,0,-6)
const shop=createArmory(legacy,{menu,tip,save:()=>{},counter,track:stockist})
assert(shop.ready())
shop.open();choose(0);choose(0)
assert.equal(legacy.cash,initial);assert.equal(shop.current().id,'pulse')
setLanguage('pl')
assert(arsenal.every(item=>tr(item.effect)!==item.effect && tr(item.goal)!==item.goal))
console.log('Armory • unarmed start, input gates, purchases, all rewards, legacy saves, new abilities and Polish text OK')
`
  : process.argv.includes('--occlusion')
  ? `
import {blocks as towers} from './world.js'
begin(true)
const tower=towers[1]
const mesh=tower.g.children.find(o=>o.isMesh)
const original=mesh.material
const other=towers[0].g.children.find(o=>o.isMesh)
const cameraAt=(b,p)=>{
 const s=Math.sin(b.turn), c=Math.cos(b.turn)
 camera.position.set(p.x+24*s,49,p.z+24*c)
 camera.lookAt(p.x,0,p.z)
 camera.updateMatrixWorld()
}
const behind={x:tower.x,z:tower.z-13}
const front={x:tower.x,z:tower.z+10.7}
const step=(p,dt=1/60,y=0)=>{
 cameraAt(tower,p)
 cull(p,0,dt,y)
 assert(tower.g.visible)
 assert.equal(original.opacity,1)
 return mesh.material.opacity
}
assert.equal(step(front),1)
const first=step(behind)
assert(first>.7 && first<1)
assert.equal(tower.g.parent,foreground)
assert.notEqual(mesh.material,original)
assert.equal(other.material,original)
const second=step(behind)
assert(second<first && second>.22)
assert.equal(step(behind,0),second)
const low=step(behind,1)
assert(low>.12 && low<.35)
assert.equal(mesh.material.blending,T.NoBlending)
// A newly broken window can add an extra child while the facade is fading.
const extra=mesh.clone()
extra.material=original
mesh.add(extra)
step(behind)
assert.equal(extra.material.opacity,low)
const calls=[]
let last
const pass=pixelPass({
 setRenderTarget(t){last=t},
 render(s,c){
   calls.push([s,last,c.projectionMatrix.clone()])
   if(s.children[0].material?.uniforms?.covered)assert.equal(s.children[0].material.uniforms.covered.value,true)
 }
})
pass.resize(1280,720,true)
pass.draw(scene,camera,null,null,foreground)
assert.equal(calls.length,4)
assert(calls[2][1]&&!calls[3][1])
assert.equal(calls[0][0],scene)
assert.equal(calls[1][0],foreground)
assert.notEqual(calls[0][1].depthTexture,calls[1][1].depthTexture)
assert(calls[0][2].equals(calls[1][2]))
const up=step(front)
assert(up>low && up<.5)
assert.equal(step(front,1),1)
assert.equal(mesh.material,original)
assert.equal(extra.material,original)
mesh.remove(extra)
assert.equal(tower.g.parent,scene)
assert.equal(step({...behind,type:'Talon',speed:22},1),low)
assert.equal(step(behind,1,100),1)
assert.equal(step({...behind,wall:tower},1),1)
for(const b of towers){
 const d=10*b.sz+2
 const p={x:b.x-d*Math.sin(b.turn),z:b.z-d*Math.cos(b.turn)}
 cameraAt(b,p);cull(p,0,1)
 assert.equal(b.g.parent,foreground)
 assert(b.g.visible)
 cameraAt(b,p);cull({...p,wall:b},0,1)
 assert.equal(b.g.parent,scene)
}
const tallest=towers.reduce((a,b)=>a.height>b.height?a:b)
const box=new T.Box3().setFromObject(tallest.g)
const cap=box.getCenter(new T.Vector3())
cap.y=box.max.y
const worst={z:1}
for(const wide of [false,true]){
 if(wide)keys.add('KeyZ')
 else keys.clear()
 follow(3,hero)
 const dir=camera.getWorldDirection(new T.Vector3())
 for(const offset of [-.9,-.5,0,.5,.9]){
   // Pan the camera until the highest spire lands on the requested viewport row.
   const sample=new T.Vector3(0,offset,0).unproject(camera)
   sample.addScaledVector(dir,(cap.y-sample.y)/dir.y)
   const p={x:focus.x+cap.x-sample.x,z:focus.z+cap.z-sample.z}
   focus.set(p.x,0,p.z)
   follow(0,p)
   const ndc=cap.clone().project(camera)
   assert(Math.abs(ndc.y-offset)<.001 && Math.abs(ndc.x)<.001)
   if(ndc.z<worst.z)Object.assign(worst,ndc)
 }
}
console.log('Highest antenna',cap.y,'nearest projected depth',worst.z)
assert(worst.z>=-1 && worst.z<1,'tower crosses the camera clipping plane')
keys.clear()
// A millimetre either side of a corner must not toggle the entire tower.
const edgeX=tower.x+10*tower.sx
const cornerStep=x=>{
 const p={x,z:tower.z}
 camera.position.set(x+1,49,p.z+24)
 camera.lookAt(x,0,p.z)
 camera.updateMatrixWorld()
 cull(p,0,1)
 return mesh.material.opacity
}
const left=cornerStep(edgeX-.001)
const right=cornerStep(edgeX+.001)
assert(Math.abs(left-right)<.01,'unstable fade at a parallel wall')
// Street traffic and small props remain opaque even when they cover the player.
const view=new T.OrthographicCamera(-12,12,10,-10,.1,100)
const subject={x:hero.x,z:hero.z,g:hero.g}
view.position.set(subject.x,10,subject.z+24)
view.lookAt(subject.x,.9,subject.z)
view.updateMatrixWorld()
for(const o of [talon,props.find(o=>o.role==='Noodle cart'),fixtures[0]]){
  const model=o.g.isMesh?o.g:o.g.children.find(child=>child.isMesh)
  const originalMaterial=model.material
  o.g.visible=true
  for(const [height,offset] of [[0,2],[3,6],[0,-5]]){
    o.g.position.set(subject.x,height,subject.z+offset)
    fadeCover(subject,0,1,view)
    renderCover(()=>{
      assert.equal(o.g.parent,scene,'Street objects stay in the depth-tested world')
      assert.equal(model.material,originalMaterial)
    })
  }
}
const deckZ=60, deckY=deckHeight(deckZ), deckMiddle=deckX(0,deckZ)
const deck=scene.children.find(o=>o.isGroup && o.position.x===deckMiddle && o.position.y===deckY && o.position.z===deckZ)
assert(deck,'test has a real elevated road segment')
const deckSurface=deck.children.find(o=>o.isMesh)
const deckMaterial=deckSurface.material
function deckOpacity(x,z,dt,support){
  const p={x,z,deck:support}
  view.position.set(x,35,z+.01)
  view.lookAt(x,0,z)
  view.updateMatrixWorld()
  showDeck(p,60)
  fadeCover(p,0,dt,view)
  let opacity
  renderCover(()=>{opacity=deckSurface.material.opacity})
  assert.equal(deckSurface.material,deckMaterial)
  return opacity
}
assert.equal(deckOpacity(deckMiddle,deckZ+17,1),1)
const feather=deckOpacity(deckMiddle,deckZ+9,1)
assert(feather>.45 && feather<.9,'the bridge has a spatial fade at both ends of the reveal')
const entry=deckOpacity(deckMiddle,deckZ,1/60)
const beneath=deckOpacity(deckMiddle,deckZ,1)
assert(entry<feather && entry>beneath && beneath<.25,'cover eases in across frames')
const leaving=deckOpacity(deckMiddle,deckZ+17,1/60)
assert(leaving>beneath && leaving<1,'cover eases out across frames')
assert.equal(deckOpacity(deckMiddle,deckZ,1,0),1,'the road supporting the player stays solid')
console.log('Solid street objects, overhead cover, support surfaces and render-only restoration OK')
console.log('Gradual fade, restoration, isolated materials, depth compositing, vehicles and '+towers.length+' rotated wall approaches OK')
`
  : process.argv.includes('--damage')
  ? `
import { fixtures as poles, lights as fronts } from './world.js'
import { damageStep, shatter } from './destruction.js'
begin(true)
ride=talon
for(const c of [...cars,...props])if(c!==ride)c.rigid.setActive(false)
function driveInto(x,z,dx,dz,speed,frames,closed=true,damage=0){
 const start={x:x-dx*3,y:z-dz*3}
 ride.rigid.setTransform(start,Math.atan2(dx,-dz))
 ride.rigid.setAngularVelocity(0)
 ride.rigid.setLinearVelocity({x:dx*speed,y:dz*speed})
 ride.deck=undefined
 ride.damage=damage
 for(let i=0;i<frames;i++)simulate(1/60,ride,host,0,0,false,closed)
}
const pole=poles.find(p=>Math.abs(p.x)<190 && Math.abs(p.z)<75 && !cars.some(c=>dist(c,p)<4) &&
 clear(p.x,p.z-3,2.75) && clear(p.x,p.z+3,2.75))
assert(pole)
driveInto(pole.x,pole.z,0,-1,2,25)
assert(!pole.fall && ride.z-pole.z>2.4)
driveInto(pole.x,pole.z,0,-1,19,16)
assert(pole.fall && pole.fall.dz<-.99 && !pole.glow.visible)
assert(ride.damage>0 && ride.z<pole.z && ride.speed>12)
for(let i=0;i<150;i++)simulate(1/60,ride,host,0,0,false,true)
assert(pole.fall.rest && pole.fall.body && pole.g.rotation.x!==0)
const looseStart=pole.g.position.clone()
driveInto(pole.x,pole.z,0,-1,8,36)
assert(ride.z<pole.z && ride.damage===0)
assert(dist(looseStart,pole.g.position)>.35)
const front=fronts.find(f=>f.block.x===-21.76 && f.dz===1)
const index=front.facade.geometry.index.array
const before=index.slice(), intact=front.facade.children.length
const missing=p=>index.subarray(p.start,p.end).every(i=>!i)
const beforeBump=health
driveInto(front.x+4,front.z,0,-1,4,36)
assert(ride.damage<.06 && health===beforeBump && !ride.overheat,'parking-speed contact leaves the driver and engine intact')
driveInto(front.x+4,front.z,0,-1,23,18)
assert(front.panes.some(missing),'no shattered glass')
assert(ride.damage>.12 && ride.damage<=.35,'one severe crash dents the body without destroying it')
assert(!ride.overheat,'no pending ignition after closed-course collision')
assert(front.facade.children.length>intact)
assert(!front.panes.filter(missing).some(p=>p.u<0))
assert(!clear(front.x+4,front.z-1,.2))
const rotated=fronts.find(f=>Math.abs(f.block.turn)>.02 && f.scale!==1)
assert(rotated)
const px=rotated.x+rotated.dz*rotated.scale*4,pz=rotated.z-rotated.dx*rotated.scale*4
assert(sceneryHit({x:px,z:pz,y:1.35,dx:-rotated.dx,dz:-rotated.dz}))
assert(!shatter(px,pz))
for(let i=0;i<3800;i++)damageStep(1/60,{x:410,z:410},ride.rigid.getWorld())
assert(!pole.fall && pole.glow.visible && pole.arm.visible)
assert.deepEqual(index,before)
assert.equal(front.facade.children.length,intact)
driveInto(front.x+4,front.z,0,-1,30,18,false,.8)
assert(ride.overheat && ride.damage>=.88,'a severe hit can still ignite a battered engine')
emergencies.tick(time,.05,ride,ride,false,false,false)
assert(ride.burning && ride.fireCall?.fuse>6 && health>0,'a critical engine fire gives the driver time to get out')
console.log(poles.length+' streetlights and '+fronts.length+' facades • soft contact, breakaway, momentum, bounce, glass, rotated facades, cleanup OK')
`
  : process.argv.includes('--climb')
  ? `
import {exteriors, covers} from './exteriors.js'
{
 begin(true)
 const walk=(o,u,v)=> {
   const a=o.wall?wallAngle(o):o.heading??0
   machines.control(o,1/60,u,v,Math.sin(a),Math.cos(a),false,time)
 }
 for(const s of exteriors){
   assert(Number.isFinite(s.top)&&s.top>s.bottom)
   const theta=s.turn
   const o={wall:s,role:'Weaver',side:0,theta:0,x:s.x+Math.sin(theta)*(s.sz*9.75+.8),
     z:s.z+Math.cos(theta)*(s.sz*9.75+.8),altitude:(s.top+s.bottom)/2,phase:0,yaw:0}
   const start={x:o.x,z:o.z}
   for(let i=0;i<30;i++)walk(o,1,0)
   for(let i=0;i<30;i++)walk(o,-1,0)
   assert(dist(o,start)<.15 && Number.isFinite(wallAngle(o)))
 }
 const tallest=exteriors.reduce((a,b)=>a.top>b.top?a:b)
 const b=tallest.root
 const o={role:'Weaver',x:b.x+Math.sin(b.turn)*(b.sz*9.75+1),z:b.z+Math.cos(b.turn)*(b.sz*9.75+1),altitude:0,phase:0,yaw:0}
 machines.toggle(o)
 assert(o.wall===b)
 for(let i=0;i<960 && o.perch!==tallest;i++)walk(o,0,-1)
 assert(o.perch===tallest && covers(tallest,o.x,o.z),'climb to summit')
 walk(o,0,-1)
 machines.toggle(o)
 assert(o.wall===tallest)
 walk(o,0,1)
 assert(o.altitude<tallest.top)
 host=machines.trio[1]
 for(const r of roofs.slice(0,6)){
   place(host,r.cx+4,r.cz-4)
   host.wall=null
   host.altitude=r.h
   host.perch=roofBelow(host.x,host.z,r.h+.01,r.h-.01)
   host.heading=0
   assert(host.perch && action().includes('Enter'),r.entry.name)
   action(true)
   assert(inside && !host.perch)
   assert(action().includes('roof hatch'))
   action(true)
   assert(host.perch && !inside)
 }
 for(const first of [0,6,8]){
   const a=roofs[first], b=roofs[first+1]
   place(host,a.cx,a.cz)
   host.altitude=a.h
   host.heading=0
   host.perch=roofBelow(host.x,host.z,a.h+.01,a.h-.01)
   for(let i=0;i<Math.round((b.cx-a.cx)*10);i++){
     walk(host,1,0)
     assert(host.perch,'lost bridge '+first+' at '+host.x)
   }
   assert(dist(host,{x:b.cx,z:b.cz})<.2)
 }
 console.log('Summit, descent and '+exteriors.length+' wall sections OK')
}
`
  : process.argv.includes('--shells')
  ? `
begin(true)
import {blocks as testBlocks} from './world.js'
assert(testBlocks.length>0)
for(const b of testBlocks)for(const dir of [-1,1]){
 const depth=9.75*b.sz+.8
 const o={wall:b,side:0,role:'Weaver',altitude:7,x:b.x+Math.sin(b.turn)*depth,z:b.z+Math.cos(b.turn)*depth,phase:0,yaw:0}
 let turns=0
 for(let j=0;j<1100 && turns<4;j++){
   const last=o.side, angle=wallAngle(o), before={x:o.x,z:o.z}
   machines.control(o,.02,dir,0,0,1,false,0)
   if(last!==o.side)turns++
   assert(Math.cos(wallAngle(o)-angle)>.98,'abrupt wall turn')
   assert(dist(o,before)>.118 && dist(o,before)<.121,'wall travel at '+b.x+','+b.z)
 }
 assert.equal(turns,4)
 assert(repairs.guide(o))
}
data.rep=10
transfer(machines.trio[1])
data.steady=true
keys.add('KeyD')
for(let i=0;i<170;i++){update(.02);follow(.02,host)}
keys.clear()
assert.equal(host.side,1)
assert(Math.cos(yaw-wallAngle(host))>.98)
for(let i=0;i<500&&!repairs.action(host,false);i++){
 const guide=repairs.guide(host)
 machines.control(host,.02,Number(guide.includes('D →'))-Number(guide.includes('← A')),
 Number(guide.includes('S ↓'))-Number(guide.includes('W ↑')),0,1,true,time)
}
assert(action(false).includes('Repair wall panel'))
const money=data.cash
action(true)
const solution=1+((testBlocks.indexOf(host.wall)*73+84)%511)
for(let i=0;i<9;i++)if(solution&(1<<i))panel.children[i].onclick()
assert.equal(data.cash,money+180)
assert.equal(loadProgress().repairs.length,1)
assert(!repairs.action(host,true))
for(let i=0;i<100 && host.wall;i++)machines.control(host,.02,0,1,0,1,true,time)
assert(!host.wall && !host.air && !host.altitude)
skill()
assert(host.wall)
skill()
assert(host.air)
for(let i=0;i<40;i++)machines.control(host,.02,0,0,0,1,false,time)
assert(!host.air && !host.wall)
for(const unit of [...machines.trio,props.find(o=>o.role==='Parcel trike')]){
 host=unit
 place(host,addresses[0].x,addresses[0].z)
 assert.equal(action(true),'Collect parcel • ₡400')
 assert(!panel.open)
 assert.equal(job.type,'Delivery')
 place(host,job.target.x,job.target.z)
 action(true)
 assert(!job)
}
host=courier
assert.equal(payout({type:'Delivery',reward:400}),500)
const drum=props.find(o=>o.round)
host=hero
const sub=life.sites[0]
place(host,sub.x,sub.z)
drum.rigid.setTransform({x:sub.x+1.5,y:sub.z},0)
place(drum,sub.x+1.5,sub.z)
life.breakGrid(sub,'storm')
energy=0
assert(action(true).includes('Free'))
assert(!life.faults.has(sub))
transfer(sentry)
host.reportUsed=true
const outage=life.sites[1]
life.breakGrid(outage,'storm')
place(host,outage.x,outage.z)
skill()
assert.equal(pin.call,outage)
host=bots.find(o=>o.role==='Engineer')
place(host,outage.x,outage.z)
life.action(host,true)
assert(!life.faults.has(outage))
update(.01)
assert(!pin)
console.log('Full circuits in both directions on '+testBlocks.length+' buildings, camera, repairs, descent, machine deliveries and grid restart OK')
`
  : process.argv.includes('--junction')
  ? `
{
begin(true)
// Deliberately keep the player in the merge for the whole run. Track
// individual cars so recycling distant traffic cannot count as passing.
place(hero,27,83)
const fleet=cars.filter(c=>c.step)
const attempting=new Map(), through=new Set()
// Give two separate drivers time to reach the blocked merge from their live routes.
let localSamples=0, waitingSamples=0
for(let frame=0;frame<5400;frame++){
  simulate(1/60,null,hero,0,0,false)
  if(frame>=900 && frame%60===0){
    const nearby=fleet.filter(c=>dist(c,hero)<50)
    localSamples+=nearby.length
    waitingSamples+=nearby.filter(c=>c.wait>2).length
  }
  for(const car of fleet){
    if(through.has(car))continue
    const attempt=attempting.get(car)
    if(car.pass?.blocker===hero && !attempt)
      attempting.set(car,{...car.pass,x:car.x,z:car.z})
    if(!attempt)continue
    if(dist(car,attempt)>2 || car.damage){
      attempting.delete(car)
      continue
    }
    attempt.x=car.x
    attempt.z=car.z
    const ahead=(car.x-hero.x)*attempt.dx+(car.z-hero.z)*attempt.dz
    if(!car.pass && ahead>9)through.add(car)
  }
}
const queue=waitingSamples/localSamples
console.log('Blocked merge',through.size,'passed safely,',Math.round(queue*100)+'% waiting across the observation')
assert(through.size>=2 && queue<.5)
}
`
  : process.argv.includes('--detours')
  ? `
import {footTraffic} from './footTraffic.js'
import {startPass,guardPass} from './passing.js'
begin(true)
const steering=footTraffic()
const walker={x:-3,z:-184,g:true}, detourGoal={x:5,z:-184}
const boxes=[-2.6,-1.3,0,1.3,2.6].map(z=>({x:0,z:-184+z,rigid:{isActive:()=>true,getLinearVelocity:()=>({x:0,y:0})}}))
let side=0,gap=Infinity
for(let n=0;n<240 && dist(walker,detourGoal)>.2;n++){
  steering.observe(n*.05,.05,walker,walker,null,[walker],[],boxes,[])
  const d=dist(detourGoal,walker)
  const v=steering.steer(walker,(detourGoal.x-walker.x)/d,(detourGoal.z-walker.z)/d,2.4,.05)
  walker.x+=v.x*.12
  walker.z+=v.z*.12
  side=Math.max(side,Math.abs(walker.z+184))
  gap=Math.min(gap,...boxes.map(b=>dist(b,walker)))
}
console.log('Crowd obstacle detour',dist(walker,detourGoal),gap,side)
assert(dist(walker,detourGoal)<.25 && side>3.5 && gap>1)
for(let i=0;i<6;i++)simulate(1/60,null,hero,0,0,false)
const bridge=cars.find(c=>c.step && c.deck!==undefined && level(c)>2)
assert(bridge && bridge.road.path.every(q=>q.exits.every(exit=>exit.deck===q.deck)), 'skyway traffic stays on its own level')
const ai=cars.find(c=>c.step&&c.deck===undefined&&c.path?.length>=22 && c.road.offset>=4 && c.path.every(q=>q.lane===c.road&&q.dx*c.fx+q.dz*c.fz>.995))
assert(ai)
const lane=ai.path[0]
const point=(d,s=0)=>({x:lane.x+d*lane.dx+s*lane.dz,z:lane.z+d*lane.dz-s*lane.dx})
const parked=cars.find(c=>!c.step), cargo=props[0]
function put(o,d){
 const p=point(d)
 o.x=p.x;o.z=p.z;o.angle=Math.atan2(-lane.dx,-lane.dz)
 o.rigid.setTransform({x:p.x,y:p.z},-o.angle)
 o.rigid.setLinearVelocity({x:0,y:0})
 o.rigid.setAngularVelocity(0)
}
for(const other of [...cars,...props])if(![ai,parked,cargo].includes(other))other.rigid.setActive(false)
cars.splice(0,cars.length,ai,parked)
props.splice(0,props.length,cargo)
bots.length=0
put(ai,0);put(parked,7);put(cargo,11)
startPass(ai,parked,cars,[],props,[])
assert(ai.pass,'room to go around both obstacles')
const shift=ai.pass.shift
const incoming={...point(19,shift),type:'Apex',angle:parked.angle+Math.PI,
 rigid:{getLinearVelocity:()=>({x:-lane.dx*8,y:-lane.dz*8})}}
ai.pass=null
startPass(ai,parked,[...cars,incoming],[],props,[])
assert(!ai.pass||Math.sign(ai.pass.shift)!==Math.sign(shift),'avoid oncoming lane')
ai.pass=null
const watching=point(-9)
let passed=false,stopped=false,minimum=Infinity
for(let i=0;i<550;i++){
 if(ai.pass && !passed){
   const q=ai.pass.points[ai.pass.index]
   const person={x:q.x+q.dx*2.7,z:q.z+q.dz*2.7}
   guardPass(ai,person)
   stopped=ai.limit===0
   passed=true
 }
 simulate(1/60,null,watching,0,0,false)
 minimum=Math.min(minimum,dist(ai,parked))
}
console.log('Stopped car and loose cargo',passed,stopped,minimum,dist(ai,watching),ai.damage)
assert(passed && stopped && !ai.pass && minimum>2.5 && ai.damage===0)
assert((ai.x-lane.x)*lane.dx+(ai.z-lane.z)*lane.dz>19)
`
  : process.argv.includes('--awareness')
  ? `
import {footTraffic} from './footTraffic.js'
import {startPass,followPass} from './passing.js'
begin(true)
const steering=footTraffic()
const a={x:-4,z:-184,g:true},b={x:4,z:-184,g:true}
function approach(o,goal){
 const d=dist(o,goal)
 if(d<.2)return
 const dir=steering.steer(o,(goal.x-o.x)/d,(goal.z-o.z)/d,2.4,.05)
 o.x+=dir.x*.12
 o.z+=dir.z*.12
}
const east={...b},west={...a}
let gap=10
for(let i=1;i<110;i++){
 steering.observe(i*.05,.05,a,a,null,[a,b],[],[],[])
 approach(a,east);approach(b,west)
 gap=Math.min(gap,dist(a,b))
}
console.log('Head-on walkers, minimum separation',gap.toFixed(2),'m')
assert(gap>.94&&dist(a,east)<.25&&dist(b,west)<.25)
Object.assign(a,west)
const stationary={x:0,z:-184,g:true}
for(let i=1;i<125;i++){
 steering.observe(i*.05,.05,a,a,null,[a,stationary],[],[],[])
 approach(a,east)
 assert(dist(a,stationary)>.9)
}
assert(dist(a,east)<.25)
const boxed={x:0,z:-184,g:true}
const crowd=Array.from({length:8},(_,i)=>({
  x:boxed.x+1.04*Math.cos(i*Math.PI/4),z:boxed.z+1.04*Math.sin(i*Math.PI/4),g:true,
}))
for(let i=1;i<=35;i++){
  steering.observe(9+i*.05,.05,boxed,boxed,null,[boxed,...crowd],[],[],[])
  approach(boxed,east)
}
assert.equal(boxed.x,0,'a boxed-in resident waits without stepping into the crowd')
assert.equal(boxed.z,-184)
for(let i=1;i<=55;i++){
  steering.observe(11+i*.05,.05,boxed,boxed,null,[boxed,...crowd.slice(2,7)],[],[],[])
  approach(boxed,east)
}
assert(dist(boxed,east)<.25,'the resident recovers after a gap opens')
// A bystander reports an injury and another resident changes plans during an outage.
streamCrowd(hero,host)
const residents=bots.filter(o=>o.ambient&&o.g&&o.role==='Resident')
const bystander=residents.find(o=>globalThis.streetTest.margin(o.x,o.z)>0&&clear(o.x+.5,o.z))
assert(bystander)
const patient=residents.find(o=>o!==bystander)
place(patient,bystander.x+.5,bystander.z)
life.injury(patient,false)
assert(bots.some(o=>o.watching===patient))
assert(patient.aid.dispatch<1)
const shopper=residents.find(o=>o!==patient&&!o.watching)
const darkShop=life.sites[0]
life.breakGrid(darkShop,'storm')
place(shopper,darkShop.x+1,darkShop.z)
assert(life.assign(shopper,darkShop))
life.walk(shopper,.05,host)
assert(!shopper.route)
// Find an actual unobstructed road, then test yielding, rejecting an
// occupied passing lane and rejoining the original route without a reset.
for(let i=0;i<6;i++)simulate(1/60,null,hero,0,0,false)
let car,person
for(const c of cars){
 if(!c.step||c.axis==='loop'||c.path.length<20)continue
 const q=c.path[0]
 person={x:c.x+4*q.dx,z:c.z+4*q.dz,g:true,step:0}
 startPass(c,person,[],[],[],[])
 if(c.pass){car=c;break}
}
assert(car)
const plan=car.pass
car.pass=null
car.wait=16
startPass(car,person,[],[],[],[])
followPass(car)
assert(car.pass&&car.limit>0)
car.pass=null
const left={x:person.x+plan.dz*3,z:person.z-plan.dx*3}
const right={x:person.x-plan.dz*3,z:person.z+plan.dx*3}
startPass(car,person,[],[left,right],[],[])
assert(!car.pass)
for(const other of [...cars,...props])if(other!==car)other.rigid.setActive(false)
cars.splice(0,cars.length,car)
props.length=0
bots.splice(0,bots.length,person)
car.rigid.setLinearVelocity({x:0,y:0})
car.rigid.setAngularVelocity(0)
const observer={x:car.x-10*plan.dx,z:car.z-10*plan.dz}
let passed=false,minimum=Infinity
for(let i=0;i<475;i++){
 simulate(1/60,null,observer,0,0,false)
 if(i===65)assert.equal(car.limit,0)
 if(car.pass)passed=true
 minimum=Math.min(minimum,dist(car,person))
}
console.log('Passing stationary pedestrian, minimum center distance', minimum.toFixed(2),'m')
assert(passed&&!car.pass&&minimum>2&&dist(car,person)>6)
assert((car.x-person.x)*plan.dx+(car.z-person.z)*plan.dz>6)
console.log('Crowd separation, player detour, blocked bypass refusal, yielding and lane recovery OK')
`
  : process.argv.includes('--drivers')
  ? `
begin(true)
let honks=0,cries=0
music.horn=()=>honks++
music.cry=()=>cries++
for(let i=0;i<5;i++)update(.05)
const candidate=cars.find(c=>c.step && c.axis!=='loop' && c.type!=='Patrol' &&
 c.limit>4 && c.path.slice(0,14).every(q=>q.deck===undefined && q.dx*c.fx+q.dz*c.fz>.98) &&
 cars.every(v=>v===c || dist(c,v)>12) && clear(c.x-c.fz*2,c.z+c.fx*2,.7))
assert(candidate)
const lane={x:candidate.x+candidate.fx*3.8,z:candidate.z+candidate.fz*3.8,
 dx:candidate.fx,dz:candidate.fz}
place(hero,lane.x,lane.z)
candidate.rigid.setLinearVelocity({x:0,y:0})
for(let i=0;i<165&&!candidate.visit;i++){
 time+=.05
 motorists.tick(.05,time,hero,hero,null)
}
for(let i=0;i<60&&candidate.visit?.state!=='asking';i++)update(.05)
assert(candidate.visit && candidate.obstructed>=6)
assert(honks>=1)
assert.equal(candidate.visit?.state,'asking')
const impatient=candidate.visit.person
assert(bots.includes(impatient))
motorists.talk(impatient,menu)
assert(panel.innerHTML.includes('clear the lane'))
panel.children[0].onclick()
assert(candidate.visit.apology)
place(hero,lane.x+5*lane.dz,lane.z-5*lane.dx)
for(let i=0;i<150 && candidate.visit;i++)update(.05)
assert(!candidate.visit && !bots.includes(impatient))
// The departing traffic can knock down the player. Begin the separate
// bystander reaction scenario on the pavement after normal recovery.
place(hero,-1,11)
for(let i=0;i<100 && hero.fall;i++)update(.05)
assert(!hero.fall)
draw(.05)
const passer=bots.find(o=>o.g && o.ambient && !o.fall && !o.aid && !o.motorist)
place(passer,hero.x+.5,hero.z+1)
passer.fear=0
time+=3
data.weapons.push('pulse');armory.equip(arsenal[0])
attackAt=0;energy=100;attack(false)
assert(cries && cries<=2)
const before=cries
alarm(hero,18)
assert.equal(cries,before)
assert(passer.fear>time)
place(hero,-1,11)
const ai=cars.filter(c=>c.step)
const observed=new Map()
const completed=s=>(s.includes('shopping')||s.includes('working')) &&
 ['pulling','exiting','walking','returning','entering','waiting','merging','moving'].every(state=>s.includes(state))
for(let i=0;i<1800;i++){
 update(.05)
 for(const c of ai){
  if(!c.visit && !observed.has(c))continue
  if(!observed.has(c))observed.set(c,[])
  const sequence=observed.get(c)
  const state=c.visit?.state||'moving'
  if(sequence.at(-1)!==state){
    sequence.push(state)
    if(state==='shopping'||state==='working')assert(dist(c.visit.person,c.visit.shop)<1.9)
  }
 }
 if([...observed.values()].some(completed))break
}
assert([...observed.values()].some(completed))
// Allow the next shopper the same traffic window as the first visit.
for(let i=0;i<1800 && !ai.some(c=>c.visit?.state==='walking');i++)update(.05)
const parked=ai.find(c=>c.visit?.state==='walking')
assert(parked)
const owner=parked.visit.person
place(hero,owner.x+.5,owner.z)
alarm(hero,10)
assert(owner.fear>time)
update(.05)
assert(!owner.route)
place(hero,parked.x,parked.z)
drive()
assert.equal(ride,parked)
assert(!parked.visit && !owner.motorist && bots.includes(owner))
assert(!parked.step)
// A stopped car across a direct footpath needs a detour around its ends.
const pedestrian={...impatient,g:hero.g.clone(),x:-4,z:-184,pause:0,aid:null,motorist:false,detourAt:0}
// Only the parked car belongs in this isolated path test.
cars.splice(0,cars.length,parked)
Object.assign(parked,{x:0,z:-184,angle:0})
parked.rigid.setLinearVelocity({x:0,y:0})
const footGoal={x:4,z:-184}
assert(life.assign(pedestrian,footGoal))
let detour=false
for(let n=0;n<200 && dist(pedestrian,footGoal)>1.3;n++){
 life.walk(pedestrian,.05,hero)
 detour ||= Math.abs(pedestrian.z+184)>2.8
 assert(Math.abs(pedestrian.x)>1.15 || Math.abs(pedestrian.z+184)>2.4)
}
assert(detour && dist(pedestrian,footGoal)<1.3)
console.log('Horns, driver dialogue, parking, full shopping round trip, panic and interrupted return OK')
`
  : process.argv.includes('--events')
  ? `
begin(true)
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
const point=life.sites[0]
const roam=()=>place(hero,point.x,point.z)
roam()
let elapsed=0
function advanceTime(n){
 for(let i=0;i<n;i++){
   elapsed++
   encounters.tick(1,elapsed,hero,freeRoaming())
 }
}
job={type:'Delivery'}
advanceTime(240)
assert(!encounters.current() && !life.faults.size)
job=null
advanceTime(89)
assert(!encounters.current() && !life.faults.size)
const seen=new Set()
const wallet=data.cash, rep=data.rep
let last=0
for(let round=0;round<6;round++){
 for(let i=0;i<220 && !encounters.current() && !life.faults.size;i++)advanceTime(1)
 if(last)assert(elapsed-last>=120)
 last=elapsed
 if(round===2){
   assert(life.faults.has(point))
   energy=100;life.action(hero,true)
   assert(!life.faults.size)
   continue
 }
 const e=encounters.current()
 assert(e,'Missing encounter '+round)
 assert(!life.faults.size)
 draw(.02)
 assert(encounters.status(hero).includes(e.name))
 assert(clear(e.x,e.z,.5))
 if(round===5){
   pin=e
   heat=15;advanceTime(100)
   assert.equal(encounters.current(),e)
   heat=0;advanceTime(66)
   assert(!encounters.current() && !pin)
   break
 }
 assert(!seen.has(e.kind))
 seen.add(e.kind)
 advanceTime(7)
 assert(!encounters.status(hero))
 cityMap(true);panel.actions[1].onclick()
 assert.equal(pin,e)
 place(hero,e.x,e.z)
 assert.equal(action(),e.prompt)
 action(true)
 if(e.kind==='Lost parcel'){
   assert(!panel.open && e.carry && e.remaining===90)
   place(hero,e.x,e.z)
   assert.equal(action(),'Hand over parcel')
   action(true)
 }else if(e.kind==='Busker'){
   assert(panel.cabinet);for(const n of [1,3,2,3])panel.cabinet.key('Digit'+n);panel.cabinet.key('Enter')
 }else if(e.kind==='Night kitchen'){
   health=30;choose(0);assert.equal(health,70)
 }else{
   energy=5;choose(0);assert.equal(energy,5)
   energy=80;action(true);choose(0);assert.equal(energy,60)
 }
 assert(!encounters.current() && !pin)
 roam()
}
assert.equal(seen.size,4)
assert.equal(data.cash,wallet+180+90+100+220)
assert.equal(data.rep,rep+4)
for(let i=0;i<500&&!encounters.current()&&!life.faults.size;i++)advanceTime(1)
const armoredCase=encounters.current()
assert(armoredCase?.kind==='Armored transfer')
place(hero,armoredCase.x,armoredCase.z)
energy=100
action(true)
choose(0)
assert(armoredCase.carry && pin===armoredCase && energy===76 && heat>0)
const chipPay=data.cash
place(hero,armoredCase.x,armoredCase.z)
action(true)
assert(encounters.current()===armoredCase)
heat=0
action(true)
assert(!encounters.current() && data.cash===chipPay+425)
const droneTest=streets(data,{earn,tip,tone})
const car={speed:20,x:0,z:0,angle:0}
for(let t=0;t<70;t++)droneTest.tick(.1,t/10,car,null,true)
assert(!droneTest.status())
for(let t=70;t<105;t++)droneTest.tick(.1,t/10,car,null)
assert(droneTest.status().includes('accept'))
for(let t=105;t<950;t++)droneTest.tick(.1,t/10,car,null)
assert(!droneTest.status())
for(let t=950;t<1140 && !droneTest.status();t++)droneTest.tick(.1,t/10,car,null)
assert(droneTest.status().includes('accept'))
console.log('Encounter spacing, optional interactions, rewards, pause, expiration and map pins OK')
`
  : process.argv.includes('--tumble')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const release=code=>window.handlers.keyup({code})
const cart=props.find(o=>o.role==='Noodle cart'),drum=props.find(o=>o.round),crate=props.find(o=>o.role==='Crate')
for(const o of [...cars,...props])o.rigid.setActive(false)
function put(o,x,z){
 place(o,x,z)
 o.rigid.setTransform({x,y:z},0)
 o.rigid.setActive(true)
 o.rigid.setLinearVelocity({x:0,y:0})
 o.rigid.setAngularVelocity(0)
}
const tick=(person=hero,brake=false,car=null)=>simulate(1/60,car,person,0,0,brake)
place(hero,-2,-184)
put(cart,0,-184)
const mass=cart.rigid.getMass()
key('KeyU');key('Space')
release('Space');release('KeyU')
assert(!jump && cart.tumble.vy>0)
const s=cart.tumble
let high=0,landed=false,bounce=false
for(let i=0;i<420;i++){
 tick()
 high=Math.max(high,s.lift)
 assert(Math.abs(mass-cart.rigid.getMass())<1e-4)
 assert(s.rotation.toArray().every(Number.isFinite))
 if(high>.3 && s.lift<.01)landed=true
 if(landed && s.vy>.35)bounce=true
 const mesh=cart.g.children[0]
 mesh.updateMatrix()
 const bbox=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix)
 assert(Math.abs(bbox.min.y-s.lift)<.002,'bottom '+bbox.min.y+' lift '+s.lift)
}
console.log('cart apex',high,'rebounds',bounce,'settled',s.quiet,s.height,cart.x,cart.z)
assert(high>.45 && bounce && s.quiet>.24)
assert(s.height<s.size.y-.1)
const resting=s.rotation.clone()
for(let i=0;i<60;i++)tick()
assert(resting.angleTo(s.rotation)<.001)
for(let i=0;i<100;i++)tick(cart,true)
assert(s.rotation.angleTo(new T.Quaternion())<.001)
assert(Math.abs(s.height-s.size.y)<.001)
cart.rigid.setActive(false)
put(drum,0,-184)
pushCargo(drum,9,0,{x:-1,z:.27},.55)
let rolling=false
for(let i=0;i<510;i++){
 tick()
 if(drum.tumble.rolling && !drum.tumble.lift)rolling=true
}
assert(rolling && drum.tumble.quiet>.24)
assert(Math.abs(drum.angle)>.1)
drum.rigid.setActive(false)
put(crate,0,-184)
put(talon,0,-178)
talon.rigid.setLinearVelocity({x:0,y:-16})
let struck=false,lean=0
for(let i=0;i<90;i++){
 tick(hero,false,talon)
 struck ||= crate.tumble.lift>.08 && crate.tumble.rotation.angleTo(new T.Quaternion())>.2
 lean=Math.max(lean,Math.abs(talon.suspension.pitch))
}
assert(struck && lean>.002)
console.log('Throw, spin, collision hull mass, rebound, rest, self-righting, drum roll, bumper strike and car suspension OK')
`
  : process.argv.includes('--frontier')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const {highways}=await import('./frontier.js')
const relaySave={signals:[]}
const deferred=relayCase(relaySave,fieldStops)
assert(!deferred.known()&&!deferred.unread())
deferred.visit()
assert.equal(deferred.contact(),'beacon')
deferred.track(deferred.next())
assert.equal(deferred.tracked().site,'Last Light')
const unrelated=fieldStops[0]
assert(deferred.record(unrelated))
assert.equal(deferred.tracked().site,'Last Light')
assert(deferred.record(deferred.tracked()))
assert.equal(deferred.count(),2)
assert.equal(relayCase(relaySave,fieldStops).tracked(),deferred.tracked())
assert(!deferred.record(unrelated),'Recordings award progress only once')
for(const [i,path] of highways.entries()){
 const bad=path.filter(p=>!clear(p.x,p.z,1.7))
 assert.equal(bad.length,0,"blocked road "+i+" at "+bad.map(p=>p.x.toFixed(2)+","+p.z.toFixed(2)).join(" / "))
}
const startCash=data.cash
for(const site of destinations){
 assert(clear(site.x,site.z,1.75),site.name)
 assert(pathTo(hero,site).length,site.name)
 assert(pathTo(hero,site,true).length,site.name+' car')
}
cityMap()
panel.close()
frontierGuide()
panel.actions[0].onclick()
panel.actions[0].onclick()
assert.equal(pin,destinations[0])
for(const site of destinations){
 place(host,site.x,site.z)
 draw(.05)
 assert(action().includes(site.name),site.name)
 key('KeyE')
 if(site.kind!=='cave'){
   assert(panel.open)
   panel.actions[0].onclick()
   if(site.kind==='city')assert(roofs.includes(pin))
   continue
 }
 const trip=caves.active
 assert(trip)
 function walk(path){
  for(const p of path){
    for(let i=0;i<20&&dist(trip,p)>.24;i++){
      keys.clear()
      if(Math.abs(p.x-trip.x)>.15)keys.add(p.x>trip.x?'KeyD':'KeyA')
      if(Math.abs(p.z-trip.z)>.15)keys.add(p.z>trip.z?'KeyS':'KeyW')
      caves.frame(.05)
    }
    assert(dist(trip,p)<.3,site.name+' blocked at '+p.x+','+p.z)
  }
 }
 const reverse=trip.exits[1].site===site
 const line=reverse?[...trip.line].reverse():trip.line
 const i=line.findIndex(p=>dist(p,trip.branch[0])===0)
 walk(line.slice(0,i))
 walk(trip.branch)
 key('KeyE')
 assert(data.geodes.includes(site.cave))
 walk([...trip.branch].reverse())
 walk(line.slice(i))
 key('KeyE')
 assert(!caves.active)
 assert(dist(host,trip.exits[Number(!reverse)].site)<.1)
 key('KeyE')
 key('Escape')
 assert(!caves.active)
}
assert.equal(loadProgress().geodes.length,3)
assert.equal(loadProgress().discovered.length,destinations.length)
assert.equal(data.cash,startCash+destinations.length*100+900)
console.log('Outer reaches, roads, rewards and six cave crossings OK')
`
  : process.argv.includes('--objects')
  ? `
begin(true)
const types = new Set(props.filter(o=>o.spec).map(o=>o.role))
assert.equal(types.size,8)
const items = Object.fromEntries([...types].map(role=>[role,props.findLast(o=>o.role===role)]))
const key=code=>window.handlers.keydown({code,preventDefault(){}})
assert(dist(items['Noodle cart'],hero)<12)
for(const [role,o] of Object.entries(items)){
  const group=props.filter(p=>p.role===role)
  assert(group.length>10)
  assert(group.every(p=>p.g.children[0].geometry===o.g.children[0].geometry))
  assert(o.g.children[0].geometry.attributes.position.array.every(v=>Math.abs(v/gridTest.unit-Math.round(v/gridTest.unit))<.001))
  assert(o.rigid.getMass()>0 && !o.round && !canLink(data,o))
}
data.rep=10
const testSpot=(o,x,z)=>{
  place(o,x,z)
  o.rigid.setTransform({x,y:z},0)
  o.rigid.setLinearVelocity({x:0,y:0})
}
place(hero,0,-184)
for(const o of Object.values(items)){
  testSpot(o,1.8,-184)
  energy=100
  hack()
  if(o.role==='Noodle cart'||o.role==='Bloom cart'){
    assert(!scan?.targets.includes(o))
    if(scan)cancelScan()
    if(o.role==='Noodle cart')health=30
    const resident=bots.find(b=>b.ambient && b.g && !b.machine)
    place(resident,3,-184)
    resident.fear=time+5
    useEquipment(o)
    assert(o.readyAt>time)
    if(o.role==='Noodle cart')assert.equal(health,60)
    else assert(resident.fear<=time)
    testSpot(o,60,-184)
    continue
  }
  assert(scan.targets.includes(o))
  selectBot(scan.targets.indexOf(o))
  assert(!$('scanner').innerHTML.includes('undefined'))
  while(scan){scan.progress=scan.center;strikeLock()}
  assert.equal(host,o)
  assert(skillLabel().includes(o.spec.skill))
  draw(.03)
  const cargo=props[0]
  testSpot(cargo,4.6,-184)
  const witnessBot=bots.find(b=>b.ambient && b.g && !b.machine)
  if(o.role==='Bloom cart'){
    place(witnessBot,3,-184)
    witnessBot.fear=time+5
  }
  const car=cars.find(c=>c.step)
  if(o.role==='Road beacon')testSpot(car,-7,-184)
  energy=40
  health=50
  skill()
  assert(o.readyAt>time,o.role)
  if(o.role==='Solar tree')assert.equal(energy,75)
  if(o.role==='Noodle cart')assert.equal(health,80)
  if(o.role==='Bloom cart')assert(witnessBot.fear<=time)
  if(o.role==='Jukebox')assert(lure.until>time)
  if(o.role==='Road beacon')assert(car.dangerUntil>time)
  if(o.role==='Recycler')assert(cargo.rigid.getLinearVelocity().x<0)
  if(o.role==='Jet fan')assert(cargo.rigid.getLinearVelocity().x>0)
  if(o.role==='Parcel trike')assert(o.boost>time)
  const remaining=energy
  skill()
  assert.equal(energy,remaining)
  key('KeyR')
  assert.equal(host,hero)
  testSpot(o,45+types.size*3,-184)
}
const cart=items['Noodle cart']
testSpot(cart,1.6,-184)
cart.readyAt=0
health=40
assert(equipmentAction(hero,true).includes('Noodle cart'))
assert.equal(health,70)
tether.grab(hero)
tether.tick(.05,hero,true)
assert(cart.rigid.getLinearVelocity().x<0)
console.log('Eight street models, voxel spacing, link controls, abilities, cooldowns and tow OK')
`
  : process.argv.includes('--links')
  ? `
begin(true)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const crate=props.find(o=>o.role==='Crate'), drum=props.find(o=>o.role==='Drum')
const beacon=props.find(o=>o.role==='Road beacon')
const turret=devices.find(o=>o.turret), elevator=devices.find(o=>o.roof)
assert([...bots.filter(o=>!o.hero),...devices].every(o=>Number.isFinite(targetLevel(o))))
assert.equal(targetLevel(beacon),3)
assert.equal(targetLevel(turret),4)
assert.equal(targetLevel(elevator),2)
assert.equal(targetLevel(courier),2)
assert.equal(canLink(data,courier),false)
assert.equal(canLink(data,bots.find(o=>o.role==='Scout')),true)
data.rep=2
assert(!canLink(data,beacon))
enter(den);place(hero,600,-1)
tree();panel.children[1].onclick();panel.children[1].onclick();panel.close();exit()
assert(has('Fast reboot') && canLink(data,beacon) && !canLink(data,turret))
assert.equal(linkLevel(loadProgress()),3)
draw(.02);assert($('unlock').textContent.includes('Road beacon'))
setLanguage('pl');tree();assert(panel.innerHTML.includes('Poziom łącza 3'));panel.close();setLanguage('en')
assert(!canLink(data,sentry))
data.rep=4
assert(canLink(data,sentry))
assert(!canLink(data,patrols[1]))
data.rep=8
assert(canLink(data,patrols[1]))
const link=item=>{
  energy=100
  hack()
  assert(scan?.targets.includes(item),item.role)
  selectBot(scan.targets.indexOf(item))
  assert(!$('scanner').innerHTML.includes('undefined'))
  while(scan){scan.progress=scan.center;strikeLock()}
  assert.equal(host,item)
  draw(.03)
}
place(hero,0,-184)
for(const [i,item] of [crate,drum,beacon].entries()){
 item.rigid.setTransform({x:2+i*2,y:-184},0)
 item.rigid.setLinearVelocity({x:0,y:0})
 place(item,2+i*2,-184)
}
for(const item of [crate,drum]){
 assert(!canLink(data,item))
 transfer(item);assert.equal(host,hero)
}
energy=100;hack()
assert(!scan.targets.includes(crate)&&!scan.targets.includes(drum))
cancelScan()
link(beacon)
const pos={x:beacon.x,z:beacon.z}
key('KeyD')
for(let i=0;i<15;i++)update(1/30)
assert(dist(pos,beacon)<.1)
assert(!action().includes('parcel'))
keys.clear()
key('KeyR')
place(hero,turret.x,turret.z+1)
link(turret)
const angle=turret.g.rotation.y
key('KeyD');update(.1);keys.clear()
assert.notEqual(angle,turret.g.rotation.y)
key('KeyJ');assert.equal(bolts.length,1)
combat(.08)
assert(!life.faults.has(turret.site))
life.breakGrid(turret.site,'storm')
clearBolts();attackAt=0;key('KeyJ');assert(!bolts.length)
key('KeyR');keys.clear()
place(hero,elevator.x,elevator.z)
link(elevator)
assert(host.passenger)
key('KeyW');update(.1);keys.clear()
assert(elevator.altitude>0&&hero.altitude===elevator.altitude)
const stopped=elevator.altitude
update(.1);assert.equal(elevator.altitude,stopped)
key('KeyG')
for(let i=0;i<100;i++)update(.05)
assert.equal(elevator.altitude,elevator.roof.h)
key('KeyR');keys.clear()
assert(hero.upper===elevator.roof&&host===hero)
link(elevator)
key('KeyS');update(.12);keys.clear()
key('KeyR')
assert(vertical.busy())
for(let i=0;i<20;i++)update(.05)
assert(!vertical.busy()&&hero.upper===elevator.roof)
action(true)
for(let i=0;i<120;i++)update(.05)
assert(!hero.upper&&!level(hero))
place(hero,elevator.x,elevator.z+2.6)
link(elevator)
assert(!host.passenger)
key('KeyG');update(.1)
assert(elevator.altitude>0&&!level(hero))
key('Space')
const heldHeight=elevator.altitude
update(.1)
assert.equal(elevator.altitude,heldHeight)
key('KeyR');keys.clear()
assert.equal(host,hero)
const roof=roofWorkers[0].roof
const [scout,engineer]=roofWorkers.filter(worker=>worker.roof===roof).map(worker=>worker.actor)
const streetBot=robot(scout.x,scout.z,'Scout')
place(hero,roof.cx-2,roof.cz)
hero.upper=roof
hero.altitude=hero.g.position.y=roof.h
energy=100
key('KeyQ')
assert(scan?.targets.includes(scout)&&scan.targets.includes(engineer),'rooftop scanner finds both workers')
assert(!scan.targets.includes(streetBot),'the street below is out of link range')
cancelScan()
link(scout)
link(engineer)
key('KeyR')
assert(host===hero && level(hero)===roof.h,'return to the original body on the rooftop')
enter(den)
key('KeyQ')
assert(!scan,'the scanner still respects interior restrictions')
exit()
cityMap(false,'City services')
panel.actions[0].onclick()
panel.actions[2].onclick()
assert.equal(pin.name,'Pulse turret')
assert(devices.some(d=>d.turret&&dist(d,pin)<.01))
console.log('Link tiers, passive cargo exclusion, fixed beacon, blackout turret, elevator controls and release OK')
`
  : process.argv.includes('--vehicle-races')
  ? `
// Quick-play regression runs use a completed discovery shelf.
for(const id of new Set(Object.values(unlocks)))guide.discover(id,false)
frame(previous+16)
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const records = new Set()
for (const air of [false,true]) {
  const vehicles = air ? airService.fleet : [talon,raceTaxi]
  for(let i=0;i<4;i++){
    const car = vehicles[i%2]
    const home = {x:car.x,z:car.z}
    panel.close()
    $('extras').onclick();choose(1)
    choose(0);choose(air?3:2)
    choose(i)
    assert.equal(ride,car)
    assert.equal(job.airborne,air)
    key('KeyT');choose(1)
    const race=job
    assert.equal(level(job.target), level(car))
    assert.equal(car.flying,air)
    let k=0
    for(let n=0;job===race && n<race.seconds*30+150;n++){
      while(k<race.path.length-1 && dist(race.path[k],ride)<8)k++
      const point=race.path[k]
      const delta=Math.atan2(ride.x-point.x,ride.z-point.z)-ride.angle
      const aim=Math.atan2(Math.sin(delta),Math.cos(delta))
      const speed=Math.abs(aim)>.27?9:Math.abs(aim)>.15?13:18
      keys.clear()
      if(ride.speed<speed)keys.add('KeyW')
      if(ride.speed>speed+4)keys.add('Space')
      if(Math.abs(aim)>.032)keys.add(aim>0?'KeyA':'KeyD')
      update(1/30)
      if(n%20===0)draw(.03)
    }
    console.log(race.key, race.index+'/'+race.course.length, clockText(data[race.key]))
    assert.equal(race.index,race.course.length)
    assert(data[race.key] < race.seconds && validDrive(data.drives[race.key],race,data[race.key]))
    records.add(race.key)
    assert(boot && !ride && dist(home,car)<.001)
    choose(1)
    assert(job.replay)
    assert(standings(job,ride).ghosts.every(g=>level(g)===level(ride)))
    key('KeyT');choose(2)
    assert(boot && !cupSession && !job && !ride && dist(home,car)<.001)
  }
}
assert.equal(records.size,8)
assert(!cupComplete(data))
panel.close()
begin(true)
const oldRide = ride = raceTaxi
const oldLocation = {x:ride.x,z:ride.z}
const cashBefore = data.cash
miniGames('Racing')
choose(3)
choose(4)
choose(0)
assert(!job.replay && ride.type==='Swift')
const airStart = job.target
ride.x=airStart.x
ride.z=airStart.z
ride.altitude=0
gates()
assert.equal(job.index,0)
ride.altitude=level(airStart)
gates()
assert.equal(job.index,1)
job.limit=.01
update(.05)
assert(!boot && !job && !cupSession && ride===oldRide)
assert.equal(data.cash,cashBefore)
assert.equal(dist(ride,oldLocation),0)
assert(panel.innerHTML.includes('Time up'))
choose(2)
choose(4)
assert(!data.ghostOff)
console.log('Eight vehicle records, airborne gates, replay toggle, timeout and city restoration OK')
`
  : process.argv.includes('--games')
  ? `
// Quick-play regression runs use a completed discovery shelf.
for(const id of new Set(Object.values(unlocks)))guide.discover(id,false)
const gameWipes=[]
$('game-transition').animate=(frames,options)=>gameWipes.push({frames,options})
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const launch=i=>{
  const groups=[[0,1,2,3],[4,5,9,12],[6,7,8,10,11]]
  const section=groups.findIndex(list=>list.includes(i))
  panel.close();$('extras').onclick();choose(1);choose(section);choose(groups[section].indexOf(i))
}
const originalHost=host, originalRide=ride
launch(0);key('Escape')
assert.equal(panel.className,'minigames')
launch(4);choose(2);choose(0)
assert(match && !boot)
assert.equal(gameWipes.at(-1).frames[1].clipPath,'inset(100% 0 0)')
frame(previous+16)
key('Escape')
assert(boot && !match && panel.className==='minigames')
assert.equal(gameWipes.at(-1).frames[1].clipPath,'inset(0 0 100%)')
launch(4);choose(0);choose(1)
matchFrame(.01)
assert(hockey.label().includes('2v2'))
for(let i=0;i<165;i++)matchFrame(1/60)
Object.assign(hockey.skater,{x:-3.4,z:4.9})
matchFrame(.02)
assert(hockey.label().includes('SMASH'),hockey.label())
key('Escape')
launch(6)
key('KeyA')
panel.tick(91)
assert(panel.cabinet,'The kitchen clock waits for the start signal')
key('Enter')
panel.tick(2.5)
panel.tick(91)
assert(panel.innerHTML.includes('Try again'))
const funds=data.cash
const rng=Math.random
Math.random=()=>0
choose(0)
key('Enter')
panel.tick(2.5)
const tap=code=>{key(code);window.handlers.keyup({code})}
const go=(code,seconds)=>{key(code);panel.tick(seconds);window.handlers.keyup({code})}
let x=236,y=175
function station(i,times=1){
 const tx=66+i%4*116,ty=i<4?158:205
 go(tx>x?'KeyD':'KeyA',Math.abs(tx-x)/151)
 go(ty>y?'KeyS':'KeyW',Math.abs(ty-y)/151)
 x=tx;y=ty
 while(times--)tap('KeyE')
}
for(let j=0;j<5;j++){
 station(3)
 for(let k=0;k<(j<3?1:2);k++){
  station((j+k)%3);station(4,3);station(5)
 }
 panel.tick(4);station(5);station(6)
}
assert.equal(data.cash,funds+150)
launch(7)
tap('Enter')
panel.tick(2.5)
go('KeyA',160/188)
for(let i=0;i<3;i++){tap('Space');if(i<2)go('KeyD',160/188)}
// All later trains use the current route with a zero random draw.
for(let i=0;i<450&&panel.tick;i++)panel.tick(.1)
assert.equal(data.cash,funds+250)
launch(8)
tap('Enter')
panel.tick(5.1)
const card=i=>panel.cabinet.tap(70+i%4*90,40+Math.floor(i/4)*59)
card(0);card(1);panel.tick(.8)
for(let i=0;i<8;i++){card(i);card(i+8);panel.tick(.8)}
assert.equal(data.cash,funds+325)
launch(10)
tap('Enter')
assert(panel.cabinet)
for(const n of [1,1,1,1,1,1,1,1])tap('Digit'+n)
tap('KeyP');panel.tick(3)
tap('Enter')
assert(panel.innerHTML.includes('Complete'))
launch(11)
tap('Space');tap('KeyZ')
for(let stage=2;stage<=4;stage++)for(let j=0;j<stage;j++)panel.cabinet.tap(144+j*56,48)
assert(panel.innerHTML.includes('Complete'))
Math.random=rng
launch(12);choose(0)
key('KeyW')
for(let i=0;i<320 && cupSession;i++){update(1/30);if(i%15===0)draw(.03)}
assert(boot && !job && !data.crew.length && panel.innerHTML.includes('Complete'),panel.innerHTML)
launch(9);choose(0)
key('KeyD');key('ShiftLeft')
for(let i=0;i<220 && sprint;i++){ update(1/30); if(i%20===0)draw(.03) }
assert(boot && !job && !sprint && host===originalHost && panel.innerHTML.includes('Complete'))
launch(9);choose(1)
for(let i=0;i<350&&sprint;i++){
 keys.clear()
 keys.add('ShiftLeft')
 keys.add(job.target.x>host.x?'KeyD':'KeyA')
 update(1/30)
}
assert(!sprint&&panel.innerHTML.includes('Complete'))
launch(12);choose(1)
for(let i=0;i<750&&cupSession;i++){
 const delta=Math.atan2(ride.x-job.target.x,ride.z-job.target.z)-ride.angle
 const aim=Math.atan2(Math.sin(delta),Math.cos(delta))
 keys.clear()
 if(ride.speed<12)keys.add('KeyW')
 if(Math.abs(aim)>.03)keys.add(aim>0?'KeyA':'KeyD')
 update(1/30)
}
assert(!cupSession&&panel.innerHTML.includes('Complete'),'slalom '+job?.phase)
for(let i=0;i<3;i++){
 launch(5);choose(i)
 assert.equal(cupSession.trial,i)
 draw(.03)
 key('KeyW')
 for(let j=0;j<800 && cupSession;j++)update(1/30)
 assert(boot && !job && ride===originalRide)
}
for(let i=0;i<races.length;i++){
 launch(1);choose(i)
 assert.equal(job.key,races[i].key)
 key('KeyW')
 for(let j=0;j<165 && !job.index;j++)update(1/30)
 assert(job.index,job.type)
 draw(.03)
 key('KeyT');choose(1)
 assert.equal(job.index,0)
 key('Escape');choose(2)
 assert(boot && !job && ride===originalRide)
}
// Sideswipes deflect the car and delay the rival without moving replay data.
launch(0);choose(0)
job.index=1;job.target=job.course[1];job.limit=job.seconds-2
{
 const rival=standings(job,ride).ghosts[0]
 const {angle}=rival
 place(ride,rival.x+Math.cos(angle)*1.8,rival.z-Math.sin(angle)*1.8)
 ride.angle=angle
 ride.rigid.setLinearVelocity({x:-6*Math.cos(angle),y:6*Math.sin(angle)})
 const old=job.pace[0]
 assert(raceContact(job,ride,.03)>1)
 assert(job.pace[0]>old && job.sides[0]<0)
 assert(ride.rigid.getLinearVelocity().length()<6)
}
leaveCup()
panel.close()
begin(true)
ride=talon
for(const s of starts){
 place(ride,s.x,s.z)
 assert(action(true).includes('Race'),s.name)
 if(cup.includes(s.event) && !unlocked(data,cup.indexOf(s.event))){panel.close();continue}
 choose(0)
 assert(job.key===s.event.key && !cupSession)
 gates()
 assert(job.index)
 draw(.03)
 racing();choose(1)
}
assert(!job && ride===talon)
racing();choose(races.length);choose(0)
for(const event of cup){
 const race=job
 assert.equal(race.key,event.key)
 assert(!cupSession)
 for(const point of race.course){
  place(ride,point.x,point.z)
  job.limit-=1
  gates()
 }
 assert(!job && ride===talon && panel.open)
 assert(validDrive(data.drives[event.key],race,data[event.key]))
 if(event!==cup.at(-1))choose(0)
}
panel.close()
ride=null
for(const name of ['Ramen','Metro','Arcade']){
 inside=places.find(o=>o.name===name && o!==story[0][0])
 assert(inside)
 services()
 choose(name==='Arcade'?0:panel.children.length-2)
 assert.equal(panel.className,'cabinet')
 panel.close()
}
console.log('Play Mini Games, puzzles, quick play, city race flags and restoration OK')
`
  : process.argv.includes('--cup')
  ? `
// Quick-play regression runs use a completed discovery shelf.
for(const id of new Set(Object.values(unlocks)))guide.discover(id,false)
frame(previous+16)
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
const parkedAt={x:talon.x,z:talon.z}
$('extras').onclick();choose(1)
assert.equal(panel.className,'minigames')
choose(0);choose(0);choose(0)
assert(!unlocked(data,1))
function driveStage(event, delay=0){
 const attempt=job
 assert.equal(job.key,event.key)
 assert.equal(ride,talon)
 const path=job.path
 let i=0,steps=0
 while(job===attempt && steps<event.seconds*30+200){
   while(i<path.length-1 && dist(path[i],ride)<7)i++
   const point=path[i]
   const delta=Math.atan2(ride.x-point.x,ride.z-point.z)-ride.angle
   const aim=Math.atan2(Math.sin(delta),Math.cos(delta))
   const speed=Math.abs(aim)>.27?9:Math.abs(aim)>.15?13:18
   const direction=aim>0?'KeyA':'KeyD'
   keys.clear()
   if (delay && job.index) {
     const replayRace = standings(job, ride)
     assert.equal(replayRace.ghosts.length, 3)
     assert(replayRace.position <= 3)
     keys.add('Space')
     delay--
     update(1/30)
     draw(.03)
     steps++
     continue
   }
   if(ride.speed<speed) keys.add('KeyW')
   if(ride.speed>speed+4) keys.add('Space')
   if(Math.abs(aim)>.032) keys.add(direction)
   if(ride.speed<10 && Math.abs(aim)<.2) keys.add('ShiftLeft')
   update(1/30)
   if(steps%20===0)draw(.03)
   steps++
   if(!ride)break
 }

 assert.equal(attempt.index,attempt.course.length)
 assert(boot && panel.open && !job && !ride)
 assert.equal(dist(talon,parkedAt),0)
 const saved=loadProgress()
 assert(validDrive(saved.drives[event.key],attempt,saved[event.key]))
}
for(const event of races.filter(e=>e.road)){
 const first=cupSession.event
 leaveCup()
 enterCup(event)
 driveStage(event)
 panel.close()
 enterCup(first)
}
for(const event of cup){
 driveStage(event)
 if(event===cup[0]){
   const record=loadProgress().drives.marketBest
   choose(2)
   assert(job.replay)
   driveStage(event,60)
   assert.deepEqual(loadProgress().drives.marketBest,record)
 }
 choose(0)
}
assert(cupComplete(data) && film)
sceneStep(true)
assert(data.intro && !data.pendingIntro)
const best=loadProgress().drives.marketBest
enterCup(cup[0])
assert.deepEqual(job.replay,best)
{
 const attempt=job
 key('KeyT');choose(1)
 assert(job!==attempt && job.replay)
 key('KeyT');choose(2)
 assert(!job && !ride && !boot)
 panel.close()
}
const cashBefore=data.cash
cupMenu();choose(cup.length+1)
assert(loadProgress().ghostOff)
choose(0)
assert(!job.replay)
keys.add('KeyW')
for(let i=0;i<165 && !job.index;i++)update(1/30)
assert(job.index)
job.limit=.01
update(1/30)
assert(!job && panel.open && data.cash===cashBefore)
assert.deepEqual(loadProgress().drives.marketBest,best)
panel.close()
timetable();choose(1)
assert(pin===busStops[1]&&!bus.active())
place(hero,centralStop.x,centralStop.z)
time=12
shuttle(busStops[1]);assert(!bus.active())
time=36
assert(action().includes('Bus boarding'))
action(true);choose(0)
assert(bus.active())
bus.tick(1)
key('Space')
assert(bus.active() && dist(hero,centralStop)<1)
bus.tick(24)
assert(!bus.active() && dist(hero,busStops[1])<1)
time=36-9
action(true);choose(0);assert(bus.active())
bus.tick(24)
assert(!bus.active() && dist(hero,centralStop)<1 && data.cash===cashBefore)
console.log('Midnight Cup, records, prologue, restart, withdrawal and night bus OK')
`
  : process.argv.includes('--line')
  ? `
frame(previous+16);begin();sceneStep(true);draw()
const key=code=>window.handlers.keydown({code,preventDefault(){}})
const choose=i=>{assert(panel.open);panel.children[i].onclick()}
key('KeyP');assert.equal(panel.className,'phone');choose(1);choose(0)
assert.equal(goal(),phone.reader);assert.equal(loadProgress().ledger,'accepted')
assert(clear(phone.reader.x,phone.reader.z))
const [roller,weaver,kite]=machines.trio
const startMoney=data.cash
place(hero,phone.reader.x,phone.reader.z)
action(true);choose(0);assert.equal(goal(),phone.grid)
place(hero,phone.grid.x,phone.grid.z)
action(true);assert.equal(goal(),phone.reader)
action(true);choose(0);assert(outageAt(phone.reader))
place(hero,phone.reader.x,phone.reader.z);action(true)
assert.equal(data.entry,'Blackout');choose(0)
place(hero,goal().x,goal().z);action(true);choose(0)
assert.equal(data.cash,startMoney+450)
assert.equal(loadProgress().ledger,'safe');panel.close()
assert.equal(goal(),start)
for(const [route,result] of [[1,'sold'],[2,'public']]){
 data.followLedger=true;data.ledger='accepted'
 if(outageAt(phone.grid)){energy=100;place(hero,phone.grid.x,phone.grid.z);life.action(hero,true)}
 host=weaver;weaver.wall=precinct.block;weaver.side=0;weaver.altitude=6
 place(host,phone.reader.x,phone.reader.z)
 action(true);assert.equal(data.entry,'Service port');choose(route)
 host=hero;place(host,goal().x,goal().z);action(true);choose(0)
 assert.equal(loadProgress().ledger,result);panel.close()
}
assert.equal(data.jobs,3)
assert(data.cell);rescue();choose(0);assert(!data.cell&&data.echo==='saved');data.echo=null
key('KeyP');choose(2);choose(1);choose(0);assert.equal(job.op,0);job=null
key('KeyP');choose(2);choose(2);choose(0);assert.equal(job.type,'Delivery');job=null
host=weaver
for(let n=0;n<200;n++)machines.control(host,1/60,1,0,0,1,false,time)
assert.equal(host.side,1)
key('Space');assert(!host.wall&&host.air)
for(let i=0;i<6;i++)machines.control(host,1/60,0,0,0,1,false,time)
skill();assert.equal(host.wall,precinct.block);assert(!host.air&&host.altitude>6)
key('Space')
for(let i=0;i<150;i++)machines.control(host,1/60,0,0,0,1,false,time)
assert(!host.air&&!host.wall&&host.altitude===0)
host=hero;place(hero,bend(63)+4.8,63);hero.deck=0;key('Space')
assert.equal(hero.deck,undefined)
for(let i=0;i<140;i++){
 if(i<26)move(hero,.14,0)
 combat(1/60)
}
assert(!jump&&hero.deck===undefined&&hero.x>bend(63)+6)
assert.equal(reportedLink(roller).label,'SERVICE LINK • CLEAR')
place(sentry,1,-181);place(hero,0,-184)
assert(witnessed(hero))
place(sentry,1,-192);data.skills=['Blind spot'];assert(!witnessed(hero))
data.skills=[];data.rep=10;enter(den);place(host,600,-1);tree();choose(3);assert(has('Blind spot'));panel.close();exit();place(hero,0,-184)
heat=15;police(.016,host);assert(!patrols.some(o=>o.active) && !response.active.length)
const priorCash=data.cash
heat=0;host=hero;place(hero,15,28);update(.01)
const firstGrid=life.sites[0]
life.hire(firstGrid,hero)
const hired=bots.find(o=>o.call?.site===firstGrid)
assert(hired)
for(let i=0;i<200&&!outageAt(firstGrid);i++)update(.025)
assert.equal(outageAt(firstGrid)?.source,'bypass')
assert.equal(data.cash,priorCash-160)
assert.equal(heat,0)
console.log('Nightline offers, grid and aerial entry, all ledger outcomes, witness rules, skill unlock, wall corner, kick, catch and skyway jump OK')
`
  : process.argv.includes('--life')
    ? `
frame(previous+16);begin();sceneStep(true)
const hub=life.sites[0]
const locals=bots.filter(o=>o.ambient)
const residents=locals.filter(o=>o.role==='Resident')
assert(residents.length/locals.length>.72 && residents.length/locals.length<.8)
assert.equal(new Set(residents.map(o=>o.model)).size,12)
for(const role of roles){
 const count=locals.filter(o=>o.role===role).length
 assert(count>0 && count<locals.length*.07,role)
}
for(const center of zones){
 const nearby=locals.filter(o=>dist(o,center)<75)
 assert(nearby.filter(o=>o.role==='Resident').length>nearby.length*.6)
}
assert(life.sites.every(site=>locals.some(o=>o.role==='Engineer' && dist(site,o)<34)))
const medics=locals.filter(o=>o.role==='Medic')
const covered=residents.filter(o=>medics.some(m=>dist(o,m)<36))
assert(covered.length>residents.length*.74)
console.log('Residents',residents.length,'of',locals.length,'with',covered.length,'in medic range at spawn')
const {streets:roads,margin}=globalThis.streetTest
assert(new Set(roads.map(s=>s.r)).size>=8)
assert(roads.some(s=>s.loop))
for(const {points,r} of roads)for(const p of points){
 assert(margin(p.x,p.z)<1-r,'Missing pavement at '+p.x+', '+p.z)
 assert(clear(p.x,p.z,1.3),'Blocked street at '+p.x+', '+p.z)
}
assert(places.some(o=>Math.abs(Math.sin(o.block.turn*2))>.8))
assert(life.sites.length>=20)
assert(clear(-245,-135,.5,true)&&!clear(-245,-135,.5))
assert.equal(new Set(places.map(o=>o.block.form)).size,8)
assert(new Set(places.map(o=>o.block.sx)).size>18)
assert(new Set(places.map(o=>o.block.height)).size>=12)
for(const point of [...places,...markets,...villages,...life.sites,...addresses,...sites,...caches,...fieldStops]){
 if(life.sites.includes(point)){
   assert(!clear(point.x,point.z),'solid cabinet')
   assert([0,1,2,3].some(i=>clear(point.x+1.4*Math.cos(i*Math.PI/2),point.z+1.4*Math.sin(i*Math.PI/2))),'grid access')
 }else assert(clear(point.x,point.z),point.name+' on water or in building')
 assert(pathTo(hero,point).length,point.name+' inaccessible')
}
assert(addresses.length>10)
keys.add('KeyZ');follow(1.6,hero);assert(halfHeight>40)
keys.clear();follow(1.6,hero);assert(halfHeight<12)
for(let i=0;i<202;i++)update(.05)
assert(!outageAt(hero))
assert(life.breakGrid(hub,'storm'))
assert(life.status(hero).includes('Local blackout'))
assert(bots.filter(o=>o.destination).length>5)
for(let i=0;i<340&&!hub.worker;i++)update(.05)
assert.equal(hub.worker?.role,'Engineer')
for(let i=0;i<610&&outageAt(hero);i++)update(.05)
assert(!outageAt(hero)&&hub.repair>=7)
const site=life.sites[1]
place(hero,site.x+1,site.z)
const before=data.cash
life.breakGrid(site,'storm');energy=40
life.action(hero,true);life.action(hero,true)
assert.equal(data.cash,before+220);assert.equal(energy,15)
const booth=life.sites[2]
place(hero,booth.x,booth.z)
heat=0;life.action(hero,true);panel.children[0].onclick()
assert(heat===15&&outageAt(hero)===booth)
assert.equal(energy,55)
const engineer=bots.find(o=>o.role==='Engineer'&&!o.ambient)
place(engineer,booth.x,booth.z)
life.action(engineer,true);assert(!outageAt(hero));assert.equal(energy,55)
const fourth=life.sites[3]
place(engineer,fourth.x,fourth.z);heat=0
life.action(engineer,true);panel.children[0].onclick()
assert.equal(heat,0);assert(outageAt(engineer))
const citizen=bots.find(o=>o.ambient&&o.g&&!o.fall&&!o.aid)
place(citizen,hero.x+.6,hero.z)
life.injury(citizen,false)
assert(life.action(hero,false).includes('victim'))
life.action(hero,true);assert(!citizen.aid);assert.equal(data.cash,before+340)
console.log('Coastline, building variation, address routes, blackout response, theft, rescue and skyline OK')
`
    : process.argv.includes('--traffic')
      ? `
frame(previous+16);begin();sceneStep(true)
const ai=cars.filter(c=>c.step)
const everyday=ai.filter(c=>c.civilian)
assert(everyday.length>ai.length*.45,'ordinary cars make up a substantial share of traffic')
assert.deepEqual(new Set(everyday.map(c=>c.type)),new Set(['Sedan','Hatchback','Wagon']))
assert(everyday.every(c=>!c.sensor.visible))
const starterTraffic=everyday.filter(c=>c.deck===undefined && dist(c,den)<42)
assert(starterTraffic.length>=5,'civilian routes serve the starting neighborhood')
let resets=0,flow=0
for(let i=1;i<=1800;i++){
 const before=ai.map(c=>c.x)
 simulate(1/60,null,hero,0,0,false)
 ai.forEach((c,j)=>{if(Math.abs(c.x-before[j])>4)resets++})
 if(i%300===0)flow+=ai.filter(c=>c.rigid.getLinearVelocity().length()>2).length
}
console.log('Average moving per sample',Math.round(flow/6),'offscreen resets',resets,'civilian cars near start',starterTraffic.length)
assert(flow/6>ai.length*.70)
assert(resets<ai.length*.2)
const damaged=ai.filter(c=>c.damage>0).length
const moving=ai.filter(c=>c.rigid.getLinearVelocity().length()>2).length
console.log('Traffic at 30s',ai.length,'cars,',moving,'moving above 2 m/s,',damaged,'damaged')
assert(damaged<ai.length*.08)
assert(moving>ai.length*.6)
assert(ai.some(c=>c.turns>0)&&ai.some(c=>c.axis==="loop"&&c.rigid.getLinearVelocity().length()>4))
// A pedestrian in a straight lane should see brake lights and a complete stop.
const approaching=ai.find(c=>c.axis==='loop' && c.limit>8)
const walker={x:approaching.x+approaching.fx*9,z:approaching.z+approaching.fz*9}
for(let i=0;i<150;i++)simulate(1/60,null,walker,0,0,false)
assert(approaching.rigid.getLinearVelocity().length()<.7 && dist(approaching,walker)>3)
assert(approaching.tailLights.every(light=>light.scale.x>3))
for(let i=0;i<90;i++)simulate(1/60,null,hero,0,0,false)
assert(approaching.rigid.getLinearVelocity().length()>4)
// Drive a mix of alleys, main roads and tidal bridges in isolation.
const a=cars[0]
for(const [i,c] of cars.entries())if(i){c.step=0;c.rigid.setActive(false)}
for(const index of [1,6,12,30,38]){
const points=globalThis.streetTest.streets[index].points
a.rigid.setTransform({x:points[0].x,y:points[0].z},Math.atan2(points[1].x-points[0].x,points[0].z-points[1].z))
a.rigid.setLinearVelocity({x:0,y:0});a.rigid.setAngularVelocity(0);a.damage=0;a.deck=undefined;a.x=points[0].x;a.z=points[0].z
let n=1,t=0
while(n<points.length&&t<points.length*10){
while(n<points.length&&dist(a,points[n])<4)n++
if(n>=points.length)break
const goal=points[n],delta=Math.atan2(goal.x-a.x,a.z-goal.z)-a.rigid.getAngle()
const steer=Math.max(-1,Math.min(1,Math.atan2(Math.sin(delta),Math.cos(delta))*2.35))
simulate(1/30,a,host,a.speed<7?1:0,steer,false);t++
}
assert.equal(n,points.length,'Street '+index+' could not be driven')
assert.equal(a.damage,0)
}
console.log('Five cross-city test drives completed without impact damage')
const bike=ai.find(c=>c.bike)
assert(bike && new Set(ai.map(c=>c.type)).size>=6)
a.rigid.setActive(false)
bike.rigid.setActive(true)
bike.rigid.setTransform({x:0,y:-184},0)
bike.rigid.setLinearVelocity({x:0,y:0})
bike.rigid.setAngularVelocity(0)
bike.deck=undefined
place(bike,0,-184);place(hero,1.7,-184)
drive();assert(ride===bike)
boardFrame(1)
for(let i=0;i<60;i++)simulate(1/60,bike,host,1,.1,false)
assert(bike.speed>4)
draw()
assert(bike.riderModel.visible)
drive();boardFrame(1);assert(!ride)
console.log('Motorcycle mounting, steering, rider and dismount OK')
`
      : `
frame(previous+16);begin();assert(film);sceneFrame(.2);sceneStep(true);assert(data.cell);place(hero,-1,11)
update(.016);draw()



function travel(o){place(host,o.x,o.z);update(.01);draw()}
function choose(){assert(panel.open);panel.children[0].onclick()}
function interact(o){
 travel(o);action(true);assert.equal(inside,o)
 place(host,600,-1);draw();if(o.name==='Metro')window.handlers.keydown({code:'KeyV',preventDefault(){}});else action(true);if(film){sceneFrame(.5);sceneStep(true)}choose();if(film)sceneStep(true)
 if(panel.open&&data.ending)choose()
 if(inside)exit()
}
const savedChapter=data.chapter, savedCash=data.cash
$('language').onclick()
assert.equal(loadProgress().language,'pl')
assert.equal(document.documentElement.lang,'pl')
assert.equal(tr('Station  /  Night Drive'),'Stacja  /  Night Drive')
assert.equal(tr('3 SP'),'3 PU')
assert.equal(tr('STORY  2/5   •   L  JOURNAL'),'FABUŁA  2/5 • L DZIENNIK')
assert(trHTML('<kbd>Space</kbd> Jump').includes('<kbd>Spacja</kbd> Skok'))
journal();assert(panel.innerHTML.includes('Rozdział 1'));panel.close()
racing();assert(panel.innerHTML.includes('Nocne wyścigi'));panel.close()
settings('Language & hints');panel.children[0].onclick();assert(panel.innerHTML.includes('Settings'));panel.close()
assert.equal(loadProgress().language,'en')
assert.equal(data.chapter,savedChapter);assert.equal(data.cash,savedCash)
settings('Audio')
for(const [i,name] of ['music','effects','ambience'].entries()){
  const original=data[name]
  for(let step=1;step<=4;step++){
    panel.actions[2+i].onclick()
    assert.equal(loadProgress()[name],(original+step)%4)
  }
}
panel.close()
console.log('Polish settings, translated journal and races, English restore and save compatibility OK')
const showJournal=()=>window.handlers.keydown({code:'KeyL',preventDefault(){}})
pin=den
showJournal()
assert.equal(panel.className,'journal')
assert(panel.innerHTML.includes('Chapter 1 / 5'))
assert(!panel.innerHTML.includes('Reel 09'))
choose()
assert.equal(goal(),start)
quests();assert.equal(panel.className,'board');choose()
assert.equal(panel.className,'journal');showJournal();assert(!panel.open)
assert(places.every(o=>clear(o.x,o.z)))
assert(story.every(([o])=>clear(o.x,o.z)))
assert(camera.isOrthographicCamera)
host.g.rotation.y=Math.PI/2
follow(1/60,host)
assert.equal(yaw,baseYaw)
for(let i=0;i<120;i++)follow(1/60,host)
assert.equal(yaw,baseYaw)
host.g.rotation.y=0

hack();assert(scan.targets.includes(sentry))
selectBot(scan.targets.indexOf(sentry))
assert.equal(linkLevel(data),1)
assert.equal(targetLevel(sentry),4)
assert.equal(targetLevel(patrols[0]),5)
assert.equal($('scanner').className,'restricted')
const preLockEnergy=energy
strikeLock()
assert(scan && !scan.started && heat===0 && energy===preLockEnergy)
transfer(sentry);assert.equal(host,hero)
cancelScan()
data.rep=8
hack();selectBot(scan.targets.indexOf(sentry))
draw(.25);assert.equal(host,hero);assert(halfHeight>9.6&&halfHeight<17)
function solve(){
 const locks=scan.count
 for(let i=0;i<locks;i++){
 for(let j=0;j<90&&Math.abs(scan.progress-scan.center)>.04;j++)draw(.016)
 strikeLock()
 }
}
solve();assert.equal(host,sentry);assert(disguised);assert.equal(rating(),3)
travel(cars[0]);drive();boardFrame(1);assert.equal(ride?.type,'Patrol');assert.equal(heat,45);drive();boardFrame(1)
badgeUntil=time-.01
police(.01,host)
assert(!disguised);assert(!patrols.some(c=>c.active))
crime(15);assert(!disguised)
host=hero;heat=0;data.rep=0
interact(start);assert.equal(data.chapter,1);assert.equal(linkLevel(data),2)
hack();selectBot(scan.targets.indexOf(courier));solve();assert.equal(host,courier);assert.equal(data.chapter,2)
radio.tick(.01,job);assert(!$('comms').hidden)
showJournal();assert(panel.innerHTML.includes('ROOK'));assert(panel.innerHTML.includes('Stay in the courier shell'));panel.close()
assert.equal(rating(),0,'Consenting courier should not trigger a pursuit');interact(circuit)
assert.equal(data.chapter,3)
travel(precinct);action(true);place(host,600,-1);action(true);assert(panel.innerHTML.includes('sealed'));panel.close();exit()
place(host,-79,78);energy=100;heat=0;update(.02);draw()
function linkUnit(role){
 hack();assert(scan,role)
 assert.equal(scan.targets[scan.index].role,role)
 solve();assert.equal(host.role,role)
}
function steerTo(point,wall=false){
 for(let j=0;j<320;j++){
 const dx=point.x-host.x,dz=wall?level(host)-point.altitude:point.z-host.z
 if(Math.hypot(dx,dz)<.62)break
 const right=wall?dx:dx*cs-dz*sn,down=wall?dz:dx*sn+dz*cs
 const edge=Math.max(Math.abs(right),Math.abs(down))*.42
 keys.clear()
 if(Math.abs(right)>edge)keys.add(right>0?'KeyD':'KeyA')
 if(Math.abs(down)>edge)keys.add(down>0?'KeyS':'KeyW')
 update(1/60);follow(1/60,host)
 if(panel.open)break
 }
 keys.clear();draw()
}
linkUnit('Roller')
for(const pad of network.targets.slice(0,3))steerTo(pad)
assert.equal(data.relay,1);panel.close()
linkUnit('Weaver');assert.equal(host.wall,precinct.block)
steerTo(network.targets[3],true);action(true)
assert.equal(data.relay,2);panel.close()
linkUnit('Kite');steerTo(network.targets[4]);assert(dist(host,network.targets[4])<2)
action(true);assert.equal(data.relay,2)
skill()
for(let i=0;i<32;i++)update(.016)
action(true);assert.equal(data.relay,3);panel.close()
assert.equal(loadProgress().relay,3);assert.equal(goal(),precinct)
window.handlers.keydown({code:'KeyR',preventDefault(){}})
assert.equal(host,hero)
console.log('Roller gates, wall traversal, Kite ascent and archived voice OK')
heat=0;interact(precinct);assert.equal(rating(),outageAt(precinct)?0:2)
interact(studio);assert.equal(data.chapter,5)
assert.equal(data.ending,'Free voices')
journal();assert(panel.innerHTML.includes('Complete　Free voices'));panel.close()
rescue();choose()
assert.equal(data.echo,'saved')
for(let [index,ending] of [[1,'Twin crowns'],[2,'Duet']]){
 data.chapter=4;enter(studio);storyAction();sceneFrame(.2);sceneStep();sceneFrame(.2);sceneStep(true)
 panel.children[index].onclick()
 assert.equal(data.ending,ending)
 sceneStep(true);assert(panel.open);choose()
}

travel(cars[1]);drive();boardFrame(1);assert.equal(ride.type,'Taxi')
action(true);assert.equal(job.type,'Taxi')
ride.speed=0;place(ride,job.target.x,job.target.z);draw();action(true);assert(job.onboard);panel.close()
const farePassenger=job.rider
place(ride,job.target.x,job.target.z);action(true);assert.equal(data.fares,1);assert(dist(farePassenger,ride)<1)
drive();boardFrame(1)
interact(places.find(o=>o.id===2));assert(!inside)
for(let i=0;i<200;i++)update(.03)
draw();cityMap();assert(panel.open)
panel.close()
heat=15;const beforeTrip=host.x;shuttle(fieldStops[0]);assert.equal(beforeTrip,host.x);heat=0
assert.equal(fieldStops.length,4)
assert.equal(caches.length,13)
assert(caches.every(c=>clear(c.x,c.z)))
const beforeScheduledTrips=time
for(let [i,r] of fieldStops.entries()){
 assert(clear(r.x,r.z,1.8),r.name+' landing blocked')
 assert.equal(district(r),r.name)
 place(hero,centralStop.x,centralStop.z);time+=36-busPhase(centralStop)
 shuttle(busStops[i+1]);assert(bus.active());bus.tick(24)
 place(hero,r.x,r.z);draw(.04)

 assert.equal(host.x,r.x)
 assert(action().includes('relay'))
 action(true);choose();if(panel.open)panel.close()
 assert(data.signals.includes(r.name))
}
assert.equal(data.signals.length,4)
place(hero,busStops.at(-1).x,busStops.at(-1).z);time+=36-busPhase(busStops.at(-1))
shuttle(centralStop);assert(bus.active());bus.tick(24);draw(.04)
cityMap(true);panel.close()
time=beforeScheduledTrips
console.log('Outposts, regional travel, all caches and Lost Frequency OK')
const a=cars[0],b=cars[1],crate=props[0]
function reset(o,x,z){
 o.rigid.setTransform({x,y:z},0);o.rigid.setLinearVelocity({x:0,y:0});o.rigid.setAngularVelocity(0);place(o,x,z)
}
reset(a,0,-206);reset(b,.7,-213)
a.rigid.setLinearVelocity({x:0,y:-20})
for(let i=0;i<18;i++)simulate(1/60,a,host,0,0,false)
assert(b.z<-213.2);assert(a.damage>0);assert(Math.abs(b.angle)>.01)
reset(a,0,-206);reset(b,6,-220);reset(crate,0,-211)
a.rigid.setLinearVelocity({x:0,y:-15})
for(let i=0;i<20;i++)simulate(1/60,a,host,0,0,false)
assert(crate.z<-211.5)
host=hero;ride=null;heat=0;energy=100
place(hero,-1,11);place(sentry,-4,12)
hack();selectBot(scan.targets.indexOf(sentry));strikeLock()
assert(!scan);assert.equal(heat,45);assert.equal(host,hero)
heat=0;place(hero,0,-184);place(sentry,0,-186)
sentry.fall=0;host.g.rotation.y=0
attack(true);assert(sentry.fall);assert.equal(heat,30)
data.weapons.push('pulse');armory.equip(arsenal[0])
attackAt=0;attack(false);assert.equal(bolts.length,1)
lift=10.4;combat(.1);assert(jump>0)
for(let i=0;i<80;i++)combat(.016)
assert.equal(jump,0);assert.equal(bolts.length,0)
const walker={x:bend(24),z:24}
for(let z=25;z<=189;z++){
 walker.x=bend(z);walker.z=z;updateDeck(walker,z-1,.48)
 if(z===90)assert.equal(level(walker),8)
}
assert.equal(level(walker),0)
ride=a
window.handlers.keydown({code:'KeyT',preventDefault(){}})
assert(panel.open);choose();assert.equal(job.type,'Canal Run')
const racePoints=job.course
for(let point of racePoints){
 reset(a,point.x,point.z);a.deck=0;gates()
}
assert(!job);assert.equal(data.best,0)
assert(panel.innerHTML.includes('1st'));panel.close()
startRace(races[1])
const north=job.course
assert(north[0].z>north.at(-1).z)
reset(a,north[0].x,north[0].z);gates()
job.limit=6
reset(a,north[1].x,north[1].z)
a.deck=undefined;gates();assert.equal(job.index,1)
a.deck=-120;gates();assert.equal(job.index,2)
assert.equal(standings(job,a).ghosts.filter(g=>g.finished).length,1)
draw(.02);assert(!document.getElementById('race-strip').hidden)
for(const gate of north.slice(2)){reset(a,gate.x,gate.z);gates()}
assert(!job);assert.equal(loadProgress().violetBest,12)
assert(panel.innerHTML.includes('2nd'));panel.close()
startRace(races[1]);reset(a,north[0].x,north[0].z);gates()
job.limit=.01;update(.03);assert(!job);assert(panel.innerHTML.includes('Time up'))
assert.equal(loadProgress().violetBest,12);panel.close()
draw();assert(document.getElementById('race-strip').hidden)
console.log('Ghost standings, race radar, reverse skyway, personal best and timeout OK')
flagCar(a);heat=0;checkSearch(a);assert.equal(heat,15)
a.deck=undefined
search=null;heat=0;job=null
startRace(races[2])
const loop=job.course
assert.deepEqual([loop[0].x,loop[0].z],[loop.at(-1).x,loop.at(-1).z])
assert.equal(new Set(loop.map(district)).size,4)
for(let i=1;i<loop.length;i++){
 const from=loop[i-1],to=loop[i]
 for(let s=0;s<42;s++){
 const x=from.x+(to.x-from.x)*s/42,z=from.z+(to.z-from.z)*s/42
 assert(clear(x,z,1.5),'Rally obstructed at '+x+', '+z)
 }
}
// Follow the waypoint bearings with real tire and steering forces.

const roadTest=job.course
a.rigid.setTransform({x:roadTest[0].x,y:roadTest[0].z},Math.atan2(roadTest[1].x-roadTest[0].x,roadTest[0].z-roadTest[1].z))
a.rigid.setLinearVelocity({x:0,y:0})
a.rigid.setAngularVelocity(0);a.damage=0
let elapsed=0
while(job&&elapsed<170){
 const goal=job.target
 const delta=Math.atan2(goal.x-a.x,a.z-goal.z)-a.rigid.getAngle()
 const steer=Math.max(-1,Math.min(1,Math.atan2(Math.sin(delta),Math.cos(delta))*2.35))
 const accelerate=a.speed<20?1:0
 simulate(1/30,a,host,accelerate,steer,false)
 gates()
 if(job)job.limit-=1/30
 elapsed+=1/30
}
assert(!job&&data.outerBest<165);panel.close()
assert.equal(a.damage,0)
console.log('Planck test lap:',elapsed.toFixed(1),'seconds')
console.log('Outer Loop line and race gates OK')
console.log('Illegal links, expiry, all endings, combat, skyways, race and flagged vehicles OK')
console.log('Orthographic camera, deliberate officer transfer, car impact, spin and props OK')
console.log('Story, hack, pursuit, taxi, metro, map OK')
ride=null;host=hero;heat=0;search=null;hero.deck=undefined;jump=0
travel(den);action(true);assert(film);sceneFrame(.2);sceneStep(true)
assert.equal(panel.className,'journal');panel.actions[1].onclick();assert.equal(inside,den)
place(host,600,-1);action(true);data.cash=8000;panel.actions[1].onclick();choose();assert(ownsTalon());choose();choose();assert(talon.tuned)
garage();panel.children[1].onclick();panel.children[2].onclick();assert.equal(data.paint,2)
exit();place(host,0,10);recall();assert(dist(talon,host)<17)
for(const role of ['Boss',...roles]){
 if(role!=='Boss')transfer(bots.find(o=>o.role===role))
 if(role==='Boss'){patrols[0].active=true;place(patrols[0],host.x+4,host.z)}
 if(role==='Medic')health=12
 if(role==='Engineer'){reset(talon,host.x+1,host.z);talon.damage=.6}
 host.fall=0;if(role==='Officer')heat=45
 energy=100;skillReady=0;skill();assert.equal(energy,75,role)
}
assert.equal(heat,30)
host=hero;disguised=false;heat=0
crewDeck('Side missions');choose();choose();assert.equal(job.op,0)
for(let i=0;i<130&&job;i++){
 const p={x:ops.runner.x+10,z:ops.runner.z}
 ops.tick(.1,job,{p,host,ride:null,inside:null})
}
assert.equal(job,null);assert(panel.innerHTML.includes('June'));panel.close()
job=ops.start();ride=talon;reset(talon,0,-205);toggleFlight()
for(let i=0;i<55;i++)simulate(1/60,talon,host,0,0,false)
assert.equal(talon.altitude,4.2)
heat=60;airPatrol(.02,talon);assert(warden.g.visible);energy=100;for(let i=0;i<1500 && energy===100;i++){time+=.02;airPatrol(.02,talon)};assert.equal(energy,70);heat=0;airPatrol(.02,talon);assert(!warden.g.visible)
reset(talon,60,101);toggleFlight();assert(talon.flying)
talon.rigid.setTransform({x:60,y:101},-Math.PI/2)
for(let i=0;i<900&&job;i++){
 simulate(1/60,talon,host,talon.speed<15?1:0,0,false)
 ops.tick(1/60,job,{p:talon,host,ride,inside:null})
}
assert(!job,'Air pickups failed at '+talon.x+' '+talon.z);panel.close()
ride=null;job=ops.start();place(host,job.target.x,job.target.z);assert(clear(host.x,host.z,.5))
action(true);choose()
let solution=0
const masks=[11,23,38,89,186,308,200,464,416]
while(masks.reduce((bits,m,i)=>solution&(1<<i)?bits^m:bits,341)&&solution<512)solution++
assert(solution<512)
for(let i=0;i<9;i++)if(solution&(1<<i))panel.children[i].onclick()
assert.equal(job.method,'power')
place(host,den.x,den.z);action(true);assert(film);sceneFrame(.5);sceneStep();sceneFrame(.5);sceneStep(true);choose();panel.close();exit()
assert.deepEqual(data.crew,['shadow','salvaged','returned'])
console.log('Crew arc, air course, switchboard, garage and six shell abilities OK')
for(const route of ['alarm','engineer','badge']){
 data.crew.length=2;job=ops.start();heat=0;disguised=false
 host=route==='engineer'?bots.find(o=>o.role==='Engineer'):route==='badge'?sentry:hero
 host.fall=0;host.deck=undefined;disguised=route==='badge';place(host,job.target.x,job.target.z)
 action(true);panel.children[route==='alarm'?1:0].onclick()
 assert.equal(job.method,route)
 if(route==='alarm')assert.equal(heat,60)
}
host=hero;disguised=false;heat=0;place(host,den.x,den.z);action(true);sceneStep(true);panel.children[1].onclick()
assert(data.crew.includes('sold'));panel.close();exit()
controls();panel.close();settings();choose();panel.close();journal();panel.close()
assert(pathTo(hero,start).length>0)
console.log('Alternate vault routes, sold archive, patrol scan, interface and navigation OK')
heat=0;search=null;host=hero;host.deck=undefined;host.fall=0;pin=null;job=null
const walking=bots.filter(o=>o.ambient)
const loaded=()=>walking.filter(o=>o.g)
const home=sites[0]
for(const site of sites)assert(clear(site.x,site.z,.6))
travel(home)
const walkerCount=loaded().length
assert(walkerCount>0&&walkerCount<walking.length/3)
const localRobot=loaded()[0],beforeRig=localRobot.g
for(let cycle=0;cycle<4;cycle++){
 travel(sites[2]);assert.equal(localRobot.g,null);assert(!scene.children.includes(beforeRig))
 travel(home);assert(localRobot.g);assert(loaded().length<walking.length/3)
}
console.log('Crowd streaming at first transmitter',walkerCount,'of',walking.length)
assert(!radioQuest.ready(3))
action(true);panel.cabinet.key('Enter');assert(!data.air[0])
for(let n of [1,3,2,3])panel.cabinet.key('Digit'+n)
panel.cabinet.key('Enter')
assert.equal(data.air[0],'Song');panel.close()
travel(sites[1]);action(true);choose();assert(job.wire)
job.limit=.01;update(.03);assert(!job)
action(true);choose()
keys.add('ShiftLeft');keys.add('KeyD')
for(let i=0;i<420&&job;i++){
 if(host.z<-48.1)keys.add('KeyS');else keys.delete('KeyS')
 update(1/60);follow(1/60,host)
}
keys.clear()
assert.equal(data.air[1],'Beat','Relay run stopped at '+host.x+','+host.z)
panel.close()
travel(sites[2]);energy=10;action(true);choose();assert(!data.air[2])
energy=100;action(true);choose();assert.equal(energy,55);assert.equal(data.air[2],'Saved');panel.close()
assert(radioQuest.ready(3))
travel(sites[3]);action(true);assert(data.air[3]);panel.close()
const prize=data.cash
assert(radioQuest.performing())
for(let i=0;i<165;i++){radioQuest.update(.1,hero,null,null,null,bots,hero);radioQuest.draw(hero,i*.1,null)}
assert(!radioQuest.performing());action(true);assert.equal(data.cash,prize)
data.air.length=2;travel(sites[2]);action(true);panel.children[1].onclick();assert.equal(heat,30);panel.close()
travel(sites[3]);action(true);assert(panel.innerHTML.includes('buyer'));panel.close()
assert.deepEqual(loadProgress().air,['Song','Beat','Sold','Live'])
data.chapter=2;pin=null;save();assert.equal(loadProgress().chapter,2);assert.equal(goal(),courier)
data.chapter=0;host=courier;interact(start);assert.equal(data.chapter,2);assert.equal(goal(),circuit)
localStorage.setItem(storage,'{"chapter":3}');assert.deepEqual(loadProgress().air,[])
localStorage.setItem(storage,'bad');assert.equal(loadProgress().chapter,0)
console.log('Dead Air puzzle, timed sprint, both choices, finale and courier recovery OK')
heat=0;ride=null;host=hero;inside=null;pin=null;job=null;search=null;hero.fall=0
data.rep=0;data.skills=[];assert.equal(points(),1);const wallet=data.cash
enter(den);place(host,600,-1);tree();assert(panel.innerHTML.includes('Requires Spring'));choose();assert(has('Spring'));assert.equal(points(),0);panel.close()
assert.equal(data.cash,wallet);assert.deepEqual(loadProgress().skills,['Spring'])
data.rep=2;tree();choose();panel.close();exit();assert(has('Air step'))
const key=code=>window.handlers.keydown({code,preventDefault(){}})
place(hero,0,-184);jump=lift=0;key('Space')
for(let i=0;i<30;i++)combat(1/60)
assert(jump>3);keys.clear();key('Space');assert(airStep&&lift===10)
for(let i=0;i<110;i++)combat(1/60)
keys.clear();assert.equal(jump,0)
place(hero,0,-184);reset(a,2,-184);a.taken=true;drive()
assert(boarding);boardFrame(.32);assert(Math.abs(hatch.rotation.y)>.6);boardFrame(.4);assert(!boarding)
drive();boardFrame(1);assert(!ride)
streamCrowd(hero,hero,null)
const passer=walking.find(o=>o.g&&!o.inDoor&&!o.aid&&!o.fall&&Math.abs(level(o)-level(hero))<=3)
place(passer,hero.x+1,hero.z+2);passer.fall=0;passer.dazed=0
data.weapons.push('stasis','decoy')
attackAt=0;energy=100;key('Digit1');attack(false);assert(passer.fear>time)
const oldDist=dist(passer,hero);flee(passer,.05);assert(dist(passer,hero)>oldDist)
attackAt=0;key('Digit2');attack(false);assert(passer.dazed>time)
attackAt=0;key('Digit3');attack(false);assert(lure.until>time)
lure.until=0;heat=0;energy=100;bolts.length=0;keys.clear()
for(const site of villages){
 assert(clear(site.x,site.z,.48));travel(site);action(true);choose()
}
assert.equal(data.visits.length,4);assert(talon.battery)
const mockCar={speed:10,angle:0,x:0,z:0,damage:0,rigid:{getAngularVelocity:()=>1.5}}
const trialTest=streets(data,{earn,tip,tone})
const offers=new Set()
for(let n=0;n<3;n++){
 for(let i=0;i<60;i++)trialTest.tick(.1,time,mockCar,null)
 assert(trialTest.status().includes('accept'));offers.add(trialTest.status().split('•')[0]);trialTest.accept(mockCar)
 for(let i=0;i<160&&trialTest.status();i++){
 mockCar.rigid.getAngularVelocity=()=>i%20<10?1.5:-1.5
 trialTest.tick(.1,time,mockCar,null)
 }
 assert.equal(data.trials,n+1)
}
assert.equal(offers.size,3)
const storedCash=data.cash;replay=true;prologue();sceneStep(true);assert.equal(data.cash,storedCash)
place(hero,0,-184);reset(a,0,-188)
assert(!exposedToScan({x:0,z:-193},hero))
reset(a,15,-188);reset(b,16,-194)
const sentinel=patrols[1]
place(sentinel,0,-193);sentinel.active=true;sentinel.dazed=0;sentinel.fall=0;sentinel.nextScan=0
heat=35;disguised=false;time+=10;threat(sentinel,hero);assert(warning.visible)
const untouched=health;time+=1.2;jump=2;threat(sentinel,hero);assert.equal(health,untouched);jump=0
health=0;update(.01);assert(shutdown)
for(let i=0;i<30;i++)frame(previous+50)
key('Enter');assert.equal(heat,0);assert.equal(health,100)
console.log('Opening, skill tree, air step, boarding, crowd, stasis, decoy, settlements and three trials OK')
const [roller,weaver,kite]=machines.trio
data.rep=10
transfer(roller)
contract('Delivery');place(roller,job.target.x,job.target.z)
const funds=data.cash, extra=job.parcel.bonus
assert.equal(payout(job),700)
assert.match(action(true),/Express delivery/);assert(!job);assert.equal(data.cash,funds+700+extra)
transfer(weaver);heat=44;weaver.wall=precinct.block;weaver.altitude=6
action(true);action(true);assert.equal(heat,14)
transfer(kite)
const beforeLetters=data.rep
for(const drop of post.drops){
 assert(clear(drop.x,drop.z,.6,true)&&!clear(drop.x,drop.z,.6))
 place(kite,drop.x,drop.z);kite.altitude=4;action(true);assert(!data.mail.includes(drop.i))
 kite.altitude=8;action(true);panel.close();action(true)
}
assert.equal(loadProgress().mail.length,6);assert.equal(data.rep,beforeLetters+6);assert.equal(data.cash,funds+700+extra+6*220)
let portraits=0
const portrait=inspection({draw(stage,camera,faults,rect){assert.deepEqual(rect,[0,innerHeight-200,184,184]);assert.equal(stage.children.length,2);portraits++}},{getBoundingClientRect:()=>({width:184,height:184,left:0,bottom:200})})
for(const body of [roller,weaver,kite,courier]){portrait.select(body);portrait.render(.016)}
assert.equal(portraits,4)
console.log('Express delivery bonus, heat cooldown, six saved letters and scanner portraits OK')
window.handlers.keydown({code:'KeyR',preventDefault(){}})
heat=0;assert.equal(host,hero)
for(const site of markets){const outage=outageAt(site);if(outage){energy=100;place(hero,outage.x,outage.z);life.action(hero,true);assert(!outageAt(site))}}
const purse=data.cash
assert.equal(markets.length,17)
for(const site of markets)assert(clear(site.x,site.z,.48))
league();choose();assert(markets.includes(pin));pin=null
for(const club of [0,1,2,3,0]){
 const site=markets.find(s=>s.club===club)
 place(hero,site.x,site.z)
 assert(action().includes('Puck League'))
 action(true);choose();assert.equal(match,site)
 const {skater:a,puck:p}=hockey
 const close=club===3
 for(let i=0;i<60*90&&match;i++){
  keys.clear()
  const x=p.x<0?Math.sign(p.x-a.x):Math.sign(-9-a.x)
  if(x)keys.add(x>0?'KeyD':'KeyA')
  if(Math.abs(p.z-a.z)>(close?.15:.45))keys.add(p.z>a.z?'KeyS':'KeyW')
  if(x>0&&p.x-a.x<(close?3:4))keys.add('Space')
  matchFrame(1/60)
 }
 assert(!match);assert(data.cups.includes(club),hockey.label());panel.close()
}
assert.equal(data.cash,purse+1600)
assert.equal(loadProgress().cups.length,4)
action(true);choose();key('Escape');assert(!match&&!panel.open)
transfer(kite);energy=90;kite.boost=0;skill();assert.equal(kite.boost,time+6)
console.log('Puck League navigation, all four clubs, rematch, exit and boost reward OK')
const dropsSeen=new Set()
host=hero;ride=null;heat=0;health=100
for(let i=0;i<8;i++){
 contract('Delivery')
 assert(job.parcel)
 dropsSeen.add(job.parcel.name)
 const original=payout(job),before=data.cash
 job.limit=70;health=90;heat=15;ride=talon;checkParcel()
 health=100;heat=0;ride=null
 checkParcel();assert(job.missed)
 finishJob();assert.equal(data.cash,before+original)
}
assert.equal(dropsSeen.size,4)
const fresh=await import('./variety.js?fresh')
const examples=Array.from({length:10},()=>fresh.nextPassenger()[0])
assert.equal(new Set(examples.slice(0,5)).size,5)
assert.equal(new Set(examples.slice(5)).size,5)
assert.notEqual(examples[4],examples[5])
for(const event of races){
 const sets=Array.from({length:8},()=>prepareRace(event,hero).pace)
 assert(new Set(sets.flat()).size>2)
 assert(sets.every(pair=>pair.every(t=>t>0 && t<event.seconds)))
}
console.log('All delivery conditions, missed bonuses, passenger rotation and race pace variation OK')
`
await import('./main.js')
