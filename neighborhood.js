import {dist,robotModel} from './world.js'
import {level} from './layout.js'
import {outageAt} from './life.js'
import {tableGames} from './tableGames.js'

// Only the ledger persists. Route markers, visitors and getaway vehicles refer to live actors.
export function neighborhood(data, api) {
  const {menu,tip,pay,save,earn,panel,radio,den,club,arcade,circuit,precinct,clinic}=api
  const s=data.block={clock:0,bank:0,shares:0,cred:0,stock:0,till:0,trust:0,strength:0,
    rest:0,coffee:0,nextDate:0,heists:0,arcadeStock:0,arcadeTill:0,signalShares:0,washUntil:0,...data.block}
  for(const key of ['clock','bank','shares','cred','stock','till','trust','strength','rest','coffee','nextDate','heists','arcadeStock','arcadeTill','signalShares','washUntil'])
    if(!Number.isFinite(s[key])||s[key]<0)s[key]=0
  s.taxi=s.taxi===true
  if(!s.home)s.rest=s.coffee=0
  let nix,route,car,crew,meeting=false,deadline=0
  const price=()=>Math.max(12,86+Math.round(13*Math.sin(Math.floor(s.clock/35)*1.7))+data.chapter*4-api.outages()*11-s.heists*3)
  const news=()=>api.outages()? 'Rolling outages. Grid shares fell as repair crews moved in.'
    : s.heists?'The precinct payroll tapes are public. Night shift families are filing for back pay.'
    : data.jade?data.jade.step===20?'Vex-9 has retaken the Spire. Scrap dealers are repricing stock.':
      data.jade.step>=12?'Metro-Security reports a breach at the Precinct 4 evidence vault.':
      data.jade.step>=8?'Big Torq has lost an arm. The Piston-Heads have gone quiet.':
      'Crimson Circuit denies reports of a surviving Ghost-Drive at the Foundry Docks.'
    : data.ending?'The last transmission from Karaoke is playing on every station.'
    : ['A bounty on borrowed bodies has emptied the evening trains.','Night Crew is looking for a red courier.','A courier has surfaced with a recording from the furnace.','Circuit confirms several voices share the same family code.','The precinct archive has opened. A broadcast is expected tonight.'][data.chapter]
  const gain=n=>{s.cred=Math.min(100,s.cred+n+(s.rest>s.clock?1:0));save()}
  const tables=tableGames({menu,panel,pay,earn,tip,gain})
  const signalPrice=()=>Math.max(14,72+Math.round(11*Math.cos(s.clock/21))+s.heists*7+(data.jade?.step||0)*2+api.outages()*8)
  function tick(dt){
    const was=Math.floor(s.clock/90)
    s.clock+=dt
    if(Math.floor(s.clock/90)!==was){
      if(s.business && s.stock && !outageAt(club)){
        s.stock--
        s.till+=95
        tip('Last Call • ₡95 in the till • '+s.stock+' supplies')
      }
      if(s.arcadeOwned && s.arcadeStock && !outageAt(arcade)){
        s.arcadeStock--
        s.arcadeTill+=125
        tip('Arcade • ₡125 in the till')
      }
      save()
    }
    if(deadline && s.clock>deadline){cancel();tip('The ledger erased itself • Contract lost')}
  }
  function bank(){
    const quote=price()
    menu('Union  /  ₡'+data.cash,'Deposit  ₡'+s.bank+'   •   Grid  ₡'+quote+' × '+s.shares+
      '<br>Quotes move every 35s. Blackouts and leaked payrolls lower the price. Deposits survive recovery fees.',[
      ['Deposit ₡100',()=>pay(100,()=>{s.bank+=100;bank()})],
      ...(s.bank>=100?[['Withdraw ₡100',()=>{s.bank-=100;data.cash+=100;save();bank()}]]:[]),
      ['Buy one share',()=>pay(quote,()=>{s.shares++;bank()})],
      ...(s.shares?[['Sell one share',()=>{s.shares--;data.cash+=quote;save();bank()}]]:[]),
      ['Signal chips • ₡'+signalPrice(),signalMarket],
      ['Neighborhood',open],
    ],'phone')
  }
  function signalMarket(){
    const quote=signalPrice()
    menu('Union  /  Signal chips','₡'+quote+' per chip • Owned '+s.signalShares+
      '<br>Repair demand rises during blackouts. Major breaches and the leaked payroll also move this market.',[
      ['Buy one chip',()=>pay(quote,()=>{s.signalShares++;signalMarket()})],
      ...(s.signalShares?[['Sell one chip',()=>{s.signalShares--;earn(quote);signalMarket()}]]:[]),
    ],'phone',null,bank)
  }
  function arcadeBusiness(){
    menu('Arcade  /  Operator',s.arcadeOwned?'Parts '+s.arcadeStock+' / 5 • Till ₡'+s.arcadeTill+
      '<br>Each 90-second shift earns ₡125 when the arcade has parts and power.':'Buy the arcade for ₡1,200. Includes two parts crates.',s.arcadeOwned?[
      ...(s.arcadeTill?[['Collect ₡'+s.arcadeTill,()=>{const cash=s.arcadeTill;s.arcadeTill=0;earn(cash)}]]:[]),
      ...(s.arcadeStock<5?[['Deliver spare boards • ₡210',()=>begin('arcadeSupply')]]:[]),
    ]:[['Buy arcade • ₡1,200',()=>pay(1200,()=>{s.arcadeOwned=true;s.arcadeStock=2;arcadeBusiness()})]],'phone',null,()=>open('Money & property'))
  }
  function go(site,name,stage){
    route={x:site.x,z:site.z,name,stage,local:true}
    api.track(route)
    tip(name)
  }
  function cancel(){
    api.untrack(route)
    route=car=crew=null
    deadline=0
    meeting=false
  }
  function begin(stage){
    if(stage==='arcadeSupply'&&!s.arcadeOwned)return tip('Buy the arcade first')
    if(stage==='supply'&&!s.business)return tip('Buy the nightclub first')
    if(route || api.busy())return tip('Finish or cancel the current job first')
    if(stage==='supply')go(arcade,'Load sound boards outside Arcade','supply')
    if(stage==='arcadeSupply')go(den,'Load spare boards at the garage','arcadeSupply')
    if(stage==='spar')go(den,'Exit the garage • Spar outside','spar')
    if(stage==='date')go(club,'Meet Nix inside Karaoke • right booth','date')
    if(stage==='scout')go(circuit,'Scout the payroll terminal outside Circuit','scout')
  }
  function business(){
    menu('Last Call  /  Karaoke',s.business?'Supplies  '+s.stock+' / 5   •   Till  ₡'+s.till+
      '<br>Every 90s the club spends one supply to earn ₡95 while the grid is up.':
      'Buy the late shift at Karaoke. The first three crates are included. Drive Arcade supplies here to restock.',
      s.business?[
        ...(s.till?[['Collect ₡'+s.till,()=>{const n=s.till;s.till=0;earn(n)}]]:[]),
        ...(s.stock<5?[['Supply run  /  ₡175',()=>begin('supply')]]:[]),
        ['Neighborhood',open],
      ]:[['Buy nightclub  /  ₡800',()=>pay(800,()=>{s.business=true;s.stock=3;business()})]],'phone')
  }
  function cityNet(){
    menu('CityNet  /  Local pages','Public links from the district mesh. Select a venue to mark its door.',[
      ['KAIRO FM • Latest bulletin',()=>menu('CityNet  /  Kairo FM',news(),[], 'phone',null,cityNet)],
      ['Union • Market & bank',bank],
      ['Arcade • Cabinets, lanes and courts',()=>api.track({...arcade,name:'Arcade • Games corner'})],
      ['Karaoke • Night shift',()=>api.track({...club,name:'Karaoke • Right booth'})],
      ['Clinic • Chassis services',()=>api.track({...clinic,name:'Clinic • Neural socket'})],
    ],'phone',null,open)
  }
  function open(section,back=null){
    const summary='Street cred '+s.cred+'/100 · ₡'+data.cash
    const pages={
      'Jobs & friends':[
        ['Payroll  /  ₡1,500',()=>menu('Missing hours','Nix found your sister’s name on a payroll filed six months after her death. Scout Circuit, recruit a contact, park a getaway car at the precinct and steal the original. Lose pursuit before the tape expires.',[['Accept',()=>begin('scout')]],'phone',null,()=>open('Jobs & friends'))],
        ['Nix  /  '+(s.partner?'Partner':s.trust?'Friend':'Meet at Karaoke'),()=>begin('date')],
        ['Karaoke  /  Darts & cards',()=>api.track({...club,name:'Karaoke • inside right booth'})],
      ],
      'Money & property':[
        ['Last Call nightclub',business,['radio',s.business?'Collect earnings or resupply':'Buy for ₡800']],
        ['Union  /  Banking & shares',bank],
        ['Arcade business',arcadeBusiness,['play',s.arcadeOwned?'Collect earnings or resupply':'Buy for ₡1,200']],
        [s.home?'Find apartment':'Find garage housing counter',
          ()=>api.track({...den,name:data.jade?'Wrench-Monkey’s Loft':'Night Crew  /  Loft'}),
          ['home',s.home?'Take the lift beside the gym':'Ask at the garage counter to buy the loft']],
      ],
      'Local services':[
        ['Clinic  /  Implants',()=>api.track({...clinic,name:'Clinic • implants at counter'})],
        ...(!s.taxi?[['Buy Night Cab  /  ₡650',api.buyTaxi]]:[]),
        ['Vehicle market',api.fleet],
        ['CityNet  /  Local pages',cityNet],
      ],
      'Save & photo':[
        ['Save progress',()=>{save();tip('Progress saved • Active street jobs are temporary')}],
        ['Photo mode  /  F2',api.photo],
      ],
    }
    if(typeof section==='string' && Object.hasOwn(pages,section))
      return menu(section,summary,pages[section],'phone',null,()=>open('',back))
    menu('The Block',summary+'<br>'+news(),[
      ...(route?[[route.name,()=>api.track(route)],['Cancel local job',cancel]]:[]),
      ...Object.keys(pages).map(page=>[page,()=>open(page,back),
        page==='Money & property'?['home','Housing, business ownership and banking']:undefined]),
    ],'phone',null,back)
  }
  function finish(sum,cred){
    cancel()
    gain(cred)
    earn(sum)
  }
  function entry(){
    const {host,heat,disguised,ride}=api.state()
    if(ride)return tip('Park here and leave the car')
    if(!car || dist(car,precinct)>13)return go(precinct,'Park a getaway car at the precinct','park')
    const dark=outageAt(precinct)
    const clean=!heat && (dark || disguised || host.role==='Scout' || Math.floor(s.clock%10)>=7)
    const opts=[
      ['Slip past the scanner',()=>clean?steal():tip('Scanner active • Try the last three seconds or use a Scout')],
      ['Override payroll lock',()=>dark || host.role==='Engineer'?steal():tip('Link an Engineer or cut district power')],
      ...(crew==='Nix'?[['Ask Nix to vouch for you',steal]]:[]),
      ['Confront the collectors',()=>api.fight(()=>{api.crime(23);steal()})],
    ]
    menu('The ledger', '“Clock out, Vale.” The reader opens a file on you. Your sister has signed every shift.'+
      '<br>Scanner  '+(clean?'CLEAR':'ACTIVE')+'   •   '+crew+' on comms',opts,'phone')
  }
  function steal(){
    if(route?.stage!=='entry')return
    deadline=s.clock+(crew==='Sol'?180:120)
    go(den,'Escape in the marked car • lose police • Night Crew','escape')
    radio.play(null,['NIX','That signature is a loop. Someone’s collecting a dead woman’s wages. Bring the original.'])
  }
  function street(p,run){
    if(!route || route.stage==='date' || level(p)>1.3 || api.busy())return ''
    const {ride,heat}=api.state()
    if(route.stage==='escape' && ride!==car)return ''
    if(dist(p,route)>(ride?9:4.5))return ''
    const stage=route.stage
    if(run)switch(stage){
      case 'spar':
        if(ride||heat)return tip('Spar on foot with no active pursuit')
        api.spar(()=>{s.strength=Math.min(5,s.strength+1);gain(1);tip('Sparring complete • Fitness '+s.strength+'/5')})
        if(api.sparring())cancel()
        break
      case 'arcadeSupply':
        if(!ride||ride.flying||Math.abs(ride.speed)>2)return tip('Stop a ground vehicle here to load spare boards')
        car=ride
        go(arcade,'Deliver spare boards to the Arcade','arcadeDeliver')
        break
      case 'arcadeDeliver':
        if(ride!==car||Math.abs(ride.speed)>2)return tip('Stop the loaded vehicle here')
        s.arcadeStock=5
        finish(210,2)
        break
      case 'supply':
        if(!ride)return tip('Bring a vehicle to carry the sound boards')
        car=ride
        go(club,'Deliver the sound boards to Karaoke','deliver')
        break
      case 'deliver':
        if(ride!==car)return tip('Bring the loaded vehicle')
        s.stock=5
        finish(175,2)
        break
      case 'scout':
        menu('Payroll  /  Hire crew','Sol keeps the tape alive for 180s. Nix can talk you through the gate with 120s to escape.',[
          ['Sol  /  15% cut',()=>hire('Sol')],
          ...(s.trust?[['Nix  /  25% cut',()=>hire('Nix')]]:[]),
        ],'phone')
        break
      case 'park':
        if(!ride || Math.abs(ride.speed)>2 || ride.flying)return tip('Stop a ground vehicle here')
        car=ride
        go(precinct,'Exit car • reach the scanner','entry')
        break
      case 'entry':entry();break
      case 'escape':
        if(heat)return tip('Lose pursuit first')
        s.heists++
        finish(crew==='Nix'?1125:1275,5)
        if(s.heists===1)api.insert('Missing hours',[
          ['NIX • RADIO','That account is still drawing wages. Look at the last withdrawal.','reel'],
          ['VALE','A repair cell, two microphones and the rent on a booth at Karaoke.','home'],
          ['LUMEN • TAPE','I paid up through Thursday, Vale. Please come sing with me.','reel'],
        ],()=>radio.play(null,['KAIRO FM',news()]))
        else radio.play(null,['KAIRO FM',news()])
        break
    }
    return stage==='entry'?'Payroll scanner • '+(Math.floor(s.clock%10)>=7?'OPEN':'opens in '+(7-Math.floor(s.clock%10))+'s'):stage==='escape'?'Deliver payroll':route?.name||''
  }
  function hire(name){
    crew=name
    go(precinct,'Park a getaway car at the precinct','park')
  }
  function visitor(room,t){
    if(!meeting && route?.stage!=='date'){
      nix?.removeFromParent()
      return
    }
    nix??=robotModel('Resident',3)
    if(nix.parent!==room){
      const clerk=room.children.at(-1)
      room.add(nix)
      room.add(clerk)
      nix.position.set(3.63*room.userData.plan.side,-.23,2.88)
      nix.rotation.y=0
      for(const i of [1,3]){
        nix.children[i].rotation.x=1.5
        nix.children[i].children[1].rotation.x=-1.5
      }
    }
    nix.children[5].rotation.y=.3*Math.sin(t)
    nix.children[4].rotation.x=1.2+.22*Math.sin(t*2)
  }
  function booth(){
    if(route?.stage==='date'){
      cancel()
      meeting=true
    }
    const dialogue=s.partner?'You kept the chipped mug. Good. I brought the other one.':s.trust?'You still owe me a rematch. And maybe a real date?':'I used to do payroll. Then the dead started turning up for overtime.'
    menu(meeting?'Nix  /  Trust '+s.trust:'Karaoke  /  Back booth',meeting?dialogue:'Darts is free. Cards are played for city credits.',[
      ...(meeting?[
        [s.trust && !s.partner?'Go on a date  /  ₡45':'Share a meal  /  ₡45',()=>{
          if(s.nextDate>s.clock)return tip('Nix is on shift for '+Math.ceil(s.nextDate-s.clock)+'s')
          pay(45,()=>{
            if(s.trust)s.partner=true
            s.trust++;s.nextDate=s.clock+120;meeting=false
            gain(2);api.heal()
            tip(s.partner?'Nix • See you at the loft':'Nix can now get you through the precinct gate')
          })
        }],
      ]:[]),
      ['Darts  /  Three throws',()=>timing(false)],
      ['Blackjack  /  ₡50',()=>pay(50,cards)],
      ['Pool',()=>tables.play('Pool',booth,meeting)],
      ['Back-room casino',()=>tables.casino(booth)],
      ['Street-race wagers',api.wager],
      ...(meeting?[['Bowling with Nix',()=>tables.play('Bowling',booth,true)]]:[]),
    ],'phone')
  }
  function cards(){
    const deck=Array.from({length:52},(_,i)=>Math.min(i%13+1,10))
    const draw=()=>deck.splice(Math.floor(Math.random()*deck.length),1)[0]
    const score=a=>{const n=a.reduce((v,k)=>v+k,0);return n+(n<=11&&a.includes(1)?10:0)}
    const hand=[draw(),draw()],dealer=[draw(),draw()]
    function play(done=false){
      done=done||score(hand)>=21
      if(done){
        while(score(dealer)<17)dealer.push(draw())
        const n=score(hand),m=score(dealer)
        const payout=n>21?0:m>21||n>m?100:m===n?50:0
        data.cash+=payout;save()
        return menu(payout===100?'You win':payout?'Push':'Dealer wins','You '+n+'   /   Dealer '+m+'   •   Returned ₡'+payout,[['Booth',booth]],'phone')
      }
      menu('Blackjack','You   '+hand.join(' + ')+'   =   '+score(hand)+'<br>Dealer   '+dealer[0]+' + ?   •   Leaving forfeits the stake.',[
        ['Hit',()=>{hand.push(draw());play()}],['Stand',()=>play(true)],
      ],'phone')
    }
    play()
  }
  function timing(gym,round=1,total=0){
    let pos=0,elapsed=0
    menu(gym?'Bench press':'Darts','Stop the marker in the center.   '+round+' / 3   •   '+total+' points<div id="beat"><i id="needle"></i></div>',[
      [gym?'Lift':'Throw',()=>{
        const points=total+Math.round(10*(1-Math.abs(pos-.5)*2))
        if(round<3)return timing(gym,round+1,points)
        if(points<21)return tip(points+'/30 • Reach 21 to win')
        if(gym){s.strength=Math.min(5,s.strength+1);save();tip('Fitness '+s.strength+'/5 • Stronger strikes')}
        else {gain(1);earn(65)}
      }],
    ],'phone')
    panel.tick=dt=>{
      elapsed+=dt
      pos=1-Math.abs(1-(elapsed*(.8+round*.23))%2)
      document.getElementById('needle').style.left=pos*100+'%'
    }
  }
  function home(){
    const title=data.jade?'Wrench-Monkey’s Loft':'Night Crew  /  Loft'
    if(!s.home)return menu(title,'Private bunk, clothes, coffee and a news screen upstairs. Use the lift beside the gym.',[
      ['Buy loft  /  ₡350',()=>pay(350,()=>{s.home=true;api.furnished();tip('Loft unlocked • Take the lift')})],
    ],'phone')
    menu(title,'Sleep for 90 city seconds to restore both bars and earn bonus street cred for three minutes.',[
      ['Sleep and save',()=>{
        if(api.busy()||api.state().heat||route)return tip('Finish work and lose police before sleeping')
        tick(90);s.rest=s.clock+180;api.heal();save();tip('Rested • Bonus cred for 180s')
      }],
      ['Wardrobe',api.wardrobe],
      ['Watch Kairo FM',()=>radio.play(null,['KAIRO FM',news()])],
      ...(s.partner?[['Invite Nix over',()=>{s.coffee=s.clock+180;radio.play(null,['NIX','I made the strong stuff. Tell me what you remember about her.']);save()}]]:[]),
    ],'phone')
  }
  function gym(){
    menu('Garage  /  Training','Fitness '+s.strength+'/5 • Strength improves close strikes.',[
      ['Bench press',()=>timing(true)],
      ['Balance drill',()=>tables.yoga(gym)],
      ['Sparring',()=>begin('spar')],
    ],'phone')
  }
  function leisure(){
    menu('Arcade  /  Games corner','Pick a lane or play the putting course.',[
      ['Bowling',()=>tables.play('Bowling',leisure)],
      ['Mini golf',()=>tables.play('Golf',leisure)],
      ['Tennis',()=>tables.tennis(leisure)],
    ],'phone')
  }
  function shower(){
    if(!s.home)return home()
    if(s.washUntil>s.clock)return tip('Coolant rinse ready in '+Math.ceil(s.washUntil-s.clock)+'s')
    s.washUntil=s.clock+120
    api.clean()
    save()
    tip('Coolant rinse • Hull restored')
  }
  function indoor(inside,host,x,run){
    let label,fn
    if(inside===den && host.altitude>0 && x>11 && host.z< -3.1){label='Loft • '+(s.home?'rest and wardrobe':'purchase');fn=home}
    if(inside===den && host.altitude>0 && x>13 && Math.abs(host.z)<1.45){
      label=s.home?'Coffee • faster link recharge':'Loft • purchase'
      fn=()=>{if(!s.home)return home();s.coffee=s.clock+120;save();tip('Coffee • +1 link/s for 120s')}
    }
    if(inside===den && s.home && host.altitude>0 && Math.hypot(x-11.62,host.z-2.13)<1.25){
      label='Pet Fuse';fn=api.pet
    }
    if(inside===den && host.altitude>0 && x>13 && host.z>2){
      label='Coolant shower';fn=shower
    }
    if(inside===den && host.altitude>0 && x<11.9 && x>10.9 && host.z<-4){
      label='Weapon rack & locker';fn=()=>s.home?api.locker():home()
    }
    if(inside===arcade && !host.altitude && Math.hypot(x-5.8,host.z-2.7)<1.9){label='Bowling, golf & tennis';fn=leisure}
    if(inside===den && !host.altitude && Math.hypot(x-5.5,host.z-2)<2.35){label='Gym • bench, balance & sparring';fn=gym}
    if(inside.id===6 && !host.altitude && Math.hypot(x-4.6,host.z-2.7)<2.25){label=route?.stage==='date'?'Meet Nix':'Darts, pool & casino';fn=booth}
    if(!fn)return ''
    if(run)fn()
    return label
  }
  return {open,cityNet,street,indoor,home,tick,gain,cancel,news,begin,bank,business,visitor,
    leave(){meeting=false},
    get route(){return route},
    get vehicle(){return car},
    remaining:()=>deadline?Math.ceil(deadline-s.clock):0}
}
