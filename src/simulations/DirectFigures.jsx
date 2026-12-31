// ════════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT (SVG, sans dépendance). La base ne mémorise que la clé : le dessin vient d'ici.
//  Règles : le schéma n'indique JAMAIS la réponse (ni niveaux de piézomètres, ni valeur cherchée) ; données du texte reprises, inconnue notée « ? ».
//  Style commun : eau bleu clair, parois gris foncé, cotes en orange, texte ≥ 14 px dans une boîte de 440 px (lisible au tableau).
// ════════════════════════════════════════════════════════════════════════════
import { EAU, MUR, TXT, COTE, GRIS, Texte, Fleche, Point, Paroi, Cadre } from './figuresCommun';
import { DESSINS_2 } from './DirectFigures2';
import { DESSINS_3 } from './DirectFigures3';
import { DESSINS_4 } from './DirectFigures4';
import { DESSINS_5 } from './DirectFigures5';
import { DESSINS_6 } from './DirectFigures6';
import { DESSINS_7 } from './DirectFigures7';
import { DESSINS_DOIGT } from './FiguresDoigt';
import { DESSINS_THERMIQUE } from './FiguresThermique';
import { DESSINS_MATIERE } from './FiguresMatiere';
import { DESSINS_MOUVEMENT } from './FiguresMouvement';
import { DESSINS_SIGNAUX } from './FiguresSignaux';
import { DESSINS_PROCEDE } from './FiguresProcede';
import { DESSINS_SEPARATION } from './FiguresSeparation';
import { DESSINS_SOLUTIONS } from './FiguresSolutions';
import { DESSINS_IONS } from './FiguresIons';
import { DESSINS_SIGNAL } from './FiguresSignal';
import { DESSINS_VAGUES } from './FiguresVagues';
import { DESSINS_PCM } from './FiguresPcm';
import { DESSINS_PCM2 } from './FiguresPcm2';
import { DESSINS_PREMIERE } from './FiguresPremiere';
import { DESSINS_PREMIERE2 } from './FiguresPremiere2';
import { DESSINS_PREMIERE3 } from './FiguresPremiere3';
import { DESSINS_TERMINALE } from './FiguresTerminale';
import { DESSINS_TERMINALE2 } from './FiguresTerminale2';
import { DESSINS_BTS } from './FiguresBts';
import { DESSINS_BTS2 } from './FiguresBts2';
import { DESSINS_BTS3 } from './FiguresBts3';
import { DESSINS_STI1 } from './FiguresSti1';
import { DESSINS_STI1B } from './FiguresSti1b';
import { DESSINS_STI2 } from './FiguresSti2';
import { DESSINS_GESTES } from './FiguresGestes';
import { DESSINS_STL1A } from './FiguresStl1a';
import { DESSINS_STL1B } from './FiguresStl1b';
import { DESSINS_STL1C } from './FiguresStl1c';
import { DESSINS_STL1D } from './FiguresStl1d';
import { DESSINS_STI1M } from './FiguresSti1m';
import { DESSINS_STI2M } from './FiguresSti2m';
import { DESSINS_STLW } from './FiguresStlw';
import { DESSINS_BTSW } from './FiguresBtsw';
import { DESSINS_BB1 } from './FiguresBb1';
import { DESSINS_VRAIS } from './FiguresVraies';
import { DESSINS_TENSIO } from './FiguresTensio';
import { DESSINS_SOLUBILITE } from './FiguresSolubilite';
import { DESSINS_MOUILLAGE } from './FiguresMouillage';
import { DESSINS_MILIEUX } from './FiguresMilieux';
import { DESSINS_8 } from './DirectFigures8';
function Venturi() {
  return (
    <Cadre hauteur={230} titre="Tube de Venturi horizontal : conduite large, rétrécissement (col), puis élargissement. Points 1 (entrée), 2 (col) et 3 (sortie). L’eau circule de gauche à droite.">
      <polygon points="20,70 120,70 180,100 260,100 320,70 420,70 420,170 320,170 260,140 180,140 120,170 20,170" fill={EAU} />
      <Paroi d="M20,70 L120,70 L180,100 L260,100 L320,70 L420,70" /><Paroi d="M20,170 L120,170 L180,140 L260,140 L320,170 L420,170" />
      <Fleche x1={26} y1={120} x2={56} y2={120} c={MUR} />
      <Point x={80} y={120} /><Point x={220} y={120} /><Point x={370} y={120} />
      <Texte x={80} y={52} gras>1</Texte><Texte x={220} y={84} gras>2</Texte><Texte x={370} y={52} gras>3</Texte>
      <Texte x={80} y={198}>entrée</Texte><Texte x={220} y={198}>col</Texte><Texte x={370} y={198}>sortie</Texte>
      <Texte x={20} y={222} anchor="start" c={GRIS} taille={13}>conduite horizontale · écoulement de gauche à droite</Texte>
    </Cadre>);
}
function Conservation() {
  return (
    <Cadre hauteur={220} titre="Conduite horizontale de diamètre d₁ = 80 mm qui se rétrécit en diamètre d₂ = 40 mm. Vitesse v₁ = 0,50 mètre par seconde dans la partie large, v₂ inconnue dans la partie étroite.">
      <polygon points="20,60 190,60 240,85 420,85 420,135 240,135 190,160 20,160" fill={EAU} />
      <Paroi d="M20,60 L190,60 L240,85 L420,85" /><Paroi d="M20,160 L190,160 L240,135 L420,135" />
      <Fleche x1={110} y1={60} x2={110} y2={160} double />
      <Texte x={122} y={116} anchor="start" c={COTE} gras>d₁ = 80 mm</Texte>
      <Fleche x1={330} y1={85} x2={330} y2={135} double />
      <Texte x={342} y={115} anchor="start" c={COTE} gras>d₂ = 40 mm</Texte>
      <Fleche x1={30} y1={110} x2={70} y2={110} c={MUR} />
      <Texte x={30} y={190} anchor="start" gras>v₁ = 0,50 m·s⁻¹</Texte>
      <Texte x={240} y={178} anchor="start" gras>v₂ = ?</Texte>
    </Cadre>);
}
function Cuve() {
  return (
    <Cadre titre="Cuve ouverte à l’air libre contenant de l’eau sur une hauteur h = 4,0 mètres. Le point A est au fond de la cuve.">
      <rect x="150" y="90" width="140" height="120" fill={EAU} />
      <Paroi d="M150,40 L150,210 L290,210 L290,40" />
      <path d="M150,90 q17.5,-7 35,0 t35,0 t35,0 t35,0" fill="none" stroke="#0b4f94" strokeWidth="2.5" />
      {[190, 220, 250].map(x => <Fleche key={x} x1={x} y1={42} x2={x} y2={80} c={GRIS} l={8} />)}
      <Texte x={220} y={34} c={GRIS}>P<tspan fontSize="11" dy="4">atm</tspan><tspan dy="-4"> (air libre)</tspan></Texte>
      <Fleche x1={325} y1={90} x2={325} y2={210} double />
      <Texte x={337} y={157} anchor="start" c={COTE} gras>h = 4,0 m</Texte>
      <line x1="290" y1="90" x2="325" y2="90" stroke={COTE} strokeDasharray="4 4" /><line x1="290" y1="210" x2="325" y2="210" stroke={COTE} strokeDasharray="4 4" />
      <Point x={220} y={196} /><Texte x={238} y={192} anchor="start" gras>A</Texte>
      <Texte x={130} y={196} anchor="end" gras>P<tspan fontSize="11" dy="4">A</tspan><tspan dy="-4"> = ?</tspan></Texte>
    </Cadre>);
}
function Vases() {
  return (
    <Cadre hauteur={230} titre="Trois récipients de formes différentes (large, étroit, évasé) remplis du même liquide jusqu’à la même hauteur h. Les points A, B et C sont au fond de chaque récipient.">
      <rect x="20" y="80" width="100" height="110" fill={EAU} /><rect x="165" y="80" width="40" height="110" fill={EAU} />
      <polygon points="260,190 310,190 337.5,80 232.5,80" fill={EAU} />
      <Paroi d="M20,50 L20,190 L120,190 L120,50" /><Paroi d="M165,50 L165,190 L205,190 L205,50" /><Paroi d="M225,50 L260,190 L310,190 L345,50" />
      <line x1="8" y1="80" x2="432" y2="80" stroke="#0b4f94" strokeDasharray="6 5" strokeWidth="2" />
      <Fleche x1={143} y1={80} x2={143} y2={190} double />
      <Texte x={150} y={140} anchor="start" c={COTE} gras taille={16}>h</Texte>
      {[[70, 'A'], [185, 'B'], [285, 'C']].map(([x, l]) => <g key={l}><Point x={x} y={178} /><Texte x={x} y={214} gras>{l}</Texte></g>)}
      <Texte x={220} y={30} c="#0b4f94" taille={13}>même niveau de liquide (pointillés)</Texte>
    </Cadre>);
}
function ConduiteVerticale() {
  return (
    <Cadre hauteur={260} titre="Conduite verticale de diamètre constant. L’eau monte du point 1 (en bas, pression 4,0 bar) au point 2, situé 15 mètres plus haut, où la pression est inconnue. Les pertes de charge entre 1 et 2 valent 0,30 bar.">
      <rect x="190" y="30" width="40" height="200" fill={EAU} />
      <Paroi d="M190,30 L190,230" /><Paroi d="M230,30 L230,230" />
      <Fleche x1={210} y1={150} x2={210} y2={100} c={MUR} />
      <Point x={210} y={210} /><Point x={210} y={50} />
      <Texte x={250} y={216} anchor="start" gras>1 : P₁ = 4,0 bar</Texte>
      <Texte x={250} y={56} anchor="start" gras>2 : P₂ = ?</Texte>
      <line x1="120" y1="50" x2="210" y2="50" stroke={COTE} strokeDasharray="4 4" /><line x1="120" y1="210" x2="210" y2="210" stroke={COTE} strokeDasharray="4 4" />
      <Fleche x1={130} y1={50} x2={130} y2={210} double />
      <Texte x={118} y={136} anchor="end" c={COTE} gras>15 m</Texte>
      <Texte x={250} y={136} anchor="start" c={GRIS} taille={14}>pertes de charge</Texte><Texte x={250} y={154} anchor="start" c={GRIS} taille={14}>entre 1 et 2 : 0,30 bar</Texte>
    </Cadre>);
}
function PompeReservoirs() {
  return (
    <Cadre largeur={480} hauteur={270} titre="Une pompe envoie de l’eau d’un réservoir A, en bas, vers un réservoir B, situé 12 mètres plus haut. Les deux réservoirs sont ouverts à l’air libre.">
      <rect x="20" y="190" width="90" height="60" fill={EAU} /><rect x="330" y="60" width="90" height="50" fill={EAU} />
      <Paroi d="M20,160 L20,250 L110,250 L110,160" /><Paroi d="M330,30 L330,110 L420,110 L420,30" />
      <path d="M110,235 L240,235 L240,100 L330,100" fill="none" stroke={MUR} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M110,235 L240,235 L240,100 L330,100" fill="none" stroke={EAU} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="170" cy="235" r="22" fill="#fff" stroke={MUR} strokeWidth="4" /><Texte x={170} y={241} gras taille={18}>P</Texte><Texte x={170} y={268} taille={14}>pompe</Texte>
      <Fleche x1={240} y1={190} x2={240} y2={150} c={COTE} />
      <Texte x={20} y={150} anchor="start" gras>A <tspan fontWeight="500" fontSize="13" fill="#64748b">(ouvert à l’air libre)</tspan></Texte><Texte x={420} y={20} anchor="end" gras>B <tspan fontWeight="500" fontSize="13" fill="#64748b">(ouvert à l’air libre)</tspan></Texte>
      <line x1="110" y1="190" x2="462" y2="190" stroke="#0b4f94" strokeDasharray="6 5" strokeWidth="1.6" /><line x1="330" y1="60" x2="462" y2="60" stroke="#0b4f94" strokeDasharray="6 5" strokeWidth="1.6" />
      <Fleche x1={455} y1={60} x2={455} y2={190} double />
      <Texte x={446} y={130} anchor="end" c={COTE} gras>12 m</Texte>
    </Cadre>);
}
function Vanne() {
  return (
    <Cadre hauteur={200} titre="Conduite horizontale de diamètre constant, munie d’une vanne à demi fermée. Le point A est juste en amont de la vanne, le point B juste en aval. L’eau circule de gauche à droite.">
      <rect x="20" y="60" width="400" height="80" fill={EAU} />
      <Paroi d="M20,60 L420,60" /><Paroi d="M20,140 L420,140" />
      <rect x="213" y="60" width="14" height="42" fill={MUR} /><line x1="220" y1="60" x2="220" y2="28" stroke={MUR} strokeWidth="5" /><rect x="200" y="20" width="40" height="10" rx="3" fill={MUR} />
      <Texte x={220} y={14} taille={14}>vanne à demi fermée</Texte>
      <Fleche x1={26} y1={120} x2={64} y2={120} c={MUR} />
      <Point x={150} y={120} /><Point x={290} y={120} />
      <Texte x={150} y={170} gras>A (amont)</Texte><Texte x={290} y={170} gras>B (aval)</Texte>
    </Cadre>);
}
// Mur à deux couches : données du texte (e, λ, S) ; la résistance cherchée n'est pas indiquée
function ParoiCouches() {
  return (
    <Cadre hauteur={250} titre="Mur plan à deux couches de même surface S = 12 mètres carrés : du béton d’épaisseur e1 = 0,20 m et de conductivité λ1 = 1,4, puis de la laine de verre d’épaisseur e2 = 0,10 m et de conductivité λ2 = 0,040. Le flux thermique P traverse le mur de la face intérieure vers la face extérieure.">
      <rect x="110" y="60" width="140" height="110" fill="#d6d3d1" stroke={MUR} strokeWidth="3" />
      <rect x="250" y="60" width="70" height="110" fill="#fde68a" stroke={MUR} strokeWidth="3" />
      <Texte x={180} y={108} gras>béton</Texte><Texte x={180} y={130} taille={14}>λ₁ = 1,4</Texte>
      <Texte x={285} y={108} gras taille={14}>laine</Texte><Texte x={285} y={130} taille={13}>λ₂=0,040</Texte>
      <Texte x={110} y={48} gras>intérieur</Texte><Texte x={320} y={48} gras>extérieur</Texte>
      <Fleche x1={30} y1={115} x2={100} y2={115} c={COTE} /><Texte x={65} y={100} c={COTE} gras>P</Texte>
      <Fleche x1={330} y1={115} x2={400} y2={115} c={COTE} /><Texte x={365} y={100} c={COTE} gras>P</Texte>
      <Fleche x1={110} y1={190} x2={250} y2={190} double /><Texte x={180} y={212} c={COTE} gras>e₁ = 0,20 m</Texte>
      <Fleche x1={250} y1={190} x2={320} y2={190} double /><Texte x={285} y={212} c={COTE} gras>e₂ = 0,10 m</Texte>
      <Texte x={215} y={238} c={GRIS} taille={14}>surface de chaque couche : S = 12 m²</Texte>
    </Cadre>);
}

