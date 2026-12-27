/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de 2GT (circuits, lumière, son, mesures) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', EAU = '#cfe6fb', SOL = '#d6d3d1';
const Ligne = ({ titre, texte, sous, taille = 28 }) => (
  <Cadre hauteur={sous ? 120 : 80} titre={titre}><Texte x={220} y={50} taille={taille} gras>{texte}</Texte>{sous && <Texte x={220} y={98} taille={20}>{sous}</Texte>}</Cadre>);
const ligne = (titre, texte, sous, taille) => function Fig() { return <Ligne titre={titre} texte={texte} sous={sous} taille={taille} />; };
const Resistor = ({ titre, haut, bas }) => (
  <Cadre hauteur={150} titre={titre}>
    <path d="M40,70 H150 M290,70 H400" stroke={MUR} strokeWidth="4" /><rect x="150" y="50" width="140" height="40" fill="#f1f5f9" stroke={MUR} strokeWidth="3" />
    <Fleche x1={60} y1={70} x2={120} y2={70} c={COTE} e={4} /><Texte x={90} y={55} taille={18} gras c={COTE}>I</Texte><Texte x={220} y={38} taille={20} gras>{haut}</Texte><Texte x={220} y={128} taille={21} gras>{bas}</Texte>
  </Cadre>);
const OhmU = () => <Resistor titre="Résistor de 220 ohms traversé par un courant de 0,050 ampère ; tension à trouver." haut="R = 220 Ω" bas="I = 0,050 A · U = ?" />;
const OhmI = () => <Resistor titre="Résistor de 47 ohms soumis à une tension de 6,0 volts ; intensité à trouver." haut="R = 47 Ω" bas="U = 6,0 V · I = ?" />;
const OhmDouble = () => <Resistor titre="Un résistor de résistance constante dont on double la tension." haut="R constante" bas="U → 2 U · I → ?" />;
const Capteur = ({ titre, nom, action }) => (
  <Cadre hauteur={150} titre={titre}>
    <circle cx="220" cy="70" r="42" fill="#fef9c3" stroke={MUR} strokeWidth="3" /><path d="M60,70 H178 M262,70 H380" stroke={MUR} strokeWidth="4" /><Texte x={220} y={78} taille={21} gras>{nom}</Texte><Texte x={220} y={140} taille={20} gras c={COTE}>{action}</Texte>
  </Cadre>);
const Ctn = () => <Capteur titre="Une thermistance CTN alimentée sous tension constante : sa résistance diminue quand la température augmente." nom="CTN" action="R diminue quand θ augmente" />;
const Ldr = () => <Capteur titre="Une photorésistance que l’on éclaire davantage." nom="LDR" action="plus de lumière : R ?" />;
const Lune = () => (
  <Cadre hauteur={150} titre="La distance Terre-Lune vaut 3,84 fois 10 puissance 8 mètres.">
    <circle cx="70" cy="60" r="40" fill="#60a5fa" stroke={MUR} /><circle cx="380" cy="60" r="18" fill={SOL} stroke={MUR} /><Fleche x1={120} y1={60} x2={355} y2={60} c={COTE} e={4} />
    <Texte x={240} y={45} taille={20} gras>d = 3,84×10⁸ m</Texte><Texte x={240} y={90} taille={18}>c = 3,00×10⁸ m·s⁻¹</Texte><Texte x={70} y={130} taille={18} gras>Terre</Texte><Texte x={380} y={130} taille={18} gras>Lune</Texte>
  </Cadre>);
const Orage = ({ d }) => (
  <Cadre hauteur={160} titre={d ? 'Le tonnerre est entendu 6,0 secondes après l’éclair ; le son va à 340 mètres par seconde.' : 'On voit l’éclair avant d’entendre le tonnerre.'}>
    <ellipse cx="90" cy="40" rx="60" ry="28" fill="#cbd5e1" stroke={MUR} /><path d="M95,62 L75,100 h18 L78,140" fill="none" stroke="#f59e0b" strokeWidth="6" />
    <circle cx="370" cy="90" r="14" fill={COTE} /><path d="M370,104 v35 M352,115 h36" stroke={MUR} strokeWidth="5" />
    <Texte x={230} y={75} taille={19} gras>{d ? 'tonnerre 6,0 s après' : 'éclair vu, puis'}</Texte><Texte x={230} y={105} taille={19} gras>{d ? 'son : 340 m·s⁻¹' : 'tonnerre entendu'}</Texte>
  </Cadre>);
