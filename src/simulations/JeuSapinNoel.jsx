import { useState, useEffect, useRef } from "react";
import { SOURCES, PIPETTES, FIOLES, CIBLES, preparerBoule, teinteIndicateur, fr, fmtC, BR, C_H2O2_COMM, M_KIO3, M_MALO, verifierBR, VERRES_A, verifierVerreA, verifierEtoile, BROCHE_ETOILE, F_MAX_ANIM } from "./sapinNoelModele";
import { reduitMouvement } from "./hookHorloge";
import { Frac } from "../commun";
import { Pic } from "../Pictos";

// ====================================================
//  JEU 461 : LE SAPIN DE LA PAILLASSE (jeu de Noël, lycée). Trois épreuves indépendantes allument le sapin :
//  1. la guirlande : 7 boules d'indicateur universel à remplir de solutions de pH 1 à 13 (dilutions successives d'acide et de soude) ;
//  2. les boules qui clignotent : préparer les solutions A, B, C de la réaction oscillante de Briggs-Rauscher (dilution, dissolutions) ;
//  3. l'étoile : compléter un programme Arduino (broche, deux delay()) pour qu'elle clignote 2 fois par seconde.
//  Modèle et tests : sapinNoelModele.js. Page claire (JEUX_CLAIRS), ouverte à tous (jeuxVisibles.js), ?sim=461. ?sim=461&fete=1 : sapin terminé, pour la vitrine.
//  Progression gardée dans le navigateur (localStorage, sans compte) ; rien n'est envoyé au serveur.
// ====================================================
const C = { fond: '#f4f8fc', panneau: '#ffffff', bord: '#d5dfeb', texte: '#0f172a', doux: '#475569', or: '#e9b949', orTxt: '#a16207', vert: '#15803d', vertClair: '#dcfce7', rouge: '#b91c1c', rougeClair: '#fee2e2', bleu: '#0b4f94', nuit: '#0b1d3a' };
const TITRE = "'Outfit', 'Inter', sans-serif";
const CLE = 'sapin-paillasse-v1';
const VIDE = { boules: {}, br: {}, brVerse: false, etoile: null };
const lire = () => { try { return { ...VIDE, ...JSON.parse(window.localStorage.getItem(CLE) || '{}') }; } catch { return VIDE; } };
const ecrire = o => { try { window.localStorage.setItem(CLE, JSON.stringify(o)); } catch { /* sans stockage : progression gardée pour la séance seulement */ } };
const vitrine = () => { try { return new URLSearchParams(window.location.search).get('fete') === '1'; } catch { return false; } };
const ETAT_VITRINE = {
  boules: Object.fromEntries(CIBLES.map(p => [p, { type: p < 7 ? 'acide' : p > 7 ? 'base' : 'eau', c: p === 7 ? 0 : 10 ** -(p < 7 ? p : 14 - p), pH: p }])),
  br: { A: { ok: true }, B: { ok: true }, C: { ok: true } }, brVerse: true, etoile: { broche: '8', d1: '250', d2: '250', ok: true },
};

// ---- Géométrie du sapin (viewBox 400 × 470) : 4 étages festonnés, planté dans un grand bécher ----
const ETAGES = [   // [sommet, bas, demi-largeur, nombre de festons], du haut vers le bas
  [80, 170, 62, 4], [118, 230, 94, 5], [168, 294, 124, 6], [226, 362, 152, 7],
];
const demi = (k, y) => { const [t, b, w] = ETAGES[k]; return w * (y - t) / (b - t); };
function cheminEtage([t, b, w, n]) {
  const g = 200 - w, h = b - t, pas = 2 * w / n;
  let p = `M200 ${t} Q${200 - w * 0.36} ${t + h * 0.58} ${g} ${b}`;
  for (let i = 0; i < n; i++) { const x0 = g + i * pas; p += ` Q${(x0 + pas / 2).toFixed(1)} ${b + 10} ${(x0 + pas).toFixed(1)} ${b}`; }
  return `${p} Q${200 + w * 0.36} ${t + h * 0.58} 200 ${t} Z`;
}
function cheminNeige([, b, w, n]) {   // neige posée sur le bord des branches (un peu au-dessus des festons)
  const g = 200 - w + 4, pas = (2 * w - 8) / n;
  let p = `M${g} ${b - 4}`;
  for (let i = 0; i < n; i++) { const x0 = g + i * pas; p += ` Q${(x0 + pas / 2).toFixed(1)} ${b + 5} ${(x0 + pas).toFixed(1)} ${b - 4}`; }
  return p;
}
// Petites aiguilles (traits clairs) réparties de façon fixe sur chaque étage
const AIGUILLES = ETAGES.map(([t, b], k) => Array.from({ length: 9 + 3 * k }, (_, j) => {
  const fy = ((j * 0.618034 + k * 0.31) % 1), fx = ((j * 0.414214 + k * 0.17) % 1);
  const y = t + (0.28 + 0.62 * fy) * (b - t), x = 200 + (2 * fx - 1) * demi(k, y) * 0.8;
  return `M${(x - 6).toFixed(1)} ${(y - 3).toFixed(1)} Q${x.toFixed(1)} ${(y + 2).toFixed(1)} ${(x + 6).toFixed(1)} ${(y - 3).toFixed(1)}`;
}));
// Guirlande lumineuse (petites ampoules), allumée quand le sapin est terminé
const LUMIERES = ETAGES.flatMap(([, b, w, n], k) => Array.from({ length: n }, (_, i) => {
  const x = 200 - w + 10 + (i + 0.5) * (2 * w - 20) / n;
  const u = (i + 0.5) / n; return { x, y: b - 15 + 12 * u * (1 - u) * 2, c: ['#fff1b8', '#ffd27a', '#ffb4a8', '#bfe3ff'][(i + k) % 4], d: ((i * 7 + k * 3) % 10) / 10 };
}));
const POS = { 1: [176, 148], 3: [226, 160], 5: [146, 210], 7: [202, 222], 9: [258, 208], 11: [118, 278], 13: [282, 278] };
const POS_BR = [[142, 330], [200, 342], [258, 330]];
const R_BOULE = 14, R_BR = 17;
const ETOILE = (r1, r2, cy) => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; p.push(`${(200 + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`); } return p.join(' '); };
const ETOILE_EXT = ETOILE(29, 12.5, 56), ETOILE_INT = ETOILE(15, 6.5, 56);
const RAYONS = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 8; return [200 + 36 * Math.cos(a), 56 + 36 * Math.sin(a), 200 + 50 * Math.cos(a), 56 + 50 * Math.sin(a)]; });
const FLOCONS = Array.from({ length: 36 }, (_, i) => ({ x: (i * 97 + 13) % 400, r: 1.3 + (i % 4) * 0.7, d: 6 + (i % 5) * 1.6, del: -((i * 1.37) % 9) }));
const ETOILES_CIEL = [[30, 40], [78, 22], [120, 64], [292, 26], [372, 104], [300, 118], [52, 124], [362, 178], [24, 206], [384, 250], [96, 176], [16, 290]];

