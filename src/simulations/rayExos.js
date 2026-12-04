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
    enonce: 'On chauffe une plaque de métal, d’abord à 800 K puis à 1 600 K. À chaque fois, on enregistre son spectre d’émission, qui est continu.', q: 'Comment se déplace le maximum du spectre quand la température augmente ?', options: [
      F('vers les grandes longueurs d’onde, car le corps émet plus d’énergie', 'C’est l’inverse : d’après la loi de Wien, λmax diminue quand T augmente.'),
      F('il ne bouge pas : seule la hauteur de la courbe change', 'λmax × T est constant : si T change, λmax change aussi.'),
      V('vers les courtes longueurs d’onde, en variant comme l’inverse de T', 'Loi de Wien : λmax = frac(B|T). Quand T double, λmax est divisée par 2.'),
      F('vers les courtes longueurs d’onde, en variant comme l’inverse de T²', 'La loi de Wien donne λmax inversement proportionnelle à T, et non à T².'),
    ] },
  { id: 'ray-ana-rouge', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, titre: 'Pourquoi un métal chaud paraît rouge',
    enonce: 'Un morceau de métal chauffé dans une forge brille en rouge sombre. Son spectre d’émission est continu et son maximum se trouve dans l’infrarouge.', q: 'Pourquoi paraît-il rouge ?', options: [
      F('il n’émet que du rouge et de l’infrarouge, aucune autre longueur d’onde', 'Son spectre est continu : il émet aussi du vert et du bleu, mais en quantité bien plus faible.'),
      V('dans le visible, sa courbe est plus haute côté rouge que côté bleu', 'Le maximum est dans l’infrarouge : dans le visible, seule la partie de la courbe voisine du rouge est notable.'),
      F('il absorbe la lumière bleue ambiante et ne renvoie que le rouge', 'Un corps chaud brille par lui-même : il émet de la lumière, il ne se contente pas de renvoyer celle qu’il reçoit.'),
      F('son maximum d’émission est dans le domaine du rouge', 'L’énoncé indique que le maximum est dans l’infrarouge, c’est-à-dire au-delà du rouge.'),
    ] },
  { id: 'ray-ana-stefan', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, titre: 'Puissance rayonnée par deux plaques',
    enonce: 'Deux plaques identiques (même surface, même émissivité) sont portées l’une à 400 K, l’autre à 800 K.', q: 'Que dire de la puissance rayonnée par la plaque la plus chaude par rapport à l’autre ?', options: [
      V('elle est seize fois plus grande, car 𝒫 varie comme T⁴', 'Loi de Stefan : 𝒫 = ε σ S T⁴. Quand T double, 𝒫 est multipliée par 2⁴ = 16.'),
      F('elle est deux fois plus grande, car la température est deux fois plus grande', '𝒫 n’est pas proportionnelle à T : elle varie comme T⁴.'),
      F('elle est quatre fois plus grande, car 𝒫 varie comme T²', 'La loi de Stefan fait intervenir T⁴, pas T².'),
      F('elle est huit fois plus grande, car 𝒫 varie comme T³', 'La loi de Stefan fait intervenir T⁴, pas T³.'),
    ] },
  { id: 'ray-ana-emissivite', schema: { type: 'rayCourbe', type2: 'plaques' }, domaine: DOM, titre: 'Plaque noire et plaque polie',
    enonce: 'Deux plaques de même surface, l’une noire mate (émissivité proche de 1) et l’autre de métal poli (émissivité faible), sont portées à la même température.', q: 'Que dire de leur rayonnement ?', options: [
      F('la plaque noire a un maximum d’émission à une longueur d’onde plus courte', 'λmax ne dépend que de la température (loi de Wien), pas de l’émissivité.'),
      F('elles rayonnent la même puissance, car elles ont la même température', 'La puissance dépend aussi de l’émissivité : 𝒫 = ε σ S T⁴.'),
      F('la plaque polie rayonne plus, car elle brille davantage', 'Elle brille parce qu’elle réfléchit la lumière ambiante, pas parce qu’elle émet plus : son émissivité est plus faible.'),
      V('même λmax ; la plaque noire rayonne une puissance plus grande', 'λmax = frac(B|T) est la même ; à T égale, 𝒫 est proportionnelle à ε, donc plus grande pour la plaque noire.'),
    ] },
];

