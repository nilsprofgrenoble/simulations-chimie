// Deux gestes du contrôle qu'on ne pouvait pas faire à l'écran : compléter un algorigramme (type « trous ») et tracer une commande sous T(t) (type « chrono »).
import { KIT } from '../commun';
import { AQUA } from './regDsExos';

const ENCRE = '#0f172a', GRIS = '#475569', VERT = '#15803d', ROUGE = '#b91c1c', BLEU = '#0b4f94';
const txt = { fill: ENCRE, fontSize: 17, fontWeight: 600, textAnchor: 'middle' };

export const trousOk = (e, rep = {}) => e.zones.every(z => rep[z.id] === z.bonne);
export const chronoOk = (e, rep = []) => e.solution.every((v, i) => !!rep[i] === v);

const Fleche = ({ d }) => <path d={d} fill="none" stroke={ENCRE} strokeWidth="2.2" markerEnd="url(#dsr-fl)"/>;

export function TrousEtape({ e, val = {}, onChange, corrige, voir }) {
  const nom = z => e.choix[z.choix].find(c => c[0] === (voir ? z.bonne : val[z.id]))?.[1];
  const couleur = z => (voir ? VERT : corrige && val[z.id] ? (val[z.id] === z.bonne ? VERT : ROUGE) : BLEU);
  const fond = z => ({ [VERT]: '#dcfce7', [ROUGE]: '#fee2e2' }[couleur(z)] || 'white');
  const [c1, a1, c2, a2] = e.zones;
  const losange = (z, n, cy) => (
    <g>
      <polygon points={`150,${cy - 48} 262,${cy} 150,${cy + 48} 38,${cy}`} fill={fond(z)} stroke={couleur(z)} strokeWidth="2.4"/>
      <text x="150" y={cy + 6} {...txt}>{nom(z) || `case ${n}`}</text>
    </g>);
  const boite = (z, n, cy) => (
    <g>
      <rect x="298" y={cy - 26} width="164" height="52" rx="6" fill={fond(z)} stroke={couleur(z)} strokeWidth="2.4"/>
      <text x="380" y={cy + 6} {...txt}>{nom(z) || `case ${n}`}</text>
    </g>);
  return (
    <div data-trous style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <svg viewBox="0 0 480 430" role="img" aria-label="Algorigramme : mesurer T, puis deux tests successifs ; les quatre cases numérotées sont à compléter" style={{ width: '100%', maxWidth: 480, margin: '0 auto', display: 'block' }}>
        <defs><marker id="dsr-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill={ENCRE}/></marker></defs>
        <rect x="80" y="12" width="140" height="42" rx="6" fill="#f1f5f9" stroke={ENCRE} strokeWidth="2.2"/><text x="150" y="39" {...txt}>Mesurer T</text>
        <Fleche d="M150 54V78"/>
        {losange(c1, 1, 128)}
        <Fleche d="M262 128H296"/><text x="279" y="118" {...txt} fontSize="16">oui</text>
        {boite(a1, 2, 128)}
        <Fleche d="M150 176V212"/><text x="171" y="200" {...txt} fontSize="16">non</text>
        {losange(c2, 3, 262)}
        <Fleche d="M262 262H296"/><text x="279" y="252" {...txt} fontSize="16">oui</text>
        {boite(a2, 4, 262)}
        <Fleche d="M150 310V346"/><text x="171" y="334" {...txt} fontSize="16">non</text>
        <rect x="60" y="348" width="180" height="42" rx="6" fill="#f1f5f9" stroke={ENCRE} strokeWidth="2.2"/><text x="150" y="375" {...txt}>ne rien changer</text>
        <path d="M462 128H472V414H16" fill="none" stroke={ENCRE} strokeWidth="2.2"/><path d="M462 262H472M150 390V414" fill="none" stroke={ENCRE} strokeWidth="2.2"/>
        <Fleche d="M16 414V33H78"/>
      </svg>
      {e.zones.map((z, i) => (
        <label key={z.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
          <span style={{ minWidth: 56, fontWeight: 700 }}>case {i + 1}</span>
          <select data-zone={z.id} value={val[z.id] || ''} onChange={x => onChange({ ...val, [z.id]: x.target.value })}
            style={{ fontSize: 15, padding: '5px 6px', borderRadius: 6, border: `1.5px solid ${KIT.bord}`, background: 'white', flex: 1, maxWidth: 260 }}>
            <option value="">à choisir</option>
            {e.choix[z.choix].map(([id, t]) => <option key={id} value={id}>{t}</option>)}
          </select>
        </label>))}
    </div>);
}

// Courbe T(t) et, dessous, une case par minute : on touche les minutes où la commande vaut 100 %.
const X0 = 52, W = 414, pas = W / AQUA.duree;
const x = t => X0 + t * pas;
const y = T => 24 + (27 - T) * 50;   // 27 °C en haut, 23 °C en bas
export function ChronoEtape({ e, val = [], onChange, corrige, voir }) {
  const trace = voir ? e.solution : e.solution.map((_, i) => !!val[i]);
  const bascule = i => { const v = e.solution.map((_, k) => !!val[k]); v[i] = !v[i]; onChange(v); };
  const yc = c => (c ? 268 : 318);
  let d = `M ${x(0)} ${yc(trace[0])}`;
  trace.forEach((c, i) => { d += ` V ${yc(c)} H ${x(i + 1)}`; });
  return (
    <div data-chrono>
      <svg viewBox="0 0 480 372" role="img" aria-label="Température en fonction du temps avec les deux seuils, et au-dessous la commande à tracer minute par minute" style={{ width: '100%', maxWidth: 560, margin: '0 auto', display: 'block', touchAction: 'manipulation', userSelect: 'none' }}>
        {[23, 24, 25, 26, 27].map(T => <g key={T}><line x1={X0} y1={y(T)} x2={X0 + W} y2={y(T)} stroke="#e2e8f0" strokeWidth="1.2"/><text x={X0 - 8} y={y(T) + 6} {...txt} textAnchor="end" fontSize="16">{T}</text></g>)}
        {Array.from({ length: AQUA.duree + 1 }, (_, t) => <line key={t} x1={x(t)} y1={24} x2={x(t)} y2={318} stroke="#e2e8f0" strokeWidth="1.2"/>)}
        {[AQUA.seuilBas, AQUA.seuilHaut].map(T => <line key={T} x1={X0} y1={y(T)} x2={X0 + W} y2={y(T)} stroke="#b45309" strokeWidth="2" strokeDasharray="7 5"/>)}
        <polyline points={AQUA.points.map(([t, T]) => `${x(t)},${y(T)}`).join(' ')} fill="none" stroke={ROUGE} strokeWidth="3" strokeLinejoin="round"/>
        <line x1={X0} y1={24} x2={X0} y2={224} stroke={ENCRE} strokeWidth="2"/>
        <text x={X0 + 12} y={16} {...txt} textAnchor="start" fontSize="16">T (°C)</text>
        <text x={X0 - 44} y={248} {...txt} textAnchor="start" fontSize="16">commande (%)</text>
        <text x={X0 - 8} y={274} {...txt} textAnchor="end" fontSize="16">100</text><text x={X0 - 8} y={324} {...txt} textAnchor="end" fontSize="16">0</text>
        <line x1={X0} y1={318} x2={X0 + W} y2={318} stroke={ENCRE} strokeWidth="2"/>
        {[0, 2, 4, 6, 8, 10, 12, 14].map(t => <text key={t} x={x(t)} y={340} {...txt} fontSize="16">{t}</text>)}
        <text x={X0 + W} y={364} {...txt} textAnchor="end" fontSize="16">t (min)</text>
        {trace.map((c, i) => <rect key={i} x={x(i)} y={260} width={pas} height={58} fill={corrige && !voir && c && !e.solution[i] ? '#fecaca' : c ? '#dbeafe' : 'transparent'}/>)}
        <path d={d} fill="none" stroke={voir ? VERT : BLEU} strokeWidth="3.4" strokeLinejoin="round"/>
        {e.solution.map((_, i) => (
          <rect key={i} data-minute={i} x={x(i)} y={256} width={pas} height={68} fill="transparent" role="checkbox" aria-checked={trace[i]} tabIndex={0} aria-label={`De ${i} à ${i + 1} minute : commande à 100 %`}
            onClick={() => !voir && bascule(i)} onKeyDown={k => { if (!voir && (k.key === ' ' || k.key === 'Enter')) { k.preventDefault(); bascule(i); } }} style={{ cursor: 'pointer' }}/>))}
      </svg>
      <div style={{ fontSize: 12.5, color: GRIS }}>Un toucher met la minute à 100 %, un second la remet à 0 %.</div>
    </div>);
}
