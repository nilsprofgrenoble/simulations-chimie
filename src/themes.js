// ═══════════════════════════════════════════════════════════════════════════
//  ENTRÉE « PAR THÈME » ET PRÉREQUIS (conception : claude/suivi_themes_prerequis.md, validée par Nils le 18 déc. 2026)
//
//  • 16 thèmes en 3 familles. Chaque simulation visible a UN thème principal et, au plus, UN thème secondaire.
//  • Les prérequis sont des NOTIONS (une phrase pour l'élève, une capacité exigible citée, 1 ou 2 simulations pour la revoir), 3 au plus par simulation.
//  • « Et ensuite ? » n'est pas saisi : il est calculé à l'envers depuis les prérequis.
//  • Ce fichier ne contient que des données et des fonctions pures (aucun import de composant) : le site et scripts/controle-themes.mjs s'en servent.
//
//  Quand on crée une simulation : lui donner son thème (liste PAR_THEME) et, si possible, ses prérequis (PRE) ; scripts/controle-themes.mjs bloque sinon.
//  Quand on retire une simulation : la retirer aussi de PAR_THEME, de SECOND, de PRE et des notions (le contrôle le signale).
// ═══════════════════════════════════════════════════════════════════════════
import { CHAPITRES, SIMS_HORS_MENU } from './chapitres';
import { simRefusee } from './niveauxBrouillon';

export const ID_PAGE_THEME = 600;   // pseudo-simulation « Page d'un thème » (?sim=600&theme=ANA&carte=431), cachée du menu

export const FAMILLES = [
  { id: 'Mesurer', nom: 'Mesurer', couleur: '#0b4f94' },
  { id: 'Chimie', nom: 'Chimie', couleur: '#0f766e' },
  { id: 'Physique', nom: 'Physique', couleur: '#b45309' },
];

// pic : pictogramme du thème (src/Pictos.jsx)
export const THEMES = [
  { id: 'MES', pic: 'ruler', famille: 'Mesurer', nom: 'Mesure et incertitudes', def: 'Variabilité, incertitudes, écrire et valider un résultat, métrologie, plans d’expériences.' },
  { id: 'ANA', pic: 'testtube', famille: 'Mesurer', nom: 'Doser et identifier', def: 'Savoir quelle espèce est là et en quelle quantité : tests, étalonnages, titrages.' },
  { id: 'SPE', pic: 'spectrum', famille: 'Mesurer', nom: 'Spectroscopies et chromatographies', def: 'Principe et lecture d’un spectre ou d’un chromatogramme (UV-visible, IR, RMN, CLHP, CPG…).' },
  { id: 'QTE', pic: 'scale', famille: 'Chimie', nom: 'Quantités, solutions et réactions', def: 'Mole, concentrations, dissolution, dilution, équation de réaction, réactif limitant.' },
  { id: 'STR', pic: 'atom', famille: 'Chimie', nom: 'Atomes, molécules et interactions', def: 'Atome, noyau, radioactivité, Lewis, géométrie, polarité, interactions, cristaux.' },
  { id: 'AB', pic: 'drop', famille: 'Chimie', nom: 'Acides et bases', def: 'Couples acide-base, pH, pKa, prédominance, solutions tampons.' },
  { id: 'OX', pic: 'battery', famille: 'Chimie', nom: 'Oxydoréduction et électrochimie', def: 'Couples, demi-équations, potentiels, piles, électrolyse, courbes courant-potentiel.' },
  { id: 'CIN', pic: 'stopwatch', famille: 'Chimie', nom: 'Vitesse et équilibre des réactions', def: 'Cinétique, catalyse, quotient de réaction et constante d’équilibre, solubilité (Ks).' },
  { id: 'ORG', pic: 'hex', famille: 'Chimie', nom: 'Molécules organiques et réactivité', def: 'Représentations, nomenclature, stéréochimie, mécanismes, sélectivités, polymères.' },
  { id: 'LAB', pic: 'flask', famille: 'Chimie', nom: 'Synthèse et séparation au laboratoire', def: 'Sécurité, montages, extraction, distillation, recristallisation, CCM, rendement, chimie verte.' },
  { id: 'FOR', pic: 'bottle', famille: 'Chimie', nom: 'Formulation et matériaux', def: 'Tensioactifs, milieux dispersés, rhéologie, mouillage, films, solvants, matériaux, durabilité (BTS).' },
  { id: 'MEC', pic: 'rocket', famille: 'Physique', nom: 'Mouvements, forces et fluides', def: 'Cinématique, forces, lois de Newton, champs, satellites, statique et écoulement des fluides.' },
  { id: 'ENE', pic: 'flame', famille: 'Physique', nom: 'Énergie et transferts thermiques', def: 'Bilans d’énergie (mécanique, électrique, chimique), thermodynamique, transferts thermiques, machines.' },
  { id: 'SIG', pic: 'circuit', famille: 'Physique', nom: 'Électricité, capteurs et régulation', def: 'Circuits, capteurs, chaîne de mesure, CAN, ALI, filtres, régulation, moteur pas à pas.' },
  { id: 'OND', pic: 'wave', famille: 'Physique', nom: 'Ondes et son', def: 'Ondes mécaniques, son, oscillateurs, ondes stationnaires, diffraction, interférences, Doppler, transmission.' },
  { id: 'LUM', pic: 'sun', famille: 'Physique', nom: 'Lumière, images et couleurs', def: 'Optique géométrique et instruments, couleurs, photons, rayonnement, polarisation, stockage optique.' },
];
export const themeDe = id => THEMES.find(t => t.id === id) || null;

// ─── Niveaux, marches ──────────────────────────────────────────────────────
// Rangs : 2GT < 1G = 1STL < TG = TSTL < BTS = outil. Un prérequis n'est jamais d'un rang supérieur à la simulation qui le demande.
export const RANG = { '2GT': 0, '1G': 1, '1STL': 1, '1STI2D': 1, '1BB': 1, TG: 2, TSTL: 2, TSTI2D: 2, BTS: 3, OUTIL: 3 };   // TSTI2D : niveau en préparation (src/niveauxBrouillon.js)
export const MARCHES = [
  { id: '2de', court: '2de', nom: 'Seconde', niveaux: ['2GT'] },
  { id: '1re', court: '1re', nom: 'Première', niveaux: ['1G', '1STL', '1STI2D', '1BB'] },
  { id: 'tle', court: 'Tle', nom: 'Terminale', niveaux: ['TG', 'TSTL'] },
  { id: 'bts', court: 'BTS', nom: 'BTS et outils', niveaux: ['BTS', 'OUTIL'] },
];
export const marcheDe = niveau => MARCHES.find(m => m.niveaux.includes(niveau)) || null;
export const NOM_NIVEAU = { '2GT': '2GT', '1G': '1G', '1STL': '1STL', '1STI2D': '1STI2D', TG: 'TG', TSTL: 'TSTL', BTS: 'BTS', OUTIL: 'Outil' };
// « Voie » écrite devant le repère d'un lien « Revoir » (jamais de numéro de simulation sur la page)
export const VOIE = { '2GT': 'Seconde', '1G': '1re générale', '1STL': '1STL', '1STI2D': '1STI2D', TG: 'Terminale générale', TSTL: 'Terminale STL', BTS: 'BTS', OUTIL: 'Outil' };

