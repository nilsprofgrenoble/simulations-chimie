/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de 2GT (états, noyaux, forces, mouvement) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', EAU = '#cfe6fb', SOL = '#d6d3d1';
// lettre surmontée d'une flèche : notation vectorielle
const Vec = ({ x, y, t, c = MUR }) => <g><Texte x={x} y={y} taille={22} gras c={c}>{t}</Texte><Fleche x1={x - 9} y1={y - 22} x2={x + 10} y2={y - 22} c={c} e={2} /></g>;
const Ligne = ({ titre, texte, sous, taille = 28 }) => (
  <Cadre hauteur={sous ? 120 : 80} titre={titre}><Texte x={220} y={50} taille={taille} gras>{texte}</Texte>{sous && <Texte x={220} y={98} taille={20}>{sous}</Texte>}</Cadre>);
const ligne = (titre, texte, sous, taille) => function Fig() { return <Ligne titre={titre} texte={texte} sous={sous} taille={taille} />; };
const Carte = ({ x, y = 15, l, h = 80, t, sous, c = EAU, taille = 24 }) => (
  <g><rect x={x} y={y} width={l} height={h} rx="12" fill={c} stroke={MUR} strokeWidth="2.5" /><Texte x={x + l / 2} y={y + (sous ? h / 2 : h / 2 + 8)} taille={taille} gras>{t}</Texte>{sous && <Texte x={x + l / 2} y={y + h - 14} taille={15}>{sous}</Texte>}</g>);
const avantApres = (titre, gauche, droite, note) => function Fig() {
  return <Cadre hauteur={note ? 140 : 110} titre={titre}><Carte x={20} l={160} t={gauche} /><Fleche x1={190} y1={55} x2={250} y2={55} e={5} /><Carte x={260} l={160} t={droite} />{note && <Texte x={220} y={128} taille={19}>{note}</Texte>}</Cadre>;
};
const Boite = ({ x, etat }) => (
  <g><rect x={x} y="10" width="120" height="120" fill="#f8fafc" stroke={MUR} strokeWidth="2.5" />
    {(etat === 'solide' ? Array.from({ length: 16 }, (_, i) => [33 + 18 * (i % 4), 55 + 18 * Math.floor(i / 4)])
      : etat === 'liquide' ? [[14, 110], [32, 108], [52, 112], [70, 106], [90, 111], [108, 107], [22, 92], [44, 94], [62, 89], [82, 93], [101, 88], [12, 75], [35, 77], [57, 72], [95, 71], [75, 74]]
        : [[20, 25], [95, 18], [58, 52], [30, 92], [102, 80], [75, 110]]).map(([a, b]) => <circle key={a + '-' + b} cx={x + a} cy={10 + b} r="8" fill={BLEU} />)}
  </g>);
const Molecules = () => (
  <Cadre hauteur={170} titre="La même eau à l’état de glace, puis après fusion : que deviennent les molécules ?">
    <Boite x={60} etat="solide" /><Fleche x1={190} y1={70} x2={250} y2={70} e={5} /><rect x="260" y="10" width="120" height="120" fill="#f8fafc" stroke={MUR} strokeWidth="2.5" /><Texte x={320} y={82} taille={40} gras c={COTE}>?</Texte>
    <Texte x={120} y={158} taille={19} gras>glace</Texte><Texte x={320} y={158} taille={19} gras>eau liquide</Texte>
  </Cadre>);
const LiquideGaz = () => (
  <Cadre hauteur={170} titre="Molécules dans un liquide, et dans un gaz à découvrir.">
    <Boite x={60} etat="liquide" /><rect x="260" y="10" width="120" height="120" fill="#f8fafc" stroke={MUR} strokeWidth="2.5" /><Texte x={320} y={82} taille={40} gras c={COTE}>?</Texte>
    <Texte x={120} y={158} taille={19} gras>liquide</Texte><Texte x={320} y={158} taille={19} gras>gaz</Texte>
  </Cadre>);
const Quatre = () => (
  <Cadre hauteur={110} titre="Quatre phénomènes : sucre dans du café, glaçon dans un verre, beurre dans une poêle, cire près d’une flamme.">
    {[['sucre', 'dans le café'], ['glaçon', 'dans un verre'], ['beurre', 'à la poêle'], ['cire', 'près du feu']].map(([t, s], i) => <Carte key={t} x={10 + 107 * i} l={97} t={t} sous={s} taille={20} />)}
  </Cadre>);
