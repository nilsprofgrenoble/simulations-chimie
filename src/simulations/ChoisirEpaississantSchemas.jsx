// Schémas de la simulation 397 « Choisir un épaississant ». SVG à viewBox de 300 à 340 de large, textes de 12 à 15, largeur 100 % plafonnée.
import * as M from "./choisirEpaississantModele";

const C = { trait: '#475569', txt: '#0f172a', gris: '#64748b', orange: '#b45309', vert: '#15803d', rouge: '#b91c1c', violet: '#7c3aed', bleu: '#1d4ed8', eau: '#e0f2fe', latex: '#fde68a', latexTr: '#b45309', gant: '#f59e0b' };
const T = (x, y, s, o = {}) => <text key={`${x}-${y}-${s}`} x={x} y={y} fontSize={o.size ?? 13} fontWeight={o.gras ? 700 : 400} fill={o.fill ?? C.txt} textAnchor={o.anchor ?? 'middle'} fontFamily="inherit" {...(o.halo ? { stroke: '#f8fafc', strokeWidth: 3, paintOrder: 'stroke' } : {})}>{s}</text>;
const base = (w, h, label, children, max = 420) => <svg role="img" aria-label={label} viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', maxWidth: max, margin: '0 auto' }}>{children}</svg>;
const sup = (b, e) => <>{b}<tspan dy="-6" fontSize="10">{e}</tspan></>;

// ---------- rhéogramme log-log avec l'échelle des usages et les trois viscosimètres ----------
const R = { x0: 52, x1: 330, y0: 44, y1: 196 }, GMIN = -2, GMAX = 4, EMIN = -2, EMAX = 2;
const rx = g => R.x0 + ((Math.log10(g) - GMIN) / (GMAX - GMIN)) * (R.x1 - R.x0);
const ry = e => R.y1 - ((Math.log10(Math.min(Math.max(e, 10 ** EMIN), 10 ** EMAX)) - EMIN) / (EMAX - EMIN)) * (R.y1 - R.y0);
const ZONES = [[-2, 0.15, 'repos', '#dcfce7'], [1, 2.3, 'pot', '#fef3c7'], [3, 4, 'application', '#dbeafe']];
export function SvgRheogramme({ courbes = [], appareils = true, zones = true, marque = null, titre = 'rhéogramme' }) {
  const desc = courbes.map(c => c.nom).join(', ');
  return base(340, 268, `${titre} : viscosité (pascal seconde, échelle logarithmique) en fonction du gradient de vitesse de 0,01 à 10 000 par seconde${zones ? ' ; zones : repos (stockage, sédimentation, coulure), pot (mélange, prise de l’outil), application (rouleau, pinceau)' : ''}${appareils ? ' ; Brookfield vers 2 s⁻¹, Stormer vers 100 s⁻¹, cône-plan ICI à 10 000 s⁻¹' : ''}${desc ? ` ; courbes : ${desc}` : ''}`, <>
    {zones && ZONES.map(([a, b, nom, f]) => <g key={nom}><rect x={rx(10 ** a)} y={R.y0} width={rx(10 ** b) - rx(10 ** a)} height={R.y1 - R.y0} fill={f}/>{T((rx(10 ** a) + rx(10 ** b)) / 2, R.y0 + 13, nom, { size: 12, gras: true, fill: C.gris, halo: true })}</g>)}
    <line x1={R.x0} y1={R.y1} x2={R.x1} y2={R.y1} stroke={C.trait} strokeWidth="1.5"/><line x1={R.x0} y1={R.y0} x2={R.x0} y2={R.y1} stroke={C.trait} strokeWidth="1.5"/>
    {[-2, 0, 2, 4].map(k => <g key={k}><line x1={rx(10 ** k)} y1={R.y1} x2={rx(10 ** k)} y2={R.y1 + 4} stroke={C.trait}/><text x={rx(10 ** k)} y={R.y1 + 18} fontSize="12" textAnchor="middle" fill={C.txt} fontFamily="inherit">{sup('10', k)}</text></g>)}
    {courbes.length > 0 && [-2, -1, 0, 1, 2].map(k => <g key={k}><line x1={R.x0 - 4} y1={ry(10 ** k)} x2={R.x0} y2={ry(10 ** k)} stroke={C.trait}/><text x={R.x0 - 6} y={ry(10 ** k) + 4} fontSize="12" textAnchor="end" fill={C.txt} fontFamily="inherit">{sup('10', k)}</text></g>)}
    {T((R.x0 + R.x1) / 2, 236, 'gradient de vitesse (s⁻¹, échelle log)', { size: 12, gras: true })}
    {courbes.length > 0 && T(4, 14, 'viscosité (Pa·s, échelle log)', { size: 12, gras: true, anchor: 'start' })}
    {appareils && M.APPAREILS.map(a => <g key={a.id}><line x1={rx(a.gamma)} y1={R.y0 + 18} x2={rx(a.gamma)} y2={R.y1} stroke={C.trait} strokeDasharray="4 3"/>
      {T(Math.min(rx(a.gamma), R.x1 - 30), R.y0 - 6, a.id === 'ici' ? 'ICI' : a.court, { size: 12, gras: true, anchor: a.id === 'ici' ? 'middle' : 'middle' })}</g>)}
    {courbes.map(c => { const pts = []; for (let k = 0; k <= 120; k++) { const g = 10 ** (GMIN + (k / 120) * (GMAX - GMIN)); pts.push(`${rx(g).toFixed(1)},${ry(c.f(g)).toFixed(1)}`); }
      return <g key={c.id}><polyline points={pts.join(' ')} fill="none" stroke={c.couleur} strokeWidth={c.fin ? 2 : 3} strokeDasharray={c.tirets ? '6 4' : undefined} opacity={c.pale ? 0.45 : 1}/>
        {appareils && !c.tirets && !c.pale && M.APPAREILS.map(a => <circle key={a.id} cx={rx(a.gamma)} cy={ry(c.f(a.gamma))} r="4" fill="white" stroke={c.couleur} strokeWidth="2"/>)}</g>; })}
    {courbes.filter(c => c.etiquette).map((c, i) => T(rx(1000) - 4, R.y1 - 8 - i * 16, c.nom, { size: 12, gras: true, fill: c.couleur, anchor: 'end', halo: true }))}
    {marque && <g><line x1={rx(marque)} y1={R.y0 + 18} x2={rx(marque)} y2={R.y1} stroke={C.rouge} strokeWidth="2.5"/>{T(rx(marque) - 4, R.y1 - 30, 'rouleau', { size: 12, gras: true, fill: C.rouge, anchor: 'end', halo: true })}</g>}
  </>, 440);
}

