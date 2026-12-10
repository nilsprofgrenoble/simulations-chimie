/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 419 « Acides et bases en solution aqueuse » (première STL, PCM).
// Code couleur : H₃O⁺ rouge, HO⁻ bleu, forme acide d'un couple faible gris foncé, forme basique violet, ions spectateurs gris clair.
// Les particules de la solution sont mélangées comme dans une vraie solution (positions pseudo-aléatoires fixes), jamais rangées par type.
import * as M from "./ab1Modele";

const NB = M.NB, nb = M.nbf;
export const COUL = { h: '#dc2626', oh: '#2563eb', ah: '#475569', a: '#7c3aed', sp: '#cbd5e1', txt: '#0f172a', txt2: '#475569', eau: '#e0f2fe', verre: '#64748b' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;

// couleur d'un indicateur universel (pH 0 rouge → 7 vert → 14 violet), pour l'échelle et le papier pH
export function couleurPH(p) {
  const st = [[0, [220, 38, 38]], [3, [249, 115, 22]], [5, [234, 179, 8]], [7, [34, 197, 94]], [9, [20, 184, 166]], [11, [37, 99, 235]], [14, [109, 40, 217]]];
  const x = Math.max(0, Math.min(14, p));
  for (let i = 1; i < st.length; i++) if (x <= st[i][0]) {
    const [a, ca] = st[i - 1], [b, cb] = st[i], k = (x - a) / (b - a);
    return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`;
  }
  return 'rgb(109,40,217)';
}

// ---------- particules mélangées ----------
const POS = (() => { let s = 0.4183; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; }; const p = []; for (let i = 0; i < 60; i++) p.push([R(), R(), R()]); return p; })();
// liste des particules à dessiner : [type, étiquette] ; 20 « unités » de soluté apporté
export function particules(e, C) {
  const N = 20, k = M.composition(e, C), L = [];
  const add = (n, type, lab) => { for (let i = 0; i < n; i++) L.push([type, lab]); };
  if (e.force === 'fort') {
    const n = e.diacide ? 2 : 1;
    if (e.type === 'acide') { add(N * n, 'h', 'H₃O⁺'); add(N, 'sp', e.A); } else { add(N, 'oh', 'HO⁻'); add(N, 'sp', e.B); }
  } else {
    const frac = e.type === 'acide' ? k.A / C : k.AH / C;
    let nT = Math.round(N * frac); if (frac > 0.004 && nT === 0) nT = 1; if (frac < 0.996 && nT === N) nT = N - 1;
    if (e.type === 'acide') { add(N - nT, 'ah', e.AH); add(nT, 'a', e.A); add(nT, 'h', 'H₃O⁺'); }
    else { add(N - nT, 'a', e.A); add(nT, 'ah', e.AH); add(nT, 'oh', 'HO⁻'); }
    if (e.spect) add(N, 'sp', e.spect);
  }
  // mélange déterministe (même tirage à chaque rendu)
  return L.map((p, i) => [p, POS[(i * 37) % 60][2] + i * 1e-3]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
const RAYON = { h: 7, oh: 7, ah: 8, a: 8, sp: 5 };

// ---------- bécher avec pH-mètre ----------
// pHaff : valeur lue (null : pas de mesure) ; zoom : bulle « vue microscopique » des particules
export function Becher({ e, C, pHaff = null, zoom = true, titre = null, label, etroit = false, hauteurLiq = 0.62, parts: partsImp = null, legende = null }) {
  const parts = zoom ? (partsImp || particules(e, C)) : [];
  const W = 480, H = 300, bx = 70, by = 70, bw = 150, bh = 190, ly = by + bh * (1 - hauteurLiq);
  const zx = 268, zy = 54, zw = 200, zh = 200;
  return (
    <svg viewBox={`0 -46 ${W} ${H + 46}`} style={stl(etroit ? 420 : 480)} role="img" aria-label={label || `Bécher contenant une solution de ${legende != null ? legende : e.nom}${pHaff != null ? `, pH-mètre affichant ${nb(pHaff, 1)}` : ''}.`}>
      <defs>
        <linearGradient id="ab1liq" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e0f2fe" /><stop offset="1" stopColor="#bae6fd" /></linearGradient>
        <linearGradient id="ab1ecran" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ecfccb" /><stop offset="1" stopColor="#d9f99d" /></linearGradient>
        <filter id="ab1omb" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.18" /></filter>
      </defs>
      {titre && <T x={W / 2} y={22} s={16}>{titre}</T>}
      <rect x="30" y={by + bh + 4} width="230" height="10" rx="3" fill="#e2e8f0" />
      {/* liquide et verre */}
      <path d={`M ${bx} ${ly} L ${bx} ${by + bh - 10} Q ${bx} ${by + bh} ${bx + 10} ${by + bh} L ${bx + bw - 10} ${by + bh} Q ${bx + bw} ${by + bh} ${bx + bw} ${by + bh - 10} L ${bx + bw} ${ly} Z`} fill="url(#ab1liq)" />
      <path d={`M ${bx - 6} ${by} L ${bx} ${by + 6} L ${bx} ${by + bh - 10} Q ${bx} ${by + bh} ${bx + 10} ${by + bh} L ${bx + bw - 10} ${by + bh} Q ${bx + bw} ${by + bh} ${bx + bw} ${by + bh - 10} L ${bx + bw} ${by}`} fill="none" stroke={COUL.verre} strokeWidth="3" strokeLinejoin="round" />
      <line x1={bx} y1={ly} x2={bx + bw} y2={ly} stroke="#7dd3fc" strokeWidth="2" />
      {[0.25, 0.5, 0.75].map(k => <line key={k} x1={bx + bw - 22} x2={bx + bw - 6} y1={by + bh * k} y2={by + bh * k} stroke="#94a3b8" strokeWidth="1.5" />)}
      {/* sonde du pH-mètre */}
      {pHaff != null && <g>
        <rect x={bx + 52} y="28" width="16" height={ly - 28 + 70} rx="7" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <circle cx={bx + 60} cy={ly + 74} r="11" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
        <path d={`M ${bx + 60} 28 C ${bx + 60} 6, 40 6, 26 20`} fill="none" stroke="#334155" strokeWidth="3" />
        <g filter="url(#ab1omb)">
          <rect x="2" y="16" width="66" height="44" rx="8" fill="#1e293b" />
          <rect x="7" y="21" width="56" height="26" rx="4" fill="url(#ab1ecran)" />
          <text x="35" y="40" textAnchor="middle" fontSize="17" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#14532d">{nb(pHaff, 2)}</text>
          <text x="35" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#e2e8f0">pH-mètre</text>
        </g>
      </g>}
      <T x={bx + bw / 2} y={by + bh + 34} s={14} c={COUL.txt2}>{legende != null ? legende : `${e.f}${C > 0 ? ` · ${M.sci(C, 2)}${NB}mol/L` : ''}`}</T>
      {/* vue microscopique */}
      {zoom && <g>
        <line x1={bx + bw - 10} y1={ly + 40} x2={zx} y2={zy + 30} stroke="#94a3b8" strokeDasharray="4 4" />
        <line x1={bx + bw - 10} y1={ly + 80} x2={zx} y2={zy + zh - 30} stroke="#94a3b8" strokeDasharray="4 4" />
        <rect x={zx} y={zy} width={zw} height={zh} rx="16" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2" />
        <T x={zx + zw / 2} y={zy - 8} s={13} c="#0369a1">vue des espèces dissoutes</T>
        <g className="ab1-agite">
          {parts.map(([type, lab], i) => {
            const [u, v] = POS[(i * 53 + 7) % 60], j = i % 3, r = RAYON[type];
            const x = zx + 16 + (u * 0.85 + 0.15 * ((i * 0.37) % 1)) * (zw - 32), y = zy + 16 + (v * 0.85 + 0.15 * ((i * 0.61) % 1)) * (zh - 32);
            return <g key={i} className={`ab1-p ab1-p${j}`} style={{ transformOrigin: `${x}px ${y}px` }}><circle cx={x} cy={y} r={r} fill={COUL[type]} stroke="white" strokeWidth="1.5" /><title>{lab}</title></g>;
          })}
        </g>
      </g>}
    </svg>);
}
// légende des particules (HTML, lisible au téléphone)
export function LegendeParticules({ e }) {
  const L = e.force === 'fort'
    ? (e.type === 'acide' ? [['h', 'H₃O⁺'], ['sp', `${e.A} (spectateur)`]] : [['oh', 'HO⁻'], ['sp', `${e.B} (spectateur)`]])
    : [['ah', `${e.AH} (forme acide)`], ['a', `${e.A} (forme basique)`], e.type === 'acide' ? ['h', 'H₃O⁺'] : ['oh', 'HO⁻'], ...(e.spect ? [['sp', `${e.spect} (spectateur)`]] : [])];
  return <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', fontSize: 13.5, color: COUL.txt, margin: '4px 6px' }}>
    {L.map(([k, l]) => <span key={k + l} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 13, height: 13, borderRadius: 7, background: COUL[k], border: '1px solid #94a3b8', display: 'inline-block' }} />{l}</span>)}
    <span style={{ color: COUL.txt2 }}>(eau non représentée)</span>
  </div>;
}

// ---------- échelle de pH ----------
export function EchellePH({ pH = null, label, marques = [] }) {
  const X = p => 24 + 432 * p / 14;
  return (
    <svg viewBox="0 -30 480 136" style={stl(480)} role="img" aria-label={label || `Échelle de pH de 0 à 14${pH != null ? `, repère à ${nb(pH, 1)}` : ''} : acide en dessous de 7, neutre à 7, basique au-dessus.`}>
      <defs><linearGradient id="ab1ech" x1="0" x2="1">{[0, 3, 5, 7, 9, 11, 14].map(p => <stop key={p} offset={p / 14} stopColor={couleurPH(p)} />)}</linearGradient></defs>
      <T x={X(3)} y={2} s={13} c="#b91c1c">acide</T><T x={X(7)} y={2} s={13} c="#15803d">neutre</T><T x={X(11)} y={2} s={13} c="#1d4ed8">basique</T>
      <rect x="24" y="30" width="432" height="18" rx="6" fill="url(#ab1ech)" />
      {Array.from({ length: 15 }, (_, p) => <g key={p}><line x1={X(p)} x2={X(p)} y1="48" y2="54" stroke="#334155" /><text x={X(p)} y="68" textAnchor="middle" fontSize="13" fill={COUL.txt2}>{p}</text></g>)}
      <T x="240" y="100" s={12.5} c={COUL.txt2} w={600}>pH</T>
      {marques.map(([p, l]) => <g key={l}><line x1={X(p)} x2={X(p)} y1="26" y2="52" stroke="#0f172a" strokeWidth="1.5" strokeDasharray="3 2" /><T x={X(p)} y={86} s={12} c={COUL.txt}>{l}</T></g>)}
      {pH != null && <g><polygon points={`${X(pH)},28 ${X(pH) - 7},14 ${X(pH) + 7},14`} fill="#0f172a" /><line x1={X(pH)} x2={X(pH)} y1="28" y2="50" stroke="#0f172a" strokeWidth="2.5" /></g>}
    </svg>);
}

// ---------- diagramme de prédominance ----------
// pKas : un ou deux ; formes : étiquettes de gauche à droite ; pH : repère facultatif
export function Predominance({ pKas, formes, pH = null, label, montrerPKa = true }) {
  const X = p => 24 + 432 * p / 14, bornes = [0, ...pKas, 14], cols = pKas.length === 1 ? ['#e2e8f0', '#ede9fe'] : ['#e2e8f0', '#fef3c7', '#ede9fe'];
  return (
    <svg viewBox="0 -24 480 124" style={stl(480)} role="img" aria-label={label || `Diagramme de prédominance : ${formes.map((f, i) => `${f} ${i === 0 ? `pour pH inférieur à ${nb(pKas[0], 1)}` : i === formes.length - 1 ? `pour pH supérieur à ${nb(pKas[pKas.length - 1], 1)}` : 'entre les deux pKa'}`).join(' ; ')}.`}>
      {formes.map((f, i) => <g key={f}><rect x={X(bornes[i])} y="22" width={X(bornes[i + 1]) - X(bornes[i])} height="34" fill={cols[i]} stroke="#94a3b8" />
        <T x={(X(bornes[i]) + X(bornes[i + 1])) / 2} y={45} s={14.5} c={i === 0 ? COUL.ah : i === formes.length - 1 ? COUL.a : '#92400e'}>{f}</T></g>)}
      <line x1="24" x2="462" y1="70" y2="70" stroke="#334155" strokeWidth="2" /><polygon points="470,70 460,65 460,75" fill="#334155" />
      <T x="470" y="92" s={13} c={COUL.txt2} a="end">pH</T>
      {pKas.map((k, i) => <g key={i}><line x1={X(k)} x2={X(k)} y1="18" y2="76" stroke="#0f172a" strokeWidth="2" />{montrerPKa && <T x={X(k)} y={92} s={13}>{`pKa${pKas.length > 1 ? (i ? '₂' : '₁') : ''} = ${nb(k, 1)}`}</T>}</g>)}
      {pH != null && <g><polygon points={`${X(pH)},20 ${X(pH) - 7},6 ${X(pH) + 7},6`} fill="#ea580c" /><line x1={X(pH)} x2={X(pH)} y1="20" y2="70" stroke="#ea580c" strokeWidth="2.5" /></g>}
    </svg>);
}

// ---------- schémas de Lewis ----------
// Atome : symbole, doublets non liants dessinés par un trait (angles en degrés), charge entourée.
function Atome({ x, y, s, dnl = [], ch = null, c = COUL.txt, f = 20 }) {
  return <g>
    <text x={x} y={y + f * 0.36} textAnchor="middle" fontSize={f} fontWeight="700" fill={c}>{s}</text>
    {dnl.map(a => { const r = a * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), cx = x + ux * 16, cy = y + uy * 16, px = -uy * 5.5, py = ux * 5.5;
      return <line key={a} x1={cx - px} y1={cy - py} x2={cx + px} y2={cy + py} stroke={c} strokeWidth="2.4" strokeLinecap="round" />; })}
    {ch && <g><circle cx={x + 16} cy={y - 15} r="8" fill="white" stroke={c} strokeWidth="1.5" /><text x={x + 16} y={y - 10.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={c}>{ch}</text></g>}
  </g>;
}
const Liaison = ({ a, b, k = 13 }) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; return <line x1={a[0] + ux * k} y1={a[1] + uy * k} x2={b[0] - ux * k} y2={b[1] - uy * k} stroke={COUL.txt} strokeWidth="2.4" strokeLinecap="round" />; };
// molécule AXn autour d'un atome central (H en périphérie) ; angles des H
function Mol({ x, y, centre, H, dnl, ch, cH = COUL.txt, Hmis = null }) {
  return <g>
    {H.map(a => { const r = a * Math.PI / 180, p = [x + Math.cos(r) * 38, y + Math.sin(r) * 38]; return <g key={a}><Liaison a={[x, y]} b={p} /><Atome x={p[0]} y={p[1]} s="H" c={a === Hmis ? '#dc2626' : cH} /></g>; })}
    <Atome x={x} y={y} s={centre} dnl={dnl} ch={ch} />
  </g>;
}
// NH₃ capte H⁺ (base) ; NH₄⁺ cède H⁺ (acide)
export function SchemaBronsted({ etroit = false, montrerSens = true }) {
  return (
    <svg viewBox="0 0 480 214" style={stl(etroit ? 420 : 480)} role="img" aria-label="Schéma de Lewis : l’ammoniac NH₃ possède un doublet non liant sur l’azote. Il capte un proton H⁺ avec ce doublet et devient l’ion ammonium NH₄⁺, chargé plus. Dans l’autre sens, l’ion ammonium cède un proton et redevient de l’ammoniac. NH₄⁺ est l’acide, NH₃ la base du couple.">
      <defs><marker id="ab1fl" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0f172a" /></marker>
        <marker id="ab1flr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#dc2626" /></marker></defs>
      <Mol x={88} y={104} centre="N" H={[150, 30, 90]} dnl={[-90]} />
      <T x={88} y={186} s={15} c={COUL.a}>NH₃</T>
      <T x={170} y={110} s={22}>+</T>
      <text x="212" y="110" textAnchor="middle" fontSize="22" fontWeight="800" fill="#dc2626">H⁺</text>
      {montrerSens && <path d="M 92 76 C 110 30, 190 30, 205 84" fill="none" stroke="#dc2626" strokeWidth="2" markerEnd="url(#ab1flr)" />}
      <line x1="244" x2="292" y1="96" y2="96" stroke="#0f172a" strokeWidth="2" markerEnd="url(#ab1fl)" />
      <line x1="292" x2="244" y1="112" y2="112" stroke="#0f172a" strokeWidth="2" markerEnd="url(#ab1fl)" />
      <Mol x={384} y={104} centre="N" H={[150, 30, 90, -90]} dnl={[]} ch="+" Hmis={-90} />
      <T x={384} y={186} s={15} c={COUL.ah}>NH₄⁺</T>
      <T x={96} y={208} s={13} c={COUL.txt2} w={600}>base : capte H⁺</T>
      <T x={384} y={208} s={13} c={COUL.txt2} w={600}>acide : cède H⁺</T>
    </svg>);
}
// H₂O capte H⁺ → H₃O⁺
export function SchemaOxonium() {
  return (
    <svg viewBox="0 0 420 150" style={stl(420)} role="img" aria-label="Schéma de Lewis : la molécule d’eau, avec deux doublets non liants sur l’oxygène, capte un proton H⁺ et devient l’ion oxonium H₃O⁺, qui garde un doublet non liant.">
      <defs><marker id="ab1fl2" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0f172a" /></marker></defs>
      <Mol x={70} y={70} centre="O" H={[150, 30]} dnl={[-45, -135]} />
      <T x={70} y={136} s={15}>H₂O</T>
      <T x={140} y={76} s={22}>+</T><text x="180" y="78" textAnchor="middle" fontSize="22" fontWeight="800" fill="#dc2626">H⁺</text>
      <line x1="214" x2="262" y1="72" y2="72" stroke="#0f172a" strokeWidth="2" markerEnd="url(#ab1fl2)" />
      <Mol x={340} y={70} centre="O" H={[150, 30, -90]} dnl={[90]} ch="+" Hmis={-90} />
      <T x={340} y={142} s={15} c={COUL.h}>H₃O⁺</T>
    </svg>);
}

// ---------- étalonnage d'un pH-mètre ----------
export function SchemaEtalonnage({ etal, flacon, pHlu }) {
  const F = (x, p, actif) => <g>
    <rect x={x} y="96" width="70" height="88" rx="10" fill={actif ? '#fef9c3' : '#f8fafc'} stroke={actif ? '#ca8a04' : '#94a3b8'} strokeWidth="2" />
    <rect x={x + 18} y="82" width="34" height="16" rx="3" fill="#94a3b8" />
    <rect x={x + 6} y="122" width="58" height="56" rx="6" fill={couleurPH(p)} opacity="0.35" />
    <T x={x + 35} y={116} s={13}>tampon</T><T x={x + 35} y={156} s={18}>pH {p}</T>
  </g>;
  return (
    <svg viewBox="-40 -10 460 210" style={stl(420)} role="img" aria-label={`Étalonnage d’un pH-mètre : deux flacons de solutions tampons de pH 7 et pH 4. ${etal.t7 ? 'Tampon 7 fait. ' : ''}${etal.t4 ? 'Tampon 4 fait. ' : ''}${pHlu != null ? `L’appareil affiche ${nb(pHlu, 2)}.` : ''}`}>
      <rect x="20" y="20" width="120" height="62" rx="10" fill="#1e293b" />
      <rect x="28" y="28" width="104" height="32" rx="5" fill="#ecfccb" />
      <text x="80" y="52" textAnchor="middle" fontSize="20" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#14532d">{pHlu == null ? '— —' : nb(pHlu, 2)}</text>
      <text x="80" y="75" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#e2e8f0">{etal.t7 && etal.t4 ? 'étalonné' : 'non étalonné'}</text>
      {F(200, 7, flacon === 7)}{F(300, 4, flacon === 4)}
      <path d={`M 140 52 C 175 52, ${flacon === 4 ? 335 : 235} 20, ${flacon === 4 ? 335 : 235} 80`} fill="none" stroke="#334155" strokeWidth="2.5" />
      <T x={235} y={196} s={13} c={etal.t7 ? '#15803d' : COUL.txt2}>{etal.t7 ? '✓ fait' : '1ᵉʳ'}</T>
      <T x={335} y={196} s={13} c={etal.t4 ? '#15803d' : COUL.txt2}>{etal.t4 ? '✓ fait' : '2ᵉ'}</T>
    </svg>);
}

// ---------- eau ou tampon : ajout de gouttes d'acide ou de base ----------
export function DeuxBechers({ pHeau, pHtamp, nomTampon, gouttes }) {
  const B = (x, p, nom) => <g>
    <path d={`M ${x} 70 L ${x} 170 Q ${x} 180 ${x + 10} 180 L ${x + 110} 180 Q ${x + 120} 180 ${x + 120} 170 L ${x + 120} 70`} fill="none" stroke={COUL.verre} strokeWidth="3" />
    <path d={`M ${x + 2} 100 L ${x + 2} 170 Q ${x + 2} 178 ${x + 10} 178 L ${x + 110} 178 Q ${x + 118} 178 ${x + 118} 170 L ${x + 118} 100 Z`} fill={couleurPH(p)} opacity="0.35" />
    <rect x={x + 20} y="20" width="80" height="34" rx="6" fill="#1e293b" /><text x={x + 60} y="44" textAnchor="middle" fontSize="18" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#bef264">{nb(p, 2)}</text>
    <T x={x + 60} y={202} s={14}>{nom}</T>
  </g>;
  return (
    <svg viewBox="0 -40 420 254" style={stl(420)} role="img" aria-label={`Deux béchers de 100 mL : eau, pH ${nb(pHeau, 2)} ; solution tampon, pH ${nb(pHtamp, 2)}${gouttes ? `, après ajout de ${gouttes}` : ''}.`}>
      {B(40, pHeau, 'eau')}{B(260, pHtamp, nomTampon)}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteBronsted() {
  return (
    <svg viewBox="0 0 300 220" style={cs} role="img" aria-label="Couple acide/base : l’acide cède un proton H⁺, la base le capte grâce à un doublet non liant. Exemple : NH₄⁺ / NH₃. On écrit le couple acide / base.">
      <rect x="6" y="10" width="288" height="62" rx="10" fill="#f1f5f9" stroke={COUL.ah} strokeWidth="1.5" />
      <T x={150} y={36} s={16} c={COUL.ah}>acide = donneur de H⁺</T><T x={150} y={60} s={14} c={COUL.txt2} w={600}>NH₄⁺ → NH₃ + H⁺</T>
      <rect x="6" y="84" width="288" height="62" rx="10" fill="#f5f3ff" stroke={COUL.a} strokeWidth="1.5" />
      <T x={150} y={110} s={16} c={COUL.a}>base = accepteur de H⁺</T><T x={150} y={134} s={14} c={COUL.txt2} w={600}>capté grâce à un doublet non liant</T>
      <rect x="6" y="158" width="288" height="54" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={182} s={15} c="#15803d">couple : acide / base</T><T x={150} y={203} s={14} c={COUL.txt}>NH₄⁺ / NH₃</T>
    </svg>);
}
export function CartePH() {
  const X = p => 20 + 260 * p / 14;
  return (
    <svg viewBox="0 0 300 196" style={cs} role="img" aria-label="pH = −log[H₃O⁺], et [H₃O⁺] = 10 puissance −pH. Plus [H₃O⁺] est grande, plus le pH est petit. Échelle : acide sous 7, basique au-dessus. Une dilution rapproche le pH de 7.">
      <defs><linearGradient id="ab1cph" x1="0" x2="1">{[0, 3, 5, 7, 9, 11, 14].map(p => <stop key={p} offset={p / 14} stopColor={couleurPH(p)} />)}</linearGradient></defs>
      <T x={150} y={26} s={17}>pH = −log [H₃O⁺]</T>
      <T x={128} y={52} s={14} c={COUL.txt2} w={600} a="end">[H₃O⁺] = 10</T><T x={130} y={43} s={11} c={COUL.txt2} w={700} a="start">−pH</T><T x={156} y={52} s={14} c={COUL.txt2} w={600} a="start">en mol/L</T>
      <rect x="20" y="66" width="260" height="16" rx="5" fill="url(#ab1cph)" />
      {[0, 7, 14].map(p => <text key={p} x={X(p)} y="98" textAnchor="middle" fontSize="13" fill={COUL.txt2}>{p}</text>)}
      <T x={X(3)} y={116} s={13} c="#b91c1c">acide</T><T x={X(11)} y={116} s={13} c="#1d4ed8">basique</T>
      <rect x="6" y="128" width="288" height="60" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={151} s={14} c="#15803d">[H₃O⁺] × 10 → pH − 1</T><T x={150} y={175} s={14} c={COUL.txt}>diluer : le pH se rapproche de 7</T>
    </svg>);
}
export function CarteForce() {
  return (
    <svg viewBox="0 0 300 222" style={cs} role="img" aria-label="Acide fort : réaction totale avec l’eau, simple flèche, il ne reste plus d’acide, pH = −log C. Acide faible : réaction non totale, double flèche, l’acide reste en grande partie, pH plus grand que −log C. Même chose pour les bases.">
      <rect x="6" y="8" width="288" height="96" rx="10" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
      <T x={150} y={32} s={15.5} c="#b91c1c">fort : réaction totale (→)</T>
      <T x={150} y={56} s={14} w={600}>HNO₃ + H₂O → H₃O⁺ + NO₃⁻</T>
      <T x={150} y={80} s={13.5} c={COUL.txt2} w={600}>acide fort de concentration C :</T><T x={150} y={98} s={13.5} c={COUL.txt2} w={600}>pH = −log C</T>
      <rect x="6" y="114" width="288" height="100" rx="10" fill="#f5f3ff" stroke={COUL.a} strokeWidth="1.5" />
      <T x={150} y={138} s={15.5} c={COUL.a}>faible : non totale (⇄)</T>
      <T x={150} y={162} s={13.5} w={600}>CH₃COOH + H₂O ⇄ CH₃COO⁻ + H₃O⁺</T>
      <T x={150} y={186} s={13.5} c={COUL.txt2} w={600}>même concentration : pH plus</T><T x={150} y={204} s={13.5} c={COUL.txt2} w={600}>proche de 7 qu’avec un acide fort</T>
    </svg>);
}
export function CarteKe() {
  return (
    <svg viewBox="0 0 300 186" style={cs} role="img" aria-label="Autoprotolyse de l’eau : 2 H₂O ⇄ H₃O⁺ + HO⁻. Ke = [H₃O⁺][HO⁻] = 1,0 × 10⁻¹⁴ à 25 °C. Eau pure : [H₃O⁺] = [HO⁻] = 1,0 × 10⁻⁷ mol/L, pH = 7,0.">
      <T x={150} y={28} s={16}>2 H₂O ⇄ H₃O⁺ + HO⁻</T>
      <T x={150} y={50} s={13.5} c={COUL.txt2} w={600}>autoprotolyse de l’eau</T>
      <rect x="6" y="62" width="288" height="50" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.5" />
      <T x={150} y={84} s={16} c="#1d4ed8">Ke = [H₃O⁺] × [HO⁻]</T><T x={150} y={104} s={14} c={COUL.txt}>= 1,0 × 10⁻¹⁴ à 25 °C</T>
      <rect x="6" y="122" width="288" height="56" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={145} s={14} c="#15803d">eau pure : [H₃O⁺] = [HO⁻]</T><T x={150} y={167} s={14} c={COUL.txt}>= 1,0 × 10⁻⁷ mol/L : pH = 7,0</T>
    </svg>);
}
export function CartePred() {
  const X = p => 20 + 260 * p / 14, k = 6;
  return (
    <svg viewBox="0 0 300 186" style={cs} role="img" aria-label="Diagramme de prédominance d’un couple AH / A⁻ : pour pH inférieur au pKa, la forme acide AH prédomine ; pour pH supérieur au pKa, la forme basique A⁻ prédomine ; à pH = pKa, les deux formes ont la même concentration.">
      <rect x={X(0)} y="30" width={X(k) - X(0)} height="34" fill="#e2e8f0" stroke="#94a3b8" /><rect x={X(k)} y="30" width={X(14) - X(k)} height="34" fill="#ede9fe" stroke="#94a3b8" />
      <T x={(X(0) + X(k)) / 2} y={53} s={15} c={COUL.ah}>AH prédomine</T><T x={(X(k) + X(14)) / 2} y={53} s={15} c={COUL.a}>A⁻ prédomine</T>
      <line x1={X(k)} x2={X(k)} y1="24" y2="80" stroke="#0f172a" strokeWidth="2" />
      <line x1="20" x2="276" y1="78" y2="78" stroke="#334155" strokeWidth="2" /><polygon points="284,78 274,73 274,83" fill="#334155" />
      <T x={X(k)} y={98} s={14}>pKa</T><T x={284} y={98} s={13} c={COUL.txt2} a="end">pH</T>
      <rect x="6" y="110" width="288" height="68" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={133} s={14} c="#15803d">pKa = pH d’une solution où</T><T x={150} y={153} s={14} c="#15803d">[AH] = [A⁻] (mélange équimolaire)</T><T x={150} y={172} s={13} c={COUL.txt2} w={600}>acide α-aminé : deux pKa, trois formes</T>
    </svg>);
}
export function CarteTampon() {
  return (
    <svg viewBox="0 0 300 196" style={cs} role="img" aria-label="Solution tampon : mélange d’un acide faible et de sa base conjuguée en quantités voisines ; son pH reste proche du pKa du couple et varie peu par ajout modéré d’acide, de base, ou par dilution. Dans l’eau, le même ajout fait beaucoup varier le pH.">
      {[[20, 'eau', 'le pH change', 'beaucoup', '#b91c1c'], [160, 'tampon', 'le pH change', 'très peu', '#15803d']].map(([x, n, a, b, c]) => <g key={n}>
        <rect x={x} y="18" width="120" height="80" rx="10" fill="#f8fafc" stroke="#94a3b8" />
        <T x={x + 60} y={40} s={14.5}>{n}</T>
        <T x={x + 60} y={64} s={13.5} c={COUL.txt2} w={600}>{a}</T>
        <T x={x + 60} y={86} s={14} c={c}>{b}</T>
      </g>)}
      <T x={150} y={118} s={13} c={COUL.txt2} w={600}>même ajout de quelques gouttes d’acide</T>
      <rect x="6" y="128" width="288" height="60" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={151} s={14} c="#15803d">acide faible + sa base conjuguée</T><T x={150} y={175} s={14} c={COUL.txt}>en quantités voisines : pH ≈ pKa</T>
    </svg>);
}
