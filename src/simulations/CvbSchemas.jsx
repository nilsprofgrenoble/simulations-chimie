// Cartes « À retenir » de la simulation 328 (modes propres d’une corde, fréquences, paramètres, corde pincée, instruments à cordes)
// et schémas neutres des exercices (ni valeur ni résultat). Cartes : viewBox de 300 de large, textes de 12,5 à 16, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";

const OR = '#ea580c', VERT = '#15803d', BLEU = '#0369a1', VIOLET = '#7c3aed', NOIR = '#1e293b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt} fontStyle={o.it ? 'italic' : undefined}>{s}</text>;
const poly = (pts, col, sw = 2.6, extra = {}) => <polyline points={pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" {...extra}/>;
const courbe = (x0, w, f, nb = 120) => Array.from({ length: nb + 1 }, (_, i) => { const u = i / nb; return [x0 + w * u, f(u)]; });


// Profil d'une onde stationnaire à n fuseaux sur [x0, x0 + w], amplitude A, facteur temporel c ∈ [−1, 1]
const stat = (x0, w, yc, A, n, c) => courbe(x0, w, u => yc - A * c * Math.sin(n * Math.PI * u)).map(p => p);

const bois = (x, y, w) => <rect x={x} y={y} width={w} height="9" rx="2" fill="#d9a35f" stroke="#8a5a28" strokeWidth="1.2"/>;
const sillet = (x, y) => <rect x={x - 5} y={y - 22} width="9" height="44" rx="2" fill="#64748b"/>;
const chevalet = (x, y) => <g><polygon points={`${x - 8},${y + 18} ${x + 8},${y + 18} ${x},${y - 12}`} fill="#ea580c" stroke="#9a3412" strokeWidth="1.2"/></g>;

// Carte 1 : modes propres, n fuseaux, longueur d’onde 2L/n
export function SvgModesCarte() {
  const x0 = 36, w = 176, A = 15;
  return cadre('Une corde fixée à ses deux extrémités vibre en un nombre entier n de fuseaux : un fuseau, deux fuseaux, trois fuseaux. Les extrémités sont des nœuds. La longueur d’onde du mode n vaut 2L divisé par n.', 262,
    <g>
      {t(150, 24, 'Modes propres d’une corde', { size: 14.5, gras: true })}
      {[1, 2, 3].map((n, i) => { const yc = 70 + i * 52; return (<g key={n}>
        {sillet(x0, yc)}{sillet(x0 + w, yc)}
        {poly(stat(x0, w, yc, A, n, 1), BLEU, 3)}{poly(stat(x0, w, yc, A, n, -1), BLEU, 1.6, { strokeDasharray: '4 3', opacity: 0.5 })}
        {t(16, yc + 5, `${n}`, { size: 15, gras: true, fill: K.gris })}
        <FormuleSvg x={256} y={yc + 6} s={14} c={OR} parts={[`λ${'₀₁₂₃'[n]} = `, { h: '2L', b: `${n}` }]}/>
      </g>); })}
      {t(16, 44, 'n', { size: 12.5, fill: K.gris })}
      {t(150, 246, 'n fuseaux : extrémités = nœuds', { size: 13, gras: true, fill: BLEU })}
    </g>);
}

// Carte 2 : fréquences des modes propres f_n = n f₁
export function SvgFreqModesCarte() {
  const x0 = 44, w = 232, yb = 150;
  return cadre('Les fréquences des modes propres sont les multiples entiers de la fréquence fondamentale f1 : f1, 2 f1, 3 f1, 4 f1. Le fondamental vaut v divisé par deux L.', 236,
    <g>
      {t(150, 24, 'Fréquences des modes propres', { size: 14.5, gras: true })}
      <line x1={x0} x2={x0 + w + 6} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/>
      {[1, 2, 3, 4].map(n => { const x = x0 + (w * n) / 4.6; return (<g key={n}><line x1={x} x2={x} y1={yb} y2={yb - 78} stroke={n === 1 ? OR : BLEU} strokeWidth="6" strokeLinecap="round"/>{t(x, yb + 17, n === 1 ? 'f₁' : `${n} f₁`, { size: 13.5, gras: true, fill: n === 1 ? OR : K.txt })}</g>); })}
      {t(x0 + w + 6, yb + 34, 'fréquence', { a: 'end', size: 12, fill: K.gris })}
      <FormuleSvg x={95} y={206} s={15} c={K.txt} parts={['fₙ = n × f₁']}/>
      <FormuleSvg x={215} y={206} s={15} c={K.txt} parts={['f₁ = ', { h: 'v', b: '2L' }]}/>
    </g>);
}

// Carte 3 : ce qui fait monter ou descendre la fréquence du fondamental
export function SvgParametresCarte() {
  const lig = (y, a, b, haut) => (<g>{t(36, y, a, { a: 'start', size: 13.5 })}<text x="170" y={y + 1} textAnchor="middle" fontSize="16" fill={K.gris}>→</text>{t(184, y, b, { a: 'start', size: 13.5, gras: true, fill: haut ? VERT : OR })}</g>);
  return cadre('Le fondamental est plus aigu quand la corde est plus courte, plus tendue ou plus fine ; il est plus grave quand la corde est plus longue, plus relâchée ou plus grosse.', 222,
    <g>
      {t(150, 24, 'Hauteur du son d’une corde', { size: 14.5, gras: true })}
      {lig(62, 'corde plus courte', 'f₁ augmente', true)}{lig(94, 'tension plus forte', 'f₁ augmente', true)}{lig(126, 'corde plus fine', 'f₁ augmente', true)}
      <line x1="30" x2="270" y1="144" y2="144" stroke={K.clair}/>
      {lig(166, 'corde plus longue', 'f₁ diminue', false)}{lig(198, 'corde plus grosse', 'f₁ diminue', false)}
    </g>);
}

// Carte 4 : corde pincée, fondamental et harmoniques
export function SvgPinceeCarte() {
  const x0 = 40, w = 220, yb = 164, hs = [1, 0.5, 0.33, 0.12, 0.2, 0.08];
  return cadre('Une corde pincée émet un son complexe : le fondamental, qui donne la hauteur, et des harmoniques de fréquences 2 f1, 3 f1… dont les amplitudes dessinent le timbre.', 250,
    <g>
      {t(150, 24, 'Son d’une corde pincée', { size: 14.5, gras: true })}
      <line x1={x0} x2={x0 + w + 8} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/><line x1={x0} x2={x0} y1={yb} y2={48} stroke={NOIR} strokeWidth="2"/>
      {hs.map((h, i) => { const x = x0 + 20 + i * 36; return (<g key={i}><rect x={x - 8} y={yb - h * 100} width="16" height={h * 100} rx="2" fill={i === 0 ? OR : BLEU}/>{t(x, yb + 16, i === 0 ? 'f₁' : `${i + 1}f₁`, { size: 12.5, gras: true })}</g>); })}
      {t(x0 + 10, 44, 'amplitude', { a: 'start', size: 12, fill: K.gris })}
      {t(x0 + 20, 206, 'fondamental : hauteur', { a: 'start', size: 12.5, gras: true, fill: OR })}{t(x0 + 20, 224, 'dosage des harmoniques : timbre', { a: 'start', size: 12.5, gras: true, fill: BLEU })}
    </g>);
}

// Carte 5 : instruments à cordes
export function SvgInstrumentCarte() {
  const x0 = 34, w = 232, yc = 78;
  return cadre('Dans un instrument à cordes, le doigt appuie sur la corde et la raccourcit : le fondamental monte. La caisse de résonance amplifie le son sans changer sa hauteur.', 232,
    <g>
      {t(150, 24, 'Instrument à cordes', { size: 14.5, gras: true })}
      {bois(x0 - 8, yc + 18, w + 16)}{sillet(x0, yc)}
      <line x1={x0} x2={x0 + w} y1={yc} y2={yc} stroke={BLEU} strokeWidth="3"/>
      <path d={`M${x0 + 150},${yc - 34} v28 l-5 -6 M${x0 + 150},${yc - 6} l5 -6`} stroke={OR} strokeWidth="2.4" fill="none"/>{t(x0 + 150, yc - 40, 'doigt', { size: 13, gras: true, fill: OR })}
      {chevalet(x0 + w, yc)}
      <path d={`M${x0},${yc + 44} v6 H${x0 + 150} v-6`} fill="none" stroke={OR} strokeWidth="2.2"/>{t(x0 + 75, yc + 70, 'longueur vibrante L', { size: 12.5, fill: OR, gras: true })}
      <ellipse cx="150" cy="188" rx="64" ry="24" fill="#fde68a" stroke="#b45309" strokeWidth="2"/>{t(150, 193, 'caisse de résonance', { size: 12.5, gras: true, fill: '#92400e' })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) : situations sans valeur ni résultat ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
// Monocorde : corde entre un sillet et un chevalet, avec n fuseaux (n = 0 : corde au repos) ; options : chevalet repéré, doigt, vibreur
export function CvbCorde({ n = 2, symboles = false, doigt = false }) {
  const x0 = 60, w = 340, yc = 90;
  return (
    <Cad h={174} titre="Corde tendue entre un sillet fixe et un chevalet">
      <rect x={x0 - 22} y={yc + 24} width={w + 56} height="16" rx="3" fill="#d9a35f" stroke="#8a5a28" strokeWidth="1.5"/>
      <rect x={x0 - 6} y={yc - 28} width="11" height="56" rx="3" fill="#64748b"/>
      <polygon points={`${x0 + w - 10},${yc + 24} ${x0 + w + 10},${yc + 24} ${x0 + w},${yc - 8}`} fill="#ea580c" stroke="#9a3412" strokeWidth="1.5"/>
      {n > 0 ? <g>{poly(stat(x0, w, yc, 30, n, 1), BLEU, 3.6)}{poly(stat(x0, w, yc, 30, n, -1), BLEU, 1.8, { strokeDasharray: '6 5', opacity: 0.5 })}</g> : <line x1={x0} x2={x0 + w} y1={yc} y2={yc} stroke={BLEU} strokeWidth="3.6"/>}
      {doigt && <g><path d={`M${x0 + w / 2},${yc - 48} v34 l-6 -8 M${x0 + w / 2},${yc - 14} l6 -8`} stroke="#ea580c" strokeWidth="3" fill="none"/><text x={x0 + w / 2} y={yc - 54} textAnchor="middle" fontSize="16" fill="#9a3412" fontWeight="700">doigt</text></g>}
      {symboles && <text x="240" y="162" textAnchor="middle" fontSize="16" fill={K.gris}>corde tendue entre le sillet et le chevalet</text>}
    </Cad>);
}
// Spectre neutre d’un son de corde pincée (fondamental et harmoniques, sans valeur)
export function CvbSpectre({ deux = false }) {
  const x0 = 60, yb = 140, bar = (hs, col, dx = 0) => hs.map((h, i) => <rect key={`${col}${i}`} x={x0 + 22 + i * 56 + dx} y={yb - h * 100} width={deux ? 18 : 26} height={h * 100} rx="2" fill={col}/>);
  return (
    <Cad h={196} titre="Spectre d’un son de corde pincée : amplitude en fonction de la fréquence">
      <line x1={x0} x2={440} y1={yb} y2={yb} stroke="#1e293b" strokeWidth="2.5"/><line x1={x0} x2={x0} y1={yb} y2={24} stroke="#1e293b" strokeWidth="2.5"/>
      <text x={x0 + 6} y="22" fontSize="15" fill={K.gris}>amplitude</text><text x="440" y={yb + 34} textAnchor="end" fontSize="15" fill={K.gris}>fréquence</text>
      {bar([1, 0.55, 0.35, 0.15, 0.1, 0.05], '#0369a1', deux ? -10 : 0)}{deux && bar([1, 0.1, 0.5, 0.05, 0.3, 0.02], '#dc2626', 10)}
    </Cad>);
}
