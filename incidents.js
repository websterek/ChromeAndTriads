import * as T from 'three'
import { scene, places, dist, voxels, props } from './world.js'
import { clear, level } from './layout.js'
import { curbs } from './roads.js'
import { lineOpen, pathTo } from './navigation.js'
import { randomChoice, shuffleBag } from './variety.js'

const armored=['Armored transfer','Inspect the jammed armored carrier','#b59c76']
const events = [
  ['Lost parcel', 'Collect parcel • 90 s • ₡180', '#ffd063'],
  ['Night kitchen', 'Visit soup cart', '#ff926b'],
  ['Busker', 'Play along • ₡90 + 1 REP', '#ef92ff'],
  ['Stranded sweeper', 'Check the battery', '#73ffcd'],
]

// Keep the street furniture and its materials for the entire session.
function model(name, accent) {
  const ink = '#182544',
    steel = '#819db5',
    light = '#ffffd5'
  return voxels(0.08, (f) => {
    if (name === 'Lost parcel') {
      f(-7, 0, -6, 14, 10, 12, '#b76731')
      f(-7, 9, -6, 14, 2, 12, accent)
      f(-2, 0, -6, 4, 11, 12, accent)
      f(-5, 11, 0, 6, 1, 4, light)
    } else if (name === 'Night kitchen') {
      for (const x of [-10, 7]) {
        f(x, 0, -3, 3, 6, 6, ink)
        f(x, 11, -4, 2, 13, 2, steel)
      }
      f(-11, 4, -5, 22, 9, 10, '#b74437')
      f(-12, 12, -6, 24, 2, 12, light)
      for (let x = -12; x < 12; x += 4) f(x, 22, -7, 4, 4, 14, x % 8 ? accent : light)
      f(-7, 14, -3, 8, 4, 7, steel)
      f(-6, 18, -2, 6, 1, 5, accent)
      f(4, 14, 1, 4, 3, 4, light)
    } else if (name === 'Busker') {
      for (const x of [-9, 3]) {
        f(x, 0, -4, 6, 13, 8, ink)
        for (const y of [2, 8]) f(x + 1, y, 4, 4, 3, 1, accent)
      }
      f(-3, 4, -3, 6, 11, 6, steel)
      f(-5, 14, -4, 10, 7, 8, ink)
      for (const x of [-3, 1]) f(x, 16, 4, 2, 2, 1, accent)
      f(-6, 9, 3, 12, 4, 4, accent)
      f(4, 12, 4, 8, 2, 2, light)
    } else {
      f(-8, 0, -6, 16, 4, 12, ink)
      f(-7, 4, -5, 14, 6, 10, steel)
      f(-5, 10, -4, 10, 5, 8, ink)
      f(-3, 12, 4, 6, 1, 1, '#ff496a')
      for (const x of [-10, 4]) f(x, 1, 4, 6, 2, 5, accent)
    }
  })
}

