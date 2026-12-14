// Use the actual Planck hulls, including refitted cargo and the rotating shaft of
// a broken lamp. Queries do not add mass to traffic or wake sleeping bodies.
import { Circle, Transform, Manifold, WorldManifold, CollideCircles, CollidePolygonCircle } from 'planck'
import { level } from './layout.js'
import { collisionBase, collisionHeight, bandsOverlap, rampOverlap } from './collisionHeight.js'

const discs = new Map(), pose = new Transform(), manifold = new Manifold(), contact = new WorldManifold()

export function bodyContact(fixture,x,z,y,r=.48,actor) {
  const body=fixture.getBody(), o=body.getUserData(), detail=fixture.getUserData()
  if(o){
    const local=o.type ? body.getLocalPoint({x,y:z}) : null
    if(!bandsOverlap(y,1.66,collisionBase(o),collisionHeight(o,local?.y)))return
  }else{
    if(detail===true || detail?.gate || detail?.pole?.fall)return
    if(detail?.rampRoute!==undefined){
      if(detail.underGrade && (actor?.deck===detail.rampRoute ||
        (z-(actor?.z??z))*detail.underGrade>=0))return
    }else{
      const top=detail?.sample?.(x,z) || detail?.walkTop || detail?.top || 1.3
      if(y>=top-.025)return
    }
  }
  const shape=fixture.getShape(), transform=body.getTransform()
  pose.p.set(x,z)
  if(!discs.has(r))discs.set(r,Circle(r))
  const feet=discs.get(r)
  const collide=shape.getType()==='circle'?CollideCircles:CollidePolygonCircle
  collide(manifold,shape,transform,feet,pose)
  if(!manifold.pointCount)return
  manifold.getWorldManifold(contact,transform,shape.getRadius(),pose,r)
  const depth=-contact.separations[0]
  if(detail?.rampRoute!==undefined &&
    !rampOverlap(detail,contact.points[0].y,y,r<=.3?.85:1.66,actor?.deck))return
  if(depth>.00001)return {nx:contact.normal.x,nz:contact.normal.y,depth,object:o||detail||body}
}

function personContact(o,x,z,y,r=.48) {
  const base=level(o)+(o.toss?.lift||0)
  if(y>=base+(o.fall || o.defeated || o.aid ? .62 : o.machine ? .98 : 1.7) || y+1.7<=base)return
  const dx=x-o.x,dz=z-o.z
  const reach=r+(o.machine ? .59 : o.fall ? .56 : .49)
  if(dx*dx+dz*dz>=reach*reach)return
  const d=Math.hypot(dx,dz)
  return {nx:d?dx/d:1,nz:d?dz/d:0,depth:reach-d,object:o}
}

// Resolve the deepest overlap first, then recheck adjacent surfaces at corners.
export function footContact(world,people,actor,x,z,y,r=.48,ignoreFast=false,ascending=false) {
  let best
  // Incoming traffic and flying cargo have their own impact response. Leave
  // them in contact until that pass. Upward jumps can mount vehicle roofs.
  world.queryAABB({lowerBound:{x:x-r,y:z-r},upperBound:{x:x+r,y:z+r}}, fixture=>{
    const o=fixture.getBody().getUserData()
    if(o===actor || (ascending && o?.type) || (ignoreFast && o && fixture.getBody().getLinearVelocity().lengthSquared()>20))return true
    const hit=bodyContact(fixture,x,z,y,r,actor)
    if(hit && (!best || hit.depth>best.depth))best=hit
    return true
  })
  for(const other of people){
    if(other===actor)continue
    const hit=personContact(other,x,z,y,r)
    if(hit && (!best || hit.depth>best.depth))best=hit
  }
  return best
}
