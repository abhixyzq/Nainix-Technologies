// QA export of the animated background. No video is embedded in the website.
import { createCanvas } from '@napi-rs/canvas'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { seascape } from '../src/ocean.ts'
const width = 1120,
  height = 426,
  fps = 25
const main = createCanvas(width, height)
const sky = createCanvas(width, height)
const frame = seascape(
  main.getContext('2d') as unknown as CanvasRenderingContext2D,
  sky.getContext('2d') as unknown as CanvasRenderingContext2D,
  width,
  height,
  false,
)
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
    '2',
    '-crf',
    '16',
    '-pix_fmt',
    'yuv420p',
    '-preset',
    'veryfast',
    '-movflags',
    '+faststart',
    process.argv[2] || '../Nainix-Ocean.mp4',
  ],
  { stdio: ['pipe', 'ignore', 'inherit'] },
)
for (let i = 0; i < fps * 8; i++) {
  frame(i / fps)
  if (!ff.stdin.write(main.data())) await once(ff.stdin, 'drain')
}
ff.stdin.end()
const [code] = await once(ff, 'close')
if (code) throw Error('Encoding failed')
