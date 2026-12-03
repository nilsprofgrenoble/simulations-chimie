/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 6ᵉ série (lot 15 : montages et dispositifs ; règles : voir DirectFigures.jsx).
//  Rôle : faire comprendre la consigne (montrer l'objet ou le montage), jamais donner la réponse.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, COTE, GRIS, EAU, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#2563eb', ROUGE = '#dc2626', VERRE = '#e0f2fe';

// ── Montage de distillation simple (embouts du réfrigérant sans sens indiqué) ──
function MontageDistillation() {
  const S = [112, 84], D = [220, 88], u = [0.928, 0.371], n = [0.371, -0.928];
  const P = t => [S[0] + t * D[0], S[1] + t * D[1]], E = P(1);
  const emb = (t, sgn) => { const p = P(t); return [[p[0] + sgn * 13 * n[0], p[1] + sgn * 13 * n[1]], [p[0] + sgn * 36 * n[0], p[1] + sgn * 36 * n[1]]]; };
  const [a1, b1] = emb(0.2, 1), [a2, b2] = emb(0.82, -1);
  return (
    <Cadre hauteur={270} titre="Montage de distillation simple : un ballon chauffé par un chauffe-ballon, surmonté d’une tête de distillation avec un thermomètre, puis un réfrigérant droit incliné qui descend vers un erlenmeyer recueillant le distillat. Le réfrigérant porte deux embouts pour l’eau : l’embout 1 en haut, l’embout 2 en bas. Aucun sens de circulation de l’eau n’est indiqué.">
      <rect x="40" y="214" width="104" height="40" rx="10" fill="#fca5a5" stroke={MUR} strokeWidth="2.5" /><Texte x={92} y={239} taille={12}>chauffe-ballon</Texte>
      <circle cx="92" cy="180" r="32" fill={VERRE} stroke={MUR} strokeWidth="3" /><path d="M64,195 A32,32 0 0 0 120,195 Z" fill={EAU} />
      <path d="M86,150 L86,92 M98,150 L98,92" stroke={MUR} strokeWidth="3" /><path d="M86,92 L86,74 L98,74 L98,92" fill="none" stroke={MUR} strokeWidth="3" />
      <line x1="92" y1="30" x2="92" y2="86" stroke={GRIS} strokeWidth="3" /><circle cx="92" cy="88" r="4" fill={ROUGE} /><Texte x={100} y={36} anchor="start" taille={12} c={GRIS}>thermomètre</Texte>
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke="#bae6fd" strokeWidth="26" strokeLinecap="round" />
      <line x1={98} y1={80} x2={E[0] + 12 * u[0]} y2={E[1] + 12 * u[1]} stroke={MUR} strokeWidth="7" strokeLinecap="round" /><line x1={98} y1={80} x2={E[0] + 12 * u[0]} y2={E[1] + 12 * u[1]} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      {[[a1, b1], [a2, b2]].map(([a, b], k) => <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={MUR} strokeWidth="6" strokeLinecap="round" />)}
      <Texte x={b1[0] + 8} y={b1[1] - 4} anchor="start" gras c={COTE} taille={13}>embout 1 (haut)</Texte>
      <Texte x={b2[0] - 6} y={b2[1] + 16} anchor="end" gras c={COTE} taille={13}>embout 2 (bas)</Texte>
      <Texte x={P(0.55)[0] + 20} y={P(0.55)[1] - 22} taille={12} c={GRIS}>réfrigérant</Texte>
      <path d={`M${E[0] + 12 * u[0]},${E[1] + 12 * u[1]} L${E[0] + 18},${E[1] + 34}`} stroke={MUR} strokeWidth="5" strokeLinecap="round" />
      <path d="M350,214 L340,254 L398,254 L388,214 Z" fill={VERRE} stroke={MUR} strokeWidth="3" strokeLinejoin="round" /><rect x="356" y="204" width="26" height="12" fill={VERRE} stroke={MUR} strokeWidth="2.5" />
      <Texte x={369} y={270} taille={12} c={GRIS}>distillat</Texte><Texte x={52} y={184} anchor="end" taille={12} c={GRIS}>ballon</Texte>
    </Cadre>);
}

