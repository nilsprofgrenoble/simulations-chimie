// Scènes de la simulation 448 « Adhérence : mécanismes, tests et rupture adhésive ou cohésive » :
//  • Arrachement : plot collé sur le revêtement, appareil de traction, force qui monte jusqu’à la rupture ; faces du plot et du support après rupture ;
//  • Pelage : ruban adhésif pelé à 180° (on tire la poignée du dynamomètre), front de pelage, résidus selon la nature de la rupture ;
//  • Quadrillage : panneau quadrillé au cutter, ruban appliqué puis arraché, carrés détachés (classes 0 à 5) ;
//  • GrapheCuisson : adhésion et cohésion selon la cuisson ; schémas des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import * as M from "./adhModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const FILM = '#f59e0b', FILM2 = '#fcd34d', ALU = '#cbd5e1';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const nb = M.nbf;
// bloque le défilement de la page quand on glisse une poignée au doigt (touch-action n’est pas pris en compte sur un élément SVG)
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
// surface du support (coupe) : rugueuse ou lisse
const bordSupport = (x0, x1, y, rug) => Array.from({ length: Math.round((x1 - x0) / 6) + 1 }, (_, i) => `${i ? 'L' : 'M'} ${x0 + i * 6} ${y + (rug ? (i % 2 ? 3 : -2) + 1.5 * rnd0(i) : 0)}`).join(' ');

