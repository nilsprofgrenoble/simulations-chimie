// ═══════════════════════════════════════════════════════════════════════════
//  COUVERTURE DES PROGRAMMES : source unique de la barre « programme couvert » et de la liste « pas encore couvert »
//  affichées sur l'accueil pour chaque niveau.
//
//  Règle de calcul (estimation, annoncée sur le site) : chaque PARTIE du programme officiel compte pour 1 si elle est couverte,
//  pour ½ si elle l'est en partie, pour 0 si aucune simulation ne la traite. Pourcentage = total / nombre de parties.
//  « Couverte » = au moins une simulation du niveau traite l'essentiel des capacités exigibles de la partie.
//  Les parties sont celles des programmes officiels (dossier programmes/ du projet), regroupées par thème.
//
//  Maintenance : à chaque nouvelle simulation, passer la partie concernée de 'avenir' à 'partiel' ou 'ok' (et renseigner
//  `chap` : identifiant du chapitre du menu qui la traite), puis mettre à jour DATE_COUVERTURE. Rien d'autre à toucher.
//  Le test src/couverture.test.mjs vérifie que les identifiants de chapitres existent et que le calcul est cohérent.
//
//  Champs d'une partie : t = intitulé, th = thème du programme, e = état ('ok' | 'partiel' | 'avenir'),
//  chap = chapitre du menu qui la traite (si ok ou partiel), reste = ce qui manque (si partiel).
//  BTS Métiers de la chimie (depuis le 17 déc. 2026) : une barre par module de physique-chimie du référentiel (S5 Analyse, S6 Synthèse,
//  S7 Formulation) ; une partie = une question du référentiel (« Comment… ? »), regroupée quand deux questions vont ensemble.
//  QHSSE (S4) n'est pas compté : il est transversal et traité dans les autres simulations.
// ═══════════════════════════════════════════════════════════════════════════
export const DATE_COUVERTURE = '24 décembre 2026';

export const ETATS = { ok: 1, partiel: 0.5, avenir: 0 };

const MESURE = 'Mesure et incertitudes';
const CTM = 'Constitution et transformations de la matière';
const MVT = 'Mouvement et interactions';
const NRJ = 'L’énergie : conversions et transferts';
const OND = 'Ondes et signaux';

