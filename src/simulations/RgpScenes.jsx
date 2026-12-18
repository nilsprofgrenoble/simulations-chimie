// Scènes de la simulation 452 « Reconnaître une espèce : température de fusion, indice de réfraction, densité, pouvoir rotatoire » :
//  • Kofler : banc Kofler, échantillon déposé, front de fusion, curseur à faire glisser ;
//  • Abbe : réfractomètre d’Abbe (champ de l’oculaire, ligne de séparation à amener sur la croisée, échelle, thermomètre) ;
//  • Pycnometre : pycnomètre sur la balance (vide, plein d’eau, plein de liquide) ;
//  • Polarimetre : polarimètre de Laurent (lampe, polariseur, lame demi-onde, tube, analyseur qu’on tourne, champ à deux plages) ;
//  • GrapheInversion : α en fonction du temps (inversion du saccharose) ; schémas des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import * as M from "./rgpModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const nb = M.nbf;
function useSansDefilement(actif) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false });
    return () => { el.removeEventListener('touchstart', stop); el.removeEventListener('touchmove', stop); };
  }, [actif]);
  return ref;
}
const poignee = (onV, lire, cle) => onV ? {
  onPointerDown: ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); onV(lire(coordSvg(ev.currentTarget.ownerSVGElement, ev))); },
  onPointerMove: ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); onV(lire(coordSvg(ev.currentTarget.ownerSVGElement, ev))); } },
  onKeyDown: ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0; if (d) { ev.preventDefault(); cle(d); } },
  tabIndex: 0, role: 'slider', style: { cursor: 'grab', outline: 'none' },
} : {};

// ---------- banc Kofler ----------
const KX0 = 40, KX1 = 480, kx = T => KX0 + (KX1 - KX0) * (T - M.BANC_MIN) / (M.BANC_MAX - M.BANC_MIN), kT = x => M.BANC_MIN + (x - KX0) * (M.BANC_MAX - M.BANC_MIN) / (KX1 - KX0);
export function Kofler({ deb, fin, curseur, onCurseur, invite = false, etroit = false, titre, nom = 'échantillon' }) {
  const f = etroit ? 1.3 : 1, refP = useSansDefilement(!!onCurseur);
  const xd = kx(deb), xf = kx(fin), xc = kx(curseur);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 520 220" className={onCurseur ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 520, userSelect: 'none' }} role="img" aria-label={`Banc Kofler : ${nom} déposé ; solide à gauche, fondu à droite du front de fusion ; curseur placé à ${nb(curseur, 0)} °C`}>
        <defs><linearGradient id="rgp-banc" x1="0" x2="1"><stop offset="0" stopColor="#bfdbfe"/><stop offset=".5" stopColor="#fde68a"/><stop offset="1" stopColor="#fca5a5"/></linearGradient></defs>
        <Tx x={KX0} y={22} a="start" s={12.5 * f} c={GRIS} w={600}>froid</Tx><Tx x={KX1} y={22} a="end" s={12.5 * f} c={ROUGE} w={600}>chaud</Tx>
        <Tx x={260} y={22} s={13 * f} c={INK}>banc Kofler</Tx>
        <rect x={KX0 - 10} y="70" width={KX1 - KX0 + 20} height="46" rx="6" fill="url(#rgp-banc)" stroke={VERRE} strokeWidth="1.4"/>
        {Array.from({ length: 12 }, (_, i) => { const T = 40 + 20 * i; return <g key={T}><line x1={kx(T)} x2={kx(T)} y1="116" y2="124" stroke={GRIS}/><Tx x={kx(T)} y={138} s={11 * f} c={GRIS} w={600}>{T}</Tx></g>; })}
        <Tx x={KX1 + 4} y={152} a="end" s={11 * f} c={GRIS} w={600}>°C</Tx>
        {/* échantillon : solide (poudre) à gauche du début de fusion, pâteux, liquide à droite */}
        {Array.from({ length: 70 }, (_, i) => { const x = 60 + i * 6, y = 88 + 6 * rnd0(i); if (x > xf + 4) return null; return x < xd ? <circle key={i} cx={x} cy={y} r={1.8 + rnd0(i + 3)} fill="#fff" stroke="#94a3b8" strokeWidth=".7"/> : <circle key={i} cx={x} cy={y} r={2.2} fill="#f1f5f9" stroke="#94a3b8" strokeWidth=".6" opacity=".8"/>; })}
        {xf > 60 && <path d={`M ${Math.max(60, xf)} 92 C ${xf + 30} 84, ${Math.min(470, xf + 120)} 86, ${Math.min(470, xf + 150)} 92 C ${Math.min(470, xf + 120)} 98, ${xf + 30} 100, ${Math.max(60, xf)} 92 Z`} fill="#e0f2fe" stroke="#7dd3fc" opacity=".9"/>}
        <Tx x={Math.max(80, (60 + xd) / 2)} y={62} s={11.5 * f} c={GRIS} w={600}>{xd > 80 ? 'solide' : ''}</Tx>
        {xf < 440 && <Tx x={Math.min(460, xf + 70)} y={62} s={11.5 * f} c={BLEU} w={600}>fondu (liquide)</Tx>}
        {/* curseur */}
        <g ref={refP} aria-label="Curseur de lecture" aria-valuemin={M.BANC_MIN} aria-valuemax={M.BANC_MAX} aria-valuenow={Math.round(curseur)}
          {...poignee(onCurseur, ({ X }) => Math.max(M.BANC_MIN, Math.min(M.BANC_MAX, kT(X))), d => onCurseur(Math.max(M.BANC_MIN, Math.min(M.BANC_MAX, curseur + d))))}>
          {onCurseur && <rect x={xc - 24} y="40" width="48" height="160" fill="transparent"/>}
          <line x1={xc} x2={xc} y1="64" y2="122" stroke={ORANGE} strokeWidth="2.6"/><polygon points={`${xc - 8},${58} ${xc + 8},${58} ${xc},${68}`} fill={ORANGE}/>
          <rect x={xc - 36} y="160" width="72" height="26" rx="6" fill="#1e293b"/><text x={xc} y="178" textAnchor="middle" fontSize="14" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#ecfccb">{`${nb(curseur, 0)} °C`}</text>
          {invite && <circle className="rgp-pulse" cx={xc} cy={173} r={etroit ? 26 : 22} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          <Tx x={xc} y={204} s={11 * f} c={ORANGE}>curseur</Tx>
        </g>
      </svg>
    </div>);
}

