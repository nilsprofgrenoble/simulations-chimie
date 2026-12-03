// ====================================================
//  Modèle de la simulation 378 « Nombre d'oxydation : oxydant, réducteur et électrons échangés » (TSTL, PCM, séquence 3).
//  1) Nombre d'oxydation (n.o) d'un élément dans une espèce inorganique : règles du programme (corps simple : 0 ; ion monoatomique : charge ;
//     H à +I, O à −II sauf peroxyde ; somme des n.o = charge de l'espèce).
//  2) Demi-équations écrites dans le sens de la réduction : Ox + m H⁺ + n e⁻ → Red + p H₂O, et réaction = combinaison qui égalise les électrons ;
//     la conservation des éléments et des charges est VÉRIFIÉE par le calcul (test node).
//  Espèces et réactions choisies hors des documents du cours (liste interdite dans claude/plan_TSTL_fin_programme.md).
// ====================================================

export const ROMAIN = n => (n === 0 ? '0' : `${n > 0 ? '+' : '−'}${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][Math.abs(n)]}`);
export const CHI = { H: 2.20, O: 3.44, N: 3.04, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66, C: 2.55, Fe: 1.83, V: 1.63, Cr: 1.66, P: 2.19, Mn: 1.55 };

// Espèces : f = formule affichée, el = composition, q = charge, x = élément dont on cherche le n.o, nom = nom usuel
const E = (f, nom, el, q, x, extra = {}) => ({ f, nom, el, q, x, ...extra });
export const ESPECES = {
  NH3: E('NH₃', 'ammoniac', { N: 1, H: 3 }, 0, 'N'), NH4: E('NH₄⁺', 'ion ammonium', { N: 1, H: 4 }, 1, 'N'), N2: E('N₂', 'diazote', { N: 2 }, 0, 'N'),
  N2O: E('N₂O', 'protoxyde d’azote', { N: 2, O: 1 }, 0, 'N'), NO: E('NO', 'monoxyde d’azote', { N: 1, O: 1 }, 0, 'N'), NO2m: E('NO₂⁻', 'ion nitrite', { N: 1, O: 2 }, -1, 'N'),
  NO2: E('NO₂', 'dioxyde d’azote', { N: 1, O: 2 }, 0, 'N'), NO3: E('NO₃⁻', 'ion nitrate', { N: 1, O: 3 }, -1, 'N'),
  H2S: E('H₂S', 'sulfure d’hydrogène', { S: 1, H: 2 }, 0, 'S'), S: E('S', 'soufre', { S: 1 }, 0, 'S'), SO2: E('SO₂', 'dioxyde de soufre', { S: 1, O: 2 }, 0, 'S'),
  SO3: E('SO₃²⁻', 'ion sulfite', { S: 1, O: 3 }, -2, 'S'), SO4: E('SO₄²⁻', 'ion sulfate', { S: 1, O: 4 }, -2, 'S'), S2O3: E('S₂O₃²⁻', 'ion thiosulfate', { S: 2, O: 3 }, -2, 'S'),
  HCl: E('HCl', 'chlorure d’hydrogène', { H: 1, Cl: 1 }, 0, 'Cl'), Cl2: E('Cl₂', 'dichlore', { Cl: 2 }, 0, 'Cl'), Clm: E('Cl⁻', 'ion chlorure', { Cl: 1 }, -1, 'Cl'),
  ClO: E('ClO⁻', 'ion hypochlorite', { Cl: 1, O: 1 }, -1, 'Cl'), ClO2m: E('ClO₂⁻', 'ion chlorite', { Cl: 1, O: 2 }, -1, 'Cl'), ClO4: E('ClO₄⁻', 'ion perchlorate', { Cl: 1, O: 4 }, -1, 'Cl'),
  Brm: E('Br⁻', 'ion bromure', { Br: 1 }, -1, 'Br'), Br2: E('Br₂', 'dibrome', { Br: 2 }, 0, 'Br'), BrO3: E('BrO₃⁻', 'ion bromate', { Br: 1, O: 3 }, -1, 'Br'),
  Im: E('I⁻', 'ion iodure', { I: 1 }, -1, 'I'), I2: E('I₂', 'diiode', { I: 2 }, 0, 'I'), IO3: E('IO₃⁻', 'ion iodate', { I: 1, O: 3 }, -1, 'I'),
  CH4: E('CH₄', 'méthane', { C: 1, H: 4 }, 0, 'C'), CO: E('CO', 'monoxyde de carbone', { C: 1, O: 1 }, 0, 'C'), CO2: E('CO₂', 'dioxyde de carbone', { C: 1, O: 2 }, 0, 'C'),
  Fe: E('Fe', 'fer', { Fe: 1 }, 0, 'Fe'), Fe2: E('Fe²⁺', 'ion fer(II)', { Fe: 1 }, 2, 'Fe'), Fe3: E('Fe³⁺', 'ion fer(III)', { Fe: 1 }, 3, 'Fe'), Fe2O3: E('Fe₂O₃', 'oxyde de fer(III)', { Fe: 2, O: 3 }, 0, 'Fe'),
  VO2p: E('VO₂⁺', 'ion dioxovanadium(V)', { V: 1, O: 2 }, 1, 'V'), VOp: E('VO²⁺', 'ion oxovanadium(IV)', { V: 1, O: 1 }, 2, 'V'),
  CrO4: E('CrO₄²⁻', 'ion chromate', { Cr: 1, O: 4 }, -2, 'Cr'), Cr3: E('Cr³⁺', 'ion chrome(III)', { Cr: 1 }, 3, 'Cr'),
  H2PO4: E('H₂PO₄⁻', 'ion dihydrogénophosphate', { P: 1, H: 2, O: 4 }, -1, 'P'), PO4: E('PO₄³⁻', 'ion phosphate', { P: 1, O: 4 }, -3, 'P'),
  H2: E('H₂', 'dihydrogène', { H: 2 }, 0, 'H'), Hp: E('H⁺', 'ion hydrogène', { H: 1 }, 1, 'H'), O2: E('O₂', 'dioxygène', { O: 2 }, 0, 'O'),
  H2O: E('H₂O', 'eau', { H: 2, O: 1 }, 0, 'O'), H2O2: E('H₂O₂', 'eau oxygénée', { H: 2, O: 2 }, 0, 'O', { peroxyde: true }),
};

