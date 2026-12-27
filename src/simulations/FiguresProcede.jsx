/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL (fluides, régulation) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', EAU = '#cfe6fb', VERT = '#15803d';
const Ligne = ({ titre, texte, sous, taille = 26 }) => (
  <Cadre hauteur={sous ? 120 : 80} titre={titre}><Texte x={220} y={50} taille={taille} gras>{texte}</Texte>{sous && <Texte x={220} y={98} taille={20}>{sous}</Texte>}</Cadre>);
const Pompe = ({ x = 220, y = 80 }) => <g><circle cx={x} cy={y} r="34" fill="#fff" stroke={MUR} strokeWidth="3" /><path d={`M${x - 17},${y - 29} L${x + 34},${y} L${x - 17},${y + 29}`} fill="none" stroke={MUR} strokeWidth="3" /></g>;
const BancPompe = ({ titre, avant, apres, bas }) => (
  <Cadre hauteur={160} titre={titre}>
    <path d="M30,80 H186 M254,80 H410" stroke={BLEU} strokeWidth="14" /><Pompe /><Fleche x1={60} y1={55} x2={130} y2={55} c={BLEU} /><Fleche x1={300} y1={55} x2={370} y2={55} c={BLEU} />
    <Texte x={100} y={35} taille={18} gras>{avant}</Texte><Texte x={340} y={35} taille={18} gras>{apres}</Texte><Texte x={220} y={145} taille={20} gras>{bas}</Texte>
  </Cadre>);
const Qm = () => <BancPompe titre="Une pompe débite 36 mètres cubes par heure d’eau de masse volumique 1 000." avant="36 m³·h⁻¹" apres="" bas="eau : ρ = 1 000 kg·m⁻³" />;
const PompeRole = () => <BancPompe titre="Une pompe placée dans un circuit : ce qu’elle apporte au fluide est à trouver." avant="entrée" apres="sortie" bas="rôle de la pompe ?" />;
const Phyd = () => <BancPompe titre="Pompe de débit 36 mètres cubes par heure, hausse de pression 1,5 bar." avant="36 m³·h⁻¹" apres="+ 1,5 bar" bas="puissance hydraulique ?" />;
const Rdt = () => <BancPompe titre="Une pompe de rendement 0,60." avant="P absorbée ?" apres="P hydraulique ?" bas="rendement η = 0,60" />;
const Pabs = () => <BancPompe titre="Puissance hydraulique 1 500 watts, rendement 0,60." avant="P absorbée = ?" apres="P hyd = 1 500 W" bas="η = 0,60" />;
const Force = () => (
  <Cadre hauteur={180} titre="Un liquide au repos contre une paroi verticale ; la direction de la force pressante est à trouver.">
    <rect x="120" y="20" width="180" height="140" fill={EAU} /><path d="M300,10 V165" stroke={MUR} strokeWidth="8" /><circle cx="300" cy="100" r="6" fill={COTE} /><Texte x={200} y={95} taille={20} gras>liquide au repos</Texte><Texte x={350} y={105} taille={28} gras c={COTE}>F</Texte><Fleche x1={340} y1={78} x2={362} y2={78} e={2} /><Texte x={378} y={105} taille={28} gras c={COTE}>?</Texte>
  </Cadre>);
const Mano = () => (
  <Cadre hauteur={190} titre="Un manomètre indique 2,0 bar en pression relative ; pression atmosphérique environ 1,0 bar.">
    <circle cx="220" cy="85" r="65" fill="#fff" stroke={MUR} strokeWidth="4" /><path d="M220,85 L262,55" stroke={COTE} strokeWidth="5" /><Texte x={220} y={125} taille={20} gras>2,0 bar</Texte><path d="M220,150 V185" stroke={MUR} strokeWidth="10" />
    <Texte x={70} y={60} taille={18} gras>relatif</Texte><Texte x={370} y={60} taille={18} gras>absolu ?</Texte><Texte x={370} y={160} taille={16}>P_atm ≈ 1,0 bar</Texte>
  </Cadre>);
