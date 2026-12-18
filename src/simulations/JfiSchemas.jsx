// Cartes « À retenir » de la simulation 371 (mesurer et évaluer l'incertitude). viewBox 300 de large, textes de 12,5 à 16, plafonnées à 320 px.
import { FormuleSvg } from '../svgFrac';
const C = { bleu: '#0e7490', violet: '#6d28d9', orange: '#c2410c', vert: '#15803d', rouge: '#b91c1c', gris: '#475569', encre: '#0f172a', fond: '#ecfeff' };
const base = { width: '100%', maxWidth: 320, margin: '0 auto', display: 'block', background: 'white', borderRadius: 8, border: '1px solid #d5dfeb', height: 'auto' };
const Fl = ({ x1, y1, x2, y2, c, w = 2 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 7;
  return <g stroke={c} fill={c} strokeWidth={w}><line x1={x1} y1={y1} x2={x2} y2={y2}/><polygon points={`${x2},${y2} ${x2 - L * Math.cos(a - 0.4)},${y2 - L * Math.sin(a - 0.4)} ${x2 - L * Math.cos(a + 0.4)},${y2 - L * Math.sin(a + 0.4)}`} stroke="none"/></g>;
};
const Phrase = ({ y, t, t2 }) => <g><rect x="10" y={y} width="280" height={t2 ? 44 : 30} rx="8" fill={C.fond} stroke={C.bleu}/><text x="150" y={y + 19} textAnchor="middle" fontSize="14" fontWeight="700" fill={C.encre}>{t}</text>{t2 && <text x="150" y={y + 36} textAnchor="middle" fontSize="14" fontWeight="700" fill={C.encre}>{t2}</text>}</g>;

// ---- carte 1 : justesse et fidélité ----
const Cible = ({ cx, cy, p, ok }) => (
  <g>
    <circle cx={cx} cy={cy} r="32" fill="white" stroke={C.gris} strokeWidth="1.6"/><circle cx={cx} cy={cy} r="21" fill="none" stroke="#94a3b8"/><circle cx={cx} cy={cy} r="10" fill="none" stroke="#94a3b8"/><circle cx={cx} cy={cy} r="2.2" fill={C.vert}/>
    {p.map(([dx, dy], i) => <circle key={i} cx={cx + dx} cy={cy + dy} r="3.3" fill={ok ? C.bleu : C.orange}/>)}
  </g>);
export function CarteJusteFidele() {
  const pts = {
    gc: [[-4, -3], [3, -5], [0, 4], [5, 2], [-3, 3], [2, -1]], dc: [[-20, -10], [18, -14], [-6, 22], [21, 12], [-16, 16], [4, -22]],
    gd: [[10, 10], [17, 7], [14, 17], [19, 14], [11, 15], [16, 11]], dd: [[-6, -4], [28, 2], [10, 24], [26, 22], [-8, 16], [20, -10]],
  };
  return (
    <svg viewBox="0 0 300 256" style={base} role="img" aria-label="Quatre cibles : lectures groupées ou dispersées (fidélité), centrées sur la référence ou décalées (justesse).">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>justesse et fidélité</text>
      <text x="122" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.violet}>groupées</text><text x="226" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.violet}>dispersées</text>
      <text x="8" y="92" fontSize="13" fontWeight="700" fill={C.vert}>centrées</text><text x="8" y="164" fontSize="13" fontWeight="700" fill={C.rouge}>décalées</text>
      <Cible cx={122} cy={86} p={pts.gc} ok/><Cible cx={226} cy={86} p={pts.dc}/><Cible cx={122} cy={158} p={pts.gd}/><Cible cx={226} cy={158} p={pts.dd}/>
      <Phrase y={198} t="Fidèle : lectures groupées (s petit)" t2="Juste : moyenne proche de la référence"/>
    </svg>);
}

