/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct « Transferts thermiques » (TSTL). Règle : les données sur le dessin, l'énoncé très court,
// gros caractères (téléphone), et le dessin ne donne jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const ROUGE = '#b91c1c', BLEU = '#1d4ed8';
const CHAUD = '#fee2e2', FROID = '#dbeafe', MURET = '#d6d3d1', LAINE = '#fde68a';

const Boite = ({ x, y, l, h, fond, children }) => <g><rect x={x} y={y} width={l} height={h} rx="10" fill={fond} stroke={MUR} strokeWidth="3" />{children}</g>;
const Flamme = ({ x, y }) => <path d={`M${x},${y} c-16,-6 -14,-24 0,-36 c2,12 16,14 14,26 c-1,7 -7,10 -14,10 Z`} fill="#f97316" />;

function Soleil() {
  return (
    <Cadre hauteur={170} titre="Le Soleil, à gauche, et la Terre, à droite, séparés par du vide. Une flèche marquée « énergie » va du Soleil à la Terre.">
      <rect x="0" y="0" width="440" height="170" rx="12" fill="#0f172a" />
      <circle cx="62" cy="85" r="44" fill="#fbbf24" /><circle cx="378" cy="85" r="26" fill="#38bdf8" /><path d="M362,76 q12,-10 22,2 q-4,12 -14,10 Z M376,96 q10,0 14,6 l-10,6 Z" fill="#22c55e" />
      <Fleche x1={118} y1={85} x2={340} y2={85} c="#fbbf24" />
      <Texte x={229} y={72} c="#fde68a" taille={20} gras>énergie</Texte><Texte x={229} y={116} c="#cbd5e1" taille={19}>vide</Texte>
      <Texte x={62} y={152} c="#fff" taille={18}>Soleil</Texte><Texte x={378} y={136} c="#fff" taille={18}>Terre</Texte>
    </Cadre>);
}

function Radiateur() {
  return (
    <Cadre hauteur={230} titre="Une pièce avec un radiateur à gauche. L’air monte au-dessus du radiateur, avance sous le plafond, redescend à droite et revient au sol : des flèches dessinent une boucle.">
      <rect x="10" y="10" width="420" height="205" rx="8" fill="#f8fafc" stroke={MUR} strokeWidth="4" />
      <g fill="#cbd5e1" stroke={MUR} strokeWidth="2.5">{[30, 50, 70].map(x => <rect key={x} x={x} y="130" width="17" height="72" rx="7" />)}</g>
      <path d="M60,118 C60,30 90,38 220,38 C370,38 385,60 385,120 C385,195 330,190 200,190 L110,190" fill="none" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
      <g fill="#ea580c"><path d="M49,84 L60,62 L71,84 Z" /><path d="M208,27 L232,38 L208,49 Z" /><path d="M374,110 L385,134 L396,110 Z" /><path d="M140,179 L116,190 L140,201 Z" /></g>
      <Texte x={220} y={120} taille={21} gras>air</Texte>
    </Cadre>);
}

function Materiaux() {
  const m = [['bois', '0,15', '#e7c9a0'], ['béton', '1,4', MURET], ['acier', '50', '#cbd5e1'], ['cuivre', '390', '#f4b183']];
  return (
    <Cadre hauteur={150} titre="Quatre matériaux et leur conductivité thermique lambda en watt par mètre et par kelvin : bois 0,15 ; béton 1,4 ; acier 50 ; cuivre 390.">
      {m.map(([nom, v, c], i) => <Boite key={nom} x={8 + i * 108} y={12} l={100} h={96} fond={c}><Texte x={58 + i * 108} y={50} taille={20} gras>{nom}</Texte><Texte x={58 + i * 108} y={86} taille={23} gras>{v}</Texte></Boite>)}
      <Texte x={220} y={140} taille={18} c={GRIS}>conductivité λ (W·m⁻¹·K⁻¹)</Texte>
    </Cadre>);
}