// ── Réseau de diffraction : faisceau incident, ordres 0 et ±1 ─────────────────
function Reseau({ titre, gauche, ordre1, bas }) {
  const th = 22 * Math.PI / 180, L = 200;
  return (
    <Cadre hauteur={240} titre={titre}>
      <rect x="18" y="104" width="34" height="32" rx="6" fill="#fef9c3" stroke={MUR} strokeWidth="2.5" />
      {[-8, 0, 8].map(dy => <line key={dy} x1="56" y1={120 + dy} x2="196" y2={120 + dy} stroke="#f59e0b" strokeWidth="2.5" />)}
      <line x1="200" y1="58" x2="200" y2="182" stroke={MUR} strokeWidth="4" />
      {Array.from({ length: 13 }, (_, k) => <line key={k} x1="196" y1={62 + k * 9.5} x2="204" y2={62 + k * 9.5} stroke={MUR} strokeWidth="1.5" />)}
      <Texte x={200} y={50} gras taille={13}>réseau</Texte>
      <line x1="200" y1="120" x2={200 + L} y2="120" stroke="#f59e0b" strokeWidth="2.5" />
      {[1, -1].map(s => <line key={s} x1="200" y1="120" x2={200 + L * Math.cos(th)} y2={120 - s * L * Math.sin(th)} stroke="#f59e0b" strokeWidth="2.5" />)}
      <line x1="410" y1="30" x2="410" y2="210" stroke={GRIS} strokeWidth="4" /><Texte x={410} y={226} c={GRIS} taille={12}>écran</Texte>
      <path d={`M260,120 A60,60 0 0 0 ${200 + 60 * Math.cos(th)},${120 - 60 * Math.sin(th)}`} fill="none" stroke={COTE} strokeWidth="2.5" /><Texte x={272} y={108} gras c={COTE} taille={14}>θ</Texte>
      <Texte x={392} y={136} anchor="end" taille={12} c={GRIS}>ordre 0</Texte>
      <Texte x={392} y={120 - L * Math.sin(th) - 8} anchor="end" gras taille={13} c={COTE}>{ordre1}</Texte>
      <Texte x={392} y={120 + L * Math.sin(th) + 18} anchor="end" taille={12} c={GRIS}>ordre −1</Texte>
      <Texte x={16} y={94} anchor="start" taille={12} c={GRIS}>{gauche}</Texte>
      {bas && <Texte x={110} y={160} taille={13} gras>{bas}</Texte>}
    </Cadre>);
}
const ReseauBlanche = () => <Reseau gauche="lumière blanche" ordre1="ordre 1 : spectre ?" titre="Un faisceau de lumière blanche éclaire un réseau. Derrière le réseau, sur un écran, on observe l’ordre 0 dans l’axe et, de part et d’autre, les ordres 1 et −1 déviés d’un angle θ. Les couleurs du spectre d’ordre 1 ne sont pas représentées." />;
const Reseau600 = () => <Reseau gauche="λ = 600 nm" ordre1="ordre 1" bas="300 traits par mm ; θ = ?" titre="Un faisceau de lumière de longueur d’onde 600 nanomètres éclaire un réseau de 300 traits par millimètre. L’ordre 1 est dévié d’un angle θ inconnu." />;