// Guirlande des boules : fil qui pend entre deux boules successives
const guirlande = () => {
  const ordre = CIBLES.map(p => POS[p]);
  let d = `M${ordre[0][0]} ${ordre[0][1] - R_BOULE}`;
  for (let i = 1; i < ordre.length; i++) { const [x0, y0] = ordre[i - 1], [x1, y1] = ordre[i]; d += ` Q${(x0 + x1) / 2} ${Math.max(y0, y1) + 8} ${x1} ${y1 - R_BOULE}`; }
  return d;
};
const D_GUIRLANDE = guirlande();

const STYLE = `
.sn-grille{display:grid;gap:14px;grid-template-columns:1fr}.sn-grille>*{min-width:0}
.sn-svg-sapin{max-width:320px}@media (min-width:860px){.sn-svg-sapin{max-width:400px}}
@media (min-width:860px){.sn-grille{grid-template-columns:400px 1fr;align-items:start}.sn-scene{position:sticky;top:72px}}
.sn-btn{min-height:44px;padding:0 14px;border-radius:14px;border:1.5px solid ${C.bord};background:#fff;color:#334155;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}
.sn-btn:hover{border-color:${C.bleu};color:${C.bleu}}.sn-btn:focus-visible,.sn-grand:focus-visible,.sn-onglet:focus-visible,.sn-boule:focus-visible{outline:3px solid ${C.or};outline-offset:2px}
.sn-btn:disabled{opacity:.45;cursor:not-allowed}
.sn-grand{min-height:48px;padding:0 22px;border-radius:999px;border:none;background:${C.or};color:#1b2b3a;font:800 16px Inter,system-ui,sans-serif;cursor:pointer}
.sn-grand:disabled{opacity:.45;cursor:not-allowed}
.sn-onglets{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.sn-onglet{min-height:64px;padding:8px 8px;border-radius:14px;border:1.5px solid ${C.bord};background:#fff;color:#334155;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;line-height:1.25}
.sn-onglet[aria-pressed=true]{background:linear-gradient(160deg,#13305c,${C.nuit});color:#fff;border-color:${C.nuit};box-shadow:0 6px 16px rgba(11,29,58,.25)}
.sn-etat{display:inline-block;margin-top:4px;padding:1px 9px;border-radius:999px;font-size:12.5px;font-weight:800;background:#e2e8f0;color:#334155}.sn-etat[data-ok='1']{background:#dcfce7;color:#15803d}
.sn-select{min-height:44px;width:100%;border-radius:12px;border:1.5px solid ${C.bord};padding:0 10px;font:600 15px Inter,system-ui,sans-serif;background:#fff;color:${C.texte}}
.sn-saisie{min-height:44px;width:7.5em;border-radius:12px;border:1.5px solid ${C.bord};padding:0 10px;font:700 16px Inter,system-ui,sans-serif}
.sn-boule{width:44px;height:44px;flex:none;border-radius:50%;border:none;background:none;cursor:pointer;font:800 13px Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:0}
.sn-boule[aria-pressed=true]{outline:3px solid ${C.bleu};outline-offset:2px}
.sn-code{background:#0f172a;color:#e2e8f0;border-radius:14px;padding:12px 14px;font:500 clamp(12.5px,3.4vw,14.5px)/1.75 ui-monospace,Menlo,Consolas,monospace;overflow-x:auto;white-space:pre}
.sn-code input{width:4.6em;min-height:34px;border-radius:8px;border:2px solid ${C.or};background:#1e293b;color:#fde68a;font:700 15px ui-monospace,Menlo,Consolas,monospace;text-align:center}
.sn-code .k{color:#7dd3fc}.sn-code .c{color:#94a3b8}.sn-code .n{color:#fca5a5}
@keyframes sn-br{0%{fill:#eef2f7}38%{fill:#f6d28a}46%{fill:#e0a030}50%{fill:#1c2566}82%{fill:#26307a}94%{fill:#eef2f7}100%{fill:#eef2f7}}
@keyframes sn-remplir{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.sn-remplir{transform-box:fill-box;transform-origin:50% 100%;animation:sn-remplir .9s ease-out}
.sn-remplir.sn-br-on{animation:sn-remplir .9s ease-out,sn-br 3.6s linear infinite}
@keyframes sn-luciole{0%,100%{opacity:1}50%{opacity:.35}}
.sn-luciole{animation:sn-luciole 1.8s ease-in-out infinite}
@keyframes sn-scint{0%,100%{opacity:.55}50%{opacity:1}}
.sn-scint{animation:sn-scint 2.4s ease-in-out infinite}
@keyframes sn-neige{from{transform:translateY(-20px)}to{transform:translateY(490px)}}
.sn-flocon{animation:sn-neige linear infinite}
@keyframes sn-pop{0%{transform:scale(.96);opacity:0}100%{transform:none;opacity:1}}
.sn-pop{animation:sn-pop .3s ease-out}
@media (prefers-reduced-motion:reduce){.sn-br-on,.sn-scint,.sn-flocon,.sn-pop,.sn-remplir,.sn-luciole,.sn-remplir.sn-br-on{animation:none}.sn-flocon{display:none}.sn-br-on{fill:#26307a}}
`;
const carte = { background: C.panneau, border: `1px solid ${C.bord}`, borderRadius: 20, padding: '12px 16px' };
const N = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;   // « c = 0,20 mol/L » jamais coupé
const p0 = { margin: '6px 0', fontSize: 15, lineHeight: 1.55 };

