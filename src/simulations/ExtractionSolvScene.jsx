// Scène animée de la simulation 365 : l'ampoule à décanter (verser, agiter, laisser décanter, soutirer) et l'étagère de flacons de solvants.
// La scène ne garde aucun état : le parent donne la phase de la manipulation (eau, verse, agite, decante, robinet, soutire).
import { useId, useRef } from "react";
import { useEtroit } from "./exploAnim";
import { PicSvg } from "./EtiquetteSchemas";
import * as M from "./extractionSolvModele";

const CSS = `
.es-svg { display: block; width: 100%; max-width: 760px; margin: 0 auto; touch-action: manipulation; }
.es-zone { cursor: pointer; outline: none; }
.es-zone:focus-visible rect.es-hit, .es-zone:focus-visible circle.es-hit { stroke: #1d4ed8; stroke-width: 3; }
.es-zone:hover rect.es-hit, .es-zone:hover circle.es-hit { fill: rgba(245, 158, 11, 0.14); }
.es-secoue { transform-box: view-box; }
@media (prefers-reduced-motion: no-preference) {
  .es-secoue { animation: es-secoue 0.42s ease-in-out infinite; }
  .es-erre { animation: es-erre 0.7s ease-in-out infinite alternate; }
  .es-verse { animation: es-verse 1.6s ease-in forwards; }
  .es-flux { animation: es-flux 0.9s linear infinite; }
  .es-fondu { animation: es-fondu 0.9s ease-out; }
  .es-clign { animation: es-clign 1.2s ease-in-out infinite; }
}
@keyframes es-secoue { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
@keyframes es-erre { from { transform: translate(-4px, -3px); } to { transform: translate(5px, 4px); } }
@keyframes es-verse { 0% { opacity: 0; } 15% { opacity: 1; } 75% { opacity: 1; } 100% { opacity: 0; } }
@keyframes es-flux { to { stroke-dashoffset: -20; } }
@keyframes es-fondu { from { opacity: 0; } to { opacity: 1; } }
@keyframes es-clign { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.25; } }
`;
const COURTS = { ethanol: ['éthanol'], acetone: ['acétone'], cyclohexane: ['cyclo-', 'hexane'], dichloromethane: ['dichloro-', 'méthane'], tetrachloromethane: ['tétrachloro-', 'méthane'] };
const TEINTE = { ethanol: '#e2e8f0', acetone: '#e2e8f0', cyclohexane: '#e0f2fe', dichloromethane: '#ede9fe', tetrachloromethane: '#fee2e2' };
const EAU = '#bfdbfe', ORG = '#f1f5f9';
const nf = M.nbd;

// Demi-largeur du corps de l'ampoule à l'altitude y (interpolation de la silhouette dessinée).
const HW = [[66, 12], [100, 56], [140, 77], [180, 61], [212, 33], [240, 6]];
const hw = y => { for (let i = 1; i < HW.length; i++) if (y <= HW[i][0]) { const [y0, w0] = HW[i - 1], [y1, w1] = HW[i]; return w0 + (w1 - w0) * (y - y0) / (y1 - y0); } return 6; };
// Positions fixes (fractions) des 18 « molécules » dessinées.
const DOTS = [[.2, .25], [.7, .15], [.45, .6], [.85, .5], [.1, .75], [.6, .85], [.35, .1], [.9, .8], [.5, .35], [.25, .55], [.75, .7], [.15, .4], [.55, .12], [.8, .3], [.4, .85], [.65, .5], [.3, .72], [.9, .12]];
const GOUTTES = [[.15, .2], [.5, .1], [.8, .25], [.3, .45], [.65, .5], [.2, .7], [.5, .75], [.82, .7], [.4, .3], [.7, .88], [.12, .5], [.9, .45]];
const Y_BAS = 240, H_EAU = 78, H_ORG = 44;

