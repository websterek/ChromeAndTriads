import * as T from 'three'
import { scene, robot, robotModel, dist } from './world.js'
import { level } from './layout.js'

const sweepDuration = 1.5

// Three views of the same block. Each scan reveals the actual location of
// a missing resident or the rescue unit that can revive them.
export function blindSpots(data, thread, { menu, save, earn, tone, tip, fx, radio, insert, track }) {
  const block = thread.home.wall
  const views = [[-7, 5], [1, 7.6], [7, 4]].map(([dx, altitude]) => ({
    x: block.x + dx, z: thread.home.z, altitude, name: 'Survey point',
  }))
  const signals = [
    { x: -72, z: 73, name: 'West signal' },
    { x: -23, z: 73, name: 'East signal' },
    { x: -38, z: 74, name: 'Iona' },
  ]
  const titles = ['High ground', 'Five heartbeats', 'Second shift']
  const step = () => data.survey || 0
  const stage = () => step() < 3 ? 0 : step() === 3 ? 1 : 2
  const done = () => step() >= 6
  const title = () => done() ? 'Blind Spots complete' : titles[stage()]
  let iona, visuals, elapsed = 0

  function prepare() {
    if (!visuals) visuals = surveyDisplay(signals)
    if (step() >= 3 && !iona) {
      iona = robot(signals[2].x, signals[2].z, 'Medic', false, false, 3)
      iona.g.rotation.y = Math.PI
      iona.g.scale.setScalar(1.12)
    }
  }
  const medic = o => !!iona && o === iona
  const loan = o => !done() && (step() < 3 ? o === thread : medic(o))
  function radar(ctx, dot, host, full) {
    for (let i=0; i<Math.min(2,step()); i++) {
      const rescued = step()>4+i
      dot(signals[i], '#071429', full ? 6 : 3.2)
      dot(signals[i], rescued ? '#6dffba' : '#ff6598', full ? 4 : 2.4)
    }
    if (!elapsed || full) return
    const signal = signals[step()]
    const angle = Math.atan2(signal.z-host.z,signal.x-host.x)
    const sweep = elapsed/sweepDuration
    ctx.beginPath()
    ctx.moveTo(host.x,host.z)
    ctx.arc(host.x,host.z,Math.max(3,dist(signal,host))*sweep,angle-.45,angle+.45)
    ctx.closePath()
    ctx.fillStyle = '#42ffdd70'
    ctx.fill()
    ctx.lineWidth = .55
    ctx.strokeStyle = '#83fff2'
    ctx.stroke()
  }
  function goal(host) {
    if (done()) return null
    prepare()
    if (step() < 3) return host.role === 'Weaver' ? views[step()] : thread
    return medic(host) && step() >= 4 ? signals[step()-4] : iona
  }
  function brief() {
    const notes = [
      'Two people vanished from the city map. Borrow the pink Weaver with Q. Climb with W/S, move across with A/D and press E at each ring. Stay still until the sweep finishes.',
      'The third signal belongs to Iona, a rescue medic. Use Q nearby. Tap Space on cyan five times to unlock her shell. The first tap costs 30 energy.',
      'Play as Iona. Follow the gold route on foot and press G beside each survivor to restart their hearts. If you leave her shell, link to Iona again.',
    ]
    menu('Blind Spots  /  ' + title(), done()
      ? 'Both survivors are home. Iona kept a copy of the real street map.'
      : '<strong>' + (stage()+1) + ' / 3</strong><p>' + notes[stage()] + '</p>' +
        'Mission access includes the marked shells at any Link level. Each checkpoint saves automatically.',
      done() ? [] : [
        [data.surveyActive ? 'Resume mission' : 'Track mission', () => {
          prepare()
          track(true)
          if (!step()) radio.play(null, ['IONA', 'Dispatch says this block is empty. I can hear two people knocking underneath it.'])
        }],
        ...(data.surveyActive ? [['Return to main story', () => track(false)]] : []),
      ], 'journal')
  }
  function checkpoint(amount) {
    data.survey = step()+1
    if (done()) data.surveyActive = false
    if (amount) {
      data.rep += 2
      earn(amount)
    } else save()
  }
  function ready(host) {
    const point = views[step()]
    return point && host.role === 'Weaver' && host.wall === block && !host.side &&
      dist(host, point) < 1.45 && Math.abs(level(host)-point.altitude) < 1
  }
  function instruction(host) {
    const target = goal(host)
    if (target === thread) return 'Q • Link to the pink Weaver at the precinct'
    if (target === iona) return 'Q • Iona • Tap Space on cyan five times'
    if (medic(host)) return (step()-4) + '/2 • G beside the marked survivor'
    if (host.wall && host.wall !== block) return 'S descend • G release • reach the precinct'
    if (host.wall !== block) return 'G grip the precinct’s south wall'
    if (host.side) return 'Round the corner to the south wall with A/D'
    if (elapsed) return 'Scanning terrain • ' + Math.floor(elapsed / sweepDuration * 100) + '%'
    if (ready(host)) return 'E • Scan terrain'
    const dx = target.x-host.x, dy = target.altitude-level(host)
    return (step()+1) + '/3 • ' + (Math.abs(dx)>=1.4 ? (dx>0?'D → ':'← A ') + Math.ceil(Math.abs(dx))+' m  ' : '') +
      (Math.abs(dy)>=.95 ? (dy>0?'W ↑ ':'S ↓ ') + Math.ceil(Math.abs(dy))+' m' : '')
  }
  function action(host, run) {
    if (!ready(host)) return ''
    if (run && !elapsed) {
      elapsed = .001
      tone(510)
    }
    return elapsed ? 'Scanning terrain' : 'Scan terrain'
  }
  function linked(host) {
    if (!medic(host)) return
    if (step() === 3) {
      checkpoint(450)
      radio.play(null, ['IONA', 'You’re in. Those are my hands now. Put them to work. G restarts a heart.'])
    }
  }
  function revive(host) {
    const target = goal(host)
    if (dist(host,target)>2.6 || level(host)>1) return tip('Move closer to the marked survivor')
    fx.burst(target,.6,0x68ffbd)
    tone(730)
    checkpoint(step()===5 ? 800 : 0)
    visuals.rescue(step()-5)
    if (!done()) return radio.play(null, ['IONA', 'One pulse back. The other is east of you. Follow the signal.'])
    insert('Blind Spots  /  Second shift', [
      ['IONA', 'The city marked them dead eleven seconds before the accident.', 'reel'],
      ['VALE', 'Someone was selling their shells before the crash.', 'dark'],
      ['IONA', 'I sent the real map to every clinic. Tonight they both get to walk home.', 'home'],
    ], () => tip('Blind Spots complete • R to return to Vale'))
  }
  function tick(dt, host, active) {
    if (!active || done()) {
      if (visuals) visuals.group.visible = false
      elapsed = 0
      return
    }
    const target = goal(host)
    if (elapsed && !ready(host)) {
      elapsed = 0
      tip('Sweep interrupted • E to retry')
    }
    if (elapsed) elapsed += dt
    visuals.draw(target, host, signals[step()], step(), elapsed/sweepDuration)
    if (elapsed < sweepDuration) return
    elapsed = 0
    const index = step()
    fx.burst(signals[index], .3, 0x5fffea)
    tone(700 + index*80)
    checkpoint(index===2 ? 350 : 0)
    if (index===2) {
      prepare()
      insert('Blind Spots  /  Five heartbeats', [
        ['IONA', 'I found them. Then dispatch locked me inside my own shell.', 'reel'],
        ['IONA', 'Five locks. Take my hands, Vale. I’ll talk you through it.', 'home'],
      ], () => tip('Q • Iona • Tap Space on cyan five times'))
    } else radio.play(null, ['IONA', index===0 ? 'One pulse under the west pavement. Climb higher.' : 'Two pulses. Now find my shell on the right.'])
  }
  return { radar, goal, brief, instruction, tick, action, linked, revive, medic, loan, title, stage, done }
}

