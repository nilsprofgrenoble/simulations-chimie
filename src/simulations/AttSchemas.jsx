// Cartes « À retenir » de la simulation 337 (chaîne de transmission, divergence, décibels, libre ou guidé) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const boite = (x, y, w, h, txt, fill, col, size = 12) => (<g><rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={col} strokeWidth="1.6"/>{t(x + w / 2, y + h / 2 + 4, txt, { size, gras: true, fill: col })}</g>);
const fleche = (x1, y1, x2, y2, col = NOIR) => (<g><line x1={x1} y1={y1} x2={x2 - 5} y2={y2} stroke={col} strokeWidth="2" strokeLinecap="round"/><path d={`M${x2},${y2} L${x2 - 8},${y2 - 4} L${x2 - 8},${y2 + 4} Z`} fill={col}/></g>);

export function SvgChaineCarte() {
  return cadre('Chaîne de transmission : une source d’information, un émetteur qui code, un canal de transmission en propagation libre ou guidée, un récepteur qui décode, puis un destinataire.', 232,
    <g>
      {boite(10, 40, 62, 32, 'source', '#f1f5f9', NOIR)}{boite(92, 40, 62, 32, 'émetteur', '#eff6ff', BLEU)}{boite(174, 40, 52, 32, 'canal', '#fff7ed', ORANGE)}{boite(240, 40, 52, 32, 'récepteur', '#f0fdf4', VERT, 11)}
      {fleche(72, 56, 90, 56)}{fleche(154, 56, 172, 56)}{fleche(226, 56, 238, 56)}
      {t(150, 108, 'canal :', { size: 12.5, gras: true, a: 'middle' })}
      <path d="M40,150 q18,-30 36,0 q18,30 36,0" fill="none" stroke={BLEU} strokeWidth="2.4"/>{t(76, 190, 'libre : l’onde diverge', { size: 12, fill: BLEU, gras: true })}
      <rect x="170" y="140" width="110" height="18" rx="9" fill="#fed7aa" stroke={ORANGE} strokeWidth="1.6"/>{t(225, 190, 'guidée : câble, fibre', { size: 12, fill: ORANGE, gras: true })}
      {t(150, 218, 'on code l’information avant de la transmettre', { size: 11.5, fill: K.gris })}
    </g>);
}
export function SvgDivergenceCarte() {
  return cadre('Onde sphérique : la puissance P de l’émetteur se répartit sur une sphère de plus en plus grande ; un récepteur plus éloigné reçoit une intensité plus faible, I égale P divisée par quatre pi d au carré.', 228,
    <g>
      <circle cx="40" cy="92" r="7" fill={NOIR}/>
      <path d="M72,50 A52,52 0 0 1 72,134" fill="none" stroke={BLEU} strokeWidth="2.4"/><path d="M122,30 A100,100 0 0 1 122,154" fill="none" stroke={BLEU} strokeWidth="2.4" opacity="0.6"/><path d="M178,12 A152,152 0 0 1 178,172" fill="none" stroke={BLEU} strokeWidth="2.4" opacity="0.35"/>
      <rect x="86" y="82" width="8" height="20" rx="2" fill={VERT}/><rect x="190" y="82" width="8" height="20" rx="2" fill={VERT} opacity="0.7"/>
      {t(40, 120, 'S', { size: 12.5, gras: true })}{t(62, 164, 'd', { size: 12.5, gras: true, fill: BLEU })}
      {t(150, 196, 'I = P / (4π d²)', { size: 14, gras: true })}{t(150, 216, 'd double : I est divisée par 4', { size: 12, fill: K.gris })}
    </g>);
}
export function SvgDecibelCarte() {
  return cadre('Atténuation en décibels : A égale 10 log de Pe sur Ps pour des puissances, et 20 log de Ue sur Us pour des amplitudes ; une atténuation de 3 dB correspond à une puissance divisée par 2.', 224,
    <g>
      {boite(14, 26, 118, 34, 'Pe', '#eff6ff', BLEU, 14)}{boite(168, 26, 118, 34, 'Ps', '#f0fdf4', VERT, 14)}{fleche(132, 43, 166, 43)}
      {t(150, 92, 'A = 10 log (Pe / Ps)', { size: 14.5, gras: true })}
      {t(150, 120, 'A = 20 log (Ue / Us)', { size: 14.5, gras: true })}
      {t(150, 144, 'amplitudes : P proportionnelle à U²', { size: 12, fill: K.gris })}
      {t(150, 176, '+ 3 dB : puissance ÷ 2', { size: 13, gras: true, fill: ORANGE })}{t(150, 198, '+ 10 dB : puissance ÷ 10', { size: 13, gras: true, fill: ORANGE })}
    </g>);
}
export function SvgLibreGuideCarte() {
  return cadre('Libre ou guidé : en propagation libre, l’atténuation vient de la divergence et augmente de 6 dB chaque fois que la distance double ; en propagation guidée, elle vient de l’absorption et vaut alpha fois la longueur, proportionnelle à L.', 232,
    <g>
      <line x1="40" y1="170" x2="270" y2="170" stroke={NOIR} strokeWidth="1.8"/><line x1="40" y1="170" x2="40" y2="30" stroke={NOIR} strokeWidth="1.8"/>
      <path d="M44,120 C80,98 120,88 160,80 C190,76 230,70 266,66" fill="none" stroke={BLEU} strokeWidth="2.6"/>
      <line x1="44" y1="162" x2="262" y2="38" stroke={ORANGE} strokeWidth="2.6"/>
      {t(268, 186, 'distance', { size: 12, a: 'end', fill: K.gris })}{t(36, 28, 'A', { size: 13, a: 'end', gras: true })}
      {t(150, 108, 'libre : divergence', { size: 12, fill: BLEU, gras: true })}{t(100, 62, 'guidé : A = α L', { size: 12, fill: ORANGE, gras: true })}
      {t(150, 208, 'les deux courbes se croisent', { size: 12.5, fill: K.gris })}
    </g>);
}

