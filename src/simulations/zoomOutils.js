import { useState, useRef, useEffect } from "react";
// Zoom (loupe) : réglage propre à l'appareil, gardé dans le navigateur
export const PALIERS_ZOOM = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
export function useZoom(cle) {
  const [z, setZ] = useState(() => { try { const v = Number(localStorage.getItem(cle)); return PALIERS_ZOOM.includes(v) ? v : 1; } catch { return 1; } });
  const fixer = v => setZ(() => { try { localStorage.setItem(cle, String(v)); } catch { /* stockage indisponible */ } return v; });
  const vers = sens => setZ(a => {
    const i = PALIERS_ZOOM.reduce((m, p, k) => (Math.abs(p - a) < Math.abs(PALIERS_ZOOM[m] - a) ? k : m), 0);
    const v = PALIERS_ZOOM[Math.max(0, Math.min(PALIERS_ZOOM.length - 1, i + sens))];
    try { localStorage.setItem(cle, String(v)); } catch { /* stockage indisponible */ }
    return v;
  });
  return { z, plus: () => vers(1), moins: () => vers(-1), init: () => fixer(1), fixer };
}
// Ctrl + molette sur une zone : zoom avant / arrière (écouteur non passif pour pouvoir bloquer le zoom du navigateur)
export function useMoletteZoom(ref, zoom) {
  const cb = useRef(zoom);
  useEffect(() => { cb.current = zoom; });
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const f = ev => { if (!(ev.ctrlKey || ev.metaKey)) return; ev.preventDefault(); if (ev.deltaY < 0) cb.current.plus(); else if (ev.deltaY > 0) cb.current.moins(); };
    el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f);
  }, [ref]);
}