// ── Échographie : sonde, aller-retour de l'impulsion ─────────────────────────
function Echo({ dt }) {
  return (
    <Cadre hauteur={240} titre={`Une sonde d’échographie posée sur la peau émet une impulsion ultrasonore qui descend dans un tissu (célérité 1 540 mètres par seconde), se réfléchit sur une interface à la profondeur d inconnue, puis remonte jusqu’à la sonde. L’écho revient ${dt} microsecondes après l’émission.`}>
      <rect x="30" y="70" width="380" height="160" fill="#fde2e4" /><line x1="30" y1="70" x2="410" y2="70" stroke="#b45309" strokeWidth="3" /><Texte x={406} y={62} anchor="end" c={GRIS} taille={12}>peau</Texte>
      <path d="M30,190 Q120,180 220,192 T410,186" fill="none" stroke={MUR} strokeWidth="3" /><Texte x={406} y={214} anchor="end" c={GRIS} taille={12}>interface</Texte>
      <rect x="110" y="26" width="60" height="44" rx="8" fill="#cbd5e1" stroke={MUR} strokeWidth="2.5" /><Texte x={140} y={20} gras taille={13}>sonde</Texte>
      <Fleche x1={128} y1={76} x2={128} y2={184} c={BLEU} /><Texte x={120} y={132} anchor="end" c={BLEU} gras taille={12}>aller</Texte>
      <Fleche x1={152} y1={184} x2={152} y2={76} c={ROUGE} /><Texte x={160} y={132} anchor="start" c={ROUGE} gras taille={12}>écho</Texte>
      <Fleche x1={250} y1={72} x2={250} y2={188} double /><Texte x={260} y={134} anchor="start" gras c={COTE}>d = ?</Texte>
      <Texte x={300} y={100} anchor="start" taille={13}>Δt = {dt} µs</Texte><Texte x={300} y={162} anchor="start" taille={13}>c = 1 540 m·s⁻¹</Texte>
    </Cadre>);
}
const Echo65 = () => <Echo dt={65} />;
const Echo104 = () => <Echo dt={104} />;

// ── Microscope : objectif et oculaire (sans rayons) ──────────────────────────
function Microscope() {
  const lentille = (x, h, nom) => <g><ellipse cx={x} cy="120" rx="9" ry={h} fill={VERRE} stroke={BLEU} strokeWidth="2.5" /><Texte x={x} y={120 + h + 22} gras taille={13} c={BLEU}>{nom}</Texte></g>;
  return (
    <Cadre hauteur={220} titre="Schéma d’un microscope : un tube porte, du côté de l’objet, une lentille appelée objectif et, du côté de l’œil, une lentille appelée oculaire. L’objet est placé juste devant l’objectif. Aucun rayon lumineux n’est tracé.">
      <rect x="80" y="86" width="280" height="68" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" /><Texte x={220} y={80} c={GRIS} taille={12}>tube</Texte>
      <line x1="40" y1="120" x2="40" y2="102" stroke={COTE} strokeWidth="3" /><polygon points="40,96 35,106 45,106" fill={COTE} /><Texte x={40} y={146} gras c={COTE} taille={13}>objet</Texte>
      {lentille(92, 22, 'objectif')}{lentille(348, 30, 'oculaire')}
      <path d="M400,104 Q418,120 400,136 Q388,120 400,104 Z" fill="#fff" stroke={MUR} strokeWidth="2.5" /><circle cx="400" cy="120" r="5" fill={MUR} /><Texte x={404} y={164} gras taille={13}>œil</Texte>
      <line x1="20" y1="120" x2="430" y2="120" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
    </Cadre>);
}

