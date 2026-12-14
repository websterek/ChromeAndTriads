import * as T from 'three'
import {level} from './layout.js'

// Cosmetic only. Keep the physics bodies and the simulation clock at impact.
export function collapse(scene,target,vehicle,core,hit,steady){
  const g=target.g, origin=g.position.clone(), rotation=g.quaternion.clone()
  const floor=level(target)
  const dx=target.x-hit?.source?.x, dz=target.z-hit?.source?.z
  const heading=Math.hypot(dx,dz)>.01?Math.atan2(dx,dz):g.rotation.y+Math.PI*.5
  const axis=new T.Vector3(Math.cos(heading),0,-Math.sin(heading))
  const arcs=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
    new T.MeshBasicMaterial({color:0x98faff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),24)
  arcs.frustumCulled=false
  arcs.count=0
  scene.add(arcs)
  const beam=new T.Object3D(), start=new T.Vector3(), end=new T.Vector3()
  function pose(t,camera){
    const u=Math.min(1,t/.58)
    const bounce=Math.max(0,1-Math.abs(t-.68)/.1)
    const pulse=Math.max(0,1-Math.abs(t-.39)/.14,1-Math.abs(t-.93)/.2)
    const twitch=steady?0:Math.sin(t*46)*pulse
    const tilt=vehicle?.085*Math.sin(10*t)*Math.exp(-t*3):1.52*u*u-.12*bounce+twitch*.08
    g.quaternion.setFromAxisAngle(axis,tilt).multiply(rotation)
    g.position.copy(origin)
    if(!vehicle){
      g.position.y=T.MathUtils.lerp(origin.y,floor+(core?.32:.48),u*u)+
        (steady?0:.26*Math.sin(u*Math.PI)+.13*bounce+.05*twitch)
    }
    // Pull the defeated robot through overlapping traffic along the orthographic
    // view axis. Its screen position, size and ground contact stay unchanged.
    if(!vehicle){
      camera.getWorldDirection(arcs.position).multiplyScalar(-10)
      g.position.add(arcs.position)
    }
    arcs.count=0
    if(steady||pulse<=0)return
    arcs.material.opacity=pulse
    const seed=Math.floor(t*14)
    for(let i=0;i<4;i++){
      const angle=i*1.57+seed*.88
      const height=g.position.y-arcs.position.y+(vehicle?1.6:core?.18:.65)
      start.set(origin.x,height,origin.z)
      for(let j=1;j<=6;j++){
        const r=j*(vehicle?.58:.35), bend=Math.sin(j*12.23+i*7+seed*j)*.4
        end.set(origin.x+Math.sin(angle)*r+Math.cos(angle)*bend,
          T.MathUtils.lerp(height,floor+.12,j/6)+Math.abs(bend),
          origin.z+Math.cos(angle)*r-Math.sin(angle)*bend)
        beam.position.lerpVectors(start,end,.5)
        beam.lookAt(end)
        beam.scale.set(.065,.065,start.distanceTo(end)+.035)
        beam.updateMatrix()
        arcs.setMatrixAt(arcs.count++,beam.matrix)
        start.copy(end)
      }
    }
    arcs.instanceMatrix.needsUpdate=true
  }
  function resetPose(){
    g.position.copy(origin)
    g.quaternion.copy(rotation)
  }
  function restore(){
    resetPose()
    scene.remove(arcs)
    arcs.dispose()
    arcs.geometry.dispose()
    arcs.material.dispose()
  }
  return {target,vehicle,steady,pose,resetPose,restore,elapsed:0}
}
