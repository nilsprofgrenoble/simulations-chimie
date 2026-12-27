/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de 2GT (matière) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', EAU = '#cfe6fb', SOL = '#d6d3d1', VERT = '#15803d';
const Carte = ({ x, y = 15, l, h = 80, t, sous, c = EAU, taille = 26 }) => (
  <g><rect x={x} y={y} width={l} height={h} rx="12" fill={c} stroke={MUR} strokeWidth="2.5" /><Texte x={x + l / 2} y={y + (sous ? h / 2 : h / 2 + 9)} taille={taille} gras>{t}</Texte>{sous && <Texte x={x + l / 2} y={y + h - 14} taille={15}>{sous}</Texte>}</g>);
const Cartes = ({ titre, liste, taille }) => {
  const n = liste.length, l = (420 - 10 * (n - 1)) / n;
  return <Cadre hauteur={110} titre={titre}>{liste.map(([t, sous], i) => <Carte key={t + i} x={10 + i * (l + 10)} l={l} t={t} sous={sous} taille={taille} />)}</Cadre>;
};
const cartes = (titre, liste, taille) => function Fig() { return <Cartes titre={titre} liste={liste.map(x => [].concat(x))} taille={taille} />; };
const Ligne = ({ titre, texte, sous, c = MUR }) => (
  <Cadre hauteur={sous ? 120 : 80} titre={titre}><Texte x={220} y={50} taille={28} gras c={c}>{texte}</Texte>{sous && <Texte x={220} y={98} taille={21}>{sous}</Texte>}</Cadre>);
const ligne = (titre, texte, sous) => function Fig() { return <Ligne titre={titre} texte={texte} sous={sous} />; };

const Cristal = () => (
  <Cadre hauteur={180} titre="Un cristal de chlorure de sodium : des ions Na+ et Cl− alternés.">
    {[0, 1, 2].flatMap(j => [0, 1, 2, 3, 4, 5].map(i => { const na = (i + j) % 2 === 0; return <g key={i + '-' + j}><circle cx={70 + 60 * i} cy={32 + 58 * j} r={na ? 22 : 28} fill={na ? '#fde68a' : '#bbf7d0'} stroke={MUR} strokeWidth="2" /><Texte x={70 + 60 * i} y={38 + 58 * j} taille={16} gras>{na ? 'Na⁺' : 'Cl⁻'}</Texte></g>; }))}
  </Cadre>);
const nucleons = (cx, cy, p, n) => Array.from({ length: p + n }, (_, i) => { const a = i * 2.4, r = 9 * Math.sqrt(i), proton = i % 2 === 0 ? i / 2 < p : (i - 1) / 2 >= n; return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r="9" fill={proton ? '#f87171' : '#d1d5db'} stroke={MUR} strokeWidth="1.5" />; });
const Isotopes = () => (
  <Cadre hauteur={170} titre="Deux noyaux : le premier a 6 protons et 6 neutrons, le second 6 protons et 8 neutrons.">
    {nucleons(120, 70, 6, 6)}{nucleons(320, 70, 6, 8)}<Texte x={120} y={140} taille={18} gras>6 protons, 6 neutrons</Texte><Texte x={320} y={140} taille={18} gras>6 protons, 8 neutrons</Texte>
  </Cadre>);
const Z8 = () => (
  <Cadre hauteur={180} titre="Un atome de numéro atomique 8. La charge de son noyau est à trouver.">
    <circle cx="220" cy="90" r="80" fill="#eff6ff" stroke={GRIS} strokeDasharray="6 5" /><circle cx="220" cy="90" r="30" fill="#fecaca" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={97} taille={20} gras>Z = 8</Texte>
    <Texte x={355} y={50} taille={20} gras c={COTE}>charge ?</Texte><Fleche x1={320} y1={55} x2={250} y2={78} />
  </Cadre>);
const Atome = ({ tailles }) => (
  <Cadre hauteur={200} titre={tailles ? 'Atome de taille environ 10 puissance moins 10 mètre, noyau de taille environ 10 puissance moins 15 mètre. Schéma pas à l’échelle.' : 'Un atome : un noyau central entouré d’un nuage d’électrons.'}>
    <circle cx="180" cy="95" r="85" fill="#dbeafe" stroke={GRIS} strokeDasharray="6 5" /><circle cx="180" cy="95" r="12" fill="#dc2626" />
    {[[125, 60], [230, 55], [215, 145], [130, 135], [245, 105]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={BLEU} />)}
    <Fleche x1={340} y1={95} x2={198} y2={95} c={MUR} /><Texte x={355} y={90} anchor="start" taille={18} gras>noyau</Texte>
    {tailles && <><Texte x={355} y={115} anchor="start" taille={18}>10⁻¹⁵ m</Texte><Texte x={180} y={194} taille={17} gras>atome : 10⁻¹⁰ m (pas à l’échelle)</Texte></>}
    {!tailles && <Texte x={180} y={194} taille={17} gras>nuage d’électrons</Texte>}
  </Cadre>);
