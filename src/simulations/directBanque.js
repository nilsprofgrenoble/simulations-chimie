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
const num = (id, cap, niv, enonce, unite, calcul, attendue, explication, tol = 2) => ({ id, cap, niv, type: 'num', enonce, unite, calcul, attendue, tol_rel: tol / 100, explication });

// ── TSTL SPCL · Systèmes et procédés · Transport des fluides (programme_SPCL_TSTL, « Transport et transformation des flux de matière ») ──
// Sous-thèmes du chapitre (filtre de la banque) ; chaque capacité porte la clé de son sous-thème en 3e position
export const THEMES_FLUIDES = [['debits', 'Débits'], ['pression', 'Pression et statique des fluides'], ['bernoulli', 'Bernoulli et effet Venturi'], ['pertes', 'Pertes de charge'], ['pompe', 'Pompe : rôle, puissance, rendement']];
export const CAPACITES_FLUIDES = [
  ['debit-masse', 'Exprimer la relation entre débit massique et débit volumique.', 'debits'],
  ['debit-vitesse', 'Exprimer la relation entre le débit volumique d’un fluide et sa vitesse d’écoulement.', 'debits'],
  ['conservation', 'Exploiter la conservation du débit pour des écoulements permanents incompressibles.', 'debits'],
  ['force', 'Exploiter la relation entre la force de pression, la pression et la surface.', 'pression'],
  ['statique', 'Utiliser le principe fondamental de la statique des fluides incompressibles.', 'pression'],
  ['mesure', 'Capacité expérimentale : mesurer une pression.', 'pression'],
  ['bernoulli', 'Exploiter le théorème de Bernoulli pour un fluide incompressible.', 'bernoulli'],
  ['venturi', 'Expliquer l’effet Venturi et citer des applications.', 'bernoulli'],
  ['bernoulli-pertes', 'Exploiter le théorème de Bernoulli avec pertes de charges.', 'pertes'],
  ['pertes-docs', 'Étudier les pertes d’énergie dans un circuit hydraulique et mettre en évidence l’influence de quelques paramètres : vitesse d’écoulement, longueur et section de la canalisation, singularités.', 'pertes'],
  ['pompe-role', 'Expliquer le rôle d’une pompe.', 'pompe'],
  ['bernoulli-pompe', 'Exploiter le théorème de Bernoulli avec une pompe.', 'pompe'],
  ['puissance', 'Définir et exploiter l’expression de la puissance utile (puissance hydraulique) et absorbée.', 'pompe'],
  ['rendement', 'Définir et évaluer le rendement d’une pompe, la puissance électrique absorbée étant fournie.', 'pompe'],
];

