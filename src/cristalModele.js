// Le cristal de la classe (supabase/94) : une particule par bonne réponse aux questions en direct, sans aucun nom.
// La suite des places est fixée par la classe (graine) : le cristal grandit toujours de la même façon et ne change jamais de forme.
// Test : node src/cristalModele.test.mjs
import { lieuxDe } from './interactifChapitres.js';

const alea = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), (s ^ s >>> 14) >>> 0) / 4294967296);
const germe = (g, k) => { let h = k; for (const c of String(g)) h = h * 31 + c.charCodeAt(0) | 0; return alea(h || 1); };
const VOISINS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

/** Flocon : réseau hexagonal, symétrie d'ordre 6 (chaque place est remplie avec ses cinq images par rotation). [[a, b]…] */
export function glace(graine, N) {
  const r = germe(graine, 0), g = [0, 1.6 + r() * 1.2, .5 + r() * .6, .12 + r() * .4, .1, .6, 1];
  const vu = new Set(['0,0']), l = [[0, 0]], bord = new Map();
  const voir = (a, b) => VOISINS.forEach(([u, v]) => {
    const k = `${a + u},${b + v}`; if (vu.has(k)) return;
    const p = bord.get(k); if (p) p.n += 1; else bord.set(k, { a: a + u, b: b + v, n: 1, u: r(), d: 1 + .03 * Math.hypot(a + u + (b + v) / 2, (b + v) * .87) });
  });
  voir(0, 0);
  while (l.length < N) {
    let m = -1, c; for (const p of bord.values()) { const s = g[p.n] * (1 + p.u * .9) / p.d; if (s > m) { m = s; c = p; } }
    let { a, b } = c;
    for (let i = 0; i < 6; i++) { const k = `${a},${b}`; if (!vu.has(k)) { vu.add(k); bord.delete(k); l.push([a, b]); voir(a, b); } [a, b] = [-b, a + b]; }
  }
  return l.slice(0, N);
}

/** Sel de cuisine : réseau cubique du chlorure de sodium, ions chlorure et sodium alternés dans les trois directions. [[x, y, z]…] */
export function sel(graine, N) {
  const r = germe(graine, 7), e = [0, 0, 0].map(() => .8 + r() * .4), sg = Math.floor(r() * 1e9);
  const bruit = (x, y, z) => alea(sg + (x + 99) * 73856093 ^ (y + 99) * 19349663 ^ (z + 99) * 83492791)();   // fixé par la place, pas par N
  const R = Math.ceil(Math.cbrt(N) * .75) + 2, l = [];
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++)
    l.push([x, y, z, Math.max(Math.abs(x) * e[0], Math.abs(y) * e[1], Math.abs(z) * e[2]) + bruit(x, y, z) * .55 + (Math.abs(x) + Math.abs(y) + Math.abs(z)) * .03]);
  return l.sort((a, b) => a[3] - b[3]).slice(0, N).map(p => p.slice(0, 3));
}
export const estSodium = p => (p[0] + p[1] + p[2]) % 2 !== 0;

export const COULEURS = ['#ffffff', '#7fdcec', '#ffd13b', '#ff8b70', '#d3a6ff', '#a5e26a', '#4f9be8', '#ffb03b', '#ffc9bd', '#5fd3a5'];

/** Les couches du serveur, dans l'ordre du temps, avec le chapitre et sa couleur. Une activité (clé) est rangée dans son chapitre :
 *  celui que la classe a déjà travaillé si elle en compte plusieurs, sinon le premier. nomDe(chapitre) rend son nom, ou rien. */
export function ranger(couches, nomDe) {
  const connus = new Set(couches.map(k => k.c).filter(c => nomDe(c))), ordre = [];
  return couches.map(k => {
    let c = k.c;
    if (!nomDe(c)) { const l = lieuxDe(c.replace(/-pari$/, '')).map(x => x.chap).filter(x => nomDe(x)); c = l.find(x => connus.has(x)) || l[0] || ''; }
    if (!ordre.includes(c)) ordre.push(c);
    return { n: k.n, j: k.j, s: k.s, chap: c, nom: nomDe(c) || 'Autres questions', coul: COULEURS[ordre.indexOf(c) % COULEURS.length] };
  });
}
export const total = couches => couches.reduce((s, k) => s + k.n, 0);
/** Les couches de la séance s passent en dernier : ce sont elles qui viennent se poser. */
export const enDernier = (rangees, s) => [...rangees.filter(k => k.s !== s), ...rangees.filter(k => k.s === s)];
/** Une couleur par particule. */
export const teintes = rangees => rangees.flatMap(k => Array(k.n).fill(k.coul));
/** Légende : un chapitre par ligne, dans l'ordre d'arrivée. */
export function legende(rangees) {
  const m = new Map(); rangees.forEach(k => { const x = m.get(k.chap); if (x) x.n += k.n; else m.set(k.chap, { nom: k.nom, coul: k.coul, n: k.n }); });
  return [...m.values()];
}
/** Une étape par jour de séance : { j, fin } où fin = nombre de couches à montrer. */
export const etapes = rangees => rangees.reduce((l, k, i) => { const d = l[l.length - 1]; if (d && d.j === k.j) d.fin = i + 1; else l.push({ j: k.j, fin: i + 1 }); return l; }, []);
