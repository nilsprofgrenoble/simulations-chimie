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
