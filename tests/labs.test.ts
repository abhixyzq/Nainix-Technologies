import { test } from 'node:test'
import { strict as a } from 'node:assert'
import { sculpture3, architecture, grains } from '../src/geometry.ts'
import { pose, random, ease } from '../src/scene.ts'
test('proxy leads the original by 850ms on the same curve', () => {
  for (let i = 0; i < 4; i++) {
    const peak = 1.85 + i * 0.135
    a.ok(pose(peak, i) > 0.999)
    a.ok(pose(peak - 0.85, i) < 1e-12)
    a.ok(pose(peak + 0.85, i) < 1e-12)
  }
})
test('dive traverses the same curve backwards', () => {
  for (let i = 0; i <= 100; i++) a.ok(Math.abs(ease(i / 100) + ease((100 - i) / 100) - 1) < 1e-6)
})
test('seeded mesh sampling, six districts, five worlds and four inlays', () => {
  const m = sculpture3()
  const A = architecture()
  a.equal(m.body.children.length, 10)
  a.equal(A.districts.length, 6)
  a.equal(A.worlds.length, 5)
  const a1 = grains(m.body, 1000),
    b = grains(m.body, 1000)
  a.deepEqual(a1.target, b.target)
  a.ok(a1.target.every(Number.isFinite))
  a.equal(random(4)(), random(4)())
})
test('geometry matches the selected project identity', async () => {
  const { projects } = await import('../src/content.ts')
  const { worlds } = architecture()
  const jars = worlds[projects.findIndex((p) => p.id === 'vishuddham')]
  a.equal(
    jars.children.filter(
      (mesh) => 'geometry' in mesh && (mesh.geometry as { type: string }).type === 'CylinderGeometry',
    ).length,
    10,
  )
  const campus = worlds[projects.findIndex((p) => p.id === 'lazypu')]
  a.equal(campus.children.length, 23)
})
