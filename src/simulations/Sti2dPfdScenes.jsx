// Scènes, graphiques et schémas de la simulation 470 « Principe fondamental de la dynamique » (terminale STI2D).
import { useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { Fleche, Voiture, ORANGE, ROUGE, BLEU, VERT, VIOLET, ENCRE, GRIS } from "./Sti1ForcesScenes";
import * as M from "./sti2dPfdModele";

const { NB, nbf, nbc } = M;
export const ROSE = '#be185d';   // couleur réservée à l'accélération
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
// Téléphone : marge en haut, sous les boutons « agrandir » et « Replier »
const haut = etroit => (etroit ? 46 : 0);

// Poignée horizontale sous une scène (souris, doigt, clavier)
function Regle({ svg, poignee, valeur, min, max, pas, y, W, s, graduations, unite, label }) {
  const geste = useRef(false);
  const X = u => 40 + (u - min) / (max - min) * (W - 80);
  const regler = u => poignee.regler(Math.min(max, Math.max(min, Math.round(u / pas) * pas)));
  const bouge = ev => { if (geste.current && svg.current) regler(min + (coordSvg(svg.current, ev).X - 40) / (W - 80) * (max - min)); };
  return (<g>
    <line x1={40} x2={W - 40} y1={y} y2={y} stroke="#94a3b8" strokeWidth="6" strokeLinecap="round"/>
    {graduations.map(u => <text key={u} x={X(u)} y={y + 32} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>{nbf(u, 0)}{u === graduations.at(-1) ? `${NB}${unite}` : ''}</text>)}
    <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label={label} aria-valuenow={valeur} aria-valuemin={min} aria-valuemax={max}
      onPointerDown={ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture?.(ev.pointerId); geste.current = true; }}
      onPointerMove={bouge} onPointerUp={() => { geste.current = false; }} onPointerCancel={() => { geste.current = false; }}
      onKeyDown={ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0; if (d) { ev.preventDefault(); regler(valeur + d * pas); } }}>
      {poignee.invite && <circle cx={X(valeur)} cy={y} r="18" fill={ORANGE} className="fo-pulse"/>}
      <circle cx={X(valeur)} cy={y} r="24" fill="transparent"/>
      <circle className="fo-anneau" cx={X(valeur)} cy={y} r="12" fill="#fff" stroke={ORANGE} strokeWidth="4"/>
    </g>
  </g>);
}