const Double = () => (
  <Cadre hauteur={140} titre="On fait fondre une masse m de glace, puis une masse 2m.">
    <rect x="80" y="50" width="50" height="50" fill={EAU} stroke={MUR} strokeWidth="2.5" /><rect x="270" y="50" width="100" height="50" fill={EAU} stroke={MUR} strokeWidth="2.5" />
    <Texte x={105} y={128} taille={20} gras>glace : m</Texte><Texte x={320} y={128} taille={20} gras>glace : 2m</Texte><Texte x={220} y={35} taille={20} gras c={COTE}>énergie ?</Texte>
  </Cadre>);
const Terre = ({ cx, cy, r, t, c }) => <g><circle cx={cx} cy={cy} r={r} fill={c} stroke={MUR} strokeWidth="2" /><Texte x={cx} y={cy + r + 22} taille={18} gras>{t}</Texte></g>;
const TerreLune = () => (
  <Cadre hauteur={160} titre="La Terre attire la Lune avec une force de valeur F.">
    <Terre cx={90} cy={70} r={50} t="Terre" c="#60a5fa" /><Terre cx={350} cy={70} r={24} t="Lune" c={SOL} /><Fleche x1={326} y1={70} x2={240} y2={70} e={5} /><Vec x={280} y={57} t="F" c={COTE} />
  </Cadre>);
const Raquette = () => (
  <Cadre hauteur={160} titre="Une raquette frappe une balle et exerce sur elle une force.">
    <ellipse cx="130" cy="70" rx="38" ry="58" fill="#f1f5f9" stroke={MUR} strokeWidth="5" /><path d="M110,118 L70,150" stroke={MUR} strokeWidth="10" /><circle cx="186" cy="70" r="18" fill="#fde047" stroke={MUR} strokeWidth="2" /><Fleche x1={204} y1={70} x2={290} y2={70} e={5} /><Texte x={290} y={115} taille={17} gras>force de la raquette sur la balle</Texte>
  </Cadre>);
const Distance = () => (
  <Cadre hauteur={170} titre="Deux objets à la distance d, puis à la distance 2d.">
    {[[40, 180, 'd', 40], [40, 320, '2d', 115]].map(([a, b, t, y]) => <g key={t}><circle cx={a} cy={y} r="18" fill="#60a5fa" stroke={MUR} /><circle cx={b} cy={y} r="18" fill="#60a5fa" stroke={MUR} /><path d={`M${a},${y + 30} H${b}`} stroke={GRIS} strokeWidth="2" /><Texte x={(a + b) / 2} y={y + 25} taille={20} gras>{t}</Texte></g>)}
    <Texte x={390} y={122} taille={22} gras c={COTE}>F ?</Texte><Texte x={390} y={46} taille={22} gras>F</Texte>
  </Cadre>);
const Masse = () => (
  <Cadre hauteur={170} titre="Deux objets à la même distance ; la masse de l’un est doublée.">
    <circle cx="80" cy="45" r="20" fill="#60a5fa" stroke={MUR} /><circle cx="300" cy="45" r="20" fill="#60a5fa" stroke={MUR} /><circle cx="80" cy="120" r="20" fill="#60a5fa" stroke={MUR} /><circle cx="300" cy="120" r="30" fill="#60a5fa" stroke={MUR} />
    <Texte x={80} y={52} taille={16} gras>m₁</Texte><Texte x={300} y={52} taille={16} gras>m₂</Texte><Texte x={80} y={127} taille={16} gras>m₁</Texte><Texte x={300} y={127} taille={16} gras>2 m₂</Texte><Texte x={380} y={52} taille={22} gras>F</Texte><Texte x={380} y={127} taille={22} gras c={COTE}>F ?</Texte>
  </Cadre>);
