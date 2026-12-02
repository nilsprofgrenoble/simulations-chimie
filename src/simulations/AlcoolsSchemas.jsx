// Cartes « À retenir » de la simulation 355 (déshydratation d’un alcool, catalyseur ou intermédiaire, de l’étape à l’équation) et schéma neutre des exercices.
import { K, svgStyle } from "./schemaOutils";
const VERT = '#15803d', ORANGE = '#c2410c', BLEU = '#0369a1', VIOLET = '#6d28d9', NOIR = '#1e293b', GRIS = '#94a3b8';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text key={o.k} x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt} style={o.barre ? { textDecoration: 'line-through' } : undefined}>{s}</text>;
const pastille = (x, y, s, c, w = 74) => <g><rect x={x} y={y} width={w} height="20" rx="10" fill={c}/>{t(x + w / 2, y + 14.5, s, { fill: '#fff', gras: true, size: 11.5 })}</g>;

export function SvgDeshydratationCarte() {
  return cadre('Déshydratation d’un alcool : un atome H d’un carbone voisin de celui qui porte OH et le groupe OH partent sous forme d’eau, et une liaison double C=C apparaît. S’il y a plusieurs carbones voisins différents, on peut obtenir plusieurs alcènes.', 262,
    <g>{t(150, 24, 'déshydratation d’un alcool', { gras: true })}
      <rect x="14" y="38" width="272" height="112" rx="9" fill="#fff" stroke={ORANGE} strokeWidth="2"/>
      {t(70, 62, 'H', { gras: true, fill: ORANGE, size: 14 })}{t(110, 62, 'OH', { gras: true, fill: ORANGE, size: 14 })}
      <line x1="48" y1="106" x2="70" y2="86" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/><line x1="70" y1="86" x2="90" y2="106" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/><line x1="90" y1="106" x2="110" y2="86" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/><line x1="110" y1="86" x2="132" y2="106" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/>
      <line x1="70" y1="86" x2="70" y2="70" stroke={ORANGE} strokeWidth="2" strokeDasharray="3 3"/><line x1="110" y1="86" x2="110" y2="70" stroke={ORANGE} strokeWidth="2" strokeDasharray="3 3"/>
      {t(70, 124, 'Cβ', { fill: BLEU, gras: true })}{t(110, 124, 'Cα', { fill: BLEU, gras: true })}
      <path d="M144 96 L176 96" stroke={K.txt} strokeWidth="2.5" strokeLinecap="round"/><polygon points="184,96 174,91 174,101" fill={K.txt}/>
      <line x1="196" y1="106" x2="216" y2="86" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/><line x1="216" y1="86" x2="236" y2="106" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/>
      <line x1="199" y1="109" x2="214" y2="94" stroke={VERT} strokeWidth="2.6" strokeLinecap="round"/>
      {t(240, 80, '+ H₂O', { gras: true, size: 13 })}
      {t(150, 141, 'H du Cβ et OH du Cα partent', { size: 11.5 })}
      <rect x="14" y="160" width="272" height="88" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>
      {t(150, 182, 'formule : alcool − H₂O = alcène', { gras: true, size: 12.5 })}{t(150, 202, 'C₃H₈O → C₃H₆ + H₂O', { size: 12.5 })}
      {t(150, 224, 'plusieurs Cβ différents', { size: 12 })}{t(150, 240, '→ plusieurs alcènes possibles', { size: 12, gras: true })}</g>);
}
export function SvgRolesCarte() {
  const L = [['réactif', 'oui', 'non', 'disparaît', BLEU], ['catalyseur', 'oui', 'oui', 'consommé puis régénéré', VIOLET], ['intermédiaire', 'non', 'non', 'formé puis consommé', ORANGE], ['produit', 'non', 'oui', 'apparaît', VERT]];
  const tag = (x, y, s) => <g><rect x={x - 17} y={y - 12} width="34" height="19" rx="9.5" fill={s === 'oui' ? '#dcfce7' : '#f1f5f9'} stroke={s === 'oui' ? VERT : GRIS} strokeWidth="1.3"/>{t(x, y + 2, s, { size: 11.5, gras: true, fill: s === 'oui' ? VERT : '#64748b' })}</g>;
  return cadre('Le rôle d’une espèce dans un mécanisme : un réactif est présent au début mais pas à la fin ; un catalyseur est présent au début et à la fin, car il est consommé puis régénéré ; un intermédiaire n’est présent ni au début ni à la fin, car il est formé puis consommé ; un produit apparaît.', 262,
    <g>{t(150, 24, 'catalyseur ou intermédiaire ?', { gras: true })}
      {t(150, 52, 'au début', { size: 11.5, gras: true, fill: '#475569' })}{t(222, 52, 'à la fin', { size: 11.5, gras: true, fill: '#475569' })}
      {L.map(([n, d, f, ex, c], i) => <g key={n}><rect x="12" y={60 + i * 48} width="276" height="42" rx="9" fill="#fff" stroke={c} strokeWidth="2"/>
        {pastille(18, 66 + i * 48, n, c, 96)}{tag(150, 78 + i * 48, d)}{tag(222, 78 + i * 48, f)}{t(150, 96 + i * 48, ex, { size: 11.5, a: 'middle' })}</g>)}</g>);
}
export function SvgEquationCarte() {
  return cadre('De l’étape à l’équation : on additionne les étapes du mécanisme et on supprime les espèces qui apparaissent des deux côtés, c’est-à-dire le catalyseur H plus et les intermédiaires. Il reste alcool donne alcène plus eau, avec H plus au-dessus de la flèche.', 262,
    <g>{t(150, 24, 'du mécanisme à l’équation', { gras: true })}
      <rect x="14" y="38" width="272" height="120" rx="9" fill="#fff" stroke={VIOLET} strokeWidth="2"/>
      {t(150, 62, '1.  ROH + H⁺ → ROH₂⁺', { size: 12.5 })}{t(150, 86, '2.  ROH₂⁺ → R⁺ + H₂O', { size: 12.5 })}{t(150, 110, '3.  R⁺ → alcène + H⁺', { size: 12.5 })}
      <line x1="40" y1="120" x2="260" y2="120" stroke={GRIS} strokeWidth="1.5"/>
      {t(150, 144, 'on additionne les trois étapes', { size: 11.5, fill: '#475569' })}
      <rect x="14" y="168" width="272" height="80" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/>
      {t(150, 190, 'on barre ce qui est des deux côtés :', { size: 11.5 })}{t(150, 208, 'H⁺, ROH₂⁺ et R⁺', { size: 12, barre: true, fill: '#64748b' })}
      {t(150, 232, 'ROH → alcène + H₂O (H⁺ en catalyseur)', { gras: true, size: 12 })}</g>);
}
// schéma neutre des exercices : un alcool qui perd de l’eau
export function AlSchema() {
  return (
    <svg role="img" aria-label="Schéma général : un alcool, en milieu acide, perd une molécule d’eau et donne un alcène." viewBox="0 0 300 120" width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
      <rect x="4" y="4" width="292" height="112" rx="14" fill="#f8fafc" stroke={K.clair}/>
      {t(70, 52, 'alcool', { gras: true, size: 13.5, fill: ORANGE })}{t(150, 52, '→', { size: 22 })}{t(150, 38, 'H⁺', { size: 11.5, gras: true })}{t(222, 52, 'alcène + eau', { gras: true, size: 13.5, fill: BLEU })}
      {t(150, 88, 'on retire H et OH de deux carbones voisins', { size: 11.5 })}{t(150, 104, 'une liaison double C=C apparaît', { size: 11.5 })}
    </svg>);
}