// Une boule de verre suspendue : attache dorée, verre, liquide (rempli à 70 %) et reflet
function BouleVerre({ x, y, r, id, couleur, classeLiquide, delai, num, eclat }) {
  const niveau = y - r * 0.38;
  return (
    <g>
      {eclat && couleur && <circle cx={x} cy={y} r={r + 8} fill={couleur} opacity=".38" filter="url(#sn-flou)" />}
      <rect x={x - 4.5} y={y - r - 6} width="9" height="7" rx="1.8" fill="url(#sn-or)" stroke="#8a6414" strokeWidth=".8" />
      <circle cx={x} cy={y - r - 8} r="2.6" fill="none" stroke="#c99a2e" strokeWidth="1.4" />
      <clipPath id={id}><circle cx={x} cy={y} r={r - 1} /></clipPath>
      <circle cx={x} cy={y} r={r} fill="url(#sn-verre)" />
      {(couleur || classeLiquide) && (
        <g clipPath={`url(#${id})`}>
          <rect className={`sn-remplir ${classeLiquide || ''}`} x={x - r} y={niveau} width={2 * r} height={2 * r} fill={couleur || '#eef2f7'} style={delai ? { animationDelay: `0s, ${delai}s` } : undefined} />
          <ellipse cx={x} cy={niveau} rx={r * 0.93} ry={r * 0.14} fill="#fff" opacity=".35" className="sn-remplir" />
        </g>)}
      <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.3" />
      <path d={`M${x - r * 0.62} ${y - r * 0.12} A${r * 0.66} ${r * 0.66} 0 0 1 ${x - r * 0.1} ${y - r * 0.64}`} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".8" />
      {num != null && <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff" stroke={couleur ? 'rgba(0,0,0,.55)' : '#0b3d23'} strokeWidth="2.6" style={{ paintOrder: 'stroke' }}>{num}</text>}
    </g>);
}

// ---------------- Le sapin (SVG) ----------------
function Sapin({ etat, etoileRef, fete }) {
  const nbBoules = CIBLES.filter(p => etat.boules[p]).length;
  const brOn = !!etat.brVerse, etoileOn = !!(etat.etoile?.ok || etat.etoile?.allume);   // allumée dès que la broche est la bonne (même si le rythme n'est pas encore le bon)
  const label = `Sapin de Noël planté dans un grand bécher : ${nbBoules} boules de la guirlande sur 7 remplies${brOn ? ', les trois grosses boules clignotent (incolore, ambre, bleu nuit)' : ''}${etoileOn ? ', l’étoile brille' : ', étoile éteinte'}${fete ? ', guirlande lumineuse allumée et neige qui tombe' : ''}.`;
  return (
    <svg viewBox="0 0 400 470" width="100%" className="sn-svg-sapin" style={{ display: 'block', margin: '0 auto', borderRadius: 22 }} role="img" aria-label={label}>
      <defs>
        <linearGradient id="sn-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#071330" /><stop offset=".6" stopColor="#13305c" /><stop offset="1" stopColor="#24497c" /></linearGradient>
        <linearGradient id="sn-vert" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3fae6a" /><stop offset=".45" stopColor="#23824c" /><stop offset="1" stopColor="#0f4f2c" /></linearGradient>
        <linearGradient id="sn-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset=".5" stopColor="#d4a72c" /><stop offset="1" stopColor="#a16207" /></linearGradient>
        <radialGradient id="sn-verre" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#ffffff" stopOpacity=".5" /><stop offset=".55" stopColor="#dbeafe" stopOpacity=".16" /><stop offset="1" stopColor="#bfdbfe" stopOpacity=".3" /></radialGradient>
        <radialGradient id="sn-halo"><stop offset="0" stopColor="#fde68a" stopOpacity=".9" /><stop offset=".5" stopColor="#fbbf24" stopOpacity=".3" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
        <radialGradient id="sn-etoile" cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#fffbe0" /><stop offset=".45" stopColor="#facc15" /><stop offset="1" stopColor="#ca8a04" /></radialGradient>
        <linearGradient id="sn-terre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b3a22" /><stop offset="1" stopColor="#3b2414" /></linearGradient>
        <linearGradient id="sn-tronc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a5a34" /><stop offset="1" stopColor="#5a3820" /></linearGradient>
        <filter id="sn-flou" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id="sn-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6" result="f" /><feMerge><feMergeNode in="f" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        {ETAGES.map((e, k) => <clipPath key={k} id={`sn-et-${k}`}><path d={cheminEtage(e)} /></clipPath>)}
      </defs>
      {/* ciel, lune, étoiles, collines enneigées */}
      <rect x="0" y="0" width="400" height="470" fill="url(#sn-ciel)" />
      <circle cx="340" cy="62" r="19" fill="#fef3c7" opacity=".95" /><circle cx="349" cy="55" r="17" fill="#0b1b3c" />
      {ETOILES_CIEL.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} fill="#e2e8f0" className="sn-scint" style={{ animationDelay: `${-i * 0.7}s` }} />)}
      <path d="M0 396 Q90 352 190 388 Q300 350 400 392 V470 H0 Z" fill="#a9bfdc" opacity=".45" />
      <ellipse cx="200" cy="456" rx="250" ry="48" fill="#dfe8f3" /><ellipse cx="200" cy="448" rx="210" ry="30" fill="#f8fafc" />
      {/* cadeaux */}
      <g>
        <rect x="88" y="404" width="54" height="38" rx="4" fill="#c81e1e" /><rect x="88" y="404" width="54" height="9" fill="#e23b3b" opacity=".7" /><rect x="128" y="404" width="14" height="38" fill="#000" opacity=".12" />
        <rect x="110" y="404" width="9" height="38" fill="#facc15" /><path d="M114.5 404 C100 388 92 400 114.5 404 C129 388 137 400 114.5 404" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
      </g>
      <g>
        <rect x="262" y="410" width="56" height="32" rx="4" fill="#1d4ed8" /><rect x="304" y="410" width="14" height="32" fill="#000" opacity=".14" />
        <rect x="285" y="410" width="8" height="32" fill="#e2e8f0" /><rect x="262" y="421" width="56" height="7" fill="#e2e8f0" />
        <path d="M289 410 C278 398 272 408 289 410 C300 398 306 408 289 410" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
      </g>
      <g><rect x="322" y="422" width="28" height="22" rx="3" fill="#15803d" /><rect x="333" y="422" width="6" height="22" fill="#fda4af" /></g>
      {/* tronc, puis le grand bécher qui sert de pot */}
      <rect x="189" y="352" width="22" height="50" rx="3" fill="url(#sn-tronc)" />
      <path d="M156 370 H244 V436 Q244 444 236 444 H164 Q156 444 156 436 Z" fill="rgba(219,234,254,.18)" />
      <path d="M158 398 Q200 392 242 398 V436 Q242 442 236 442 H164 Q158 442 158 436 Z" fill="url(#sn-terre)" />
      <path d="M156 370 H244 V436 Q244 444 236 444 H164 Q156 444 156 436 Z M150 366 Q153 370 156 370" fill="none" stroke="#e2f0ff" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M150 366 H250" stroke="#e2f0ff" strokeWidth="3" strokeLinecap="round" />
      <rect x="162" y="376" width="5" height="60" rx="2.5" fill="#fff" opacity=".35" />
      {[382, 394, 406, 418, 430].map((y, i) => <line key={y} x1={i % 2 ? 230 : 224} y1={y} x2="240" y2={y} stroke="#e2f0ff" strokeWidth="1.4" opacity=".85" />)}
      {/* les quatre étages, du bas vers le haut ; ombre portée de l'étage du dessus */}
      {[...ETAGES].map((e, k) => [e, k]).reverse().map(([e, k]) => (
        <g key={k}>
          <path d={cheminEtage(e)} fill="url(#sn-vert)" stroke="#0a3a20" strokeWidth="1.6" strokeLinejoin="round" />
          <g clipPath={`url(#sn-et-${k})`}>
            {k > 0 && <ellipse cx="200" cy={ETAGES[k - 1][1] + 6} rx={ETAGES[k - 1][2] * 1.02} ry="14" fill="#03210f" opacity=".42" />}
            {AIGUILLES[k].map((d, j) => <path key={j} d={d} fill="none" stroke="#6fd29a" strokeWidth="1.3" strokeLinecap="round" opacity=".38" />)}
          </g>
          <path d={cheminNeige(e)} fill="none" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" strokeDasharray="16 7" opacity=".92" />
        </g>))}
      {/* guirlande lumineuse (allumée quand tout est réussi) */}
      {ETAGES.map(([, b, w], k) => <path key={k} d={`M${200 - w + 10} ${b - 15} Q200 ${b - 3} ${200 + w - 10} ${b - 15}`} fill="none" stroke="#1f2937" strokeWidth=".9" opacity=".6" />)}
      {LUMIERES.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r="3.4" fill={fete ? l.c : '#64748b'} opacity={fete ? 1 : 0.55} filter={fete ? 'url(#sn-glow)' : undefined} className={fete ? 'sn-luciole' : undefined} style={fete ? { animationDelay: `${-l.d * 1.8}s` } : undefined} />)}
      {/* fil doré de la guirlande des pH et ses 7 boules */}
      <path d={D_GUIRLANDE} fill="none" stroke="#f3d27a" strokeWidth="2" opacity=".95" strokeDasharray="1 3.2" strokeLinecap="round" />
      <path d={D_GUIRLANDE} fill="none" stroke="#c99a2e" strokeWidth=".9" opacity=".9" />
      {CIBLES.map(p => {
        const [x, y] = POS[p], b = etat.boules[p];
        return <BouleVerre key={p} x={x} y={y} r={R_BOULE} id={`sn-b-${p}`} couleur={b ? teinteIndicateur(b.pH) : null} num={p} eclat />;
      })}
      {/* les trois grosses boules de Briggs-Rauscher, suspendues à un fil */}
      {POS_BR.map(([x, y], i) => (
        <g key={i}>
          <line x1={x} y1={y - R_BR - 22} x2={x} y2={y - R_BR - 10} stroke="#f3d27a" strokeWidth="1.4" />
          <BouleVerre x={x} y={y} r={R_BR} id={`sn-br-${i}`} classeLiquide={brOn ? 'sn-br-on' : null} delai={brOn ? -i * 1.2 : 0} />
        </g>))}
      {/* étoile : halo et rayons (qui clignotent), étoile dorée */}
      <g ref={etoileRef?.halo} style={{ opacity: etoileOn ? 1 : 0 }}>
        <circle cx="200" cy="56" r="58" fill="url(#sn-halo)" />
        {RAYONS.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" opacity=".8" />)}
      </g>
      <g ref={etoileRef?.corps}>
        <polygon points={ETOILE_EXT} fill={etoileOn ? 'url(#sn-etoile)' : '#5b6b82'} stroke={etoileOn ? '#fff7cc' : '#94a3b8'} strokeWidth="2" strokeLinejoin="round" filter={etoileOn ? 'url(#sn-glow)' : undefined} />
        <polygon points={ETOILE_INT} fill={etoileOn ? '#fffbe6' : '#7b8aa0'} opacity={etoileOn ? 0.8 : 0.5} />
      </g>
      {fete && FLOCONS.map((f, i) => <circle key={i} className="sn-flocon" cx={f.x} cy="0" r={f.r} fill="#fff" opacity=".85" style={{ animationDuration: `${f.d}s`, animationDelay: `${f.del}s` }} />)}
    </svg>);
}

