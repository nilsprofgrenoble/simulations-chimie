// Exercices ANA, VAL et S'APP de la simulation 430 « Carte de contrôle : suivre un appareil avec un matériau de référence » (BTS Métiers de la chimie,
// Mesures et fiabilité). Préfixe : cct-. Le REA est la famille « cct-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, S5 « Comment garantir un processus d'analyse ? », texte exact) :
//   [MR]    « Utiliser un matériau de référence (interne ou certifié) et prendre en compte ses caractéristiques métrologiques pour réaliser un contrôle
//            ou pour qualifier un appareillage. »
//   [CARTE] « Utiliser une carte de contrôle pour réaliser le suivi périodique d'un appareillage ou d'une méthode d'analyse. »
//   [NC]    « Identifier les non-conformités lors du contrôle et procéder aux corrections nécessaires. »
// Les chiffres sont écrits dans les énoncés (jamais tirés du modèle caché de la simulation). Règles de décision rappelées dans chaque énoncé qui s'en sert.
import { presenter } from './presenter.js';

const DOM = 'Carte de contrôle et matériau de référence';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const REGLES = 'Règles du laboratoire : R1 un point hors des limites d’action ; R2 deux points sur trois consécutifs entre limite de surveillance et limite d’action, du même côté ; R3 sept points de suite du même côté de la ligne centrale ; R4 sept points de suite qui montent ou qui descendent.';
const CTX = (m, s, u = 'mg/L') => `Un laboratoire contrôle chaque soir son spectrophotomètre avec un matériau de référence interne (MR). La période préparatoire a donné m = ${m}${NB}${u} et s = ${s}${NB}${u} ; les limites de surveillance sont à m ± 2 s et les limites d’action à m ± 3 s.`;
const carte = (v, m, s, titre) => ({ type: 'carteCtrl', v, m, s, titre });

