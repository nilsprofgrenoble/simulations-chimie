// Modèle de la simulation 420 « Préparer une solution : masse molaire, quantité de matière, concentration » (première STL, PCM, Constitution de la matière).
// Masses molaires atomiques usuelles (g/mol, une décimale) ; masse molaire d'un isotope prise égale à son nombre de masse A en g/mol (approximation annoncée).
// Concentration en quantité de matière c = n / V ; dilution : la quantité de soluté prélevée se retrouve dans la fille (c_mère × V_mère = c_fille × V_fille).
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c] ?? c).join('');
// écriture avec cs chiffres significatifs : notation décimale si 0,001 ≤ v < 1000, scientifique sinon
export function ecrit(v, cs = 3) {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e < 3) { const d = Math.max(0, cs - 1 - e); return v.toFixed(d).replace('.', ','); }
  let m = v / 10 ** e, ee = e; let ms = m.toFixed(cs - 1); if (Math.abs(Number(ms)) >= 10) { ee += 1; m = v / 10 ** ee; ms = m.toFixed(cs - 1); }
  return `${ms.replace('.', ',')} × 10${sup(ee)}`;
}
export const MA = { H: 1.0, C: 12.0, N: 14.0, O: 16.0, Na: 23.0, Mg: 24.3, S: 32.1, Cl: 35.5, K: 39.1, Mn: 54.9, Cu: 63.5 };
// masse molaire d'une formule donnée par ses éléments { C: 2, H: 6, O: 1 }
export const masseMolaire = f => Object.entries(f).reduce((s, [el, k]) => s + MA[el] * k, 0);
// isotopes du cuivre (Z = 29) : abondances naturelles (en %)
export const CUIVRE = { Z: 29, isotopes: [{ A: 63, p: 69.2 }, { A: 65, p: 30.8 }] };
export const neutrons = (A, Z) => A - Z;
export const masseMolaireMoyenne = iso => iso.reduce((s, i) => s + i.A * i.p / 100, 0);

// Solutés de la paillasse (exploration, défis). couleur : teinte de la solution (null : incolore) ; ions : espèces libérées par mole dissoute.
export const SOLUTES = [
  { id: 'kmno4', nom: 'permanganate de potassium', f: 'KMnO₄', el: { K: 1, Mn: 1, O: 4 }, couleur: [124, 58, 237], cRef: 1e-3, ions: [['K⁺', 1], ['MnO₄⁻', 1]], eq: 'KMnO₄(s) → K⁺(aq) + MnO₄⁻(aq)' },
  { id: 'tartra', nom: 'tartrazine (colorant E102)', f: 'C₁₆H₉N₄Na₃O₉S₂', el: { C: 16, H: 9, N: 4, Na: 3, O: 9, S: 2 }, couleur: [234, 179, 8], cRef: 1e-4, ions: [['Na⁺', 3], ['ion tartrazine (3−)', 1]], eq: 'C₁₆H₉N₄Na₃O₉S₂(s) → 3 Na⁺(aq) + C₁₆H₉N₄O₉S₂³⁻(aq)' },
  { id: 'na2so4', nom: 'sulfate de sodium', f: 'Na₂SO₄', el: { Na: 2, S: 1, O: 4 }, couleur: null, cRef: 0.1, ions: [['Na⁺', 2], ['SO₄²⁻', 1]], eq: 'Na₂SO₄(s) → 2 Na⁺(aq) + SO₄²⁻(aq)' },
  { id: 'mgcl2', nom: 'chlorure de magnésium', f: 'MgCl₂', el: { Mg: 1, Cl: 2 }, couleur: null, cRef: 0.1, ions: [['Mg²⁺', 1], ['Cl⁻', 2]], eq: 'MgCl₂(s) → Mg²⁺(aq) + 2 Cl⁻(aq)' },
  { id: 'urea', nom: 'urée (espèce moléculaire)', f: 'CH₄N₂O', el: { C: 1, H: 4, N: 2, O: 1 }, couleur: null, cRef: 0.1, ions: [], eq: 'CH₄N₂O(s) → CH₄N₂O(aq)' },
];
export const solute = id => SOLUTES.find(s => s.id === id) || SOLUTES[0];
export const M = s => masseMolaire(s.el);
// Liquides purs : densité (sans unité) à 20 °C
export const LIQUIDES = [
  { id: 'ethanol', nom: 'éthanol', f: 'C₂H₆O', el: { C: 2, H: 6, O: 1 }, d: 0.789 },
  { id: 'glycerol', nom: 'glycérol', f: 'C₃H₈O₃', el: { C: 3, H: 8, O: 3 }, d: 1.26 },
  { id: 'acetEth', nom: 'éthanoate d’éthyle', f: 'C₄H₈O₂', el: { C: 4, H: 8, O: 2 }, d: 0.902 },
];
export const RHO_EAU = 1.00;   // g/mL
export const masseLiquide = (d, VmL) => d * RHO_EAU * VmL;
export const quantite = (m, Mm, p = 1) => m * p / Mm;
export const concentration = (n, VL) => n / VL;
export const masseAPeser = (c, VL, Mm, p = 1) => c * VL * Mm / p;
export const volumeMere = (cf, Vf, cm) => cf * Vf / cm;
export const facteurDilution = (cm, cf) => cm / cf;
// intensité de couleur (0 à 1) d'une solution colorée, proportionnelle à c tant que la solution est diluée
export const intensite = (s, c) => (s.couleur ? Math.max(0, Math.min(1, c / (0.6 * s.cRef))) : 0);
export function couleurSolution(s, c) {
  if (!s.couleur) return 'rgb(224,242,254)';
  const k = intensite(s, c), [r, g, b] = s.couleur, base = [240, 249, 255];
  return `rgb(${[r, g, b].map((v, i) => Math.round(base[i] + (v - base[i]) * k)).join(',')})`;
}
export const VERRERIE = { pipettes: [1, 2, 5, 10, 20, 25], fioles: [50, 100, 200, 250, 500] };

