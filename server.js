import http from 'node:http'
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'

const page=readFileSync(new URL('./dist/Chrome-and-Triads.html',import.meta.url))
const players=new Map()
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
let serial=0, round
const gates=[{x:0,z:0,y:0},{x:0,z:-45,y:0},{x:0,z:0,y:0}]
function sync(body,now){
  for(const [key,p] of players) if(now-p.last>6000)players.delete(key)
  if(![body.x,body.y,body.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1000))return
  let key=body.key,p=players.get(key)
  if(!p){
    if(players.size>=32)return
    key=randomUUID()
    p={id:++serial,hits:0,score:0,ready:0,down:0,index:0}
    players.set(key,p)
  }
  Object.assign(p,{last:now,x:body.x,y:body.y,z:body.z,car:!!body.car,live:!!body.live&&now>=p.down})
  const all=[...players.values()]
  if(round && now>round.until)round=null
  if(p.live && !round && ['rally','tag'].includes(body.start)){
    round={mode:body.start,until:now+90000,it:p.id,ready:now+2000}
    for(const q of all)q.index=0
  }
  if(p.live && round && !round.winner){
    if(round.mode==='rally'&&p.car&&distance(p,gates[p.index])<8){
      if(++p.index===gates.length){round.winner=p.id;round.until=now+6000}
    }
    if(round.mode==='tag'){
      if(!all.some(q=>q.id===round.it&&q.live))round.it=p.id
      if(round.it===p.id&&now>round.ready){
        const q=all.find(q=>q!==p&&q.live&&distance(q,p)<3)
        if(q){round.it=q.id;round.ready=now+2000;p.score++}
      }
    }
  }
  if(p.live&&now>=p.ready&&body.hit&&!round){
    const q=all.find(q=>q.live&&q!==p&&q.id===body.hit&&distance(q,p)<36)
    if(q){
      p.ready=now+450
      if(++q.hits>=4){q.hits=0;q.down=now+3500;q.live=false;p.score++}
    }
  }
  return {key,id:p.id,score:p.score,down:Math.max(0,p.down-now),hits:p.hits,
    game:round&&{...round,seconds:Math.ceil((round.until-now)/1000),gate:gates[p.index]},
    peers:all.filter(q=>q!==p).map(({id,x,y,z,live,car,score})=>({id,x,y,z,live,car,score}))}
}
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.method==='GET'&&req.url.split('?')[0]==='/'){
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return res.end(page)
  }
  if(req.method!=='POST'||req.url!=='/sync'||req.headers['content-type']!=='application/json'){
    res.writeHead(404);return res.end()
  }
  try{
    let raw=''
    for await(const chunk of req){raw+=chunk;if(raw.length>1024)throw Error()}
    const state=sync(JSON.parse(raw),Date.now())
    res.writeHead(state?200:400,{'Content-Type':'application/json'})
    res.end(JSON.stringify(state))
  }catch{res.writeHead(400);res.end()}
}).listen(Number(process.env.PORT||8080),'0.0.0.0')
