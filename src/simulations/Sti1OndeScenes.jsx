// Scènes, cartes et schémas d'exercices de la simulation 491 « Notion d'onde » (1re STI2D).
// Réutilisable : SceneCorde, SceneRessort, SceneCloche, SceneGuideOnde, SceneGraphe, ScenePhoto, SceneEmetteur, SceneCode.
import { KIT } from "../commun";
import { SVG, T, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";

const W = 460, hautB = etroit => (etroit ? 58 : 0);                // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (H, etroit) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Fleche = ({ x1, y1, x2, y2, c = ENCRE, e = 3.5 }) => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d, o) => `${x2 - d * Math.cos(a) - o * Math.sin(a)},${y2 - d * Math.sin(a) + o * Math.cos(a)}`;
  return <g><line x1={x1} y1={y1} x2={x2 - 8 * Math.cos(a)} y2={y2 - 8 * Math.sin(a)} stroke={c} strokeWidth={e} strokeLinecap="round"/><path d={`M${x2},${y2} L${p(12, 7)} L${p(12, -7)} Z`} fill={c}/></g>; };
const chemin = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

// ══════════ La corde ══════════
// mode 'bosse' : une seule perturbation, avancement u (0 à 1) ; mode 'sinus' : onde périodique, t en secondes
export function SceneCorde({ mode = 'bosse', u = 0, t = 0, fleches, etroit, legende = 'corde tendue', repere = 'ruban rouge' }) {
  const H = 200, y0 = 120, x0 = 50, x1 = 440, xm = 270;
  const y = x => {
    if (mode === 'sinus') return y0 - 34 * Math.sin((x - x0) / 140 * 2 * Math.PI - t * 2 * Math.PI);
    const c = x0 + u * (x1 - x0 + 40), d = (x - c) / 34; return y0 - 46 * Math.exp(-d * d);
  };
  const pts = Array.from({ length: 196 }, (_, i) => { const x = x0 + i * 2; return [x, y(x)]; });
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-corde={mode} aria-label={`Une ${legende} agitée à gauche. Un ruban rouge est noué au milieu : il monte et descend sans avancer.`}>
      <rect x="8" y={y(x0) - 9} width="42" height="18" rx="9" fill="#f59e0b" stroke="#92400e" strokeWidth="2"/><rect x="438" y="84" width="12" height="72" fill="#475569"/>
      <line x1={xm} x2={xm} y1="52" y2="168" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 5"/>
      <path d={chemin(pts)} fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
      <circle cx={xm} cy={y(xm)} r="10" fill={ROUGE} stroke="#fff" strokeWidth="2.5"/>
      <T x={xm} y={188} s={16} c={ROUGE}>{repere}</T>
      {fleches && <g><Fleche x1={90} x2={200} y1={30} y2={30} c={BLEU}/><T x={145} y={22} s={16} c={BLEU}>l’onde avance</T><Fleche x1={340} x2={340} y1={60} y2={22} c={ROUGE}/><Fleche x1={340} x2={340} y1={22} y2={60} c={ROUGE}/><T x={400} y={46} s={16} c={ROUGE}>le ruban</T></g>}
    </svg>);
}

