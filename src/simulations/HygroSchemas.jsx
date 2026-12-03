// Cartes « À retenir » de la simulation 373 (étalonner un capteur) : étalon et relation S = f(E), courbe d'étalonnage, validation par les écarts,
// gamme d'étalonnage adaptée, démarche. Cas général (entrée E, sortie S), sans les valeurs de la simulation. viewBox de 300 de large, textes de 12,5 à 15, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from '../svgFrac';

const BLEU = '#2563eb', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const halo = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const fleche = (x1, y1, x2, y2, c = '#64748b', w = 2.4) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 8; return (<g><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w}/>
  <polygon points={`${x2},${y2} ${x2 - l * Math.cos(a - 0.45)},${y2 - l * Math.sin(a - 0.45)} ${x2 - l * Math.cos(a + 0.45)},${y2 - l * Math.sin(a + 0.45)}`} fill={c}/></g>); };
const axes = (x0, y0, w, h) => (<g>{fleche(x0, y0, x0 + w, y0, K.txt, 1.8)}{fleche(x0, y0, x0, y0 - h, K.txt, 1.8)}
  <text x={x0 + w - 2} y={y0 + 17} textAnchor="end" fontSize="13" fontWeight="800" fill={K.txt}>E</text>
  <text x={x0 - 8} y={y0 - h + 6} textAnchor="end" fontSize="13" fontWeight="800" fill={K.txt}>S</text></g>);

// Carte 1 : étalonner avec des étalons
export function SvgEtalonCarte() {
  return cadre('Étalonner un capteur, c’est établir la relation entre sa grandeur de sortie S et sa grandeur d’entrée E. On le soumet à plusieurs étalons, dont la valeur de E est connue (valeur de référence), et on relève S pour chacun : on obtient un tableau de couples E et S.', 228, <g>
    <text x="150" y="26" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Étalonner : E connue → S mesurée</text>
    <rect x="14" y="44" width="80" height="58" rx="10" fill="#eff6ff" stroke={BLEU} strokeWidth="2.2"/>
    <text x="54" y="67" textAnchor="middle" fontSize="13" fontWeight="800" fill={BLEU}>étalon</text>
    <text x="54" y="86" textAnchor="middle" fontSize="12.5" fill={K.txt}>E connue</text>
    {fleche(96, 73, 118, 73, BLEU)}
    <rect x="122" y="50" width="62" height="46" rx="8" fill="#14532d" stroke="#052e16" strokeWidth="1.4"/>
    <rect x="136" y="60" width="34" height="24" rx="3" fill="#111827"/>
    <text x="153" y="116" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={K.txt}>capteur</text>
    {fleche(186, 73, 208, 73, ORANGE)}
    <rect x="212" y="44" width="76" height="58" rx="10" fill="#fff7ed" stroke={ORANGE} strokeWidth="2.2"/>
    <text x="250" y="67" textAnchor="middle" fontSize="13" fontWeight="800" fill={ORANGE}>S</text>
    <text x="250" y="86" textAnchor="middle" fontSize="12.5" fill={K.txt}>mesurée</text>
    {[0, 1, 2].map(i => <g key={i}>
      <rect x="70" y={132 + i * 22} width="70" height="22" fill="#fff" stroke={K.clair}/><rect x="140" y={132 + i * 22} width="70" height="22" fill="#fff" stroke={K.clair}/>
      <text x="105" y={148 + i * 22} textAnchor="middle" fontSize="12.5" fill={BLEU}>{`E${'₁₂₃'[i]}`}</text><text x="175" y={148 + i * 22} textAnchor="middle" fontSize="12.5" fill={ORANGE}>{`S${'₁₂₃'[i]}`}</text></g>)}
    <text x="150" y="214" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>plusieurs étalons → la relation S = f(E)</text>
  </g>);
}

// Carte 2 : la courbe d'étalonnage et la lecture d'une valeur inconnue
export function SvgCourbeEtaCarte() {
  const x0 = 46, y0 = 160, pts = [[78, 136], [124, 110], [170, 86], [216, 60]];
  return cadre('On place les points des étalons sur la courbe d’étalonnage S en fonction de E, et on les modélise, souvent par une droite. Pour une mesure, on part de la valeur de S lue, on rejoint la droite, puis on lit la valeur de E correspondante, ou on la calcule avec l’équation du modèle.', 236, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>La courbe d’étalonnage</text>
    {axes(x0, y0, 236, 128)}
    <line x1="60" y1="146" x2="236" y2="48" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>
    {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y + (i % 2 ? 2 : -2)} r="4.6" fill="#fff" stroke={BLEU} strokeWidth="2.2"/>)}
    <line x1={x0} y1="98" x2="146" y2="98" stroke={ORANGE} strokeWidth="2.2" strokeDasharray="5 4"/>
    <line x1="146" y1="98" x2="146" y2={y0} stroke={ORANGE} strokeWidth="2.2" strokeDasharray="5 4"/>
    <circle cx="146" cy="98" r="5" fill={ORANGE}/>
    <text x={x0 + 6} y="91" fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>S mesurée</text>
    <text x="146" y={y0 + 17} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ORANGE}>E lue</text>
    <text x="250" y="132" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU} {...halo}>étalons</text>
    <text x="150" y="200" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>modèle : S = a × E + b</text>
    <FormuleSvg x={150} y={224} s={13} w={700} c={K.txt} a="middle" parts={['donc E = ', { h: 'S − b', b: 'a' }]} />
  </g>);
}