const Bernoulli = () => <Ligne titre="Théorème de Bernoulli : P plus rho g z plus un demi de rho v carré est constant." texte="P + ρ·g·z + ½·ρ·v² = constante" sous="terme étudié : ½·ρ·v²" />;
const Applis = () => (
  <Cadre hauteur={120} titre="Quatre dispositifs : manomètre en U, trompe à eau, vases communicants, baromètre.">
    {[['manomètre', 'en U'], ['trompe', 'à eau'], ['vases', 'communicants'], ['baromètre', 'à mercure']].map(([a, b], i) => <g key={a}><rect x={10 + 107 * i} y="15" width="97" height="90" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={58 + 107 * i} y={55} taille={17} gras>{a}</Texte><Texte x={58 + 107 * i} y={80} taille={15}>{b}</Texte></g>)}
  </Cadre>);
const DeuxTuyaux = () => (
  <Cadre hauteur={150} titre="À débit identique, on veut diminuer les pertes de charge d’une canalisation.">
    <path d="M40,60 H400" stroke={BLEU} strokeWidth="24" /><path d="M40,46 H400 M40,74 H400" stroke={MUR} strokeWidth="3" /><Fleche x1={60} y1={25} x2={160} y2={25} c={BLEU} /><Texte x={260} y={30} taille={19} gras>même débit</Texte><Texte x={220} y={130} taille={21} gras c={COTE}>moins de pertes de charge ?</Texte>
  </Cadre>);
const EauHuile = () => (
  <Cadre hauteur={160} titre="Deux conduites de même débit volumique, l’une d’eau, l’autre d’huile moins dense.">
    {[[50, 'eau', BLEU], [110, 'huile', '#d97706']].map(([y, t, c]) => <g key={t}><path d={`M40,${y} H260`} stroke={c} strokeWidth="20" /><Fleche x1={270} y1={y} x2={320} y2={y} c={c} /><Texte x={375} y={y + 6} taille={15} gras>{t}</Texte></g>)}<Texte x={220} y={150} taille={19} gras>même débit volumique</Texte>
  </Cadre>);
const Retrecit = () => (
  <Cadre hauteur={150} titre="Une conduite qui se rétrécit ; la vitesse dans la partie étroite est à trouver.">
    <path d="M30,25 H180 L250,55 H410 V85 H250 L180,115 H30 Z" fill={EAU} stroke={MUR} strokeWidth="3" /><Fleche x1={60} y1={70} x2={130} y2={70} c={BLEU} /><Texte x={95} y={55} taille={20} gras>v₁</Texte><Texte x={330} y={76} taille={20} gras c={COTE}>v₂ ?</Texte><Texte x={220} y={143} taille={17}>fluide incompressible, régime permanent</Texte>
  </Cadre>);
const Horizontale = () => (
  <Cadre hauteur={150} titre="Conduite horizontale de diamètre constant avec pertes de charge ; évolution de la pression à trouver.">
    <path d="M30,75 H410" stroke={BLEU} strokeWidth="30" /><Fleche x1={60} y1={40} x2={150} y2={40} c={BLEU} />{[90, 220, 350].map((x, i) => <g key={x}><circle cx={x} cy="75" r="6" fill="#fff" /><Texte x={x} y={118} taille={19} gras>{`P${['₁', '₂', '₃'][i]} ?`}</Texte></g>)}<Texte x={260} y={45} taille={17}>pertes de charge</Texte>
  </Cadre>);