function DeuxResistances() {
  const mur = (x, l, nom) => <g><rect x={x} y="45" width={l} height="90" fill={MURET} stroke={MUR} strokeWidth="3" /><Texte x={x + l / 2} y={98} taille={21} gras>{nom}</Texte>
    <Fleche x1={x - 48} y1={90} x2={x - 4} y2={90} /><Fleche x1={x + l + 4} y1={90} x2={x + l + 48} y2={90} /></g>;
  return (
    <Cadre hauteur={175} titre="Deux parois soumises au même écart de température : la première a une résistance thermique R, la seconde une résistance thermique 2 R. Les flux thermiques sont inconnus.">
      {mur(70, 36, 'R')}{mur(280, 72, '2R')}
      <Texte x={88} y={32} taille={20} gras c={COTE}>Φ₁</Texte><Texte x={316} y={32} taille={20} gras c={COTE}>Φ₂ = ?</Texte>
      <Texte x={220} y={164} taille={18} c={GRIS}>même écart de température ΔT</Texte>
    </Cadre>);
}

function MurBeton() {
  return (
    <Cadre hauteur={220} titre="Mur en béton : épaisseur e = 0,20 mètre, surface S = 10 mètres carrés, conductivité lambda = 1,0 watt par mètre et par kelvin. Sa résistance thermique est inconnue.">
      <path d="M150,45 L230,20 L280,20 L200,45 Z" fill="#e7e5e4" stroke={MUR} strokeWidth="3" strokeLinejoin="round" />
      <path d="M200,45 L280,20 V150 L200,175 Z" fill="#a8a29e" stroke={MUR} strokeWidth="3" strokeLinejoin="round" />
      <rect x="150" y="45" width="50" height="130" fill={MURET} stroke={MUR} strokeWidth="3" />
      <Fleche x1={150} y1={192} x2={200} y2={192} double /><Texte x={175} y={214} c={COTE} taille={20} gras>e = 0,20 m</Texte>
      <Texte x={292} y={70} anchor="start" taille={20} gras>S = 10 m²</Texte><Texte x={292} y={104} anchor="start" taille={20} gras>λ = 1,0</Texte>
      <Texte x={292} y={126} anchor="start" taille={15} c={GRIS}>W·m⁻¹·K⁻¹</Texte><Texte x={292} y={166} anchor="start" taille={22} gras c={COTE}>R = ?</Texte>
    </Cadre>);
}

function AjoutIsolant() {
  const fl = x => <Fleche x1={x} y1={105} x2={x + 40} y2={105} />;
  return (
    <Cadre hauteur={200} titre="Avant : un mur seul. Après : le même mur avec une couche de laine de verre en plus. L’écart de température est le même. La puissance thermique qui traverse est à comparer.">
      <Texte x={100} y={28} taille={20} gras>avant</Texte><Texte x={325} y={28} taille={20} gras>après</Texte>
      <rect x="80" y="45" width="40" height="120" fill={MURET} stroke={MUR} strokeWidth="3" />
      <rect x="285" y="45" width="40" height="120" fill={MURET} stroke={MUR} strokeWidth="3" /><rect x="325" y="45" width="40" height="120" fill={LAINE} stroke={MUR} strokeWidth="3" />
      {fl(34)}{fl(126)}{fl(239)}{fl(371)}
      <Texte x={345} y={188} taille={18}>+ laine</Texte><Texte x={212} y={112} taille={24} gras c={GRIS}>→</Texte>
    </Cadre>);
}

function SensParoi() {
  return (
    <Cadre hauteur={180} titre="Une paroi sépare un côté à 20 degrés d’un côté à 5 degrés. Le sens du transfert thermique est à trouver.">
      <rect x="20" y="20" width="170" height="140" fill={CHAUD} /><rect x="250" y="20" width="170" height="140" fill={FROID} /><rect x="190" y="20" width="60" height="140" fill={MURET} stroke={MUR} strokeWidth="3" />
      <Texte x={105} y={98} taille={28} gras c={ROUGE}>20 °C</Texte><Texte x={335} y={98} taille={28} gras c={BLEU}>5 °C</Texte><Texte x={220} y={100} taille={30} gras>?</Texte>
    </Cadre>);
}