// ---------- mécanismes d'action (repos ou cisaillement) ----------
const Latex = ({ x, y, r = 17 }) => <circle cx={x} cy={y} r={r} fill={C.latex} stroke={C.latexTr} strokeWidth="1.8"/>;
const Gant = ({ x, y, a = 0 }) => <rect x={x - 6} y={y - 3} width="12" height="6" rx="2" fill={C.gant} stroke="#92400e" strokeWidth="1.2" transform={`rotate(${a} ${x} ${y})`}/>;
function Plaquette({ x, y, a }) {
  return <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x="-22" y="-3.5" width="44" height="7" rx="1.5" fill="#d6d3d1" stroke="#57534e" strokeWidth="1.5"/>
  </g>;
}
// château de cartes : rangées de « tentes » (deux plaquettes inclinées, bord contre bord) coiffées de plaquettes horizontales posées sur les sommets
const tente = (x, ysom) => [[x - 9.3, ysom + 20, 65], [x + 9.3, ysom + 20, -65]];
// points de contact entre plaquettes (sommets des tentes, appuis des plaquettes horizontales) : liaisons hydrogène
const LIENS = [...[64, 108, 152, 196, 240].map(x => [x, 92]), ...[108, 152, 196].map(x => [x, 44])];
const Liens = ({ dx = 0, dy = 0 }) => LIENS.map(([x, y], i) => <g key={i}>{[-4, 0, 4].map(k => <circle key={k} cx={x + dx + k} cy={y + dy - 1} r="1.6" fill={C.orange}/>)}</g>);
const CHATEAU = [...[64, 108, 152, 196, 240].flatMap(x => tente(x, 92)), ...[86, 130, 174, 218].map(x => [x, 88, 0]),
  ...[108, 152, 196].flatMap(x => tente(x, 44)), ...[130, 174].map(x => [x, 40, 0])];