function surveyDisplay(signals) {
  const group = new T.Group()
  group.visible = false
  scene.add(group)
  const ring = new T.Mesh(new T.RingGeometry(1.25,1.42,32),
    new T.MeshBasicMaterial({color:0x56ffdc,side:T.DoubleSide}))
  const fan = new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({
    color:0x3dffe9,transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false,
  }))
  const vertices = new T.BufferAttribute(new Float32Array(9),3)
  fan.geometry.setAttribute('position',vertices)
  fan.frustumCulled = false
  group.add(ring,fan)
  const sweepLight = new T.Mesh(new T.RingGeometry(.9,1.05,32),
    new T.MeshBasicMaterial({color:0x68ffde,side:T.DoubleSide}))
  sweepLight.rotation.x = -Math.PI/2
  group.add(sweepLight)
  const patients = signals.slice(0,2).map((point,i)=>{
    const g = robotModel('Resident',i)
    group.add(g)
    g.position.set(point.x,.55,point.z)
    return g
  })
  function draw(target,host,signal,step,fraction) {
    group.visible = true
    ring.position.set(target.x,level(target)+.16,target.z)
    ring.rotation.x = target.altitude && !target.machine ? 0 : -Math.PI/2
    ring.material.color.setHex(step<3 ? 0xff70ba : 0x56ffdc)
    patients.forEach((g,i)=>{
      g.visible = step>i
      g.rotation.z = step>i+4 ? 0 : Math.PI/2
      g.position.y = step>i+4 ? 0 : .55
    })
    fan.visible = sweepLight.visible = fraction>0
    if (!fan.visible) return
    sweepLight.position.set(signal.x,.12,signal.z)
    sweepLight.scale.setScalar(1+5*(1-fraction))
    const x = signal.x + 10*(fraction-.5)
    vertices.setXYZ(0,host.x,level(host)+.5,host.z+.3)
    vertices.setXYZ(1,x-1.6,.15,signal.z-1)
    vertices.setXYZ(2,x+1.6,.15,signal.z+2)
    vertices.needsUpdate = true
  }
  function rescue(index) {
    patients[index].rotation.z = 0
    patients[index].position.y = 0
  }
  return { group, draw, rescue }
}
