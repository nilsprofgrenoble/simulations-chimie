// S'APP « sans calcul » des chapitres de terminale STL qui n'en avaient aucun (17 déc. 2026, demande de Nils).
// Règle : un S'APP ne calcule jamais ; il fait comprendre la situation (sens d'une grandeur, données utiles, relation à choisir sans l'appliquer, schéma à légender).
// Chaque exercice est rattaché à une capacité exigible, citée mot pour mot du BO (jamais montrée à l'élève).
import { RAD_DOM, OST_DOM, PIL_DOM, RFL_DOM, NOX_DOM, COL_DOM, SPE_DOM, SOL_DOM, ELE_DOM } from './sappTstlDomaines.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];

// ───────────── Radioactivité (PCM) ─────────────
// Capacités exigibles (programme de PCM de terminale STL) :
//   [ACT] « Définir l'activité et son unité (le becquerel). »
//   [LAMBDA] « Relier la constante de désintégration λ au temps de demi-vie. »
export const SAPP_TSTL_SIT = [
  {
    id: 'rad-sapp-iode', domaine: RAD_DOM, niveau: 1, titre: 'Source d’iode 131 : de l’étiquette à la constante de désintégration',
    construire: () => ({
      enonce: 'Un service de médecine nucléaire reçoit une source d’iode 131, utilisée pour soigner la thyroïde. L’étiquette indique : « activité 400\u00a0MBq ; demi-vie 8,0 jours ». La source est livrée en 8 heures dans un conteneur en plomb de 3\u00a0cm d’épaisseur. On veut connaître la constante de désintégration λ de l’iode 131.',
      etapes: [
        { id: 'sens', titre: 'Que veut dire « 400 MBq » ?', q: 'Que signifie l’activité de 400\u00a0MBq écrite sur l’étiquette ?',
          aide: 'Le becquerel (Bq) est l’unité d’activité : 1 Bq = 1 désintégration par seconde. « M » signifie « million ».',
          o: [
            V('La source subit 400 millions de désintégrations par seconde', 'L’activité est le nombre de désintégrations par seconde : 1 Bq = 1 désintégration par seconde, donc 400 MBq = 400 millions par seconde.'),
            F('La source contient 400 millions de noyaux radioactifs au moment de la livraison', 'Ce serait le nombre de noyaux N, qui se compte sans unité. L’activité compte des désintégrations par unité de temps.'),
            F('La source subit 400 millions de désintégrations par heure', 'Le becquerel est lié à la seconde, pas à l’heure.'),
          ] },
        { id: 'donnee', titre: 'Quelle donnée utile ?', q: 'Pour trouver la constante de désintégration λ, quelle donnée de l’énoncé est utile ?',
          aide: 'Une relation relie λ à une seule durée caractéristique de la source.',
          o: [
            F('L’épaisseur du conteneur de plomb, 3\u00a0cm', 'Le conteneur protège du rayonnement ; il ne change pas la vitesse de désintégration des noyaux.'),
            F('La durée de livraison, 8 heures', 'La durée de livraison n’intervient pas dans λ, qui est une propriété du noyau d’iode 131.'),
            V('Le temps de demi-vie de l’iode 131', 'λ et le temps de demi-vie t½ sont reliés : c’est la seule donnée qui caractérise la décroissance du noyau.'),
            F('L’utilisation médicale (la thyroïde)', 'L’usage de la source ne dit rien sur la vitesse de désintégration.'),
          ] },
        { id: 'relation', titre: 'Quelle relation choisir ?', q: 'Quelle relation relie la constante de désintégration λ au temps de demi-vie t½ ? (on ne calcule pas)',
          aide: 'Plus la demi-vie est longue, plus les noyaux se désintègrent lentement : λ est petite.',
          o: [
            V('λ est égale à ln 2 divisée par t½', 'Quand t½ augmente, λ diminue : la relation choisie est un quotient.'),
            F('λ est simplement l’inverse de la demi-vie', 'Cette relation oublie le facteur ln 2 : après une durée t½, il reste la moitié des noyaux, pas zéro.'),
            F('λ est égale à t½ divisée par ln 2', 'Elle ferait augmenter λ avec t½ : une source de longue demi-vie se désintégrerait plus vite, ce qui est faux.'),
          ] },
        { id: 'unite', titre: 'Quelle unité pour λ ?', q: 'Avec une demi-vie donnée en jours, dans quelle unité λ s’exprime-t-elle naturellement ?',
          aide: 'λ est l’inverse d’une durée.',
          o: [
            F('En becquerels (Bq), l’unité de l’activité de la source', 'Le becquerel est l’unité de l’activité A, pas de λ.'),
            V('En jours⁻¹, ou en s⁻¹ si la demi-vie est en secondes', 'λ varie comme l’inverse d’une durée.'),
            F('En jours, comme la demi-vie dont elle se déduit', 'λ est l’inverse d’une durée, pas une durée.'),
          ] },
      ],
      retenir: ['Activité en becquerels : 1 Bq = 1 désintégration par seconde.', 'Une seule donnée caractérise la décroissance d’un noyau : sa demi-vie. λ = ln 2 / t½.', 'Le conteneur et la durée de livraison sont inutiles pour λ.'],
    }),
  },

  // ───────────── Ondes stationnaires ─────────────
  // Capacités exigibles (programme de SPCL de terminale STL, « Ondes ») :
  //   [LAMBDA] « Établir la relation entre la longueur d’onde et la distance entre deux nœuds ou deux ventres. »
  //   [MODES] « Interpréter les modes propres à l’aide du modèle des ondes stationnaires. »
  {
    id: 'ost-sapp-corde', domaine: OST_DOM, niveau: 1, titre: 'Corde de guitare : lire le schéma de l’onde stationnaire',
    construire: () => ({
      enonce: 'Une corde de longueur L est fixée à ses deux extrémités. Un vibreur l’excite à une fréquence de 120\u00a0Hz : on observe trois fuseaux, comme sur le schéma. On veut relier la longueur L de la corde à la longueur d’onde λ de l’onde.',
      etapes: [
        { id: 'schema', type: 'legende', schema: 'corde', titre: 'Légender le schéma', q: 'Placez chaque étiquette dans le cadre qui convient. Deux étiquettes ne servent pas.',
          aide: 'Un nœud est un point qui ne bouge jamais ; un ventre est un point où l’amplitude est maximale. Observez la flèche du bas : elle va d’un bout à l’autre de la corde.',
          zones: [{ id: 'noeud', bonne: 'noeud' }, { id: 'ventre', bonne: 'ventre' }, { id: 'entreNoeuds', bonne: 'dist' }, { id: 'longueur', bonne: 'long' }],
          termes: [['noeud', 'Un nœud'], ['ventre', 'Un ventre'], ['dist', 'Distance entre deux nœuds consécutifs'], ['long', 'Longueur L de la corde'], ['per', 'Période T de l’onde'], ['prog', 'Sens de propagation de l’onde']],
          expl: 'Les points immobiles (cercles blancs) sont des nœuds ; au milieu d’un fuseau, la corde s’écarte le plus : c’est un ventre. La flèche du milieu mesure la distance entre deux nœuds consécutifs, celle du bas la longueur L de la corde. Une onde stationnaire ne se propage pas, et la période T ne se lit pas sur un schéma de la corde à un instant.' },
        { id: 'noeuds', titre: 'Compter les nœuds', q: 'Combien y a-t-il de nœuds sur le schéma, les deux extrémités fixées comprises ?',
          aide: 'Les deux bouts de la corde ne bougent pas : ce sont des nœuds.',
          o: [
            F('3 nœuds, comme le nombre de fuseaux', 'Il y a un nœud de plus que de fuseaux : chaque fuseau est limité par deux nœuds.'),
            V('4 nœuds, extrémités comprises', '3 fuseaux sont limités par 4 nœuds, les deux extrémités comprises.'),
            F('2 nœuds, seulement les extrémités', 'Les points immobiles entre les deux ventres sont aussi des nœuds.'),
          ] },
        { id: 'relation', titre: 'Quelle relation choisir ?', q: 'Quelle relation relie L à la longueur d’onde λ pour ce schéma ? (on ne calcule pas)',
          aide: 'Un fuseau mesure la distance entre deux nœuds consécutifs, soit une demi-longueur d’onde. Combien de fuseaux dans L ?',
          o: [
            V('L vaut trois demi-longueurs d’onde, soit trois fuseaux', 'La distance entre deux nœuds consécutifs vaut λ / 2, et la corde contient 3 fuseaux.'),
            F('L vaut trois longueurs d’onde, une par fuseau', 'Un fuseau ne mesure pas λ mais λ / 2 : la distance entre deux nœuds consécutifs est la moitié de la longueur d’onde.'),
            F('L vaut une seule demi-longueur d’onde, comme pour un fuseau', 'Cela correspond à un seul fuseau ; ici il y en a trois.'),
          ] },
        { id: 'inutile', titre: 'Donnée utile ou non ?', q: 'Pour obtenir λ à partir de L, quelle donnée de l’énoncé est inutile ?',
          aide: 'La relation choisie ne contient que L, λ et le nombre de fuseaux.',
          o: [
            F('La longueur L de la corde, qui sert à repérer les nœuds', 'Elle figure dans la relation entre L et λ : elle est nécessaire.'),
            F('Le nombre de fuseaux, 3', 'Il fixe le facteur 3 de la relation : il est nécessaire.'),
            V('La fréquence du vibreur, 120\u00a0Hz', 'La fréquence n’apparaît pas dans la relation entre L et λ ; elle servirait pour la célérité de l’onde.'),
          ] },
      ],
      retenir: ['Deux nœuds consécutifs (ou deux ventres consécutifs) sont distants de λ / 2.', 'Corde fixée aux deux bouts : L = n × λ / 2, avec n le nombre de fuseaux (n + 1 nœuds extrémités comprises).'],
    }),
  },

  // ───────────── Piles (Oxydo-réduction, PCM) ─────────────
  // Capacité exigible (programme de PCM de terminale STL) :
  //   [PILE] « Représenter une pile comme l’association de deux demi-piles reliées par un pont salin. Préciser la polarité, le nom de chaque électrode,
  //            le sens de déplacement des électrons, du courant et des ions (y compris dans le pont salin). »
  {
    id: 'pil-sapp-schema', domaine: PIL_DOM, niveau: 1, titre: 'Pile zinc-cuivre : compléter le schéma',
    construire: () => ({
      enonce: 'On réalise une pile avec une lame de zinc plongée dans une solution de sulfate de zinc et une lame de cuivre plongée dans une solution de sulfate de cuivre. Un pont salin relie les deux solutions ; un fil relie les deux lames à travers un conducteur ohmique R. Quand la pile débite, la lame de zinc s’use et la lame de cuivre grossit.',
      etapes: [
        { id: 'schema', type: 'legende', schema: 'pile', titre: 'Compléter le schéma de la pile', q: 'Placez chaque étiquette dans le cadre qui convient. Deux étiquettes ne servent pas.',
          aide: 'La lame qui s’use perd des électrons : c’est elle qui s’oxyde, donc l’anode, et c’est le pôle négatif. Dans le pont salin, les anions se dirigent vers la demi-pile où se forment des ions positifs.',
          zones: [{ id: 'poleG', bonne: 'moins' }, { id: 'poleD', bonne: 'plus' }, { id: 'nomG', bonne: 'anode' }, { id: 'nomD', bonne: 'cathode' }, { id: 'fil', bonne: 'elec' }, { id: 'pont', bonne: 'ions' }],
          termes: [['moins', 'Pôle −'], ['plus', 'Pôle +'], ['anode', 'Anode'], ['cathode', 'Cathode'], ['elec', 'Les électrons vont du zinc vers le cuivre dans le fil'], ['ions', 'Anions vers le zinc, cations vers le cuivre'],
            ['elecinv', 'Les électrons vont du cuivre vers le zinc dans le fil'], ['pontelec', 'Les électrons traversent le pont salin']],
          expl: 'La lame de zinc s’use : le zinc s’oxyde et libère des électrons, c’est l’anode et le pôle −. La lame de cuivre grossit : des ions cuivre y captent les électrons, c’est la cathode et le pôle +. Les électrons circulent du zinc vers le cuivre dans le fil, jamais dans la solution ni dans le pont ; dans le pont salin, les anions se dirigent vers la demi-pile du zinc, où se forment les ions Zn²⁺, et les cations vers celle du cuivre, où les ions Cu²⁺ disparaissent.' },
        { id: 'courant', titre: 'Le sens du courant', q: 'Dans le fil, dans quel sens circule le courant électrique conventionnel ?',
          aide: 'Par convention, le courant sort du pôle + du générateur et revient au pôle −. Les électrons, eux, circulent en sens contraire.',
          o: [
            F('De la lame de zinc vers la lame de cuivre, comme les électrons dans le fil', 'Le sens conventionnel du courant est contraire au déplacement des électrons.'),
            V('De la lame de cuivre à la lame de zinc, à l’inverse des électrons', 'Hors de la pile, le courant va du pôle + (cuivre) vers le pôle − (zinc).'),
            F('Il n’y a pas de courant, car la solution isole les lames', 'Le circuit est fermé par le fil et par le pont salin : un courant circule.'),
          ] },
        { id: 'pont', titre: 'Le rôle du pont salin', q: 'Quel est le rôle du pont salin ?',
          aide: 'Sans pont, la solution de zinc se chargerait positivement et celle de cuivre négativement.',
          o: [
            F('Il fait passer les électrons d’une solution à l’autre, à travers le pont', 'Les électrons ne circulent que dans le fil ; le pont est traversé par des ions.'),
            V('Il ferme le circuit grâce au déplacement des ions du pont', 'Les ions du pont compensent les charges qui apparaissent dans chaque demi-pile.'),
            F('Il fournit les ions zinc et cuivre qui réagissent', 'Ces ions viennent des solutions des deux demi-piles, pas du pont.'),
          ] },
      ],
      retenir: ['L’électrode où se produit l’oxydation est l’anode, pôle − de la pile ; la cathode (réduction) est le pôle +.', 'Les électrons circulent dans le fil de l’anode vers la cathode ; le courant conventionnel va en sens contraire.', 'Dans la solution et le pont salin, ce sont les ions qui conduisent le courant : les anions vers l’anode, les cations vers la cathode.'],
    }),
  },

  // ───────────── Réfraction ─────────────
  // Capacité exigible (programme de SPCL de terminale STL, « Ondes ») : [SNELL] « Citer et exploiter les lois de Snell-Descartes. »
  {
    id: 'rfl-sapp-schema', domaine: RFL_DOM, niveau: 1, titre: 'Un rayon lumineux de l’air vers l’huile : le schéma de la réfraction',
    construire: () => ({
      enonce: 'Au laboratoire, un rayon lumineux traverse une surface plane et passe de l’air (milieu 1) dans une couche d’huile de 3\u00a0cm d’épaisseur (milieu 2). L’indice de l’air est connu, celui de l’huile aussi, et on mesure l’angle d’incidence. On veut prévoir la direction du rayon dans l’huile.',
      etapes: [
        { id: 'schema', type: 'legende', schema: 'refraction', titre: 'Compléter le schéma', q: 'Placez chaque étiquette dans le cadre qui convient. Deux étiquettes ne servent pas.',
          aide: 'Les angles se mesurent à partir de la droite en pointillés, perpendiculaire à la surface, et non à partir de la surface elle-même.',
          zones: [{ id: 'rIncident', bonne: 'inc' }, { id: 'normale', bonne: 'norm' }, { id: 'i1', bonne: 'i1' }, { id: 'i2', bonne: 'i2' }, { id: 'rRefracte', bonne: 'refr' }],
          termes: [['inc', 'Rayon incident'], ['norm', 'Normale à la surface'], ['i1', 'Angle d’incidence i₁'], ['i2', 'Angle de réfraction i₂'], ['refr', 'Rayon réfracté'], ['surf', 'Angle entre le rayon et la surface'], ['refl', 'Rayon réfléchi']],
          expl: 'Le rayon qui arrive sur la surface est le rayon incident ; celui qui continue dans le milieu 2 en changeant de direction est le rayon réfracté. La droite en pointillés, perpendiculaire à la surface au point d’arrivée, est la normale. Les angles d’incidence et de réfraction se mesurent entre chaque rayon et la normale. Aucun rayon réfléchi n’est dessiné, et l’angle avec la surface n’est pas utilisé.' },
        { id: 'donnee', titre: 'Donnée inutile', q: 'Pour prévoir la direction du rayon dans l’huile, quelle donnée de l’énoncé est inutile ?',
          aide: 'La loi de la réfraction relie les indices des deux milieux et les angles.',
          o: [
            F('L’indice de l’air, donné par l’énoncé', 'C’est l’indice n₁ du milieu 1 : il intervient dans la loi de la réfraction.'),
            F('L’angle d’incidence mesuré au laboratoire', 'C’est l’angle i₁ : il intervient dans la loi.'),
            V('L’épaisseur de la couche d’huile, 3\u00a0cm', 'L’épaisseur ne change pas la direction du rayon à l’entrée dans l’huile : la loi ne la contient pas.'),
            F('L’indice de l’huile, donné aussi', 'C’est l’indice n₂ du milieu 2 : il intervient dans la loi.'),
          ] },
        { id: 'relation', titre: 'Quelle loi choisir ?', q: 'Quelle loi relie les indices aux angles ? (on ne calcule pas)',
          aide: 'Si n₂ est plus grand que n₁, le rayon se rapproche de la normale : l’angle diminue.',
          o: [
            V('n₁ sin i₁ = n₂ sin i₂', 'C’est la loi de Snell-Descartes pour la réfraction.'),
            F('Les angles eux-mêmes sont proportionnels aux indices', 'Ce sont les sinus des angles qui interviennent, pas les angles eux-mêmes.'),
            F('i₁ = i₂', 'Cette égalité est la loi de la réflexion ; en réfraction, la direction change quand les indices sont différents.'),
          ] },
        { id: 'sens', titre: 'Sens de la déviation', q: 'L’huile est plus réfringente que l’air (son indice est plus grand). Dans l’huile, le rayon…',
          aide: 'Comparez les deux indices dans la loi de Snell-Descartes.',
          o: [
            V('se rapproche de la normale, i₂ devient plus petit que i₁', 'Quand l’indice augmente, le sinus de l’angle diminue : le rayon se rapproche de la normale.'),
            F('s’écarte de la normale : i₂ devient plus grand que l’angle i₁', 'C’est ce qui se passe quand on va vers un milieu moins réfringent.'),
            F('continue en ligne droite sans changer de direction', 'Les indices sont différents : le rayon change de direction.'),
          ] },
      ],
      retenir: ['Les angles se mesurent depuis la normale, perpendiculaire à la surface.', 'Loi de la réfraction : n₁ sin i₁ = n₂ sin i₂ ; l’épaisseur du milieu n’intervient pas.', 'Vers un milieu plus réfringent, le rayon se rapproche de la normale.'],
    }),
  },

  // ───────────── Radioactivité : types de rayonnement ─────────────
  // Capacité exigible (PCM) : [TYPES] « Définir la radioactivité α, β–, β+ et l’émission γ. »
  {
    id: 'rad-sapp-types', domaine: RAD_DOM, niveau: 1, titre: 'Que devient un noyau qui émet un rayonnement ?',
    construire: () => ({
      enonce: 'Un laboratoire manipule trois sources : une source de polonium 210 (émetteur α), une source de césium 137 (émetteur β⁻) et une source de cobalt 60 qui émet aussi un rayonnement γ. On veut savoir ce que chaque noyau émet avant d’écrire une équation de désintégration.',
      etapes: [
        { id: 'alpha', titre: 'Le rayonnement α', q: 'Que désigne le rayonnement α ?',
          aide: 'Une particule α est un noyau très stable, déjà rencontré avec l’hélium.',
          o: [
            V('L’émission d’un noyau d’hélium de 4 nucléons', 'Un noyau qui émet une particule α perd 2 protons et 2 neutrons.'),
            F('L’émission d’un électron par le noyau', 'L’émission d’un électron correspond à la radioactivité β⁻.'),
            F('L’émission d’une onde électromagnétique de haute énergie', 'C’est l’émission γ ; la particule α est un noyau d’hélium, pas une onde.'),
          ] },
        { id: 'beta', titre: 'Le rayonnement β⁻', q: 'Dans une désintégration β⁻, l’électron émis provient…',
          aide: 'L’électron émis ne vient pas du cortège électronique de l’atome.',
          o: [
            F('du cortège électronique de l’atome', 'Les électrons du cortège ne sont pas concernés : la désintégration se passe dans le noyau.'),
            V('de la transformation d’un neutron en proton dans le noyau', 'Le noyau gagne un proton, donc son numéro atomique augmente d’une unité ; le nombre de nucléons ne change pas.'),
            F('de la transformation, dans le noyau, d’un proton en un neutron', 'Cette transformation correspond à la radioactivité β⁺ (émission d’un positon).'),
          ] },
        { id: 'conserv', titre: 'Les données utiles pour l’équation', q: 'Pour écrire l’équation d’une désintégration, quelles données sont utiles ?',
          aide: 'Deux grandeurs se conservent au cours d’une réaction nucléaire.',
          o: [
            F('Le temps de demi-vie du noyau considéré', 'La demi-vie dit à quelle vitesse les noyaux se désintègrent, pas ce qu’ils deviennent.'),
            V('Nucléons et charge électrique, qui se conservent', 'Ce sont les deux lois de conservation qui permettent d’écrire l’équation.'),
            F('L’activité de la source, mesurée en becquerels par la sonde', 'L’activité compte les désintégrations par seconde ; elle ne permet pas d’identifier le noyau formé.'),
          ] },
      ],
      retenir: ['α : émission d’un noyau d’hélium. β⁻ : émission d’un électron (un neutron devient un proton). β⁺ : émission d’un positon (un proton devient un neutron). γ : émission d’un rayonnement électromagnétique.', 'Pour écrire une équation nucléaire, on conserve le nombre de nucléons et la charge électrique.'],
    }),
  },
  // ───────────── Radioactivité : protection ─────────────
  // Capacité exigible (PCM) : [PROTECTION] « Comparer l’activité de différentes sources naturelles ou artificielles et choisir des modalités de protection des rayonnements radioactifs à partir de documents. »
  {
    id: 'rad-sapp-protection', domaine: RAD_DOM, niveau: 1, titre: 'Choisir une protection à partir d’un document',
    construire: () => ({
      enonce: 'Un technicien doit manipuler une source qui émet des rayonnements β⁻. Le document de sécurité de son laboratoire indique : « Rayonnement α : arrêté par une feuille de papier. Rayonnement β : arrêté par une plaque d’aluminium de quelques millimètres. Rayonnement γ : atténué par plusieurs centimètres de plomb. L’exposition diminue quand on s’éloigne de la source et quand la durée de manipulation est courte. » La source a été fabriquée en 2019.',
      etapes: [
        { id: 'ecran', titre: 'Quel écran ?', q: 'D’après le document, quel écran protège du rayonnement β émis par la source ?',
          aide: 'Cherchez, dans le document, la ligne qui parle du rayonnement β.',
          o: [
            F('Une simple feuille de papier épais', 'Le document la cite pour le rayonnement α : elle n’arrête pas le rayonnement β.'),
            V('Une plaque d’aluminium de quelques mm', 'C’est l’écran indiqué dans le document pour le rayonnement β.'),
            F('Plusieurs centimètres de plomb, comme pour γ', 'Le document les cite pour atténuer le rayonnement γ ; pour un émetteur β, une plaque d’aluminium suffit.'),
          ] },
        { id: 'autres', titre: 'Les autres modalités', q: 'Outre l’écran, quelles autres précautions le document recommande-t-il ?',
          aide: 'Relisez la dernière phrase du document.',
          o: [
            F('Rester près de la source pour surveiller la manipulation', 'Au contraire : l’exposition diminue quand on s’éloigne de la source.'),
            V('S’éloigner de la source et manipuler moins longtemps', 'Ce sont les deux facteurs cités : la distance et la durée.'),
            F('Choisir une source de couleur sombre', 'La couleur d’une source n’intervient pas dans la protection.'),
          ] },
        { id: 'inutile', titre: 'Donnée inutile pour choisir l’écran', q: 'L’énoncé précise que la source a été fabriquée en 2019. Cette information aide-t-elle à choisir l’écran ?',
          aide: 'Le choix de l’écran dépend du type de rayonnement émis.',
          o: [
            V('Non : seul le type de rayonnement émis compte', 'Le type de rayonnement (α, β ou γ) détermine l’écran.'),
            F('Oui : une source récente demande un écran plus épais', 'L’épaisseur dépend du type de rayonnement ; la date de fabrication ne figure pas dans les consignes.'),
          ] },
      ],
      retenir: ['On choisit l’écran d’après le type de rayonnement : papier (α), aluminium (β), plomb (γ).', 'On réduit aussi l’exposition en s’éloignant de la source et en diminuant la durée de manipulation.'],
    }),
  },
  // ───────────── Oxydo-réduction : couple et transfert d'électrons ─────────────
  // Capacité exigible (PCM) : [COUPLE] « Définir l’oxydant et le réducteur d’un couple redox, dans le cadre du modèle par transfert d’électrons. »
  {
    id: 'nox-sapp-couple', domaine: NOX_DOM, niveau: 1, titre: 'Une lame de fer dans une solution de sulfate de cuivre',
    construire: () => ({
      enonce: 'On plonge une lame de fer dans une solution bleue de sulfate de cuivre. Après quelques minutes, un dépôt rouge de cuivre recouvre la lame, la solution se décolore et des ions fer(II) apparaissent. Couples en jeu : Cu²⁺ / Cu et Fe²⁺ / Fe.',
      etapes: [
        { id: 'def', titre: 'Définitions', q: 'Dans le modèle par transfert d’électrons, qu’est-ce qu’un oxydant ?',
          aide: 'Un oxydant est capable de provoquer une oxydation : il prend quelque chose à l’autre espèce.',
          o: [
            V('Une espèce qui peut capter un ou plusieurs électrons', 'Un oxydant capte des électrons ; il subit une réduction.'),
            F('Une espèce qui peut céder un ou plusieurs électrons à une autre', 'C’est la définition d’un réducteur.'),
            F('Une espèce qui contient de l’oxygène', 'Le mot oxydant ne veut pas dire « qui contient de l’oxygène » : c’est le transfert d’électrons qui compte.'),
          ] },
        { id: 'couple', titre: 'Dans chaque couple', q: 'Dans les couples Cu²⁺ / Cu et Fe²⁺ / Fe, quelles espèces sont les oxydants ?',
          aide: 'Dans un couple « Ox / Red », l’oxydant s’écrit en premier ; il a gagné des charges positives par rapport au réducteur.',
          o: [
            V('Cu²⁺ et Fe²⁺', 'Dans chaque couple, l’ion métallique est l’oxydant et le métal est le réducteur.'),
            F('Cu et Fe, les deux métaux', 'Les métaux Cu et Fe sont les réducteurs de leurs couples : ils peuvent céder des électrons.'),
            F('Cu²⁺ et Fe', 'Dans le couple du fer, l’oxydant est l’ion Fe²⁺ et non le métal Fe.'),
          ] },
        { id: 'observation', titre: 'Que montre l’observation ?', q: 'Le dépôt rouge de cuivre apparaît sur la lame. Quelle espèce a capté des électrons ?',
          aide: 'Le cuivre solide se forme à partir de l’ion Cu²⁺.',
          o: [
            V('L’ion Cu²⁺ : il se transforme en cuivre Cu', 'Cu²⁺ capte des électrons et devient Cu : c’est l’oxydant du couple, il subit une réduction.'),
            F('Le fer Fe : il se transforme en ion Fe²⁺ dans la solution', 'Le fer cède des électrons en devenant Fe²⁺ ; c’est le réducteur.'),
            F('Les deux espèces captent des électrons', 'Dans une réaction d’oxydo-réduction, une espèce capte et l’autre cède des électrons.'),
          ] },
      ],
      retenir: ['Un oxydant capte des électrons ; un réducteur en cède.', 'Dans une réaction d’oxydo-réduction, l’oxydant d’un couple réagit avec le réducteur de l’autre.'],
    }),
  },
  // ───────────── Ondes stationnaires : colonne d'air ─────────────
  // Capacités exigibles (SPCL) : [COLONNE] « Établir et exploiter la relation entre la longueur d’une colonne d’air dont chaque extrémité est ouverte ou fermée et la fréquence de ses modes propres. »
  //                              [MODES] « Interpréter les modes propres à l’aide du modèle des ondes stationnaires. »
  {
    id: 'tuy-sapp-ouvert', domaine: COL_DOM, niveau: 1, titre: 'Un tuyau ouvert aux deux bouts : nœuds et ventres',
    construire: () => ({
      enonce: 'Un tuyau sonore de 60\u00a0cm de long, de diamètre 4\u00a0cm, est ouvert à ses deux extrémités. On souffle pour produire le son le plus grave possible, le mode fondamental. On veut représenter l’onde stationnaire de l’air dans le tuyau.',
      etapes: [
        { id: 'extremite', titre: 'Aux extrémités', q: 'À une extrémité ouverte du tuyau, l’air vibre…',
          aide: 'À l’air libre, l’air peut bouger librement.',
          o: [
            V('au maximum : on y trouve un ventre de vibration', 'À une extrémité ouverte, l’air oscille avec une amplitude maximale : c’est un ventre.'),
            F('pas du tout : on y trouve un nœud de vibration', 'Un nœud se trouve à une extrémité fermée, où l’air ne peut pas bouger.'),
            F('tantôt un nœud, tantôt un ventre, selon la fréquence', 'Pour une extrémité ouverte, on a toujours un ventre de vibration.'),
          ] },
        { id: 'schema', titre: 'Le mode fondamental', q: 'Pour le mode fondamental du tuyau ouvert aux deux bouts, combien de nœuds y a-t-il dans le tuyau ?',
          aide: 'Il y a un ventre à chaque extrémité. Entre deux ventres consécutifs, il y a un nœud.',
          o: [
            F('Aucun nœud', 'Entre les deux ventres des extrémités, l’onde stationnaire a un nœud.'),
            V('Un seul nœud, au milieu du tuyau', 'Deux ventres consécutifs encadrent un nœud : le tuyau contient une demi-longueur d’onde.'),
            F('Deux nœuds, un à chaque extrémité', 'Aux extrémités ouvertes, ce sont des ventres.'),
          ] },
        { id: 'inutile', titre: 'Donnée inutile', q: 'Pour relier la longueur du tuyau à la longueur d’onde du fondamental, quelle donnée est inutile ?',
          aide: 'La relation ne contient que la longueur du tuyau, la longueur d’onde et le rang du mode.',
          o: [
            F('La longueur du tuyau, 60\u00a0cm', 'Elle intervient dans la relation.'),
            V('Le diamètre du tuyau, soit 4\u00a0cm', 'Le diamètre n’intervient pas dans la relation entre la longueur du tuyau et la longueur d’onde.'),
            F('Le fait que le tuyau soit ouvert aux deux bouts', 'Cela fixe la place des nœuds et des ventres, donc la relation.'),
          ] },
      ],
      retenir: ['Extrémité ouverte : ventre de vibration ; extrémité fermée : nœud de vibration.', 'Tuyau ouvert aux deux bouts, mode fondamental : un nœud au milieu, la longueur du tuyau vaut une demi-longueur d’onde.'],
    }),
  },
  // ───────────── Réflexion totale ─────────────
  // Capacité exigible (SPCL) : [TOTALE] « Établir et exploiter les conditions de réflexion totale. »
  {
    id: 'rfl-sapp-totale', domaine: RFL_DOM, niveau: 1, titre: 'Guider la lumière dans une fibre : les conditions de la réflexion totale',
    construire: () => ({
      enonce: 'Dans une fibre optique, la lumière est guidée par réflexions successives sur la paroi qui sépare le cœur de verre (indice 1,50) de la gaine en plastique (indice 1,40). La fibre mesure 2 km de long. On veut savoir dans quelles conditions la lumière reste dans le cœur.',
      etapes: [
        { id: 'sens', titre: 'Le sens du passage', q: 'Pour qu’une réflexion totale soit possible, la lumière doit passer…',
          aide: 'Au passage d’un milieu moins réfringent vers un milieu plus réfringent, le rayon se rapproche toujours de la normale : il ne peut pas être totalement réfléchi.',
          o: [
            V('d’un milieu très réfringent vers un milieu moins réfringent', 'Ici, du cœur (1,50) vers la gaine (1,40) : le rayon s’éloigne de la normale, et la réflexion totale devient possible.'),
            F('d’un milieu d’indice faible vers un milieu d’indice plus élevé', 'Le rayon se rapproche alors de la normale : il y a toujours un rayon réfracté.'),
            F('entre deux milieux de même indice', 'Sans changement d’indice, le rayon ne change pas de direction.'),
          ] },
        { id: 'angle', titre: 'La condition sur l’angle', q: 'Quelle condition sur l’angle d’incidence faut-il en plus ?',
          aide: 'Il existe un angle d’incidence limite au-delà duquel plus aucun rayon ne sort dans le second milieu.',
          o: [
            F('L’angle d’incidence doit être inférieur à l’angle limite', 'En dessous de l’angle limite, une partie de la lumière est réfractée et sort de la fibre.'),
            V('L’angle d’incidence doit dépasser l’angle limite', 'Au-delà de l’angle limite, il n’y a plus de rayon réfracté : toute la lumière est réfléchie.'),
            F('L’angle d’incidence doit être nul', 'Un rayon qui arrive perpendiculairement à la paroi la traverse sans être dévié.'),
          ] },
        { id: 'donnee', titre: 'Donnée utile ou non ?', q: 'Pour trouver l’angle limite, quelle donnée de l’énoncé est inutile ?',
          aide: 'L’angle limite ne dépend que des milieux de part et d’autre de la paroi.',
          o: [
            F('L’indice du cœur de verre, 1,50', 'Il intervient dans l’angle limite.'),
            F('L’indice de la gaine', 'Il intervient aussi dans l’angle limite.'),
            V('La longueur de la fibre, 2 km', 'L’angle limite ne dépend pas de la longueur de la fibre.'),
          ] },
      ],
      retenir: ['Réflexion totale : la lumière passe d’un milieu plus réfringent vers un milieu moins réfringent, avec un angle d’incidence supérieur à l’angle limite.', 'L’angle limite ne dépend que des indices des deux milieux.'],
    }),
  },
  // ───────────── Spectroscopies : choisir la technique ─────────────
  // Capacité exigible (SPCL) : [SPECTRO] « Interpréter l’interaction entre lumière et matière en exploitant la relation entre l’énergie d’un photon et la longueur d’onde associée. »
  {
    id: 'spe-sapp-technique', domaine: SPE_DOM, niveau: 1, titre: 'Quelle lumière pour quelle information ?',
    construire: () => ({
      enonce: 'Un laboratoire contrôle un colorant alimentaire. Pour le caractériser, il dispose d’un spectrophotomètre UV-visible et d’un spectromètre infrarouge. Le colorant absorbe de la lumière bleue ; il possède aussi un groupe carbonyle C=O.',
      etapes: [
        { id: 'couleur', titre: 'Couleur perçue', q: 'Le colorant absorbe de la lumière bleue. Quelle technique permet d’étudier cette absorption ?',
          aide: 'La lumière bleue fait partie du domaine visible.',
          o: [
            V('La spectrophotométrie UV-visible', 'Le domaine visible est étudié par un spectrophotomètre UV-visible.'),
            F('Le spectromètre infrarouge', 'Il étudie l’absorption du rayonnement infrarouge, pas de la lumière visible.'),
            F('La chromatographie sur couche mince', 'Elle sépare les espèces d’un mélange ; elle ne mesure pas une absorption de lumière.'),
          ] },
        { id: 'groupe', titre: 'Le groupe carbonyle', q: 'Quelle technique utilise-t-on pour identifier la présence du groupe C=O ?',
          aide: 'Les liaisons d’une molécule absorbent dans l’infrarouge, à des nombres d’onde caractéristiques.',
          o: [
            F('La spectrophotométrie UV-visible', 'Elle renseigne surtout sur les systèmes de doubles liaisons conjuguées responsables de la couleur.'),
            F('La mesure de la température d’ébullition du colorant', 'Cette mesure ne permet pas de repérer un groupe caractéristique précis dans la molécule.'),
            V('La spectroscopie infrarouge et ses bandes', 'Chaque type de liaison, comme C=O, absorbe dans l’infrarouge à une position caractéristique.'),
          ] },
        { id: 'energie', titre: 'Énergie des photons', q: 'Les photons infrarouges ont une longueur d’onde plus grande que les photons bleus. Ils ont donc…',
          aide: 'L’énergie d’un photon est inversement proportionnelle à sa longueur d’onde.',
          o: [
            V('une énergie inférieure à celle des photons bleus', 'Plus la longueur d’onde est grande, plus l’énergie du photon est petite.'),
            F('une énergie plus grande que celle des photons bleus', 'L’énergie diminue quand la longueur d’onde augmente.'),
            F('la même énergie, car ce sont tous des photons', 'L’énergie d’un photon dépend de sa longueur d’onde.'),
          ] },
      ],
      retenir: ['UV-visible : absorption liée aux électrons (couleur des espèces) ; infrarouge : absorption liée aux vibrations des liaisons (groupes caractéristiques).', 'Énergie d’un photon : plus sa longueur d’onde est grande, plus elle est petite.'],
    }),
  },
  // ───────────── Spectroscopies : droite d'étalonnage ─────────────
  // Capacité exigible (SPCL) : [ETALON] « Concevoir et mettre en œuvre un protocole pour déterminer la concentration d’une espèce à l’aide d’une droite d’étalonnage établie par spectrophotométrie. »
  {
    id: 'spe-sapp-etalonnage', domaine: SPE_DOM, niveau: 1, titre: 'Préparer le dosage d’un colorant par étalonnage',
    construire: () => ({
      enonce: 'On dose un colorant dans une boisson par spectrophotométrie. Le laboratoire prépare cinq solutions étalons du colorant, de concentrations connues, et mesure leur absorbance. La boisson contient aussi du sucre, et sa couleur est orange. On cherche la concentration en colorant de la boisson.',
      etapes: [
        { id: 'lambda', titre: 'Choisir la longueur d’onde', q: 'À quelle longueur d’onde règle-t-on le spectrophotomètre ?',
          aide: 'On cherche la longueur d’onde où la mesure est la plus sensible.',
          o: [
            V('Celle du maximum d’absorption du colorant étudié', 'À cette longueur d’onde, l’absorbance varie le plus avec la concentration.'),
            F('Une longueur d’onde où le colorant n’absorbe pas', 'L’absorbance serait presque nulle : on ne pourrait pas mesurer la concentration.'),
            F('Une longueur d’onde qui change à chaque mesure', 'On travaille à une seule longueur d’onde, toujours la même, pour les étalons et la boisson.'),
          ] },
        { id: 'axes', titre: 'La droite d’étalonnage', q: 'Que place-t-on sur les axes de la droite d’étalonnage ?',
          aide: 'On connaît la concentration des étalons et on mesure leur absorbance.',
          o: [
            V('La concentration en abscisse, l’absorbance en ordonnée', 'On trace l’absorbance mesurée en fonction de la concentration connue des étalons.'),
            F('L’absorbance en abscisse, la longueur d’onde en ordonnée', 'La longueur d’onde est fixée pendant toute la mesure : elle ne varie pas.'),
            F('Le volume en abscisse, la couleur en ordonnée', 'La couleur ne se mesure pas ainsi ; on mesure l’absorbance.'),
          ] },
        { id: 'lecture', titre: 'Utiliser la droite', q: 'Comment obtient-on la concentration du colorant dans la boisson ?',
          aide: 'La droite relie l’absorbance à la concentration.',
          o: [
            F('On mesure la masse de sucre de la boisson avec une balance de précision', 'Le sucre n’intervient pas : on dose le colorant.'),
            V('On mesure l’absorbance de la boisson, puis on lit la concentration sur la droite', 'Le point de la droite qui a cette absorbance donne la concentration du colorant.'),
            F('On prend la concentration de l’étalon le plus foncé, le plus proche de la couleur de la boisson', 'La boisson n’a pas forcément la même concentration que l’étalon le plus foncé.'),
          ] },
      ],
      retenir: ['On travaille à la longueur d’onde du maximum d’absorption, la même pour les étalons et l’échantillon.', 'Droite d’étalonnage : absorbance (ordonnée) en fonction de la concentration (abscisse) ; la concentration de l’échantillon se lit sur la droite à partir de son absorbance.'],
    }),
  },
  // ───────────── Solubilité : équation de dissolution ─────────────
  // Capacité exigible (SPCL) : [KS] « Exprimer la constante d’équilibre d’une réaction de dissolution d’un solide ionique ou moléculaire. »
  {
    id: 'ksq-sapp-dissolution', domaine: SOL_DOM, niveau: 1, titre: 'Dissolution d’un solide ionique : par où commencer ?',
    construire: () => ({
      enonce: 'On dissout du chlorure d’argent AgCl(s), un solide ionique peu soluble, dans de l’eau pure. On veut exprimer la constante d’équilibre de solubilité Ks du chlorure d’argent.',
      etapes: [
        { id: 'equation', titre: 'L’équation de dissolution', q: 'Quelle équation décrit la dissolution du chlorure d’argent dans l’eau ?',
          aide: 'Un solide ionique se dissocie en ions quand il se dissout.',
          o: [
            V('AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq)', 'Le solide se dissout en ses deux ions.'),
            F('AgCl(s) ⇌ Ag(s) + Cl(aq)', 'Le solide ne se dissout pas en atomes : ce sont des ions Ag⁺ et Cl⁻ qui passent en solution.'),
            F('Ag⁺(aq) + Cl⁻(aq) → AgCl(s) (réaction totale)', 'Cette équation décrit la précipitation (sens inverse), et il manque l’équilibre.'),
          ] },
        { id: 'especes', titre: 'Quelles espèces dans l’expression de Ks ?', q: 'Parmi les espèces de l’équation de dissolution, lesquelles figurent dans l’expression de Ks ?',
          aide: 'Les concentrations d’un solide ne s’écrivent pas dans une constante d’équilibre.',
          o: [
            F('Le solide AgCl(s) et les deux ions', 'Un solide pur n’apparaît pas dans l’expression de la constante d’équilibre.'),
            V('Seulement les ions Ag⁺ et Cl⁻', 'Ks est le produit des concentrations des ions dissous à l’équilibre, chacune élevée à la puissance de son coefficient.'),
            F('Seulement le solide AgCl(s)', 'Un solide n’apparaît pas dans l’expression de Ks.'),
          ] },
      ],
      retenir: ['On écrit d’abord l’équation de dissolution : le solide ionique donne ses ions.', 'Dans l’expression de Ks, il y a les concentrations des ions dissous, jamais le solide.'],
    }),
  },
  // ───────────── Solubilité : précipitation ─────────────
  // Capacité exigible (SPCL) : [PRECIP] « Prévoir l’apparition d’un précipité ou sa dissolution totale par comparaison de Qr et Ks. »
  {
    id: 'ksq-sapp-precipite', domaine: SOL_DOM, niveau: 1, titre: 'Un précipité va-t-il apparaître ? Choisir quoi comparer',
    construire: () => ({
      enonce: 'On mélange 50 mL d’une solution de chlorure de sodium et 50 mL d’une solution de nitrate d’argent, toutes deux de concentration connue. Le mélange est à 25\u00a0°C. On se demande si du chlorure d’argent précipite. On connaît le Ks du chlorure d’argent à cette température.',
      etapes: [
        { id: 'comparer', titre: 'Que comparer ?', q: 'Pour prévoir l’apparition d’un précipité, quelles grandeurs compare-t-on ?',
          aide: 'Une grandeur décrit l’état du mélange, l’autre décrit l’équilibre.',
          o: [
            V('Le quotient de réaction Qr du mélange et la constante Ks', 'Qr décrit l’état initial du mélange ; Ks est la valeur de Qr à l’équilibre.'),
            F('Le volume de chaque solution', 'Les volumes servent à trouver les concentrations dans le mélange, mais ils ne se comparent pas à Ks.'),
            F('Le Ks de la solution de chlorure de sodium et celui de la solution de nitrate d’argent', 'Ces deux sels sont très solubles : le Ks qui compte est celui du chlorure d’argent.'),
          ] },
        { id: 'concentrations', titre: 'Les bonnes concentrations', q: 'Pour calculer Qr, quelles concentrations faut-il utiliser ?',
          aide: 'Les deux solutions sont mélangées : le volume total n’est plus celui de chaque solution.',
          o: [
            F('Celles de chaque solution avant le mélange', 'Elles sont diluées par le mélange.'),
            V('Celles du mélange, juste après le mélange', 'Le volume total est la somme des volumes : les concentrations sont celles du mélange.'),
            F('Celles du solide AgCl(s)', 'Le solide n’intervient pas dans le quotient de réaction.'),
          ] },
        { id: 'critere', titre: 'Le critère', q: 'Si Qr est supérieur à Ks, que se passe-t-il ?',
          aide: 'À l’équilibre, Qr est égal à Ks.',
          o: [
            V('Un précipité apparaît', 'Qr supérieur à Ks signifie qu’il y a trop d’ions en solution : ils précipitent.'),
            F('Le solide se dissout davantage', 'Ce serait le cas si Qr était inférieur à Ks.'),
            F('Rien ne se passe', 'Le système n’est pas à l’équilibre : il évolue.'),
          ] },
      ],
      retenir: ['On compare le quotient de réaction du mélange Qr à Ks ; Qr se calcule avec les concentrations après le mélange.', 'Qr supérieur à Ks : un précipité apparaît ; Qr inférieur à Ks : tout reste dissous.'],
    }),
  },
  // ───────────── Électrolyse : rendement faradique ─────────────
  // Capacité exigible (SPCL) : [FARADIQUE] « Calculer le rendement faradique d’une électrolyse. »
  {
    id: 'elec-sapp-cuivrage', domaine: ELE_DOM, niveau: 1, titre: 'Cuivrage d’une pièce : préparer le calcul du rendement faradique',
    construire: () => ({
      enonce: 'On cuivre une pièce métallique par électrolyse dans une solution de sulfate de cuivre, avec une anode de cuivre. L’intensité est maintenue constante pendant une durée connue. On pèse la pièce avant et après l’électrolyse : on connaît la masse de cuivre réellement déposée. On veut calculer le rendement faradique.',
      etapes: [
        { id: 'sens', titre: 'Que compare-t-on ?', q: 'Le rendement faradique compare…',
          aide: 'Le rendement d’une transformation compare ce qu’on obtient à ce qu’on pourrait obtenir au maximum.',
          o: [
            V('la masse déposée et la masse maximale possible', 'C’est le rapport entre la masse obtenue et la masse théorique, que le courant aurait pu déposer.'),
            F('la masse déposée et la masse de la solution', 'La masse de la solution n’intervient pas dans le rendement faradique.'),
            F('la durée de l’électrolyse et l’intensité du courant', 'Ce sont des données de l’électrolyse, pas un rendement.'),
          ] },
        { id: 'donnees', titre: 'Les données utiles', q: 'Pour trouver la masse qu’on pourrait déposer au maximum, de quoi a-t-on besoin ?',
          aide: 'On part de la quantité d’électricité qui a circulé, puis on passe aux électrons et au cuivre.',
          o: [
            F('Du volume de la solution, de sa température et de la couleur du dépôt', 'Ces données n’entrent pas dans le calcul de la masse maximale de cuivre déposé.'),
            V('Intensité, durée, électrons échangés, constante de Faraday, masse molaire', 'Intensité et durée donnent la quantité d’électricité ; le nombre d’électrons et la constante de Faraday donnent la quantité de cuivre ; la masse molaire donne la masse.'),
            F('Seulement de la masse de cuivre réellement déposée sur la pièce, mesurée', 'Elle donne le numérateur du rendement ; il faut aussi la masse maximale possible.'),
          ] },
        { id: 'quotient', titre: 'Quelle expression choisir ?', q: 'Comment s’écrit le rendement faradique ? (on ne calcule pas)',
          aide: 'Un rendement est un quotient, dont la valeur est comprise entre 0 et 1 (ou 0 et 100 %).',
          o: [
            V('masse réellement déposée divisée par la masse maximale possible', 'On divise ce qu’on obtient par ce qu’on pourrait obtenir.'),
            F('masse maximale possible divisée par masse réellement déposée', 'Ce quotient serait plus grand que 1 : ce n’est pas un rendement.'),
            F('masse réellement déposée multipliée par masse maximale possible', 'Un rendement est un quotient, pas un produit.'),
          ] },
      ],
      retenir: ['Rendement faradique = masse réellement déposée divisée par masse maximale possible (calculée avec la quantité d’électricité).', 'Les données utiles : intensité, durée, nombre d’électrons échangés, constante de Faraday, masse molaire. Le volume et la température ne servent pas.'],
    }),
  },
];
