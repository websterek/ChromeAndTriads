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
function filmRobot(parent, color, visor=jade) {
  const root=new T.Group()
  parent.add(root)
  box(root,0,1.28,0,.83,.8,.54,color)
  box(root,0,1.39,.29,.45,.24,.08,iron)
  box(root,0,1.42,.34,.28,.05,.024,visor,true)
  for(const x of [-.31,.31]){
    box(root,x,1.48,.29,.09,.38,.07,steel)
    box(root,x,1.02,.29,.13,.09,.07,iron)
  }
  const head=new T.Group()
  head.position.y=1.96
  root.add(head)
  box(head,0,0,0,.6,.47,.52,steel)
  box(head,0,0,.28,.46,.13,.06,visor,true)
  box(head,0,-.153,.278,.33,.06,.044,iron)
  for(const x of [-.29,.29])box(head,x,.049,0,.09,.24,.39,color)
  const limb=(x,y,w,h)=>{
    const joint=new T.Group()
    joint.position.set(x,y,0)
    root.add(joint)
    box(joint,0,-h*.43,0,w,h,.32,color)
    box(joint,0,-h*.91,.06,w*.94,.18,.38,iron)
    return joint
  }
  const arms=[limb(-.55,1.59,.23,.62),limb(.55,1.59,.23,.62)]
  const legs=[limb(-.25,.95,.28,.89),limb(.25,.95,.28,.89)]
  function pose(x,y,z,heading,walk=0,gesture=0,t=0) {
    const stride=Math.sin(t*8)*walk
    root.position.set(x,y+Math.abs(stride)*.08,z)
    root.rotation.y=heading
    head.rotation.set(gesture*.12,Math.sin(t*1.6)*.11,0)
    arms[0].rotation.x=-stride*.65
    arms[1].rotation.x=stride*.65-gesture
    legs[0].rotation.x=stride
    legs[1].rotation.x=-stride
  }
  return {root,head,pose}
}

