// Scènes de la simulation 450 « Protéger un support : rayonnements UV, eau et corrosion » :
//  • Panneau : panneau exposé au soleil et à la pluie qui vieillit (farinage, jaunissement, rouille sous le film, rouille à une rayure,
//    bois grisé, écaillage, humidité, efflorescences, mousses) ; on raye le film d’un clic ;
//  • Coupe : « vu de près », coupe du film : UV absorbés ou non selon la profondeur, radicaux en surface, HALS, absorbant UV,
//    eau qui perle ou pénètre, pigment anticorrosion, charges lamellaires ;
//  • GrapheBrillant : brillant au cours des années (essais gardés) ;
//  • schémas des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import * as M from "./protModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b', VIOLET = '#7c3aed';
const ROUILLE = '#9a3412';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9, op = 1 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g opacity={op}><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, u) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b), k = Math.max(0, Math.min(1, u)); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
function useSansDefilement(actif) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false });
    return () => { el.removeEventListener('touchstart', stop); };
  }, [actif]);
  return ref;
}

// ---------- panneau exposé ----------
const PX0 = 60, PX1 = 300, PY0 = 86, PY1 = 286;            // panneau
const RAYURE = [[96, 150], [214, 214]];                     // rayure au cutter (début, fin)
export function Panneau({ o, d, t = 0, ciel = true, onRayer, invite = false, etroit = false, titre, legende = true, etiquettes = true }) {
  const f = etroit ? 1.25 : 1, sup = o.sup, C = M.CLIMATS[o.climat] || M.CLIMATS.ville, refP = useSansDefilement(!!onRayer);
  const W = PX1 - PX0, H = PY1 - PY0;
  const tags = [];
  let corps;
  if (sup === 'acier') {
    const far = d.farinage || 0, jau = d.jaunissement || 0, rou = d.rouille || 0, ray = d.rayure || 0;
    const fond = mix('#f8fafc', '#eadb9a', 0.85 * jau);
    const nP = Math.round(90 * far), nC = Math.round(16 * rou);
    corps = <g>
      <rect x={PX0} y={PY0} width={W} height={H} rx="4" fill={fond} stroke="#94a3b8" strokeWidth="1.5"/>
      {/* reflet de la peinture brillante */}
      <path d={`M ${PX0 + 30} ${PY0} L ${PX0 + 90} ${PY0} L ${PX0 + 20} ${PY1} L ${PX0 - 40 < PX0 ? PX0 : PX0} ${PY1} Z`} fill="#fff" opacity={0.75 * (1 - 0.9 * far)}/>
      <path d={`M ${PX0 + 110} ${PY0} L ${PX0 + 128} ${PY0} L ${PX0 + 58} ${PY1} L ${PX0 + 40} ${PY1} Z`} fill="#fff" opacity={0.6 * (1 - 0.9 * far)}/>
      {/* farinage : poudre blanche crayeuse, aspect mat */}
      {far > 0.02 && <rect x={PX0} y={PY0} width={W} height={H} rx="4" fill="#e7e5e4" opacity={0.35 * far}/>}
      {Array.from({ length: nP }, (_, i) => <circle key={`p${i}`} cx={PX0 + 6 + (W - 12) * rnd0(i + 11)} cy={PY0 + 6 + (H - 12) * rnd0(i + 47)} r={1.2 + 1.6 * rnd0(i + 3)} fill="#fff" stroke="#d6d3d1" strokeWidth=".5"/>)}
      {/* rouille sous le film : cloques et taches */}
      {Array.from({ length: nC }, (_, i) => { const cx = PX0 + 18 + (W - 36) * rnd0(i + 201), cy = PY0 + 18 + (H - 36) * rnd0(i + 301), r = 4 + 5 * rnd0(i + 401) * (0.6 + 0.6 * rou);
        return <g key={`c${i}`}><path d={`M ${cx} ${cy + r * 0.8} q ${r * 0.15} ${r * 1.2} 0 ${r * (1 + 2 * rou)}`} stroke={ROUILLE} strokeWidth={0.8 + 1.4 * rou} fill="none" opacity=".35"/>
          <circle cx={cx} cy={cy} r={r} fill="#c2410c" opacity=".55"/><circle cx={cx} cy={cy} r={r * 0.75} fill={mix('#fde68a', '#b45309', 0.6)} opacity=".8"/><circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.25} fill="#fff" opacity=".8"/></g>; })}
      {/* rayure */}
      {o.raye && <g>
        {ray > 0.03 && Array.from({ length: 6 }, (_, i) => { const u = (i + 0.5) / 6, x = RAYURE[0][0] + (RAYURE[1][0] - RAYURE[0][0]) * u, y = RAYURE[0][1] + (RAYURE[1][1] - RAYURE[0][1]) * u;
          return <path key={i} d={`M ${x} ${y} q ${2 - 4 * rnd0(i + 9)} ${30 * ray} ${1 - 2 * rnd0(i)} ${Math.min(PY1 - y - 4, 62 * ray)}`} stroke={ROUILLE} strokeWidth={2 + 2 * ray} fill="none" opacity=".6" strokeLinecap="round"/>; })}
        {ray > 0.03 && Array.from({ length: 14 }, (_, i) => { const u = i / 13, x = RAYURE[0][0] + (RAYURE[1][0] - RAYURE[0][0]) * u + 4 * (rnd0(i + 61) - 0.5), y = RAYURE[0][1] + (RAYURE[1][1] - RAYURE[0][1]) * u + 4 * (rnd0(i + 67) - 0.5);
          return <g key={`ro${i}`}><ellipse cx={x} cy={y} rx={3 + 12 * ray * (0.6 + 0.6 * rnd0(i + 71))} ry={2 + 8 * ray * (0.6 + 0.6 * rnd0(i + 73))} fill="#b45309" opacity={0.25 + 0.3 * ray}/><circle cx={x + 2} cy={y - 1} r={1.5 + 4 * ray * rnd0(i + 79)} fill="#7c2d12" opacity=".55"/></g>; })}
        <line x1={RAYURE[0][0]} y1={RAYURE[0][1]} x2={RAYURE[1][0]} y2={RAYURE[1][1]} stroke="#475569" strokeWidth="2.2" strokeLinecap="round"/>
      </g>}
    </g>;
    if (far >= 0.25) tags.push(['farinage', PX0 + 70, PY0 + 40]);
    if (jau >= 0.25) tags.push(['jaunissement', PX0 + 200, PY0 + 30]);
    if (rou >= 0.25) tags.push(['rouille sous film', PX0 + 190, PY0 + 120]);
    if (o.raye) tags.push([ray >= 0.25 ? 'rouille à la rayure' : 'rayure', 214, 214]);
  } else if (sup === 'bois') {
    const gr = d.grisaillement || 0, ec = d.ecaillage || 0, hu = d.humidite || 0, n = 6, h = H / n;
    corps = <g>
      {Array.from({ length: n }, (_, i) => { const y = PY0 + i * h, c = mix(['#c8894a', '#d29a5b', '#bf8045'][i % 3], '#9ca3a0', 0.9 * gr);
        return <g key={i}><rect x={PX0} y={y} width={W} height={h - 1.5} fill={c} stroke="#7c4a1e" strokeWidth=".8"/>
          {Array.from({ length: 3 }, (_, j) => <path key={j} d={`M ${PX0} ${y + 7 + 9 * j} C ${PX0 + 60} ${y + 3 + 9 * j + 4 * rnd0(i * 3 + j)}, ${PX0 + 160} ${y + 12 + 9 * j - 4 * rnd0(i + j)}, ${PX1} ${y + 6 + 9 * j}`} fill="none" stroke={mix('#8b5a2b', '#6b7280', gr)} strokeWidth=".9" opacity=".55"/>)}</g>; })}
      {/* vernis brillant */}
      <rect x={PX0} y={PY0} width={W} height={H} fill="#fff7ed" opacity={0.18 * (1 - ec)}/>
      <path d={`M ${PX0 + 40} ${PY0} L ${PX0 + 80} ${PY0} L ${PX0 + 30} ${PY1} L ${PX0 + 4} ${PY1} Z`} fill="#fff" opacity={0.45 * (1 - ec)}/>
      {/* humidité : taches sombres et fentes */}
      {Array.from({ length: Math.round(9 * hu) }, (_, i) => <ellipse key={`h${i}`} cx={PX0 + 20 + (W - 40) * rnd0(i + 71)} cy={PY1 - 14 - 60 * rnd0(i + 81)} rx={10 + 14 * rnd0(i)} ry={5 + 5 * rnd0(i + 2)} fill="#27272a" opacity={0.12 + 0.18 * hu}/>)}
      {Array.from({ length: Math.round(5 * hu) }, (_, i) => { const x = PX0 + 30 + (W - 60) * rnd0(i + 91), y = PY0 + 10 + (H - 30) * rnd0(i + 93); return <path key={`f${i}`} d={`M ${x} ${y} l 8 2 l 6 -2 l 9 3 l 7 -1`} fill="none" stroke="#3f2a14" strokeWidth="1.3"/>; })}
      {/* écaillage du vernis : écailles soulevées, bois nu gris dessous */}
      {Array.from({ length: Math.round(18 * ec) }, (_, i) => { const x = PX0 + 16 + (W - 44) * rnd0(i + 131), y = PY0 + 10 + (H - 32) * rnd0(i + 151), a = 9 + 12 * rnd0(i + 171);
        const pts = Array.from({ length: 7 }, (_, k) => { const ang = k * 2 * Math.PI / 7, rr = a * (0.55 + 0.45 * rnd0(i * 7 + k + 191)); return `${(x + rr * Math.cos(ang) * 1.3).toFixed(1)},${(y + rr * Math.sin(ang) * 0.75).toFixed(1)}`; }).join(' ');
        return <g key={`e${i}`}><polygon points={pts} fill="#8f9491" stroke="#57534e" strokeWidth=".6"/><path d={`M ${x - a * 1.1} ${y - a * 0.35} q ${a * 0.9} ${-a * 0.5} ${a * 2} ${-a * 0.1}`} fill="none" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round"/></g>; })}
    </g>;
    if (gr >= 0.25) tags.push(['bois grisé', PX0 + 180, PY0 + 50]);
    if (ec >= 0.25) tags.push(['écaillage', PX0 + 120, PY0 + 110]);
    if (hu >= 0.25) tags.push(['humidité', PX0 + 150, PY1 - 30]);
  } else {
    const ef = d.efflorescences || 0, mo = d.mousses || 0;
    corps = <g>
      <rect x={PX0} y={PY0} width={W} height={H} fill="#b9b6ae" stroke="#78716c" strokeWidth="1.5"/>
      {[PY0 + H / 3, PY0 + 2 * H / 3].map(y => <line key={y} x1={PX0} x2={PX1} y1={y} y2={y} stroke="#8a857c" strokeWidth="1.2"/>)}
      {Array.from({ length: 70 }, (_, i) => <circle key={`b${i}`} cx={PX0 + 4 + (W - 8) * rnd0(i + 501)} cy={PY0 + 4 + (H - 8) * rnd0(i + 601)} r={0.8 + 1.2 * rnd0(i)} fill="#8a857c"/>)}
      {/* efflorescences : coulures blanches sous les joints */}
      {Array.from({ length: Math.round(12 * ef) }, (_, i) => { const x = PX0 + 14 + (W - 28) * rnd0(i + 701), y0 = [PY0 + H / 3, PY0 + 2 * H / 3, PY0 + 4][i % 3], L = 20 + 40 * ef * (0.6 + 0.8 * rnd0(i));
        return <path key={`ef${i}`} d={`M ${x - 6} ${y0} Q ${x} ${y0 + L * 0.6} ${x + 1} ${y0 + L} Q ${x + 3} ${y0 + L * 0.6} ${x + 8} ${y0} Z`} fill="#fff" opacity={0.55 + 0.4 * ef}/>; })}
      {/* mousses et algues */}
      {Array.from({ length: Math.round(16 * mo) }, (_, i) => { const x = PX0 + 8 + (W - 16) * rnd0(i + 801), y = i % 3 ? PY1 - 4 - 18 * rnd0(i + 811) : PY0 + 4 + 10 * rnd0(i + 821);
        return <ellipse key={`m${i}`} cx={x} cy={y} rx={6 + 9 * rnd0(i)} ry={3 + 4 * rnd0(i + 4)} fill={i % 2 ? '#4d7c0f' : '#65a30d'} opacity={0.5 + 0.4 * mo}/>; })}
    </g>;
    if (ef >= 0.25) tags.push(['efflorescences', PX0 + 120, PY0 + H / 3 + 30]);
    if (mo >= 0.25) tags.push(['mousses', PX0 + 60, PY1 - 10]);
  }
  const nPluie = Math.round(14 * C.eau), lgSoleil = 10 + 12 * C.uv;
  const label = `Panneau : ${M.SUPPORTS[sup].nom}, ${C.nom}, après ${M.nbf(t, 1)} an${t >= 2 ? 's' : ''} d’exposition. ` + (!etiquettes ? 'Observez son état.' : Object.entries(d).filter(([, v]) => v >= 0.15).map(([k, v]) => `${M.COURTS[k]} ${M.gravite(v)}`).join(', ') || 'aucun défaut visible') + '.';
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 460 360" className={onRayer ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 480, userSelect: 'none' }} role="img" aria-label={label}>
        <defs><linearGradient id="prot-ciel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient></defs>
        {ciel && <rect x="0" y="0" width="460" height="318" fill="url(#prot-ciel)" rx="12"/>}
        <rect x="0" y="318" width="460" height="42" fill="#d9f99d" opacity=".55"/>
        {/* soleil */}
        {ciel && <g transform="translate(398 48)">
          <g className="prot-soleil">{Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <line key={i} x1={Math.cos(a) * 30} y1={Math.sin(a) * 30} x2={Math.cos(a) * (30 + lgSoleil)} y2={Math.sin(a) * (30 + lgSoleil)} stroke="#f59e0b" strokeWidth="3" strokeLinecap="round"/>; })}</g>
          <circle r="24" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2"/>
        </g>}
        {ciel && <Tx x={398 - 34 - lgSoleil} y={30} a="end" s={12 * f} c="#b45309">soleil (UV)</Tx>}
        {/* rayons UV vers le panneau */}
        {ciel && [0, 1, 2].map(i => <Fl key={i} x1={372 - i * 10} y1={80 + i * 8} x2={312 - i * 8} y2={96 + i * 24} c={VIOLET} w={2} t={7} op={0.35 + 0.25 * C.uv}/>)}
        {/* pluie */}
        {ciel && <g className="prot-pluie">{Array.from({ length: nPluie }, (_, i) => { const x = 20 + 300 * rnd0(i + 901), y = 8 + 60 * rnd0(i + 911); return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 12} stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"/>; })}</g>}
        {ciel && <Tx x={22} y={20} a="start" s={12 * f} c={BLEU}>{o.climat === 'mer' ? 'pluie et embruns salés' : 'pluie'}</Tx>}
        {/* pieds du panneau */}
        <rect x={PX0 + 30} y={PY1} width="8" height="32" fill="#64748b"/><rect x={PX1 - 38} y={PY1} width="8" height="32" fill="#64748b"/>
        <g ref={refP} onClick={onRayer && !o.raye ? ev => { ev.stopPropagation(); onRayer(); } : undefined} style={onRayer && !o.raye ? { cursor: 'crosshair' } : undefined}
          role={onRayer && !o.raye ? 'button' : undefined} tabIndex={onRayer && !o.raye ? 0 : undefined} aria-label={onRayer && !o.raye ? 'Rayer le film au cutter' : undefined}
          onKeyDown={onRayer && !o.raye ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onRayer(); } } : undefined}>
          {corps}
          {invite && onRayer && !o.raye && <circle className="prot-pulse" cx={(RAYURE[0][0] + RAYURE[1][0]) / 2} cy={(RAYURE[0][1] + RAYURE[1][1]) / 2} r={etroit ? 26 : 20} fill="none" stroke={ORANGE} strokeWidth="3"/>}
        </g>
        {/* étiquettes des défauts visibles */}
        {etiquettes && tags.map(([txt, x, y], i) => { const yy = PY0 + 96 + i * 26 * f; return <g key={txt}><line x1={x} y1={y} x2={PX1 + 8} y2={yy - 4} stroke={INK} strokeWidth="1" opacity=".6"/><circle cx={x} cy={y} r="2.5" fill={INK}/>
          <Tx x={PX1 + 10} y={yy} a="start" s={12 * f} c={txt.includes('rouille') ? ROUILLE : INK}>{txt}</Tx></g>; })}
        <Tx x={(PX0 + PX1) / 2} y={344} s={12.5 * f} c={GRIS} w={600}>{`${M.SUPPORTS[sup].nom} — ${M.nbf(t, 1)} an${t >= 2 ? 's' : ''}`}</Tx>
      </svg>
      {legende && <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center', marginTop: 4 }}>{`film : ${M.SUPPORTS[sup].film}`}</div>}
    </div>);
}

// ---------- vu de près : coupe du film ----------
// o : situation ; montre : ensemble des éléments à montrer ('uv', 'radicaux', 'eau', 'corrosion')
export function Coupe({ o, d = {}, etroit = false, neutre = false, montre = ['uv', 'radicaux', 'eau'], titre = 'Vu de près : coupe du film et du support' }) {
  const f = etroit ? 1.3 : 1, sup = o.sup, add = o.add || {};
  const yF0 = 78, yF1 = sup === 'beton' ? 120 : 150, yS1 = 206, X0 = 16, X1 = 444;
  const filmH = yF1 - yF0, coulSup = sup === 'acier' ? '#94a3b8' : sup === 'bois' ? mix('#c8894a', '#9ca3a0', 0.9 * (d.grisaillement || 0)) : '#b9b6ae';
  // profondeur de pénétration des UV (fraction de l’épaisseur atteinte avec 10 % d’intensité)
  const pen = add.uv ? 0.35 : 1.6;
  const uvX = [60, 108, 156, 204];
  const nRad = Math.round((add.hals ? 2 : 9) * (o.pigment === 'anatase' && sup === 'acier' ? 1.5 : 1));
  const avecEau = montre.includes('eau'), avecUV = montre.includes('uv'), avecRad = montre.includes('radicaux') && sup !== 'beton';
  const corr = sup === 'acier' && montre.includes('corrosion');
  const legende = [];
  if (avecUV) legende.push([VIOLET, 'UV']);
  if (avecRad) legende.push([ROUGE, 'radicaux formés']);
  if (add.uv && sup !== 'beton') legende.push(['#eab308', 'absorbant UV']);
  if (add.hals && sup !== 'beton') legende.push([VERT, 'HALS']);
  if (avecEau) legende.push(['#3b82f6', 'eau']);
  if (corr && add.zinc) legende.push(['#64748b', 'phosphate de zinc']);
  if (corr && add.barriere) legende.push(['#a8a29e', 'paillettes (lamellaires)']);
  if (add.hydro && sup !== 'acier') legende.push(['#0ea5e9', 'hydrofuge']);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 460 218" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`Coupe : ${M.SUPPORTS[sup].film} sur ${M.SUPPORTS[sup].court}. ${avecUV ? (neutre ? 'Des UV arrivent à la surface du film.' : add.uv ? 'Les UV sont absorbés dans l’épaisseur du film, mais pas à sa surface.' : 'Les UV traversent le film jusqu’au support.') : ''} ${avecRad ? (add.hals ? 'Le HALS capte les radicaux, en surface comme en profondeur.' : 'Des radicaux se forment en surface et dans le film.') : ''} ${avecEau ? (add.hydro ? 'L’eau perle sur le matériau hydrofugé.' : 'L’eau pénètre.') : ''}`}>
        <defs>
          <linearGradient id="prot-uvf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={VIOLET} stopOpacity=".9"/><stop offset="1" stopColor={VIOLET} stopOpacity="0"/></linearGradient>
          <linearGradient id="prot-uvp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={VIOLET} stopOpacity=".9"/><stop offset="1" stopColor={VIOLET} stopOpacity=".55"/></linearGradient>
        </defs>
        {/* air */}
        <Tx x={X1 - 4} y={20} a="end" s={12 * f} c={GRIS} w={600}>air</Tx>
        {/* film */}
        {sup !== 'beton' && <rect x={X0} y={yF0} width={X1 - X0} height={filmH} fill={sup === 'acier' ? mix('#f8fafc', '#eadb9a', 0.8 * (d.jaunissement || 0)) : '#fef3c7'} stroke="#cbd5e1"/>}
        {sup !== 'beton' && <Tx x={X0 + 6} y={yF1 - 8} a="start" s={12 * f} c={INK}>{sup === 'acier' ? 'film de peinture (≈ 40 µm)' : 'vernis (≈ 40 µm)'}</Tx>}
        {/* support */}
        <rect x={X0} y={sup === 'beton' ? yF0 : yF1} width={X1 - X0} height={sup === 'beton' ? yS1 - yF0 : yS1 - yF1} fill={coulSup} stroke={VERRE}/>
        {sup === 'beton' && Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={X0 + 20 + 400 * rnd0(i + 3)} cy={yF0 + 12 + 100 * rnd0(i + 7)} rx="7" ry="4" fill="#8a857c"/>)}
        {sup === 'beton' && add.hydro && <rect x={X0} y={yF0} width={X1 - X0} height="34" fill="#0ea5e9" opacity=".18"/>}
        <Tx x={X1 - 6} y={yS1 - 8} a="end" s={12 * f} c={INK}>{sup === 'acier' ? 'acier' : sup === 'bois' ? 'bois' : 'béton'}</Tx>
        {sup === 'beton' && add.hydro && <Tx x={X1 - 6} y={yF0 + 24} a="end" s={11.5 * f} c="#0369a1">couche hydrofugée</Tx>}
        {/* absorbant UV et HALS répartis dans le film */}
        {sup !== 'beton' && add.uv && Array.from({ length: 26 }, (_, i) => <circle key={`a${i}`} cx={X0 + 10 + (X1 - X0 - 20) * rnd0(i + 41)} cy={yF0 + 5 + (filmH - 10) * rnd0(i + 61)} r="2.6" fill="#eab308"/>)}
        {sup !== 'beton' && add.hals && Array.from({ length: 16 }, (_, i) => { const x = X0 + 12 + (X1 - X0 - 24) * rnd0(i + 81), y = yF0 + 5 + (filmH - 10) * rnd0(i + 97); return <polygon key={`h${i}`} points={Array.from({ length: 6 }, (_, k) => `${x + 4 * Math.cos(k * Math.PI / 3)},${y + 4 * Math.sin(k * Math.PI / 3)}`).join(' ')} fill={VERT}/>; })}
        {/* charges lamellaires et pigment anticorrosion */}
        {corr && add.barriere && Array.from({ length: 22 }, (_, i) => <rect key={`l${i}`} x={X0 + 8 + 400 * rnd0(i + 121)} y={yF0 + 8 + (filmH - 16) * rnd0(i + 131)} width="26" height="3" fill="#a8a29e"/>)}
        {corr && add.zinc && Array.from({ length: 14 }, (_, i) => <rect key={`z${i}`} x={X0 + 10 + 400 * rnd0(i + 141)} y={yF1 - 14 - 22 * rnd0(i + 151)} width="6" height="6" fill="#64748b"/>)}
        {/* UV qui pénètrent */}
        {avecUV && uvX.map((x, i) => { const yb = sup === 'beton' ? yF0 + 30 : Math.min(yF1 + 6, yF0 + filmH * pen); return <g key={i}>
          <line x1={x} y1="14" x2={x} y2={yF0} stroke={VIOLET} strokeWidth="3"/><polygon points={`${x - 5},${yF0 - 8} ${x + 5},${yF0 - 8} ${x},${yF0}`} fill={VIOLET}/>
          <rect x={x - 2} y={yF0} width="4" height={Math.max(0, yb - yF0)} fill={add.uv && sup !== 'beton' ? 'url(#prot-uvf)' : 'url(#prot-uvp)'}/>
        </g>; })}
        {avecUV && <Tx x={uvX[0] - 8} y={34} a="end" s={12 * f} c={VIOLET}>UV</Tx>}
        {avecUV && sup === 'bois' && !add.uv && <Tx x={uvX[3] + 16} y={yF1 + 22} a="start" s={11.5 * f} c="#57534e">les UV atteignent le bois</Tx>}
        {avecUV && add.uv && sup !== 'beton' && <Tx x={uvX[3] + 16} y={yF0 + filmH * 0.62} a="start" s={11.5 * f} c="#a16207">absorbés en profondeur</Tx>}
        {/* radicaux en surface et dans le film */}
        {avecRad && Array.from({ length: nRad }, (_, i) => { const x = X0 + 14 + 250 * rnd0(i + 171), y = yF0 + (i % 3 === 0 ? 4 : 4 + (add.uv ? 4 : filmH - 12) * rnd0(i + 181));
          return <g key={`r${i}`}><circle cx={x} cy={y} r="4" fill={ROUGE}/><text x={x + 5} y={y - 2} fontSize="10" fill={ROUGE} fontWeight="800">•</text></g>; })}
        {avecRad && <Tx x={uvX[1] + 10} y={yF0 - 14} a="start" s={11.5 * f} c={ROUGE}>{add.hals ? 'radicaux captés' : 'radicaux en surface'}</Tx>}
        {/* eau */}
        {avecEau && (() => { const x = 360, sec = add.hydro || (sup === 'acier' && add.barriere); return <g>
          {[0, 1, 2].map(i => <path key={i} d={`M ${x - 30 + 24 * i} ${16 + 10 * (i % 2)} q -5 8 0 12 q 5 -4 0 -12 Z`} fill="#3b82f6" opacity=".85"/>)}
          {sec || sup === 'acier' ? <g>{[0, 1, 2].map(i => <ellipse key={i} cx={x - 34 + 26 * i} cy={yF0 - 5} rx="9" ry="5" fill="#3b82f6" opacity=".8"/>)}</g>
            : <path d={`M ${x - 40} ${yF0} q 20 ${(sup === 'beton' ? 60 : 50)} 50 ${(sup === 'beton' ? 70 : 60)} q 20 -10 30 -70 Z`} fill="#3b82f6" opacity=".3"/>}
          <Tx x={x} y={56} s={11.5 * f} c="#1d4ed8">{sec ? 'l’eau perle' : sup === 'acier' ? 'l’eau diffuse lentement' : 'l’eau pénètre'}</Tx>
          {sup === 'acier' && !sec && corr && <path d={`M ${x - 20} ${yF0 + 4} q 6 ${filmH * 0.3} -2 ${filmH * 0.5} q -6 ${filmH * 0.2} 4 ${filmH * 0.45}`} fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 3"/>}
        </g>; })()}
        {/* corrosion sous le film */}
        {corr && (d.rouille || 0) > 0.05 && Array.from({ length: Math.round(8 * d.rouille) + 1 }, (_, i) => <ellipse key={`o${i}`} cx={X0 + 30 + 380 * rnd0(i + 211)} cy={yF1} rx={8 + 10 * d.rouille} ry={4 + 3 * d.rouille} fill="#c2410c" opacity=".8"/>)}
        {corr && (d.rouille || 0) > 0.15 && <Tx x={X0 + 6} y={yF1 + 22} a="start" s={11.5 * f} c={ROUILLE}>rouille sous le film</Tx>}
      </svg>
      {legende.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', justifyContent: 'center', fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>
        {legende.map(([c, l]) => <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: c, display: 'inline-block' }}/>{l}</span>)}
      </div>}
    </div>);
}

