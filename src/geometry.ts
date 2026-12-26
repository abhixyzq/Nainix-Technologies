import { projects } from './content.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js'
import { dots } from './brand.ts'
import { random } from './scene.ts'
import { metalVertex, metalFragment } from './shaders.ts'
export function rounded(width: number, r: number, depth: number) {
  const w = width / 2,
    s = new T.Shape()
  s.moveTo(-w + r, -w)
  s.lineTo(w - r, -w)
  s.absarc(w - r, -w + r, r, -Math.PI / 2, 0, false)
  s.lineTo(w, w - r)
  s.absarc(w - r, w - r, r, 0, Math.PI / 2, false)
  s.lineTo(-w + r, w)
  s.absarc(-w + r, w - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-w, -w + r)
  s.absarc(-w + r, -w + r, r, Math.PI, Math.PI * 1.5, false)
  return new T.ExtrudeGeometry(s, {
    depth,
    bevelThickness: 0.034,
    bevelSize: 0.034,
    bevelSegments: 4,
    curveSegments: 12,
  })
}
export function sculpture3() {
  const body = new T.Group(),
    shared = {
      time: { value: 0 },
      age: { value: 20 },
      touch: { value: new T.Vector2() },
      rough: { value: 0.18 },
      light: { value: 0.54 },
      reveal: { value: 1 },
    }
  const alloy = (tone: number) =>
    new T.ShaderMaterial({
      uniforms: { ...shared, tone: { value: tone } },
      vertexShader: metalVertex,
      fragmentShader: metalFragment,
    })
  const silver = alloy(0),
    charcoal = alloy(0.98)
  const rim = new T.Mesh(rounded(2.92, 0.68, 0.22), charcoal)
  const face = new T.Mesh(rounded(2.7, 0.56, 0.055), silver)
  face.position.z = 0.246
  body.add(rim, face)
  const puck = new T.CylinderGeometry(0.358, 0.358, 0.085, 64).rotateX(Math.PI / 2)
  const black = new T.MeshStandardMaterial({
    color: 0x063744,
    emissive: 0x004550,
    roughness: 0.48,
    metalness: 0.82,
  })
  for (const [x, y] of dots) {
    const disc = new T.Mesh(puck, charcoal)
    disc.position.set((x - 256) / 125, (256 - y) / 125, 0.302)
    body.add(disc)
  }
  for (let i = 0; i < 4; i++) {
    const well = new T.Mesh(puck, black)
    well.position.copy(body.children[i + 2].position)
    well.position.z = 0.294
    body.add(well)
  }
  return { body, shared }
}
// A single area CDF across the triangulated surface of all parts.
export function grains(model: T.Group, count: number) {
  const rng = random(2057)
  const pieces = model.children.slice(0, 6).map((o) => {
    const source = (o as T.Mesh).geometry as T.BufferGeometry
    const g = source.index ? source.toNonIndexed() : source.clone()
    g.translate(o.position.x, o.position.y, o.position.z)
    return g
  })
  const merged = mergeGeometries(pieces)!,
    mesh = new T.Mesh(merged, new T.MeshBasicMaterial())
  const sampler = Object.assign(new MeshSurfaceSampler(mesh), { randomFunction: rng }).build()
  const target = new Float32Array(count * 3),
    v = new T.Vector3()
  for (let i = 0; i < count; i++) {
    sampler.sample(v)
    v.toArray(target, i * 3)
  }
  pieces.forEach((g) => g.dispose())
  mesh.material.dispose()
  merged.dispose()
  const geom = new T.BufferGeometry(),
    points = new Float32Array(count * 3)
  geom.setAttribute('position', new T.BufferAttribute(points, 3))
  const dust = new T.Points(
    geom,
    new T.PointsMaterial({
      size: 0.026,
      color: 0xbceaf1,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  )
  dust.frustumCulled = false
  return { dust, target, points }
}
export function architecture() {
  const box = new T.BoxGeometry(),
    pearl = new T.MeshStandardMaterial({ color: 0xc0d6db, roughness: 0.37, metalness: 0.42 }),
    alloy = new T.MeshStandardMaterial({ color: 0x274758, metalness: 0.62, roughness: 0.38 }),
    lit = new T.MeshBasicMaterial({ color: 0x76f6ee })
  const ring = new T.TorusGeometry(1, 0.033, 10, 96)
  const column = new T.CylinderGeometry(0.5, 0.5, 1, 24)
  function part(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: T.Material = pearl,
    geometry: T.BufferGeometry = box,
  ) {
    const obj = new T.Mesh(geometry, m)
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    g.add(obj)
    return obj
  }
  const rng = random(638),
    city = new T.Group(),
    matrix = new T.Matrix4()
  const districts: T.Group[] = []
  for (let district = 0; district < 6; district++) {
    const group = new T.Group(),
      towers = new T.InstancedMesh(district % 2 ? column : box, alloy, 72),
      windows = new T.InstancedMesh(box, lit, 1200)
    let index = 0
    for (let i = 0; i < 72; i++) {
      const dir = i % 2 ? -1 : 1,
        x = (i % 4 < 2 ? -1 : 1) * (1.5 + rng() * 6),
        z = 1 - rng() * 13
      const height = 0.55 + (1 + rng()) * (1.15 + 0.2 * district) + 0.26 * Math.sin(x * 3)
      const width = 0.28 + rng() * 0.55
      const y = dir * (4.7 - height / 2)
      matrix.makeScale(width, height, width).setPosition(x, y, z)
      towers.setMatrixAt(i, matrix)
      for (let j = 0; j < 14; j++) {
        if (rng() > 0.55 && j !== 0) continue
        matrix
          .makeScale(width * (district % 2 ? 0.36 : 0.8), 0.026, 0.05)
          .setPosition(x, y + dir * (height * 0.48 - j * 0.12), z + width * 0.5)
        windows.setMatrixAt(index++, matrix)
      }
    }
    windows.count = index
    group.add(towers, windows)
    city.add(group)
    districts.push(group)
    part(group, 0, 0, -2.8, 0.38, 0.09, 16, pearl)
    part(group, 0, 0.055, -2.8, 0.06, 0.018, 16, lit)
    for (let i = 0; i <= district; i++)
      part(group, 0, 0.3, -2 - i * 1.8, 1.4 + i * 0.12, 1.4 + i * 0.12, 1, lit, ring)
  }
  const heart = new T.Group(),
    rings: T.Mesh[] = []
  for (let i = 0; i < 3; i++) {
    const radius = 1.6 + i * 0.32
    const frame = part(heart, 0, 0, 0, radius, radius, radius, i === 1 ? lit : pearl, ring)
    rings.push(frame)
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8
      part(frame, Math.cos(a), Math.sin(a), 0, 0.092, 0.06, 0.085, j % 4 ? alloy : lit).rotation.z = a
    }
  }
  part(heart, 0, 0, 0, 1.1, 1.1, 1.1, alloy, new T.IcosahedronGeometry(1, 2))
  const worlds = projects.map(() => new T.Group())
  worlds.forEach((g, i) => {
    const base = part(g, 0, -0.85, 0, 3.5, 0.11, 3.5, alloy, column)
    if (i === 2 || i === 4) base.visible = false
    part(g, 0, -0.91, 0, 1.8, 1.8, 1.8, lit, ring).rotation.x = Math.PI / 2
    switch (projects[i].id) {
      case 'lazypu':
        for (let j = -1; j <= 1; j++) {
          part(g, j * 1.18, 0.2 * Math.abs(j), 0, 1.04, 0.15, 1.36)
          part(g, j * 1.18, 0.82 + 0.2 * Math.abs(j), 0, 1.13, 0.14, 1.5, alloy)
          for (let k = 0; k < 4; k++)
            part(g, j * 1.18 + k * 0.27 - 0.4, 0.4 + 0.2 * Math.abs(j), 0.54, 0.095, 0.8, 0.095)
          part(g, j * 1.18, -0.48, 0, 0.035, 0.84, 0.035, lit)
        }
        break
      case 'vishuddham':
        for (let j = 0; j < 5; j++)
          part(g, 0, -0.76 + j * 0.14, 0, 2.5 - j * 0.27, 0.14, 2.5 - j * 0.27, j % 2 ? alloy : pearl)
        for (let j = -1; j <= 1; j++) {
          const h = j === 0 ? 1.6 : 0.85
          part(g, j * 0.86, h * 0.5 - 0.16, 0, 0.76, h, 0.76, pearl, column)
          part(g, j * 0.86, h - 0.14, 0, 0.82, 0.15, 0.82, alloy, column)
          part(g, j * 0.86, 0.19, 0, 0.78, 0.2, 0.78, lit, column)
        }
        break
      case 'rain':
        for (let j = 0; j < 12; j++) {
          const a = (j * Math.PI) / 6
          part(
            g,
            Math.cos(a),
            Math.sin(a),
            j * 0.022,
            0.46,
            1.27,
            0.1,
            j % 2 ? alloy : pearl,
          ).rotation.z = a + 0.5
        }
        for (let j = 0; j < 45; j++)
          part(g, j * 0.078 - 1.7, -1.72, 0, 0.032, 0.08 + rng() * 0.36, 0.04, lit)
        break
      case 'dynamiccampus':
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4,
            x = Math.sin(a) * 1.38,
            z = Math.cos(a) * 1.38
          part(g, x, -0.2, z, 0.68, 0.77, 0.64, pearl).rotation.y = a
          part(g, x, 0.31, z, 0.84, 0.16, 0.82, j % 2 ? alloy : lit).rotation.y = a
        }
        part(g, 0, 0.85, 0, 1.35, 1.35, 1.35, pearl, ring).rotation.x = 1.1
        break
      case 'nainixmarketplace':
        for (let j = 0; j < 10; j++) {
          const strip = part(g, 0, 1.45 - j * 0.31, j % 2 ? 0.17 : 0, 1.72, 0.45, 0.035, pearl)
          strip.rotation.x = j % 2 ? 0.8 : -0.8
          part(strip, -0.14, 0, 0.6, 0.57, 0.09, 0.1, alloy)
          part(strip, 0.34, 0, 0.6, 0.15, 0.09, 0.1, alloy)
        }
    }
  })
  return { city, districts, heart, rings, worlds, part, box, pearl, lit, alloy, ring }
}
