/* eslint-disable react-refresh/only-export-components */
// Vrais dessins qui remplacent les cartes de texte quand la question porte sur un montage, un tracé ou une géométrie
// (demande de Nils, 27 déc. 2026). Mêmes clés que les cartes ; aucun dessin ne donne la réponse.
import { MUR, COTE, GRIS, TXT, Texte as T, Fleche, Cadre } from './figuresCommun';

const EAU = '#bfdbfe', HUILE = '#fde68a', METAL = '#94a3b8', BLEU = '#1d4ed8', ROUGE = '#b91c1c', VERT = '#15803d';
const F = (h, titre, contenu) => function Fig() { return <Cadre hauteur={h} titre={titre}>{contenu}</Cadre>; };
const L = ({ x1, y1, x2, y2, c = MUR, w = 3, d }) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={d} strokeLinecap="round"/>;
const P = ({ d, c = MUR, w = 3, f = 'none', dash }) => <path d={d} fill={f} stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash}/>;
const R = ({ x, y, w, h, f = 'none', c = MUR, rx = 4, sw = 2.5 }) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={f} stroke={c} strokeWidth={sw}/>;
const trace = (n, a, b, fx, fy) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return `${i ? 'L' : 'M'}${fx(x).toFixed(1)},${fy(x).toFixed(1)}`; }).join(' ');
const Axes = ({ x = 60, y = 190, l = 340, h = 160, ax, ay }) => <g><Fleche x1={x} y1={y} x2={x + l + 16} y2={y} c={MUR}/><Fleche x1={x} y1={y} x2={x} y2={y - h - 14} c={MUR}/>
  <T x={x + l} y={y + 34} anchor="end">{ax}</T><T x={x + 8} y={y - h - 12} anchor="start">{ay}</T></g>;

// ── Chimie : montages et verrerie ──
const Electrolyseur = F(220, 'Électrolyseur : générateur relié à deux électrodes plongées dans une solution ; on désigne l’électrode reliée à la borne moins', <>
  <R x={170} y={14} w={100} h={40} f="#fff"/><T x={190} y={41} taille={24} gras c={ROUGE}>+</T><T x={250} y={41} taille={24} gras c={BLEU}>−</T>
  <P d="M170,34 H130 V90"/><P d="M270,34 H310 V90"/>
  <P d="M80,100 V200 H360 V100"/><rect x="83" y="120" width="274" height="77" fill={EAU}/>
  <R x={122} y={90} w={16} h={90} f={METAL}/><R x={302} y={90} w={16} h={90} f={METAL}/>
  <Fleche x1={392} y1={140} x2={326} y2={140}/><T x={396} y={162} taille={18} gras c={COTE}>?</T></>);
const Gaz = F(230, 'Électrolyse de l’eau : deux tubes retournés au-dessus des électrodes recueillent le dihydrogène et le dioxygène', <>
  <P d="M50,110 V200 H390 V110"/><rect x="53" y="130" width="334" height="67" fill={EAU}/>
  {[[130, 'H₂'], [270, 'O₂']].map(([x, g]) => <g key={g}><P d={`M${x - 24},170 V50 Q${x},22 ${x + 24},50 V170`} f="#fff"/><rect x={x - 22} y="120" width="44" height="50" fill={EAU}/><T x={x} y={70} taille={20} gras>{g}</T><T x={x} y={104} taille={18} c={COTE} gras>V = ?</T><R x={x - 6} y={160} w={12} h={32} f={METAL}/></g>)}
  <T x={220} y={224} taille={17}>2 H₂O → 2 H₂ + O₂</T></>);
