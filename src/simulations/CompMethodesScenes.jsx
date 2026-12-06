import { useId, useState, useEffect, useRef } from "react";
import * as M from "./compMethodesModele";

// Scènes SVG de la simulation « Comparer deux méthodes » (viewBox 520 × 330, texte ≥ 13).
const COUL = M.COUL;
const GRIS = '#475569', ENCRE = '#0f172a';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };
const nbf = M.nbf;

// Une « goutte » : un point de la burette = un titrage
const Goutte = ({ x, y, c, r = 8 }) => (
  <g>
    <path d={`M${x} ${y - r * 1.9} C ${x + r * 0.2} ${y - r * 1.2} ${x + r} ${y - r * 0.5} ${x + r} ${y + r * 0.2} A ${r} ${r} 0 1 1 ${x - r} ${y + r * 0.2} C ${x - r} ${y - r * 0.5} ${x - r * 0.2} ${y - r * 1.2} ${x} ${y - r * 1.9} Z`}
      fill={c} fillOpacity="0.88" stroke="#fff" strokeWidth="1.5"/>
    <ellipse cx={x - r * 0.35} cy={y - r * 0.1} rx={r * 0.22} ry={r * 0.38} fill="#fff" fillOpacity="0.55"/>
  </g>);

// Place les gouttes côte à côte sans suggérer un classement : rang pseudo-aléatoire fixe
const rangs = n => { const mult = [3, 5, 7, 11, 13].find(m => { let a = m, b = n; while (b) [a, b] = [b, a % b]; return a === 1; }) || 1; return j => (j * mult + 1) % n; };
const echelle = groupes => {
  const tous = groupes.flatMap(g => g.v);
  const min = Math.min(...tous), max = Math.max(...tous);
  let lo = min, hi = max;
  const ref = Math.max(Math.abs(min), Math.abs(max), 1e-12), marge = Math.max((hi - lo) * 0.3, ref * 0.01);
  lo -= marge; hi += marge;
  if (min >= 0 && lo < 0) lo = 0;   // une concentration n'est jamais négative : pas d'axe sous zéro
  const p10 = 10 ** Math.floor(Math.log10((hi - lo) / 5));
  const pas = [1, 2, 5, 10].map(m => m * p10).find(p => (hi - lo) / p <= 6) || 10 * p10;
  const g0 = Math.floor(lo / pas + 1e-9) * pas, g1 = Math.ceil(hi / pas - 1e-9) * pas, dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)), ticks = [];
  for (let t = g0; t <= g1 + pas / 2; t += pas) ticks.push(Number(t.toFixed(dec + 2)));
  return { lo: g0, hi: g1, ticks, pas, dec };
};