// ══════════ 1. La voiture sur la route : forces et vecteur accélération ══════════
// x : position (m), v (m/s) ; forces : { F, f } en N (0 = pas de flèche) ; a : accélération (m/s², négative au freinage) ; verticales : poids et soutien
export function SceneRoute({ x, v, a = 0, Fm = 0, f = 0, verticales, valeurs = {}, voirA = true, feux, etroit, poignee, vert }) {
  const W = etroit ? 440 : 620, H = 262, s = etroit ? 17 : 15, sol = 190, cx = W / 2, cy = sol - 30, ref = useRef(null);
  const dec = (x * 9) % 80, long = F => Math.min(W / 2 - 92, 30 + F * 0.035);
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${(poignee ? H + 52 : H) + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f0f9ff' }}
      aria-label={`Voiture sur une route horizontale à ${nbf(v, 0)} mètres par seconde${voirA && a ? (a > 0 ? ', accélération vers l’avant' : ', accélération vers l’arrière') : ''}.`}>
      {[0, 1, 2, 3, 4].map(i => { const u = ((i * 170 - (x * 2.5) % 850) % 850 + 850) % 850 - 90; return <g key={i}><rect x={u + 20} y={sol - 62} width="7" height="62" fill="#a16207" opacity="0.4"/><circle cx={u + 23} cy={sol - 68} r="21" fill="#86efac" opacity="0.55"/></g>; })}
      <rect x="0" y={sol} width={W} height="26" fill="#475569"/>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 80 - dec} y={sol + 11} width="38" height="4" fill="#f8fafc"/>)}
      <g transform={`translate(${cx} ${sol})`}><Voiture angle={x * 60} feux={feux}/></g>
      <circle cx={cx} cy={cy} r="4.5" fill={ENCRE} stroke="#fff" strokeWidth="1.5"/>
      {verticales && <><Fleche x={cx} y={cy} dy={88} c={VIOLET} nom="P" s={s} ex={20} ey={-14} ancre="start"/><Fleche x={cx} y={cy} dy={-72} c={BLEU} nom="R" s={s} ex={14} ey={12} ancre="start"/></>}
      {Fm > 0 && <Fleche x={cx + 4} y={cy} dx={long(Fm)} c={vert || VERT} nom="F" indice="m" s={s} ex={4} ey={-27} valeur={valeurs.F}/>}
      {f > 0 && <Fleche x={cx - 4} y={cy} dx={-long(f)} c={ROUGE} nom="f" s={s} ex={-6} ey={-27} valeur={valeurs.f}/>}
      {voirA && Math.abs(a) > 0.01 && <Fleche x={cx - Math.sign(a) * 26} y={sol - 130} dx={Math.sign(a) * (26 + Math.min(5, Math.abs(a)) * 18)} c={ROSE} nom="a" s={s} ex={Math.sign(a) * 16} ey={5}/>}
      <text x={12} y={s + 6} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>v = {nbf(v, 0)}{NB}m/s</text>
      {valeurs.a && <text x={W - 12} y={s + 6} textAnchor="end" fontSize={s} fontWeight="800" fill={ROSE} {...lisible}>{valeurs.a}</text>}
      {poignee && <Regle svg={ref} poignee={poignee} valeur={poignee.valeur} min={300} max={1500} pas={50} y={H + 4} W={W} s={s} graduations={[300, 600, 900, 1200, 1500]} unite="N" label="Force motrice, en newtons"/>}
    </svg>);
}

// ══════════ 2. La soufflerie : la voiture est immobile, l'air défile à la vitesse v ══════════
export function SceneSoufflerie({ v, t, etroit }) {
  const W = etroit ? 440 : 620, H = 222, s = etroit ? 17 : 15, sol = 176, cx = W / 2;
  const f = M.fAir(v), dec = (t * v * 9) % 90;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f8fafc' }}
      aria-label={`Soufflerie : la voiture est immobile et l’air arrive de face à ${v} mètres par seconde. La résistance de l’air pousse la voiture vers l’arrière.`}>
      <rect x="0" y="30" width={W} height="8" fill="#94a3b8"/><rect x="0" y={sol} width={W} height="10" fill="#475569"/>
      {[62, 88, 114, 140].map((y, j) => Array.from({ length: 9 }, (_, i) => { const u = W - (((i * 90 + j * 23 + dec) % 810)); const proche = Math.abs(u - cx) < 70 && y > 100; return <path key={`${j}-${i}`} d={`M${u},${proche ? y - 46 : y} h34 m-34,0 l7,-4 m-7,4 l7,4`} stroke="#38bdf8" strokeWidth="2.5" fill="none"/>; }))}
      <g transform={`translate(${cx} ${sol}) scale(-1 1)`}><Voiture/></g>
      <Fleche x={cx} y={sol - 30} dx={-(24 + f * 0.34)} c={ROUGE} nom="f" indice="air" s={s} ex={-10} ey={-13}/>
      <text x={12} y={22} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>vent : v = {v}{NB}m/s</text>
      <text x={W - 12} y={22} textAnchor="end" fontSize={s} fontWeight="800" fill={ROUGE} {...lisible}>mesure : {M.MESURES_AIR.find(m => m[0] === v)?.[1] ?? nbf(f, 0)}{NB}N</text>
      <text x={cx} y={sol + 36} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>la voiture est immobile sur la balance</text>
    </svg>);
}

