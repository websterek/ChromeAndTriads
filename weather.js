import * as T from 'three'

function conditions(name,{rain=0,flakes=0,haze=0,slip=0,wind=.1,thunder=false}={}){
  return {name,rain,flakes,haze,slip,wind,thunder}
}
const urban=[
  conditions('Clear skies'),
  conditions('Rain • Wet roads',{rain:.3,slip:.87,wind:.25}),
  conditions('Thunderstorm • Grid at risk',{rain:.42,haze:.38,slip:1.15,wind:.68,thunder:true}),
  conditions('Dense fog • Low visibility',{haze:.84,wind:.12,slip:.28}),
]
// Region order follows the atlas, with the city using the last row.
const climates=[
  [
    conditions('Light snow • Slick roads',{flakes:.45,slip:1.08}),
    conditions('Snowfall • Slick roads',{flakes:.78,haze:.22,slip:1.45,wind:.25}),
    conditions('Blizzard • Low grip',{flakes:1,haze:.65,slip:1.8,wind:.88}),
    conditions('Freezing fog • Icy roads',{flakes:.25,haze:.75,slip:1.65,wind:.18}),
  ],
  [
    conditions('Dry air',{flakes:.23}),
    conditions('Crosswinds',{flakes:.46,wind:.49}),
    conditions('Dust storm • Low visibility',{flakes:.92,haze:.82,slip:.64,wind:.86}),
    conditions('Dust haze',{flakes:.5,haze:.46,slip:.3,wind:.3}),
  ],
  [
    conditions('Spore drift',{flakes:.46}),
    conditions('Marsh rain • Wet roads',{flakes:.31,rain:.19,slip:.65,wind:.32}),
    conditions('Marsh thunderstorm • Grid at risk',{flakes:.22,rain:.37,haze:.48,slip:1.05,wind:.68,thunder:true}),
    conditions('Marsh fog • Low visibility',{flakes:.55,haze:.8,wind:.13}),
  ],
  urban, urban,
]
const strengths=['rain','flakes','haze','slip','wind']

export function cityWeather(random=Math.random){
  const fronts=random()<.5?[0,1,2,3]:[0,3,1,2]
  const current=climates.map(profile=>({...profile[0]}))
  let front=0, remaining=24+random()*15, strikeIn=8
  function tick(dt,zone,allowStrike){
    remaining-=dt
    while(remaining<=0){
      front=(front+1)%fronts.length
      remaining+=29+random()*24
      strikeIn=7+random()*4
    }
    const blend=1-Math.exp(-dt/3)
    for(let i=0;i<current.length;i++){
      const target=climates[i][fronts[front]], sample=current[i]
      sample.name=target.name
      sample.thunder=target.thunder
      for(const field of strengths)sample[field]+=(target[field]-sample[field])*blend
    }
    if(!allowStrike || !current[zone].thunder)return false
    strikeIn-=dt
    if(strikeIn>0)return false
    strikeIn=14+random()*9
    return true
  }
  return {read:zone=>current[zone],tick}
}

// The camera selects copies of a repeating world-space field. Crossing a tile
// boundary never moves a particle that is still in view.
const tile = 50
export function weatherField(geometry, count, streaks = false) {
  const vertices = streaks ? 2 : 1
  let positions
  function reserve(copies) {
    if (positions && positions.count >= count * vertices * copies) return
    // Release the old WebGL buffer when a wider view needs more space.
    if (positions) geometry.dispose()
    positions = new T.BufferAttribute(new Float32Array(count * vertices * copies * 3), 3)
    positions.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('position', positions)
  }
  reserve(4)

  return function update(camera, seeds, time, snow = false, dust = false) {
    // Intersect the orthographic view with each particle's horizontal plane.
    // The upper part of the snow column projects farther toward the camera.
    const m = camera.matrixWorld.elements
    const slopeX = m[8] / m[9],
      slopeZ = m[10] / m[9]
    const radius = (axis, slope) =>
      Math.abs(m[axis]) * camera.right + Math.abs(m[axis + 4] - m[5] * slope) * camera.top + 1
    const rx = radius(0, slopeX),
      rz = radius(2, slopeZ)
    reserve(Math.ceil((2 * rx) / tile) * Math.ceil((2 * rz) / tile))
    let n = 0
    for (let i = 0; i < count; i++) {
      const phase = seeds[3 * i + 1]
      const y = streaks
        ? 26 - ((26 - phase + time * 12) % 26)
        : snow
          ? 26 - ((phase + time * 1.65) % 26)
          : 1.55 + Math.sin(time * 1.9 + i) * 1.25
      const cx = m[12] + (y - m[13]) * slopeX
      const cz = m[14] + (y - m[13]) * slopeZ
      const wind = streaks ? 0 : time * (dust ? 6 : 0.65)
      const z0 = seeds[3 * i + 2]
      for (let row = Math.ceil((cz - rz - z0) / tile); z0 + row * tile < cz + rz; row++) {
        const z = z0 + row * tile
        const x0 = seeds[3 * i] + wind + row * 19
        for (let x = x0 + tile * Math.ceil((cx - rx - x0) / tile); x < cx + rx; x += tile) {
          positions.setXYZ(n++, x, y, z)
          if (streaks) positions.setXYZ(n++, x + 0.04, y + 0.27, z)
        }
      }
    }
    geometry.setDrawRange(0, n)
    positions.clearUpdateRanges()
    if (n) positions.addUpdateRange(0, n * 3)
    positions.needsUpdate = true
  }
}
