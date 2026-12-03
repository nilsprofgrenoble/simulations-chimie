// Scène animée de la simulation 362 : un poste de travail (opérateur, hotte, plaque chauffante, flacon) dont l’état vient de protocoleModele.js.
// Les pictogrammes sont les fichiers officiels (voir EtiquetteSchemas.jsx). Toutes les animations sont coupées si l’élève réduit les animations.
import { PicSvg, Picto } from "./EtiquetteSchemas";
import { KIT } from "../commun";
import * as M from "./protocoleModele";
import { PRODUITS, HTXT, PTXT } from "./etiquetteModele";

const POS_X = { hotte: 258, loin: 330, pres: 548 };   // abscisse de l’opérateur selon la place du flacon
const FLACON_X = { hotte: 118, loin: 270, pres: 500 };
const COUL = { acetone: '#bae6fd', cyclohexane: '#e2e8f0', methanol: '#c7d2fe', dcm: '#e2e8f0', hcl: '#fef08a', ethac: '#fde68a', kmno4: '#7e22ce', citrique: '#f8fafc' };
const ROUGE = '#dc2626', ORANGE = '#f59e0b';

const CSS = `
.pr-svg { display: block; width: 100%; max-width: 720px; margin: 0 auto; touch-action: manipulation; }
.pr-op { transition: transform 0.7s ease; }
.pr-sash { transition: transform 0.6s ease; }
.pr-zone { cursor: pointer; outline: none; }
.pr-zone:focus-visible rect.pr-hit { stroke: #1d4ed8; stroke-width: 3; }
.pr-zone:hover rect.pr-hit { fill: rgba(245, 158, 11, 0.12); }
@media (prefers-reduced-motion: no-preference) {
  .pr-chaud { animation: pr-onde 1.6s ease-in-out infinite; }
  .pr-aspire { animation: pr-asp 1.8s linear infinite; }
  .pr-vap { animation: pr-vap 3.4s ease-out infinite; }
  .pr-verse { animation: pr-verse 1.8s ease-in-out 1; transform-box: fill-box; transform-origin: 50% 60%; }
  .pr-filet { animation: pr-filet 1.8s ease-in-out 1; }
  .pr-queue { animation: pr-queue 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: 0% 0%; }
  .pr-alerte { animation: pr-pulse 1s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 50%; }
  .pr-goutte { animation: pr-goutte 1.6s ease-in 0.9s 2 both; }
  .pr-focus { animation: pr-clign 1.2s ease-in-out infinite; }
}
@keyframes pr-onde { 0% { transform: translateY(2px); opacity: 0; } 40% { opacity: 0.85; } 100% { transform: translateY(-16px); opacity: 0; } }
@keyframes pr-asp { 0% { transform: translateY(0); opacity: 0; } 30% { opacity: 0.9; } 100% { transform: translateY(-34px); opacity: 0; } }
@keyframes pr-vap { 0% { transform: translate(0, 0) scale(0.5); opacity: 0; } 15% { opacity: 0.8; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.5); opacity: 0; } }
@keyframes pr-verse { 0%, 12% { transform: rotate(0deg); } 35%, 70% { transform: rotate(var(--ang)) translateY(-6px); } 100% { transform: rotate(0deg); } }
@keyframes pr-filet { 0%, 28% { stroke-dashoffset: 40; opacity: 0; } 36% { opacity: 1; } 68% { stroke-dashoffset: 0; opacity: 1; } 76%, 100% { opacity: 0; } }
@keyframes pr-queue { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(7deg); } }
@keyframes pr-pulse { 0%, 100% { transform: scale(1); opacity: 0.95; } 50% { transform: scale(1.25); opacity: 0.55; } }
@keyframes pr-goutte { 0% { transform: translate(0, 0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)); opacity: 0; } }
@keyframes pr-clign { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.25; } }
`;

// Zones cliquables / mises en avant : [x, y, largeur, hauteur] dans le repère de la scène (l’opérateur est repéré par rapport à son centre : voir zoneOp)

