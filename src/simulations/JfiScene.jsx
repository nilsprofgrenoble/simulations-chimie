// Scènes de la simulation « Mesurer et évaluer l'incertitude » (sim 371, 1STL SPCL) : pH-mètre, points de mesure sur un axe, intervalle d'une notice, conductimètre, pipette graduée.
import { nbf } from './jfiModele';

const ENCRE = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', VIOLET = '#6d28d9', ROUGE = '#dc2626';
const svgBase = { width: '100%', maxWidth: 440, height: 'auto', display: 'block', margin: '0 auto' };

// pH-mètre dans une solution tampon : l'écran affiche la dernière lecture
export function PhMetreScene({ lecture = null, k = 0, n = 8, aria }) {
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={aria || `pH-mètre plongé dans une solution tampon, lecture ${lecture == null ? 'non faite' : nbf(lecture, 2)}.`} style={svgBase}>
      <rect x="4" y="6" width="352" height="188" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <rect x="196" y="34" width="140" height="120" rx="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.4"/>
      <rect x="208" y="46" width="116" height="56" rx="8" fill="#0f172a"/>
      <text x="266" y="84" textAnchor="middle" fontSize="30" fontWeight="800" fill={lecture == null ? '#475569' : '#86efac'} fontFamily="monospace">{lecture == null ? '– – –' : nbf(lecture, 2)}</text>
      <text x="266" y="60" textAnchor="middle" fontSize="12" fill="#94a3b8">pH</text>
      <circle cx="232" cy="130" r="10" fill="#cbd5e1" stroke="#64748b"/><circle cx="266" cy="130" r="10" fill="#cbd5e1" stroke="#64748b"/>
      <text x="266" y="172" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={GRIS}>lecture {k} sur {n}</text>
      {/* électrode et bécher */}
      <path d="M40 90 V158 Q40 170 52 170 H128 Q140 170 140 158 V90" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round"/>
      <path d="M43 112 H137 V158 Q137 167 128 167 H52 Q43 167 43 158 Z" fill="#fde68a"/>
      <rect x="86" y="30" width="9" height="106" rx="4" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.6"/>
      <circle cx="90.5" cy="140" r="7" fill="#bae6fd" stroke={GRIS} strokeWidth="1.6"/>
      <polyline points="90.5,30 90.5,20 196,20 196,34" fill="none" stroke={GRIS} strokeWidth="2.2"/>
      <text x="90" y="186" textAnchor="middle" fontSize="12" fontWeight="700" fill={GRIS}>tampon de pH certifié</text>
    </svg>);
}