const ALIGNE = [[60, 50], [130, 50], [200, 50], [95, 82], [165, 82], [235, 82], [60, 114], [130, 114], [200, 114], [95, 146], [165, 146], [235, 146]];
// chaîne ondulée de (x0, y0) à (x1, y1) : n demi-ondes d'amplitude amp, perpendiculaires à la direction
const chaine = (x0, y0, x1, y1, amp, n = 6) => {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  let d = `M${x0.toFixed(1)},${y0.toFixed(1)}`;
  for (let k = 1; k <= n; k++) {
    const t = k / n, tm = (k - 0.5) / n, sg = k % 2 ? 1 : -1;
    d += ` Q${(x0 + (x1 - x0) * tm + nx * amp * 2 * sg).toFixed(1)},${(y0 + (y1 - y0) * tm + ny * amp * 2 * sg).toFixed(1)} ${(x0 + (x1 - x0) * t).toFixed(1)},${(y0 + (y1 - y0) * t).toFixed(1)}`;
  }
  return d;
};
export function SvgMecanisme({ id, cisaille = false, pH = 9, h = 170 }) {
  const fleche = cisaille && <g><line x1="40" y1="12" x2="260" y2="12" stroke={C.rouge} strokeWidth="2.5"/><polygon points="268,12 258,7 258,17" fill={C.rouge}/>{T(150, 28, 'cisaillement', { size: 12, gras: true, fill: C.rouge })}</g>;
  const solvant = id === 'argile' || id === 'laque';
  const cadre = <rect x="6" y="4" width="288" height={h - 28} rx="12" fill={solvant ? '#fef9c3' : C.eau} stroke={solvant ? '#facc15' : '#7dd3fc'}/>;
  let contenu = null, legende = '';
  if (id === 'argile') {
    contenu = (cisaille ? ALIGNE.map(([x, y], i) => <Plaquette key={i} x={x} y={y + 6} a={0}/>) : <>{CHATEAU.map(([x, y, a], i) => <Plaquette key={i} x={x - 2} y={y + 6} a={a}/>)}<Liens dx={-2} dy={6}/></>);
    legende = cisaille ? 'liaisons rompues : plaquettes alignées' : 'liaisons hydrogène (points) : château de cartes';
  } else if (id === 'hec') {
    const L = cisaille ? [[30, 44, 270, 44], [30, 70, 270, 70], [30, 96, 270, 96], [30, 122, 270, 122]].map(([a, b, c, d]) => chaine(a, b, c, d, 4, 10))
      : [chaine(30, 40, 270, 130, 14, 8), chaine(30, 130, 270, 40, 14, 8), chaine(40, 86, 260, 92, 16, 8), chaine(150, 20, 160, 136, 14, 6)];
    contenu = L.map((d, i) => <path key={i} d={d} fill="none" stroke={C.vert} strokeWidth="3"/>);
    legende = cisaille ? 'chaînes étirées dans le sens de l’écoulement' : 'longues chaînes hydratées enchevêtrées';
  } else if (id === 'ase') {
    const gonfle = pH >= M.PKA_ASE;
    const pos = [[80, 56], [200, 56], [140, 104], [60, 116], [235, 112]];
    contenu = pos.map(([x, y], i) => gonfle
      ? <g key={i}><path d={cisaille ? chaine(x - 46, y, x + 46, y, 5, 8) : `M${x - 30},${y} q15,-36 30,-6 q20,30 30,-4 q-6,34 -32,22 q-30,20 -28,-12`} fill="none" stroke={C.violet} strokeWidth="3"/>
        {T(x - 26, y - 14, 'COO⁻', { size: 10.5, fill: C.bleu, gras: true })}{T(x + 22, y + 22, 'COO⁻', { size: 10.5, fill: C.bleu, gras: true })}</g>
      : <g key={i}><circle cx={x} cy={y} r="11" fill="none" stroke={C.violet} strokeWidth="3"/>{T(x, y - 15, 'COOH', { size: 10, fill: C.gris })}</g>);
    legende = gonfle ? (cisaille ? 'chaînes gonflées, étirées' : 'pH > 7 : COO⁻ qui se repoussent, chaînes gonflées') : 'pH < 7 : chaînes repliées (COOH), peu d’effet';
  } else if (id === 'hase') {
    const gonfle = pH >= M.PKA_ASE, P = [[60, 50], [240, 50], [150, 118]];
    const ponts = !gonfle ? [] : cisaille ? [[0, 2]] : [[0, 1], [0, 2], [1, 2]];
    contenu = <>
      {ponts.map(([a, b], i) => { const [x0, y0] = P[a], [x1, y1] = P[b], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const xa = x0 + ux * 17, ya = y0 + uy * 17, xb = x1 - ux * 17, yb = y1 - uy * 17, ang = Math.atan2(dy, dx) * 180 / Math.PI, xm = (xa + xb) / 2, ym = (ya + yb) / 2;
        return <g key={i}><path d={chaine(xa, ya, xb, yb, cisaille ? 3 : 9, 6)} fill="none" stroke="#be185d" strokeWidth="2.6"/><Gant x={xa} y={ya} a={ang}/><Gant x={xb} y={yb} a={ang}/>{!cisaille && T(xm - uy * 18, ym + ux * 18 + 4, 'COO⁻', { size: 10.5, fill: C.bleu, gras: true })}</g>; })}
      {!gonfle && [[150, 46], [100, 100], [205, 104]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="none" stroke="#be185d" strokeWidth="2.6"/><Gant x={x + 12} y={y - 6} a={-30}/>{T(x, y - 16, 'COOH', { size: 10, fill: C.gris })}</g>)}
      {P.map(([x, y], i) => <Latex key={i} x={x} y={y}/>)}
    </>;
    legende = !gonfle ? 'pH < 7 : chaînes repliées, pas de réseau' : cisaille ? 'ponts étirés, en partie défaits' : 'chaînes gonflées, accrochées au latex';
  } else if (id === 'heur') {
    const P = [[70, 56], [220, 56], [145, 118], [55, 124], [250, 120]];
    const ponts = cisaille ? [[0, 2], [1, 4]] : [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [1, 4], [0, 3]];
    contenu = <>
      {ponts.map(([a, b], i) => { const [x0, y0] = P[a], [x1, y1] = P[b], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const xa = x0 + ux * 17, ya = y0 + uy * 17, xb = x1 - ux * 17, yb = y1 - uy * 17, ang = Math.atan2(dy, dx) * 180 / Math.PI;
        return <g key={i}><path d={chaine(xa, ya, xb, yb, 3, 6)} fill="none" stroke={C.bleu} strokeWidth="2.4"/><Gant x={xa} y={ya} a={ang}/><Gant x={xb} y={yb} a={ang}/></g>; })}
      {!cisaille && <g><path d={chaine(160, 24, 190, 86, 3, 4)} fill="none" stroke={C.bleu} strokeWidth="2.4"/><path d={chaine(120, 26, 168, 86, 3, 4)} fill="none" stroke={C.bleu} strokeWidth="2.4"/><Gant x={174} y={90} a={60}/><Gant x={166} y={90} a={120}/>{T(196, 104, 'micelle', { size: 10.5, fill: C.gris, anchor: 'start' })}</g>}
      {cisaille && [[110, 40], [190, 92], [100, 96]].map(([x, y], i) => <g key={i}><path d={chaine(x - 16, y, x + 16, y, 3, 4)} fill="none" stroke={C.bleu} strokeWidth="2.4"/><Gant x={x - 18} y={y} a={0}/><Gant x={x + 18} y={y} a={0}/></g>)}
      {P.map(([x, y], i) => <Latex key={i} x={x} y={y}/>)}
    </>;
    legende = cisaille ? 'des ponts se défont, se refont aussitôt' : 'ponts entre grains de latex (le liant)';
  } else {
    contenu = [[70, 56], [220, 56], [145, 118], [55, 124], [250, 120]].map(([x, y], i) => <Latex key={i} x={x} y={y}/>);
    legende = 'peinture de base : grains de latex dans l’eau';
  }
  const nomM = { argile: 'de l’argile modifiée, dans un solvant organique', hec: 'de la HEC', ase: 'de l’ASE', hase: 'du HASE', heur: 'du HEUR' }[id] ?? 'de la peinture de base';
  return base(300, h, `mécanisme d’action ${nomM}${cisaille ? ' sous cisaillement' : ' au repos'} : ${legende}`, <>
    <style>{`
      @keyframes sm-repos { 0%, 100% { translate: 0 0; } 33% { translate: 1.6px -1.4px; } 66% { translate: -1.4px 1.2px; } }
      @keyframes sm-coule { 0%, 100% { translate: -5px 0; } 50% { translate: 7px 0; } }
      .sm-repos > * { animation: sm-repos 2.6s ease-in-out infinite; }
      .sm-coule > * { animation: sm-coule 1.1s ease-in-out infinite; }
      .sm-repos > *:nth-child(3n), .sm-coule > *:nth-child(3n) { animation-delay: -.5s; }
      .sm-repos > *:nth-child(3n+1), .sm-coule > *:nth-child(3n+1) { animation-delay: -1.3s; }
      @media (prefers-reduced-motion: reduce) { .sm-repos > *, .sm-coule > * { animation: none; } }
    `}</style>
    {cadre}{fleche}<g transform={cisaille ? 'translate(0 8)' : undefined}><g className={cisaille ? 'sm-coule' : 'sm-repos'}>{contenu}</g></g>
    {T(150, h - 8, legende, { size: 12.5, gras: true, fill: C.txt })}
  </>, 360);
}

