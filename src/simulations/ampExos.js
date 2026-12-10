// Exercices ANA, VAL et S'APP de la simulation 315 « Amplifier une tension : de quelques mV au CAN » (terminale STL, SPCL, Systèmes et procédés). Préfixe : amp-.
// Capacités visées (jamais affichées) : exploiter le facteur d'amplification d'un montage amplificateur ; adapter un signal à la plage d'entrée d'un CAN.
import * as M from './ampModele.js';
const DOM = 'Filtrage et amplification de tension';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const AMP_ANA = [
  { id: 'amp-ana-ecretage', domaine: DOM, titre: 'Un signal qui dépasse la plage du CAN',
    enonce: 'On augmente le facteur d’amplification d’un amplificateur qui envoie son signal à un convertisseur analogique-numérique lisant de 0 à 5 V : la tension envoyée varie maintenant de 1 V à 7 V.', q: 'Que se passe-t-il pour la partie du signal comprise entre 5 V et 7 V ?', options: [
      F('le CAN la lit exactement : sa plage s’adapte au signal', 'Le CAN ne lit que des tensions de 0 à 5 V : sa plage est fixe.'),
      F('le CAN la lit comme 0 V, car elle est hors de sa plage', 'Au-dessus de 5 V, le CAN lit la valeur limite haute, 5 V, et non 0 V.'),
      V('le CAN la lit comme 5 V : le signal est écrêté', 'Le CAN ne distingue plus les valeurs au-dessus de 5 V : il lit 5 V et l’information est perdue.'),
      F('le CAN la lit comme une tension négative de même valeur', 'Une tension trop élevée n’est jamais lue comme une valeur négative.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le CAN ne lit que de 0 à 5 V : au-delà, il donne son maximum et l’information est perdue', 'Le CAN a une plage de lecture fixe : au-dessus, le signal est écrêté.'),
      F('le CAN adapte sa plage de lecture au signal qu’on lui envoie, pour ne rien perdre', 'Erreur : croire que la plage du CAN s’ajuste d’elle-même. Elle est fixe : c’est au conditionneur d’adapter le signal.'),
      F('au-delà de 5 V, le CAN repart de 0, comme un compteur qui déborde sans prévenir', 'Erreur : confondre saturation et débordement. Le CAN reste à sa valeur maximale, il ne repart pas de zéro.'),
    ] } },
  { id: 'amp-ana-negatif', domaine: DOM, titre: 'Un microphone branché sur un CAN',
    enonce: 'Un microphone délivre une tension alternative comprise entre −10 mV et +10 mV. Un amplificateur multiplie cette tension par 200, sans rien lui ajouter, puis l’envoie à un CAN qui lit de 0 à 5 V.', q: 'Que devient la partie négative du signal ?', options: [
      F('elle est lue normalement, avec des valeurs négatives conservées', 'Le CAN ne lit pas de tension négative : sa plage commence à 0 V.'),
      F('elle est ramenée en tension positive de même valeur absolue', 'Le CAN ne calcule pas de valeur absolue : il ne lit simplement rien en dessous de 0 V.'),
      F('elle est atténuée mais elle reste lisible par le CAN', 'La partie négative n’est pas atténuée : elle sort entièrement de la plage du CAN.'),
      V('elle est perdue : le CAN lit 0 V quand Us est négative', 'Sans tension continue ajoutée, toute la moitié négative du signal est lue comme 0 V.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le CAN ne lit que de 0 à 5 V, rien ne décale le signal : la partie négative est hors plage', 'Sans tension continue ajoutée, le signal reste centré sur 0 V : la moitié négative n’est pas lue.'),
      F('l’amplificateur ajoute de lui-même une tension continue au signal pour le centrer', 'Erreur : croire qu’un amplificateur décale le signal. Un amplificateur multiplie la tension, il n’ajoute rien.'),
      F('le CAN lit la valeur absolue de la tension, donc les valeurs négatives deviennent positives', 'Erreur : prêter au CAN une fonction qu’il n’a pas. Il ne calcule pas de valeur absolue : en dessous de 0 V, il ne lit rien.'),
    ] } },
  { id: 'amp-ana-sat', domaine: DOM, titre: 'Un amplificateur qui sature',
    enonce: 'Un amplificateur à AOP alimenté en ±12 V a un facteur d’amplification A = 600. La tension du capteur augmente jusqu’à 30 mV, si bien que A × Ue vaudrait 18 V.', q: 'Quelle est la valeur maximale réelle de la tension de sortie ?', options: [
      F('18 V : Us = A × Ue, sans limite', 'La sortie d’un AOP ne peut pas dépasser sa tension d’alimentation.'),
      V('12 V : l’AOP sature à sa tension d’alimentation', 'La sortie est limitée à ±12 V : le haut du signal est écrêté.'),
      F('5 V : l’amplificateur s’adapte à la plage du CAN', 'L’amplificateur ne connaît pas le CAN : il ne limite pas sa sortie à 5 V.'),
      F('30 mV : l’amplificateur laisse passer l’entrée', 'Un AOP saturé délivre sa tension limite, il ne recopie pas son entrée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la sortie d’un AOP ne peut pas dépasser sa tension d’alimentation : il sature', 'La relation Us = A × Ue n’est valable que tant que l’AOP n’est pas saturé.'),
      F('la relation Us = A × Ue s’applique toujours, sans limite : on obtient 18 V', 'Erreur : appliquer Us = A × Ue sans condition, alors que la sortie d’un AOP a une limite.'),
      F('l’amplificateur règle lui-même sa sortie sur la plage du CAN pour éviter toute saturation', 'Erreur : croire que l’amplificateur « connaît » le CAN. Il ne limite sa sortie que par son alimentation.'),
    ] } },
  { id: 'amp-ana-continu', domaine: DOM, titre: 'Ajouter une tension continue',
    enonce: 'À la tension de sortie d’un amplificateur, qui oscille autour de 0 V, un montage sommateur ajoute une tension continue de +2 V.', q: 'Quel est l’effet de cette tension continue sur le signal ?', options: [
      F('l’amplitude du signal augmente de 2 V entre son bas et son haut', 'L’amplitude ne change pas : tous les points sont décalés de la même valeur.'),
      F('la fréquence du signal augmente de 2 Hz à chaque oscillation complète', 'Une tension continue ne modifie pas la fréquence.'),
      V('le signal est décalé de 2 V vers le haut, sans changer de forme', 'Us = A × Ue + Vdc : on ajoute Vdc à chaque instant, la forme reste identique.'),
      F('chaque valeur du signal est multipliée par 2 à chaque instant', 'On ajoute la tension continue, on ne multiplie pas : Us = A × Ue + Vdc.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Us = A × Ue + Vdc : on ajoute la même valeur à chaque instant, d’où un décalage sans changement de forme', 'Une addition décale la courbe verticalement, sans la déformer.'),
      F('ajouter une tension continue revient à multiplier le signal par un facteur constant, sans le décaler', 'Erreur : confondre addition et multiplication. Multiplier change l’amplitude ; ajouter décale le signal.'),
      F('le signal oscille autour de 0 V avant l’ajout, donc il oscille toujours autour de 0 V après', 'Erreur : croire que la valeur moyenne ne change pas. La tension continue ajoutée devient la nouvelle valeur moyenne.'),
    ] } },
];

