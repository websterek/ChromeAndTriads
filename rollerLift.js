import {dist, stride, voxels} from './world.js'
import {level,clear,streetOpen} from './layout.js'
import {openAt} from './exteriors.js'
import {footContact} from './footContacts.js'
import {streetWorld} from './physics.js'

// Vale stays in the simulation. The harness changes the real body's position
// so police, damage and the remote-body marker still follow the passenger.
export function rollerLift(hero,{vertical,bodies,tip,fx,tone,guide}){
  let cradle
  function ready(o){
    return o.role==='Roller'&&!o.air&&!hero.fall&&dist(o,hero)<3 &&
      Math.abs(level(hero)-o.altitude)<.75
  }
  function follow(o,dt){
    if(!o.carrying)return
    hero.x=o.x
    hero.z=o.z
    hero.altitude=o.altitude+1.25
    hero.g.position.set(hero.x,hero.altitude,hero.z)
    hero.g.rotation.y=o.yaw
    stride(hero,0,dt)
    hero.g.children[0].rotation.x=-.26
    for(const i of [1,3]){
      const thigh=hero.g.children[i]
      thigh.rotation.x=-1.05
      thigh.children[1].rotation.x=1.14
    }
  }
  function load(o){
    if(!ready(o))return false
    for(let i=0;i<=6;i++){
      const x=hero.x+(o.x-hero.x)*i/6,z=hero.z+(o.z-hero.z)*i/6
      if(!streetOpen(x,z,o.altitude,.3)||!openAt(x,z,o.altitude,.3)||
        (!o.altitude&&!clear(x,z,.3,true))){
        tip('Move the Roller alongside Vale')
        return true
      }
    }
    vertical.reset(hero)
    hero.deck=undefined
    hero.bridgeHeight=0
    o.carrying=true
    cradle??=voxels(.08,f=>{
      f(-7,12,-5,14,2,11,'#364557')
      for(const x of [-8,6]){
        f(x,12,-5,2,9,10,'#293546')
        f(x,20,-5,2,2,10,'#72eacc')
        f(x,15,-6,2,3,1,'#ffb853')
      }
    })
    o.g.children[0].add(cradle)
    follow(o,0)
    fx.burst(o,o.altitude+1.4,0x65efcf)
    tone(740)
    guide.discover('harness',false)
    tip('Vale secured • Space high jump • R take control of Vale')
    return true
  }
  function unload(o){
    if(!o.carrying)return
    o.carrying=false
    cradle.removeFromParent()
    stride(hero,0,.1)
    const height=hero.altitude
    hero.altitude=0
    if(!o.air){
      // Try both sides, then the back and front. On a narrow perch the
      // current footprint is safer than stepping off the edge.
      for(const side of [1,-1,2,0,null]){
        const a=o.yaw+side*Math.PI/2
        const x=o.x+(side===null?0:1.55*Math.sin(a))
        const z=o.z+(side===null?0:1.55*Math.cos(a))
        if(side!==null){
          if(!streetOpen(x,z,o.altitude,.48)||!openAt(x,z,o.altitude,.48))continue
          if(!o.altitude&&!clear(x,z,.48))continue
          if(footContact(streetWorld,[],hero,x,z,o.altitude))continue
        }
        hero.x=x
        hero.z=z
        if(o.altitude&&!vertical.land(hero,o.altitude+.08,o.altitude-.08,bodies))continue
        hero.g.position.set(x,level(hero),z)
        return
      }
    }
    // A shell can be lost in flight. Let the usual landing solver catch Vale.
    return {height,vy:o.air?.vy||0,drift:{x:o.vx||0,y:o.vz||0}}
  }
  return {ready,follow,load,unload}
}
