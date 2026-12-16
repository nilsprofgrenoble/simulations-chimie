// Schémas des cartes « À retenir » de la simulation 434 « Rectification et bilan de matière » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', GRIS = '#475569', INK = '#0f172a', VIOLET = '#7c3aed';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <defs><marker id="rcA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={GRIS}/></marker>
      <marker id="rcO" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={ORANGE}/></marker></defs>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Sub = ({ children }) => <tspan fontSize="0.74em" dy="0.32em">{children}</tspan>;
const Back = () => <tspan dy="-0.32em">{"​"}</tspan>;
const Col = ({ x = 100, y = 20, h = 130 }) => <rect x={x} y={y} width="56" height={h} rx="8" fill="#f1f5f9" stroke={GRIS} strokeWidth="2"/>;
const A = ({ d, o }) => <path d={d} fill="none" stroke={o ? ORANGE : GRIS} strokeWidth="3.4" strokeLinejoin="round" markerEnd={o ? 'url(#rcO)' : 'url(#rcA)'}/>;

// 1. Bilan global : ce qui entre = ce qui sort
export const SvgRetenirGlobal = () => (
  <Cadre h={176} label="Une colonne de rectification en régime permanent : l’alimentation F entre, le distillat D sort en tête et le résidu W sort en pied ; le débit entrant est égal à la somme des débits sortants, F = D + W.">
    <Col x={112} y={26} h={112}/><A d="M20 84 H108"/><text x="20" y="74" fontSize="14" fontWeight="700" fill={INK}>F</text>
    <A d="M168 40 H262"/><text x="266" y="45" fontSize="14" fontWeight="700" fill={INK}>D</text><text x="176" y="32" fontSize="12.5" fill={GRIS}>tête</text>
    <A d="M168 130 H262"/><text x="266" y="135" fontSize="14" fontWeight="700" fill={INK}>W</text><text x="176" y="122" fontSize="12.5" fill={GRIS}>pied</text>
    <text x="150" y="164" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>F = D + W</text>
  </Cadre>);

// 2. Bilan sur le constituant le plus volatil
export const SvgRetenirVolatil = () => (
  <Cadre h={184} label="Le constituant le plus volatil entre avec l’alimentation, F fois z_F, et sort dans le distillat, D fois x_D, et dans le résidu, W fois x_W : F·z_F = D·x_D + W·x_W.">
    <rect x="20" y="22" width="260" height="30" rx="6" fill="#e2e8f0" stroke={GRIS}/><rect x="20" y="22" width="104" height="30" rx="6" fill={BLEU} fillOpacity="0.85"/>
    <text x="150" y="16" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>entrée : F, dont F·z<Sub>F</Sub><Back/> de volatil</text>
    <rect x="20" y="86" width="150" height="30" rx="6" fill="#e2e8f0" stroke={GRIS}/><rect x="20" y="86" width="135" height="30" rx="6" fill={BLEU} fillOpacity="0.85"/>
    <rect x="170" y="86" width="110" height="30" rx="6" fill="#e2e8f0" stroke={GRIS}/><rect x="170" y="86" width="14" height="30" rx="4" fill={BLEU} fillOpacity="0.85"/>
    <text x="95" y="80" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>D·x<Sub>D</Sub><Back/></text><text x="225" y="80" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>W·x<Sub>W</Sub><Back/></text>
    <text x="20" y="136" fontSize="12.5" fill={GRIS}>sorties : D puis W</text>
    <text x="150" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>F·z<Sub>F</Sub><Back/> = D·x<Sub>D</Sub><Back/> + W·x<Sub>W</Sub><Back/></text>
  </Cadre>);

// 3. Deux équations, deux inconnues
export const SvgRetenirResoudre = () => (
  <Cadre h={176} label="Deux bilans, un sur le débit total et un sur le constituant volatil, forment un système de deux équations à deux inconnues D et W : on les résout, on trouve D puis W.">
    <rect x="16" y="18" width="268" height="40" rx="8" fill="#fff" stroke="#cbd5e1"/><text x="150" y="44" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK}>F = D + W</text>
    <rect x="16" y="68" width="268" height="40" rx="8" fill="#fff" stroke="#cbd5e1"/><text x="150" y="94" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK}>F·z<Sub>F</Sub><Back/> = D·x<Sub>D</Sub><Back/> + W·x<Sub>W</Sub><Back/></text>
    <path d="M150 112 V136" stroke={ORANGE} strokeWidth="3.4" markerEnd="url(#rcO)"/>
    <text x="150" y="162" textAnchor="middle" fontSize="14" fontWeight="700" fill={ORANGEF}>deux équations : on trouve D et W</text>
  </Cadre>);

