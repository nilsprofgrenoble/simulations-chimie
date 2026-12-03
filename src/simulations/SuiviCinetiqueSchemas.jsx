/* eslint-disable react-refresh/only-export-components */
import { useRef } from "react";
import { KIT } from "../commun";
import { useEtroit } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./suiviCinetiqueModele";

// ====================================================
//  Schémas de la simulation 377 (suivi cinétique) : spectrophotomètre animé, graphiques de mesures, tableau, cartes « À retenir ».
//  Palette : bleu = donnée / mesure, orange = grandeur à repérer (pente, t½), vert = bon, rouge = piège, gris = texte secondaire.
// ====================================================
export const C = { bleu: '#1d4ed8', ure: '#0369a1', orange: '#c2410c', vert: '#15803d', rouge: '#b91c1c', gris: '#475569', ink: '#0f172a', grille: '#e2e8f0', jaune: '#ca8a04' };
const fr = x => String(x).replace('.', ',');
export const nbf = (v, d) => Number(v).toFixed(d).replace('.', ',');
const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
// couleur approximative d'une radiation visible (pour le faisceau)
const teinteLambda = l => (l < 450 ? '#7c3aed' : l < 495 ? '#2563eb' : l < 570 ? '#16a34a' : l < 590 ? '#eab308' : l < 620 ? '#f97316' : '#ef4444');

