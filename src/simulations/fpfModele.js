// ====================================================
//  Modèle de la simulation 453 « Fabriquer un produit formulé : composition, ordre d’introduction, appareils » (BTS MC, Formulation).
//  Référentiel, « Quelles sont les techniques de fabrication utilisées en formulation ? » : fiches techniques et de sécurité ; proportions massiques ;
//  matériel (mélangeur, broyeur, émulsionneur, malaxeur, disperseur, centrifugeuse) ; ordre d’introduction ; conditions opératoires ;
//  contrôles en cours de fabrication ; fiche de fabrication.
//  Peinture à l’eau d’intérieur (formule FICTIVE, proportions d’ordre de grandeur réaliste) fabriquée au disperseur à turbine dentée.
//  MODÈLE ILLUSTRATIF (règles de bonne pratique, valeurs choisies) :
//   • dispersant avant les poudres (sinon grumeaux : finesse bloquée vers 60 µm) ;
//   • antimousse avant l’agitation rapide (sinon mousse) ;
//   • dispersion efficace pour une vitesse périphérique v = π × D × N entre 15 et 25 m/s : finesse → 15 µm (temps caractéristique 5 min) ;
//     plus lente sous 15 m/s ; au-delà de 25 m/s : échauffement et projections ;
//   • liant (latex) après la dispersion, à faible vitesse : une agitation rapide après son ajout le fait coaguler (grains) ;
//   • épaississant et ammoniaque en fin, puis contrôles : finesse ≤ 25 µm, pH 8,5 à 9,5, viscosité 2 500 à 4 500 mPa·s (spécifications fictives).
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const FORMULE = [
  ['eau', 'eau', 29.4, 'milieu de dispersion'], ['dispersant', 'dispersant (polyacrylate de sodium)', 0.5, 'stabilise les particules'],
  ['antimousse', 'antimousse', 0.3, 'limite la mousse'], ['poudres', 'TiO₂ et carbonate de calcium', 38, 'pigment blanc et charge'],
  ['liant', 'liant : latex acrylique (50 % d’extrait sec)', 30, 'forme le film'], ['coalescent', 'agent de coalescence', 1, 'aide le latex à former le film'],
  ['biocide', 'biocide (conservateur en pot)', 0.2, 'protège des microbes'], ['ammoniaque', 'ammoniaque (ajuste le pH)', 0.2, 'pH 8,5 à 9,5'],
  ['epaississant', 'épaississant cellulosique (HEC)', 0.4, 'ajuste la viscosité'],
];
export const NOMS = Object.fromEntries(FORMULE.map(([k, n]) => [k, n]));
export const COURTS = { eau: 'eau', dispersant: 'dispersant', antimousse: 'antimousse', poudres: 'TiO₂ + charge', liant: 'latex', coalescent: 'coalescent', biocide: 'biocide', ammoniaque: 'ammoniaque', epaississant: 'épaississant' };
export const ORDRE_BON = ['eau', 'dispersant', 'antimousse', 'poudres', 'DISP', 'liant', 'coalescent', 'biocide', 'ammoniaque', 'epaississant'];
export const SPEC = { finesse: 25, pHmin: 8.5, pHmax: 9.5, viscoMin: 2500, viscoMax: 4500 };
export const D_TURBINE = 0.06;                                    // m (turbine de 6 cm)
export const vitessePeripherique = (Dm, Ntrmin) => Math.PI * Dm * Ntrmin / 60;   // m/s
export const masseConstituant = (pourcent, mLot) => pourcent / 100 * mLot;

