import { Matrix4, Quaternion } from 'three'

export const animationFrame = (time) => Math.floor(time * 12 + 1e-8)
export const animationTime = (time) => animationFrame(time) / 12

// Hold articulated poses while the object's position, facing and camera
// advance each frame. Render with a temporary local matrix so hit detection
// and interaction continue to see the live pose.
export function steppedAnimation() {
  const samples = new WeakMap()
  const overridden = []
  const updatedRoots = new Set()

  function sampleJoint(object, frame, depth) {
    if (!object.visible) return
    if (object.matrixAutoUpdate) {
      let pose = samples.get(object)
      if (!pose) {
        pose = {frame:-Infinity, held:new Quaternion(), live:new Matrix4()}
        samples.set(object,pose)
      }
      if (frame !== pose.frame) {
        pose.frame = frame
        pose.held.copy(object.quaternion)
      } else if (1 - Math.abs(pose.held.dot(object.quaternion)) > 1e-9) {
        object.updateMatrix()
        pose.live.copy(object.matrix)
        object.matrix.compose(object.position,pose.held,object.scale)
        object.matrixAutoUpdate = false
        object.matrixWorldNeedsUpdate = true
        overridden.push({object,pose})
      }
    }
    if (depth > 0) {
      for (const child of object.children) sampleJoint(child,frame,depth-1)
    }
  }

  return function renderAt(time, actors, vehicles, cargo, render, player) {
    const frame = animationFrame(time)
    try {
      for (const group of [actors,vehicles,cargo]) {
        for (const entity of group) {
          const root = entity.g
          if (!root?.visible || updatedRoots.has(root)) continue
          // Projectiles, trains and distant traffic are rigid bodies with
          // no limb poses. Keep their movement and orientation continuous.
          if(group===cargo && !entity.tumble)continue
          const count=overridden.length
          const gentleStride=entity===player && group===actors && entity.blend<.58
          const poseFrame=gentleStride ? Math.floor(time*18+1e-8)+1e7 : frame
          for (const child of root.children) sampleJoint(child,poseFrame,group===cargo?0:1)
          if(overridden.length!==count)updatedRoots.add(root)
        }
      }
      return render()
    } finally {
      for (const {object,pose} of overridden) {
        object.matrix.copy(pose.live)
        object.matrixAutoUpdate = true
        object.matrixWorldNeedsUpdate = true
      }
      for (const root of updatedRoots) root.updateWorldMatrix(true,true)
      updatedRoots.clear()
      overridden.length=0
    }
  }
}

// The walking rig, hit tests and socket indices use the original pose.
// Swivel the upper shell around the root's vertical axis for rendering only.
const upperJoints = [0, 2, 4, 5]
const turn = new Matrix4()
const original = upperJoints.map(() => ({ matrix: new Matrix4(), auto: true }))

export function renderUpperBody(root, heading, render) {
  turn.makeRotationY(heading - root.rotation.y)
  for (const [i, index] of upperJoints.entries()) {
    const joint = root.children[index], saved = original[i]
    saved.auto = joint.matrixAutoUpdate
    if (saved.auto) joint.updateMatrix()
    saved.matrix.copy(joint.matrix)
    joint.matrix.premultiply(turn)
    joint.matrixAutoUpdate = false
    joint.matrixWorldNeedsUpdate = true
  }
  try {
    return render()
  } finally {
    for (const [i, index] of upperJoints.entries()) {
      const joint = root.children[index], saved = original[i]
      joint.matrix.copy(saved.matrix)
      joint.matrixAutoUpdate = saved.auto
      joint.matrixWorldNeedsUpdate = true
    }
    root.updateWorldMatrix(true, true)
  }
}