// ---------- spectrophotomètre : lampe → réseau → fente → cuve → détecteur → afficheur ----------
// teinte : couleur de la solution ; A : absorbance affichée (null = « – – – ») ; t : instant affiché (null = pas de chronomètre)
export function SceneSpectro({ lam = 638, A = null, teinte = '#2563eb', opacite = 0.6, t = null, aria, maxWidth = 520, faisceau = true }) {
  const boite = useRef(null), etroit = useEtroit(boite, 520);
  const F = etroit ? 1.6 : 1, coul = teinteLambda(lam);
  const sortie = A == null ? 0.7 : Math.max(0.08, Math.pow(10, -A));   // intensité transmise (illustrative)
  return (
    <div ref={boite} style={{ width: '100%', maxWidth, margin: '0 auto' }}>
    <svg viewBox="0 0 520 250" role="img" aria-label={aria} style={{ width: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="sc-boitier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
        <linearGradient id="sc-verre" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.6"/><stop offset="0.2" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#94a3b8" stopOpacity="0.35"/></linearGradient>
        <filter id="sc-ombre" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.22"/></filter>
      </defs>
      <rect x="8" y="40" width="504" height="150" rx="16" fill="url(#sc-boitier)" stroke="#94a3b8" filter="url(#sc-ombre)"/>
      {/* lampe */}
      <circle cx="48" cy="112" r="20" fill="#fef9c3" stroke="#a16207" strokeWidth="2"/><path d="M40,112 q8,-14 16,0" fill="none" stroke="#a16207" strokeWidth="2"/>
      <text x="48" y={168 + 4 * F} textAnchor="middle" fontSize={14 * F} fill={C.gris}>lampe</text>
      {/* réseau (sélection de λ) */}
      <rect x="96" y="86" width="12" height="52" rx="3" fill="#e2e8f0" stroke="#64748b"/>
      {[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1="98" x2="106" y1={90 + 8 * i} y2={94 + 8 * i} stroke="#64748b"/>)}
      {!etroit && <text x="102" y={168 + 4 * F} textAnchor="middle" fontSize={14 * F} fill={C.gris}>réseau</text>}
      {/* faisceau */}
      {faisceau && <>
        <line x1="68" y1="112" x2="96" y2="112" stroke="#fde68a" strokeWidth="7" strokeLinecap="round"/>
        <line x1="108" y1="112" x2="236" y2="112" stroke={coul} strokeWidth="6" opacity="0.85"/>
        <line x1="290" y1="112" x2="378" y2="112" stroke={coul} strokeWidth="6" opacity={0.85 * sortie}/>
      </>}
      <text x={etroit ? 113 : 172} y={etroit ? 96 : 100} textAnchor={etroit ? 'start' : 'middle'} fontSize={etroit ? 20 : 15} fontWeight="700" fill={coul} style={halo}>λ = {lam} nm</text>
      {/* cuve */}
      <rect x="236" y="70" width="54" height="96" rx="4" fill="#fff" stroke="#475569" strokeWidth="2"/>
      <rect x="239" y="82" width="48" height="81" rx="2" fill={teinte} opacity={opacite}/>
      <rect x="236" y="70" width="54" height="96" rx="4" fill="url(#sc-verre)"/>
      <text x="263" y={188 + 4 * F} textAnchor="middle" fontSize={14 * F} fill={C.gris}>{etroit ? 'cuve' : 'cuve (ℓ = 1 cm)'}</text>
      {/* détecteur */}
      <rect x="378" y="92" width="18" height="40" rx="4" fill="#334155"/>
      {!etroit && <text x="387" y={152 + 6 * F} textAnchor="middle" fontSize={14 * F} fill={C.gris}>détecteur</text>}
      {/* afficheur */}
      <rect x="412" y="72" width="88" height="62" rx="8" fill="#0f172a" stroke="#334155"/>
      {!etroit && <text x="456" y="92" textAnchor="middle" fontSize={12.5} fill="#94a3b8">absorbance</text>}
      <text x="456" y={etroit ? 114 : 122} textAnchor="middle" fontSize={etroit ? 26 : 21} fontWeight="700" fill="#4ade80" fontFamily="ui-monospace, monospace">{A == null ? '– – –' : nbf(A, 3)}</text>
      {t != null && <g>
        <circle cx="456" cy="20" r="14" fill="#fff" stroke="#334155" strokeWidth="2.5"/>
        <line x1="456" y1="20" x2={456 + 9 * Math.sin(t / 10 * 2 * Math.PI)} y2={20 - 9 * Math.cos(t / 10 * 2 * Math.PI)} stroke={C.orange} strokeWidth="2.5" strokeLinecap="round"/>
        <text x="436" y={26} textAnchor="end" fontSize={16 * F} fontWeight="700" fill={C.ink}>t = {nbf(t, t < 10 && t % 1 ? 1 : 0)} min</text>
      </g>}
      {!etroit && <text x="260" y="226" textAnchor="middle" fontSize={14} fill={C.gris}>A = ε ℓ c : plus la solution est colorée, plus A est grande</text>}
    </svg>
    {etroit && <div style={{ fontSize: 13.5, color: C.gris, textAlign: 'center', marginTop: 2 }}>A = ε ℓ c : plus la solution est colorée, plus A est grande</div>}
    </div>);
}

// ---------- graphique de mesures ----------
// mode : 'A' (absorbance), 'c' (concentration en µmol/L), 'ln' (ln([A]/[A]₀)) ; series : [{ pts, couleur, nom, droite, parOrigine, th }]
export function GrapheMesures({ series, mode = 'c', tMax, yMax, yMin = 0, yStep, xStep = 10, demi = false, titreX = 't (min)', aria, maxWidth = 500, etroit = false, legende = true, pente = false }) {
  const W = 480, H = 340, gx = 82, gy = 16, gw = W - gx - 14, gh = H - gy - 66, F = etroit ? 1.32 : 1.2;
  const X = t => gx + (gw * t) / tMax, Y = v => gy + gh - (gh * (v - yMin)) / (yMax - yMin);
  const val = p => (mode === 'A' ? p.A : mode === 'c' ? p.c * 1e6 : p.y);
  const ticksY = []; for (let v = yMin; v <= yMax + 1e-9; v += yStep) ticksY.push(Math.round(v * 1000) / 1000);
  const ticksX = []; for (let t = 0; t <= tMax + 1e-9; t += xStep) ticksX.push(t);
  const titreY = mode === 'A' ? 'A' : mode === 'c' ? '[A] (µmol/L)' : 'ln([A]/[A]₀)';
  const fmtY = v => (mode === 'ln' ? fr(v.toFixed(1)) : mode === 'A' ? fr(v.toFixed(1)) : fr(String(v)));
  const s0 = series[0];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }}>
      <rect x={gx} y={gy} width={gw} height={gh} fill="#fafcff" stroke={C.grille}/>
      {Array.from({ length: Math.round((yMax - yMin) / yStep) * 5 }, (_, i) => yMin + (i + 1) * yStep / 5).filter((v, i) => (i + 1) % 5).map(v => <line key={`m${v}`} x1={gx} x2={gx + gw} y1={Y(v)} y2={Y(v)} stroke="#f1f5f9"/>)}
      {ticksY.map(v => <g key={`y${v}`}><line x1={gx} x2={gx + gw} y1={Y(v)} y2={Y(v)} stroke={v === 0 && mode === 'ln' ? '#94a3b8' : C.grille}/><text x={gx - 7} y={Y(v) + 5} textAnchor="end" fontSize={15 * F} fill={C.gris}>{fmtY(v)}</text></g>)}
      {ticksX.map(t => <g key={`x${t}`}><line x1={X(t)} x2={X(t)} y1={gy} y2={gy + gh} stroke={C.grille}/><text x={X(t)} y={gy + gh + 22} textAnchor="middle" fontSize={15 * F} fill={C.gris}>{t}</text></g>)}
      <text x={gx + gw / 2} y={H - 8} textAnchor="middle" fontSize={15 * F} fill={C.gris}>{titreX}</text>
      <text x={18} y={gy + gh / 2} textAnchor="middle" fontSize={15 * F} fill={C.gris} transform={`rotate(-90 18 ${gy + gh / 2})`}>{titreY}</text>
      {demi && s0 && <g>
        <line x1={gx} x2={gx + gw} y1={Y(val(s0.pts[0]) / 2)} y2={Y(val(s0.pts[0]) / 2)} stroke={C.orange} strokeWidth="2" strokeDasharray="7 5"/>
        <text x={gx + gw - 6} y={Y(val(s0.pts[0]) / 2) - 8} textAnchor="end" fontSize={15 * F} fontWeight="700" fill={C.orange} style={halo}>moitié de la valeur initiale</text>
      </g>}
      {series.map((s, i) => {
        const pts = s.pts.filter(p => p.t <= tMax + 1e-9 && Number.isFinite(val(p)));
        const d = s.droite;
        return (<g key={i}>
          {d && <line x1={X(0)} x2={X(tMax)} y1={Y(d.b)} y2={Y(d.a * tMax + d.b)} stroke={s.couleur} strokeWidth="2.2" strokeDasharray="8 5" opacity="0.8"/>}
          {pts.map((p, j) => <circle key={j} cx={X(p.t)} cy={Y(val(p))} r="5.5" fill={s.plein === false ? '#fff' : s.couleur} stroke={s.plein === false ? s.couleur : '#fff'} strokeWidth="2"/>)}
          {s.th != null && <g><line x1={X(s.th)} x2={X(s.th)} y1={Y(val(s.pts[0]) / 2)} y2={gy + gh} stroke={C.orange} strokeDasharray="5 4" strokeWidth="2"/></g>}
        </g>);
      })}
      {pente && s0 && s0.droite && <text x={gx + 10} y={gy + gh - 12} fontSize={15 * F} fontWeight="700" fill={C.orange} style={halo}>pente = {s0.droite.a < 0 ? '−' : ''}{mode === 'ln' ? nbf(Math.abs(s0.droite.a), 4) : nbf(Math.abs(s0.droite.a), 3)} {mode === 'ln' ? 'min⁻¹' : 'µmol·L⁻¹·min⁻¹'}</text>}
      {legende && series.length > 1 && series.map((s, i) => <g key={`l${i}`}><circle cx={gx + gw - 170} cy={gy + 18 + i * 24 * F} r="6" fill={s.plein === false ? '#fff' : s.couleur} stroke={s.couleur} strokeWidth="2"/><text x={gx + gw - 158} y={gy + 23 + i * 24 * F} fontSize={14 * F} fontWeight="700" fill={s.couleur} style={halo}>{s.nom}</text></g>)}
    </svg>);
}

