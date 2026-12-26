import { initProof } from './demos.ts'
import { initFooter } from './footer-dots.ts'
function light(color: string) {
  return color
    .match(/\d+/g)!
    .slice(0, 3)
    .reduce((s, n, i) => {
      const c = Number(n) / 255
      return s + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    }, 0)
}
function hero() {
  const study = document.querySelector<HTMLElement>('.study')
  if (!study) return
  const steps = study.querySelector<HTMLElement>('.study-steps')!,
    component = study.querySelector<HTMLElement>('.component')!,
    inspect = study.querySelector<HTMLButtonElement>('#inspect')!,
    reset = study.querySelector<HTMLButtonElement>('[data-view="0"]')!,
    target = component.querySelector('a')!,
    output = component.querySelector('output')!
  study.onclick = (e) => {
    const button = (e.target as Element).closest('button')
    if (!button) return
    if (button.hasAttribute('data-width')) {
      component.classList.toggle('wide', button.dataset.width === '1')
      for (const option of component.querySelectorAll('button'))
        option.setAttribute('aria-pressed', String(option === button))
      return
    }
    const step = Number(button.dataset.view ?? 1)
    study.classList.toggle('design', step === 1)
    study.classList.toggle('previewing', step >= 2)
    steps.hidden = reset.hidden = step === 0
    inspect.hidden = step !== 0
    component.hidden = step < 2
    for (const option of steps.querySelectorAll<HTMLButtonElement>('button'))
      option.setAttribute('aria-pressed', String(Number(option.dataset.view) === step))
    target.classList.toggle('focusLook', step === 3)
    if (step === 3) {
      const style = getComputedStyle(target)
      const contrast = (light(style.color) + 0.05) / (light(style.backgroundColor) + 0.05)
      output.textContent = 'Button contrast ' + contrast.toFixed(2) + ':1'
    } else output.textContent = ''
    if (button === inspect) steps.querySelector('button')!.focus({ preventScroll: true })
    if (button === reset) inspect.focus({ preventScroll: true })
  }
}
let lifecycle = new AbortController(),
  seq = 0,
  menuOpen = false
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)
const clean = (url: URL) => url.pathname.replace(/\/$/, '') || '/'
let current = clean(new URL(location.href))
history.scrollRestoration = 'manual'
history.replaceState({ y: scrollY }, '')
function menu(open: boolean) {
  const panel = $('#menu'),
    button = $('.menuBtn')
  if (!panel || !button) return
  menuOpen = open
  for (const n of document.querySelectorAll<HTMLElement>(
    'body>header,body>main,body>footer,body>.end,body>.skip',
  ))
    n.inert = open
  document.body.style.overflow = open ? 'hidden' : ''
  panel.classList.toggle('open', open)
  button.setAttribute('aria-expanded', String(open))
  ;(open ? $('.close') : button)?.focus({ preventScroll: true })
}
function filter() {
  const val = new URLSearchParams(location.search).get('filter')
  const f = ['Web', 'Apps', 'Experiments'].includes(val || '') ? val : 'All'
  document.querySelectorAll<HTMLElement>('[data-filter]').forEach((a) => {
    if (a.dataset.filter === f) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  })
  document
    .querySelectorAll<HTMLElement>('[data-tag]')
    .forEach((el) => (el.hidden = f !== 'All' && el.dataset.tag !== f))
}
function stages() {
  const target =
    document.getElementById(location.hash.slice(1))?.closest('.stages article') || $('.stages article')
  if (!target) return
  document.querySelectorAll('.stages nav a').forEach((a) => {
    if (a.getAttribute('href') === '#' + target.id) a.setAttribute('aria-current', 'step')
    else a.removeAttribute('aria-current')
  })
  document.querySelectorAll<HTMLElement>('.stages article').forEach((a) => (a.hidden = a !== target))
  const b = $('#copyChecks')!
  b.onclick = async () => {
    const out = b.nextElementSibling!,
      list = $('#checks')!
    try {
      await navigator.clipboard.writeText([...list.children].map((c) => c.textContent).join('\n'))
      out.textContent = 'Checklist copied.'
    } catch {
      getSelection()?.selectAllChildren(list)
      out.textContent = 'Checklist selected. Use Copy.'
    }
  }
}
async function start(apply = true) {
  const signal = lifecycle.signal
  hero()
  initProof(signal)
  initFooter(signal)
  filter()
  stages()
  const sea = $('.moon-sea')
  if (sea) {
    const load = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        load.disconnect()
        void import('./tide.ts')
          .then(({ observeSea }) => {
            if (!signal.aborted) observeSea(sea, signal)
          })
          .catch(() => {
            /* CSS still */
          })
      },
      { rootMargin: '560px 0px' },
    )
    load.observe(sea)
    signal.addEventListener('abort', () => load.disconnect(), { once: true })
  }
  if ($('#builder')) {
    try {
      const [{ builder }, settings] = await Promise.all([
        import('./builder.ts'),
        fetch('/settings.json', { signal }).then((r) => r.json()),
      ])
      if (!signal.aborted) builder(settings, apply, signal)
    } catch {
      if (!signal.aborted)
        $('#builder')!.innerHTML =
          '<p role="alert">Couldn’t load the editor. <a href="' +
          current +
          '" class="under">Try again</a></p>'
    }
  }
  if (current === '/labs/2057') {
    try {
      const m = await import('./director.ts')
      if (!signal.aborted) m.start(signal)
    } catch {
      if (!signal.aborted) document.body.classList.add('fallback')
    }
  }
}
function save() {
  history.replaceState({ ...history.state, y: scrollY }, '')
}
let lastScroll = 0,
  lastWritten = 0
