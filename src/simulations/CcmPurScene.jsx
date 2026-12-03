// Scène animée de la simulation 368 : la cuve de chromatographie et la plaque de CCM (dépôts, migration de l'éluant, taches, mesures de d et D).
import { useRef } from "react";
import { useEtroit } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./ccmPurModele";

const CSS = `
.cp-spot { cursor: pointer; outline: none; }
.cp-spot:focus-visible ellipse { stroke: #1d4ed8; stroke-width: 3; }
@media (prefers-reduced-motion: no-preference) { .cp-clign { animation: cp-clign 1.2s ease-in-out infinite; } }
@keyframes cp-clign { 0%,100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.25; } }
`;
const S = 46, YB = 372, YD = YB - S, LW = 74;       // échelle (px par cm), bas de la plaque, ligne de dépôt (1 cm)
const LAB = { depot: 'ligne de dépôt (au crayon)', front: 'front de l’éluant', eluant: 'éluant (sous la ligne de dépôt)', cuve: 'cuve fermée', silice: 'plaque : silice, polaire' };

// lanes : [{ nom, especes: ['A', ...] }] ; table : polarités ; avance : 0 à 1 ; mesure : { lane, espece } pour afficher d et D
export function PlaqueScene({ eluant = 'h50', lanes, table = M.COMPOSES, avance = 1, mesure = null, etiquettes = [], onSpot = null, focus = null, couvercle = true, masquerTaches = false }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560), fs = etroit ? 19 : 14.5;
  const nL = lanes.length, pw = nL * LW + 12, X0 = 40, H = 410;
  const px = X0 + (etroit ? 118 : 100), W = px + pw + (etroit ? 250 : 190);
  const lx = i => px + 6 + LW * (i + 0.5);
  const D = avance * M.distFront * S, yF = YD - D;
  const spots = [];
  if (!masquerTaches) lanes.forEach((l, i) => l.especes.forEach(e => {
    const r = M.rf(table[e].p, M.ELUANTS[eluant].e);
    spots.push({ k: `${i}${e}`, i, e, x: lx(i), y: YD - r * D, r, c: table[e].coul });
  }));
  // espèces d'une même voie qui se chevauchent : léger décalage horizontal
  const dec = {}; spots.forEach(s => { const cle = `${s.i}-${Math.round(s.y / 9)}`; s.dx = (dec[cle] = (dec[cle] || 0) + 1) > 1 ? 9 : 0; });
  const ms = mesure && spots.find(s => s.i === mesure.lane && s.e === mesure.espece);
  const dCm = ms ? ms.r * M.distFront : 0;
  return (
    <div ref={ref}>
      <style>{CSS}</style>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 560, margin: '0 auto' }} role="img"
        aria-label={`Plaque de CCM dans la cuve, éluant : ${M.ELUANTS[eluant].nom}. ${lanes.map(l => `Voie ${l.nom} : ${l.especes.length > 1 ? 'deux taches' : 'une tache'}`).join(' ; ')}. ${avance < 1 ? 'L’éluant monte sur la plaque.' : 'Le front de l’éluant est arrivé en haut.'}`}>
        <rect x="0" y="0" width={W} height={H} fill="#f8fafc"/>
        {/* cuve */}
        <path d={`M${px - 22} 94 V${YB + 24} Q${px - 22} ${YB + 32} ${px - 14} ${YB + 32} H${px + pw + 14} Q${px + pw + 22} ${YB + 32} ${px + pw + 22} ${YB + 24} V94`} fill="#e8f1f9" fillOpacity="0.55" stroke="#334155" strokeWidth="3.2"/>
        <rect x={px - 21} y={YB - 12} width={pw + 42} height="42" fill="#bfdbfe" fillOpacity="0.8"/>
        {couvercle && <rect x={px - 28} y="86" width={pw + 56} height="9" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="2"/>}
        {/* plaque */}
        <rect x={px} y={YB - 6 * S} width={pw} height={6 * S} fill="#fff" stroke="#64748b" strokeWidth="2.4"/>
        <rect x={px + 1} y={yF} width={pw - 2} height={YB - yF} fill="#bfdbfe" fillOpacity="0.45"/>
        <line x1={px + 1} y1={YD} x2={px + pw - 1} y2={YD} stroke="#475569" strokeWidth="1.6" strokeDasharray="5 4"/>
        <line x1={px + 1} y1={yF} x2={px + pw - 1} y2={yF} stroke="#1d4ed8" strokeWidth={avance > 0 ? 2.4 : 0}/>
        {lanes.map((l, i) => <g key={l.nom}><circle cx={lx(i)} cy={YD} r="2.6" fill="#475569"/><text x={lx(i)} y={YB - 10 + 0} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#fff" strokeWidth="3" paintOrder="stroke">{l.nom}</text></g>)}
        {avance < 0.02 && !masquerTaches && lanes.flatMap((l, i) => l.especes.map(e => <circle key={`${i}${e}`} cx={lx(i)} cy={YD} r="7" fill={table[e].coul} opacity="0.85"/>))}
        {avance >= 0.02 && spots.map(s => (
          <g key={s.k} className={onSpot ? 'cp-spot' : undefined} role={onSpot ? 'button' : undefined} tabIndex={onSpot ? 0 : undefined} aria-label={onSpot ? `Tache de la voie ${lanes[s.i].nom}` : undefined}
            onClick={onSpot ? () => onSpot(s.i, s.e) : undefined} onKeyDown={onSpot ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSpot(s.i, s.e); } } : undefined}>
            <ellipse cx={s.x + s.dx} cy={s.y} rx="11" ry="8" fill={s.c} opacity="0.92"/>
            {focus && focus.lane === s.i && focus.espece === s.e && <ellipse className="cp-clign" cx={s.x + s.dx} cy={s.y} rx="15" ry="12" fill="none" stroke="#f59e0b" strokeWidth="3.4" strokeDasharray="6 4"/>}
            <ellipse cx={s.x + s.dx} cy={s.y} rx="22" ry="20" fill="transparent"/>
          </g>))}
        {/* mesures d et D */}
        {ms && avance >= 0.999 && <g>
          <line x1={px + pw + 14} y1={YD} x2={px + pw + 14} y2={yF} stroke="#1d4ed8" strokeWidth="2.4"/><line x1={px + pw + 8} y1={yF} x2={px + pw + 20} y2={yF} stroke="#1d4ed8" strokeWidth="2.4"/><line x1={px + pw + 8} y1={YD} x2={px + pw + 20} y2={YD} stroke="#1d4ed8" strokeWidth="2.4"/>
          <text x={px + pw + 26} y={(YD + yF) / 2 + 5} fontSize={fs} fontWeight="800" fill="#1d4ed8">D = {M.nb(M.distFront, 1)} cm</text>
          <line x1={px - 34} y1={YD} x2={px - 34} y2={ms.y} stroke="#ea580c" strokeWidth="2.4"/><line x1={px - 40} y1={YD} x2={px - 28} y2={YD} stroke="#ea580c" strokeWidth="2.4"/><line x1={px - 40} y1={ms.y} x2={px - 28} y2={ms.y} stroke="#ea580c" strokeWidth="2.4"/><line x1={px - 28} y1={ms.y} x2={ms.x - 12} y2={ms.y} stroke="#ea580c" strokeWidth="1.4" strokeDasharray="3 3"/>
          <text x={px - 44} y={(YD + ms.y) / 2 + 5} textAnchor="end" fontSize={fs} fontWeight="800" fill="#c2410c" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">d = {M.nb(dCm, 1)} cm</text>
          <rect x={px + pw + 26} y={YD + 16} width={etroit ? 196 : 150} height={etroit ? 64 : 52} rx="8" fill="#fff" stroke="#cbd5e1"/>
          <FormuleSvg x={px + pw + 36} y={YD + (etroit ? 56 : 52)} s={etroit ? 21 : 16} a="start" parts={['Rf = ', { h: 'd', b: 'D' }, ` = ${M.nb(ms.r, 2)}`]}/>
        </g>}
        {/* étiquettes */}
        {etiquettes.includes('depot') && <g><line x1={px + pw + 4} y1={YD} x2={px + pw + 40} y2={YD} stroke="#475569" strokeWidth="1.5"/><text x={px + pw + 44} y={YD + 5} fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">ligne de dépôt</text></g>}
        {etiquettes.includes('front') && avance > 0.02 && <g><line x1={px + pw + 4} y1={yF} x2={px + pw + 40} y2={yF} stroke="#1d4ed8" strokeWidth="1.5"/><text x={px + pw + 44} y={yF + 5} fontSize={fs} fontWeight="800" fill="#1d4ed8" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">{LAB.front}</text></g>}
        {etiquettes.includes('eluant') && <g><line x1={px - 20} y1={YB + 12} x2={px - 36} y2={YB + 12} stroke="#475569" strokeWidth="1.5"/><text x={px - 40} y={YB + 18} textAnchor="end" fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">éluant</text></g>}
        {etiquettes.includes('cuve') && <g><line x1={px - 22} y1="200" x2={px - 38} y2="200" stroke="#475569" strokeWidth="1.5"/><text x={px - 42} y="206" textAnchor="end" fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">cuve</text></g>}
        {etiquettes.includes('plaque') && <g><line x1={px + pw} y1={YB - 5 * S} x2={px + pw + 40} y2={YB - 5 * S - 20} stroke="#475569" strokeWidth="1.5"/><text x={px + pw + 44} y={YB - 5 * S - 14} fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">plaque de silice</text></g>}
      </svg>
    </div>);
}