const OrageVu = () => <Orage />;
const OrageD = () => <Orage d />;
const Lampe = ({ titre, texte }) => (
  <Cadre hauteur={150} titre={titre}><circle cx="220" cy="55" r="40" fill="#fde047" stroke={MUR} strokeWidth="3" /><path d="M205,95 h30 v18 h-30 z" fill={GRIS} />{[[140, 55], [300, 55], [165, 10], [275, 10]].map(([x, y]) => <Fleche key={x} x1={220 + (x - 220) * 0.6} y1={55 + (y - 55) * 0.6} x2={x} y2={y} c="#f59e0b" />)}<Texte x={220} y={142} taille={20} gras>{texte}</Texte></Cadre>);
const Filament = () => <Lampe titre="Une lampe à filament incandescent." texte="filament incandescent" />;
const Sodium = () => <Lampe titre="Une lampe à vapeur de sodium." texte="vapeur de sodium" />;
const Spectres = () => (
  <Cadre hauteur={170} titre="Spectre d’une étoile avec des raies noires, au-dessus du spectre d’émission de l’hydrogène : les raies sont aux mêmes longueurs d’onde.">
    <defs><linearGradient id="arc"><stop offset="0" stopColor="#6d28d9" /><stop offset=".25" stopColor="#2563eb" /><stop offset=".5" stopColor="#16a34a" /><stop offset=".72" stopColor="#facc15" /><stop offset="1" stopColor="#dc2626" /></linearGradient></defs>
    <rect x="20" y="28" width="400" height="40" fill="url(#arc)" /><rect x="20" y="108" width="400" height="40" fill="#0f172a" />
    {[[68, '#8b5cf6'], [96, '#3b82f6'], [160, '#22d3ee'], [342, '#ef4444']].map(([x, c]) => <g key={x}><rect x={x} y="28" width="5" height="40" fill="#0f172a" /><rect x={x} y="108" width="5" height="40" fill={c} /></g>)}
    <Texte x={20} y={20} anchor="start" taille={16} gras>étoile</Texte><Texte x={20} y={100} anchor="start" taille={16} gras>hydrogène (laboratoire)</Texte>
  </Cadre>);
const Visible = () => (
  <Cadre hauteur={110} titre="La lumière visible, du violet au rouge ; ses longueurs d’onde sont à trouver."><defs><linearGradient id="arc2"><stop offset="0" stopColor="#6d28d9" /><stop offset=".3" stopColor="#2563eb" /><stop offset=".55" stopColor="#16a34a" /><stop offset=".75" stopColor="#facc15" /><stop offset="1" stopColor="#dc2626" /></linearGradient></defs><rect x="60" y="20" width="320" height="45" fill="url(#arc2)" /><Texte x={60} y={95} taille={20} gras>λ = ?</Texte><Texte x={380} y={95} taille={20} gras>λ = ?</Texte></Cadre>);
const Prisme = () => (
  <Cadre hauteur={180} titre="Un faisceau de lumière blanche traverse un prisme.">
    <path d="M220,15 L290,150 H150 Z" fill={EAU} stroke={MUR} strokeWidth="3" /><Fleche x1={30} y1={110} x2={180} y2={88} c={GRIS} e={5} /><Texte x={75} y={80} taille={18} gras>lumière blanche</Texte><Texte x={375} y={100} taille={32} gras c={COTE}>?</Texte>
  </Cadre>);
const Oeil = () => (
  <Cadre hauteur={180} titre="Un œil regarde un objet de plus en plus proche ; le cristallin s’adapte.">
    <circle cx="320" cy="90" r="75" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><ellipse cx="260" cy="90" rx="14" ry="36" fill={EAU} stroke={MUR} strokeWidth="2.5" /><path d="M60,120 V60" stroke={COTE} strokeWidth="7" /><Fleche x1={80} y1={90} x2={170} y2={90} c={MUR} e={4} />
    <Texte x={90} y={150} taille={18} gras>objet qui s’approche</Texte><Texte x={260} y={175} taille={17} gras>cristallin ?</Texte>
  </Cadre>);
const AirEau = () => <AirVerre milieu="eau" q="rayon dans l’eau ?" />;
const AirVerre = ({ milieu = 'verre', q = 'v ?' }) => (
  <Cadre hauteur={180} titre={`La lumière passe de l’air dans ${milieu === 'eau' ? 'l’eau' : 'le verre'}.`}>
    <rect x="20" y="90" width="400" height="80" fill={EAU} /><path d="M20,90 H420" stroke={MUR} strokeWidth="3" /><path d="M220,20 V165" stroke={GRIS} strokeDasharray="6 5" /><Fleche x1={120} y1={20} x2={220} y2={90} c={COTE} e={4} />
    <Texte x={60} y={75} taille={20} gras>air</Texte><Texte x={60} y={150} taille={20} gras>{milieu}</Texte><Texte x={310} y={140} taille={22} gras c={COTE}>{q}</Texte>
  </Cadre>);
