// ═══════════════════════════════════════════════════════════════════════════
//  BANQUE DE QUESTIONS EN DIRECT (onglet « Questions en direct » du suivi professeur, bouton « Piocher dans la banque »).
//  Questions COURTES et AUTONOMES (lisibles au tableau, sans schéma ni simulation), un chapitre du menu = une série.
//  Chaque question est rattachée à une capacité exigible du programme (texte du programme dans programmes/…) et vise une
//  conception erronée courante : chaque mauvaise proposition correspond à une erreur réelle, expliquée dans le corrigé.
//  Écriture des formules : voir TexteDirect.jsx (indices _, fractions \frac{}{}, vecteurs \vec{}) ; unités en caractères Unicode.
//  Chaque réponse numérique porte une fonction « calcul » : le test directBanque.test.mjs la recalcule et la compare à la valeur
//  attendue (jamais de valeur écrite « de mémoire »). Conventions du site : g = 9,81 N·kg⁻¹ ; ρ_eau = 1 000 kg·m⁻³.
//  Les hypothèses (fluide incompressible, parfait…) sont dites dans l'énoncé ou le corrigé.
// ═══════════════════════════════════════════════════════════════════════════
import { melanger } from './directCalculs.js';

const pi = Math.PI, g = 9.81, rho = 1000;
// Question à choix : bonne = indice de la bonne proposition (l'ordre est mélangé à l'ajout, sauf fixe: true)
const qcm = (id, cap, niv, enonce, choix, bonne, explication, extra = {}) => ({ id, cap, niv, type: 'qcm', enonce, choix, bonne, explication, ...extra });
// Question numérique : calcul() recalcule la valeur attendue (testé) ; tol = tolérance relative en %
const num = (id, cap, niv, enonce, unite, calcul, attendue, explication, tol = 2, extra = {}) => ({ id, cap, niv, type: 'num', enonce, unite, calcul, attendue, tol_rel: tol / 100, explication, ...extra });

// ── TSTL SPCL · Systèmes et procédés · Transport des fluides (programme_SPCL_TSTL, « Transport et transformation des flux de matière ») ──
// Sous-thèmes du chapitre (filtre de la banque) ; chaque capacité porte en 3e position la clé de son sous-thème de filtre et en 4e position l'identifiant du sous-thème du site (src/sousThemes.js) : c'est lui qui sert aux conseils « à retravailler »
export const THEMES_FLUIDES = [['debits', 'Débits'], ['pression', 'Pression et statique des fluides'], ['bernoulli', 'Bernoulli et effet Venturi'], ['pertes', 'Pertes de charge'], ['pompe', 'Pompe : rôle, puissance, rendement']];
export const CAPACITES_FLUIDES = [
  ['debit-masse', 'Exprimer la relation entre débit massique et débit volumique.', 'debits', 'debit'],
  ['debit-vitesse', 'Exprimer la relation entre le débit volumique d’un fluide et sa vitesse d’écoulement.', 'debits', 'conservation'],
  ['conservation', 'Exploiter la conservation du débit pour des écoulements permanents incompressibles.', 'debits', 'conservation'],
  ['force', 'Exploiter la relation entre la force de pression, la pression et la surface.', 'pression', 'statique'],
  ['statique', 'Utiliser le principe fondamental de la statique des fluides incompressibles.', 'pression', 'statique'],
  ['mesure', 'Capacité expérimentale : mesurer une pression.', 'pression', 'mesure'],
  ['bernoulli', 'Exploiter le théorème de Bernoulli pour un fluide incompressible.', 'bernoulli', 'bernoulli'],
  ['venturi', 'Expliquer l’effet Venturi et citer des applications.', 'bernoulli', 'bernoulli'],
  ['bernoulli-pertes', 'Exploiter le théorème de Bernoulli avec pertes de charges.', 'pertes', 'pertes'],
  ['pertes-docs', 'Étudier les pertes d’énergie dans un circuit hydraulique et mettre en évidence l’influence de quelques paramètres : vitesse d’écoulement, longueur et section de la canalisation, singularités.', 'pertes', 'pertes'],
  ['pompe-role', 'Expliquer le rôle d’une pompe.', 'pompe', 'pompe'],
  ['bernoulli-pompe', 'Exploiter le théorème de Bernoulli avec une pompe.', 'pompe', 'pompe'],
  ['puissance', 'Définir et exploiter l’expression de la puissance utile (puissance hydraulique) et absorbée.', 'pompe', 'pompe'],
  ['rendement', 'Définir et évaluer le rendement d’une pompe, la puissance électrique absorbée étant fournie.', 'pompe', 'pompe'],
];

