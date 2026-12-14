import * as T from 'three'
import { clear } from './layout.js'
import { margin } from './roads.js'
import { besideHighway } from './frontier.js'
import { invalidateNavigationAround } from './navigation.js'
import { attachBody, removeStreetFixture, streetFixture } from './physics.js'
import { dropCargo, pushCargo } from './tumble.js'

const panels = new T.MeshLambertMaterial({color:0x536d78})
const trim = new T.MeshLambertMaterial({color:0x273945})
const amber = new T.MeshLambertMaterial({color:0xd9a059})
const lamp = new T.MeshBasicMaterial({color:0xffa044})
const shadow = new T.MeshBasicMaterial({color:0x111921,opacity:.32,transparent:true,depthWrite:false})

function box(group, material, x,y,z,w,h,d) {
  const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),material)
  mesh.position.set(x,y,z)
  group.add(mesh)
  return mesh
}

export function destructibleSites({scene, anchors, reserved, props, bodies, fx, tip, sound, blast, near, lineOpen}) {
  const sites = []
  for (const anchor of anchors) {
    for (let n=0;n<64;n++) {
      const angle=n*2.4, radius=8+n*.26
      const x=anchor.x+Math.cos(angle)*radius,z=anchor.z+Math.sin(angle)*radius
      const point={x,z}
      if (!clear(x,z,2.4) || margin(x,z)<2.8 || besideHighway(x,z,2.1) || reserved.some(o=>near(o,point,4.7))) continue
      const tank={x:x+2.6,z}
      if (!clear(tank.x,tank.z,1) || margin(tank.x,tank.z)<1.4 || besideHighway(tank.x,tank.z,1)) continue
      const g=new T.Group()
      g.position.set(x,0,z)
      scene.add(g)
      box(g,panels,0,1.25,0,2.8,2.5,2.4)
      box(g,trim,0,2.65,0,3.2,.3,2.75)
      box(g,trim,0,.92,1.22,1.3,1.85,.08)
      box(g,amber,0,2.25,1.23,1.9,.18,.1)
      for (const side of [-1,1]) box(g,trim,side*1.35,1.3,0,.15,2.6,2.5)
      const fixture=streetFixture(x,z,2.8,2.4,0,2.8)
      const site={x,z,g,fixture,integrity:100,stage:'standing'}
      sites.push(site)

      const tg=new T.Group()
      tg.position.set(tank.x,0,tank.z)
      scene.add(tg)
      for (const dz of [-.38,.38]) {
        const cell = new T.Mesh(new T.CylinderGeometry(.3,.34,1.1,10),amber)
        cell.position.set(0,.62,dz)
        tg.add(cell)
        box(tg,trim,0,.27,dz,.67,.1,.66)
        box(tg,lamp,0,1.2,dz,.17,.1,.17)
      }
      Object.assign(tank,{g:tg,fixture:streetFixture(tank.x,tank.z,.7,1.45,0,1.22),
        integrity:22,stage:'standing',tank:true})
      sites.push(tank)
      reserved.push(site,tank)
      invalidateNavigationAround(site,6)
      break
    }
  }

  function stress(site, force, point) {
    if(site.stage!=='standing' || site.integrity<=0) return
    site.integrity-=force
    site.source={x:point.x,z:point.z}
    if (!site.tank && site.integrity>0 && site.integrity<=55) {
      site.g.children[1].rotation.z=.055
      site.g.children[3].visible=false
    }
  }
  function hit(point, force) {
    if(point.y>3 || point.y<0) return false
    const site=sites.find(o=>o.stage==='standing' && o.integrity>0 &&
      Math.abs(o.x-point.x)<o.fixture.w*.5+.12 && Math.abs(o.z-point.z)<o.fixture.d*.5+.12 &&
      point.y<=o.fixture.top)
    if(!site)return false
    stress(site,force,point)
    fx.spray(point,point.y,site.tank?0xffb94e:0xd6c197,8)
    return true
  }
  function shock(point, floor, force, range) {
    if(floor>2)return
    for(const site of sites) {
      const dx=site.x-point.x,dz=site.z-point.z,d=Math.hypot(dx,dz)
      if(d>=range || site.stage!=='standing')continue
      const ratio=Math.max(Math.abs(dx)/(site.fixture.w*.5+.15),Math.abs(dz)/(site.fixture.d*.5+.15))
      const edge=ratio>1 ? 1-1/ratio : 0
      const face={x:point.x+dx*edge,z:point.z+dz*edge}
      // Trace to the facade surface, before entering its own collider.
      if(edge>0 && !lineOpen(point,face,.02))continue
      stress(site,force*(1-d/range),point)
    }
  }
  function debris(site) {
    const heading=Math.atan2(site.z-site.source.z,site.x-site.source.x)
    const pieces=site.tank?2:5
    for(let i=0;i<pieces;i++){
      const a=heading+(i-(pieces-1)*.5)*.51
      const dx=Math.cos(a),dz=Math.sin(a)
      const x=site.x+dx*(.4+i*.19),z=site.z+dz*(.4+i*.19)
      const g=new T.Group()
      const wide=i===0&&!site.tank
      box(g,i%2?trim:panels,0,wide?.15:.27,0,wide?1.68:.64,wide?.3:.54,wide?1.05:.68)
      const disc=new T.Mesh(new T.CircleGeometry(.65,12),shadow)
      disc.rotation.x=-Math.PI/2
      disc.position.y=.045
      g.add(disc)
      g.position.set(x,0,z)
      scene.add(g)
      const cargo={x,z,g,angle:a,cargo:true,machine:true,role:site.tank?'Tank fragments':'Kiosk debris'}
      props.push(cargo)
      bodies.push(cargo)
      attachBody(cargo)
      dropCargo(cargo,site.tank?.62:1.25+i*.14)
      pushCargo(cargo,dx*(7+i),dz*(7+i),site,.42,.48)
    }
  }
  function tick(dt, player) {
    for(const site of sites) {
      if(site.stage==='gone')continue
      if(site.stage==='standing') {
        if(site.integrity>0)continue
        site.stage='breaking'
        site.age=0
        site.sparkAt=0
        if(near(player,site,24))tip(site.tank?'Plasma tanks venting • Keep clear':'Kiosk collapsing • Clear the frontage')
      }
      site.age+=dt
      const duration=site.tank?1.55:.64
      if(site.age<duration) {
        if(site.sparkAt<=site.age){
          site.sparkAt=site.age+.13
          fx.spray(site,site.tank?1.2:2.5,site.tank?0xff9641:0xc2a78a,12)
        }
        if(!site.tank) {
          const progress=site.age/duration
          site.g.rotation.x=.24*progress*progress
          site.g.rotation.z=-.21*progress*progress
          site.g.position.y=-1.05*progress*progress
        }
        continue
      }
      site.stage='gone'
      site.g.visible=false
      removeStreetFixture(site.fixture)
      invalidateNavigationAround(site,5)
      debris(site)
      if(site.tank)blast(site)
      else {
        sound('crash',site)
        fx.shockwave(site,.05,3,0xcbab82,.42)
        fx.spray(site,.15,0xc0ad8e,32)
      }
    }
  }
  return {sites,hit,shock,tick}
}
