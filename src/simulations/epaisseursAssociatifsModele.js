// src/simulations/epaisseursAssociatifsModele.js
// Modèle pur — simulation « Épaississants associatifs : ASE, HASE, HEUR » (BTS MDC, formulation).
// Aucune dépendance : utilisable côté React et dans les tests node (.test.mjs).
// Unités : viscosités en mPa·s, gradients de vitesse γ̇ en s⁻¹, temps en s, pH sans unité.
//
// Cadre physique (affiché dans « Hypothèses de travail » de la simulation) :
// - le milieu (eau + polymère hors réseau) est traité newtonien, de viscosité η_inf ;
// - la viscosité supplémentaire vient d'un réseau transitoire de liaisons physiques entre
//   modifications hydrophobes (gants) et particules de latex (liaisons « associatives »)
//   ou entre elles (liaisons « auto-associantes ») ; pour un HASE, ce réseau casse sous
//   cisaillement et se reforme lentement (propriété de CE produit, d'après sa fiche) ;
// - pour un HEUR (Coapur), les liaisons gant-latex se reforment aussitôt : viscosité
//   quasi constante (léger amollissement aux très hauts γ̇) ;
// - la cinétique du réseau est dλ/dt = (1-λ)/τ_récup - k·γ̇·λ : les liaisons cassent
//   vite sous cisaillement et se reforment lentement. La rhéofluidification ET la
//   thixotropie (hystérésis, régénération partielle au test 3ITT) émergent de cette
//   seule équation : rien n'est plaqué.
//
// Calibration (ordres de grandeur, sources : TDS Coatex Thixol 53 L) :
// - Brookfield d'une laque bois contenant du Thixol 53 L : ~9 000 mPa·s à 10 rpm,
//   ~1 500 mPa·s à 100 rpm -> on retient η(1 s⁻¹) ≈ 11 000 et η(100 s⁻¹) ≈ 1 500 mPa·s.
//   ATTENTION : la conversion tr/min -> s⁻¹ dépend du mobile et de la géométrie, ce n'est
//   pas une équivalence : on reprend l'ordre de grandeur et le rapport (≈ 6 à 7), pas un ajustement ;
// - le HASE est lui aussi alcali-gonflable (TDS Thixol : livré à pH 3, épaissit « à pH de préférence 8-9 ») :
//   sa contribution est multipliée par la fraction ionisée relative à pH 8,5 (même loi que l'ASE, pKa 4,6) ;
//   à pH 8,5 (valeur par défaut, état d'emploi) elle vaut exactement 1 ;
// - « relatively low speed viscosity recovering » (TDS Thixol) -> τ_récup = 60 s ;
// - Coapur 3025 : « pure Newtonian rheology » -> variation < 8 % sur tout le domaine.

export const PARAMS = {
  // HASE (type Thixol 53 L) : réseau auto-associé dominant à bas gradient.
  hase: {
    etaInf: 400,     // viscosité du milieu sans réseau (mPa·s) — ordre de grandeur d'une laque non épaissie
    delta: 11600,    // apport du réseau auto-associé quand λ = 1 (mPa·s)
    tauRec: 60,      // reformation des liaisons auto-associantes (s), lente -> thixotropie visible
    k: 0.00158,      // efficacité de la cassure par gradient : k·τ = 0,0948 s -> γ̇ de demi-réseau ≈ 10,5 s⁻¹
  },
  // Notre HEUR (type Coapur 3025) : liaisons gant-latex maintenues -> quasi newtonien.
  // C'est une propriété de CE produit (ses greffons adsorbent fort et s'associent peu
  // entre eux), pas de l'architecture HEUR : un autre HEUR peut être thixotrope.
  heur: {
    etaBase: 3200,   // viscosité quasi constante à dose normale (mPa·s)
    epsilon: 0.08,   // amollissement maximal aux très hauts gradients (liaisons auto-associantes rares)
    gammaDemi: 4000, // gradient de demi-effet de cet amollissement (s⁻¹)
    // Dose forte uniquement (« pour aller plus loin » du TP) : un réseau auto-associé
    // apparaît entre molécules d'épaississant et apporte de la thixotropie.
    deltaAuto: 2600, // apport du réseau auto-associé à λ = 1 (mPa·s)
    tauRecAuto: 30,  // reformation (s) : plus rapide que le HASE mais non nulle
    kAuto: 0.001,    // kAuto·tauAuto = 0,03 s -> demi-réseau vers 33 s⁻¹
  },
  // ASE : pas de modification hydrophobe -> aucun réseau associatif. La viscosité
  // vient du gonflement de la chaîne par neutralisation des acides méthacryliques.
  ase: {
    etaInf: 400,     // viscosité du milieu (mPa·s)
    deltaMax: 9000,  // apport maximal de la chaîne gonflée (mPa·s)
    pKa: 4.6,        // acide méthacrylique ; TDS Thixol : livré à pH 3, épaissit à pH 8-9
    gammaEtoile: 80, // enchevêtrements : léger cisaillement au-delà de 80 s⁻¹ (s⁻¹)
  },
};

