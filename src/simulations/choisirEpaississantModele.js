// Modèle de la simulation 397 « Choisir un épaississant » (BTS MDC, Formulation › Propriétés rhéologiques).
// Capacités visées (jamais affichées à l'élève) : « Expliquer le mode d'action des additifs rhéologiques » (épaississants inorganiques,
// organiques non associatifs, associatifs et associants) ; « Expliquer le choix d'un additif rhéologique selon le comportement attendu » ;
// « Mettre en œuvre des méthodes de contrôle de la rhéologie (viscosimétrie) ».
//
// Modèle QUALITATIF, calé sur des ordres de grandeur de peintures murales en phase aqueuse (annoncés dans les hypothèses) :
//  - peinture de base (latex, charges, pigments, sans épaississant) : quasi newtonienne, ηbase ;
//  - chaque épaississant ajoute une viscosité de type Cross (rhéofluidifiante) + un palier à haut gradient + un éventuel seuil d'écoulement :
//      Δη(γ̇) = sA × A ÷ (1 + (γ̇ ÷ γc)^m) + sB × B + sT × τ0 ÷ γ̇
//    où sA, sB, sT croissent avec la dose (puissances pA, pB, pT de dose ÷ dose de référence) ;
//  - l'ASE n'épaissit qu'une fois neutralisé : facteur α² avec α = 1 ÷ (1 + 10^(pKa − pH)) (fraction des groupes carboxyle ionisés) ;
//  - les effets de deux épaississants mélangés s'ajoutent (aucune synergie ni antagonisme modélisés).
// Trois viscosimètres lisent cette courbe à leur gradient : Brookfield (bas gradient), Stormer (moyen, en unités Krebs KU), cône-plan ICI (haut).

export const ETA_BASE = 0.04;   // Pa·s : peinture de base sans épaississant
export const PKA_ASE = 7;       // pH apparent de gonflement de l'ASE (efficace après neutralisation à pH > 7)
export const APPAREILS = [
  { id: 'brook', nom: 'Brookfield (10 tr/min)', court: 'Brookfield', gamma: 2, unite: 'mPa·s', zone: 'repos : stockage, sédimentation, coulure' },
  { id: 'stormer', nom: 'Stormer (Krebs)', court: 'Stormer', gamma: 100, unite: 'KU', zone: 'pot : mélange, prise de l’outil' },
  { id: 'ici', nom: 'Cône-plan ICI', court: 'Cône-plan ICI', gamma: 10000, unite: 'Pa·s', zone: 'application : rouleau, pinceau' },
];
export const appareil = id => APPAREILS.find(a => a.id === id);

export const PRODUITS = [
  { id: 'argile', nom: 'argile (bentonite)', court: 'argile', famille: 'inorganique', mode: 'plaquettes chargées en réseau (château de cartes)',
    dref: 0.5, A: 20.2, gc: 1.77, m: 1.0, B: 0.01, tau: 5, pA: 2.2, pB: 1.5, pT: 2.5, ph: false, couleur: '#b45309' },
  { id: 'hec', nom: 'hydroxyéthylcellulose (HEC)', court: 'HEC', famille: 'organique non associatif (cellulosique)', mode: 'longues chaînes hydratées enchevêtrées',
    dref: 0.5, A: 4.8, gc: 14.7, m: 0.75, B: 0.04, tau: 0, pA: 2.2, pB: 1.5, pT: 2.5, ph: false, couleur: '#15803d' },
  { id: 'ase', nom: 'ASE (émulsion acrylique gonflante)', court: 'ASE', famille: 'organique non associatif (acrylique)', mode: 'chaînes gonflées par la neutralisation des –COOH',
    dref: 0.5, A: 10.3, gc: 5.82, m: 0.9, B: 0.01, tau: 1, pA: 2.2, pB: 1.5, pT: 2.5, ph: true, couleur: '#7c3aed' },
  { id: 'heur', nom: 'HEUR (polyuréthane associatif)', court: 'HEUR', famille: 'organique associatif', mode: 'bouts hydrophobes accrochés au latex et entre eux',
    dref: 1.0, A: 1.333, gc: 113.6, m: 1.0, B: 0.15, tau: 0, pA: 2.2, pB: 1.5, pT: 2.5, ph: false, couleur: '#1d4ed8' },
];
export const produit = id => PRODUITS.find(p => p.id === id);