const QUESTIONS_FLUIDES = [
  num('flu-qm', 'debit-masse', 1, 'Une pompe débite 36 m³·h⁻¹ d’eau (ρ = 1 000 kg·m⁻³).\nOn donne : q_m = ρ·q_V.\nCalcule le débit massique q_m.', 'kg·s⁻¹',
    () => (36 / 3600) * rho, 10,
    'Relation : q_m = ρ·q_V\nConversion : q_V = 36 ÷ 3 600 = 0,010 m³·s⁻¹\nCalcul : q_m = 1 000 × 0,010 = 10 kg·s⁻¹\nErreurs fréquentes : oublier de convertir les heures en secondes (36 000 kg·s⁻¹) ou oublier ρ (0,010 kg·s⁻¹).'),
  num('flu-qv-v', 'debit-vitesse', 1, 'L’eau circule à 1,5 m·s⁻¹ dans une conduite de diamètre intérieur 50 mm.\nOn donne : q_V = v·S, avec S = \\frac{π·d²}{4}.\nCalcule le débit volumique q_V.', 'L·s⁻¹',
    () => pi * 0.05 ** 2 / 4 * 1.5 * 1000, 2.95,
    'Section : S = \\frac{π × 0,050²}{4} = 1,96×10⁻³ m²\nDébit : q_V = 1,5 × 1,96×10⁻³ = 2,95×10⁻³ m³·s⁻¹ = 2,95 L·s⁻¹\nErreurs fréquentes : prendre le diamètre pour le rayon (S quatre fois trop grande) ou oublier de convertir les mm en m.'),
  qcm('flu-conserv', 'conservation', 2, 'Un fluide incompressible s’écoule en régime permanent : le débit volumique q_V = v·S se conserve, avec S = \\frac{π·d²}{4}.\nLa conduite passe d’un diamètre de 80 mm à un diamètre de 40 mm. La vitesse dans la partie large est 0,50 m·s⁻¹.\nQuelle est la vitesse dans la partie rétrécie ?',
    ['0,125 m·s⁻¹', '0,25 m·s⁻¹', '1,0 m·s⁻¹', '2,0 m·s⁻¹'], 3,
    'Conservation du débit : v₁·S₁ = v₂·S₂\nS est proportionnelle à d² : v₂ = v₁ × (\\frac{d₁}{d₂})² = 0,50 × 2² = 2,0 m·s⁻¹\nSi vous avez trouvé 1,0 m·s⁻¹ : le rapport des diamètres a été utilisé au lieu du rapport des sections.\nSi vous avez trouvé 0,25 ou 0,125 m·s⁻¹ : le rapport est inversé (dans un rétrécissement, l’eau va plus vite).', { figure: 'conservation' }),
  qcm('flu-force', 'force', 1, 'Un liquide au repos est au contact d’une paroi plane. La force pressante \\vec{F} qu’il exerce sur la paroi est :',
    ['parallèle à la paroi', 'perpendiculaire à la paroi, dirigée vers la paroi', 'perpendiculaire à la paroi, dirigée vers le liquide', 'toujours verticale, dirigée vers le bas'], 1,
    'La force pressante est perpendiculaire à la paroi et dirigée du fluide vers la paroi : le fluide pousse la paroi.\nSa norme vaut F = P·S.\nElle n’est verticale que si la paroi est horizontale.'),
  qcm('flu-vases', 'statique', 2, 'Trois récipients de formes différentes sont remplis du même liquide jusqu’à la même hauteur h, posés sur une table, le liquide étant au repos.\nComment se compare la pression au fond (points A, B et C) ?',
    ['Plus grande dans le récipient qui contient le plus de liquide', 'Plus grande dans le récipient le plus étroit', 'La même dans les trois récipients', 'Plus petite dans le récipient évasé'], 2,
    'Pour un liquide incompressible au repos : P_fond = P_atm + ρ·g·h\nLa pression ne dépend que de la profondeur h (et de ρ), pas de la forme du récipient ni de la quantité de liquide.\nEn revanche, la force pressante F = P·S sur le fond dépend de la surface du fond.', { figure: 'vases' }),
  qcm('flu-manometre', 'mesure', 1, 'Un manomètre placé sur un circuit d’eau indique 2,0 bar : c’est une pression relative, mesurée par rapport à la pression atmosphérique (P_atm ≈ 1,0 bar).\nOn donne : P_abs = P_rel + P_atm.\nQuelle est la pression absolue dans le circuit ?',
    ['−1,0 bar', '1,0 bar', '2,0 bar', '3,0 bar'], 3,
    'P_abs = P_rel + P_atm = 2,0 + 1,0 = 3,0 bar\nLe manomètre « oublie » la pression atmosphérique.\nSi vous avez trouvé 2,0 bar : pression relative et pression absolue ont été confondues.\nSi vous avez trouvé −1,0 bar : la soustraction est à l’envers.'),
  num('flu-pabs', 'statique', 2, 'Une cuve ouverte contient de l’eau sur une hauteur de 4,0 m (ρ = 1 000 kg·m⁻³ ; g = 9,81 N·kg⁻¹ ; P_atm = 1,0×10⁵ Pa).\nOn donne : P_A = P_atm + ρ·g·h.\nCalcule la pression absolue au fond de la cuve.', 'bar',
    () => (1e5 + rho * g * 4.0) / 1e5, 1.39,
    'Eau incompressible au repos : P_A = P_atm + ρ·g·h\nCalcul : 1,0×10⁵ + 1 000 × 9,81 × 4,0 = 1,39×10⁵ Pa = 1,39 bar\nErreurs fréquentes : oublier P_atm (0,39 bar, c’est la surpression) ou ne pas convertir les pascals en bars.', 1, { figure: 'cuve' }),
  qcm('flu-bernoulli-termes', 'bernoulli', 1, 'Pour un fluide parfait incompressible en régime permanent, le théorème de Bernoulli s’écrit : P + ρ·g·z + ½·ρ·v² = constante.\nQue représente le terme ½·ρ·v² ?',
    ['Une pression liée à la vitesse du fluide (pression cinétique)', 'La pression due à la hauteur de fluide', 'Les pertes de charge', 'La pression fournie par une pompe'], 0,
    'Chaque terme de la relation est une pression (en Pa) :\n• P : pression statique\n• ρ·g·z : pression liée à l’altitude\n• ½·ρ·v² : pression cinétique, liée à la vitesse\nLes pertes de charge et la pompe s’ajoutent à cette relation ; elles n’y figurent pas pour un fluide parfait sans pompe.'),
  qcm('flu-venturi-p', 'venturi', 2, 'De l’eau s’écoule dans un tube de Venturi horizontal, fluide parfait (sans pertes de charge).\nOù la pression est-elle la plus faible : au point 1, au point 2 ou au point 3 ?',
    ['Au point 1, à l’entrée', 'Au point 2, au col', 'Au point 3, à la sortie', 'Elle est identique en 1, 2 et 3'], 1,
    'Le débit se conserve : la vitesse est maximale au col.\nConduite horizontale : P + ½·ρ·v² = constante, donc la pression est minimale là où la vitesse est maximale.\nSans pertes, la pression retrouve sa valeur d’entrée à la sortie ; avec des pertes de charge, elle reste un peu plus basse.', { figure: 'venturi' }),
  qcm('flu-venturi-app', 'venturi', 2, 'Laquelle de ces applications utilise l’effet Venturi ?',
    ['Un manomètre à tube en U', 'Une trompe à eau qui aspire l’air', 'Des vases communicants', 'Un baromètre à mercure'], 1,
    'Dans une trompe à eau, le jet est accéléré dans un rétrécissement : la pression y devient très basse et aspire l’air.\nAutres applications : débitmètre à col, carburateur, pulvérisateur.\nLes trois autres reposent sur la statique des fluides (fluide au repos), pas sur une variation de vitesse.'),
  num('flu-venturi-dp', 'bernoulli', 2, 'De l’eau (ρ = 1 000 kg·m⁻³) s’écoule dans un tube de Venturi horizontal, fluide parfait. La vitesse est 1,0 m·s⁻¹ au point 1 (partie large) et 4,0 m·s⁻¹ au point 2 (col).\nOn donne : P₁ + ½·ρ·v₁² = P₂ + ½·ρ·v₂².\nCalcule la baisse de pression P₁ − P₂ entre 1 et 2.', 'Pa',
    () => 0.5 * rho * (4 ** 2 - 1 ** 2), 7500,
    'Relation : P₁ − P₂ = ½·ρ·(v₂² − v₁²)\nCalcul : ½ × 1 000 × (4,0² − 1,0²) = 500 × 15 = 7 500 Pa = 0,075 bar\nErreurs fréquentes : oublier le ½, ou oublier de retrancher v₁² (8 000 Pa).', 2, { figure: 'venturi' }),
  qcm('flu-pertes-param', 'pertes-docs', 2, 'Dans un circuit hydraulique, à débit identique, laquelle de ces modifications diminue les pertes de charge ?',
    ['Allonger la canalisation', 'Remplacer la canalisation par une canalisation de plus petit diamètre', 'Remplacer la canalisation par une canalisation de plus grand diamètre', 'Ajouter des coudes et des vannes'], 2,
    'À débit identique, un plus grand diamètre réduit la vitesse d’écoulement, et les pertes de charge diminuent fortement.\nElles augmentent avec la longueur de la canalisation, avec la vitesse (donc avec un diamètre plus petit) et avec le nombre de singularités (coudes, vannes, rétrécissements).'),
  qcm('flu-vanne', 'pertes-docs', 2, 'Une vanne à demi fermée est placée dans une conduite horizontale de diamètre constant où l’eau s’écoule.\nComment se compare la pression au point B (juste en aval) à celle du point A (juste en amont) ?',
    ['Plus élevée', 'Égale', 'Plus faible', 'On ne peut pas savoir'], 2,
    'La vitesse et l’altitude sont les mêmes en A et en B, mais la vanne crée une perte de charge singulière : P_B = P_A − ΔP_{charge}\nLa pression en aval est donc plus faible.\nFermer la vanne fait monter la pression en amont, pas en aval.', { figure: 'vanne' }),
  num('flu-verticale', 'bernoulli-pertes', 3, 'De l’eau (ρ = 1 000 kg·m⁻³ ; g = 9,81 N·kg⁻¹) monte dans une conduite verticale de diamètre constant, du point 1 au point 2. Les pertes de charge entre 1 et 2 valent 0,30 bar.\nOn donne : P₂ = P₁ − ρ·g·(z₂ − z₁) − ΔP_{charge}.\nCalcule la pression P₂.', 'bar',
    () => (4.0e5 - rho * g * 15 - 0.30e5) / 1e5, 2.23,
    'Relation : P₂ = P₁ − ρ·g·(z₂ − z₁) − ΔP_{charge}\nCalcul : 4,0×10⁵ − 1 000 × 9,81 × 15 − 0,30×10⁵ = 2,23×10⁵ Pa = 2,23 bar\nErreurs fréquentes : oublier le terme d’altitude (3,7 bar) ou ajouter les pertes de charge au lieu de les retrancher.', 2, { figure: 'conduite-verticale' }),
  qcm('flu-pompe-role', 'pompe-role', 1, 'Quel est le rôle d’une pompe dans un circuit hydraulique ?',
    ['Fournir de l’énergie au fluide, ce qui augmente sa pression', 'Supprimer les pertes de charge du circuit', 'Rendre le fluide incompressible', 'Mesurer le débit du fluide'], 0,
    'Une pompe transforme l’énergie électrique de son moteur en énergie transmise au fluide (augmentation de pression).\nElle compense les pertes de charge et permet de faire monter le fluide, mais elle ne les supprime pas.'),
  num('flu-pompe-dp', 'bernoulli-pompe', 3, 'Une pompe envoie de l’eau d’un réservoir A vers un réservoir B situé 12 m plus haut, tous deux ouverts à l’air libre. On néglige les pertes de charge et les vitesses (ρ = 1 000 kg·m⁻³ ; g = 9,81 N·kg⁻¹).\nOn donne : P_A + ρ·g·z_A + ΔP_{pompe} = P_B + ρ·g·z_B.\nQuelle surpression ΔP_{pompe} la pompe doit-elle fournir ?', 'bar',
    () => rho * g * 12 / 1e5, 1.18,
    'Les deux réservoirs sont ouverts : P_A = P_B = P_atm, ces termes s’annulent.\nIl reste : ΔP_{pompe} = ρ·g·(z_B − z_A)\nCalcul : 1 000 × 9,81 × 12 = 1,18×10⁵ Pa = 1,18 bar\nAvec des pertes de charge, la pompe devrait fournir davantage.', 3, { figure: 'pompe-reservoirs' }),
  num('flu-phyd', 'puissance', 2, 'Une pompe fait circuler de l’eau avec un débit volumique de 36 m³·h⁻¹ et augmente sa pression de 1,5 bar.\nOn donne : P_{hyd} = q_V·ΔP.\nCalcule la puissance hydraulique (utile) fournie au fluide.', 'W',
    () => (36 / 3600) * 1.5e5, 1500,
    'Relation : P_{hyd} = q_V·ΔP\nConversions : q_V = 36 ÷ 3 600 = 0,010 m³·s⁻¹ ; ΔP = 1,5×10⁵ Pa\nCalcul : 0,010 × 1,5×10⁵ = 1 500 W\nErreur fréquente : garder le débit en m³·h⁻¹ ou la pression en bar.'),
  qcm('flu-rendement-sens', 'rendement', 2, 'Le rendement d’une pompe est η = 0,60. Quelle affirmation est correcte ?',
    ['La puissance hydraulique fournie au fluide vaut 60 % de la puissance électrique absorbée', 'La puissance électrique absorbée vaut 60 % de la puissance hydraulique', 'La pompe perd 60 % de l’eau qu’elle aspire', 'La puissance hydraulique est supérieure à la puissance absorbée'], 0,
    'η = \\frac{P_{hyd}}{P_{abs}} est inférieur à 1 : la puissance utile (hydraulique) est une fraction de la puissance absorbée.\nLe reste (40 %) est perdu (frottements, effet Joule…).\nLe rendement ne concerne pas le volume d’eau, qui est entièrement refoulé.'),
  num('flu-pabs-eta', 'rendement', 2, 'Une pompe fournit à l’eau une puissance hydraulique de 1 500 W. Son rendement est η = 0,60.\nOn donne : η = \\frac{P_{hyd}}{P_{abs}}.\nCalcule la puissance électrique qu’elle absorbe.', 'W',
    () => 1500 / 0.60, 2500,
    'Relation : P_{abs} = \\frac{P_{hyd}}{η}\nCalcul : \\frac{1 500}{0,60} = 2 500 W\nLa pompe absorbe plus qu’elle ne fournit : on divise par η, on ne multiplie pas.'),
];

