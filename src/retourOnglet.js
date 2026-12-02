import { useEffect, useRef } from "react";
// Rappelle `rafraichir` quand l'élève revient sur cet onglet après l'avoir quitté plus de 3 secondes (par exemple après une activité ouverte dans un autre onglet)
export function useRetourOnglet(rafraichir, actif = true) {
  const cb = useRef(rafraichir);
  useEffect(() => { cb.current = rafraichir; }, [rafraichir]);
  useEffect(() => {
    if (!actif) return undefined;
    let parti = null;
    const change = () => {
      if (document.hidden) { parti = Date.now(); return; }
      if (parti && Date.now() - parti > 3000) cb.current();
      parti = null;
    };
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, [actif]);
}
