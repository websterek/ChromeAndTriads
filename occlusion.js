import * as T from 'three'

// Project the line from the subject to roof height onto the local footprint.
// The separating axes are the two wall normals and the normal to that line.
// A signed gap gives us a soft margin even at corners and parallel walls.
function visibility(b, p, y, ray, margin, outer) {
  const rise = b.roof - y
  if (rise <= 0) return 1
  const c = Math.cos(b.turn),
    s = Math.sin(b.turn)
  const dx = ((ray.x * c - ray.z * s) * rise) / ray.y
  const dz = ((ray.x * s + ray.z * c) * rise) / ray.y
  const x = (b.x - p.x) * c - (b.z - p.z) * s
  const z = (b.x - p.x) * s + (b.z - p.z) * c
  const u = x - dx * 0.5
  const v = z - dz * 0.5
  const gap = Math.max(
    Math.abs(u) - b.width - Math.abs(dx) * 0.5,
    Math.abs(v) - b.depth - Math.abs(dz) * 0.5,
    (Math.abs(u * dz - v * dx) - b.width * Math.abs(dz) - b.depth * Math.abs(dx)) /
      Math.max(0.001, Math.hypot(dx, dz)),
  )
  // Keep the entrance solid on the camera side. Blend both the distance
  // past the corner and the ray direction so grazing views cannot toggle it.
  const smooth = T.MathUtils.smoothstep
  return Math.max(
    smooth(gap, margin, outer),
    smooth(Math.abs(x) - b.width, 0, 0.6) * smooth(-Math.sign(x) * dx, 0, 1),
    smooth(Math.abs(z) - b.depth, 0, 0.6) * smooth(-Math.sign(z) * dz, 0, 1),
    1 - smooth(rise, 0, 1),
  )
}

