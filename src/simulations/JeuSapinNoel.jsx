import { useState, useEffect, useRef } from "react";
import { SOURCES, PIPETTES, FIOLES, CIBLES, preparerBoule, teinteIndicateur, fr, fmtC, BR, C_H2O2_COMM, M_KIO3, M_MALO, verifierBR, verifierEtoile, BROCHE_ETOILE, F_MAX_ANIM } from "./sapinNoelModele";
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

// Positions sur le sapin (viewBox 400 × 470)
const POS = { 1: [176, 152], 3: [226, 166], 5: [150, 222], 7: [204, 238], 9: [258, 226], 11: [132, 298], 13: [268, 298] };
const POS_BR = [[150, 344], [200, 352], [250, 344]];
const ETOILE = (() => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5; p.push(`${(200 + r * Math.cos(a)).toFixed(1)},${(58 + r * Math.sin(a)).toFixed(1)}`); } return p.join(' '); })();
const FLOCONS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 97 + 13) % 400, r: 1.4 + (i % 4) * 0.7, d: 6 + (i % 5) * 1.6, del: -((i * 1.37) % 9) }));
const ETOILES_CIEL = [[30, 40], [78, 22], [120, 60], [330, 30], [365, 75], [300, 110], [52, 120], [355, 160], [24, 200], [380, 230]];