const AtomeMasse = () => <Atome />;
const AtomeTailles = () => <Atome tailles />;
const Periodique = () => (
  <Cadre hauteur={150} titre="Le fluor et le chlore ont chacun 7 électrons de valence.">
    <Carte x={110} l={100} h={90} t="F" taille={32} /><Carte x={230} l={100} h={90} t="Cl" taille={32} />
    <Texte x={220} y={138} taille={19}>7 électrons de valence chacun</Texte>
  </Cadre>);
const PointsGoutte = () => (
  <Cadre hauteur={150} titre="Une goutte d’eau contient un très grand nombre de molécules.">
    <path d="M90,15 C55,70 45,90 45,105 a45,42 0 0 0 90,0 C135,90 125,70 90,15 Z" fill={EAU} stroke={MUR} strokeWidth="2.5" />
    <circle cx="300" cy="75" r="65" fill={EAU} stroke={MUR} strokeWidth="2" />{Array.from({ length: 90 }, (_, i) => { const a = i * 2.4, r = 6.3 * Math.sqrt(i); return <circle key={i} cx={300 + r * Math.cos(a)} cy={75 + r * Math.sin(a)} r="3" fill={BLEU} />; })}
    <Fleche x1={140} y1={90} x2={225} y2={80} /><Texte x={185} y={70} taille={17} gras>zoom</Texte>
  </Cadre>);
const Becher = ({ x, l = 120, h = 90, c = EAU, y = 150, children }) => <g><rect x={x} y={y - h} width={l} height={h} fill={c} /><path d={`M${x},${y - 125} V${y} H${x + l} V${y - 125}`} fill="none" stroke={MUR} strokeWidth="3" />{children}</g>;
const Fiole = ({ x, c = EAU }) => <g><path d={`M${x - 11},15 V75 C${x - 55},95 ${x - 55},150 ${x - 30},150 H${x + 30} C${x + 55},150 ${x + 55},95 ${x + 11},75 V15`} fill={c} stroke={MUR} strokeWidth="3" /><path d={`M${x - 18},48 h36`} stroke={COTE} strokeWidth="3" /></g>;
const Air = () => (
  <Cadre hauteur={150} titre="5,0 litres d’air contenant environ 21 % de dioxygène en volume.">
    <rect x="30" y="20" width="380" height="55" fill="#e0f2fe" stroke={MUR} strokeWidth="2.5" /><rect x="30" y="20" width="80" height="55" fill="#fca5a5" stroke={MUR} strokeWidth="2.5" />
    <Texte x={70} y={55} taille={20} gras>O₂</Texte><Texte x={260} y={55} taille={18}>autres gaz</Texte><Texte x={70} y={105} taille={20} gras>21 %</Texte><Texte x={220} y={138} taille={21} gras>air : 5,0 L</Texte>
  </Cadre>);
const Balance = () => (
  <Cadre hauteur={160} titre="Un morceau d’aluminium de masse 27,0 g et de volume 10,0 centimètres cubes.">
    <rect x="165" y="30" width="70" height="55" fill={SOL} stroke={MUR} strokeWidth="2.5" /><rect x="100" y="85" width="200" height="12" fill={MUR} /><rect x="130" y="97" width="140" height="48" rx="8" fill="#e5e7eb" stroke={MUR} strokeWidth="2.5" />
    <Texte x={200} y={129} taille={22} gras>27,0 g</Texte><Texte x={250} y={62} anchor="start" taille={20} gras>V = 10,0 cm³</Texte>
  </Cadre>);
const Salee = () => (
  <Cadre hauteur={185} titre="Une solution salée de masse volumique 1,10 gramme par millilitre."><Becher x={160} /><Texte x={220} y={178} taille={20} gras>solution salée : ρ = 1,10 g·mL⁻¹</Texte></Cadre>);
