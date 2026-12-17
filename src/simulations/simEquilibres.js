// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — SOLVEUR GÉNÉRAL DES ÉQUILIBRES EN SOLUTION
//  Acide-base, oxydoréduction, complexation, précipitation, dans le même calcul.
//
//  Méthode (« tableau » des composants, classique en chimie des solutions) :
//   - on choisit des COMPOSANTS (H⁺, e⁻, Ag⁺, Cl⁻, Fe³⁺, Y⁴⁻…) ; chaque espèce dissoute s'écrit
//     c_i = 10^(logK_i + Σ_j a_ij·x_j), où x_j = log10 de la concentration libre (ou de l'activité de e⁻) du composant j ;
//   - les inconnues sont les x_j ; les équations sont les bilans de matière Σ_i a_ij·c_i + Σ_s a_sj·n_s = T_j
//     (T_j : quantité totale apportée par litre ; pour H⁺ et e⁻, T peut être négatif) ;
//   - un précipité s (quantité n_s ≥ 0 par litre) n'existe que si son produit ionique atteint Ks : alors Σ_j a_sj·x_j = log Ks.
//  Les bilans sont le gradient d'une fonction strictement convexe (le jacobien Σ a_ij a_ik c_i ln10 est symétrique positif) :
//  la solution est UNIQUE. On la trouve par la méthode de Newton (pas limités, recherche linéaire), en partant de la solution
//  du volume précédent (continuation), avec une « liste active » des précipités (ajoutés s'ils sont sursaturés,
//  retirés si leur quantité devient négative).
//  Le potentiel d'une électrode de platine est E = (RT ln10 / F)·pe = 0,05916·(−x_e) V par rapport à l'électrode standard à hydrogène.
//  Hypothèses : 25 °C ; activités = concentrations ; volumes additifs ; équilibres instantanés ; eau non oxydée ni réduite.
// ════════════════════════════════════════════════════════════════════════════

export const LN10 = Math.LN10;
export const K_NERNST = 0.05916;   // RT ln10 / F à 25 °C (V)

// Résolution d'un système linéaire (élimination de Gauss avec pivot partiel) ; renvoie null si singulier
function resoudre(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}

