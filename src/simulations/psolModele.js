// ====================================================
//  Modèle de la simulation 457 « Préparer une solution au laboratoire : verrerie, produits, protocole, conservation » (BTS MC, Analyse,
//  « Doser »). Référentiel, « Quelles précautions prendre lors de la préparation de solutions ? » et « Comment mettre en œuvre le matériel
//  à l’aide de notices et de procédures ? » (texte exact dans l’en-tête de PrepSolutionsBts.jsx).
//  VALEURS RÉELLES : tolérances usuelles de la verrerie jaugée de classe A (ISO 648 pour les pipettes à un trait, ISO 1042 pour les fioles),
//  acide chlorhydrique du commerce à 37 % en masse (d ≈ 1,19), M(HCl) = 36,46 g/mol, M(KHP) = 204,22 g/mol.
//  VALEURS ILLUSTRATIVES (fictives) : vitesses d’altération des solutions au cours du stockage (ordres de grandeur, selon les conditions).
//  Hypothèses : l’écart maximal relatif d’une dilution est la somme des tolérances relatives de la verrerie utilisée (pire cas, sans
//  la composer en incertitude-type) ; altération modélisée par une décroissance exponentielle du titre.
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
// tolérances de la classe A (mL)
export const PIPETTES = [[1, 0.008], [2, 0.01], [5, 0.015], [10, 0.02], [20, 0.03], [25, 0.03], [50, 0.05]];
export const FIOLES = [[50, 0.06], [100, 0.1], [200, 0.15], [250, 0.15], [500, 0.25], [1000, 0.4]];
export const tolP = v => (PIPETTES.find(p => p[0] === v) || [v, NaN])[1];
export const tolF = v => (FIOLES.find(p => p[0] === v) || [v, NaN])[1];
// une étape de dilution : pipette Vp prélevée, fiole Vf ; facteur F = Vf / Vp ; écart relatif maximal (somme des tolérances relatives)
export const etapeDil = (Vp, Vf) => ({ F: Vf / Vp, er: tolP(Vp) / Vp + tolF(Vf) / Vf });
export function dilution(etapes) {
  let F = 1, er = 0;
  for (const [Vp, Vf] of etapes) { if (!Vp || !Vf || Vp >= Vf) return { F: NaN, er: NaN }; const e = etapeDil(Vp, Vf); F *= e.F; er += e.er; }
  return { F, er };
}
// titre massique et densité → concentration molaire (mol/L)
export const concTitre = (w, d, M) => (w * d * 1000) / M;
export const W_HCL = 0.37, D_HCL = 1.19, M_HCL = 36.46;
export const C_HCL = concTitre(W_HCL, D_HCL, M_HCL);            // ≈ 12,1 mol/L

// ---------- défi « adapter un protocole de dilution » ----------
export const hasard = (g = Date.now() % 2147483647) => { let s = g || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
const VP = PIPETTES.map(p => p[0]), VF = FIOLES.map(p => p[0]);
export const solutionsDil = (F, erMax) => {
  const L = [];
  for (const a of VP) for (const b of VF) if (a < b) {
    const d1 = dilution([[a, b]]); if (Math.abs(d1.F - F) < 1e-9 && d1.er <= erMax + 1e-12) L.push([[a, b]]);
    for (const c of VP) for (const e of VF) if (c < e) { const d2 = dilution([[a, b], [c, e]]); if (Math.abs(d2.F - F) < 1e-9 && d2.er <= erMax + 1e-12) L.push([[a, b], [c, e]]); }
  }
  return L;
};
export const CIBLES = [[20, 0.004], [40, 0.004], [100, 0.004], [200, 0.006], [250, 0.005], [400, 0.006], [500, 0.006], [1000, 0.006], [2000, 0.008], [5000, 0.008]];
export function tirageDil(r) { const [F, er] = CIBLES[Math.floor(r() * CIBLES.length)]; return { F, er, c0: [0.5, 1.0, 2.0][Math.floor(r() * 3)] }; }

// ---------- conservation ----------
// k_mauvais, k_bon : perte relative par mois (illustrative) ; dépôt : ce qui se voit
export const SOLUTIONS = {
  naoh: { nom: 'soude', formule: 'NaOH', c: '0,100 mol/L', kM: 0.02, kB: 0.002, cause: 'réagit avec le CO₂ de l’air (carbonatation)', couleur: '#f8fafc' },
  kmno4: { nom: 'permanganate de potassium', formule: 'KMnO₄', c: '0,0200 mol/L', kM: 0.015, kB: 0.002, cause: 'se décompose à la lumière en MnO₂ (dépôt brun)', couleur: '#a21caf' },
  javel: { nom: 'eau de Javel', formule: 'NaClO', c: '2,6 % de chlore actif', kM: 0.04, kB: 0.008, cause: 'l’ion hypochlorite se décompose, plus vite à la chaleur et à la lumière', couleur: '#fefce8' },
  h2o2: { nom: 'eau oxygénée', formule: 'H₂O₂', c: '3 % en masse', kM: 0.02, kB: 0.003, cause: 'se décompose en eau et dioxygène (bulles)', couleur: '#f0f9ff' },
  nacl: { nom: 'chlorure de sodium', formule: 'NaCl', c: '0,100 mol/L', kM: 0, kB: 0, cause: 'stable : ne s’altère pas (flacon bouché)', couleur: '#f8fafc' },
};
export const ORDRE_SOL = ['naoh', 'kmno4', 'javel', 'h2o2', 'nacl'];
export const titreRestant = (k, mois) => Math.exp(-k * Math.max(0, mois));

// défi « quelle solution s’est altérée ? » : trois flacons, un seul altéré (écart > 3 %), les autres dans ±0,6 %
export function tirageAlt(r) {
  const alterables = ['naoh', 'kmno4', 'javel', 'h2o2'];
  const bad = alterables[Math.floor(r() * alterables.length)];
  const autres = ORDRE_SOL.filter(k => k !== bad); const a = autres[Math.floor(r() * autres.length)]; let b = autres[Math.floor(r() * autres.length)]; while (b === a) b = autres[Math.floor(r() * autres.length)];
  const ids = [bad, a, b].sort(() => r() - 0.5);
  return { ids, bad, mesures: Object.fromEntries(ids.map(k => [k, k === bad ? 0.82 + 0.12 * r() : 0.994 + 0.012 * r()])) };
}
export const TEMPS = ['Prélever avec la pipette jaugée', 'Vider la pipette dans la fiole', 'Ajouter de l’eau aux deux tiers, agiter', 'Ajuster au trait de jauge', 'Boucher, retourner pour homogénéiser'];
