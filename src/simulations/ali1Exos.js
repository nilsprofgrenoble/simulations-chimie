// Exercices ANA, VAL et S'APP de la simulation 410 « Amplifier avec un ALI : rapport d'amplification et saturation » (première STL, SPCL, Instrumentation). Préfixe : ali1-.
// Capacités visées (jamais affichées) : réaliser un circuit à ALI à partir d'un schéma et mesurer le rapport d'amplification ; identifier les limites dues à la saturation ;
// adapter les paramètres d'un conditionneur pour optimiser une mesure ; impact de la conversion analogique-numérique sur la qualité de la mesure.
// Notions seulement du Moodle « Instrumentation 1ère » (séquence 4) : situations propres au site (alimentation ± 12 V, capteurs inventés).
export const ALI1_DOM = 'Amplifier avec un ALI';
const DOM = ALI1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ALI1_ANA = [
  { id: 'ali1-ana-r2', domaine: DOM, titre: 'Augmenter R2',
    enonce: 'Dans un amplificateur non inverseur, on remplace R2 = 4,7 kΩ par R2 = 10 kΩ, sans toucher à R1 = 1,0 kΩ. L’ALI ne sature pas.', q: 'Comment évolue le rapport d’amplification ?', options: [
      F('il diminue, car une grande résistance freine le signal', 'Ici, R2 au numérateur : A augmente avec R2.'),
      V('il augmente', 'A = 1 + frac(R2|R1) passe de 5,7 à 11.'),
      F('il ne change pas, seul R1 compte pour l’amplification', 'Les deux résistances interviennent, par leur rapport.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('A est égal à R2 en kΩ', 'A est sans unité : 1 + frac(R2|R1).'),
      V('A = 1 + frac(R2|R1) croît avec R2', 'R1 fixe : plus R2 est grand, plus A est grand.'),
      F('le courant de sortie augmente avec R2', 'C’est le rapport des résistances qui fixe A.'),
    ] } },
  { id: 'ali1-ana-sat', domaine: DOM, titre: 'Un sommet aplati',
    enonce: 'Avec A = 20 et une alimentation de ± 12 V, on observe à l’oscilloscope une tension de sortie dont les sommets sont plats vers ± 11 V.', q: 'Que peut-on conclure ?', options: [
      F('l’oscilloscope est mal réglé, il faut changer de calibre', 'Un calibre trop petit fait sortir la courbe de l’écran, il ne l’aplatit pas à 11 V.'),
      F('le capteur est en panne', 'L’entrée Ve, sur la voie 1, est une sinusoïde normale.'),
      V('l’ALI sature : Ve est trop grande pour A = 20', 'La sortie ne peut pas dépasser environ ± 11 V : au-delà de 0,55 V en entrée, elle est écrêtée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la sortie reste sous l’alimentation ± 12 V', 'Elle plafonne à la tension de saturation, vers ± 11 V.'),
      F('A diminue quand Ve est petite', 'A est constant en régime linéaire.'),
      F('les résistances chauffent et changent de valeur', 'Aucun effet de ce type dans ce montage.'),
    ] } },
  { id: 'ali1-ana-can', domaine: DOM, titre: 'Avant le CAN',
    enonce: 'Un capteur de lumière donne de 0 à 0,25 V. Sa tension est numérisée par un CAN de pleine échelle 5 V. On ajoute un amplificateur de rapport A = 18.', q: 'Quel est l’effet de l’amplification sur la mesure ?', options: [
      F('aucun : le CAN mesure la même lumière', 'La grandeur est la même, mais la finesse de la mesure change.'),
      V('la mesure devient plus fine', '0,25 V devient 4,5 V : la mesure couvre environ 18 fois plus de pas du CAN.'),
      F('le CAN sature, il faut supprimer l’amplificateur', '18 × 0,25 = 4,5 V : on reste sous 5 V.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le quantum du CAN est divisé par 18', 'Le quantum est une propriété du CAN, il ne change pas.'),
      F('le capteur devient 18 fois plus sensible à la lumière', 'Le capteur est inchangé ; c’est la chaîne qui est plus sensible.'),
      V('la tension occupe 90 % de la plage du CAN', 'Plus de pas de 4,9 mV pour la même variation de lumière.'),
    ] } },
  { id: 'ali1-ana-alim', domaine: DOM, titre: 'Changer d’alimentation',
    enonce: 'Un amplificateur de rapport A = 11 sature dès que Ve dépasse 1,0 V avec une alimentation de ± 12 V (sortie limitée vers ± 11 V). On l’alimente maintenant en ± 5 V (sortie limitée vers ± 4 V).', q: 'Pour quelle amplitude de Ve la sortie sature-t-elle désormais ?', options: [
      V('pour une Ve plus petite, vers 0,4 V', 'Vs plafonne vers 4 V : Ve max ≈ frac(4|11) ≈ 0,36 V.'),
      F('pour la même Ve, car A n’a pas changé', 'Le plafond de la sortie a baissé.'),
      F('jamais : une petite alimentation évite la saturation', 'C’est l’inverse : la sortie sature plus tôt.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('A est divisé par l’alimentation', 'A ne dépend que de R1 et R2.'),
      V('la tension de saturation a baissé', 'Ve max = frac(Vsat|A) diminue avec Vsat.'),
      F('le capteur ne fournit plus que 5 V', 'L’alimentation de l’ALI ne change pas le capteur.'),
    ] } },
];

