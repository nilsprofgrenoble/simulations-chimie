// Exercices ANA, VAL et S'APP de la simulation 380 « Enthalpie standard de réaction : loi de Hess et pouvoir calorifique » (TSTL, PCM, séquence 12). Préfixe : hess-.
// Capacités visées (jamais affichées) : définir une enthalpie standard de formation ; calculer ΔrH° par la loi de Hess ; identifier le caractère
// exothermique, endothermique ou athermique ; définir et utiliser le pouvoir calorifique. Situations originales (hors documents du cours).
const DOM = 'Énergie chimique : loi de Hess et pouvoir calorifique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const HESS_ANA = [
  { id: 'hess-ana-nulle', domaine: DOM, titre: 'Une enthalpie de formation nulle',
    enonce: 'Une table donne les enthalpies standard de formation à 298 K de plusieurs espèces : diazote N₂(g), eau liquide H₂O(l), dioxyde de carbone CO₂(g) et ozone O₃(g).', q: 'Laquelle a une enthalpie standard de formation nulle ?', options: [
      V('N₂(g)', 'Le diazote gazeux est un corps simple dans son état standard le plus stable : ΔfH° = 0.'),
      F('CO₂(g), car c’est un gaz', 'CO₂ est un composé (deux éléments) : ΔfH°(CO₂) = −393,5 kJ/mol.'),
      F('O₃(g), car il ne contient que de l’oxygène', 'L’ozone est un corps simple, mais pas la forme la plus stable de l’oxygène (c’est O₂) : ΔfH°(O₃) ≈ +143 kJ/mol.'),
      F('H₂O(l), car l’eau est très stable', 'L’eau est un composé formé à partir de H₂ et O₂ : ΔfH°(H₂O(l)) = −285,8 kJ/mol.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ΔfH° mesure la formation d’une espèce à partir de corps simples stables : pour un corps simple, il n’y a rien à former', 'Par convention, ΔfH° = 0 pour un corps simple dans son état standard le plus stable (N₂(g), O₂(g), H₂(g), C(graphite)…).'),
      F('ΔfH° est nulle pour toute espèce gazeuse, car un gaz n’échange pas d’énergie en se formant', 'Un gaz composé comme CO₂(g) a une ΔfH° très négative : l’état physique ne suffit pas.'),
      F('ΔfH° est nulle pour toute espèce qui ne contient qu’un seul élément, quelle que soit sa forme', 'O₃(g), qui ne contient que de l’oxygène, a ΔfH° ≈ +143 kJ/mol : seule la forme la plus stable (O₂) est à zéro.'),
    ] } },
  { id: 'hess-ana-sachet', domaine: DOM, titre: 'Sachet réfrigérant et sachet chauffant',
    enonce: 'Dans une trousse de secours, un sachet réfrigérant (nitrate d’ammonium et poche d’eau) devient très froid quand on brise la poche ; un sachet chauffant (chlorure de calcium et poche d’eau) devient chaud. Dans chaque cas, le solide se dissout.', q: 'Quel est le signe de ΔH pour la dissolution dans le sachet réfrigérant, puis dans le sachet chauffant ?', options: [
      V('ΔH > 0 pour le réfrigérant, ΔH < 0 pour le chauffant', 'Le sachet réfrigérant prend de l’énergie à son milieu (ΔH > 0, transformation endothermique) ; le sachet chauffant en cède (ΔH < 0, transformation exothermique).'),
      F('ΔH < 0 pour le réfrigérant, car il produit du froid, et ΔH > 0 pour le chauffant', 'Le « froid » n’est pas une énergie libérée : un milieu qui se refroidit cède de l’énergie au système, donc ΔH > 0 pour le réfrigérant.'),
      F('ΔH > 0 pour les deux : une dissolution demande toujours de l’énergie', 'Le sachet chauffant s’échauffe : il cède de l’énergie au milieu, ΔH < 0. Le signe dépend du solide dissous.'),
      F('ΔH = 0 pour les deux : une dissolution n’est pas une réaction chimique', 'La température varie nettement : de l’énergie est échangée, ΔH n’est pas nulle.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un milieu qui se refroidit cède de l’énergie au système (ΔH > 0) ; un milieu qui s’échauffe en reçoit', 'Le signe de ΔH se lit du point de vue du système qui se dissout, pas du point de vue de la température ressentie.'),
      F('le signe de ΔH est celui de la variation de température du sachet : un sachet qui refroidit a ΔH < 0', 'Erreur classique : un sachet qui se refroidit a un ΔH positif, car le système reçoit de l’énergie du milieu.'),
      F('une dissolution n’échange pas d’énergie avec le milieu, puisqu’il n’y a pas de flamme', 'Toute transformation échange de l’énergie avec le milieu : ici la température du sachet varie.'),
    ] } },
  { id: 'hess-ana-coef', domaine: DOM, titre: 'Doubler les coefficients',
    enonce: 'Pour la synthèse de l’ammoniac, N₂(g) + 3 H₂(g) → 2 NH₃(g), ΔrH° = −91,8 kJ/mol. Un élève écrit l’équation avec des coefficients deux fois plus grands : 2 N₂(g) + 6 H₂(g) → 4 NH₃(g).', q: 'Pour cette nouvelle écriture, ΔrH° vaut :', options: [
      V('−183,6 kJ/mol', 'ΔrH° correspond à un avancement de 1 mol pour l’équation écrite : doubler les coefficients double ΔrH°.'),
      F('−91,8 kJ/mol, la réaction est la même', 'La réaction est la même, mais une mole d’avancement correspond maintenant à deux fois plus de matière.'),
      F('−45,9 kJ/mol', 'C’est la valeur pour former une seule mole de NH₃, c’est-à-dire pour des coefficients divisés par deux.'),
      F('+183,6 kJ/mol', 'Changer les coefficients ne change pas le sens de la réaction : le signe reste négatif.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ΔrH° se rapporte à 1 mol d’avancement de l’équation écrite : coefficients doublés, deux fois plus de matière transformée', 'La réaction est la même, mais l’unité de référence (la mole d’avancement) a changé : ΔrH° double.'),
      F('la réaction est la même, donc ΔrH° ne change pas : elle ne dépend pas de l’écriture de l’équation', 'ΔrH° dépend de l’écriture de l’équation : elle est proportionnelle aux coefficients.'),
      F('ΔrH° dépend seulement du sens de la réaction, pas des coefficients de l’équation écrite', 'Le sens fixe le signe, mais la valeur dépend aussi des coefficients choisis.'),
    ] } },
  { id: 'hess-ana-masse', domaine: DOM, titre: 'Remplacer un combustible par un autre',
    enonce: 'Une chaudière brûle 1,0 kg de combustible A, de pouvoir calorifique 45 MJ/kg. On le remplace par un combustible B, de pouvoir calorifique 20 MJ/kg.', q: 'Quelle masse de B faut-il brûler pour libérer la même énergie ?', options: [
      V('2,25 kg', 'Énergie = m × PC : 1,0 × 45 = 45 MJ ; m(B) = frac(45|20) = 2,25 kg.'),
      F('0,44 kg, car B est moins énergétique', 'Un combustible moins énergétique demande une masse PLUS grande.'),
      F('1,0 kg, car seule la masse compte', 'À masse égale, B libère moins d’énergie que A.'),
      F('25 kg, la différence des pouvoirs calorifiques', 'On compare les énergies libérées, pas la différence des PC.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’énergie libérée vaut E = m × PC : à énergie égale, la masse est inversement proportionnelle au PC', 'Un PC 2,25 fois plus petit demande une masse 2,25 fois plus grande.'),
      F('seule la masse de combustible compte, pas sa nature : tous les combustibles libèrent autant par kilogramme', 'Le pouvoir calorifique mesure l’énergie libérée par kilogramme : deux combustibles de même masse ne libèrent pas la même énergie.'),
      F('il faut soustraire les deux pouvoirs calorifiques pour comparer les combustibles', 'Une différence de PC n’a pas de sens ici : on compare des énergies E = m × PC.'),
    ] } },
];