// Bandes de gradient (mêmes valeurs que la simulation « Étude comparative de la
// rhéologie de deux peintures », pour homogénéiser le chapitre).
export const ZONES = [
  { min: 0.01, max: 0.1, nom: 'Sédimentation (en pot)' },
  { min: 0.1, max: 3, nom: 'Affaissement et nivellement (mur frais)' },
  { min: 10, max: 100, nom: 'Mélange (manufacture)' },
  { min: 500, max: 10000, nom: 'Application (pinceau, rouleau, projection)' },
];

export function zoneDeGradient(gamma) {
  const z = ZONES.find((zone) => gamma >= zone.min && gamma <= zone.max);
  return z ? z.nom : 'Entre deux zones';
}

// --- Réseau transitoire (paramètre de structure λ, 0 <= λ <= 1) ---

// Régime permanent : dλ/dt = 0 -> λ = 1/(1 + k·τ·γ̇).
export function lambdaStatio(gamma, { k, tauRec }) {
  return 1 / (1 + k * tauRec * gamma);
}

// Intégration EXACTE de dλ/dt = (1-λ)/τ - k·γ̇·λ sur un pas dt à γ̇ constant
// (équation linéaire : solution exponentielle, stable quel que soit dt).
export function pasLambda(lambda, gamma, dt, { k, tauRec }) {
  const a = 1 / tauRec;
  const b = a + k * gamma;
  const lss = a / b;
  return lss + (lambda - lss) * Math.exp(-b * dt);
}

// --- Viscosités instantanées (η en mPa·s) ---

// HASE : η = η_inf + Δ·λ. Le cisaillement n'agit que par la structure λ.
export function etaInstantaneHASE(lambda, p = PARAMS.hase) {
  return p.etaInf + p.delta * lambda;
}

// HEUR : liaisons gant-latex maintenues ; léger amollissement aux très hauts γ̇.
export function etaHEUR(gamma, p = PARAMS.heur) {
  return p.etaBase * (1 - p.epsilon * (gamma / (gamma + p.gammaDemi)));
}

// HEUR à dose forte : réseau auto-associé supplémentaire, piloté par λ.
export function etaInstantaneHEURForte(gamma, lambda, p = PARAMS.heur) {
  return etaHEUR(gamma, p) + p.deltaAuto * lambda;
}

// ASE : fraction ionisée (Henderson-Hasselbalch) puis léger cisaillement d'enchevêtrements.
export function fractionIonisee(pH, pKa = PARAMS.ase.pKa) {
  return 1 / (1 + Math.pow(10, pKa - pH));
}
export function etaASE(gamma, pH, p = PARAMS.ase) {
  const sigma = fractionIonisee(pH, p.pKa);
  return p.etaInf + p.deltaMax * sigma / (1 + gamma / p.gammaEtoile);
}

// --- Viscosités en régime permanent (pour les courbes η(γ̇)) ---

export function etaStatioHASE(gamma, p = PARAMS.hase) {
  return etaInstantaneHASE(lambdaStatio(gamma, p), p);
}

export function etaStatioHEURForte(gamma, p = PARAMS.heur) {
  return etaInstantaneHEURForte(gamma, lambdaStatio(gamma, { k: p.kAuto, tauRec: p.tauRecAuto }), p);
}

// Facteur de neutralisation d'un HASE (1 à pH 8,5 et au-delà ; tend vers 0 en milieu acide).
export function facteurPHHASE(pH) {
  return Math.min(1, fractionIonisee(pH) / fractionIonisee(8.5));
}

export function etaStatio(famille, gamma, { pH = 8.5, doseForte = false } = {}) {
  if (famille === 'hase') return PARAMS.hase.etaInf + (etaStatioHASE(gamma) - PARAMS.hase.etaInf) * facteurPHHASE(pH);
  if (famille === 'heur') return doseForte ? etaStatioHEURForte(gamma) : etaHEUR(gamma);
  if (famille === 'ase') return etaASE(gamma, pH);
  throw new Error('Famille inconnue : ' + famille);
}

// Viscosité instantanée, toutes familles (λ ignoré quand il n'y a pas de réseau).
export function etaInstantane(famille, gamma, lambda, { pH = 8.5, doseForte = false } = {}) {
  if (famille === 'hase') return PARAMS.hase.etaInf + (etaInstantaneHASE(lambda) - PARAMS.hase.etaInf) * facteurPHHASE(pH);
  if (famille === 'heur') return doseForte ? etaInstantaneHEURForte(gamma, lambda) : etaHEUR(gamma);
  if (famille === 'ase') return etaASE(gamma, pH);
  throw new Error('Famille inconnue : ' + famille);
}

// Paramètres cinétiques du réseau (si la famille en a un), sinon null.
export function cinetiqueReseau(famille, doseForte = false) {
  if (famille === 'hase') return { k: PARAMS.hase.k, tauRec: PARAMS.hase.tauRec };
  if (famille === 'heur' && doseForte) return { k: PARAMS.heur.kAuto, tauRec: PARAMS.heur.tauRecAuto };
  return null;
}

