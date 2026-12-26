import { seascape } from './ocean.ts'
export type FrameRequest = { w: number; h: number; portrait: boolean; time: number }
let paint: ReturnType<typeof seascape> | undefined
let frame: OffscreenCanvas
self.onmessage = (e: MessageEvent<FrameRequest>) => {
  try {
    const { w, h, time, portrait } = e.data
    if (!frame || frame.width !== w || frame.height !== h) {
      frame = new OffscreenCanvas(w, h)
      const buffer = new OffscreenCanvas(w, h)
      paint = seascape(
        frame.getContext('2d') as unknown as CanvasRenderingContext2D,
        buffer.getContext('2d') as unknown as CanvasRenderingContext2D,
        w,
        h,
        portrait,
      )
    }
    paint!(time)
    const bitmap = frame.transferToImageBitmap()
    self.postMessage(bitmap, { transfer: [bitmap] })
  } catch {
    self.postMessage(null)
  }
}
