// ====================================================
//  Modèle de la simulation 451 « Longévité d’un produit formulé : conservateurs, challenge test et vieillissement » (BTS MC, Formulation).
//  Référentiel, « Comment augmenter la longévité d’un produit formulé ? » : agressions biologiques (facteurs de prolifération des bactéries,
//  moisissures, algues), conservateurs antimicrobiens, contrôle bactériologique ; dégradation par oxydation, antioxydants ;
//  vieillissement naturel et artificiel, corrélation ; défauts des produits formulés (démarche d’expertise).
//  MODÈLE ILLUSTRATIF (valeurs choisies, tendances du manuel de formulation, Antzoulatos, Éduscol, chap. 14) :
//   • microbes : log₁₀ N (UFC/g) varie à vitesse constante = croissance (selon pH, activité de l’eau aw, nutriments) − destruction (conservateur) ;
//     borné entre la limite de détection (10 UFC/g) et 10⁸ UFC/g ;
//   • acides organiques : seule la forme non dissociée est active (fraction 1 / (1 + 10^(pH − pKa))) ;
//   • challenge test : 10⁶ germes par gramme au départ ; critères simplifiés du manuel : bactéries −2 log à 2 j et −3 log à 7 j,
//     champignons −2 log à 14 j, pas de remontée à 28 j ;
//   • oxydation d’une huile : indice de peroxyde IP (meq O₂/kg) ; période d’induction tant que l’antioxydant n’est pas consommé ;
//     vitesse ×2 tous les 10 °C ; lumière (flacon transparent sur l’étagère) ×1,8 ; traces de métaux ×1,6 sans chélatant.
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const LOG0 = 6, LOG_MIN = 1, LOG_MAX = 8;          // 10⁶ germes/g au départ ; limite de détection 10 UFC/g ; plafond 10⁸
export const JOURS = [0, 2, 7, 14, 28];
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance = L => (L <= LOG_MIN + 1e-9 ? '< 10' : `≈ 10${String(Math.round(L)).split('').map(c => SUP[c]).join('')}`);

export const PRODUITS = {
  creme: { nom: 'crème hydratante (émulsion H/E)', pH: 5.5, aw: 0.98, nutB: 1, nutF: 1 },
  peinture: { nom: 'peinture à l’eau (épaississant cellulosique)', pH: 8.5, aw: 0.98, nutB: 1, nutF: 1.4 },
  sirop: { nom: 'sirop de fruits (très sucré)', pH: 3.5, aw: 0.85, nutB: 1, nutF: 1.2 },
};
export const ORDRE_PRODUITS = ['creme', 'peinture', 'sirop'];
// conservateurs : kB, kF : vitesse de destruction (log/jour) de la forme active ; pKa pour les acides organiques
export const CONSERVATEURS = {
  aucun: { nom: 'aucun conservateur', kB: 0, kF: 0 },
  sorbique: { nom: 'acide sorbique (0,2 %)', kB: 0.5, kF: 0.75, pKa: 4.76 },
  benzoique: { nom: 'acide benzoïque (0,2 %)', kB: 1.6, kF: 0.6, pKa: 4.2 },
  phenoxy: { nom: 'phénoxyéthanol (1 %)', kB: 1.7, kF: 0.12 },
  melange: { nom: 'phénoxyéthanol + acide sorbique', kB: 1.75, kF: 0.75, pKa: 4.76, acideF: true },
  mit: { nom: 'isothiazolinones (peintures)', kB: 1.7, kF: 0.55 },
};
export const ORDRE_CONS = ['aucun', 'sorbique', 'benzoique', 'phenoxy', 'melange', 'mit'];

export const fractionAcide = (pH, pKa) => 1 / (1 + Math.pow(10, pH - pKa));   // forme non dissociée AH
const lisse = (x, a, b) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a));
// facteurs de croissance (0 à 1)
export const fPhB = pH => lisse(pH, 4.3, 5.5) * (pH > 9.5 ? 0.5 : 1);               // bactéries inhibées sous pH ≈ 4,5
export const fPhF = pH => 0.75 + 0.25 * lisse(pH, 3, 4.5);                          // champignons peu sensibles au pH
export const fAwB = aw => lisse(aw, 0.9, 0.98);
export const fAwF = aw => lisse(aw, 0.8, 0.95);
// vitesses (log₁₀ par jour) : croissance et destruction
export function vitesses({ produit = 'creme', pH, aw, cons = 'aucun' }) {
  const P = PRODUITS[produit] || PRODUITS.creme, C = CONSERVATEURS[cons] || CONSERVATEURS.aucun;
  const ph = pH ?? P.pH, a = aw ?? P.aw;
  const gB = 0.5 * fPhB(ph) * fAwB(a) * P.nutB, gF = 0.25 * fPhF(ph) * fAwF(a) * P.nutF;
  const alpha = C.pKa ? fractionAcide(ph, C.pKa) : 1;
  let kB = C.kB * (C.pKa && !C.acideF ? alpha : 1), kF = C.kF * (C.pKa ? alpha : 1);
  if (cons === 'melange') { kB = 1.7; kF = 0.12 + 0.75 * alpha; }
  return { gB, gF, kB, kF, nB: gB - kB, nF: gF - kF, alpha };
}
const borne = v => Math.max(LOG_MIN, Math.min(LOG_MAX, v));
// log N au jour j (bactéries, champignons)
export function logN(o, j) {
  const v = vitesses(o), jj = Math.max(0, j);
  return { B: borne(LOG0 + v.nB * jj), F: borne(LOG0 + v.nF * jj) };
}
export function challenge(o) {
  const L = JOURS.map(j => logN(o, j));
  const bOk = L[1].B <= LOG0 - 2 + 1e-9 && L[2].B <= LOG0 - 3 + 1e-9 && L[4].B <= L[2].B + 1e-9;
  const fOk = L[3].F <= LOG0 - 2 + 1e-9 && L[4].F <= L[3].F + 1e-9;
  return { L, bOk, fOk, ok: bOk && fOk };
}
// type d’action sur un germe d’après la vitesse nette (log/jour)
export const action = (net, quoi) => (net < -0.05 ? (quoi === 'B' ? 'bactéricide' : 'fongicide') : net <= 0.05 ? (quoi === 'B' ? 'bactériostatique' : 'fongistatique') : 'les germes se multiplient');

