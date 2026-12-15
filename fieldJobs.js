import { roofBelow } from './exteriors.js'
import * as T from 'three'
import { scene, dist, props, streetCargo } from './world.js'
import { canal, level, clear } from './layout.js'
import { streetWorld, attachBody } from './physics.js'
import { forgetCargo } from './tumble.js'
import { turretHead } from './devices.js'
import { lines } from './rail.js'

const contracts = [
  ['grid','Hold the line','Tower defense',410,'Someone sent a swarm to cut power to the clinic. Link the grid turret. Place a helper on either flank and cover the other yourself.'],
  ['glass','Thin walls','Apartment surveillance',320,'The landlord is selling the same flat twice. Borrow a Weaver, climb to both windows and record the handoff while his back is turned.'],
  ['span','The short way home','Build a footbridge',380,'The night shift walks a mile for a crossing. Move three folding pontoons onto the canal launch pad and test the new deck on foot.'],
  ['echo','Black box','Aerial pursuit',290,'A missing courier’s beacon is circling the canal. Fly a Kite in its wake. Match three changes of altitude to download the flight log.'],
  ['rail','Last train out','Metro evacuation',350,'Smoke at Exchange. Take the Canal Line controls, open the doors for the stranded night crew and bring them to Ruby Pier before the line closes.'],
  ['lift','Signal above the flood','Roller rescue',520,'A flood warning is stuck in a rooftop relay. Weight the gold switch with cargo or a car. Borrow the marked Roller, carry Vale to the roof and transmit the warning in person.']
]
const stories = {
  grid: {
    client:'CLINIC DISPATCH',
    brief:'The clinic is keeping six shells alive on reserve power. Someone has jammed the shutters open. If the drones cut the transformer, there’s nowhere to move the patients.',
    jade:'A dockworker brought us the auction manifest. Iron Lotus followed him here. Their drones are aiming for the clinic transformer. If the lights go out, so does our witness.',
    reply:'I’ll take the grid turret. Keep everyone below the windows until the last wave breaks.',
    done:'The lights are steady. We’re moving the patients off reserve power now.',
    jadeDone:'The witness is awake. His copy of the manifest is safe. We’ll keep his name off the wire.',
  },
  glass: {
    client:'TENANTS’ UNION',
    brief:'Two families paid for the same room. The landlord has a buyer at each window, and neither knows about the other. We need both recordings before he can deny it.',
    jade:'One of Kael’s brokers is selling the same maintenance flat under two shell IDs. Get both recordings. We need the serial on each key to prove the deal.',
    reply:'Send me the Weaver. I’ll stay below the sill until they turn away.',
    done:'The serials match. The tenants can take this to the housing board together.',
    jadeDone:'The serials match. We have proof of who is giving the brokers new shell IDs.',
  },
  span: {
    client:'DOCK STEWARD',
    brief:'They fenced off the quay after the last flood. The night shift has been walking a mile to get home. I found three folding pontoons in a salvage yard.',
    jade:'Iron Lotus closed the dock crossing after the ambush. Residents are walking through their checkpoint just to get home. I can get you three folding pontoons.',
    reply:'I’ll bring the pontoons to the gold pad, then walk the deck myself before anyone else crosses.',
    done:'The night shift is crossing. We’ll keep a lamp burning at both ends.',
    jadeDone:'The dockworkers have a route home outside the checkpoint. They’re putting lamps at both ends.',
  },
  echo: {
    client:'COURIER DISPATCH',
    brief:'We lost contact with a courier just before his drone doubled back over the canal. Its emergency loop is still running. The recorder could tell us where he went down.',
    jade:'An auction courier went missing over the canal. His drone is stuck on an emergency loop. The flight log might show who came after him.',
    reply:'I’ll put a Kite in its wake. Keep the receiver open while I match its altitude.',
    done:'We have the last position. Search crews are heading for the bank.',
    jadeDone:'The recorder caught a second transponder. We’re sending a crew to look for the pilot.',
  },
  rail: {
    client:'CANAL LINE CONTROL',
    brief:'Smoke is coming up through the Exchange platform. The night crew is still down there. There’s an empty train on the Canal Line and a clear berth at Ruby Pier.',
    jade:'The precinct has sealed the street exits at Exchange. The night crew are stuck below the smoke. Ruby Pier will take them if you can get a train through.',
    reply:'Keep the line clear. I’ll open the doors at Exchange and bring them through to Ruby Pier.',
    done:'Everyone is off the train. Ruby Pier is clear. You can hand the line back.',
  },
  lift: {
    client:'RUBY PIER',
    brief:'The last ferry is about to leave. The lower ward flood alarm never reached us, and I can’t hold the pilot on a rumour. Can you reach the roof relay?',
    jade:'The dock crew who helped us are trapped on the flood side. The ferry captain needs the roof relay to authenticate a rescue call. Ground repeaters are underwater.',
    reply:'I’ll charge the relay with a weight on the pad and use the Roller to get up there in person.',
    done:'We heard the warning. The ferry is turning back for the night shift.',
  },
}
const mint=0x65efcf, amber=0xffbd55, red=0xff594a, steel=0x344452, ink=0x18212e
let geometry
const paints=new Map()
function box(parent,x,y,z,w,h,d,color){
  if(!paints.has(color))paints.set(color,new T.MeshBasicMaterial({color}))
  const mesh=new T.Mesh(geometry??=new T.BoxGeometry(),paints.get(color))
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  parent.add(mesh)
  return mesh
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
function pad(root,p,size,color){
  const g=group(root,p.x,.11,p.z)
  for(const s of [-1,1]){
    box(g,0,0,s*size,size*2,.05,.12,color)
    box(g,s*size,0,0,.12,.05,size*2,color)
  }
  return g
}
const bank={x:39,z:canal(39)-12}
const exit={x:39,z:canal(39)+12}
const spanStorage=[-3,0,3].map(offset=>({x:bank.x+offset,z:bank.z-4}))
const makeDeck=()=>Array.from({length:3},(_,i)=>{
  const g=group(scene,39,0,canal(39)+(i-1)*7)
  box(g,0,-.18,0,3.8,.52,7,ink)
  for(let n=-5;n<=5;n++)box(g,0,.09,n*.63,3.6,.07,.58,steel)
  for(const s of [-1,1]){
    box(g,s*1.78,.17,0,.23,.22,6.98,amber)
    for(const z of [-3,0,3])box(g,s*1.78,.32,z,.26,.12,.43,mint)
  }
  g.visible=false
  return g
})
const onSpan=(x,z)=>Math.abs(x-39)<1.55 && Math.abs(z-canal(39))<=10.5


export function createFieldJobs(data,api){
  const {menu,tip,earn,fx,guide,vehiclesAndCargo,tether,machines,devices,railLinks}=api
  // Use home coordinates so a wandering or recently released shell is still the assigned unit.
  const apartment=machines.find(o=>o.role==='Weaver'&&o.home.wall?.x>15&&o.home.wall.x<22&&o.home.z<0&&o.home.z>-12)
  const kite=machines.find(o=>o.role==='Kite'&&o.home.x===12&&o.home.z===20)
  const roller=machines.find(o=>o.role==='Roller'&&o.home.x===5&&o.home.z===23)
  const tower=devices.find(o=>o.turret&&o.x===14&&o.z===31.5)
  const canalLine=lines.find(o=>o.name==='Canal Line')
  const entrance=railLinks.find(o=>o.station===canalLine?.stops[2])
  const completed=data.fieldJobs
  let root,run,sentry,deck
  let spanPlaced=0, restock=false
  const pontoons=[]
  const restored=()=>completed.includes('span')
  function showDeck(n){
    if(n)deck??=makeDeck()
    deck?.forEach((g,i)=>g.visible=i<n)
  }
  showDeck(restored()?3:0)
  function stockSpan(){
    for(const point of spanStorage){
      streetCargo(point.x,point.z,'Pontoon',0)
      const crate=props.at(-1)
      crate.pontoon=true
      attachBody(crate)
      vehiclesAndCargo.push(crate)
      pontoons.push(crate)
    }
    restock=false
    spanPlaced=0
  }
  stockSpan()
  function removeCrate(o){
    tether.release(o)
    forgetCargo(o)
    streetWorld.destroyBody(o.rigid)
    for(const list of [props,vehiclesAndCargo]) list.splice(list.indexOf(o),1)
    scene.remove(o.g)
    o.g.traverse(m=>m.geometry?.dispose())
  }
  function stop(){
    if(!run)return
    showDeck(restored()?3:spanPlaced)
    root.clear()
    api.unpin(run.pin)
    run=null
  }
  function finish(){
    const {id,pay}=run
    if(!completed.includes(id)){
      completed.push(id)
      data.rep+=2
    }
    if(id==='span')restock=true
    stop()
    earn(pay)
    const story=stories[id]
    api.say(api.campaign() && story.jadeDone ? story.jadeDone : story.done, story.client)
  }
  function fail(reason){
    stop()
    tip(reason+' • F4 to retry')
  }
  function open(){
    if(run)return menu(run.title,run.hint,[
      ['Continue',()=>{}],['Restart job',()=>{const c=run.contract;stop();start(c)}],
      ['Abandon job',()=>{stop();tip('Contract released')}]
    ])
    menu('Field contracts','Choose a job for a briefing. First clear earns 2 REP.',contracts.map(c=>[
      c[1],()=>menu(c[1],'<strong>'+stories[c[0]].client+'</strong><br>'+
        (api.campaign()?stories[c[0]].jade:stories[c[0]].brief)+'<br><br>'+c[4],
        [['Accept  •  ₡'+c[3],()=>start(c)],['Other contracts',open]]),
      ['job',c[2],(completed.includes(c[0])?'✓  ':'')+'₡'+c[3]]
    ]),'crew')
  }
  function start(contract,retry=false){
    if(!api.available())return tip('Finish your current activity and clear any heat first')
    const [id,title,,pay]=contract
    const bot={grid:tower,glass:apartment,echo:kite,rail:entrance,lift:roller}[id]
    if(id!=='span'&&!bot)return tip('No signal from the assigned machine')
    if(id==='grid'&&api.dark(bot))return tip('Restore grid power before defending the clinic')
    if(id==='span'&&restock)return tip('The dock crew is restocking pontoons • Come back shortly')
    root??=group(scene)
    run={contract,id,title,pay,bot,pin:{field:true,name:title},n:0,t:0,progress:0,hint:'Follow the gold marker',enemies:[]}
    const r=run
    const entry=bot?.home??bot??bank
    r.entry={x:entry.x,z:entry.z}
    if(id==='grid'){
      r.pads=[-1,1].map(s=>({x:r.bot.x+s*4,z:r.bot.z}))
      for(const p of r.pads)pad(root,p,.85,mint)
      Object.assign(r,{hp:4,wave:1,next:3,cool:0,side:-1})
    }
    if(id==='glass'){
      const b=r.bot.home.wall
      r.windows=[-3,3].map((s,i)=>{
        const p={x:b.x+s,z:r.bot.home.z,altitude:3.2+i*1.9}
        const g=group(root,p.x,p.altitude,p.z-.37)
        box(g,0,0,0,2.7,2.2,.22,ink)
        const light=box(g,0,0,.13,2.4,1.9,.08,amber)
        const figure=group(g,0,-.1,.23)
        box(figure,0,.4,0,.44,.47,.12,ink)
        box(figure,0,-.34,0,.77,.94,.13,ink)
        return {...p,g,light,figure}
      })
    }
    if(id==='span'){
      r.crates=pontoons
      r.n=spanPlaced
      pad(root,bank,1.42,amber)
      pad(root,exit,1.2,mint)
    }
    if(id==='echo'){
      r.signal=group(root)
      box(r.signal,0,0,0,.85,.57,.85,ink)
      for(const s of [-1,1])box(r.signal,s*.74,0,0,.64,.18,.84,amber)
      box(r.signal,0,.37,0,.44,.22,.44,mint)
    }
    if(id==='rail'){
      r.line=canalLine
      r.seconds=65
    }
    if(id==='lift')relaySite(r)
    guide.discover('field'+id,false)
    api.pin(r.pin)
    tick(0)
    const story=stories[id]
    if(!retry)api.brief(title,r.pin,[
      [story.client,api.campaign()?story.jade:story.brief],
      [api.campaign()?'VEX-9':'VALE',story.reply],
    ])
    if(!retry)tip(title+' • F4 to review or restart')
  }
  function target(r,p,hint){
    r.target=p
    Object.assign(r.pin,{x:p.x,z:p.z,altitude:level(p)})
    r.hint=hint
  }
  function deploy(r){
    if(r.cool>0)return tip('Sentry moving • '+Math.ceil(r.cool)+'s')
    r.side=(r.side+1)%2
    const p=r.pads[r.side]
    sentry??=turretHead()
    root.add(sentry)
    sentry.position.set(p.x,.3,p.z)
    r.cool=3
    r.reload=.4
    fx.burst(p,.6,mint)
  }
  function action(doIt){
    if(!run)return
    const r=run,{host,ride,inside,grounded}=api.state()
    if(ride||inside)return
    if(r.id==='lift'&&r.delivered&&host===api.hero&&host.upper&&atRelay(host,r)){
      if(doIt){
        fx.burst(r.roof,r.roof.altitude+2,mint)
        finish()
      }
      return 'Transmit flood warning'
    }
    if(host===r.bot&&r.id==='grid'){
      if(doIt)deploy(r)
      return r.side<0?'Deploy west sentry':r.cool>0?'Moving • '+Math.ceil(r.cool)+'s':'Move sentry '+(r.side?'west':'east')
    }
    if(host===r.bot&&r.id==='glass')return r.recordable?'Hold to record':''
    if(r.bot&&grounded&&!host.machine&&dist(host,r.bot)<(r.id==='rail'?3.5:5)){
      if(doIt)api.link(r.bot)
      return 'Link '+r.bot.role
    }
  }
  function spawn(r){
    const a=([2,8,15,20,5,17,0,12,22,6,13,18][r.n]+r.wave*2)*Math.PI/12
    const point=distance=>({x:r.bot.x+distance*Math.sin(a),z:r.bot.z+distance*Math.cos(a)})
    const entry=point(10)
    let distance=34,start=point(distance)
    const high=25
    while(distance<98&&api.visible(start,high,3)){
      distance+=8
      start=point(distance)
    }
    const g=group(root,start.x,high,start.z)
    box(g,0,0,0,1.12,.8,1.12,ink)
    box(g,0,.41,0,.67,.2,.67,red)
    for(const s of [-1,1])box(g,.78*s,0,0,.54,.24,.85,amber)
    g.rotation.y=Math.atan2(start.x-r.bot.x,start.z-r.bot.z)
    r.enemies.push({g,...start,arrival:{start,entry,t:0,duration:Math.max(2.4,(distance-10)/22),high}})
    r.n++
    r.next=2.3-r.wave*.36
  }
  function pop(r,e){
    fx.burst(e,e.g.position.y,red)
    root.remove(e.g)
    r.enemies.splice(r.enemies.indexOf(e),1)
  }
  function hit(b){
    if(run?.id!=='grid')return true
    const e=run.enemies.find(o=>dist(o,b)<.96&&Math.abs(o.g.position.y-b.y)<1)
    if(e)pop(run,e)
    return !!e || dist(b,run.bot)>11
  }
  function defend(r,dt){
    r.cool-=dt
    r.next-=dt
    const last=[0,3,7,12][r.wave]
    if(r.n<last&&r.next<=0)spawn(r)
    for(const e of [...r.enemies]){
      if(e.arrival){
        const {start,entry,high,duration}=e.arrival
        e.arrival.t+=dt
        const progress=Math.min(1,e.arrival.t/duration)
        const travel=T.MathUtils.smoothstep(progress,0,1)
        const descent=T.MathUtils.smoothstep(progress,.42,1)
        e.x=T.MathUtils.lerp(start.x,entry.x,travel)
        e.z=T.MathUtils.lerp(start.z,entry.z,travel)
        e.g.position.set(e.x,T.MathUtils.lerp(high,2.65,descent),e.z)
        if(progress===1)e.arrival=null
        continue
      }
      const d=dist(e,r.bot)
      const k=dt*(1.15+.28*r.wave)/d
      e.x+=(r.bot.x-e.x)*k
      e.z+=(r.bot.z-e.z)*k
      e.g.position.set(e.x,2.65+.18*Math.sin(r.t*5+d),e.z)
      if(d<1.2){
        pop(r,e)
        api.impact()
        if(!--r.hp)return fail('Clinic grid lost')
        tip('Grid hit • '+r.hp+'/4')
      }
    }
    if(r.side>=0){
      r.reload-=dt
      const p=r.pads[r.side]
      const e=r.enemies.find(o=>dist(o,p)<4.4)
      if(e&&r.reload<=0){
        sentry.rotation.y=Math.atan2(p.x-e.x,p.z-e.z)
        fx.burst(p,1,mint)
        pop(r,e)
        r.reload=2.6
      }
    }
    if(r.n===last&&!r.enemies.length){
      if(r.wave===3)return finish()
      r.wave++
      r.next=3
      api.say('Wave '+r.wave+' incoming. Watch the opposite flank.')
    }
    const preparing=!r.enemies.length&&r.n<last&&r.next>0
    const approaching=r.enemies.length>0&&r.enemies.every(e=>e.arrival)
    const status=preparing?'Wave '+r.wave+' in '+Math.ceil(r.next)+'s':'Wave '+r.wave+'/3'
    const controls=preparing?'E to position sentry':approaching?'Drones approaching • Hold fire until in range':
      'Click drones • E '+(r.side<0?'deploy':'swap')+' sentry'
    target(r,r.bot,status+' • Grid '+r.hp+'/4 • '+controls)
  }
  function listen(r,dt,host,held){
    const p=r.windows[r.n]
    const danger=r.t%8>5 && !api.dark(p)
    p.light.material=paints.get(danger?red:mint)
    p.figure.position.x=danger?0:.78*Math.min(1,(5-r.t%8)*1.5)
    const near=host.wall===r.bot.home.wall&&dist(host,p)<1.65&&Math.abs(host.altitude-p.altitude)<1.15
    r.alert=Math.max(0,(r.alert||0)+dt*(near&&danger?1:-.65))
    if(r.alert>1.8)return fail('Weaver spotted')
    r.recordable=near&&!danger
    if(r.recordable&&held)r.progress+=dt
    if(r.progress>=2.2){
      p.g.visible=false
      if(++r.n===2)return finish()
      api.say('Two keys. One serial number. Record the second sale upstairs.')
      r.progress=0
      return
    }
    const hint=!host.wall?'G grip the apartment wall':danger?'Red • Move away! '+Math.round(r.alert/1.8*100)+'% seen':
      near?'Hold E • '+Math.floor(r.progress/2.2*100)+'%'+(api.dark(p)?' • Blackout':' • '+Math.ceil(5-r.t%8)+'s safe'):'W/S climb • A/D across • '+p.altitude+' m'
    target(r,p,'Window '+(r.n+1)+'/2 • '+hint)
  }
  function build(r,host,grounded){
    for(const o of [...r.crates]){
      if(dist(o,bank)>1.55||o.tumble.lift>.4||o.rigid.getLinearVelocity().length()>3.5)continue
      removeCrate(o)
      r.crates.splice(r.crates.indexOf(o),1)
      r.n++
      spanPlaced=r.n
      showDeck(restored()?3:r.n)
      fx.burst(bank,.6,mint)
      api.impact()
    }
    if(r.n<3)return target(r,bank,'Pontoons '+r.n+'/3 • Push or hold U to pull crates onto gold pad')
    if(!host.hero||level(host)>.3||Math.abs(host.x-bank.x)>2||host.z<bank.z-2)r.crossing=false
    else if(grounded&&dist(host,bank)<1.8)r.crossing=true
    if(grounded&&r.crossing&&dist(host,exit)<1.8)return finish()
    target(r,r.crossing?exit:bank,r.crossing?'Walk across to the green landing':'On foot as Vale • Start at the gold pad')
  }
  function chase(r,dt,host){
    const a=r.t*.55
    const p={x:39+11*Math.cos(a),z:canal(39)+3*Math.sin(a),altitude:r.n===1?4:8}
    r.signal.position.set(p.x,p.altitude,p.z)
    r.signal.rotation.y=a
    const close=dist(host,p)<4&&Math.abs(host.altitude-p.altitude)<1.25
    if(close)r.progress+=dt
    if(r.progress>=2.5){
      if(++r.n===3)return finish()
      r.progress=0
      api.say(r.n===1?'Signal diving. Let the boost wear off.':'Last packet. Climb with G!')
    }
    target(r,p,'Packet '+(r.n+1)+'/3 • '+Math.floor(r.progress*40)+'% • '+(dist(host,p)>4?'Close to 4 m':close?'Linked':'Match height')+' • '+(r.n===1?'Coast at 4 m':'G rise to 8 m'))
  }
  function evacuation(r,dt,host){
    const d=r.line.driver
    const station=r.line.stops[r.n?3:1]
    if((r.seconds-=dt)<=0)return fail('Line closed')
    if(d.doors>0&&Math.abs(d.x-station.x)<.1){
      if(r.n)return finish()
      r.n=1
      api.say('Everyone aboard. Head east to Ruby Pier.')
      return
    }
    const delta=station.x-host.x
    const cmd=Math.abs(delta)<=3&&Math.abs(d.speed)<=1.5?'E open doors':
      Math.abs(delta)<3+d.speed*d.speed/44?'Hold Space now':(delta<0?'A west':'D east')+' • Space brake'
    target(r,{x:station.x,z:r.line.z,altitude:r.line.height},station.name+' • '+Math.ceil(r.seconds)+'s • '+cmd)
  }
  function relaySite(r){
    r.plate={x:20.6,z:52}
    r.launch={x:20,z:49}
    r.roof={x:26,z:48.6,altitude:roofBelow(26,48.6,100,0).top}
    r.switch=pad(root,r.plate,1.3,amber)
    r.lights=[]
    for(let i=0;i<4;i++)r.lights.push(box(r.switch,i*.51-.765,.02,0,.4,.06,1.6,steel))
    r.mark=pad(root,r.launch,1,mint)
    r.mark.visible=false
    const terminal=group(root,r.roof.x+.95,r.roof.altitude,r.roof.z-1.6)
    box(terminal,0,.64,0,1.1,1.28,.8,ink)
    box(terminal,0,1.32,0,1.3,.16,1,steel)
    box(terminal,0,2.1,0,.11,1.65,.11,steel)
    r.beacon=box(terminal,0,3,0,.35,.35,.35,red)
    for(const s of [-1,1])box(terminal,s*.5,.86,0,.16,.46,.88,amber)
  }
  function atRelay(o,r){
    return dist(o,r.roof)<3.15&&Math.abs(level(o)-r.roof.altitude)<.2
  }
  function relay(r,dt,host,ride,inside,jump){
    const {hero,cars}=api
    if(inside)return target(r,r.plate,'Go outside')
    if(!r.power){
      const onSwitch=o=>o.rigid.isActive()&&dist(o,r.plate)<1.55&&level(o)<.2&&
        !o.flying&&!o.hop&&!(o.tumble?.lift>.12)&&o.rigid.getLinearVelocity().length()<1
      const weighted=props.some(onSwitch)||cars.some(onSwitch)
      r.progress=weighted?Math.min(1,r.progress+dt):0
      r.lights.forEach((lamp,i)=>lamp.material=paints.get(i<r.progress*4?mint:steel))
      if(r.progress<1)return target(r,r.plate,weighted?'Charging • '+Math.floor(r.progress*100)+'%':'Hold U to tow a crate onto gold • Or park a car there')
      r.power=true
      r.beacon.material=paints.get(mint)
      fx.burst(r.plate,.35,mint)
      api.say('Relay charged. Borrow the Roller. The roof lock needs your own hand.')
    }
    if(host===r.bot&&host.carrying){
      if(host.air)r.launched=true
      if(atRelay(host,r)&&!host.air){
        r.delivered=true
        return target(r,r.roof,'Landed • R return to Vale • E transmit')
      }
      r.mark.visible=!host.air
      if(!host.air&&dist(host,r.launch)>2.7&&host.altitude<1)
        return target(r,r.launch,'Drive Vale to the mint launch square')
      return target(r,r.roof,host.air?'Steer over the beacon • Release movement to brake':'Space high jump • Steer toward the roof')
    }
    r.mark.visible=false
    if(r.launched&&hero.upper&&atRelay(hero,r))r.delivered=true
    if(r.delivered&&atRelay(hero,r))return target(r,r.roof,host===hero?'E transmit the flood warning':'R return to Vale')
    if(r.launched&&host===hero&&jump)return target(r,r.roof,'Steer Vale onto the relay roof')
    if(host===r.bot)return target(r,hero,'Drive up to Vale • U secure passenger')
    target(r,r.bot,ride?'F exit at the marker':host.machine?'R to release':'E link the marked Roller')
  }
  function tick(dt){
    if(restock && dist(api.state().host,bank)>55 && spanStorage.every(p=>!api.visible(p,.7,2) &&
      !props.some(o=>dist(o,p)<1.9)&&!api.cars.some(c=>dist(c,p)<2.8)))stockSpan()
    if(!run)return
    const r=run,{host,ride,inside,grounded,held,busy,jump}=api.state()
    if(busy)return fail('Contract interrupted')
    if(r.id==='lift')return relay(r,dt,host,ride,inside,jump)
    const linked=r.id==='rail'?host.rail===r.line:host===r.bot
    if(r.bot&&!linked){
      if(r.started&&(r.id==='grid'||r.id==='rail'))return fail('Control link lost')
      const instruction=inside?'Go outside':ride?'F to exit':host.machine?'R to release':'Approach • E link '+r.bot.role
      return target(r,r.bot,instruction)
    }
    if(inside||ride)r.crossing=false
    if(inside||ride)return target(r,r.target||bank,inside?'Go outside':'F exit at the marker')
    r.started=true
    r.t+=dt
    if(r.id==='grid'){
      if(api.dark(r.bot))return fail('Clinic power offline')
      defend(r,dt)
    }
    if(r.id==='glass')listen(r,dt,host,held)
    if(r.id==='span')build(r,host,grounded)
    if(r.id==='echo')chase(r,dt,host)
    if(r.id==='rail')evacuation(r,dt,host)
  }
  const crossing=()=>restored()||spanPlaced===3
  const supports=(x,z)=>crossing()&&onSpan(x,z)&&clear(x,z,.48,true)
  function checkpoint(){
    if(!run)return null
    const {entry,contract,title}=run
    return {point:entry,label:title,resume:()=>start(contract,true)}
  }
  return {open,stop,tick,action,hit,checkpoint,current:()=>run,supports,
    crossing:()=>crossing()?supports:null,
    pick(pick){if(run)for(const e of run.enemies)pick(e.g)}
  }
}
