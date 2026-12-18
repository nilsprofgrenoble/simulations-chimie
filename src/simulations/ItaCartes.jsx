// Cartes « À retenir » de la simulation 460 (incertitude d'un titrage, TSTL). viewBox 300 de large, textes de 12,5 à 16, plafonnées à 320 px.
import { FormuleSvg } from '../svgFrac';
const C = { bleu: '#0369a1', violet: '#6d28d9', orange: '#c2410c', vert: '#15803d', rouge: '#b91c1c', gris: '#475569', encre: '#0f172a', fond: '#ecfeff', ciel: '#bae6fd' };
const base = { width: '100%', maxWidth: 320, margin: '0 auto', display: 'block', background: 'white', borderRadius: 8, border: '1px solid #d5dfeb', height: 'auto' };
const Fl = ({ x1, y1, x2, y2, c, w = 2 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 7;
  return <g stroke={c} fill={c} strokeWidth={w}><line x1={x1} y1={y1} x2={x2} y2={y2}/><polygon points={`${x2},${y2} ${x2 - L * Math.cos(a - 0.4)},${y2 - L * Math.sin(a - 0.4)} ${x2 - L * Math.cos(a + 0.4)},${y2 - L * Math.sin(a + 0.4)}`} stroke="none"/></g>;
};
const Phrase = ({ y, t, t2 }) => <g><rect x="10" y={y} width="280" height={t2 ? 44 : 30} rx="8" fill={C.fond} stroke={C.bleu}/><text x="150" y={y + 19} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.encre}>{t}</text>{t2 && <text x="150" y={y + 36} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.encre}>{t2}</text>}</g>;
const Sub = ({ l, i, suite = '' }) => <>{l}<tspan dy="0.3em" fontSize="0.72em">{i}</tspan><tspan dy="-0.3em">{suite}</tspan></>;
const Puce = ({ x, y, n, c = C.orange }) => <g><circle cx={x} cy={y} r="10" fill={c}/><text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="white">{n}</text></g>;

// ---- carte 1 : les sources d'erreurs d'un titrage ----
export function CarteSources() {
  return (
    <svg viewBox="0 0 300 276" style={base} role="img" aria-label="Montage de titrage avec quatre sources d'erreurs numérotées : concentration de la solution titrante, volume prélevé, volume lu à la burette, repérage de l'équivalence. L'eau ajoutée dans le bécher n'en est pas une.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>les sources d’erreurs d’un titrage</text>
      <rect x="64" y="34" width="14" height="112" rx="3" fill="white" stroke={C.gris} strokeWidth="1.8"/><rect x="66" y="62" width="10" height="82" fill={C.ciel}/>
      <path d="M68 146 V160 L71 166 L74 160 V146" fill="white" stroke={C.gris} strokeWidth="1.4"/>
      <path d="M40 172 V206 Q40 212 46 212 H96 Q102 212 102 206 V172" fill="white" stroke={C.gris} strokeWidth="1.8"/><path d="M42 186 H100 V206 Q100 210 96 210 H46 Q42 210 42 206 Z" fill="#e0f2fe"/>
      <rect x="132" y="48" width="5" height="44" fill="white" stroke={C.gris} strokeWidth="1.4"/><ellipse cx="134.5" cy="106" rx="8" ry="16" fill="#fecaca" stroke={C.gris} strokeWidth="1.4"/><rect x="132" y="122" width="5" height="40" fill="white" stroke={C.gris} strokeWidth="1.4"/>
      <path d="M214 92 Q214 82 222 80 V68 H240 V80 Q248 82 248 92 V140 Q248 146 242 146 H220 Q214 146 214 140 Z" fill="#dbeafe" stroke={C.gris} strokeWidth="1.6"/>
      <Puce x={246} y={62} n="1"/><text x="196" y="166" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.encre}>titrant : certificat</text>
      <Puce x={150} y={66} n="2"/><text x="148" y="182" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.encre}>prise d’essai</text>
      <Puce x={92} y={52} n="3"/><text x="18" y="102" fontSize="12.5" fontWeight="700" fill={C.encre}>burette</text>
      <Puce x={112} y={190} n="4"/><text x="122" y="230" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.encre}>repérage de l’équivalence</text>
      <Phrase y={238} t="L’eau ajoutée dans le bécher : aucun effet"/>
    </svg>);
}

