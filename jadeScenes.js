import {animationTime} from './animationCadence.js'
import * as T from 'three'

const gold=0xe6a43d, scarlet=0x9c2538, iron=0x33404c, steel=0x83969e, jade=0x69ffcc
let boxGeometry
function box(parent,x,y,z,w,h,d,color,lit=false){
  const m=new T.Mesh(boxGeometry??=new T.BoxGeometry(),lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z)
  m.scale.set(w,h,d)
  parent.add(m)
  return m
}
export function ghostDrive(){
  const core=new T.Group()
  for(let i=0;i<5;i++){
    const d=[.32,.56,.68,.56,.32][i]
    box(core,0,(i-2)*.12,0,d,.12,d,i===2?0x101b23:iron)
  }
  for(const s of [-1,1]){
    box(core,.35*s,0,0,.1,.24,.39,gold)
    box(core,.35*s,-.14,0,.09,.04,.32,jade,true)
  }
  box(core,0,0,-.35,.24,.21,.05,0x44ccff,true)
  box(core,0,0,-.39,.12,.1,.04,0xc0ffff,true)
  box(core,0,-.34,0,.29,.05,.29,jade,true)
  return core
}
export function decorate(o,colour,heavy=false){
  const body=o.g.children[0]
  const plate=box(body,0,1.22,0,heavy?1.12:.9,.44,.67,colour)
  box(plate,0,0,-.53,.39,.2,.08,colour===scarlet?0xff5948:jade,true)
  for(const s of [-1,1])box(body,s*.49,1.48,0,.34,.3,.62,colour)
  return plate
}
// A miniature stage for the auction memories. All shots use parallel projection.
export function jadeFilm(){
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
  stage.background=new T.Color(0x0b161f)
  stage.fog=new T.Fog(0x142631,16,34)
  const lamp=new T.DirectionalLight(0xffdea1,2.4)
  lamp.position.set(5,9,3)
  stage.add(lamp,new T.HemisphereLight(0xaccfe8,0x773332,1.55))
  box(stage,0,-.25,0,24,.5,13,iron)
  for(let i=-11;i<12;i++){
    const height=4+(i*i*17%11)
    box(stage,i*1.6,height/2-4,-9-i%3,1.55,height,3,0x172531)
    for(let j=0;j<height;j++)box(stage,i*1.6,j-3.4,-7.48-i%3,1.3,.09,.06,(i+j)%3?0x427080:gold,true)
    box(stage,i,.04,0,.94,.06,7,0x1b262f)
  }
  for(const s of [-1,1]){
    box(stage,s*5,3,-3,.56,6,.6,scarlet)
    box(stage,s*5,3,-2.67,.08,5,.06,0xff7034,true)
    box(stage,0,.2,s*2.7,16,.21,.11,gold)
  }
  const core=ghostDrive(),frame=new T.Group(),crane=new T.Group(),booster=new T.Group()
  stage.add(core,frame,crane,booster)
  core.rotation.y=Math.PI
  const armour=[
    box(frame,-.83,1.8,0,.53,1.6,.68,gold),
    box(frame,0,.63,0,1,.95,.64,scarlet),
    box(frame,0,1.79,0,1.22,1.24,.82,gold),
    box(frame,0,2.81,0,.89,.76,.82,gold)]
  box(armour[3],0,0,.52,.78,.2,.05,jade,true)
  box(armour[2],0,0,.52,.3,.65,.05,scarlet)
  for(const s of [-1,1]){
    // Recess the leg tops and give the helmet trim its own front and rear faces.
    box(armour[1],s*.34,-.1,0,.47,1.14,1.2,gold)
    box(armour[3],s*.51,.39,0,.15,.55,1.12,scarlet)
    box(crane,s*.82,0,0,.19,1.72,.42,gold).rotation.z=s*.28
  }
  box(crane,0,.9,0,2.4,.51,.7,iron)
  box(crane,0,4.1,0,.2,6,.25,iron)
  box(booster,0,0,0,1.45,5.4,1.55,0xded3ba)
  box(booster,0,2.8,0,1,1,1,scarlet)
  const flame=box(booster,0,-4,0,.94,3,.9,0xffb248,true)
  const rain=new T.InstancedMesh(boxGeometry,new T.MeshBasicMaterial({
    color:0x578296,transparent:true,opacity:.46,depthWrite:false,
  }),105)
  rain.frustumCulled=false
  rain.instanceMatrix.setUsage(T.DynamicDrawUsage)
  stage.add(rain)
  const drop=new T.Object3D()
  drop.scale.set(.034,.32,.034)
  drop.rotation.z=-.1
  const vault=new T.Group(), table=new T.Group(), bench=new T.Group(), safe=new T.Group()
  stage.add(vault,table,bench,safe)
  const doors=[-1,1].map(side=>box(vault,side*1.38,1.9,-1.7,2.7,3.8,.4,steel))
  for(const [i,door] of doors.entries())box(door,i===0?1.22:-1.22,0,.24,.1,3.15,.06,scarlet,true)
  box(vault,0,3.9,-1.7,5.6,.3,.5,iron)
  box(table,0,1.08,-1.3,3.8,.18,2.3,0x307369)
  box(table,0,.56,-1.3,.85,1.12,1,iron)
  const dice=[-.53,.53].map(x=>box(table,x,1.37,-1.3,.39,.39,.39,0xd7d8c6))
  for(const die of dice)for(const x of [-.11,.11])for(const z of [-.11,0,.11])
    box(die,x,.199,z,.06,.02,.06,0x26353c)
  box(bench,0,.84,-1.9,3.3,.24,1.1,steel)
  const breaker=box(bench,0,1.21,-1.9,1.05,.46,.74,0x2a4550)
  box(breaker,0,.01,.39,.7,.13,.06,jade,true)
  box(safe,0,1.12,-1.6,2.1,2.2,1.35,iron)
  const safeDoor=new T.Group()
  safeDoor.position.set(-1.07,1.12,-.87)
  safe.add(safeDoor)
  box(safeDoor,1.04,0,0,2.12,2.1,.23,steel)
  const safeLight=box(safeDoor,1.47,.36,.15,.25,.25,.12,scarlet,true)
  const pulse=new T.Mesh(new T.RingGeometry(.9,1,32),new T.MeshBasicMaterial({
    color:jade, transparent:true, side:T.DoubleSide, depthWrite:false,
  }))
  pulse.rotation.x=-Math.PI/2
  pulse.position.y=.12
  stage.add(pulse)
  return (shot,elapsed,index,pixels,age=elapsed)=>{
    const t=animationTime(age)
    const fly=shot==='launch',final=shot==='throne',assembly=shot==='assembly'
    const blackout=shot==='blackout'
    vault.visible=shot==='vault'
    table.visible=shot==='pagoda'
    bench.visible=shot==='garage'
    safe.visible=blackout
    doors.forEach((door,i)=>{door.position.x=(i===0?-1:1)*(1.36+Math.max(0,1-t)*1.3)})
    dice.forEach((die,i)=>{
      const roll=Math.min(1,t/(.8+i*.23))
      die.rotation.set((1-roll)*8, i*.46+(1-roll)*4,(1-roll)*6)
      die.position.y=1.38+Math.sin(roll*Math.PI)*.52
    })
    breaker.rotation.y=t*.45
    safeDoor.rotation.y=1.22*Math.min(1,Math.max(0,t-.15)*1.8)
    safeLight.visible=t<.18
    pulse.visible=blackout&&t<.95
    pulse.scale.setScalar(.3+t*8)
    pulse.material.opacity=Math.max(0,1-t/.95)
    lamp.intensity=blackout&&t>.18?.48:2.4
    booster.visible=fly
    booster.rotation.z=-.49
    booster.position.set(-2+Math.min(t,4),Math.min(5,t*1.7),0)
    flame.scale.y=3+Math.sin(t*35)*.5
    frame.visible=!fly&&!bench.visible
    crane.visible=shot==='slag'||shot==='torq'
    crane.position.set(.2,shot==='torq'?Math.max(1,6-t*3):3.95+Math.sin(t)*.24,0)
    frame.rotation.y=.35*Math.sin(t*.58+index)
    armour.forEach((m,i)=>{
      m.visible=final||shot==='auction'||shot==='slag'||(shot==='torq'?i===0:shot==='vault'?i===1:!blackout&&i<3)
      const spread=assembly?Math.max(0,2.2-t*1.8):shot==='auction'||shot==='slag'?Math.min(1.65,t*1.2):0
      m.position.x=(i===0?-.83:0)+(i-1.5)*spread
    })
    core.visible=!final
    core.position.set(fly?booster.position.x:assembly?0:2,fly?booster.position.y+1:assembly?2.45:1.28+Math.sin(t*3)*.14,fly?1:1.2)
    // Rain keeps continuous motion while the props hold their pixel-art poses.
    for(let i=0;i<rain.count;i++){
      const fall=(age*(4.7+i%5*.42)+i*.91)%8
      drop.position.set((i*73%149)/8-9+.052*fall,8-fall,(i*23%71)/7-5)
      const taper=Math.min(1,fall*2,(8-fall)*2)
      drop.scale.y=.32*taper
      drop.updateMatrix()
      rain.setMatrixAt(i,drop.matrix)
    }
    rain.instanceMatrix.needsUpdate=true
    const h=(final?2.45:3.3)-Math.min(.4,elapsed*.08),w=h*innerWidth/innerHeight
    Object.assign(camera,{left:-w,right:w,top:h,bottom:-h})
    camera.position.set((index%2?-4:4)+Math.sin(elapsed*.45),5.4,10)
    camera.lookAt(0,1.2,0)
    camera.updateProjectionMatrix()
    pixels.draw(stage,camera)
  }
}