// points de mesure empilés sur un axe ; moyenne et bande ± 2u ; valeur de référence
export function DroitePoints({ valeurs = [], lo, hi, pas = 0.05, q = 0.01, vref = null, moy = null, u = null, montreMoy = false, montreU = false, montreEtendue = false, unite = '', dec = 2, aria }) {
  const W = 360, x0 = 22, x1 = 340, yAxe = 150, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
  const compte = {}; valeurs.forEach(v => { const k = Math.round(v / q); compte[k] = (compte[k] || 0) + 1; });
  const ticks = []; for (let v = Math.ceil(lo / pas - 1e-9) * pas; v <= hi + 1e-9; v += pas) ticks.push(Number(v.toFixed(6)));
  const r = Math.max(3.6, Math.min(6.5, (X(lo + q) - X(lo)) * 0.45));
  return (
    <svg viewBox={`0 0 ${W} 200`} role="img" aria-label={aria || `Axe gradué avec ${valeurs.length} mesures${vref != null ? ` et la valeur de référence ${nbf(vref, dec)}` : ''}.`} style={svgBase}>
      <rect x="4" y="6" width="352" height="188" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {vref != null && <g><line x1={X(vref)} y1="26" x2={X(vref)} y2={yAxe} stroke={VERT} strokeWidth="2.2" strokeDasharray="5 3"/><text x={X(vref)} y="22" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={VERT}>référence {nbf(vref, dec)}</text></g>}
      {montreMoy && moy != null && montreU && u != null && <rect x={X(moy - 2 * u)} y="36" width={Math.max(2, X(moy + 2 * u) - X(moy - 2 * u))} height={yAxe - 36} fill="#ddd6fe" opacity="0.55"/>}
      <line x1={x0} y1={yAxe} x2={x1} y2={yAxe} stroke={ENCRE} strokeWidth="1.8"/>
      {ticks.map(v => <g key={v}><line x1={X(v)} y1={yAxe} x2={X(v)} y2={yAxe + 5} stroke={ENCRE}/><text x={X(v)} y={yAxe + 19} textAnchor="middle" fontSize="12.5" fill={GRIS}>{nbf(v, dec)}</text></g>)}
      <text x={x1} y={yAxe + 36} textAnchor="end" fontSize="12.5" fontWeight="700" fill={ENCRE}>valeur mesurée{unite ? ` (${unite})` : ''}</text>
      {Object.entries(compte).flatMap(([k, c]) => Array.from({ length: c }, (_, i) => <circle key={`${k}-${i}`} cx={X(Number(k) * q)} cy={yAxe - r - 1 - i * (2 * r + 1)} r={r} fill={BLEU} stroke="white" strokeWidth="1"/>))}
      {montreMoy && moy != null && <g><line x1={X(moy)} y1="40" x2={X(moy)} y2={yAxe} stroke={ORANGE} strokeWidth="2.6"/><text x={X(moy)} y="36" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ORANGE}>moyenne {nbf(moy, dec + 1)}</text></g>}
      {montreEtendue && valeurs.length > 1 && <g><line x1={X(Math.min(...valeurs))} y1={yAxe + 46} x2={X(Math.max(...valeurs))} y2={yAxe + 46} stroke={VIOLET} strokeWidth="2.4"/><text x={(X(Math.min(...valeurs)) + X(Math.max(...valeurs))) / 2} y={yAxe + 42} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={VIOLET}>étendue</text></g>}
    </svg>);
}

// intervalle garanti par une notice : [L − a, L + a], loi uniforme, incertitude-type u
export function IntervalleNotice({ L, a, u = null, vref = null, unite = 'µS/cm', dec = 1, montreU = false, montreRef = false, montreBornes = true, aria }) {
  const marge = Math.max(a * 1.6, vref != null ? Math.abs(vref - L) * 1.3 : 0), lo = L - marge, hi = L + marge, x0 = 24, x1 = 336, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), y = 128;
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={aria || `Intervalle de valeurs possibles autour de la lecture ${nbf(L, dec)} ${unite}, de demi-étendue ${nbf(a, 2)}.`} style={svgBase}>
      <rect x="4" y="6" width="352" height="188" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <rect x={X(L - a)} y="52" width={X(L + a) - X(L - a)} height={y - 52} fill="#bae6fd" stroke={BLEU} strokeWidth="2" rx="3"/>
      <text x={X(L)} y="86" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU}>toutes les valeurs de</text>
      <text x={X(L)} y="102" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU}>l’intervalle sont possibles</text>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={ENCRE} strokeWidth="1.8"/>
      <line x1={X(L)} y1="46" x2={X(L)} y2="54" stroke={ORANGE} strokeWidth="2.6"/><line x1={X(L)} y1={y - 8} x2={X(L)} y2={y + 6} stroke={ORANGE} strokeWidth="2.6"/><text x={X(L)} y="40" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ORANGE}>lecture {nbf(L, dec)}</text>
      {montreBornes && <g fontSize="12.5" fill={GRIS}><text x={X(L - a)} y={y + 20} textAnchor="middle">{nbf(L - a, dec + 1)}</text><text x={X(L + a)} y={y + 20} textAnchor="middle">{nbf(L + a, dec + 1)}</text></g>}
      {montreBornes && <g><line x1={X(L - a)} y1={y + 28} x2={X(L + a)} y2={y + 28} stroke={VIOLET} strokeWidth="2.2"/><text x={X(L)} y={y + 44} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={VIOLET}>± a = ± {nbf(a, 2)} {unite}</text></g>}
      {montreU && u != null && <g><line x1={X(L - u)} y1={y - 8} x2={X(L + u)} y2={y - 8} stroke={ROUGE} strokeWidth="3"/><text x={X(L)} y={y + 62} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE}>u = a/√3 = {nbf(u, 2)} {unite}</text></g>}
      {montreRef && vref != null && <g><line x1={X(vref)} y1="52" x2={X(vref)} y2={y} stroke={VERT} strokeWidth="2.2" strokeDasharray="5 3"/><text x={X(vref)} y="64" textAnchor={vref > L ? 'start' : 'end'} fontSize="12" fontWeight="700" fill={VERT}>{vref > L ? ' ' : ''}réf. {nbf(vref, dec)}{vref > L ? '' : ' '}</text></g>}
    </svg>);
}

