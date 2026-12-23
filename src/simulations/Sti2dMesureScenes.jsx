// Scènes, cartes « À retenir » et schémas d'exercices des simulations 486 et 487 « Mesure et incertitudes » (STI2D).
import { KIT } from "../commun";
import { SVG, T, Fleche, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2dMesureModele";

const { NB, nbf } = M;
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond = '#f8fafc') => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 520, background: fond } });

// ══════════ Histogramme : classes de largeur « pas », axe de lo à hi. Morceau de SVG (460 de large) posé à la hauteur y, hauteur h ══════════
export function Histo({ y, h = 120, xs = [], lo, hi, pas, couleur = BLEU, nom, moy = false, repere: vr = null, refNom = 'référence', unite, dec = 2, marques = 5 }) {
  const x0 = 26, x1 = 434, yB = y + h - 24, n = Math.round((hi - lo) / pas) + 1, lw = (x1 - x0) / n, X = v => x0 + ((v - lo) / pas + 0.5) * lw;
  const c = Array(n).fill(0); xs.forEach(v => { const i = Math.round((v - lo) / pas); c[Math.max(0, Math.min(n - 1, i))] += 1; });
  const cm = Math.max(4, ...c), m = xs.length ? M.moyenne(xs) : null;
  return (
    <g>
      {c.map((k, i) => k > 0 && <rect key={i} x={x0 + i * lw + 0.5} y={yB - (h - 52) * k / cm} width={Math.max(1.5, lw - 1)} height={(h - 52) * k / cm} fill={couleur} rx="1.5"/>)}
      <line x1={x0} x2={x1} y1={yB} y2={yB} stroke={ENCRE} strokeWidth="1.8"/>
      {Array.from({ length: marques }, (_, i) => { const v = lo + (hi - lo) * i / (marques - 1); return <g key={i}><line x1={X(v)} x2={X(v)} y1={yB} y2={yB + 5} stroke={ENCRE}/><T x={X(v)} y={yB + 20} s={14} w={600}>{nbf(v, dec)}</T></g>; })}
      {nom && <T x={x0} y={y + 14} s={15} a="start" c={couleur}>{nom}</T>}{unite && <T x={x1} y={y + 14} s={14} a="end" c={GRIS}>{unite}</T>}
      {vr != null && vr >= lo && vr <= hi && <g><line x1={X(vr)} x2={X(vr)} y1={y + 22} y2={yB} stroke={VERT} strokeWidth="2.8" strokeDasharray="6 3"/><T x={X(vr) + (m != null && m >= vr ? -6 : 6)} y={y + 34} s={14} c={VERT} a={m != null && m >= vr ? 'end' : 'start'}>{refNom}</T></g>}
      {moy && m != null && <g><line x1={X(m)} x2={X(m)} y1={y + 40} y2={yB} stroke={ORANGE} strokeWidth="3"/><T x={X(m) + (vr != null && m < vr ? -6 : 6)} y={y + 50} s={14} c={ORANGE} a={vr != null && m < vr ? 'end' : 'start'}>moyenne</T></g>}
    </g>);
}