// ─── Notions (ancrées dans une capacité exigible, texte des programmes) ────────
// sims : un numéro, ou { id, repere } quand la notion n'est qu'une partie d'une grande simulation (parcours et titre d'étape, lus dans le code).
export const NOTIONS = {
  'mole':            { label: 'Compter les entités : la mole', sims: [178], prog: '2GT : « Déterminer le nombre d’entités et la quantité de matière (en mol) d’une espèce dans une masse d’échantillon. »' },
  'conc-masse':      { label: 'Concentration en masse, dissolution et dilution', sims: [61, 62], prog: '2GT : « Déterminer la valeur de la concentration en masse d’un soluté à partir du mode opératoire de préparation d’une solution par dissolution ou par dilution. »' },
  'conc-molaire':    { label: 'Concentration en quantité de matière (mol/L)', sims: [{ id: 420, repere: 'parcours 2, « La concentration en quantité de matière »' }, 153], prog: '1STL PCM : « Connaître et exploiter l’expression de la concentration en mol.L-1… » ; 1G : « Déterminer la quantité de matière d’un soluté à partir de sa concentration… et du volume de solution. »' },
  'reactif-limitant':{ label: 'Réactif limitant et tableau d’avancement', sims: [180, 1], prog: '2GT : « Identifier le réactif limitant à partir des quantités de matière des réactifs et de l’équation de réaction. » ; 1G : « Établir le tableau d’avancement… »' },
  'equivalence':     { label: 'Équivalence d’un titrage direct', sims: [411, 2], prog: '1STL SPCL : « Définir l’équivalence lors d’un dosage. » ; 1G : « Relier l’équivalence au changement de réactif limitant… »' },
  'equivalence-redox':{ label: 'Équivalence d’un titrage rédox repérée par une couleur', sims: [295], prog: 'TSTL SPCL : « Déterminer la concentration d’une espèce à l’aide de données d’un titrage direct. »' },
  'redox-base':      { label: 'Couple oxydant/réducteur et demi-équation', sims: [378, 156], prog: '1G : « Établir une équation de la réaction entre un oxydant et un réducteur, les couples… étant donnés. » ; TSTL PCM (sim 378, à relire dans programme_PCM_TSTL)' },
  'redox-milieu':    { label: 'Équation rédox en milieu acide ou basique', sims: [294], prog: 'TSTL SPCL : « Écrire l’équation d’une réaction d’oxydo-réduction en milieu acide ou basique. »' },
  'pile':            { label: 'Pile : polarité et fonctionnement', sims: [305, 132], prog: 'TG : « Modéliser et schématiser… le fonctionnement d’une pile. » ; TSTL PCM (sim 305, à relire)' },
  'pile-sti':        { label: 'Pile : oxydant, réducteur, sens des électrons', sims: [477], prog: '1STI2D : « Analyser le fonctionnement d’une pile en termes de transfert d’électrons et de réaction d’oxydo-réduction. »' },
  'nernst':          { label: 'Potentiel d’un couple, relation de Nernst', sims: [292], prog: 'TSTL SPCL : « Déterminer le potentiel d’un couple donné en utilisant la relation de Nernst… »' },
  'potentiometrie':  { label: 'Courbe de titrage potentiométrique', sims: [297], prog: 'TSTL SPCL : « Interpréter l’allure d’une courbe de titrage potentiométrique. »' },
  'courbes-iE':      { label: 'Courbes courant-potentiel', sims: [29], prog: 'BTS : « Justifier les choix de courant ou de tension… en utilisant les courbes courant-potentiel. »' },
  'lewis':           { label: 'Schéma de Lewis', sims: [57], prog: '2GT : « Décrire et exploiter le schéma de Lewis d’une molécule… »' },
  'ph-log':          { label: 'pH = −log [H₃O⁺] (logarithme)', sims: [{ id: 419, repere: 'parcours 1, « Le pH »' }, 121], prog: '1STL PCM : « Connaître la relation pH = -log([H3O+]) et l’utiliser… » ; TG : « Déterminer, à partir de la valeur de la concentration en ion oxonium H3O+, la valeur du pH… et inversement. »' },
  'predominance':    { label: 'pKa et espèce prédominante', sims: [{ id: 419, repere: 'parcours 3, « Le pKa d’un couple »' }, 130], prog: '1STL PCM : « Identifier l’espèce prédominante d’un couple acide/base en fonction du pH du milieu et du pKa du couple » ; TG : « Représenter le diagramme de prédominance… »' },
  'distribution':    { label: 'Diagramme de distribution et courbe de titrage', sims: [148], prog: 'TSTL SPCL : « Utiliser un diagramme de distribution des espèces pour exploiter une courbe de titrage… »' },
  'tampon':          { label: 'Solution tampon', sims: [{ id: 419, repere: 'parcours 3, « Une solution tampon »' }, 131], prog: '1STL PCM et TG : « Citer les propriétés d’une solution tampon. »' },
  'titrage-ph':      { label: 'Volume à l’équivalence sur une courbe pH-métrique', sims: [85, 119], prog: 'TSTL SPCL : « Déterminer le volume à l’équivalence en exploitant une courbe de titrage pH-métrique. » ; TG : « Mettre en œuvre le suivi pH-métrique d’un titrage… »' },
  // Mesure et incertitudes
  'dispersion':      { label: 'Série de mesures : moyenne et écart-type', sims: [193], prog: '2GT : « Exploiter une série de mesures indépendantes… : histogramme, moyenne et écart-type. »' },
  'u-typeA':         { label: 'Incertitude-type (type A)', sims: [194, 161], prog: '2GT : « … l’évaluer par une approche statistique. » ; 1G : « … (évaluation de type A). »' },
  'u-typeAB-stl':    { label: 'Incertitude-type A et B, notice d’un appareil', sims: [371, 161], prog: '1STL : « Procéder à une évaluation de type B… en exploitant une relation fournie et/ou les notices constructeurs. » ; 1G : « … (évaluation de type B). »' },
  'ecrire-resultat': { label: 'Écrire un résultat avec son incertitude', sims: [78, 194], prog: 'TSTL : « Exprimer un résultat de mesure avec le nombre de chiffres significatifs adaptés et l’incertitude-type associée. » ; 2GT : « Écrire, avec un nombre adapté de chiffres significatifs, le résultat d’une mesure. »' },
  'comparer-ref':    { label: 'Comparer à une valeur de référence (écart en u)', sims: [371, 185], prog: '1STL : « Discuter de la validité d’un résultat en comparant la différence… et l’incertitude-type » ; TG : quotient |m_mes − m_ref| / u(m)' },
  'justesse-fidelite':{ label: 'Justesse et fidélité de deux méthodes', sims: [{ id: 371, repere: 'parcours 3, « Comparer deux méthodes »' }], prog: '1STL : « Exploiter des séries de mesures indépendantes… pour comparer plusieurs méthodes… en termes de justesse et de fidélité. »' },
  'u-composee':      { label: 'Incertitude composée, poids des sources d’erreurs', sims: [460, 185], prog: 'TSTL : « Comparer le poids des différentes sources d’erreurs à l’aide d’une méthode fournie. » ; TG : « Évaluer, à l’aide d’une formule fournie, l’incertitude-type d’une grandeur… »' },
  'etalonnage':      { label: 'Tracer et exploiter une courbe d’étalonnage', sims: [373, 10], prog: '1STL SPCL : « Tracer et exploiter une courbe d’étalonnage. » ; 1G : « Déterminer la concentration d’un soluté à partir de données… d’absorbance de solutions de concentrations connues. »' },
  'etalonnage-capteur':{ label: 'Courbe d’étalonnage d’un capteur résistif', sims: [69], prog: '2GT : « Produire et utiliser une courbe d’étalonnage reliant la résistance d’un système avec une grandeur d’intérêt… »' },
  'chaine-mesure':   { label: 'Blocs d’une chaîne de mesure', sims: [374, 8], prog: '1STL SPCL : « … identifier les différents blocs (capteur, conditionneur, CAN…) » ; TSTL : « Identifier et décrire la chaîne d’informations du système. »' },
  'u-elargie':       { label: 'Incertitude élargie U = k × u', sims: [401], prog: 'BTS : « Relier l’incertitude-type à l’incertitude élargie. »' },
  'dosage-etalonnage-bts':{ label: 'Gamme et droite d’étalonnage (BTS)', sims: [11], prog: 'BTS : « Concevoir, réaliser et exploiter un dosage par étalonnage… »' },
  // Lot (a) : conductivité, identification d'une espèce, plans d'expériences
  'conductivite':    { label: 'Conductivité, conductance et loi de Kohlrausch', sims: [135], prog: 'TSTL SPCL : « Définir la conductivité d’une solution aqueuse. » ; « Relier la conductance et la conductivité. » ; « Calculer la conductivité d’une solution à partir des conductivités ioniques molaires. »' },
  'identifier-espece':{ label: 'Identifier une espèce : tests chimiques, températures de changement d’état, masse volumique', sims: [198, 413], prog: '2GT : « Identifier, à partir de valeurs de référence, une espèce chimique par ses températures de changement d’état, sa masse volumique ou par des tests chimiques. » ; 1STL SPCL : « évaluer la température d’un changement d’état et la masse volumique d’une espèce chimique. »' },
  'plan-pourquoi':   { label: 'Pourquoi un plan d’expériences : facteurs, réponse, additivité et interactions', sims: [128, 606], prog: 'BTS : « Plans d’expériences : plan factoriel complet, plan de mélanges ternaires. » ; « Mettre en œuvre un plan d’expériences pour développer ou optimiser une formule. »' },
  'plan-factoriel':  { label: 'Plan factoriel : coder les niveaux, calculer les effets, lire les interactions', sims: [127, 604], prog: 'BTS : « Exploiter les résultats. » ; « Évaluer la validité d’un plan d’expériences. »' },
  // Lot (b) : équation de réaction, constante d'acidité
  'equation-reaction':{ label: 'Écrire et ajuster l’équation d’une réaction', sims: [179], prog: '2GT : « Modéliser, à partir de données expérimentales, une transformation par une réaction, établir l’équation de réaction associée et l’ajuster. »' },
  'ka':              { label: 'Constante d’acidité Ka et pKa : comparer la force des acides', sims: [129], prog: 'TG : « Associer KA et Ke aux équations de réactions correspondantes. » ; « Estimer la valeur de la constante d’acidité d’un couple acide-base à l’aide d’une mesure de pH. »' },
  // Lot (c) : spectroscopies, synthèse et séparation, molécules organiques
  'beer-lambert':    { label: 'Absorbance et loi de Beer-Lambert', sims: [412, 169], prog: '1STL SPCL : « Connaître et utiliser la loi de Beer-Lambert et ses limites. » ; TG : « Exploiter la loi de Beer-Lambert … pour déterminer une concentration ou une quantité de matière. »' },
  'energie-photon':  { label: 'Énergie d’un photon et domaines spectraux', sims: [307], prog: '1STL PCM : « Citer et exploiter la relation entre l’énergie d’un photon et la fréquence de l’onde. »' },
  'ir-bandes':       { label: 'Lire un spectre infrarouge : bandes et groupes caractéristiques', sims: [111, 308], prog: '1G : « Exploiter, à partir de valeurs de référence, un spectre d’absorption infrarouge. »' },
  'rmn-proton':      { label: 'Spectre RMN du proton : déplacement, intégration, multiplicité', sims: [306], prog: 'BTS : « Identifier une molécule organique à l’aide des différentes caractéristiques des signaux d’un spectre RMN : déplacement chimique, intégration, multiplicité… »' },
  'groupes-carac':   { label: 'Groupes caractéristiques et familles fonctionnelles', sims: [102, 422], prog: '1G : « Identifier, à partir d’une formule semi-développée, les groupes caractéristiques associés aux familles de composés : alcool, aldéhyde, cétone et acide carboxylique. »' },
  'topologique':     { label: 'Formules semi-développée et topologique', sims: [{ id: 422, repere: 'parcours 1, « Écrire et nommer »' }, 172], prog: '1STL PCM : « Écrire les formules développées, semi-développées et topologiques de molécules organiques. »' },
  'enantiomerie':    { label: 'Carbone asymétrique et énantiomères', sims: [{ id: 422, repere: 'parcours 3, « Carbone asymétrique et énantiomères »' }, 137], prog: '1STL PCM : « Identifier un atome de carbone asymétrique. » ; « Définir une relation d’énantiomérie. »' },
  'type-reaction':   { label: 'Type d’une réaction : substitution, addition, élimination, acide-base', sims: [354], prog: '1STL SPCL : « Déterminer le type d’une réaction (substitution, addition, élimination ou acide-base) à partir de l’examen de la structure des réactifs et des produits. »' },
  'fleches-courbes': { label: 'Sites donneurs et accepteurs de doublets, flèches courbes', sims: [354, 186], prog: '1STL SPCL : « Identifier les sites électrophiles et nucléophiles des différents réactifs pour une synthèse donnée. » ; « Représenter par des mouvements de doublets d’électrons le mécanisme d’une réaction… »' },
  'mesomerie':       { label: 'Mésomérie : délocaliser un doublet', sims: [319], prog: '1STL SPCL : « … comparer leurs acidités en raisonnant sur la stabilisation des bases conjuguées par mésomérie. »' },
  'polymere-motif':  { label: 'Motif d’un polymère', sims: [173], prog: 'TG : « Identifier le motif d’un polymère à partir de sa formule. »' },
  'ccm':             { label: 'Chromatographie sur couche mince', sims: [197, 368], prog: '1STL SPCL : « Expliquer le principe de la chromatographie sur couche mince. » ; « Commenter la pureté d’un produit à l’aide d’une observation (CCM). »' },
  'distillation':    { label: 'Principe d’une distillation simple', sims: [366, 41], prog: '1STL SPCL : « Expliquer le principe d’une distillation simple. »' },
  'extraction':      { label: 'Extraction par solvant : choisir le solvant', sims: [365, 112], prog: '1STL SPCL : « Justifier le choix d’un solvant, pour extraire une espèce chimique d’un mélange réactionnel, à l’aide de données tabulées. »' },
  'recristallisation':{ label: 'Principe d’une recristallisation', sims: [367], prog: '1STL SPCL : « Expliquer le principe d’une recristallisation en justifiant le choix du solvant utilisé. »' },
  'rendement':       { label: 'Rendement d’une synthèse', sims: [370], prog: '1STL SPCL : « Déterminer le réactif limitant d’une synthèse pour calculer le rendement en produit purifié… »' },
  'reflux-synthese': { label: 'Synthèse avec montage à reflux', sims: [204], prog: '2GT : « Mettre en œuvre un montage à reflux pour synthétiser une espèce chimique présente dans la nature. »' },
  'protocole-synthese':{ label: 'Les étapes d’un protocole de synthèse', sims: [109, 370], prog: '1G : « Identifier, dans un protocole, les étapes de transformation des réactifs, d’isolement, de purification et d’analyse (identification, pureté) du produit synthétisé. »' },
  'securite-clp':    { label: 'Étiquette CLP, pictogrammes et fiche de données de sécurité', sims: [360, 361], prog: '1STL SPCL : « Exploiter une étiquette conforme au règlement CLP pour en tirer des informations sur les propriétés et le stockage d’une substance chimique. »' },
  // Lot (d) : formulation et matériaux (BTS)
  'interactions':    { label: 'Liaison hydrogène et interactions de Van der Waals', sims: [421, 53], prog: '1STL PCM : « Définir et identifier les liaisons hydrogène et de Van der Waals ; représenter les liaisons hydrogène. »' },
  'polarite':        { label: 'Liaison polarisée et polarité d’une molécule', sims: [155, 421], prog: '1STL PCM : « Relier la polarité éventuelle d’une molécule et sa géométrie. »' },
  'dissolution':     { label: 'Dissoudre : solvants polaires, apolaires et liaisons soluté-solvant', sims: [423, 53], prog: '1STL PCM : « Décrire la dissolution d’une espèce ionique ou moléculaire en faisant intervenir les liaisons intermoléculaires entre soluté et solvant. »' },
  'tensioactif-cmc': { label: 'Tensioactif, micelles et concentration micellaire critique', sims: [146], prog: 'BTS : « Expliquer le rôle émulsifiant d’un tensioactif. » ; « Évaluer la concentration micellaire critique par conductimétrie ou par tensiométrie. »' },
  'milieux-disperses':{ label: 'Types de milieux dispersés et causes d’instabilité', sims: [237], prog: 'BTS : « Distinguer les différents types de milieux dispersés. » ; « Identifier les causes d’instabilité. »' },
  'mouillage':       { label: 'Mouillage, angle de raccordement et loi de Young-Dupré', sims: [234], prog: 'BTS : « Identifier les situations de mouillage total, mouillage partiel et non mouillage, selon la valeur de l’angle de raccordement. »' },
  'rheogramme':      { label: 'Lire un rhéogramme : comportement newtonien, pseudoplastique, thixotrope', sims: [217], prog: 'BTS : « Identifier à partir de rhéogrammes (courbe de viscosité, courbe d’écoulement) les comportements suivants des fluides : newtonien, plastique idéal, plastique non idéal, pseudoplastique, rhéoépaississant, thixotrope. »' },
  'solvants-hansen': { label: 'Choisir un solvant : paramètres de solubilité de Hansen', sims: [4], prog: 'BTS : « Exploiter un diagramme de solubilité pour formuler un mélange de solvants. »' },
  // Lot (e) : atomes, molécules, interactions ; vitesse et équilibre des réactions
  'noyau-ZAX':       { label: 'Noyau de l’atome et écriture ZAX', sims: [202], prog: '2GT : « Établir l’écriture conventionnelle d’un noyau à partir de sa composition et inversement. »' },
  'isotopes':        { label: 'Isotopes', sims: [203], prog: '2GT : « Identifier des isotopes. »' },
  'radioactivite-types':{ label: 'Types de radioactivité (α, β) et lois de conservation', sims: [184], prog: 'TG : « Utiliser des données et les lois de conservation pour écrire l’équation d’une réaction nucléaire et identifier le type de radioactivité. »' },
  'lewis-etablir':   { label: 'Établir le schéma de Lewis d’une molécule ou d’un ion', sims: [154], prog: '1G : « Établir le schéma de Lewis de molécules et d’ions mono ou polyatomiques, à partir du tableau périodique… »' },
  'ions-monoatomiques':{ label: 'Ions monoatomiques : charge d’après le tableau périodique', sims: [{ id: 57, repere: 'parcours 1, « Atomes et ions »' }], prog: '2GT : « Déterminer la charge électrique d’ions monoatomiques courants à partir du tableau périodique. »' },
  'cristal-maille':  { label: 'Réseau, nœuds, motif et maille', sims: [{ id: 74, repere: 'première étape, « Réseau, nœuds, motif et maille »' }], prog: 'BTS : « Définir les termes suivants et les reconnaître sur des schémas : réseau, nœuds, maille conventionnelle, motif. »' },
  'vitesse-volumique':{ label: 'Vitesse de disparition d’un réactif et temps de demi-réaction', sims: [{ id: 122, repere: 'parcours 1, « Vitesse volumique de disparition »' }, 424], prog: 'TG : « À partir de données expérimentales, déterminer une vitesse volumique de disparition d’un réactif, une vitesse volumique d’apparition d’un produit ou un temps de demi-réaction. » ; 1STL PCM : « Estimer un temps de demi-réaction en exploitant une courbe ou un tableau de valeurs (temps, concentration). »' },
  'facteurs-cinetiques':{ label: 'Facteurs cinétiques et catalyseur', sims: [187, { id: 424, repere: 'parcours 2, « Facteurs cinétiques et catalyse »' }], prog: 'TG : « Citer les propriétés d’un catalyseur et identifier un catalyseur à partir de données expérimentales. » ; 1STL PCM : « Définir un catalyseur et l’identifier dans une transformation chimique. »' },
  'loi-vitesse':     { label: 'Loi de vitesse d’ordre 0 et d’ordre 1, demi-réaction', sims: [{ id: 122, repere: 'parcours 2, « Demi-réaction et loi d’ordre 1 »' }, 376], prog: 'TG : « Identifier, à partir de données expérimentales, si l’évolution d’une concentration suit ou non une loi de vitesse d’ordre 1. » ; TSTL PCM : « Établir la loi d’évolution de la concentration d’une espèce en fonction du temps pour une réaction d’ordre 0 ou d’ordre 1. »' },
  'suivi-ordre':     { label: 'Suivi cinétique : déterminer l’ordre et la constante de vitesse', sims: [377], prog: 'TSTL PCM : « Déterminer l’ordre d’une réaction et la constante de vitesse en exploitant des données issues d’un suivi cinétique. »' },
  'qr-k':            { label: 'Quotient de réaction Qr, constante d’équilibre K et sens d’évolution', sims: [125], prog: 'TG : « Déterminer le sens d’évolution spontanée d’un système. »' },
  'solubilite':      { label: 'Solubilité et solution saturée', sims: [{ id: 423, repere: 'parcours 2, « Solubilité, température et pH »' }], prog: '1STL PCM : « Définir la solubilité molaire et massique d’une espèce chimique. » ; « Exploiter des données sur la solubilité pour établir qu’une solution est saturée ou non. »' },
  'ks-solubilite':   { label: 'Qr et Ks : précipité ou dissolution', sims: [309], prog: 'TSTL SPCL : « Prévoir l’apparition d’un précipité ou sa dissolution totale par comparaison de Qr et Ks. »' },
  'enthalpie-reaction':{ label: 'Enthalpie standard de réaction (loi de Hess)', sims: [380], prog: 'TSTL PCM : « Calculer une enthalpie standard de réaction à partir de données tabulées en utilisant la loi de Hess. »' },
  // Lot (f1) : mouvements, énergie, électricité
  'forces': { label: 'Modéliser une action par une force', sims: [59], prog: '2GT : « Modéliser l’action d\'un système extérieur sur le système étudié par une force. »' },
  'vitesse-vecteur': { label: 'Vecteur vitesse moyenne et variation de position', sims: [56], prog: '2GT : « Définir le vecteur vitesse moyenne d’un point. »' },
  'inertie': { label: 'Principe d’inertie', sims: [60], prog: '2GT : « Exploiter le principe d’inertie ou sa contraposée pour en déduire des informations soit sur la nature du mouvement d’un système modélisé par un point matériel, soit sur les forces. »' },
  'newton-approche': { label: 'Variation de vitesse et somme des forces', sims: [52], prog: '1G : « Utiliser la relation approchée entre la variation du vecteur vitesse d’un système modélisé par un point matériel entre deux instants voisins et la somme des forces appliquées sur celui-ci… »' },
  'champ-force': { label: 'Force et champ électrostatiques, loi de Coulomb', sims: [48], prog: '1G : « Utiliser la loi de Coulomb. »' },
  'pression': { label: 'Pression et force pressante', sims: [162], prog: '1G : « Exploiter la relation F = P.S pour déterminer la force pressante exercée par un fluide sur une surface plane S soumise à la pression P. »' },
  'statique-fluides': { label: 'Pression et profondeur : statique des fluides', sims: [163, 26], prog: '1G : « Dans le cas d’un fluide incompressible au repos, utiliser la relation fournie exprimant la loi fondamentale de la statique des fluides… » ; TSTL SPCL : « Utiliser le principe fondamental de la statique des fluides incompressibles. »' },
  'bernoulli': { label: 'Débit et relation de Bernoulli', sims: [214], prog: 'TG : « Exploiter la relation de Bernoulli, celle-ci étant fournie, pour étudier qualitativement puis quantitativement l\'écoulement d\'un fluide incompressible en régime permanent. »' },
  'debit-mv': { label: 'Débit massique et débit volumique', sims: [27], prog: 'TSTL SPCL : « Exprimer la relation entre débit massique et débit volumique. »' },
  'derive-va': { label: 'Vitesse et accélération comme dérivées', sims: [166, 264], prog: 'TG : « Définir le vecteur vitesse comme la dérivée du vecteur position par rapport au temps et le vecteur accélération comme la dérivée du vecteur vitesse par rapport au temps. » ; TSTL PCM : « Citer et exploiter la relation entre les coordonnées du vecteur vitesse et celles du vecteur accélération. »' },
  'frenet': { label: 'Repère de Frenet et mouvement circulaire', sims: [167], prog: 'TG : « Citer et exploiter les expressions des coordonnées des vecteurs vitesse et accélération dans le repère de Frenet, dans le cas d’un mouvement circulaire. »' },
  'newton': { label: 'Deuxième loi de Newton', sims: [168, 268], prog: 'TG : « Utiliser la deuxième loi de Newton dans des situations variées pour en déduire… » ; TSTL PCM : « Citer et exploiter les lois de Newton. »' },
  'travail-ec': { label: 'Travail d’une force et théorème de l’énergie cinétique', sims: [106], prog: '1G : « Énoncer et exploiter le théorème de l’énergie cinétique. »' },
  'energie-meca': { label: 'Énergie mécanique : conservation ou non', sims: [107], prog: '1G : « Identifier des situations de conservation et de non conservation de l’énergie mécanique. »' },
  'travail-poids': { label: 'Travail du poids et énergie potentielle de pesanteur', sims: [250], prog: 'TSTL PCM : « Relier le travail du poids à la variation de l’énergie potentielle de pesanteur. »' },
  'chaine-energetique': { label: 'Chaîne énergétique : formes, réservoirs, convertisseurs', sims: [233], prog: 'TSTL PCM : « Schématiser une chaîne énergétique en identifiant les formes, les réservoirs et les convertisseurs d’énergie. »' },
  'changement-etat': { label: 'Énergie échangée lors d’un changement d’état', sims: [195], prog: '2GT : « Exploiter la relation entre l’énergie transférée lors d’un changement d’état et l’énergie massique de changement d’état de l’espèce. »' },
  'enthalpie-etat': { label: 'Enthalpie de changement d’état', sims: [379], prog: 'TSTL PCM : « Définir une enthalpie de changement d’état. »' },
  'premier-principe': { label: 'Bilan d’énergie : premier principe', sims: [216], prog: 'TG : « Distinguer, dans un bilan d’énergie, le terme correspondant à la variation de l’énergie du système des termes correspondant à des transferts d’énergie entre le système et l’extérieur. »' },
  'transferts-thermiques': { label: 'Modes de transfert thermique', sims: [235], prog: 'TG : « Caractériser qualitativement les trois modes de transfert thermique : conduction, convection, rayonnement. »' },
  'rendement-conv': { label: 'Rendement d’un convertisseur', sims: [71], prog: '1G : « Définir le rendement d’un convertisseur. »' },
  'circuits': { label: 'Lois des nœuds et des mailles', sims: [68], prog: '2GT : « Exploiter la loi des mailles et la loi des nœuds dans un circuit électrique comportant au plus deux mailles. »' },
  'loi-ohm': { label: 'Loi d’Ohm et caractéristique d’un dipôle', sims: [69], prog: '2GT : « Utiliser la loi d’Ohm. »' },
  'puissance-electrique': { label: 'Puissance et énergie électriques', sims: [471], prog: '1STI2D : « Calculer la puissance moyenne et l’énergie électrique mises en jeu sur une durée donnée dans le cas d’un récepteur et d’un générateur électrique. »' },
  'debit-charges': { label: 'Intensité du courant et débit de charges', sims: [70], prog: '1G : « Relier intensité d’un courant continu et débit de charges. »' },
  'champ-magnetique': { label: 'Champ magnétique et ses sources', sims: [46], prog: 'TSTL SPCL : « Citer les sources de champ magnétique. »' },
  'moteur-pas': { label: 'Principe du moteur pas à pas', sims: [44], prog: 'TSTL SPCL : « Expliquer qualitativement le principe de fonctionnement d’un moteur pas à pas. »' },
  'filtre-passif': { label: 'Caractériser un filtre : amplification et bande passante', sims: [316], prog: 'TSTL SPCL : « Exploiter des résultats expérimentaux pour caractériser un filtre : facteur d’amplification, nature et bande passante. »' },
  'boucle-regulation': { label: 'Boucle de régulation et ses éléments', sims: [5], prog: 'TSTL SPCL : « Identifier, nommer et connaître la fonction des éléments constitutifs d\'une boucle de régulation. »' },
  'regulation-tor': { label: 'Régulation tout ou rien : un seuil, deux seuils', sims: [429], prog: 'TSTL SPCL : « Tracer et exploiter l\'évolution temporelle des grandeurs utiles pour des régulations TOR à un seuil et à deux seuils de basculement fixés. »' },
  // Lot (f2) : ondes et lumière
  'signal-periodique': { label: 'Période et fréquence d’un signal sonore', sims: [190], prog: '2GT : « Définir et déterminer la période et la fréquence d’un signal sonore notamment à partir de sa représentation temporelle. »' },
  'son-propagation': { label: 'Émission et propagation d’un son', sims: [191], prog: '2GT : « Expliquer le rôle joué par le milieu matériel dans le phénomène de propagation d’un signal sonore. »' },
  'niveau-sonore': { label: 'Niveau d’intensité sonore et dangers', sims: [192], prog: '2GT : « Exploiter une échelle de niveau d’intensité sonore et citer les dangers inhérents à l’exposition sonore. »' },
  'onde-celerite': { label: 'Célérité et retard d’une onde', sims: [150], prog: '1G : « Exploiter la relation entre la durée de propagation, la distance parcourue par une perturbation et la célérité, notamment pour localiser une source d’onde. »' },
  'onde-lambda': { label: 'Période, longueur d’onde et célérité', sims: [151], prog: '1G : « Justifier et exploiter la relation entre période, longueur d\'onde et célérité. »' },
  'attenuation': { label: 'Atténuation géométrique et par absorption', sims: [211], prog: 'TG : « Illustrer l\'atténuation géométrique et l\'atténuation par absorption. »' },
  'diffraction': { label: 'Diffraction : taille de l’ouverture et longueur d’onde', sims: [181, 83], prog: 'TG : « Exploiter la relation exprimant l’angle caractéristique de diffraction en fonction de la longueur d\'onde et de la taille de l\'ouverture. » ; TSTL SPCL : « Prévoir l’influence de la taille de l\'objet diffractant et de la longueur d’onde sur une figure de diffraction. »' },
  'interferences': { label: 'Interférences constructives et destructives', sims: [183, 84], prog: 'TG : « Établir les conditions d’interférences constructives et destructives de deux ondes issues de deux sources ponctuelles en phase dans le cas d’un milieu de propagation homogène. » ; TSTL SPCL : « Citer et exploiter les conditions d’interférences constructives et destructives entre deux ondes monochromatiques en utilisant le retard d’une onde par rapport à l’autre. »' },
  'echo': { label: 'Principe de l’échographie : durée, distance, célérité', sims: [88], prog: 'TSTL SPCL : « Exploiter la relation entre durée de propagation, distance et célérité pour décrire le principe de l’échographie. »' },
  'oscillations-libres': { label: 'Oscillations libres : régimes', sims: [321], prog: 'TSTL SPCL : « Caractériser les oscillations libres d’un système : oscillations quasi-périodiques, apériodiques, critiques. »' },
  'onde-sinus': { label: 'Onde progressive sinusoïdale : fréquence, longueur d’onde, célérité', sims: [383], prog: 'TSTL SPCL : « Exprimer la relation entre fréquence, longueur d’onde et célérité. »' },
  'stationnaire': { label: 'Onde stationnaire et onde progressive', sims: [327], prog: 'TSTL SPCL : « Distinguer une onde stationnaire d’une onde progressive. »' },
  'lentille-foyer': { label: 'Foyers d’une lentille convergente', sims: [65], prog: '2GT : « Caractériser les foyers d’une lentille mince convergente à l’aide du modèle du rayon lumineux. »' },
  'image-grandissement': { label: 'Image réelle et grandissement', sims: [199], prog: '2GT : « Définir et déterminer géométriquement un grandissement. »' },
  'lentille-conjugaison': { label: 'Relation de conjugaison d’une lentille mince', sims: [115, 414], prog: '1G : « Exploiter les relations de conjugaison et de grandissement fournies pour déterminer la position et la taille de l’image d’un objet-plan réel. » ; 1STL SPCL : « Citer et exploiter la relation de conjugaison de Descartes et une expression du grandissement pour déterminer la position et la taille d’une image à travers une lentille mince convergente. »' },
  'refraction': { label: 'Lois de Snell-Descartes', sims: [64], prog: '2GT : « Exploiter les lois de Snell-Descartes pour la réflexion et la réfraction. »' },
  'spectres': { label: 'Longueur d’onde d’un rayonnement et spectres', sims: [66], prog: '2GT : « Caractériser un rayonnement monochromatique par sa longueur d’onde dans le vide ou dans l’air. »' },
  'photon-energie': { label: 'Énergie d’un photon', sims: [164], prog: '1G : « Utiliser l’expression donnant l’énergie d’un photon. »' },
  'synthese-couleurs': { label: 'Synthèse additive et synthèse soustractive', sims: [160, 417], prog: '1G : « Choisir le modèle de la synthèse additive ou celui de la synthèse soustractive selon la situation à interpréter. »' },
  'reflexion-totale': { label: 'Réflexion totale et angle limite', sims: [334], prog: 'TSTL SPCL : « Établir et exploiter les conditions de réflexion totale. »' },
  'loupe': { label: 'Image donnée par une loupe', sims: [117], prog: 'TSTL SPCL : « Déterminer la position d’une image formée à l’aide d’une loupe par construction graphique et en utilisant la formule de conjugaison de Descartes. »' },
  'miroirs': { label: 'Miroir sphérique convergent', sims: [341], prog: 'TSTL SPCL : « Définir le foyer d’un miroir sphérique convergent. »' },
  'eclairement': { label: 'Flux et éclairement énergétiques', sims: [229], prog: 'TSTL PCM : « Citer et exploiter la relation entre le flux énergétique (en W) et l’éclairement énergétique (en W·m-²). »' },
  'photometrie': { label: 'Grandeurs énergétiques et photométriques', sims: [331], prog: 'TSTL SPCL : « Distinguer les grandeurs énergétiques (flux exprimé en W et éclairement exprimé en W·m–2) des grandeurs photométriques (flux exprimé en lumen et éclairement en lux). »' },
  'polarisation': { label: 'Polariseur et lumière polarisée', sims: [344], prog: 'TSTL SPCL : « Prévoir l’effet d’un polariseur sur la lumière naturelle et sur une onde polarisée rectilignement. »' },
};

