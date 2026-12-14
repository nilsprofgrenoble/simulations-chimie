// Scènes de la simulation 375 « Chaîne de mesure en tout ou rien » : réfrigérateur avec alarme, bain chauffé par une résistance commandée
// par un relais, programme du microcontrôleur, caractéristique de transfert Y = f(X) et chronogrammes T(t), Y(t). Dessin pur.
import * as M from "./torModele";

const nb = M.nbf, NB = M.NB;
const TXT = '#0f172a', GRIS = '#475569', ORANGE = '#ea580c', BLEU = '#2563eb', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const halo = { stroke: '#ffffff', strokeWidth: 3.5, paintOrder: 'stroke' };

export const StyleTor = () => (
  <style>{`
    @media (prefers-reduced-motion: no-preference) {
      .tr-lueur { animation: tr-l 0.6s ease-in-out infinite alternate; } @keyframes tr-l { from { opacity: .45; } to { opacity: 1; } }
      .tr-onde { animation: tr-o 0.9s ease-out infinite; transform-box: fill-box; transform-origin: left center; } @keyframes tr-o { from { opacity: .9; transform: scale(.7); } to { opacity: 0; transform: scale(1.3); } }
      .tr-bulle { animation: tr-b 1.6s linear infinite; } @keyframes tr-b { from { transform: translateY(0); opacity: .9; } to { transform: translateY(-80px); opacity: 0; } }
      .tr-fondu { animation: tr-f .35s ease-out; } @keyframes tr-f { from { opacity: 0; } to { opacity: 1; } }
    }
    .tr-code { background: #0f172a; color: #e2e8f0; border-radius: 12px; padding: 10px 12px; font-family: ui-monospace, monospace; font-size: 14px; line-height: 1.55; overflow-x: auto; margin: 0; white-space: pre; }
    .tr-code .c { color: #94a3b8; } .tr-code .k { color: #f0abfc; } .tr-code .n { color: #fde68a; }
    .tr-code input { font: inherit; width: 70px; background: #fef3c7; color: #0f172a; border: 2px solid #f59e0b; border-radius: 6px; padding: 1px 4px; }
  `}</style>);

