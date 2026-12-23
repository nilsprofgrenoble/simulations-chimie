// Modèle de la simulation 489 « Fission et fusion : défaut de masse et énergie libérée » (Tle STI2D). Fichier sans React, testé par sti2FisModele.test.mjs.
// Capacités (BO, annexe 2, terminale STI2D, « Propriétés des matériaux et organisation de la matière » ; jamais affichées à l'élève) :
//   distinguer une réaction de fission d'une réaction de fusion, l'équation étant donnée ; déterminer le défaut de masse, l'équation étant donnée ;
//   calculer l'énergie libérée, le défaut de masse étant connu.
// Masses des noyaux : masses atomiques usuelles (table AME) diminuées de la masse des électrons, en unités u, puis converties en kg.
export const NB = '\u00a0';
export const nbf = (v, d = 0) => { const [e, f] = Math.abs(v).toFixed(d).split('.'), g = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return `${v < 0 && Number(Math.abs(v).toFixed(d)) ? '−' : ''}${g}${f ? `,${f}` : ''}`; };
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance10 = n => `10${String(n).split('').map(c => SUP[c]).join('')}`;
export function sci(v, d = 2) { let n = Math.floor(Math.log10(v) + 1e-9), m = v / 10 ** n; if (Number(m.toFixed(d)) >= 10) { m /= 10; n++; } return `${nbf(m, d)}${NB}×${NB}${puissance10(n)}`; }

export const C = 3.00e8;                        // m/s
export const U = 1.660539e-27;                  // kg
// nom affiché, nombre de nucléons A, de protons Z, masse du noyau en u
export const NOYAUX = {
  n: { s: 'n', nom: 'neutron', A: 1, Z: 0, m: 1.008665 }, p: { s: 'H', nom: 'proton', A: 1, Z: 1, m: 1.007276 },
  D: { s: 'H', nom: 'deutérium', A: 2, Z: 1, m: 2.013553 }, T: { s: 'H', nom: 'tritium', A: 3, Z: 1, m: 3.015501 },
  He3: { s: 'He', nom: 'hélium 3', A: 3, Z: 2, m: 3.014932 }, He4: { s: 'He', nom: 'hélium 4', A: 4, Z: 2, m: 4.001506 },
  U235: { s: 'U', nom: 'uranium 235', A: 235, Z: 92, m: 234.993461 }, Sr94: { s: 'Sr', nom: 'strontium 94', A: 94, Z: 38, m: 93.894514 },
  Xe140: { s: 'Xe', nom: 'xénon 140', A: 140, Z: 54, m: 139.892018 }, Ba141: { s: 'Ba', nom: 'baryum 141', A: 141, Z: 56, m: 140.883690 },
  Kr92: { s: 'Kr', nom: 'krypton 92', A: 92, Z: 36, m: 91.906408 },
};
export const REACTIONS = {
  fis1: { genre: 'fission', nom: 'uranium 235 → strontium et xénon', avant: ['n', 'U235'], apres: ['Sr94', 'Xe140', 'n', 'n'], lieu: 'réacteur d’une centrale' },
  fis2: { genre: 'fission', nom: 'uranium 235 → baryum et krypton', avant: ['n', 'U235'], apres: ['Ba141', 'Kr92', 'n', 'n', 'n'], lieu: 'réacteur d’une centrale' },
  dt: { genre: 'fusion', nom: 'deutérium + tritium', avant: ['D', 'T'], apres: ['He4', 'n'], lieu: 'projet ITER' },
  dd: { genre: 'fusion', nom: 'deutérium + deutérium', avant: ['D', 'D'], apres: ['He3', 'n'], lieu: 'réacteurs de recherche' },
  he: { genre: 'fusion', nom: 'hélium 3 + hélium 3', avant: ['He3', 'He3'], apres: ['He4', 'p', 'p'], lieu: 'cœur du Soleil' },
};

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const symbole = k => { const x = NOYAUX[k]; return `${String(x.A).split('').map(c => SUP[c]).join('')}${String(x.Z).split('').map(c => SUB[c]).join('')}${x.s}`; };
const cote = l => { const g = []; l.forEach(k => { const e = g.find(x => x[0] === k); if (e) e[1]++; else g.push([k, 1]); }); return g.map(([k, q]) => `${q > 1 ? `${q} ` : ''}${symbole(k)}`).join(' + '); };
export const equation = r => `${cote(REACTIONS[r].avant)} → ${cote(REACTIONS[r].apres)}`;

// Masse d'un noyau en 10⁻²⁷ kg, arrondie à 4 décimales : c'est la valeur affichée, et celle des calculs
export const masse = k => Math.round(NOYAUX[k].m * U * 1e31) / 1e4;
export const total = l => Math.round(l.reduce((s, k) => s + masse(k), 0) * 1e4) / 1e4;
export const defaut = r => Math.round((total(REACTIONS[r].avant) - total(REACTIONS[r].apres)) * 1e4) / 1e4;   // en 10⁻²⁷ kg
export const energie = dm => dm * C * C;        // dm en kg, résultat en J
export const energieR = r => energie(defaut(r) * 1e-27);
export const nbReactions = (r, kg) => kg / (total(REACTIONS[r].avant) * 1e-27 - (REACTIONS[r].genre === 'fission' ? masse('n') * 1e-27 : 0));   // par kg de combustible (l'uranium seul pour une fission)
export const energieParKg = r => nbReactions(r, 1) * energieR(r);
export const PETROLE = 4.2e7;                   // J par kg brûlé (ordre de grandeur)

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length], rond = x => Number(x.toPrecision(6));
export const EQUATIONS = [
  ['¹₀n + ²³⁵₉₂U → ⁹⁹₄₀Zr + ¹³⁵₅₂Te + 2 ¹₀n', 'fission'], ['¹₀n + ²³⁹₉₄Pu → ¹⁰²₄₂Mo + ¹³⁵₅₂Te + 3 ¹₀n', 'fission'], ['¹₀n + ²³⁵₉₂U → ⁹⁰₃₆Kr + ¹⁴⁴₅₆Ba + 2 ¹₀n', 'fission'],
  ['¹₀n + ²³⁵₉₂U → ⁹⁵₃₉Y + ¹³⁹₅₃I + 2 ¹₀n', 'fission'], ['¹₀n + ²³³₉₂U → ¹³⁷₅₄Xe + ⁹⁴₃₈Sr + 3 ¹₀n', 'fission'],
  ['²₁H + ²₁H → ³₁H + ¹₁H', 'fusion'], ['²₁H + ³₂He → ⁴₂He + ¹₁H', 'fusion'], ['¹₁H + ²₁H → ³₂He', 'fusion'], ['³₁H + ³₁H → ⁴₂He + 2 ¹₀n', 'fusion'], ['⁴₂He + ⁴₂He → ⁸₄Be', 'fusion'],
];
export function tirageDefi(genre, avant, r = Math.random) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'type') { const [eq, vrai] = tire(EQUATIONS, r); d = { genre, eq, vrai }; }
    else if (genre === 'defaut') { const k = tire(Object.keys(REACTIONS), r); d = { genre, k, a: total(REACTIONS[k].avant), b: total(REACTIONS[k].apres), vrai: defaut(k) }; }
    else { const m = tire([1.2, 1.8, 2.4, 3.1, 3.6, 4.3, 5.2, 6.7], r), e = tire([-28, -29], r); d = { genre, m, e, vrai: rond(energie(Number(`${m}e${e}`))) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) break;
  }
  return d;
}