// boucle de régulation : « ? » sur l'élément demandé, jamais sa réponse
const Bloc = ({ x, y = 40, l = 92, t, q }) => <g><rect x={x} y={y} width={l} height="44" rx="8" fill={q ? '#fef9c3' : '#f1f5f9'} stroke={MUR} strokeWidth="2.5" /><Texte x={x + l / 2} y={y + 28} taille={q ? 22 : 15} gras c={q ? COTE : MUR}>{t}</Texte></g>;
const Boucle = ({ comp, capteur }) => (
  <Cadre hauteur={180} titre="Boucle de régulation de température d’un four : consigne, comparaison, régulateur, actionneur, four, et retour de la mesure.">
    <Fleche x1={0} y1={62} x2={42} y2={62} c={MUR} /><circle cx="57" cy="62" r="15" fill={comp ? '#fef9c3' : '#fff'} stroke={MUR} strokeWidth="2.5" /><Texte x={57} y={70} taille={22} gras c={comp ? COTE : MUR}>{comp ? '?' : '±'}</Texte>
    <Fleche x1={72} y1={62} x2={92} y2={62} c={MUR} /><Bloc x={92} l={100} t="régulateur" /><Fleche x1={192} y1={62} x2={210} y2={62} c={MUR} /><Bloc x={210} l={100} t="actionneur" /><Fleche x1={310} y1={62} x2={328} y2={62} c={MUR} /><Bloc x={328} l={62} t="four" /><Fleche x1={390} y1={62} x2={438} y2={62} c={MUR} />
    <path d="M414,62 V145 H270" fill="none" stroke={MUR} strokeWidth="2.5" /><Bloc x={170} y={123} l={100} t={capteur ? '?' : 'capteur'} q={capteur} /><path d="M170,145 H57" fill="none" stroke={MUR} strokeWidth="2.5" /><Fleche x1={57} y1={145} x2={57} y2={80} c={MUR} />
    <Texte x={5} y={35} anchor="start" taille={15} gras>consigne</Texte><Texte x={435} y={35} anchor="end" taille={15} gras>température</Texte>
  </Cadre>);
const BoucleComp = () => <Boucle comp />;
const BoucleCapteur = () => <Boucle capteur />;
const BoucleSimple = () => <Boucle />;
const axes = (x = 'temps') => <g><path d="M55,20 V170 H420" fill="none" stroke={MUR} strokeWidth="2.5" /><Texte x={420} y={192} anchor="end" taille={16} gras>{x}</Texte></g>;
const StatiqueProc = ({ q }) => (
  <Cadre hauteur={200} titre={q ? 'Caractéristique statique d’un procédé ; on change la perturbation.' : 'Une caractéristique statique : grandeur réglée en fonction de la commande.'}>
    {axes('commande (%)')}<path d="M55,150 L390,60" stroke={BLEU} strokeWidth="4" /><Texte x={65} y={20} anchor="start" taille={16} gras>grandeur réglée</Texte>{q && <Texte x={300} y={145} taille={20} gras c={COTE}>perturbation ≠ ?</Texte>}
  </Cadre>);
const Stat1 = () => <StatiqueProc />;
const Stat2 = () => <StatiqueProc q />;
const Point = () => <Ligne titre="Caractéristique statique T égale 20 plus 0,8 P." texte="T = 20 + 0,8·P" sous="T en °C · P en % · consigne à atteindre ?" />;
const TorUn = () => (
  <Cadre hauteur={160} titre="Chauffage tout ou rien à un seul seuil, 60 degrés.">
    <path d="M40,40 H400" stroke={COTE} strokeDasharray="8 6" strokeWidth="3" /><Texte x={220} y={28} taille={19} gras c={COTE}>seuil unique : 60 °C</Texte><Texte x={220} y={90} taille={20}>T &lt; 60 °C : chauffage allumé</Texte><Texte x={220} y={125} taille={20}>sinon : éteint</Texte>
  </Cadre>);
const TorEtat = () => (
  <Cadre hauteur={180} titre="Deux seuils 58 et 62 degrés ; la température vaut 60 degrés et monte depuis 55.">
    {[[40, '62 °C : on éteint'], [130, '58 °C : on allume']].map(([y, t]) => <g key={t}><path d={`M40,${y} H300`} stroke={COTE} strokeDasharray="8 6" strokeWidth="2.5" /><Texte x={310} y={y + 6} anchor="start" taille={16} gras>{t}</Texte></g>)}<path d="M50,165 L200,85" stroke={BLEU} strokeWidth="4" /><circle cx="200" cy="85" r="8" fill={BLEU} /><Texte x={205} y={76} anchor="start" taille={18} gras>60 °C, ça monte</Texte>
  </Cadre>);
const Criteres = () => <Ligne titre="Une boucle de régulation : ses critères de performance sont à citer." texte="performance d’une boucle" sous="3 critères ?" />;
const Echelon40 = () => (
  <Cadre hauteur={200} titre="Après un échelon de consigne, la grandeur réglée atteint sa valeur finale au bout de 40 secondes.">
    {axes()}<path d="M55,170 C110,70 160,62 410,60" fill="none" stroke={BLEU} strokeWidth="4" /><path d="M55,60 H420" stroke={GRIS} strokeDasharray="7 5" /><path d="M250,60 V170" stroke={COTE} strokeDasharray="5 5" strokeWidth="2.5" /><Texte x={250} y={192} taille={18} gras c={COTE}>40 s</Texte>
  </Cadre>);