// Rejoue une fabrication : etapes = liste d’actions { a: 'add', k } ou { a: 'disp', N (tr/min), min }
export function fabriquer(etapes, D = D_TURBINE) {
  const S = { dans: [], finesse: null, mousse: false, grumeaux: false, grains: false, echauffe: false, pH: 7, visco: 0, journal: [] };
  for (const e of etapes) {
    if (e.a === 'add') {
      if (S.dans.includes(e.k)) { S.journal.push(`${COURTS[e.k]} déjà ajouté`); continue; }
      S.dans.push(e.k);
      if (e.k === 'poudres') { S.finesse = 100; if (!S.dans.includes('dispersant')) S.grumeaux = true; }
      if (e.k === 'dispersant') S.pH = Math.max(S.pH, 7.5);
      if (e.k === 'liant') S.pH = Math.max(S.pH, 8.0);
      if (e.k === 'ammoniaque') S.pH = 9.0;
      if (e.k === 'epaississant') S.visco += 2600;
      continue;
    }
    const v = vitessePeripherique(D, e.N), min = e.min;
    if (v > 10 && S.dans.length && !S.dans.includes('antimousse')) S.mousse = true;
    if (v > 10 && S.dans.includes('liant')) S.grains = true;
    if (v > 25) S.echauffe = true;
    if (S.finesse != null) {
      const plancher = S.grumeaux ? 60 : 15, tau = v >= 15 ? 5 : v >= 8 ? 25 : 200;
      if (!S.dans.includes('liant') || v <= 10) S.finesse = plancher + (Math.max(S.finesse, plancher) - plancher) * Math.exp(-min / tau);
    }
  }
  // viscosité Brookfield (mPa·s) : base selon le contenu, + épaississant (illustratif)
  const base = (S.dans.includes('poudres') ? 600 : 5) + (S.dans.includes('liant') ? 300 : 0);
  S.viscosite = base + S.visco;
  if (S.grains) S.finesse = Math.max(S.finesse ?? 0, 80);
  if (!S.dans.includes('ammoniaque') && S.dans.includes('liant')) S.pH = 8.0;
  return S;
}
export function bilan(S) {
  const manque = FORMULE.map(([k]) => k).filter(k => !S.dans.includes(k));
  const defauts = [];
  if (manque.length) defauts.push(`constituants manquants : ${manque.map(k => COURTS[k]).join(', ')}`);
  if (S.grumeaux) defauts.push('grumeaux : poudres ajoutées avant le dispersant');
  if (S.mousse) defauts.push('mousse : agitation rapide sans antimousse');
  if (S.grains) defauts.push('grains : latex coagulé par une agitation rapide');
  if (S.echauffe) defauts.push('vitesse périphérique trop élevée : échauffement, projections');
  if (S.finesse == null || S.finesse > SPEC.finesse) defauts.push(`finesse insuffisante (${S.finesse == null ? '—' : nbf(S.finesse, 0) + ' µm'} ; spécification ≤ 25 µm)`);
  if (S.pH < SPEC.pHmin || S.pH > SPEC.pHmax) defauts.push(`pH ${nbf(S.pH, 1)} hors spécification (8,5 à 9,5)`);
  if (S.viscosite < SPEC.viscoMin || S.viscosite > SPEC.viscoMax) defauts.push(`viscosité ${nbf(S.viscosite, 0)} mPa·s hors spécification (2 500 à 4 500)`);
  return { ok: defauts.length === 0, defauts };
}
export const BONNE_FAB = [
  { a: 'add', k: 'eau' }, { a: 'add', k: 'dispersant' }, { a: 'add', k: 'antimousse' }, { a: 'disp', N: 1000, min: 1 }, { a: 'add', k: 'poudres' },
  { a: 'disp', N: 6000, min: 20 }, { a: 'add', k: 'liant' }, { a: 'add', k: 'coalescent' }, { a: 'add', k: 'biocide' }, { a: 'disp', N: 1000, min: 5 },
  { a: 'add', k: 'ammoniaque' }, { a: 'add', k: 'epaississant' }, { a: 'disp', N: 1000, min: 10 },
];

// ---------- parcours ----------
export const PARC = { mLot: 2000, pTiO2: 18, D: 0.06, N: 6000 };
export const parcMasse = () => masseConstituant(PARC.pTiO2, PARC.mLot);          // 360 g
export const parcV = () => vitessePeripherique(PARC.D, PARC.N);                   // ≈ 18,8 m/s

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
export function tirageVitesse(r) {
  const Dcm = pick(r, [4, 5, 6, 8]), N = pick(r, [3000, 4500, 6000, 7500]);
  return { Dcm, N, vrai: vitessePeripherique(Dcm / 100, N) };
}
// défi « ordre » : un produit, quatre ordres proposés, un seul bon
export const ORDRES = {
  peinture: { titre: 'peinture à l’eau', bon: 'eau + dispersant + antimousse → poudres → dispersion rapide → latex à vitesse lente → coalescent, biocide → ammoniaque → épaississant',
    faux: ['eau + latex + antimousse → poudres peu à peu → dispersion rapide → dispersant à vitesse lente → coalescent, biocide → ammoniaque → épaississant',
      'eau → poudres en une fois → dispersion rapide → dispersant + antimousse → latex à vitesse lente → coalescent, biocide → épaississant',
      'eau + dispersant → poudres → latex → dispersion rapide de l’ensemble → antimousse → coalescent, biocide → ammoniaque → épaississant'] },
  creme: { titre: 'crème H/E', bon: 'chauffer les deux phases à 75 °C → phase grasse dans la phase aqueuse sous émulsionneur → refroidir sous agitation lente → parfum et actif sous 40 °C',
    faux: ['mélanger à froid la phase aqueuse et la phase grasse au mélangeur → chauffer le tout à 75 °C → ajouter le parfum et l’actif à 75 °C → refroidir sans agitation',
      'chauffer à 75 °C la seule phase grasse → verser dessus la phase aqueuse froide au mélangeur lent → ajouter le parfum à 75 °C → refroidir sous émulsionneur',
      'mettre le parfum et l’actif dans la phase aqueuse → chauffer les deux phases à 90 °C → émulsionner au malaxeur → laisser refroidir sans aucune agitation'] },
  gel: { titre: 'gel hydroalcoolique', bon: 'eau → disperser le carbomère sous agitation → ajouter l’éthanol → neutraliser avec la triéthanolamine (le gel prend) → glycérol, parfum',
    faux: ['eau + triéthanolamine → carbomère versé en une fois sans agitation → éthanol chauffé à 80 °C → glycérol, parfum en fin de fabrication',
      'éthanol → carbomère → eau bouillante pour gonfler le carbomère → triéthanolamine à la toute fin → glycérol et parfum ajoutés au début',
      'eau → triéthanolamine → glycérol → carbomère au broyeur à billes → éthanol à grande vitesse → parfum ajouté avant la neutralisation'] },
};
export const tirageOrdre = r => { const k = pick(r, Object.keys(ORDRES)), o = ORDRES[k], opts = [o.bon, ...o.faux].sort(() => r() - 0.5); return { k, opts, bonne: o.bon }; };
