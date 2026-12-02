import { Fragment } from "react";
import { decouperTexte } from "./directCalculs";

// ═══════════════════════════════════════════════════════════════════════════
//  TEXTE D'UNE QUESTION EN DIRECT : écriture simple des formules, rendue proprement.
//    H_2O  ·  SO_4^{2-}  ·  Fe^3+  ·  10^-3  ·  \frac{a}{b} (vraie fraction)  ·  \vec{F} (flèche au-dessus)
//  Les retours à la ligne sont conservés. Aucun HTML n'est interprété (le texte vient du professeur, mais reste du texte).
// ═══════════════════════════════════════════════════════════════════════════
// Espaces insécables : un « = », un « : » ou un « ? » ne reste jamais seul en début ou en fin de ligne (« Z =\n11 » est illisible au tableau)
const collerSignes = t => t.replace(/ ([=≈<>≤≥:;?!%»])/g, '\u00a0$1').replace(/([=≈<>≤≥«]) /g, '$1\u00a0');

export function TexteDirect({ t, style }) {
  return (
    <span style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', ...style }}>
      {decouperTexte(collerSignes(String(t ?? ''))).map((p, i) => {
        if (p.k === 'sub') return <sub key={i} style={{ lineHeight: 0 }}>{p.v}</sub>;
        if (p.k === 'sup') return <sup key={i} style={{ lineHeight: 0 }}>{p.v}</sup>;
        if (p.k === 'vec') return (
          <span key={i} style={{ position: 'relative', display: 'inline-block' }}>{p.v}
            <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '-0.62em', transform: 'translateX(-50%)', fontSize: '.7em', lineHeight: 1 }}>→</span>
          </span>);
        if (p.k === 'frac') return (
          <span key={i} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 .2em', lineHeight: 1.15 }}>
            <span style={{ padding: '0 .2em', borderBottom: '1.5px solid currentColor' }}><TexteDirect t={p.num} /></span>
            <span style={{ padding: '0 .2em' }}><TexteDirect t={p.den} /></span>
          </span>);
        return <Fragment key={i}>{p.v}</Fragment>;
      })}
    </span>);
}

// Texte d'une correction : une idée par ligne, interligne confortable (les indices et fractions ne resserrent pas les lignes)
export function CorrectionDirect({ t, style }) {
  const lignes = String(t ?? '').split('\n').filter(l => l.trim() !== '');
  return (
    <div style={{ lineHeight: 1.6, ...style }}>
      {lignes.map((l, i) => <div key={i} style={{ marginTop: i ? '0.55em' : 0 }}><TexteDirect t={l} /></div>)}
    </div>);
}

// Relation donnée à l'élève (« On donne : … ») : encadré distinct de l'énoncé, montré seulement quand le professeur le décide
export function DonneeDirect({ t, style }) {
  if (!t) return null;
  return <div data-donnee style={{ marginTop: '0.5em', padding: '0.35em 0.7em', borderLeft: '4px solid #2563eb', background: '#eff6ff', borderRadius: 8, fontWeight: 600, ...style }}>On donne : <TexteDirect t={t} /></div>;
}
