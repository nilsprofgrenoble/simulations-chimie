// Simulateur de titrages (outil 436) — fenêtre « Titrages classiques » : un clic charge le bécher, la burette et la grandeur suivie.
import { useEffect, useState } from "react";
import { KIT } from "../commun";
import { CATEGORIES, EXEMPLES } from "./simTitrageExemples";
import { reactif } from "./simChimie";
import { indicateur } from "./simTitrageIndicateurs";

const ACCENT = '#0369a1';
const NOM_GRANDEUR = { pH: 'pH-métrie', E: 'potentiométrie', pX: 'suivi d’un ion (pX)', sigma: 'conductimétrie' };

export default function FenetreExemples({ onChoix, onFermer }) {
  const [plein] = useState(() => window.innerWidth < 640);
  useEffect(() => { const k = ev => { if (ev.key === 'Escape') onFermer(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onFermer]);
  return <div data-fenetre-exemples="1" onClick={ev => { if (ev.target === ev.currentTarget) onFermer(); }}
    style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: plein ? 'stretch' : 'center', justifyContent: 'center' }}>
    <div role="dialog" aria-modal="true" aria-label="Titrages classiques"
      style={{ background: '#fff', width: plein ? '100%' : 'min(760px, 94vw)', height: plein ? '100%' : 'min(84vh, 760px)', borderRadius: plein ? 0 : 16, boxShadow: '0 20px 50px rgba(15,23,42,.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderBottom: `1px solid ${KIT.bord}` }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, fontSize: 17, color: KIT.txt }}>Titrages classiques</h3>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: KIT.txt2 }}>Un clic règle le bécher, la burette et la grandeur suivie. Vous modifiez ensuite ce que vous voulez.</p>
        </div>
        <button type="button" onClick={onFermer} aria-label="Fermer" style={{ border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 10, padding: '6px 12px', cursor: 'pointer', fontSize: 15 }}>✕ Fermer</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 14px 16px' }}>
        {CATEGORIES.map(cat => <section key={cat}>
          <h4 style={{ margin: '12px 0 6px', fontSize: 13, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em' }}>{cat}</h4>
          <div style={{ display: 'grid', gridTemplateColumns: plein ? '1fr' : '1fr 1fr', gap: 8 }}>
            {EXEMPLES.filter(x => x.cat === cat).map(x => <button key={x.id} type="button" data-exemple={x.id} onClick={() => onChoix(x)}
              style={{ textAlign: 'left', border: `1.5px solid ${KIT.bord}`, background: '#fff', borderRadius: 12, padding: '9px 11px', cursor: 'pointer', color: KIT.txt }}>
              <b style={{ display: 'block', fontSize: 14.5, lineHeight: 1.3, color: ACCENT }}>{x.titre}</b>
              <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2, marginTop: 3, lineHeight: 1.35 }}>
                Bécher : {x.p.becher.map(b => reactif(b.id)?.formule).join(' + ')}{x.p.pHFixe != null ? ` (pH ${String(x.p.pHFixe).replace('.', ',')} imposé)` : ''} · Burette : {reactif(x.p.burette.id)?.formule} · {NOM_GRANDEUR[x.grandeur]}{x.indic ? ` · indicateur : ${indicateur(x.indic).nom}` : ''}</span>
              {x.note && <span data-note-exemple="1" style={{ display: 'block', fontSize: 12.5, color: '#92400e', marginTop: 3, lineHeight: 1.35 }}>{x.note}</span>}
            </button>)}
          </div>
        </section>)}
      </div>
    </div>
  </div>;
}