// ---------- brillant au cours du temps ----------
// courbes : [{ pts: [{t, b}], couleur, nom }] ; tCur : instant en cours
export function GrapheBrillant({ courbes, tCur, etroit = false }) {
  const W = 520, H = 230, x0 = 54, x1 = W - 16, y0 = H - 40, y1 = 22, s = 13 * (etroit ? 1.3 : 1);
  const gx = t => x0 + (x1 - x0) * t / M.T_MAX, gy = b => y0 - (y0 - y1) * Math.max(0, Math.min(100, b)) / 100;
  return (
    <svg viewBox={etroit ? `0 -24 ${W} ${H + 24}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: 500 }} role="img" aria-label="Brillant de la peinture en fonction de la durée d’exposition : il chute quand la surface farine">
      {[0, 25, 50, 75, 100].map(b => <g key={b}><line x1={x0} x2={x1} y1={gy(b)} y2={gy(b)} stroke="#eef2f7"/><Tx x={x0 - 6} y={gy(b) + 4.5} a="end" s={s} w={600} c={GRIS}>{b}</Tx></g>)}
      {Array.from({ length: M.T_MAX + 1 }, (_, k) => <Tx key={k} x={gx(k)} y={y0 + 17} s={s} w={600} c={GRIS}>{k}</Tx>)}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
      <Tx x={x0 + 4} y={y1 - 10} a="start" s={s} w={600} c={GRIS}>brillant à 60° (UB)</Tx><Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>durée d’exposition (années)</Tx>
      {courbes.map((c, i) => c.pts.length > 1 && <path key={i} d={c.pts.map((p, j) => `${j ? 'L' : 'M'} ${gx(p.t).toFixed(1)} ${gy(p.b).toFixed(1)}`).join(' ')} fill="none" stroke={c.couleur} strokeWidth={i === courbes.length - 1 ? 3 : 2} strokeDasharray={i === courbes.length - 1 ? undefined : '6 4'}/>)}
      {tCur != null && <line x1={gx(tCur)} x2={gx(tCur)} y1={y1} y2={y0} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="4 3"/>}
    </svg>);
}

// ---------- cartes ----------
export function SvgSpectre() {
  const bandes = [['UVC', 100, 280, '#6d28d9'], ['UVB', 280, 315, '#7c3aed'], ['UVA', 315, 400, '#a78bfa'], ['visible', 400, 800, null]];
  const gx = l => 20 + (l - 100) * 260 / 700;
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Spectre : UVC de 100 à 280 nm, arrêtés par l’ozone ; UVB de 280 à 315 nm ; UVA de 315 à 400 nm ; puis le visible. Plus la longueur d’onde est courte, plus le photon est énergétique.">
    <defs><linearGradient id="prot-vis" x1="0" x2="1"><stop offset="0" stopColor="#7c3aed"/><stop offset=".2" stopColor="#2563eb"/><stop offset=".4" stopColor="#16a34a"/><stop offset=".6" stopColor="#facc15"/><stop offset=".8" stopColor="#f97316"/><stop offset="1" stopColor="#dc2626"/></linearGradient></defs>
    {bandes.map(([n, a, b, c]) => <g key={n}><rect x={gx(a)} y="44" width={gx(b) - gx(a)} height="30" fill={c || 'url(#prot-vis)'} stroke="#fff"/>
      <Tx x={(gx(a) + gx(b)) / 2} y={n === 'UVB' ? 98 : 38} s={12} c={n === 'visible' ? INK : '#5b21b6'}>{n}</Tx></g>)}
    {[100, 280, 400, 800].map(l => <Tx key={l} x={gx(l)} y={l === 280 ? 116 : 88} s={11} c={GRIS} w={600}>{l}</Tx>)}
    <Tx x={290} y={88} a="end" s={11} c={GRIS} w={600}>λ (nm)</Tx>
    <Fl x1={250} y1={134} x2={40} y2={134} c={ROUGE} w={2.2} t={8}/>
    <Tx x={150} y={128} s={11.5} c={ROUGE}>photons de plus en plus énergétiques</Tx>
    <Tx x={gx(190)} y={22} s={11} c={GRIS} w={600}>arrêtés par l’ozone</Tx>
  </svg>);
}
export function SvgRadicalaire() {
  const bloc = (x, y, w, t1, t2, c) => <g><rect x={x} y={y} width={w} height="40" rx="8" fill="#f8fafc" stroke={c} strokeWidth="1.6"/><Tx x={x + w / 2} y={y + 17} s={12.5} c={c}>{t1}</Tx><Tx x={x + w / 2} y={y + 33} s={11.5} c={INK} w={600}>{t2}</Tx></g>;
  return (<svg viewBox="0 0 300 190" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Photo-oxydation radicalaire : un UV casse une liaison du polymère PH et forme des radicaux P• (initiation) ; P• + O₂ donne POO•, qui arrache un H à une autre chaîne et forme POOH et un nouveau P• (propagation, en chaîne) ; POOH se coupe et conduit aux scissions de chaînes ; deux radicaux qui se rencontrent s’arrêtent (terminaison)">
    {bloc(8, 8, 130, 'initiation', 'PH + UV → P•', ROUGE)}
    {bloc(162, 8, 130, 'terminaison', 'P• + P• → P–P', GRIS)}
    {bloc(60, 74, 180, 'propagation (en chaîne)', 'P• + O₂ → POO•', VIOLET)}
    <Tx x={150} y={136} s={11.5} c={INK} w={600}>POO• + PH → POOH + P•</Tx>
    <path d="M 240 92 C 292 100, 292 134, 238 134" fill="none" stroke={VIOLET} strokeWidth="2"/><polygon points="240,128 230,134 240,140" fill={VIOLET}/>
    <Fl x1={73} y1={50} x2={110} y2={72} c={ROUGE} w={2} t={7}/>
    <Tx x={150} y={164} s={12} c={ROUGE}>POOH → scissions de chaînes</Tx>
    <Tx x={150} y={182} s={11} c={GRIS} w={600}>fissures, farinage, jaunissement</Tx>
  </svg>);
}
export function SvgDeuxProtections() {
  const colonne = (x, titre, uv, hals) => <g>
    <Tx x={x + 64} y={18} s={12.5} c={uv ? '#a16207' : VERT}>{titre}</Tx>
    <rect x={x} y="40" width="128" height="70" fill="#fef3c7" stroke="#cbd5e1"/><rect x={x} y="110" width="128" height="18" fill="#94a3b8"/>
    {[20, 52, 84, 112].map((dx, i) => <g key={i}><line x1={x + dx} y1="24" x2={x + dx} y2="40" stroke={VIOLET} strokeWidth="2.6"/>
      <rect x={x + dx - 1.5} y="40" width="3" height={uv ? 24 : 70} fill={VIOLET} opacity=".6"/></g>)}
    {uv && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={x + 6 + 116 * rnd0(i + 5)} cy={52 + 54 * rnd0(i + 9)} r="2.4" fill="#eab308"/>)}
    {hals && Array.from({ length: 10 }, (_, i) => { const cx = x + 8 + 112 * rnd0(i + 21), cy = 44 + 62 * rnd0(i + 31); return <polygon key={i} points={Array.from({ length: 6 }, (_, k) => `${cx + 3.6 * Math.cos(k * Math.PI / 3)},${cy + 3.6 * Math.sin(k * Math.PI / 3)}`).join(' ')} fill={VERT}/>; })}
    {uv && [16, 60, 100].map(dx => <circle key={dx} cx={x + dx} cy="44" r="3.4" fill={ROUGE}/>)}
    <Tx x={x + 64} y={146} s={11.5} c={INK} w={600}>{uv ? 'surface mal protégée' : 'surface protégée aussi'}</Tx>
    <Tx x={x + 64} y={162} s={11.5} c={INK} w={600}>{uv ? 'n’est pas consommé' : 'HALS : se régénère'}</Tx>
  </g>;
  return (<svg viewBox="0 0 300 176" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Deux protections contre les UV : l’absorbant UV arrête les UV dans l’épaisseur du film mais protège mal la surface (loi de Beer-Lambert) ; le capteur de radicaux HALS bloque la réaction en surface comme en profondeur">
    {colonne(10, 'absorbant UV', true, false)}{colonne(162, 'capteur de radicaux', false, true)}
  </svg>);
}
export function SvgHydrolyse() {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Hydrolyse d’un polyester : l’eau coupe la liaison ester de la chaîne ; on obtient deux chaînes plus courtes, terminées par un acide carboxylique et par un alcool. Le polymère se fragilise.">
    <path d="M 14 46 L 110 46" stroke={INK} strokeWidth="3"/><path d="M 170 46 L 286 46" stroke={INK} strokeWidth="3"/>
    <rect x="110" y="32" width="60" height="28" rx="6" fill="#fde68a" stroke="#b45309"/><Tx x={140} y={51} s={12.5} c="#92400e" h={false}>–CO–O–</Tx>
    <Tx x={140} y={22} s={11.5} c={GRIS} w={600}>liaison ester</Tx>
    <path d="M 196 18 q -5 8 0 12 q 5 -4 0 -12 Z" fill="#3b82f6"/><Tx x={220} y={28} a="start" s={12} c="#1d4ed8">H₂O</Tx>
    <Fl x1={150} y1={72} x2={150} y2={92} c={GRIS} w={2} t={7}/>
    <path d="M 14 112 L 120 112" stroke={INK} strokeWidth="3"/><Tx x={124} y={117} a="start" s={12.5} c="#92400e">–COOH</Tx>
    <Tx x={174} y={117} a="start" s={12.5} c="#92400e">HO–</Tx><path d="M 204 112 L 286 112" stroke={INK} strokeWidth="3"/>
    <Tx x={150} y={142} s={11.5} c={ROUGE}>chaînes coupées : le matériau devient fragile</Tx>
  </svg>);
}
export function SvgAcier() {
  const cas = [['passivation', 'phosphate de zinc', '#64748b'], ['protection sacrificielle', 'poudre de zinc', '#475569'], ['effet barrière', 'charges lamellaires', '#a8a29e'], ['inhibiteur', 'adsorbé sur le métal', VERT]];
  return (<svg viewBox="0 0 300 200" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Protéger l’acier : passivation par un pigment au phosphate de zinc, protection sacrificielle par la poudre de zinc qui s’oxyde à la place du fer, effet barrière des charges lamellaires qui allongent le chemin de l’eau, inhibiteur organique adsorbé sur le métal">
    {cas.map(([t, s, c], i) => { const x = 8 + (i % 2) * 146, y = 8 + Math.floor(i / 2) * 96; return <g key={t}>
      <rect x={x} y={y} width="138" height="88" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <rect x={x + 10} y={y + 52} width="118" height="14" fill="#94a3b8"/><rect x={x + 10} y={y + 32} width="118" height="20" fill="#f8fafc" stroke="#cbd5e1"/>
      {i === 0 && <rect x={x + 10} y={y + 49} width="118" height="4" fill="#64748b"/>}
      {i === 1 && Array.from({ length: 10 }, (_, j) => <circle key={j} cx={x + 16 + 11 * j} cy={y + 46} r="3.4" fill="#475569"/>)}
      {i === 2 && Array.from({ length: 6 }, (_, j) => <rect key={j} x={x + 14 + 18 * (j % 3) + (j > 2 ? 9 : 0)} y={y + 36 + (j > 2 ? 8 : 0)} width="26" height="3" fill="#a8a29e"/>)}
      {i === 2 && <path d={`M ${x + 20} ${y + 32} l 0 3 l 26 0 l 0 8 l 30 0 l 0 9`} fill="none" stroke="#3b82f6" strokeWidth="1.6" strokeDasharray="3 2"/>}
      {i === 3 && Array.from({ length: 9 }, (_, j) => <line key={j} x1={x + 16 + 13 * j} x2={x + 16 + 13 * j} y1={y + 46} y2={y + 52} stroke={VERT} strokeWidth="2.4"/>)}
      <Tx x={x + 69} y={y + 22} s={12} c={c === '#a8a29e' ? '#57534e' : c}>{t}</Tx>
      <Tx x={x + 69} y={y + 82} s={11} c={GRIS} w={600}>{s}</Tx>
    </g>; })}
  </svg>);
}
export function SvgPeau() {
  return (<svg viewBox="0 0 300 170" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Hydrater la peau : les humectants comme le glycérol captent et retiennent l’eau ; les émollients comme les huiles végétales comblent les espaces entre les cellules de surface ; les occlusifs comme la vaseline forment un film qui freine l’évaporation">
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={20 + 44 * i} y={86 + (i % 2) * 4} width="38" height="14" rx="4" fill="#fecaca" stroke="#f87171"/>)}
    <rect x="16" y="104" width="268" height="40" fill="#fee2e2"/><Tx x={150} y={130} s={11.5} c="#9f1239" w={600}>peau (couche cornée)</Tx>
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={58 + 44 * i} y="86" width="6" height="14" fill="#fde68a"/>)}
    <rect x="16" y="70" width="268" height="10" rx="4" fill="#d6d3d1" opacity=".85"/>
    {[40, 140, 240].map(x => <path key={x} d={`M ${x} 54 q -4 7 0 10 q 4 -3 0 -10 Z`} fill="#3b82f6"/>)}
    <Tx x={60} y={22} s={12} c="#0369a1">humectant</Tx><Tx x={60} y={38} s={11} c={GRIS} w={600}>retient l’eau</Tx>
    <Tx x={150} y={22} s={12} c="#a16207">émollient</Tx><Tx x={150} y={38} s={11} c={GRIS} w={600}>comble les fentes</Tx>
    <Tx x={240} y={22} s={12} c="#57534e">occlusif</Tx><Tx x={240} y={38} s={11} c={GRIS} w={600}>film sur la peau</Tx>
    <Tx x={150} y={162} s={11.5} c={INK} w={600}>but : freiner la perte d’eau</Tx>
  </svg>);
}
export function SvgDiagnostic() {
  const lignes = [['farinage (surface)', 'HALS, rutile enrobé'], ['bois grisé sous vernis', 'absorbant UV'], ['rouille à une rayure', 'pigment anticorrosion'], ['eau dans bois, béton', 'hydrofuge qui respire'], ['peau sèche', 'humectant, émollient']];
  return (<svg viewBox="0 0 300 172" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label={`Diagnostic : ${lignes.map(([a, b]) => `${a} : ${b}`).join(' ; ')}`}>
    <Tx x={12} y={20} a="start" s={12} c={GRIS}>défaut</Tx><Tx x={170} y={20} a="start" s={12} c={GRIS}>protection</Tx>
    {lignes.map(([a, b], i) => <g key={a}><rect x="6" y={28 + 28 * i} width="288" height="24" rx="5" fill={i % 2 ? '#fff' : '#f8fafc'}/>
      <Tx x={12} y={45 + 28 * i} a="start" s={11.2} c={INK} w={600}>{a}</Tx><Fl x1={148} y1={40 + 28 * i} x2={164} y2={40 + 28 * i} c={GRIS} w={1.8} t={6}/>
      <Tx x={170} y={45 + 28 * i} a="start" s={11.2} c={VERT}>{b}</Tx></g>)}
  </svg>);
}