export const RAY_VAL = [
  P({ id: 'ray-val-celsius', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, niveau: 2, titre: 'Wien avec une température en degrés Celsius', plausible: false,
    enonce: 'Une élève veut calculer la longueur d’onde du maximum d’émission d’une plaque chauffée à 127 °C. Elle écrit : « λmax = frac(2,898×10⁻³|127) = 2,3×10⁻⁵ m, soit 23 µm ».',
    reperes: [['Température de la plaque', '127 °C'], ['Résultat annoncé', 'λmax = 23 µm']],
    ver: 'La loi de Wien demande T en kelvins : T = 127 + 273 = 400 K, donc λmax = frac(2,898×10⁻³|400) = 7,2×10⁻⁶ m = 7,2 µm. Le résultat de l’élève est plus de trois fois trop grand.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle a oublié de convertir les mètres en micromètres', 'La conversion 2,3×10⁻⁵ m = 23 µm est correcte : l’erreur est ailleurs.'),
      V('elle a utilisé la température en °C au lieu de kelvins', 'T doit être en kelvins : T = θ + 273 = 400 K.'),
      F('elle a multiplié 2,898×10⁻³ par la température au lieu de diviser', 'Elle a bien divisé : λmax = frac(B|T) est la bonne forme de la loi.'),
    ] }),
  P({ id: 'ray-val-doublement', schema: { type: 'rayCourbe', type2: 'courbe' }, domaine: DOM, niveau: 2, titre: 'Puissance d’un four dont la température double', plausible: false,
    enonce: 'La température d’un four électrique passe de 500 K à 1 000 K. Un élève annonce : « sa température a doublé, donc la puissance qu’il rayonne a aussi doublé ».',
    reperes: [['Température avant', '500 K'], ['Température après', '1 000 K'], ['Prévision annoncée', '𝒫 multipliée par 2']],
    ver: 'D’après la loi de Stefan, 𝒫 = ε σ S T⁴ : quand T double, 𝒫 est multipliée par 2⁴ = 16, et non par 2.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a pris 𝒫 proportionnelle à T au lieu de T⁴', 'La loi de Stefan donne 𝒫 proportionnelle à T⁴ : le doublement de T multiplie 𝒫 par 16.'),
      F('il a confondu la puissance rayonnée avec la longueur d’onde du maximum', 'Il parle bien de la puissance : l’erreur porte sur la loi qui la relie à T.'),
      F('il aurait dû convertir 500 K et 1 000 K en degrés Celsius', 'La loi de Stefan se calcule avec T en kelvins : la conversion en °C serait fausse.'),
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
    id: 'ray-sapp-wien', schema: () => ({ type: 'rayCourbe', type2: 'courbe' }), domaine: DOM, titre: 'Maximum d’émission d’un corps chaud', noms: ['Longueur d’onde du maximum d’émission', 'Température d’un corps'],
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
    gen: () => ({ Tk: tire([500, 600, 800, 1000, 1200]), S: tire([0.1, 0.2, 0.5, 1]), eps: tire([0.6, 0.8, 0.9]), e: tire([2, 3, 5]) }),
    build: epure((p, q) => {
      const tokens = {
        T: tok(`${p.Tk} K`, 'Température de la plaque', p.Tk, 'K'), S: tok(`${nf(p.S, 2)} m²`, 'Surface de la plaque', p.S, 'm²'),
        eps: tok(`${nf(p.eps, 2)}`, 'Émissivité de la plaque', p.eps, ''), e: tok(`${p.e} mm`, 'Épaisseur de la plaque', p.e, 'mm'),
      };
      const raisons = { e: 'L’épaisseur n’intervient pas : on ne s’intéresse qu’au rayonnement émis par la surface.', S: 'La surface ne sert pas : on cherche la puissance par unité de surface.' };
      return q === 0
        ? { tokens, derivees: ['𝒫 = ε σ S T⁴'], texte: ['Une plaque d’épaisseur ', T('e'), ', de surface ', T('S'), ' et d’émissivité ', T('eps'), ' est portée à ', T('T'), '. Constante de Stefan : σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴. Quelle puissance rayonne-t-elle ?'], utiles: ['T', 'S', 'eps'],
          raisons: { e: raisons.e }, cherche: { bonne: 'La puissance rayonnée par la plaque', faux: ['La puissance rayonnée par m² de plaque', 'La longueur d’onde du maximum d’émission', 'La température en degrés Celsius'] }, manque: null, solution: { txt: 'ε × σ × S × T⁴', val: p.eps * SIGMA * p.S * Math.pow(p.Tk, 4), u: 'W' } }
        : { tokens, derivees: ['M = ε σ T⁴'], texte: ['Une plaque d’épaisseur ', T('e'), ', de surface ', T('S'), ' et d’émissivité ', T('eps'), ' est portée à ', T('T'), '. Constante de Stefan : σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴. Quelle puissance rayonne-t-elle par mètre carré de surface ?'], utiles: ['T', 'eps'],
          raisons, cherche: { bonne: 'La puissance rayonnée par m² de plaque', faux: ['La puissance rayonnée par toute la plaque', 'La longueur d’onde du maximum d’émission', 'La température en degrés Celsius'] }, manque: null, solution: { txt: 'ε × σ × T⁴', val: p.eps * SIGMA * Math.pow(p.Tk, 4), u: 'W/m²' } };
    }),
  },
];
