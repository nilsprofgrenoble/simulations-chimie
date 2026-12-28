import { activiteDe } from '../directModele';
import { doigtDe } from '../doigtListe';
import { verdict, ETATS } from '../verdictEleve';

// Fin de séance, élève sans compte : une ligne par question interactive, ce qu'il a réussi et ce qu'il faut retenir.
export function BilanInteractif({ liste }) {
  const lignes = liste.map(x => {
    const a = activiteDe(x.activite), d = !a && doigtDe(x.activite);
    if (d) return { id: x.id, nom: d.nom, retenir: d.explication };
    const v = a && verdict(a, x.point);
    return v && { id: x.id, nom: a.nom.replace(/^\d\.\s*/, ''), ...v };
  }).filter(Boolean);
  if (!lignes.length) return null;
  const rate = lignes.some(l => l.etat === 'pasencore' || l.etat === 'presque');
  return <div data-bilan-interactif style={{ background: '#fff', borderRadius: 16, padding: '12px 14px', display: 'grid', gap: 12, color: '#0f172a', lineHeight: 1.45 }}>
    <b style={{ fontSize: 17 }}>Ton bilan</b>
    {lignes.map(l => { const e = l.etat && ETATS[l.etat];
      return <div key={l.id} data-ligne={l.etat || ''} style={{ borderLeft: `5px solid ${e?.bord || '#64748b'}`, paddingLeft: 10, display: 'grid', gap: 3 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <b style={{ fontSize: 15.5, flex: '1 1 180px' }}>{l.nom}</b>
          {e && <span style={{ fontSize: 13, fontWeight: 800, padding: '2px 10px', borderRadius: 999, background: e.fond }}>{e.court}</span>}
        </div>
        {l.detail && <span style={{ fontSize: 14 }}>{l.detail}</span>}
        {l.retenir && <span style={{ fontSize: 14, color: '#475569' }}><b>À retenir : </b>{l.retenir}</span>}
      </div>; })}
    {rate && <p style={{ margin: 0, padding: '10px 12px', borderRadius: 12, background: '#eff6ff', fontSize: 14.5 }}>Te tromper aujourd’hui n’a rien de grave : ces questions piègent beaucoup de monde, et rien n’est noté. C’est en voyant pourquoi qu’on change d’idée.</p>}
  </div>;
}