// ══════════ 3. Le toboggan à colis ══════════
// ob : M.toboggan(f) ; poignee : réglage du frottement
export function SceneToboggan({ ob, t, etroit, forces, poignee, valeurs = {} }) {
  const W = etroit ? 440 : 620, H = 250, s = etroit ? 17 : 15, ref = useRef(null);
  const sol = 212, x1 = etroit ? 140 : 170, x2 = W - 110, y1 = 70, y2 = sol - 6;
  const u = ob.T > 0 ? Math.min(1, Math.max(0, (t % (ob.T + 1.2)) - 0.3) / ob.T) : 0, q = u * u;
  const ang = Math.atan2(y2 - y1, x2 - x1), x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q, deg = ang * 180 / Math.PI;
  const c = Math.cos(ang), sn = Math.sin(ang), gx = x + sn * 17, gy = y - c * 17;
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${(poignee ? H + 52 : H) + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f0f9ff' }}
      aria-label={`Colis qui glisse sur un toboggan de ${nbc(ob.L)} mètres, de dénivelé ${nbc(ob.h)} mètre, départ arrêté.`}>
      <rect x="0" y={sol} width={W} height="8" fill="#78716c"/>
      <path d={`M${x1 - 40},${y1} H${x1} L${x2},${y2} H${x2 + 60}`} fill="none" stroke="#475569" strokeWidth="6"/>
      {[x1, (x1 + x2) / 2].map((p, i) => <line key={p} x1={p} x2={p} y1={i ? (y1 + y2) / 2 + 3 : y1 + 3} y2={sol} stroke="#94a3b8" strokeWidth="4"/>)}
      <line x1={26} x2={26} y1={y1} y2={y2} stroke={ENCRE} strokeWidth="2"/><path d={`M20,${y1} h12 M20,${y2} h12`} stroke={ENCRE} strokeWidth="2"/>
      <line x1={26} x2={x2} y1={y2} y2={y2} stroke={ENCRE} strokeDasharray="5 4"/>
      <text x={34} y={(y1 + y2) / 2 + 12} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>h = {nbc(ob.h)}{NB}m</text>
      <text x={(x1 + x2) / 2 - 36} y={(y1 + y2) / 2 + 38} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>L = {nbc(ob.L)}{NB}m</text>
      <g transform={`translate(${x} ${y}) rotate(${deg})`}><rect x="-24" y="-34" width="48" height="31" rx="3" fill="#d6a15c" stroke="#92400e" strokeWidth="2"/><line x1="0" x2="0" y1="-34" y2="-3" stroke="#92400e" strokeWidth="3"/></g>
      {forces && <><Fleche x={gx} y={gy} dy={48} c={VIOLET} nom="P" s={s} ex={14} ey={-4} ancre="start"/>
        <Fleche x={gx} y={gy} dx={sn * 62} dy={-c * 62} c={BLEU} nom="R" s={s} ex={14} ey={4} ancre="start"/>
        {ob.f > 0 && <Fleche x={gx} y={gy} dx={-c * (24 + ob.f * 2)} dy={-sn * (24 + ob.f * 2)} c={ROUGE} nom="f" s={s} ex={-10} ey={-8}/>}</>}
      {valeurs.depart && <text x={12} y={y1 - 30} fontSize={s} fontWeight="700" fill={ENCRE} {...lisible}>{valeurs.depart}</text>}
      <text x={W - 12} y={s + 6} textAnchor="end" fontSize={s} fontWeight="800" fill={VERT} {...lisible}>{valeurs.v || ''}</text>
      {poignee && <Regle svg={ref} poignee={poignee} valeur={poignee.valeur} min={0} max={32} pas={1} y={H + 4} W={W} s={s} graduations={[0, 8, 16, 24, 32]} unite="N" label="Force de frottement, en newtons"/>}
    </svg>);
}