// Clignotement de l'étoile (Web Animations, sans re-rendu) : allumée d1 ms, éteinte d2 ms ; jamais plus de 3 clignotements par seconde
function useClignotement(refs, actif, d1, d2) {
  useEffect(() => {
    const els = [refs.corps.current, refs.halo.current].filter(Boolean);
    if (!actif || !els.length || reduitMouvement()) return undefined;
    const T = d1 + d2, duty = d1 / T;
    if (!(T > 0) || 1000 / T > F_MAX_ANIM || !els[0].animate) return undefined;
    const anims = els.map(el => el.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: duty }, { opacity: 0.18, offset: Math.min(1, duty + 0.001) }, { opacity: 0.18, offset: 1 }], { duration: T, iterations: Infinity }));
    return () => anims.forEach(a => a.cancel());
  }, [refs, actif, d1, d2]);
}

// ---------------- Petits éléments communs ----------------
function Retour({ ok, children }) {
  if (!children) return null;
  return <div className="sn-pop" role="status" style={{ marginTop: 8, padding: '8px 12px', borderRadius: 12, background: ok ? C.vertClair : C.rougeClair, color: ok ? C.vert : C.rouge, fontWeight: 700, fontSize: 15, lineHeight: 1.45 }}>{ok ? '✓ ' : ''}{children}</div>;
}
function Aide({ indice, correction, montrerCorrection }) {
  const [vu, setVu] = useState(false), [corr, setCorr] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="sn-btn" aria-expanded={vu} onClick={() => setVu(v => !v)}><Pic n="bulb" /> Indice</button>
        {montrerCorrection && <button type="button" className="sn-btn" aria-expanded={corr} onClick={() => setCorr(v => !v)}>Voir la correction</button>}
      </div>
      {vu && <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '8px 12px', fontSize: 14.5, lineHeight: 1.6 }}>{indice}</div>}
      {montrerCorrection && corr && <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: '8px 12px', fontSize: 14.5, lineHeight: 1.6 }}>{correction}</div>}
    </div>);
}

// Petite boule de verre (bouton de choix) : liquide coloré si elle est remplie
function MiniBoule({ couleur, num }) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <rect x="16" y="2" width="8" height="5" rx="1.5" fill="#d4a72c" />
      <circle cx="20" cy="23" r="15" fill="#eef4fb" stroke="#94a3b8" strokeWidth="1.4" />
      {couleur && <path d="M6.2 26 A15 15 0 0 0 33.8 26 Z" fill={couleur} />}
      {couleur && <path d="M5.4 21 A15 15 0 0 0 34.6 21 L34.6 26 L5.4 26 Z" fill={couleur} />}
      <path d="M10 19 A10 10 0 0 1 16 12.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <text x="20" y="28" textAnchor="middle" fontSize="14" fontWeight="800" fill={couleur ? '#fff' : '#334155'} stroke={couleur ? 'rgba(0,0,0,.5)' : 'none'} strokeWidth="2.4" style={{ paintOrder: 'stroke' }}>{num}</text>
    </svg>);
}

// Le geste choisi, dessiné : flacon prélevé → pipette → fiole jaugée → boule (colorée seulement après « Préparer »)
const COURT = { acide: 'Acide S₀', base: 'Soude S₀′', eau: 'Eau déminéralisée' };
function Geste({ src, pip, fio, cible, couleur }) {
  const direct = src === 'eau' || pip === 'direct';
  const nomSrc = src.startsWith('fiole') ? `Fiole pH ${src.slice(5)}` : COURT[src];
  const xB = direct ? 190 : 296, F = direct ? null : fio / pip;
  const fleche = (x1, x2) => <g><line x1={x1} y1="58" x2={x2 - 8} y2="58" stroke="#64748b" strokeWidth="2.2" /><path d={`M${x2 - 9} 52 L${x2} 58 L${x2 - 9} 64 Z`} fill="#64748b" /></g>;
  return (
    <svg viewBox="0 0 340 118" width="100%" style={{ maxWidth: 420, display: 'block', margin: '6px auto 0' }} role="img"
      aria-label={direct ? `${nomSrc} versé tel quel dans la boule pH ${cible}.` : `${nomSrc} : prélèvement à la pipette jaugée de ${pip} mL, complété à ${fio} mL dans une fiole jaugée (dilution ${F} fois), puis versé dans la boule pH ${cible}.`}>
      {/* flacon de départ */}
      <path d="M22 20 H40 V32 L52 46 V92 Q52 98 46 98 H16 Q10 98 10 92 V46 L22 32 Z" fill="#f1f7fd" stroke="#64748b" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M11 60 H51 V92 Q51 97 46 97 H16 Q11 97 11 92 Z" fill={src === 'eau' ? '#dbeafe' : '#e2e8f0'} />
      <rect x="20" y="14" width="22" height="7" rx="2" fill="#475569" />
      <text x="31" y="114" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#334155">{nomSrc}</text>
      {direct ? fleche(64, 160) : <>
        {fleche(64, 140)}
        {/* pipette jaugée */}
        <g transform="translate(102 10)"><line x1="0" y1="0" x2="0" y2="20" stroke="#64748b" strokeWidth="2.4" /><ellipse cx="0" cy="30" rx="5" ry="10" fill="#f1f7fd" stroke="#64748b" strokeWidth="1.6" /><line x1="0" y1="40" x2="0" y2="62" stroke="#64748b" strokeWidth="2.4" /><line x1="-4" y1="6" x2="4" y2="6" stroke="#dc2626" strokeWidth="1.6" /></g>
        <text x="102" y="92" textAnchor="middle" fontSize="12.5" fill="#334155">{pip} mL</text>
        {/* fiole jaugée */}
        <path d="M172 14 H184 V44 C204 52 210 66 210 78 C210 92 198 98 178 98 C158 98 146 92 146 78 C146 66 152 52 172 44 Z" fill="#f1f7fd" stroke="#64748b" strokeWidth="1.8" />
        <path d="M147 74 H209 C209 90 198 97 178 97 C158 97 147 90 147 74 Z" fill="#e2e8f0" />
        <line x1="169" y1="24" x2="187" y2="24" stroke="#dc2626" strokeWidth="1.8" />
        <text x="178" y="114" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#334155">Fiole {fio} mL</text>
        <text x="178" y="64" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0b4f94">× {String(Math.round(F * 10) / 10).replace('.', ',')}</text>
        {fleche(218, 262)}
        <text x="240" y="46" textAnchor="middle" fontSize="11.5" fill="#475569">verser</text>
      </>}
      {/* la boule */}
      <rect x={xB - 4} y="30" width="8" height="6" rx="1.5" fill="#d4a72c" />
      <circle cx={xB} cy="58" r="22" fill="#eef4fb" stroke="#64748b" strokeWidth="1.8" />
      {couleur && <path d={`M${xB - 21.2} 65 A22 22 0 0 0 ${xB + 21.2} 65 Z M${xB - 22} 58 H${xB + 22} V65 H${xB - 22} Z`} fill={couleur} className="sn-pop" />}
      <path d={`M${xB - 13} 52 A14 14 0 0 1 ${xB - 5} 43`} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <text x={xB} y="114" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#334155">Boule pH {cible}</text>
    </svg>);
}

