import { canvasPixelFont } from './pixelType.js'
// A side view of the night service crossing Kairo. The skyline is deterministic
// so a moving camera can wrap from block to block without windows flashing.
const lines=[
  'Zip still sits up front. Says it’s for the view. He spends the whole trip looking at me.',
  'Look north. Those green lights are the pines sending each other weather reports.',
  'The turbines used to keep me awake. Now I can’t sleep unless I hear them.',
  'Someone planted a garden in the luggage rack. I water it at the last stop.',
  'We lost the road to the tide once. The lighthouse keeper drew us a new one.',
]

const hash=n=>Math.abs(Math.sin(n*51.31+2.7)*471.37)%1
export function busView(canvas){
  const c=canvas.getContext('2d')
  const rect=(x,y,w,h,fill)=>{
    c.fillStyle=fill
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
  }
  function dot(x,y,r,fill){
    c.fillStyle=fill
    c.beginPath()
    c.arc(Math.floor(x),Math.floor(y),r,0,Math.PI*2)
    c.fill()
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    rect(x-r,y-r,2*r,2*r,g)
  }
  function skyline(distance,layer){
    const step=[14,25,40][layer],bottom=198
    const base=['#623585','#381e66','#14163c'][layer]
    for(let i=Math.floor(distance/step)-1;i<(distance+640)/step+1;i++){
      const n=i+layer*72
      const x=Math.floor(i*step-distance),width=step-2-Math.floor(hash(n+65)*6)
      const y=Math.floor(110+layer*20-hash(n)*76+16*Math.sin(n*.4))
      const accent=['#ff588a','#39edff','#b580ff','#ffc594'][n&3]
      rect(x,y,width,bottom-y,base)
      rect(x+3,y-5,width-7,5,base)
      rect(x+width-4,y,4,bottom-y,'#0e13304a')
      if(i%4===0){
        rect(x+4,y-21,1,18,base)
        rect(x+3,y-22,3,2,'#ff838a')
      }
      if(!layer)continue
      for(let j=0;j<width-6;j+=5){
        for(let k=0;k<bottom-y-6;k+=6){
          if(hash(n*83+j+k*13)>.55)rect(x+3+j,y+4+k,3,2,hash(n+k)>.8?accent:'#6854a1')
        }
      }
      if(i%3===0){
        rect(x,y,2,bottom-y,accent)
        rect(x,y,width,1,accent)
        glow(x+1,y+7,17,accent+'65')
      }
      if(layer===2){
        for(let j=0;j<16;j++)rect(x+hash(n+j)*10,200+2*j,2+hash(n-j)*10,1,accent+'76')
      }
    }
  }
  function coach(x,y,t){
    c.save()
    c.translate(Math.round(x),Math.round(y))
    // Chassis, angled front window, roof equipment and the illuminated cabin.
    rect(3,3,177,53,'#0c0d29')
    rect(0,8,186,45,'#0b102b')
    rect(4,2,168,4,'#61ffff')
    rect(13,-3,44,5,'#261344')
    rect(78,-5,50,7,'#10213b')
    rect(81,-5,44,1,'#70ffff')
    for(let i=0;i<8;i++)rect(85+i*5,-3,2,3,'#574779')
    rect(3,7,176,3,'#f2e9b4')
    rect(3,12,175,21,'#ff9663')
    rect(3,12,175,5,'#ffe58f')
    for(let i=0;i<8;i++){
      const left=8+i*21
      rect(left,12,2,22,'#1b193c')
      rect(left+2,28,17,5,'#983c53')
      if([0,2,3,5,7].includes(i)){
        const px=left+7
        const py=20+Math.round(Math.sin(t*3+i))
        rect(px-1,py+7,10,7,'#281839')
        rect(px,py,8,7,'#131837')
        rect(px+3,py+2,6,2,i===7?'#6cffff':'#feb1ca')
        rect(px+1,py-3,1,3,'#18112d')
        rect(px-1,py-3,3,1,'#80fcff')
      }
      rect(left+3,12,3,20,'#fffada42')
    }
    for(let i=0;i<5;i++)rect(178+i,13+i*4,2,4,'#66c4de')
    rect(1,34,184,13,'#232a5a')
    rect(0,42,186,4,'#f03879')
    rect(0,47,186,2,'#5bf8ee')
    for(let k=0;k<5;k++)rect(66+k*6,36,3,4,'#66efff')
    for(const door of [42,137]){
      rect(door,10,18,43,'#080e28')
      for(let k=0;k<2;k++){
        rect(door+2+k*8,13,6,26,'#375479')
        rect(door+2+k*8,14,6,4,'#78cfe2')
        rect(door+3+k*8,42,4,1,'#77f9ff')
      }
    }
    c.font=canvasPixelFont(8)
    c.fillStyle='#ffdf86'
    c.fillText('09',161,10)
    c.fillStyle='#ecffff'
    c.fillText('KAIRO',97,42)
    for(const wx of [23,119,164]){
      dot(wx,53,10,'#090d24')
      dot(wx,53,7,'#475377')
      dot(wx,53,5,'#131b38')
      dot(wx,53,2,'#9bfcff')
      for(let i=0;i<3;i++)dot(wx+4*Math.sin(t*10+i*2.09),53+4*Math.cos(t*10+i*2.09),1,'#86b4e8')
    }
    rect(0,33,3,9,'#ff4069')
    rect(181,36,5,4,'#ecffff')
    glow(2,38,25,'#ff286eb0')
    glow(184,38,28,'#6dffffd0')
    for(let i=0;i<52;i++)rect(186+i,37+i*.28,1,3+i*.15,'#a4faff34')
    c.restore()
  }
  return (t,stop,still)=>{
    const accent=['#ff5985','#54ffcc','#ffae48','#75ff93','#4aa3ff'][stop]
    if(still)t=0
    const sky=c.createLinearGradient(0,0,0,196)
    sky.addColorStop(0,'#09092b')
    sky.addColorStop(.58,'#6e297e')
    sky.addColorStop(1,accent)
    rect(0,0,640,300,sky)
    for(let i=0;i<95;i++)rect(hash(i)*640,hash(i+92)*90,1,1,'#bdf9ff9f')
    glow(438,101,135,accent+'a0')
    dot(438,101,54,'#ffdb93')
    for(let i=0;i<10;i++)rect(379,101+6*i,116,1+i*.36,'#a13972')
    rect(0,198,640,53,'#152455')
    skyline(t*3,0)
    skyline(t*9,1)
    skyline(t*23,2)
    for(let i=0;i<70;i++)rect((hash(i)*670+9*t)%670-20,199+hash(85+i)*32,13*hash(314+i),1,'#e3b1ff5a')
    rect(0,224,640,5,'#111936')
    for(let x=-(t*85)%32;x<640;x+=32)rect(x,224,3,16,'#0b0f2c')
    rect(0,236,640,64,'#090f28')
    rect(0,239,640,1,accent)
    for(let x=-(t*109)%65;x<640;x+=65)rect(x,257,38,2,'#fdd4a4')
    const bus=213+Math.sin(t*.8)*16
    glow(bus+87,242,100,'#4343dc70')
    rect(bus,249,178,2,'#66ecff66')
    coach(bus,185+Math.sin(7*t)*.55,t)
    for(let x=-(t*125)%381;x<730;x+=381){
      rect(x,101,6,163,'#060922')
      rect(x-37,100,81,4,'#071031')
      rect(x-33,104,72,2,'#cdffff')
      glow(x+2,106,65,'#82eaff5f')
    }
    rect(0,264,640,36,'#05081b')
    for(let x=-(t*155)%58;x<640;x+=58)rect(x,275,14,2,'#344064')
  }
}

export function nightBus(canvas,caption){
  const draw=busView(canvas)
  let trip
  function finish(){
    if(!trip)return
    const arrive=trip.arrive
    trip=null
    arrive()
  }
  return {
    active:()=>!!trip,
    speed:()=>trip ? 15*Math.max(0,Math.min(1,trip.elapsed,trip.duration-trip.elapsed)) : 0,
    start(stop,arrive,still,duration=6){
      trip={stop,arrive,elapsed:0,still,duration}
      caption(lines[stop])
      draw(0,stop,still)
    },
    tick(dt){
      if(!trip)return
      trip.elapsed+=dt
      if(trip.elapsed>=trip.duration)return finish()
      if(!trip.still)draw(trip.elapsed,trip.stop,false)
    }
  }
}
