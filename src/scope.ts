import { services, service, project } from './content.ts'
export const features = [
  'Accounts',
  'Admin',
  'CMS',
  'Forms',
  'Payments',
  'Data import',
  'Deployment',
  'Support',
]
export const modes = {
  agency: 'Agency project',
  trial: 'Agency · Paid trial',
  direct: 'Direct project',
  support: 'Existing-site support',
}
export const fresh = () => ({
  mode: 'agency',
  service: services[0].id,
  project: '',
  design: 'Still deciding',
  goal: '',
  units: 1,
  detail: '',
  options: [] as string[],
  date: '',
  budget: '',
  open: '',
  name: '',
  agency: '',
  url: '',
  reply: '',
  zone: '',
  manual: null as string | null,
  step: 0,
  scoped: false,
})
export const draft = fresh()
export type Draft = typeof draft
export type Price = [number, number]
export type Rate = {
  base: Price
  included?: number
  extra?: Price
  fees: Partial<Record<string, Price>>
  bundles?: { items: string[]; price: Price }[]
  external?: string
}
export function toggle(d: Draft, item: string, on: boolean) {
  const choices = new Set(d.options)
  if (on) {
    choices.add(item)
    if (item === 'Admin') choices.add('Accounts')
  } else {
    choices.delete(item)
    if (item === 'Accounts') choices.delete('Admin')
  }
  d.options = features.filter((f) => choices.has(f))
}
export function quote(d: Draft, rate?: Rate) {
  if (!rate) return null
  const once: Price = [...rate.base],
    remaining = new Set(d.options.filter((f) => f !== 'Support'))
  const add = (p?: Price, n = 1) => {
    if (!p) return false
    once[0] += p[0] * n
    once[1] += p[1] * n
    return true
  }
  const n = d.units - (rate.included ?? 1)
  if (n > 0 && !add(rate.extra, n)) return null
  for (const bundle of rate.bundles || [])
    if (bundle.items.every((f) => remaining.has(f))) {
      add(bundle.price)
      bundle.items.forEach((f) => remaining.delete(f))
    }
  for (const f of remaining) if (!add(rate.fees[f])) return null
  const monthly = d.options.includes('Support') ? rate.fees.Support : undefined
  if (!monthly && d.options.includes('Support')) return null
  return { once, monthly, external: rate.external }
}
export const price = (range: Price) =>
  [...new Set(range)]
    .map((p) =>
      (p / 100).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    )
    .join(' – ')
export function estimate(d: Draft, rates: Record<string, Rate>) {
  const r = quote(d, rates[d.service])
  return r
    ? [
        'One-time ' + price(r.once),
        r.monthly ? 'Monthly ' + price(r.monthly) : '',
        r.external ? 'External costs • ' + r.external : '',
      ]
        .filter(Boolean)
        .join('\n')
    : 'Estimate on request'
}
export function parts(d: Draft) {
  return {
    units: d.scoped ? d.units : 0,
    data: d.options.some((n) => ['CMS', 'Admin', 'Data import'].includes(n)),
    access: d.options.includes('Accounts'),
    support: d.options.includes('Support'),
  }
}
export function message(d: Draft) {
  const s = service(d.service)!,
    p = project(d.project)
  const reason = (
    {
      agency: 'an agency project',
      trial: 'a small paid trial for my agency',
      direct: 'a direct project',
      support: 'support for an existing site',
    } as Record<string, string>
  )[d.mode]
  const words = (v: string) => v.trim().replace(/[.]+$/, '')
  const line = (a: string, v: string) => (v.trim() ? a + words(v) + '.' : '')
  const extras = d.options.filter((f) => f !== 'Support')
  return [
    `Hi Abhishek, I’m looking for help with ${reason}.`,
    line('My name is ', d.name),
    line('My agency is ', d.agency),
    'I’m interested in ' + s.name.toLowerCase() + (p ? ', similar to ' + p.name : '') + '.',
    d.mode === 'trial'
      ? 'Could we start with a responsive landing page, one review round and source handoff?'
      : '',
    d.goal.trim(),
    d.design === 'Approved design'
      ? 'I can provide the approved design.'
      : d.design === 'In progress'
        ? 'The design is still in progress.'
        : '',
    d.url ? 'Design link — ' + d.url.trim() : '',
    d.scoped
      ? 'The one-time build covers ' +
        d.units +
        ' ' +
        (d.units === 1 ? s.unit.slice(0, -1) : s.unit).toLowerCase() +
        (extras.length ? ' with ' + extras.join(', ').toLowerCase() : '') +
        '.'
      : '',
    d.scoped ? d.detail.trim() : '',
    d.options.includes('Support') ? 'Ongoing work — please quote support separately.' : '',
    line('My target window is ', d.date),
    line('My working budget is ', d.budget),
    line('We still need to decide ', d.open),
    line('Please reply by ', d.reply),
    line('My callback timezone is ', d.zone),
  ]
    .filter(Boolean)
    .join('\n')
}
export function channels(text: string, email: string, phone: string) {
  const encoded = encodeURIComponent(text.toWellFormed())
  return [
    [email ? 'mailto:' + email + '?subject=Project%20brief&body=' + encoded : '', 'Open email draft'],
    [phone ? 'https://wa.me/' + phone + '?text=' + encoded : '', 'Open in WhatsApp'],
  ]
    .filter(([u]) => u)
    .map(([u, n]) => [u.length > 1800 ? '' : u, n])
}