const Voiture = ({ x, y }) => <g><path d={`M${x},${y} v-22 h22 l14,-20 h50 l18,20 h26 v22 Z`} fill="#93c5fd" stroke={MUR} strokeWidth="2.5" /><circle cx={x + 30} cy={y} r="12" fill={MUR} /><circle cx={x + 100} cy={y} r="12" fill={MUR} /></g>;
const Uniforme = () => (
  <Cadre hauteur={140} titre="Une voiture roule en ligne droite à vitesse constante sur une route horizontale.">
    <Voiture x={150} y={90} /><path d="M20,103 H420" stroke={MUR} strokeWidth="3" /><Fleche x1={290} y1={60} x2={380} y2={60} c={BLEU} /><Texte x={335} y={45} taille={18} gras c={BLEU}>v constante</Texte><Fleche x1={287} y1={25} x2={305} y2={25} c={BLEU} e={2} /><Texte x={220} y={132} taille={18} gras>ligne droite, route horizontale</Texte>
  </Cadre>);
const Palet = () => (
  <Cadre hauteur={130} titre="Un palet glisse sur une glace sans frottement."><rect x="20" y="80" width="400" height="16" fill={EAU} stroke={MUR} /><ellipse cx="140" cy="72" rx="35" ry="10" fill={MUR} /><Fleche x1={185} y1={65} x2={270} y2={65} c={BLEU} /><Vec x={225} y={52} t="v" c={BLEU} /><Texte x={220} y={120} taille={19} gras>glace sans frottement</Texte></Cadre>);
const Passager = () => (
  <Cadre hauteur={150} titre="Un passager est assis dans un train qui roule.">
    <rect x="80" y="25" width="260" height="80" rx="12" fill="#e2e8f0" stroke={MUR} strokeWidth="2.5" /><circle cx="180" cy="55" r="11" fill={COTE} /><path d="M180,66 v25 h25" fill="none" stroke={COTE} strokeWidth="6" /><circle cx="130" cy="112" r="10" fill={MUR} /><circle cx="290" cy="112" r="10" fill={MUR} /><path d="M20,123 H420" stroke={MUR} strokeWidth="3" /><Fleche x1={350} y1={65} x2={420} y2={65} c={BLEU} /><Texte x={220} y={146} taille={17} gras>le train roule</Texte>
  </Cadre>);
const Conducteur = () => (
  <Cadre hauteur={140} titre="Une voiture roule ; on s’intéresse à son conducteur."><Voiture x={150} y={95} /><circle cx="215" cy="62" r="9" fill={COTE} /><path d="M20,108 H420" stroke={MUR} strokeWidth="3" /><Fleche x1={290} y1={68} x2={380} y2={68} c={BLEU} /><Texte x={220} y={134} taille={17} gras>conducteur (point rouge)</Texte></Cadre>);
const Soleil = () => (
  <Cadre hauteur={170} titre="La Terre tourne autour du Soleil."><ellipse cx="220" cy="85" rx="170" ry="65" fill="none" stroke={GRIS} strokeDasharray="7 5" /><circle cx="220" cy="85" r="32" fill="#fbbf24" /><circle cx="390" cy="85" r="12" fill={BLEU} /><Texte x={220} y={140} taille={17} gras>Soleil</Texte><Texte x={385} y={120} taille={17} gras>Terre</Texte></Cadre>);
const Roue = () => (
  <Cadre hauteur={180} titre="Une roue de vélo tourne ; la valve est repérée près de la jante."><circle cx="220" cy="90" r="75" fill="none" stroke={MUR} strokeWidth="8" />{[0, 45, 90, 135].map(a => <path key={a} d="M150,90 H290" stroke={GRIS} strokeWidth="2" transform={`rotate(${a} 220 90)`} />)}<circle cx="220" cy="90" r="8" fill={MUR} /><circle cx="270" cy="40" r="9" fill={COTE} /><Texte x={285} y={30} anchor="start" taille={18} gras c={COTE}>valve</Texte></Cadre>);
const Point = () => (
  <Cadre hauteur={130} titre="Une voiture est remplacée par un seul point."><Voiture x={30} y={85} /><Fleche x1={210} y1={60} x2={290} y2={60} e={5} /><circle cx="360" cy="60" r="10" fill={COTE} /><Texte x={95} y={122} taille={18} gras>voiture</Texte><Texte x={360} y={122} taille={18} gras>un point</Texte></Cadre>);
