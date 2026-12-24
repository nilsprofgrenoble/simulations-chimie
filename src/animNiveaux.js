// Animations des illustrations de niveaux et de paliers : des calques SVG posés sur l'image, dans son repère 480 × 480.
// Au repos on ne montre que l'image ; chaque animation part de l'image et y revient. Les images-clés sont dans animNiveaux.css.
// Changer une image oblige à recaler les coordonnées de son animation.

const NAVY = '#052454', BLEU = '#0955a3', ORANGE = '#ffae1a';

// Outils, liés à une image (url), à un préfixe d'identifiants unique et à la couleur crème de son disque
function outils(url, p, creme) {
  const img = (extra = '') => `<image href="${url}" width="480" height="480" ${extra}/>`;
  const clip = (cle, forme) => `<clipPath id="${p}${cle}">${forme}</clipPath>`;
  const poly = pts => `<polygon points="${pts}"/>`;
  const rond = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  const st = (d, extra = '') => `style="animation-delay:${d}s;${extra}"`;
  return {
    img, clip, poly, rond, creme,
    // un morceau de l'image, découpé par un polygone, qui bouge : on masque d'abord sa place d'origine
    morceau: (cle, pts, classe, origine, d = 0, fond = creme) =>
      `${clip(cle, poly(pts))}${clip(cle + '-d', rond(240, 240, 196))}<g clip-path="url(#${p}${cle}-d)"><polygon points="${pts}" fill="${fond}"/><g class="an ${classe}" ${st(d, `transform-origin:${origine}`)}><g clip-path="url(#${p}${cle})">${img()}</g></g></g>`,
    // un disque de l'image qui tourne ou bat sur lui-même (lentille, roue dentée, étoile…)
    disque: (cle, cx, cy, r, classe, d = 0, fond = null) =>
      `${clip(cle, rond(cx, cy, r))}${fond ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fond}"/>` : ''}<g clip-path="url(#${p}${cle})">${img(`class="an ${classe}" ${st(d, `transform-origin:${cx}px ${cy}px`)}`)}</g>`,
    goutte: (x, y, chute, couleur, d) =>
      `<path class="an an-goutte" ${st(d, `--chute:${chute}px;transform-origin:${x}px ${y}px`)} d="M${x},${y} c5,10 9,14 9,19 a9,9 0 0 1 -18,0 c0,-5 4,-9 9,-19z" fill="${couleur}"/>`,
    onde: (x, y, rx, couleur, d) => `<ellipse class="an an-onde" ${st(d, `transform-origin:${x}px ${y}px`)} cx="${x}" cy="${y}" rx="${rx}" ry="${Math.round(rx * 0.38)}" fill="${couleur}"/>`,
    bulle: (x, y, r, montee, d, couleur = '#fff') => `<circle class="an an-bulle" ${st(d, `--montee:${montee}px`)} cx="${x}" cy="${y}" r="${r}" fill="${couleur}"/>`,
    etoile: (x, y, r, d, couleur = ORANGE) =>
      `<path class="an an-etoile" ${st(d, `transform-origin:${x}px ${y}px`)} d="M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r}Z" fill="${couleur}"/>`,
    reflet: (cle, forme, d = 0) => `${clip(cle, forme)}<g clip-path="url(#${p}${cle})"><polygon class="an an-reflet" ${st(d)} points="-40,0 30,0 -90,480 -160,480" fill="#fff"/></g>`,
    trait: (chemin, couleur, largeur, classe, d = 0, extra = '') => `<path class="an ${classe}" ${st(d, extra)} d="${chemin}" fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
}

const FEU = () => `<g class="an an-feu" style="animation-delay:.9s;transform-origin:344px 149px"><path d="M344,146 C370,122 388,136 420,120 C408,140 430,146 438,152 C416,154 420,172 396,168 C376,180 364,160 344,152Z" fill="#ff8a14" stroke="${NAVY}" stroke-width="7" stroke-linejoin="round"/><path d="M350,148 C368,138 384,146 402,140 C394,152 402,156 390,158 C376,166 366,154 350,151Z" fill="#ffd23c"/></g>`;