// Simulations « pour aller plus loin » : rangées dans leur marche avec cette étiquette, jamais proposées comme prérequis.
// 25 Titrage en retour : rangée en 1G, mais le titrage indirect n'est au programme qu'en TSTL SPCL (décision de Nils, 18 déc. : on la garde, étiquetée).
export const AU_DELA = new Set([25]);

// ─── Thème principal de chaque simulation visible (brouillon claude/themes_brouillon.csv relu avec les 8 règles de la fiche) ───
// Pas de thème pour : pages de compte, jeux, simulation hors menu (435), simulations des pages COMPTE.
const PAR_THEME = {
  MES: [486, 487, 193, 194, 161, 373, 371, 78, 185, 460, 9, 16, 126, 127, 128, 398, 401, 430, 432, 433, 456, 442, 604, 606],
  ANA: [198, 2, 25, 10, 411, 413, 119, 135, 255, 256, 257, 258, 295, 297, 298, 136, 85, 3, 11, 13, 399, 431, 452, 436],
  SPE: [111, 412, 169, 170, 306, 307, 308, 12, 54, 55, 75, 76, 300, 301, 302, 303, 313, 314, 304],
  QTE: [180, 178, 179, 61, 62, 196, 1, 152, 153, 157, 420, 457],
  STR: [494, 508, 57, 58, 63, 203, 202, 154, 155, 158, 53, 421, 423, 123, 184, 310, 488, 489, 501, 73, 74],
  AB: [419, 121, 490, 510, 129, 130, 131, 134, 188, 138, 139, 141, 142, 143, 147, 148, 149],
  OX: [477, 481, 478, 479, 156, 132, 133, 292, 293, 294, 305, 350, 351, 378, 29],
  CIN: [424, 122, 125, 187, 309, 311, 312, 376, 377, 441, 443, 446, 503],
  ORG: [102, 354, 355, 356, 422, 172, 173, 210, 241, 186, 137, 145, 144, 92, 318, 319, 320, 93, 94, 95, 96, 97, 98, 99, 439, 438, 437],
  LAB: [197, 204, 109, 112, 353, 360, 361, 362, 363, 364, 365, 366, 367, 368, 369, 370, 7, 41, 42, 189, 86, 90, 434, 440, 445, 447, 455, 458],
  FOR: [4, 14, 100, 217, 218, 397, 101, 146, 220, 221, 222, 223, 224, 225, 226, 234, 237, 243, 246, 444, 448, 449, 450, 451, 453, 454],
  MEC: [468, 514, 469, 502, 470, 499, 500, 56, 59, 60, 67, 140, 48, 49, 50, 51, 52, 163, 162, 425, 426, 17, 26, 27, 28, 167, 168, 166, 213, 214, 175, 176, 177, 264, 265, 266, 267, 268, 269, 270],
  ENE: [496, 509, 495, 505, 195, 106, 107, 108, 159, 483, 504, 484, 507, 485, 71, 30, 605, 31, 32, 215, 216, 235, 467, 513, 464, 236, 242, 212, 227, 228, 231, 232, 233, 238, 244, 245, 250, 251, 260, 261, 262, 263, 89, 379, 380, 480],
  // 511 « La régulation de la glycémie » (1re STL biochimie-biologie) : rangée ici pour la boucle de régulation (capteur, consigne, rétroaction), à faire juger
  SIG: [511, 471, 472, 506, 473, 497, 515, 498, 68, 69, 70, 72, 372, 374, 462, 463, 465, 466, 375, 410, 5, 6, 8, 15, 33, 44, 45, 46, 174, 316, 317, 315, 338, 384, 429],
  OND: [491, 512, 493, 474, 482, 516, 475, 476, 191, 190, 192, 150, 151, 427, 83, 84, 114, 116, 181, 182, 183, 211, 87, 88, 91, 321, 322, 323, 327, 328, 329, 337, 339, 383],
  // 428 « Lumière : spectre électromagnétique, sources et photons » (chapitre d'ondes de 1STL PCM) : règle 4, optique et photons → Lumière
  LUM: [200, 199, 201, 64, 65, 66, 160, 164, 165, 115, 416, 417, 414, 415, 418, 428, 43, 171, 240, 117, 118, 120, 229, 230, 330, 331, 332, 333, 334, 335, 336, 340, 341, 342, 343, 344, 345, 346, 347, 348, 247, 248, 249, 299],
};