// ---- carte 2 : type B (tolérance, lecture, certificat) ----
export function CarteTypeB() {
  const a = 76, u = a / Math.sqrt(3), x0 = 150;
  return (
    <svg viewBox="0 0 300 262" style={base} role="img" aria-label="Une tolérance ou une indication plus ou moins a : toutes les valeurs de l'intervalle sont supposées également possibles ; l'incertitude-type vaut a divisé par racine de 3.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>type B : une tolérance ± a</text>
      <text x="150" y="40" textAnchor="middle" fontSize="13" fill={C.gris}>verrerie, notice, certificat, lecture</text>
      <rect x={x0 - a} y="54" width={2 * a} height="46" rx="3" fill={C.ciel} stroke={C.bleu} strokeWidth="2"/>
      <text x="150" y="74" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>toutes les valeurs</text><text x="150" y="91" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>également possibles</text>
      <line x1="40" y1="100" x2="260" y2="100" stroke={C.encre} strokeWidth="1.8"/>
      <line x1={x0} y1="54" x2={x0} y2="106" stroke={C.orange} strokeWidth="2.4"/>
      <Fl x1={x0} y1="124" x2={x0 + a} y2="124" c={C.violet}/><text x={x0 + a / 2} y="142" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.violet}>a</text>
      <line x1={x0 - u} y1="160" x2={x0 + u} y2="160" stroke={C.rouge} strokeWidth="4"/><text x={x0 + u + 8} y="165" fontSize="13" fontWeight="800" fill={C.rouge}>± u</text>
      <FormuleSvg x={150} y={196} s={16} w={800} c={C.rouge} parts={['u = ', { h: 'a', b: '√3' }]}/>
      <Phrase y={220} t="Lecture : a = une demi-graduation"/>
    </svg>);
}

// ---- carte 3 : poids des sources ----
export function CartePoids() {
  const L = [['prise d’essai', 0.76], ['burette', 0.14], ['repérage', 0.07], ['titrant', 0.03]];
  return (
    <svg viewBox="0 0 300 262" style={base} role="img" aria-label="Barres du poids de chaque source : une source dominante, très au-dessus des autres. C'est elle qu'on améliore d'abord.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>le poids de chaque source</text>
      {L.map(([n, p], i) => <g key={n}><text x="16" y={54 + i * 34} fontSize="13" fontWeight={i === 0 ? 800 : 600} fill={i === 0 ? C.orange : C.encre}>{n}</text>
        <rect x="120" y={40 + i * 34} width="160" height="20" rx="4" fill="#e2e8f0"/><rect x="120" y={40 + i * 34} width={Math.max(3, 160 * p)} height="20" rx="4" fill={i === 0 ? C.orange : C.bleu}/></g>)}
      <Fl x1="236" y1="190" x2="212" y2="62" c={C.orange}/><text x="240" y="194" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.orange}>améliorer celle-ci</text>
      <FormuleSvg x={110} y={192} s={14} w={700} c={C.violet} parts={['poids = ', { h: 'uᵣ² de la source', b: 'somme des uᵣ²' }]}/>
      <Phrase y={220} t="Les carrés grossissent la plus grande source"/>
    </svg>);
}

// ---- carte 4 : composer les incertitudes, par une relation ou un logiciel ----
export function CarteComposer() {
  const barres = [3, 8, 16, 26, 34, 37, 33, 25, 15, 8, 3];
  return (
    <svg viewBox="0 0 300 282" style={base} role="img" aria-label="Relation fournie : l'incertitude-type relative de la concentration est la racine de la somme des carrés des incertitudes-types relatives de la concentration titrante, du volume prélevé et du volume équivalent. Un logiciel donne le même résultat en recalculant la concentration des milliers de fois.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>composer les incertitudes</text>
      <text x="150" y="46" textAnchor="middle" fontSize="13" fill={C.gris}>relation fournie (sources indépendantes)</text>
      <text x="150" y="74" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.violet}><Sub l="u" i="r" suite="(c"/><tspan dy="0.3em" fontSize="0.72em">A</tspan><tspan dy="-0.3em">) = √( … )</tspan></text>
      <text x="150" y="98" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.violet}><Sub l="u" i="r" suite="(c"/><tspan dy="0.3em" fontSize="0.72em">B</tspan><tspan dy="-0.3em">)² + </tspan><Sub l="u" i="r" suite="(V"/><tspan dy="0.3em" fontSize="0.72em">A</tspan><tspan dy="-0.3em">)² + </tspan><Sub l="u" i="r" suite="(V"/><tspan dy="0.3em" fontSize="0.72em">E</tspan><tspan dy="-0.3em">)²</tspan></text>
      <text x="150" y="128" textAnchor="middle" fontSize="13" fill={C.gris}>ou un logiciel : des milliers de tirages</text>
      {barres.map((h, i) => <rect key={i} x={95 + i * 10} y={196 - h * 1.5} width="9" height={h * 1.5} fill={C.bleu}/>)}
      <line x1="88" y1="196" x2="212" y2="196" stroke={C.encre} strokeWidth="1.6"/>
      <line x1="125" y1="146" x2="175" y2="146" stroke={C.rouge} strokeWidth="3"/><text x="182" y="151" fontSize="13" fontWeight="800" fill={C.rouge}>± u</text>
      <rect x="10" y="208" width="280" height="62" rx="8" fill={C.fond} stroke={C.bleu}/>
      <FormuleSvg x={150} y={234} s={14} w={700} c={C.encre} parts={['uᵣ = ', { h: 'u', b: 'valeur' }, '  (sans unité)']}/>
      <text x="150" y="262" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.encre}>u = uᵣ × valeur (unité de la grandeur)</text>
    </svg>);
}

