import * as T from 'three'
import { interiorFloor, interiorLine, walkInside } from './interiors.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const alive=o=>!!o && !o.defeated && !o.fall
const red=0xff4a61
const cyan=0x65efde
const shooter=o=>o.role==='Officer'&&!o.network

export function interiorSecurity({scene,model,data,time,host,tip,crime,earn,save,fx,sound,shoot,place,stride,door}){
  let active
  const models=new Map(), security=new Map()
  const stores=data.robbedCounters=Array.isArray(data.robbedCounters)?data.robbedCounters:[]
  const disabled=data.disabledCounters=Array.isArray(data.disabledCounters)?data.disabledCounters:[]
  const point=(u,z)=>({x:active.origin+u*active.plan.side,z,altitude:0})
  const line=(a,b)=>active && interiorLine(active.plan,active.origin,a,b)
  function hide(o){o.g.visible=false;scene.remove(o.g)}
  function at(o,p){
    o.altitude=p.altitude||0
    place(o,p.x,p.z)
    o.g.position.y=o.altitude
  }
  const floor=p=>active && interiorFloor(active.plan,active.origin,p)
  function actor(role,name,u,z){
    if(!models.has(role))models.set(role,model(role,1))
    const g=models.get(role).clone()
    const o={g,role,name,phase:0,indoor:true,hull:55}
    scene.add(g)
    const spawn=[point(u,z),point(2.15,3.8),point(-2.15,3.8),point(1.75,1.8)].find(floor)??point(0,4.6)
    at(o,spawn)
    active.actors.push(o)
    return o
  }
  function device(role,u,z,y){
    const g=new T.Group()
    const shell=new T.Mesh(new T.BoxGeometry(.64,.42,.55),new T.MeshLambertMaterial({color:0x374956}))
    const lens=new T.Mesh(new T.BoxGeometry(.34,.17,.12),new T.MeshBasicMaterial({color:cyan}))
    lens.position.z=-.31
    g.add(shell,lens)
    scene.add(g)
    const o={...point(u,z),g,lens,role,name:role,network:true,indoor:true,locks:2,hull:role==='Security camera'?29:55}
    g.position.set(o.x,y,o.z)
    active.devices.push(o)
    return o
  }
  function enter(site,plan,origin,clerk,secure){
    active={site,plan,origin,key:site.x+','+site.z,actors:[],devices:[],assigned:new Map(),police:new Map(),secure}
    if(site.brand){
      if(clerk)clerk.visible=false
      if(!disabled.includes(active.key))active.clerk=actor('Resident','Shopkeeper',2.45,.42)
    }
    if(!secure){
      if(!site.brand)actor('Resident','Lobby resident',-2.85,4.2)
      return
    }
    active.camera=device('Security camera',-1.6,-1.7,2.1)
    if(secure==='vault')active.turret=device('Security turret',3.65,4.7,1.18)
    active.terminal=secure==='vault'?point(-1.3,-1.9):point(.1,-1.55)
    const mesh=new T.Mesh(new T.BoxGeometry(.8,1.25,.54),new T.MeshLambertMaterial({color:0x365764,emissive:0x12323c}))
    mesh.position.set(active.terminal.x,.64,active.terminal.z)
    scene.add(mesh)
    active.console=mesh
    const cone=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({
      color:cyan,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
    }))
    cone.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
    cone.frustumCulled=false
    scene.add(cone)
    active.cone=cone
    const cover=new T.Mesh(new T.BoxGeometry(1.16,1.9,1.58),new T.MeshLambertMaterial({color:0x35444f}))
    cover.position.set(point(-2.75,1.1).x,.95,1.1)
    plan.barriers.push([-2.75,1.1,.85,1.04])
    scene.add(cover)
    active.cover=cover
    const guard=actor('Officer',secure==='vault'?'Evidence guard':'Signal operator',2.45,.75)
    const previous=security.get(site)
    if(previous){
      active.alert=previous.alertUntil>time()
      if(active.alert)active.console.material.emissive.setHex(0x9a201b)
      active.bypassed=previous.bypassed>time()
      for(const [o,state] of [[active.camera,previous.camera],[active.turret,previous.turret],[guard,previous.guard]]){
        if(!o||!state)continue
        Object.assign(o,state)
        if(o.defeated&&!o.network)o.g.rotation.z=Math.PI/2
      }
    }
  }
  function assign(o,u,z){
    if(!active || active.assigned.has(o))return
    active.assigned.set(o,{x:o.x,z:o.z,altitude:o.altitude,rotation:o.g.rotation.y})
    o.indoor=true
    o.hull=65
    const spawn=[point(u,z),point(-2.45,3.8),point(2.45,3.8)].find(floor)??point(0,4.6)
    at(o,spawn)
    o.g.visible=true
    active.actors.push(o)
  }
  function leave(player,arrival){
    const state=active
    if(!state)return
    if(state.secure){
      const saveActor=o=>o&&({hull:o.hull,offline:o.offline,defeated:o.defeated})
      security.set(state.site,{alertUntil:state.alert?time()+20:0,bypassed:state.bypassed?state.camera.offline:0,
        camera:saveActor(state.camera),turret:saveActor(state.turret),guard:saveActor(state.actors.find(o=>o.name==='Evidence guard'||o.name==='Signal operator'))})
    }
    active=null
    if(state.police.size)door(0)
    for(const o of state.actors){
      o.indoor=false
      if(o===player){
        if(o===state.clerk)disableCounter(state)
        continue
      }
      if(state.assigned.has(o)){
        const before=state.assigned.get(o)
        at(o,before)
        o.g.rotation.y=before.rotation
      }else if(state.police.has(o)){
        at(o,{...arrival,x:arrival.x+state.police.get(o)})
        o.breachAt=null
        o.inDoor=false
        if(o.defeated){
          o.defeated=false
          o.active=false
          o.dazed=time()+15
          o.g.rotation.z=0
        }
        o.g.visible=!!o.active
      }else hide(o)
    }
    for(const o of state.devices){
      o.g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
      scene.remove(o.g)
    }
    for(const mesh of [state.console,state.cone,state.cover]){
      if(!mesh)continue
      scene.remove(mesh)
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
  function disableCounter(state){
    if(!disabled.includes(state.key)){
      disabled.push(state.key)
      save()
    }
  }
  function alarm(amount=20){
    if(!active || active.alert)return
    active.alert=true
    active.console?.material.emissive.setHex(0x9a201b)
    crime(amount)
    sound('rail-close',.7)
    tip(active.secure?'Security alarm • Turret and guard responding':'Silent alarm • Police responding')
  }
  function bypass(o,long=false){
    if(!active?.devices.includes(o))return
    o.offline=time()+(long?32:12)
    if(o===active.camera && long)active.bypassed=true
    tip(o===active.camera?'Camera feed looped':'Security turret offline')
    fx.burst(o,o.g.position.y,cyan)
  }
  function wound(o,amount,nonlethal=false){
    if(!active || !alive(o))return
    const p=host()
    const behind=-(p.x-o.x)*Math.sin(o.g.rotation.y)-(p.z-o.z)*Math.cos(o.g.rotation.y)<0
    const seen=active.actors.some(w=>w!==o && w!==p && shooter(w) && alive(w) && !(w.dazed>time()) &&
      distance(w,o)<7 && line(w,o))
    if(!o.network && o!==p && (!nonlethal||!behind||seen))alarm(o===active.clerk?25:20)
    if(o.network)alarm()
    o.hull-=amount
    fx.spray(o,(o.altitude||0)+1.2,0xffbb60,9)
    sound('hit',.65)
    if(nonlethal && !o.network){
      o.hull=Math.max(1,o.hull)
      o.dazed=time()+8
      o.g.rotation.z=1.35
      return
    }
    if(o.hull>0)return
    o.defeated=true
    if(o===active.clerk)disableCounter(active)
    if(o.network)o.lens.material.color.setHex(0x171b23)
    else o.g.rotation.z=Math.PI/2
    fx.burst(o,o.g.position.y+1,red)
  }
  function counter(run){
    if(!active?.site.brand || !disabled.includes(active.key) && alive(active.clerk) &&
      active.clerk!==host() && !(active.clerk.dazed>time()))return ''
    if(stores.includes(active.key))return 'Till empty • Counter closed'
    if(run){
      stores.push(active.key)
      alarm(25)
      earn(210)
      tip('Till emptied • Police alerted')
    }
    return 'Empty the till'
  }
  function admit(o){
    if(!active || active.police.has(o) || active.police.size>=2)return false
    const offset=active.police.size?1.1:-1.1
    active.police.set(o,offset)
    active.actors.push(o)
    o.indoor=true
    o.inDoor=true
    o.entryAt=time()
    o.hull=65
    at(o,{x:active.origin+offset,z:6.38,altitude:0})
    o.g.rotation.y=0
    o.g.visible=true
    o.indoorShot=time()+1.15
    active.alert=true
    sound('door',.6)
    return true
  }
  function walk(o,dx,dz){
    const from={x:o.x,z:o.z,altitude:o.altitude}
    walkInside(active.plan,o,dx,dz,active.origin)
    const collision=active.actors.some(other=>other!==o && alive(other) && !(other.dazed>time()) &&
      Math.abs((other.altitude||0)-(o.altitude||0))<1 && distance(o,other)<.76 &&
      distance(o,other)<distance(from,other))
    if(collision)at(o,from)
  }
  function tick(dt,target,authorized,pursuitTarget=target){
    if(!active)return
    const t=time()
    const camera=active.camera
    if(camera&&target){
      const on=alive(camera)&&!(camera.offline>t)
      const yaw=Math.sin(t*1.35)*.78+Math.PI
      camera.g.rotation.y=yaw
      camera.lens.material.color.setHex(on?(active.alert?red:cyan):0x243b3d)
      active.cone.visible=on
      const ray=angle=>{
        const x=-Math.sin(angle),z=-Math.cos(angle)
        let d=0
        for(let i=.4;i<=8;i+=.4){
          if(!line(camera,{x:camera.x+x*i,z:camera.z+z*i,altitude:0}))break
          d=i
        }
        return [camera.x+x*d,.04,camera.z+z*d]
      }
      if(on && !(active.coneAt>t)){
        active.coneAt=t+.08
        const coords=active.cone.geometry.attributes.position
        coords.array.set([camera.x,.04,camera.z,...ray(yaw-.38),...ray(yaw+.38)])
        coords.needsUpdate=true
        active.cone.material.color.setHex(active.alert?red:cyan)
      }
      const gap=distance(camera,target)
      const facing=-(target.x-camera.x)*Math.sin(yaw)-(target.z-camera.z)*Math.cos(yaw)
      if(!active.alert && on && !authorized && gap<8 && facing>gap*.91 && line(camera,target)){
        active.seen=(active.seen||0)+dt
        if(active.seen>=.65)alarm(22)
      }else active.seen=0
    }
    if(active.turret){
      const turret=active.turret
      const online=alive(turret)&&!(turret.offline>t)
      turret.lens.material.color.setHex(online?(active.alert?red:cyan):0x243b3d)
      if(active.alert && online && distance(turret,target)<10 && line(turret,target)){
        turret.g.rotation.y=Math.atan2(turret.x-target.x,turret.z-target.z)
        if(!(turret.indoorShot>t)){shoot(turret,target);turret.indoorShot=t+1.15}
      }
    }
    if(active.police.size){
      let opening=0
      for(const o of active.police.keys()){
        if(!o.inDoor)continue
        const progress=Math.min(1,(t-o.entryAt)/.58)
        at(o,{x:o.x,z:6.38-progress*1.12,altitude:0})
        stride(o,progress<1?2.3:0,dt)
        opening=Math.max(opening,Math.sin(progress*Math.PI))
        if(progress===1)o.inDoor=false
      }
      door(opening)
    }
    for(const o of active.actors){
      if(o.inDoor||o.linkRecovery||o===host()||!alive(o))continue
      if(o.dazed>t)continue
      o.g.rotation.z=0
      const intruder=active.police.has(o)?pursuitTarget:target
      if(!active.alert || !intruder || !(active.police.has(o)||o.name==='Evidence guard'||o.name==='Signal operator'))continue
      const dx=intruder.x-o.x,dz=intruder.z-o.z,gap=Math.hypot(dx,dz)
      const x=o.x,z=o.z
      o.g.rotation.y=Math.atan2(-dx,-dz)
      if(gap>3 && Math.abs((intruder.altitude||0)-o.altitude)<1){
        const step=dt*1.8/gap
        walk(o,dx*step,dz*step)
        if(Math.hypot(o.x-x,o.z-z)<step*gap*.3){
          o.side??=o.x>intruder.x?1:-1
          walk(o,-dz*step*o.side,dx*step*o.side)
        }
      }
      const moved=Math.hypot(o.x-x,o.z-z)
      stride(o,moved/dt,dt)
      if(gap<10 && line(o,intruder) && !(o.indoorShot>t)){
        if(o.indoorShot==null){o.indoorShot=t+.7;continue}
        shoot(o,intruder)
        o.indoorShot=t+1.4
      }
    }
  }
  return {enter,leave,assign,line,floor,walk,alarm,bypass,wound,counter,admit,tick,
    cameraLooped:()=>active?.bypassed && active.camera.offline>time(),
    state:()=>active,targets:()=>active?[...active.actors,...active.devices]:[]}
}
