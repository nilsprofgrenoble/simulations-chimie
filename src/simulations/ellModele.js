// Modèle pur de la simulation 440 « Extraction liquide-liquide : partage, extractions successives et bilan de matière »
// (BTS Métiers de la chimie, Synthèse, Protocoles : montages, extraction et purification).
// Hypothèses : solvant et eau non miscibles (volumes inchangés), soluté dilué, partage à l'équilibre à chaque extraction,
// courbe de partage linéaire : c_org = K·c_aq (K, coefficient de partage, sans unité, constant à température donnée).
// Notations : n0 quantité initiale de soluté E dans l'eau ; Vaq volume de phase aqueuse ; Vorg volume de solvant d'une extraction ;
// naq, norg quantités dans chaque phase après décantation ; eta rendement d'extraction (fraction, affiché en %).
// Procédé continu (régime permanent, solvant pur à l'entrée, débits volumiques constants) : Qaq·c0 = Qaq·cR + Qorg·cE.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

// Une extraction : n0 = naq + norg et norg = K·(naq/Vaq)·Vorg  →  naq = n0 / (1 + K·Vorg/Vaq)
export function une({ n0, K, Vaq, Vorg }) {
  if (!(n0 > 0) || !(K > 0) || !(Vaq > 0) || !(Vorg > 0)) return null;
  const f = 1 / (1 + K * Vorg / Vaq), naq = n0 * f, norg = n0 - naq;
  return { n0, K, Vaq, Vorg, f, naq, norg, caq: naq / Vaq, corg: norg / Vorg, eta: norg / n0 };
}
// n extractions successives, avec le volume total Vtot partagé en n parts égales (solvant neuf à chaque fois)
export function successives({ n0, K, Vaq, Vtot, n }) {
  if (!(n >= 1) || !Number.isInteger(n) || !(Vtot > 0)) return null;
  const Vorg = Vtot / n, e1 = une({ n0, K, Vaq, Vorg });
  if (!e1) return null;
  const restes = [n0];
  for (let k = 1; k <= n; k++) restes.push(restes[k - 1] * e1.f);
  const extraits = restes.slice(1).map((r, k) => restes[k] - r);
  const naq = restes[n];
  return { n0, K, Vaq, Vtot, n, Vorg, f: e1.f, restes, extraits, naq, norg: n0 - naq, eta: (n0 - naq) / n0 };
}
// Volume de solvant nécessaire, en une seule extraction, pour ne laisser que naqVise dans l'eau
export function volumeUneFois({ n0, K, Vaq, naqVise }) {
  if (!(naqVise > 0) || !(naqVise < n0) || !(K > 0)) return null;
  return Vaq * (n0 / naqVise - 1) / K;
}
// Nombre d'extractions de volume Vorg chacune pour atteindre un rendement visé
export function nombrePour({ K, Vaq, Vorg, etaVise }) {
  if (!(etaVise > 0 && etaVise < 1) || !(K > 0) || !(Vorg > 0)) return null;
  const f = 1 / (1 + K * Vorg / Vaq);
  return Math.ceil(Math.log(1 - etaVise) / Math.log(f) - 1e-9);
}
// Procédé continu : bilan sur le soluté (solvant pur à l'entrée)
export function continu({ Qaq, c0, Qorg, cR }) {
  if (!(Qaq > 0) || !(Qorg > 0) || !(c0 > 0) || !(cR >= 0) || !(cR < c0)) return null;
  const cE = Qaq * (c0 - cR) / Qorg;
  return { Qaq, c0, Qorg, cR, cE, entree: Qaq * c0, sortieR: Qaq * cR, sortieE: Qorg * cE, eta: (c0 - cR) / c0 };
}