// conductimètre : lecture, calibre et quantum
export function ConductimetreScene({ L = 146.3, calibre = 200, q = 0.1, aria }) {
  return (
    <svg viewBox="0 0 360 190" role="img" aria-label={aria || `Conductimètre affichant ${nbf(L, q < 1 ? 1 : 0)} microsiemens par centimètre sur le calibre ${calibre}.`} style={svgBase}>
      <rect x="4" y="6" width="352" height="178" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <rect x="150" y="26" width="190" height="130" rx="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.4"/>
      <rect x="164" y="40" width="162" height="62" rx="8" fill="#0f172a"/>
      <text x="245" y="84" textAnchor="middle" fontSize="32" fontWeight="800" fill="#86efac" fontFamily="monospace">{nbf(L, q < 1 ? 1 : 0)}</text>
      <text x="316" y="56" textAnchor="end" fontSize="11.5" fill="#94a3b8">µS/cm</text>
      <text x="245" y="126" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>calibre 0 à {calibre}</text>
      <text x="245" y="144" textAnchor="middle" fontSize="12.5" fill={GRIS}>dernier chiffre : q = {nbf(q, q < 1 ? 1 : 0)}</text>
      <path d="M40 100 V150 Q40 164 54 164 H108 Q122 164 122 150 V100" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round"/>
      <path d="M43 118 H119 V150 Q119 161 108 161 H54 Q43 161 43 150 Z" fill="#bfdbfe"/>
      <rect x="70" y="34" width="22" height="82" rx="5" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.6"/><rect x="74" y="108" width="14" height="14" rx="2" fill="#94a3b8"/>
      <polyline points="81,34 81,26 150,26 150,40" fill="none" stroke={GRIS} strokeWidth="2.2"/>
      <text x="81" y="180" textAnchor="middle" fontSize="12" fontWeight="700" fill={GRIS}>cellule de mesure</text>
    </svg>);
}

// pipette graduée : ménisque et graduations (d = écart entre deux graduations)
export function PipetteScene({ V = 7.4, d = 0.1, aria }) {
  const top = 24, h = 150, X0 = 150, Y = v => top + (v / 10) * h;
  const grad = []; for (let v = 0; v <= 10 + 1e-9; v += d) grad.push(Number(v.toFixed(3)));
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={aria || `Pipette graduée de 10 mL (graduations de ${nbf(d, 1)} mL) dont le ménisque est vers ${nbf(V, 1)} mL.`} style={svgBase}>
      <rect x="4" y="6" width="352" height="188" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <rect x={X0} y={top} width="36" height={h} rx="6" fill="white" stroke="#64748b" strokeWidth="2.6"/>
      <rect x={X0 + 2} y={Y(V)} width="32" height={top + h - Y(V) - 2} fill="#bfdbfe"/>
      {grad.map(v => { const g = Math.abs(v - Math.round(v)) < 1e-6; return <g key={v}><line x1={X0} y1={Y(v)} x2={X0 + (g ? 22 : 12)} y2={Y(v)} stroke={ENCRE} strokeWidth={g ? 1.8 : 1}/>{g && <text x={X0 - 6} y={Y(v) + 4} textAnchor="end" fontSize="12.5" fill={GRIS}>{v}</text>}</g>; })}
      <line x1={X0 + 36} y1={Y(V)} x2="236" y2={Y(V)} stroke={ORANGE} strokeWidth="2.4"/><text x="242" y={Y(V) + 4} fontSize="12.5" fontWeight="800" fill={ORANGE}>ménisque</text>
      <text x="242" y="62" fontSize="12.5" fill={GRIS}>2 graduations voisines</text><text x="242" y="78" fontSize="12.5" fill={GRIS}>sont séparées de</text><text x="242" y="96" fontSize="13.5" fontWeight="800" fill={VIOLET}>d = {nbf(d, 1)} mL</text>
      <text x={X0 + 18} y="190" textAnchor="middle" fontSize="12" fontWeight="700" fill={GRIS}>volume en mL</text>
    </svg>);
}

