// Schémas des cartes « À retenir » de la simulation « Linéarité d'une méthode » (viewBox 300 de large, textes ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#c2410c', DROITE = '#334155', VERT = '#15803d', ROUGE = '#dc2626', GRIS = '#475569', ENCRE = '#0f172a';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };
const S = { display: 'block', maxWidth: 320, margin: '4px auto 2px' };

// Résidus schématiques : arche (courbure) ou nuage sans forme
const ARCHE = [-0.9, -0.2, 0.4, 0.7, 0.75, 0.5, -0.1, -1.1];
const BRUIT = [[0.3, -0.5, 0.1], [-0.2, 0.4, 0.1], [0.5, -0.1, -0.4], [-0.3, 0.2, 0.3], [0.1, -0.4, 0.2], [0.4, 0.0, -0.3], [-0.5, 0.3, 0.1], [0.2, -0.2, -0.1]];

function MiniResidus({ ox, oy, w, h, ecarts, disp, titre, verdict, coulV }) {
  const X0 = ox + 10, X1 = ox + w - 10, yc = oy + h / 2 + 6, k = (h / 2 - 22) / 1.6;
  return <g>
    <rect x={ox} y={oy} width={w} height={h} rx="10" fill="#fff" stroke="#e2e8f0"/>
    <text x={ox + w / 2} y={oy + 17} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>{titre}</text>
    <line x1={X0} x2={X1} y1={yc} y2={yc} stroke={DROITE} strokeWidth="1.8"/>
    {ecarts.map((e, i) => { const x = X0 + 8 + i * (X1 - X0 - 16) / 7; return <g key={i}>
      {BRUIT[i].map((b, j) => <circle key={j} cx={x + (j - 1) * 2.5} cy={yc - (e + b * disp) * k} r="2.6" fill={BLEU} fillOpacity="0.85"/>)}
    </g>; })}
    {verdict && <text x={ox + w / 2} y={oy + h - 7} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={coulV}>{verdict}</text>}
  </g>;
}

// Carte : R² ne valide pas la linéarité
export function SvgRetenirR2() {
  return (
    <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Deux gammes : R² = 0,9994 avec une courbure nette ; R² = 0,996 sans forme visible. R² ne dit pas laquelle est linéaire." style={S}>
      <MiniResidus ox={4} oy={4} w={144} h={142} ecarts={ARCHE} disp={0.25} titre="R² = 0,9994" verdict="courbure" coulV={ROUGE}/>
      <MiniResidus ox={152} oy={4} w={144} h={142} ecarts={ARCHE.map(() => 0)} disp={1.5} titre="R² = 0,996" verdict="sans forme" coulV={VERT}/>
    </svg>);
}

// Carte : deux sources d'écart (écart à la droite, dispersion des répétitions)
export function SvgRetenirDeuxSources() {
  const yc = 104, x = 150;
  return (
    <svg viewBox="0 0 300 172" width="100%" role="img" aria-label="Un niveau de la gamme : trois fioles (points bleus), leur dispersion (bande bleue) et l'écart de leur moyenne (losange orange) à la droite (flèche orange)." style={S}>
      <rect x="2" y="2" width="296" height="168" rx="12" fill="#fffbf5" stroke="#fed7aa"/>
      <line x1="16" x2="284" y1={yc} y2={yc} stroke={DROITE} strokeWidth="2.4"/>
      <text x="282" y={yc + 18} textAnchor="end" fontSize="12.5" fontWeight="700" fill={DROITE}>la droite</text>
      <rect x={x - 9} y="34" width="18" height="44" rx="9" fill={BLEU} fillOpacity="0.18" stroke={BLEU} strokeWidth="1.5"/>
      {[40, 56, 72].map((y, j) => <circle key={j} cx={x + (j - 1) * 3} cy={y} r="4.6" fill={BLEU} stroke="#fff" strokeWidth="1.2"/>)}
      <path d={`M${x} 49 l7 7 l-7 7 l-7 -7 z`} fill={ORANGE} stroke="#fff" strokeWidth="1.3"/>
      <g stroke={ORANGE} strokeWidth="2.6" fill={ORANGE}><line x1={x + 26} x2={x + 26} y1={yc - 2} y2="64"/><path d={`M${x + 26} 56 l-5 9 h10 z`} stroke="none"/></g>
      <text x={x + 36} y="74" fontSize="12.5" fontWeight="700" fill={ORANGE}>écart à la droite</text>
      <text x={x + 36} y="90" fontSize="12.5" fill={ORANGE}>(erreur de modèle)</text>
      <text x={x - 18} y="44" textAnchor="end" fontSize="12.5" fontWeight="700" fill={BLEU}>dispersion</text>
      <text x={x - 18} y="60" textAnchor="end" fontSize="12.5" fill={BLEU}>des fioles</text>
      <text x={x - 18} y="76" textAnchor="end" fontSize="12.5" fill={BLEU}>(répétabilité)</text>
      <text x="150" y="150" textAnchor="middle" fontSize="12.5" fill={GRIS}>un niveau de concentration, 3 fioles</text>
    </svg>);
}

