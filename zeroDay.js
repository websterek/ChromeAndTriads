import {scene,robot,dist,bots,cars} from './world.js'
import {clear} from './layout.js'
import {language,tr} from './locale.js'
import {icon} from './menus.js'
import {settleWreck} from './reactions.js'
import {ghostDrive,decorate,jadeFilm,setPieces} from './jadeScenes.js'

export const chapters=['Cold Start in the Slag Heaps','The Jade Piston’s Garage','Heavy Metal in the Rust Belt','The Precinct 4 Heist','High Stakes at the Neon Pagoda','Assault on the Crimson Spire','New Kowloon-7 Rebooted']
const regions=['Foundry Docks','Little Shenzhen','Rust Belt','Precinct 4','Pleasure District','Upper Spire']
const chapterLocations=[
  'Berth Twelve • Ion Coast','Wrench-Monkey’s • Little Shenzhen','Jawbreaker Yard • Ember Flats',
  'Evidence vault • Precinct 4','Neon Pagoda • Lucky Eel Vault','The Crimson Spire • Meridian Exchange',
]
const steps=[
  [0,0,'Digger-Bot','Press Q near the yellow dock worker. Press Space when the pointer reaches each cyan band.'],
  [0,0,'Iron Lotus checkpoint','Get past the gate. Take over a guard, defeat both guards, or press R and use the drain. Press E at the gate.'],
  [1,0,'Delivery rig','Press E at the van to hotwire it.'],
  [1,1,'Wrench-Monkey’s','Get to the workshop and press E to speak to Tweak.'],
  [1,1,'Firewall Breaker','Press E at Tweak’s workbench to buy the Firewall Breaker.'],
  [2,2,'Weld-Brute','Take over the gold industrial robot in Torq’s yard with Q. It has three locks.'],
  [2,2,'Big Torq','Stop Torq. Press X up close or use the crane with E.'],
  [2,2,'Crimson right arm','When Torq is down, press E to detach your right arm from his body.'],
  [3,3,'Detective 404','Press Q near Detective 404 at the charging station. His badge gets you inside.'],
  [3,3,'Service passage','Enter Precinct 4 with E. Take over the cleaning robot inside, or bypass security at the vault.'],
  [3,3,'Chief Inspector Vane','Take over Vane for vault access, loop the camera, or clear the security guard.'],
  [3,3,'Evidence vault','Press E at the vault to take your legs. That will trigger an alarm.'],
  [3,3,'Emergency airlift','Take over the Kite police drone with Q, or get 80 m from the vault on foot or by road.'],
  [4,4,'Mr Sterling','Take over Sterling with Q. His invitation gets you in as a VIP.'],
  [4,4,'Neon Pagoda','Press E at the dice table. Win the wager for your torso.'],
  [4,4,'Samurai guard','Take over one guard with Q or defeat both. Press E at the display case to recover your torso.'],
  [5,1,'Orbital cargo booster','Return to the workshop. Press E by the rocket to launch toward Kael’s tower.'],
  [5,5,'Crimson Circuit landing court','Press E to show the guards the auction records, or fight your way through.'],
  [5,5,'Kael-Zero','Press E by the safe to disable the detonator. Then defeat Kael with X.'],
  [5,5,'Trophy safe','Open the safe with E and take back your head.'],
  [6,5,'Crimson Circuit','Free roam • L for turf wars and Ghost Mode']
]
const actors={
  dig:['Digger-Bot','Engineer',0,2],lotus:['Iron Lotus','Officer',0,2],watch:['Dock guard','Officer',0,2],
  brute:['Weld-Brute','Engineer',2,3],torq:['Big Torq','Engineer',2,3],
  detective:['Detective 404','Officer',3,2],janitor:['Janitor','Resident',3,2],vane:['Chief Vane','Officer',3,4],
  sterling:['Mr Sterling','Resident',4,2],samurai:['Samurai','Officer',4,3],twin:['Samurai','Officer',4,3],
  loyal:['Loyalist','Officer',5,3],guard:['Crimson guard','Officer',5,3],kael:['Kael-Zero','Officer',5,4],
  tweak:['Tweak','Engineer',1,2],
}
const presence={
  tweak:[3,4,16],dig:[0,1,2,3],lotus:[0,1,2],watch:[0,1,2,3],
  brute:[5,6,7],torq:[5,6,7],detective:[8,9,10,11,12],
  janitor:[9,10,11,12],vane:[10,11,12],sterling:[13,14,15],
  samurai:[14,15],twin:[14,15],loyal:[17,18,19],guard:[17,18,19],kael:[17,18,19],
}
const targets={0:'dig',5:'brute',8:'detective',9:'janitor',10:'vane',12:'kite',13:'sterling'}
const opposition={1:['lotus','watch'],6:['torq'],15:['samurai','twin'],17:['guard','loyal'],18:['kael']}
const parts=['Crimson right arm','Hydraulic legs','Micro-fusion torso','Tactical head']
const orders=[
  'Tweak needs the dock guards distracted while he copies the auction records. A dock chassis can get you past the checkpoint.',
  'The auction records lead to the buyers. Tweak can decode them at the workshop and fit the tools you need to reach them.',
  'Big Torq bought your right arm. Getting it back gives you a plasma weapon to use in a borrowed chassis.',
  'Vane locked your legs in the evidence vault. Follow the precinct’s chain of access to reach them.',
  'Lady Silicone put your torso on display. Sterling’s invitation is your way onto the casino floor.',
  'Kael has your head and the crew’s backup keys. Recover them before he destroys the evidence.',
  'The core recovery is complete. You can take local contracts or contest syndicate turf from the journal.',
]
const reasons = [
  'Borrow a dock worker’s body to get past Kael’s guards.',
  'Give Tweak time to copy the records that identify the buyers.',
  'The van is a getaway ride to Tweak’s workshop.',
  'Tweak can use the auction records to trace your stolen body.',
  'The Firewall Breaker lets you take Torq’s heavily protected guard.',
  'The Weld-Brute gives you the armor to confront Torq.',
  'Torq is using your right arm as a weapon.',
  'Recover your right arm to use its Plasma-Repeater in other chassis.',
  'Detective 404’s badge gets you into the precinct.',
  'The janitor can get you near Vane. You can also loop security or force the vault guard to stand down.',
  'Vane’s credentials open the evidence vault.',
  'Metro-Security is keeping your legs in this vault.',
  'Get the legs out before Metro-Security closes in.',
  'Sterling is on the guest list for the casino.',
  'Your torso is the prize at Lady Silicone’s table.',
  'Get past the guards and retrieve your reactor and armor.',
  'Kael sealed the exchange. The cargo booster gets you over its security perimeter.',
  'The auction records show the guards who sold out their crew.',
  'Kael can destroy your head unless you disable the detonator.',
  'Your tactical head is the last missing piece.',
]
const goods=['Liquid Gold','Black Ice','Zero-Day Chips','Virgin Silicon']
const goodsIcons=['drain','frost','chip','prism']
const marketNumber=value=>value.toLocaleString(language==='pl'?'pl-PL':'en-US')
const marketBalance=(label,value,symbol)=>'<div class="exchange-balance">'+(symbol?icon(symbol):'')+'<span><small>'+label+
  '</small><strong>'+(typeof value==='number'?marketNumber(value):value)+'</strong></span></div>'