// ---------- réfrigérateur et alarme ----------
export function FrigoScene({ n, alarmeOn, porte = false, aria }) {
  return (
    <svg viewBox="0 0 400 250" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <defs>
        <linearGradient id="tr-froid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#bae6fd"/></linearGradient>
        <filter id="tr-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.2"/></filter>
        <radialGradient id="tr-led" cx="0.4" cy="0.4" r="0.7"><stop offset="0" stopColor="#fecaca"/><stop offset="0.5" stopColor="#ef4444"/><stop offset="1" stopColor="#991b1b"/></radialGradient>
      </defs>
      <rect x="0" y="0" width="400" height="250" rx="14" fill="#f8fafc"/>
      {/* réfrigérateur ouvert : intérieur, étagères, flacons */}
      <g filter="url(#tr-ombre)"><rect x="20" y="18" width="150" height="214" rx="10" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.6"/></g>
      <rect x="30" y="28" width="130" height="194" rx="6" fill={porte ? '#fef3c7' : 'url(#tr-froid)'}/>
      {[90, 150].map(y => <rect key={y} x="30" y={y} width="130" height="4" fill="#cbd5e1"/>)}
      {[[44, '#16a34a'], [64, '#2563eb'], [84, '#f59e0b'], [118, '#7c3aed']].map(([x, c], i) => <g key={i}><rect x={x} y="64" width="14" height="26" rx="3" fill="#fff" stroke="#94a3b8"/><rect x={x} y="60" width="14" height="6" rx="2" fill={c}/></g>)}
      {[[48, '#dc2626'], [72, '#0891b2'], [96, '#16a34a']].map(([x, c], i) => <g key={i}><rect x={x} y="126" width="16" height="24" rx="3" fill="#fff" stroke="#94a3b8"/><rect x={x} y="122" width="16" height="6" rx="2" fill={c}/></g>)}
      {/* sonde de température sur l'étagère du bas */}
      <rect x="128" y="196" width="18" height="10" rx="3" fill="#e5e7eb" stroke="#475569"/>
      <path d="M 146 201 H 170 Q 186 201 186 186 V 140 Q 186 128 200 128 H 212" fill="none" stroke="#111827" strokeWidth="2.4"/>
      <text x="137" y="222" textAnchor="middle" fontSize="13" fontWeight="800" fill={TXT}>capteur</text>
      {porte && <g className="tr-fondu"><path d="M 20 18 L -10 34 L -10 216 L 20 232 Z" fill="#e2e8f0" stroke="#94a3b8"/>
        {[60, 110, 160].map(y => <path key={y} d={`M 172 ${y} q 10 -6 20 0 t 20 0`} fill="none" stroke={ORANGE} strokeWidth="2.2"/>)}
        <text x="95" y="46" textAnchor="middle" fontSize="13" fontWeight="800" fill={ORANGE} {...halo}>porte ouverte</text></g>}
      {!porte && <text x="95" y="46" textAnchor="middle" fontSize="13" fontWeight="800" fill={BLEU} {...halo}>réfrigérateur</text>}
      {/* microcontrôleur avec CAN */}
      <g filter="url(#tr-ombre)"><rect x="212" y="104" width="96" height="62" rx="7" fill="#166534" stroke="#052e16" strokeWidth="1.4"/></g>
      <rect x="236" y="118" width="48" height="30" rx="3" fill="#111827"/>
      <text x="260" y="186" textAnchor="middle" fontSize="13" fontWeight="800" fill={TXT}>microcontrôleur</text>
      <text x="260" y="202" textAnchor="middle" fontSize="12.5" fill={GRIS}>CAN + programme</text>
      <rect x="214" y="64" width="92" height="30" rx="6" fill="#1f2937"/>
      <text x="260" y="85" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#bef264">{`N = ${n}`}</text>
      {/* sortie à deux états : voyant et buzzer */}
      <path d="M 308 124 H 330 V 84 H 346" fill="none" stroke="#111827" strokeWidth="2.2"/><path d="M 308 148 H 330 V 168 H 346" fill="none" stroke="#111827" strokeWidth="2.2"/>
      {alarmeOn && <circle className="tr-lueur" cx="360" cy="84" r="22" fill="#fca5a5" opacity="0.6"/>}
      <circle cx="360" cy="84" r="13" fill={alarmeOn ? 'url(#tr-led)' : '#e5e7eb'} stroke="#7f1d1d" strokeWidth="1.4"/>
      <rect x="346" y="156" width="26" height="24" rx="6" fill="#1f2937"/><circle cx="359" cy="168" r="5" fill="#475569"/>
      {alarmeOn && [0, 1].map(i => <path key={i} className="tr-onde" style={{ animationDelay: `${i * 0.45}s` }} d="M 376 158 q 8 10 0 20" fill="none" stroke={ROUGE} strokeWidth="2.2"/>)}
      <text x="360" y="124" textAnchor="middle" fontSize="13" fontWeight="800" fill={alarmeOn ? ROUGE : GRIS}>{alarmeOn ? 'ALARME' : 'éteinte'}</text>
      <text x="362" y="198" textAnchor="middle" fontSize="12.5" fill={GRIS}>voyant</text>
      <text x="362" y="213" textAnchor="middle" fontSize="12.5" fill={GRIS}>+ buzzer</text>
    </svg>);
}