// Prépare un système : comps [ids], especes [{ id, logK, st: {comp: a} }], solides [{ id, logKs, st }]
// Ne garde que les composants présents (T ≠ 0 ou H⁺ / e⁻ utiles) et les espèces / solides formés de ces composants.
// pHFixe (facultatif) : pH imposé par un tampon idéal ; H⁺ n'est plus une inconnue, son terme est reporté dans les constantes.
export function preparer({ composants, especes, solides = [], pHFixe = null }, T) {
  if (pHFixe != null && Number.isFinite(pHFixe)) {
    const sansH = st => { const o = { ...st }; delete o.H; return o; };
    especes = especes.map(s => ({ ...s, logK: s.logK - (s.st.H || 0) * pHFixe, st: sansH(s.st) }));
    solides = solides.map(s => ({ ...s, logKs: s.logKs + (s.st.H || 0) * pHFixe, st: sansH(s.st) }));
    composants = composants.filter(c => c !== 'H');
    T = { ...T }; delete T.H;
  }
  const base = composants.filter(c => c === 'H' || (c !== 'e' && Math.abs(T[c] || 0) > 0)), dansBase = new Set(base);
  let avecE = [...especes, ...solides].some(s => s.st.e && Object.keys(s.st).every(k => k === 'e' || dansBase.has(k)));   // e⁻ seulement si un couple rédox est présent
  // Si toute la matière rédox est sous sa forme la plus réduite (ou la plus oxydée), le potentiel n'est pas défini :
  // on retire e⁻ et on ne garde, pour chaque élément, que les espèces de ce degré d'oxydation (sinon la recherche diverge).
  let degre = null;   // Map composant → rapport e/a imposé
  // Élément « hôte » de l'électron dans une espèce ou un précipité : le champ hote s'il est donné (ex. CuI : le cuivre),
  // sinon le seul composant de l'espèce qui porte un couple rédox (ex. Fe(CN)₆⁴⁻ : le fer)
  const hotes = new Set();
  for (const x of [...especes, ...solides]) { if (x.hote) hotes.add(x.hote); const ks = Object.keys(x.st).filter(k => k !== 'H' && k !== 'e'); if (x.st.e && ks.length === 1) hotes.add(ks[0]); }
  const hoteDe = x => { if (x.hote) return x.hote; const hs = Object.keys(x.st).filter(k => hotes.has(k)); return hs.length === 1 ? hs[0] : null; };
  if (avecE) {
    const rap = new Map();   // composant → [min, max] du nombre d'électrons par unité de composant
    for (const sp of [...especes, ...solides]) { const h = hoteDe(sp); if (!h || !dansBase.has(h)) continue; const r = (sp.st.e || 0) / sp.st[h]; const m = rap.get(h) || [r, r]; rap.set(h, [Math.min(m[0], r), Math.max(m[1], r)]); }
    let lo = 0, hi = 0; for (const [c, [mi, ma]] of rap) { lo += (T[c] || 0) * mi; hi += (T[c] || 0) * ma; }
    const Te = T.e || 0, eps = 1e-9 * Math.max(hi - lo, 1e-30);
    if (hi - lo <= 1e-30 || Te <= lo + eps) degre = new Map([...rap].map(([c, m]) => [c, m[0]]));
    else if (Te >= hi - eps) degre = new Map([...rap].map(([c, m]) => [c, m[1]]));
    if (degre) avecE = false;
  }
  const actifs = avecE ? [...base, 'e'] : base;
  const idx = new Map(actifs.map((c, j) => [c, j]));
  const degreOk = x => { if (!degre) return true; const h = hoteDe(x); if (!h || !degre.has(h)) return !x.st.e; return Math.abs((x.st.e || 0) / x.st[h] - degre.get(h)) < 1e-9; };
  const garde = x => degreOk(x) && Object.keys(x.st).every(k => k === 'e' ? (degre ? true : idx.has(k)) : idx.has(k));
  let sp = especes.filter(garde).map(s => ({ ...s, a: actifs.map(c => s.st[c] || 0) }));
  let so = solides.filter(garde).map(s => ({ ...s, a: actifs.map(c => s.st[c] || 0) }));
  // Degré fixé (e⁻ retiré) : les espèces gardées portent toutes le même rapport e/hôte, le terme st.e·x_e est donc
  // absorbé dans la variable de l'hôte. On choisit x_e de référence pour ramener leurs constantes près de 0
  // (sinon MnO₄⁻ seul, log K ≈ −128, sort des bornes du calcul) ; les concentrations sont inchangées.
  if (degre) {
    const avecE = sp.filter(s => s.st.e), r = avecE.map(s => -s.logK / s.st.e);
    if (r.length && avecE.every(s => s.logK < 0)) {   // seulement côté oxydant (constantes toutes très négatives) : côté réducteur, x de l'hôte reste dans les bornes
      const xe = r.reduce((t, v) => t + v, 0) / r.length;
      sp = sp.map(s => (s.st.e ? { ...s, logK: s.logK + s.st.e * xe } : s));
      so = so.map(s => (s.st.e ? { ...s, logKs: s.logKs - s.st.e * xe } : s));
    }
  }
  return { comps: actifs, idx, sp, so, T: actifs.map(c => T[c] || 0), pHFixe: pHFixe != null && Number.isFinite(pHFixe) ? pHFixe : null };
}

const BORNE_BAS = -80, BORNE_HAUT = 6;
function concentrations(S, x) { return S.sp.map(s => 10 ** Math.min(300, s.logK + s.a.reduce((t, a, j) => t + a * x[j], 0))); }

