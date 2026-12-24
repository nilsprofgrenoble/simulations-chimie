// Scènes, cartes et schémas d'exercices de la simulation 497 « Du réseau à la prise » (terminale STI2D).
// Réutilisable : SceneReseau (centrale, transformateurs, ligne, maison), SceneTransfo (deux enroulements sans fil commun), SceneLigne (pertes dans les fils).
import { SVG, T, Fleche, haut, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import { FormuleSvg } from '../svgFrac';
import * as M from "./sti2ResModele";

const { NB, nbf, ELEMENTS } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const X = { centrale: 46, eleva: 138, ligne: 230, abaisse: 322, maison: 414 };
function Dessin({ k }) {
  if (k === 'centrale') return <g><path d="M-28,20 V-6 L-10,6 V-6 L8,6 V-28 H22 V20 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2"/><path d="M14,-32 q-6,-8 3,-12 q10,3 5,11" fill="#cbd5e1"/></g>;
  if (k === 'eleva' || k === 'abaisse') return <g><rect x="-24" y="-24" width="48" height="44" rx="7" fill="#fff" stroke="#334155" strokeWidth="2.5"/>{[-10, 10].map(d => <circle key={d} cx={d * 0.8} cy="-2" r="12" fill="none" stroke={d < 0 ? BLEU : ORANGE} strokeWidth="3"/>)}</g>;
  if (k === 'ligne') return <g><path d="M0,22 L-13,-28 M0,22 L13,-28 M-22,-18 H22 M-18,-4 H18" stroke="#475569" strokeWidth="3" fill="none"/></g>;
  return <g><path d="M-22,20 V-4 L0,-24 L22,-4 V20 Z" fill="#fde68a" stroke="#92400e" strokeWidth="2.5"/><rect x="-6" y="4" width="12" height="16" fill="#92400e"/></g>;
}

// ══════════ 1. Le réseau ══════════
export function SceneReseau({ vus = [], onSel, t = 0, niveaux, etroit }) {
  const H = 232;
  return (
    <svg {...cadre(H, etroit)} role={onSel ? 'group' : 'img'} data-scene-reseau="1" aria-label="Schéma du réseau : une centrale, un transformateur élévateur, une ligne à haute tension, un transformateur abaisseur et un refuge.">
      <line x1="46" y1="98" x2="414" y2="98" stroke="#334155" strokeWidth="3"/>
      {[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={46 + reste(t * 0.12 + i / 6, 1) * 368} cy="98" r="4" fill="#f59e0b"/>)}
      {ELEMENTS.map(([k, nom, role], i) => { const x = X[k], vu = vus.includes(k), bas = i % 2 === 1;
        return <g key={k} style={onSel ? { cursor: 'pointer' } : undefined} onClick={onSel ? () => onSel(k) : undefined} role={onSel ? 'button' : undefined} tabIndex={onSel ? 0 : undefined} aria-label={onSel ? nom : undefined}
          onKeyDown={onSel ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSel(k); } } : undefined}>
          <rect x={x - 42} y="56" width="84" height="84" rx="12" fill={vu ? '#fef3c7' : 'transparent'}/>
          <g transform={`translate(${x} 98)`}><Dessin k={k}/></g>
          {vu && <g><T x={Math.min(Math.max(x, 78), 382)} y={bas ? 172 : 24} s={15}>{nom}</T><T x={Math.min(Math.max(x, 96), 364)} y={bas ? 194 : 46} s={14} w={600} c={GRIS}>{role}</T></g>}
        </g>; })}
      {niveaux && <><T x={92} y={222} s={14} w={600} c={BLEU}>20 kV</T><T x={230} y={222} s={14} w={600} c={ROUGE}>400 kV</T><T x={368} y={222} s={14} w={600} c={BLEU}>230 V</T></>}
    </svg>);
}

// ══════════ 2. Le transformateur ══════════
export function SceneTransfo({ U1 = 230, U2 = 23, P1, P2, mesures = true, cherche, t = 0, etroit }) {
  const H = 214, u = Math.sin(t * 4);
  const bobine = (x, col, dir) => Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={x} cy={66 + i * 17} rx="30" ry="8" fill="none" stroke={col} strokeWidth="3.5" opacity={0.7 + 0.3 * u * dir}/>);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-transfo="1" aria-label={`Transformateur : deux enroulements autour d’un noyau de fer, sans aucun fil entre les deux côtés.`}>
      <path d="M140,44 H320 V180 H140 Z M176,72 V152 H284 V72 Z" fill="#94a3b8" fillRule="evenodd" stroke="#475569" strokeWidth="2"/>
      {bobine(158, BLEU, 1)}{bobine(302, ORANGE, -1)}
      <path d="M128,66 H40 M128,151 H40" stroke={BLEU} strokeWidth="3" fill="none"/><path d="M332,66 H420 M332,151 H420" stroke={ORANGE} strokeWidth="3" fill="none"/>
      {mesures && <><T x={70} y={114} s={19} c={BLEU}>{cherche === 'U1' ? 'U₁ = ?' : `${nbf(U1)}${NB}V`}</T><T x={392} y={114} s={19} c={ORANGE}>{cherche === 'U2' ? '?' : `${nbf(U2)}${NB}V`}</T>
        <T x={70} y={136} s={17} c={GRIS} w={600}>entrée</T><T x={392} y={136} s={17} c={GRIS} w={600}>sortie</T></>}
      {P1 != null && <><T x={70} y={204} s={17} c={BLEU}>P₁ = {nbf(P1)}{NB}W</T><T x={392} y={204} s={17} c={ORANGE}>P₂ = {nbf(P2)}{NB}W</T></>}
      <T x={230} y={28} s={17} w={600}>aucun fil ne relie les deux côtés</T>
    </svg>);
}