// Profils de température de deux échangeurs : x va de l'entrée du fluide chaud (x = 0) à sa sortie. Rien n'indique le montage.
const Ytemp = T => 175 - (T - 10) * (110 / 90);
const GrapheTemp = ({ x0, titre, chaud, froid }) => (
    <g>
      <Texte x={x0 + 85} y={32} gras>{titre}</Texte>
      <line x1={x0} y1={190} x2={x0 + 170} y2={190} stroke={MUR} strokeWidth="2.5" /><line x1={x0} y1={190} x2={x0} y2={62} stroke={MUR} strokeWidth="2.5" />
      <Texte x={x0 + 170} y={214} anchor="end" c={GRIS} taille={14}>position x</Texte><Texte x={x0 - 8} y={62} anchor="end" c={GRIS} taille={14}>T</Texte>
      <line x1={x0} y1={Ytemp(chaud[0])} x2={x0 + 170} y2={Ytemp(chaud[1])} stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
      <line x1={x0} y1={Ytemp(froid[0])} x2={x0 + 170} y2={Ytemp(froid[1])} stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
      <Texte x={x0 + 85} y={Ytemp((chaud[0] + chaud[1]) / 2) - 20} c="#dc2626" gras taille={14}>fluide chaud</Texte>
      <Texte x={x0 + 85} y={Ytemp((froid[0] + froid[1]) / 2) + 24} c="#2563eb" gras taille={14}>fluide froid</Texte>
    </g>);
