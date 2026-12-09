// ════════════════════════════════════════════════════════════════════════════
//  S'APP « SCHÉMATISER UN MONTAGE » : l'élève choisit le matériel (avec des intrus), l'assemble, puis légende SON schéma.
//  Capacité travaillée : représenter la situation par un schéma (compétence S'approprier), sur des montages au programme :
//    2GT « réaliser le schéma légendé d'un montage à reflux » · 1STL « réaliser une distillation simple » ·
//    TSTL « expliquer la différence entre distillation simple et fractionnée » · 1STL « justifier l'utilisation d'un montage à reflux et d'une ampoule de coulée ».
//  Moteur : montageExo.js (accroches, vérification par règles) ; affichage : MontageExo.jsx. Pas de montage tout fait ici.
//  Règle : chaque règle a trois messages de plus en plus précis (une question, ce qui manque, où le mettre).
// ════════════════════════════════════════════════════════════════════════════
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const R = (id, test, msgs, cibles) => ({ id, test, msgs, cibles });

const MELANGE = '#fde68a', COLORE = '#f9a8d4', REACTIF = '#bbf7d0';

// ── règles communes ──
const regleChauffage = (b = 'ballon') => R('chauffage', A => A.sur(b, 'chauffeBallon', 'fond', 'plateau'), [
  'Comment le mélange est-il chauffé ?',
  `Le ${b === 'tricol' ? 'ballon tricol' : 'ballon'} doit être posé dans le chauffe-ballon.`,
  `Faites glisser le ${b === 'tricol' ? 'ballon tricol' : 'ballon'} dans le creux du chauffe-ballon : il s’y emboîte.`]);
const reglePonce = (b = 'ballon') => R('ponce', A => A.sur('pierrePonce', b, 'grain', 'dedans'), [
  'Que faut-il ajouter au liquide pour que l’ébullition reste douce et régulière ?',
  'Il manque quelques grains de pierre ponce dans le ballon : ils régularisent l’ébullition et évitent les projections.',
  'Faites glisser la pierre ponce jusqu’au fond du ballon.'], A => A.P('pierrePonce').map(p => p.uid));
const regleElevateur = R('elevateur', A => A.sur('chauffeBallon', 'elevateur', 'fond', 'plateau'), [
  'En cas de problème, comment retirer le chauffage d’un seul geste, sans toucher à la verrerie ?',
  'Le chauffe-ballon se pose sur un support élévateur : on l’abaisse pour arrêter aussitôt le chauffage.',
  'Glissez le support élévateur sous le chauffe-ballon : le montage monte de lui-même.'], A => A.P('chauffeBallon').map(p => p.uid));
const regleEauBranchee = R('eau', A => { const e = A.eau(); return !!e.in && !!e.out; }, [
  'Comment le réfrigérant est-il refroidi ?',
  'Il faut brancher deux tuyaux sur les embouts du réfrigérant : l’arrivée d’eau froide et la sortie d’eau.',
  'Approchez le bout de chaque tuyau (l’anneau) d’un embout du réfrigérant : il s’y branche.'], A => [...A.P('eauIn'), ...A.P('eauOut')].map(p => p.uid));
const regleEauSens = R('sens', A => { const e = A.eau(); return e.in === 'bas' && e.out === 'haut'; }, [
  'Par quel embout l’eau froide doit-elle entrer pour que la gaine du réfrigérant reste toujours pleine d’eau ?',
  'L’eau froide entre par l’embout le plus bas du réfrigérant et ressort par le plus haut.',
  'Échangez les deux tuyaux : l’arrivée d’eau sur l’embout du bas, la sortie sur celui du haut.'], A => [...A.P('eauIn'), ...A.P('eauOut')].map(p => p.uid));
const regleAir = R('air', A => A.enLAir().length === 0, [
  'Chaque pièce repose-t-elle sur quelque chose ?',
  'Une pièce n’est accrochée à rien : elle tomberait.',
  'La pièce en rouge flotte : emboîtez-la, posez-la ou faites-la tenir… ou retirez-la si elle ne sert pas.'], A => A.enLAir().map(p => p.uid));
const regleIntrus = (v, msgs) => R(`intrus-${v}`, A => !A.a(v), msgs, A => A.P(v).map(p => p.uid));

// ── 1. 2GT : montage à reflux (arôme de banane) ──
const reflux2gt = {
  id: 'syn2gt-schema-montage', domaine: 'Synthèse et reflux (2GT)', niveau: 1, montage: true,
  titre: 'Construire et légender le montage à reflux de l’arôme de banane',
  construire: () => ({
    enonce: 'Pour synthétiser l’acétate d’isoamyle (arôme de banane), on chauffe pendant 30 minutes un mélange d’alcool isoamylique et d’acide éthanoïque. Les réactifs et le produit sont volatils et inflammables : il ne faut ni en perdre par évaporation, ni les approcher d’une flamme.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Choisissez le matériel et assemblez le montage à reflux. Attention : certaines pièces ne servent pas.',
        aide: 'Construisez de bas en haut : support, chauffage, ballon, puis ce qui se fixe sur le ballon. Pensez ensuite au maintien et à l’eau.',
        pieces: [['ballon', { r: MELANGE, n: 0.35 }], ['becher', { r: MELANGE, n: 0.45 }], ['chauffeBallon'], ['bunsen'], ['elevateur'], ['refrigerant'], ['pierrePonce'], ['bouchon'], ['potence'], ['eauIn'], ['eauOut']],
        regles: [
          regleIntrus('becher', [
            'Le mélange est chauffé longtemps : un récipient ouvert comme le bécher permet-il de garder les vapeurs ?',
            'Le bécher ne convient pas : les vapeurs s’en échappent et on ne peut pas y fixer de réfrigérant.',
            'Retirez le bécher : le mélange se chauffe dans le ballon à fond rond.']),
          R('ballon', A => A.a('ballon'), [
            'Dans quel récipient chauffe-t-on le mélange réactionnel ?',
            'Il manque le ballon à fond rond, qui contient le mélange.',
            'Ajoutez le ballon à fond rond et posez-le dans le chauffe-ballon.']),
          regleIntrus('bunsen', [
            'Les réactifs et le produit sont inflammables : peut-on chauffer avec une flamme ?',
            'Le bec Bunsen est à proscrire : une flamme près de vapeurs inflammables peut provoquer un incendie.',
            'Retirez le bec Bunsen : on chauffe avec le chauffe-ballon.']),
          regleChauffage(),
          R('refrigerant', A => A.sur('refrigerant', 'ballon', 'pointe', 'col'), [
            'Que deviennent les vapeurs qui s’échappent du ballon chauffé ?',
            'Il faut un réfrigérant à eau, vertical, sur le col du ballon : les vapeurs s’y condensent et retombent dans le ballon.',
            'Approchez le bas du réfrigérant du col du ballon : il s’emboîte.'], A => A.P('refrigerant').map(p => p.uid)),
          regleIntrus('bouchon', [
            'Le montage est chauffé : que se passerait-il s’il était complètement fermé ?',
            'Pas de bouchon : fermé, le montage verrait sa pression augmenter et la verrerie pourrait éclater. Le haut du réfrigérant reste ouvert.',
            'Retirez le bouchon : il n’a pas sa place dans ce montage.']),
          reglePonce(),
          R('tenu', A => A.tenu('ballon') || A.tenu('refrigerant'), [
            'Si l’on abaisse le chauffe-ballon, qu’est-ce qui retient le ballon ?',
            'Le montage doit être tenu par une pince fixée à une potence.',
            'Approchez la potence du col du ballon : sa pince s’y fixe.'], A => A.P('ballon').map(p => p.uid)),
          regleElevateur, regleEauBranchee, regleEauSens, regleAir,
        ],
        reference: [['elevateur', {}, ['banc', 300]], ['chauffeBallon', {}, ['sur', 'elevateur', 'fond', 'plateau']], ['ballon', { r: MELANGE, n: 0.35 }, ['sur', 'chauffeBallon', 'fond', 'plateau']],
          ['pierrePonce', {}, ['sur', 'ballon', 'grain', 'dedans']], ['refrigerant', {}, ['sur', 'ballon', 'pointe', 'col']], ['potence', {}, ['potence', 'ballon']], ['eauIn', {}, ['eau', 'bas']], ['eauOut', {}, ['eau', 'haut']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'Suivez le trajet des vapeurs : elles montent du ballon chauffé, se condensent dans le réfrigérant, puis retombent.',
        legendes: [
          { id: 'ballon', txt: 'Ballon (mélange réactionnel)', cible: 'ballon' }, { id: 'ponce', txt: 'Pierre ponce', cible: 'pierrePonce' },
          { id: 'chauffe', txt: 'Chauffe-ballon', cible: 'chauffeBallon' }, { id: 'elev', txt: 'Support élévateur', cible: 'elevateur' },
          { id: 'refri', txt: 'Réfrigérant à eau', cible: 'refrigerant' }, { id: 'ein', txt: 'Entrée d’eau', cible: 'eauBas' }, { id: 'eout', txt: 'Sortie d’eau', cible: 'eauHaut' },
          { id: 'x1', txt: 'Burette graduée', cible: null }, { id: 'x2', txt: 'Thermomètre', cible: null },
        ],
        expl: 'Le mélange et la pierre ponce sont dans le ballon, chauffé par le chauffe-ballon posé sur un support élévateur. Le réfrigérant, vertical, condense les vapeurs ; l’eau froide y entre par le bas et sort par le haut.',
      },
      {
        id: 'role', titre: 'Le rôle du réfrigérant', q: 'Pourquoi chauffe-t-on « à reflux » ?',
        aide: 'Regardez ce que deviennent les vapeurs dans le réfrigérant.',
        o: [
          V('Les vapeurs se condensent dans le réfrigérant et retombent dans le ballon : on chauffe longtemps sans perdre de matière', 'Chauffer accélère la transformation ; le réfrigérant évite de perdre les réactifs et le produit, qui sont volatils.'),
          F('Le réfrigérant refroidit le mélange pour arrêter la transformation', 'Le mélange reste chaud : seul ce qui s’évapore est refroidi, puis retombe dans le ballon.'),
          F('Le réfrigérant récupère le produit pur dans un autre récipient', 'Rien ne sort du montage : c’est la distillation, et non le reflux, qui recueille un liquide dans un autre récipient.'),
        ],
      },
    ],
    retenir: ['Montage à reflux : ballon (mélange + pierre ponce) dans un chauffe-ballon sur support élévateur, réfrigérant vertical ouvert en haut, montage tenu par une pince.', 'L’eau froide entre par le bas du réfrigérant et sort par le haut ; les vapeurs condensées retombent dans le ballon.'],
  }),
};

// ── distillation : règles partagées (simple et fractionnée) ──
const regleTete = (sous) => R('tete', A => A.sur('coude', sous, 'pointe', 'col'), [
  'Par où les vapeurs quittent-elles le ' + (sous === 'vigreux' ? 'haut de la colonne' : 'ballon') + ' pour aller vers le réfrigérant ?',
  `Il faut une tête de distillation sur ${sous === 'vigreux' ? 'la colonne de Vigreux' : 'le col du ballon'} : elle oriente les vapeurs vers le réfrigérant et porte le thermomètre.`,
  `Emboîtez la tête de distillation sur ${sous === 'vigreux' ? 'le haut de la colonne' : 'le col du ballon'}.`], A => A.P('coude').map(p => p.uid));
