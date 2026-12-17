// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — TITRAGE AVEC LE SOLVEUR GÉNÉRAL
//  Toute réaction : acide-base, oxydoréduction, complexation, précipitation. Grandeurs suivies :
//  pH ; potentiel d'une électrode de platine (couples rédox) ou d'argent (ion Ag⁺) par rapport à une référence ;
//  pX = −log[X] d'un ion libre ; conductivité (si toutes les λ sont sourcées) ; répartition de chaque composant.
//  p = { becher: [{ id, c }], V0, Veau, burette: { id, c }, exces? } (c en mol/L, volumes en mL) ; ids = réactifs de simChimie.js.
//  exces = { id, c, V } : réactif versé à la pipette en excès avant le titrage (dosage en retour) ; il réagit avec le bécher
//  (équilibre atteint : réaction supposée totale et rapide) et la burette titre ce qui en reste.
// ════════════════════════════════════════════════════════════════════════════
import { preparer, resoudreRobuste, resoudreSysteme, K_NERNST } from './simEquilibres.js';
import { COMPOSANTS, ESPECES_SOL, SOLIDES, reactif, LAMBDA_ESPECES, MILIEUX, COUPLES_FORMELS } from './simChimie.js';
import { SYSTEMES } from './simTitrageCatalogue.js';

const LISTE_COMPOSANTS = [...COMPOSANTS.keys()];
export const E0_AG = 0.7996;   // Ag⁺/Ag (Harvey, annexe 16.13)