// Une animation propre à chaque image
const MOTIFS = {
  'niveau-1': o => o.morceau('m', '140,70 365,70 365,189 140,189', 'an-secoue', '252px 135px') + o.etoile(215, 120, 22, 1, '#fff') + o.etoile(372, 92, 18, 1.4),
  'niveau-2': o => `<rect x="198" y="210" width="31" height="38" fill="${o.creme}"/>` + [0, .8, 1.6].map(d => o.goutte(213, 216, 115, '#f99d1c', d) + o.onde(213, 338, 34, '#ffd27a', d + .55)).join(''),
  'niveau-3': o => `<rect x="254" y="237" width="23" height="32" fill="${o.creme}"/>` + [0, .8, 1.6].map(d => o.goutte(265, 240, 92, '#0b6cc4', d) + o.onde(270, 355, 38, '#2f86d8', d + .55)).join(''),
  'niveau-4': o => `<circle cx="271" cy="279" r="12" fill="#dceefc"/><circle cx="251" cy="316" r="12" fill="#f9a01f"/><circle cx="274" cy="341" r="13" fill="#f9a01f"/>`
    + [[232, 9, 0], [268, 12, .35], [290, 7, .7], [248, 8, 1], [278, 10, 1.4], [222, 6, 1.8]].map(([x, r, d]) => o.bulle(x, 360, r, 62, d)).join('')
    + o.morceau('m', '180,62 325,62 325,128 262,140 244,140 180,128', 'an-balance', '253px 150px'),
  'niveau-5': o => [0, .9, 1.7].map(d => o.trait('M273,197 L222,274 L247,276 L229,325 L283,255 L258,254 Z', '#fff6c2', 12, 'an-eclair', d)
    + o.trait('M215,80 L195,45 L212,48 L196,18', ORANGE, 7, 'an-eclair', d) + o.trait('M275,80 L298,50 L282,46 L300,22', ORANGE, 7, 'an-eclair', d + .15)).join(''),
  'niveau-6': o => [[372, 6, 0], [386, 5, .3], [377, 7, .7], [368, 4, 1.1], [383, 6, 1.5]].map(([x, r, d]) => o.bulle(x, 290, r, 110, d, '#7cc4f5')).join('')
    + o.reflet('r', '<path d="M205,160 q40,-35 110,-25 l8,45 -40,8 -18,-18 -22,28 -35,-5z"/>', .3) + o.etoile(318, 120, 20, 1.2),
  'niveau-7': o => `<circle cx="251" cy="153" r="37" fill="#fabf26"/><g class="an an-tourne-y" style="transform-origin:251px 153px"><path d="M251,120 L261,142 L286,145 L267,162 L272,186 L251,174 L230,186 L235,162 L216,145 L241,142Z" fill="#b97a0c"/></g>`
    + o.etoile(150, 85, 22, .4) + o.etoile(362, 100, 26, 1) + o.etoile(330, 62, 16, 1.6),
  'niveau-8': o => o.trait('M320,250 L320,287', '#fff', 8, 'an-curseur') + [[188, 6, 0], [205, 5, .5], [226, 7, .9], [197, 4, 1.4]].map(([x, r, d]) => o.bulle(x, 350, r, 65, d)).join(''),
  'niveau-9': o => o.morceau('m', '183,80 215,78 325,135 402,185 445,205 445,292 420,300 372,250 320,247 290,200 250,152 180,97', 'an-baguette', '405px 215px')
    + [[165, 362, 0], [268, 360, .35], [345, 362, .7], [150, 362, 1.1], [255, 362, 1.45], [343, 362, 1.8]].map(([x, y, d]) => o.bulle(x, y, 7, 55, d)).join('')
    + o.etoile(150, 110, 18, .2) + o.etoile(135, 165, 13, 1),
  'niveau-10': o => o.morceau('m', '138,82 205,62 310,88 310,205 275,232 145,232 138,180', 'an-bascule', '225px 165px') + o.etoile(315, 85, 18, 1.2),
  'niveau-11': o => [[0, 55, 143, 0], [58, 143, 58, .2], [-30, 143, 58, .4]].map(([a, rx, ry, d], i) =>
    `<ellipse class="an an-orbite" style="animation-delay:${d}s" transform="rotate(${a} 252 222)" cx="252" cy="222" rx="${rx}" ry="${ry}" pathLength="100" fill="none" stroke="${i === 1 ? '#2d9bff' : ORANGE}" stroke-width="22" stroke-linecap="round"/>`).join('')
    + o.trait('M323,97 L256,195 L289,197 L263,306 L335,181 L297,180 Z', '#fff3b0', 9, 'an-eclair', 1.2),
  'niveau-12': o => [0, 1, 2].map(d => o.trait('M65,305 L179,245 L289,245', '#ffd23c', 10, 'an-photon', d * .7)).join('')
    + [0, 1, 2, 3, 4, 5].map(i => `<polygon class="an an-eclair" style="animation-delay:${1 + i * .15}s" points="${345},${223 + i * 11} 437,${198 + i * 24} 437,${221 + i * 24} 345,${233 + i * 11}" fill="#fff"/>`).join(''),
  'niveau-13': o => o.morceau('m', '143,98 397,98 397,244 143,244', 'an-pese', '270px 240px')
    + o.trait('M196,309 L296,309', '#fff', 20, 'an-remplit', .5) + o.etoile(185, 130, 20, 1) + o.etoile(365, 140, 16, 1.5),
  'niveau-14': o => `<rect x="190" y="156" width="135" height="90" fill="#e4f0fc"/>`
    + `<g class="an an-droite">${o.trait('M198,187 L314,187 L285,165', NAVY, 13, '')}</g><g class="an an-gauche">${o.trait('M314,220 L198,220 L227,242', NAVY, 13, '')}</g>`
    + o.etoile(205, 135, 17, .3, '#fff') + o.etoile(295, 262, 14, 1.1, '#fff') + o.etoile(285, 140, 12, 1.8, '#fff'),
  'niveau-15': o => o.disque('m', 183, 265, 64, 'an-tourne') + o.reflet('r', o.rond(183, 265, 68), .8),
  'niveau-16': o => o.morceau('m', '150,60 345,60 345,163 264,175 234,175 150,163', 'an-balance', '249px 172px') + o.reflet('r', o.rond(249, 296, 92), .5),
  'niveau-17': o => o.reflet('r', o.rond(249, 300, 96), .2) + o.reflet('s', o.rond(249, 300, 96), 1.3) + o.etoile(150, 240, 20, .5) + o.etoile(358, 262, 24, 1.1) + o.etoile(330, 372, 16, 1.7),
  'niveau-18': o => o.morceau('ag', '144,196 186,192 196,215 200,262 160,285 138,285 124,264 112,258 128,222', 'an-aile-g', '198px 250px') + o.morceau('ad', '345,180 430,180 430,285 352,285 345,240', 'an-aile-d', '348px 262px') + FEU(),
  'niveau-19': o => [228, 296].map(x => [.3, 1.6].map(d => `<g class="an an-cligne" style="animation-delay:${d}s;transform-origin:${x}px 153px"><circle cx="${x}" cy="181" r="27" fill="#a5642f" stroke="${NAVY}" stroke-width="7"/><path d="M${x - 17},${188} q17,9 34,0" fill="none" stroke="${NAVY}" stroke-width="7" stroke-linecap="round"/></g>`).join('')).join('')
    + [[352, 0], [370, .5], [360, 1.1]].map(([x, d]) => o.bulle(x, 318, 6, 95, d, '#7cc4f5')).join(''),
  'niveau-20': o => [[181, 104, 21, 0], [246, 78, 28, .35], [313, 106, 21, .7]].map(([x, y, r, d], i) => o.disque('e' + i, x, y, r + 3, 'an-pulse', d, o.creme)).join('')
    + [[210, 0], [250, .4], [232, .9], [268, 1.3], [222, 1.7]].map(([x, d]) => o.bulle(x, 325, 8, 80, d)).join(''),
  'palier-1': o => o.reflet('r', '<path d="M100,200 q0,-95 135,-97 q105,2 105,97 v180 q0,22 -30,22 h-180 q-30,0 -30,-22z"/>', .2) + o.etoile(120, 110, 18, .9) + o.etoile(350, 130, 22, 1.5),
  'palier-2': o => `<rect x="207" y="172" width="32" height="40" fill="${o.creme}"/>` + [0, .8, 1.6].map(d => o.goutte(223, 178, 112, '#1b84ea', d) + o.onde(225, 303, 36, '#9fd4ff', d + .55)).join(''),
  'palier-3': o => o.morceau('m', '170,272 196,262 214,266 240,272 240,338 170,338', 'an-flamme', '205px 338px')
    + [[222, 7, 0], [240, 5, .45], [228, 6, .9], [246, 4, 1.4], [218, 5, 1.8]].map(([x, r, d]) => o.bulle(x, 238, r, 38, d)).join('')
    + o.trait('M268,150 q-14,-18 0,-34 q14,-16 0,-32', '#9db8d8', 7, 'an-vapeur', .4) + o.trait('M292,132 q-14,-18 0,-34 q14,-16 0,-32', '#9db8d8', 7, 'an-vapeur', 1.2),
  'palier-4': o => o.disque('a', 189, 126, 56, 'an-tourne', 0, o.creme) + o.disque('g', 380, 292, 41, 'an-tourne', 0, o.creme) + o.disque('e', 322, 108, 28, 'an-pulse', .4, o.creme)
    + o.morceau('f', '315,140 415,130 415,238 315,238', 'an-balance', '325px 238px'),
  'palier-5': o => [[190, 360, 0], [204, 362, .7], [286, 345, .3], [298, 348, 1.2], [358, 342, .9], [366, 345, 1.6], [180, 358, 1.4]].map(([x, y, d]) => o.bulle(x, y, 6, 40, d)).join('')
    + o.etoile(250, 95, 20, .6) + o.etoile(335, 140, 15, 1.4),
  'palier-6': o => o.morceau('m', '198,58 290,58 290,195 198,195', 'an-flamme', '243px 193px') + o.morceau('g', '135,75 197,75 197,200 135,200', 'an-rayons', '243px 140px') + o.morceau('d', '291,75 350,75 350,200 291,200', 'an-rayons', '243px 140px'),
};

