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

// Logo (ordinateur portable + erlenmeyer + « Paillasse Virtuelle ») dessiné en SVG : s'imprime sans dépendre d'un fichier chargé à distance
export const LOGO_SVG = `<svg class="cr-logo" viewBox="0 0 270 100" role="img" aria-label="Paillasse Virtuelle" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="14" width="76" height="56" rx="7" fill="#fff" stroke="#0b4f94" stroke-width="6"/><path d="M0 76h86l-6 10H8z" fill="#0b4f94"/>
  <path d="M34 22h16M37 22v16L24 60q-3 6 3 6h30q6 0 3-6L47 38V22" fill="none" stroke="#0b4f94" stroke-width="4" stroke-linejoin="round"/><path d="M30 52q8-4 14 0t13 0l4 8q3 6-3 6H27q-6 0-3-6z" fill="#f59e0b"/>
  <rect x="86" y="6" width="9" height="9" fill="#0b4f94"/><rect x="100" y="0" width="9" height="9" fill="#f59e0b"/><rect x="100" y="16" width="9" height="9" fill="#f59e0b"/><rect x="88" y="26" width="9" height="9" fill="#0b4f94"/>
  <text x="104" y="52" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#0b4f94">Paillasse</text><text x="106" y="86" font-family="Arial, sans-serif" font-size="32" fill="#0b4f94">Virtuelle</text></svg>`;
// En-tête du compte rendu : logo, bandeau de couleur, titre du document, devoir, élève, classe, date.
// infos = { titre, devoir, eleve, classe } ; chaque champ est facultatif.
// mp (facultatif) : mise en page du document (miseEnPage.js, déjà nettoyée) : bandeau plein, sobre ou absent ; logo Paillasse, du lycée ou aucun.
export function enteteCompteRendu({ titre, devoir, eleve, classe, mp = null } = {}) {
  const bandeau = (mp && mp.bandeau) || 'plein', logo = (mp && mp.logo) || 'paillasse';
  if (bandeau === 'aucun') return '';
  const ligne = [['Devoir', devoir], ['Élève', eleve], ['Classe', classe]].filter(x => x[1]).map(([k, v]) => `<span><i>${k}</i> ${echapper(v)}</span>`).join('');
  const image = logo === 'aucun' ? '' : logo === 'perso' && mp.img ? `<img class="cr-logo-perso" src="${echapper(mp.img)}" alt="Logo">` : LOGO_SVG;
  return `<div class="cr-tete${bandeau === 'sobre' ? ' cr-sobre' : ''}">${image}<div class="cr-tete-txt"><h1>${echapper(titre || 'Compte rendu')}</h1><div class="cr-infos">${ligne}<span><i>Imprimé le</i> ${dateDuJour()}</span></div></div></div>`;
}
// Style du compte rendu imprimé : marges à 0 (le navigateur n'écrit plus l'adresse, la date et « Document » en haut et en bas), l'espace est rendu par le corps de page.
// Les marges du haut et du bas viennent de l'en-tête et du pied d'un tableau (paginer) : le navigateur les répète sur CHAQUE page.
export const STYLE_COMPTE_RENDU = `
  @page { size: A4; margin: 0; }
  body { max-width: none; margin: 0; padding: 0 1.6cm; }
  table.cr-pages { width: 100%; border-collapse: collapse; }
  table.cr-pages > thead > tr > td, table.cr-pages > tfoot > tr > td { height: 1.4cm; padding: 0; }
  table.cr-pages > tbody > tr > td { padding: 0; }
  .cr-tete { display: flex; align-items: center; gap: 16px; border-top: 6px solid #0b4f94; border-bottom: 3px solid #f59e0b; background: #eef4fb; padding: 10px 14px; margin: -0.2cm 0 14px; border-radius: 0 0 10px 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .cr-logo { height: 58px; width: auto; flex: none; }
  .cr-tete-txt { flex: 1; min-width: 0; }
  .cr-tete h1 { font-size: 19pt; margin: 0 0 4px; color: #0b4f94; line-height: 1.15; }
  .cr-infos { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 10pt; color: #1e293b; }
  .cr-infos i { font-style: normal; color: #64748b; margin-right: 4px; }
  h2 { color: #0b4f94; border-bottom: 1.5px solid #f59e0b; padding-bottom: 2px; }
  .cr-blocs { display: flex; gap: 10px; align-items: flex-start; justify-content: center; margin: 8px 0; }
  .cr-blocs table.fig { margin: 0; }
  table.fig th { background: #dbe7f5 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

// Format de la page imprimée d'un compte rendu (A4, marges 1,4 cm en haut et en bas, 1,6 cm sur les côtés) : sert aussi à repérer les fins de page à l'écran.
export const PAGE_COMPTE_RENDU = { largeurCm: 21 - 2 * 1.6, hauteurCm: 29.7 - 2 * 1.4 };
// Contenu d'un compte rendu à imprimer : placé dans un tableau dont l'en-tête et le pied (vides) donnent la marge du haut et du bas de chaque page.
export const paginer = (corps, mp = null) => `<table class="cr-pages"><thead><tr><td>${mp && mp.haut ? `<div class="cr-haut">${echapper(mp.haut)}</div>` : ''}</td></tr></thead><tbody><tr><td>${corps}</td></tr></tbody><tfoot><tr><td></td></tr></tfoot></table>`;
// Page HTML complète (impression, ou mesure des fins de page)
export const documentImpression = ({ titre, corps, styleSup = '', site = '' }) =>
  `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><base href="${echapper(window.location.href)}"><title>${echapper(titre)}</title>${site}<style>${STYLE_BASE}${styleSup}</style></head><body>${corps}</body></html>`;

// html : le contenu de la page. avecStyleSite : reprend les feuilles de style du site (pour réutiliser les blocs « gr-… » du grapheur).
// Renvoie false si le navigateur a bloqué l'ouverture de la fenêtre.
export function imprimerPage({ titre, corps, styleSup = '', avecStyleSite = false }) {
  const w = window.open('', '_blank');
  if (!w) return false;
  const site = avecStyleSite ? [...document.querySelectorAll('link[rel="stylesheet"], style')].map(n => n.outerHTML).join('') : '';
  w.document.open();
  w.document.write(documentImpression({ titre, corps, styleSup, site }));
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
