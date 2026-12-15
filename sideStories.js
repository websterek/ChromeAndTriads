const stories={
  names:{
    title:'Borrowed Names',
    lead:'The Metro recorder shows one cargo seal billed twice. Someone used the second entry to ship the dock workers’ backup keys.',
    stages:[
      ['Dock testimony','Call Morrow from the terminal at Berth Twelve. Ask who signed for the second shipment.'],
      ['The missing manifest','Match Morrow’s seal to the original transfer at Evidence Court.'],
      ['The price of a name','Reach Needle Relay and decide how to release the evidence.'],
    ],
  },
  meter:{
    title:'Below the Meter',
    lead:'A clinic reported a power failure, but the meter reads paid in full. Find out where the missing reserve went.',
    stages:[
      ['The unpaid invoice','Call the night-shift foreman from the intercom at Third Shift Works.'],
      ['Trace the stolen reserve','Read the marked cabinets at Blackwater Rig. Engineer shells scan for free.'],
      ['Restore the clinic reserve','Reroute the stolen supply through the marked street junction.'],
      ['The next blackout','Contact Sera at Mercy Annex and choose who controls the new reserve.'],
    ],
  },
}
const nearby=(a,b,r=2.2)=>Math.hypot(a.x-b.x,a.z-b.z)<r

