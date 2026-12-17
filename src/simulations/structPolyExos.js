// Exercices ANA, VAL et S'APP de la simulation 438 « De la structure aux propriétés » (BTS Métiers de la chimie, Synthèse : les polymères).
// Préfixe : spoly-. Simulation qualitative : pas de REA.
// Capacité exigible visée (référentiel BTS MC, S6 Synthèse, « Les polymères », texte exact) :
//   [REL] « Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné »
//   notions : « Classification des polymères : thermoplastiques amorphe, semi-cristallin, thermodurcissables, élastomères » ; « Propriétés physico-chimiques :
//   gonflement – solubilité » ; « Structure et cohésion des macromolécules ».
import { presenter } from './presenter.js';

const DOM = 'Polymères : structure et propriétés';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const SCH = { type: 'archiPoly' };

// ───────────────────────────── ANA ─────────────────────────────
export const SPOLY_ANA = [
  // [REL] Erreur visée : croire qu'un réseau plus réticulé gonfle davantage.
  { id: 'spoly-ana-vulcanisation', domaine: DOM, titre: 'Vulcaniser davantage un caoutchouc',
    ...presenter({ contexte: 'Le caoutchouc naturel est vulcanisé au soufre : des ponts covalents (nœuds) relient ses chaînes. Un fabricant augmente la quantité de soufre : le réseau devient plus réticulé, avec des nœuds plus proches.', schema: SCH }),
    q: 'Que devient le gonflement du caoutchouc dans le toluène ?', options: [
      F('Il augmente, car le réseau a plus de liaisons pour retenir le solvant', 'Les nœuds ne retiennent pas le solvant : ils empêchent les chaînes de s’écarter.'),
      V('Il diminue : les chaînes peuvent moins s’écarter', 'Plus les nœuds sont proches, moins le réseau peut s’ouvrir pour laisser entrer le solvant.'),
      F('Le caoutchouc se dissout, car il y a plus de soufre', 'Un réseau réticulé ne peut pas se dissoudre, quelle que soit la quantité de soufre.'),
      F('Rien ne change, car le gonflement ne dépend que du solvant', 'Il dépend aussi de la densité de réticulation du réseau.'),
    ],
    justification: { q: 'Et son comportement quand on l’étire ?', options: [
      F('Il s’étire davantage, car les nœuds le renforcent', 'Des nœuds plus proches limitent le dépliement des chaînes.'),
      V('Il devient plus rigide et s’étire moins', 'Les segments de chaîne entre deux nœuds sont plus courts : ils se déplient moins.'),
      F('Il ne revient plus à sa forme après étirement', 'Le réseau ramène toujours les chaînes : il reste élastique.'),
    ] } },

  // [REL] Erreur visée : croire qu'on peut refondre un thermodurcissable.
  { id: 'spoly-ana-recyclage', domaine: DOM, titre: 'Recycler des chutes de résine époxy',
    ...presenter({ contexte: 'Un atelier produit des chutes de deux matériaux : du PET (chaînes linéaires) et une résine époxy durcie (réseau dense de liaisons covalentes). Il voudrait les broyer, les refondre et les remouler.', schema: SCH }),
    q: 'Que peut-on prévoir pour la résine époxy chauffée ?', options: [
      F('Elle fond comme le PET, mais à plus haute température', 'Un réseau covalent ne fond pas, même à très haute température.'),
      F('Elle fond si on la broie assez finement avant de chauffer', 'Le broyage ne casse pas le réseau à l’échelle des chaînes.'),
      V('Elle ne fond pas : elle se dégrade avant de couler', 'Les nœuds covalents empêchent les chaînes de glisser ; trop chauffée, elle se décompose.'),
      F('Elle se transforme en PET en refroidissant lentement', 'La nature chimique des chaînes ne change pas ainsi.'),
    ],
    justification: { q: 'Pourquoi le PET, lui, peut-il être refondu ?', options: [
      V('Ses chaînes ne sont tenues que par des liaisons faibles', 'Elles se rompent à chaud et se reforment au refroidissement.'),
      F('Ses chaînes sont reliées par des liaisons covalentes moins nombreuses', 'Le PET n’a pas de nœuds covalents entre chaînes.'),
      F('Il contient un plastifiant qui le fait fondre', 'Le PET fond sans plastifiant : ses zones cristallines fondent vers 250 °C.'),
    ] } },

  // [REL] Erreur visée : croire qu'un caoutchouc non réticulé se comporte comme un réseau.
  { id: 'spoly-ana-brut', domaine: DOM, titre: 'Le caoutchouc naturel avant vulcanisation',
    ...presenter({ contexte: 'Le caoutchouc naturel brut, tel qu’il sort de l’arbre, est fait de chaînes linéaires de polyisoprène, sans nœuds. On en plonge un morceau dans du toluène, un bon solvant du polyisoprène.', schema: SCH }),
    q: 'Que va-t-il se passer ?', options: [
      F('Il va gonfler un peu, puis s’arrêter, comme le caoutchouc vulcanisé', 'Sans nœuds, rien n’arrête la séparation des chaînes.'),
      F('Rien : le caoutchouc est toujours insoluble dans les solvants', 'C’est le réseau vulcanisé qui est insoluble, pas les chaînes libres.'),
      F('Il va durcir, car le toluène le vulcanise peu à peu', 'Le toluène est un solvant : il ne crée pas de liaisons covalentes.'),
      V('Il va se dissoudre : ses chaînes libres se séparent', 'Comme tout polymère à chaînes libres dans un bon solvant.'),
    ],
    justification: { q: 'Que se passe-t-il si on étire longtemps ce caoutchouc brut, puis qu’on le lâche ?', options: [
      F('Il revient entièrement, comme un caoutchouc vulcanisé', 'Sans nœuds, les chaînes peuvent glisser peu à peu.'),
      V('Il reste en partie déformé : ses chaînes ont glissé', 'C’est pour éviter cela qu’on vulcanise les pneus et les élastiques.'),
      F('Il casse net, comme un verre', 'Au-dessus de sa T_g (≈ −70 °C), il n’est pas vitreux.'),
    ] } },

  // [REL] Erreur visée : ignorer le rôle des liaisons hydrogène dans la cohésion.
  { id: 'spoly-ana-hydrogene', domaine: DOM, titre: 'Polyamide ou polyéthylène : lequel tient le mieux à chaud ?',
    ...presenter({ contexte: 'Deux thermoplastiques semi-cristallins ont des chaînes linéaires. Entre les chaînes du polyéthylène (PE), il n’y a que des interactions de van der Waals. Entre celles d’un polyamide 6,6 (PA 6,6), il y a en plus des liaisons hydrogène entre les groupes N−H et C=O.' }),
    q: 'Lequel faut-il chauffer le plus pour le faire fondre ?', options: [
      F('Le PE, car ses chaînes sont plus longues', 'La longueur des chaînes n’est pas ce qui différencie ici les deux polymères.'),
      V('Le PA 6,6, car ses chaînes sont plus fortement liées entre elles', 'Les liaisons hydrogène demandent plus d’énergie pour être rompues : le PA 6,6 fond vers 260 °C, le PE vers 130 °C.'),
      F('Aucun : tous les thermoplastiques fondent à la même température', 'La température de fusion dépend de la cohésion entre chaînes.'),
      F('Le PE, car les interactions de van der Waals sont les plus fortes', 'Ce sont les plus faibles des liaisons entre chaînes.'),
    ],
    justification: { q: 'Ces liaisons hydrogène sont-elles des nœuds de réticulation ?', options: [
      F('Oui, ce sont des liaisons covalentes entre chaînes', 'Une liaison hydrogène n’est pas covalente : elle se rompt à chaud.'),
      V('Non : ce sont des liaisons faibles, rompues à chaud', 'Le PA 6,6 reste un thermoplastique, qu’on peut refondre.'),
      F('Oui, car le PA 6,6 ne fond jamais', 'Le PA 6,6 fond vers 260 °C : il n’est pas réticulé.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const SPOLY_VAL = [
  P({ id: 'spoly-val-refondre', domaine: DOM, niveau: 1, titre: 'Refondre une résine époxy', plausible: false,
    ...presenter({ contexte: 'Une résine époxy durcie est un réseau dense de chaînes reliées par des liaisons covalentes.',
      suite: 'Un élève écrit : « On peut broyer les chutes de résine époxy, les refondre à 250 °C et mouler de nouvelles pièces, comme avec un thermoplastique. »', schema: SCH }),
    reperes: [['Structure', 'réseau dense'], ['Liaisons entre chaînes', 'covalentes']],
    estimation: { q: 'Un réseau de liaisons covalentes peut-il couler quand on le chauffe ?', aide: 'Pour couler, les chaînes doivent pouvoir glisser les unes sur les autres.', conclusion: 'Non : les nœuds covalents empêchent tout glissement. Le réseau se dégrade avant de couler.', options: [
      F('Oui, toujours au-dessus de sa T_g', 'Au-dessus de T_g, le réseau s’assouplit un peu, mais il ne coule pas.'),
      V('Non, les nœuds empêchent les chaînes de glisser', 'Il faudrait casser les liaisons covalentes.'),
      F('Oui, si on le chauffe assez longtemps', 'Le temps de chauffe ne rompt pas les nœuds ; il le dégrade.'),
    ] },
    ver: 'Une résine époxy est un thermodurcissable : elle ne fond pas. Chauffée, elle se dégrade. On ne la recycle pas par refonte (au mieux broyage comme charge, ou valorisation énergétique).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('La température de 250 °C est trop basse : il faudrait 400 °C', 'À plus haute température, elle se dégraderait davantage, sans fondre.'),
      V('Il traite un thermodurcissable comme un thermoplastique', 'Seuls les polymères à chaînes libres se refondent.'),
      F('Il faut ajouter un solvant pour la refondre', 'Un réseau ne se dissout pas non plus.'),
    ] }),

  P({ id: 'spoly-val-gonflement', domaine: DOM, niveau: 2, titre: 'Un réseau dense gonfle-t-il plus ?', plausible: false,
    ...presenter({ contexte: 'On plonge dans le toluène un caoutchouc peu vulcanisé (réseau lâche) et un caoutchouc très vulcanisé (réseau dense), de même taille.',
      suite: 'Un élève prévoit : « Le caoutchouc très vulcanisé gonflera le plus, car il a plus de liaisons pour accrocher le solvant. »', schema: SCH }),
    reperes: [['Réseau lâche', 'peu de nœuds'], ['Réseau dense', 'beaucoup de nœuds']],
    estimation: { q: 'Qu’est-ce qui limite le gonflement d’un réseau ?', aide: 'Le solvant entre entre les chaînes en les écartant.', conclusion: 'Les nœuds limitent l’écartement des chaînes : plus il y en a, moins le réseau gonfle.', options: [
      V('Les nœuds, qui empêchent les chaînes de s’écarter', 'Le réseau s’ouvre d’autant moins que ses nœuds sont proches.'),
      F('La couleur du caoutchouc, plus ou moins foncée selon le soufre', 'Elle n’intervient pas.'),
      F('La quantité de solvant dans le bécher', 'Ici, le solvant est en large excès.'),
    ] },
    ver: 'C’est l’inverse : le réseau lâche gonfle le plus. Les nœuds n’« accrochent » pas le solvant ; ils limitent l’écartement des chaînes. Plus le réseau est dense, moins il gonfle.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il a oublié que le toluène s’évapore pendant l’essai', 'L’évaporation ne change pas la comparaison.'),
      F('Le caoutchouc vulcanisé ne gonfle jamais dans le toluène, quel qu’il soit', 'Un caoutchouc vulcanisé y gonfle nettement.'),
      V('Il a inversé le rôle des nœuds : ils limitent le gonflement', 'Les nœuds retiennent les chaînes, pas le solvant.'),
    ] }),

  P({ id: 'spoly-val-joint', domaine: DOM, niveau: 1, titre: 'Pourquoi un joint reprend sa forme', plausible: true,
    ...presenter({ contexte: 'Un joint de bocal en caoutchouc vulcanisé est écrasé quand on ferme le bocal, et reprend sa forme quand on l’ouvre.',
      suite: 'Un élève explique : « Les chaînes du caoutchouc sont souples à température ambiante, et des nœuds covalents les relient : écrasées, elles se déforment, puis les nœuds les ramènent. »', schema: SCH }),
    reperes: [['T_g du caoutchouc naturel', '≈ −70 °C'], ['Usage', 'à 20 °C']],
    estimation: { q: 'À 20 °C, les chaînes du caoutchouc sont-elles vitreuses ou souples ?', aide: 'Comparez 20 °C à sa T_g.', conclusion: '20 °C est bien au-dessus de T_g ≈ −70 °C : les chaînes sont souples (caoutchouteuses).', options: [
      F('Vitreuses, car 20 °C est une température basse', 'Basse pour nous, mais bien au-dessus de sa T_g.'),
      V('Souples, car 20 °C est au-dessus de sa T_g', 'C’est la condition pour qu’un élastomère soit élastique.'),
      F('Liquides, car le caoutchouc fond à 20 °C', 'Un réseau vulcanisé ne fond pas.'),
    ] },
    ver: 'L’explication est juste : un élastomère est un réseau lâche de chaînes souples (au-dessus de leur T_g). Les nœuds rendent la déformation réversible.',
    q2: 'Que se passerait-il pour ce joint plongé dans l’azote liquide (−196 °C) ?',
    options: [
      F('Il resterait aussi souple, car il est vulcanisé', 'La vulcanisation n’empêche pas la transition vitreuse.'),
      V('Il deviendrait rigide et cassant, sous sa T_g', 'Sous T_g, les chaînes sont figées : le caoutchouc est vitreux.'),
      F('Il fondrait, car le froid casse les nœuds', 'Le froid ne casse pas les liaisons covalentes.'),
    ] }),
];

// ───────────────────────────── S'APP (situations) ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const BESOINS = [
  { b: 'un manche de casserole, qui doit rester rigide vers 150 °C sans jamais couler', bon: 'C', fam: 'thermodurcissable', crit: 'le comportement à chaud' },
  { b: 'un joint, qui doit être écrasé puis reprendre sa forme à 20 °C', bon: 'B', fam: 'élastomère', crit: 'le comportement à l’étirement' },
  { b: 'une barquette moulée à chaud en grande série, puis recyclée par refonte', bon: 'A', fam: 'thermoplastique', crit: 'le comportement à chaud' },
];
export const SPOLY_SIT = [
  {
    id: 'spoly-sapp-essais', domaine: DOM, niveau: 2, titre: 'Polymères : choisir un matériau d’après trois essais',
    construire: () => {
      const c = tire(BESOINS);
      return {
        enonce: `Un laboratoire doit choisir un matériau pour ${c.b}. Il a fait trois essais sur trois polymères A, B et C.`,
        tableau: { entetes: ['Polymère', 'Chauffé à 250 °C', 'Étiré à 20 °C puis relâché', 'Une heure dans le toluène', 'Couleur'], lignes: [['A', 's’écoule', 'casse', 'se dissout', 'transparent'], ['B', 'ne coule pas, noircit', 's’étire et revient', 'gonfle beaucoup', 'noir'], ['C', 'ne coule pas', 'casse', 'gonfle à peine', 'brun']] },
        etapes: [
          { id: 'famille', titre: 'Les familles', q: 'Quelle famille correspond au polymère B ?', aide: 'Il s’étire et revient, ne coule pas, gonfle beaucoup.',
            o: [F('Un thermoplastique, car il gonfle dans le solvant', 'Un thermoplastique s’écoulerait à chaud et se dissoudrait.'), V('Un élastomère : réseau lâche de chaînes souples', 'Grande déformation réversible, infusible, gonfle beaucoup.'), F('Un thermodurcissable, car il noircit à chaud', 'Un réseau dense gonflerait à peine et casserait à l’étirement.')] },
          { id: 'utile', titre: 'Les données utiles', q: `Pour ${c.b}, quel critère regarder en premier ?`, aide: 'Que demande le cahier des charges ?',
            o: [V(`Le résultat de l’essai qui porte sur ${c.crit}`, 'C’est l’exigence principale du cahier des charges.'), F('La couleur du polymère, pour le rendu de la pièce', 'La couleur ne dit rien de la structure ni du comportement.'), F('Le résultat dans le toluène, quel que soit l’usage', 'Le solvant n’est qu’un indice de structure ici.')] },
          { id: 'choix', titre: 'Le choix', q: 'Quel polymère choisir ?', aide: `Cherchez un ${c.fam}.`,
            o: ['A', 'B', 'C'].map(x => (x === c.bon ? V(`Le polymère ${x}`, `C’est un ${c.fam}, ce que demande le cahier des charges.`) : F(`Le polymère ${x}`, x === 'A' ? 'A est un thermoplastique : il coule à chaud.' : x === 'B' ? 'B est un élastomère : il est souple.' : 'C est un thermodurcissable : rigide et infusible, il ne se remet pas en forme.'))) },
        ],
        retenir: ['Trois essais simples révèlent la structure : à chaud (coule ou non), à l’étirement (casse, garde la déformation ou revient), dans un bon solvant (se dissout, gonfle beaucoup ou à peine).'],
      };
    },
  },
];
