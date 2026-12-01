// Illustrations aquarellées des niveaux : un fichier « niveau-NN.webp » par niveau dans src/assets/niveaux/.
// Un niveau sans fichier renvoie null : l'affichage retombe alors sur l'anneau avec son numéro.
const IMAGES_NIVEAU = Object.fromEntries(
  Object.entries(import.meta.glob('./assets/niveaux/niveau-*.webp', { eager: true, query: '?url', import: 'default' }))
    .map(([chemin, url]) => [Number(chemin.match(/niveau-(\d+)\.webp$/)[1]), url]));

export const imageNiveau = n => IMAGES_NIVEAU[n] || null;