// --- Rampe de gradient aller-retour (hystérésis = thixotropie) ---

// Chaque point de la rampe dure `palier` secondes ; λ évolue pendant ce palier
// (il « traîne » derrière son régime permanent : c'est la thixotropie).
export function simulerRappe({
  famille = 'hase',
  gammaMin = 0.1,
  gammaMax = 300,
  nPoints = 20,
  palier = 0.8,   // s passées à chaque gradient (hypothèse affichée côté vue)
  dt = 0.05,      // s
  pH = 8.5,
  doseForte = false,
} = {}) {
  const cin = cinetiqueReseau(famille, doseForte);
  const gammas = [];
  for (let i = 0; i < nPoints; i++) {
    gammas.push(gammaMin * Math.pow(gammaMax / gammaMin, i / (nPoints - 1)));
  }
  let lambda = cin ? lambdaStatio(gammaMin, cin) : 1;
  const montee = [];
  const descente = [];
  for (const g of gammas) {
    if (cin) {
      const n = Math.max(1, Math.round(palier / dt));
      for (let j = 0; j < n; j++) lambda = pasLambda(lambda, g, palier / n, cin);
    }
    montee.push({ gamma: g, lambda, eta: etaInstantane(famille, g, lambda, { pH, doseForte }), sens: 1 });
  }
  for (const g of [...gammas].reverse()) {
    if (cin) {
      const n = Math.max(1, Math.round(palier / dt));
      for (let j = 0; j < n; j++) lambda = pasLambda(lambda, g, palier / n, cin);
    }
    descente.push({ gamma: g, lambda, eta: etaInstantane(famille, g, lambda, { pH, doseForte }), sens: -1 });
  }
  return { montee, descente };
}

// Amplitude de l'hystérésis : moyenne des (η_montée - η_descente) aux γ̇ communs > 0.
export function hysteresisMoyenne(rappe) {
  let somme = 0;
  let n = 0;
  for (const p of rappe.montee) {
    const q = rappe.descente.find((d) => procheGamma(d.gamma, p.gamma));
    if (q) { somme += p.eta - q.eta; n++; }
  }
  return n ? somme / n : 0;
}
function procheGamma(a, b) { return Math.abs(a - b) / Math.max(a, b) < 1e-9; }

// --- Test 3ITT (trois intervalles de gradient : repos, cisaillement, repos) ---

export function simuler3ITT({
  famille = 'hase',
  phases = [{ gamma: 1, duree: 20 }, { gamma: 256, duree: 20 }, { gamma: 1, duree: 80 }],
  dt = 0.25,
  pH = 8.5,
  doseForte = false,
} = {}) {
  const cin = cinetiqueReseau(famille, doseForte);
  const g0 = phases[0].gamma;
  let lambda = cin ? lambdaStatio(g0, cin) : 1;
  const etaRef = etaInstantane(famille, g0, lambda, { pH, doseForte });
  const points = [];
  let t = 0;
  let lambdaCourant = lambda;
  for (const phase of phases) {
    const n = Math.max(1, Math.round(phase.duree / dt));
    for (let j = 0; j < n; j++) {
      if (cin) lambdaCourant = pasLambda(lambdaCourant, phase.gamma, phase.duree / n, cin);
      t += phase.duree / n;
      points.push({
        t,
        gamma: phase.gamma,
        lambda: lambdaCourant,
        eta: etaInstantane(famille, phase.gamma, lambdaCourant, { pH, doseForte }),
      });
    }
  }
  const etaFinal = points[points.length - 1].eta;
  return {
    points,
    etaRef,
    etaFinal,
    // Méthode M1 (même définition que le TP peintures) : régénération à la fin du 3e palier.
    regeneration: (etaFinal / etaRef) * 100,
  };
}

// --- Scène moléculaire (zoom animé côté vue, géométrie précalculée) ---

