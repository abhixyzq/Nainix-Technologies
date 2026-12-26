import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { createCanvas } from '@napi-rs/canvas'
import { layout, seascape } from '../src/ocean.ts'
for (const [width, height] of [
  [390, 540],
  [960, 356],
])
  test('Animated sea and repeatable still at ' + width + 'px', () => {
    const portrait = width < 700
    const { cx, cy, horizon, radius } = layout(width, height, portrait)
    assert.ok(cy - radius > 0 && cy + radius < horizon && cx + radius < width)
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d') as unknown as CanvasRenderingContext2D
    const sky = createCanvas(width, height).getContext('2d') as unknown as CanvasRenderingContext2D
    const frame = seascape(ctx, sky, width, height, portrait)
    const sample = () => ctx.getImageData(0, Math.floor(0.84 * height), width, 8).data
    frame(0)
    const start = sample()
    frame(0.6)
    const other = sample()
    assert.ok(other.filter((val, i) => Math.abs(val - start[i]) > 6).length > other.length * 0.05)
    frame(0)
    assert.deepEqual(sample(), start)
  })
