import { Frustum, Matrix4, Sphere } from 'three'

export function sceneView() {
  const frustum = new Frustum()
  const projection = new Matrix4()
  const bounds = new Sphere()
  let ready = false

  return {
    update(camera) {
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(projection)
      ready = true
    },
    contains(x, y, z, radius) {
      if (!ready) return false
      bounds.center.set(x, y, z)
      bounds.radius = radius
      return frustum.intersectsSphere(bounds)
    },
  }
}

export const gameplayView = sceneView()
