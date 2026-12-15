import { CODES } from './codes';
import { estAuDela } from './auDela';

// Code court d'un exercice (ANA12, VAL7, SAPP3…), le même que dans le catalogue : à citer pour retrouver l'exercice vite.
const PAR_CLE = Object.fromEntries(Object.entries(CODES).map(([code, [atelier, ex]]) => [`${atelier}:${ex}`, code]));
const codeDe = cle => PAR_CLE[cle] || null;

export default function CodeExo({ cle }) {
  const code = codeDe(cle);
  if (!code) return null;
  return (
    <>
      <span data-code-exo title="Code de l’exercice (identique à celui du catalogue)" style={{ display: 'inline-block', marginLeft: 8, padding: '1px 7px', borderRadius: 6, background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#475569', fontSize: 11.5, fontWeight: 700, letterSpacing: 0.3, verticalAlign: 'middle' }}>{code}</span>
      {estAuDela(cle) && <span data-au-dela title="Cet exercice dépasse le programme de ton niveau : il est là pour aller plus loin" style={{ display: 'inline-block', marginLeft: 6, padding: '1px 7px', borderRadius: 6, background: '#fef3c7', border: '1px solid #f59e0b', color: '#92400e', fontSize: 11.5, fontWeight: 700, verticalAlign: 'middle' }}>🚀 Au-delà du programme</span>}
    </>);
}

// Le code seul, sans la mention « Au-delà du programme » : sur chaque ligne de liste d'exercices (un prof peut le recopier pour un devoir ou une fiche)
export function PuceCode({ cle }) {
  const code = codeDe(cle);
  if (!code) return null;
  return <span data-code-exo title="Code de l’exercice (à saisir dans « Ouvrir avec un code »)" style={{ display: 'inline-block', padding: '1px 7px', borderRadius: 6, background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#475569', fontSize: 11.5, fontWeight: 700, letterSpacing: 0.3 }}>{code}</span>;
}