// Nuages de gouttes par méthode : moyenne, bande ± s, flèches « dispersion » et « écart entre méthodes »
export function SceneNuages({ groupes, moyennes = false, fleches = false, bande = false, titre }) {
  const g = groupes.filter(x => x.v.length > 0).slice(0, 4);
  const W = 520, H = 350, X0 = 78, X1 = 384, Y0 = 34, Y1 = 276;
  const e = echelle(g), y = v => Y1 - (v - e.lo) / (e.hi - e.lo) * (Y1 - Y0);
  const dec = e.dec;
  const col = i => X0 + (i + 0.5) * (X1 - X0) / g.length;
  const m = g.map(x => M.moyenne(x.v)), s = g.map(x => M.ecartType(x.v));
  const desc = `Gouttes : ${g.map(x => `${x.nom}, ${x.v.length} résultats de ${M.nbs(Math.min(...x.v))} à ${M.nbs(Math.max(...x.v))} mmol/L`).join(' ; ')}.`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={desc} style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {titre && <text x={W / 2} y="22" textAnchor="middle" fontSize="14" fontWeight="700" fill={ENCRE}>{titre}</text>}
      {e.ticks.map(t => <g key={t}><line x1={X0 - 4} x2={X1 + 10} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth="1"/>
        <text x={X0 - 9} y={y(t) + 4.5} textAnchor="end" fontSize="13" fill={GRIS}>{nbf(t, dec)}</text></g>)}
      <text x="16" y={(Y0 + Y1) / 2} fontSize="13" fill={GRIS} textAnchor="middle" transform={`rotate(-90 16 ${(Y0 + Y1) / 2})`}>c (mmol/L)</text>
      <line x1={X0} x2={X0} y1={Y0 - 4} y2={Y1 + 4} stroke="#94a3b8" strokeWidth="1.5"/>
      {g.map((x, i) => {
        const c = COUL[i], cx = col(i), n = x.v.length;
        const rg = rangs(n), ordre = x.v.map((v, j) => ({ v, j, r: rg(j) }));
        return (<g key={x.nom + i}>
          {bande && Number.isFinite(s[i]) && <rect x={cx - 52} y={y(m[i] + s[i])} width="104" height={Math.max(2, y(m[i] - s[i]) - y(m[i] + s[i]))} rx="6" fill={c} fillOpacity="0.14" stroke={c} strokeOpacity="0.5" strokeDasharray="4 3"/>}
          {ordre.map(o => <Goutte key={o.j} x={cx + (o.r - (n - 1) / 2) * Math.min(15, 70 / n)} y={y(o.v)} c={c}/>)}
          {moyennes && <g><line x1={cx - 60} x2={cx + 60} y1={y(m[i])} y2={y(m[i])} stroke={c} strokeWidth="3"/>
            <text x={cx} y={Y1 + 56} textAnchor="middle" fontSize="13" fontWeight="700" fill={c}>moyenne {M.nbs(m[i])}</text></g>}
          <text x={cx} y={Y1 + 22} textAnchor="middle" fontSize={x.nom.length > 16 ? 12.5 : 14} fontWeight="700" fill={c}>{x.nom.length > 24 ? x.nom.slice(0, 23) + '…' : x.nom}</text>
          <text x={cx} y={Y1 + 39} textAnchor="middle" fontSize="12.5" fill={GRIS}>{n} essais</text>
        </g>);
      })}
      {fleches && g.length >= 2 && <g>
        {/* dispersion dans la première méthode */}
        <g stroke={COUL[0]} strokeWidth="2.5" fill="none"><line x1={col(0) + 72} x2={col(0) + 72} y1={y(Math.max(...g[0].v))} y2={y(Math.min(...g[0].v))}/><line x1={col(0) + 66} x2={col(0) + 78} y1={y(Math.max(...g[0].v))} y2={y(Math.max(...g[0].v))}/><line x1={col(0) + 66} x2={col(0) + 78} y1={y(Math.min(...g[0].v))} y2={y(Math.min(...g[0].v))}/></g>
        {/* écart entre les moyennes */}
        <line x1={col(0) + 60} x2={X1 + 22} y1={y(m[0])} y2={y(m[0])} stroke="#ea580c" strokeDasharray="5 4" strokeWidth="1.5"/>
        <line x1={col(1) + 60} x2={X1 + 22} y1={y(m[1])} y2={y(m[1])} stroke="#ea580c" strokeDasharray="5 4" strokeWidth="1.5"/>
        <g stroke="#ea580c" strokeWidth="3" fill="#ea580c">
          <line x1={X1 + 22} x2={X1 + 22} y1={y(m[0]) + (m[0] > m[1] ? 6 : -6)} y2={y(m[1]) + (m[0] > m[1] ? -6 : 6)}/>
          <path d={`M${X1 + 22} ${y(m[0])} l-6 ${m[0] > m[1] ? 11 : -11} h12 z`} stroke="none"/><path d={`M${X1 + 22} ${y(m[1])} l-6 ${m[0] > m[1] ? -11 : 11} h12 z`} stroke="none"/></g>
      </g>}
      {fleches && g.length >= 2 && <g fontSize="13" fontWeight="700">
        <text x={W - 6} y={Math.min(y(m[0]), y(m[1])) + Math.abs(y(m[0]) - y(m[1])) / 2 - 8} textAnchor="end" fill="#c2410c" style={halo}>écart entre</text>
        <text x={W - 6} y={Math.min(y(m[0]), y(m[1])) + Math.abs(y(m[0]) - y(m[1])) / 2 + 8} textAnchor="end" fill="#c2410c" style={halo}>méthodes</text>
        <text x={col(0) + 84} y={y(M.moyenne(g[0].v)) - Math.abs(y(Math.max(...g[0].v)) - y(M.moyenne(g[0].v))) - 8} fill={COUL[0]} style={halo}>dispersion</text>
      </g>}
    </svg>);
}

