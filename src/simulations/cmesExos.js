// Exercices ANA, VAL et S'APP de la simulation 456 « Chaîne de mesure au laboratoire » (BTS Métiers de la chimie, Analyse, « Mesures et fiabilité »).
// Préfixe : cmes-. Pas de REA (règle de Nils du 18 déc. : peu de calculs ou très simples).
// Capacités visées (référentiel BTS MC, « Comment choisir et mettre en œuvre une chaîne de mesure ? », texte exact) :
//   [ENT]  « Déterminer la grandeur d’entrée d’une chaîne de mesure. »
//   [DOC]  « À partir d’une documentation, choisir une chaîne de mesure adaptée au cahier des charges. »
//   [ADA]  « Adapter les conditions de l’expérience à une chaîne de mesure fournie. »
//   [VAL]  « Valider à l’aide des résultats expérimentaux le choix de la chaîne de mesure et des conditions de l’expérience. »
//   [DEF]  « Détecter une éventuelle défaillance d’une chaîne de mesure. »
//   [CAPT] « Identifier le capteur ou le détecteur sur une chaîne de mesure numérique. »
//   [ETAL] « Étalonner une chaîne de mesure à partir d’une procédure donnée. »
// Situations FICTIVES ; pente théorique d’une électrode de verre à 25 °C (59,16 mV) réelle ; critères des procédures fictifs, d’ordres de grandeur usuels.
import { presenter } from './presenter.js';