// ---- carte 5 : justesse et fidélité de deux protocoles ----
const Histo = ({ y, cx, larg, c, nom }) => {
  const h = [0.15, 0.4, 0.75, 1, 0.75, 0.4, 0.15];
  return <g>{h.map((v, i) => <rect key={i} x={cx - larg * 3.5 + i * larg} y={y - v * 44} width={larg - 1} height={v * 44} fill={c} opacity="0.85"/>)}<text x="14" y={y - 34} fontSize="13" fontWeight="800" fill={c}>{nom}</text></g>;
};
export function CarteJusteFidele() {
  return (
    <svg viewBox="0 0 300 262" style={base} role="img" aria-label="Deux histogrammes sur le même axe avec la valeur de référence : l'un large et centré sur la référence (juste, peu fidèle), l'autre étroit et décalé (fidèle, pas juste).">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>comparer deux protocoles</text>
      <line x1="150" y1="34" x2="150" y2="186" stroke={C.vert} strokeWidth="2.2" strokeDasharray="5 3"/><text x="150" y="202" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={C.vert}>référence</text>
      <Histo y={98} cx={150} larg={14} c="#ea580c" nom="juste,"/><text x="14" y="82" fontSize="13" fontWeight="800" fill="#ea580c">peu fidèle</text>
      <Histo y={178} cx={218} larg={6} c={C.violet} nom="fidèle,"/><text x="14" y="162" fontSize="13" fontWeight="800" fill={C.violet}>pas juste</text>
      <line x1="20" y1="98" x2="280" y2="98" stroke="#94a3b8"/><line x1="20" y1="178" x2="280" y2="178" stroke="#94a3b8"/>
      <Phrase y={212} t="Fidélité : étroitesse (s petit)" t2="Justesse : moyenne proche de la référence"/>
    </svg>);
}

// ---- carte 6 : valider, et l'erreur systématique ----
export function CarteValider() {
  return (
    <svg viewBox="0 0 300 262" style={base} role="img" aria-label="Valider un résultat : écart à la référence comparé à deux u. Une erreur systématique décale tous les résultats : la répétition ne la corrige pas.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>valider face à une référence</text>
      <rect x="104" y="44" width="92" height="30" fill="#ddd6fe" opacity="0.75"/><line x1="30" y1="74" x2="270" y2="74" stroke={C.encre} strokeWidth="1.6"/>
      <line x1="150" y1="40" x2="150" y2="80" stroke={C.orange} strokeWidth="2.6"/><text x="150" y="96" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={C.orange}>résultat ± 2 u</text>
      <line x1="176" y1="40" x2="176" y2="80" stroke={C.vert} strokeWidth="2.4" strokeDasharray="4 3"/><text x="230" y="58" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={C.vert}>référence</text>
      <text x="150" y="124" textAnchor="middle" fontSize="14" fontWeight="800" fill={C.violet}>validé si |écart| &lt; 2 u</text>
      {[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={204 + (i % 3) * 8} cy={170 - Math.floor(i / 3) * 9} r="4" fill={C.rouge}/>)}
      <line x1="30" y1="178" x2="270" y2="178" stroke={C.encre} strokeWidth="1.6"/>
      <line x1="150" y1="146" x2="150" y2="182" stroke={C.vert} strokeWidth="2.2" strokeDasharray="4 3"/>
      <Fl x1="154" y1="160" x2="196" y2="160" c={C.rouge}/><text x="96" y="160" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.rouge}>tous décalés</text>
      <Phrase y={198} t="Erreur systématique : répéter ne la corrige pas" t2="Il faut en trouver la cause (titrant, étalonnage)"/>
    </svg>);
}