// Carte 3 : valider l'étalonnage par les écarts
export function SvgValiderCarte() {
  const x0 = 40, y0 = 150, haut = [22, 40, 30, 16, 52], seuil = 34;
  return cadre('Pour chaque étalon, on calcule avec le modèle la valeur E calculée, puis l’écart ER, valeur absolue de E de référence moins E calculée. Si tous les écarts sont inférieurs à l’incertitude-type u de E, le modèle et l’hypothèse sur l’incertitude sont validés ; sinon, d’autres sources d’erreur interviennent.', 244, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Valider : écarts et incertitude</text>
    <line x1={x0} y1={y0} x2="276" y2={y0} stroke={K.txt} strokeWidth="1.8"/>
    {haut.map((h, i) => <rect key={i} x={62 + i * 44} y={y0 - h * 2} width="24" height={h * 2} rx="3" fill={h > seuil ? ROUGE : VERT} opacity="0.85"/>)}
    <line x1={x0} y1={y0 - seuil * 2} x2="276" y2={y0 - seuil * 2} stroke={VIOLET} strokeWidth="2.2" strokeDasharray="6 4"/>
    <text x={x0 + 2} y={y0 - seuil * 2 - 6} fontSize="12.5" fontWeight="800" fill={VIOLET} {...halo}>u(E)</text>
    <text x="150" y={y0 + 17} textAnchor="middle" fontSize="12.5" fill={K.txt}>un écart par étalon</text>
    <text x="150" y="194" textAnchor="middle" fontSize="13" fontWeight="800" fill={K.txt}>ER = |E(référence) − E(calculée)|</text>
    <text x="150" y="214" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>tous les ER ≤ u(E) : étalonnage validé</text>
    <text x="150" y="232" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>sinon : d’autres sources d’erreur</text>
  </g>);
}

// Carte 4 : gamme d'étalonnage adaptée
export function SvgGammeCarte() {
  const x0 = 40, y0 = 158;
  return cadre('Le modèle ne vaut que sur la gamme des étalons, entre le plus petit et le plus grand. Au-delà, prolonger la droite est une extrapolation : la vraie caractéristique peut s’incurver et le résultat est faux. Les étalons doivent encadrer les valeurs à mesurer.', 244, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Une gamme qui encadre la mesure</text>
    <rect x="66" y="38" width="130" height={y0 - 38} fill={VERT} opacity="0.11"/>
    {axes(x0, y0, 240, 124)}
    <line x1="66" y1="142" x2="196" y2="80" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>
    <line x1="196" y1="80" x2="272" y2="44" stroke={BLEU} strokeWidth="2.2" strokeDasharray="6 5"/>
    <path d="M 196 80 C 226 66 246 62 272 60" fill="none" stroke="#94a3b8" strokeWidth="2.4"/>
    {[[66, 142], [109, 121.5], [152, 101], [196, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.6" fill="#fff" stroke={BLEU} strokeWidth="2.2"/>)}
    <text x="131" y="150" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={VERT} {...halo}>gamme des étalons</text>
    <text x="238" y="38" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE} {...halo}>extrapolation ?</text>
    <text x="246" y="80" textAnchor="middle" fontSize="12.5" fill="#64748b" {...halo}>réel</text>
    <text x="150" y="194" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>le modèle ne vaut qu’entre les étalons</text>
    <text x="150" y="216" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>choisir des étalons qui encadrent</text>
    <text x="150" y="234" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>les valeurs à mesurer</text>
  </g>);
}

// Carte 5 : la démarche
export function SvgDemarcheCarte() {
  const etapes = [['choisir des étalons', 'qui encadrent la mesure'], ['mesurer S pour chacun', 'à l’équilibre'], ['tracer et modéliser', 'S = f(E)'], ['lire E, vérifier', 'les écarts à u(E)']];
  return cadre('La démarche d’étalonnage en quatre étapes : choisir des étalons qui encadrent les valeurs à mesurer ; mesurer la sortie pour chacun, une fois l’équilibre atteint ; tracer et modéliser la courbe d’étalonnage ; lire ou calculer l’entrée et vérifier les écarts à l’incertitude-type. On peut aussi comparer le capteur à un capteur étalon soumis à la même grandeur.', 260, <g>
    <text x="150" y="26" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Étalonner en 4 étapes</text>
    {etapes.map(([a, b], i) => <g key={i}>
      <circle cx="34" cy={58 + i * 44} r="13" fill={[BLEU, ORANGE, VIOLET, VERT][i]}/>
      <text x="34" y={63 + i * 44} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{i + 1}</text>
      <text x="56" y={54 + i * 44} fontSize="13" fontWeight="800" fill={K.txt}>{a}</text>
      <text x="56" y={71 + i * 44} fontSize="12.5" fill={K.txt}>{b}</text></g>)}
    <rect x="18" y="226" width="264" height="24" rx="8" fill="#fff" stroke={K.clair}/>
    <text x="150" y="243" textAnchor="middle" fontSize="12.5" fill={K.txt}>ou : comparer à un capteur étalon</text>
  </g>);
}
