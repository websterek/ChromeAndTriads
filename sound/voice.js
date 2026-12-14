// Device-local robot speech. Vowels shape resonances and punctuation shapes
// timing, while the written dialogue remains the source of the actual words.
const cast={
  'vex-9':[91,.132,.87], tweak:[168,.103,1.15], 'kael-zero':[115,.118,.91],
  vale:[108,.122,.94], mika:[171,.116,1.07], pip:[147,.111,1.12],
  lumen:[191,.141,1.04], rook:[126,.103,.98], dispatch:[139,.108,.98],
  system:[120,.15,1], 'ghost-drive':[112,.155,.96],
}
const vowels={
  a:[710,1240,2490], e:[480,1940,2530], i:[300,2260,2940],
  o:[505,930,2340], u:[340,760,2280], y:[395,1610,2350],
}

export function speechPattern(speaker,text) {
  const name=speaker.split('•')[0].trim().toLowerCase()
  let hash=0
  for(const char of name)hash=(Math.imul(hash,31)+char.codePointAt(0))>>>0
  const [base,pace,resonance]=cast[name]||[110+hash%69,.106+(hash%5)*.009,.88+(hash%19)*.015]
  const words=text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+|[.,?!:;…]/gu)||[]
  let time=.024, previous=0
  const syllables=[]
  for(const word of words){
    if(syllables.length>=18||time>2.65)break
    if(/^[.,?!:;…]$/.test(word)){
      time+=/[.?!…]/.test(word) ? .19 : .085
      previous=0
      continue
    }
    const sounds=word.match(/[aeiouy]+/g)||['ə']
    for(const sound of sounds){
      if(syllables.length>=18||time>2.65)break
      const formants=vowels[sound[0]]||[465,1450,2440]
      const stress=!previous||syllables.length%5===0
      const duration=pace*(stress?1.09:.78)*(sound.length>1?1.12:1)
      const pitch=base*(1+Math.sin((syllables.length+hash%11)*1.46)*.064+(stress ? .085 : 0))
      syllables.push({at:time,duration,pitch,stress,formants:formants.map(hz=>hz*resonance)})
      time+=duration+(stress?.022:.014)
      previous++
    }
    time+=.03
  }
  return syllables
}

export function dialogueVoice(ctx,output) {
  let current=null
  function stop(channel) {
    if(!current || channel && current.channel!==channel)return
    const {gain,source}=current
    const now=ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setTargetAtTime(0,now,.018)
    source.stop(now+.065)
    current=null
  }
  function speak(speaker,text,channel) {
    if(channel==='ambient' && current)return
    stop()
    const syllables=speechPattern(speaker,text)
    if(!syllables.length)return
    const radio=channel==='radio'
    const source=ctx.createOscillator(), gain=ctx.createGain(), gate=ctx.createGain()
    const send=ctx.createBiquadFilter()
    send.type=radio?'bandpass':'lowpass'
    send.frequency.value=radio?1550:4200
    send.Q.value=radio ? .79 : .5
    send.connect(output)
    gain.connect(send)
    gate.connect(gain)
    gain.gain.value=channel==='ambient' ? .32 : 1
    gate.gain.value=0
    source.type='sawtooth'
    const formants=[5.5,8,11].map((q,i)=>{
      const filter=ctx.createBiquadFilter(), level=ctx.createGain()
      filter.type='bandpass'
      filter.Q.value=q
      level.gain.value=[1,.72,.31][i]
      source.connect(filter)
      filter.connect(level)
      level.connect(gate)
      return {filter,level}
    })
    const start=ctx.currentTime+.015
    let finish=start
    for(const {at,duration,pitch,stress,formants:frequencies} of syllables){
      const on=start+at
      source.frequency.setValueAtTime(pitch,on)
      source.frequency.exponentialRampToValueAtTime(pitch*(stress ? .87 : .95),on+duration)
      frequencies.forEach((hz,i)=>{
        const frequency=formants[i].filter.frequency
        frequency.setValueAtTime(hz*.9,on)
        frequency.exponentialRampToValueAtTime(hz,on+duration*.48)
      })
      gate.gain.setValueAtTime(.0001,on)
      gate.gain.linearRampToValueAtTime(stress ? .31 : .23,on+Math.min(.027,duration*.34))
      gate.gain.exponentialRampToValueAtTime(.0001,on+duration)
      finish=on+duration
    }
    const voice={channel,gain,source}
    current=voice
    source.onended=()=>{
      source.disconnect()
      for(const {filter,level} of formants){filter.disconnect();level.disconnect()}
      gate.disconnect()
      gain.disconnect()
      send.disconnect()
      if(current===voice)current=null
    }
    source.start(start)
    source.stop(finish+.03)
  }
  return {speak,stop}
}
