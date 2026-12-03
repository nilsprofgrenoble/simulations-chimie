/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 8ᵉ série (lot 17 : chapitres encore sans schéma ; règles : voir DirectFigures.jsx).
//  Rôle : faire comprendre la consigne (montrer l'objet, le montage, l'hypothèse), jamais donner la réponse.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, COTE, GRIS, EAU, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#2563eb', ROUGE = '#dc2626', VERRE = '#e0f2fe';

// ── Loi uniforme sur l'intervalle de tolérance d'une pipette ─────────────────
function LoiUniformePipette() {
  return (
    <Cadre hauteur={230} titre="Hypothèse de la loi uniforme pour une pipette jaugée de tolérance plus ou moins 0,030 millilitre : toutes les valeurs du volume réellement délivré entre V moins a et V plus a sont également probables, aucune en dehors. La densité de probabilité est donc un rectangle de largeur 2a. L’incertitude-type u est inconnue.">
      <line x1="40" y1="170" x2="420" y2="170" stroke={MUR} strokeWidth="3" /><Texte x={420} y={160} anchor="end" c={GRIS} taille={12}>volume délivré</Texte>
      <rect x="120" y="70" width="200" height="100" fill="#dbeafe" stroke={BLEU} strokeWidth="3" />
      <line x1="220" y1="62" x2="220" y2="176" stroke={GRIS} strokeWidth="2" strokeDasharray="5 4" />
      <Texte x={120} y={190} gras taille={13}>V − a</Texte><Texte x={220} y={190} gras taille={13}>V</Texte><Texte x={320} y={190} gras taille={13}>V + a</Texte>
      <Fleche x1={222} y1={124} x2={318} y2={124} double l={6} /><Texte x={270} y={116} gras c={COTE} taille={13}>a = 0,030 mL</Texte>
      <Texte x={220} y={52} gras c={BLEU} taille={13}>loi uniforme : toutes les valeurs également probables</Texte>
      <Texte x={220} y={218} gras c={COTE} taille={13}>incertitude-type u = ?</Texte>
    </Cadre>);
}

// ── Cible : valeurs regroupées mais décalées de la référence ────────────────
function CibleBiais() {
  const pts = [[268, 84], [276, 92], [262, 96], [281, 80], [270, 100], [285, 94], [258, 86], [274, 76]];
  return (
    <Cadre hauteur={230} titre="Représentation des résultats sur une cible : le centre est la valeur de référence. Les huit résultats sont très proches les uns des autres, mais tous regroupés loin du centre, en haut à droite.">
      {[90, 66, 42, 18].map((r, k) => <circle key={r} cx="220" cy="120" r={r} fill={k % 2 ? '#fff' : '#f1f5f9'} stroke="#94a3b8" strokeWidth="2" />)}
      <circle cx="220" cy="120" r="5" fill={MUR} />
      {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="5" fill={BLEU} stroke="#fff" strokeWidth="1.5" />)}
      <path d="M214,126 L150,196" stroke={GRIS} strokeWidth="1.5" /><Texte x={150} y={212} c={GRIS} taille={12}>valeur de référence (centre)</Texte>
      <Texte x={360} y={70} anchor="start" gras c={BLEU} taille={12}>résultats</Texte><path d="M358,72 L292,86" stroke={BLEU} strokeWidth="1.5" />
    </Cadre>);
}

// ── Écart normalisé : résultat, incertitude-type, référence ─────────────────
function EcartNormalise() {
  const X = c => 50 + (c - 9.6) * 300;
  return (
    <Cadre hauteur={200} titre="Axe des concentrations en millimoles par litre. La valeur de référence 10,0 est repérée ; le résultat 10,4 est repéré avec une barre d’incertitude-type de plus ou moins 0,25. L’écart normalisé est inconnu.">
      <line x1="40" y1="120" x2="420" y2="120" stroke={MUR} strokeWidth="3" />
      {[9.6, 9.8, 10.0, 10.2, 10.4, 10.6, 10.8].map(c => <g key={c}><line x1={X(c)} y1="116" x2={X(c)} y2="124" stroke={MUR} strokeWidth="2" /><Texte x={X(c)} y={142} c={GRIS} taille={12}>{c.toFixed(1).replace('.', ',')}</Texte></g>)}
      <Texte x={420} y={164} anchor="end" c={GRIS} taille={12}>c (mmol·L⁻¹)</Texte>
      <line x1={X(10)} y1="70" x2={X(10)} y2="120" stroke="#15803d" strokeWidth="3" /><Texte x={X(10)} y={60} gras c="#15803d" taille={13}>c_ref = 10,0</Texte>
      <line x1={X(10.15)} y1="96" x2={X(10.65)} y2="96" stroke={BLEU} strokeWidth="3" /><line x1={X(10.15)} y1="88" x2={X(10.15)} y2="104" stroke={BLEU} strokeWidth="3" /><line x1={X(10.65)} y1="88" x2={X(10.65)} y2="104" stroke={BLEU} strokeWidth="3" />
      <circle cx={X(10.4)} cy="96" r="6" fill={BLEU} /><Texte x={X(10.4)} y={78} gras c={BLEU} taille={13}>c = 10,4 ; u = 0,25</Texte>
      <Texte x={220} y={190} gras c={COTE} taille={13}>écart normalisé = ?</Texte>
    </Cadre>);
}