// ══════════ 4. La chute : positions relevées à intervalles de temps égaux ══════════
// objets : [{ cle, nom, vLim, coul }] côte à côte ; la chute recommence en boucle, au ralenti
export function SceneChute({ objets, t, etroit, sansAir }) {
  const W = etroit ? 440 : 620, H = 300, s = etroit ? 16 : 14, y0 = 52, k = 120;   // k : pixels par mètre
  const tv = Math.min(0.6, (t % 2.4) / 3);   // ralenti 3 fois, 0,6 s de chute
  const xs = objets.length === 1 ? [W / 2] : objets.map((_, i) => W * (i + 1) / (objets.length + 1) + 20);
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f0f9ff' }}
      aria-label={`Chute, au ralenti, de : ${objets.map(o => o.nom).join(' et ')}. Positions marquées tous les dixièmes de seconde.`}>
      {[0, 0.5, 1, 1.5].map(z => <g key={z}><line x1="44" x2={W - 10} y1={y0 + z * k} y2={y0 + z * k} stroke="#dbe4ee"/><text x="38" y={y0 + z * k + 5} textAnchor="end" fontSize={s * 0.85} fill={GRIS}>{nbc(z)}{NB}m</text></g>)}
      {objets.map((o, i) => { const vl = sansAir ? Infinity : o.vLim; return <g key={o.cle}>
        {M.T_MES.filter(u => u <= tv + 1e-9).map(u => <circle key={u} cx={xs[i]} cy={y0 + M.zChute(u, vl) * k} r="7" fill="none" stroke={o.coul} strokeWidth="1.5" strokeDasharray="3 2"/>)}
        <circle cx={xs[i]} cy={y0 + M.zChute(tv, vl) * k} r="10" fill={o.coul}/>
        <text x={xs[i]} y={24} textAnchor="middle" fontSize={s} fontWeight="800" fill={o.coul} {...lisible}>{o.nom}</text>
      </g>; })}
      <text x={W - 8} y={H - 6} textAnchor="end" fontSize={s * 0.9} fill={GRIS}>ralenti : une position tous les 0,1{NB}s</text>
    </svg>);
}