export function streetEvents({ life, menu, tip, energy, spend, heal, beat, reward, release, crime, fight, track, loud }) {
  const deck = shuffleBag(events)
  const objects = new Map(
    events.map(([name, , color]) => {
      const mesh = model(name, color)
      mesh.visible = false
      scene.add(mesh)
      return [name, mesh]
    }),
  )
  const ring = new T.Mesh(new T.RingGeometry(1.38, 1.52, 32), new T.MeshBasicMaterial())
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)
  const spots = [...curbs(12)].filter(
    (o) =>
      clear(o.x, o.z, 1.1) && !places.some((v) => dist(v, o) < 5) && !life.sites.some((v) => dist(v, o) < 4),
  )
  let working
  let active,
    elapsed = 0,
    wait = 90 + Math.random() * 30,
    slot = 0,
    previous
  function finish() {
    if (!active) return
    release(active)
    objects.get(active.kind).visible = ring.visible = false
    active = null
  }
  function start(p, now) {
    // One blackout opportunity per five encounters, never in the first two.
    if (slot % 5 === 2) {
      const nearby = life.sites.filter((o) => dist(o, p) < 31 && o.cool <= now)
      if (nearby.length && life.breakGrid(randomChoice(nearby), 'storm')) return true
    }
    const candidates = spots.filter(
      (o) =>
        clear(o.x,o.z,1.1) && dist(o, p) > 9 &&
        dist(o, p) < 31 &&
        (!previous || dist(previous, o) > 7) &&
        !props.some((prop) => dist(prop, o) < 2),
    )
    if (!candidates.length) return false
    const site = randomChoice(candidates)
    const [kind, prompt, color] = slot>0&&slot%7===6&&crime&&!active ? armored : deck()
    const shop =
      (kind === 'Lost parcel'||kind==='Armored transfer') &&
      places.find((o) => dist(o, site) > 10 && dist(o, site) < 40 && pathTo(site, o).length)
    if ((kind === 'Lost parcel'||kind==='Armored transfer') && !shop) {
      // A parcel needs a street address. Keep the deck moving in sparse areas.
      return false
    }
    previous = site
    active = { ...site, kind, name: kind, prompt, color, shop, remaining: 65, notice: 6 }
    if(!objects.has(kind)){
      const custom=model(kind,color)
      custom.visible=false
      scene.add(custom)
      objects.set(kind,custom)
    }
    const mesh = objects.get(kind)
    mesh.position.set(site.x, 0, site.z)
    mesh.rotation.y = site.angle - (site.side * Math.PI) / 2
    ring.material.color.set(color)
    return true
  }
  function tick(dt, now, p, free) {
    if(working){
      const {mesh,site}=working
      const t=working.age+=dt
      const travel=working.length*(1-Math.cos(t*.55))*.5
      mesh.position.set(site.x+Math.sin(site.angle)*travel,.035*Math.abs(Math.sin(t*18)),site.z+Math.cos(site.angle)*travel)
      mesh.rotation.y=site.angle+(Math.sin(t*.55)>0?Math.PI:0)
      if(t>25||dist(site,p)>50){mesh.visible=false;working=null}
    }
    if (!free) return
    elapsed += dt
    if (!active && elapsed >= wait && !life.faults.size) {
      elapsed = 0
      if (!start(p, now)) {
        wait = 20
        return
      }
      slot++
      wait = 120 + Math.random() * 60
    }
    if (!active) return
    active.remaining -= dt
    active.notice -= dt
    if (active.remaining <= 0 || (!active.carry && dist(active, p) > 68)) return finish()
  }
  function draw(p, now, free) {
    if (!active) return
    const near = free && dist(active, p) < 48
    const mesh = objects.get(active.kind)
    mesh.visible = near && !active.carry
    ring.visible = near
    ring.position.set(active.x, 0.12, active.z)
    ring.scale.setScalar(1 + 0.08 * Math.sin(now * 4))
  }
  function action(host, run) {
    if (
      !active ||
      host.machine ||
      level(host) > 1 ||
      dist(active, host) > 2.8 ||
      !lineOpen(active, host, 0.1)
    )
      return ''
    const event = active
    if (!run) return event.prompt
    const pay = (amount) => {
      finish()
      reward(amount)
    }
    switch (event.kind) {
      case 'Lost parcel':
        if (event.carry) pay(180)
        else {
          Object.assign(event, {
            x:event.shop.x, z:event.shop.z, name:event.shop.name,
            prompt:'Hand over parcel', carry:true, remaining:90,
          })
          objects.get(event.kind).visible=false
          tip('Lost parcel • '+event.name+' • 90 s')
        }
        break
      case 'Armored transfer': {
        if(event.carry){pay(425);break}
        const extract=(loudEntry=false)=>{
          if(active!==event||event.carry)return
          const point={x:event.x,z:event.z}
          if(loudEntry)loud(point)
          Object.assign(event,{
            x:event.shop.x,z:event.shop.z,name:event.shop.name,
            prompt:'Deliver the recovered chips',carry:true,remaining:100,
          })
          objects.get(event.kind).visible=false
          crime(loudEntry?24:8)
          track(event)
          tip('Chips secured • Lose the patrol and find the fence')
        }
        menu('Armored transfer','The carrier is stranded and a recovery team is on its way. The street fence will pay ₡425 for the chips.',[
          ['Bypass cargo lock • 24 Link',()=>{
            if(host.role!=='Engineer'&&energy()<24)return tip('Need an Engineer shell or 24 Link')
            if(host.role!=='Engineer')spend(24)
            extract()
          }],
          ['Force the hatch • Fight the escort',()=>fight(()=>extract(true))],
        ],'utility')
        break
      }
      case 'Night kitchen':
        menu(
          event.name,
          'Last bowls of the night. Choose one on the house.',
          [
            [
              'Hot broth • +40 hull',
              () => {
                heal()
                finish()
                tip('Hull repaired +40')
              },
            ],
            [
              'Spark tea • +50 link',
              () => {
                spend(-50)
                finish()
                tip('Link charged')
              },
            ],
          ],
          'kitchen',
        )
        break
      case 'Busker':
        beat(() => pay(90))
        break
      case 'Stranded sweeper': {
        const cost = host.role === 'Engineer' ? 0 : 20
        menu(
          event.name,
          'The street sweeper ran out of charge halfway through its route.',
          [
            [
              cost ? 'Share 20 link • ₡100 + 1 REP' : 'Engineer • Free restart',
              () => {
                if (energy() < cost) return tip('Need 20 link')
                spend(cost)
                pay(100)
                const mesh=objects.get(event.kind)
                let length=0
                while(length<13&&clear(event.x+Math.sin(event.angle)*(length+.5),event.z+Math.cos(event.angle)*(length+.5),.72))length+=.5
                working={mesh,site:event,age:0,length}
                mesh.visible=true
              },
            ],
          ],
          'utility',
        )
      }
    }
    return event.prompt
  }
  function status(p) {
    if (!active || (!active.carry && active.notice <= 0)) return ''
    const range = Math.round(dist(p, active)) + ' m'
    return active.carry
      ? (active.kind==='Armored transfer'?'Recovered chips • ':'Lost parcel • ') + active.name + ' • ' + range + ' • ' + Math.ceil(active.remaining) + 's'
      : 'Nearby • ' + active.kind + ' • ' + range + '　[M]'
  }
  return { tick, draw, action, status, current: () => active }
}
