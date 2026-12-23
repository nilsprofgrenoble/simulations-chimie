// La solution vue de près : les molécules passent de AH à A⁻ quand on ajoute des gouttes de base (et inversement avec l’acide).
import { useState } from "react";
import { KIT, stylePetitBouton } from "../commun";
import * as M from "./predoTstlModele";

const N = 20;
// places fixes, et ordre dans lequel les molécules cèdent leur proton
const PLACES = Array.from({ length: N }, (_, i) => ({ x: 52 + (i % 5) * 62 + ((i * 37) % 23) - 11, y: 82 + Math.floor(i / 5) * 40 + ((i * 53) % 17) - 8 }));
const ORDRE = [7, 12, 2, 16, 9, 0, 14, 5, 18, 11, 3, 19, 8, 1, 15, 6, 17, 4, 13, 10];
const style = `@keyframes pv-flotte { 0%,100% { transform: translate(0,0); } 33% { transform: translate(5px,-4px); } 66% { transform: translate(-4px,4px); } }
@keyframes pv-goutte { from { transform: translateY(0); opacity: 1; } to { transform: translateY(58px); opacity: .2; } }
@media (prefers-reduced-motion: no-preference) { .pv-m { animation: pv-flotte 3.4s ease-in-out infinite; } .pv-g { animation: pv-goutte .55s ease-in forwards; } }`;

export default function PredoSolution({ coupleId, pH, onPH }) {
  const c = M.COUPLES[coupleId], nB = Math.round(M.fracBase(pH, c.pKa) * N), ind = coupleId === 'ind';
  const [goutte, setGoutte] = useState({ n: 0, base: true });
  const base = new Set(ORDRE.slice(0, nB));
  const verser = d => { setGoutte(g => ({ n: g.n + 1, base: d > 0 })); onPH(Math.max(M.PH_MIN, Math.min(M.PH_MAX, M.arrondiPH(pH + d)))); };
  return (
    <div>
      <style>{style}</style>
      <svg viewBox="0 0 360 250" role="img" className="sans-zoom" aria-label={`Solution : sur ${N} molécules du couple, ${N - nB} sont sous la forme ${c.AH} et ${nB} sous la forme ${c.A}.`}
        style={{ display: 'block', width: '100%', maxWidth: 420, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 12 }}>
        <rect x="22" y="56" width="316" height="182" rx="6" fill={ind ? M.couleurIndicateur(M.fracBase(pH, c.pKa)) : '#bae6fd'} opacity={ind ? 0.35 : 0.45} />
        <path d="M 12 30 Q 20 32 20 40 V 232 Q 20 240 30 240 H 330 Q 340 240 340 232 V 36" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        <g key={goutte.n}>{goutte.n > 0 && <path className="pv-g" d="M 180 8 C 186 16 190 20 190 26 a 10 10 0 0 1 -20 0 c 0 -6 4 -10 10 -18 z" fill={goutte.base ? '#fb923c' : '#60a5fa'} />}</g>
        {PLACES.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y})`}><g className="pv-m" style={{ animationDelay: `${-(i % 7) * 0.5}s` }}>
          {base.has(i)
            ? <><circle r="14" fill="#fb923c" stroke="#9a3412" strokeWidth="1.2" /><text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#431407">A⁻</text></>
            : <><rect x="-18" y="-13" width="36" height="26" rx="13" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.2" /><text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#172554">AH</text></>}
        </g></g>)}
      </svg>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" onClick={() => verser(-0.5)} disabled={pH <= M.PH_MIN} style={{ ...stylePetitBouton(true, '#0369a1'), minHeight: 42 }}>+ Goutte d’acide</button>
        <button type="button" onClick={() => verser(0.5)} disabled={pH >= M.PH_MAX} style={{ ...stylePetitBouton(true, '#c2410c'), minHeight: 42 }}>+ Goutte de base</button>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt, textAlign: 'center', marginTop: 4 }}>AH = <strong style={{ color: '#1d4ed8' }}>{c.AH}</strong> · A⁻ = <strong style={{ color: '#c2410c' }}>{c.A}</strong></div>
    </div>);
}

/** Premier écran du parcours : on touche la molécule pour que l’acide cède son proton (exemple de l’acide éthanoïque). */
export function ProtonDemo() {
  const [cede, setCede] = useState(false);
  const va = { transition: 'transform .9s ease-in-out', transform: cede ? 'translate(78px, -46px)' : 'translate(0,0)' };
  return (
    <div>
      <svg viewBox="0 0 360 170" role="img" className="sans-zoom" onClick={() => setCede(v => !v)} aria-label={cede ? 'L’acide éthanoïque a cédé son proton : il est devenu l’ion éthanoate.' : 'Une molécule d’acide éthanoïque CH₃COOH.'}
        style={{ display: 'block', width: '100%', maxWidth: 420, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 12, cursor: 'pointer' }}>
        <rect x="24" y="68" width="200" height="56" rx="28" fill={cede ? '#ffedd5' : '#dbeafe'} stroke={cede ? '#c2410c' : '#1d4ed8'} strokeWidth="2.5" style={{ transition: 'fill .9s' }} />
        <text x="114" y="104" textAnchor="middle" fontSize="24" fontWeight="800" fill="#0f172a">{cede ? 'CH₃COO⁻' : 'CH₃COO'}</text>
        <g style={va}><circle cx="196" cy="96" r="19" fill="#dc2626" /><text x="196" y="103" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff">{cede ? 'H⁺' : 'H'}</text></g>
        <text x="124" y="152" textAnchor="middle" fontSize="16" fontWeight="800" fill={cede ? '#c2410c' : '#1d4ed8'}>{cede ? 'base conjuguée' : 'acide'}</text>
        <text x="300" y="104" textAnchor="middle" fontSize="14" fill={KIT.txt2}>{cede ? 'proton cédé' : ''}</text>
      </svg>
      <div style={{ textAlign: 'center', marginTop: 8 }}><button type="button" onClick={() => setCede(v => !v)} style={{ ...stylePetitBouton(true, '#7c3aed'), minHeight: 42 }}>{cede ? '↺ Rendre le proton' : 'Céder le proton H⁺'}</button></div>
    </div>);
}