const Sucre = () => (
  <Cadre hauteur={185} titre="On met un morceau de sucre dans de l’eau, où il se dissout."><Becher x={160} /><rect x="205" y="15" width="30" height="24" fill="#fff" stroke={MUR} strokeWidth="2.5" /><Fleche x1={220} y1={45} x2={220} y2={75} /><Texte x={250} y={33} anchor="start" taille={18} gras>sucre</Texte><Texte x={220} y={178} taille={18} gras>eau</Texte></Cadre>);
const Fiole250 = () => (
  <Cadre hauteur={180} titre="5,0 g de sel dissous pour obtenir 250 millilitres de solution."><Fiole x={160} /><Texte x={240} y={70} anchor="start" taille={20} gras>sel : 5,0 g</Texte><Texte x={240} y={105} anchor="start" taille={20} gras>solution : 250 mL</Texte></Cadre>);
const Sature = () => (
  <Cadre hauteur={185} titre="Du sel reste au fond de l’eau sans se dissoudre."><Becher x={160}><path d="M162,148 C185,120 200,135 215,128 S250,122 278,148 Z" fill="#fff" stroke={MUR} strokeWidth="2" /></Becher><Texte x={220} y={178} taille={18} gras>le sel ne se dissout plus</Texte></Cadre>);
const Dilution = ({ c }) => (
  <Cadre hauteur={185} titre={`On prélève 10,0 millilitres de solution mère${c ? ' à 50 grammes par litre' : ''} et on prépare 100,0 millilitres de solution diluée.`}>
    <Becher x={40} l={100} h={80} c="#60a5fa" /><Fiole x={340} c="#bfdbfe" /><Fleche x1={165} y1={95} x2={270} y2={95} e={4} /><Texte x={218} y={80} taille={19} gras>10,0 mL</Texte>
    <Texte x={90} y={178} taille={18} gras>{c ? 'mère : 50 g·L⁻¹' : 'solution mère'}</Texte><Texte x={340} y={178} taille={18} gras>100,0 mL</Texte>
  </Cadre>);
const Dil50 = () => <Dilution c />;
const DilVerre = () => <Dilution />;
const Tube = ({ x, c, n }) => <g><path d={`M${x},15 V105 a18,18 0 0 0 36,0 V15`} fill="none" stroke={MUR} strokeWidth="2.5" /><path d={`M${x + 2},45 V105 a16,16 0 0 0 32,0 V45 Z`} fill={c} /><Texte x={x + 18} y={150} taille={17} gras>{n}</Texte></g>;
const Teinte = () => (
  <Cadre hauteur={160} titre="La solution inconnue, diluée 5 fois, a la même teinte qu’un étalon à 4,0 grammes par litre.">
    <Tube x={130} c="#60a5fa" n="4,0 g·L⁻¹" /><Tube x={270} c="#60a5fa" n="inconnue ÷ 5" /><Texte x={218} y={80} taille={30} gras>=</Texte>
  </Cadre>);
const Gamme = () => (
  <Cadre hauteur={160} titre="Une échelle de teintes de concentrations connues et une solution inconnue à comparer.">
    {['#dbeafe', '#93c5fd', '#60a5fa', '#2563eb'].map((c, i) => <Tube key={c} x={30 + 65 * i} c={c} n={`C${i + 1}`} />)}<Tube x={340} c="#60a5fa" n="?" />
  </Cadre>);
const Gouttes = () => (
  <Cadre hauteur={185} titre="On verse de l’acide sur du calcaire : un gaz se dégage."><Becher x={160} h={70}><path d="M180,148 l20,-28 28,6 22,22 Z" fill="#e7e5e4" stroke={MUR} strokeWidth="2" />{[[205, 110], [220, 98], [198, 90], [232, 112]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="5" fill="#fff" stroke={MUR} />)}</Becher>
    <path d="M220,8 C208,26 208,38 220,38 S232,26 220,8 Z" fill="#fde68a" stroke={MUR} strokeWidth="2" /><Texte x={250} y={28} anchor="start" taille={18} gras>acide (H⁺)</Texte><Texte x={220} y={178} taille={18} gras>calcaire CaCO₃</Texte></Cadre>);
const Braise = () => (
  <Cadre hauteur={170} titre="Du carbone brûle complètement dans le dioxygène.">
    <path d="M160,120 l25,-30 50,-5 40,35 Z" fill="#374151" /><path d="M215,85 C190,60 215,50 210,20 C245,45 245,65 230,85 Z" fill="#f97316" /><Texte x={215} y={152} taille={20} gras>carbone (C) + dioxygène (O₂)</Texte>
  </Cadre>);