const Lentille = ({ x = 220 }) => <g><path d={`M20,95 H420`} stroke={GRIS} strokeDasharray="6 5" /><path d={`M${x},20 V170`} stroke={MUR} strokeWidth="4" /><Fleche x1={x} y1={50} x2={x} y2={18} /><Fleche x1={x} y1={140} x2={x} y2={172} /></g>;
const Image2f = () => (
  <Cadre hauteur={185} titre="Un objet placé à plus de deux fois la distance focale d’une lentille convergente.">
    <Lentille /><Fleche x1={50} y1={95} x2={50} y2={45} c={COTE} e={6} />{[[150, 'F'], [290, 'F′'], [80, '2F']].map(([x, t]) => <g key={t}><circle cx={x} cy="95" r="4" fill={MUR} /><Texte x={x} y={118} taille={18} gras>{t}</Texte></g>)}<Texte x={50} y={35} taille={18} gras c={COTE}>objet</Texte><Texte x={345} y={60} taille={22} gras>image ?</Texte>
  </Cadre>);
const Vide = () => (
  <Cadre hauteur={150} titre="Un réveil qui sonne sous une cloche dans laquelle on a fait le vide.">
    <path d="M140,135 V60 a80,55 0 0 1 160,0 V135" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><circle cx="220" cy="105" r="26" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><path d="M220,105 v-16 M220,105 l12,6" stroke={MUR} strokeWidth="3" /><path d="M120,137 H320" stroke={MUR} strokeWidth="5" /><Texte x={220} y={55} taille={19} gras>vide</Texte>
  </Cadre>);
const Guitare = () => (
  <Cadre hauteur={150} titre="Une guitare : une corde tendue sur une caisse de résonance.">
    <ellipse cx="140" cy="80" rx="80" ry="55" fill="#d97706" stroke={MUR} strokeWidth="3" /><circle cx="150" cy="80" r="20" fill="#451a03" /><rect x="215" y="70" width="180" height="20" fill="#a16207" stroke={MUR} /><path d="M80,80 H395" stroke="#fff" strokeWidth="3" /><Texte x={140} y={148} taille={19} gras>caisse</Texte><Texte x={320} y={55} taille={19} gras>corde</Texte>
  </Cadre>);
const onde = (x0, y0, l, amp, n, forme) => Array.from({ length: l + 1 }, (_, i) => { const p = i / l * n * 2 * Math.PI; return `${i ? 'L' : 'M'}${x0 + i},${(y0 - amp * (forme ? Math.sin(p) + 0.45 * Math.sin(3 * p) : Math.sin(p))).toFixed(1)}`; }).join('');
const Timbres = () => (
  <Cadre hauteur={170} titre="Deux signaux de même période et de même amplitude, mais de formes différentes.">
    <path d={onde(60, 45, 340, 28, 3)} fill="none" stroke={BLEU} strokeWidth="3" /><path d={onde(60, 125, 340, 28, 3, true)} fill="none" stroke={COTE} strokeWidth="3" /><Texte x={30} y={52} taille={20} gras>1</Texte><Texte x={30} y={132} taille={20} gras>2</Texte>
  </Cadre>);
const Audible = () => (
  <Cadre hauteur={110} titre="Axe des fréquences : le domaine audible est à délimiter."><Fleche x1={20} y1={50} x2={420} y2={50} c={MUR} /><rect x="120" y="35" width="180" height="30" fill="#bbf7d0" opacity=".8" /><Texte x={210} y={25} taille={19} gras>audible</Texte><Texte x={120} y={90} taille={20} gras c={COTE}>?</Texte><Texte x={300} y={90} taille={20} gras c={COTE}>?</Texte><Texte x={415} y={90} anchor="end" taille={17}>f (Hz)</Texte></Cadre>);
const Concert = () => (
  <Cadre hauteur={110} titre="Quatre situations et leurs niveaux sonores : concert 110 dB, conversation 60 dB, bibliothèque 30 dB, murmure 20 dB.">
    {[['concert', '110 dB'], ['discussion', '60 dB'], ['biblio', '30 dB'], ['murmure', '20 dB']].map(([t, n], i) => <g key={t}><rect x={10 + 107 * i} y="15" width="97" height="80" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={58 + 107 * i} y={50} taille={18} gras>{t}</Texte><Texte x={58 + 107 * i} y={80} taille={17}>{n}</Texte></g>)}
  </Cadre>);