// Mount mission scenery above the existing walkable pads so traffic and the
// street collision map can stay live during each encounter.
export function setPieces(scene,sites,crew){
  const anchors=[]
  function fixture(p){
    const g=new T.Group()
    g.position.set(p.x,0,p.z)
    scene.add(g)
    anchors.push(g)
    return g
  }
  const dock=fixture(sites[0])
  for(const s of [-1,1]){
    box(dock,s*1.65,.03,0,.15,.06,3,gold,true)
    box(dock,s*1.65,.55,-1.45,.16,1.1,.16,scarlet)
  }
  const gate=new T.Group()
  dock.add(gate)
  for(const x of [-1.15,-.38,.38,1.15])box(gate,x,.9,-1.45,.07,1.65,.08,0xff4631,true)
  box(gate,0,1.63,-1.45,3.3,.12,.19,scarlet)
  const bench=fixture(sites[1])
  const hologram=box(bench,0,2.25,0,.83,.83,.83,jade,true)
  hologram.material.wireframe=true
  const crane=fixture(crew.torq)
  box(crane,0,5.1,0,6,.47,.8,gold)
  const magnet=new T.Group()
  crane.add(magnet)
  box(magnet,0,.92,0,.18,2,.17,iron)
  box(magnet,0,0,0,2.5,.4,1.5,scarlet)
  for(const s of [-1,1])box(magnet,s*.88,-.36,0,.57,.45,1.5,gold)
  const vault=fixture(sites[3])
  const vaultStrips=Array.from({length:8},(_,i)=>box(vault,0,.08,i*.38-1.3,3,.05,.1,0x459caf,true))
  const beacon=box(vault,1.9,1.9,-1.45,.24,.28,.24,0xff4737,true)
  box(vault,1.9,.85,-1.45,.14,1.8,.14,iron)
  const display=fixture(sites[4])
  box(display,0,3.2,0,1.3,1.5,.82,gold)
  box(display,0,3.19,.44,.72,.44,.1,scarlet)
  const glass=box(display,0,3.2,0,2.1,2.1,1.62,0x77ecff,true)
  glass.material.transparent=true
  glass.material.opacity=.19
  glass.material.depthWrite=false
  const dice=fixture(sites[4])
  box(dice,0,.76,1.9,1.9,.18,.92,0x307369)
  box(dice,0,.33,1.9,.74,.72,.44,iron)
  const cubes=[-.26,.26].map(x=>box(dice,x,.92,1.9,.19,.19,.19,0xf5edcd))
  const pod=fixture(sites[4])
  box(pod,0,0,0,.92,1.15,.85,steel)
  box(pod,0,0,.43,.48,.66,.05,jade,true)
  const penthouse=fixture(sites[5])
  box(penthouse,0,1.17,0,1.36,2.35,1.26,iron)
  const door=box(penthouse,0,1.17,.73,1.31,2.2,.23,steel)
  const safeLight=box(door,.35,.3,.66,.19,.23,.04,0xff4737,true)
  const signal=box(penthouse,0,2.74,0,1.18,.92,.93,gold)
  const eye=box(penthouse,0,2.77,.5,.75,.19,.09,0xff4227,true)
  return (step,t,emp,cue)=>{
    const progress=(kind,duration)=>cue?.kind===kind?Math.min(1,cue.elapsed/duration):1
    for(const g of anchors)g.visible=false
    dock.visible=step<=2
    gate.visible=step<2||progress('gate',1.25)<1
    gate.position.y=step<2?0:progress('gate',1.25)*2.8
    bench.visible=step===3||step===4||step===16
    hologram.rotation.set(.5,t,.6)
    crane.visible=step>=5&&step<=7
    magnet.position.y=step===7?4.08-1.63*progress('magnet',.65)**2:4.08+.1*Math.sin(t)
    vault.visible=step>=8&&step<=12
    beacon.visible=step===12 && Math.sin(t*8)>.1
    for(const strip of vaultStrips)strip.material.color.setHex(step===12?0xff4737:0x459caf)
    display.visible=step===14||step===15||progress('assembly',1.4)<1
    display.rotation.y=.65*t
    display.position.y=cue?.kind==='assembly'?-2.8*progress('assembly',1.4):0
    glass.visible=cue?.kind!=='assembly'
    dice.visible=step===14||step===15
    const roll=progress('dice',1.1)
    for(const cube of cubes){
      cube.rotation.set((1-roll)*10,roll*1.57,0)
      cube.position.y=.99+.36*Math.sin(roll*Math.PI)
    }
    pod.visible=progress('assembly',1.65)<1
    pod.position.set(sites[4].x+1.6,.65+8*(1-progress('assembly',1.25))**2,sites[4].z+1.1)
    pod.rotation.z=(1-progress('assembly',1.25))*.25
    penthouse.visible=step>=17&&step<20
    const unlocked=emp||step===19
    const opened=unlocked?progress('emp',.85):0
    door.position.x=opened*1.4
    safeLight.material.color.setHex(unlocked?jade:0xff4737)
    eye.material.color.setHex(unlocked?jade:0xff4227)
    signal.position.y=eye.position.y=2.65+.13*Math.sin(t*2)
  }
}