// Volume du bécher avant le titrage : prise d'essai + eau + réactif en excès (dosage en retour)
export const volumeInitial = p => p.V0 + (p.Veau || 0) + (p.exces && p.exces.V > 0 ? p.exces.V : 0);
export function totaux(p, V) {
  const Vt = volumeInitial(p) + V, T = {};
  const ajout = (id, c) => { const r = reactif(id); if (!r || !(c > 0)) return; for (const [k, a] of Object.entries(r.T)) T[k] = (T[k] || 0) + a * c; };
  for (const x of p.becher) ajout(x.id, x.c * p.V0 / Vt);
  if (p.exces && p.exces.V > 0) ajout(p.exces.id, p.exces.c * p.exces.V / Vt);
  if (V > 0 && p.burette) ajout(p.burette.id, p.burette.c * V / Vt);
  oxydationAscorbique(T);
  return T;
}
// Acide ascorbique (vitamine C) + oxydant (diiode, permanganate, dichromate, cérium(IV)) : réaction supposée TOTALE et rapide,
// faute de potentiel standard sourcé pour le couple acide déhydroascorbique / acide ascorbique (absent de Harvey 16.13 et de la
// série électrochimique du CRC). C₆H₈O₆ → C₆H₆O₆ + 2 H⁺ + 2 e⁻ : on retire l'ascorbique consommé (ses H restent en H⁺) et on rend
// 2 électrons par mole à l'oxydant (composant e). L'acide déhydroascorbique formé n'est pas représenté (aucune constante sourcée).
export function oxydationAscorbique(T) {
  const a = T.ascorbique || 0, capacite = -(T.e || 0);
  if (!(a > 0) || !(capacite > 0)) return T;
  const x = Math.min(a, capacite / 2);
  T.ascorbique = a - x; T.e = (T.e || 0) + 2 * x;
  if (T.ascorbique < 1e-15) delete T.ascorbique;
  if (Math.abs(T.e) < 1e-15) delete T.e;
  return T;
}
// Le titrage contient-il de la vitamine C et un oxydant pris en charge (e < 0) ? ou un oxydant non pris en charge (fer(III)) ?
const idsTitrage = p => [...p.becher.map(x => x.id), p.burette.id, ...(p.exces ? [p.exces.id] : [])];
export const avecAscorbique = p => !!p && idsTitrage(p).some(id => id.startsWith('ascorbique-'));
export const ascorbiqueOxyde = p => avecAscorbique(p) && idsTitrage(p).some(id => (reactif(id)?.T.e || 0) < 0);
export const ascorbiqueNonModelise = p => avecAscorbique(p) && idsTitrage(p).some(id => { const T = reactif(id)?.T || {}; return (T.Fe3 || 0) > 0 && !((T.e || 0) > 0); });
export const HYPOTHESES_ASCORBIQUE = 'Vitamine C : son oxydation (C₆H₈O₆ → C₆H₆O₆ + 2 H⁺ + 2 e⁻) par l’oxydant est supposée totale et rapide, comme dans le dosage au diiode ; l’acide déhydroascorbique formé n’est pas représenté (pas de constante dans les tables utilisées). Ne pas mélanger la vitamine C avec un autre réducteur (sel de Mohr…) : l’ordre des réactions ne serait pas respecté.';
// Le système chimique d'un point : solides autorisés seulement (exclus : identifiants désactivés par l'utilisateur)
// Espèces avec les potentiels formels du milieu choisi (p.milieu) à la place des E° (mis en cache par milieu)
const CACHE_MILIEU = new Map();
export function especesDuMilieu(milieu) {
  const m = MILIEUX.find(x => x.id === milieu); if (!m) return ESPECES_SOL;
  if (!CACHE_MILIEU.has(m.id)) CACHE_MILIEU.set(m.id, ESPECES_SOL.filter(s => !(m.sans || []).includes(s.id)).map(s => { const E = m.E[s.id], c = COUPLES_FORMELS[s.id];
    return E != null && c ? { ...s, logK: c.signe * c.n * E / K_NERNST, redox: `${c.nom} : E°′ = ${String(E).replace('.', ',')} V en ${m.nom} (potentiel formel)`, note: undefined } : s; }));
  return CACHE_MILIEU.get(m.id);
}
export const HYPOTHESES_RETOUR = 'Dosage en retour : le réactif en excès est supposé avoir réagi totalement et rapidement avec le bécher (équilibre atteint). Ce n’est pas le cas des complexes inertes (Al³⁺, Cr³⁺ avec l’EDTA : formation lente, à chaud ; un autre métal ne les déplace pas en pratique) : pour eux, la courbe calculée ne décrit pas le laboratoire.';
export const HYPOTHESES_FORMELS = m => `Potentiels formels du milieu ${m.nom} (Harvey, annexe 16.13) à la place des E° pour ${Object.keys(m.E).map(k => COUPLES_FORMELS[k].nom).join(' et ')} : ils tiennent compte de la complexation par les ions du milieu et des activités, et ne valent que si le bécher contient bien cet acide à cette concentration (pH proche de 0). Les autres couples gardent leur E°.`;
export function systemePoint(p, V, exclus = []) {
  return preparer({ composants: LISTE_COMPOSANTS, especes: especesDuMilieu(p.milieu), solides: SOLIDES.filter(s => !exclus.includes(s.id)), pHFixe: p.pHFixe ?? null }, totaux(p, V));
}
// La burette verse-t-elle une base (soude, potasse, ou base d'un couple de pKa > 7 : ammoniac, carbonate, amines…) ?
export function verseUneBase(id) {
  const r = reactif(id); if (r && (r.T.H || 0) < 0) return true;
  const m = /^(.+)-(\d+)$/.exec(id), sy = m && SYSTEMES.find(x => x.id === m[1]), k = m ? Number(m[2]) : 0;
  return !!(sy && k > 0 && sy.pKas[k - 1] > 7);
}
// Précipités décochés d'office { id: raison } (sauf ceux que l'utilisateur a recochés : inclus) :
// Fe(OH)₃ si le bécher contient du fer(III) et que la burette ne verse pas de base (solution limpide à la paillasse) ;
// les précipités marqués exclusDefaut (MnO₂ : réaction lente en milieu acide).
export function exclusParDefaut(p, inclus = []) {
  const out = {};
  const feIII = !verseUneBase(p.burette.id) && p.becher.some(x => { const r = reactif(x.id); return r && (r.T.Fe3 || 0) > (r.T.e || 0); });
  if (feIII && !inclus.includes('FeOH3')) out.FeOH3 = 'décoché d’office : une solution de fer(III) reste limpide à la paillasse (précipitation lente)';
  for (const so of SOLIDES) if (so.exclusDefaut && !inclus.includes(so.id)) out[so.id] = so.exclusDefaut;
  return out;
}
// Composants, solides et couples rédox qui peuvent intervenir dans le titrage (bécher + burette)
export function inventaire(p) {
  const S = systemePoint(p, 1);   // à 1 mL : bécher et burette présents
  return { comps: S.comps, solides: S.so.map(s => s.id), redox: S.comps.includes('e'), argent: S.comps.includes('Ag') };
}

// Un point résolu → grandeurs
function grandeurs(S, r, V) {
  const lib = {}; S.comps.forEach((c, j) => { lib[c] = r.x[j]; });
  const conc = {}; S.sp.forEach((s, i) => { conc[s.id] = r.c[i]; });
  const sol = {}; S.so.forEach((s, k) => { if (r.n[k] > 0) sol[s.id] = r.n[k]; });
  // conductivité : null si une espèce chargée non négligeable n'a pas de λ sourcée
  let sigma = 0; const manquants = new Set();
  S.sp.forEach((s, i) => {
    if (!s.z) return;
    const l = LAMBDA_ESPECES[s.id], total = Math.max(...Object.keys(s.st).filter(k => k !== 'H' && k !== 'e').map(k => Math.abs(S.T[S.comps.indexOf(k)]) || 0), 0);
    if (l) sigma += r.c[i] * Math.abs(s.z) * l.lam;
    else if (r.c[i] > 1e-3 * (total || r.c[i]) && r.c[i] > 1e-9) manquants.add(s.f);
  });
  // Potentiel : défini dès que le solveur garde e⁻ (il le retire quand toute la matière rédox est sous une seule forme)
  const pe = S.comps.includes('e') ? -lib.e : null;
  return { V, ok: r.ok, pH: lib.H != null ? -lib.H : S.pHFixe, pe, Ept: r.ok && pe != null ? K_NERNST * pe : null, Eag: lib.Ag != null ? E0_AG + K_NERNST * lib.Ag : null,
    libres: lib, conc, solides: sol, T: Object.fromEntries(S.comps.map((c, j) => [c, S.T[j]])), sigma: manquants.size ? null : sigma, manquants: [...manquants] };
}

