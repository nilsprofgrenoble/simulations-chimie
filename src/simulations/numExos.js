// Exercices ANA, VAL et S'APP de la simulation 338 « Signal numérique et débit binaire » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : num-.
// Capacités visées (jamais affichées) : coder une information en bits ; calculer un débit binaire ; expliquer l’intérêt d’un signal numérique (seuil, régénération) ; exploiter v = d / τ.
import * as M from './numModele.js';
const DOM = 'Signal numérique et débit binaire';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const NUM_ANA = [
  { id: 'num-ana-octets', schema: { type: 'numSchema', type2: 'debit' }, domaine: DOM, titre: 'De l’octet au bit',
    enonce: 'Un fichier a une taille de 5 Mo (1 Mo = 10⁶ octets). On veut le transmettre bit par bit.', q: 'Comparé au nombre d’octets, le nombre de bits du fichier est…', options: [
      F('le même, car un octet et un bit désignent la même quantité', 'Un octet est un groupe de 8 bits : les deux unités ne sont pas égales.'),
      V('huit fois plus grand : 40 millions de bits', 'N = 8 × 5 × 10⁶ = 4,0 × 10⁷ bits.'),
      F('huit fois plus petit, car le bit est la plus petite unité', 'C’est l’inverse : chaque octet contient 8 bits, donc il y a plus de bits que d’octets.'),
      F('mille fois plus grand, comme pour le passage du Mo au Go', 'Le facteur entre octet et bit est 8, pas 1000 ; 1000 est le rapport entre deux préfixes consécutifs (kilo, méga).'),
    ] },
  { id: 'num-ana-debit', schema: { type: 'numSchema', type2: 'debit' }, domaine: DOM, titre: 'Quatre fois plus de débit',
    enonce: 'Un même fichier est transféré par deux canaux : le premier a un débit D, le second un débit 4D. Les transferts sont continus, sans interruption.', q: 'Comment se comparent les durées de transfert ?', options: [
      F('la durée est la même, car le fichier ne change pas', 'La taille est la même, mais la durée Δt = frac(N|D) dépend du débit.'),
      F('le second canal est quatre fois plus lent', 'À taille fixée, un débit plus grand donne une durée plus courte : le second canal est le plus rapide.'),
      F('le second canal prend la moitié du temps', 'Δt est inversement proportionnel à D : avec 4D, la durée est divisée par 4, non par 2.'),
      V('quatre fois plus courte avec le second canal', 'Δt = frac(N|D) : si D est multiplié par 4, la durée est divisée par 4.'),
    ] },
  { id: 'num-ana-bruit', schema: { type: 'numSchema', type2: 'signal' }, domaine: DOM, titre: 'Pourquoi le numérique résiste au bruit',
    enonce: 'Un signal numérique à deux niveaux (0 V et 4 V) est perturbé par un bruit dont l’amplitude reste inférieure à 1 V. Le récepteur compare le signal reçu à un seuil de 2 V.', q: 'Que peut-on dire des bits lus ?', options: [
      V('ils sont justes : le bruit ne fait pas franchir le seuil', 'Un niveau bas bruité reste en dessous de 1 V < 2 V, un niveau haut bruité reste au-dessus de 3 V > 2 V : la décision est la bonne.'),
      F('ils sont faux dès que le bruit est présent, même faible', 'Tant que le bruit ne fait pas franchir le seuil, la décision du récepteur reste la même.'),
      F('ils sont tous justes mais le bruit reste visible dans la valeur lue', 'Le récepteur ne lit que « 0 » ou « 1 » : il ne conserve pas la valeur bruitée de la tension.'),
      F('ils sont justes seulement si le signal est amplifié avant le seuil', 'L’amplification n’est pas nécessaire ici : le seuil suffit à décider tant que le bruit reste modéré.'),
    ] },
  { id: 'num-ana-retard', schema: { type: 'numSchema', type2: 'retard' }, domaine: DOM, titre: 'Un câble deux fois plus long',
    enonce: 'On envoie une impulsion dans un câble ; elle arrive avec un retard τ. On refait l’expérience avec un câble de même type, mais deux fois plus long.', q: 'Que deviennent le retard et la célérité de l’impulsion ?', options: [
      F('le retard est inchangé, la célérité est doublée', 'La célérité dépend du câble (même type, donc même valeur) et non de sa longueur.'),
      F('le retard est doublé, la célérité est divisée par 2', 'La célérité est une propriété du milieu : elle ne change pas avec la longueur.'),
      F('le retard est divisé par 2, la célérité est inchangée', 'Plus le câble est long, plus l’impulsion met de temps : le retard augmente.'),
      V('le retard est doublé, la célérité est inchangée', 'τ = frac(d|v) : avec d doublé et v constante, τ est doublé.'),
    ] },
];