// ---------- bain chauffé par une résistance, relais, microcontrôleur ----------
const couleurEau = T => { const k = Math.max(0, Math.min(1, (T - 20) / 30)); const r = Math.round(147 + k * (253 - 147)), g = Math.round(197 + k * (186 - 197)), b = Math.round(253 + k * (116 - 253)); return `rgb(${r},${g},${b})`; };
export function BainScene({ T, m, y, P, aria }) {
  return (
    <svg viewBox="0 0 400 262" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <defs><filter id="tr-ombre2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.2"/></filter></defs>
      <rect x="0" y="0" width="400" height="262" rx="14" fill="#f8fafc"/>
      <rect x="0" y="236" width="400" height="26" fill="#e7e5e4"/>
      {/* bécher et eau */}
      <rect x="40" y="92" width="130" height="134" rx="6" fill={couleurEau(T)} opacity="0.85"/>
      <path d="M 36 56 V 222 Q 36 234 48 234 H 162 Q 174 234 174 222 V 56" fill="none" stroke="#64748b" strokeWidth="2.6"/>
      {[110, 140, 170, 200].map(yy => <line key={yy} x1="36" x2="48" y1={yy} y2={yy} stroke="#94a3b8" strokeWidth="1.2"/>)}
      {/* résistance chauffante (serpentin) */}
      <path d="M 52 208 q 9 -14 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0" fill="none" stroke={y ? '#f97316' : '#475569'} strokeWidth="4.5" strokeLinecap="round"/>
      {y === 1 && <path className="tr-lueur" d="M 52 208 q 9 -14 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0" fill="none" stroke="#fde047" strokeWidth="2" strokeLinecap="round"/>}
      {y === 1 && [60, 86, 112, 138, 156].map((x, i) => <circle key={x} className="tr-bulle" style={{ animationDelay: `${-i * 0.33}s` }} cx={x} cy="196" r="2.6" fill="#fff" opacity="0.8"/>)}
      <text x="105" y="252" textAnchor="middle" fontSize="13" fontWeight="800" fill={TXT}>bain d’eau (1 L)</text>
      {/* sonde dans sa gaine */}
      <rect x="146" y="40" width="8" height="140" rx="4" fill="#cbd5e1" stroke="#64748b"/>
      <rect x="146" y="164" width="8" height="16" rx="4" fill="#475569"/>
      <path d="M 150 40 V 28 Q 150 20 160 20 H 232 V 34" fill="none" stroke="#111827" strokeWidth="2.2"/>
      <text x="112" y="80" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={GRIS} {...halo}>sonde</text>
      {/* microcontrôleur */}
      <g filter="url(#tr-ombre2)"><rect x="212" y="34" width="110" height="66" rx="8" fill="#166534" stroke="#052e16" strokeWidth="1.4"/></g>
      <rect x="220" y="42" width="94" height="28" rx="4" fill="#1f2937"/>
      <text x="267" y="62" textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#bef264">{`${nb(m, 1)} °C`}</text>
      <text x="267" y="90" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#dcfce7">microcontrôleur</text>
      {/* relais */}
      <path d="M 267 100 V 132" stroke="#111827" strokeWidth="2.2"/>
      <g filter="url(#tr-ombre2)"><rect x="222" y="132" width="90" height="64" rx="8" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.6"/></g>
      {[0, 1, 2, 3].map(i => <path key={i} d={`M 236 ${146 + i * 9} q 8 4 0 9`} fill="none" stroke="#b45309" strokeWidth="2"/>)}
      <circle cx="262" cy="176" r="3" fill="#111827"/><circle cx="296" cy="176" r="3" fill="#111827"/>
      <line x1="262" y1="176" x2={y ? 296 : 290} y2={y ? 176 : 156} stroke="#111827" strokeWidth="2.6" strokeLinecap="round"/>
      <text x="300" y="248" textAnchor="middle" fontSize="13" fontWeight="800" fill={y ? ORANGE : GRIS} {...halo}>{`relais ${y ? 'fermé' : 'ouvert'}`}</text>
      {/* secteur et fils vers la résistance */}
      <rect x="338" y="140" width="50" height="40" rx="6" fill="#fef3c7" stroke="#b45309"/>
      <text x="363" y="158" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={TXT}>secteur</text>
      <text x="363" y="173" textAnchor="middle" fontSize="12.5" fill={GRIS}>{`${P} W`}</text>
      <path d="M 296 176 H 338" stroke="#111827" strokeWidth="2"/>
      <path d="M 363 180 V 226 H 182 Q 176 226 176 220 V 208 H 160" fill="none" stroke={y ? ORANGE : '#111827'} strokeWidth="2"/>
      <path d="M 262 176 V 222 H 180" fill="none" stroke="#111827" strokeWidth="2" opacity="0.6"/>
    </svg>);
}

