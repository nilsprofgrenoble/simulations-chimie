// Exercices ANA, VAL et S'APP de la simulation 270 « Chute verticale avec frottement visqueux (1) ». Préfixe : fvi-.
// Capacités visées (jamais affichées) : régimes transitoire et permanent ; vitesse limite et temps caractéristique d'une chute avec frottement fluide linéaire ; effet de la masse et du coefficient de frottement.
const DOM = 'Chute avec frottement visqueux';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const FVI_ANA = [
  { id: 'fvi-ana-depart', domaine: DOM, titre: 'L’accélération juste après le lâcher',
    enonce: 'Un objet est lâché sans vitesse initiale dans un fluide visqueux. Le frottement vaut f = k v. On compare, à l’instant du lâcher, l’accélération de l’objet à celle qu’il aurait dans le vide.', q: 'À l’instant du lâcher, l’accélération dans le fluide est :', options: [
      F('plus petite que dans le vide, car le fluide freine l’objet', 'Le frottement est proportionnel à la vitesse : il est nul tant que l’objet est immobile.'),
      F('nulle, car le fluide retient l’objet immobile', 'Le poids agit seul à cet instant : l’objet accélère avec a = g.'),
      V('la même que dans le vide : a = g', 'À t = 0, v = 0 donc f = k v = 0 : seul le poids agit.'),
      F('plus grande que dans le vide, car le fluide pousse l’objet', 'Le frottement s’oppose au mouvement : il ne peut pas augmenter l’accélération.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un fluide freine toujours un objet, même immobile', 'Ici le frottement vaut k v : il dépend de la vitesse et s’annule quand l’objet est immobile.'),
      V('le frottement f = k v est proportionnel à la vitesse, nulle à l’instant du lâcher', 'À t = 0, ΣF = P : a = g, comme dans le vide.'),
      F('le fluide exerce une force constante, dirigée vers le haut, qui compense en partie le poids', 'Dans ce modèle, le frottement n’est pas constant : il est proportionnel à la vitesse (la poussée d’Archimède est négligée).'),
    ] } },
  { id: 'fvi-ana-masse', domaine: DOM, titre: 'Un objet trois fois plus lourd',
    enonce: 'Dans un fluide donné (coefficient de frottement k fixé), on lâche successivement deux objets : le second a une masse trois fois plus grande que le premier. Pour chacun, on attend le régime permanent.', q: 'Comparée à celle du premier objet, la vitesse limite du second est :', options: [
      F('la même, car le fluide est le même', 'La vitesse limite dépend de la masse : v_lim = frac(m g|k).'),
      F('divisée par 3, car un objet plus lourd est plus freiné', 'Le poids est plus grand : il faut une vitesse plus grande pour que f = k v l’égale.'),
      F('multipliée par 9, car le poids varie comme m²', 'Le poids est proportionnel à m, pas à m² : le facteur est 3.'),
      V('multipliée par 3 : v_lim = frac(m g|k)', 'v_lim = frac(m g|k) est proportionnelle à la masse m : elle est multipliée par 3.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('en régime permanent le frottement k v équilibre le poids m g : v est proportionnelle à m', 'k v_lim = m g : à k fixé, un poids 3 fois plus grand est équilibré par une vitesse 3 fois plus grande.'),
      F('tous les objets tombent à la même vitesse limite, quelle que soit leur masse', 'C’est vrai sans fluide, pour la vitesse d’arrivée d’une chute libre : avec un frottement k v, la vitesse limite dépend de m.'),
      F('le frottement est plus grand pour un objet lourd, donc la vitesse limite est plus petite', 'Le frottement k v dépend de la vitesse, pas de la masse ; c’est le poids plus grand qui demande une vitesse plus grande.'),
    ] } },
  { id: 'fvi-ana-tau', domaine: DOM, titre: 'Un fluide quatre fois plus visqueux',
    enonce: 'Un objet est lâché dans un fluide, puis dans un autre fluide où le coefficient de frottement k est quatre fois plus grand. L’objet est le même dans les deux cas.', q: 'Comparée à celle du premier cas, la durée du régime transitoire dans le second est :', options: [
      F('multipliée par 4, car le fluide retient plus l’objet', 'Un frottement plus fort limite plus vite la vitesse : le régime permanent arrive plus tôt.'),
      F('la même : seule la masse de l’objet compte', 'τ = frac(m|k) dépend aussi de k.'),
      V('divisée par 4 : τ = frac(m|k)', 'τ = frac(m|k) est inversement proportionnelle à k : elle est divisée par 4, comme la durée du régime transitoire (≈ 5 τ).'),
      F('divisée par 2, car k intervient par sa racine', 'τ est inversement proportionnelle à k, pas à sa racine : le facteur est 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un fluide plus visqueux ralentit la chute, donc le régime permanent met plus de temps à s’établir', 'Plus de frottement fait atteindre plus tôt la vitesse limite (qui est aussi plus petite) : la durée du régime transitoire diminue.'),
      V('la vitesse limite, plus petite, est atteinte plus vite : τ = frac(m|k) est divisée par 4', 'Le frottement k v équilibre le poids pour une vitesse quatre fois plus petite, atteinte en un temps quatre fois plus court.'),
      F('la durée du régime transitoire dépend uniquement de la masse', 'τ = frac(m|k) fait intervenir aussi le coefficient k du fluide.'),
    ] } },
];

