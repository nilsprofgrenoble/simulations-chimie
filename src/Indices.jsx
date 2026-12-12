// « P_B = P_A + ρ·g·h » : les indices écrits avec _ deviennent de vrais indices
export default function Indices({ t }) {
  return <>{String(t).split(/([A-Za-zρ]+_[A-Za-z0-9]+)/).map((x, i) => { const m = /^([A-Za-zρ]+)_([A-Za-z0-9]+)$/.exec(x); return m ? <span key={i}>{m[1]}<sub>{m[2]}</sub></span> : x; })}</>;
}
