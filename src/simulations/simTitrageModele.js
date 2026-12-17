// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — SOLVEUR GÉNÉRAL DES ÉQUILIBRES ACIDE-BASE
//  Hypothèses (affichées sur la page) : 25 °C, Ke = 1,0·10⁻¹⁴ ; activités assimilées aux concentrations ;
//  volumes additifs ; réactions acide-base instantanées ; pas de CO₂ de l'air ; ions Na⁺, K⁺, Cl⁻, NO₃⁻, ClO₄⁻ spectateurs ;
//  acides et bases forts totalement dissociés.
//
//  Principe : une seule inconnue, h = [H₃O⁺]. Électroneutralité :
//     h − Ke/h + Σ (charges des ions spectateurs) + Σ_systèmes C·(z0 − n̄(h)) = 0,
//  où n̄(h) = Σ i·α_i est le nombre moyen de protons cédés par le système (α_i : fraction de la forme i).
//  Le premier membre est strictement croissant en h : racine unique, trouvée par dichotomie sur log h
//  (pH de −3 à 20) ; 120 itérations donnent la précision de la machine, sans échec possible.
//  Les fractions sont calculées en logarithmes (aucun dépassement, même pour un pKa très négatif).
// ════════════════════════════════════════════════════════════════════════════
import { systeme, espece, formuleForme, LAMBDA_IONS, LAMBDA_FORMES } from './simTitrageCatalogue.js';

export const KE = 1e-14;

// Fractions α_i des formes d'un système à la concentration h (i = 0 : la plus protonée)
export function fractions(h, pKas) {
  const lh = Math.log10(h), lt = [0];
  for (let i = 1; i <= pKas.length; i++) lt.push(lt[i - 1] - pKas[i - 1] - lh);   // log([A_i]/[A_0]) = Σ(−pKa) − i·log h
  const m = Math.max(...lt), t = lt.map(x => 10 ** (x - m)), s = t.reduce((a, b) => a + b, 0);
  return t.map(x => x / s);
}
const nMoyen = (h, pKas) => fractions(h, pKas).reduce((s, a, i) => s + i * a, 0);

// Composition d'une solution : liste de { id (espèce), c (mol/L dans la solution) } → { Q, sys: [{ id, C }] }
export function regrouper(composants) {
  let Q = 0, H = 0; const sys = new Map();
  for (const { id, c } of composants) {
    const e = espece(id); if (!e || !(c > 0)) continue;
    H += e.parts.hFort * c;
    for (const i of e.parts.ions) Q += i.z * i.n * c;
    for (const p of e.parts.sys) sys.set(p.id, (sys.get(p.id) || 0) + c);
  }
  return { Q, H, sys: [...sys].map(([id, C]) => ({ id, C, s: systeme(id) })) };
}

// pH d'une solution regroupée
export function pHRegroupe({ Q, sys }) {
  const f = lh => {
    const h = 10 ** lh;
    let g = h - KE / h + Q;
    for (const x of sys) g += x.C * (x.s.z0 - nMoyen(h, x.s.pKas));
    return g;
  };
  let a = -20, b = 3;
  for (let it = 0; it < 120; it++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; }
  return -(a + b) / 2;
}
export const pH = composants => pHRegroupe(regrouper(composants));

// ── titrage ──
// p = { becher: [{ id, c }] (c : concentration dans la prise d'essai, mol/L), V0 (mL, prise d'essai), Veau (mL, eau ajoutée),
//       burette: { id, c } }
// Composition après ajout de V mL de titrant
export function melange(p, V) {
  const Vt = p.V0 + (p.Veau || 0) + V;
  const comp = p.becher.map(x => ({ id: x.id, c: x.c * p.V0 / Vt }));
  if (V > 0 && p.burette && p.burette.c > 0) comp.push({ id: p.burette.id, c: p.burette.c * V / Vt });
  return comp;
}
export const pHTitrage = (p, V) => pH(melange(p, V));

// Répartition des espèces (en % de chaque système) à un volume V : [{ id, formes: [%…] }]
export function repartition(p, V, ph = pHTitrage(p, V)) {
  const g = regrouper(melange(p, V)), h = 10 ** -ph;
  return g.sys.map(x => ({ id: x.id, C: x.C, pct: fractions(h, x.s.pKas).map(a => 100 * a) }));
}
// Systèmes présents dans le titrage (bécher puis burette), sans doublon, dans l'ordre d'arrivée
export function systemesTitrage(p) {
  const ids = [];
  for (const x of [...p.becher, p.burette].filter(Boolean)) { const e = espece(x.id); if (e) e.parts.sys.forEach(s => { if (!ids.includes(s.id)) ids.push(s.id); }); }
  return ids;
}

