// The original save key is slot one. Each campaign manages its own slots,
// so switching campaigns or starting over keeps earlier runs available.
export function campaignSaves(campaign, store) {
  const indexKey = campaign + ':slots'
  const slotKey = (slot) => slot === 1 ? campaign : campaign + ':run:' + slot
  function read(key) {
    try {
      return JSON.parse(store.getItem(key))
    } catch {
      return null
    }
  }
  function index() {
    const saved = read(indexKey)
    const slots = [1,...(Array.isArray(saved?.slots) ? saved.slots : [])]
      .filter(id=>Number.isSafeInteger(id) && id>0)
    const active = slots.includes(saved?.active) ? saved.active : 1
    return {slots:[...new Set(slots)],active,launch:saved?.launch===active}
  }
  function select(slot, launch = false) {
    const state = index()
    if (!state.slots.includes(slot) || !read(slotKey(slot))) return false
    store.setItem(indexKey, JSON.stringify({...state,active:slot,launch:launch?slot:null}))
    return true
  }
  function create(preferences) {
    const state = index()
    const slot = Math.max(...state.slots)+1
    store.setItem(slotKey(slot),JSON.stringify(preferences))
    store.setItem(indexKey,JSON.stringify({slots:[...state.slots,slot],active:slot,launch:slot}))
    return slot
  }
  function consumeLaunch() {
    const state = index()
    if(!state.launch)return false
    try {
      store.setItem(indexKey,JSON.stringify({...state,launch:null}))
    } catch {}
    return true
  }
  return {
    activeKey:()=>slotKey(index().active),
    list:()=>{
      const {active,slots}=index()
      return slots.map(id=>({id,active:id===active,data:read(slotKey(id))})).filter(slot=>slot.data)
    },
    select,create,consumeLaunch,
  }
}
