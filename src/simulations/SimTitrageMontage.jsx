// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — SCHÉMA DU MONTAGE (cliquable)
//  Potence et pince, burette graduée (niveau qui baisse avec V, teinte du titrant, robinet), bécher gradué
//  (niveau qui monte, teinte calculée au volume du curseur, précipité en voile), barreau aimanté et agitateur,
//  électrodes et appareil selon la grandeur suivie (écran = valeur au curseur), flacon d'indicateur.
//  Quatre zones numérotées et cliquables (1 bécher, 2 burette, 3 suivi, 4 indicateur) : la zone de l'étape
//  en cours est mise en surbrillance, comme dans les parcours guidés. Schéma de principe : proportions libres.
// ════════════════════════════════════════════════════════════════════════════
const TXT = '#0f172a', VERRE = '#64748b', ACCENT = '#0369a1', VERT = '#15803d';

// zones cliquables : rectangles (x, y, l, h) et position de la pastille numérotée
const ZONES = {
  becher: { rects: [[132, 226, 140, 80]], pastille: [282, 246], titre: 'Bécher : espèce à titrer' },
  burette: { rects: [[186, 14, 30, 226]], pastille: [176, 26], titre: 'Burette : solution titrante' },
  suivi: { rects: [[8, 84, 112, 74], [150, 150, 40, 140]], pastille: [14, 84], titre: 'Suivi : grandeur mesurée et électrodes' },
  indic: { rects: [[22, 236, 64, 80]], pastille: [30, 236], titre: 'Indicateur coloré (facultatif)' },
};
const ETAPES = ['becher', 'burette', 'suivi', 'indic'];

function Pastille({ x, y, n, etat }) {   // etat : 'actif' | 'fait' | ''
  const fond = etat === 'actif' ? ACCENT : etat === 'fait' ? VERT : '#fff', txt = etat ? '#fff' : '#334155';
  return <g pointerEvents="none"><circle cx={x} cy={y} r={11} fill={fond} stroke={etat ? fond : '#94a3b8'} strokeWidth="1.5"/>
    <text x={x} y={y + 4.5} fontSize="12.5" fontWeight="800" textAnchor="middle" fill={txt}>{etat === 'fait' ? '✓' : n}</text></g>;
}

