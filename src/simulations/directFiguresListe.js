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
  ['diagramme-binaire', 'Diagramme isobare eau-éthanol (courbes A et B, domaines 1 à 3, point P)'],
  ['circuit-derivation', 'Circuit : deux lampes en dérivation (intensités I, I₁, I₂)'],
  ['circuit-serie', 'Circuit : deux résistors en série (tensions U, U₁, U₂)'],
  ['livre-table', 'Livre posé sur une table (flèches A et B)'],
  ['lentille-objet', 'Lentille convergente, foyers F et F′, objet AB'],
  ['chrono-positions', 'Chronophotographie : six positions M₀ à M₅'],
  ['refraction-angles', 'Réfraction air-verre : angles i₁ et i₂'],
  ['signal-sonore', 'Signal sonore sinusoïdal sur 8 divisions (0,50 ms par division)'],
  ['histogramme-mesures', 'Histogramme d’une série de mesures (9,7 à 10,3)'],
  ['titrage-conductimetrique', 'Courbe σ = f(V) d’un titrage conductimétrique'],
  ['titrage-ph', 'Courbe pH = f(V) d’un titrage pH-métrique'],
  ['courbe-decroissance', 'Décroissance exponentielle N/N₀ = f(t), t de 0 à 40 j'],
  ['charge-rc', 'Charge d’un condensateur : uC croît de 0 vers E'],
  ['spectre-ir', 'Spectre infrarouge : bande large, bande fine vers 1710, bande vers 1250'],
];
export const CLES_FIGURES = new Set(FIGURES_DIRECT.map(f => f[0]));
export const libelleFigure = cle => (FIGURES_DIRECT.find(f => f[0] === cle) || [null, ''])[1];
