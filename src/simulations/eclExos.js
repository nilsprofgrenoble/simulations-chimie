// Exercices ANA, VAL et S'APP de la simulation 332 « Sources d’éclairage : efficacité lumineuse et température de couleur » (terminale STL, SPCL, Ondes, séquence 6). Préfixe : ecl-.
// Capacité visée (jamais affichée) : identifier les caractéristiques d’une source d’éclairage artificielle (flux lumineux, efficacité lumineuse, température de couleur) à partir d’une documentation.
import { B_WIEN } from './rayModele.js';
const DOM = 'Sources d’éclairage';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ECL_ANA = [
  { id: 'ecl-ana-temp', schema: { type: 'eclLampes', type2: 'spectre' }, domaine: DOM, titre: 'Chauffer davantage un filament',
    enonce: 'On chauffe davantage un filament, de 2 800 K à 4 000 K, par exemple avec un filament plus résistant. On s’intéresse au flux lumineux obtenu pour une même puissance rayonnée.', q: 'Que devient l’efficacité lumineuse du rayonnement, en lm par W rayonné ?', options: [
      F('elle diminue, car le filament chauffe davantage', 'Erreur : croire que chauffer davantage dégrade tout. Où se déplace le maximum d’émission quand T augmente (loi de Wien) ?'),
      F('elle ne change pas, car elle ne dépend que de la sensibilité de l’œil', 'Erreur : oublier que le spectre émis change avec la température, alors que la sensibilité de l’œil est fixe.'),
      F('elle devient nulle, car l’infrarouge disparaît', 'Erreur : croire que l’infrarouge disparaît à haute température. Un corps chaud émet à toutes les longueurs d’onde.'),
      V('elle augmente, car le visible gagne en proportion', 'Quand T augmente, λmax diminue et se rapproche du visible : la part utile pour l’œil grandit.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le maximum d’émission se rapproche du visible : une plus grande part du rayonnement est perçue', 'Loi de Wien : λmax = frac(B|T) diminue quand T augmente (de 1,0 µm à 0,72 µm).'),
      F('un filament plus chaud émet plus de puissance, donc plus de lumière par watt consommé', 'Erreur : la question porte sur la lumière par watt rayonné ; émettre plus de puissance ne change pas ce rapport.'),
      F('le verre de l’ampoule laisse passer davantage de lumière quand le filament chauffe', 'Erreur : le verre n’est pas en cause ici ; c’est la forme du spectre qui change.'),
    ] } },
  { id: 'ecl-ana-doc', schema: { type: 'eclLampes', type2: 'deux' }, domaine: DOM, titre: 'Deux lampes, un même flux lumineux',
    enonce: 'Deux lampes A et B produisent le même flux lumineux, 1 000 lm. La lampe A consomme une puissance électrique de 10 W, la lampe B une puissance plus grande, 14 W, pendant la même durée.', q: 'Que dire de leur efficacité lumineuse et de l’énergie consommée ?', options: [
      F('B est plus efficace et consomme moins d’énergie, car sa puissance est plus grande', 'Erreur : croire qu’une puissance plus grande signifie plus d’efficacité. À flux égal, qui dépense le plus pour le même résultat ?'),
      F('A et B ont la même efficacité lumineuse, car le flux est le même', 'Erreur : oublier que l’efficacité compare le flux et la puissance consommée, pas le flux seul.'),
      V('A est plus efficace et consomme moins d’énergie pour le même éclairage', 'ηlum = frac(φlum|Pélec) : à flux égal, la puissance la plus faible donne l’efficacité la plus grande, et une énergie plus petite sur la même durée.'),
      F('A est plus efficace mais consomme plus d’énergie', 'Erreur : ne pas relier l’énergie consommée et la puissance, pour une même durée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à flux égal, la lampe qui consomme moins a un rapport flux sur puissance plus grand', 'ηlum = frac(φlum|Pélec) : 100 lm par watt pour A, contre environ 71 lm par watt pour B.'),
      F('plus une lampe consomme, plus elle est efficace, car elle éclaire davantage', 'Erreur : confondre consommer beaucoup et éclairer bien ; l’efficacité est un rapport.'),
      F('l’efficacité ne dépend que du flux lumineux, pas de la puissance consommée', 'Erreur : l’efficacité fait intervenir la puissance électrique consommée.'),
    ] } },
];

