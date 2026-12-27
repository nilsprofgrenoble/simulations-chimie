// ====================================================
//  LA CHARGE CACHÉE : l'élève promène une charge d'essai positive, relève les forces, puis montre où est la charge cachée et son signe.
//  Modèle sans dessin (schéma de 480 × 380). Dessins : ChargeCachee.jsx. Test : node src/chargeModele.test.mjs
// ====================================================
export const W = 480, H = 380, TOLERANCE = 50;
const K = 9e5;                                       // échelle du dessin : force en unités du schéma, en 1/d²
export const borner = (v, a, b) => Math.max(a, Math.min(b, v));

/** Force subie par la charge d'essai positive en (x, y) : somme des forces de Coulomb, en 1/d². */
export function force(charges, x, y) {
  let fx = 0, fy = 0;
  for (const c of charges) { const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy) || 1, f = c.s * K / Math.max(r, 24) ** 2; fx += f * dx / r; fy += f * dy / r; }
  return [fx, fy];
}
/** Longueur dessinée : proportionnelle à la force quand elle est faible, jamais plus que m. */
export const dessinee = ([x, y], m) => { const n = Math.hypot(x, y); return n ? [x * m / (n + m), y * m / (n + m)] : [0, 0]; };

const inconnus = 'Deux charges sont cachées dans cette boîte. Leurs signes ne sont pas donnés.';
const seule = 'Une charge est cachée dans cette boîte.', deux = 'Deux charges de signes opposés sont cachées dans cette boîte.';
export const CHARGES = [
  { cle: 'charge-cachee-a-doigt', type: 'charge', nom: 'Boîte A : une charge à trouver', enonce: seule, charges: [{ x: 338, y: 128, s: -1 }] },
  { cle: 'charge-cachee-b-doigt', type: 'charge', nom: 'Boîte B : une charge à trouver', enonce: seule, charges: [{ x: 122, y: 262, s: 1 }] },
  { cle: 'charge-cachee-c-doigt', type: 'charge', nom: 'Boîte C : deux charges à trouver', enonce: deux, charges: [{ x: 356, y: 284, s: 1 }, { x: 118, y: 118, s: -1 }] },
  // « pareils » : les deux repères ne se distinguent pas par le signe (signes inconnus, ou deux astres)
  { cle: 'charge-cachee-d-doigt', type: 'charge', pareils: true, nom: 'Boîte D : deux charges, signes inconnus', enonce: inconnus, charges: [{ x: 128, y: 248, s: 1 }, { x: 352, y: 132, s: 1 }] },
  { cle: 'charge-cachee-e-doigt', type: 'charge', pareils: true, nom: 'Boîte E : deux charges, signes inconnus', enonce: inconnus, charges: [{ x: 110, y: 110, s: -1 }, { x: 366, y: 256, s: -1 }] },
  { cle: 'masse-cachee-a-doigt', type: 'charge', masse: true, nom: 'La masse cachée : un astre à trouver', enonce: 'Un astre invisible se trouve dans cette zone de l’espace.', charges: [{ x: 134, y: 126, s: -1 }] },
  { cle: 'masse-cachee-b-doigt', type: 'charge', masse: true, pareils: true, nom: 'La masse cachée : deux astres à trouver', enonce: 'Deux astres invisibles, de même masse, se trouvent dans cette zone de l’espace.', charges: [{ x: 124, y: 270, s: -1 }, { x: 348, y: 112, s: -1 }] },
];
/** Une boîte au hasard, du même genre que le modèle donné. */
export function boiteAuHasard(a, h = Math.random) {
  const hasard = () => (h() < 0.5 ? 1 : -1), s = a.masse ? -1 : hasard(), l = [];
  while (l.length < a.charges.length) {
    const c = { x: Math.round(70 + h() * (W - 140)), y: Math.round(70 + h() * (H - 140)), s: !l.length || a.masse ? s : a.pareils ? hasard() : -s };
    if (Math.hypot(c.x - W / 2, c.y - H / 2) > 70 && l.every(o => Math.hypot(o.x - c.x, o.y - c.y) > 170)) l.push(c);
  }
  return a.pareils ? l.sort((u, v) => u.x - v.x) : l;
}

/** Poser un repère { x, y, s } : un seul par signe, et un seul en tout s'il n'y a qu'une charge.
 *  Boîtes « pareils » : un repère posé tout près d'un autre le remplace, sinon le plus ancien s'en va. */
