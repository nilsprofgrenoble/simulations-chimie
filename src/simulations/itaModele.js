// Modèle de la simulation 460 « Incertitude d'un titrage : sources d'erreurs, poids et amélioration du protocole » (Terminale STL, SPCL et PCM,
// partie « Mesure et incertitudes »). Fonctions pures, sans React : testé par itaModele.test.mjs.
//
// Titrage direct d'une solution d'acide chlorhydrique (concentration c_A) par une solution titrante de soude de concentration c_B : c_A = frac(c_B × V_E|V_A).
// HYPOTHÈSES (reprises à l'écran, panneau « Hypothèses de travail ») :
//  1. Type B, loi rectangulaire : une tolérance de verrerie, une indication de certificat, une demi-graduation de lecture ou une goutte pour le repérage
//     de l'équivalence donnent une demi-étendue a ; toutes les valeurs de l'intervalle sont supposées également possibles : u = frac(a|√3).
//  2. Les sources sont INDÉPENDANTES : on ajoute les carrés des incertitudes-types relatives (relation fournie, approximation au premier ordre).
//  3. Le volume équivalent V_E est la différence de deux lectures de la burette (zéro et équivalence) : deux erreurs de lecture.
//  4. « Méthode fournie » pour le poids d'une source : sa part dans la somme des carrés des incertitudes-types relatives.
//  5. Simulation de Monte-Carlo (« logiciel ») : chaque source est tirée au hasard dans son intervalle (loi rectangulaire), c_A est recalculée N fois ;
//     l'écart-type des résultats est l'incertitude-type. Elle ne suppose pas l'approximation du premier ordre.
//  6. Une classe de binômes : chaque binôme a sa propre verrerie (erreurs de tolérance différentes d'un binôme à l'autre) mais TOUS utilisent la même
//     solution titrante : l'incertitude sur c_B est commune, elle ne se voit pas dans la dispersion de la classe (c'est une erreur systématique pour la classe).
//  7. Critère de validation (choix de Nils, comme en 1STL) : |écart| < 2 u. La valeur de référence (solution de contrôle certifiée) est supposée exacte.
//  8. Valeurs fictives, de l'ordre de grandeur des normes de verrerie (burette de 25 mL graduée tous les 0,05 mL : classe A ± 0,03 mL, classe B ± 0,06 mL ;
//     pipette jaugée classe A : 10 mL ± 0,02 mL, 20 mL ± 0,03 mL ; éprouvette de 10 mL ± 0,2 mL ; pipette graduée de 10 mL ± 0,05 mL).
// Écriture d'un résultat (convention de la simulation 78, même chapitre) : u commence par 1, 2, 3 ou 4 → 2 chiffres significatifs, sinon 1 ; résultat à la même décimale.

export const NB = '\u00a0';
export const nbf = (v, d = 2) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const pct = (v, d = 2) => nbf(100 * v, d) + NB + '%';
export const uRect = a => a / Math.sqrt(3);

// ---------- matériel ----------
export const PRISES = {
  eprouvette10: { nom: 'éprouvette graduée de 10 mL', court: 'éprouvette 10 mL', V: 10, a: 0.2 },
  pipGrad10: { nom: 'pipette graduée de 10 mL', court: 'pipette graduée 10 mL', V: 10, a: 0.05 },
  pip10: { nom: 'pipette jaugée de 10 mL (classe A)', court: 'pipette jaugée 10 mL', V: 10, a: 0.02 },
  pip20: { nom: 'pipette jaugée de 20 mL (classe A)', court: 'pipette jaugée 20 mL', V: 20, a: 0.03 },
};
export const ORDRE_PRISES = ['eprouvette10', 'pipGrad10', 'pip10', 'pip20'];
export const BURETTES = { A: { nom: 'burette de 25 mL, classe A', a: 0.03 }, B: { nom: 'burette de 25 mL, classe B', a: 0.06 } };
export const GRADUATION = 0.05;                       // mL, écart entre deux graduations de la burette
export const REPERAGES = { goutte: { nom: 'indicateur coloré, à la goutte près', a: 0.05 }, fine: { nom: 'goutte fractionnée (demi-goutte)', a: 0.025 } };
export const CERTIFICATS = { std: { nom: '0,1000 mol/L ± 0,0004 mol/L', a: 0.0004 }, fin: { nom: '0,1000 mol/L ± 0,0002 mol/L', a: 0.0002 } };
export const CB = 0.1000;                             // mol/L, concentration indiquée sur le flacon de solution titrante
export const C_S = 0.0812;                            // mol/L, concentration de la solution S à contrôler (cachée : sert à fabriquer V_E)
export const C_REF = 0.0800;                          // mol/L, solution de contrôle certifiée (valeur de référence)

