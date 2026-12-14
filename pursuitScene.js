import * as T from 'three'

// A bounty hunter follows the signal independently of police heat. Its lock
// freezes before impact, leaving a safe escape even in Vale's starting shell.
export function bountyHunter(scene, fx, events) {
  let hunter
  return {
    active: () => !!hunter?.active(),
    locked: () => !!hunter?.locked(),
    target: () => hunter?.active() ? hunter.drone : null,
    hit: b => hunter?.hit(b) ?? false,
    tick(dt, chapter, p, floor, enabled) {
      if (!hunter && enabled) hunter = buildHunter(scene, fx, events)
      hunter?.tick(dt, chapter, p, floor, enabled)
    },
  }
}

function buildHunter(scene, fx, { warning, impact, escaped }) {
  const drone = new T.Group()
  const shell = new T.BoxGeometry()
  function part(x, y, z, w, h, d, color) {
    const mesh = new T.Mesh(shell, new T.MeshBasicMaterial({ color }))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    drone.add(mesh)
    return mesh
  }
  part(0,0,0,1.8,.56,1.1,0x231e40)
  part(0,.3,0,1.2,.22,.85,0xf75174)
  part(0,0,.57,.95,.18,.1,0xffe6ce)
  const fans = []
  for (const x of [-1,1]) {
    part(x,0,0,.57,.32,.72,0xff345a)
    part(x,-.25,0,.26,.31,.26,0xffba57)
    fans.push(part(x,.32,0,1.25,.06,.21,0xc0e5ff))
  }
  const radius = 2.4
  function circle(color) {
    const mesh = new T.Mesh(new T.RingGeometry(radius-.18,radius,32),
      new T.MeshBasicMaterial({color, side:T.DoubleSide, transparent:true, depthWrite:false}))
    mesh.rotation.x = -Math.PI/2
    return mesh
  }
  const danger = circle(0xff2045), timer = circle(0xffdf83)
  scene.add(drone, danger, timer)
  let run, lock
  function hide() {
    drone.visible = danger.visible = timer.visible = false
    lock = null
  }
  hide()
  function finish() {
    const {x,y,z} = drone.position
    run.remaining = 0
    fx.fireball({x,z},y)
    hide()
    escaped(run.chapter)
  }
  function hit(b) {
    if (!drone.visible || Math.abs(b.y-drone.position.y) > .68 ||
        Math.hypot(b.x-drone.position.x,b.z-drone.position.z) > 1.15) return false
    if (++run.hits === 3) finish()
    else fx.burst(b,b.y,0xff5478)
    return true
  }
  function tick(dt, chapter, p, floor, enabled) {
    if (chapter !== run?.chapter) {
      hide()
      run = [2,4].includes(chapter)
        ? { chapter, hits: 0, remaining: chapter === 2 ? 3 : 5, delay: 2, elapsed: 0 }
        : null
    }
    if (!enabled || !run?.remaining) {
      hide()
      return
    }
    const t = run.elapsed += dt
    if (!drone.visible) {
      drone.position.set(p.x-5, floor+4, p.z-4)
      run.delay = Math.max(run.delay, 2)
    }
    drone.visible = true
    const a = 1 - Math.exp(-dt*3)
    drone.position.x += (p.x + 4*Math.sin(t*.8) - drone.position.x)*a
    drone.position.z += (p.z - 3 - drone.position.z)*a
    drone.position.y = floor + 3.5 + .32*Math.cos(t*4)
    drone.rotation.y = Math.atan2(p.x-drone.position.x,p.z-drone.position.z)
    drone.rotation.z = .16*Math.cos(t*2)
    for (const fan of fans) fan.rotation.y = t*28
    if (!lock && (run.delay -= dt) <= 0) {
      lock = {x:p.x,z:p.z,y:floor,life:1.55}
      danger.visible = timer.visible = true
      danger.position.set(p.x,floor+.12,p.z)
      timer.position.set(p.x,floor+.14,p.z)
      warning()
    }
    if (!lock) return
    timer.scale.setScalar(Math.max(.02, (lock.life -= dt)/1.55))
    if (lock.life > 0) return
    const hit = Math.hypot(p.x-lock.x,p.z-lock.z)<radius && Math.abs(floor-lock.y)<1.6
    fx.fireball(lock,lock.y)
    impact(hit,lock)
    lock = null
    danger.visible = timer.visible = false
    run.delay = chapter === 2 ? 2 : 1.15
    if (!--run.remaining) finish()
  }
  return { tick, drone, hit, active: () => drone.visible, locked: () => !!lock }
}
