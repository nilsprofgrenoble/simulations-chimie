// Scènes de la simulation 430 « Carte de contrôle » : spectrophotomètre et matériau de référence, carte de contrôle, période préparatoire.
import { nbf, zone as zoneDe, C } from './carteControleModele';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };
const COUL_ZONE = { centre: C.bleu, surv: C.orange, action: C.rouge };

// ───────────────────────── Spectrophotomètre et matériau de référence ─────────────────────────
// valeur : dernier résultat affiché (mg/L) ou null ; flash : clé qui change à chaque mesure (petite animation de l'écran)
export function SvgSpectro({ valeur = null, flash = 0, onMesure = null, pulse = false, compact = false }) {
  const cliquable = !!onMesure;
  return (
    <svg viewBox="0 0 330 218" width="100%" role="img" aria-label={`Spectrophotomètre UV-visible : on y place chaque jour le flacon du matériau de référence interne (nitrates, 25,0 mg/L). ${valeur != null ? `Résultat affiché : ${nbf(valeur, 1)} mg/L.` : 'Aucune mesure affichée.'}`}
      style={{ display: 'block', maxWidth: compact ? 300 : 360, margin: '0 auto', cursor: cliquable ? 'pointer' : 'default' }}
      onClick={cliquable ? onMesure : undefined} onKeyDown={cliquable ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onMesure(); } } : undefined}
      tabIndex={cliquable ? 0 : undefined}>
      <defs>
        <linearGradient id="cc-corps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset="1" stopColor="#dbe3ec"/></linearGradient>
        <linearGradient id="cc-flacon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.5" stopColor="#f8fdff"/><stop offset="1" stopColor="#bae6fd"/></linearGradient>
        <filter id="cc-ombre" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.18"/></filter>
      </defs>
      {/* paillasse */}
      <rect x="0" y="176" width="330" height="42" rx="4" fill="#e2e8f0"/><line x1="0" x2="330" y1="176" y2="176" stroke="#94a3b8" strokeWidth="1.5"/>
      {/* appareil */}
      <g filter="url(#cc-ombre)">
        <rect x="18" y="72" width="196" height="104" rx="12" fill="url(#cc-corps)" stroke="#94a3b8" strokeWidth="1.5"/>
        <rect x="30" y="58" width="86" height="22" rx="6" fill="#cbd5e1" stroke="#94a3b8"/>
      </g>
      <text x="73" y="73.5" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={C.gris}>porte-cuve</text>
      {/* écran */}
      <rect x="124" y="86" width="80" height="44" rx="6" fill="#0f172a"/>
      <rect key={flash} x="124" y="86" width="80" height="44" rx="6" fill="#38bdf8" className="cc-flash"/>
      <text x="164" y="108" textAnchor="middle" fontSize="17" fontWeight="700" fill="#a7f3d0" fontFamily="ui-monospace, monospace">{valeur != null ? nbf(valeur, 1) : '– – –'}</text>
      <text x="164" y="124" textAnchor="middle" fontSize="11.5" fill="#a7f3d0">mg/L</text>
      {/* boutons et fente */}
      {[0, 1, 2].map(i => <circle key={i} cx={38 + i * 22} cy="152" r="7" fill="#fff" stroke="#94a3b8"/>)}
      <rect x="124" y="144" width="80" height="12" rx="3" fill="#e2e8f0" stroke="#94a3b8"/>
      <text x="112" y="200" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.ink}>Spectrophotomètre UV-visible</text>
      {/* flacon du matériau de référence */}
      <g filter="url(#cc-ombre)">
        <rect x="245" y="62" width="24" height="16" rx="3" fill="#1e3a8a"/>
        <path d="M232 80 h50 v82 a12 12 0 0 1 -12 12 h-26 a12 12 0 0 1 -12 -12 z" fill="url(#cc-flacon)" stroke="#0369a1" strokeWidth="1.5"/>
        <rect x="236" y="98" width="42" height="54" rx="4" fill="#fff" stroke="#0369a1"/>
      </g>
      <text x="257" y="114" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>MR</text>
      <text x="257" y="130" textAnchor="middle" fontSize="12" fill={C.ink}>NO₃⁻</text>
      <text x="257" y="145" textAnchor="middle" fontSize="12" fill={C.ink}>25,0</text>
      <text x="257" y="196" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>matériau de</text>
      <text x="257" y="211" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>référence</text>
      {cliquable && <g className={pulse ? 'cc-pulse' : undefined}>
        <circle cx="190" cy="62" r="15" fill={C.orange} opacity="0.95"/><path d="M185 54 l13 8 l-13 8 z" fill="#fff"/>
      </g>}
    </svg>);
}