export const CONFIG_INITIALE = { prise: 'eprouvette10', burette: 'B', reperage: 'goutte', certificat: 'std' };
export const CONFIG_PIPETTE = { prise: 'pip10', burette: 'B', reperage: 'goutte', certificat: 'std' };
export const CONFIG_AMELIOREE = { prise: 'pip20', burette: 'B', reperage: 'goutte', certificat: 'std' };

// volume à l'équivalence attendu pour une solution de concentration c et une prise d'essai V_A (mL)
export const vEq = (c, VA, cB = CB) => c * VA / cB;

// ---------- budget d'incertitude ----------
// Sources (incertitudes-types u en unité de la grandeur, relatives ur sans unité) ; « lectures » regroupe les deux lectures (√2 × u d'une lecture).
export function budget(cfg, VE) {
  const P = PRISES[cfg.prise], B = BURETTES[cfg.burette], R = REPERAGES[cfg.reperage], C = CERTIFICATS[cfg.certificat];
  const uA = uRect(P.a), uTol = uRect(B.a), uL1 = uRect(GRADUATION / 2), uLec = Math.SQRT2 * uL1, uRep = uRect(R.a), uCB = uRect(C.a);
  const uVE = Math.sqrt(uTol * uTol + uLec * uLec + uRep * uRep);
  const sources = [
    { id: 'cB', nom: 'concentration c_B de la solution titrante', court: 'solution titrante', grandeur: 'c_B', a: C.a, u: uCB, x: CB, unite: 'mol/L', ur: uCB / CB },
    { id: 'VA', nom: `prise d’essai V_A (${P.court})`, court: 'prise d’essai', grandeur: 'V_A', a: P.a, u: uA, x: P.V, unite: 'mL', ur: uA / P.V },
    { id: 'tol', nom: 'tolérance de la burette', court: 'tolérance de la burette', grandeur: 'V_E', a: B.a, u: uTol, x: VE, unite: 'mL', ur: uTol / VE },
    { id: 'lec', nom: 'deux lectures de la burette', court: 'deux lectures de la burette', grandeur: 'V_E', a: GRADUATION / 2, u: uLec, x: VE, unite: 'mL', ur: uLec / VE },
    { id: 'rep', nom: 'repérage de l’équivalence', court: 'repérage de l’équivalence', grandeur: 'V_E', a: R.a, u: uRep, x: VE, unite: 'mL', ur: uRep / VE },
  ];
  const somme = sources.reduce((s, q) => s + q.ur * q.ur, 0);
  sources.forEach(q => { q.poids = q.ur * q.ur / somme; });
  const urVE = uVE / VE, urCA = Math.sqrt(somme);
  const dominante = sources.reduce((m, q) => (q.poids > m.poids ? q : m), sources[0]);
  return { sources, uVE, urVE, urCB: uCB / CB, urVA: uA / P.V, urCA, VA: P.V, VE, dominante };
}
// relation fournie : u_r(c_A) = √(u_r(c_B)² + u_r(V_A)² + u_r(V_E)²) — identique à la somme sur toutes les sources
export const urRelation = (urCB, urVA, urVE) => Math.sqrt(urCB * urCB + urVA * urVA + urVE * urVE);

