/* eslint-disable react-refresh/only-export-components */
import { useRef } from "react";
import * as M from "./hessModele";
import { useEtroit } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";

// ====================================================
//  SCHÉMAS — SIM 380 : diagramme énergétique (loi de Hess), thermomètre du milieu, montage de la bougie, cartes « À retenir ».
// ====================================================
export const C = { ink: '#0f172a', gris: '#475569', grille: '#e2e8f0', rouge: '#dc2626', bleu: '#1d4ed8', vert: '#15803d', orange: '#c2410c', violet: '#6d28d9', ambre: '#b45309' };
const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const fr = (x, d = 1) => Number(x).toFixed(d).replace('.', ',').replace('-', '−');
export const signe = (x, d = 1) => (x > 0 ? '+' : '') + fr(x, d);

// ---------- diagramme énergétique : réactifs, corps simples (H = 0), produits ----------
// etape : 0 niveaux seuls, 1 flèche réactifs → corps simples, 2 flèche corps simples → produits, 3 flèche directe ΔrH°
export function DiagrammeHess({ r, etape = 3, montrerValeurs = true, aria, maxWidth = 560 }) {
  const ref = useRef(null), etroit = useEtroit(ref, 430), F = etroit ? 1.2 : 1;
  const sR = M.somme(r.R), sP = M.somme(r.P), d = sP - sR;
  const hi = Math.max(0, sR, sP), lo = Math.min(0, sR, sP), y0 = 58, y1 = 222, span = Math.max(hi - lo, 1);
  const Y = h => y0 + (hi - h) / span * (y1 - y0);
  const xR = [8, 150], xP = [252, 392], xa = [158, 242];
  const fl = (x, ya, yb, coul, w = 2.6, dash) => { const up = yb < ya, L = Math.abs(yb - ya); if (L < 6) return null;
    return <g><line x1={x} x2={x} y1={ya} y2={yb + (up ? 9 : -9)} stroke={coul} strokeWidth={w} strokeDasharray={dash}/><path d={`M${x - 6},${yb + (up ? 11 : -11)} L${x},${yb} L${x + 6},${yb + (up ? 11 : -11)} Z`} fill={coul}/></g>; };
  // formule au-dessus du niveau, coupée en deux lignes si elle est longue
  const etiquette = (txt, xc, y, coul) => { const lignes = txt.length > 17 && (etroit || txt.length > 22) ? txt.split(' + ').reduce((a, b, k) => (k === 0 ? [b] : a.length === 1 ? [a[0], '+ ' + b] : [a[0], a[1] + ' + ' + b]), []) : [txt];
    return <text x={xc} y={y - 8 - (lignes.length - 1) * 13 * F} textAnchor="middle" fontSize={11.5 * F} fontWeight="700" fill={coul} style={halo}>{lignes.map((l, k) => <tspan key={k} x={xc} dy={k ? 13 * F : 0}>{l}</tspan>)}</text>; };
  return (
    <svg ref={ref} viewBox="0 0 400 290" role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <text x="4" y="14" fontSize={12 * F} fontWeight="700" fill={C.ink}>H (kJ/mol) ↑</text>
      <line x1="8" x2="392" y1={Y(0)} y2={Y(0)} stroke={C.gris} strokeWidth="1.6" strokeDasharray="6 4"/>
      <text x="392" y={Y(0) - 5} textAnchor="end" fontSize={11.5 * F} fill={C.gris} style={halo}>corps simples, H = 0</text>
      <line x1={xR[0]} x2={xR[1]} y1={Y(sR)} y2={Y(sR)} stroke={C.bleu} strokeWidth="4"/>
      <line x1={xP[0]} x2={xP[1]} y1={Y(sP)} y2={Y(sP)} stroke={C.vert} strokeWidth="4"/>
      {etiquette(M.ecrireCote(r.R), (xR[0] + xR[1]) / 2, Y(sR), C.bleu)}
      {etiquette(M.ecrireCote(r.P), (xP[0] + xP[1]) / 2, Y(sP), C.vert)}
      {montrerValeurs && <text x={(xR[0] + xR[1]) / 2} y={Y(sR) + 17} textAnchor="middle" fontSize={11.5 * F} fill={C.bleu} style={halo}>Σ = {fr(sR)}</text>}
      {montrerValeurs && <text x={(xP[0] + xP[1]) / 2} y={Y(sP) + 17} textAnchor="middle" fontSize={11.5 * F} fill={C.vert} style={halo}>Σ = {fr(sP)}</text>}
      {etape >= 1 && fl(xa[0], Y(sR), Y(0), C.bleu, 2.2, '5 3')}
      {etape >= 2 && fl(xa[1], Y(0), Y(sP), C.vert, 2.2, '5 3')}
      {etape >= 3 && (fl(200, Y(sR), Y(sP), d < 0 ? C.rouge : C.orange, 3.4) || <line x1="186" x2="214" y1={Y(sP)} y2={Y(sP)} stroke={C.gris} strokeWidth="2"/>)}
      {etape >= 3 && montrerValeurs && <text x="200" y="262" textAnchor="middle" fontSize={14 * F} fontWeight="700" fill={d < 0 ? C.rouge : C.orange}>ΔrH° = {signe(d)} kJ/mol</text>}
      {etape >= 3 && <text x="200" y="282" textAnchor="middle" fontSize={11 * F} fill={C.gris}>Σ : sommes des ν·ΔfH°, en kJ/mol</text>}
    </svg>);
}

