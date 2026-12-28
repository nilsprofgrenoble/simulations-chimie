// ====================================================
//  « CHAQUE ERREUR DIT SON IDÉE » (28 déc. 2026) : des mauvaises réponses de QCM en direct reliées à l'idée qui les produit.
//  L'élève lit, après la correction, une phrase sur SA réponse ; le professeur voit l'idée et le nombre d'élèves, sans nom.
//  Une erreur sans idée claire (étourderie, vocabulaire) n'a pas d'entrée : on ne force rien.
//  La clé est le texte exact de l'énoncé et de la proposition (les propositions sont mélangées à l'ajout) ;
//  le test ideesQcm.test.mjs vérifie que tout correspond à la banque. Rien n'est envoyé au serveur ni changé dans la base.
// ====================================================
export const IDEES = {
  force: { nom: 'Il faut une force pour avancer.', serie: 'force' },
  aucune: { nom: 'Si la vitesse ne change pas, aucune force n’agit.', serie: 'force' },
  grosPlusFort: { nom: 'Le plus gros exerce la plus grande force.' },
  reciproque: { nom: 'On confond les deux forces d’une interaction avec les forces qui se compensent.' },
  vitesseForce: { nom: 'La vitesse va toujours dans le sens de la force.' },
  poidsMasse: { nom: 'Poids et masse, c’est la même chose.' },
  distance: { nom: 'La force diminue comme la distance augmente (et non comme son carré).' },
  usure: { nom: 'Le courant s’use en chemin.', serie: 'courant' },
  pile: { nom: 'La pile donne toujours le même courant.', serie: 'courant' },
  chemin: { nom: 'Le courant ne prend qu’un seul chemin.', serie: 'courant' },
  partage: { nom: 'La tension se partage toujours entre les dipôles.' },
  voltmetre: { nom: 'Le voltmètre se branche comme l’ampèremètre.' },
};

