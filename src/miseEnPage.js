// ════════════════════════════════════════════════════════════════════════════
//  MISE EN PAGE d'un document Texte (compte rendu) : couleur, logo, en-tête de la première page, texte en haut de chaque page,
//  pied de page (logo, texte, « Page 2 sur 3 »). Gardée DANS le document (champ « mp » de l'état) : les copies des élèves
//  faites à partir du modèle du professeur reprennent donc sa mise en page.
//  Hypothèses d'impression :
//  • le pied de page utilise les « zones de marge » de CSS (@page @bottom-…), imprimées par Chrome et Edge (version 131 et plus) ;
//    Firefox ne les connaît pas : il imprime alors ses propres en-têtes et pieds (adresse, numéro), le reste du document est identique ;
//  • le texte du haut est répété sur chaque page par l'en-tête d'un tableau (thead), ce que font tous les navigateurs.
// ════════════════════════════════════════════════════════════════════════════
export const COULEURS_MEP = {
  bleu: { nom: 'Bleu Paillasse', c: '#0b4f94', a: '#f59e0b', fond: '#eef4fb' },
  vert: { nom: 'Vert', c: '#166534', a: '#65a30d', fond: '#effaf1' },
  violet: { nom: 'Violet', c: '#5b21b6', a: '#db2777', fond: '#f5f0fe' },
  bordeaux: { nom: 'Bordeaux', c: '#881337', a: '#d97706', fond: '#fdf1f3' },
  gris: { nom: 'Gris anthracite', c: '#1f2937', a: '#64748b', fond: '#f1f5f9' },
};
export const LOGO_MAX = 40000;   // caractères de l'image du logo (réduite sur l'appareil)
const TEXTE_MAX = 90;
const BANDEAUX = ['plein', 'sobre', 'aucun'], LOGOS = ['paillasse', 'perso', 'aucun'], NUMEROS = ['xy', 'x', ''];

export const MP_DEFAUT = { c: 'bleu', logo: 'paillasse', img: '', r: 3, bandeau: 'plein', haut: '', bas: '', logoBas: false, num: 'xy',
  // informations de l'en-tête de la première page (vides = automatiques) : titre, devoir, nom (et son intitulé), classe, ligne libre, date ; s… = afficher
  titreEnt: '', devoirEnt: '', eleveEnt: '', etiqEleve: '', classeEnt: '', libre: '', sDevoir: true, sEleve: true, sDate: true };

// Nettoie une mise en page venue du serveur (jamais confiance)
export function assainirMp(mp) {
  const x = mp && typeof mp === 'object' ? mp : {};
  const txt = v => (typeof v === 'string' ? v.replace(/[\n\r\t]/g, ' ').slice(0, TEXTE_MAX) : '');   // pas de trim : on garde l'espace en cours de frappe
  const img = typeof x.img === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x.img) && x.img.length <= LOGO_MAX ? x.img : '';
  const r = Number(x.r);
  return {
    c: COULEURS_MEP[x.c] ? x.c : MP_DEFAUT.c,
    logo: LOGOS.includes(x.logo) && (x.logo !== 'perso' || img) ? x.logo : (x.logo === 'aucun' ? 'aucun' : 'paillasse'),
    img, r: Number.isFinite(r) && r > 0.2 && r < 12 ? Math.round(r * 100) / 100 : 3,
    bandeau: BANDEAUX.includes(x.bandeau) ? x.bandeau : MP_DEFAUT.bandeau,
    haut: txt(x.haut), bas: txt(x.bas), logoBas: !!x.logoBas && (x.logo === 'paillasse' || (x.logo === 'perso' && !!img)),
    num: NUMEROS.includes(x.num) ? x.num : MP_DEFAUT.num,
    titreEnt: txt(x.titreEnt), devoirEnt: txt(x.devoirEnt), eleveEnt: txt(x.eleveEnt), etiqEleve: txt(x.etiqEleve), classeEnt: txt(x.classeEnt), libre: txt(x.libre),
    sDevoir: x.sDevoir !== false, sEleve: x.sEleve !== false, sDate: x.sDate !== false,
  };
}