// ---------- hasard reproductible ----------
export const rng = graine => { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const rect = (r, a) => (2 * r() - 1) * a;

// ---------- Monte-Carlo (le « logiciel ») ----------
// Tire N titrages virtuels autour des valeurs lues : c = (c_B + δB)(V_E + δtol + δl1 − δl0 + δrep) / (V_A + δA)
export function monteCarlo(cfg, VE, N, graine = 7) {
  const r = rng(graine), P = PRISES[cfg.prise], B = BURETTES[cfg.burette], R = REPERAGES[cfg.reperage], C = CERTIFICATS[cfg.certificat], aL = GRADUATION / 2;
  const out = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const cB = CB + rect(r, C.a), VA = P.V + rect(r, P.a), V = VE + rect(r, B.a) + rect(r, aL) - rect(r, aL) + rect(r, R.a);
    out[i] = cB * V / VA;
  }
  return out;
}
export function stats(xs) {
  const n = xs.length; if (n < 2) return { n, m: n ? xs[0] : NaN, s: NaN, u: NaN };
  let m = 0; for (let i = 0; i < n; i++) m += xs[i]; m /= n;
  let q = 0; for (let i = 0; i < n; i++) q += (xs[i] - m) * (xs[i] - m);
  const s = Math.sqrt(q / (n - 1));
  return { n, m, s, u: s / Math.sqrt(n), min: Math.min(...xs), max: Math.max(...xs) };
}

// ---------- une classe de binômes (parcours 2) ----------
// Protocoles comparés sur la solution de contrôle (c_réf = 0,0800 mol/L).
export const PROTOCOLES = {
  A: { nom: 'Protocole 1 : éprouvette de 10 mL', court: 'protocole 1', cfg: CONFIG_INITIALE, cBreel: CB, couleur: '#ea580c' },
  B: { nom: 'Protocole 2 : pipette jaugée de 20 mL', court: 'protocole 2', cfg: CONFIG_AMELIOREE, cBreel: CB, couleur: '#0369a1' },
  C: { nom: 'Protocole 2 avec une soude mal conservée', court: 'protocole 3', cfg: CONFIG_AMELIOREE, cBreel: 0.0990, couleur: '#7c3aed' },
};
// résultat de chaque binôme, arrondi au 0,00001 mol/L (cinq décimales, comme sur le compte rendu)
export function classe(cleP, n = 24, graine = 3, cBreel = null) {
  const Pr = PROTOCOLES[cleP], cfg = Pr.cfg, P = PRISES[cfg.prise], B = BURETTES[cfg.burette], R = REPERAGES[cfg.reperage], aL = GRADUATION / 2;
  const reel = cBreel ?? Pr.cBreel, r = rng(graine), res = [];
  for (let i = 0; i < n; i++) {
    const VAvrai = P.V + rect(r, P.a);                       // la verrerie du binôme délivre un peu plus ou un peu moins
    const Veq = C_REF * VAvrai / reel;                       // volume réellement versé à l'équivalence
    const lu = Veq + rect(r, B.a) + rect(r, aL) - rect(r, aL) + rect(r, R.a); // volume lu (étalonnage de sa burette, lectures, repérage)
    res.push(Math.round(CB * lu / P.V * 1e5) / 1e5);       // calcul fait avec la concentration de l'étiquette
  }
  return res;
}

// ---------- écriture et validation ----------
const csDe = u => { const e = Math.floor(Math.log10(u)); return Math.floor(u / 10 ** e + 1e-9) <= 4 ? 2 : 1; };
export const decDe = u => Math.max(0, csDe(u) - 1 - Math.floor(Math.log10(u)));
export const ecriture = (x, u) => { const d = decDe(u); return { d, x: nbf(x, d), u: nbf(u, d), cs: csDe(u) }; };
export const verdict = (x, ref, u) => { const e = Math.abs(x - ref), r = e / u; return { ecart: e, rapport: r, ok: e < 2 * u }; };

// ---------- histogramme ----------
export function histo(xs, lo, hi, pas) {
  const n = Math.max(1, Math.round((hi - lo) / pas)), c = Array(n).fill(0); let hors = 0;
  for (const x of xs) { const i = Math.floor((x - lo) / pas + 1e-9); if (i >= 0 && i < n) c[i] += 1; else hors += 1; }
  return { c, hors, n };
}

