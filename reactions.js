import { MathUtils, Quaternion, Vector3 } from 'three'
import { level } from './layout.js'
import { stride, dist } from './world.js'
import { pushCargo } from './tumble.js'

const up = new Vector3(0,1,0)
const axis = new Vector3()
const tilt = new Quaternion()
const smooth = MathUtils.smoothstep

// Horizontal momentum is resolved against the same street geometry as walking.
// Keep the original duration so control recovery and combat timing stay in sync.
export function startFall(o,vx,vz,duration=1.36) {
  const speed=Math.hypot(vx,vz)
  const yaw=o.toss?.yaw ?? o.g.rotation.y
  o.fall=duration
  o.hitX=vx
  o.hitZ=vz
  o.toss={
    yaw,duration,vx,vz,
    dx:speed?vx/speed:Math.cos(yaw),
    dz:speed?vz/speed:-Math.sin(yaw),
    lift:0,vy:Math.min(4.7,1.35+speed*.32),grounded:false,
    side:Math.sign(vx*Math.cos(yaw)-vz*Math.sin(yaw))||1,
  }
}

export function resetFall(o) {
  const s=o.toss
  if(!s)return
  o.g.rotation.set(0,s.yaw,0)
  o.g.position.y=level(o)
  const shadow=o.g.children[6]
  if(shadow?.material?.transparent){
    shadow.rotation.set(-Math.PI/2,0,0)
    shadow.position.set(0,.045,0)
  }
  o.fall=0
  o.toss=null
  stride(o,0,0)
}

function pose(o,s) {
  const t=s.duration-o.fall
  const down=smooth(t,0,.32)*(o.defeated?1:smooth(o.fall,0,.46))
  const brace=o.defeated?0:Math.sin(Math.PI*smooth(o.fall,0,.44))
  const jolt=Math.sin(Math.PI*smooth(t,0,.39))
  const angle=1.38*down+.08*jolt
  const rise=s.lift+.47*Math.sin(angle)
  o.g.position.y=level(o)+rise
  axis.set(s.dz,0,-s.dx)
  tilt.setFromAxisAngle(axis,angle)
  o.g.quaternion.setFromAxisAngle(up,s.yaw).premultiply(tilt)
  const [chest,left,a,right,b,head,shadow]=o.g.children
  chest.rotation.set(.38*jolt-.52*brace,.19*s.side*down,0)
  chest.position.y=-.12*brace
  head.rotation.y=-s.side*(.55*jolt+.32*down)
  left.rotation.x=.64*down+.48*brace
  right.rotation.x=-.35*down+.92*brace
  left.children[1].rotation.x=-.64*brace
  right.children[1].rotation.x=-.96*brace
  for(const [arm,sign] of [[a,-1],[b,1]]){
    arm.rotation.z=sign*(.08+.43*down+.83*jolt)
    arm.rotation.x=sign*s.side*.58*down-.74*brace
    arm.children[1].rotation.x=.16+.64*jolt+.85*brace
  }
  // The footprint stays on the pavement even when the body rolls.
  if(shadow?.material?.transparent){
    shadow.quaternion.copy(o.g.quaternion).invert()
    shadow.position.set(s.dx*down*.65,.045-rise,s.dz*down*.65).applyQuaternion(shadow.quaternion)
    shadow.rotateX(-Math.PI/2)
  }
}

export function settleWreck(o) {
  if(!o.toss)startFall(o,0,0)
  o.fall=0
  o.toss.lift=0
  pose(o,o.toss)
  o.toss=null
}

export function advanceFall(o,dt,move,cargo,contact) {
  if(!o.toss)startFall(o,o.hitX||0,o.hitZ||0,o.fall)
  const s=o.toss
  for(let remaining=Math.min(dt,o.fall);remaining>1e-8;){
    const h=Math.min(remaining,1/120)
    remaining-=h
    const x=o.x,z=o.z
    const drag=s.grounded?6.8:1.55
    const decay=Math.exp(-drag*h)
    const travel=(1-decay)/drag
    if(!o.upper)move(o,s.vx*travel,s.vz*travel,.42)
    const wallX=o.x===x && Math.abs(s.vx)>.12
    const wallZ=o.z===z && Math.abs(s.vz)>.12
    const impact=Math.hypot(wallX?s.vx:0,wallZ?s.vz:0)
    if(impact>2.6)contact(o,impact,true)
    s.vx*=wallX?-.29:decay
    s.vz*=wallZ?-.29:decay
    if(!s.grounded){
      s.lift+=s.vy*h-10*h*h
      s.vy-=20*h
      if(s.lift<=0 && s.vy<0){
        s.lift=0
        if(-s.vy>1.3)contact(o,-s.vy,false)
        s.vy*=-.23
        s.grounded=s.vy<.85
      }
    }
    if(!s.transferred && Math.hypot(s.vx,s.vz)>2.6){
      for(const prop of cargo){
        if(prop===s.source || !prop.rigid.isActive() || dist(prop,o)>.96 || Math.abs(level(prop)+prop.tumble.lift-level(o)-s.lift)>.8)continue
        if((prop.x-o.x)*s.vx+(prop.z-o.z)*s.vz<=0)continue
        pushCargo(prop,s.vx*.65,s.vz*.65,o)
        contact(o,Math.hypot(s.vx,s.vz),true)
        s.vx*=.48
        s.vz*=.48
        s.transferred=true
        break
      }
    }
  }
  o.fall=Math.max(0,o.fall-dt)
  if(o.fall<1e-6){
    if(o.defeated)settleWreck(o)
    else resetFall(o)
  }
  else pose(o,s)
}

// Test in the prop's rotating local frame. Tall carts can catch a high
// shot, and a crate already in the air can leave a gap below it.
const point = new Vector3(), inverse = new Quaternion()
export function cargoContact(o,b) {
  const s=o.tumble
  if(!s || Math.abs(b.x-o.x)>3 || Math.abs(b.z-o.z)>3)return false
  const c=Math.cos(o.angle),sn=Math.sin(o.angle)
  const dx=b.x-o.x,dz=b.z-o.z
  point.set(c*dx-sn*dz,b.y-level(o)-s.height,sn*dx+c*dz)
  point.applyQuaternion(inverse.copy(s.rotation).invert())
  return Math.abs(point.x)<s.size.x+.14 && Math.abs(point.y)<s.size.y+.14 && Math.abs(point.z)<s.size.z+.14
}

// Only an approaching object can strike a shell. This also keeps a throw
// from knocking down its owner as the object leaves their hands.
export function cargoStrike(o,prop,height){
  const dx=o.x-prop.x,dz=o.z-prop.z
  const d=Math.hypot(dx,dz)
  if(d>1.02 || !d)return false
  const s=prop.tumble
  const y=level(prop)+s.height-height
  if(y-s.extent.y>2.05 || y+s.extent.y<.12)return false
  const body=prop.rigid
  const v=body.getLinearVelocity()
  const speed=(v.x*dx+v.y*dz)/d
  if(speed<5.2)return false
  const share=body.getMass()/(body.getMass()+68)
  const kick=Math.min(11,1.15*share*speed)/d
  startFall(o,dx*kick,dz*kick)
  o.toss.source=prop
  const loss=(1-share)*1.15*speed/d
  body.setLinearVelocity({x:v.x-dx*loss,y:v.y-dz*loss})
  return true
}
