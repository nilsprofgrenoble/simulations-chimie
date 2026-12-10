// Tableau modifié directement dans la page (Texte.jsx) : petites fonctions sur le DOM des cases.
// Figure « tableau » d'un document (ou null)
export const figDeTableau = (doc, id) => { const x = doc && doc.b && doc.b[id]; return x && x.t === 'fig' && x.f && x.f.k === 'tab' && Array.isArray(x.f.rows) ? x : null; };
// case affichée qui couvre la place (i, j) du tableau de la figure id (une case fusionnée couvre plusieurs places)
export function celluleCouvrante(racine, id, i, j) {
  const fig = racine.querySelector(`.tx-fig[data-id="${CSS.escape(id)}"]`), t = fig && fig.querySelector('table'); if (!t) return null;
  for (const tr of t.rows) for (const td of tr.cells) {
    const a = tr.rowIndex, b = Number(td.getAttribute('data-c'));
    if (i >= a && i < a + (td.rowSpan || 1) && j >= b && j < b + (td.colSpan || 1)) return td;
  }
  return null;
}
// texte d'une case en cours de saisie (retours à la ligne gardés ; le <br> final que met le navigateur est ignoré), 200 caractères au plus
export function texteCase(td) {
  let t = (td.innerText || '').replace(/\r/g, '');
  if (t.endsWith('\n') && td.lastChild && td.lastChild.nodeName === 'BR') t = t.slice(0, -1);
  return t.slice(0, 200);
}
// position du curseur dans une case (en caractères ; un passage à la ligne <br> compte pour un caractère, comme le « \n » enregistré), ou null
const longueur = n => (n.nodeType === 3 ? n.data.length : n.nodeName === 'BR' ? 1 : [...n.childNodes].reduce((s, c) => s + longueur(c), 0));
export function offsetDans(td) {
  const s = window.getSelection(); if (!s || !s.rangeCount || !td.contains(s.anchorNode)) return null;
  const r = document.createRange(); r.selectNodeContents(td); r.setEnd(s.anchorNode, s.anchorOffset);
  return longueur(r.cloneContents());
}
export function placerDans(td, off) {
  const s = window.getSelection(), r = document.createRange();
  let reste = off, fait = false;
  const visiter = n => {
    if (fait) return;
    if (n.nodeType === 3) { if (reste <= n.data.length) { r.setStart(n, reste); fait = true; } else reste -= n.data.length; return; }
    if (n.nodeName === 'BR' && n !== td) { if (reste === 0) { r.setStartBefore(n); fait = true; } else if (--reste === 0 && !n.nextSibling) { r.setStartAfter(n); fait = true; } return; }
    n.childNodes.forEach(visiter);
  };
  visiter(td);
  if (!fait) { r.selectNodeContents(td); r.collapse(false); } else r.collapse(true);
  s.removeAllRanges(); s.addRange(r);
}