// ---- carte 2 : moyenne et incertitude-type de la moyenne ----
export function CarteMoyenneU() {
  const xs = [112, 126, 134, 141, 148, 153, 160, 168, 176, 190];
  return (
    <svg viewBox="0 0 300 256" style={base} role="img" aria-label="Dix lectures dispersées de part et d'autre de leur moyenne : l'écart-type s décrit une lecture, l'incertitude-type u de la moyenne est plus petite.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>une série de n mesures</text>
      <line x1="30" y1="96" x2="270" y2="96" stroke={C.encre} strokeWidth="1.8"/>
      {xs.map((x, i) => <circle key={i} cx={x} cy={88 - (i % 3) * 9} r="4.4" fill={C.bleu}/>)}
      <line x1="150" y1="40" x2="150" y2="100" stroke={C.orange} strokeWidth="2.6"/><text x="156" y="52" fontSize="13" fontWeight="800" fill={C.orange}>moyenne</text>
      <Fl x1="150" y1="118" x2="110" y2="118" c={C.violet}/><Fl x1="150" y1="118" x2="190" y2="118" c={C.violet}/><text x="150" y="136" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.violet}>s : une lecture</text>
      <Fl x1="150" y1="156" x2="136" y2="156" c={C.rouge} w={2.6}/><Fl x1="150" y1="156" x2="164" y2="156" c={C.rouge} w={2.6}/><text x="150" y="174" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.rouge}>u : la moyenne</text>
      <FormuleSvg x={150} y={198} s={15} w={800} c={C.bleu} parts={['u = ', { h: 's', b: '√n' }]}/>
      <Phrase y={212} t="Plus n est grand, plus u est petite"/>
    </svg>);
}

// ---- carte 3 : notice d'un appareil (type B, loi uniforme) ----
export function CarteIntervalle() {
  const a = 78, u = a / Math.sqrt(3), x0 = 150;
  return (
    <svg viewBox="0 0 300 270" style={base} role="img" aria-label="Intervalle garanti par une notice, de demi-étendue a autour de la lecture L ; toutes les valeurs de l'intervalle sont également possibles ; l'incertitude-type vaut a divisé par racine de 3.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>lire une notice</text>
      <text x="150" y="40" textAnchor="middle" fontSize="13" fill={C.gris}>± (p % de la lecture + n digits)</text>
      <rect x={x0 - a} y="54" width={2 * a} height="46" rx="3" fill="#bae6fd" stroke={C.bleu} strokeWidth="2"/>
      <text x="150" y="74" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>toutes les valeurs</text><text x="150" y="91" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>également possibles</text>
      <line x1="40" y1="100" x2="260" y2="100" stroke={C.encre} strokeWidth="1.8"/>
      <line x1={x0} y1="54" x2={x0} y2="106" stroke={C.orange} strokeWidth="2.4"/>
      <text x={x0 - a} y="122" textAnchor="middle" fontSize="13" fill={C.gris}>L − a</text><text x={x0} y="122" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.orange}>L</text><text x={x0 + a} y="122" textAnchor="middle" fontSize="13" fill={C.gris}>L + a</text>
      <Fl x1={x0} y1="140" x2={x0 + a} y2="140" c={C.violet}/><text x={x0 + a / 2} y="156" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.violet}>a</text>
      <line x1={x0 - u} y1="170" x2={x0 + u} y2="170" stroke={C.rouge} strokeWidth="4"/><text x={x0 + u + 8} y="175" fontSize="13" fontWeight="800" fill={C.rouge}>± u</text>
      <FormuleSvg x={150} y={196} s={14} w={700} c={C.violet} parts={['a = ', { h: 'p', b: '100' }, ' × L + n × q']}/>
      <FormuleSvg x={150} y={222} s={15} w={800} c={C.rouge} parts={['u = ', { h: 'a', b: '√3' }]}/>
      <Phrase y={232} t="q : valeur d’un digit sur le calibre"/>
    </svg>);
}

// ---- carte 4 : écrire le résultat et le comparer à une référence ----
const Rang = ({ y, xr, ok }) => (
  <g>
    <rect x="110" y={y} width="80" height="30" fill="#ddd6fe" opacity="0.7"/><line x1="40" y1={y + 30} x2="260" y2={y + 30} stroke={C.encre} strokeWidth="1.6"/>
    <line x1="150" y1={y - 4} x2="150" y2={y + 34} stroke={C.orange} strokeWidth="2.6"/><text x="150" y={y - 8} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={C.orange}>x̄ ± 2 u</text>
    <line x1={xr} y1={y - 4} x2={xr} y2={y + 34} stroke={C.vert} strokeWidth="2.4" strokeDasharray="4 3"/><text x={xr} y={y + 48} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.vert}>référence</text>
    <text x="292" y={y - 10} textAnchor="end" fontSize="13" fontWeight="800" fill={ok ? C.vert : C.rouge}>{ok ? 'compatible' : 'non compatible'}</text>
  </g>);
