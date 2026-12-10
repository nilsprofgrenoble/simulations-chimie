// Exercices ANA, VAL et S'APP de la simulation 338 « Signal numérique et débit binaire » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : num-.
// Capacités visées (jamais affichées) : coder une information en bits ; calculer un débit binaire ; expliquer l’intérêt d’un signal numérique (seuil, régénération) ; exploiter v = d / τ.
import * as M from './numModele.js';
const DOM = 'Signal numérique et débit binaire';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const NUM_ANA = [
  { id: 'num-ana-debit', schema: { type: 'numSchema', type2: 'debit' }, domaine: DOM, titre: 'Quatre fois plus de débit',
    enonce: 'Un même fichier est transféré par deux canaux : le premier a un débit D, le second un débit quatre fois plus grand, 4D. Les transferts sont continus, sans interruption.', q: 'Comment se comparent les durées de transfert ?', options: [
      F('la durée est la même, car le fichier ne change pas', 'Erreur : oublier que la durée dépend aussi du débit, et pas seulement de la taille du fichier.'),
      F('le second canal est quatre fois plus lent', 'Erreur : croire qu’un débit plus grand allonge la durée. À taille fixée, quel canal finit en premier ?'),
      F('le second canal prend la moitié du temps', 'Erreur : prendre la durée inversement proportionnelle à √D, ou diviser par 2 au lieu de 4.'),
      V('quatre fois plus courte avec le second canal', 'Δt = frac(N|D) : si D est multiplié par 4, la durée est divisée par 4.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la durée est inversement proportionnelle au débit : Δt = frac(N|D)', 'À N fixé, D multiplié par 4 donne Δt divisée par 4.'),
      F('la durée est proportionnelle au débit : plus le débit est grand, plus c’est long', 'Erreur : inverser le sens de la proportionnalité.'),
      F('la durée ne dépend que de la taille du fichier', 'Erreur : le débit mesure la vitesse de transfert, donc intervient dans la durée.'),
    ] } },
  { id: 'num-ana-bruit', schema: { type: 'numSchema', type2: 'signal' }, domaine: DOM, titre: 'Ajouter du bruit à un signal numérique',
    enonce: 'Un signal numérique à deux niveaux (0 V et 4 V) est reçu après ajout d’un bruit dont l’amplitude reste inférieure à 1 V. Le récepteur compare le signal reçu à un seuil de 2 V.', q: 'Les bits lus par le récepteur sont-ils justes ?', options: [
      V('ils sont justes : le bruit ne fait pas franchir le seuil', 'Un niveau bas bruité reste en dessous de 1 V, donc de 2 V ; un niveau haut bruité reste au-dessus de 3 V, donc de 2 V.'),
      F('ils sont faux dès que le bruit est présent, même faible', 'Erreur : croire que tout bruit modifie le bit lu. Que compare le récepteur au seuil ?'),
      F('ils sont justes, mais le bruit reste visible dans la valeur lue', 'Erreur : le récepteur ne conserve que « 0 » ou « 1 », pas la tension bruitée.'),
      F('ils sont justes seulement si le signal est amplifié avant le seuil', 'Erreur : croire l’amplification nécessaire ; le seuil suffit tant que le bruit reste modéré.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le bruit reste plus petit que l’écart entre chaque niveau et le seuil', 'Chaque niveau est à 2 V du seuil, le bruit à moins de 1 V.'),
      F('un signal numérique n’est jamais affecté par le bruit', 'Erreur : il l’est, mais la décision à seuil le rend sans effet tant que le bruit reste faible.'),
      F('le bruit est toujours supprimé par le câble avant d’arriver au récepteur', 'Erreur : le bruit est bien présent à l’arrivée ; c’est le seuil qui l’élimine.'),
    ] } },
  { id: 'num-ana-retard', schema: { type: 'numSchema', type2: 'retard' }, domaine: DOM, titre: 'Un câble deux fois plus long',
    enonce: 'On envoie une impulsion dans un câble ; elle arrive avec un retard τ. On refait l’expérience avec un câble de même type, mais deux fois plus long.', q: 'Que deviennent le retard et la célérité de l’impulsion ?', options: [
      F('le retard est inchangé, la célérité est doublée', 'Erreur : croire que la célérité dépend de la longueur. De quoi dépend-elle, du milieu ou de la longueur ?'),
      F('le retard est doublé, la célérité est divisée par 2', 'Erreur : confondre célérité et retard. La célérité est une propriété du câble, qui n’a pas changé.'),
      F('le retard est divisé par 2, la célérité est inchangée', 'Erreur : prévoir un retard qui diminue alors que le trajet s’allonge.'),
      V('le retard est doublé, la célérité est inchangée', 'τ = frac(d|v) : avec d doublé et v constante, τ est doublé.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la célérité est fixée par le câble, et τ = frac(d|v) est proportionnel à d', 'd doublé, v inchangée : τ doublé.'),
      F('un câble plus long ralentit l’impulsion, donc v diminue avec la longueur', 'Erreur : la célérité est une propriété du milieu, indépendante de la longueur parcourue.'),
      F('le retard ne dépend pas de la distance parcourue par le signal', 'Erreur : plus le trajet est long, plus l’impulsion met de temps.'),
    ] } },
];