// n.o par défaut des éléments « connus » (programme) : H +I, O −II (−I dans un peroxyde)
export function noConnu(sp, el) { if (el === 'H') return 1; if (el === 'O') return sp.peroxyde ? -1 : -2; return null; }
// n.o (moyen) de l'élément x dans l'espèce : (charge − Σ autres) / nombre d'atomes de x
export function no(sp, x = sp.x) {
  const els = Object.keys(sp.el);
  if (els.length === 1) return sp.q / sp.el[x];                    // corps simple (q = 0) ou ion monoatomique
  let autres = 0; for (const e of els) if (e !== x) { const v = noConnu(sp, e); if (v == null) return null; autres += v * sp.el[e]; }
  return (sp.q - autres) / sp.el[x];
}
// Étapes de calcul affichables : [{el, n, no}] pour les éléments connus et l'inconnue
export function bilanNo(sp, x = sp.x) {
  return Object.keys(sp.el).map(e => ({ el: e, n: sp.el[e], no: e === x ? no(sp, x) : noConnu(sp, e) }));
}
// Classement d'un élément selon son électronégativité (pour l'animation : vers qui glissent les électrons)
export const plusElectronegatif = (a, b) => (CHI[a] >= CHI[b] ? a : b);

// ---------- demi-équations (sens de la réduction) ----------
// { ox, red, a, b, h, w, e } : a Ox + h H⁺ + e e⁻ → b Red + w H₂O
const D = (ox, red, a, b, h, w, e) => ({ ox, red, a, b, h, w, e });
export const DEMI = {
  ClO_Cl: D('ClO', 'Clm', 1, 1, 2, 1, 2), Br2_Br: D('Br2', 'Brm', 1, 2, 0, 0, 2), Cl2_Cl: D('Cl2', 'Clm', 1, 2, 0, 0, 2),
  Fe3_Fe2: D('Fe3', 'Fe2', 1, 1, 0, 0, 1), IO3_I2: D('IO3', 'I2', 2, 1, 12, 6, 10), I2_I: D('I2', 'Im', 1, 2, 0, 0, 2),
  VO2_VO: D('VO2p', 'VOp', 1, 1, 2, 1, 1), NO3_NO: D('NO3', 'NO', 1, 1, 4, 2, 3), H2O2_H2O: D('H2O2', 'H2O', 1, 2, 2, 0, 2),
  O2_H2O: D('O2', 'H2O', 1, 2, 4, 0, 4), SO4_SO3: D('SO4', 'SO3', 1, 1, 2, 1, 2), H_H2: D('Hp', 'H2', 2, 1, 0, 0, 2),
  CrO4_Cr: D('CrO4', 'Cr3', 1, 1, 8, 4, 3), BrO3_Br: D('BrO3', 'Brm', 1, 1, 6, 3, 6),
};
// Réactions : oxydant du couple 1 (réduit) + réducteur du couple 2 (oxydé) ; titre et contexte inventés pour la simulation
export const REACTIONS = [
  { id: 'hypo', d1: 'ClO_Cl', d2: 'Br2_Br', titre: 'ions hypochlorite et ions bromure (milieu acide)' },
  { id: 'chlore', d1: 'Cl2_Cl', d2: 'Fe3_Fe2', titre: 'dichlore et ions fer(II)' },
  { id: 'iodate', d1: 'IO3_I2', d2: 'I2_I', titre: 'ions iodate et ions iodure (milieu acide)' },
  { id: 'vanadium', d1: 'VO2_VO', d2: 'Fe3_Fe2', titre: 'ions dioxovanadium(V) et ions fer(II) (milieu acide)' },
  { id: 'nitrate', d1: 'NO3_NO', d2: 'Fe3_Fe2', titre: 'ions nitrate et ions fer(II) (milieu acide)' },
  { id: 'peroxyde', d1: 'H2O2_H2O', d2: 'Fe3_Fe2', titre: 'eau oxygénée et ions fer(II) (milieu acide)' },
  { id: 'sulfite', d1: 'O2_H2O', d2: 'SO4_SO3', titre: 'dioxygène et ions sulfite' },
  { id: 'hydrogene', d1: 'Cl2_Cl', d2: 'H_H2', titre: 'dichlore et dihydrogène' },
  { id: 'bromate', d1: 'BrO3_Br', d2: 'Fe3_Fe2', titre: 'ions bromate et ions fer(II) (milieu acide)' },
];
export const REAC = Object.fromEntries(REACTIONS.map(r => [r.id, r]));

