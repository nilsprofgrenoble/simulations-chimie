import { useState, useEffect } from "react";

// Lecture du test : un instant t qui avance, à la vitesse choisie.
export function useTemps(xMax) {
  const [t, setT] = useState(0), [marche, setMarche] = useState(false);
  useEffect(() => {
    if (!marche) return undefined;
    const h = setTimeout(() => { if (t + 1 >= xMax) setMarche(false); setT(Math.min(xMax, t + 1)); }, 110);
    return () => clearTimeout(h);
  }, [marche, t, xMax]);
  const lancer = () => { if (marche) return setMarche(false); if (t >= xMax) setT(0); setMarche(true); };
  const poser = v => { setMarche(false); setT(v); };
  return { t: Math.min(t, xMax), marche, lancer, poser };
}
