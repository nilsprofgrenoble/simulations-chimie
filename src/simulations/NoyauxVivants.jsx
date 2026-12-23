import { useState } from 'react';
import { KIT, styleBouton } from '../commun';

// Animation d'une réaction nucléaire : les noyaux de départ se rencontrent, un éclair, puis les produits s'écartent.
const alea = i => { const v = Math.sin(i * 91.7) * 43758.5453; return v - Math.floor(v); };

function Noyau({ Z, A }) {
  // au-delà de 40 nucléons, on en dessine une partie, en gardant la proportion de protons
  const n = A > 40 ? Math.round(14 + A / 8) : A, p = Math.round(n * Z / A), r = A > 40 ? 5 : 7;
  const protons = new Set(Array.from({ length: n }, (_, i) => i).sort((a, b) => alea(a + A) - alea(b + A)).slice(0, p));
  return (<g>
    {Array.from({ length: n }, (_, i) => {
      const d = n === 1 ? 0 : r * 1.25 * Math.sqrt(i + 0.3), a = i * 2.39996;
      const proton = protons.has(i);
      return <circle key={i} cx={d * Math.cos(a) + (alea(i) - 0.5)} cy={d * Math.sin(a)} r={r} fill={proton ? '#dc2626' : '#fff'} stroke={proton ? '#7f1d1d' : '#64748b'} strokeWidth="1.3" />;
    })}
  </g>);
}

export default function NoyauxVivants({ reaction }) {
  const [essai, setEssai] = useState(0);
  const depart = reaction.gauche.flatMap(x => Array.from({ length: x.c }, () => x));
  const arrivee = reaction.droite.flatMap(x => Array.from({ length: x.c }, () => x));
  const fission = reaction.type === 'fission';
  // fission : le neutron arrive de la gauche sur le gros noyau ; fusion : les deux noyaux arrivent face à face
  const d0 = fission ? [[180, 100], [30, 100]] : [[60, 100], [300, 100]];
  const d1 = fission
    ? [[70, 72], [280, 132], [200, 28], [150, 176], [316, 44]]
    : [[105, 100], [285, 100]];
  return (
    <div style={{ maxWidth: 440, margin: '4px auto', textAlign: 'center' }}>
      <style>{`
        .nv-p { opacity: 1; transform: translate(var(--x), var(--y)); }
        .nv-d, .nv-e { opacity: 0; }
        @media (prefers-reduced-motion: no-preference) {
          .nv-d { animation: nv-d 2.6s ease-in forwards; }
          .nv-p { animation: nv-p 2.6s ease-out forwards; }
          .nv-e { animation: nv-e 2.6s ease-out forwards; }
          @keyframes nv-d { 0% { opacity: 1; transform: translate(var(--x), var(--y)) } 44% { opacity: 1; transform: translate(180px, 100px) } 45%, 100% { opacity: 0; transform: translate(180px, 100px) } }
          @keyframes nv-p { 0%, 44% { opacity: 0; transform: translate(180px, 100px) } 46% { opacity: 1; transform: translate(180px, 100px) } 100% { opacity: 1; transform: translate(var(--x), var(--y)) } }
          @keyframes nv-e { 0%, 40% { opacity: 0; transform: scale(.2) } 50% { opacity: .95; transform: scale(1) } 100% { opacity: 0; transform: scale(1.9) } }
        }`}</style>
      <svg key={`${reaction.id}-${essai}`} className="sans-zoom" viewBox="0 0 360 210" width="100%" role="img" aria-label={`Animation : ${reaction.titre}`} style={{ display: 'block', background: '#0f172a', borderRadius: 12 }}>
        <g transform="translate(180 100)"><circle className="nv-e" r="58" fill="#fde047" /></g>
        {depart.map((x, i) => <g key={`d${i}`} className="nv-d" style={{ '--x': `${d0[i][0]}px`, '--y': `${d0[i][1]}px` }}><Noyau Z={x.Z} A={x.A} /></g>)}
        {arrivee.map((x, i) => <g key={`p${i}`} className="nv-p" style={{ '--x': `${d1[i][0]}px`, '--y': `${d1[i][1]}px` }}><Noyau Z={x.Z} A={x.A} /></g>)}
        <text x="10" y="201" fontSize="13" fill="#cbd5e1">rouge : proton · blanc : neutron</text>
      </svg>
      <button onClick={() => setEssai(e => e + 1)} style={{ ...styleBouton(true, '#b45309'), margin: '6px 0' }}>Rejouer la {reaction.type}</button>
      {reaction.gauche.concat(reaction.droite).some(x => x.A > 40) && <div style={{ fontSize: 13, color: KIT.txt2 }}>Gros noyaux : une partie seulement des nucléons est dessinée.</div>}
    </div>
  );
}