// ───────────────────────────── ANA : prévoir puis justifier ─────────────────────────────
export const CCT_ANA = [
  // [CARTE] Erreur visée : « un point hors surveillance impose une correction ».
  { id: 'cct-ana-point-surv', domaine: DOM, titre: 'Un seul point en zone de surveillance',
    ...presenter({ contexte: `${CTX('25,0', '0,40')} Les 11 premiers jours sont au plus à 1,5 s de m ; le jour 12, le MR donne 26,0${NB}mg/L. ${REGLES}`, schema: carte([25.2, 24.7, 25.4, 24.9, 25.2, 24.5, 25.1, 24.8, 25.4, 25.0, 25.2, 26.0], 25, 0.4, 'Douze jours de MR') }),
    q: 'Le jour 12, le technicien doit…', options: [
      F('arrêter les analyses et réétalonner l’appareil', 'Aucune règle n’est remplie : un seul point en zone de surveillance n’impose pas de correction.'),
      V('noter ce point et poursuivre en surveillant le lendemain', 'Le point est un avertissement : si le suivant est aussi en zone de surveillance du même côté, la règle R2 sera remplie.'),
      F('retirer ce point de la carte, car il est trop éloigné', 'On ne retire jamais un résultat gênant : la carte perdrait son rôle de contrôle.'),
      F('ajouter ce point à la période préparatoire et recalculer s', 'La période préparatoire est figée : on ne la modifie pas au fil du suivi.'),
    ],
    justification: { q: 'Quelle raison justifie ce choix ?', options: [
      F('Un point au-delà de 2 s prouve une erreur systématique de l’appareil', 'Un point isolé au-delà de 2 s ne prouve rien : cela arrive par hasard environ un jour sur vingt.'),
      V('Même sans anomalie, environ un résultat sur vingt dépasse 2 s', 'Avec une loi normale, 95 % des résultats restent entre m − 2 s et m + 2 s : 5 % en sortent sans anomalie.'),
      F('Les limites de surveillance sont les limites de tolérance du client', 'Les limites de la carte viennent de la dispersion de l’appareil, pas d’un cahier des charges du client.'),
    ] } },

  // [CARTE][NC] Erreur visée : « aucun point hors limites donc sous contrôle ».
  { id: 'cct-ana-suite', domaine: DOM, titre: 'Sept points sous la ligne centrale',
    ...presenter({ contexte: `${CTX('40,0', '0,50')} À partir du jour 8, les résultats du MR restent tous sous la ligne centrale, entre 39,2 et 39,9${NB}mg/L. ${REGLES}`, schema: carte([40.3, 39.8, 40.4, 39.7, 40.2, 39.9, 40.4, 39.6, 39.8, 39.4, 39.7, 39.2, 39.9, 39.5], 40, 0.5, 'Quatorze jours de MR') }),
    q: 'Au jour 14, l’appareil…', options: [
      V('est hors contrôle : la règle R3 est remplie', 'Les jours 8 à 14 sont 7 points de suite sous la ligne centrale : décalage vers le bas.'),
      F('est sous contrôle, car aucun point ne sort des limites', 'Les limites ne sont pas la seule règle : une suite de points du même côté signale aussi un problème.'),
      F('a une dispersion plus grande qu’avant le jour 8', 'Les points restent groupés : c’est leur position, pas leur étalement, qui a changé.'),
      F('ne peut être jugé qu’après un point hors action', 'Attendre un point hors action laisserait passer un décalage pendant des jours.'),
    ],
    justification: { q: 'Pourquoi cette suite est-elle un signal ?', options: [
      F('Parce que la moyenne des 7 points dépasse la limite de surveillance', 'La moyenne des points reste au-dessus de 39,0 mg/L : ce n’est pas le critère.'),
      F('Parce que les points descendent régulièrement chaque jour', 'Ils ne descendent pas chaque jour : ils restent du même côté, ce qui est la règle R3.'),
      V('Sans anomalie, 7 points de suite d’un même côté sont très rares', 'Chaque point a une chance sur deux d’être sous m : 7 de suite du même côté, moins de 2 chances sur 100.'),
    ] } },

  // [CARTE] Erreur visée : confondre dispersion accrue (erreur aléatoire) et décalage ou dérive (erreur systématique).
  { id: 'cct-ana-dispersion', domaine: DOM, titre: 'Des points qui sautent dans les deux sens',
    ...presenter({ contexte: `${CTX('25,0', '0,40')} Depuis le jour 9, après un changement de cuve, les résultats du MR s’écartent de m tantôt vers le haut, tantôt vers le bas, de plus en plus loin.`, schema: carte([25.1, 24.8, 25.3, 24.9, 25.2, 24.7, 25.1, 24.9, 25.9, 24.3, 25.7, 24.0, 26.4, 24.4], 25, 0.4, 'Quatorze jours de MR') }),
    q: 'Quelle anomalie ces points montrent-ils ?', options: [
      F('Un décalage : tous les résultats sont décalés d’une même valeur', 'Un décalage placerait les points du même côté de m ; ici ils alternent.'),
      F('Une dérive : l’erreur grandit dans le même sens chaque jour', 'Une dérive fait monter ou descendre les points régulièrement, dans un seul sens.'),
      V('Une dispersion plus grande : la fidélité s’est dégradée', 'Les points s’étalent des deux côtés de m : l’erreur aléatoire a augmenté (cuve rayée, sale ou mal placée).'),
      F('Aucune : la moyenne des points reste proche de m', 'Une moyenne proche de m ne suffit pas : la dispersion compte aussi.'),
    ],
    justification: { q: 'Quel indice permet de conclure ?', options: [
      V('Des écarts à m de plus en plus grands, dans les deux sens', 'C’est la signature d’une erreur aléatoire plus grande, pas d’une erreur systématique.'),
      F('Tous les points sont restés entre les limites d’action de la carte', 'Le jour 13 dépasse justement la limite supérieure d’action (26,2 mg/L).'),
      F('Les points restent tous au-dessus de la ligne centrale', 'Ce n’est pas le cas : ils passent d’un côté à l’autre.'),
    ] } },

  // [MR] Erreur visée : « carte stable donc méthode juste » ; prendre en compte la valeur et l'incertitude d'un MR certifié.
  { id: 'cct-ana-mr-certifie', domaine: DOM, titre: 'Une carte stable, mais une méthode juste ?',
    ...presenter({ contexte: 'Un laboratoire utilise un matériau de référence certifié (MRC) de valeur 50,0 ± 0,8 mg/L (incertitude élargie, k = 2). Sa carte de contrôle a pour ligne centrale m = 51,6 mg/L, avec s = 0,30 mg/L ; depuis trois mois, aucune règle n’a été remplie.',
      liste: [['Critère de justesse du laboratoire', 'm doit s’écarter de la valeur certifiée d’au plus 0,8 mg/L']] }),
    q: 'Que conclure sur la méthode ?', options: [
      F('Elle est fidèle et juste, puisque la carte ne signale rien', 'La carte vérifie que la méthode ne change pas ; elle ne dit pas si sa moyenne est la bonne.'),
      V('Elle est stable, mais pas juste : elle surestime de 1,6 mg/L', 'L’écart |51,6 − 50,0| = 1,6 mg/L dépasse 0,8 mg/L : la méthode a une erreur systématique, constante.'),
      F('Elle est juste, mais pas fidèle : s est trop grand', 's = 0,30 mg/L est petit devant l’écart à la valeur certifiée : le problème n’est pas la fidélité.'),
      F('Le matériau de référence certifié s’est dégradé : il faut le jeter', 'Rien ne l’indique : sa valeur est certifiée avec une incertitude, et la carte est stable.'),
    ],
    justification: { q: 'Pourquoi la carte ne l’a-t-elle pas détecté ?', options: [
      V('Ses limites sont centrées sur m, la moyenne du laboratoire', 'La carte surveille la stabilité autour de m ; la justesse se vérifie en comparant m à la valeur certifiée et à son incertitude.'),
      F('L’incertitude du MRC élargit toutes les limites de la carte', 'Les limites de la carte viennent de s, pas de l’incertitude du MRC.'),
      F('Trois mois ne suffisent pas pour qu’une règle soit remplie', 'Le temps n’y change rien : un écart constant ne fait sortir aucun point des limites centrées sur m.'),
    ] } },
];

