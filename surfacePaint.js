import { MeshBasicMaterial, Uint8BufferAttribute } from 'three'

// One byte per vertex keeps all finishes in the existing merged draw calls.
export const finishType = { plain:0, slab:1, brick:2, ribbed:3, timber:4, plate:5, tread:6, glass:7, asphalt:8 }
export function paintSurface(geometry, kind) {
  const values = new Uint8Array(geometry.attributes.position.count)
  if (kind) values.fill(kind)
  geometry.setAttribute('finishId',new Uint8BufferAttribute(values,1))
}

// Project in model space, including on moving platforms and tipped cargo.
// Attenuate fine detail before its repeat distance becomes subpixel.
const paint = `
varying vec4 vFinish;
float fleck(vec2 cell) {
  vec3 q = fract(vec3(cell.xyx) * vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float patina(vec4 face){
  vec3 dx=dFdx(face.xyz), dy=dFdy(face.xyz);
  float footprint=max(length(dx),length(dy));
  if(face.w<.5 || footprint>.52)return 1.;
  vec3 n=abs(cross(dx,dy));
  vec2 p=n.y>max(n.x,n.z)?face.xz:(n.x>n.z?face.zy:face.xy);
  float fine=1.-smoothstep(.055,.175,footprint);
  float pattern=1.-smoothstep(.19,.42,footprint);
  vec2 pixel=floor(p/.08);
  p=(pixel+.5)*.08;
  float grain=(fleck(pixel)-.5)*.13*fine;
  if(face.w>7.5){
    float stone=fleck(floor(p/.17))-.5;
    float wear=fleck(floor(p/1.35))-.5;
    return 1.+grain+stone*.30*pattern+wear*.28*(1.-smoothstep(.24,.50,footprint));
  }
  if(face.w>6.5){
    float stripe=mod(pixel.x-pixel.y,19.);
    return 1.+pattern*(stripe<3.?.22:stripe==4.?.1*fine:-.035);
  }
  if(face.w>5.5){
    vec2 k=mod(pixel,6.);
    float rib=step(abs(k.x+k.y-3.),.5)+step(abs(k.x+k.y-9.),.5);
    return 1.+pattern*(rib*.42-.075)+grain;
  }
  if(face.w>3.5 && face.w<4.5){
    float plank=floor(pixel.y/4.);
    float streak=fleck(vec2(floor(pixel.x/5.),pixel.y));
    return 1.+pattern*(mod(pixel.y,4.)==0.?-.32:.07)+(streak-.5)*.26*fine+(fleck(vec2(plank,2.))-.5)*.18*pattern;
  }
  if(face.w>2.5 && face.w<3.5){
    float ridge=mod(pixel.x,5.);
    return 1.+pattern*(ridge==0.?-.32:ridge==1.?.2:.0)+grain;
  }
  bool brick=face.w>1.5 && face.w<2.5;
  vec2 size=brick?vec2(12.,5.):face.w>4.5?vec2(16.,12.):vec2(30.,22.);
  if(brick) pixel.x+=mod(floor(pixel.y/size.y),2.)*6.;
  vec2 tile=floor(pixel/size);
  vec2 edge=mod(pixel,size);
  float shade=(fleck(tile)-.5)*(brick?.31:.18);
  float seam=min(edge.x,edge.y)<2.?-.35:min(size.x-edge.x,size.y-edge.y)==1.?.12:0.;
  if(face.w>4.5 && all(equal(min(edge,size-edge),vec2(2.))))seam=.55*fine;
  return 1.+grain+shade*(1.-smoothstep(.15,.52,footprint))+seam*pattern;
}
`

// A subclass preserves the shader when the occlusion pass clones a material.
export class StreetPaint extends MeshBasicMaterial {
  onBeforeCompile(shader) {
    shader.vertexShader = 'attribute float finishId; varying vec4 vFinish;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvFinish=vec4(position,finishId);')
    shader.fragmentShader = paint+shader.fragmentShader.replace(
      '#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=patina(vFinish);')
  }
}
