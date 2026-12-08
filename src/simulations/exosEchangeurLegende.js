// S'APP « compléter le schéma d'un échangeur à contre-courant » (Transferts thermiques) : représenter la situation par un schéma = capacité du S'approprier.
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
export const EXERCICES = [{
  id: 'ech-legende-contre-courant', domaine: 'Transferts thermiques', niveau: 1, titre: 'Compléter le schéma d’un échangeur à contre-courant',
  construire: () => ({
    enonce: 'Un échangeur à contre-courant refroidit de l’huile (fluide chaud) avec de l’eau (fluide froid). L’huile entre à 80 °C par la gauche et ressort à 50 °C. L’eau entre à 15 °C par la droite : les deux fluides circulent en sens opposés. L’eau se réchauffe jusqu’à 40 °C.',
    etapes: [
      {
        id: 'ech', type: 'legende', schema: 'echangeur', titre: 'Compléter le schéma', q: 'Placez chaque température à l’entrée ou à la sortie qui convient. Deux étiquettes ne servent pas.',
        aide: 'Le fluide chaud se refroidit : il entre à sa température la plus haute. Le fluide froid se réchauffe : il entre à sa température la plus basse. Les deux fluides vont en sens opposés.',
        zones: [{ id: 'chE', bonne: 't80' }, { id: 'chS', bonne: 't50' }, { id: 'frE', bonne: 't15' }, { id: 'frS', bonne: 't40' }],
        termes: [['t80', '80 °C'], ['t50', '50 °C'], ['t15', '15 °C'], ['t40', '40 °C'], ['t65', '65 °C'], ['t28', '28 °C']],
        expl: 'Huile (chaud) : entrée 80 °C à gauche, sortie 50 °C à droite. Eau (froid), qui circule en sens inverse : entrée 15 °C à droite, sortie 40 °C à gauche. Les valeurs 65 °C et 28 °C ne sont données nulle part.',
      },
      {
        id: 'ecart', titre: 'L’écart à l’extrémité gauche', q: 'À l’extrémité gauche de l’échangeur, quel est l’écart de température entre l’huile et l’eau ?',
        aide: 'Regardez ce qui se trouve face à face du côté gauche : l’entrée de l’huile et la sortie de l’eau.',
        o: [
          V('40 °C', 'À gauche, l’huile (80 °C) fait face à l’eau qui sort (40 °C) : 80 − 40 = 40 °C.'),
          F('65 °C', 'Ce serait 80 − 15 : on comparerait l’entrée de l’huile à l’entrée de l’eau, qui sont aux deux bouts opposés dans un montage à contre-courant.'),
          F('35 °C', 'C’est l’écart à l’extrémité droite : 50 − 15 = 35 °C.'),
        ],
      },
    ],
    retenir: ['Dans un échangeur à contre-courant, les deux fluides circulent en sens opposés : l’entrée de l’un est du côté de la sortie de l’autre.', 'L’écart de température entre les fluides se calcule à chaque extrémité ; ces deux écarts servent à calculer l’écart moyen ΔTm.'],
  }),
}];
