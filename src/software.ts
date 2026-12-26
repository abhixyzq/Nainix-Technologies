import { clamp, ease, pose, random } from './scene.ts'
import type { Shot } from './scene.ts'
import type { parts } from './scope.ts'
import { dots } from './brand.ts'
import { projects } from './content.ts'
type Point = [number, number]
type Paint = string | CanvasGradient
const { PI, sin, cos, abs, exp, pow } = Math,
  tau = 2 * PI
// The fallback uses local 3D coordinates, a pinhole projection and a scanline mirror.
export function software(
  canvas: HTMLCanvasElement,
  scope: ReturnType<typeof parts>,
  buffer: HTMLCanvasElement,
) {
  const c = canvas.getContext('2d')!,
    b = buffer.getContext('2d')!
  if (!c || !b) throw Error('No 2D context')
  const rng = random(2057)
  const seeds = Array.from({ length: 1450 }, () => [rng(), rng(), rng(), rng()])
  let w = 0,
    h = 0,
    u = 0,
    x = 0,
    y = 0,
    sea = 0,
    t = 0,
    light = 0,
    rough = 0,
    orbit = 0,
    small = false
  const ice = '#8cffff',
    silver = '#c1e4e7',
    dark = '#041419'
  function resize() {
    w = canvas.width = buffer.width = canvas.clientWidth
    h = canvas.height = buffer.height = canvas.clientHeight
    small = w <= 800 && h > w
    x = w * (small ? 0.5 : 0.704)
    y = h * (small ? 0.263 : 0.48)
    u = Math.min(h * (small ? 0.203 : 0.37), w * (small ? 0.47 : 0.32))
  }
  resize()
  function gradient(
    ctx: CanvasRenderingContext2D,
    a: number,
    z: number,
    endX: number,
    endY: number,
    colors: string[],
  ) {
    const g = ctx.createLinearGradient(a, z, endX, endY)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function glow(px: number, py: number, r: number, color: string) {
    const g = c.createRadialGradient(px, py, 0, px, py, r)
    g.addColorStop(0, color)
    g.addColorStop(1, '#007b8a00')
    c.fillStyle = g
    c.fillRect(px - r, py - r, 2 * r, 2 * r)
  }
  function line(points: Point[], stroke: Paint, width = 1, fill?: Paint) {
    c.beginPath()
    points.forEach(([a, z], i) => (i ? c.lineTo(a, z) : c.moveTo(a, z)))
    if (fill) {
      c.closePath()
      c.fillStyle = fill
      c.fill()
    }
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
  function ring(
    px: number,
    py: number,
    r: number,
    ry: number,
    color: Paint,
    width = 1,
    rotation = 0,
    fill?: Paint,
  ) {
    c.beginPath()
    c.ellipse(px, py, abs(r), abs(ry), rotation, 0, tau)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
  }
  function droplet(px: number, py: number, r: number) {
    const g = c.createRadialGradient(px - r * 0.3, py - r * 0.4, 0, px, py, r)
    g.addColorStop(0, 'white')
    g.addColorStop(0.21, '#b6eff3')
    g.addColorStop(0.67, '#0b3546')
    g.addColorStop(1, '#63bfc9')
    ring(px, py, r, r * 1.16, '#cff', 0.7, 0, g)
  }
  function plate(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    size: number,
    lift: number,
    turn: number,
    age: number,
    point: Point,
  ) {
    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(0.175)
    ctx.scale(size, size)
    const yaw = turn + 0.28
    ctx.transform(Math.cos(yaw), -0.035, -0.055, 0.96, 0, 0)
    const dx = 0.19 * sin(yaw)
    function rect(n: number, r: number, off: number, color: Paint, edge?: string) {
      ctx.beginPath()
      ctx.roundRect(-n / 2 + dx * off, -n / 2 + 0.043 * off, n, n, r)
      ctx.fillStyle = color
      ctx.fill()
      if (edge) {
        ctx.strokeStyle = edge
        ctx.lineWidth = 0.004
        ctx.stroke()
      }
    }
    const rim = gradient(ctx, -0.5, 0.1, 0.57, 0.2, [
      '#ccf6fa',
      '#25363b',
      '#07202a',
      '#26444e',
      '#82d8de',
      '#1a252c',
      '#070f15',
      '#45757f',
    ])
    for (let i = 12; i >= 0; i--) rect(1, 0.237, i / 12, rim)
    rect(1, 0.237, 0, '#182329', '#a9e0ea')
    rect(0.97, 0.22, 0, '#081114', '#44585e')
    const a = light + 0.23 * sin(t * 0.57)
    rect(
      0.92,
      0.197,
      0,
      gradient(ctx, -0.6 * cos(a), -0.6 * sin(a), 0.6 * cos(a), 0.6 * sin(a), [
        '#6a8792',
        '#e0edef',
        '#fcffff',
        '#b7c5ce',
        '#e2e7ea',
        '#79929e',
      ]),
      '#fbffff',
    )
    if (rough > 0) {
      ctx.globalAlpha *= rough * 0.37
      rect(0.91, 0.195, 0, '#a5bdc6')
      ctx.globalAlpha /= rough * 0.37
    }
    if (age >= 0 && age < 2) {
      ctx.save()
      ctx.clip()
      ctx.beginPath()
      ctx.arc((point[0] * w - px) / size, (point[1] * h - py) / size, age * 0.68, 0, tau)
      ctx.strokeStyle = 'rgba(5,68,76,' + 0.36 * exp(-age * 2) + ')'
      ctx.lineWidth = 0.018
      ctx.stroke()
      ctx.restore()
    }
    dots.forEach(([cx, cy], i) => {
      const ox = (cx - 256) / 375,
        oy = (cy - 256) / 375,
        f = pose(lift, i)
      const ax = ox - f * (0.107 + dx),
        ay = oy - 0.085 * f
      function disc(sx: number, sy: number, r: number, paint: Paint, edge: string) {
        ctx.beginPath()
        ctx.arc(sx, sy, r, 0, tau)
        ctx.fillStyle = paint
        ctx.fill()
        ctx.lineWidth = 0.004
        ctx.strokeStyle = edge
        ctx.stroke()
      }
      disc(ox, oy, 0.12, '#092b33', '#e2f9ff')
      if (f > 0.01) disc(ox, oy, 0.108, '#005666', '#88f3fa')
      disc(ax, ay + 0.006 + f * 0.014, 0.119, '#0c1216', '#7f9da4')
      disc(
        ax,
        ay,
        0.119,
        gradient(ctx, ax - 0.04, ay - 0.12, ax + 0.06, ay + 0.1, [
          '#354044',
          '#111719',
          '#020507',
          '#142328',
        ]),
        '#0a0e11',
      )
    })
    ctx.restore()
  }
  function ocean(s: Shot, p: number, god: boolean) {
    const fall = ease((p - 1.12) / 0.68),
      intro = !god && !s.reduced && p < 0.52,
      make = intro ? ease((t - 0.24) / 2.42) : 1
    const reveal = intro ? ease((t - 1.35) / 1.53) : 1
    const motion = god ? ((t % 5) + 5) % 5 : s.time - s.wake
    const power = god ? s.params[4] : 1
    sea = y + u * (0.34 - fall * 2.1)
    const py = sea - u * (0.641 + 0.017 * sin(0.93 * t)),
      size = u * 0.94
    c.fillStyle = gradient(c, 0, sea - 1.9 * u, 0, sea, [
      '#01090f',
      '#061624',
      '#0d3240',
      '#208394',
      '#cff7fa',
    ])
    c.fillRect(0, 0, w, Math.max(0, sea))
    glow(x, sea, u * 1.6, '#9ef4fa96')
    for (let i = 0; i < 410; i++) {
      const [j, k, r] = seeds[i]
      c.fillStyle = 'rgba(203,252,255,' + 0.55 * r + ')'
      c.fillRect(w * j, k * sea, r * 1.6, r * 1.6)
    }
    c.fillStyle = gradient(c, 0, sea, 0, sea + 1.1 * u, ['#2a7684', '#034050', '#082531', '#020e18'])
    c.fillRect(0, sea, w, h - sea)
    glow(x, sea, u * 0.84, '#1aabaf61')
    b.clearRect(0, 0, w, h)
    b.globalAlpha = reveal
    plate(b, x, py, size, motion + 0.85 * (1 - ease((p - 1.02) / 0.32)), orbit, 10, s.point)
    for (let i = 0; i < 1.24 * u; i += 2) {
      const distortion =
        (sin(i * 0.21 + t) + sin(i * 0.46 - t * 0.75) + cos(i * 0.073 + t * 1.7)) *
        (1 + i * 0.025) *
        power
      const sy = sea - i * 0.96 + distortion * 0.5
      if (sy < 0) continue
      c.globalAlpha = clamp(0.83 - (i / u) * 0.72 + 0.095 * sin(i * 0.45 - t))
      c.drawImage(buffer, 0, sy, w, 2, distortion, sea + i, w, 2.1)
    }
    c.globalAlpha = 1
    for (let i = 0; i < 740; i++) {
      const [j, k, r, a] = seeds[i],
        d = k * k * 1.1 * u,
        px = j * w
      const py2 = sea + d + power * 2 * sin(r * 12 + t + j * 13)
      c.fillStyle = 'rgba(133,234,247,' + (1 - k) * a * 0.35 + ')'
      c.fillRect(px, py2, 2 + r * u * 0.085, 0.6 + a)
    }
    for (let i = 0; i < 9; i++) {
      const r = ((((i + t * 0.46) % 9) + 9) % 9) / 9
      ring(
        x,
        sea + u * 0.119,
        r * u * 1.46,
        r * u * 0.19,
        'rgba(116,242,245,' + 0.3 * (1 - r) * power + ')',
        0.9,
      )
    }
    c.globalAlpha = reveal
    plate(c, x, py, size, motion, orbit, s.time - s.press, s.point)
    c.globalAlpha = 1
    if (intro && t < 3.1) {
      if (t < 1.65) {
        const end = py - u * (1 - ease(t)) * 0.72
        line(
          [
            [x, 0],
            [x, end],
          ],
          '#e6ffff',
          1,
        )
        droplet(x, end, u * 0.046)
      }
      for (let i = 0; i < 900; i++) {
        const [j, k, r, a] = seeds[i],
          theta = ((i % 4) * PI) / 2 + 0.175,
          approach = ease((make - k * 0.21) * 1.87),
          scatter = ease((make - 0.48 - a * 0.11) * 2.7)
        const angle = theta + (1 - approach) * 2.43
        const d = 0.227 + (1 - approach) * (r * 1.5 + 0.38)
        c.fillStyle = 'rgba(232,255,255,' + (1 - reveal * 0.94) + ')'
        c.fillRect(
          x + u * ((1 - scatter) * sin(angle) * d + scatter * (j - 0.5) * 0.84),
          py + u * ((1 - scatter) * -cos(angle) * d + scatter * (r - 0.5) * 0.84),
          1 + a,
          1 + a,
        )
      }
    }
    if (god) {
      const n = seeds.length * s.params[5],
        g = s.params[0]
      for (let i = 0; i < n; i++) {
        const [j, k, r] = seeds[i],
          ang = t * (0.35 + k * 0.53) + j * tau
        const rad = u * (0.6 + r * 0.38) * exp(-Math.max(0, g - 1) * 0.63 * (1 - cos(t)))
        c.fillStyle = 'rgba(185,251,255,' + (0.3 + 0.7 * r) + ')'
        c.fillRect(
          x + cos(ang) * rad,
          py + sin(ang) * rad * 0.82 + g * 0.18 * u * sin(ang * 2) ** 2,
          1 + k * 2,
          1 + k * 2,
        )
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = (((t + i * 0.72) % 3.6) + 3.6) % 3.6,
        px = x + cos(4 * i) * u * 0.82,
        yy = sea + (0.12 + sin(i * 4) * 0.08) * u
      droplet(px, yy - (u * 0.39 * a) / 3.6, u * 0.016 * sin((a / 3.6) * PI))
      ring(px, yy, u * 0.079 * a, u * 0.014 * a, 'rgba(165,248,248,' + (0.54 - a * 0.14) + ')')
    }
    if (p > 1.1) {
      droplet(x, sea - (1 - fall) * u, u * 0.045)
      ring(x, sea, fall * u * 2, fall * u * 2, '#b9f4ff70', 3)
    }
  }
  function city(s: Shot, p: number) {
    const shift = (2 - p) * u * 1.8
    c.fillStyle = gradient(c, 0, 0, 0, h, ['#007a8b', '#052c3a', '#010a16'])
    c.fillRect(0, 0, w, h)
    glow(x, y, u * 1.34, '#62e1e689')
    const dx = sin(0.22 * t) * 0.12
    for (let i = 0; i < 160; i++) {
      const [j, k, r, a] = seeds[(i + s.district * 131) % seeds.length],
        side = i % 2 ? 1 : -1,
        d = pow(i / 160, 2.5),
        scale = 0.24 + d * 1.68
      const px = x + u * scale * ((i % 4 < 2 ? -1 : 1) * (0.58 + j * 2.15) + dx)
      const z = y + shift + side * u * scale * (0.12 + r * 0.91),
        bw = u * scale * (0.04 + k * 0.17)
      const bottom = z + side * h
      c.globalAlpha = (0.34 + 0.66 * d) * ease((p - 1.4) / 0.32)
      const base = gradient(c, px, z, px + bw, z, ['#04222f', '#0e3a49', '#0a2530'])
      line(
        [
          [px, bottom],
          [px, z],
          [px + bw, z],
          [px + bw, bottom],
        ],
        '#32848e',
        0.4,
        base,
      )
      const adj = px < x ? 1 : -1,
        front = px < x ? px + bw : px
      line(
        [
          [front, z],
          [front + bw * 0.29 * adj, z - side * bw * 0.28],
          [front + bw * 0.29 * adj, bottom],
          [front, bottom],
        ],
        '#184650',
        0.6,
        '#126476',
      )
      for (let j = 0; j < 27; j++) {
        c.fillStyle = (j + i) % 4 ? '#439198' : '#bbffff'
        if ((j + i) % 3)
          c.fillRect(
            px + bw * 0.09,
            z + side * (0.04 + 0.034 * j) * scale * u,
            bw * (0.15 + 0.51 * a),
            1.2 * d + 0.52,
          )
      }
    }
    c.globalAlpha = ease((p - 1.4) / 0.32)
    const horizon = y + shift
    for (const dir of [-1, 1])
      line(
        [
          [x + dir * u * 0.026, horizon],
          [x + dir * u * 0.49, h + 40],
        ],
        ice,
        2,
      )
    for (let i = 0; i < 39; i++) {
      const f = pow(i / 39, 2.4),
        v = horizon + f * h * 0.68,
        r = u * (0.026 + f * 0.56)
      line(
        [
          [x - r, v],
          [x + r, v],
        ],
        '#83ffff80',
      )
    }
    for (let i = 0; i <= s.district; i++)
      ring(x, horizon, u * (0.08 + i * 0.056), u * (0.08 + i * 0.056), '#9bffffa8', 1.5)
  }
  function geometry(s: Shot, p: number) {
    c.fillStyle = '#020e17'
    c.fillRect(0, 0, w, h)
    glow(x, y, u * 1.8, '#0a78897d')
    for (const [j, k, r] of seeds) {
      c.fillStyle = 'rgba(168,228,232,' + 0.62 * r + ')'
      c.fillRect(j * w, k * h, r * 1.65, r * 1.65)
    }
    const a = t * 0.17,
      angle = 0.53 + sin(a) * 0.48
    function proj(ax: number, ay: number, az: number): Point {
      const depth = az * cos(angle) - ax * sin(angle),
        f = (u * 0.27 * 5) / (5 - depth)
      return [x + f * (ax * cos(angle) + az * sin(angle)), y + f * (ay + depth * 0.38)]
    }
    function block(ax: number, ay: number, az: number, bw: number, bh: number, bd: number) {
      const corners = (e: number) => [
        proj(ax - bw, e, az - bd),
        proj(ax + bw, e, az - bd),
        proj(ax + bw, e, az + bd),
        proj(ax - bw, e, az + bd),
      ]
      const top = corners(ay),
        bt = corners(ay + bh)
      line([top[1], top[2], bt[2], bt[1]], '#69cdda', 1, '#0c4358')
      line([top[2], top[3], bt[3], bt[2]], '#69cdda', 1, '#136179')
      line(top, '#d0ffff', 1, '#8fbfc9')
    }
    if (p < 3.5) {
      const align = ease((p - 2.61) / 0.38)
      droplet(x, y, u * 0.35)
      for (let i = 0; i < 3; i++) {
        const radius = u * (0.56 + i * 0.13)
        const b = sin(0.44 * t + i + s.orbit)
        ring(x, y, radius, radius * (0.6 + 0.32 * b), i === 1 ? ice : silver, u * 0.025, b)
        for (let j = 0; j < 12; j++) {
          const phase = (j * tau) / 12 + t * 0.16
          droplet(
            x + radius * (cos(phase) * cos(b) - sin(phase) * sin(b) * (0.6 + 0.32 * b)),
            y + radius * (cos(phase) * sin(b) + sin(phase) * cos(b) * (0.6 + 0.32 * b)),
            u * 0.019,
          )
        }
      }
      if (align > 0.001) plate(c, x, y, u * 0.69 * align, p * 1.56 + s.orbit, s.orbit, 10, s.point)
      const k = clamp((s.time - s.signal) / 2.4) * tau
      droplet(x + sin(k) * u * 0.72, y + cos(k) * u * 0.72, u * 0.055)
    } else if (p < 4.5) {
      const idx = projects[s.world].id
      ring(x, y, u * 0.9, u * 0.28, '#4ea6b5', 1.3, -0.17)
      for (let i = 0; i < 5; i++)
        if (i !== s.world)
          droplet(x + cos((i * tau) / 5 + a) * u * 0.91, y + sin((i * tau) / 5 + a) * u * 0.29, u * 0.04)
      if (idx === 'lazypu') {
        for (let j = 1; j >= -1; j--) {
          block(j * 1.39, 0.36, 0, 0.62, 0.14, 0.9)
          for (let i = -1; i <= 1; i++) block(j * 1.39 + i * 0.39, -0.68, 0.74, 0.06, 1.04, 0.06)
          block(j * 1.39, -0.82, 0, 0.65, 0.18, 0.94)
        }
      }
      if (idx === 'vishuddham') {
        for (let i = 0; i < 5; i++) block(0, 0.84 - 0.16 * i, 0, 1.75 - i * 0.15, 0.17, 1.75 - i * 0.15)
        for (let j = -1; j <= 1; j++) {
          const r = 0.101 * u,
            yy = y - u * (j ? 0.22 : 0.44),
            xx = x + j * u * 0.27
          c.fillStyle = gradient(c, xx - r, 0, xx + r, 0, ['#10323d', '#d6f7fa', '#497783', '#102330'])
          c.fillRect(xx - r, yy, 2 * r, y - yy + u * 0.07)
          ring(xx, yy, r, r * 0.3, ice, 2, 0, dark)
        }
      }
      if (idx === 'rain') {
        for (let i = 0; i < 12; i++) {
          const k = a + (i * tau) / 12
          const pt = (r: number, b: number): Point => [x + cos(b) * u * r, y + sin(b) * u * r]
          line(
            [pt(0.58, k), pt(0.58, k + 0.52), pt(0.23, k + 1), pt(0.23, k + 0.48)],
            ice,
            1,
            i % 2 ? '#426775' : '#77b5c4',
          )
        }
        for (let i = 0; i < 58; i++)
          line(
            [
              [x + u * (i * 0.022 - 0.64), y + u * 0.81],
              [x + u * (i * 0.022 - 0.64), y + u * (0.81 - seeds[i][2] * 0.18)],
            ],
            i / 58 < (t / 5) % 1 ? ice : '#3b8794',
            3,
          )
      }
      if (idx === 'dynamiccampus')
        for (let i = 0; i < 8; i++) {
          const k = (i * PI) / 4
          block(sin(k) * 1.64, -0.52, cos(k) * 1.64, 0.35, 0.94, 0.35)
          block(sin(k) * 1.64, -0.66, cos(k) * 1.64, 0.4, 0.14, 0.4)
        }
      if (idx === 'nainixmarketplace')
        for (let i = 0; i < 11; i++) {
          const z = (i % 2) * 0.65,
            k = -1.76 + i * 0.32
          line(
            [proj(-1, k, z), proj(1, k, z), proj(1, k + 0.32, 0.65 - z), proj(-1, k + 0.32, 0.65 - z)],
            ice,
            1,
            i % 2 ? '#81a8b3' : '#daf4f7',
          )
          line([proj(-0.78, k + 0.16, 0.32), proj(0.14, k + 0.16, 0.32)], dark, 3)
        }
    } else if (p < 5.5) {
      const n = Math.min(scope.units, 8)
      if (scope.data)
        for (let i = 0; i < 12; i++)
          line([proj(-1.5 + i * 0.25, n * 0.15 + 0.65, 1.4), proj(-1.29 + i * 0.25, n * 0.15, 1.4)], ice)
      for (let i = 0; i <= n; i++) block(0, n * 0.15 - i * 0.3, 0, 1.4, 0.09, 1.4)
      if (scope.access)
        for (const k of [-1, 1])
          for (const l of [-1, 1])
            line(
              [proj(k * 1.5, -n * 0.15 - 0.26, l * 1.5), proj(k * 1.5, n * 0.15 + 0.22, l * 1.5)],
              ice,
              2,
            )
      if (scope.support) ring(x, y, u * 0.95, u * 0.48, ice, 1, -0.26)
    } else {
      const end = ease((p - 5.54) / 0.45)
      for (let i = 0; i < 18; i++)
        ring(
          x,
          y,
          u * (1 - end) * (0.62 + i * 0.01),
          u * (1 - end) * (0.42 - i * 0.018),
          i % 2 ? silver : ice,
          1.45,
          0.17 + i * 0.053,
        )
      c.fillStyle = 'rgba(248,249,246,' + end + ')'
      c.fillRect(0, 0, w, h)
      droplet(x, y, 0.075 * u)
    }
  }
  function draw(s: Shot) {
    const p = s.god ? 1 : s.progress
    t = s.god ? s.play : s.reduced ? 4 : s.time
    light = s.god ? (s.params[3] * PI) / 180 : 0.77
    orbit = s.god ? (s.params[6] * PI) / 240 : 0
    rough = s.god ? s.params[2] : 0.18
    if (p < 1.72) ocean(s, p, s.god)
    if (p > 1.4 && p < 2.6) {
      c.globalAlpha = ease((p - 1.4) / 0.32)
      city(s, p)
      c.globalAlpha = 1
    }
    if (p >= 2.6) geometry(s, p)
    if (!s.reduced && !s.god) {
      const f = Math.min(...[2.6, 3.5, 4.5, 5.5].map((v) => Math.abs(p - v)))
      if (f < 0.17) {
        c.globalAlpha = 1 - ease(f / 0.17)
        c.fillStyle = '#031016'
        c.fillRect(0, 0, w, h)
        glow(x, y, u, '#0b627077')
        c.globalAlpha = 1
      }
    }
  }
  return {
    draw,
    resize,
    dispose() {
      buffer.width = buffer.height = 0
    },
  }
}