const E = (enonce, faux) => ({ enonce, faux });
export const ERREURS = {
  'g2f-recip': E('La Lune agit sur la Terre avec une force…', {
    'plus petite que F': ['grosPlusFort', 'La Terre est plus massive, mais les deux forces ont la même valeur.'],
    'nulle': ['grosPlusFort', 'La Lune est aussi attirée : sans cela, elle ne tournerait pas autour de la Terre.'],
  }),
  'g2f-raquette': E('La force de la balle sur la raquette a…', {
    'une valeur plus petite': ['grosPlusFort', 'La raquette est plus lourde, mais elle reçoit une force de même valeur. C’est la balle, légère, qui change le plus de vitesse.'],
    'une valeur plus grande': ['grosPlusFort', 'La balle va vite, mais les deux forces d’une interaction ont toujours la même valeur.'],
    'une valeur nulle': ['grosPlusFort', 'La balle touche la raquette : elle agit aussi sur elle. On le sent dans la main.'],
  }),
  'g2f-livre': E('Livre immobile : que représente la flèche B ?', {
    'La force exercée par le livre sur la Terre': ['reciproque', 'Cette force s’exerce sur la Terre, pas sur le livre. Les forces dessinées ici agissent toutes sur le livre.'],
  }),
  'g2f-inertie1': E('Que peut-on dire des forces sur la voiture ?', {
    'la force motrice l’emporte': ['force', 'Il faut bien un moteur, pour compenser les frottements. Mais si la force motrice l’emportait, la voiture accélérerait.'],
    'il n’y a aucune force': ['aucune', 'La voiture subit son poids, la réaction de la route, le moteur et les frottements. Elles se compensent : la vitesse ne change pas.'],
  }),
  'g2f-inertie2': E('Que fait ce palet ?', {
    'il ralentit puis s’arrête': ['force', 'Sur une table ordinaire, oui : les frottements le freinent. Ici, il n’y en a pas, donc rien ne le ralentit.'],
    'il accélère sans cesse': ['force', 'Pour accélérer, il faudrait une force vers l’avant. Quel objet l’exercerait ? Plus personne ne le pousse.'],
    'il s’arrête aussitôt': ['force', 'On croit qu’il faut pousser pour avancer. Sans frottement, rien ne l’arrête : il garde sa vitesse.'],
  }),
  'g2f-contraposee': E('Les forces sur un objet ne se compensent pas, donc…', {
    'son vecteur vitesse est constant': ['force', 'Une force non compensée n’entretient pas la vitesse : elle la change.'],
  }),
  'ql-g2f-poids': E('De la Terre à la Lune, masse et poids…', {
    'les deux diminuent': ['poidsMasse', 'Le poids diminue, pas la masse : tu es fait de la même quantité de matière.'],
    'masse plus petite, poids inchangé': ['poidsMasse', 'C’est l’inverse : la masse ne change pas, le poids dépend de l’astre.'],
    'aucun ne change': ['poidsMasse', 'La masse ne change pas, mais la Lune attire six fois moins : le poids diminue.'],
  }),
  'g2f-grav-dist': E('Distance doublée : la force gravitationnelle est…', {
    'divisée par 2': ['distance', 'La distance est au carré dans la formule : 2² = 4.'],
  }),
  'ql-g2v-dir': E('La direction du vecteur vitesse est celle…', {
    'de la force exercée': ['vitesseForce', 'Une balle qui monte va vers le haut, alors que la force (le poids) est vers le bas.'],
  }),
  'g2k-noeud2': E('Dans le circuit, les lampes L₁ et L₂ sont identiques. Que peut-on dire de I₁ et I₂ ?', {
    'I₁ = I₂ = I (courant total)': ['pile', 'Au nœud, le courant I se partage entre les deux branches : I = I₁ + I₂.'],
    'I₁ = 2 I₂ : L₁ brille plus': ['usure', 'La position d’une branche ne compte pas : deux lampes identiques reçoivent la même intensité.'],
    'I₁ = 0 : seule L₂ brille': ['chemin', 'Le courant emprunte toutes les branches fermées, pas seulement une.'],
  }),
  'g2k-serie-i': E('En série, l’intensité est…', {
    'plus grande près du générateur': ['usure', 'Le courant ne s’épuise pas en route : l’intensité est la même partout.'],
    'nulle dans le dernier dipôle': ['usure', 'Si elle était nulle, le dernier dipôle ne fonctionnerait pas. La boucle est traversée par la même intensité.'],
    'différente dans chaque dipôle': ['usure', 'Ce qui entre dans un dipôle en ressort : l’intensité est la même dans toute la boucle.'],
  }),
  'g2k-deriv-u': E('Deux lampes sont montées en dérivation aux bornes d’un générateur de 6,0 V. Quelle tension a-t-on aux bornes de chaque lampe ?', {
    '3,0 V pour chacune': ['partage', 'La tension se partage en série. En dérivation, chaque lampe est aux bornes du générateur.'],
  }),
  'g2k-volt': E('Comment branche-t-on un voltmètre ?', {
    'en série avec le dipôle': ['voltmetre', 'C’est l’ampèremètre qui se met en série. Le voltmètre se met aux bornes du dipôle.'],
  }),
  'g2k-ohm-u2': E('À résistance constante, la tension double. L’intensité…', {
    'ne change pas': ['pile', 'L’intensité n’est pas fixée par la pile : I = U / R. Si U double, I double.'],
  }),
  'g2k-ctn': E('À tension constante, quand la température augmente…', {
    'l’intensité ne change pas': ['pile', 'La résistance de la CTN diminue quand elle chauffe, donc l’intensité augmente.'],
  }),
};

const INDEX = new Map(Object.values(ERREURS).map(e => [e.enonce, e.faux]));
// L'idée derrière la proposition d'indice i d'une question de séance (ou null)
export function erreurDe(q, i) {
  if (!q || q.type !== 'qcm' || i === q.bonne) return null;
  const x = INDEX.get(q.enonce)?.[q.choix?.[i]];
  return x ? { cle: x[0], idee: IDEES[x[0]], texte: x[1] } : null;
}
// Idées repérées : [{ cle, nom, serie, eleves, questions }] triées, à partir de [{ q, reponses:[{choix}] }] (aucun nom)
export function ideesReperees(liste) {
  const t = new Map();
  for (const { q, reponses } of liste) for (const r of reponses) {
    const e = erreurDe(q, r.choix);
    if (!e) continue;
    const x = t.get(e.cle) || { cle: e.cle, ...e.idee, eleves: 0, qs: new Set() };
    x.eleves += 1; x.qs.add(q.enonce); t.set(e.cle, x);
  }
  return [...t.values()].map(({ qs, ...x }) => ({ ...x, questions: qs.size })).sort((a, b) => b.eleves - a.eleves);
}
