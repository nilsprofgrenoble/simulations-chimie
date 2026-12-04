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
    enonce: 'Une table donne les enthalpies standard de formation à 298 K de plusieurs espèces : diazote N₂(g), eau liquide H₂O(l), dioxyde de carbone CO₂(g) et ozone O₃(g).', q: 'Laquelle a une enthalpie standard de formation nulle ?', options: [
      V('N₂(g)', 'Le diazote gazeux est un corps simple dans son état standard le plus stable : ΔfH° = 0.'),
      F('CO₂(g), car c’est un gaz', 'CO₂ est un composé (deux éléments) : ΔfH°(CO₂) = −393,5 kJ/mol.'),
      F('O₃(g), car il ne contient que de l’oxygène', 'L’ozone est un corps simple, mais pas la forme la plus stable de l’oxygène (c’est O₂) : ΔfH°(O₃) ≈ +143 kJ/mol.'),
      F('H₂O(l), car l’eau est très stable', 'L’eau est un composé formé à partir de H₂ et O₂ : ΔfH°(H₂O(l)) = −285,8 kJ/mol.'),
    ] },
  { id: 'hess-ana-sachet', domaine: DOM, titre: 'Le sachet réfrigérant',
    enonce: 'Dans une trousse de secours, un sachet réfrigérant contient du nitrate d’ammonium et une poche d’eau. Quand on brise la poche, le solide se dissout et le sachet devient très froid.', q: 'La transformation qui se produit dans le sachet est :', options: [
      V('endothermique, avec ΔH > 0', 'Le milieu se refroidit : le système reçoit de l’énergie du milieu (le sachet et la peau), ΔH > 0.'),
      F('exothermique, car elle libère du froid', 'Le « froid » n’est pas une énergie libérée : le système prend de l’énergie au milieu.'),
      F('athermique, car il n’y a pas de flamme', 'La température varie nettement : la transformation n’est pas athermique.'),
      F('exothermique, avec ΔH < 0', 'Si ΔH était négatif, le système céderait de l’énergie et le milieu s’échaufferait.'),
    ] },
  { id: 'hess-ana-coef', domaine: DOM, titre: 'Doubler les coefficients',
    enonce: 'Pour la synthèse de l’ammoniac, N₂(g) + 3 H₂(g) → 2 NH₃(g), ΔrH° = −91,8 kJ/mol. Un élève écrit l’équation avec des coefficients deux fois plus grands : 2 N₂(g) + 6 H₂(g) → 4 NH₃(g).', q: 'Pour cette nouvelle écriture, ΔrH° vaut :', options: [
      V('−183,6 kJ/mol', 'ΔrH° correspond à un avancement de 1 mol pour l’équation écrite : doubler les coefficients double ΔrH°.'),
      F('−91,8 kJ/mol, la réaction est la même', 'La réaction est la même, mais une mole d’avancement correspond maintenant à deux fois plus de matière.'),
      F('−45,9 kJ/mol', 'C’est la valeur pour former une seule mole de NH₃, c’est-à-dire pour des coefficients divisés par deux.'),
      F('+183,6 kJ/mol', 'Changer les coefficients ne change pas le sens de la réaction : le signe reste négatif.'),
    ] },
  { id: 'hess-ana-masse', domaine: DOM, titre: 'Deux combustibles',
    enonce: 'Le combustible A a un pouvoir calorifique de 45 MJ/kg, le combustible B de 20 MJ/kg.', q: 'Quelle masse de B libère autant d’énergie que 1,0 kg de A ?', options: [
      V('2,25 kg', 'Énergie = m × PC : 1,0 × 45 = 45 MJ ; m(B) = frac(45|20) = 2,25 kg.'),
      F('0,44 kg, car B est moins énergétique', 'Un combustible moins énergétique demande une masse PLUS grande.'),
      F('1,0 kg, car seule la masse compte', 'À masse égale, B libère moins d’énergie que A.'),
      F('25 kg, la différence des pouvoirs calorifiques', 'On compare les énergies libérées, pas la différence des PC.'),
    ] },
];