const regleThermo = R('thermo', A => A.sur('thermometre', 'coude', 'pointe', 'col'), [
  'Le thermomètre doit-il mesurer la température du liquide qui bout, ou celle des vapeurs qui partent vers le réfrigérant ?',
  'Le réservoir du thermomètre se place dans la tête de distillation, au niveau de la sortie vers le réfrigérant.',
  'Glissez le thermomètre dans l’ouverture du haut de la tête de distillation.'], A => A.P('thermometre').map(p => p.uid));
const regleRefriDist = R('refrigerant', A => A.sur('refrigerant', 'coude', 'col', 'pointe'), [
  'Où les vapeurs se condensent-elles ?',
  'Le réfrigérant droit se fixe sur le bras latéral de la tête de distillation, incliné vers le bas.',
  'Approchez le haut du réfrigérant du bout du bras latéral : il s’y fixe et s’incline.'], A => A.P('refrigerant').map(p => p.uid));
const regleRecueil = R('recueil', A => A.sur('refrigerant', 'erlenmeyer', 'pointe', 'col'), [
  'Où tombe le liquide condensé, le distillat ?',
  'Un erlenmeyer recueille le distillat à la sortie du réfrigérant.',
  'Placez l’erlenmeyer sous le bout du réfrigérant, puis calez-le avec un support élévateur.'], A => A.P('erlenmeyer').map(p => p.uid));
const regleTenusDist = R('tenu', A => A.tenu('ballon') && A.tenu('refrigerant'), [
  'Qu’est-ce qui retient le ballon et le réfrigérant incliné ?',
  'Le ballon et le réfrigérant sont chacun tenus par une pince fixée à une potence.',
  'Approchez une potence du col du ballon, et une autre du milieu du réfrigérant.'], A => [...A.P('ballon'), ...A.P('refrigerant')].filter(p => !p.liens.some(l => A.P('potence').some(q => q.uid === l.h))).map(p => p.uid));
const refDistillation = (avecColonne) => [
  ['elevateur', {}, ['banc', 210]], ['chauffeBallon', {}, ['sur', 'elevateur', 'fond', 'plateau']], ['ballon', { r: avecColonne ? MELANGE : COLORE, n: 0.4 }, ['sur', 'chauffeBallon', 'fond', 'plateau']],
  ['pierrePonce', {}, ['sur', 'ballon', 'grain', 'dedans']],
  ...(avecColonne ? [['vigreux', {}, ['sur', 'ballon', 'pointe', 'col']], ['coude', {}, ['sur', 'vigreux', 'pointe', 'col']]] : [['coude', {}, ['sur', 'ballon', 'pointe', 'col']]]),
  ['thermometre', {}, ['sur', 'coude', 'pointe', 'col']], ['refrigerant', {}, ['sur', 'coude', 'col', 'pointe', 1]],
  ['erlenmeyer', {}, ['sur', 'refrigerant', 'col', 'pointe']], ['elevateur', {}, ['elevateur', 'erlenmeyer']],
  ['potence', {}, ['potence', 'ballon']], ['potence', {}, ['potence', 'refrigerant']], ['eauIn', {}, ['eau', 'bas']], ['eauOut', {}, ['eau', 'haut']],
];

// ── 2. 1STL : distillation simple ──
const dsimple = {
  id: 'dsimple-montage', domaine: 'Distiller : le principe de la distillation simple', niveau: 1, montage: true,
  titre: 'Construire et légender le montage de distillation simple',
  construire: () => ({
    enonce: 'On veut récupérer le cyclohexane (température d’ébullition 81 °C) d’une solution qui contient un colorant non volatil. Seul le cyclohexane peut passer à l’état de vapeur : une distillation simple suffit. Le distillat est recueilli dans un erlenmeyer.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Choisissez le matériel et assemblez le montage de distillation simple. Attention : certaines pièces ne servent pas.',
        aide: 'Suivez le trajet de la matière : ballon chauffé, tête de distillation (avec le thermomètre), réfrigérant, puis récipient de recueil. Pensez ensuite au maintien et à l’eau.',
        pieces: [['ballon', { r: COLORE, n: 0.4 }], ['chauffeBallon'], ['elevateur', {}, 2], ['pierrePonce'], ['vigreux'], ['coude'], ['thermometre'], ['refrigerant'], ['erlenmeyer'], ['bouchon'], ['potence', {}, 2], ['eauIn'], ['eauOut']],
        regles: [
          R('ballon', A => A.a('ballon'), ['Dans quel récipient chauffe-t-on la solution ?', 'Il manque le ballon à fond rond.', 'Ajoutez le ballon et posez-le dans le chauffe-ballon.']),
          regleChauffage(),
          regleIntrus('vigreux', [
            'Le colorant ne s’évapore pas : a-t-on besoin d’une colonne pour séparer deux liquides qui bouillent à des températures proches ?',
            'La colonne de Vigreux sert à la distillation fractionnée. Ici, une distillation simple suffit.',
            'Retirez la colonne de Vigreux : la tête de distillation se pose directement sur le ballon.']),
          regleTete('ballon'), regleThermo, regleRefriDist, regleRecueil,
          regleIntrus('bouchon', [
            'Le montage est chauffé : peut-on fermer le récipient de recueil ou une ouverture ?',
            'Pas de bouchon : un montage chauffé doit rester ouvert, sinon la pression augmente et la verrerie peut éclater.',
            'Retirez le bouchon.']),
          reglePonce(), regleTenusDist, regleElevateur, regleEauBranchee, regleEauSens, regleAir,
        ],
        reference: refDistillation(false),
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'Suivez le trajet du cyclohexane : il bout dans le ballon, passe devant le thermomètre, se condense dans le réfrigérant et tombe dans l’erlenmeyer.',
        legendes: [
          { id: 'ballon', txt: 'Ballon (solution à distiller)', cible: 'ballon' }, { id: 'chauffe', txt: 'Chauffe-ballon', cible: 'chauffeBallon' },
          { id: 'tete', txt: 'Tête de distillation', cible: 'coude' }, { id: 'thermo', txt: 'Thermomètre', cible: 'thermometre' },
          { id: 'refri', txt: 'Réfrigérant droit', cible: 'refrigerant' }, { id: 'erlen', txt: 'Erlenmeyer (distillat)', cible: 'erlenmeyer' },
          { id: 'ein', txt: 'Entrée d’eau', cible: 'eauBas' }, { id: 'eout', txt: 'Sortie d’eau', cible: 'eauHaut' },
          { id: 'x1', txt: 'Colonne de Vigreux', cible: null }, { id: 'x2', txt: 'Ampoule de coulée', cible: null },
        ],
        expl: 'La solution bout dans le ballon ; la vapeur de cyclohexane passe dans la tête de distillation, devant le réservoir du thermomètre, se condense dans le réfrigérant (eau froide entrant par le bas) et le distillat tombe dans l’erlenmeyer. Le colorant reste dans le ballon.',
      },
      {
        id: 'thermo', titre: 'La place du thermomètre', q: 'Pourquoi le réservoir du thermomètre est-il placé au niveau de la sortie vers le réfrigérant ?',
        aide: 'Ce qui compte, c’est l’espèce qui est en train de distiller.',
        o: [
          V('Il mesure la température de la vapeur qui part vers le réfrigérant, c’est-à-dire la température d’ébullition de l’espèce qui distille', 'Une température stable à 81 °C indique que c’est bien du cyclohexane qui distille.'),
          F('Il mesure la température de la solution qui bout dans le ballon', 'Pour cela, il faudrait le plonger dans le liquide : ce n’est pas ce qu’on veut suivre en distillation.'),
          F('Il est placé là pour ne pas gêner le passage des vapeurs', 'Sa place n’est pas une question d’encombrement : elle permet de mesurer la température de la vapeur qui distille.'),
        ],
      },
    ],
    retenir: ['Distillation simple : ballon chauffé (pierre ponce), tête de distillation, thermomètre au niveau de la sortie des vapeurs, réfrigérant droit incliné, distillat recueilli dans un erlenmeyer.', 'Le montage reste ouvert ; l’eau entre par le bas du réfrigérant.'],
  }),
};

// ── 3. TSTL : distillation fractionnée ──
const fractionnee = {
  id: 'dist-montage-fractionnee', domaine: 'Distillation', niveau: 1, montage: true,
  titre: 'Construire et légender le montage de distillation fractionnée',
  construire: () => ({
    enonce: 'On veut séparer un mélange d’hexane (température d’ébullition 69 °C) et de cyclohexane (81 °C). Les deux températures d’ébullition sont proches : une seule vaporisation ne suffit pas à obtenir de l’hexane presque pur.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Choisissez le matériel et assemblez le montage de distillation fractionnée. Attention : certaines pièces ne servent pas.',
        aide: 'C’est le montage de distillation simple, avec une pièce de plus entre le ballon et la tête de distillation.',
        pieces: [['ballon', { r: MELANGE, n: 0.4 }], ['chauffeBallon'], ['elevateur', {}, 2], ['pierrePonce'], ['vigreux'], ['coude'], ['thermometre'], ['refrigerant'], ['erlenmeyer'], ['ampoule', { r: MELANGE, n: 0.4 }], ['potence', {}, 2], ['eauIn'], ['eauOut']],
        regles: [
          R('ballon', A => A.a('ballon'), ['Dans quel récipient chauffe-t-on le mélange ?', 'Il manque le ballon à fond rond.', 'Ajoutez le ballon et posez-le dans le chauffe-ballon.']),
          regleChauffage(),
          regleIntrus('ampoule', [
            'L’ampoule à décanter sert-elle à séparer deux liquides miscibles ?',
            'L’ampoule à décanter sépare deux liquides non miscibles (deux phases) : elle n’a pas sa place dans une distillation.',
            'Retirez l’ampoule à décanter.']),
          R('colonne', A => A.sur('vigreux', 'ballon', 'pointe', 'col'), [
            'Les températures d’ébullition ne diffèrent que de 12 °C : que faut-il ajouter pour que les vapeurs se condensent et se revaporisent de nombreuses fois ?',
            'Il manque la colonne de Vigreux, entre le ballon et la tête de distillation.',
            'Emboîtez la colonne de Vigreux sur le col du ballon, puis la tête de distillation sur la colonne.'], A => A.P('vigreux').map(p => p.uid)),
          regleTete('vigreux'), regleThermo, regleRefriDist, regleRecueil, reglePonce(), regleTenusDist, regleElevateur, regleEauBranchee, regleEauSens, regleAir,
        ],
        reference: refDistillation(true),
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Une étiquette ne sert pas.',
        aide: 'Les vapeurs montent du ballon dans la colonne, passent devant le thermomètre, puis se condensent dans le réfrigérant.',
        legendes: [
          { id: 'ballon', txt: 'Ballon (mélange)', cible: 'ballon' }, { id: 'col', txt: 'Colonne de Vigreux', cible: 'vigreux' },
          { id: 'tete', txt: 'Tête de distillation', cible: 'coude' }, { id: 'thermo', txt: 'Thermomètre', cible: 'thermometre' },
          { id: 'refri', txt: 'Réfrigérant droit', cible: 'refrigerant' }, { id: 'erlen', txt: 'Distillat (riche en hexane)', cible: 'erlenmeyer' },
          { id: 'ein', txt: 'Entrée d’eau', cible: 'eauBas' }, { id: 'eout', txt: 'Sortie d’eau', cible: 'eauHaut' },
          { id: 'x1', txt: 'Ampoule de coulée', cible: null },
        ],
        expl: 'Dans la colonne de Vigreux, les vapeurs se condensent et se revaporisent de nombreuses fois : en tête de colonne, elles sont enrichies en hexane, le plus volatil. Le distillat recueilli est riche en hexane.',
      },
      {
        id: 'colonne', titre: 'Le rôle de la colonne', q: 'Que se passe-t-il dans la colonne de Vigreux ?',
        aide: 'Chaque condensation suivie d’une vaporisation joue le rôle d’une petite distillation simple.',
        o: [
          V('Les vapeurs se condensent et se revaporisent de nombreuses fois : elles s’enrichissent peu à peu en hexane, le plus volatil', 'C’est l’équivalent de plusieurs distillations simples successives : en tête de colonne, la vapeur est presque de l’hexane pur.'),
          F('La colonne refroidit les vapeurs pour qu’elles se condensent avant le réfrigérant', 'La condensation finale a lieu dans le réfrigérant ; la colonne sert à enrichir la vapeur en espèce la plus volatile.'),
          F('La colonne retient le cyclohexane sous forme solide', 'Rien ne se solidifie : le cyclohexane, moins volatil, retombe surtout sous forme liquide vers le ballon.'),
        ],
      },
    ],
    retenir: ['Distillation fractionnée : une colonne de Vigreux entre le ballon et la tête de distillation, pour séparer des liquides aux températures d’ébullition proches.', 'Dans la colonne, la vapeur s’enrichit en espèce la plus volatile, qui distille la première.'],
  }),
};

