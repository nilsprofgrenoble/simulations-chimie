// Exercices ANA, VAL et S'APP de la simulation 449 « Résistance mécanique : courbe de traction, module élastique et dureté » (BTS Métiers de la chimie, Formulation).
// Préfixe : rmat-. Le REA est la famille « rmat-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Résistance mécanique : Comment améliorer la résistance mécanique d’un matériau ? », texte exact) :
//   [COU] « Exploiter une courbe de traction : domaine élastique, domaine plastique, point de rupture, striction. »
//   [PRO] « Établir un lien entre les grandeurs lues sur la courbe de traction et les propriétés mécaniques d’un matériau : souplesse, ductilité, résistance. »
//   [DUR] « Mettre en œuvre une méthode de mesure de la dureté. »
//   [TG]  « Établir un lien entre les propriétés mécaniques d’un matériau et sa température de transition vitreuse. »
//   notions « Déformation des matériaux : traction, cisaillement, torsion, pliage » ; « Essais de traction ; module élastique, loi de Hooke » ; « Dureté d’un matériau ; échelles de dureté ».
// Situations FICTIVES ; valeurs : ordres de grandeur usuels arrondis (modules, résistances, Tg, duretés Shore indicatives).
import { presenter } from './presenter.js';

const DOM = 'Résistance mécanique : traction, dureté, transition vitreuse';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const RMAT_ANA = [
  // notion « Déformation des matériaux : traction, cisaillement, torsion, pliage ».
  { id: 'rmat-ana-deformation', domaine: DOM, titre: 'Quelle déformation pour une étagère ?',
    ...presenter({ contexte: 'Une étagère en panneau de particules repose sur deux tasseaux, à ses deux extrémités. On pose une pile de livres en son milieu : elle se courbe légèrement.' }),
    q: 'Quelle déformation subit l’étagère ?', options: [
      F('La traction', 'En traction, on étire le matériau dans une seule direction, sans le courber.'),
      F('La torsion', 'Il faudrait tordre l’étagère autour de son axe long.'),
      V('Le pliage', 'C’est une flexion : une charge au milieu d’une planche posée à ses deux bouts la fait fléchir.'),
      F('Le cisaillement', 'Il faudrait faire glisser deux faces parallèles l’une sur l’autre.'),
    ],
    justification: { q: 'Quelle face de l’étagère est étirée ?', options: [
      F('Le dessus', 'Le dessus est comprimé.'),
      V('Le dessous', 'En flexion, la face du dessous s’allonge, celle du dessus se raccourcit.'),
      F('Aucune, tout est comprimé', 'Une flexion étire une face et comprime l’autre.'),
    ] } },

  // [PRO] souplesse, résistance, ductilité.
  { id: 'rmat-ana-choix', domaine: DOM, titre: 'Choisir le plastique d’une charnière',
    ...presenter({ contexte: 'Une boîte doit avoir une charnière « film » : une fine bande de plastique qu’on plie des milliers de fois sans la casser. Deux plastiques sont possibles :', liste: [['plastique X', 'E ≈ 3 GPa, σm ≈ 45 MPa, εR ≈ 2 %'], ['plastique Y', 'E ≈ 1,5 GPa, σm ≈ 33 MPa, εR ≈ 300 %']] }),
    q: 'Lequel choisir ?', options: [
      F('X, car sa résistance à la traction est la plus élevée', 'X casse dès 2 % d’allongement : il est fragile.'),
      V('Y, car il est bien plus ductile', 'Avec εR ≈ 300 %, il se déforme beaucoup sans rompre.'),
      F('X, car il est plus rigide', 'Une charnière doit au contraire être souple.'),
      F('Les deux conviennent, seule E compte', 'La ductilité compte ici avant tout.'),
    ],
    justification: { q: 'Quelle grandeur lit-on pour la ductilité ?', options: [
      F('Le module d’élasticité E, pente du début', 'E mesure la rigidité.'),
      F('La résistance à la traction σm, le maximum', 'σm mesure la résistance.'),
      V('L’allongement à la rupture εR', 'Il dit jusqu’où le matériau se déforme sans casser.'),
    ] } },

  // [TG] plastifiant, Tg et souplesse.
  { id: 'rmat-ana-plastifiant', domaine: DOM, titre: 'Rendre un film plus souple',
    ...presenter({ contexte: 'Un film de polymère est trop raide et cassant à 20 °C. Sa température de transition vitreuse Tg est d’environ 45 °C. On envisage d’ajouter un plastifiant.' }),
    q: 'Quel effet attendre du plastifiant ?', options: [
      F('Il élève Tg : le film devient encore plus rigide et cassant', 'Un plastifiant fait l’inverse.'),
      F('Il ne change pas Tg, seulement la couleur', 'Le plastifiant agit sur la mobilité des chaînes, donc sur Tg.'),
      F('Il réticule le film et le durcit', 'C’est le rôle d’un durcisseur, pas d’un plastifiant.'),
      V('Il abaisse Tg : à 20 °C le film devient souple', 'Si Tg passe sous 20 °C, le film devient caoutchoutique à l’usage.'),
    ],
    justification: { q: 'Comment le module E évolue-t-il quand on passe de l’état vitreux à l’état caoutchoutique ?', options: [
      V('Il chute fortement', 'De l’ordre du GPa à quelques MPa.'),
      F('Il augmente fortement', 'C’est l’inverse.'),
      F('Il ne change presque pas', 'Le changement est de plusieurs ordres de grandeur.'),
    ] } },

  // [TG] peinture de façade (ductilité et Tg basse).
  { id: 'rmat-ana-facade', domaine: DOM, titre: 'Une peinture de façade qui fissure',
    ...presenter({ contexte: 'Une peinture de façade a un liant de Tg ≈ 35 °C. Un hiver froid, elle se fissure en suivant les petites fissures du mur : le film n’a pas pu s’étirer.' }),
    q: 'Quelle modification de formule proposer ?', options: [
      V('Un liant de Tg plus basse, sous les températures d’hiver', 'Le film reste caoutchoutique et ductile même par temps froid.'),
      F('Un liant de Tg plus élevée, pour un film plus dur', 'Le film serait encore plus vitreux et cassant.'),
      F('Plus de charges dures pour le rigidifier', 'Un film plus rigide suit encore moins les fissures.'),
      F('Une couche deux fois plus épaisse du même liant, pour mieux couvrir', 'Le liant reste vitreux en hiver : le film reste cassant.'),
    ],
    justification: { q: 'Quel risque présente un liant de Tg très basse ?', options: [
      F('Il devient cassant dès les chaleurs d’été', 'Au contraire, il est encore plus mou.'),
      V('Le film peut être collant et s’encrasser', 'Un film trop mou retient les poussières ; on compense par des charges ou des nanocharges.'),
      F('Il ne sèche plus jamais complètement', 'Le séchage n’est pas lié à Tg ainsi.'),
    ] } },

  // [DUR] choix de l’échelle Shore.
  { id: 'rmat-ana-shore', domaine: DOM, titre: 'Contrôler la dureté de deux pièces',
    ...presenter({ contexte: 'Au laboratoire, on doit contrôler la dureté de deux pièces : une semelle de chaussure en caoutchouc souple et un capot en ABS rigide. On dispose d’un duromètre Shore A (pointe tronquée) et d’un Shore D (pointe fine). Une lecture n’est fiable qu’entre 20 et 90.' }),
    q: 'Quel duromètre utiliser pour chaque pièce ?', options: [
      F('Shore D pour la semelle, Shore A pour le capot', 'C’est l’inverse : la Shore D est faite pour les matériaux rigides.'),
      F('Shore A pour les deux pièces', 'Sur l’ABS, la Shore A dépasserait 90 : lecture non fiable.'),
      V('Shore A pour la semelle, Shore D pour le capot', 'Shore A : matériaux souples ; Shore D : rigides.'),
      F('Shore D pour les deux pièces', 'Sur le caoutchouc souple, la Shore D descendrait sous 20.'),
    ],
    justification: { q: 'Que signifie une lecture de 100 ?', options: [
      F('La pointe s’est enfoncée de 2,5 mm', 'C’est la lecture 0.'),
      V('La pointe ne s’est pas enfoncée', 'Matériau trop dur pour cette échelle.'),
      F('Le matériau est très souple', 'C’est l’inverse.'),
    ] } },

  // [DUR] échelles de rayure : charges dures dans un vernis.
  { id: 'rmat-ana-charges', domaine: DOM, titre: 'Un vernis plus résistant à la rayure',
    ...presenter({ contexte: 'Un vernis pour parquet se raye trop vite. Charges minérales disponibles, avec leur dureté sur l’échelle de Mohs (1 = talc, 10 = diamant) : talc (1), carbonate de calcium (3), silice (7).' }),
    q: 'Quelle charge ajouter, en fine dispersion, pour améliorer la résistance à la rayure ?', options: [
      F('Le talc', 'C’est le minéral le plus tendre de l’échelle.'),
      F('Le carbonate de calcium', 'Il est rayé par de nombreuses poussières.'),
      F('N’importe laquelle : toutes durcissent le film', 'La dureté de la charge fait la différence.'),
      V('La silice', 'De dureté Mohs 7, elle résiste aux grains qui rayent le film.'),
    ],
    justification: { q: 'Comment se lit l’échelle de Mohs ?', options: [
      V('Un minéral raye ceux qui sont plus bas', 'C’est une échelle de rayure, de 1 à 10.'),
      F('Elle mesure l’enfoncement d’une pointe', 'C’est le principe du duromètre Shore.'),
      F('Elle donne le module en GPa', 'Elle classe sans mesurer une grandeur physique.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const RMAT_VAL = [
  // [COU] module calculé avec ε en %.
  P({ id: 'rmat-val-module', domaine: DOM, niveau: 2, titre: 'Un PVC rigide de module 30 MPa ?', plausible: false,
    ...presenter({ contexte: 'Essai de traction sur un PVC rigide : dans le domaine élastique, σ = 30 MPa pour ε = 1,0 %.', suite: 'Un élève écrit : « E = frac(30|1,0) = 30 MPa. »' }),
    reperes: [['σ', '30 MPa'], ['ε', '1,0 %']],
    estimation: { q: 'Sans unité, une déformation de 1,0 % vaut…', aide: '1 % = 1 centième.', conclusion: 'ε = 0,010 : E = frac(30|0,010) = 3 000 MPa, soit 3 GPa ; l’élève a gardé ε en %.', options: [
      V('0,01', '1 centième.'),
      F('0,10', 'C’est 10 %.'),
      F('1,00', 'C’est la valeur en %, pas sans unité.'),
    ] },
    ver: 'Avec ε = 0,010, E = 3 000 MPa = 3 GPa, la valeur attendue pour un plastique rigide : 30 MPa serait le module d’un caoutchouc.',
    q2: 'Quelle est l’erreur ?',
    options: [
      F('Il fallait multiplier σ par ε', 'E = σ divisé par ε.'),
      V('ε a été gardé en %', 'Il faut ε sans unité : 0,010.'),
      F('Il fallait des GPa pour σ', 'σ en MPa donne E en MPa.'),
    ] }),

  // [COU] résistance = maximum, pas contrainte à la rupture.
  P({ id: 'rmat-val-sigmam', domaine: DOM, niveau: 1, titre: 'Résistance à la traction : 40 MPa ?', plausible: false,
    ...presenter({ contexte: 'Sur une courbe de traction, la contrainte monte jusqu’à 52 MPa vers ε = 4 %, puis descend pendant la striction ; l’éprouvette rompt à 40 MPa, vers ε = 40 %.', suite: 'Un technicien note : « résistance à la traction : 40 MPa ».' }),
    reperes: [['maximum', '52 MPa'], ['à la rupture', '40 MPa']],
    estimation: { q: 'La résistance à la traction σm correspond…', aide: 'Elle mesure la contrainte que le matériau peut supporter.', conclusion: 'σm = 52 MPa, le maximum ; 40 MPa est la contrainte au moment de la rupture, après la striction.', options: [
      F('à la contrainte au moment de la rupture', 'Cette contrainte a baissé pendant la striction.'),
      V('au maximum de la courbe', 'σm est la contrainte maximale.'),
      F('à la fin de la droite élastique', 'C’est la limite d’élasticité σE.'),
    ] },
    ver: 'La résistance à la traction est le maximum, 52 MPa ; la valeur notée est la contrainte à la rupture.',
    q2: 'Pourquoi la contrainte baisse-t-elle avant la rupture ?',
    options: [
      V('La striction réduit la section', 'La force diminue ; σ est calculée avec S₀.'),
      F('Le matériau redevient élastique', 'Il est dans le domaine plastique.'),
      F('L’éprouvette refroidit', 'Sans rapport.'),
    ] }),

  // [DUR] lecture hors domaine.
  P({ id: 'rmat-val-shore', domaine: DOM, niveau: 1, titre: 'Un PVC rigide à 98 Shore A ?', plausible: false,
    ...presenter({ contexte: 'Une lecture au duromètre n’est fiable qu’entre 20 et 90. On mesure la dureté d’une plaque de PVC rigide.', suite: 'Le rapport indique : « dureté : 98 Shore A ; conforme ».' }),
    reperes: [['lecture', '98 Shore A'], ['zone fiable', '20 à 90']],
    estimation: { q: 'Une lecture de 98 Shore A veut dire que…', aide: '100 : la pointe ne s’enfonce pas.', conclusion: 'La pointe ne s’enfonce presque pas : le PVC rigide est trop dur pour la Shore A, la mesure doit être refaite en Shore D (environ 80 Shore D).', options: [
      V('la pointe s’enfonce à peine', 'Trop dur pour cette échelle.'),
      F('la pointe s’enfonce de 2,5 mm', 'Ce serait une lecture de 0.'),
      F('le PVC est très souple', 'C’est l’inverse.'),
    ] },
    ver: 'La lecture dépasse 90 : elle n’est pas exploitable en Shore A. On mesure en Shore D.',
    q2: 'Que faire ?',
    options: [
      F('Appuyer plus fort', 'L’appui doit rester le même pour toutes les mesures.'),
      F('Garder la valeur, elle est précise', 'Hors de 20 à 90, la lecture n’est pas fiable.'),
      V('Refaire la mesure en Shore D', 'L’échelle des matériaux rigides.'),
    ] }),

  // [TG] élastomère au froid.
  P({ id: 'rmat-val-tg', domaine: DOM, niveau: 1, titre: 'Un joint souple à −20 °C ?', plausible: true,
    ...presenter({ contexte: 'Un joint de porte est en caoutchouc vulcanisé de Tg ≈ −60 °C.', suite: 'Le fabricant annonce : « le joint reste souple jusqu’à −20 °C ».' }),
    reperes: [['Tg', '−60 °C'], ['température d’usage', '−20 °C']],
    estimation: { q: 'À −20 °C, le caoutchouc est…', aide: 'Comparez −20 °C et Tg.', conclusion: '−20 °C est 40 °C au-dessus de Tg : le caoutchouc reste caoutchoutique, donc souple.', options: [
      V('au-dessus de Tg', 'État caoutchoutique.'),
      F('en dessous de Tg', '−20 °C est plus chaud que −60 °C.'),
      F('exactement à Tg', '40 °C d’écart.'),
    ] },
    ver: 'L’annonce est plausible : le joint reste au-dessus de sa Tg.',
    q2: 'En dessous de quelle température environ le joint deviendrait-il rigide ?',
    options: [
      F('vers 0 °C', 'C’est encore bien au-dessus de Tg.'),
      V('vers −60 °C', 'Près de Tg, le module augmente fortement.'),
      F('vers 20 °C', 'Il est souple à 20 °C.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const RMAT_SAPP = [
  {
    id: 'rmat-sapp-donnees', domaine: DOM, titre: 'Essai de traction : choisir les données utiles', noms: ['Contrainte maximale', 'Module d’élasticité'],
    gen: () => ({ Fm: tire([1680, 2080, 1800]), a: tire([10, 12]), b: tire([4, 3]), L: tire([50, 80]), v: tire([5, 50]), T: tire([20, 23]), m: tire([3, 4]), F: tire([600, 900, 1200]), dL: tire([0.25, 0.40, 0.50]), FR: tire([1300, 1500]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          Fm: tok(`${p.Fm} N`, 'Force maximale enregistrée', p.Fm, 'N'), FR: tok(`${p.FR} N`, 'Force au moment de la rupture', p.FR, 'N'),
          a: tok(`${p.a} mm`, 'Largeur de la partie utile', p.a, 'mm'), b: tok(`${p.b} mm`, 'Épaisseur de la partie utile', p.b, 'mm'),
          v: tok(`${p.v} mm/min`, 'Vitesse de la traverse', p.v, 'mm/min'), m: tok(`${p.m} g`, 'Masse de l’éprouvette', p.m, 'g'),
        };
        const texte = ['Une éprouvette de ', T('m'), ', de section ', T('a'), ' × ', T('b'), ', est étirée à ', T('v'), '. La force passe par un maximum de ', T('Fm'), ', puis l’éprouvette casse sous ', T('FR'), '. Quelle est la résistance à la traction du matériau ?'];
        return { tokens, derivees: ['section initiale S₀ = a × b'], texte, utiles: ['Fm', 'a', 'b'],
          raisons: { FR: 'La force à la rupture, après la striction, est plus faible que le maximum : la résistance se calcule avec la force maximale.', v: 'La vitesse d’essai doit être notée pour comparer, mais n’entre pas dans le calcul.', m: 'La masse de l’éprouvette n’intervient pas.' },
          cherche: { bonne: 'La résistance à la traction σm (MPa)', faux: ['La force à la rupture', 'L’allongement à la rupture', 'Le module d’élasticité'] }, manque: null,
          solution: { txt: 'σm = frac(F_max|S₀)', val: p.Fm / (p.a * p.b), u: 'MPa' } };
      }
      const tokens = {
        F: tok(`${p.F} N`, 'Force dans le domaine élastique', p.F, 'N'), dL: tok(`${String(p.dL).replace('.', ',')} mm`, 'Allongement sous cette force', p.dL, 'mm'),
        L: tok(`${p.L} mm`, 'Longueur utile initiale', p.L, 'mm'), a: tok(`${p.a} mm`, 'Largeur', p.a, 'mm'), b: tok(`${p.b} mm`, 'Épaisseur', p.b, 'mm'),
        T: tok(`${p.T} °C`, 'Température de l’essai', p.T, '°C'), v: tok(`${p.v} mm/min`, 'Vitesse de la traverse', p.v, 'mm/min'),
      };
      const texte = ['Essai à ', T('T'), ' et ', T('v'), ' sur une éprouvette de longueur utile ', T('L'), ' et de section ', T('a'), ' × ', T('b'), '. Dans le domaine élastique, sous ', T('F'), ', elle s’allonge de ', T('dL'), '. Quel est son module d’élasticité ?'];
      return { tokens, derivees: ['S₀ = a × b ; ε = ΔL divisé par L₀'], texte, utiles: ['F', 'dL', 'L', 'a', 'b'],
        raisons: { T: 'La température doit être notée (le module en dépend, surtout près de Tg), mais n’entre pas dans le calcul.', v: 'La vitesse d’essai doit être notée pour comparer, mais n’entre pas dans le calcul.' },
        cherche: { bonne: 'Le module d’élasticité E (MPa ou GPa)', faux: ['La résistance à la traction', 'La limite d’élasticité', 'La force maximale'] }, manque: null,
        solution: { txt: 'E = frac(F × L₀|S₀ × ΔL)', val: p.F * p.L / (p.a * p.b * p.dL), u: 'MPa' } };
    }),
  },
];