// histogramme d'une série : un barreau par valeur possible (au pas q), moyenne, bande ± 2 u et référence
export function HistoSerie({ valeurs = [], lo, hi, q = 0.01, vref = null, moy = null, u = null, montreBande = false, aria }) {
  const x0 = 24, x1 = 340, yB = 150, yH = 38, i0 = Math.round(lo / q), i1 = Math.round(hi / q), nb = i1 - i0 + 1, lw = (x1 - x0) / nb, X = v => x0 + (v / q - i0 + 0.5) * lw;
  const cpt = Array(nb).fill(0); valeurs.forEach(v => { const i = Math.round(v / q) - i0; if (i >= 0 && i < nb) cpt[i] += 1; });
  const cm = Math.max(4, ...cpt), ticks = []; for (let v = Math.ceil(lo * 10 - 1e-9) / 10; v <= hi + 1e-9; v += 0.1) ticks.push(Number(v.toFixed(2)));
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={aria || `Histogramme de ${valeurs.length} lectures${vref != null ? ` et valeur de référence ${nbf(vref, 2)}` : ''}.`} style={svgBase}>
      <rect x="4" y="6" width="352" height="188" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {montreBande && moy != null && u != null && isFinite(u) && <rect x={X(moy - 2 * u)} y="30" width={Math.max(2, X(moy + 2 * u) - X(moy - 2 * u))} height={yB - 30} fill="#ddd6fe" opacity="0.6"/>}
      {cpt.map((c, i) => c > 0 && <rect key={i} x={x0 + i * lw + 0.5} y={yB - (yB - yH) * c / cm} width={Math.max(1, lw - 1)} height={(yB - yH) * c / cm} fill={BLEU}/>)}
      <line x1={x0} y1={yB} x2={x1} y2={yB} stroke={ENCRE} strokeWidth="1.8"/>
      {ticks.map(v => <g key={v}><line x1={X(v)} y1={yB} x2={X(v)} y2={yB + 5} stroke={ENCRE}/><text x={X(v)} y={yB + 19} textAnchor="middle" fontSize="12.5" fill={GRIS}>{nbf(v, 2)}</text></g>)}
      <text x={x1} y={yB + 36} textAnchor="end" fontSize="12.5" fontWeight="700" fill={ENCRE}>valeur lue (pH)</text><text x={x0} y="28" fontSize="12.5" fontWeight="700" fill={GRIS}>nombre de lectures</text>
      {vref != null && <g><line x1={X(vref)} y1="34" x2={X(vref)} y2={yB} stroke={VERT} strokeWidth="2.2" strokeDasharray="5 3"/><text x={X(vref) + (moy != null && moy < vref ? 7 : -7)} y="46" textAnchor={moy != null && moy < vref ? 'start' : 'end'} fontSize="12" fontWeight="800" fill={VERT}>référence {nbf(vref, 2)}</text></g>}
      {moy != null && <g><line x1={X(moy)} y1="52" x2={X(moy)} y2={yB} stroke={ORANGE} strokeWidth="2.6"/><text x={X(moy) + (vref != null && moy < vref ? -7 : 7)} y="64" textAnchor={vref != null && moy < vref ? 'end' : 'start'} fontSize="12" fontWeight="800" fill={ORANGE}>moyenne {nbf(moy, 3)}</text></g>}
    </svg>);
}

