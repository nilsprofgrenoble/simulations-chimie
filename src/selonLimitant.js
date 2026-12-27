// ====================================================
//  « SELON VOUS », troisième série : « les réactifs disparaissent tous » (2GT, 1G). Trois transformations totales : H₂ et O₂ (deux gaz),
//  fer et acide (un solide, une solution), calcaire ajouté quand l'acide est épuisé.
//  n0 : jetons de départ des deux réactifs (un jeton = une même quantité de matière) ; ajout : jetons ajoutés à la date `change` ;
//  reste (dans chaque schéma) : jetons encore là à la fin. debuts : date à laquelle l'équation se réalise la 1re, la 2e, la 3e fois.
//  Deux idées viennent de Gauchon et Méheut (2007) : tout disparaît ; un seul réactif, « actif », n'est pas consommé.
//  Mécanique commune : selonModele.js. Dessins : SelonLimitant.jsx.
// ====================================================
const eq = s => s.replace(/ /g, '\u00a0');
const TOUT = { nom: 'Les réactifs disparaissent toujours ensemble.', marche: 'C’est vrai quand ils sont mélangés exactement dans les proportions de l’équation.' };
const PETIT = { nom: 'Le réactif le moins abondant s’épuise en premier.', marche: 'C’est vrai quand l’équation demande autant de l’un que de l’autre.' };
const ACTIF = { nom: 'L’acide attaque sans s’user.', marche: 'Avec beaucoup d’acide et peu de solide, il reste bien de l’acide à la fin.' };