const Sprint = () => (
  <Cadre hauteur={120} titre="Un sprinter parcourt 100 mètres en 12,5 secondes."><path d="M40,60 H400 M40,45 V75 M400,45 V75" stroke={MUR} strokeWidth="3" /><Texte x={220} y={45} taille={22} gras>100 m</Texte><Texte x={220} y={100} taille={22} gras>en 12,5 s</Texte></Cadre>);
const Velo = () => (
  <Cadre hauteur={120} titre="Un cycliste parcourt 15 kilomètres à la vitesse moyenne de 20 kilomètres par heure."><path d="M40,60 H400 M40,45 V75 M400,45 V75" stroke={MUR} strokeWidth="3" /><Texte x={220} y={45} taille={22} gras>15 km</Texte><Texte x={220} y={100} taille={22} gras>à 20 km·h⁻¹</Texte></Cadre>);
const Tangente = () => (
  <Cadre hauteur={170} titre="Un point M suit une trajectoire courbe ; la direction de son vecteur vitesse est à trouver."><path d="M40,145 Q220,-20 400,145" fill="none" stroke={GRIS} strokeWidth="3" strokeDasharray="8 6" /><circle cx="130" cy="83" r="9" fill={COTE} /><Texte x={112} y={72} taille={22} gras>M</Texte><Texte x={220} y={130} taille={20} gras c={COTE}>direction de la vitesse ?</Texte></Cadre>);
// « Montre du doigt » : trois choix A, B, C (rien n'est nommé sur le dessin)
const Etats = () => (
  <Cadre largeur={480} hauteur={175} titre="Trois boîtes de molécules. A : rangées et serrées. B : serrées et désordonnées. C : très éloignées.">
    <Boite x={30} etat="solide" /><Boite x={180} etat="liquide" /><Boite x={330} etat="gaz" />{['A', 'B', 'C'].map((t, i) => <Texte key={t} x={90 + 150 * i} y={162} taille={22} gras>{t}</Texte>)}
  </Cadre>);
const Bloc = ({ x, haut, bas }) => <g><rect x={x + 35} y="105" width="50" height="40" fill={SOL} stroke={MUR} strokeWidth="2.5" /><Fleche x1={x + 60} y1={105} x2={x + 60} y2={105 - haut} e={4} /><Fleche x1={x + 60} y1={145} x2={x + 60} y2={145 + bas} e={4} c={BLEU} /></g>;
const Compense = () => (
  <Cadre largeur={480} hauteur={260} titre="Trois objets soumis à deux forces verticales opposées. A : la force vers le haut est plus courte. B : les deux sont égales. C : la force vers le haut est plus longue.">
    <Bloc x={30} haut={35} bas={80} /><Bloc x={180} haut={70} bas={70} /><Bloc x={330} haut={90} bas={40} />{['A', 'B', 'C'].map((t, i) => <Texte key={t} x={90 + 150 * i} y={252} taille={22} gras>{t}</Texte>)}
  </Cadre>);
const Chronos = () => (
  <Cadre hauteur={220} titre="Trois chronophotographies d’un point allant vers la droite. A : points régulièrement espacés. B : espacements qui augmentent. C : espacements qui diminuent.">
    {[['A', [60, 130, 200, 270, 340, 410]], ['B', [60, 80, 120, 180, 270, 400]], ['C', [60, 190, 280, 340, 380, 400]]].map(([t, xs], j) => <g key={t}><Texte x={25} y={52 + 65 * j} taille={22} gras>{t}</Texte>{xs.map(x => <circle key={x} cx={x} cy={45 + 65 * j} r="8" fill={BLEU} />)}</g>)}
    <Fleche x1={300} y1={212} x2={400} y2={212} c={GRIS} /><Texte x={290} y={217} anchor="end" taille={15} c={GRIS}>sens du mouvement</Texte>
  </Cadre>);
