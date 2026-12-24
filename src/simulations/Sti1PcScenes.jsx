// Scènes, cartes et schémas d'exercices de la simulation 504 (TP pouvoir calorifique, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti1PcModele";

const { NB, nbf, fixe, COMBUSTIBLES } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });

// Montage : brûleur sur la balance, récipient d’eau avec thermomètre
export function SceneMontage({ comb = 'ethanol', montage = 'paravent', meau = 0.2, temp = M.THETA0, masse, allume, cacheMasse, cacheTemp, sansMasseEau, etroit }) {
  const H = 300, c = COMBUSTIBLES[comb], niveau = 40 + Math.min(meau, 0.3) * 150, m = masse ?? c.m0;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="1" aria-label={`${c.brûleur} allumée ${allume ? '' : 'non '}sous un récipient d’eau, posée sur une balance.`}>
      <style>{'.pc-f{animation:pc-v .28s ease-in-out infinite alternate;transform-origin:center bottom;transform-box:fill-box}@keyframes pc-v{from{transform:scale(1,1)}to{transform:scale(.9,1.12)}}@media (prefers-reduced-motion:reduce){.pc-f{animation:none}}'}</style>
      {montage !== 'nu' && <g stroke="#94a3b8" strokeWidth="7" fill="none" strokeLinecap="round"><path d="M132,70 V226"/><path d="M288,70 V226"/></g>}
      <path d={`M150,44 V${44 + 92} H270 V44`} fill="#fff" stroke="#334155" strokeWidth="3"/>
      <rect x="152" y={136 - niveau * 0.9} width="116" height={niveau * 0.9 - 2} fill="#bae6fd"/>
      {montage === 'couvercle' && <rect x="142" y="36" width="136" height="10" rx="4" fill="#64748b"/>}
      <rect x="236" y="14" width="10" height="112" rx="5" fill="#fff" stroke="#334155" strokeWidth="2"/><circle cx="241" cy="126" r="8" fill={ROUGE}/>
      <T x={204} y={118} s={16}>{sansMasseEau ? 'eau' : `eau : ${nbf(meau * 1000, 0)}${NB}g`}</T>
      {allume && <path className="pc-f" d="M210,190 C190,176 204,162 210,142 C216,162 230,176 210,190 Z" fill="#fb923c" stroke="#ea580c" strokeWidth="2"/>}
      {comb === 'ethanol' ? <><path d="M178,226 C178,196 196,196 200,196 H220 C224,196 242,196 242,226 Z" fill="#fde68a" stroke="#92400e" strokeWidth="3"/><rect x="204" y="188" width="12" height="10" fill="#475569"/></>
        : comb === 'paraffine' ? <><rect x="198" y="192" width="24" height="34" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="3"/><line x1="210" x2="210" y1="192" y2="186" stroke={ENCRE} strokeWidth="2.5"/></>
          : <><rect x="196" y="194" width="28" height="32" rx="6" fill="#22c55e" stroke="#14532d" strokeWidth="3"/><rect x="202" y="188" width="16" height="8" fill="#94a3b8"/></>}
      <path d="M150,226 H270 L284,262 H136 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/>
      <rect x="168" y="234" width="84" height="22" rx="5" fill="#0f172a"/>
      <text x="210" y="251" textAnchor="middle" fontSize="17" fontWeight="800" fill="#86efac">{cacheMasse ? '– – –' : `${fixe(m, 2)} g`}</text>
      <T x={388} y={70} s={17} c={GRIS}>thermomètre</T><T x={388} y={100} s={22} c={ORANGE}>{cacheTemp ? '– –' : `${fixe(temp, 1)}`}{NB}°C</T>
      <T x={70} y={250} s={17} c={GRIS}>balance</T><T x={66} y={204} s={16}>{c.brûleur}</T>
      <T x={230} y={290} s={16} c={BLEU}>{c.nom} · {M.MONTAGES[montage].nom}</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteMesure = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="On pèse le brûleur avant et après pour trouver la masse brûlée, et on mesure la température de l’eau avant et après.">
    <C x={150} y={26} c={ORANGE}>peser avant et après</C><C x={150} y={48} w={600}>masse brûlée = m₁ − m₂</C><C x={150} y={76} c={BLEU}>relever la température avant et après</C><C x={150} y={98} w={600}>Q = m(eau) × c × Δθ</C></svg>);
export const CartePc = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Pouvoir calorifique : énergie libérée divisée par la masse de combustible brûlée, en kilojoules par kilogramme.">
    <C x={150} y={28} s={18} c={ORANGE}>PC = Q divisée par m</C><C x={150} y={54} w={600}>en kJ·kg⁻¹ (m : combustible brûlé)</C><C x={150} y={80} w={600}>Q libérée = PC × m</C></svg>);
export const CartePertes = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="La valeur mesurée est plus faible que la valeur de référence car une partie de l’énergie chauffe l’air et le récipient. Un paravent et un couvercle réduisent les pertes. Aérer pour éviter le monoxyde de carbone.">
    <C x={150} y={26} c={ROUGE}>pertes : air, récipient</C><C x={150} y={48} w={600}>la mesure est plus faible que la table</C><C x={150} y={76} c={VERT}>paravent et couvercle : moins de pertes</C><C x={150} y={98} w={600}>aérer : risque de monoxyde de carbone</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti1Pc({ titre, comb = 'ethanol', montage = 'paravent', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}><SceneMontage comb={comb} montage={montage} allume cacheMasse cacheTemp sansMasseEau etroit/>
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