// ══════════ Le ressort ══════════
export function SceneRessort({ t = 0, etroit, fleches }) {
  const H = 190, N = 34, x0 = 40, pas = 11.6;
  const X = i => { const xr = x0 + i * pas, p = (i * pas - (t * 130)) / 150 * 2 * Math.PI; return xr + 9 * Math.sin(p); };
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-ressort="1" aria-label="Un long ressort poussé et tiré à gauche. Des zones serrées avancent ; une spire rouge va et vient dans la même direction.">
      <rect x="10" y="70" width={X(0) - 10} height="60" rx="5" fill="#f59e0b" stroke="#92400e" strokeWidth="2"/><rect x="442" y="62" width="10" height="76" fill="#475569"/>
      {Array.from({ length: N }, (_, i) => { const x = X(i + 1); return <ellipse key={i} cx={x} cy="100" rx="8" ry="34" fill="none" stroke={i === 17 ? ROUGE : '#334155'} strokeWidth={i === 17 ? 5 : 2.6}/>; })}
      <Fleche x1={150} x2={330} y1={36} y2={36} c={BLEU}/><T x={240} y={28} s={16} c={BLEU}>l’onde avance</T>
      {fleches && <g><Fleche x1={X(18)} x2={X(18) - 36} y1={160} y2={160} c={ROUGE}/><Fleche x1={X(18)} x2={X(18) + 36} y1={160} y2={160} c={ROUGE}/><T x={X(18)} y={184} s={16} c={ROUGE}>la spire rouge</T></g>}
    </svg>);
}

// ══════════ La cloche à vide ══════════
export function SceneCloche({ vide, t = 0, etroit, muet }) {
  const H = 260, arcs = [0, 1, 2].map(i => reste(t * 0.7 + i / 3, 1));
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-cloche={vide ? 'vide' : 'air'} aria-label={`Un téléphone qui sonne et dont l’écran est allumé, sous une cloche. ${vide ? 'L’air a été pompé : le son ne sort plus, la lumière passe encore.' : 'La cloche contient de l’air : le son et la lumière sortent.'}`}>
      <rect x="70" y="222" width="220" height="18" rx="6" fill="#475569"/>
      <path d="M92,222 V100 Q92,36 180,36 Q268,36 268,100 V222" fill="#bae6fd" fillOpacity={vide ? 0.12 : 0.4} stroke="#0369a1" strokeWidth="3.5"/>
      {!vide && [0, 1, 2, 3, 4, 5, 6, 7].map(i => <circle key={i} cx={112 + (i * 37) % 140} cy={70 + (i * 53) % 130} r="4" fill="#0284c7" opacity="0.6"/>)}
      <rect x="150" y="124" width="60" height="96" rx="10" fill="#0f172a"/><rect x="156" y="134" width="48" height="70" rx="4" fill="#fde68a"/>
      {!vide && arcs.map((a, i) => <path key={i} d={`M${300 + a * 62},${120 - 26 - a * 14} q${18 + a * 12},${26 + a * 14} 0,${52 + a * 28}`} fill="none" stroke={ORANGE} strokeWidth="4" opacity={1 - a}/>)}
      {!muet && <Fleche x1={214} x2={318} y1={180} y2={180} c="#ca8a04"/>}
      {!muet && <><T x={370} y={60} s={17} c={ORANGE}>{vide ? 'son : rien' : 'son : entendu'}</T><T x={376} y={186} s={17} c="#a16207">lumière</T><T x={376} y={208} s={17} c="#a16207">vue</T></>}
      <T x={180} y={20} s={17} c={BLEU}>{vide ? 'air pompé' : 'avec de l’air'}</T>
    </svg>);
}