// ── Caractéristique I = f(U) d'un panneau photovoltaïque ─────────────────────
const PX = u => 60 + u * 16, PY = i => 200 - i * 34, Ipv = u => 4.5 * (1 - Math.exp((u - 21) / 1.82));
function Caracteristique({ titre, children }) {
  const pts = []; for (let u = 0; u <= 21; u += 0.2) pts.push(`${PX(u)},${PY(Math.max(0, Ipv(u)))}`);
  return (
    <Cadre hauteur={250} titre={titre}>
      <line x1="60" y1="200" x2="420" y2="200" stroke={MUR} strokeWidth="3" /><line x1="60" y1="200" x2="60" y2="24" stroke={MUR} strokeWidth="3" />
      <Texte x={414} y={222} c={GRIS} taille={13}>U (V)</Texte><Texte x={66} y={22} anchor="start" c={GRIS} taille={13}>I (A)</Texte>
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round" />
      {children}
    </Cadre>);
}
const PointP = ({ u, i, nom, dx = 10, dy = -10 }) => <g><circle cx={PX(u)} cy={PY(i)} r="6" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={PX(u) + dx} y={PY(i) + dy} anchor="start" gras c={COTE}>{nom}</Texte></g>;
const PanneauCaract = () => (
  <Caracteristique titre="Caractéristique courant-tension d’un panneau photovoltaïque éclairé : le courant I, en ordonnée, reste presque constant quand la tension U augmente, puis chute brusquement jusqu’à zéro. Trois points sont repérés : A sur l’axe du courant, B au coude de la courbe, C sur l’axe de la tension.">
    <PointP u={0} i={4.5} nom="A" dx={10} dy={-10} /><PointP u={17.2} i={Ipv(17.2)} nom="B" dx={10} dy={-8} /><PointP u={21} i={0} nom="C" dx={8} dy={-12} />
    <Texte x={200} y={PY(4.5) - 14} c={BLEU} taille={13}>panneau éclairé</Texte>
  </Caracteristique>);
const PanneauPoint = () => (
  <Caracteristique titre="Caractéristique courant-tension d’un panneau photovoltaïque. Le point de fonctionnement P est repéré à U = 17 volts et I = 4,0 ampères. La puissance fournie est inconnue.">
    <line x1={PX(17)} y1={PY(4.0)} x2={PX(17)} y2="200" stroke={COTE} strokeWidth="2" strokeDasharray="5 4" /><line x1="60" y1={PY(4.0)} x2={PX(17)} y2={PY(4.0)} stroke={COTE} strokeWidth="2" strokeDasharray="5 4" />
    <PointP u={17} i={4.0} nom="P" dx={10} dy={-10} /><Texte x={PX(17)} y={218} gras c={COTE} taille={13}>17</Texte><Texte x={54} y={PY(4.0) + 5} anchor="end" gras c={COTE} taille={13}>4,0</Texte>
    <Texte x={110} y={160} anchor="start" gras c={COTE} taille={14}>puissance fournie : ?</Texte>
  </Caracteristique>);

// ── Paroi entre intérieur et extérieur ───────────────────────────────────────
function ParoiTemperatures() {
  return (
    <Cadre hauteur={220} titre="Une paroi sépare l’intérieur, à 20 degrés, de l’extérieur, à moins 5 degrés. Sa résistance thermique est 0,25 kelvin par watt. La puissance thermique Φ qui la traverse est inconnue.">
      <rect x="20" y="30" width="170" height="160" fill="#fee2e2" /><rect x="250" y="30" width="170" height="160" fill="#dbeafe" />
      <rect x="190" y="30" width="60" height="160" fill="#d6d3d1" stroke={MUR} strokeWidth="3" />
      <Texte x={105} y={70} gras taille={14}>intérieur</Texte><Texte x={105} y={94} gras c={ROUGE}>20 °C</Texte>
      <Texte x={335} y={70} gras taille={14}>extérieur</Texte><Texte x={335} y={94} gras c={BLEU}>−5 °C</Texte>
      <Fleche x1={140} y1={140} x2={300} y2={140} c={COTE} /><Texte x={150} y={130} gras c={COTE}>Φ = ?</Texte>
      <Texte x={220} y={210} taille={13}>résistance thermique de la paroi : 0,25 K·W⁻¹</Texte>
    </Cadre>);
}