// ───────────────────────── Carte de contrôle ─────────────────────────
// v : résultats (mg/L) ; nj : nombre de jours de l'axe ; m, s : ligne centrale et écart-type ; montre : { surv, action, valeurs, valeursAction, zones, cloche }
// alarmes : [{ j, regle }] ; nSuite : longueur des suites R3/R4 (pour entourer la séquence) ; titre ; etroit ; corrige : jour (index) de la correction
export function SvgCarte({ v = [], nj = 30, m, s, montre = {}, alarmes = [], nSuite = 7, titre = 'Carte de contrôle du matériau de référence', etroit = false, corrige = null, nouveau = -1, label }) {
  const W = etroit ? 400 : 660, H = etroit ? 330 : 330, fs = etroit ? 13 : 13.5;
  const x0 = etroit ? 46 : 56, x1 = W - (etroit ? 58 : 92), y0 = etroit ? 46 : 38, y1 = H - 46;
  const zMax = etroit ? 3.8 : 4.6;
  const X = j => x0 + (j + 0.5) * (x1 - x0) / nj;
  const Y = val => { const z = Math.max(-zMax, Math.min(zMax, (val - m) / s)); return y0 + (zMax - z) * (y1 - y0) / (2 * zMax); };
  const { surv = true, action = true, valeurs = true, valeursAction = valeurs, zones = true, cloche = false } = montre;
  const lignes = [
    action && { k: 3, n: 'LSA', c: C.rouge, d: null, val: valeursAction }, surv && { k: 2, n: 'LSS', c: C.orange, d: '7 5', val: valeurs },
    { k: 0, n: 'm', c: C.bleu, d: null, val: valeurs },
    surv && { k: -2, n: 'LIS', c: C.orange, d: '7 5', val: valeurs }, action && { k: -3, n: 'LIA', c: C.rouge, d: null, val: valeursAction },
  ].filter(Boolean);
  const alJ = new Map(); for (const a of alarmes) alJ.set(a.j, [...(alJ.get(a.j) || []), a.regle]);
  // séquences à entourer (dernière alarme de chaque règle de suite)
  const seq = alarmes.filter(a => a.regle !== 'R1').map(a => ({ a, deb: a.regle === 'R2' ? Math.max(0, a.j - 2) : a.j - nSuite + 1 }));
  const pasX = nj <= 15 ? 1 : 5;
  const aria = label || `${titre}. Ligne centrale ${nbf(m, 1)} mg/L${surv ? `, limites de surveillance ${nbf(m - 2 * s, 1)} et ${nbf(m + 2 * s, 1)} mg/L` : ''}${action && valeursAction ? `, limites d’action ${nbf(m - 3 * s, 1)} et ${nbf(m + 3 * s, 1)} mg/L` : ''}. ${v.length} résultat(s) placé(s)${alarmes.length ? `, alarme au jour ${alarmes[0].j + 1}` : ''}.`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: etroit ? 480 : 640, margin: '0 auto', background: '#fff', borderRadius: 14, border: `1px solid #e2e8f0` }}>
      <text x={x0} y="22" fontSize={fs + 1.5} fontWeight="700" fill={C.ink}>{titre}</text>
      {zones && surv && <>
        <rect x={x0} y={Y(m + 3 * s)} width={x1 - x0} height={Y(m + 2 * s) - Y(m + 3 * s)} fill="#fff7ed"/>
        <rect x={x0} y={Y(m - 2 * s)} width={x1 - x0} height={Y(m - 3 * s) - Y(m - 2 * s)} fill="#fff7ed"/>
        {action && <><rect x={x0} y={y0} width={x1 - x0} height={Y(m + 3 * s) - y0} fill="#fef2f2"/><rect x={x0} y={Y(m - 3 * s)} width={x1 - x0} height={y1 - Y(m - 3 * s)} fill="#fef2f2"/></>}
      </>}
      {/* cadre et axe des jours */}
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={C.bord}/>
      {Array.from({ length: nj }, (_, j) => j).filter(j => (j + 1) % pasX === 0 || j === 0).map(j => (
        <g key={j}><line x1={X(j)} x2={X(j)} y1={y1} y2={y1 + 5} stroke={C.gris}/><text x={X(j)} y={y1 + 19} textAnchor="middle" fontSize={fs - 1} fill={C.gris}>{j + 1}</text></g>))}
      <text x={(x0 + x1) / 2} y={H - 8} textAnchor="middle" fontSize={fs - 0.5} fill={C.gris}>jour</text>
      <text x="14" y={(y0 + y1) / 2} fontSize={fs - 0.5} fill={C.gris} textAnchor="middle" transform={`rotate(-90 14 ${(y0 + y1) / 2})`}>résultat du MR (mg/L)</text>
      {/* lignes de la carte */}
      {lignes.map(l => (
        <g key={l.n}>
          <line x1={x0} x2={x1} y1={Y(m + l.k * s)} y2={Y(m + l.k * s)} stroke={l.c} strokeWidth={l.k === 0 ? 2.2 : 2} strokeDasharray={l.d || undefined}/>
          <text x={x1 + 6} y={Y(m + l.k * s) + (l.val && etroit ? -2 : 4.5)} fontSize={fs - 0.5} fontWeight="700" fill={l.c}>{l.n}</text>
          {l.val && etroit && <text x={x1 + 6} y={Y(m + l.k * s) + 12} fontSize={etroit ? fs - 0.5 : fs - 1.5} fill={C.gris}>{nbf(m + l.k * s, 1)}</text>}
          {!etroit && l.val && <text x={x0 - 6} y={Y(m + l.k * s) + 4.5} textAnchor="end" fontSize={fs - 1.5} fill={C.gris}>{nbf(m + l.k * s, 1)}</text>}
        </g>))}
      {/* séquences repérées par une règle */}
      {seq.map(({ a, deb }, i) => <rect key={i} x={X(deb) - 9} y={Math.min(...v.slice(deb, a.j + 1).map(Y)) - 10} width={X(a.j) - X(deb) + 18} height={Math.max(...v.slice(deb, a.j + 1).map(Y)) - Math.min(...v.slice(deb, a.j + 1).map(Y)) + 20} rx="10" fill="#fee2e2" fillOpacity="0.55" stroke={C.rouge} strokeDasharray="4 3"/>)}
      {corrige != null && corrige < nj && <g><line x1={X(corrige) - (x1 - x0) / nj / 2} x2={X(corrige) - (x1 - x0) / nj / 2} y1={y0} y2={y1} stroke={C.vert} strokeWidth="2" strokeDasharray="3 3"/>
        <text x={X(corrige) - (x1 - x0) / nj / 2 + 4} y={y0 + 14} fontSize={fs - 1.5} fontWeight="700" fill={C.vert} style={halo}>correction</text></g>}
      {/* points */}
      {v.length > 1 && <polyline points={v.map((y, j) => `${X(j)},${Y(y)}`).join(' ')} fill="none" stroke="#94a3b8" strokeWidth="1.5"/>}
      {v.map((y, j) => {
        const z = zoneDe(y, m, s), c = COUL_ZONE[z], hors = Math.abs((y - m) / s) > zMax;
        return (<g key={j} className={j === nouveau ? 'cc-pop' : undefined} style={{ transformOrigin: `${X(j)}px ${Y(y)}px` }}>
          {hors ? <path d={`M${X(j)} ${Y(y) + ((y > m) ? -2 : 2)} l-6 ${(y > m) ? 9 : -9} h12 z`} fill={c}/> : <circle cx={X(j)} cy={Y(y)} r="5.5" fill={c} stroke="#fff" strokeWidth="1.5"/>}
          {alJ.has(j) && <><circle cx={X(j)} cy={Y(y)} r="10" fill="none" stroke={C.rouge} strokeWidth="2.2"/>
            <text x={X(j)} y={(y > m ? (Y(y) - 15 < y0 + 6 ? Y(y) + 26 : Y(y) - 15) : (Y(y) + 26 > y1 - 4 ? Y(y) - 15 : Y(y) + 26))} textAnchor="middle" fontSize={fs - 1} fontWeight="700" fill={C.rouge} style={halo}>{alJ.get(j).join(' ')}</text></>}
        </g>);
      })}
      {/* cloche (loi normale) couchée à droite */}
      {cloche && (() => {
        const xc = x1 - 4, larg = etroit ? 44 : 70, ptsC = [];
        for (let z = -3.6; z <= 3.6001; z += 0.1) ptsC.push(`${xc - larg * Math.exp(-z * z / 2)},${Y(m + z * s)}`);
        return <g opacity="0.9"><polyline points={ptsC.join(' ')} fill="#e0f2fe" fillOpacity="0.7" stroke={C.bleu} strokeWidth="1.8"/>
          {!etroit && <text x={xc - larg - 4} y={Y(m) - 6} textAnchor="end" fontSize={fs - 1.5} fill={C.bleu} style={halo}>loi normale</text>}</g>;
      })()}
    </svg>);
}