export const ALI1_VAL = [
  P({ id: 'ali1-val-gain', domaine: DOM, niveau: 1, titre: 'Un rapport d’amplification mesuré', plausible: true,
    enonce: 'Avec R1 = 2,2 kΩ et R2 = 22 kΩ, un binôme mesure à l’oscilloscope Ve = 0,20 V et Vs = 2,3 V. Il annonce : « notre montage amplifie bien comme prévu ».',
    reperes: [['R1', '2,2 kΩ'], ['R2', '22 kΩ'], ['Ve', '0,20 V'], ['Vs', '2,3 V']],
    estimation: { q: 'Quel rapport d’amplification prévoit-on ?', aide: 'A = 1 + frac(R2|R1).', conclusion: 'Prévu : 11 ; mesuré : frac(2,3|0,20) = 11,5, soit 5 % d’écart.', options: [
      F('10', 'Il faut ajouter 1 à frac(R2|R1).'),
      V('11', '1 + frac(22|2,2) = 11.'),
      F('24,2', 'C’est R1 + R2 en kΩ, pas un rapport.'),
    ] },
    ver: 'A mesuré = frac(2,3|0,20) = 11,5 ; A prévu = 11. Un écart de 5 % s’explique par la tolérance des résistances et la lecture : l’affirmation est plausible.',
    q2: 'Comment le justifier ?',
    options: [
      F('11,5 et 11 sont différents : le montage est faux', 'Quelques pour cent d’écart sont normaux.'),
      V('11,5 proche de 11 : écart de quelques %', 'Tolérance des résistances et lecture à l’écran.'),
      F('il fallait trouver 10, car R2 = 10 × R1', 'A = 1 + frac(R2|R1) = 11.'),
    ] }),
  P({ id: 'ali1-val-sortie', domaine: DOM, niveau: 2, titre: 'Une sortie de 30 V ?', plausible: false,
    enonce: 'Un amplificateur non inverseur alimenté en ± 12 V a un rapport A = 48. Un élève prévoit : « pour Ve = 0,60 V, on lira Vs ≈ 29 V à l’oscilloscope ».',
    reperes: [['A', '48'], ['Ve', '0,60 V'], ['Alimentation', '± 12 V']],
    estimation: { q: 'Quelle est la plus grande amplitude que peut atteindre Vs ?', aide: 'La sortie ne dépasse pas l’alimentation.', conclusion: 'Vs plafonne vers 11 V : l’ALI sature dès Ve ≈ frac(11|48) ≈ 0,23 V.', options: [
      F('exactement 29 V', 'C’est A × Ve, mais l’ALI ne peut pas fournir plus que son alimentation.'),
      F('environ 48 V', 'C’est le rapport A, pas une tension.'),
      V('environ 11 V', 'Un peu moins que l’alimentation de 12 V.'),
    ] },
    ver: 'A × Ve = 29 V dépasse l’alimentation : l’ALI sature et Vs reste vers 11 V, avec des sommets aplatis. L’affirmation n’est pas plausible.',
    q2: 'Quelle erreur repérer ?',
    options: [
      V('il oublie la saturation de l’ALI', 'Vs = A × Ve ne vaut qu’en régime linéaire.'),
      F('il fallait diviser Ve par A', 'Le montage amplifie : on multiplie.'),
      F('le rapport A = 48 est impossible', 'A = 48 s’obtient avec R1 = 1,0 kΩ et R2 = 47 kΩ.'),
    ] }),
  P({ id: 'ali1-val-pas', domaine: DOM, niveau: 2, titre: 'Gagner en finesse', plausible: true,
    enonce: 'Un capteur donne au plus 0,10 V. Numérisée par un CAN 10 bits de pleine échelle 5 V (quantum ≈ 4,9 mV), cette tension couvre environ 20 pas. Un élève affirme : « avec A = 48, on passe à près de 1 000 pas ».',
    reperes: [['Tension maximale', '0,10 V'], ['A', '48'], ['Quantum', '4,9 mV']],
    estimation: { q: 'Quelle est la tension maximale après amplification ?', aide: 'Vs = A × Ve, sans saturation.', conclusion: '48 × 0,10 = 4,8 V, sous 5 V ; 4,8 V divisé par 4,9 mV ≈ 980 pas.', options: [
      V('4,8 V', '48 × 0,10 V.'),
      F('0,48 V', 'Il manque un facteur 10.'),
      F('48 V', 'L’ALI saturerait bien avant.'),
    ] },
    ver: 'Vs max = 4,8 V, sans saturation (alimentation ± 12 V) et sous la pleine échelle ; 4,8 divisé par 4,9 × 10⁻³ ≈ 980 pas. L’affirmation est plausible.',
    q2: 'Comment le justifier ?',
    options: [
      F('48 × 20 = 960, la tension n’intervient pas', 'Le résultat est proche, mais il faut vérifier que 4,8 V reste sous 5 V.'),
      F('le quantum devient 48 fois plus petit', 'Le quantum du CAN ne change pas.'),
      V('frac(4,8 V|4,9 mV) ≈ 980 pas', 'Et 4,8 V ne dépasse pas la pleine échelle.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const nb = (x, d = 2) => x.toFixed(d).replace('.', ',');
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const ALI1_SAPP = [
  {
    id: 'ali1-sapp-pesee', domaine: DOM, titre: 'Une balance à jauge de contrainte', noms: ['Rapport d’amplification', 'Tension de sortie'],
    gen: () => { const [R1, R2] = tire([[1, 10], [1, 22], [2.2, 22], [1, 4.7]]), ve = tire([0.05, 0.1, 0.15]); const A = 1 + R2 / R1; return { R1, R2, ve, A, vs: A * ve }; },
    build: epure((p, k) => {
      const tokens = {
        R1: tok(`R1 = ${nb(p.R1, p.R1 < 10 ? 1 : 0)} kΩ`, 'Résistance entre l’entrée − et la masse', p.R1, 'kΩ'), R2: tok(`R2 = ${nb(p.R2, p.R2 < 10 ? 1 : 0)} kΩ`, 'Résistance entre la sortie et l’entrée −', p.R2, 'kΩ'),
        ve: tok(`${nb(p.ve, 2)} V`, 'Tension du capteur pour la charge maximale', p.ve, 'V'), al: tok('± 12 V', 'Alimentation de l’ALI', 12, 'V'),
        m: tok('5 kg', 'Charge maximale de la balance', 5, 'kg'), can: tok('10 bits', 'Résolution du CAN', 10, 'bits'),
      };
      const raisons = { m: 'La charge maximale ne sert pas au calcul électrique.', can: 'La résolution du CAN ne change pas le rapport d’amplification.', al: 'L’alimentation sert seulement à vérifier l’absence de saturation.' };
      const debut = ['Une balance de cuisine (charge maximale ', T('m'), ') utilise une jauge de contrainte qui donne au plus ', T('ve'), '. Un amplificateur non inverseur alimenté en ', T('al'), ', avec ', T('R1'), ' et ', T('R2'), ', précède un CAN ', T('can'), '. '];
      return k === 0
        ? { tokens, derivees: ['A = 1 + frac(R2|R1)'], texte: [...debut, 'Quel est le rapport d’amplification du montage ?'], utiles: ['R1', 'R2'], raisons: { ...raisons, ve: 'La tension du capteur ne change pas le rapport d’amplification.' },
          cherche: { bonne: 'Le rapport d’amplification A (sans unité)', faux: ['La tension de sortie', 'La charge maximale', 'La résolution du CAN'] }, manque: null, solution: { txt: 'A = 1 + frac(R2|R1)', val: p.A, u: '' } }
        : { tokens, derivees: ['Vs = A × Ve', 'A = 1 + frac(R2|R1)'], texte: [...debut, 'Quelle tension maximale arrive sur le CAN ?'], utiles: ['R1', 'R2', 've'], raisons,
          cherche: { bonne: 'La tension de sortie maximale Vs (en V)', faux: ['Le rapport d’amplification', 'La tension du capteur', 'La charge maximale'] }, manque: null, solution: { txt: 'Vs = (1 + frac(R2|R1)) × Ve', val: p.vs, u: 'V' } };
    }),
  },
  {
    id: 'ali1-sapp-choix', domaine: DOM, titre: 'Choisir l’amplification', noms: ['Rapport maximal', 'Tension d’entrée sans saturation'],
    gen: () => { const u = tire([0.2, 0.25, 0.4, 0.5]), A = tire([11, 23, 48]); return { u, A, amax: 5 / u, vmax: 11 / A }; },
    build: epure((p, k) => {
      const tokens = {
        u: tok(`${nb(p.u, 2)} V`, 'Tension maximale du capteur', p.u, 'V'), pe: tok('5 V', 'Pleine échelle du CAN', 5, 'V'),
        sat: tok('11 V', 'Tension de saturation de l’ALI', 11, 'V'), A: tok(`A = ${p.A}`, 'Rapport d’amplification d’un autre montage', p.A, ''),
        T: tok('25 °C', 'Température de la salle', 25, '°C'), f: tok('50 Hz', 'Fréquence du signal d’essai', 50, 'Hz'),
      };
      const raisons = { T: 'La température ne sert pas au calcul.', f: 'La fréquence ne change pas l’amplification de ce montage (ALI idéal).' };
      const debut = ['Dans une salle à ', T('T'), ', un capteur donne au plus ', T('u'), ' ; il est suivi d’un CAN de pleine échelle ', T('pe'), '. L’ALI sature à ', T('sat'), '. On teste aussi un montage de rapport ', T('A'), ' avec un signal sinusoïdal de ', T('f'), '. '];
      return k === 0
        ? { tokens, derivees: ['A max = frac(pleine échelle|tension maximale)'], texte: [...debut, 'Quel rapport d’amplification maximal peut-on choisir sans dépasser la pleine échelle du CAN ?'], utiles: ['u', 'pe'], raisons: { ...raisons, sat: 'La saturation (11 V) est au-dessus de 5 V : la pleine échelle limite d’abord.', A: 'Ce rapport concerne l’autre montage.' },
          cherche: { bonne: 'Le rapport d’amplification maximal (sans unité)', faux: ['La tension de saturation', 'La tension de sortie', 'Le quantum'] }, manque: null, solution: { txt: 'A max = frac(5|tension maximale)', val: p.amax, u: '' } }
        : { tokens, derivees: ['Ve max = frac(Vsat|A)'], texte: [...debut, 'Pour l’autre montage, quelle amplitude d’entrée maximale évite la saturation ?'], utiles: ['sat', 'A'], raisons: { ...raisons, u: 'La tension du capteur ne fixe pas la limite de saturation.', pe: 'La pleine échelle du CAN n’intervient pas dans la saturation de l’ALI.' },
          cherche: { bonne: 'L’amplitude maximale de Ve (en V)', faux: ['Le rapport d’amplification', 'La tension de saturation', 'La pleine échelle'] }, manque: null, solution: { txt: 'Ve max = frac(11|A)', val: p.vmax, u: 'V' } };
    }),
  },
];