// ---------- réfractomètre d’Abbe ----------
export function Abbe({ nVrai, nLu, onN, T, invite = false, etroit = false, titre }) {
  const f = etroit ? 1.3 : 1, refP = useSansDefilement(!!onN), depart = useRef(null), cx = 120, cy = 120, R = 82;
  const dy = R * Math.tanh((nLu - nVrai) * 400);
  const ok = Math.abs(nLu - nVrai) < 1.5e-4;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 520 250" className={onN ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 520, userSelect: 'none' }} role="img" aria-label={`Réfractomètre d’Abbe à ${nb(T, 0)} °C : ${ok ? 'la ligne de séparation est sur la croisée' : 'la ligne de séparation n’est pas sur la croisée'} ; échelle à ${nb(nLu, 4)}`}>
        <defs><clipPath id="rgp-ocu"><circle cx={cx} cy={cy} r={R}/></clipPath></defs>
        <Tx x={cx} y={24} s={12.5 * f} c={INK}>champ de l’oculaire</Tx>
        <circle cx={cx} cy={cy} r={R + 6} fill="#1e293b"/>
        <g clipPath="url(#rgp-ocu)"><rect x={cx - R} y={cy - R} width={2 * R} height={2 * R} fill="#f8fafc"/><rect x={cx - R} y={cy + dy} width={2 * R} height={2 * R} fill="#334155"/></g>
        <line x1={cx - R} x2={cx + R} y1={cy - R} y2={cy + R} stroke={ROUGE} strokeWidth="1.4"/><line x1={cx - R} x2={cx + R} y1={cy + R} y2={cy - R} stroke={ROUGE} strokeWidth="1.4"/>
        <Tx x={cx} y={232} s={12 * f} c={ok ? VERT : GRIS}>{ok ? 'séparation sur la croisée : lire' : nLu > nVrai ? 'trop haut : diminuez n' : 'trop bas : augmentez n'}</Tx>
        {/* échelle */}
        <rect x="250" y="44" width="150" height="66" rx="8" fill="#0f172a"/><Tx x={325} y={36} s={12 * f} c={INK}>échelle de lecture</Tx>
        {[-2, -1, 0, 1, 2].map(k => { const v = Math.round(nLu * 1000) / 1000 + k * 0.001, y = 77 + (v - nLu) * 18000; return y > 48 && y < 106 ? <g key={k}><line x1="262" x2={k === 0 ? 290 : 280} y1={y} y2={y} stroke="#e2e8f0"/><text x="296" y={y + 4} fontSize={12 * f} fill="#e2e8f0">{nb(v, 3)}</text></g> : null; })}
        <line x1="256" x2="394" y1="77" y2="77" stroke={ORANGE} strokeWidth="1.5"/>
        <rect x="252" y="118" width="146" height="28" rx="6" fill="#ecfccb" stroke="#65a30d"/><text x="325" y="138" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="ui-monospace, monospace" fill={INK}>{`n = ${nb(nLu, 4)}`}</text>
        {/* thermomètre */}
        <rect x="430" y="44" width="16" height="130" rx="8" fill="#f1f5f9" stroke={VERRE}/><rect x="434" y={170 - (T - 10) * 4.5} width="8" height={(T - 10) * 4.5} fill={ROUGE}/><circle cx="438" cy="184" r="12" fill={ROUGE}/>
        <Tx x={438} y={214} s={12.5 * f} c={ROUGE}>{`${nb(T, 0)} °C`}</Tx><Tx x={438} y={234} s={11 * f} c={GRIS} w={600}>prismes</Tx>
        {/* molette */}
        <g ref={refP} aria-label="Molette de réglage" aria-valuemin={1.33} aria-valuemax={1.53} aria-valuenow={Number(nLu.toFixed(4))} tabIndex={onN ? 0 : undefined} role={onN ? 'slider' : undefined} style={onN ? { cursor: 'ns-resize', outline: 'none' } : undefined}
          onPointerDown={onN ? ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); depart.current = { y: coordSvg(ev.currentTarget.ownerSVGElement, ev).Y, n: nLu }; } : undefined}
          onPointerMove={onN ? ev => { if (!ev.currentTarget.hasPointerCapture(ev.pointerId) || !depart.current) return; ev.preventDefault(); const Y = coordSvg(ev.currentTarget.ownerSVGElement, ev).Y; onN(Math.max(1.33, Math.min(1.53, Math.round((depart.current.n - (Y - depart.current.y) * 5e-4) * 1e4) / 1e4))); } : undefined}
          onKeyDown={onN ? ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -1 : 0; if (d) { ev.preventDefault(); onN(Math.max(1.33, Math.min(1.53, Math.round((nLu + d * 1e-4) * 1e4) / 1e4))); } } : undefined}>
          {onN && <rect x="250" y="150" width="150" height="96" fill="transparent"/>}
          <rect x="270" y="168" width="110" height="52" rx="10" fill="#cbd5e1" stroke={VERRE} strokeWidth="1.4"/>
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={280 + 11 * i} x2={280 + 11 * i} y1="172" y2="216" stroke="#94a3b8" strokeWidth="2"/>)}
          <Tx x={325} y={240} s={11.5 * f} c={ORANGE}>molette : glisser ↕</Tx>
          {invite && <circle className="rgp-pulse" cx={325} cy={194} r={etroit ? 34 : 30} fill="none" stroke={ORANGE} strokeWidth="3"/>}
        </g>
      </svg>
    </div>);
}