// incertitude-type de la moyenne en fonction du nombre de lectures : points de la série tirée et courbe attendue (dispersion réglée / racine de n)
export function CourbeUn({ us = [], N = 10, sigma = 0.03, aria }) {
  const x0 = 46, x1 = 336, yB = 150, yH = 30, ymax = sigma / Math.sqrt(2) * 1.7, X = n => x0 + (n - 2) / Math.max(1, N - 2) * (x1 - x0), Y = v => yB - Math.min(v, ymax) / ymax * (yB - yH);
  const pts = []; for (let n = 2; n <= N; n += Math.max(1, Math.floor((N - 2) / 60))) pts.push(`${X(n)},${Y(sigma / Math.sqrt(n))}`);
  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={aria || 'Incertitude-type de la moyenne en fonction du nombre de lectures : elle diminue lentement quand le nombre de lectures augmente.'} style={svgBase}>
      <rect x="4" y="6" width="352" height="188" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <line x1={x0} y1={yB} x2={x1} y2={yB} stroke={ENCRE} strokeWidth="1.8"/><line x1={x0} y1={yB} x2={x0} y2={yH - 6} stroke={ENCRE} strokeWidth="1.8"/>
      <text x={x0 + 4} y="26" fontSize="12.5" fontWeight="700" fill={GRIS}>incertitude-type u de la moyenne</text><text x={x1} y={yB + 20} textAnchor="end" fontSize="12.5" fontWeight="700" fill={ENCRE}>nombre de lectures n (2 à {N})</text>
      <polyline points={pts.join(' ')} fill="none" stroke={ORANGE} strokeWidth="2.4" strokeDasharray="6 3"/>
      {us.map((v, i) => isFinite(v) && <circle key={i} cx={X(i + 2)} cy={Y(v)} r={us.length > 40 ? 2.2 : 3.4} fill={BLEU}/>)}
      <text x={x1} y={yH + 16} textAnchor="end" fontSize="12.5" fontWeight="700" fill={ORANGE}>courbe attendue (dispersion réglée / √n)</text>
    </svg>);
}

// parcours 3 : chute d'une bille, deux méthodes de chronométrage (methode : 1 chronomètre à main, 2 électroaimant et capteur de choc, 0 les deux)
export function ChuteScene({ methode = 0, affiche1 = null, affiche2 = null, aria }) {
  const chrono = (x, y, txt, titre, num) => (<g>
    <rect x={x} y={y} width="100" height="62" rx="10" fill={num ? '#e2e8f0' : '#fef3c7'} stroke="#64748b" strokeWidth="2"/>
    <rect x={x + 8} y={y + 9} width="84" height="30" rx="5" fill="#0f172a"/>
    <text x={x + 50} y={y + 31} textAnchor="middle" fontSize="18" fontWeight="800" fill="#86efac" fontFamily="monospace">{txt}</text>
    <text x={x + 50} y={y + 55} textAnchor="middle" fontSize="12" fontWeight="700" fill={GRIS}>{titre}</text>
  </g>);
  const deux = methode === 0;
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label={aria || 'Bille lâchée d’une hauteur de 1,00 m : chronométrage à la main ou par un électroaimant relié à un chronomètre électronique et un capteur de choc.'} style={svgBase}>
      <rect x="4" y="6" width="352" height="230" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <rect x="96" y="22" width="8" height="186" rx="3" fill="#94a3b8"/><rect x="40" y="208" width="140" height="8" rx="3" fill="#94a3b8"/>
      {(methode !== 1) && <g><rect x="56" y="26" width="44" height="22" rx="4" fill="#475569"/><text x="78" y="41" textAnchor="middle" fontSize="11" fontWeight="700" fill="white">aimant</text></g>}
      {methode === 1 && <path d="M44 34 q10 -10 22 -2 l8 10 q-10 8 -20 4 z" fill="#fcd34d" stroke="#b45309" strokeWidth="1.5"/>}
      <circle cx="78" cy="58" r="9" fill="#64748b" stroke={ENCRE} strokeWidth="1.5"/>
      <line x1="78" y1="70" x2="78" y2="196" stroke={BLEU} strokeWidth="1.6" strokeDasharray="4 4"/>
      <rect x="54" y="198" width="48" height="10" rx="2" fill={methode !== 1 ? '#0e7490' : '#cbd5e1'}/>
      <line x1="30" y1="58" x2="30" y2="204" stroke={ENCRE} strokeWidth="1.4"/><line x1="24" y1="58" x2="36" y2="58" stroke={ENCRE}/><line x1="24" y1="204" x2="36" y2="204" stroke={ENCRE}/>
      <text x="24" y="134" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE} transform="rotate(-90 24 134)">h = 1,00 m</text>
      {methode !== 2 && chrono(deux ? 128 : 200, deux ? 30 : 70, affiche1 == null ? '0,00' : nbf(affiche1, 2), '1 : à main', false)}
      {methode !== 1 && chrono(deux ? 240 : 200, deux ? 30 : 70, affiche2 == null ? '0,000' : nbf(affiche2, 3), '2 : électronique', true)}
      {methode !== 1 && <g><polyline points={`100,28 100,16 ${deux ? 290 : 250},16 ${deux ? 290 : 250},${deux ? 30 : 70}`} fill="none" stroke={GRIS} strokeWidth="1.6"/><polyline points={`102,203 ${deux ? 300 : 262},203 ${deux ? 300 : 262},${deux ? 92 : 132}`} fill="none" stroke={GRIS} strokeWidth="1.6"/>
        <text x="112" y="228" textAnchor="start" fontSize="12" fill={GRIS}>capteur de choc</text></g>}
      {deux && <text x="240" y="132" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>référence : caméra rapide</text>}
      {deux && <text x="240" y="150" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>t = 0,452 s</text>}
    </svg>);
}