// Courbe : n intervalles de 0 à Vmax ; continuation (la solution d'un volume sert de départ au suivant)
export function courbe(p, Vmax, n = 400, { exclus = [] } = {}) {
  const pts = []; let prec = null;
  const departDe = (S, pr) => (pr ? { x: S.comps.map(c => (c in pr.lib ? pr.lib[c] : Math.log10(Math.max(Math.abs(S.T[S.comps.indexOf(c)]), 1e-20)))), actifsSolides: pr.solides.map(id => S.so.findIndex(s => s.id === id)).filter(i => i >= 0) } : null);
  for (let k = 0; k <= n; k++) {
    const V = Vmax * k / n, S = systemePoint(p, V, exclus);
    let r = resoudreSysteme(S, departDe(S, prec));
    let Sq = S;
    if (!r.ok && prec) {   // variation brutale (équivalence rédox) : petits pas depuis le volume précédent
      const Vprec = pts[pts.length - 1].V; let pr = prec;
      for (let m = 1; m <= 16; m++) {
        const Vm = Vprec + (V - Vprec) * m / 16, Sm = systemePoint(p, Vm, exclus), rm = resoudreSysteme(Sm, departDe(Sm, pr));
        if (!rm.ok) break;
        const gm = grandeurs(Sm, rm, Vm); pr = { lib: gm.libres, solides: Object.keys(gm.solides) };
        if (m === 16) r = rm;
      }
    }
    if (!r.ok && V > 0) {   // point exactement à l'équivalence (bilan d'électrons nul) : on le calcule à V(1 ± 10⁻¹²), écart invisible sur la courbe
      for (const f of [1 + 1e-12, 1 - 1e-12, 1 + 1e-10, 1 - 1e-10]) {
        const Sd = systemePoint(p, V * f, exclus), rd = resoudreSysteme(Sd, departDe(Sd, prec));
        if (rd.ok) { r = rd; Sq = Sd; break; }
      }
    }
    if (!r.ok) r = resoudreRobuste(S, departDe(S, prec));
    const q = grandeurs(Sq, r, V);
    pts.push(q);
    if (r.ok) prec = { lib: q.libres, solides: Object.keys(q.solides) };
  }
  for (let k = 0; k <= n; k++) {   // dérivée dpH/dV
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)];
    pts[k].d = (b.pH - a.pH) / (b.V - a.V);
  }
  const m = new Set(); pts.forEach(q => q.manquants.forEach(x => m.add(x)));
  pts.manquants = [...m]; if (m.size) pts.forEach(q => { q.sigma = null; });
  return pts;
}
export function pointUnique(p, V, exclus = []) {
  const S = systemePoint(p, V, exclus), r = resoudreRobuste(S, null);
  if (r.ok || !(V > 0)) return grandeurs(S, r, V);
  for (const f of [1 + 1e-12, 1 - 1e-12, 1 + 1e-10, 1 - 1e-10]) {   // même parade que dans courbe à l'équivalence exacte
    const Sd = systemePoint(p, V * f, exclus), rd = resoudreRobuste(Sd, null);
    if (rd.ok) return grandeurs(Sd, rd, V);
  }
  return grandeurs(S, r, V);
}

// Répartition : pour chaque composant (hors H⁺ et e⁻), % de sa quantité totale dans chaque espèce et chaque précipité
export function repartitionPoint(q) {
  const out = {};
  for (const [c, T] of Object.entries(q.T)) {
    if (c === 'H' || c === 'e' || !(T > 0)) continue;
    const parts = [];
    for (const s of ESPECES_SOL) { const a = s.st[c]; if (a > 0 && q.conc[s.id] != null) parts.push({ id: s.id, f: s.f, pct: 100 * a * q.conc[s.id] / T }); }
    for (const s of SOLIDES) { const a = s.st[c]; if (a > 0 && q.solides[s.id]) parts.push({ id: s.id, f: s.f, pct: 100 * a * q.solides[s.id] / T, solide: true }); }
    out[c] = parts;
  }
  return out;
}