export const HESS_VAL = [
  P({ id: 'hess-val-coef', domaine: DOM, niveau: 1, titre: 'La synthèse de l’ammoniac', plausible: false,
    enonce: 'Pour N₂(g) + 3 H₂(g) → 2 NH₃(g), avec ΔfH°(NH₃(g)) = −45,9 kJ/mol, un élève écrit : « ΔrH° = ΔfH°(NH₃) − ΔfH°(N₂) − 3 ΔfH°(H₂) = −45,9 kJ/mol ».',
    reperes: [['Synthèse industrielle de l’ammoniac (procédé Haber-Bosch)', 'réaction exothermique'], ['Formation de 1 mol d’eau liquide', 'environ −286 kJ/mol']],
    ver: 'Le résultat n’est pas plausible : il manque le coefficient 2 de NH₃. ΔrH° = 2 × (−45,9) − 0 − 3 × 0 = −91,8 kJ/mol.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('il a oublié le coefficient 2 de NH₃', 'Chaque ΔfH° est multipliée par le coefficient de l’espèce dans l’équation.'),
      F('ΔfH°(H₂) n’est pas nulle', 'H₂(g) est un corps simple dans son état standard : ΔfH° = 0.'),
      F('il fallait faire réactifs moins produits', 'La loi de Hess s’écrit produits moins réactifs.'),
    ],
    estimation: { q: 'Pour N₂(g) + 3 H₂(g) → 2 NH₃(g), il se forme 2 mol d’ammoniac, avec ΔfH°(NH₃(g)) = −45,9 kJ/mol. Quel ordre de grandeur attend-on pour ΔrH° ?', aide: 'Combien de moles d’ammoniac se forment quand l’avancement est de 1 mol ?', conclusion: 'Le résultat de l’élève (−45,9 kJ/mol) est deux fois trop petit : il n’est pas plausible.', options: [
      V('environ −90 kJ/mol : 2 mol d’ammoniac se forment pour 1 mol d’avancement', 'ΔrH° = 2 × ΔfH°(NH₃) = −91,8 kJ/mol (les corps simples ont ΔfH° = 0).'),
      F('environ −46 kJ/mol, comme la formation d’une seule mole d’ammoniac', 'Ce serait ΔrH° pour une équation avec 1 mol de NH₃ formée ; ici l’équation en forme 2.'),
      F('environ −140 kJ/mol : on multiplie par 3, le coefficient de H₂ dans l’équation', 'H₂ est un corps simple : ΔfH°(H₂) = 0, son coefficient n’apporte rien.'),
    ] } }),
  P({ id: 'hess-val-pc', domaine: DOM, niveau: 2, titre: 'Le pouvoir calorifique du pentane', plausible: true,
    enonce: 'Pour la combustion du pentane (eau formée à l’état gazeux), ΔrH° = −3245 kJ/mol et M(C₅H₁₂) = 72,15 g/mol. Un élève annonce un pouvoir calorifique de 45,0 MJ/kg.',
    reperes: [['Pouvoir calorifique du bois sec', 'environ 15 MJ/kg'], ['Pouvoir calorifique de l’essence', 'environ 44 MJ/kg'], ['Pouvoir calorifique du dihydrogène', 'environ 120 MJ/kg']],
    ver: 'Le résultat est plausible : PC = frac(3245|72,15) = 45,0 kJ/g = 45,0 MJ/kg, une valeur typique des hydrocarbures liquides.',
    q2: 'Pourquoi le résultat est-il directement en MJ/kg ?',
    options: [
      V('car 1 kJ/g = 1 MJ/kg', 'Des kJ divisés par des g : 1 kJ/g = frac(10³ J|10⁻³ kg) = 10⁶ J/kg = 1 MJ/kg.'),
      F('parce qu’on a multiplié par 1000', 'Aucune conversion n’est nécessaire : kJ/g et MJ/kg sont égaux.'),
      F('parce que la mole se simplifie avec le kg', 'La mole se simplifie entre kJ/mol et g/mol, et il reste des kJ/g.'),
    ],
    estimation: { q: 'Pour la combustion du pentane, ΔrH° = −3 245 kJ/mol et M(C₅H₁₂) = 72,15 g/mol. Quel ordre de grandeur attend-on pour son pouvoir calorifique ?', aide: 'Divisez l’énergie par mole par la masse par mole : des kJ/mol par des g/mol.', options: [
      V('de l’ordre de 45 MJ/kg', 'PC = frac(3 245|72,15) ≈ 45 kJ/g = 45 MJ/kg.'),
      F('de l’ordre de 45 kJ/kg', 'Ce serait mille fois trop petit : 45 kJ/g correspondent à 45 MJ/kg, pas à 45 kJ/kg.'),
      F('de l’ordre de 2×10⁵ MJ/kg', 'Ce serait le produit ΔrH° × M : il faut diviser par la masse molaire.'),
    ] } }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); const dedans = ([k]) => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dedans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dedans)) }; };