// ── Mélange de deux solutions ────────────────────────────────────────────────
const Becher = ({ x, y, w, h, niveau, fond = EAU }) => <g><rect x={x + 2} y={y + h * (1 - niveau)} width={w - 4} height={h * niveau - 2} fill={fond} /><path d={`M${x},${y} L${x},${y + h} L${x + w},${y + h} L${x + w},${y}`} fill="none" stroke={MUR} strokeWidth="3" strokeLinejoin="round" /></g>;
function MelangeBaSO4() {
  return (
    <Cadre hauteur={240} titre="On verse ensemble 50,0 millilitres de chlorure de baryum à 4,0 millimoles par litre et 50,0 millilitres de sulfate de sodium à 2,0 millimoles par litre. Le mélange a un volume de 100,0 millilitres ; la concentration en ions baryum juste après le mélange est inconnue.">
      <Becher x={20} y={70} w={90} h={100} niveau={0.5} /><Texte x={65} y={192} gras taille={12}>BaCl₂ 4,0 mmol·L⁻¹</Texte><Texte x={65} y={210} taille={12}>50,0 mL</Texte>
      <Texte x={130} y={125} gras taille={22}>+</Texte>
      <Becher x={150} y={70} w={90} h={100} niveau={0.5} fond="#dcfce7" /><Texte x={195} y={192} gras taille={12}>Na₂SO₄ 2,0 mmol·L⁻¹</Texte><Texte x={195} y={210} taille={12}>50,0 mL</Texte>
      <Fleche x1={252} y1={120} x2={292} y2={120} c={COTE} />
      <Becher x={304} y={40} w={110} h={130} niveau={0.77} fond="#e0f2fe" /><Texte x={359} y={192} gras taille={12}>mélange : 100,0 mL</Texte><Texte x={359} y={212} gras c={COTE} taille={13}>[Ba²⁺] = ?</Texte>
    </Cadre>);
}

// ── Notation d'un noyau ᴬ_Z X ───────────────────────────────────────────────
function NotationNoyau({ A, Z, X, nom }) {
  return (
    <Cadre hauteur={210} titre={`Notation du noyau de ${nom} : le symbole ${X} porte en haut à gauche le nombre de nucléons A = ${A} et en bas à gauche le numéro atomique Z = ${Z}. Le nombre de neutrons N est inconnu.`}>
      <Texte x={200} y={128} gras taille={72}>{X}</Texte>
      <Texte x={X.length === 1 ? 172 : 150} y={84} gras taille={30} c={BLEU} anchor="end">{A}</Texte><Texte x={X.length === 1 ? 172 : 150} y={142} gras taille={30} c={COTE} anchor="end">{Z}</Texte>
      <path d="M110,76 L60,52" stroke={BLEU} strokeWidth="2" /><Texte x={14} y={44} anchor="start" gras c={BLEU} taille={13}>nombre de nucléons A</Texte>
      <path d="M110,138 L60,168" stroke={COTE} strokeWidth="2" /><Texte x={14} y={184} anchor="start" gras c={COTE} taille={13}>numéro atomique Z</Texte>
      <Texte x={300} y={104} anchor="start" gras taille={14}>noyau de {nom}</Texte><Texte x={300} y={130} anchor="start" gras c={COTE} taille={14}>neutrons N = ?</Texte>
    </Cadre>);
}
const NoyauNa23 = () => <NotationNoyau A={23} Z={11} X="Na" nom="sodium" />;
const NoyauC14 = () => <NotationNoyau A={14} Z={6} X="C" nom="carbone 14" />;

