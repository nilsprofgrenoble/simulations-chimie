// ====================================================
//  « SELON VOUS », quatrième série : l'équilibre chimique (TG, TSTL), sur l'estérification acide + alcool ⇌ ester + eau, K = 4,0.
//  Compositions en mol : [acide, alcool, ester, eau]. depart : composition initiale ; avant : composition juste avant l'ajout (situation 2) ;
//  fin (dans chaque schéma) : la composition finale proposée. L'écran part de cette composition et montre ce qu'elle deviendrait.
//  Idées : une réaction va toujours au bout ; à l'équilibre, tout est égal (48 % de 63 élèves anglais, 25 % de 16 en terminale scientifique,
//  étude publiée dans New Directions in the Teaching of Physical Sciences) ; à l'équilibre, tout s'arrête ; une équation ne va que dans un sens.
//  Mécanique commune : selonModele.js. Dessins : SelonEquilibre.jsx.
// ====================================================
export const K = 4, NOMS = ['acide', 'alcool', 'ester', 'eau'];
const VIT = 0.55;       // réglage du temps à l'écran (s⁻¹·mol⁻¹), sans valeur chimique
export const vitesses = ([a, b, c, d]) => [VIT * K * a * b, VIT * c * d];
export const quotient = ([a, b, c, d]) => (a * b === 0 ? Infinity : c * d / (a * b));
const avance = ([a, b, c, d], x) => [a - x, b - x, c + x, d + x];
/** Composition à la date t en partant de n. */
export function evolue(n, t) {
  const pas = Math.ceil(t / 0.02), dt = pas ? t / pas : 0; let c = n;
  for (let i = 0; i < pas; i++) { const [v, w] = vitesses(c), m = avance(c, (v - w) * dt / 2), [V, W] = vitesses(m); c = avance(c, (V - W) * dt); }
  return c;
}
/** Composition à l'équilibre. */
export function equilibre(n) {
  let bas = -Math.min(n[2], n[3]), haut = Math.min(n[0], n[1]);
  for (let i = 0; i < 80; i++) { const m = (bas + haut) / 2, [a, b, c, d] = avance(n, m); if (c * d < K * a * b) bas = m; else haut = m; }
  return avance(n, (bas + haut) / 2);
}
const r2 = v => Math.round(v * 100) / 100;
const EQ = [0.2, 0.2, 0.4, 0.4], AJOUT = [0.5, 0.2, 0.4, 0.4];

const TOTAL = { nom: 'Une réaction va toujours jusqu’au bout.', marche: 'C’est vrai pour une transformation totale, comme une combustion.' };
const EGAL = { nom: 'À l’équilibre, les quantités sont égales.', marche: 'Il y a bien une égalité à l’équilibre : celle des vitesses des deux réactions opposées.' };
const ARRET = { nom: 'À l’équilibre, plus rien ne réagit.', marche: 'À notre échelle, c’est ce qu’on voit : la composition ne change plus.' };
const base = { type: 'selon', serie: 'equilibre', niveaux: ['TG', 'TSTL'], objet: 'flacon', duree: 6, equation: 'acide + alcool ⇌ ester + eau'.replace(/ /g, '\u00a0'), vrai: 'La vraie transformation', note: 'Pointillés : la composition au départ.' };

