// Exercices ANA, VAL et S'APP de la simulation 330 « Rayonnement d’un corps : température, loi de Wien et loi de Stefan » (terminale STL, SPCL, Ondes, séquence 6). Préfixe : ray-.
// Capacités visées (jamais affichées) : exploiter les lois de Wien et de Stefan pour expliquer l’influence de la température sur le rayonnement d’un corps ;
// exploiter un spectre d’émission pour déterminer une température. Les constantes (B = 2,898×10⁻³ m·K, σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴) sont toujours données dans l’énoncé.
import { B_WIEN, SIGMA } from './rayModele.js';
const DOM = 'Rayonnement d’un corps';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RAY_ANA = [
  { id: 'ray-ana-deplace', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, titre: 'Maximum d’émission d’un corps chauffé',
    enonce: 'On chauffe une plaque de métal, d’abord à 800 K puis à 1 600 K. À chaque fois, on enregistre son spectre d’émission, qui est continu.', q: 'Comment se déplace le maximum du spectre quand la température double ?', options: [
      F('vers les grandes longueurs d’onde, car le corps émet plus d’énergie', 'Plus d’énergie émise ne veut pas dire longueur d’onde plus grande : regardez comment λmax et T sont liées dans la loi de Wien (même sens ou sens contraire ?).'),
      F('il ne bouge pas : seule la hauteur de la courbe change', 'Erreur : croire que la température ne modifie que l’intensité. Le produit λmax × T est constant : si T change, λmax change.'),
      V('vers les courtes longueurs d’onde : λmax est divisée par 2', 'Loi de Wien : λmax = frac(B|T). Quand T double, λmax est divisée par 2.'),
      F('vers les courtes longueurs d’onde : λmax est divisée par 4', 'Erreur : prendre λmax inversement proportionnelle à T². Le sens est bon, mais le facteur ne l’est pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le produit λmax × T reste constant : si T double, λmax est divisée par 2', 'C’est la loi de Wien : λmax = frac(B|T), avec B constante.'),
      F('un corps plus chaud émet plus d’énergie, donc des ondes plus longues', 'Erreur : confondre quantité d’énergie émise (la hauteur de la courbe) et position du maximum (λmax).'),
      F('la longueur d’onde du maximum est une propriété du matériau, pas de la température', 'Erreur : λmax ne dépend pas du matériau pour un corps noir, mais de la seule température.'),
    ] } },
  { id: 'ray-ana-stefan', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, titre: 'Puissance rayonnée par deux plaques',
    enonce: 'Deux plaques identiques (même surface, même émissivité) sont portées l’une à 400 K, l’autre à 800 K : la température est deux fois plus grande.', q: 'Par quel facteur la puissance rayonnée est-elle multipliée en passant de la première plaque à la seconde ?', options: [
      V('par 16 environ', '𝒫 = ε σ S T⁴ : quand T double, 𝒫 est multipliée par 2⁴ = 16.'),
      F('par 2 à peu près', 'Erreur : croire 𝒫 proportionnelle à T, parce que la température double.'),
      F('par 4 à peu près', 'Erreur : prendre 𝒫 proportionnelle à T² (confusion avec une surface ou une énergie cinétique).'),
      F('par 8 à peu près', 'Erreur : prendre 𝒫 proportionnelle à T³.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('𝒫 est proportionnelle à T⁴ (puissance quatrième de la température)', 'Loi de Stefan : 𝒫 = ε σ S T⁴.'),
      F('la puissance rayonnée est proportionnelle à la température, comme la longueur d’onde du maximum lui est inversement proportionnelle', 'Erreur : mélanger la loi de Wien (λmax, en frac(1|T)) et la loi de Stefan (𝒫, en T⁴).'),
      F('la surface de la plaque double aussi quand elle chauffe', 'Erreur : la surface ne change pas ici (plaques identiques) ; l’effet vient de la dépendance en température.'),
    ] } },
  { id: 'ray-ana-emissivite', schema: { type: 'rayCourbe', type2: 'plaques' }, domaine: DOM, titre: 'Plaque noire et plaque polie',
    enonce: 'Deux plaques de même surface, l’une noire mate (émissivité proche de 1) et l’autre de métal poli (émissivité plus faible), sont portées à la même température. L’émissivité ε (entre 0 et 1) compare ce que rayonne une surface à ce que rayonnerait un corps noir à la même température.', q: 'Que dire de leur rayonnement ?', options: [
      F('la plaque noire a un maximum d’émission à une longueur d’onde plus courte', 'Erreur : croire que λmax dépend de l’émissivité. Quelle grandeur fixe λmax dans la loi de Wien ?'),
      F('elles rayonnent la même puissance, car elles ont la même température', 'Erreur : oublier que la loi de Stefan contient aussi l’émissivité ε.'),
      F('la plaque polie rayonne plus, car elle brille davantage', 'Erreur : confondre « briller » (réfléchir la lumière ambiante) et « émettre ».'),
      V('même λmax ; la plaque noire rayonne une puissance plus grande', 'λmax = frac(B|T) est la même ; à T égale, 𝒫 = ε σ S T⁴ est proportionnelle à ε.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('λmax ne dépend que de T ; la puissance dépend aussi de l’émissivité, plus grande pour le noir', 'Wien fixe λmax avec T seule ; Stefan fait intervenir ε.'),
      F('une plaque qui brille réfléchit beaucoup, donc elle émet aussi beaucoup de rayonnement thermique', 'Erreur : une surface brillante réfléchit la lumière reçue ; son émissivité est faible, donc elle émet peu.'),
      F('à même température, deux corps émettent exactement la même chose, quelle que soit leur surface', 'Erreur : la température ne suffit pas, l’état de surface (émissivité) compte pour la puissance émise.'),
    ] } },
];