// ---------- caractéristique de transfert Y = f(X) ----------
// regle : { type: 'un', c } ou { type: 'deux', bas, haut } ; points : [{ x, y, sens }] (sens : 'monte' ou 'descend')
export function GrapheTOR({ xmin, xmax, regle = null, points = [], libX = 'T (°C)', etiquettes = ['0 %', '100 %'], inverse = false, aria }) {
  const X0 = 64, X1 = 384, Y0 = 200, Y1 = 60;
  const X = x => X0 + (x - xmin) / (xmax - xmin) * (X1 - X0), Y = v => (v ? Y1 : Y0);
  const pas = (xmax - xmin) > 30 ? 10 : (xmax - xmin) > 12 ? 4 : 2;
  const ticks = []; for (let x = Math.ceil(xmin / pas) * pas; x <= xmax + 1e-9; x += pas) ticks.push(x);
  const fl = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), xm = (x1 + x2) / 2, ym = (y1 + y2) / 2; return <polygon points={`${xm + 7 * Math.cos(a)},${ym + 7 * Math.sin(a)} ${xm - 6 * Math.cos(a - 0.5)},${ym - 6 * Math.sin(a - 0.5)} ${xm - 6 * Math.cos(a + 0.5)},${ym - 6 * Math.sin(a + 0.5)}`} fill={c}/>; };
  const lignes = [];
  if (regle && regle.type === 'un') {
    const c = X(regle.c), [g, d] = inverse ? [0, 1] : [1, 0];
    lignes.push(<path key="u" d={`M ${X0} ${Y(g)} H ${c} V ${Y(d)} H ${X1}`} fill="none" stroke={BLEU} strokeWidth="3.2"/>);
  }
  if (regle && regle.type === 'deux') {
    const b = X(regle.bas), h = X(regle.haut), [Ya, Yb] = inverse ? [Y0, Y1] : [Y1, Y0];   // sortie à gauche (basse température), puis à droite
    lignes.push(<g key="d"><path d={`M ${X0} ${Ya} H ${h} V ${Yb} H ${X1}`} fill="none" stroke={ORANGE} strokeWidth="3.2"/><path d={`M ${X1} ${Yb} H ${b} V ${Ya}`} fill="none" stroke={VIOLET} strokeWidth="3.2" strokeDasharray="7 5"/>
      {fl(X0, Ya, h, Ya, ORANGE)}{fl(h, Ya, h, Yb, ORANGE)}{fl(X1, Yb, b, Yb, VIOLET)}{fl(b, Yb, b, Ya, VIOLET)}
      <text x={h + 5} y={(Y0 + Y1) / 2} fontSize="13" fontWeight="800" fill={ORANGE} {...halo}>seuil haut</text>
      <text x={b - 5} y={(Y0 + Y1) / 2 + 18} textAnchor="end" fontSize="13" fontWeight="800" fill={VIOLET} {...halo}>seuil bas</text></g>);
  }
  return (
    <svg viewBox="0 0 400 250" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 14 }}>
      {ticks.map(x => <line key={x} x1={X(x)} x2={X(x)} y1={Y1 - 16} y2={Y0} stroke="#eef2f7"/>)}
      <line x1={X0} y1={Y0 + 10} x2={X1 + 6} y2={Y0 + 10} stroke={TXT} strokeWidth="1.8"/><line x1={X0} y1={Y0 + 10} x2={X0} y2={Y1 - 24} stroke={TXT} strokeWidth="1.8"/>
      {ticks.map(x => <text key={x} x={X(x)} y={Y0 + 28} textAnchor="middle" fontSize="14" fill={TXT}>{nb(x, 0)}</text>)}
      <text x={X1} y={Y0 + 46} textAnchor="end" fontSize="14.5" fontWeight="800" fill={TXT}>{libX}</text>
      <text x={X0 - 8} y={Y0 + 5} textAnchor="end" fontSize="14" fontWeight="700" fill={TXT}>{etiquettes[0]}</text>
      <text x={X0 - 8} y={Y1 + 5} textAnchor="end" fontSize="14" fontWeight="700" fill={TXT}>{etiquettes[1]}</text>
      <text x={X0 + 6} y={Y1 - 30} fontSize="14.5" fontWeight="800" fill={TXT}>sortie</text>
      {lignes}
      {points.filter(p => p.x >= xmin && p.x <= xmax).map((p, i, t) => <circle key={i} className={i === t.length - 1 ? 'tr-fondu' : undefined} cx={X(p.x)} cy={Y(p.y)} r="5.5" fill={p.sens === 'descend' ? '#fff' : BLEU} stroke={p.sens === 'descend' ? VIOLET : BLEU} strokeWidth="2.4"/>)}
    </svg>);
}