const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
// Multiplicateurs qui égalisent les électrons
export function multiplicateurs(r) { const e1 = DEMI[r.d1].e, e2 = DEMI[r.d2].e, m = (e1 * e2) / pgcd(e1, e2); return { k1: m / e1, k2: m / e2, ne: m }; }

// Combinaison : k1 × (demi 1 dans le sens de la réduction) + k2 × (demi 2 dans le sens de l'oxydation), puis simplification de H⁺, H₂O et e⁻
export function combiner(r, k1, k2) {
  const a = DEMI[r.d1], b = DEMI[r.d2], G = {}, Dr = {};
  const aj = (cote, sp, n) => { if (n) cote[sp] = (cote[sp] || 0) + n; };
  aj(G, a.ox, k1 * a.a); aj(G, 'Hp', k1 * a.h); aj(G, 'e', k1 * a.e); aj(Dr, a.red, k1 * a.b); aj(Dr, 'H2O', k1 * a.w);
  aj(G, b.red, k2 * b.b); aj(G, 'H2O', k2 * b.w); aj(Dr, b.ox, k2 * b.a); aj(Dr, 'Hp', k2 * b.h); aj(Dr, 'e', k2 * b.e);
  for (const s of new Set([...Object.keys(G), ...Object.keys(Dr)])) {
    const m = Math.min(G[s] || 0, Dr[s] || 0);
    if (m) { G[s] -= m; Dr[s] -= m; } if (G[s] === 0) delete G[s]; if (Dr[s] === 0) delete Dr[s];
  }
  const g = [...Object.values(G), ...Object.values(Dr)].reduce((x, y) => pgcd(x, y), 0);
  if (g > 1) { for (const k of Object.keys(G)) G[k] /= g; for (const k of Object.keys(Dr)) Dr[k] /= g; }
  return { G, D: Dr };
}
// Bilan de conservation d'une équation (éléments et charges) ; e⁻ a une charge −1 et pas d'élément
export function bilan(eq) {
  const tot = cote => { const el = {}; let q = 0; for (const [s, n] of Object.entries(cote)) { if (s === 'e') { q -= n; continue; } const sp = ESPECES[s]; q += n * sp.q; for (const [e, c] of Object.entries(sp.el)) el[e] = (el[e] || 0) + n * c; } return { el, q }; };
  const g = tot(eq.G), d = tot(eq.D), els = new Set([...Object.keys(g.el), ...Object.keys(d.el)]);
  return { ok: g.q === d.q && [...els].every(e => (g.el[e] || 0) === (d.el[e] || 0)), g, d };
}
const cotesDemi = x => { const G = {}, Dr = {}; const aj = (c, sp, n) => { if (n) c[sp] = (c[sp] || 0) + n; }; aj(G, x.ox, x.a); aj(G, 'Hp', x.h); aj(G, 'e', x.e); aj(Dr, x.red, x.b); aj(Dr, 'H2O', x.w); return { G, Dr }; };
export function bilanDemi(id) { const { G, Dr } = cotesDemi(DEMI[id]); return bilan({ G, D: Dr }); }