// Effets communs, alternés avec l'animation propre pour varier
const DISQUE = '<circle cx="240" cy="240" r="197"/>';
const POINT = { 'niveau-16': [96, 205] };
const COMMUNS = {
  etincelles: o => [[130, 110, 20, 0], [372, 140, 24, .45], [350, 372, 18, .9], [160, 90, 13, 1.3], [398, 260, 14, 1.7]].map(([x, y, r, d]) => o.etoile(x, y, r, d)).join(''),
  point: (o, cle) => { const [x, y] = POINT[cle] || [102, 185]; return `<circle cx="${x}" cy="${y}" r="34" fill="${o.creme}"/><circle class="an an-saute" style="transform-origin:${x}px ${y + 31}px" cx="${x}" cy="${y}" r="31" fill="${BLEU}"/>`; },
  reflet: o => o.reflet('c', DISQUE),
};

export const EFFETS = ['motif', ...Object.keys(COMMUNS)];
export const CREMES = { 'niveau-1': '#fef5e6', 'niveau-2': '#fef5e6', 'niveau-3': '#fef5e6', 'niveau-4': '#fef5e6', 'niveau-5': '#fff6e5', 'niveau-6': '#fff6e5', 'niveau-7': '#fff6e5', 'niveau-8': '#fff6e5', 'niveau-9': '#fdf7e5', 'niveau-10': '#fdf7e5', 'niveau-11': '#fdf7e5', 'niveau-12': '#fef5e4', 'niveau-13': '#fff6e5', 'niveau-14': '#fff6e5', 'niveau-15': '#fff6e5', 'niveau-16': '#fdf7e5', 'niveau-17': '#fdf7e7', 'niveau-18': '#fdf7e7', 'niveau-19': '#fdf7e7', 'niveau-20': '#fdf7e7', 'palier-1': '#fdf7e5', 'palier-2': '#fdf7e5', 'palier-3': '#fef5e4', 'palier-4': '#fdf7e5', 'palier-5': '#fef6e1', 'palier-6': '#fef6e1' };

// cle : « niveau-3 » ou « palier-2 » ; renvoie le balisage SVG des calques de l'effet ('' si l'image n'a pas d'animation)
export function calques(cle, effet, url, prefixe) {
  if (!MOTIFS[cle]) return '';
  const o = outils(url, prefixe, CREMES[cle]);
  return effet === 'motif' ? MOTIFS[cle](o) : COMMUNS[effet](o, cle);
}

// Le motif propre revient une fois sur deux ; les autres effets se partagent le reste, sans répéter le précédent
export function effetSuivant(precedent, alea = Math.random) {
  if (precedent !== 'motif' && alea() < 0.6) return 'motif';
  const choix = EFFETS.slice(1).filter(e => e !== precedent);
  return choix[Math.floor(alea() * choix.length)];
}
export const DUREE_MS = 3400;
export const pauseMs = (alea = Math.random) => 3000 + Math.round(alea() * 8000);