// ── 4. 1STL : montage à reflux avec ampoule de coulée ──
const coulee = {
  id: 'stlsyn-montage-coulee', domaine: 'Montage à reflux et ampoule de coulée', niveau: 1, montage: true,
  titre: 'Construire un montage à reflux avec ampoule de coulée',
  construire: () => ({
    enonce: 'Lors d’une synthèse, un réactif liquide doit être ajouté goutte à goutte au mélange chauffé à reflux : la transformation est rapide et libère beaucoup d’énergie thermique. Pendant l’ajout, le montage ne doit laisser échapper aucune vapeur.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Choisissez le matériel et assemblez le montage. Attention : certaines pièces ne servent pas.',
        aide: 'Il faut un récipient qui accepte à la fois le réfrigérant et l’ampoule de coulée, et aucune ouverture qui laisse passer les vapeurs.',
        pieces: [['tricol', { r: MELANGE, n: 0.35 }], ['ballon', { r: MELANGE, n: 0.35 }], ['chauffeBallon'], ['elevateur'], ['pierrePonce'], ['refrigerant'], ['ampouleCoulee', { r: REACTIF, n: 0.6 }], ['ampoule', { r: REACTIF, n: 0.45 }], ['thermometre'], ['bouchon'], ['potence'], ['eauIn'], ['eauOut']],
        regles: [
          regleIntrus('ballon', [
            'Avec un ballon à un seul col, où fixer à la fois le réfrigérant et l’ampoule de coulée ?',
            'Un ballon à un col ne convient pas : il faut un ballon à plusieurs cols, le ballon tricol.',
            'Retirez le ballon à un col et utilisez le ballon tricol.']),
          R('tricol', A => A.a('tricol'), ['Quel récipient possède plusieurs ouvertures ?', 'Il manque le ballon tricol.', 'Ajoutez le ballon tricol et posez-le dans le chauffe-ballon.']),
          regleChauffage('tricol'),
          R('refrigerant', A => A.sur('refrigerant', 'tricol', 'pointe', 'col', 0), [
            'Sur quel col le réfrigérant doit-il être fixé pour que les vapeurs condensées retombent bien dans le ballon ?',
            'Le réfrigérant se place, vertical, sur le col central du ballon tricol.',
            'Emboîtez le réfrigérant sur le col du milieu.'], A => A.P('refrigerant').map(p => p.uid)),
          regleIntrus('ampoule', [
            'L’ampoule à décanter sert à séparer deux liquides : est-ce la bonne verrerie pour ajouter un réactif goutte à goutte ?',
            'Pour un ajout goutte à goutte pendant la synthèse, on utilise l’ampoule de coulée (cylindrique et graduée, avec un robinet).',
            'Retirez l’ampoule à décanter et prenez l’ampoule de coulée.']),
          R('coulee', A => A.sur('ampouleCoulee', 'tricol', 'pointe', 'col', 1) || A.sur('ampouleCoulee', 'tricol', 'pointe', 'col', 2), [
            'Comment ajouter le réactif goutte à goutte sans ouvrir le montage ?',
            'L’ampoule de coulée se fixe sur un col latéral du ballon tricol.',
            'Emboîtez l’ampoule de coulée sur l’un des deux cols inclinés.'], A => A.P('ampouleCoulee').map(p => p.uid)),
          R('ouvert', A => !A.sur('bouchon', 'refrigerant', 'bouchon', 'col'), [
            'Le montage est chauffé : le haut du réfrigérant peut-il être fermé ?',
            'Le haut du réfrigérant reste ouvert : fermé, la pression augmenterait et la verrerie pourrait éclater.',
            'Retirez le bouchon du haut du réfrigérant.'], A => A.P('bouchon').map(p => p.uid)),
          R('col', A => A.a('tricol') && A.colsLibres('tricol').length === 0, [
            'Les vapeurs peuvent-elles s’échapper par un col resté ouvert ?',
            'Le troisième col doit être fermé : par un bouchon, ou par un thermomètre qui plonge dans le mélange.',
            'Placez le bouchon, ou le thermomètre, sur le col encore libre.'], A => A.P('tricol').map(p => p.uid)),
          reglePonce('tricol'),
          R('tenu', A => A.tenu('tricol') || A.tenu('refrigerant'), [
            'Si l’on abaisse le chauffe-ballon, qu’est-ce qui retient le ballon tricol ?',
            'Le montage doit être tenu par une pince fixée à une potence.',
            'Approchez la potence du col central du ballon tricol : sa pince s’y fixe.'], A => A.P('tricol').map(p => p.uid)),
          regleElevateur, regleEauBranchee, regleEauSens, regleAir,
        ],
        reference: [['elevateur', {}, ['banc', 300]], ['chauffeBallon', {}, ['sur', 'elevateur', 'fond', 'plateau']], ['tricol', { r: MELANGE, n: 0.35 }, ['sur', 'chauffeBallon', 'fond', 'plateau']],
          ['pierrePonce', {}, ['sur', 'tricol', 'grain', 'dedans']], ['refrigerant', {}, ['sur', 'tricol', 'pointe', 'col', 0]], ['ampouleCoulee', { r: REACTIF, n: 0.6 }, ['sur', 'tricol', 'pointe', 'col', 2]],
          ['thermometre', {}, ['sur', 'tricol', 'pointe', 'col', 1]], ['potence', {}, ['potence', 'tricol']], ['eauIn', {}, ['eau', 'bas']], ['eauOut', {}, ['eau', 'haut']]],
      },
      {
        id: 'coulee', titre: 'Pourquoi une ampoule de coulée ?', q: 'Pourquoi ajoute-t-on ce réactif goutte à goutte avec une ampoule de coulée, plutôt que d’un seul coup au début ?',
        aide: 'Relisez l’énoncé : que se passe-t-il quand ce réactif réagit ?',
        o: [
          V('On contrôle le débit d’ajout : la transformation, rapide et qui libère beaucoup d’énergie thermique, reste maîtrisée', 'Versé d’un coup, le réactif provoquerait un échauffement brutal et une ébullition violente (emballement).'),
          F('Pour mesurer le volume ajouté au dixième de millilitre près', 'L’ampoule de coulée est graduée, mais c’est la maîtrise du débit, pas la précision du volume, qui justifie son usage ici.'),
          F('Pour éviter que le réactif s’évapore pendant qu’il attend', 'Ce n’est pas sa fonction : elle sert à ajouter le réactif progressivement, sans ouvrir le montage.'),
        ],
      },
      {
        id: 'ouvert', titre: 'Fermé ou ouvert ?', q: 'Le troisième col est fermé, mais le haut du réfrigérant reste ouvert. Pourquoi ?',
        aide: 'Pensez à ce que deviennent les vapeurs, et à la pression dans un récipient chauffé.',
        o: [
          V('Les vapeurs sont condensées dans le réfrigérant ; l’ouverture du haut évite que la pression augmente dans le montage chauffé', 'Un col ouvert laisserait fuir les vapeurs sans les condenser ; un montage entièrement fermé et chauffé pourrait éclater.'),
          F('L’ouverture du haut laisse entrer l’air dont la transformation a besoin', 'La transformation n’a pas besoin d’air : l’ouverture sert à garder la pression atmosphérique dans le montage.'),
          F('On verse le réactif par le haut du réfrigérant', 'Le réactif est ajouté par l’ampoule de coulée, fixée sur un col latéral.'),
        ],
      },
    ],
    retenir: ['Reflux avec ajout : ballon tricol ; réfrigérant sur le col central, ampoule de coulée sur un col latéral, troisième col fermé (bouchon ou thermomètre).', 'L’ampoule de coulée permet un ajout goutte à goutte, sans ouvrir le montage ; le haut du réfrigérant reste ouvert.'],
  }),
};

