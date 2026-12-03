// Exercices ANA, VAL et S'APP de la simulation 376 « Loi de vitesse : ordre 0, ordre 1 et temps de demi-réaction » (TSTL, PCM, séquence 5). Préfixe : loiv-.
// Capacités visées (jamais affichées) : établir la loi d'évolution de la concentration pour une réaction d'ordre 0 ou 1 ; déterminer le temps de demi-réaction ;
// constante de vitesse et son unité. Situations originales : aucune espèce ni valeur des documents du cours (eau oxygénée, peroxodisulfate, phosphine, N₂O₅, saccharose, méthanol).
const LN2 = Math.LN2;
const DOM = 'Cinétique : loi de vitesse, ordres 0 et 1';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const LOIV_ANA = [
  { id: 'loiv-ana-vitesse0', domaine: DOM, titre: 'Vitesse initiale d’une réaction d’ordre 0',
    enonce: 'Une réaction est d’ordre 0 par rapport au réactif A : sa loi de vitesse est v = k. On refait l’expérience à la même température, avec une concentration initiale [A]₀ deux fois plus grande.', q: 'La vitesse de disparition de A au début de la réaction est :', options: [
      V('la même que dans la première expérience', 'À l’ordre 0, v = k ne dépend pas de [A] : à la même température, la vitesse reste la même.'),
      F('deux fois plus grande, car il y a deux fois plus de A', 'Ce serait vrai à l’ordre 1 (v = k [A]) ; à l’ordre 0, la vitesse ne dépend pas de [A].'),
      F('deux fois plus petite', 'Aucune loi de vitesse du programme ne fait diminuer v quand [A] augmente.'),
      F('quatre fois plus grande', 'Cela correspondrait à un ordre 2 (v = k [A]²) : ici l’ordre est 0.'),
    ] },
  { id: 'loiv-ana-demi0', domaine: DOM, titre: 'Temps de demi-réaction et concentration initiale (ordre 0)',
    enonce: 'Pour une réaction d’ordre 0 par rapport à A, le temps de demi-réaction vaut t½ = frac([A]₀|2k). On triple la concentration initiale [A]₀, à la même température.', q: 'Le nouveau temps de demi-réaction est :', options: [
      V('trois fois plus grand', 't½ = frac([A]₀|2k) est proportionnel à [A]₀ : il est multiplié par 3.'),
      F('le même, car k ne change pas', 'C’est le cas à l’ordre 1 (t½ = frac(ln 2|k)) ; à l’ordre 0, t½ dépend de [A]₀.'),
      F('trois fois plus petit, car la réaction est plus rapide', 'La vitesse v = k ne change pas ; il y a trois fois plus de A à faire disparaître.'),
      F('neuf fois plus grand', '[A]₀ apparaît à la puissance 1 dans t½ = frac([A]₀|2k).'),
    ] },
  { id: 'loiv-ana-courbe1', domaine: DOM, titre: 'Allure de [A](t) à l’ordre 1',
    enonce: 'Une réaction est d’ordre 1 par rapport au réactif A, les autres réactifs étant en grand excès : [A](t) = [A]₀ exp(−k t).', q: 'La courbe [A] en fonction du temps est :', options: [
      V('une courbe de plus en plus plate, qui ne s’annule jamais', 'exp(−k t) diminue de plus en plus lentement et reste positive : [A] est divisée par 2 à chaque t½.'),
      F('une droite décroissante, qui atteint zéro au bout de deux t½', 'C’est l’allure d’une réaction d’ordre 0 : [A] = [A]₀ − k t.'),
      F('une droite croissante passant par l’origine', 'Le réactif disparaît : [A] diminue au cours du temps.'),
      F('une courbe qui atteint zéro au bout d’un seul t½, exactement', 'Au bout d’un t½, il reste la moitié de A, pas zéro.'),
    ] },
  { id: 'loiv-ana-unite', domaine: DOM, titre: 'L’ordre d’après l’unité de k',
    enonce: 'Une documentation donne la constante de vitesse d’une réaction : k = 0,15 s⁻¹, sans préciser l’ordre. La vitesse de disparition v s’exprime en mol·L⁻¹·s⁻¹ et la concentration en mol·L⁻¹.', q: 'Par rapport au réactif A, la réaction est :', options: [
      V('d’ordre 1', 'v = k [A] donne k = frac(v|[A]) en s⁻¹ ; à l’ordre 0, k aurait l’unité de v, mol·L⁻¹·s⁻¹.'),
      F('d’ordre 0', 'À l’ordre 0, v = k : k aurait la même unité que v, mol·L⁻¹·s⁻¹.'),
      F('impossible à dire sans courbe expérimentale', 'L’unité de k suffit ici : s⁻¹ correspond à v = k [A].'),
      F('d’ordre 1 ou 0, car l’unité ne dépend pas de l’ordre', 'L’unité de k change avec l’ordre : c’est justement ce qui permet de conclure.'),
    ] },
];

