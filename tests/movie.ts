import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { writeFileSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { software } from '../src/software.ts'
import { ease } from '../src/scene.ts'
import type { Shot } from '../src/scene.ts'
const width = 1280,
  height = 720,
  fps = 24
const canvas = createCanvas(width, height),
  buffer = createCanvas(width, height)
GlobalFonts.registerFromPath('dist/assets/space-grotesk.woff2', 'Space')
GlobalFonts.registerFromPath('dist/assets/dm-sans.woff2', 'DM')
const ctx = canvas.getContext('2d')
Object.assign(canvas, { clientWidth: width, clientHeight: height })
const scene = software(
  canvas as unknown as HTMLCanvasElement,
  { units: 3, data: true, access: false, support: true },
  buffer as unknown as HTMLCanvasElement,
)
const params: Shot = {
  time: 0,
  wake: 3.4,
  press: -10,
  point: [0, 0],
  signal: -10,
  orbit: 0,
  progress: 0,
  world: 0,
  district: 2,
  god: false,
  play: 0,
  reduced: false,
  paused: false,
  params: [0.45, -1, 0.24, -60, 0.8, 0.7, 22],
}
const output = process.argv[2] || 'Nainix-2057-Crossing.mp4'
const ff = spawn(
  'ffmpeg',
  [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'rawvideo',
    '-pix_fmt',
    'rgba',
    '-s',
    width + 'x' + height,
    '-framerate',
    String(fps),
    '-i',
    'pipe:0',
    '-an',
    '-c:v',
    'libx264',
    '-threads',
    '3',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-preset',
    'veryfast',
    '-movflags',
    '+faststart',
    output,
  ],
  { stdio: ['pipe', 'ignore', 'inherit'] },
)
for (let i = 0; i < fps * 16; i++) {
  const sec = i / fps
  params.time = sec
  params.progress = ease((sec - 2.8) / 0.8) + ease((sec - 7) / 4) - ease((sec - 13.5) / 2.4)
  scene.draw(params)
  ctx.save()
  const grad = ctx.createLinearGradient(0, 0, width * 0.66, 0)
  grad.addColorStop(0, 'rgba(3,16,22,.96)')
  grad.addColorStop(1, 'rgba(3,16,22,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#9ee7e8'
  ctx.font = '17px DM, sans-serif'
  ctx.fillText('NAINIX LABS    /    PROJECT 2057', 70, 78)
  const text =
    sec < 3.1
      ? ['Before', 'existence']
      : sec < 9.2 || sec > 14.7
        ? ['The impossible', 'ocean']
        : ['The inverted', 'city']
  ctx.fillStyle = 'white'
  ctx.font = 'bold 62px Space, sans-serif'
  text.forEach((line, j) => ctx.fillText(line, 70, 330 + j * 67))
  ctx.font = '19px DM, sans-serif'
  ctx.fillStyle = '#e4f1f2'
  ctx.fillText(
    sec < 3.1
      ? 'Four streams of silver. One familiar mark.'
      : sec < 9.2 || sec > 14.7
        ? 'The reflection moves 0.85 seconds ahead.'
        : 'Two skylines meet at a single lit bridge.',
    70,
    452,
  )
  ctx.font = '15px DM, sans-serif'
  ctx.fillText('Canvas renderer   /   QA sequence', 70, 652)
  ctx.restore()
  if (i === 110 && existsSync('test-results'))
    writeFileSync('test-results/check.png', canvas.toBuffer('image/png'))
  if (!ff.stdin.write(canvas.data())) await once(ff.stdin, 'drain')
}
ff.stdin.end()
const [code] = await once(ff, 'close')
if (code) throw Error('Encoding failed')
scene.dispose()