// ══════════ Pied à coulisse serrant la cale ══════════
function Coulisse({ y = 0, lecture, nom, couleur = BLEU }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x="30" y="46" width="390" height="24" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/>
      {Array.from({ length: 37 }, (_, i) => <line key={i} x1={150 + i * 7} x2={150 + i * 7} y1="46" y2={i % 5 ? 53 : 58} stroke="#475569"/>)}
      <path d="M30,46 H62 V128 L48,128 L30,100 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2"/>
      <path d="M122,46 H150 L150,70 H240 V96 H136 V128 L122,128 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2"/>
      <rect x="62" y="88" width="60" height="40" rx="3" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5"/>
      <rect x="146" y="73" width="86" height="21" rx="4" fill="#0f172a"/><text x="189" y="89" textAnchor="middle" fontSize="16" fontWeight="800" fill="#86efac">{lecture == null ? '– – , – –' : nbf(lecture, 2)}{NB}mm</text>
      <T x={258} y={92} s={15} a="start" c={couleur}>{nom}</T>
    </g>);
}
export function SceneCoulisse({ lecture, etroit, ref = true }) {
  return (
    <svg {...cadre(460, 170, etroit)} role="img" data-scene-coulisse={lecture ?? ''} aria-label={`Un pied à coulisse numérique serre une cale étalon.${lecture == null ? '' : ` Affichage : ${nbf(lecture, 2)} millimètres.`}`}>
      <Coulisse lecture={lecture} nom="pied à coulisse"/>
      <T x={92} y={152} s={15}>cale étalon</T>{ref && <T x={448} y={152} s={15} a="end" c={VERT}>valeur de référence : 12,00{NB}mm</T>}
    </svg>);
}
export function SceneSeries({ sa, sb = [], etroit, moy = false, avecB = false, lecture, outil = true }) {
  const y0 = outil ? 140 : 4, H = y0 + (avecB ? 280 : 150);
  return (
    <svg {...cadre(460, H, etroit)} role="img" data-scene-series={sa.length + sb.length} aria-label={`Une cale étalon mesurée plusieurs fois. Instrument A : ${sa.length} lectures${avecB ? ` ; instrument B : ${sb.length} lectures` : ''}, en histogramme autour de la référence 12,00 millimètres.`}>
      {outil && <Coulisse lecture={lecture} nom={avecB ? (sb.length ? 'instrument B' : 'instrument A') : 'instrument A'} couleur={sb.length ? VIOLET : BLEU}/>}
      <Histo y={y0} h={140} xs={sa} lo={11.88} hi={12.12} pas={0.01} nom="instrument A" unite="diamètre (mm)" repere={12} moy={moy} marques={3}/>
      {avecB && <Histo y={y0 + 140} h={140} xs={sb} lo={11.88} hi={12.12} pas={0.01} couleur={VIOLET} nom="instrument B" repere={12} moy={moy} marques={3}/>}
    </svg>);
}