export const LIMITANT = [
  { cle: 'selon-limitant-eau-doigt', type: 'selon', serie: 'limitant', niveaux: ['2GT', '1G'], nom: '1. Dihydrogène et dioxygène', objet: 'gaz', duree: 5, debuts: [0.4, 1.7, 3], jeton: '1 mol',
    enonce: 'On mélange 4 mol de H₂ et 3 mol de O₂. Une étincelle déclenche la réaction. La transformation est totale.',
    equation: eq('2 H₂ + O₂ → 2 H₂O'), reactifs: [{ f: 'H₂', c: 2 }, { f: 'O₂', c: 1 }], produits: [{ f: 'H₂O', c: 2 }], n0: [4, 3],
    question: 'Que reste-t-il avec l’eau formée ?', vrai: 'La vraie transformation', note: 'En vert, ce qui s’est formé. En dessous, ce qui reste des réactifs.',
    options: [
      { reste: [0, 0], idee: 'tout', suivi: true, nom: 'aucun réactif', vu: 'Pour utiliser les 3 mol de O₂, il faudrait 6 mol de H₂. Il en manque 2.' },
      { reste: [0, 1], ok: true, nom: 'du dioxygène O₂', vu: 'Les 4 mol de H₂ réagissent avec 2 mol de O₂. Il reste 1 mol de O₂.' },
      { reste: [1, 0], idee: 'petit', nom: 'du dihydrogène H₂', vu: 'Pour utiliser les 3 mol de O₂, il faudrait 6 mol de H₂. Il n’y en a pas assez : c’est H₂ qui s’épuise.' },
    ],
    raisons: [
      { txt: 'Deux réactifs qui réagissent disparaissent tous les deux.', idee: 'tout' },
      { txt: 'O₂ fait brûler H₂, mais il n’est pas consommé.', idee: 'actif' },
      { txt: 'Il y a moins de O₂ que de H₂ : O₂ s’épuise.', idee: 'petit' },
      { txt: 'Il faut 2 H₂ pour 1 O₂ : H₂ s’épuise.', ok: true },
    ],
    idees: {
      tout: { ...TOUT, echoue: 'Ici, il faudrait 6 mol de H₂ pour 3 mol de O₂. Il n’y en a que 4 : une partie de O₂ ne peut pas réagir.' },
      petit: { ...PETIT, echoue: 'Ici, il faut deux fois plus de H₂ que de O₂. C’est H₂ qui s’épuise, alors qu’il y en a plus au départ.' },
      actif: { nom: 'Le dioxygène fait brûler sans être consommé.', marche: 'Dans l’air, il y a beaucoup de dioxygène : on ne le voit pas diminuer.', echoue: 'O₂ est un réactif : 2 mol ont réagi. S’il en reste, c’est qu’il y en avait trop au départ.' },
    },
    garder: 'Les réactifs réagissent dans les proportions de l’équation. Celui qui s’épuise le premier arrête la transformation : c’est le réactif limitant.',
    debat: 'Combien de H₂ faudrait-il pour qu’il ne reste rien ?', reponse: '6 mol, deux fois plus que de O₂ : ce sont les proportions de l’équation.' },

  { cle: 'selon-limitant-fer-doigt', type: 'selon', serie: 'limitant', niveaux: ['2GT', '1G'], nom: '2. Le fer dans l’acide', objet: 'becher', duree: 5, debuts: [0.4, 1.7, 3], jeton: '1 mol',
    enonce: 'On plonge 3 mol de fer dans une solution d’acide chlorhydrique qui contient 4 mol d’ions H⁺. La transformation est totale.',
    equation: eq('Fe + 2 H⁺ → Fe²⁺ + H₂'), reactifs: [{ f: 'Fe', c: 1 }, { f: 'H⁺', c: 2 }], produits: [{ f: 'Fe²⁺', c: 1 }, { f: 'H₂', c: 1 }], n0: [3, 4],
    question: 'Que reste-t-il des réactifs à la fin ?', vrai: 'La vraie transformation', note: 'En vert, ce qui s’est formé. En dessous, ce qui reste des réactifs.',
    options: [
      { reste: [0, 0], idee: 'tout', suivi: true, nom: 'aucun réactif', vu: 'Pour utiliser les 3 mol de fer, il faudrait 6 mol de H⁺. Il en manque 2.' },
      { reste: [0, 1], idee: 'actif', aussi: ['petit'], nom: 'des ions H⁺', vu: 'Pour utiliser les 3 mol de fer, il faudrait 6 mol de H⁺. Il n’y en a pas assez : ce sont les ions H⁺ qui s’épuisent.' },
      { reste: [1, 0], ok: true, nom: 'du fer', vu: 'Les 4 mol de H⁺ réagissent avec 2 mol de fer. Il reste 1 mol de fer.' },
    ],
    raisons: [
      { txt: 'L’acide attaque le fer, mais il ne s’use pas.', idee: 'actif' },
      { txt: 'Il faut 2 H⁺ pour 1 Fe : les ions H⁺ s’épuisent.', ok: true },
      { txt: 'Deux réactifs qui réagissent disparaissent tous les deux.', idee: 'tout' },
      { txt: 'Il y a moins de fer que de H⁺ : le fer s’épuise.', idee: 'petit' },
    ],
    idees: {
      tout: { ...TOUT, echoue: 'Ici, il faudrait 6 mol de H⁺ pour 3 mol de fer. Il n’y en a que 4 : une partie du fer ne peut pas réagir.' },
      petit: { ...PETIT, echoue: 'Ici, il faut deux fois plus de H⁺ que de fer. Ce sont les ions H⁺ qui s’épuisent, alors qu’il y en a plus au départ.' },
      actif: { ...ACTIF, echoue: 'Les ions H⁺ sont consommés : ils deviennent du dihydrogène H₂. Ici, ils s’épuisent avant le fer.' },
    },
    garder: 'Le réactif limitant n’est pas toujours celui dont la quantité est la plus petite : il faut regarder les proportions de l’équation.',
    debat: 'Que faudrait-il ajouter pour faire disparaître le reste de fer ?', reponse: 'De l’acide : encore 2 mol d’ions H⁺ pour la dernière mole de fer.' },

  { cle: 'selon-limitant-calcaire-doigt', type: 'selon', serie: 'limitant', niveaux: ['2GT', '1G'], nom: '3. Encore du calcaire (quelques semaines plus tard)', objet: 'ballon', duree: 5, change: 2, debuts: [0.4, 2.7, 3.7], jeton: 'une même quantité de matière',
    enonce: 'De l’acide chlorhydrique réagit avec du calcaire. Le gaz formé, CO₂, gonfle un ballon. Quand les bulles s’arrêtent, il reste du calcaire. On ajoute alors un morceau de calcaire.',
    equation: eq('CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O'), reactifs: [{ f: 'CaCO₃', c: 1 }, { f: 'H⁺', c: 2 }], produits: [{ f: 'Ca²⁺', c: 1 }, { f: 'CO₂', c: 1 }, { f: 'H₂O', c: 1 }], n0: [2, 2], ajout: [1, 0],
    question: 'Que se passe-t-il après cet ajout ?', vrai: 'La vraie transformation', note: 'Regarde la taille du ballon et le calcaire au fond.',
    options: [
      { reste: [2, 0], ok: true, mots: ['ballon : pareil', 'calcaire : il en', 'reste plus'], nom: 'le ballon ne change pas', vu: 'Il n’y a plus d’ions H⁺. Le calcaire ajouté ne réagit pas : le ballon ne change pas.' },
      { reste: [0, 0], idee: 'plus', aussi: ['tout'], suivi: true, mots: ['ballon : plus gros', 'calcaire : tout', 'a disparu'], nom: 'le ballon grossit, tout le calcaire disparaît', vu: 'Pour faire disparaître tout le calcaire, il faudrait encore des ions H⁺. Il n’y en a plus.' },
      { reste: [1, 0], idee: 'actif', mots: ['ballon : plus gros', 'calcaire : il en', 'reste autant'], nom: 'le ballon grossit, il reste autant de calcaire', vu: 'Pour que le ballon grossisse, il faudrait encore des ions H⁺. Il n’y en a plus.' },
    ],
    raisons: [
      { txt: 'Un réactif ajouté finit toujours par disparaître.', idee: 'tout' },
      { txt: 'Il restait du calcaire : il n’y a donc plus d’acide.', ok: true },
      { txt: 'L’acide attaque tout le calcaire qu’on lui donne.', idee: 'actif' },
      { txt: 'Plus il y a de réactif, plus il se forme de gaz.', idee: 'plus' },
    ],
    idees: {
      plus: { nom: 'Plus de réactif donne plus de produit.', marche: 'C’est vrai tant que l’autre réactif ne manque pas.', echoue: 'Ici, les ions H⁺ sont épuisés. Le calcaire ajouté n’a plus rien avec quoi réagir.' },
      tout: { ...TOUT, echoue: 'Ici, les ions H⁺ sont épuisés. Le calcaire ajouté n’a plus rien avec quoi réagir.' },
      actif: { ...ACTIF, echoue: 'Les ions H⁺ sont consommés. Le calcaire qui restait le montre : s’il y avait encore de l’acide, les bulles continueraient.' },
    },
    garder: 'Quand le réactif limitant est épuisé, la transformation s’arrête. Ajouter de l’autre réactif ne forme pas plus de produit.',
    debat: 'Qu’ajouter pour que le ballon grossisse encore ?', reponse: 'De l’acide : c’est le réactif limitant, celui qui manque.' },
];

/** Ce que demande un schéma : fois, nombre de fois où l'équation doit se réaliser ; manque, jetons qui font défaut pour chaque réactif. */
export function besoin(a, o) {
  const uses = a.reactifs.map((_, i) => a.n0[i] + (a.ajout?.[i] || 0) - o.reste[i]), fois = Math.max(...a.reactifs.map((r, i) => Math.ceil(uses[i] / r.c)));
  return { uses, fois, manque: a.reactifs.map((r, i) => fois * r.c - uses[i]) };
}
/** Les jetons, rangés : lot (n° de la réalisation de l'équation où il sert, -1 s'il reste), absent (il n'existe pas : c'est ce qui manque), ajoute. */
export function jetons(a, o) {
  const { uses, fois } = besoin(a, o), l = [];
  a.reactifs.forEach((r, i) => {
    const n = a.n0[i] + (a.ajout?.[i] || 0);
    for (let k = 0; k < n; k++) l.push({ i, k, lot: k < uses[i] ? Math.floor(k / r.c) : -1, place: k % r.c, ajoute: k >= a.n0[i] });
    for (let k = uses[i]; k < fois * r.c; k++) l.push({ i, k, lot: Math.floor(k / r.c), place: k % r.c, absent: true });
  });
  return l;
}