// Carte : le test de Fisher (rapport des deux variances, zone de rejet)
export function SvgRetenirFisher() {
  const X0 = 20, X1 = 284, Y1 = 96, fc = 160;
  const pts = Array.from({ length: 60 }, (_, i) => { const t = i / 59, x = X0 + t * (X1 - X0), v = t * 6; return `${x.toFixed(1)} ${(Y1 - 64 * Math.pow(v, 1.2) * Math.exp(-v * 1.25) * 2.1).toFixed(1)}`; });
  return (
    <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Fexp, rapport de la variance de l'écart à la droite sur la variance de répétabilité, comparé à Ftable : au-delà, zone de rejet de la linéarité." style={S}>
      <rect x="2" y="2" width="296" height="146" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      <path d={`M${pts.join(' L')}`} fill="none" stroke={BLEU} strokeWidth="2.2"/>
      <path d={`M${fc} ${Y1} L${pts.filter(p => +p.split(' ')[0] >= fc).join(' L')} L${X1} ${Y1} Z`} fill={ROUGE} fillOpacity="0.6"/>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke="#94a3b8" strokeWidth="1.5"/>
      <line x1={fc} x2={fc} y1="34" y2={Y1} stroke="#991b1b" strokeWidth="2" strokeDasharray="5 3"/>
      <text x={fc} y="26" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#991b1b" style={halo}>Ftable</text>
      <text x={X0} y="116" fontSize="12.5" fontWeight="700" fill={VERT}>Fexp ≤ Ftable : pas de rejet</text>
      <text x={X1} y="136" textAnchor="end" fontSize="12.5" fontWeight="700" fill={ROUGE}>Fexp &gt; Ftable : linéarité rejetée</text>
    </svg>);
}

// Carte : domaine de linéarité
export function SvgRetenirDomaine() {
  const X0 = 26, X1 = 286, Y0 = 18, Y1 = 118, px = c => X0 + c / 8.6 * (X1 - X0), py = a => Y1 - a / 1.7 * (Y1 - Y0);
  const A = c => -Math.log10((10 ** (-0.199 * c) + 0.008) / 1.008);
  const courbe = Array.from({ length: 40 }, (_, i) => { const c = i * 8.6 / 39; return `${px(c).toFixed(1)} ${py(A(c)).toFixed(1)}`; }).join(' L');
  return (
    <svg viewBox="0 0 300 160" width="100%" role="img" aria-label="Domaine de linéarité : on retire les niveaux du haut, où la courbe s'infléchit, jusqu'à ce que le test ne rejette plus la linéarité." style={S}>
      <rect x="2" y="2" width="296" height="156" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      <rect x={px(0)} y={Y0} width={px(5.5) - px(0)} height={Y1 - Y0} fill={VERT} fillOpacity="0.1"/>
      <rect x={px(5.5)} y={Y0} width={X1 - px(5.5)} height={Y1 - Y0} fill="#e2e8f0" opacity="0.8"/>
      <line x1={px(0)} y1={py(0)} x2={px(8.6)} y2={py(0.199 * 8.6)} stroke={VERT} strokeWidth="1.6" strokeDasharray="6 4"/>
      <path d={`M${courbe}`} fill="none" stroke={BLEU} strokeWidth="2.2"/>
      {[1, 2, 3, 4, 5, 6, 7, 8].map(c => <circle key={c} cx={px(c)} cy={py(A(c))} r="3.6" fill={BLEU} opacity={c <= 5 ? 1 : 0.4}/>)}
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke="#94a3b8"/>
      <text x={px(2.75)} y={Y0 + 16} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>domaine de linéarité</text>
      <text x={(px(5.5) + X1) / 2} y={Y1 - 8} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={GRIS}>retiré</text>
      <text x="150" y="140" textAnchor="middle" fontSize="12.5" fill={GRIS}>C croissante →</text>
    </svg>);
}

// Carte : pas de rejet ≠ linéaire (le test ne voit rien si la dispersion est forte)
export function SvgRetenirNonRejet() {
  return (
    <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Même courbure : visible avec une dispersion faible (rejet), cachée par une dispersion forte (pas de rejet)." style={S}>
      <MiniResidus ox={4} oy={4} w={144} h={142} ecarts={ARCHE} disp={0.25} titre="dispersion faible" verdict="rejet : courbure vue" coulV={ROUGE}/>
      <MiniResidus ox={152} oy={4} w={144} h={142} ecarts={ARCHE} disp={2.2} titre="dispersion forte" verdict="pas de rejet" coulV={GRIS}/>
    </svg>);
}

// Carte : hypothèses du test
export function SvgRetenirHypotheses() {
  const cloche = Array.from({ length: 30 }, (_, i) => { const t = -2.4 + i * 4.8 / 29; return `${(232 + t * 20).toFixed(1)} ${(78 - 40 * Math.exp(-t * t / 2)).toFixed(1)}`; }).join(' L');
  return (
    <svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Trois hypothèses : fioles indépendantes, même dispersion à tous les niveaux, loi normale." style={S}>
      <rect x="2" y="2" width="296" height="116" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      {[0, 1, 2].map(k => <g key={k} transform={`translate(${22 + k * 18} ${30 + k * 4})`}>
        <path d="M-4 0 L-4 22 C -4 26 -14 30 -14 38 A 14 12 0 0 0 14 38 C 14 30 4 26 4 22 L4 0 Z" fill="#fde2d6" stroke="#64748b" strokeWidth="1.2"/></g>)}
      <text x="50" y="104" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>indépendantes</text>
      {[0, 1, 2].map(k => <rect key={k} x={124 + k * 18} y={44} width="10" height="34" rx="5" fill={BLEU} fillOpacity="0.2" stroke={BLEU}/>)}
      <text x="150" y="104" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>même dispersion</text>
      <path d={`M${cloche}`} fill="none" stroke={BLEU} strokeWidth="2.2"/>
      <line x1="184" x2="280" y1="78" y2="78" stroke="#94a3b8"/>
      <text x="232" y="104" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>loi normale</text>
    </svg>);
}
