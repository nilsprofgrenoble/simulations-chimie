// ════════════════════════════════════════════════════════════════════════════
//  TRAITEMENT DE TEXTE : où tombent les fins de page à l'impression (page 325)
//  Le document est mis en page, hors de la vue, exactement comme à l'impression (même HTML, mêmes styles, page A4 du compte rendu),
//  mais en colonnes de la hauteur d'une page : le navigateur coupe le texte d'une colonne à l'autre comme il le fait d'une page à l'autre
//  (paragraphes coupés entre deux lignes, titres gardés avec la suite, tableaux et images non coupés, sauts de page).
//  On lit ensuite dans quelle colonne (= page) commence et finit chaque bloc.
//  Limite : c'est une estimation fidèle pour Chrome, Edge et Firefox ; une autre imprimante ou un réglage « ajuster à la page » peut décaler d'une ligne ou deux.
// ════════════════════════════════════════════════════════════════════════════
import { documentImpression, STYLE_COMPTE_RENDU, PAGE_COMPTE_RENDU } from "../impression";
// page (facultatif) : { largeurCm, hauteurCm } de la zone imprimée (dépend du pied de page, voir miseEnPage.js)

const ECART_CM = 2;   // espace entre deux colonnes (pages) de la mise en page cachée

// n-ième caractère du texte d'un élément : { noeud, decalage } (sert des deux côtés : mise en page cachée et page à l'écran)
export function caractere(el, n) {
  const w = el.ownerDocument.createTreeWalker(el, 4); let reste = n, t;
  while ((t = w.nextNode())) { if (reste < t.data.length) return { noeud: t, decalage: reste }; reste -= t.data.length; }
  return null;
}
function rectCaractere(el, n) {
  const c = caractere(el, n); if (!c) return null;
  const r = el.ownerDocument.createRange(); r.setStart(c.noeud, c.decalage); r.setEnd(c.noeud, c.decalage + 1);
  return [...r.getClientRects()].find(q => q.width > 0 || q.height > 0) || null;
}

// corps : HTML du document (blocs portant data-id) ; style : styles du document ; entete : en-tête imprimé (logo, titre…)
// Renvoie { pages, marques: [{ id, page, frac }] } : la page n° page (à partir de 1) se termine juste avant le bloc id (frac = 0),
// ou à l'intérieur du bloc id : la nouvelle page commence au caractère n° car de son texte (frac : part de sa hauteur sur la première page, en secours).
export function mesurerPages({ corps, style = '', entete = '', page = PAGE_COMPTE_RENDU }) {
  return new Promise(resolve => {
    if (typeof document === 'undefined') { resolve(null); return; }
    const { largeurCm: L, hauteurCm: H } = page || PAGE_COMPTE_RENDU;
    const f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.style.cssText = 'position:fixed;left:-30000px;top:0;width:1400px;height:1400px;border:0;visibility:hidden;pointer-events:none;';
    document.body.appendChild(f);
    const fini = r => { try { f.remove(); } catch { /* déjà retiré */ } resolve(r); };
    try {
      const mesure = `html,body{margin:0!important;padding:0!important;max-width:none!important}`
        + `.mp{width:${L}cm;height:${H}cm;column-width:${L}cm;column-gap:${ECART_CM}cm;column-fill:auto;}`
        + `.saut-page{break-before:column!important}`;
      const d = f.contentDocument;
      d.open(); d.write(documentImpression({ titre: 'mesure', corps: `<div class="mp">${entete}${corps}</div>`, styleSup: style + STYLE_COMPTE_RENDU + mesure })); d.close();
      const imgs = [...d.images].map(i => (i.decode ? i.decode().catch(() => null) : null));
      Promise.all(imgs).then(() => {
        try {
          const mp = d.querySelector('.mp'); if (!mp) { fini(null); return; }
          const x0 = mp.getBoundingClientRect().left, pas = (L + ECART_CM) * 96 / 2.54;
          const col = x => Math.max(0, Math.floor((x - x0 + 2) / pas));
          const marques = []; let derniere = 0, pages = 1;
          d.querySelectorAll('.mp [data-id]').forEach(el => {
            const rects = [...el.getClientRects()].filter(r => r.height > 0 || r.width > 0);
            if (!rects.length) { if (el.classList.contains('saut-page')) { /* saut en toute fin : rien à marquer */ } return; }
            const debut = col(rects[0].left), fin = col(rects[rects.length - 1].left), id = el.getAttribute('data-id');
            if (debut > derniere) marques.push({ id, page: derniere + 1, frac: 0 });
            if (fin > debut) {   // bloc coupé entre deux pages : part de sa hauteur sur la première
              const tot = rects.reduce((s, r) => s + r.height, 0), avant = rects.filter(r => col(r.left) === debut).reduce((s, r) => s + r.height, 0);
              // premier caractère imprimé sur la page suivante (recherche par dichotomie)
              let a = 0, b = (el.textContent || '').length - 1, car = -1;
              while (a <= b) { const m = (a + b) >> 1, r = rectCaractere(el, m); if (r && col(r.left) > debut) { car = m; b = m - 1; } else a = m + 1; }
              marques.push({ id, page: debut + 1, frac: tot ? avant / tot : 0, car });
            }
            derniere = Math.max(derniere, fin); pages = Math.max(pages, fin + 1);
          });
          fini({ pages, marques });
        } catch { fini(null); }
      });
    } catch { fini(null); }
  });
}
