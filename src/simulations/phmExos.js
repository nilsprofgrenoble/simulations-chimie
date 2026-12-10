// Exercices ANA, VAL et S'APP de la simulation 331 « Grandeurs photométriques : l’œil, le lumen et le lux » (terminale STL, SPCL, Ondes, séquence 6). Préfixe : phm-.
// Capacités visées (jamais affichées) : distinguer grandeurs énergétiques et photométriques ; associer les grandeurs photométriques à la sensibilité de l’œil.
// Les constantes (K = 683 lm/W de jour, 1 700 lm/W de nuit) et les valeurs de V(λ) utiles sont toujours données dans l’énoncé.
const DOM = 'Grandeurs photométriques';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const PHM_ANA = [
  { id: 'phm-ana-meme', schema: { type: 'phmMur', type2: 'deux' }, domaine: DOM, titre: 'Deux lampes de couleurs différentes, même puissance',
    enonce: 'Une lampe bleue (450 nm) et une lampe verte (555 nm) envoient chacune un flux énergétique de 1 W sur deux surfaces identiques, à la même distance. On observe le mur de jour.', q: 'Que dire des éclairements des deux surfaces : lequel est le plus grand ?', options: [
      F('ils sont égaux, aussi bien énergétiques que lumineux, puisque les puissances sont égales', 'Erreur : oublier que l’œil n’a pas la même sensibilité à toutes les couleurs. Quelle grandeur en tient compte, l’énergétique ou la lumineuse ?'),
      F('l’éclairement lumineux est le même, mais l’éclairement énergétique est plus grand pour le vert', 'Erreur : inverser les deux grandeurs. Lequel dépend de la sensibilité de l’œil, et lequel seulement du flux et de la surface ?'),
      V('même éclairement énergétique ; éclairement lumineux plus grand pour le vert, car V est plus grande', 'Eén = frac(φén|S) est le même. Elum = Eén × K × V(λ) est plus grand pour le vert, car V(555 nm) est très supérieure à V(450 nm).'),
      F('l’éclairement lumineux est plus grand pour le bleu, car l’énergie d’un photon bleu est plus grande que celle d’un photon vert', 'Erreur : confondre énergie d’un photon et sensibilité de l’œil. Le flux lumineux dépend de V(λ), pas de l’énergie des photons.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à flux énergétique égal, le flux lumineux dépend de V(λ), plus grande à 555 nm qu’à 450 nm', 'φlum = φén × K × V(λ) : la sensibilité de l’œil est maximale vers 555 nm de jour.'),
      F('une lampe verte est toujours plus puissante qu’une lampe bleue, quel que soit son type', 'Erreur : ici, les deux flux énergétiques sont égaux (1 W).'),
      F('l’œil mesure directement la puissance reçue, quelle que soit la couleur de la lumière', 'Erreur : l’œil n’est pas un wattmètre ; sa sensibilité varie avec la longueur d’onde.'),
    ] } },
  { id: 'phm-ana-surface', schema: { type: 'phmMur', type2: 'surfaces' }, domaine: DOM, titre: 'Un même faisceau sur une surface deux fois plus grande',
    enonce: 'Un faisceau de lumière monochromatique verte éclaire d’abord une surface S, puis une surface 2S, perpendiculaire au faisceau. Rien d’autre ne change.', q: 'Que deviennent les flux et les éclairements reçus ?', options: [
      F('les flux sont divisés par 2 et les éclairements sont divisés par 4', 'Erreur : croire que le flux reçu diminue quand la surface augmente. Le faisceau, lui, n’a pas changé.'),
      F('les flux sont multipliés par 2 et les éclairements ne changent pas, puisque le faisceau est le même', 'Erreur : croire que le flux reçu suit la surface. D’où vient le flux ?'),
      F('les flux ne changent pas et les éclairements non plus', 'Erreur : oublier que l’éclairement est un flux rapporté à la surface.'),
      V('flux inchangés ; éclairements divisés par 2, car la surface double', 'Les flux φén et φlum sont ceux du faisceau. Eén = frac(φén|S) et Elum = frac(φlum|S) sont divisés par 2 quand S double.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le même flux est réparti sur une surface deux fois plus grande, donc moins éclairée', 'Éclairement = frac(flux|surface) : la même lumière est étalée.'),
      F('une surface plus grande reçoit plus de lumière en tout, donc l’éclairement augmente', 'Erreur : ici, tout le faisceau arrivait déjà sur la petite surface ; agrandir la surface n’ajoute pas de lumière.'),
      F('l’éclairement est proportionnel à la surface éclairée, donc il double dans ce cas', 'Erreur : l’éclairement est inversement proportionnel à la surface, à flux donné.'),
    ] } },
  { id: 'phm-ana-nuit', schema: { type: 'phmMur', type2: 'deux' }, domaine: DOM, titre: 'Deux lampes la nuit',
    enonce: 'La nuit, dans une pièce très peu éclairée, on passe d’une lampe rouge (650 nm) à une lampe verte (510 nm), de même puissance, sur la même surface. L’œil utilise alors les bâtonnets, dont la sensibilité est maximale vers 507 nm.', q: 'Comment change la luminosité perçue de la surface ?', options: [
      F('elle diminue : le rouge est la couleur la plus visible de jour comme de nuit', 'Erreur : croire que la sensibilité de l’œil est la même de jour et de nuit. Vers quelle longueur d’onde les bâtonnets sont-ils les plus sensibles ?'),
      F('elle ne change pas, puisque les puissances sont égales', 'Erreur : confondre puissance reçue et luminosité perçue. L’œil ne pèse pas toutes les couleurs pareil.'),
      V('elle augmente : la lampe verte est proche du maximum des bâtonnets', 'V′(λ) est bien plus grande à 510 nm qu’à 650 nm.'),
      F('on ne la voit plus : les bâtonnets ne voient pas la lumière des lampes', 'Erreur : les bâtonnets sont bien les cellules de la vision de nuit, mais ils ne distinguent pas les couleurs.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la sensibilité des bâtonnets est maximale vers 507 nm, bien plus faible à 650 nm', 'À 510 nm, V′ vaut environ 0,5 ; à 650 nm, elle est de l’ordre de 10⁻² : à puissance égale, la lampe verte paraît bien plus lumineuse.'),
      F('le rouge est une couleur chaude, donc elle paraît plus intense, même à faible éclairement', 'Erreur : une couleur « chaude » est une impression culturelle, sans lien avec la sensibilité de l’œil.'),
      F('à puissance égale, toutes les couleurs paraissent également lumineuses à l’œil', 'Erreur : la sensibilité de l’œil dépend de la longueur d’onde.'),
    ] } },
];