export const HESS_VAL = [
  P({ id: 'hess-val-coef', domaine: DOM, niveau: 1, titre: 'La synthèse de l’ammoniac', plausible: false,
    enonce: 'Pour N₂(g) + 3 H₂(g) → 2 NH₃(g), avec ΔfH°(NH₃(g)) = −45,9 kJ/mol, un élève écrit : « ΔrH° = ΔfH°(NH₃) − ΔfH°(N₂) − 3 ΔfH°(H₂) = −45,9 kJ/mol ».',
    reperes: [['ΔfH°(NH₃(g))', '−45,9 kJ/mol'], ['ΔfH° des corps simples', '0']],
    ver: 'Le résultat n’est pas plausible : il manque le coefficient 2 de NH₃. ΔrH° = 2 × (−45,9) − 0 − 3 × 0 = −91,8 kJ/mol.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('il a oublié le coefficient 2 de NH₃', 'Chaque ΔfH° est multipliée par le coefficient de l’espèce dans l’équation.'),
      F('ΔfH°(H₂) n’est pas nulle', 'H₂(g) est un corps simple dans son état standard : ΔfH° = 0.'),
      F('il fallait faire réactifs moins produits', 'La loi de Hess s’écrit produits moins réactifs.'),
    ] }),
  P({ id: 'hess-val-pc', domaine: DOM, niveau: 2, titre: 'Le pouvoir calorifique du pentane', plausible: true,
    enonce: 'Pour la combustion du pentane (eau formée à l’état gazeux), ΔrH° = −3245 kJ/mol et M(C₅H₁₂) = 72,15 g/mol. Un élève annonce un pouvoir calorifique de 45,0 MJ/kg.',
    reperes: [['ΔrH°', '−3245 kJ/mol'], ['M(C₅H₁₂)', '72,15 g/mol']],
    ver: 'Le résultat est plausible : PC = frac(3245|72,15) = 45,0 kJ/g = 45,0 MJ/kg, une valeur typique des hydrocarbures liquides.',
    q2: 'Pourquoi le résultat est-il directement en MJ/kg ?',
    options: [
      V('car 1 kJ/g = 1 MJ/kg', 'Des kJ divisés par des g : 1 kJ/g = frac(10³ J|10⁻³ kg) = 10⁶ J/kg = 1 MJ/kg.'),
      F('parce qu’on a multiplié par 1000', 'Aucune conversion n’est nécessaire : kJ/g et MJ/kg sont égaux.'),
      F('parce que la mole se simplifie avec le kg', 'La mole se simplifie entre kJ/mol et g/mol, et il reste des kJ/g.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); const dedans = ([k]) => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dedans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dedans)) }; };
const fr = (x, d) => Number(x).toFixed(d).replace('.', ',').replace('-', '−');

export const HESS_SAPP = [
  {
    id: 'hess-sapp-chaux', domaine: DOM, titre: 'Un four à chaux', noms: ['Enthalpie de la réaction', 'Énergie pour une charge de calcaire'],
    gen: () => ({ m: tire([50, 100, 250, 500]), T: tire([850, 900, 950]), prix: tire([30, 45]) }),
    build: epure((p, q) => {
      const tokens = {
        a: tok('−1206,9 kJ/mol', 'ΔfH° de CaCO₃(s)', -1206.9, 'kJ/mol'), b: tok('−634,9 kJ/mol', 'ΔfH° de CaO(s)', -634.9, 'kJ/mol'), c: tok('−393,5 kJ/mol', 'ΔfH° de CO₂(g)', -393.5, 'kJ/mol'),
        M: tok('100,1 g/mol', 'Masse molaire de CaCO₃', 100.1, 'g/mol'), MO: tok('56,1 g/mol', 'Masse molaire de CaO', 56.1, 'g/mol'),
        m: tok(`${p.m} kg`, 'Masse de calcaire', p.m, 'kg'), T: tok(`${p.T} °C`, 'Température du four', p.T, '°C'), prix: tok(`${p.prix} €/t`, 'Prix du calcaire', p.prix, '€/t'),
      };
      const texte = ['Un four chauffé à ', T('T'), ' décompose ', T('m'), ' de calcaire (carbonate de calcium, ', T('M'), ', acheté ', T('prix'), ') selon CaCO₃(s) → CaO(s) + CO₂(g). Données à 298 K : ΔfH°(CaCO₃) = ', T('a'), ' ; ΔfH°(CaO) = ', T('b'), ' (masse molaire ', T('MO'), ') ; ΔfH°(CO₂) = ', T('c'), '. On admet que ΔrH° varie peu avec la température. '];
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
    id: 'hess-sapp-chalumeau', domaine: DOM, titre: 'Une bouteille d’éthyne', noms: ['Pouvoir calorifique', 'Énergie de la bouteille'],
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
