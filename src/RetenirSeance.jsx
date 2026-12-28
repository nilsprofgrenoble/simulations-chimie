import { aRetenir } from './retenirModele';

// Ce que la classe retient des activités d'une séance, à relire ensemble (écran de fin projeté).
export default function RetenirSeance({ cles }) {
  const lignes = cles.map(c => ({ cle: c, ...aRetenir(c) })).filter(l => l.nom);
  if (!lignes.length) return null;
  const taille = 'clamp(17px, calc(1.7 * var(--pw, 1vw)), 24px)';
  return <div data-fin-retenir style={{ marginTop: 22, display: 'grid', gap: 14, fontSize: taille, lineHeight: 1.45 }}>
    <b style={{ fontSize: 'clamp(22px, calc(2.6 * var(--pw, 1vw)), 36px)' }}>À retenir aujourd’hui</b>
    {lignes.map(l => <div key={l.cle} style={{ borderLeft: '6px solid #0b4f94', paddingLeft: 14 }}>
      <b>{l.nom}</b>
      {l.liste ? <ul style={{ margin: '4px 0 0', paddingLeft: 22 }}>{l.liste.map(t => <li key={t}>{t}</li>)}</ul> : <div>{l.texte}</div>}
    </div>)}
  </div>;
}