// ───────────────────────────── VAL : juger une conclusion ─────────────────────────────
export const CCT_VAL = [
  // [NC] Erreur visée : remesurer jusqu'à « tomber dans les limites » et valider sans rien noter.
  P({ id: 'cct-val-remesure', domaine: DOM, niveau: 2, titre: 'Remesurer jusqu’à ce que ça passe', plausible: false,
    ...presenter({ contexte: `${CTX('25,0', '0,40')} Le MR est mesuré le soir, après la série d’échantillons du jour.`,
      liste: [['Limites d’action', '23,8 et 26,2 mg/L'], ['MR de ce soir', '26,6 mg/L'], ['MR remesuré aussitôt', '25,3 mg/L']],
      suite: 'Le technicien conclut : « La deuxième mesure est bonne : c’était une fausse alarme. Je valide les résultats des échantillons du jour, sans rien noter. »' }),
    reperes: [['Hors action sans anomalie', 'environ 3 résultats sur 1 000']],
    estimation: { q: 'Sans aucune anomalie, à quelle fréquence un résultat sort-il des limites d’action ?', aide: 'Avec une loi normale, 99,7 % des résultats restent entre m − 3 s et m + 3 s.', conclusion: 'Environ 3 fois sur 1 000 : une telle sortie est presque toujours le signe d’un problème, qu’une deuxième mesure ne fait pas disparaître.', options: [
      V('environ 3 fois sur 1 000', '100 % − 99,7 % = 0,3 %, soit 3 sur 1 000.'),
      F('environ 5 fois sur 100', 'C’est la fréquence des sorties des limites de surveillance (2 s).'),
      F('environ une fois sur deux', 'C’est la chance d’être d’un côté ou de l’autre de m, pas de sortir des limites.'),
    ] },
    ver: 'Un résultat hors action est une non-conformité : il est très improbable sans anomalie. Une seconde mesure dans les limites ne l’efface pas ; le technicien doit l’enregistrer, chercher la cause (cuve, bulle, étalon, lampe), corriger, vérifier avec le MR, puis refaire les échantillons analysés depuis le dernier MR conforme. Valider sans trace ôte à la carte son rôle.',
    q2: 'Quelle est l’erreur du technicien ?',
    options: [
      F('il aurait dû faire une troisième mesure et garder la moyenne des trois', 'Faire la moyenne de résultats choisis cache aussi la non-conformité.'),
      V('il efface une non-conformité au lieu d’en chercher la cause', 'Une alarme se traite : enregistrement, cause, correction, vérification, reprise des analyses douteuses.'),
      F('il aurait dû recalculer les limites avec ce nouveau point', 'Les limites viennent de la période préparatoire : un point hors action ne sert jamais à les recalculer.'),
    ] }),

  // [CARTE] Calcul juste des limites.
  P({ id: 'cct-val-limites-ok', domaine: DOM, niveau: 1, titre: 'Des limites de carte bien calculées', plausible: true,
    ...presenter({ contexte: 'La période préparatoire d’un nouveau MR (20 résultats) donne une moyenne m = 40,0 mg/L et un écart-type s = 0,50 mg/L.',
      suite: 'Un élève trace la carte : limites de surveillance 39,0 et 41,0 mg/L ; limites d’action 38,5 et 41,5 mg/L.' }),
    reperes: [['Surveillance', 'm ± 2 s'], ['Action', 'm ± 3 s']],
    estimation: { q: 'De combien la limite d’action doit-elle s’écarter de m ?', aide: 'Multipliez s par 3.', conclusion: '3 × 0,50 = 1,5 mg/L : 40,0 ± 1,5 donne bien 38,5 et 41,5 mg/L.', options: [
      F('de 1,0 mg/L', 'C’est 2 × s : l’écart des limites de surveillance.'),
      V('de 1,5 mg/L', '3 × 0,50 = 1,5 mg/L.'),
      F('de 0,50 mg/L', 'C’est s lui-même : les limites sont à 2 s et 3 s.'),
    ] },
    ver: 'Surveillance : 40,0 ± 2 × 0,50 = 39,0 et 41,0 mg/L. Action : 40,0 ± 3 × 0,50 = 38,5 et 41,5 mg/L. Les quatre limites sont justes. Hypothèse : la période préparatoire a été faite sans anomalie, et les résultats suivent une loi normale.',
    q2: 'D’où viennent m et s ?',
    options: [
      V('des résultats du MR d’une période préparatoire sans anomalie', 'On mesure le MR une vingtaine de fois avant d’utiliser la carte.'),
      F('de la tolérance que le client demande pour ses propres échantillons', 'La tolérance du client ne fixe pas les limites de la carte.'),
      F('de la valeur et de l’incertitude écrites sur le flacon du MR', 'Ces données servent à juger la justesse ; la carte utilise la moyenne et l’écart-type mesurés.'),
    ] }),

  // [NC] Erreur visée : recalculer les limites avec les points d'une dérive.
  P({ id: 'cct-val-recalcul', domaine: DOM, niveau: 2, titre: 'Élargir la carte pour faire rentrer les points', plausible: false,
    ...presenter({ contexte: `${CTX('25,0', '0,40')} Depuis 9 jours, le résultat du MR baisse chaque jour ; il atteint 23,9${NB}mg/L. La lampe de l’appareil est ancienne.`,
      suite: 'Un élève propose : « Recalculons m et s avec les 20 derniers jours, baisse comprise : s sera plus grand, les limites plus larges, et les derniers points rentreront dans la carte. »' }),
    reperes: [['Règle R4', '7 points de suite qui montent ou qui descendent']],
    estimation: { q: 'Que deviendrait s avec les jours de la baisse ?', aide: 'Les derniers points sont loin de m : qu’arrive-t-il à l’écart-type ?', conclusion: 's augmenterait : les limites s’écarteraient et la carte ne verrait plus la dérive.', options: [
      V('il augmenterait, et les limites s’élargiraient', 'Les points de la dérive sont loin de m : ils gonflent l’écart-type.'),
      F('il resterait le même, car l’appareil n’a pas changé', 'L’appareil a changé : la lampe faiblit.'),
      F('il diminuerait, car les points sont plus réguliers', 'Une baisse régulière éloigne les points de m : s augmente.'),
    ] },
    ver: 'Les 9 jours de baisse remplissent la règle R4 : c’est une dérive (lampe qui faiblit). Recalculer les limites avec ces points les élargirait et masquerait le problème. Il faut corriger (changer la lampe, réétalonner), vérifier avec le MR, et garder les limites de la période préparatoire.',
    q2: 'Que faut-il faire ?',
    options: [
      F('garder la proposition, mais seulement pour les limites d’action', 'Élargir une seule paire de limites masque aussi la dérive.'),
      F('attendre qu’un point sorte des limites d’action avant d’agir', 'La règle R4 est déjà remplie : attendre laisse passer des résultats faux.'),
      V('corriger, vérifier avec le MR, et garder les mêmes limites', 'La dérive est une non-conformité : on la corrige, on ne l’intègre pas à la carte.'),
    ] }),
];

