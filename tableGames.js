const red = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const pick = (n, random) => Math.floor(random()*n)
const rankNames = ['2','3','4','5','6','7','8','9','10','J','Q','K','A']
const suits = ['♣','♦','♥','♠']

export function pokerRank(hand) {
  const values = hand.map(card=>card%13).sort((a,b)=>a-b)
  const count = new Map()
  for (const value of values) count.set(value,(count.get(value)||0)+1)
  const groups = [...count.values()].sort((a,b)=>b-a)
  const flush = hand.every(card=>Math.floor(card/13)===Math.floor(hand[0]/13))
  const straight = count.size===5 && (values[4]-values[0]===4 || values.join(',')==='0,1,2,3,12')
  if (flush && straight) return 8
  if (groups[0]===4) return 7
  if (groups[0]===3 && groups[1]===2) return 6
  if (flush) return 5
  if (straight) return 4
  if (groups[0]===3) return 3
  if (groups[1]===2) return 2
  return groups[0]===2 && values.some(v=>v>=9 && count.get(v)===2) ? 1 : 0
}

export function tableGames({menu,panel,pay,earn,tip,gain,random=Math.random}) {
  const stake = 50
  function casino(back) {
    menu('Back room','All tables use city credits. The stake is collected when the round starts.',[
      ['Roulette',()=>roulette(back)],
      ['Five-card draw',()=>pay(stake,()=>poker(back))],
      ['Slots',()=>pay(stake,()=>slots(back))],
    ],'phone',null,back)
  }
  function result(title,body,credits,back) {
    if(credits)earn(credits)
    menu(title,body+'<br>Returned ₡'+credits,[['Back room',()=>casino(back)]],'phone',null,back)
  }
  function roulette(back) {
    const colors=['Red','Black','Green']
    menu('Roulette','₡50 per spin • Red and black return double. Zero returns 36 times your stake.',colors.map(color=>[
      color+' • ₡50',()=>pay(stake,()=>{
        const n=pick(37,random)
        const landed=n===0?'Green':red.has(n)?'Red':'Black'
        result(n===0?'Zero':landed+' '+n,landed+' • Wager '+color,landed===color?stake*(n===0?36:2):0,back)
      })
    ]),'phone',null,()=>casino(back))
  }
  function slots(back) {
    const symbols=['Gear','Chip','Piston','Jade']
    const reels=Array.from({length:3},()=>pick(symbols.length,random))
    const triple=reels.every(r=>r===reels[0])
    const credits=triple?stake*(reels[0]===3?24:12):reels.filter(r=>r===3).length>=2?stake*2:0
    result('Slots',reels.map(i=>symbols[i]).join('  /  '),credits,back)
  }
  function poker(back) {
    const deck=Array.from({length:52},(_,i)=>i)
    const draw=()=>deck.splice(pick(deck.length,random),1)[0]
    const hand=Array.from({length:5},draw)
    const held=new Set()
    const label=card=>rankNames[card%13]+suits[Math.floor(card/13)]
    const names=['High card or low pair','Jacks or better','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush']
    function show(){
      const options=hand.map((card,i)=>[label(card)+(held.has(i)?' • Held':' • Exchange'),()=>{
        if(held.has(i))held.delete(i);else held.add(i)
        show()
      }])
      options.push(['Draw once',()=>{
        const resultHand=hand.map((card,i)=>held.has(i)?card:draw())
        const rank=pokerRank(resultHand)
        result(names[rank],resultHand.map(label).join('  '),stake*[0,1,2,3,4,6,9,25,50][rank],back)
      }])
      menu('Five-card draw','Hold any cards, then draw once. Leaving forfeits the ₡50 stake.',options,'phone')
    }
    show()
  }

  const courses={
    Pool:{title:'Pool',shots:5,start:[65,90],balls:[[220,87],[234,80],[234,98],[247,89]],
      holes:[[13,13],[160,12],[307,13],[13,167],[160,168],[307,167]],radius:7,goal:3,drag:.985},
    Bowling:{title:'Bowling',shots:2,start:[32,90],balls:[[252,90],[266,83],[266,97],[280,76],[280,90],[280,104]],
      holes:[],radius:7,goal:5,drag:.986},
    Golf:{title:'Mini golf',shots:4,start:[40,133],balls:[],holes:[[277,40]],radius:5,goal:1,drag:.983},
  }
  function play(kind,back,companion=false) {
    const c=courses[kind]
    const cue={x:c.start[0],y:c.start[1],vx:0,vy:0}
    const balls=c.balls.map(([x,y])=>({x,y,vx:0,vy:0}))
    const obstacles=kind==='Golf'?[{x:155,y:24,w:14,h:112},{x:226,y:94,w:12,h:70}]:[]
    let shots=0,score=0,angle=0,power=2,rolling=false,elapsed=0,slice=0
    function render() {
      const canvas=document.getElementById('table-game')
      const ctx=canvas?.getContext?.('2d')
      if(!ctx)return
      ctx.fillStyle=kind==='Bowling'?'#9c7351':'#284c44'
      ctx.fillRect(0,0,320,180)
      ctx.strokeStyle='#c9a981'
      ctx.strokeRect(4,4,312,172)
      ctx.fillStyle='#182829'
      for(const o of obstacles)ctx.fillRect(o.x,o.y,o.w,o.h)
      for(const [x,y] of c.holes){ctx.beginPath();ctx.arc(x,y,10,0,2*Math.PI);ctx.fill()}
      for(const o of [cue,...balls]){
        if(o.out)continue
        ctx.fillStyle=o===cue?'#efe4cd':kind==='Bowling'?'#cab69a':'#d18b53'
        ctx.beginPath();ctx.arc(o.x,o.y,c.radius,0,2*Math.PI);ctx.fill()
      }
      if(!rolling){
        ctx.strokeStyle='#fff0c8'
        ctx.beginPath();ctx.moveTo(cue.x,cue.y)
        ctx.lineTo(cue.x+Math.cos(angle)*(23+power*9),cue.y+Math.sin(angle)*(23+power*9));ctx.stroke()
      }
    }
    function step() {
      const inPlay=[cue,...balls].filter(o=>!o.out)
      for(const o of inPlay){
        const x=o.x,y=o.y
        o.x+=o.vx;o.y+=o.vy
        for(const wall of obstacles){
          if(o.x<wall.x-c.radius||o.x>wall.x+wall.w+c.radius||o.y<wall.y-c.radius||o.y>wall.y+wall.h+c.radius)continue
          if(x<wall.x||x>wall.x+wall.w){o.x=x;o.vx*=-.79}
          else{o.y=y;o.vy*=-.79}
        }
        if(c.holes.some(([x,y])=>Math.hypot(o.x-x,o.y-y)<(kind==='Golf'?10:13))){
          if(o!==cue||kind==='Golf')score++
          o.out=true
          continue
        }
        if(kind==='Bowling'&&o!==cue&&o.x>=307){o.out=true;if(!o.hit)score++;continue}
        if(o.x<c.radius||o.x>320-c.radius){o.x=Math.max(c.radius,Math.min(320-c.radius,o.x));o.vx*=-.72}
        if(o.y<c.radius||o.y>180-c.radius){o.y=Math.max(c.radius,Math.min(180-c.radius,o.y));o.vy*=-.72}
        o.vx*=c.drag;o.vy*=c.drag
      }
      for(let i=0;i<inPlay.length;i++)for(let j=i+1;j<inPlay.length;j++){
        const a=inPlay[i],b=inPlay[j]
        if(a.out||b.out)continue
        const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
        if(d<.001||d>=2*c.radius)continue
        const x=dx/d,y=dy/d,shift=c.radius-d/2
        a.x-=x*shift;a.y-=y*shift;b.x+=x*shift;b.y+=y*shift
        const speed=(a.vx-b.vx)*x+(a.vy-b.vy)*y
        if(speed<=0)continue
        a.vx-=speed*x;a.vy-=speed*y;b.vx+=speed*x;b.vy+=speed*y
        if(kind==='Bowling'&&b!==cue&&speed>1.3&&!b.hit){b.hit=true;score++}
      }
    }
    function shoot() {
      if(rolling)return
      shots++;rolling=true;elapsed=slice=0
      cue.vx=Math.cos(angle)*(1.6+power*1.6);cue.vy=Math.sin(angle)*(1.6+power*1.6)
      show()
    }
    function show(){
      const done=!rolling&&(score>=c.goal||shots>=c.shots)
      if(done){
        const won=score>=c.goal
        if(won){gain(1);earn(65)}
        return menu(c.title,score+' / '+c.goal+(won?' • Challenge clear':' • Try a different line'),
          [['Replay',()=>play(kind,back,companion)],['Return',back]],'phone',null,back)
      }
      menu(c.title,(companion?'Nix is keeping score. ':'')+score+' / '+c.goal+' • '+shots+' / '+c.shots+' shots'+
        '<br><canvas id="table-game" width="320" height="180" style="width:100%;max-width:480px;image-rendering:pixelated" aria-label="Playing surface"></canvas>',
        rolling?[]:[
          ['Aim left',()=>{angle-=.10;show()}],['Aim right',()=>{angle+=.10;show()}],
          ['Power '+(power+1)+'/5',()=>{power=(power+1)%5;show()}],['Take shot',shoot]
        ],'phone',null,back)
      render()
      if(!rolling)return
      panel.tick=dt=>{
        elapsed+=dt;slice+=dt
        while(slice>=1/120){step();slice-=1/120}
        render()
        if(elapsed<1 || (elapsed<4.2&&[cue,...balls].some(o=>!o.out&&Math.hypot(o.vx,o.vy)>.16)))return
        for(const o of [cue,...balls]){o.vx=0;o.vy=0}
        if(cue.out||kind==='Bowling')Object.assign(cue,{x:c.start[0],y:c.start[1],out:false})
        rolling=false
        show()
      }
    }
    show()
  }
  function tennis(back) {
    let point=0,returns=0,lane=1,target=1,flight=0,duration=1.5
    function rally(){
      target=pick(3,random)
      duration=1.55-point*.085
      flight=0
      show()
    }
    function resolve(hit){
      returns+=Number(hit)
      point++
      if(point<7)return rally()
      if(returns>=5){gain(1);earn(85)}
      menu('Tennis',returns+' / 7 returns',[['Play again',()=>tennis(back)],['Return',back]],'phone',null,back)
    }
    function show(){
      const laneName=['Left','Center','Right']
      menu('Tennis','Return '+(point+1)+' / 7 • Opponent serves '+laneName[target]+
        '<br>Move to that lane and swing when the ball approaches the baseline.'+
        '<br><strong id="tennis-status">'+laneName[lane]+'</strong><div id="beat"><i id="needle"></i></div>',[
        ...laneName.map((name,i)=>[name,()=>{lane=i;show()}]),
        ['Swing',()=>resolve(lane===target&&flight/duration>=.73&&flight<=duration)],
      ],'phone',null,back)
      panel.tick=dt=>{
        flight+=dt
        document.getElementById('needle').style.left=Math.min(100,flight/duration*100)+'%'
        if(flight>duration)resolve(false)
      }
    }
    rally()
  }
  function yoga(back) {
    let count=0,time=0
    function pose(){
      menu('Balance drill','Hold a steady rhythm. Change pose between 1.0 and 1.5 seconds.<br>Sequence '+(count+1)+' / 4 <strong id="pose-clock">0.0 s</strong>',[
        ['Change pose',()=>{
          if(time<1||time>1.5){tip('Lost balance • Restart the sequence');count=0}
          else count++
          if(count===4){gain(1);earn(40);return menu('Balance drill','Sequence complete.',[['Return',back]],'phone')}
          time=0;pose()
        }],
      ],'phone',null,back)
      panel.tick=dt=>{time+=dt;document.getElementById('pose-clock').textContent=time.toFixed(1)+' s'}
    }
    pose()
  }
  return {casino,play,yoga,tennis}
}