const Trois = () => (
  <Cadre hauteur={240} titre="Trois écritures de transformations. A : glace qui donne de l’eau liquide. B : méthane et dioxygène qui donnent dioxyde de carbone et eau. C : deutérium et tritium qui donnent hélium et un neutron.">
    {[['A', 'H₂O(s) → H₂O(l)'], ['B', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O'], ['C', '²₁H + ³₁H → ⁴₂He + ¹₀n']].map(([t, e], j) => <g key={t}><rect x="20" y={10 + 78 * j} width="400" height="64" rx="12" fill="#f1f5f9" stroke={MUR} strokeWidth="2" /><Texte x={50} y={50 + 78 * j} taille={22} gras>{t}</Texte><Texte x={240} y={50 + 78 * j} taille={21}>{e}</Texte></g>)}
  </Cadre>);

export const DESSINS_MOUVEMENT = {
  'g3-ecriture': avantApres('La fusion de l’eau, à écrire symboliquement.', 'glace', 'eau liquide', 'fusion'),
  'g3-molecules': Molecules, 'g3-gaz': LiquideGaz, 'g3-quatre': Quatre,
  'g3-fusion-sens': avantApres('La glace fond et devient de l’eau liquide.', 'glace', 'eau liquide', 'transfert d’énergie : quel sens ?'),
  'g3-fusion-e': ligne('Masse de glace 0,200 kg ; énergie massique de fusion 334 kilojoules par kilogramme.', 'glace : m = 0,200 kg', 'L de fusion = 334 kJ·kg⁻¹'),
  'g3-vap-e': ligne('Masse d’eau 0,50 kg à 100 degrés ; énergie massique de vaporisation 2 260 kilojoules par kilogramme.', 'eau à 100 °C : m = 0,50 kg', 'L de vaporisation = 2 260 kJ·kg⁻¹'),
  'g3-double': Double,
  'g3-fusion-soleil': ligne('Au cœur du Soleil, de l’hydrogène produit de l’énergie.', 'cœur du Soleil', 'hydrogène → énergie ?'),
  'g3-dt': ligne('Écriture d’une réaction entre deutérium et tritium.', '²₁H + ³₁H → ⁴₂He + ¹₀n', undefined, 30),
  'g3-reacteur': ligne('Le cœur d’un réacteur nucléaire contient de l’uranium 235.', 'réacteur : uranium 235'),
  'g3-centrale': ligne('Centrale nucléaire : réacteur, vapeur, turbine, alternateur.', 'réacteur → vapeur → turbine', '→ alternateur → réseau électrique', 24),
  'g3-glace-nature': avantApres('De la glace fond.', 'H₂O(s)', 'H₂O(l)'),
  'g3-methane': ligne('Combustion du méthane.', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O'),
  'g3-uranium': ligne('Un neutron frappe un noyau d’uranium 235 : strontium 94, xénon 140 et deux neutrons.', '²³⁵₉₂U + ¹₀n → ⁹⁴₃₈Sr + ¹⁴⁰₅₄Xe + 2 ¹₀n', undefined, 24),
  'g3-terre-lune': TerreLune, 'g3-raquette': Raquette, 'g3-distance': Distance, 'g3-masse': Masse,
  'g3-poids': ligne('Élève de masse 65 kg sur Terre, g égal à 9,81 newtons par kilogramme.', 'm = 65 kg', 'Terre : g = 9,81 N·kg⁻¹'),
  'g3-poids-lune': ligne('Élève de masse 65 kg sur la Lune, g égal à 1,6 newton par kilogramme.', 'm = 65 kg', 'Lune : g = 1,6 N·kg⁻¹'),
  'g3-astronaute': avantApres('Un astronaute passe de la Terre à la Lune.', 'Terre', 'Lune', 'masse ? poids ?'),
  'g3-uniforme': Uniforme, 'g3-palet': Palet,
  'g3-libre': ligne('Objet en chute libre lâché sans vitesse initiale ; g égal à 9,81 mètres par seconde carrée.', 'chute libre, départ à v = 0', 'g = 9,81 m·s⁻² · Δt = 0,50 s'),
  'g3-passager': Passager, 'g3-conducteur': Conducteur, 'g3-orbite': Soleil, 'g3-roue': Roue, 'g3-point': Point, 'g3-sprint': Sprint,
  'g3-kmh': ligne('Une voiture roule à 90 kilomètres par heure.', '90 km·h⁻¹', 'en m·s⁻¹ ?'),
  'g3-cycliste': Velo,
  'g3-pieton': ligne('Résultat d’un élève : un piéton à 15 mètres par seconde.', 'piéton : v = 15 m·s⁻¹ ?'),
  'g3-tangente': Tangente,
  'doigt-trois-etats': Etats, 'doigt-compense': Compense, 'doigt-trois-chronos': Chronos, 'doigt-trois-ecritures': Trois,
};
