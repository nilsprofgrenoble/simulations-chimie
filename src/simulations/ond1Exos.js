// Exercices ANA, VAL et S'APP de la simulation 427 « Ondes mécaniques et son » (première STL, PCM). Préfixe : ond1-.
// Capacités visées (jamais affichées) : onde mécanique sans transport de matière ; retard, distance, célérité ; λ = v T ; célérité du son selon le milieu ;
// distances par temps de vol ; fréquence et niveau sonore dans la perception ; risque auditif.
// Situations propres au site : aucune activité ni valeur de la séquence 10 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const OND1_DOM = 'Ondes mécaniques, son et audition';
const DOM = OND1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OND1_ANA = [
  { id: 'ond1-ana-bouchon', domaine: DOM, titre: 'Un bouchon sur un lac',
    enonce: 'Un bouchon flotte sur un lac calme. Une vague, créée par un bateau au loin, passe sous lui.', q: 'Que fait le bouchon ?', options: [
      F('il est emporté par la vague jusqu’à la rive', 'L’onde ne transporte pas de matière.'),
      V('il monte puis redescend sur place', 'La perturbation passe ; le bouchon oscille sur place.'),
      F('il reste parfaitement immobile sur l’eau', 'Le milieu est perturbé au passage de l’onde.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('le bouchon est trop léger pour être emporté', 'Même un objet léger n’est pas transporté par une onde.'),
      F('les vagues ne se propagent pas sur un lac calme', 'Elles s’y propagent bien.'),
      V('une onde ne transporte pas de matière', 'C’est la définition d’une onde mécanique.'),
    ] } },
  { id: 'ond1-ana-frequence', domaine: DOM, titre: 'Un son deux fois plus aigu',
    enonce: 'Un haut-parleur émet dans l’air un son de 500 Hz, puis un son de 1 000 Hz.', q: 'Comment évolue la longueur d’onde ?', options: [
      F('elle est multipliée par 2', 'λ est inversement proportionnelle à f.'),
      F('elle ne change pas', 'Elle dépend de la fréquence.'),
      V('elle est divisée par 2', 'λ = v divisé par f, avec la même célérité.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la célérité reste la même', 'Le milieu est le même : seule f change.'),
      F('un son plus aigu va plus vite', 'La célérité ne dépend pas de la fréquence ici.'),
      F('la période du son double', 'La période est divisée par deux.'),
    ] } },
  { id: 'ond1-ana-milieu', domaine: DOM, titre: 'De l’air à l’eau',
    enonce: 'Un son de fréquence donnée passe de l’air (environ 340 m/s) dans l’eau (environ 1 500 m/s). Sa fréquence ne change pas.', q: 'Comment évolue sa longueur d’onde ?', options: [
      V('elle augmente', 'λ = v divisé par f : v augmente, f reste la même.'),
      F('elle diminue', 'La célérité augmente dans l’eau.'),
      F('elle reste la même', 'Elle suit la célérité.'),
    ],
    justification: { q: 'Quelle grandeur change en passant dans l’eau ?', options: [
      F('la fréquence', 'Elle est imposée par la source.'),
      V('la célérité', 'Le son va plus vite dans un liquide que dans un gaz.'),
      F('la période', 'Elle reste égale à 1 divisé par f.'),
    ] } },
];

