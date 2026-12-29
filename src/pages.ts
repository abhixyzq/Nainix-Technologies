import { icon, word, sculpture, logo } from './brand.ts'
import { projects, services, project, service } from './content.ts'
import { owner } from './owner.ts'
import { briefPage } from './forms.ts'
import { exhibit, film } from './exhibition.ts'
export const link = (url: string, label: string, style = 'btn', arrow: 'up' | 'right' | 'back' = 'up') =>
  `<a class="${style}" href="${url}">${label} ${icon(arrow)}</a>`
export const tag = (s: string) => `<div class="tag">${s}</div>`
export const lead = (eye: string, title: string, desc = '', ctas = '') =>
  `<section class="intro wrap">${tag(eye)}<h1>${title}</h1>${desc ? '<p class="lead">' + desc + '</p>' : ''}${ctas ? '<div class="actions">' + ctas + '</div>' : ''}</section>`
const contact = '/contact?mode=agency',
  delivery = owner.email || owner.phone || owner.inbox
export const cta = link(contact, delivery ? 'Send a brief' : 'Prepare a brief')
const trial = link('/contact?mode=trial', 'Request a paid trial')
const mainLinks = [
  ['/work', 'Work'],
  ['/services', 'Services'],
  ['/agency-partnerships', 'For agencies'],
  ['/about', 'About'],
]
const subLinks = [
  ['/process', 'Process'],
  ['/estimate', 'Estimate'],
  ['/faq', 'FAQ'],
  ['/labs', 'Nainix Labs'],
  ['/contact', 'Contact'],
  ['/privacy', 'Privacy'],
]
function links(list: string[][], path: string) {
  return list
    .map(
      ([u, n]) =>
        `<a href="${u}" ${path === u ? 'aria-current="page"' : path.startsWith(u + '/') ? 'class="active"' : ''}>${n}</a>`,
    )
    .join('')
}
export function shell(path: string, inner: string) {
  if (path === '/labs/2057') return '<a class="skip" href="#main">Skip to story</a>' + inner
  return `<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar">${word('top')}<nav aria-label="Primary">${links(mainLinks, path)}</nav>${cta}<a href="#menu" role="button" aria-expanded="false" aria-label="Open menu" class="menuBtn">${icon('menu')}</a></div></header>
<aside id="menu" aria-label="Site menu"><div class="bar">${word('mobile')}<a class="close" href="#" aria-label="Close menu">${icon('close')}</a></div><nav aria-label="Mobile">${links([...mainLinks, ...subLinks], path)}</nav></aside>
<main id="main" tabindex="-1">${inner}</main>
${!['/contact', '/estimate', '/labs'].includes(path) ? `<section class="wrap end"><div>${tag('Start a conversation')}<h2>Have one page ready to build?</h2></div><div>${cta}<br><a class="under" href="/estimate">I’m still defining the scope</a></div></section>` : ''}
<footer class="nx-footer">
  <div class="wrap nx-foot-top">
    <div class="nx-foot-lead">
      ${word('foot')}
      <p>Your design.<br>Our engineering. Your brand.</p>
    </div>
  </div>
  <div class="wrap nx-foot-grid">
    <div class="nx-foot-col">
      <small>Studio</small>
      <div class="nx-foot-badges">
        <a class="nx-circle-link" href="/about" aria-label="About founder Abhishek Kumar">AK</a>
        <a class="nx-circle-link" href="/labs" aria-label="Nainix Labs">NL</a>
      </div>
      <p class="nx-foot-note">Founder-led in India<br><strong>${owner.name}</strong>${owner.email ? '<br><a href="mailto:' + owner.email + '">' + owner.email + '</a>' : ''}${owner.phone ? '<br><a href="https://wa.me/' + owner.phone + '">WhatsApp</a>' : ''}</p>
    </div>
    <div class="nx-foot-col nx-foot-navcol">
      <small>Company</small>
      <nav aria-label="Footer navigation" class="nx-foot-links">
        ${links([...mainLinks, ...subLinks], path)}
      </nav>
    </div>
    <div class="nx-foot-col">
      <small>Start a build</small>
      <p class="nx-foot-note">Share one approved design, a workflow, or a short brief. We scope clearly before writing code.</p>
      <div class="nx-foot-ctas">
        ${link(contact, delivery ? 'Send a brief' : 'Prepare a brief', 'plain', 'right')}
        ${link('/estimate', 'Build a scope', 'plain', 'right')}
      </div>
    </div>
  </div>
  <div class="wrap nx-foot-strip">
    <div class="nx-foot-tabs" role="group" aria-label="Capabilities and projects">
      <button type="button" data-ftab="services" aria-pressed="true">Services</button>
      <button type="button" data-ftab="projects" aria-pressed="false">Projects</button>
    </div>
    <div class="nx-foot-marquee" data-fmarquee="services">
      <div class="nx-marquee-track">${services.concat(services).map((s) => `<span>· ${s.name}</span>`).join('')}</div>
    </div>
    <div class="nx-foot-marquee" data-fmarquee="projects" hidden>
      <div class="nx-marquee-track">${projects.concat(projects).map((p) => `<span>· ${p.name}</span>`).join('')}</div>
    </div>
  </div>
  <div class="nx-foot-meta">
    <div class="wrap nx-meta-row">
      <span>© 2026 Nainix Technologies</span>
      <nav aria-label="Legal and quick links">
        <a href="/work">Work</a>
        <a href="/services">Services</a>
        <a href="/process">Process</a>
        <a href="/estimate">Estimate</a>
        <a href="/faq">FAQ</a>
        <a href="/privacy">Privacy</a>
        <a href="/contact">Contact</a>
      </nav>
      <a href="#top">Back to top ↑</a>
    </div>
  </div>
  <div class="nx-foot-wordmark">
    <canvas id="footer-dots" aria-label="Nainix Technologies"></canvas>
  </div>
</footer>`
}
function demo(id: string) {
  return `<div class="demo ${id}" data-demo="${id}"><noscript>Enable JavaScript to try this local example.</noscript></div>`
}
function story(i: number) {
  const p = projects[i]
  return `<article class="story">${demo(p.id)}<div class="caption"><div><small>${p.status}</small><h3>${link('/work/' + p.id, p.name, 'plain')}</h3><p>${p.desc}</p></div><div class="actions">${link('/work/' + p.id, 'View project', 'plain', 'right')}${owner.links[p.id] ? link(owner.links[p.id], 'Visit live site', 'plain') : ''}</div></div></article>`
}
const split = (title: string, items: string[][], action = '') =>
  `<section class="wrap split"><div><h2>${title}</h2>${action}</div><div>${items.map(([h, p]) => `<div class="entry"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>`
const trialBlock = () =>
  `<section class="pale" id="trial"><div class="wrap split"><div>${tag('Sample paid trial')}<h2>One landing page.<br>One review round.</h2>${trial}</div><div><p class="lead">Start with one approved design and final copy. I’ll build the responsive page and share a private preview with your agency.</p><p>After one agreed round of feedback, you receive a tested build, the source and setup notes. We’ll confirm the fee and date in writing before work begins. Backend work, custom animation and extra pages are separate decisions.</p></div></div></section>`
const flow = () =>
  `<section class="wrap flow">${tag('Agency partnerships')}<h2>Your client stays yours.</h2><ol>${[
    ['Agency', 'Share the design'],
    ['Together', 'Agree the scope'],
    ['Nainix', 'Build a preview'],
    ['Agency', 'Approve revisions'],
    ['Nainix', 'Hand over source'],
  ]
    .map(([a, b]) => '<li><small>' + a + '</small><strong>' + b + '</strong></li>')
    .join(
      '',
    )}</ol><p>You stay in the client conversation. I stay available for the build.</p>${link('/agency-partnerships', 'How we work together', 'plain', 'right')}</section>`
export const seaLayer = () => `<div class="moon-view" aria-hidden="true"><canvas></canvas></div>
<button class="tide-toggle" type="button" aria-label="Pause ocean animation" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12m8-12v12" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M5 3l12 7-12 7Z" fill="currentColor"/></svg></button>`
function handoffPreview() {
  const strands = Array.from(
    { length: 23 },
    (_, i) =>
      `<path d="M-10 ${26 + i * 2.9} C90 ${-44 + i * 5.6} 182 ${162 - i * 6.3} 310 ${34 + i * 2.6}"/>`,
  ).join('')
  return `<div class="study">
  <div class="study-steps" role="group" aria-label="Preview stage" hidden>
    ${['Design', 'Build', 'Check'].map((n, i) => `<button data-view="${i + 1}" aria-pressed="false">${n}</button>`).join('')}
  </div>
  <div class="study-scene">
    ${sculpture()}
    <div class="component" hidden>
      <div class="handoff-card">
        <div class="handoff-art"><svg viewBox="0 0 300 116" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".8">${strands}</svg>${logo('build')}</div>
        <div class="handoff-info">
          <h2>Design handoff</h2><p>Source code and setup notes</p>
          ${link('/process#handoff', 'View handoff')}
        </div>
      </div>
      <output aria-live="polite"></output>
      <div class="study-width" role="group" aria-label="Preview width">
        <button aria-pressed="true" data-width="0">${icon('mobile')}Phone</button>
        <button aria-pressed="false" data-width="1">${icon('desktop')}Wide</button>
      </div>
    </div>
  </div>
  <div class="inspect">
    <button class="plain" id="inspect">${icon('layers')} See how it’s built</button>
    <button class="plain" data-view="0" hidden>${icon('reset')} Return to mark</button>
  </div>
