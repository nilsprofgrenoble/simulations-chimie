// Exercices ANA, VAL et S'APP de la simulation 377 « Suivi cinétique : déterminer l'ordre et la constante de vitesse » (TSTL, PCM, séquence 5). Préfixe : suivc-.
// Capacités visées (jamais affichées) : déterminer l'ordre et la constante de vitesse à partir de données d'un suivi cinétique ; déterminer le temps de
// demi-réaction ; réaliser et exploiter un suivi cinétique. Situations originales (aucune espèce ni valeur des documents du cours).
const DOM = 'Cinétique : suivi cinétique et ordre de réaction';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const SUIVC_ANA = [
  { id: 'suivc-ana-ln', domaine: DOM, titre: 'Le tracé du logarithme pour un ordre 0',
    enonce: 'Une réaction est d’ordre 0 par rapport à A, les autres réactifs étant en excès : [A] = [A]₀ − k t. Au lieu de tracer [A] en fonction du temps, un élève remplace ce tracé par celui de ln(frac([A]|[A]₀)) en fonction du temps.', q: 'Les points du nouveau tracé seront :', options: [
      V('sur une courbe qui n’est pas une droite', 'Le logarithme linéarise une loi exponentielle (ordre 1), pas une loi affine : ln(1 − frac(k t|[A]₀)) n’est pas proportionnel à t.'),
      F('alignés sur une droite décroissante passant par l’origine', 'Cette droite est la signature de l’ordre 1, c’est-à-dire d’une loi exponentielle : ce n’est pas la loi donnée.'),
      F('alignés sur une droite croissante, car le logarithme inverse le sens de variation', 'La fonction ln est croissante : elle conserve le sens de variation de [A], qui diminue ici.'),
      F('alignés sur la même droite que [A] en fonction de t', 'Un logarithme ne laisse pas une droite inchangée : il déforme les valeurs.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ln ne rend linéaire en t que la loi exponentielle de l’ordre 1', 'Appliquer ln à une loi affine en t donne une courbe, qui se creuse à mesure que [A] s’approche de zéro.'),
      F('le logarithme transforme toute décroissance en droite', 'Le logarithme n’a cet effet que sur une loi exponentielle : sur une autre loi de décroissance, il ne donne pas une droite.'),
      F('une droite en t reste une droite quelle que soit la grandeur tracée', 'Une transformation comme ln n’est pas linéaire : elle ne conserve pas l’alignement des points.'),
    ] } },
  { id: 'suivc-ana-demi', domaine: DOM, titre: 'Deux concentrations initiales',
    enonce: 'On réalise deux suivis d’une même réaction, à la même température, en doublant la concentration initiale. Avec [A]₀ = 0,050 mol/L, on lit t½ = 12 min ; avec [A]₀ = 0,100 mol/L, on lit t½ = 24 min.', q: 'Ces résultats indiquent que la réaction est :', options: [
      V('d’ordre 0 par rapport à A', 't½ double quand [A]₀ double : t½ est proportionnel à [A]₀, comme t½ = frac([A]₀|2k) à l’ordre 0.'),
      F('d’ordre 1 par rapport à A', 'Un t½ indépendant de [A]₀ caractériserait l’ordre 1 : ici, t½ a doublé.'),
      F('plus rapide avec [A]₀ = 0,100 mol/L', 'Il faut plus de temps pour consommer la moitié du réactif : ce n’est pas une réaction plus rapide en durée.'),
      F('impossible à classer sans tracer de courbe', 'Comparer les t½ obtenus pour deux [A]₀ est justement une méthode pour trouver l’ordre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('t½ est proportionnel à [A]₀ : il double quand [A]₀ double', 'Avec k constante, t½ = frac([A]₀|2k) varie comme [A]₀ : c’est le comportement de l’ordre 0.'),
      F('t½ ne dépend jamais de [A]₀', 'Cette indépendance n’est vraie que pour une loi de vitesse précise : ici, t½ a varié avec [A]₀.'),
      F('la réaction ralentit quand [A]₀ augmente, donc k a diminué', 'k ne dépend pas de [A]₀ : seule la durée pour consommer la moitié du réactif a changé, car il y en a davantage.'),
    ] } },
  { id: 'suivc-ana-pente', domaine: DOM, titre: 'Demi-réaction d’après la pente',
    enonce: 'Le tracé de ln(frac([A]|[A]₀)) en fonction du temps (en secondes) est une droite passant par l’origine, de coefficient directeur −0,012 s⁻¹.', q: 'La moitié de A a disparu au bout de :', options: [
      V('environ 58 s', 'ln(frac(1|2)) = −0,012 t donne t = frac(ln 2|0,012) ≈ 58 s.'),
      F('environ 83 s', 'frac(1|0,012) est la durée au bout de laquelle ln(frac([A]|[A]₀)) vaut −1, c’est-à-dire où il reste environ 37 % de A : pas la moitié.'),
      F('environ 42 s', 'Cette durée suppose que ln(frac([A]|[A]₀)) vaut −0,5 à la moitié : or ce n’est pas le logarithme de frac(1|2).'),
      F('environ 8,3 × 10⁻³ s', 'On a multiplié ln 2 par 0,012 au lieu de le diviser : la durée doit s’exprimer en secondes avec k en s⁻¹.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à la moitié, ln(frac([A]|[A]₀)) = ln(frac(1|2)) = −ln 2, et la pente vaut −k', 'On résout −ln 2 = −k t, donc t = frac(ln 2|k).'),
      F('à la moitié, ln(frac([A]|[A]₀)) vaut −0,5', 'C’est le rapport frac([A]|[A]₀) qui vaut 0,5 ; son logarithme népérien vaut −0,69.'),
      F('la pente de la droite est la durée de demi-réaction', 'La pente est −k, une grandeur en s⁻¹ : ce n’est pas une durée.'),
    ] } },
];

