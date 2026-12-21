// Horloge simple (ms) de l'atelier « Apprendre Arduino sans carte » : clignotement de la LED, messages envoyés à l'ordinateur, LED TX.
import { useEffect, useState } from 'react';
export function useTemps(actif = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!actif) return undefined;
    const t0 = performance.now();
    const id = setInterval(() => setT(performance.now() - t0), 100);
    return () => clearInterval(id);
  }, [actif]);
  return t;
}