// ─── Thème secondaire (pilote seulement ; au plus un, jamais le principal) ─────
const SECOND = { 431: 'AB', 3: 'OX', 436: 'AB', 85: 'AB', 295: 'OX', 297: 'OX', 298: 'OX', 411: 'AB', 373: 'SIG', 460: 'ANA', 401: 'ANA', 442: 'ANA', 456: 'SIG' };

// ─── Prérequis directs (3 notions au plus), pilote : 34 simulations ──────────
const PRE = {
  // Chaîne du titrage
  431: ['equivalence', 'conc-molaire', 'tampon'],
  3: ['potentiometrie', 'nernst', 'courbes-iE'],
  436: ['titrage-ph', 'distribution', 'ph-log'],
  29: ['nernst'],
  85: ['equivalence', 'distribution', 'ph-log'],
  148: ['predominance', 'ph-log'],
  295: ['redox-milieu', 'equivalence', 'conc-molaire'],
  297: ['nernst', 'equivalence-redox', 'redox-milieu'],
  298: ['equivalence-redox', 'reactif-limitant', 'redox-milieu'],
  292: ['redox-base', 'pile'],
  294: ['redox-base'],
  411: ['conc-molaire', 'reactif-limitant', 'predominance'],   // pKa à la demi-équivalence : la prédominance sert plus que pH = −log
  25: ['equivalence', 'reactif-limitant'],
  2: ['conc-molaire', 'reactif-limitant', 'redox-base'],
  419: ['lewis', 'conc-molaire'],
  420: ['mole', 'conc-masse'],
  153: ['mole', 'conc-masse'],
  // Mesure et incertitudes
  193: [],
  194: ['dispersion'],
  161: ['dispersion', 'u-typeA'],
  371: ['dispersion', 'u-typeA', 'ecrire-resultat'],
  373: ['etalonnage-capteur', 'u-typeA'],
  185: ['u-typeAB-stl'],
  78: ['u-typeA', 'ecrire-resultat'],
  460: ['justesse-fidelite', 'ecrire-resultat', 'equivalence'],
  401: ['u-composee', 'etalonnage'],
  430: ['u-typeA', 'comparer-ref'],
  432: ['u-elargie', 'dispersion'],
  433: ['justesse-fidelite', 'comparer-ref'],
  9: ['justesse-fidelite', 'u-typeA'],
  16: ['comparer-ref', 'u-typeA'],
  398: ['justesse-fidelite', 'u-typeA'],
  442: ['dosage-etalonnage-bts', 'etalonnage'],
  456: ['chaine-mesure', 'etalonnage'],
  // Lot (a) : Mesure et incertitudes (plans d'expériences, BTS)
  128: ['dispersion'],
  127: ['plan-pourquoi', 'dispersion'],
  604: [],
  606: [],
  126: ['plan-pourquoi', 'plan-factoriel'],
  // Lot (a) : Doser et identifier
  198: [],   // porte d'entrée en 2de : rien à revoir avant
  10: ['conc-molaire'],
  413: ['identifier-espece'],
  452: ['identifier-espece', 'ecrire-resultat'],
  119: ['equivalence', 'ph-log', 'predominance'],
  135: ['conc-molaire', 'equivalence'],
  136: ['conductivite', 'conc-molaire', 'conc-masse'],
  255: ['conductivite', 'equivalence', 'conc-molaire'],
  256: ['conductivite', 'ph-log', 'conc-molaire'],
  257: ['conductivite', 'equivalence'],
  258: ['conductivite', 'etalonnage', 'conc-molaire'],
  11: ['etalonnage', 'conc-molaire', 'u-typeA'],
  13: ['dosage-etalonnage-bts', 'etalonnage'],
  399: ['dosage-etalonnage-bts', 'conc-molaire'],
  // Lot (b) : Quantités, solutions et réactions
  178: [],   // porte d'entrée en 2de
  179: [],
  196: [],
  180: ['mole', 'equation-reaction'],
  61: [],
  62: ['conc-masse'],
  152: ['mole'],
  1: ['mole', 'equation-reaction', 'reactif-limitant'],
  157: ['conc-molaire', 'equation-reaction'],
  457: ['conc-molaire', 'conc-masse'],
  // Lot (b) : Acides et bases
  121: ['conc-molaire', 'ph-log'],
  188: ['lewis'],
  129: ['ph-log', 'conc-molaire'],
  130: ['ph-log', 'predominance'],
  131: ['predominance', 'ph-log'],
  134: ['predominance', 'lewis'],
  138: ['ph-log', 'conc-molaire', 'ka'],
  139: ['predominance', 'ka'],
  141: ['tampon', 'predominance', 'conc-molaire'],
  142: ['predominance', 'ka', 'conc-molaire'],
  143: ['predominance', 'ka'],
  147: ['ph-log', 'conc-molaire', 'reactif-limitant'],
  149: ['tampon', 'predominance'],
  // Lot (b) : Oxydoréduction et électrochimie
  156: ['lewis'],
  132: ['redox-base', 'conc-molaire'],
  133: ['redox-base', 'pile'],
  378: ['redox-base'],
  305: ['redox-base', 'conc-molaire'],
  293: ['nernst', 'redox-milieu'],
  350: ['redox-base', 'pile'],
  351: ['redox-base', 'mole'],
  // Lot (c) : Spectroscopies et chromatographies
  12: ['ccm', 'etalonnage'], 54: ['ccm'], 55: ['ccm'],
  412: ['groupes-carac', 'etalonnage'],
  111: ['groupes-carac'],
  169: ['beer-lambert', 'etalonnage'],
  170: ['ir-bandes', 'groupes-carac'],
  306: ['groupes-carac', 'topologique'],
  307: ['beer-lambert', 'etalonnage'],
  308: ['ir-bandes', 'groupes-carac'],
  75: ['groupes-carac', 'rmn-proton'],
  76: ['rmn-proton', 'groupes-carac'],
  300: ['energie-photon'],
  301: ['energie-photon', 'beer-lambert'],
  302: ['energie-photon'],
  303: ['beer-lambert', 'energie-photon', 'mesomerie'],
  304: ['ir-bandes', 'energie-photon'],
  313: ['energie-photon', 'beer-lambert'],
  314: ['energie-photon'],
  // Lot (c) : Synthèse et séparation au laboratoire
  360: [], 361: ['securite-clp'], 362: ['securite-clp'], 363: ['securite-clp'],
  197: [], 204: ['ccm'], 112: [],
  109: ['reflux-synthese', 'ccm', 'identifier-espece'],
  365: [],
  366: ['identifier-espece'],
  367: ['identifier-espece'],
  368: ['ccm'],
  369: ['identifier-espece'],
  370: ['reactif-limitant', 'mole'],
  353: ['rendement'],
  364: ['distillation', 'extraction', 'recristallisation'],
  7: ['recristallisation'],
  41: ['distillation', 'identifier-espece'],
  42: ['distillation'],
  86: ['reflux-synthese', 'ccm', 'rendement'],
  90: ['rendement', 'reactif-limitant'],
  189: ['rendement', 'reactif-limitant'],
  434: ['distillation'], 440: ['extraction'], 445: ['distillation'], 447: ['recristallisation'],
  455: ['extraction', 'ccm'],
  458: ['protocole-synthese', 'rendement', 'securite-clp'],
  // Lot (c) : Molécules organiques et réactivité
  102: [],
  422: ['lewis'],
  354: ['groupes-carac', 'lewis'],
  355: ['groupes-carac', 'type-reaction'],
  356: ['groupes-carac', 'predominance'],
  172: ['groupes-carac'],
  173: ['groupes-carac', 'topologique'],
  210: ['type-reaction', 'groupes-carac', 'fleches-courbes'],
  241: ['type-reaction', 'topologique'],
  186: ['lewis', 'type-reaction'],
  137: ['topologique', 'groupes-carac'],
  144: ['enantiomerie', 'topologique'],
  145: ['enantiomerie', 'topologique'],
  318: ['enantiomerie'],
  319: ['lewis', 'fleches-courbes'],
  320: ['mesomerie', 'fleches-courbes'],
  92: ['fleches-courbes', 'type-reaction', 'lewis'],
  93: ['fleches-courbes', 'mesomerie'],
  94: ['fleches-courbes', 'mesomerie', 'facteurs-cinetiques'],
  95: ['fleches-courbes', 'type-reaction'],
  96: ['fleches-courbes', 'enantiomerie'],
  97: ['fleches-courbes', 'mesomerie'],
  98: ['enantiomerie', 'fleches-courbes'],
  99: ['groupes-carac', 'fleches-courbes'],
  437: ['polymere-motif'], 438: ['polymere-motif'], 439: ['polymere-motif', 'type-reaction'],  // Lot (d) : Formulation et matériaux (BTS)
  217: [], 449: [], 454: [],
  4: ['dissolution', 'polarite'],
  14: ['milieux-disperses', 'rheogramme'],
  100: ['rheogramme', 'tensioactif-cmc'],
  218: ['rheogramme'],
  397: ['rheogramme', 'milieux-disperses'],
  101: ['dissolution'],
  146: ['interactions', 'dissolution', 'conductivite'],
  220: ['predominance', 'tensioactif-cmc'],
  221: ['milieux-disperses', 'conductivite'],
  222: ['milieux-disperses', 'interactions'],
  223: ['tensioactif-cmc', 'milieux-disperses'],
  224: ['milieux-disperses', 'predominance'],
  225: ['milieux-disperses', 'tensioactif-cmc'],
  226: ['tensioactif-cmc', 'milieux-disperses'],
  234: ['interactions', 'polarite'],
  237: ['interactions', 'dissolution'],
  243: ['tensioactif-cmc', 'milieux-disperses'],
  246: ['tensioactif-cmc'],
  444: ['solvants-hansen', 'interactions'],
  448: ['mouillage', 'interactions'],
  450: ['energie-photon', 'redox-base'],
  451: ['milieux-disperses'],
  453: ['milieux-disperses', 'tensioactif-cmc'],
  // Lot (e) : atomes, molécules et interactions
  53: ['polarite', 'interactions'],
  57: [],   // porte d'entrée en 2de
  58: ['ions-monoatomiques'],
  63: ['conc-masse'],
  73: ['cristal-maille', 'mole'],
  74: ['ions-monoatomiques', 'mole'],
  123: ['noyau-ZAX', 'radioactivite-types'],
  154: ['lewis'],
  155: ['lewis-etablir'],
  158: ['polarite', 'interactions'],
  184: ['noyau-ZAX', 'isotopes'],
  202: [],   // porte d'entrée en 2de
  203: ['noyau-ZAX'],
  310: ['noyau-ZAX', 'isotopes', 'loi-vitesse'],
  421: ['lewis'],
  423: ['polarite', 'interactions'],
  // Lot (e) : vitesse et équilibre des réactions
  122: ['conc-molaire'],
  125: ['reactif-limitant', 'conc-molaire'],
  187: ['vitesse-volumique', 'beer-lambert'],
  309: ['qr-k', 'dissolution', 'solubilite'],
  311: ['ks-solubilite', 'ph-log'],
  312: ['solubilite', 'ks-solubilite'],
  376: ['vitesse-volumique'],
  377: ['loi-vitesse', 'beer-lambert'],
  424: ['conc-molaire'],
  441: ['qr-k', 'enthalpie-reaction'],
  443: ['facteurs-cinetiques'],
  446: ['suivi-ordre', 'conductivite', 'facteurs-cinetiques'],
  // Lot (f1) : mouvements, énergie, électricité
  56: [],
  59: [],
  60: ['forces', 'vitesse-vecteur'],
  67: ['forces', 'inertie'],
  140: ['vitesse-vecteur', 'forces'],
  48: ['forces'],
  49: ['forces'],
  50: ['champ-force'],
  51: [],
  52: ['vitesse-vecteur', 'inertie'],
  162: [],
  163: ['pression'],
  425: ['vitesse-vecteur'],
  426: ['forces', 'inertie'],
  166: ['vitesse-vecteur'],
  167: ['derive-va'],
  168: ['derive-va', 'newton-approche'],
  175: ['newton'],
  176: ['newton', 'champ-force'],
  177: ['newton', 'frenet', 'champ-force'],
  213: ['pression', 'statique-fluides'],
  214: ['pression', 'statique-fluides'],
  17: ['bernoulli', 'statique-fluides'],
  26: ['pression'],
  27: [],
  28: ['debit-mv'],
  264: ['vitesse-vecteur'],
  265: ['vitesse-vecteur'],
  266: ['forces'],
  267: ['champ-force'],
  268: ['forces', 'derive-va'],
  269: ['newton', 'derive-va'],
  270: ['newton'],
  195: [],
  71: ['loi-ohm'],
  106: ['forces'],
  107: ['travail-ec'],
  108: ['energie-meca'],
  159: ['lewis', 'equation-reaction'],
  212: ['premier-principe'],
  215: ['pression'],
  216: ['energie-meca'],
  235: ['premier-principe'],
  236: ['transferts-thermiques'],
  242: ['photon-energie', 'rendement-conv'],
  30: ['transferts-thermiques'],
  31: ['transferts-thermiques'],
  32: ['transferts-thermiques'],
  605: ['transferts-thermiques'],
  89: ['premier-principe', 'transferts-thermiques'],
  227: ['loi-ohm'],
  228: ['rendement-conv'],
  231: ['loi-ohm'],
  232: ['loi-ohm'],
  233: [],
  238: ['chaine-energetique'],
  244: ['chaine-energetique'],
  245: ['chaine-energetique'],
  250: ['forces', 'travail-ec'],
  251: ['travail-poids', 'energie-meca'],
  260: ['travail-ec'],
  261: ['energie-meca', 'travail-poids'],
  262: ['energie-meca', 'travail-poids'],
  263: ['energie-meca', 'travail-poids'],
  379: ['changement-etat'],
  380: ['equation-reaction', 'enthalpie-etat'],
  68: [],
  69: ['circuits'],
  70: ['circuits'],
  72: ['loi-ohm'],
  372: ['etalonnage-capteur'],
  374: ['etalonnage-capteur'],
  462: [],
  463: [],
  465: [],
  466: [],
  468: [],   // 1re STI2D : porte d’entrée
  469: [],   // 1re STI2D : porte d’entrée
  471: [],   // 1re STI2D : porte d’entrée
  472: ['puissance-electrique', 'loi-ohm'],
  474: [],   // Tle STI2D : porte d’entrée
  475: [],   // Tle STI2D : porte d’entrée
  491: [],   // 1re STI2D : porte d’entrée, T, λ et c sont définis dans la simulation
  493: [],   // 1re STI2D : porte d’entrée, c, λ et f sont définis dans la simulation
  496: [],   // Tle STI2D : porte d’entrée
  497: [],   // Tle STI2D : porte d’entrée
  498: [],   // Tle STI2D : porte d’entrée
  499: [],   // Tle STI2D : porte d’entrée
  500: [],   // Tle STI2D : porte d’entrée
  502: [],   // 1re STI2D : porte d’entrée, force et énergie élastiques définies dans la simulation
  516: [],   // STI2D : porte d’entrée
  515: [],   // STI2D : porte d’entrée
  514: [],   // STI2D : porte d’entrée
  513: [],   // STI2D : porte d’entrée
  512: [],   // STI2D : porte d’entrée
  510: [],   // STI2D : porte d’entrée
  509: [],   // STI2D : porte d’entrée
  508: [],   // STI2D : porte d’entrée
  507: [],   // STI2D : porte d’entrée
  506: [],   // STI2D : porte d’entrée
  505: [],   // STI2D : porte d’entrée
  504: [],   // STI2D : porte d’entrée
  503: [],   // 1re STL biochimie-biologie (en préparation) : porte d’entrée, tout est défini dans la simulation
  511: [],   // 1re STL biochimie-biologie (en préparation) : porte d’entrée, tout est défini dans la simulation
  501: [],   // Tle STI2D : porte d’entrée, liaisons hydrogène et diagramme définis dans la simulation
  495: [],   // 1re STI2D : porte d’entrée
  494: [],   // 1re STI2D : porte d’entrée, les grandeurs sont définies dans la simulation
  483: ['mole'],   // 1re STI2D : l’équation s’ajuste dans la simulation, avec les molécules
  486: [],   // 1re STI2D : porte d’entrée
  487: [],   // Tle STI2D : porte d’entrée, les notions sont définies dans la simulation
  485: [],   // Tle STI2D : porte d'entrée, le photon et le rendement sont définis dans la simulation
  484: [],   // 1re STI2D : porte d'entrée, l'irradiance est définie dans la simulation
  488: [],   // Tle STI2D : porte d'entrée, activité et demi-vie sont définies dans la simulation
  489: [],   // Tle STI2D : porte d'entrée, fission, fusion et défaut de masse sont définis dans la simulation
  490: [],   // Tle STI2D : porte d'entrée, pH et couples acide/base sont définis dans la simulation
  482: [],   // Tle STI2D : porte d’entrée ; λ = c / f est rappelée dans la simulation
  480: [],   // Tle STI2D
  479: ['pile-sti', 'mole'],   // Tle STI2D
  478: ['pile-sti', 'mole'],   // Tle STI2D
  481: ['pile-sti'],   // 1re STI2D
  477: [],   // 1re STI2D : porte d’entrée
  476: [],   // Tle STI2D : les décibels sont rappelés dans la simulation
  473: ['puissance-electrique'],   // Tle STI2D
  470: [],   // Tle STI2D : porte d’entrée
  467: [],   // 1re STI2D : porte d’entrée du thème pour ce niveau
  464: [],   // Tle STI2D (en préparation) : porte d’entrée du thème pour ce niveau, pas de prérequis tant que la 1re STI2D n’a pas de simulation
  375: ['chaine-mesure'],
  410: ['loi-ohm', 'circuits'],
  15: ['chaine-mesure'],
  33: ['etalonnage-capteur'],
  8: ['etalonnage-capteur'],
  44: ['champ-magnetique'],
  45: ['moteur-pas'],
  46: [],
  174: ['debit-charges', 'loi-ohm'],
  315: ['chaine-mesure', 'loi-ohm'],
  316: ['loi-ohm', 'circuits'],
  317: ['filtre-passif'],
  338: ['chaine-mesure'],
  5: [],
  6: ['boucle-regulation'],
  429: ['boucle-regulation'],
  384: ['boucle-regulation', 'regulation-tor'],
  // Lot (f2) : ondes et lumière
  190: [],
  191: [],
  192: [],
  150: ['son-propagation'],
  151: ['signal-periodique', 'onde-celerite'],
  427: ['signal-periodique'],
  211: ['niveau-sonore'],
  181: ['onde-lambda'],
  182: ['onde-lambda', 'interferences'],
  183: ['onde-lambda'],
  116: ['onde-lambda', 'onde-celerite'],
  114: ['onde-lambda'],
  83: ['onde-lambda'],
  84: ['onde-lambda', 'diffraction'],
  87: ['onde-lambda', 'niveau-sonore'],
  88: ['onde-celerite', 'onde-lambda'],
  91: ['echo'],
  321: ['signal-periodique'],
  322: ['oscillations-libres'],
  323: ['oscillations-libres'],
  327: ['onde-sinus'],
  328: ['stationnaire'],
  329: ['stationnaire'],
  383: ['onde-lambda'],
  337: ['attenuation'],
  339: ['filtre-passif', 'onde-sinus'],
  64: [],
  65: [],
  66: [],
  199: ['lentille-foyer'],
  200: ['lentille-foyer'],
  201: ['refraction'],
  115: ['lentille-foyer', 'image-grandissement'],
  160: ['spectres'],
  164: ['spectres', 'onde-lambda'],
  165: ['photon-energie', 'spectres'],
  414: ['lentille-foyer', 'image-grandissement'],
  415: ['lentille-conjugaison'],
  416: ['lentille-conjugaison'],
  417: ['spectres'],
  418: [],
  428: ['spectres'],
  171: ['lentille-conjugaison'],
  240: ['photon-energie'],
  43: ['refraction'],
  334: ['refraction'],
  335: ['reflexion-totale'],
  336: ['refraction'],
  340: ['reflexion-totale'],
  117: ['lentille-conjugaison'],
  118: ['lentille-conjugaison', 'loupe'],
  120: ['lentille-conjugaison', 'loupe'],
  341: ['refraction'],
  342: ['miroirs', 'lentille-conjugaison'],
  343: ['diffraction'],
  229: [],
  230: ['eclairement'],
  331: ['eclairement'],
  332: ['photometrie'],
  330: ['spectres', 'photon-energie'],
  333: ['onde-lambda', 'photon-energie'],
  344: [],
  345: ['polarisation'],
  346: ['interferences'],
  347: ['diffraction'],
  348: ['diffraction', 'interferences'],
  247: ['synthese-couleurs'],
  248: ['synthese-couleurs'],
  249: ['synthese-couleurs', 'spectres'],
  299: ['synthese-couleurs'],
};