// ---------------- Épreuve 1 : la guirlande des pH ----------------
const NOM_SOURCE = { acide: 'Acide S₀ (HCl, 0,10 mol/L)', base: 'Soude S₀′ (0,10 mol/L)', eau: 'Eau déminéralisée fraîche' };
const CORRECTION_BOULE = {
  1: 'Verser l’acide chlorhydrique S₀ tel quel : c = 0,10 mol/L, donc pH = 1.',
  3: 'Prélever 1 mL d’acide S₀ à la pipette jaugée et compléter à 100 mL (ou 2 mL dans 200 mL) : F = 100, le pH passe de 1 à 3.',
  5: 'Prélever 1 mL de la fiole de la boule pH 3 et compléter à 100 mL : F = 100, le pH passe de 3 à 5 (dilutions successives).',
  7: 'Eau déminéralisée fraîche, versée telle quelle : pH 7 (eau pure, qui n’a pas encore absorbé le CO₂ de l’air).',
  9: 'Prélever 1 mL de la fiole de la boule pH 11 et compléter à 100 mL : F = 100, le pH passe de 11 à 9 (dilutions successives).',
  11: 'Prélever 1 mL de soude S₀′ et compléter à 100 mL (ou 2 mL dans 200 mL) : F = 100, le pH passe de 13 à 11.',
  13: 'Verser la soude S₀′ telle quelle : c = 0,10 mol/L, donc pH = 13.',
};

function EchelleIndicateur() {
  const stops = Array.from({ length: 13 }, (_, i) => `${teinteIndicateur(i + 1)} ${(i / 12 * 100).toFixed(1)}%`).join(', ');
  return (
    <div aria-label="Teintes de l’indicateur universel, de pH 1 (rouge) à pH 13 (violet), en passant par le vert à pH 7" role="img" style={{ margin: '8px 0 4px' }}>
      <div style={{ height: 16, borderRadius: 8, background: `linear-gradient(90deg, ${stops})` }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: C.doux, fontWeight: 700, marginTop: 2 }}>{CIBLES.map(p => <span key={p}>{p}</span>)}</div>
      <div style={{ textAlign: 'center', fontSize: 12.5, color: C.doux }}>pH (teintes indicatives d’un indicateur universel)</div>
    </div>);
}

function Guirlande({ etat, maj }) {
  const premiere = CIBLES.find(p => !etat.boules[p]) ?? 1;
  const [cible, setCible] = useState(premiere);
  const [src, setSrc] = useState('acide');
  const [pip, setPip] = useState('direct');
  const [fio, setFio] = useState(100);
  const [res, setRes] = useState(null);
  const [rates, setRates] = useState(0);
  const autres = CIBLES.filter(p => p !== cible && etat.boules[p]);
  const solSource = src.startsWith('fiole') ? etat.boules[Number(src.slice(5))] : SOURCES[src];   // « fiole9 » : fiole de la boule pH 9
  const choisirCible = p => { setCible(p); setRes(null); setRates(0); };
  const preparer = () => {
    const r = preparerBoule(cible, solSource, pip, fio);
    setRes(r);
    if (r.ok) maj(e => ({ ...e, boules: { ...e.boules, [cible]: { type: r.sol.type, c: r.sol.c, pH: r.pH } } }));
    else setRates(n => n + 1);
  };
  const changer = f => v => { f(v); setRes(null); };
  const fait = CIBLES.filter(p => etat.boules[p]).length;
  return (
    <div>
      <p style={p0}>Chaque boule contient quelques gouttes d’<b>indicateur universel</b> : sa couleur dépend du pH. Remplis les 7 boules avec des solutions de pH 1, 3, 5, 7, 9, 11 et 13. Tu disposes d’<b>acide chlorhydrique S₀</b> à 0,10 mol/L (pH 1), de <b>soude S₀′</b> à 0,10 mol/L (pH 13), d’<b>eau déminéralisée fraîche</b> (pH 7), de pipettes jaugées et de fioles jaugées. Tu gardes la fiole de chaque boule réussie : elle peut resservir.</p>
      <EchelleIndicateur />
      <div style={{ fontSize: 14, color: C.doux, fontWeight: 700, marginTop: 10 }}>Choisis une boule : {fait} / 7 remplies</div>
      <div role="group" aria-label="Choisir la boule à remplir" style={{ display: 'flex', gap: 3, flexWrap: 'wrap', margin: '6px 0 10px', justifyContent: 'space-between', maxWidth: 380 }}>
        {CIBLES.map(p => {
          const b = etat.boules[p];
          return <button key={p} type="button" className="sn-boule" aria-pressed={cible === p} aria-label={`Boule pH ${p}${b ? ', remplie' : ', vide'}`} onClick={() => choisirCible(p)} >{<MiniBoule couleur={b ? teinteIndicateur(b.pH) : null} num={p} />}</button>;
        })}
      </div>
      <section style={{ ...carte, background: '#f8fafc' }} aria-label={`Préparer la boule pH ${cible}`}>
        <div style={{ font: `800 18px ${TITRE}`, color: C.nuit }}>Boule pH {cible} {etat.boules[cible] && <span style={{ color: C.vert, fontSize: 15 }}>· remplie ✓</span>}</div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', marginTop: 8 }}>
          <label style={{ fontSize: 14, fontWeight: 700, color: C.doux }}>Je prélève dans
            <select className="sn-select" value={src} onChange={e => changer(setSrc)(e.target.value)}>
              {Object.keys(SOURCES).map(k => <option key={k} value={k}>{NOM_SOURCE[k]}</option>)}
              {autres.map(p => <option key={p} value={`fiole${p}`}>{`Fiole boule pH ${p} (${etat.boules[p].type === 'eau' ? 'eau' : `${fmtC(etat.boules[p].c)} mol/L`})`}</option>)}
            </select>
          </label>
          {src !== 'eau' && <label style={{ fontSize: 14, fontWeight: 700, color: C.doux }}>Prélèvement
            <select className="sn-select" value={pip} onChange={e => changer(setPip)(e.target.value === 'direct' ? 'direct' : Number(e.target.value))}>
              <option value="direct">Sans diluer</option>
              {PIPETTES.map(v => <option key={v} value={v}>{`Pipette jaugée ${v} mL`}</option>)}
            </select>
          </label>}
          {src !== 'eau' && pip !== 'direct' && <label style={{ fontSize: 14, fontWeight: 700, color: C.doux }}>Je complète au trait d’une
            <select className="sn-select" value={fio} onChange={e => changer(setFio)(Number(e.target.value))}>
              {FIOLES.map(v => <option key={v} value={v}>{`Fiole jaugée ${v} mL`}</option>)}
            </select>
          </label>}
        </div>
        <div className="sans-zoom"><Geste src={src} pip={pip} fio={fio} cible={cible} couleur={res?.sol ? teinteIndicateur(res.pH) : null} /></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}>
          <button type="button" className="sn-grand" onClick={preparer}>Préparer et verser dans la boule</button>
          {res?.sol && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14.5, color: C.doux }}><span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: '50%', background: teinteIndicateur(res.pH), border: '1.5px solid #94a3b8' }} />pH obtenu : <b style={{ color: C.texte }}>{fr(res.pH)}</b></span>}
        </div>
        <Retour ok={res?.ok}>{res?.msg}</Retour>
        <Aide montrerCorrection={rates > 0}
          indice={<>Facteur de dilution : F = <Frac haut="V(fiole)" bas="V(pipette)" />. Pour un acide fort, diluer 10 fois fait <b>monter</b> le pH de 1 ; diluer 100 fois, de 2. Pour une base forte, le pH <b>baisse</b> d’autant. On ne dépasse jamais pH 7 en diluant.</>}
          correction={CORRECTION_BOULE[cible]} />
      </section>
    </div>);
}

