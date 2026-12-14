import {programs,themeIndex} from './channels.js'

// Only the current station needs a running audio graph. Remember the listening
// position on the others, and keep at most two decoded stereo pairs in cache.
export function player(ctx, output) {
  const cache = new Map()
  const positions = programs.map(()=>({song:0,offset:0}))
  let selected=0, current=null, generation=0, loading=false, failed=false
  async function decode(url){
    const response=await fetch(url)
    if(!response.ok)throw Error('Station unavailable')
    return ctx.decodeAudioData(await response.arrayBuffer())
  }
  function load(track){
    const pair=cache.get(track) || Promise.all(track.files.map(decode))
    cache.delete(track)
    cache.set(track,pair)
    if(cache.size>2)cache.delete(cache.keys().next().value)
    return pair
  }
  function fade(t){
    if(!current)return
    const {volume,sources}=current
    volume.gain.cancelScheduledValues(t)
    volume.gain.setTargetAtTime(0,t,.115)
    sources.forEach(source=>source.stop(t+1))
    sources[0].onended=()=>volume.disconnect()
    current=null
  }
  function start(index,song,offset,main,drums){
    const t=ctx.currentTime+.035
    fade(t)
    const volume=ctx.createGain(),pursuit=ctx.createGain()
    volume.gain.value=pursuit.gain.value=0
    volume.connect(output)
    pursuit.connect(volume)
    const sources=[main,drums].map((buffer,i)=>{
      const source=ctx.createBufferSource()
      source.buffer=buffer
      source.loop=true
      // Each pursuit layer is four bars under a 32-bar master.
      const speed=i?8*drums.duration/main.duration:1
      source.playbackRate.value=speed
      source.connect(i?pursuit:volume)
      source.start(t,offset*speed%buffer.duration)
      return source
    })
    volume.gain.setTargetAtTime(1,t,.18)
    current={sources,volume,pursuit,index,song,origin:t-offset,duration:main.duration}
  }
  async function tune(index,skip=false){
    if(current&&index!==current.index){
      const offset=Math.max(0,ctx.currentTime-current.origin)%current.duration
      positions[current.index]={song:current.song,offset}
    }
    selected=index
    const id=++generation
    loading=failed=false
    if(!index)return fade(ctx.currentTime)
    const playlist=programs[index].tracks
    if(skip)positions[index]={song:(positions[index].song+1)%playlist.length,offset:0}
    const {song,offset}=positions[index]
    loading=true
    try{
      const pair=await load(playlist[song])
      if(id===generation)start(index,song,offset,...pair)
    }catch(error){
      cache.delete(playlist[song])
      if(id===generation){
        failed=true
        fade(ctx.currentTime)
        console.warn('Radio decode failed',error)
      }
    }finally{
      if(id===generation)loading=false
    }
  }
  function tick(index,intensity){
    if(!programs[index])index=0
    if(index!==selected)tune(index)
    if(!current)return
    current.pursuit.gain.setTargetAtTime(.53*intensity,ctx.currentTime,.6)
    if(!loading&&index!==themeIndex&&ctx.currentTime-current.origin>=current.duration-.45)tune(index,true)
  }
  function now(){
    if(!selected)return null
    const track=programs[selected].tracks[positions[selected].song]
    const elapsed=current&&!loading?Math.max(0,ctx.currentTime-current.origin):0
    return {track,selected,elapsed,duration:current?.duration||0,loading,failed}
  }
  return {tick,now,skip:index=>{if(index&&index!==themeIndex&&programs[index])return tune(index,true)}}
}
