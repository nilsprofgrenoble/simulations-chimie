// Exercices ANA, VAL et S'APP de la simulation 341 « Miroirs plan et sphérique concave : images, foyer et construction » (terminale STL, SPCL, Ondes, séquence 15). Préfixe : mir-.
// Capacités visées (jamais affichées) : construire l’image d’un objet par un miroir plan ; champ de vision d’un miroir plan ; définir le foyer d’un miroir concave (f′ = R/2) ; image d’un objet à l’infini ; caractériser l’image (réelle ou virtuelle, droite ou renversée).
import * as M from './mirModele.js';
const DOM = 'Miroirs plan et sphérique concave';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const MIR_ANA = [
  { id: 'mir-ana-plan', schema: { type: 'mirSchema', type2: 'plan' }, domaine: DOM, titre: 'Où se forme l’image dans un miroir plan ?',
    enonce: 'Un objet lumineux est placé devant un miroir plan. Un observateur regarde dans le miroir.', q: 'Où se forme l’image de l’objet, et de quelle nature est-elle ?', options: [
      F('derrière le miroir, plus loin que l’objet, et elle est réelle', 'L’image est à la même distance du miroir que l’objet, et elle n’est pas réelle : on ne peut pas la recueillir sur un écran.'),
      V('derrière le miroir, à même distance, virtuelle', 'L’image est le symétrique de l’objet par rapport au plan du miroir : elle est virtuelle.'),
      F('sur la surface du miroir, et elle est réelle', 'L’image n’est pas sur la surface du miroir : elle est symétrique de l’objet, donc derrière le miroir.'),
      F('devant le miroir, du côté de l’objet, et elle est réelle', 'Les rayons réfléchis divergent : l’image se trouve derrière le miroir, là où se coupent leurs prolongements.'),
    ] },
  { id: 'mir-ana-nature', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, titre: 'Une image droite et agrandie',
    enonce: 'On se regarde dans un miroir et on voit son visage droit et agrandi.', q: 'De quel miroir s’agit-il, et où se trouve le visage ?', options: [
      F('un miroir plan, à n’importe quelle distance', 'Un miroir plan donne une image de même taille que l’objet, quelle que soit la distance.'),
      F('un miroir concave, au-delà de son centre C', 'Au-delà de C, l’image est réelle, renversée et réduite : on ne verrait pas son visage droit.'),
      V('un miroir concave, entre F et S', 'Pour un objet entre F et S, l’image est virtuelle, droite et agrandie.'),
      F('un miroir concave, exactement en son foyer', 'Pour un objet en F, l’image est à l’infini : on ne verrait rien de net.'),
    ] },
  { id: 'mir-ana-foyer', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, titre: 'Rayon parallèle à l’axe',
    enonce: 'Un rayon lumineux parallèle à l’axe optique arrive sur un miroir sphérique concave de sommet S, de foyer F et de centre C.', q: 'Par où passe le rayon réfléchi ?', options: [
      V('par le foyer F', 'Un faisceau parallèle à l’axe converge au foyer F, milieu de CS : le rayon réfléchi passe par F.'),
      F('par le centre C', 'Seul un rayon passant par C revient sur lui-même. Un rayon parallèle à l’axe est réfléchi vers le foyer.'),
      F('par le sommet S, puis il repart en sens inverse', 'Seul un rayon qui arrive en S est réfléchi symétriquement par rapport à l’axe ; un rayon parallèle passe par F.'),
      F('il reste parallèle à l’axe, mais dans l’autre sens', 'Seul un rayon passant par F est réfléchi parallèlement à l’axe ; un rayon parallèle converge en F.'),
    ] },
  { id: 'mir-ana-infini', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, titre: 'Objet placé au foyer',
    enonce: 'Un petit objet est placé exactement au foyer F d’un miroir sphérique concave.', q: 'Que peut-on dire de l’image ?', options: [
      F('elle est réelle et se forme au centre C', 'Pour un objet en C, l’image se forme en C ; pour un objet en F, les rayons réfléchis sont parallèles.'),
      F('elle est virtuelle, située derrière le miroir, et agrandie', 'Cela se produit pour un objet entre F et S ; en F, les rayons réfléchis ne se coupent pas.'),
      F('elle est réelle, renversée et réduite', 'Cela se produit pour un objet au-delà de C ; en F, le faisceau réfléchi est parallèle.'),
      V('elle est à l’infini, rayons réfléchis parallèles', 'Un rayon issu de F est réfléchi parallèlement à l’axe : l’image se forme à l’infini.'),
    ] },
];