export const NUM_VAL = [
  P({ id: 'num-val-octet', schema: { type: 'numSchema', type2: 'debit' }, domaine: DOM, niveau: 2, titre: 'Un transfert trop rapide', plausible: false,
    enonce: 'Un élève veut transférer un fichier de 120 Mo avec un débit de 40 Mbit/s. Il calcule frac(120|40) = 3,0 s et conclut que le transfert dure trois secondes.',
    reperes: [['Débit d’une connexion domestique', '≈ 10 à 100 Mbit/s'], ['Un film en haute définition', '≈ quelques Go']],
    estimation: { q: 'Quelle durée attend-on pour transférer ce fichier ?', aide: 'Les Mo comptent des octets, les Mbit/s des bits par seconde : comparez les deux avec des nombres ronds.', conclusion: 'La durée annoncée (3,0 s) est environ 8 fois plus courte que celle attendue (de l’ordre de 20 s) : elle n’est pas plausible.', options: [
      V('de l’ordre de 20 s', '120 Mo représentent environ 1 000 Mbit : à 40 Mbit/s, cela prend plusieurs dizaines de secondes.'),
      F('de l’ordre de 3 s', 'Cette durée suppose de comparer 120 et 40 sans tenir compte des unités différentes (octet et bit).'),
      F('de l’ordre de 10 min', 'Ce serait trente fois plus long que ce que donnent 1 000 Mbit à 40 Mbit/s.'),
    ] },
    ver: 'Le fichier se mesure en octets (Mo) et le débit en bits par seconde : il faut convertir 120 Mo = 960 Mbit, puis frac(960|40) = 24 s.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a divisé la taille par le débit au lieu de multiplier', 'Une durée est bien un quotient : frac(taille|débit). L’opération est la bonne.'),
      V('il a oublié que 1 octet = 8 bits', 'Il compare des Mo et des Mbit/s : la taille doit d’abord être convertie en bits (× 8).'),
      F('il a utilisé le mauvais préfixe pour le Mo', 'Le préfixe méga (10⁶) est correct : l’écart vient de la conversion octet - bit.'),
    ] }),
  P({ id: 'num-val-celerite', schema: { type: 'numSchema', type2: 'retard' }, domaine: DOM, niveau: 2, titre: 'Célérité d’une impulsion dans un câble', plausible: true,
    enonce: 'Dans un câble de 150 m, une impulsion arrive avec un retard de 0,75 µs. Un élève calcule v = frac(150|0,75×10⁻⁶) = 2,0×10⁸ m/s et conclut que l’impulsion se propage à 200 000 km/s.',
    reperes: [['Célérité de la lumière dans le vide', '3,0×10⁸ m/s'], ['Célérité du son dans l’air', '≈ 340 m/s']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour la célérité d’un signal électrique dans un câble ?', aide: 'Un signal électrique se propage à une fraction notable de la vitesse de la lumière, jamais au-delà.', conclusion: 'La célérité annoncée (2,0×10⁸ m/s) correspond à l’ordre de grandeur attendu : elle est plausible.', options: [
      V('de l’ordre de 2×10⁸ m/s, les deux tiers de c environ', 'Dans un câble coaxial usuel, la célérité vaut environ 0,66 c.'),
      F('de l’ordre de 340 m/s, comme la vitesse du son dans l’air', 'Erreur : confondre signal électrique et onde sonore ; la célérité est un million de fois plus grande.'),
      F('supérieure à c, de l’ordre de 10⁹ m/s', 'Aucun signal ne se propage plus vite que c.'),
    ] },
    ver: 'τ = 0,75 µs = 0,75×10⁻⁶ s, d’où v = frac(150|0,75×10⁻⁶) = 2,0×10⁸ m/s, soit environ les deux tiers de c : valeur plausible pour un câble.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : v = frac(d|τ) avec τ en secondes, et v < c', 'Le calcul est correct et le résultat est inférieur à c.'),
      F('trop grand : un signal dans un câble va à environ 200 m/s', 'Erreur : confondre avec un résultat obtenu sans convertir les µs en s.'),
      F('trop petit : le signal devrait aller à c exactement', 'Erreur : dans un câble, la célérité est inférieure à c.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbr = (x, d) => M.fr(x, d);
export const NUM_SAPP = [
  {
    id: 'num-sapp-debit', masquees: [0, 1], schema: () => ({ type: 'numSchema', type2: 'debit' }), domaine: DOM, titre: 'Durée d’un transfert et nombre de bits', noms: ['Durée du transfert', 'Nombre de bits du fichier'],
    gen: () => { const Mo = tire([18, 36, 72, 120, 180]), D = tire([12, 24, 36, 48, 60]), f = tire([2.4, 5]); return { Mo, D, f, d: tire([5, 10, 20]), N: Mo * 8, Tt: Mo * 8 / D }; },
    build: epure((p, q) => {
      const tokens = {
        Mo: tok(`${p.Mo} Mo`, 'Taille du fichier', p.Mo, 'Mo'), D: tok(`${p.D} Mbit/s`, 'Débit du canal', p.D, 'Mbit/s'),
        f: tok(`${nbr(p.f, 1)} GHz`, 'Fréquence de la porteuse', p.f, 'GHz'), d: tok(`${p.d} m`, 'Distance entre les appareils', p.d, 'm'),
      };
      return q === 0
        ? { tokens, derivees: ['N = 8 × (taille en octets)', 'Δt = frac(N|D)'], texte: ['Deux appareils, distants de ', T('d'), ', s’échangent un fichier de ', T('Mo'), ' sur une onde de fréquence ', T('f'), '. Le canal offre un débit de ', T('D'), '. Quelle est la durée du transfert ?'], utiles: ['Mo', 'D'],
          raisons: { f: 'La fréquence de la porteuse n’intervient pas dans le calcul de la durée à partir du débit.', d: 'La distance entre les appareils n’intervient pas dans la durée du transfert.' }, cherche: { bonne: 'La durée du transfert', faux: ['Le débit minimal du canal', 'Le nombre d’octets du fichier', 'La taille du fichier en bits'] }, manque: null, solution: { txt: 'frac(8 × Mo|D)', val: p.Tt, u: 's' } }
        : { tokens, derivees: ['N = 8 × (taille en octets)'], texte: ['Deux appareils, distants de ', T('d'), ', s’échangent un fichier de ', T('Mo'), ' sur une onde de fréquence ', T('f'), ', avec un débit de ', T('D'), '. Combien de bits contient le fichier ?'], utiles: ['Mo'],
          raisons: { D: 'Le débit donne la durée du transfert, pas le nombre de bits du fichier.', f: 'La fréquence de la porteuse n’intervient pas dans le nombre de bits.', d: 'La distance n’intervient pas dans le nombre de bits.' }, cherche: { bonne: 'Le nombre de bits du fichier', faux: ['La durée du transfert', 'Le débit du canal', 'Le nombre d’octets du fichier'] }, manque: null, solution: { txt: '8 × Mo', val: p.N, u: 'Mbit' } };
    }),
  },
  {
    id: 'num-sapp-retard', masquees: [0, 1], schema: () => ({ type: 'numSchema', type2: 'retard' }), domaine: DOM, titre: 'Célérité d’une impulsion et comparaison avec c', noms: ['Célérité de l’impulsion', 'Rapport v / c'],
    gen: () => { const v = tire([1.9, 2.0, 2.1, 2.2, 2.3]), d = tire([90, 130, 170, 220, 280]), tau = d / (v * 1e8) * 1e6; return { v, d, tau, U: tire([3.0, 4.0, 5.0]), r: v / 3.00, fs: tire([10, 50, 100]) }; },
    build: epure((p, q) => {
      const tokens = {
        d: tok(`${p.d} m`, 'Longueur du câble', p.d, 'm'), tau: tok(`${nbr(p.tau, 2)} µs`, 'Retard de l’impulsion', p.tau, 'µs'),
        U: tok(`${nbr(p.U, 1)} V`, 'Amplitude de l’impulsion', p.U, 'V'), fs: tok(`${p.fs} MHz`, 'Fréquence du signal étudié', p.fs, 'MHz'), c: tok('3,00 × 10⁸ m/s', 'Célérité de la lumière dans le vide', 3.0, '10⁸ m/s'),
      };
      return q === 0
        ? { tokens, derivees: ['v = frac(d|τ)'], texte: ['Une impulsion de ', T('U'), ' d’amplitude est envoyée dans un câble de ', T('d'), '. Elle arrive à l’autre extrémité avec un retard de ', T('tau'), '. La célérité de la lumière dans le vide est ', T('c'), '. Quelle est la célérité de l’impulsion dans le câble ?'], utiles: ['d', 'tau'],
          raisons: { U: 'L’amplitude de l’impulsion n’intervient pas dans la célérité.', c: 'La célérité de la lumière sert à comparer, pas à calculer la célérité dans le câble.' }, cherche: { bonne: 'La célérité de l’impulsion dans le câble', faux: ['Le retard de l’impulsion', 'La longueur du câble', 'L’atténuation du câble'] }, manque: null, solution: { txt: 'frac(d|τ)', val: p.v, u: '10⁸ m/s' } }
        : { tokens, derivees: ['v = frac(d|τ)', 'frac(v|c)'], texte: ['Une impulsion de ', T('U'), ' d’amplitude est envoyée dans un câble de ', T('d'), '. Elle arrive à l’autre extrémité avec un retard de ', T('tau'), ', sur un signal de fréquence ', T('fs'), '. La célérité de la lumière dans le vide est ', T('c'), '. Quelle fraction de c l’impulsion atteint-elle dans le câble ?'], utiles: ['d', 'tau', 'c'],
          raisons: { U: 'L’amplitude de l’impulsion n’intervient pas dans la célérité.', fs: 'La fréquence du signal n’intervient pas dans ce calcul : on utilise la longueur et le retard.' }, cherche: { bonne: 'Le rapport entre la célérité dans le câble et c', faux: ['La célérité dans le câble en m/s', 'Le retard de l’impulsion', 'La longueur d’onde du signal'] }, manque: null, solution: { txt: 'frac(d|τ × c)', val: p.r, u: '' } };
    }),
  },
];
