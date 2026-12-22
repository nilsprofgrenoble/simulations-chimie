// ════════════════════════════════════════════════════════════════════════════
//  Modèle de la simulation 467 « Chaleur, glaçon et changement d'état » (première STI2D).
//  Fonctions pures, testées par sti1ChaleurModele.test.mjs. Aucune dépendance au navigateur.
//
//  Programme (annexe 2, première STI2D, « Énergie interne », capacités exigibles, texte du BO) :
//   « Associer qualitativement la température d’un corps à l’agitation interne de ses constituants microscopiques. »
//   « Relier l’énergie interne d’un système à des contributions d’origine microscopique (énergie cinétique et énergie potentielle d’interaction). »
//   « Exprimer et calculer la variation d'énergie interne d'un solide ou d'un liquide lors d'une variation de température. »
//   « Définir et exploiter la capacité thermique massique. »
//   « Définir et exploiter l’énergie massique de changement d’état d’une espèce chimique. »
//   « Prévoir le sens d'un transfert thermique entre deux systèmes pour déterminer leur état final. »
//
//  Hypothèses : le système {boisson + glaçons} est isolé (ni le verre ni l'air n'échangent) ; la boisson est assimilée à de l'eau ;
//  capacités thermiques constantes ; glace qui fond à 0 °C (pression atmosphérique) ; températures uniformes.
//  Unités : masses en kg, températures en °C, énergies en J.
// ════════════════════════════════════════════════════════════════════════════

export const NB = '\u00a0';
export const C_EAU = 4180;      // J·kg⁻¹·K⁻¹
export const C_GLACE = 2100;    // J·kg⁻¹·K⁻¹
export const L_FUS = 334000;    // J·kg⁻¹ (énergie massique de fusion de la glace)

export const nbf = (v, d = 1) => (isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const kelvin = t => t + 273.15;

// Substances du second onglet (« même énergie, échauffements différents ») : valeurs typiques
export const SUBSTANCES = {
  eau:  { nom: 'Eau',        c: C_EAU, coul: '#7dd3fc', fonce: '#0369a1' },
  huile:{ nom: 'Huile',      c: 2000,  coul: '#fde68a', fonce: '#a16207' },
  alu:  { nom: 'Aluminium',  c: 900,   coul: '#cbd5e1', fonce: '#475569' },
};

export const deltaU = (m, c, ti, tf) => m * c * (tf - ti);           // ΔU = m·c·(Tf − Ti), solide ou liquide
export const chaleurFusion = (m, L = L_FUS) => m * L;                 // énergie reçue pour fondre une masse m

// ── État final du mélange boisson (mb, tb > 0) + glaçons (mg, tg ≤ 0) ──
export function melange({ mb, tb, mg, tg = 0 }) {
  const dispo = mb * C_EAU * tb;                  // énergie cédée par la boisson si elle descend jusqu'à 0 °C
  const rechauffe = mg * C_GLACE * (0 - tg);      // pour amener la glace à 0 °C
  const fonte = mg * L_FUS;                       // pour fondre toute la glace
  let etat, tf, mFondue;
  if (dispo >= rechauffe + fonte) { etat = 'tout'; tf = (dispo - rechauffe - fonte) / ((mb + mg) * C_EAU); mFondue = mg; }
  else if (dispo >= rechauffe) { etat = 'partiel'; tf = 0; mFondue = (dispo - rechauffe) / L_FUS; }
  else { etat = 'gel'; tf = NaN; mFondue = 0; }   // hors des réglages de la simulation (vérifié par le test)
  const transfert = mb * C_EAU * (tb - tf);       // énergie reçue au total par les glaçons
  return { etat, tf, mFondue, mRestante: mg - mFondue, dispo, rechauffe, fonte, necessaire: rechauffe + fonte, transfert, mb, tb, mg, tg };
}

// ── État quand une énergie E (J) est passée de la boisson aux glaçons (0 ≤ E ≤ transfert) ──
export function instant(M, E) {
  const e = Math.min(Math.max(E, 0), M.transfert);
  const tBoisson = M.tb - e / (M.mb * C_EAU);
  let tGlace, fondue, phase;
  if (e < M.rechauffe) { tGlace = M.tg + e / (M.mg * C_GLACE); fondue = 0; phase = 'rechauffe'; }
  else if (e < M.rechauffe + M.fonte) { tGlace = 0; fondue = (e - M.rechauffe) / L_FUS; phase = 'fonte'; }
  else { tGlace = M.mg > 0 ? (e - M.rechauffe - M.fonte) / (M.mg * C_EAU) : 0; fondue = M.mg; phase = 'eau'; }
  return { E: e, tBoisson, tGlace, fondue, phase, fraction: M.mg > 0 ? fondue / M.mg : 0 };
}

// Bornes des réglages (exploration) : la boisson est assez chaude et assez abondante pour ne jamais geler
export const BORNES = { mb: [0.15, 0.4], tb: [10, 30], n: [1, 8], tg: [-18, 0], mGlacon: 0.015 };

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length)];
// Défi « état final » : la moitié des tirages fait tout fondre, l'autre laisse de la glace (jamais un cas limite)
export function tirageEtat(r = Math.random) {
  const vise = r() < 0.5 ? 'tout' : 'partiel';
  for (let k = 0; k < 300; k++) {
    const d = { mb: tire([0.15, 0.2, 0.25, 0.3, 0.33], r), tb: tire([10, 12, 15, 18, 20, 22, 25], r), mg: tire([0.03, 0.04, 0.05, 0.06, 0.08, 0.1], r), tg: 0 };
    const M = melange(d);
    if (M.etat === vise && Math.abs(M.dispo - M.fonte) > 0.15 * M.fonte) return M;
  }
  return melange({ mb: 0.2, tb: 20, mg: 0.03 });
}
export function tirageMasse(r = Math.random) {
  for (let k = 0; k < 200; k++) {
    const d = { mb: tire([0.1, 0.15, 0.2, 0.25, 0.33], r), tb: tire([10, 12, 15, 18, 20], r), mg: tire([0.06, 0.08, 0.1, 0.12], r), tg: 0 };
    const M = melange(d);
    if (M.etat === 'partiel' && M.mRestante >= 0.01) return M;
  }
  return melange({ mb: 0.2, tb: 15, mg: 0.08 });
}
