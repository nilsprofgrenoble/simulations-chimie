// Exercices ANA, VAL et S'APP de la simulation 377 « Suivi cinétique : déterminer l'ordre et la constante de vitesse » (TSTL, PCM, séquence 5). Préfixe : suivc-.
// Capacités visées (jamais affichées) : déterminer l'ordre et la constante de vitesse à partir de données d'un suivi cinétique ; déterminer le temps de
// demi-réaction ; réaliser et exploiter un suivi cinétique. Situations originales (aucune espèce ni valeur des documents du cours).
const DOM = 'Cinétique : suivi cinétique et ordre de réaction';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const SUIVC_ANA = [
  { id: 'suivc-ana-ln', domaine: DOM, titre: 'Le tracé du logarithme',
    enonce: 'Lors du suivi d’une réaction A + autres réactifs (en excès) → produits, un élève trace ln(frac([A]|[A]₀)) en fonction du temps. Les points sont alignés sur une droite décroissante qui passe par l’origine.', q: 'Par rapport au réactif A, la réaction est :', options: [
      V('d’ordre 1', 'ln(frac([A]|[A]₀)) = −k t est une droite passant par l’origine : c’est la signature de [A] = [A]₀ exp(−k t), l’ordre 1.'),
      F('d’ordre 0, car la droite descend', 'À l’ordre 0, c’est [A](t) elle-même qui est une droite ; ici c’est son logarithme.'),
      F('d’ordre 2, car on a dû prendre le logarithme', 'Le logarithme linéarise justement la loi exponentielle de l’ordre 1.'),
      F('impossible à dire sans tracer [A] = f(t) aussi', 'Un tracé de ln(frac([A]|[A]₀)) linéaire et passant par l’origine suffit à conclure.'),
    ] },
  { id: 'suivc-ana-demi', domaine: DOM, titre: 'Deux concentrations initiales',
    enonce: 'On réalise deux suivis d’une même réaction, à la même température. Avec [A]₀ = 0,050 mol/L, on lit t½ = 12 min ; avec [A]₀ = 0,100 mol/L, on lit t½ = 24 min.', q: 'Ces résultats indiquent que la réaction est :', options: [
      V('d’ordre 0 par rapport à A', 't½ double quand [A]₀ double : t½ est proportionnel à [A]₀, comme t½ = frac([A]₀|2k) à l’ordre 0.'),
      F('d’ordre 1 par rapport à A', 'À l’ordre 1, t½ = frac(ln 2|k) ne dépend pas de [A]₀ : il serait resté égal à 12 min.'),
      F('plus rapide avec [A]₀ = 0,100 mol/L', 'Il faut plus de temps pour consommer la moitié du réactif : ce n’est pas plus rapide en durée.'),
      F('impossible à classer sans tracer de courbe', 'La comparaison des t½ pour deux [A]₀ est justement une méthode pour trouver l’ordre.'),
    ] },
  { id: 'suivc-ana-lambda', domaine: DOM, titre: 'Choisir la longueur d’onde du suivi',
    enonce: 'On veut suivre au spectrophotomètre la décoloration d’une solution violette. Son spectre d’absorption présente un maximum vers 550 nm (lumière jaune-vert) ; les autres espèces du milieu n’absorbent pas dans le visible.', q: 'On règle le spectrophotomètre :', options: [
      V('vers 550 nm, au maximum d’absorption', 'Au maximum d’absorption, une variation de concentration donne la plus grande variation d’absorbance : la mesure est la plus précise.'),
      F('vers 420 nm, la couleur violette de la solution', 'Une solution violette absorbe surtout la couleur complémentaire (jaune-vert), pas le violet.'),
      F('à n’importe quelle longueur d’onde du visible', 'L’absorbance dépend de la longueur d’onde : loin du maximum, la mesure est peu sensible.'),
      F('vers 800 nm, pour ne pas être gêné par la couleur', 'À 800 nm, l’espèce violette n’absorbe presque pas : on ne verrait pas la décoloration.'),
    ] },
  { id: 'suivc-ana-pente', domaine: DOM, titre: 'Lire k sur une droite',
    enonce: 'Le tracé de ln(frac([A]|[A]₀)) en fonction du temps (en secondes) est une droite passant par l’origine, de coefficient directeur −0,012 s⁻¹.', q: 'La constante de vitesse de la réaction est :', options: [
      V('k = 0,012 s⁻¹', 'À l’ordre 1, ln(frac([A]|[A]₀)) = −k t : la pente vaut −k, donc k = 0,012 s⁻¹.'),
      F('k = −0,012 s⁻¹', 'La constante de vitesse est positive : k = − pente.'),
      F('k = 0,012 mol·L⁻¹·s⁻¹', 'Cette unité est celle de k à l’ordre 0 ; ici, ordre 1, k s’exprime en s⁻¹.'),
      F('k = ln(0,012) s⁻¹', 'La pente donne directement −k : on ne reprend pas de logarithme.'),
    ] },
];

