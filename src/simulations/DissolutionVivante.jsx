// Fiole jaugée qu’on manipule : on ajoute du solide à la spatule, on agite, le solide se dissout et la couleur se renforce sous les yeux.
import { useEffect, useRef, useState } from "react";
import { KIT, Frac, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { Fiole } from "./solutionsVue";
import { fr, soluteDe, dissolution, teinte } from "./solutionsModele";

const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = k => { const x = Math.sin(k * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

export default function DissolutionVivante({ P, onAjouter = null }) {
  const s = soluteDe(P.sol), cle = `${P.sol}|${P.V}`;
  // « frais » : masse pas encore dissoute parce qu’on vient de l’ajouter
  const [prev, setPrev] = useState({ cle, m: P.m }), [frais, setFrais] = useState(0), [agite, setAgite] = useState(0), [hor, setHor] = useState(0);
  if (prev.cle !== cle || prev.m !== P.m) {
    setPrev({ cle, m: P.m });
    setFrais(calme() ? 0 : prev.cle !== cle ? P.m : Math.max(0, Math.min(P.m, frais + P.m - prev.m)));
  }
  const maxi = s.sol * P.V / 1000, actif = frais > 0 || agite > 0;
  useEffect(() => {
    if (!actif) return undefined;
    let id, avant = null;
    const pas = now => {
      const dt = avant === null ? 0 : Math.min(0.05, (now - avant) / 1000); avant = now;
      setHor(x => x + dt); setAgite(a => Math.max(0, a - dt));
      setFrais(f => (f <= maxi * 0.004 ? 0 : f * Math.exp(-dt * (agite > 0 ? 2.2 : 0.55))));
      id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [actif, agite, maxi]);

  const timers = useRef([]), [verse, setVerse] = useState(false);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setVerse(false); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const debut = e => {
    e.preventDefault(); stop(); setVerse(true); onAjouter();
    const encore = () => { onAjouter(); timers.current = [setTimeout(encore, 160)]; };
    timers.current = [setTimeout(encore, 450)];
  };

  const d = dissolution(Math.max(0, P.m - frais), P.V, s.sol), reste = Math.max(0, P.m - d.dissous), t = d.t, sature = P.m > maxi + 1e-9;
  const alpha = teinte(s.id === 'KMnO4' ? t : t / 40);
  const pts = d.dissous > 0 ? Math.round(60 + 160 * Math.pow(d.dissous / maxi, 0.3)) : 0;
  const solide = reste > maxi * 0.004 ? Math.min(1, 0.3 + reste / maxi) : 0;
  const coul = s.couleur || '#ffffff', ang = agite > 0 ? Math.sin(hor * 22) * 6 * Math.min(1, agite) : 0;
  return (
    <div>
      <svg viewBox="0 0 390 300" role="img" className="sans-zoom" aria-label={`Fiole de ${P.V} mL contenant ${fr(P.m, 2)} g de ${s.nom}`} style={{ display: 'block', width: '100%', maxWidth: 470, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', border: `1.5px solid ${KIT.bord}`, borderRadius: 14, userSelect: 'none', WebkitUserSelect: 'none' }}>
        <rect x="6" y="272" width="378" height="8" rx="4" fill="#b08968"/>
        <g transform={`rotate(${ang.toFixed(2)} 258 260)`} onClick={() => setAgite(1.6)} style={{ cursor: 'pointer' }}>
          <Fiole cx={258} niveau={1} couleur={s.couleur} alpha={alpha} pts={pts} solide={solide} volume={P.V} id="dv" pale couleurPts={s.point}/>
        </g>
        {/* grains qui tombent dans le col puis descendent */}
        {frais > 0 && Array.from({ length: 14 }, (_, i) => { const u = (hor * 0.9 + h(i)) % 1; return <circle key={i} cx={258 + (h(i + 30) - 0.5) * (u < 0.4 ? 12 : 12 + (u - 0.4) * 190)} cy={24 + u * 236} r={2 + h(i + 60) * 2} fill={s.point} opacity={Math.min(1, frais / (maxi * 0.08))}/>; })}
        {/* pot de solide et spatule */}
        {onAjouter && <g role="button" tabIndex={0} aria-label={`Ajouter du ${s.nom} (maintenir pour en ajouter beaucoup)`} onPointerDown={debut} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAjouter(); } }} style={{ cursor: 'pointer', touchAction: 'none' }}>
          <rect x="12" y="140" width="126" height="132" fill="transparent"/>
          <path d="M34 212 H108 V260 Q108 272 96 272 H46 Q34 272 34 260 Z" fill="#fff" stroke="#0f172a" strokeWidth="3"/>
          <path d="M38 236 Q55 222 71 232 Q90 220 104 234 V260 Q104 268 96 268 H46 Q38 268 38 260 Z" fill={coul} stroke="#475569" strokeWidth="1"/>
          <rect x="40" y="246" width="62" height="18" rx="4" fill="#fff" opacity="0.95"/>
          <text x="71" y="260" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{s.court}</text>
          {!verse && <g><line x1="62" y1="208" x2="112" y2="158" stroke="#64748b" strokeWidth="6" strokeLinecap="round"/><ellipse cx="60" cy="210" rx="13" ry="7" transform="rotate(-45 60 210)" fill="#94a3b8"/></g>}
          <text x="71" y="130" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4338ca">toucher pour</text>
          <text x="71" y="148" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4338ca">ajouter</text>
        </g>}
        {verse && <g pointerEvents="none"><line x1="236" y1="14" x2="170" y2="30" stroke="#64748b" strokeWidth="6" strokeLinecap="round"/><ellipse cx="244" cy="15" rx="14" ry="7" fill="#94a3b8"/><path d="M236 12 Q245 1 254 12 Z" fill={coul} stroke="#475569"/></g>}
      </svg>
      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={() => setAgite(1.6)} style={{ ...styleBouton(true, '#4338ca'), minHeight: 42 }}><Pic n="refresh"/>Agiter la fiole</button>
        <span style={{ fontSize: 13, color: KIT.txt2 }}>Soluté : {s.nom}. Solvant : eau.</span>
      </div>
      <div style={{ marginTop: 8, fontSize: 14.5, lineHeight: 1.7, color: KIT.txt }}>
        <div>Masse introduite : <strong>{fr(P.m, 2)} g</strong>. Volume : <strong>{P.V} mL</strong> = {fr(P.V / 1000, 3)} L.</div>
        <div style={{ fontWeight: 700, color: '#0f766e', fontSize: 15.5 }}>t = <Frac haut="m dissoute" bas="V"/> = <Frac haut={`${fr(d.dissous, 2)} g`} bas={`${fr(P.V / 1000, 3)} L`}/> = {fr(t, t < 1 ? 2 : 1)} g/L</div>
        <div role="status" style={{ fontWeight: 800, color: frais > 0 ? '#4338ca' : sature ? '#b45309' : '#15803d' }}>{frais > 0 ? 'Le solide est en train de se dissoudre : agitez pour aller plus vite.' : sature ? `Solution saturée : ${fr(reste, 1)} g restent solides au fond.` : P.m > 0 ? 'Tout le solide est dissous.' : 'De l’eau pure : ajoutez du solide.'}</div>
        <div style={{ fontSize: 13, color: KIT.txt2 }}>Solubilité à 20 °C : environ {s.sol} g/L, soit au plus {fr(maxi, 1)} g dans {P.V} mL. Le nombre de grains dessinés n’est pas à l’échelle.</div>
      </div>
    </div>);
}