const fr = (x, d) => Number(x).toFixed(d).replace('.', ',').replace('-', '−');

export const HESS_SAPP = [
  {
    id: 'hess-sapp-chaux', masquees: [0, 1], domaine: DOM, titre: 'Un four à chaux', noms: ['Enthalpie de la réaction', 'Énergie pour une charge de calcaire'],
    gen: () => ({ m: tire([50, 100, 250, 500]), T: tire([850, 900, 950]), prix: tire([30, 45]) }),
    build: epure((p, q) => {
      const tokens = {
        a: tok('−1206,9 kJ/mol', 'ΔfH° de CaCO₃(s)', -1206.9, 'kJ/mol'), b: tok('−634,9 kJ/mol', 'ΔfH° de CaO(s)', -634.9, 'kJ/mol'), c: tok('−393,5 kJ/mol', 'ΔfH° de CO₂(g)', -393.5, 'kJ/mol'),
        M: tok('100,1 g/mol', 'Masse molaire de CaCO₃', 100.1, 'g/mol'), MO: tok('56,1 g/mol', 'Masse molaire de CaO', 56.1, 'g/mol'),
        m: tok(`${p.m} kg`, 'Masse de calcaire', p.m, 'kg'), T: tok(`${p.T} °C`, 'Température du four', p.T, '°C'), prix: tok(`${p.prix} €/t`, 'Prix du calcaire', p.prix, '€/t'),
      };
      const texte = ['Un four à ', T('T'), ' décompose ', T('m'), ' de calcaire (CaCO₃, ', T('M'), ', acheté ', T('prix'), ') : CaCO₃(s) → CaO(s) + CO₂(g). À 298 K : ΔfH°(CaCO₃) = ', T('a'), ' ; ΔfH°(CaO) = ', T('b'), ' (', T('MO'), ') ; ΔfH°(CO₂) = ', T('c'), '. On admet que ΔrH° varie peu avec la température. '];
      if (q === 0) return { tokens, derivees: ['ΔrH° = ΔfH°(CaO) + ΔfH°(CO₂) − ΔfH°(CaCO₃)'], texte: [...texte, 'Quelle est l’enthalpie standard de la réaction ?'], utiles: ['a', 'b', 'c'],
        raisons: { M: 'La masse molaire ne sert pas pour une grandeur par mole.', MO: 'La masse molaire ne sert pas pour une grandeur par mole.', m: 'ΔrH° est donnée par mole d’avancement : la masse ne sert pas.', T: 'On admet que ΔrH° varie peu avec la température.', prix: 'Le prix ne sert pas au calcul.' },
        cherche: { bonne: 'L’enthalpie standard de la réaction', faux: ['L’énergie pour toute la charge de calcaire', 'La masse de chaux produite', 'La température du four'] },
        manque: null, solution: { txt: 'ΔrH° = −634,9 − 393,5 + 1206,9', val: 178.5, u: 'kJ/mol' } };
      return { tokens, derivees: ['ΔrH° = ΔfH°(CaO) + ΔfH°(CO₂) − ΔfH°(CaCO₃)', 'n = frac(m|M)', 'Q = n · ΔrH°'], texte: [...texte, 'Quelle énergie faut-il fournir pour décomposer toute la charge de calcaire ?'], utiles: ['a', 'b', 'c', 'm', 'M'],
        raisons: { MO: 'On compte la quantité de calcaire décomposée, pas de chaux.', T: 'On admet que ΔrH° varie peu avec la température.', prix: 'Le prix ne sert pas au calcul.' },
        cherche: { bonne: 'L’énergie pour toute la charge de calcaire', faux: ['L’enthalpie standard de la réaction', 'La masse de chaux produite', 'La quantité de CO₂ formée'] },
        manque: null, solution: { txt: 'Q = frac(m|M) × ΔrH°', val: p.m * 1000 / 100.1 * 178.5 / 1000, u: 'MJ' } };
    }),
  },
  {
    id: 'hess-sapp-chalumeau', masquees: [0, 1], domaine: DOM, titre: 'Une bouteille d’éthyne', noms: ['Pouvoir calorifique', 'Énergie de la bouteille'],
    gen: () => ({ m: tire([0.60, 0.80, 1.20, 2.50]), p: tire([15, 18]), T: tire([3100, 3200]) }),
    build: epure((p, q) => {
      const tokens = {
        dH: tok('−1255,5 kJ/mol', 'Enthalpie standard de combustion de l’éthyne', -1255.5, 'kJ/mol'), M: tok('26,04 g/mol', 'Masse molaire de l’éthyne', 26.04, 'g/mol'),
        m: tok(`${fr(p.m, 2)} kg`, 'Masse d’éthyne dans la bouteille', p.m, 'kg'), P: tok(`${p.p} bar`, 'Pression dans la bouteille', p.p, 'bar'), T: tok(`${p.T} °C`, 'Température de la flamme', p.T, '°C'),
      };
      const texte = ['Un chalumeau de soudure brûle de l’éthyne C₂H₂ : C₂H₂(g) + 5/2 O₂(g) → 2 CO₂(g) + H₂O(g), avec ΔrH° = ', T('dH'), '. La masse molaire de l’éthyne vaut ', T('M'), '. La bouteille contient ', T('m'), ' d’éthyne sous ', T('P'), ' ; la flamme atteint ', T('T'), '. '];
      if (q === 0) return { tokens, derivees: ['PC = frac(−ΔrH°|M)'], texte: [...texte, 'Quel est le pouvoir calorifique de l’éthyne ?'], utiles: ['dH', 'M'],
        raisons: { m: 'Le pouvoir calorifique est une énergie par kilogramme : la masse de la bouteille ne sert pas.', P: 'La pression ne sert pas au calcul.', T: 'La température de la flamme ne sert pas au calcul.' },
        cherche: { bonne: 'Le pouvoir calorifique de l’éthyne', faux: ['L’énergie libérée par toute la bouteille', 'La quantité d’éthyne dans la bouteille', 'La température de la flamme'] },
        manque: null, solution: { txt: 'PC = 1255,5 kJ/mol divisés par 26,04 g/mol', val: 1255.5 / 26.04, u: 'MJ/kg' } };
      return { tokens, derivees: ['PC = 48,2 MJ/kg', 'E = m × PC'], texte: [...texte, 'Quelle énergie la combustion de tout l’éthyne de la bouteille peut-elle libérer ?'], utiles: ['dH', 'M', 'm'],
        raisons: { P: 'La pression ne sert pas au calcul.', T: 'La température de la flamme ne sert pas au calcul.' },
        cherche: { bonne: 'L’énergie libérée par toute la bouteille', faux: ['Le pouvoir calorifique de l’éthyne', 'La quantité d’éthyne dans la bouteille', 'La masse de CO₂ formée'] },
        manque: null, solution: { txt: 'E = m × PC', val: p.m * 1255.5 / 26.04, u: 'MJ' } };
    }),
  },
];
