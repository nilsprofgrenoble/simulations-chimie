/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL physique-chimie (mouvements, stéréochimie, acides-bases, piles) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
const trajet = (titre, haut, bas, fleches) => function Fig() {
  return <Cadre hauteur={150} titre={titre}><path d="M20,110 H420" stroke={MUR} strokeWidth="3" /><rect x="190" y="70" width="60" height="38" rx="6" fill="#94a3b8" stroke={MUR} />{fleches.map(([x1, x2, c]) => <Fleche key={x1} x1={x1} y1={89} x2={x2} y2={89} c={c === 'b' ? BLEU : COTE} e={5} />)}<Texte x={220} y={35} taille={19} gras>{haut}</Texte><Texte x={220} y={138} taille={17} gras>{bas}</Texte></Cadre>;
};
const lancer = (titre, haut, bas, angle) => function Fig() {
  return <Cadre hauteur={180} titre={titre}><path d="M20,140 H420" stroke={MUR} strokeWidth="3" /><path d={angle ? 'M60,140 Q220,-10 380,140' : 'M220,140 V40'} fill="none" stroke={MUR} strokeWidth="2" strokeDasharray="7 5" /><circle cx={angle ? 60 : 220} cy="140" r="9" fill="#64748b" /><Fleche x1={angle ? 60 : 220} y1={135} x2={angle ? 110 : 220} y2={angle ? 95 : 80} c={COTE} e={5} /><Texte x={220} y={22} taille={17} gras>{haut}</Texte><Texte x={220} y={170} taille={17} gras>{bas}</Texte></Cadre>;
};
const chronophoto = () => <Cadre hauteur={110} titre="Positions d’un mobile à intervalles de temps égaux, de plus en plus écartées.">{[40, 62, 100, 160, 240, 350].map(x => <circle key={x} cx={x} cy="45" r="11" fill={BLEU} />)}<Fleche x1={30} y1={75} x2={420} y2={75} /><Texte x={220} y={102} taille={17} gras>intervalles de temps égaux</Texte></Cadre>;
const Pile2 = ({ titre, texte, sous }) => (
  <Cadre hauteur={180} titre={titre}>{[70, 260].map(x => <g key={x}><rect x={x} y="80" width="110" height="55" fill={EAU} /><path d={`M${x},55 V135 H${x + 110} V55`} fill="none" stroke={MUR} strokeWidth="3" /><rect x={x + 48} y="40" width="14" height="80" fill="#94a3b8" stroke={MUR} /></g>)}<path d="M160,100 V65 H280 V100" fill="none" stroke="#a8a29e" strokeWidth="10" /><Texte x={220} y={158} taille={18} gras>{texte}</Texte>{sous && <Texte x={220} y={178} taille={15}>{sous}</Texte>}</Cadre>);
const pile = (titre, texte, sous) => function Fig() { return <Pile2 titre={titre} texte={texte} sous={sous} />; };
const eq = (titre, equation, sous) => ligne(titre, equation, sous, 20);

