/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL (synthèse organique, solubilité, oxydoréduction) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, VERT as VERT_, Texte, Fleche, Cadre, ligne, cartes, transfo, becher } from './figuresBriques';

const eq = (titre, equation, sous) => ligne(titre, equation, sous, 22);
const PH = ({ titre, marques }) => {
  const x = p => 40 + (p - 6) * 85;
  return <Cadre hauteur={150} titre={titre}><Fleche x1={30} y1={100} x2={420} y2={100} />{[6, 7, 8, 9, 10].map(p => <g key={p}><path d={`M${x(p)},93 v14`} stroke={MUR} strokeWidth="2" /><Texte x={x(p)} y={128} taille={16}>{p}</Texte></g>)}<Texte x={415} y={142} taille={16} gras>pH</Texte>
    {marques.map(([a, b, y, t, c]) => <g key={t}>{b ? <rect x={x(a)} y={y} width={x(b) - x(a)} height="14" rx="4" fill={c} /> : <path d={`M${x(a)},${y + 7} H410`} stroke={c} strokeWidth="14" strokeDasharray="10 5" />}<Texte x={x(a) + 4} y={y - 6} taille={15} gras c={c} anchor="start">{t}</Texte></g>)}</Cadre>;
};
const Titrage = ({ titre, burette, becherTexte }) => (
  <Cadre hauteur={220} titre={titre}>
    <path d="M210,10 V95 L218,108 L226,95 V10" fill="#ede9fe" stroke={MUR} strokeWidth="2.5" /><path d="M170,120 V185 H266 V120" fill="none" stroke={MUR} strokeWidth="3" /><rect x="171" y="150" width="94" height="35" fill={EAU} /><circle cx="218" cy="128" r="4" fill="#7c3aed" />
    <Texte x={245} y={50} taille={18} gras anchor="start">{burette}</Texte><Texte x={220} y={210} taille={18} gras>{becherTexte}</Texte>
  </Cadre>);
const titrage = (titre, burette, becherTexte) => function Fig() { return <Titrage titre={titre} burette={burette} becherTexte={becherTexte} />; };
const Potentio = () => (
  <Cadre hauteur={230} titre="Courbe de titrage potentiométrique : potentiel en fonction du volume versé, avec un saut.">
    <Fleche x1={50} y1={190} x2={420} y2={190} /><Fleche x1={50} y1={190} x2={50} y2={15} /><path d="M50,165 C110,150 170,148 215,135 C235,125 235,70 255,60 C300,45 350,45 400,40" fill="none" stroke={BLEU} strokeWidth="4" /><Texte x={75} y={28} taille={18} gras>E</Texte><Texte x={380} y={218} taille={18} gras>V versé</Texte>
  </Cadre>);
const Ph = (titre, marques) => function Fig() { return <PH titre={titre} marques={marques} />; };

