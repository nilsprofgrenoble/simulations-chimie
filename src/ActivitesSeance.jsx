import { aRetenir, resumeClasse, nomActivite } from './retenirModele';

// Une séance passée, activité par activité : combien ont répondu, comment la classe s'en est sortie, ce qu'il faut retenir.
// gardees : réponses conservées sans nom (supabase/93) ; cles : activités choisies (séances plus anciennes : rien n'a été gardé).
export default function ActivitesSeance({ gardees, cles, onVoir }) {
  const lignes = gardees.length ? gardees : cles.map(cle => ({ cle }));
  const trop = gardees.length > 0 && gardees.every(g => g.recus < 3);   // une seule explication, pas une par activité
  return <>{trop && <p data-trop-peu style={{ margin: 0, padding: '10px 12px', borderRadius: 12, background: '#ffedd5', fontSize: 14.5, lineHeight: 1.45 }}>Moins de 3 élèves ont répondu : les réponses ne sont pas montrées, pour que personne ne soit reconnaissable.</p>}
  {lignes.map((g, i) => {
    const r = aRetenir(g.cle), assez = (g.traces?.length || 0) >= 3, resume = assez ? resumeClasse(g.cle, g.traces) : null;
    return <section key={g.id || g.cle} data-activite-passee={g.cle} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: '10px 12px', background: '#fff', display: 'grid', gap: 6, lineHeight: 1.45 }}>
      <b style={{ fontSize: 15.5 }}>{lignes.length > 1 ? `${i + 1}. ` : ''}{nomActivite(g.cle)}</b>
      {g.recus === undefined ? <span style={{ fontSize: 14, color: '#64748b' }}>Réponses non gardées pour cette séance.</span>
        : !assez ? <span style={{ fontSize: 14, color: '#9a3412' }}>{g.recus} réponse{g.recus > 1 ? 's' : ''}{trop ? '' : ' : il en faut au moins 3 pour les montrer.'}</span>
          : <><span style={{ fontSize: 14, color: '#64748b' }}>{g.recus} réponses</span>
            {resume && <span style={{ fontSize: 16, fontWeight: 700, color: '#0b4f94' }}>{resume}</span>}
            <button type="button" data-revoir={g.cle} onClick={() => onVoir(g)} style={{ minHeight: 44, borderRadius: 10, border: 0, background: '#0b4f94', color: '#fff', font: 'inherit', fontWeight: 800, fontSize: 14.5, cursor: 'pointer' }}>Voir les réponses de la classe</button></>}
      {r && <details>
        <summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 700, minHeight: 32 }}>Ce qu’il faut retenir</summary>
        {r.liste ? <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14 }}>{r.liste.map(t => <li key={t}>{t}</li>)}</ul> : <p style={{ margin: '4px 0 0', fontSize: 14 }}>{r.texte}</p>}
      </details>}
    </section>;
  })}</>;
}
