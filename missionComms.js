// The relay recordings are stored by region in older saves. Keep that
// progress authoritative and store the inbox and route separately.
export function relayCase(data, stops) {
  const inbox = data.relayInbox ??= {}
  const recovered=stop=>data.signals.includes(stop.name)
  const remaining=()=>stops.filter(stop=>!recovered(stop))
  const known=()=>!!inbox.contact || stops.some(recovered)
  function notice(storyReady) {
    if(storyReady && !known())inbox.contact='dispatcher'
    return known()
  }
  function visit() {
    if(!known())inbox.contact='beacon'
  }
  function next() {
    const open=remaining()
    const previous=stops.find(stop=>stop.name===inbox.last)
    if(!previous)return open.find(stop=>stop.site==='Last Light')||open[0]
    return open.reduce((best,stop)=>!best||
      Math.hypot(stop.x-previous.x,stop.z-previous.z)<Math.hypot(best.x-previous.x,best.z-previous.z)?stop:best,null)
  }
  const tracked=()=>remaining().find(stop=>stop.name===inbox.track)
  function track(stop) {inbox.track=stop?.name||null}
  function record(stop) {
    if(recovered(stop))return false
    const followed=tracked()===stop
    data.signals.push(stop.name)
    inbox.last=stop.name
    if(followed)track(next())
    return true
  }
  return {
    known, notice, visit, recovered, remaining, next, tracked, track, record,
    count:()=>stops.length-remaining().length,
    contact:()=>inbox.contact,
    unread:()=>known()&&!inbox.read,
    read(){inbox.read=true},
  }
}
