// Illustrations des paliers enseignants : src/assets/paliers-prof/palier-N.webp (N de 1 à 6). Sans image, le palier s'affiche sans illustration.
const IMAGES = Object.fromEntries(Object.entries(import.meta.glob('./assets/paliers-prof/palier-*.webp', { eager: true, query: '?url', import: 'default' }))
  .map(([chemin, url]) => [Number(chemin.match(/palier-(\d+)\.webp$/)[1]), url]));
export const imagePalierProf = n => IMAGES[n] || null;