// ---------------- Épreuve 2 : Briggs-Rauscher ----------------
const TACHES_BR = [
  { cle: 'A', titre: 'Solution A : diluer l’eau oxygénée', unite: 'mL', question: 'Quel volume d’eau oxygénée commerciale prélever ?',
    donnees: <>Eau oxygénée commerciale à 30 % : <N>c<sub>0</sub> = {fr(C_H2O2_COMM)} mol/L</N>. On veut <N>V<sub>A</sub> = {fr(BR.A.V)} mL</N> de solution A à <N>c<sub>A</sub> = {fr(BR.A.c)} mol/L</N>.</>,
    indice: <>Pendant une dilution, la quantité de matière d’eau oxygénée se conserve : c<sub>0</sub> × V<sub>0</sub> = c<sub>A</sub> × V<sub>A</sub>.</>,
    correction: <>V<sub>0</sub> = <Frac haut={<>c<sub>A</sub> × V<sub>A</sub></>} bas={<>c<sub>0</sub></>} /> = <Frac haut={`${fr(BR.A.c)} × ${fr(BR.A.V)}`} bas={fr(C_H2O2_COMM)} /> ≈ 41 mL.</> },
  { cle: 'B', titre: 'Solution B : dissoudre l’iodate de potassium', unite: 'g', question: 'Quelle masse d’iodate de potassium peser ?',
    donnees: <>On veut <N>V = {fr(BR.B.V)} mL</N> de solution d’iodate de potassium KIO<sub>3</sub> à <N>c = 0,20 mol/L</N> (l’acide sulfurique y est déjà). <N>M(KIO<sub>3</sub>) = {fr(M_KIO3)} g/mol</N>.</>,
    indice: <>D’abord la quantité de matière n = c × V (V en litres), puis la masse m = n × M.</>,
    correction: <>n = 0,20 × 0,1000 = 0,020 mol, puis m = 0,020 × {fr(M_KIO3)} ≈ 4,3 g.</> },
  { cle: 'C', titre: 'Solution C : dissoudre l’acide malonique', unite: 'g', question: 'Quelle masse d’acide malonique peser ?',
    donnees: <>On veut <N>V = {fr(BR.C.V)} mL</N> de solution d’acide malonique CH<sub>2</sub>(COOH)<sub>2</sub> à <N>c = 0,15 mol/L</N> (le sulfate de manganèse(II) et l’amidon y sont déjà). <N>M = {fr(M_MALO)} g/mol</N>.</>,
    indice: <>D’abord la quantité de matière n = c × V (V en litres), puis la masse m = n × M.</>,
    correction: <>n = 0,15 × 0,1000 = 0,015 mol, puis m = 0,015 × {fr(M_MALO)} ≈ 1,6 g.</> },
];

function TacheBR({ t, etat, maj }) {
  const [saisie, setSaisie] = useState(''), [res, setRes] = useState(null), [rates, setRates] = useState(0);
  const [volOk, setVolOk] = useState(false), [verre, setVerre] = useState(''), [resV, setResV] = useState(null), [ratesV, setRatesV] = useState(0);
  const avecVerre = t.cle === 'A';   // solution A : après le calcul du volume, on choisit la verrerie du prélèvement
  const ok = !!etat.br[t.cle]?.ok;
  const valider = () => maj(e => ({ ...e, br: { ...e.br, [t.cle]: { ok: true } } }));
  const verifier = () => {
    const r = verifierBR(t.cle, saisie); setRes(r);
    if (!r.ok) { setRates(n => n + 1); return; }
    if (avecVerre) setVolOk(true); else valider();
  };
  const choisirVerre = id => {
    setVerre(id); const r = verifierVerreA(id); setResV(r);
    if (r.ok) valider(); else setRatesV(n => n + 1);
  };
  const attenteVerre = avecVerre && volOk && !ok;
  return (
    <section style={{ ...carte, background: '#f8fafc' }} aria-label={t.titre}>
      <div style={{ font: `800 17px ${TITRE}`, color: C.nuit }}>{t.titre} {ok && <span style={{ color: C.vert, fontSize: 15 }}>· prête ✓</span>}</div>
      <p style={p0}>{t.donnees}</p>
      {!ok && !attenteVerre && <>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 15, fontWeight: 700 }}>{t.question}
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><input className="sn-saisie" inputMode="decimal" value={saisie} onChange={e => { setSaisie(e.target.value); setRes(null); }} onKeyDown={e => { if (e.key === 'Enter') verifier(); }} aria-label={`${t.question} (en ${t.unite})`} /> {t.unite}</span>
        </label>
        <div style={{ marginTop: 8 }}><button type="button" className="sn-btn" onClick={verifier}>Vérifier</button></div>
      </>}
      {attenteVerre && <>
        <Retour ok>{res?.msg}</Retour>
        <label style={{ display: 'block', fontSize: 15, fontWeight: 700, marginTop: 8 }}>Avec quelle verrerie prélèves-tu ce volume d’eau oxygénée ?
          <select className="sn-select" value={verre} onChange={e => choisirVerre(e.target.value)} aria-label="Verrerie pour prélever l’eau oxygénée" style={{ marginTop: 4, maxWidth: 420 }}>
            <option value="">— choisis une verrerie —</option>
            {VERRES_A.map(v => <option key={v.id} value={v.id}>{v.nom}</option>)}
          </select>
        </label>
      </>}
      {!attenteVerre && !(avecVerre && ok) && <Retour ok={res?.ok}>{res?.msg}</Retour>}
      {attenteVerre ? <Retour ok={resV?.ok}>{resV?.msg}</Retour> : ok && resV?.ok && <Retour ok>{resV.msg}</Retour>}
      {!ok && <Aide indice={attenteVerre ? <>Une pipette jaugée ne prélève qu’un seul volume (celui de son trait). Pour un volume quelconque, il faut une verrerie graduée, et plus la graduation est fine, plus la mesure est précise.</> : t.indice} correction={attenteVerre ? <>L’éprouvette graduée de 50 mL : ses graduations (1 mL) permettent de mesurer 40,8 mL à mieux que 1 mL près.</> : t.correction} montrerCorrection={attenteVerre ? ratesV > 0 : rates > 0} />}
    </section>);
}