// ── Échangeur tubulaire : deux fluides séparés par une paroi ─────────────────
function Echangeur({ titre, temp, info }) {
  return (
    <Cadre hauteur={info ? 250 : 220} titre={titre}>
      <rect x="70" y="60" width="300" height="110" rx="10" fill="#dbeafe" stroke={MUR} strokeWidth="3" />
      <rect x="30" y="98" width="380" height="34" fill="#fecaca" /><line x1="30" y1="98" x2="410" y2="98" stroke={MUR} strokeWidth="3" /><line x1="30" y1="132" x2="410" y2="132" stroke={MUR} strokeWidth="3" />
      <Fleche x1={150} y1={115} x2={290} y2={115} c={ROUGE} />
      <Fleche x1={330} y1={79} x2={110} y2={79} c={BLEU} /><Fleche x1={330} y1={151} x2={110} y2={151} c={BLEU} />
      <Texte x={220} y={48} gras c={BLEU} taille={13}>fluide froid (enveloppe)</Texte>
      {temp && <><Texte x={28} y={26} anchor="start" gras c={ROUGE} taille={13}>{temp[0]}</Texte><Texte x={412} y={26} anchor="end" gras c={ROUGE} taille={13}>{temp[1]}</Texte><path d="M40,32 L40,96 M400,32 L400,96" stroke={ROUGE} strokeWidth="1.5" strokeDasharray="3 3" /></>}
      <path d="M250,132 L262,184" stroke={GRIS} strokeWidth="1.5" /><Texte x={266} y={196} anchor="start" c={GRIS} taille={12}>paroi de séparation</Texte>
      <Texte x={30} y={196} anchor="start" gras c={ROUGE} taille={13}>fluide chaud (tube central)</Texte>
      {info && <Texte x={30} y={232} anchor="start" gras taille={13}>{info}</Texte>}
    </Cadre>);
}
const EchangeurPrincipe = () => <Echangeur titre="Échangeur tubulaire : un fluide chaud circule dans le tube central, un fluide froid circule autour, dans l’enveloppe, en sens inverse. Une paroi métallique sépare les deux fluides. Le sens du transfert thermique n’est pas indiqué." />;
const Echangeur8050 = () => <Echangeur temp={['entrée 80 °C', 'sortie 50 °C']} info="eau chaude : débit massique 0,50 kg·s⁻¹ ; puissance cédée : ?" titre="Échangeur tubulaire : l’eau chaude entre à 80 degrés dans le tube central et ressort à 50 degrés, avec un débit massique de 0,50 kilogramme par seconde. Un fluide froid circule autour. La puissance cédée par l’eau chaude est inconnue." />;