function EchangeurProfils() {
  return (
    <Cadre hauteur={235} titre="Deux graphiques de la température en fonction de la position x le long d’un échangeur tubulaire. Profil 1 : le fluide chaud passe de 90 à 50 degrés, le fluide froid de 60 à 20 degrés, les deux courbes descendent. Profil 2 : le fluide chaud passe de 90 à 60 degrés et le fluide froid de 20 à 50 degrés, les courbes se rapprochent.">
      <GrapheTemp x0={30} titre="Profil 1" chaud={[90, 50]} froid={[60, 20]} />
      <GrapheTemp x0={245} titre="Profil 2" chaud={[90, 60]} froid={[20, 50]} />
    </Cadre>);
}

// Diagramme isobare eau-éthanol (1 atm) : deux courbes repérées A et B, trois domaines 1, 2, 3 et un point P ; rien n'indique leur nature.
const XB = x => 60 + 350 * x, YB = T => 190 - (T - 76) * 6.8;
const RondRepere = ({ x, y, lettre, fond = '#fff' }) => <g><circle cx={x} cy={y} r="13" fill={fond} stroke={MUR} strokeWidth="2.5" /><Texte x={x} y={y + 5.5} gras taille={15}>{lettre}</Texte></g>;
function DiagrammeBinaire() {
  return (
    <Cadre hauteur={250} titre="Diagramme isobare température en fonction de la fraction molaire en éthanol, de 0 (eau pure, 100 degrés) à 1 (éthanol pur, 78 degrés). Deux courbes A (supérieure) et B (inférieure) partent de l’eau pure et se touchent en un point P près de l’éthanol pur, à environ 78 degrés. Trois domaines numérotés 1 (au-dessus de A), 2 (entre les courbes) et 3 (au-dessous de B). Quadrillage tous les 5 degrés et tous les 0,1 de fraction molaire.">
      {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(x => <line key={x} x1={XB(x)} y1={20} x2={XB(x)} y2={190} stroke="#e2e8f0" strokeWidth="1" />)}
      {[80, 85, 90, 95, 100].map(T => <g key={T}><line x1={60} y1={YB(T)} x2={410} y2={YB(T)} stroke="#e2e8f0" strokeWidth="1" /><Texte x={54} y={YB(T) + 5} anchor="end" taille={14} c={GRIS}>{T}</Texte></g>)}
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map(x => <Texte key={x} x={XB(x)} y={208} taille={14} c={GRIS}>{String(x).replace('.', ',')}</Texte>)}
      <line x1={60} y1={190} x2={410} y2={190} stroke={MUR} strokeWidth="2.5" /><line x1={60} y1={190} x2={60} y2={20} stroke={MUR} strokeWidth="2.5" />
      <Texte x={10} y={14} anchor="start" c={GRIS} taille={14}>T (°C)</Texte>
      <Texte x={235} y={238} c={GRIS} taille={14}>fraction molaire en éthanol</Texte>
      <path d="M60,27 L120,57 L196,102 L213,117 L225,127 L238,135 L251,144 L264,153 L274,158 L290,164 L299,168 L318,171 L334,174 L373,175 L410,174" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M60,27 L67,57 L85,102 L94,117 L103,127 L118,135 L142,144 L175,153 L199,158 L238,164 L261,168 L297,171 L322,174 L373,175 L410,174" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeLinejoin="round" />
      <RondRepere x={196} y={102} lettre="A" /><RondRepere x={238} y={164} lettre="B" />
      <Texte x={330} y={86} gras taille={20} c={MUR}>1</Texte><Texte x={150} y={118} gras taille={20} c={MUR}>2</Texte><Texte x={140} y={182} gras taille={20} c={MUR}>3</Texte>
      <circle cx={373} cy={175} r="5.5" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={373} y={160} gras c={COTE}>P</Texte>
    </Cadre>);
}