// ---------- thermomètre plongé dans le milieu réactionnel ----------
export function Milieu({ caractere, t = 0, aria, maxWidth = 200 }) {
  const k = Math.min(1, (t % 6) / 4), haut = caractere === 'exothermique' ? 0.45 + 0.4 * k : caractere === 'endothermique' ? 0.55 - 0.35 * k : 0.5;
  const coulEau = caractere === 'exothermique' ? '#fecaca' : caractere === 'endothermique' ? '#bfdbfe' : '#e2e8f0';
  return (
    <svg viewBox="0 0 200 210" role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <path d="M40,50 L40,190 Q40,200 50,200 L150,200 Q160,200 160,190 L160,50" fill="none" stroke="#64748b" strokeWidth="3"/>
      <rect x="42" y="92" width="116" height="106" fill={coulEau} opacity="0.8"/>
      <rect x="118" y="20" width="14" height="160" rx="7" fill="#fff" stroke="#475569" strokeWidth="1.6"/>
      <circle cx="125" cy="180" r="11" fill={C.rouge} stroke="#475569" strokeWidth="1.6"/>
      <rect x="121" y={170 - 140 * haut} width="8" height={140 * haut + 4} fill={C.rouge}/>
      <text x="100" y="16" textAnchor="middle" fontSize="13" fontWeight="700" fill={caractere === 'exothermique' ? C.rouge : caractere === 'endothermique' ? C.bleu : C.gris}>
        {caractere === 'exothermique' ? 'le milieu s’échauffe' : caractere === 'endothermique' ? 'le milieu se refroidit' : 'température stable'}</text>
    </svg>);
}