// ── 5. TSTL : estérification avec un appareil de Dean-Stark ──
const deanStark = {
  id: 'est-montage-deanstark', domaine: 'Synthèse organique', niveau: 2, montage: true,
  titre: 'Construire et légender un montage de Dean-Stark',
  construire: () => ({
    enonce: 'Pour préparer un ester, on chauffe à reflux un acide carboxylique et un alcool, avec un catalyseur acide, dans du cyclohexane. La transformation est limitée par un équilibre ; l’eau formée et le cyclohexane distillent ensemble. L’eau n’est pas miscible au cyclohexane et elle est plus dense que lui.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Choisissez le matériel et assemblez le montage qui élimine l’eau au fur et à mesure qu’elle se forme. Attention : certaines pièces ne servent pas.',
        aide: 'Les vapeurs montent du ballon, se condensent dans le réfrigérant et retombent dans un tube gradué : l’eau y reste, le cyclohexane déborde et retourne dans le ballon.',
        pieces: [['ballon', { r: MELANGE, n: 0.4 }], ['chauffeBallon'], ['elevateur'], ['pierrePonce'], ['deanStark', { r: '#60a5fa', n: 0.2 }], ['refrigerantBoules'], ['coude'], ['erlenmeyer'], ['bouchon'], ['potence'], ['eauIn'], ['eauOut']],
        regles: [
          R('ballon', A => A.a('ballon'), ['Dans quel récipient chauffe-t-on le mélange ?', 'Il manque le ballon à fond rond.', 'Ajoutez le ballon et posez-le dans le chauffe-ballon.']),
          regleChauffage(),
          regleIntrus('coude', [
            'Le solvant doit-il quitter le montage, ou revenir dans le ballon ?',
            'La tête de distillation enverrait les vapeurs hors du montage : ici, le cyclohexane doit retourner dans le ballon.',
            'Retirez la tête de distillation.']),
          R('ds', A => A.sur('deanStark', 'ballon', 'pointe', 'col'), [
            'Où l’eau formée est-elle recueillie et séparée du cyclohexane ?',
            'L’appareil de Dean-Stark se fixe sur le col du ballon.',
            'Emboîtez le bas du bras gauche de l’appareil de Dean-Stark dans le col du ballon.'], A => A.P('deanStark').map(p => p.uid)),
          R('refrigerant', A => A.sur('refrigerantBoules', 'deanStark', 'pointe', 'col'), [
            'Que deviennent les vapeurs qui montent dans l’appareil de Dean-Stark ?',
            'Le réfrigérant se place, vertical, au-dessus du tube gradué de l’appareil de Dean-Stark : les vapeurs condensées tombent dans le tube.',
            'Emboîtez le réfrigérant sur l’ouverture du haut du tube gradué.'], A => A.P('refrigerantBoules').map(p => p.uid)),
          regleIntrus('erlenmeyer', [
            'Recueille-t-on un liquide hors du montage ?',
            'Rien ne sort du montage : l’eau reste dans le tube gradué et le cyclohexane retourne dans le ballon.',
            'Retirez l’erlenmeyer.']),
          regleIntrus('bouchon', [
            'Le montage est chauffé : le haut du réfrigérant peut-il être fermé ?',
            'Pas de bouchon : fermé, le montage verrait sa pression augmenter et la verrerie pourrait éclater.',
            'Retirez le bouchon.']),
          reglePonce(),
          R('tenu', A => A.tenu('ballon') || A.tenu('refrigerantBoules'), [
            'Si l’on abaisse le chauffe-ballon, qu’est-ce qui retient le montage ?',
            'Le montage doit être tenu par une pince fixée à une potence.',
            'Approchez la potence du col du ballon : sa pince s’y fixe.'], A => A.P('ballon').map(p => p.uid)),
          regleElevateur, regleEauBranchee, regleEauSens, regleAir,
        ],
        reference: [['elevateur', {}, ['banc', 250]], ['chauffeBallon', {}, ['sur', 'elevateur', 'fond', 'plateau']], ['ballon', { r: MELANGE, n: 0.4 }, ['sur', 'chauffeBallon', 'fond', 'plateau']],
          ['pierrePonce', {}, ['sur', 'ballon', 'grain', 'dedans']], ['deanStark', { r: '#60a5fa', n: 0.2 }, ['sur', 'ballon', 'pointe', 'col']], ['refrigerantBoules', {}, ['sur', 'deanStark', 'pointe', 'col']],
          ['potence', {}, ['potence', 'ballon']], ['eauIn', {}, ['eau', 'bas']], ['eauOut', {}, ['eau', 'haut']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'Suivez le trajet des vapeurs : du ballon vers le réfrigérant, puis dans le tube gradué.',
        legendes: [
          { id: 'ballon', txt: 'Ballon (réactifs + cyclohexane)', cible: 'ballon' }, { id: 'ds', txt: 'Appareil de Dean-Stark', cible: 'deanStark' },
          { id: 'refri', txt: 'Réfrigérant à boules', cible: 'refrigerantBoules' }, { id: 'chauffe', txt: 'Chauffe-ballon', cible: 'chauffeBallon' },
          { id: 'ein', txt: 'Entrée d’eau', cible: 'eauBas' }, { id: 'eout', txt: 'Sortie d’eau', cible: 'eauHaut' },
          { id: 'x1', txt: 'Colonne de Vigreux', cible: null }, { id: 'x2', txt: 'Erlenmeyer (distillat)', cible: null },
        ],
        expl: 'Les vapeurs d’eau et de cyclohexane montent du ballon par le bras de l’appareil de Dean-Stark, se condensent dans le réfrigérant à boules et tombent dans le tube gradué. L’eau, plus dense, reste au fond ; le cyclohexane déborde et retourne dans le ballon.',
      },
      {
        id: 'eau', titre: 'L’eau au fond du tube', q: 'Pourquoi l’eau s’accumule-t-elle au fond du tube gradué ?',
        aide: 'Relisez les données de l’énoncé sur l’eau et le cyclohexane.',
        o: [
          V('Elle n’est pas miscible au cyclohexane et elle est plus dense que lui : elle forme la couche du bas', 'Le cyclohexane, moins dense, forme la couche du haut : quand le tube est plein, il déborde et retourne dans le ballon.'),
          F('Elle est moins volatile que le cyclohexane', 'Ce n’est pas la volatilité qui décide de sa place dans le tube, mais la non-miscibilité et la densité.'),
          F('Le robinet du bas attire l’eau', 'Le robinet sert seulement à vider l’eau recueillie ; la séparation se fait par décantation.'),
        ],
      },
      {
        id: 'equilibre', titre: 'L’intérêt du montage', q: 'Pourquoi élimine-t-on l’eau au fur et à mesure qu’elle se forme ?',
        aide: 'L’eau est l’un des produits de l’estérification.',
        o: [
          V('L’eau est un produit : l’éliminer déplace l’équilibre dans le sens de la formation de l’ester, et le rendement augmente', 'C’est le même effet qu’un excès de réactif : on agit sur l’équilibre, pas sur la vitesse.'),
          F('Éliminer l’eau rend la transformation plus rapide', 'La vitesse dépend surtout de la température et du catalyseur ; éliminer l’eau agit sur l’état final (rendement).'),
          F('Cela évite que l’ester s’évapore', 'L’ester reste dans le ballon ; c’est l’eau que l’on retire du milieu.'),
        ],
      },
    ],
    retenir: ['Montage de Dean-Stark : ballon chauffé, appareil de Dean-Stark sur le col, réfrigérant vertical au-dessus du tube gradué.', 'L’eau formée, non miscible et plus dense que le solvant, s’accumule dans le tube : l’équilibre est déplacé vers l’ester.'],
  }),
};

// ════════════ lot 2 ════════════
const AQ = '#bfdbfe', ORG = '#fde68a';
const regleAgite = (rec) => [
  R('agitateur', A => A.sur(rec, 'agitateur', 'fond', 'plateau'), [
    'Comment le mélange reste-t-il homogène pendant les ajouts ?',
    `Le ${rec === 'becher' ? 'bécher' : 'récipient'} se pose sur un agitateur magnétique.`,
    `Posez le ${rec === 'becher' ? 'bécher' : 'récipient'} sur le plateau de l’agitateur magnétique.`], A => A.P(rec).map(p => p.uid)),
  R('barreau', A => A.sur('barreau', rec, 'grain', 'dedans'), [
    'Qu’est-ce qui fait tourner le liquide au-dessus de l’agitateur ?',
    `Il manque le barreau aimanté, au fond du ${rec === 'becher' ? 'bécher' : 'récipient'}.`,
    `Faites glisser le barreau aimanté jusqu’au fond du ${rec === 'becher' ? 'bécher' : 'récipient'}.`], A => A.P('barreau').map(p => p.uid)),
];
const regleBurette = rec => [
  regleIntrus('eprouvette', [
    'Peut-on verser un volume mesuré au dixième de millilitre, goutte à goutte, avec une éprouvette ?',
    'L’éprouvette graduée n’est ni assez précise ni réglable goutte à goutte : on utilise une burette graduée.',
    'Retirez l’éprouvette graduée et prenez la burette.']),
  R('burette', A => A.a('burette'), ['Avec quoi verse-t-on la solution titrante ?', 'Il manque la burette graduée.', 'Ajoutez la burette graduée.']),
  R('tenu', A => A.tenu('burette'), [
    'Qu’est-ce qui maintient la burette verticale ?',
    'La burette est tenue verticalement par une pince fixée à une potence.',
    'Approchez la potence du haut de la burette : sa pince s’y fixe.'], A => A.P('burette').map(p => p.uid)),
  R('sous', A => A.sur('burette', rec, 'pointe', 'col'), [
    'Où tombent les gouttes de solution titrante ?',
    `La pointe de la burette doit arriver juste au-dessus du ${rec === 'becher' ? 'bécher' : 'col de l’erlenmeyer'}.`,
    `Placez le ${rec === 'becher' ? 'bécher' : 'l’erlenmeyer'} sous la pointe de la burette (ou la burette au-dessus).`], A => [...A.P('burette'), ...A.P(rec)].map(p => p.uid)),
];