// ───────────────────────────── S'APP : extraire les données utiles ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const CCT_SAPP = [
  {
    id: 'cct-sapp-limites', domaine: DOM, titre: 'Tracer les limites d’une carte de contrôle', noms: ['Limite supérieure d’action', 'Limite inférieure de surveillance'],
    gen: () => { const i = tire([0, 1, 2, 3]); return { m: [12.0, 25.0, 40.0, 50.0][i], s: tire([0.20, 0.25, 0.30, 0.40, 0.50]), mr: [12.2, 25.3, 40.4, 50.6][i], u: tire([0.3, 0.4, 0.6]), n: tire([20, 25]) }; },   // le MR certifié est voisin de m (même matériau, même appareil)
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${nbf(p.m, 1)} mg/L`, 'Moyenne de la période préparatoire', p.m, 'mg/L'), s: tok(`${nbf(p.s, 2)} mg/L`, 'Écart-type de la période préparatoire', p.s, 'mg/L'),
        n: tok(`${p.n} jours`, 'Durée de la période préparatoire', p.n, ''), mr: tok(`${nbf(p.mr, 1)} mg/L`, 'Valeur certifiée du MR', p.mr, 'mg/L'),
        u: tok(`${nbf(p.u, 1)} mg/L`, 'Incertitude élargie du MR certifié', p.u, 'mg/L'), k2: tok('2 écarts-types', 'Écart des limites de surveillance à m', 2, ''), k3: tok('3 écarts-types', 'Écart des limites d’action à m', 3, ''),
      };
      const raisons = { n: 'La durée de la période préparatoire ne sert pas au calcul : m et s la résument déjà.', mr: 'La valeur certifiée sert à juger la justesse ; la carte est centrée sur m.', u: 'L’incertitude du MR certifié ne fixe pas les limites de la carte : elles viennent de s.', k2: 'Deux écarts-types : c’est l’écart des limites de surveillance, pas des limites d’action.', k3: 'Trois écarts-types : c’est l’écart des limites d’action, pas des limites de surveillance.' };
      const texte0 = ['Un laboratoire contrôle son appareil avec un matériau de référence certifié de valeur ', T('mr'), ' (incertitude élargie ', T('u'), '). Pendant une période préparatoire de ', T('n'), ', le MR a donné une moyenne ', T('m'), ' et un écart-type ', T('s'), '. Les limites de surveillance sont à ', T('k2'), ' de m, les limites d’action à ', T('k3'), '.'];
      return q === 0
        ? { tokens, derivees: ['LSA = m + 3 × s'], texte: [...texte0, ' Quelle est la limite supérieure d’action ?'], utiles: ['m', 's', 'k3'], raisons,
          cherche: { bonne: 'La limite supérieure d’action LSA (en mg/L)', faux: ['La valeur certifiée du MR', 'La limite supérieure de surveillance', 'L’écart-type de la période préparatoire'] }, manque: null, solution: { txt: 'LSA = m + 3 × s', val: p.m + 3 * p.s, u: 'mg/L' } }
        : { tokens, derivees: ['LIS = m − 2 × s'], texte: [...texte0, ' Quelle est la limite inférieure de surveillance ?'], utiles: ['m', 's', 'k2'], raisons,
          cherche: { bonne: 'La limite inférieure de surveillance LIS (en mg/L)', faux: ['La limite inférieure d’action', 'L’incertitude élargie du MR', 'La valeur certifiée moins l’incertitude'] }, manque: null, solution: { txt: 'LIS = m − 2 × s', val: p.m - 2 * p.s, u: 'mg/L' } };
    }),
  },
];