// ---------- défis ----------
// Défi « source dominante et amélioration » : un protocole tiré au hasard ; l'élève désigne l'amélioration qui réduit le plus u_r(c_A).
export const AMELIORATIONS = [
  { id: 'pipette', nom: 'Remplacer l’instrument de prise d’essai par une pipette jaugée de même volume (classe A)', applique: c => ({ ...c, prise: PRISES[c.prise].V === 20 ? 'pip20' : 'pip10' }), possible: c => c.prise === 'eprouvette10' || c.prise === 'pipGrad10' },
  { id: 'burette', nom: 'Prendre une burette de classe A', applique: c => ({ ...c, burette: 'A' }), possible: c => c.burette === 'B' },
  { id: 'goutte', nom: 'Verser à la demi-goutte près à l’approche de l’équivalence', applique: c => ({ ...c, reperage: 'fine' }), possible: c => c.reperage === 'goutte' },
  { id: 'certificat', nom: 'Acheter une solution titrante au certificat deux fois plus fin', applique: c => ({ ...c, certificat: 'fin' }), possible: c => c.certificat === 'std' },
];
export function meilleureAmelioration(cfg, VE) {
  const base = budget(cfg, VE).urCA;
  const choix = AMELIORATIONS.filter(a => a.possible(cfg)).map(a => { const c2 = a.applique(cfg), VE2 = VE * PRISES[c2.prise].V / PRISES[cfg.prise].V; return { id: a.id, ur: budget(c2, VE2).urCA, gain: base - budget(c2, VE2).urCA }; });
  choix.sort((x, y) => y.gain - x.gain);
  return { base, choix };
}
export function tirageDefiAmelio(r = Math.random) {
  for (let k = 0; k < 200; k++) {
    const cfg = { prise: ['eprouvette10', 'pipGrad10', 'pip10', 'pip20'][Math.floor(r() * 4)], burette: r() < 0.5 ? 'A' : 'B', reperage: r() < 0.5 ? 'goutte' : 'fine', certificat: r() < 0.6 ? 'std' : 'fin' };
    const c = 0.06 + Math.round(r() * 40) / 1000, VE = Math.round(vEq(c, PRISES[cfg.prise].V) * 100) / 100;
    const m = meilleureAmelioration(cfg, VE);
    if (m.choix.length >= 3 && m.choix[0].gain > 1.25 * m.choix[1].gain) return { cfg, c, VE, ...m, bonne: m.choix[0].id };
  }
  return null;
}
// Défi « protocole juste ? fidèle ? » : deux classes tirées ; l'élève qualifie chacune.
// Justesse jugée sur les valeurs affichées : moyenne de la classe comparée à la référence avec u = s/√n (dispersion d'une classe) ; cas limites (rapport entre 1,6 et 2,6) retirés.
export function tirageDefiJF(r = Math.random) {
  for (let k = 0; k < 200; k++) {
    const P1 = r() < 0.5 ? 'A' : 'B', P2 = P1 === 'A' ? 'B' : 'A', biais1 = r() < 0.5, biais2 = !biais1 && r() < 0.5;
    const reel = b => (b ? (r() < 0.5 ? 0.0985 : 0.1015) : CB);
    const s1 = classe(P1, 24, 1 + Math.floor(r() * 1e6), reel(biais1)), s2 = classe(P2, 24, 1 + Math.floor(r() * 1e6), reel(biais2));
    const v1 = verdict(stats(s1).m, C_REF, stats(s1).u), v2 = verdict(stats(s2).m, C_REF, stats(s2).u);
    const net = v => v.rapport < 1.6 || v.rapport > 2.6;
    if (net(v1) && net(v2) && v1.ok === !biais1 && v2.ok === !biais2) return { series: [{ cle: P1, xs: s1, juste: v1.ok, fidele: P1 === 'B' }, { cle: P2, xs: s2, juste: v2.ok, fidele: P2 === 'B' }] };
  }
  return null;
}