// ── 6. 1STL : extraction, décantation dans l'ampoule ──
const ampoule = {
  id: 'extrsolv-montage-ampoule', domaine: 'Extraire une espèce : quel solvant ?', niveau: 1, montage: true,
  titre: 'Construire et légender le montage de décantation (ampoule à décanter)',
  construire: () => ({
    enonce: 'On a agité dans une ampoule à décanter une solution aqueuse et du cyclohexane (densité 0,78), puis on a laissé décanter. On veut maintenant soutirer la phase du bas dans un bécher.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Assemblez le montage qui permet de soutirer la phase du bas. Attention : certaines pièces ne servent pas.',
        aide: 'L’ampoule doit être tenue, robinet en bas, au-dessus d’un récipient de recueil ; pensez à ce qui laisse entrer l’air quand le liquide s’écoule.',
        pieces: [['ampoule', { r: AQ, n: 0.3, r2: ORG, n2: 0.3 }], ['ampouleCoulee', { r: AQ, n: 0.5 }], ['potence'], ['becher'], ['bouchon'], ['entonnoir'], ['chauffeBallon']],
        regles: [
          regleIntrus('ampouleCoulee', [
            'L’ampoule de coulée sert à ajouter un réactif : est-ce la bonne verrerie pour séparer deux phases ?',
            'Pour séparer deux liquides non miscibles, on utilise l’ampoule à décanter (forme de poire, robinet en bas).',
            'Retirez l’ampoule de coulée.']),
          R('ampoule', A => A.a('ampoule'), ['Dans quelle verrerie les deux phases se séparent-elles ?', 'Il manque l’ampoule à décanter.', 'Ajoutez l’ampoule à décanter.']),
          R('tenu', A => A.tenu('ampoule'), [
            'Qu’est-ce qui maintient l’ampoule pendant que le liquide s’écoule ?',
            'L’ampoule à décanter est tenue par une pince (ou posée dans un anneau) fixée à une potence.',
            'Approchez la potence du col de l’ampoule : sa pince s’y fixe.'], A => A.P('ampoule').map(p => p.uid)),
          R('recueil', A => A.sur('ampoule', 'becher', 'pointe', 'col'), [
            'Où recueille-t-on la phase du bas ?',
            'Un bécher, posé sous la douille de l’ampoule, recueille la phase soutirée.',
            'Placez le bécher sous la pointe de l’ampoule.'], A => [...A.P('ampoule'), ...A.P('becher')].map(p => p.uid)),
          R('bouchon', A => !A.sur('bouchon', 'ampoule', 'bouchon', 'col'), [
            'Le liquide peut-il s’écouler si l’air ne peut pas entrer par le haut ?',
            'Pour soutirer, on retire le bouchon : sinon une dépression se crée dans l’ampoule et le liquide coule mal, voire plus du tout.',
            'Retirez le bouchon du haut de l’ampoule.'], A => A.P('bouchon').map(p => p.uid)),
          regleIntrus('entonnoir', ['Doit-on filtrer quelque chose ici ?', 'L’entonnoir ne sert pas : on ne filtre pas, on sépare deux phases liquides.', 'Retirez l’entonnoir.']),
          regleIntrus('chauffeBallon', ['Faut-il chauffer pour séparer deux phases ?', 'Pas de chauffage : la séparation se fait par simple décantation, à froid.', 'Retirez le chauffe-ballon.']),
          regleAir,
        ],
        reference: [['becher', {}, ['banc', 320]], ['ampoule', { r: AQ, n: 0.3, r2: ORG, n2: 0.3 }, ['sur', 'becher', 'pointe', 'col']], ['potence', {}, ['potence', 'ampoule']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'La phase la moins dense flotte au-dessus de l’autre.',
        legendes: [
          { id: 'amp', txt: 'Ampoule à décanter', cible: 'ampoule' }, { id: 'org', txt: 'Phase organique (cyclohexane)', cible: 'phaseHaut' },
          { id: 'aq', txt: 'Phase aqueuse', cible: 'phaseBas' }, { id: 'bec', txt: 'Bécher', cible: 'becher' }, { id: 'pot', txt: 'Potence', cible: 'potence' },
          { id: 'x1', txt: 'Ampoule de coulée', cible: null }, { id: 'x2', txt: 'Phase solide', cible: null },
        ],
        expl: 'Le cyclohexane (densité 0,78) est moins dense que la solution aqueuse : la phase organique est au-dessus, la phase aqueuse en dessous. On soutire la phase du bas dans le bécher, bouchon retiré.',
      },
      {
        id: 'phases', titre: 'Quelle phase en bas ?', q: 'Pourquoi la phase aqueuse se trouve-t-elle en bas de l’ampoule ?',
        aide: 'Comparez les densités.',
        o: [
          V('Elle est plus dense que le cyclohexane (densité 1,0 environ contre 0,78)', 'Deux liquides non miscibles se superposent : le plus dense en bas.'),
          F('Elle est plus abondante que la phase organique', 'Le volume ne décide pas de la position : seule la densité compte.'),
          F('L’eau est toujours en bas d’une ampoule à décanter', 'Pas toujours : avec le dichlorométhane (densité 1,33), la phase organique est en bas.'),
        ],
      },
    ],
    retenir: ['Décantation : ampoule à décanter tenue par une potence, bécher sous la douille, bouchon retiré pour soutirer.', 'La phase la plus dense est en bas ; on la soutire par le robinet.'],
  }),
};

// ── 7. 1STL : filtration sous vide (recristallisation) ──
const filtration = {
  id: 'recrist-montage-filtration', domaine: 'Recristalliser un solide', niveau: 1, montage: true,
  titre: 'Construire le montage de filtration sous vide',
  construire: () => ({
    enonce: 'Après une recristallisation, on récupère les cristaux d’acide benzoïque en les séparant de l’eau froide par une filtration sous vide, puis on les lave à l’eau glacée.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Assemblez le montage de filtration sous vide. Attention : certaines pièces ne servent pas.',
        aide: 'Le filtre est posé sur une fiole à paroi épaisse, dont la tubulure latérale est reliée à une trompe à eau.',
        pieces: [['fioleVide', { r: '#e0f2fe', n: 0.12 }], ['buchner'], ['vide'], ['potence'], ['erlenmeyer'], ['entonnoir'], ['becher']],
        regles: [
          regleIntrus('erlenmeyer', [
            'Un erlenmeyer peut-il être relié à une trompe à eau et supporter le vide ?',
            'L’erlenmeyer n’a pas de tubulure latérale et sa paroi mince pourrait imploser : on utilise une fiole à vide.',
            'Retirez l’erlenmeyer et prenez la fiole à vide.']),
          R('fiole', A => A.a('fioleVide'), ['Dans quoi le filtrat est-il recueilli ?', 'Il manque la fiole à vide (paroi épaisse, tubulure latérale).', 'Ajoutez la fiole à vide.']),
          regleIntrus('entonnoir', [
            'Un entonnoir simple permet-il d’aspirer et d’essorer les cristaux ?',
            'L’entonnoir simple sert à une filtration par gravité, lente : ici on utilise un entonnoir Büchner.',
            'Retirez l’entonnoir simple.']),
          R('buchner', A => A.sur('buchner', 'fioleVide', 'pointe', 'col'), [
            'Où pose-t-on le filtre ?',
            'L’entonnoir Büchner (papier filtre sur la plaque perforée) se place sur le col de la fiole à vide.',
            'Emboîtez la douille du Büchner dans le col de la fiole à vide.'], A => A.P('buchner').map(p => p.uid)),
          R('vide', A => A.branche('vide', 'fioleVide'), [
            'Qu’est-ce qui aspire le liquide à travers le filtre ?',
            'Il faut relier la tubulure latérale de la fiole à une trompe à eau par un tuyau à vide.',
            'Approchez le bout du tuyau à vide (l’anneau) de la tubulure latérale de la fiole.'], A => [...A.P('vide'), ...A.P('fioleVide')].map(p => p.uid)),
          R('tenu', A => A.tenu('fioleVide'), [
            'La fiole est-elle à l’abri d’un basculement pendant l’aspiration ?',
            'La fiole à vide est maintenue par une pince fixée à une potence.',
            'Approchez la potence du col de la fiole à vide.'], A => A.P('fioleVide').map(p => p.uid)),
          regleIntrus('becher', ['Le bécher fait-il partie du montage ?', 'Le bécher ne sert pas ici : le filtrat est recueilli dans la fiole à vide.', 'Retirez le bécher.']),
          regleAir,
        ],
        reference: [['fioleVide', { r: '#e0f2fe', n: 0.12 }, ['banc', 300]], ['buchner', {}, ['sur', 'fioleVide', 'pointe', 'col']], ['vide', {}, ['port', 'fioleVide', 'vide']], ['potence', {}, ['potence', 'fioleVide']]],
      },
      {
        id: 'trompe', titre: 'Pourquoi aspirer ?', q: 'Quel est l’intérêt de relier la fiole à une trompe à eau ?',
        aide: 'Comparez avec une filtration par simple gravité.',
        o: [
          V('L’aspiration fait passer le liquide beaucoup plus vite à travers le filtre et essore les cristaux', 'Les cristaux sont plus secs et la filtration plus rapide qu’avec un entonnoir simple.'),
          F('Elle refroidit le mélange pour faire cristalliser le produit', 'La cristallisation a eu lieu avant, dans le bain d’eau glacée ; la trompe n’agit que sur l’écoulement.'),
          F('Elle dissout les impuretés restées sur le filtre', 'L’aspiration ne dissout rien : ce sont les lavages qui entraînent les impuretés.'),
        ],
      },
      {
        id: 'lavage', titre: 'Le lavage', q: 'Pourquoi lave-t-on les cristaux avec de l’eau glacée, en petite quantité ?',
        aide: 'Pensez à la solubilité de l’acide benzoïque en fonction de la température.',
        o: [
          V('À froid, l’acide benzoïque est très peu soluble : on entraîne les impuretés sans redissoudre le produit', 'Une eau tiède ou un grand volume ferait perdre une partie des cristaux, donc du rendement.'),
          F('L’eau glacée fait grossir les cristaux', 'La taille des cristaux se décide pendant le refroidissement lent, pas au lavage.'),
          F('Pour que la trompe aspire mieux', 'La température de l’eau de lavage ne change pas l’efficacité de la trompe.'),
        ],
      },
    ],
    retenir: ['Filtration sous vide : entonnoir Büchner (papier filtre) sur une fiole à vide tenue par une potence, tubulure reliée à une trompe à eau.', 'On lave les cristaux à l’eau glacée, en petite quantité, pour ne pas les redissoudre.'],
  }),
};

// ── 8. TSTL : hydrodistillation ──
const hydro = {
  id: 'dist-montage-hydro', domaine: 'Distillation', niveau: 2, montage: true,
  titre: 'Construire et légender le montage d’hydrodistillation',
  construire: () => ({
    enonce: 'On extrait l’huile essentielle de lavande par hydrodistillation : les fleurs sont chauffées dans l’eau. La vapeur d’eau entraîne l’huile essentielle, qui est non miscible à l’eau et moins dense qu’elle. On recueille le distillat dans un erlenmeyer.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Choisissez le matériel et assemblez le montage d’hydrodistillation. Attention : certaines pièces ne servent pas.',
        aide: 'C’est un montage de distillation simple, dont le ballon contient de l’eau et la plante.',
        pieces: [['ballon', { r: '#dbeafe', n: 0.45 }], ['vegetal'], ['pierrePonce'], ['chauffeBallon'], ['elevateur', {}, 2], ['coude'], ['thermometre'], ['refrigerant'], ['erlenmeyer', { r: '#e0f2fe', n: 0.16, r2: ORG, n2: 0.07 }], ['vigreux'], ['ampouleCoulee', { r: AQ, n: 0.5 }], ['potence', {}, 2], ['eauIn'], ['eauOut']],
        regles: [
          R('ballon', A => A.a('ballon'), ['Dans quel récipient chauffe-t-on l’eau et la plante ?', 'Il manque le ballon à fond rond.', 'Ajoutez le ballon et posez-le dans le chauffe-ballon.']),
          regleChauffage(),
          R('plante', A => A.sur('vegetal', 'ballon', 'grain', 'dedans'), [
            'D’où vient l’huile essentielle ?',
            'Les fleurs de lavande sont placées dans le ballon, avec l’eau.',
            'Faites glisser le végétal broyé au fond du ballon.'], A => A.P('vegetal').map(p => p.uid)),
          regleIntrus('vigreux', ['A-t-on deux liquides miscibles aux températures d’ébullition proches à séparer ?', 'La colonne de Vigreux ne sert pas : l’huile et l’eau, non miscibles, se séparent ensuite par décantation.', 'Retirez la colonne de Vigreux.']),
          regleIntrus('ampouleCoulee', ['Ajoute-t-on un réactif pendant le chauffage ?', 'L’ampoule de coulée ne sert pas ici.', 'Retirez l’ampoule de coulée.']),
          regleTete('ballon'), regleThermo, regleRefriDist, regleRecueil, reglePonce(), regleTenusDist, regleElevateur, regleEauBranchee, regleEauSens, regleAir,
        ],
        reference: [['elevateur', {}, ['banc', 210]], ['chauffeBallon', {}, ['sur', 'elevateur', 'fond', 'plateau']], ['ballon', { r: '#dbeafe', n: 0.45 }, ['sur', 'chauffeBallon', 'fond', 'plateau']],
          ['vegetal', {}, ['sur', 'ballon', 'grain', 'dedans']], ['pierrePonce', {}, ['sur', 'ballon', 'grain', 'dedans']], ['coude', {}, ['sur', 'ballon', 'pointe', 'col']],
          ['thermometre', {}, ['sur', 'coude', 'pointe', 'col']], ['refrigerant', {}, ['sur', 'coude', 'col', 'pointe', 1]],
          ['erlenmeyer', { r: '#e0f2fe', n: 0.16, r2: ORG, n2: 0.07 }, ['sur', 'refrigerant', 'col', 'pointe']], ['elevateur', {}, ['elevateur', 'erlenmeyer']],
          ['potence', {}, ['potence', 'ballon']], ['potence', {}, ['potence', 'refrigerant']], ['eauIn', {}, ['eau', 'bas']], ['eauOut', {}, ['eau', 'haut']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Une étiquette ne sert pas.',
        aide: 'Dans le distillat, le liquide le moins dense flotte au-dessus.',
        legendes: [
          { id: 'ballon', txt: 'Ballon (eau + lavande)', cible: 'ballon' }, { id: 'tete', txt: 'Tête de distillation', cible: 'coude' },
          { id: 'refri', txt: 'Réfrigérant droit', cible: 'refrigerant' }, { id: 'huile', txt: 'Huile essentielle', cible: 'phaseHaut' },
          { id: 'eau', txt: 'Eau (phase aqueuse)', cible: 'phaseBas' }, { id: 'chauffe', txt: 'Chauffe-ballon', cible: 'chauffeBallon' },
          { id: 'x1', txt: 'Colonne de Vigreux', cible: null },
        ],
        expl: 'La vapeur d’eau entraîne l’huile essentielle ; le distillat se sépare en deux phases : l’huile essentielle, moins dense, au-dessus de l’eau.',
      },
      {
        id: 'principe', titre: 'Le principe', q: 'Pourquoi entraîner l’huile essentielle par la vapeur d’eau plutôt que la distiller seule ?',
        aide: 'Les constituants des huiles essentielles bouillent bien au-dessus de 100 °C et se dégradent à haute température.',
        o: [
          V('Entraînée par la vapeur d’eau, elle distille vers 100 °C, bien en dessous de sa propre température d’ébullition : elle n’est pas dégradée', 'Deux liquides non miscibles bouillent ensemble à une température inférieure à celle de chacun d’eux.'),
          F('L’eau dissout l’huile essentielle et l’emporte en solution', 'L’huile est non miscible à l’eau : elle n’y est pas dissoute, elle forme une phase à part.'),
          F('L’eau sert seulement à éviter que les fleurs brûlent', 'Elle évite aussi la surchauffe, mais surtout c’est sa vapeur qui entraîne l’huile essentielle.'),
        ],
      },
    ],
    retenir: ['Hydrodistillation : montage de distillation simple, ballon contenant l’eau et la plante.', 'La vapeur d’eau entraîne l’huile essentielle vers 100 °C ; le distillat décante en deux phases.'],
  }),
};

