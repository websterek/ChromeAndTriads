import * as T from 'three'

const lights = 32,
  casters = 28
const vectors = (count) => ({ value: Array.from({ length: count }, () => new T.Vector4()) })
export function lightingUniforms() {
  return {
    inverseVP: { value: new T.Matrix4() },
    worldSun: { value: new T.Vector3(-1.15, 1, -0.29).normalize() },
    sunView: { value: new T.Vector3() },
    enhanced: { value: true },
    wetness: { value: 0 },
    lampPos: vectors(lights),
    lampRGB: vectors(lights),
    shadowFade: {value:new Float32Array(casters)},
    centers: vectors(casters),
    extents: vectors(casters),
    numLights: { value: 0 },
    numBoxes: { value: 0 },
  }
}

// Buildings can cast across the view even when culled or faded. Use a
// smaller upper volume than the shop floor for the setback above the roof.
export function cityLighting({ blocks, fixtures, lights: signs, cars, bots, markets, props, dispatch, clouds }) {
  const sources = [],
    volumes = []
  const cyan = new T.Color('#9cddd8'),
    gold = new T.Color('#ffbb57'),
    red = new T.Color('#ff2259')
  const blue = new T.Color('#339aff'), flame = new T.Color('#ff7019')
  const priorityFade=(priority,h)=>h<1.6?1-T.MathUtils.smoothstep(priority,16,21):1
  return (u, p, wet, time) => {
    sources.length = volumes.length = 0
    const distance = (x, z) => Math.hypot(x - p.x, z - p.z)
    function emit(x, y, z, r, color, power) {
      const d = distance(x, z)
      if (d < r + 36) sources.push({ x, y, z, r, color, power, score: d - r * 0.6 })
    }
    function box(x, y, z, w, h, d, angle, priority) {
      volumes.push({ x, y, z, w, h, d, angle, priority })
    }
    if (clouds) for (const cloud of clouds()) {
      if (!cloud.visible || cloud.userData.age > .7) continue
      const {x,y,z} = cloud.position
      emit(x,y+1.6,z,13,flame,12*(1-cloud.userData.age/.7)**2)
    }
    if (dispatch) for (const call of dispatch()) {
      if (!call.done && call.kind === 'fire') {
        const flicker = 4 + .45 * Math.sin(time * 17) + .36 * Math.sin(time * 27)
        emit(call.x, 2.6, call.z, 11, flame, call.strength * flicker)
      }
      const f = call.flight
      if (f && f.y < 10) emit(f.x, f.y, f.z, 9, Math.sin(time * 16) > 0 ? blue : red, 2.6)
    }
    for (const b of blocks) {
      const dist = distance(b.x, b.z)
      if (dist > 58) continue
      const w = b.sx * 9.5,
        d = b.sz * 9.5
      box(b.x, 3, b.z, w, 3, d, b.turn, dist - 12)
      const halfHeight=((b.shadowTop ?? 6+b.height)-6)*.5
      box(b.x, 6 + halfHeight, b.z, w * 0.75, halfHeight, d * 0.75, b.turn, dist - 11)
    }
    for (const l of signs) {
      const front=(p.x-l.x)*l.dx+(p.z-l.z)*l.dz
      if(front<=-18)continue
      emit(l.x + l.dx * 1.6, 3.8, l.z + l.dz * 1.6, 10, l.color, 2.4*T.MathUtils.smoothstep(front,-18,-5))
    }
    for (const f of fixtures) {
      if (!f.g.visible || f.fall || !f.glow.visible) continue
      emit(f.x - f.side * 2 * Math.cos(f.angle), 5.2, f.z + f.side * 2 * Math.sin(f.angle), 9, cyan, 2.1)
    }
    for (const m of markets) emit(m.x, 3, m.z, 9, gold, 2.5)
    for (const c of cars) {
      if (!c.g.visible) continue
      const dist = distance(c.x, c.z)
      if (dist > 42) continue
      const y = c.g.position.y
      box(c.x, y + 0.86, c.z, 0.98, 0.79, 2.19, c.angle, dist + 1)
      const dx = Math.sin(c.angle),
        dz = Math.cos(c.angle)
      emit(c.x - 2.9 * dx, y + 1.1, c.z - 2.9 * dz, 5, cyan, 1.3)
      if (c.priority && !c.taken) emit(c.x, y + 2.55, c.z, 8, Math.sin(time * 12) > 0 ? red : blue, 2.8)
      else emit(c.x + 2.6 * dx, y + 0.8, c.z + 2.6 * dz, 3.8, red, 0.95)
    }
    for (const o of props) {
      if (!o.g.visible || !o.tumble) continue
      const d = distance(o.x, o.z)
      if (d > 21) continue
      const {height,extent} = o.tumble
      box(o.x,height,o.z,extent.x,extent.y,extent.z,o.angle,d+3)
    }
    for (const b of bots) {
      if (!b.g?.visible || b.fall || b.machine) continue
      const pos = b.g.position,
        dist = distance(pos.x, pos.z)
      if (dist < 21) box(pos.x, pos.y + 0.87, pos.z, 0.39, 0.84, 0.32, b.g.rotation.y, dist + 3)
    }
    sources.sort((a, b) => a.score - b.score)
    volumes.sort((a, b) => a.priority - b.priority)
    const budget=u.lightBudget?.value||0
    const lampLimit=budget>=3?12:budget===2?18:budget===1?24:lights
    const casterLimit=budget>=3?10:budget===2?16:budget===1?22:casters
    u.numLights.value = Math.min(lampLimit, sources.length)
    u.numBoxes.value = Math.min(casterLimit, volumes.length)
    // Fade down to zero at the selection boundary, even as the nearest
    // group changes around intersections with heavy traffic.
    const cutoff = Math.min(33,sources[lampLimit]?.score ?? 33)
    for (let i = 0; i < u.numLights.value; i++) {
      const { x, y, z, r, color, power } = sources[i]
      u.lampPos.value[i].set(x, y, z, r)
      u.lampRGB.value[i].set(
        color.r,
        color.g,
        color.b,
        power * T.MathUtils.smoothstep(cutoff - sources[i].score, 0, 9),
      )
    }
    const boundary=Math.min(33,volumes[casterLimit]?.priority??33)
    for (let i = 0; i < u.numBoxes.value; i++) {
      const { x, y, z, w, h, d, angle } = volumes[i]
      u.shadowFade.value[i]=T.MathUtils.smoothstep(boundary-volumes[i].priority,0,6)*
        (priorityFade(volumes[i].priority,h))
      u.centers.value[i].set(x, y, z, h)
      u.extents.value[i].set(w, d, Math.cos(angle), Math.sin(angle))
    }
    u.wetness.value = wet
  }
}

