import { logo, icon, word } from './brand.ts'
import { wire, link, tag, seaLayer } from './pages.ts'
import { services, projects } from './content.ts'
export function exhibit() {
  return `
<section class="wrap labFront">${tag('Creative engineering')}<h1>Nainix Labs</h1><p class="lead">Move through a code-generated ocean where the reflection moves before the object.</p>
<div class="overture moon-sea" id="ocean">${seaLayer()}<div class="moon-copy"><small>PROJECT 2057</small><h2>The Ocean Remembers Tomorrow</h2><div class="actions">${link('/labs/2057', 'Enter the experiment')}${link('#notes', 'Read the engineering notes', 'plain', 'right')}</div></div></div></section>
<section class="wrap split" id="notes"><div><h2>Engineering notes</h2>${link('/', 'Back to studio', 'plain', 'back')}</div><div>
<div class="entry"><h3>Ahead by 850 milliseconds</h3><p>Two copies of the same model share an animation curve. A separate pass draws the reflected copy further along that curve. The visible dots follow it back into the metal.</p></div>
<div class="entry"><h3>Light from equations</h3><p>Three.js builds the bevelled plate from rounded paths. WebGL 2 shaders paint bands of light across it and combine crossing waves, expanding rings and a grazing-angle reflection on the water.</p></div>
<div class="entry"><h3>A smaller ocean</h3><p>The reflected pass uses fewer pixels. Buildings share geometry, and the renderer adjusts resolution as frame times change. Scroll sets the shot. Without WebGL, a Canvas renderer draws a second pose into a buffer and ripples it one strip at a time. Reduced motion gives you still compositions.</p></div>
<div class="entry"><h3>GOD MODE</h3><p>Choose GOD MODE in the experiment, hold its four-dot mark or type NAINIX outside the controls. Time Echo runs the particle equations backwards. Escape returns you to the same scene.</p></div></div></section>`
}
import { chapters, labels, sliders } from './scene.ts'
const discs = `<div class="still" aria-hidden="true">${logo('still')}${wire()}</div>`
export function film() {
  const copy = [
    [
      'Before existence',
      'A filament of light. Four streams of silver. One familiar mark.',
      '<button data-jump="1" class="btn">Skip to the ocean ' + icon('right') + '</button>',
    ],
    [
      'The impossible ocean',
      'Watch the four inlays. Their reflection lifts 0.85 seconds before they do. Touch the metal to send a ripple across it.',
      '<button class="btn" id="wake">Wake the reflection</button><button class="plain" data-jump="2">Dive ↓</button>',
    ],
    [
      'The inverted city',
      'Two skylines meet at a single lit bridge. Choose a district to trace a piece of the studio.',
      '<label>District<select id="district">' +
        services.map((s, i) => '<option value="' + i + '">' + s.name + '</option>').join('') +
        '</select></label><a class="plain" id="districtLink" href="/services/web-development">Explore service ' +
        icon() +
        '</a>',
    ],
    [
      'The artificial heart',
      'Follow a fictional enquiry through the rings. The message stays here.',
      '<button class="btn" id="signal">Send a signal</button><div class="turn"><button aria-label="Orbit left" data-turn="-1">−</button><button aria-label="Orbit right" data-turn="1">+</button></div><p id="signalState" role="status">Sample • Agency landing page</p>',
    ],
    [
      'Worlds we created',
      'Five project studies in orbit. Choose one to bring its geometry into view.',
      '<label>Project<select id="world">' +
        projects.map((p, i) => '<option value="' + i + '">' + p.name + '</option>').join('') +
        '</select></label><a class="plain" id="worldLink" href="/work/vishuddham">Case study ' +
        icon() +
        '</a><p id="statusWorld">' +
        projects[0].status +
        '</p>',
    ],
    [
      'Build your reality',
      'Your scope becomes a structure. Pages rise in layers. Data adds a lattice and support traces an orbit.',
      '<p id="scopeText"></p>' +
        link('/estimate', 'Shape your scope') +
        link('/contact', 'Prepare a brief', 'plain'),
    ],
    [
      'Beyond the universe',
      'Every impossible thing starts with an idea. Tell us yours.',
      link('/contact', 'Prepare a brief') +
        '<button class="plain" data-jump="0">Replay journey ' +
        icon('reset') +
        '</button>',
    ],
  ]
  return `<div class="filmbar">${word('film')}<a class="exit" href="/">${icon('back')} Back to studio</a><button id="audio" aria-label="Sound off" aria-pressed="false">${icon('sound')}<span> Sound off</span></button><button class="mode">GOD MODE</button></div>
 <div class="stage">${discs}<canvas id="gl" aria-hidden="true"></canvas></div><div id="graphicInfo" role="status">Static study · <a href="/labs#notes">How the effect works</a></div>
 <main class="film" id="main" tabindex="-1"><h1>The Ocean Remembers Tomorrow</h1>${copy.map(([h, p, buttons], i) => `<section class="scene" id="${chapters[i]}"><div><small>2057 / 0${i + 1}</small><h2>${h}</h2><p>${p}</p><div class="actions">${buttons}</div></div></section>`).join('')}</main>
 <nav aria-label="Chapters" class="reel"><label>Chapter <select id="jump">${labels.map((n, i) => '<option value="' + i + '">0' + (i + 1) + ' · ' + n + '</option>').join('')}</select></label><button id="pause" aria-pressed="false">Pause</button><button id="next">Next ↓</button></nav>
 <dialog id="god" aria-label="GOD MODE"><div class="sectionbar"><h2>GOD MODE</h2><button id="leave" aria-label="Close playground">${icon('close')}</button></div><div class="presets">${['Zero G', 'Time Echo', 'Collapse'].map((n, i) => '<button data-preset="' + i + '">' + n + '</button>').join('')}</div>
 ${sliders.map(([name, min, max, val], i) => `<label>${name}<output>${val}</output><input type="range" aria-label="${name}" data-param="${i}" min="${min}" max="${max}" value="${val}" step="${i === 3 || i === 6 ? 1 : 0.05}"></label>`).join('')}
 <div class="actions"><button id="freeze">Pause</button><button id="restore">Reset</button><button id="quit">Exit</button></div></dialog>`
}