// ── 9. TSTL : titrage colorimétrique ──
const titrageColo = {
  id: 'ab-montage-titrage', domaine: 'Acides et bases', niveau: 1, montage: true,
  titre: 'Construire et légender le montage d’un titrage colorimétrique',
  construire: () => ({
    enonce: 'On titre 10,0 mL de vinaigre dilué, prélevés à la pipette jaugée, par une solution d’hydroxyde de sodium, en présence de quelques gouttes de phénolphtaléine.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Assemblez le montage du titrage. Attention : certaines pièces ne servent pas.',
        aide: 'La solution titrante est versée goutte à goutte, au-dessus de la solution titrée qu’on agite en continu.',
        pieces: [['burette', { r: '#e0f2fe', n: 0.85 }], ['eprouvette', { r: '#e0f2fe', n: 0.6 }], ['erlenmeyer', { r: '#f1f5f9', n: 0.3 }], ['agitateur'], ['barreau'], ['potence'], ['pipette', { r: '#f1f5f9', n: 0.6 }], ['chauffeBallon']],
        regles: [
          ...regleBurette('erlenmeyer'),
          ...regleAgite('erlenmeyer'),
          regleIntrus('pipette', ['La pipette jaugée intervient-elle pendant le titrage ?', 'La pipette jaugée sert avant : à prélever les 10,0 mL de vinaigre. Elle ne fait pas partie du montage.', 'Retirez la pipette jaugée.']),
          regleIntrus('chauffeBallon', ['Faut-il chauffer pour titrer ?', 'Pas de chauffage : le titrage se fait à température ambiante.', 'Retirez le chauffe-ballon.']),
          regleAir,
        ],
        reference: [['agitateur', {}, ['banc', 320]], ['erlenmeyer', { r: '#f1f5f9', n: 0.3 }, ['sur', 'agitateur', 'fond', 'plateau']], ['barreau', {}, ['sur', 'erlenmeyer', 'grain', 'dedans']],
          ['burette', { r: '#e0f2fe', n: 0.85 }, ['sur', 'erlenmeyer', 'pointe', 'col']], ['potence', {}, ['potence', 'burette']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'La solution titrante est dans la burette ; la solution titrée, avec l’indicateur, est dans l’erlenmeyer.',
        legendes: [
          { id: 'bu', txt: 'Burette graduée (solution titrante)', cible: 'burette' }, { id: 'er', txt: 'Erlenmeyer (solution titrée + indicateur)', cible: 'erlenmeyer' },
          { id: 'ag', txt: 'Agitateur magnétique', cible: 'agitateur' }, { id: 'ba', txt: 'Barreau aimanté', cible: 'barreau' }, { id: 'po', txt: 'Potence', cible: 'potence' },
          { id: 'x1', txt: 'Éprouvette graduée', cible: null }, { id: 'x2', txt: 'Pipette jaugée', cible: null },
        ],
        expl: 'La burette graduée, tenue par la potence, contient la solution titrante (hydroxyde de sodium) ; l’erlenmeyer contient le vinaigre et la phénolphtaléine, agités par le barreau aimanté sur l’agitateur magnétique.',
      },
      {
        id: 'equivalence', titre: 'Repérer l’équivalence', q: 'Quand arrête-t-on l’ajout de la solution d’hydroxyde de sodium ?',
        aide: 'La phénolphtaléine est incolore en milieu acide, rose en milieu basique.',
        o: [
          V('Dès que la teinte rose persiste après agitation : l’équivalence est atteinte, on lit le volume versé', 'Une goutte de soude en excès suffit à faire virer la phénolphtaléine : c’est le repère de l’équivalence.'),
          F('Quand la solution devient franchement rouge', 'On dépasserait largement l’équivalence : on s’arrête au premier virage persistant.'),
          F('Quand la burette est vide', 'Le volume versé n’a de sens qu’à l’équivalence, repérée par le changement de couleur.'),
        ],
      },
    ],
    retenir: ['Titrage colorimétrique : burette graduée tenue par une potence, au-dessus d’un erlenmeyer posé sur un agitateur magnétique (barreau aimanté).', 'L’équivalence est repérée par le changement de couleur persistant de l’indicateur.'],
  }),
};

// ── 10. TG : titrage pH-métrique ──
const titragePh = {
  id: 'titph-montage', domaine: 'Titrage pH-métrique', niveau: 1, montage: true,
  titre: 'Construire et légender le montage d’un titrage pH-métrique',
  construire: () => ({
    enonce: 'On titre 20,0 mL d’une solution d’acide éthanoïque par une solution d’hydroxyde de sodium en relevant le pH après chaque ajout, pour tracer la courbe pH = f(V).',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Assemblez le montage du titrage pH-métrique. Attention : certaines pièces ne servent pas.',
        aide: 'Il faut à la fois verser, agiter et mesurer le pH dans le même récipient : choisissez-le assez large.',
        pieces: [['burette', { r: '#e0f2fe', n: 0.85 }], ['becher', { r: '#f1f5f9', n: 0.42 }], ['erlenmeyer', { r: '#f1f5f9', n: 0.3 }], ['electrode'], ['cable'], ['phmetre'], ['agitateur'], ['barreau'], ['potence'], ['eprouvette', { r: '#e0f2fe', n: 0.6 }], ['thermometre']],
        regles: [
          regleIntrus('erlenmeyer', [
            'Peut-on faire entrer à la fois la burette et l’électrode dans le col d’un erlenmeyer ?',
            'Le col de l’erlenmeyer est trop étroit pour la burette et l’électrode : on titre dans un bécher.',
            'Retirez l’erlenmeyer et prenez un bécher.']),
          R('becher', A => A.a('becher'), ['Dans quel récipient titre-t-on ?', 'Il manque le bécher.', 'Ajoutez le bécher et posez-le sur l’agitateur.']),
          ...regleBurette('becher'),
          R('electrode', A => A.sur('electrode', 'becher', 'pointe', 'col'), [
            'Comment mesure-t-on le pH de la solution pendant le titrage ?',
            'L’électrode de pH plonge dans la solution du bécher, à côté de la burette.',
            'Faites glisser l’électrode dans le bécher, sur le côté.'], A => A.P('electrode').map(p => p.uid)),
          R('cable', A => A.branche('cable', 'electrode') && A.a('phmetre'), [
            'Où lit-on la valeur du pH ?',
            'L’électrode est reliée par son câble au pH-mètre, posé sur la paillasse.',
            'Ajoutez le pH-mètre, puis approchez le bout du câble du haut de l’électrode.'], A => [...A.P('cable'), ...A.P('electrode')].map(p => p.uid)),
          ...regleAgite('becher'),
          regleIntrus('thermometre', ['Faut-il un thermomètre pour suivre ce titrage ?', 'Le thermomètre ne sert pas : on suit le pH, mesuré par l’électrode.', 'Retirez le thermomètre.']),
          regleAir,
        ],
        reference: [['agitateur', {}, ['banc', 250]], ['becher', { r: '#f1f5f9', n: 0.42 }, ['sur', 'agitateur', 'fond', 'plateau']], ['barreau', {}, ['sur', 'becher', 'grain', 'dedans']],
          ['burette', { r: '#e0f2fe', n: 0.85 }, ['sur', 'becher', 'pointe', 'col', 2]], ['electrode', {}, ['sur', 'becher', 'pointe', 'col', 1]],
          ['phmetre', {}, ['banc', 470]], ['cable', {}, ['port', 'electrode', 'prise']], ['potence', {}, ['potence', 'burette']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'L’électrode plonge dans la solution ; elle est reliée à l’appareil qui affiche le pH.',
        legendes: [
          { id: 'bu', txt: 'Burette graduée (solution titrante)', cible: 'burette' }, { id: 'be', txt: 'Bécher (solution titrée)', cible: 'becher' },
          { id: 'el', txt: 'Électrode de pH', cible: 'electrode' }, { id: 'ph', txt: 'pH-mètre', cible: 'phmetre' },
          { id: 'ag', txt: 'Agitateur magnétique', cible: 'agitateur' }, { id: 'ba', txt: 'Barreau aimanté', cible: 'barreau' },
          { id: 'x1', txt: 'Thermomètre', cible: null }, { id: 'x2', txt: 'Erlenmeyer', cible: null },
        ],
        expl: 'La burette verse la solution titrante dans le bécher agité ; l’électrode de pH, reliée au pH-mètre, mesure le pH après chaque ajout.',
      },
      {
        id: 'lecture', titre: 'Lire le pH', q: 'Pourquoi attend-on, en agitant, que la valeur se stabilise avant de lire le pH ?',
        aide: 'Juste après un ajout, le mélange n’est pas encore uniforme.',
        o: [
          V('Pour que le mélange soit homogène et que la transformation soit terminée : la valeur lue est alors celle de toute la solution', 'Sans attendre, on lirait le pH d’une zone mal mélangée, près de l’arrivée de la solution titrante.'),
          F('Pour laisser l’électrode refroidir', 'L’électrode ne chauffe pas ; on attend que la solution soit homogène.'),
          F('Pour que le barreau aimanté s’arrête', 'On agite en continu : c’est l’agitation qui rend le mélange homogène.'),
        ],
      },
    ],
    retenir: ['Titrage pH-métrique : burette tenue par une potence au-dessus d’un bécher agité ; électrode de pH dans la solution, reliée au pH-mètre.', 'On relève le pH après chaque ajout, une fois la valeur stable, pour tracer pH = f(V).'],
  }),
};

