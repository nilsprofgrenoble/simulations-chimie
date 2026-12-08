// S'APP « légender un schéma » (pilote du chapitre Régulation) : représenter la situation par un schéma = capacité du S'approprier.
// Étape de type 'legende' : points = repères numérotés posés sur le schéma ; termes = [id, texte] proposés dans chaque liste déroulante.
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const TERMES = [
  ['t4', '4 °C'], ['regul', 'Boîtier de régulation'], ['groupe', 'Groupe froid'], ['puiss', 'Puissance frigorifique'],
  ['portes', 'Ouverture des portes'], ['tcaisse', 'Température de la caisse'], ['sonde', 'Sonde de température'],
  ['carbu', 'Débit de carburant'], ['hygro', 'Humidité de la caisse'],
];

export const EXERCICES = [
  {
    id: 'reg-legende-camion', domaine: 'Régulation', niveau: 1, titre: 'Compléter la boucle de régulation d’un camion frigorifique',
    construire: () => ({
      enonce: 'Dans un camion frigorifique, la température de la caisse est maintenue à 4 °C. Une sonde mesure la température de la caisse ; un régulateur compare cette mesure à la valeur voulue et commande le groupe froid. Quand le chauffeur ouvre les portes pour décharger, de l’air chaud entre dans la caisse.',
      etapes: [
        {
          id: 'leg', type: 'legende', titre: 'Compléter le schéma', q: 'Complétez le schéma de la régulation : placez chaque étiquette dans le cadre qui convient. Deux étiquettes ne servent pas.',
          aide: 'Suivez le sens des flèches : la consigne et la mesure arrivent au comparateur, l’écart va au régulateur, qui commande l’actionneur, qui agit sur le procédé. La mesure revient par le capteur.',
          nomProcede: 'caisse du camion',
          zones: [
            { id: 'consigne', bonne: 't4' }, { id: 'regulateur', bonne: 'regul' }, { id: 'actionneur', bonne: 'groupe' }, { id: 'reglante', bonne: 'puiss' },
            { id: 'perturbation', bonne: 'portes' }, { id: 'reglee', bonne: 'tcaisse' }, { id: 'capteur', bonne: 'sonde' },
          ],
          termes: TERMES,
          expl: 'Consigne : 4 °C voulus. Régulateur : boîtier de régulation. Actionneur : groupe froid, qui fournit la puissance frigorifique (grandeur réglante). Grandeur réglée : température de la caisse, mesurée par la sonde (capteur). Perturbation : ouverture des portes.',
        },
        {
          id: 'grandeur', titre: 'La grandeur réglée', q: 'Quelle est la grandeur réglée de cette régulation ?',
          aide: 'La grandeur réglée est celle qu’on veut maintenir égale à la consigne, et que mesure le capteur.',
          o: [
            V('La température de la caisse', 'C’est la grandeur qu’on veut maintenir à 4 °C et que mesure la sonde.'),
            F('La puissance du groupe froid', 'C’est la grandeur réglante : elle agit sur la caisse, mais ce n’est pas elle qu’on cherche à maintenir.'),
            F('La température extérieure', 'Elle intervient comme perturbation : on ne la contrôle pas.'),
          ],
        },
      ],
      retenir: ['Dans une boucle de régulation, la mesure est comparée à la consigne ; l’écart est traité par le régulateur, qui commande l’actionneur.', 'La perturbation agit sur le procédé sans passer par le régulateur.'],
    }),
  },
];

const TERMES_EAU = [
  ['n15', '1,5 m'], ['auto', 'Automate de régulation'], ['vanne', 'Vanne motorisée'], ['debit', 'Débit d’eau entrant'],
  ['soutirage', 'Soutirage d’eau par les usagers'], ['niveau', 'Niveau d’eau dans le réservoir'], ['capt', 'Capteur de niveau'],
  ['temp', 'Température de l’eau'], ['pompe', 'Pompe de relevage'],
];
const ZONES = [
  { id: 'consigne', bonne: 'n15' }, { id: 'regulateur', bonne: 'auto' }, { id: 'actionneur', bonne: 'vanne' }, { id: 'reglante', bonne: 'debit' },
  { id: 'perturbation', bonne: 'soutirage' }, { id: 'reglee', bonne: 'niveau' }, { id: 'capteur', bonne: 'capt' },
];

export const EXERCICES_2 = [
  {
    id: 'reg-legende-chateau', domaine: 'Régulation', niveau: 1, titre: 'Compléter la boucle de régulation du niveau d’un réservoir d’eau',
    construire: () => ({
      enonce: 'Dans un château d’eau, le niveau d’eau doit rester à 1,5 m. Un capteur mesure le niveau ; un automate compare la mesure à la valeur voulue et commande l’ouverture d’une vanne motorisée placée sur l’arrivée d’eau. Quand les usagers consomment de l’eau, le niveau baisse.',
      etapes: [{
        id: 'leg', type: 'legende', titre: 'Compléter le schéma', q: 'Complétez le schéma de la régulation : placez chaque étiquette dans le cadre qui convient. Deux étiquettes ne servent pas.',
        aide: 'Suivez le sens des flèches : l’automate commande la vanne, la vanne agit sur le débit d’entrée, qui fait évoluer le niveau mesuré par le capteur.',
        nomProcede: 'réservoir', zones: ZONES, termes: TERMES_EAU,
        expl: 'Consigne : 1,5 m. Régulateur : automate. Actionneur : vanne motorisée, qui règle le débit d’eau entrant (grandeur réglante). Grandeur réglée : niveau d’eau, mesuré par le capteur de niveau. Perturbation : soutirage d’eau par les usagers.',
      }],
      retenir: ['La grandeur réglée est celle qu’on mesure et qu’on veut maintenir égale à la consigne.', 'La grandeur réglante est celle sur laquelle agit l’actionneur ; la perturbation, elle, agit sans passer par le régulateur.'],
    }),
  },
  {
    id: 'reg-probleme-camion', domaine: 'Régulation', niveau: 1, titre: 'Quelle problématique pour la régulation d’un camion frigorifique ?',
    construire: () => ({
      enonce: 'Un transporteur de produits frais veut que la température de la caisse de son camion reste à 4 °C pendant toute la tournée, même quand le chauffeur ouvre les portes pour livrer. Le camion est équipé d’une sonde de température, d’un régulateur et d’un groupe froid.',
      etapes: [{
        id: 'pb', titre: 'Énoncer la problématique', q: 'Quelle question technique l’étude de ce système doit-elle permettre de résoudre ?',
        aide: 'Une problématique relie ce qu’on veut obtenir (la température visée) à ce qui peut l’empêcher (ici les portes ouvertes) et au système qui agit.',
        o: [
          V('Comment le système maintient-il la température de la caisse à 4 °C malgré les ouvertures de portes ?', 'Elle porte sur l’objectif (4 °C), la perturbation (portes) et le système de régulation : c’est une vraie problématique de régulation.'),
          F('Quelle est la puissance électrique du groupe froid ?', 'C’est une donnée technique du matériel, pas la question que pose le maintien de la température.'),
          F('Quelle est la température extérieure pendant la tournée ?', 'C’est une donnée du contexte, pas une question sur le fonctionnement du système.'),
          F('Combien coûte le carburant du camion ?', 'Cette question ne concerne pas la régulation de la température.'),
        ],
      }],
      retenir: ['Énoncer une problématique, c’est formuler la question à laquelle l’étude doit répondre : objectif visé, perturbation éventuelle, système qui agit.'],
    }),
  },
];