const Ampoule = F(250, 'Ampoule à décanter contenant deux phases non miscibles', <>
  <P d="M150,40 H230 C270,80 268,130 205,190 V215 M150,40 C110,80 112,130 175,190 V215" f="none"/>
  <path d="M131,80 C128,105 134,130 158,156 H222 C246,130 252,105 249,80 Z" fill={HUILE}/><path d="M158,156 L175,172 V190 H205 V172 L222,156 Z M190,190 V190" fill={EAU}/>
  <L x1={158} y1={156} x2={222} y2={156} w={2}/><R x={172} y={196} w={36} h={12} f={METAL}/><R x={170} y={24} w={40} h={16} f={METAL}/>
  <L x1={232} y1={112} x2={285} y2={112} c={GRIS} w={1.5}/><T x={292} y={117} anchor="start">phase du haut ?</T><L x1={210} y1={172} x2={285} y2={172} c={GRIS} w={1.5}/><T x={292} y={177} anchor="start">phase du bas ?</T>
  <T x={14} y={236} anchor="start">cyclohexane : d = 0,78</T><T x={426} y={236} anchor="end">eau : d = 1,00</T></>);
const Ballon = ({ x, y }) => <g><circle cx={x} cy={y} r="34" fill="#fff" stroke={MUR} strokeWidth="3"/><path d={`M${x - 32},${y + 8} A34,34 0 0 0 ${x + 32},${y + 8} Z`} fill={EAU}/><R x={x - 44} y={y + 36} w={88} h={20} f="#475569"/></g>;
const Distillation = F(260, 'Distillation simple : ballon chauffé, tête de colonne avec thermomètre, réfrigérant incliné, erlenmeyer', <>
  <Ballon x={90} y={180}/><P d="M80,148 V70 M100,148 V100 M80,70 H100 V80"/><L x1={90} y1={36} x2={90} y2={94} c={ROUGE} w={6}/><circle cx="90" cy="94" r="7" fill={ROUGE}/>
  <P d="M100,86 L330,172 M94,104 L322,190"/><P d="M140,86 L292,143 L278,180 L126,123 Z" c={BLEU} w={2.5}/>
  <P d="M340,176 V196 L374,238 H296 L326,196 V182" /><T x={108} y={46} anchor="start" gras c={COTE}>thermomètre ?</T><T x={226} y={104} anchor="start">réfrigérant à eau</T></>);
const Reflux = F(260, 'Chauffage à reflux : ballon chauffé surmonté d’un réfrigérant vertical', <>
  <Ballon x={220} y={185}/><P d="M208,153 V24 M232,153 V24"/><R x={194} y={46} w={52} h={88} c={BLEU}/><Fleche x1={300} y1={120} x2={250} y2={120} c={BLEU}/><T x={306} y={125} anchor="start">eau froide</T><T x={306} y={220} anchor="start">chauffage</T></>);
const Buchner = F(230, 'Filtration sous vide : entonnoir Büchner contenant des cristaux, sur une fiole reliée à la trompe à vide', <>
  <P d="M160,30 V70 H210 V96 M280,30 V70 H230 V96"/><R x={163} y={56} w={114} h={14} f="#fff" rx={2}/>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <R key={i} x={170 + i * 13} y={46 + (i % 2) * 3} w={10} h={9} f="#fff" sw={1.5}/>)}
  <P d="M195,96 H245 L300,200 H140 Z"/><Fleche x1={262} y1={126} x2={360} y2={126} c={GRIS}/><T x={366} y={112} taille={14}>vide</T><T x={300} y={52} anchor="start">cristaux</T></>);
const plaque = (taches, titre, cotes) => F(250, titre, <>
  <R x={150} y={14} w={140} h={224} f="#fff"/><L x1={150} y1={210} x2={290} y2={210} d="6 5" w={2}/><L x1={150} y1={40} x2={290} y2={40} d="6 5" w={2} c={BLEU}/>
  {taches.map(([x, y]) => <ellipse key={y} cx={x} cy={y} rx="11" ry="8" fill="#7c3aed"/>)}<circle cx="220" cy="210" r="4" fill={TXT}/>
  <T x={300} y={45} anchor="start" c={BLEU}>front du solvant</T><T x={300} y={215} anchor="start">ligne de dépôt</T>
  {cotes && <><Fleche x1={132} y1={210} x2={132} y2={125} double/><T x={124} y={172} anchor="end" gras c={COTE}>3 cm</T><Fleche x1={60} y1={210} x2={60} y2={40} double/><T x={52} y={96} anchor="end" gras c={COTE}>6 cm</T></>}</>);