// ---------- montage : bougie sous un récipient d'eau ----------
export function MontageBougie({ t = 0, dm = 0, T = 18, ecran = false, allume = true, aria, maxWidth = 300 }) {
  const fl = allume ? 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29) : 0, hB = Math.max(30, 70 - dm * 18);
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <defs><radialGradient id="hs-fl" cx="0.5" cy="0.7" r="0.6"><stop offset="0" stopColor="#fff7ed"/><stop offset="0.45" stopColor="#fdba74"/><stop offset="1" stopColor="#f97316" stopOpacity="0"/></radialGradient>
        <linearGradient id="hs-acier" x1="0" x2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset="0.5" stopColor="#e2e8f0"/><stop offset="1" stopColor="#94a3b8"/></linearGradient></defs>
      <line x1="40" x2="40" y1="20" y2="276" stroke="#475569" strokeWidth="5"/><rect x="22" y="272" width="60" height="10" rx="3" fill="#475569"/>
      <line x1="40" x2="110" y1="62" y2="62" stroke="#475569" strokeWidth="4"/>
      <rect x="104" y="40" width="92" height="96" rx="6" fill="url(#hs-acier)" stroke="#475569" strokeWidth="1.6"/>
      <rect x="108" y="60" width="84" height="72" fill="#bae6fd" opacity="0.85"/>
      <rect x="172" y="8" width="10" height="110" rx="5" fill="#fff" stroke="#475569"/><circle cx="177" cy="118" r="7" fill={C.rouge}/>
      <rect x="174" y={110 - Math.min(96, (T - 10) * 2.2)} width="6" height={Math.min(96, (T - 10) * 2.2) + 4} fill={C.rouge}/>
      <text x="166" y="30" textAnchor="end" fontSize="13" fontWeight="700" fill={C.rouge}>{fr(T, 1)} °C</text>
      {ecran && <path d="M90,150 L90,250 M210,150 L210,250" stroke="#64748b" strokeWidth="5" strokeLinecap="round"/>}
      {allume && <ellipse cx="150" cy={262 - hB - 18 * fl} rx={9 * fl} ry={20 * fl} fill="url(#hs-fl)"/>}
      <line x1="150" x2="150" y1={262 - hB} y2={262 - hB - 8} stroke="#1e293b" strokeWidth="2"/>
      <rect x="136" y={262 - hB} width="28" height={hB} rx="3" fill="#fef9c3" stroke="#ca8a04"/>
      <rect x="112" y="262" width="76" height="16" rx="3" fill="#334155"/><text x="150" y="274" textAnchor="middle" fontSize="10" fill="#fff">balance</text>
      {allume && [0, 1, 2].map(i => <path key={i} d={`M${140 + i * 10},${150 - ((t * 30 + i * 12) % 24)} q4,-6 0,-12`} fill="none" stroke="#f97316" strokeWidth="1.6" opacity="0.7"/>)}
    </svg>);
}

