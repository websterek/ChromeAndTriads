import * as T from 'three'
import { level } from './layout.js'
import {animationFrame, animationTime} from './animationCadence.js'

// One pool for exhaust sparks, wet landings and data fragments.
export function effects(scene) {
  const additive = { transparent: true, blending: T.AdditiveBlending, depthWrite: false }
  const pool = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(additive), 256)
  const dummy = new T.Object3D(),
    color = new T.Color(),
    particles = []
  pool.frustumCulled = false
  pool.count = 0
  const rings = Array.from({ length: 6 }, () => {
    const g = new T.Mesh(
      new T.RingGeometry(0.9, 1, 40),
      new T.MeshBasicMaterial({ ...additive, side: T.DoubleSide }),
    )
    g.rotation.x = -Math.PI / 2
    g.visible = false
    scene.add(g)
    return g
  })
  const flashShape=new T.BoxGeometry(.74,.12,.74)
  const flashes=Array.from({length:8},()=>{
    const mesh=new T.Mesh(flashShape,new T.MeshBasicMaterial(additive))
    mesh.visible=false
    scene.add(mesh)
    return mesh
  })
  let flashIndex=0
  function impact(point,y,tint){
    const mesh=flashes[flashIndex++%flashes.length]
    mesh.position.set(point.x,y,point.z)
    mesh.rotation.y=Math.PI/4
    mesh.material.color.set(tint).lerp(color.set(0xffffff),.72)
    mesh.userData.queued=true
  }
  const shockwaves = Array.from({length: 4}, () => {
    const mesh = new T.Mesh(new T.RingGeometry(.83,1,48),
      new T.MeshBasicMaterial({...additive,side:T.DoubleSide}))
    mesh.rotation.x = -Math.PI / 2
    mesh.visible = false
    scene.add(mesh)
    return mesh
  })
  let waveIndex = 0
  function shockwave(point, y, radius, tint, duration = .56) {
    const mesh = shockwaves[waveIndex++ % shockwaves.length]
    mesh.position.set(point.x,y+.12,point.z)
    mesh.scale.setScalar(.24)
    mesh.material.color.set(tint)
    mesh.material.opacity = .94
    Object.assign(mesh.userData,{age:0,radius,duration})
    mesh.visible = true
  }
  let index = 0,
    trail = 0
  // Small directional effects share the existing particle pool. Cosmetic
  // variation must not advance the city's random sequence.
  function spray(p, y, tint, count, dx = 0, dz = 0) {
    for (let i = 0; i < count && particles.length < 256; i++) {
      const angle = i * 2.4
      const speed = 1.2 + i % 4
      particles.push({
        x: p.x, z: p.z, y: y + .08,
        vx: dx + Math.cos(angle) * speed,
        vz: dz + Math.sin(angle) * speed,
        vy: 1 + i % 3,
        life: .19 + .035 * (i % 5), tint, chunk:true,
      })
    }
  }
  function steam(o, time, height=1.47, forward=0) {
    if (o.steamAt > time || particles.length >= 256) return
    o.steamAt = time + .19
    particles.push({
      x: o.x-forward*Math.sin(o.angle), z: o.z-forward*Math.cos(o.angle), y: height, vx: .26, vz: Math.sin(time * 6) * .22,
      vy: 1.5, life: .72, tint: 0x54607d, steam: true,
    })
  }
  function burst(p, y, tint) {
    const ring = rings[index++ % rings.length]
    ring.position.set(p.x, y + 0.12, p.z)
    ring.material.color.set(tint)
    ring.userData.age = 0
    ring.visible = true
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        speed = 2 + Math.random() * 5
      particles.push({
        x: p.x,
        y: y + 0.2,
        z: p.z,
        vx: speed * Math.sin(a),
        vz: speed * Math.cos(a),
        vy: Math.random() * 4 + 1,
        life: 0.25 + Math.random() * 0.32,
        tint, chunk:true,
      })
    }
  }
  // Sample the puff poses at 12 FPS. Dither opacity on the render target's
  // logical pixel grid so the cloud breaks up instead of turning translucent.
  let rock
  const clouds = []
  function smokeInk() {
    const material=new T.MeshBasicMaterial()
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
        const float pattern[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
        ivec2 cell=ivec2(gl_FragCoord.xy)&3;
        if(diffuseColor.a<=(pattern[cell.x+cell.y*4]+.5)/16.)discard;
      `)
    }
    return material
  }
  function makeCloud() {
    rock ??= new T.IcosahedronGeometry(1,0)
    const group = new T.Group()
    for (let i=0;i<14;i++) {
      const puff = new T.Mesh(rock,smokeInk())
      group.add(puff)
    }
    group.visible = false
    scene.add(group)
    return group
  }
  let cloudIndex = 0
  function fireball(point,y) {
    const cloud = clouds[cloudIndex++ % 3] ??= makeCloud()
    cloud.visible = true
    cloud.position.set(point.x,y,point.z)
    cloud.userData.age = 0
    impact(point,y+.34,0xffb84f)
    burst(point,y,0xff6332)
    spray(point,y+.6,0xffdc75,32)
  }
  function smoke(dt,inside) {
    for (const cloud of clouds) {
      if (!cloud.visible) continue
      cloud.userData.age+=dt
      if (inside || cloud.userData.age>1.55) {
        cloud.visible=false
        continue
      }
      const t=animationTime(cloud.userData.age)
      cloud.children.forEach((puff,i)=>{
        const hot = i<8
        const age = t/(hot?.68:1.55)
        puff.visible = age<1
        const r = (1-Math.exp(-7*t))*(.45+i%4*.48)
        puff.position.set(r*Math.cos(i*2.4),.45+t*(1.4+i%3),r*Math.sin(i*2.4))
        puff.scale.setScalar((hot?1.35:1.05)*Math.sqrt(Math.max(0,1-age))*(.5+Math.min(1,t*6)))
        puff.rotation.set(i+t,t*2,i)
        puff.material.color.set(hot ? age<.24?0xfff5bc:age<.56?0xffab29:0xff5020 : 0x423950)
        puff.material.opacity = hot ? 1-age**3 : Math.min(.82,t*3)*(1-age)
      })
    }
  }
  const beacon = new T.Group()
  const glow = new T.MeshBasicMaterial({ ...additive, color: 0xffaf52, side: T.DoubleSide })
  const column = new T.Mesh(new T.CylinderGeometry(0.53, 0.53, 6, 8, 1, true), glow)
  column.position.y = 3
  beacon.add(column)
  const bands = []
  for (let i = 0; i < 6; i++) {
    const band = new T.Mesh(
      new T.TorusGeometry(0.73, 0.043, 4, 8),
      new T.MeshBasicMaterial({ color: i % 2 ? 0x67ffe0 : 0xffcf5a }),
    )
    band.rotation.x = Math.PI / 2
    bands.push(band)
    beacon.add(band)
  }
  // A relay cabinet and an exposed upper port share the ledger.
  const terminal = new T.Group()
  const body = new T.MeshBasicMaterial({ color: 0x17203d })
  const active = new T.MeshBasicMaterial({ color: 0x64ffe1 })
  const piece = (x, y, z, w, h, d, m) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m)
    mesh.position.set(x, y, z)
    terminal.add(mesh)
  }
  piece(0, 3, -0.25, 0.25, 6, 0.22, body)
  for (const y of [1.1, 6]) {
    piece(0, y, -0.17, 1.34, 1.24, 0.46, body)
    piece(0, y, 0.09, 1.14, 0.84, 0.14, active)
    piece(0, y, 0.18, 0.93, 0.62, 0.08, body)
    for (let j = 0; j < 3; j++)
      piece(-0.12 + j * 0.09, y + 0.19 - j * 0.18, 0.24, 0.52 - j * 0.09, 0.08, 0.04, active)
  }
  scene.add(terminal)
  const scanner = new T.Mesh(
    new T.RingGeometry(0.97, 1, 64),
    new T.MeshBasicMaterial({ ...additive, color: 0x42f5ff, side: T.DoubleSide }),
  )
  scanner.rotation.x = -Math.PI / 2
  scene.add(pool, beacon, scanner)
  function update(dt, time, p, inside, scan, jump, ride, goal, reader, offline) {
    smoke(dt,inside)
    for (const mesh of flashes) {
      mesh.visible=!inside&&!!mesh.userData.queued
      mesh.userData.queued=false
    }
    scanner.visible = !!scan
    if (scan) {
      const wave = (performance.now() * 0.00085) % 1
      scanner.position.set(p.x, level(p) + 0.16, p.z)
      scanner.scale.setScalar(1 + 12 * wave)
      scanner.material.opacity = 1 - wave
    }
    terminal.visible = !inside && Math.hypot(p.x - reader.x, p.z - reader.z) < 50
    terminal.position.set(reader.x, 0, reader.z)
    active.color
      .set(offline ? 0xff532a : goal === reader ? 0xffcd48 : 0x64ffe1)
      .multiplyScalar(0.82 + 0.18 * Math.cos(time * 7))
    beacon.visible = !!goal && !inside
    if (goal) {
      beacon.position.set(goal.x, 0, goal.z)
      const height = goal === reader ? 6 : 1.6
      column.scale.y = height / 6
      column.position.y = height / 2
      glow.opacity = 0.11 + 0.045 * Math.sin(time * 5)
      bands.forEach((g, i) => {
        g.position.y = 0.12 + height * ((time * 0.45 + i / 6) % 1)
        g.rotation.z = time + i * 0.22
      })
    }
    const air = jump > 0 || p.air || p.wall || p.role === 'Kite'
    if (trail>time+.1)trail=time
    if (!inside && (air || (ride && Math.abs(ride.speed) > 9)) && time >= trail) {
      trail = time + 0.025
      for (const sign of [-1, 1]) {
        const angle = p.angle || 0
        const back = ride ? 2.1 : 0,
          side = sign * (ride ? 0.84 : 0.25)
        particles.push({
          x: p.x + Math.sin(angle) * back + side * Math.cos(angle),
          z: p.z + Math.cos(angle) * back - side * Math.sin(angle),
          y: level(p) + jump + 0.39,
          vx: sign * 0.4,
          vz: 0,
          vy: 0.25,
          life: 0.31,
          tint: ride?.boosting ? 0x54faff : ride ? 0xff2856 : p.wall ? 0xff58de : 0x52eeff,
        })
      }
    }
    for (const ring of rings)
      if (ring.visible) {
        const age = (ring.userData.age += dt)
        ring.scale.setScalar(0.32 + age * 7)
        ring.material.opacity = 1 - age * 2.7
        ring.visible = !inside && age < 0.37
      }
    for (const mesh of shockwaves) if (mesh.visible) {
      const wave = mesh.userData
      wave.age += dt
      const u = Math.min(1,wave.age/wave.duration)
      mesh.scale.setScalar(.24 + wave.radius * (1-(1-u)**1.5))
      mesh.material.opacity = .94 * (1-u)**1.5
      mesh.visible = !inside && u < 1
    }
    pool.count = 0
    const poseFrame=animationFrame(time)
    for (let i = particles.length - 1; i >= 0; i--) {
      const s = particles[i]
      if ((s.life -= dt) <= 0 || inside || pool.count === 256) {
        particles.splice(i, 1)
        continue
      }
      s.x += s.vx * dt
      s.z += s.vz * dt
      s.y += s.vy * dt
      if (!s.steam) s.vy -= dt * 9
      if(!s.draw || !s.chunk || s.draw.frame!==poseFrame)
        s.draw={frame:poseFrame,x:s.x,y:s.y,z:s.z,life:s.life}
      const pose=s.draw
      dummy.position.set(pose.x,pose.y,pose.z)
      dummy.scale.setScalar(pose.life*(s.chunk ? .48 : .35))
      dummy.rotation.set(pose.life*5,i,pose.life*7)
      dummy.updateMatrix()
      pool.setMatrixAt(pool.count, dummy.matrix)
      pool.setColorAt(pool.count++, color.set(s.tint).multiplyScalar(s.life * 4))
    }
    pool.instanceMatrix.needsUpdate = true
    if (pool.instanceColor) pool.instanceColor.needsUpdate = true
  }
  return { clouds, fireball, burst, spray, steam, shockwave, impact, update }
}
