import { player } from './radio.js'
import {themeIndex} from './channels.js'
import {dialogueVoice} from './voice.js'

const clamp = x=>Math.max(0,Math.min(1,x))
const levels=[0,.29,.62,1]
const level = (value, fallback=2)=>levels[value]??levels[fallback]

// Idle pitch, pitch rise, filter cutoff, body, upper harmonics and surface noise.
const motorsByType={
  compact: [50,2.1,460,.72,.24,.036],
  sedan: [35,1.9,360,.83,.31,.033],
  sport: [42,2.7,580,.76,.62,.042],
  utility: [24,1.35,235,1,.21,.062],
  electric: [70,2.05,850,.37,.70,.025],
  bike: [54,3.8,620,.68,.77,.051],
  rotor: [39,.54,480,.89,.34,.094],
  boat: [31,1.6,315,.92,.28,.11],
  rail: [46,1.2,410,.84,.38,.14],
  lift: [61,3.4,410,.59,.51,.047],
  scrape: [36,1.4,310,.09,.08,.23],
  servo: [92,3.9,690,.52,.56,.052],
  coach: [27,1.48,280,.95,.28,.083],
}

export function motorType(o){
  if(o.flying || o.canFly && o.altitude>1)return 'rotor'
  if(o.boat || o.pontoons && o.afloat)return 'boat'
  if(o.bike)return 'bike'
  if(o.tool)return 'utility'
  if(o.type==='Night coach')return 'coach'
  if(o.type==='Patrol'||o.type==='Manta')return 'electric'
  if(o.type==='Apex'||o.type==='Talon')return 'sport'
  if(o.type==='Hatchback')return 'compact'
  return o.type==='Hauler'||o.type==='Wagon'?'utility':'sedan'
}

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
    const output=pan(effects,side)
    const env=envelope(output,at,duration,volume,attack)
    osc.connect(env)
    osc.onended=()=>{
      osc.disconnect()
      env.disconnect()
      if(output!==effects)output.disconnect()
    }
    osc.start(at)
    osc.stop(at+duration+.01)
    return osc
  }
  function burst(hz,duration,volume,end=hz,delay=0,side=0,q=.8,attack=.003){
    if(volume<=0)return
    const t=ctx.currentTime+delay
    const output=pan(effects,side)
    const env=envelope(output,t,duration,volume,attack)
    const f=filter(env,'bandpass',hz,q)
    f.frequency.setValueAtTime(hz,t)
    f.frequency.exponentialRampToValueAtTime(end,t+duration*.85)
    const source=ctx.createBufferSource()
    source.buffer=air
    source.connect(f)
    source.onended=()=>{
      source.disconnect()
      f.disconnect()
      env.disconnect()
      if(output!==effects)output.disconnect()
    }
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
  const fire=bed('bandpass',1270,.65)
  const water=bed('lowpass',310,.6)
  const machinery=bed('bandpass',145,2.7)
  // Reuse a fixed set of channels as sources move in and out of hearing range.
  function motor(dest){
    const stereo=ctx.createStereoPanner()
    stereo.connect(dest)
    const out=gain(stereo,0)
    const filterMotor=filter(out,'lowpass',500)
    const layers=[1,2.007,3.98].map((partial,i)=>{
      const node=ctx.createOscillator()
      node.type=i===0?'triangle':'sine'
      const amp=gain(filterMotor,0)
      node.connect(amp)
      node.start()
      return {hz:node.frequency,level:amp.gain,partial}
    })
    const grit=gain(out,0)
    const band=filter(grit,'bandpass',340,1.1)
    const source=ctx.createBufferSource()
    source.buffer=air
    source.loop=true
    source.connect(band)
    source.start(0,random()*2)
    return {out:out.gain,side:stereo.pan,cutoff:filterMotor.frequency,layers,
      grit:grit.gain,band:band.frequency}
  }
  const engine=motor(effects)
  // Two road vehicles, rail, elevator, aircraft and the controlled service bot.
  const sceneMotors=[street,street,street,effects,street,effects].map(motor)
  let lastSpeed=0, lastTime=0, nextDrop=0, nextRail=0, nextCrackle=0
  const update=(param,value,speed=.08)=>param.setTargetAtTime(value,ctx.currentTime,speed)
  function tuneMotor(voice,source){
    update(voice.out,source?.strength||0,.12)
    if(!source)return
    const {type,speed,side=0,pitch=1,load=0}=source
    const [idle,rise,cutoff,body,whine,texture]=motorsByType[type]
    const rev=(idle+Math.min(43,speed)*rise+load*8)*pitch
    update(voice.side,side,.075)
    update(voice.cutoff,cutoff+speed*8+load*250)
    for(const [i,layer] of voice.layers.entries()){
      update(layer.hz,rev*layer.partial,.075)
      update(layer.level,i===0?body*.58:i===1?body*.25:whine*.42)
    }
    update(voice.grit,texture*(.33+clamp(speed/17)))
    update(voice.band,(type==='rail'?280:type==='rotor'?190:430)+speed*17)
  }
  function tick(ride,heat,paused,scene={}){
    const now=ctx.currentTime,dt=Math.max(.01,now-lastTime)
    lastTime=now
    const speed=ride&&!paused?Math.abs(ride.speed||0):0
    const load=clamp((speed-lastSpeed)/dt*.07)
    lastSpeed=speed
    const flight=ride?.flying || ride?.altitude>1
    tuneMotor(engine,ride&&!paused?{type:motorType(ride),speed,load,
      strength:.082+load*.065+clamp(speed/33)*.07}:null)
    sceneMotors.forEach((voice,i)=>tuneMotor(voice,paused?null:scene.motors?.[i]))
    update(master.gain,level(settings.volume),.035)
    update(effects.gain,level(settings.effects,3),.035)
    const ambient=level(settings.ambience,3)
    const wet=clamp((scene.rain||0)*3)
    update(street.gain,paused?0:ambient*(scene.inside?.12:1),.25)
    update(rumble.gain,.21+.17*clamp((scene.traffic||0)/5),.7)
    update(rain.gain,.082*wet,.9)
    update(wind.gain,.025+.31*clamp(speed/40)+(flight?.1:0)+(scene.wind||0)*.15+clamp((scene.height||0)/30)*.10,.28)
    update(wind.frequency,430+Math.min(1300,speed*18),.22)
    const rail=scene.motors?.[2]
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
      if(now>nextRail && rail?.speed>1.5){
        nextRail=now+Math.max(.16,.68-rail.speed*.019)
        const power=rail.strength*(.4+clamp(rail.speed/20))
        streetPulse(560*rail.pitch,.15,power*.76,rail.side)
        streetPulse(910*rail.pitch,.11,power*.48,rail.side,.056)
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
    const output=pan(street,side)
    const out=envelope(output,t,duration,amp,attack)
    const f=filter(out,'bandpass',hz,1)
    f.frequency.setValueAtTime(hz,t)
    f.frequency.exponentialRampToValueAtTime(hz*.47,t+duration)
    const src=ctx.createBufferSource()
    src.buffer=air
    src.connect(f)
    src.onended=()=>{
      src.disconnect()
      f.disconnect()
      out.disconnect()
      if(output!==street)output.disconnect()
    }
    src.start(t,random(),duration)
  }
  return { tick, station, note, burst, random, effects, gain, filter, voice }
}
