import { Fragment } from "react";

// ═══════════════════════════════════════════════════════════════════════════
//  TEXTE D'UNE QUESTION EN DIRECT : écriture simple des formules, rendue proprement.
//    H_2O  ·  SO_4^{2-}  ·  Fe^3+  ·  10^-3  ·  \frac{a}{b} (vraie fraction)  ·  \vec{F} (flèche au-dessus)
//  Les retours à la ligne sont conservés. Aucun HTML n'est interprété (le texte vient du professeur, mais reste du texte).
// ═══════════════════════════════════════════════════════════════════════════
const MOTIF = /\\frac\{([^{}]*)\}\{([^{}]*)\}|\\vec\{([^{}]*)\}|_(\{[^{}]*\}|[0-9]+|[A-Za-z])|\^(\{[^{}]*\}|[0-9]*[+\-−]|[0-9]+)/g;
const sansAccolades = s => (s.startsWith('{') ? s.slice(1, -1) : s);

function decouperTexte(t) {
  const parts = [];
  let dernier = 0, m;
  MOTIF.lastIndex = 0;
  while ((m = MOTIF.exec(t))) {
    if (m.index > dernier) parts.push({ k: 'txt', v: t.slice(dernier, m.index) });
    if (m[1] !== undefined) parts.push({ k: 'frac', num: m[1], den: m[2] });
    else if (m[3] !== undefined) parts.push({ k: 'vec', v: m[3] });
    else if (m[4] !== undefined) parts.push({ k: 'sub', v: sansAccolades(m[4]) });
    else parts.push({ k: 'sup', v: sansAccolades(m[5]).replace(/-/g, '−') });
    dernier = MOTIF.lastIndex;
  }
  if (dernier < t.length) parts.push({ k: 'txt', v: t.slice(dernier) });
  return parts;
}

export function TexteDirect({ t, style }) {
  return (
    <span style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', ...style }}>
      {decouperTexte(String(t ?? '')).map((p, i) => {
        if (p.k === 'sub') return <sub key={i}>{p.v}</sub>;
        if (p.k === 'sup') return <sup key={i}>{p.v}</sup>;
        if (p.k === 'vec') return (
          <span key={i} style={{ position: 'relative', display: 'inline-block' }}>{p.v}
            <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '-0.62em', transform: 'translateX(-50%)', fontSize: '.7em', lineHeight: 1 }}>→</span>
          </span>);
        if (p.k === 'frac') return (
          <span key={i} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 .2em', lineHeight: 1.15 }}>
            <span style={{ padding: '0 .2em', borderBottom: '1.5px solid currentColor' }}>{p.num}</span>
            <span style={{ padding: '0 .2em' }}>{p.den}</span>
          </span>);
        return <Fragment key={i}>{p.v}</Fragment>;
      })}
    </span>);
}