export const SUIVC_VAL = [
  P({ id: 'suivc-val-court', domaine: DOM, niveau: 2, titre: 'Un suivi de trois minutes', plausible: false,
    enonce: 'Une réaction a un temps de demi-réaction d’environ 20 min. Un élève mesure [A] toutes les 30 s pendant 3 min seulement ; ses points semblent alignés sur une droite. Il conclut : « la réaction est d’ordre 0 ».',
    reperes: [['Durée d’un suivi cinétique en TP', 'de quelques dizaines de minutes à une heure'], ['ln 2', '≈ 0,69']],
    estimation: { q: 'Quelle fraction de la quantité initiale de A a disparu pendant ces 3 minutes ?', aide: '3 min représentent une petite fraction de t½ : estimez de combien [A] a baissé.', conclusion: 'Moins de 10 % de A a disparu : sur une si petite variation, les points ne permettent pas de trancher, la conclusion n’est pas plausible.', options: [
      V('environ 10 %', 'Après 3 min sur t½ = 20 min, [A] a perdu environ 10 % de sa valeur : la courbure éventuelle est à peine visible.'),
      F('environ la moitié', 'La moitié ne disparaît qu’au bout de t½ = 20 min, bien plus longtemps que 3 min.'),
      F('presque tout', 'Il faudrait plusieurs t½ pour faire disparaître presque tout A : 3 min représentent une fraction de t½.'),
    ] },
    ver: 'Sur 3 min, soit moins d’un sixième de t½, le début d’une exponentielle ressemble à une droite : la conclusion n’est pas justifiée. Il faut suivre la réaction pendant au moins 2 à 3 t½ (40 à 60 min) avant de choisir entre ordre 0 et ordre 1.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('suivi trop court : il faut au moins 2 à 3 t½', 'Sur 40 à 60 min, la courbure d’une loi d’ordre 1 devient nette ; une loi d’ordre 0 resterait droite.'),
      F('il a mesuré trop rarement pendant ces 3 minutes', 'Plus de points sur la même durée ne montreraient toujours pas la courbure.'),
      F('il a mal choisi la longueur d’onde du suivi', 'La longueur d’onde change la sensibilité de la mesure, pas l’allure de [A](t).'),
    ] }),
  P({ id: 'suivc-val-k', domaine: DOM, niveau: 1, titre: 'Constante de vitesse d’après les absorbances', plausible: true,
    enonce: 'Lors d’un suivi d’ordre 1, l’absorbance passe de A₀ = 0,960 à t = 0 à A = 0,194 à t = 40 min. Un élève écrit : « k = frac(ln(frac(0,960|0,194))|40) = frac(1,60|40) = 0,040 min⁻¹. »',
    reperes: [['Valeurs usuelles de k en TP', 'de 10⁻³ à 10⁻¹ min⁻¹'], ['ln 2', '≈ 0,69']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour k ?', aide: 'A a été divisée par environ 5 en 40 min : combien de temps de demi-réaction cela représente-t-il (2² = 4, 2³ = 8) ?', conclusion: 'Le résultat annoncé (0,040 min⁻¹) est dans l’ordre de grandeur attendu : il est plausible.', options: [
      V('de l’ordre de quelques 10⁻² min⁻¹', 'A est divisée par 5 en 40 min, soit un peu plus de 2 t½ : t½ ≈ 17 min, donc k = frac(0,69|17) ≈ 4 × 10⁻² min⁻¹.'),
      F('de l’ordre de quelques min⁻¹', 'Avec une telle constante, t½ serait de l’ordre de la dizaine de secondes : A tomberait presque à zéro en quelques minutes.'),
      F('de l’ordre de quelques 10⁻⁴ min⁻¹', 'Avec une telle constante, t½ dépasserait 1 000 min : A resterait quasi inchangée en 40 min.'),
    ] },
    ver: 'Le calcul est correct : comme A est proportionnelle à [A], frac([A]|[A]₀) = frac(A|A₀), et ln(frac(0,960|0,194)) = 1,60. Donc k = 0,040 min⁻¹, ce qui donne t½ = frac(ln 2|k) ≈ 17 min : à 40 min (plus de 2 t½), A est bien tombée sous le quart de A₀.',
    q2: 'Pourquoi peut-on utiliser les absorbances sans connaître ε ?',
    options: [
      V('A est proportionnelle à [A] (loi de Beer-Lambert) : le rapport est le même', 'Hypothèses : une seule espèce absorbe, solution assez diluée. Alors frac(A|A₀) = frac(ε ℓ [A]|ε ℓ [A]₀) = frac([A]|[A]₀) : ε et ℓ se simplifient.'),
      F('car ε vaut toujours 1 L·mol⁻¹·cm⁻¹, quelle que soit l’espèce', 'ε dépend de l’espèce et de la longueur d’onde ; il se simplifie, il ne vaut pas 1.'),
      F('car l’absorbance est égale à la concentration en mol/L', 'A = ε ℓ [A] : A n’est égale à [A] que si ε ℓ = 1, ce qui n’est pas le cas en général.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const sci = (x, cs = 2) => { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${fr(m)} × 10^${Number(e)}`; };

export const SUIVC_SAPP = [
  {
    id: 'suivc-sapp-absorbance', masquees: [0, 1], domaine: DOM, titre: 'Un suivi spectrophotométrique d’ordre 1', noms: ['Concentration à une date', 'Constante de vitesse'],
    gen: () => { for (;;) { const p = { eps: tire([2.0e4, 5.0e4, 8.0e4]), A0: tire([0.90, 1.05, 1.20]), k: tire([0.020, 0.030, 0.050]), t: tire([15, 20, 30]), lam: tire([480, 560, 610]), V: tire([2.0, 3.0]) }; p.A = Math.round(p.A0 * Math.exp(-p.k * p.t) * 1000) / 1000; if (p.A > 0.1) return p; } },
    build: epure((p, q) => {
      const tokens = {
        eps: tok(`${sci(p.eps)} L·mol⁻¹·cm⁻¹`, 'Coefficient d’absorption molaire', p.eps, 'L·mol⁻¹·cm⁻¹'), ell: tok('1,0 cm', 'Épaisseur de la cuve', 1, 'cm'),
        A0: tok(fr(p.A0.toFixed(3)), 'Absorbance au mélange (t = 0)', p.A0, ''), A: tok(fr(p.A.toFixed(3)), 'Absorbance à la date t', p.A, ''),
        t: tok(`${p.t} min`, 'Date de la mesure', p.t, 'min'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'), V: tok(`${fr(p.V.toFixed(1))} mL`, 'Volume de la cuve', p.V, 'mL'),
      };
      const debut = ['On suit la disparition d’une espèce colorée, seule à absorber à ', T('lam'), ', dans une cuve de ', T('V'), ' (épaisseur ', T('ell'), ') ; ε = ', T('eps'), '. L’absorbance vaut ', T('A0'), ' au mélange et ', T('A'), ' à la date ', T('t'), '. '];
      if (q === 0) return { tokens, derivees: ['[A] = frac(A|ε ℓ)'], texte: [...debut, 'Quelle est la concentration de l’espèce colorée à cette date ?'], utiles: ['A', 'eps', 'ell'],
        raisons: { A0: 'L’absorbance initiale donnerait la concentration initiale, pas celle à la date t.', t: 'La date ne sert pas à convertir une absorbance en concentration.', lam: 'La longueur d’onde est déjà prise en compte dans ε.', V: 'Le volume de la cuve ne change pas la concentration ; seule l’épaisseur ℓ compte.' },
        cherche: { bonne: 'La concentration à la date de la mesure', faux: ['La concentration initiale', 'La constante de vitesse', 'Le temps de demi-réaction'] },
        manque: null, solution: { txt: '[A] = frac(A|ε ℓ)', val: p.A / p.eps, u: 'mol/L' } };
      return { tokens, derivees: ['frac([A]|[A]₀) = frac(A|A₀)', 'k = frac(ln(frac(A₀|A))|t)'], texte: [...debut, 'La réaction est d’ordre 1 par rapport à cette espèce. Quelle est sa constante de vitesse k ?'], utiles: ['A0', 'A', 't'],
        raisons: { eps: 'ε se simplifie dans le rapport frac(A|A₀) = frac([A]|[A]₀).', ell: 'ℓ se simplifie dans le rapport des absorbances.', lam: 'La longueur d’onde ne sert pas au calcul de k.', V: 'Le volume de la cuve ne sert pas au calcul de k.' },
        cherche: { bonne: 'La constante de vitesse', faux: ['La concentration à la date de la mesure', 'Le temps de demi-réaction', 'La concentration initiale'] },
        manque: null, solution: { txt: 'k = frac(ln(frac(A₀|A))|t)', val: Math.log(p.A0 / p.A) / p.t, u: 'min⁻¹' } };
    }),
  },
  {
    id: 'suivc-sapp-ordre0', domaine: DOM, titre: 'Un suivi d’ordre 0', noms: ['Constante de vitesse'],
    gen: () => { for (;;) { const p = { c0: tire([40, 50, 60]), k: tire([0.8, 1.0, 1.5]), t: tire([10, 15, 20]), T: tire([30, 37]), lam: tire([405, 420]), eps: tire([1.5e4, 1.8e4, 2.4e4]) }; p.c = p.c0 - p.k * p.t; if (p.c > 0.3 * p.c0) return p; } },
    build: epure((p, q) => {
      const tokens = {
        c0: tok(`${p.c0} µmol/L`, 'Concentration au mélange (t = 0)', p.c0, 'µmol/L'), c: tok(`${fr(p.c.toFixed(1))} µmol/L`, 'Concentration à la date t', p.c, 'µmol/L'),
        t: tok(`${p.t} min`, 'Date de la mesure', p.t, 'min'), T: tok(`${p.T} °C`, 'Température du milieu', p.T, '°C'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'), eps: tok(`${sci(p.eps)} L·mol⁻¹·cm⁻¹`, 'Coefficient d’absorption molaire du substrat', p.eps, 'L·mol⁻¹·cm⁻¹'),
      };
      const debut = ['Un substrat coloré est hydrolysé par une enzyme saturée, à ', T('T'), '. Le suivi à ', T('lam'), ' (ε = ', T('eps'), ') donne une concentration de ', T('c0'), ' au mélange et de ', T('c'), ' à la date ', T('t'), '. Le tracé de [S] en fonction du temps est une droite : la réaction est d’ordre 0. '];
      return { tokens, derivees: ['k = frac([S]₀ − [S]|t)'], texte: [...debut, 'Quelle est la constante de vitesse k, en mol·L⁻¹·min⁻¹ ?'], utiles: ['c0', 'c', 't'],
        raisons: { T: 'La température est déjà prise en compte dans k.', lam: 'La longueur d’onde ne sert pas au calcul de k.', eps: 'Les concentrations sont déjà données : il n’y a pas d’absorbance à convertir.' },
        cherche: { bonne: 'La constante de vitesse', faux: ['Le temps de demi-réaction', 'La concentration restante', 'La durée d’épuisement du substrat'] },
        manque: null, solution: { txt: 'k = frac([S]₀ − [S]|t)', val: (p.c0 - p.c) / p.t * 1e-6, u: 'mol·L⁻¹·min⁻¹' } };
    }),
  },
];
