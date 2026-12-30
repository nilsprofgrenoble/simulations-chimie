// Le cristal de la classe (supabase/94) : un grain de quartz par bonne réponse aux questions en direct, sans aucun nom.
// La suite des places est fixée par la classe (graine) : le cristal grandit toujours de la même façon et ne change jamais de forme.
// Test : node src/cristalModele.test.mjs
import { lieuxDe } from './interactifChapitres.js';

const alea = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), (s ^ s >>> 14) >>> 0) / 4294967296);
export const germe = (g, k) => { let h = k; for (const c of String(g)) h = h * 31 + c.charCodeAt(0) | 0; return alea(h || 1); };
const VOISINS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

/** Flocon, dessiné quand l'appareil ne sait pas afficher la géode en 3D (src/geode) : réseau hexagonal, symétrie d'ordre 6 (chaque place est remplie avec ses cinq images par rotation). [[a, b]…] */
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

/** Une variété de quartz par chapitre. coul : pastille de la légende ; absorbe, chemin : couleur transmise après cette longueur de cristal (rendu 3D). */
export const VARIETES = [
  { nom: 'Cristal de roche', coul: '#f4fbff', absorbe: '#eef7fc', chemin: 4 }, { nom: 'Améthyste', coul: '#a866ee', absorbe: '#b67af0', chemin: 1.35 },
  { nom: 'Citrine', coul: '#ffc234', absorbe: '#ffd257', chemin: 2.8 }, { nom: 'Quartz rose', coul: '#ff9db4', absorbe: '#ffb3cb', chemin: 2.6 },
  { nom: 'Prasiolite', coul: '#7fdc9d', absorbe: '#8fe0ae', chemin: 2 }, { nom: 'Quartz bleu', coul: '#5b9df5', absorbe: '#7db2fa', chemin: 2.1 },
  { nom: 'Jacinthe de Compostelle', coul: '#f0603f', absorbe: '#f27a5c', chemin: 1.7 }, { nom: 'Quartz fumé', coul: '#a07c5e', absorbe: '#b9937a', chemin: 2.1 }];

/** Les couches du serveur, dans l'ordre du temps, avec le chapitre et sa couleur. Une activité (clé) est rangée dans son chapitre :
 *  celui que la classe a déjà travaillé si elle en compte plusieurs, sinon le premier. nomDe(chapitre) rend son nom, ou rien. */
export function ranger(couches, nomDe) {
  const connus = new Set(couches.map(k => k.c).filter(c => nomDe(c))), ordre = [];
  return couches.map((k, rang) => {
    let c = k.c;
    if (!nomDe(c)) { const l = lieuxDe(c.replace(/-pari$/, '')).map(x => x.chap).filter(x => nomDe(x)); c = l.find(x => connus.has(x)) || l[0] || ''; }
    if (!ordre.includes(c)) ordre.push(c);
    const v = ordre.indexOf(c) % VARIETES.length;
    return { n: k.n, j: k.j, s: k.s, rang, v, chap: c, nom: nomDe(c) || 'Autres questions', coul: VARIETES[v].coul };
  });
}
export const total = couches => couches.reduce((s, k) => s + k.n, 0);
/** Les couches de la séance s passent en dernier : ce sont elles qui viennent se poser. */
export const enDernier = (rangees, s) => [...rangees.filter(k => k.s !== s), ...rangees.filter(k => k.s === s)];
/** Une couleur par grain. */
export const teintes = rangees => rangees.flatMap(k => Array(k.n).fill(k.coul));
/** Légende : un chapitre par ligne, dans l'ordre d'arrivée ; e : ses étoiles. Les chapitres qui n'ont que des étoiles viennent à la fin. */
export function legende(rangees, etoiles = []) {
  const m = new Map(); rangees.forEach(k => { const x = m.get(k.chap); if (x) x.n += k.n; else m.set(k.chap, { chap: k.chap, nom: k.nom, coul: k.coul, pierre: VARIETES[k.v].nom, n: k.n }); });
  const e = new Map(etoiles.map(x => [x.chap, x.e]));
  return [...[...m.values()].map(x => ({ ...x, e: e.get(x.chap) || 0 })), ...etoiles.filter(x => !m.has(x.chap)).map(x => ({ chap: x.chap, nom: x.nom, coul: '#d9b84c', pierre: 'Pyrite', n: 0, e: x.e }))];
}
/** Une étape par jour de séance : { j, fin } où fin = nombre de couches à montrer. */
export const etapes = rangees => rangees.reduce((l, k, i) => { const d = l[l.length - 1]; if (d && d.j === k.j) d.fin = i + 1; else l.push({ j: k.j, fin: i + 1 }); return l; }, []);

/** Étoiles des exercices (supabase/96 : [{ k: exercice, e }]) réunies par chapitre : [{ chap, nom, e }], du plus au moins étoilé.
 *  Un exercice commun à plusieurs chapitres va à celui que la classe a déjà travaillé en direct, sinon au plus étoilé, sinon au premier. lieux(k) : ses chapitres. */
export function parChapitre(etoiles, rangees, lieux, nomDe) {
  const vus = new Set(rangees.map(c => c.chap)), poids = new Map(), l = etoiles.filter(x => x.e > 0).map(x => ({ e: x.e, c: lieux(x.k).filter(c => nomDe(c)) }));
  for (const x of l) for (const c of x.c) poids.set(c, (poids.get(c) || 0) + x.e / x.c.length);
  const m = new Map();
  for (const x of l) { const c = [...x.c].sort((a, b) => vus.has(b) - vus.has(a) || poids.get(b) - poids.get(a))[0] || ''; m.set(c, (m.get(c) || 0) + x.e); }
  return [...m].map(([chap, e]) => ({ chap, nom: nomDe(chap) || 'Autres exercices', e })).sort((a, b) => b.e - a.e || (a.chap < b.chap ? -1 : 1));
}
export const totalEtoiles = l => l.reduce((s, x) => s + x.e, 0);