// ══════════ GRAPHIQUE v(t) : quadrillage fin ══════════
// series : [{ pts: [[t, v]…], coul, ligne, points }] ; point : [t, v] repéré
export function GrapheV({ series, tMax, vMax, pasT, pasV, majT, majV, etroit, point, titre = 'vitesse v (m/s)' }) {
  const W = etroit ? 440 : 620, H = etroit ? 340 : 300, s = etroit ? 17 : 14, g = 50, dr = 18, h = etroit ? 62 : 36, b = 44;
  const X = t => g + t / tMax * (W - g - dr), Y = v => H - b - v / vMax * (H - h - b);
  const lignes = (max, pas) => Array.from({ length: Math.round(max / pas) + 1 }, (_, i) => Math.round(i * pas * 1000) / 1000);
  const fort = (x, maj) => Math.abs(x / maj - Math.round(x / maj)) < 1e-6;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Graphique : ${titre} en fonction du temps en secondes.`} style={{ ...SVG, maxWidth: W, background: '#fff', border: `1px solid ${KIT.bord}` }}>
      {lignes(tMax, pasT).map(t => <line key={t} x1={X(t)} x2={X(t)} y1={h} y2={H - b} stroke={fort(t, majT) ? '#b6c2d1' : '#e8eef5'}/>)}
      {lignes(vMax, pasV).map(v => <line key={v} x1={g} x2={W - dr} y1={Y(v)} y2={Y(v)} stroke={fort(v, majV) ? '#b6c2d1' : '#e8eef5'}/>)}
      {lignes(vMax, majV).map(v => <text key={v} x={g - 6} y={Y(v) + 5} textAnchor="end" fontSize={s * 0.85} fill={GRIS}>{nbc(v)}</text>)}
      {lignes(tMax, majT).map(t => <text key={t} x={X(t)} y={H - b + s + 3} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>{nbc(t)}</text>)}
      <line x1={g} x2={g} y1={h - 4} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/><line x1={g} x2={W - dr} y1={H - b} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/>
      <text x={etroit ? 56 : 12} y={s + 6} fontSize={s} fontWeight="800" fill={series[0].coul}>{titre}</text>
      <text x={W - dr} y={H - 5} textAnchor="end" fontSize={s * 0.9} fontWeight="700" fill={ENCRE}>temps t (s)</text>
      {series.map((se, i) => <g key={i}>
        {se.ligne !== false && <polyline points={se.pts.map(([t, v]) => `${X(t)},${Y(v)}`).join(' ')} fill="none" stroke={se.coul} strokeWidth="3" strokeLinejoin="round" strokeDasharray={se.tirets ? '7 5' : undefined}/>}
        {se.points && se.pts.map(([t, v]) => <circle key={t} cx={X(t)} cy={Y(v)} r="5" fill={se.coul} stroke="#fff" strokeWidth="1.5"/>)}
      </g>)}
      {point && <g><path d={`M${X(point[0])},${H - b} V${Y(point[1])} H${g}`} fill="none" stroke={BLEU} strokeWidth="2" strokeDasharray="6 4"/><circle cx={X(point[0])} cy={Y(point[1])} r="6" fill={BLEU} stroke="#fff" strokeWidth="2"/></g>}
    </svg>);
}

// Tableau de mesures « comme au tableur »
export function Tableau({ titre, colonnes, lignes, actif, marge }) {
  const c = { border: `1px solid ${KIT.bord}`, padding: '3px 6px', textAlign: 'center' };
  return (
    <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 12, border: `1px solid ${KIT.bord}`, padding: 8, paddingTop: marge ? 46 : 8 }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13.5, color: KIT.txt }}>
        <caption style={{ fontWeight: 800, textAlign: 'left', paddingBottom: 5 }}>{titre}</caption>
        <thead><tr>{colonnes.map((n, i) => <th key={i} scope="col" style={{ ...c, background: '#f1f5f9' }}>{n}</th>)}</tr></thead>
        <tbody>{lignes.map((l, i) => <tr key={i} style={actif === i ? { background: '#fef3c7' } : undefined}>{l.map((v, j) => <td key={j} style={c}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, marge = 30, children }) => <svg viewBox={`0 ${-marge} 300 ${h + marge}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const Bloc = ({ x, y }) => <rect x={x - 22} y={y - 15} width="44" height="30" rx="7" fill="#1d4ed8"/>;
export const SvgCartePfd = () => (
  <Carte label="Principe fondamental de la dynamique : la résultante des forces et l’accélération ont la même direction et le même sens." h={130}>
    <Bloc x={120} y={60}/>
    <Fleche x={120} y={60} dx={110} c={VERT} nom="F" indice="m" ex={16} ey={5}/>
    <Fleche x={120} y={60} dx={-48} c={ROUGE} nom="f" ex={-14} ey={5}/>
    <Fleche x={98} y={24} dx={84} c={ROSE} nom="a" ex={16} ey={5}/>
    <text x="150" y="104" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>la somme des forces pointe comme a</text>
    <text x="150" y="124" textAnchor="middle" fontSize="13" fill={ENCRE}>ici vers l’avant : la vitesse augmente</text>
  </Carte>);
export const SvgCarteSens = () => (
  <Carte label="Trois cas : accélération dans le sens du mouvement, nulle à vitesse constante, opposée au mouvement au freinage." h={140}>
    {[[50, 'accélère', 30, ROSE], [150, 'v constante', 0, GRIS], [250, 'freine', -30, ROSE]].map(([x, n, d, c]) => <g key={x}>
      <Bloc x={x} y={66}/>
      <path d={`M${x - 26},96 h52 m-9,-5 l9,5 l-9,5`} fill="none" stroke={ENCRE} strokeWidth="2.5"/>
      {d ? <Fleche x={x - d / 2} y={36} dx={d} c={c} nom="a" s={14} ex={d > 0 ? 12 : -12} ey={5}/> : <text x={x} y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill={c}>a = 0</text>}
      <text x={x} y="120" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>{n}</text></g>)}
    <text x="150" y="138" textAnchor="middle" fontSize="12" fill={GRIS}>flèche noire : sens du mouvement</text>
  </Carte>);
export const SvgCarteAir = () => (
  <Carte label="La résistance de l’air est proportionnelle au carré de la vitesse : deux fois plus vite, quatre fois plus grande." h={140}>
    {[[70, '10 m/s', 30, '40 N'], [200, '20 m/s', 90, '160 N']].map(([x, v, hb, f]) => <g key={x}>
      <rect x={x - 25} y={112 - hb} width="50" height={hb} fill={ROUGE} opacity="0.85"/>
      <text x={x} y={104 - hb} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ROUGE}>{f}</text>
      <text x={x} y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill={ENCRE}>{v}</text></g>)}
    <line x1="30" x2="270" y1="112" y2="112" stroke={ENCRE} strokeWidth="1.5"/>
    <text x="135" y="60" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>× 4</text>
  </Carte>);
