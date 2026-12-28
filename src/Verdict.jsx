import { ETATS } from './verdictEleve';

// Le bandeau que l'élève lit en premier à la correction : juste ou pas, et ce que cela change pour lui.
export function Verdict({ v }) {
  if (!v) return null;
  const e = ETATS[v.etat];
  return <div role="status" data-verdict={v.etat} style={{ margin: '10px 0', padding: '12px 14px', borderRadius: 14, background: e.fond, borderLeft: `6px solid ${e.bord}`, lineHeight: 1.45 }}>
    <b style={{ display: 'block', fontSize: 19 }}>{e.titre}</b>
    {v.detail && <span style={{ display: 'block', fontSize: 15.5, fontWeight: 700 }}>{v.detail}</span>}
    <span style={{ display: 'block', fontSize: 15 }}>{e.texte}</span>
  </div>;
}
