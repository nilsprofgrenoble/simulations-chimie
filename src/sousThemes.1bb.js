// Sous-thèmes de première STL, biochimie-biologie (niveau en préparation, src/niveauxBrouillon.js). Capacités : programme de l'enseignement (annexe 1).
export default {
  'bb1-nutrition': [
    { id: 'bbam-simplifier', nom: 'Digérer : couper de grandes molécules', capacite: 'Présenter la digestion comme une simplification moléculaire ; distinguer les mécanismes des digestions enzymatique, chimique et mécanique.',
      refs: ['34:bbam-sapp-digestion', '34:bbam-sapp-fehling', '37:prevoir:bbam-ana-ramifie', '77:plausible:bbam-val-sucre'] },
    { id: 'bbam-suivre', nom: 'Suivre une digestion et la comparer à un témoin', capacite: 'Présenter la digestion comme une simplification moléculaire (activité sur l’amidon).',
      refs: ['34:bbam-sapp-temoin', '34:bbam-sapp-plaque', '37:prevoir:bbam-ana-dose', '77:plausible:bbam-val-temoin'] },
    { id: 'bbam-temperature', nom: 'Température optimale et dénaturation', capacite: 'Expliquer l’influence des paramètres physicochimiques sur la conformation des biomolécules (température).',
      refs: ['34:bbam-sapp-protocole', '37:prevoir:bbam-ana-glace', '37:prevoir:bbam-ana-bouillie', '37:prevoir:bbam-ana-duree', '77:plausible:bbam-val-frigo', '77:plausible:bbam-val-optimum', '77:plausible:bbam-val-peptide'] },
    { id: 'bbam-ph', nom: 'pH optimal, de la bouche à l’intestin', capacite: 'Expliquer l’influence des paramètres physicochimiques sur la conformation des biomolécules (pH).',
      refs: ['34:bbam-sapp-courbe', '37:prevoir:bbam-ana-estomac', '77:plausible:bbam-val-trajet'] },
    { id: 'bbgly-homeostasie', nom: 'La glycémie, une grandeur maintenue stable', capacite: 'Expliquer le rôle de l’insuline et du glucagon dans la régulation de la glycémie (homéostasie ; comparaison de glycémies préprandiale et postprandiale).',
      refs: ['34:bbgly-sapp-journee', '34:bbgly-sapp-analyse', '77:plausible:bbgly-val-constante', '77:plausible:bbgly-val-pic'] },
    { id: 'bbgly-hormones', nom: 'Insuline et glucagon, deux hormones opposées', capacite: 'Expliquer le rôle de l’insuline et du glucagon dans la régulation de la glycémie (hormone, endocrine) ; stockage et libération des nutriments par les hépatocytes et les adipocytes.',
      refs: ['34:bbgly-sapp-hormone', '34:bbgly-sapp-rando', '37:prevoir:bbgly-ana-repas', '37:prevoir:bbgly-ana-jeune', '37:prevoir:bbgly-ana-injection', '37:prevoir:bbgly-ana-effort', '37:prevoir:bbgly-ana-hypo', '77:plausible:bbgly-val-jeune'] },
    { id: 'bbgly-boucle', nom: 'Les éléments d’une boucle de régulation', capacite: 'Repérer les différents éléments d’une boucle de régulation au service du maintien d’une homéostasie (valeur de consigne, capteur, effecteur, réponse adaptée, grandeur régulée, rétroaction).',
      refs: ['34:bbgly-sapp-boucle', '77:plausible:bbgly-val-retroaction'] },
    { id: 'bbgly-diabete', nom: 'Quand la régulation est en panne : le diabète', capacite: 'Expliquer le rôle de l’insuline et du glucagon dans la régulation de la glycémie (hyperglycémie, hypoglycémie ; étude de cas cliniques de diabète sucré). Le glucose dans l’urine renvoie à la réabsorption rénale (module 01, partie B « Excrétion »).',
      refs: ['34:bbgly-sapp-test', '37:prevoir:bbgly-ana-type1', '37:prevoir:bbgly-ana-urine', '77:plausible:bbgly-val-type2', '77:plausible:bbgly-val-diag'] },
  ],
};