// Deux barres : variabilité entre méthodes et dans les méthodes (par degré de liberté) ; leur rapport est Fexp
export function SceneBarres({ a, avecRapport = true }) {
  const W = 520, H = 200, X0 = 20, L = 470;
  const vmax = Math.max(a.msInter, a.msIntra, 1e-12);
  const wI = Math.max(3, a.msInter / vmax * L), wA = Math.max(3, a.msIntra / vmax * L);
  const rapport = Number.isFinite(a.F) ? nbf(a.F, a.F < 10 ? 2 : 1) : '—';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Variabilité entre les méthodes : ${nbf(a.msInter, 4)} ; variabilité dans les méthodes : ${nbf(a.msIntra, 4)} ; rapport ${rapport}.`} style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <text x={X0} y="30" fontSize="14.5" fontWeight="700" fill="#c2410c">Variabilité entre les méthodes</text>
      <rect x={X0} y="38" width={L} height="26" rx="6" fill="#fff7ed"/>
      <rect x={X0} y="38" width={wI} height="26" rx="6" fill="#ea580c"/>
      <text x={wI > 90 ? X0 + 10 : X0 + wI + 8} y="57" fontSize="13.5" fontWeight="700" fill={wI > 90 ? '#fff' : ENCRE}>{nbf(a.msInter, 4)}</text>
      <text x={X0} y="94" fontSize="14.5" fontWeight="700" fill="#0369a1">Variabilité dans les méthodes (la dispersion)</text>
      <rect x={X0} y="102" width={L} height="26" rx="6" fill="#e0f2fe"/>
      <rect x={X0} y="102" width={wA} height="26" rx="6" fill="#0369a1"/>
      <text x={wA > 90 ? X0 + 10 : X0 + wA + 8} y="121" fontSize="13.5" fontWeight="700" fill={wA > 90 ? '#fff' : ENCRE}>{nbf(a.msIntra, 4)}</text>
      {avecRapport && <g>
        <line x1={X0} x2={W - X0} y1="146" y2="146" stroke="#cbd5e1"/>
        <text x={W / 2 - 70} y="177" textAnchor="end" fontSize="16" fontWeight="700" fill={ENCRE}>Fexp =</text>
        <text x={W / 2 - 38} y="165" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#c2410c">barre orange</text>
        <line x1={W / 2 - 90 + 10} x2={W / 2 + 14} y1="171" y2="171" stroke={ENCRE} strokeWidth="1.8"/>
        <text x={W / 2 - 38} y="187" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369a1">barre bleue</text>
        <text x={W / 2 + 26} y="177" fontSize="16" fontWeight="700" fill={ENCRE}>= {rapport}</text></g>}
    </svg>);
}

// Cloche de Fisher : zone de rejet 5 %, position de Fexp
export function SceneFisher({ d1, d2, F, montreF = true, montreSeuil = true }) {
  const uid = useId().replace(/:/g, '');
  const W = 520, H = 292, X0 = 34, X1 = 496, Y0 = 26, Y1 = 192;
  const fc = M.fCritique(d1, d2);
  const xmax = Math.max(fc * 2.4, Math.min((F || 0) * 1.15, fc * 4), 8);
  const px = x => X0 + Math.min(x, xmax) / xmax * (X1 - X0);
  const xs = Array.from({ length: 160 }, (_, i) => 0.2 + (xmax - 0.2) * i / 159);
  const dens = xs.map(x => M.densiteF(x, d1, d2));
  const dmax = Math.min(Math.max(...dens.filter(Number.isFinite)), d1 === 1 ? 0.6 : 2);
  const py = d => Y1 - Math.min(d, dmax) / dmax * (Y1 - Y0 - 14);
  const chemin = i0 => xs.map((x, i) => i >= i0 ? `${px(x).toFixed(1)} ${py(dens[i]).toFixed(1)}` : null).filter(Boolean);
  const iseuil = xs.findIndex(x => x >= fc);
  const courbe = 'M' + chemin(0).join(' L');
  const zone = `M${px(fc).toFixed(1)} ${Y1} L${px(fc).toFixed(1)} ${py(M.densiteF(fc, d1, d2)).toFixed(1)} ` + chemin(Math.max(iseuil, 0)).slice(1).map(p => 'L' + p).join(' ') + ` L${px(xmax).toFixed(1)} ${Y1} Z`;
  const rouge = montreF && F > fc;
  const horsCadre = F > xmax, fx = horsCadre ? X1 - 4 : px(F || 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Loi de Fisher à ${d1} et ${d2} degrés de liberté. Ftable ${nbf(fc, 2)}.${montreF ? ` Fexp = ${nbf(F, 2)}, ${F > fc ? 'dans' : 'hors de'} la zone de rejet.` : ''}`} style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <defs><linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd"/><stop offset="1" stopColor="#e0f2fe"/></linearGradient></defs>
      <path d={`${courbe} L${px(xmax)} ${Y1} L${px(0.2)} ${Y1} Z`} fill={`url(#g${uid})`}/>
      {montreSeuil && <path d={zone} fill="#dc2626" fillOpacity="0.7" stroke="#dc2626" strokeWidth="3" strokeLinejoin="round"/>}
      <path d={courbe} fill="none" stroke="#0369a1" strokeWidth="2.5"/>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke="#94a3b8" strokeWidth="1.5"/>
      {[0, 2, 4, 6, 8, 10, 12, 15, 20].filter(t => t < xmax - 0.4).map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={Y1} y2={Y1 + 5} stroke="#94a3b8"/><text x={px(t)} y={Y1 + 20} textAnchor="middle" fontSize="12.5" fill={GRIS}>{t}</text></g>)}
      <text x={X0} y={Y1 + 70} fontSize="13" fill={GRIS}>valeur de F →</text>
      {montreSeuil && <g>
        <line x1={px(fc)} x2={px(fc)} y1={Y0 + 20} y2={Y1} stroke="#991b1b" strokeWidth="2" strokeDasharray="5 3"/>
        <text x={px(fc)} y={Y0 + 12} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#991b1b" style={halo}>Ftable = {nbf(fc, 2)}</text>
        <g stroke="#991b1b" strokeWidth="2.5" fill="none"><line x1={px(fc)} x2={X1} y1={Y1 + 36} y2={Y1 + 36}/><line x1={px(fc)} x2={px(fc)} y1={Y1 + 30} y2={Y1 + 42}/><line x1={X1} x2={X1} y1={Y1 + 30} y2={Y1 + 42}/></g>
        <text x={(px(fc) + X1) / 2} y={Y1 + 58} textAnchor="middle" fontSize="13" fontWeight="700" fill="#7f1d1d">zone rouge : 5 % des cas les plus extrêmes</text></g>}
      {montreF && Number.isFinite(F) && <g>
        <line x1={fx} x2={fx} y1={Y0 + 36} y2={Y1} stroke={rouge ? '#dc2626' : '#15803d'} strokeWidth="3.5"/>
        <path d={`M${fx} ${Y1} l-7 -13 h14 z`} fill={rouge ? '#dc2626' : '#15803d'}/>
        <rect x={Math.max(X0, Math.min(fx - 46, X1 - 92))} y={Y0 + 34 - 22} width="92" height="22" rx="6" fill={rouge ? '#dc2626' : '#15803d'}/>
        <text x={Math.max(X0, Math.min(fx - 46, X1 - 92)) + 46} y={Y0 + 34 - 6} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#fff">Fexp = {nbf(F, F < 10 ? 2 : 1)}{horsCadre ? ' ▶' : ''}</text></g>}
    </svg>);
}