const marketSlot='<div data-action-slot></div>'
function marketRows(content){
  return '<ul class="exchange-list">'+goods.map((name,i)=>'<li class="exchange-row">'+
    '<div class="exchange-name">'+icon(goodsIcons[i])+'<strong>'+name+'</strong></div>'+
    '<div class="exchange-values">'+content(i)+'</div><div class="exchange-actions">'+
    marketSlot.repeat(2)+'</div></li>').join('')+'</ul>'
}
const recaps=[
  [0,'Before the ambush','New Kowloon-7 is a city of machines built around the wreck of an orbital elevator. Vex-9, known as the Jade Piston, made sure Uncle Bao’s deals were honored. Bao led the Crimson Circuit. Tweak, Vex’s mechanic and longtime friend, runs a garage in Little Shenzhen. Kael-Zero was Vex’s second-in-command.'],
  [0,'Betrayed at the docks','Kael-Zero betrayed Vex and sold off his body. Tweak rescued Vex’s surviving core. Vex needs a body to borrow and a way to find the buyers.'],
  [2,'Out of the docks','Vex got past the checkpoint while Tweak copied the auction records. The workshop is the next stop.'],
  [4,'The list of buyers','Torq has the right arm, Vane has the legs, and Lady Silicone has the torso. Kael kept the head. Tweak offers an upgrade so Vex can take over Torq’s heavily protected guard.'],
  [8,'The arm','Vex recovered his right arm. Its plasma rifle can now be used in a borrowed body. Inspector Vane is the next lead.'],
  [12,'The legs','Vane signed the seizure order before the ambush. The vault also lists crew backups as collateral on that order. Taking the legs triggered a district lockdown.'],
  [13,'After the escape','Tweak secured the legs. Vex can reach Lady Silicone’s casino table by taking over Sterling, one of her invited guests.'],
  [16,'A body again','Lady Silicone caught Vex cheating at dice and sent her guards after him. Vex recovered the torso and fitted the arm and legs that Tweak delivered. Kael still has the head.'],
  [17,'The Crimson Spire','Vex crossed the exchange perimeter on a cargo booster. Tweak matched the vault receipt to the auction records. Kael sold the crew’s backup keys along with Vex’s chassis.'],
  [19,'The safe','Vex disabled the charge in the safe with an EMP and defeated Kael. The head is ready to recover.'],
  [20,'Vex-9 returns','Vex recovered his head and made the auction records public. The Crimson Circuit knows who betrayed them. Vex is back in charge.'],
]
const opening=[
  ['VEX-9','New Kowloon-7 grew around the wreck of an orbital elevator. Everyone here is a machine. Metro-Security runs the upper city. Down here, the syndicates collect protection money.','city'],
  ['VEX-9','I’m Vex-9. They call me the Jade Piston. I make sure people honor their deals with Uncle Bao, the head of the Crimson Circuit. My oldest friend, Tweak, is the mechanic who keeps this gold chassis running.','identity'],
  ['TWEAK','You know I’ll always patch you up, Vex. But Kael had his crew clear the docks. Why doesn’t your own lieutenant want witnesses when you pick up the shipment?','warning'],
  ['VEX-9','I should’ve listened. Kael-Zero called it a routine pickup at the Foundry Docks. His guards were already waiting.','ambush'],
  ['KAEL-ZERO • AUCTION','Strip Vex down for auction. Sell the arm, the legs, and the torso. I’m keeping his head.','sale'],
  ['GHOST-DRIVE','Vex-9 online. Last recorded location: Foundry Docks. Body destroyed. Memory intact.','salvage'],
  ['TWEAK • GARAGE COMMS','I pulled your Ghost-Drive off the scrap belt just before it reached the furnace. You’re upstairs at my garage. That little core is all I could save, but your mind is still in it.','loft'],
  ['VEX-9','Then I’ll take over another robot’s body. Help me find out who bought my parts, Tweak. I’m getting my chassis back.','loft'],
  ['TWEAK • GARAGE COMMS','Take the lift down and follow the gold marker to the docks. Get close to the yellow dock worker and press Q to take over its body. Keep the guards busy while I copy the auction records.','loft']
]
export function zeroDay(data,a){
  const {hero,menu,panel,save,tip,fx,placeCore,insert,actionScene}=a
  const d=data.jade??={step:0,log:[],stock:[0,0,0,0],epoch:0,turf:0}
  d.bays??={}
  d.defeated??=[]
  const chapter=()=>steps[d.step][0]
  const current=()=>steps[d.step]
  const sites=a.sites.map((o,i)=>({x:o.x,z:o.z,name:regions[i]}))
  const crew={},occupied=[]
  function spot(site,r,start=0,visibleFrom=site){
    for(let i=0;i<96;i++){
      const angle=start+i*2.4,x=site.x+Math.cos(angle)*(r+i*.055),z=site.z+Math.sin(angle)*(r+i*.055)
      const point={x,z}
      if(clear(x,z,.72)&&a.open(site,point,.18)&&a.open(visibleFrom,point,.1)&&
          !occupied.some(o=>dist(o,point)<2)&&!bots.some(o=>dist(o,point)<1.55)&&!cars.some(o=>dist(o,point)<2.7)){
        occupied.push(point)
        return point
      }
    }
    return site
  }
  for(const [id,[name,role,n,locks]] of Object.entries(actors)){
    const pos=spot(sites[n],id==='dig'?3:5,occupied.length*1.1)
    const o=robot(pos.x,pos.z,role,false,false,role==='Engineer'?2:1)
    Object.assign(o,{jade:id,name,locks,spawn:pos})
    const brute=id==='brute'||id==='torq'
    if(brute)o.g.scale.setScalar(1.25)
    decorate(o,brute||id==='dig'?0xeca831:id==='kael'?0xcacfd2:role==='Officer'?0xb42e38:0x397d75,brute)
    if(d.defeated.includes(id)||(d.step===7&&id==='torq')||(d.step===19&&id==='kael')){
      o.defeated=true
      settleWreck(o)
    }
    crew[id]=o
  }
  crew.kite=a.kite
  const launchPad=spot(sites[1],5.4,1.15)
  const core=ghostDrive()
  const base=hero.g.children.slice()
  hero.g.add(core)
  const film=jadeFilm()
  const scenery=setPieces(scene,sites,crew,launchPad)
  const site=()=>sites[current()[1]]
  const target=()=>crew[targets[d.step]]
  let getaway
  const usableGetaway=()=>getaway && !getaway.burning && getaway.damage<.9
  const boardingGetaway=()=>d.step===3 && usableGetaway() && a.canDrive() && !a.ride() && dist(a.player(),sites[0])<25
  function goal(){
    if(d.step===18&&d.emp)return crew.kael
    if(d.step===20)return d.raid!=null?sites[d.raid]:null
    if((d.step===2&&usableGetaway())||boardingGetaway())return getaway
    if(d.step===3)return crew.tweak
    if(d.step===16)return launchPad
    return target()||site()
  }
  const present=o=>o===a.host() || o===crew.kite || !!presence[o.jade]?.includes(d.step)
  function prepareGetaway(locked){
    getaway=a.rig(sites[0],locked)
    if(getaway)getaway.name=locked?'Delivery van':'Hotwired getaway'
  }
  const exposed=()=>d.step<16&&a.host()===hero
  const unit=()=>a.host().jade
  const heavy=()=>['brute','torq'].includes(unit())
  let heatTime=0,sceneId,plate=false
  let combatants=[]
  let enteredAt=-10, arrived=false, cue=null
  function play(shotName,lines,finish){
    sceneId=shotName
    const n=lines===opening?0:chapter()
    insert(n===6?'EPILOGUE  /  '+chapters[n]:'0'+(n+1)+'  /  '+chapters[n],lines,()=>{
      sceneId=null
      finish?.()
    },index=>sceneLocation(shotName,index))
  }
  function sceneLocation(shot,index){
    if(shot==='auction')return ['Wrench-Monkey’s','Little Shenzhen']
    if(shot==='launch')return index===0 ? ['Launch pad','Wrench-Monkey’s'] :
      index===1 ? ['In flight','Meridian Exchange'] : ['Approaching the Crimson Spire','Meridian Exchange']
    switch(opening[index][2]){
      case 'city': return ['Flashback','New Kowloon-7']
      case 'identity': case 'warning': return ['Flashback','Wrench-Monkey’s']
      case 'ambush': case 'sale': case 'salvage': return ['Flashback','Berth Twelve','Foundry Docks']
      default: return a.inLoft()?['Wrench-Monkey’s Loft','Little Shenzhen']:['Memory replay','Wrench-Monkey’s Loft']
    }
  }
  function live(...lines){
    arrived=true
    a.say(...lines)
  }
  const actionBeats={
    gate:[1.28,'Dock checkpoint',['Berth Twelve','Foundry Docks']],
    magnet:[1.15,'Magnet crane',['Jawbreaker Yard','Ember Flats']],
    lockdown:[1.18,'Precinct lockdown',['Precinct 4','Evidence vault']],
    dice:[1.16,'Servo-Dice • Neon Pagoda',['Neon Pagoda','Lucky Eel Vault']],
    assembly:[1.75,'Chassis reassembly',['Neon Pagoda','Lucky Eel Vault']],
    breach:[1.14,'Crimson Spire landing court',['Meridian Exchange']],
    emp:[1.1,'Detonator disconnected. Safe unlocked.',['The Crimson Spire','Meridian Exchange']],
    refit:[1.6,'Tactical head',['The Crimson Spire','Meridian Exchange']],
  }
  function event(kind,at,finish){
    const beat=actionBeats[kind]
    const current={kind,at,elapsed:0}
    cue=current
    if(!beat)return
    const [duration,label,location]=beat
    actionScene(label,duration,dt=>performCue(dt),()=>{
      if(cue!==current)return
      performCue(Math.max(0,duration-current.elapsed))
      if(kind==='breach' && a.host()===hero)hero.g.position.y=0
      finish?.()
      if(cue===current)cue=null
      appearance()
    },location)
  }
  function appearance(sceneAge=0){
    scenery(d.step,a.time()+sceneAge,d.emp,cue,a.host())
    core.visible=d.step<20
    core.position.set(0,d.step<16?.71+Math.sin(a.time()*4)*.085:1.98,0)
    for(const c of base)c.visible=d.step>=16
    if(d.step>=16&&!plate){
      decorate(hero,0xe3aa43,true)
      plate=true
    }
    if(d.step>=16)base[5].visible=d.step===20
    if(cue?.kind==='breach' && a.host()===hero)
      hero.g.position.y=3.8*Math.max(0,1-(cue.elapsed/.68)**2)
  }
  function go(step,line,reward=0){
    standDown()
    d.step=step
    enteredAt=a.time()
    arrived=false
    cue=null
    if(line)d.log.push(line)
    d.epoch++
    d.emp=false
    data.rep+=1
    data.cash+=reward
    appearance()
    a.route()
    save()
  }
  function restore(quick){
    const n=d.step
    // The van is parked before the player approaches the checkpoint.
    if(n<=3)prepareGetaway(n<3)
    // Keep earned keys and invitations. Resume travel at the departure point.
    const departure={3:0,5:1,8:2,13:3,16:4}
    const safeStart = !quick && [0,4,5,8,13,16,20].includes(n)
    const p=n===0?spot(site(),2.25,Math.PI,crew.dig):sites[departure[n]]||site()
    if(safeStart)a.home()
    else placeCore(p.x,p.z)
    appearance()
    if(!safeStart)a.focus()
    save()
    if(n===12)a.heat(75)
    if(!d.step&&!quick)play('slag',opening)
    else tip(safeStart?'Take the lift to the garage • Exit to follow the gold marker':current()[3])
  }
  function checkpoint(){
    if(d.step===20 && d.raid==null)return null
    const index=d.raid!=null&&d.step===20?d.raid:current()[1]
    const point=d.step<3 || (d.step>=9 && d.step<=12) ? site() : d.step===3 ? crew.tweak : goal()||site()
    return {point,label:chapterLocations[index],near:d.step!==0,resume:retry}
  }
  function retry(lost){
    standDown()
    heatTime=0
    enteredAt=a.time()
    arrived=false
    cue=sceneId=null
    if(lost?.jade && present(lost) && !d.defeated.includes(lost.jade) && lost.spawn){
      a.placeActor(lost,lost.spawn.x,lost.spawn.z)
      lost.defeated=false
      lost.dazed=lost.linkOffline=0
      lost.g.rotation.z=0
    }
    if(d.step===12)a.heat(75)
    appearance()
  }
  function linked(bot){
    heatTime=0
    if(d.ghost&&bot.role!=='Resident'){d.ghost=false;d.raid=null;save();tip('Ghost Mode failed • Retry from L')}
    if(d.step===12&&bot===crew.kite)return escape()
    if(bot!==target())return
    const before=d.step
    go(before+1,'Linked to '+bot.name)
    if(before===0)live(
      ['IRON LOTUS','Gate’s sealed. Dock workers need a security badge to get through.'],
      ['TWEAK','Get close, aim at a guard and press X. You can also take a guard’s body or slip through the drain as the Core.'])
    if(before===5)live(
      ['BIG TORQ','You know what this arm cost me?'],
      ['TWEAK','See the crane? Drop its magnet onto his tracks. Or get close and knock him down yourself.'])
    if(before===8)live(
      ['DESK SERGEANT','Evening, Detective 404. The evidence vault is sealed. The cleaning robot still uses the service passage.'])
    if(before===9)live(
      ['CHIEF VANE','Leave the evidence register open. I’ll be back in a minute.'],
      ['TWEAK','Vane’s badge opens the vault quietly. If you can’t get to him, loop the camera or deal with the guard.'])
    if(before===10)live(
      ['VAULT SYSTEM','Chief Inspector recognized. Evidence release requires a manual confirmation.'],
      ['VEX-9','That seizure order is dated before the ambush. Pull a copy before we take the legs.'])
    if(before===13)live(
      ['PAGODA HOST','Welcome, Mr Sterling. Lady Silicone wants a spectacle. She’ll put the display piece up if you stake your seat at her table.'],
      ['VEX-9','That’s my torso behind the glass. And that magnetic table will let me nudge the dice. Let’s see how much she wants her spectacle.'])
  }
  function escape(){
    a.heat(0)
    go(13,'The precinct lost my signal.',2000)
    live(['TWEAK','Your legs are safe. Next is your torso at the Neon Pagoda casino. Take over Sterling. His name is on the guest list.'])
  }
  function timing(title,labels,success,i=0){
    let pos=0
    const centre=[.68,.3,.56][i%3]
    menu(title,'<p>'+labels[i]+' • '+(i+1)+' / '+labels.length+'</p><div class="jade-meter" style="--at:'+centre*100+'%"><i></i></div>Press Space in the jade band.',[
      ['Lock pulse  [Space]',()=>{
        if(Math.abs(pos-centre)>.125){tip('Missed pulse • Try again');return timing(title,labels,success,i)}
        if(i+1<labels.length)return timing(title,labels,success,i+1)
        success()
      }]
    ])
    const needle=panel.querySelector?.('.jade-meter i')
    let t=0
    panel.hotkeys=' '
    panel.tick=dt=>{
      t+=dt*(1.12+i*.23)
      pos=1-Math.abs(t%2-1)
      if(needle)needle.style.left=pos*100+'%'
    }
  }
  function pinned(id){
    const o=crew[id]
    return o===a.host()||o.fall||o.dazed>a.time()||o.defeated
  }
  function markDefeated(o){
    o.defeated=true
    if(!d.defeated.includes(o.jade))d.defeated.push(o.jade)
  }
  function down(o){
    if(o.defeated || !o.jade || !opposition[d.step]?.includes(o.jade))return false
    if(o.jade==='kael'&&!d.emp){
      tip('Detonator live • E at the safe to discharge EMP')
      return false
    }
    markDefeated(o)
    if(d.step===6)go(7,'Torq pinned.')
    else if(d.step===18)go(19,'Kael dropped his drive.')
    else{
      save()
      if(d.step===1)tip(opposition[1].every(id=>crew[id].defeated)
        ?'Both dock guards destroyed • Press E at the gate':'Dock guard destroyed')
    }
    return true
  }
  function confrontKael(clearedGuards) {
    go(18,clearedGuards?'Cleared the landing court.':'Broadcast the sale ledger to the Crimson Circuit.')
    live(
      ['VEX-9',clearedGuards?'The guards are down. I’m sending the sale records to the whole crew. They deserve to know who sold them out.':
        'Look at the records. Kael sold your backup keys to Metro-Security. He can lock you out of your own memories. Put your weapons down.'],
      ['KAEL-ZERO','One more step and I trigger the charge in the safe. You’ll never get your head back.'],
      ['TWEAK','The detonator needs power. Use E by the safe to fire an EMP from your reactor before you attack Kael.'],
    )
  }
  function recoverVault(terminal){
    if(!terminal||d.step<9||d.step>11)return false
    go(12,'Hydraulic legs recovered.')
    a.heat(75)
    event('lockdown',terminal,()=>live(['METRO-SECURITY','Evidence removed without authorization. All units, seal the district.'],
      ['VEX-9','Vane signed the seizure order before the ambush. The receipt lists the crew’s backups as collateral. Tweak, take a look.'],
      ['TWEAK',crew.kite
        ?'The precinct’s patrol Kite can get you out. You can also leave the district on foot. I’ll have your legs sent to the workshop once you’re clear.'
        :'Get clear of the district. I’ll have your legs sent to the workshop once you’re out.']))
    return true
  }
  function act(run){
    const interaction=d.step===3?crew.tweak:goal()??site()
    if(!a.available()||a.ride()||dist(a.host(),interaction)>4.5)return
    if(target()||d.step===11||d.emp||cue?.kind==='assembly'||cue?.kind==='magnet'&&cue.elapsed<.65)return
    if(d.step===20&&d.raid==null)return
    if(!run)return d.raid!=null?'Claim district':d.step===2?(usableGetaway()?'Hotwire the delivery van':'Route to the workshop'):d.step===3?'Meet Tweak':
      d.step===17?'Broadcast the auction ledger':current()[2]
    const h=a.host()
    switch(d.step){
      case 1:
        if(h!==hero&&h.role!=='Officer'&&!opposition[1].every(pinned))return tip('X both guards, Q a guard or R • E to slip under the gate')
        go(2,h===hero?'Slipped through the vent.':h.role==='Officer'?'Flashed an Iron Lotus badge.':'Broke the checkpoint.',1250)
        event('gate',sites[0])
        live(['TWEAK',usableGetaway()
          ?'I copied the auction records. I parked a delivery van near the docks. Hotwire it if you want a ride back to the workshop.'
          :'I copied the auction records. Head back to the workshop.'])
        break
      case 2:
        if(!usableGetaway()){
          go(3,'Took the street route to the workshop.')
          return live(['TWEAK','Forget the van. I’ll mark a route to the workshop.'])
        }
        timing('Delivery rig',['Pair voltage','Sync ignition'],()=>{
          if(getaway){
            getaway.jadeLocked=false
            getaway.name='Hotwired getaway'
          }
          go(3,'Hotwired the delivery rig.')
        })
        break
      case 3:
        go(4,'Tweak decoded the auction ledger.',5000)
        play('auction',[
          ['TWEAK',exposed()?'You made it back in just your core. Good to see you, Vex.':'Hold it. You’re wearing somebody else’s face. Is that you, Vex?'],
          ['VEX-9','It’s me. You got the auction records. Who bought my body?'],
          ['TWEAK','Big Torq bought your right arm for its plasma rifle. Inspector Vane took your legs and locked them up as evidence.'],
          ['VEX-9','Where are my torso and head?'],
          ['TWEAK','Lady Silicone put your torso on display at her casino. Kael kept your head at the exchange.'],
          ['TWEAK','There’s a second line under the chassis sales. It’s marked escrow. I can’t open it without the original transfer receipt.'],
          ['VEX-9','Then I start with Torq. With my rifle back, I’ll have a chance at the precinct.'],
          ['TWEAK','Take the scrap I set aside for you. It covers the upgrade you need to take over Torq’s heavy guard.']])
        break
      case 4:
        menu('Wrench-Monkey’s','The Firewall Breaker lets you take over heavily protected robots. It costs 5,000 Scrap. If you’re short, sell goods or take a job through Scrap-Net (P).',[
          ['Install breaker • 5,000',()=>{
            if(data.cash<5000)return tip('P • Scrap-Net for trade and work')
            data.cash-=5000
            d.breaker=true
            go(5,'Firewall Breaker online.')
            event('breaker',crew.tweak)
            live(['TWEAK','The upgrade is installed. Look for the gold industrial robot in Torq’s yard. Take it over and use its armor to get close to Torq.'])
          }],['Scrap-Net',market]])
        break
      case 6:
        timing('Magnet crane',['Catch the trolley','Drop the magnet'],()=>{
          markDefeated(crew.torq)
          go(7,'Dropped a magnet on Torq.')
          event('magnet',crew.torq)
        })
        break
      case 7:
        go(8,'Crimson right arm recovered.',3500)
        live(['TWEAK','I’ve connected your arm to the bodies you borrow. Next stop, Precinct 4. Take over Detective 404 so you can get past the desk.'])
        break
      case 14:
        timing('Servo-Dice • Neon Pagoda',['Nudge the first six','Nudge the second six'],()=>{
          go(15,'Double sixes. The house called in its Samurai.')
          event('dice',sites[4])
          live(['LADY SILICONE','Two sixes? You rigged the dice. That’s your own voice, Vex. Guards, stop him before he reaches the display.'])
        })
        break
      case 15:
        if(!opposition[15].includes(unit())&&!opposition[15].every(pinned))return tip('Q a Samurai or knock both guards down')
        a.release()
        standDown()
        event('assembly',sites[4],()=>{
          go(16,'Fusion torso online. Jade Piston reassembled.',6000)
          live(['VEX-9','Arm, legs and reactor are back online. I still need my head. Kael’s blocked the lifts, so get that rocket behind your workshop ready.'])
        })
        live(['TWEAK','Get the torso out of the case and stay there. I’m sending your arm and legs down in the delivery pod.'])
        break
      case 16:
        timing('Orbital cargo booster',['Clamp','Clear the skyline','Release'],()=>{
          a.release()
          play('launch',[['TWEAK','That rocket has no guidance system. How are you getting off it?'],['VEX-9','I’ll steer it into the tower and jump before impact. My legs have thrusters now.'],
            ['KAEL-ZERO','He’s over the perimeter. Get to the landing court!']],()=>{
            placeCore(sites[5].x,sites[5].z)
            a.focus()
            go(17,'Breached the Crimson Spire.')
            event('breach',sites[5])
            live(['TWEAK','I matched the vault receipt to the escrow entry. Kael sold the crew’s backup keys. Show his guards the signatures. They’re next on that list.'])
          })
        })
        break
      case 17:
        confrontKael(false)
        break
      case 18:
        d.emp=true
        standDown()
        save()
        a.heat(0)
        crew.kael.dazed=a.time()+3
        event('emp',h)
        live(['SAFE SYSTEM','Detonator disconnected. Safe unlocked.'],
          ['KAEL-ZERO','You killed the lights. You still have to get past me.'])
        break
      case 19:
        a.release()
        event('refit',site(),()=>{
          go(20,'The Jade Piston sits on the Crimson Circuit throne.',12000)
          live(['GHOST-DRIVE','Original head connected. Sight and voice restored.'],
            ['VEX-9','This is Vex-9. I’m back in one piece. The records are public. If you want to deal with the Crimson Circuit, call me.'])
        })
        break
      case 20:
        if(d.ghost&&h.role!=='Resident')return tip('Q a civilian to complete Ghost Mode')
        timing('Syndicate turf',['Cut the rival feed','Claim district'],()=>{
          d.turf++
          data.cash+=d.ghost?4500:2000
          d.raid=null
          d.ghost=false
          save()
          tip('District secured • L for the next contract')
        })
    }
    return current()[2]
  }
  function district(){
    return sites.reduce((n,p,i)=>dist(p,a.host())<dist(sites[n],a.host())?i:n,0)
  }
  function bay(n,back,focus){
    const locker=d.bays[n]
    const buttons=[]
    const disabled=[]
    if(!locker){
      buttons.push(['Buy maintenance bay • 1,200 Scrap',()=>{
        if(data.cash<1200)return tip('Need 1,200 Scrap')
        data.cash-=1200
        d.bays[n]=[0,0,0,0]
        save()
        bay(n,back)
      },['home','Cargo storage and repairs']])
      disabled.push(data.cash<1200)
    }else{
      for(const [i,name] of goods.entries()){
        for(const [j,label] of ['Store','Take'].entries()){
          const qty=j?-1:1
          buttons.push([label,()=>{
            if(qty===1?!d.stock[i]:!locker[i])return
            d.stock[i]-=qty
            locker[i]+=qty
            save()
            bay(n,back,i*2+j)
          },[j?'buy':'sell',name]])
          disabled.push(qty===1?!d.stock[i]:!locker[i])
        }
      }
      buttons.push(['Repair and recharge',()=>{a.mend();tip('Bay service complete')},['bolt','Restore hull and link']])
      if(d.step===20)for(const [id,label] of [['torq','Torq • Hydraulic servos'],['vane','Vane • Badge relay'],['samurai','Samurai • Servo blades']]){
        buttons.push([(d.mod===id?'◆ ':'')+label,()=>{d.mod=id;save();bay(n,back);tip('Chassis refitted • '+label)},['skills','Chassis refit']])
      }
    }
    menu('Maintenance bay',marketHeader(n)+(locker?
      marketRows(i=>marketBalance('On hand',d.stock[i])+marketBalance('Stored cargo',locker[i])):
      '<p>Store goods locally, repair your frame and keep your cargo safe through a purge.</p>'),buttons,'exchange',null,back)
    marketControls(disabled,focus,locker?['Store','Take']:null)
  }
  function prices(n=district()){
    const tick=d.epoch+Math.floor(data.block.clock/180)
    return goods.map((_,i)=>Math.round([110,270,450,180][i]*(.7+((n*7+i*5+tick)%11)/10)*
      (a.wanted()&&i===1?1.6:1)*(a.outages()&&i===2?1.4:1)*(d.leak&&i===3?5:1)))
  }
  function trade(i,qty,back){
    const value=prices()[i]*qty
    if(d.stock[i]+qty<0||data.cash<value)return tip('Insufficient stock or Scrap')
    data.cash-=value
    d.stock[i]+=qty
    save()
    market(back,i*2+(qty<0?1:0))
  }
  function marketControls(disabled,focus,labels){
    disabled.forEach((value,i)=>{
      const action=panel.actions[i]
      action.disabled=value
      if(labels){
        const label=labels[i%2]
        action.setAttribute('aria-label',tr(label)+' · '+tr(goods[Math.floor(i/2)]))
        if(value)action.setAttribute('data-tooltip-unavailable',tr(label==='Buy one'
          ? 'Not enough Scrap' : label==='Take' ? 'None stored at this bay' : 'None in your cargo'))
      }
    })
    if(focus!=null){
      const action=panel.actions[focus]
      const alternate=panel.actions[focus^1]
      const next=!action.disabled?action:!alternate.disabled?alternate:panel.actions.at(-1)
      next.focus?.()
    }
  }
  function marketHeader(n){
    return '<div class="exchange-header">'+marketBalance('Trading district',regions[n],'map')+
      marketBalance('Available Scrap',data.cash,'wallet')+'</div>'
  }
  function market(back=null,focus){
    const returnToMarket=()=>market(back)
    const n=district(),list=prices(n)
    const best=sites.map((_,i)=>i).sort((a,b)=>prices(b)[0]-prices(a)[0])[0]
    const buttons=goods.flatMap((name,i)=>[
      ['Buy',()=>trade(i,1,back),['buy',name]],['Sell',()=>trade(i,-1,back),['sell',name]],
    ])
    const canLeak=d.step>=13&&!d.leak&&d.stock[2]>0
    if(canLeak)a.discover('marketLeak')
    if(canLeak)buttons.push(['Leak Zero-Day Chip • Raise silicon prices',()=>{
      d.stock[2]--
      d.leak=true
      save()
      returnToMarket()
    },['chip','Leak Zero-Day Chip • Raise silicon prices']])
    if(dist(a.host(),sites[n])<12)buttons.push(['Maintenance bay',()=>bay(n,returnToMarket),['home','Cargo storage and repairs']])
    else buttons.push(['Locate bay',()=>a.pin(sites[n]),['map',regions[n]]])
    buttons.push(['Street jobs',a.jobs,['job','Dispatch']],['Ghost-Drive journal',journal,['book','Story so far']])
    menu('Trade market',marketHeader(n)+'<p>Prices are per unit in this district. Buy low, travel, and sell where the price is higher. F1 opens the field guide.</p>'+marketRows(i=>marketBalance('Price',list[i])+
      marketBalance('On hand',d.stock[i]))+
      '<p class="exchange-tip">'+icon('radio')+'<span><strong>Scrap-Net</strong> '+(a.wanted()?'Crackdown. Black Ice in demand.':
        'Tip from Tweak • Best oil bid in '+regions[best]+' · '+marketNumber(prices(best)[0])+' Scrap')+'</span></p>',
      buttons,'exchange',null,back)
    marketControls(goods.flatMap((_,i)=>[data.cash<list[i],d.stock[i]===0]),focus,['Buy one','Sell one'])
  }
  function stepHint(){
    if(d.step===1&&opposition[1].every(id=>crew[id].defeated))return 'Both dock guards destroyed • Press E at the gate'
    if(d.step===3 && usableGetaway() && !a.canDrive() && dist(a.player(),sites[0])<25)
      return 'Link to a dock robot to drive, or head to the workshop without the van'
    if(d.step===3)return a.ride()?'Drive to the workshop and meet Tweak':boardingGetaway()
      ?'Board the hotwired van with F or head to the workshop on foot':'Meet Tweak at the workshop'
    if(d.step===2 && !usableGetaway())return 'Use E to plan a route on foot'
    if(cue?.kind==='assembly')return 'Stay by the display while the pod lands'
    return current()[3]
  }
  function objective(){
    const why=orders[chapter()]
    if(a.atHome())return {title:'Leave Wrench-Monkey’s Loft',hint:a.host().altitude>0?'Take the lift down to the garage':'Exit the garage and follow the gold marker',why,reason:'Head to the Foundry Docks to find out who bought your chassis parts.'}
    return {title:d.step===20&&d.raid==null?'New Kowloon-7':goal()?.name||current()[2],
      location:chapterLocations[current()[1]],hint:d.emp?'Safe disabled • Strike Kael with X':d.raid!=null?(d.ghost?'Civilian only • ':'')+'E to take '+regions[d.raid]:stepHint(),why,reason:reason()}
  }
  const reason=()=>d.raid!=null&&d.step===20
    ? 'Win the district to strengthen the Crimson Circuit’s hold on the city.' : reasons[d.step]||''
  function journal(){
    const next=objective()
    const active=a.hasJob()
    const relay=a.relayTracked()
    const known=recaps.filter(([step])=>step<=d.step)
    const recap=known.at(-1)[2]
    const openRecap=()=>{
      const timeline=known.map(([,title,summary])=>'<li><h3>'+title+'</h3><p>'+summary+'</p></li>').join('')
      const notes=d.log.filter(line=>typeof line==='string').map(line=>
        '<li>'+line.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</li>').join('')
      menu('Story so far','<ol class="jade-log">'+timeline+'</ol>'+
        (notes?'<details><summary>Mission notes</summary><ul>'+notes+'</ul></details>':''),[],'jade-journal',null,journal)
    }
    const buttons=[
      [active?'Track active job':'Track main story',active?a.trackJob:a.route,['flag',active||next.title]],
      ['Story so far',openRecap,['book','Read the mission history']],
      ['Trade market',()=>market(journal),['wallet','Trade and locate maintenance bays']],
    ]
    if(d.step===20)for(const mode of [false,true])buttons.push([mode?'Ghost Mode • Civilian turf run':'Syndicate turf war',()=>{
      d.raid=d.turf%6
      d.ghost=mode
      a.route()
      save()
    },['job','Choose a district to contest']])
    if(a.relayKnown())buttons.push(['Lost Frequency',()=>a.relayBrief(undefined,journal),
      ['radio',a.relayProgress()+'/4 • '+(relay?relay.site:'Trace the old outpost broadcasts')]])
    buttons.push(['Investigations',a.investigations,['book','Read multi-stage side stories']])
    buttons.push(['Communicator',a.comms,['mail','Read campaign orders and discover district leads','P']])
    const recovered=parts.filter((p,i)=>d.step>=[8,12,16,20][i])
    menu('Mission journal','<section class="jade-next"><small>'+chapters[chapter()]+'</small>'+(next.location?'<p>'+next.location+'</p>':'')+'<h3>'+next.title+'</h3><p>'+
      next.hint+'</p>'+(next.reason?'<p>'+next.reason+'</p>':'')+'<p>'+next.why+'</p></section><p>'+recap+'</p>'+(active?'<p><strong>Active job</strong> · '+active+'</p>'
        :relay?'<p><strong>Tracked district lead</strong> · Lost Frequency • '+relay.site+'</p>':'')+
      (d.step>=4?'<p>Chassis recovered '+recovered.length+' / '+parts.length+(recovered.length?' · '+recovered.join(', '):'')+'</p>':''),
      buttons,'jade-journal')
  }
  const arrivalLines={
    0:['TWEAK','That yellow Digger works the gate. Take its chassis and get inside.'],
    5:['TWEAK','Torq’s crew built the yard around that crane. Use the Weld-Brute to get close.'],
    8:['TWEAK','Vane bought your legs, then entered them as seized evidence. Go in wearing a badge.'],
    13:['TWEAK','Sterling’s chassis will get you to the main table. A fight on the gangway would lock the doors.'],
    16:['TWEAK','The booster is ready. Hit the Spire above the anti-air guns.'],
  }
  function performCue(dt){
    if(!cue)return
    const {at,kind,elapsed}=cue
    cue.elapsed+=dt
    const trigger=kind==='magnet'?.65:kind==='breach'?.52:kind==='refit'?1.43:0
    if(elapsed<=trigger && cue.elapsed>trigger){
      if(kind==='breach')fx.fireball({x:at.x+3,z:at.z-2},2)
      if(kind==='breach'||kind==='magnet')a.impact(.75)
      if(kind==='emp'||kind==='lockdown'){
        const colour=kind==='emp'?0x68ffff:0xff4b37
        fx.burst(at,1,colour)
        fx.shockwave(at,.08,kind==='emp'?9:5,colour,.85)
        a.impact(kind==='emp'?.55:.25)
      }
      if(kind==='dice'||kind==='breaker'||kind==='assembly')
        fx.burst(at,1,kind==='assembly'?0xffce52:0x68ffff)
      if(kind==='refit'){
        const h=a.host()
        fx.spray(h,1.98,0x68ffbe,16)
        a.impact(.24)
      }
      if(kind==='magnet'){
        settleWreck(crew.torq)
        fx.spray(at,.8,0xffbb60,25)
      }
    }
    if(cue.elapsed>2.8)cue=null
  }
  const routeActors={0:'dig',8:'detective',9:'janitor',10:'vane'}
  function stageActors(dt,p){
    const actor=crew[routeActors[d.step]]
    if(actor && actor!==a.host()&&!actor.fall&&!actor.linkRecovery&&!actor.defeated&&dist(actor,p)<24){
      actor.patrolEnd??=spot(actor.spawn,2.4,1.3,site())
      const elapsed=a.time()-enteredAt
      const end=(d.step===10?elapsed>1.3:elapsed%8>3.5)?actor.patrolEnd:actor.spawn
      walkTo(actor,end,dt,1.05)
    }
    if(d.step===18){
      for(const guard of [crew.guard,crew.loyal]){
        if(!guard.defeated&&!guard.fall&&!guard.linkRecovery&&guard!==a.host()){
          guard.retreat??=spot(guard.spawn,3.8,Math.PI,site())
          walkTo(guard,guard.retreat,dt,1.7)
        }
      }
    }
  }
  function walkTo(actor,to,dt,speed){
    const d=dist(actor,to)
    if(d<.12)return a.walk(actor,0,0,dt)
    const rate=Math.min(speed,d/dt)/d
    a.walk(actor,(to.x-actor.x)*rate,(to.z-actor.z)*rate,dt)
  }
  function standDown(){
    combatants.forEach(a.cancelCombat)
    combatants=[]
  }
  function tick(dt){
    if(dt<=0)return
    const h=a.host(),t=a.time()
    if(h!==hero&&!h.machine){
      if(a.fighting()&&!a.ride())heatTime+=dt
      if(heavy())a.drain(dt*7)
      if(heatTime>=180 && a.loseControl('Servos burned out • Q a fresh host',45)){
        heatTime=0
        standDown()
        return
      }
    }
    if(!a.available()){standDown();return}
    performCue(dt)
    stageActors(dt,h)
    if(cue?.kind==='assembly'){standDown();return}
    if(!arrived && arrivalLines[d.step] && dist(h,site())<14)live(arrivalLines[d.step])
    if(d.step===12&&dist(a.player(),sites[3])>80)return escape()
    if(d.step===17&&opposition[17].every(pinned))return confrontKael(true)
    if(t-enteredAt<.6){standDown();return}
    const active=enemies()
    for(const o of combatants)if(!active.includes(o))a.cancelCombat(o)
    combatants=active
    const ids=opposition[d.step]||[]
    for(const o of active)a.fight(o,h,dt,ids.indexOf(o.jade)===0?1:-1,active.length>1?site():o)
  }
  function status(text){
    const h=a.host()
    text('identity',h===hero?(exposed()?'VEX-9  /  CORE':'THE JADE PISTON'):'VEX-9  /  '+(h.name||h.role))
    text('money',data.cash.toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')+' SCRAP')
    text('inbox','[P] SCRAP-NET')
    if(a.atHome()){
      text('chapter','SAFEHOUSE  •  L JOURNAL')
      text('case','Wrench-Monkey’s Loft')
      text('task',h.altitude>0?'Take the lift down to the garage':'Exit the garage to follow the gold marker')
      text('objective-reason','Head to the Foundry Docks to find out who bought your chassis parts.')
      return
    }
    if(!a.available())return
    text('chapter',(chapter()===6?'FREE ROAM':'CH '+(chapter()+1)+' / 6')+'  •  L JOURNAL')
    text('case',chapters[chapter()])
    text('task',a.ride()&&d.step!==3?'Drive to the marker • F to exit':objective().hint)
    text('objective-reason',reason())
    text('district',regions[district()])
    if(h!==hero&&!h.machine)text('vitals','SHELL '+Math.ceil(a.hull())+'   LINK '+Math.floor(a.energy())+'   '+(heavy()?'DRAIN':Math.floor(heatTime/1.8)+(language==='pl'?'% PRZEGRZANIA':'% HEAT')))
  }
  function enemies(){
    const h=a.host()
    const ids=opposition[d.step]||[]
    if(!a.available()||a.ride()||cue?.kind==='assembly'||dist(h,site())>23 ||
      (d.step===1&&(exposed()||h.role==='Officer'))||(d.step===15&&ids.includes(unit())))return []
    return ids.filter(id=>!pinned(id)).map(id=>crew[id])
  }
  const mapSites=sites.map((site,index)=>({...site,name:[
    'Berth Twelve • Foundry Docks','Wrench-Monkey’s • Little Shenzhen','Jawbreaker Yard • Ember Flats',
    'Precinct 4','Neon Pagoda • Lucky Eel Vault','The Crimson Spire • Meridian Exchange',
  ][index]}))
  return {objective,goal,act,recoverVault,enemies,eject:a.eject,linked,down,tick,status,journal,market,restore,checkpoint,retry,exposed,heavy,appearance,crew,sites,mapSites,
    present,render:(elapsed,index,...args)=>{
      if(sceneId)film(sceneId==='slag'?opening[index][2]:sceneId,elapsed,index,...args)
    },playing:()=>!!sceneId,
    liveShot:index=>sceneId==='auction'||sceneId==='launch'&&index===0||sceneId==='slag'&&opening[index][2]==='loft'&&a.inLoft(),
    poseLiveShot(index,elapsed,draw){
      if(sceneId!=='auction')return draw()
      const actor=crew.tweak.g
      const {x,z}=a.host()
      const arm=actor.children[4], angle=actor.rotation.y, pose=arm.rotation.x
      actor.rotation.y=Math.atan2(crew.tweak.x-x,crew.tweak.z-z)
      if(index!==1&&index!==3&&index!==6)arm.rotation.x=-.35-.4*Math.sin(Math.min(elapsed,2)*5)**2
      try { return draw() } finally { actor.rotation.y=angle;arm.rotation.x=pose }
    },
    replay:()=>play('slag',opening),target,chapter,
    allowed:o=>!o.defeated&&(o===target()||!!o.jade&&present(o)&&!['kael','torq','tweak'].includes(o.jade)&&
      (d.step>0||!opposition[1].includes(o.jade))&&
      (!Object.values(targets).includes(o.jade)||d.step>Number(Object.keys(targets).find(id=>targets[id]===o.jade)))),
    shrine:()=>sites[district()]}
}
