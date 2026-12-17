// Modèle pur de la simulation 439 « Choisir sa polymérisation : polyaddition ou polycondensation » (BTS MDC, Synthèse : les polymères).
// Référentiel BTS MC, S6 Synthèse, « Les polymères » (texte exact) : notions « Réaction de polymérisation : polymérisation par étapes, polymérisation en chaîne » ;
//  capacité « Choisir le type de réaction de polymérisation et la nature du ou des monomère(s) mis en jeu afin d’obtenir les propriétés physico-chimiques
//  souhaitées dans le cahier des charges ».
// Chimie : monomères réels ; masses molaires atomiques C 12,0 ; H 1,0 ; O 16,0 ; N 14,0 ; Cl 35,5 ; F 19,0 (g/mol).
// Animation : modèle schématique (perles), pas une cinétique réelle. En chaîne : quelques centres actifs ajoutent les monomères un à un (amorçage, propagation, terminaison).
//  Par étapes : toutes les molécules réagissent deux à deux par leurs fonctions, une petite molécule (H₂O) est éliminée à chaque liaison.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

export const MASSES = { C: 12.0, H: 1.0, O: 16.0, N: 14.0, Cl: 35.5, F: 19.0 };
export const masse = brut => Object.entries(brut).reduce((s, [e, n]) => s + MASSES[e] * n, 0);

export const MONOMERES = {
  ethylene: { nom: 'éthylène', formule: 'CH₂=CH₂', classe: 'vinyle', brut: { C: 2, H: 4 } },
  cv: { nom: 'chlorure de vinyle', formule: 'CH₂=CHCl', classe: 'vinyle', brut: { C: 2, H: 3, Cl: 1 } },
  styrene: { nom: 'styrène', formule: 'CH₂=CH−C₆H₅', classe: 'vinyle', brut: { C: 8, H: 8 } },
  mma: { nom: 'méthacrylate de méthyle', formule: 'CH₂=C(CH₃)−COO−CH₃', classe: 'vinyle', brut: { C: 5, H: 8, O: 2 } },
  tfe: { nom: 'tétrafluoroéthylène', formule: 'CF₂=CF₂', classe: 'vinyle', brut: { C: 2, F: 4 } },
  adip: { nom: 'acide adipique (acide hexanedioïque)', formule: 'HOOC−(CH₂)₄−COOH', classe: 'diacide', f: 2 },
  tere: { nom: 'acide téréphtalique', formule: 'HOOC−C₆H₄−COOH', classe: 'diacide', f: 2 },
  hmda: { nom: 'hexane-1,6-diamine', formule: 'H₂N−(CH₂)₆−NH₂', classe: 'diamine', f: 2 },
  glycol: { nom: 'éthane-1,2-diol (glycol)', formule: 'HO−CH₂−CH₂−OH', classe: 'diol', f: 2 },
  glycerol: { nom: 'glycérol (propane-1,2,3-triol)', formule: 'HO−CH₂−CH(OH)−CH₂−OH', classe: 'triol', f: 3 },
};
export const VINYLES = ['ethylene', 'cv', 'styrene', 'mma', 'tfe'];
export const DIACIDES = ['adip', 'tere'];
export const PARTENAIRES = ['hmda', 'glycol', 'glycerol'];
const POLY_ADD = {
  ethylene: { nom: 'polyéthylène (PE)', motif: '−CH₂−CH₂−' },
  cv: { nom: 'poly(chlorure de vinyle) (PVC)', motif: '−CH₂−CHCl−' },
  styrene: { nom: 'polystyrène (PS)', motif: '−CH₂−CH(C₆H₅)−' },
  mma: { nom: 'poly(méthacrylate de méthyle) (PMMA)', motif: '−CH₂−C(CH₃)(COO−CH₃)−' },
  tfe: { nom: 'polytétrafluoroéthylène (PTFE)', motif: '−CF₂−CF₂−' },
};
const POLY_COND = {
  'adip+hmda': { nom: 'polyamide 6,6 (nylon 6,6)', motif: '−CO−(CH₂)₄−CO−NH−(CH₂)₆−NH−', brut: { C: 12, H: 22, N: 2, O: 2 } },
  'tere+hmda': { nom: 'polyamide 6,T (polyamide semi-aromatique)', motif: '−CO−C₆H₄−CO−NH−(CH₂)₆−NH−', brut: { C: 14, H: 18, N: 2, O: 2 } },
  'tere+glycol': { nom: 'poly(téréphtalate d’éthylène) (PET)', motif: '−CO−C₆H₄−CO−O−CH₂−CH₂−O−', brut: { C: 10, H: 8, O: 4 } },
  'adip+glycol': { nom: 'poly(adipate d’éthylène)', motif: '−CO−(CH₂)₄−CO−O−CH₂−CH₂−O−', brut: { C: 8, H: 12, O: 4 } },
};
// Résultat d'un choix de monomère(s) ; m2 = null pour un seul monomère
export function combinaison(m1, m2) {
  const a = MONOMERES[m1], b = m2 ? MONOMERES[m2] : null;
  if (!a) return { ok: false, raison: 'Choisissez un monomère.' };
  if (a.classe === 'vinyle') {
    if (b) return { ok: false, raison: `Le ${a.nom} polymérise seul, par sa double liaison C=C : il n’a pas de fonction capable de réagir avec ${b.nom}.` };
    return { ok: true, type: 'addition', mode: 'en chaîne', nom: POLY_ADD[m1].nom, motif: POLY_ADD[m1].motif, M0: masse(a.brut), petite: null, liaison: 'C−C', archi: 'lineaire', famille: 'thermoplastique' };
  }
  if (!b) return { ok: false, raison: `Un ${a.classe} seul ne polymérise pas ici : il faut un partenaire dont les fonctions réagissent avec les siennes (une diamine ou un diol, par exemple).` };
  if (b.classe === 'triol') return { ok: true, type: 'condensation', mode: 'par étapes', nom: 'résine polyester réticulée (type glycérophtalique)', motif: null, M0: null, petite: 'H₂O', liaison: 'ester', archi: 'reseau', famille: 'thermodurcissable' };
  const c = POLY_COND[`${m1}+${m2}`];
  return { ok: true, type: 'condensation', mode: 'par étapes', nom: c.nom, motif: c.motif, M0: masse(c.brut), petite: 'H₂O', liaison: b.classe === 'diamine' ? 'amide' : 'ester', archi: 'lineaire', famille: 'thermoplastique' };
}
// Degré de polymérisation moyen : DP = M / M₀ (M : masse molaire moyenne du polymère, M₀ : masse molaire du motif)
export const degre = (M, M0) => (M0 > 0 ? M / M0 : NaN);

