// Modèle de la simulation 419 « Acides et bases en solution aqueuse » (première STL, PCM, Transformation chimique de la matière).
// Solutions aqueuses diluées à 25 °C : activités = concentrations, Ke = 1,0 × 10⁻¹⁴, acides et bases forts totalement transformés.
// Polyacides et polybases (acide phosphorique, ion carbonate, ion phosphate) : seule la première réaction avec l'eau est prise en compte (annoncé dans les hypothèses).
// Le pH est calculé « exactement » par la conservation de la charge (fonctions reprises de acidesBasesModele.js, sans le modifier) ;
// les formules du cours (pH = −log[H₃O⁺], Ke = [H₃O⁺][HO⁻]) servent aux questions.
import { pH as pHMelange, pHBase, fractions, pHTampon, KE } from './acidesBasesModele.js';
export { KE };
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');
// écriture scientifique française « 2,5 × 10⁻³ »
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c] ?? c).join('');
export function sci(v, cs = 2) {
  if (!Number.isFinite(v) || v <= 0) return '—';
  let e = Math.floor(Math.log10(v)), m = v / 10 ** e;
  let ms = m.toFixed(cs - 1);
  if (Number(ms) >= 10) { e += 1; m = v / 10 ** e; ms = m.toFixed(cs - 1); }
  return e === 0 ? ms.replace('.', ',') : `${ms.replace('.', ',')} × 10${sup(e)}`;
}
export const pHdeH = h => -Math.log10(h);
export const hDepH = p => 10 ** -p;
export const ohDeH = h => KE / h;

// Espèces usuelles du programme. type : acide | base ; force : fort | faible ; pKa : celui du couple (pour une base faible : pKa du couple acide conjugué / base).
// f : formule (Unicode) ; c : couple acide/base ; eq : équation de la réaction avec l'eau ; spect : espèce spectatrice éventuelle (solution préparée avec un sel).
export const ESPECES = [
  { id: 'hcl', nom: 'acide chlorhydrique', f: 'HCl', type: 'acide', force: 'fort', c: 'H₃O⁺ / H₂O', eq: 'HCl + H₂O → H₃O⁺ + Cl⁻', spect: 'Cl⁻', A: 'Cl⁻' },
  { id: 'hno3', nom: 'acide nitrique', f: 'HNO₃', type: 'acide', force: 'fort', c: 'H₃O⁺ / H₂O', eq: 'HNO₃ + H₂O → H₃O⁺ + NO₃⁻', spect: 'NO₃⁻', A: 'NO₃⁻' },
  { id: 'h2so4', nom: 'acide sulfurique', f: 'H₂SO₄', type: 'acide', force: 'fort', c: 'H₃O⁺ / H₂O', eq: 'H₂SO₄ + 2 H₂O → 2 H₃O⁺ + SO₄²⁻', spect: 'SO₄²⁻', A: 'SO₄²⁻', diacide: true },
  { id: 'ch3cooh', nom: 'acide éthanoïque', f: 'CH₃COOH', type: 'acide', force: 'faible', pKa: 4.8, c: 'CH₃COOH / CH₃COO⁻', eq: 'CH₃COOH + H₂O ⇄ CH₃COO⁻ + H₃O⁺', AH: 'CH₃COOH', A: 'CH₃COO⁻' },
  { id: 'h3po4', nom: 'acide phosphorique', f: 'H₃PO₄', type: 'acide', force: 'faible', pKa: 2.1, c: 'H₃PO₄ / H₂PO₄⁻', eq: 'H₃PO₄ + H₂O ⇄ H₂PO₄⁻ + H₃O⁺', AH: 'H₃PO₄', A: 'H₂PO₄⁻' },
  { id: 'co2', nom: 'dioxyde de carbone dissous', f: 'CO₂, H₂O', type: 'acide', force: 'faible', pKa: 6.4, c: 'CO₂, H₂O / HCO₃⁻', eq: 'CO₂, H₂O + H₂O ⇄ HCO₃⁻ + H₃O⁺', AH: 'CO₂, H₂O', A: 'HCO₃⁻' },
  { id: 'nh4', nom: 'ion ammonium (chlorure d’ammonium)', f: 'NH₄⁺', type: 'acide', force: 'faible', pKa: 9.2, c: 'NH₄⁺ / NH₃', eq: 'NH₄⁺ + H₂O ⇄ NH₃ + H₃O⁺', spect: 'Cl⁻', AH: 'NH₄⁺', A: 'NH₃' },
  { id: 'naoh', nom: 'soude (hydroxyde de sodium)', f: 'NaOH', type: 'base', force: 'fort', c: 'H₂O / HO⁻', eq: 'NaOH → Na⁺ + HO⁻', spect: 'Na⁺', B: 'Na⁺' },
  { id: 'koh', nom: 'potasse (hydroxyde de potassium)', f: 'KOH', type: 'base', force: 'fort', c: 'H₂O / HO⁻', eq: 'KOH → K⁺ + HO⁻', spect: 'K⁺', B: 'K⁺' },
  { id: 'nh3', nom: 'ammoniac', f: 'NH₃', type: 'base', force: 'faible', pKa: 9.2, c: 'NH₄⁺ / NH₃', eq: 'NH₃ + H₂O ⇄ NH₄⁺ + HO⁻', AH: 'NH₄⁺', A: 'NH₃' },
  { id: 'co3', nom: 'ion carbonate (carbonate de sodium)', f: 'CO₃²⁻', type: 'base', force: 'faible', pKa: 10.3, c: 'HCO₃⁻ / CO₃²⁻', eq: 'CO₃²⁻ + H₂O ⇄ HCO₃⁻ + HO⁻', spect: 'Na⁺', AH: 'HCO₃⁻', A: 'CO₃²⁻' },
  { id: 'po4', nom: 'ion phosphate (phosphate de sodium)', f: 'PO₄³⁻', type: 'base', force: 'faible', pKa: 12.4, c: 'HPO₄²⁻ / PO₄³⁻', eq: 'PO₄³⁻ + H₂O ⇄ HPO₄²⁻ + HO⁻', spect: 'Na⁺', AH: 'HPO₄²⁻', A: 'PO₄³⁻' },
];
export const espece = id => ESPECES.find(e => e.id === id) || ESPECES[0];

