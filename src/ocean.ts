// Standalone, deterministic moonlit sea for the two Project 2057 introductions.
// The experiment, its audio and its Three.js scene stay out of this module.
type Pen = CanvasRenderingContext2D
const { sin, cos, exp, sqrt, min, max, floor } = Math
function generator(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const smooth = (x: number) => x * x * (3 - 2 * x)
function cloudField() {
  const rand = generator(164),
    field = Float32Array.from({ length: 65536 }, rand)
  function noise(x: number, y: number) {
    const i = floor(x),
      j = floor(y),
      u = smooth(x - i),
      v = smooth(y - j)
    const a = (j & 255) * 256,
      b = ((j + 1) & 255) * 256,
      l = i & 255,
      r = (i + 1) & 255
    return (
      (field[a + l] * (1 - u) + field[a + r] * u) * (1 - v) +
      (field[b + l] * (1 - u) + field[b + r] * u) * v
    )
  }
  return (x: number, y: number) => {
    let f = 0,
      amp = 0.5
    for (let i = 0; i < 6; i++) {
      f += amp * noise(x, y)
      const tx = 1.87 * x - 0.93 * y
      y = 0.93 * x + 1.87 * y
      x = tx
      amp *= 0.54
    }
    return f
  }
}
export function layout(w: number, h: number, portrait: boolean) {
  const base = portrait ? min(w, h * 0.72) : min(w * 0.56, h)
  const cx = portrait ? w * 0.55 : w * 0.735,
    horizon = h * (portrait ? 0.711 : 0.543)
  const radius = base * (portrait ? 0.165 : 0.213)
  return { cx, horizon, radius, cy: horizon - radius * 1.17 }
}
// Paint the slowest layers just once per resize. Scattering around the planet,
// cloud bands and limb illumination are all computed in the same coordinate space.
export function sky(ctx: Pen, w: number, h: number, portrait: boolean) {
  const { cx, cy, horizon, radius: r } = layout(w, h, portrait)
  const H = Math.ceil(horizon) + 2,
    pixels = ctx.createImageData(w, H),
    data = pixels.data
  const cloud = cloudField(),
    rand = generator(101)
  for (let y = 0; y < H; y++) {
    const b = (horizon - y) / r
    for (let x = 0; x < w; x++) {
      const dx = (x - cx) / r,
        dy = (y - cy) / r
      const rr = dx * dx + dy * dy,
        dist = sqrt(rr)
      const mist = exp(-b * 1.46) / (1 + 0.23 * dx * dx)
      const glow = 1 / (1 + rr * 1.3)
      const halo = exp(-abs(dist - 1) * 6) * (0.38 + 0.53 * max(0, dy - dx * 0.4))
      const randLight = (rand() - 0.5) * 2
      let R = 2 + glow * 5 + mist * 12 + halo * 20,
        G = 12 + glow * 78 + mist * 90 + halo * 70,
        B = 23 + glow * 90 + mist * 94 + halo * 82
      if (dist <= 1 + 1 / r) {
        const wr = R,
          wg = G,
          wb = B
        const edgeWeight = smooth(max(0, min(1, 0.5 + (1 - dist) * r * 0.68)))
        const z = sqrt(max(0, 1 - rr))
        const g = cloud(dx * 3 + z, dy * 4 - z)
        const bands = cloud(dx * 2 + g, dy * 16 + dx * 5 + g)
        const detail = 0.78 + 0.3 * g + 0.33 * bands
        const lit = max(0, dy * 0.66 - dx * 0.47 - z * 0.31 + 0.18)
        const star = pow4(1 - z)
        const white = (lit * lit * 1.1 + star * 0.58) * detail
        R = 3 + white * 217 + lit * 11
        G = 16 + g * 13 + white * 178 + lit * 89
        B = 25 + g * 16 + white * 162 + lit * 96
        const edge = exp(-max(0, 1 - dist) * r * 0.63)
        R = wr + (R + edge * 110 - wr) * edgeWeight
        G = wg + (G + edge * 181 - wg) * edgeWeight
        B = wb + (B + edge * 186 - wb) * edgeWeight
      }
      if (b < 1.38) {
        const f = cloud(dx * 0.83 + 1.7, b * 6 + dx * 0.18)
        const plume = max(0, f - 0.39) * exp(-b * 2.1)
        const beam = exp(-b * 5.2) / (1 + dx * dx * 0.44)
        const veil = beam * (0.58 + f * 0.74) + plume * 1.28
        R = R * (1 - plume) + veil * 61
        G = G * (1 - plume) + veil * 104
        B = B * (1 - plume) + veil * 100
      }
      const shine = exp(-abs(b) * 100) / (1 + dx * dx * 0.07)
      const at = (x + y * w) * 4
      data[at] = R + randLight + shine * 99
      data[at + 1] = G + randLight + shine * 73
      data[at + 2] = B + randLight + shine * 70
      data[at + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  for (let i = 0; i < w * 0.55; i++) {
    const x = rand() * w,
      y = rand() * horizon
    if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) continue
    const mag = rand() ** 5
    ctx.fillStyle = 'rgba(178,240,255,' + (0.17 + mag * 0.78) + ')'
    ctx.beginPath()
    ctx.arc(x, y, 0.28 + mag * 0.68, 0, Math.PI * 2)
    ctx.fill()
    if (mag > 0.96) {
      ctx.fillStyle = '#adfcff55'
      ctx.fillRect(x - 0.4, y - 3.2, 0.8, 6.4)
      ctx.fillRect(x - 2, y - 0.4, 4, 0.8)
    }
  }
}
const abs = Math.abs
function pow4(n: number) {
  return n * n * n * n
}
// Directional wave spectrum. In deep water the rate of change of phase is
// proportional to sqrt(wave number). Phase steps along each row use recurrences.
const modes = [
  [1.2, 4.1, 0.076],
  [2.6, 7.4, 0.038],
  [-3.8, 6.5, 0.03],
  [-5.7, 12.6, 0.014],
  [7.6, 16, 0.012],
  [3.6, 24, 0.009],
  [-14.4, 22, 0.006],
  [-9.6, 41, 0.0052],
  [15, 55, 0.0036],
  [-35, 70, 0.0027],
  [22, 97, 0.0019],
  [53, 140, 0.00115],
  [-68, 180, 0.00095],
  [33, 226, 0.00085],
  [-132, 290, 0.00052],
].map(([kx, kz, amp], i) => ({ kx, kz, amp, omega: sqrt(Math.hypot(kx, kz)) * 0.94, phase: i * 3.192 }))
export function surface(ctx: Pen, w: number, h: number, portrait: boolean) {
  const { cx, horizon, radius } = layout(w, h, portrait)
  const top = floor(horizon),
    rows = h - top
  const pixels = ctx.createImageData(w, rows),
    data = pixels.data
  const height = new Float32Array(w),
    sx = new Float32Array(w),
    sz = new Float32Array(w)
  const prev = new Int32Array(w),
    fade = new Float32Array(w)
  const focal = radius * 5.5
  const L = new Float32Array(w)
  for (let x = 0; x < w; x++) {
    L[x] = (x - cx) / focal
    fade[x] = 1 / (1 + L[x] * L[x] * 3.4)
  }
  const count = Math.ceil(rows * 1.2)
  return function draw(t: number) {
    prev.fill(-1)
    for (let j = 0; j <= count; j++) {
      const a = j / count,
        v = a * 1.28
      const z = 1.77 / (v + 0.034)
      const step = z / focal
      height.fill(0)
      sx.fill(0)
      sz.fill(0)
      for (let m = 0; m < modes.length; m++) {
        const { kx, kz, amp, omega, phase } = modes[m]
        const f = amp * min(1, 2.2 / ((kz * (2.26 / count)) / (v + 0.034) ** 2))
        if (f < 0.00015) continue
        const theta = z * kz - step * cx * kx + t * omega + phase
        const ds = sin(kx * step),
          dc = cos(kx * step)
        let sn = sin(theta) * f,
          cs = cos(theta) * f
        for (let x = 0; x < w; x++) {
          height[x] += sn
          sx[x] += cs * kx
          sz[x] += cs * kz
          const c = cs * dc - sn * ds
          sn = sn * dc + cs * ds
          cs = c
        }
      }
      for (let x = 0; x < w; x++) {
        const y = j === count ? rows - 1 : min(rows - 1, floor(rows * v * (1 - height[x] * 0.49)))
        const last = prev[x]
        prev[x] = y
        if (y <= last) continue
        const slope = sz[x],
          side = sx[x],
          dx = L[x],
          fall = fade[x]
        const d = dx + side * (0.25 + 0.38 * v)
        const ry = (slope + 0.18 - v * 0.29) * 0.81
        const spec = 1 / (1 + pow4((d * d + ry * ry) * 26))
        const scatter = 1 / (1 + dx * dx * 16 + slope * slope * 2)
        const flash = 1 / (1 + pow4((d * d + ry * ry) * 76))
        const horizonHaze = 1 / (1 + v * 11)
        const wave = max(0, min(1, 0.48 - slope * 0.64 + side * 0.12))
        const strength = (wave * wave * fall * (0.76 + 0.24 * scatter)) / (1 + v * 0.42)
        const sparkle = (spec * 0.64 + flash * 0.85) / (1 + 0.55 * v)
        const white = pow4(wave) * scatter
        const r = 2 + sparkle * 151 + white * 34 + horizonHaze * 26 * fall
        const g = 14 + sparkle * 184 + strength * 112 + white * 18 + horizonHaze * 132 * fall
        const b = 23 + sparkle * 172 + strength * 128 + white * 16 + horizonHaze * 137 * fall
        for (let k = last + 1; k <= y; k++) {
          const index = (k * w + x) * 4
          data[index] = r
          data[index + 1] = g
          data[index + 2] = b
          data[index + 3] = 255
        }
      }
    }
    ctx.putImageData(pixels, 0, top)
  }
}

// The sky stays on its own surface. Every frame recomputes only the moving
// ocean, a breathing horizon light and a sparse meteor trail.
export function seascape(ctx: Pen, back: Pen, w: number, h: number, portrait: boolean) {
  sky(back, w, h, portrait)
  const water = surface(ctx, w, h, portrait)
  const { cx, horizon, radius: r } = layout(w, h, portrait)
  const light = ctx.createRadialGradient(cx, horizon, 0, cx, horizon, r * 1.6)
  light.addColorStop(0, '#ccffff')
  light.addColorStop(0.19, '#43fffc88')
  light.addColorStop(1, '#007b8a00')
  return (time: number) => {
    ctx.drawImage(back.canvas, 0, 0, w, Math.ceil(horizon), 0, 0, w, Math.ceil(horizon))
    water(time)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = light
    ctx.globalAlpha = 0.27 + 0.145 * sin(time * 1.32) + 0.046 * sin(time * 2.11)
    ctx.fillRect(cx - r * 1.6, horizon - r * 1.6, r * 3.2, r * 3.2)
    const f = ((time + 10.4) % 12.5) / 2.1
    if (f < 1) {
      const x = cx - (0.71 + f * 2.28) * r,
        y = horizon - (2.47 - f * 0.99) * r
      const streak = ctx.createLinearGradient(x, y, x + r * 0.98, y - 0.42 * r)
      streak.addColorStop(0, '#ddffff')
      streak.addColorStop(0.085, '#a0f8ff99')
      streak.addColorStop(1, '#60f3ff00')
      ctx.globalAlpha = sin(f * Math.PI) ** 2 * 0.95
      ctx.strokeStyle = streak
      ctx.lineWidth = 1.12
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + r * 0.98, y - 0.42 * r)
      ctx.stroke()
    }
    ctx.restore()
  }
}
