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
    enonce: 'Une enzyme saturée dégrade un substrat A : la réaction est d’ordre 0 par rapport à A et sa loi de vitesse est v = k. On refait l’expérience à la même température, avec une concentration initiale [A]₀ deux fois plus grande.', q: 'La vitesse de disparition de A au début de la réaction est :', options: [
      V('la même que dans la première expérience', 'v = k ne contient pas [A] : à température fixée, la vitesse initiale ne change pas.'),
      F('deux fois plus grande, car il y a deux fois plus de A', 'Ce raisonnement suppose une vitesse proportionnelle à [A] : relisez la loi de vitesse donnée dans l’énoncé.'),
      F('deux fois plus petite', 'Avoir plus de réactif ne peut pas ralentir la réaction : ce sens de variation n’a aucune justification.'),
      F('quatre fois plus grande', 'Un facteur 4 viendrait d’un carré de la concentration : ce n’est pas la loi de vitesse donnée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la loi de vitesse v = k ne fait pas intervenir [A]', 'La vitesse dépend de la température (par k) mais pas de la concentration : c’est ce que signifie « ordre 0 ».'),
      F('plus de réactif veut toujours dire plus de chocs, donc une réaction plus rapide', 'Cette intuition vaut pour certaines lois de vitesse seulement : c’est la loi de vitesse de la réaction qui décide, pas l’intuition.'),
      F('la constante k augmente quand [A]₀ augmente', 'k ne dépend pas des concentrations : elle dépend de la température (et de la présence d’un catalyseur).'),
    ] } },
  { id: 'loiv-ana-demi0', domaine: DOM, titre: 'Temps de demi-réaction et concentration initiale (ordre 0)',
    enonce: 'Pour une réaction d’ordre 0 par rapport à A, le temps de demi-réaction vaut t½ = frac([A]₀|2k). On triple la concentration initiale [A]₀, à la même température.', q: 'Le nouveau temps de demi-réaction est :', options: [
      V('trois fois plus grand', 'La relation donnée est proportionnelle à [A]₀, avec k inchangée : t½ est multiplié par 3.'),
      F('le même, car k ne change pas', 'Une durée de demi-réaction indépendante de [A]₀ est une propriété de l’ordre 1 seulement : ici, [A]₀ figure dans la relation.'),
      F('trois fois plus petit, car la réaction est plus rapide', 'La réaction n’est pas plus rapide (v = k est inchangée) et il y a davantage de réactif à consommer.'),
      F('neuf fois plus grand', 'Un facteur 9 viendrait d’un carré : [A]₀ n’apparaît qu’une fois, sans exposant, dans la relation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('t½ est proportionnel à [A]₀ : k reste le même', 'Avec la relation donnée, tripler [A]₀ triple t½ si k est inchangée.'),
      F('la vitesse v = k est la même, donc la durée est la même', 'La vitesse est la même, mais la quantité à consommer pour atteindre la moitié a triplé : la durée en dépend aussi.'),
      F('t½ ne dépend jamais de la concentration initiale', 'Cette indépendance n’est vraie que pour certaines lois de vitesse ; la relation donnée ici contient [A]₀.'),
    ] } },
  { id: 'loiv-ana-courbe1', domaine: DOM, titre: 'Concentration après trois temps de demi-réaction (ordre 1)',
    enonce: 'Une réaction est d’ordre 1 par rapport à A, les autres réactifs étant en grand excès : [A] diminue au cours du temps. Son temps de demi-réaction vaut t½ = 20 min et [A]₀ = 0,80 mol/L.', q: 'Au bout de 60 min, soit trois temps de demi-réaction, la concentration en A est :', options: [
      V('0,10 mol/L', 'À chaque t½, [A] est divisée par 2 : 0,80 → 0,40 → 0,20 → 0,10 mol/L.'),
      F('0 mol/L : le réactif a totalement disparu', 'Une disparition complète en un temps fini est la signature d’une loi linéaire (ordre 0), pas de la loi donnée ici.'),
      F('0,27 mol/L : la concentration est divisée par 3', 'La concentration n’est pas divisée par le nombre de t½ écoulés : le facteur 2 se répète à chaque t½.'),
      F('0,20 mol/L', 'Trois t½ correspondent à trois divisions par 2, pas à deux.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('[A] est divisée par 2 à chaque t½ : par 2 × 2 × 2 = 8 en 3 t½', 'La loi exponentielle fait décroître [A] d’un même facteur sur chaque durée t½.'),
      F('[A] diminue de la même quantité à chaque t½, donc il n’en reste plus', 'Une quantité constante retranchée par unité de temps caractérise l’ordre 0 ; à l’ordre 1, la quantité disparue diminue au cours du temps.'),
      F('3 t½ revient à diviser [A]₀ par 3', 'Le nombre de t½ joue le rôle d’un exposant (2 puissance 3), pas d’un diviseur.'),
    ] } },
  { id: 'loiv-ana-unite', domaine: DOM, titre: 'Prévoir d’après l’unité de k',
    enonce: 'Une documentation donne la constante de vitesse d’une réaction : k = 0,15 s⁻¹, sans préciser l’ordre. La vitesse de disparition v s’exprime en mol·L⁻¹·s⁻¹ et la concentration en mol·L⁻¹. On compare deux essais à la même température, le second avec une concentration initiale [A]₀ trois fois plus grande.', q: 'La vitesse initiale de disparition de A dans le second essai est :', options: [
      V('trois fois plus grande', 'Avec k en s⁻¹, la loi de vitesse est v = k [A] : la vitesse est proportionnelle à [A].'),
      F('la même', 'Une vitesse indépendante de [A] correspondrait à un k exprimé comme une vitesse, en mol·L⁻¹·s⁻¹ : ce n’est pas l’unité donnée.'),
      F('neuf fois plus grande', 'Un facteur 9 correspondrait à un carré de la concentration, donc à une autre unité de k.'),
      F('trois fois plus petite', 'Plus de réactif ne ralentit pas la réaction : ce sens de variation n’a pas de justification.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('k en s⁻¹ signifie v = k [A] : v est proportionnelle à [A]', 'Pour que v = k [A] s’exprime en mol·L⁻¹·s⁻¹, k doit s’exprimer en s⁻¹.'),
      F('k en s⁻¹ : la vitesse ne dépend d’aucune concentration', 'Si v ne dépendait pas de [A], k aurait la même unité que v.'),
      F('l’unité de k ne renseigne pas sur l’ordre de la réaction', 'L’unité de k change avec l’ordre de la réaction : c’est un moyen de le déterminer.'),
    ] } },
];