// FICHES : { [idSim]: { theme, second?, pre? } } ; pre absent = prérequis pas encore remplis (le thème est rempli au fil des lots)
export const FICHES = (() => {
  const f = {};
  for (const [theme, ids] of Object.entries(PAR_THEME)) for (const id of ids) f[id] = { theme };
  for (const [id, t] of Object.entries(SECOND)) if (f[id]) f[id].second = t;
  for (const [id, p] of Object.entries(PRE)) if (f[id]) f[id].pre = p;
  return f;
})();

// ─── Fonctions pures (le site et le contrôle les partagent) ────────────────
export const idDe = x => (typeof x === 'number' ? x : x.id);
export const repereDe = x => (typeof x === 'number' ? '' : x.repere || '');

// Ordre « naturel » d'une simulation : celui des chapitres du site (premier chapitre qui la contient)
export const ORDRE = (() => {
  const o = {}; let i = 0;
  for (const c of CHAPITRES) for (const id of c.sims) if (!(id in o)) o[id] = i++;
  return o;
})();

// Simulations affichables dans un thème : celles dont c'est le thème principal ou secondaire
export const simsDuTheme = theme => Object.entries(FICHES).filter(([id, f]) => (f.theme === theme || f.second === theme) && !simRefusee(id, false)).map(([id]) => Number(id));   // niveau en préparation : caché (src/niveauxBrouillon.js)
export const nbSimsDuTheme = theme => simsDuTheme(theme).length;