function BoulesMagiques({ etat, maj }) {
  const pretes = TACHES_BR.every(t => etat.br[t.cle]?.ok);
  return (
    <div>
      <p style={p0}>Les trois grosses boules accueilleront la <b>réaction oscillante de Briggs-Rauscher</b> : quand on mélange trois solutions A, B et C, le mélange passe d’incolore à ambre, puis brusquement au bleu nuit, redevient incolore… et recommence une dizaine de fois. Prépare 100,0 mL de chaque solution.</p>
      <p style={{ ...p0, fontSize: 14, color: C.doux }}>Bilan simplifié : <N>IO<sub>3</sub><sup>−</sup> + 2 H<sub>2</sub>O<sub>2</sub> + CH<sub>2</sub>(COOH)<sub>2</sub> + H<sup>+</sup></N> <N>→ ICH(COOH)<sub>2</sub> + 2 O<sub>2</sub> + 3 H<sub>2</sub>O.</N> Le bleu vient du diiode piégé par l’amidon ; les ions manganèse(II) servent de catalyseur.</p>
      <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>{TACHES_BR.map(t => <TacheBR key={t.cle} t={t} etat={etat} maj={maj} />)}</div>
      <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        {!etat.brVerse && <button type="button" className="sn-grand" disabled={!pretes} onClick={() => maj(e => ({ ...e, brVerse: true }))}>Verser A, B et C dans les trois boules</button>}
        {!pretes && <span style={{ fontSize: 14, color: C.doux }}>Prépare d’abord les trois solutions.</span>}
        {etat.brVerse && <Retour ok>Les boules oscillent : incolore → ambre → bleu nuit → incolore… (animation accélérée : en vrai, une période dure une quinzaine de secondes et l’oscillation quelques minutes).</Retour>}
      </div>
    </div>);
}

// ---------------- Épreuve 3 : l'étoile Arduino ----------------
function SchemaArduino() {
  const broches = [13, 12, 11, 10, 9, 8, 7, 6];
  return (
    <svg viewBox="0 0 420 190" width="100%" style={{ maxWidth: 420, display: 'block', margin: '6px auto' }} role="img" aria-label={`Montage : la DEL de l’étoile est reliée à la broche numérique ${BROCHE_ETOILE} de la carte Arduino, en série avec une résistance de 220 ohms, puis à la masse GND.`}>
      <rect x="10" y="40" width="210" height="130" rx="10" fill="#0e7490" stroke="#155e75" strokeWidth="2" />
      <text x="115" y="125" textAnchor="middle" fontSize="20" fontWeight="800" fill="#e0f2fe">ARDUINO</text>
      <rect x="22" y="48" width="186" height="26" rx="4" fill="#164e63" />
      {broches.map((b, i) => (
        <g key={b}>
          <rect x={30 + i * 22} y="54" width="12" height="12" rx="2" fill={b === BROCHE_ETOILE ? '#facc15' : '#0f172a'} />
          <text x={36 + i * 22} y="90" textAnchor="middle" fontSize="14" fontWeight="700" fill="#e0f2fe">{b}</text>
        </g>))}
      <rect x="196" y="140" width="16" height="12" rx="2" fill="#0f172a" /><text x="186" y="161" textAnchor="end" fontSize="15" fontWeight="700" fill="#e0f2fe">GND</text>
      {/* fil broche 8 → résistance → DEL (étoile) → GND */}
      <path d={`M${36 + 5 * 22} 54 V22 H318`} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" />
      <rect x="250" y="14" width="34" height="16" rx="5" fill="#e7d3a8" stroke="#a16207" strokeWidth="1.5" />
      <text x="267" y="48" textAnchor="middle" fontSize="15" fill="#334155">220 Ω</text>
      <polygon points="330,4 335,17 349,17 338,25 342,38 330,30 318,38 322,25 311,17 325,17" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
      <text x="336" y="62" textAnchor="middle" fontSize="15" fontWeight="700" fill="#334155">DEL de l’étoile</text>
      <path d="M344 22 H406 V146 H212" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
    </svg>);
}

function EtoileArduino({ etat, maj }) {
  const [v, setV] = useState(() => etat.etoile || { broche: '', d1: '', d2: '' });
  const [res, setRes] = useState(null), [rates, setRates] = useState(0);
  const champ = (k, label) => <input value={v[k]} inputMode="numeric" aria-label={label} onChange={e => { setV(o => ({ ...o, [k]: e.target.value })); setRes(null); }} />;
  const televerser = () => {
    const r = verifierEtoile(v); setRes(r);
    maj(e => ({ ...e, etoile: { ...v, ok: r.ok, allume: r.allume } }));
    if (!r.ok) setRates(n => n + 1);
  };
  const tropVite = res?.allume && res.f > F_MAX_ANIM;
  return (
    <div>
      <p style={p0}>L’étoile est une DEL branchée sur une carte Arduino (schéma ci-dessous). Consigne : elle doit <b>clignoter 2 fois par seconde</b>, en restant allumée aussi longtemps qu’éteinte. Complète les trois cases du programme, puis téléverse-le.</p>
      <div style={{ position: 'relative' }}><SchemaArduino /></div>
      <div className="sn-code" aria-label="Programme Arduino à compléter">
        <span className="k">const int</span> ETOILE = {champ('broche', 'Numéro de la broche de l’étoile')};<span className="c">  // broche</span>{'\n\n'}
        <span className="k">void</span> setup() {'{'}{'\n'}
        {'  '}pinMode(ETOILE, OUTPUT);{'\n'}
        {'}'}{'\n\n'}
        <span className="k">void</span> loop() {'{'}{'\n'}
        {'  '}digitalWrite(ETOILE, <span className="n">HIGH</span>);<span className="c">  // allume</span>{'\n'}
        {'  '}delay({champ('d1', 'Durée allumée, en millisecondes')});<span className="c">  // en ms</span>{'\n'}
        {'  '}digitalWrite(ETOILE, <span className="n">LOW</span>);<span className="c">   // éteint</span>{'\n'}
        {'  '}delay({champ('d2', 'Durée éteinte, en millisecondes')});<span className="c">  // en ms</span>{'\n'}
        {'}'}
      </div>
      <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="sn-grand" onClick={televerser}>Téléverser dans la carte</button>
      </div>
      <Retour ok={res?.ok}>{res?.msg}</Retour>
      {tropVite && <p style={{ ...p0, fontSize: 14, color: C.doux }}>Par prudence (personnes sensibles aux lumières clignotantes), l’animation ne clignote jamais plus de 3 fois par seconde : l’étoile reste allumée à l’écran.</p>}
      {!res?.ok && !etat.etoile?.ok && <Aide montrerCorrection={rates > 0}
        indice={<>La période est T = <Frac haut="1" bas="f" />. Une période = une durée allumée + une durée éteinte. delay() compte en millisecondes : 1 s = 1000 ms.</>}
        correction={<>T = <Frac haut="1" bas="2 Hz" /> = 0,5 s = 500 ms, partagée en deux durées égales : delay(250) puis delay(250). L’étoile est sur la broche {BROCHE_ETOILE}.</>} />}
    </div>);
}

