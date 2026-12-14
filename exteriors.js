// Facades and roof decks in world metres. Keep the surface data independent
// of render visibility, so a fading building can still catch a jump.
export const deckHeights=[28.8,28.8,22.8,13.2,11.2,9.2]
const cells=new Map()
const cell=(x,z)=>Math.floor(x/24)+64*Math.floor(z/24)
export const exteriors=[]
function register(s){
  const reach=Math.hypot(s.sx,s.sz)*9.75+5
  for(let x=Math.floor((s.x-reach)/24);x<=Math.floor((s.x+reach)/24);x++)
    for(let z=Math.floor((s.z-reach)/24);z<=Math.floor((s.z+reach)/24);z++){
      const k=x+64*z
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(s)
    }
  exteriors.push(s)
  return s
}
export function walkway(x,z,width,depth,top){
  register({x,z,sx:width/19.5,sz:depth/19.5,turn:0,bottom:top-.4,top,walkway:true})
}
export function nearby(x,z){return cells.get(cell(x,z))||[]}
export function foundation(g,width,depth,top,block={},round=false){
  return register(Object.assign(block,{x:g.position.x,z:g.position.z,turn:g.rotation.y,
    sx:width/19.5,sz:depth/19.5,bottom:0,top,round}))
}
export function tier(root,x,z,w,d,bottom,top,round=false){
  const c=Math.cos(root.turn),s=Math.sin(root.turn)
  return register({root,turn:root.turn,x:root.x+x*root.sx*c+z*root.sz*s,z:root.z-x*root.sx*s+z*root.sz*c,
    sx:w*root.sx/19.5,sz:d*root.sz/19.5,bottom,top,round})
}
export function local(s,x,z){
  const c=Math.cos(s.turn),a=Math.sin(s.turn)
  return {x:(x-s.x)*c-(z-s.z)*a,z:(x-s.x)*a+(z-s.z)*c}
}
export function covers(s,x,z,pad=0){
  const p=local(s,x,z),u=p.x/(9.75*s.sx+pad),v=p.z/(9.75*s.sz+pad)
  return s.round ? u*u+v*v<=1 : Math.max(Math.abs(u),Math.abs(v))<=1
}
export function roofBelow(x,z,before,after){
  let best
  for(const s of nearby(x,z)){
    if(s.top<=before+.0001 && s.top>=after && (!best||s.top>best.top) && covers(s,x,z))best=s
  }
  return best
}
export function openAt(x,z,y,pad=.25){
  return !nearby(x,z).some(s=>s.bottom<=y && s.top>y+.05 && covers(s,x,z,pad))
}

// Test the hull volume, including the underside of elevated walkways.
export function openSpan(x,z,bottom,top,pad=0){
  return !nearby(x,z).some(s=>s.bottom<top-.025 && s.top>bottom+.025 && covers(s,x,z,pad))
}
export function ceilingAbove(x,z,before,after,pad=0){
  let ceiling=Infinity
  for(const s of nearby(x,z)){
    if(s.bottom>=before-.025 && s.bottom<=after && covers(s,x,z,pad))
      ceiling=Math.min(ceiling,s.bottom)
  }
  return ceiling
}
