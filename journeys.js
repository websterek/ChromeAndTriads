import { MathUtils } from 'three'
import { bots, cars, props, roofs, places, dist, stride } from './world.js'
import { clear, level } from './layout.js'
import { lineOpen } from './navigation.js'
import { service, platforms } from './rail.js'
import { onPad } from './vertical.js'

// Street approaches use the normal pedestrian planner. Once inside a station
// or lift, follow the actual vehicle rather than a separate travel timer.
export function residentTrips(life,vertical) {
  const active=new Set()
  const shops=props.filter(s=>['Jukebox','Bloom cart','Noodle cart'].includes(s.role))
  const stations=places.filter(s=>s.name==='Metro')
  const stops=[...platforms,...roofs,...shops,...stations]
  const parked=s=>level(s)<.1 && !s.dropping && s.tumble.lift<.1 &&
    s.tumble.rotation.w**2>.95 && s.rigid.getLinearVelocity().lengthSquared()<.1
  const occupied=(s,o)=>bots.some(b=>b!==o && b.g && !b.machine && (!b.cop||b.active) && onPad(s,b.x,b.z))
  function approach(s){
    if(s.line || s.name==='Metro')return s
    if(!s.cargo)return {x:s.x,z:s.z+2.35}
    for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI]){
      const x=s.x+1.55*Math.sin(s.angle+angle),z=s.z+1.55*Math.cos(s.angle+angle)
      if(clear(x,z,.55) && lineOpen(s,{x,z},.15))return {x,z}
    }
  }
  let next=0
  function plan(now,p,host,rider) {
    if(now<next || active.size>=6)return
    next=now+1.25
    const nearby=stops.filter(s=>dist(s,p)<40 && !s.visitor && !(s.nextVisit>now) && !life.outageAt(s))
    nearby.sort((a,b)=>dist(a,p)-dist(b,p))
    for(const s of nearby){
      s.nextVisit=now+6
      if(s.cargo && (host===s || !parked(s)))continue
      if(s.cab && (s.playerCall || s.motion || occupied(s) || onPad(s,p.x,p.z) || host.roof===s))continue
      const entrance=approach(s)
      if(!entrance || !clear(entrance.x,entrance.z,.45))continue
      const people=bots.filter(o=>o.g && o.ambient && o.step && o.role==='Resident' &&
        o!==host && o!==rider && !o.motorist && !o.inDoor && !o.commute && !o.journey &&
        !o.call && !o.aid && !o.volunteer && !o.fall && !o.upper && o.deck===undefined &&
        !(o.fear>now || o.dazed>now || o.talk>now || o.restUntil>now) && dist(o,entrance)<33)
      people.sort((a,b)=>dist(a,entrance)-dist(b,entrance))
      const o=people.find(o=>life.assign(o,entrance))
      if(!o)continue
      s.visitor=o
      o.pause=0
      o.journey={s,entrance,phase:'approach',age:0,side:o.serial%2?1:-1}
      active.add(o)
      break
    }
  }

  function finish(o,now){
    const j=o.journey
    j.s.visitor=null
    j.s.nextVisit=now+9
    if(o.destination===j.entrance)o.route=null
    if(j.phase!=='approach' && !j.s.cargo){
      o.inDoor=false
      o.altitude=0
      o.upper=null
      o.g.position.set(o.x,0,o.z)
    }
    o.journey=null
    o.restUntil=now+65
    o.planAt=now+.25
    active.delete(o)
  }
  function phase(j,name){
    j.phase=name
    j.age=0
  }
  function set(o,x,y,z){
    o.x=x
    o.z=z
    o.altitude=y
    o.g.position.set(x,y,z)
  }
  function walk(o,x,z,dt,speed=2.2){
    const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz)
    if(d<.04)return true
    const t=Math.min(1,dt*speed/d)
    set(o,o.x+t*dx,o.altitude||0,o.z+t*dz)
    o.g.rotation.y=Math.atan2(-dx,-dz)
    stride(o,speed,dt)
    return t===1
  }
  // The express service connects street doors rather than elevated platforms.
  // Cross the threshold before hiding the rider for the underground segment.
  function doorstep(s){
    const dx=s.block.x-s.x,dz=s.block.z-s.z
    const scale=1.65/Math.hypot(dx,dz)
    return {x:s.x+scale*dx,z:s.z+scale*dz}
  }
  function express(o,j,dt,now){
    const s=j.s
    if(j.phase==='enter'){
      const door=doorstep(s)
      if(!walk(o,door.x,door.z,dt))return
      const choices=stations.filter(q=>q.block!==s.block && !life.outageAt(q))
      if(!choices.length){
        j.to=s
        phase(j,'exit')
        return
      }
      j.to=choices[o.serial%choices.length]
      j.travel=7+dist(s,j.to)/16
      j.origin=door
      j.exit=doorstep(j.to)
      phase(j,'express')
    }else if(j.phase==='express'){
      const a=j.origin, b=j.exit
      const t=MathUtils.smoothstep(j.age,0,j.travel)
      set(o,a.x+(b.x-a.x)*t,-8,a.z+(b.z-a.z)*t)
      if(t===1){
        set(o,b.x,0,b.z)
        phase(j,'exit')
      }
    }else if(walk(o,j.to.x,j.to.z,dt))finish(o,now)
  }
  function metro(o,j,dt,now,railTrip) {
    const {s,side}=j
    const line=s.line,train=service(line,now)
    const stop=train.stopped && (!line.driver || train.doors>0) &&
      line.stops.find(q=>Math.abs(train.x-q.x)<.05)
    const door=3.5*side
    const station=j.to||s
    const shared=railTrip && (railTrip.from===station || railTrip.to===station)
    switch(j.phase){
      case 'enter':
        if(walk(o,s.x,s.z,dt))phase(j,'up')
        break
      case 'up':
      case 'down': {
        const height=MathUtils.smoothstep(j.age,0,1.65)
        const y=line.height*(j.phase==='up'?height:1-height)
        set(o,station.x,y,station.z)
        if(!shared)station.lift.position.y=.04+y
        stride(o,0,dt)
        if(height===1)phase(j,j.phase==='up'?'platform':'exit')
        break
      }
      case 'platform':
        if(walk(o,s.x+door,s.z-s.side*1.35,dt)){
          phase(j,'wait')
          o.g.rotation.y=s.side>0?0:Math.PI
          life.say(o,'Waiting for the train.')
        }
        break
      case 'wait': {
        stride(o,0,dt)
        const remaining=line.driver?train.doors:train.leg.depart-(now+line.offset)%line.period
        if(stop===s && remaining>1.1 && remaining<2.8)phase(j,'board')
        else if(j.age>line.period+6 || life.outageAt(s))phase(j,'concourse')
        break
      }
      case 'board':
        if(walk(o,train.x+door,line.z+s.side*.46,dt,3.2) || !train.stopped)phase(j,'ride')
        break
      case 'ride':
        set(o,train.x+door,line.height,line.z+s.side*.46)
        stride(o,0,dt)
        if(stop && stop!==s){
          j.to=stop
          phase(j,'alight')
        }
        break
      case 'alight':
        if(walk(o,station.x+door,station.z-station.side*1.35,dt,3.2))phase(j,'concourse')
        break
      case 'concourse':
        if(walk(o,station.x,station.z,dt))phase(j,'down')
        break
      case 'exit':
        if(walk(o,station.x+side*1.45,station.z,dt) || !clear(station.x+side*1.45,station.z))
          finish(o,now)
        break
    }
    if(!shared && (j.phase==='platform'||j.phase==='concourse')){
      const offset=MathUtils.smoothstep(j.age,.45,1.45)
      station.lift.position.y=.04+line.height*(j.phase==='platform'?1-offset:offset)
    }
  }
  function tower(o,j,dt,now,host,p){
    const r=j.s, y=r.cab.position.y
    const playerBusy=host.roof===r || host.upper===r || onPad(r,p.x,p.z) || onPad(r,host.x,host.z)
    function free(){
      return !playerBusy && !r.playerCall && !r.motion && !life.outageAt(r) &&
        !cars.some(c=>onPad(r,c.x,c.z)&&Math.abs(level(c)-y)<1.6) &&
        !props.some(c=>onPad(r,c.x,c.z)&&Math.abs(level(c)-y)<1) &&
        !occupied(r,o)
    }
    const atTop=y===r.h
    const atStreet=y===0
    switch(j.phase){
      case 'enter':
        stride(o,0,dt)
        o.g.rotation.y=0
        o.g.children[2].rotation.x=1.1
        if(j.age>14)return finish(o,now)
        if(j.age>.8 && free()){
          if(atStreet)phase(j,'board')
          else vertical.request(r,0,true)
        }
        break
      case 'board':
        if(j.age>14 && atStreet){finish(o,now);break}
        if(!atStreet || r.motion){
          if(onPad(r,o.x,o.z))phase(j,'riding')
          else phase(j,'enter')
        }else if(walk(o,r.x,r.z,dt) && free()){
          vertical.request(r,r.h,true)
          phase(j,'riding')
        }
        break
      case 'riding':
        set(o,r.x,y,r.z)
        stride(o,0,dt)
        if(!r.motion && atTop)phase(j,'terrace')
        if(!r.motion && atStreet)phase(j,'exit')
        break
      case 'terrace':
        if(onPad(r,o.x,o.z) && !atTop){phase(j,'riding');break}
        if(walk(o,r.x,r.cz+6.6,dt)){
          phase(j,'view')
          life.say(o,'Worth the ride up.')
        }
        break
      case 'view':
        stride(o,0,dt)
        o.g.rotation.y=Math.PI+.5*Math.sin(j.age*.9)
        if(j.age>6 && free()){
          if(atTop)phase(j,'return')
          else vertical.request(r,r.h,true)
        }
        break
      case 'return':
        if(!atTop || r.motion){
          phase(j,onPad(r,o.x,o.z)?'riding':'terrace')
        }else if(walk(o,r.x,r.z,dt) && free()){
          vertical.request(r,0,true)
          phase(j,'riding')
        }
        break
      case 'exit':
        if(onPad(r,o.x,o.z) && !atStreet){phase(j,'riding');break}
        if(walk(o,j.entrance.x,j.entrance.z,dt))finish(o,now)
        break
    }
  }
  function tick(now,dt,p,host,rider,inside,railTrip){
    if(!inside)plan(now,p,host,rider)
    for(const o of active){
      const j=o.journey
      j.age+=dt
      if(j.s.cargo && (!parked(j.s) || j.s===host || dist(j.entrance,j.s)>2.1 ||
          life.outageAt(j.s) || o===host || o===rider || o.fear>now || o.fall || o.aid ||
          o.dazed>now || o.call || o.volunteer || o.talk>now)){
        finish(o,now)
        continue
      }
      if(j.phase==='approach'){
        if(o===host || o===rider || o.call || o.volunteer || o.fall || o.aid ||
          o.fear>now || o.dazed>now || o.talk>now || o.destination!==j.entrance ||
          !o.route || j.age>32 || life.outageAt(j.s)){
          finish(o,now)
          continue
        }
        if(dist(o,j.entrance)>1.3)continue
        o.route=null
        if(j.s.cargo){
          if(dist(o,j.s)>2.9 || !lineOpen(o,j.s,.12)){finish(o,now);continue}
          phase(j,'browse')
          const line=j.s.role==='Jukebox'?'One more song!':j.s.role==='Bloom cart'?'The blue ones, please.':'Extra broth, please.'
          life.say(o,line)
        }else{
          o.inDoor=true
          if(j.s.name==='Metro')life.say(o,'Taking the express.')
          phase(j,'enter')
        }
      }
      if(j.s.cargo){
        if(j.age>5)finish(o,now)
      }else if(j.s.line)metro(o,j,dt,now,railTrip)
      else if(j.s.cab)tower(o,j,dt,now,host,p)
      else express(o,j,dt,now)
    }
  }
  return {tick,active}
}