export const SUIVC_VAL = [
  P({ id: 'suivc-val-court', domaine: DOM, niveau: 2, titre: 'Un suivi de trois minutes', plausible: false,
    enonce: 'Une réaction a un temps de demi-réaction d’environ 20 min. Un élève mesure [A] toutes les 30 s pendant 3 min seulement ; ses points semblent alignés sur une droite. Il conclut : « la réaction est d’ordre 0 ».',
    reperes: [['Durée du suivi', '3 min'], ['Temps de demi-réaction', 'environ 20 min']],
    ver: 'Sur 3 min, soit moins d’un sixième de t½, le début d’une exponentielle ressemble à une droite : la conclusion n’est pas justifiée. Il faut suivre la réaction pendant au moins 2 à 3 t½ (40 à 60 min) avant de choisir entre ordre 0 et ordre 1.',
    q2: 'Que fallait-il faire ?',
    options: [
      V('suivre au moins 2 à 3 t½ avant de conclure', 'Sur 40 à 60 min, la courbure d’une loi d’ordre 1 devient nette ; une loi d’ordre 0 resterait droite.'),
      F('mesurer plus souvent pendant les mêmes 3 minutes', 'Plus de points sur une durée trop courte ne montrent toujours pas la courbure.'),
      F('changer de longueur d’onde pour avoir une droite plus nette', 'La longueur d’onde change la sensibilité, pas l’allure de la loi [A](t).'),
    ] }),
  P({ id: 'suivc-val-k', domaine: DOM, niveau: 1, titre: 'Constante de vitesse d’après les absorbances', plausible: true,
    enonce: 'Lors d’un suivi d’ordre 1, l’absorbance passe de A₀ = 0,960 à t = 0 à A = 0,194 à t = 40 min. Un élève écrit : « k = frac(ln(frac(0,960|0,194))|40) = frac(1,60|40) = 0,040 min⁻¹. »',
    reperes: [['Ordre de la réaction', '1'], ['Loi de Beer-Lambert', 'A proportionnelle à [A]']],
    ver: 'Le calcul est correct : comme A est proportionnelle à [A], frac([A]|[A]₀) = frac(A|A₀), et ln(frac(0,960|0,194)) = 1,60. Donc k = 0,040 min⁻¹, ce qui donne t½ = frac(ln 2|k) ≈ 17 min : à 40 min (plus de 2 t½), A est bien tombée sous le quart de A₀.',
    q2: 'Pourquoi peut-on utiliser les absorbances sans connaître ε ?',
    options: [
      V('A est proportionnelle à [A] : le rapport est le même', 'frac(A|A₀) = frac(ε ℓ [A]|ε ℓ [A]₀) = frac([A]|[A]₀) : ε et ℓ se simplifient.'),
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
    id: 'suivc-sapp-absorbance', domaine: DOM, titre: 'Un suivi spectrophotométrique d’ordre 1', noms: ['Concentration à une date', 'Constante de vitesse'],
    gen: () => { for (;;) { const p = { eps: tire([2.0e4, 5.0e4, 8.0e4]), A0: tire([0.90, 1.05, 1.20]), k: tire([0.020, 0.030, 0.050]), t: tire([15, 20, 30]), lam: tire([480, 560, 610]), V: tire([2.0, 3.0]) }; p.A = Math.round(p.A0 * Math.exp(-p.k * p.t) * 1000) / 1000; if (p.A > 0.1) return p; } },
    build: epure((p, q) => {
      const tokens = {
        eps: tok(`${sci(p.eps)} L·mol⁻¹·cm⁻¹`, 'Coefficient d’absorption molaire', p.eps, 'L·mol⁻¹·cm⁻¹'), ell: tok('1,0 cm', 'Épaisseur de la cuve', 1, 'cm'),
        A0: tok(fr(p.A0.toFixed(3)), 'Absorbance au mélange (t = 0)', p.A0, ''), A: tok(fr(p.A.toFixed(3)), 'Absorbance à la date t', p.A, ''),
        t: tok(`${p.t} min`, 'Date de la mesure', p.t, 'min'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'), V: tok(`${fr(p.V.toFixed(1))} mL`, 'Volume de la cuve', p.V, 'mL'),
      };
      const debut = ['On suit la disparition d’une espèce colorée, seule à absorber à ', T('lam'), ', dans une cuve de ', T('V'), ' d’épaisseur ', T('ell'), '. Son coefficient d’absorption molaire vaut ', T('eps'), '. L’absorbance vaut ', T('A0'), ' au mélange des réactifs et ', T('A'), ' à la date ', T('t'), '. La réaction est d’ordre 1 par rapport à l’espèce colorée. '];
      if (q === 0) return { tokens, derivees: ['[A] = frac(A|ε ℓ)'], texte: [...debut, 'Quelle est la concentration de l’espèce colorée à la date de la mesure ?'], utiles: ['A', 'eps', 'ell'],
        raisons: { A0: 'L’absorbance initiale donnerait la concentration initiale, pas celle à la date t.', t: 'La date ne sert pas à convertir une absorbance en concentration.', lam: 'La longueur d’onde est déjà prise en compte dans ε.', V: 'Le volume de la cuve ne change pas la concentration ; seule l’épaisseur ℓ compte.' },
        cherche: { bonne: 'La concentration à la date de la mesure', faux: ['La concentration initiale', 'La constante de vitesse', 'Le temps de demi-réaction'] },
        manque: null, solution: { txt: '[A] = frac(A|ε ℓ)', val: p.A / p.eps, u: 'mol/L' } };
      return { tokens, derivees: ['frac([A]|[A]₀) = frac(A|A₀)', 'k = frac(ln(frac(A₀|A))|t)'], texte: [...debut, 'Quelle est la constante de vitesse k de la réaction ?'], utiles: ['A0', 'A', 't'],
        raisons: { eps: 'ε se simplifie dans le rapport frac(A|A₀) = frac([A]|[A]₀).', ell: 'ℓ se simplifie dans le rapport des absorbances.', lam: 'La longueur d’onde ne sert pas au calcul de k.', V: 'Le volume de la cuve ne sert pas au calcul de k.' },
        cherche: { bonne: 'La constante de vitesse', faux: ['La concentration à la date de la mesure', 'Le temps de demi-réaction', 'La concentration initiale'] },
        manque: null, solution: { txt: 'k = frac(ln(frac(A₀|A))|t)', val: Math.log(p.A0 / p.A) / p.t, u: 'min⁻¹' } };
    }),
  },
  {
    id: 'suivc-sapp-ordre0', domaine: DOM, titre: 'Un suivi d’ordre 0', noms: ['Constante de vitesse', 'Temps de demi-réaction'],
    gen: () => { for (;;) { const p = { c0: tire([40, 50, 60]), k: tire([0.8, 1.0, 1.5]), t: tire([10, 15, 20]), T: tire([30, 37]), lam: tire([405, 420]) }; p.c = p.c0 - p.k * p.t; if (p.c > 0.3 * p.c0) return p; } },
    build: epure((p, q) => {
      const tokens = {
        c0: tok(`${p.c0} µmol/L`, 'Concentration au mélange (t = 0)', p.c0, 'µmol/L'), c: tok(`${fr(p.c.toFixed(1))} µmol/L`, 'Concentration à la date t', p.c, 'µmol/L'),
        t: tok(`${p.t} min`, 'Date de la mesure', p.t, 'min'), T: tok(`${p.T} °C`, 'Température du milieu', p.T, '°C'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'),
      };
      const debut = ['Un substrat coloré est hydrolysé par une enzyme saturée, à ', T('T'), '. Le suivi à ', T('lam'), ' donne une concentration de ', T('c0'), ' au mélange et de ', T('c'), ' à la date ', T('t'), '. Le tracé de [S] en fonction du temps est une droite : la réaction est d’ordre 0. '];
      if (q === 0) return { tokens, derivees: ['k = frac([S]₀ − [S]|t)'], texte: [...debut, 'Quelle est la constante de vitesse k, en mol·L⁻¹·min⁻¹ ?'], utiles: ['c0', 'c', 't'],
        raisons: { T: 'La température est déjà prise en compte dans k.', lam: 'La longueur d’onde ne sert pas au calcul de k.' },
        cherche: { bonne: 'La constante de vitesse', faux: ['Le temps de demi-réaction', 'La concentration restante', 'La durée d’épuisement du substrat'] },
        manque: null, solution: { txt: 'k = frac([S]₀ − [S]|t)', val: (p.c0 - p.c) / p.t * 1e-6, u: 'mol·L⁻¹·min⁻¹' } };
      return { tokens, derivees: ['k = frac([S]₀ − [S]|t)', 't½ = frac([S]₀|2k)'], texte: [...debut, 'Quel est le temps de demi-réaction ?'], utiles: ['c0', 'c', 't'],
        raisons: { T: 'La température est déjà prise en compte dans k.', lam: 'La longueur d’onde ne sert pas au calcul de t½.' },
        cherche: { bonne: 'Le temps de demi-réaction', faux: ['La constante de vitesse', 'La durée d’épuisement du substrat', 'La concentration restante'] },
        manque: null, solution: { txt: 't½ = frac([S]₀|2k)', val: p.c0 / (2 * (p.c0 - p.c) / p.t), u: 'min' } };
    }),
  },
];