// ── Moteur pas à pas : rotor aimanté, quatre bobines ─────────────────────────
function MoteurPas({ titre, note }) {
  const bob = (x, y, w, h, nom, lx, ly) => <g><rect x={x} y={y} width={w} height={h} rx="4" fill="#fed7aa" stroke={MUR} strokeWidth="2.5" />
    {Array.from({ length: 4 }, (_, k) => w > h ? <line key={k} x1={x + 6 + k * (w - 12) / 3} y1={y} x2={x + 6 + k * (w - 12) / 3} y2={y + h} stroke="#c2410c" strokeWidth="1.5" /> : <line key={k} x1={x} y1={y + 6 + k * (h - 12) / 3} x2={x + w} y2={y + 6 + k * (h - 12) / 3} stroke="#c2410c" strokeWidth="1.5" />)}
    <Texte x={lx} y={ly} gras taille={14}>{nom}</Texte></g>;
  return (
    <Cadre hauteur={240} titre={titre}>
      <circle cx="160" cy="120" r="96" fill="#f8fafc" stroke={MUR} strokeWidth="3" />
      {bob(136, 30, 48, 28, 'A', 160, 22)}{bob(226, 96, 28, 48, 'B', 270, 125)}{bob(136, 182, 48, 28, 'C', 160, 232)}{bob(66, 96, 28, 48, 'D', 50, 125)}
      <rect x="148" y="72" width="24" height="48" fill={ROUGE} /><rect x="148" y="120" width="24" height="48" fill={BLEU} />
      <Texte x={160} y={102} gras c="#fff" taille={14}>N</Texte><Texte x={160} y={150} gras c="#fff" taille={14}>S</Texte>
      <Texte x={300} y={60} anchor="start" taille={13}>rotor aimanté (centre)</Texte><Texte x={300} y={80} anchor="start" taille={13}>bobines A, B, C, D</Texte><Texte x={300} y={100} anchor="start" taille={13}>(stator)</Texte>
      {note && note.map((t, k) => <Texte key={k} x={300} y={160 + 22 * k} anchor="start" gras c={COTE} taille={14}>{t}</Texte>)}
    </Cadre>);
}
const MoteurPasSchema = () => <MoteurPas titre="Schéma d’un moteur pas à pas : au centre, un rotor aimanté (pôles nord et sud) ; autour, quatre bobines fixes A, B, C et D. Aucun ordre d’alimentation n’est indiqué." />;
const MoteurPas200 = () => <MoteurPas note={['200 pas par tour', 'angle d’un pas : ?']} titre="Schéma d’un moteur pas à pas (rotor aimanté au centre, quatre bobines A, B, C, D) qui effectue 200 pas pour faire un tour complet. L’angle d’un pas est inconnu." />;

// ── Boussoles autour d'un aimant droit ───────────────────────────────────────
function BoussolesAimant() {
  // aimant : N à gauche, S à droite ; le pôle nord de l'aiguille (rouge) suit le champ (sort du N, entre dans le S)
  const boussole = (x, y, angle) => <g transform={`translate(${x},${y})`}><circle r="22" fill="#fff" stroke={MUR} strokeWidth="2.5" />
    <g transform={`rotate(${angle})`}><polygon points="0,-4 18,0 0,4" fill={ROUGE} /><polygon points="0,-4 -18,0 0,4" fill="#94a3b8" /></g><circle r="2.5" fill={MUR} /></g>;
  return (
    <Cadre hauteur={220} titre="Un aimant droit, pôle nord à gauche et pôle sud à droite. Trois petites boussoles sont placées autour : à gauche du pôle nord, au-dessus du milieu de l’aimant, à droite du pôle sud. Chaque aiguille s’oriente ; sa pointe rouge est son pôle nord.">
      <rect x="140" y="110" width="80" height="34" fill={ROUGE} stroke={MUR} strokeWidth="2.5" /><rect x="220" y="110" width="80" height="34" fill={BLEU} stroke={MUR} strokeWidth="2.5" />
      <Texte x={180} y={133} gras c="#fff">N</Texte><Texte x={260} y={133} gras c="#fff">S</Texte>
      {boussole(80, 127, 180)}{boussole(220, 52, 0)}{boussole(360, 127, 180)}
      <Texte x={220} y={190} c={GRIS} taille={12}>pointe rouge : pôle nord de l’aiguille</Texte>
    </Cadre>);
}