const Ions = () => (
  <Cadre hauteur={185} titre="Un bécher contient les ions H+, Cl−, Na+ et HO− après mélange de l’acide chlorhydrique et de la soude.">
    <Becher x={110} l={220} h={100} />{[['H⁺', 150, 80], ['Cl⁻', 280, 75], ['Na⁺', 165, 125], ['HO⁻', 270, 128]].map(([t, x, y]) => <g key={t}><circle cx={x} cy={y} r="22" fill="#fff" stroke={MUR} strokeWidth="2" /><Texte x={x} y={y + 6} taille={17} gras>{t}</Texte></g>)}<Texte x={220} y={178} taille={18} gras>acide chlorhydrique + soude</Texte>
  </Cadre>);
const Thermo = ({ x, h }) => <g><rect x={x - 7} y="20" width="14" height="100" rx="7" fill="#fff" stroke={MUR} strokeWidth="2" /><rect x={x - 3} y={120 - h} width="6" height={h} fill="#dc2626" /><circle cx={x} cy="128" r="13" fill="#dc2626" stroke={MUR} strokeWidth="2" /></g>;
const Chauffe = () => (
  <Cadre hauteur={175} titre="Pendant la transformation, la température du mélange augmente."><Thermo x={150} h={35} /><Thermo x={290} h={80} /><Fleche x1={185} y1={75} x2={255} y2={75} e={4} /><Texte x={150} y={168} taille={18} gras>avant</Texte><Texte x={290} y={168} taille={18} gras>pendant</Texte></Cadre>);
const Double = () => (
  <Cadre hauteur={185} titre="Deux expériences dans le même volume : une masse m de réactif limitant, puis une masse 2m.">
    <Becher x={60} /><Becher x={260} /><rect x="105" y="125" width="30" height="22" fill={SOL} stroke={MUR} /><rect x="290" y="125" width="60" height="22" fill={SOL} stroke={MUR} />
    <Texte x={120} y={178} taille={20} gras>masse m</Texte><Texte x={320} y={178} taille={20} gras>masse 2m</Texte><Texte x={220} y={90} taille={20} gras c={VERT}>ΔT ?</Texte>
  </Cadre>);
// « Montre du doigt »
const Doublet = ({ x, y, v }) => <g>{[-6, 6].map(d => <circle key={d} cx={x + (v ? 0 : d)} cy={y + (v ? d : 0)} r="4" fill={MUR} />)}</g>;
const LewisEau = () => (
  <Cadre hauteur={220} titre="Schéma de Lewis de la molécule d’eau : deux liaisons O–H et deux doublets sur l’oxygène.">
    <Texte x={220} y={115} taille={42} gras>O</Texte><Texte x={80} y={185} taille={42} gras>H</Texte><Texte x={360} y={185} taille={42} gras>H</Texte>
    <path d="M110,165 L190,118 M330,165 L250,118" stroke={MUR} strokeWidth="5" /><Doublet x={220} y={65} /><Doublet x={220} y={135} />
  </Cadre>);
const Tableau = () => {
  const cases = [['Li', 20, 20], ['Be', 90, 20], ['O', 230, 20], ['F', 300, 20], ['Ne', 370, 20], ['Na', 20, 90], ['Mg', 90, 90], ['S', 230, 90], ['Cl', 300, 90], ['Ar', 370, 90]];
  return (
    <Cadre hauteur={170} titre="Extrait du tableau périodique : deuxième et troisième périodes. Le fluor est repéré.">
      {cases.map(([t, x, y]) => <Carte key={t} x={x} y={y} l={60} h={60} t={t} c={t === 'F' ? '#fde68a' : '#f1f5f9'} taille={24} />)}<Texte x={185} y={90} taille={28} c={GRIS}>…</Texte>
    </Cadre>);
};
const CcmTrois = () => (
  <Cadre hauteur={250} titre="Plaque de chromatographie avec trois dépôts : A et C donnent une tache, B en donne deux.">
    <rect x="90" y="10" width="260" height="215" fill="#f8fafc" stroke={MUR} strokeWidth="2.5" /><path d="M90,190 H350" stroke={GRIS} strokeWidth="2" /><path d="M90,30 H350" stroke={BLEU} strokeDasharray="7 5" />
    {[[140, 75], [220, 75], [220, 140], [300, 140]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="12" fill="#7c3aed" />)}{['A', 'B', 'C'].map((t, i) => <Texte key={t} x={140 + 80 * i} y={245} taille={22} gras>{t}</Texte>)}
  </Cadre>);