// ══════════ Le guide d'onde ══════════
export function SceneGuideOnde({ t = 0, guide = true, etroit }) {
  const H = 232, a = reste(t * 0.45, 1);
  const zz = u => { const x = 70 + u * 320, p = reste(u * 4, 2); return [x, 150 + 22 * (p < 1 ? 2 * p - 1 : 3 - 2 * p)]; };
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-guide={guide ? 1 : 0} aria-label="En haut, une lampe éclaire dans toutes les directions : l’énergie se disperse. En bas, la lumière reste enfermée dans une fibre optique jusqu’au récepteur.">
      <T x={14} y={24} s={16} a="start">sans guide : l’onde s’étale</T>
      <circle cx="70" cy="62" r="12" fill="#fbbf24" stroke="#92400e" strokeWidth="2"/>
      {[0, 1, 2].map(i => { const u = reste(a + i / 3, 1); return <path key={i} d={`M${78 + u * 250},${62 - 8 - u * 28} q${14 + u * 16},${8 + u * 28} 0,${16 + u * 56}`} fill="none" stroke={ORANGE} strokeWidth="4" opacity={1 - u * 0.85}/>; })}
      <rect x="404" y="46" width="32" height="32" rx="6" fill="#64748b"/>
      {guide && <g><T x={14} y={116} s={16} a="start">dans une fibre : l’onde est guidée</T>
        <rect x="70" y="126" width="320" height="48" rx="6" fill="#dbeafe" stroke={BLEU} strokeWidth="3"/>
        <path d={chemin(Array.from({ length: 101 }, (_, i) => zz(i / 100)))} fill="none" stroke="#f59e0b" strokeWidth="2.5" opacity="0.6"/>
        <circle cx={zz(a)[0]} cy={zz(a)[1]} r="9" fill="#f59e0b" stroke="#fff" strokeWidth="2.5"/>
        <rect x="38" y="134" width="30" height="32" rx="6" fill="#fbbf24"/><rect x="394" y="134" width="32" height="32" rx="6" fill="#64748b"/>
        <T x={53} y={196} s={15}>émetteur</T><T x={410} y={196} s={15}>récepteur</T></g>}
    </svg>);
}

// ══════════ Le mouvement d'un point au cours du temps ══════════
export function SceneGraphe({ Ts = 0.5, duree = 1.5, etroit, marque }) {
  const H = 232, x0 = 52, x1 = 440, y0 = 110, X = s => x0 + s / duree * (x1 - x0);
  const pts = Array.from({ length: 241 }, (_, i) => { const s = i / 240 * duree; return [X(s), y0 - 56 * Math.sin(2 * Math.PI * s / Ts)]; });
  const n = Math.round(duree / 0.25);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-graphe="1" aria-label={`Position verticale du ruban rouge au cours du temps : un mouvement qui se répète. L’axe des temps va de 0 à ${String(duree).replace('.', ',')} seconde.`}>
      <T x={14} y={18} s={16} a="start">hauteur du ruban rouge</T>
      {Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={X(i * 0.25)} x2={X(i * 0.25)} y1="42" y2="178" stroke="#cbd5e1" strokeWidth="1.5"/><T x={X(i * 0.25)} y={198} s={15} w={600}>{String(i * 0.25).replace('.', ',')}</T></g>)}
      <Fleche x1={x0} x2={x1 + 12} y1={y0} y2={y0} c={GRIS} e={2.5}/><Fleche x1={x0} x2={x0} y1={180} y2={34} c={GRIS} e={2.5}/>
      <path d={chemin(pts)} fill="none" stroke={ROUGE} strokeWidth="4"/>
      {marque && <g><Fleche x1={X(Ts / 4)} x2={X(Ts * 1.25)} y1={46} y2={46} c={ORANGE}/><Fleche x1={X(Ts * 1.25)} x2={X(Ts / 4)} y1={46} y2={46} c={ORANGE}/><T x={X(Ts * 0.75)} y={40} s={17} c={ORANGE}>T</T></g>}
      <T x={x1} y={224} s={15} a="end">temps (s)</T>
    </svg>);
}