export function ExtractionScene({ e = 'diiode', solvant = null, phase = 'eau', onSolvant, solvants, pictos = false, etiquettes = true, etagere = true, onRobinet, focus = [], n = 1 }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), uid = useId().replace(/:/g, '');
  const E = M.ESPECES[e], liste = solvants || E.candidats;
  const S = solvant ? M.SOLVANTS[solvant] : null, miscible = S ? S.miscible : false;
  const k = S && !miscible ? M.K(e, solvant) : 0;
  const f = phase === 'decante' || phase === 'robinet' || phase === 'soutire' ? M.fractionExtraite(k, n) : 0;
  const avec = etagere && liste.length > 0;
  const W = avec && !etroit ? 720 : 420, cx = etroit ? 140 : 150, Hf = 372, fs = etroit ? 13.5 : 13;
  const standX = etroit ? 22 : 34;
  const cols = etroit ? Math.max(1, liste.length) : (liste.length <= 4 ? 2 : 3);
  const cellW = etroit ? Math.min(110, (W - 16) / Math.max(1, liste.length)) : 100, cellH = etroit ? 150 : 158;
  const bx0 = etroit ? (W - cellW * liste.length) / 2 : 410, by0 = etroit ? Hf + 24 : 16;
  const H = etroit && avec ? Hf + 24 + cellH + 8 : Hf;

  // ----- couches de liquide -----
  const haut = S && !miscible ? M.phases(solvant) : null;           // { haut, bas }
  const orgEnHaut = haut ? haut.haut !== 'eau' : true;
  const hBas = haut ? (orgEnHaut ? H_EAU : H_ORG) : 0, hHaut = haut ? (orgEnHaut ? H_ORG : H_EAU) : 0;
  let couches = [];                                                  // { id, y0, y1 }
  if (phase === 'eau' || !S) couches = [{ id: 'eau', y0: Y_BAS - H_EAU, y1: Y_BAS }];
  else if (miscible) couches = [{ id: 'mel', y0: Y_BAS - H_EAU - H_ORG, y1: Y_BAS }];
  else if (phase === 'agite') couches = [{ id: 'emu', y0: Y_BAS - H_EAU - H_ORG, y1: Y_BAS }];
  else {
    const bas = phase === 'soutire' ? 0 : (phase === 'robinet' ? hBas * 0.5 : hBas);
    const idBas = haut.bas === 'eau' ? 'eau' : 'org', idHaut = haut.haut === 'eau' ? 'eau' : 'org';
    couches = [{ id: idHaut, y0: Y_BAS - bas - hHaut, y1: Y_BAS - bas }];
    if (bas > 0) couches.push({ id: idBas, y0: Y_BAS - bas, y1: Y_BAS });
  }
  const aMel = couches[0].id === 'mel' || couches[0].id === 'emu';
  // « molécules » : dans l'eau tant que rien n'est extrait, réparties entre les phases ensuite
  const nOrg = Math.round(18 * f), nEauSeule = 18 - nOrg;
  const pointsCouche = (c, deb, nb) => DOTS.slice(deb, deb + nb).map(([u, v], i) => { const y = c.y0 + 6 + v * Math.max(4, c.y1 - c.y0 - 12), w = hw(y) * 0.78; return <circle key={`${c.id}${deb + i}`} className={phase === 'agite' ? 'es-erre' : undefined} cx={cx + (u - 0.5) * 2 * w} cy={y} r="3.2" fill={E.pt} stroke="#fff" strokeWidth="0.8" style={phase === 'agite' ? { animationDelay: `${(i % 6) * 0.11}s` } : undefined}/>; });
  const nomPhase = id => (id === 'eau' ? 'phase aqueuse' : 'phase organique');
  const fondCouche = c => {
    if (c.id === 'eau') return <g><rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={EAU}/>{e === 'diiode' ? <rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={E.cEau} opacity={0.12 + 0.7 * (1 - f)}/> : <rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={E.cEau} opacity="0.42"/>}</g>;
    if (c.id === 'org') return <g><rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={ORG}/>{e === 'diiode' && <rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={E.cOrg} opacity={0.08 + 0.78 * f}/>}</g>;
    return <g><rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={c.id === 'mel' ? '#dbeafe' : '#e2e8f0'}/><rect x="0" y={c.y0} width={W} height={c.y1 - c.y0} fill={E.cEau} opacity={e === 'diiode' ? 0.5 : 0.3}/></g>;
  };
  const corps = `M${cx - 12} 66 C ${cx - 70} 96, ${cx - 78} 150, ${cx - 40} 196 C ${cx - 24} 214, ${cx - 8} 224, ${cx - 6} 240 L${cx + 6} 240 C ${cx + 8} 224, ${cx + 24} 214, ${cx + 40} 196 C ${cx + 78} 150, ${cx + 70} 96, ${cx + 12} 66 Z`;
  const ouvert = phase === 'robinet', secoue = phase === 'agite';
  const labelX = cx + 100;
  const etiq = (txt, sous, y, col) => (<g key={txt + y}>
    <line x1={cx + hw(y) + 4} y1={y} x2={labelX - 6} y2={y} stroke={col} strokeWidth="1.5"/>
    <circle cx={cx + hw(y) + 4} cy={y} r="2.5" fill={col}/>
    <text x={labelX} y={y + 4} fontSize={fs + 0.5} fontWeight="800" fill={col}>{txt}</text>
    {sous && <text x={labelX} y={y + 4 + fs + 3} fontSize={fs - 1.5} fill="#334155">{sous}</text>}</g>);
  const COLE = '#1d4ed8', COLO = '#7e22ce';
  const etiquettes1 = etiquettes && (() => {
    if (phase === 'eau') return [etiq(`100 mL ${E.eauDe}`, null, Y_BAS - H_EAU / 2, COLE)];
    if (aMel) return [etiq(phase === 'agite' ? 'mélange agité' : 'une seule phase', miscible && phase !== 'agite' ? 'rien à séparer' : null, Y_BAS - 61, '#475569')];
    return couches.map(c => etiq(nomPhase(c.id), c.id === 'org' ? `${M.V_SOLV} mL de solvant` : null, (c.y0 + c.y1) / 2, c.id === 'eau' ? COLE : COLO));
  })();

  const clicR = onRobinet ? { className: 'es-zone', role: 'button', tabIndex: 0, 'aria-label': ouvert ? 'Fermer le robinet' : 'Ouvrir le robinet', onClick: onRobinet, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onRobinet(); } } } : {};
  return (
    <div ref={racine}>
      <style>{CSS}</style>
      <svg className="es-svg" style={{ maxWidth: avec ? 760 : 420 }} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ampoule à décanter contenant 100 mL ${E.eauDe}${S ? `, avec ${M.leS(solvant)} (${miscible ? 'qui se mélange à l’eau' : 'qui ne se mélange pas à l’eau'})` : ''}. Étape : ${({ eau: 'solution seule', verse: 'solvant versé', agite: 'agitation', decante: 'décantation', robinet: 'soutirage en cours', soutire: 'phase du bas soutirée' })[phase]}.`}>
        <defs><clipPath id={`es-${uid}`}><path d={corps}/></clipPath></defs>
        <rect x="0" y="0" width={W} height={H} fill="#f8fafc"/>
        <rect x="0" y={Hf - 22} width={etroit || !avec ? W : 400} height="22" fill="#e2e8f0"/>
        {/* support : tige, bras, anneau */}
        <rect x={standX - 4} y="40" width="8" height={Hf - 62} rx="3" fill="#94a3b8"/>
        <rect x={standX - 18} y={Hf - 30} width={cx + 64 - standX} height="10" rx="4" fill="#64748b"/>
        <line x1={standX} y1="196" x2={cx - hw(196) - 6} y2="196" stroke="#64748b" strokeWidth="5" strokeLinecap="round"/>
        <ellipse cx={cx} cy="196" rx={hw(196) + 7} ry="7" fill="none" stroke="#64748b" strokeWidth="5"/>
        {/* ampoule (secouée en phase d'agitation) */}
        <g className={secoue ? 'es-secoue' : undefined} style={secoue ? { transformOrigin: `${cx}px 150px` } : undefined}>
          <g clipPath={`url(#es-${uid})`}>
            {couches.map(c => <g key={c.id} className={phase === 'decante' && haut && c.id !== 'eau' ? 'es-fondu' : undefined}>{fondCouche(c)}</g>)}
            {/* ménisque */}
            {!aMel && couches.length === 2 && <line x1="0" y1={couches[1].y0} x2={W} y2={couches[1].y0} stroke="#475569" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.6"/>}
            {/* molécules */}
            {aMel ? pointsCouche(couches[0], 0, 18) : couches.map(c => c.id === 'org' ? pointsCouche(c, 0, nOrg) : pointsCouche(c, nOrg, nEauSeule > 0 ? nEauSeule : 0))}
            {phase === 'agite' && !miscible && GOUTTES.map(([u, v], i) => { const y = couches[0].y0 + 6 + v * (couches[0].y1 - couches[0].y0 - 12), w = hw(y) * 0.8; return <circle key={i} className="es-erre" cx={cx + (u - 0.5) * 2 * w} cy={y} r={5 + (i % 3)} fill={i % 2 ? (e === 'diiode' ? E.cOrg : '#f8fafc') : EAU} opacity="0.75" stroke="#fff" strokeWidth="1" style={{ animationDelay: `${(i % 5) * 0.09}s` }}/>; })}
          </g>
          {/* verre */}
          <path d={corps} fill="rgba(255,255,255,0.28)" stroke="#334155" strokeWidth="3" strokeLinejoin="round"/>
          <path d={`M${cx - 24} 100 C ${cx - 50} 124, ${cx - 50} 150, ${cx - 36} 168`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7"/>
          {/* col, bouchon */}
          <path d={`M${cx - 12} 66 V28 M${cx + 12} 66 V28`} stroke="#334155" strokeWidth="3" fill="none"/>
          <g transform={ouvert ? 'translate(0 -16)' : undefined}><path d={`M${cx - 15} 10 h30 l-5 20 h-20 z`} fill="#475569" stroke="#1e293b" strokeWidth="2"/></g>
          {ouvert && <text x={cx + 26} y="14" fontSize={fs - 1.5} fill="#475569">bouchon retiré</text>}
          {/* tige et robinet */}
          <rect x={cx - 6} y="240" width="12" height="34" fill="rgba(255,255,255,0.4)" stroke="#334155" strokeWidth="3"/>
          <path d={`M${cx - 4} 274 V292 h8 V274`} fill="rgba(255,255,255,0.4)" stroke="#334155" strokeWidth="2.5"/>
          <g {...clicR}>
            <rect x={cx - 10} y="252" width="20" height="14" rx="3" fill="#0f766e" stroke="#134e4a" strokeWidth="2"/>
            <rect x={cx + 10} y={ouvert ? 251 : 255} width={ouvert ? 5 : 26} height={ouvert ? 22 : 8} rx="3" fill="#0f766e" stroke="#134e4a" strokeWidth="2"/>
            {onRobinet && <circle className="es-hit" cx={cx + 6} cy="260" r="24" fill="transparent"/>}
            {focus.includes('robinet') && <circle className="es-clign" cx={cx + 6} cy="260" r="26" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 5"/>}
          </g>
        </g>
        {/* versement du solvant */}
        {phase === 'verse' && S && <g key={solvant} className="es-verse"><rect x={cx - 3} y="0" width="6" height={Y_BAS - H_EAU - 8 - (miscible ? 0 : 0)} fill="#7dd3fc" opacity="0.9"/><text x={cx + 22} y="46" fontSize={fs - 1} fill="#0369a1">on verse {M.leS(solvant)}</text></g>}
        {/* filet soutiré et bécher de récupération */}
        {ouvert && haut && <line className="es-flux" x1={cx} y1="292" x2={cx} y2={Hf - 66} stroke={haut.bas === 'eau' ? '#3b82f6' : COLO} strokeWidth="4" strokeLinecap="round" strokeDasharray="6 8"/>}
        {(phase === 'robinet' || phase === 'soutire') && haut && (() => {
          const col = haut.bas === 'eau' ? 'eau' : 'org', plein = phase === 'soutire' ? 1 : 0.5, hf = 34 * plein;
          return (<g>
            <path d={`M${cx - 11} ${Hf - 78} V${Hf - 62} L${cx - 34} ${Hf - 24} H${cx + 34} L${cx + 11} ${Hf - 62} V${Hf - 78}`} fill="rgba(255,255,255,0.3)" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round"/>
            <clipPath id={`es-f-${uid}`}><path d={`M${cx - 11} ${Hf - 62} L${cx - 34} ${Hf - 24} H${cx + 34} L${cx + 11} ${Hf - 62} Z`}/></clipPath>
            <g clipPath={`url(#es-f-${uid})`}><rect x={cx - 40} y={Hf - 24 - hf} width="80" height={hf} fill={col === 'eau' ? EAU : ORG}/>
              {col === 'eau' ? <rect x={cx - 40} y={Hf - 24 - hf} width="80" height={hf} fill={E.cEau} opacity={e === 'diiode' ? 0.12 + 0.7 * (1 - f) : 0.42}/> : e === 'diiode' && <rect x={cx - 40} y={Hf - 24 - hf} width="80" height={hf} fill={E.cOrg} opacity={0.08 + 0.78 * f}/>}</g>
            {phase === 'soutire' && etiquettes && <text x={cx + 44} y={Hf - 36} fontSize={fs} fontWeight="800" fill={col === 'eau' ? COLE : COLO}>{nomPhase(col)}</text>}
          </g>);
        })()}
        {etiquettes1}
        {/* étagère de solvants */}
        {avec && !etroit && <g><rect x={bx0 - 8} y="6" width={cellW * cols + 16} height={Math.ceil(liste.length / cols) * cellH + 36} rx="12" fill="#fff" stroke="#cbd5e1" strokeWidth="2"/><text x={bx0 + (cellW * cols) / 2} y="28" textAnchor="middle" fontSize={fs + 0.5} fontWeight="800" fill="#334155">Solvants disponibles</text></g>}
        {avec && etroit && <text x={W / 2} y={Hf + 18} textAnchor="middle" fontSize={fs + 0.5} fontWeight="800" fill="#334155">Solvants disponibles</text>}
        {avec && liste.map((id, i) => {
          const s = M.SOLVANTS[id], col = etroit ? i : i % cols, lig = etroit ? 0 : Math.floor(i / cols);
          const x = bx0 + col * cellW + cellW / 2, y = (etroit ? by0 : by0 + 24) + lig * cellH;
          const sel = solvant === id, interactif = !!onSolvant;
          const evts = interactif ? { className: 'es-zone', role: 'button', tabIndex: 0, 'aria-pressed': sel, 'aria-label': `Choisir ${s.nom}`, onClick: () => onSolvant(id), onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSolvant(id); } } } : {};
          return (<g key={id} {...evts}>
            <rect className="es-hit" x={x - cellW / 2 + 3} y={y - 4} width={cellW - 6} height={cellH - 8} rx="10" fill={sel ? 'rgba(14,165,233,0.1)' : 'transparent'} stroke={sel ? '#0369a1' : 'transparent'} strokeWidth="3"/>
            <rect x={x - 6} y={y} width="12" height="10" rx="2" fill="#475569"/>
            <path d={`M${x - 20} ${y + 24} Q${x - 20} ${y + 10} ${x - 6} ${y + 10} H${x + 6} Q${x + 20} ${y + 10} ${x + 20} ${y + 24} V${y + 56} Q${x + 20} ${y + 62} ${x + 14} ${y + 62} H${x - 14} Q${x - 20} ${y + 62} ${x - 20} ${y + 56} Z`} fill={TEINTE[id]} stroke="#334155" strokeWidth="2.5"/>
            <rect x={x - 15} y={y + 32} width="30" height="16" rx="2" fill="#fff" stroke="#94a3b8"/>
            {COURTS[id].map((l, j) => <text key={l} x={x} y={y + 78 + j * (fs + 1)} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a">{l}</text>)}
            <text x={x} y={y + 78 + COURTS[id].length * (fs + 1) + 2} textAnchor="middle" fontSize={fs - 1} fill="#334155">d = {nf(s.d)}</text>
            {pictos && s.pictos.slice(0, 4).map((g, j, a) => <PicSvg key={g} g={g} x={x - (a.length * 21) / 2 + j * 21} y={y + 78 + COURTS[id].length * (fs + 1) + 10} s={19}/>)}
            {focus.includes('solvants') && <rect className="es-clign" x={x - cellW / 2 + 3} y={y - 4} width={cellW - 6} height={cellH - 8} rx="10" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="8 5"/>}
          </g>);
        })}
      </svg>
    </div>);
}
