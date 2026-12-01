// Aperçus animés des simulations (petite capture GIF + image fixe pour les appareils qui réduisent les animations).
// Pour ajouter un aperçu : déposer src/assets/apercus/sim-<numéro>.gif et sim-<numéro>.jpg (voir scripts/apercus.cjs) ; sans fichier, la carte affiche un pictogramme.
const gifs = import.meta.glob('./assets/apercus/*.gif', { eager: true, query: '?url', import: 'default' });
const jpgs = import.meta.glob('./assets/apercus/*.jpg', { eager: true, query: '?url', import: 'default' });
export const apercuSim = id => {
  const gif = gifs[`./assets/apercus/sim-${id}.gif`], jpg = jpgs[`./assets/apercus/sim-${id}.jpg`];
  return gif && jpg ? { gif, jpg } : null;
};