function Flacon({ k }) {
  const solide = PRODUITS[k].etat === 'solide', c = COUL[k], g = PRODUITS[k].pictos[0];
  return (
    <g>
      <rect x="-17" y="-52" width="34" height="52" rx="6" fill={solide ? '#f1f5f9' : c} stroke="#475569" strokeWidth="2"/>
      {solide && <rect x="-15" y="-28" width="30" height="26" rx="4" fill={c}/>}
      <rect x="-8" y="-64" width="16" height="13" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>
      <rect x="-10" y="-70" width="20" height="8" rx="3" fill="#334155"/>
      <rect x="-13" y="-46" width="26" height="30" rx="3" fill="#fff" stroke="#94a3b8"/>
      <PicSvg g={g} x={-11} y={-44} s={26}/>
    </g>);
}

// ---------- l’opérateur, dessiné autour de x = 0 ----------
function Operateur({ e, mainG }) {
  const peau = '#f2c6a0', gant = '#2563eb';
  const cheveux = e.cheveux;
  const main = (x, y) => <g><circle cx={x} cy={y} r="10" fill={e.gants ? gant : peau} stroke={e.gants ? '#1e3a8a' : '#c08a62'} strokeWidth="2"/>{e.gants && <rect x={x - 8} y={y - 17} width="16" height="9" rx="3" fill={gant} stroke="#1e3a8a" strokeWidth="1.5"/>}</g>;
  return (
    <g>
      {/* jambes et chaussures (visibles sous la paillasse) */}
      <rect x="-24" y="246" width="18" height="70" fill="#334155"/><rect x="6" y="246" width="18" height="70" fill="#334155"/>
      {e.chaussures
        ? <g fill="#1f2937"><rect x="-32" y="312" width="30" height="16" rx="6"/><rect x="2" y="312" width="30" height="16" rx="6"/></g>
        : <g><rect x="-30" y="322" width="28" height="5" rx="2" fill="#92400e"/><rect x="2" y="322" width="28" height="5" rx="2" fill="#92400e"/>
            {[-26, -19, -12].map(x => <circle key={x} cx={x} cy="317" r="3.2" fill={peau}/>)}{[6, 13, 20].map(x => <circle key={x} cx={x} cy="317" r="3.2" fill={peau}/>)}<rect x="-24" y="306" width="18" height="12" fill={peau}/><rect x="6" y="306" width="18" height="12" fill={peau}/></g>}
      {/* queue ou cheveux détachés, derrière la tête */}
      {cheveux
        ? <g className="pr-queue"><path d="M24 98 C 44 100 46 128 34 146 C 30 130 28 112 22 106 Z" fill="#7c2d12"/></g>
        : <g fill="#7c2d12"><path d="M-27 96 C -34 126 -32 160 -26 176 L -12 168 L -12 104 Z"/><path d="M27 96 C 34 126 32 160 26 176 L 12 168 L 12 104 Z"/></g>}
      {/* buste */}
      <rect x="-40" y="140" width="80" height="106" rx="14" fill="#60a5fa"/>
      {e.blouse
        ? <g><rect x="-40" y="140" width="80" height="106" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2"/><line x1="0" y1="150" x2="0" y2="244" stroke="#cbd5e1" strokeWidth="2"/>
            {[162, 184, 206, 228].map(y => <circle key={y} cx="0" cy={y} r="3" fill="#94a3b8"/>)}</g>
        : <g><path d="M-40 154 Q-40 140 -26 140 L-14 140 L-8 246 L-40 246 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2"/><path d="M40 154 Q40 140 26 140 L14 140 L8 246 L40 246 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2"/></g>}
      {/* cou et tête */}
      <rect x="-7" y="126" width="14" height="18" fill={peau}/>
      <ellipse cx="0" cy="106" rx="24" ry="26" fill={peau}/>
      <path d={cheveux ? 'M-26 104 C -28 78 -10 72 0 72 C 12 72 28 80 26 104 C 20 92 10 86 0 86 C -10 86 -20 92 -26 104 Z' : 'M-27 106 C -30 76 -10 70 0 70 C 12 70 30 78 27 106 C 20 90 10 84 0 84 C -10 84 -20 90 -27 106 Z'} fill="#7c2d12"/>
      <circle cx="-9" cy="108" r="2.6" fill="#111827"/><circle cx="9" cy="108" r="2.6" fill="#111827"/><path d="M-7 120 Q0 125 7 120" stroke="#9a3412" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {e.lunettes && <g><rect x="-21" y="99" width="42" height="17" rx="8" fill="rgba(186,230,253,0.55)" stroke="#0369a1" strokeWidth="2.6"/><line x1="-26" y1="106" x2="-21" y2="106" stroke="#0369a1" strokeWidth="2.6"/><line x1="21" y1="106" x2="26" y2="106" stroke="#0369a1" strokeWidth="2.6"/></g>}
      {/* bras */}
      <g stroke="#cbd5e1" strokeWidth="20" strokeLinecap="round"><line x1="-36" y1="156" x2={mainG[0]} y2={mainG[1] - 10}/><line x1="36" y1="156" x2="62" y2="218"/></g>
      <g stroke="#f8fafc" strokeWidth="16" strokeLinecap="round"><line x1="-36" y1="156" x2={mainG[0]} y2={mainG[1] - 10}/><line x1="36" y1="156" x2="62" y2="218"/></g>
      {main(mainG[0], mainG[1])}{main(62, 228)}
    </g>);
}