export function jadeFilm(){
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,95)
  stage.background=new T.Color(0x0b161f)
  stage.fog=new T.Fog(0x142631,20,52)
  const lamp=new T.DirectionalLight(0xffdea1,2.4)
  lamp.position.set(5,9,3)
  stage.add(lamp,new T.HemisphereLight(0xaccfe8,0x773332,1.55))
  box(stage,0,-.25,0,36,.5,20,iron)
  for(let i=-12;i<=12;i++){
    const height=5+(i*i*17%11)
    const z=-9-i%3
    box(stage,i*1.65,height/2-3,z,1.56,height,2.8,0x172531)
    for(let j=0;j<height;j++)box(stage,i*1.65,j-2.6,z+1.42,1.24,.081,.05,(i+j)%5?0x3c6170:gold,true)
  }
  const sets={}
  const set=name=>{
    const g=new T.Group()
    stage.add(g)
    sets[name]=g
    return g
  }
  const skyline=set('skyline')
  box(skyline,0,.12,-.9,25,.24,7.5,0x263744)
  for(const z of [-3.1,-.95,1.2]){
    box(skyline,0,.27,z,23,.06,.12,0x55666a)
    for(let i=-11;i<12;i++)
      box(skyline,i,.264,z+.48,.53,.038,.06,i%4?0x536d76:gold,true)
  }
  const elevator=new T.Group()
  elevator.position.set(1.7,0,-6.2)
  elevator.rotation.z=-.135
  skyline.add(elevator)
  box(elevator,0,4.35,0,1.73,8.7,1.6,0x374b56)
  box(elevator,0,8.57,0,2.38,.54,1.99,steel)
  box(elevator,-.45,9.23,0,.78,1.58,.82,iron)
  box(elevator,.68,9.4,-.14,.28,1.68,.74,iron)
  for(const x of [-.61,.61]){
    box(elevator,x,4.59,.83,.078,8.32,.078,0x639ca8,true)
    box(elevator,x,10.19,.1,.18,1.15,.22,steel).rotation.z=x*.31
  }
  for(const y of [2.4,4.7,7.1])box(elevator,0,y,.15,2.76,.25,2.16,scarlet)
  const traffic=Array.from({length:6},(_,i)=>{
    const car=new T.Group()
    skyline.add(car)
    box(car,0,0,0,.89,.24,.41,i%3?steel:scarlet)
    box(car,-.06,.15,0,.49,.15,.29,iron)
    for(const z of [-.14,.14])box(car,i%2?-.46:.46,-.012,z,.042,.08,.08,i%2?gold:jade,true)
    return car
  })
  const docks=set('docks')
  for(const s of [-1,1]){
    box(docks,s*4.8,2.35,-2,.42,4.7,.58,scarlet)
    box(docks,s*4.8,3,-1.69,.13,2.8,.07,0xff7034,true)
    box(docks,0,.21,s*1.17,10,.36,.15,iron)
    box(docks,s*4.8,1.05,-2.5,2.1,2.1,1.75,0x4c4947)
  }
  box(docks,0,4.56,-2,10.1,.38,.52,iron)
  box(docks,0,.16,0,10,.31,2.2,0x202c34)
  for(let i=0;i<18;i++){
    box(docks,i*.55-4.68,.407,1.12,.23,.022,.09,i%2?gold:iron)
    if(i%3===0)box(docks,i*.55-4.68,.21,-1.23,.25,.085,.12,0xff9638,true)
  }
  const rollers=Array.from({length:15},(_,i)=>box(docks,i*.7-5,.35,0,.12,.1,2.07,steel))
  const scrap=new T.Group()
  docks.add(scrap)
  for(let i=0;i<14;i++){
    const chunk=box(scrap,(i*17%13)*.154-.91,.1+(i%4)*.12,(i*11%9)*.157-.6,.5,.24,.32,i%3?iron:steel)
    chunk.rotation.set(i*.3,i*.7,0)
  }
  const crane=new T.Group()
  docks.add(crane)
  box(crane,0,1.28,0,.15,2.6,.17,iron)
  box(crane,0,0,0,1.34,.3,.81,scarlet)
  for(const s of [-1,1])box(crane,s*.55,-.25,0,.17,.48,.65,gold)

  const table=new T.Group()
  docks.add(table)
  box(table,.1,.79,-.08,3.8,.22,1.76,steel)
  for(const x of [-1.52,1.62])box(table,x,.37,-.08,.24,.74,1.25,iron)
  const lots=[
    box(table,-1.05,1.12,-.18,.34,.31,1.01,gold),
    box(table,.05,1.11,-.18,.82,.29,.82,scarlet),
    box(table,1.24,1.13,-.31,.69,.34,.78,gold),
  ]
  for(const lot of lots)box(lot,0,.1,.53,.73,.11,.07,jade,true)
  const auctionScan=box(table,0,1.33,-.08,.07,.036,1.54,jade,true)
  const shop=set('shop')
  box(shop,-.8,.72,-1.63,4.2,.3,1.2,steel)
  for(const x of [-2.48,.9])box(shop,x,.33,-1.63,.18,.66,.82,iron)
  box(shop,-2.3,1.23,-1.78,.65,.63,.4,iron)
  box(shop,-2.3,1.27,-1.55,.49,.36,.05,0x87e1b5,true)
  for(let i=0;i<9;i++){
    box(shop,-3.3+i*.72,.025,1.8,.35,.035,.16,i%2?iron:gold)
    box(shop,-3.7+i*.89,3.8,-3,.74,.1,.18,0x91bec8,true)
  }
  const holo=new T.Group()
  holo.position.set(-.7,1.25,-1.43)
  shop.add(holo)
  const projector=box(holo,0,-.34,0,.75,.16,.55,iron)
  box(projector,0,.58,0,.34,.11,.5,jade,true)
  const mounts=[[-.95,1.4],[0,.58],[0,1.4],[.88,1.55]]
  const pieces=mounts.map(([x,y],i)=>{
    const m=box(holo,x,y,0,[.38,.66,.81,.45][i],[.74,.56,.67,.39][i],.44,jade,true)
    m.material.wireframe=true
    return m
  })
  const scanner=box(holo,0,.31,0,2.45,.026,.85,0x91ffdb,true)
  const tweak=filmRobot(shop,0x537e78)
  tweak.root.scale.setScalar(.91)
  const tools=[-1,1].map(side=>box(tweak.root,side*.73,.96,-.26,.14,.7,.22,steel))

  const gantry=set('gantry')
  for(const x of [-3.6,3.6]){
    box(gantry,x,2.2,-2.3,.33,4.4,.51,steel)
    box(gantry,x,.3,.9,.6,.6,3.8,iron)
  }
  box(gantry,0,.1,0,8,.2,4.5,0x303a44)
  const booster=new T.Group()
  gantry.add(booster)
  box(booster,0,0,0,1.17,4.8,1.24,0xc8c6b6)
  box(booster,0,2.58,0,.78,.85,.82,scarlet)
  box(booster,0,3.05,0,.43,.3,.45,steel)
  box(booster,0,-1.81,0,1.26,.25,1.32,scarlet)
  for(const x of [-.65,.65])box(booster,x,-1.57,0,.33,1.58,.85,iron)
  const flame=box(booster,0,-3.12,0,.62,1.51,.64,0xffa45a,true)
  const seals=[-1,1].map(s=>box(gantry,s*.9,1,0,.6,.31,.8,steel))
  const tower=new T.Group()
  gantry.add(tower)
  box(tower,1.72,1.9,-2.05,4.6,6,.45,0x314757)
  const panes=[]
  for(let x=0;x<5;x++)for(let y=0;y<4;y++)panes.push(box(tower,-.06+x*.89,.48+y*.91,-1.79,.79,.78,.07,0x5d8596,true))
  box(tower,1.72,4.55,-1.7,4.6,.14,.24,scarlet)

  const vex=filmRobot(stage,gold)
  const kael=filmRobot(stage,0x899aa5,0xff775d)
  const guard=filmRobot(stage,scarlet,0xe39c69)
  const core=ghostDrive()
  core.rotation.y=Math.PI
  stage.add(core)

  const particles=new T.InstancedMesh(boxGeometry,new T.MeshBasicMaterial({color:0xffffff}),96)
  particles.frustumCulled=false
  particles.instanceMatrix.setUsage(T.DynamicDrawUsage)
  stage.add(particles)
  const grain=new T.Object3D(), tint=new T.Color()
  const ember=0xffa455, glass=0x9fe5ee
  const settle=(t,start,end)=>T.MathUtils.smoothstep(t,start,end)
  return (shot,elapsed,index,pixels,age=elapsed,steady=false,sound=()=>{},previous=0)=>{
    const t=animationTime(elapsed), clock=animationTime(age)
    const launch=shot==='launch', city=shot==='city'
    const ambush=shot==='ambush', auction=shot==='sale', salvage=shot==='salvage'
    const foundry=ambush||auction||salvage
    const meeting=shot==='identity'||shot==='warning'
    const workshop=shot==='auction'||meeting||shot==='loft'
    const liftoff=launch&&index<2
    const burst=launch&&index===2
    const motion=steady?0:1
    const cue=(at,kind,volume)=>{
      if(elapsed>=at&&previous<at)sound(kind,volume)
    }
    if(salvage)cue(.52,'clang',.65)
    if(ambush){cue(.92,'hit',.85);cue(1.37,'clang',.65)}
    if(auction)cue(.55,'charge',.48)
    if(launch&&index===0)cue(.39,'thunder',.77)
    if(burst)cue(1.20,'blast',1.25)
    table.visible=auction
    auctionScan.position.x=-1.52+settle(elapsed,.13,1.52)*3.24
    lots.forEach((lot,i)=>{lot.rotation.y=.28*settle(elapsed,.22+i*.2,.87+i*.2)})
    scrap.visible=!auction
    skyline.visible=city
    if(city)traffic.forEach((car,i)=>{
      const direction=i%2?-1:1
      const x=direction*((age*(.72+(i%3)*.65)+i*4.01)%27-13.5)
      const altitude=i<4?.45:.9+Math.sin(clock*1.6+i)*.16
      car.position.set(x,altitude,-2.36+(i%4)*1.12)
    })
    docks.visible=foundry
    shop.visible=workshop
    gantry.visible=launch
    lamp.intensity=foundry?2.05:2.4
    rollers.forEach((roller,i)=>{roller.position.x=(i*.7+elapsed*.55)%10.5-5.25})
    scrap.position.set(-2.9+settle(elapsed,0,2.2)*2.8,.4,0)
    crane.position.set(auction?0:1.55,2.36-settle(elapsed,.13,1.2)*.79,-.08)
    tweak.pose(1.38,0,-.96,-.46,0,.24+Math.sin(t*4)*.19,t)
    for(const [i,tool] of tools.entries())tool.rotation.x=Math.sin(t*4+i)*.45
    holo.rotation.y=clock*.53
    scanner.position.y=.35+(elapsed*.84)%1.46
    pieces.forEach((model,i)=>{
      model.visible=shot==='auction'&&(index>1||i===0)
      model.scale.z=.44+.09*Math.sin(t*4+i)
    })
    scanner.visible=shot==='auction'

    const climb=liftoff?settle(elapsed,index===0?.37:0,index===0?2.4:1.45):0
    tower.visible=burst
    booster.visible=launch
    booster.rotation.z=burst?-1.27:-.12-climb*.36
    booster.position.set(burst?-4+8*settle(elapsed,0,1.3):-1.15+climb*1.7,
      burst?2.21:2.48+climb*3.1,burst?1-2.8*settle(elapsed,0,1.3):.16)
    booster.visible=launch&&(!burst||elapsed<1.24)
    flame.visible=launch&&(index!==0||elapsed>.39)
    flame.scale.y=1.46+.41*Math.sin(t*32)+climb*.77
    seals.forEach((seal,i)=>{
      seal.visible=liftoff
      seal.position.x=(i===0?-1:1)*(.9+.74*climb)
    })
    panes.forEach((pane,i)=>{pane.visible=!burst||elapsed<1.20||Math.abs(i%5-2)>1})

    vex.root.visible=ambush||launch||meeting
    if(ambush){
      vex.pose(-1.26+settle(elapsed,0,.8)*.83,0,.51,.86,elapsed<.82?.69:0,elapsed>.82?.62:0,t)
      vex.root.rotation.z=-1.32*settle(elapsed,.89,1.4)
    }else if(launch){
      const release=settle(elapsed,.25,.96)
      vex.pose(burst?-2.65+3.6*release:booster.position.x+.51,
        burst?2.66+Math.sin(Math.PI*release)*.76:booster.position.y+.9,
        burst?1.28:booster.position.z+.92,.5,0,.55,t)
      vex.root.rotation.z=burst?-.66*(1-release):booster.rotation.z
    }else if(meeting){
      vex.pose(-1.54+settle(elapsed,0,.9)*.35,0,.54,.87,elapsed<.9?.48:0,shot==='identity'?.45:.15,t)
      vex.root.rotation.z=0
    }
    kael.root.visible=ambush||auction
    kael.pose(ambush?1.46:2.11,0,ambush?.4:-.44,-.92,
      0,ambush?1.35:auction?.62:Math.max(.15,1.03-elapsed),t)
    guard.root.visible=ambush||auction
    guard.pose(2.94-settle(elapsed,.1,1.05)*.64,0,-.88,-.73,
      elapsed<1.05?.53:0,ambush?.95:.2,t)
    core.visible=salvage||workshop&&!meeting
    core.position.set(workshop?.35:scrap.position.x+.46,
      (workshop?1.46:.68)+Math.sin(clock*3.3)*.10,workshop?.4:.52)

    const rain=foundry&&!auction
    const weld=workshop&&index<2
    const impact=burst&&elapsed>1.16
    particles.count=rain?82:impact?72:launch?54:weld?34:0
    for(let i=0;i<particles.count;i++){
      const n=(i*17%71)/71, angle=i*2.399963
      const phase=(elapsed*(.71+n*.44)+n)%1
      if(rain){
        const y=T.MathUtils.euclideanModulo(8-i*.81-elapsed*(4.6+n),8)
        grain.position.set((i*73%149)/10-7.5,y,(i*23%71)/9-3.5)
        grain.scale.set(.034,.32,.034)
        grain.rotation.set(0,0,-.1)
        tint.setHex(0x547889)
      }else if(impact){
        const flight=Math.max(0,elapsed-1.16)*(.68+n)
        grain.position.set(1.7+Math.cos(angle)*flight*4,2.43+Math.sin(angle)*flight*3-flight*flight*3,-1.62+flight*(1+n*2))
        grain.scale.setScalar(Math.max(.001,(1-flight*.7)*(.055+n*.14)))
        grain.rotation.set(angle+clock*2,angle*2,clock*2)
        tint.setHex(i%4?glass:ember)
      }else{
        const spread=phase*(weld?.92:1.35)
        const x=weld?.94:booster.position.x-1.6*phase
        const height=weld?1.16:booster.position.y-2.45
        const z=weld?-.66:booster.position.z
        grain.position.set(x+Math.cos(angle)*spread,height+(weld?phase*.85-phase*phase*1.31:-phase*2.46),z+Math.sin(angle)*spread)
        grain.scale.setScalar(Math.max(.001,(1-phase)*(.056+n*(launch?.31:.061))))
        grain.rotation.set(angle,0,clock)
        tint.setHex(i%4?ember:0xffe6bc)
      }
      grain.updateMatrix()
      particles.setMatrixAt(i,grain.matrix)
      particles.setColorAt(i,tint)
    }
    particles.instanceMatrix.needsUpdate=true
    if(particles.instanceColor)particles.instanceColor.needsUpdate=true

    const focusX=salvage?-1.75:workshop?-.53:burst?.12:0
    const focusY=city?3.1:liftoff?2.8+climb*.44:burst?2.9:salvage?.86:1.22
    const size=city?6.75:launch?3.7:salvage?2.25:3.02
    const w=Math.max(size*.97,(size-motion*.22*settle(elapsed,0,2.9))*innerWidth/innerHeight)
    const h=w*innerHeight/innerWidth
    const slide=motion*.48*settle(elapsed,0,3.6)
    const shake=impact?motion*Math.sin(elapsed*57)*Math.max(0,1.74-elapsed)*.19:0
    Object.assign(camera,{left:-w,right:w,top:h,bottom:-h})
    camera.position.set(focusX+(workshop?-3.2:3.7)+slide+shake,focusY+3.8,9.8)
    camera.lookAt(focusX,focusY,.04)
    camera.updateProjectionMatrix()
    pixels.draw(stage,camera)
  }
}