export const aUnPied = m => !!(m.num || m.bas.trim() || m.logoBas);
// Marges en cm (haut : en-tête de tableau répété ; bas : zone de marge si pied de page, sinon pied de tableau)
export const MARGE_COTE = 1.6, MARGE_HAUT = 1.4, MARGE_BAS_SIMPLE = 1.4, MARGE_BAS_PIED = 1.6;
export const pageDe = mp => { const m = assainirMp(mp); return { largeurCm: 21 - 2 * MARGE_COTE, hauteurCm: 29.7 - MARGE_HAUT - (aUnPied(m) ? MARGE_BAS_PIED : MARGE_BAS_SIMPLE) }; };

const chaineCss = s => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const svgUrl = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Logo du pied de page : une image SVG de taille fixe (la zone de marge affiche une image à sa taille naturelle)
export function urlLogoPied(mp, logoSvg) {
  const m = assainirMp(mp), h = 34;
  if (!m.logoBas) return '';
  if (m.logo === 'paillasse') return svgUrl(logoSvg.replace(/<svg class="cr-logo"/, `<svg width="${Math.round(h * 2.7)}" height="${h}"`));
  const w = Math.round(Math.min(170, h * m.r));
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}"><image href="${m.img}" xlink:href="${m.img}" width="${w}" height="${h}" preserveAspectRatio="xMinYMid meet"/></svg>`);
}

// Styles à ajouter APRÈS STYLE_COMPTE_RENDU : couleurs, en-tête, pied de page
export function cssMiseEnPage(mp, logoSvg) {
  const m = assainirMp(mp), k = COULEURS_MEP[m.c], pied = aUnPied(m);
  const num = m.num === 'xy' ? `"Page " counter(page) " sur " counter(pages)` : m.num === 'x' ? 'counter(page)' : '';
  const logo = urlLogoPied(m, logoSvg);
  const boite = 'font-family: Arial, sans-serif; font-size: 9pt; color: #475569; vertical-align: middle;';
  return `
  ${pied ? `@page { size: A4; margin: 0 0 ${MARGE_BAS_PIED}cm 0;
    ${logo ? `@bottom-left { content: url("${logo}"); padding-left: ${MARGE_COTE}cm; vertical-align: middle; }` : ''}
    ${m.bas.trim() ? `@bottom-center { content: ${chaineCss(m.bas.trim())}; ${boite} }` : ''}
    ${num ? `@bottom-right { content: ${num}; padding-right: ${MARGE_COTE}cm; ${boite} font-size: 10pt; color: #1e293b; }` : ''}
  }
  table.cr-pages > tfoot > tr > td { height: 0; }` : ''}
  .cr-haut { height: ${MARGE_HAUT}cm; display: flex; align-items: center; justify-content: flex-end; font: 9pt Arial, sans-serif; color: ${k.c}; }
  .cr-tete { border-top-color: ${k.c}; border-bottom-color: ${k.a}; background: ${k.fond}; }
  .cr-tete h1, h1, h2, h3 { color: ${k.c}; }
  h2 { border-bottom-color: ${k.a}; }
  .cr-tete.cr-sobre { background: none; border-top: 0; border-bottom: 2px solid ${k.c}; border-radius: 0; padding: 0 0 8px; margin-top: 0; }
  .cr-logo-perso { height: 58px; width: auto; max-width: 200px; object-fit: contain; flex: none; }
  table.fig th { background: ${k.fond} !important; }
  `;
}

// Mise en page « habituelle » du professeur, gardée dans son navigateur, pour les nouveaux comptes rendus
const CLE = 'paillasse-mise-en-page-v1';
export function mpHabituelle() {
  try { const t = window.localStorage.getItem(CLE); return t ? assainirMp(JSON.parse(t)) : null; } catch { return null; }
}
// titre, devoir et nom de l'en-tête sont propres à chaque document : ils ne font pas partie de la mise en page habituelle
export function enregistrerMpHabituelle(mp) {
  try { window.localStorage.setItem(CLE, JSON.stringify({ ...assainirMp(mp), titreEnt: '', devoirEnt: '', eleveEnt: '' })); return true; } catch { return false; }
}