// échangeur vu comme une boîte : ce qu'on connaît et ce qu'on cherche
const Donnees = ({ titre, lignes, cherche }) => (
  <Cadre hauteur={205} titre={titre}>
    <Boite x={20} y={45} l={190} h={90} fond="#e2e8f0"><Texte x={115} y={98} taille={21} gras>échangeur</Texte></Boite>
    <Fleche x1={60} y1={12} x2={60} y2={43} c={ROUGE} /><Texte x={72} y={32} anchor="start" taille={17} c={ROUGE}>chaud</Texte>
    <Fleche x1={60} y1={168} x2={60} y2={137} c={BLEU} /><Texte x={72} y={162} anchor="start" taille={17} c={BLEU}>froid</Texte>
    {lignes.map((l, i) => <Texte key={l} x={232} y={55 + i * 34} anchor="start" taille={21} gras>{l}</Texte>)}
    <Texte x={232} y={58 + lignes.length * 34} anchor="start" taille={25} gras c={COTE}>{cherche}</Texte>
  </Cadre>);
const Dimensionner = () => <Donnees titre="Échangeur : puissance P = 50 kilowatts, coefficient d’échange U = 800 watts par mètre carré et par kelvin, écart de température moyen 25 kelvins. La surface d’échange S est inconnue." lignes={['P = 50 kW', 'U = 800 W·m⁻²·K⁻¹', 'ΔT_{ml} = 25 K']} cherche="S = ?" />;
const EssaiU = () => <Donnees titre="Essai d’un échangeur : puissance P = 30 kilowatts, surface S = 1,5 mètre carré, écart de température moyen 20 kelvins. Le coefficient d’échange U est inconnu." lignes={['P = 30 kW', 'S = 1,5 m²', 'ΔT_{ml} = 20 K']} cherche="U = ?" />;

function Condenseur() {
  return (
    <Cadre hauteur={210} titre="Condenseur : de la vapeur d’eau à 100 degrés entre avec un débit de 0,020 kilogramme par seconde et ressort en eau liquide à 100 degrés.">
      <Boite x={130} y={55} l={180} h={100} fond="#e2e8f0" />
      <path d="M145,105 l22,-28 l24,56 l24,-56 l24,56 l24,-56 l24,56 l13,-28" fill="none" stroke={BLEU} strokeWidth="5" />
      <Fleche x1={30} y1={105} x2={126} y2={105} c={ROUGE} /><Fleche x1={314} y1={105} x2={410} y2={105} c={ROUGE} />
      <Texte x={70} y={60} taille={19} gras>vapeur</Texte><Texte x={70} y={84} taille={19}>100 °C</Texte>
      <Texte x={372} y={60} taille={19} gras>liquide</Texte><Texte x={372} y={84} taille={19}>100 °C</Texte>
      <Texte x={220} y={40} taille={19} gras>condenseur</Texte><Texte x={220} y={190} taille={20} gras>{'q_{m} = 0,020 kg·s⁻¹'}</Texte>
    </Cadre>);
}

const Chaudiere = ({ titre, haut, gauche, droite, bas }) => (
  <Cadre hauteur={230} titre={titre}>
    <Texte x={220} y={28} taille={20} gras>{haut}</Texte>
    <Boite x={160} y={50} l={120} h={135} fond="#e2e8f0"><Flamme x={220} y={160} /><Texte x={220} y={86} taille={18} gras>chaudière</Texte></Boite>
    <Fleche x1={50} y1={115} x2={156} y2={115} c={BLEU} /><Fleche x1={284} y1={115} x2={390} y2={115} c={ROUGE} />
    <Texte x={92} y={95} taille={21} gras c={BLEU}>{gauche}</Texte><Texte x={350} y={95} taille={21} gras c={ROUGE}>{droite}</Texte>
    <Texte x={220} y={216} taille={20} gras>{bas}</Texte>
  </Cadre>);
