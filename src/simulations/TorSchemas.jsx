// Cartes « À retenir » de la simulation 375 (chaîne de mesure en tout ou rien, caractéristique à un seuil, régulation tout ou rien,
// hystérésis à deux seuils, influence des réglages). Cas général. viewBox de 300 de large, textes de 12,5 à 15, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";

const BLEU = '#2563eb', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const halo = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const fleche = (x1, y1, x2, y2, c = '#64748b', w = 2.2) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 7; return (<g><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w}/>
  <polygon points={`${x2},${y2} ${x2 - l * Math.cos(a - 0.45)},${y2 - l * Math.sin(a - 0.45)} ${x2 - l * Math.cos(a + 0.45)},${y2 - l * Math.sin(a + 0.45)}`} fill={c}/></g>); };
const bloc = (x, y, w, c, t1, t2) => (<g><rect x={x} y={y} width={w} height="40" rx="9" fill="#fff" stroke={c} strokeWidth="2.2"/>
  <text x={x + w / 2} y={y + (t2 ? 17 : 25)} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={c}>{t1}</text>{t2 && <text x={x + w / 2} y={y + 33} textAnchor="middle" fontSize="12" fill={K.txt}>{t2}</text>}</g>);

// Carte 1 : la chaîne de mesure en tout ou rien
export function SvgChaineTorCarte() {
  return cadre('Une chaîne de mesure en tout ou rien : un capteur et son conditionneur donnent une tension, le convertisseur analogique-numérique la transforme en nombre, le programme compare ce nombre ou la grandeur calculée à un seuil, et la sortie n’a que deux états : alarme ou silence, marche ou arrêt. Exemples : alarme incendie, détecteur de présence, thermostat.', 232, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Une chaîne de mesure en tout ou rien</text>
    {bloc(12, 42, 62, BLEU, 'capteur', '+ cond.')}{fleche(76, 62, 90, 62)}
    {bloc(92, 42, 44, BLEU, 'CAN', 'N')}{fleche(138, 62, 152, 62)}
    {bloc(154, 42, 76, VIOLET, 'programme', 'X > seuil ?')}{fleche(232, 62, 246, 62)}
    <rect x="248" y="42" width="42" height="40" rx="9" fill="#fff" stroke={ROUGE} strokeWidth="2.2"/>
    <circle cx="260" cy="62" r="7" fill={ROUGE}/><circle cx="278" cy="62" r="7" fill="#e5e7eb" stroke="#94a3b8"/>
    <text x="269" y="98" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE}>2 états</text>
    <text x="150" y="126" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>le seuil est une valeur écrite</text>
    <text x="150" y="144" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>dans le programme : on peut la modifier</text>
    <text x="150" y="176" textAnchor="middle" fontSize="12.5" fill={K.txt}>alerte : alarme incendie, détecteur…</text>
    <text x="150" y="196" textAnchor="middle" fontSize="12.5" fill={K.txt}>régulation : thermostat, niveau…</text>
    <text x="150" y="216" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>sortie : 0 ou 1 (arrêt ou marche)</text>
  </g>);
}

// Carte 2 : caractéristique de transfert à un seuil
export function SvgUnSeuilCarte() {
  const x0 = 54, y0 = 132, yh = 60, c = 160;
  return cadre('La caractéristique de transfert d’une chaîne en tout ou rien à un seuil : la sortie vaut 0 tant que la grandeur mesurée X est sous le seuil, puis 1 au-dessus. C’est une marche d’escalier, placée au seuil choisi dans le programme. Si la mesure fluctue autour du seuil, la sortie bascule sans cesse.', 230, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Caractéristique à un seuil</text>
    {fleche(x0, y0 + 8, 284, y0 + 8, K.txt, 1.8)}{fleche(x0, y0 + 8, x0, 40, K.txt, 1.8)}
    <text x="280" y={y0 + 26} textAnchor="end" fontSize="13" fontWeight="800" fill={K.txt}>X</text>
    <text x={x0 - 6} y={y0 + 5} textAnchor="end" fontSize="12.5" fontWeight="700" fill={K.txt}>0</text><text x={x0 - 6} y={yh + 5} textAnchor="end" fontSize="12.5" fontWeight="700" fill={K.txt}>1</text>
    <path d={`M ${x0} ${y0} H ${c} V ${yh} H 276`} fill="none" stroke={BLEU} strokeWidth="3.2"/>
    <line x1={c} y1={y0 + 8} x2={c} y2={y0 + 14} stroke={K.txt} strokeWidth="1.8"/>
    <text x={c} y={y0 + 28} textAnchor="middle" fontSize="13" fontWeight="800" fill={ORANGE}>seuil</text>
    <text x="150" y="182" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>X {'>'} seuil : sortie 1 ; sinon : sortie 0</text>
    <text x="150" y="204" textAnchor="middle" fontSize="12.5" fill={ROUGE}>mesure qui fluctue autour du seuil :</text>
    <text x="150" y="220" textAnchor="middle" fontSize="12.5" fill={ROUGE}>la sortie bascule sans arrêt</text>
  </g>);
}