const DOM = 'Choisir et mettre en œuvre une chaîne de mesure';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const CMES_ANA = [
  // [ENT] conductimètre.
  { id: 'cmes-ana-entree', domaine: DOM, titre: 'La grandeur d’entrée d’un conductimètre',
    ...presenter({ contexte: 'Un conductimètre comporte une cellule à deux plaques de platine plongée dans la solution, un conditionneur qui applique une tension alternative et mesure le courant, un CAN, un microcontrôleur et un écran. Une sonde de température sert à la compensation.' }),
    q: 'Quelle est la grandeur d’entrée de cette chaîne de mesure ?', options: [
      F('La tension alternative appliquée aux plaques', 'Elle est imposée par l’appareil, ce n’est pas ce qu’on cherche à connaître.'),
      F('La température de la solution', 'C’est une grandeur d’influence, mesurée à part pour la compensation.'),
      V('La conductivité de la solution', 'C’est la grandeur que la chaîne doit mesurer.'),
      F('Le courant qui traverse la cellule', 'C’est un signal intermédiaire, lié à la conductivité.'),
    ],
    justification: { q: 'Quel élément est le capteur de cette chaîne ?', options: [
      F('Le microcontrôleur, qui calcule le résultat', 'Il traite le signal, il ne capte pas la grandeur.'),
      V('La cellule à deux plaques', 'C’est le premier élément, en contact avec la solution.'),
      F('L’écran, qui affiche la valeur', 'C’est le dernier élément de la chaîne.'),
    ] } },

  // [CAPT] CLHP.
  { id: 'cmes-ana-detecteur', domaine: DOM, titre: 'Le détecteur d’une chaîne de CLHP',
    ...presenter({ contexte: 'Une chaîne de CLHP comprend : une pompe, un injecteur, une colonne, une cellule traversée par l’éluant et éclairée en UV, suivie d’une photodiode, puis un amplificateur, un CAN et un ordinateur qui trace le chromatogramme.' }),
    q: 'Quel élément joue le rôle de détecteur ?', options: [
      F('La colonne, qui sépare les espèces', 'Elle sépare, elle ne convertit rien en signal électrique.'),
      F('La pompe, qui fait circuler l’éluant', 'Elle assure le débit.'),
      F('L’ordinateur, qui trace le chromatogramme', 'Il traite et affiche le signal.'),
      V('La cellule UV et sa photodiode', 'Elles convertissent l’absorbance de ce qui sort de la colonne en signal électrique.'),
    ],
    justification: { q: 'Que reçoit ce détecteur ?', options: [
      V('La lumière UV transmise par l’éluant', 'Une espèce qui absorbe diminue cette lumière : un pic apparaît.'),
      F('La pression imposée par la pompe', 'Elle est mesurée par un autre capteur.'),
      F('Le volume injecté par la boucle', 'Il est fixé par la boucle d’injection.'),
    ] } },

  // [ADA] électrode lente pendant un titrage.
  { id: 'cmes-ana-titrage-lent', domaine: DOM, titre: 'Un titrage avec une électrode lente',
    ...presenter({ contexte: 'Un titrage pH-métrique est suivi avec une électrode dont l’affichage met environ 40 s à se stabiliser. L’opérateur verse 0,2 mL toutes les 10 s autour de l’équivalence et note le pH aussitôt.' }),
    q: 'Que prévoit-on pour la courbe obtenue ?', options: [
      V('Le pH noté est en retard : le saut paraît décalé et moins net', 'Chaque lecture est faite avant que l’électrode ait suivi le changement.'),
      F('La courbe est juste : une électrode lente est simplement plus précise', 'Lenteur et précision sont sans rapport.'),
      F('Le saut est plus grand que la réalité', 'Une électrode lente amortit les variations, elle ne les amplifie pas.'),
      F('Le volume équivalent est forcément plus petit', 'Le retard décale plutôt le saut vers les volumes plus grands.'),
    ],
    justification: { q: 'Comment adapter les conditions de l’expérience ?', options: [
      V('Attendre un affichage stable à chaque ajout', 'On adapte le rythme des ajouts au temps de réponse de l’électrode.'),
      F('Verser plus vite pour finir avant toute dérive', 'Le retard serait encore plus grand.'),
      F('Afficher plus de décimales sur l’écran', 'La résolution ne change pas le temps de réponse.'),
    ] } },

  // [ADA] absorbance hors domaine.
  { id: 'cmes-ana-etendue', domaine: DOM, titre: 'Une absorbance de 2,8',
    ...presenter({ contexte: 'La notice d’un spectrophotomètre indique : absorbance mesurable de 0 à 3 ; domaine conseillé pour un dosage : 0,1 à 1,5. Une solution colorée donne A = 2,8 ; la gamme d’étalonnage va de 0,1 à 1,2.' }),
    q: 'Que faire ?', options: [
      F('Garder 2,8 : la valeur est dans l’étendue de mesure', 'Elle est hors de la gamme d’étalonnage et du domaine conseillé.'),
      V('Diluer pour revenir dans la gamme', 'On adapte l’échantillon à la chaîne de mesure.'),
      F('Prolonger la droite d’étalonnage jusqu’à 2,8', 'Extrapoler hors de la gamme n’est pas validé.'),
      F('Changer de longueur d’onde pour un maximum d’absorption', 'L’absorbance serait encore plus grande.'),
    ],
    justification: { q: 'Pourquoi éviter une absorbance aussi grande ?', options: [
      V('Trop peu de lumière atteint le détecteur', 'Pour A = 2,8, moins de 0,2 % de la lumière passe.'),
      F('L’appareil risquerait alors de chauffer', 'Sans rapport.'),
      F('La loi de Beer-Lambert interdit A supérieur à 1', 'C’est le domaine de validité pratique qui est en cause, pas une interdiction.'),
    ] } },

  // [DEF] conductimètre à zéro.
  { id: 'cmes-ana-panne', domaine: DOM, titre: 'Un conductimètre qui affiche zéro',
    ...presenter({ contexte: 'Un conductimètre affiche 0,0 µS/cm dans une eau de mer, puis toujours 0,0 µS/cm dans une solution étalon à 1 413 µS/cm.' }),
    q: 'Que soupçonner en premier ?', options: [
      F('L’eau de mer est en réalité de l’eau pure', 'L’étalon donne aussi 0 : le problème vient de la chaîne.'),
      F('L’étalon est trop vieux', 'L’eau de mer aussi donne 0.'),
      V('Cellule débranchée ou non immergée', 'Aucun courant ne passe : vérifier câble, connecteur, niveau.'),
      F('La température de la pièce est trop basse', 'Elle ne réduit pas la conductivité à zéro.'),
    ],
    justification: { q: 'Pourquoi la solution étalon aide-t-elle au diagnostic ?', options: [
      V('Sa valeur est connue : c’est une référence', 'Si la chaîne ne la retrouve pas, c’est la chaîne qui est en cause.'),
      F('Elle nettoie la cellule de conductimétrie', 'Ce n’est pas son rôle.'),
      F('Elle étalonne aussi la sonde de température', 'Sans rapport.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const CMES_VAL = [
  P({ id: 'cmes-val-glace-ok', domaine: DOM, niveau: 1, titre: 'Une sonde à 0,1 °C dans la glace fondante', plausible: true,
    ...presenter({ contexte: 'Une sonde Pt100 (notice : exactitude ±' + NB + '0,3' + NB + '°C, immersion minimale 60' + NB + 'mm) est enfoncée de 80' + NB + 'mm dans de la glace fondante et lue après stabilisation : 0,1' + NB + '°C.', suite: 'Le technicien conclut : « la sonde est validée pour suivre le bain à ±' + NB + '0,5' + NB + '°C ».' }),
    reperes: [['référence', '0 °C'], ['lecture', '0,1 °C'], ['exactitude', '±0,3 °C']],
    estimation: { q: 'L’écart à la référence vaut…', aide: '0,1 − 0', conclusion: 'L’écart (0,1 °C) est inférieur à l’exactitude annoncée : la conclusion est plausible.', options: [
      V('0,1 °C, moins que l’exactitude', 'Compatible avec la notice.'),
      F('0,4 °C, plus que l’exactitude', 'Non : 0,1 − 0 = 0,1.'),
      F('impossible à dire sans dix mesures', 'Une lecture stable suffit pour ce contrôle.'),
    ] },
    ver: 'Plausible : la sonde, bien immergée et lue stable, est compatible avec sa notice et le cahier des charges.',
    q2: 'Quelles conditions rendent ce contrôle valable ?',
    options: [
      V('Immersion suffisante et lecture après stabilisation', 'Ce sont les conditions de la notice.'),
      F('Une glace très froide, à −18 °C', 'La glace fondante est à 0 °C ; une glace à −18 °C ne serait plus la référence.'),
      F('Une lecture immédiate, avant que la sonde ne se réchauffe', 'Il faut au contraire attendre la stabilité.'),
    ] }),

  P({ id: 'cmes-val-pente', domaine: DOM, niveau: 1, titre: 'Une pente de 88 % acceptée ?', plausible: false,
    ...presenter({ contexte: 'Procédure du laboratoire : accepter l’étalonnage du pH-mètre si la pente est entre 95' + NB + '% et 102' + NB + '% et le décalage entre −20 et +20' + NB + 'mV. Après étalonnage, l’appareil affiche : pente 88' + NB + '%, décalage +12' + NB + 'mV.', suite: 'Un élève accepte l’étalonnage : « le pH-mètre affiche bien un pH ».' }),
    reperes: [['pente', '88 %'], ['critère', '95 à 102 %']],
    estimation: { q: '88 % est…', aide: 'Comparez à l’intervalle de la procédure.', conclusion: 'La pente est hors de l’intervalle : l’étalonnage doit être refusé.', options: [
      V('en dessous de 95 %', 'Hors critère.'),
      F('entre 95 et 102 %', 'Non.'),
      F('au-dessus de 102 %', 'Non.'),
    ] },
    ver: 'Pas plausible : l’étalonnage doit être refusé (pente trop faible), même si l’appareil affiche un pH.',
    q2: 'Que faire ?',
    options: [
      V('Nettoyer l’électrode, puis réétalonner', 'Une pente faible signale souvent une électrode encrassée ou vieillie.'),
      F('Garder l’étalonnage et corriger les pH à la main', 'On ne corrige pas une chaîne hors critères.'),
      F('Recommencer avec les mêmes tampons, sans rien changer', 'Le défaut viendrait encore de l’électrode.'),
    ] }),

  P({ id: 'cmes-val-ctn', domaine: DOM, niveau: 2, titre: 'Un bain d’huile à 100 °C ?', plausible: false,
    ...presenter({ contexte: 'On plonge une thermistance CTN (notice : étendue 0 à 100' + NB + '°C) dans un bain d’huile chauffé à 150' + NB + '°C. L’affichage monte, indique 99,9' + NB + '°C, puis « OL ».', suite: 'Un élève note dans son compte rendu : « température du bain : 100' + NB + '°C ».' }),
    reperes: [['étendue de la CTN', '0 à 100 °C'], ['affichage final', '« OL »']],
    estimation: { q: 'Que signifie « OL » ?', aide: 'Comparez avec l’étendue de la notice.', conclusion: 'La grandeur dépasse l’étendue de mesure : on sait seulement que le bain est au-dessus de 100 °C.', options: [
      V('Valeur hors de l’étendue', 'Dépassement de l’étendue de mesure (« overload »).'),
      F('La sonde mesure exactement 100 °C', 'Non : elle sature.'),
      F('Le câble de la sonde est coupé', 'L’affichage est monté normalement avant de saturer.'),
    ] },
    ver: 'Pas plausible : la CTN ne peut pas mesurer 150 °C ; on ne connaît pas la température du bain.',
    q2: 'Quel choix aurait été adapté ?',
    options: [
      V('Une Pt100 ou un thermocouple', 'Leur étendue dépasse 150 °C : on choisit d’après la documentation.'),
      F('La même CTN, en attendant bien plus longtemps', 'L’étendue ne dépend pas de l’attente.'),
      F('La même CTN, mais moins immergée', 'Elle mesurerait faux, sans plus.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const virg = v => String(v).replace('.', ',').replace('-', '−');

export const CMES_SAPP = [
  {
    id: 'cmes-sapp-donnees', domaine: DOM, titre: 'Étalonner un pH-mètre : choisir les données utiles', noms: ['Pente de l’électrode', 'Contrôle avec un troisième tampon'],
    gen: () => ({ e7: tire([-8, -5, 3, 6]), s: tire([56.8, 57.4, 58.1]), T: tire([22, 25]), V: tire([30, 50]), lot: tire(['L2207', 'K1845']), lu: tire([9.97, 10.03, 9.98]), tol: tire([0.05, 0.1]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const e4 = Math.round(p.e7 + p.s * 2.99);
        const tokens = {
          e7: tok(`${virg(p.e7)} mV`, 'Potentiel dans le tampon 7,00', p.e7, 'mV'), e4: tok(`${e4} mV`, 'Potentiel dans le tampon 4,01', e4, 'mV'),
          p7: tok('7,00', 'pH du premier tampon', 7, ''), p4: tok('4,01', 'pH du second tampon', 4.01, ''),
          T: tok(`${p.T} °C`, 'Température des tampons', p.T, '°C'), V: tok(`${p.V} mL`, 'Volume de tampon dans le bécher', p.V, 'mL'), lot: tok(p.lot, 'Numéro de lot du tampon', 0, ''),
        };
        const texte = ['On étalonne un pH-mètre à ', T('T'), ' avec ', T('V'), ' de chaque tampon (lot ', T('lot'), '). Dans le tampon de pH ', T('p7'), ', l’électrode donne ', T('e7'), ' ; dans le tampon de pH ', T('p4'), ', elle donne ', T('e4'), '. Quelle est la pente de l’électrode ?'];
        return { tokens, derivees: [], texte, utiles: ['e7', 'e4', 'p7', 'p4'],
          raisons: { V: 'Le volume de tampon ne change pas le potentiel de l’électrode.', lot: 'Le numéro de lot sert à la traçabilité (compte rendu), pas au calcul.', T: 'La température doit être notée (la pente théorique en dépend), mais n’entre pas dans le calcul de la pente mesurée.' },
          cherche: { bonne: 'La pente s de l’électrode (mV par unité de pH)', faux: ['Le pH de l’échantillon', 'La température des tampons', 'Le volume de tampon'] }, manque: null,
          solution: { txt: 's = frac(E₄ − E₇|7,00 − 4,01)', val: (e4 - p.e7) / 2.99, u: 'mV' } };
      }
      const tokens = {
        lu: tok(virg(p.lu.toFixed(2)), 'pH affiché dans le tampon de contrôle', p.lu, ''), pt: tok('10,01', 'pH du tampon de contrôle', 10.01, ''),
        tol: tok(`±${virg(p.tol.toFixed(2))}`, 'Écart toléré par la procédure', p.tol, ''), T: tok(`${p.T} °C`, 'Température du tampon', p.T, '°C'),
        V: tok(`${p.V} mL`, 'Volume de tampon', p.V, 'mL'), e7: tok(`${virg(p.e7)} mV`, 'Décalage trouvé à l’étalonnage', p.e7, 'mV'),
      };
      const texte = ['Après un étalonnage accepté (décalage ', T('e7'), '), on contrôle le pH-mètre avec ', T('V'), ' de tampon de pH ', T('pt'), ' à ', T('T'), '. L’appareil affiche ', T('lu'), '. La procédure tolère un écart de ', T('tol'), '. La chaîne est-elle validée ?'];
      return { tokens, derivees: [], texte, utiles: ['lu', 'pt', 'tol'],
        raisons: { V: 'Le volume de tampon n’intervient pas.', T: 'La température doit être notée (les tampons sont donnés à 25 °C), mais n’entre pas dans la comparaison.', e7: 'Le décalage a déjà servi à l’étalonnage ; le contrôle porte sur le pH affiché.' },
        cherche: { bonne: 'L’écart entre le pH affiché et celui du tampon, comparé à la tolérance', faux: ['La pente de l’électrode', 'La température du tampon', 'Le pH de l’échantillon'] }, manque: null,
        solution: { txt: 'écart = |pH affiché − pH du tampon|', val: Math.abs(p.lu - 10.01), u: '' } };
    }),
  },
];