const Titrage = F(260, 'Titrage : burette de soude au-dessus d’un bécher contenant 10 mL d’acide ; équivalence à 15 mL', <>
  <R x={206} y={10} w={28} h={130} f={EAU}/><P d="M214,140 L220,162 L226,140"/><R x={196} y={140} w={48} h={8} f={METAL}/>
  <P d="M170,165 V240 H270 V165"/><rect x="173" y="200" width="94" height="38" fill="#fecaca"/>
  <T x={248} y={40} anchor="start" gras>soude 0,10 mol/L</T><T x={248} y={66} anchor="start">V_E = 15 mL</T><T x={284} y={215} anchor="start" gras>acide 10 mL</T><T x={284} y={238} anchor="start">c = ?</T></>);
const IR = F(230, 'Spectre infrarouge avec une bande forte vers 1 700 cm⁻¹', <>
  <Axes ax="nombre d’ondes (cm⁻¹)" ay="transmittance"/><P c={BLEU} d={trace(160, 4000, 600, s => 60 + (4000 - s) / 3400 * 340, s => 50 + 15 * Math.exp(-(((s - 2950) / 70) ** 2)) + 110 * Math.exp(-(((s - 1700) / 45) ** 2)) + 40 * Math.exp(-(((s - 1200) / 60) ** 2)))}/>
  {[4000, 3000, 2000, 1000].map(s => <g key={s}><L x1={60 + (4000 - s) / 10} y1={190} x2={60 + (4000 - s) / 10} y2={196} w={2}/><T x={60 + (4000 - s) / 10} y={210} taille={13}>{s}</T></g>)}
  <Fleche x1={336} y1={186} x2={296} y2={166}/></>);
const Fiole = F(240, 'Une fiole jaugée marquée In et une pipette jaugée marquée Ex', <>
  <P d="M106,24 V110 C60,130 56,210 80,214 H156 C180,210 176,130 130,110 V24" f="none"/><rect x="72" y="176" width="92" height="36" fill={EAU}/><L x1={102} y1={66} x2={134} y2={66} c={COTE} w={2}/><T x={118} y={160} taille={20} gras>In</T><T x={118} y={234}>fiole jaugée</T>
  <P d="M310,16 V80 C288,90 288,140 310,150 L316,208 M326,16 V80 C348,90 348,140 326,150 L320,208"/><L x1={306} y1={48} x2={330} y2={48} c={COTE} w={2}/><T x={318} y={121} taille={18} gras>Ex</T><T x={318} y={234}>pipette jaugée</T></>);
const Rectif = F(260, 'Colonne de rectification : alimentation F, distillat D, résidu W et reflux en tête', <>
  <R x={150} y={50} w={60} h={160} f="#fff" rx={16}/>{[80, 110, 140, 170].map(y => <L key={y} x1={154} y1={y} x2={206} y2={y} d="5 5" w={2}/>)}
  <Fleche x1={60} y1={130} x2={148} y2={130}/><T x={60} y={118} anchor="start" gras>F</T>
  <P d="M180,50 V26 H260"/><circle cx="278" cy="26" r="18" fill="#fff" stroke={BLEU} strokeWidth="3"/><P d="M296,26 H330 V70"/><Fleche x1={330} y1={70} x2={212} y2={70} c={BLEU}/><T x={270} y={92} c={BLEU} gras>reflux L</T><Fleche x1={330} y1={36} x2={420} y2={36}/><T x={380} y={24} gras>D</T>
  <P d="M180,210 V238 H250"/><Fleche x1={250} y1={238} x2={330} y2={238}/><T x={344} y={243} gras>W</T></>);
