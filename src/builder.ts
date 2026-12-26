import {
  draft as d,
  estimate,
  features,
  fresh,
  message,
  modes,
  parts,
  toggle,
  channels,
} from './scope.ts'
import { service, services, project } from './content.ts'
import type { owner } from './owner.ts'
import { icon } from './brand.ts'
function drawing() {
  const { units, data, access, support } = parts(d),
    n = Math.min(units, 7),
    y = 157 - n * 13
  const slab = (h: number) =>
    `<g transform="translate(180 ${h})"><path fill="#86bdbe" d="M-103 0 0 46 103 0v7L0 53 -103 7Z"/><path d="M-103 0 0 -46 103 0 0 46Z" fill="#f8f9f6"/><path d="M-51 -23 52 23M51 -23 -52 23M-78 11 25 -35" opacity=".45"/></g>`
  return `<svg aria-hidden="true" viewBox="0 0 360 240" stroke="var(--gandak)" fill="none"><g opacity=".28">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 30 - 90} 220l360 -160m-360 0 360 160"/>`).join('')}</g>
 ${data ? Array.from({ length: 9 }, (_, i) => `<path d="M${77 + i * 23} ${161 + Math.min(i, 8 - i) * 11}l12 27 12 -22"/>`).join('') : ''}
 ${Array.from({ length: n + 1 }, (_, i) => slab(157 - i * 13)).join('')}
 ${access ? `<path d="M55 ${y} 180 ${y - 55} 305 ${y} 180 ${y + 55}Z" stroke-width="3"/>` : ''}
 ${support ? '<ellipse cx="180" cy="120" rx="163" ry="66" stroke-width="1.5" transform="rotate(-15 180 120)"/>' : ''}</svg>`
}
const field = (k: string, name: string, placeholder = '', type = 'text') =>
  `<label>${name}${type === 'area' ? `<textarea rows="3" data-field="${k}" maxlength="900" placeholder="${placeholder}"></textarea>` : `<input data-field="${k}" type="${type}" maxlength="180" placeholder="${placeholder}">`}</label>`
const select = (k: string, name: string, opt: string[][]) =>
  `<label>${name}<select data-field="${k}">${opt.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>`
const typeField = select('mode', 'Project type', Object.entries(modes)),
  serviceField = select(
    'service',
    'Service',
    services.map((s) => [s.id, s.name]),
  ),
  goal = field('goal', 'What would you like to do?', 'A landing page for a new product…', 'area'),
  date = field('date', 'Target window', 'I’m not sure')
const details: Record<string, string> = {
  automation: 'Steps, triggers and integrations',
  ecommerce: 'Pack sizes and variants',
  maintenance: 'Affected areas and symptoms',
  'web-apps': 'Workflow and user roles',
}
export function builder(cfg: typeof owner, apply: boolean, signal: AbortSignal) {
  const box = document.querySelector<HTMLElement>('#builder')!,
    contact = document.body.dataset.path === '/contact'
  const query = new URLSearchParams(location.search),
    mode = query.get('mode') || '',
    p = project(query.get('project') || ''),
    s = service(query.get('service') || '')
  function changeService(id: string) {
    if (d.service !== id)
      Object.assign(d, {
        service: id,
        units: 1,
        detail: '',
        options: [],
        project: '',
        scoped: false,
        step: 0,
      })
  }
  if (apply) {
    if (Object.hasOwn(modes, mode)) d.mode = mode
    if (s) changeService(s.id)
    if (p) {
      changeService(services[p.service].id)
      d.project = p.id
    }
    if (mode === 'trial') {
      changeService('web-development')
      d.project = ''
    }
  }
  const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
  const text = () => d.manual ?? message(d)
  const cost = () => estimate(d, cfg.pricing)
  const priceBlock = () => '<strong class="price"></strong><p class="window"></p>'
  const local = !cfg.email && !cfg.phone && !cfg.inbox
  let last = '',
    requestId = ''
  const review =
    () => `<div class="editor"><h2>Your brief</h2>${priceBlock()}<label>Editable message<textarea id="manual" maxlength="6000" rows="9" spellcheck="true"></textarea></label><button class="under" id="regenerate">Replace edits from fields</button><div class="actions"><button id="copy" class="btn">${icon('copy')} Copy brief</button><button class="plain" id="save">Download text</button><button class="plain" id="print">Print</button></div><p role="status" id="result"></p>
 ${contact ? `<div id="delivery"></div>${cfg.inbox ? '<form id="inbox"><label>Reply email<input type="email" maxlength="180" required id="email"></label><input id="trap" hidden autocomplete="off"><button class="btn">Send enquiry</button><p role="status" id="receipt"></p></form>' : ''}` : '<a href="/contact" class="plain">Continue to contact ' + icon('right') + '</a>'}</div>`
  function update() {
    const sel = service(d.service)!
    if (get('plan')) {
      get('plan').innerHTML = drawing()
      get('summary').textContent =
        sel.name +
        (d.scoped ? ' · ' + sel.unit + ' ' + d.units : '') +
        (d.options.length ? ' · ' + d.options.join(' · ') : '')
    }
    box.querySelectorAll('.price').forEach((el) => (el.textContent = cost()))
    box.querySelectorAll('.window').forEach((el) => (el.textContent = cfg.windows[d.service] || ''))
    const edit = get<HTMLTextAreaElement>('manual')
    if (!edit) return
    if (edit.value !== text()) edit.value = text()
    get('regenerate').hidden = d.manual === null
    const exportText = text() + '\n\n' + cost()
    document.querySelector('.printout div')!.textContent = exportText
    get('result').textContent =
      d.manual !== null
        ? 'Your edits are preserved. Use “Replace edits from fields” to include later changes.'
        : ''
    for (const id of ['copy', 'save', 'print']) (get(id) as HTMLButtonElement).disabled = !text().trim()
    if (contact) {
      const delivery = get('delivery')
      delivery.replaceChildren()
      if (!local && text().trim()) {
        for (const [url, name] of channels(text(), cfg.email, cfg.phone)) {
          const a = document.createElement('a')
          if (url) a.href = url
          else if (name.includes('WhatsApp')) a.href = 'https://wa.me/' + cfg.phone
          else a.href = 'mailto:' + cfg.email
          a.className = 'plain'
          a.textContent = (url ? '' : 'Copy first · ') + name
          a.target = '_blank'
          a.rel = 'noopener noreferrer'
          delivery.append(a)
        }
        if (cfg.calendar) {
          const a = document.createElement('a')
          a.href = cfg.calendar
          a.textContent = 'Request a call'
          a.className = 'plain'
          delivery.append(a)
        }
      }
    }
    get('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(text())
        get('result').textContent = 'Brief copied.'
      } catch {
        edit.focus()
        edit.select()
        get('result').textContent = 'Text selected. Use your device’s Copy command.'
      }
    }
    get('save').onclick = () => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([exportText], { type: 'text/plain' }))
      a.download = 'Nainix-brief.txt'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }
  }
  function render() {
    const sel = service(d.service)!
    const one =
      typeField +
      select(
        'design',
        'Design status',
        ['Still deciding', 'Approved design', 'In progress'].map((v) => [v, v]),
      ) +
      serviceField +
      goal
    const two = `<label>${sel.unit}<input type="number" value="${d.units}" min="1" max="999" step="1" id="units"></label>${field('detail', details[d.service] || 'What goes on each page?', 'I’m not sure', 'area')}<fieldset><legend>Optional features</legend><p>Admin needs Accounts. Choosing Admin adds both. Removing Accounts also removes Admin.</p>${features.map((f) => `<label><input type="checkbox" value="${f}" ${d.options.includes(f) ? 'checked' : ''}>${f}</label>`).join('')}</fieldset>`
    const three =
      date +
      field('budget', 'Budget range (optional)', 'I’m not sure') +
      field('open', 'Open decisions', 'What still needs a decision?', 'area') +
      '<p>One-time build · ' +
      sel.name +
      ' · ' +
      sel.unit +
      ' ' +
      d.units +
      ' ' +
      d.options.filter((f) => f !== 'Support').join(' · ') +
      '</p><p>Ongoing · ' +
      (d.options.includes('Support') ? 'Support requested' : 'None selected') +
      '</p>'
    const controls = `<div class="actions">${d.step ? '<button class="plain" data-step="' + (d.step - 1) + '">Back</button>' : ''}${d.step < 2 ? '<button class="btn" data-step="' + (d.step + 1) + '">' + (d.step ? 'Review brief' : 'Choose scope') + icon('right') + '</button>' : '<button class="plain" data-step="0">Edit starting point</button>'}</div>`
    const fields = contact
      ? typeField +
        serviceField +
        goal +
        `<details><summary>Optional details ${icon('plus')}</summary>${field('name', 'Your name') + field('agency', 'Agency') + field('url', 'Shareable design link', 'https://', 'url') + field('reply', 'Preferred reply channel', 'Your preferred channel') + date + (!local ? field('zone', 'Callback timezone if requested') : '')}</details><a href="/estimate" class="under">Build a detailed scope</a>`
      : `<div class="progress">${['Start', 'Scope', 'Review'].map((n, i) => `<button data-step="${i}" ${i === d.step ? 'aria-current="step"' : ''} ${i > d.step + 1 ? 'disabled' : ''}>${i + 1} · ${n}</button>`).join('')}</div>${[one, two, three][d.step]}${controls}`
    box.innerHTML = `${contact ? '<p class="noticeText">' + (local ? 'Local draft only. Copy or download your message and share it in the conversation that brought you here.' : 'Review the text before sharing. You still need to send any draft opened in another app.') + '</p>' : ''}<div class="building"><div class="fields">${fields}</div><div>${contact ? '' : `<div class="planBox"><div id="plan"></div><p id="summary"></p>${d.step === 2 ? '' : priceBlock()}</div>`}${contact || d.step === 2 ? review() : ''}</div></div>`
    box.querySelectorAll<HTMLInputElement>('[data-field]').forEach((el) => {
      const k = el.dataset.field!
      el.value = String(d[k as keyof typeof d])
      el.oninput = () => {
        if (k === 'service') {
          changeService(el.value)
          render()
          box.querySelector<HTMLElement>('[data-field=service]')!.focus()
          return
        }
        Reflect.set(d, k, el.value)
        if (k === 'mode' && (el.value === 'trial' || el.value === 'support')) {
          changeService(el.value === 'trial' ? 'web-development' : 'maintenance')
          render()
          box.querySelector<HTMLElement>('[data-field=mode]')!.focus()
          return
        }
        if (k === 'url') {
          let valid = !el.value
          try {
            const url = new URL(el.value)
            valid = url.protocol === 'https:' && !url.username && !url.password
          } catch {
            /* incomplete */
          }
          el.setCustomValidity(valid ? '' : 'Use a public HTTPS link.')
          el.setAttribute('aria-invalid', String(!valid))
          if (!valid) {
            d.url = ''
            el.reportValidity()
          }
        }
        update()
      }
    })
    if (get('units')) {
      const u = get<HTMLInputElement>('units')
      u.oninput = () => {
        if (u.value && u.validity.valid) {
          d.units = Number(u.value)
          update()
        }
      }
      u.onchange = () => (u.value = String(d.units))
      box.querySelectorAll<HTMLInputElement>('[type=checkbox]').forEach(
        (c) =>
          (c.onchange = () => {
            toggle(d, c.value, c.checked)
            box
              .querySelectorAll<HTMLInputElement>('[type=checkbox]')
              .forEach((v) => (v.checked = d.options.includes(v.value)))
            update()
          }),
      )
    }
    box.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(
      (b) =>
        (b.onclick = () => {
          d.step = Number(b.dataset.step)
          if (d.step) d.scoped = true
          render()
          box.querySelector<HTMLElement>('[aria-current]')!.focus({ preventScroll: true })
          box.scrollIntoView()
        }),
    )
    const edit = get<HTMLTextAreaElement>('manual')
    if (edit) {
      edit.oninput = () => {
        d.manual = edit.value
        update()
      }
      get('regenerate').onclick = () => {
        d.manual = null
        update()
        edit.focus()
      }
      get('print').onclick = () => window.print()
      if (get('inbox'))
        get('inbox').onsubmit = async (e) => {
          e.preventDefault()
          const reply = get<HTMLInputElement>('email').value,
            status = get('receipt')
          if (!text().trim()) {
            status.textContent = 'Enter a message first.'
            return
          }
          if (last !== text() + reply) {
            last = text() + reply
            requestId = crypto.randomUUID()
          }
          status.textContent = 'Saving enquiry…'
          try {
            const r = await fetch('/api/enquiry', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: text(),
                reply,
                requestId,
                website: get<HTMLInputElement>('trap').value,
              }),
              signal,
            })
            if (!r.ok || !(await r.json()).received) throw Error()
            status.textContent = 'Enquiry received. No call has been scheduled.'
          } catch {
            status.textContent =
              'Receipt could not be confirmed. Your draft is still here. Retry or copy it.'
          }
        }
    }
    update()
  }
  get('clear').onclick = () => {
    Object.assign(d, fresh())
    render()
    box.scrollIntoView()
  }
  render()
}
