// Scènes de la simulation 455 « Extraction solide-liquide et chromatographie sur colonne » :
//  • SoxhletScene : extracteur de Soxhlet animé (ballon chauffé, vapeur, réfrigérant, chambre qui se remplit puis siphonne) ;
//  • GrapheExtraction : part de l’huile extraite selon le nombre de cycles, et palier de la macération ;
//  • ColonneScene : colonne de silice, bandes colorées qui descendent, tubes de fractions qui se remplissent ;
//  • CcmFractions : plaque de CCM des fractions ; schémas des cartes « À retenir ».
import { KIT } from "../commun";
import * as M from "./solcolModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 14, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Leg = ({ x, y, tx, ty, children, s, a = 'start', c = GRIS }) => <g><line x1={x} y1={y} x2={tx} y2={ty} stroke={c} strokeWidth="1.2"/><circle cx={x} cy={y} r="2.4" fill={c}/><Tx x={tx + (a === 'start' ? 3 : a === 'end' ? -3 : 0)} y={ty + 4} a={a} s={s} c={INK} w={600}>{children}</Tx></g>;
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.2, t = 8 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const jaune = a => `rgba(234, 179, 8, ${Math.max(0, Math.min(0.9, a))})`;
const SOLV = 'rgba(186, 230, 253, 0.75)';
// mélange de couleurs pondéré (tubes)
const melange = (parts) => {
  const tot = parts.reduce((s, [, a]) => s + a, 0); if (tot <= 0) return null;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const c = parts.reduce((acc, [h, a]) => { const v = rgb(h); return acc.map((x, i) => x + v[i] * a / tot); }, [0, 0, 0]);
  return `rgb(${c.map(Math.round).join(',')})`;
};

