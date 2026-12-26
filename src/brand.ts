const paths = {
  mobile: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM11 18h2',
  desktop: 'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 18v3m-4 0h8',
  up: 'M5 19 19 5M6 5h13v13',
  right: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7 7-7-7 7-7',
  layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  menu: 'M2 7h20M2 17h20',
  close: 'm5 5 14 14M5 19 19 5',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  bag: 'M4 7h16l1 14H3zM9 10V6a3 3 0 0 1 6 0v4',
  check: 'M3 12l6 6L21 6',
  plus: 'M3 12h18M12 3v18',
  copy: 'M8 8h12v13H8zM16 5V3H4v14h1',
  sound: 'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',
}
export function icon(k: keyof typeof paths = 'up') {
  return (
    '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  )
}
export const dots = [
  [256, 166],
  [346, 256],
  [256, 346],
  [166, 256],
]
const gradient = (id: string, stops: string[], dir = 'x2="100%" y2="100%"') =>
  '<linearGradient id="' +
  id +
  '" ' +
  dir +
  '>' +
  stops
    .map((color, i) => '<stop offset="' + i / (stops.length - 1) + '" stop-color="' + color + '"/>')
    .join('') +
  '</linearGradient>'
export function logo(id: string, favicon = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="mark" viewBox="${favicon ? '48 48 416 416' : '28 28 456 456'}"><defs>${gradient(id + 'rim', ['#525252', '#262626']) + gradient(id + 'face', ['#FCFCFC', '#D4D4D4'])}</defs>
<g transform="rotate(10 256 256)"><rect x="68.5" y="68.5" width="375" height="375" rx="90" fill="url(#${id}rim)"/><rect x="83.5" y="83.5" width="345" height="345" rx="75" fill="url(#${id}face)"/>${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="45" fill="#1a1a1a"/>`).join('')}</g></svg>`
}
export const word = (id: string) =>
  `<a class="word" href="/" aria-label="Nainix Technologies home">${logo(id)}<span aria-hidden="true">Nainix <small>Technologies</small></span></a>`
export function sculpture() {
  const rr = (d: number, fill: string, off = 0, more = '') =>
    `<rect x="${68.5 + d + off * 0.6}" y="${68.5 + d + off}" width="${375 - d * 2}" height="${375 - d * 2}" rx="${90 - d}" fill="${fill}" ${more}/>`
  const grad =
    gradient(
      'edge',
      [
        '#121616',
        '#646869',
        '#1c2021',
        '#0b0e0f',
        '#424546',
        '#191919',
        '#393c3d',
        '#858585',
        '#111',
        '#272a2b',
        '#050708',
      ],
      'x1="0%" y1="100%" x2="100%" y2="28%"',
    ) +
    gradient('rim', ['#101111', '#454649', '#151617', '#303132', '#101111']) +
    gradient(
      'face',
      ['#c4c6c8', '#fdfdfd', '#e7e8e8', '#d4d6d6', '#afb2b4', '#e1e3e4'],
      'x2="86%" y2="110%"',
    ) +
    gradient('inlay', ['#27282a', '#131414', '#050505', '#111213']) +
    gradient('lip', ['#030405', '#242525', '#888', '#f8f9f9'], 'x2="15%" y2="100%"') +
    gradient('bevel', ['#fff', '#fff', '#d2d5d6', '#797d81'])
  return `<svg class="sculpture" viewBox="0 0 630 560" aria-hidden="true"><defs>${grad}
 <filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".026 .91" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
 <radialGradient id="shade"><stop stop-color="#18282c" stop-opacity=".34"/><stop offset="1" stop-color="#32464a" stop-opacity="0"/></radialGradient>
 <radialGradient id="fade"><stop offset=".42" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
 <mask id="fadeMask"><ellipse cx="315" cy="443" rx="322" ry="116" fill="url(#fade)"/></mask>
 <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1" fill="#007b8a" opacity=".24"/></pattern>
 <mask id="dotsMask"><ellipse cx="320" cy="270" rx="310" ry="271" fill="url(#fade)"/></mask>
 </defs>
 <rect width="630" height="490" fill="url(#grid)" mask="url(#dotsMask)"/>
 <g stroke="#007b8a" stroke-width="1.2" opacity=".68">${[
   [98, 115],
   [536, 115],
   [98, 369],
   [536, 369],
 ]
   .map(([x, y]) => `<path d="M${x - 5} ${y}h10m-5-5v10"/>`)
   .join('')}</g>
 <g mask="url(#fadeMask)" stroke="#007B8A" fill="none" opacity=".5">${Array.from({ length: 14 }, (_, i) => `<ellipse cx="315" cy="450" rx="${67 + i * 18 + i * i * 0.8}" ry="${12 + i * 3 + i * i * 0.5}" opacity="${0.86 - i * 0.044}" stroke-width="${i % 4 === 0 ? 1.65 : 1}"/>`).join('')}</g>
 <ellipse cx="322" cy="448" rx="197" ry="35" fill="url(#shade)"/><ellipse cx="332" cy="444" rx="127" ry="14" fill="url(#shade)"/>
 <g transform="translate(307 241) rotate(10) skewX(-3) scale(.894 .906) translate(-256 -256)"><g class="floater">
 <g class="baseplate">${Array.from({ length: 23 }, (_, i) => rr(0, 'url(#edge)', 23 - i)).join('')}${rr(0, 'url(#rim)', 0, 'stroke="#050809" stroke-width="1.6"')}${rr(2, 'none', 0, 'stroke="#fff" stroke-opacity=".4" stroke-width="1.5"')}${rr(2, 'none', 0, 'class="glint" stroke="white" stroke-width="2" stroke-dasharray="95 1320"')}${rr(12, '#0a0d0f')}</g>
 <g class="faceplate">${rr(15, 'url(#bevel)')}${rr(18, 'url(#face)')}${rr(18, '#888', 0, 'filter="url(#brush)" opacity=".19"')}</g>
 <g class="discplate">${dots.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle cy="1" r="46.5" fill="url(#lip)"/><circle r="45" fill="#030405"/><circle cy="2" cx="1" r="43" fill="url(#inlay)"/></g>`).join('')}</g>
 <g class="guides" stroke="#007b8a" stroke-width="1.25" fill="none" stroke-dasharray="6 4"><path d="M256 32v448M32 256h448"/><circle cx="256" cy="256" r="90"/>${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="45"/>`).join('')}</g>
 </g></g></svg>`
}
