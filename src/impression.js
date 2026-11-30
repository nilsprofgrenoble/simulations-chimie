// ════════════════════════════════════════════════════════════════════════════
//  IMPRESSION PROPRE (grapheur, tableur, traitement de texte)
//  Ouvre une page « à imprimer » ne contenant que le travail de l'élève (pas le menu, ni les boutons du site), puis lance l'impression :
//  le navigateur propose « Enregistrer au format PDF » ou une imprimante. Rien n'est envoyé sur Internet.
// ════════════════════════════════════════════════════════════════════════════
export const echapper = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE_BASE = `
  @page { size: A4; margin: 1.5cm; }
  body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.4; color: #111; margin: 0 auto; max-width: 18cm; padding: 0.6cm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .imp-tete { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; border-bottom: 2px solid #111; padding-bottom: 4px; margin-bottom: 10px; }
  .imp-tete h1 { font-size: 16pt; margin: 0; }
  .imp-champs { font-size: 10pt; white-space: nowrap; }
  .imp-bloc { break-inside: avoid; margin: 8px 0; }
  .imp-bloc h2 { font-size: 12pt; margin: 10px 0 4px; }
  .imp-graphique svg { width: 100%; height: auto; display: block; break-inside: avoid; margin-bottom: 6px; }
  table.imp-table { border-collapse: collapse; margin: 4px 0; }
  table.imp-table th, table.imp-table td { border: 1px solid #94a3b8; padding: 2px 8px; font-size: 10pt; text-align: right; }
  table.imp-table th { background: #e2e8f0; text-align: center; }
  .imp-note { font-size: 9pt; color: #475569; }
  .gr-resultat { break-inside: avoid; }
`;
const dateDuJour = () => new Date().toLocaleDateString('fr-FR');

// En-tête « titre + nom / classe / date à compléter à la main »
export const enteteImpression = titre => `<div class="imp-tete"><h1>${echapper(titre)}</h1><span class="imp-champs">Nom : ____________________ Classe : ________ Date : ${dateDuJour()}</span></div>`;

// html : le contenu de la page. avecStyleSite : reprend les feuilles de style du site (pour réutiliser les blocs « gr-… » du grapheur).
// Renvoie false si le navigateur a bloqué l'ouverture de la fenêtre.
export function imprimerPage({ titre, corps, styleSup = '', avecStyleSite = false }) {
  const w = window.open('', '_blank');
  if (!w) return false;
  const site = avecStyleSite ? [...document.querySelectorAll('link[rel="stylesheet"], style')].map(n => n.outerHTML).join('') : '';
  w.document.open();
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><base href="${echapper(window.location.href)}"><title>${echapper(titre)}</title>${site}<style>${STYLE_BASE}${styleSup}</style></head><body>${corps}</body></html>`);
  w.document.close();
  let lance = false;
  const lancer = () => { if (lance) return; lance = true; try { w.focus(); w.print(); } catch { /* impression refusée */ } };
  w.addEventListener('load', () => setTimeout(lancer, 250));
  setTimeout(lancer, 1500);   // si l'événement « load » n'est pas arrivé
  return true;
}
export const MSG_FENETRE_BLOQUEE = 'Votre navigateur a bloqué la fenêtre d’impression : autorisez les fenêtres pour ce site, puis recommencez.';

// Tableau HTML simple : entetes = [texte…], lignes = [[texte…]…]
export const tableHtml = (entetes, lignes) => `<table class="imp-table"><thead><tr>${entetes.map(e => `<th>${echapper(e)}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map(x => `<td>${echapper(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