const Niveau = () => <Ligne titre="Le niveau d’intensité sonore augmente de 10 décibels." texte="L → L + 10 dB" sous="intensité sonore I → ?" />;
const Table = () => (
  <Cadre hauteur={130} titre="Cinq mesures de la longueur d’une table en centimètres.">
    {['120,2', '120,4', '120,1', '120,3', '120,0'].map((t, i) => <g key={t}><rect x={12 + 84 * i} y="20" width="76" height="55" rx="10" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={50 + 84 * i} y={56} taille={20} gras>{t}</Texte></g>)}<Texte x={220} y={112} taille={19}>longueur de la table (cm)</Texte>
  </Cadre>);
const Chronos = () => (
  <Cadre hauteur={140} titre="La même durée mesurée avec un chronomètre au centième, puis avec l’aiguille d’une horloge.">
    <circle cx="110" cy="65" r="48" fill="#f1f5f9" stroke={MUR} strokeWidth="3" /><Texte x={110} y={73} taille={20} gras>12,47 s</Texte><circle cx="330" cy="65" r="48" fill="#fff" stroke={MUR} strokeWidth="3" /><path d="M330,65 L330,28" stroke={MUR} strokeWidth="4" />
    <Texte x={110} y={133} taille={18} gras>chronomètre</Texte><Texte x={330} y={133} taille={18} gras>horloge à aiguille</Texte>
  </Cadre>);
const Intervalle = ({ m, v }) => (
  <Cadre hauteur={130} titre={`Résultat ${v} mètres par seconde carrée avec une incertitude-type de 0,05 ; valeur de référence 9,81.`}>
    <Texte x={220} y={45} taille={24} gras>m = {v} m·s⁻²</Texte><Texte x={220} y={80} taille={22} gras>u = 0,05 m·s⁻²</Texte><Texte x={220} y={115} taille={20} c={COTE}>référence : {m}</Texte>
  </Cadre>);
const Ref1 = () => <Intervalle v="9,78" m="9,81 m·s⁻²" />;
const Ref2 = () => <Intervalle v="9,50" m="9,81 m·s⁻²" />;
// « Montre du doigt »
const Voltmetres = () => (
  <Cadre hauteur={220} titre="Une boucle avec un générateur et une lampe ; trois voltmètres proposés : A en dérivation aux bornes de la lampe, B inséré dans la boucle, C relié par une seule borne.">
    <path d="M60,60 H180 M260,60 H380 V170 H60 V60" fill="none" stroke={MUR} strokeWidth="3" /><circle cx="220" cy="60" r="18" fill="#fde047" stroke={MUR} strokeWidth="3" /><path d="M180,60 H202 M238,60 H260" stroke={MUR} strokeWidth="3" /><Texte x={220} y={95} taille={16}>lampe</Texte>
    <path d="M180,60 V22 H202 M238,22 H260 V60" fill="none" stroke={BLEU} strokeWidth="3" /><circle cx="220" cy="22" r="18" fill="#fff" stroke={BLEU} strokeWidth="3" /><Texte x={220} y={29} taille={18} gras>V</Texte><Texte x={275} y={20} taille={20} gras>A</Texte>
    <circle cx="380" cy="115" r="18" fill="#fff" stroke={BLEU} strokeWidth="3" /><Texte x={380} y={122} taille={18} gras>V</Texte><Texte x={415} y={122} taille={20} gras>B</Texte>
    <path d="M110,170 V138" stroke={BLEU} strokeWidth="3" /><circle cx="110" cy="120" r="18" fill="#fff" stroke={BLEU} strokeWidth="3" /><Texte x={110} y={127} taille={18} gras>V</Texte><Texte x={145} y={127} taille={20} gras>C</Texte>
    <path d="M50,100 H70 M40,125 H80" stroke={MUR} strokeWidth="5" /><rect x="52" y="105" width="16" height="15" fill="#fff" />
  </Cadre>);
