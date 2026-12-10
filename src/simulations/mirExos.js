// Exercices ANA, VAL et S'APP de la simulation 341 « Miroirs plan et sphérique concave : images, foyer et construction » (terminale STL, SPCL, Ondes, séquence 15). Préfixe : mir-.
// Capacités visées (jamais affichées) : construire l’image d’un objet par un miroir plan ; champ de vision d’un miroir plan ; définir le foyer d’un miroir concave (f′ = R/2) ; image d’un objet à l’infini ; caractériser l’image (réelle ou virtuelle, droite ou renversée).
import * as M from './mirModele.js';
const DOM = 'Miroirs plan et sphérique concave';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const MIR_ANA = [
  { id: 'mir-ana-plan', schema: { type: 'mirSchema', type2: 'plan' }, domaine: DOM, titre: 'S’éloigner d’un miroir plan',
    enonce: 'Un observateur est debout à 1,0 m d’un miroir plan et regarde son image. Il s’éloigne de 1,0 m : il est maintenant à 2,0 m du miroir.', q: 'Comment la distance entre lui et son image a-t-elle évolué ?', options: [
      F('elle est restée la même, car l’image reste collée au miroir', 'L’image n’est pas sur la surface du miroir : elle est symétrique de l’observateur, derrière le miroir.'),
      F('elle a augmenté de 1,0 m seulement', 'L’image recule aussi de 1,0 m derrière le miroir : les deux déplacements s’ajoutent.'),
      V('elle a doublé : de 2,0 m à 4,0 m', 'L’image est à la même distance derrière le miroir que l’observateur devant : la distance observateur-image vaut deux fois la distance au miroir.'),
      F('elle a diminué, car l’image se rapproche de l’observateur', 'L’image s’éloigne du miroir quand l’observateur s’en éloigne : elle ne se rapproche pas de lui.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’image est le symétrique de l’observateur par rapport au plan du miroir', 'Distance image-miroir = distance observateur-miroir : 2 × 1,0 m puis 2 × 2,0 m.'),
      F('l’image se forme sur le miroir lui-même, là où les rayons se réfléchissent', 'Les rayons se réfléchissent sur le miroir, mais l’image se forme là où se coupent leurs prolongements, derrière lui.'),
      F('la distance à l’image ne dépend que de la taille du miroir utilisé', 'Pour un miroir plan, l’image est toujours symétrique de l’objet : la taille du miroir n’intervient pas.'),
    ] } },
  { id: 'mir-ana-infini', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, titre: 'Approcher un objet du foyer',
    enonce: 'Un petit objet lumineux est placé loin devant un miroir sphérique concave, bien au-delà de son centre C : son image réelle se forme entre F et C. On rapproche peu à peu l’objet du miroir jusqu’à le placer exactement en F.', q: 'Que devient l’image au cours de ce déplacement ?', options: [
      F('elle se rapproche du miroir et finit au sommet S', 'Quand l’objet se rapproche de F, l’image s’éloigne du miroir au lieu de s’en rapprocher.'),
      V('elle s’éloigne jusqu’à l’infini', 'Un objet en F envoie des rayons réfléchis parallèles : l’image se forme à l’infini.'),
      F('elle reste au foyer, car le foyer est fixe', 'Le foyer est fixe, mais seule l’image d’un objet à l’infini s’y forme : l’image bouge avec l’objet.'),
      F('elle devient virtuelle dès que l’objet passe au-delà de C', 'L’image reste réelle tant que l’objet est plus loin que F ; elle devient virtuelle seulement entre F et S.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('plus l’objet est près du miroir, plus l’image est près du miroir, et elle reste toujours réelle', 'Pour un miroir concave, l’image d’un objet qui approche de F s’éloigne du miroir.'),
      V('d’un point en F, les rayons repartent parallèlement à l’axe : ils ne se coupent plus qu’à l’infini', 'Les rayons réfléchis ne se rejoignent pas : l’image est rejetée à l’infini.'),
      F('l’image est toujours au foyer, quelle que soit la position de l’objet devant le miroir concave', 'L’image est au foyer seulement pour un objet à l’infini.'),
    ] } },
];