export const alphaASE = pH => 1 / (1 + Math.pow(10, PKA_ASE - pH));
// Contribution d'un épaississant (Pa·s) au gradient g (s⁻¹), à la dose d (% de matière sèche dans la peinture)
export function contribution(p, d, g, pH = 9) {
  if (!(d > 0)) return 0;
  const r = d / p.dref, f = p.ph ? alphaASE(pH) ** 2 : 1;
  return f * (Math.pow(r, p.pA) * p.A / (1 + Math.pow(g / p.gc, p.m)) + Math.pow(r, p.pB) * p.B + Math.pow(r, p.pT) * p.tau / g);
}
// melange : [{ id, d }] ; renvoie η (Pa·s) au gradient g
export const viscosite = (melange, g, pH = 9) => ETA_BASE + melange.reduce((s, { id, d }) => s + contribution(produit(id), d, g, pH), 0);

// Conversion approchée viscosité (mPa·s, vers 100 s⁻¹) → unités Krebs, d'après les tables de correspondance usuelles (ordre de grandeur)
export const KU_MIN = 60, KU_MAX = 140;
export const versKU = etaPas => 27.8 * Math.log(etaPas * 1000) - 98.5;
export function lectures(melange, pH = 9) {
  const b = viscosite(melange, 2, pH), s = viscosite(melange, 100, pH), i = viscosite(melange, 10000, pH);
  const ku = versKU(s);
  return {
    brook: Math.round(b * 1000 / 10) * 10,                     // mPa·s, lecture arrondie à 10
    kuBrut: ku,
    ku: ku < KU_MIN ? null : ku > KU_MAX ? Infinity : Math.round(ku),   // null : trop fluide pour le Stormer
    ici: Math.round(i * 100) / 100,                            // Pa·s, au centième
    eta: { 2: b, 100: s, 10000: i },
  };
}

// Gradient de vitesse dans un film appliqué : γ̇ = v ÷ e
export const gradientFilm = (v, e) => v / e;

// ---------- cahier des charges (étape de synthèse et défi) ----------
export const CIBLE_GUIDE = { brookMin: 6000, kuMin: 95, kuMax: 105, iciMin: 0.15, nom: 'peinture mate d’intérieur appliquée au rouleau' };
export function conforme(L, c) {
  return { brook: L.brook >= c.brookMin && (c.brookMax === undefined || L.brook <= c.brookMax),
    ku: L.ku !== null && Number.isFinite(L.ku) && L.ku >= c.kuMin && L.ku <= c.kuMax,
    ici: L.ici >= c.iciMin && (c.iciMax === undefined || L.ici <= c.iciMax) };
}
export const toutConforme = (L, c) => { const k = conforme(L, c); return k.brook && k.ku && k.ici; };

// ---------- défis ----------
const choix = (L, r) => L[Math.floor(r() * L.length) % L.length];
// 1. Identifier la famille d'un épaississant inconnu à partir de ses lectures à pH 6 et à pH 9
export function tirageIdentifier(r = Math.random) {
  const p = choix(PRODUITS, r), d = Math.round(p.dref * (0.8 + 0.4 * r()) * 20) / 20;
  const m = [{ id: p.id, d }];
  return { id: p.id, d, ph6: lectures(m, 6), ph9: lectures(m, 9) };
}
// 2. Atteindre un cahier des charges avec deux épaississants (HEUR + ASE, pH 9)
export const CIBLES = [
  { nom: 'peinture mate d’intérieur', brookMin: 6000, kuMin: 95, kuMax: 105, iciMin: 0.15 },
  { nom: 'peinture satinée, bon tendu', brookMin: 3000, brookMax: 6000, kuMin: 92, kuMax: 102, iciMin: 0.18 },
  { nom: 'peinture épaisse de façade', brookMin: 10000, kuMin: 100, kuMax: 115, iciMin: 0.15 },
  { nom: 'peinture fluide pour pistolet', brookMin: 2000, brookMax: 5000, kuMin: 80, kuMax: 92, iciMin: 0.10, iciMax: 0.16 },
];
export const DOSES_HEUR = Array.from({ length: 21 }, (_, i) => i / 10);   // 0 à 2,0 % par 0,1
export const DOSES_ASE = Array.from({ length: 21 }, (_, i) => Math.round(i * 5) / 100);          // 0 à 1,0 % par 0,05
export const lecturesCombi = (dh, da) => lectures([{ id: 'heur', d: dh }, { id: 'ase', d: da }], 9);
export function solutions(c) {
  const L = [];
  for (const h of DOSES_HEUR.map(x => Math.round(x * 10) / 10)) for (const a of DOSES_ASE) if (toutConforme(lecturesCombi(h, a), c)) L.push([h, a]);
  return L;
}
export const tirageCible = (r = Math.random) => ({ ...choix(CIBLES, r), dh: 0.5, da: 0.2 });
