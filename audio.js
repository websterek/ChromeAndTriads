import { mixer } from './sound/mixer.js'
export { motorType } from './sound/mixer.js'

export {channels,stations} from './sound/channels.js'
export function soundtrack(settings) {
  let ctx, mix, foot = 0
  const last = new Map()
  function unlock() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new window.AudioContext()
      mix = mixer(ctx,settings)
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) ctx.suspend()
        else ctx.resume()
      })
    }
    if (ctx.state === 'suspended') ctx.resume()
  }
  const listening=()=>!!ctx && settings.volume>0 && (settings.effects!==0||settings.ambience!==0)
  const audible=()=>ctx && settings.volume && settings.effects!==0
  function tick(ride,heat,paused,scene) {
    mix?.tick(ride,heat,paused,scene)
  }
  function tone(f=530) {
    if(!audible())return
    const {note,burst}=mix
    const t=ctx.currentTime
    // A soft key click with a pitched resonator for interface feedback.
    burst(1550,.06,.085,750)
    note(f,.25,.081,'sine',t)
    note(f*2.013,.11,.025,'sine',t+.003)
    note(f*.5,.16,.058,'sine',t)
  }
  function contact(kind,power=1,side=0) {
    if(!audible() || !(power>0))return
    const t=ctx.currentTime
    // Chains of debris contacts can produce dozens of callbacks per frame.
    if(t-(last.get(kind)??-1)<.037)return
    last.set(kind,t)
    const {note,burst,random}=mix
    const p=Math.min(1.5,power), k=.94+random()*.12
    const thud=(pitch,level,duration=.32)=>{
      note(pitch*k,duration,level*p,'sine',t,Math.max(33,pitch*.26),side)
      burst(pitch*1.6,duration*.72,level*2*p,pitch*.5,0,side)
    }
    switch(kind){
      case 'npc-step':
      case 'step':
      case 'wet':
      case 'metal': {
        if(!side)side=foot++%2?.13:-.13
        thud(152,.102,.136)
        burst(1300*k,.115,.095*p,430,.018,side)
        burst(2550*k,.084,.052*p,950,.06,-side)
        if(kind==='metal'){
          note(623*k,.24,.055*p,'sine',t,undefined,side)
          note(1416*k,.14,.026*p,'sine',t+.004)
        }else if(kind==='wet'){
          burst(4100,.25,.13*p,980,.015,side,.66,.018)
          for(let i=0;i<4;i++)note(990+random()*580,.06,.026*p,'sine',t+random()*.09,2100,random()-.5)
        }
        break
      }
      case 'siren': {
        const voices=[]
        for(const harmonic of [1,2.01]){
          const gain=(harmonic===1?.085:.021)*p
          voices.push(note(480*harmonic,1.12,gain,'sine',t,856*harmonic,side,.31))
          voices.push(note(856*harmonic,1.18,gain,'sine',t+.68,480*harmonic,side,.25))
        }
        return ()=>voices.forEach(voice=>voice.stop())
      }
      case 'thunder':
        thud(54,.29,.88)
        burst(235,1.15,.42*p,75,.12,side,.55,.09)
        break
      case 'jump':
      case 'air':
        burst(380,.32,.21*p,2600,0,side,.74,.065)
        if(kind==='air')note(228,.42,.103*p,'triangle',t+.02,710,side,.055)
        else thud(138,.12,.17)
        break
      case 'skid':
        burst(1250*k,.33,.23*p,710,0,side,2,.037)
        note(835*k,.34,.048*p,'sine',t,615,side,.039)
        break
      case 'door':
        thud(159,.2,.26)
        burst(2310,.112,.23*p,640,.046,side)
        burst(860,.14,.27*p,290,.09,side)
        break
      case 'car-open':
        burst(1950*k,.10,.27*p,990,0,side,2)
        burst(690*k,.27,.15*p,290,.06,side,1.9)
        break
      case 'car-close':
        thud(123,.32,.20)
        burst(1650*k,.082,.30*p,480,.014,side)
        break
      case 'cab-open':
      case 'cab-close': {
        const closing=kind==='cab-close'
        burst(2250,.37,.31*p,closing?460:1100,0,side,1.2,.03)
        note(closing?188:124,.25,.085*p,'triangle',t,closing?82:287,side,.024)
        if(closing)burst(720,.13,.28*p,255,.24,side)
        break
      }
      case 'rail-open':
      case 'rail-close': {
        const closing=kind==='rail-close'
        if(closing){
          note(876,.105,.094*p,'triangle',t,undefined,side)
          note(714,.115,.085*p,'triangle',t+.12,undefined,side)
        }
        burst(1800,.52,.33*p,closing?550:890,closing ? .16 : 0,side,1.1,.07)
        burst(350,.15,.25*p,155,closing ? .55 : .33,side)
        break
      }
      case 'lift-start':
        burst(510,.34,.18*p,250,0,side,1.5)
        note(72,.37,.14*p,'triangle',t,148,side,.035)
        break
      case 'lift-stop':
        thud(163,.20,.23)
        note(681,.32,.094*p,'sine',t+.055,undefined,side)
        note(1020,.36,.078*p,'sine',t+.15,undefined,side)
        break
      case 'hydraulic':
        burst(550,.42,.23*p,850,0,side,1.3,.065)
        note(116,.36,.13*p,'triangle',t,161,side,.06)
        break
      case 'foam':
        burst(2300,.78,.28*p,910,0,side,.72,.055)
        burst(3200,.31,.16*p,730,.25,side,.9)
        break
      case 'bike-mount':
        burst(980,.14,.16*p,440,0,side,1.3)
        note(116,.18,.11*p,'triangle',t,70,side)
        break
      case 'wood':
        thud(264,.18,.21)
        burst(1180*k,.198,.39*p,680,.018,side,1.5)
        break
      case 'short':
        for(let i=0;i<4;i++){
          const delay=i*.024
          burst(3900*k,.039,.14*p,960,delay,side)
          note(1100*k+i*190,.051,.035*p,'sawtooth',t+delay,143,side)
        }
        break
      case 'clang':
      case 'blocked':
        burst(2900,.16,.28*p,850,0,side)
        for(const [i,hz] of [482,1113,1710,2956].entries())
          note(hz*k,.68/(i+1),.093*p/(i+1),'sine',t+.004*i,undefined,side)
        break
      case 'hit':
        thud(212,.26)
        burst(2340,.21,.38*p,310,.008,side)
        break
      case 'land':
      case 'crash':
      case 'blast': {
        const big=kind==='blast',hard=kind!=='land'
        thud(big?116:159,hard?.48:.31,big?1.08:.4)
        burst(630*k,big?1.65:.47,(hard?.96:.44)*p,75,.015,side)
        if(hard){
          burst(3800,.29,.46*p,850,0,side)
          burst(175, big?2.45:.61,1.18*p,62,.055,side,.6,.046)
          for(let i=0;i<6;i++)burst(700+random()*3000,.18,.19*p,340,.05+random()*.42,random()*1.6-.8)
        }
        break
      }
      case 'flare':
        burst(760,.48,.54*p,160,0,side)
        burst(2800,.32,.19*p,630,.035,side)
        thud(105,.31,.38)
        break
      case 'swing':
        burst(320,.28,.32*p,1850,0,side,.74,.068)
        break
      case 'pulse':
      case 'beam':
      case 'charge':
        thud(228,kind==='charge'?.39:.18)
        burst(3500*k,.22,.29*p,530,0,side)
        note((kind==='beam'?1530:610)*k,.34,.145*p,'triangle',t,kind==='beam'?322:78,side)
        burst(720,.46,.25*p,155,.055,-side,2)
        break
      case 'pay':
        for(const [i,hz] of [659,988,1175].entries())note(hz,.51,.092*p,'sine',t+i*.061)
        break
    }
  }
  function boost(){
    if(!audible())return
    mix.burst(210,1.3,.52,2300,0,0,.62,.18)
    mix.note(63,.82,.22,'triangle',ctx.currentTime,338,0,.1)
  }
  function play(pattern) {
    if(!audible())return
    const start=ctx.currentTime
    mix.burst(190,.58,.23,67)
    pattern.forEach((key,i)=>{
      const hz=[0,164.81,196,246.94][key]
      if(!hz)return
      const t=start+i*.29
      mix.note(hz,.67,.19,'triangle',t,hz,0,.033)
      mix.note(hz*1.996,.45,.083,'triangle',t+.012,hz*2,-.42,.042)
      mix.note(hz*2.005,.43,.075,'sine',t+.017,hz*2,.42,.032)
      mix.note(hz*3.007,.19,.037,'sine',t)
      if(i===0||i===pattern.length-1)mix.note(hz/4,.69,.19,'sine',t)
    })
  }
  function horn(side=0) {
    if(!audible())return
    for(const delay of [0,.28]){
      const t=ctx.currentTime+delay
      for(const f of [349,442]){
        mix.note(f,.39,.118,'triangle',t,f*.984,side,.024)
        mix.note(f*2.015,.34,.047,'sine',t,undefined,side,.025)
      }
    }
  }
  // Pitch swoop through two vowel resonances, with a different voice per shell.
  function cry(voice, distance, delay) {
    if (!audible()) return
    const start = ctx.currentTime + delay,
      duration = 0.43 + (voice % 4) * 0.06
    const pitch = 242 + (voice % 7) * 23
    const sound = ctx.createOscillator(),
      envelope = ctx.createGain()
    sound.type = 'sawtooth'
    sound.frequency.setValueAtTime(pitch, start)
    sound.frequency.exponentialRampToValueAtTime(pitch * 1.98, start + 0.085)
    sound.frequency.exponentialRampToValueAtTime(pitch * 1.65, start + duration * 0.55)
    sound.frequency.exponentialRampToValueAtTime(pitch * 0.86, start + duration)
    for (const hz of [820, 1310]) {
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = hz + (voice % 3) * 70
      filter.Q.value = 3
      sound.connect(filter)
      filter.connect(envelope)
    }
    const gain = 0.16 / (1 + distance * 0.09)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(gain, start + 0.04)
    envelope.gain.linearRampToValueAtTime(gain * 0.72, start + duration * 0.56)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    envelope.connect(mix.effects)
    sound.start(start)
    sound.stop(start + duration + 0.01)
  }
  function breakage(kind,power=1,side=0) {
    if(!audible())return
    if(kind!=='glass')return contact(kind==='snap'?'wood':'clang',power,side)
    mix.burst(4400,.54,.48*power,2400,0,side)
    for(let i=0;i<11;i++){
      const hz=1320+mix.random()*3890
      mix.note(hz,.11+mix.random()*.24,.06*power,'sine',ctx.currentTime+mix.random()*.43,hz*.92,side)
    }
  }
  function drum(step){
    if(!audible())return
    if(step%2===0)mix.note(137,.38,.35,'sine',ctx.currentTime,41)
    else mix.burst(2400,.25,.22,1150)
    mix.burst(8100,.09,.11,6600)
  }
  function speak(speaker,line,channel){
    if(audible())mix.voice.speak(speaker,line,channel)
  }
  function silenceVoice(channel){
    mix?.voice.stop(channel)
  }
  return {unlock,tick,listening,now:()=>mix?.station.now(),skip:()=>mix?.station.skip(settings.radio),tone,contact,play,drum,boost,horn,cry,breakage,speak,silenceVoice}
}