// ---------- défis ----------
const tire = (t, R) => t[Math.floor(R() * t.length)];
// défi « masse à peser » : soluté, concentration voulue, volume de fiole, pureté éventuelle
export function tirageDefiMasse(R = Math.random) {
  const s = tire(SOLUTES, R), V = tire([50, 100, 200, 250], R), k = tire([1, 2, 2.5, 4, 5], R);
  const c = s.cRef * k * (s.id === 'kmno4' || s.id === 'tartra' ? 10 : 1);
  const p = tire([1, 1, 0.95, 0.98], R);   // un oubli de la pureté (écart ≥ 2 %) doit être repéré
  return { s: s.id, c, V, p, rep: '' };
}
export const vraiMasse = d => masseAPeser(d.c, d.V / 1000, M(solute(d.s)), d.p);
// tolérance : 1,2 % (données à 3 chiffres significatifs ; un arrondi correct s'écarte d'au plus 0,4 %)
export function diagDefiMasse(d, x) {
  const v = vraiMasse(d);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Saisissez une masse en grammes (exemple : 1,25).' };
  const r = x / v;
  if (Math.abs(r - 1) <= 0.012) return { ok: true, msg: `✓ Exact : m ≈ ${ecrit(v, 3)} g.` };
  if (Math.abs(r * 1000 - 1) <= 0.012 || Math.abs(r / 1000 - 1) <= 0.012) return { ok: false, msg: 'Erreur d’un facteur 1 000 : avez-vous converti le volume en litres ?' };
  if (d.p < 1 && Math.abs(x / masseAPeser(d.c, d.V / 1000, M(solute(d.s))) - 1) <= 0.012) return { ok: false, msg: 'Presque : le solide n’est pas pur, il faut peser un peu plus (divisez par la pureté).' };
  return { ok: false, msg: `Valeur trop ${r > 1 ? 'grande' : 'petite'} : revoyez la chaîne n = c × V (V en litres), puis m = n × M (M : somme des atomes de la formule), et la pureté.` };
}
// défi « dilution » : solution mère, concentration fille ; l'élève choisit pipette et fiole
export function tirageDefiDilution(R = Math.random) {
  for (let k = 0; k < 100; k++) {
    const cm = tire([1e-2, 2e-2, 5e-2, 1e-1], R), Vp = tire(VERRERIE.pipettes, R), Vf = tire(VERRERIE.fioles, R);
    const cf = cm * Vp / Vf, F = Vf / Vp;
    if (F < 2 || F > 100) continue;
    return { cm, cf, pip: '', fiole: '' };
  }
  return { cm: 1e-2, cf: 1e-3, pip: '', fiole: '' };
}
export function diagDefiDilution(d) {
  if (!d.pip || !d.fiole) return { ok: false, msg: 'Choisissez une pipette jaugée et une fiole jaugée.' };
  const cf = d.cm * Number(d.pip) / Number(d.fiole);
  if (Math.abs(cf / d.cf - 1) <= 0.005) return { ok: true, msg: `✓ Facteur de dilution ${nbf(Number(d.fiole) / Number(d.pip), Number.isInteger(Number(d.fiole) / Number(d.pip)) ? 0 : 1)} : la fille a bien la concentration voulue.` };
  return { ok: false, msg: cf > d.cf ? 'La solution fille serait trop concentrée : prélevez moins ou diluez dans une fiole plus grande.' : 'La solution fille serait trop diluée : prélevez plus ou prenez une fiole plus petite.' };
}
