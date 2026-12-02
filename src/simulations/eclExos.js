// Exercices ANA, VAL et S'APP de la simulation 332 « Sources d’éclairage : efficacité lumineuse et température de couleur » (terminale STL, SPCL, Ondes, séquence 6). Préfixe : ecl-.
// Capacité visée (jamais affichée) : identifier les caractéristiques d’une source d’éclairage artificielle (flux lumineux, efficacité lumineuse, température de couleur) à partir d’une documentation.
import { B_WIEN } from './rayModele.js';
const DOM = 'Sources d’éclairage';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ECL_ANA = [
  { id: 'ecl-ana-filament', schema: { type: 'eclLampes', type2: 'spectre' }, domaine: DOM, titre: 'Pourquoi un filament éclaire peu',
    enonce: 'Le filament d’une lampe à incandescence est à environ 2 800 K. Il rayonne comme un corps chaud, avec un spectre continu dont le maximum est vers 1 µm.', q: 'Pourquoi cette lampe produit-elle peu de lumière pour la puissance électrique consommée ?', options: [
      F('le verre de l’ampoule absorbe presque toute la lumière visible', 'Le verre est transparent au visible : la perte principale vient du spectre du filament lui-même.'),
      V('l’essentiel de son rayonnement est infrarouge, donc invisible', 'À 2 800 K, le maximum est dans l’infrarouge (loi de Wien) : la plus grande partie de la puissance rayonnée n’est pas perçue par l’œil.'),
      F('elle n’émet que du rouge, sans aucun autre rayonnement visible', 'Son spectre est continu : elle émet aussi du jaune, du vert, du bleu, mais surtout de l’infrarouge.'),
      F('elle émet de l’ultraviolet, que l’œil perçoit mal', 'À 2 800 K, la part d’ultraviolet est négligeable : c’est l’infrarouge qui domine.'),
    ] },
  { id: 'ecl-ana-temp', schema: { type: 'eclLampes', type2: 'spectre' }, domaine: DOM, titre: 'Chauffer davantage un filament',
    enonce: 'On porte un filament de 2 800 K à 4 000 K, par exemple avec un filament plus résistant. On s’intéresse au flux lumineux obtenu pour une même puissance rayonnée.', q: 'Que devient l’efficacité lumineuse du rayonnement, en lm par W rayonné ?', options: [
      F('elle diminue, car le filament chauffe davantage', 'Au contraire : le maximum d’émission se rapproche du visible, donc une plus grande part du rayonnement est utile.'),
      F('elle ne change pas, car elle ne dépend que de la sensibilité de l’œil', 'Elle dépend aussi du spectre émis, donc de la température : seule la sensibilité de l’œil est fixe.'),
      F('elle devient nulle, car l’infrarouge disparaît', 'L’infrarouge ne disparaît pas : il reste présent à toute température.'),
      V('elle augmente, car le visible devient plus important', 'Quand T augmente, λmax diminue et se rapproche du visible : la zone utile pour l’œil grandit.'),
    ] },
  { id: 'ecl-ana-tc', schema: { type: 'eclLampes', type2: 'doc' }, domaine: DOM, titre: 'Deux lampes, deux températures de couleur',
    enonce: 'Deux lampes ont le même flux lumineux et la même puissance électrique. La documentation de la première indique une température de couleur de 2 700 K, celle de la seconde 6 500 K.', q: 'Que peut-on dire de ces deux lampes ?', options: [
      F('la seconde chauffe beaucoup plus que la première', 'La température de couleur décrit la couleur de la lumière, pas la chaleur dégagée par la lampe.'),
      V('la première est jaune orangé, la seconde blanc bleuté', 'La température de couleur croissante correspond à une lumière de plus en plus bleutée : 2 700 K est un blanc chaud, 6 500 K un blanc froid.'),
      F('la première est plus efficace, car sa température est plus basse', 'Même flux et même puissance : leurs efficacités sont égales ; la température de couleur n’entre pas dans le calcul.'),
      F('elles éclairent de la même couleur, seul l’éclat change', 'La température de couleur différente signifie une couleur de lumière différente.'),
    ] },
  { id: 'ecl-ana-doc', schema: { type: 'eclLampes', type2: 'deux' }, domaine: DOM, titre: 'Deux lampes, un même flux lumineux',
    enonce: 'Deux lampes A et B produisent le même flux lumineux, 1 000 lm. La lampe A consomme une puissance électrique de 10 W, la lampe B de 14 W, pendant la même durée.', q: 'Que dire de leur efficacité lumineuse et de l’énergie consommée ?', options: [
      F('B est plus efficace et consomme moins d’énergie, car sa puissance est plus grande', 'À flux égal, la lampe qui consomme le plus de puissance est la moins efficace.'),
      F('A et B ont la même efficacité lumineuse, car le flux est le même', 'L’efficacité est le flux divisé par la puissance : avec des puissances différentes, elle diffère.'),
      V('A est plus efficace et consomme moins d’énergie', 'ηlum = frac(φlum|Pélec) : à flux égal, la puissance la plus faible donne l’efficacité la plus grande et une énergie plus petite sur la même durée.'),
      F('A est plus efficace mais consomme plus d’énergie', 'Une efficacité plus grande, à flux égal, signifie moins de puissance, donc moins d’énergie.'),
    ] },
];