// description de ce que l'on voit après l'essai (sans nommer la rupture : c'est la réponse de l'élève)
const DESC_ROMPU = { adhesive: 'le revêtement est resté sur le plot et le support est à nu', cohesive: 'du revêtement est resté des deux côtés, sur le plot et sur le support', support: 'un morceau de support est resté collé sous le plot' };
// ---------- arrachement ----------
// etat : 'avant' | 'traction' | 'rompu' ; F : force affichée (N) ; type : nature de la rupture
export function Arrachement({ sup = 'acier', etat = 'avant', F = 0, type = 'adhesive', d = M.D_PLOT, etroit = false, titre, avecFaces = true }) {
  const f = etroit ? 1.25 : 1, S = M.SUPPORTS[sup], rug = S.rugueux;
  const lev = etat === 'rompu' ? 34 : 0, x0 = 40, x1 = 380, ys = 250, ep = 10, px0 = 160, px1 = 260;
  const supDessous = type === 'support' && etat === 'rompu';
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 420 360" style={{ ...cadre, maxWidth: 440 }} role="img" aria-label={`Essai d’arrachement d’un plot de ${d} mm collé sur un revêtement appliqué sur ${S.nom}${etat === 'rompu' ? ` : le plot s’est détaché sous ${Math.round(F)} N ; ${DESC_ROMPU[type]}` : etat === 'traction' ? ` : la force monte, ${Math.round(F)} N` : ''}`}>
        <defs><linearGradient id="adh-alu" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset=".5" stopColor="#f8fafc"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient></defs>
        {/* support */}
        <path d={`${bordSupport(x0, x1, ys, rug)} L ${x1} 316 L ${x0} 316 Z`} fill={S.couleur} stroke={VERRE} strokeWidth="1.5"/>
        {supDessous && <path d={`M ${px0 + 6} ${ys} Q ${(px0 + px1) / 2} ${ys + 30} ${px1 - 6} ${ys} Z`} fill="#fff" stroke={VERRE} strokeWidth="1.2"/>}
        <Tx x={x0 + 8} y={306} a="start" s={12 * f} c={INK} w={600}>{S.nom}</Tx>
        {/* revêtement sur le support (sauf sous le plot si rupture adhésive) */}
        <rect x={x0} y={ys - ep} width={px0 - x0 - 2} height={ep} fill={FILM}/>
        <rect x={px1 + 2} y={ys - ep} width={x1 - px1 - 2} height={ep} fill={FILM}/>
        {!(etat === 'rompu' && (type === 'adhesive' || type === 'support')) && <rect x={px0 - 2} y={ys - (etat === 'rompu' ? ep / 2 : ep)} width={px1 - px0 + 4} height={etat === 'rompu' ? ep / 2 : ep} fill={FILM}/>}
        {/* plot (dolly) + colle + morceau arraché */}
        <g transform={`translate(0 ${-lev})`}>
          {etat === 'rompu' && type === 'adhesive' && <rect x={px0} y={ys - ep} width={px1 - px0} height={ep} fill={FILM}/>}
          {etat === 'rompu' && type === 'cohesive' && <rect x={px0} y={ys - ep} width={px1 - px0} height={ep / 2} fill={FILM}/>}
          {supDessous && <path d={`M ${px0 + 6} ${ys} Q ${(px0 + px1) / 2} ${ys + 30} ${px1 - 6} ${ys} Z`} fill={S.couleur} stroke={VERRE} strokeWidth="1.2"/>}
          <rect x={px0} y={ys - ep - 5} width={px1 - px0} height="5" fill="#a3a3a3"/>
          <rect x={px0} y={ys - ep - 45} width={px1 - px0} height="40" rx="4" fill="url(#adh-alu)" stroke={VERRE} strokeWidth="1.6"/>
          <rect x={(px0 + px1) / 2 - 8} y={ys - ep - 95} width="16" height="52" fill="#94a3b8" stroke={VERRE} strokeWidth="1.2"/>
        </g>
        {/* appareil de traction */}
        <path d={`M 110 ${ys - ep - 2} L 110 70 L 310 70 L 310 ${ys - ep - 2}`} fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round"/>
        <rect x="170" y="30" width="80" height="46" rx="6" fill="#1e293b"/>
        <rect x="176" y="36" width="68" height="26" rx="3" fill="#ecfccb"/>
        <text x="210" y="55" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="ui-monospace, monospace" fill={INK}>{`${Math.round(F)} N`}</text>
        {etat !== 'avant' && <Fl x1={210} y1={130} x2={210} y2={98 - lev / 3} c={ROUGE} w={3}/>}
        <Tx x={322} y={56} a="start" s={12 * f} c={GRIS} w={600}>appareil</Tx><Tx x={322} y={72} a="start" s={12 * f} c={GRIS} w={600}>d’arrachement</Tx>
        {etat === 'rompu' && <Tx x={210} y={346} s={14 * f} c={type === 'cohesive' ? ORANGE : type === 'adhesive' ? BLEU : '#7c2d12'}>{`rupture ${M.NOM_RUPTURE[type]}`}</Tx>}
      </svg>
      <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center', marginTop: 4 }}>{`plot métallique de ${d} mm collé sur le revêtement (orange)`}</div>
      {avecFaces && etat === 'rompu' && <Faces sup={sup} type={type} etroit={etroit}/>}
    </div>);
}
// faces vues de dessus après la rupture : dessous du plot et zone du support
export function Faces({ sup, type, etroit = false, carte = false }) {
  const S = M.SUPPORTS[sup], f = etroit && !carte ? 1.25 : 1;
  const face = (cx, cy, quoi) => {
    const fill = quoi === 'film' ? FILM : quoi === 'demi' ? FILM2 : quoi === 'support' ? S.couleur : quoi === 'nu' ? S.couleur : '#e2e8f0';
    return <g><circle cx={cx} cy={cy} r="34" fill={fill} stroke={VERRE} strokeWidth="1.6"/>
      {quoi === 'demi' && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={cx - 20 + 40 * rnd0(i + 3)} cy={cy - 20 + 40 * rnd0(i + 9)} r={4 + 4 * rnd0(i)} fill={FILM}/>)}
      {quoi === 'nu' && <circle cx={cx} cy={cy} r="34" fill="none" stroke={BLEU} strokeWidth="2" strokeDasharray="4 3"/>}</g>;
  };
  const plot = type === 'adhesive' ? 'film' : type === 'cohesive' ? 'demi' : 'support', zone = type === 'adhesive' ? 'nu' : type === 'cohesive' ? 'demi' : 'support';
  return (<svg viewBox="0 0 300 120" style={{ ...cadre, maxWidth: carte ? 300 : 360, marginTop: 6 }} role="img" aria-label={`Faces après la rupture : dessous du plot ${plot === 'film' ? 'couvert de revêtement' : plot === 'demi' ? 'couvert de revêtement des deux côtés' : 'avec un morceau de support'} ; support ${zone === 'nu' ? 'mis à nu' : zone === 'demi' ? 'encore couvert de revêtement' : 'arraché'}`}>
    {face(80, 52, plot)}{face(220, 52, zone)}
    <Tx x={80} y={106} s={12 * f} c={GRIS} w={600}>dessous du plot</Tx><Tx x={220} y={106} s={12 * f} c={GRIS} w={600}>support</Tx>
  </svg>);
}

