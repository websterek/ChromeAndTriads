import * as T from 'three'
import {level} from './layout.js'

// Boost belongs to the car. Releasing at empty leaves the motor cooling until
// there's enough charge to give another useful burst.
export function drivePower(car,dt,throttle,brake,held,now,lastImpact) {
  car.charge ??= 100
  if(car.charge>=20)car.cooling=false
  const was=car.boosting
  car.boosting=!!(held && throttle && !brake && !car.flying && !car.altitude && car.speed>=0 && !car.cooling)
  if(car.boosting){
    car.charge=Math.max(0,car.charge-36*dt)
    if(!car.charge) car.cooling=true
  }else if(car.speed>7 && now-lastImpact>1.2 && !car.altitude){
    car.charge=Math.min(100,car.charge+dt*(brake?18:9))
  }
  return !was && car.boosting
}

// A pair of tapering ribbons follows the actual rear wheel positions, including
// the slope on raised roads. The geometry is allocated once and reused.
export function lightTrails(scene){
  const count=38
  const geometry=new T.BufferGeometry()
  const position=new T.BufferAttribute(new Float32Array(count*12),3)
  const color=new T.BufferAttribute(new Float32Array(count*12),3)
  geometry.setAttribute('position',position)
  geometry.setAttribute('color',color)
  const indices=[]
  for(let i=1;i<count;i++)for(const start of [0,2]){
    const a=4*i+start
    indices.push(a-4,a-3,a,a,a-3,a+1)
  }
  geometry.setIndex(indices)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  mesh.frustumCulled=false
  mesh.visible=false
  scene.add(mesh)
  const samples=[]
  let last
  return (car,now,prize)=>{
    const prev=samples[0]
    if(last!==car || !car || (prev && Math.hypot(prev.x-car.x,prev.z-car.z)>6)) samples.length=0
    last=car
    if(car && car.speed>5 && (car.boosting || prize) && (!samples.length || now>prev.time+.012)){
      samples.unshift({x:car.x,y:level(car)+.52,z:car.z,s:Math.sin(car.angle),c:Math.cos(car.angle),time:now,power:car.boosting})
    }
    while(samples.length && (samples.length>count || now-samples.at(-1).time>.48))samples.pop()
    mesh.visible=samples.length>1
    if(!mesh.visible)return
    for(const [i,p] of samples.entries()){
      const fade=1-(now-p.time)/.48
      for(let j=0;j<4;j++){
        const side=j<2?-1:1
        const w=side*.82+(j%2?1:-1)*fade*(p.power?.23:.12)
        position.setXYZ(i*4+j,p.x+2.25*p.s+w*p.c,p.y,p.z+2.25*p.c-w*p.s)
        const light=fade*(p.power?1:.66)
        color.setXYZ(i*4+j,light*(prize&&side>0?1:.05),light*(prize&&side>0?.06:1),light)
      }
    }
    geometry.setDrawRange(0,(samples.length-1)*12)
    position.needsUpdate=color.needsUpdate=true
  }
}
