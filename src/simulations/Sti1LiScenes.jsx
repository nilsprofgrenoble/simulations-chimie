// Scènes, cartes et schémas d'exercices de la simulation 506 (TP ligne électrique, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti1LiModele";

const { NB, fixe, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Mesureur = ({ x, y, titre, lignes, c }) => <g><rect x={x} y={y} width="150" height={24 + lignes.length * 24} rx="8" fill="#0f172a"/><text x={x + 75} y={y + 20} textAnchor="middle" fontSize="16" fill="#e2e8f0">{titre}</text>{lignes.map((l, i) => <text key={i} x={x + 75} y={y + 44 + i * 24} textAnchor="middle" fontSize="18" fontWeight="800" fill={c}>{l}</text>)}</g>;

export function SceneLigne({ U = 12, L = 20, U1, U2, I, P1, P2, cacheE, cacheS, alt, muet, etroit }) {
  const H = 270, v = (x, d, u) => (x === undefined ? '– –' : `${fixe(x, d)} ${u}`);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="4" aria-label="Un générateur alimente une charge au bout d’une ligne de deux fils. Un appareil de mesure est placé à l’entrée et un autre à la sortie.">
      <rect x="10" y="50" width="80" height="90" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/><T x={50} y={90} s={17}>{alt ? '∼' : '='}</T><T x={50} y={118} s={16}>{muet ? 'U' : `${U}${NB}V`}</T>
      <g stroke={ENCRE} strokeWidth="3" fill="none"><path d="M90,66 H376"/><path d="M90,124 H376"/></g>
      <g fill="#fde68a" stroke="#92400e" strokeWidth="2.5"><rect x="196" y="56" width="68" height="20" rx="3"/><rect x="196" y="114" width="68" height="20" rx="3"/></g>
      <T x={230} y={46} s={17} c={GRIS}>ligne {muet ? '' : `${L} m`}</T>
      <circle cx="396" cy="95" r="34" fill="#fef9c3" stroke="#334155" strokeWidth="3"/><path d="M376,66 L386,72 M376,124 L386,118" stroke={ENCRE} strokeWidth="3"/>
      <path d="M380,79 L412,111 M412,79 L380,111" stroke="#334155" strokeWidth="3"/><T x={396} y={152} s={17}>récepteur</T>
      <line x1="120" x2="120" y1="66" y2="170" stroke={BLEU} strokeWidth="2" strokeDasharray="5 4"/><line x1="336" x2="336" y1="124" y2="170" stroke={VERT} strokeWidth="2" strokeDasharray="5 4"/>
      <Mesureur x={40} y={170} titre="entrée" c="#93c5fd" lignes={[cacheE ? '– –' : v(U1, 2, 'V'), cacheE ? '– –' : v(I, 3, 'A'), ...(P1 !== undefined ? [v(P1, 2, 'W')] : [])]}/>
      <Mesureur x={270} y={170} titre="sortie" c="#86efac" lignes={[cacheS ? '– –' : v(U2, 2, 'V'), cacheS ? '– –' : v(I, 3, 'A'), ...(P2 !== undefined ? [v(P2, 2, 'W')] : [])]}/>
    </svg>);
}

// Puissance instantanée en alternatif et sa valeur moyenne
export function SceneCourbe({ P = 5.5, moyenneVue = true, etroit }) {
  const H = 210, X = x => 56 + x * 370, Y = p => 170 - p / (2 * P) * 130;
  let d = ''; for (let i = 0; i <= 200; i++) d += `${i ? 'L' : 'M'}${X(i / 200).toFixed(1)},${Y(M.pInst(P, i / 200)).toFixed(1)}`;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="5" aria-label="Courbe de la puissance instantanée p(t) qui oscille entre zéro et deux fois sa moyenne.">
      <line x1="56" x2="434" y1="170" y2="170" stroke={ENCRE} strokeWidth="2"/><line x1="56" x2="56" y1="22" y2="170" stroke={ENCRE} strokeWidth="2"/>
      <path d={d} fill="none" stroke={ORANGE} strokeWidth="3.5"/>
      {moyenneVue && <><line x1="56" x2="426" y1={Y(P)} y2={Y(P)} stroke={ROUGE} strokeWidth="2.5" strokeDasharray="8 5"/><T x={120} y={Y(P) - 8} s={17} c={ROUGE}>moyenne</T></>}
      <T x={116} y={24} s={17} c={GRIS}>p (W)</T><T x={28} y={Y(2 * P) + 6} s={16}>{nbf(2 * P, 1)}</T><T x={28} y={176} s={16}>0</T><T x={420} y={196} s={17} c={GRIS}>temps</T>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CartePuissance = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="En continu, P égale U fois I. En alternatif, on mesure la puissance moyenne au wattmètre.">
    <C x={150} y={28} c={ORANGE}>continu : P = U × I</C><C x={150} y={54} c={BLEU}>alternatif : wattmètre</C><C x={150} y={80} w={600}>moyenne de p(t) = u(t) × i(t)</C></svg>);
export const CartePertesL = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Les pertes dans la ligne sont la puissance d’entrée moins la puissance de sortie, égales à R I au carré.">
    <C x={150} y={26} c={ROUGE}>pertes = P entrée − P sortie</C><C x={150} y={50} w={600}>= R de la ligne × I²</C><C x={150} y={76} c={VERT}>moins d’intensité : moins de pertes</C><C x={150} y={98} w={600}>ligne plus longue : plus de pertes</C></svg>);
export const CarteEnergieL = () => (
  <svg viewBox="0 0 300 80" role="img" style={CARTE} aria-label="L’énergie transportée est la puissance moyenne fois la durée.">
    <C x={150} y={30} s={17} c={ORANGE}>E = P moyenne × durée</C><C x={150} y={60} w={600}>en joules (durée en secondes)</C></svg>);

export function SchemaSti1Li({ titre, lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}><SceneLigne muet etroit/>
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
