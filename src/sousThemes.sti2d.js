// Sous-thèmes des chapitres de terminale STI2D (niveau en préparation, src/niveauxBrouillon.js). Un sous-thème = une ou deux capacités exigibles du BO (annexe 3).
export default {
  'sti1-interne': [
    { id: 'sti1c-temperature', nom: 'Température, agitation et énergie interne', capacite: 'Associer qualitativement la température d’un corps à l’agitation interne de ses constituants microscopiques. Convertir en kelvin, une température exprimée en degré Celsius et réciproquement.',
      refs: ['37:prevoir:sti1c-ana-kelvin'] },
    { id: 'sti1c-capacite', nom: 'Variation d’énergie interne et capacité thermique massique', capacite: 'Exprimer et calculer la variation d’énergie interne d’un solide ou d’un liquide lors d’une variation de température. Définir et exploiter la capacité thermique massique.',
      refs: ['34:sti1c-sapp-ballon', '37:prevoir:sti1c-ana-radiateur', '77:plausible:sti1c-val-ballon', '36:sti1c-calcul'] },
    { id: 'sti1c-changement', nom: 'Changement d’état et état final', capacite: 'Définir et exploiter l’énergie massique de changement d’état d’une espèce chimique. Prévoir le sens d’un transfert thermique entre deux systèmes pour déterminer leur état final.',
      refs: ['37:prevoir:sti1c-ana-palier', '37:prevoir:sti1c-ana-biberon', '77:plausible:sti1c-val-pain', '77:plausible:sti1c-val-jus'] },
    { id: 'sti1c-modes', nom: 'Les trois modes de transfert thermique', capacite: 'Décrire qualitativement les trois modes de transferts thermiques en citant des exemples.',
      refs: ['34:sti1c-sapp-glaciere'] },
  ],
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