// ---------- cartes « À retenir » ----------
export function SvgFormationCarte() {
  return (
    <svg viewBox="0 0 300 170" role="img" aria-label="Enthalpie standard de formation : variation d’enthalpie de la réaction qui forme une mole du composé à partir des corps simples dans leur état standard le plus stable ; elle est nulle pour un corps simple." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <rect x="6" y="20" width="112" height="56" rx="10" fill="#eff6ff" stroke="#93c5fd"/><text x="62" y="44" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.bleu}>corps simples</text><text x="62" y="64" textAnchor="middle" fontSize="12" fill={C.gris}>état standard stable</text>
      <path d="M124,48 L172,48" stroke={C.ink} strokeWidth="2.4"/><path d="M168,42 L180,48 L168,54 Z" fill={C.ink}/>
      <text x="150" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.ink}>ΔfH°</text>
      <rect x="184" y="20" width="110" height="56" rx="10" fill="#f0fdf4" stroke="#86efac"/><text x="239" y="44" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.vert}>1 mol du corps</text><text x="239" y="64" textAnchor="middle" fontSize="12" fill={C.gris}>composé formé</text>
      <text x="150" y="108" textAnchor="middle" fontSize="13" fill={C.ink}>p = 1 bar, tables à 298 K, en kJ/mol</text>
      <rect x="40" y="122" width="220" height="38" rx="10" fill="#fff7ed" stroke="#fdba74"/><text x="150" y="146" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.orange}>corps simple : ΔfH° = 0</text>
    </svg>);
}
export function SvgHessCarte() {
  return (
    <svg viewBox="0 0 300 196" role="img" aria-label="Loi de Hess : l’enthalpie standard de réaction est la somme des enthalpies de formation des produits moins celle des réactifs, chacune multipliée par son coefficient stœchiométrique." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="80" x2="220" y1="40" y2="40" stroke={C.gris} strokeWidth="1.6" strokeDasharray="6 4"/><text x="150" y="30" textAnchor="middle" fontSize="12" fill={C.gris}>corps simples (H = 0)</text>
      <line x1="16" x2="110" y1="70" y2="70" stroke={C.bleu} strokeWidth="4"/><text x="63" y="62" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.bleu}>réactifs</text>
      <line x1="190" x2="284" y1="130" y2="130" stroke={C.vert} strokeWidth="4"/><text x="237" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.vert}>produits</text>
      <path d="M120,72 L180,126" stroke={C.rouge} strokeWidth="3"/><path d="M172,126 L184,130 L179,118 Z" fill={C.rouge}/>
      <text x="162" y="94" fontSize="13" fontWeight="700" fill={C.rouge}>ΔrH°</text>
      <text x="150" y="176" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.ink}>ΔrH° = Σ ν·ΔfH°(produits) − Σ ν·ΔfH°(réactifs)</text>
      <text x="150" y="193" textAnchor="middle" fontSize="11.5" fill={C.gris}>ν : coefficients stœchiométriques</text>
    </svg>);
}
export function SvgThermiqueCarte() {
  const L = [['ΔrH° < 0', 'exothermique', 'le milieu s’échauffe', C.rouge, '#fef2f2'], ['ΔrH° > 0', 'endothermique', 'le milieu se refroidit', C.bleu, '#eff6ff'], ['ΔrH° ≈ 0', 'athermique', 'température stable', C.gris, '#f8fafc']];
  return (
    <svg viewBox="0 0 300 150" role="img" aria-label="Si ΔrH° est négatif, la réaction est exothermique et le milieu s’échauffe ; si ΔrH° est positif, elle est endothermique et le milieu se refroidit ; si ΔrH° est pratiquement nul, elle est athermique." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      {L.map(([a, b, c, k, f], i) => <g key={b}><rect x="4" y={6 + i * 48} width="292" height="40" rx="10" fill={f} stroke={k}/>
        <text x="14" y={31 + i * 48} fontSize="14" fontWeight="700" fill={k}>{a}</text><text x="100" y={24 + i * 48} fontSize="13.5" fontWeight="700" fill={k}>{b}</text><text x="100" y={40 + i * 48} fontSize="12" fill={C.gris}>{c}</text></g>)}
    </svg>);
}
export function SvgPcCarte() {
  return (
    <svg viewBox="0 0 300 160" role="img" aria-label="Pouvoir calorifique : énergie libérée par kilogramme de combustible brûlé ; PC en mégajoules par kilogramme égale la valeur absolue de ΔrH° en kilojoules par mole divisée par la masse molaire en grammes par mole ; énergie libérée par une masse m égale m fois PC." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <rect x="4" y="6" width="292" height="70" rx="10" fill="#fff7ed" stroke="#fdba74"/>
      <text x="150" y="28" textAnchor="middle" fontSize="12.5" fill={C.gris}>énergie libérée par kg de combustible</text>
      <FormuleSvg x={150} y={54} s={17} c={C.orange} parts={['PC = ', { h: '|ΔrH°|', b: 'M' }]}/>
      <rect x="4" y="84" width="292" height="70" rx="10" fill="#eff6ff" stroke="#93c5fd"/>
      <text x="150" y="106" textAnchor="middle" fontSize="12.5" fill={C.gris}>kJ/mol divisés par g/mol : kJ/g = MJ/kg</text>
      <text x="150" y="136" textAnchor="middle" fontSize="17" fontWeight="700" fill={C.bleu}>énergie libérée = m × PC</text>
    </svg>);
}