// ── conductimétrie (loi de Kohlrausch, conductivités ioniques molaires limites) ──
// Conductivité en mS·cm⁻¹ : σ = Σ c_i·|z_i|·λ_i (c en mol/L, λ par charge en S·cm²·mol⁻¹).
// Les ions dont la part est négligeable (moins de 0,1 % de la concentration de leur couple) ne comptent pas, même sans λ connue.
// manquants : formules des ions présents dont la λ n'est pas sourcée (alors sigma = null : on ne simule pas).
export function conductivite(p, V, ph = pHTitrage(p, V)) {
  const h = 10 ** -ph, manquants = new Set(), Vt = p.V0 + (p.Veau || 0) + V;
  let s = h * LAMBDA_IONS['H₃O⁺'].lam + (KE / h) * LAMBDA_IONS['HO⁻'].lam;
  const ajout = (c, z, lam, nom) => { if (!(c > 0) || z === 0) return; if (lam == null) manquants.add(nom); else s += c * Math.abs(z) * lam; };
  const sources = [...p.becher.map(x => ({ id: x.id, c: x.c * p.V0 / Vt })), ...(V > 0 && p.burette ? [{ id: p.burette.id, c: p.burette.c * V / Vt }] : [])];
  for (const { id, c } of sources) { const e = espece(id); if (e) for (const i of e.parts.ions) ajout(c * i.n, i.z, LAMBDA_IONS[i.f] && LAMBDA_IONS[i.f].lam, i.f); }
  for (const x of regrouper(melange(p, V)).sys) {
    const a = fractions(h, x.s.pKas);
    a.forEach((f, k) => { if (f < 1e-3) return; const l = LAMBDA_FORMES[`${x.id}-${k}`]; ajout(x.C * f, x.s.z0 - k, l && l.lam, formuleForme(x.s, k)); });
  }
  return { sigma: manquants.size ? null : s, manquants: [...manquants] };
}

// Courbe complète : n intervalles de 0 à Vmax ; chaque point : { V, pH, d (dpH/dV, mL⁻¹), pct: { sysId: [%…] } }
// Avec sigma = true, chaque point reçoit aussi sa conductivité (null si une λ manque) ; la courbe porte la liste des ions sans λ.
export function courbe(p, Vmax, n = 500, { sigma = false } = {}) {
  const ids = systemesTitrage(p), pts = [], manquants = new Set();
  for (let k = 0; k <= n; k++) {
    const V = Vmax * k / n, ph = pHTitrage(p, V), h = 10 ** -ph, pct = {};
    for (const id of ids) pct[id] = fractions(h, systeme(id).pKas).map(a => 100 * a);
    const q = { V, pH: ph, pct };
    if (sigma) { const c = conductivite(p, V, ph); q.sigma = c.sigma; c.manquants.forEach(m => manquants.add(m)); }
    pts.push(q);
  }
  if (sigma) { pts.manquants = [...manquants]; if (manquants.size) pts.forEach(q => { q.sigma = null; }); }   // une courbe en partie seulement tromperait : tout ou rien
  for (let k = 0; k <= n; k++) {
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)];
    pts[k].d = (b.pH - a.pH) / (b.V - a.V);
  }
  return pts;
}

// Sauts de pH repérés sur une courbe : maxima locaux de |dpH/dV| nettement au-dessus du fond.
// Sert seulement à prévenir l'élève (« aucun saut dans la burette ») : jamais à lui donner un volume équivalent.
export function sauts(pts) {
  const d = pts.map(q => Math.abs(q.d)), tri = [...d].sort((a, b) => a - b), fond = tri[Math.floor(tri.length / 2)] || 0;
  const out = [];
  for (let k = 2; k < pts.length - 2; k++) {
    if (d[k] >= d[k - 1] && d[k] > d[k + 1] && d[k] > Math.max(5 * fond, 0.5)) out.push(pts[k].V);
  }
  return out;
}
// Avertissement de protocole : le premier saut est-il dans la burette ? On regarde jusqu'à 4 fois la burette.
export function diagnosticBurette(p, Vburette) {
  const dans = sauts(courbe(p, Vburette, 500));
  if (dans.length) return { ok: true };
  const loin = sauts(courbe(p, 4 * Vburette, 800));
  if (loin.length) return { ok: false, raison: 'au-dela' };
  return { ok: false, raison: 'aucun' };
}