export const LOIV_VAL = [
  P({ id: 'loiv-val-demi0', domaine: DOM, niveau: 2, titre: 'Temps de demi-réaction d’une réaction d’ordre 0', plausible: false,
    enonce: 'Une réaction est d’ordre 0 par rapport à A, avec [A]₀ = 0,10 mol/L et k = 2,0 × 10⁻³ mol·L⁻¹·s⁻¹. Un élève écrit : « t½ = frac(ln 2|k) = frac(0,693|2,0 × 10⁻³) = 3,5 × 10² s. »',
    reperes: [['Une minute', '60 s'], ['Durée d’un suivi cinétique en TP', 'de quelques minutes à une heure']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour le temps de demi-réaction ?', aide: 'À l’ordre 0, A disparaît à vitesse constante : combien de temps faut-il pour perdre la moitié de [A]₀ à cette vitesse ?', conclusion: 'Le résultat de l’élève (3,5 × 10² s) est environ 14 fois plus grand que l’ordre de grandeur attendu (quelques dizaines de secondes) : il n’est pas plausible.', options: [
      V('de l’ordre de quelques dizaines de secondes', 'La vitesse vaut 2,0 × 10⁻³ mol·L⁻¹ par seconde : perdre 0,050 mol/L prend frac(0,050|2,0 × 10⁻³) = 25 s.'),
      F('de l’ordre de quelques centaines de secondes', 'Cet ordre de grandeur est celui du résultat de l’élève : refaites l’estimation en divisant la quantité à consommer par la vitesse.'),
      F('de l’ordre du centième de seconde', 'À cette vitesse, la concentration ne varie que de 2 × 10⁻³ mol/L par seconde : il faut bien plus d’une seconde pour en perdre la moitié.'),
    ] },
    ver: 'À l’ordre 0, t½ = frac([A]₀|2k) = frac(0,10|2 × 2,0 × 10⁻³) = 25 s. De plus, frac(ln 2|k) aurait ici l’unité L·mol⁻¹·s, qui n’est pas une durée : l’élève a pris la formule de l’ordre 1.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('formule de l’ordre 1 : à l’ordre 0, t½ = frac([A]₀|2k)', 'À l’ordre 0, [A]₀ − k t½ = frac([A]₀|2) donne t½ = frac([A]₀|2k) = 25 s.'),
      F('il a oublié de convertir k en mol·L⁻¹·min⁻¹ avant de calculer', 'Les secondes conviennent : c’est la formule qui ne correspond pas à l’ordre 0.'),
      F('il devait multiplier par [A]₀ au lieu de diviser par la constante k', 't½ = [A]₀ × k n’aurait pas l’unité d’une durée non plus.'),
    ] }),
  P({ id: 'loiv-val-conc1', domaine: DOM, niveau: 1, titre: 'Concentration d’un réactif à l’ordre 1', plausible: true,
    enonce: 'Une réaction est d’ordre 1 par rapport à A, avec [A]₀ = 5,0 × 10⁻³ mol/L et k = 0,020 min⁻¹. Un élève calcule la concentration au bout de 50 min : « [A] = 5,0 × 10⁻³ × exp(−0,020 × 50) = 1,8 × 10⁻³ mol/L. »',
    reperes: [['ln 2', '≈ 0,69'], ['Durée d’un suivi cinétique en TP', 'quelques dizaines de minutes']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour [A] au bout de 50 min ?', aide: 'Estimez t½ (à l’ordre 1, t½ = frac(ln 2|k), avec ln 2 ≈ 0,7), puis comptez combien de t½ se sont écoulés en 50 min.', conclusion: 'Le résultat annoncé (1,8 × 10⁻³ mol/L) est dans l’intervalle attendu (entre le quart et la moitié de [A]₀) : il est plausible.', options: [
      V('entre le quart et la moitié de [A]₀, soit de 1,3 à 2,5 × 10⁻³ mol/L', 'Ici t½ = frac(0,7|0,020) ≈ 35 min : 50 min représentent entre 1 et 2 t½, donc [A] est comprise entre [A]₀/4 et [A]₀/2.'),
      F('plus de la moitié de [A]₀, soit plus de 2,5 × 10⁻³ mol/L', 'Dès qu’un t½ est écoulé, il reste au plus la moitié de A : comparez 50 min à t½.'),
      F('moins de 5 % de [A]₀, soit moins de 2,5 × 10⁻⁴ mol/L', 'Descendre sous 5 % de [A]₀ demande plus de 4 t½ : la durée de 50 min est loin de convenir.'),
    ] },
    ver: 'Le calcul est correct : k t = 0,020 × 50 = 1,0 et exp(−1,0) = 0,37, donc [A] = 5,0 × 10⁻³ × 0,37 = 1,8 × 10⁻³ mol/L. C’est inférieur à frac([A]₀|2), ce qui est cohérent car 50 min dépasse t½ = frac(ln 2|k) ≈ 35 min.',
    q2: 'Quelle propriété du résultat le justifie ?',
    options: [
      V('il reste environ 37 % de [A]₀, car k t = 1,0 et exp(−1,0) ≈ 0,37', 'La loi [A] = [A]₀ exp(−k t) donne bien 0,37 × 5,0 × 10⁻³ = 1,8 × 10⁻³ mol/L, entre [A]₀/4 et [A]₀/2.'),
      F('[A] devrait être nulle, car la durée écoulée dépasse t½', 'À l’ordre 1, [A] ne s’annule jamais en un temps fini : au-delà de t½, il reste moins de la moitié, pas rien.'),
      F('[A] devrait valoir exactement frac([A]₀|2), car k t vaut environ 1', 'La moitié correspond à k t = ln 2 ≈ 0,69, pas à k t = 1,0.'),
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
    id: 'loiv-sapp-ordre0', masquees: [0, 1], domaine: DOM, titre: 'Une hydrolyse enzymatique d’ordre 0', noms: ['Concentration restante', 'Temps de demi-réaction'],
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
    id: 'loiv-sapp-ordre1', masquees: [0, 1], domaine: DOM, titre: 'Une décoloration d’ordre 1', noms: ['Concentration restante', 'Temps de demi-réaction'],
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