// Pompe à chaleur : seules les puissances échangées sont nommées (symboles), jamais de valeur cherchée
const PuissanceTxt = ({ x, y, ind }) => <text x={x} y={y} textAnchor="middle" fontSize={16} fontWeight={700} fill={COTE} style={{ fontFamily: 'inherit' }}>P<tspan fontSize={12} dy={4}>{ind}</tspan></text>;
function PacSchema() {
  return (
    <Cadre hauteur={240} titre="Schéma d’une pompe à chaleur : la source froide cède la puissance thermique P froid à la machine, la machine reçoit la puissance électrique P élec et fournit la puissance thermique P chaud à la maison.">
      <rect x="8" y="70" width="92" height="80" rx="10" fill="#dbeafe" stroke={MUR} strokeWidth="3" /><Texte x={54} y={105} gras taille={14}>Source</Texte><Texte x={54} y={125} gras taille={14}>froide</Texte>
      <rect x="172" y="60" width="96" height="100" rx="10" fill="#e2e8f0" stroke={MUR} strokeWidth="3" /><Texte x={220} y={105} gras taille={14}>Pompe</Texte><Texte x={220} y={125} gras taille={14}>à chaleur</Texte>
      <rect x="340" y="70" width="92" height="80" rx="10" fill="#fee2e2" stroke={MUR} strokeWidth="3" /><Texte x={386} y={105} gras taille={14}>Maison</Texte><Texte x={386} y={125} gras taille={14}>chauffée</Texte>
      <Fleche x1={104} y1={110} x2={168} y2={110} /><PuissanceTxt x={136} y={92} ind="froid" />
      <Fleche x1={272} y1={110} x2={336} y2={110} /><PuissanceTxt x={304} y={92} ind="chaud" />
      <Fleche x1={220} y1={212} x2={220} y2={164} /><PuissanceTxt x={262} y={196} ind="élec" />
      <Texte x={220} y={234} c={GRIS} taille={13}>puissance électrique fournie</Texte>
    </Cadre>);
}