// Guirlande : courbe qui pend entre deux boules successives
const guirlande = () => {
  const ordre = CIBLES.map(p => POS[p]);
  let d = `M${ordre[0][0]} ${ordre[0][1]}`;
  for (let i = 1; i < ordre.length; i++) { const [x0, y0] = ordre[i - 1], [x1, y1] = ordre[i]; d += ` Q${(x0 + x1) / 2} ${Math.max(y0, y1) + 22} ${x1} ${y1}`; }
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
.sn-onglet{min-height:56px;padding:6px 8px;border-radius:14px;border:1.5px solid ${C.bord};background:#fff;color:#334155;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;line-height:1.25}
.sn-onglet[aria-pressed=true]{background:${C.nuit};color:#fff;border-color:${C.nuit}}
.sn-select{min-height:44px;width:100%;border-radius:12px;border:1.5px solid ${C.bord};padding:0 10px;font:600 15px Inter,system-ui,sans-serif;background:#fff;color:${C.texte}}
.sn-saisie{min-height:44px;width:7.5em;border-radius:12px;border:1.5px solid ${C.bord};padding:0 10px;font:700 16px Inter,system-ui,sans-serif}
.sn-boule{width:44px;height:44px;flex:none;border-radius:50%;border:2px solid #94a3b8;cursor:pointer;font:800 13px Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:0}
.sn-boule[aria-pressed=true]{outline:3px solid ${C.bleu};outline-offset:2px}
.sn-code{background:#0f172a;color:#e2e8f0;border-radius:14px;padding:12px 14px;font:500 clamp(12.5px,3.4vw,14.5px)/1.75 ui-monospace,Menlo,Consolas,monospace;overflow-x:auto;white-space:pre}
.sn-code input{width:4.6em;min-height:34px;border-radius:8px;border:2px solid ${C.or};background:#1e293b;color:#fde68a;font:700 15px ui-monospace,Menlo,Consolas,monospace;text-align:center}
.sn-code .k{color:#7dd3fc}.sn-code .c{color:#94a3b8}.sn-code .n{color:#fca5a5}
@keyframes sn-br{0%{fill:#eef2f7}38%{fill:#f6d28a}46%{fill:#e0a030}50%{fill:#1c2566}82%{fill:#26307a}94%{fill:#eef2f7}100%{fill:#eef2f7}}
.sn-br-on{animation:sn-br 3.6s linear infinite}
@keyframes sn-scint{0%,100%{opacity:.55}50%{opacity:1}}
.sn-scint{animation:sn-scint 2.4s ease-in-out infinite}
@keyframes sn-neige{from{transform:translateY(-20px)}to{transform:translateY(490px)}}
.sn-flocon{animation:sn-neige linear infinite}
@keyframes sn-pop{0%{transform:scale(.96);opacity:0}100%{transform:none;opacity:1}}
.sn-pop{animation:sn-pop .3s ease-out}
@media (prefers-reduced-motion:reduce){.sn-br-on,.sn-scint,.sn-flocon,.sn-pop{animation:none}.sn-flocon{display:none}}
`;
const carte = { background: C.panneau, border: `1px solid ${C.bord}`, borderRadius: 20, padding: '12px 16px' };
const N = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;   // « c = 0,20 mol/L » jamais coupé
const p0 = { margin: '6px 0', fontSize: 15, lineHeight: 1.55 };

// ---------------- Le sapin (SVG) ----------------
function Sapin({ etat, etoileRef, fete }) {
  const nbBoules = CIBLES.filter(p => etat.boules[p]).length;
  const brOn = !!etat.brVerse, etoileOn = !!(etat.etoile?.ok || etat.etoile?.allume);   // allumée dès que la broche est la bonne (même si le rythme n'est pas encore le bon)
  const label = `Sapin de Noël : ${nbBoules} boules de la guirlande sur 7 remplies${brOn ? ', les trois grosses boules clignotent (incolore, ambre, bleu nuit)' : ''}${etoileOn ? ', l’étoile clignote' : ', étoile éteinte'}.`;
  return (
    <svg viewBox="0 0 400 470" width="100%" className="sn-svg-sapin" style={{ display: 'block', margin: '0 auto', borderRadius: 22 }} role="img" aria-label={label}>
      <defs>
        <linearGradient id="sn-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081631" /><stop offset=".7" stopColor="#14325e" /><stop offset="1" stopColor="#1f4778" /></linearGradient>
        <linearGradient id="sn-vert" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2f9e5b" /><stop offset=".55" stopColor="#1b7343" /><stop offset="1" stopColor="#0f4f2e" /></linearGradient>
        <radialGradient id="sn-verre" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#ffffff" stopOpacity=".55" /><stop offset=".6" stopColor="#dbeafe" stopOpacity=".18" /><stop offset="1" stopColor="#93c5fd" stopOpacity=".12" /></radialGradient>
        <radialGradient id="sn-halo"><stop offset="0" stopColor="#fde68a" stopOpacity=".85" /><stop offset="1" stopColor="#fde68a" stopOpacity="0" /></radialGradient>
        <filter id="sn-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2" result="f" /><feMerge><feMergeNode in="f" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect x="0" y="0" width="400" height="470" fill="url(#sn-ciel)" />
      {ETOILES_CIEL.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.3 : 1.9} fill="#e2e8f0" className="sn-scint" style={{ animationDelay: `${-i * 0.7}s` }} />)}
      <ellipse cx="200" cy="452" rx="240" ry="46" fill="#e8eef6" /><ellipse cx="200" cy="446" rx="200" ry="30" fill="#f8fafc" />
      {/* tronc et cadeaux */}
      <rect x="184" y="356" width="32" height="56" rx="4" fill="#6b4226" /><rect x="184" y="356" width="10" height="56" fill="#7c4f2e" />
      <g><rect x="104" y="392" width="50" height="38" rx="4" fill="#b91c1c" /><rect x="125" y="392" width="8" height="38" fill="#facc15" /><rect x="104" y="406" width="50" height="7" fill="#facc15" /><path d="M129 392 C118 380 112 388 129 392 C140 380 146 388 129 392" fill="none" stroke="#facc15" strokeWidth="3" /></g>
      <g><rect x="240" y="398" width="58" height="34" rx="4" fill="#1d4ed8" /><rect x="265" y="398" width="8" height="34" fill="#e2e8f0" /><rect x="240" y="410" width="58" height="7" fill="#e2e8f0" /></g>
      <g><rect x="300" y="412" width="30" height="24" rx="3" fill="#15803d" /><rect x="312" y="412" width="6" height="24" fill="#fca5a5" /></g>
      {/* trois étages du sapin, neige sur les branches */}
      {[['M200 196 L330 352 Q200 378 70 352 Z', 'M72 350 Q200 374 328 350'], ['M200 128 L302 262 Q200 286 98 262 Z', 'M100 260 Q200 282 300 260'], ['M200 74 L264 178 Q200 196 136 178 Z', 'M138 176 Q200 192 262 176']].map(([d, n], i) => (
        <g key={i}><path d={d} fill="url(#sn-vert)" stroke="#0b3d23" strokeWidth="2" strokeLinejoin="round" /><path d={n} fill="none" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" opacity=".9" /></g>))}
      {/* guirlande (fil doré) */}
      <path d={D_GUIRLANDE} fill="none" stroke="#e9c46a" strokeWidth="2.2" opacity=".9" />
      {CIBLES.map(p => {
        const [x, y] = POS[p], b = etat.boules[p], coul = b ? teinteIndicateur(b.pH) : null;
        return (
          <g key={p}>
            <rect x={x - 4} y={y - 19} width="8" height="6" rx="1.5" fill="#d4a72c" />
            {coul && <circle cx={x} cy={y} r="19" fill={coul} opacity=".35" filter="url(#sn-glow)" className={fete ? 'sn-scint' : undefined} style={{ animationDelay: `${-p * 0.3}s` }} />}
            <circle cx={x} cy={y} r="14" fill={coul || 'url(#sn-verre)'} stroke={coul ? 'rgba(255,255,255,.7)' : '#cbd5e1'} strokeWidth="1.5" />
            <ellipse cx={x - 5} cy={y - 6} rx="3.2" ry="2" fill="#fff" opacity=".7" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={coul ? '#fff' : '#e2e8f0'} stroke={coul ? 'rgba(0,0,0,.55)' : '#0b3d23'} strokeWidth="2.6" style={{ paintOrder: 'stroke' }}>{p}</text>
          </g>);
      })}
      {/* les trois grosses boules de Briggs-Rauscher */}
      {POS_BR.map(([x, y], i) => (
        <g key={i}>
          <line x1={x} y1={y - 30} x2={x} y2={y - 19} stroke="#e9c46a" strokeWidth="1.6" />
          <rect x={x - 5} y={y - 22} width="10" height="7" rx="2" fill="#d4a72c" />
          <circle cx={x} cy={y} r="16" fill={brOn ? '#eef2f7' : 'url(#sn-verre)'} stroke={brOn ? 'rgba(255,255,255,.8)' : '#cbd5e1'} strokeWidth="1.6" className={brOn ? 'sn-br-on' : undefined} style={brOn ? { animationDelay: `${-i * 1.2}s` } : undefined} />
          <ellipse cx={x - 5} cy={y - 6} rx="4.6" ry="3" fill="#fff" opacity=".75" />
        </g>))}
      {/* étoile */}
      {etoileOn && <circle cx="200" cy="58" r="46" fill="url(#sn-halo)" ref={etoileRef?.halo} />}
      <polygon points={ETOILE} fill={etoileOn ? '#facc15' : '#64748b'} stroke={etoileOn ? '#fff7cc' : '#94a3b8'} strokeWidth="2" strokeLinejoin="round" ref={etoileRef?.corps} filter={etoileOn ? 'url(#sn-glow)' : undefined} />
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

// ---------------- Épreuve 1 : la guirlande des pH ----------------
const NOM_SOURCE = { acide: 'Acide S₀ (HCl, 0,10 mol/L)', base: 'Soude S₀′ (0,10 mol/L)', eau: 'Eau distillée' };
const CORRECTION_BOULE = {
  1: 'Verser l’acide chlorhydrique S₀ tel quel : c = 0,10 mol/L, donc pH = 1.',
  3: 'Prélever 1 mL d’acide S₀ à la pipette jaugée et compléter à 100 mL (ou 2 mL dans 200 mL) : F = 100, le pH passe de 1 à 3.',
  5: 'Prélever 1 mL de la fiole de la boule pH 3 et compléter à 100 mL : F = 100, le pH passe de 3 à 5 (dilutions successives).',
  7: 'Eau distillée, versée telle quelle : pH 7 (eau supposée pure).',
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
      <p style={p0}>Chaque boule contient quelques gouttes d’<b>indicateur universel</b> : sa couleur dépend du pH. Remplis les 7 boules avec des solutions de pH 1, 3, 5, 7, 9, 11 et 13. Tu disposes d’<b>acide chlorhydrique S₀</b> à 0,10 mol/L (pH 1), de <b>soude S₀′</b> à 0,10 mol/L (pH 13), d’eau distillée, de pipettes jaugées et de fioles jaugées. Tu gardes la fiole de chaque boule réussie : elle peut resservir.</p>
      <EchelleIndicateur />
      <div style={{ fontSize: 14, color: C.doux, fontWeight: 700, marginTop: 10 }}>Choisis une boule : {fait} / 7 remplies</div>
      <div role="group" aria-label="Choisir la boule à remplir" style={{ display: 'flex', gap: 3, flexWrap: 'wrap', margin: '6px 0 10px', justifyContent: 'space-between', maxWidth: 380 }}>
        {CIBLES.map(p => {
          const b = etat.boules[p];
          return <button key={p} type="button" className="sn-boule" aria-pressed={cible === p} aria-label={`Boule pH ${p}${b ? ', remplie' : ', vide'}`} onClick={() => choisirCible(p)} style={{ background: b ? teinteIndicateur(b.pH) : '#f1f5f9', color: b ? '#fff' : '#334155', textShadow: b ? '0 0 3px #000' : 'none' }}>{b ? '✓' : p}</button>;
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
  const ok = !!etat.br[t.cle]?.ok;
  const verifier = () => {
    const r = verifierBR(t.cle, saisie); setRes(r);
    if (r.ok) maj(e => ({ ...e, br: { ...e.br, [t.cle]: { ok: true } } })); else setRates(n => n + 1);
  };
  return (
    <section style={{ ...carte, background: '#f8fafc' }} aria-label={t.titre}>
      <div style={{ font: `800 17px ${TITRE}`, color: C.nuit }}>{t.titre} {ok && <span style={{ color: C.vert, fontSize: 15 }}>· prête ✓</span>}</div>
      <p style={p0}>{t.donnees}</p>
      {!ok && <>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 15, fontWeight: 700 }}>{t.question}
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><input className="sn-saisie" inputMode="decimal" value={saisie} onChange={e => { setSaisie(e.target.value); setRes(null); }} onKeyDown={e => { if (e.key === 'Enter') verifier(); }} aria-label={`${t.question} (en ${t.unite})`} /> {t.unite}</span>
        </label>
        <div style={{ marginTop: 8 }}><button type="button" className="sn-btn" onClick={verifier}>Vérifier</button></div>
      </>}
      <Retour ok={res?.ok}>{res?.msg}</Retour>
      {!ok && <Aide indice={t.indice} correction={t.correction} montrerCorrection={rates > 0} />}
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
          <text x={36 + i * 22} y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e0f2fe">{b}</text>
        </g>))}
      <rect x="196" y="140" width="16" height="12" rx="2" fill="#0f172a" /><text x="186" y="160" textAnchor="end" fontSize="13" fontWeight="700" fill="#e0f2fe">GND</text>
      {/* fil broche 8 → résistance → DEL (étoile) → GND */}
      <path d={`M${36 + 5 * 22} 54 V22 H318`} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" />
      <rect x="250" y="14" width="34" height="16" rx="5" fill="#e7d3a8" stroke="#a16207" strokeWidth="1.5" />
      <text x="267" y="44" textAnchor="middle" fontSize="12.5" fill="#334155">220 Ω</text>
      <polygon points="330,4 335,17 349,17 338,25 342,38 330,30 318,38 322,25 311,17 325,17" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
      <text x="330" y="56" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#334155">DEL de l’étoile</text>
      <path d="M344 22 H380 V146 H212" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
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
      <SchemaArduino />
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
  const ONGLETS = [[1, 'La guirlande', e1], [2, 'Les boules qui clignotent', e2], [3, 'L’étoile', e3]];
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', color: C.texte, fontFamily: 'Inter, system-ui, sans-serif', textAlign: 'left' }}>
      <style>{STYLE}</style>
      <p style={{ margin: '0 0 12px', color: C.doux, fontSize: 15.5 }}>Allume le sapin en trois épreuves : dilutions, dissolutions et Arduino. Jeu de Noël pour le lycée.</p>
      <div className="sn-grille">
        <div className="sn-scene">
          <Sapin etat={etat} etoileRef={refs} fete={fini && fete} />
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 8, fontSize: 14, fontWeight: 700, color: C.doux, flexWrap: 'wrap' }}>
            {ONGLETS.map(([n, nom, ok]) => <span key={n} style={{ color: ok ? C.vert : C.doux }}>{ok ? '✓' : '○'} {nom}</span>)}
          </div>
          {fini && (
            <div className="sn-pop" style={{ ...carte, marginTop: 10, textAlign: 'center', background: C.nuit, color: '#fff', border: 'none' }}>
              <div style={{ font: `800 22px ${TITRE}`, color: '#fde68a' }}>Joyeux Noël !</div>
              <div style={{ fontSize: 15, marginTop: 4 }}>Ton sapin est allumé : guirlande des pH, boules oscillantes et étoile programmée.</div>
              <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center', marginTop: 8, fontSize: 14.5 }}><input type="checkbox" checked={fete} onChange={ev => setFete(ev.target.checked)} style={{ width: 20, height: 20 }} /> Neige</label>
            </div>)}
        </div>
        <div>
          <div className="sn-onglets" role="group" aria-label="Épreuves">
            {ONGLETS.map(([n, nom, ok]) => <button key={n} type="button" className="sn-onglet" aria-pressed={onglet === n} onClick={() => setOnglet(n)}>{n}. {nom}{ok ? ' ✓' : ''}</button>)}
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
              <li>L’eau distillée est supposée pure (pH 7). En vrai, le dioxyde de carbone de l’air la rend légèrement acide (pH voisin de 5,6) : les boules pH 7 et pH 9 seraient délicates à réussir au laboratoire.</li>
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
