// Exercices ANA, VAL et S'APP de la simulation 268 « Bilan des forces et lois de Newton sur un mouvement rectiligne ». Préfixe : nwr-.
// Capacités visées (jamais affichées) : bilan des forces sur un système ; somme des forces et deuxième loi ΣF = m a ; principe d'inertie ; actions réciproques.
const DOM = 'Bilan des forces et lois de Newton';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const NWR_ANA = [
  { id: 'nwr-ana-inertie', domaine: DOM, titre: 'Doubler la poussée d’un chariot qui roule',
    enonce: 'Un chariot roule en ligne droite à vitesse constante sur un rail horizontal : la poussée de 6 N compense exactement le frottement du rail, qui vaut 6 N. On double la poussée, le frottement gardant la même valeur.', q: 'Que devient le mouvement du chariot ?', options: [
      F('il garde la même vitesse, car il roule déjà', 'Une poussée plus grande que le frottement ne laisse plus ΣF nulle : la vitesse ne reste pas constante.'),
      V('sa vitesse augmente régulièrement : le chariot accélère', 'ΣF = 12 − 6 = 6 N, constante et dirigée dans le sens du mouvement : l’accélération est constante.'),
      F('sa vitesse double aussitôt, puis reste constante', 'Une somme des forces non nulle donne une accélération, pas un saut de vitesse : la vitesse augmente peu à peu.'),
      F('sa vitesse augmente de plus en plus vite, car la poussée est plus grande', 'Avec une poussée et un frottement constants, la somme des forces est constante : l’accélération l’est aussi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la vitesse est proportionnelle à la force : poussée doublée, vitesse doublée', 'Ce n’est pas la vitesse mais l’accélération qui est proportionnelle à la somme des forces.'),
      F('le chariot est déjà en mouvement : il n’a pas besoin de somme des forces non nulle pour accélérer', 'Une accélération exige une somme des forces non nulle ; à vitesse constante, elle est nulle.'),
      V('la somme des forces n’est plus nulle : ΣF = m a donne une accélération constante', 'Avant, ΣF = 0 (vitesse constante) ; après, ΣF = 6 N, donc a = frac(6|m).'),
    ] } },
  { id: 'nwr-ana-masse', domaine: DOM, titre: 'Même poussée, chariot trois fois plus lourd',
    enonce: 'Un chariot, soumis à une certaine somme des forces horizontale, a une accélération donnée. On le remplace par un chariot trois fois plus lourd, soumis à la même somme des forces.', q: 'Que devient la valeur de l’accélération ?', options: [
      F('elle est multipliée par 3, car la masse est multipliée par 3', 'C’est l’inverse : plus la masse est grande, plus l’accélération est petite.'),
      F('elle reste la même : la somme des forces n’a pas changé', 'L’accélération dépend aussi de la masse : a = frac(ΣF|m).'),
      F('elle est divisée par 9, car elle varie comme 1/m²', 'La masse intervient à la puissance 1 dans a = frac(ΣF|m).'),
      V('elle est divisée par 3 : a = frac(ΣF|m)', 'ΣF = m a : à ΣF constante, a est inversement proportionnelle à m.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un objet plus lourd subit une force plus grande, donc accélère davantage', 'Ici la somme des forces est la même : le chariot plus lourd est plus difficile à mettre en mouvement.'),
      V('à même somme des forces, une masse plus grande donne une accélération plus petite', 'La masse mesure la difficulté à modifier le mouvement : a = frac(ΣF|m).'),
      F('l’accélération ne dépend que de la somme des forces', 'ΣF = m a : à ΣF fixée, c’est m qui détermine a.'),
    ] } },
  { id: 'nwr-ana-ralenti', schema: { type: 'mobile', objet: 'chariot', sol: 'rail' }, domaine: DOM, titre: 'Un chariot qui ralentit',
    enonce: 'Un chariot se déplace vers la droite sur un rail horizontal. Sa vitesse diminue peu à peu, sans que sa trajectoire change (elle reste rectiligne).', q: 'Dans quel sens est dirigée la somme des forces qui s’exercent sur lui ?', options: [
      F('vers la droite, dans le sens du mouvement', 'Dans le sens du mouvement, la vitesse augmenterait.'),
      F('elle est nulle, car le chariot continue d’avancer', 'Une somme des forces nulle donnerait une vitesse constante.'),
      V('vers la gauche, à l’opposé du mouvement', 'La vitesse diminue : l’accélération, de même sens que ΣF, est vers la gauche.'),
      F('vers le haut, perpendiculairement au rail', 'Le poids et la réaction se compensent : ils ne changent pas la vitesse horizontale.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la force qui entretient le mouvement est dirigée vers la droite, mais elle s’épuise', 'Il n’existe pas de force qui « s’épuise » : c’est la somme des forces, dirigée vers la gauche, qui fait diminuer la vitesse.'),
      F('le chariot avance vers la droite, donc la somme des forces est vers la droite', 'Le sens de la somme des forces est celui de l’accélération, pas celui de la vitesse.'),
      V('ΣF a le même sens que l’accélération, qui est dirigée vers la gauche quand la vitesse diminue', 'Une vitesse qui diminue vers la droite correspond à une accélération vers la gauche.'),
    ] } },
];