// ── Circuit : sortie de microcontrôleur, résistance, LED ────────────────────
function CircuitLed() {
  return (
    <Cadre hauteur={230} titre="Une sortie de microcontrôleur à 5,0 volts alimente, en série, une résistance R inconnue puis une LED, reliée à la masse. La LED a une tension de 2,0 volts à ses bornes et le courant vaut 10 milliampères.">
      <rect x="20" y="60" width="110" height="110" rx="10" fill="#e2e8f0" stroke={MUR} strokeWidth="2.5" /><Texte x={75} y={100} gras taille={13}>micro-</Texte><Texte x={75} y={118} gras taille={13}>contrôleur</Texte>
      <Texte x={138} y={74} anchor="start" taille={12} c={GRIS}>sortie 5,0 V</Texte><Texte x={138} y={168} anchor="start" taille={12} c={GRIS}>masse</Texte>
      <path d="M130,84 L220,84 M280,84 L340,84 L340,110 M340,150 L340,176 L130,176" fill="none" stroke={MUR} strokeWidth="3" />
      <rect x="220" y="72" width="60" height="24" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={250} y={62} gras c={COTE}>R = ?</Texte>
      <polygon points="326,110 354,110 340,134" fill="#fef9c3" stroke={MUR} strokeWidth="2.5" /><line x1="324" y1="134" x2="356" y2="134" stroke={MUR} strokeWidth="3" /><line x1="340" y1="134" x2="340" y2="150" stroke={MUR} strokeWidth="3" />
      <Fleche x1={360} y1={112} x2={376} y2={100} c="#f59e0b" l={6} /><Fleche x1={362} y1={124} x2={378} y2={112} c="#f59e0b" l={6} />
      <Texte x={384} y={130} anchor="start" gras taille={13}>LED</Texte><Texte x={384} y={148} anchor="start" taille={13}>2,0 V</Texte>
      <Fleche x1={320} y1={192} x2={250} y2={192} c={BLEU} l={7} /><Texte x={285} y={212} gras c={BLEU} taille={13}>I = 10 mA</Texte>
    </Cadre>);
}

// ── Tension rectangulaire (commande par rapport cyclique) ───────────────────
function SignalPwm() {
  const X = t => 70 + t * 110, Y = u => 180 - u * 26, pts = [];
  for (let k = 0; k < 3; k++) pts.push(`${X(k)},${Y(0)} ${X(k)},${Y(5)} ${X(k + 0.4)},${Y(5)} ${X(k + 0.4)},${Y(0)} ${X(k + 1)},${Y(0)}`);
  return (
    <Cadre hauteur={230} titre="Tension rectangulaire délivrée par un microcontrôleur : elle vaut 5,0 volts pendant 40 % de chaque période T, puis 0 volt le reste de la période. La tension moyenne est inconnue.">
      <line x1="70" y1="180" x2="420" y2="180" stroke={MUR} strokeWidth="2.5" /><line x1="70" y1="190" x2="70" y2="28" stroke={MUR} strokeWidth="3" />
      <Texte x={76} y={26} anchor="start" c={GRIS} taille={13}>u (V)</Texte><Texte x={414} y={200} c={GRIS} taille={13}>t</Texte>
      <Texte x={62} y={Y(5) + 5} anchor="end" gras taille={13}>5,0</Texte><Texte x={62} y={185} anchor="end" taille={13}>0</Texte>
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round" />
      <Fleche x1={X(0)} y1={208} x2={X(1)} y2={208} double l={7} /><Texte x={(X(0) + X(1)) / 2} y={226} gras c={COTE} taille={13}>période T</Texte>
      <Fleche x1={X(1)} y1={Y(5) - 14} x2={X(1.4)} y2={Y(5) - 14} double l={6} /><Texte x={X(1.2)} y={Y(5) - 22} gras c={COTE} taille={12}>40 % de T</Texte>
      <Texte x={330} y={226} gras c={COTE} taille={13}>tension moyenne : ?</Texte>
    </Cadre>);
}

export const DESSINS_6 = {
  'montage-distillation': MontageDistillation, 'reseau-blanche': ReseauBlanche, 'reseau-600': Reseau600, 'echo-65': Echo65, 'echo-104': Echo104,
  microscope: Microscope, 'panneau-caracteristique': PanneauCaract, 'panneau-point': PanneauPoint, 'paroi-20-moins5': ParoiTemperatures,
  'echangeur-principe': EchangeurPrincipe, 'echangeur-80-50': Echangeur8050, 'moteur-pas': MoteurPasSchema, 'moteur-pas-200': MoteurPas200,
  'boussoles-aimant': BoussolesAimant, 'circuit-led': CircuitLed, 'signal-pwm': SignalPwm,
};
