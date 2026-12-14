import { curbs } from './roads.js'
import { outerShoulders, besideHighway } from './frontier.js'
import { clear, surfaceMesh } from './layout.js'
import { dist, voxels, scene } from './world.js'
import { circuits, stops } from './districts.js'

export function placeLandmarks(avoid) {
  const edges=[...curbs(3),...outerShoulders()].filter(p=>clear(p.x,p.z,1.1))
  const sites=[]
  for(const [id,[x,z,name,shape,mode,task]] of stops.entries()) {
    let best=Infinity, spot
    for(const p of edges){
      const score=(p.x-x)**2+(p.z-z)**2
      if(score>=best || (mode==='speed' && p.r<4)) continue
      const angle=p.angle-p.side*Math.PI/2
      const dx=Math.sin(angle), dz=Math.cos(angle)
      if(!clear(p.x-1.6*dx,p.z-1.6*dz,1.1) || !clear(p.x+2*dx,p.z+2*dz,1)) continue
      if(shape==='tree'){
        const tx=p.x-6*dx,tz=p.z-6*dz
        if(!clear(tx,tz,3.4) || besideHighway(tx,tz,3.8) || avoid.some(a=>dist(a,{x:tx,z:tz})<9))continue
      }
      if(sites.some(s=>dist(s,p)<17) || avoid.some(s=>dist(s,p)<6)) continue
      best=score
      spot={x:p.x,z:p.z,angle,r:p.r}
    }
    if(!spot) throw Error('No street frontage for '+name)
    sites.push({...spot,id,name,shape,mode,task,region:circuits.findIndex(c=>c[3].includes(id))})
  }
  return sites
}