// ---------- pycnomètre ----------
export function Pycnometre({ etape = 'vide', masse = 0, contenu = 'eau', etroit = false, titre }) {
  const f = etroit ? 1.3 : 1, plein = etape !== 'vide', coul = contenu === 'eau' && etape === 'eau' ? '#bfdbfe' : '#fde68a';
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 420 240" style={{ ...cadre, maxWidth: 440 }} role="img" aria-label={`Pycnomètre ${etape === 'vide' ? 'vide et sec' : etape === 'eau' ? 'rempli d’eau' : 'rempli du liquide à étudier'} sur la balance : ${nb(masse, 3)} g`}>
        <rect x="90" y="170" width="240" height="44" rx="8" fill="#e2e8f0" stroke={VERRE}/><rect x="140" y="160" width="140" height="12" rx="4" fill="#94a3b8"/>
        <rect x="160" y="182" width="100" height="24" rx="4" fill="#0f172a"/><text x="210" y="199" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#ecfccb">{`${nb(masse, 3)} g`}</text>
        <path d="M 182 158 Q 166 150 166 126 Q 166 92 196 84 L 196 52 L 224 52 L 224 84 Q 254 92 254 126 Q 254 150 238 158 Z" fill={plein ? coul : '#f8fafc'} stroke={VERRE} strokeWidth="1.6" opacity=".95"/>
        <rect x="200" y="30" width="20" height="24" rx="3" fill="#e2e8f0" stroke={VERRE}/><line x1="210" x2="210" y1="30" y2="54" stroke="#94a3b8"/>
        <Tx x={300} y={70} a="start" s={12 * f} c={INK}>pycnomètre</Tx><line x1="298" y1="74" x2="250" y2="100" stroke={INK} strokeWidth="1"/>
        <Tx x={300} y={92} a="start" s={11 * f} c={GRIS} w={600}>bouchon à capillaire :</Tx><Tx x={300} y={108} a="start" s={11 * f} c={GRIS} w={600}>volume fixe</Tx>
        <Tx x={210} y={232} s={12 * f} c={GRIS} w={600}>balance (0,001 g)</Tx>
        <Tx x={30} y={30} a="start" s={12.5 * f} c={etape === 'vide' ? INK : etape === 'eau' ? BLEU : ORANGE}>{etape === 'vide' ? 'vide et sec' : etape === 'eau' ? 'plein d’eau' : 'plein du liquide'}</Tx>
      </svg>
    </div>);
}

