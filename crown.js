// The second act uses the same streets, fights, driving and save as Ghost Signal.
export function lostCrown(data,{den,insert,enter,places,menu,save,radio,earn,tip,route,fight,race,hire,restore}){
  const [bar,clinic,metro]=places
  const files=[
    ['The empty chair',den,'Meet Pip outside the garage',
      'The Crown walked into your funeral. It wore your face, gave your eulogy and took a vote to sell the Night Crew. Only one person voted against it.',
      'Let me guess. My sister’s dead hand.'],
    ['Ash in the register',bar,'Search the shop entrance for the voting slip',
      'The paper smells of clove oil. Look at the time stamp. Your vote was cast six minutes before you died.',
      'Someone bought my body while I was still wearing it.'],
    ['Second signature',clinic,'Inspect the clinic log',
      'Two people signed the transfer. I saw Rook take the sealed envelope. But it was your accountant Sable who paid the surgeon in cloves.',
      'Rook delivers envelopes. Sable writes what goes inside.'],
    ['The silent partner',metro,'Name the buyer at the exchange',
      'The buyer has a seat at your table. Give me the right name and I’ll give you his courier route.',
      'Sable. He always did keep two sets of books.'],
    ['Dead letter',den,'Pick up the original contract and deliver it',
      'Put the contract back into circulation. Once Sable signs for it, we can prove he controls the Crown.',
      'Use my little shell. Nobody tips a delivery bot. Nobody searches one either.'],
    ['Protection money',bar,'Defeat the Wire Dogs outside the shop',
      'Sable sent two collectors. They want the hand that signed the receipt.',
      'Tell them the hand is under my protection.'],
    ['Last fare',clinic,'Bring a taxi and escort the witness',
      'The surgeon won’t talk in a parked car. Pick up the witness and keep the ride smooth.',
      'I used to charge this block for protection. Tonight I owe it a ride.'],
    ['A seat at the table',den,'Install a skill at a mechanic and return to Pip',
      'The old Crown has every upgrade money can buy. What did you build when nobody was watching?',
      'A crew that comes when I call. And a socket for one more trick.'],
    ['The succession race',metro,'Bring a street car and take first place',
      'The bosses settle disputed claims on the road. Beat both of Sable’s drivers and he must meet you in person.',
      'Make sure he brings my good shoes.'],
    ['The owner of record',den,'Confront Sable at the garage',
      'Your Crown signed every order, Vale. The evictions. The missing seconds. Which of us do you think they remember?',
      'Both of us. That’s why I brought the books.']
  ]
  const stage=()=>data.crown||0
  const current=()=>data.chapter>=5&&files[stage()]
  // A stable destination keeps the street route cached between navigation ticks.
  const markers = files.map(([,place,name]) => ({x:place.x,z:place.z,name}))
  const goal=()=>current() ? markers[stage()] : null
  const inserts = new Set([0,1,2,3,7,9])
  let viewed = -1
  function advance(i){
    if(!current()||stage()!==i)return
    data.crown=i+1
    data.rep+=2
    if(!current())restore()
    earn(300+i*65)
    const next=current()
    radio.play(null,...(viewed===i ? [] : [['VALE',files[i][4]]]),['PIP',next?next[2]:'It unlocked. Your old body is yours again. Keep the little one. It earned a place at the table.'])
    route()
  }
  function interact(p,run,ride){
    const file=current(),i=stage()
    if(!file||Math.hypot(p.x-file[1].x,p.z-file[1].z)>4)return ''
    if(run){
      const options=[
        [['Read the funeral register',()=>advance(i)]],
        [['Take the time stamp',()=>advance(i)]],
        [['Copy both signatures',()=>advance(i)]],
        [['Rook',()=>tip('The courier signed after the purchase. Check the clove payment.')],['Sable',()=>advance(i)]],
        [['Carry the contract',()=>hire('Delivery')]],
        [['Stand with the shopkeepers',fight]],
        [['Escort the witness',()=>hire('Taxi')]],
        [['Show the new implant',()=>data.skills.length?advance(i):tip('K • Choose a skill and track its mechanic')]],
        [['Challenge Sable',race]],
        [['Publish the ledger',()=>{data.verdict='Published';advance(i)}],['Keep the syndicate',()=>{data.verdict='Syndicate';advance(i)}]]
      ][i]
      if (!ride && Math.hypot(p.x-file[1].x,p.z-file[1].z)<2.9)
        options.push(['Enter '+file[1].name,()=>enter(file[1])])
      const speaker = i===9 ? 'SABLE' : i===3 ? 'ROOK' : 'PIP'
      const show = () => menu('Lost Crown  /  '+file[0],
        '<strong>'+speaker+'</strong><p>'+file[3]+'</p>',options,'journal')
      if (inserts.has(i) && viewed!==i) {
        viewed = i
        const shot = i===0 || i===9 ? 'dark' : i===7 ? 'home' : 'reel'
        insert('Lost Crown  /  '+file[0], [[speaker,file[3],shot],['VALE',i===3 ? 'Rook delivers envelopes. Sable writes what goes inside.' : file[4],shot]],show)
      } else show()
    }
    return 'Lost Crown • '+file[0]
  }
  return {current,goal,interact,advance,files}
}