const QUESTIONS_FLUIDES = [
  num('flu-qm', 'debit-masse', 1, 'Une pompe débite 36 m³·h⁻¹ d’eau (ρ = 1 000 kg·m⁻³).\nCalcule le débit massique q_m.', 'kg·s⁻¹',
    () => (36 / 3600) * rho, 10,
    'q_m = ρ·q_V avec q_V = 36 m³·h⁻¹ = 36 ÷ 3 600 = 0,010 m³·s⁻¹, donc q_m = 1 000 × 0,010 = 10 kg·s⁻¹. Erreurs fréquentes : oublier de convertir les heures en secondes (36 000 kg·s⁻¹) ou oublier ρ (0,010).'),
  num('flu-qv-v', 'debit-vitesse', 1, 'L’eau circule à 1,5 m·s⁻¹ dans une conduite de diamètre intérieur 50 mm.\nCalcule le débit volumique q_V.', 'L·s⁻¹',
    () => pi * 0.05 ** 2 / 4 * 1.5 * 1000, 2.95,
    'q_V = v·S avec S = \\frac{π·d²}{4} = \\frac{π × 0,050²}{4} = 1,96×10⁻³ m². Donc q_V = 1,5 × 1,96×10⁻³ = 2,95×10⁻³ m³·s⁻¹ ≈ 2,95 L·s⁻¹. Erreur fréquente : prendre le diamètre pour le rayon (S quatre fois trop grande) ou oublier de convertir mm en m.'),
  qcm('flu-conserv', 'conservation', 2, 'Un fluide incompressible s’écoule en régime permanent dans une conduite de diamètre 80 mm, puis dans une partie rétrécie de diamètre 40 mm. La vitesse dans la partie large est 0,50 m·s⁻¹.\nQuelle est la vitesse dans la partie rétrécie ?',
    ['0,125 m·s⁻¹', '0,25 m·s⁻¹', '1,0 m·s⁻¹', '2,0 m·s⁻¹'], 3,
    'Le débit se conserve : v₁·S₁ = v₂·S₂, et S est proportionnelle à d² : v₂ = v₁ × (\\frac{d₁}{d₂})² = 0,50 × 2² = 2,0 m·s⁻¹. 1,0 m·s⁻¹ : on a utilisé le rapport des diamètres au lieu du rapport des sections. 0,25 et 0,125 m·s⁻¹ : le rapport est inversé (dans un rétrécissement, l’eau va plus vite, pas moins vite).'),
  qcm('flu-force', 'force', 1, 'Un liquide au repos est au contact d’une paroi plane. La force pressante \\vec{F} qu’il exerce sur la paroi est :',
    ['parallèle à la paroi', 'perpendiculaire à la paroi, dirigée vers la paroi', 'perpendiculaire à la paroi, dirigée vers le liquide', 'toujours verticale, dirigée vers le bas'], 1,
    'La force pressante est perpendiculaire à la paroi et dirigée du fluide vers la paroi : le fluide pousse la paroi. Sa norme vaut F = P·S. Elle n’est verticale que si la paroi est horizontale.'),
  qcm('flu-vases', 'statique', 2, 'Trois récipients de formes différentes (large, étroit, évasé) sont remplis du même liquide jusqu’à la même hauteur h et posés sur une table, liquide au repos.\nComment se compare la pression au fond ?',
    ['Plus grande dans le récipient qui contient le plus de liquide', 'Plus grande dans le récipient le plus étroit', 'La même dans les trois récipients', 'Plus petite dans le récipient évasé'], 2,
    'Pour un liquide incompressible au repos, P_fond = P_atm + ρ·g·h : elle ne dépend que de la profondeur h (et de ρ), pas de la forme du récipient ni de la quantité de liquide. En revanche la force pressante F = P·S sur le fond dépend de la surface du fond.'),
  qcm('flu-manometre', 'mesure', 1, 'Un manomètre placé sur un circuit d’eau indique 2,0 bar : c’est une pression relative, mesurée par rapport à la pression atmosphérique (P_atm ≈ 1,0 bar).\nQuelle est la pression absolue dans le circuit ?',
    ['−1,0 bar', '1,0 bar', '2,0 bar', '3,0 bar'], 3,
    'P_absolue = P_relative + P_atm = 2,0 + 1,0 = 3,0 bar. Le manomètre « oublie » la pression atmosphérique. 2,0 bar : on a confondu pression relative et absolue ; −1,0 bar : la soustraction est à l’envers.'),
  num('flu-pabs', 'statique', 2, 'Une cuve ouverte contient de l’eau sur une hauteur de 4,0 m (ρ = 1 000 kg·m⁻³ ; g = 9,81 N·kg⁻¹ ; P_atm = 1,0×10⁵ Pa).\nCalcule la pression absolue au fond de la cuve.', 'bar',
    () => (1e5 + rho * g * 4.0) / 1e5, 1.39,
    'Eau incompressible au repos : P_fond = P_atm + ρ·g·h = 1,0×10⁵ + 1 000 × 9,81 × 4,0 = 1,39×10⁵ Pa = 1,39 bar. Erreur fréquente : oublier P_atm (0,39 bar, c’est la surpression) ou ne pas convertir les pascals en bars.', 1),
  num('flu-torricelli', 'bernoulli', 2, 'Un grand réservoir ouvert à l’air libre contient de l’eau. Un petit orifice est percé 1,8 m sous la surface libre. On suppose le fluide parfait (sans frottement) et la vitesse de la surface libre négligeable (g = 9,81 N·kg⁻¹).\nCalcule la vitesse du jet à la sortie.', 'm·s⁻¹',
    () => Math.sqrt(2 * g * 1.8), 5.94,
    'Bernoulli entre la surface libre (v ≈ 0, P_atm) et la sortie (P_atm) : ρ·g·h = ½·ρ·v², donc v = √(2·g·h) = √(2 × 9,81 × 1,8) = 5,94 m·s⁻¹. La masse volumique disparaît. Dans un réservoir réel, les frottements donnent une vitesse un peu plus faible.'),
  qcm('flu-venturi-p', 'venturi', 2, 'De l’eau s’écoule dans une conduite horizontale qui se rétrécit puis s’élargit (tube de Venturi). On suppose le fluide parfait (sans pertes de charge).\nOù la pression est-elle la plus faible ?',
    ['À l’entrée, dans la partie large', 'Au col, dans la partie la plus étroite', 'À la sortie, dans la partie large', 'Elle est identique partout'], 1,
    'Le débit se conserve : la vitesse est maximale au col. Conduite horizontale : P + ½·ρ·v² est constant, donc la pression est minimale là où la vitesse est maximale. Sans pertes, la pression retrouve sa valeur d’entrée à la sortie ; avec des pertes de charge, elle reste un peu plus basse.'),
  qcm('flu-venturi-app', 'venturi', 2, 'Laquelle de ces applications utilise l’effet Venturi ?',
    ['Un manomètre à tube en U', 'Une trompe à eau qui aspire l’air', 'Des vases communicants', 'Un baromètre à mercure'], 1,
    'Dans une trompe à eau, le jet est accéléré dans un rétrécissement : la pression y devient très basse et aspire l’air. D’autres applications : débitmètre à col, carburateur, pulvérisateur. Les trois autres reposent sur la statique des fluides (fluide au repos), pas sur une variation de vitesse.'),
  num('flu-venturi-dp', 'bernoulli', 2, 'De l’eau (ρ = 1 000 kg·m⁻³) s’écoule dans une conduite horizontale, fluide parfait. Sa vitesse est 1,0 m·s⁻¹ dans la partie large et 4,0 m·s⁻¹ au col.\nCalcule la baisse de pression P₁ − P₂ entre la partie large et le col.', 'Pa',
    () => 0.5 * rho * (4 ** 2 - 1 ** 2), 7500,
    'Altitude constante : P₁ + ½·ρ·v₁² = P₂ + ½·ρ·v₂², donc P₁ − P₂ = ½·ρ·(v₂² − v₁²) = ½ × 1 000 × (16 − 1) = 7 500 Pa = 0,075 bar. Erreurs fréquentes : oublier le ½, ou oublier de retrancher v₁² (8 000 Pa).'),
  qcm('flu-pertes-param', 'pertes-docs', 2, 'Dans un circuit hydraulique, à débit identique, laquelle de ces modifications diminue les pertes de charge ?',
    ['Allonger la canalisation', 'Remplacer la canalisation par une canalisation de plus petit diamètre', 'Remplacer la canalisation par une canalisation de plus grand diamètre', 'Ajouter des coudes et des vannes'], 2,
    'À débit identique, un plus grand diamètre réduit la vitesse d’écoulement, et les pertes de charge diminuent fortement. Elles augmentent avec la longueur de la canalisation, avec la vitesse (donc avec un diamètre plus petit) et avec le nombre de singularités (coudes, vannes, rétrécissements).'),
  qcm('flu-vanne', 'pertes-docs', 2, 'Une vanne à demi fermée est placée dans une conduite horizontale de diamètre constant où l’eau s’écoule.\nComment se compare la pression juste en aval de la vanne à celle juste en amont ?',
    ['Plus élevée', 'Égale', 'Plus faible', 'On ne peut pas savoir'], 2,
    'La vitesse et l’altitude sont les mêmes de part et d’autre, mais la vanne crée une perte de charge singulière : P_aval = P_amont − ΔP_charge, donc plus faible. Fermer la vanne fait monter la pression en amont, pas en aval.'),
  num('flu-verticale', 'bernoulli-pertes', 3, 'De l’eau (ρ = 1 000 kg·m⁻³ ; g = 9,81 N·kg⁻¹) monte dans une conduite verticale de diamètre constant. En bas, P₁ = 4,0 bar. Le point 2 est 15 m plus haut ; les pertes de charge entre 1 et 2 valent 0,30 bar.\nCalcule la pression P₂.', 'bar',
    () => (4.0e5 - rho * g * 15 - 0.30e5) / 1e5, 2.23,
    'Diamètre constant : v₁ = v₂. P₂ = P₁ − ρ·g·(z₂ − z₁) − ΔP_charge = 4,0×10⁵ − 1 000 × 9,81 × 15 − 0,30×10⁵ = 2,23×10⁵ Pa = 2,23 bar. Erreur fréquente : oublier le terme d’altitude (3,7 bar) ou ajouter les pertes de charge au lieu de les retrancher.'),
  qcm('flu-pompe-role', 'pompe-role', 1, 'Quel est le rôle d’une pompe dans un circuit hydraulique ?',
    ['Fournir de l’énergie au fluide, ce qui augmente sa pression', 'Supprimer les pertes de charge du circuit', 'Rendre le fluide incompressible', 'Mesurer le débit du fluide'], 0,
    'Une pompe transforme l’énergie électrique de son moteur en énergie transmise au fluide (augmentation de pression). Elle compense les pertes de charge et permet de faire monter le fluide, mais elle ne les supprime pas.'),
  num('flu-pompe-dp', 'bernoulli-pompe', 3, 'Une pompe envoie de l’eau d’un réservoir A vers un réservoir B, tous deux ouverts à l’air libre, B étant 12 m plus haut que A. On néglige les pertes de charge et on suppose les vitesses faibles (ρ = 1 000 kg·m⁻³ ; g = 9,81 N·kg⁻¹).\nQuelle surpression ΔP la pompe doit-elle au minimum fournir ?', 'bar',
    () => rho * g * 12 / 1e5, 1.18,
    'Bernoulli avec pompe entre A et B (même pression P_atm, vitesses négligeables) : ΔP_pompe = ρ·g·(z_B − z_A) = 1 000 × 9,81 × 12 = 1,18×10⁵ Pa = 1,18 bar. Avec des pertes de charge, il faudrait en fournir davantage.', 3),
  num('flu-phyd', 'puissance', 2, 'Une pompe fait circuler de l’eau avec un débit volumique de 36 m³·h⁻¹ et augmente sa pression de 1,5 bar.\nCalcule la puissance hydraulique (utile) fournie au fluide.', 'W',
    () => (36 / 3600) * 1.5e5, 1500,
    'P_hyd = q_V·ΔP avec q_V = 36 ÷ 3 600 = 0,010 m³·s⁻¹ et ΔP = 1,5×10⁵ Pa : P_hyd = 0,010 × 1,5×10⁵ = 1 500 W. Erreur fréquente : garder le débit en m³·h⁻¹ ou la pression en bar.'),
  qcm('flu-rendement-sens', 'rendement', 2, 'Le rendement d’une pompe est η = 0,60. Quelle affirmation est correcte ?',
    ['La puissance hydraulique fournie au fluide vaut 60 % de la puissance électrique absorbée', 'La puissance électrique absorbée vaut 60 % de la puissance hydraulique', 'La pompe perd 60 % de l’eau qu’elle aspire', 'La puissance hydraulique est supérieure à la puissance absorbée'], 0,
    'η = \\frac{P_{hyd}}{P_{abs}} < 1 : la puissance utile (hydraulique) est une fraction de la puissance absorbée ; le reste (40 %) est perdu (frottements, effet Joule…). Le rendement ne concerne pas le volume d’eau, qui est entièrement refoulé.'),
  num('flu-pabs-eta', 'rendement', 2, 'Une pompe fournit à l’eau une puissance hydraulique de 1 500 W. Son rendement est η = 0,60.\nCalcule la puissance électrique qu’elle absorbe.', 'W',
    () => 1500 / 0.60, 2500,
    'η = \\frac{P_{hyd}}{P_{abs}}, donc P_abs = \\frac{P_{hyd}}{η} = \\frac{1 500}{0,60} = 2 500 W. La pompe absorbe plus qu’elle ne fournit : diviser par η, et non multiplier.'),
];

export const BANQUE_DIRECT = {
  'tstl-fluides': { niveau: 'TSTL', rubrique: 'SPCL · Systèmes et procédés', titre: 'Transport des fluides', themes: THEMES_FLUIDES, capacites: CAPACITES_FLUIDES, questions: QUESTIONS_FLUIDES },
};

// Question de la banque → ligne prête à être ajoutée à une séance (propositions mélangées sauf fixe: true)
export function versQuestion(bq, hasard = Math.random) {
  const base = { type: bq.type, enonce: bq.enonce, explication: bq.explication || null };
  if (bq.type === 'qcm') {
    const m = bq.fixe ? { choix: bq.choix, bonne: bq.bonne } : melanger(bq.choix, bq.bonne, hasard);
    return { ...base, choix: m.choix, bonne: m.bonne };
  }
  return { ...base, attendue: bq.attendue, tol_rel: bq.tol_rel, unite: bq.unite || null };
}