// ── TSTL SPCL · Systèmes et procédés · Contrôle des systèmes (programme_SPCL_TSTL : « Contrôle des systèmes », « Contrôler une position », moteur pas à pas, microcontrôleur) ──
export const THEMES_CONTROLE = [['utilite', 'Pourquoi contrôler un système ?'], ['champ', 'Champ magnétique'], ['pas', 'Moteur pas à pas'], ['micro', 'Microcontrôleur : sorties et seuils']];
export const CAPACITES_CONTROLE = [
  ['necessite', 'Exploiter des documents permettant de justifier l’avantage et la nécessité de contrôler un système ou un procédé.', 'utilite', 'necessite'],
  ['sources-champ', 'Citer les sources de champ magnétique.', 'champ', 'champ'],
  ['ordres-champ', 'Citer quelques ordres de grandeur de la valeur du champ magnétique.', 'champ', 'champ'],
  ['carac-champ', 'Capacité expérimentale : mettre en évidence l’existence du champ magnétique et déterminer ses caractéristiques (valeur, sens et direction).', 'champ', 'boussole'],
  ['pas-principe', 'Expliquer qualitativement le principe de fonctionnement d’un moteur pas à pas.', 'pas', 'pas-principe'],
  ['pas-programme', 'Capacité expérimentale : modifier un programme pour piloter un moteur pas à pas à l’aide d’un microcontrôleur.', 'pas', 'pas-vitesse'],
  ['micro-commande', 'Capacité expérimentale : compléter le programme d’un microcontrôleur pour piloter un organe de commande.', 'micro', 'micro'],
  ['micro-seuil', 'Capacité expérimentale : concevoir et réaliser, à l’aide d’un microcontrôleur, un système de détection qui déclenche un signal d’avertissement ou de commande lorsque la valeur d’une grandeur mesurée atteint un seuil programmable.', 'micro', 'micro'],
];
const QUESTIONS_CONTROLE = [
  qcm('ctl-necessite', 'necessite', 1, 'Dans un incubateur, on veut garder la température à 37 °C. À quoi sert le contrôle (la régulation) de la température ?',
    ['Maintenir la température proche de la valeur voulue', 'Supprimer toutes les perturbations extérieures de la pièce', 'Mesurer la température avec plus de précision qu’un thermomètre', 'Éviter d’avoir besoin d’un capteur de température dans l’incubateur'], 0,
    'Contrôler un système, c’est comparer la grandeur à la valeur voulue (la consigne) et agir pour corriger l’écart.\nLes perturbations existent toujours : on ne les supprime pas, on les compense.\nErreurs fréquentes : confondre contrôle et mesure (le capteur mesure, le contrôle agit), ou croire qu’on peut se passer de capteur : sans mesure, on ne connaît pas l’écart.'),
  qcm('ctl-necessite-reacteur', 'necessite', 2, 'Une réaction chimique exothermique est réalisée dans un réacteur. Pourquoi faut-il contrôler sa température ?',
    ['La chaleur dégagée peut faire monter la température sans limite', 'Une réaction exothermique absorbe de la chaleur et refroidit le milieu', 'La température n’a aucune influence sur la vitesse de réaction', 'Le contrôle rend la réaction plus rapide quelle que soit la température'], 0,
    'Une réaction exothermique libère de la chaleur ; sans refroidissement contrôlé, la température augmente, ce qui accélère la réaction, qui dégage encore plus de chaleur : c’est l’emballement.\nLe contrôle protège donc les personnes et l’installation, et garantit la qualité du produit.\nErreurs fréquentes : confondre exothermique (libère de la chaleur) et endothermique (en absorbe) ; oublier que la température influe sur la vitesse.'),
  qcm('ctl-sources', 'sources-champ', 1, 'Parmi ces objets, lequel ne crée pas de champ magnétique ?',
    ['Un morceau de cuivre non parcouru par un courant', 'Un aimant permanent, comme ceux d’un tableau magnétique', 'Une bobine parcourue par un courant continu', 'La Terre, par son champ magnétique naturel'], 0,
    'Un champ magnétique est créé par un aimant, par un courant électrique (fil, bobine) ou par un corps naturellement aimanté comme la Terre.\nLe cuivre n’est pas un aimant et, sans courant, il ne crée pas de champ.\nErreur fréquente : croire que seuls les aimants créent un champ ; un courant en crée aussi (électroaimant, moteur, haut-parleur).'),
  qcm('ctl-ordre-terre', 'ordres-champ', 2, 'Quel est l’ordre de grandeur de la valeur du champ magnétique terrestre à la surface de la Terre ?',
    ['5×10⁻⁵ T (environ 50 µT)', '5×10⁻² T (environ 50 mT)', '5 T', '5×10⁻⁹ T (environ 5 nT)'], 0,
    'Le champ magnétique terrestre vaut environ 50 µT, soit 5×10⁻⁵ T.\nErreurs fréquentes : se tromper de puissance de 10 en passant du µT au mT (5×10⁻² T est celui d’un gros aimant), ou penser qu’il vaut plusieurs teslas (c’est l’ordre de grandeur de l’IRM).'),
  qcm('ctl-ordre-classer', 'ordres-champ', 2, 'On donne trois champs magnétiques : la Terre (≈ 5×10⁻⁵ T), un aimant de réfrigérateur (≈ 5×10⁻³ T), l’électroaimant d’un appareil d’IRM (≈ 1,5 T).\nQuelle liste les classe du champ le plus faible au plus fort ?',
    ['Terre, aimant de réfrigérateur, IRM', 'Aimant de réfrigérateur, Terre, IRM', 'Terre, IRM, aimant de réfrigérateur', 'IRM, aimant de réfrigérateur, Terre'], 0,
    'Il suffit de comparer les puissances de 10 : 10⁻⁵ < 10⁻³ < 1.\nOn obtient Terre < aimant de réfrigérateur < IRM.\nErreur fréquente : comparer les nombres devant la puissance (5, 5 et 1,5) sans regarder les exposants.'),
  num('ctl-rapport-champ', 'ordres-champ', 2, 'Au centre d’une bobine, le champ magnétique vaut 5,0 mT ; le champ magnétique terrestre vaut 50 µT.\nOn donne : rapport = \\frac{B_{bobine}}{B_{Terre}}.\nCombien de fois le champ de la bobine est-il plus intense que celui de la Terre ?', '', () => 5.0e-3 / 50e-6, 100,
    'Conversion dans la même unité : 5,0 mT = 5,0×10⁻³ T et 50 µT = 5,0×10⁻⁵ T\nRapport : \\frac{5,0×10⁻³}{5,0×10⁻⁵} = 100\nErreurs fréquentes : oublier de convertir (1 mT = 10³ µT) et trouver 0,1 ou 10⁻¹, ou se tromper de facteur 10 en passant de mT à µT.', 2, { sansUnite: true }),
  qcm('ctl-boussole', 'carac-champ', 2, 'Une petite boussole, placée en un point près d’un aimant, s’oriente selon une direction précise. Que permet-elle de connaître ?',
    ['La direction et le sens du champ magnétique en ce point', 'La valeur du champ magnétique en ce point, en tesla', 'Toujours la direction du nord géographique, où que l’on soit', 'Le sens du courant qui circule dans l’aimant'], 0,
    'L’aiguille aimantée s’aligne sur le champ magnétique local : elle donne sa direction et son sens, pas sa valeur.\nPrès d’un aimant, le champ de l’aimant l’emporte sur celui de la Terre : la boussole ne pointe plus vers le nord géographique.\nErreurs fréquentes : croire qu’elle mesure la valeur (il faut un teslamètre), ou qu’elle pointe toujours vers le nord.'),
  qcm('ctl-teslametre', 'carac-champ', 2, 'Quel appareil permet de mesurer la valeur d’un champ magnétique ?',
    ['Un teslamètre (sonde à effet Hall)', 'Un ampèremètre, qui donne la valeur en ampère', 'Une boussole, qui donne la valeur en degrés', 'Un dynamomètre, qui donne la valeur en newton'], 0,
    'La valeur d’un champ magnétique s’exprime en tesla (T) et se mesure avec un teslamètre.\nErreurs fréquentes : utiliser une boussole (elle ne renseigne que sur la direction et le sens) ou confondre le champ magnétique avec le courant qui peut le créer.'),
  qcm('ctl-pas-principe', 'pas-principe', 1, 'Quel est le principe de fonctionnement d’un moteur pas à pas ?',
    ['Des bobines alimentées tour à tour font tourner le champ ; le rotor suit, d’un angle fixe par pas', 'Un balai frotte sur un collecteur et le rotor tourne en continu tant qu’il est alimenté', 'Une seule bobine alimentée en continu fait tourner le rotor à vitesse constante, sans commutation', 'Le rotor est entraîné par un fluide sous pression qui pousse ses pales à chaque impulsion'], 0,
    'Le stator contient plusieurs bobines. En les alimentant dans un ordre précis, on déplace le champ magnétique d’un cran : le rotor aimanté tourne d’un « pas » à chaque commutation.\nErreurs fréquentes : décrire un moteur à courant continu (balais et collecteur) ou croire qu’une alimentation continue fait tourner un moteur pas à pas.'),
  qcm('ctl-pas-interet', 'pas-principe', 2, 'Quel est l’intérêt principal d’un moteur pas à pas pour contrôler une position ?',
    ['On connaît la position en comptant les pas commandés, sans capteur', 'Il tourne toujours plus vite qu’un moteur à courant continu de même taille', 'Il ne consomme aucun courant lorsqu’il est à l’arrêt', 'Il ne perd jamais de pas, même sous forte charge'], 0,
    'Chaque impulsion de commande fait tourner le rotor d’un angle connu : la position se déduit du nombre de pas.\nErreurs fréquentes : croire qu’il est plus rapide (c’est souvent l’inverse), qu’il ne consomme rien à l’arrêt (il reste alimenté pour garder sa position) ou qu’il ne perd jamais de pas.'),
  num('ctl-angle-pas', 'pas-principe', 1, 'Un moteur pas à pas effectue 200 pas pour faire un tour complet.\nOn donne : α = \\frac{360°}{N}, avec N le nombre de pas par tour.\nQuel est l’angle d’un pas ?', '°', () => 360 / 200, 1.8,
    'Relation : α = \\frac{360°}{N}\nCalcul : α = \\frac{360}{200} = 1,8° par pas\nErreur fréquente : diviser par 360 au lieu de 200 (ou confondre degrés et radians).'),
  num('ctl-nb-pas', 'pas-programme', 1, 'Un moteur pas à pas tourne de 1,8° à chaque pas. On veut faire tourner l’axe de 90° avec un microcontrôleur.\nOn donne : N_{pas} = \\frac{θ}{α}.\nCombien de pas faut-il commander ?', '', () => 90 / 1.8, 50,
    'Relation : N_{pas} = \\frac{θ}{α}\nCalcul : N_{pas} = \\frac{90}{1,8} = 50 pas\nErreur fréquente : multiplier au lieu de diviser (162 pas).', 2, { sansUnite: true }),
  num('ctl-vitesse-pas', 'pas-programme', 2, 'Un moteur pas à pas de 200 pas par tour reçoit 500 impulsions par seconde (une impulsion = un pas).\nOn donne : n = \\frac{f}{N}, avec n la vitesse en tours par seconde, f la fréquence des pas (en pas par seconde) et N le nombre de pas par tour.\nQuelle est la vitesse de rotation en tours par minute ?', 'tr·min⁻¹', () => (500 / 200) * 60, 150,
    'Relation : n = \\frac{f}{N}\nCalcul : n = \\frac{500}{200} = 2,5 tr·s⁻¹\nConversion : 2,5 × 60 = 150 tr·min⁻¹\nErreurs fréquentes : oublier de multiplier par 60 (2,5 tr·min⁻¹) ou inverser le rapport (0,4 tr·s⁻¹).'),
  qcm('ctl-pas-perdus', 'pas-principe', 3, 'Un moteur pas à pas entraîne une charge trop lourde : le couple résistant dépasse le couple que le moteur peut fournir. Que se passe-t-il ?',
    ['Le rotor décroche : des pas sont perdus et la position devient fausse', 'Le moteur tourne plus vite pour compenser l’effort supplémentaire', 'Le moteur s’arrête mais la position reste exacte, car elle est mémorisée', 'Le champ magnétique tournant s’inverse pour aider le rotor à avancer'], 0,
    'Le rotor est entraîné par le champ tournant ; si la charge est trop grande, il « décroche » et manque des pas.\nLe microcontrôleur, qui compte les pas commandés, ne le sait pas : sa position estimée est fausse.\nErreur fréquente : croire que le moteur compense l’effort supplémentaire en accélérant.'),
  num('ctl-led-resistance', 'micro-commande', 2, 'Une sortie de microcontrôleur à 5,0 V alimente une LED en série avec une résistance. La LED a une tension de 2,0 V à ses bornes et doit être traversée par 10 mA.\nOn donne : R = \\frac{U_{sortie} − U_{LED}}{I}.\nQuelle résistance faut-il ?', 'Ω', () => (5.0 - 2.0) / 0.010, 300,
    'Tension aux bornes de la résistance (loi des mailles) : 5,0 − 2,0 = 3,0 V\nRelation : R = \\frac{3,0}{0,010} = 300 Ω\nErreurs fréquentes : oublier de convertir 10 mA en 0,010 A (R = 0,3 Ω) ou utiliser 5,0 V au lieu de 3,0 V (500 Ω).'),
  num('ctl-pwm', 'micro-commande', 1, 'Un microcontrôleur commande une résistance chauffante par une tension rectangulaire qui vaut 5,0 V ou 0 V. Le rapport cyclique est de 40 %.\nOn donne : U_{moy} = α·U_{max}, avec α le rapport cyclique.\nQuelle est la tension moyenne appliquée ?', 'V', () => 0.40 * 5.0, 2.0,
    'Le rapport cyclique est la fraction de la période pendant laquelle la tension vaut U_{max}.\nCalcul : U_{moy} = 0,40 × 5,0 = 2,0 V\nErreur fréquente : utiliser 40 au lieu de 0,40 (200 V, absurde) ; un résultat doit toujours être inférieur à 5,0 V.'),
  num('ctl-clignote', 'micro-commande', 2, 'On veut faire clignoter une LED à la fréquence de 2,0 Hz, avec un rapport cyclique de 50 % (allumée la moitié de chaque période).\nOn donne : T = \\frac{1}{f} et t_{allumée} = α·T.\nPendant combien de temps la LED reste-t-elle allumée à chaque période ?', 'ms', () => 0.5 * (1 / 2.0) * 1000, 250,
    'Période : T = \\frac{1}{2,0} = 0,50 s\nDurée d’allumage : t_{allumée} = 0,50 × 0,50 = 0,25 s = 250 ms\nErreurs fréquentes : donner la période (500 ms) ou oublier de convertir les secondes en millisecondes.'),
  qcm('ctl-seuil', 'micro-seuil', 2, 'Un microcontrôleur doit allumer une alarme dès que la température mesurée atteint ou dépasse 60 °C. Quelle instruction convient ?',
    ['si T ≥ 60 alors alarme ← allumée, sinon éteinte', 'si T = 60 alors alarme ← allumée', 'si T ≤ 60 alors alarme ← allumée', 'alarme ← allumée, puis attendre 60 secondes avant de continuer'], 0,
    'Le test doit être « supérieur ou égal » au seuil, et la sortie doit aussi pouvoir s’éteindre quand la condition n’est plus vraie.\nErreurs fréquentes : tester l’égalité exacte (la température mesurée peut passer de 59,9 à 60,3 sans valoir 60), inverser le sens de l’inégalité, ou confondre un seuil de température avec une durée.'),
  qcm('ctl-driver', 'micro-commande', 2, 'Pourquoi ne branche-t-on pas directement un moteur pas à pas sur une sortie d’un microcontrôleur ?',
    ['Une sortie ne fournit qu’une dizaine de mA : il faut un driver de puissance', 'Un microcontrôleur ne peut produire que des tensions sinusoïdales, inadaptées au moteur', 'Un moteur ne fonctionne qu’avec une tension alternative', 'Une sortie de microcontrôleur n’a pas de tension'], 0,
    'Une sortie numérique délivre une tension (0 ou 5 V par exemple) mais un courant limité à quelques dizaines de mA au plus ; les bobines d’un moteur demandent bien davantage.\nUn circuit de puissance (transistors, driver) amplifie le courant sous la commande du microcontrôleur.\nErreurs fréquentes : croire que la sortie est sinusoïdale ou qu’un moteur exige une tension alternative.'),
];