// ── Seconde : circuits, forces, optique, chronophotographie (le schéma ne donne jamais la valeur cherchée) ──
const Lampe = ({ x, y, nom }) => <g><circle cx={x} cy={y} r="17" fill="#fff" stroke={MUR} strokeWidth="3" /><path d={`M${x - 11},${y - 11} L${x + 11},${y + 11} M${x + 11},${y - 11} L${x - 11},${y + 11}`} stroke={MUR} strokeWidth="2.5" /><Texte x={x + 30} y={y + 5} gras taille={15}>{nom}</Texte></g>;
const Resistor = ({ x, y, nom }) => <g><rect x={x - 32} y={y - 14} width="64" height="28" rx="3" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={x} y={y + 5} gras taille={15}>{nom}</Texte></g>;
const Pile = ({ x, y }) => <g><line x1={x - 14} y1={y - 22} x2={x + 14} y2={y - 22} stroke={MUR} strokeWidth="4" /><line x1={x - 8} y1={y + 2} x2={x + 8} y2={y + 2} stroke={MUR} strokeWidth="4" /><line x1={x} y1={y - 22} x2={x} y2={y - 40} stroke={MUR} strokeWidth="3" /><line x1={x} y1={y + 2} x2={x} y2={y + 20} stroke={MUR} strokeWidth="3" /><Texte x={x + 26} y={y - 18} gras taille={14}>+</Texte></g>;
function CircuitDerivation() {
  return (
    <Cadre hauteur={240} titre="Circuit : un générateur alimente deux lampes L1 et L2 montées en dérivation. L’intensité I sort du générateur et se partage au nœud en I1 dans L1 et I2 dans L2, qui se rejoignent ensuite.">
      <Paroi d="M40,60 L400,60 M40,200 L400,200 M40,60 L40,100 M40,160 L40,200 M240,60 L240,103 M240,137 L240,200 M370,60 L370,103 M370,137 L370,200" />
      <Pile x={40} y={140} />
      <Lampe x={240} y={120} nom="L₁" /><Lampe x={370} y={120} nom="L₂" />
      <circle cx="240" cy="60" r="5" fill={MUR} /><circle cx="370" cy="60" r="5" fill={MUR} />
      <Fleche x1={90} y1={48} x2={150} y2={48} /><Texte x={120} y={36} c={COTE} gras>I</Texte>
      <Fleche x1={254} y1={78} x2={254} y2={102} /><Texte x={274} y={96} c={COTE} gras>I₁</Texte>
      <Fleche x1={384} y1={78} x2={384} y2={102} /><Texte x={404} y={96} c={COTE} gras>I₂</Texte>
      <Texte x={220} y={228} c={GRIS} taille={13}>générateur à gauche, deux branches à droite</Texte>
    </Cadre>);
}
function CircuitSerie() {
  return (
    <Cadre hauteur={240} titre="Circuit : un générateur de tension U alimente deux résistors R1 et R2 montés en série. Les tensions U1 et U2 sont repérées aux bornes de chacun.">
      <Paroi d="M40,70 L120,70 M184,70 L246,70 M310,70 L400,70 M400,70 L400,190 M400,190 L40,190 M40,190 L40,150 M40,110 L40,70" />
      <Pile x={40} y={130} />
      <Resistor x={152} y={70} nom="R₁" /><Resistor x={278} y={70} nom="R₂" />
      <Fleche x1={120} y1={112} x2={184} y2={112} double /><Texte x={152} y={136} c={COTE} gras>U₁</Texte>
      <Fleche x1={246} y1={112} x2={310} y2={112} double /><Texte x={278} y={136} c={COTE} gras>U₂</Texte>
      <Fleche x1={76} y1={170} x2={76} y2={104} double /><Texte x={104} y={142} c={COTE} gras>U</Texte>
      <Texte x={220} y={226} c={GRIS} taille={13}>U : tension aux bornes du générateur</Texte>
    </Cadre>);
}
function LivreTable() {
  return (
    <Cadre hauteur={230} titre="Un livre posé sur une table, immobile. Deux flèches de même longueur partent du livre : la flèche A est dirigée vers le bas, la flèche B vers le haut.">
      <rect x="40" y="168" width="360" height="24" fill="#d6b88a" stroke={MUR} strokeWidth="3" />
      <rect x="150" y="104" width="140" height="64" fill="#bfdbfe" stroke={MUR} strokeWidth="3" />
      <Texte x={256} y={134} gras>livre</Texte>
      <Fleche x1={200} y1={136} x2={200} y2={200} /><Texte x={222} y={204} c={COTE} gras>A</Texte>
      <Fleche x1={170} y1={168} x2={170} y2={104} /><Texte x={186} y={124} c={COTE} gras>B</Texte>
      <Texte x={330} y={160} c={GRIS} taille={13}>table</Texte>
    </Cadre>);
}
function LentilleObjet() {
  return (
    <Cadre hauteur={230} titre="Lentille mince convergente de centre optique O, sur un axe optique horizontal. Les foyers F à gauche et F’ à droite sont de part et d’autre de O. Un objet AB, flèche verticale, est placé à gauche de la lentille. Schéma non à l’échelle.">
      <line x1="16" y1="120" x2="424" y2="120" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4" />
      <path d="M220,34 L220,206 M220,34 L208,52 M220,34 L232,52 M220,206 L208,188 M220,206 L232,188" stroke={MUR} strokeWidth="4" fill="none" strokeLinecap="round" />
      <Point x={160} y={120} /><Point x={280} y={120} /><Point x={220} y={120} />
      <Texte x={160} y={146} gras>F</Texte><Texte x={280} y={146} gras>F′</Texte><Texte x={236} y={146} gras>O</Texte>
      <Fleche x1={72} y1={120} x2={72} y2={66} /><Texte x={72} y={140} gras>A</Texte><Texte x={72} y={56} gras>B</Texte>
      <Texte x={220} y={226} c={GRIS} taille={13}>objet AB à gauche — schéma non à l’échelle</Texte>
    </Cadre>);
}
function ChronoPositions() {
  const X = [30, 62, 108, 170, 250, 350];
  return (
    <Cadre hauteur={190} titre="Chronophotographie d’une balle sur une droite : six positions M0 à M5, relevées à intervalles de temps égaux. Les distances entre positions voisines augmentent de gauche à droite.">
      <line x1="16" y1="100" x2="424" y2="100" stroke={GRIS} strokeWidth="2" />
      {X.map((x, i) => <g key={i}><circle cx={x} cy="100" r="9" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={x} y={78} gras taille={14}>M{['₀', '₁', '₂', '₃', '₄', '₅'][i]}</Texte></g>)}
      <Texte x={220} y={150} c={GRIS} taille={13}>même durée entre deux positions successives</Texte>
    </Cadre>);
}