export const NWR_VAL = [
  P({ id: 'nwr-val-acc', domaine: DOM, niveau: 1, titre: 'Accélération d’un chariot : le frottement oublié', plausible: false,
    enonce: 'Un chariot de masse 2,0 kg est poussé vers la droite par une force de 10 N ; le rail exerce un frottement de 4 N vers la gauche. Un élève écrit : « ΣF = 10 N, donc a = frac(ΣF|m) = frac(10|2,0) = 5,0 m/s². »',
    reperes: [['Une voiture qui démarre vivement', 'accélère d’environ 3 m/s²']],
    estimation: { q: 'La poussée de 10 N est en partie annulée par le frottement du rail (4 N). Quelle force reste-t-il à peu près pour accélérer le chariot, et l’accélération sera-t-elle plus petite ou plus grande que sans frottement (5 m/s²) ?', aide: 'Le frottement est dirigé à l’opposé de la poussée : il retire de la force au lieu d’en ajouter.', conclusion: 'Il reste environ 6 N : l’accélération attendue est de l’ordre de 3 m/s², plus petite que 5 m/s². L’affirmation de l’élève (5,0 m/s²) ne tient pas compte du frottement : elle n’est pas plausible.', options: [
      F('environ 14 N : le frottement s’ajoute à la poussée, donc a est plus grande', 'Le frottement s’oppose au mouvement : il diminue la force disponible.'),
      F('toujours 10 N : le frottement n’intervient pas dans la somme des forces', 'Le frottement est une force horizontale comme la poussée : il compte dans la somme des forces.'),
      V('environ 6 N : le frottement retire 4 N à la poussée, donc a est plus petite', 'Poussée vers la droite (10 N) moins frottement vers la gauche (4 N).'),
    ] },
    ver: 'ΣF = 10 − 4 = 6 N, donc a = frac(6|2,0) = 3,0 m/s². L’élève a oublié le frottement dans la somme des forces.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû multiplier ΣF par la masse : a = 10 × 2,0 = 20 m/s²', 'La relation est a = frac(ΣF|m) : on divise par la masse.'),
      F('il a oublié le poids du chariot dans la somme des forces horizontales', 'Le poids est vertical et compensé par la réaction : il n’intervient pas ici.'),
      V('il a oublié le frottement : ΣF = 10 − 4 = 6 N et a = 3,0 m/s²', 'Le frottement s’oppose à la poussée : il diminue la somme des forces.'),
    ] }),
  P({ id: 'nwr-val-inertie', domaine: DOM, niveau: 2, titre: 'Un chariot lancé sans frottement', plausible: true,
    enonce: 'Un élève écrit : « Un chariot est lancé à 3,0 m/s sur un rail horizontal sans frottement, puis plus aucune poussée ne s’exerce sur lui. Le poids et la réaction se compensent, donc ΣF = 0 : sa vitesse reste égale à 3,0 m/s et il parcourt 12 m en 4,0 s. »',
    reperes: [['Un palet sur une table à coussin d’air', 'glisse presque sans frottement'], ['Un piéton qui marche', 'environ 1,5 m/s']],
    estimation: { q: 'Sur un rail sans frottement, un chariot est lancé à 3 m/s, puis on cesse de le pousser. Que peut-on attendre de sa vitesse après 4 s, et de la distance parcourue ?', aide: 'Après le lancer, y a-t-il une force horizontale qui accélère ou qui freine le chariot ?', conclusion: 'Aucune force horizontale : la vitesse reste à 3 m/s et le chariot parcourt environ 12 m en 4 s. L’affirmation de l’élève est plausible.', options: [
      F('la vitesse diminue peu à peu et le chariot finit par s’arrêter', 'Sans frottement, rien ne freine le chariot : il ne s’arrête pas de lui-même.'),
      F('la vitesse augmente, car le chariot « prend de l’élan »', 'Sans force horizontale, la vitesse ne peut pas augmenter non plus.'),
      V('la vitesse reste d’environ 3 m/s : le chariot parcourt environ 12 m', 'Vitesse constante de 3 m/s pendant 4 s : 3 × 4 = 12 m.'),
    ] },
    ver: 'ΣF = 0 donne a = 0 : la vitesse reste constante (principe d’inertie) et la distance vaut 3,0 × 4,0 = 12 m : le raisonnement est juste.',
    q2: 'Pourquoi la vitesse du chariot reste-t-elle constante ?',
    options: [
      F('parce qu’une force de même sens que le mouvement l’entretient', 'Aucune force horizontale ne s’exerce : il n’y a rien à entretenir.'),
      V('parce que la somme des forces est nulle : a = 0', 'ΣF = m a : si ΣF = 0, alors a = 0 et la vitesse ne change pas.'),
      F('parce que le poids du chariot le maintient en mouvement', 'Le poids est vertical et compensé par la réaction : il n’agit pas sur la vitesse horizontale.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const NWR_SAPP = [
  {
    id: 'nwr-sapp-acc', domaine: DOM, titre: 'Un chariot poussé sur un rail : somme des forces et accélération', noms: ['Accélération du chariot', 'Accélération avec une masse double'],
    gen: () => { const f = tire([2, 3, 4, 6]); return { m: tire([2.0, 2.5, 4.0, 5.0]), f, F: f + tire([4, 6, 8, 10, 12]), L: tire([2, 3, 4]) }; },
    build: epure((p, q) => {
      const fr = x => String(x).replace('.', ',');
      const tokens = {
        m: tok(`${fr(p.m.toFixed(1))} kg`, 'Masse du chariot', p.m, 'kg'), F: tok(`${p.F} N`, 'Poussée vers la droite', p.F, 'N'), f: tok(`${p.f} N`, 'Frottement vers la gauche', p.f, 'N'), L: tok(`${p.L} m`, 'Longueur du rail', p.L, 'm'),
        P: tok(`${Math.round(p.m * 9.8)} N`, 'Poids du chariot', Math.round(p.m * 9.8), 'N'),
      };
      const debut = ['Un chariot de masse ', T('m'), ' et de poids ', T('P'), ' glisse sur un rail horizontal de longueur ', T('L'), '. Il est poussé vers la droite par une force de ', T('F'), ' ; le rail exerce un frottement de ', T('f'), ' vers la gauche. '];
      const a0 = (p.F - p.f) / p.m;
      if (q === 0) return { tokens, derivees: ['ΣF = F − f', 'a = frac(ΣF|m)'], texte: [...debut, 'Quelle est l’accélération du chariot, en m/s² ?'], utiles: ['m', 'F', 'f'],
        raisons: { L: 'La longueur du rail ne sert pas pour calculer l’accélération.', P: 'Le poids est vertical et compensé par la réaction du rail : il n’intervient pas dans les forces horizontales.' },
        cherche: { bonne: 'L’accélération du chariot (en m/s²)', faux: ['La somme des forces sur le chariot (en N)', 'La vitesse du chariot après 1 s (en m/s)', 'La masse du chariot (en kg)'] },
        manque: null, solution: { txt: 'a = frac(F − f|m)', val: a0, u: 'm/s²' } };
      return { tokens, derivees: ['ΣF = F − f', 'a′ = frac(ΣF|2 m)'], texte: [...debut, 'On remplace le chariot par un autre de masse double, avec les mêmes forces. Quelle est la nouvelle accélération, en m/s² ?'], utiles: ['m', 'F', 'f'],
        raisons: { L: 'La longueur du rail ne sert pas pour calculer l’accélération.', P: 'Le poids est vertical et compensé par la réaction du rail : il n’intervient pas dans les forces horizontales.' },
        cherche: { bonne: 'L’accélération du chariot de masse double (en m/s²)', faux: ['L’accélération du premier chariot (en m/s²)', 'La somme des forces sur le nouveau chariot (en N)', 'La masse du nouveau chariot (en kg)'] },
        manque: null, solution: { txt: 'a′ = frac(F − f|2 m)', val: a0 / 2, u: 'm/s²' } };
    }),
  },
  {
    id: 'nwr-sapp-frott', domaine: DOM, titre: 'Un chariot dont on mesure l’accélération : le frottement', noms: ['Force de frottement sur le chariot', 'Poussée pour une vitesse constante'],
    gen: () => { const f = tire([2, 3, 4, 5]), m = tire([2.0, 4.0, 5.0]), a = tire([0.5, 1.0, 1.5, 2.0]); return { m, a, f, F: f + m * a, L: tire([2, 3, 4]) }; },
    build: epure((p, q) => {
      const fr = x => String(x).replace('.', ',');
      const tokens = {
        m: tok(`${fr(p.m.toFixed(1))} kg`, 'Masse du chariot', p.m, 'kg'), F: tok(`${fr(p.F)} N`, 'Poussée vers la droite', p.F, 'N'), a: tok(`${fr(p.a.toFixed(1))} m/s²`, 'Accélération mesurée', p.a, 'm/s²'), L: tok(`${p.L} m`, 'Longueur du rail', p.L, 'm'),
        P: tok(`${Math.round(p.m * 9.8)} N`, 'Poids du chariot', Math.round(p.m * 9.8), 'N'),
      };
      const debut = ['Un chariot de masse ', T('m'), ' et de poids ', T('P'), ' glisse sur un rail horizontal de longueur ', T('L'), ', poussé vers la droite par une force de ', T('F'), '. On mesure une accélération de ', T('a'), ' vers la droite. Le poids et la réaction se compensent. '];
      if (q === 0) return { tokens, derivees: ['ΣF = m × a', 'f = F − ΣF'], texte: [...debut, 'Quelle est la valeur de la force de frottement, en N ?'], utiles: ['m', 'F', 'a'],
        raisons: { L: 'La longueur du rail ne sert pas pour calculer le frottement.', P: 'Le poids est compensé par la réaction du rail : il n’intervient pas dans les forces horizontales.' },
        cherche: { bonne: 'La valeur de la force de frottement (en N)', faux: ['La somme des forces sur le chariot (en N)', 'Le poids du chariot (en N)', 'La vitesse du chariot (en m/s)'] },
        manque: null, solution: { txt: 'f = F − m × a', val: p.F - p.m * p.a, u: 'N' } };
      return { tokens, derivees: ['ΣF = m × a', 'f = F − ΣF', 'vitesse constante : ΣF = 0, donc F′ = f'], texte: [...debut, 'Quelle poussée faudrait-il exercer pour que le chariot avance à vitesse constante, en N ?'], utiles: ['m', 'F', 'a'],
        raisons: { L: 'La longueur du rail ne sert pas pour calculer cette poussée.', P: 'Le poids est compensé par la réaction du rail : il n’intervient pas dans les forces horizontales.' },
        cherche: { bonne: 'La poussée pour une vitesse constante (en N)', faux: ['La poussée actuelle sur le chariot (en N)', 'La somme des forces actuelle (en N)', 'L’accélération actuelle (en m/s²)'] },
        manque: null, solution: { txt: 'F′ = f = F − m × a', val: p.F - p.m * p.a, u: 'N' } };
    }),
  },
];