const DSC = F(230, 'Thermogramme DSC d’un polymère : un saut de la ligne de base et deux pics de sens opposés', <>
  <Axes ax="température →" ay="flux de chaleur"/><P c={BLEU} d={trace(170, 0, 100, t => 60 + 3.4 * t, t => 130 - 22 / (1 + Math.exp(-(t - 22) / 1.2)) - 55 * Math.exp(-(((t - 48) / 4) ** 2)) + 55 * Math.exp(-(((t - 76) / 4) ** 2)))}/>
  <T x={134} y={90} gras c={COTE}>?</T></>);
const Rupture = F(200, 'Après la rupture, les deux pièces collées gardent de la colle sur leur face', <>
  {[[30, 'face 1'], [150, 'face 2']].map(([y, n]) => <g key={n}><R x={90} y={y} w={260} h={30} f={METAL}/><P f="#f59e0b" c="#b45309" w={2} d={n === 'face 1' ? `M90,${y + 30} l20,14 30,-6 40,12 35,-10 45,8 40,-9 50,7 v-16 Z` : `M90,${y} l20,-12 30,8 40,-14 35,8 45,-10 40,11 50,-9 v18 Z`}/><T x={368} y={y + 22} anchor="start">{n}</T></g>)}
  <T x={220} y={106} gras c={COTE}>pièces séparées</T></>);
const courbeTraction = (titre, contenu) => F(230, titre, <><Axes ax="allongement ε" ay="contrainte σ"/>{contenu}</>);
const Elastique = courbeTraction('Courbe de traction : une partie droite au début, puis une courbe jusqu’à la rupture', <>
  <P c={BLEU} d="M60,190 L150,80 C190,35 260,40 370,62"/><R x={56} y={74} w={100} h={120} c={COTE} sw={2}/><T x={162} y={176} anchor="start" gras c={COTE}>domaine élastique</T><T x={370} y={52} taille={22} c={ROUGE} gras>×</T></>);
const Ductile = courbeTraction('Deux courbes de traction : le matériau A casse à 2 % d’allongement, le matériau B à 25 %', <>
  <P c={BLEU} d="M60,190 L86,50"/><T x={90} y={46} anchor="start" gras c={BLEU}>A</T><P c={ROUGE} d="M60,190 L96,112 C130,70 250,80 372,96"/><T x={380} y={92} gras c={ROUGE}>B</T>
  <L x1={86} y1={50} x2={86} y2={190} d="4 4" w={1.5} c={GRIS}/><L x1={372} y1={96} x2={372} y2={190} d="4 4" w={1.5} c={GRIS}/><T x={88} y={208} taille={14}>2 %</T><T x={372} y={208} taille={14}>25 %</T></>);
const Quadrillage = F(220, 'Test du quadrillage : un revêtement incisé en petits carrés', <>
  <R x={90} y={20} w={260} h={180} f="#93c5fd"/>{[0, 1, 2, 3, 4, 5].map(i => <g key={i}><L x1={160 + i * 24} y1={50} x2={160 + i * 24} y2={170} w={2}/><L x1={160} y1={50 + i * 24} x2={280} y2={50 + i * 24} w={2}/></g>)}<T x={220} y={214}>revêtement incisé</T></>);
const Phases = F(230, 'Diagramme pression-température d’un corps pur : trois domaines séparés par trois courbes qui se rejoignent en un point', <>
  <Axes ax="température T" ay="pression P"/><P d="M180,120 C150,160 110,182 70,188 M180,120 L196,36 M180,120 C240,105 300,80 360,44"/><circle cx="180" cy="120" r="7" fill={COTE}/><T x={192} y={140} anchor="start" gras c={COTE}>point triple</T>
  <T x={110} y={90} gras>solide</T><T x={260} y={60} gras>liquide</T><T x={300} y={160} gras>gaz</T></>);