export function sideStories(data,sites,api){
  const previous=data.sideStories
  const progress=data.sideStories={track:previous?.track??null}
  for(const [id,story] of Object.entries(stories)){
    const saved=previous?.[id]
    progress[id]=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{}
    if(!Number.isInteger(progress[id].stage)||progress[id].stage<0||progress[id].stage>=story.stages.length)
      delete progress[id].stage
  }
  progress.meter.read=[...new Set(Array.isArray(progress.meter.read)?progress.meter.read:[])]
    .filter(i=>Number.isInteger(i)&&i>=0&&i<sites.meter.probes.length)
  const eligible=id=>id==='names'?data.indoorAuditDone:api.meterReady()
  const started=id=>Number.isInteger(progress[id]?.stage)
  const available=id=>Object.hasOwn(stories,id)&&(eligible(id)||started(id))
  const active=()=>available(progress.track)&&!progress[progress.track]?.ending?progress.track:null
  const stage=id=>progress[id].stage??0
  const probes=sites.meter.probes
  const read=()=>progress.meter.read
  function destination(id){
    if(id==='names')return sites.names[stage(id)]
    if(stage(id)===1)return probes.find((_,i)=>!read().includes(i))
    return sites.meter.route[stage(id)]
  }
  function tracked(){
    const id=active()
    if(!id)return null
    const target=destination(id)
    const [chapter,instructions]=stories[id].stages[stage(id)]
    const hint=id==='meter'&&stage(id)===1 ? instructions+' • '+read().length+'/'+probes.length : instructions
    return {id,title:stories[id].title,chapter,hint,target,step:stage(id)+1,total:stories[id].stages.length}
  }
  function pause(){
    progress.track=null
  }
  function follow(id){
    if(!available(id)||progress[id].ending||!api.track())return false
    progress.track=id
    if(!started(id))progress[id].stage=0
    api.save()
    api.tip(stories[id].stages[stage(id)][1])
    return true
  }
  function advance(id){
    progress[id].stage++
    api.save()
  }
  function resolve(id,ending,pay,rep,lines){
    if(active()!==id||progress[id].ending||stage(id)!==stories[id].stages.length-1)return
    const target=destination(id)
    progress[id].ending=ending
    progress.track=null
    api.reward(stories[id].title,ending,pay,rep)
    api.brief(stories[id].title,target,lines)
  }
  function verdict(id){
    if(id==='names')return api.menu('The price of a name',
      'The original transfer proves who sold the keys. It also names every worker whose backup could be held to ransom.',[
        ['Publish a redacted copy',()=>resolve(id,'The buyers were exposed. The workers stayed anonymous.',1350,2,[
          ['MORROW','They can’t deny the sale now. You left our names out. I can go home.'],
          ['RELAY','Public receipt accepted. Worker identifiers removed.'],
        ]),['radio','Expose the buyers and protect the workers']],
        ['Send evidence to the workers first',()=>resolve(id,'The workers secured their backups before filing a claim.',950,3,[
          ['MORROW','The crews have changed their keys. Now we can make the claim ourselves.'],
          ['RELAY','Copies delivered to the workers’ representatives.'],
        ]),['mail','Pay less now and earn more Street Cred']],
      ],'board')
    api.menu('The next blackout','There is enough reserve for the clinic and the shift shelters if both crews agree to share it. The clinic can also keep a separate emergency reserve.',[
      ['Reserve the supply for the clinic',()=>resolve(id,'The clinic gained a dedicated emergency reserve.',1050,2,[
        ['SERA','The next blackout won’t shut down our repair beds. I’ll send the shift shelters spare cells.'],
      ]),['home','Protect the repair beds']],
      ['Split the reserve with the shift shelters',()=>resolve(id,'The clinic and the shift shelters share the reserve.',800,3,[
        ['SERA','One circuit for the beds. One for the shelters. The foreman can see what we draw, and we can see his.'],
      ]),['skills','Give both crews a stake in the supply']],
    ],'board')
  }
  function manifest(){
    api.menu('The missing manifest','Morrow said the duplicate shipment used <b>Seal 17</b>. Find that seal in the court’s transfer records.',[
      ['Seal 09 • Scrap motors',()=>api.tip('Wrong entry • Those motors were cleared before the second shipment')],
      ['Seal 17 • Decommissioned backups',()=>{
        if(active()!=='names'||stage('names')!==1)return
        advance('names')
        api.brief('The missing manifest',sites.names[1],[
          ['COURT RECORDER','Seal 17. Purchaser authorized by Metro-Security. Backup transfers signed by Kael-Zero.'],
          ['MORROW','We were clocking in while they marked us dead. Take that receipt to Needle Relay.'],
        ])
      }],
      ['Seal 42 • Medical cells',()=>api.tip('Wrong entry • The clinic signed for those cells')],
    ],'board')
  }
  function scanProbe(){
    const target=destination('meter')
    const cost=api.host().role==='Engineer'?0:14
    if(!api.spend(cost))return api.tip('Need 14 link energy or an Engineer chassis')
    const sample=probes.indexOf(target)
    read().push(sample)
    api.scan(target)
    if(read().length===probes.length){
      advance('meter')
      api.brief('Trace the stolen reserve',sites.meter.route[1],[
        ['METER LOG','The clinic’s reserve has been powering an empty loading shed. The buyer was paid for every hour the clinic was dark.'],
        ['FOREMAN','Use the junction near Mercy Annex to send the power back. Sera will be waiting there.'],
      ])
    }else{
      api.save()
      api.tip('Reading saved • Follow the next gold marker')
    }
  }
  function interact(run){
    const id=active()
    if(!id||!api.ready())return ''
    const step=stage(id)
    const site=destination(id)
    if(!site||!nearby(api.host(),site,step===1&&id==='meter'?1.9:2.4))return ''
    const labels=id==='names'?['Call Morrow','Read the transfer register','Release the transfer record']:
      ['Call the foreman','Read the reserve cabinet','Reroute the clinic supply','Call Sera']
    if(run){
      if(step===0){
        advance(id)
        api.brief(stories[id].stages[0][0],site,id==='names'?[
          ['MORROW','Seal 17. Same seal on two bills. The second load was our backup keys. I watched them mark the whole crew as decommissioned.'],
          ['MORROW','Evidence Court has the original. Match the seal. If you publish the roster, they’ll know which workers spoke.'],
        ]:[
          ['FOREMAN','Sera’s repair beds went dark during our night shift. The grid office says the clinic spent its reserve.'],
          ['FOREMAN','The billing pulse came from Blackwater Rig. Check all three cabinets. An Engineer can read them without drawing on your link.'],
        ])
      }else if(id==='names'&&step===1)manifest()
      else if(id==='meter'&&step===1)scanProbe()
      else if(id==='meter'&&step===2){
        if(!api.restore(site))return labels[step]
        advance(id)
        api.brief('Restore the clinic reserve',site,[
          ['SERA','The beds are back online. I can hear the pumps from here.'],
          ['SERA','Come to Mercy Annex. The night shelters want a say in what happens to the reserve. So do I.'],
        ])
      }else verdict(id)
    }
    return labels[step]
  }
  function page(id,back){
    const story=stories[id]
    const ending=progress[id].ending
    const index=stage(id)
    const checkpoints=story.stages.map(([title],i)=>'<li>'+((ending||i<index)?'✓ ':i===index?'◆ ':'')+title+'</li>').join('')
    const location=ending?null:destination(id)
    const buttons=ending?[]:[
      [started(id)?'Track this investigation':'Accept investigation',()=>follow(id),['flag',location?.name]],
      ...(active()===id?[['Stop tracking this investigation',()=>{pause();api.save()},['close','Keep the completed steps']]]:[]),
    ]
    api.menu(story.title,'<p>'+story.lead+'</p><ol>'+checkpoints+'</ol>'+
      (ending?'<p>'+ending+'</p>':'<p>'+story.stages[index][1]+'</p>'),buttons,'board',null,back)
  }
  function tick(p){
    if(active()!=='meter'||!api.ready()||stage('meter')!==2||progress.meter.faultSeen||!nearby(p,destination('meter'),36))return
    if(api.outage(destination('meter'))){
      progress.meter.faultSeen=true
      api.save()
    }
  }
  function open(back){
    const ids=Object.keys(stories).filter(available)
    api.menu('Investigations',ids.length?'Follow a case across multiple districts. Each completed step is saved.':
      'Complete Quiet Audit or build your street reputation to receive a case.',ids.map(id=>[
      stories[id].title,()=>page(id,()=>open(back)),
      ['book',progress[id].ending?'Completed':started(id)?stories[id].stages[stage(id)][0]:stories[id].lead],
    ]),'board',null,back)
  }
  return {open,tracked,interact,pause,follow,available,tick}
}
