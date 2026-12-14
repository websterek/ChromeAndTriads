import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {channels,programs,themeIndex} from './channels.js'
import {player} from './radio.js'
import {speechPattern} from './voice.js'

const words='Stay close. There is a checkpoint ahead.'
const vex=speechPattern('VEX-9',words)
assert.deepEqual(vex,speechPattern('VEX-9',words))
assert.notEqual(vex[0].pitch,speechPattern('TWEAK',words)[0].pitch)
assert(speechPattern('TWEAK','No. Go!')[1].at>speechPattern('TWEAK','No go')[1].at)
assert(speechPattern('MIKA',words.repeat(30)).length<=18)

const durations=new Map()
for(const channel of channels.slice(1)){
  assert(channel.tracks.length>=2)
  for(const track of channel.tracks){
    track.files.forEach((url,i)=>{
      assert(statSync(url).size>50000)
      durations.set(url,(i?4:32)*240/track.bpm)
    })
  }
}
const theme=programs[themeIndex].tracks[0]
for(const [i,url] of theme.files.entries()){
  assert(statSync(url).size>50000)
  durations.set(url,(i?4:32)*240/theme.bpm)
}
assert.equal(durations.size,26)
const sources=[]
const param=()=>({setTargetAtTime(v){this.value=v},cancelScheduledValues(){}})
const ctx={
  currentTime:0,
  decodeAudioData:async duration=>({duration}),
  createGain:()=>({gain:param(),connect(){},disconnect(){}}),
  createBufferSource(){
    const node={playbackRate:param(),connect(dest){this.dest=dest},
      start(t,offset){this.t=t;this.offset=offset},stop(t){this.stopTime=t}}
    sources.push(node)
    return node
  }
}
const settle=()=>new Promise(resolve=>setImmediate(resolve))
let finishSlow
globalThis.fetch=async url=>{
  if(url===channels[3].tracks[0].files[0])await new Promise(resolve=>finishSlow=resolve)
  return {ok:true,arrayBuffer:async()=>durations.get(url)}
}
const station=player(ctx,{})
station.tick(1,0)
await settle()
assert.equal(station.now().track.title,'Night Drive')
ctx.currentTime=12.035
station.tick(1,1)
assert.equal(sources[1].dest.gain.value,.53)
station.tick(3,0)
station.tick(6,0)
await settle()
finishSlow()
await settle()
assert.equal(station.now().track.title,'Floating Market')
assert.equal(sources.length,4,'late decode must not interrupt playback')
assert(sources[0].stopTime>ctx.currentTime)
station.tick(1,0)
await settle()
assert.equal(sources.at(-2).offset,12)
assert.equal(sources.at(-1).t,sources.at(-2).t)
ctx.currentTime+=station.now().duration-12-.2
station.tick(1,0)
await settle()
assert.equal(station.now().track.title,'Afterburn')
await station.skip(1)
assert.equal(station.now().track.title,'Night Drive')
assert.equal(sources.at(-2).offset,0)
station.tick(themeIndex,.16)
await settle()
assert.equal(station.now().track.title,'Ghost-Drive')
const pairs=sources.length
ctx.currentTime+=station.now().duration+.1
station.tick(themeIndex,.38)
await settle()
assert.equal(sources.length,pairs,'The title theme loops without restarting the pair')
station.tick(1,0)
await settle()
assert.equal(station.now().track.title,'Night Drive','The radio resumes after the cinematic score')
station.tick(0,0)
assert.equal(station.now(),null)
assert(sources.at(-1).stopTime>ctx.currentTime)
console.log('Audio assets, late decode, crossfade, resume, rotation, chase, skip and off OK')
