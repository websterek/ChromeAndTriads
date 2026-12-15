import * as T from 'three'

// A miniature skyline separate from the playable city, animated while the title is up.
export function titleScene(hero) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-12, 12, 6, -6, 0.1, 80)
  scene.background = new T.Color('#15242c')
  let seed = 213
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function batch(make) {
    const cells = []
    make((x, y, z, w, h, d, c) => cells.push({ x, y, z, w, h, d, c }))
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), cells.length)
    const matrix = new T.Matrix4()
    cells.forEach(({ x, y, z, w, h, d, c }, i) => {
      mesh.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z))
      mesh.setColorAt(i, new T.Color(c))
    })
    scene.add(mesh)
    return mesh
  }
  const dark = '#101a20',
    cyan = '#83cabd',
    coral = '#c2746d',
    yellow = '#e2b975'
  batch((box) => {
    for (let i = 0; i < 120; i++) {
      const c = new T.Color('#182737').lerp(new T.Color('#6a5260'), Math.pow(i / 120, 3))
      box(0, 7 - i * 0.106, -27, 70, 0.106, 0.1, c)
    }
    for (let i = 0; i < 190; i++)
      box(random() * 48 - 24, random() * 7, -26, 0.026, 0.026, 0.04, random() > 0.5 ? '#b5bdff' : '#905dac')
  })
  const sun = batch((box) => {
    for (let j = 0; j < 90; j++) {
      const y = (j - 45) * 0.097
      const c = new T.Color('#a96968').lerp(new T.Color('#f0d998'), j / 90)
      box(0, y, -22, 2 * Math.sqrt(19.2 - y * y), j < 40 ? 0.049 : 0.097, 0.1, c)
    }
    for (let i = 0; i < 43; i++)
      box(
        random() * 18 - 9,
        random() * 7 - 4,
        -21,
        0.55 + random() * 3,
        0.02 + random() * 0.075,
        0.1,
        random() > 0.5 ? '#78616e' : '#4f485b',
      )
  })
  const city = batch((box) => {
    for (let row = 0; row < 3; row++) {
      let x = -27
      while (x < 27) {
        const w = 0.48 + random() * 1.8,
          z = -17 + 5 * row + random()
        const top = -2.6 + random() * 4.6 - 0.81 * row + (random() < 0.1 ? 2.45 : 0)
        const base = ['#4b4b55', '#303c49', '#1d2831'][row],
          edge = ['#747679', '#4b5c65', '#334652'][row]
        const neon = [cyan, coral, '#b0a7bd', yellow][Math.floor(random() * 4)]
        box(x, top / 2 - 5, z, w, 10 + top, 0.95, base)
        box(x - w * 0.4, top / 2 - 5, z + 0.49, w * 0.18, 10 + top, 0.05, edge)
        box(x, top + 0.17, z, w * 0.69, 0.42, 0.52, base)
        if (random() < 0.66) {
          box(x, top + 0.61, z, 0.047, 0.79, 0.07, base)
          box(x, top + 1.02, z, 0.061, 0.06, 0.09, coral)
        }
        if (random() < 0.54) box(x + w * 0.39, top - 1.42, z + 0.56, 0.047, 2.77, 0.04, neon)
        for (let y = top - 0.23; y > -6; y -= 0.24) {
          if (random() < 0.18) box(x, y, z + 0.59, w * 0.93, 0.04, 0.05, edge)
          else
            for (let j = 0; j < 4; j++)
              if (random() < 0.55)
                box(
                  x + (j - 1.5) * w * 0.19,
                  y,
                  z + 0.57,
                  w * 0.115,
                  0.065,
                  0.044,
                  random() > 0.83 ? neon : edge,
                )
        }
        x += w * 0.86
      }
    }
    for (let i = 0; i < 40; i++) {
      const x = i - 20
      box(x, -3.22, 0.5, 0.093, 1.3, 0.09, dark)
      box(x, -3.85, 0.5, 1.02, 0.37, 0.11, '#211943')
      box(x, -2.62, 0.5, 1.01, 0.094, 0.1, coral)
      box(x, -3.81, 0.61, 1.01, 0.06, 0.1, cyan)
    }
  })
  const tram = batch((box) => {
    for (let i = 0; i < 4; i++) {
      let x = i * 2.7
      box(x, -3.17, 0.23, 2.64, 0.81, 0.62, '#191234')
      box(x, -3.43, 0.57, 2.62, 0.055, 0.05, '#ff4979')
      for (let j = 0; j < 6; j++)
        box(x + (j - 2.5) * 0.39, -3.08, 0.56, 0.27, 0.25, 0.06, j % 3 ? cyan : '#1787aa')
    }
  })
  const platform = batch((box) => {
    for (let x = -25; x < 26; x++) {
      box(x, -5.75, 5, 0.995, 1.31, 7, '#121329')
      box(x, -5.06, 5, 0.956, 0.068, 7, x % 2 ? '#253355' : '#213052')
      box(x, -5.008, 6, 0.86, 0.036, 0.088, cyan)
      box(x, -5.008, 7, 0.99, 0.036, 0.074, '#63556c')
    }
  })
  const actor = hero.g.clone()
  actor.scale.setScalar(4)
  actor.rotation.y = 2.57
  actor.position.set(0, -5, 5)
  actor.children[6].visible = false // The street shadow plane would hover above the diorama floor.
  actor.children[1].rotation.z = -0.1
  actor.children[3].rotation.z = 0.1
  actor.children[2].rotation.z = -0.17
  actor.children[4].rotation.z = 0.17
  actor.children[4].children[1].rotation.x = 0.64
  scene.add(actor)
  const specks = new T.BufferGeometry(),
    pts = []
  for (let i = 0; i < 200; i++) pts.push(random() * 44 - 22, random() * 24 - 12, -25)
  specks.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const stars = new T.Points(
    specks,
    new T.PointsMaterial({ color: '#d8b8b2', size: 1.75, opacity: 0.65, transparent: true, depthWrite: false }),
  )
  scene.add(stars)
  return function render(t, pixels) {
    const w = (6 * innerWidth) / innerHeight
    camera.left = -w
    camera.right = w
    camera.updateProjectionMatrix()
    camera.position.set(0, 2, 25)
    camera.lookAt(0, 0, 0)
    const x = w * 0.48
    sun.position.set(x - 0.46, -1.23, 0)
    city.position.x = 0.25 * Math.sin(t * 0.17)
    tram.position.x = ((t * 2.5) % 46) - 27
    stars.position.set(Math.sin(t * 0.44), (t % 10) - 5, 0)
    actor.position.x = x
    actor.children[5].rotation.y = 0.17 * Math.sin(t * 0.8)
    actor.children[5].rotation.x = -0.06 + 0.05 * Math.sin(t * 1.6)
    actor.children[0].position.y = 0.016 * Math.cos(t * 2.5)
    actor.children[2].rotation.x = 0.08 * Math.sin(t * 1.3)
    platform.position.z = 0.2
    pixels.draw(scene, camera)
  }
}