// ---------- chronogrammes T(t) et Y(t) ----------
export function GrapheTemps({ images, tCur, duree, seuils = [], tmin = 18, tmax = 45, aria, mesure = true, secondes = false, libEau = 'eau', t0 = 0, pasX = null, libCmd = null, curseur = false }) {
  const X0 = 52, X1 = 386, A0 = 196, A1 = 18, B0 = 262, B1 = 222;
  const X = t => X0 + (t - t0) / duree * (X1 - X0), Y = T => A0 - (T - tmin) / (tmax - tmin) * (A0 - A1);
  const vis = images.filter(f => f.t <= tCur && f.t >= t0);
  const chemin = cle => vis.map((f, i) => `${i ? 'L' : 'M'} ${X(f.t).toFixed(1)} ${Y(Math.max(tmin, Math.min(tmax, f[cle]))).toFixed(1)}`).join(' ');
  let cr = ''; vis.forEach((f, i) => { const yy = f.y ? B1 : B0; cr += i ? ` H ${X(f.t).toFixed(1)} V ${yy}` : `M ${X(f.t).toFixed(1)} ${yy}`; });
  const pasT = (tmax - tmin) > 20 ? 5 : (tmax - tmin) > 8 ? 2 : 1;
  const gt = []; for (let T = Math.ceil(tmin / pasT) * pasT; T <= tmax; T += pasT) gt.push(T);
  const div = secondes ? 1 : 60, pasMin = pasX || (secondes ? (duree > 90 ? 20 : 10) : duree > 2700 ? 10 : 5);
  const gx = []; for (let mn = Math.ceil(t0 / div / pasMin - 1e-9) * pasMin; mn <= (t0 + duree) / div + 1e-9; mn += pasMin) gx.push(Math.round(mn * 100) / 100);
  const der = vis[vis.length - 1];
  return (
    <svg viewBox="0 0 400 296" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 14 }}>
      <defs><clipPath id="tr-zt"><rect x={X0} y={A1} width={X1 - X0} height={A0 - A1}/></clipPath></defs>
      {gt.map(T => <g key={T}><line x1={X0} x2={X1} y1={Y(T)} y2={Y(T)} stroke="#eef2f7"/><text x={X0 - 6} y={Y(T) + 5} textAnchor="end" fontSize="13.5" fill={TXT}>{T}</text></g>)}
      {gx.map(mn => <g key={mn}><line x1={X(mn * div)} x2={X(mn * div)} y1={A1} y2={B0} stroke="#f1f5f9"/><text x={X(mn * div)} y={B0 + 17} textAnchor="middle" fontSize="13.5" fill={TXT}>{mn}</text></g>)}
      <line x1={X0} y1={A0} x2={X1} y2={A0} stroke={TXT} strokeWidth="1.5"/><line x1={X0} y1={A0} x2={X0} y2={A1 - 4} stroke={TXT} strokeWidth="1.5"/>
      <text x={X0 + 6} y={A1 + 2} fontSize="14" fontWeight="800" fill={TXT}>T (°C)</text>
      <text x={X1} y={B0 + 33} textAnchor="end" fontSize="14" fontWeight="800" fill={TXT}>{secondes ? 't (s)' : 't (min)'}</text>
      {seuils.map((s, i) => <g key={i}><line x1={X0} x2={X1} y1={Y(s.v)} y2={Y(s.v)} stroke={s.c} strokeWidth="1.8" strokeDasharray="6 4"/><text x={X1 - 2} y={Y(s.v) + (s.dessous ? 16 : -6)} textAnchor="end" fontSize="13" fontWeight="800" fill={s.c} {...halo}>{s.nom}</text></g>)}
      <g clipPath="url(#tr-zt)">
        <path d={chemin('T')} fill="none" stroke={BLEU} strokeWidth="2.6" strokeLinejoin="round"/>
        {mesure && <path d={chemin('m')} fill="none" stroke={ORANGE} strokeWidth="1.2" opacity="0.85"/>}
      </g>
      <line x1={X0} y1={B0} x2={X1} y2={B0} stroke={TXT} strokeWidth="1.5"/>
      <text x={X0 - 6} y={B1 + 5} textAnchor="end" fontSize="12.5" fontWeight="700" fill={TXT}>100 %</text><text x={X0 - 6} y={B0 + 4} textAnchor="end" fontSize="12.5" fontWeight="700" fill={TXT}>0</text>
      <path d={cr} fill="none" stroke={VERT} strokeWidth="2"/>
      <text x={X0 + 6} y={B1 - 6} fontSize="13" fontWeight="800" fill={VERT} {...halo}>{libCmd || (secondes ? 'alarme' : 'commande du relais')}</text>
      {curseur && der && <line x1={X(der.t)} x2={X(der.t)} y1={A1} y2={B0} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3"/>}
      {der && <circle cx={X(der.t)} cy={Y(Math.max(tmin, Math.min(tmax, der.T)))} r="4.5" fill={BLEU}/>}
      <text x={X0 + 92} y={A1 + 2} fontSize="12.5" fontWeight="700" fill={BLEU}>{mesure ? `— ${libEau}` : '— température mesurée'}</text>
      {mesure && <text x={X0 + 150} y={A1 + 2} fontSize="12.5" fontWeight="700" fill={ORANGE}>— mesure de la sonde</text>}
    </svg>);
}