// niveaux : { [idSim]: '2GT' | '1G' | … | 'BTS' | 'OUTIL' }
const rangDe = (id, niveaux) => RANG[niveaux[id]] ?? 99;

// Prérequis d'une simulation, notion par notion, avec les liens « Revoir » qui s'affichent (niveau inférieur ou égal, jamais elle-même, jamais « pour aller plus loin »)
export function prerequisDe(id, niveaux) {
  const f = FICHES[id];
  if (!f || !f.pre) return [];
  return f.pre.map(cle => {
    const n = NOTIONS[cle];
    if (!n) return null;
    const liens = n.sims.map(s => ({ id: idDe(s), repere: repereDe(s) }))
      .filter(l => l.id !== Number(id) && !AU_DELA.has(l.id) && rangDe(l.id, niveaux) <= rangDe(id, niveaux));
    return { cle, label: n.label, prog: n.prog, liens };
  }).filter(Boolean);
}

// « Et ensuite ? » : jusqu'à 3 simulations d'un niveau STRICTEMENT supérieur qui s'appuient sur celle-ci, calculées à l'envers depuis les prérequis.
// Les plus proches d'abord (niveau, puis ordre des chapitres).
export function ensuiteDe(id, niveaux, max = 3) {
  const r = rangDe(id, niveaux), res = [];
  for (const [b, f] of Object.entries(FICHES)) {
    if (!f.pre || rangDe(b, niveaux) <= r) continue;
    if (f.pre.some(k => (NOTIONS[k]?.sims || []).some(s => idDe(s) === Number(id)))) res.push(Number(b));
  }
  res.sort((a, b) => rangDe(a, niveaux) - rangDe(b, niveaux) || (ORDRE[a] ?? 1e6) - (ORDRE[b] ?? 1e6) || a - b);
  return res.slice(0, max);
}

