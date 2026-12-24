// Scènes, cartes et schémas d'exercices de la simulation 510 (TP pH et dilution, terminale STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti2DilModele";

const { NB, fixe } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Becher = ({ x, niveau = 60, couleur = '#bae6fd' }) => <g><path d={`M${x},104 V214 H${x + 110} V104`} fill="#fff" stroke="#334155" strokeWidth="3"/><rect x={x + 2} y={212 - niveau} width="106" height={niveau} fill={couleur} opacity="0.85"/></g>;

export function ScenePhmetre({ pH, etiquette = 'solution', etalonne, muet, etroit }) {
  const H = 260;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="13" aria-label="Une sonde de pH-mètre plonge dans un bécher ; l’appareil affiche la valeur du pH.">
      <Becher x={60} niveau={74}/>
      <rect x="104" y="40" width="22" height="130" rx="9" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5"/><circle cx="115" cy="178" r="11" fill="#cbd5e1" stroke="#334155" strokeWidth="2"/>
      <path d="M115,40 C115,10 230,10 250,70" stroke="#1e293b" strokeWidth="3" fill="none"/>
      <rect x="230" y="70" width="190" height="110" rx="12" fill="#0f172a"/>
      <text x="325" y="100" textAnchor="middle" fontSize="18" fill="#e2e8f0">pH-mètre</text>
      <text x="325" y="145" textAnchor="middle" fontSize="36" fontWeight="800" fill="#86efac">{muet || pH === undefined ? '– –' : fixe(pH, 2)}</text>
      <text x="325" y="170" textAnchor="middle" fontSize="16" fill={etalonne ? '#86efac' : '#fca5a5'}>{etalonne === undefined ? '' : etalonne ? 'étalonné' : 'non étalonné'}</text>
      <T x={115} y={240} s={18} c={BLEU}>{muet ? 'solution' : etiquette}</T>
    </svg>);
}

export function SceneDilution({ etape = 0, preleve = 10, fiole = 100, muet, etroit }) {
  const H = 270, plein = etape >= 3;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="14" aria-label="Un bécher de solution mère, une pipette jaugée et une fiole jaugée pour réaliser une dilution.">
      <Becher x={16} niveau={etape >= 2 ? 62 : 74} couleur="#7dd3fc"/><T x={71} y={240} s={17}>solution mère</T>
      <g transform="translate(168 0)"><rect x="4" y="30" width="14" height="140" rx="6" fill="#fff" stroke="#334155" strokeWidth="2.5"/><ellipse cx="11" cy="95" rx="15" ry="30" fill="#fff" stroke="#334155" strokeWidth="2.5"/>
        {etape === 2 && <ellipse cx="11" cy="95" rx="12" ry="27" fill="#7dd3fc"/>}<line x1="0" x2="24" y1="52" y2="52" stroke={ROUGE} strokeWidth="2"/><path d="M8,170 L11,196 L14,170" fill="none" stroke="#334155" strokeWidth="2"/></g>
      <T x={186} y={263} s={17}>pipette {muet ? '' : `${M.nbf(preleve)} mL`}</T>
      <g transform="translate(290 0)"><path d="M52,30 V110 C10,130 0,160 0,188 C0,212 22,216 62,216 C102,216 124,212 124,188 C124,160 114,130 72,110 V30" fill="#fff" stroke="#334155" strokeWidth="3"/>
        {etape >= 2 && <path d={plein ? 'M55,66 V112 C15,132 3,160 3,188 C3,209 22,213 62,213 C102,213 121,209 121,188 C121,160 109,132 69,112 V66 Z' : 'M5,180 C5,208 22,213 62,213 C102,213 119,208 119,180 Z'} fill="#bae6fd"/>}
        <line x1="46" x2="78" y1="66" y2="66" stroke={ROUGE} strokeWidth="2.5"/></g>
      <T x={352} y={240} s={17}>fiole {muet ? '' : `${fiole} mL`}</T>
      {etape === 4 && <T x={352} y={24} s={17} c={VERT}>bouchée, agitée</T>}
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteMesurePh = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Étalonner le pH-mètre avec deux solutions tampons, rincer la sonde, puis mesurer.">
    <C x={150} y={28} c={ORANGE}>étalonner : tampons 7 puis 4</C><C x={150} y={54} w={600}>rincer la sonde entre deux</C><C x={150} y={80} c={BLEU}>concentration en H₃O⁺ : 10^(−pH)</C></svg>);
export const CarteDilution = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Dilution : la quantité de soluté se conserve. Prélever à la pipette jaugée, verser dans la fiole jaugée, compléter au trait, agiter.">
    <C x={150} y={26} c={ORANGE}>c mère × V prélevé = c fille × V fiole</C><C x={150} y={52} w={600}>pipette jaugée, puis fiole jaugée</C><C x={150} y={76} w={600}>compléter au trait, agiter</C><C x={150} y={98} c={BLEU}>F = c mère divisée par c fille</C></svg>);
export const CartePhDil = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Diluer dix fois fait monter le pH d’un acide d’une unité et descendre celui d’une base d’une unité, sans dépasser 7.">
    <C x={150} y={28} c={ROUGE}>acide dilué 10 fois : pH + 1</C><C x={150} y={54} c={BLEU}>base diluée 10 fois : pH − 1</C><C x={150} y={80} w={600}>jamais au-delà de 7</C></svg>);

export function SchemaSti2Dil({ titre, objet = 'ph', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{objet === 'dilution' ? <SceneDilution muet etroit/> : <ScenePhmetre muet etroit/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
