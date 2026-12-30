import { useEffect } from 'react';

// Bloque le défilement de la page sous une fenêtre plein écran. Les fenêtres peuvent s'empiler : on compte, et la page
// redéfile quand la dernière se ferme. (Restaurer « l'ancienne valeur » laissait la page figée quand deux fenêtres se croisaient.)
let ouvertes = 0, avant = '';
export function useSansDefilement() {
  useEffect(() => {
    const html = document.documentElement;
    if (!ouvertes++) { avant = html.style.overflow; html.style.overflow = 'hidden'; }
    return () => { if (!--ouvertes) html.style.overflow = avant; };
  }, []);
}
