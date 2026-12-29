// Écriture des symboles : « C_m », « V_mère », « ΔT_m » s'affichent avec leur indice, en HTML comme dans un dessin.
export function Riche({ t, svg }) {
  return String(t).split(/(_[\p{L}]+)/u).map((bout, i) => {
    if (bout[0] !== '_') return bout;
    return svg ? <tspan key={i} fontSize="10" dy="3">{bout.slice(1)}<tspan dy="-3">&#8203;</tspan></tspan> : <sub key={i}>{bout.slice(1)}</sub>;
  });
}