// graduations « rondes » (jamais placées à m ± k s, pour ne pas donner une limite) : [valeur, décimales]
const graduations = (lo, hi) => {
  const pas = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10].find(p => (hi - lo) / p <= 6) || 10, d = pas >= 1 ? 0 : pas >= 0.1 && pas !== 0.25 ? 1 : 2, out = [];
  for (let k = Math.ceil(lo / pas); k * pas <= hi + 1e-9; k++) out.push([Math.round(k * pas * 1000) / 1000, d]);
  return out;
};
// ───────────────────────── Période préparatoire : 20 mesures ─────────────────────────
export function SvgPreparatoire({ v, m, s, etroit = false }) {
  const W = etroit ? 400 : 560, H = 150, x0 = 30, x1 = W - 30, lo = m - 3.2 * s, hi = m + 3.2 * s;
  const X = x => x0 + (x - lo) / (hi - lo) * (x1 - x0);
  // empilement des points par classes de 0,1 mg/L
  const pile = new Map(); const pts = v.map(x => { const k = Math.round(x * 10); const n = (pile.get(k) || 0); pile.set(k, n + 1); return { x: k / 10, n }; });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Période préparatoire : ${v.length} mesures du matériau de référence, moyenne ${nbf(m, 2)} mg/L, écart-type ${nbf(s, 2)} mg/L.`} style={{ display: 'block', maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0' }}>
      <text x={x0} y="20" fontSize="14.5" fontWeight="700" fill={C.ink}>Période préparatoire : {v.length} jours sans anomalie</text>
      <line x1={x0} x2={x1} y1="112" y2="112" stroke={C.gris}/>
      {graduations(lo, hi).map(([x, d], i) => <g key={i}><line x1={X(x)} x2={X(x)} y1="112" y2="117" stroke={C.gris}/><text x={X(x)} y="131" textAnchor="middle" fontSize="13" fill={C.gris}>{nbf(x, d)}</text></g>)}
      <text x={x1} y="146" textAnchor="end" fontSize="12.5" fill={C.gris}>mg/L</text>
      <line x1={X(m)} x2={X(m)} y1="34" y2="112" stroke={C.bleu} strokeWidth="2"/>
      <text x={X(m) + 6} y="44" fontSize="13" fontWeight="700" fill={C.bleu} style={halo}>m</text>
      <g stroke={C.vert} strokeWidth="2.2"><line x1={X(m)} x2={X(m + s)} y1="58" y2="58"/><line x1={X(m + s)} x2={X(m + s)} y1="52" y2="64"/></g>
      <text x={(X(m) + X(m + s)) / 2} y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.vert} style={halo}>s</text>
      {pts.map((p, i) => <circle key={i} cx={X(p.x)} cy={104 - p.n * 11} r="5" fill={C.bleu} fillOpacity="0.85" stroke="#fff" strokeWidth="1.2"/>)}
    </svg>);
}

// ───────────────────────── Carte pour les exercices (neutre, sans réponse) ─────────────────────────
export function SchemaCarteCtrl({ v, m, s, titre = 'Carte de contrôle', u = 'mg/L' }) {
  return <div style={{ maxWidth: 520, margin: '0 auto' }}><SvgCarte v={v} nj={Math.max(v.length, 10)} m={m} s={s} titre={titre} etroit montre={{ surv: true, action: true, valeurs: true }} label={`${titre} : ligne centrale ${nbf(m, 1)} ${u}, limites de surveillance à ± 2 s et d’action à ± 3 s (s = ${nbf(s, 2)} ${u}), ${v.length} résultats.`}/></div>;
}