// Écriture d'une équation (texte Unicode) ; ordre : espèces de la réaction puis H⁺ et H₂O
const coef = n => (n === 1 ? '' : `${n} `);
const nomEq = s => (s === 'e' ? 'e⁻' : ESPECES[s].f);
export function ecrire(cote) {
  const ordre = Object.keys(cote).sort((x, y) => (x === 'e') - (y === 'e') || (x === 'Hp' || x === 'H2O') - (y === 'Hp' || y === 'H2O'));
  return ordre.map(s => `${coef(cote[s])}${nomEq(s)}`).join(' + ');
}
export const ecrireEq = (eq, fleche = '→') => `${ecrire(eq.G)} ${fleche} ${ecrire(eq.D)}`;
export function ecrireDemi(id, sens = 'red') {
  const { G, Dr } = cotesDemi(DEMI[id]);
  return sens === 'red' ? `${ecrire(G)} ⇄ ${ecrire(Dr)}` : `${ecrire(Dr)} → ${ecrire(G)}`;
}
// Variation du n.o de l'élément du couple, par atome, et nombre d'atomes concernés dans la demi-équation
export function variation(id) {
  const x = DEMI[id], o = ESPECES[x.ox], r = ESPECES[x.red], el = o.x === 'O' && r.x === 'O' ? 'O' : o.x;
  const no1 = no(o, el), no2 = no(r, el);
  return { el, noOx: no1, noRed: no2, parAtome: no1 - no2, atomes: x.a * o.el[el] };
}

// ---------- défis ----------
const tire = (t, r = Math.random) => t[Math.floor(r() * t.length)];
export const POUR_DEFI_NO = ['NH3', 'NH4', 'N2O', 'NO', 'NO2m', 'NO2', 'NO3', 'H2S', 'SO2', 'SO3', 'SO4', 'HCl', 'ClO', 'ClO2m', 'ClO4', 'BrO3', 'IO3', 'CH4', 'CO', 'CO2', 'Fe2O3', 'VO2p', 'VOp', 'CrO4', 'H2PO4', 'PO4'];
export function tirageDefiNo(r = Math.random) { const id = tire(POUR_DEFI_NO, r); return { id, sp: ESPECES[id], no: no(ESPECES[id]) }; }
export function tirageDefiReaction(r = Math.random) {
  const R = tire(REACTIONS, r), m = multiplicateurs(R), eq = combiner(R, m.k1, m.k2), d1 = DEMI[R.d1];
  // électrons transférés dans l'équation SIMPLIFIÉE : coefficient de l'oxydant × électrons captés par unité d'oxydant
  return { r: R, ...m, eq, oxydant: d1.ox, reducteur: DEMI[R.d2].red, coefRed: eq.G[DEMI[R.d2].red], neEq: eq.G[d1.ox] * d1.e / d1.a };
}
