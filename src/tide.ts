// Only while the invitation is in view. Keep at most one in-flight frame.
export function observeSea(section: HTMLElement, signal: AbortSignal) {
  const canvas = section.querySelector('canvas')!
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const button = section.querySelector('button')!
  let worker: Worker | undefined, paint: ((time: number) => void) | undefined
  let t = 0,
    previous = 0,
    raf = 0,
    started = 0,
    slow = 0,
    scale = 1
  let ready = false,
    active = false,
    paused = motion.matches,
    pending = false,
    changed = true
  let w = 0,
    h = 0,
    portrait = false,
    local = false
  const label = () => {
    const name = paused ? 'Play ocean animation' : 'Pause ocean animation'
    button.setAttribute('aria-label', name)
    button.title = name
    button.dataset.paused = String(paused)
  }
  function size() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    const ratio =
      Math.min(devicePixelRatio, 1120 / width, 700 / height, Math.sqrt(492000 / (width * height))) *
      scale
    const nw = Math.round(width * ratio),
      nh = Math.round(height * ratio)
    if (w === nw && h === nh) return
    w = nw
    h = nh
    portrait = matchMedia('(max-width:700px)').matches
    paint = undefined
    changed = true
    previous = 0
    schedule()
  }
  function visible() {
    return !signal.aborted && active && !document.hidden
  }
  function schedule() {
    if (!pending && !raf && visible() && (!paused || changed)) raf = requestAnimationFrame(tick)
  }
  function finish() {
    const elapsed = performance.now() - started
    pending = false
    if (!ready && !changed) {
      ready = true
      section.classList.add('sea-ready')
      button.hidden = false
      label()
    } else if (!paused && scale > 0.66) {
      slow = elapsed > 43 ? slow + 1 : Math.max(slow - 1, 0)
      if (slow >= 10) {
        slow = 0
        scale *= 0.8
        size()
      }
    }
    schedule()
  }
  async function fallback() {
    worker?.terminate()
    worker = undefined
    local = true
    try {
      const { seascape } = await import('./ocean.ts')
      if (signal.aborted) return
      if (!paint) {
        const sky = document.createElement('canvas')
        sky.width = w
        sky.height = h
        canvas.width = w
        canvas.height = h
        paint = seascape(ctx!, sky.getContext('2d')!, w, h, portrait)
      }
      paint(t)
      finish()
    } catch {
      button.hidden = true
      section.classList.remove('sea-ready')
    }
  }
  function tick(now: number) {
    raf = 0
    if (!visible() || !w || !h || (paused && !changed)) return
    if (!changed && previous && now - previous < 32) {
      schedule()
      return
    }
    if (!paused) t += previous ? Math.min(0.1, (now - previous) / 1000) : 1 / 30
    previous = now
    changed = false
    pending = true
    started = performance.now()
    if (local || !window.Worker || !window.OffscreenCanvas) {
      void fallback()
      return
    }
    try {
      if (!worker) {
        worker = new Worker('/assets/sea-thread.js', { type: 'module' })
        worker.onerror = () => {
          void fallback()
        }
        worker.onmessage = ({ data: frame }: MessageEvent<ImageBitmap | null>) => {
          if (!frame) {
            void fallback()
            return
          }
          if (!signal.aborted && w === frame.width && h === frame.height) {
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w
              canvas.height = h
            }
            ctx!.drawImage(frame, 0, 0)
          }
          frame.close()
          finish()
        }
      }
      worker.postMessage({ w, h, portrait, time: t })
    } catch {
      void fallback()
    }
  }
  function resume() {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    previous = 0
    label()
    schedule()
  }
  button.onclick = () => {
    paused = !paused
    resume()
  }
  motion.addEventListener(
    'change',
    () => {
      paused = motion.matches
      resume()
    },
    { signal },
  )
  document.addEventListener('visibilitychange', resume, { signal })
  const observer = new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting
    resume()
  })
  const resize = new ResizeObserver(size)
  size()
  resize.observe(section)
  observer.observe(section)
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect()
      resize.disconnect()
      worker?.terminate()
      cancelAnimationFrame(raf)
    },
    { once: true },
  )
}