// Mount mission scenery above the existing walkable pads so traffic and the
// street collision map can stay live during each encounter.
export function setPieces(scene,sites,crew,launchPad){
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
  const launcher=fixture(launchPad)
  box(launcher,0,.06,0,2.1,.12,2.1,iron)
  box(launcher,0,2.25,0,.87,4.35,.86,0xc8c6b6)
  box(launcher,0,4.57,0,.61,.41,.62,scarlet)
  box(launcher,0,4.87,0,.32,.2,.34,steel)
  for(const s of [-1,1]){
    box(launcher,s*.58,.83,0,.3,1.4,.69,steel)
    box(launcher,s*.87,.15,.86,.26,.12,.26,jade,true)
  }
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
  const podDoors=[-1,1].map(side=>box(pod,side*.23,0,.47,.44,.69,.07,steel))
  for(const panel of podDoors)box(panel,0,0,.54,.75,.22,.07,jade,true)
  const recovered=[
    box(pod,-.26,.34,.51,.28,.53,.26,gold),
    box(pod,.1,.28,.51,.22,.49,.25,scarlet),
    box(pod,.36,.28,.51,.22,.49,.25,gold),
  ]
  const penthouse=fixture(sites[5])
  box(penthouse,0,1.17,0,1.36,2.35,1.26,iron)
  const door=box(penthouse,0,1.17,.73,1.31,2.2,.23,steel)
  const safeLight=box(door,.35,.3,.66,.19,.23,.04,0xff4737,true)
  const signal=box(penthouse,0,2.74,0,1.18,.92,.93,gold)
  const eye=box(penthouse,0,2.77,.5,.75,.19,.09,0xff4227,true)
  const recoveredHead=fixture(sites[5])
  box(recoveredHead,0,0,0,.62,.47,.54,gold)
  box(recoveredHead,0,0,.29,.45,.12,.06,jade,true)
  return (step,t,emp,cue,actor)=>{
    const progress=(kind,duration)=>cue?.kind===kind?Math.min(1,cue.elapsed/duration):1
    for(const g of anchors)g.visible=false
    dock.visible=step<=2
    gate.visible=step<2||progress('gate',1.25)<1
    gate.position.y=step<2?0:progress('gate',1.25)*2.8
    bench.visible=step===3||step===4
    launcher.visible=step===16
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
    const descent=progress('assembly',.92)
    const deploy=T.MathUtils.smoothstep(progress('assembly',1.65),.56,.83)
    const connect=T.MathUtils.smoothstep(progress('assembly',1.65),.64,1)
    pod.visible=progress('assembly',1.7)<1
    // Keep the delivery visible while control stays with the player.
    pod.position.set(sites[4].x+1.6,.65+8*(1-descent)**2,sites[4].z+1.1)
    pod.rotation.z=(1-descent)*.25
    podDoors.forEach((panel,i)=>{
      const side=i===0?-1:1
      panel.position.x=side*(.23+deploy*.19)
      panel.rotation.y=side*deploy*1.22
    })
    recovered.forEach((part,i)=>{
      part.visible=deploy>0&&connect<1
      part.position.set(-.26+i*.31-connect*1.46,.3+Math.sin(connect*Math.PI)*(.88+i*.13),.51-connect*1.14)
      part.rotation.set(connect*1.2,i*.2+connect*3.1,0)
    })
    penthouse.visible=step>=17&&step<20
    const unlocked=emp||step===19
    const opened=unlocked?progress('emp',.85):0
    door.position.x=opened*1.4
    safeLight.material.color.setHex(unlocked?jade:0xff4737)
    eye.material.color.setHex(unlocked?jade:0xff4227)
    signal.position.y=eye.position.y=2.65+.13*Math.sin(t*2)
    if(cue?.kind==='refit'){
      const join=T.MathUtils.smoothstep(cue.elapsed,.23,1.58)
      recoveredHead.visible=true
      recoveredHead.position.set(
        T.MathUtils.lerp(sites[5].x,actor.x,join),
        T.MathUtils.lerp(1.38,1.98,join)+.64*Math.sin(Math.PI*join),
        T.MathUtils.lerp(sites[5].z+.78,actor.z,join),
      )
      recoveredHead.rotation.y=actor.g.rotation.y+Math.PI*(1-join)
    }
  }
}