export default function SchemaMontage({ V, Vb, Vtot0, couleur, couleurBurette, titrant, grandeur, electrode, refSigle, valeur, ionPX, iseOk = true,
  etape = '', faits = {}, onZone = () => {}, teinteIndic = null, nomIndic = '',
  verse = false, goutte = 0, anime = true, couleurImpact = null }) {
  const calculSeul = grandeur === 'pX' && !iseOk;
  // burette
  const bx = 201, bHaut = 22, bBas = 196, gradH = bBas - bHaut - 8;
  const niveau = bHaut + 6 + Math.min(1, Math.max(0, V / Vb)) * gradH;
  // bécher
  const gx = 140, dx = 262, yHaut = 232, yFond = 300;
  const remplis = Math.min(1, (Vtot0 + V) / (Vtot0 + Vb));
  const yLiq = yFond - 14 - remplis * 38;
  // solution incolore : dessinée en bleu pâle, pour que le niveau se voie (convention des schémas de dosage du site)
  const clair = /^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/i.test(couleurBurette), liqBur = clair ? '#bfdbfe' : couleurBurette, liqGoutte = clair ? '#60a5fa' : couleurBurette;
  const yBout = bBas + 34, coule = verse && V < Vb;
  const appareil = grandeur === 'pH' ? 'pH-mètre' : grandeur === 'sigma' ? 'conductimètre' : grandeur === 'E' ? 'millivoltmètre' : 'ionomètre';
  const ex = 172, plonge = yFond - 16;
  const clic = id => ({ onClick: () => onZone(id), style: { cursor: 'pointer' }, role: 'button', tabIndex: 0, 'aria-label': ZONES[id].titre, 'data-zone': id,
    onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onZone(id); } } });
  return (
    <svg viewBox="0 0 360 336" width="100%" style={{ display: 'block', maxWidth: 420, margin: '0 auto' }} role="group" aria-label="Schéma du montage : touchez une zone numérotée pour la régler">
      <defs>
        <linearGradient id="mt-verre" x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".9"/><stop offset=".18" stopColor="#e2e8f0" stopOpacity=".35"/><stop offset=".8" stopColor="#f8fafc" stopOpacity=".15"/><stop offset="1" stopColor="#cbd5e1" stopOpacity=".5"/></linearGradient>
        <linearGradient id="mt-metal" x1="0" x2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset=".5" stopColor="#e2e8f0"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
        <linearGradient id="mt-socle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#a8b5c6"/></linearGradient>
        <linearGradient id="mt-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35"/><stop offset=".3" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".08"/></linearGradient>
        <clipPath id="mt-becher"><path d={`M${gx + 3},${yHaut} L${gx + 5},${yFond - 7} Q${gx + 5},${yFond - 2} ${gx + 11},${yFond - 2} L${dx - 11},${yFond - 2} Q${dx - 5},${yFond - 2} ${dx - 5},${yFond - 7} L${dx - 3},${yHaut} Z`}/></clipPath>
        <pattern id="mt-grains" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill="#fff" opacity=".6"/><circle cx="4.5" cy="4.2" r=".7" fill="#000" opacity=".12"/></pattern>
        <filter id="mt-halo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      {/* paillasse */}
      <rect x="0" y="322" width="360" height="14" fill="#e7e2d6"/><line x1="0" y1="322" x2="360" y2="322" stroke="#cbbf9f"/>
      {/* zone de l'étape en cours : halo + cadre */}
      {etape && ZONES[etape] && ZONES[etape].rects.map(([x, y, l, h], i) => <g key={i} pointerEvents="none" data-zone-active={etape}>
        <rect x={x - 2} y={y - 2} width={l + 4} height={h + 4} rx="10" fill="#38bdf8" opacity=".3" filter="url(#mt-halo)"/>
        <rect x={x} y={y} width={l} height={h} rx="8" fill="#e0f2fe" fillOpacity=".35" stroke={ACCENT} strokeWidth="2" strokeDasharray="6 4"/></g>)}
      {/* potence */}
      <rect x="246" y="312" width="108" height="10" rx="3" fill="url(#mt-socle)" stroke="#64748b"/>
      <rect x="319" y="16" width="7" height="297" rx="3" fill="url(#mt-metal)" stroke="#64748b" strokeWidth=".8"/>
      <rect x="214" y="72" width="108" height="6" rx="2" fill="url(#mt-metal)" stroke="#64748b" strokeWidth=".8"/>
      <rect x="306" y="66" width="20" height="18" rx="3" fill="#475569"/>
      <path d="M214,68 h-6 a5 5 0 0 0 0 14 h6" fill="none" stroke="#475569" strokeWidth="3"/>
      {/* ── 2 : burette ── */}
      <g {...clic('burette')}>
        <rect x="186" y="14" width="30" height="226" fill="transparent"/>
        <rect x={bx - 7} y={bHaut} width="14" height={bBas - bHaut} rx="3" fill="#fff" stroke={VERRE}/>
        <rect data-niveau="1" x={bx - 6} y={niveau} width="12" height={bBas - niveau} fill={liqBur}/>
        <path d={`M${bx - 6},${niveau} Q${bx},${niveau + 4} ${bx + 6},${niveau}`} fill="#fff" stroke="#1e3a8a" strokeWidth="1.2"/>
        {Array.from({ length: 26 }, (_, i) => { const y = bHaut + 6 + i * gradH / 25; const g = i % 5 === 0; return <g key={i}><line x1={bx - 7} x2={bx - 7 + (g ? 7 : 4)} y1={y} y2={y} stroke="#475569" strokeWidth={g ? 1 : 0.6}/>
          {g && <text x={bx + 9} y={y + 3} fontSize="7.5" fill="#475569">{Math.round(i * Vb / 25)}</text>}</g>; })}
        <rect x={bx - 7} y={bHaut} width="14" height={bBas - bHaut} rx="3" fill="url(#mt-verre)"/>
        <rect x={bx - 4} y={bBas} width="8" height="14" fill="#f1f5f9" stroke={VERRE}/>
        <ellipse cx={bx} cy={bBas + 7} rx="13" ry="4" fill={coule ? '#15803d' : '#2563eb'} stroke={coule ? '#14532d' : '#1e3a8a'}/>
        <path d={`M${bx - 3},${bBas + 14} L${bx - 1},${bBas + 34} L${bx + 1},${bBas + 34} L${bx + 3},${bBas + 14} Z`} fill={V < Vb ? liqBur : '#fff'} stroke={VERRE}/>
        {!coule && V > 0 && V < Vb && <ellipse cx={bx} cy={yBout + 4} rx="2" ry="3" fill={liqGoutte} stroke="#94a3b8" strokeWidth=".5"/>}
        <text x="226" y="36" fontSize="11.5" fontWeight="700" fill={TXT}>{titrant || 'burette'}</text>
        <text x="226" y="50" fontSize="10.5" fill="#475569">{`V = ${String(V.toFixed(1)).replace('.', ',')} mL`}</text>
      </g>
      {/* ── 1 : bécher (avec barreau aimanté) et agitateur ── */}
      <g {...clic('becher')}>
        <rect x="132" y="226" width="140" height="80" fill="transparent"/>
        <g clipPath="url(#mt-becher)">
          <rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill={couleur.fond}/>
          <rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill="url(#mt-liq)"/>
          {couleur.voile && <><rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill={couleur.voile.c} opacity={couleur.voile.a}/>
            <rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill="url(#mt-grains)" opacity={couleur.voile.a}/></>}
          <line x1={gx} x2={dx} y1={yLiq} y2={yLiq} stroke="#fff" strokeWidth="1.5" opacity=".8"/>
          {/* excès local de titrant à l'endroit où tombent les gouttes : il disparaît avec l'agitation */}
          {coule && couleurImpact && <ellipse cx={bx} cy={yLiq + 7} rx="20" ry="9" fill={couleurImpact} opacity=".8">
            {anime && <><animate attributeName="rx" values="7;27;12" dur="0.9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.35;.85" dur="0.9s" repeatCount="indefinite"/></>}</ellipse>}
          <rect x="220" y={yFond - 9} width="22" height="5" rx="2.5" fill="#f8fafc" stroke="#64748b">
            {anime && verse && <><animate attributeName="width" values="22;5;22" dur="0.45s" repeatCount="indefinite"/><animate attributeName="x" values="220;228.5;220" dur="0.45s" repeatCount="indefinite"/></>}</rect>
        </g>
        <path d={`M${gx - 6},${yHaut - 6} Q${gx - 1},${yHaut - 3} ${gx + 3},${yHaut} L${gx + 5},${yFond - 7} Q${gx + 5},${yFond} ${gx + 12},${yFond} L${dx - 12},${yFond} Q${dx - 5},${yFond} ${dx - 5},${yFond - 7} L${dx - 3},${yHaut} L${dx},${yHaut - 3}`} fill="url(#mt-verre)" stroke={VERRE} strokeWidth="1.8"/>
        {[0, 1, 2].map(i => <line key={i} x1={dx - 14} x2={dx - 7} y1={yFond - 16 - i * 14} y2={yFond - 16 - i * 14} stroke="#94a3b8"/>)}
        <rect x="122" y="302" width="160" height="20" rx="6" fill="url(#mt-socle)" stroke="#64748b"/>
        <rect x="132" y="306" width="24" height="10" rx="2" fill="#0f2a1c"/><circle cx="262" cy="312" r="5.5" fill="#cbd5e1" stroke="#475569"/><circle cx="246" cy="312" r="4" fill="#cbd5e1" stroke="#475569"/>
      </g>
      {/* gouttes : en continu pendant le versement, une seule pour « 1 goutte » */}
      {anime && coule && <g pointerEvents="none" data-gouttes="1">
        {[0, 1, 2].map(k => <circle key={k} cx={bx} cy={yBout + 3} r="2.6" fill={liqGoutte}><animate attributeName="cy" from={yBout + 3} to={yLiq} dur="0.45s" begin={`${k * 0.15}s`} repeatCount="indefinite"/></circle>)}
        <ellipse cx={bx} cy={yLiq} rx="4" ry="1.5" fill="none" stroke="#1d4ed8" strokeWidth="1.2"><animate attributeName="rx" values="3;20" dur="0.45s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="0.45s" repeatCount="indefinite"/></ellipse>
      </g>}
      {anime && !coule && goutte > 0 && <circle key={goutte} pointerEvents="none" cx={bx} cy={yBout + 3} r="2.8" fill={liqGoutte} opacity="0">
        <animate attributeName="cy" from={yBout + 3} to={yLiq} dur="0.4s" begin="indefinite" ref={el => el && el.beginElement && el.beginElement()}/>
        <animate attributeName="opacity" values="1;1;0" dur="0.45s" begin="indefinite" ref={el => el && el.beginElement && el.beginElement()}/></circle>}
      {/* ── 3 : électrodes et appareil ── */}
      <g {...clic('suivi')}>
        <rect x="8" y="84" width="112" height="74" fill="transparent"/><rect x="150" y="150" width="40" height="140" fill="transparent"/>
        {grandeur === 'pH' && <g>
          <rect x={ex - 6} y="156" width="12" height="16" rx="3" fill="#1e3a8a"/>
          <rect x={ex - 5} y="172" width="10" height={plonge - 172 - 9} fill="#f1f5f9" stroke={VERRE}/>
          <circle cx={ex} cy={plonge - 5} r="7" fill="#e0f2fe" stroke={VERRE}/>
          <rect x={ex - 5} y="172" width="10" height={plonge - 172 - 9} fill="url(#mt-verre)"/>
        </g>}
        {grandeur === 'sigma' && <g>
          <rect x={ex - 7} y="156" width="14" height={plonge - 156} rx="3" fill="#334155"/>
          <rect x={ex - 5} y={plonge - 18} width="10" height="16" fill="#e2e8f0"/>
          <rect x={ex - 4} y={plonge - 16} width="2.5" height="12" fill="#111827"/><rect x={ex + 1.5} y={plonge - 16} width="2.5" height="12" fill="#111827"/>
        </g>}
        {(grandeur === 'E' || (grandeur === 'pX' && !calculSeul)) && <g>
          <rect x={ex - 22} y="156" width="11" height="12" rx="2" fill="#f8fafc" stroke={VERRE}/>
          <rect x={ex - 21} y="168" width="9" height={plonge - 168 - 2} rx="2" fill="#fef9c3" stroke={VERRE}/>
          {[0, 1, 2].map(i => <circle key={i} cx={ex - 16.5} cy={plonge - 8 - i * 5} r="1.2" fill="#fff" stroke="#cbd5e1" strokeWidth=".5"/>)}
          {grandeur === 'E' ? <>
            <rect x={ex - 3} y="156" width="8" height="12" rx="2" fill="#111827"/>
            <rect x={ex - 2} y="168" width="6" height={plonge - 168 - 12} fill="#1f2937"/>
            <rect x={ex - 1} y={plonge - 12} width="4" height="10" fill={electrode === 'ag' ? '#c0c0c0' : '#e5e7eb'} stroke="#52525b" strokeWidth=".6"/>
          </> : <>
            <rect x={ex - 4} y="156" width="10" height="12" rx="2" fill="#4c1d95"/>
            <rect x={ex - 3} y="168" width="8" height={plonge - 168 - 2} rx="2" fill="#ede9fe" stroke={VERRE}/>
          </>}
        </g>}
        {calculSeul ? <g data-calcul-seul="1">
          <rect x="8" y="84" width="112" height="74" rx="8" fill="#fffbeb" stroke="#d97706" strokeDasharray="4 3"/>
          <text x="64" y="106" fontSize="12" textAnchor="middle" fill="#92400e" fontFamily="monospace" fontWeight="700">{valeur}</text>
          <text x="64" y="124" fontSize="9.5" textAnchor="middle" fill="#92400e">calculé, pas mesuré :</text>
          <text x="64" y="137" fontSize="9.5" textAnchor="middle" fill="#92400e">aucune électrode</text>
          <text x="64" y="150" fontSize="9.5" textAnchor="middle" fill="#92400e">{`pour ${ionPX}`}</text>
        </g> : <g>
          <path d={`M${ex},156 C ${ex},120 110,140 96,158`} fill="none" stroke="#1f2937" strokeWidth="2"/>
          {(grandeur === 'E' || grandeur === 'pX') && <path d={`M${ex - 16},156 C ${ex - 16},128 100,148 84,158`} fill="none" stroke="#475569" strokeWidth="2"/>}
          <rect x="8" y="84" width="112" height="74" rx="9" fill="url(#mt-socle)" stroke="#475569"/>
          <rect x="16" y="92" width="96" height="30" rx="4" fill="#0f2a1c" stroke="#022c22"/>
          <text x="64" y="112" fontSize={valeur.length > 10 ? 12 : 14} textAnchor="middle" fill="#86efac" fontFamily="monospace" fontWeight="700">{valeur}</text>
          <text x="64" y="138" fontSize="10.5" textAnchor="middle" fill={TXT} fontWeight="600">{appareil}</text>
          {(grandeur === 'E' || grandeur === 'pX') && <text x="64" y="151" fontSize="9" textAnchor="middle" fill="#475569">{grandeur === 'E' ? `${electrode === 'ag' ? 'argent' : 'platine'} / ${refSigle}` : `sélective ${ionPX} / réf.`}</text>}
        </g>}
      </g>
      {/* ── 4 : flacon d'indicateur ── */}
      <g {...clic('indic')}>
        <rect x="22" y="236" width="64" height="80" fill="transparent"/>
        <rect x="45" y="246" width="18" height="10" rx="2" fill="#7f1d1d" opacity=".85"/>
        <rect x="49" y="240" width="10" height="8" rx="4" fill="#9f1239" opacity=".85"/>
        <path d="M38,258 h32 v58 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 Z" fill="#fef3c7" fillOpacity=".5" stroke="#92400e" strokeWidth="1.2"/>
        <rect x="40" y="276" width="28" height="42" rx="2" fill={teinteIndic || '#f1f5f9'} opacity={teinteIndic ? 0.85 : 0.6}/>
        <rect x="41" y="282" width="26" height="14" fill="#fff" opacity=".9"/>
        <text x="54" y="292" fontSize="7" textAnchor="middle" fill={TXT}>{nomIndic ? 'indic.' : 'aucun'}</text>
      </g>
      {/* pastilles numérotées */}
      {ETAPES.map((id, i) => <Pastille key={id} x={ZONES[id].pastille[0]} y={ZONES[id].pastille[1]} n={i + 1} etat={etape === id ? 'actif' : faits[id] ? 'fait' : ''}/>)}
    </svg>);
}