// Résout le système préparé S. depart : { x, actifsSolides } (solution voisine) ; renvoie { x, c, n (solides), ok, iter }
export function resoudreSysteme(S, depart = null) {
  const nc = S.comps.length;
  let x = depart && depart.x && depart.x.length === nc ? [...depart.x] : S.T.map((t, j) => (S.comps[j] === 'H' ? -7 : S.comps[j] === 'e' ? -10 : Math.log10(Math.max(Math.abs(t), 1e-20))));
  let actifs = depart && depart.actifsSolides ? depart.actifsSolides.filter(k => k < S.so.length) : [];
  let n = [];
  const residus = (x, actifs, n) => {
    const c = concentrations(S, x), g = new Array(nc).fill(0), echelle = S.T.map(t => Math.abs(t));
    S.sp.forEach((s, i) => s.a.forEach((a, j) => { if (a) { g[j] += a * c[i]; echelle[j] += Math.abs(a) * c[i]; } }));
    actifs.forEach((k, m) => S.so[k].a.forEach((a, j) => { g[j] += a * (n[m] || 0); echelle[j] += Math.abs(a * (n[m] || 0)); }));
    for (let j = 0; j < nc; j++) g[j] -= S.T[j];
    const eq = actifs.map(k => S.so[k].a.reduce((t, a, j) => t + a * x[j], 0) - S.so[k].logKs);
    let norme = 0; for (let j = 0; j < nc; j++) norme += (g[j] / (echelle[j] + 1e-300)) ** 2; eq.forEach(e => { norme += e * e; });
    return { c, g, eq, echelle, norme };
  };
  for (let tour = 0; tour < 12; tour++) {
    let r = residus(x, actifs, n), iter = 0;
    for (; iter < 200; iter++) {
      // matrice de Newton : [H Aᵀ ; A 0] [dx ; n] = [−g + Aᵀ·0 ; logKs − A·x]
      const m = nc + actifs.length, M = Array.from({ length: m }, () => new Array(m).fill(0)), b = new Array(m).fill(0);
      const gSansSolides = new Array(nc).fill(0); S.sp.forEach((s, i) => s.a.forEach((a, j) => { if (a) gSansSolides[j] += a * r.c[i]; }));
      S.sp.forEach((s, i) => { for (let j = 0; j < nc; j++) if (s.a[j]) for (let k = 0; k < nc; k++) if (s.a[k]) M[j][k] += LN10 * s.a[j] * s.a[k] * r.c[i]; });
      for (let j = 0; j < nc; j++) { b[j] = S.T[j] - gSansSolides[j]; M[j][j] += 1e-300 + 1e-14 * (r.echelle[j] + 1e-30); }
      actifs.forEach((k, q) => { for (let j = 0; j < nc; j++) { M[j][nc + q] = S.so[k].a[j]; M[nc + q][j] = S.so[k].a[j]; } b[nc + q] = -r.eq[q]; });
      const sol = resoudre(M, b);
      if (!sol) break;
      let dx = sol.slice(0, nc); const nNew = sol.slice(nc);
      const pas = Math.max(...dx.map(Math.abs)); if (pas > 3) dx = dx.map(d => d * 3 / pas);   // pas limité à 3 unités de log
      let t = 1, xNew, rNew;
      const loin = r.norme > 0.25 * nc || r.g.some((g, j) => Math.abs(g) > 0.5 * (r.echelle[j] + 1e-300));   // au moins un bilan saturé
      for (let k = 0; k < 40; k++) {
        xNew = x.map((v, j) => Math.min(BORNE_HAUT, Math.max(BORNE_BAS, v + t * dx[j])));
        rNew = residus(xNew, actifs, nNew);
        // loin de la solution, le résidu relatif sature près de 1 : on accepte le pas (déjà limité à 3 unités de log)
        if (rNew.norme < r.norme * (1 - 1e-4 * t) || rNew.norme < 1e-26 || (loin && rNew.norme <= r.norme * 1.0001)) break;
        t /= 2;
      }
      x = xNew; n = nNew; r = rNew;
      if (r.norme < 1e-24) break;
    }
    // liste active des précipités : retirer une quantité négative, ajouter le plus sursaturé
    const neg = n.map((v, q) => ({ v, q })).filter(o => o.v < -1e-15 * Math.max(1e-30, ...S.T.map(Math.abs)));
    if (neg.length) { const pire = neg.sort((a, b) => a.v - b.v)[0].q; actifs = actifs.filter((_, q) => q !== pire); n = n.filter((_, q) => q !== pire); continue; }
    const sat = S.so.map((s, k) => ({ k, si: s.a.reduce((t, a, j) => t + a * x[j], 0) - s.logKs })).filter(o => !actifs.includes(o.k) && o.si > 1e-9);
    if (sat.length) { const plus = sat.sort((a, b) => b.si - a.si)[0].k; actifs = [...actifs, plus]; n = [...n, 0]; continue; }
    const ok = r.norme < 1e-16 && x.every(v => v > BORNE_BAS + 1 && v < BORNE_HAUT - 0.5);
    return { x, c: r.c, n: S.so.map((_, k) => { const q = actifs.indexOf(k); return q >= 0 ? Math.max(0, n[q]) : 0; }), actifsSolides: actifs, ok, norme: r.norme };
  }
  const r = residus(x, actifs, n);
  return { x, c: r.c, n: S.so.map((_, k) => { const q = actifs.indexOf(k); return q >= 0 ? Math.max(0, n[q] || 0) : 0; }), actifsSolides: actifs, ok: false, norme: r.norme };
}