// ── 11. 2GT : préparer la cuve et la plaque d'une chromatographie sur couche mince ──
const ELU = '#e0f2fe';
const cuveDe = A => { const p = A.P('plaqueCcm')[0]; if (!p) return null; return p.liens.map(l => A.pieces.find(q => q.uid === l.h)).find(q => q && (q.v === 'cuveCcm' || q.v === 'cuveCcmB')) || null; };
const ccm = {
  id: 'ccm2gt-montage-cuve', domaine: 'Chromatographie sur couche mince (2GT)', niveau: 1, montage: true,
  titre: 'Construire et légender le dispositif de la chromatographie sur couche mince',
  construire: () => ({
    enonce: 'On veut comparer un arôme de synthèse et un arôme naturel. Trois dépôts (synthèse, naturel, référence) ont été faits sur la ligne tracée au crayon, 1 cm au-dessus du bord inférieur d’une plaque de silice. Il faut maintenant préparer la cuve et lancer l’élution. Deux cuves sont disponibles : observez le niveau d’éluant dans chacune.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le dispositif', q: 'Placez la plaque dans la bonne cuve et fermez-la. Attention : certaines pièces ne servent pas.',
        aide: 'Les dépôts ne doivent pas être mouillés par l’éluant avant le début de la migration.',
        pieces: [['cuveCcm', { r: ELU, n: 0.08 }], ['cuveCcmB', { r: ELU, n: 0.28 }], ['plaqueCcm'], ['couvercle'], ['chauffeBallon'], ['entonnoir']],
        regles: [
          regleIntrus('chauffeBallon', ['Faut-il chauffer pour faire migrer l’éluant ?', 'Pas de chauffage : l’éluant monte tout seul dans la silice, par capillarité.', 'Retirez le chauffe-ballon.']),
          regleIntrus('entonnoir', ['Doit-on filtrer quelque chose ?', 'L’entonnoir ne sert pas : on ne filtre rien dans une chromatographie sur couche mince.', 'Retirez l’entonnoir.']),
          R('plaque', A => A.sur('plaqueCcm', ['cuveCcm', 'cuveCcmB'], 'pointe', 'col'), [
            'Où place-t-on la plaque pour que l’éluant puisse la parcourir ?',
            'La plaque se place debout dans une cuve, le bas de la plaque (côté ligne de dépôt) plongeant dans l’éluant.',
            'Faites glisser la plaque dans une des deux cuves.'], A => A.P('plaqueCcm').map(p => p.uid)),
          R('niveau', A => { const c = cuveDe(A); return !!c && c.v === 'cuveCcm'; }, [
            'Où se trouve la ligne de dépôt par rapport à la surface de l’éluant ?',
            'Dans la cuve B, l’éluant monte plus haut que la ligne de dépôt : les dépôts se dissoudraient dans l’éluant au lieu de migrer sur la plaque.',
            'Choisissez la cuve A : son niveau d’éluant reste sous la ligne de dépôt.'], A => [...A.P('plaqueCcm'), ...A.P('cuveCcmB')].map(p => p.uid)),
          regleIntrus('cuveCcmB', ['Une seule cuve est nécessaire.', 'La cuve B ne sert pas : son niveau d’éluant est trop haut.', 'Retirez la cuve B de la paillasse.']),
          R('couvercle', A => A.sur('couvercle', ['cuveCcm', 'cuveCcmB'], 'bouchon', 'col'), [
            'Que deviennent l’éluant et ses vapeurs si la cuve reste ouverte ?',
            'La cuve doit rester fermée : l’air se sature en vapeur d’éluant, l’éluant monte régulièrement et les vapeurs ne se répandent pas dans la salle.',
            'Posez le couvercle sur la cuve.'], A => A.P('couvercle').map(p => p.uid)),
          regleAir,
        ],
        reference: [['cuveCcm', { r: ELU, n: 0.08 }, ['banc', 320]], ['plaqueCcm', {}, ['sur', 'cuveCcm', 'pointe', 'col']], ['couvercle', {}, ['sur', 'cuveCcm', 'bouchon', 'col']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'La phase stationnaire est fixe ; la phase mobile se déplace.',
        legendes: [
          { id: 'cuve', txt: 'Cuve à chromatographie', cible: 'cuveCcm' }, { id: 'plaque', txt: 'Plaque de CCM (phase stationnaire)', cible: 'plaqueCcm' },
          { id: 'eluant', txt: 'Éluant (phase mobile)', cible: 'eluant' }, { id: 'couv', txt: 'Couvercle', cible: 'couvercle' },
          { id: 'x1', txt: 'Burette graduée', cible: null }, { id: 'x2', txt: 'Réfrigérant', cible: null },
        ],
        expl: 'La plaque de silice est la phase stationnaire ; l’éluant, qui monte le long de la plaque, est la phase mobile. La cuve fermée se sature en vapeur d’éluant.',
      },
      {
        id: 'ligne', titre: 'La ligne de dépôt', q: 'Pourquoi la ligne de dépôt doit-elle rester au-dessus de la surface de l’éluant ?',
        aide: 'Pensez à ce qui arrive aux espèces déposées si l’éluant les touche dès le départ.',
        o: [
          V('Pour que les espèces déposées soient entraînées par l’éluant qui monte, au lieu de se dissoudre dans le fond de la cuve', 'Les dépôts doivent partir ensemble de la même ligne : c’est ce qui permet de comparer les distances parcourues.'),
          F('Pour que la plaque ne touche pas le fond de la cuve', 'La plaque peut toucher le fond : c’est le niveau de l’éluant qui compte, pas la position du bas de la plaque.'),
          F('Pour que l’éluant s’évapore moins vite', 'L’évaporation dépend de la fermeture de la cuve, pas de la position de la ligne de dépôt.'),
        ],
      },
      {
        id: 'crayon', titre: 'Au crayon ou au stylo ?', q: 'Pourquoi trace-t-on la ligne de dépôt au crayon à papier et non au stylo à bille ?',
        aide: 'Une encre contient des colorants, que l’éluant peut entraîner.',
        o: [
          V('L’encre du stylo contient des colorants que l’éluant entraînerait : ils s’ajouteraient aux taches ; le graphite, lui, ne migre pas', 'Le crayon ne perturbe pas le chromatogramme : seules les espèces déposées migrent.'),
          F('Le crayon laisse un trait plus fin', 'Ce n’est pas la finesse du trait qui compte, mais ce que l’éluant peut entraîner.'),
          F('Le stylo abîme la couche de silice', 'La silice n’est pas abîmée par le stylo : c’est l’encre qui migrerait.'),
        ],
      },
    ],
    retenir: ['Une plaque de CCM se place debout dans une cuve fermée, la ligne de dépôt (tracée au crayon) au-dessus de la surface de l’éluant.', 'La plaque de silice est la phase stationnaire ; l’éluant, qui monte, est la phase mobile.'],
  }),
};

