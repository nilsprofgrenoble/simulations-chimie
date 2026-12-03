import { useEffect } from 'react';

// Le titre de la page (h1, en haut) est déjà affiché : quand le premier titre de la carte de la
// simulation le répète à l'identique, on le masque. Un titre plus précis (qui apporte une information)
// est conservé tel quel. Le texte est comparé sans accents, apostrophes ni casse.
const norme = (t) => (t || '').toLowerCase().replace(/[’‘`]/g, "'").normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

export default function MasqueTitreDouble({ cle }) {
  useEffect(() => {
    const appliquer = () => {
      const h1 = document.querySelector('main h1');
      const zone = document.querySelector('main .colonne-page, main') ;
      if (!h1 || !zone) return;
      const premier = [...zone.querySelectorAll('h2')].find((h) => h1.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (!premier) return;
      const meme = norme(premier.textContent) === norme(h1.textContent);
      if (meme && premier.style.display !== 'none') { premier.style.display = 'none'; premier.setAttribute('data-titre-masque', ''); }
    };
    appliquer();
    const obs = new MutationObserver(appliquer);
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [cle]);
  return null;
}
