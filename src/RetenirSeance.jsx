import { activiteDe } from './directModele';
import { doigtDe } from './doigtListe';
import { pariDe, CONCLUSIONS } from './pariListe';
import * as T from './tpRateModele';

// Écran de fin projeté : ce que la classe retient des activités de la séance, à relire ensemble. Le test « avant le chapitre » n'y figure pas
// (ses réponses ne doivent pas être données aujourd'hui).
function ligne(cle) {
  const a = activiteDe(cle);
  if (a) {
    if (a.type === 'bilan') return a.moment === 'avant' ? null : { nom: a.nom, liste: a.sujets.map(s => `${s.apres.q.replace(/…$/, '')}… ${s.apres.ok}.`) };
    const texte = a.type === 'rate' ? T.erreurDe(a.jeu, a.jeu.dossiers[a.k][0]).geste : a.type === 'invisible' ? a.D.regle : a.garder;
    return texte ? { nom: a.nom.replace(/^\d\.\s*/, ''), texte } : null;
  }
  const d = doigtDe(cle);
  if (d) return { nom: d.nom, texte: d.explication };
  return CONCLUSIONS[cle] ? { nom: pariDe(cle)?.nom, texte: CONCLUSIONS[cle] } : null;
}

export default function RetenirSeance({ cles, titre = 'À retenir aujourd’hui', petit = false }) {
  const lignes = cles.map(c => ({ cle: c, ...ligne(c) })).filter(l => l.nom);
  if (!lignes.length) return null;
  const taille = petit ? 14.5 : 'clamp(17px, calc(1.7 * var(--pw, 1vw)), 24px)';
  return <div data-fin-retenir style={{ marginTop: petit ? 4 : 22, display: 'grid', gap: 14, fontSize: taille, lineHeight: 1.45 }}>
    <b style={{ fontSize: petit ? 16 : 'clamp(22px, calc(2.6 * var(--pw, 1vw)), 36px)' }}>{titre}</b>
    {lignes.map(l => <div key={l.cle} style={{ borderLeft: '6px solid #0b4f94', paddingLeft: 14 }}>
      <b>{l.nom}</b>
      {l.liste ? <ul style={{ margin: '4px 0 0', paddingLeft: 22 }}>{l.liste.map(t => <li key={t}>{t}</li>)}</ul> : <div>{l.texte}</div>}
    </div>)}
  </div>;
}
