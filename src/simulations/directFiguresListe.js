// Schémas disponibles pour accompagner une question en direct (la base ne mémorise que la clé ; le dessin est dans DirectFigures.jsx)
export const FIGURES_DIRECT = [
  ['venturi', 'Tube de Venturi (points 1, 2, 3)'],
  ['conservation', 'Conduite qui se rétrécit (d₁ → d₂)'],
  ['cuve', 'Cuve ouverte (hauteur d’eau h)'],
  ['vases', 'Trois récipients de formes différentes'],
  ['conduite-verticale', 'Conduite verticale (points 1 et 2)'],
  ['pompe-reservoirs', 'Pompe entre deux réservoirs ouverts'],
  ['vanne', 'Vanne à demi fermée (amont, aval)'],
  ['paroi-couches', 'Mur à deux couches (béton et laine de verre)'],
  ['echangeur-profils', 'Profils de température de deux échangeurs (1 et 2)'],
  ['pac-schema', 'Pompe à chaleur : puissances échangées'],
];
export const CLES_FIGURES = new Set(FIGURES_DIRECT.map(f => f[0]));
export const libelleFigure = cle => (FIGURES_DIRECT.find(f => f[0] === cle) || [null, ''])[1];