export const NUM_VAL = [
  P({ id: 'num-val-octet', schema: { type: 'numSchema', type2: 'debit' }, domaine: DOM, niveau: 2, titre: 'Un transfert trop rapide', plausible: false,
    enonce: 'Un élève veut transférer un fichier de 120 Mo avec un débit de 40 Mbit/s. Il calcule frac(120|40) = 3,0 s et conclut que le transfert dure trois secondes.',
    reperes: [['Taille du fichier', '120 Mo'], ['Débit', '40 Mbit/s'], ['Calcul de l’élève', 'frac(120|40)'], ['Durée annoncée', '3,0 s']],
    ver: 'Le fichier se mesure en octets (Mo) et le débit en bits par seconde : il faut convertir 120 Mo = 960 Mbit, puis frac(960|40) = 24 s.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a divisé la taille par le débit au lieu de multiplier', 'Une durée est bien un quotient : frac(taille|débit). L’opération est la bonne.'),
      V('il a oublié que 1 octet = 8 bits', 'Il compare des Mo et des Mbit/s : la taille doit d’abord être convertie en bits (× 8).'),
      F('il a utilisé le mauvais préfixe pour le Mo', 'Le préfixe méga (10⁶) est correct : l’écart vient de la conversion octet - bit.'),
    ] }),
  P({ id: 'num-val-celerite', schema: { type: 'numSchema', type2: 'retard' }, domaine: DOM, niveau: 2, titre: 'Une célérité très faible', plausible: false,
    enonce: 'Dans un câble de 150 m, une impulsion arrive avec un retard de 0,75 µs. Un élève calcule v = frac(150|0,75) = 2,0 × 10² m/s et conclut que l’impulsion se propage à 200 m/s.',
    reperes: [['Longueur du câble', '150 m'], ['Retard', '0,75 µs'], ['Calcul de l’élève', 'frac(150|0,75)'], ['Célérité annoncée', '2,0 × 10² m/s']],
    ver: 'Le retard doit être exprimé en secondes : 0,75 µs = 0,75 × 10⁻⁶ s, d’où v = frac(150|0,75 × 10⁻⁶) = 2,0 × 10⁸ m/s, soit environ les deux tiers de c, ce qui est plausible pour un câble.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a divisé la durée par la longueur au lieu de la longueur par la durée', 'Il a bien fait v = frac(d|τ) : la formule est correcte.'),
      F('il a oublié que la célérité dans un câble est toujours égale à c', 'Dans un câble, v est inférieure à c (environ 2 × 10⁸ m/s) : elle n’est pas égale à c.'),
      V('il a oublié de convertir les microsecondes en secondes', 'τ = 0,75 µs = 0,75 × 10⁻⁶ s : sans cette conversion, v est un million de fois trop petite.'),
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
    id: 'num-sapp-debit', schema: () => ({ type: 'numSchema', type2: 'debit' }), domaine: DOM, titre: 'Durée d’un transfert et nombre de bits', noms: ['Durée du transfert', 'Nombre de bits du fichier'],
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
    id: 'num-sapp-retard', schema: () => ({ type: 'numSchema', type2: 'retard' }), domaine: DOM, titre: 'Célérité d’une impulsion et comparaison avec c', noms: ['Célérité de l’impulsion', 'Rapport v / c'],
    gen: () => { const v = tire([1.9, 2.0, 2.1, 2.2, 2.3]), d = tire([90, 130, 170, 220, 280]), tau = d / (v * 1e8) * 1e6; return { v, d, tau, U: tire([3.0, 4.0, 5.0]), r: v / 3.00 }; },
    build: epure((p, q) => {
      const tokens = {
        d: tok(`${p.d} m`, 'Longueur du câble', p.d, 'm'), tau: tok(`${nbr(p.tau, 2)} µs`, 'Retard de l’impulsion', p.tau, 'µs'),
        U: tok(`${nbr(p.U, 1)} V`, 'Amplitude de l’impulsion', p.U, 'V'), c: tok('3,00 × 10⁸ m/s', 'Célérité de la lumière dans le vide', 3.0, '10⁸ m/s'),
      };
      return q === 0
        ? { tokens, derivees: ['v = frac(d|τ)'], texte: ['Une impulsion de ', T('U'), ' d’amplitude est envoyée dans un câble de ', T('d'), '. Elle arrive à l’autre extrémité avec un retard de ', T('tau'), '. La célérité de la lumière dans le vide est ', T('c'), '. Quelle est la célérité de l’impulsion dans le câble ?'], utiles: ['d', 'tau'],
          raisons: { U: 'L’amplitude de l’impulsion n’intervient pas dans la célérité.', c: 'La célérité de la lumière sert à comparer, pas à calculer la célérité dans le câble.' }, cherche: { bonne: 'La célérité de l’impulsion dans le câble', faux: ['Le retard de l’impulsion', 'La longueur du câble', 'L’atténuation du câble'] }, manque: null, solution: { txt: 'frac(d|τ)', val: p.v, u: '10⁸ m/s' } }
        : { tokens, derivees: ['v = frac(d|τ)', 'frac(v|c)'], texte: ['Une impulsion de ', T('U'), ' d’amplitude est envoyée dans un câble de ', T('d'), '. Elle arrive à l’autre extrémité avec un retard de ', T('tau'), '. La célérité de la lumière dans le vide est ', T('c'), '. Quelle fraction de c l’impulsion atteint-elle dans le câble ?'], utiles: ['d', 'tau', 'c'],
          raisons: { U: 'L’amplitude de l’impulsion n’intervient pas dans la célérité.' }, cherche: { bonne: 'Le rapport entre la célérité dans le câble et c', faux: ['La célérité dans le câble en m/s', 'Le retard de l’impulsion', 'La longueur d’onde du signal'] }, manque: null, solution: { txt: 'frac(d|τ × c)', val: p.r, u: '' } };
    }),
  },
];