const Diverge = () => (
  <Cadre hauteur={200} titre="Après une perturbation, la grandeur oscille autour de la consigne avec des amplitudes croissantes.">
    {axes()}<path d="M55,95 H420" stroke={COTE} strokeDasharray="7 5" strokeWidth="2.5" /><path d={Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${55 + i * 3.6},${(95 - (8 + i * 0.68) * Math.sin(i / 100 * 9 * Math.PI)).toFixed(1)}`).join('')} fill="none" stroke={BLEU} strokeWidth="3.5" /><Texte x={420} y={25} anchor="end" taille={16} gras c={COTE}>consigne</Texte>
  </Cadre>);
const Tau = () => <Ligne titre="Procédé du premier ordre de constante de temps 12 secondes." texte="premier ordre : τ = 12 s" sous="temps de réponse à 5 % ?" />;
const V95 = () => (
  <Cadre hauteur={200} titre="Échelon de 20 à 70 degrés ; on cherche la température correspondant à 95 % de la variation.">
    {axes()}<path d="M55,160 C110,70 170,52 410,48" fill="none" stroke={BLEU} strokeWidth="4" /><path d="M55,48 H420 M55,160 H120" stroke={GRIS} strokeDasharray="7 5" /><Texte x={48} y={52} anchor="end" taille={16} gras>70</Texte><Texte x={48} y={165} anchor="end" taille={16} gras>20</Texte><Texte x={300} y={90} taille={20} gras c={COTE}>à 95 % : T = ?</Texte>
  </Cadre>);
const ContinueTor = () => <Ligne titre="On remplace une régulation tout ou rien par une régulation continue à correcteur proportionnel intégral." texte="tout ou rien → correcteur PI" sous="qu’apporte-t-il ?" />;
const EcartP = () => <Ligne titre="Consigne 80 degrés, correcteur P, puissance 60 %, four T égale 20 plus 0,8 P." texte="consigne 80 °C · P = 60 %" sous="four : T = 20 + 0,8·P (T en °C)" />;
const GainP = () => <Ligne titre="On augmente le gain d’un correcteur proportionnel." texte="correcteur P : gain ↗" sous="écart statique ?" />;
const GainGrand = () => <Ligne titre="Un gain proportionnel très grand." texte="gain très grand" sous="pourquoi l’éviter ?" />;
const Pi = () => <Ligne titre="Influence d’un correcteur proportionnel intégral sur l’écart statique." texte="correcteur PI" sous="écart statique ?" />;
const PiMem = () => <Ligne titre="En régime permanent avec un correcteur PI, l’écart est nul et la commande non nulle." texte="écart = 0 · commande ≠ 0" sous="correcteur PI, régime permanent" />;

export const DESSINS_PROCEDE = {
  'pr-qm': Qm, 'pr-force': Force, 'pr-manometre': Mano, 'pr-bernoulli': Bernoulli, 'pr-applis': Applis, 'pr-tuyaux': DeuxTuyaux, 'pr-pompe': PompeRole, 'pr-phyd': Phyd,
  'pr-rendement': Rdt, 'pr-pabs': Pabs, 'pr-eau-huile': EauHuile, 'pr-retrecit': Retrecit, 'pr-horizontale': Horizontale,
  'pr-comparateur': BoucleComp, 'pr-capteur': BoucleCapteur, 'pr-boucle': BoucleSimple, 'pr-statique': Stat1, 'pr-statique-pert': Stat2, 'pr-point': Point,
  'pr-tor-un': TorUn, 'pr-tor-etat': TorEtat, 'pr-criteres': Criteres, 'pr-echelon40': Echelon40, 'pr-diverge': Diverge, 'pr-tau': Tau, 'pr-v95': V95,
  'pr-continue': ContinueTor, 'pr-ecart-p': EcartP, 'pr-gain': GainP, 'pr-gain-grand': GainGrand, 'pr-pi': Pi, 'pr-pi-memoire': PiMem,
};