// Carte 3 : régulation en tout ou rien
export function SvgRegulationCarte() {
  const sinus = [];   // en dents de scie : la grandeur monte quand on chauffe, descend sinon
  for (let i = 0; i <= 6; i++) sinus.push(`${40 + i * 40},${i % 2 ? 78 : 106}`);
  return cadre('Une régulation en tout ou rien est une boucle : la chaîne de mesure compare la grandeur mesurée à la consigne et commande un actionneur à deux positions, marche ou arrêt, qui agit sur la grandeur. La grandeur oscille autour de la consigne, et la commande est en créneaux : 100 % quand on chauffe, 0 % sinon.', 238, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>La régulation en tout ou rien</text>
    <line x1="40" x2="280" y1="92" y2="92" stroke={ORANGE} strokeWidth="1.8" strokeDasharray="6 4"/>
    <text x="40" y="70" fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>consigne</text>
    <polyline points={sinus.join(' ')} fill="none" stroke={BLEU} strokeWidth="2.8"/>
    <text x="282" y="80" textAnchor="end" fontSize="12.5" fontWeight="800" fill={BLEU} {...halo}>X(t)</text>
    <path d="M 40 150 V 124 H 80 V 150 H 120 V 124 H 160 V 150 H 200 V 124 H 240 V 150 H 280" fill="none" stroke={VERT} strokeWidth="2.6"/>
    <text x="34" y="128" textAnchor="end" fontSize="12" fontWeight="700" fill={K.txt}>1</text><text x="34" y="154" textAnchor="end" fontSize="12" fontWeight="700" fill={K.txt}>0</text>
    <text x="150" y="172" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>commande de l’actionneur (marche / arrêt)</text>
    <text x="150" y="198" textAnchor="middle" fontSize="12.5" fill={K.txt}>mesure → comparaison → actionneur → grandeur</text>
    <text x="150" y="220" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>la grandeur oscille autour de la consigne</text>
  </g>);
}

// Carte 4 : deux seuils, hystérésis
export function SvgHysteresisCarte() {
  const x0 = 54, y0 = 132, yh = 60, b = 130, h = 200;
  const fl = (x, y, a, c) => <polygon points={`${x + 7 * Math.cos(a)},${y + 7 * Math.sin(a)} ${x - 6 * Math.cos(a - 0.5)},${y - 6 * Math.sin(a - 0.5)} ${x - 6 * Math.cos(a + 0.5)},${y - 6 * Math.sin(a + 0.5)}`} fill={c}/>;
  return cadre('Régulation de chauffage à deux seuils : sous le seuil bas, on chauffe (100 %) ; au-dessus du seuil haut, on arrête (0 %) ; entre les deux, la commande ne change pas. La caractéristique forme un cycle, parcouru dans un sens en montée et dans l’autre en descente : c’est l’hystérésis. Le relais commute beaucoup moins souvent.', 252, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Deux seuils : l’hystérésis</text>
    {fleche(x0, y0 + 8, 284, y0 + 8, K.txt, 1.8)}{fleche(x0, y0 + 8, x0, 40, K.txt, 1.8)}
    <text x="280" y={y0 + 26} textAnchor="end" fontSize="13" fontWeight="800" fill={K.txt}>X</text>
    <text x={x0 - 6} y={y0 + 5} textAnchor="end" fontSize="12" fontWeight="700" fill={K.txt}>0 %</text><text x={x0 - 6} y={yh + 5} textAnchor="end" fontSize="12" fontWeight="700" fill={K.txt}>100 %</text>
    <path d={`M ${x0} ${yh} H ${h} V ${y0} H 276`} fill="none" stroke={ORANGE} strokeWidth="3"/>
    <path d={`M 276 ${y0} H ${b} V ${yh}`} fill="none" stroke={VIOLET} strokeWidth="3" strokeDasharray="7 5"/>
    {fl(100, yh, 0, ORANGE)}{fl(h, 96, Math.PI / 2, ORANGE)}{fl(240, y0, Math.PI, VIOLET)}{fl(b, 96, -Math.PI / 2, VIOLET)}
    <text x={b} y={y0 + 28} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={VIOLET}>bas</text>
    <text x={h} y={y0 + 28} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ORANGE}>haut</text>
    <text x="150" y="184" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>X {'<'} seuil bas : on chauffe (100 %)</text>
    <text x="150" y="204" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>X {'>'} seuil haut : on arrête (0 %)</text>
    <text x="150" y="224" textAnchor="middle" fontSize="12.5" fill={K.txt}>entre les deux : la commande ne change pas</text>
    <text x="150" y="242" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>beaucoup moins de commutations</text>
  </g>);
}

// Carte 5 : influence des réglages
export function SvgReglagesCarte() {
  const ligne = (y, quoi, effet1, effet2, c) => (<g>
    <rect x="12" y={y} width="276" height="44" rx="9" fill="#fff" stroke={c} strokeWidth="1.8"/>
    <text x="22" y={y + 18} fontSize="12.5" fontWeight="800" fill={c}>{quoi}</text>
    <text x="22" y={y + 36} fontSize="12.5" fill={K.txt}>{effet1}</text>
    <text x="278" y={y + 36} textAnchor="end" fontSize="12.5" fill={K.txt}>{effet2}</text></g>);
  return cadre('Influence des réglages d’une régulation en tout ou rien : des seuils plus écartés donnent une oscillation plus grande mais moins de commutations ; une puissance de chauffe plus grande fait monter plus vite mais augmente le dépassement ; une consigne plus haute fait refroidir plus vite, donc remettre en marche plus souvent. Le retard du capteur fait dépasser les seuils.', 232, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Influence des réglages</text>
    {ligne(36, 'seuils plus écartés', 'oscillation plus grande', 'moins de marches', VIOLET)}
    {ligne(88, 'puissance plus grande', 'montée plus rapide', 'dépassement plus grand', ORANGE)}
    {ligne(140, 'consigne plus haute', 'pertes plus grandes', 'plus de marches', BLEU)}
    <text x="150" y="208" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>retard du capteur : la grandeur dépasse</text>
    <text x="150" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>un peu les seuils</text>
  </g>);
}