function RefractionAngles() {
  return (
    <Cadre hauteur={250} titre="Un rayon lumineux arrive sur la surface plane qui sépare l’air (milieu 1, en haut) du verre (milieu 2, en bas). La normale est tracée en pointillés, perpendiculaire à la surface. Le rayon incident fait l’angle i1 avec la normale ; le rayon réfracté, dans le verre, fait l’angle i2 avec la normale. Schéma non à l’échelle.">
      <rect x="10" y="125" width="420" height="115" fill="#e0f2fe" />
      <line x1="10" y1="125" x2="430" y2="125" stroke={MUR} strokeWidth="3" />
      <line x1="220" y1="20" x2="220" y2="240" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4" />
      <Fleche x1={100} y1={30} x2={214} y2={120} />
      <Fleche x1={226} y1={130} x2={290} y2={226} />
      <path d="M220,78 A47,47 0 0 0 187,92" fill="none" stroke={COTE} strokeWidth="2.5" />
      <Texte x={200} y={70} c={COTE} gras>i₁</Texte>
      <path d="M220,172 A47,47 0 0 0 246,164" fill="none" stroke={COTE} strokeWidth="2.5" />
      <Texte x={246} y={190} c={COTE} gras>i₂</Texte>
      <Texte x={18} y={108} gras anchor="start">milieu 1 : air</Texte><Texte x={18} y={150} gras anchor="start">milieu 2 : verre</Texte>
      <Texte x={338} y={50} c={GRIS} taille={13}>normale en pointillés</Texte>
      <Texte x={110} y={22} c={COTE} taille={13}>rayon incident</Texte>
    </Cadre>);
}
function SignalSonore() {
  const pts = []; for (let i = 0; i <= 190; i++) { const x = 30 + i * 2; pts.push(`${x},${(110 - 62 * Math.sin((2 * Math.PI * i) / 95)).toFixed(1)}`); }
  return (
    <Cadre hauteur={240} titre="Tension fournie par un microphone en fonction du temps : signal sinusoïdal observé sur huit divisions horizontales. Une graduation du temps vaut 0,50 ms.">
      {Array.from({ length: 9 }, (_, i) => <line key={'v' + i} x1={30 + i * 47.5} y1="30" x2={30 + i * 47.5} y2="190" stroke="#cbd5e1" strokeWidth="1.5" />)}
      {Array.from({ length: 5 }, (_, i) => <line key={'h' + i} x1="30" y1={30 + i * 40} x2="410" y2={30 + i * 40} stroke="#cbd5e1" strokeWidth="1.5" />)}
      <line x1="30" y1="110" x2="410" y2="110" stroke={GRIS} strokeWidth="2" />
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="3" strokeLinejoin="round" />
      <Texte x={420} y={106} c={GRIS} taille={13} anchor="start">t</Texte>
      <Texte x={220} y={214} c={GRIS} taille={14}>1 division horizontale = 0,50 ms</Texte>
    </Cadre>);
}
function HistogrammeMesures() {
  const v = ['9,7', '9,8', '9,9', '10,0', '10,1', '10,2', '10,3'], n = [1, 3, 6, 8, 6, 3, 1];
  return (
    <Cadre hauteur={250} titre="Histogramme d’une série de mesures d’une même grandeur : sept classes de valeurs de 9,7 à 10,3, avec le nombre de mesures par classe en ordonnée.">
      <line x1="50" y1="200" x2="420" y2="200" stroke={MUR} strokeWidth="3" /><line x1="50" y1="30" x2="50" y2="200" stroke={MUR} strokeWidth="3" />
      {[0, 2, 4, 6, 8].map(k => <g key={k}><line x1="46" y1={200 - k * 19} x2="420" y2={200 - k * 19} stroke="#e2e8f0" strokeWidth="1.5" /><Texte x={36} y={205 - k * 19} taille={13} c={GRIS}>{k}</Texte></g>)}
      {n.map((h, i) => <g key={i}><rect x={62 + i * 51} y={200 - h * 19} width="42" height={h * 19} fill="#93c5fd" stroke={MUR} strokeWidth="2" /><Texte x={83 + i * 51} y={222} taille={14}>{v[i]}</Texte></g>)}
      <Texte x={235} y={244} c={GRIS} taille={13}>valeur mesurée</Texte>
      <Texte x={20} y={22} c={GRIS} taille={13} anchor="start">nombre de mesures</Texte>
    </Cadre>);
}

// ── Terminale générale : courbes de titrage, décroissance, spectre IR ──
const AxesV = ({ ticks, y = 200, x0 = 50, pas = 17.5, titre = 'V (mL)' }) => <g>
  <line x1={x0} y1={y} x2={x0 + 20 * pas + 20} y2={y} stroke={MUR} strokeWidth="3" /><line x1={x0} y1="30" x2={x0} y2={y} stroke={MUR} strokeWidth="3" />
  {ticks.map(t => <g key={t}><line x1={x0 + t * pas} y1={y} x2={x0 + t * pas} y2={y + 6} stroke={MUR} strokeWidth="2.5" /><Texte x={x0 + t * pas} y={y + 24} taille={14}>{t}</Texte></g>)}
  <Texte x={x0 + 10 * pas} y={y + 44} c={GRIS} taille={13}>{titre}</Texte>