// Front faces the road. Keep the interaction point in front of the cabinet.
// At 24 cm per cell even the skyline pieces fit in a single voxel mesh.
function model({shape,region}) {
  const dark='#172832',steel='#52656a',stone='#97917f',red='#aa4937',wood='#775044'
  const ice='#84e1de',gold='#ffd08a',leaf='#386454'
  const trim=[gold,ice,'#b1d5ce','#ff995e','#a2d598','#9cced8','#ef997b'][region]
  return voxels(.24,(b)=>{
    const beam=(x,y,w,h,c)=>b(x,y,-8,w,h,4,c)
    const lamp=(x,y,w,h,c=trim)=>b(x,y,-4,w,h,1,c)
    const post=(x,h)=>beam(x,1,2,h,steel)
    const plinth=(w=14)=>b(-w/2,0,-10,w,1,7,dark)
    plinth()
    switch(shape){
      case 'clock':
        post(-1,15)
        beam(-5,9,10,10,dark);lamp(-4,10,8,8,gold)
        b(-1,13,-3,1,4,1,dark);b(0,13,-3,3,1,1,dark)
        beam(-3,19,6,1,steel)
        break
      case 'tower': case 'lift':
        for(let i=0;i<3;i++){
          const x=i*5-7,h=[16,29,21][i]
          beam(x,1,4,h,steel)
          for(let y=2;y<h;y+=3)lamp(x+1,y,2,1,y%2?trim:dark)
        }
        if(shape==='lift'){beam(-3,5,6,8,dark);lamp(-2,6,4,6)}
        break
      case 'stall': case 'roof': case 'tent':
        for(const x of [-7,5])beam(x,1,2,10,wood)
        beam(-7,1,14,4,steel);lamp(-7,4,14,1)
        for(let x=-6;x<6;x+=3)b(x,5,-6,2,1+Math.abs(x)%2,2,x%2?wood:leaf)
        for(let i=0;i<4;i++)b(i*2-9,11+i,-11+i,18-i*4,1,10-i*2,shape==='roof'?dark:i%2?wood:red)
        for(const x of [-8,6]){
          if(shape==='roof'){beam(x,12,2,2,red);lamp(x,8,2,3,gold)}
          else lamp(x,10,2,1)
        }
        break
      case 'gate': case 'bars': case 'tunnel': case 'columns': case 'castle':
        for(const x of [-8,5])beam(x,1,3,13,stone)
        beam(-9,13,18,2,steel);lamp(-8,13,16,1)
        if(shape==='bars')for(let x=-5;x<6;x+=2)beam(x,1,1,12,steel)
        if(shape==='tunnel'){beam(-5,1,10,12,'#080e16');for(const x of [-5,4])lamp(x,2,1,10)}
        if(shape==='castle')for(let x=-9;x<9;x+=4)beam(x,15,2,2,stone)
        if(shape==='columns'){
          for(let x=-4;x<5;x+=3)beam(x,1,2,12,stone)
          for(let i=0;i<4;i++)beam(i*2-8,15+i,16-i*4,1,stone)
        }
        break
      case 'stage': case 'cross': case 'vault':
        beam(-6,1,12,12,dark)
        if(shape==='stage')for(let i=-5;i<6;i+=2)lamp(i,2,1,4+Math.abs(i*3)%7)
        if(shape==='cross'){lamp(-2,2,4,10,'#ff7465');lamp(-5,5,10,4,'#ff7465')}
        if(shape==='vault'){lamp(-4,3,8,8,stone);b(-2,5,-3,4,4,1,steel);b(-4,6,-2,8,1,1,gold)}
        break
      case 'crane': case 'pump': case 'crusher': {
        const h=shape==='crane'?20:11
        beam(-7,1,3,h,red);beam(-9,h,18,2,red)
        beam(3,5,1,h-5,dark);beam(1,4,6,3,steel)
        for(let x=-8;x<8;x+=4)lamp(x,h,2,2,gold)
        if(shape==='crusher')beam(-3,1,10,3,wood)
        if(shape==='pump')for(const x of [-2,3])beam(x,1,2,6,steel)
        break
      }
      case 'wind': case 'mast': case 'dish': case 'beacon':
        beam(-2,1,4,22,steel)
        if(shape==='wind'){
          lamp(-1,11,2,18,stone)
          for(let i=0;i<8;i++){lamp(i,20+i,2,2,stone);lamp(-i-2,20+i,2,2,stone)}
        }
        if(shape==='mast')for(let i=0;i<4;i++)beam(i-6,9+i*4,12-i*2,1,stone)
        if(shape==='dish')for(let i=0;i<5;i++)for(let s of [-1,1])beam(s*(2+i)-1,19+i,3,2,stone)
        if(shape==='beacon'){
          beam(-4,1,8,14,stone);beam(-4,6,8,4,red);beam(-5,16,10,2,red)
          lamp(-3,18,6,4,gold);beam(-4,22,8,2,dark)
        }
        lamp(-1,23,2,2,gold)
        break
      case 'pine': case 'tree':
        for(let i=-1;i<=1;i++){
          const h=i?9:15,x=i*6
          beam(x-1,1,2,h,wood)
          for(let j=0;j<4;j++)b(x+j-5,h-5+j*2,-11+j,10-j*2,3,10-j*2,j%2?leaf:'#284740')
          if(shape==='tree')lamp(x-2,h-2,1,1,gold)
        }
        break
      case 'lava': case 'spring': case 'wreck':
        for(let i=-7;i<7;i++){
          const h=shape==='wreck'?9-Math.floor((i+7)/2):2+Math.floor(Math.abs(i)/2)
          beam(i,1,1,h,shape==='wreck'?red:steel)
          lamp(i,h,1,1,shape==='lava'?'#ff6432':ice)
        }
        if(shape==='wreck'){post(-3,14);beam(-5,11,7,1,stone)}
        break
      case 'stone':
        beam(-4,1,8,17,dark);beam(-3,18,6,3,dark)
        for(let i=0;i<7;i++)lamp((i%3)-2,4+i*2,2,1)
        break
      case 'runway':
        for(const x of [-7,5]){post(x,12);for(let y=3;y<=12;y+=3)lamp(x,y,2,1)}
        for(let i=0;i<7;i++)for(let s=0;s<2;s++)b(i*2-7,1,-7+s*2,2,1,2,(i+s)%2?dark:stone)
        break
    }
    // Two curb lights and an inlaid directional chevron.
    for(const x of [-6,5])b(x,1,-4,1,1,2,trim)
    for(let i=0;i<3;i++) for(const s of [-1,1]) b(i*s,0,i,1,1,1,trim)
  })
}

export function drawLandmarks(sites,p,hidden,time,reach=0) {
  for(const s of sites){
    const show=!hidden && dist(s,p)<Math.max(78,reach+8)
    if(show && !s.mesh){
      s.mesh=model(s)
      s.mesh.position.set(s.x,0,s.z)
      s.mesh.rotation.y=s.angle
      scene.add(s.mesh)
      surfaceMesh(s.hull,s.mesh)
      for(const [i,lot] of s.lots.entries()){
        const building=annex(s,i)
        building.position.set(lot.x,0,lot.z)
        building.rotation.y=s.angle
        lot.mesh=building
        scene.add(building)
        surfaceMesh(lot.hull,building)
      }
      if(s.mode==='quiet'){
        s.watch=voxels(.16,b=>{
          b(-2,0,-2,4,6,4,'#273842')
          b(-3,6,-2,6,4,4,'#40535e')
          b(-2,8,2,4,1,1,'#ff5645')
        })
        scene.add(s.watch)
      }
    }
    if(s.mesh){
      s.mesh.visible=show
      for(const lot of s.lots)lot.mesh.visible=show
    }
    if(s.watch){
      s.watch.visible=show
      const x=guardOffset(s,time)
      s.watch.position.set(s.x+x*Math.cos(s.angle),0,s.z-x*Math.sin(s.angle))
      s.watch.rotation.y=s.angle+(Math.cos(time*.65+s.id)>0?1:-1)*1.57
    }
  }
}
export const guardOffset=(s,time)=>4*Math.sin(time*.65+s.id)