export const DESSINS_SOLUTIONS = {
  // synthèse organique
  'os-est': transfo('Estérification : acide et alcool donnent ester et eau, réaction limitée par la réaction inverse.', 'acide + alcool', 'ester + eau', 'équilibre : la réaction inverse a aussi lieu'),
  'os-reflux': becher('Milieu d’estérification chauffé à reflux sous un réfrigérant.', 'chauffage à reflux (réfrigérant)', { chauffe: true, couleur: '#fde68a' }),
  'os-mmax': ligne('8,80 g d’acide butanoïque, réactif limitant, éthanol en excès.', 'm(acide) = 8,80 g', 'éthanol en excès · réaction mole à mole'),
  'os-rdt': ligne('Masse maximale 11,6 g, masse obtenue 8,7 g.', 'attendu : 11,6 g', 'obtenu : 8,7 g'),
  'os-suivi': cartes('Suivi par CCM : dépôts du réactif, du milieu et du produit.', [['réactif', 'limitant'], ['milieu', 'réactionnel'], ['produit', 'attendu']]),
  'os-deux': cartes('Synthèse en deux étapes, de rendements 80 % et 70 %.', [['étape 1', 'η₁ = 80 %'], ['étape 2', 'η₂ = 70 %']], 22),
  'os-deux2': cartes('Synthèse en deux étapes, rendement global 54 %, première étape 90 %.', [['étape 1', 'η₁ = 90 %'], ['étape 2', 'η₂ = ?'], ['global', '54 %']], 20),
  'os-verte': cartes('Choix de synthèse : réactifs, solvant, déchets.', [['réactifs', ''], ['solvant', ''], ['déchets', ''], ['énergie', '']]),
  'os-compare': cartes('Deux protocoles : A à 90 % avec un solvant chloré toxique, B à 80 % dans l’éthanol.', [['A : 90 %', 'solvant chloré toxique'], ['B : 80 %', 'dans l’éthanol']], 24),
  'os-subst': eq('Équation : bromoéthane plus ion hydroxyde donne éthanol plus ion bromure.', 'CH₃CH₂Br + HO⁻ → CH₃CH₂OH + Br⁻'),
  'os-add': eq('Équation : propène plus bromure d’hydrogène donne 2-bromopropane.', 'CH₃CH=CH₂ + HBr → CH₃CHBrCH₃'),
  'os-elim': eq('Équation : bromoéthane plus ion hydroxyde donne éthène, eau et ion bromure.', 'CH₃CH₂Br + HO⁻ → CH₂=CH₂ + H₂O + Br⁻'),
  'os-fleche': function Fleches() { return <Cadre hauteur={110} titre="Une flèche courbe dans un mécanisme."><path d="M120,80 C160,10 280,10 320,80" fill="none" stroke={COTE} strokeWidth="6" /><path d="M322,86 l-20,-12 l18,-10 z" fill={COTE} /><Texte x={220} y={100} taille={17} gras>flèche courbe</Texte></Cadre>; },
  'os-nucleo': eq('Ion hydroxyde et bromoéthane.', 'HO⁻ + CH₃–CH₂–Br'),
  'os-markov': eq('Addition de HBr sur le propène, produit majoritaire 2-bromopropane.', 'CH₃CH=CH₂ + HBr', 'majoritaire : CH₃–CHBr–CH₃'),
  'os-carbocations': cartes('Carbocations primaire, secondaire, tertiaire.', [['I', 'primaire'], ['II', 'secondaire'], ['III', 'tertiaire']], 28),
  'os-racemique': cartes('Énantiomères R et S.', [['énantiomère R', ''], ['énantiomère S', '']], 21),
  'os-ee': cartes('Mélange de 70 % de R et 30 % de S.', [['R', '70 %'], ['S', '30 %']], 30),
  'os-plan': function Plan() { return <Cadre hauteur={180} titre="Carbocation plan attaqué par un nucléophile, par le dessus ou par le dessous."><path d="M130,95 L220,70 L330,95 L240,120 Z" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={230} y={104} taille={24} gras>C⁺</Texte><Fleche x1={230} y1={15} x2={230} y2={65} c={COTE} e={5} /><Fleche x1={230} y1={170} x2={230} y2={125} c={COTE} e={5} /><Texte x={285} y={30} taille={20} gras>Nu⁻</Texte><Texte x={285} y={165} taille={20} gras>Nu⁻</Texte></Cadre>; },
  'os-alpha': ligne('Pouvoir rotatoire spécifique +25,0, concentration 0,080 g par millilitre, cuve de 1,0 dm.', '[α] = +25,0 °·mL·g⁻¹·dm⁻¹', 'C = 0,080 g·mL⁻¹ · ℓ = 1,0 dm'),
  'os-conc': ligne('Pouvoir rotatoire spécifique −30, cuve de 1,0 dm, déviation −1,5 degré.', '[α] = −30 °·mL·g⁻¹·dm⁻¹', 'α = −1,5° · ℓ = 1,0 dm'),
  'os-biot-ee': ligne('Énantiomère pur : +60 ; mélange : +15.', 'pur : [α] = +60', 'mélange : [α] = +15  (°·mL·g⁻¹·dm⁻¹)'),
  'os-signe': cartes('Un énantiomère dévie de +12 degrés ; son énantiomère, dans les mêmes conditions.', [['énantiomère 1', '+12°'], ['énantiomère 2', '?']], 21),
  'os-meso': cartes('Deux formes mésomères d’une même espèce.', [['forme 1', ''], ['forme 2', '']], 24),
  'os-etha': function Etha() { return <Cadre hauteur={150} titre="Deux formes limites de l’ion éthanoate : la double liaison est portée par l’un ou l’autre oxygène.">{[[20, 'O', 'O⁻'], [250, 'O⁻', 'O']].map(([x, h, b], i) => <g key={x}><Texte x={x + 35} y={83} taille={22} gras>CH₃–C</Texte><path d={`M${x + 70},68 L${x + 110},42 M${x + 70},82 L${x + 110},108`} stroke={MUR} strokeWidth="3" /><path d={i ? `M${x + 66},90 L${x + 106},116` : `M${x + 66},60 L${x + 106},34`} stroke={MUR} strokeWidth="3" /><Texte x={x + 135} y={45} taille={22} gras>{h}</Texte><Texte x={x + 135} y={120} taille={22} gras>{b}</Texte></g>)}<Fleche x1={185} y1={75} x2={240} y2={75} double /></Cadre>; },
  'os-formes': cartes('Plusieurs formes limites d’un ion.', [['forme 1', '?'], ['forme 2', '?'], ['forme 3', '?']], 21),
  'os-ch3p': ligne('Le carbocation méthyle CH₃⁺.', 'CH₃⁺', 'géométrie (méthode VSEPR) ?'),
  'os-ch3m': ligne('Le carbanion méthyle CH₃⁻.', 'CH₃⁻', 'géométrie (méthode VSEPR) ?'),
  'os-carbanions': cartes('Deux carbanions : éthyle (primaire) et tertiobutyle (tertiaire).', [['CH₃–CH₂⁻', 'primaire'], ['(CH₃)₃C⁻', 'tertiaire']], 24),
  'os-allyle': cartes('Deux carbocations primaires : allyle et propyle.', [['CH₂=CH–CH₂⁺', 'primaire'], ['CH₃–CH₂–CH₂⁺', 'primaire']], 20),
  // solubilité
  'os-melange': ligne('Après mélange : ions baryum 2,0×10⁻³ et sulfate 1,0×10⁻³ mol par litre ; Ks = 1,0×10⁻¹⁰.', '[Ba²⁺] = 2,0×10⁻³ · [SO₄²⁻] = 1,0×10⁻³', 'en mol·L⁻¹ · Ks(BaSO₄) = 1,0×10⁻¹⁰', 21),
  'os-caf2': eq('Dissolution du fluorure de calcium.', 'CaF₂(s) = Ca²⁺(aq) + 2 F⁻(aq)'),
  'os-pks': ligne('Fluorure de calcium, Ks = 4,0×10⁻¹¹.', 'CaF₂ : Ks = 4,0×10⁻¹¹'),
  'os-qr-inf': ligne('Quotient de réaction inférieur à Ks.', 'Qr < Ks'),
  'os-qr-sup': ligne('Quotient de réaction supérieur à Ks pour les ions baryum et sulfate.', 'Qr > Ks', 'ions Ba²⁺ et SO₄²⁻'),
  'os-baso4': ligne('Sulfate de baryum, Ks = 1,0×10⁻¹⁰.', 'BaSO₄(s) = Ba²⁺ + SO₄²⁻', 'Ks = 1,0×10⁻¹⁰', 22),
  'os-s-caf2': ligne('Fluorure de calcium, Ks = 4,0×10⁻¹¹.', 'CaF₂(s) = Ca²⁺ + 2 F⁻', 'Ks = 4,0×10⁻¹¹', 22),
  'os-masse': ligne('Solubilité du sulfate de baryum et masse molaire.', 's = 1,0×10⁻⁵ mol·L⁻¹', 'M(BaSO₄) = 233 g·mol⁻¹'),
  'os-compks': cartes('Deux sels : BaSO₄ de type AB, CaF₂ de type AB₂.', [['BaSO₄ (AB)', 'Ks = 1,0×10⁻¹⁰'], ['CaF₂ (AB₂)', 'Ks = 4,0×10⁻¹¹']], 24),
  'os-saturee': becher('Solution saturée de fluorure de calcium dans l’eau pure avec du solide au fond.', 'CaF₂ : solution saturée', { cristaux: true, couleur: EAU }),
  'os-mg': ligne('Ions Mg²⁺ à 0,010 mol par litre.', '[Mg²⁺] = 0,010 mol·L⁻¹', 'Ks(Mg(OH)₂) = 1,0×10⁻¹¹'),
  'os-ni': ligne('Ions Ni²⁺ à 0,10 mol par litre.', '[Ni²⁺] = 0,10 mol·L⁻¹', 'Ks(Ni(OH)₂) = 1,0×10⁻¹⁵'),
  'os-ordre': Ph('Axe des pH : Ni(OH)₂ commence à précipiter à 7,0 et Mg(OH)₂ à 9,5.', [[7, null, 62, 'Ni(OH)₂ dès 7,0', VERT_], [9.5, null, 28, 'Mg(OH)₂ dès 9,5', BLEU]]),
  'os-fin': ligne('Fin de précipitation de Ni²⁺ quand sa concentration vaut 1,0×10⁻⁵.', 'fin : [Ni²⁺] = 1,0×10⁻⁵ mol·L⁻¹', 'Ks(Ni(OH)₂) = 1,0×10⁻¹⁵'),
  'os-gamme': Ph('Axe des pH : Ni(OH)₂ précipite de 7,0 à 9,0 ; Mg(OH)₂ commence à 9,5.', [[7, 9, 62, 'Ni(OH)₂ : de 7,0 à 9,0', VERT_], [9.5, null, 28, 'Mg(OH)₂ dès 9,5', BLEU]]),
  'os-endo': becher('Dissolution endothermique d’un sel.', 'dissolution endothermique', { chauffe: true, cristaux: true, couleur: EAU }),
  'os-selx': ligne('Sel X : 25 g pour 100 g d’eau à 20 °C, 60 g à 60 °C ; on met 40 g à 20 °C.', '40 g de X dans 100 g d’eau à 20 °C', 's : 25 g à 20 °C · 60 g à 60 °C (pour 100 g d’eau)', 22),
  'os-selx30': ligne('30 g de sel X ; solubilité 60 g pour 100 g d’eau à 60 °C.', '30 g de sel X', 's = 60 g pour 100 g d’eau à 60 °C'),
  'os-soude': becher('On ajoute de la soude pour précipiter un hydroxyde métallique.', 'on ajoute de la soude', { cristaux: true, couleur: EAU }),
  'os-extraire': cartes('Solubilité d’un solide X qui augmente beaucoup avec la température.', [['à froid', 'peu soluble'], ['à chaud', 'très soluble']], 22),
  // oxydoréduction
  'os-esh': ligne('L’électrode standard à hydrogène, référence des potentiels.', 'ESH', 'potentiel de référence ?'),
  'os-nernst-fe': ligne('Couple Fe³⁺/Fe²⁺.', 'E°(Fe³⁺/Fe²⁺) = 0,77 V', '[Fe³⁺] = 0,10 · [Fe²⁺] = 0,010 mol·L⁻¹'),
  'os-nernst-cu': ligne('Couple Cu²⁺/Cu.', 'E°(Cu²⁺/Cu) = 0,34 V', '[Cu²⁺] = 1,0×10⁻³ mol·L⁻¹ · a(Cu) = 1'),
  'os-mno4': ligne('Couple permanganate / ion manganèse II.', 'MnO₄⁻ + 8 H⁺ + 5 e⁻ = Mn²⁺ + 4 H₂O', 'E° = 1,51 V', 20),
  'os-mno4-ph': ligne('Couple permanganate : [MnO₄⁻] = [Mn²⁺] et pH = 2,0.', 'MnO₄⁻ + 8 H⁺ + 5 e⁻ = Mn²⁺ + 4 H₂O', 'E° = 1,51 V · [MnO₄⁻] = [Mn²⁺] · pH = 2,0', 20),
  'os-fe-ajout': becher('On ajoute des ions Fe²⁺ dans une solution du couple Fe³⁺/Fe²⁺.', 'Fe³⁺ / Fe²⁺ : on ajoute Fe²⁺', { couleur: '#fde68a' }),
  'os-pente': ligne('Tracé de E en fonction du logarithme de la concentration en Cu²⁺.', 'E = f(log[Cu²⁺])', 'n = 2 électrons'),
  'os-inverse': ligne('Tension à vide entre l’ESH et une électrode de cuivre : 0,28 V.', 'U = 0,28 V', 'ESH et Cu dans Cu²⁺ · E° = 0,34 V'),
  'os-std': cartes('Couples Fe³⁺/Fe²⁺ (0,77 V) et Cu²⁺/Cu (0,34 V).', [['Fe³⁺ / Fe²⁺', 'E° = 0,77 V'], ['Cu²⁺ / Cu', 'E° = 0,34 V']], 24),
  'os-logk': eq('Réaction entre Fe³⁺ et le cuivre.', '2 Fe³⁺ + Cu → 2 Fe²⁺ + Cu²⁺', 'n = 2 · E° : 0,77 V et 0,34 V'),
  'os-k14': ligne('Constante d’équilibre d’environ 10 puissance 14.', 'K ≈ 10¹⁴'),
  'os-qrk': ligne('Quotient de réaction initial inférieur à K.', 'état initial : Qr < K'),
  'os-e': cartes('Potentiels calculés : Fe 0,83 V, Cu 0,25 V.', [['Fe³⁺ / Fe²⁺', 'E = 0,83 V'], ['Cu²⁺ / Cu', 'E = 0,25 V']], 24),
  'os-demi': ligne('Couple permanganate / manganèse II en milieu acide.', 'MnO₄⁻ / Mn²⁺', 'milieu acide : demi-équation ?'),
  'os-cr': eq('Demi-équation du dichromate avec n électrons.', 'Cr₂O₇²⁻ + 14 H⁺ + n e⁻ = 2 Cr³⁺ + 7 H₂O', 'n = ?'),
  'os-basique': eq('Demi-équation en milieu acide à écrire en milieu basique.', 'MnO₄⁻ + 4 H⁺ + 3 e⁻ = MnO₂ + 2 H₂O', 'en milieu basique ?'),
  'os-coef': eq('Équation entre permanganate et eau oxygénée, coefficient b inconnu.', '2 MnO₄⁻ + b H₂O₂ + 6 H⁺', '→ 2 Mn²⁺ + b O₂ + 8 H₂O'),
  'os-titr': titrage('Titrage d’eau oxygénée acidifiée par du permanganate violet.', 'MnO₄⁻ (violet)', 'H₂O₂ acidifiée'),
  'os-titr-calc': titrage('10,0 mL d’eau oxygénée titrés par du permanganate à 2,00×10⁻² mol par litre, équivalence à 12,5 mL.', 'C = 2,00×10⁻² mol·L⁻¹', '10,0 mL · V_E = 12,5 mL'),
  'os-dilu': transfo('Solution commerciale diluée 20 fois ; solution diluée à 0,0625 mol par litre.', 'commerce : ?', '0,0625 mol·L⁻¹', 'dilution : 20 fois'),
  'os-indirect': cartes('Titrage indirect : l’espèce à doser X, puis un titrant.', [['X', 'à doser'], ['étape 1', '?'], ['étape 2', '?']], 22),
  'os-indirect-calc': ligne('X forme du diiode mole à mole ; le diiode est titré par le thiosulfate 0,100 mol par litre, V équivalent 12,0 mL.', '1 X → 1 I₂ ; I₂ + 2 S₂O₃²⁻ → …', 'C = 0,100 mol·L⁻¹ · V_E = 12,0 mL', 22),
  'os-potentio': Potentio,
  'os-fe-ce': titrage('Titrage potentiométrique de Fe²⁺ par un oxydant fort.', 'oxydant', 'Fe²⁺'),
  'os-tpt': titrage('20,0 mL d’ions Fe²⁺ titrés par Ce⁴⁺ à 0,050 mol par litre, équivalence à 8,0 mL.', 'Ce⁴⁺ : 0,050 mol·L⁻¹', '20,0 mL de Fe²⁺ · V_E = 8,0 mL'),
  'os-oxplus': ligne('La concentration de l’oxydant augmente.', '[Ox] augmente ↗', 'potentiel du couple ?'),
  'os-vide': ligne('Mesure d’une tension à vide pour trouver une concentration.', 'tension à vide → concentration ?'),
  'os-additionner': cartes('Deux demi-équations échangeant des nombres d’électrons différents.', [['demi-équation 1', '5 e⁻'], ['demi-équation 2', '2 e⁻']], 20),
  'os-pourquoi': ligne('Titrage indirect.', 'titrage indirect', 'dans quel cas ?'),
};