// ══════════ La photo de la corde à un instant donné ══════════
export function ScenePhoto({ l = 2, longueur = 5, etroit, marque }) {
  const H = 210, x0 = 30, x1 = 430, y0 = 90, X = m => x0 + m / longueur * (x1 - x0);
  const pts = Array.from({ length: 241 }, (_, i) => { const m = i / 240 * longueur; return [X(m), y0 - 40 * Math.sin(2 * Math.PI * m / l)]; });
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-photo="1" aria-label={`Photographie de la corde à un instant donné, avec une règle graduée de 0 à ${longueur} mètres.`}>
      <T x={14} y={18} s={16} a="start">photo de la corde à un instant</T>
      <path d={chemin(pts)} fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
      <rect x={x0 - 6} y="150" width={x1 - x0 + 12} height="30" rx="4" fill="#fde68a" stroke="#92400e" strokeWidth="2"/>
      {Array.from({ length: longueur * 2 + 1 }, (_, i) => <g key={i}><line x1={X(i / 2)} x2={X(i / 2)} y1="150" y2={i % 2 ? 158 : 164} stroke={ENCRE} strokeWidth="2"/>{i % 2 === 0 && <T x={X(i / 2)} y={202} s={15}>{i / 2}</T>}</g>)}
      <T x={x1} y={140} s={15} a="end">distance (m)</T>
      {marque && <g><Fleche x1={X(l / 4)} x2={X(l * 1.25)} y1={46} y2={46} c={ORANGE}/><Fleche x1={X(l * 1.25)} x2={X(l / 4)} y1={46} y2={46} c={ORANGE}/><T x={X(l * 0.75)} y={40} s={18} c={ORANGE}>λ</T></g>}
    </svg>);
}

// ══════════ Un haut-parleur et la surface où s'étale la puissance ══════════
export function SceneHautParleur({ etroit, t = 0.6 }) {
  const H = 210;
  return (
    <svg {...cadre(H, etroit)} role="img" aria-label="Un haut-parleur émet du son dans toutes les directions : la puissance se répartit sur une surface de plus en plus grande.">
      <rect x="40" y="80" width="30" height="50" rx="4" fill="#334155"/><path d="M70,88 L104,64 V146 L70,122 Z" fill="#64748b" stroke="#334155" strokeWidth="2.5"/>
      {[0, 1, 2].map(i => { const u = reste(t * 0.5 + i / 3, 1), r = 30 + u * 230; return <path key={i} d={`M${104 + r * Math.cos(0.45)},${105 - r * Math.sin(0.45)} A${r},${r} 0 0 1 ${104 + r * Math.cos(0.45)},${105 + r * Math.sin(0.45)}`} fill="none" stroke={ORANGE} strokeWidth="4" opacity={1 - u * 0.7}/>; })}
      <T x={72} y={185} s={16}>haut-parleur</T>
    </svg>);
}

// ══════════ Un émetteur et ses ondes (ultrason, radio) ══════════
export function SceneEmetteur({ genre = 'ultrason', t = 0, texte, etroit }) {
  const H = 200, radio = genre === 'radio', c = radio ? VIOLET : BLEU;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-emetteur={genre} aria-label={`${radio ? 'Une box Wi-Fi émet des ondes radio vers un téléphone.' : 'Un capteur à ultrasons émet des ondes vers un obstacle.'} ${texte || ''}`}>
      {radio ? <g><rect x="30" y="100" width="90" height="34" rx="8" fill="#334155"/><path d="M45,100 V52 M105,100 V52" stroke="#334155" strokeWidth="7" strokeLinecap="round"/>{[50, 70, 90].map(x => <circle key={x} cx={x} cy="117" r="4" fill="#4ade80"/>)}<rect x="376" y="60" width="52" height="96" rx="10" fill="#0f172a"/><rect x="382" y="70" width="40" height="72" rx="4" fill="#c7d2fe"/></g>
        : <g><rect x="30" y="58" width="56" height="108" rx="10" fill="#0e7490"/><circle cx="72" cy="88" r="17" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><circle cx="72" cy="136" r="17" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><rect x="394" y="46" width="30" height="130" rx="4" fill="#a8a29e"/></g>}
      {[0, 1, 2, 3, 4].map(i => { const u = reste(t * 0.5 + i / 5, 1), x = 128 + u * 220; return <path key={i} d={`M${x},${108 - 20 - u * 30} q${12 + u * 14},${20 + u * 30} 0,${40 + u * 60}`} fill="none" stroke={c} strokeWidth="4" opacity={1 - u * 0.7}/>; })}
      <T x={230} y={30} s={18} c={c}>{texte}</T><T x={radio ? 75 : 58} y={192} s={15}>{radio ? 'box Wi-Fi' : 'capteur'}</T><T x={radio ? 402 : 408} y={192} s={15}>{radio ? 'téléphone' : 'mur'}</T>
    </svg>);
}