// 4. Taux de reflux
export const SvgRetenirReflux = () => (
  <Cadre h={176} label="En tête de colonne, la vapeur V est condensée ; une partie du liquide, le débit L, retourne dans la colonne et le reste, le distillat D, est soutiré. Le taux de reflux est R égal à L divisé par D.">
    <Col x={30} y={18} h={134}/>
    <A d="M86 40 H140"/><text x="112" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>V</text>
    <rect x="142" y="22" width="70" height="36" rx="7" fill="#e0f2fe" stroke={BLEU} strokeWidth="2"/><text x="177" y="45" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU}>condenseur</text>
    <A d="M212 40 H262"/><text x="266" y="45" fontSize="13" fontWeight="700" fill={INK}>D</text>
    <A o d="M177 58 V80 H90"/><text x="188" y="78" fontSize="13" fontWeight="700" fill={ORANGEF}>L</text>
    <rect x="124" y="104" width="160" height="50" rx="8" fill="#fff" stroke="#cbd5e1"/>
    <text x="140" y="136" fontSize="15" fontWeight="700" fill={INK}>R =</text><line x1="176" x2="216" y1="130" y2="130" stroke={INK} strokeWidth="1.6"/>
    <text x="196" y="124" textAnchor="middle" fontSize="14" fontWeight="700" fill={ORANGEF}>L</text><text x="196" y="148" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>D</text>
    <text x="226" y="136" fontSize="12.5" fill={GRIS}>sans unité</text>
  </Cadre>);

// 5. Débits de liquide et de vapeur en tête
export const SvgRetenirDebits = () => (
  <Cadre h={170} label="Au condenseur total, toute la vapeur V est condensée : une partie L retourne dans la colonne, le reste D est soutiré. Le débit de vapeur est donc V égal à L plus D.">
    <rect x="20" y="30" width="86" height="40" rx="8" fill="#fff" stroke={BLEU} strokeWidth="2"/><text x="63" y="56" textAnchor="middle" fontSize="15" fontWeight="700" fill={BLEU}>V</text>
    <path d="M110 50 H140" stroke={GRIS} strokeWidth="3" markerEnd="url(#rcA)"/>
    <rect x="144" y="14" width="64" height="30" rx="7" fill="#fff" stroke={ORANGE} strokeWidth="2"/><text x="176" y="35" textAnchor="middle" fontSize="14" fontWeight="700" fill={ORANGEF}>L</text>
    <rect x="144" y="56" width="64" height="30" rx="7" fill="#fff" stroke={GRIS} strokeWidth="2"/><text x="176" y="77" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>D</text>
    <text x="216" y="35" fontSize="12.5" fill={GRIS}>retourne</text><text x="216" y="77" fontSize="12.5" fill={GRIS}>soutiré</text>
    <text x="150" y="130" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>V = L + D</text>
    <text x="150" y="154" textAnchor="middle" fontSize="12.5" fill={GRIS}>condenseur total, régime permanent</text>
  </Cadre>);

// 6. Compromis du taux de reflux
export const SvgRetenirCompromis = () => (
  <Cadre h={176} label="Quand on augmente le taux de reflux, le distillat est plus pur mais le débit de vapeur augmente : il faut davantage d’énergie au bouilleur. Le taux de reflux est un compromis.">
    <text x="150" y="26" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK}>R augmente</text>
    <path d="M110 36 L72 74" stroke={VERT} strokeWidth="3.4" markerEnd="url(#rcA)"/><path d="M190 36 L228 74" stroke={ORANGE} strokeWidth="3.4" markerEnd="url(#rcO)"/>
    <rect x="16" y="80" width="116" height="52" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/><text x="74" y="103" textAnchor="middle" fontSize="13" fontWeight="700" fill={VERT}>séparation</text><text x="74" y="122" textAnchor="middle" fontSize="13" fontWeight="700" fill={VERT}>meilleure</text>
    <rect x="168" y="80" width="116" height="52" rx="9" fill="#fff" stroke={ORANGE} strokeWidth="2"/><text x="226" y="103" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGEF}>V plus grand</text><text x="226" y="122" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGEF}>plus d’énergie</text>
    <text x="150" y="160" textAnchor="middle" fontSize="12.5" fill={GRIS}>on cherche le meilleur compromis</text>
  </Cadre>);