// ---------- animation (perles) ----------
// Renvoie { perles: [{ type, x, y }], evts: [{ deplace: [ids], dx, dy, lien: [i, j], eau: {x, y} | null, actif? }] }
const W = 300, H = 190;
function grille(n, rnd) {
  const pts = [], cols = 8, rows = Math.ceil(n / cols);
  for (let k = 0; k < n; k++) { const c = k % cols, r = Math.floor(k / cols); pts.push([24 + c * (W - 48) / (cols - 1) + (rnd() - 0.5) * 10, 40 + r * (YMAX - 46) / Math.max(1, rows - 1) + (rnd() - 0.5) * 10]); }
  for (let k = pts.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [pts[k], pts[j]] = [pts[j], pts[k]]; }
  return pts;
}
const D = 13;   // distance entre deux perles liées
const XMIN = 12, XMAX = W - 12, YMIN = 34, YMAX = 178;
// relaxation : ressorts sur les liens (longueur D), répulsion entre perles trop proches, perles gardées dans le cadre
function relaxer(P, liens, iters = 60) {
  for (let it = 0; it < iters; it++) {
    for (const [a, b] of liens) {
      const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], d = Math.hypot(dx, dy) || 1e-6, f = 0.45 * (d - D) / d;
      P[a][0] += f * dx / 2; P[a][1] += f * dy / 2; P[b][0] -= f * dx / 2; P[b][1] -= f * dy / 2;
    }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      let dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1]; let d = Math.hypot(dx, dy);
      if (d < 16) { if (d < 1e-6) { dx = 0.7; dy = 0.7; d = 1; } const f = (16 - d) / d / 2; P[i][0] -= f * dx; P[i][1] -= f * dy; P[j][0] += f * dx; P[j][1] += f * dy; }
    }
    for (const q of P) { q[0] = Math.max(XMIN, Math.min(XMAX, q[0])); q[1] = Math.max(YMIN, Math.min(YMAX, q[1])); }
  }
}
export function animation(kind, rnd, n = 32) {
  const pos = grille(n, rnd), perles = [], evts = [];
  const mol = [];   // molécule de chaque perle
  if (kind === 'addition') {
    for (let k = 0; k < n; k++) { perles.push({ type: 'm', x: pos[k][0], y: pos[k][1] }); mol.push(k); }
    // deux centres actifs (amorçage par un initiateur, R•)
    const actifs = [0, 1]; perles[0].type = 'a'; perles[1].type = 'a';
    const bout = { 0: 0, 1: 1 }, dir = { 0: 0, 1: Math.PI };
    const libres = new Set(Array.from({ length: n }, (_, k) => k).filter(k => k > 1));
    const P = perles.map(p => [p.x, p.y]);
    evts.push({ phase: 'amorçage', deplace: [], dx: 0, dy: 0, lien: null, eau: null });
    let tour = 0;
    while (libres.size > 4 && tour < 200) {
      const a = actifs[tour % 2]; tour++;
      const e = bout[a]; let best = null, bd = Infinity;
      for (const k of libres) { const d = Math.hypot(P[k][0] - P[e][0], P[k][1] - P[e][1]); if (d < bd) { bd = d; best = k; } }
      if (best == null) break;
      // place la perle dans le prolongement de la chaîne, en tournant si on approche d'un bord
      let th = dir[a] + (rnd() - 0.5) * 0.9;
      for (let essai = 0; essai < 12; essai++) { const x = P[e][0] + D * Math.cos(th), y = P[e][1] + D * Math.sin(th); if (x > 12 && x < W - 12 && y > 28 && y < H - 14) break; th += 0.6; }
      dir[a] = th;
      const x = P[e][0] + D * Math.cos(th), y = P[e][1] + D * Math.sin(th);
      evts.push({ phase: 'propagation', deplace: [best], dx: x - P[best][0], dy: y - P[best][1], lien: [e, best], eau: null, chaine: a });
      P[best] = [x, y]; libres.delete(best); bout[a] = best;
    }
    evts.push({ phase: 'terminaison', deplace: [], dx: 0, dy: 0, lien: [bout[0], bout[1]], eau: null, fin: true });
    return instantanes({ perles, evts, bouts: bout });
  }
  // par étapes : moitié de perles A (diacide, 2 bouts), moitié B (diamine/diol : 2 bouts ; triol : 3 bouts)
  const tri = kind === 'reseau';
  const nA = tri ? Math.round(n * 0.6) : n / 2;
  for (let k = 0; k < n; k++) { const t = k < nA ? 'A' : 'B'; perles.push({ type: t, x: pos[k][0], y: pos[k][1], f: t === 'A' ? 2 : tri ? 3 : 2 }); mol.push(k); }
  const P = perles.map(p => [p.x, p.y]), reste = perles.map(p => p.f);
  const membres = Array.from({ length: n }, (_, k) => [k]);
  let garde = 0;
  while (garde++ < 400) {
    // paires A–B de molécules différentes, avec des fonctions libres ; on prend une des plus proches (les petites molécules réagissent d'abord, au hasard)
    const cand = [];
    for (let i = 0; i < n; i++) if (perles[i].type === 'A' && reste[i] > 0) for (let j = 0; j < n; j++) if (perles[j].type === 'B' && reste[j] > 0 && mol[i] !== mol[j]) cand.push([Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) * (0.7 + 0.6 * rnd()), i, j]);
    if (!cand.length) break;
    cand.sort((u, v) => u[0] - v[0]);
    const [, i, j] = cand[Math.floor(rnd() * Math.min(3, cand.length))];
    // on déplace la plus petite des deux molécules pour l'accrocher
    const mi = mol[i], mj = mol[j], petite = membres[mi].length <= membres[mj].length ? mi : mj;
    const fixe = petite === mi ? j : i, mob = petite === mi ? i : j;
    const ang = Math.atan2(P[mob][1] - P[fixe][1], P[mob][0] - P[fixe][0]) + (rnd() - 0.5) * 0.6;
    const x = P[fixe][0] + D * Math.cos(ang), y = P[fixe][1] + D * Math.sin(ang);
    const dx = x - P[mob][0], dy = y - P[mob][1];
    const ids = membres[petite].slice();
    for (const k of ids) { P[k] = [P[k][0] + dx, P[k][1] + dy]; }
    // la molécule obtenue est ramenée dans le cadre si elle en sort (décalage de toutes ses perles)
    const tous = membres[mi].concat(membres[mj]);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const k of tous) { x0 = Math.min(x0, P[k][0]); x1 = Math.max(x1, P[k][0]); y0 = Math.min(y0, P[k][1]); y1 = Math.max(y1, P[k][1]); }
    const sx = x0 < 10 ? 10 - x0 : x1 > W - 10 ? W - 10 - x1 : 0, sy = y0 < 28 ? 28 - y0 : y1 > H - 12 ? H - 12 - y1 : 0;
    for (const k of tous) { P[k] = [P[k][0] + sx, P[k][1] + sy]; }
    evts.push({ phase: 'étape', deplace: ids, dx, dy, deplace2: tous, dx2: sx, dy2: sy, lien: [fixe, mob], eau: { x: x + sx, y: y + sy } });
    reste[i]--; reste[j]--;
    const garde2 = petite === mi ? mj : mi;
    for (const k of membres[petite]) mol[k] = garde2;
    membres[garde2] = membres[garde2].concat(membres[petite]); membres[petite] = [];
  }
  return instantanes({ perles, evts });
}
// Positions « relaxées » après chaque événement : la molécule qui s'accroche est amenée au contact (distance D), puis tout se détend (ressorts, répulsion).
function instantanes(A) {
  const R = A.perles.map(p => [p.x, p.y]), liens = [];
  relaxer(R, liens, 20);
  const snaps = [R.map(q => q.slice())];
  for (const v of A.evts) {
    if (v.lien && v.deplace.length) {
      const [f, m] = v.deplace.includes(v.lien[1]) ? v.lien : [v.lien[1], v.lien[0]];
      const dx = R[m][0] - R[f][0], dy = R[m][1] - R[f][1], d = Math.hypot(dx, dy) || 1;
      const tx = R[f][0] + D * dx / d - R[m][0], ty = R[f][1] + D * dy / d - R[m][1];
      for (const id of v.deplace) { R[id][0] += tx; R[id][1] += ty; }
    }
    if (v.lien) liens.push(v.lien);
    relaxer(R, liens, 50);
    snaps.push(R.map(q => q.slice()));
  }
  return { ...A, snaps };
}
// État après k événements (positions, liens, nombre d'eaux libérées, taille moyenne des molécules)
export function etatAnimation(A, k) {
  const kk = Math.max(0, Math.min(A.evts.length, Math.floor(k))), fr = Math.max(0, Math.min(1, k - kk));
  const S0 = A.snaps[kk], S1 = A.snaps[Math.min(A.evts.length, kk + 1)];
  const P = S0.map((q, i) => [q[0] + (S1[i][0] - q[0]) * fr, q[1] + (S1[i][1] - q[1]) * fr]);
  const liens = [], eaux = [];
  for (let e = 0; e < kk; e++) {
    const v = A.evts[e]; if (v.lien) liens.push(v.lien);
    if (v.eau) { const S = A.snaps[e + 1], [a, b] = v.lien; eaux.push({ x: (S[a][0] + S[b][0]) / 2, y: (S[a][1] + S[b][1]) / 2, e: e + 1 }); }
  }
  return { P, liens, eaux, n: kk, fr };
}
// ---------- défis ----------
const tire = (rnd, t) => t[Math.floor(rnd() * t.length)];
export function tirageDP(rnd) {
  const id = tire(rnd, VINYLES), M0 = masse(MONOMERES[id].brut);
  const DP = tire(rnd, [800, 1200, 1500, 2000, 2500, 3000, 4000, 5000]);
  const M = DP * M0;
  const cible = tire(rnd, ['DP', 'M']);
  return { id, mono: MONOMERES[id], poly: POLY_ADD[id], M0, DP, M, cible, vrai: cible === 'DP' ? DP : M };
}
export const CAHIERS = [
  { id: 'fibre', texte: 'Une fibre textile solide, obtenue par filage à l’état fondu, avec des liaisons hydrogène entre les chaînes.', bonne: 'adip+hmda', pourquoi: 'Un diacide et une diamine donnent un polyamide linéaire : thermoplastique (on le file fondu) et liaisons hydrogène entre les groupes amide.' },
  { id: 'bouteille', texte: 'Un polyester linéaire, thermoplastique, pour des bouteilles transparentes.', bonne: 'tere+glycol', pourquoi: 'Un diacide et un diol donnent un polyester ; avec deux fonctions par monomère, les chaînes sont linéaires : c’est le PET.' },
  { id: 'vernis', texte: 'Un vernis qui durcit en un réseau, insoluble et infusible une fois cuit.', bonne: 'tere+glycerol', pourquoi: 'Un triol (trois fonctions) relie plusieurs chaînes : on obtient un réseau, thermodurcissable.' },
  { id: 'poele', texte: 'Un revêtement antiadhésif très résistant à la chaleur, obtenu par polyaddition d’un monomère fluoré.', bonne: 'tfe', pourquoi: 'Le tétrafluoroéthylène, CF₂=CF₂, polymérise par polyaddition en PTFE.' },
  { id: 'vitre', texte: 'Une plaque transparente et rigide, obtenue par polyaddition, qui remplace le verre.', bonne: 'mma', pourquoi: 'Le méthacrylate de méthyle polymérise par polyaddition en PMMA (verre organique).' },
];
export const OPTIONS_CAHIER = ['adip+hmda', 'tere+glycol', 'tere+glycerol', 'tfe', 'mma', 'styrene'];
export const du = nom => (/^[aeéèêiouy]/i.test(nom) ? `de l’${nom}` : `du ${nom}`);
export const libelleChoix = c => c.split('+').map(id => MONOMERES[id].nom).join(' + ');
export const tirageCahier = rnd => tire(rnd, CAHIERS);