// ---------- Soxhlet ----------
// phase : 0 à 1 dans le cycle en cours (0 à 0,8 : la chambre se remplit ; 0,8 à 1 : siphonnage) ; enCours : chauffage actif
// conc : teinte de la chambre (huile du cycle) ; ballon : teinte du ballon (huile accumulée) ; broye : grains broyés
export function SoxhletScene({ phase = 0, enCours = false, conc = 0, ballon = 0, broye = true, n = 0, etroit = false, aria, montrerCycles = true }) {
  const f = etroit ? 1.2 : 1, s = 13 * f;
  const xc = 190;
  // corps de l’extracteur
  const chG = xc - 30, chD = xc + 30, chH = 122, chB = 222;      // chambre (intérieur)
  const ySiph = 150;                                              // sommet du siphon : niveau maximal du liquide
  const niv = !enCours && phase === 0 ? 0 : phase < 0.8 ? phase / 0.8 : Math.max(0, 1 - (phase - 0.8) / 0.2);
  const yNiv = chB - (chB - ySiph) * niv;
  const siphon = enCours && phase >= 0.8;
  const yBal = 334, rBal = 44;
  const grains = Array.from({ length: 40 }, (_, i) => ({ x: xc - 13 + (i * 37 % 27), y: 146 + (i * 53 % 70), r: broye ? 1.7 : 3.4 }));
  const liq = c => yNiv < chB - 0.5 && <rect x={chG + 1} y={yNiv} width={chD - chG - 2} height={chB - yNiv} fill={c}/>;
  const tube = (d, w, interieur = '#fff') => <g><path d={d} fill="none" stroke={VERRE} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round"/><path d={d} fill="none" stroke={interieur} strokeWidth={w - 3.2} strokeLinejoin="round" strokeLinecap="round"/></g>;
  const dVap = `M ${xc - 6} 250 L ${xc - 52} 250 L ${xc - 52} 106 L ${xc - 12} 106`;
  const dSiph = `M ${chD} ${chB - 3} L ${xc + 40} ${chB - 3} L ${xc + 40} ${ySiph} L ${xc + 50} ${ySiph} L ${xc + 50} 256 L ${xc + 6} 256`;
  return (
    <svg viewBox="0 0 420 420" style={{ ...cadre, maxWidth: 460 }} role="img" aria-label={aria || `Montage d’extraction de Soxhlet : ${enCours ? 'chauffage en cours' : 'à l’arrêt'}${montrerCycles ? `, ${n} cycles` : ''}`}>
      <defs>
        <linearGradient id="sxVerre" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0" stopOpacity=".55"/><stop offset=".5" stopColor="#fff" stopOpacity=".2"/><stop offset="1" stopColor="#e2e8f0" stopOpacity=".55"/></linearGradient>
        <linearGradient id="sxChauffe" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#64748b"/><stop offset="1" stopColor="#334155"/></linearGradient>
      </defs>
      {/* potence, noix et pinces */}
      <rect x="18" y="404" width="150" height="10" rx="3" fill="#94a3b8"/>
      <rect x="26" y="20" width="7" height="386" rx="3" fill="#94a3b8"/>
      {[[56, xc - 24], [128, xc - 30], [278, xc - 12]].map(([y, x2]) => <g key={y}><rect x="22" y={y - 6} width="16" height="12" rx="2" fill="#475569"/><rect x="38" y={y - 3} width={x2 - 38} height="6" fill="#94a3b8"/><rect x={x2 - 4} y={y - 8} width="8" height="16" rx="2" fill="#475569"/></g>)}
      {/* chauffe-ballon (berceau) */}
      <path d={`M ${xc - 62} ${yBal - 6} A 62 62 0 0 0 ${xc + 62} ${yBal - 6} L ${xc + 62} 404 L ${xc - 62} 404 Z`} fill="url(#sxChauffe)"/>
      <path d={`M ${xc - 50} ${yBal - 2} A 50 50 0 0 0 ${xc + 50} ${yBal - 2}`} fill="none" stroke={enCours ? '#f97316' : '#94a3b8'} strokeWidth="3" opacity=".9"/>
      <rect x={xc + 30} y={388} width="18" height="9" rx="2" fill={enCours ? '#f97316' : '#cbd5e1'}/>
      {/* ballon */}
      <rect x={xc - 9} y={262} width="18" height="34" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
      <circle cx={xc} cy={yBal} r={rBal} fill="#fff" stroke={VERRE} strokeWidth="2.4"/>
      <path d={`M ${xc - 41} ${yBal + 14} A ${rBal - 2} ${rBal - 2} 0 0 0 ${xc + 41} ${yBal + 14} Z`} fill={SOLV}/>
      <path d={`M ${xc - 41} ${yBal + 14} A ${rBal - 2} ${rBal - 2} 0 0 0 ${xc + 41} ${yBal + 14} Z`} fill={jaune(ballon)}/>
      {[[-14, 6], [-2, 3], [10, 7], [20, 1]].map(([dx, dy], k) => <circle key={k} cx={xc + dx} cy={yBal + 36 + dy * 0.3} r="2.6" fill="#78716c"/>)}
      {enCours && [0, 1, 2, 3].map(i => <circle key={i} cx={xc - 18 + 12 * i} cy={yBal + 34 - ((phase * 70 + i * 11) % 20)} r="1.8" fill="#fff" opacity=".95"/>)}
      {/* tube de vapeur et siphon (derrière le corps) */}
      {tube(dVap, 11, enCours && !siphon ? '#eff6ff' : '#fff')}
      {enCours && !siphon && [0, 1, 2].map(i => <circle key={i} cx={xc - 52} cy={244 - ((phase * 420 + i * 46) % 136)} r="2.2" fill="#93c5fd"/>)}
      {tube(dSiph, 6.5, siphon ? '#facc15' : '#fff')}
      {!siphon && yNiv < chB - 0.5 && <line x1={xc + 40} x2={xc + 40} y1={chB - 3} y2={Math.max(ySiph, yNiv)} stroke="#bae6fd" strokeWidth="3.2"/>}
      {/* corps de l’extracteur : col, chambre, cône et tube inférieur (rodages) */}
      <rect x={xc - 13} y={92} width="26" height="34" rx="3" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
      <rect x={xc - 15} y={92} width="30" height="9" fill="#e2e8f0" stroke={VERRE} strokeWidth="1.2"/>
      <path d={`M ${chG} ${chH - 4} Q ${chG} ${chH - 8} ${chG + 6} ${chH - 8} L ${chD - 6} ${chH - 8} Q ${chD} ${chH - 8} ${chD} ${chH - 4} L ${chD} ${chB} L ${xc + 9} ${chB + 18} L ${xc + 9} 268 L ${xc - 9} 268 L ${xc - 9} ${chB + 18} L ${chG} ${chB} Z`} fill="#fff" stroke={VERRE} strokeWidth="2.4"/>
      {liq(SOLV)}{liq(jaune(conc))}
      <rect x={xc - 11} y={256} width="22" height="10" fill="#e2e8f0" stroke={VERRE} strokeWidth="1.2"/>
      {/* cartouche de cellulose, coton, graines */}
      <path d={`M ${xc - 18} 132 L ${xc - 18} 214 Q ${xc - 18} 220 ${xc - 12} 220 L ${xc + 12} 220 Q ${xc + 18} 220 ${xc + 18} 214 L ${xc + 18} 132`} fill="#fef3c7" stroke="#a16207" strokeWidth="1.6" opacity=".95"/>
      <path d={`M ${xc - 17} 140 q 4 -6 8 0 q 4 -6 8 0 q 4 -6 8 0 q 4 -6 8 0`} fill="#fff" stroke="#cbd5e1" strokeWidth="1.2"/>
      {grains.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill="#78350f"/>)}
      <rect x={chG + 2} y={chH - 6} width="6" height={chB - chH} fill="url(#sxVerre)"/>
      {/* réfrigérant à boules */}
      <rect x={xc - 18} y={12} width="36" height="80" rx="8" fill="#e0f2fe" stroke={VERRE} strokeWidth="2.2"/>
      <path d={`M ${xc - 4} 10 ${[26, 44, 62, 80].map(y => `L ${xc - 4} ${y - 9} C ${xc - 13} ${y - 6}, ${xc - 13} ${y + 6}, ${xc - 4} ${y + 9}`).join(' ')} L ${xc - 4} 96`} fill="none" stroke={VERRE} strokeWidth="1.6"/>
      <path d={`M ${xc + 4} 10 ${[26, 44, 62, 80].map(y => `L ${xc + 4} ${y - 9} C ${xc + 13} ${y - 6}, ${xc + 13} ${y + 6}, ${xc + 4} ${y + 9}`).join(' ')} L ${xc + 4} 96`} fill="none" stroke={VERRE} strokeWidth="1.6"/>
      <rect x={xc + 18} y={20} width="16" height="7" fill="#e0f2fe" stroke={VERRE} strokeWidth="1.4"/><rect x={xc + 18} y={78} width="16" height="7" fill="#e0f2fe" stroke={VERRE} strokeWidth="1.4"/>
      <Fl x1={xc + 36} y1={23.5} x2={xc + 60} y2={23.5} c={BLEU} w={2}/><Fl x1={xc + 60} y1={81.5} x2={xc + 36} y2={81.5} c={BLEU} w={2}/>
      {enCours && !siphon && <circle cx={xc} cy={100 + ((phase * 300) % 30)} r="2.6" fill="#38bdf8"/>}
      {/* légendes */}
      <Tx x={xc + 64} y={28} a="start" s={s * 0.9} c={BLEU} w={600}>sortie d’eau</Tx>
      <Tx x={xc + 64} y={86} a="start" s={s * 0.9} c={BLEU} w={600}>entrée d’eau</Tx>
      <Leg x={xc + 18} y={54} tx={276} ty={54} s={s}>réfrigérant à boules</Leg>
      <Leg x={xc + 18} y={176} tx={276} ty={130} s={s}>cartouche, graines</Leg>
      <Leg x={xc + 50} y={200} tx={276} ty={200} s={s}>siphon</Leg>
      <Leg x={chD} y={chB - 10} tx={276} ty={232} s={s}>chambre</Leg>
      <Leg x={xc - 52} y={180} tx={128} ty={160} s={s} a="end">tube de vapeur</Leg>
      <Leg x={xc - 30} y={yBal - 10} tx={128} ty={300} s={s} a="end">ballon</Leg>
      <Leg x={xc + 10} y={yBal + 37} tx={276} ty={350} s={s}>pierre ponce</Leg>
      <Leg x={xc - 55} y={380} tx={128} ty={392} s={s} a="end">chauffe-ballon</Leg>
      {montrerCycles && <Tx x={330} y={396} s={s} c={GRIS} w={700}>{`cycles : ${n}`}</Tx>}
    </svg>);
}