// pH d'une solution de l'espèce e à la concentration C (mol/L) en soluté apporté
export function pHSolution(e, C) {
  if (!(C > 0)) return 7;
  if (e.type === 'acide') return e.force === 'fort' ? pHMelange({ ca: C * (e.diacide ? 2 : 1) }) : pHMelange({ C, pKas: [e.pKa] });
  return e.force === 'fort' ? pHMelange({ cb: C }) : pHBase(C, e.pKa);
}
// concentrations des espèces en solution (mol/L) : h, oh, forme acide et forme basique du couple faible (ou anion du fort)
export function composition(e, C) {
  const p = pHSolution(e, C), h = hDepH(p), oh = ohDeH(h);
  if (e.force === 'fort') return e.type === 'acide' ? { pH: p, h, oh, AH: 0, A: C, n: e.diacide ? 2 : 1 } : { pH: p, h, oh, AH: 0, A: 0, B: C };
  const [aAH, aA] = fractions(h, [e.pKa]);
  return { pH: p, h, oh, AH: C * aAH, A: C * aA };
}
// proportion transformée par l'eau (taux) : acide → [A⁻]/C ; base → [AH]/C ; fort → 1
export function proportionTransformee(e, C) {
  if (e.force === 'fort') return 1;
  const k = composition(e, C);
  return e.type === 'acide' ? k.A / C : k.AH / C;
}

// ---------- prédominance ----------
export const predominante = (pHv, pKa) => (Math.abs(pHv - pKa) < 0.05 ? 'egal' : pHv < pKa ? 'acide' : 'base');
export const partBasique = (pHv, pKa) => 1 / (1 + 10 ** (pKa - pHv));
// acide α-aminé à deux pKa (le carboxyle puis l'ammonium) : formes cation, amphion (zwitterion), anion
export const ACIDES_AMINES = {
  ser: { nom: 'sérine', pKa1: 2.2, pKa2: 9.2 },
  ala: { nom: 'alanine', pKa1: 2.3, pKa2: 9.7 },
};
export function formeAmine(pHv, aa) {
  if (Math.abs(pHv - aa.pKa1) < 0.05 || Math.abs(pHv - aa.pKa2) < 0.05) return 'egal';
  return pHv < aa.pKa1 ? 'cation' : pHv < aa.pKa2 ? 'amphion' : 'anion';
}

// ---------- solution tampon ----------
export const TAMPONS = [
  { id: 'lact', nom: 'acide lactique / ion lactate', pKa: 3.9 },
  { id: 'eth', nom: 'acide éthanoïque / ion éthanoate', pKa: 4.8 },
  { id: 'tris', nom: 'TRIS-H⁺ / TRIS (tampon de biochimie)', pKa: 8.1 },
  { id: 'nh4', nom: 'ion ammonium / ammoniac', pKa: 9.2 },
];
// pH d'une solution d'eau pure (ou d'un tampon) de 100 mL après ajout de n mmol d'acide fort (n < 0 : base forte) ; tampon : Ca = Cb = c (mol/L)
export function pHApresAjout({ tampon = null, c = 0.1, V = 0.1, nmmol = 0, eauPH = 7 }) {
  const n = nmmol / 1000;
  if (!tampon) {
    const base = eauPH === 7 ? 0 : hDepH(eauPH) - ohDeH(hDepH(eauPH));   // eau déjà légèrement acide si eauPH < 7
    const exces = base + n / V;
    return exces >= 0 ? pHMelange({ ca: exces }) : pHMelange({ cb: -exces });
  }
  return pHTampon({ nAH: c * V / 2, nA: c * V / 2, V, pKa: tampon.pKa, nAjout: -n });
}
// tampon préparé en mélangeant Va mL de forme acide et Vb mL de forme basique, même concentration (pH par la relation exacte du modèle)
export const pHMelangeTampon = (pKa, Va, Vb, c = 0.1) => (Va <= 0 ? null : Vb <= 0 ? null : pHTampon({ nAH: c * Va / 1000, nA: c * Vb / 1000, V: (Va + Vb) / 1000, pKa }));

