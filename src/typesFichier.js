// Types de fichiers (tableur, texte, grapheur, compte rendu) : noms et couleurs, partagés avec IconeFichier.jsx
export const TYPES_FICHIER = {
  tableur: { nom: 'Tableur', couleur: '#188038' },
  texte: { nom: 'Texte', couleur: '#1a73e8' },
  grapheur: { nom: 'Grapheur', couleur: '#e8710a' },
  cr: { nom: 'Compte rendu', couleur: '#7e3ff2' },
};
// Type de fichier d'un document : un texte d'un devoir, complété par les élèves, est le compte rendu
export const typeDe = (outil, estCompteRendu = false) => (outil === 'texte' && estCompteRendu ? 'cr' : outil in TYPES_FICHIER ? outil : 'texte');
export const nomType = (outil, estCompteRendu = false) => TYPES_FICHIER[typeDe(outil, estCompteRendu)].nom;

