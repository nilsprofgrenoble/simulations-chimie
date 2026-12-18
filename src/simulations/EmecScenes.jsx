// Scènes de la simulation 454 « Essais mécaniques : choc, abrasion, pliage, emboutissage, texture » :
//  • ChocScene : appareil de choc par chute de masse (tube gradué, masse qu’on monte au doigt, percuteur, tôle peinte, loupe) ;
//  • PliageScene : tôle peinte qu’on plie à 180° autour d’un mandrin cylindrique ;
//  • EmboutScene : essai d’emboutissage (matrice, serre-flan, poinçon à bille, dôme, comparateur, loupe) ;
//  • TaberScene et HumideScene : abrasion sèche (abrasimètre à meules) et humide (brosse et eau savonneuse) ;
//  • TextureScene et GrapheTexture : texturomètre (sonde qui pénètre le produit) et courbe force = f(temps) ;
//  • Etapes : protocole en étapes numérotées ; schémas des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import * as M from "./emecModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', ACIER = '#94a3b8';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 14, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.2, t = 8 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const Leg = ({ x, y, tx, ty, children, s, a = 'start', c = GRIS }) => <g><line x1={x} y1={y} x2={tx} y2={ty} stroke={c} strokeWidth="1.2"/><circle cx={x} cy={y} r="2.4" fill={c}/><Tx x={tx + (a === 'start' ? 3 : a === 'end' ? -3 : 0)} y={ty + 4} a={a} s={s} c={INK} w={600}>{children}</Tx></g>;
const nbs = M.nbs;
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
// fissures en zigzag rouges autour d’un point
const Fissures = ({ x, y, n = 3, l = 10, ang = 0 }) => <g stroke={ROUGE} strokeWidth="1.8" fill="none" strokeLinecap="round">
  {Array.from({ length: n }, (_, i) => { const a = ang + (i - (n - 1) / 2) * 0.9; const c = Math.cos(a), s = Math.sin(a);
    return <path key={i} d={`M ${x} ${y} l ${c * l * 0.4 - s * 2} ${s * l * 0.4 + c * 2} l ${c * l * 0.3 + s * 3} ${s * l * 0.3 - c * 3} l ${c * l * 0.3} ${s * l * 0.3}`}/>; })}</g>;
// loupe : disque agrandi de la surface du film
const Loupe = ({ x, y, r = 40, couleur, fissure, s, titre = 'loupe ×10' }) => <g>
  <defs><clipPath id={`lp${x}${y}`}><circle cx={x} cy={y} r={r - 3}/></clipPath></defs>
  <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth="3"/>
  <g clipPath={`url(#lp${x}${y})`}><rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={couleur} opacity=".9"/>
    {fissure && <g stroke={ROUGE} strokeWidth="2.2" fill="none"><path d={`M ${x - r} ${y - 8} l 14 6 l 10 -8 l 14 10 l 12 -6 l 20 8`}/><path d={`M ${x - 10} ${y - r} l 6 16 l -6 12 l 8 14 l -4 20 l 6 14`}/><path d={`M ${x - r} ${y + 18} l 18 -4 l 12 8 l 30 -6`}/></g>}</g>
  <line x1={x + r * 0.7} y1={y + r * 0.7} x2={x + r * 1.15} y2={y + r * 1.15} stroke={INK} strokeWidth="7" strokeLinecap="round"/>
  <Tx x={x} y={y - r - 8} s={s} c={INK}>{titre}</Tx>
  <Tx x={x} y={y + r + 18} s={s} c={fissure ? ROUGE : VERT}>{fissure ? 'film fissuré' : 'film intact'}</Tx>
</g>;
const Poignee = ({ x, y, invite, etroit, refP }) => <g ref={refP}>
  {invite && <circle className="emec-pulse" cx={x} cy={y} r={etroit ? 26 : 20} fill="none" stroke={ORANGE} strokeWidth="3"/>}
  <circle cx={x} cy={y} r={etroit ? 15 : 11} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
</g>;

// ---------- protocole en étapes numérotées ----------
export function Etapes({ liste, cur = 0, titre = 'Protocole' }) {
  return <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '8px 10px' }}>
    <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>{titre}</div>
    <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 4 }}>
      {liste.map((t, i) => <li key={i} aria-current={i === cur ? 'step' : undefined} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45, padding: '3px 6px', borderRadius: 8,
        border: `2px solid ${i === cur ? ORANGE : 'transparent'}`, background: i === cur ? '#fff7ed' : 'transparent', color: i < cur ? GRIS : KIT.txt }}>
        <span style={{ flex: '0 0 22px', height: 22, borderRadius: 11, background: i < cur ? VERT : i === cur ? ORANGE : '#cbd5e1', color: '#fff', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i < cur ? '✓' : i + 1}</span>
        <span>{t}</span></li>)}
    </ol></div>;
}

