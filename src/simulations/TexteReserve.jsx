// Texte dont la longueur change (légendes des tirages de photons) : on réserve la place du plus long des textes possibles,
// pour que la page ne tressaute pas à chaque photon. Les textes « fantômes » sont invisibles et ignorés des lecteurs d'écran.
export function TexteReserve({ candidats, style, children, ...rest }) {
  const longs = [...new Set(candidats)].sort((a, b) => b.length - a.length).slice(0, 3);
  return (
    <div {...rest} style={{ display: 'grid', ...style }}>
      {longs.map((t, i) => <div key={i} aria-hidden="true" style={{ gridArea: '1 / 1', visibility: 'hidden', pointerEvents: 'none' }}>{t}</div>)}
      <div style={{ gridArea: '1 / 1' }}>{children}</div>
    </div>);
}
