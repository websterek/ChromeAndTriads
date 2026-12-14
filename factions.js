import * as T from 'three'
import { bots, dist, robot, scene, stride } from './world.js'
import { clear } from './layout.js'
import { chasePoint, lineOpen, pathTo } from './navigation.js'
import { margin } from './roads.js'

const districts = [
  ['Foundry Docks', 'Iron Lotus', 'Missing Shipment', 'Lotus dockhands are moving sealed Zero-Day Chips off the books.', 0x5ba9aa],
  ['Rust Belt', 'Piston-Heads', 'Cold Iron', 'Torq’s crew left a cache of prototype servo regulators by the scrapyard.', 0xc98b55],
  ['Neon Pagoda', 'Pagoda House', 'House Edge', 'A courier hid the casino’s counterfeit credit cores near the waterfront.', 0x9d8dbb],
]

export function createFactions(data, anchors, api) {
  const standing = data.factions ??= {}
  let live
  let reflexUntil = 0, reflexReady = 0

  const sites = districts.map(([name, faction, title, lead, color], i) => {
    const anchor = anchors[i]
    const positions = []
    for (const r of [12, 17, 22, 27]) {
      for (let j = 0; j < 20; j++) {
        const angle = j * Math.PI / 10
        const point = {x:anchor.x + r * Math.cos(angle), z:anchor.z + r * Math.sin(angle)}
        if (clear(point.x, point.z, 1.15)) positions.push(point)
      }
    }
    const offRoad = positions.filter(p => margin(p.x,p.z)>.65)
    const cache = offRoad.find(p => offRoad.some(q => dist(p,q)>7 && dist(p,q)<12 && lineOpen(p,q,.6)))
    if (!cache) return null
    const post = offRoad.find(p => dist(p,cache)>7 && dist(p,cache)<12 && lineOpen(p,cache,.6))
    const contact = offRoad.find(p => dist(p,cache)>20 && dist(p,post)>15 && pathTo(cache,p).length)
    if (!contact) return null
    const patrol = offRoad.find(p => dist(p,post)>4 && dist(p,post)<8 && lineOpen(p,post,.6)) || post
    const second = offRoad.find(p => dist(p,post)>2.4 && dist(p,post)<5 && lineOpen(p,post,.6)) || patrol
    const site = {name,faction,title,lead,cache,post,patrol,second,contact:{...contact,name:faction+' broker',factionRoute:true},color}
    site.beacon = new T.Mesh(new T.BoxGeometry(.48,1,.48), new T.MeshLambertMaterial({color:0x333842,emissive:color,emissiveIntensity:.42}))
    site.beacon.position.set(contact.x,.5,contact.z)
    site.beacon.add(new T.Mesh(new T.BoxGeometry(.62,.13,.62), new T.MeshBasicMaterial({color})))
    site.beacon.children[0].position.y=.48
    scene.add(site.beacon)
    return site
  }).filter(Boolean)

  const score = site => standing[site.faction] || 0
  const trusted = () => sites.some(site => score(site)>=3)
  const current = () => live
  const nearby = p => sites.find(site => Math.min(dist(site.contact,p),dist(site.cache,p))<27)
  const active = time => time < reflexUntil
  function reflex(time) {
    if (time < reflexReady) return 'Reflex drive cooling down'
    reflexUntil = time + 1.35
    reflexReady = time + 9
    return ''
  }

  function begin(site, rescue=false) {
    const locked=api.restriction()
    if (live || locked) return api.tip(locked || 'Finish the active faction contract first')
    const {cache,post,second,color} = site
    const title=rescue?'Missing courier':site.title
    const g = new T.Group()
    const housing = new T.Mesh(new T.BoxGeometry(.92,.9,.72),new T.MeshLambertMaterial({color:0x303540}))
    const lamp = new T.Mesh(new T.BoxGeometry(.24,.12,.14),new T.MeshBasicMaterial({color}))
    housing.position.y=.48
    lamp.position.set(0,1.08,0)
    g.add(housing,lamp)
    g.position.set(cache.x,0,cache.z)
    const cone = new T.Mesh(new T.CircleGeometry(7,28,Math.PI*.29,Math.PI*.42),
      new T.MeshBasicMaterial({color,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}))
    cone.rotation.x=-Math.PI/2
    cone.position.y=.045
    g.add(cone)
    scene.add(g)
    const camera = {...cache,g,role:'Cache camera',network:true,locks:2,name:'Trace camera'}
    const guards = [post,second].map((p,i) => {
      const o = robot(p.x,p.z,'Officer',false,false,i)
      Object.assign(o,{gang:true,resolve:2,factionGuard:true})
      o.g.rotation.y = Math.atan2(o.x-cache.x,o.z-cache.z)
      return o
    })
    const captive=rescue?robot(cache.x+.95,cache.z,'Courier',false,false,2):null
    if(captive)captive.escort=true
    live = {site,title,camera,guards,lamp,cone,captive,stage:'retrieve',alarm:false,jamUntil:0}
    live.target = {...cache,name:rescue?'Detained courier':'Sealed cache',factionRoute:true}
    api.pin(live.target)
    api.brief(title,camera,[
      [site.faction,rescue?'Our courier never came back. A rival crew is holding them by that signal mast. Walk them back here.':site.lead],
      [site.faction,'The camera sweeps the cache and guards change posts. Approach from behind cover, loop the camera with Q, or take the guards down.'],
    ])
  }

  function finish() {
    if (!live) return
    const {guards,camera,target,captive} = live
    for (const guard of guards) {
      api.release(guard)
      scene.remove(guard.g)
      const index=bots.indexOf(guard)
      if(index!==-1)bots.splice(index,1)
    }
    scene.remove(camera.g)
    if(captive){
      scene.remove(captive.g)
      const index=bots.indexOf(captive)
      if(index!==-1)bots.splice(index,1)
    }
    for (const mesh of camera.g.children) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    api.unpin(target)
    live = null
  }

  function alarm() {
    if (!live || live.alarm || live.stage !== 'retrieve') return
    live.alarm = true
    live.lamp.material.color.setHex(0xff754b)
    api.disturb(live.site.cache)
    api.tip('Cache alarm • Guards are moving to cover')
  }
  function traceFailed(camera) {
    if(camera===live?.camera)alarm()
  }
  function jam(camera, time, temporary = false) {
    if (camera !== live?.camera || live.stage !== 'retrieve') return
    live.jamUntil = temporary ? time + 8 : Infinity
    api.tip(temporary ? 'Camera loop • 8 seconds' : 'Camera bypassed • Guards still active')
  }
  function noise(p,radius) {
    if (live?.stage==='retrieve' && radius>=10 && dist(p,live.site.cache)<radius) alarm()
  }
  function sees(o,p) {
    const d = dist(o,p)
    return d < 8 && d > .05 && lineOpen(o,p,.16) &&
      (Math.sin(o.g.rotation.y)*(o.x-p.x)+Math.cos(o.g.rotation.y)*(o.z-p.z))/d > .64
  }
  function routed() {
    return live?.stage==='deliver' ? live.captive?'Walk the courier back to the broker':
      'Take the cargo to the broker • Avoid a police pursuit' :
      live?.alarm ? 'Disable the guards to force the cache open' :
      'Q to scan the camera • E behind a guard or at the cache'
  }
  function tick(dt, state) {
    if (!live) return
    const {site,camera,guards,lamp,cone,captive} = live
    const {p,time,grounded,clock} = state
    if(live.stage==='deliver'){
      if(!captive||captive.fall||captive.dazed>time)return
      if(!grounded||dist(captive,p)<1.9||dist(captive,p)>45){stride(captive,0,dt);return}
      const next=chasePoint(captive,p,time)
      const d=dist(captive,next)
      if(d>.15){
        const speed=Math.min(5.3,d/dt)
        api.move(captive,(next.x-captive.x)*speed*dt/d,(next.z-captive.z)*speed*dt/d)
        captive.g.rotation.y=Math.atan2(captive.x-next.x,captive.z-next.z)
        stride(captive,speed,dt)
      }
      return
    }
    const jammed = live.jamUntil > time || api.dark(camera)
    lamp.material.color.setHex(jammed ? 0x72d9ab : live.alarm ? 0xff754b : site.color)
    lamp.scale.y = jammed ? 1 : .9 + .36 * Math.sin(time*5)
    if (dist(p,camera)>52) return
    camera.g.rotation.y = Math.atan2(camera.x-site.post.x,camera.z-site.post.z)+Math.sin(clock*.41)*.9
    cone.visible = !jammed
    if (!live.alarm && !jammed && grounded && sees(camera,p)) {
      live.exposure = (live.exposure || 0) + dt
      if (live.exposure>1.05) alarm()
    } else live.exposure = Math.max(0,(live.exposure || 0)-dt)
    for (const [i,o] of guards.entries()) {
      if (o.fall) continue
      if (!o.resolve) {o.g.rotation.z=1.45;continue}
      if (o.dazed>time) continue
      if (live.alarm && grounded && dist(o,p)<21) {
        api.engage(o,p,dt,i)
        continue
      }
      const atPost = (Math.floor(clock/10)+i)%2===0
      const next = atPost ? i ? site.second : site.post : i ? site.post : site.patrol
      const d = dist(o,next)
      if (d>.7) {
        api.move(o,(next.x-o.x)*dt*2/d,(next.z-o.z)*dt*2/d)
        o.g.rotation.y = Math.atan2(o.x-next.x,o.z-next.z)
        stride(o,2,dt)
      } else {
        const turn = Math.atan2(o.x-camera.x,o.z-camera.z)
        o.g.rotation.y = turn + Math.sin(clock*.38+i)*1.4
        stride(o,0,dt)
      }
      if (!live.alarm && grounded && sees(o,p)) {
        o.suspicion = (o.suspicion || 0) + dt
        if(o.suspicion>(score(site)<0 ? .42 : .75)) alarm()
      } else o.suspicion = Math.max(0,(o.suspicion || 0)-dt)
    }
  }

  function deliver(site, fenced) {
    if (live?.site!==site || live.stage!=='deliver') return
    if(api.wanted()) return api.tip('Lose the patrol before making the exchange')
    if(live.captive&&(live.captive.fall||dist(live.captive,site.contact)>5))return api.tip('Wait for the courier to reach the broker')
    const loud = live.alarm
    standing[site.faction] = Math.max(-6, Math.min(8, score(site)+(fenced ? -2 : loud ? 1 : 2)))
    api.reward(live.captive ? 575 : fenced ? 720 : loud ? 360 : 460, fenced ? 0 : loud ? 1 : 2)
    if (fenced) api.heat(15)
    finish()
    api.save()
    api.tip(fenced ? 'Cargo fenced • Broker standing fell • Heat increased' : 'Delivery complete • '+site.faction+' standing '+score(site))
  }

  function broker(site) {
    api.menu(site.faction+'  /  '+site.name,site.lead+'<br>Standing '+score(site)+' • Charging access at +2 • Reflex drive at +3',[
      ...(!live ? [
        [site.title,()=>begin(site)],
        ...(score(site)>=2?[['Missing courier • ₡575',()=>begin(site,true)]]:[]),
      ] : []),
      ...(live?.site===site && live.stage==='deliver' ? [
        [live.captive?'Bring the courier home • ₡575':'Honour the contract • ₡'+(live.alarm ? 360 : 460),()=>deliver(site,false)],
        ...(!live.captive?[['Sell to a rival • ₡720 • +Heat, −2 standing',()=>deliver(site,true)]]:[]),
      ] : []),
      ...(score(site)>=2 ? [['Use the crew’s charging socket',()=>api.wanted() ? api.tip('Lose the patrol first') : api.recharge()]] : []),
    ],'job')
  }

  function action(run, {p,time,grounded}) {
    if (!grounded) return ''
    if (live?.stage==='retrieve') {
      const guard = live.guards.find(o => o.resolve && !o.fall && dist(o,p)<1.9 && !sees(o,p) &&
        lineOpen(o,p,.18) && (p.x-o.x)*Math.sin(o.g.rotation.y)+(p.z-o.z)*Math.cos(o.g.rotation.y)>0)
      if (guard) {
        if (run) {
          api.disable(guard,p)
          api.tip('Guard disabled • No alarm')
        }
        return 'Disable guard from behind'
      }
      if (dist(p,live.camera)<2.05) {
        const guards = live.guards.some(o=>o.resolve)
        const jammed = live.jamUntil>time || api.dark(live.camera)
        const watched = !jammed && (sees(live.camera,p) || live.guards.some(o=>o.resolve && sees(o,p)))
        const blocked = live.alarm ? guards : watched
        if (run && !blocked) {
          live.stage = 'deliver'
          live.camera.g.visible=false
          live.guards.forEach(o=>api.cease(o))
          live.target=live.site.contact
          api.pin(live.target)
          api.tip(live.captive ? 'Courier released • Walk beside them to the broker' : live.alarm ? 'Cache forced open • Take the cargo to the broker' : jammed ? 'Cargo extracted under camera bypass' : 'Cargo extracted during the guard shift')
        } else if (run && watched) alarm()
        return blocked ? live.alarm ? 'Cache locked • Disable the guards' : 'Cache watched • Q to scan the camera' : live.captive?'Release the courier':'Lift the sealed cargo'
      }
    }
    const site = sites.find(s=>dist(s.contact,p)<2.7)
    if (!site) return ''
    if (run) broker(site)
    return 'Talk to '+site.faction+' broker'
  }

  function open() {
    api.menu('Faction territories','Visit the street beacons to meet brokers and pick up work.',[
      ...sites.map(site=>[site.name+' • '+site.faction+' • '+score(site),()=>api.pin(site.contact)]),
      ...(live ? [['Track '+live.title,()=>api.pin(live.target)],['Abandon '+live.title,finish]] : []),
    ],'job')
  }
  return {sites,current,nearby,open,action,tick,jam,noise,traceFailed,routed,reflex,active,trusted,finish}
}
