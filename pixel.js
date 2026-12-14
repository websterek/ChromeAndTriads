import { lightingUniforms, radiance } from './lighting.js'
import { pixelGrid } from './render-grid.js'
import * as T from 'three'

// Three updates hidden branches by default. World objects become render-ready
// again as soon as culling marks their branch visible.
function renderVisible(renderer,scene,camera) {
  const automatic=scene.matrixWorldAutoUpdate
  if(!automatic)return renderer.render(scene,camera)
  scene.updateWorldMatrix(true,false)
  for(const child of scene.children)if(child.visible)child.updateMatrixWorld(true)
  scene.matrixWorldAutoUpdate=false
  try {
    renderer.render(scene,camera)
  }finally{
    scene.matrixWorldAutoUpdate=automatic
  }
}

// Light the scene once per logical pixel, then copy exact texels to the display.
export function pixelPass(renderer) {
  const buffer = new T.WebGLRenderTarget(1, 1, {
    // Keep dark gradients linear until the final palette pass. WebGL 2
    // supports filtering half floats, but rendering to them is optional.
    type: renderer.extensions?.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const lit = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  const inset = buffer.clone()
  const cover = buffer.clone()
  const pass = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const size = new T.Vector2()
  const anchor = new T.Vector3()
  const entrance = new T.Vector3()
  let width=1,height=1,fine=false,quality=0
  let slow=0,stable=0
  const material = new T.ShaderMaterial({
    uniforms: {
      ...lightingUniforms(),
      frame: { value: buffer.texture },
      depthMap: { value: buffer.depthTexture },
      coverFrame: { value: null },
      coverDepth: { value: null },
      covered: { value: false },
      entranceCutaway: { value: new T.Vector3() },
      entranceWeight: { value: 0 },
      lightBudget: { value: 0 },
      size: { value: size },
      depthSpan: { value: 1 },
      stride: { value: 0 },
      inkDepth: { value: 0 },
      altitude: { value: 0 },
      outdoor: { value: false },
      flightMark: { value: new T.Vector3() },
      off: { value: Array.from({ length: 4 }, () => new T.Vector3()) },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 uniform sampler2D frame,depthMap,coverFrame,coverDepth;
 uniform bool covered,outdoor;
 uniform vec2 size;
 uniform float stride,depthSpan,inkDepth,altitude;
 uniform vec3 flightMark;
 uniform vec3 entranceCutaway;
 uniform float entranceWeight;
 // Ordered thresholds sampled on the logical pixel grid, never on a timer.
 float dither(vec2 p){
   ivec2 cell=ivec2(p*size)&3;
   const float bayer[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
   return (bayer[cell.x+cell.y*4]+.5)/16.-.5;
 }
 ${radiance}
 uniform vec3 off[4];
 vec3 shadePixel(sampler2D source,sampler2D depths,vec2 p,vec3 c,float z){
 vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
 // Sample the four touching cells only. Ink stays one pixel wide at all zooms.
 vec4 neighbours=vec4(texture2D(depths,p-dx).r,texture2D(depths,p+dx).r,texture2D(depths,p-dy).r,texture2D(depths,p+dy).r);
 // Compare opposite samples so a sloping road or cheek stays evenly lit.
 vec2 jump=2.*z-neighbours.xz-neighbours.yw;
 float edge=max(jump.x,jump.y);
 float threshold=max(inkDepth,2.4*stride);
 if(enhanced){
   if(stride>0. && z<1.)c=illuminate(source,depths,p,c,z,neighbours);
   c+=.55*bloom(source,p);
   // Compress only the highlight shoulder. Preserve saturated neon hues.
   float peak=peakOf(c);
   if(peak>.78)c*= (.78+.22*(1.-exp(-4.54*(peak-.78))))/peak;
 }else{
   float shadow=0.;
   if(stride>0.)for(int i=1;i<=8;i++){
     float r=float(i)*(.65+.4*float(i));
     vec2 offset=round(vec2(-.86,.5)*r)/size;
     float delta=z-textureLod(depths,p+offset,0.).r-r*stride*.97;
     shadow=max(shadow,step(.0008,delta)*(i<5?1.:.65));
   }
   c*=mix(mix(vec3(1.14,1.08,1.12),vec3(.43,.5,.75),shadow),vec3(1.),step(.46,peakOf(c)));
 }
 for(int i=0;i<4;i++){
   if(off[i].z>0.){
     float radius=length((p-off[i].xy)*size)/off[i].z;
     float shut=1.-smoothstep(.88,1.04,radius);
     vec3 emergency=c*vec3(.055,.085,.12)+vec3(.009,.001,.012);
     c=mix(c,emergency,shut);
   }
 }
 // Grade before quantization so shadow bands stay coherent at pixel scale.
 vec3 rgb=pow(max(c,vec3(0.)),vec3(.454545));
 float luma=dot(rgb,vec3(.24,.66,.10));
 float hi=max(max(rgb.r,rgb.g),rgb.b);
 float lit=smoothstep(.52,.96,hi);
 vec3 slate=mix(vec3(.69,.85,.96),vec3(.98,.99,.96),smoothstep(.15,.83,luma));
 vec3 base=slate*luma;
 vec3 tint=rgb-base;
 // Keep gold guidance and red alerts bright. Fold violet spill into steel.
 float violet=smoothstep(.035,.36,min(rgb.r,rgb.b)-rgb.g);
 float gold=smoothstep(.18,.62,rgb.g-rgb.b)*smoothstep(.55,.93,rgb.r);
 float red=smoothstep(.22,.7,rgb.r-max(rgb.g,rgb.b));
 float accent=max(gold,red);
 tint=mix(tint,vec3(.24,-.08,-.13)*hi,violet*.82);
 rgb=base+tint*mix(.40,.81,lit);
 rgb*=mix(.84,1.,smoothstep(.42,.93,luma));
 rgb=mix(rgb,vec3(hi, rgb.g, rgb.b),accent*.75);
 rgb=mix(rgb,vec3(hi,hi*.79,hi*.28),gold*.85);
 float value=max(.001,max(max(rgb.r,rgb.g),rgb.b));
 float bands=enhanced?56.:36.;
 float band=floor(value*bands+.5+dither(p)*.82)/bands;
 rgb*=band/value;
 rgb=max(rgb,vec3(.026,.043,.062));
 if(edge>threshold)rgb=vec3(.019,.032,.046);
 // Use world height so the orthographic camera keeps a stable haze band.
 if(outdoor && stride>0. && z<1.){
   vec3 world=(inverseVP*vec4(p*2.-1.,z*2.-1.,1.)).xyz;
   float relativeHeight=world.y-altitude;
   float above=.47*(1.-exp(-max(0.,relativeHeight-2.45)*.16));
   float below=.61*(1.-exp(-max(0.,-relativeHeight-1.25)*.065));
   float brightness=dot(rgb,vec3(.24,.66,.10));
   vec3 upperAir=vec3(.29,.48,.53)+brightness*.17;
   vec3 lowerAir=vec3(.30,.32,.43)+brightness*.17;
   rgb=mix(rgb,upperAir,above);
   rgb=mix(rgb,lowerAir,below);
   // A broken cyan circle locates the ground point below the flying car.
   // Draw on the actual receiver so it cannot float over foreground walls.
   if(flightMark.z>0. && abs(world.y)<.06){
     vec2 d=abs(world.xz-flightMark.xy);
     float width=max(.045,stride*depthSpan*.82);
     float arc=(1.-smoothstep(.0,width*1.6,abs(length(d)-2.35)))*
       (1.-smoothstep(.54,.65,min(d.x,d.y)));
     rgb=mix(rgb,vec3(.39,.91,.92),arc*flightMark.z*.85);
   }
 }
 return rgb;
 }
 void main(){
 vec2 pixel=floor(gl_FragCoord.xy);
 vec2 p=(pixel+.5)/size;
 float z=texelFetch(depthMap,ivec2(pixel),0).r;
 vec3 rgb=shadePixel(frame,depthMap,p,texelFetch(frame,ivec2(pixel),0).rgb,z);
 if(covered){
   float front=texelFetch(coverDepth,ivec2(pixel),0).r;
   if(front<z){
     vec4 wall=texelFetch(coverFrame,ivec2(pixel),0);
     float alpha=wall.a;
     if(entranceCutaway.z>0.){
       float radius=length((p-entranceCutaway.xy)*size);
       float cut=entranceWeight*(1.-smoothstep(.42*entranceCutaway.z,entranceCutaway.z,radius));
       if(cut>(dither(p)+.5))alpha*=.24;
     }
     rgb=mix(rgb,shadePixel(coverFrame,coverDepth,p,wall.rgb,front),alpha);
   }
 }
 gl_FragColor=vec4(clamp(floor(rgb*95.+.5+dither(p)*.55)/95.,0.,1.),1.);
 }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  pass.add(quad)
  const copy = new T.ShaderMaterial({
    uniforms: {
      frame: { value: lit.texture },
      pixelScale: { value: 1 },
      origin: { value: new T.Vector2() },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: material.vertexShader,
    fragmentShader: `
    uniform sampler2D frame;
    uniform vec2 origin;
    uniform float pixelScale;
    void main(){
      ivec2 pixel=ivec2(floor((gl_FragCoord.xy-origin)/pixelScale));
      gl_FragColor=texelFetch(frame,pixel,0);
    }`,
  })
  const litInset = lit.clone()
  function resizeTargets(){
    const grid=pixelGrid(width,height,fine,Math.max(0,quality-1))
    copy.uniforms.pixelScale.value=grid.scale
    buffer.setSize(grid.width,grid.height)
    lit.setSize(grid.width,grid.height)
  }

  return {
    resize(w,h,detail=false) {
      width=w
      height=h
      fine=detail
      resizeTargets()
    },
    frameTime(dt, active) {
      if(!active || dt>.45){
        slow=stable=0
        return
      }
      const slowFrame=quality===0 ? .025 : quality===1 ? .031 : .043
      slow=dt>slowFrame?slow+Math.min(dt,.055):Math.max(0,slow-dt*1.6)
      stable=dt<.02?stable+dt:0
      const delay=quality===0 ? .22 : quality===1 ? .36 : .72
      if(quality<3 && slow>delay)quality++
      else if(quality>0 && stable>2.5)quality--
      else return
      slow=stable=0
      material.uniforms.lightBudget.value=quality
      resizeTargets()
    },
    lighting(enabled, city, focus, wetness, time, altitude=0) {
      const u = material.uniforms
      u.enhanced.value = enabled
      u.outdoor.value = !!city
      u.altitude.value = city ? Math.max(0,altitude) : 0
      if(city && focus?.type && focus.altitude>0)
        u.flightMark.value.set(focus.x,focus.z,T.MathUtils.smoothstep(focus.altitude,1,3))
      else u.flightMark.value.z=0
      u.numLights.value = u.numBoxes.value = u.wetness.value = 0
      if (enabled && city) city(u, focus, wetness, time)
    },
    draw(scene, view, faults, rect, foreground, doorway) {
      const uniforms = material.uniforms
      const target = rect ? inset : buffer
      if (rect) {
        const scale = copy.uniforms.pixelScale.value
        inset.setSize(Math.ceil(rect[2] / scale), Math.ceil(rect[3] / scale))
      }
      size.set(target.width, target.height)
      copy.uniforms.origin.value.set(rect ? rect[0] : 0, rect ? rect[1] : 0)
      uniforms.frame.value = target.texture
      uniforms.depthMap.value = target.depthTexture
      const masks = uniforms.off.value
      for (const mask of masks) mask.z = 0
      if (faults) {
        let n = 0
        for (const s of faults) {
          const mask = masks[n]
          mask.set(s.x, 0, s.z).project(view)
          if (
            Math.abs(mask.x) > 1 + 70 / (view.right - view.left) ||
            Math.abs(mask.y) > 1 + 70 / (view.top - view.bottom)
          ) {
            mask.z = 0
            continue
          }
          mask.set((1 + mask.x) * 0.5, (1 + mask.y) * 0.5, (32 * size.y) / (view.top - view.bottom))
          if (++n === masks.length) break
        }
      }
      uniforms.inkDepth.value = view.isOrthographicCamera ? 0.26 / (view.far - view.near) : 0.005
      uniforms.depthSpan.value = view.far - view.near
      uniforms.stride.value =
        view.isOrthographicCamera && !rect ? (view.top - view.bottom) / size.y / (view.far - view.near) : 0
      renderer.setRenderTarget(target)
      // Quantize only the rendered camera translation. Simulation, aim and
      // pointer picking keep their continuous coordinates between frames.
      const snap = view.isOrthographicCamera && !rect
      const projection = view.projectionMatrix.elements
      const x = projection[12],
        y = projection[13]
      if (snap) {
        view.updateMatrixWorld()
        anchor.set(0, 0, 0).project(view)
        projection[12] += (2 * Math.round((anchor.x * size.x) / 2)) / size.x - anchor.x
        projection[13] += (2 * Math.round((anchor.y * size.y) / 2)) / size.y - anchor.y
      }
      const cutaway=uniforms.entranceCutaway.value
      cutaway.z=0
      if(doorway && snap){
        entrance.set(doorway.x,doorway.y,doorway.z).project(view)
        cutaway.set((entrance.x+1)*.5,(entrance.y+1)*.5,2.7*size.y/(view.top-view.bottom))
        uniforms.entranceWeight.value=doorway.weight
      }
      renderVisible(renderer,scene,view)
      uniforms.covered.value = !!foreground?.children.length
      uniforms.coverFrame.value = uniforms.covered.value ? cover.texture : target.texture
      uniforms.coverDepth.value = uniforms.covered.value ? cover.depthTexture : target.depthTexture
      if (uniforms.covered.value) {
        cover.setSize(target.width, target.height)
        renderer.setRenderTarget(cover)
        renderVisible(renderer,foreground,view)
      }
      uniforms.inverseVP.value.copy(view.projectionMatrix).invert().premultiply(view.matrixWorld)
      uniforms.sunView.value.copy(uniforms.worldSun.value).transformDirection(view.matrixWorldInverse)
      const output = rect ? litInset : lit
      if (rect) output.setSize(target.width, target.height)
      copy.uniforms.frame.value = output.texture
      renderer.setRenderTarget(output)
      quad.material = material
      renderer.render(pass, camera)
      quad.material = copy
      projection[12] = x
      projection[13] = y
      renderer.setRenderTarget(null)
      if (rect) {
        renderer.setViewport(...rect)
        renderer.setScissor(...rect)
        renderer.setScissorTest(true)
      }
      renderer.render(pass, camera)
      if (rect) {
        renderer.setScissorTest(false)
        renderer.setViewport(0, 0, innerWidth, innerHeight)
      }
    },
  }
}
