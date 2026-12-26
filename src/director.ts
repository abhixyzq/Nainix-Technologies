import { chapters, clamp, sliders } from './scene.ts'
import type { Shot } from './scene.ts'
import { services, service, projects } from './content.ts'
import { draft, parts } from './scope.ts'
import { oceanSound } from './sound.ts'
let lastWorld = 0,
  lastDistrict = 0,
  lastOrbit = 0
export function start(signal: AbortSignal) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
  const body = document.body,
    canvas = get<HTMLCanvasElement>('gl'),
    modal = get<HTMLDialogElement>('god')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const defaults = () => sliders.map((a) => Number(a[3]))
  const state: Shot = {
    time: 0,
    progress: 0,
    wake: 0,
    press: -10,
    signal: -10,
    point: [0, 0],
    orbit: lastOrbit,
    world: lastWorld,
    district: lastDistrict,
    god: false,
    play: 0,
    reduced: media.matches,
    paused: false,
    params: defaults(),
  }
  const item = parts(draft)
  get('scopeText').textContent = [
    service(draft.service)!.name,
    item.units ? service(draft.service)!.unit + ' · ' + item.units : 'Starting plan',
    ...draft.options,
  ].join(' / ')
  let audio: ReturnType<typeof oceanSound> | undefined,
    sound = false,
    chapter = -1,
    frame = 0,
    last = 0,
    dirty = true,
    playing = true
  let render: Awaited<ReturnType<(typeof import('./renderer.ts'))['create']>> | undefined
  const sections = chapters.map((id) => get(id)),
    jump = get<HTMLSelectElement>('jump')
  let top: number[] = []
  const measure = () => {
    top = sections.map((el) => el.offsetTop)
    dirty = true
    render?.resize()
  }
  measure()
  window.addEventListener('resize', measure, { signal })
  document.fonts.ready.then(() => {
    if (!signal.aborted) measure()
  })
  function scroll() {
    const y = scrollY + 1
    let index = 0
    while (index < 6 && y >= top[index + 1]) index++
    const p = index + clamp((y - top[index]) / (top[index + 1] - top[index] || 1))
    const next = Math.round(p)
    state.progress = state.reduced ? next : p
    body.classList.toggle('paperEnd', p > 5.74 && !state.god)
    if (next !== chapter) {
      if (next === 1 && chapter !== 1) state.wake = state.time
      chapter = next
      jump.value = String(next)
      get('next').textContent = next === 6 ? 'Replay ↑' : 'Next ↓'
    }
    dirty = true
  }
  function navigate(i: number) {
    if (i === 0) {
      state.time = 0
      state.wake = 0
      state.paused = false
      state.signal = -10
      state.press = -10
      get('pause').textContent = 'Pause'
      get('pause').setAttribute('aria-pressed', 'false')
    }
    scrollTo({ top: top[i], behavior: 'instant' })
    history.replaceState({ ...history.state, y: top[i] }, '', '#' + chapters[i])
    scroll()
  }
  jump.onchange = () => navigate(+jump.value)
  document
    .querySelectorAll<HTMLElement>('[data-jump]')
    .forEach((b) => (b.onclick = () => navigate(+b.dataset.jump!)))
  get('next').onclick = () => navigate((chapter + 1) % 7)
  window.addEventListener('scroll', scroll, { signal, passive: true })
  media.addEventListener(
    'change',
    () => {
      state.reduced = media.matches
      scroll()
    },
    { signal },
  )
  scroll()
  const selected = chapters.indexOf(location.hash.slice(1))
  if (selected > 0)
    requestAnimationFrame(() => {
      if (!signal.aborted && !history.state?.y) navigate(selected)
    })
  const world = get<HTMLSelectElement>('world'),
    dist = get<HTMLSelectElement>('district')
  world.value = String(state.world)
  dist.value = String(state.district)
  const choose = () => {
    state.world = lastWorld = +world.value
    state.district = lastDistrict = +dist.value
    get<HTMLAnchorElement>('worldLink').href = '/work/' + projects[state.world].id
    get('statusWorld').textContent = projects[state.world].status
    get<HTMLAnchorElement>('districtLink').href = '/services/' + services[state.district].id
    dirty = true
  }
  dist.onchange = world.onchange = choose
  choose()
  get('wake').onclick = () => {
    state.wake = state.time
    state.paused = false
    state.reduced = false
    get('pause').textContent = 'Pause'
    get('pause').setAttribute('aria-pressed', 'false')
    audio?.drop()
    dirty = true
  }
  get('signal').onclick = () => {
    if (state.paused) get('pause').click()
    state.signal = state.time
    lastSignal = -1
    audio?.drop()
    dirty = true
  }
  document.querySelectorAll<HTMLElement>('[data-turn]').forEach(
    (b) =>
      (b.onclick = () => {
        lastOrbit = state.orbit = clamp(state.orbit + Number(b.dataset.turn) * 0.24, -1.1, 1.1)
        dirty = true
      }),
  )
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (
        (e.target as Element).closest('button,a,input,select,dialog') ||
        chapter !== 1 ||
        state.reduced
      )
        return
      state.point = [e.clientX / innerWidth, e.clientY / innerHeight]
      state.press = state.time
      audio?.drop()
    },
    { signal },
  )
  get('pause').onclick = () => {
    state.paused = !state.paused
    get('pause').textContent = state.paused ? 'Resume' : 'Pause'
    get('pause').setAttribute('aria-pressed', String(state.paused))
    dirty = true
  }
  get('audio').onclick = () => {
    try {
      audio ??= oceanSound()
      sound = !sound
      audio.set(sound)
      get('audio').setAttribute('aria-pressed', String(sound))
      get('audio').setAttribute('aria-label', sound ? 'Sound on' : 'Sound off')
      get('audio').querySelector('span')!.textContent = sound ? ' Sound on' : ' Sound off'
    } catch {
      get('audio').textContent = 'Audio unavailable'
    }
  }
  const ranges = modal.querySelectorAll('input')
  function set(values: number[]) {
    state.params = values
    dirty = true
    ranges.forEach((r, i) => {
      r.value = String(values[i])
      r.previousElementSibling!.textContent = r.value
    })
  }
  ranges.forEach(
    (r, i) =>
      (r.oninput = () => {
        state.params[i] = Number(r.value)
        r.previousElementSibling!.textContent = r.value
        dirty = true
      }),
  )
  const presets = [
    [0, 0.6, 0.12, 30, 1.3, 0.95, 0],
    [0.45, -1, 0.24, -60, 0.8, 0.7, 22],
    [3, 1.5, 0.68, 75, 2, 1, -36],
  ]
  modal
    .querySelectorAll<HTMLElement>('[data-preset]')
    .forEach((b) => (b.onclick = () => set([...presets[Number(b.dataset.preset)]])))
  get('freeze').onclick = () => {
    playing = !playing
    get('freeze').textContent = playing ? 'Pause' : 'Resume'
  }
  get('restore').onclick = () => {
    set(defaults())
    state.play = 0
    playing = true
    get('freeze').textContent = 'Pause'
  }
  const button = document.querySelector<HTMLButtonElement>('.mode')!
  let old: HTMLElement | null = null
  function open(push = true) {
    if (modal.open || body.classList.contains('fallback')) return
    old = document.activeElement as HTMLElement
    if (push) history.pushState({ ...history.state, god: true }, '')
    modal.showModal()
    state.god = true
    body.classList.remove('paperEnd')
    dirty = true
  }
  function close() {
    if (history.state?.god) history.back()
    else restore()
  }
  function restore() {
    modal.close()
    state.god = false
    scroll()
    ;(old || button).focus({ preventScroll: true })
  }
  modal.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  window.addEventListener(
    'popstate',
    () => {
      if (history.state?.god) open(false)
      else if (modal.open) restore()
    },
    { signal },
  )
  button.onclick = () => open()
  get('quit').onclick = get('leave').onclick = close
  const brand = document.querySelector<HTMLElement>('.filmbar .word')!
  let timer = 0,
    held = false,
    matched = 0
  brand.onpointerdown = () => {
    held = false
    timer = window.setTimeout(() => {
      held = true
      open()
    }, 650)
  }
  brand.onpointerup = brand.onpointercancel = brand.onpointerleave = () => clearTimeout(timer)
  brand.onclick = (e) => {
    if (held) {
      e.preventDefault()
      held = false
    }
  }
  brand.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        (e.target as Element).closest('input,textarea,select,[contenteditable]') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return
      const key = e.key.toUpperCase()
      matched = 'NAINIX'[matched] === key ? matched + 1 : Number(key === 'N')
      if (matched === 6) {
        open()
        matched = 0
      }
    },
    { signal },
  )
  function fail() {
    body.classList.add('fallback')
    if (modal.open) close()
    get('graphicInfo').innerHTML =
      'Static study · <a href="/labs#notes">Engineering notes</a> · <button>Retry 3D</button>'
    get('graphicInfo').querySelector('button')!.onclick = () => load()
    render?.dispose()
    render = undefined
  }
  async function load() {
    try {
      const accelerated = !!canvas.getContext('webgl2', { alpha: false, antialias: true })
      const api = accelerated ? await import('./renderer.ts') : null
      if (signal.aborted) return
      if (api) render = api.create(canvas, item)
      else {
        const fallback = await import('./software.ts')
        if (signal.aborted) return
        render = fallback.software(canvas, item, document.createElement('canvas'))
        canvas.dataset.renderer = 'canvas'
      }
      measure()
      scroll()
      body.classList.remove('fallback')
      body.classList.add('rendered')
    } catch (error) {
      console.warn('2057 graphics', error)
      fail()
    }
  }
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      fail()
    },
    { signal },
  )
  canvas.addEventListener('webglcontextrestored', load, { signal })
  let lastSignal = -1
  function tick(now: number) {
    if (signal.aborted || document.hidden) return
    const dt = last ? Math.min(0.12, (now - last) / 1000) : 0
    last = now
    const moving = state.god ? playing : !state.paused && !state.reduced
    if (state.god) {
      if (playing) state.play += dt * state.params[1]
    } else if (moving) state.time += dt
    if (state.signal >= 0) {
      const step = state.reduced ? 2 : Math.min(2, Math.floor((state.time - state.signal) / 1.2))
      if (step !== lastSignal) {
        get('signalState').textContent = [
          'Enquiry received in this demo',
          'Required fields checked',
          'Draft prepared for human review. Nothing sent.',
        ][step]
        lastSignal = step
      }
    }
    if (dirty || moving) {
      try {
        render?.draw(state, dt)
      } catch (error) {
        console.warn('2057 graphics', error)
        fail()
      }
      dirty = false
    }
    frame = requestAnimationFrame(tick)
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      audio?.set(sound)
      cancelAnimationFrame(frame)
      last = 0
      if (!document.hidden) frame = requestAnimationFrame(tick)
    },
    { signal },
  )
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      audio?.dispose()
      render?.dispose()
      modal.close()
    },
    { once: true },
  )
  void load()
  frame = requestAnimationFrame(tick)
}