// Liste ordonnée d'une marche : d'abord les prérequis (tri par la chaîne de « pre »), puis l'ordre des chapitres
export function ordreMarche(ids, niveaux) {
  const base = [...ids].sort((a, b) => (ORDRE[a] ?? 1e6) - (ORDRE[b] ?? 1e6) || a - b);
  const dans = new Set(base), vus = new Set(), sortie = [];
  const visiter = id => {
    if (vus.has(id)) return;
    vus.add(id);
    for (const p of prerequisDe(id, niveaux)) for (const l of p.liens) if (dans.has(l.id)) visiter(l.id);
    sortie.push(id);
  };
  base.forEach(visiter);
  return sortie;
}

// Toutes les simulations visibles du site (celles des chapitres, hors menu exclues) : ce qui doit avoir un thème
export const SIMS_VISIBLES = (() => {
  const s = new Set();
  for (const c of CHAPITRES) for (const id of c.sims) if (!SIMS_HORS_MENU.has(id)) s.add(id);
  return s;
})();

// Mémoire des cases « Je sais le faire » : par notion (une notion sue l'est partout), sur l'appareil seulement
const CLE_JE_SAIS = 'themes-je-sais-v1', CLE_MARCHE = 'themes-marche-v1';
export function lireJeSais() {
  try { const v = JSON.parse(window.localStorage.getItem(CLE_JE_SAIS) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export function ecrireJeSais(v) { try { window.localStorage.setItem(CLE_JE_SAIS, JSON.stringify(v)); } catch { /* navigation privée : rien ne plante */ } }
export function lireMarche() {
  try { const m = window.localStorage.getItem(CLE_MARCHE); return MARCHES.some(x => x.id === m) ? m : ''; } catch { return ''; }
}
export function ecrireMarche(m) { try { if (m) window.localStorage.setItem(CLE_MARCHE, m); else window.localStorage.removeItem(CLE_MARCHE); } catch { /* ignoré */ } }
// Combien de notions restent à vérifier pour une simulation (celles qui ont encore au moins un lien et qui ne sont pas cochées « Je sais »)
export function nbAVerifier(id, niveaux, jeSais) {
  return prerequisDe(id, niveaux).filter(p => p.liens.length && !jeSais[p.cle]).length;
}