// ── 12. 2GT : préparer une solution par dilution (pipette jaugée, fiole jaugée) ──
const SM = '#7dd3fc', EAU = '#e0f2fe';
const dilution = {
  id: 'dil2gt-montage-verrerie', domaine: 'Solutions et concentration', niveau: 1, montage: true,
  titre: 'Choisir la verrerie et construire le montage d’une dilution',
  construire: () => ({
    enonce: 'On dispose d’une solution mère de sulfate de cuivre de concentration en masse 20 g/L. On veut préparer 100,0 mL d’une solution fille dix fois moins concentrée : il faut prélever 10,0 mL de solution mère. On prépare le prélèvement, puis la fiole.',
    etapes: [
      {
        id: 'prel', type: 'montage', titre: 'Prélever la solution mère', q: 'Assemblez le matériel qui permet de prélever 10,0 mL de solution mère avec précision. Attention : certaines pièces ne servent pas.',
        aide: 'Le volume à prélever doit être exact : choisissez la verrerie jaugée. On ne plonge jamais la pipette directement dans le flacon de solution mère.',
        pieces: [['becher', { r: SM, n: 0.5 }], ['pipette', { r: SM, n: 0.62 }], ['propipette'], ['eprouvette', { r: EAU, n: 0.4 }], ['erlenmeyer', { r: EAU, n: 0.3 }]],
        regles: [
          regleIntrus('eprouvette', ['Une éprouvette graduée donne-t-elle un volume aussi précis qu’une pipette jaugée ?', 'L’éprouvette graduée est moins précise : pour prélever un volume exact, on utilise une pipette jaugée.', 'Retirez l’éprouvette graduée.']),
          R('becher', A => A.a('becher'), ['Dans quoi prend-on un peu de solution mère ?', 'On verse un peu de solution mère dans un bécher : on ne pipette jamais directement dans le flacon, qu’on contaminerait.', 'Ajoutez le bécher de solution mère.']),
          R('pipette', A => A.a('pipette'), ['Avec quoi prélève-t-on un volume exact ?', 'Il manque la pipette jaugée.', 'Ajoutez la pipette jaugée.']),
          R('plonge', A => A.sur('pipette', 'becher', 'pointe', 'col'), [
            'Où se trouve la pointe de la pipette quand on aspire ?',
            'La pointe de la pipette plonge dans la solution du bécher.',
            'Faites glisser la pipette dans le bécher, pointe vers le bas.'], A => [...A.P('pipette'), ...A.P('becher')].map(p => p.uid)),
          R('propipette', A => A.sur('propipette', 'pipette', 'pointe', 'col'), [
            'Comment aspire-t-on la solution sans la pipeter à la bouche ?',
            'On aspire le liquide avec une propipette (poire en caoutchouc) placée en haut de la pipette : on ne pipete jamais à la bouche.',
            'Placez la propipette sur le haut de la pipette.'], A => [...A.P('propipette'), ...A.P('pipette')].map(p => p.uid)),
          regleIntrus('erlenmeyer', ['L’erlenmeyer intervient-il dans le prélèvement ?', 'L’erlenmeyer ne sert pas : le prélèvement se fait dans un bécher, et la dilution dans une fiole jaugée.', 'Retirez l’erlenmeyer.']),
          regleAir,
        ],
        reference: [['becher', { r: SM, n: 0.5 }, ['banc', 320]], ['pipette', { r: SM, n: 0.62 }, ['sur', 'becher', 'pointe', 'col']], ['propipette', {}, ['sur', 'pipette', 'pointe', 'col']]],
      },
      {
        id: 'fiole', type: 'montage', titre: 'Préparer la solution fille', q: 'Assemblez le matériel qui permet de verser les 10,0 mL prélevés, puis d’ajuster le volume à 100,0 mL. Attention : certaines pièces ne servent pas.',
        aide: 'Le volume final doit être exact : le niveau est ajusté au trait de jauge.',
        pieces: [['fiole', { r: EAU, n: 0.3 }], ['pipette', { r: SM, n: 0.62 }], ['pissette'], ['becher', { r: EAU, n: 0.4 }], ['eprouvette', { r: EAU, n: 0.4 }]],
        regles: [
          regleIntrus('eprouvette', ['Une éprouvette graduée permet-elle d’ajuster le volume final à 100,0 mL avec précision ?', 'L’éprouvette est moins précise : le volume final se prépare dans une fiole jaugée.', 'Retirez l’éprouvette graduée.']),
          regleIntrus('becher', ['Un bécher permet-il d’obtenir exactement 100,0 mL ?', 'Les graduations d’un bécher sont approximatives : le volume final se prépare dans une fiole jaugée.', 'Retirez le bécher.']),
          R('fiole', A => A.a('fiole'), ['Dans quoi prépare-t-on la solution fille, de volume connu avec précision ?', 'Il manque la fiole jaugée de 100,0 mL.', 'Ajoutez la fiole jaugée.']),
          R('verse', A => A.sur('pipette', 'fiole', 'pointe', 'col'), [
            'Où vide-t-on la pipette ?',
            'La pointe de la pipette jaugée vient dans le col de la fiole jaugée, qui contient déjà un peu d’eau distillée.',
            'Faites glisser la pipette dans le col de la fiole jaugée.'], A => [...A.P('pipette'), ...A.P('fiole')].map(p => p.uid)),
          R('pissette', A => A.a('pissette'), ['Avec quoi complète-t-on jusqu’au trait de jauge ?', 'On complète avec de l’eau distillée, versée à la pissette (en fin de remplissage, goutte à goutte).', 'Ajoutez la pissette d’eau distillée.']),
          regleAir,
        ],
        reference: [['fiole', { r: EAU, n: 0.3 }, ['banc', 260]], ['pipette', { r: SM, n: 0.62 }, ['sur', 'fiole', 'pointe', 'col']], ['pissette', {}, ['banc', 430]]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'fiole', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Une étiquette ne sert pas.',
        aide: 'La verrerie jaugée est celle dont le volume est garanti avec précision.',
        legendes: [
          { id: 'fiole', txt: 'Fiole jaugée', cible: 'fiole' }, { id: 'pip', txt: 'Pipette jaugée', cible: 'pipette' },
          { id: 'piss', txt: 'Pissette d’eau distillée', cible: 'pissette' }, { id: 'x1', txt: 'Burette graduée', cible: null },
        ],
        expl: 'La pipette jaugée prélève un volume exact de solution mère ; la fiole jaugée contient un volume exact de solution fille, ajusté au trait de jauge avec la pissette d’eau distillée.',
      },
      {
        id: 'calcul', titre: 'La concentration de la solution fille', q: 'On prélève 10,0 mL de la solution mère à 20 g/L, et on complète à 100,0 mL avec de l’eau distillée. Quelle est la concentration en masse de la solution fille ?',
        aide: 'Le volume est multiplié par 10 : la quantité de soluté prélevée se retrouve dans un volume dix fois plus grand.',
        o: [
          V('2,0 g/L', 'La masse de soluté prélevée ne change pas, mais elle est répartie dans un volume dix fois plus grand : 20 g/L ÷ 10 = 2,0 g/L.'),
          F('200 g/L', 'On a multiplié au lieu de diviser : une dilution diminue la concentration.'),
          F('20 g/L', 'La concentration change : le volume de la solution a été multiplié par 10.'),
        ],
      },
    ],
    retenir: ['Pour prélever ou préparer un volume avec précision : verrerie jaugée (pipette jaugée, fiole jaugée), pas d’éprouvette ni de bécher.', 'Dilution : facteur de dilution = V fille ÷ V prélevé ; la concentration est divisée par ce facteur.'],
  }),
};

// ── 13. TSTL : mesurer la conductance d'une solution étalon (même cellule, même température) ──
const ETALON = '#bae6fd';
const conductimetrie = {
  id: 'cet-montage-cellule', domaine: 'Dosage par étalonnage conductimétrique', niveau: 1, montage: true,
  titre: 'Construire et légender le montage de mesure de la conductance d’un étalon',
  construire: () => ({
    enonce: 'Pour doser une solution par étalonnage conductimétrique, on mesure la conductance de plusieurs solutions étalons de concentrations connues, puis celle de la solution à doser. Toutes les mesures doivent se faire dans les mêmes conditions : même cellule, même soluté, même température. On prépare la mesure de la conductance d’un étalon.',
    etapes: [
      {
        id: 'm', type: 'montage', titre: 'Construire le montage', q: 'Assemblez le montage qui permet de mesurer la conductance d’une solution étalon dans les mêmes conditions que les autres mesures. Attention : certaines pièces ne servent pas.',
        aide: 'La conductance dépend de la cellule, de la concentration, mais aussi d’une autre grandeur qu’il faut contrôler pendant toute la série de mesures.',
        pieces: [['becher', { r: ETALON, n: 0.5 }], ['cellule'], ['cableCond'], ['conductimetre'], ['thermometre'], ['electrode'], ['burette', { r: '#e0f2fe', n: 0.85 }]],
        regles: [
          regleIntrus('electrode', ['L’électrode de pH mesure-t-elle la conductance d’une solution ?', 'L’électrode de pH mesure le pH, pas la conductance : il faut une cellule conductimétrique.', 'Retirez l’électrode de pH.']),
          regleIntrus('burette', ['Verse-t-on quelque chose dans la solution étalon pendant la mesure ?', 'On ne verse rien : l’étalon est déjà préparé, et ce n’est pas un titrage. La burette ne sert pas.', 'Retirez la burette.']),
          R('becher', A => A.a('becher'), ['Dans quoi se trouve la solution étalon ?', 'Il manque le bécher contenant la solution étalon.', 'Ajoutez le bécher.']),
          R('cellule', A => A.sur('cellule', 'becher', 'pointe', 'col'), [
            'Comment mesure-t-on la conductance de la solution ?',
            'La cellule conductimétrique plonge dans la solution : ses deux plaques doivent être entièrement immergées.',
            'Faites glisser la cellule dans le bécher, plaques vers le bas.'], A => [...A.P('cellule'), ...A.P('becher')].map(p => p.uid)),
          R('cable', A => A.branche('cableCond', 'cellule') && A.a('conductimetre'), [
            'Où lit-on la valeur de la conductance ?',
            'La cellule est reliée par son câble au conductimètre, posé sur la paillasse.',
            'Ajoutez le conductimètre, puis approchez le bout du câble du haut de la cellule.'], A => [...A.P('cableCond'), ...A.P('cellule')].map(p => p.uid)),
          R('thermo', A => A.sur('thermometre', 'becher', 'pointe', 'col'), [
            'Quelle autre grandeur faut-il connaître et garder identique pour toutes les mesures ?',
            'La conductance dépend de la température : un thermomètre plonge dans la solution pour la contrôler.',
            'Faites glisser le thermomètre dans le bécher, à côté de la cellule.'], A => [...A.P('thermometre'), ...A.P('becher')].map(p => p.uid)),
          regleAir,
        ],
        reference: [['becher', { r: ETALON, n: 0.5 }, ['banc', 250]], ['cellule', {}, ['sur', 'becher', 'pointe', 'col', 1]], ['thermometre', {}, ['sur', 'becher', 'pointe', 'col', 2]],
          ['conductimetre', {}, ['banc', 470]], ['cableCond', {}, ['port', 'cellule', 'prise']]],
      },
      {
        id: 'leg', type: 'legendeMontage', source: 'm', titre: 'Légender le schéma',
        q: 'Touchez une étiquette, puis l’endroit qu’elle désigne sur votre schéma. Deux étiquettes ne servent pas.',
        aide: 'La cellule plonge dans la solution ; elle est reliée à l’appareil qui affiche la valeur mesurée.',
        legendes: [
          { id: 'be', txt: 'Bécher (solution étalon)', cible: 'becher' }, { id: 'ce', txt: 'Cellule conductimétrique', cible: 'cellule' },
          { id: 'co', txt: 'Conductimètre', cible: 'conductimetre' }, { id: 'th', txt: 'Thermomètre', cible: 'thermometre' },
          { id: 'x1', txt: 'Électrode de pH', cible: null }, { id: 'x2', txt: 'Burette graduée', cible: null },
        ],
        expl: 'La cellule conductimétrique, reliée au conductimètre, plonge dans la solution étalon ; le thermomètre permet de vérifier que la température est la même pour toutes les mesures.',
      },
      {
        id: 'temperature', titre: 'Pourquoi mesurer la température ?', q: 'Pourquoi note-t-on la température de la solution à chaque mesure de conductance ?',
        aide: 'Les ions se déplacent plus ou moins facilement selon l’agitation thermique.',
        o: [
          V('Parce que la conductance dépend de la température : pour comparer les étalons et la solution à doser, il faut les mesurer à la même température', 'La mobilité des ions varie avec la température : une mesure faite à une autre température ne serait pas comparable à la droite d’étalonnage.'),
          F('Parce que la concentration d’une solution change quand on la chauffe', 'La concentration ne dépend pas de la température dans ce contexte : c’est la conductance mesurée qui varie.'),
          F('Parce que la cellule ne fonctionne qu’à 25 °C', 'La cellule fonctionne à d’autres températures ; mais la conductance mesurée dépend de la température, qu’il faut donc contrôler.'),
        ],
      },
      {
        id: 'rincage', titre: 'Entre deux mesures', q: 'Entre deux mesures, pourquoi rince-t-on soigneusement la cellule à l’eau distillée ?',
        aide: 'Pensez à ce qui reste sur la cellule après une mesure.',
        o: [
          V('Pour éliminer les ions de la solution précédente, qui modifieraient la conductance de la solution suivante', 'Des ions restés sur la cellule s’ajouteraient à ceux de la solution suivante et fausseraient la valeur mesurée.'),
          F('Pour refroidir la cellule entre deux mesures', 'Le rinçage sert à retirer les ions de la solution précédente, pas à refroidir.'),
          F('Pour augmenter la conductivité de la solution suivante', 'On cherche à ne pas modifier la solution : le rinçage évite justement qu’elle soit contaminée.'),
        ],
      },
    ],
    retenir: ['Mesure de la conductance d’un étalon : bécher contenant la solution, cellule conductimétrique plongée (plaques immergées) et reliée au conductimètre, thermomètre pour contrôler la température.', 'Même cellule, même soluté, même température pour tous les étalons et la solution à doser ; la cellule est rincée à l’eau distillée entre deux mesures.'],
  }),
};

export const EXERCICES = [reflux2gt, dsimple, fractionnee, coulee, deanStark, ampoule, filtration, hydro, titrageColo, titragePh, ccm, dilution, conductimetrie];
