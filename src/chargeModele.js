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

const seule = 'Une charge est cachée dans cette boîte.', deux = 'Deux charges de signes opposés sont cachées dans cette boîte.';
export const CHARGES = [
  { cle: 'charge-cachee-a-doigt', type: 'charge', nom: 'Boîte A : une charge à trouver', enonce: seule, charges: [{ x: 338, y: 128, s: -1 }] },
  { cle: 'charge-cachee-b-doigt', type: 'charge', nom: 'Boîte B : une charge à trouver', enonce: seule, charges: [{ x: 122, y: 262, s: 1 }] },
  { cle: 'charge-cachee-c-doigt', type: 'charge', nom: 'Boîte C : deux charges à trouver', enonce: deux, charges: [{ x: 356, y: 284, s: 1 }, { x: 118, y: 118, s: -1 }] },
];
/** Une boîte au hasard, avec autant de charges que le modèle donné. */
export function boiteAuHasard(nb, h = Math.random) {
  const s = h() < 0.5 ? 1 : -1, l = [];
  while (l.length < nb) {
    const c = { x: Math.round(70 + h() * (W - 140)), y: Math.round(70 + h() * (H - 140)), s: l.length ? -s : s };
    if (Math.hypot(c.x - W / 2, c.y - H / 2) > 70 && l.every(o => Math.hypot(o.x - c.x, o.y - c.y) > 170)) l.push(c);
  }
  return l;
}

/** Poser un repère { x, y, s } : un seul par signe, et un seul en tout s'il n'y a qu'une charge. */
export const poser = (reperes, r, nb) => [...reperes.filter(o => nb > 1 && o.s !== r.s), r];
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
export const coderReperes = l => [1, -1].map(s => (case_(l.find(r => r.s === s)) + 0.5) / N);
export const decoderReperes = t => t.flatMap((v, i) => { const n = Math.min(N - 1, Math.floor(v * N)); return n ? [centre(n, i ? -1 : 1)] : []; });
/** Le repère tel que le serveur le garde : l'élève est jugé partout sur la même position. */
export const arrondir = r => centre(case_(r), r.s);

/** Zones justes du carré [0, 1]² (corrigé envoyé au serveur) : des bandes de cases voisines, pour chaque signe. */
export function zonesJustes(charges) {
  const e = 0.1 / N, bandes = s => {
    const c = charges.find(o => o.s === s); if (!c) return [[0, 1]];
    const l = [];
    for (let n = 1; n < N; n++) { const p = centre(n, s); if (Math.hypot(p.x - c.x, p.y - c.y) > TOLERANCE) continue; const d = l.at(-1); if (d && d[1] === n) d[1] = n + 1; else l.push([n, n + 1]); }
    return l;
  };
  const a = v => Math.round(v * 1e6) / 1e6;
  return bandes(1).flatMap(([x0, x1]) => bandes(-1).map(([y0, y1]) => [x0 / N + e, y0 / N + e, x1 / N - e, y1 / N - e].map(a)));
}

export function bilanCharge(a, reponses) {
  const j = reponses.map(r => juger(a.charges, r));
  return { total: reponses.length, reussis: reponses.filter(r => reussi(a.charges, r)).length,
    charges: a.charges.map((c, i) => ({ c, juste: j.filter(l => l[i].code === 'juste').length, signe: j.filter(l => l[i].code === 'signe').length, loin: j.filter(l => l[i].code === 'loin').length })) };
}
export const exemplesCharge = a => Array.from({ length: 24 }, (_, n) => {
  const t = n * 2.4, r = n % 6 === 5 ? 120 : 8 + (n * 7) % 34, inverse = n % 4 === 3 ? -1 : 1;
  return coderReperes(a.charges.map(c => ({ x: borner(c.x + r * Math.cos(t), 5, W - 5), y: borner(c.y + r * Math.sin(t), 5, H - 5), s: c.s * inverse })));
});