// ── Ondes et optique ──
const Noeuds = F(190, 'Onde stationnaire : des nœuds et des ventres ; 15 cm entre deux nœuds voisins', <>
  <P c={BLEU} d={trace(160, 0, 3, u => 40 + 120 * u, u => 80 - 46 * Math.sin(Math.PI * u))}/><P c={BLEU} dash="6 5" d={trace(160, 0, 3, u => 40 + 120 * u, u => 80 + 46 * Math.sin(Math.PI * u))}/>
  {[0, 1, 2, 3].map(i => <circle key={i} cx={40 + 120 * i} cy={80} r="6" fill={COTE}/>)}<Fleche x1={160} y1={146} x2={280} y2={146} double/><T x={220} y={172} gras c={COTE}>15 cm</T></>);
const TubeAir = F(160, 'Tuyau sonore ouvert à gauche et fermé à droite', <>
  <P w={5} d="M60,40 H360 V120 H60"/><T x={60} y={142}>ouvert</T><T x={360} y={142}>fermé</T><T x={335} y={87} taille={24} gras c={COTE}>?</T></>);
const Tuyaux = F(190, 'Deux tuyaux de même longueur L : l’un ouvert aux deux bouts, l’autre fermé à un bout', <>
  <P w={5} d="M80,30 H340 M80,70 H340"/><P w={5} d="M80,110 H340 V150 H80"/><T x={392} y={56}>ouvert</T><T x={392} y={136}>fermé</T><Fleche x1={80} y1={172} x2={340} y2={172} double/><T x={210} y={188} gras c={COTE}>L</T></>);
const Miroir = F(210, 'Rayon arrivant sur un miroir plan avec un angle de 30 degrés par rapport à la normale', <>
  <L x1={60} y1={180} x2={380} y2={180} w={5}/>{Array.from({ length: 16 }, (_, i) => <L key={i} x1={70 + i * 20} y1={184} x2={60 + i * 20} y2={198} w={1.5}/>)}
  <L x1={220} y1={180} x2={220} y2={20} d="7 6" w={2}/><T x={228} y={28} anchor="start">normale</T><Fleche x1={140} y1={41.4} x2={220} y2={180}/><P d="M220,120 A60,60 0 0 0 190,128" c={COTE}/><T x={194} y={112} gras c={COTE}>30°</T></>);
const Interface = (n1, n2, h, b, rasant) => F(230, `Rayon dans ${h} arrivant sur la surface de séparation avec ${b}`, <>
  <rect x="30" y={n1 > 1.2 ? 20 : 120} width="380" height="100" fill={EAU}/><L x1={30} y1={120} x2={410} y2={120}/><L x1={220} y1={24} x2={220} y2={216} d="7 6" w={2}/>
  <Fleche x1={rasant ? 70 : 135} y1={rasant ? 95 : 40} x2={220} y2={120}/><T x={40} y={46} anchor="start" gras>{h} : n = {String(n1).replace('.', ',')}</T><T x={40} y={204} anchor="start" gras>{b} : n = {String(n2).replace('.', ',')}</T><T x={262} y={170} taille={24} gras c={COTE}>?</T></>);
const Plan = F(200, 'Un objet placé à 40 cm devant un miroir plan', <>
  <L x1={270} y1={20} x2={270} y2={170} w={5}/>{Array.from({ length: 8 }, (_, i) => <L key={i} x1={274} y1={32 + i * 19} x2={286} y2={22 + i * 19} w={1.5}/>)}<Fleche x1={110} y1={150} x2={110} y2={60} c={VERT}/><T x={110} y={46} gras>objet</T>
  <Fleche x1={110} y1={176} x2={270} y2={176} double/><T x={190} y={196} gras c={COTE}>40 cm</T><T x={270} y={14}>miroir</T></>);