export const MIR_VAL = [
  P({ id: 'mir-val-focale', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, niveau: 2, titre: 'Une distance focale égale au double du rayon', plausible: false,
    enonce: 'Pour un miroir sphérique concave de rayon de courbure R = 50 cm, un élève annonce une distance focale f′ = 100 cm « car le foyer est le double du rayon ».',
    reperes: [['Rayon de courbure', 'R = 50 cm'], ['Relation de l’élève', 'f′ = 2 R'], ['Résultat annoncé', 'f′ = 100 cm']],
    ver: 'Le foyer est au milieu du segment CS : f′ = CS / 2 = R / 2 = 25 cm. L’élève a doublé au lieu de diviser par deux.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a multiplié R par 2 au lieu de le diviser par 2', 'f′ = R / 2 : le foyer F est au milieu du segment CS.'),
      F('il a oublié que le foyer d’un miroir est au sommet S', 'Le foyer n’est pas au sommet : il est au milieu de CS.'),
      F('il aurait dû utiliser le diamètre du miroir', 'Le diamètre d’ouverture n’intervient pas dans la distance focale : c’est le rayon de courbure qui compte.'),
    ] }),
  P({ id: 'mir-val-image', schema: { type: 'mirSchema', type2: 'concave' }, domaine: DOM, niveau: 2, titre: 'Recueillir une image sur un écran', plausible: false,
    enonce: 'Un miroir sphérique concave a pour distance focale f′ = 25 cm. On place un objet lumineux à 15 cm du miroir et on affirme qu’on peut en recueillir l’image nette sur un écran placé devant le miroir.',
    reperes: [['Distance focale', 'f′ = 25 cm'], ['Distance objet – miroir', '15 cm'], ['Affirmation', 'image recueillie sur un écran']],
    ver: 'L’objet est entre le foyer F (à 25 cm) et le sommet S : l’image est virtuelle, droite et agrandie, donc impossible à recueillir sur un écran.',
    q2: 'Pourquoi cette affirmation est-elle fausse ?',
    options: [
      F('un miroir concave ne donne jamais d’image réelle', 'Si, un miroir concave donne une image réelle quand l’objet est au-delà du foyer.'),
      V('l’objet est plus près que le foyer', 'Pour une distance objet inférieure à f′, l’image est virtuelle : elle se forme derrière le miroir.'),
      F('15 cm est inférieur au rayon de courbure du miroir', 'La comparaison utile est avec le foyer (25 cm), non avec le rayon de courbure.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const MIR_SAPP = [
  {
    id: 'mir-sapp-focale', schema: () => ({ type: 'mirSchema', type2: 'concave' }), domaine: DOM, titre: 'Distance focale et image d’une étoile', noms: ['Distance focale du miroir', 'Distance de l’image à un objet à l’infini'],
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
    id: 'mir-sapp-champ', schema: () => ({ type: 'mirSchema', type2: 'champ' }), domaine: DOM, titre: 'Miroir plan : image de l’œil et champ de vision', noms: ['Distance entre l’œil et son image', 'Largeur de mur visible'],
    gen: () => { const w = tire([24, 36, 48, 60]), d = tire([40, 50, 60, 80]), e = tire([250, 300, 350]), h = tire([160, 170, 180]); return { w, d, e, h, dd: 2 * d, L: w * (e + d) / d }; },
    build: epure((p, q) => {
      const tokens = {
        w: tok(`${p.w} cm`, 'Largeur du miroir', p.w, 'cm'), d: tok(`${p.d} cm`, 'Distance de l’œil au miroir', p.d, 'cm'),
        e: tok(`${p.e} cm`, 'Distance du mur opposé au miroir', p.e, 'cm'), h: tok(`${p.h} cm`, 'Taille de l’observateur', p.h, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['EE′ = 2 d'], texte: ['Un observateur de ', T('h'), ' se tient à ', T('d'), ' d’un miroir plan de ', T('w'), ' de large. Quelle est la distance entre son œil et l’image de son œil ?'], utiles: ['d'],
          raisons: { w: 'La largeur du miroir ne change pas la distance entre l’œil et son image.', h: 'La taille de l’observateur n’intervient pas : on compare seulement les positions de l’œil et de son image.' }, cherche: { bonne: 'La distance entre l’œil et son image dans le miroir', faux: ['La largeur de mur visible', 'La distance entre l’œil et le mur', 'La taille de l’image'] }, manque: null, solution: { txt: '2 d', val: p.dd, u: 'cm' } }
        : { tokens, derivees: ['L = frac(w (e + d)|d)'], texte: ['Un observateur de ', T('h'), ' se tient à ', T('d'), ' d’un miroir plan de ', T('w'), ' de large. Derrière lui, un mur est à ', T('e'), ' du miroir. Quelle largeur de ce mur voit-il dans le miroir ?'], utiles: ['w', 'd', 'e'],
          raisons: { h: 'La taille de l’observateur n’intervient pas dans la largeur du champ de vision.' }, cherche: { bonne: 'La largeur de mur visible dans le miroir', faux: ['La distance entre l’œil et son image', 'La largeur minimale du miroir', 'La distance entre le mur et son image'] }, manque: null, solution: { txt: 'frac(w (e + d)|d)', val: p.L, u: 'cm' } };
    }),
  },
];
