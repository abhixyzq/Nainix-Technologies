interface Dot {
  ox: number
  oy: number
  x: number
  y: number
  vx: number
  vy: number
}

export function initFooter(signal: AbortSignal) {
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-ftab]')
  const lists = document.querySelectorAll<HTMLElement>('[data-fmarquee]')
  tabs.forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        const key = btn.dataset.ftab
        tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
        lists.forEach((el) => {
          el.hidden = el.dataset.fmarquee !== key
        })
      },
      { signal },
    )
  })

  const canvas = document.querySelector<HTMLCanvasElement>('#footer-dots')
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let dots: Dot[] = []
  let w = 0
  let h = 0
  let dpr = 1
  let dotR = 1.4
  let raf = 0
  let visible = true
  const mouse = { x: -9999, y: -9999, active: false }

  const build = () => {
    const rect = canvas.getBoundingClientRect()
    w = Math.max(320, Math.round(rect.width))
    h = Math.max(96, Math.round(rect.height))
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const off = document.createElement('canvas')
    off.width = w
    off.height = h
    const octx = off.getContext('2d')
    if (!octx) return

    const text = 'NAINIX TECHNOLOGIES'
    let fontSize = Math.floor(w * 0.088)
    octx.font = `700 ${fontSize}px "Space Grotesk", system-ui, -apple-system, sans-serif`
    const measured = octx.measureText(text).width
    const maxW = w * 0.96
    if (measured > maxW && measured > 0) {
      fontSize = Math.floor(fontSize * (maxW / measured))
      octx.font = `700 ${fontSize}px "Space Grotesk", system-ui, -apple-system, sans-serif`
    }

    octx.fillStyle = '#000'
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    octx.fillText(text, w / 2, h / 2 + fontSize * 0.04)

    const step = w < 640 ? 4 : w < 1100 ? 5 : 6
    dotR = w < 640 ? 1.1 : w < 1100 ? 1.35 : 1.55
    const data = octx.getImageData(0, 0, w, h).data
    const next: Dot[] = []

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        if (data[(y * w + x) * 4 + 3] > 110) {
          next.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 })
        }
      }
    }
    dots = next
    draw()
  }

  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    const radius = w < 640 ? 64 : 110

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const dx = d.x - d.ox
      const dy = d.y - d.oy
      const disp = Math.hypot(dx, dy)
      if (disp > 3) {
        const t = Math.min(1, disp / 38)
        const shade = Math.round(168 - t * 135)
        ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`
      } else {
        ctx.fillStyle = '#a8adb0'
      }
      ctx.beginPath()
      ctx.arc(d.x, d.y, dotR, 0, Math.PI * 2)
      ctx.fill()
    }

    if (mouse.active && !reduce) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(mouse.x, mouse.y, Math.min(28, radius * 0.26), 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.6)'
      ctx.fill()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#101a1f'
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(mouse.x, mouse.y, 2.6, 0, Math.PI * 2)
      ctx.fillStyle = '#101a1f'
      ctx.fill()
      ctx.restore()
    }
  }

  const tick = () => {
    if (signal.aborted) return
    const radius = w < 640 ? 64 : 110
    const r2 = radius * radius
    let moving = false

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      if (mouse.active && !reduce) {
        const mx = d.x - mouse.x
        const my = d.y - mouse.y
        const dist2 = mx * mx + my * my
        if (dist2 < r2 && dist2 > 0.01) {
          const dist = Math.sqrt(dist2)
          const force = (1 - dist / radius) * 9.5
          d.vx += (mx / dist) * force
          d.vy += (my / dist) * force
        }
      }

      d.vx += (d.ox - d.x) * 0.085
      d.vy += (d.oy - d.y) * 0.085
      d.vx *= 0.78
      d.vy *= 0.78
      d.x += d.vx
      d.y += d.vy

      if (Math.abs(d.vx) > 0.04 || Math.abs(d.vy) > 0.04 || Math.abs(d.ox - d.x) > 0.2 || Math.abs(d.oy - d.y) > 0.2) {
        moving = true
      } else {
        d.x = d.ox
        d.y = d.oy
        d.vx = 0
        d.vy = 0
      }
    }

    draw()
    if ((moving || mouse.active) && visible) {
      raf = requestAnimationFrame(tick)
    } else {
      raf = 0
    }
  }

  const kick = () => {
    if (!raf && !reduce && visible && !signal.aborted) {
      raf = requestAnimationFrame(tick)
    }
  }

  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    mouse.x = e.clientX - rect.left
    mouse.y = e.clientY - rect.top
    mouse.active = true
    kick()
  }

  const onLeave = () => {
    mouse.active = false
    mouse.x = -9999
    mouse.y = -9999
    kick()
  }

  canvas.addEventListener('pointermove', onMove, { signal })
  canvas.addEventListener('pointerdown', onMove, { signal })
  canvas.addEventListener('pointerleave', onLeave, { signal })

  let resizeTimer = 0
  const onResize = () => {
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(build, 140)
  }
  window.addEventListener('resize', onResize, { signal })

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true
      if (visible) kick()
    },
    { rootMargin: '120px 0px' },
  )
  io.observe(canvas)

  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      io.disconnect()
    },
    { once: true },
  )

  build()
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!signal.aborted) build()
    })
  }
}