// Isolate the nearest surface of an obstructing building. Its alpha is a
// compositing weight, so internal floors and back walls never stack opacity.
export function buildingView(scene) {
  const foreground = new T.Scene()
  foreground.fog = scene.fog
  const buildings = []
  const originals = new WeakMap()
  const bounds = new T.Frustum(),
    vp = new T.Matrix4()

  function register(g, width, depth, roof, wall) {
    const { x, z } = g.position
    const radius = Math.hypot(width, depth) + 6
    const box = new T.Box3(
      new T.Vector3(x - radius, -2, z - radius),
      new T.Vector3(x + radius, roof + 8, z + radius),
    )
    buildings.push({ g, x, z, width, depth, roof, turn: g.rotation.y, wall, box, materials: new Map() })
  }
  function apply(b, opacity) {
    const fade = opacity < 1
    if (fade || b.g.parent === foreground) {
      // Broken storefronts can acquire geometry during the fade. Animated
      // fixtures can also replace a material while they are in this layer.
      b.g.traverse((o) => {
        if (!o.material || Array.isArray(o.material)) return
        const held = originals.get(o)
        if (!fade) {
          if (held && o.material === held.copy) o.material = held.source
          originals.delete(o)
          return
        }
        if (held?.copy === o.material || (o.material.transparent && !o.isSprite)) return
        const src = o.material
        let mat = b.materials.get(src)
        if (!mat) {
          mat = src.clone()
          if (o.isSprite) {
            // Neon glow adds light, but must preserve the wall's opacity.
            mat.blending = T.CustomBlending
            mat.blendSrc = T.SrcAlphaFactor
            mat.blendDst = T.OneFactor
            mat.blendSrcAlpha = T.ZeroFactor
            mat.blendDstAlpha = T.OneFactor
          } else mat.blending = T.NoBlending
          b.materials.set(src, mat)
        }
        originals.set(o, {source:src,copy:mat})
        o.material = mat
      })
      for (const [source, mat] of b.materials) mat.opacity = source.opacity * opacity
      const layer = fade ? foreground : scene
      if (b.g.parent !== layer) layer.add(b.g)
    }
    b.opacity = opacity
  }
  function nextOpacity(b,target,dt){
    const opacity = b.opacity === undefined ? target :
      T.MathUtils.damp(b.opacity, target, target < b.opacity ? 17 : 8, dt)
    return Math.abs(opacity - target) < .004 ? target : opacity
  }
  function update(camera, ray, p, y, dt, door) {
    bounds.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const margin = p?.type ? 2.5 : 0.9
    const outer = margin + 1.6 + Math.abs(p?.speed || 0) * 0.09
    const support=p?.wall||p?.perch
    const building=support?.root||support
    for (const b of buildings) {
      b.g.visible = bounds.intersectsBox(b.box)
      if (!b.g.visible) {
        if (b.g.parent === foreground) apply(b, 1)
        b.opacity = undefined
        continue
      }
      const target =
        !p || b.wall && (building === b.wall || (p.upper?.block === b.wall && y >= p.upper.h))
          ? 1
          : T.MathUtils.lerp(0.22, 1, visibility(b, p, y, ray, margin, outer))
      // Route the obstructing surface through the foreground pass. It stays
      // almost opaque outside the doorway's small screen-space cutaway.
      const doorway=door && visibility(b,door,door.y,ray,0,.4)<.8
      apply(b,nextOpacity(b,doorway?Math.min(.975,target):target,dt))
    }
  }

  const dynamic = new WeakMap()
  const fading = new Set(), touched = new Set()
  const viewDirection = new T.Vector3(), right = new T.Vector3()
  const samples = Array.from({length:6},()=>new T.Ray())
  const localRay = new T.Ray(), inverse = new T.Matrix4(), hit = new T.Vector3()
  function updateCover(camera, p, y, dt, groups) {
    touched.clear()
    if(p){
      camera.getWorldDirection(viewDirection)
      right.setFromMatrixColumn(camera.matrixWorld, 0)
      const width=p.type?1:.32
      const sampleY=p.type?1.12:.9
      const points=[[0,sampleY],[-width,sampleY*.66],[width,sampleY*.66],[0,sampleY*1.72],
        [-width-.65,sampleY],[width+.65,sampleY]]
      for(const [i,[side,height]] of points.entries()){
        samples[i].origin.set(p.x,y+height,p.z).addScaledVector(right,side)
        samples[i].direction.copy(viewDirection).negate()
      }
      for(const group of groups)for(const o of group){
        const g=o.g||o.mesh
        if(!g?.visible || g.parent!==scene || g===p.g || o===p.upper?.carrier ||
           g===p.upper?.chunk || g===p.upper?.block?.g || (o.chunk && o.route===p.deck))continue
        let weight=o.coverWeight?.(p,y,viewDirection) ?? 0
        if(!o.coverWeight){
          // Reject distant objects before walking their render hierarchy.
          const radius=o.coverRadius ?? (o.lots ? 25 : 8)
          const dx=g.position.x-p.x, dz=g.position.z-p.z
          const reach=radius+Math.max(0,g.position.y-y)*1.5
          if(Math.abs(dx*right.x+dz*right.z)>radius || dx*dx+dz*dz>reach*reach)continue
          g.updateWorldMatrix(true,true)
          g.traverseVisible(mesh=>{
            if(weight===1 || !mesh.isMesh || mesh.material?.transparent || Array.isArray(mesh.material))return
            const geometry=mesh.geometry
            if(!geometry.boundingBox)geometry.computeBoundingBox()
            inverse.copy(mesh.matrixWorld).invert()
            for(const [i,ray] of samples.entries()){
              localRay.copy(ray).applyMatrix4(inverse)
              if(!localRay.intersectBox(geometry.boundingBox,hit) ||
                 hit.applyMatrix4(mesh.matrixWorld).distanceToSquared(ray.origin)<=.025)continue
              weight=Math.max(weight,i===0?1:i<4?.72:.25)
              if(weight===1)break
            }
          })
        }
        if(weight<=0)continue
        let entry=dynamic.get(g)
        if(!entry){
          entry={g,opacity:1,materials:new Map()}
          dynamic.set(g,entry)
        }
        touched.add(entry)
        fading.add(entry)
        entry.opacity=nextOpacity(entry,T.MathUtils.lerp(1,.22,weight),dt)
      }
    }
    for(const entry of fading){
      if(touched.has(entry))continue
      entry.opacity=!p || !entry.g.visible || entry.g.parent!==scene ? 1 : nextOpacity(entry,1,dt)
      if(entry.opacity===1)fading.delete(entry)
    }
  }
  function renderCover(draw){
    const layers=[]
    try {
      for(const entry of fading){
        if(!entry.g.visible || entry.g.parent!==scene || entry.opacity===1)continue
        layers.push(entry)
        apply(entry,entry.opacity)
      }
      return draw()
    } finally {
      // Moving props stay in the world scene between frames so collisions,
      // streaming and removal can continue using their original scene graph.
      for(const entry of layers){
        const opacity=entry.opacity
        apply(entry,1)
        entry.opacity=opacity
      }
    }
  }
  return { register, update, updateCover, renderCover, foreground }
}
