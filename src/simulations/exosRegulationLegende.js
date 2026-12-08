// S'APP « légender un schéma » (pilote du chapitre Régulation) : représenter la situation par un schéma = capacité du S'approprier.
// Étape de type 'legende' : points = repères numérotés posés sur le schéma ; termes = [id, texte] proposés dans chaque liste déroulante.
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const TERMES = [
  ['consigne', 'Consigne'], ['comparateur', 'Comparateur'], ['regulateur', 'Régulateur'], ['actionneur', 'Actionneur'],
  ['procede', 'Procédé'], ['capteur', 'Capteur'], ['perturbation', 'Perturbation'],
];

export const EXERCICES = [
  {
    id: 'reg-legende-camion', domaine: 'Régulation', niveau: 1, titre: 'Légender la boucle de régulation d’un camion frigorifique',
    construire: () => ({
      enonce: 'Dans un camion frigorifique, la température de la caisse est maintenue à 4 °C. Une sonde mesure la température de la caisse ; un régulateur compare cette mesure à la valeur voulue et commande le groupe froid. Quand le chauffeur ouvre les portes pour décharger, de l’air chaud entre dans la caisse.',
      etapes: [
        {
          id: 'leg', type: 'legende', titre: 'Légender le schéma', q: 'Associez chaque numéro du schéma à l’élément du camion frigorifique qu’il représente : choisissez le nom qui convient dans chaque liste.',
          aide: 'Suivez le sens des flèches : la consigne et la mesure arrivent au comparateur, l’écart va au régulateur, qui commande l’actionneur, qui agit sur le procédé. La mesure revient par le capteur.',
          points: [
            { n: 1, x: 112, y: 34, bonne: 'consigne' }, { n: 2, x: 222, y: 70, bonne: 'comparateur' }, { n: 3, x: 108, y: 132, bonne: 'regulateur' },
            { n: 4, x: 108, y: 224, bonne: 'actionneur' }, { n: 5, x: 108, y: 316, bonne: 'procede' }, { n: 6, x: 20, y: 336, bonne: 'capteur' }, { n: 7, x: 350, y: 296, bonne: 'perturbation' },
          ],
          termes: TERMES,
          expl: 'Ici : consigne = 4 °C voulus (1) ; comparateur (2) ; régulateur (3) ; actionneur = groupe froid (4) ; procédé = caisse du camion (5) ; capteur = sonde de température (6) ; perturbation = ouverture des portes (7).',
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