// Générateur pseudo-aléatoire déterministe (tests reproductibles).
export function mulberry32(graine) {
  let a = graine >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Tirages aléatoires pour le défi et la banque ---

export const FAMILLES_DEFI = ['ase', 'hase', 'heur'];

const NOMS_FICTIFS = ['Thickal 210', 'Rheomur 45', 'Viscolan 8', 'Polyrheo 33', 'Addiguard 120', 'Novavisc 77'];

const PHRASES = {
  ase: [
    'Émulsion acrylique alcali-gonflable : la viscosité se développe après neutralisation, à pH 8-9.',
    'Épaississant acrylique sans modification hydrophobe, fourni à pH acide.',
  ],
  hase: [
    'Épaississant acrylique associatif fournissant un profil rhéologique fortement pseudoplastique.',
    'Empêche la sédimentation et l’affaissement sans nuire au nivellement ; effet thixotrope réel.',
    'Développe son efficacité par des interactions hydrophobes qui agissent aux très bas gradients.',
  ],
  heur: [
    'Modificateur de rhéologie polyuréthane non ionique fournissant une rhéologie purement newtonienne.',
    'Ajuste la viscosité aux hauts gradients : excellent pouvoir garnissant et résistance aux éclaboussures.',
    'Améliore le nivellement, réactif vis-à-vis de la plupart des latex.',
  ],
};

// --- Tirages aléatoires du défi et des exercices ---

// Arrondi à n chiffres significatifs : les données AFFICHÉES à l'élève sont celles du corrigé.
export function arrondiSig(x, n = 3) {
  if (!Number.isFinite(x) || x === 0) return x;
  const e = Math.floor(Math.log10(Math.abs(x)));
  const f = Math.pow(10, n - 1 - e);
  return Math.round(x * f) / f;
}

// Gradients (s⁻¹) du tableau de mesures d'une fiche : comme une TDS qui donne deux lectures.
export const GAMMAS_MESURES = [1, 100];

// Fiche type TDS pour une question de défi : famille tirée, phrases cohérentes, produit
// tiré dans des plages réalistes ; la TDS affiche deux viscosités mesurées (tableau) et
// la réponse (rapport η(1)/η(100)) se calcule à partir de ces valeurs arrondies.
export function tirerFicheTDS(rng = Math.random) {
  const famille = FAMILLES_DEFI[Math.floor(rng() * FAMILLES_DEFI.length)];
  const nom = NOMS_FICTIFS[Math.floor(rng() * NOMS_FICTIFS.length)];
  const phrases = PHRASES[famille].slice();
  // Deux phrases distinctes, ordre tiré.
  const extraits = [];
  while (extraits.length < 2) {
    const p = phrases[Math.floor(rng() * phrases.length)];
    if (!extraits.includes(p)) extraits.push(p);
  }
  // Paramètres du produit (plages réalistes, cf. PARAMS), arrondis comme sur une fiche :
  // - HASE : η_inf 300-600, Δ 8 000-15 000 mPa·s, γ̇ de demi-réseau 5-20 s⁻¹ ;
  // - HEUR : η quasi constante 2 500-4 000 mPa·s ;
  // - ASE : η_inf 300-600, Δ_max 6 000-12 000 mPa·s, pH d'usage 8,0-9,0 (au dixième).
  const fiche = { famille, nom, extraits, pH: Math.round((8 + rng()) * 10) / 10 };
  if (famille === 'hase') {
    fiche.params = {
      etaInf: Math.round(30 + rng() * 30) * 10,
      delta: Math.round(80 + rng() * 70) * 100,
      gammaEtoile: Math.round(5 * Math.pow(4, rng()) * 10) / 10,
    };
    fiche.params.tauRec = PARAMS.hase.tauRec;
    fiche.params.k = 1 / (fiche.params.gammaEtoile * fiche.params.tauRec);
  } else if (famille === 'heur') {
    fiche.params = { etaBase: Math.round(250 + rng() * 150) * 10 };
  } else {
    fiche.params = {
      etaInf: Math.round(30 + rng() * 30) * 10,
      deltaMax: Math.round(60 + rng() * 60) * 100,
      pKa: PARAMS.ase.pKa,
      gammaEtoile: PARAMS.ase.gammaEtoile,
    };
  }
  fiche.mesures = GAMMAS_MESURES.map((g) => ({ gamma: g, eta: arrondiSig(etaStatioFiche(fiche, g), 3) }));
  // Réponse : calculée à partir des valeurs AFFICHÉES (donnée arrondie avant le calcul).
  fiche.rapportReponse = fiche.mesures[0].eta / fiche.mesures[1].eta;
  // Permutation aléatoire des options (la bonne réponse n'est pas toujours en tête).
  fiche.permut = Math.floor(rng() * 12);
  return fiche;
}

// Viscosité de régime permanent du produit décrit par la fiche (mPa·s). Le dispatch se
// fait sur la forme des paramètres du PRODUIT (réseau tenace, réseau cassable,
// gonflement au pH), jamais sur l'architecture : c'est elle qui fixe le
// comportement, pas le sigle ASE/HASE/HEUR.
export function etaStatioFiche(fiche, gamma) {
  const p = fiche.params;
  if (p.etaBase !== undefined) return p.etaBase;                                  // liaisons tenues : η constant
  if (p.deltaMax !== undefined) return p.etaInf + p.deltaMax / (1 + Math.pow(10, p.pKa - fiche.pH)) / (1 + gamma / p.gammaEtoile);
  return p.etaInf + p.delta / (1 + gamma / p.gammaEtoile);                        // réseau auto-associé cassable
}

// Profil du PRODUIT, calculé sur SA propre courbe η(γ̇). L'architecture (ASE, HASE,
// HEUR) désigne la nature du squelette et du greffon, jamais le comportement :
// selon les fonctions chimiques portées par les chaînes, un HASE peut être quasi
// newtonien et un HEUR thixotrope. Ici, notre HASE (Thixol 53 L) est
// rhéofluidifiant et notre HEUR (Coapur 3025) quasi newtonien ; la fiche décrit
// un produit, pas une famille.
export function profilFiche(fiche) {
  const bas = etaStatioFiche(fiche, 0.01);
  const haut = etaStatioFiche(fiche, 1000);
  return haut < 0.85 * bas ? 'Rhéofluidifiant (pseudoplastique)' : 'Newtonien';
}

// Décale la liste d'options de r rangs : la bonne réponse (indice b) change de place.
function tourner(base, b, r) {
  const n = base.length;
  const k0 = ((r % n) + n) % n;
  return { options: base.map((_, k) => base[(k - k0 + n) % n]), bonne: (b + k0) % n };
}

// Quatre questions du défi, toutes calculées à partir de la fiche tirée.
export function questionsDefi(fiche) {
  const familles = ['Un ASE', 'Un HASE', 'Un HEUR'];
  const bonneFamille = familles.indexOf(fiche.famille === 'ase' ? 'Un ASE' : fiche.famille === 'hase' ? 'Un HASE' : 'Un HEUR');
  const profils = ['Newtonien', 'Rhéofluidifiant (pseudoplastique)', 'Rhéoépaississant (dilatant)'];
  const bonProfil = profils.indexOf(profilFiche(fiche));
  // Un ASE n'a pas de groupe hydrophobe ; HASE et HEUR s'associent au latex et entre eux. Une seule bonne réponse.
  const liaisons = {
    bonne: fiche.famille === 'ase'
      ? 'Aucune : pas de modification hydrophobe sur ce polymère'
      : 'Liaisons associatives avec les particules de latex et auto-associantes entre groupes hydrophobes',
    autres: [
      fiche.famille === 'ase'
        ? 'Liaisons associatives avec les particules de latex et auto-associantes entre groupes hydrophobes'
        : 'Aucune : pas de modification hydrophobe sur ce polymère',
      'Liaisons associatives avec les pigments (TiO₂, CaCO₃), sans passer par le latex',
      'Aucune interaction : le polymère est purement hydrosoluble et inerte',
    ],
  };
  const q1 = tourner(familles, bonneFamille, fiche.permut);
  const q2 = tourner(profils, bonProfil, fiche.permut + 1);
  const q4 = tourner([liaisons.bonne, ...liaisons.autres], 0, fiche.permut);
  return {
    fiche,
    q1: { q: `À quelle famille appartient « ${fiche.nom} » ?`, options: q1.options, bonne: q1.bonne },
    q2: { q: 'Quel profil de viscosité η(γ̇) attendre en régime permanent ?', options: q2.options, bonne: q2.bonne },
    q3: { q: 'Calculer le rapport η(1 s⁻¹) / η(100 s⁻¹) à partir du tableau de mesures.', vrai: fiche.rapportReponse },
    q4: { q: 'Quelles liaisons physiques ce polymère peut-il former dans une peinture (latex, pigments, charges) ?', options: q4.options, bonne: q4.bonne },
  };
}

// Fractions de liaisons en place (0 à 1), pour le dessin de la scène. Les groupes hydrophobes (gants) de HASE et de HEUR
// peuvent s'accrocher à une particule de latex (assoc) ou à un autre gant (auto) :
//  - HASE : les deux types de liaisons suivent λ (elles cassent sous cisaillement et se reforment lentement) ;
//  - HEUR : liaisons gant-latex quasi maintenues (comme η_HEUR : elles se reforment aussitôt) ;
//           liaisons gant-gant seulement à dose forte, pilotées par λ.
export function fractionsLiaisons(famille, { gamma = 0.1, lambda = 1, doseForte = false, pH = 8.5 } = {}) {
  const l = Math.min(1, Math.max(0, lambda));
  if (famille === 'hase') { const f = l * facteurPHHASE(pH); return { assoc: f, auto: f }; }
  if (famille === 'heur') {
    const p = PARAMS.heur;
    return { assoc: 1 - p.epsilon * (gamma / (gamma + p.gammaDemi)), auto: doseForte ? l : 0 };
  }
  return { assoc: 0, auto: 0 };
}

// ============================================================================
// Atelier du formulateur : une peinture épaissie par le Thixol 53 L (HASE) et le Coapur 3025 (HEUR).
// HYPOTHÈSES (à afficher à l'élève) :
//  1. Les contributions des deux épaississants s'ADDITIONNENT (les fiches disent qu'ils se combinent bien :
//     ce n'est pas une loi, c'est une simplification).
//  2. Chaque contribution est PROPORTIONNELLE à la dose (en réalité, l'effet croît plus vite que la dose).
//  3. Les courbes de référence sont celles du modèle, à la dose de référence : 0,4 % de Thixol sec
//     (ordre de grandeur de l'exemple de la fiche : 1,3 % de produit à 30 % d'extrait sec) et 1,5 % de Coapur sec
//     (fiche : 0,5 à 1,5 % en association, 1 à 3 % seul). Le niveau de viscosité du Coapur est un choix du modèle.
//  4. Le milieu (eau, liant, charges) apporte une viscosité newtonienne de base : PARAMS.hase.etaInf.
//  5. Les critères sont un cahier des charges PÉDAGOGIQUE en ordres de grandeur (pas des normes).
// ============================================================================

export const DOSES_REF = { thixol: 0.4, coapur: 1.5 }; // % d'épaississant sec sur la formule

export function etaPeinture(gamma, { thixol = 0, coapur = 0 } = {}) {
  const base = PARAMS.hase.etaInf;
  const aT = thixol / DOSES_REF.thixol;
  const aC = coapur / DOSES_REF.coapur;
  return base + aT * (etaStatio('hase', gamma, {}) - base) + aC * (etaStatio('heur', gamma, {}) - base);
}

export function regenerationPeinture({ thixol = 0, coapur = 0 } = {}) {
  const base = PARAMS.hase.etaInf;
  const aT = thixol / DOSES_REF.thixol;
  const aC = coapur / DOSES_REF.coapur;
  const h = simuler3ITT({ famille: 'hase' });
  const c = simuler3ITT({ famille: 'heur' });
  const comb = (eH, eC) => base + aT * (eH - base) + aC * (eC - base);
  const etaRef = comb(h.etaRef, c.etaRef);
  const etaFinal = comb(h.etaFinal, c.etaFinal);
  return { etaRef, etaFinal, regeneration: etaFinal / etaRef * 100 };
}

// Mesures réelles de deux peintures du commerce (viscosimètre LAMY RM100+, mobile MS-R3, 22–23 °C, rampe 1 → 300 → 1 s⁻¹, 2 s par palier).
// Viscosité en mPa·s : « aller » = gradient croissant, « retour » = gradient décroissant (l'écart des deux branches est l'hystérésis).
export const GAMMAS_PEINTURES = [1, 2, 4, 10, 20, 40, 80, 150, 220, 300];
export const PEINTURES_MESUREES = {
  A: {
    nom: 'Peinture A',
    aller: [18290, 12548, 8602, 5314, 3876, 2713, 1884, 1326, 1049, 874],
    retour: [15111, 10550, 7214, 4717, 3404, 2469, 1748, 1233, 994, 858],
  },
  B: {
    nom: 'Peinture B',
    aller: [28049, 17608, 10744, 5997, 3868, 2477, 1624, 1135, 935, 816],
    retour: [20308, 13031, 8715, 5069, 3483, 2327, 1588, 1120, 923, 812],
  },
};

// Cahier des charges d'une peinture mate haut de gamme (ordres de grandeur pédagogiques).
// Mur frais : encadre les deux peintures mesurées (18 et 28 Pa·s à 1 s⁻¹). Application : plus visqueuse à haut gradient que ces deux peintures (0,8 à 0,9 Pa·s à 300 s⁻¹).
export const CRITERES_PEINTURE = [
  { id: 'sedim', court: 'Tenue en pot', texte: 'Pas de sédimentation en pot : η(0,1 s⁻¹) d’au moins 8 000 mPa·s', gamma: 0.1, min: 8000, max: 60000, unite: 'mPa·s' },
  { id: 'affais', court: 'Mur frais', texte: 'Pas d’affaissement sur le mur frais : η(1 s⁻¹) entre 15 000 et 30 000 mPa·s', gamma: 1, min: 15000, max: 30000, unite: 'mPa·s' },
  { id: 'appli', court: 'Application', texte: 'Peu d’éclaboussures et film bien garni (haut de gamme) : η(300 s⁻¹) entre 1 500 et 3 000 mPa·s', gamma: 300, min: 1500, max: 3000, unite: 'mPa·s' },
  { id: 'thixo', court: 'Nivellement', texte: 'Retour progressif de la structure : régénération au test 3ITT entre 60 et 95 %', min: 60, max: 95, unite: '%' },
];

export function evaluerPeinture(doses) {
  return CRITERES_PEINTURE.map((c) => {
    const valeur = c.id === 'thixo' ? regenerationPeinture(doses).regeneration : etaPeinture(c.gamma, doses);
    return { ...c, valeur, ok: valeur >= c.min && valeur <= c.max };
  });
}

// ============================================================================
// Du pot au mur : test de la bille (tenue en pot) et essais d'application (coulure, tendu).
// On réutilise la même peinture que l'atelier du formulateur (doses de Thixol et de Coapur)
// et la même cinétique de réseau λ : rien n'est plaqué, tout vient de dλ/dt.
// HYPOTHÈSES (affichées à l'élève) :
//  1. Bille : loi de Stokes v = (ρ_s − ρ_f) D² g / (18 η), sphère lente sans inertie, loin des parois.
//     La bille cisaille le gel autour d'elle à un gradient d'ordre v / R (R rayon) : c'est ce
//     gradient qui fixe η (et qui casse peu à peu le réseau du HASE).
//  2. Mur : film de peinture d'épaisseur h sur un mur vertical. Coulure : vitesse de la surface
//     v = ρ g h² / (2 η) (écoulement d'un film newtonien sur un plan vertical, η instantanée).
//     Tendu : les traces du rouleau (ondulations de pas p) s'effacent sous l'effet de la tension
//     superficielle σ, à la vitesse 1/τ = 16 π⁴ σ h³ / (3 η p⁴) (modèle d'Orchard).
//     Les deux dépendent de la même « fluidité cumulée » I = ∫ dt / η : coulure ∝ h² I,
//     traces restantes = exp(−K I). C'est un compromis.
//  3. Le film est suivi pendant 2 minutes, après quoi on le considère figé (en réalité l'eau
//     s'évapore et la viscosité monte progressivement : simplification).
//  4. Ordres de grandeur : ρ d'une peinture mate en phase aqueuse 1,3 à 1,5 kg/L ; σ 30 à 40 mN/m ;
//     rouleau 10³ à 10⁴ s⁻¹ ; film humide d'environ 100 µm ; bandes d'un applicateur de coulure
//     de 75 à 250 µm. Le pas des traces (2,8 mm) est un choix du modèle (ordre du millimètre).
// ============================================================================

export const POT_MUR = {
  g: 9.8,
  bille: { d: 2.0e-3, rho: 7800 },   // bille d'acier de 2,0 mm (kg/m³)
  rhoGel: 1000,                      // gel d'épaississant dans l'eau (kg/m³)
  hauteurTube: 0.10,                 // hauteur de chute (m)
  rhoPeinture: 1300,                 // kg/m³
  sigma: 0.035,                      // N/m
  hFilm: 100e-6,                     // film humide au rouleau (m)
  pasTraces: 2.8e-3,                 // pas des traces de rouleau (m)
  gammaAppli: 5000, dureeAppli: 2,   // passage du rouleau (s⁻¹, s)
  dureeSuivi: 120,                   // s
  bandes: [75, 100, 125, 150, 175, 200, 250], // épaisseurs humides des bandes de l'applicateur (µm)
  ecartBandes: 1.5e-3,               // une bande « coule » si elle glisse de plus de l'écart (m)
  tenueVisee: 125,                   // µm : la bande de 125 µm doit tenir
  tracesMax: 0.10,                   // traces restantes visées : au plus 10 % de l'amplitude de départ
};

// Préréglages de la partie « Du pot au mur » (doses en % sec sur la formule).
// Gels A et B : réglés pour avoir la même viscosité à 100 s⁻¹ (≈ 1,5 Pa·s).
export const PRODUITS_POT_MUR = {
  gelA: { nom: 'Gel A : Thixol 53 L à 0,40 %', court: 'Gel A (Thixol)', doses: { thixol: 0.4, coapur: 0 } },
  gelB: { nom: 'Gel B : Coapur 3025 à 0,60 %', court: 'Gel B (Coapur)', doses: { thixol: 0, coapur: 0.6 } },
  heur: { nom: 'Peinture au Coapur 3025 seul (1,5 %)', court: 'Coapur seul', doses: { thixol: 0, coapur: 1.5 } },
  hase: { nom: 'Peinture au Thixol 53 L seul (0,40 %)', court: 'Thixol seul', doses: { thixol: 0.4, coapur: 0 } },
  formulee: { nom: 'Peinture formulée : Thixol 0,80 % + Coapur 1,0 %', court: 'Thixol + Coapur', doses: { thixol: 0.8, coapur: 1.0 } },
};

// Viscosité instantanée (mPa·s) de la peinture dosée, pour un état de réseau λ du Thixol.
// instantane = true : le réseau est supposé se reformer AUSSITÔT (λ = régime permanent) :
// même rhéogramme η(γ̇), mais aucune thixotropie (comparaison « et si… »).
export function etaDoses(gamma, lambda, { thixol = 0, coapur = 0 } = {}, instantane = false) {
  const base = PARAMS.hase.etaInf;
  const aT = thixol / DOSES_REF.thixol;
  const aC = coapur / DOSES_REF.coapur;
  const l = instantane ? lambdaStatio(gamma, PARAMS.hase) : lambda;
  return base + aT * (etaInstantaneHASE(l) - base) + aC * (etaHEUR(gamma) - base);
}

// λ après une agitation (gradient, durée) en partant du repos (λ = 1).
export function lambdaApresAgitation(gamma = 200, duree = 30) {
  return pasLambda(1, gamma, duree, PARAMS.hase);
}

// Vitesse de Stokes (m/s) d'une sphère de diamètre d dans un fluide de viscosité eta (Pa·s).
export function vitesseStokes(eta, { d = POT_MUR.bille.d, rhoS = POT_MUR.bille.rho, rhoF = POT_MUR.rhoGel, g = POT_MUR.g } = {}) {
  return (rhoS - rhoF) * d * d * g / (18 * eta);
}

// Vitesse auto-cohérente : η dépend du gradient v/R que la bille impose elle-même.
function vitesseBille(lambda, doses, instantane, opts) {
  const R = (opts.d || POT_MUR.bille.d) / 2;
  let v = vitesseStokes(etaDoses(1, lambda, doses, instantane) / 1000, opts);
  for (let i = 0; i < 40; i++) {
    const eta = etaDoses(v / R, lambda, doses, instantane) / 1000;
    const vn = vitesseStokes(eta, opts);
    if (Math.abs(vn - v) < 1e-9) { v = vn; break; }
    v = 0.5 * (v + vn);
  }
  return v;
}

// Chute de la bille : images toutes les `pas` secondes jusqu'au fond (ou tMax).
export function simulerBille({ doses, lambda0 = 1, instantane = false, tMax = 600, dt = 0.02, pas = 0.1, ...opts } = {}) {
  const H = opts.hauteur || POT_MUR.hauteurTube;
  const R = (opts.d || POT_MUR.bille.d) / 2;
  let lambda = lambda0, z = 0, t = 0;
  const frames = [];
  let prochaine = 0;
  let tChute = null;
  while (t <= tMax + 1e-9) {
    const v = vitesseBille(lambda, doses, instantane, opts);
    const gamma = v / R;
    if (t >= prochaine - 1e-9) {
      frames.push({ t, z: Math.min(z, H), v, gamma, lambda, eta: etaDoses(gamma, lambda, doses, instantane) });
      prochaine += pas;
    }
    if (z >= H) { tChute = t; break; }
    // Pas suivant : avance (avec interpolation de l'arrivée) puis réseau.
    if (z + v * dt >= H) { const dtf = (H - z) / v; t += dtf; z = H; lambda = pasLambda(lambda, gamma, dtf, PARAMS.hase); continue; }
    z += v * dt;
    lambda = pasLambda(lambda, gamma, dt, PARAMS.hase);
    t += dt;
  }
  if (tChute !== null && frames[frames.length - 1].t < tChute) {
    const v = vitesseBille(lambda, doses, instantane, opts);
    frames.push({ t: tChute, z: H, v, gamma: v / R, lambda, eta: etaDoses(v / R, lambda, doses, instantane) });
  }
  return { frames, tChute, tFin: frames[frames.length - 1].t };
}

// Constante du tendu (Pa) : traces restantes = exp(−K · I), I en s/(Pa·s).
export function constanteTendu({ sigma = POT_MUR.sigma, h = POT_MUR.hFilm, p = POT_MUR.pasTraces } = {}) {
  return 16 * Math.pow(Math.PI, 4) * sigma * h * h * h / (3 * Math.pow(p, 4));
}

// Glissement (m) d'une bande d'épaisseur h (m) pour une fluidité cumulée I (s/(Pa·s)).
export function glissementBande(h, I, { rho = POT_MUR.rhoPeinture, g = POT_MUR.g } = {}) {
  return rho * g * h * h * I / 2;
}

// Essai d'application : passage du rouleau puis repos sur le mur pendant dureeSuivi.
export function simulerMur({ doses, instantane = false, dt = 0.05, pas = 0.5 } = {}) {
  const P = POT_MUR;
  let lambda = pasLambda(1, P.gammaAppli, P.dureeAppli, PARAMS.hase);
  const etaAppli = etaDoses(P.gammaAppli, lambda, doses, instantane);
  const K = constanteTendu();
  let I = 0, t = 0;
  const frames = [];
  let prochaine = 0;
  const gammaMur = (lam) => {
    // gradient à la paroi du film de 100 µm : τ = ρ g h, γ̇ = τ / η (point fixe)
    let g = 0.1;
    for (let i = 0; i < 30; i++) g = 0.5 * (g + P.rhoPeinture * P.g * P.hFilm / (etaDoses(g, lam, doses, instantane) / 1000));
    return g;
  };
  const image = (gamma) => ({
    t, I, lambda, gamma, eta: etaDoses(gamma, lambda, doses, instantane),
    traces: Math.exp(-K * I),
    glissements: P.bandes.map((h) => glissementBande(h * 1e-6, I)),
  });
  while (t <= P.dureeSuivi + 1e-9) {
    const gamma = gammaMur(lambda);
    if (t >= prochaine - 1e-9) { frames.push(image(gamma)); prochaine += pas; }
    const eta1 = etaDoses(gamma, lambda, doses, instantane) / 1000;
    const lam2 = pasLambda(lambda, gamma, dt, PARAMS.hase);
    const eta2 = etaDoses(gamma, lam2, doses, instantane) / 1000;
    I += dt * 0.5 * (1 / eta1 + 1 / eta2);
    lambda = lam2;
    t += dt;
  }
  const fin = frames[frames.length - 1];
  const tient = P.bandes.filter((h, i) => fin.glissements[i] <= P.ecartBandes);
  const tenue = tient.length ? Math.max(...tient) : 0;
  return {
    frames, etaAppli, I: fin.I, traces: fin.traces, tenue,
    okCoulure: tenue >= P.tenueVisee,
    okTendu: fin.traces <= P.tracesMax,
  };
}