const Rayons = () => (
  <Cadre hauteur={200} titre="Trois rayons issus d’un point B vers une lentille convergente : un parallèle à l’axe, un passant par le centre optique, un passant par le foyer objet.">
    <Lentille /><circle cx="140" cy="95" r="4" fill={MUR} /><Texte x={135} y={88} taille={18} gras>F</Texte><circle cx="300" cy="95" r="4" fill={MUR} /><Texte x={303} y={88} taille={18} gras>F′</Texte>
    <path d="M60,45 H220" stroke={COTE} strokeWidth="3" /><path d="M60,45 L220,95" stroke={BLEU} strokeWidth="3" /><path d="M60,45 L220,158" stroke="#15803d" strokeWidth="3" />
    <Texte x={45} y={50} taille={19} gras>B</Texte><Texte x={180} y={36} taille={19} gras c={COTE}>1</Texte><Texte x={190} y={76} taille={19} gras c={BLEU}>2</Texte><Texte x={175} y={150} taille={19} gras c="#15803d">3</Texte>
  </Cadre>);
const Signaux = () => (
  <Cadre hauteur={260} titre="Trois signaux sonores sur la même durée : A a peu de périodes et une grande amplitude, B beaucoup de périodes, C une petite amplitude et peu de périodes.">
    <path d={onde(60, 45, 340, 32, 3)} fill="none" stroke={BLEU} strokeWidth="3" /><path d={onde(60, 130, 340, 24, 8)} fill="none" stroke={BLEU} strokeWidth="3" /><path d={onde(60, 215, 340, 10, 3)} fill="none" stroke={BLEU} strokeWidth="3" />
    {['A', 'B', 'C'].map((t, i) => <Texte key={t} x={30} y={52 + 85 * i} taille={22} gras>{t}</Texte>)}
  </Cadre>);

export const DESSINS_SIGNAUX = {
  'g4-ohm-u': OhmU, 'g4-ohm-i': OhmI, 'g4-ohm-double': OhmDouble, 'g4-ctn': Ctn, 'g4-ldr': Ldr,
  'g4-serie': ligne('Un circuit en série : une seule boucle.', 'circuit en série', 'une seule boucle : I ?'),
  'g4-lune': Lune, 'g4-eclair': OrageVu, 'g4-filament': Filament, 'g4-sodium': Sodium, 'g4-etoile': Spectres, 'g4-visible': Visible, 'g4-prisme': Prisme,
  'g4-indice': ligne('Vitesse dans le verre 2,0 fois 10 puissance 8 mètres par seconde ; dans le vide 3,0 fois 10 puissance 8.', 'verre : v = 2,0×10⁸ m·s⁻¹', 'vide : c = 3,0×10⁸ m·s⁻¹'),
  'g4-eau': ligne('Indice de l’eau 1,33 ; vitesse dans le vide 3,00 fois 10 puissance 8 mètres par seconde.', 'eau : n = 1,33', 'c = 3,00×10⁸ m·s⁻¹'),
  'g4-grandissement': ligne('Objet de 4,0 cm à 30 cm de la lentille ; image à 15 cm.', 'AB = 4,0 cm · OA = 30 cm', 'OA′ = 15 cm', 26),
  'g4-taille': ligne('Objet de 4,0 cm, grandissement 0,50.', 'AB = 4,0 cm', 'γ = 0,50 · A′B′ = ?'),
  'g4-cristallin': Oeil, 'g4-air-verre': AirVerre, 'g4-air-eau': AirEau, 'g4-image': Image2f,
  'g4-vide': Vide, 'g4-guitare': Guitare, 'g4-orage': OrageD,
  'g4-son-air': ligne('Vitesse du son dans l’air à 20 degrés.', 'son dans l’air, 20 °C', 'v = ?'),
  'g4-la': ligne('Le la d’un diapason : 440 hertz.', 'diapason : f = 440 Hz', 'T = ?'),
  'g4-timbres': Timbres, 'g4-audible': Audible, 'g4-niveaux': Concert, 'g4-dix-db': Niveau,
  'g4-85': ligne('Exposition à partir de 85 décibels.', 'à partir de 85 dB', 'quel risque pour l’audition ?'),
  'g4-table': Table, 'g4-chronos': Chronos,
  'g4-u': ligne('16 mesures, écart-type 0,20 centimètre.', 'n = 16 · s = 0,20 cm', 'u = ?'),
  'g4-n4': ligne('On passe de n à 4 n mesures.', 'n mesures → 4 n mesures', 'u → ?'),
  'g4-ecriture': ligne('Moyenne 12,347 cm ; incertitude-type 0,052 cm.', 'moyenne : 12,347 cm', 'u = 0,052 cm'),
  'g4-ref1': Ref1, 'g4-ref2': Ref2,
  'doigt-voltmetres': Voltmetres, 'doigt-trois-rayons': Rayons, 'doigt-trois-sons': Signaux,
};
