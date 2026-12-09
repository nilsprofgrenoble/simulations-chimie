// Icône de l'onglet du navigateur selon le type de document ouvert (tableur vert, texte bleu, compte rendu violet…),
// pour reconnaître d'un coup d'œil les onglets ouverts. Mêmes dessins que IconeFichier.jsx (traits un peu plus épais :
// l'icône d'onglet ne mesure que 16 px). Quand le document se ferme, l'icône du site revient.
import { useEffect } from "react";
import { TYPES_FICHIER } from "./typesFichier";

const GLYPHES = {
  tableur: '<rect x="9" y="14" width="14" height="12" rx="1.2"/><path d="M9 18h14M9 22h14M14.7 14v12"/>',
  texte: '<path d="M9.5 16h13M9.5 19.5h13M9.5 23h13M9.5 26.2h7"/>',
  grapheur: '<path d="M9.5 14v12h13.5"/><path d="M12.5 23l3.5-4.2 3 2.2 4-6.3"/>',
  cr: '<path d="M9.5 15.5h13"/><path d="M10.5 26v-4M14 26v-7M17.5 26v-5.2" stroke-width="3"/><path d="M21 22.5h2M21 25.5h2"/>',
};

export function svgIconeOnglet(type) {
  const t = TYPES_FICHIER[type] ? type : 'texte';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
    + `<path d="M7 2.5h12.5L27 10v19a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 5 29V5a2.5 2.5 0 0 1 2-2.5z" fill="${TYPES_FICHIER[t].couleur}"/>`
    + '<path d="M19.5 2.5V8a2 2 0 0 0 2 2H27z" fill="#fff" fill-opacity=".38"/>'
    + `<g fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${GLYPHES[t]}</g></svg>`;
}

let origines = null;   // adresses d'origine des icônes du site, pour les remettre
function liens() { return typeof document === 'undefined' ? [] : [...document.querySelectorAll('link[rel~="icon"]')]; }

export function poserIconeOnglet(type) {
  const ls = liens();
  if (!ls.length) return;
  if (!origines) origines = ls.map(l => [l, l.getAttribute('href'), l.getAttribute('type'), l.getAttribute('sizes')]);
  const href = 'data:image/svg+xml,' + encodeURIComponent(svgIconeOnglet(type));
  ls.forEach(l => { l.setAttribute('href', href); l.setAttribute('type', 'image/svg+xml'); l.removeAttribute('sizes'); });
}

export function retablirIconeOnglet() {
  if (!origines) return;
  origines.forEach(([l, href, type, sizes]) => {
    if (href == null) l.removeAttribute('href'); else l.setAttribute('href', href);
    if (type == null) l.removeAttribute('type'); else l.setAttribute('type', type);
    if (sizes == null) l.removeAttribute('sizes'); else l.setAttribute('sizes', sizes);
  });
  origines = null;
}

// Pose l'icône du type tant que le composant est affiché (type null : rien, l'icône du site reste)
export function useIconeOnglet(type) {
  useEffect(() => {
    if (!type) return undefined;
    poserIconeOnglet(type);
    return () => retablirIconeOnglet();
  }, [type]);
}

// Un document Texte rattaché à un devoir (et non simplement donné à lire) est le compte rendu
export const typeDocument = (outil, meta) => (outil === 'texte' && meta && meta.cours && meta.cours.mode !== 'lecture' && !meta.lecture_seule ? 'cr' : outil);
