// Scènes, cartes et schémas d'exercices de la simulation 513 (TP bilan thermique d'une enceinte, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT, Fleche } from "./Sti2dPileCommun";
import * as M from "./sti1EnModele";

const { NB, fixe, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Sonde = ({ x, y, val, nom, muet }) => <g><line x1={x} y1={y} x2={x} y2={y + 34} stroke="#334155" strokeWidth="5" strokeLinecap="round"/><circle cx={x} cy={y + 38} r="6" fill={ROUGE}/><rect x={x - 44} y={y - 34} width="88" height="30" rx="6" fill="#0f172a"/><text x={x} y={y - 13} textAnchor="middle" fontSize="17" fontWeight="800" fill="#86efac">{muet || val === undefined ? '– –' : `${fixe(val, 1)} °C`}</text><T x={x} y={y + 64} s={15} c={GRIS}>{nom}</T></g>;

export function SceneEnceinte({ ti, te, U = 0, paroi = 'mince', sondes = true, flux, muet, etroit }) {
  const H = 270, e = paroi === 'épaisse' ? 26 : 12;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="19" aria-label="Une enceinte isolée contenant une résistance chauffante, avec une sonde de température à l’intérieur et une à l’extérieur.">
      <rect x="40" y="40" width="270" height="180" rx="10" fill="#fde68a" stroke="#334155" strokeWidth="2.5"/>
      <rect x={40 + e} y={40 + e} width={270 - 2 * e} height={180 - 2 * e} rx="6" fill={U > 0 ? '#fff7ed' : '#fff'} stroke="#334155" strokeWidth="1.5"/>
      <path d="M90,170 l8,-18 l10,18 l10,-18 l10,18 l10,-18 l8,18" fill="none" stroke={U > 0 ? ROUGE : '#94a3b8'} strokeWidth="4"/>
      <T x={118} y={188} s={14} c={U > 0 ? ROUGE : GRIS}>{muet ? 'résistance' : U > 0 ? `${U} V · ${nbf(M.INTENSITE(U))} A` : 'éteinte'}</T>
      {sondes && <Sonde x={220} y={108} val={ti} nom="dedans" muet={muet}/>}
      {sondes && <Sonde x={392} y={108} val={te} nom="dehors" muet={muet}/>}
      {flux && <g><Fleche x1={300} y1={66} x2={380} y2={52} c={ORANGE}/><T x={376} y={30} s={15} c={ORANGE}>{muet ? 'flux' : `flux ${nbf(flux, 1)} W`}</T></g>}
      <T x={175} y={250} s={15}>{muet ? 'enceinte' : `enceinte à paroi ${paroi}`}</T>
    </svg>);
}

export function SceneCourbe({ t, U, paroi, ext, muet, etroit }) {
  const H = 230, X = v => 56 + v * 6.4, Y = v => 190 - (v - 0) * 2.4;
  const pts = []; for (let i = 0; i <= t; i += 1) pts.push(`${pts.length ? 'L' : 'M'}${X(i).toFixed(1)},${Y(M.temp(i, U, paroi, ext)).toFixed(1)}`);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="20" aria-label="Courbe de la température intérieure au cours du temps : elle monte puis se stabilise.">
      <line x1="56" x2="446" y1="190" y2="190" stroke={ENCRE} strokeWidth="2"/><line x1="56" x2="56" y1="20" y2="190" stroke={ENCRE} strokeWidth="2"/>
      {[20, 40, 60].map(v => <g key={v}><line x1="56" x2="446" y1={Y(v)} y2={Y(v)} stroke="#cbd5e1"/><T x={38} y={Y(v) + 5} s={14} c={GRIS}>{v}</T></g>)}
      {[0, 20, 40, 60].map(v => <T key={v} x={X(v)} y={210} s={14} c={GRIS}>{v}</T>)}
      <T x={60} y={14} s={14} a="start">{muet ? 'température' : 'température dedans (°C)'}</T><T x={446} y={226} s={14} a="end">temps (min)</T>
      {!muet && <path d={pts.join(' ')} fill="none" stroke={ROUGE} strokeWidth="3.5"/>}
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteTemp = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Température en kelvin : température Celsius plus 273. Sonde au centre, loin du chauffage.">
    <C x={150} y={28} c={ORANGE}>T (K) = θ (°C) + 273</C><C x={150} y={54} w={600}>sonde au centre, loin du chauffage</C><C x={150} y={78} w={600}>attendre qu’elle se stabilise</C></svg>);
export const CarteStationnaire = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Régime stationnaire : les températures ne varient plus et la puissance apportée égale la puissance perdue.">
    <C x={150} y={28} c={VERT}>régime stationnaire : températures fixes</C><C x={150} y={56} c={ORANGE}>puissance apportée = flux perdu</C><C x={150} y={86} c={BLEU}>apportée : P = U × I</C></svg>);
export const CarteParoi = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Résistance thermique : écart de température divisé par le flux. Plus elle est grande, mieux l’enceinte est isolée.">
    <C x={150} y={28} c={ORANGE}>R = écart de température par le flux</C><C x={150} y={54} c={BLEU}>unité : K·W⁻¹</C><C x={150} y={80} w={600}>R grande : bonne isolation</C></svg>);

export function SchemaSti1En({ titre, objet = 'enceinte', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{objet === 'courbe' ? <SceneCourbe t={0} U={12} paroi="mince" ext={20} muet etroit/> : <SceneEnceinte U={12} muet etroit/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