export function PosteScene({ k, e, onToggle, focus = [], essai = 0 }) {
  const cx = POS_X[e.place], fx = FLACON_X[e.place], baisse = e.fenetre === 'baissee';
  const mainG = e.place === 'hotte' ? [-86, 226] : [-60, 230];
  const c = essai > 0 ? M.consequences(k, e) : null;
  const zone = (id, label, x, y, w, h, action) => {
    const foc = focus.includes(id), act = onToggle && action;
    return (
      <g key={id} className={act ? 'pr-zone' : undefined} role={act ? 'button' : undefined} tabIndex={act ? 0 : undefined} aria-label={act ? label : undefined}
        onClick={act ? () => onToggle(id) : undefined} onKeyDown={act ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onToggle(id); } } : undefined}>
        <rect className="pr-hit" x={x} y={y} width={w} height={h} rx="8" fill="transparent"/>
        {foc && <rect className="pr-focus" x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="10" fill="none" stroke={ORANGE} strokeWidth="3.5" strokeDasharray="8 5"/>}
      </g>);
  };
  const vapExt = c && c.vapeursDangereuses;
  const sens = e.place === 'hotte' ? 1 : -1, bx = fx + 36 * sens;   // bécher à droite du flacon sous la hotte, à gauche ailleurs (loin de la plaque et de l’opérateur)
  const vapeurs = c && c.vapeurs ? [0, 1, 2, 3, 4].map(i => {
    const aspire = e.place === 'hotte' && baisse, vers = e.place === 'hotte' ? (baisse ? [0, -150] : [cx - bx - 8, -110]) : [cx - bx + (i - 2) * 9, -96 - i * 4];
    return <circle key={i} className="pr-vap" cx={bx + (i - 2) * 4} cy="204" r="8" fill={vapExt ? '#f97316' : aspire ? '#94a3b8' : '#cbd5e1'} opacity="0.7" style={{ '--dx': `${vers[0]}px`, '--dy': `${vers[1]}px`, animationDelay: `${1.0 + i * 0.5}s` }}/>;
  }) : null;
  return (
    <div>
      <style>{CSS}</style>
      <svg className="pr-svg" viewBox="0 0 640 350" role="img" aria-label={`Un poste de travail avec ${M.nomP(k).toLowerCase()} : l’opérateur, la hotte à gauche, la plaque chauffante à droite.`}>
        <defs>
          <radialGradient id="pr-lueur"><stop offset="0" stopColor="#fbbf24" stopOpacity="0.95"/><stop offset="1" stopColor="#f97316" stopOpacity="0"/></radialGradient>
          <linearGradient id="pr-mur" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#e2e8f0"/></linearGradient>
        </defs>
        <rect x="0" y="0" width="640" height="300" fill="url(#pr-mur)"/><rect x="0" y="300" width="640" height="50" fill="#cbd5e1"/><line x1="0" y1="300" x2="640" y2="300" stroke="#94a3b8"/>
        {/* hotte */}
        <rect x="20" y="40" width="172" height="208" rx="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/>
        <rect x="36" y="72" width="140" height="164" fill="#f8fafc" stroke="#94a3b8"/>
        <rect x="30" y="42" width="152" height="26" rx="4" fill="#94a3b8"/><text x="106" y="61" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">HOTTE</text>
        {baisse && [60, 100, 140].map((x, i) => <g key={x}><path className="pr-aspire" d={`M${x} 236 l6 -8 l6 8`} fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: `${i * 0.35}s` }}/></g>)}
        {/* paillasse */}
        <rect x="196" y="236" width="440" height="12" rx="3" fill="#94a3b8"/><rect x="196" y="236" width="440" height="4" fill="#cbd5e1"/>
        <rect x="204" y="248" width="10" height="82" fill="#64748b"/><rect x="618" y="248" width="10" height="82" fill="#64748b"/><rect x="20" y="236" width="172" height="12" fill="#94a3b8"/>
        {/* opérateur (derrière la paillasse) */}
        <g className="pr-op" style={{ transform: `translateX(${cx}px)` }}><Operateur e={e} mainG={mainG}/>
          {c && c.peau && <g>{[[-60, 230], [62, 228]].map(([x, y], i) => <g key={i}><circle className="pr-alerte" cx={x} cy={y} r="14" fill="none" stroke={ROUGE} strokeWidth="4"/><circle cx={x - 3} cy={y - 2} r="3" fill={ROUGE}/><circle cx={x + 4} cy={y + 3} r="2.4" fill={ROUGE}/></g>)}</g>}
          {c && c.yeux && <g><circle className="pr-alerte" cx="-9" cy="108" r="11" fill="none" stroke={ROUGE} strokeWidth="3.5"/><circle className="pr-alerte" cx="9" cy="108" r="11" fill="none" stroke={ROUGE} strokeWidth="3.5"/></g>}
        </g>
        {/* verre de la hotte, devant le flacon */}
        <g transform={`translate(${fx} ${e.place === 'hotte' ? 232 : 236})`} style={{ transition: 'none' }}>
          <g className={essai > 0 ? 'pr-verse' : undefined} key={`fl-${essai}`} style={{ '--ang': `${64 * sens}deg` }}><Flacon k={k}/></g>
        </g>
        {/* bécher et filet */}
        <g transform={`translate(${bx} ${e.place === 'hotte' ? 232 : 236})`}><path d="M-13 -30 L-11 0 L11 0 L13 -30" fill="rgba(186,230,253,0.4)" stroke="#475569" strokeWidth="2"/>
          {essai > 0 && <path key={`fi-${essai}`} className="pr-filet" d={`M${-6 * sens} -50 L${-2 * sens} -26`} stroke={COUL[k] === '#f8fafc' ? '#94a3b8' : COUL[k]} strokeWidth="4" strokeLinecap="round" strokeDasharray="40" fill="none"/>}</g>
        {essai > 0 && <g key={`vap-${essai}`}>{vapeurs}</g>}
        {essai > 0 && c.yeux && [0, 1, 2].map(i => <circle key={`g${i}-${essai}`} className="pr-goutte" cx={bx} cy="208" r="4" fill={COUL[k] === '#f8fafc' ? '#94a3b8' : COUL[k]} stroke="#475569" strokeWidth="1" style={{ '--dx': `${cx - bx + (i - 1) * 8}px`, '--dy': '-100px', animationDelay: `${0.9 + i * 0.25}s` }}/>)}
        <g className="pr-sash" style={{ transform: `translateY(${baisse ? 0 : -62}px)` }}>
          <rect x="34" y="136" width="144" height="92" fill="rgba(147,197,253,0.30)" stroke="#3b82f6" strokeWidth="3"/><rect x="34" y="222" width="144" height="8" fill="#3b82f6"/>
          <path d="M44 150 l20 -14 M44 176 l44 -40" stroke="#fff" strokeOpacity="0.7" strokeWidth="3"/>
        </g>
        {/* plaque chauffante */}
        <g>
          <rect x="530" y="224" width="86" height="12" rx="3" fill="#475569"/><rect x="536" y="218" width="74" height="8" rx="3" fill={e.plaque === 'allumee' ? '#ef4444' : '#94a3b8'}/>
          <circle cx="604" cy="230" r="3.4" fill={e.plaque === 'allumee' ? '#fbbf24' : '#cbd5e1'}/>
          {e.plaque === 'allumee' && [548, 572, 596].map((x, i) => <path key={x} className="pr-chaud" d={`M${x} 214 q4 -6 0 -12 q-4 -6 0 -12`} fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: `${i * 0.4}s` }}/>)}
          {c && c.inflammation && <g key={`inf-${essai}`}><circle cx="574" cy="196" r="42" fill="url(#pr-lueur)"/><g className="pr-alerte"><path d="M574 168 L598 210 L550 210 Z" fill="#fde047" stroke={ROUGE} strokeWidth="4" strokeLinejoin="round"/><text x="574" y="204" textAnchor="middle" fontSize="26" fontWeight="900" fill={ROUGE}>!</text></g></g>}
        </g>
        {/* boisson sur la paillasse */}
        {e.boisson && <g><path d="M418 204 L424 236 L446 236 L452 204 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2"/><rect x="416" y="200" width="38" height="6" rx="2" fill="#fff" stroke="#92400e"/><path d="M440 200 L452 180" stroke="#dc2626" strokeWidth="4" strokeLinecap="round"/></g>}
        {/* zones cliquables et mises en avant */}
        {zone('lunettes', 'Lunettes de protection : les mettre ou les enlever', cx - 30, 90, 60, 36, true)}
        {zone('cheveux', 'Cheveux : les attacher ou les détacher', cx - 40, 64, 80, 30, true)}
        {zone('blouse', 'Blouse : la boutonner ou la déboutonner', cx - 42, 140, 84, 100, true)}
        {zone('gants', 'Gants : les mettre ou les enlever', cx + 44, 206, 40, 44, true)}
        {zone('chaussures', 'Chaussures : fermées ou ouvertes', cx - 36, 300, 72, 34, true)}
        {zone('boisson', 'Boisson sur la paillasse : la poser ou l’enlever', 410, 176, 52, 66, true)}
        {zone('hotte', 'Fenêtre de la hotte : la baisser ou la lever', 30, 72, 152, 170, true)}
        {zone('plaque', 'Plaque chauffante : l’allumer ou l’éteindre', 526, 186, 94, 52, true)}
        {zone('flacon', 'Flacon : le déplacer (sous la hotte, loin ou contre la plaque)', fx - 24, 160, 90, 80, true)}
        <text x="14" y="340" fontSize="16" fontWeight="700" fill="#475569">{M.nomP(k)}</text>
      </svg>
    </div>);
}