// ---------- cartes « À retenir » (viewBox 300 de large) ----------
const carte = (h, label, children) => base(300, h, label, children, 320);
export function FEchelle() {
  const z = [[8, 'repos', 'stockage', 'Brookfield', '#dcfce7'], [104, 'pot', 'mélange', 'Stormer (KU)', '#fef3c7'], [200, 'application', 'rouleau', 'cône-plan ICI', '#dbeafe']];
  return carte(150, 'échelle des gradients de vitesse : au repos (stockage, coulure) on mesure au Brookfield, dans le pot (mélange, prise de l’outil) au Stormer en unités Krebs, à l’application (rouleau, pinceau) au cône-plan ICI', <>
    {z.map(([x, a, b, c, f]) => <g key={a}><rect x={x} y="8" width="92" height="96" rx="8" fill={f} stroke={C.gris}/>{T(x + 46, 28, a, { size: 13.5, gras: true })}{T(x + 46, 46, b, { size: 11.5, fill: C.gris })}{T(x + 46, 86, c, { size: 12.5, gras: true, fill: C.bleu })}</g>)}
    <line x1="10" y1="124" x2="282" y2="124" stroke={C.trait} strokeWidth="2.5"/><polygon points="292,124 282,119 282,129" fill={C.trait}/>
    {T(150, 144, 'gradient de vitesse croissant', { size: 12.5, gras: true })}
  </>);
}
export function FArgile() {
  return carte(172, 'argile modifiée, épaississant minéral de la phase solvant : au repos, ses plaquettes se lient par des liaisons hydrogène en château de cartes qui piège le solvant ; sous cisaillement les liaisons rompent et les plaquettes s’alignent, puis le réseau se reforme au repos', <>
    <rect x="2" y="2" width="296" height="128" rx="10" fill="#fef9c3"/>
    <g transform="translate(-24 6) scale(0.6)">{CHATEAU.map(([x, y, a], i) => <Plaquette key={i} x={x} y={y + 40} a={a}/>)}<Liens dy={40}/></g>
    <line x1="146" y1="78" x2="166" y2="78" stroke={C.trait} strokeWidth="2.5"/><polygon points="174,78 164,73 164,83" fill={C.trait}/>
    <g transform="translate(150 6) scale(0.58)">{ALIGNE.map(([x, y], i) => <Plaquette key={i} x={x} y={y + 40} a={0}/>)}</g>
    {T(150, 22, 'en phase solvant', { size: 12, gras: true, fill: C.gris })}
    {T(76, 146, 'repos : réseau', { size: 12.5, gras: true })}{T(226, 146, 'cisaillé : alignées', { size: 12.5, gras: true })}
    {T(150, 166, 'seuil au repos, rhéofluidifiant, thixotrope', { size: 12, fill: C.orange, gras: true })}
  </>);
}
export function FNonAssoc() {
  return carte(168, 'épaississants organiques non associatifs : la HEC, cellulosique, épaissit par ses longues chaînes hydratées enchevêtrées ; l’ASE, acrylique, gonfle quand on neutralise ses groupes COOH en COO⁻ qui se repoussent', <>
    <rect x="4" y="4" width="140" height="122" rx="10" fill={C.eau}/><rect x="156" y="4" width="140" height="122" rx="10" fill={C.eau}/>
    {[chaine(14, 30, 134, 104, 9, 6), chaine(14, 104, 134, 30, 9, 6), chaine(18, 68, 130, 72, 10, 6)].map((d, i) => <path key={i} d={d} fill="none" stroke={C.vert} strokeWidth="2.6"/>)}
    <circle cx="178" cy="66" r="9" fill="none" stroke={C.violet} strokeWidth="2.6"/>{T(178, 92, 'COOH', { size: 10.5, fill: C.gris })}
    <line x1="194" y1="66" x2="212" y2="66" stroke={C.trait} strokeWidth="2"/><polygon points="219,66 210,61 210,71" fill={C.trait}/>{T(206, 54, 'pH > 7', { size: 10.5, gras: true })}
    <path d="M226,66 q12,-36 26,-8 q18,30 30,-6 q-4,40 -30,26 q-28,22 -26,-12" fill="none" stroke={C.violet} strokeWidth="2.6"/>{T(256, 30, 'COO⁻', { size: 11, gras: true, fill: C.bleu })}
    {T(74, 146, 'HEC : chaînes', { size: 12.5, gras: true, fill: C.vert })}{T(74, 162, 'enchevêtrées', { size: 12.5, gras: true, fill: C.vert })}
    {T(226, 146, 'ASE : gonfle', { size: 12.5, gras: true, fill: C.violet })}{T(226, 162, 'si on neutralise', { size: 12.5, gras: true, fill: C.violet })}
  </>);
}
export function FAssoc() {
  return carte(186, 'épaississants associatifs : les bouts hydrophobes du HEUR et du HASE s’accrochent aux grains de latex, liaison associative, et se réunissent entre eux en micelles, liaison auto-associante ; le HASE est en plus une chaîne acrylique qui ne gonfle qu’après neutralisation', <>
    <rect x="4" y="4" width="292" height="118" rx="10" fill={C.eau}/>
    {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => { const P = [[60, 40], [190, 40], [125, 96]], [x0, y0] = P[a], [x1, y1] = P[b], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ang = Math.atan2(dy, dx) * 180 / Math.PI;
      return <g key={i}><path d={chaine(x0 + ux * 17, y0 + uy * 17, x1 - ux * 17, y1 - uy * 17, 3, 6)} fill="none" stroke={C.bleu} strokeWidth="2.4"/><Gant x={x0 + ux * 17} y={y0 + uy * 17} a={ang}/><Gant x={x1 - ux * 17} y={y1 - uy * 17} a={ang}/></g>; })}
    {[[60, 40], [190, 40], [125, 96]].map(([x, y], i) => <Latex key={i} x={x} y={y}/>)}
    <path d={chaine(212, 92, 246, 64, 3, 4)} fill="none" stroke={C.bleu} strokeWidth="2.4"/><path d={chaine(286, 96, 254, 66, 3, 4)} fill="none" stroke={C.bleu} strokeWidth="2.4"/>
    <Gant x={248} y={64} a={-40}/><Gant x={254} y={62} a={40}/>
    {T(250, 44, 'micelle', { size: 11.5, fill: C.gris })}
    {T(150, 140, 'gant + latex : associative', { size: 12.5, gras: true, fill: C.orange })}
    {T(150, 158, 'gant + gant (micelle) : auto-associante', { size: 12.5, gras: true, fill: C.bleu })}
    {T(150, 177, 'HEUR : quasi newtonien ; HASE : gonfle si pH > 7', { size: 12, gras: true, fill: '#be185d' })}
  </>);
}
export function FChoix() {
  const L = [['tenue en pot, anti-coulure', 'bas gradient', 'ASE, HASE'], ['consistance en pot', 'moyen (KU)', 'HEC, HASE'], ['garnissant, tendu', 'haut (ICI)', 'HEUR']];
  return carte(166, 'choisir l’épaississant selon le comportement attendu, en phase aqueuse : tenue en pot et anti-coulure à bas gradient, ASE ou HASE ; consistance en pot au Stormer, HEC ou HASE ; garnissant et tendu à haut gradient, HEUR ; on combine souvent deux épaississants ; en phase solvant, argile modifiée', <>
    {L.map(([a, b, c], i) => <g key={a}><rect x="4" y={4 + i * 40} width="292" height="36" rx="8" fill="white" stroke={C.gris}/>{T(12, 20 + i * 40, a, { size: 12.5, gras: true, anchor: 'start' })}{T(12, 35 + i * 40, b, { size: 11.5, fill: C.gris, anchor: 'start' })}{T(290, 28 + i * 40, c, { size: 13, gras: true, fill: C.violet, anchor: 'end' })}</g>)}
    {T(150, 140, 'souvent : un bas gradient + un haut gradient', { size: 12.5, gras: true, fill: C.orange })}
    {T(150, 157, 'phase solvant : argile modifiée', { size: 12.5, gras: true, fill: '#b45309' })}
  </>);
}
