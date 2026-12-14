import { circuits, endings } from './districts.js'
import { guardOffset } from './landmarks.js'
import { dist } from './world.js'
import { level } from './layout.js'

export function districtRuns(data, sites, api) {
  const {menu,tip,track,earn,insert,games}=api
  const done=id=>data.districtStops.includes(id)
  const remaining=region=>circuits[region][3].filter(id=>!done(id))
  const total=()=>data.districtStops.length+' / '+sites.length
  const icon=s=>['motor','speed','pass','scrap','rig'].includes(s.mode)?'car':
    ['breach','air'].includes(s.mode)?'air':s.mode==='quiet'?'scope':'map'
  function select(s) {
    if(api.busy()) return tip('Finish the current job first')
    track(s)
    tip(s.name+' • '+s.task)
  }
  function directory() {
    menu('District routes  /  '+total(),'Choose a neighborhood. Follow its route or pick an individual stop.',
      circuits.map(([name,title,,ids],i)=>[name,()=>regionMenu(i),
        ['map',title,(ids.length-remaining(i).length)+' / '+ids.length]]),'districts')
  }
  function regionMenu(i) {
    const [region,title,intro,ids]=circuits[i], pending=remaining(i)
    const options=[]
    for(const id of ids){
      const s=sites[id]
      options.push([(done(id)?'✓ ':id===pending[0]?'◆ Continue • ':'')+s.name,()=>select(s),
        [icon(s),s.task,Math.round(dist(api.origin(),s))+' m']])
    }
    options.push(['All districts',directory])
    menu(region+'  /  '+title,(pending.length?intro:endings[i])+
      '<br>Press E at the marker. First clear pays ₡150 or more. Finish the district for 2 REP.',options,'districts')
  }
  function finish(s,bonus=0) {
    const fresh=!done(s.id)
    if(fresh)data.districtStops.push(s.id)
    const left=remaining(s.region)
    const next=fresh?sites[left[0]]:null
    track(next||null)
    if(!fresh)return tip(s.name+' • Already recorded')
    const reward=(s.id===5?800:150)+bonus
    if(!next)data.rep+=2
    earn(reward)
    if(next)tip('₡'+reward+' • Next stop • '+next.name)
    else insert(circuits[s.region][1],[
      ['PIP',endings[s.region],'reel'],
      ['VALE',data.districtStops.length===sites.length?'Seven districts. Forty-eight voices. Put them all on the air.':'Save a copy where the city can’t reach it.','home']
    ],()=>tip(circuits[s.region][0]+' complete • +2 REP'))
  }
  const watched=(s,time)=>Math.abs(guardOffset(s,time))<3 && !api.hidden(s)
  function hint(s,time,ride) {
    if(s.mode==='quiet')return ride?'F to get out':watched(s,time)?'Wait for the sentry to move away':'E • '+s.task
    if(['air','breach'].includes(s.mode)) return 'Y • Flight parking • V to fly • E above marker'
    if(s.mode==='speed')return 'E • '+s.task
    if(s.mode==='pass')return 'E • Use the terminal or cross at 45 km/h'
    if(['motor','scrap'].includes(s.mode))return 'E • '+s.task
    return ride && s.mode!=='rig'?'F to get out • '+s.task:'E • '+s.task
  }
  function action(s,p,ride,time,run) {
    const air=['air','breach'].includes(s.mode)
    if(dist(s,p)>(ride?s.r+4:3.2) || (!air && level(p)>1))return ''
    const label=hint(s,time,ride).replace(/^E • /,'')
    if(!run)return label
    const win=()=>finish(s)
    const puzzle=(complete=win)=>games.bypass(ok=>ok?complete():tip('Circuit failed • E to retry'))
    const car=ride && !ride.flying && !ride.altitude
    const speed=car?Math.round(Math.abs(ride.speed)*3.6):0
    if(ride && !air && !['motor','scrap','speed','pass','rig'].includes(s.mode)){
      tip('Stop and press F to get out')
      return label
    }
    switch(s.mode){
      case 'quiet':
        if(api.wanted())tip('Lose the patrol first')
        else if(watched(s,time))tip('Sentry watching • Wait for the opening')
        else win()
        break
      case 'fight': api.fight(win);break
      case 'memory': games.pairs(s.name,ok=>ok?win():tip('Try again • E'));break
      case 'hack': puzzle();break
      case 'grid': puzzle(()=>{api.blackout(s);win()});break
      case 'wipe': puzzle(()=>{api.clearHeat();win()});break
      case 'relay': puzzle();break
      case 'air': case 'breach':
        if(!ride?.flying || level(ride)<3)tip('Fly at least 3 m above the marker')
        else {if(s.mode==='breach')api.alert();win()}
        break
      case 'pass':
        if(speed>=45){api.alert();win()}
        else if(ride)tip('Cross at 45 km/h or leave the vehicle for a circuit puzzle')
        else puzzle()
        break
      case 'speed':
        if(speed>=(s.id===19?35:s.id===28?50:60))win()
        else tip('Use a ground vehicle • '+s.task)
        break
      case 'rig':
        if(car && ride.tool)finish(s,200)
        else if(ride)tip('Bring a work vehicle or leave the car to restart the crusher')
        else puzzle()
        break
      case 'scrap': case 'motor':
        if(!car)tip('Bring a ground vehicle')
        else {
          if(s.mode==='scrap')api.recycle(ride)
          if(s.id===8)ride.tuned=true
          win()
        }
        break
      case 'heal':api.heal();win();break
      case 'hazard':if(api.salvage())finish(s,300);break
      case 'tunnel':api.escape(sites[0]);win();break
      case 'choice': case 'fence': {
        if(done(s.id)){win();break}
        const chapel=s.mode==='choice'
        menu(s.name,chapel?'A collector offers cash for the last map. The orchard families need it to reach the spring.':
          'The broker wants the original. The neighborhood wants a copy.',
          [[chapel?'Give it to the orchard':'Share a copy',()=>{data.rep++;win()},['home','+1 REP']],
           ['Sell to the broker',()=>finish(s,250),['job','Extra ₡250']]],'districts')
        break
      }
      default: throw Error('Unknown district activity '+s.mode)
    }
    return label
  }
  return {directory,regionMenu,action,hint,total,done,remaining}
}