// ---------- pelage ----------
// x : avancement du front (0 à 1) ; type : nature de la rupture ; F : force lue ; onX : on tire la poignée (exploration). Pelage à 90°.
export function Pelage({ sup = 'acier', x = 0, type = 'adhesive', F = 0, onX, invite = false, etroit = false, titre }) {
  const f = etroit ? 1.25 : 1, S = M.SUPPORTS[sup], refPoignee = useSansDefilement(!!onX);
  const X0 = 30, X1 = 390, yS = 230, a = X0 + 24, b = X1 - 40, front = a + (b - a) * x, yH = 70;
  const glisser = ev => { const { X } = coordSvg(ev.currentTarget.ownerSVGElement, ev); onX(Math.max(0, Math.min(1, (X - a) / (b - a)))); };
  const residus = type === 'cohesive' ? Array.from({ length: Math.max(0, Math.round((front - a) / 7)) }, (_, i) => <rect key={i} x={a + 7 * i} y={yS - 3 - 2 * rnd0(i)} width={4 + 2 * rnd0(i + 5)} height={3 + 2 * rnd0(i)} fill="#fde68a" stroke="#d97706" strokeWidth=".6"/>) : null;
  const fibres = type === 'support' ? Array.from({ length: Math.max(0, Math.round((front - a) / 9)) }, (_, i) => <path key={i} d={`M ${a + 9 * i} ${yS} l 3 6 l 3 -6`} fill="#fff" stroke={VERRE} strokeWidth=".8"/>) : null;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 420 300" style={{ ...cadre, maxWidth: 460, userSelect: 'none' }} role="img" aria-label={`Essai de pelage à 90° d’un ruban adhésif sur ${S.nom} : ${Math.round(100 * x)} % pelé, force ${nb(F, 1)} N${x > 0.05 ? ` ; ${type === 'cohesive' ? 'de la colle reste sur le support' : type === 'support' ? 'la surface du support est arrachée' : 'le support reste propre'}` : ''}`}>
        <rect x={X0} y={yS} width={X1 - X0} height="40" rx="3" fill={S.couleur} stroke={VERRE} strokeWidth="1.5"/>
        <Tx x={X1 - 8} y={yS + 28} a="end" s={12 * f} c={INK} w={600}>{S.nom}</Tx>
        {/* ruban encore collé (à droite du front) */}
        <rect x={front} y={yS - 9} width={b + 20 - front} height="9" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="1"/>
        <rect x={front} y={yS - 3} width={b + 20 - front} height="3" fill="#fde68a"/>
        {residus}{fibres}
        {/* ruban pelé, tiré verticalement */}
        <path d={`M ${front} ${yS - 6} Q ${front - 2} ${yS - 20} ${front} ${yS - 34} L ${front} ${yH + 34}`} fill="none" stroke="#60a5fa" strokeWidth="8" strokeLinecap="round"/>
        {type === 'cohesive' && x > 0.02 && <path d={`M ${front - 8} ${yS - 3} L ${front - 3} ${yS - 16} M ${front - 4} ${yS - 3} L ${front + 1} ${yS - 18}`} stroke="#d97706" strokeWidth="1.2"/>}
        {/* chariot du dynamomètre (glisse sur un rail) */}
        <line x1={X0} x2={X1} y1={yH - 34} y2={yH - 34} stroke="#94a3b8" strokeWidth="4"/>
        <g ref={refPoignee} role={onX ? 'slider' : undefined} tabIndex={onX ? 0 : undefined} aria-label={onX ? 'Tirer le ruban' : undefined} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * x)} className={onX ? 'adh-poignee' : undefined}
          onKeyDown={onX ? ev => { const dd = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 0.05 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -0.05 : 0; if (dd) { ev.preventDefault(); onX(Math.max(0, Math.min(1, x + dd))); } } : undefined}
          onPointerDown={onX ? ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); glisser(ev); } : undefined}
          onPointerMove={onX ? ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); glisser(ev); } } : undefined}>
          {onX && <rect x={front - 50} y={yH - 60} width="100" height="140" fill="transparent"/>}
          <rect x={front - 40} y={yH - 28} width="80" height="40" rx="6" fill="#1e293b"/>
          <rect x={front - 35} y={yH - 23} width="70" height="22" rx="3" fill="#ecfccb"/>
          <text x={front} y={yH - 7} textAnchor="middle" fontSize="14" fontWeight="800" fontFamily="ui-monospace, monospace" fill={INK}>{`${nb(F, 1)} N`}</text>
          <rect x={front - 6} y={yH + 12} width="12" height="24" rx="3" fill="#334155"/>
          {invite && <circle className="adh-pulse" cx={front + 52} cy={yH - 8} r={etroit ? 22 : 16} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          {onX && <circle className="adh-anneau" cx={front + 52} cy={yH - 8} r={etroit ? 14 : 10} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>}
          {onX && <Tx x={front + 52} y={yH + 24} s={12 * f} c="#c2410c">↔ tirer</Tx>}
        </g>
        <Tx x={210} y={290} s={12.5 * f} c={GRIS} w={600}>ruban de 25 mm de large, pelé à 90°</Tx>
        {x > 0.15 && <Tx x={(a + front) / 2} y={yS - 14} s={11.5 * f} c={type === 'adhesive' ? VERT : type === 'cohesive' ? '#b45309' : '#7c2d12'}>{type === 'adhesive' ? 'support propre' : type === 'cohesive' ? 'colle restée' : 'support arraché'}</Tx>}
      </svg>
    </div>);
}
// courbe F en fonction du déplacement
export function GraphePelage({ pts, Fmax = 20, etroit = false, carte = false, titre }) {
  const W = carte ? 300 : 520, H = carte ? 170 : 230, x0 = carte ? 36 : 52, x1 = W - 14, y0 = H - (carte ? 28 : 38), y1 = carte ? 18 : 24;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = u => x0 + (x1 - x0) * u, gy = F => y0 - (y0 - y1) * Math.min(F, Fmax) / Fmax;
  const pas = Fmax > 12 ? 5 : 2, ticks = Array.from({ length: Math.floor(Fmax / pas) + 1 }, (_, i) => i * pas);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -30 ${W} ${H + 30}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label="Force de pelage en fonction du déplacement de la pince : montée puis plateau irrégulier">
        {!carte && ticks.map(F => <line key={F} x1={x0} x2={x1} y1={gy(F)} y2={gy(F)} stroke="#eef2f7"/>)}
        {ticks.map(F => <Tx key={F} x={x0 - 6} y={gy(F) + 4.5} a="end" s={s} w={600} c={GRIS}>{F}</Tx>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 8} a="start" s={s} w={600} c={GRIS}>F (N)</Tx><Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>déplacement de la pince</Tx>
        {pts.length > 1 && <path d={pts.map((p, i) => `${i ? 'L' : 'M'} ${gx(p.u).toFixed(1)} ${gy(p.F).toFixed(1)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="2.4"/>}
      </svg>
    </div>);
}

// ---------- quadrillage ----------
// etape : 'quadrille' | 'ruban' | 'arrache' ; classe : 0 à 5
export function Quadrillage({ classe = 0, etape = 'arrache', sup = 'acier', etroit = false, titre, carte = false }) {
  const n = 6, c = carte ? 24 : 30, X = carte ? 18 : 40, Y = carte ? 16 : 40, S = M.SUPPORTS[sup];
  const part = etape === 'arrache' ? M.PART_CLASSE[classe] : 0;
  const ordre = Array.from({ length: n * n }, (_, i) => i).sort((a, b) => rnd0(a + 101) - rnd0(b + 101));
  const parti = new Set(ordre.slice(0, Math.round(part * n * n)));
  const W = carte ? 300 : 420, H = carte ? 190 : 300, f = etroit && !carte ? 1.25 : 1;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 440 }} role="img" aria-label={`Essai de quadrillage : ${etape === 'arrache' ? `après arrachement du ruban, ${Math.round(part * 100)} % des carrés sont détachés, classe ${classe}` : etape === 'ruban' ? 'un ruban adhésif est appliqué sur le quadrillage' : 'le revêtement est incisé en quadrillage jusqu’au support'}`}>
        <rect x={X - 12} y={Y - 12} width={n * c + 24} height={n * c + 24} rx="6" fill={FILM} stroke="#b45309" strokeWidth="1.2"/>
        {Array.from({ length: n * n }, (_, i) => { const cx = X + (i % n) * c, cy = Y + Math.floor(i / n) * c; return <rect key={i} x={cx + 1} y={cy + 1} width={c - 2} height={c - 2} fill={parti.has(i) ? S.couleur : FILM} stroke={parti.has(i) ? VERRE : 'none'} strokeWidth=".8"/>; })}
        {Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={X + i * c} x2={X + i * c} y1={Y - 6} y2={Y + n * c + 6} stroke="#78350f" strokeWidth="1.3"/><line y1={Y + i * c} y2={Y + i * c} x1={X - 6} x2={X + n * c + 6} stroke="#78350f" strokeWidth="1.3"/></g>)}
        {etape === 'ruban' && <rect x={X - 18} y={Y + c} width={n * c + 36} height={c * 4} fill="#bfdbfe" opacity=".55" stroke="#60a5fa"/>}
        {!carte && <g>
          <Tx x={X + n * c + 40} y={Y + 20} a="start" s={13 * f} c={INK}>{etape === 'arrache' ? `classe ${classe}` : etape === 'ruban' ? 'ruban appliqué' : 'quadrillage au cutter'}</Tx>
          {etape === 'arrache' && <Tx x={X + n * c + 40} y={Y + 42} a="start" s={12 * f} c={GRIS} w={600}>{`${Math.round(part * 100)} % détachés`}</Tx>}
          {[0, 1, 2, 3, 4, 5].map(k => <Tx key={k} x={X + n * c + 40} y={Y + 80 + 19 * k} a="start" s={11.5 * f} c={k === classe && etape === 'arrache' ? ORANGE : GRIS} w={k === classe ? 700 : 500}>{`${k} : ${['aucun', '< 5 %', '5 à 15 %', '15 à 35 %', '35 à 65 %', '> 65 %'][k]}`}</Tx>)}
        </g>}
        {carte && <Tx x={X + n * c + 22} y={Y + 70} a="start" s={12} c={GRIS} w={600}>{`classe ${classe}`}</Tx>}
      </svg>
    </div>);
}

// ---------- cuisson : adhésion et cohésion ----------
export function GrapheCuisson({ cuisson = null, etroit = false, carte = false, titre }) {
  const W = carte ? 300 : 500, H = carte ? 190 : 260, x0 = carte ? 36 : 50, x1 = W - 16, y0 = H - (carte ? 36 : 46), y1 = carte ? 20 : 26;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const A = u => 8 * (u < 0.6 ? 1 : 1 - 0.55 * (u - 0.6) / 0.4), C = u => 9 * Math.min(1.15, 0.3 + 0.7 * Math.min(1, u / 0.5) + 0.15 * Math.max(0, (u - 0.5) / 0.5));
  const gx = u => x0 + (x1 - x0) * u, gy = v => y0 - (y0 - y1) * v / 11;
  const tr = g => Array.from({ length: 51 }, (_, i) => `${i ? 'L' : 'M'} ${gx(i / 50).toFixed(1)} ${gy(g(i / 50)).toFixed(1)}`).join(' ');
  const uC = cuisson === 'sous' ? 0.1 : cuisson === 'normale' ? 0.5 : cuisson === 'sur' ? 1 : null;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="Adhésion et cohésion selon la cuisson : la cohésion augmente avec la cuisson ; l’adhésion diminue quand la cuisson est trop poussée ; la rupture se produit au plus faible des deux">
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.5"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.5"/>
        <path d={`M ${gx(0)} ${gy(0)} ${Array.from({ length: 51 }, (_, i) => `L ${gx(i / 50).toFixed(1)} ${gy(Math.min(A(i / 50), C(i / 50))).toFixed(1)}`).join(' ')} L ${gx(1)} ${gy(0)} Z`} fill="#fef3c7" opacity=".8"/>
        <path d={tr(A)} fill="none" stroke={BLEU} strokeWidth="3"/><path d={tr(C)} fill="none" stroke={ORANGE} strokeWidth="3"/>
        <Tx x={gx(0.02)} y={gy(A(0)) - 8} a="start" s={s} c={BLEU}>adhésion</Tx>
        <Tx x={gx(0.98)} y={gy(C(1)) - 8} a="end" s={s} c={ORANGE}>cohésion</Tx>
        <Tx x={gx(0.5)} y={gy(1.6)} s={s * 0.95} c="#a16207" w={600}>la rupture se fait au plus faible</Tx>
        {[['trop courte', 0.1], ['normale', 0.5], ['trop poussée', 0.95]].map(([l, u]) => <Tx key={l} x={gx(u)} y={y0 + 16} s={s * 0.92} w={600} c={GRIS} a={u > 0.9 ? 'end' : 'middle'}>{l}</Tx>)}
        <Tx x={x1} y={H - 4} a="end" s={s * 0.92} w={600} c={GRIS}>cuisson (durée, température)</Tx>
        <Tx x={x0 + 4} y={y1 - 8} a="start" s={s * 0.92} w={600} c={GRIS}>résistance</Tx>
        {uC != null && <line x1={gx(uC)} x2={gx(uC)} y1={y1} y2={y0} stroke={ROUGE} strokeWidth="1.6" strokeDasharray="5 4"/>}
      </svg>
    </div>);
}

// ---------- cartes ----------
export function SvgContact() {
  return (<svg viewBox="0 0 300 160" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Contact intime : sur une surface propre et mouillable, le liquide s’étale et épouse les aspérités ; sur une surface grasse ou peu mouillable, il perle et ne touche le support qu’en quelques points">
    <path d={`${bordSupport(14, 140, 110, true)} L 140 140 L 14 140 Z`} fill="#94a3b8"/>
    <path d={`${bordSupport(20, 134, 104, true).replace('M', 'M')} L 134 92 Q 77 80 20 92 Z`} fill={FILM} opacity=".9"/>
    <path d={`${bordSupport(160, 286, 110, true)} L 286 140 L 160 140 Z`} fill="#94a3b8"/>
    <ellipse cx="223" cy="90" rx="34" ry="20" fill={FILM} opacity=".9"/>
    {[178, 196, 250, 266].map(x => <ellipse key={x} cx={x} cy="106" rx="6" ry="3" fill="#57534e" opacity=".6"/>)}
    <Tx x={77} y={22} s={12.5} c={VERT}>propre, mouillable</Tx><Tx x={77} y={40} s={11.5} c={GRIS} w={600}>contact intime</Tx>
    <Tx x={223} y={22} s={12.5} c={ROUGE}>gras ou peu mouillable</Tx><Tx x={223} y={40} s={11.5} c={GRIS} w={600}>la goutte perle</Tx>
    <Tx x={150} y={156} s={11.5} c={GRIS} w={600}>forces d’adhésion : portée inférieure à 1 nm</Tx>
  </svg>);
}
export function SvgMecanismes() {
  const cases = [['ancrage mécanique', 'la colle durcit dans les aspérités'], ['diffusion', 'les chaînes s’interpénètrent'], ['adsorption', 'liaisons H, van der Waals, covalentes'], ['électrostatique', 'charges opposées (rôle mineur)']];
  return (<svg viewBox="0 0 300 196" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Quatre mécanismes d’adhésion : ancrage mécanique, diffusion, adsorption, interactions électrostatiques">
    {cases.map(([t, d], i) => { const x = 8 + (i % 2) * 146, y = 8 + Math.floor(i / 2) * 94; return <g key={i}>
      <rect x={x} y={y} width="138" height="86" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <rect x={x + 10} y={y + 44} width="118" height="14" fill="#94a3b8"/>
      {i === 0 && <path d={`M ${x + 10} ${y + 44} ${Array.from({ length: 10 }, (_, j) => `L ${x + 16 + 12 * j} ${y + (j % 2 ? 52 : 40)}`).join(' ')} L ${x + 128} ${y + 44} L ${x + 128} ${y + 32} L ${x + 10} ${y + 32} Z`} fill={FILM}/>}
      {i === 1 && <g><rect x={x + 10} y={y + 30} width="118" height="14" fill={FILM}/>{Array.from({ length: 8 }, (_, j) => <path key={j} d={`M ${x + 16 + 14 * j} ${y + 36} q 4 8 0 16`} fill="none" stroke="#b45309" strokeWidth="1.6"/>)}</g>}
      {i === 2 && <g><rect x={x + 10} y={y + 30} width="118" height="12" fill={FILM}/>{Array.from({ length: 7 }, (_, j) => <line key={j} x1={x + 18 + 16 * j} x2={x + 18 + 16 * j} y1={y + 42} y2={y + 44} stroke={BLEU} strokeWidth="2.2" strokeDasharray="1 1"/>)}</g>}
      {i === 3 && <g><rect x={x + 10} y={y + 30} width="118" height="12" fill={FILM}/>{Array.from({ length: 6 }, (_, j) => <g key={j}><Tx x={x + 22 + 18 * j} y={y + 40} s={11} c={ROUGE} h={false}>+</Tx><Tx x={x + 22 + 18 * j} y={y + 56} s={12} c={BLEU} h={false}>−</Tx></g>)}</g>}
      <Tx x={x + 69} y={y + 22} s={12.5} c={INK}>{t}</Tx>
      <Tx x={x + 69} y={y + 76} s={9.6} c={GRIS} w={600}>{d}</Tx>
    </g>; })}
  </svg>);
}
export function SvgRuptures() {
  const col = (x, titre, haut, bas, c) => <g>
    <rect x={x} y="30" width="84" height="16" fill={ALU} stroke={VERRE}/>
    {haut && <rect x={x} y="46" width="84" height={haut} fill={FILM}/>}
    <rect x={x} y="96" width="84" height="22" fill="#94a3b8"/>
    {bas && <rect x={x} y={96 - bas} width="84" height={bas} fill={FILM}/>}
    {titre === 'support' && <path d={`M ${x + 14} 96 Q ${x + 42} 116 ${x + 70} 96 Z`} fill="#fff"/>}
    {titre === 'support' && <path d={`M ${x + 14} 62 Q ${x + 42} 82 ${x + 70} 62 Z`} fill="#94a3b8"/>}
    <Tx x={x + 42} y={140} s={12.5} c={c}>{titre}</Tx>
  </g>;
  return (<svg viewBox="0 0 300 160" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Trois ruptures : adhésive, le revêtement part entier avec le plot et le support est à nu ; cohésive, du revêtement reste sur les deux faces ; rupture du support, un morceau de support est arraché">
    {col(10, 'adhésive', 12, 0, BLEU)}{col(108, 'cohésive', 6, 6, ORANGE)}{col(206, 'support', 12, 0, '#7c2d12')}
    <Tx x={150} y={18} s={12} c={GRIS} w={600}>plot (en haut) et support (en bas) après rupture</Tx>
  </svg>);
}
export function SvgTests() {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Trois tests d’adhérence : quadrillage avec un ruban, arrachement d’un plot collé, pelage d’une bande souple">
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={16 + (i % 4) * 16} y={30 + Math.floor(i / 4) * 16} width="14" height="14" fill={[2, 7, 9].includes(i) ? '#94a3b8' : FILM}/>)}
    <Tx x={48} y={118} s={12} c={INK}>quadrillage</Tx><Tx x={48} y={134} s={11} c={GRIS} w={600}>classe 0 à 5</Tx>
    <rect x="114" y="80" width="72" height="12" fill="#94a3b8"/><rect x="114" y="74" width="72" height="6" fill={FILM}/><rect x="132" y="50" width="36" height="24" rx="3" fill={ALU} stroke={VERRE}/>
    <Fl x1={150} y1={48} x2={150} y2={22} c={ROUGE} w={2.4} t={8}/>
    <Tx x={150} y={118} s={12} c={INK}>arrachement</Tx><Tx x={150} y={134} s={11} c={GRIS} w={600}>contrainte en MPa</Tx>
    <rect x="210" y="80" width="80" height="12" fill="#94a3b8"/><rect x="210" y="74" width="40" height="6" fill="#60a5fa"/>
    <path d="M 250 77 Q 240 68 252 62 L 286 62" fill="none" stroke="#60a5fa" strokeWidth="5"/><Fl x1={276} y1={62} x2={296} y2={62} c={ROUGE} w={2.4} t={7}/>
    <Tx x={250} y={118} s={12} c={INK}>pelage</Tx><Tx x={250} y={134} s={11} c={GRIS} w={600}>N par cm de largeur</Tx>
  </svg>);
}
