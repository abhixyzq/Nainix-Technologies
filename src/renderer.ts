import * as T from 'three'
import { architecture, grains, sculpture3 } from './geometry.ts'
import { backdrop, waterFragment, waterVertex } from './shaders.ts'
import { clamp, ease, pose } from './scene.ts'
import type { Shot } from './scene.ts'
import type { parts } from './scope.ts'
export function create(canvas: HTMLCanvasElement, scope: ReturnType<typeof parts>) {
  if (!canvas.getContext('webgl2', { alpha: false, antialias: true })) throw Error('WebGL 2 unavailable')
  const gpu = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'low-power',
  })
  gpu.autoClear = false
  const scene = new T.Scene(),
    proxy = new T.Scene(),
    sky = new T.Scene()
  const camera = new T.PerspectiveCamera(47, 1, 0.075, 130),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  flat.position.z = 1
  const ambient = new T.HemisphereLight(0xeafcff, 0x0c5861, 1.7),
    key = new T.DirectionalLight(0xffffff, 3)
  key.position.set(3, 6, 4)
  scene.add(ambient, key)
  scene.fog = new T.FogExp2(0x072933, 0.048)
  const { body, shared } = sculpture3(),
    mirror = body.clone()
  const A = architecture(),
    group = new T.Group(),
    structure = new T.Group(),
    universe = new T.Group()
  const { dust, target, points } = grains(body, 2800)
  const targetBuffer = new T.WebGLRenderTarget(480, 300, { depthBuffer: true })
  const time = { value: 0 },
    dive = { value: 0 },
    end = { value: 0 },
    lens = { value: 0 },
    zoom = { value: 1 },
    anchor = { value: new T.Vector2(0.68, 0.5) }
  const background = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { time, dive, end, lens, zoom, anchor },
      vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: backdrop,
      depthWrite: false,
      depthTest: false,
    }),
  )
  sky.add(background)
  const uniforms = {
    time,
    screen: { value: new T.Vector2() },
    power: { value: 1 },
    reflection: { value: targetBuffer.texture },
    wash: { value: 0 },
  }
  const water = new T.Mesh(
    new T.PlaneGeometry(170, 170, 108, 100),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: waterVertex,
      fragmentShader: waterFragment,
      transparent: true,
      side: T.DoubleSide,
    }),
  )
  water.rotation.x = -Math.PI / 2
  const ball = new T.SphereGeometry(1, 24, 16)
  const white = new T.MeshStandardMaterial({
    color: 0xcaeef2,
    metalness: 0.7,
    roughness: 0.2,
    emissive: 0x123739,
  })
  const drop = new T.Mesh(ball, white),
    thread = new T.Mesh(A.box, A.lit)
  const drops = Array.from({ length: 5 }, () => new T.Mesh(ball, white))
  const count = Math.min(8, scope.units)
  for (let i = 0; i <= count; i++)
    A.part(structure, 0, i * 0.31 - count * 0.155, 0, 2.65, 0.1, 2.65, i % 2 ? A.pearl : A.alloy)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4
    if (scope.access)
      A.part(
        structure,
        Math.sin(a) * 1.84,
        0,
        Math.cos(a) * 1.84,
        0.06,
        count * 0.31 + 0.85,
        0.06,
        A.lit,
      )
    if (scope.data)
      for (let j = 0; j < 6; j++)
        A.part(
          structure,
          j * 0.44 - 1.1,
          -count * 0.155 - 0.45,
          Math.cos(i * Math.PI) * 1.15,
          0.03,
          0.83,
          0.03,
          A.lit,
        ).rotation.z = i % 2 ? 0.55 : -0.55
  }
  if (scope.support) A.part(structure, 0, 0, 0, 2.2, 2.2, 2.2, A.lit, A.ring).rotation.x = 1.33
  const arc = new T.TorusGeometry(1.38, 0.028, 8, 128, Math.PI * 1.64)
  for (let i = 0; i < 13; i++) {
    const band = A.part(
      universe,
      0,
      0,
      0,
      1 + i * 0.042,
      1 + i * 0.042,
      1,
      i % 4 === 0 ? A.pearl : A.lit,
      arc,
    )
    band.rotation.set(i * 0.075 - 0.32, 0, i * 0.34)
  }
  const bridge = A.part(group, 0, 0, 0, 1, 1, 1, A.lit)
  scene.add(
    group,
    body,
    dust,
    water,
    drop,
    thread,
    ...drops,
    A.city,
    A.heart,
    ...A.worlds,
    structure,
    universe,
  )
  proxy.add(mirror, new T.AmbientLight(0xabcaca, 1.2))
  let mobile = false,
    quality = 1,
    width = 1,
    height = 1,
    frameTime = 0,
    samples = 0,
    cooldown = 0
  const aim = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    ray = new T.Raycaster(),
    cursor = new T.Vector2(),
    plane = new T.Plane(),
    hit = new T.Vector3(),
    normal = new T.Vector3()
  function resize() {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    mobile = width <= 800 && height > width
    const ratio =
      Math.min(devicePixelRatio, mobile ? 1 : 1.35, Math.sqrt(2000000 / (width * height))) * quality
    gpu.setPixelRatio(ratio)
    gpu.setSize(width, height, false)
    gpu.getDrawingBufferSize(uniforms.screen.value)
    targetBuffer.setSize(
      Math.ceil(width * ratio * (mobile ? 0.36 : 0.55)),
      Math.ceil(height * ratio * 0.5),
    )
    zoom.value = width / height
    anchor.value.set(mobile ? 0.5 : 0.705, mobile ? 0.745 : 0.5)
    camera.aspect = width / height
    camera.setViewOffset(
      width,
      height,
      width * (0.5 - anchor.value.x),
      height * (anchor.value.y - 0.5),
      width,
      height,
    )
    camera.updateProjectionMatrix()
  }
  resize()
  const ground = new T.Matrix4().makeScale(1, -1, 1)
  mirror.matrixAutoUpdate = false
  function draw(s: Shot, dt: number) {
    if (dt > 0 && !s.paused && !s.reduced) {
      frameTime += dt
      samples++
      cooldown -= dt
      if (samples >= 36) {
        const average = frameTime / samples
        if (cooldown <= 0) {
          const q = clamp(quality + (average > 0.039 ? -0.15 : average < 0.02 ? 0.1 : 0), 0.55, 1)
          if (q !== quality) {
            quality = q
            resize()
            cooldown = 3
          }
        }
        frameTime = samples = 0
      }
    }
    const god = s.god,
      t = god ? s.play : s.reduced ? 4 : s.time,
      p = god ? 1 : s.progress
    time.value = shared.time.value = t
    const waterline = ease((p - 1.14) / 0.73),
      under = ease((p - 1.54) / 0.38),
      out = ease((p - 5.52) / 0.45)
    const ocean = p < 1.93,
      city = p >= 1.46 && p < 2.67,
      heart = p >= 2.36 && p < 3.67,
      world = p >= 3.33 && p < 4.62,
      build = p >= 4.37 && p < 5.74
    const intro = p < 0.52 && !s.reduced && !god,
      make = intro ? ease((t - 0.38) / 2.4) : 1
    const reveal = intro ? ease((t - 1.55) / 1.48) : 1
    const orbit = god ? (s.params[6] * Math.PI) / 180 : heart ? s.orbit : 0
    const wake = god ? ((t % 5) + 5) % 5 : s.time - s.wake
    const signal = s.time - s.signal
    const centre = ocean ? 0.55 - waterline * 1.66 : 0
    const distance = (mobile ? Math.max(13.5, 5 / zoom.value) : 8.15) - (city ? under * 1.55 : 0)
    camera.position.set(
      Math.sin(orbit) * distance + (city ? Math.sin(t * 0.22) * 0.33 : 0),
      ocean ? 1.34 - waterline * 2.61 : world || build ? 2.2 : city ? 1 - under * 0.76 : 0.35,
      Math.cos(orbit) * distance,
    )
    aim.set(0, centre, city ? -1.4 * under : 0)
    camera.up.copy(up)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    shared.light.value = god ? (s.params[3] * Math.PI) / 180 : 0.57
    shared.rough.value = god ? s.params[2] : 0.22
    uniforms.power.value = god ? s.params[4] : 1
    dive.value = under
    end.value = out
    lens.value = ease((p - 1.08) / 0.8)
    uniforms.wash.value = under
    water.visible = ocean
    group.visible = p > 1.14 && p < 1.99
    if (group.visible) {
      bridge.position.set(0, -0.12, 0)
      bridge.scale.set(2.5 - 2.16 * waterline, 0.07, 0.07 + 12 * waterline)
      bridge.rotation.z = -0.175 * (1 - waterline)
    }
    const alignment = heart ? ease((p - 2.55) * 2.25) * ease((3.58 - p) * 2.4) : 0
    body.visible = (ocean && p < 1.68 && reveal > 0.01) || (heart && alignment > 0)
    shared.reveal.value = reveal
    body.position.set(
      0,
      ocean ? 1.98 + 0.045 * Math.sin(t * 1.1) + waterline * 1.4 : 0,
      heart ? 1.17 : 0,
    )
    body.rotation.set(-0.055 + 0.06 * Math.sin(t * 0.44), -0.23 + 0.075 * Math.cos(t * 0.63), -0.17453)
    body.scale.setScalar(heart ? 0.68 * alignment : 1)
    body.updateMatrixWorld()
    if (s.time - s.press < 2 && !god && ocean) {
      cursor.set(s.point[0] * 2 - 1, 1 - s.point[1] * 2)
      ray.setFromCamera(cursor, camera)
      normal.set(0, 0, 1).applyQuaternion(body.quaternion)
      plane.setFromNormalAndCoplanarPoint(normal, body.position)
      if (ray.ray.intersectPlane(plane, hit)) {
        body.worldToLocal(hit)
        shared.touch.value.set(hit.x, hit.y)
      }
    }
    shared.age.value = god ? 10 : Math.max(0, s.time - s.press)
    const sync = 1 - ease((p - 1.02) / 0.32)
    for (let i = 0; i < 4; i++) {
      const lift = heart ? (1 - alignment) * 1.2 : pose(wake, i) * 0.36
      body.children[2 + i].position.y = body.children[6 + i].position.y + lift * 0.27
      mirror.children[2 + i].position.y =
        body.children[6 + i].position.y + pose(wake + sync * 0.85, i) * 0.097
      body.children[2 + i].position.z = 0.302 + lift
      mirror.children[2 + i].position.z = 0.302 + pose(wake + sync * 0.85, i) * 0.36
      body.children[6 + i].visible = mirror.children[6 + i].visible = reveal > 0.94
    }
    if (body.visible && ocean) {
      const previous = gpu.getRenderTarget()
      mirror.matrix.multiplyMatrices(ground, body.matrixWorld)
      mirror.matrixWorldNeedsUpdate = true
      try {
        gpu.setRenderTarget(targetBuffer)
        gpu.setClearColor(0, 0)
        gpu.clear()
        gpu.render(proxy, camera)
      } finally {
        gpu.setRenderTarget(previous)
      }
    } else if (ocean) {
      gpu.setRenderTarget(targetBuffer)
      gpu.clear()
      gpu.setRenderTarget(null)
    }
    dust.visible = god || (intro && t < 3.2) || (p > 5.12 && p < 5.92)
    if (dust.visible) {
      const n = Math.floor((mobile ? 1100 : 2800) * (god ? s.params[5] : 1)),
        gravity = god ? s.params[0] : 1
      dust.geometry.setDrawRange(0, n)
      dust.position.copy(body.position)
      dust.quaternion.copy(body.quaternion)
      if (p > 5) dust.position.set(0, 0, 0)
      dust.material.opacity = god ? 0.88 : p > 5 ? 1 - out : 1 - ease((t - 2.5) / 0.7)
      for (let i = 0; i < n; i++) {
        const j = i * 3,
          k = i % 4,
          a = (k * Math.PI) / 2,
          delay = (i % 113) / 113,
          r = 3.7 - 2.5 * delay
        if (god) {
          const phase = t * (0.42 + delay * 0.4) + i * 2.399
          const rad =
            (2.1 + delay * 1.15) * Math.exp(-Math.max(gravity - 1, 0) * 0.6 * (1 - Math.cos(t)))
          points[j] = Math.cos(phase) * rad
          points[j + 1] = Math.sin(phase) * rad * 0.75 - gravity * 0.45 * Math.sin(phase * 0.86) ** 2
          points[j + 2] = Math.sin(phase * 1.3) * 1.75
        } else if (p > 5) {
          const phase = i * 2.4 + t * 0.25,
            mag = (1.65 + delay * 0.5) * (1 - out)
          points[j] = mag * Math.sin(phase)
          points[j + 1] = mag * Math.cos(phase) * (0.25 + delay * 0.65)
          points[j + 2] = Math.sin(phase) * delay
        } else {
          const f = ease((make - delay * 0.22) * 1.9),
            g = ease((make - 0.48 - delay * 0.13) * 2.6)
          const angle = a + (1 - f) * 2.1
          points[j] = ((1 - f) * Math.sin(angle) * r + f * Math.sin(a) * 0.72) * (1 - g) + target[j] * g
          points[j + 1] =
            ((1 - f) * Math.cos(angle) * r + f * Math.cos(a) * 0.72) * (1 - g) + target[j + 1] * g
          points[j + 2] = ((1 - f) * Math.sin(i) * 1.5 + 0.4) * (1 - g) + target[j + 2] * g
        }
      }
      dust.geometry.attributes.position.needsUpdate = true
    }
    thread.visible = intro && t < 1.6
    drop.visible = thread.visible || (p > 1.05 && p < 1.68) || heart || p > 5.53
    const fall = ease((p - 1.05) / 0.6)
    drop.position.set(0, thread.visible ? 3.7 - ease(t) * 1.75 : ocean ? 2.26 - 2.24 * fall : 0, 0.45)
    drop.scale.set(0.105, 0.155, 0.105)
    if (thread.visible) {
      thread.position.set(0, drop.position.y + 1, 0.45)
      thread.scale.set(0.009, 2, 0.009)
    }
    if (heart) {
      const a = clamp(signal / 2.7) * 6.28
      drop.position.set(Math.sin(a) * 1.86, Math.cos(a) * 1.86, 1.2)
    }
    if (p > 5.53) {
      drop.scale.setScalar(0.24)
      drop.position.y = 0.18 - out * 0.18
    }
    for (let i = 0; i < 5; i++) {
      const bead = drops[i],
        u = (((t + i * 0.72) % 3.6) + 3.6) % 3.6
      bead.visible = ocean && reveal > 0.9
      bead.position.set(Math.cos(i * 4) * 2, (1.25 * u) / 3.6, Math.sin(i * 4) * 1.35)
      bead.scale.setScalar(0.045 * Math.sin((u / 3.6) * Math.PI))
    }
    A.city.visible = city
    if (city) {
      A.districts.forEach((g, i) => (g.visible = i === s.district))
      A.city.position.z = -7 * (1 - under) + 2 * ease((p - 2) / 0.65)
      A.city.scale.setScalar(Math.max(0.001, ease((2.67 - p) / 0.35)))
    }
    A.heart.visible = heart
    if (heart) {
      A.heart.scale.setScalar(Math.max(0.001, ease((p - 2.36) / 0.4) * ease((3.67 - p) / 0.38)))
      A.rings.forEach((ring, i) =>
        ring.rotation.set(
          Math.sin(t * 0.63 + i) * (0.7 - 0.43 * alignment),
          Math.cos(t * 0.61 + i) * 0.56,
          (i % 2 ? 1 : -1) * t * 0.22 + i,
        ),
      )
      A.rings[2].scale.setScalar(2.24 + ease((p - 3) / 0.59) * 1.8)
    }
    A.worlds.forEach((g, i) => {
      g.visible = world
      if (!world) return
      const chosen = i === s.world,
        a = (i - s.world) * 1.256 + t * 0.09
      const sc = ease((p - 3.33) / 0.42) * ease((4.62 - p) / 0.37)
      g.scale.setScalar(Math.max(0.001, sc * (chosen ? 1.27 : 0.26)))
      g.position.set(chosen ? 0 : Math.sin(a) * 3.2, chosen ? 0 : Math.cos(a) * 2.4, chosen ? 0 : -1.6)
      g.rotation.y = 0.46 * Math.sin(t * 0.46)
    })
    structure.visible = build
    if (build) {
      const k = ease((p - 4.37) / 0.43) * ease((5.74 - p) / 0.4)
      structure.scale.set(Math.max(0.001, k), Math.max(0.001, k * k), Math.max(0.001, k))
      structure.rotation.y = t * 0.16
    }
    universe.visible = p > 5.22 && out < 1
    if (universe.visible) {
      const k = ease((p - 5.22) / 0.3) * (1 - out)
      universe.scale.set(k, Math.max(0.001, k * k), k)
      universe.rotation.z = t * 0.15
    }
    gpu.setClearColor(0, 0)
    gpu.clear()
    gpu.render(sky, flat)
    gpu.render(scene, camera)
  }
  function dispose() {
    const seen = new Set<T.Material | T.BufferGeometry>()
    for (const root of [scene, proxy, sky])
      root.traverse((node) => {
        if (node instanceof T.InstancedMesh) node.dispose()
        if (node instanceof T.Mesh || node instanceof T.Points) {
          seen.add(node.geometry)
          seen.add(node.material)
        }
      })
    for (const resource of seen) resource.dispose()
    targetBuffer.dispose()
    gpu.dispose()
  }
  return { draw, dispose, resize }
}
