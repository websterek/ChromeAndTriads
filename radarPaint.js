// Shapes are drawn in backing-canvas pixels so the maps can enlarge them
// with nearest-neighbor sampling, independently of the rotating map.
const arrows = [
  ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '##...##'],
  ['...####', '....###', '..#####', '.######', '#####.#', '####..#', '.##....'],
]

// Keep map geometry in a small set of opaque ink colors. The lookup also
// removes blended edge colors from the rotated atlas and Canvas text.
const inks = [
  0x081020,0x151f32,0x243450,0x344962,0x52718a,0x829bad,
  0x15344a,0x21536b,0x377b8c,0x29615a,0x617766,0x705048,
  0x43b7b2,0x72e7c7,0xa7f7e1,0x5c99ee,0x8462aa,0xd18edb,
  0xf56375,0xd78854,0xffcb58,0xffe6a1,0xf1f6ef,
].map(rgb=>[rgb>>16,(rgb>>8)&255,rgb&255])
const inkLookup=Array.from({length:4096},(_,key)=>{
  const r=(key>>8)*17, g=((key>>4)&15)*17, b=(key&15)*17
  let best=inks[0], distance=Infinity
  for(const ink of inks){
    const delta=(r-ink[0])**2+(g-ink[1])**2+(b-ink[2])**2
    if(delta>=distance)continue
    best=ink
    distance=delta
  }
  return best
})

export function inkRadar(ctx,size) {
  const frame=ctx.getImageData(0,0,size,size)
  if(!frame)return
  const {data}=frame
  for(let i=0;i<data.length;i+=4){
    const ink=inkLookup[((data[i]>>4)<<8)|((data[i+1]>>4)<<4)|(data[i+2]>>4)]
    data[i]=ink[0]
    data[i+1]=ink[1]
    data[i+2]=ink[2]
  }
  ctx.putImageData(frame,0,0)
}

export function radarLine(ctx,points,color,dashed=false) {
  if(points.length<2)return
  const pixels=points.map(point=>mapPixel(ctx,point))
  ctx.save()
  ctx.resetTransform()
  ctx.fillStyle=color
  let phase=0
  for(let i=1;i<pixels.length;i++){
    let {x,z}=pixels[i-1]
    const end=pixels[i], dx=Math.abs(end.x-x), dz=Math.abs(end.z-z)
    const sx=Math.sign(end.x-x), sz=Math.sign(end.z-z)
    let error=dx-dz
    while(x!==end.x||z!==end.z){
      if(!dashed||phase%4<2)ctx.fillRect(x,z,1,1)
      phase++
      const step=2*error
      if(step>-dz){error-=dz;x+=sx}
      if(step<dx){error+=dx;z+=sz}
    }
  }
  ctx.restore()
}

export function radarPulse(ctx,x,z,phase) {
  const radius=6+phase
  ctx.save()
  ctx.resetTransform()
  ctx.globalAlpha=1-phase*.19
  ctx.fillStyle='#78ffdf'
  for(const dx of [-1,1])for(const dz of [-1,1]){
    const left=x+dx*radius, top=z+dz*radius
    ctx.fillRect(left-(dx>0?2:0),top,3,1)
    ctx.fillRect(left,top-(dz>0?2:0),1,3)
  }
  ctx.restore()
}

export function radarArrow(ctx, xCenter, zCenter, angle) {
  const heading = (Math.round(angle / (Math.PI / 4)) % 8 + 8) % 8
  const bitmap = arrows[heading % 2]
  ctx.save()
  ctx.resetTransform()
  for (const outline of [true, false]) {
    ctx.fillStyle = outline ? '#071321' : '#9af4e7'
    for (let row = 0; row < bitmap.length; row++)
      for (let column = 0; column < bitmap[row].length; column++) {
        if (bitmap[row][column] !== '#') continue
        let x = column - 3, z = row - 3
        for (let i = 0; i < Math.floor(heading / 2); i++) [x, z] = [-z, x]
        const pad = Number(outline)
        ctx.fillRect(xCenter + x - pad, zCenter + z - pad, 1 + pad * 2, 1 + pad * 2)
      }
  }
  ctx.restore()
}

export function mapPixel(ctx, point) {
  const { a, b, c, d, e, f } = ctx.getTransform()
  return {
    x: Math.round(a * point.x + c * point.z + e),
    z: Math.round(b * point.x + d * point.z + f),
  }
}

export function radarMarker(ctx, point, color, radius, diamond = false) {
  const { x, z } = mapPixel(ctx, point)
  const size = Math.max(1, Math.round(radius * 2))
  ctx.save()
  ctx.resetTransform()
  ctx.fillStyle = color
  if (diamond) {
    const half = Math.floor(size / 2)
    for (let row = -half; row <= half; row++) {
      const span = half - Math.abs(row)
      ctx.fillRect(x - span, z + row, span * 2 + 1, 1)
    }
  } else ctx.fillRect(x - Math.floor(size / 2), z - Math.floor(size / 2), size, size)
  ctx.restore()
}