// ---------- tableau de mesures (vertical, compact pour 390 px) ----------
export function TableMesures({ pts, avecC = false, avecLn = false, unite = 'µmol/L' }) {
  const th = { padding: '3px 8px', border: `1px solid ${KIT.bord}`, background: '#f1f5f9', fontSize: 13.5, textAlign: 'center' };
  const td = { padding: '3px 8px', border: `1px solid ${KIT.bord}`, textAlign: 'center', fontSize: 13.5, fontFamily: 'ui-monospace, monospace' };
  const A0 = pts[0].A;
  const moitie = Math.ceil(pts.length / 2), blocs = pts.length > 8 ? [pts.slice(0, moitie), pts.slice(moitie)] : [pts];
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {blocs.map((b, k) => (
        <table key={k} style={{ borderCollapse: 'collapse' }}>
          <thead><tr><th style={th}>t (min)</th><th style={th}>A</th>{avecC && <th style={th}>[A] ({unite})</th>}{avecLn && <th style={th}>ln(A/A₀)</th>}</tr></thead>
          <tbody>{b.map(p => <tr key={p.t}><td style={td}>{fr(p.t)}</td><td style={td}>{nbf(p.A, 3)}</td>{avecC && <td style={td}>{nbf(p.c * 1e6, 2)}</td>}{avecLn && <td style={td}>{p.A >= M.A_MIN ? nbf(Math.log(p.A / A0), 3) : '—'}</td>}</tr>)}</tbody>
        </table>))}
    </div>);
}