</div>`
}
function home() {
  return `<section class="wrap hero"><div class="pitch">${tag('White-label development for agencies')}
<h1>Your design.<br><em>Our engineering.</em><br>Your brand.</h1>
<p>Send a design or a short brief. I’ll build the website, share a private preview and hand over the code. Your agency stays in touch with the client.</p>
<div class="actions">${cta}${link('/work', 'Explore the work', 'btn ghost', 'right')}</div>
<div class="trial">Prefer to start small? <a class="under" href="/agency-partnerships#trial">See the paid trial</a></div></div>
${handoffPreview()}</section>
<section class="wrap work"><div class="sectionbar"><h2>Selected work</h2>${link('/work', 'View all work', 'plain', 'right')}</div><div class="stories">${story(0) + story(1) + story(2)}</div></section>
<section class="wrap delegate">${tag('Services')}<h2>What you can hand over</h2><div class="showcase">${services.map((s, i) => `<div class="offer"><div class="choice"><button data-pick="${s.id}" aria-expanded="${i === 0}"><small>0${i + 1}</small>${s.name}</button><a aria-label="Explore ${s.name}" href="/services/${s.id}">${icon()}</a></div><div class="sample"></div></div>`).join('')}</div></section>
${flow() + trialBlock()}<section class="tease dark moon-sea" id="ocean">${seaLayer()}<div class="wrap"><div class="moon-copy">${tag('Nainix Labs')}<h2>The ocean remembers tomorrow.</h2>${link('/labs', 'Explore Project 2057', 'plain', 'right')}</div></div></section>`
}
export function wire() {
  return `<svg aria-hidden="true" class="wire" viewBox="0 0 600 270" fill="none" stroke="currentColor">${Array.from(
    { length: 40 },
    (_, j) => {
      const y = 45 + j * 4
      return `<path d="M-10 ${y + 22}C170 ${y + 56} ${217 + j * 4} ${y - 105} ${294 + j * 3} ${y - 16}S550 ${y + 67} 625 ${y - 11}"/>`
    },
  ).join('')}</svg>`
}
function servicesPage() {
  return (
    lead(
      'Services',
      'What are you starting with?',
      'Choose the material you have today. Each example shows a piece of work we can scope together.',
    ) +
    `<div class="wrap directory">${services.map((s, i) => `<a href="/services/${s.id}"><small>0${i + 1}</small><h2>${s.start}</h2><div><b>${s.name}</b><p>${s.give}</p></div>${icon()}</a>`).join('')}</div>`
  )
}
function work() {
  return (
    lead(
      'Project index',
      'Selected work',
      'Try a workflow, change a product or inspect a technical decision. Each example is labelled by what you can test here.',
    ) +
    `<div class="wrap catalogue"><nav class="seg" aria-label="Filter projects">${['All', 'Web', 'Apps', 'Experiments'].map((n) => `<a href="/work?filter=${n}" data-filter="${n}">${n}</a>`).join('')}</nav>${projects.map((p) => `<article data-tag="${p.tag}"><div><small>${p.status}</small><h2>${p.name}</h2><p>${p.desc}</p><p class="proj-summary">${p.summary}</p><ul class="proj-highlights">${p.highlights.map((h) => `<li>${h}</li>`).join('')}</ul><div class="actions">${link('/work/' + p.id, 'Open project', 'plain')}${owner.links[p.id] ? link(owner.links[p.id], 'Visit live site', 'plain') : ''}</div></div>${demo(p.id)} </article>`).join('')}</div>`
  )
}
function detail(id: string, isWork: boolean) {
  const p = project(id),
    s = service(id)
  if (isWork && p) {
    const related = services[p.service]
    return (
      `<section class="wrap case"><div><a class="crumb" href="/work">Work</a> / ${p.status}<h1>${p.name}</h1><h2>${p.question}</h2><p>${p.context}</p>${link('/contact?project=' + id, 'Discuss something similar')}</div>${demo(id)}</section>` +
      split(
        'Inside the example',
        [
          ['The constraint', p.constraint],
          ['The decision', p.decision],
          ['Engineering note', p.note],
        ],
        link('/services/' + related.id, related.name, 'plain', 'right') +
          (owner.links[id] ? link(owner.links[id], 'Public project', 'plain') : '') +
          '<p>' +
          link('/work', 'All work', 'plain', 'back') +
          '</p>',
      )
    )
  }
  if (!s) return ''
  const related = project(s.work)!
  return (
    `<section class="wrap detail"><div><a class="crumb" href="/services">Services</a> / ${s.name}<h1>${s.name}</h1><p class="lead">${s.lead}</p><div class="actions">${link('/contact?service=' + id, 'Prepare a brief')}${link('/estimate?service=' + id, 'Build a scope', 'plain', 'right')}</div></div><div class="proof">${demo(id)}<p>${s.example}</p></div></section>` +
    split(
      'Agree the deliverable',
      [
        ['What you supply', s.input],
        ['What you receive', s.give],
        ['Scope boundaries', s.limit],
        ['How we check', s.check],
      ],
      '<p>Subject to a technical review before we commit.</p>' +
        link('/work/' + s.work, 'Explore ' + related.name, 'plain', 'right'),
    )
  )
}
function agencies() {
  return (
    lead(
      'For agencies',
      'Keep the client relationship.<br><em>Hand over the build.</em>',
      'Share one approved design or a clearly defined fix. I’ll review the scope, agree the deliverables with you and send a private preview for your feedback.',
      trial + link('/process#handoff', 'See a sample handoff', 'btn ghost', 'right'),
    ) +
    trialBlock() +
    split('Working under your brand', [
      [
        'Client contact',
        'You present the work. I won’t contact your client without permission or add a public credit unless we agree.',
      ],
      [
        'Review and revisions',
        'Name one approver and one place to collect feedback. We’ll separate changes to the original scope from issues with the build.',
      ],
      [
        'Written updates',
        'Expect a written record of decisions, progress and blockers alongside private previews. We can arrange a call by agreement.',
      ],
      [
        'Confidentiality',
        'Keep private files and preview links out of public portfolios. Put confidentiality, ownership and transfer terms in the project agreement.',
      ],
      [
        'Capacity',
        'Book a defined project, ask about support for an existing site or discuss repeat work. We’ll check availability for each commitment.',
      ],
    ])
  )
}
const checklist = [
  'Tab through the navigation and form.',
  'Verify in the agreed browsers.',
  'Check invalid, loading and success states.',
  'Review mobile wrapping and desktop spacing.',
]
function processPage() {
  const stages = [
    [
      'Brief',
      'A fictional request',
      'Our agency needs a one-page launch site for a design workshop. We have desktop frames and final copy. Can you adapt the layout for phones and collect sign-ups?',
      'Open questions • Which mailing list? Who approves the mobile layout?',
    ],
    [
      'Scope',
      'A single landing page',
      'Include a responsive hero, schedule and local form. Exclude mailing-list integration. Assume supplied fonts and approved copy.',
      'Checkpoints • Approve mobile layout, then review the private build.',
    ],
    [
      'Build',
      'A responsive sign-up',
      'Switch between page widths and try the sample form.',
      demo('web-development'),
    ],
    [
      'Review',
      'Feedback log',
      'Resolved • The sign-up button now wraps below the field at phone width.',
      'Open • Decide whether to keep the schedule before sign-up.',
    ],
    [
      'QA',
      'Sample checklist',
      '',
      `<ul id="checks">${checklist.map((c) => '<li>' + c + '</li>').join('')}</ul><button id="copyChecks" class="btn">Copy checklist</button><p role="status"></p>`,
    ],
    [
      'Handoff',
      'Release note · Sample 01',
      'The launch page is ready for content review. Sign-up is in preview mode until you connect a list.',
      '<p><code>src/</code> contains page components. <code>public/</code> holds licensed fonts. Run <code>npm ci</code> and <code>npm run dev</code> locally.</p>Copy the example settings to your local environment. Set the approved list endpoint on the server before enabling submissions.',
    ],
  ]
  return (
    lead(
      'Process',
      'From brief to handoff.',
      'Follow a fictional workshop page through the six things you can inspect along the way.',
    ) +
    `<div class="wrap stages"><nav aria-label="Sample stages">${stages.map(([n], i) => '<a href="#' + n.toLowerCase() + '"><small>0' + (i + 1) + '</small>' + n + icon('right') + '</a>').join('')}</nav><div>${stages.map(([n, h, p, e]) => `<article id="${n.toLowerCase()}">${tag(n)}<h2>${h}</h2><p>${p}</p>${e}</article>`).join('')}</div></div>`
  )
}
function about() {
  const geo = `<svg class="founder-geo" viewBox="0 0 1440 640" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle cx="235" cy="48" r="40" stroke="currentColor" stroke-width="1.2"/>
    <line x1="720" y1="158" x2="965" y2="-8" stroke="currentColor" stroke-width="1.2"/>
    <rect x="1085" y="102" width="76" height="76" stroke="currentColor" stroke-width="1.2"/>
    <circle cx="468" cy="272" r="17" stroke="currentColor" stroke-width="1.15" opacity="0.8"/>
    <circle cx="772" cy="402" r="18" stroke="currentColor" stroke-width="1.15" opacity="0.85"/>
    <circle cx="835" cy="542" r="42" stroke="currentColor" stroke-width="1.2" opacity="0.75"/>
    <circle cx="215" cy="610" r="18" stroke="currentColor" stroke-width="1.15" opacity="0.7"/>
    <circle cx="565" cy="116" r="6" stroke="var(--geo-accent)" stroke-width="1.3"/>
    <circle cx="912" cy="296" r="8" stroke="var(--geo-accent)" stroke-width="1.2"/>
  </svg>`
  return (
    `<section class="founder-band">${geo}<div class="wrap founder"><div>${tag('Founder · Remote-first in India')}<h1>${owner.name}</h1><p class="lead">I started Nainix Technologies to build practical software with designers and agencies.</p><p>${owner.education} I’m especially interested in web products and automating repetitive work.</p>${link('/contact', 'Start a conversation')}</div><figure class="founder-portrait"><img src="/abhishek-kumar.png" alt="${owner.name}, founder of Nainix Technologies" width="1122" height="1402"></figure></div></section>` +
    split(
      'Gandak Teal',
      [
        [
          'A colour from home',
          'The Gandak is part of my connection to Hajipur. Its name stays with the studio in #007B8A, from the first link to the water in Nainix Labs.',
        ],
        [
          'Why I write things down',
          'A short scope gives both of us a reference when a request changes. A working preview lets you catch the details a still frame can miss.',
        ],
        [
          'When I hand over the build',
          'Your next developer should be able to run the project, find a component and change it. That’s why setup notes belong with the code.',
        ],
      ],
      link('/work', 'Inspect the work', 'plain', 'right'),
    )
  )
}
const faq = [
  [
    'Starting a project',
    'Do we need a call?',
    'No. Start with a short message and a shareable design or a description of the problem.',
    'Can you work with existing code?',
    'Yes, subject to review. Describe the stack and the issue first. We can agree a private way to review the code later.',
  ],
  [
    'Confidentiality',
    'Who speaks to the client?',
    'Your agency does. I’ll only join a client conversation with your permission.',
    'Will our design appear in your portfolio?',
    'Private material stays out. Any public credit, confidentiality and ownership terms belong in our agreement.',
  ],
  [
    'Process',
    'What if we only have desktop frames?',
    'We’ll identify the missing states and agree on a phone layout before I build.',
    'How are revisions handled?',
    'We’ll record a review window, an approver and the number of rounds. New functionality is scoped separately.',
    'What comes with the handoff?',
    'The agreed source, setup and configuration notes, a release summary and the agreed checks. Hosting and ongoing operation depend on scope.',
  ],
  [
    'Pricing',
    'How do you prepare quotes?',
    'I review the pages, variants, integrations and open decisions. You’ll see the agreed one-time scope separately from support and external costs.',
    'Can we start with one paid task?',
    'Yes. One approved landing page with one feedback round is a useful starting point. We agree on the cost and date first.',
  ],
  [
    'Support',
    'Can we ask for one fix?',
    'Yes. Share the affected page and steps to reproduce. We’ll define what a successful fix looks like.',
    'Is ongoing maintenance included?',
    'Only when agreed. We’ll define covered issues, availability and review terms separately.',
  ],
]
function questions() {
  return (
    lead('FAQ', 'Practical questions.') +
    `<div class="wrap faq"><nav aria-label="FAQ topics">${faq.map(([n], i) => '<a href="#group' + i + '">' + n + '</a>').join('')}</nav><div>${faq.map(([n, ...q], i) => `<section id="group${i}"><h2>${n}</h2>${q.map((v, j) => (j % 2 ? '' : '<details><summary>' + v + icon('plus') + '</summary><p>' + q[j + 1] + '</p></details>')).join('')}</section>`).join('')}</div></div>`
  )
}
function privacy() {
  return (
    lead(
      'Privacy',
      'Where your brief goes.',
      'Use a short project description. Leave out passwords, private access links, banking details and customer data.',
    ) +
    split('Data and choices', [
      [
        'In this tab',
        'Your scope and edits live in memory through internal navigation. Clear the draft, reload or close the page to remove it. No draft is written to browser storage, shared links or analytics. The site requests pages and local assets from its host, which may keep ordinary access logs.',
      ],
      [
        'Copies and files',
        'Copy, print and download create copies you control. Clearing this tab won’t remove them. The examples, audio and Labs interactions run locally. Analytics are off.',
      ],
      [
        'Contact',
        owner.email || owner.phone
          ? 'Opening a draft shares the preview text with the chosen mail or WhatsApp app, which then handles it under its own settings. You must still send it.'
          : 'There is no external messaging address configured here. Copy your text to the conversation where you received this link.',
      ],
      [
        'Enquiries',
        owner.inbox
          ? 'When you choose Send, this server receives your message, reply email and a request ID. It stores them locally for ' +
            owner.days +
            ' days, with expired records removed on startup and hourly while running. Rate limiting uses temporary network addresses in memory.'
          : 'The enquiry inbox is disabled. This build does not submit or store your brief on the server.',
      ],
      [
        'Changes',
        owner.email
          ? 'To request a correction or deletion, contact ' + owner.email + '.'
          : owner.phone
            ? 'Use the WhatsApp contact in the footer for a correction or deletion.'
            : 'There’s no verified contact address here. If you shared a copy elsewhere, request changes through that same conversation.',
      ],
    ])
  )
}
export type Page = [string, string, string, () => string]
export const pages: Page[] = [
  [
    '/',
    'White-label development for agencies',
    'A founder-led engineering studio in India. Bring an approved design and keep the client relationship.',
    home,
  ],
  ['/services', 'Services', 'Choose a deliverable based on the work you already have.', servicesPage],
  ...services.map((s): Page => ['/services/' + s.id, s.name, s.lead, () => detail(s.id, false)]),
  [
    '/work',
    'Selected work',
    'Explore the working examples and concepts from Nainix Technologies.',
    work,
  ],
  ...projects.map((p): Page => ['/work/' + p.id, p.name, p.desc, () => detail(p.id, true)]),
  [
    '/agency-partnerships',
    'Agency partnerships',
    'Keep your brand and try one paid landing page with a private review.',
    agencies,
  ],
  ['/process', 'Process', 'Inspect six example artifacts and copy a QA checklist.', processPage],
  ['/about', 'About ' + owner.name, 'Meet the founder and discover the origin of Gandak Teal.', about],
  [
    '/faq',
    'Frequently asked questions',
    'Read practical answers about reviews, quotes, support and confidentiality.',
    questions,
  ],
  ['/privacy', 'Privacy', 'Read how your draft is handled and what you control.', privacy],
  [
    '/estimate',
    'What should we build?',
    'Build and download a written scope in three steps.',
    () => briefPage(false),
  ],
  [
    '/contact',
    'Tell me what you need built',
    'Prepare a project brief for Abhishek Kumar.',
    () => briefPage(true),
  ],
  ['/labs', 'Nainix Labs', 'Explore code-generated worlds and their engineering.', exhibit],
  [
    '/labs/2057',
    '2057 · The Ocean Remembers Tomorrow',
    'Move through a reversible ocean, a suspended city and five little worlds.',
    film,
  ],
  [
    '/404',
    'Page not found',
    'Return to the studio.',
    () =>
      lead(
        '404',
        'This page isn’t here.',
        'Check the address or head back to the studio.',
        link('/', 'Back to studio') + link('/work', 'Explore work', 'plain'),
      ),
  ],
]