// ---------- dénombrement ----------
// N = n / (V × f) ; n : colonies comptées ; V : volume ensemencé (mL) ; f : facteur de dilution (10⁻ᵏ) ; produit dilué au 1/10 en masse au départ → UFC/g
export const denombrement = (n, VmL, k) => n / (VmL * Math.pow(10, -k));
export const PARC_DEN = { n: 47, V: 0.1, k: 3 };                 // 4,7 × 10⁵ UFC/g

// ---------- vieillissement d’une huile : indice de peroxyde ----------
export const ANTIOX = {
  aucun: { nom: 'aucun', induction: 0 },
  vitE: { nom: 'vitamine E (α-tocophérol)', induction: 18 },
  vitEC: { nom: 'vitamine E + vitamine C', induction: 30 },
  bht: { nom: 'BHT', induction: 24 },
};
export const ORDRE_ANTIOX = ['aucun', 'vitE', 'vitEC', 'bht'];
export const IP0 = 1, IP_LIMITE = 10, IP_MAX = 25, K25 = 0.25;                // meq O₂/kg ; limite courante d’une huile ≈ 10 ; pente à 25 °C (meq/kg par semaine), choisie
// conditions : T (°C), lumiere (bool : flacon transparent éclairé), chelatant (bool), antiox
export function facteurVitesse({ T = 25, lumiere = false, chelatant = false }) { return Math.pow(2, (T - 25) / 10) * (lumiere ? 1.8 : 1) * (chelatant ? 1 : 1.6); }
export function indicePeroxyde(o, sem) {
  const f = facteurVitesse(o), ind = (ANTIOX[o.antiox] || ANTIOX.aucun).induction / f, s = Math.max(0, sem);
  return Math.min(IP_MAX, IP0 + K25 * f * Math.max(0, s - ind) + 0.02 * f * Math.min(s, ind));
}
// semaines pour atteindre la limite (rance)
export function tLimite(o) {
  const f = facteurVitesse(o), ind = (ANTIOX[o.antiox] || ANTIOX.aucun).induction / f;
  const montee = IP0 + 0.02 * f * ind;
  if (montee >= IP_LIMITE) return (IP_LIMITE - IP0) / (0.02 * f);
  return ind + (IP_LIMITE - montee) / (K25 * f);
}
// facteur d’accélération = durée naturelle / durée accélérée pour un même état
export const facteurAcceleration = (tNat, tAcc) => tNat / tAcc;
export const PARC_AF = { tNat: 48, tAcc: 6 };                    // semaines (situation fictive)

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « challenge test » : une formule (produit, pH, conservateur) ; conforme ou non, et pourquoi
export const CAS_CHALLENGE = [
  { produit: 'creme', pH: 5.5, cons: 'phenoxy' }, { produit: 'creme', pH: 5.5, cons: 'melange' }, { produit: 'creme', pH: 4.5, cons: 'melange' },
  { produit: 'creme', pH: 6.5, cons: 'sorbique' }, { produit: 'creme', pH: 4.5, cons: 'benzoique' }, { produit: 'peinture', pH: 8.5, cons: 'mit' },
  { produit: 'peinture', pH: 8.5, cons: 'phenoxy' }, { produit: 'creme', pH: 5.5, cons: 'aucun' }, { produit: 'sirop', pH: 3.5, cons: 'benzoique' },
];
export function verdictChallenge(o) {
  const c = challenge(o);
  return c.ok ? 'conforme' : !c.bOk && !c.fOk ? 'deux' : !c.bOk ? 'bacteries' : 'champignons';
}
export const VERDICTS = { conforme: 'Conforme : efficace contre les bactéries et les champignons', bacteries: 'Non conforme : insuffisant contre les bactéries', champignons: 'Non conforme : insuffisant contre les champignons', deux: 'Non conforme : insuffisant contre les deux' };
export const tirageChallenge = r => { const c = pick(r, CAS_CHALLENGE); return { ...c, aw: PRODUITS[c.produit].aw }; };
// défi « facteur d’accélération » : durées tirées (semaines), réponse AF
export function tirageAF(r) {
  const tAcc = pick(r, [3, 4, 5, 6, 8]), af = pick(r, [4, 5, 6, 8]);
  return { tAcc, tNat: tAcc * af, vrai: af };
}