// ── Deux noyaux de carbone : protons et neutrons ────────────────────────────
function Noyau({ cx, cy, p, n }) {
  // boules disposées en spirale ; protons et neutrons alternés tant qu'il en reste des deux sortes
  const tot = p + n, boules = []; let np = 0, nn = 0;
  for (let k = 0; k < tot; k++) {
    const pr = np < p && (k % 2 === 0 || nn >= n); if (pr) np++; else nn++;
    const a = k * 2.4, r = 9 * Math.sqrt(k + 0.5); boules.push([cx + r * Math.cos(a), cy + r * Math.sin(a), pr]);
  }
  return <g>{boules.map(([x, y, pr], k) => <circle key={k} cx={x} cy={y} r="9" fill={pr ? ROUGE : '#94a3b8'} stroke="#fff" strokeWidth="1.5" />)}</g>;
}
function IsotopesCarbone() {
  return (
    <Cadre hauteur={230} titre="Deux noyaux dessinés boule par boule : à gauche le carbone 12, avec 6 protons et 6 neutrons ; à droite le carbone 14, avec 6 protons et 8 neutrons. Les protons sont en rouge, les neutrons en gris.">
      <Noyau cx={120} cy={100} p={6} n={6} /><Noyau cx={320} cy={100} p={6} n={8} />
      <Texte x={120} y={176} gras taille={15}>carbone 12</Texte><Texte x={120} y={196} taille={13}>¹²₆C</Texte>
      <Texte x={320} y={176} gras taille={15}>carbone 14</Texte><Texte x={320} y={196} taille={13}>¹⁴₆C</Texte>
      <circle cx="150" cy="220" r="6" fill={ROUGE} /><Texte x={160} y={224} anchor="start" taille={12}>proton</Texte><circle cx="240" cy="220" r="6" fill="#94a3b8" /><Texte x={250} y={224} anchor="start" taille={12}>neutron</Texte>
    </Cadre>);
}

// ── Chaînes énergétiques ─────────────────────────────────────────────────────
const Boite = ({ x, y, w = 100, h = 50, texte, sous }) => <g><rect x={x} y={y} width={w} height={h} rx="10" fill="#f1f5f9" stroke={MUR} strokeWidth="2.5" /><Texte x={x + w / 2} y={y + (sous ? 22 : 30)} gras taille={14}>{texte}</Texte>{sous && <Texte x={x + w / 2} y={y + 40} c={COTE} gras taille={13}>{sous}</Texte>}</g>;
function ChaineMoteur() {
  return (
    <Cadre hauteur={220} titre="Chaîne énergétique d’un moteur : il reçoit une puissance électrique de 250 watts et fournit une puissance mécanique utile de 200 watts ; le reste est dissipé par transfert thermique. Le rendement est inconnu.">
      <Boite x={170} y={70} w={110} h={56} texte="moteur" sous="η = ?" />
      <Fleche x1={30} y1={98} x2={166} y2={98} c={BLEU} /><Texte x={96} y={88} gras c={BLEU} taille={12}>électrique</Texte><Texte x={96} y={118} gras c={BLEU} taille={13}>250 W</Texte>
      <Fleche x1={284} y1={98} x2={420} y2={98} c="#15803d" /><Texte x={352} y={88} gras c="#15803d" taille={12}>mécanique utile</Texte><Texte x={352} y={118} gras c="#15803d" taille={13}>200 W</Texte>
      <Fleche x1={225} y1={130} x2={225} y2={186} c={ROUGE} /><Texte x={235} y={176} anchor="start" gras c={ROUGE} taille={12}>thermique (dissipée)</Texte>
    </Cadre>);
}
function ChaineDeux() {
  return (
    <Cadre hauteur={200} titre="Chaîne énergétique de deux convertisseurs en série : le premier a un rendement de 0,90, le second de 0,80. Chacun dissipe une partie de l’énergie. Le rendement de la chaîne est inconnu.">
      <Fleche x1={16} y1={90} x2={80} y2={90} c={BLEU} /><Texte x={52} y={78} c={BLEU} taille={12} gras>entrée</Texte>
      <Boite x={84} y={62} w={124} h={56} texte="convertisseur 1" sous="η₁ = 0,90" />
      <Fleche x1={210} y1={90} x2={240} y2={90} c={BLEU} />
      <Boite x={242} y={62} w={124} h={56} texte="convertisseur 2" sous="η₂ = 0,80" />
      <Fleche x1={368} y1={90} x2={432} y2={90} c="#15803d" /><Texte x={396} y={78} c="#15803d" taille={12} gras>utile</Texte>
      <Fleche x1={145} y1={122} x2={145} y2={160} c={ROUGE} l={7} /><Fleche x1={305} y1={122} x2={305} y2={160} c={ROUGE} l={7} /><Texte x={225} y={176} c={ROUGE} taille={12}>dissipée</Texte>
      <Texte x={225} y={44} gras c={COTE} taille={14}>rendement de la chaîne : ?</Texte>
    </Cadre>);
}
function Convertisseur85() {
  return (
    <Cadre hauteur={210} titre="Un convertisseur de rendement 85 % reçoit une énergie de 2,0 kilojoules ; il fournit une énergie utile et dissipe le reste. L’énergie dissipée est inconnue.">
      <Boite x={165} y={64} w={120} h={56} texte="convertisseur" sous="η = 85 %" />
      <Fleche x1={30} y1={92} x2={161} y2={92} c={BLEU} /><Texte x={96} y={82} gras c={BLEU} taille={12}>reçue</Texte><Texte x={96} y={112} gras c={BLEU} taille={13}>2,0 kJ</Texte>
      <Fleche x1={289} y1={92} x2={420} y2={92} c="#15803d" /><Texte x={354} y={82} gras c="#15803d" taille={12}>utile</Texte>
      <Fleche x1={225} y1={124} x2={225} y2={178} c={ROUGE} /><Texte x={235} y={170} anchor="start" gras c={ROUGE} taille={13}>dissipée : ?</Texte>
    </Cadre>);
}

