import { useEffect } from 'react';

// Habillage commun, téléphone : un tableau (ou une rangée d'onglets) plus large que l'écran défile déjà dans son cadre,
// mais rien ne le montre et l'on croit la fin coupée. Ce composant repère ces cadres et marque, sur chacun, s'il reste
// du contenu à gauche ou à droite (attributs data-defile-g / data-defile-d) ; le CSS (index.css) y ajoute un fondu au bord.
// Ne modifie ni le contenu ni la mise en page des simulations. Sur ordinateur les attributs sont posés mais sans effet visuel.
const SEL = '#zone-simulation table, #zone-simulation div, #zone-simulation pre, .barre-modes';
const TELEPHONE = window.matchMedia('(max-width: 700px)');

function marquer(el) {
  const g = el.scrollLeft > 2, d = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
  if (g) el.setAttribute('data-defile-g', ''); else el.removeAttribute('data-defile-g');
  if (d) el.setAttribute('data-defile-d', ''); else el.removeAttribute('data-defile-d');
}

export default function IndicesDefilement({ cle }) {
  useEffect(() => {
    const suivis = new WeakSet();
    let attente = null;
    const balayer = () => {
      attente = null;
      // les anciennes simulations dessinent leurs onglets de mode elles-mêmes : on leur donne la même classe qu'à la rangée commune
      document.querySelectorAll('#zone-simulation button').forEach((b) => {
        const rangee = b.parentElement;
        if (!rangee || rangee.classList.contains('barre-modes') || !/Parcours guidé/.test(b.textContent)) return;
        if ([...rangee.children].filter((x) => x.tagName === 'BUTTON').length >= 3) rangee.classList.add('barre-modes');
      });
      if (!TELEPHONE.matches) return;   // ordinateur : rien à faire
      document.querySelectorAll(SEL).forEach((el) => {
        const marque = el.hasAttribute('data-defile-g') || el.hasAttribute('data-defile-d');
        if (!marque && el.scrollWidth <= el.clientWidth + 2) return;   // rien qui dépasse : on évite de lire le style
        const ox = getComputedStyle(el).overflowX;
        if (ox !== 'auto' && ox !== 'scroll') { el.removeAttribute('data-defile-g'); el.removeAttribute('data-defile-d'); return; }
        if (!suivis.has(el)) { suivis.add(el); el.addEventListener('scroll', () => marquer(el), { passive: true }); }
        marquer(el);
      });
    };
    const planifier = () => { if (attente === null) attente = setTimeout(balayer, 400); };
    planifier();
    const obs = new MutationObserver(planifier);
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', planifier);
    return () => { obs.disconnect(); window.removeEventListener('resize', planifier); if (attente !== null) clearTimeout(attente); };
  }, [cle]);
  return null;
}