// parcours 3 : deux histogrammes sur le même axe (classes de 0,01 s), valeur de référence, moyennes
export function HistoDeux({ s1 = [], s2 = [], vref = null, montreMoy = false, lo = 0.35, hi = 0.57, pas = 0.01, aria }) {
  const x0 = 24, x1 = 340, n = Math.round((hi - lo) / pas), X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), lw = (x1 - x0) / n;
  const cpt = xs => { const c = Array(n).fill(0); xs.forEach(v => { const i = Math.floor((v - lo) / pas + 1e-6); if (i >= 0 && i < n) c[i] += 1; }); return c; };
  const rows = [[s1, '#ea580c', 'méthode 1 : chronomètre à main', 30], [s2, BLEU, 'méthode 2 : électroaimant et capteur', 124]].filter(r => r[0].length);
  const moy = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
  const H = 238;
  return (
    <svg viewBox={`0 0 360 ${H}`} role="img" aria-label={aria || `Histogrammes des durées de chute mesurées par deux méthodes${vref != null ? `, référence ${nbf(vref, 3)} s` : ''}.`} style={svgBase}>
      <rect x="4" y="6" width="352" height={H - 12} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {vref != null && <line x1={X(vref)} y1="22" x2={X(vref)} y2="196" stroke={VERT} strokeWidth="2.2" strokeDasharray="5 3"/>}
      {rows.map(([xs, c, nom, y0]) => { const k = cpt(xs), cm = Math.max(4, ...k), yB = y0 + 72; return (<g key={nom}>
        <text x={y0 === 30 ? 48 : x0} y={y0 + 10} fontSize="12.5" fontWeight="800" fill={c} stroke="white" strokeWidth="3" paintOrder="stroke">{nom}</text>
        {k.map((v, i) => v > 0 && <rect key={i} x={x0 + i * lw + 0.5} y={yB - 54 * v / cm} width={lw - 1} height={54 * v / cm} fill={c} opacity="0.85"/>)}
        <line x1={x0} y1={yB} x2={x1} y2={yB} stroke="#94a3b8"/>
        {montreMoy && <line x1={X(moy(xs))} y1={yB - 60} x2={X(moy(xs))} y2={yB} stroke={ENCRE} strokeWidth="2.4"/>}
      </g>); })}
      <line x1={x0} y1="198" x2={x1} y2="198" stroke={ENCRE} strokeWidth="1.6"/>
      {[0.36, 0.40, 0.44, 0.48, 0.52, 0.56].map(v => <g key={v}><line x1={X(v)} y1="198" x2={X(v)} y2="203" stroke={ENCRE}/><text x={X(v)} y="216" textAnchor="middle" fontSize="12.5" fill={GRIS}>{nbf(v, 2)}</text></g>)}
      <text x={x1} y="232" textAnchor="end" fontSize="12" fontWeight="700" fill={ENCRE}>durée de chute (s)</text>
      {vref != null && <text x={X(vref) + 5} y="30" fontSize="12" fontWeight="800" fill={VERT} stroke="white" strokeWidth="3" paintOrder="stroke">réf.</text>}
    </svg>);
}
