// Scènes, cartes et schémas d'exercices de la simulation 505 (TP énergie et rendement, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1TrModele";

const { NB, fixe } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Appareil = ({ x, y, nom, val, c }) => <g><rect x={x} y={y} width="104" height="56" rx="8" fill="#0f172a"/><text x={x + 52} y={y + 24} textAnchor="middle" fontSize="17" fontWeight="800" fill={c}>{val}</text><text x={x + 52} y={y + 46} textAnchor="middle" fontSize="16" fill="#e2e8f0">{nom}</text></g>;

// Banc moteur-treuil : générateur, ampèremètre en série, voltmètre en dérivation, moteur, masse, règle, chronomètre
export function SceneTreuil({ masse = 0.2, f = 0, U, I, t, branche = true, cacheU, cacheI, cacheT, muet, etroit }) {
  const H = 310, y = 200 - 100 * f;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="2" aria-label="Un générateur alimente un moteur qui monte une masse. Un ampèremètre, un voltmètre et un chronomètre permettent les mesures.">
      <rect x="10" y="112" width="86" height="66" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/><T x={53} y={140} s={16}>géné-</T><T x={53} y={162} s={16}>rateur</T>
      {branche && <g stroke={ENCRE} strokeWidth="2.5" fill="none">
        <path d="M53,112 V70 H126"/><path d="M178,70 H262 V116"/><path d="M53,178 V214 H262 V176"/><path d="M208,70 V214" strokeDasharray="5 4"/>
      </g>}
      {branche && <><circle cx="152" cy="70" r="26" fill="#fff" stroke={ENCRE} strokeWidth="3"/><T x={152} y={77} s={20}>A</T><circle cx="208" cy="144" r="22" fill="#fff" stroke={ENCRE} strokeWidth="3"/><T x={208} y={151} s={19}>V</T></>}
      <circle cx="262" cy="146" r="30" fill="#fde68a" stroke="#92400e" strokeWidth="3"/><T x={262} y={153} s={19}>M</T>
      <circle cx="330" cy="70" r="14" fill="#94a3b8" stroke="#334155" strokeWidth="3"/>
      <path d={`M284,126 L318,76`} stroke="#475569" strokeWidth="2"/><line x1="344" x2="344" y1="70" y2={y} stroke="#475569" strokeWidth="2.5"/>
      <rect x="322" y={y} width="44" height="30" rx="5" fill="#64748b" stroke="#1e293b" strokeWidth="2"/><text x="344" y={y + 21} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff">{muet ? 'm' : `${M.nbf(masse * 1000, 0)} g`}</text>
      <line x1="388" x2="388" y1="115" y2="215" stroke={VIOLET} strokeWidth="3"/>{[115, 215].map(v => <line key={v} x1="380" x2="396" y1={v} y2={v} stroke={VIOLET} strokeWidth="3"/>)}
      <T x={426} y={171} s={17} c={VIOLET}>{muet ? 'h' : '80 cm'}</T>
      <Appareil x={12} y={244} nom="ampèremètre" val={cacheI ? '– –' : `${fixe(I ?? 0, 2)} A`} c="#fca5a5"/>
      <Appareil x={120} y={244} nom="voltmètre" val={cacheU ? '– –' : `${fixe(U ?? 0, 2)} V`} c="#93c5fd"/>
      <Appareil x={228} y={244} nom="chrono" val={cacheT ? '– –' : `${fixe(t ?? 0, 2)} s`} c="#86efac"/>
    </svg>);
}

export function SceneBouilloire({ meau = 0.5, temp = 19, energie = 0, muet, etroit }) {
  const H = 260, niv = Math.min(meau, 1.5) * 90;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="3" aria-label="Une bouilloire électrique branchée sur un joulemètre.">
      <path d="M150,70 H290 L300,200 H140 Z" fill="#fff" stroke="#334155" strokeWidth="4"/>
      <rect x="148" y={198 - niv} width="144" height={niv} fill="#bae6fd"/>
      <path d="M290,100 C340,100 340,170 298,176" fill="none" stroke="#334155" strokeWidth="9"/>
      <rect x="146" y="200" width="148" height="18" rx="6" fill="#64748b"/>
      <T x={220} y={150} s={18}>{muet ? 'eau' : `eau : ${M.nbf(meau, 2)}${NB}kg`}</T>
      <Appareil x={14} y={110} nom="joulemètre" val={muet ? '– –' : `${M.nbf(energie / 1000, 1)} kJ`} c="#fcd34d"/>
      <path d="M66,166 V209 H146" stroke={ENCRE} strokeWidth="3" fill="none"/>
      <T x={392} y={90} s={17} c={GRIS}>thermomètre</T><T x={392} y={122} s={24} c={ORANGE}>{muet ? '– –' : fixe(temp, 1)}{NB}°C</T>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteMontage = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="L’ampèremètre se branche en série, le voltmètre en dérivation.">
    <C x={150} y={28} c={ROUGE}>ampèremètre : en série</C><C x={150} y={54} c={BLEU}>voltmètre : en dérivation</C><C x={150} y={80} w={600}>puis E = U × I × t</C></svg>);
export const CarteEnergies = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Énergie électrique reçue U I t, énergie utile m g h.">
    <C x={150} y={28} c={ORANGE}>reçue : E = U × I × t</C><C x={150} y={54} c={VERT}>utile : E = m × g × h</C><C x={150} y={80} w={600}>unités : V, A, s, kg, m, J</C></svg>);
export const CarteRendement = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Le rendement est l’énergie utile divisée par l’énergie reçue. Il est inférieur à 1. Le reste est perdu en chaleur.">
    <C x={150} y={26} s={16} c={ORANGE}>rendement = utile divisée par reçue</C><C x={150} y={50} w={600}>toujours inférieur à 100 %</C><C x={150} y={76} c={ROUGE}>le reste : chaleur et frottements</C><C x={150} y={98} w={600}>il dépend de la charge</C></svg>);

export function SchemaSti1Tr({ titre, objet = 'treuil', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>
      {objet === 'bouilloire' ? <SceneBouilloire muet etroit/> : <SceneTreuil cacheU cacheI cacheT muet etroit/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
