// Exercices ANA, VAL et S'APP de la simulation 417 « Voir les couleurs » (première STL, SPCL, Image). Préfixe : coul1-.
// Capacités visées (jamais affichées) : rôle des cônes et des bâtonnets ; vision des couleurs et daltonisme ; synthèse additive et composantes (R, V, B) ;
// couleur perçue d'un objet ; filtres et lumière colorée ; synthèse soustractive (imprimante, peinture).
// Situations propres au site : aucune situation des documents Moodle de la séquence 4 (liste interdite : claude/plan_1STL_image.md).
export const COUL1_DOM = 'Voir les couleurs';
const DOM = COUL1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const COUL1_ANA = [
  { id: 'coul1-ana-eclairage', domaine: DOM, titre: 'Un poivron sous une lampe colorée',
    enonce: 'Un poivron vert, éclairé en lumière blanche, diffuse le vert et absorbe le rouge et le bleu. Dans une vitrine, on l’éclaire avec une lampe magenta (rouge + bleu).', q: 'De quelle couleur paraît-il ?', options: [
      F('vert, comme en plein jour', 'La lampe n’envoie pas de vert : il n’y a pas de vert à diffuser.'),
      V('noir', 'Il absorbe le rouge et le bleu, les seules lumières reçues : il ne diffuse rien.'),
      F('magenta, la couleur de la lampe', 'Il faudrait qu’il diffuse le rouge et le bleu, or il les absorbe.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il ne diffuse que le vert, absent de cette lampe', 'Un objet ne peut diffuser que ce qu’il reçoit.'),
      F('la lampe magenta transforme le vert en noir', 'Une lampe ne transforme pas les couleurs : elle envoie certaines lumières.'),
      F('un objet garde toujours sa couleur de plein jour', 'La couleur perçue dépend de la lumière reçue.'),
    ] } },
  { id: 'coul1-ana-filtre', domaine: DOM, titre: 'Un filtre jaune devant un projecteur bleu',
    enonce: 'Un filtre jaune transmet le rouge et le vert et absorbe le bleu. On le place devant un projecteur qui envoie une lumière bleue sur un mur blanc.', q: 'Que voit-on sur le mur ?', options: [
      F('une tache jaune pâle, assez lumineuse', 'Le jaune vient du rouge et du vert, que le projecteur n’envoie pas.'),
      F('une tache verte, plus sombre que le bleu', 'Le filtre absorbe le bleu ; il ne crée pas de vert.'),
      V('rien : le mur reste noir', 'Le filtre absorbe le bleu, la seule lumière envoyée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un filtre ajoute sa couleur à la lumière', 'Un filtre ne fait que retirer de la lumière : il n’en ajoute jamais.'),
      V('il absorbe la seule lumière reçue', 'Un filtre jaune absorbe le bleu.'),
      F('le bleu et le jaune donnent du vert', 'Ce serait un mélange de peintures, pas une lumière à travers un filtre.'),
    ] } },
  { id: 'coul1-ana-encres', domaine: DOM, titre: 'Imprimer du bleu',
    enonce: 'Une imprimante n’a que des encres cyan (absorbe le rouge), magenta (absorbe le vert) et jaune (absorbe le bleu), sur du papier blanc.', q: 'Quelles encres superpose-t-elle pour imprimer du bleu ?', options: [
      V('cyan et magenta', 'Le rouge et le vert sont absorbés : le papier ne renvoie que le bleu.'),
      F('magenta et jaune', 'Ce mélange absorbe le vert et le bleu : il donne du rouge.'),
      F('cyan et jaune', 'Ce mélange absorbe le rouge et le bleu : il donne du vert.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les encres s’ajoutent comme des lumières', 'Les encres retirent de la lumière (synthèse soustractive), elles ne l’ajoutent pas.'),
      F('le bleu est une couleur primaire des encres', 'Les couleurs primaires des encres sont cyan, magenta et jaune.'),
      V('il faut absorber le rouge et le vert', 'Seul le bleu reste alors diffusé par le papier.'),
    ] } },
  { id: 'coul1-ana-daltonien', domaine: DOM, titre: 'Un voyant qui change de couleur',
    enonce: 'Le voyant d’un chargeur passe du rouge au vert quand la batterie est pleine (pour un œil normal, sa luminosité ne change pas). Une personne n’a pas de cônes L (protanopie) ; ses cônes S sont presque insensibles à ces deux lumières.', q: 'Que remarque-t-elle quand le voyant change ?', options: [
      F('il passe nettement du rouge au vert', 'Il lui manque un des deux cônes qui permettent de comparer rouge et vert.'),
      V('la même teinte, seul l’éclat change', 'Avec les seuls cônes M, rouge et vert ne diffèrent que par l’intensité de la stimulation : le rouge lui paraît plus sombre.'),
      F('il s’éteint complètement, puis se rallume', 'Les cônes M réagissent aux deux lumières : le voyant reste visible.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un seul cône réagit : il ne compare plus rien', 'Une couleur se distingue en comparant les stimulations de plusieurs cônes.'),
      F('les bâtonnets prennent le relais des cônes L', 'En plein jour, les bâtonnets sont saturés et ne servent pas.'),
      F('le rouge et le vert ont la même longueur d’onde', 'Leurs longueurs d’onde sont différentes : c’est l’œil qui ne les distingue pas.'),
    ] } },
];