const ChaudiereEau = () => <Chaudiere titre="Une chaudière chauffe 500 kilogrammes d’eau de 15 à 65 degrés en une heure. La puissance est inconnue." haut="500 kg d’eau en 1 h" gauche="15 °C" droite="65 °C" bas="P = ?" />;
const ChaudiereVapeur = () => <Chaudiere titre="Une chaudière vaporise 100 kilogrammes d’eau par heure : l’eau entre liquide à 100 degrés et sort en vapeur à 100 degrés. La puissance est inconnue." haut="100 kg d’eau par heure" gauche="liquide" droite="vapeur" bas="à 100 °C    P = ?" />;
const ChaudiereGaz = () => <Chaudiere titre="Une chaudière fournit 60 kilowatts. Son combustible a un pouvoir calorifique de 50 millions de joules par kilogramme. Le débit de combustible est inconnu." haut="PC = 50×10⁶ J·kg⁻¹" gauche="gaz" droite="60 kW" bas="débit de gaz = ?" />;

function PacMaison() {
  return (
    <Cadre hauteur={200} titre="Une maison chauffée par une pompe à chaleur placée dehors : l’air extérieur à gauche, la pompe au milieu, la maison à droite. Les transferts d’énergie ne sont pas dessinés.">
      <rect x="10" y="10" width="190" height="180" rx="10" fill={FROID} /><Texte x={60} y={36} taille={19} gras>dehors</Texte><Texte x={60} y={62} taille={19}>5 °C</Texte>
      <path d="M255,80 L335,25 L415,80 V180 H255 Z" fill={CHAUD} stroke={MUR} strokeWidth="3" /><Texte x={335} y={110} taille={19} gras>maison</Texte><Texte x={335} y={138} taille={19}>20 °C</Texte>
      <Boite x={130} y={90} l={90} h={80} fond="#fff"><circle cx="175" cy="130" r="26" fill="none" stroke={MUR} strokeWidth="3" /><path d="M175,104 q18,14 0,26 q-18,12 0,26 M149,130 q14,-18 26,0 q12,18 26,0" fill="none" stroke={MUR} strokeWidth="2" /></Boite>
      <Texte x={175} y={82} taille={17} gras>PAC</Texte>
    </Cadre>);
}

function ChaudFroid() {
  return (
    <Cadre hauteur={180} titre="Un corps chaud à 60 degrés et un corps froid à 10 degrés. Le sens du transfert thermique est à discuter.">
      <Boite x={25} y={40} l={130} h={100} fond={CHAUD}><Texte x={90} y={82} taille={20} gras>chaud</Texte><Texte x={90} y={115} taille={24} gras c={ROUGE}>60 °C</Texte></Boite>
      <Boite x={285} y={40} l={130} h={100} fond={FROID}><Texte x={350} y={82} taille={20} gras>froid</Texte><Texte x={350} y={115} taille={24} gras c={BLEU}>10 °C</Texte></Boite>
      <Fleche x1={165} y1={90} x2={275} y2={90} double c={GRIS} /><Texte x={220} y={72} taille={28} gras>?</Texte>
    </Cadre>);
}