// ══════════ Un message : code tout ou rien ══════════
// bits : tableau de 4 valeurs ; t : temps depuis l'envoi ; recu : afficher le signal reçu ; cache : ne pas écrire les bits sous le signal
export function SceneCode({ bits = [1, 0, 1, 0], t = 4, recu = true, cache = false, milieu = 'l’air', etroit }) {
  const H = 262, x0 = 70, L = 88, fini = Math.min(4, t * 1.4), onde = (y, lim) => bits.map((b, i) => {
    const debut = x0 + i * L, fin = Math.min(debut + L, x0 + lim * L);
    if (fin <= debut) return null;
    const pts = Array.from({ length: Math.round((fin - debut) / 2) + 1 }, (_, k) => [debut + k * 2, y - (b ? 24 * Math.sin((debut - x0 + k * 2) / 14 * Math.PI) : 0)]);
    return <path key={i} d={chemin(pts)} fill="none" stroke={b ? VIOLET : GRIS} strokeWidth="3"/>;
  });
  const sep = (y1, y2) => [0, 1, 2, 3, 4].map(i => <line key={i} x1={x0 + i * L} x2={x0 + i * L} y1={y1} y2={y2} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4"/>);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-code={recu ? 1 : 0} aria-label={`Un message codé : une onde est émise pour un 1, rien pour un 0, pendant quatre durées égales, à travers ${milieu}. ${cache ? '' : `Le code émis est ${bits.join('')}.`}`}>
      <T x={14} y={22} s={16} a="start">signal émis</T>{sep(30, 100)}{onde(68, 4)}
      {bits.map((b, i) => <T key={i} x={x0 + L * (i + 0.5)} y={120} s={19} c={b ? VIOLET : GRIS}>{b}</T>)}
      <T x={230} y={148} s={16} c={BLEU}>{`à travers ${milieu}`}</T><Fleche x1={60} x2={60} y1={132} y2={160} c={BLEU}/>
      <T x={14} y={182} s={16} a="start">signal reçu</T>{sep(190, 248)}{recu && onde(218, fini)}
      {recu && !cache && bits.map((b, i) => (fini >= i + 1 ? <T key={i} x={x0 + L * (i + 0.5)} y={258} s={19} c={VERT}>{b}</T> : null))}
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
export const CarteEnergie = () => (
  <svg viewBox="0 0 300 118" role="img" style={CARTE} aria-label="Une onde transporte de l’énergie, sans transporter de matière.">
    <path d="M20,46 Q45,8 70,46 T120,46 T170,46 T220,46" fill="none" stroke={BLEU} strokeWidth="4"/><Fleche x1={228} x2={282} y1={46} y2={46} c={BLEU}/>
    <C x={150} y={86} s={17} c={ORANGE}>énergie : elle voyage</C><C x={150} y={108} w={600}>matière : elle reste sur place</C></svg>);
export const CarteSens = () => (
  <svg viewBox="0 0 300 128" role="img" style={CARTE} aria-label="Onde transversale : le mouvement est perpendiculaire à la propagation. Onde longitudinale : il est dans la même direction.">
    <C x={75} y={24} c={BLEU}>transversale</C><Fleche x1={30} x2={120} y1={58} y2={58} c={BLEU}/><Fleche x1={75} x2={75} y1={86} y2={34} c={ROUGE}/><Fleche x1={75} x2={75} y1={34} y2={86} c={ROUGE}/>
    <C x={225} y={24} c={BLEU}>longitudinale</C><Fleche x1={180} x2={270} y1={48} y2={48} c={BLEU}/><Fleche x1={225} x2={270} y1={74} y2={74} c={ROUGE}/><Fleche x1={225} x2={180} y1={74} y2={74} c={ROUGE}/>
    <C x={75} y={116} w={600}>mouvement ⊥</C><C x={225} y={116} w={600}>mouvement ∥</C></svg>);
export const CarteMilieu = () => (
  <svg viewBox="0 0 300 118" role="img" style={CARTE} aria-label="Une onde mécanique, comme le son, a besoin d’un milieu matériel. Une onde électromagnétique, comme la lumière ou la radio, se propage aussi dans le vide.">
    <rect x="10" y="12" width="136" height="94" rx="10" fill="#ffedd5"/><C x={78} y={38} c={ORANGE}>mécanique</C><C x={78} y={66} w={600}>son, vague</C><C x={78} y={90} w={600}>il faut un milieu</C>
    <rect x="154" y="12" width="136" height="94" rx="10" fill="#ede9fe"/><C x={222} y={38} c={VIOLET}>électromag.</C><C x={222} y={66} w={600}>lumière, radio</C><C x={222} y={90} w={600}>vide possible</C></svg>);
export const CartePeriodique = () => (
  <svg viewBox="0 0 300 126" role="img" style={CARTE} aria-label="Période T : durée d’un motif. Longueur d’onde lambda : distance d’un motif. Célérité c égale lambda divisée par T.">
    <path d="M20,44 Q45,8 70,44 T120,44 T170,44" fill="none" stroke={BLEU} strokeWidth="4"/><Fleche x1={45} x2={145} y1={70} y2={70} c={ORANGE}/><Fleche x1={145} x2={45} y1={70} y2={70} c={ORANGE}/><C x={95} y={92} s={16} c={ORANGE}>λ ou T</C>
    <C x={236} y={36} s={17}>c = λ / T</C><C x={236} y={66} w={600}>c en m/s</C><C x={236} y={88} w={600}>λ en m, T en s</C><C x={150} y={116} c={BLEU}>f = 1 / T, en hertz (Hz)</C></svg>);
export const CarteFrequence = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Longueur d’onde lambda égale célérité divisée par fréquence. Quand la fréquence augmente, la longueur d’onde diminue.">
    <C x={150} y={32} s={22} c={ORANGE}>λ = c / f</C><C x={150} y={62} w={600}>λ en m, c en m/s, f en Hz</C><C x={150} y={96} c={BLEU}>fréquence plus grande : λ plus petite</C></svg>);
export const CarteInfo = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Une onde modulée transporte une information : l’émetteur et le récepteur utilisent le même code.">
    <rect x="10" y="18" width="76" height="36" rx="8" fill="#ffedd5"/><C x={48} y={42}>émetteur</C><path d="M96,36 q8,-18 16,0 t16,0 M160,36 q8,-18 16,0 t16,0" fill="none" stroke={VIOLET} strokeWidth="3"/><rect x="214" y="18" width="76" height="36" rx="8" fill="#e0f2fe"/><C x={252} y={42}>récepteur</C>
    <C x={150} y={80} w={600}>le code est partagé</C><C x={150} y={100} c={BLEU}>l’onde porte l’information</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti1Onde({ titre, vue, lignes = [], bits, vide, muet, repere }) {
  const scene = vue === 'ressort' ? <SceneRessort t={0.4} etroit/> : vue === 'cloche' ? <SceneCloche vide={vide} muet={muet} etroit/> : vue === 'guide' ? <SceneGuideOnde t={1} etroit/>
    : vue === 'ultrason' ? <SceneEmetteur genre="ultrason" t={0.6} etroit/> : vue === 'radio' ? <SceneEmetteur genre="radio" t={0.6} etroit/> : vue === 'hautparleur' ? <SceneHautParleur/> : vue === 'code' ? <SceneCode bits={bits} t={9} cache etroit/>
    : <SceneCorde mode="sinus" t={0} repere={repere} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
