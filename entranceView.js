import {Vector3} from 'three'
import {openAt} from './exteriors.js'
import {lineOpen,pathTo} from './navigation.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const entrancePoint=site=>site.approach||site

export function canEnter(site,player,range=3.15) {
  const door=entrancePoint(site)
  return distance(door,player)<range && lineOpen(player,door,.24)
}

export function entranceView(marker) {
  const direction=new Vector3(), projected=new Vector3(), doorway=new Vector3()
  let cached
  function screen(camera,p,y) {
    projected.set(p.x,y,p.z).project(camera)
    return {x:(1+projected.x)*innerWidth/2,y:(1-projected.y)*innerHeight/2}
  }
  function hiddenByFacade(camera,point,y) {
    camera.getWorldDirection(direction).negate()
    for(let d=.65;d<=32;d+=.65){
      if(!openAt(point.x+direction.x*d,point.z+direction.z*d,y+direction.y*d,0))return true
    }
    return false
  }
  return (camera,player,site,prompt,translate)=>{
    marker.hidden=true
    if(!site?.entrance){cached=null;return null}
    const door=entrancePoint(site)
    const near=distance(player,door)
    const direct=lineOpen(player,door,.35)
    site.entrance.getWorldPosition(doorway)
    // The trigger stands outside the wall, so this ray needn't cross the
    // door's own frame when the entrance faces the camera.
    const hidden=hiddenByFacade(camera,door,1.35)
    const reveal=hidden&&near<7&&direct
      ? {x:doorway.x,y:1.55,z:doorway.z,weight:Math.min(1,(7-near)/2.5)} : null
    let at=door, cue='door'
    if(!direct){
      if(cached?.site!==site||distance(player,cached.from)>1.65){
        cached={site,from:{x:player.x,z:player.z},route:pathTo(player,door,false,null,2200)}
      }
      at=cached.route.find(p=>distance(p,player)>3.2 && distance(p,player)<15 && lineOpen(player,p,.32))
      if(!at)return reveal
      cue='corner'
    }else if(!hidden && near>11)return reveal
    const usable=direct && /^(Enter |Wejdź do )/.test(prompt)
    const box=screen(camera,at,cue==='corner' ? .75 : 2.55)
    if(box.x<75||box.x>innerWidth-75||box.y<65||box.y>innerHeight-65)return reveal
    if(cue==='corner'){
      const from=screen(camera,player,.75)
      const dx=box.x-from.x,dy=box.y-from.y
      marker.setAttribute('data-direction',Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))
    }
    marker.setAttribute('data-cue',cue)
    marker.setAttribute('data-usable',String(usable))
    marker.lastElementChild.textContent=usable?translate('Enter'):cue==='corner'?translate('Around the corner'):translate('Entrance')
    marker.style.left=Math.round(box.x)+'px'
    marker.style.top=Math.round(box.y)+'px'
    marker.hidden=false
    return reveal
  }
}