// ---------- polarimètre de Laurent ----------
export function Polarimetre({ alpha, theta, onTheta, invite = false, etroit = false, titre, tube = 'solution' }) {
  const f = etroit ? 1.3 : 1, refP = useSansDefilement(!!onTheta), d = M.demiChamps(theta, alpha);
  const g = v => { const k = Math.round(25 + 225 * Math.sqrt(Math.min(1, v))); return `rgb(${k},${k},${Math.min(255, k + 10)})`; };
  const DX = 290, DY = 160, DR = 46;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 520 260" className={onTheta ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 520, userSelect: 'none' }} role="img" aria-label={`Polarimètre de Laurent : analyseur à ${nb(theta, 1)}° ; plages du champ ${Math.abs(d.a - d.b) < 0.002 ? 'également éclairées' : 'inégalement éclairées'}`}>
        {/* banc optique */}
        <line x1="20" x2="470" y1="60" y2="60" stroke="#fde68a" strokeWidth="6" opacity=".7"/>
        <rect x="14" y="40" width="36" height="40" rx="6" fill="#fbbf24" stroke="#b45309"/><Tx x={30} y={100} s={11 * f} c={GRIS} w={600}>lampe (Na)</Tx>
        <rect x="76" y="38" width="10" height="44" rx="2" fill="#94a3b8"/><Tx x={66} y={100} a="start" s={11 * f} c={GRIS} w={600}>polariseur</Tx>
        <rect x="104" y="38" width="8" height="22" fill="#c4b5fd"/><Tx x={108} y={30} s={10.5 * f} c={GRIS} w={600}>lame demi-onde</Tx>
        <rect x="136" y="46" width="200" height="28" rx="12" fill={tube === 'eau' ? '#e0f2fe' : '#fef3c7'} stroke={VERRE} strokeWidth="1.4"/>
        <Tx x={236} y={100} s={11 * f} c={GRIS} w={600}>{tube === 'eau' ? 'tube rempli d’eau (zéro)' : 'tube : échantillon'}</Tx>
        <rect x="356" y="38" width="10" height="44" rx="2" fill="#94a3b8"/><Tx x={361} y={30} s={11 * f} c={GRIS} w={600}>analyseur</Tx>
        <rect x="380" y="46" width="60" height="28" rx="6" fill="#475569"/><Tx x={430} y={100} s={11 * f} c={GRIS} w={600}>oculaire</Tx>
        {/* champ vu dans l’oculaire */}
        <circle cx="440" cy="178" r="48" fill="#0f172a"/>
        <path d="M 440 134 A 44 44 0 0 0 440 222 Z" fill={g(d.a)}/><path d="M 440 134 A 44 44 0 0 1 440 222 Z" fill={g(d.b)}/>
        <line x1="440" x2="440" y1="134" y2="222" stroke="#64748b"/>
        <Tx x={440} y={244} s={11.5 * f} c={Math.abs(d.a - d.b) < 0.002 ? VERT : GRIS}>{Math.abs(d.a - d.b) < 0.002 ? 'plages égales' : 'plages inégales'}</Tx>
        {/* cercle gradué de l’analyseur */}
        <g ref={refP} aria-label="Analyseur : angle" aria-valuemin={-90} aria-valuemax={90} aria-valuenow={Number(theta.toFixed(1))}
          {...poignee(onTheta, ({ X, Y }) => { const a = Math.atan2(X - DX, -(Y - DY)) * 180 / Math.PI; return Math.max(-90, Math.min(90, Math.round(a * 10) / 10)); }, dd => onTheta(Math.max(-90, Math.min(90, Math.round((theta + dd * 0.1) * 10) / 10))))}>
          {onTheta && <circle cx={DX} cy={DY} r={DR + 30} fill="transparent"/>}
          <circle cx={DX} cy={DY} r={DR} fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
          {Array.from({ length: 19 }, (_, i) => { const a = (-90 + 10 * i) * Math.PI / 180; return <line key={i} x1={DX + Math.sin(a) * (DR - 6)} y1={DY - Math.cos(a) * (DR - 6)} x2={DX + Math.sin(a) * DR} y2={DY - Math.cos(a) * DR} stroke={GRIS}/>; })}
          <line x1={DX} y1={DY} x2={DX + Math.sin(theta * Math.PI / 180) * (DR + 14)} y2={DY - Math.cos(theta * Math.PI / 180) * (DR + 14)} stroke={ORANGE} strokeWidth="3" strokeLinecap="round"/>
          <circle cx={DX + Math.sin(theta * Math.PI / 180) * (DR + 14)} cy={DY - Math.cos(theta * Math.PI / 180) * (DR + 14)} r={etroit ? 11 : 8} fill={ORANGE} stroke="#fff" strokeWidth="2"/>
          {invite && <circle className="rgp-pulse" cx={DX + Math.sin(theta * Math.PI / 180) * (DR + 14)} cy={DY - Math.cos(theta * Math.PI / 180) * (DR + 14)} r={etroit ? 24 : 18} fill="none" stroke={ORANGE} strokeWidth="3"/>}
        </g>
        <rect x="90" y="140" width="110" height="30" rx="6" fill="#0f172a"/><text x="145" y="161" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#ecfccb">{`${theta >= 0 ? '+' : '−'}${nb(Math.abs(theta), 1)}°`}</text>
        <Tx x={145} y={190} s={11.5 * f} c={ORANGE}>angle de l’analyseur</Tx><Tx x={145} y={208} s={11 * f} c={GRIS} w={600}>tourner la poignée orange</Tx>
      </svg>
    </div>);
}

