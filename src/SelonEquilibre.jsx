import { NOMS, evolue, vitesses, quotient, K } from './selonEquilibre';

// ====================================================
//  « SELON VOUS », série « équilibre » : compositions en barres et vitesses des deux réactions opposées. Textes et calculs : selonEquilibre.js.
// ====================================================
const TXT = '#1e293b', FOND = '#eff6ff', COUL = ['#1d4ed8', '#c2410c', '#15803d', '#0e7490'];
const mol = v => (v < 0.005 ? '0' : v.toFixed(2).replace('.', ','));
const Mot = ({ x, y, a = 'middle', s = 15, c = TXT, halo, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c} stroke={halo} strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">{children}</text>;

// Barres : n, composition ; repere, composition de départ en pointillés
function Barres({ n, repere, x0, pas, l, bas, u, s, valeurs }) {
  return <><path d={`M${x0 - pas / 2 + 4} ${bas}H${x0 + pas * 3.5 - 4}`} stroke="#64748b" strokeWidth="2"/>
    {n.map((v, i) => { const x = x0 + i * pas, h = v * u; return <g key={i}>
      <rect x={x - l / 2} y={bas - h} width={l} height={h} fill={COUL[i]} rx="3"/>
      {repere && repere[i] > 0 && <rect x={x - l / 2 - 4} y={bas - repere[i] * u} width={l + 8} height={repere[i] * u} fill="none" stroke="#475569" strokeWidth="1.8" strokeDasharray="5 4"/>}
      <Mot x={x} y={bas + s + 3} s={s} c={COUL[i]}>{NOMS[i]}</Mot>
      {valeurs && <Mot x={x} y={bas - h - 6} s={s} halo={FOND}>{mol(v)} mol</Mot>}</g>; })}</>;
}

/** Petit schéma d'une réponse possible : la composition finale. */
export function SchemaEquilibre({ a, o }) {
  return <svg viewBox="0 0 240 124" aria-hidden="true" style={{ width: '100%', display: 'block' }}><Barres n={o.fin} repere={a.depart} x0={36} pas={56} l={28} bas={104} u={138} s={14}/></svg>;
}

/** La composition de départ. */
export function SituationEquilibre({ a }) {
  const ajout = a.avant && a.depart[0] - a.avant[0];
  return <svg viewBox="0 0 480 160" role="img" aria-label={`Au départ : ${a.depart.map((v, i) => `${NOMS[i]} ${mol(v)} mol`).join(', ')}.`} style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', borderRadius: 12, background: FOND }}>
    <Barres n={a.depart} x0={75} pas={110} l={54} bas={132} u={170} s={16} valeurs/>
    {ajout > 0 && <><rect x={48} y={132 - a.depart[0] * 170} width="54" height={ajout * 170} fill="#93c5fd" stroke={COUL[0]} strokeWidth="2"/><Mot x={114} y={72} a="start" s={16} c={COUL[0]}>ajout</Mot></>}</svg>;
}

const Vitesse = ({ y, v, sens, nom, c }) => { const L = 26 + v * 330, x = 112; return <><Mot x={14} y={y + 5} a="start" s={15.5} c={c}>{nom}</Mot>
  {v < 0.002 ? <Mot x={x} y={y + 5} a="start" s={15.5}>0</Mot> : sens > 0
    ? <path d={`M${x} ${y - 4}H${x + L - 14}v-6L${x + L} ${y}l-14 10v-6H${x}z`} fill={c}/> : <path d={`M${x + L} ${y - 4}H${x + 14}v-6L${x} ${y}l14 10v-6H${x + L}z`} fill={c}/>}</>; };
/** vrai : la transformation réelle, depuis le départ. Sinon : ce que deviendrait la composition du schéma choisi. */
export function PisteEquilibre({ a, o, t, nom, vrai }) {
  const n = evolue(vrai ? a.depart : o.fin, Math.max(0, t - 1)), [v, w] = vitesses(n), q = quotient(n), egal = Math.abs(v - w) < 0.004;
  const mot = egal ? 'Équilibre : Qr = K, mêmes vitesses' : q < K ? 'Qr < K : la réaction directe l’emporte' : 'Qr > K : la réaction inverse l’emporte';
  return <svg viewBox="0 0 480 254" role="img" aria-label={`${nom} : ${n.map((x, i) => `${NOMS[i]} ${mol(x)} mol`).join(', ')}. ${mot}.`} data-compo={n.map(x => x.toFixed(2)).join()} style={{ width: '100%', display: 'block', borderRadius: 10, background: FOND }}>
    <Vitesse y={20} v={v} sens={1} nom="directe" c="#15803d"/><Vitesse y={46} v={w} sens={-1} nom="inverse" c="#7c3aed"/>
    <Barres n={n} repere={vrai ? a.depart : o.fin} x0={75} pas={110} l={54} bas={202} u={190} s={16} valeurs/>
    <Mot x={240} y={244} s={16.5}>{mot}</Mot></svg>;
}
export const LegendeEquilibre = () => <><span>Flèche plus longue : réaction plus rapide</span><span>Pointillés : la composition au départ</span></>;