export function CarteCompat() {
  return (
    <svg viewBox="0 0 300 284" style={base} role="img" aria-label="Deux cas : la référence tombe dans la zone moyenne plus ou moins deux u (résultat compatible) ou à l'extérieur (non compatible).">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>comparer à une référence</text>
      <Rang y={54} xr={172} ok/><Rang y={140} xr={238} ok={false}/>
      <text x="150" y="214" textAnchor="middle" fontSize="14" fontWeight="800" fill={C.violet}>compatible si |x̄ − x_réf| &lt; 2 u</text>
      <Phrase y={226} t="Résultat : x̄ ± u" t2="u sur 1 ou 2 chiffres significatifs"/>
    </svg>);
}

// ---- carte 5 : comparer deux méthodes par leurs histogrammes ----
const Hist = ({ y, cx, l, c }) => { const h = [0.2, 0.5, 0.85, 1, 0.8, 0.45, 0.2]; return <g>{h.map((v, i) => <rect key={i} x={cx - l * 3.5 + i * l} y={y - v * 40} width={l - 1} height={v * 40} fill={c} opacity="0.85"/>)}<line x1="20" y1={y} x2="280" y2={y} stroke="#94a3b8"/></g>; };
export function CarteDeuxMethodes() {
  return (
    <svg viewBox="0 0 300 262" style={base} role="img" aria-label="Deux histogrammes sur le même axe : une méthode large et centrée sur la référence, l'autre étroite et décalée.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>comparer deux méthodes</text>
      <line x1="140" y1="32" x2="140" y2="178" stroke={C.vert} strokeWidth="2.2" strokeDasharray="5 3"/><text x="140" y="194" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={C.vert}>référence</text>
      <Hist y={92} cx={140} l={15} c={C.orange}/><text x="14" y="46" fontSize="13" fontWeight="800" fill={C.orange}>large, centrée :</text><text x="14" y="62" fontSize="13" fontWeight="800" fill={C.orange}>juste, peu fidèle</text>
      <Hist y={170} cx={214} l={6} c={C.bleu}/><text x="14" y="124" fontSize="13" fontWeight="800" fill={C.bleu}>étroite, décalée :</text><text x="14" y="140" fontSize="13" fontWeight="800" fill={C.bleu}>fidèle, pas juste</text>
      <Phrase y={204} t="Même axe, même référence :" t2="on compare largeur (s) et position (x̄)"/>
    </svg>);
}

// ---- carte 6 : les sources d'erreurs d'une mesure ----
export function CarteSourcesErreur() {
  const L = [['instrument', 'résolution, étalonnage', C.bleu], ['méthode', 'principe de la mesure', C.violet], ['opérateur', 'temps de réaction, lecture', C.orange], ['conditions', 'température, vibrations', C.vert]];
  return (
    <svg viewBox="0 0 300 262" style={base} role="img" aria-label="Quatre familles de sources d'erreurs : l'instrument, la méthode, l'opérateur et les conditions de la mesure.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>les sources d’erreurs</text>
      <circle cx="150" cy="112" r="30" fill={C.fond} stroke={C.bleu} strokeWidth="2"/><text x="150" y="108" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.encre}>la</text><text x="150" y="124" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.encre}>mesure</text>
      {L.map(([t, d, c], i) => { const x = i % 2 ? 222 : 78, y = i < 2 ? 52 : 168; return <g key={t}><line x1={x} y1={y + (i < 2 ? 18 : -14)} x2={150 + (i % 2 ? 22 : -22)} y2={112 + (i < 2 ? -20 : 20)} stroke={c} strokeWidth="2"/>
        <rect x={x - 70} y={y - 16} width="140" height="34" rx="8" fill="white" stroke={c} strokeWidth="2"/><text x={x} y={y - 1} textAnchor="middle" fontSize="13" fontWeight="800" fill={c}>{t}</text><text x={x} y={y + 13} textAnchor="middle" fontSize="11.5" fill={C.gris}>{d}</text></g>; })}
      <Phrase y={204} t="Aléatoire : disperse les résultats" t2="Systématique : les décale tous"/>
    </svg>);
}
