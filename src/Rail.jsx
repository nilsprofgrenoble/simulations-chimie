import { useEffect, useRef, useState } from 'react';
import './Rail.css';

const calme = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Lame à faire défiler : au doigt, au clavier, ou avec les flèches et la barre (cachées quand tout tient à l'écran)
export default function Rail({ className, nom, children }) {
  const ref = useRef(null), [pos, setPos] = useState({ a: 0, l: 1 });
  const lire = () => { const e = ref.current; if (e) setPos({ a: e.scrollLeft / e.scrollWidth, l: Math.min(1, e.clientWidth / e.scrollWidth) }); };
  useEffect(() => { const o = new ResizeObserver(lire); o.observe(ref.current); return () => o.disconnect(); }, []);
  const aller = s => { const e = ref.current; e.scrollBy({ left: s * Math.max(260, e.clientWidth * .8), behavior: calme() ? 'auto' : 'smooth' }); };
  return (<>
    <div className={`rail ${className}`} ref={ref} onScroll={lire}>{children}</div>
    {pos.l < .995 && <div className="rail-defil">
      <button type="button" aria-label={`${nom} : précédents`} disabled={pos.a < .005} onClick={() => aller(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span aria-hidden="true"><i style={{ width: `${pos.l * 100}%`, left: `${pos.a * 100}%` }}/></span>
      <button type="button" aria-label={`${nom} : suivants`} disabled={pos.a + pos.l > .995} onClick={() => aller(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>}
  </>);
}
