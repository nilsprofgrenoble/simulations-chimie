// Cartes « À retenir » de la simulation 338 (bit et débit, signal numérique et régénération, retard et célérité) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#be123c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const carre = (x, y, b, k) => (<g key={k}><rect x={x} y={y} width="20" height="24" rx="4" fill="#bae6fd" stroke={BLEU} strokeWidth="1.5"/>{t(x + 10, y + 17, String(b), { size: 13, gras: true, fill: BLEU })}</g>);
const creneaux = (x, y, h, w, bits) => `M${x},${y} ` + bits.map((b, k) => `L${x + k * w},${y - b * h} L${x + (k + 1) * w},${y - b * h}`).join(' ');

export function SvgBitDebitCarte() {
  return cadre('Un octet est formé de 8 bits ; le débit binaire est le nombre de bits transmis divisé par la durée du transfert, D égale N sur delta t.', 214,
    <g>
      {[1, 0, 1, 1, 0, 0, 1, 0].map((b, k) => carre(30 + k * 28, 24, b, k))}
      {t(150, 66, '1 octet = 8 bits', { size: 13, gras: true })}
      <rect x="30" y="86" width="240" height="26" rx="13" fill="#e0f2fe" stroke={BLEU} strokeWidth="1.6"/>
      {[0, 1, 2, 3, 4].map(k => <rect key={k} x={44 + k * 44} y="93" width="20" height="12" rx="3" fill="#bae6fd" stroke={BLEU}/>)}
      {t(150, 134, 'N bits en Δt', { size: 12.5, fill: K.gris })}
      {t(150, 166, 'D = N / Δt', { size: 17, gras: true, fill: BLEU })}
      {t(150, 194, 'D en bit/s ; N en bits (1 octet = 8 bits)', { size: 11.5, fill: K.gris })}
    </g>);
}
export function SvgNumeriqueCarte() {
  const bits = [1, 0, 1, 1, 0], pas = 40;
  return cadre('Un signal numérique reste lisible malgré le bruit si chaque bit est décidé par un seuil à mi-hauteur ; un répéteur régénère des niveaux propres, alors qu’un signal analogique garde son bruit.', 252,
    <g>
      {t(150, 26, 'bruit + seuil à mi-hauteur', { size: 12.5, gras: true })}
      <path d={creneaux(50, 100, 54, pas, bits)} fill="none" stroke={BLEU} strokeWidth="2.6"/>
      <path d="M50,98 L70,52 L90,88 L110,50 L130,96 L170,60 L190,56 L210,92 L250,98" fill="none" stroke={ORANGE} strokeWidth="1.6" opacity="0.9"/>
      <line x1="40" x2="262" y1="73" y2="73" stroke={K.gris} strokeDasharray="5 4"/>{t(266, 69, 'seuil', { size: 11, a: 'start', fill: K.gris })}
      {t(150, 134, '> seuil : « 1 »   < seuil : « 0 »', { size: 12.5, gras: true })}
      <rect x="20" y="152" width="120" height="60" rx="10" fill="#fff7ed" stroke={ORANGE} strokeWidth="1.6"/>{t(80, 176, 'analogique', { size: 12, gras: true, fill: ORANGE })}{t(80, 196, 'le bruit s’ajoute', { size: 11, fill: K.txt })}
      <rect x="160" y="152" width="120" height="60" rx="10" fill="#eff6ff" stroke={BLEU} strokeWidth="1.6"/>{t(220, 176, 'numérique', { size: 12, gras: true, fill: BLEU })}{t(220, 196, 'régénéré : propre', { size: 11, fill: K.txt })}
      {t(150, 238, 'le bruit finit par gagner sans régénération', { size: 11.5, fill: K.gris })}
    </g>);
}
export function SvgRetardCarte() {
  return cadre('Une impulsion envoyée dans un câble arrive avec un retard tau : la célérité est la longueur du câble divisée par ce retard, v égale d sur tau, toujours inférieure à c.', 232,
    <g>
      <rect x="40" y="36" width="220" height="22" rx="11" fill="#fed7aa" opacity="0.6" stroke={ORANGE} strokeWidth="1.6"/>
      <circle cx="26" cy="47" r="7" fill={NOIR}/><rect x="268" y="39" width="12" height="16" rx="3" fill={VERT} stroke={NOIR}/>
      {t(150, 80, 'longueur d', { size: 12.5, fill: K.gris })}
      <path d="M40,150 L40,126 L56,126 L56,150 L150,150 L150,130 L166,130 L166,150 L262,150" fill="none" stroke={BLEU} strokeWidth="2.4"/>
      <line x1="48" x2="158" y1="168" y2="168" stroke={ROUGE} strokeWidth="2"/>{t(103, 186, 'τ (retard)', { size: 12.5, gras: true, fill: ROUGE })}
      {t(150, 214, 'v = d / τ  (v < c)', { size: 16, gras: true, fill: BLEU })}
    </g>);
}