window.addEventListener('scroll', () => {
  if (!lastScroll)
    lastScroll = requestAnimationFrame(() => {
      lastScroll = 0
      if (
        !menuOpen &&
        !document.body.hasAttribute('aria-busy') &&
        performance.now() - lastWritten > 380
      ) {
        save()
        lastWritten = performance.now()
      }
    })
})
async function go(u: URL, pop = false) {
  const ticket = ++seq,
    targetY = pop ? history.state?.y || 0 : 0
  if (!pop) save()
  document.body.setAttribute('aria-busy', 'true')
  try {
    const res = await fetch(u.pathname)
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html')
    if (!doc.body.dataset.path) throw Error()
    if (ticket !== seq) return
    lifecycle.abort()
    lifecycle = new AbortController()
    if (!pop) {
      if (menuOpen) history.replaceState({ y: 0 }, '', u)
      else history.pushState({ y: 0 }, '', u)
    }
    menuOpen = false
    current = clean(u)
    document.title = doc.title
    const description = $('meta[name=description]')!
    description.setAttribute(
      'content',
      doc.querySelector('meta[name=description]')!.getAttribute('content')!,
    )
    $('link[rel=canonical]')?.remove()
    const canonical = doc.querySelector('link[rel=canonical]')
    if (canonical) document.head.append(canonical)
    if (u.pathname.startsWith('/labs') && !document.querySelector('link[href="/assets/labs.css"]')) {
      const sheet = doc.querySelector('link[href="/assets/labs.css"]')
      if (sheet) document.head.append(sheet)
    }
    document.body.replaceWith(doc.body)
    await start(!pop)
    if (ticket !== seq) return
    $('main')?.focus({ preventScroll: true })
    if (!pop && u.hash) document.getElementById(u.hash.slice(1))?.scrollIntoView()
    else scrollTo(0, targetY)
  } catch {
    if (ticket !== seq) return
    const failure = document.createElement('div')
    failure.className = 'failure'
    failure.setAttribute('role', 'alert')
    failure.innerHTML =
      'Page unavailable. Your work is still here. <button>Retry</button> <button>Dismiss</button>'
    document.body.append(failure)
    failure.querySelector('button')!.onclick = () => {
      failure.remove()
      go(u, pop)
    }
    ;(failure.lastElementChild as HTMLElement).onclick = () => failure.remove()
  } finally {
    if (ticket === seq) document.body.removeAttribute('aria-busy')
  }
}
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
  if (
    !a ||
    a.target ||
    a.download ||
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey ||
    e.button
  )
    return
  const u = new URL(a.href)
  if (u.origin !== location.origin) return
  e.preventDefault()
  if (a.matches('.menuBtn')) {
    save()
    history.pushState({ menu: true, y: scrollY }, '')
    menu(true)
    return
  }
  if (a.matches('.close')) {
    history.back()
    return
  }
  if (a.hasAttribute('data-filter')) {
    save()
    history.pushState({ y: scrollY }, '', u)
    filter()
    return
  }
  if (clean(u) === current && u.hash && !menuOpen) {
    save()
    history.pushState({ y: scrollY }, '', u)
    stages()
    const target = document.getElementById(u.hash.slice(1))
    target?.scrollIntoView()
    target?.focus({ preventScroll: true })
    return
  }
  go(u)
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) history.back()
  if (e.key === ' ' && document.activeElement?.matches('.menuBtn')) {
    e.preventDefault()
    $<HTMLAnchorElement>('.menuBtn')?.click()
  }
})
window.addEventListener('popstate', () => {
  if (menuOpen || history.state?.menu) {
    menu(!!history.state?.menu)
    return
  }
  if (current === clean(new URL(location.href))) {
    if (current === '/labs/2057') return
    filter()
    stages()
    scrollTo(0, history.state?.y || 0)
    return
  }
  go(new URL(location.href), true)
})
start()