export const DESSINS_MATIERE = {
  'g2-cl': ligne('L’entité Cl−, qui porte une charge négative.', 'Cl⁻'),
  'g2-formules': cartes('Quatre formules : H2O, Na+, Ca2+, Cl−.', ['H₂O', 'Na⁺', 'Ca²⁺', 'Cl⁻']),
  'g2-cristal': Cristal,
  'g2-cacl2': cartes('Ions calcium Ca2+ et chlorure Cl−.', [['Ca²⁺', 'ion calcium'], ['Cl⁻', 'ion chlorure']]),
  'g2-isotopes': Isotopes, 'g2-z8': Z8, 'g2-atome-masse': AtomeMasse, 'g2-atome-tailles': AtomeTailles,
  'g2-sodium': ligne('Configuration électronique du sodium : 1s2 2s2 2p6 3s1.', '(1s)² (2s)² (2p)⁶ (3s)¹', 'atome de sodium'),
  'g2-halogenes': Periodique,
  'g2-magnesium': ligne('Atome de magnésium, deux électrons de valence, et son ion à trouver.', 'Mg  →  ion ?', '2 électrons de valence'),
  'g2-nobles': cartes('Les gaz nobles hélium, néon et argon.', [['He', 'hélium'], ['Ne', 'néon'], ['Ar', 'argon']]),
  'g2-eau-atomes': ligne('La molécule d’eau, sans ses doublets non liants.', 'H — O — H', 'doublets non liants non dessinés'),
  'g2-hh': ligne('Une liaison covalente entre deux atomes d’hydrogène.', 'H — H', 'liaison covalente'),
  'g2-molaire': ligne('Masses molaires : hydrogène 1,0 et oxygène 16,0 grammes par mole.', 'H₂O', 'M(H) = 1,0 g·mol⁻¹ · M(O) = 16,0 g·mol⁻¹'),
  'g2-quantite': ligne('Échantillon d’eau de masse 36,0 g ; masse molaire 18,0 g par mole.', 'eau : m = 36,0 g', 'M(H₂O) = 18,0 g·mol⁻¹'),
  'g2-avogadro': ligne('2,00 moles de molécules d’eau ; constante d’Avogadro 6,02 fois 10 puissance 23 par mole.', 'n = 2,00 mol d’eau', 'N_A = 6,02×10²³ mol⁻¹'),
  'g2-goutte-zoom': PointsGoutte,
  'g2-echantillons': cartes('Quatre échantillons : eau distillée, eau minérale, lait, air.', [['eau', 'distillée'], ['eau', 'minérale'], ['lait', ' '], ['air', ' ']]),
  'g2-air': Air,
  'g2-fusion': ligne('Un solide fond à 0 °C sous pression normale.', 'fusion à 0 °C', 'pression normale'),
  'g2-balance': Balance, 'g2-salee': Salee, 'g2-sucre': Sucre, 'g2-fiole': Fiole250, 'g2-sature': Sature, 'g2-dilution': Dil50, 'g2-verrerie': DilVerre, 'g2-teinte': Teinte, 'g2-gamme': Gamme,
  'g2-methane': ligne('Combustion du méthane : méthane et dioxygène donnent dioxyde de carbone et eau.', 'CH₄ + O₂ → CO₂ + H₂O', 'équation à ajuster'),
  'g2-zinc': ligne('Du zinc réagit avec des ions H+ : ions zinc et dihydrogène.', 'Zn + H⁺ → Zn²⁺ + H₂', 'équation à ajuster'),
  'g2-h2': ligne('Équation 2 H2 + O2 donne 2 H2O, avec 6,0 moles de dihydrogène consommées.', '2 H₂ + O₂ → 2 H₂O', 'H₂ consommé : 6,0 mol'),
  'g2-h2-sens': ligne('Équation 2 H2 + O2 donne 2 H2O.', '2 H₂ + O₂ → 2 H₂O'),
  'g2-braise': Braise, 'g2-calcaire': Gouttes, 'g2-ions': Ions,
  'g2-limitant': ligne('C + O2 donne CO2 avec 0,50 mole de carbone et 0,80 mole de dioxygène.', 'C + O₂ → CO₂', 'C : 0,50 mol · O₂ : 0,80 mol'),
  'g2-restes': ligne('État final d’une transformation totale : il reste du réactif A, plus de réactif B.', 'à la fin : il reste A', 'et plus du tout de B'),
  'g2-chauffe': Chauffe, 'g2-double': Double,
  'doigt-lewis-eau': LewisEau, 'doigt-tableau': Tableau, 'doigt-ccm-trois': CcmTrois,
};