// ══════════ 3. La ligne : intensité et pertes ══════════
export function SceneLigne({ U = 230, P = M.P_ENVOI, I, pertes, t = 0, etroit }) {
  const H = 210, i = M.intensite(P, U), chaud = Math.min(1, (pertes ?? M.pertes(i)) / 800), u = reste(t * Math.min(1, 0.04 + i / 90), 1);
  const col = `rgb(${Math.round(71 + 150 * chaud)},${Math.round(85 - 50 * chaud)},${Math.round(105 - 70 * chaud)})`;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-ligne="1" aria-label={`Ligne sous ${U} volts transportant ${nbf(P / 1000)} kilowatts.`}>
      <rect x="8" y="64" width="78" height="66" rx="10" fill="#fff" stroke="#334155" strokeWidth="2.5"/><T x={47} y={104} s={17}>source</T>
      <rect x="374" y="64" width="78" height="66" rx="10" fill="#fde68a" stroke="#92400e" strokeWidth="2.5"/><T x={413} y={104} s={17}>refuge</T>
      {[78, 116].map(y => <line key={y} x1="86" x2="374" y1={y} y2={y} stroke={col} strokeWidth={4 + 8 * chaud}/>)}
      {[0, 1, 2, 3].map(k => <circle key={k} cx={86 + reste(u + k / 4, 1) * 288} cy="78" r="4" fill="#fde047"/>)}
      {chaud > 0.05 && [150, 230, 310].map(x => <path key={x} d={`M${x},60 q-9,-10 0,-20 q9,-10 0,-20`} fill="none" stroke={ROUGE} strokeWidth="3" opacity={chaud}/>)}
      <T x={230} y={26} s={18}>{nbf(U)}{NB}V</T>
      <T x={120} y={160} s={17} a="start" c={BLEU}>I = {I === undefined ? `${nbf(i, 1)}${NB}A` : I}</T>
      <T x={120} y={188} s={17} a="start" c={ROUGE}>pertes = {pertes === undefined ? `${nbf(M.pertes(i), 0)}${NB}W` : pertes === null ? '?' : `${nbf(pertes, 0)}${NB}W`}</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
const Frac = ({ avant, h, b, x, y, c = BLEU, s = 17 }) => <g><text x={x} y={y} textAnchor="end" fontSize={s} fontWeight={700} fill={c}>{avant}</text><FormuleSvg x={x + 5} y={y} a="start" s={s} w={700} c={c} parts={[{ h, b }]}/></g>;
export const CarteReseau = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Centrale, transformateur élévateur, ligne à haute tension, transformateur abaisseur, utilisateur. En France, 230 volts et 50 hertz à la prise.">
    <C x={150} y={24} w={600}>centrale → élever → transporter</C><C x={150} y={52} w={600}>→ abaisser → utilisateur</C><C x={150} y={84} c={BLEU}>à la prise : 230 V, 50 Hz</C><C x={150} y={104} c={ROUGE} w={600}>transport : jusqu’à 400 kV</C></svg>);
export const CarteTransfo = () => (
  <svg viewBox="0 0 300 132" role="img" style={CARTE} aria-label="Le transformateur élève ou abaisse une tension alternative et isole les circuits. Rapport de transformation U2 sur U1, rendement P2 sur P1.">
    <C x={150} y={20} w={600}>élève, abaisse, isole (alternatif)</C><Frac x={150} y={62} avant="m =" h="U₂" b="U₁" s={19} c={ORANGE}/><Frac x={150} y={110} avant="η =" h="P₂" b="P₁" s={19}/></svg>);
export const CarteTension = () => (
  <svg viewBox="0 0 300 118" role="img" style={CARTE} aria-label="Pour une même puissance, élever la tension diminue l’intensité et les pertes dans les fils.">
    <C x={150} y={24} w={600}>même puissance, tension plus élevée</C><C x={150} y={54} c={BLEU}>intensité plus faible</C><C x={150} y={84} c={ROUGE}>pertes plus faibles : R × I²</C><C x={150} y={108} w={600} s={13}>tension × 10 : pertes divisées par 100</C></svg>);
export const CarteFacteur = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Plus le facteur de puissance est faible, plus l’intensité est grande pour la même puissance active, donc plus les pertes sont grandes.">
    <Frac x={130} y={36} avant="I =" h="P" b="U × k" s={19}/><C x={150} y={78} w={600}>facteur de puissance k faible :</C><C x={150} y={100} c={ROUGE}>plus de courant, plus de pertes</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Res({ titre, vue, lignes = [], U1, U2, P1, P2, cherche, mesures, U, P, I, pertes }) {
  const scene = vue === 'transfo' ? <SceneTransfo U1={U1} U2={U2} P1={P1} P2={P2} cherche={cherche} mesures={mesures} etroit/>
    : vue === 'ligne' ? <SceneLigne U={U} P={P} I={I} pertes={pertes} etroit/> : <SceneReseau etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