// Reserve small lots outside the driving lanes. Leave gaps for shortcuts,
// boat landings and the other districts' doors, even around curved junctions.
export function frontage(sites,avoid,fixture) {
  for(const s of sites) {
    const sn=Math.sin(s.angle), cs=Math.cos(s.angle)
    s.hull=fixture(s.x-1.6*sn,s.z-1.6*cs,3.2,1.05,s.angle)
    s.lots=[]
    if(Math.max(Math.abs(s.x),Math.abs(s.z))<253)continue
    for(const [u,v] of [[0,6],[-6,4],[6,4],[-7,10],[7,10],[0,13],[-12,5],[12,5]]){
      const x=s.x+u*cs-v*sn,z=s.z-u*sn-v*cs
      if(!clear(x,z,3.4) || besideHighway(x,z,3.8))continue
      if(avoid.some(p=>dist({x,z},p)<9) || sites.some(p=>dist({x,z},p)<5))continue
      const hull=fixture(x,z,4.7,4.7,s.angle)
      s.lots.push({x,z,hull})
      if(s.lots.length===3)break
    }
  }
}

function annex({id,region},index) {
  const ink='#18242d',steel='#415865',concrete='#827e71',warm='#ffca81',cold='#81dad3'
  const rust='#984d39',bark='#614433',leaf='#336550'
  return voxels(.32,b=>{
    b(-8,0,-8,16,1,16,ink)
    if([42,47].includes(id)){
      for(const x of [-4,4])for(const z of [-4,4]){
        const h=7+(x+z+8)%5
        b(x-1,1,z-1,2,h,2,bark)
        for(let j=0;j<3;j++)
          b(x-4+j,h-3+2*j,z-4+j,8-j*2,3,8-j*2,j===1?'#51805a':leaf)
        if(id===47)for(let k=0;k<3;k++)b(x+k*2-3,h-2+k%2,z+4,1,1,1,'#ed984e')
      }
    }else if([16,39,40,43,44,45].includes(id)){
      const trim=id===45?'#fd6630':id===40?'#c2afee':cold
      for(let x=-7;x<7;x+=3)for(let z=-7;z<7;z+=3){
        const h=2+Math.abs(x*7+z*13+index)%9
        b(x,1,z,3,h,3,h%2?steel:ink)
        if(h%3===0)b(x,1+h,z,2,2,2,trim)
      }
    }else if([3,8,9,41].includes(id)){
      for(let k=0;k<2;k++){
        const z=7*k-7
        b(-7,1,z,14,7,6,k?steel:rust)
        b(-8,8,z,16,1,7,concrete)
        for(let x=-6;x<=4;x+=5)b(x,4,z+6,3,2,1,k?warm:ink)
      }
      b(2,9,-3,4,2,4,steel)
    }else if([1,35,36,37,46].includes(id)){
      b(-7,1,-7,14,10,14,id===36?concrete:bark)
      for(let i=-5;i<6;i+=4)b(i,4,7,2,5,1,i===-1?ink:warm)
      if(id===36){
        for(let x=-7;x<=5;x+=4)for(const z of [-7,5])b(x,11,z,2,3,2,concrete)
      }else for(let j=0;j<7;j++)b(-8+j,11+j,-8,16-j*2,1,16,j%2?steel:ink)
    }else if(region===1 || id===22 || id===29){
      const h=[18,30].includes(id)?9:14+index*3
      b(-7,1,-7,14,h,14,id===22?concrete:steel)
      for(let y=3;y<h;y+=4)for(const side of [-1,1]){
        b(-7,y,side*7,14,2,1,ink)
        b(side*7,y,-7,1,2,14,ink)
        for(let x=-6;x<6;x+=3)if((x+y+index)%3){
          b(x,y,side*7,2,1,1,id===22?warm:cold)
          b(side*7,y,x,1,1,2,cold)
        }
      }
      b(-8,h+1,-8,16,1,16,ink)
      b(-5,h+2,-5,6,2,7,steel)
      if(id===33 || id===29)for(let i=0;i<5;i++)b(i-5,h+3+i,-4,10-i,1,8,concrete)
    }else{
      b(-7,1,-7,14,9,14,steel)
      b(-8,10,-8,16,1,16,ink)
      for(let y=2;y<8;y+=2)b(-5,y,7,10,1,1,y===6?warm:concrete)
      for(const x of [-5,2]){
        const h=index===0?13:5
        b(x,11,-5,3,h,3,rust)
        b(x,9+h,-5,3,2,3,concrete)
        b(x,11+h,-5,3,1,3,ink)
      }
    }
  })
}
