// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — TEINTES DE LA SOLUTION (schéma du montage)
//  Rendu visuel seulement : rien de ce fichier n'entre dans un calcul de concentration.
//  Chaque espèce colorée a une teinte (celle qu'on voit en solution diluée) et une « intensité » ε (L·mol⁻¹·cm⁻¹),
//  ordre de grandeur de son absorption dans le visible. Force de la teinte s = 1 − 10^(−ε·c·ℓ) (loi de Beer-Lambert,
//  trajet ℓ = 4 cm, largeur d'un bécher) : s = 0 incolore, s = 1 teinte pleine (un peu assombrie). Les espèces se
//  comportent comme des filtres superposés (produit des teintes, composante par composante). Précipités : voile de
//  leur couleur, d'autant plus opaque qu'il y a de solide ; un précipité coloré se voit plus qu'un blanc. Teintes INDICATIVES : la couleur réelle dépend de l'éclairage, du bécher, de l'œil.
// ════════════════════════════════════════════════════════════════════════════

// espèce dissoute → [teinte, ε indicatif]
export const TEINTES_ESPECES = {
  MnO4: ['#7b1fa2', 2400], Cr2O7: ['#ef7f00', 400], 'chromate-2': ['#f2c200', 400], 'chromate-1': ['#f0a000', 300], Ce4: ['#e6a800', 500],
  I3: ['#a0522d', 1500], FeSCN: ['#9b0018', 4700], Fe2_phenanthroline_3: ['#c8102e', 11000], Fe3_phenanthroline_3: ['#8fbbe8', 600],
  Fe3_hcn_6: ['#d9b000', 1000], Fe2_hcn_6: ['#ece08c', 10], Fe3: ['#ede0a0', 3], Fe3OH_1: ['#e0b040', 25], Fe3OH_2: ['#d49a2a', 40],
  FeCl_1: ['#d9a400', 60], FeCl_2: ['#d9a400', 60], Fe3Y: ['#d8b400', 100], Fe2: ['#9ccc9c', 1],
  Cu: ['#4aa3df', 12], CuNH3_1: ['#3f86d8', 25], CuNH3_2: ['#3170d0', 35], CuNH3_3: ['#2152c0', 45], CuNH3_4: ['#1a3fb0', 55], CuY: ['#3d8fd8', 40],
  Cu_ethylenediamine_1: ['#3a5fd0', 40], Cu_ethylenediamine_2: ['#3b2fb0', 60], Cu_Cl_1: ['#3aa58a', 15],
  Ni: ['#4caf50', 5], NiNH3_6: ['#6a5fcf', 7], NiY: ['#5a78c8', 10], Ni_ethylenediamine_3: ['#8a4fcf', 10], Ni_hcn_4: ['#e8d060', 10],
  Co: ['#e07aa0', 5], CoY: ['#c06090', 8], Cr3: ['#3f7f5b', 15],
};
// précipité → teinte (blanc par défaut)
export const TEINTES_SOLIDES = {
  AgBr: '#efe8c0', AgI: '#f2e05a', Ag2CrO4: '#b4442c', Ag2O: '#5a3a1a', PbI2: '#f5d000', FeOH3: '#9a4a1a', FeOH2: '#a8c8a0',
  CuOH2: '#4a8fd0', NiOH2: '#7cc47c', CoOH2: '#e08aa8', CuS: '#1a1a1a', PbS: '#1a1a1a', Ag2S: '#1a1a1a', FeS: '#1a1a1a', NiS: '#1a1a1a', CoS: '#1a1a1a',
  CdS: '#f2c200', MnS: '#6f8f4e', MnO2: '#4a2a10', PbO: '#f0c800', HgO: '#c0301a', BaCrO4: '#f2d000', Ag3PO4: '#f0d860', CuCrO4: '#c08a20',
  Ag2CO3: '#f0eac8', FeCO3: '#d8d0b0', Fe3PO42: '#c8d8e8', CuI: '#f2efe8',
};
// teinte des formes d'un indicateur : déjà donnée par simTitrageIndicateurs (couleur hexadécimale)

const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hexa = t => `#${t.map(x => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0')).join('')}`;
const L = 4;   // trajet optique (cm)

// q : point résolu (conc en mol/L, solides en mol/L) ; teinteInd : couleur de l'indicateur (ou null)
// → { fond (couleur du liquide), voile: { c, a } (précipité) }
export function couleurSolution(q, teinteInd = null) {
  const T = [1, 1, 1];
  const filtre = (col, f) => { const sombre = 1 - 0.3 * f ** 3; for (let k = 0; k < 3; k++) T[k] *= 1 - f * (1 - col[k] * sombre); };
  if (q && q.conc) for (const [id, c] of Object.entries(q.conc)) {
    const t = TEINTES_ESPECES[id]; if (!t || !(c > 0)) continue;
    filtre(rvb(t[0]), 1 - 10 ** (-t[1] * c * L));
  }
  if (teinteInd) { const col = rvb(teinteInd); for (let k = 0; k < 3; k++) T[k] *= 1 - 0.8 * (1 - col[k]); }   // quelques gouttes d'indicateur
  let voile = null;
  if (q && q.solides) {
    const s = Object.entries(q.solides).filter(([, n]) => n > 0), n = s.reduce((a, [, x]) => a + x, 0);
    if (n > 0) {
      // poids : un précipité coloré (rouge brique, noir…) domine un précipité blanc, même en petite quantité
      const poids = id => (TEINTES_SOLIDES[id] ? 40 : 1), tot = s.reduce((a, [id, x]) => a + poids(id) * x, 0);
      const m = [0, 0, 0]; for (const [id, x] of s) rvb(TEINTES_SOLIDES[id] || '#f4f4f0').forEach((v, k) => { m[k] += v * poids(id) * x / tot; });
      voile = { c: hexa(m), a: Math.min(0.8, 1 - Math.exp(-n / 3e-4)) };
    }
  }
  return { fond: hexa(T), voile };
}