export const ECL_VAL = [
  P({ id: 'ecl-val-eta', schema: { type: 'eclLampes', type2: 'doc' }, domaine: DOM, niveau: 2, titre: 'Efficacité lumineuse d’une lampe', plausible: false,
    enonce: 'La documentation d’une lampe indique : flux lumineux 1 200 lm, puissance électrique 15 W. Un élève calcule : « ηlum = 15 / 1 200 = 0,0125 lm/W ».',
    reperes: [['Flux lumineux', '1 200 lm'], ['Puissance électrique', '15 W'], ['Résultat annoncé', '0,0125 lm/W']],
    ver: 'L’efficacité lumineuse est le flux lumineux divisé par la puissance : ηlum = frac(1 200 lm|15 W) = 80 lm/W. L’élève a inversé le rapport : son résultat est 6 400 fois trop petit, bien inférieur à celui de toute lampe.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié de convertir la puissance en kilowatts', 'Aucune conversion n’est demandée : l’efficacité s’exprime en lm/W.'),
      F('il aurait dû utiliser la température de couleur', 'La température de couleur ne sert pas au calcul de l’efficacité lumineuse.'),
      V('il a inversé le rapport', 'ηlum = frac(φlum|Pélec), et non frac(Pélec|φlum).'),
    ] }),
  P({ id: 'ecl-val-tc', schema: { type: 'eclLampes', type2: 'doc' }, domaine: DOM, niveau: 2, titre: 'Température de couleur d’une lampe LED', plausible: false,
    enonce: 'Sur l’emballage d’une lampe LED, on lit « 6 500 K ». Un élève affirme : « le filament de cette lampe est à 6 500 K, c’est plus chaud que la surface du Soleil : elle va forcément beaucoup chauffer ».',
    reperes: [['Indication de l’emballage', '6 500 K'], ['Affirmation', 'la lampe est à 6 500 K']],
    ver: '6 500 K est la température de couleur : celle du corps noir dont la couleur est la plus proche de la lumière de la lampe (un blanc froid, bleuté). Ce n’est pas la température de la lampe, qui reste de l’ordre de quelques dizaines de degrés.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il confond couleur et température de la lampe', 'La température de couleur décrit la couleur de la lumière émise, et non la température de la lampe.'),
      F('il a confondu les kelvins et les degrés Celsius', 'Même converti en °C, 6 500 K ne serait pas la température de la lampe : c’est une température de couleur.'),
      F('il aurait dû diviser 6 500 K par la puissance électrique', 'Aucun calcul n’est à faire : il s’agit de comprendre ce que désigne cette indication.'),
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
