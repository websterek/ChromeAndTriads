// A registration belongs to one persistent fleet entry. Public aircraft and
// street taxis may share the same model, but are never delivery candidates.
const prices={
  talon:1200,swift:1800,atlas:2400,taxi:650,motorcycle:475,skiff:675,
  crane:1400,drill:1600,tow:800,dozer:1100,service:1500,hopper:950,excavator:1250,
  foam:1350,amphibious:1650,
}
export function registrations(saved){
  return Object.keys(prices).filter(id=>id!=='taxi'&&Array.isArray(saved)&&saved.includes(id))
}
export function motorPool(data,{talon,aircraft,rigs,taxi,bike,boat,menu,pay,tip,recall,track,registered}){
  const entries=new Map([
    [talon,['talon','Street racer • Folding fans']],
    [aircraft[0],['swift','Agile courier • Twin lift pods']],
    [aircraft[1],['atlas','Heavy shuttle • Four lift pods']],
    [taxi,['taxi','Licensed taxi • +₡80 per fare']],
    ...(bike?[[bike,['motorcycle','Two wheels • Quick steering and narrow clearance']]]:[]),
    ...(boat?[[boat,['skiff','Canal transport • Delivery at quay stairs']]]:[]),
    ...rigs.map(c=>[c,[c.tool,c.help]]),
  ])
  const owns=c=>{
    const id=entries.get(c)?.[0]
    return id==='taxi'?data.block.taxi===true:!!id&&data.vehicles.includes(id)
  }
  const name=c=>c===taxi?'Night Cab':c.type
  const cost=c=>prices[entries.get(c)[0]]
  function offer(c,back){
    if(owns(c))return tip('Already registered')
    const [id,description]=entries.get(c)
    const price=cost(c)
    const short=price-data.cash
    const buttons=[]
    if(short<=0)buttons.push(['Buy '+name(c)+'  /  ₡'+price,()=>{
      if(owns(c))return tip('Already registered')
      pay(price,()=>{
        if(id==='taxi')data.block.taxi=true
        else data.vehicles.push(id)
        c.taken=true
        registered(c)
        tip(name(c)+' • Registered')
        back()
      })
    }])
    if(c.tool)buttons.push(['Locate parked vehicle',()=>track(c)])
    buttons.push(['Return to list',back])
    menu(name(c),description+'<br><br>₡'+price+'　•　'+(short>0?'Need ₡'+short+' more':'Balance after purchase　₡'+(data.cash-price))+
      '<br>Buy once to unlock delivery on clear streets. Collecting a parked vehicle does not register it.',buttons,'hangar')
  }
  function card(c,back){
    const owned=owns(c)
    return [name(c),()=>owned?recall(c):offer(c,back),
      [c.canFly&&c!==talon?'air':'car',entries.get(c)[1],owned?'Deliver':'Buy ₡'+cost(c)]]
  }
  return {owns,offer,card,cost,name}
}