export const OND1_VAL = [
  P({ id: 'ond1-val-orage', domaine: DOM, niveau: 1, titre: 'Compter les secondes', plausible: true,
    enonce: 'Pendant un orage, on compte les secondes entre l’éclair et le tonnerre, puis on divise par 3 : on obtient la distance de l’orage en kilomètres.',
    reperes: [['Célérité du son dans l’air', 'environ 340 m/s'], ['Lumière', 'presque instantanée']],
    estimation: { q: 'Quelle distance le son parcourt-il en 3 s ?', aide: 'd = v × τ.', conclusion: '340 × 3 ≈ 1 000 m = 1 km : la règle est cohérente.', options: [
      F('environ 113 m', 'On multiplie la célérité par le retard.'),
      V('environ 1 km', '340 × 3 ≈ 1 020 m.'),
      F('environ 3 km', 'Ce serait vrai pour 9 s.'),
    ] },
    ver: 'Plausible : en 3 s, le son parcourt environ 1 km ; la lumière arrive presque instantanément.',
    q2: 'Quelle hypothèse est faite ?',
    options: [
      V('la lumière arrive presque sans retard', 'Elle va environ un million de fois plus vite que le son.'),
      F('le tonnerre et l’éclair partent à des moments différents', 'Ils sont produits en même temps.'),
      F('le son va plus vite que la lumière', 'C’est l’inverse.'),
    ] }),
  P({ id: 'ond1-val-chauvesouris', domaine: DOM, niveau: 2, titre: 'L’écho d’une chauve-souris', plausible: false,
    enonce: 'Une chauve-souris reçoit l’écho de son cri 10 ms après l’avoir émis. Un élève conclut que l’obstacle est à 3,4 m (célérité du son : 340 m/s).',
    reperes: [['Écho', 'aller et retour'], ['10 ms', '0,010 s']],
    estimation: { q: 'Quelle distance totale le son a-t-il parcourue ?', aide: 'v × τ = 340 × 0,010.', conclusion: '3,4 m aller et retour : l’obstacle est à 1,7 m.', options: [
      F('34 m', 'Convertissez 10 ms en secondes.'),
      V('3,4 m', '340 × 0,010.'),
      F('0,34 m', 'Le calcul donne 3,4 m.'),
    ] },
    ver: 'Pas plausible : 3,4 m est la distance aller-retour ; l’obstacle est à 1,7 m.',
    q2: 'Quelle étape l’élève a-t-il oubliée ?',
    options: [
      F('convertir les ms en s', 'Sa conversion est juste.'),
      F('utiliser la célérité du son dans l’eau', 'La chauve-souris vole dans l’air.'),
      V('diviser par 2 (aller et retour)', 'd = v × τ divisé par 2.'),
    ] }),
  P({ id: 'ond1-val-casque', domaine: DOM, niveau: 1, titre: 'Le casque à fond', plausible: false,
    enonce: 'Un élève affirme qu’écouter de la musique au casque à 100 dB, trois heures par jour, est sans danger « puisque ce n’est pas douloureux ».',
    reperes: [['Seuil de risque', 'environ 80 dB sur une longue durée'], ['Seuil de douleur', 'environ 120 dB']],
    estimation: { q: 'Où se situe 100 dB ?', aide: 'Comparez aux deux seuils.', conclusion: 'Entre le seuil de risque et le seuil de douleur : dangereux sans être douloureux.', options: [
      F('sous le seuil de risque', '100 dB dépasse 80 dB.'),
      V('entre les deux seuils', '80 dB < 100 dB < 120 dB.'),
      F('au-dessus du seuil de douleur', '100 dB reste sous 120 dB.'),
    ] },
    ver: 'Pas plausible : 100 dB plusieurs heures abîme l’audition (perte dans les aigus, acouphènes), même sans douleur.',
    q2: 'Quelle protection est la plus efficace ?',
    options: [
      V('baisser le niveau, limiter la durée', 'Le risque dépend du niveau et du temps d’exposition.'),
      F('écouter des sons plus graves', 'La fréquence ne supprime pas le risque.'),
      F('changer de modèle de casque audio', 'C’est le niveau reçu qui compte.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const f1 = x => x.toFixed(1).replace('.', ',');
// sondeur à ultrasons d'un pêcheur sur un lac
export const OND1_SAPP = [
  {
    id: 'ond1-sapp-sondeur', domaine: DOM, titre: 'Le sondeur d’un pêcheur', noms: ['Longueur d’onde des ultrasons', 'Profondeur du lac'],
    gen: () => { const f = tire([50, 80, 200]), tau = tire([0.012, 0.016, 0.020, 0.024]); return { f, tau, c: 1480 }; },
    build: epure((p, k) => {
      const tokens = {
        f: tok(`${p.f} kHz`, 'Fréquence des ultrasons', p.f * 1000, 'Hz'), c: tok('1 480 m/s', 'Célérité du son dans l’eau', 1480, 'm/s'), tau: tok(`${f1(p.tau * 1000)} ms`, 'Durée entre émission et réception de l’écho', p.tau, 's'),
        ca: tok('343 m/s', 'Célérité du son dans l’air', 343, 'm/s'), L: tok('4,5 m', 'Longueur de la barque', 4.5, 'm'),
      };
      const raisons = { ca: 'Les ultrasons se propagent dans l’eau, pas dans l’air.', L: 'La longueur de la barque ne sert pas.' };
      const debut = ['Un pêcheur, sur une barque de ', T('L'), ', utilise un sondeur qui émet des ultrasons de fréquence ', T('f'), ' vers le fond du lac. L’écho revient au bout de ', T('tau'), '. Célérités du son : ', T('c'), ' dans l’eau, ', T('ca'), ' dans l’air. '];
      return k === 0
        ? { tokens, derivees: ['λ = frac(v|f)'], texte: [...debut, 'Quelle est la longueur d’onde des ultrasons dans l’eau ?'], utiles: ['c', 'f'], raisons: { ...raisons, tau: 'La durée de l’écho ne sert pas à calculer λ.' },
          cherche: { bonne: 'La longueur d’onde (en m)', faux: ['La profondeur', 'La période', 'La célérité'] }, manque: null, solution: { txt: 'λ = frac(v|f)', val: 1480 / (p.f * 1000), u: 'm' } }
        : { tokens, derivees: ['d = frac(v × τ|2)'], texte: [...debut, 'Quelle est la profondeur du lac sous la barque ?'], utiles: ['c', 'tau'], raisons: { ...raisons, f: 'La fréquence ne sert pas à calculer une distance par temps de vol.' },
          cherche: { bonne: 'La profondeur (en m)', faux: ['La longueur d’onde', 'La distance aller-retour', 'La fréquence'] }, manque: null, solution: { txt: 'd = frac(v × τ|2)', val: 1480 * p.tau / 2, u: 'm' } };
    }),
  },
];