export const DESSINS_PCM2 = {
  // mouvements
  'pd-x': d('Position x(t) = 3,0 t² + 2,0 t.', 'x(t) = 3,0·t² + 2,0·t', 'x en m, t en s · vitesse à t = 2,0 s ?'),
  'pd-v': d('Même mobile : position et vitesse.', 'x(t) = 3,0·t² + 2,0·t', 'v(t) = 6,0·t + 2,0'),
  'pd-chrono-v': d('Trois positions à 0,10 s d’intervalle.', 'x₀ = 0,00 · x₁ = 0,12 · x₂ = 0,28 m', 'Δt = 0,10 s'),
  'pd-chrono-a': d('Deux vitesses à 0,10 s d’intervalle.', 'v₁ = 1,0 m·s⁻¹ ; v₂ = 1,4 m·s⁻¹', 't₂ − t₁ = 0,10 s'),
  'pd-sens-a': trajet('Vitesse vers la droite, accélération vers la gauche.', 'v →     a ←', 'mouvement sur une droite', [[260, 330, 'b'], [180, 110]]),
  'pd-mru': trajet('Mouvement rectiligne uniforme.', 'mouvement rectiligne uniforme', 'vitesse constante', [[260, 330, 'b']]),
  'pd-tangente': function Tg() { return <Cadre hauteur={180} titre="Graphique x(t) avec une tangente descendante."><Fleche x1={45} y1={150} x2={420} y2={150} /><Fleche x1={45} y1={150} x2={45} y2={15} /><path d="M50,40 C150,30 230,70 380,135" fill="none" stroke={BLEU} strokeWidth="3" /><path d="M160,37 L320,118" stroke={COTE} strokeWidth="3" /><Texte x={65} y={25} taille={16} gras>x</Texte><Texte x={420} y={173} taille={16} gras>t</Texte></Cadre>; },
  'pd-poids': d('Masse 60 kg, g = 9,81.', 'm = 60 kg · g = 9,81 N·kg⁻¹'),
  'pd-grav': d('Deux boules de 5,0×10³ kg distantes de 10 m.', 'm₁ = m₂ = 5,0×10³ kg · d = 10 m'),
  'pd-lune': transfo('Un astronaute passe de la Terre à la Lune.', 'Terre : g', 'Lune : g / 6'),
  'pd-champ': d('Armatures distantes de 4,0 cm sous 200 V.', 'd = 4,0 cm · U = 200 V'),
  'pd-fe': d('Électron dans un champ électrique.', 'q = −1,6×10⁻¹⁹ C', 'E = 5,0×10³ V·m⁻¹'),
  'pd-sens-f': function Sf() { return <Cadre hauteur={170} titre="Électron entre une armature positive et une armature négative ; le champ va de + vers −."><rect x="60" y="30" width="16" height="110" fill="#ef4444" /><rect x="360" y="30" width="16" height="110" fill="#60a5fa" /><Texte x={68} y={22} taille={20} gras>+</Texte><Texte x={368} y={22} taille={20} gras>−</Texte><Fleche x1={90} y1={50} x2={340} y2={50} c={MUR} /><Texte x={220} y={40} taille={17} gras>champ E</Texte><circle cx="220" cy="100" r="14" fill={BLEU} /><Texte x={220} y={106} taille={18} gras c="#fff">e⁻</Texte><Texte x={220} y={162} taille={17} gras>sens de la force ?</Texte></Cadre>; },
  'pd-newton': trajet('Voiture : force motrice 3000 N, frottement 800 N.', 'm = 1 000 kg', 'motrice 3 000 N → · frottements 800 N ←', [[255, 360, 'b'], [185, 140]]),
  'pd-inertie': trajet('Translation rectiligne uniforme.', 'translation rectiligne uniforme', 'somme des forces ?', [[260, 330, 'b']]),
  'pd-livre': function Liv() { return <Cadre hauteur={160} titre="Livre posé sur une table ; réaction normale de la table."><rect x="150" y="70" width="140" height="28" fill="#f87171" stroke={MUR} /><rect x="80" y="98" width="280" height="14" fill="#a16207" /><path d="M100,112 V150 M340,112 V150" stroke="#a16207" strokeWidth="10" /><Fleche x1={220} y1={84} x2={220} y2={20} c={BLEU} e={5} /><Texte x={310} y={40} taille={17} gras>réaction de la table</Texte><Texte x={220} y={140} taille={17} gras>livre</Texte></Cadre>; },
  'pd-hmax': lancer('Projectile lancé verticalement à 10 mètres par seconde.', 'v₀ = 10 m·s⁻¹', 'sans frottement · g = 9,81 m·s⁻²'),
  'pd-portee': lancer('Projectile lancé à 15 mètres par seconde à 30 degrés.', 'v₀ = 15 m·s⁻¹ · α = 30°', 'sans frottement · g = 9,81 m·s⁻²', true),
  'pd-vlim': d('Bille de 0,010 kg dans un liquide, force f = k v.', 'm = 0,010 kg · f = k·v', 'k = 0,050 kg·s⁻¹ · g = 9,81 m·s⁻²'),
  'pd-deux-billes': cartes('Deux billes de même forme, masses m et 2m, même liquide.', [['bille 1', 'masse m'], ['bille 2', 'masse 2m']], 24),
  'pd-euler': d('Méthode d’Euler, pas 0,10 s, v0 nulle, a0 = 9,81.', 'Δt = 0,10 s · v₀ = 0', 'a₀ = 9,81 m·s⁻²'),
  'pd-euler-pas': transfo('On diminue le pas de la méthode d’Euler.', 'Δt = 0,10 s', 'Δt = 0,01 s'),
  'pd-derivee': transfo('De la position à la vitesse.', 'x(t), y(t)', 'vx, vy ?'),
  'pd-chrono': chronophoto,
  // stéréochimie
  'pd-c-asym': d('Atome de carbone asymétrique.', 'C* : carbone asymétrique ?'),
  'pd-chirale': cartes('Une molécule et son image dans un miroir.', [['molécule', ''], ['miroir', ''], ['image', '']], 21),
  'pd-butanol': cartes('Butan-2-ol, propan-2-ol, méthanol, éthanol.', [['butan-2-ol', ''], ['propan-2-ol', ''], ['méthanol', ''], ['éthanol', '']], 15),
  'pd-meso': d('Carbone asymétrique et plan de symétrie interne.', 'un C* + un plan de symétrie'),
  'pd-z': cartes('Classement de deux groupes par les premiers atomes.', [['premier atome', 'groupe 1'], ['premier atome', 'groupe 2']], 19),
  'pd-chfclbr': d('La molécule CHFClBr.', 'CHFClBr', 'classer H, F, Cl, Br'),
  'pd-groupes': cartes('Groupes –CH2OH et –CH2CH3.', [['–CH₂OH', ''], ['–CH₂CH₃', '']], 26),
  'pd-rs': d('Groupe de priorité 4 à l’arrière ; 1, 2, 3 tournent dans le sens horaire.', '1 → 2 → 3 : sens horaire', 'groupe 4 à l’arrière'),
  'pd-rs-avant': d('Groupe de priorité 4 à l’avant ; 1, 2, 3 semblent tourner dans le sens horaire.', '1 → 2 → 3 : sens horaire', 'groupe 4 vers l’observateur'),
  'pd-nombre': d('Trois carbones asymétriques sans symétrie interne.', 'n = 3 carbones asymétriques', 'sans élément de symétrie'),
  'pd-rr': cartes('Configurations (R,R) et (S,S).', [['(R, R)', ''], ['(S, S)', '']], 28),
  'pd-enantio': cartes('Deux énantiomères en solution.', [['énantiomère 1', ''], ['énantiomère 2', '']], 20),
  'pd-alcenes': cartes('But-2-ène, but-1-ène, 2-méthylpropène, éthène.', [['CH₃–CH=CH–CH₃', ''], ['CH₂=CH–CH₂–CH₃', '']], 17),
  'pd-z-def': d('Configuration Z d’une double liaison.', 'configuration Z ?'),
  'pd-racemique': cartes('Mélange racémique.', [['énantiomère R', ''], ['énantiomère S', '']], 21),
  'pd-ee': cartes('75 % de R et 25 % de S.', [['R', '75 %'], ['S', '25 %']], 30),
  'pd-medic': cartes('Deux énantiomères d’un médicament.', [['énantiomère 1', 'effet ?'], ['énantiomère 2', 'effet ?']], 20),
  // acides et bases
  'pd-alpha': d('Acide faible 0,10 mol par litre, pH 2,9.', 'c = 0,10 mol·L⁻¹ · pH = 2,9'),
  'pd-ka': d('Acide faible 0,10 mol par litre, pH 3,0.', 'c = 0,10 mol·L⁻¹ · pH = 3,0'),
  'pd-pka': d('Ka = 1,8×10⁻⁵.', 'Ka = 1,8×10⁻⁵'),
  'pd-compare': cartes('Deux acides de pKa 3,8 et 4,8, même concentration.', [['acide 1', 'pKa 3,8'], ['acide 2', 'pKa 4,8']], 24),
  'pd-dil': transfo('On dilue une solution d’acide faible.', 'acide faible', 'dilué'),
  'pd-pred': d('pH inférieur au pKa.', 'pH < pKa'),
  'pd-rapport': d('Couple de pKa 4,8 à pH 5,2.', 'pKa = 4,8 · pH = 5,2'),
  'pd-nh4': d('Couple NH4+/NH3, base dix fois plus concentrée.', 'NH₄⁺/NH₃ : pKa = 9,2', '[NH₃] = 10 × [NH₄⁺]'),
  'pd-indic': d('Indicateur à pH 6,5, A = 0,20 ; A maximale 0,80.', 'pH = 6,5 : A = 0,20', 'pH très basique : A_max = 0,80'),
  'pd-choix': d('Tampon de pH proche de 4,8.', 'tampon voulu : pH ≈ 4,8'),
  'pd-tampon': d('Tampon : 0,10 mol d’acide et 0,050 mol de base.', 'AH 0,10 mol · A⁻ 0,050 mol', 'pKa = 4,76'),
  'pd-masse': d('0,20 mol d’un sel de masse molaire 82.', 'n = 0,20 mol · M = 82 g·mol⁻¹'),
  'pd-tampon-dil': transfo('On dilue un tampon dix fois.', 'tampon', 'dilué 10×'),
  'pd-henry': d('Pression partielle de CO2 et constante de Henry.', 'p(CO₂) = 4,2×10⁻⁴ bar', 'k_H = 3,4×10⁻² mol·L⁻¹·bar⁻¹'),
  'pd-gazeuse': transfo('On chauffe de l’eau gazeuse.', 'eau froide', 'chauffée'),
  'pd-ph69': transfo('À pression de CO2 constante, le pH passe de 6 à 9.', 'pH 6', 'pH 9', 'p(CO₂) constante'),
  'pd-amine': d('Amine R–NH2 de pKa 10 en solution aqueuse.', 'R–NH₃⁺ / R–NH₂ : pKa = 10', 'à faire passer en phase organique'),
  'pd-extr': d('80 % passent à chaque extraction, deux extractions.', '80 % extraits à chaque fois', '2 extractions successives'),
  'pd-extr3': cartes('90 mL en une fois ou trois fois 30 mL.', [['1 fois', '90 mL'], ['3 fois', '30 mL']], 28),
  // piles
  'pd-anode': pile('Une pile à deux béchers.', 'où a lieu l’oxydation ?'),
  'pd-volt': pile('Voltmètre : +0,80 V, borne V sur A, borne COM sur B.', '+0,80 V : V sur A, COM sur B'),
  'pd-n': eq('Pile zinc argent et électrons.', 'Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag', 'on consomme 0,020 mol de Zn'),
  'pd-fem': d('Potentiels standard de Ag et Zn.', 'E°(Ag⁺/Ag) = 0,80 V', 'E°(Zn²⁺/Zn) = −0,76 V'),
  'pd-charge': d('0,020 mol de zinc, 2 électrons par atome.', 'n(Zn) = 0,020 mol · 2 e⁻', 'F = 96 500 C·mol⁻¹'),
  'pd-limitant': d('1,31 g de zinc, réactif limitant.', 'm(Zn) = 1,31 g · M = 65,4 g·mol⁻¹', 'F = 96 500 C·mol⁻¹ · 2 e⁻ par Zn'),
  'pd-duree': d('3870 C débités à 50 mA.', 'Q = 3 870 C · i = 50 mA'),
  'pd-2i': transfo('On double l’intensité débitée.', 'i', '2 i', 'même charge disponible'),
  'pd-serie': cartes('Deux piles identiques en série.', [['pile 1', ''], ['pile 2', '']], 24),
  'pd-lim': pile('Une pile : réactifs aux deux électrodes.', 'quantité d’électricité disponible ?'),
};