const Concave = F(210, 'Miroir concave de sommet S et de centre C ; rayon R = 2,0 m', <>
  <L x1={30} y1={110} x2={400} y2={110} d="10 6" w={1.5}/><P w={5} d="M323,25 A220,220 0 0 1 323,195"/><circle cx="120" cy="110" r="5" fill={TXT}/><T x={120} y={134}>C</T><T x={354} y={134}>S</T>
  <Fleche x1={120} y1={160} x2={340} y2={160} double/><T x={230} y={184} gras c={COTE}>R = 2,0 m</T><Fleche x1={40} y1={60} x2={180} y2={60}/><Fleche x1={40} y1={84} x2={180} y2={84}/></>);
const Newton = F(230, 'Télescope de Newton : miroir concave au fond du tube, miroir plan incliné, oculaire sur le côté', <>
  <P d="M30,70 H200 M240,70 H390 V180 H30"/><P w={6} d="M384,78 Q366,125 384,172"/><L x1={204} y1={142} x2={236} y2={108} w={6}/><R x={204} y={34} w={32} h={36} f={METAL}/>
  <Fleche x1={6} y1={95} x2={90} y2={95}/><Fleche x1={6} y1={156} x2={90} y2={156}/><T x={380} y={200} anchor="end">miroir objectif</T><T x={180} y={132} anchor="end">miroir plan</T><T x={246} y={46} anchor="start">oculaire</T><T x={30} y={200} anchor="start">lumière d’une étoile</T></>);
const Fibre = F(190, 'Fibre optique : un cœur d’indice 1,48 entouré d’une gaine d’indice 1,46 ; un rayon entre dans le cœur', <>
  <R x={120} y={40} w={300} h={110} f="#e2e8f0"/><R x={120} y={68} w={300} h={54} f={EAU}/><Fleche x1={40} y1={130} x2={120} y2={95}/><T x={270} y={101} gras>cœur n = 1,48</T><T x={270} y={60}>gaine n = 1,46</T><T x={270} y={142}>gaine n = 1,46</T></>);
const Polars = F(200, 'Lumière passant par un polariseur vertical puis par un analyseur dont l’axe est horizontal', <>
  <Fleche x1={10} y1={100} x2={90} y2={100}/>{[[130, 'polariseur', true], [290, 'analyseur', false]].map(([x, n, v]) => <g key={n}><ellipse cx={x} cy={100} rx="32" ry="70" fill="#e0e7ff" stroke={MUR} strokeWidth="2.5"/>{v ? <Fleche x1={x} y1={145} x2={x} y2={55} double/> : <Fleche x1={x - 24} y1={100} x2={x + 24} y2={100} double/>}<T x={x} y={192}>{n}</T></g>)}
  <Fleche x1={170} y1={100} x2={250} y2={100}/><Fleche x1={332} y1={100} x2={410} y2={100}/><T x={392} y={82} taille={24} gras c={COTE}>?</T></>);
const Disque = F(220, 'Coupe d’un disque optique : un creux dans la surface réfléchissante, éclairé par un laser', <>
  <rect x="40" y="70" width="360" height="90" fill="#e0e7ff"/><P w={5} d="M40,160 H180 V130 H260 V160 H400"/><Fleche x1={220} y1={14} x2={220} y2={126} c={ROUGE}/><T x={232} y={36} anchor="start" c={ROUGE}>laser λ = 780 nm</T><T x={60} y={98} anchor="start">disque n = 1,5</T><Fleche x1={290} y1={130} x2={290} y2={160} double/><T x={300} y={151} anchor="start" gras c={COTE}>p = ?</T><T x={220} y={200}>creux</T></>);