export function GrapheExtraction({ points = [], mac = null, carte = false, etroit = false, aria }) {
  const W = carte ? 300 : 420, H = carte ? 170 : 240, x0 = carte ? 36 : 52, x1 = W - 14, yT = carte ? 18 : 26, yB = H - (carte ? 24 : 34);
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.25 : 1);
  const gx = k => x0 + (x1 - x0) * k / M.MAX_CYCLES, gy = p => yB - (yB - yT) * p;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label={aria || 'Part de l’huile extraite en fonction du nombre de cycles'}>
      {!carte && [0, 0.25, 0.5, 0.75, 1].map(p => <g key={p}><line x1={x0} x2={x1} y1={gy(p)} y2={gy(p)} stroke="#e5e9f0"/><Tx x={x0 - 6} y={gy(p) + 4.5} a="end" s={s} w={600} c={GRIS}>{100 * p}</Tx></g>)}
      {!carte && [0, 2, 4, 6, 8, 10, 12].map(k => <Tx key={k} x={gx(k)} y={yB + s + 4} s={s} w={600} c={GRIS}>{k}</Tx>)}
      <line x1={x0} x2={x1} y1={yB} y2={yB} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={yB} y2={yT - 6} stroke={GRIS} strokeWidth="1.6"/>
      <Tx x={x0 + 6} y={yT - 10} a="start" s={s} c={GRIS}>huile extraite (%)</Tx>
      <Tx x={x1} y={yB - 6} a="end" s={s} c={GRIS}>cycles</Tx>
      {mac != null && <g><line x1={x0} x2={x1} y1={gy(mac)} y2={gy(mac)} stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/><Tx x={x1 - 4} y={gy(mac) - 6} a="end" s={s * 0.95} c="#c2410c">macération (un contact)</Tx></g>}
      {points.length > 1 && <path d={points.map(([k, p], i) => `${i ? 'L' : 'M'} ${gx(k).toFixed(1)} ${gy(p).toFixed(1)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="2.6"/>}
      {points.map(([k, p]) => <circle key={k} cx={gx(k)} cy={gy(p)} r={carte ? 3.5 : 5} fill={BLEU} stroke="#fff" strokeWidth="1.6"/>)}
    </svg>);
}

// ---------- colonne de chromatographie ----------
// V : volume d’éluant écoulé (mL) ; plan : changements d’éluant ; charge : 'normale' | 'forte'
export function ColonneScene({ V = 0, plan = [{ V: 0, x: 0 }], charge = 'normale', depose = true, etroit = false, aria, tubes = true }) {
  const f = etroit ? 1.2 : 1, s = 13 * f;
  const cx = 120, top = 46, zh = 66, zb = 280, L = zb - zh;
  const x = M.xA(plan, V), teinteEl = x === 0 ? '#f0f9ff' : x <= 0.1 ? '#e0f2fe' : x <= 0.3 ? '#bae6fd' : '#7dd3fc';
  const bandes = depose ? Object.keys(M.COMPOSES).map(c => { const z = M.position(c, plan, V); const sz = (charge === 'forte' ? 2.2 : 1) * 0.03 * Math.sqrt(1 + 3 * z); return { c, z, sz }; }) : [];
  const nTubes = M.NB_TUBES, enCours = Math.min(nTubes - 1, Math.floor(V / M.V_TUBE));
  const contenus = tubes ? Array.from({ length: nTubes }, (_, k) => M.contenuTube(k, plan, charge)) : [];
  const tx0 = 206, tw = 12, gap = 3.2;
  return (
    <svg viewBox="0 0 420 340" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={aria || `Colonne de chromatographie : ${M.nbf(V, 0)} mL d’éluant écoulés`}>
      {/* potence */}
      <rect x="20" y="20" width="8" height="300" fill="#94a3b8"/><rect x="24" y="120" width={cx - 34} height="6" fill="#94a3b8"/>
      {/* colonne */}
      <rect x={cx - 17} y={top - 22} width="34" height={zb - top + 46} rx="6" fill="#fff" stroke={VERRE} strokeWidth="2.4"/>
      <rect x={cx - 15} y={top - 6} width="30" height={zh - top - 4} fill={teinteEl}/>
      <rect x={cx - 15} y={zh - 10} width="30" height="10" fill="#fde68a"/>
      <rect x={cx - 15} y={zh} width="30" height={L} fill="#f1f5f9"/>
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={cx - 12 + (i * 37 % 24)} cy={zh + 4 + (i * 53 % (L - 8))} r="1" fill="#cbd5e1"/>)}
      {bandes.map(b => b.z < 1.15 && <rect key={b.c} x={cx - 15} y={zh + L * Math.max(0, Math.min(1, b.z - b.sz))} width="30" height={Math.max(2, L * (Math.min(1, b.z + b.sz) - Math.max(0, b.z - b.sz)))} fill={M.COMPOSES[b.c].couleur} opacity={Math.max(0.25, Math.min(0.95, 0.06 / b.sz))}/>)}
      <rect x={cx - 15} y={zb} width="30" height="10" fill="#fde68a"/>
      <rect x={cx - 15} y={zb + 10} width="30" height="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <path d={`M ${cx - 17} ${zb + 24} L ${cx - 4} ${zb + 34} L ${cx + 4} ${zb + 34} L ${cx + 17} ${zb + 24}`} fill="#fff" stroke={VERRE} strokeWidth="2"/>
      <rect x={cx - 3} y={zb + 34} width="6" height="14" fill="#fff" stroke={VERRE} strokeWidth="1.6"/><rect x={cx - 10} y={zb + 38} width="20" height="5" rx="2" fill="#334155"/>
      {/* fractions */}
      {tubes && contenus.map((t, k) => {
        const col = k % 12, row = Math.floor(k / 12), xT = tx0 + col * (tw + gap), yT = 196 + row * 70, h = 50;
        const rempli = Math.max(0, Math.min(1, (V - k * M.V_TUBE) / M.V_TUBE));
        const fc = melange(Object.entries(t).map(([c, a]) => [M.COMPOSES[c].couleur, a])) ;
        const intens = Math.min(0.9, Object.values(t).reduce((u, a) => u + a, 0) * 3);
        return <g key={k}>
          <rect x={xT} y={yT} width={tw} height={h} rx="5" fill="#fff" stroke={k === enCours && V > 0 && V < M.V_MAX ? ORANGE : VERRE} strokeWidth={k === enCours && V > 0 && V < M.V_MAX ? 2.2 : 1.3}/>
          {rempli > 0 && <rect x={xT + 1.5} y={yT + h - 1.5 - (h - 6) * rempli} width={tw - 3} height={(h - 6) * rempli} rx="3" fill={SOLV}/>}
          {rempli > 0 && fc && intens > 0.04 && <rect x={xT + 1.5} y={yT + h - 1.5 - (h - 6) * rempli} width={tw - 3} height={(h - 6) * rempli} rx="3" fill={fc} opacity={intens}/>}
          {(col === 0 || (k + 1) % 4 === 0) && <Tx x={xT + tw / 2} y={yT + h + 13} s={11.5 * f} c={GRIS} w={600}>{k + 1}</Tx>}
        </g>; })}
      {/* légendes */}
      <Leg x={cx + 15} y={top + 6} tx={206} ty={30} s={s}>{`éluant : ${M.ELUANTS.find(e => e.x === x).court}`}</Leg>
      <Leg x={cx + 15} y={zh - 5} tx={206} ty={56} s={s}>sable</Leg>
      <Leg x={cx + 15} y={zh + L * 0.4} tx={206} ty={92} s={s}>silice (phase stationnaire)</Leg>
      <Leg x={cx + 15} y={zb + 14} tx={206} ty={124} s={s}>sable, coton</Leg>
      <Leg x={cx + 10} y={zb + 40} tx={206} ty={150} s={s}>robinet</Leg>
      {tubes && <Tx x={tx0} y={182} a="start" s={s * 0.9} c={GRIS} w={600}>{`tubes de ${M.V_TUBE} mL ; ${M.nbf(V, 0)} mL écoulés`}</Tx>}
    </svg>);
}

// ---------- CCM des fractions ----------
export function CcmFractions({ plan, charge = 'normale', nTubes = M.NB_TUBES, etroit = false, aria }) {
  const f = etroit ? 1.2 : 1, s = 12.5 * f, W = 420, H = 230, x0 = 30, x1 = W - 16, yDep = H - 40, yFront = 34;
  const tubes = Array.from({ length: nTubes }, (_, k) => M.contenuTube(k, plan, charge));
  const lane = k => x0 + 30 + (x1 - x0 - 40) * k / Math.max(1, nTubes - 1);
  const rfC = { fc: M.rf('fc', 0.3), afc: M.rf('afc', 0.3) };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={aria || 'Plaque de CCM des fractions, éluée avec le mélange heptane / acétate d’éthyle 70 : 30'}>
      <rect x={x0} y={yFront - 14} width={x1 - x0} height={yDep - yFront + 30} rx="4" fill="#f8fafc" stroke={GRIS}/>
      <line x1={x0} x2={x1} y1={yDep} y2={yDep} stroke={GRIS} strokeDasharray="4 3"/><line x1={x0} x2={x1} y1={yFront} y2={yFront} stroke={BLEU} strokeDasharray="4 3"/>
      <Tx x={x0 + 4} y={yFront - 4} a="start" s={s * 0.9} c={BLEU} w={600}>front de l’éluant (70 : 30)</Tx>
      {tubes.map((t, k) => <g key={k}>
        {Object.entries(t).map(([c, a]) => a >= M.SEUIL_TACHE && <ellipse key={c} cx={lane(k)} cy={yDep - (yDep - yFront) * rfC[c]} rx={Math.min(7, 3 + 10 * a)} ry={Math.min(5, 2 + 7 * a)} fill={M.COMPOSES[c].couleur} opacity={Math.min(0.95, 0.35 + 2 * a)}/>)}
        {(k === 0 || (k + 1) % 4 === 0) && <Tx x={lane(k)} y={yDep + 20} s={s} c={GRIS} w={600}>{k + 1}</Tx>}
      </g>)}
      <Tx x={x1 - 4} y={yDep + 20} a="end" s={s * 0.9} c={GRIS} w={600}>tubes</Tx>
    </svg>);
}

// ---------- cartes ----------
const carteSvg = { ...cadre, maxWidth: 320 };
export function SvgSoxhletCarte() {
  return <svg viewBox="0 0 300 190" style={carteSvg} role="img" aria-label="Soxhlet : le solvant s’évapore du ballon, se condense, remplit la chambre où sont les graines, se charge en huile puis siphonne ; l’huile, non volatile, s’accumule dans le ballon">
    <circle cx="110" cy="158" r="24" fill="#fff" stroke={VERRE} strokeWidth="2"/><path d="M 87 160 A 24 24 0 0 0 133 160 Z" fill={jaune(0.7)}/>
    <rect x="92" y="62" width="36" height="66" rx="6" fill="#fff" stroke={VERRE} strokeWidth="2"/><rect x="94" y="92" width="32" height="34" rx="4" fill={jaune(0.35)}/>
    <rect x="102" y="70" width="16" height="50" rx="3" fill="#fef3c7" stroke="#a16207"/>
    <rect x="100" y="12" width="20" height="48" rx="5" fill="#e0f2fe" stroke={VERRE}/>
    <path d="M 100 140 L 72 132 L 72 56 L 92 56" fill="none" stroke={VERRE} strokeWidth="5"/><path d="M 128 122 L 146 122 L 146 76 L 152 76 L 152 142 L 118 142" fill="none" stroke={VERRE} strokeWidth="4"/>
    <Fl x1={66} y1={120} x2={66} y2={70} c={BLEU} w={2}/><Fl x1={160} y1={84} x2={160} y2={132} c="#ca8a04" w={2}/>
    <Tx x={58} y={100} a="end" s={12.5} c={BLEU}>vapeur</Tx><Tx x={168} y={112} a="start" s={12.5} c="#a16207">siphon</Tx>
    <Tx x={210} y={36} a="start" s={12.5} c={INK} w={600}>solvant pur</Tx><Tx x={210} y={52} a="start" s={12.5} c={INK} w={600}>à chaque cycle</Tx>
    <Tx x={146} y={182} a="start" s={12.5} c="#a16207" w={600}>l’huile reste dans le ballon</Tx>
  </svg>;
}
export function SvgSolvantCarte() {
  const lignes = [['dissout l’espèce', VERT], ['Teb assez basse', VERT], ['peu dangereux', VERT], ['peu de solvant', VERT]];
  return <svg viewBox="0 0 300 160" style={carteSvg} role="img" aria-label="Choisir un solvant d’extraction : il dissout l’espèce, s’évapore facilement, est le moins dangereux possible, et on en utilise peu">
    <rect x="20" y="30" width="70" height="100" rx="10" fill="#e0f2fe" stroke={VERRE} strokeWidth="2"/><rect x="38" y="16" width="34" height="18" rx="4" fill="#fff" stroke={VERRE}/>
    <Tx x={55} y={86} s={13} c={BLEU}>solvant</Tx>
    {lignes.map(([t, c], i) => <g key={t}><circle cx="118" cy={36 + 30 * i} r="9" fill={c}/><path d={`M 113 ${36 + 30 * i} l 4 4 l 7 -8`} fill="none" stroke="#fff" strokeWidth="2.4"/><Tx x={134} y={41 + 30 * i} a="start" s={13} c={INK} w={600}>{t}</Tx></g>)}
  </svg>;
}
export function SvgBilanCarte() {
  return <svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Bilan de l’extraction : on pèse le ballon vide puis le ballon avec l’huile après évaporation du solvant ; la teneur est la masse d’huile divisée par la masse de graines">
    <circle cx="60" cy="80" r="30" fill="#fff" stroke={VERRE} strokeWidth="2"/><Tx x={60} y={130} s={12.5} c={GRIS} w={600}>ballon vide</Tx>
    <Fl x1={102} y1={80} x2={140} y2={80} c={GRIS}/><Tx x={121} y={66} s={12} c={GRIS} w={600}>évaporer</Tx>
    <circle cx="190" cy="80" r="30" fill="#fff" stroke={VERRE} strokeWidth="2"/><path d="M 162 90 A 30 30 0 0 0 218 90 Z" fill={jaune(0.75)}/>
    <Tx x={190} y={130} s={12.5} c="#a16207" w={600}>ballon + huile</Tx>
    <rect x="236" y="40" width="54" height="40" rx="6" fill="#0f172a"/><Tx x={263} y={66} s={13} c="#4ade80" h={false}>pesée</Tx>
  </svg>;
}
export function SvgColonneCarte() {
  return <svg viewBox="0 0 300 180" style={carteSvg} role="img" aria-label="Chromatographie sur colonne de silice : le composé le moins polaire descend le plus vite et sort le premier ; on recueille des fractions et on les contrôle par CCM">
    <rect x="60" y="12" width="30" height="150" rx="5" fill="#fff" stroke={VERRE} strokeWidth="2"/><rect x="62" y="34" width="26" height="110" fill="#f1f5f9"/>
    <rect x="62" y="104" width="26" height="14" fill={M.COMPOSES.fc.couleur}/><rect x="62" y="56" width="26" height="12" fill={M.COMPOSES.afc.couleur}/>
    <Tx x={98} y={116} a="start" s={12.5} c="#b45309" w={600}>peu polaire : sort 1er</Tx>
    <Tx x={98} y={66} a="start" s={12.5} c={ROUGE} w={600}>polaire : retenu</Tx>
    <Tx x={98} y={30} a="start" s={12.5} c={BLEU} w={600}>silice polaire</Tx>
    <Tx x={98} y={160} a="start" s={12.5} c={GRIS} w={600}>petit Rf en CCM : sort tard</Tx>
  </svg>;
}
export function SvgMethodeCarte() {
  const L = [['liquides, Teb éloignées', 'distillation'], ['solide + impuretés solubles', 'recristallisation'], ['peu de produit, polarités ≠', 'colonne'], ['espèce dans un solide', 'solide-liquide']];
  return <svg viewBox="0 0 300 160" style={carteSvg} role="img" aria-label="Choisir la méthode : distillation pour des liquides de températures d’ébullition éloignées, recristallisation pour un solide, colonne pour de petites quantités de polarités différentes, extraction solide-liquide pour une espèce dans un solide">
    {L.map(([a, b], i) => <g key={b}><Tx x={10} y={30 + 36 * i} a="start" s={12.5} c={INK} w={600}>{a}</Tx><Fl x1={190} y1={26 + 36 * i} x2={208} y2={26 + 36 * i} c={GRIS}/><Tx x={212} y={30 + 36 * i} a="start" s={12.5} c={BLEU}>{b}</Tx></g>)}
  </svg>;
}
