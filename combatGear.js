import * as T from 'three'
import {level,clear} from './layout.js'
import {openAt} from './exteriors.js'
import {dist} from './world.js'

// The same angular limits drive the painted sector, parries, and contacts.
// Snapshot the direction at input time so turning cannot sweep a second area.
export function meleeArc(source,x,z,item,finisher=false){
  const half=(finisher?72:item?.id==='blade'?65:item?.id==='katana'?53:item?.id==='baton'?36:39)*Math.PI/180
  const reach=finisher?5.7:item?.reach??3.05
  const cosine=Math.cos(half)
  const origin={x:source.x,z:source.z}
  const angle=Math.atan2(-z,x)
  function includes(o){
    const dx=o.x-origin.x,dz=o.z-origin.z
    const d=Math.hypot(dx,dz)
    return d<=reach&&dx*x+dz*z>d*cosine
  }
  return {half,reach,angle,origin,includes}
}

// Keep one sector per swing width. The energized edge sweeps outward
// along the sector without rotating the whole effect behind the player.
export function swingEffects(scene){
  const arc=new T.Mesh(new T.RingGeometry(.87,1,24,1,-1,2),
    new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false}))
  const fill=new T.Mesh(new T.BufferGeometry(),
    new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false}))
  const edge=new T.Mesh(new T.BoxGeometry(.115,.12,1),new T.MeshBasicMaterial())
  const widths=new Map()
  arc.visible=fill.visible=edge.visible=false
  scene.add(fill,arc,edge)
  let slash,lastCut=-2,chain=0,started=-2,actor
  function begin(o,x,z,item,time,y){
    actor=o
    started=time
    const katana=item?.id==='katana'
    chain=katana?(time-lastCut<=1?chain%3+1:1):0
    lastCut=time
    const finish=chain===3
    slash=meleeArc(o,x,z,item,finish)
    slash.y=y
    const {half,reach,angle}=slash
    if(!widths.has(half)){
      if(!widths.size){arc.geometry.dispose();fill.geometry.dispose()}
      widths.set(half,{
        arc:new T.RingGeometry(finish?.76:.87,1,36,1,-half,2*half),
        fill:new T.CircleGeometry(1,24,-half,2*half),
      })
    }
    const shape=widths.get(half)
    arc.geometry=shape.arc
    fill.geometry=shape.fill
    arc.rotation.set(-Math.PI/2,0,angle)
    arc.material.color.setHex(finish?0xffce68:item?.color??0xffdc4f)
    arc.position.set(o.x,y,o.z)
    arc.scale.setScalar(reach)
    fill.rotation.copy(arc.rotation)
    fill.position.copy(arc.position)
    fill.scale.copy(arc.scale)
    fill.material.color.copy(arc.material.color)
    return {slash,chain}
  }
  function tick(o,time,shots,parry){
    const t=(time-started)/.27
    arc.visible=actor===o&&t>=0&&t<1
    fill.visible=arc.visible
    edge.visible=arc.visible&&!!chain
    if(!arc.visible)return
    arc.material.opacity=1-t
    fill.material.opacity=.31*(1-t)
    if(!chain)return
    const {half,reach,angle,origin,y}=slash
    const a=angle+half*(2*t-1)*(chain===2?-1:1)
    edge.scale.z=reach-.28
    edge.position.set(origin.x+Math.cos(a)*(reach+.28)/2,y,origin.z-Math.sin(a)*(reach+.28)/2)
    edge.rotation.y=a+Math.PI/2
    edge.material.color.copy(arc.material.color)
    if(t>.8||Math.abs(y-1.3)>1.3)return
    for(let i=shots.length-1;i>=0;i--){
      const b=shots[i]
      if(!slash.includes(b)||(b.x-origin.x)*b.dx+(b.z-origin.z)*b.dz>=0)continue
      shots.splice(i,1)
      b.g.visible=false
      parry(b)
    }
  }
  function reset(){
    actor=null
    chain=0
    arc.visible=false
    fill.visible=edge.visible=false
  }
  return {begin,tick,reset}
}

export function unobstructed(a,b,height){
  const steps=Math.ceil(dist(a,b)/.32)
  for(let i=1;i<steps;i++){
    const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
    if(!openAt(x,z,height,0)||!clear(x,z,.04,true,height,a,b)&&height<2.65)return false
  }
  return true
}

export function coilEffects(scene){
  const links=[]
  let until=-1
  function clearLinks(){
    for(const mesh of links)mesh.visible=false
  }
  function strike(first,bots,host,time,stun){
    clearLinks()
    const seen=new Set()
    let o=first
    until=time+.24
    for(let n=0;n<3;n++){
      seen.add(o)
      stun(o)
      if(n===2)break
      let nearest,gap=5.5
      for(const q of bots){
        if(!q.g||q===host||q.hero||q.inDoor||q.fall||q.machine||seen.has(q)||
          (q.cop&&!q.active)||(q.gang&&!q.resolve)||Math.abs(level(o)-level(q))>1.5)continue
        const d=dist(q,o)
        if(d<gap&&unobstructed(o,q,level(o)+1.2)){nearest=q;gap=d}
      }
      if(!nearest)break
      let link=links[n]
      if(!link){
        link=new T.Mesh(new T.BoxGeometry(.1,.1,1),new T.MeshBasicMaterial({color:0x9eeaff}))
        links.push(link)
        scene.add(link)
      }
      const start=new T.Vector3(o.x,level(o)+1.25,o.z)
      const end=new T.Vector3(nearest.x,level(nearest)+1.25,nearest.z)
      link.visible=true
      link.position.lerpVectors(start,end,.5)
      link.scale.z=start.distanceTo(end)
      link.lookAt(end)
      o=nearest
    }
  }
  return {strike,clearLinks,tick(time){if(time>=until)clearLinks()}}
}

let rocket
export function meteor(){
  if(!rocket){
    rocket=new T.Group()
    const add=(color,w,h,d,z)=>{
      const part=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}))
      part.position.z=z
      rocket.add(part)
    }
    add(0xa6c2cd,.32,.32,1,0)
    add(0xff7240,.25,.25,.28,.59)
    add(0x3e5164,.63,.1,.4,-.36)
    add(0x3e5164,.1,.63,.4,-.36)
    add(0xff7034,.19,.19,1.1,-1)
    add(0xffe6a3,.23,.23,.6,-.79)
  }
  return rocket.clone()
}