export const PHM_VAL = [
  P({ id: 'phm-val-ir', schema: { type: 'phmMur', type2: 'une' }, domaine: DOM, niveau: 2, titre: 'Flux lumineux d’une lampe infrarouge', plausible: false,
    enonce: 'Un élève doit donner le flux lumineux d’une lampe qui émet uniquement à 900 nm (infrarouge) avec un flux énergétique de 10 W. Il écrit : « φlum = φén × K = 10 × 683 = 6 830 lm ».',
    reperes: [['Domaine visible', '0,4 µm à 0,8 µm'], ['Lampe à incandescence de 60 W', '≈ 700 lm']],
    estimation: { q: 'Quel flux lumineux attend-on d’une lampe qui n’émet que dans l’infrarouge ?', aide: 'Que perçoit l’œil à 900 nm ?', conclusion: 'Le résultat annoncé (6 830 lm) est très supérieur à l’ordre de grandeur attendu (un flux nul ou presque) : il n’est pas plausible.', options: [
      V('un flux lumineux nul ou négligeable, malgré les 10 W émis', 'L’œil ne perçoit pas l’infrarouge : la lampe chauffe mais n’éclaire pas.'),
      F('de l’ordre de 10 lm, comme si 1 W valait 1 lm', 'Le watt et le lumen ne sont pas équivalents : le passage de l’un à l’autre dépend de la longueur d’onde.'),
      F('de l’ordre de 7 000 lm, comme pour une lumière verte de 10 W', 'Ce flux serait celui d’une lumière verte : l’efficacité lumineuse dépend de la couleur.'),
    ] },
    ver: 'À 900 nm, l’efficacité lumineuse relative V(λ) est nulle : φlum = φén × K × V(λ) = 0 lm. L’œil ne perçoit pas l’infrarouge, le flux lumineux est nul.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû prendre K = 1 700 lm/W', 'K = 1 700 lm/W vaut pour la vision de nuit ; et surtout, V(λ) est nulle à 900 nm quelle que soit la valeur de K.'),
      F('il a oublié de diviser par la surface éclairée', 'On cherche un flux, pas un éclairement : la surface n’intervient pas.'),
      V('il a oublié V(λ), nul dans l’infrarouge', 'φlum = φén × K × V(λ), avec V(900 nm) = 0 : le flux lumineux est nul.'),
    ] }),
  P({ id: 'phm-val-lux', schema: { type: 'phmMur', type2: 'une' }, domaine: DOM, niveau: 2, titre: 'Éclairement lumineux d’une paroi', plausible: true,
    enonce: 'Une lampe envoie un flux lumineux de 300 lm sur une paroi de 0,50 m², perpendiculaire au faisceau. Un élève calcule : « Elum = frac(φlum|S) = frac(300|0,50) = 600 lux ».',
    reperes: [['Bureau bien éclairé', '≈ 500 lux'], ['Pièce d’habitation le soir', '≈ 100 lux'], ['Plein soleil', '≈ 100 000 lux']],
    estimation: { q: 'Quel ordre de grandeur d’éclairement attend-on pour ce flux sur cette paroi ?', aide: 'Répartissez 300 lm sur une surface d’environ un demi-mètre carré.', conclusion: 'Le résultat annoncé (600 lux) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      V('quelques centaines de lux', '300 lm sur un demi-mètre carré : environ 600 lux, comme un bureau bien éclairé.'),
      F('de l’ordre de 1 lux', 'Ce serait un flux presque nul : ici, 300 lm sont concentrés sur une petite paroi.'),
      F('plusieurs dizaines de milliers de lux', 'Ce serait un éclairement de plein soleil : une lampe de 300 lm n’en donne pas autant.'),
    ] },
    ver: 'L’éclairement est le flux divisé par la surface : Elum = frac(300 lm|0,50 m²) = 600 lux, valeur qui correspond à un bureau bien éclairé.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : Elum = frac(φlum|S) = 600 lux, valeur raisonnable pour une paroi', 'L’éclairement est le flux rapporté à la surface ; 600 lux, c’est un bureau bien éclairé.'),
      F('trop grand : il faut multiplier par S, ce qui donne 150 lux pour cette paroi', 'Erreur : multiplier par S au lieu de diviser.'),
      F('trop petit : il faut aussi multiplier par K = 683 lm/W pour la lumière verte du faisceau', 'Erreur : le flux est déjà lumineux (en lm) ; K sert à passer des watts aux lumens.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
const VALS = [[450, 0.038], [500, 0.32], [520, 0.71], [580, 0.87], [600, 0.63], [650, 0.11]];
export const PHM_SAPP = [
  {
    id: 'phm-sapp-flux', masquees: [0, 1], schema: () => ({ type: 'phmMur', type2: 'une' }), domaine: DOM, titre: 'Flux lumineux et éclairement d’une lampe monochromatique', noms: ['Flux lumineux d’une lampe', 'Éclairement lumineux d’une surface'],
    gen: () => { const [lam, v] = tire(VALS); return { lam, v, phi: tire([0.5, 1, 2, 3, 5]), S: tire([0.2, 0.5, 0.8, 1.5]), d: tire([1, 2, 3]) }; },
    build: epure((p, q) => {
      const tokens = {
        phi: tok(`${nf(p.phi, 1)} W`, 'Flux énergétique de la lampe', p.phi, 'W'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lampe', p.lam, 'nm'), v: tok(`${nf(p.v, p.v < 0.1 ? 3 : 2)}`, 'Efficacité lumineuse relative à cette longueur d’onde', p.v, ''),
        S: tok(`${nf(p.S, 2)} m²`, 'Surface éclairée', p.S, 'm²'), d: tok(`${p.d} m`, 'Distance entre la lampe et la surface', p.d, 'm'),
      };
      const K = 'K = 683 lm/W (vision de jour)';
      return q === 0
        ? { tokens, derivees: ['φlum = φén × K × V(λ)'], texte: ['Une lampe monochromatique de longueur d’onde ', T('lam'), ' envoie un flux énergétique ', T('phi'), ' sur une surface de ', T('S'), ', placée à ', T('d'), '. À cette longueur d’onde, l’efficacité lumineuse relative de l’œil est V(λ) = ', T('v'), `. ${K}. Quel est le flux lumineux de la lampe ?`], utiles: ['phi', 'v'],
          raisons: { lam: 'La longueur d’onde a déjà servi à lire V(λ), qui est donnée : elle ne sert plus au calcul.', S: 'La surface sert à calculer un éclairement, pas un flux.', d: 'La distance n’intervient pas dans le flux de la lampe.' }, cherche: { bonne: 'Le flux lumineux de la lampe', faux: ['L’éclairement lumineux de la surface', 'L’éclairement énergétique de la surface', 'Le flux énergétique de la lampe'] }, manque: null, solution: { txt: 'φén × K × V(λ)', val: p.phi * 683 * p.v, u: 'lm' } }
        : { tokens, derivees: ['φlum = φén × K × V(λ)', 'Elum = frac(φlum|S)'], texte: ['Une lampe monochromatique de longueur d’onde ', T('lam'), ' envoie un flux énergétique ', T('phi'), ' sur une surface de ', T('S'), ', placée à ', T('d'), '. À cette longueur d’onde, V(λ) = ', T('v'), `. ${K}. On suppose que toute la lumière arrive sur la surface. Quel est l’éclairement lumineux de la surface ?`], utiles: ['phi', 'v', 'S'],
          raisons: { lam: 'La longueur d’onde a déjà servi à lire V(λ), qui est donnée : elle ne sert plus au calcul.', d: 'La distance n’intervient pas ici : on suppose que toute la lumière atteint la surface.' }, cherche: { bonne: 'L’éclairement lumineux de la surface', faux: ['Le flux lumineux de la lampe', 'L’éclairement énergétique de la surface', 'Le flux énergétique de la lampe'] }, manque: null, solution: { txt: 'frac(φén × K × V(λ)|S)', val: p.phi * 683 * p.v / p.S, u: 'lux' } };
    }),
  },
  {
    id: 'phm-sapp-energetique', masquees: [0, 1], schema: () => ({ type: 'phmMur', type2: 'surfaces' }), domaine: DOM, titre: 'Éclairement énergétique et puissance nécessaire', noms: ['Éclairement énergétique d’une surface', 'Flux énergétique nécessaire'],
    gen: () => { const [lam, v] = tire(VALS); return { lam, v, phi: tire([1, 2, 4, 6]), S: tire([0.25, 0.5, 2]), E: tire([100, 200, 400, 800]), t: tire([2, 5, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        phi: tok(`${nf(p.phi, 1)} W`, 'Flux énergétique du faisceau', p.phi, 'W'), S: tok(`${nf(p.S, 2)} m²`, 'Surface éclairée', p.S, 'm²'),
        lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lampe', p.lam, 'nm'), v: tok(`${nf(p.v, p.v < 0.1 ? 3 : 2)}`, 'Efficacité lumineuse relative à cette longueur d’onde', p.v, ''),
        E: tok(`${p.E} lux`, 'Éclairement lumineux souhaité', p.E, 'lux'), t: tok(`${p.t} h`, 'Durée d’éclairage', p.t, 'h'),
      };
      return q === 0
        ? { tokens, derivees: ['Eén = frac(φén|S)'], texte: ['Un faisceau monochromatique de longueur d’onde ', T('lam'), ' apporte un flux énergétique ', T('phi'), ' sur une surface de ', T('S'), ', perpendiculaire au faisceau, pendant ', T('t'), '. À cette longueur d’onde, V(λ) = ', T('v'), '. Quel est l’éclairement énergétique de la surface ?'], utiles: ['phi', 'S'],
          raisons: { lam: 'La longueur d’onde n’intervient pas dans un éclairement énergétique, qui ne tient pas compte de l’œil.', v: 'L’efficacité lumineuse relative concerne l’œil : elle n’intervient pas dans une grandeur énergétique.', t: 'La durée n’intervient pas : un éclairement est une puissance par unité de surface.' }, cherche: { bonne: 'L’éclairement énergétique de la surface', faux: ['L’éclairement lumineux de la surface', 'Le flux lumineux du faisceau', 'L’énergie reçue pendant la durée d’éclairage'] }, manque: null, solution: { txt: 'frac(φén|S)', val: p.phi / p.S, u: 'W/m²' } }
        : { tokens, derivees: ['φlum = Elum × S', 'φén = frac(φlum|K × V(λ))'], texte: ['On veut éclairer une surface de ', T('S'), ' avec un éclairement lumineux de ', T('E'), ', avec une lampe monochromatique de longueur d’onde ', T('lam'), ' (V(λ) = ', T('v'), '). K = 683 lm/W (vision de jour). On allume la lampe pendant ', T('t'), '. Quel flux énergétique la lampe doit-elle envoyer sur la surface ?'], utiles: ['S', 'E', 'v'],
          raisons: { lam: 'La longueur d’onde a déjà servi à lire V(λ), qui est donnée : elle ne sert plus au calcul.', t: 'La durée n’intervient pas : on demande une puissance, pas une énergie.' }, cherche: { bonne: 'Le flux énergétique de la lampe', faux: ['Le flux lumineux de la lampe', 'L’éclairement énergétique de la surface', 'L’énergie consommée pendant la durée d’éclairage'] }, manque: null, solution: { txt: 'frac(Elum × S|K × V(λ))', val: p.E * p.S / (683 * p.v), u: 'W' } };
    }),
  },
];