const Lentille = ({ x, h = 75 }) => <g><Fleche x1={x} y1={120} x2={x} y2={120 - h} c={BLEU}/><Fleche x1={x} y1={120} x2={x} y2={120 + h} c={BLEU}/></g>;
const Axe = () => <L x1={14} y1={120} x2={426} y2={120} d="10 6" w={1.5}/>;
const Foyers = ({ x, f }) => <g>{[[-f, 'F'], [f, 'F’']].map(([d, n]) => <g key={n}><L x1={x + d} y1={113} x2={x + d} y2={127} w={2}/><T x={x + d} y={146}>{n}</T></g>)}</g>;
const Image = F(220, 'Lentille convergente de distance focale 10 cm et objet placé à 30 cm', <>
  <Axe/><Lentille x={240}/><Foyers x={240} f={50}/><Fleche x1={90} y1={120} x2={90} y2={70} c={VERT}/><T x={90} y={58} gras>objet</T><Fleche x1={90} y1={196} x2={240} y2={196} double/><T x={165} y={216} gras c={COTE}>30 cm</T><T x={340} y={50}>f’ = 10 cm</T></>);
const Loupe = F(220, 'Loupe : l’objet est placé entre le foyer F et la lentille', <>
  <Axe/><Lentille x={250}/><Foyers x={250} f={110}/><Fleche x1={200} y1={120} x2={200} y2={85} c={VERT}/><T x={200} y={72} gras>objet</T></>);
const Auto = F(220, 'Autocollimation : objet, lentille puis miroir plan ; l’image se forme à côté de l’objet', <>
  <Axe/><Lentille x={220}/><Fleche x1={80} y1={120} x2={80} y2={74} c={VERT}/><T x={80} y={62} gras>objet</T><L x1={340} y1={45} x2={340} y2={195} w={5}/><T x={340} y={34}>miroir</T><Fleche x1={80} y1={176} x2={220} y2={176} double/><T x={150} y={198} gras c={COTE}>d = ?</T></>);
const Oeil = F(220, 'Œil myope : des rayons venus de loin se croisent avant la rétine', <>
  <circle cx="260" cy="110" r="90" fill="#fff" stroke={MUR} strokeWidth="3"/><ellipse cx="180" cy="110" rx="12" ry="38" fill={EAU} stroke={MUR} strokeWidth="2.5"/>
  {[80, 140].map(y => <g key={y}><Fleche x1={20} y1={y} x2={180} y2={y}/><L x1={180} y1={y} x2={300} y2={110} c={COTE} w={2.5}/><L x1={300} y1={110} x2={346} y2={110 + (110 - y) * 0.38} c={COTE} w={2.5}/></g>)}<T x={358} y={115} anchor="start">rétine</T><T x={180} y={190}>cristallin</T></>);