</g>;
function TitrageConductimetrique() {
  return (
    <Cadre hauteur={250} titre="Courbe d’un titrage conductimétrique : la conductivité σ, en ordonnée, en fonction du volume V de réactif titrant versé en mL, de 0 à 20 mL. La courbe est formée de deux segments de droite : elle décroît d’abord, change de pente, puis croît.">
      <AxesV ticks={[0, 5, 10, 15, 20]} />
      <polyline points="50,60 260,152 400,100" fill="none" stroke={COTE} strokeWidth="3.5" strokeLinejoin="round" />
      <Texte x={20} y={24} c={GRIS} taille={13} anchor="start">σ</Texte>
    </Cadre>);
}
function TitragePh() {
  const pts = []; for (let V = 0; V <= 20; V += 0.25) { const pH = 7 + 5.6 * Math.tanh((V - 12) / 1.3) + (V - 12) * 0.03; pts.push(`${50 + V * 17.5},${200 - pH * 12}`); }
  return (
    <Cadre hauteur={250} titre="Courbe d’un titrage pH-métrique : le pH, en ordonnée de 0 à 14, en fonction du volume V de base versé en mL de 0 à 20. Le pH augmente lentement, subit un saut brusque, puis se stabilise.">
      <AxesV ticks={[0, 5, 10, 15, 20]} />
      {[0, 4, 8, 12].map(k => <g key={k}><line x1="46" y1={200 - k * 12} x2="410" y2={200 - k * 12} stroke="#e2e8f0" strokeWidth="1.5" /><Texte x={34} y={205 - k * 12} taille={13} c={GRIS}>{k}</Texte></g>)}
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="3.5" strokeLinejoin="round" />
      <Texte x={20} y={24} c={GRIS} taille={13} anchor="start">pH</Texte>
    </Cadre>);
}
function CourbeDecroissance() {
  const pts = []; for (let t = 0; t <= 40; t += 1) pts.push(`${50 + t * 8.5},${200 - 160 * Math.exp(-Math.LN2 * t / 8)}`);
  return (
    <Cadre hauteur={250} titre="Décroissance exponentielle : la fraction de noyaux radioactifs restants N sur N0, en ordonnée de 0 à 1, en fonction du temps t en jours, de 0 à 40 jours.">
      <line x1="50" y1="200" x2="410" y2="200" stroke={MUR} strokeWidth="3" /><line x1="50" y1="30" x2="50" y2="200" stroke={MUR} strokeWidth="3" />
      {[0, 10, 20, 30, 40].map(t => <g key={t}><line x1={50 + t * 8.5} y1="200" x2={50 + t * 8.5} y2="206" stroke={MUR} strokeWidth="2.5" /><Texte x={50 + t * 8.5} y={224} taille={14}>{t}</Texte></g>)}
      {[0, 0.25, 0.5, 0.75, 1].map(f => <g key={f}><line x1="46" y1={200 - f * 160} x2="410" y2={200 - f * 160} stroke={f === 0.5 ? '#94a3b8' : '#e2e8f0'} strokeWidth="1.5" strokeDasharray={f === 0.5 ? '6 4' : ''} /><Texte x={30} y={205 - f * 160} taille={13} c={GRIS}>{String(f).replace('.', ',')}</Texte></g>)}
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="3.5" />
      <Texte x={215} y={246} c={GRIS} taille={13}>t (jours)</Texte><Texte x={20} y={20} c={GRIS} taille={13} anchor="start">N / N₀</Texte>
    </Cadre>);
}
function SpectreIR() {
  const bandes = [[3000, 330, 0.55], [1710, 40, 0.9], [1250, 50, 0.45], [2900, 40, 0.25]];
  const pts = []; for (let k = 4000; k >= 600; k -= 10) { let d = 0; for (const [c, w, a] of bandes) d += a * Math.exp(-Math.pow((k - c) / w, 2)); pts.push(`${30 + (4000 - k) / 3400 * 380},${30 + 140 * Math.min(d, 0.95)}`); }
  return (
    <Cadre hauteur={250} titre="Spectre infrarouge d’un composé organique : transmittance en ordonnée, nombre d’onde de 4000 à 600 cm moins 1 en abscisse, décroissant de gauche à droite. Une bande large apparaît entre 3300 et 2500, une bande fine et profonde vers 1710, une bande moyenne vers 1250.">
      <line x1="30" y1="30" x2="30" y2="180" stroke={MUR} strokeWidth="3" /><line x1="30" y1="30" x2="410" y2="30" stroke={MUR} strokeWidth="3" />
      {[4000, 3000, 2000, 1500, 1000].map(k => <g key={k}><line x1={30 + (4000 - k) / 3400 * 380} y1="30" x2={30 + (4000 - k) / 3400 * 380} y2="24" stroke={MUR} strokeWidth="2.5" /><Texte x={30 + (4000 - k) / 3400 * 380} y={16} taille={13}>{k}</Texte></g>)}
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="3" strokeLinejoin="round" />
      <Texte x={220} y={206} c={GRIS} taille={13}>nombre d’onde (cm⁻¹) — transmittance : 100 % en haut</Texte>
    </Cadre>);
}

function ChargeRC() {
  const pts = []; for (let t = 0; t <= 5.2; t += 0.1) pts.push(`${50 + t * 70},${200 - 150 * (1 - Math.exp(-t / 1.2))}`);
  return (
    <Cadre hauteur={250} titre="Charge d’un condensateur : la tension u C aux bornes du condensateur, en ordonnée, croît de 0 jusqu’à la valeur E de la source ; le temps t est en abscisse. La courbe monte vite au début, puis de plus en plus lentement vers la droite horizontale en pointillés qui représente E.">
      <line x1="50" y1="200" x2="420" y2="200" stroke={MUR} strokeWidth="3" /><line x1="50" y1="30" x2="50" y2="200" stroke={MUR} strokeWidth="3" />
      <line x1="46" y1="50" x2="420" y2="50" stroke="#94a3b8" strokeWidth="2" strokeDasharray="7 5" />
      <Texte x={30} y={55} taille={15}>E</Texte><Texte x={30} y={205} taille={15}>0</Texte>
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="3.5" />
      <Texte x={235} y={232} c={GRIS} taille={13}>temps t</Texte><Texte x={24} y={22} c={GRIS} taille={13} anchor="start">uC</Texte>
    </Cadre>);
}