// ---------------- Page ----------------
export function SimulationSapinNoel() {
  const [vit] = useState(vitrine);
  const [etat, setEtat] = useState(() => (vit ? ETAT_VITRINE : lire()));
  const [onglet, setOnglet] = useState(1);
  const [fete, setFete] = useState(true);
  const corps = useRef(null), halo = useRef(null);
  const [refs] = useState(() => ({ corps, halo }));
  const maj = f => setEtat(e => { const n = f(e); if (!vit) ecrire(n); return n; });
  const e1 = CIBLES.every(p => etat.boules[p]), e2 = !!etat.brVerse, e3 = !!etat.etoile?.ok;
  const fini = e1 && e2 && e3;
  const d1 = Number(etat.etoile?.d1), d2 = Number(etat.etoile?.d2);
  useClignotement(refs, !!(etat.etoile?.allume || e3), d1, d2);
  const recommencer = () => { if (window.confirm('Tout recommencer ? Le sapin sera éteint.')) { setEtat(VIDE); ecrire(VIDE); setOnglet(1); } };
  const nB = CIBLES.filter(p => etat.boules[p]).length, nBR = ['A', 'B', 'C'].filter(k => etat.br[k]?.ok).length;
  const ONGLETS = [[1, 'La guirlande', e1, 'drops', `${nB} / 7`], [2, 'Les boules', e2, 'flask', e2 ? 'versées' : `${nBR} / 3`], [3, 'L’étoile', e3, 'star', e3 ? 'allumée' : etat.etoile?.allume ? 'à régler' : 'éteinte']];
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', color: C.texte, fontFamily: 'Inter, system-ui, sans-serif', textAlign: 'left' }}>
      <style>{STYLE}</style>
      <p style={{ margin: '0 0 12px', color: C.doux, fontSize: 15.5 }}>Allume le sapin en trois épreuves : dilutions, dissolutions et Arduino. Jeu de Noël pour le lycée.</p>
      <div className="sn-grille">
        <div className="sn-scene">
          <div style={{ position: 'relative', maxWidth: 400, margin: '0 auto' }}><Sapin etat={etat} etoileRef={refs} fete={fini && fete} /></div>
          {fini && (
            <div className="sn-pop" style={{ ...carte, marginTop: 10, textAlign: 'center', background: 'linear-gradient(160deg,#13305c,#0b1d3a)', color: '#fff', border: '2px solid #e9b949', boxShadow: '0 10px 30px rgba(11,29,58,.3)' }}>
              <div style={{ font: `800 26px ${TITRE}`, color: '#fde68a', letterSpacing: '.01em' }}>✨ Joyeux Noël ! ✨</div>
              <div style={{ fontSize: 15, marginTop: 6, lineHeight: 1.5 }}>Ton sapin est allumé : guirlande des pH, boules oscillantes et étoile programmée. La guirlande lumineuse s’est allumée aussi.</div>
              <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center', marginTop: 10, fontSize: 14.5 }}><input type="checkbox" checked={fete} onChange={ev => setFete(ev.target.checked)} style={{ width: 20, height: 20 }} /> Neige et lumières</label>
            </div>)}
        </div>
        <div>
          <div className="sn-onglets" role="group" aria-label="Épreuves">
            {ONGLETS.map(([n, nom, ok, ic, etatTxt]) => (
              <button key={n} type="button" className="sn-onglet" aria-pressed={onglet === n} onClick={() => setOnglet(n)}>
                <span style={{ display: 'block', fontSize: 15 }}><Pic n={ic} /> {nom}</span>
                <span className="sn-etat" data-ok={ok ? '1' : '0'}>{ok ? '✓ ' : ''}{etatTxt}</span>
              </button>))}
          </div>
          <div style={{ ...carte, marginTop: 10 }}>
            {onglet === 1 && <Guirlande etat={etat} maj={maj} />}
            {onglet === 2 && <BoulesMagiques etat={etat} maj={maj} />}
            {onglet === 3 && <EtoileArduino etat={etat} maj={maj} />}
          </div>
          <details style={{ ...carte, marginTop: 10, padding: '8px 16px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Ce qui est vrai, ce qui est simplifié</summary>
            <ul style={{ margin: '6px 0 2px', paddingLeft: 20, fontSize: 14, color: C.doux, lineHeight: 1.55 }}>
              <li>Les pH sont calculés à 25 °C pour un acide fort (HCl) et une base forte (NaOH) entièrement dissociés, en tenant compte de l’autoprotolyse de l’eau. La verrerie jaugée est supposée exacte.</li>
              <li>L’eau est supposée pure, à pH 7 : c’est celle d’une eau déminéralisée <b>fraîche</b>, prélevée à la sortie de l’appareil. Une eau distillée laissée à l’air absorbe le dioxyde de carbone et devient légèrement acide (pH voisin de 5,6) : au laboratoire, les boules pH 7 et pH 9 seraient alors plus délicates à réussir.</li>
              <li>Les teintes de l’indicateur universel sont indicatives : elles varient d’un fabricant à l’autre. Quelques gouttes d’indicateur ne changent pas le pH.</li>
              <li>Briggs-Rauscher : concentrations de la recette publiée par le MIT (OpenCourseWare, « Chemistry behind the magic »). Le jeu exige la recette à ± 6 % ; en vrai, la réaction oscille aussi un peu en dehors. L’animation est accélérée.</li>
              <li>Sécurité : eau oxygénée à 30 %, acide sulfurique concentré, iodate (comburant), acide malonique (irritant), vapeurs de diiode. C’est une expérience de démonstration, réalisée par un professeur, sous hotte, avec lunettes et gants.</li>
              <li>Arduino : la DEL est protégée par une résistance en série. À l’écran, l’étoile ne clignote jamais plus de 3 fois par seconde.</li>
            </ul>
          </details>
          {!vit && <div style={{ marginTop: 10 }}><button type="button" className="sn-btn" onClick={recommencer}>Tout recommencer</button></div>}
        </div>
      </div>
    </div>);
}