// ---------- choc par chute de masse ----------
// h : hauteur de chute (cm) ; t : avancement de l’animation (0 = masse en haut, ≥ 0,5 = impact) ; inverse : film sur la face opposée au choc
export function ChocScene({ h = 50, m = 1, t = 0, inverse = false, fissure = false, couleur = BLEU, onH, onFin, invite = false, etroit = false, aria }) {
  const f = etroit ? 1.2 : 1, s = 13 * f, refP = useSansDefilement(!!onH);
  const yBasTube = 222, k = 1.9, yH = yBasTube - k * h;           // dessous de la masse au départ
  const yImpact = 214;                                            // dessous de la masse au contact du percuteur
  const u = Math.min(1, t / 0.5), yM = t >= 0.5 ? yImpact : yH + (yImpact - yH) * u * u;
  const tombe = t > 0 && t < 0.5, apres = t >= 0.5;
  const E = M.energie(m, h / 100), creux = apres ? Math.min(12, 2 + 1.1 * E) : 0;
  const yP = 246, cx = 200;
  const tole = Array.from({ length: 41 }, (_, i) => { const x = 90 + 220 * i / 40; const dy = creux * Math.exp(-(((x - cx) / 18) ** 2)); return [x, yP + dy]; });
  const chemin = dy => tole.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${(y + dy).toFixed(1)}`).join(' ');
  const glisser = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); const hh = Math.round((yBasTube - Y) / k / 5) * 5; onH(Math.max(5, Math.min(100, hh))); };
  const actif = !!onH && (t === 0 || t >= 1);
  return (
    <svg viewBox="0 0 420 300" className={onH ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 480, userSelect: 'none' }} role="img"
      aria-label={aria || `Appareil de choc : masse de ${nbs(m)} kg ${apres ? `tombée de ${h} cm` : `à ${h} cm au-dessus du percuteur`}, choc ${inverse ? 'inversé' : 'direct'}${apres ? (fissure ? ', le film est fissuré' : ', le film est intact') : ''}`}>
      {/* socle et matrice */}
      <rect x="70" y="262" width="260" height="22" rx="4" fill="#cbd5e1" stroke={GRIS}/>
      <rect x="90" y="252" width="90" height="10" fill="#64748b"/><rect x="220" y="252" width="90" height="10" fill="#64748b"/>
      {/* tôle peinte (film au-dessus en choc direct, en dessous en choc inversé) */}
      <path d={chemin(0)} fill="none" stroke={ACIER} strokeWidth="5"/>
      <path d={chemin(inverse ? 4 : -4)} fill="none" stroke={couleur} strokeWidth="3"/>
      {apres && fissure && (inverse ? <Fissures x={cx} y={yP + creux + 5} n={4} l={16} ang={Math.PI / 2}/> : <><Fissures x={cx - 16} y={yP + creux * 0.4 - 4} n={2} l={10} ang={Math.PI}/><Fissures x={cx + 16} y={yP + creux * 0.4 - 4} n={2} l={10} ang={0}/></>)}
      {/* tube de guidage gradué */}
      <rect x={cx - 22} y="20" width="44" height={yBasTube - 14} fill="#e2e8f0" opacity=".55" stroke={GRIS} strokeWidth="1.4"/>
      {Array.from({ length: 11 }, (_, i) => <g key={i}><line x1={cx + 22} x2={cx + 30} y1={yBasTube - k * 10 * i} y2={yBasTube - k * 10 * i} stroke={GRIS} strokeWidth="1.4"/>
        {i % 2 === 0 && <text x={cx + 34} y={yBasTube - k * 10 * i + 4} fontSize={11.5 * f} fontWeight="600" fill={GRIS}>{10 * i}</text>}</g>)}
      <Tx x={cx + 34} y={14} a="start" s={s * 0.9} c={GRIS}>h (cm)</Tx>
      {/* percuteur (tige à tête hémisphérique) */}
      <rect x={cx - 6} y={yImpact} width="12" height={yP - 8 - yImpact + creux} fill="#64748b"/>
      <path d={`M ${cx - 9} ${yP - 9 + creux} a 9 9 0 0 0 18 0 Z`} fill="#475569"/>
      {/* masse */}
      <g transform={`translate(0 ${yM})`}><rect x={cx - 18} y="-28" width="36" height="28" rx="4" fill="#334155" stroke={INK}/>
        <Tx x={cx} y={-9} s={12 * f} c="#fff" h={false}>{`${M.nbf(m, 1)} kg`}</Tx>
        {tombe && <Fl x1={cx - 30} y1={-30} x2={cx - 30} y2={-4} c={BLEU}/>}</g>
      {t === 0 && <line x1={cx - 24} x2={cx + 24} y1={yH} y2={yH} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="4 3"/>}
      {onH && <g role="slider" tabIndex={actif ? 0 : -1} aria-label="Hauteur de chute de la masse" aria-valuemin={5} aria-valuemax={100} aria-valuenow={h} aria-valuetext={`${h} centimètres`}
        className="emec-poignee" onKeyDown={ev => { if (!actif) return; const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 5 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -5 : 0; if (d) { ev.preventDefault(); onH(Math.max(5, Math.min(100, h + d))); } }}
        onPointerDown={ev => { if (!actif) return; ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); glisser(ev); }}
        onPointerMove={ev => { if (actif && ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); glisser(ev); } }}
        onPointerUp={() => onFin && onFin()}>
        <rect x={cx - 70} y={yM - 50} width="90" height="64" fill="transparent"/>
        {t === 0 && <Poignee x={cx - 40} y={yM - 14} invite={invite} etroit={etroit} refP={refP}/>}
        {t === 0 && <Tx x={cx - 40} y={yM - 34} s={12 * f} c="#c2410c">↕</Tx>}
      </g>}
      {/* légendes (alignées à droite, à gauche du tube ; rien dans le coin haut-gauche) */}
      <Leg x={cx - 22} y={58} tx={150} ty={50} s={s} a="end">tube guide</Leg>
      {yM < 180 && <Leg x={cx - 18} y={Math.max(96, yM - 14)} tx={onH && t === 0 ? 132 : 150} ty={Math.max(96, yM - 14)} s={s} a="end">masse</Leg>}
      <Leg x={cx - 6} y={yImpact + 16} tx={150} ty={206} s={s} a="end">percuteur</Leg>
      <Leg x={128} y={yP + (inverse ? 4 : -4)} tx={110} ty={inverse ? 274 : 232} s={s} a="end">{inverse ? 'film (dessous)' : 'film (dessus)'}</Leg>
      <Leg x={290} y={yP} tx={300} ty={230} s={s}>tôle</Leg>
      <Tx x={210} y={296} s={s * 0.95} c={GRIS} w={600}>{inverse ? 'choc inversé : on frappe la face nue' : 'choc direct : on frappe la face peinte'}</Tx>
      {apres && <Loupe x={350} y={120} r={38} couleur={couleur} fissure={fissure} s={s} titre={inverse ? 'loupe (dessous)' : 'loupe (dessus)'}/>}
    </svg>);
}

// ---------- pliage sur mandrin cylindrique ----------
export function PliageScene({ D = 10, t = 0, fissure = false, couleur = BLEU, etroit = false, aria }) {
  const f = etroit ? 1.2 : 1, s = 13 * f;
  const r = 6 + D * 2.0, cx = 190, cy = 140, ep = 6, R = r + ep / 2, th = Math.PI * Math.min(1, t);
  const yB = cy + r + ep / 2, Ltot = 170;
  const arc = Array.from({ length: 31 }, (_, i) => { const phi = Math.PI / 2 - th * i / 30; return [cx + R * Math.cos(phi), cy + R * Math.sin(phi)]; });
  const phiF = Math.PI / 2 - th, rest = Math.max(0, Ltot - R * th);
  const fin = [cx + R * Math.cos(phiF) + rest * Math.sin(phiF), cy + R * Math.sin(phiF) - rest * Math.cos(phiF)];
  const pts = [[cx - 150, yB], ...arc, fin];
  const decal = o => { // décalage vers l’extérieur du pli (film)
    const g = [[cx - 150, yB + o], ...arc.map((_, i) => { const phi = Math.PI / 2 - th * i / 30; return [cx + (R + o) * Math.cos(phi), cy + (R + o) * Math.sin(phi)]; }),
      [cx + (R + o) * Math.cos(phiF) + rest * Math.sin(phiF), cy + (R + o) * Math.sin(phiF) - rest * Math.cos(phiF)]];
    return g.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  };
  const chem = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const plie = t >= 0.99;
  return (
    <svg viewBox="0 0 420 300" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={aria || `Pliage d’une tôle peinte à ${Math.round(180 * Math.min(1, t))}° autour d’un mandrin de ${D} mm de diamètre${plie ? (fissure ? ' : le film fissure sur le pli' : ' : le film est intact') : ''}`}>
      <rect x="20" y={yB + 6} width="120" height="22" rx="4" fill="#cbd5e1" stroke={GRIS}/>
      <circle cx={cx} cy={cy} r={r} fill="#64748b" stroke={INK}/><circle cx={cx} cy={cy} r={Math.max(2, r * 0.25)} fill="#cbd5e1"/>
      <path d={chem} fill="none" stroke={ACIER} strokeWidth={ep} strokeLinejoin="round"/>
      <path d={decal(ep / 2 + 1.5)} fill="none" stroke={couleur} strokeWidth="3" strokeLinejoin="round"/>
      {plie && fissure && [0.2, 0.4, 0.6, 0.8].map(q => { const phi = Math.PI / 2 - th * q; const x = cx + (R + 5) * Math.cos(phi), y = cy + (R + 5) * Math.sin(phi);
        return <line key={q} x1={x} y1={y} x2={x + 9 * Math.cos(phi)} y2={y + 9 * Math.sin(phi)} stroke={ROUGE} strokeWidth="2.6" strokeLinecap="round"/>; })}
      {t > 0 && t < 0.99 && <Fl x1={fin[0] + 20} y1={fin[1] + 10} x2={fin[0] + 4} y2={fin[1] - 16} c={BLEU}/>}
      <Leg x={cx + r * 0.3} y={cy + r * 0.3} tx={262} ty={Math.min(262, yB + 40)} s={s}>{`mandrin Ø ${D} mm`}</Leg>
      <Leg x={150} y={yB} tx={150} ty={Math.min(262, yB + 40)} s={s}>tôle d’acier</Leg>
      <Leg x={60} y={yB + ep / 2 + 1.5} tx={20} ty={Math.min(282, yB + 62)} s={s}>film (extérieur du pli)</Leg>
      {plie && <Tx x={410} y={42} a="end" s={s} c={fissure ? ROUGE : VERT}>{fissure ? 'fissures sur le pli' : 'pli sans fissure'}</Tx>}
      <Tx x={410} y={20} a="end" s={s * 0.95} c={GRIS} w={600}>{`film étiré d’environ ${M.nbf(100 * M.defPliage(D), 1)} %`}</Tx>
    </svg>);
}

// ---------- emboutissage ----------
export function EmboutScene({ d = 0, fissure = false, couleur = BLEU, etroit = false, aria, montrerD = true }) {
  const f = etroit ? 1.2 : 1, s = 13 * f, cx = 200, yP = 176, k = 6, dp = d * k, rb = 34;
  const plaque = o => { const a = 52; return `M 60 ${yP + o} L ${cx - a} ${yP + o} C ${cx - a + 22} ${yP + o}, ${cx - rb} ${yP - dp + o}, ${cx} ${yP - dp + o} C ${cx + rb} ${yP - dp + o}, ${cx + a - 22} ${yP + o}, ${cx + a} ${yP + o} L 340 ${yP + o}`; };
  return (
    <svg viewBox="0 0 420 300" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={aria || `Emboutissage : la bille a enfoncé la tôle de ${nbs(d)} mm${fissure ? ', première fissure du film au sommet du dôme' : ''}`}>
      {/* poinçon à bille */}
      <rect x={cx - 12} y={yP - dp + rb} width="24" height={300 - (yP - dp + rb)} fill="#64748b"/>
      <circle cx={cx} cy={yP - dp + rb - 3} r={rb} fill="#cbd5e1" stroke={INK}/>
      {/* serre-flan (dessous) et matrice (dessus) */}
      <rect x="60" y={yP + 5} width="100" height="40" fill="#475569"/><rect x="240" y={yP + 5} width="100" height="40" fill="#475569"/>
      <rect x="60" y={yP - 45} width="100" height="40" fill="#334155"/><rect x="240" y={yP - 45} width="100" height="40" fill="#334155"/>
      <path d={plaque(0)} fill="none" stroke={ACIER} strokeWidth="6"/>
      <path d={plaque(-4.5)} fill="none" stroke={couleur} strokeWidth="3"/>
      {fissure && <Fissures x={cx} y={yP - dp - 6} n={3} l={14} ang={-Math.PI / 2}/>}
      <Leg x={110} y={yP - 30} tx={14} ty={96} s={s}>matrice</Leg>
      <Leg x={110} y={yP + 30} tx={14} ty={250} s={s}>serre-flan</Leg>
      <Leg x={cx + 10} y={yP - dp + rb + 20} tx={250} ty={268} s={s}>poinçon à bille</Leg>
      <Leg x={300} y={yP - 4.5} tx={290} ty={110} s={s} a="start">film</Leg>
      <Leg x={320} y={yP} tx={350} ty={210} s={s} a="start">tôle</Leg>
      {montrerD && <g><line x1={cx + 44} x2={cx + 44} y1={yP} y2={yP - dp} stroke={ORANGE} strokeWidth="2"/><line x1={cx + 38} x2={cx + 50} y1={yP - dp} y2={yP - dp} stroke={ORANGE} strokeWidth="2"/>
        <Tx x={cx + 50} y={yP - dp / 2 + 4} a="start" s={s} c="#c2410c">d</Tx></g>}
      <Loupe x={352} y={58} r={30} couleur={couleur} fissure={fissure} s={s * 0.9} titre="sommet ×10"/>
    </svg>);
}

// ---------- abrasion sèche : abrasimètre à meules ----------
export function TaberScene({ angle = 0, cycles = 0, usure = 0, couleur = BLEU, etroit = false, aria }) {
  const f = etroit ? 1.2 : 1, s = 13 * f, cx = 175, cy = 160, rt = 62;
  const a = angle * Math.PI / 180;
  return (
    <svg viewBox="0 0 420 300" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={aria || `Abrasimètre à meules vu de dessus : l’éprouvette peinte tourne sous deux meules abrasives, ${cycles} cycles`}>
      <rect x="60" y="45" width="230" height="230" rx="16" fill="#e2e8f0" stroke={GRIS}/>
      <g transform={`rotate(${angle} ${cx} ${cy})`}>
        <rect x={cx - 92} y={cy - 92} width="184" height="184" rx="8" fill={couleur} opacity=".85" stroke={INK}/>
        <circle cx={cx} cy={cy} r={rt} fill="none" stroke="#1e293b" strokeWidth="20" opacity={Math.min(0.75, usure)}/>
        <circle cx={cx} cy={cy} r="10" fill="#334155"/>
        <line x1={cx} y1={cy - 92} x2={cx} y2={cy - 80} stroke="#fff" strokeWidth="3"/>
      </g>
      {/* meules */}
      {[-1, 1].map(sg => <g key={sg}><rect x={cx + sg * rt - 10} y={cy - 28} width="20" height="56" rx="6" fill="#7c2d12" stroke={INK}/>
        <line x1={cx + sg * rt} y1={cy - 28} x2={cx + sg * rt} y2={40} stroke={GRIS} strokeWidth="5"/></g>)}
      <rect x={cx - 26} y={cy - 120} width="52" height="18" rx="5" fill="#475569"/>
      {Array.from({ length: 6 }, (_, i) => { const r0 = 30 + 10 * i; return <circle key={i} cx={cx + r0 * Math.cos(a * 3 + i)} cy={cy - 108 + 4 * Math.sin(a * 5 + i)} r="1.6" fill="#64748b" opacity={cycles > 0 ? 0.7 : 0}/>; })}
      <Leg x={cx + rt + 10} y={cy + 10} tx={300} ty={170} s={s}>meule abrasive</Leg>
      <Leg x={cx + rt} y={70} tx={300} ty={80} s={s}>bras chargé</Leg>
      <Leg x={cx + 24} y={cy - 111} tx={300} ty={36} s={s}>aspiration</Leg>
      <Leg x={cx + 40} y={cy + 72} tx={240} ty={290} s={s}>éprouvette peinte</Leg>
      <Leg x={cx - rt} y={cy + 40} tx={20} ty={290} s={s} a="start">piste d’usure</Leg>
      <rect x="306" y="214" width="104" height="44" rx="8" fill="#0f172a"/>
      <Tx x={358} y={232} s={11.5 * f} c="#94a3b8" h={false} w={600}>compteur</Tx>
      <Tx x={358} y={252} s={15 * f} c="#4ade80" h={false}>{`${cycles} cycles`}</Tx>
    </svg>);
}

// ---------- abrasion humide : frottement à la brosse ----------
export function HumideScene({ pos = 0.5, cycles = 0, perte = 0, ep0 = 60, couleur = BLEU, etroit = false, aria }) {
  const f = etroit ? 1.2 : 1, s = 13 * f, xb = 90 + 200 * pos, yP = 190, h0 = 26, h = Math.max(2, h0 * (1 - perte / ep0));
  return (
    <svg viewBox="0 0 420 300" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={aria || `Frottement humide : une brosse mouillée d’eau savonneuse fait des allers-retours sur le film, ${cycles} cycles`}>
      <rect x="40" y={yP + 26} width="340" height="14" rx="3" fill="#cbd5e1" stroke={GRIS}/>
      <rect x="60" y={yP + 18} width="300" height="8" fill="#e5e7eb" stroke={GRIS}/>
      <rect x="60" y={yP + 18 - h0} width="300" height={h0} fill={couleur} opacity=".25"/>
      <rect x="60" y={yP + 18 - h0} width="40" height={h0} fill={couleur} opacity=".9"/><rect x="320" y={yP + 18 - h0} width="40" height={h0} fill={couleur} opacity=".9"/>
      <rect x="100" y={yP + 18 - h} width="220" height={h} fill={couleur} opacity=".9"/>
      {[120, 170, 230, 280].map((x, i) => <ellipse key={x} cx={x + 8 * Math.sin(pos * 6 + i)} cy={yP + 18 - h - 5} rx="6" ry="3" fill="#7dd3fc" opacity=".8"/>)}
      <g transform={`translate(${xb} 0)`}><rect x="-36" y={yP - 50 + 18 - h} width="72" height="30" rx="6" fill="#a16207" stroke={INK}/>
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-30 + 7.5 * i} x2={-30 + 7.5 * i} y1={yP - 20 + 18 - h} y2={yP - 6 + 18 - h} stroke="#1e293b" strokeWidth="2"/>)}
        <rect x="-8" y={yP - 90 + 18 - h} width="16" height="40" fill="#64748b"/></g>
      <Fl x1={150} y1={58} x2={270} y2={58} c={BLEU}/><Fl x1={270} y1={72} x2={150} y2={72} c={BLEU}/>
      <Tx x={210} y={44} s={s} c={BLEU}>allers-retours</Tx>
      <Leg x={xb + 30} y={yP - 34 + 18 - h} tx={330} ty={120} s={s}>brosse</Leg>
      <Leg x={130} y={yP + 12 - h} tx={20} ty={130} s={s}>eau savonneuse</Leg>
      <Leg x={80} y={yP + 18 - h0 / 2} tx={20} ty={268} s={s}>film non frotté</Leg>
      <Leg x={230} y={yP + 22} tx={200} ty={268} s={s}>support (carte)</Leg>
      <Tx x={360} y={170} s={s} c={GRIS} w={600}>{`${cycles} cycles`}</Tx>
    </svg>);
}

// ---------- texturomètre ----------
export function TextureScene({ t = 0, couleur = '#f5d0a9', etroit = false, aria, nom = 'produit' }) {
  const f = etroit ? 1.2 : 1, s = 13 * f, k = 5.5;
  const z = t <= M.T_DESC ? t : Math.max(0, M.T_DESC - (t - M.T_DESC) * 1.0);   // profondeur (mm)
  const ySurf = 196, yBas = ySurf - 26 + k * z;                                 // bas de la sonde
  const fil = t > M.T_DESC && t < M.T_DESC + 7;
  return (
    <svg viewBox="0 0 300 300" style={{ ...cadre, maxWidth: 360 }} role="img" aria-label={aria || `Texturomètre : une sonde cylindrique ${z > 0 ? `enfoncée de ${nbs(z)} mm dans le ${nom}` : 'au-dessus du produit'}`}>
      <rect x="40" y="268" width="220" height="14" rx="3" fill="#cbd5e1" stroke={GRIS}/>
      <rect x="230" y="20" width="18" height="248" fill="#64748b"/>
      <g transform={`translate(0 ${yBas - 150})`}>
        <rect x="120" y="40" width="128" height="22" rx="4" fill="#334155"/>
        <rect x="132" y="62" width="36" height="26" rx="3" fill="#0369a1"/>
        <rect x="143" y="88" width="14" height="62" fill={ACIER} stroke={INK}/>
      </g>
      {/* pot de produit */}
      <path d={`M 98 ${ySurf - 6} L 104 266 L 196 266 L 202 ${ySurf - 6}`} fill="none" stroke={GRIS} strokeWidth="3"/>
      <path d={`M 101 ${ySurf} L 105 264 L 195 264 L 199 ${ySurf} Z`} fill={couleur} opacity=".95"/>
      {z > 0 && <rect x="143" y={ySurf} width="14" height={Math.max(0, yBas - ySurf)} fill={ACIER}/>}
      {fil && <path d={`M 145 ${ySurf} Q 150 ${(ySurf + yBas) / 2 + 4} 147 ${yBas} L 153 ${yBas} Q 150 ${(ySurf + yBas) / 2 + 4} 155 ${ySurf} Z`} fill={couleur} stroke="#b45309" strokeWidth=".8"/>}
      <Leg x={160} y={yBas - 60} tx={14} ty={Math.max(30, yBas - 92)} s={s}>capteur de force</Leg>
      <Leg x={145} y={Math.min(yBas - 20, ySurf - 4)} tx={14} ty={Math.max(60, Math.min(ySurf - 30, yBas - 30))} s={s}>sonde</Leg>
      <Leg x={180} y={240} tx={14} ty={292} s={s}>{nom}</Leg>
      <Tx x={239} y={14} s={s * 0.9} c={GRIS} w={600}>colonne</Tx>
    </svg>);
}
export function GrapheTexture({ courbes = [], ymax = 8, ymin = -2, point = null, annot = null, etroit = false, carte = false, aria }) {
  const W = carte ? 300 : 420, H = carte ? 170 : 260, x0 = carte ? 36 : 54, x1 = W - 12, yT = carte ? 18 : 28, yB = H - (carte ? 24 : 36);
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.25 : 1);
  const gx = t => x0 + (x1 - x0) * t / M.T_TOT, gy = F => yT + (yB - yT) * (ymax - Math.max(ymin, Math.min(ymax, F))) / (ymax - ymin);
  const pasY = ymax > 6 ? 2 : ymax > 3 ? 1 : 0.5;
  const ty = []; for (let v = Math.ceil(ymin / pasY) * pasY; v <= ymax + 1e-9; v += pasY) ty.push(Math.round(v * 10) / 10);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label={aria || 'Courbe force en fonction du temps : la sonde descend puis remonte'}>
      {!carte && ty.map(v => <line key={v} x1={x0} x2={x1} y1={gy(v)} y2={gy(v)} stroke="#e5e9f0"/>)}
      {!carte && [0, 5, 10, 15, 20].map(t => <line key={t} x1={gx(t)} x2={gx(t)} y1={yT} y2={yB} stroke="#e5e9f0"/>)}
      <rect x={gx(0)} y={yT} width={gx(M.T_DESC) - gx(0)} height={yB - yT} fill="#e0f2fe" opacity=".45"/>
      <line x1={x0} x2={x1} y1={gy(0)} y2={gy(0)} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={yB} y2={yT - 6} stroke={GRIS} strokeWidth="1.6"/>
      {!carte && ty.map(v => <Tx key={`t${v}`} x={x0 - 6} y={gy(v) + 4.5} a="end" s={s} w={600} c={GRIS}>{nbs(v)}</Tx>)}
      {!carte && [0, 5, 10, 15, 20].map(t => <Tx key={`x${t}`} x={gx(t)} y={yB + s + 4} s={s} w={600} c={GRIS}>{t}</Tx>)}
      <Tx x={x0 + 6} y={yT - 10} a="start" s={s} c={GRIS}>F (N)</Tx>
      <Tx x={x1} y={yB - 6} a="end" s={s} c={GRIS}>t (s)</Tx>
      <Tx x={gx(M.T_DESC / 2)} y={yB - 6} s={s * 0.9} c={BLEU} w={600}>descente</Tx>
      {!carte && <Tx x={gx(15)} y={yT + 14} s={s * 0.9} c={GRIS} w={600}>remontée</Tx>}
      {courbes.map((c, i) => c.pts.length > 1 && <path key={i} d={c.pts.map(([t, F], j) => `${j ? 'L' : 'M'} ${gx(t).toFixed(1)} ${gy(F).toFixed(1)}`).join(' ')} fill="none" stroke={c.couleur} strokeWidth={c.fin ? 1.8 : 3} opacity={c.fin ? 0.5 : 1} strokeLinejoin="round"/>)}
      {annot && <g>
        <line x1={x0} x2={gx(M.T_DESC)} y1={gy(annot.F)} y2={gy(annot.F)} stroke={ORANGE} strokeDasharray="5 4" strokeWidth="1.6"/>
        <Tx x={gx(M.T_DESC) + 6} y={gy(annot.F) + 4} a="start" s={s} c="#c2410c">fermeté</Tx>
        <line x1={gx(11.5)} x2={gx(11.5)} y1={gy(0)} y2={gy(-annot.A)} stroke={VERT} strokeWidth="2"/>
        <Tx x={gx(12.5)} y={gy(-annot.A) + (carte ? -4 : 16)} a="start" s={s} c={VERT}>adhésivité</Tx></g>}
      {point && <circle cx={gx(point.t)} cy={gy(point.F)} r={carte ? 4 : 5.5} fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ---------- cartes ----------
const carteSvg = { ...cadre, maxWidth: 320 };
export function SvgChoc() {
  const panneau = (x0, inv) => { const cx = x0 + 70; return <g>
    <path d={`M ${x0 + 10} 110 L ${cx - 26} 110 Q ${cx} 134 ${cx + 26} 110 L ${x0 + 130} 110`} fill="none" stroke={ACIER} strokeWidth="5"/>
    <path d={`M ${x0 + 10} ${inv ? 114 : 106} L ${cx - 26} ${inv ? 114 : 106} Q ${cx} ${inv ? 140 : 128} ${cx + 26} ${inv ? 114 : 106} L ${x0 + 130} ${inv ? 114 : 106}`} fill="none" stroke={BLEU} strokeWidth="3"/>
    <rect x={cx - 6} y="54" width="12" height="40" fill="#64748b"/><Fl x1={cx} y1={30} x2={cx} y2={56} c={INK}/>
    {inv && <Fissures x={cx} y={128} n={3} l={12} ang={Math.PI / 2}/>}
    <Tx x={cx} y={24} s={13} c={INK}>{inv ? 'choc inversé' : 'choc direct'}</Tx>
    <Tx x={cx} y={164} s={12.5} c={inv ? ROUGE : GRIS} w={600}>{inv ? 'film bombé : étiré' : 'film dans le creux'}</Tx></g>; };
  return <svg viewBox="0 0 300 180" style={carteSvg} role="img" aria-label="Choc direct : le film est dans le creux de l’empreinte. Choc inversé : le film est sur la face bombée, étirée, et fissure plus tôt">{panneau(8, false)}{panneau(152, true)}</svg>;
}
export function SvgPliage() {
  const mini = (cx, r, fiss, txt) => <g>
    <circle cx={cx} cy={78} r={r} fill="#64748b"/>
    <path d={`M ${cx - 60} ${78 + r + 3} L ${cx} ${78 + r + 3} A ${r + 3} ${r + 3} 0 0 0 ${cx} ${78 - r - 3} L ${cx - 50} ${78 - r - 3}`} fill="none" stroke={ACIER} strokeWidth="5"/>
    <path d={`M ${cx - 60} ${78 + r + 7} L ${cx} ${78 + r + 7} A ${r + 7} ${r + 7} 0 0 0 ${cx} ${78 - r - 7} L ${cx - 50} ${78 - r - 7}`} fill="none" stroke={BLEU} strokeWidth="2.6"/>
    {fiss && [0.3, 0, -0.3].map(q => <line key={q} x1={cx + (r + 7) * Math.cos(q)} y1={78 + (r + 7) * Math.sin(q)} x2={cx + (r + 16) * Math.cos(q)} y2={78 + (r + 16) * Math.sin(q)} stroke={ROUGE} strokeWidth="2.6"/>)}
    <Tx x={cx - 10} y={158} s={12.5} c={fiss ? ROUGE : VERT} w={600}>{txt}</Tx></g>;
  return <svg viewBox="0 0 300 176" style={carteSvg} role="img" aria-label="Pliage : autour d’un gros mandrin le film s’étire peu et reste intact ; autour d’un petit mandrin il s’étire beaucoup et fissure">
    {mini(90, 30, false, 'gros Ø : peu étiré')}{mini(232, 9, true, 'petit Ø : très étiré')}
    <Tx x={150} y={18} s={13} c={INK}>film à l’extérieur du pli</Tx></svg>;
}
export function SvgAbrasion() {
  return <svg viewBox="0 0 300 170" style={carteSvg} role="img" aria-label="Abrasion sèche : deux meules frottent une éprouvette qui tourne, on pèse la perte de masse. Abrasion humide : une brosse mouillée frotte le film, on mesure la perte d’épaisseur">
    <circle cx="76" cy="88" r="52" fill={BLEU} opacity=".8"/><circle cx="76" cy="88" r="34" fill="none" stroke="#1e293b" strokeWidth="12" opacity=".5"/>
    <rect x="34" y="70" width="12" height="36" rx="4" fill="#7c2d12"/><rect x="106" y="70" width="12" height="36" rx="4" fill="#7c2d12"/>
    <path d="M 76 30 a 58 58 0 0 1 50 30" fill="none" stroke={INK} strokeWidth="2"/><polygon points="128,64 118,58 128,54" fill={INK}/>
    <Tx x={76} y={18} s={13} c={INK}>sèche : meules</Tx><Tx x={76} y={160} s={12.5} c={GRIS} w={600}>perte de masse</Tx>
    <rect x="170" y="106" width="116" height="12" fill={BLEU} opacity=".85"/><rect x="170" y="118" width="116" height="6" fill={ACIER}/>
    <rect x="200" y="74" width="50" height="22" rx="5" fill="#a16207"/>{[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1={205 + 8 * i} x2={205 + 8 * i} y1="96" y2="106" stroke="#1e293b" strokeWidth="2"/>)}
    <Fl x1={190} y1={62} x2={270} y2={62} c={BLEU}/><ellipse cx="190" cy="102" rx="5" ry="2.5" fill="#7dd3fc"/><ellipse cx="270" cy="102" rx="5" ry="2.5" fill="#7dd3fc"/>
    <Tx x={228} y={40} s={13} c={INK}>humide : brosse</Tx><Tx x={228} y={160} s={12.5} c={GRIS} w={600}>perte d’épaisseur</Tx>
  </svg>;
}
export function SvgCompromis() {
  const x0 = 46, x1 = 286, y0 = 140, y1 = 26;
  const pts = [['époxy', 0.12, 0.85], ['polyuréthane', 0.55, 0.9], ['acrylique', 0.88, 0.25], ['alkyde', 0.06, 0.5]];
  return <svg viewBox="0 0 300 176" style={carteSvg} role="img" aria-label="Compromis : un film très réticulé résiste à l’abrasion mais fissure au pliage ; un film souple se plie mais s’use ; un bon liant réunit les deux">
    <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
    <Tx x={x1} y={y0 + 18} a="end" s={12.5} c={GRIS}>ductilité (pliage, choc) →</Tx>
    <Tx x={x0 + 6} y={y1 - 10} a="start" s={12.5} c={GRIS}>résistance à l’abrasion ↑</Tx>
    {pts.map(([n, u, v]) => <g key={n}><circle cx={x0 + (x1 - x0) * u} cy={y0 - (y0 - y1) * v} r="6" fill={n === 'polyuréthane' ? VERT : BLEU}/>
      <Tx x={x0 + (x1 - x0) * u + (u > 0.7 ? -10 : 10)} y={y0 - (y0 - y1) * v + 5} a={u > 0.7 ? 'end' : 'start'} s={12.5} c={INK} w={600}>{n}</Tx></g>)}
  </svg>;
}
export function SvgTexture() {
  const P = M.PRODUITS.creme;
  return <GrapheTexture carte courbes={[{ pts: M.courbeTexture(P, 20), couleur: '#b45309' }]} ymax={2.5} ymin={-1} annot={{ F: M.fermete(P, 20), A: M.adhesivite(P, 20) }} aria="Courbe d’un texturomètre : le pic pendant la descente donne la fermeté, la force négative à la remontée donne l’adhésivité"/>;
}