export const COUVERTURE = [
  // ───────────────────────────── Seconde ─────────────────────────────
  { id: '2GT', niveau: '2GT', label: 'Seconde', parties: [
    { th: MESURE, t: 'Variabilité de la mesure, écart-type et incertitude-type', e: 'ok', chap: '2gt-mesure' },
    { th: CTM, t: 'Corps purs, mélanges et identification d’espèces chimiques', e: 'ok', chap: '2gt-solutions' },
    { th: CTM, t: 'Solutions : concentration en masse, dilution, dosage par étalonnage', e: 'ok', chap: '2gt-solutions' },
    { th: CTM, t: 'Atomes, ions, molécules, familles chimiques et schémas de Lewis', e: 'ok', chap: '2gt-microscopique' },
    { th: CTM, t: 'Quantité de matière et mole', e: 'ok', chap: '2gt-microscopique' },
    { th: CTM, t: 'Transformation physique : changement d’état et énergie', e: 'ok', chap: '2gt-transformation-physique' },
    { th: CTM, t: 'Transformation chimique : équation de réaction, réactif limitant', e: 'ok', chap: '2gt-transformation-chimique' },
    { th: CTM, t: 'Synthèse d’une espèce chimique : reflux et chromatographie', e: 'ok', chap: '2gt-transformation-chimique' },
    { th: CTM, t: 'Transformation nucléaire : isotopes, Soleil et centrales', e: 'ok', chap: '2gt-transformation-nucleaire' },
    { th: MVT, t: 'Décrire un mouvement : référentiel, trajectoire, vecteur vitesse', e: 'ok', chap: '2gt-mouvement' },
    { th: MVT, t: 'Modéliser une action par une force', e: 'ok', chap: '2gt-forces' },
    { th: MVT, t: 'Principe d’inertie et chute libre', e: 'ok', chap: '2gt-forces' },
    { th: OND, t: 'Émission et perception d’un son', e: 'ok', chap: '2gt-son' },
    { th: OND, t: 'Vision et image : réfraction, lentille convergente, spectres', e: 'ok', chap: '2gt-lumiere' },
    { th: OND, t: 'Signaux électriques : lois des nœuds et des mailles, loi d’Ohm, capteurs', e: 'ok', chap: '2gt-circuits' },
  ] },

  // ───────────────────────── Première spé PC ─────────────────────────
  { id: '1G', niveau: '1G', label: 'Première spé PC', parties: [
    { th: MESURE, t: 'Variabilité de la mesure, incertitudes-types de type A et B', e: 'ok', chap: '1g-mesure' },
    { th: CTM, t: 'Composition du système initial : masse molaire, quantité de matière, concentration', e: 'ok', chap: '1g-evolution' },
    { th: CTM, t: 'Absorbance et loi de Beer-Lambert', e: 'ok', chap: '1g-evolution' },
    { th: CTM, t: 'Oxydo-réduction : couples, demi-équations, équation de réaction', e: 'ok', chap: '1g-evolution' },
    { th: CTM, t: 'Évolution d’un système : avancement et tableau d’avancement', e: 'ok', chap: '1g-evolution' },
    { th: CTM, t: 'Titrage avec repérage de l’équivalence', e: 'ok', chap: '1g-evolution' },
    { th: CTM, t: 'Structure des entités : schéma de Lewis, géométrie, électronégativité, polarité', e: 'ok', chap: 'structure-entites' },
    { th: CTM, t: 'Cohésion, dissolution, solubilité et miscibilité', e: 'ok', chap: '1g-cohesion' },
    { th: CTM, t: 'Chimie organique : groupes caractéristiques, nomenclature, spectroscopie infrarouge', e: 'ok', chap: '1g-organique' },
    { th: CTM, t: 'Synthèse organique : protocole, rendement, contrôle', e: 'ok', chap: '1g-synthese' },
    { th: CTM, t: 'Combustions : énergie molaire de réaction et énergie de liaison', e: 'ok', chap: '1g-combustions' },
    { th: MVT, t: 'Interactions fondamentales et notion de champ', e: 'ok', chap: '1g-champ' },
    { th: MVT, t: 'Fluide au repos : pression, loi de Mariotte, statique des fluides', e: 'ok', chap: '1g-fluide' },
    { th: MVT, t: 'Mouvement d’un système : variation de vitesse et forces', e: 'ok', chap: '1g-mouvement' },
    { th: NRJ, t: 'Aspects énergétiques des phénomènes électriques', e: 'ok', chap: '1g-electricite' },
    { th: NRJ, t: 'Aspects énergétiques des phénomènes mécaniques', e: 'ok', chap: '1g-energie-meca' },
    { th: OND, t: 'Ondes mécaniques : célérité, retard, période, longueur d’onde', e: 'ok', chap: 'ondes-meca' },
    { th: OND, t: 'Image donnée par une lentille mince', e: 'ok', chap: '1g-lentille' },
    { th: OND, t: 'Couleurs : synthèse additive et soustractive', e: 'ok', chap: '1g-couleurs' },
    { th: OND, t: 'Modèles ondulatoire et particulaire de la lumière : photon, niveaux d’énergie', e: 'ok', chap: '1g-lumiere' },
  ] },

  // ──────────────────────── Terminale spé PC ────────────────────────
  { id: 'TG', niveau: 'TG', label: 'Terminale spé PC', parties: [
    { th: MESURE, t: 'Incertitudes-types composées et critère de comparaison à une valeur de référence', e: 'ok', chap: 'tg-mesure' },
    { th: CTM, t: 'Transferts d’ion hydrogène : couples acide-base, équation de réaction', e: 'ok', chap: 'tg-composition' },
    { th: CTM, t: 'pH et concentration en ions oxonium', e: 'ok', chap: 'tg-composition' },
    { th: CTM, t: 'Conductimétrie : loi de Kohlrausch et dosage par étalonnage', e: 'ok', chap: 'tg-composition' },
    { th: CTM, t: 'Spectroscopies infrarouge et UV-visible', e: 'ok', chap: 'tg-composition' },
    { th: CTM, t: 'Titrages avec suivi pH-métrique et conductimétrique', e: 'ok', chap: 'tg-composition' },
    { th: CTM, t: 'Cinétique : vitesse volumique, temps de demi-réaction, loi d’ordre 1', e: 'ok', chap: 'tg-evolution-temporelle' },
    { th: CTM, t: 'Mécanismes réactionnels : acte élémentaire, intermédiaire, flèches courbes', e: 'ok', chap: 'tg-evolution-temporelle' },
    { th: CTM, t: 'Radioactivité : diagramme (N, Z) et équations de désintégration', e: 'ok', chap: 'tg-evolution-temporelle' },
    { th: CTM, t: 'Radioactivité : loi de décroissance, demi-vie, activité, datation', e: 'ok', chap: 'tg-evolution-temporelle' },
    { th: CTM, t: 'Équilibre chimique : quotient de réaction, constante d’équilibre, sens d’évolution', e: 'ok', chap: 'tg-etat-final' },
    { th: CTM, t: 'Pile : demi-piles, pont salin, tension à vide, capacité', e: 'ok', chap: 'tg-etat-final' },
    { th: CTM, t: 'Force des acides et des bases : Ka, diagrammes de prédominance, solution tampon', e: 'ok', chap: 'tg-etat-final' },
    { th: CTM, t: 'Électrolyse : forcer le sens d’évolution d’un système', e: 'ok', chap: 'tg-etat-final' },
    { th: CTM, t: 'Synthèse organique : formules topologiques, isomérie de constitution, polymères', e: 'ok', chap: 'tg-synthese' },
    { th: CTM, t: 'Synthèse organique : optimisation d’une étape (vitesse, rendement)', e: 'ok', chap: 'tg-synthese' },
    { th: CTM, t: 'Synthèse organique : stratégie multi-étapes et synthèses écoresponsables', e: 'ok', chap: 'tg-synthese' },
    { th: MVT, t: 'Décrire un mouvement : vecteurs position, vitesse, accélération, repère de Frenet', e: 'ok', chap: 'tg-decrire-mouvement' },
    { th: MVT, t: 'Deuxième loi de Newton', e: 'ok', chap: 'tg-newton' },
    { th: MVT, t: 'Mouvement dans un champ uniforme (pesanteur, condensateur plan)', e: 'ok', chap: 'tg-newton' },
    { th: MVT, t: 'Mouvement dans un champ de gravitation : satellites, lois de Kepler', e: 'ok', chap: 'tg-newton' },
    { th: MVT, t: 'Écoulement d’un fluide : poussée d’Archimède, relation de Bernoulli', e: 'ok', chap: 'tg-fluides' },
    { th: NRJ, t: 'Gaz parfait', e: 'ok', chap: 'tg-gaz-parfait' },
    { th: NRJ, t: 'Premier principe de la thermodynamique, transferts thermiques', e: 'ok', chap: 'tg-bilans-energie' },
    { th: NRJ, t: 'Bilan thermique du système Terre-atmosphère, effet de serre', e: 'ok', chap: 'tg-bilans-energie' },
    { th: NRJ, t: 'Loi de Newton : évolution de la température d’un système au contact d’un thermostat', e: 'ok', chap: 'tg-bilans-energie' },
    { th: OND, t: 'Intensité sonore, niveau d’intensité et atténuation', e: 'ok', chap: 'tg-ondes' },
    { th: OND, t: 'Diffraction d’une onde', e: 'ok', chap: 'tg-ondes' },
    { th: OND, t: 'Interférences de deux ondes', e: 'ok', chap: 'tg-ondes' },
    { th: OND, t: 'Effet Doppler', e: 'ok', chap: 'tg-ondes' },
    { th: OND, t: 'Lunette astronomique afocale', e: 'ok', chap: 'tg-images-photons' },
    { th: OND, t: 'Photons : effet photoélectrique, cellule photovoltaïque', e: 'ok', chap: 'tg-images-photons' },
    { th: OND, t: 'Dynamique d’un circuit RC', e: 'ok', chap: 'tg-circuit-rc' },
  ] },

  // ───────────────── Terminale STL : SPCL (sciences physiques et chimiques en laboratoire) ─────────────────
  { id: 'TSTL-SPCL', niveau: 'TSTL', label: 'SPCL', parties: [
    { th: MESURE, t: 'Incertitudes de type A et B, sources d’erreurs, incertitudes composées, justesse et fidélité', e: 'ok', chap: 'tstl-mesure' }, // 18 déc. 2026 : 78 (type A, écriture, erreur systématique) + 460 (type B, sources et poids, matériel, amélioration, relation fournie et logiciel, validation, protocoles comparés par histogrammes)
    { th: 'Chimie et développement durable', t: 'Solubilité : quotient de réaction, constante Ks, précipitation sélective, température', e: 'ok', chap: 'tstl-solubilite' },
    { th: 'Chimie et développement durable', t: 'Acides et bases : Ka, pKa, pH, tampon, titrages', e: 'ok', chap: 'tstl-acides-bases' },
    { th: 'Chimie et développement durable', t: 'Conductivité : loi de Kohlrausch, dosage et titrage conductimétriques', e: 'ok', chap: 'tstl-conductivite' },
    { th: 'Chimie et développement durable', t: 'Oxydo-réduction : potentiel, relation de Nernst, titrages redox', e: 'ok', chap: 'tstl-oxydoreduction' },
    { th: 'Chimie et développement durable', t: 'Électrolyse et électrosynthèse', e: 'ok', chap: 'tstl-electrolyse' },
    { th: 'Chimie et développement durable', t: 'Rendement et optimisation d’une synthèse, chimie verte', e: 'ok', chap: 'tstl-synthese-organique' },
    { th: 'Chimie et développement durable', t: 'Synthèses : estérification, Dean-Stark, chromatographie', e: 'ok', chap: 'tstl-synthese-organique' },
    { th: 'Chimie et développement durable', t: 'Spectroscopies UV-visible, infrarouge et RMN', e: 'ok', chap: 'tstl-spectroscopies' },
    { th: 'Chimie et développement durable', t: 'Mécanismes réactionnels et stéréochimie', e: 'ok', chap: 'tstl-synthese-organique' },
    { th: 'Ondes', t: 'Oscillateurs : oscillations libres, amorties, résonance', e: 'ok', chap: 'tstl-ondes-oscillateurs' },
    { th: 'Ondes', t: 'Ondes progressives sinusoïdales et acoustique', e: 'ok', chap: 'tstl-ondes' },
    { th: 'Ondes', t: 'Ondes stationnaires et modes propres', e: 'ok', chap: 'tstl-ondes-stationnaires' },
    { th: 'Ondes', t: 'Ondes électromagnétiques : spectre, laser, rayonnement d’un corps', e: 'ok', chap: 'tstl-ondes-rayonnement' },
    { th: 'Ondes', t: 'Réfraction, réflexion totale et mesure d’un indice', e: 'ok', chap: 'tstl-ondes-refraction' },
    { th: 'Ondes', t: 'Polarisation et activité optique : loi de Biot', e: 'ok', chap: 'tstl-synthese-organique' },
    { th: 'Ondes', t: 'Diffraction des ondes', e: 'ok', chap: 'tstl-ondes' },
    { th: 'Ondes', t: 'Interférences et réseaux', e: 'ok', chap: 'tstl-ondes' },
    { th: 'Ondes', t: 'Effet Doppler', e: 'ok', chap: 'tstl-ondes' },
    { th: 'Ondes', t: 'Échographie', e: 'ok', chap: 'tstl-ondes' },
    { th: 'Ondes', t: 'L’œil et la loupe', e: 'ok', chap: 'tstl-ondes-observer' },
    { th: 'Ondes', t: 'Le microscope', e: 'ok', chap: 'tstl-ondes-observer' },
    { th: 'Ondes', t: 'La lunette astronomique', e: 'ok', chap: 'tstl-ondes-observer' },
    { th: 'Ondes', t: 'Miroirs et télescope', e: 'ok', chap: 'tstl-ondes-telescope' },
    { th: 'Ondes', t: 'Transmettre l’information : câble, ondes en champ libre, fibre optique', e: 'ok', chap: 'tstl-ondes-transmission' },
    { th: 'Ondes', t: 'Stocker, lire et afficher l’information : supports optiques, cristaux liquides', e: 'ok', chap: 'tstl-ondes-stockage' },
    { th: 'Systèmes et procédés', t: 'Chaîne d’informations : capteur, conditionneur, convertisseur analogique-numérique', e: 'ok', chap: 'tstl-signaux' },
    { th: 'Systèmes et procédés', t: 'Filtrage et amplification de tension', e: 'ok', chap: 'tstl-signaux' },
    { th: 'Systèmes et procédés', t: 'Contrôle d’un système : champ magnétique, moteur pas à pas', e: 'ok', chap: 'tstl-controle' },
    { th: 'Systèmes et procédés', t: 'Régulation : TOR, proportionnelle, PI', e: 'ok', chap: 'tstl-regulation' },
    { th: 'Systèmes et procédés', t: 'Échangeurs, transferts thermiques et chaudières', e: 'ok', chap: 'tstl-thermique' },
    { th: 'Systèmes et procédés', t: 'Pompes à chaleur, machines frigorifiques, principes de la thermodynamique', e: 'ok', chap: 'tstl-thermique' },
    { th: 'Systèmes et procédés', t: 'Débit, pression et statique des fluides', e: 'ok', chap: 'tstl-fluides' },
    { th: 'Systèmes et procédés', t: 'Circuits hydrauliques, relation de Bernoulli, pompe', e: 'ok', chap: 'tstl-fluides' },
    { th: 'Systèmes et procédés', t: 'Distillation et diagrammes binaires', e: 'ok', chap: 'tstl-distillation' },
    { th: 'Systèmes et procédés', t: 'Évaporation et cristallisation', e: 'ok', chap: 'tstl-cristallisation' },
  ] },

  // ───────────────── Première STL : SPCL (sciences physiques et chimiques en laboratoire) ─────────────────
  // Programme : annexe 4 (spe645annexe422). Les simulations déjà existantes d'autres niveaux ne sont pas comptées tant que Nils n'a pas validé leur adéquation à la première STL.
  { id: '1STL-SPCL', niveau: '1STL', label: 'SPCL', parties: [
    { th: MESURE, t: 'Sources d’erreurs, justesse et fidélité, incertitudes de type A et B', e: 'ok', chap: 'stl1-mesure-incertitudes' }, // complète depuis le 18 déc. 2026 (parcours 3 de la 371 : comparer deux méthodes par histogrammes, sources d’erreurs)
    { th: 'Chimie et développement durable', t: 'Sécurité : règles, EPI, pictogrammes, phrases H et P, FDS, règlement CLP', e: 'ok', chap: 'stl1-securite' },
    { th: 'Chimie et développement durable', t: 'Chimie verte : principes, utilisation atomique, recyclage et élimination des substances', e: 'ok', chap: 'stl1-synthese-environnement' },
    { th: 'Chimie et développement durable', t: 'Techniques de synthèse, extraction, distillation, recristallisation, CCM et rendement', e: 'ok', chap: 'stl1-separation-purification' },
    { th: 'Chimie et développement durable', t: 'Réactions de synthèse : types, sites nucléophiles et électrophiles, hydrogène labile, alcools', e: 'ok', chap: 'stl1-reactions-synthese' },
    { th: 'Chimie et développement durable', t: 'Analyses : tests d’identification, spectroscopies UV-visible et IR, Beer-Lambert, dosages', e: 'ok', chap: 'stl1-analyses' },
    { th: 'Image', t: 'Image, couleur et vision : œil, synthèses additive et soustractive, filtres', e: 'ok', chap: 'stl1-image-couleur' },
    { th: 'Image', t: 'Images photographiques : lentille mince, appareil photographique, capteur CCD', e: 'ok', chap: 'stl1-image-photo' },
    { th: 'Image', t: 'Stockage et transmission d’une image numérique', e: 'ok', chap: 'stl1-image-numerique' },
    { th: 'Instrumentation', t: 'Instruments de mesure : choix, notice, calibre, mesure par étalonnage', e: 'ok', chap: 'stl1-instruments' },
    { th: 'Instrumentation', t: 'Chaîne de mesure : capteur, conditionneur, CAN', e: 'ok', chap: 'stl1-chaine-mesure' },
    { th: 'Instrumentation', t: 'Chaîne de mesure en tout ou rien, régulation de température', e: 'ok', chap: 'stl1-tout-ou-rien' },
  ] },

  // ───────────────── Première STL : PCM (physique-chimie et mathématiques) ─────────────────
  // Programme : annexe 3 (spe645annexe322). Partie « Mesure et incertitudes » commune avec la SPCL (même texte officiel).
  // Les simulations d'autres niveaux ne sont jamais comptées : chaque partie attend une simulation propre à la 1STL.
  { id: '1STL-PCM', niveau: '1STL', label: 'PCM', parties: [
    { th: MESURE, t: 'Sources d’erreurs, justesse et fidélité, incertitudes de type A et B', e: 'ok', chap: 'stl1-mesure-incertitudes' }, // 18 déc. 2026 : parcours 3 de la 371 (deux méthodes comparées par histogrammes, sources d’erreurs) ; mêmes capacités que la SPCL
    { th: 'Constitution de la matière', t: 'Schéma de Lewis, géométrie VSEPR et formes mésomères', e: 'ok', chap: 'stl1-pcm-structure' },
    { th: 'Constitution de la matière', t: 'Électronégativité, polarité, liaisons intermoléculaires et températures de changement d’état', e: 'ok', chap: 'stl1-pcm-structure' },
    { th: 'Constitution de la matière', t: 'Molécules organiques : formules, groupes caractéristiques, isomérie, Cram, nomenclature', e: 'ok', chap: 'stl1-pcm-structure' },
    { th: 'Constitution de la matière', t: 'Carbone asymétrique et énantiomérie', e: 'ok', chap: 'stl1-pcm-structure' },
    { th: 'Constitution de la matière', t: 'Masse molaire, quantité de matière, concentration et dilution', e: 'ok', chap: 'stl1-pcm-solutions' },
    { th: 'Constitution de la matière', t: 'Solvants, dissolution et solubilité : influence du pH et de la température', e: 'ok', chap: 'stl1-pcm-solutions' },
    { th: 'Transformation de la matière', t: 'Réactions acido-basiques : couples, pH, Ke, pKa, prédominance, solutions tampons', e: 'ok', chap: 'stl1-pcm-acides-bases' },
    { th: 'Transformation de la matière', t: 'Cinétique : vitesses, temps de demi-réaction, facteurs cinétiques, catalyse', e: 'ok', chap: 'stl1-pcm-cinetique' },
    { th: MVT, t: 'Mouvements : référentiel, vitesse, accélération, méthode d’Euler', e: 'ok', chap: 'stl1-pcm-mouvements' },
    { th: MVT, t: 'Interactions : forces, lois de Newton, chute libre et chute avec frottement', e: 'ok', chap: 'stl1-pcm-mouvements' },
    { th: MVT, t: 'Aspects énergétiques : énergie cinétique, travail, puissance moyenne', e: 'ok', chap: 'stl1-pcm-mouvements' },
    { th: OND, t: 'Ondes mécaniques : ondes progressives, son et ultrasons, niveau sonore, risque auditif', e: 'ok', chap: 'stl1-pcm-ondes' },
    { th: OND, t: 'Ondes électromagnétiques : spectre, sources, spectres d’émission et d’absorption, photon', e: 'ok', chap: 'stl1-pcm-ondes' },
  ] },

  // ───────────────── Terminale STL : PCM (physique-chimie et mathématiques) ─────────────────
  { id: 'TSTL-PCM', niveau: 'TSTL', label: 'PCM', parties: [
    { th: MESURE, t: 'Incertitudes de type A et B, sources d’erreurs, justesse et fidélité', e: 'ok', chap: 'tstl-mesure' }, // 18 déc. 2026 : même partie que la SPCL (78 + 460)
    { th: 'Constitution de la matière', t: 'Structure spatiale : chiralité, énantiomères, diastéréoisomères, configuration R/S, Z et E', e: 'ok', chap: 'tstl-pcm-structure-spatiale' },
    { th: 'Transformation de la matière', t: 'Réactions acido-basiques : Ka, coefficient de dissociation, tampon, CO₂ dissous, extraction', e: 'ok', chap: 'tstl-pcm-reactions-acido-basiques' },
    { th: 'Transformation de la matière', t: 'Oxydo-réduction : nombre d’oxydation, demi-réactions, pile, quantité d’électricité', e: 'ok', chap: 'tstl-pcm-oxydoreduction' },
    { th: 'Transformation de la matière', t: 'Cinétique : loi de vitesse, ordre 0 et 1, temps de demi-réaction', e: 'ok', chap: 'tstl-pcm-cinetique' },
    { th: 'Transformation de la matière', t: 'Radioactivité : types, loi de décroissance, activité', e: 'ok', chap: 'tstl-pcm-radioactivite' },
    { th: MVT, t: 'Mouvements : coordonnées de l’accélération', e: 'ok', chap: 'tstl-pcm-mouvements' },
    { th: MVT, t: 'Interactions : force électrostatique, lois de Newton, chute avec frottement visqueux', e: 'ok', chap: 'tstl-pcm-mouvements' },
    { th: NRJ, t: 'Chaînes énergétiques, conservation de l’énergie, rendement', e: 'ok', chap: 'tstl-pcm-energie' },
    { th: NRJ, t: 'Énergie mécanique', e: 'ok', chap: 'tstl-pcm-energie-mecanique', reste: '' },
    { th: NRJ, t: 'Énergie chimique : enthalpie, loi de Hess, pouvoir calorifique', e: 'ok', chap: 'tstl-pcm-energie-chimique' },
    { th: NRJ, t: 'Énergie électrique : puissance, effet Joule, piles et accumulateurs', e: 'ok', chap: 'tstl-pcm-energie-electrique' },
    { th: NRJ, t: 'Énergie et ondes : flux, éclairement, panneau photovoltaïque, laser', e: 'ok', chap: 'tstl-pcm-energie-ondes' },
  ] },
  // ───────────────── BTS Métiers de la chimie (référentiel, annexe I.b : S5, S6, S7) ─────────────────
  // Seules les simulations rangées dans les chapitres BTS sont comptées (pas celles des autres niveaux).
  { id: 'BTS-S5', niveau: 'BTS', label: 'Analyse', parties: [
    { th: 'Mesures et fiabilité', t: 'Choisir et mettre en œuvre une chaîne de mesure', e: 'ok', chap: 'bts-mesures' },
    { th: 'Mesures et fiabilité', t: 'Garantir un processus d’analyse : matériau de référence, carte de contrôle, essais d’aptitude', e: 'ok', chap: 'bts-mesures' },
    { th: 'Mesures et fiabilité', t: 'Valider une méthode : linéarité, limites, fidélité, justesse', e: 'ok', chap: 'bts-mesures' },
    { th: 'Mesures et fiabilité', t: 'Plans d’expériences', e: 'ok', chap: 'bts-plans' },
    { th: 'Mesures et fiabilité', t: 'Décider de l’acceptabilité d’un résultat : incertitude, tolérance, capabilité', e: 'ok', chap: 'bts-mesures' },
    { th: 'Identifier', t: 'Reconnaître une espèce : grandeurs physiques caractéristiques', e: 'ok', chap: 'bts-identifier' },
    { th: 'Identifier', t: 'Chromatographies et spectrométrie de masse', e: 'ok', chap: 'bts-chromatographie' },
    { th: 'Identifier', t: 'Interaction lumière-matière, spectroscopies infrarouge et UV-visible', e: 'ok', chap: 'bts-spectro' },
    { th: 'Identifier', t: 'Spectroscopie de résonance magnétique nucléaire', e: 'ok', chap: 'bts-rmn' },
    { th: 'Identifier', t: 'Spectrométries d’absorption et d’émission, spectrofluorimétrie', e: 'ok', chap: 'bts-spectro' },
    { th: 'Identifier', t: 'Diffraction et structures cristallines', e: 'ok', chap: 'bts-cristallo' },
    { th: 'Doser', t: 'Matériel, notices et préparation des solutions', e: 'ok', chap: 'bts-solutions' },
    { th: 'Doser', t: 'Dosages par étalonnage, étalon interne, ajouts dosés', e: 'ok', chap: 'bts-etalonnage' },
    { th: 'Doser', t: 'Titrages : suivis pH-métrique, conductimétrique, potentiométrique, complexométrique', e: 'ok', chap: 'bts-titrages' },
  ] },
  { id: 'BTS-S6', niveau: 'BTS', label: 'Synthèse', parties: [
    { th: 'Protocoles', t: 'Analyser et mettre en œuvre un protocole de synthèse : montages, sécurité, rendement', e: 'ok', chap: 'bts-protocoles' },
    { th: 'Protocoles', t: 'Choisir un solvant : dissolution, synthèse, purification, précipitation', e: 'partiel', chap: 'bts-protocoles', reste: 'choix du solvant d’une synthèse, réactions sans solvant' },
    { th: 'Protocoles', t: 'Extraction et purification : extraction, distillations, rectification, cristallisation', e: 'ok', chap: 'bts-protocoles' },
    { th: 'Réactivité', t: 'Mécanismes réactionnels', e: 'ok', chap: 'bts-mecanismes' },
    { th: 'Réactivité', t: 'Sélectivités et schéma de synthèse multi-étapes', e: 'partiel', chap: 'bts-selectivites', reste: 'schéma multi-étapes, groupes protecteurs, stratégie stéréosélective' },
    { th: 'Optimiser', t: 'Aspects thermodynamiques : enthalpie, entropie, enthalpie libre, constante d’équilibre', e: 'ok', chap: 'bts-cinetique' },
    { th: 'Optimiser', t: 'Aspects cinétiques : suivi cinétique, facteurs cinétiques', e: 'ok', chap: 'bts-cinetique' },
    { th: 'Optimiser', t: 'Catalyse homogène, hétérogène, enzymatique', e: 'ok', chap: 'bts-cinetique' },
    { th: 'Polymères', t: 'Polymères : polymérisation, structure, propriétés, thermogramme', e: 'ok', chap: 'bts-polymeres' },
  ] },
  { id: 'BTS-S7', niveau: 'BTS', label: 'Formulation', parties: [
    { th: 'Fabriquer', t: 'Techniques de fabrication : matières premières, composition, appareils', e: 'ok', chap: 'bts-fabrication' },
    { th: 'Milieux dispersés', t: 'Milieux dispersés et leur stabilité', e: 'ok', chap: 'bts-milieux-disperses' },
    { th: 'Milieux dispersés', t: 'Tensioactifs : CMC, HLB, microémulsions, mousses', e: 'ok', chap: 'bts-tensioactifs' },
    { th: 'Propriétés', t: 'Solubiliser des matières premières : solvants, paramètres de solubilité, volatilité', e: 'ok', chap: 'bts-solubilite' },
    { th: 'Propriétés', t: 'Mouillage', e: 'ok', chap: 'bts-mouillage' },
    { th: 'Propriétés', t: 'Rhéologie', e: 'ok', chap: 'bts-rheologie' },
    { th: 'Propriétés', t: 'Formation des films', e: 'ok', chap: 'bts-films' },
    { th: 'Propriétés', t: 'Protection des supports : rayonnements, eau, corrosion', e: 'ok', chap: 'bts-films' },
    { th: 'Couleur', t: 'Produire des couleurs', e: 'ok', chap: 'bts-couleur-produire' },
    { th: 'Couleur', t: 'Mesurer des couleurs', e: 'ok', chap: 'bts-couleur-mesurer' },
    { th: 'Matériaux', t: 'Adhésion : mécanismes, tests d’adhérence', e: 'ok', chap: 'bts-materiaux' },
    { th: 'Matériaux', t: 'Résistance mécanique d’un matériau', e: 'ok', chap: 'bts-materiaux' },
    { th: 'Matériaux', t: 'Longévité d’un produit formulé : vieillissement, conservation', e: 'ok', chap: 'bts-durabilite' },
  ] },
  // ───────── Première STI2D : physique-chimie (annexe 2), publiée le 22 déc. 2026 ─────────
  { id: '1STI2D', niveau: '1STI2D', label: 'Physique-chimie', parties: [
    { th: MESURE, t: 'Mesure et incertitudes (1re STI2D)', e: 'ok', chap: 'sti1-mesure' },
    { th: 'Énergie', t: 'L’énergie et ses enjeux (1re STI2D)', e: 'partiel', chap: 'sti1-enjeux', reste: 'la mesure d’une énergie et d’un rendement en travaux pratiques' },
    { th: 'Énergie', t: 'Énergie chimique : combustions et pouvoir calorifique (1re STI2D)', e: 'partiel', chap: 'sti1-chimique', reste: 'l’expérience pour déterminer le pouvoir calorifique d’un combustible' },
    { th: 'Énergie', t: 'Énergie électrique (1re STI2D)', e: 'partiel', chap: 'sti1-electrique', reste: 'mesures sur une ligne électrique, en travaux pratiques' },
    { th: 'Énergie', t: 'Énergie interne : température, capacité thermique, changement d’état (1re STI2D)', e: 'ok', chap: 'sti1-interne' },
    { th: 'Énergie', t: 'Énergie mécanique (1re STI2D)', e: 'ok', chap: 'sti1-mecanique' },
    { th: 'Énergie', t: 'Énergie transportée par la lumière (1re STI2D)', e: 'partiel', chap: 'sti1-lumiere', reste: 'les mesures avec un vrai appareil (irradiance, bilan d’un panneau)' },
    { th: 'Matière et matériaux', t: 'Propriétés des matériaux et organisation de la matière (1re STI2D)', e: 'partiel', chap: 'sti1-materiaux', reste: 'les mesures en travaux pratiques (résistivité, indice, résistance thermique)' },
    { th: 'Matière et matériaux', t: 'Combustions : équations et bilans (1re STI2D)', e: 'ok', chap: 'sti1-combustions' },
    { th: 'Matière et matériaux', t: 'Oxydo-réduction, corrosion, piles (1re STI2D)', e: 'ok', chap: 'sti1-redox' },
    { th: OND, t: 'Notion d’onde (1re STI2D)', e: 'ok', chap: 'sti1-onde' },
    { th: OND, t: 'Ondes sonores (1re STI2D)', e: 'ok', chap: 'sti1-son' },
    { th: OND, t: 'Ondes électromagnétiques (1re STI2D)', e: 'ok', chap: 'sti1-em' },
  ] },
  // ───────── Première STL, biochimie-biologie : NIVEAU EN PRÉPARATION (src/niveauxBrouillon.js), affiché au seul administrateur ─────────
  { id: '1BB', niveau: '1BB', label: 'Biochimie-biologie', parties: [
    { th: 'Biologie humaine', t: 'Nutrition : la digestion', e: 'partiel', chap: 'bb1-nutrition', reste: 'les étapes mécaniques, la bile, l’absorption et le microbiote' },
  ] },
  // ───────── Terminale STI2D : physique-chimie (annexe 3), NIVEAU EN PRÉPARATION (src/niveauxBrouillon.js), affiché au seul administrateur ─────────
  // Une partie = une partie du programme officiel (titres du BO) ; le plan des simulations est dans claude/plan_STI2D.md.
  { id: 'TSTI2D', niveau: 'TSTI2D', label: 'Physique-chimie', parties: [
    { th: MESURE, t: 'Mesure et incertitudes (STI2D)', e: 'ok', chap: 'sti2-mesure' },
    { th: 'Énergie', t: 'L’énergie et ses enjeux (STI2D)', e: 'partiel', chap: 'sti2-enjeux', reste: 'le traitement de relevés avec un tableur ou un programme, en activité' },
    { th: 'Énergie', t: 'Énergie chimique : piles et accumulateurs (STI2D)', e: 'ok', chap: 'sti2-chimique' },
    { th: 'Énergie', t: 'Énergie électrique : régime sinusoïdal, transport, protection (STI2D)', e: 'ok', chap: 'sti2-electrique' },
    { th: 'Énergie', t: 'Énergie interne : flux thermique, résistance thermique, conductivité (STI2D)', e: 'ok', chap: 'sti2-interne' },
    { th: 'Énergie', t: 'Énergie mécanique (STI2D)', e: 'ok', chap: 'sti2-mecanique' },
    { th: 'Énergie', t: 'Énergie transportée par la lumière : photon, conversions solaires (STI2D)', e: 'ok', chap: 'sti2-lumiere' },
    { th: 'Matière et matériaux', t: 'Propriétés des matériaux et organisation de la matière (STI2D)', e: 'ok', chap: 'sti2-materiaux' },
    { th: 'Matière et matériaux', t: 'Combustions (STI2D)', e: 'ok', chap: 'sti2-combustions' },
    { th: 'Matière et matériaux', t: 'Oxydo-réduction : piles, accumulateurs et piles à combustible (STI2D)', e: 'ok', chap: 'sti2-redox' },
    { th: 'Matière et matériaux', t: 'Réactions chimiques acido-basiques (STI2D)', e: 'partiel', chap: 'sti2-acido-basique', reste: 'la mesure du pH et la dilution au laboratoire' },
    { th: OND, t: 'Notion d’onde : spectre d’amplitude, transmission d’un signal (STI2D)', e: 'ok', chap: 'sti2-onde' },
    { th: OND, t: 'Ondes sonores (STI2D)', e: 'ok', chap: 'sti2-son' },
    { th: OND, t: 'Ondes électromagnétiques (STI2D)', e: 'ok', chap: 'sti2-em' },
  ] },
];

// Bilan d'un programme : nombre de parties par état et pourcentage arrondi
export function bilan(parties) {
  const n = parties.length;
  const ok = parties.filter(p => p.e === 'ok').length;
  const partiel = parties.filter(p => p.e === 'partiel').length;
  const avenir = n - ok - partiel;
  const total = parties.reduce((s, p) => s + (ETATS[p.e] ?? 0), 0);
  return { n, ok, partiel, avenir, pourcent: n ? Math.round((100 * total) / n) : 0, fracOk: n ? ok / n : 0, fracPartiel: n ? (0.5 * partiel) / n : 0 };
}

export const couverturesDuNiveau = niveau => COUVERTURE.filter(c => c.niveau === niveau);

// Parties pas (ou pas entièrement) couvertes d'un niveau, par programme : sert au menu et à l'accueil.
export const resteDuNiveau = niveau =>
  couverturesDuNiveau(niveau)
    .map(c => ({ id: c.id, label: c.label, items: c.parties.filter(p => p.e !== 'ok') }))
    .filter(x => x.items.length);