export const radiance = `
 uniform mat4 inverseVP;
 uniform vec3 worldSun,sunView;
 uniform bool enhanced;
 uniform float wetness;
 uniform int lightBudget;
 uniform int numLights,numBoxes;
 uniform float shadowFade[${casters}];
 uniform vec4 lampPos[${lights}],lampRGB[${lights}],centers[${casters}],extents[${casters}];

 float peakOf(vec3 c){return max(c.r,max(c.g,c.b));}
 // Intersect a world-space light ray with oriented boxes. A grazing hit
 // gets a softer edge the farther the receiver lies from its blocker.
 float visibility(vec3 pos){
   float vis=1.;
   for(int i=0;i<numBoxes;i++){
     vec4 b=centers[i], e=extents[i];
     mat2 local=mat2(e.z,e.w,-e.w,e.z);
     vec3 o=pos-b.xyz;
     o.xz=local*o.xz;
     vec3 dir=worldSun;
     dir.xz=local*dir.xz;
     vec3 inv=1./(dir+mix(vec3(-.00001),vec3(.00001),step(vec3(0.),dir)));
     vec3 halfSize=vec3(e.x,b.w,e.y);
     vec3 t=-o*inv, width=abs(inv)*halfSize;
     vec3 a=t-width,h=t+width;
     float enter=max(a.x,max(a.y,a.z)), leave=min(h.x,min(h.y,h.z));
     if(enter>0. && leave>enter){
       vis=min(vis,1.-shadowFade[i]*smoothstep(.0,.13+.06*enter,leave-enter));
       if(vis<.015)break;
     }
   }
   return vis;
 }
 vec3 lampLight(vec3 pos,vec3 n,vec3 eye,out vec3 mist){
   mist=vec3(0.);
   vec3 sum=vec3(0.);
   for(int i=0;i<numLights;i++){
     vec4 src=lampPos[i], light=lampRGB[i];
     vec3 d=src.xyz-pos;
     float d2=dot(d,d), f=1.-d2/(src.w*src.w);
     if(f<=0.)continue;
     vec3 dir=d*inversesqrt(max(d2,.001));
     // Integrate a short scattering lobe along the visible camera ray.
     // Clamp to the surface to keep the glow behind solid objects.
     float along=max(0.,dot(d,eye));
     float radial=max(0.,d2-along*along);
     float scatter=1./(1.+radial*1.6);
     mist+=light.rgb*light.a*scatter*f*f*(.026+.09*wetness);
     float diffuse=max(0.,dot(n,dir));
     float shine=pow(max(0.,dot(reflect(-dir,n),eye)),24.);
     sum+=light.rgb*light.a*f*f*(diffuse+.12+shine*(1.+wetness*6.))/(1.+.042*d2);
   }
   return sum;
 }
 // Resolve each surface normal using the shallower of opposite depth
 // differences, so edges don't inherit a facing direction from the sky.
 vec3 faceNormal(vec4 heights,float z){
   vec4 diff=(heights-z)/stride;
   float x=abs(diff.x)<abs(diff.y)?-diff.x:diff.y;
   float y=abs(diff.z)<abs(diff.w)?-diff.z:diff.w;
   return normalize(vec3(x,y,1.));
 }
 // Follow the reflected camera ray through the depth buffer. Restrict
 // reflections to horizontal, street-level receivers. The world's analytic
 // sign reflections remain visible when the source is off screen.
 vec3 wetReflection(sampler2D source,sampler2D depths,vec2 p,float z,mat3 axes,float meters){
   vec3 ray=transpose(axes)*reflect(-axes[2],vec3(0.,1.,0.));
   for(int i=1;i<=14;i+=lightBudget>0?2:1){
     float t=float(i)*(.092+.022*float(i));
     vec2 q=p+ray.xy*t/(meters*size);
     if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
     float gap=(z-textureLod(depths,q,0.).r)*depthSpan-ray.z*t;
     if(gap>-.05 && gap<.26+t*.32){
       vec3 reflection=textureLod(source,q,.55+t*.33).rgb;
       return reflection*(1.-smoothstep(.2,5.5,t));
     }
   }
   return vec3(0.);
 }
 vec3 illuminate(sampler2D source,sampler2D depths,vec2 p,vec3 base,float z,vec4 neighbours){
   vec3 n=faceNormal(neighbours,z);
   float meters=stride*depthSpan;
   vec4 at=inverseVP*vec4(p*2.-1.,z*2.-1.,1.);
   vec3 pos=at.xyz/at.w;
   mat3 axes=mat3(normalize(inverseVP[0].xyz),normalize(inverseVP[1].xyz),-normalize(inverseVP[2].xyz));
   vec3 normal=axes*n;
   float shade=visibility(pos+normal*.075);
   // Trace short contact shadows against actual visible geometry for
   // protrusions and objects smaller than the world shadow proxies.
   for(int i=1;i<=9;i+=lightBudget>0?2:1){
     float r=float(i)*(.045+.032*float(i));
     vec2 q=p+sunView.xy*r/(meters*size);
     if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
     float gap=(z-textureLod(depths,q,0.).r)*depthSpan-sunView.z*r;
     if(gap>max(.06,meters*1.5)&&gap<1.6)shade=min(shade,.08+.29*r);
   }
   // Depth-aware, one-bounce diffuse gathering. Reject flat surfaces and
   // distant silhouettes to avoid dark borders around airborne vehicles.
   float ao=0.,bleed=0.;
   vec3 indirect=vec3(0.);
   vec2 dir=vec2(1.,0.);
   for(int i=0;i<16;i++){
     if(lightBudget>0 && i>=8)break;
     // Near samples describe contact. The outer ring gathers wall and
     // sign colour over a wider radius, in metres rather than pixels.
     float sampleIndex=float(i)*(lightBudget>0?2.:1.);
     float r=.055+.014*sampleIndex*sampleIndex;
     vec2 offset=round(dir*max(1.5,r/meters));
     vec2 q=p+offset/size;
     vec3 v=vec3(offset*meters,(z-textureLod(depths,q,0.).r)*depthSpan);
     float d2=dot(v,v);
     float facing=max(0.,dot(n,v)*inversesqrt(max(.0001,d2))-.055);
     float reach=facing*(1.-smoothstep(5.,16.,d2));
     ao+=reach/(1.+d2*.95);
     float weight=reach/(1.+d2*.32);
     vec3 bounce=textureLod(source,q,clamp(r*.65,.35,1.8)).rgb;
     indirect+=bounce*weight;
     bleed+=weight;
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   float ambient=.28+.72*exp(-ao*(lightBudget>0?.75:.47));
   vec3 moon=vec3(1.08,1.08,1.04)*max(dot(normal,worldSun),0.)*shade;
   vec3 sky=mix(vec3(.18,.22,.28),vec3(.36,.43,.50),normal.y*.5+.5);
   vec3 mist;
   vec3 local=lampLight(pos,normal,axes[2],mist);
   vec3 diffuse=base*(sky+moon)*ambient+(base+.029)*local*ambient;
   if(abs(pos.y)<.045 && normal.y>.98 && numBoxes>0){
     vec3 wet=wetReflection(source,depths,p,z,axes,meters);
     diffuse+=wet*(.095+wetness*.68)*ambient;
   }
   // Energy-limited diffuse bounce with a little coloured fill in shadow.
   indirect/=max(2.5,bleed);
   diffuse+=indirect*(.105+base*.36)*(.65+.35*ambient);
   diffuse+=base*local*.18*(1.-ambient);
   float emission=smoothstep(.31,.82,peakOf(base));
   return mix(diffuse,base+local*.016,emission)+mist;
 }
 vec3 bloom(sampler2D source,vec2 p){
   vec3 glow=vec3(0.);
   for(int level=1;level<=4;level+=lightBudget>0?2:1){
     float lod=float(level);
     vec2 s=exp2(lod)*.68/size;
     vec3 halo=(textureLod(source,p+s,lod).rgb+textureLod(source,p-s,lod).rgb+
       textureLod(source,p+vec2(s.x,-s.y),lod).rgb+textureLod(source,p+vec2(-s.x,s.y),lod).rgb)*.25;
     glow+=halo*smoothstep(.096,.42,peakOf(halo))*(lightBudget>0?.24:.155);
   }
   return glow;
 }
`