// Solvants (propriétés physiques réelles ; coefficients de partage de E FICTIFS)
export const SOLVANTS = [
  { id: 'acoet', nom: 'acétate d’éthyle', d: 0.90, Teb: 77, K: 4, miscible: false, danger: 'inflammable ; irritant pour les yeux ; non halogéné, peut être bio-sourcé' },
  { id: 'dcm', nom: 'dichlorométhane', d: 1.33, Teb: 40, K: 6, miscible: false, danger: 'halogéné ; susceptible de provoquer le cancer ; déchets coûteux à traiter' },
  { id: 'cyclo', nom: 'cyclohexane', d: 0.78, Teb: 81, K: 0.3, miscible: false, danger: 'inflammable ; très toxique pour les organismes aquatiques' },
  { id: 'ethanol', nom: 'éthanol', d: 0.79, Teb: 78, K: null, miscible: true, danger: 'inflammable' },
];
export const solvant = id => SOLVANTS.find(s => s.id === id) || SOLVANTS[0];

const tire = (rnd, t) => t[Math.floor(rnd() * t.length)];
// Défi 1 : n extractions successives ; cible : rendement (en %) ou quantité restant dans l'eau (mmol)
export function tirageUne(rnd) {
  for (;;) {
    const K = tire(rnd, [1.5, 2, 3, 4, 5, 8]), Vaq = tire(rnd, [50, 100, 150, 200]), Vtot = tire(rnd, [30, 40, 60, 90, 120]), n = tire(rnd, [1, 2, 3]);
    const c0 = tire(rnd, [0.05, 0.08, 0.1, 0.2]), n0 = c0 * Vaq;   // mmol (c en mol/L = mmol/mL)
    const s = successives({ n0, K, Vaq, Vtot, n });
    if (!s || s.eta < 0.3 || s.eta > 0.985) continue;
    const cible = tire(rnd, ['eta', 'naq']);
    // pièges : une seule extraction avec tout le volume, ou une seule de Vorg ; jamais proches de la bonne valeur
    const p1 = successives({ n0, K, Vaq, Vtot, n: 1 }), p2 = une({ n0, K, Vaq, Vorg: s.Vorg });
    const vrai = cible === 'eta' ? s.eta * 100 : s.naq;
    const pieges = cible === 'eta' ? [p1.eta * 100, p2.eta * 100] : [p1.naq, p2.naq];
    if (n > 1 && pieges.some(p => Math.abs(p - vrai) < 0.06 * vrai)) continue;
    return { ...s, c0, cible, vrai, pieges, unite: cible === 'eta' ? '%' : 'mmol' };
  }
}
// Défi 2 : procédé continu ; cible : concentration de l'extrait cE (mol/L) ou rendement (%)
export function tirageContinu(rnd) {
  for (;;) {
    const Qaq = tire(rnd, [200, 400, 500, 800, 1000]), Qorg = tire(rnd, [100, 150, 200, 250, 400]), c0 = tire(rnd, [0.05, 0.08, 0.1, 0.12, 0.2]);
    const cR = tire(rnd, [0.002, 0.004, 0.005, 0.008, 0.01]);
    const b = continu({ Qaq, c0, Qorg, cR });
    if (!b || Qorg >= Qaq || b.cE > 4 * c0) continue;   // à l'équilibre avec K = 4 : c_E ≤ K·c₀
    const cible = tire(rnd, ['cE', 'cE', 'cE', 'eta']);
    const vrai = cible === 'cE' ? b.cE : b.eta * 100;
    const pieges = cible === 'cE' ? [Qaq * c0 / Qorg, Qorg * (c0 - cR) / Qaq] : [cR / c0 * 100, b.cE / c0 * 100];
    if (pieges.some(p => Math.abs(p - vrai) < 0.06 * vrai)) continue;
    const r1 = Number(vrai.toPrecision(1));   // une réponse arrondie à 1 chiffre ne doit pas déclencher un piège
    if (pieges.some(p => Math.abs(p - r1) < 0.03 * r1)) continue;
    return { ...b, cible, vrai, pieges, unite: cible === 'cE' ? 'mol/L' : '%' };
  }
}