export const SvgCarteFrott = () => (
  <Carte label="L’énergie fournie par le travail du poids se retrouve en énergie cinétique, le reste est retiré par le travail du frottement." h={140}>
    <rect x="30" y="12" width="52" height="100" fill={VIOLET}/><text x="56" y="130" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>W du poids</text>
    <rect x="160" y="81" width="52" height="31" fill={VERT}/><text x="186" y="130" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>Ec à la fin</text>
    <rect x="160" y="12" width="52" height="69" fill="none" stroke={ROUGE} strokeWidth="2" strokeDasharray="5 3"/>
    <text x="256" y="44" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE}>retiré par</text><text x="256" y="60" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE}>le frottement</text>
    <line x1="20" x2="282" y1="112" y2="112" stroke={ENCRE} strokeWidth="1.5"/>
  </Carte>);
export const SvgCarteChute = () => (
  <Carte label="En chute libre, seul le poids agit : la vitesse augmente régulièrement. Avec l’air, l’accélération diminue." h={150}>
    <line x1="40" x2="40" y1="10" y2="126" stroke={ENCRE} strokeWidth="1.5"/><line x1="40" x2="276" y1="126" y2="126" stroke={ENCRE} strokeWidth="1.5"/>
    <line x1="40" x2="216" y1="126" y2="16" stroke={BLEU} strokeWidth="3.5"/>
    <path d="M40,126 C110,82 160,62 260,56" fill="none" stroke={ORANGE} strokeWidth="3.5" strokeDasharray="7 4"/>
    <text x="222" y="18" fontSize="12.5" fontWeight="800" fill={BLEU}>chute libre</text><text x="214" y="78" fontSize="12.5" fontWeight="800" fill={ORANGE}>avec l’air</text>
    <text x="30" y="14" textAnchor="end" fontSize="13" fontWeight="800" fill={ENCRE}>v</text><text x="276" y="144" textAnchor="end" fontSize="13" fontWeight="800" fill={ENCRE}>t</text>
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type:'sti2Dyn', objet:'tram'|'luge'|'scooter'|'ascenseur'|'tgv'|'billes'|'voiture'|'cycliste'|'volant', titre, lignes:[…] }
export function SchemaSti2Dyn(sc) {
  const sol = y => <line x1="20" x2="300" y1={y} y2={y} stroke="#57534e" strokeWidth="3"/>;
  const roues = (xs, y) => xs.map(x => <circle key={x} cx={x} cy={y} r="9" fill="#334155"/>);
  const velo = x => <g>{[x - 34, x + 34].map(u => <circle key={u} cx={u} cy="112" r="22" fill="none" stroke="#334155" strokeWidth="4"/>)}<path d={`M${x - 34},112 L${x - 8},80 H${x + 24} L${x + 4},112 Z M${x + 24},80 L${x + 34},112`} fill="none" stroke="#1d4ed8" strokeWidth="4"/><circle cx={x + 4} cy="42" r="9" fill="#92400e"/><path d={`M${x - 10},76 L${x + 2},55 L${x + 30},66 M${x - 10},76 L${x + 8},92 L${x + 4},112`} fill="none" stroke="#b91c1c" strokeWidth="7" strokeLinecap="round"/></g>;
  const train = nez => <g><path d={`M50,62 H${250 - nez} Q${292},68 292,112 H50 Z`} fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>{[66, 106, 146, 186].map(x => <rect key={x} x={x} y="72" width="28" height="18" rx="3" fill="#93c5fd"/>)}<rect x="50" y="98" width="234" height="6" fill="#b91c1c"/>{roues([76, 118, 210, 256], 118)}{sol(129)}</g>;
  const dessin = {
    tram: train(8), tgv: train(70),
    scooter: <g>{[120, 200].map(x => <circle key={x} cx={x} cy="114" r="18" fill="none" stroke="#334155" strokeWidth="5"/>)}<path d="M120,114 L140,88 H170 L180,112 H190 L200,114 M200,114 L190,62 h-12" fill="none" stroke="#0369a1" strokeWidth="6"/><circle cx="160" cy="46" r="10" fill="#92400e"/><path d="M155,86 L158,60 L184,66 M155,86 l24,4 v22" fill="none" stroke="#b91c1c" strokeWidth="8" strokeLinecap="round"/>{sol(134)}</g>,
    luge: <g><path d="M20,138 H300" stroke="#cbd5e1" strokeWidth="8"/><path d="M110,126 H206 q16,-2 18,-18" fill="none" stroke="#b45309" strokeWidth="6"/><rect x="122" y="106" width="70" height="12" fill="#b45309"/><circle cx="150" cy="62" r="11" fill="#92400e"/><path d="M150,76 L146,104 H190" fill="none" stroke="#1d4ed8" strokeWidth="12" strokeLinecap="round"/><path d="M230,80 h54 l-10,-7 m10,7 l-10,7" stroke={VERT} strokeWidth="3" fill="none"/></g>,
    ascenseur: <g><rect x="118" y="30" width="84" height="122" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2"/><line x1="160" x2="160" y1="30" y2="68" stroke={ENCRE} strokeWidth="2.5"/><rect x="132" y="68" width="56" height="70" rx="4" fill="#cbd5e1" stroke={GRIS} strokeWidth="2"/><path d="M232,60 v60 l-7,-10 m7,10 l7,-10" stroke={VERT} strokeWidth="3" fill="none"/></g>,
    billes: <g><rect x="92" y="34" width="136" height="112" rx="16" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="3"/><circle cx="130" cy="66" r="10" fill="#475569"/><circle cx="190" cy="66" r="18" fill="#b45309"/><path d="M130,86 v36 l-6,-9 m6,9 l6,-9 M190,94 v28 l-6,-9 m6,9 l6,-9" stroke={ENCRE} strokeWidth="2.5" fill="none"/></g>,
    voiture: <g><g transform="translate(160 132)"><Voiture k={1.25}/></g>{sol(133)}</g>,
    cycliste: <g>{velo(160)}{sol(136)}</g>,
    volant: <g><path d="M136,44 L150,104 H170 L184,44 Q160,56 136,44 Z" fill="#fff" stroke="#64748b" strokeWidth="2"/><path d="M148,44 L156,104 M172,44 L164,104 M160,50 V104" stroke="#94a3b8"/><path d="M148,104 a12,14 0 0 0 24,0 z" fill="#b45309"/><path d="M214,60 v70 l-7,-10 m7,10 l7,-10" stroke={ENCRE} strokeWidth="2.5" fill="none"/></g>,
  }[sc.objet];
  return (
    <svg viewBox={`0 0 320 ${168 + sc.lignes.length * 18}`} role="img" aria-label={`${sc.titre} : ${sc.lignes.join(' ; ')}`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 12, border: `1px solid ${KIT.bord}` }}>
      <text x="160" y="19" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>{sc.titre}</text>
      {dessin}
      {sc.lignes.map((l, i) => <text key={l} x="160" y={175 + i * 18} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={ENCRE}>{l}</text>)}
    </svg>);
}