// ── TSTL SPCL · Systèmes et procédés · Transferts thermiques (programme_SPCL_TSTL : « Conversions et transferts des flux d’énergie ») ──
export const THEMES_THERMIQUE = [['modes', 'Modes de transfert et isolants'], ['paroi', 'Résistance thermique d’une paroi'], ['echangeur', 'Échangeurs et chaudières'], ['pac', 'Pompe à chaleur et principes de la thermodynamique']];
export const CAPACITES_THERMIQUE = [
  ['modes', 'Décrire qualitativement les trois modes de transfert thermique : conduction, convection, rayonnement.', 'modes', 'modes'],
  ['isolant', 'Classer des matériaux selon leurs propriétés isolantes à partir de la valeur de leur conductivité thermique.', 'modes', 'modes'],
  ['rth', 'Citer et exploiter la définition d’une résistance thermique.', 'paroi', 'paroi'],
  ['rth-plane', 'Exploiter l’expression de la résistance thermique d’une paroi plane.', 'paroi', 'paroi'],
  ['rth-globale', 'Déterminer la résistance thermique globale d’une paroi plane constituée de différents matériaux.', 'paroi', 'paroi'],
  ['phi-paroi', 'Évaluer la puissance thermique échangée à travers une paroi plane.', 'paroi', 'paroi'],
  ['echangeur-principe', 'Décrire qualitativement le principe d’un échangeur thermique.', 'echangeur', 'echangeur'],
  ['echangeur-p', 'Évaluer la puissance thermique échangée entre deux fluides avec ou sans changement d’état (vaporisation ou condensation).', 'echangeur', 'echangeur'],
  ['co-contre', 'Reconnaître, à partir des profils de température, un échangeur thermique tubulaire fonctionnant à contre-courant ou à co-courant.', 'echangeur', 'echangeur'],
  ['dimensionner', 'Exploiter la relation entre la puissance thermique et l’écart de température moyen pour dimensionner un échangeur, la relation donnant l’écart de température moyen entre les deux fluides étant fournie.', 'echangeur', 'echangeur'],
  ['coef-K', 'Estimer à partir de données expérimentales un coefficient global d’échange.', 'echangeur', 'echangeur'],
  ['chaudiere-p', 'Évaluer la puissance thermique nécessaire au fonctionnement d’une chaudière avec ou sans changement d’état.', 'echangeur', 'chaudiere'],
  ['chaudiere-debit', 'Évaluer à partir du pouvoir calorifique du combustible, le débit de combustible nécessaire au fonctionnement d’une chaudière.', 'echangeur', 'chaudiere'],
  ['pac-principe', 'Décrire le principe de fonctionnement d’une pompe à chaleur ou d’une machine frigorifique à partir de documents ; identifier les transferts d’énergie mis en jeu.', 'pac', 'pac'],
  ['conservation', 'Appliquer le principe de conservation de l’énergie à une machine thermique.', 'pac', 'pac'],
  ['second-principe', 'Énoncer le second principe de la thermodynamique comme l’impossibilité d’un transfert thermique spontané d’une source froide vers une source chaude.', 'pac', 'pac'],
  ['adiabatique', 'Expliquer comment une compression ou une détente, modélisée par une transformation adiabatique, permet d’augmenter ou d’abaisser la température d’un gaz.', 'pac', 'pac'],
  ['cop', 'Définir le coefficient de performance.', 'pac', 'pac'],
  ['limites-pac', 'Exploiter une documentation pour mettre en évidence les limites d’utilisation d’une pompe à chaleur.', 'pac', 'pac'],
];
const QUESTIONS_THERMIQUE = [
  qcm('th-modes-soleil', 'modes', 1, 'La chaleur du Soleil parvient jusqu’à la Terre à travers le vide spatial. Par quel mode de transfert thermique ?',
    ['Le rayonnement', 'La conduction', 'La convection', 'Aucun : il faut forcément de la matière pour transférer de la chaleur'], 0,
    'Le rayonnement est le seul mode de transfert thermique qui peut se propager dans le vide.\nLa conduction (de proche en proche dans la matière) et la convection (déplacement d’un fluide) ont besoin de matière.\nErreur fréquente : croire que tout transfert thermique exige de la matière.'),
  qcm('th-modes-radiateur', 'modes', 1, 'Un radiateur chauffe l’air d’une pièce : l’air chaud monte, l’air froid descend et une circulation s’installe. De quel mode de transfert s’agit-il ?',
    ['La convection', 'La conduction', 'Le rayonnement', 'La diffusion de la lumière'], 0,
    'La convection est un transfert de chaleur par déplacement d’un fluide (air, eau) : l’air chaud, moins dense, monte.\nLa conduction se fait dans un solide ou un fluide immobile, de proche en proche, sans déplacement de matière.\nErreur fréquente : parler de conduction dès qu’il y a un contact entre le radiateur et l’air.'),
  qcm('th-isolant', 'isolant', 1, 'On donne les conductivités thermiques λ (en W·m⁻¹·K⁻¹) : bois 0,15 ; béton 1,4 ; acier 50 ; cuivre 390.\nQuel matériau est le meilleur isolant thermique ?',
    ['Le bois', 'Le béton', 'L’acier', 'Le cuivre'], 0,
    'Plus la conductivité thermique λ est faible, moins le matériau conduit la chaleur : meilleur est l’isolant.\nLe bois a la plus petite valeur (0,15).\nErreur fréquente : croire qu’une grande valeur de λ indique un bon isolant (c’est le cas du cuivre, excellent conducteur).'),
  qcm('th-rth-def', 'rth', 2, 'La résistance thermique d’une paroi est définie par R_{th} = \\frac{ΔT}{Φ}, avec ΔT l’écart de température entre ses deux faces et Φ la puissance thermique qui la traverse.\nÀ écart de température fixé, que devient Φ si la résistance thermique double ?',
    ['Elle est divisée par 2', 'Elle est doublée', 'Elle ne change pas', 'Elle est divisée par 4'], 0,
    'Φ = \\frac{ΔT}{R_{th}} : à ΔT fixé, Φ est inversement proportionnelle à R_{th}.\nSi R_{th} double, Φ est divisée par 2.\nErreurs fréquentes : raisonner comme si Φ était proportionnelle à R_{th} (doublée) ; une grande résistance thermique correspond à une paroi qui laisse passer peu de chaleur.'),
  num('th-rth-plane', 'rth-plane', 1, 'Un mur plan en béton a une épaisseur de 0,20 m, une surface de 10 m² et une conductivité thermique λ = 1,0 W·m⁻¹·K⁻¹.\nOn donne : R_{th} = \\frac{e}{λ·S}.\nCalcule sa résistance thermique.', 'K·W⁻¹', () => 0.20 / (1.0 * 10), 0.020,
    'Relation : R_{th} = \\frac{e}{λ·S}\nCalcul : R_{th} = \\frac{0,20}{1,0 × 10} = 0,020 K·W⁻¹\nErreurs fréquentes : multiplier par e au lieu de diviser (20 K·W⁻¹) ; oublier la surface (0,20 K·W⁻¹).'),
  num('th-rth-globale', 'rth-globale', 2, 'Un mur est formé de deux couches de même surface S = 12 m² : du béton (e₁ = 0,20 m ; λ₁ = 1,4 W·m⁻¹·K⁻¹) et de la laine de verre (e₂ = 0,10 m ; λ₂ = 0,040 W·m⁻¹·K⁻¹).\nOn donne : R_{globale} = R₁ + R₂, avec R = \\frac{e}{λ·S} pour chaque couche.\nCalcule la résistance thermique globale du mur.', 'K·W⁻¹', () => (0.20 / 1.4 + 0.10 / 0.040) / 12, 0.220,
    'Chaque couche : R₁ = \\frac{0,20}{1,4 × 12} = 0,0119 K·W⁻¹ ; R₂ = \\frac{0,10}{0,040 × 12} = 0,208 K·W⁻¹\nCouches traversées l’une après l’autre : R_{globale} = R₁ + R₂ = 0,220 K·W⁻¹\nObservation : la fine couche de laine de verre représente presque toute la résistance : c’est elle qui isole.\nErreurs fréquentes : additionner les conductivités au lieu des résistances, ou oublier de diviser par S.',
    2, { figure: 'paroi-couches' }),
  num('th-phi-paroi', 'phi-paroi', 2, 'Une paroi a une résistance thermique globale de 0,25 K·W⁻¹. L’intérieur est à 20 °C et l’extérieur à −5 °C.\nOn donne : Φ = \\frac{ΔT}{R_{th}}.\nQuelle puissance thermique traverse la paroi ?', 'W', () => (20 - (-5)) / 0.25, 100,
    'Écart de température : ΔT = 20 − (−5) = 25 K (un écart en °C est égal à l’écart en K)\nCalcul : Φ = \\frac{25}{0,25} = 100 W\nErreur fréquente : calculer 20 − 5 = 15 en oubliant le signe moins de la température extérieure (60 W).'),
  qcm('th-ajout-isolant', 'rth-globale', 3, 'Un mur est isolé par une couche supplémentaire de laine de verre. L’écart de température entre l’intérieur et l’extérieur ne change pas. Que devient la puissance thermique qui traverse le mur ?',
    ['Elle diminue : la résistance globale augmente (les résistances s’ajoutent)', 'Elle augmente, car le mur est plus épais et plus lourd', 'Elle ne change pas, car l’écart de température est resté le même des deux côtés du mur', 'Elle devient nulle dès que l’on ajoute un isolant'], 0,
    'Les couches sont traversées l’une après l’autre : leurs résistances thermiques s’ajoutent, R_{globale} augmente.\nΦ = \\frac{ΔT}{R_{globale}} diminue donc, sans jamais devenir nulle.\nErreurs fréquentes : relier épaisseur et perte (un mur plus épais isole mieux), ou croire que seule la différence de température fixe la puissance.'),
  qcm('th-echangeur-principe', 'echangeur-principe', 1, 'Dans un échangeur thermique, comment un fluide chaud et un fluide froid échangent-ils de l’énergie ?',
    ['À travers une paroi qui les sépare : le fluide chaud cède de la chaleur au froid', 'En se mélangeant dans une même cuve, ce qui égalise leurs températures', 'Le fluide froid cède de la chaleur au fluide chaud, à travers la paroi qui les sépare', 'Par transfert de matière du fluide chaud vers le fluide froid'], 0,
    'Les deux fluides circulent de part et d’autre d’une paroi conductrice : la chaleur passe spontanément du plus chaud au plus froid.\nIls ne se mélangent pas (c’est ce qui distingue un échangeur d’un mélangeur).\nErreurs fréquentes : inverser le sens du transfert, ou croire qu’il y a transfert de matière.'),
  num('th-echangeur-p', 'echangeur-p', 2, 'Dans un échangeur, de l’eau chaude (débit massique q_m = 0,50 kg·s⁻¹, c = 4 180 J·kg⁻¹·K⁻¹) est refroidie de 80 °C à 50 °C. Il n’y a aucune perte.\nOn donne : P = q_m·c·|Δθ|.\nQuelle puissance thermique cède-t-elle à l’autre fluide ?', 'kW', () => 0.50 * 4180 * 30 / 1000, 62.7,
    'Écart de température : |Δθ| = 80 − 50 = 30 K\nCalcul : P = 0,50 × 4 180 × 30 = 62 700 W = 62,7 kW\nErreurs fréquentes : oublier de convertir les W en kW (62 700), ou utiliser 80 °C ou 50 °C au lieu de l’écart.'),
  num('th-condensation', 'echangeur-p', 2, 'Dans un condenseur, de la vapeur d’eau saturée à 100 °C (débit massique 0,020 kg·s⁻¹) se condense totalement en eau liquide à 100 °C.\nOn donne : P = q_m·L_{cond}, avec L_{cond} = 2,26×10⁶ J·kg⁻¹.\nQuelle puissance thermique la vapeur cède-t-elle ?', 'kW', () => 0.020 * 2.26e6 / 1000, 45.2,
    'Pendant le changement d’état, la température ne varie pas : on n’utilise pas c·Δθ mais l’énergie de changement d’état.\nCalcul : P = 0,020 × 2,26×10⁶ = 45 200 W = 45,2 kW\nErreurs fréquentes : utiliser q_m·c·Δθ avec Δθ = 0 (résultat nul), ou oublier de convertir en kW.'),
  qcm('th-contre-courant', 'co-contre', 3, 'Les profils de température de deux échangeurs tubulaires sont tracés ci-contre ; la position x va de l’entrée du fluide chaud (x = 0) à sa sortie. Lequel de ces profils correspond à un échangeur à contre-courant ?',
    ['Le profil 1', 'Le profil 2', 'Aucun des deux', 'Les deux'], 0,
    'Dans le profil 1, le fluide froid est le plus chaud à x = 0 : il y sort, alors qu’il entre à l’autre bout. Les deux fluides circulent en sens contraires : contre-courant.\nDans le profil 2, les deux fluides entrent à x = 0 : les températures se rapprochent (co-courant).\nCritère utile : en co-courant, la température de sortie du fluide froid ne peut pas dépasser celle du fluide chaud ; en contre-courant, elle le peut.\nErreur fréquente : lire seulement l’allure des courbes sans tenir compte du sens d’écoulement.', 2, { figure: 'echangeur-profils', fixe: true }),
  num('th-dimensionner', 'dimensionner', 3, 'Un échangeur doit transférer une puissance thermique P = 50 kW. Le coefficient global d’échange est K = 800 W·m⁻²·K⁻¹ et l’écart de température moyen entre les deux fluides vaut ΔT_{ml} = 25 K.\nOn donne : P = K·S·ΔT_{ml}.\nQuelle surface d’échange faut-il ?', 'm²', () => 50000 / (800 * 25), 2.5,
    'Relation : S = \\frac{P}{K·ΔT_{ml}}\nConversion : P = 50 kW = 50 000 W\nCalcul : S = \\frac{50 000}{800 × 25} = 2,5 m²\nErreurs fréquentes : oublier de convertir les kW en W (0,0025 m²) ou multiplier par P au lieu de diviser.'),
  num('th-coef-k', 'coef-K', 2, 'Lors d’un essai sur un échangeur, on mesure P = 30 kW, S = 1,5 m² et ΔT_{ml} = 20 K.\nOn donne : P = K·S·ΔT_{ml}.\nEstime le coefficient global d’échange K.', 'W·m⁻²·K⁻¹', () => 30000 / (1.5 * 20), 1000,
    'Relation : K = \\frac{P}{S·ΔT_{ml}}\nConversion : P = 30 kW = 30 000 W\nCalcul : K = \\frac{30 000}{1,5 × 20} = 1 000 W·m⁻²·K⁻¹\nErreur fréquente : oublier de convertir P en watts (K = 1,0 en valeur, une unité fausse).'),
  num('th-chaudiere-eau', 'chaudiere-p', 2, 'Une chaudière doit chauffer 500 kg d’eau de 15 °C à 65 °C en une heure (c = 4 180 J·kg⁻¹·K⁻¹). On néglige les pertes.\nOn donne : P = \\frac{m·c·Δθ}{Δt}.\nQuelle puissance thermique doit-elle fournir ?', 'kW', () => 500 * 4180 * 50 / 3600 / 1000, 29.03,
    'Énergie à fournir : m·c·Δθ = 500 × 4 180 × 50 = 1,045×10⁸ J\nDurée : Δt = 1 h = 3 600 s\nCalcul : P = \\frac{1,045×10⁸}{3 600} = 29 000 W ≈ 29 kW\nErreurs fréquentes : oublier de convertir l’heure en secondes (puissance 3 600 fois trop grande) ou d’exprimer le résultat en kW.'),
  num('th-chaudiere-vapeur', 'chaudiere-p', 3, 'Une chaudière produit de la vapeur : elle vaporise 100 kg d’eau par heure, l’eau étant déjà à 100 °C.\nOn donne : P = q_m·L_{vap}, avec L_{vap} = 2,26×10⁶ J·kg⁻¹.\nQuelle puissance thermique doit-elle fournir ?', 'kW', () => (100 / 3600) * 2.26e6 / 1000, 62.8,
    'Débit massique : q_m = \\frac{100}{3 600} = 0,0278 kg·s⁻¹\nCalcul : P = 0,0278 × 2,26×10⁶ = 62 800 W ≈ 62,8 kW\nErreurs fréquentes : garder les kilogrammes par heure sans convertir en kg·s⁻¹, ou utiliser c·Δθ alors que l’eau est déjà à 100 °C : la puissance sert à changer d’état, pas à chauffer.'),
  num('th-combustible', 'chaudiere-debit', 3, 'Une chaudière doit fournir 60 kW de puissance thermique. On suppose que toute l’énergie libérée par le combustible est transférée à l’eau. Le combustible a un pouvoir calorifique de 50×10⁶ J·kg⁻¹.\nOn donne : q_{comb} = \\frac{P}{PC}.\nQuel est le débit de combustible, en kg par heure ?', 'kg·h⁻¹', () => (60e3 / 50e6) * 3600, 4.32,
    'Relation : q_{comb} = \\frac{P}{PC}\nCalcul : q_{comb} = \\frac{60 000}{50×10⁶} = 1,2×10⁻³ kg·s⁻¹\nConversion : 1,2×10⁻³ × 3 600 = 4,32 kg·h⁻¹\nHypothèse : rendement de 100 % ; une vraie chaudière a des pertes, donc une consommation plus élevée.\nErreurs fréquentes : oublier de convertir les kW en W, ou ne pas convertir les secondes en heures.'),
  qcm('th-pac-principe', 'pac-principe', 1, 'Une pompe à chaleur chauffe une maison. Quels sont les transferts d’énergie en jeu ?',
    ['Chaleur prélevée à la source froide + travail électrique du compresseur', 'Seule l’énergie électrique est transformée en chaleur, comme dans un radiateur électrique', 'La chaleur est prélevée à la maison pour chauffer l’extérieur', 'La chaleur passe spontanément de l’air froid vers la maison, sans apport d’énergie'], 0,
    'Une pompe à chaleur « pompe » de la chaleur d’une source froide vers une source chaude, ce qui demande un travail (électrique) pour faire fonctionner le compresseur.\nÉnergie reçue par la maison = chaleur prélevée + travail fourni.\nErreurs fréquentes : la confondre avec un radiateur (elle livre plus d’énergie qu’elle n’en consomme), ou oublier qu’un tel transfert n’est pas spontané.'),
  qcm('th-second-principe', 'second-principe', 2, 'Quelle affirmation est correcte ?',
    ['Pour transférer de la chaleur d’une source froide vers une source chaude, il faut fournir du travail', 'La chaleur passe spontanément du corps le plus froid vers le plus chaud si l’on attend assez longtemps', 'Un réfrigérateur fonctionne sans aucun apport d’énergie extérieure', 'Le sens du transfert thermique dépend de la masse des corps en contact'], 0,
    'Spontanément, la chaleur va toujours du corps chaud vers le corps froid : c’est le second principe.\nLe sens inverse (frigo, pompe à chaleur) n’est possible qu’en fournissant du travail.\nErreurs fréquentes : croire qu’un frigo « fabrique du froid » sans énergie, ou que la masse décide du sens (c’est la température).'),
  qcm('th-adiabatique', 'adiabatique', 3, 'On comprime très rapidement un gaz dans une pompe à vélo : on peut supposer qu’il n’a pas le temps d’échanger de chaleur avec l’extérieur (transformation adiabatique). Que devient sa température ?',
    ['Elle augmente : le travail reçu augmente l’énergie interne du gaz', 'Elle diminue, car le gaz occupe un volume plus petit', 'Elle reste constante, car il n’y a aucun échange de chaleur avec l’extérieur', 'Elle diminue, car le gaz cède de la chaleur à l’extérieur'], 0,
    'Sans échange de chaleur, l’énergie reçue sous forme de travail reste dans le gaz et augmente son énergie interne : la température monte (le corps de pompe chauffe).\nInversement, une détente adiabatique refroidit le gaz : c’est le principe d’un détendeur de machine frigorifique.\nErreurs fréquentes : croire que « pas de chaleur échangée » signifie « température constante », ou que réduire le volume refroidit.'),
  num('th-cop', 'cop', 2, 'Une pompe à chaleur fournit 6,0 kW de chaleur à une maison en consommant 2,0 kW de puissance électrique. Le schéma indique les puissances échangées.\nOn donne : COP = \\frac{P_{chaud}}{P_{élec}}.\nQuel est le coefficient de performance de cette pompe à chaleur ?', '', () => 6.0 / 2.0, 3.0,
    'Le COP compare ce qu’on obtient (la chaleur fournie à la maison) à ce qu’on dépense (le travail électrique).\nCalcul : COP = \\frac{6,0}{2,0} = 3,0 (sans unité)\nInterprétation : pour 1 kWh d’électricité, la maison reçoit 3 kWh de chaleur.\nErreur fréquente : inverser le rapport (0,33), ce qui donnerait un COP inférieur à 1.', 2, { figure: 'pac-schema', sansUnite: true }),
  num('th-bilan-pac', 'conservation', 2, 'Une pompe à chaleur fournit 6,0 kW de chaleur à une maison en consommant 2,0 kW de puissance électrique (pertes négligées). Le schéma indique les puissances échangées.\nOn donne : P_{chaud} = P_{froid} + P_{élec}.\nQuelle puissance thermique est prélevée à la source froide ?', 'kW', () => 6.0 - 2.0, 4.0,
    'Conservation de l’énergie : l’énergie reçue par la maison est la somme de la chaleur prélevée à la source froide et du travail électrique.\nCalcul : P_{froid} = P_{chaud} − P_{élec} = 6,0 − 2,0 = 4,0 kW\nErreur fréquente : additionner (8,0 kW) au lieu de soustraire : la maison ne peut pas recevoir moins que ce qui est prélevé.', 2, { figure: 'pac-schema' }),
  qcm('th-limite-pac', 'limites-pac', 3, 'Le coefficient de performance d’une pompe à chaleur air-eau diminue quand il fait très froid dehors. Pourquoi ?',
    ['L’écart de température à franchir augmente : il faut plus de travail', 'Il n’y a plus aucune énergie à prélever dans l’air en dessous de 0 °C', 'Le COP ne dépend pas des températures, seulement du compresseur', 'Le compresseur ne peut plus démarrer en dessous de 0 °C'], 0,
    'Plus la source froide est froide, plus l’écart de température à franchir est grand : le compresseur doit travailler davantage pour la même chaleur livrée, donc le COP baisse.\nL’air contient encore de l’énergie à très basse température : la pompe peut en prélever, mais avec un moins bon rendement.\nErreurs fréquentes : croire qu’il n’y a « plus rien à prélever » sous 0 °C, ou que le COP est une propriété fixe de la machine.'),
];