export const RAY_VAL = [
  P({ id: 'ray-val-celsius', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, niveau: 2, titre: 'Wien avec une température en degrés Celsius', plausible: false,
    enonce: 'Une élève veut calculer la longueur d’onde du maximum d’émission d’une plaque chauffée à 127 °C. Elle écrit : « λmax = frac(2,898×10⁻³|127) = 2,3×10⁻⁵ m, soit 23 µm ».',
    reperes: [['Limites du visible', '0,4 µm à 0,8 µm'], ['Surface du Soleil', '≈ 5 800 K ; maximum d’émission vers 0,5 µm']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour λmax d’une plaque à quelques centaines de degrés ?', aide: 'Estimez avec des nombres ronds : 3×10⁻³ m·K divisé par une température de quelques centaines de kelvins.', conclusion: 'Le résultat annoncé (23 µm) est plus de trois fois supérieur à l’ordre de grandeur attendu (quelques µm) : il n’est pas plausible.', options: [
      V('de l’ordre de quelques µm (7 µm), dans l’infrarouge', 'Environ 3×10⁻³ divisé par 4×10² donne environ 7×10⁻⁶ m.'),
      F('de l’ordre de 0,5 µm, dans le visible, comme le Soleil', 'Ce maximum correspond à un corps à plus de 5 000 K, comme le Soleil : une plaque à 127 °C est bien plus froide.'),
      F('de l’ordre de 2 mm, dans les micro-ondes, comme un four', 'Un tel maximum correspond à un corps proche du zéro absolu (quelques kelvins), pas à une plaque chaude.'),
    ] },
    ver: 'La loi de Wien demande T en kelvins : T = 127 + 273 = 400 K, donc λmax = frac(2,898×10⁻³|400) = 7,2×10⁻⁶ m = 7,2 µm. Le résultat de l’élève est plus de trois fois trop grand.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle a oublié de convertir les mètres en micromètres', 'La conversion 2,3×10⁻⁵ m = 23 µm est correcte : l’erreur est ailleurs.'),
      V('elle a utilisé la température en °C au lieu de kelvins', 'T doit être en kelvins : T = θ + 273 = 400 K.'),
      F('elle a multiplié 2,898×10⁻³ par la température au lieu de diviser', 'Elle a bien divisé : λmax = frac(B|T) est la bonne forme de la loi.'),
    ] }),
  P({ id: 'ray-val-doublement', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, niveau: 2, titre: 'Puissance d’un four dont la température double', plausible: true,
    enonce: 'La température d’un four électrique passe de 500 K à 1 000 K. Un élève annonce : « la puissance qu’il rayonne est multipliée par 16 ».',
    reperes: [['Rayonnement d’un corps chaud', 'très sensible à la température'], ['Surface et émissivité du four', 'inchangées']],
    estimation: { q: 'Par quel facteur attendez-vous que la puissance rayonnée soit multipliée quand T double ?', aide: 'Pensez à la loi de Stefan : comment 𝒫 dépend-elle de T ?', conclusion: 'Le facteur annoncé (16) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      V('par un facteur de l’ordre de 10 à 20, bien plus que 2 ou 4', 'La puissance rayonnée croît beaucoup plus vite que la température : 2⁴ = 16.'),
      F('par 2 environ, car la puissance varie comme la température', 'Erreur : croire 𝒫 proportionnelle à T.'),
      F('par 4 environ, car la puissance varie comme le carré de T', 'Erreur : prendre 𝒫 proportionnelle à T².'),
    ] },
    ver: 'D’après la loi de Stefan, 𝒫 = ε σ S T⁴ : quand T double, 𝒫 est multipliée par 2⁴ = 16. L’affirmation est correcte.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : 𝒫 varie comme T⁴, et 2⁴ = 16, soit environ 16 fois plus', 'C’est la loi de Stefan : 𝒫 = ε σ S T⁴.'),
      F('trop grand : 𝒫 devrait être multipliée par 2, comme T', 'Erreur : 𝒫 n’est pas proportionnelle à T.'),
      F('trop grand : 𝒫 devrait être multipliée par 8 seulement, car 𝒫 varie comme T³', 'Erreur : l’exposant est 4 dans la loi de Stefan, pas 3.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const RAY_SAPP = [
  {
    id: 'ray-sapp-wien', masquees: [0, 1], schema: () => ({ type: 'rayCourbe', type2: 'courbe' }), domaine: DOM, titre: 'Maximum d’émission d’un corps chaud', noms: ['Longueur d’onde du maximum d’émission', 'Température d’un corps'],
    gen: () => { const Tk = tire([600, 800, 1200, 1500, 2000, 2500]); return { Tk, theta: Tk - 273, lam: Math.round(B_WIEN / Tk * 1e8) / 100, S: tire([0.2, 0.5, 1]), eps: tire([0.6, 0.8, 0.9]) }; },
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.theta} °C`, 'Température du corps', p.theta, '°C'), lam: tok(`${nf(p.lam, 2)} µm`, 'Longueur d’onde du maximum d’émission', p.lam, 'µm'),
        S: tok(`${nf(p.S, 2)} m²`, 'Surface du corps', p.S, 'm²'), eps: tok(`${nf(p.eps, 2)}`, 'Émissivité du corps', p.eps, ''),
      };
      const raisons = { S: 'La surface ne change pas la position du maximum : elle n’intervient pas dans la loi de Wien.', eps: 'L’émissivité modifie la puissance rayonnée, pas la longueur d’onde du maximum.' };
      return q === 0
        ? { tokens, derivees: ['T = θ + 273', 'λmax = frac(B|T)'], texte: ['Un corps de surface ', T('S'), ' et d’émissivité ', T('eps'), ' est porté à la température ', T('th'), '. Constante de Wien : B = 2,898×10⁻³ m·K. Quelle est la longueur d’onde de son maximum d’émission ?'], utiles: ['th'],
          raisons, cherche: { bonne: 'La longueur d’onde du maximum d’émission', faux: ['La puissance rayonnée par le corps', 'L’émissivité du corps', 'La température en kelvins'] }, manque: null, solution: { txt: 'frac(B|T) avec T = θ + 273', val: B_WIEN / p.Tk * 1e6, u: 'µm' } }
        : { tokens, derivees: ['T = frac(B|λmax)', 'θ = T − 273'], texte: ['Le spectre d’émission d’un corps de surface ', T('S'), ' et d’émissivité ', T('eps'), ' présente un maximum à ', T('lam'), '. Constante de Wien : B = 2,898×10⁻³ m·K. Quelle est la température du corps, en degrés Celsius ?'], utiles: ['lam'],
          raisons, cherche: { bonne: 'La température du corps en degrés Celsius', faux: ['La température du corps en kelvins', 'La puissance rayonnée par le corps', 'L’émissivité du corps'] }, manque: null, solution: { txt: 'frac(B|λmax) − 273', val: B_WIEN / (p.lam * 1e-6) - 273, u: '°C' } };
    }),
  },
  {
    id: 'ray-sapp-stefan', schema: () => ({ type: 'rayCourbe', type2: 'courbe' }), domaine: DOM, titre: 'Puissance rayonnée par une plaque chaude', noms: ['Puissance rayonnée', 'Puissance rayonnée par unité de surface'],
    gen: () => ({ Tk: tire([500, 600, 800, 1000, 1200]), S: tire([0.1, 0.2, 0.5, 1]), eps: tire([0.6, 0.8, 0.9]), e: tire([2, 3, 5]), Ta: tire([18, 20, 22]) }),
    build: epure((p, q) => {
      const tokens = {
        T: tok(`${p.Tk} K`, 'Température de la plaque', p.Tk, 'K'), S: tok(`${nf(p.S, 2)} m²`, 'Surface de la plaque', p.S, 'm²'),
        eps: tok(`${nf(p.eps, 2)}`, 'Émissivité de la plaque', p.eps, ''), e: tok(`${p.e} mm`, 'Épaisseur de la plaque', p.e, 'mm'), A: tok(`${p.Ta} °C`, 'Température de l’atelier', p.Ta, '°C'),
      };
      const raisons = { e: 'L’épaisseur n’intervient pas : on ne s’intéresse qu’au rayonnement émis par la surface.', A: 'La température de l’atelier n’est pas celle de la plaque : la puissance émise dépend de la température de la plaque elle-même.', S: 'La surface ne sert pas : on cherche la puissance par unité de surface.' };
      return q === 0
        ? { tokens, derivees: ['𝒫 = ε σ S T⁴'], texte: ['Une plaque d’épaisseur ', T('e'), ', de surface ', T('S'), ' et d’émissivité ', T('eps'), ' est portée à ', T('T'), ' dans un atelier à ', T('A'), '. Constante de Stefan : σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴. Quelle puissance rayonne-t-elle ?'], utiles: ['T', 'S', 'eps'],
          raisons: { e: raisons.e, A: raisons.A }, cherche: { bonne: 'La puissance rayonnée par la plaque', faux: ['La puissance rayonnée par m² de plaque', 'La longueur d’onde du maximum d’émission', 'La température en degrés Celsius'] }, manque: null, solution: { txt: 'ε × σ × S × T⁴', val: p.eps * SIGMA * p.S * Math.pow(p.Tk, 4), u: 'W' } }
        : { tokens, derivees: ['M = ε σ T⁴'], texte: ['Une plaque d’épaisseur ', T('e'), ', de surface ', T('S'), ' et d’émissivité ', T('eps'), ' est portée à ', T('T'), ' dans un atelier à ', T('A'), '. Constante de Stefan : σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴. Quelle puissance rayonne-t-elle par mètre carré de surface ?'], utiles: ['T', 'eps'],
          raisons: { e: raisons.e, S: raisons.S, A: raisons.A }, cherche: { bonne: 'La puissance rayonnée par m² de plaque', faux: ['La puissance rayonnée par toute la plaque', 'La longueur d’onde du maximum d’émission', 'La température en degrés Celsius'] }, manque: null, solution: { txt: 'ε × σ × T⁴', val: p.eps * SIGMA * Math.pow(p.Tk, 4), u: 'W/m²' } };
    }),
  },
];