const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
export function AttSchema({ type2: type = 'chaine' }) {
  if (type === 'libre') return (
    <Cad h={190} titre="Un émetteur au centre d’arcs de cercle de plus en plus larges, et deux récepteurs placés à des distances différentes">
      <g>
        <circle cx="70" cy="95" r="8" fill={NOIR}/>
        {[60, 120, 190, 270].map((r, k) => <path key={r} d={`M${70 + r * 0.9},${95 - r * 0.42} A${r},${r} 0 0 1 ${70 + r * 0.9},${95 + r * 0.42}`} fill="none" stroke={BLEU} strokeWidth="2.4" opacity={1 - k * 0.2}/>)}
        <rect x="190" y="82" width="9" height="26" rx="2" fill={VERT}/><rect x="338" y="82" width="9" height="26" rx="2" fill={VERT}/>
        {t(70, 126, 'émetteur', { size: 12.5, gras: true })}{t(194, 130, 'R₁', { size: 13, gras: true })}{t(342, 130, 'R₂', { size: 13, gras: true })}
      </g>
    </Cad>);
  if (type === 'guide') return (
    <Cad h={150} titre="Un câble relie un émetteur à un récepteur ; le signal sinusoïdal à l’intérieur du câble a une amplitude qui diminue le long du câble">
      <g>
        <rect x="70" y="40" width="340" height="70" rx="30" fill="#fed7aa" opacity="0.5" stroke={ORANGE} strokeWidth="1.6"/>
        <path d={Array.from({ length: 101 }, (_, k) => `${k ? 'L' : 'M'}${80 + k * 3.2},${75 - 28 * Math.exp(-k / 70) * Math.sin(k * 0.45)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="2.6"/>
        <circle cx="50" cy="75" r="9" fill={NOIR}/><rect x="420" y="65" width="14" height="20" rx="4" fill={VERT} stroke={NOIR} strokeWidth="1.6"/>
        {t(50, 108, 'émetteur', { size: 12, gras: true })}{t(427, 108, 'récepteur', { size: 12, gras: true })}
      </g>
    </Cad>);
  if (type === 'courbes') return (
    <Cad h={210} titre="Deux courbes d’atténuation en décibels en fonction de la distance : l’une, concave, pour la propagation libre ; l’autre, rectiligne, pour la propagation guidée">
      <g>
        <line x1="80" x2="430" y1="165" y2="165" stroke={NOIR} strokeWidth="1.8"/><line x1="80" x2="80" y1="165" y2="26" stroke={NOIR} strokeWidth="1.8"/>
        <path d="M84,120 C150,92 220,80 280,70 C340,62 390,58 428,54" fill="none" stroke={BLEU} strokeWidth="2.8"/><line x1="84" y1="158" x2="420" y2="36" stroke={ORANGE} strokeWidth="2.8"/>
        {t(430, 188, 'distance', { size: 12.5, a: 'end', gras: true })}{t(74, 28, 'A (dB)', { size: 12.5, a: 'end', gras: true })}
        {t(250, 112, 'libre', { size: 13, gras: true, fill: BLEU })}{t(160, 70, 'guidé', { size: 13, gras: true, fill: ORANGE })}
      </g>
    </Cad>);
  return (
    <Cad h={150} titre="Chaîne de transmission : source, émetteur, canal, récepteur, destinataire, reliés par des flèches">
      <g>
        {[['source', 20, '#f1f5f9', NOIR], ['émetteur', 112, '#eff6ff', BLEU], ['canal', 204, '#fff7ed', ORANGE], ['récepteur', 296, '#f0fdf4', VERT], ['destinataire', 388, '#f1f5f9', NOIR]].map(([n, x, f, c], k) => <g key={n}>{boite(x, 54, 80, 40, n, f, c, 12)}{k < 4 && fleche(x + 80, 74, x + 92, 74)}</g>)}
      </g>
    </Cad>);
}