// ---------- programme du microcontrôleur (valeurs modifiables) ----------
export function CodeTor({ variante, valeurs, onChange, editable = false, pause = 1 }) {
  const champ = (cle, aria) => editable
    ? <input aria-label={aria} inputMode="decimal" value={valeurs[cle] ?? ''} onChange={ev => onChange && onChange(cle, ev.target.value)}/>
    : <span className="n">{valeurs[cle]}</span>;
  if (variante === 'alerte') return (
    <pre className="tr-code" aria-label="Programme du microcontrôleur de l’alarme">
      <span className="k">SEUIL</span> = {champ('seuil', 'Valeur du seuil en °C')}        <span className="c"># température d’alerte en °C</span>{'\n'}
      <span className="k">while</span> True:{'\n'}
      {'    '}N = can.read()                <span className="c"># nombre de 0 à 4095</span>{'\n'}
      {'    '}U = N * 3.3 / 4095            <span className="c"># tension en V</span>{'\n'}
      {'    '}T = (U - 0.500) / 0.010       <span className="c"># température en °C</span>{'\n'}
      {'    '}<span className="k">if</span> T {'>'} SEUIL:{'\n'}
      {'        '}alarme.on(){'\n'}
      {'    '}<span className="k">else</span>:{'\n'}
      {'        '}alarme.off(){'\n'}
      {'    '}sleep(1)
    </pre>);
  if (variante === 'n') return (
    <pre className="tr-code" aria-label="Programme qui compare directement le nombre N">
      <span className="k">SEUIL_N</span> = {champ('seuilN', 'Valeur du seuil en nombre N')}       <span className="c"># seuil exprimé en nombre N</span>{'\n'}
      <span className="k">while</span> True:{'\n'}
      {'    '}N = can.read()                <span className="c"># nombre de 0 à 4095</span>{'\n'}
      {'    '}<span className="k">if</span> N {valeurs.sens === 'au-dessous de' ? '<' : '>'} SEUIL_N:{'\n'}
      {'        '}alarme.on(){'\n'}
      {'    '}<span className="k">else</span>:{'\n'}
      {'        '}alarme.off(){'\n'}
      {'    '}sleep(1)
    </pre>);
  if (variante === 'un') return (
    <pre className="tr-code" aria-label="Programme de régulation à un seuil">
      <span className="k">SEUIL</span> = {champ('seuil', 'Valeur du seuil en °C')}        <span className="c"># en °C</span>{'\n'}
      <span className="k">while</span> True:{'\n'}
      {'    '}T = mesure()                 <span className="c"># température lue par la sonde</span>{'\n'}
      {'    '}<span className="k">if</span> T {'<'} SEUIL:{'\n'}
      {'        '}relais.on()               <span className="c"># on chauffe</span>{'\n'}
      {'    '}<span className="k">else</span>:{'\n'}
      {'        '}relais.off()              <span className="c"># on arrête</span>{'\n'}
      {'    '}sleep({pause})
    </pre>);
  if (variante === 'detect') return (
    <pre className="tr-code" aria-label="Programme de détection à seuil programmable">
      <span className="k">SEUIL_ALERTE</span> = {champ('seuil', 'Valeur du seuil d’alerte en °C')}   <span className="c"># en °C</span>{'\n'}
      <span className="k">while</span> True:{'\n'}
      {'    '}T = mesure()                 <span className="c"># température lue par la sonde</span>{'\n'}
      {'    '}<span className="k">if</span> T {'>'} SEUIL_ALERTE:{'\n'}
      {'        '}voyant.on()               <span className="c"># signal d’avertissement</span>{'\n'}
      {'    '}<span className="k">else</span>:{'\n'}
      {'        '}voyant.off(){'\n'}
      {'    '}sleep({pause})
    </pre>);
  return (
    <pre className="tr-code" aria-label="Programme de régulation à deux seuils">
      <span className="k">SEUIL_BAS</span> = {champ('bas', 'Seuil bas en °C')}   <span className="c"># en °C</span>{'\n'}
      <span className="k">SEUIL_HAUT</span> = {champ('haut', 'Seuil haut en °C')}  <span className="c"># en °C</span>{'\n'}
      <span className="k">while</span> True:{'\n'}
      {'    '}T = mesure()                 <span className="c"># température lue par la sonde</span>{'\n'}
      {'    '}<span className="k">if</span> T {'<'} SEUIL_BAS:{'\n'}
      {'        '}relais.on()               <span className="c"># on chauffe</span>{'\n'}
      {'    '}<span className="k">if</span> T {'>'} SEUIL_HAUT:{'\n'}
      {'        '}relais.off()              <span className="c"># on arrête</span>{'\n'}
      {'    '}sleep({pause})                     <span className="c"># entre les deux : on ne change rien</span>
    </pre>);
}
export { NB };
