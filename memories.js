import {animationTime} from './animationCadence.js'
import * as T from 'three'

// Inserts are isolated from street culling, the player's shell and the save.
export function memories() {
  const stage = new T.Scene()
  stage.background = new T.Color(0x080c22)
  stage.fog = new T.FogExp2(0x10232e,.029)
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,65)
  const hall = new T.Group(), tape = new T.Group()
  const cube = new T.BoxGeometry()
  function box(group,x,y,z,w,h,d,color,lit=false) {
    const material = lit ? new T.MeshBasicMaterial({color}) : new T.MeshStandardMaterial({color})
    const part = new T.Mesh(cube,material)
    part.position.set(x,y,z)
    part.scale.set(w,h,d)
    group.add(part)
    return part
  }
  stage.add(hall,tape,new T.HemisphereLight(0xbdeaff,0x793f93,1.3))
  const key = new T.PointLight(0x5affff,32)
  key.position.set(-2,2,2)
  const rim = new T.PointLight(0xff8851,38)
  rim.position.set(3,1,1)
  stage.add(key,rim)
  const lights = []
  for (let i=0;i<11;i++) {
    const z = 2-i*2
    box(hall,0,-1.7,z,5,.25,1.96,0x4e5878)
    // Open the ceiling and near wall for the overhead cutaway.
    box(hall,-1.64,2.12,z,1.5,.24,.46,0x263743)
    lights.push(box(hall,-1.62,2,z,1.36,.1,.34,0xc3ffff,true))
    for (const x of [-2.4,2.4]) {
      if (x>0) {box(hall,x,-1.47,z,.22,.38,2,0x374568);continue}
      box(hall,x,0,z,.22,5,2,0x374568)
      box(hall,x*.91,0,z,.24,5,.28,0x0d1127)
      box(hall,x*.86,-1.32,z,.08,.08,1.92,0xff754f,true)
    }
  }
  box(hall,0,.2,-18,5,5,.2,0x131936)
  box(hall,0,0,-17.8,2,3.2,.1,0xffd385,true)
  const door = box(hall,0,0,-17.6,2,3.2,.1,0x231b39)
  const silhouette = new T.Group()
  hall.add(silhouette)
  silhouette.position.set(0,-1.55,-16)
  box(silhouette,0,1.28,0,.9,.57,.53,0x170e28)
  box(silhouette,0,.68,0,.65,.6,.45,0x170e28)
  for(const x of [-.21,.21]) {
    box(silhouette,x,1.32,.29,.12,.17,.04,0x5fffff,true)
    box(silhouette,x,.21,0,.19,.44,.28,0x14162d)
  }
  box(tape,0,0,0,4.4,2.6,.48,0x495278)
  box(tape,0,.16,.25,4,1.67,.08,0x101833)
  box(tape,0,-.96,.28,3.8,.12,.06,0xff754f,true)
  const reels = [-1.12,1.12].map(x=>{
    const wheel = new T.Group()
    wheel.position.set(x,.17,.36)
    const ring = new T.Mesh(new T.TorusGeometry(.61,.07,6,32),new T.MeshBasicMaterial({color:0x65fff2}))
    wheel.add(ring)
    for (let i=0;i<3;i++) box(wheel,0,0,0,.12,1.13,.08,0xbcc9ef).rotation.z=i*Math.PI/3
    box(wheel,0,0,.06,.33,.33,.12,0xffb255,true)
    tape.add(wheel)
    return wheel
  })
  const bars = Array.from({length:11},(_,i)=>box(tape,(i-5)*.064,.17,.34,.036,.4,.06,0xffce73,true))
  return (shot,elapsed,steady,pixels)=>{
    const cameraTime = steady ? 2 : elapsed
    const t = animationTime(cameraTime)
    const aspect = innerWidth/innerHeight
    let span
    hall.visible = shot !== 'reel'
    tape.visible = !hall.visible
    key.position.set(-2,2,hall.visible ? -12 : 2)
    rim.position.set(3,1,hall.visible ? -17 : 1)
    if (hall.visible) {
      const ending = shot === 'home'
      const progress = 1-Math.exp(-t*.95)
      lights.forEach((lamp,i)=>lamp.visible = ending ? i<progress*12 : i>=progress*10)
      door.position.x = -1.98*(ending?progress:1-progress)
      silhouette.visible = ending || progress<.7
      const center = -14.6 - (1-Math.exp(-cameraTime*.95))*.9
      span = Math.max(4.4,3.8/aspect)
      camera.position.set(6,7.8,center+10)
      camera.lookAt(0,-1.05,center)
    } else {
      reels.forEach(wheel=>wheel.rotation.z=-t*1.6)
      bars.forEach((bar,i)=>bar.scale.y=.12+.63*Math.abs(Math.sin(t*5+i*.6)))
      span = Math.max(2.3,2.65/aspect)
      camera.position.set(-1.5+1.6*(1-Math.exp(-cameraTime)),.95,6)
      camera.lookAt(0,-.73,0)
    }
    camera.top = span
    camera.bottom = -span
    camera.left = -span*aspect
    camera.right = span*aspect
    camera.updateProjectionMatrix()
    pixels.draw(stage,camera)
  }
}
