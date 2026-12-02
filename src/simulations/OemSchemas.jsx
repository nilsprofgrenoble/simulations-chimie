// Cartes « À retenir » de la simulation 333 (domaines du spectre, photon, rayonnement ionisant, indice d’un milieu) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";
import * as M from "./oemModele";

const NOIR = '#1e293b', ROUGE = '#c2410c', BLEU = '#1d4ed8';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const onde = (x0, x1, yc, A, cycles, c = NOIR, w = 2.8, ph = 0) => { const p = []; for (let i = 0; i <= 80; i++) { const x = x0 + (x1 - x0) * i / 80; p.push(`${x.toFixed(1)},${(yc - A * Math.sin(2 * Math.PI * cycles * i / 80 + ph)).toFixed(1)}`); } return <polyline points={p.join(' ')} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round"/>; };

// Carte 1 : domaines du spectre électromagnétique
const LIM = ['λ > 1 m', '1 mm à 1 m', '780 nm à 1 mm', '400 à 780 nm', '10 à 400 nm', '0,01 à 10 nm', 'λ < 0,01 nm'];
export function SvgDomainesCarte() {
  return cadre('Les domaines du spectre électromagnétique, classés par longueur d’onde décroissante : ondes radio, micro-ondes, infrarouge, visible entre 400 et 780 nanomètres, ultraviolet, rayons X, rayons gamma. Quand la longueur d’onde diminue, la fréquence et l’énergie des photons augmentent.', 262,
    <g>
      {t(150, 22, 'Domaines du spectre électromagnétique', { size: 13.5, gras: true })}
      {M.DOMAINES.map((d, i) => <g key={d.id}><rect x="58" y={34 + i * 26} width="232" height="23" rx="5" fill={d.id === 'vis' ? '#86efac' : d.col} opacity={d.id === 'vis' ? 1 : 0.8}/>{t(66, 50 + i * 26, d.nom, { a: 'start', size: 12.5, gras: true, fill: d.id === 'vis' ? '#14532d' : '#fff' })}{t(284, 50 + i * 26, LIM[i], { a: 'end', size: 11.5, fill: d.id === 'vis' ? '#14532d' : '#fff' })}</g>)}
      <line x1="28" x2="28" y1="38" y2="212" stroke={NOIR} strokeWidth="2"/><polygon points="28,218 23,208 33,208" fill={NOIR}/>
      <text transform="translate(16 126) rotate(-90)" textAnchor="middle" fontSize="11.5" fill={K.gris}>f et E croissantes</text>
      {t(170, 240, 'λ diminue quand f augmente', { size: 12.5, gras: true, fill: ROUGE })}
    </g>);
}
// Carte 2 : le photon
export function SvgPhotonCarte() {
  return cadre('Un photon a une énergie E égale à h fois la fréquence f, soit h c divisé par la longueur d’onde dans le vide. Plus la longueur d’onde est petite, plus le photon est énergétique. L’énergie s’exprime en joules ou en électronvolts, avec 1 eV égal à 1,60 fois 10 puissance moins 19 joule.', 232,
    <g>
      {t(150, 22, 'Le photon', { size: 14.5, gras: true })}
      {onde(26, 136, 62, 14, 2, BLEU)}{t(81, 96, 'λ grande', { size: 12, fill: BLEU })}{t(81, 112, 'E petite', { size: 12, gras: true, fill: BLEU })}
      {onde(164, 274, 62, 14, 6, ROUGE)}{t(219, 96, 'λ petite', { size: 12, fill: ROUGE })}{t(219, 112, 'E grande', { size: 12, gras: true, fill: ROUGE })}
      <rect x="40" y="124" width="220" height="48" rx="8" fill="#fff" stroke={K.clair}/>
      <FormuleSvg x={60} y={156} s={17} c={NOIR} parts={['E = h f = ', { h: 'h c', b: 'λ' }]}/>
      {t(150, 196, 'E en J ou en eV (1 eV = 1,60×10⁻¹⁹ J)', { size: 12.5, gras: true })}
      {t(150, 216, 'h = 6,63×10⁻³⁴ J·s ; c = 3,00×10⁸ m/s', { size: 12, fill: K.gris })}
    </g>);
}
// Carte 3 : rayonnement ionisant ou non
export function SvgIonisantCarte() {
  return cadre('Un rayonnement est ionisant si l’énergie de ses photons dépasse une dizaine d’électronvolts : il peut alors arracher des électrons à la matière. Les ondes radio, les micro-ondes, l’infrarouge et le visible ne sont pas ionisants : leur effet principal est un échauffement. Les rayons X et gamma sont ionisants.', 252,
    <g>
      {t(150, 22, 'Effets d’un rayonnement', { size: 14.5, gras: true })}
      <rect x="20" y="40" width="148" height="32" rx="6" fill="#bae6fd"/><rect x="168" y="40" width="112" height="32" rx="6" fill="#fecaca"/>
      {t(94, 61, 'non ionisant', { size: 13, gras: true, fill: '#0c4a6e' })}{t(224, 61, 'ionisant', { size: 13, gras: true, fill: '#991b1b' })}
      <line x1="168" x2="168" y1="34" y2="82" stroke={NOIR} strokeWidth="2.6" strokeDasharray="5 3"/>{t(168, 96, 'seuil ≈ 10 eV', { size: 12.5, gras: true })}
      <line x1="20" x2="276" y1="112" y2="112" stroke={NOIR} strokeWidth="2"/><polygon points="282,112 272,107 272,117" fill={NOIR}/>{t(150, 130, 'énergie des photons croissante', { size: 12, fill: K.gris })}
      {t(94, 160, 'radio, micro-ondes,', { size: 12.5 })}{t(94, 177, 'infrarouge, visible :', { size: 12.5 })}{t(94, 194, 'chauffage', { size: 12.5, gras: true, fill: ROUGE })}
      {t(224, 160, 'rayons X, gamma :', { size: 12.5 })}{t(224, 177, 'arrachent des électrons,', { size: 12.5 })}{t(224, 194, 'altèrent l’ADN', { size: 12.5, gras: true, fill: ROUGE })}
      {t(150, 226, 'une partie de l’UV est ionisante', { size: 12, fill: K.gris })}
    </g>);
}
// Carte 4 : indice d’un milieu transparent
export function SvgIndiceCarte() {
  return cadre('Un milieu transparent est caractérisé par son indice n, égal à c divisé par v, avec c la célérité dans le vide et v la célérité dans le milieu. En entrant dans le milieu, la fréquence ne change pas, la célérité et la longueur d’onde sont divisées par n.', 252,
    <g>
      {t(150, 22, 'Indice d’un milieu transparent', { size: 14, gras: true })}
      <rect x="18" y="34" width="132" height="86" rx="6" fill="#f1f5f9"/><rect x="150" y="34" width="132" height="86" rx="6" fill="#bae6fd"/>
      {onde(18, 150, 80, 22, 3, NOIR, 3)}{onde(150, 282, 80, 22, 3 * 1.5, BLEU, 3, 0)}
      {t(84, 134, 'vide : λ0', { size: 12, gras: true })}{t(216, 134, 'milieu : λ = λ0 / n', { size: 12, gras: true, fill: BLEU })}
      <rect x="22" y="146" width="256" height="42" rx="8" fill="#fff" stroke={K.clair}/>
      <FormuleSvg x={40} y={174} s={16} c={NOIR} parts={['n = ', { h: 'c', b: 'v' }, '  ;  λ = ', { h: 'λ0', b: 'n' }]}/>
      {t(150, 208, 'n ≥ 1 : v ≤ c, donc λ ≤ λ0', { size: 12.5, gras: true, fill: ROUGE })}
      {t(150, 228, 'la fréquence f reste la même', { size: 12.5, gras: true })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
// 'spectre' : domaines par longueur d’onde décroissante ; 'milieu' : onde passant du vide à un milieu transparent ; 'photon' : deux photons A et B
export function OemSchema({ type2: type = 'spectre' }) {
  if (type === 'milieu') return (
    <Cad h={170} titre="Une onde lumineuse passe du vide à un milieu transparent : sa longueur d’onde est plus courte dans le milieu">
      <rect x="20" y="20" width="220" height="130" fill="#f1f5f9"/><rect x="240" y="20" width="220" height="130" fill="#bae6fd" opacity="0.6"/>
      <line x1="240" x2="240" y1="20" y2="150" stroke="#64748b" strokeWidth="2.4" strokeDasharray="6 4"/>
      {onde(20, 240, 85, 26, 4, '#1e293b', 3.2)}{onde(240, 460, 85, 26, 6.5, '#1d4ed8', 3.2)}
      <text x="130" y="44" textAnchor="middle" fontSize="15" fontWeight="800" fill="#334155">vide</text><text x="350" y="44" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0369a1">milieu transparent</text>
    </Cad>);
  if (type === 'photon') return (
    <Cad h={160} titre="Deux ondes de longueurs d’onde différentes, A et B, associées à des photons">
      <text x="120" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d4ed8">A</text>{onde(20, 220, 80, 28, 3, '#1d4ed8', 3.2)}
      <text x="360" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill="#c2410c">B</text>{onde(260, 460, 80, 28, 11, '#c2410c', 3.2)}
      <text x="240" y="146" textAnchor="middle" fontSize="14" fill="#475569">les deux ondes se propagent dans le vide</text>
    </Cad>);
  return (
    <Cad h={150} titre="Les domaines du spectre électromagnétique classés par longueur d’onde décroissante, de gauche à droite, sans valeurs">
      {M.DOMAINES.map((d, i) => <g key={d.id}><rect x={14 + i * 64.5} y="40" width="62" height="40" fill={d.id === 'vis' ? '#86efac' : d.col} opacity={d.id === 'vis' ? 1 : 0.8}/><text x={14 + i * 64.5 + 31} y="64" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={d.id === 'vis' ? '#14532d' : '#fff'}>{['radio', 'micro-ondes', 'infrarouge', 'visible', 'UV', 'X', 'gamma'][i]}</text></g>)}
      <line x1="14" x2="456" y1="106" y2="106" stroke="#1e293b" strokeWidth="2"/><polygon points="466,106 455,100 455,112" fill="#1e293b"/>
      <text x="240" y="132" textAnchor="middle" fontSize="14" fill="#475569">longueur d’onde dans le vide décroissante</text>
    </Cad>);
}