export const BANQUE_DIRECT = {
  'tstl-fluides': { niveau: 'TSTL', rubrique: 'SPCL · Systèmes et procédés', titre: 'Transport des fluides', themes: THEMES_FLUIDES, capacites: CAPACITES_FLUIDES, questions: QUESTIONS_FLUIDES },
  'tstl-controle': { niveau: 'TSTL', rubrique: 'SPCL · Systèmes et procédés', titre: 'Contrôle des systèmes', themes: THEMES_CONTROLE, capacites: CAPACITES_CONTROLE, questions: QUESTIONS_CONTROLE },
  'tstl-thermique': { niveau: 'TSTL', rubrique: 'SPCL · Systèmes et procédés', titre: 'Transferts thermiques', themes: THEMES_THERMIQUE, capacites: CAPACITES_THERMIQUE, questions: QUESTIONS_THERMIQUE },
};

// Chaque question porte le chapitre et le sous-thème du site (pour les conseils « à retravailler » de la fin de séance)
for (const [chapitre, B] of Object.entries(BANQUE_DIRECT)) {
  const st = Object.fromEntries(B.capacites.map(c => [c[0], c[3]]));
  B.questions = B.questions.map(q => ({ ...q, chapitre, theme: st[q.cap] }));
}

// Question de la banque → ligne prête à être ajoutée à une séance (propositions mélangées sauf fixe: true)
// Sépare du texte la ligne « On donne : … » (la relation) : elle est masquée par défaut, le professeur la montre d'un clic
export function separerDonnee(enonce) {
  const lignes = String(enonce).split('\n'), i = lignes.findIndex(l => /^On donne\s*:/.test(l));
  if (i < 0) return { enonce, donnee: null };
  const donnee = lignes[i].replace(/^On donne\s*:\s*/, '').trim();
  return { enonce: lignes.filter((_, k) => k !== i).join('\n').trim(), donnee };
}

export function versQuestion(bq, hasard = Math.random) {
  const sep = separerDonnee(bq.enonce);
  const base = { type: bq.type, enonce: sep.enonce, donnee: sep.donnee, explication: bq.explication || null, figure: bq.figure || null, chapitre: bq.chapitre || null, theme: bq.theme || null };
  if (bq.type === 'qcm') {
    const m = bq.fixe ? { choix: bq.choix, bonne: bq.bonne } : melanger(bq.choix, bq.bonne, hasard);
    return { ...base, choix: m.choix, bonne: m.bonne };
  }
  return { ...base, attendue: bq.attendue, tol_rel: bq.tol_rel, unite: bq.unite || null };
}