// Résolution robuste : la solution voisine d'abord, puis plusieurs points de départ (pH et potentiel) si besoin
export function resoudreRobuste(S, depart = null) {
  let meilleur = depart ? resoudreSysteme(S, depart) : null;
  if (meilleur && meilleur.ok) return meilleur;
  const jH = S.comps.indexOf('H'), je = S.comps.indexOf('e');
  for (const lh of [-1, -7, -12, -4, -10]) for (const le of je >= 0 ? [-10, -2, -20, -28, 0] : [0]) {
    const x = S.T.map((t, j) => (j === jH ? lh : j === je ? le : Math.log10(Math.max(Math.abs(t), 1e-20)) - 1));
    const r = resoudreSysteme(S, { x, actifsSolides: [] });
    if (r.ok) return r;
    if (!meilleur || r.norme < meilleur.norme) meilleur = r;
  }
  if (je >= 0) { const r = parDichotomieSurE(S, je); if (r) return r; }
  return meilleur;
}

// Dernier recours quand e⁻ est une inconnue (typiquement à l'équivalence exacte d'un titrage rédox, bilan d'électrons nul) :
// à potentiel fixé, le reste du système se résout sans difficulté, et l'excès d'électrons liés croît avec x_e
// (propriété de la fonction convexe dont les bilans sont le gradient) : on cherche x_e par dichotomie.
function parDichotomieSurE(S, je) {
  const autres = S.comps.map((_, j) => j).filter(j => j !== je);
  const fixe = xe => {
    const Sp = { ...S, comps: autres.map(j => S.comps[j]), T: autres.map(j => S.T[j]),
      sp: S.sp.map(s => ({ ...s, logK: s.logK + s.a[je] * xe, a: autres.map(j => s.a[j]) })),
      so: S.so.map(s => ({ ...s, logKs: s.logKs - s.a[je] * xe, a: autres.map(j => s.a[j]) })) };
    const r = resoudreRobuste(Sp, null);
    if (!r.ok) return null;
    const x = new Array(S.comps.length); autres.forEach((j, q) => { x[j] = r.x[q]; }); x[je] = xe;
    const c = concentrations(S, x);
    let g = -S.T[je], ech = Math.abs(S.T[je]);
    S.sp.forEach((s, i) => { g += s.a[je] * c[i]; ech += Math.abs(s.a[je]) * c[i]; });
    S.so.forEach((s, k) => { g += s.a[je] * r.n[k]; ech += Math.abs(s.a[je] * r.n[k]); });
    return { x, c, n: r.n, actifsSolides: r.actifsSolides, g, ech };
  };
  // encadrement : balayage de x_e par pas d'une unité (E de −0,3 V à +2,1 V environ) jusqu'au changement de signe
  let lo = null, hi = null, prec = null;
  for (let xe = 5; xe >= -36; xe--) {
    const f = fixe(xe); if (!f) continue;
    if (prec && prec.f.g < 0 && f.g >= 0) { lo = prec.xe; hi = xe; break; }
    if (prec && prec.f.g >= 0 && f.g < 0) { lo = xe; hi = prec.xe; break; }
    prec = { xe, f };
  }
  if (lo == null) return null;
  let m = null;
  for (let it = 0; it < 80 && hi - lo > 1e-12; it++) {
    m = fixe((lo + hi) / 2); if (!m) return null;
    if (m.g < 0) lo = (lo + hi) / 2; else hi = (lo + hi) / 2;
    if (Math.abs(m.g) <= 1e-9 * m.ech) break;
  }
  if (!m) return null;
  const poli = resoudreSysteme(S, { x: m.x, actifsSolides: m.actifsSolides });
  if (poli.ok) return poli;
  return { x: m.x, c: m.c, n: m.n, actifsSolides: m.actifsSolides, ok: true, norme: 0, dichotomie: true };
}
