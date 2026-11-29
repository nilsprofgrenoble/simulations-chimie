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

export const BANQUE_DIRECT = {
  'tstl-fluides': { niveau: 'TSTL', rubrique: 'SPCL · Systèmes et procédés', titre: 'Transport des fluides', themes: THEMES_FLUIDES, capacites: CAPACITES_FLUIDES, questions: QUESTIONS_FLUIDES },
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
