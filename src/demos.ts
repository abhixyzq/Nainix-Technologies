import { icon, logo } from './brand.ts'
import { service } from './content.ts'
const inr = (x: number) => '₹' + x.toLocaleString('en-IN')
const segments = (labels: string[], active: number, key = 'choice') =>
  '<div class="seg">' +
  labels
    .map((n, i) => `<button aria-pressed="${active === i}" data-act="${key + i}">${n}</button>`)
    .join('') +
  '</div>'
const resetButton = `<button class="reset" data-act="reset" aria-label="Reset example" title="Reset example">${icon('reset')}</button>`
const packs = ['250 g', '500 g', '1 kg'],
  prices = [220, 420, 800]
function jar(idx: number) {
  return `<div class="jar" aria-hidden="true"><div class="lid"></div><div class="label"><svg viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.4">${[-60, -30, 0, 30, 60].map((r) => `<path transform="rotate(${r} 50 50)" d="M50 50Q27 29 50 5Q73 29 50 50Z"/>`).join('')}<path d="M14 54h72"/></svg><strong>VISHUDDHAM</strong><span>ROASTED MAKHANA</span><i>${packs[idx]}</i></div></div>`
}
const notices = [
  ['12', 'Exams', 'Semester exam timetable'],
  ['15', 'Campus', 'Library hours extended'],
  ['19', 'Campus', 'Design club meetup'],
  ['21', 'Exams', 'Practical exam rooms'],
]
const totals = (q: number[], cost: number[]) => q.reduce((sum, n, i) => sum + n * cost[i], 0)
export function mountDemo(box: HTMLElement, signal: AbortSignal) {
  const id = box.dataset.demo!
  let sel = 0,
    q = [0, 0, 0],
    term = '',
    min = 0,
    max = 5000,
    stage = 0,
    timer = 0,
    done = false
  const order = [false, false, false]
  const render = (action = '') => {
    const active = document.activeElement as HTMLElement
    let out = ''
    switch (id) {
      case 'vishuddham':
        out = `<a class="live-site" href="https://www.vishuddham.com/" target="_blank" rel="noopener noreferrer" aria-label="Open live website vishuddham.com"><span class="live-bar"><span class="live-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="live-url">vishuddham.com</span><span class="live-open">Open live ${icon()}</span></span><img src="/vishuddham-live.jpg" alt="Vishuddham live website — Purity in Every Bite" loading="lazy"></a>`
        break
      case 'ecommerce':
        out = `<div class="packshot">${jar(sel)}</div><div class="shop"><small>Sample store</small><strong>Roasted makhana</strong>${segments(packs, sel)}<button class="buy" data-act="add">${icon('bag')} Add · ${inr(prices[sel])}</button><div aria-live="polite">Basket (${q.reduce((a, b) => a + b, 0)}) · ${inr(totals(q, prices))}</div>${q.map((n, i) => (n ? `<button class="remove" data-act="minus${i}" aria-label="Remove one ${packs[i]} pack">${n} × ${packs[i]} −</button>` : '')).join('')}</div>`
        break
      case 'lazypu':
        out = `<a class="live-chip" href="https://lazyupdate.tech/" target="_blank" rel="noopener noreferrer" aria-label="Open live website lazyupdate.tech">lazyupdate.tech ${icon()}</a><a class="phone-shot" href="https://lazyupdate.tech/" target="_blank" rel="noopener noreferrer" aria-label="Open LazyPU live website lazyupdate.tech"><img src="/lazypu-live.jpg" alt="LazyPU mobile app — Your Campus. Simplified." loading="lazy"></a>`
        break
      case 'rain':
        out = `<a class="live-site" href="https://asspp.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Open live website asspp.vercel.app"><span class="live-bar"><span class="live-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="live-url">asspp.vercel.app</span><span class="live-open">Open live ${icon()}</span></span><img src="/rain-live.jpg" alt="RAIN live website — asspp.vercel.app" loading="lazy"></a>`
        break
      case 'dynamiccampus':
        out = `<a class="live-site" href="https://dynamiccampus.in/" target="_blank" rel="noopener noreferrer" aria-label="Open live website dynamiccampus.in"><span class="live-bar"><span class="live-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="live-url">dynamiccampus.in</span><span class="live-open">Open live ${icon()}</span></span><img src="/dynamiccampus-live.jpg" alt="Dynamic Campus live website — Nurturing the Future" loading="lazy"></a>`
        break
      case 'nainixmarketplace':
        out = `<a class="live-site" href="https://nainix.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Open live website nainix.vercel.app"><span class="live-bar"><span class="live-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="live-url">nainix.vercel.app</span><span class="live-open">Open live ${icon()}</span></span><img src="/nainixmarketplace-live.jpg" alt="Nainix Marketplace live website — Trade Skills. Build Trust." loading="lazy"></a>`
        break
      case 'web-development':
        out = `${segments(['Phone', 'Wide'], sel)}<div class="tile campaign ${sel ? 'wide' : ''}"><nav><button aria-pressed="${!stage}" data-act="info">Workshop</button><button aria-pressed="${!!stage}" data-act="dates">Schedule</button></nav><h3>${stage ? 'Friday · 10 am' : 'Design in motion'}</h3><form><label>Email for preview<input type="email" required placeholder="you@example.com"></label><button class="btn">Try sign-up</button></form><div role="status">Local example only</div></div>`
        break
      case 'figma-to-code':
        out =
          segments(['Guides', 'Live UI'], sel) +
          `<div class="tile specimen ${sel ? '' : 'ruled'}">${logo('figma')}<h3>Project files</h3><p>Design tokens · Components</p><button class="btn" data-act="state" aria-pressed="${done}">${done ? 'Reviewed ✓' : 'Mark reviewed'}</button></div>`
        break
      case 'web-apps':
        out = `<div class="tile"><small>Sample orders</small>${segments(['New', 'Ready'], sel)}<div role="status">${order.map((ready, i) => (Number(ready) === sel ? `<div class="line">Order 10${i + 1} <button class="plain" data-act="order${i}">${sel ? 'Reopen' : 'Mark ready'}</button></div>` : '')).join('') || (sel ? 'Nothing ready' : 'Queue clear')}</div></div>`
        break
      case 'automation':
        out = `<div class="tile"><small>Sample enquiry</small>${segments(['Complete', 'Missing name'], sel)}<h3>${sel ? 'No name' : 'Ria'} · Website</h3><p role="status">${['Waiting for input', 'Required fields checked → New enquiry → Draft ready for human review.', 'Required name missing. Choose Complete and retry.', 'Duplicate detected. The original draft remains in review.'][stage]}</p><button class="btn" data-act="validate">${stage === 2 ? 'Retry' : 'Run checks'}</button></div>`
        break
      case 'maintenance':
        out =
          segments(['Before', 'Fixed'], sel) +
          `<div class="tile fix"><small>Navigation · 240 px</small><div class="broken ${sel ? 'fixed' : ''}"><b>Studio</b><span>Portfolio</span><span>Services</span><span>Contact</span></div><p>${sel ? 'Links wrap onto a second line.' : 'The last link falls outside the frame.'}</p></div>`
        break
    }
    box.innerHTML =
      id === 'vishuddham' ||
      id === 'lazypu' ||
      id === 'rain' ||
      id === 'dynamiccampus' ||
      id === 'nainixmarketplace'
        ? out
        : out + resetButton
    if (id === 'abhikart') {
      const inputs = box.querySelectorAll('input')
      inputs.forEach(
        (input, i) =>
          (input.oninput = () => {
            if (i) max = Math.max(min, +input.value)
            else min = Math.min(max, +input.value)
            input.value = String(i ? max : min)
            filter()
          }),
      )
      filter()
    }
    const form = box.querySelector('form')
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault()
        box.querySelector('[role=status]')!.textContent = 'Email format accepted. Nothing sent.'
      }
    if (action && active !== document.body) {
      const target =
        box.querySelector<HTMLElement>('[data-act="' + action + '"]:not(:disabled)') ||
        box.querySelector<HTMLElement>('[aria-pressed=true]')
      target?.focus({ preventScroll: true })
    }
  }
  function filter() {
    const results = box.querySelector('[role=status]')!
    if (id === 'lazypu')
      results.innerHTML =
        notices
          .filter(
            ([, cat, title]) =>
              (!sel || cat === (sel === 1 ? 'Exams' : 'Campus')) &&
              title.toLowerCase().includes(term.trim().toLowerCase()),
          )
          .map(
            ([day, cat, n]) =>
              `<div class="notice"><b>${day}<small>SEP</small></b><span>${n}<small>${cat}</small></span></div>`,
          )
          .join('') || '<p>No notices match. Try another search.</p>'
    else {
      box.querySelectorAll('output').forEach((o, i) => (o.value = inr(i ? max : min)))
      const items = (
        [
          ['Notebook', 350],
          ['Desk tray', 850],
          ['Reading lamp', 1800],
          ['Desk clock', 3200],
        ] as const
      ).filter(([, p]) => p >= min && p <= max)
      results.innerHTML =
        items.length +
        ' products' +
        (items.map(([n, p]) => `<div class="line">${n}<b>${inr(p)}</b></div>`).join('') ||
          '<p>No products in this range.</p>')
    }
  }
  box.onclick = (e) => {
    const a = (e.target as Element).closest('button')?.dataset.act
    if (!a) return
    const i = Number(a.at(-1))
    if (a === 'reset') {
      clearTimeout(timer)
      sel = min = stage = 0
      max = 5000
      term = ''
      done = false
      q = [0, 0, 0]
      order.fill(false)
    }
    if (a.startsWith('choice')) {
      sel = i
      if (id !== 'automation') stage = 0
    }
    if (a === 'add') q[sel]++
    else if (a.startsWith('add')) {
      q[i]++
      done = false
    }
    if (a.startsWith('minus')) {
      q[i] = Math.max(q[i] - 1, 0)
      done = false
    }
    if (a === 'receipt') done = true
    if (a === 'state') done = !done
    if (a === 'dates' || a === 'info') stage = Number(a === 'dates')
    if (a.startsWith('order')) order[i] = !order[i]
    if (a === 'validate') {
      stage = sel ? 2 : done ? 3 : 1
      if (!sel) done = true
    }
    if (a === 'run') {
      stage = stage === 2 ? 3 : 1
      timer = window.setTimeout(() => {
        stage++
        render()
      }, 950)
    }
    render(a)
  }
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
  render()
}
export function initProof(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-demo]').forEach((el) => mountDemo(el, signal))
  const picks = document.querySelectorAll<HTMLButtonElement>('[data-pick]')
  let last = '',
    local = new AbortController()
  signal.addEventListener('abort', () => local.abort())
  picks.forEach((b, i) => {
    function choose() {
      const s = service(b.dataset.pick!)!
      if (last === s.id) return
      last = s.id
      local.abort()
      local = new AbortController()
      picks.forEach((el) => {
        el.setAttribute('aria-expanded', String(b === el))
        el.closest('.offer')!.querySelector('.sample')!.replaceChildren()
      })
      const sample = b.closest('.offer')!.querySelector<HTMLElement>('.sample')!
      sample.innerHTML = `<div data-demo="${s.id}" class="demo ${s.id}"></div><p>${s.example}</p><a class="under" href="/services/${s.id}">Explore ${s.name} ${icon()}</a>`
      mountDemo(sample.firstElementChild as HTMLElement, local.signal)
    }
    b.onfocus = b.onclick = choose
    b.onmouseenter = () => {
      if (matchMedia('(hover:hover)').matches && !document.activeElement?.closest('.sample')) choose()
    }
    if (!i) choose()
  })
}