export const MIR_VAL = [
  P({ id: 'mir-val-focale', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, niveau: 2, titre: 'Distance focale et rayon de courbure', plausible: true,
    enonce: 'Un miroir sphérique concave a un rayon de courbure R = 50 cm. Un élève annonce une distance focale f′ = 25 cm.',
    reperes: [['Centre C du miroir', 'centre de la sphère dont le miroir est une portion'], ['Sommet S', 'milieu du miroir, sur l’axe']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour la distance focale ?', aide: 'Placez C, S et le foyer F sur l’axe : où se trouve F par rapport à C et à S ?', conclusion: 'Le foyer est entre C et S, au milieu : f′ est de l’ordre de 25 cm. La valeur annoncée est plausible.', options: [
      F('de l’ordre de 100 cm, plus grande que R', 'Le foyer est plus près du miroir que le centre de courbure : f′ est plus petite que R.'),
      F('de l’ordre de 50 cm, égale à R', 'Le centre de courbure C est à R du sommet ; le foyer F est à mi-chemin entre S et C.'),
      V('de l’ordre de 25 cm, plus petite que R', 'Le foyer est à mi-chemin entre le sommet et le centre de courbure.'),
    ] },
    ver: 'Le foyer est au milieu du segment CS : f′ = frac(CS|2) = frac(R|2) = 25 cm.',
    q2: 'Pourquoi cette valeur est-elle cohérente ?',
    options: [
      F('le foyer est au centre de courbure C, donc f′ = R, comme pour un point objet en C', 'Le foyer n’est pas en C : C est l’image d’un objet placé en C, pas d’un objet à l’infini.'),
      V('le foyer est au milieu de CS : f′ = frac(R|2)', 'Un faisceau parallèle à l’axe converge au milieu du rayon de courbure.'),
      F('le foyer est au sommet S du miroir', 'Au sommet, l’image d’un objet à l’infini ne se forme pas : elle est au milieu de CS.'),
    ] }),
  P({ id: 'mir-val-image', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, niveau: 2, titre: 'Recueillir une image sur un écran', plausible: false,
    enonce: 'Un miroir sphérique concave a pour distance focale f′ = 25 cm. On place un objet lumineux à 15 cm du miroir et on affirme qu’on peut en recueillir l’image nette sur un écran placé devant le miroir.',
    reperes: [['Miroir de salle de bain grossissant', 'on s’y voit droit et agrandi, à quelques centimètres'], ['Cuillère (côté creux), tenue loin de l’œil', 'on s’y voit renversé']],
    estimation: { q: 'L’objet est plus près du miroir que le foyer. Que prévoit-on pour l’image ?', aide: 'Comparez la distance de l’objet (15 cm) à la distance focale (25 cm) : de quel côté du foyer est-il ? Pensez aux repères.', conclusion: 'Objet entre le foyer et le sommet : l’image est virtuelle, derrière le miroir. Impossible de la recueillir sur un écran.', options: [
      F('une image réelle, devant le miroir, renversée', 'Cela se produit pour un objet au-delà du foyer.'),
      F('une image à l’infini', 'Cela se produit pour un objet exactement au foyer.'),
      V('une image virtuelle, derrière le miroir', 'Pour un objet entre F et S, les rayons réfléchis divergent : l’image est virtuelle, droite et agrandie.'),
    ] },
    ver: 'L’objet est entre le foyer F (à 25 cm) et le sommet S : l’image est virtuelle, droite et agrandie, donc impossible à recueillir sur un écran.',
    q2: 'Quelle erreur contient cette affirmation ?',
    options: [
      F('un miroir concave ne donne jamais d’image réelle', 'Si, un miroir concave donne une image réelle quand l’objet est au-delà du foyer.'),
      F('15 cm est inférieur au rayon de courbure du miroir', 'La comparaison utile est avec le foyer (25 cm), non avec le rayon de courbure.'),
      V('l’objet est plus près que le foyer', 'Pour une distance objet inférieure à f′, l’image est virtuelle : elle se forme derrière le miroir.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const MIR_SAPP = [
  {
    id: 'mir-sapp-focale', masquees: [0, 1], schema: () => ({ type: 'mirSchema', type2: 'concave' }), domaine: DOM, titre: 'Distance focale et image d’une étoile', noms: ['Distance focale du miroir', 'Distance de l’image à un objet à l’infini'],
    gen: () => { const R = tire([24, 32, 36, 44, 48, 56, 64]), D = tire([8, 10, 12, 15]), p = tire([90, 120, 150]); return { R, D, p, f: R / 2 }; },
    build: epure((p, q) => {
      const tokens = {
        R: tok(`${p.R} cm`, 'Rayon de courbure du miroir', p.R, 'cm'), D: tok(`${p.D} cm`, 'Diamètre du miroir', p.D, 'cm'), p: tok(`${p.p} cm`, 'Distance entre la lampe et le miroir', p.p, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['f′ = frac(R|2)'], texte: ['Un miroir sphérique concave de ', T('R'), ' de rayon de courbure et de ', T('D'), ' de diamètre est utilisé pour concentrer la lumière d’une lampe placée à ', T('p'), '. Quelle est sa distance focale ?'], utiles: ['R'],
          raisons: { D: 'Le diamètre ne fixe pas la distance focale : seul le rayon de courbure compte.', p: 'La position de la lampe ne change pas la distance focale du miroir.' }, cherche: { bonne: 'La distance focale du miroir', faux: ['Le diamètre du miroir', 'La distance de la lampe au foyer', 'Le grandissement de l’image'] }, manque: null, solution: { txt: 'frac(R|2)', val: p.f, u: 'cm' } }
        : { tokens, derivees: ['SA′ = f′ = frac(R|2)'], texte: ['Un miroir sphérique concave de ', T('R'), ' de rayon de courbure et de ', T('D'), ' de diamètre est pointé vers une étoile. Une lampe de poche est à ', T('p'), ' du miroir. À quelle distance du miroir se forme l’image de l’étoile ?'], utiles: ['R'],
          raisons: { D: 'Le diamètre n’intervient pas dans la position de l’image d’un objet à l’infini.', p: 'La lampe n’est pas l’objet observé : on cherche l’image de l’étoile, à l’infini.' }, cherche: { bonne: 'La distance entre le miroir et l’image de l’étoile', faux: ['Le rayon de courbure du miroir', 'La distance entre la lampe et son image', 'Le diamètre de l’image'] }, manque: null, solution: { txt: 'frac(R|2)', val: p.f, u: 'cm' } };
    }),
  },
  {
    id: 'mir-sapp-champ', masquees: [0, 1], schema: () => ({ type: 'mirSchema', type2: 'champ' }), domaine: DOM, titre: 'Miroir plan : image de l’œil et champ de vision', noms: ['Distance entre l’œil et son image', 'Largeur de mur visible'],
    gen: () => { const w = tire([24, 36, 48, 60]), d = tire([40, 50, 60, 80]), e = tire([250, 300, 350]), h = tire([160, 170, 180]); return { w, d, e, h, H: tire([80, 100, 120]), dd: 2 * d, L: w * (e + d) / d }; },
    build: epure((p, q) => {
      const tokens = {
        w: tok(`${p.w} cm`, 'Largeur du miroir', p.w, 'cm'), d: tok(`${p.d} cm`, 'Distance de l’œil au miroir', p.d, 'cm'),
        e: tok(`${p.e} cm`, 'Distance du mur opposé au miroir', p.e, 'cm'), h: tok(`${p.h} cm`, 'Taille de l’observateur', p.h, 'cm'),
        H: tok(`${p.H} cm`, 'Hauteur du miroir', p.H, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['EE′ = 2 d'], texte: ['Un observateur de ', T('h'), ' se tient à ', T('d'), ' d’un miroir plan de ', T('w'), ' de large. Quelle est la distance entre son œil et l’image de son œil ?'], utiles: ['d'],
          raisons: { w: 'La largeur du miroir ne change pas la distance entre l’œil et son image.', h: 'La taille de l’observateur n’intervient pas : on compare seulement les positions de l’œil et de son image.' }, cherche: { bonne: 'La distance entre l’œil et son image dans le miroir', faux: ['La largeur de mur visible', 'La distance entre l’œil et le mur', 'La taille de l’image'] }, manque: null, solution: { txt: '2 d', val: p.dd, u: 'cm' } }
        : { tokens, derivees: ['L = frac(w (e + d)|d)'], texte: ['Un observateur de ', T('h'), ' se tient à ', T('d'), ' d’un miroir plan de ', T('w'), ' de large et de ', T('H'), ' de haut. Derrière lui, un mur est à ', T('e'), ' du miroir. Quelle largeur de ce mur voit-il dans le miroir ?'], utiles: ['w', 'd', 'e'],
          raisons: { h: 'La taille de l’observateur n’intervient pas dans la largeur du champ de vision.', H: 'La hauteur du miroir ne change pas la largeur du mur visible.' }, cherche: { bonne: 'La largeur de mur visible dans le miroir', faux: ['La distance entre l’œil et son image', 'La largeur minimale du miroir', 'La distance entre le mur et son image'] }, manque: null, solution: { txt: 'frac(w (e + d)|d)', val: p.L, u: 'cm' } };
    }),
  },
];
