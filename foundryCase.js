import * as T from 'three'
import {dist,scene} from './world.js'
import {level} from './layout.js'

// Keep the evidence in the save. Only the current navigation marker is transient.
export function foundryCase(data, {menu,insert,save,earn,tip,grid,garage,metro,airService,track,bypass,fight}) {
  const title = 'Clocked Out'
  const routes = {
    quiet: [metro,'Shift change','Reach Metro on foot without heat. Press E when the clock turns cyan.','scope'],
    grid: [grid,'Power bypass','Solve three circuits at the Foundry junction.','bolt'],
    street: [{x:-9,z:-9},'Wire Dogs','Challenge the two collectors in Foundry Circle.','job'],
    flight: [null,'Air pickup','Take a flying vehicle above Metro and receive the backup.','air'],
  }
  const done = () => !!data.shiftEnding
  const active = () => !done() && Object.hasOwn(routes,data.shiftRoute)
  function target() {
    if (data.shiftCopy) return garage
    if (data.shiftRoute==='flight') return airService.lots.find(lot=>airService.parked(lot).length) || airService.fleet[0]
    return routes[data.shiftRoute][0]
  }
  let clock
  function draw(visible,time) {
    if (!visible || data.shiftCopy || data.shiftRoute!=='quiet') {
      if (clock) clock.visible = false
      return
    }
    if (!clock) {
      clock = new T.Group()
      const shell = new T.Mesh(new T.BoxGeometry(.8,2,.55),new T.MeshBasicMaterial({color:0x14203e}))
      shell.position.set(1.2,1,0)
      const light = new T.MeshBasicMaterial({color:0xff545c,side:T.DoubleSide})
      const screen = new T.Mesh(new T.BoxGeometry(.68,.65,.6),light)
      screen.position.set(1.2,1.52,0)
      const dial = new T.Mesh(new T.RingGeometry(1.88,2,48),light)
      dial.rotation.x = -Math.PI/2
      dial.position.y = .14
      const hand = new T.Mesh(new T.BoxGeometry(.1,.04,1.8).translate(0,0,.9),light)
      hand.position.y = .15
      clock.add(shell,screen,dial,hand)
      clock.position.set(metro.x,0,metro.z)
      scene.add(clock)
    }
    clock.visible = true
    clock.children[1].material.color.setHex(time%12<8 ? 0xff545c : 0x54ffed)
    clock.children[3].rotation.y = time*Math.PI/6
  }
  function mark() {
    const {x,z} = target()
    track({x,z,name:title,shiftCase:true})
    save()
  }
  function select(route) {
    data.shiftRoute = route
    mark()
  }
  function routesMenu() {
    menu(title,'Get the missing payroll file. Choose any route. You can switch in the journal.',
      Object.entries(routes).map(([id,[,label,detail,icon]])=>[label,()=>select(id),[icon,detail]]),'hangar')
  }
  function brief() {
    if (done()) return
    if (data.shiftCopy) return mark()
    if (active()) return routesMenu()
    insert(title,[
      ['PIP','Sixty workers just walked out of Metro. The time clock says nobody came in.','reel'],
      ['VALE','Who collected their wages?','dark'],
      ['PIP','You did. Your old hand signed for every last credit.','reel'],
    ],routesMenu)
  }
  function recover() {
    if (!active() || data.shiftCopy) return
    data.shiftCopy = true
    mark()
    insert(title,[
      ['VALE','I know that signature. Look at the first stroke.','reel'],
      ['PIP','It shakes. You broke that finger the night Lumen died.','dark'],
      ['VALE','They’re replaying my last shift with her. Bring up the payroll at the garage.','home'],
    ],()=>tip('Return to the garage on foot • E'))
  }
  function settle(publicRecord) {
    if (!active() || !data.shiftCopy) return
    data.shiftEnding = publicRecord ? 'published' : 'paid'
    data.rep += publicRecord ? 3 : 1
    track(null)
    earn(publicRecord ? 400 : 750)
    insert(title,[
      ['PIP',publicRecord ? 'The whole station heard the forgery. Sixty people just filed the same complaint.'
        : 'Sixty payments cleared. I left your name off every receipt.','reel'],
      ['VALE','Keep the tape. That’s the last time I heard her laugh.','home'],
    ],()=>tip('Clocked Out complete'))
  }
  function hint(time,ride) {
    if (data.shiftCopy) return 'Return to the garage on foot • E'
    switch (data.shiftRoute) {
      case 'quiet': return time%12<8 ? 'Metro • Handover in '+Math.ceil(8-time%12)+'s' : 'Metro • E now during handover'
      case 'grid': return 'Junction • E to bypass the time clock'
      case 'street': return 'Foundry Circle • E on foot • X to strike'
      case 'flight': return ride?.canFly ? 'V to fly • E above Metro at 3 m or higher' : 'Follow gold • F to board • V to fly'
    }
  }
  function destination(ride) {
    return data.shiftRoute==='flight' && !data.shiftCopy && ride?.canFly ? metro : target()
  }
  function action(p,ride,time,heat,run) {
    const air = !data.shiftCopy && data.shiftRoute==='flight'
    if (dist(p,destination(ride)) > (air ? 6 : 3)) return ''
    if (air) {
      if (!ride?.canFly) return ''
      if (!(ride.altitude>=3)) return ''
      if (run) recover()
      return 'Receive payroll backup'
    }
    if (ride || p.machine || level(p)>1) return ''
    if (data.shiftCopy) {
      if (run) menu(title,'The file can pay the workers back or prove the forgery in public.',[
        ['Pay everyone quietly',()=>settle(false),['home','₡750 • +1 REP']],
        ['Publish the recording',()=>settle(true),['radio','₡400 • +3 REP']],
      ],'hangar')
      return 'Open payroll'
    }
    if (data.shiftRoute==='quiet') {
      if (run) {
        if (heat) tip('Lose the patrol and return on foot')
        else if (time%12<8) tip(hint(time))
        else recover()
      }
      return 'Copy the time clock'
    }
    if (data.shiftRoute==='grid') {
      if (run) bypass(won=>{ if (won) recover() })
      return 'Bypass the time clock'
    }
    if (run) fight(()=>{ if (data.shiftRoute==='street') recover() })
    return 'Challenge the collectors'
  }
  return {title,active,done,brief,hint,action,destination,draw,
    option:()=>[title,brief,['job','Recover the missing night shift wages • Four routes']]}
}