export const LOIV_VAL = [
  P({ id: 'loiv-val-demi0', domaine: DOM, niveau: 2, titre: 'Temps de demi-réaction d’une réaction d’ordre 0', plausible: false,
    enonce: 'Une réaction est d’ordre 0 par rapport à A, avec [A]₀ = 0,10 mol/L et k = 2,0 × 10⁻³ mol·L⁻¹·s⁻¹. Un élève écrit : « t½ = frac(ln 2|k) = frac(0,693|2,0 × 10⁻³) = 3,5 × 10² s. »',
    reperes: [['Ordre de la réaction', '0'], ['Unité de k', 'mol·L⁻¹·s⁻¹']],
    ver: 'À l’ordre 0, t½ = frac([A]₀|2k) = frac(0,10|2 × 2,0 × 10⁻³) = 25 s. De plus, frac(ln 2|k) aurait ici l’unité L·mol⁻¹·s, qui n’est pas une durée : l’élève a pris la formule de l’ordre 1.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('formule de l’ordre 1 : à l’ordre 0, t½ = frac([A]₀|2k)', 'À l’ordre 0, [A]₀ − k t½ = frac([A]₀|2) donne t½ = frac([A]₀|2k) = 25 s.'),
      F('il a oublié de convertir k en mol·L⁻¹·min⁻¹ avant de calculer', 'Les secondes conviennent : c’est la formule qui ne correspond pas à l’ordre 0.'),
      F('il devait multiplier par [A]₀ au lieu de diviser par la constante k', 't½ = [A]₀ × k n’aurait pas l’unité d’une durée non plus.'),
    ] }),
  P({ id: 'loiv-val-conc1', domaine: DOM, niveau: 1, titre: 'Concentration d’un réactif à l’ordre 1', plausible: true,
    enonce: 'Une réaction est d’ordre 1 par rapport à A, avec [A]₀ = 5,0 × 10⁻³ mol/L et k = 0,020 min⁻¹. Un élève calcule la concentration au bout de 50 min : « [A] = 5,0 × 10⁻³ × exp(−0,020 × 50) = 1,8 × 10⁻³ mol/L. »',
    reperes: [['Ordre de la réaction', '1'], ['Produit k t', '1,0 (sans unité)']],
    ver: 'Le calcul est correct : k t = 0,020 × 50 = 1,0 et exp(−1,0) = 0,37, donc [A] = 5,0 × 10⁻³ × 0,37 = 1,8 × 10⁻³ mol/L. C’est inférieur à frac([A]₀|2), ce qui est cohérent car 50 min dépasse t½ = frac(ln 2|k) ≈ 35 min.',
    q2: 'Quel contrôle rapide confirme l’ordre de grandeur ?',
    options: [
      V('t½ ≈ 35 min < 50 min : [A] est sous frac([A]₀|2)', 't½ = frac(0,693|0,020) ≈ 35 min ; après plus d’un t½, il reste moins de la moitié de A.'),
      F('[A] doit être nulle, car la durée écoulée dépasse t½', 'À l’ordre 1, [A] ne s’annule jamais en un temps fini.'),
      F('[A] doit valoir exactement frac([A]₀|2), car k t = 1', 'k t = ln 2 ≈ 0,69 correspond à la moitié ; ici k t = 1,0.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const sci = (x, cs = 2) => { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${fr(m)} × 10^${Number(e)}`; };

export const LOIV_SAPP = [
  {
    id: 'loiv-sapp-ordre0', domaine: DOM, titre: 'Une hydrolyse enzymatique d’ordre 0', noms: ['Concentration restante', 'Temps de demi-réaction'],
    gen: () => { for (;;) { const p = { c0: tire([0.10, 0.15, 0.25]), k: tire([2.5e-3, 3.0e-3, 5.0e-3]), t: tire([6, 10, 12, 15]), T: tire([30, 37]), V: tire([50, 100]) }; const c = p.c0 - p.k * p.t, th = p.c0 / (2 * p.k); if (c > 0.15 * p.c0 && Math.abs(p.t - th) / th > 0.15) return p; } },
    build: epure((p, q) => {
      const tokens = {
        c0: tok(`${fr(p.c0.toFixed(2))} mol/L`, 'Concentration initiale du substrat', p.c0, 'mol/L'), k: tok(`${sci(p.k)} mol·L⁻¹·min⁻¹`, 'Constante de vitesse', p.k, 'mol·L⁻¹·min⁻¹'),
        t: tok(`${p.t} min`, 'Durée écoulée', p.t, 'min'), T: tok(`${p.T} °C`, 'Température du milieu', p.T, '°C'), V: tok(`${p.V} mL`, 'Volume de la solution', p.V, 'mL'),
      };
      const debut = ['Dans ', T('V'), ' de solution maintenue à ', T('T'), ', une enzyme hydrolyse un substrat de concentration initiale ', T('c0'), '. Le substrat est en grand excès : l’enzyme est saturée et la réaction est d’ordre 0 par rapport au substrat, de constante de vitesse ', T('k'), '. '];
      if (q === 0) return { tokens, derivees: ['[A](t) = [A]₀ − k t'], texte: [...debut, 'Quelle est la concentration du substrat au bout de ', T('t'), ' ?'], utiles: ['c0', 'k', 't'],
        raisons: { T: 'La température est déjà prise en compte dans la valeur de k.', V: 'On raisonne sur des concentrations : le volume ne sert pas.' },
        cherche: { bonne: 'La concentration restante du substrat', faux: ['La concentration de substrat disparu', 'Le temps de demi-réaction', 'La vitesse de disparition du substrat'] },
        manque: null, solution: { txt: '[A] = [A]₀ − k t', val: p.c0 - p.k * p.t, u: 'mol/L' } };
      return { tokens, derivees: ['t½ = frac([A]₀|2k)'], texte: [...debut, 'Quel est le temps de demi-réaction ?'], utiles: ['c0', 'k'],
        raisons: { T: 'La température est déjà prise en compte dans la valeur de k.', V: 'On raisonne sur des concentrations : le volume ne sert pas.' },
        cherche: { bonne: 'Le temps de demi-réaction', faux: ['La durée d’épuisement du substrat', 'La concentration restante du substrat', 'La constante de vitesse'] },
        manque: null, solution: { txt: 't½ = frac([A]₀|2k)', val: p.c0 / (2 * p.k), u: 'min' } };
    }),
  },
  {
    id: 'loiv-sapp-ordre1', domaine: DOM, titre: 'Une décoloration d’ordre 1', noms: ['Concentration restante', 'Temps de demi-réaction'],
    gen: () => { for (;;) { const p = { c0: tire([3.0e-5, 4.0e-5, 6.0e-5]), k: tire([0.025, 0.030, 0.050]), t: tire([10, 15, 25, 40]), lam: tire([590, 630, 520]), V: tire([2.0, 3.0]) }; if (Math.abs(p.t * p.k - LN2) > 0.12) return p; } },
    build: epure((p, q) => {
      const tokens = {
        c0: tok(`${sci(p.c0)} mol/L`, 'Concentration initiale du colorant', p.c0, 'mol/L'), k: tok(`${fr(p.k)} min⁻¹`, 'Constante de vitesse', p.k, 'min⁻¹'),
        t: tok(`${p.t} min`, 'Durée écoulée', p.t, 'min'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'), V: tok(`${fr(p.V.toFixed(1))} mL`, 'Volume de la cuve', p.V, 'mL'),
      };
      const debut = ['Un colorant de concentration initiale ', T('c0'), ' est décoloré par un oxydant en grand excès. On suit la réaction dans une cuve de ', T('V'), ' au spectrophotomètre réglé sur ', T('lam'), '. La réaction est d’ordre 1 par rapport au colorant, avec une constante de vitesse ', T('k'), '. '];
      if (q === 0) return { tokens, derivees: ['[A](t) = [A]₀ exp(−k t)'], texte: [...debut, 'Quelle est la concentration du colorant au bout de ', T('t'), ' ?'], utiles: ['c0', 'k', 't'],
        raisons: { lam: 'La longueur d’onde sert à la mesure, pas au calcul de la concentration à partir de la loi.', V: 'Le volume de la cuve ne change pas une concentration.' },
        cherche: { bonne: 'La concentration restante du colorant', faux: ['La concentration de colorant disparu', 'Le temps de demi-réaction', 'L’absorbance de la solution'] },
        manque: null, solution: { txt: '[A] = [A]₀ exp(−k t)', val: p.c0 * Math.exp(-p.k * p.t), u: 'mol/L' } };
      return { tokens, derivees: ['t½ = frac(ln 2|k)'], texte: [...debut, 'Quel est le temps de demi-réaction ?'], utiles: ['k'],
        raisons: { c0: 'À l’ordre 1, t½ = frac(ln 2|k) ne dépend pas de la concentration initiale.', lam: 'La longueur d’onde sert à la mesure, pas au calcul de t½.', V: 'Le volume de la cuve ne change pas t½.' },
        cherche: { bonne: 'Le temps de demi-réaction', faux: ['La durée pour que le colorant disparaisse entièrement', 'La concentration restante du colorant', 'La constante de vitesse'] },
        manque: null, solution: { txt: 't½ = frac(ln 2|k)', val: LN2 / p.k, u: 'min' } };
    }),
  },
];