// ── Gaz qui se détend et pousse un piston ───────────────────────────────────
function GazDetente() {
  const pts = [[70, 90], [110, 130], [150, 80], [95, 150], [180, 140], [130, 105], [200, 95], [60, 140]];
  return (
    <Cadre hauteur={220} titre="Un gaz enfermé dans un cylindre se détend : il pousse le piston, qui se déplace vers la droite. Le système étudié est le gaz. Le signe du travail reçu par le gaz est inconnu.">
      <path d="M40,50 L340,50 M40,180 L340,180 M40,50 L40,180" fill="none" stroke={MUR} strokeWidth="4" />
      <rect x="42" y="52" width="196" height="126" fill="#fef3c7" /><rect x="238" y="52" width="22" height="126" fill="#94a3b8" stroke={MUR} strokeWidth="2.5" /><rect x="260" y="106" width="110" height="18" fill="#94a3b8" stroke={MUR} strokeWidth="2" />
      {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="5" fill="#d97706" />)}
      <Texte x={140} y={44} gras taille={13}>gaz (système)</Texte>
      <Fleche x1={280} y1={150} x2={330} y2={150} c={COTE} /><Texte x={305} y={170} gras c={COTE} taille={12}>le piston avance</Texte>
      <Texte x={220} y={208} gras c={COTE} taille={13}>travail W reçu par le gaz : signe ?</Texte>
    </Cadre>);
}