// ---------- cartes « À retenir » (viewBox 300, textes ≥ 13) ----------
export function SvgSuiviCarte() {
  return (
    <svg viewBox="0 0 300 168" role="img" aria-label="Suivi spectrophotométrique : la lumière de longueur d’onde lambda max traverse la cuve ; l’absorbance A est proportionnelle à la concentration de l’espèce colorée ; l’origine des temps est l’instant du mélange." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <circle cx="26" cy="60" r="14" fill="#fef9c3" stroke="#a16207" strokeWidth="2"/>
      <line x1="40" y1="60" x2="122" y2="60" stroke="#ef4444" strokeWidth="5"/>
      <text x="82" y="46" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.orange}>λmax</text>
      <rect x="122" y="28" width="40" height="66" rx="4" fill="#fff" stroke="#475569" strokeWidth="2"/><rect x="125" y="38" width="34" height="53" fill="#2563eb" opacity="0.6"/>
      <line x1="162" y1="60" x2="214" y2="60" stroke="#ef4444" strokeWidth="5" opacity="0.4"/>
      <rect x="214" y="44" width="76" height="34" rx="6" fill="#0f172a"/><text x="252" y="67" textAnchor="middle" fontSize="15" fontWeight="700" fill="#4ade80">A</text>
      <text x="150" y="122" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.ink}>A = ε ℓ [A]</text>
      <text x="150" y="146" textAnchor="middle" fontSize="13.5" fill={C.gris}>A proportionnelle à la concentration</text>
      <text x="150" y="164" textAnchor="middle" fontSize="13.5" fill={C.orange}>t = 0 : instant du mélange</text>
    </svg>);
}
export function SvgLnCarte() {
  const X = t => 46 + 240 * t / 60, Y = v => 22 + 110 * (-v) / 2.4;
  return (
    <svg viewBox="0 0 300 190" role="img" aria-label="Ordre 1 : ln([A]/[A]₀) en fonction du temps est une droite passant par l’origine, de pente moins k." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="46" x2="290" y1="22" y2="22" stroke={C.ink} strokeWidth="1.6"/><line x1="46" x2="46" y1="14" y2="140" stroke={C.ink} strokeWidth="1.6"/>
      <text x="40" y="27" textAnchor="end" fontSize="13.5" fill={C.gris}>0</text>
      <line x1={X(0)} y1={Y(0)} x2={X(60)} y2={Y(-2.4)} stroke={C.bleu} strokeWidth="3.4"/>
      {[10, 20, 30, 40, 50].map(t => <circle key={t} cx={X(t)} cy={Y(-0.04 * t)} r="4.5" fill={C.bleu} stroke="#fff" strokeWidth="1.5"/>)}
      <text x="286" y="40" textAnchor="end" fontSize="13" fill={C.gris}>t</text>
      <text x="150" y="80" fontSize="14" fontWeight="700" fill={C.orange} style={halo}>pente = −k</text>
      <FormuleSvg x={150} y={156} s={14.5} w={700} parts={['ln(', { h: '[A]', b: '[A]₀' }, ') = −k t']}/>
      <text x="150" y="182" textAnchor="middle" fontSize="13" fill={C.gris}>droite qui passe par l’origine</text>
    </svg>);
}
export function SvgMethodesCarte() {
  const cell = (x, y, titre, d, coul, ok) => (
    <g>
      <rect x={x} y={y} width="140" height="62" rx="8" fill={ok ? '#f0fdf4' : '#fff'} stroke={ok ? '#86efac' : '#cbd5e1'}/>
      <line x1={x + 14} x2={x + 14} y1={y + 8} y2={y + 52} stroke={C.ink}/><line x1={x + 14} x2={x + 130} y1={y + 52} y2={y + 52} stroke={C.ink}/>
      <path d={d} fill="none" stroke={coul} strokeWidth="3"/>
      <text x={x + 70} y={y + 78} textAnchor="middle" fontSize="13" fontWeight="700" fill={coul}>{titre}</text>
    </g>);
  return (
    <svg viewBox="0 0 300 284" role="img" aria-label="Trois méthodes : à l’ordre 0, [A](t) est une droite et t½ est proportionnel à [A]₀ ; à l’ordre 1, ln([A]/[A]₀) est une droite passant par l’origine et t½ ne dépend pas de [A]₀." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <text x="76" y="16" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.ure}>Ordre 0</text>
      <text x="224" y="16" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.bleu}>Ordre 1</text>
      {cell(6, 24, '[A] = f(t)', 'M22,34 L122,72', C.ure, true)}
      {cell(154, 24, 'ln([A]/[A]₀) = f(t)', 'M168,32 L278,72', C.bleu, true)}
      {cell(6, 116, 't½ selon [A]₀', 'M20,168 L126,128', C.ure, false)}
      {cell(154, 116, 't½ selon [A]₀', 'M168,142 L278,142', C.bleu, false)}
      <text x="150" y="232" textAnchor="middle" fontSize="13.5" fill={C.ink}>droite → l’ordre est trouvé ; k = − pente</text>
      <text x="150" y="252" textAnchor="middle" fontSize="13.5" fill={C.gris}>ordre 0 : k en mol·L⁻¹·min⁻¹</text>
      <text x="150" y="272" textAnchor="middle" fontSize="13.5" fill={C.gris}>ordre 1 : k en min⁻¹</text>
    </svg>);
}
export function SvgDureeCarte() {
  const X = t => 40 + 250 * t / 60, Y = f => 20 + 110 * (1 - f);
  const d = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(Math.exp(-0.04 * i)).toFixed(1)}`).join('');
  return (
    <svg viewBox="0 0 300 176" role="img" aria-label="Un suivi trop court ne montre que le début d’une exponentielle, qui ressemble à une droite ; il faut suivre au moins deux ou trois temps de demi-réaction." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <rect x={X(0)} y="16" width={X(5) - X(0)} height="118" fill="#fee2e2"/>
      <line x1="40" x2="40" y1="14" y2="132" stroke={C.ink} strokeWidth="1.6"/><line x1="40" x2="292" y1="132" y2="132" stroke={C.ink} strokeWidth="1.6"/>
      <path d={d} fill="none" stroke={C.bleu} strokeWidth="3.2"/>
      <text x={X(5) + 6} y="42" fontSize="13.5" fontWeight="700" fill={C.rouge}>trop court : semble droit</text>
      <line x1={X(17.3)} x2={X(17.3)} y1={Y(0.5)} y2="132" stroke={C.orange} strokeDasharray="4 4"/><text x={X(17.3)} y="148" textAnchor="middle" fontSize="13.5" fill={C.orange}>t½</text>
      <line x1={X(52)} x2={X(52)} y1={Y(0.125)} y2="132" stroke={C.orange} strokeDasharray="4 4"/><text x={X(52)} y="148" textAnchor="middle" fontSize="13.5" fill={C.orange}>3 t½</text>
      <text x="150" y="170" textAnchor="middle" fontSize="13.5" fill={C.ink}>suivre au moins 2 à 3 t½ avant de conclure</text>
    </svg>);
}
