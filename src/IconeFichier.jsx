// Icônes de types de fichiers, façon Google / Office : une couleur et un dessin par type, reconnaissables d'un coup d'œil.
// tableur = vert (grille) · texte = bleu (lignes) · grapheur = orange (courbe) · compte rendu = violet (graphique + lignes)
import { TYPES_FICHIER } from "./typesFichier";

const B = { fill: 'none', stroke: '#fff', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
const GLYPHES = {
  tableur: <g {...B}><rect x="9" y="14" width="14" height="12" rx="1.2"/><path d="M9 18h14M9 22h14M14.7 14v12"/></g>,
  texte: <g {...B}><path d="M9.5 16h13M9.5 19.5h13M9.5 23h13M9.5 26.2h7"/></g>,
  grapheur: <g {...B}><path d="M9.5 14v12h13.5"/><path d="M12.5 23l3.5-4.2 3 2.2 4-6.3"/></g>,
  cr: <g {...B}><path d="M9.5 15.5h13"/><path d="M10.5 26v-4M14 26v-7M17.5 26v-5.2" strokeWidth="2.4"/><path d="M21 22.5h2M21 25.5h2" strokeWidth="1.5"/></g>,
};
export function IconeFichier({ type = 'texte', t = 28, titre, className }) {
  const d = TYPES_FICHIER[type] || TYPES_FICHIER.texte;
  return <svg className={className} width={t} height={t} viewBox="0 0 32 32" role={titre ? 'img' : undefined} aria-label={titre || undefined} aria-hidden={titre ? undefined : true} focusable="false" style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M7 2.5h12.5L27 10v19a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 5 29V5a2.5 2.5 0 0 1 2-2.5z" fill={d.couleur}/>
    <path d="M19.5 2.5V8a2 2 0 0 0 2 2H27z" fill="#fff" fillOpacity=".38"/>
    {GLYPHES[type] || GLYPHES.texte}
  </svg>;
}