export const AMP_VAL = [
  P({ id: 'amp-val-gain', domaine: DOM, niveau: 2, titre: 'Calcul d’un facteur d’amplification', plausible: true,
    enonce: 'Un capteur délivre une tension maximale Ue,max = 5 mV. À la sortie d’un amplificateur, on mesure Us,max = 2 V. Un élève calcule A = frac(Us,max|Ue,max) = 400 et affirme que l’amplificateur amplifie bien la tension.',
    reperes: [['Amplificateur de chaîne de mesure', 'facteur d’amplification de 10 à 1 000 environ']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour le facteur d’amplification A ?', aide: 'On passe de quelques millivolts à quelques volts : par quel facteur multiplie-t-on la tension ?', conclusion: 'Le résultat annoncé (400) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      V('de l’ordre de quelques centaines', 'De quelques millivolts à quelques volts, on multiplie par un millier ou presque : 2 V divisés par 5 mV, soit environ 400.'),
      F('inférieur à 1, car le montage atténue', 'Erreur : inverser le rapport. Une tension qui passe de 5 mV à 2 V est amplifiée : A est supérieur à 1.'),
      F('de l’ordre de 40 000', 'Il faudrait une sortie de 200 V pour la même entrée : impossible avec une alimentation de quelques volts.'),
    ] },
    ver: 'A = frac(Us,max|Ue,max) = frac(2 V|0,005 V) = 400 : la sortie est bien plus grande que l’entrée (A > 1), le montage amplifie. Le résultat est cohérent avec ce qu’on attend d’un amplificateur de chaîne de mesure.',
    q2: 'Quel raisonnement justifie ce résultat ?',
    options: [
      V('A = frac(2 V|0,005 V) = 400 : supérieur à 1, le montage amplifie', 'Le facteur d’amplification compare la sortie à l’entrée, avec les deux tensions dans la même unité.'),
      F('A = frac(Ue|Us) = 0,0025, inférieur à 1 : le montage atténue très fortement', 'Erreur : rapport inversé. Le facteur d’amplification est la sortie divisée par l’entrée.'),
      F('A = Us − Ue = 1,995 V : le montage ajoute presque 2 V à la tension du capteur', 'Erreur : soustraire. A est un rapport, sans unité ; une différence de tensions s’exprime en volts.'),
    ] }),
  P({ id: 'amp-val-sat', domaine: DOM, niveau: 2, titre: 'Sortie d’un amplificateur avec tension continue', plausible: true,
    enonce: 'Un capteur délivre une tension de −20 mV à +20 mV. Un amplificateur à AOP alimenté en ±12 V a un facteur d’amplification A = 100, et on ajoute une tension continue Vdc = 2,5 V avant d’envoyer le signal à un CAN qui lit de 0 à 5 V. Un élève annonce : « la tension envoyée au CAN varie de 0,5 V à 4,5 V ».',
    reperes: [['Hypothèse', 'AOP idéal tant qu’il ne sature pas']],
    estimation: { q: 'Quelle plage de tension attend-on à l’entrée du CAN ?', aide: 'Calculez l’amplitude du signal amplifié, puis décalez-la de la tension continue ajoutée.', conclusion: 'La plage annoncée (0,5 V à 4,5 V) correspond à la plage attendue et tient dans celle du CAN : elle est plausible.', options: [
      V('de 0,5 V à 4,5 V environ : un signal de ±2 V centré sur 2,5 V', '100 × 20 mV = 2 V d’amplitude, décalés de 2,5 V : de 0,5 V à 4,5 V.'),
      F('de −2 V à +2 V : l’amplificateur ne décale pas le signal', 'Erreur : oublier la tension continue ajoutée. Tout le signal est décalé de 2,5 V.'),
      F('de −12 V à +12 V : la sortie atteint l’alimentation', 'Erreur : confondre la limite de saturation (±12 V) avec la valeur réellement atteinte. Ici A × Ue ne dépasse pas 2 V.'),
    ] },
    ver: 'A × Ue varie de −2 V à +2 V, loin de la limite de ±12 V : l’AOP ne sature pas. Avec Vdc = 2,5 V, Us = A × Ue + Vdc varie de 0,5 V à 4,5 V : tout le signal tient dans la plage du CAN (0 à 5 V). L’annonce est plausible.',
    q2: 'Quelle propriété justifie cette annonce ?',
    options: [
      V('A × Ue,max = 2 V reste très inférieur à 12 V (pas de saturation), et Us = A × Ue + Vdc reste entre 0 et 5 V', 'On additionne la tension continue au signal amplifié : de −2 V à +2 V devient de 0,5 V à 4,5 V.'),
      F('une tension continue ne peut pas s’ajouter à un signal alternatif : la sortie varie seulement de −2 V à +2 V', 'Erreur : on peut très bien ajouter Vdc avec un montage sommateur, et cela décale le signal.'),
      F('c’est le CAN qui décale le signal pour le ramener dans sa plage de 0 à 5 V', 'Erreur : le CAN ne décale rien, il lit seulement la tension qu’il reçoit.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const g1 = v => M.nbf(v, 1);
const epure2 = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
export const AMP_SAPP = [
  {
    id: 'amp-sapp-gain', domaine: DOM, titre: 'Facteur d’amplification d’un amplificateur', noms: ['Facteur d’amplification', 'Tension maximale de sortie'],
    gen: () => { const ue = tire([2, 4, 5, 6, 8, 10]), A = tire([100, 200, 250, 400, 500]); return { ue, A, us: A * ue / 1000, f: tire([500, 1000, 2000]) }; },
    build: epure((p, q) => {
      const tokens = {
        ue: tok(`${p.ue} mV`, 'Tension maximale du capteur', p.ue / 1000, 'V'), us: tok(`${g1(p.us)} V`, 'Tension maximale de sortie mesurée', p.us, 'V'), A: tok(`${p.A}`, 'Facteur d’amplification', p.A, ''),
        alim: tok('±12 V', 'Tension d’alimentation de l’AOP', 12, 'V'), f: tok(`${p.f / 1000} kHz`, 'Fréquence du signal', p.f, 'Hz'),
      };
      const raisons = { alim: 'La tension d’alimentation limite la sortie (saturation) mais ne sert pas au calcul demandé.', f: 'La fréquence du signal ne sert pas au calcul du facteur d’amplification.', us: 'On demande justement la tension de sortie : elle n’est pas donnée.' };
      return q === 0
        ? { tokens, derivees: ['A = frac(Us|Ue)'], texte: ['Un capteur délivre une tension de valeur maximale ', T('ue'), ', de fréquence ', T('f'), '. À la sortie d’un amplificateur à AOP alimenté en ', T('alim'), ', on mesure une tension de valeur maximale ', T('us'), '. Quel est le facteur d’amplification A de l’amplificateur ?'], utiles: ['ue', 'us'],
          raisons: { alim: raisons.alim, f: raisons.f }, cherche: { bonne: 'Le facteur d’amplification de l’amplificateur (sans unité)', faux: ['La tension maximale de sortie', 'La tension d’alimentation de l’AOP', 'La fréquence du signal'] }, manque: null, solution: { txt: 'A = frac(Us,max|Ue,max)', val: p.us / (p.ue / 1000), u: '' } }
        : { tokens, derivees: ['Us = A × Ue'], texte: ['Un amplificateur à AOP alimenté en ', T('alim'), ' a un facteur d’amplification A = ', T('A'), '. Le capteur délivre une tension de valeur maximale ', T('ue'), ', de fréquence ', T('f'), '. Quelle est la tension maximale de sortie ?'], utiles: ['A', 'ue'],
          raisons: { alim: raisons.alim, f: raisons.f }, cherche: { bonne: 'La tension maximale de sortie (en V)', faux: ['Le facteur d’amplification de l’amplificateur', 'La tension d’alimentation de l’AOP', 'La fréquence du signal'] }, manque: null, solution: { txt: 'Us,max = A × Ue,max', val: p.A * p.ue / 1000, u: 'V' } };
    }),
  },
  {
    id: 'amp-sapp-plage', domaine: DOM, titre: 'Adapter un signal à la plage du CAN', noms: ['Facteur d’amplification maximal', 'Tension maximale après ajout de la tension continue'],
    gen: () => {
      let ue, A; do { ue = tire([4, 5, 8, 10, 12, 20, 25]); A = tire([100, 150, 200, 250, 300]); } while (A * ue > 2000 || A * ue < 600);
      return { ue, A, vdc: tire([2, 2.5, 3]), f: tire([500, 1000, 2000]), n: tire([10, 12]) };
    },
    build: epure2((p, q) => {
      const tokens = {
        ue: tok(`${p.ue} mV`, 'Tension maximale du capteur', p.ue / 1000, 'V'), A: tok(`${p.A}`, 'Facteur d’amplification', p.A, ''), vdc: tok(`${g1(p.vdc)} V`, 'Tension continue ajoutée', p.vdc, 'V'),
        plage: tok('5 V', 'Tension maximale lue par le CAN', 5, 'V'), f: tok(`${p.f / 1000} kHz`, 'Fréquence du signal', p.f, 'Hz'),
        n: tok(`${p.n} bits`, 'Nombre de bits du CAN', p.n, 'bits'), alim: tok('±12 V', 'Tension d’alimentation de l’AOP', 12, 'V'),
      };
      const rf = 'La fréquence du signal ne sert pas à ce calcul.';
      const rn = 'Le nombre de bits fixe la finesse de la conversion (le quantum), pas la tension maximale lue ni la tension de sortie.';
      const ra = 'L’alimentation limite la sortie de l’AOP (saturation) mais n’intervient pas dans le calcul : ici, la sortie reste bien en dessous.';
      return q === 0
        ? { tokens, derivees: ['Us,max = A × Ue,max', 'Us,max ≤ 5 V'], texte: ['Un capteur délivre une tension de 0 à ', T('ue'), ', de fréquence ', T('f'), '. Le CAN de ', T('n'), ' lit de 0 à ', T('plage'), '. L’amplificateur est alimenté en ', T('alim'), '. Quel facteur d’amplification maximal peut-on choisir pour que la sortie ne dépasse pas la plage du CAN ?'], utiles: ['ue', 'plage'],
          raisons: { f: rf, n: rn, alim: 'L’alimentation de l’AOP est bien supérieure à 5 V : c’est la plage du CAN qui limite le facteur d’amplification, pas elle.' }, cherche: { bonne: 'Le facteur d’amplification maximal (sans unité)', faux: ['La tension maximale de sortie', 'La tension continue à ajouter', 'La fréquence maximale du signal'] }, manque: null, solution: { txt: 'A = frac(5 V|Ue,max)', val: 5 / (p.ue / 1000), u: '' } }
        : { tokens, derivees: ['Us = A × Ue + Vdc'], texte: ['Un capteur délivre une tension alternative de −', T('ue'), ' à +', T('ue'), ', de fréquence ', T('f'), '. Un amplificateur alimenté en ', T('alim'), ', de facteur d’amplification A = ', T('A'), ', lui est associé, et un montage sommateur ajoute une tension continue ', T('vdc'), '. Le CAN de ', T('n'), ' lit de 0 à ', T('plage'), '. Quelle est la valeur maximale de la tension envoyée au CAN ?'], utiles: ['ue', 'A', 'vdc'],
          raisons: { f: rf, n: rn, alim: ra, plage: 'La plage du CAN sert à juger si le signal tient dedans, pas à calculer la tension maximale de sortie.' }, cherche: { bonne: 'La valeur maximale de la tension de sortie (en V)', faux: ['La valeur minimale de la tension de sortie', 'Le facteur d’amplification de l’amplificateur', 'La fréquence du signal de sortie'] }, manque: null, solution: { txt: 'Us,max = A × Ue,max + Vdc', val: p.A * p.ue / 1000 + p.vdc, u: 'V' } };
    }),
  },
];