function ProfilDeuxVoies() {
  const R = 'M40,140 L90,140 ';
  return (
    <Cadre hauteur={260} titre="Profil énergétique à deux voies à partir des mêmes réactifs. La voie vers le produit 1,2 a une barrière d’activation plus basse mais conduit à un produit d’énergie plus haute ; la voie vers le produit 1,4 a une barrière plus haute mais conduit à un produit plus stable. L’énergie est en ordonnée, l’avancement de la réaction en abscisse.">
      <line x1="30" y1="220" x2="430" y2="220" stroke={MUR} strokeWidth="3" /><line x1="30" y1="20" x2="30" y2="220" stroke={MUR} strokeWidth="3" />
      <Texte x={24} y={16} c={GRIS} taille={13} anchor="start">énergie</Texte><Texte x={380} y={240} c={GRIS} taille={13}>avancement</Texte>
      <line x1="45" y1="140" x2="105" y2="140" stroke={COTE} strokeWidth="4" /><Texte x={75} y={158} taille={14}>réactifs</Texte>
      <path d="M105,140 C145,140 150,80 185,80 C220,80 225,120 260,120" fill="none" stroke="#2563eb" strokeWidth="3" />
      <line x1="260" y1="120" x2="320" y2="120" stroke="#2563eb" strokeWidth="4" /><Texte x={345} y={116} c="#2563eb" taille={14}>produit 1,2</Texte>
      <path d="M105,140 C150,140 165,40 205,40 C245,40 260,190 300,190" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="1 0" />
      <line x1="300" y1="190" x2="360" y2="190" stroke="#dc2626" strokeWidth="4" /><Texte x={395} y={186} c="#dc2626" taille={14}>produit 1,4</Texte>
    </Cadre>);
}

function SpectreRmnEster() {
  const x = d => 410 - d * 70;
  const raies = (d, ints, ecart) => ints.map((h, i) => { const xx = x(d) + (i - (ints.length - 1) / 2) * ecart; return <line key={d + '-' + i} x1={xx} y1="180" x2={xx} y2={180 - h * 28} stroke={COTE} strokeWidth="3" />; });
  return (
    <Cadre hauteur={250} titre="Spectre RMN du proton : un quadruplet à 4,1 ppm qui intègre pour 2 H, un singulet à 2,0 ppm pour 3 H et un triplet à 1,2 ppm pour 3 H. L’axe des déplacements chimiques est orienté de la gauche vers la droite, de 5 à 0 ppm.">
      <line x1="30" y1="180" x2="430" y2="180" stroke={MUR} strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map(d => <g key={d}><line x1={x(d)} y1="180" x2={x(d)} y2="188" stroke={MUR} strokeWidth="2" /><Texte x={x(d)} y={206} c={GRIS} taille={13}>{d}</Texte></g>)}
      {raies(4.1, [1, 3, 3, 1], 7)}{raies(2.0, [4.5], 0)}{raies(1.2, [1, 2, 1], 7)}
      <Texte x={x(4.1)} y={82} taille={14}>2 H</Texte><Texte x={x(2.0)} y={46} taille={14}>3 H</Texte><Texte x={x(1.2)} y={112} taille={14}>3 H</Texte>
      <Texte x={230} y={236} c={GRIS} taille={13}>δ (ppm)</Texte>
    </Cadre>);
}

const DESSINS = { venturi: Venturi, conservation: Conservation, cuve: Cuve, vases: Vases, 'conduite-verticale': ConduiteVerticale, 'pompe-reservoirs': PompeReservoirs, vanne: Vanne, 'paroi-couches': ParoiCouches, 'echangeur-profils': EchangeurProfils, 'pac-schema': PacSchema, 'diagramme-binaire': DiagrammeBinaire, 'circuit-derivation': CircuitDerivation, 'circuit-serie': CircuitSerie, 'livre-table': LivreTable, 'lentille-objet': LentilleObjet, 'chrono-positions': ChronoPositions, 'refraction-angles': RefractionAngles, 'signal-sonore': SignalSonore, 'histogramme-mesures': HistogrammeMesures, 'titrage-conductimetrique': TitrageConductimetrique, 'titrage-ph': TitragePh, 'courbe-decroissance': CourbeDecroissance, 'spectre-ir': SpectreIR, 'charge-rc': ChargeRC, 'profil-deux-voies': ProfilDeuxVoies, 'spectre-rmn-ester': SpectreRmnEster, ...DESSINS_2, ...DESSINS_3, ...DESSINS_4, ...DESSINS_5, ...DESSINS_6, ...DESSINS_7, ...DESSINS_8, ...DESSINS_DOIGT, ...DESSINS_THERMIQUE, ...DESSINS_TENSIO, ...DESSINS_MILIEUX, ...DESSINS_MOUILLAGE, ...DESSINS_SOLUBILITE, ...DESSINS_MATIERE, ...DESSINS_MOUVEMENT, ...DESSINS_SIGNAUX, ...DESSINS_PROCEDE, ...DESSINS_SEPARATION, ...DESSINS_SOLUTIONS, ...DESSINS_IONS, ...DESSINS_SIGNAL, ...DESSINS_VAGUES, ...DESSINS_PCM, ...DESSINS_PCM2, ...DESSINS_PREMIERE, ...DESSINS_PREMIERE2, ...DESSINS_PREMIERE3, ...DESSINS_TERMINALE, ...DESSINS_TERMINALE2, ...DESSINS_BTS, ...DESSINS_BTS2, ...DESSINS_BTS3, ...DESSINS_STI1, ...DESSINS_STI1B, ...DESSINS_STI2, ...DESSINS_GESTES, ...DESSINS_STL1A, ...DESSINS_STL1B, ...DESSINS_STL1C, ...DESSINS_STL1D, ...DESSINS_STI1M, ...DESSINS_STI2M, ...DESSINS_STLW, ...DESSINS_BTSW, ...DESSINS_BB1, ...DESSINS_VRAIS };

// Schéma d'une question : rien si la clé est inconnue (ancienne question, autre version du site)
// hauteurMax : plafond de hauteur du dessin (écran de projection : le schéma, l'énoncé et la ligne « ont répondu » doivent tenir ensemble)
export function FigureDirect({ cle, largeurMax = 460, hauteurMax, style }) {
  const D = DESSINS[cle];
  if (!D) return null;
  return <div data-figure-direct={cle} style={{ width: '100%', maxWidth: largeurMax, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 8, boxSizing: 'border-box', ...(hauteurMax ? { '--fig-hmax': hauteurMax } : null), ...style }}><D /></div>;
}