// ---------- étiquette du flacon (HTML) ----------
export function MiniEtiquette({ k, surligne = [], compact = false }) {
  const P = PRODUITS[k];
  const lig = (code, texte) => { const s = surligne.includes(code); return <div key={code} style={{ marginTop: 2, padding: s ? '1px 4px' : 0, borderRadius: 4, background: s ? '#fef3c7' : 'transparent', outline: s ? '2px solid #f59e0b' : 'none', fontSize: 13.5, lineHeight: 1.4 }}><strong>{code.replace(/\+/g, ' + ')}</strong> {texte}</div>; };
  return (
    <div style={{ border: '3px solid #111827', borderRadius: 10, background: '#fff', padding: 8, color: KIT.txt, maxWidth: 520, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 15 }}>{P.nom}</strong><span style={{ color: KIT.txt2, fontSize: 13.5 }}>{P.f}</span>
        <strong style={{ marginLeft: 'auto', color: P.mention === 'Danger' ? '#b91c1c' : '#c2410c', fontSize: 14 }}>{P.mention}</strong>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 0' }}>{P.pictos.map(g => <Picto key={g} g={g} taille={compact ? 44 : 56}/>)}</div>
      {P.h.map(c => lig(c, HTXT[c][0]))}
      {P.p.map(c => lig(c, PTXT[c]))}
    </div>);
}

// ---------- contrôle du poste : la liste des points, avec ✓ et ✗ ----------
export function Controle({ k, e }) {
  const v = M.verifier(k, e);
  return (
    <ul aria-label="Contrôle du poste de travail" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 4 }}>
      {v.map(r => (
        <li key={r.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45, color: KIT.txt }}>
          <span aria-hidden style={{ flex: '0 0 20px', fontWeight: 900, color: r.ok ? '#15803d' : '#dc2626' }}>{r.ok ? '✓' : '✗'}</span>
          <span><strong>{r.nom}</strong>{r.ok ? <span style={{ color: KIT.txt2 }}> : {r.applicable ? 'conforme' : 'rien d’exigé ici'}</span> : <span style={{ color: '#991b1b' }}> : {r.pourquoi}</span>}</span>
        </li>))}
    </ul>);
}