export const FVI_VAL = [
  P({ id: 'fvi-val-vlim', domaine: DOM, niveau: 1, titre: 'Vitesse limite : une confusion avec τ', plausible: false,
    enonce: 'Un objet de masse 3,0 kg est lâché sans vitesse dans un fluide de coefficient de frottement k = 6,0 kg/s (g = 9,8 N/kg). Un élève écrit : « En régime permanent, v_lim = frac(m|k) = frac(3,0|6,0) = 0,50 m/s. »',
    reperes: [['Unité de k', 'kg/s'], ['Un piéton qui marche', 'environ 1,5 m/s']],
    estimation: { q: 'L’élève a calculé frac(3,0 kg|6,0 kg/s). Dans quelle unité s’exprime ce quotient, et le résultat est-il une vitesse ?', aide: 'Fais le quotient des unités : kg divisé par kg/s. Une vitesse s’exprime en m/s.', conclusion: 'Le quotient s’exprime en secondes : ce n’est pas une vitesse. L’affirmation n’est pas plausible.', options: [
      F('en m/s : c’est donc bien une vitesse', 'kg divisé par kg/s donne des secondes, pas des m/s : aucune longueur n’intervient dans ce quotient.'),
      V('en s : c’est une durée, non une vitesse', 'frac(kg|kg/s) = s : c’est la constante de temps τ.'),
      F('en newtons : c’est donc une force', 'La force serait en kg·m/s² : aucune accélération n’apparaît dans ce quotient.'),
    ] },
    ver: 'v_lim = frac(m g|k) = frac(3,0 × 9,8|6,0) = 4,9 m/s. Le quotient frac(m|k) = 0,50 s est la constante de temps τ, pas une vitesse.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû multiplier par k : v_lim = m g × k', 'v_lim = frac(m g|k) : le frottement fixe la vitesse limite en divisant le poids par k.'),
      V('il a calculé τ = frac(m|k) ; il faut v_lim = frac(m g|k) = 4,9 m/s', 'En régime permanent f = P : k v_lim = m g, donc v_lim = frac(m g|k). Le résultat 0,50 est en secondes, pas en m/s.'),
      F('il aurait dû ajouter le poids et le frottement dans le calcul', 'En régime permanent, les deux forces se compensent : f = P, on ne les additionne pas.'),
    ] }),
  P({ id: 'fvi-val-tau', domaine: DOM, niveau: 2, titre: 'Durée du régime transitoire', plausible: true,
    enonce: 'Un objet de masse 4,0 kg est lâché sans vitesse dans un fluide de coefficient de frottement k = 8,0 kg/s. Un élève écrit : « τ = frac(m|k) = frac(4,0|8,0) = 0,50 s. Le régime permanent est atteint au bout de 5 τ = 2,5 s. La vitesse limite vaut frac(m g|k) = 4,9 m/s ; à t = τ, la vitesse est d’environ 3,1 m/s. »',
    reperes: [['Un piéton qui marche', 'environ 1,5 m/s'], ['Un cycliste', 'environ 5 m/s']],
    estimation: { q: 'En régime permanent, le frottement k v équilibre le poids de l’objet. Avec g ≈ 10 N/kg, quelle vitesse limite attend-on à peu près pour un objet de 4 kg dans un fluide de k = 8 kg/s ?', aide: 'Le poids de l’objet est d’environ 40 N : quelle vitesse donne un frottement k v de 40 N avec k = 8 kg/s ?', conclusion: 'On attend une vitesse limite d’environ 5 m/s, de l’ordre de celle d’un cycliste : 4,9 m/s est plausible.', options: [
      F('environ 0,5 m/s : le quotient frac(m|k)', 'Le quotient frac(m|k) vaut 0,5 s : c’est une durée, pas une vitesse.'),
      V('environ 5 m/s, la vitesse d’un cycliste', 'Poids ≈ 40 N, k v = 40 N donne v = frac(40|8) = 5 m/s.'),
      F('environ 50 m/s, comme un train rapide', 'À 50 m/s, le frottement (400 N) serait dix fois plus grand que le poids (40 N) : l’objet n’irait jamais aussi vite.'),
    ] },
    ver: 'τ = 0,50 s ; 5 τ = 2,5 s ; v_lim = frac(4,0 × 9,8|8,0) = 4,9 m/s ; à t = τ : 0,63 × 4,9 ≈ 3,1 m/s : tous les résultats sont corrects.',
    q2: 'Que représente la valeur 3,1 m/s ?',
    options: [
      F('la vitesse limite, atteinte dès la date τ', 'À t = τ, la vitesse n’a pas encore atteint v_lim : seulement 63 % de v_lim.'),
      V('63 % de la vitesse limite, atteinte à la date τ', 'À t = τ, la vitesse atteint 63 % de v_lim : 0,63 × 4,9 ≈ 3,1 m/s.'),
      F('la moitié de la vitesse limite, atteinte à la date 5 τ', 'À 5 τ, la vitesse atteint déjà 99 % de v_lim.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const G = 9.8, fr = x => String(x).replace('.', ',');
// Petit objet dans un fluide visqueux : la cuve est assez profonde pour que le régime permanent soit atteint, y compris avec une masse double (4 v τ de chute au moins).
const prof = (m, k) => 1.3 * 4 * (m * G / k) * (m / k);
const gen = () => { let p; do { p = { m: tire([0.05, 0.10, 0.20, 0.40]), k: tire([1, 2, 4]), rho: tire([0.8, 0.9, 1.2]) }; } while (prof(2 * p.m, p.k) > 12); p.H = Math.max(2, Math.ceil(prof(2 * p.m, p.k))); return p; };
const toks = p => ({
  m: tok(`${fr(p.m.toFixed(2))} kg`, 'Masse de l’objet', p.m, 'kg'), k: tok(`${fr(p.k.toFixed(1))} kg/s`, 'Coefficient de frottement', p.k, 'kg/s'), g: tok('9,8 N/kg', 'Intensité de la pesanteur', G, 'N/kg'), H: tok(`${p.H} m`, 'Profondeur de la cuve', p.H, 'm'),
  rho: tok(`${fr(p.rho.toFixed(1))} g/cm³`, 'Masse volumique du fluide', p.rho, 'g/cm³'),
});
export const FVI_SAPP = [
  {
    id: 'fvi-sapp-vlim', domaine: DOM, titre: 'Un objet lâché dans un fluide visqueux : vitesse limite', noms: ['Vitesse limite', 'Vitesse limite avec une masse double'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const debut = ['Un objet de masse ', T('m'), ' est lâché sans vitesse dans une cuve de profondeur ', T('H'), ' remplie d’un fluide visqueux de masse volumique ', T('rho'), '. Le frottement vaut f = k v avec k = ', T('k'), ' ; g = ', T('g'), '. On néglige la poussée d’Archimède. '];
      const v0 = p.m * G / p.k;
      if (q === 0) return { tokens, derivees: ['régime permanent : f = P', 'k v_lim = m g'], texte: [...debut, 'Quelle est la vitesse limite de l’objet, en m/s ?'], utiles: ['m', 'k', 'g'],
        raisons: { H: 'La profondeur de la cuve ne sert pas pour calculer la vitesse limite.', rho: 'La masse volumique du fluide ne sert que pour la poussée d’Archimède, qu’on néglige ici.' },
        cherche: { bonne: 'La vitesse limite de l’objet (en m/s)', faux: ['La constante de temps de la chute (en s)', 'Le poids de l’objet (en N)', 'La durée de la chute dans la cuve (en s)'] },
        manque: null, solution: { txt: 'v_lim = frac(m g|k)', val: v0, u: 'm/s' } };
      return { tokens, derivees: ['v_lim′ = frac((2 m) g|k)'], texte: [...debut, 'Avec un objet de masse double dans le même fluide, quelle est la vitesse limite, en m/s ?'], utiles: ['m', 'k', 'g'],
        raisons: { H: 'La profondeur de la cuve ne sert pas pour calculer la vitesse limite.', rho: 'La masse volumique du fluide ne sert que pour la poussée d’Archimède, qu’on néglige ici.' },
        cherche: { bonne: 'La vitesse limite de l’objet de masse double (en m/s)', faux: ['La vitesse limite du premier objet (en m/s)', 'La constante de temps du nouvel objet (en s)', 'Le poids du nouvel objet (en N)'] },
        manque: null, solution: { txt: 'v_lim′ = frac(2 m g|k)', val: 2 * v0, u: 'm/s' } };
    }),
  },
  {
    id: 'fvi-sapp-tau', domaine: DOM, titre: 'Un objet lâché dans un fluide visqueux : constante de temps', noms: ['Constante de temps', 'Durée du régime transitoire'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const debut = ['Un objet de masse ', T('m'), ' est lâché sans vitesse dans une cuve de profondeur ', T('H'), ' remplie d’un fluide visqueux. Le frottement vaut f = k v avec k = ', T('k'), ' ; g = ', T('g'), '. '];
      if (q === 0) return { tokens, derivees: ['τ = frac(m|k)'], texte: [...debut, 'Quelle est la constante de temps de la chute, en s ?'], utiles: ['m', 'k'],
        raisons: { H: 'La profondeur de la cuve ne sert pas pour calculer la constante de temps.', g: 'g intervient dans le poids et la vitesse limite, pas dans τ = frac(m|k).' },
        cherche: { bonne: 'La constante de temps de la chute (en s)', faux: ['La vitesse limite de l’objet (en m/s)', 'Le poids de l’objet (en N)', 'La hauteur de chute en régime permanent (en m)'] },
        manque: null, solution: { txt: 'τ = frac(m|k)', val: p.m / p.k, u: 's' } };
      return { tokens, derivees: ['τ = frac(m|k)', 'régime permanent à 5 τ'], texte: [...debut, 'On considère que le régime permanent est atteint au bout de 5 τ. Quelle est la durée du régime transitoire, en s ?'], utiles: ['m', 'k'],
        raisons: { H: 'La profondeur de la cuve ne sert pas pour calculer la durée du régime transitoire.', g: 'g ne sert pas : la durée du régime transitoire ne dépend que de m et de k.' },
        cherche: { bonne: 'La durée du régime transitoire (en s)', faux: ['La constante de temps seule (en s)', 'La vitesse limite de l’objet (en m/s)', 'Le temps nécessaire pour traverser la cuve (en s)'] },
        manque: null, solution: { txt: '5 τ = frac(5 m|k)', val: 5 * p.m / p.k, u: 's' } };
    }),
  },
];
