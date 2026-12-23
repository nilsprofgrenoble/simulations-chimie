// Chimiosélectivité en écriture classique : formules semi-développées, groupes repérés.
import { KIT } from "../commun";
import { bilan, nomGroupe } from "./chimioModele";

const COUL = { A: '#1d4ed8', B: '#ea580c' };
const FOND = { A: '#dbeafe', B: '#ffedd5' };
const seg = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
// ── Visuel : le réactif s'approche, puis chaque groupe réagit ou non ──
export default function ChimioPapier({ sub, re, u }) {
  const { S, R, touches, apres } = bilan(sub, re);
  const t1 = seg(u, 0, 0.45), apresReaction = u >= 0.55;
  const pieces = apresReaction ? apres : S.avant;
  const piece = (p, i) => {
    const g = p.g, coul = g ? COUL[g] : KIT.txt, actif = g && touches.includes(g);
    return <span key={i} style={{ color: coul, fontWeight: g ? 800 : 600, background: g ? FOND[g] : 'transparent', borderRadius: 6, padding: g ? '2px 5px' : 0,
      outline: g && apresReaction && actif ? `2px solid ${coul}` : 'none', transition: 'all .2s' }}>{p.t}</span>;
  };
  return (
    <div style={{ background: '#fbfdff', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      <div style={{ height: 34, width: '100%', position: 'relative' }}>
        <div style={{ position: 'absolute', left: `${50 - (1 - t1) * 38}%`, top: `${(1 - t1) * 2}px`, transform: 'translateX(-50%)', opacity: apresReaction ? 0.35 : 1,
          background: '#ede9fe', border: '2px solid #7c3aed', color: '#5b21b6', fontWeight: 800, fontSize: 14, padding: '3px 12px', borderRadius: 999, whiteSpace: 'nowrap' }}>{R.court}</div>
      </div>
      <div style={{ fontSize: 20, letterSpacing: 0.2, lineHeight: 1.6, whiteSpace: 'nowrap', overflowX: 'auto', maxWidth: '100%' }} aria-label={`Formule : ${pieces.map(p => p.t).join('')}`}>{pieces.map(piece)}</div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', minHeight: 54 }}>
        {['A', 'B'].map(g => {
          const reag = touches.includes(g);
          return <div key={g} style={{ border: `2px solid ${COUL[g]}`, background: FOND[g], borderRadius: 10, padding: '6px 10px', textAlign: 'center', minWidth: 120 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: COUL[g] }}>{nomGroupe(sub, g)}</div>
            <div style={{ fontSize: 13, color: KIT.txt, fontWeight: 700 }}>{apresReaction ? (reag ? '✓ transformé' : '✕ inchangé') : 'en attente'}</div>
          </div>;
        })}
      </div>
    </div>);
}

