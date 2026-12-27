// Schémas des questions en direct de terminale générale (physique) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo, becher } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
const terre = (x, y, r = 40) => <g><circle cx={x} cy={y} r={r} fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={x} y={y + 6} taille={16} gras>Terre</Texte></g>;

export const DESSINS_TERMINALE2 = {
  // mouvement
  'gu-derivee': transfo('Du vecteur position au vecteur vitesse.', 'position', 'vitesse', '?'),
  'gu-xt': d('x(t) = 2,0 t² + 3,0 t, instant 2,0 s.', 'x(t) = 2,0 t² + 3,0 t', 'x en m, t en s · t = 2,0 s'),
  'gu-mru': d('Mouvement rectiligne uniforme.', 'rectiligne uniforme : a ?'),
  'gu-mrua': d('Mouvement rectiligne uniformément accéléré.', 'rectiligne uniformément accéléré'),
  // Newton
  'gu-newton': d('Système de masse constante.', 'masse constante : ΣF = ?'),
  'gu-livre': function Fig() { return <Cadre hauteur={120} titre="Un livre immobile sur une table."><rect x="160" y="45" width="120" height="26" rx="4" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={63} taille={16} gras>livre</Texte><path d="M100,71 H340 M130,71 V110 M310,71 V110" stroke={MUR} strokeWidth="5" fill="none" /></Cadre>; },
  'gu-gali': d('Chute d’une bille dans une salle de classe.', 'bille qui tombe dans une salle', 'référentiel terrestre'),
  'gu-halt': function Fig() { return <Cadre hauteur={100} titre="Deux sphères identiques reliées par une tige de masse négligeable."><path d="M110,50 H330" stroke={MUR} strokeWidth="5" /><circle cx="100" cy="50" r="28" fill={EAU} stroke={MUR} strokeWidth="2.5" /><circle cx="340" cy="50" r="28" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={100} y={57} taille={18} gras>m</Texte><Texte x={340} y={57} taille={18} gras>m</Texte></Cadre>; },
  'gu-projectile': function Fig() { return <Cadre hauteur={130} titre="Un projectile lancé obliquement, champ de pesanteur uniforme."><path d="M50,110 Q220,-40 390,110" fill="none" stroke={BLEU} strokeWidth="4" strokeDasharray="8 5" /><Fleche x1={50} y1={110} x2={110} y2={60} e={4} /><Texte x={68} y={55} taille={18} gras>v₀</Texte><Fleche x1={410} y1={20} x2={410} y2={70} e={3} /><Texte x={395} y={38} taille={18} gras>g</Texte></Cadre>; },
  'gu-condo': d('Condensateur plan : on double U.', 'E = U / d · U double, d fixe'),
  'gu-chute-ec': d('Chute sans frottement.', 'chute sans frottement'),
  'gu-accel': d('Accélérateur linéaire de particules.', 'accélérateur linéaire', 'particules chargées'),
  'gu-sat': function Fig() { return <Cadre hauteur={160} titre="Un satellite en orbite circulaire autour de la Terre.">{terre(220, 80, 30)}<circle cx="220" cy="80" r="68" fill="none" stroke={MUR} strokeDasharray="6 4" strokeWidth="2" /><circle cx="288" cy="80" r="8" fill="#c2410c" /><Texte x={345} y={55} taille={16} gras>satellite</Texte></Cadre>; },
  'gu-kepler': d('Satellites en orbite circulaire autour de la Terre.', 'orbites circulaires : T et r ?'),
  'gu-geo': d('Satellite géostationnaire.', 'satellite géostationnaire'),
  // fluides
  'gu-arch': function Imm() { return <Cadre hauteur={130} titre="Un objet entièrement immergé dans un fluide."><rect x="130" y="15" width="180" height="105" fill={EAU} /><path d="M130,5 V120 H310 V5" fill="none" stroke={MUR} strokeWidth="3" /><rect x="185" y="50" width="70" height="45" rx="4" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={79} taille={16} gras>objet</Texte></Cadre>; },
  'gu-pi': d('Objet de 2,0 L immergé dans l’eau.', 'V = 2,0 L (immergé)', 'ρ = 1 000 kg·m⁻³ · g = 9,8 N·kg⁻¹'),
  'gu-flotte': function Fig() { return <Cadre hauteur={120} titre="Un objet flotte à l’équilibre."><rect x="90" y="60" width="260" height="55" fill={EAU} /><rect x="180" y="40" width="80" height="40" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><path d="M90,60 H180 M260,60 H350" stroke={BLEU} strokeWidth="4" /></Cadre>; },
  'gu-glacon': d('Glaçon flottant sur l’eau.', 'ρ(glaçon) ≈ 920 · ρ(eau) = 1 000', 'en kg·m⁻³'),
  'gu-section': d('Tuyau avec rétrécissement.', 'S₁ = 4,0 cm² · v₁ = 1,5 m·s⁻¹', 'puis S₂ = 1,0 cm²'),
  'gu-bernoulli': transfo('Écoulement permanent horizontal sans frottement.', 'v augmente', 'pression ?', 'horizontal, sans frottement'),
  // ondes
  'gu-hp': function Fig() { return <Cadre hauteur={130} titre="Deux haut-parleurs en phase et un point M.">{[30, 100].map((y, i) => <g key={y}><rect x="60" y={y - 18} width="34" height="36" fill={EAU} stroke={MUR} strokeWidth="2.5" /><path d={`M94,${y} L330,65`} stroke={MUR} strokeDasharray="6 4" strokeWidth="2" /><Texte x={40} y={y + 6} taille={16} gras>{i ? 'S₂' : 'S₁'}</Texte></g>)}<circle cx="335" cy="65" r="7" fill="#c2410c" /><Texte x={362} y={71} taille={18} gras>M</Texte></Cadre>; },
  'gu-ambulance': function Fig() { return <Cadre hauteur={120} titre="Une ambulance s’approche d’un observateur."><rect x="40" y="45" width="90" height="40" rx="8" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={85} y={71} taille={14} gras>ambulance</Texte><Fleche x1={140} y1={65} x2={230} y2={65} e={5} /><circle cx="340" cy="42" r="14" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><path d="M340,56 V92 M340,92 L325,115 M340,92 L355,115 M318,70 H362" stroke={MUR} strokeWidth="3" fill="none" /></Cadre>; },
  'gu-radar': d('Radar Doppler à 24,0 GHz.', 'f_e = 24,0 GHz · δf = 1,6 kHz', 'c = 3,0×10⁸ m·s⁻¹'),
  'gu-niveau': transfo('L’intensité sonore est multipliée par 10.', 'I', '10 × I', 'niveau L ?'),
  'gu-distance': transfo('On double la distance à une source sonore ponctuelle.', 'distance r', 'distance 2r', 'champ libre'),
  // lunette et photons
  'gu-afocale': d('Lunette astronomique dite afocale.', 'lunette afocale'),
  'gu-lunette': cartes('Lunette astronomique : deux lentilles.', [['objectif', ''], ['oculaire', '']], 24),
  'gu-diametre': cartes('Fiche d’une lunette : quatre caractéristiques.', [['diamètre', 'objectif'], ['diamètre', 'oculaire'], ['longueur', 'du tube'], ['couleur', 'du tube']], 17),
  'gu-pv': transfo('Une cellule photovoltaïque reçoit de la lumière.', 'lumière', 'cellule PV', 'fonction ?'),
  'gu-rdt': transfo('Une cellule reçoit 100 W et fournit 18 W électriques.', '100 W reçus', '18 W fournis', 'cellule PV'),
  'gu-photon': d('Photon de 500 nm.', 'λ = 500 nm', 'h = 6,63×10⁻³⁴ J·s · c = 3,00×10⁸ m·s⁻¹'),
  'gu-seuil': d('Matériau d’énergie seuil 2,0 eV.', 'énergie seuil : 2,0 eV'),
  'gu-ec-nu': d('La fréquence de la lumière augmente, au-dessus du seuil.', 'ν > ν seuil, ν augmente'),
  // circuit RC
  'gu-courant': d('Courant et charge dans un fil.', 'i et q : quel lien ?'),
  'gu-capacite': d('Relation q = C u.', 'q = C × u : que représente C ?'),
  'gu-continuite': d('Tension aux bornes d’un condensateur.', 'u_C ne peut pas varier brusquement'),
  'gu-decharge': d('Décharge dans une résistance, i orientée dans le sens de charge.', 'décharge : signe de i ?', 'i orientée dans le sens de charge'),
  'gu-rc2': transfo('On double R sans changer C.', 'R', '2R', 'C inchangée'),
  'gu-ecran': d('Écran tactile capacitif.', 'écran tactile capacitif', 'un doigt le touche'),
  // gaz parfait
  'gu-gaz': d('Un gaz parfait, vu à l’échelle des molécules.', 'les molécules d’un gaz parfait'),
  'gu-isotherme': transfo('Volume divisé par 2 à température et quantité constantes.', 'V ; P', 'V / 2 ; ?', 'T et n constantes'),
  'gu-isochore': transfo('Gaz en récipient rigide, de 300 K à 600 K.', '300 K', '600 K', 'volume constant'),
  'gu-rho': d('Masse volumique d’un gaz parfait.', 'gaz parfait, masse molaire M', 'T et P données · ρ ?'),
  'gu-mongolfiere': d('Air d’une montgolfière chauffé à pression constante.', 'air chauffé, pression constante'),
  'gu-limites': d('Limites du modèle du gaz parfait.', 'gaz parfait : quand non ?'),
  // bilans d'énergie
  'gu-energie-u': d('Énergie interne.', 'énergie interne U'),
  'gu-solide': transfo('La température d’un solide augmente.', 'solide froid', 'solide chaud', 'U ?'),
  'gu-contact': cartes('Deux corps de températures différentes en contact.', [['corps', 'chaud'], ['corps', 'froid']], 24),
  'gu-soleil': function Fig() { return <Cadre hauteur={120} titre="Le Soleil chauffe la Terre à travers le vide."><circle cx="70" cy="60" r="42" fill="#fde047" stroke={MUR} strokeWidth="2.5" /><Texte x={70} y={66} taille={16} gras>Soleil</Texte><Texte x={220} y={48} taille={17} gras>vide</Texte><Fleche x1={125} y1={65} x2={310} y2={65} e={4} />{terre(370, 60, 32)}</Cadre>; },
  'gu-mur': d('Mur à mieux isoler.', 'moins de flux à travers le mur'),
  'gu-serre': d('Effet de serre.', 'effet de serre : température ?'),
  'gu-albedo': transfo('L’albédo de la Terre augmente.', 'albédo', 'albédo ↑', 'température ?'),
  'gu-newton-th': d('Loi de Newton du transfert thermique.', 'objet à T · thermostat à T_ext', 'flux Φ ?'),
  'gu-tau': d('Capacité 2 000 J/K, h = 10, S = 0,40 m².', 'C = 2 000 J·K⁻¹ · h = 10 W·m⁻²·K⁻¹', 'S = 0,40 m²'),
  'gu-manchon': d('Tasse de café dans un manchon isolant.', 'café dans un manchon : h ↓'),
  'gu-forme': d('Objet chaud dans l’air à température constante.', 'objet chaud, air à T_ext', 'T(t) ?'),
  'gu-inc': becher('De l’eau liquide chauffée sans changement d’état.', 'eau chauffée', { chauffe: true, couleur: EAU }),
  // mesure
  'gu-variab': d('Dix répétitions d’une même mesure.', '10 mesures : valeurs différentes'),
  'gu-n16': d('16 mesures, écart-type 0,20.', 'n = 16 · s = 0,20'),
  'gu-nmul': d('Diviser par 2 l’incertitude de type A.', 'u = s / √n : on veut u / 2'),
  'gu-regle': d('Règle graduée au millimètre, une seule lecture.', 'règle au mm, une lecture'),
  'gu-voltm': d('Voltmètre numérique de résolution 0,01 V.', 'résolution 0,01 V', 'loi uniforme, largeur 0,01 V'),
  'gu-compo': d('Résistivité déduite de plusieurs grandeurs.', 'ρ : plusieurs grandeurs mesurées'),
  'gu-ecriture': d('Écriture d’un résultat de mesure.', 'écrire m avec u(m)'),
  'gu-z08': d('Quotient égal à 0,8.', '|m_mes − m_ref| / u = 0,8'),
  'gu-z5': d('Quotient égal à 5.', '|m_mes − m_ref| / u = 5'),
};