// ---------- inversion du saccharose : α(t) ----------
export function GrapheInversion({ pts, tCur, etroit = false, carte = false }) {
  const W = carte ? 300 : 520, H = carte ? 180 : 230, x0 = carte ? 36 : 52, x1 = W - 14, y0 = H - 34, y1 = 22, s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = t => x0 + (x1 - x0) * t / 120, gy = a => y1 + (y0 - y1) * (10 - a) / 15;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label="Pouvoir rotatoire de la solution au cours de l’inversion du saccharose : α passe de valeurs positives à des valeurs négatives">
      {[10, 5, 0, -5].map(a => <g key={a}><line x1={x0} x2={x1} y1={gy(a)} y2={gy(a)} stroke={a === 0 ? GRIS : '#eef2f7'} strokeWidth={a === 0 ? 1.4 : 1}/><Tx x={x0 - 6} y={gy(a) + 4.5} a="end" s={s} w={600} c={GRIS}>{a > 0 ? `+${a}` : a}</Tx></g>)}
      {[0, 30, 60, 90, 120].map(t => <Tx key={t} x={gx(t)} y={y0 + 16} s={s} w={600} c={GRIS}>{t}</Tx>)}
      <line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.4"/>
      <Tx x={x0 + 4} y={y1 - 8} a="start" s={s} w={600} c={GRIS}>α (°)</Tx><Tx x={x1} y={H - 2} a="end" s={s} w={600} c={GRIS}>t (min)</Tx>
      {pts.length > 1 && <path d={pts.map((p, i) => `${i ? 'L' : 'M'} ${gx(p.t).toFixed(1)} ${gy(p.a).toFixed(1)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="3"/>}
      {tCur != null && <line x1={gx(tCur)} x2={gx(tCur)} y1={y1} y2={y0} stroke={ORANGE} strokeDasharray="4 3"/>}
      <Tx x={gx(4)} y={gy(8.5)} a="start" s={s * 0.9} c={BLEU}>saccharose : dextrogyre</Tx><Tx x={gx(116)} y={gy(-3.6) + 16} a="end" s={s * 0.9} c={BLEU}>sucre inverti : lévogyre</Tx>
    </svg>);
}

// ---------- cartes ----------
export function SvgFusionCarte() {
  const gx = T => 60 + (T - 100) * 7;
  const ligne = (y, t, a, b, c) => <g><Tx x={10} y={y + 4} a="start" s={11.5} c={c}>{t}</Tx><rect x={gx(a)} y={y - 6} width={Math.max(3, gx(b) - gx(a))} height="12" rx="3" fill={c}/></g>;
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Température de fusion : un corps pur fond net à la valeur des tables ; une impureté abaisse le début de fusion et étale la fusion sur plusieurs degrés">
    <Tx x={150} y={20} s={12.5} c={INK}>fusion sur le banc Kofler</Tx>
    {ligne(52, 'pur', 121, 122.5, VERT)}{ligne(88, 'impur', 110, 119, ROUGE)}
    <line x1={gx(122)} x2={gx(122)} y1="36" y2="104" stroke={VERT} strokeDasharray="3 3"/><Tx x={gx(122) + 4} y={40} a="start" s={11} c={VERT}>tables</Tx>
    {[100, 110, 120, 130].map(T => <g key={T}><line x1={gx(T)} x2={gx(T)} y1="104" y2="110" stroke={GRIS}/><Tx x={gx(T)} y={124} s={11} c={GRIS} w={600}>{T}</Tx></g>)}
    <Tx x={150} y={144} s={11} c={GRIS} w={600}>impureté : fusion plus basse et étalée</Tx>
  </svg>);
}
export function SvgMixteCarte() {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Point de fusion mixte : on mélange l’inconnu avec l’espèce supposée ; si c’est la même espèce, la fusion reste à la même température ; sinon, elle s’abaisse">
    <Tx x={150} y={20} s={12.5} c={INK}>inconnu + espèce supposée (50/50)</Tx>
    <rect x="16" y="40" width="128" height="56" rx="8" fill="#f0fdf4" stroke={VERT}/><Tx x={80} y={62} s={12} c={VERT}>même espèce</Tx><Tx x={80} y={84} s={11} c={GRIS} w={600}>fusion inchangée</Tx>
    <rect x="156" y="40" width="128" height="56" rx="8" fill="#fef2f2" stroke={ROUGE}/><Tx x={220} y={62} s={12} c={ROUGE}>espèces différentes</Tx><Tx x={220} y={84} s={11} c={GRIS} w={600}>fusion abaissée</Tx>
    <Tx x={150} y={124} s={11} c={GRIS} w={600}>départage deux espèces de même Tfus</Tx>
  </svg>);
}
export function SvgIndiceCarte() {
  const gx = T => 40 + (T - 10) * 11, gy = n => 130 - (n - 1.366) * 9000;
  return (<svg viewBox="0 0 300 160" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="L’indice de réfraction baisse quand la température monte, d’environ 4,5 × 10⁻⁴ par degré ; on ramène la mesure à 20 °C pour la comparer aux tables">
    <line x1="40" x2="280" y1="130" y2="130" stroke={GRIS}/><line x1="40" x2="40" y1="130" y2="20" stroke={GRIS}/>
    <path d={`M ${gx(10)} ${gy(1.3765)} L ${gx(30)} ${gy(1.3675)}`} stroke={BLEU} strokeWidth="3"/>
    <circle cx={gx(25)} cy={gy(1.36975)} r="5" fill={ORANGE}/><circle cx={gx(20)} cy={gy(1.372)} r="5" fill={VERT}/>
    <Tx x={gx(25) + 10} y={gy(1.36975) - 10} a="start" s={11.5} c={ORANGE}>mesure à 25 °C</Tx><Tx x={gx(20) + 10} y={gy(1.372) - 16} a="start" s={11.5} c={VERT}>n²⁰ (tables)</Tx>
    {[10, 20, 30].map(T => <Tx key={T} x={gx(T)} y={146} s={11} c={GRIS} w={600}>{T}</Tx>)}<Tx x={280} y={158} a="end" s={11} c={GRIS} w={600}>T (°C)</Tx>
    <Tx x={44} y={16} a="start" s={11} c={GRIS} w={600}>n</Tx>
  </svg>);
}
export function SvgPycnoCarte() {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Densité au pycnomètre : trois pesées (vide, plein d’eau, plein de liquide) ; la densité est la masse de liquide divisée par la masse du même volume d’eau">
    {[['vide', '#f8fafc', 'm₀'], ['eau', '#bfdbfe', 'm₁'], ['liquide', '#fde68a', 'm₂']].map(([t, c, m], i) => { const x = 50 + 100 * i; return <g key={t}>
      <path d={`M ${x - 16} 90 Q ${x - 28} 84 ${x - 28} 66 Q ${x - 28} 44 ${x - 8} 38 L ${x - 8} 20 L ${x + 8} 20 L ${x + 8} 38 Q ${x + 28} 44 ${x + 28} 66 Q ${x + 28} 84 ${x + 16} 90 Z`} fill={c} stroke={VERRE}/>
      <Tx x={x} y={110} s={12} c={INK}>{t}</Tx><Tx x={x} y={128} s={12} c={BLEU}>{m}</Tx></g>; })}
    <Tx x={150} y={146} s={11} c={GRIS} w={600}>même volume, deux pesées comparées</Tx>
  </svg>);
}
export function SvgLaurentCarte() {
  const ch = (x, a, b, t, c) => <g><circle cx={x} cy="62" r="34" fill="#0f172a"/><path d={`M ${x} 30 A 31 31 0 0 0 ${x} 94 Z`} fill={a}/><path d={`M ${x} 30 A 31 31 0 0 1 ${x} 94 Z`} fill={b}/><Tx x={x} y={118} s={11.5} c={c}>{t}</Tx></g>;
  return (<svg viewBox="0 0 300 140" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Polarimètre de Laurent : on tourne l’analyseur jusqu’à l’égalité de pénombre des deux plages ; on lit alors l’angle α">
    {ch(55, '#e2e8f0', '#334155', 'trop tourné', GRIS)}{ch(150, '#64748b', '#64748b', 'égalité : lire α', VERT)}{ch(245, '#334155', '#e2e8f0', 'pas assez', GRIS)}
    <Tx x={150} y={136} s={11} c={GRIS} w={600}>zéro d’abord, avec le tube rempli de solvant</Tx>
  </svg>);
}
export function SvgBiotCarte() {
  return (<svg viewBox="0 0 300 130" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Loi de Biot : alpha égale pouvoir rotatoire spécifique fois longueur du tube en décimètres fois concentration en grammes par millilitre">
    <Tx x={150} y={40} s={18} c={INK}>α = [α] × ℓ × c</Tx>
    <Tx x={150} y={70} s={11.5} c={GRIS} w={600}>α en ° ; ℓ en dm ; c en g/mL</Tx>
    <Tx x={150} y={94} s={11.5} c={BLEU}>[α] : pouvoir rotatoire spécifique (tables)</Tx>
    <Tx x={150} y={118} s={11} c={GRIS} w={600}>α &gt; 0 : dextrogyre ; α &lt; 0 : lévogyre</Tx>
  </svg>);
}