// ── Étalonnage : échantillon au-delà du plus concentré des étalons ───────────
function EtalonnageHorsGamme({ valeurs }) {
  const X = c => 70 + c * 60, Y = a => 200 - a * 55;
  return (
    <Cadre hauteur={240} titre={valeurs ? 'Droite d’étalonnage absorbance en fonction de la concentration, établie avec des étalons dont l’absorbance ne dépasse pas 1. La solution inconnue donne une absorbance de 2,8, au-dessus de tous les étalons.' : 'Droite d’étalonnage absorbance en fonction de la concentration, tracée à partir de cinq étalons. L’absorbance de l’échantillon, en pointillés, est plus grande que celle du plus concentré des étalons.'}>
      <line x1="70" y1="200" x2="420" y2="200" stroke={MUR} strokeWidth="3" /><line x1="70" y1="200" x2="70" y2="24" stroke={MUR} strokeWidth="3" />
      <Texte x={420} y={222} anchor="end" c={GRIS} taille={13}>concentration</Texte><Texte x={76} y={22} anchor="start" c={GRIS} taille={13}>A</Texte>
      <line x1={X(0)} y1={Y(0)} x2={X(1.8)} y2={Y(1.8 * 0.55)} stroke={BLEU} strokeWidth="3" />
      {[0.4, 0.75, 1.1, 1.45, 1.8].map(c => <circle key={c} cx={X(c)} cy={Y(c * 0.55)} r="5.5" fill={BLEU} stroke="#fff" strokeWidth="1.5" />)}
      <Texte x={X(1.1)} y={Y(1.3)} c={BLEU} gras taille={12}>étalons</Texte>
      <line x1="70" y1={Y(2.8)} x2="410" y2={Y(2.8)} stroke={COTE} strokeWidth="2.5" strokeDasharray="7 5" />
      <Texte x={408} y={Y(2.8) - 8} anchor="end" gras c={COTE} taille={13}>échantillon{valeurs ? ' : A = 2,8' : ''}</Texte>
      {valeurs && <><line x1="64" y1={Y(1)} x2="76" y2={Y(1)} stroke={MUR} strokeWidth="2" /><Texte x={60} y={Y(1) + 5} anchor="end" taille={12}>1</Texte><Texte x={60} y={Y(2.8) + 5} anchor="end" taille={12} c={COTE}>2,8</Texte></>}
    </Cadre>);
}
const HorsGamme = () => <EtalonnageHorsGamme />;
const HorsGamme28 = () => <EtalonnageHorsGamme valeurs />;

// ── Fiole jaugée ─────────────────────────────────────────────────────────────
function Fiole({ x, y, s = 1, niveau = true }) {
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-12,0 L-12,70 Q-60,92 -60,135 Q-60,175 0,175 Q60,175 60,135 Q60,92 12,70 L12,0" fill={VERRE} stroke={MUR} strokeWidth="3" />
    {niveau && <path d="M-11,30 L-11,70 Q-58,92 -58,135 Q-58,173 0,173 Q58,173 58,135 Q58,92 11,70 L11,30 Z" fill={EAU} />}
    <line x1="-16" y1="30" x2="16" y2="30" stroke={COTE} strokeWidth="2.5" /><rect x="-14" y="-10" width="28" height="12" rx="3" fill={MUR} />
  </g>;
}
function Fiole250() {
  return (
    <Cadre hauteur={240} titre="Une fiole jaugée de 250 millilitres, remplie jusqu’au trait de jauge, contient 0,10 mole de soluté dissous. La concentration est inconnue.">
      <Fiole x={160} y={36} />
      <Texte x={190} y={70} anchor="start" gras c={COTE} taille={12}>trait de jauge</Texte>
      <Texte x={160} y={182} gras taille={14}>250 mL</Texte>
      <Texte x={260} y={140} anchor="start" taille={13}>soluté : 0,10 mol</Texte><Texte x={260} y={166} anchor="start" gras c={COTE} taille={14}>C = ?</Texte>
    </Cadre>);
}
function DilutionMereFille() {
  return (
    <Cadre hauteur={250} titre="Dilution : on prélève un volume V1 inconnu de solution mère à 1,0 mole par litre avec une pipette jaugée, on le verse dans une fiole jaugée de 100 millilitres et on complète avec de l’eau. La solution fille a une concentration de 0,10 mole par litre.">
      <Becher x={30} y={110} w={90} h={90} niveau={0.7} fond="#bfdbfe" /><Texte x={75} y={222} gras taille={12}>solution mère</Texte><Texte x={75} y={240} taille={12}>1,0 mol·L⁻¹</Texte>
      <path d="M150,30 L150,150 Q150,164 156,170 L156,186" fill="none" stroke={MUR} strokeWidth="3" /><ellipse cx="150" cy="90" rx="9" ry="22" fill={VERRE} stroke={MUR} strokeWidth="2.5" />
      <Texte x={166} y={84} anchor="start" gras taille={12}>pipette jaugée</Texte><Texte x={166} y={104} anchor="start" gras c={COTE} taille={13}>V₁ = ?</Texte>
      <Fleche x1={240} y1={150} x2={280} y2={150} c={COTE} />
      <Fiole x={350} y={40} s={0.9} /><Texte x={350} y={222} gras taille={12}>solution fille : 100 mL</Texte><Texte x={350} y={240} taille={12}>0,10 mol·L⁻¹</Texte>
    </Cadre>);
}