// ---------- pH-mètre ----------
// avant étalonnage, l'appareil lit pH_lu = 7 + p × (pH_vrai − 7) + d (pente p, décalage d) ; tampon 7 corrige d, tampon 4 corrige p
export const DEREGLAGE = { p: 0.93, d: 0.32 };
export function pHLu(pHvrai, etal) {
  const d = etal.t7 ? 0 : DEREGLAGE.d, p = etal.t4 && etal.t7 ? 1 : DEREGLAGE.p;
  return 7 + p * (pHvrai - 7) + d;
}

// ---------- défis ----------
const tire = (t, R) => t[Math.floor(R() * t.length)];
const CONC = [0.05, 0.02, 0.005, 0.002];
// défi « fort ou faible ? » : une solution d'une espèce inconnue, sa concentration et son pH mesuré ; l'écart au cas « fort » doit être net (≥ 0,5)
export function tirageDefiForce(R = Math.random) {
  for (let k = 0; k < 200; k++) {
    const e = tire(ESPECES.filter(x => !x.diacide), R), C = tire(CONC, R), p = pHSolution(e, C);
    const fort = e.type === 'acide' ? -Math.log10(C) : 14 + Math.log10(C);
    if (e.force === 'faible' && Math.abs(p - fort) < 0.5) continue;
    return { e: e.id, C, pHm: Math.round(p * 10) / 10, rep: '' };
  }
  return { e: 'ch3cooh', C: 0.02, pHm: Math.round(pHSolution(espece('ch3cooh'), 0.02) * 10) / 10, rep: '' };
}
export const bonneForce = d => { const e = espece(d.e); return `${e.type}-${e.force}`; };
export function diagDefiForce(d) {
  const e = espece(d.e), attendu = bonneForce(d);
  if (!d.rep) return { ok: false, msg: 'Choisissez une réponse.' };
  if (d.rep === attendu) return { ok: true, msg: `✓ Exact : ${e.type === 'acide' ? 'un acide' : 'une base'} ${e.force === 'fort' ? 'fort' : 'faible'}${e.type === 'base' ? (e.force === 'fort' ? 'e' : '') : ''}.` };
  const [t, f] = d.rep.split('-');
  if (t !== e.type) return { ok: false, msg: e.type === 'acide' ? 'Le pH est inférieur à 7 : la solution est acide.' : 'Le pH est supérieur à 7 : la solution est basique.' };
  return { ok: false, msg: f === 'fort' ? 'Si la réaction avec l’eau était totale, le pH vaudrait ' + nbf(e.type === 'acide' ? -Math.log10(d.C) : 14 + Math.log10(d.C), 1) + ' : comparez au pH mesuré.' : 'Calculez le pH qu’aurait une solution d’espèce forte à cette concentration et comparez.' };
}
// défi « quelle forme prédomine ? » : un couple et un pH, ou un acide α-aminé et un pH
export function tirageDefiPred(R = Math.random) {
  if (R() < 0.4) {
    const aa = tire(Object.keys(ACIDES_AMINES), R), A = ACIDES_AMINES[aa];
    const pHv = tire([1.0, 1.5, A.pKa1, 4.0, 5.5, 7.0, 8.0, A.pKa2, 11.0, 12.0], R);
    return { genre: 'aa', aa, pH: pHv, rep: '' };
  }
  const e = tire(ESPECES.filter(x => x.force === 'faible' && x.id !== 'nh3'), R);
  const pHv = Math.round((e.pKa + tire([-3, -2, -1.5, -1, 0, 1, 1.5, 2, 3], R)) * 10) / 10;
  return { genre: 'couple', e: e.id, pH: Math.max(0.5, Math.min(13.5, pHv)), rep: '' };
}
export function bonnePred(d) {
  if (d.genre === 'aa') return formeAmine(d.pH, ACIDES_AMINES[d.aa]);
  return predominante(d.pH, espece(d.e).pKa);
}
export function diagDefiPred(d) {
  if (!d.rep) return { ok: false, msg: 'Choisissez une réponse.' };
  const b = bonnePred(d);
  if (d.rep === b) return { ok: true, msg: '✓ Exact.' };
  if (b === 'egal') return { ok: false, msg: 'Le pH est égal à un pKa : les deux formes de ce couple ont la même concentration.' };
  return { ok: false, msg: 'Placez le pH sur le diagramme : à gauche d’un pKa, c’est la forme acide de ce couple qui prédomine ; à droite, la forme basique.' };
}
