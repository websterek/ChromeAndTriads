import { player } from './radio.js'
import {themeIndex} from './channels.js'
import {dialogueVoice} from './voice.js'

const clamp = x=>Math.max(0,Math.min(1,x))
const levels=[0,.29,.62,1]
const level = (value, fallback=2)=>levels[value]??levels[fallback]

// The audio generator has its own random stream. Sound variations never
// change traffic, story events or the weather.
export function mixer(ctx,settings) {
  let seed=903
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  function gain(dest,value=1){
    const g=ctx.createGain()
    g.gain.value=value
    g.connect(dest)
    return g
  }
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-8
  limiter.knee.value=6
  limiter.ratio.value=12
  limiter.attack.value=.004
  limiter.release.value=.25
  limiter.connect(ctx.destination)
  const master=gain(limiter,level(settings.volume))
  const score=gain(master,0), street=gain(master,0), effects=gain(master,level(settings.effects,3))
  const station=player(ctx,score)
  const voice=dialogueVoice(ctx,effects)
  function noise(seconds,channels,curve=()=>1){
    const length=Math.floor(ctx.sampleRate*seconds)
    const b=ctx.createBuffer(channels,length,ctx.sampleRate)
    for(let i=0;i<channels;i++){
      const channel=b.getChannelData(i)
      for(let j=0;j<length;j++)channel[j]=(2*random()-1)*curve(j/length)
    }
    return b
  }
  const air=noise(3.7,2)
  // Short, diffuse early reflections leave the direct transient intact.
  const room=ctx.createConvolver()
  room.buffer=noise(.76,2,x=>x<.02?0:Math.exp(-6*x))
  room.connect(gain(master,.21))
  effects.connect(room)
  function filter(dest,type,hz,q=.7){
    const f=ctx.createBiquadFilter()
    f.type=type
    f.frequency.value=hz
    f.Q.value=q
    f.connect(dest)
    return f
  }
  function pan(dest,position){
    if(!position)return dest
    const node=ctx.createStereoPanner()
    node.pan.value=Math.max(-1,Math.min(1,position))
    node.connect(dest)
    return node
  }
  function envelope(dest,t,duration,amp,attack){
    const node=gain(dest,0)
    node.gain.setValueAtTime(0,t)
    node.gain.linearRampToValueAtTime(amp,t+attack)
    node.gain.exponentialRampToValueAtTime(.00001,t+duration)
    return node
  }
  function note(hz,duration,volume,wave='sine',at=ctx.currentTime,end,side=0,attack=.006){
    if(!hz || volume<=0)return
    const osc=ctx.createOscillator()
    osc.type=wave
    osc.frequency.setValueAtTime(hz,at)
    if(end)osc.frequency.exponentialRampToValueAtTime(end,at+duration*.72)
    osc.connect(envelope(pan(effects,side),at,duration,volume,attack))
    osc.start(at)
    osc.stop(at+duration+.01)
    return osc
  }
  function burst(hz,duration,volume,end=hz,delay=0,side=0,q=.8,attack=.003){
    if(volume<=0)return
    const t=ctx.currentTime+delay
    const env=envelope(pan(effects,side),t,duration,volume,attack)
    const f=filter(env,'bandpass',hz,q)
    f.frequency.setValueAtTime(hz,t)
    f.frequency.exponentialRampToValueAtTime(end,t+duration*.85)
    const source=ctx.createBufferSource()
    source.buffer=air
    source.connect(f)
    source.start(t,random()*(air.duration-duration),duration)
  }
  function bed(type,frequency,q){
    const dest=gain(street,0)
    const f=filter(dest,type,frequency,q)
    const source=ctx.createBufferSource()
    source.buffer=air
    source.loop=true
    source.connect(f)
    source.start(0,random()*2)
    return {gain:dest.gain,frequency:f.frequency}
  }
  const rain=bed('bandpass',3850,.48)
  const rumble=bed('lowpass',220,.7)
  const wind=bed('bandpass',530,1.1)
  const train=bed('bandpass',250,2.1)
  const fire=bed('bandpass',1270,.65)
  const water=bed('lowpass',310,.6)
  const machinery=bed('bandpass',145,2.7)
  const engine=gain(effects,0)
  const exhaust=filter(engine,'lowpass',430)
  const motors=[1,2.007,3.98,6.01].map((partial,i)=>{
    const node=ctx.createOscillator()
    node.type=i===0?'triangle':'sine'
    node.connect(gain(exhaust,[.55,.39,.19,.085][i]))
    node.start()
    return {hz:node.frequency,partial}
  })
  let lastSpeed=0, lastTime=0, nextDrop=0, nextRail=0, nextPass=0, nextCrackle=0
  const update=(param,value,speed=.08)=>param.setTargetAtTime(value,ctx.currentTime,speed)
  function tick(ride,heat,paused,scene={}){
    const now=ctx.currentTime,dt=Math.max(.01,now-lastTime)
    lastTime=now
    const speed=ride&&!paused?Math.abs(ride.speed||0):0
    const load=clamp((speed-lastSpeed)/dt*.07)
    lastSpeed=speed
    const flight=ride?.flying || ride?.altitude>1
    const rev=flight?76+speed*.95:ride?.bike?47+Math.min(39,speed)*2.65:ride?.tool?26+speed*2.7:33+Math.min(37,speed)*1.95+load*9
    for(const {hz,partial} of motors)update(hz,rev*partial,.11)
    update(exhaust.frequency,flight?520:180+speed*8+load*490)
    update(engine.gain,ride&&!paused?(.098+load*.065+clamp(speed/33)*.07):0,.12)
    update(master.gain,level(settings.volume),.035)
    update(effects.gain,level(settings.effects,3),.035)
    const ambient=level(settings.ambience,3)
    const wet=clamp((scene.rain||0)*3)
    update(street.gain,paused?0:ambient*(scene.inside?.12:1),.25)
    update(rumble.gain,.21+.17*clamp((scene.traffic||0)/5),.7)
    update(rain.gain,.082*wet,.9)
    update(wind.gain,.025+.31*clamp(speed/40)+(flight?.1:0)+(scene.wind||0)*.15+clamp((scene.height||0)/30)*.10,.28)
    update(wind.frequency,430+Math.min(1300,speed*18),.22)
    const rail=scene.rail||0
    update(train.gain,rail*.62,.28)
    update(train.frequency,210+rail*185,.35)
    update(fire.gain,(scene.fire||0)*.24,.19)
    update(water.gain,(scene.water||0)*(.12+.037*Math.sin(now*1.7)),.6)
    update(machinery.gain,scene.industry ? .2+.056*Math.sin(now*2.2) : 0,.6)
    if(!paused&&!scene.inside && ambient){
      if(scene.fire>.1 && now>nextCrackle){
        nextCrackle=now+.068+random()*.29
        streetPulse(1800+random()*2600,.11,scene.fire*.13,random()*.85-.42)
      }
      if(now>nextDrop && wet>.08){
        nextDrop=now+.06+random()*.32
        streetPulse(2200+random()*2600,.09,.072*wet,random()*2-1)
      }
      if(now>nextRail && rail>.1){
        nextRail=now+.42
        streetPulse(740,.2,rail*.21,.22)
        streetPulse(460,.16,rail*.19,-.22,.095)
      }
      if(now>nextPass && scene.pass){
        nextPass=now+.65
        const {side,strength}=scene.pass
        streetPulse(690,.98,.46*strength,side,0,.24)
      }
    }
    const authoredScore=scene.title||scene.cinematic
    const musicLevel=level(settings.music)
    const channel=musicLevel?(authoredScore?themeIndex:settings.radio):0
    const intensity=scene.title ? .16 : scene.cinematic ? .38 : clamp((heat-10)/26)
    station.tick(channel,intensity)
    const duck=scene.puzzle?0:scene.title ? .94 : scene.cinematic ? .44 : paused ? 0 : scene.dialogue ? .48 : 1
    update(score.gain,channel?musicLevel*.87*duck:0,paused?.085:.23)
  }
  function streetPulse(hz,duration,amp,side,delay=0,attack=.005){
    const t=ctx.currentTime+delay
    const out=envelope(pan(street,side),t,duration,amp,attack)
    const f=filter(out,'bandpass',hz,1)
    f.frequency.setValueAtTime(hz,t)
    f.frequency.exponentialRampToValueAtTime(hz*.47,t+duration)
    const src=ctx.createBufferSource()
    src.buffer=air
    src.connect(f)
    src.start(t,random(),duration)
  }
  return { tick, station, note, burst, random, effects, gain, filter, voice }
}