function Piston() {
  const corps = (x, y) => <g><rect x={x} y="30" width="80" height="140" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><rect x={x + 3} y={y} width="74" height="16" fill={MUR} /><path d={`M${x + 40},${y} V12`} stroke={MUR} strokeWidth="7" /></g>;
  return (
    <Cadre hauteur={205} titre="Une pompe à vélo : avant, le piston est haut ; après, il est poussé très vite vers le bas, le gaz occupe moins de place. La température après est inconnue.">
      {corps(70, 50)}{corps(290, 115)}
      {[[95, 105], [125, 130], [100, 152], [130, 92], [315, 145], [345, 160], [325, 160], [355, 142]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#0ea5e9" />)}
      <Fleche x1={220} y1={55} x2={220} y2={125} /><Texte x={220} y={150} taille={18} gras>très vite</Texte>
      <Texte x={110} y={196} taille={20} gras>θ₁</Texte><Texte x={330} y={196} taille={20} gras c={COTE}>θ₂ = ?</Texte>
    </Cadre>);
}

function PacGrandFroid() {
  const th = (x, t, h) => <g><rect x={x - 10} y="35" width="20" height="100" rx="10" fill="#fff" stroke={MUR} strokeWidth="3" /><rect x={x - 5} y={130 - h} width="10" height={h} fill={BLEU} /><circle cx={x} cy="142" r="17" fill={BLEU} stroke={MUR} strokeWidth="3" /><Texte x={x} y={190} taille={23} gras>{t}</Texte></g>;
  return (
    <Cadre hauteur={200} titre="Deux températures extérieures : plus 7 degrés et moins 10 degrés. La maison reste à 20 degrés.">
      <Texte x={220} y={22} taille={19} gras>dehors</Texte>{th(100, '+7 °C', 55)}{th(340, '−10 °C', 18)}
      <Texte x={220} y={95} taille={18}>maison : 20 °C</Texte><Texte x={220} y={125} taille={30} gras c={GRIS}>→</Texte>
    </Cadre>);
}

// ---------- pompe à chaleur : les quatre organes, sans leurs noms (« Montre du doigt ») ----------
function PacCycle() {
  return (
    <Cadre largeur={480} hauteur={340} titre="Circuit fermé d’une pompe à chaleur : en haut un serpentin dans la maison, en bas un serpentin dehors, à droite un moteur électrique qui entraîne une pompe à gaz, à gauche un robinet en forme de sablier. Le fluide circule dans le sens des flèches. Les organes ne sont pas nommés.">
      <rect x="10" y="8" width="460" height="130" rx="10" fill={CHAUD} /><rect x="10" y="202" width="460" height="130" rx="10" fill={FROID} />
      <Texte x={24} y={34} anchor="start" taille={19} gras>maison</Texte><Texte x={24} y={322} anchor="start" taille={19} gras>dehors</Texte>
      <path d="M110,170 V75 H160 M320,75 H380 V170 M380,170 V265 H320 M160,265 H110 V170" fill="none" stroke={MUR} strokeWidth="7" />
      <path d="M160,75 q14,-44 27,0 t27,0 t27,0 t27,0 t27,0 t25,0" fill="none" stroke={ROUGE} strokeWidth="7" />
      <path d="M160,265 q14,-44 27,0 t27,0 t27,0 t27,0 t27,0 t25,0" fill="none" stroke={BLEU} strokeWidth="7" />
      <circle cx="380" cy="170" r="34" fill="#fff" stroke={MUR} strokeWidth="4" /><path d="M364,188 L372,142 M396,188 L388,142" stroke={MUR} strokeWidth="4" />
      <path d="M414,170 H436" stroke={MUR} strokeWidth="6" /><circle cx="448" cy="170" r="16" fill="#e2e8f0" stroke={MUR} strokeWidth="3" /><Texte x={448} y={177} taille={19} gras>M</Texte>
      <path d="M88,148 H132 L88,192 H132 Z" fill="#fff" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <g fill={COTE}><path d="M248,30 l20,9 l-20,9 Z" /><path d="M232,292 l-20,9 l20,9 Z" /><path d="M370,238 l10,-20 l10,20 Z" /><path d="M100,100 l10,20 l10,-20 Z" /></g>
    </Cadre>);
}

export const DESSINS_THERMIQUE = {
  'th-soleil': Soleil, 'th-radiateur': Radiateur, 'th-materiaux': Materiaux, 'th-deux-resistances': DeuxResistances, 'th-mur-beton': MurBeton,
  'th-ajout-isolant': AjoutIsolant, 'th-sens-paroi': SensParoi, 'th-dimensionner': Dimensionner, 'th-essai-u': EssaiU, 'th-condenseur': Condenseur,
  'th-chaudiere-eau': ChaudiereEau, 'th-chaudiere-vapeur': ChaudiereVapeur, 'th-chaudiere-gaz': ChaudiereGaz, 'th-pac-maison': PacMaison,
  'th-chaud-froid': ChaudFroid, 'th-piston': Piston, 'th-grand-froid': PacGrandFroid, 'doigt-pac-cycle': PacCycle,
};