export function NumSchema({ type2: type = 'debit' }) {
  if (type === 'signal') return (
    <Cad h={190} titre="Un signal numérique à deux niveaux, avec du bruit superposé et un seuil placé à mi-hauteur entre le niveau bas et le niveau haut">
      <g>
        <path d={creneaux(50, 130, 80, 38, [1, 0, 1, 1, 0, 1, 0, 0, 1, 0])} fill="none" stroke={BLEU} strokeWidth="2.6"/>
        <path d="M50,128 L60,78 L70,52 L88,60 L100,128 L120,138 L140,122 L150,64 L170,54 L200,60 L208,128 L240,60 L255,128 L285,132 L310,60 L330,50 L350,130" fill="none" stroke={ORANGE} strokeWidth="1.6" opacity="0.85"/>
        <line x1="46" x2="440" y1="90" y2="90" stroke={K.gris} strokeDasharray="5 4"/>{t(440, 84, 'seuil', { size: 12, a: 'end', fill: K.gris })}
        {t(46, 150, '0', { size: 12, a: 'end' })}{t(46, 56, 'A', { size: 12, a: 'end' })}{t(240, 176, 'temps', { size: 12, fill: K.gris })}
      </g>
    </Cad>);
  if (type === 'retard') return (
    <Cad h={190} titre="Deux oscillogrammes superposés : l’impulsion à l’entrée du câble et la même impulsion, plus petite et décalée, à la sortie">
      <g>
        <line x1="50" x2="440" y1="80" y2="80" stroke={K.clair}/><line x1="50" x2="440" y1="150" y2="150" stroke={K.clair}/>
        <path d="M50,80 L90,80 L90,40 L110,40 L110,80 L440,80" fill="none" stroke={BLEU} strokeWidth="2.6"/>
        <path d="M50,150 L220,150 L220,116 L240,116 L240,150 L440,150" fill="none" stroke={VERT} strokeWidth="2.6"/>
        <line x1="100" x2="230" y1="168" y2="168" stroke={ROUGE} strokeWidth="2"/>{t(165, 184, 'retard τ', { size: 12, fill: ROUGE, gras: true })}
        {t(450, 40, 'entrée', { size: 12, a: 'end', fill: BLEU, gras: true })}{t(450, 112, 'sortie', { size: 12, a: 'end', fill: VERT, gras: true })}
      </g>
    </Cad>);
  return (
    <Cad h={150} titre="Un fichier, formé de nombreux bits, circule de l’émetteur vers le récepteur dans un canal de transmission">
      <g>
        <rect x="30" y="50" width="50" height="50" rx="8" fill="#fff" stroke={NOIR} strokeWidth="2"/>{t(55, 80, 'fichier', { size: 12, gras: true })}
        <rect x="110" y="62" width="250" height="26" rx="13" fill="#e0f2fe" stroke={BLEU} strokeWidth="1.6"/>
        {[0, 1, 2, 3, 4].map(k => <rect key={k} x={128 + k * 44} y="68" width="22" height="14" rx="3" fill="#bae6fd" stroke={BLEU}/>)}
        <rect x="390" y="50" width="50" height="50" rx="8" fill="#f0fdf4" stroke={VERT} strokeWidth="2"/>{t(415, 80, 'reçu', { size: 12, gras: true, fill: VERT })}
        {t(235, 116, 'canal de transmission', { size: 12, fill: K.gris })}
      </g>
    </Cad>);
}