export const ECL_VAL = [
  P({ id: 'ecl-val-eta', schema: { type: 'eclLampes', type2: 'doc' }, domaine: DOM, niveau: 2, titre: 'Efficacité lumineuse d’une lampe', plausible: false,
    enonce: 'La documentation d’une lampe indique : flux lumineux 1 200 lm, puissance électrique 15 W. Un élève calcule : « ηlum = frac(15|1 200) = 0,0125 lm/W ».',
    reperes: [['LED actuelle', '≈ 80 à 150 lm/W'], ['Lampe à incandescence', '≈ 10 à 15 lm/W']],
    estimation: { q: 'Quel ordre de grandeur d’efficacité lumineuse attend-on pour cette lampe ?', aide: 'Le flux en lumens est bien plus grand que la puissance en watts : estimez le rapport avec des nombres ronds.', conclusion: 'Le résultat annoncé (0,0125 lm/W) est très inférieur à l’ordre de grandeur attendu (quelques dizaines de lm/W) : il n’est pas plausible.', options: [
      V('plusieurs dizaines de lm/W, comme une lampe moderne', '1 200 lm répartis sur 15 W : environ 100 lm/W.'),
      F('de l’ordre de 0,01 lm/W, soit presque aucune lumière', 'Aucune lampe n’est aussi inefficace : 15 W donneraient moins de 1 lm.'),
      F('de l’ordre de 10 000 lm/W, comme une lampe parfaite', 'Ce serait mille fois mieux que les meilleures lampes : un watt ne peut pas donner autant de lumière.'),
    ] },
    ver: 'L’efficacité lumineuse est le flux lumineux divisé par la puissance : ηlum = frac(1 200 lm|15 W) = 80 lm/W. L’élève a inversé le rapport : son résultat est 6 400 fois trop petit.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié de convertir la puissance en kilowatts avant de diviser', 'Aucune conversion n’est demandée : l’efficacité s’exprime en lm/W.'),
      F('il aurait dû utiliser la température de couleur de la lampe à la place', 'La température de couleur ne sert pas au calcul de l’efficacité lumineuse.'),
      V('il a inversé le rapport : il a divisé la puissance par le flux', 'ηlum = frac(φlum|Pélec), et non frac(Pélec|φlum).'),
    ] }),
  P({ id: 'ecl-val-tc', schema: { type: 'eclLampes', type2: 'doc' }, domaine: DOM, niveau: 2, titre: 'Température de couleur d’une lampe LED', plausible: true,
    enonce: 'Sur l’emballage d’une lampe LED, on lit « 2 700 K ». Un élève affirme : « cette lampe donne une lumière blanc chaud, jaune orangé, comme une ampoule à incandescence ».',
    reperes: [['Filament d’une ampoule à incandescence', '≈ 2 800 K'], ['Lumière du jour', '≈ 6 500 K']],
    estimation: { q: 'Quelle couleur de lumière attend-on pour une température de couleur de 2 700 K ?', aide: 'Comparez avec le filament d’une ampoule à incandescence, de température voisine.', conclusion: 'La couleur annoncée (blanc chaud, jaune orangé) correspond à ce qu’on attend : l’affirmation est plausible.', options: [
      V('un blanc chaud, jaune orangé, comme une lampe ordinaire', 'Une température de couleur de 2 700 K est proche de celle d’un filament incandescent : lumière chaude.'),
      F('un blanc froid, bleuté, comme la lumière du jour d’été', 'Le blanc froid, bleuté, correspond à des températures de couleur élevées (6 000 K et plus).'),
      F('une lumière verte, au milieu du spectre visible de l’œil', 'La température de couleur décrit des blancs plus ou moins chauds ou froids, pas une lumière verte.'),
    ] },
    ver: '2 700 K est la température de couleur : celle du corps noir dont la couleur est la plus proche de celle de la lampe. Elle est voisine de celle d’un filament incandescent : la lumière est un blanc chaud, jaune orangé.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : température de couleur basse, lumière jaune orangé', 'La couleur de la lumière suit celle d’un corps chaud : plus il est chaud, plus il est bleuté.'),
      F('faux : 2 700 K est la température de la lampe, qui serait brûlante', 'Erreur : confondre température de couleur et température de la lampe.'),
      F('faux : plus la température de couleur est basse, plus la lumière est bleue', 'Erreur : sens inversé ; un corps peu chaud rougit, un corps très chaud bleuit.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
const DOCS = [[810, 9.5], [470, 40], [1050, 15], [250, 5], [1520, 20], [330, 25], [600, 8], [1800, 24]];
export const ECL_SAPP = [
  {
    id: 'ecl-sapp-eta', schema: () => ({ type: 'eclLampes', type2: 'doc' }), domaine: DOM, titre: 'Efficacité lumineuse et énergie consommée par une lampe', noms: ['Efficacité lumineuse d’une lampe', 'Énergie consommée par une lampe'],
    gen: () => { const [phi, Pw] = tire(DOCS); return { phi, Pw, Tc: tire([2700, 3000, 4000, 6500]), h: tire([100, 250, 500, 1000]) }; },
    build: epure((p, q) => {
      const tokens = {
        phi: tok(`${p.phi} lm`, 'Flux lumineux de la lampe', p.phi, 'lm'), Pw: tok(`${nf(p.Pw, p.Pw % 1 ? 1 : 0)} W`, 'Puissance électrique de la lampe', p.Pw, 'W'),
        Tc: tok(`${p.Tc} K`, 'Température de couleur de la lampe', p.Tc, 'K'), h: tok(`${p.h} h`, 'Durée d’allumage', p.h, 'h'),
      };
      return q === 0
        ? { tokens, derivees: ['ηlum = frac(φlum|Pélec)'], texte: ['La documentation d’une lampe indique un flux lumineux de ', T('phi'), ', une puissance électrique de ', T('Pw'), ' et une température de couleur de ', T('Tc'), '. Elle reste allumée ', T('h'), '. Quelle est son efficacité lumineuse ?'], utiles: ['phi', 'Pw'],
          raisons: { Tc: 'La température de couleur décrit la couleur de la lumière : elle n’intervient pas dans l’efficacité lumineuse.', h: 'La durée n’intervient pas : l’efficacité est un rapport de deux grandeurs instantanées.' }, cherche: { bonne: 'L’efficacité lumineuse de la lampe', faux: ['L’énergie consommée par la lampe', 'La puissance rayonnée par le filament', 'La température de la lampe'] }, manque: null, solution: { txt: 'frac(φlum|Pélec)', val: p.phi / p.Pw, u: 'lm/W' } }
        : { tokens, derivees: ['E = Pélec × Δt', 'E (kWh) = frac(Pélec × Δt|1 000)'], texte: ['La documentation d’une lampe indique un flux lumineux de ', T('phi'), ', une puissance électrique de ', T('Pw'), ' et une température de couleur de ', T('Tc'), '. Elle reste allumée ', T('h'), '. Quelle énergie électrique consomme-t-elle, en kilowattheures ?'], utiles: ['Pw', 'h'],
          raisons: { phi: 'Le flux lumineux ne sert pas : l’énergie consommée se calcule avec la puissance électrique et la durée.', Tc: 'La température de couleur décrit la couleur de la lumière : elle n’intervient pas dans l’énergie consommée.' }, cherche: { bonne: 'L’énergie électrique consommée par la lampe', faux: ['L’efficacité lumineuse de la lampe', 'Le flux lumineux produit pendant la durée', 'La puissance rayonnée par la lampe'] }, manque: null, solution: { txt: 'Pélec × Δt', val: p.Pw * p.h / 1000, u: 'kWh' } };
    }),
  },
  {
    id: 'ecl-sapp-couleur', schema: () => ({ type: 'eclLampes', type2: 'doc' }), domaine: DOM, titre: 'Puissance nécessaire et maximum d’émission d’une lampe', noms: ['Puissance électrique nécessaire', 'Longueur d’onde du maximum d’émission'],
    gen: () => ({ eta: tire([10, 15, 60, 80, 100]), phi: tire([400, 800, 1000, 1500]), Tc: tire([2700, 3000, 4000, 5000, 6500]), h: tire([100, 500, 2000]) }),
    build: epure((p, q) => {
      const tokens = {
        eta: tok(`${p.eta} lm/W`, 'Efficacité lumineuse de la lampe', p.eta, 'lm/W'), phi: tok(`${p.phi} lm`, 'Flux lumineux voulu', p.phi, 'lm'),
        Tc: tok(`${p.Tc} K`, 'Température de couleur de la lampe', p.Tc, 'K'), h: tok(`${p.h} h`, 'Durée d’allumage', p.h, 'h'),
      };
      return q === 0
        ? { tokens, derivees: ['Pélec = frac(φlum|ηlum)'], texte: ['Une lampe a une efficacité lumineuse de ', T('eta'), ' et une température de couleur de ', T('Tc'), '. On veut obtenir un flux lumineux de ', T('phi'), ', en l’allumant ', T('h'), '. Quelle puissance électrique doit-elle consommer ?'], utiles: ['eta', 'phi'],
          raisons: { Tc: 'La température de couleur décrit la couleur de la lumière : elle n’intervient pas dans la puissance nécessaire.', h: 'La durée n’intervient pas : on cherche une puissance, pas une énergie.' }, cherche: { bonne: 'La puissance électrique de la lampe', faux: ['L’énergie électrique consommée par la lampe', 'La longueur d’onde du maximum d’émission', 'L’efficacité lumineuse de la lampe'] }, manque: null, solution: { txt: 'frac(φlum|ηlum)', val: p.phi / p.eta, u: 'W' } }
        : { tokens, derivees: ['λmax = frac(B|T)'], texte: ['Une lampe a une efficacité lumineuse de ', T('eta'), ' et une température de couleur de ', T('Tc'), '. Elle fournit ', T('phi'), ' pendant ', T('h'), '. On suppose qu’elle émet comme un corps noir à sa température de couleur. Constante de Wien : B = 2,898×10⁻³ m·K. Quelle est la longueur d’onde de son maximum d’émission ?'], utiles: ['Tc'],
          raisons: { eta: 'L’efficacité lumineuse ne détermine pas le maximum du spectre : seule la température compte (loi de Wien).', phi: 'Le flux lumineux ne sert pas pour la loi de Wien.', h: 'La durée n’intervient pas dans la loi de Wien.' }, cherche: { bonne: 'La longueur d’onde du maximum d’émission', faux: ['La puissance électrique de la lampe', 'L’énergie électrique consommée', 'L’efficacité lumineuse de la lampe'] }, manque: null, solution: { txt: 'frac(B|T)', val: B_WIEN / p.Tc * 1e9, u: 'nm' } };
    }),
  },
];