export const COUL1_VAL = [
  P({ id: 'coul1-val-blanc', domaine: DOM, niveau: 1, titre: 'Le blanc d’un écran', plausible: false,
    enonce: 'Un élève affirme : « au microscope, un écran blanc montre des points blancs : chaque pixel émet de la lumière blanche ».',
    reperes: [['Lumières d’un pixel d’écran', 'rouge, verte, bleue']],
    estimation: { q: 'Que devrait-on voir au microscope sur un écran qui affiche du blanc ?', aide: 'Un écran fabrique ses couleurs par synthèse additive.', conclusion: 'On voit les trois petites lumières rouge, verte et bleue allumées : l’œil, de loin, les additionne en blanc.', options: [
      V('des points rouges, verts et bleus allumés', 'Le blanc de l’écran est la somme des trois lumières.'),
      F('des points blancs, plus ou moins brillants', 'Un pixel n’a pas de lumière blanche : il a trois lumières colorées.'),
      F('aucun point allumé', 'Ce serait un écran noir.'),
    ] },
    ver: 'Chaque pixel contient trois petites lumières, rouge, verte et bleue. Allumées ensemble, elles donnent à l’œil la sensation du blanc : ce n’est pas une lumière blanche au sens du physicien (toutes les longueurs d’onde).',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il confond l’effet de loin et les points', 'De loin, l’œil additionne ; de près, on voit les trois lumières.'),
      F('un écran ne peut pas afficher de blanc', 'Il l’affiche, par synthèse additive.'),
      F('il faudrait un spectroscope, pas un microscope', 'Le microscope suffit à voir les trois sortes de points.'),
    ] }),
  P({ id: 'coul1-val-orange', domaine: DOM, niveau: 2, titre: 'Les composantes d’un orange', plausible: true,
    enonce: 'Dans un logiciel de dessin, une élève règle une couleur à (R, V, B) = (100 ; 55 ; 0) % et annonce : « j’obtiens un orange ».',
    reperes: [['Rouge + vert à égalité', 'jaune'], ['Rouge seul', 'rouge']],
    estimation: { q: 'Entre quelles couleurs se trouve un mélange de beaucoup de rouge et d’un peu moins de vert, sans bleu ?', aide: 'Comparez avec rouge seul et rouge + vert à égalité.', options: [
      V('entre le rouge et le jaune', 'Sans vert : rouge ; autant de vert : jaune ; entre les deux : orange.'),
      F('entre le vert et le bleu ciel', 'Il n’y a pas de bleu, et le rouge domine.'),
      F('entre le blanc et le gris', 'Il faudrait les trois lumières à égalité.'),
    ] },
    ver: 'Avec le rouge à fond, un peu plus de la moitié du vert et pas de bleu, on est entre le rouge et le jaune : c’est un orange. L’affirmation est plausible.',
    q2: 'Comment le justifier ?',
    options: [
      F('l’orange est une couleur primaire des écrans', 'Les couleurs primaires des écrans sont rouge, vert et bleu.'),
      V('le vert en moins tire le jaune vers le rouge', 'Moins de vert que de rouge : on passe du jaune à l’orange.'),
      F('le bleu à 0 % donne toujours de l’orange', 'Sans bleu, on peut aussi obtenir rouge, jaune ou vert.'),
    ] }),
  P({ id: 'coul1-val-nuit', domaine: DOM, niveau: 1, titre: 'Des couleurs par une nuit noire', plausible: false,
    enonce: 'Un randonneur raconte : « par une nuit sans lune, j’ai bien vu que la tente de mon ami était rouge et la mienne verte ».',
    reperes: [['Vision de nuit', 'bâtonnets'], ['Types de bâtonnets', 'un seul']],
    estimation: { q: 'Que perçoit-on des couleurs dans la quasi-obscurité ?', aide: 'Quelles cellules fonctionnent quand la lumière est très faible ?', conclusion: 'Avec les seuls bâtonnets, d’un seul type, on ne distingue pas les couleurs : on voit en nuances de gris.', options: [
      F('les couleurs, mais plus sombres', 'Il faudrait des cônes actifs pour comparer les couleurs.'),
      V('presque rien : des nuances de gris', 'Les bâtonnets, d’un seul type, ne comparent pas les couleurs.'),
      F('seulement le rouge et le vert, les plus vifs', 'Aucune couleur n’est privilégiée : les cônes ne fonctionnent pas.'),
    ] },
    ver: 'Dans la quasi-obscurité, seuls les bâtonnets fonctionnent ; comme il n’en existe qu’un type, on ne distingue pas les couleurs. Le randonneur savait sans doute déjà de quelle couleur étaient les tentes.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      F('la nuit, les objets n’ont plus de couleur', 'Les objets n’ont pas changé : c’est l’œil qui ne compare plus.'),
      F('le rouge et le vert sont trop proches', 'Même des couleurs très différentes ne se distinguent pas de nuit.'),
      V('de nuit, seuls les bâtonnets fonctionnent', 'Un seul type de cellule ne permet pas de comparer des couleurs.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// composantes en % vers les nombres de 0 à 255 d'un logiciel (valeur = pourcentage × 255 / 100)
export const COUL1_SAPP = [
  {
    id: 'coul1-sapp-composantes', domaine: DOM, titre: 'Les nombres d’une couleur dans un logiciel', noms: ['Composante rouge', 'Composante verte'],
    gen: () => { const R = tire([100, 80, 60]), Vv = tire([40, 20, 60]), Bb = tire([0, 20]); return { R, V: Vv, B: Bb, nr: Math.round(R * 2.55), nv: Math.round(Vv * 2.55) }; },
    build: epure((p, k) => {
      const tokens = {
        R: tok(`${p.R} %`, 'Intensité de la lumière rouge', p.R, '%'), V: tok(`${p.V} %`, 'Intensité de la lumière verte', p.V, '%'), B: tok(`${p.B} %`, 'Intensité de la lumière bleue', p.B, '%'),
        max: tok('255', 'Plus grand nombre du logiciel (100 %)', 255, ''), diag: tok('15,6 pouces', 'Diagonale de l’écran', 15.6, 'pouces'),
      };
      const raisons = { diag: 'La taille de l’écran ne change pas les composantes d’une couleur.', B: 'La composante bleue n’intervient pas dans ce calcul.' };
      const debut = ['Sur un écran de ', T('diag'), ', une couleur est affichée avec une lumière rouge à ', T('R'), ', une verte à ', T('V'), ' et une bleue à ', T('B'), '. Un logiciel de dessin code chaque composante par un nombre entier de 0 à ', T('max'), '. '];
      return k === 0
        ? { tokens, derivees: ['nombre = frac(pourcentage × 255|100)'], texte: [...debut, 'Quel nombre le logiciel affiche-t-il pour le rouge ?'], utiles: ['R', 'max'], raisons: { ...raisons, V: 'La composante verte ne sert pas pour le rouge.' },
          cherche: { bonne: 'Le nombre de la composante rouge (de 0 à 255)', faux: ['Le pourcentage de rouge', 'Le nombre de la composante verte', 'La couleur obtenue'] }, manque: null, solution: { txt: 'nombre = frac(R × 255|100)', val: p.nr, u: '' } }
        : { tokens, derivees: ['nombre = frac(pourcentage × 255|100)'], texte: [...debut, 'Quel nombre le logiciel affiche-t-il pour le vert ?'], utiles: ['V', 'max'], raisons: { ...raisons, R: 'La composante rouge ne sert pas pour le vert.' },
          cherche: { bonne: 'Le nombre de la composante verte (de 0 à 255)', faux: ['Le pourcentage de vert', 'Le nombre de la composante rouge', 'La couleur obtenue'] }, manque: null, solution: { txt: 'nombre = frac(V × 255|100)', val: p.nv, u: '' } };
    }),
  },
];