// ── Montage de titrage ───────────────────────────────────────────────────────
function MontageTitrage({ burette, becher, ve }) {
  return (
    <Cadre hauteur={270} titre={`Montage de titrage : une burette graduée contient la solution titrante (${burette}) ; elle coule goutte à goutte dans un bécher posé sur un agitateur magnétique, qui contient la solution titrée (${becher}).${ve ? ` Le volume versé à l’équivalence vaut ${ve}.` : ''}`}>
      <line x1="80" y1="20" x2="80" y2="250" stroke={GRIS} strokeWidth="5" /><rect x="40" y="244" width="120" height="10" fill={GRIS} /><line x1="80" y1="60" x2="200" y2="60" stroke={GRIS} strokeWidth="4" />
      <rect x="192" y="20" width="18" height="150" fill="#fef9c3" stroke={MUR} strokeWidth="2.5" />
      {Array.from({ length: 9 }, (_, k) => <line key={k} x1="192" y1={36 + k * 15} x2={k % 2 ? 200 : 204} y2={36 + k * 15} stroke={MUR} strokeWidth="1.5" />)}
      <path d="M201,170 L201,186" stroke={MUR} strokeWidth="3" /><rect x="194" y="172" width="14" height="5" fill={MUR} />
      <Texte x={220} y={44} anchor="start" gras taille={13}>burette : solution titrante</Texte><Texte x={220} y={62} anchor="start" taille={12}>{burette}</Texte>
      {ve && <Texte x={220} y={84} anchor="start" gras c={COTE} taille={13}>{ve}</Texte>}
      <Becher x={160} y={192} w={82} h={44} niveau={0.7} fond="#fde68a" />
      <rect x="140" y="236" width="122" height="16" rx="4" fill="#cbd5e1" stroke={MUR} strokeWidth="2" /><rect x="190" y="225" width="22" height="5" rx="2" fill={MUR} />
      <Texte x={262} y={206} anchor="start" gras taille={13}>bécher : solution titrée</Texte><Texte x={262} y={224} anchor="start" taille={12}>{becher}</Texte>
      <Texte x={270} y={262} anchor="start" c={GRIS} taille={11}>agitateur magnétique</Texte>
    </Cadre>);
}
const TitrageGenerique = () => <MontageTitrage burette="réactif titrant" becher="réactif titré" />;
const TitrageDiiode = () => <MontageTitrage burette="thiosulfate à 0,100 mol·L⁻¹" becher="10,0 mL de diiode" ve="V_E = 8,0 mL" />;

// ── Alcène + HBr (formule semi-développée) ───────────────────────────────────
function AlceneHbr() {
  return (
    <Cadre hauteur={180} titre="Le 2-méthylbut-2-ène, écrit en formule semi-développée : CH3, puis un carbone qui porte un groupe méthyle et une double liaison vers CH, puis CH3. On lui ajoute du bromure d’hydrogène HBr. Le produit n’est pas représenté.">
      <Texte x={150} y={56} gras taille={20}>CH₃</Texte><line x1="150" y1="64" x2="150" y2="90" stroke={MUR} strokeWidth="2.5" />
      <Texte x={138} y={112} gras taille={20} anchor="end">CH₃ –</Texte><Texte x={150} y={112} gras taille={20}>C</Texte><Texte x={162} y={112} gras taille={20} anchor="start">= CH – CH₃</Texte>
      <Texte x={330} y={112} gras taille={20}>+ HBr</Texte>
      <Texte x={150} y={160} c={GRIS} taille={13}>2-méthylbut-2-ène</Texte><Texte x={330} y={160} c={COTE} gras taille={13}>produit majoritaire ?</Texte>
    </Cadre>);
}

export const DESSINS_8 = {
  'loi-uniforme-pipette': LoiUniformePipette, 'cible-biais': CibleBiais, 'ecart-normalise': EcartNormalise, 'melange-ba-so4': MelangeBaSO4,
  'noyau-na23': NoyauNa23, 'noyau-c14': NoyauC14, 'isotopes-carbone': IsotopesCarbone,
  'chaine-moteur': ChaineMoteur, 'chaine-deux': ChaineDeux, 'convertisseur-85': Convertisseur85, 'gaz-detente': GazDetente,
  'etalonnage-hors-gamme': HorsGamme, 'etalonnage-hors-gamme-28': HorsGamme28, 'fiole-250': Fiole250, 'dilution-mere-fille': DilutionMereFille,
  'titrage-montage': TitrageGenerique, 'titrage-diiode': TitrageDiiode, 'alcene-hbr': AlceneHbr,
};