// ---------- Pour aller plus loin : masses molaires moyennes (cours de Mme Bonnet, notions seulement ; hors référentiel) ----------
//  Population de chaînes : liste de { N, M } (N : nombre de chaînes, M : masse molaire de ces chaînes en g/mol).
//  Mₙ = ΣNᵢMᵢ / ΣNᵢ (moyenne en nombre) ; M_w = ΣNᵢMᵢ² / ΣNᵢMᵢ (moyenne en masse) ; Ip = M_w / Mₙ ≥ 1.
export function moyennes(pops) {
  let sN = 0, sNM = 0, sNM2 = 0;
  for (const p of pops || []) { if (!(p.N > 0) || !(p.M > 0)) continue; sN += p.N; sNM += p.N * p.M; sNM2 += p.N * p.M * p.M; }
  if (!(sN > 0)) return null;
  const Mn = sNM / sN, Mw = sNM2 / sNM;
  return { Mn, Mw, Ip: Mw / Mn, sN, sNM, sNM2 };
}
// fractions en nombre et en masse de chaque population (pour les barres « compter » / « peser »)
export function fractions(pops) {
  const m = moyennes(pops); if (!m) return [];
  return pops.map(p => ({ ...p, x: p.N / m.sN, w: (p.N * p.M) / m.sNM }));
}
// Le lot du parcours (valeurs inventées) : 300 chaînes de 20 kg/mol, 200 de 50 kg/mol, 100 de 100 kg/mol.
export const LOT = [{ N: 300, M: 20000 }, { N: 200, M: 50000 }, { N: 100, M: 100000 }];
export const M_LONGUES = 300000;
export const avecLongues = (pops, nL) => (nL > 0 ? [...pops, { N: nL, M: M_LONGUES }] : pops);
// Distributions continues discrétisées en classes de 10 kg/mol (centres 5, 15, … kg/mol), Mₙ voisin de 50 kg/mol.
const CLASSES = Array.from({ length: 30 }, (_, i) => 5000 + 10000 * i);
export function distribution(kind) {
  const f = M => {
    if (kind === 'etroite') return Math.exp(-0.5 * ((M - 50000) / 8000) ** 2);          // presque toutes les chaînes ont la même longueur
    if (kind === 'large') return Math.exp(-M / 50000);                                   // distribution « la plus probable » (polycondensation) : Ip proche de 2
    if (kind === 'deux') return Math.exp(-0.5 * ((M - 30000) / 7000) ** 2) + 0.35 * Math.exp(-0.5 * ((M - 160000) / 15000) ** 2);  // deux populations
    return 0;
  };
  const brut = CLASSES.map(M => ({ M, N: f(M) }));
  const tot = brut.reduce((s, p) => s + p.N, 0);
  return brut.map(p => ({ M: p.M, N: Math.round(1000 * p.N / tot) })).filter(p => p.N > 0);   // ≈ 1000 chaînes, entiers
}
// Défi « moyennes » : trois populations, on demande Mₙ, M_w ou Ip
export function tirageMoyennes(rnd) {
  for (;;) {
    const Ms = [tire(rnd, [10000, 15000, 20000, 25000]), tire(rnd, [40000, 50000, 60000, 80000]), tire(rnd, [100000, 120000, 150000, 200000])];
    const Ns = [tire(rnd, [100, 200, 300, 400, 500]), tire(rnd, [100, 200, 300]), tire(rnd, [50, 100, 150, 200])];
    const pops = Ms.map((M, i) => ({ N: Ns[i], M }));
    const m = moyennes(pops), cible = tire(rnd, ['Mn', 'Mw', 'Ip']);
    const moyNaive = Ms.reduce((s, x) => s + x, 0) / 3;
    if (Math.abs(moyNaive - m.Mn) < 0.05 * m.Mn || Math.abs(moyNaive - m.Mw) < 0.05 * m.Mw) continue;   // la moyenne non pondérée doit être fausse
    return { pops, ...m, cible, vrai: m[cible], moyNaive };
  }
}