// ── Capteurs, cinétique ──
const Etalonnage = F(230, 'Courbe d’étalonnage : la sortie du capteur en fonction de la grandeur d’entrée', <>
  <Axes ax="grandeur d’entrée" ay="sortie"/><P c={BLEU} d="M80,178 C150,150 220,100 380,46"/>{[[110, 165], [180, 130], [260, 92], [340, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={COTE}/>)}<T x={300} y={168}>points : étalons</T></>);
const Carac = F(230, 'Caractéristique du capteur : la tension U augmente en ligne droite avec la température ; la mesure vaut 1,5 V', <>
  <Axes ax="θ (°C)" ay="U (V)"/><P c={BLEU} d="M60,160 L380,40"/><L x1={60} y1={100} x2={220} y2={100} d="6 5" w={2} c={COTE}/><T x={52} y={105} anchor="end" gras c={COTE}>1,5</T><T x={52} y={165} anchor="end">0,5</T><T x={222} y={214} gras c={COTE}>θ = ?</T></>);
const Hyst = F(230, 'Sortie en tout ou rien avec deux seuils : allumage à 19 °C et arrêt à 21 °C', <>
  <Axes ax="température" ay="chauffage"/><P c={BLEU} d="M70,70 H270 V170 M370,170 H170 V70"/><T x={52} y={75} anchor="end" taille={14}>marche</T><T x={52} y={175} anchor="end" taille={14}>arrêt</T><Fleche x1={210} y1={70} x2={240} y2={70} c={BLEU}/><Fleche x1={250} y1={170} x2={220} y2={170} c={BLEU}/><T x={170} y={212} gras c={COTE}>19 °C</T><T x={270} y={212} gras c={COTE}>21 °C</T></>);
const concentration = (titre, contenu) => F(240, titre, <><Axes ax="t (min)" ay="c (mol/L)" y={200}/>{contenu}</>);
const Tangente = concentration('Concentration d’un réactif en fonction du temps ; un point de la courbe est marqué', <>
  <P c={BLEU} d={trace(80, 0, 36, t => 60 + t * 9.4, t => 200 - 150 * Math.exp(-t / 17.31))}/><circle cx={60 + 10 * 9.4} cy={200 - 150 * Math.exp(-10 / 17.31)} r="7" fill={COTE}/><T x={172} y={104} anchor="start" gras c={COTE}>instant t</T></>);
const Demi = concentration('Concentration d’un réactif : 0,20 mol/L au départ, décroissante ; lecture tous les 4 minutes', <>
  {[4, 8, 12, 16, 20, 24].map(t => <g key={t}><L x1={60 + t * 13} y1={50} x2={60 + t * 13} y2={200} w={1} c="#cbd5e1"/><T x={60 + t * 13} y={218} taille={14}>{t}</T></g>)}
  {[0.05, 0.1, 0.15, 0.2].map(c => <g key={c}><L x1={60} y1={200 - c * 750} x2={385} y2={200 - c * 750} w={1} c="#cbd5e1"/><T x={52} y={205 - c * 750} anchor="end" taille={14}>{c.toFixed(2).replace('.', ',')}</T></g>)}
  <P c={BLEU} d={trace(100, 0, 25, t => 60 + t * 13, t => 200 - 150 * 2 ** (-t / 12))}/></>);

export const DESSINS_VRAIS = {
  'wa-w1-electrodes0': Electrolyseur, 'wa-w1-electrodes1': Gaz, 'wa-w2-noeuds1': Noeuds, 'wa-w2-air5': TubeAir, 'wa-w2-tuyau6': Tuyaux,
  'wa-w4-reflexion0': Miroir, 'wa-w4-limite1': Interface(1, 1.33, 'air', 'eau', true), 'wa-w4-totale2': Interface(1.33, 1, 'eau', 'air'),
  'wa-w5-plan0': Plan, 'wa-w5-concave1': Concave, 'wa-w5-newton2': Newton, 'wa-w6-guidage6': Fibre, 'wa-w7-analyseur1': Polars, 'wa-w7-profondeur6': Disque, 'wa-w9-diagramme0': Phases,
  'wb-wa-inex0': Fiole, 'wb-wc-extraction3': Ampoule, 'wb-wc-rectification10': Rectif, 'wb-wc-purete8': Buchner, 'wb-wd-dsc5': DSC, 'wb-wf-tests1': Quadrillage, 'wb-wf-rupture2': Rupture, 'wb-wf-traction3': Elastique, 'wb-wf-proprietes4': Ductile,
  'tr-s1a-phases': Ampoule, 'tr-s1a-thermo': Distillation, 'tr-s1a-reflux': Reflux, 'tr-s1a-lavage': Buchner, 'tr-s1a-conc': Titrage, 'tr-s1a-ir': IR,
  'tr-s1a-rf': plaque([[220, 125]], 'Chromatogramme : la tache a parcouru 3 cm, le front du solvant 6 cm', true), 'tr-s1a-purete': plaque([[220, 90], [220, 160]], 'Chromatogramme du produit : deux taches sur le même dépôt'),
  'ts-s1b-image': Image, 'ts-s1b-loupe': Loupe, 'ts-s1b-focale': Auto, 'ts-s1b-myopie': Oeil, 'ts-s1b-courbe': Etalonnage, 'ts-s1b-carac': Carac, 'ts-s1b-hyst': Hyst,
  'tu-s1c-tangente': Tangente, 'tu-s1c-demi': Demi,
};
