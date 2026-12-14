import * as T from 'three'
export function online(scene,hero,car,menu,tip){
  const enabled=typeof location!=='undefined' && /^https?:$/.test(location.protocol) &&
    !import.meta.env?.DEV && !document.querySelector('meta[name="chrome-and-triads-static"]')
  let state,wait=0,busy=false,start,hit,down=false
  const ghosts=new Map()
  const gate=new T.Mesh(new T.TorusGeometry(5,.25,6,24),new T.MeshBasicMaterial({color:0x50ffab}))
  gate.visible=false
  scene.add(gate)
  const badge=enabled&&document.createElement('div')
  if(badge){
    badge.className='rival-status'
    document.body.append(badge)
  }
  async function send(p,y,live,ride){
    busy=true
    const body={key:state?.key,x:p.x,z:p.z,y,live,car:!!ride,start,hit}
    hit=start=undefined
    try{
      const response=await fetch('/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(3000)})
      if(!response.ok)throw Error()
      const next=await response.json()
      if(next.hits>state?.hits)tip('Rival hit • '+(4-next.hits)+' shields left')
      state=next
      for(const [id,g] of ghosts)if(!state.peers.some(q=>q.id===id&&q.car===g.car)){
        scene.remove(g.mesh)
        ghosts.delete(id)
      }
      for(const q of state.peers){
        if(!ghosts.has(q.id)){
          const mesh=(q.car?car:hero).g.clone()
          const ring=new T.Mesh(new T.TorusGeometry(1.7,.1,5,20),gate.material)
          ring.rotation.x=Math.PI/2
          ring.position.y=.2
          mesh.add(ring)
          mesh.position.set(q.x,q.y,q.z)
          scene.add(mesh)
          ghosts.set(q.id,{mesh,car:q.car})
        }
      }
    }catch{
      wait=4
      for(const g of ghosts.values())scene.remove(g.mesh)
      ghosts.clear()
      state=null
    }finally{busy=false}
  }
  function tick(dt,p,y,live,ride,lose){
    if(!enabled)return
    wait-=dt
    if(!busy&&wait<=0){wait=.1;send(p,y,live,ride)}
    for(const q of state?.peers||[]){
      const mesh=ghosts.get(q.id).mesh
      mesh.visible=q.live&&live
      const dx=q.x-mesh.position.x,dz=q.z-mesh.position.z
      if(Math.hypot(dx,dz)>.1)mesh.rotation.y=Math.atan2(-dx,-dz)
      mesh.position.lerp(new T.Vector3(q.x,q.y,q.z),1-Math.exp(-dt*12))
    }
    const game=state?.game
    gate.visible=!!(live&&game?.gate&&game.mode==='rally'&&!game.winner)
    if(gate.visible)gate.position.set(game.gate.x,2,game.gate.z)
    badge.hidden=!live||!state
    if(live&&state){
      badge.textContent='P'+state.id+' · '+(state.peers.length+1)+' online · '+(game?
        (game.winner?'P'+game.winner+' wins':game.mode==='tag'?'Tag • P'+game.it+' is it':'Drive through green • '+game.gate.z+' Z')+' · '+game.seconds+'s':
        (4-state.hits)+'/4 shields · '+state.score+' pts')
    }
    if(state?.down&&!down&&live)lose()
    down=!!state?.down
  }
  function pickRivals(pick){
    if (!state || state.game) return
    for (const {mesh,car} of ghosts.values()) pick(mesh,car ? 1.3 : 1.25)
  }
  function strike(p,x,z,reach,clear,shotY,y){
    if(!state||state.game)return
    let best=reach
    for(const q of state.peers){
      const dx=q.x-p.x,dz=q.z-p.z
      const dy=y===undefined ? 0 : q.y+(q.car?1.3:1.25)-shotY
      const d=Math.hypot(dx,dy,dz)
      const along=dx*x+dy*(y??0)+dz*z
      const radius=y===undefined || q.car ? 1.55 : .83
      if(q.live&&d<best&&along>0&&d*d-along*along<radius*radius&&clear(q)){
        hit=q.id;best=d
      }
    }
  }
  function open(){
    if(!state)return tip('Open the self-hosted game link to play together')
    menu('City online','P'+state.id+' • Green markers are friends. Four hits knock out a rival. Shared games suspend PvP.<br>'+
      state.peers.map(q=>'P'+q.id+' • '+q.score+' pts').join('　'),[
      ['Rally • drive through three gates',()=>{start='rally'}],
      ['Tag • touch another player to pass it',()=>{start='tag'}]
    ])
  }
  return {enabled,tick,pickRivals,strike,open,map(dot){for(const q of state?.peers||[])if(q.live)dot(q,'#50ffab',5)
    if(state?.game?.mode==='rally'&&state.game.gate)dot(state.game.gate,'#50ffab',8)}}
}