// ══════════ La trottinette sur sa piste ══════════
export function SceneTrottinette({ u = 0, temps, d = M.DIST, cellules, etroit, marche }) {
  const W = 460, H = 190, x = 34 + 366 * Math.max(0, Math.min(1, u));
  return (
    <svg {...cadre(W, H, etroit, '#e0f2fe')} role="img" data-scene-trott={temps ?? ''} aria-label={`Une trottinette électrique parcourt une distance de ${nbf(d, 1)} mètres entre un départ et une arrivée, chronométrée ${cellules ? 'par deux cellules photoélectriques' : 'à la main'}.${temps != null && !marche ? ` Durée : ${nbf(temps, 2)} secondes.` : ''}`}>
      <rect x="0" y="132" width={W} height="58" fill="#94a3b8"/><line x1="0" x2={W} y1="162" y2="162" stroke="#fff" strokeWidth="3" strokeDasharray="18 14"/>
      {[60, 426].map((p, i) => <g key={p}><line x1={p} x2={p} y1="56" y2="132" stroke={cellules ? ROUGE : '#334155'} strokeWidth="5"/>{cellules && <><circle cx={p} cy="56" r="8" fill={ROUGE}/><line x1={p} x2={p} y1="112" y2="132" stroke={ROUGE} strokeWidth="9"/></>}<T x={p} y={44} s={14}>{i ? 'arrivée' : 'départ'}</T></g>)}
      <g transform={`translate(${x} 130)`}>
        <circle cx="-14" cy="-8" r="9" fill="#0f172a"/><circle cx="24" cy="-8" r="9" fill="#0f172a"/><path d="M-14,-8 H18 L24,-8 L16,-60 L6,-60" fill="none" stroke="#0369a1" strokeWidth="5" strokeLinejoin="round"/>
        <path d="M-2,-10 L0,-36 L-6,-58 L12,-58 M0,-36 L8,-10" fill="none" stroke={ENCRE} strokeWidth="4.5" strokeLinecap="round"/><circle cx="-6" cy="-70" r="9" fill="#f59e0b" stroke={ENCRE} strokeWidth="2"/>
      </g>
      <Fleche x1={62} x2={424} y1={184} c={ENCRE} ep={2}/><Fleche x1={424} x2={62} y1={184} c={ENCRE} ep={2}/><T x={243} y={179} s={15}>d = {nbf(d, 1)}{NB}m</T>
      <rect x="180" y="14" width="126" height="40" rx="9" fill="#0f172a"/><text x="243" y="42" textAnchor="middle" fontSize="21" fontWeight="800" fill="#86efac">{temps == null ? '0,00' : nbf(temps, 2)}{NB}s</text>
      <T x={243} y={72} s={14} c={GRIS}>{cellules ? 'cellules photoélectriques' : 'chronomètre à la main'}</T>
    </svg>);
}
export function SceneTemps({ xs, etroit, titre = 'durées mesurées', stats, couleur = BLEU }) {
  const u = M.uMoyenne(xs), H = stats ? 236 : 164;
  return (
    <svg {...cadre(460, H, etroit)} role="img" data-scene-temps={xs.length} aria-label={`Histogramme de ${xs.length} durées mesurées.`}>
      <Histo y={4} h={156} xs={xs} lo={2.6} hi={3.04} pas={0.01} nom={titre} unite="Δt (s)" moy={stats} couleur={couleur} marques={5}/>
      {stats && <g><rect x="40" y="170" width="380" height="60" rx="9" fill="#0f172a"/><text x="230" y="194" textAnchor="middle" fontSize="16" fontWeight="800" fill="#86efac">n = {xs.length}{'   '}moyenne = {nbf(M.moyenne(xs), 2)}{NB}s</text><text x="230" y="218" textAnchor="middle" fontSize="16" fontWeight="800" fill="#fde68a">écart-type s = {nbf(M.ecartType(xs), 3)}{NB}s{Number.isFinite(u) ? '' : ' —'}</text></g>}
    </svg>);
}
// Poids des sources : deux barres en %
export function ScenePoids({ p, etroit, revele = true }) {
  const barre = (y, nom, v, c) => <g><T x={14} y={y} s={15} a="start">{nom}</T><rect x="14" y={y + 8} width="370" height="24" rx="6" fill="#e2e8f0"/>{revele && <><rect x="14" y={y + 8} width={Math.max(3, 3.7 * v)} height="24" rx="6" fill={c}/><T x={420} y={y + 27} s={16}>{nbf(v, 0)}{NB}%</T></>}</g>;
  return (
    <svg {...cadre(460, 128, etroit)} role="img" data-scene-poids={revele ? 1 : 0} aria-label={revele ? `Poids des sources : distance ${nbf(p.d, 0)} pour cent, durée ${nbf(p.t, 0)} pour cent.` : 'Poids des deux sources d’incertitude, à découvrir.'}>
      {barre(24, 'part de la distance', p.d, ORANGE)}{barre(84, 'part de la durée', p.t, BLEU)}
    </svg>);
}
// Résultat et référence sur un axe de vitesses
export function SceneEcart({ v, u, etroit, vref: ref = M.V_REF, revele = false, lo = 6.6, hi = 7.4 }) {
  const X = x => 24 + 412 * (x - lo) / (hi - lo), z = Math.abs(v - ref) / u;
  return (
    <svg {...cadre(460, 150, etroit)} role="img" data-scene-ecart={revele ? 1 : 0} aria-label={`Sur un axe des vitesses : la limite ${nbf(ref, 2)} et le résultat ${nbf(v, 2)} mètres par seconde avec un trait d’une incertitude-type de chaque côté.${revele ? ` Écart : ${nbf(z, 1)} incertitudes-types.` : ''}`}>
      <line x1="24" x2="436" y1="96" y2="96" stroke={ENCRE} strokeWidth="2"/>
      {Array.from({ length: 5 }, (_, i) => { const x = lo + (hi - lo) * i / 4; return <g key={i}><line x1={X(x)} x2={X(x)} y1="96" y2="102" stroke={ENCRE}/><T x={X(x)} y={118} s={14} w={600}>{nbf(x, 2)}</T></g>; })}
      <T x={436} y={140} s={14} a="end" c={GRIS}>vitesse (m/s)</T>
      <line x1={X(ref)} x2={X(ref)} y1="26" y2="96" stroke={VERT} strokeWidth="3" strokeDasharray="6 3"/><T x={X(ref) - 6} y={32} s={14.5} c={VERT} a="end">limite {nbf(ref, 2)}</T>
      <line x1={X(Math.max(lo, v - u))} x2={X(Math.min(hi, v + u))} y1="70" y2="70" stroke={BLEU} strokeWidth="5"/><circle cx={X(v)} cy="70" r="7" fill={BLEU} stroke="#fff" strokeWidth="2"/><T x={X(v) + 6} y={52} s={14.5} c={BLEU} a="start">v = {nbf(v, 2)}</T>
      {revele && <T x={24} y={140} s={15} a="start" c={ROUGE}>écart : {nbf(z, 1)} × u(v)</T>}
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
const Carte = ({ h, aria, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" style={CARTE} aria-label={aria}>{children}</svg>;
export const CarteGrandeur = () => (
  <Carte h={150} aria="Une grandeur est ce que l’on mesure, par exemple un diamètre. Elle s’écrit avec une valeur et une unité. Les sept unités de base du Système international : mètre, kilogramme, seconde, ampère, kelvin, mole, candela.">
    <C x={60} y={26} c={BLEU}>grandeur</C><C x={164} y={26} c={ORANGE}>valeur</C><C x={248} y={26} c={VERT}>unité</C><C x={60} y={56} s={20}>d =</C><C x={164} y={56} s={20}>12,03</C><C x={248} y={56} s={20}>mm</C>
    <C x={150} y={88} w={600}>7 unités de base du SI :</C><C x={150} y={112} s={17}>m · kg · s · A</C><C x={150} y={136} s={17}>K · mol · cd</C></Carte>);
const points = (cx, l) => l.map(([x, y], i) => <circle key={i} cx={cx + x} cy={62 + y} r="4" fill={BLEU}/>);
export const CarteJuste = () => (
  <Carte h={140} aria="Fidèle : les mesures sont groupées. Juste : leur moyenne est proche de la valeur de référence.">
    {[75, 225].map(x => <g key={x}><circle cx={x} cy="62" r="42" fill="none" stroke="#cbd5e1" strokeWidth="2"/><circle cx={x} cy="62" r="22" fill="none" stroke="#cbd5e1" strokeWidth="2"/><path d={`M${x - 6},62 h12 M${x},56 v12`} stroke={VERT} strokeWidth="2.5"/></g>)}
    {points(75, [[-30, -8], [26, 12], [-6, 30], [10, -28], [-18, 16], [22, -14]])}{points(225, [[20, -20], [26, -16], [23, -25], [17, -15], [29, -23], [22, -12]])}
    <C x={75} y={128}>juste, peu fidèle</C><C x={225} y={128}>fidèle, pas juste</C></Carte>);
export const CarteTypeA = () => (
  <Carte h={150} aria="Incertitude-type de type A : u égale l’écart-type s divisé par racine de n. Mesure unique : u égale précision divisée par racine de 3.">
    <C x={150} y={22} c={BLEU}>série de n mesures</C><C x={100} y={58} s={19}>u =</C><C x={170} y={46} s={17}>s</C><line x1="134" x2="206" y1="52" y2="52" stroke={ENCRE} strokeWidth="2"/><C x={170} y={72} s={17}>√n</C>
    <C x={150} y={98} c={ORANGE}>mesure unique</C><C x={90} y={132} s={19}>u =</C><C x={175} y={120} s={16}>précision</C><line x1="125" x2="225" y1="126" y2="126" stroke={ENCRE} strokeWidth="2"/><C x={175} y={146} s={16}>√3</C></Carte>);
export const CarteEcrire = () => (
  <Carte h={130} aria="Écrire un résultat : la valeur, l’incertitude-type et l’unité. L’incertitude garde un ou deux chiffres significatifs et la valeur s’arrête au même rang.">
    <C x={150} y={30} s={19}>d = 12,008 mm</C><C x={150} y={56} s={19} c={ORANGE}>u(d) = 0,011 mm</C><C x={150} y={84} w={600}>u : 1 ou 2 chiffres significatifs</C><C x={150} y={108} w={600}>valeur et u : même dernier rang</C></Carte>);
export const CarteEcart = () => (
  <Carte h={140} aria="On compare l’écart entre le résultat et la référence à l’incertitude-type : nombre d’incertitudes-types égal à la valeur absolue de x moins x référence, divisée par u.">
    <line x1="24" x2="276" y1="50" y2="50" stroke={ENCRE} strokeWidth="2"/><line x1="70" x2="70" y1="26" y2="58" stroke={VERT} strokeWidth="3"/><line x1="182" x2="234" y1="50" y2="50" stroke={BLEU} strokeWidth="6"/><circle cx="208" cy="50" r="6" fill={BLEU}/><C x={70} y={18} c={VERT}>référence</C><C x={208} y={34} c={BLEU}>x ± u</C>
    <Fleche x1={70} x2={208} y1={70} c={ROUGE} ep={2.5}/><C x={140} y={88} c={ROUGE}>écart</C><C x={150} y={116} s={17}>écart divisé par u(x)</C><C x={150} y={135} w={600}>petit : compatible</C></Carte>);
export const CarteCompose = () => (
  <Carte h={130} aria="Pour une vitesse v égale d sur delta t : le carré de u de v sur v égale le carré de u de d sur d plus le carré de u de delta t sur delta t.">
    <C x={150} y={24} c={BLEU}>v = d divisé par Δt</C>
    {[[40, 'u(v)', 'v'], [138, 'u(d)', 'd'], [240, 'u(Δt)', 'Δt']].map(([x, a, b]) => <g key={a}><C x={x} y={66} s={16}>{a}</C><line x1={x - 24} x2={x + 24} y1="72" y2="72" stroke={ENCRE} strokeWidth="2"/><C x={x} y={90} s={16}>{b}</C><C x={x + 32} y={58} s={13}>2</C></g>)}
    <C x={89} y={78} s={20}>=</C><C x={188} y={78} s={20}>+</C><C x={150} y={118} w={600}>on additionne les carrés</C></Carte>);
export const CartePoids = () => (
  <Carte h={130} aria="La source qui pèse le plus est celle dont l’incertitude relative est la plus grande. C’est elle qu’il faut réduire en premier.">
    <C x={60} y={36} a="middle">distance</C><rect x="110" y="24" width="30" height="16" rx="4" fill={ORANGE}/><C x={60} y={66}>durée</C><rect x="110" y="54" width="170" height="16" rx="4" fill={BLEU}/>
    <C x={150} y={100} w={600}>améliorer d’abord la source</C><C x={150} y={120} c={BLEU}>qui pèse le plus</C></Carte>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Mes({ titre, vue, textes = [], a = [], b = [] }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  const tas = (x0, l, c) => l.map((v, i) => <circle key={i} cx={x0 + v * 14} cy={118 - 13 * l.slice(0, i).filter(w => w === v).length} r="6" fill={c}/>);
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'fiche' && <svg viewBox={`0 0 400 ${34 + textes.length * 38}`} role="img" style={base} aria-label={`${titre}. ${textes.join(' ; ')}`}>
        <rect x="30" y="6" width="340" height={22 + textes.length * 38} rx="10" fill="#fff" stroke="#334155" strokeWidth="2.5"/>{textes.map((x, i) => <g key={x}><rect x="46" y={20 + i * 38} width="308" height="29" rx="5" fill="#f1f5f9" stroke="#94a3b8"/><T x={200} y={40 + i * 38} s={15} halo={false}>{x}</T></g>)}</svg>}
      {vue === 'series' && <svg viewBox="0 0 400 150" role="img" style={base} aria-label={`${titre}. Deux séries de points placées sur des axes identiques, avec la valeur de référence au milieu.`}>
        {[[100, a, BLEU, textes[0]], [300, b, VIOLET, textes[1]]].map(([x, l, c, nom]) => <g key={nom}><line x1={x - 90} x2={x + 90} y1="128" y2="128" stroke={ENCRE} strokeWidth="2"/><line x1={x} x2={x} y1="34" y2="132" stroke={VERT} strokeWidth="2.5" strokeDasharray="6 3"/><T x={x} y={22} s={15} c={c}>{nom}</T><T x={x} y={147} s={13} c={VERT}>référence</T>{tas(x, l, c)}</g>)}</svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong></figcaption>
    </figure>);
}