export const EQUILIBRE = [
  { ...base, cle: 'selon-equilibre-ester-doigt', nom: '1. L’estérification', depart: [0.6, 0.6, 0, 0],
    enonce: 'On mélange 0,60 mol d’acide éthanoïque et 0,60 mol d’éthanol. On attend que la composition ne change plus. La constante d’équilibre vaut K = 4,0.',
    question: 'Quelle est la composition finale ?',
    options: [
      { fin: [0, 0, 0.6, 0.6], idee: 'total', suivi: true, nom: 'seulement de l’ester et de l’eau', vu: 'Un mélange d’ester et d’eau seuls évoluerait : ils réagiraient ensemble et redonneraient de l’acide et de l’alcool.' },
      { fin: [0.3, 0.3, 0.3, 0.3], idee: 'egal', nom: 'autant de chaque espèce', vu: 'Avec des quantités égales, Qr = 1 : c’est plus petit que K. La réaction directe l’emporterait encore.' },
      { fin: EQ, ok: true, nom: 'les quatre espèces, avec plus de produits', vu: 'Qr = K : les deux réactions ont la même vitesse. La composition ne change plus.' },
    ],
    raisons: [
      { txt: 'Au bout d’un moment, tous les réactifs ont réagi.', idee: 'total' },
      { txt: 'Les deux réactions opposées ont alors la même vitesse.', ok: true },
      { txt: 'À l’équilibre, il y a autant de réactifs que de produits.', idee: 'egal' },
      { txt: 'À l’équilibre, les réactions se sont arrêtées.', idee: 'arret' },
    ],
    idees: {
      total: { ...TOTAL, echoue: 'Ici, dès qu’il y a de l’ester et de l’eau, ils réagissent ensemble. La réaction inverse redonne de l’acide et de l’alcool.' },
      egal: { ...EGAL, echoue: 'Ce sont les vitesses qui deviennent égales, pas les quantités. La composition dépend de K.' },
      arret: { ...ARRET, echoue: 'Les deux réactions continuent, à la même vitesse. Ce que l’une forme, l’autre le consomme.' },
    },
    garder: 'À l’équilibre, tous les réactifs et tous les produits sont présents. Les deux réactions opposées continuent, à la même vitesse : l’équilibre est dynamique.',
    debat: 'Comment prouver qu’il reste des réactifs dans le flacon ?', reponse: 'En ajoutant de l’acide : si de l’ester se forme encore, c’est qu’il restait de l’alcool.' },

  { ...base, cle: 'selon-equilibre-ajout-doigt', nom: '2. On ajoute de l’acide', depart: AJOUT, avant: EQ, note: 'Pointillés : la composition juste après l’ajout.',
    enonce: 'Le mélange précédent est à l’équilibre. On ajoute 0,30 mol d’acide éthanoïque.',
    question: 'Quelle est la nouvelle composition finale ?',
    options: [
      { fin: equilibre(AJOUT).map(r2), ok: true, nom: 'un peu plus d’ester, il reste de l’alcool', vu: 'Qr est redevenu égal à K. Il s’est formé un peu plus d’ester, et il reste de l’alcool.' },
      { fin: AJOUT, idee: 'arret', nom: 'rien n’a réagi', vu: 'Après l’ajout, Qr est plus petit que K. Le mélange ne peut pas rester ainsi : la réaction directe l’emporte.' },
      { fin: [0.3, 0, 0.6, 0.6], idee: 'total', suivi: true, nom: 'tout l’alcool a disparu', vu: 'Sans alcool, seule la réaction inverse aurait lieu : elle en formerait de nouveau.' },
    ],
    raisons: [
      { txt: 'Le système était à l’équilibre : tout était fini.', idee: 'arret' },
      { txt: 'Avec assez d’acide, tout l’alcool réagit.', idee: 'total' },
      { txt: 'Les quantités doivent redevenir égales.', idee: 'egal' },
      { txt: 'Qr est devenu plus petit que K.', ok: true },
    ],
    idees: {
      total: { ...TOTAL, echoue: 'Ici, l’ajout consomme une partie de l’alcool. Il en reste, car la réaction inverse en forme toujours.' },
      egal: { ...EGAL, echoue: 'Ce sont les vitesses qui redeviennent égales, pas les quantités.' },
      arret: { ...ARRET, echoue: 'Les deux réactions continuaient. L’ajout d’acide accélère la réaction directe : elle l’emporte, jusqu’à un nouvel équilibre.' },
    },
    garder: 'Un ajout de réactif rend Qr plus petit que K : le système évolue dans le sens direct, jusqu’à ce que Qr soit de nouveau égal à K.',
    debat: 'La valeur de K a-t-elle changé après l’ajout ?', reponse: 'Non : K ne dépend que de la température. C’est Qr qui a changé.' },

  { ...base, cle: 'selon-equilibre-inverse-doigt', nom: '3. En partant des produits (quelques semaines plus tard)', depart: [0, 0, 0.6, 0.6],
    enonce: 'On mélange cette fois 0,60 mol d’ester et 0,60 mol d’eau, sans acide ni alcool. La constante d’équilibre vaut toujours K = 4,0.',
    question: 'Quelle est la composition finale ?',
    options: [
      { fin: [0, 0, 0.6, 0.6], idee: 'sens', nom: 'rien n’a réagi', vu: 'Ce mélange ne peut pas rester ainsi : l’ester et l’eau réagissent ensemble.' },
      { fin: EQ, ok: true, nom: 'les quatre espèces, avec plus d’ester et d’eau', vu: 'C’est la même composition qu’en partant de l’acide et de l’alcool : Qr = K.' },
      { fin: [0.6, 0.6, 0, 0], idee: 'total', suivi: true, nom: 'seulement de l’acide et de l’alcool', vu: 'L’acide et l’alcool seuls réagiraient ensemble : ils redonneraient de l’ester et de l’eau.' },
    ],
    raisons: [
      { txt: 'Qr est plus grand que K au départ.', ok: true },
      { txt: 'L’ester et l’eau sont des produits : ils ne réagissent pas.', idee: 'sens' },
      { txt: 'La réaction inverse va jusqu’au bout.', idee: 'total' },
      { txt: 'À l’équilibre, il y a autant de chaque espèce.', idee: 'egal' },
    ],
    idees: {
      total: { ...TOTAL, echoue: 'Ici, dès qu’il se forme de l’acide et de l’alcool, ils réagissent ensemble. La réaction directe redonne de l’ester et de l’eau.' },
      sens: { nom: 'Une équation ne se lit que de gauche à droite.', marche: 'C’est vrai quand la transformation est totale, avec une flèche simple.', echoue: 'La double flèche dit que les deux réactions sont possibles. L’ester et l’eau redonnent de l’acide et de l’alcool.' },
      egal: { ...EGAL, echoue: 'Ce sont les vitesses qui deviennent égales, pas les quantités.' },
    },
    garder: 'On arrive au même équilibre en partant des réactifs ou des produits. Si Qr est plus grand que K, le système évolue dans le sens inverse.',
    debat: 'Pourquoi obtient-on la même composition que la première fois ?', reponse: 'Les mêmes atomes sont présents, en mêmes quantités, et K est la même.' },
];
