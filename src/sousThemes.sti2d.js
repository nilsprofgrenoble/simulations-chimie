// Sous-thèmes des chapitres de terminale STI2D (niveau en préparation, src/niveauxBrouillon.js). Un sous-thème = une ou deux capacités exigibles du BO (annexe 3).
export default {
  'sti2-interne': [
    { id: 'sti2p-flux', nom: 'Le flux thermique, un débit d’énergie', capacite: 'Définir le flux thermique à travers une paroi comme un débit d’énergie équivalent à une puissance.',
      refs: ['37:prevoir:sti2p-ana-duree', '77:plausible:sti2p-val-classe'] },
    { id: 'sti2p-relation', nom: 'Flux, résistance thermique et écart de température', capacite: 'Calculer le flux thermique à travers une paroi. Exploiter la relation entre flux thermique à travers une paroi en régime permanent, résistance thermique et écart de température. Relier qualitativement l’augmentation de la résistance thermique d’une paroi à la diminution du flux thermique la traversant pour un même écart de température.',
      refs: ['37:prevoir:sti2p-ana-epaisseur', '36:sti2p-calcul'] },
    { id: 'sti2p-couches', nom: 'Résistance d’une couche, d’une paroi composée', capacite: 'Calculer la valeur de la résistance thermique d’une paroi à partir de son épaisseur et de la conductivité thermique du matériau. Calculer la résistance thermique d’une paroi composée de plusieurs couches de matériaux différents.',
      refs: ['34:sti2p-sapp-tiny', '37:prevoir:sti2p-ana-surface', '37:prevoir:sti2p-ana-ordre', '77:plausible:sti2p-val-beton-chanvre'] },
    { id: 'sti2p-mesure', nom: 'Mesurer une résistance thermique', capacite: 'Déterminer expérimentalement la résistance thermique d’une paroi.',
      refs: ['34:sti2p-sapp-boite', '77:plausible:sti2p-val-mesure'] },
  ],
};