// « Refaire le TP » : histogramme des Fexp obtenus sur de nombreuses répétitions
export function SceneRepetition({ res, n }) {
  const W = 520, H = 276, X0 = 30, X1 = 496, Y0 = 34, Y1 = 192;
  const { Fs, fcrit, part } = res, nb = 24;
  const xmax = Math.max(fcrit * 3, 10), larg = xmax / nb;
  const haut = Array(nb).fill(0); let hors = 0;
  Fs.forEach(f => { if (f >= xmax) hors++; else haut[Math.floor(f / larg)]++; });
  const hmax = Math.max(...haut, 1), bw = (X1 - 40 - X0) / nb;
  const fx = X0 + fcrit / xmax * (X1 - 40 - X0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${Fs.length} répétitions du TP avec ${n} essais par méthode : Fexp dépasse Ftable ${nbf(fcrit, 2)} dans ${nbf(part * 100, 1)} % des cas.`} style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {haut.map((h, i) => { const x = X0 + i * bw, rej = (i + 0.5) * larg > fcrit, hh = h / hmax * (Y1 - Y0);
        return <rect key={i} x={x + 1} y={Y1 - hh} width={bw - 2} height={Math.max(hh, h ? 1.5 : 0)} rx="2" fill={rej ? '#dc2626' : '#0369a1'} fillOpacity={rej ? 0.85 : 0.8}/>; })}
      {hors > 0 && <g><rect x={X1 - 34} y={Y1 - Math.max(hors / hmax * (Y1 - Y0), 3)} width="30" height={Math.max(hors / hmax * (Y1 - Y0), 3)} rx="2" fill="#dc2626" fillOpacity="0.85"/><text x={X1 - 19} y={Y1 - Math.max(hors / hmax * (Y1 - Y0), 3) - 6} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#991b1b">{hors}</text><text x={X1 - 19} y={Y1 + 34} textAnchor="middle" fontSize="12" fill={GRIS}>plus de</text><text x={X1 - 19} y={Y1 + 47} textAnchor="middle" fontSize="12" fill={GRIS}>{nbf(xmax, 0)}</text></g>}
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke="#94a3b8" strokeWidth="1.5"/>
      <line x1={fx} x2={fx} y1={Y0 - 6} y2={Y1} stroke="#991b1b" strokeWidth="2" strokeDasharray="5 3"/>
      <text x={fx + 6} y={Y0 + 4} fontSize="13" fontWeight="700" fill="#991b1b" style={halo}>Ftable</text>
      {[0, 5, 10, 15, 20].filter(t => t < xmax - 1).map(t => <text key={t} x={X0 + t / xmax * (X1 - 40 - X0)} y={Y1 + 18} textAnchor="middle" fontSize="12.5" fill={GRIS}>{t}</text>)}
      <text x={X0} y={Y1 + 40} fontSize="12.5" fill={GRIS}>valeur de Fexp →</text>
      <text x={W / 2} y={H - 12} textAnchor="middle" fontSize="16" fontWeight="700" fill={ENCRE}>Fexp dépasse Ftable dans <tspan fill="#b91c1c">{nbf(part * 100, 1)} %</tspan> des {Fs.length} TP</text>
    </svg>);
}

// « Sur 100 TP » : 100 carrés, ceux en rouge sont les TP qui concluent à tort (part arrondie à l'unité, répartis régulièrement)
export function PictoCent({ part, detecte }) {
  const k = Math.max(0, Math.min(100, Math.round(part * 100))), rouge = new Set(Array.from({ length: k }, (_, j) => Math.floor((j + 0.5) * 100 / Math.max(k, 1))));
  return (
    <svg viewBox="0 0 520 92" width="100%" role="img" aria-label={detecte ? `Sur 100 TP avec un vrai écart, ${k} le détectent (carrés rouges).` : `Sur 100 TP, ${k} concluent à tort à une différence (carrés rouges).`} style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <rect x="2" y="2" width="516" height="88" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      {Array.from({ length: 100 }, (_, i) => <rect key={i} x={14 + (i % 50) * 9.9} y={12 + Math.floor(i / 50) * 13} width="8" height="10" rx="2" fill={rouge.has(i) ? '#dc2626' : '#bae6fd'}/>)}
      {detecte
        ? <><text x="260" y="62" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">Sur 100 TP avec un vrai écart : <tspan fill="#b91c1c">{k}</tspan> le détectent (rouge)</text>
          <text x="260" y="80" textAnchor="middle" fontSize="12.5" fill="#475569">Les {100 - k} autres (bleu clair) concluent « aucun écart » alors qu’il existe.</text></>
        : <><text x="260" y="62" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">Sur 100 TP identiques : <tspan fill="#b91c1c">{k}</tspan> fausses alarmes (en rouge)</text>
          <text x="260" y="80" textAnchor="middle" fontSize="12.5" fill="#475569">Un tirage au sort ne donne jamais exactement 5 : il varie d’un tirage à l’autre.</text></>}
    </svg>);
}

// Table de Fisher (5 %) telle que l'élève la lit : cellule repérée en orange
export function TableFisher({ d1 = null, d2 = null, haut = 250 }) {
  const cell = { padding: '3px 8px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', fontSize: 14, fontVariantNumeric: 'tabular-nums' };
  const col = M.DDL1_TABLE.slice(0, 4);
  return (
    <div style={{ maxHeight: haut, overflowY: 'auto', border: '1.5px solid #cbd5e1', borderRadius: 10, background: '#fff' }} tabIndex={0} role="region" aria-label="Table de Fisher à 5 %">
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <caption style={{ captionSide: 'top', fontSize: 13, fontWeight: 700, color: '#334155', padding: '5px 8px', textAlign: 'left' }}>Table de Fisher, risque de 5 % : Ftable selon ddl₁ (colonne) et ddl₂ (ligne)</caption>
        <thead><tr style={{ position: 'sticky', top: 0, background: '#e0f2fe' }}><th style={{ ...cell, fontWeight: 700 }}>ddl₂ ↓ · ddl₁ →</th>{col.map(c => <th key={c} style={{ ...cell, fontWeight: 700 }}>{c}</th>)}</tr></thead>
        <tbody>{M.DDL2_TABLE.map(r => <tr key={r}><th style={{ ...cell, fontWeight: 700, background: '#f1f5f9' }}>{r}</th>
          {col.map(c => { const ici = c === d1 && r === d2; return <td key={c} style={{ ...cell, background: ici ? '#fed7aa' : undefined, fontWeight: ici ? 700 : 400 }}>{M.nbf(M.fTable(c, r), 2)}</td>; })}</tr>)}</tbody>
      </table>
    </div>);
}

// Table de Fisher en fenêtre : un bouton l'ouvre par-dessus la page (Échap, clic à côté ou « Fermer » pour revenir)
export function BoutonTable({ d1 = null, d2 = null, etiquette = 'Ouvrir la table de Fisher' }) {
  const [ouvert, setOuvert] = useState(false), fermer = useRef(null), titre = useId();
  useEffect(() => {
    if (!ouvert) return undefined;
    const clavier = ev => { if (ev.key === 'Escape') setOuvert(false); };
    document.addEventListener('keydown', clavier);
    fermer.current?.focus();
    return () => document.removeEventListener('keydown', clavier);
  }, [ouvert]);
  return (<>
    <button type="button" onClick={() => setOuvert(true)} style={{ minHeight: 42, padding: '8px 14px', borderRadius: 10, border: '1.5px solid #0369a1', background: '#e0f2fe', color: '#075985', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>📋 {etiquette}</button>
    {ouvert && <div onClick={() => setOuvert(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <div role="dialog" aria-modal="true" aria-labelledby={titre} onClick={ev => ev.stopPropagation()} style={{ background: '#fff', borderRadius: 14, padding: 14, width: 'min(560px, 100%)', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 12px 40px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <strong id={titre} style={{ fontSize: 16, color: '#0f172a' }}>Table de Fisher, risque de 5 %</strong>
          <button ref={fermer} type="button" onClick={() => setOuvert(false)} style={{ minHeight: 40, padding: '6px 14px', borderRadius: 10, border: '1.5px solid #94a3b8', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>Fermer</button>
        </div>
        <TableFisher d1={d1} d2={d2} haut={420}/>
        <div style={{ fontSize: 13, color: '#475569', marginTop: 8 }}>Lecture : colonne = ddl₁, ligne = ddl₂. Ftable est le nombre à l’intersection.</div>
      </div>
    </div>}
  </>);
}