export const poser = (reperes, r, a) => (a.pareils
  ? [...reperes.filter(o => Math.hypot(o.x - r.x, o.y - r.y) > TOLERANCE), r].slice(-a.charges.length)
  : [...reperes.filter(o => a.charges.length > 1 && o.s !== r.s), r]);
/** Pour chaque charge cachée : 'juste', 'signe' (bon endroit, mauvais signe) ou 'loin'. */
export function juger(charges, reperes) {
  const pres = (r, c) => Math.hypot(r.x - c.x, r.y - c.y) <= TOLERANCE;
  return charges.map(c => ({ c, code: reperes.some(r => r.s === c.s && pres(r, c)) ? 'juste' : reperes.some(r => pres(r, c)) ? 'signe' : 'loin' }));
}
export const reussi = (charges, reperes) => reperes.length === charges.length && juger(charges, reperes).every(j => j.code === 'juste');

// Codage en deux nombres (questions en direct) : la case du repère +, puis celle du repère − (cases de 10 unités ; 0 : pas de repère)
const C = 10, NX = W / C, NY = H / C, N = NX * NY + 1;
const case_ = r => (r ? Math.min(NY - 1, Math.floor(r.y / C)) * NX + Math.min(NX - 1, Math.floor(r.x / C)) + 1 : 0);
const centre = (n, s) => ({ x: ((n - 1) % NX + 0.5) * C, y: (Math.floor((n - 1) / NX) + 0.5) * C, s });
// Boîtes « pareils » : un nombre par repère, le signe étant compté dans le numéro (les négatifs après les positifs).
const M = 2 * NX * NY + 1;
const numero = r => (r ? case_(r) + (r.s < 0 ? NX * NY : 0) : 0);
export const coderReperes = (l, a) => (a?.pareils ? [0, 1].map(i => (numero(l[i]) + 0.5) / M) : [1, -1].map(s => (case_(l.find(r => r.s === s)) + 0.5) / N));
export const decoderReperes = (t, a) => t.flatMap((v, i) => {
  if (!a?.pareils) { const n = Math.min(N - 1, Math.floor(v * N)); return n ? [centre(n, i ? -1 : 1)] : []; }
  const n = Math.min(M - 1, Math.floor(v * M)); return n ? [centre((n - 1) % (NX * NY) + 1, n > NX * NY ? -1 : 1)] : [];
});
/** Le repère tel que le serveur le garde : l'élève est jugé partout sur la même position. */
export const arrondir = r => centre(case_(r), r.s);

/** Zones justes du carré [0, 1]² (corrigé envoyé au serveur) : des bandes de cases voisines, pour chaque signe. */
export function zonesJustes({ charges, pareils }) {
  const T = pareils ? M : N, e = 0.1 / T, bandes = c => {
    if (!c) return [[0, T]];
    const l = [], d0 = pareils && c.s < 0 ? NX * NY : 0;
    for (let n = 1; n < N; n++) { const p = centre(n, c.s), k = n + d0; if (Math.hypot(p.x - c.x, p.y - c.y) > TOLERANCE) continue; const d = l.at(-1); if (d && d[1] === k) d[1] = k + 1; else l.push([k, k + 1]); }
    return l;
  };
  const arr = v => Math.round(v * 1e6) / 1e6;
  const rectangles = (u, v) => bandes(u).flatMap(([x0, x1]) => bandes(v).map(([y0, y1]) => [x0 / T + e, y0 / T + e, x1 / T - e, y1 / T - e].map(arr)));
  const [p, q] = charges;
  return pareils ? [...rectangles(p, q), ...rectangles(q, p)] : rectangles(charges.find(o => o.s === 1), charges.find(o => o.s === -1));
}

export function bilanCharge(a, reponses) {
  const j = reponses.map(r => juger(a.charges, r));
  return { total: reponses.length, reussis: reponses.filter(r => reussi(a.charges, r)).length,
    charges: a.charges.map((c, i) => ({ c, juste: j.filter(l => l[i].code === 'juste').length, signe: j.filter(l => l[i].code === 'signe').length, loin: j.filter(l => l[i].code === 'loin').length })) };
}
export const exemplesCharge = a => Array.from({ length: 24 }, (_, n) => {
  const t = n * 2.4, r = n % 6 === 5 ? 120 : 8 + (n * 7) % 34, inverse = n % 4 === 3 ? -1 : 1;
  return coderReperes(a.charges.map(c => ({ x: borner(c.x + r * Math.cos(t), 5, W - 5), y: borner(c.y + r * Math.sin(t), 5, H - 5), s: a.masse ? c.s : c.s * inverse })), a);
});
