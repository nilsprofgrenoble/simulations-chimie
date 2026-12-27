// Schémas des questions en direct de 1re générale (mécanique, champs, fluides, électricité, énergie) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo, becher } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
const boule = (x, y, t, r = 24) => <g><circle cx={x} cy={y} r={r} fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={x} y={y + 7} taille={18} gras>{t}</Texte></g>;
const bloc = (x, y, t, l = 90) => <g><rect x={x} y={y} width={l} height="44" rx="6" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={x + l / 2} y={y + 29} taille={16} gras>{t}</Texte></g>;
const deuxCharges = (titre, a, b, dist, note) => function Fig() {
  return <Cadre hauteur={150} titre={titre}>{boule(90, 55, a, 30)}{boule(350, 55, b, 30)}<path d="M90,100 H350 M90,92 V108 M350,92 V108" stroke={COTE} strokeWidth="2" fill="none" /><Texte x={220} y={124} taille={18} gras>{dist}</Texte>{note && <Texte x={220} y={146} taille={15}>{note}</Texte>}</Cadre>;
};

export const DESSINS_PREMIERE2 = {
  // champs
  'ph2-repousse': function Fig() { return <Cadre hauteur={110} titre="Deux boules chargées s’écartent l’une de l’autre.">{boule(170, 55, '?')}{boule(270, 55, '?')}<Fleche x1={142} y1={55} x2={70} y2={55} e={5} /><Fleche x1={298} y1={55} x2={370} y2={55} e={5} /></Cadre>; },
  'ph2-regle': function Fig() { return <Cadre hauteur={140} titre="Une règle frottée au-dessus de petits morceaux de papier neutres."><rect x="90" y="25" width="260" height="26" rx="6" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={44} taille={16} gras>règle frottée</Texte>{[140, 200, 260].map(x => <rect key={x} x={x} y="95" width="34" height="14" fill="#f8fafc" stroke={MUR} strokeWidth="2" />)}<Texte x={220} y={132} taille={16}>papiers neutres</Texte></Cadre>; },
  'ph2-dist': deuxCharges('Deux charges : la distance double.', 'q₁', 'q₂', 'd  puis  2d'),
  'ph2-double': deuxCharges('Deux charges : la charge q₁ double.', '2q₁', 'q₂', 'd inchangée', 'q₁ a doublé'),
  'ph2-terre': function Fig() { return <Cadre hauteur={130} titre="La Terre attire la Lune avec une force F.">{boule(80, 65, 'Terre', 45)}{boule(360, 65, 'Lune', 25)}<Fleche x1={332} y1={65} x2={240} y2={65} e={5} /><Texte x={290} y={52} taille={17} gras>F</Texte></Cadre>; },
  'ph2-analogie': cartes('Interaction électrostatique et interaction gravitationnelle.', [['charges', 'q₁ et q₂'], ['masses', 'm₁ et m₂']], 22),
  'ph2-astre': d('Astre de masse 6,4×10²³ kg, à 3,4×10⁶ m du centre.', 'M = 6,4×10²³ kg · d = 3,4×10⁶ m', 'G = 6,67×10⁻¹¹ N·m²·kg⁻²'),
  'ph2-astronaute': cartes('Un astronaute sur la Terre et sur la Lune, g plus petit sur la Lune.', [['Terre', 'g'], ['Lune', 'g plus petit']], 24),
  'ph2-lignes-u': function Fig() { return <Cadre hauteur={150} titre="Carte de lignes de champ : à identifier.">{[35, 75, 115].map(y => <Fleche key={y} x1={90} y1={y} x2={350} y2={y} e={3} />)}<Texte x={220} y={146} taille={16}>une carte de champ</Texte></Cadre>; },
  // fluides
  'ph2-gaz': function Fig() { return <Cadre hauteur={150} titre="Un gaz dans un récipient rigide que l’on chauffe."><rect x="140" y="15" width="160" height="90" fill={EAU} stroke={MUR} strokeWidth="6" />{[[165, 40], [210, 75], [255, 35], [280, 85], [180, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill={BLEU} />)}{[170, 220, 270].map(x => <path key={x} d={`M${x},135 q-6,-10 0,-20 q8,10 0,20`} fill="#f97316" />)}<Texte x={370} y={65} taille={16} gras>rigide</Texte></Cadre>; },
  'ph2-compression': transfo('Un gaz comprimé à température constante.', 'volume V', 'volume < V', 'T constante'),
  'ph2-paroi': function Fig() { return <Cadre hauteur={130} titre="Un fluide contre une paroi plane : direction de la force ?"><rect x="80" y="15" width="180" height="100" fill={EAU} /><rect x="260" y="15" width="14" height="100" fill={MUR} /><Texte x={170} y={72} taille={17} gras>fluide</Texte><Texte x={350} y={72} taille={17} gras>paroi</Texte></Cadre>; },
  'ph2-mariotte': transfo('Volume divisé par 3 à température constante.', 'V ; P', 'V / 3 ; ?', 'T constante'),
  'ph2-plongee': function Fig() { return <Cadre hauteur={160} titre="Un plongeur descend plus profond."><rect x="100" y="25" width="240" height="120" fill={EAU} /><path d="M100,25 H340" stroke={BLEU} strokeWidth="4" />{boule(180, 60, '1', 16)}{boule(260, 120, '2', 16)}<Fleche x1={196} y1={72} x2={244} y2={108} e={3} /></Cadre>; },
  'ph2-absolue': d('À 20 m sous l’eau, pression relative 2 bar.', 'profondeur 20 m : P relative ≈ 2 bar', 'P atm ≈ 1 bar'),
  // mouvement
  'ph2-ralenti': function Fig() { return <Cadre hauteur={110} titre="Un mobile qui ralentit en ligne droite.">{[30, 130, 205, 255].map(x => <circle key={x} cx={x + 20} cy="55" r="12" fill={BLEU} />)}<Fleche x1={320} y1={55} x2={400} y2={55} e={4} /><Texte x={360} y={42} taille={15}>mouvement</Texte><Texte x={180} y={95} taille={16}>positions à intervalles de temps égaux</Texte></Cadre>; },
  'ph2-mru': d('Mouvement rectiligne uniforme.', 'mouvement rectiligne uniforme', 'ΣF = ?'),
  'ph2-chariots': function Fig() { return <Cadre hauteur={130} titre="La même force sur deux chariots de 1 kg et 4 kg.">{bloc(150, 10, '1 kg')}{bloc(150, 70, '4 kg')}<Fleche x1={60} y1={32} x2={140} y2={32} e={5} /><Fleche x1={60} y1={92} x2={140} y2={92} e={5} /><Texte x={330} y={70} taille={17} gras>même force</Texte></Cadre>; },
  'ph2-dvcalc': d('Force de 20 N pendant 0,50 s sur un chariot de 2,0 kg.', 'ΣF = 20 N · Δt = 0,50 s', 'masse : 2,0 kg'),
  'ph2-palet': d('Palet de 0,50 kg, de 4,0 à 3,0 m/s en 0,20 s.', 'v : 4,0 → 3,0 m·s⁻¹ en 0,20 s', 'palet de 0,50 kg'),
  'ph2-echelle': d('Une chronophotographie avec une échelle.', 'échelle : 1 cm ↔ 10 cm réels', 'à quoi sert-elle ?'),
  // électricité
  'ph2-cuivre': d('Un fil de cuivre parcouru par un courant.', 'courant dans un fil de cuivre'),
  'ph2-q': d('Courant de 0,50 A pendant 2,0 min.', 'I = 0,50 A pendant 2,0 min'),
  'ph2-usee': cartes('Pile usagée : tension aux bornes en baisse.', [['appareil', 'gourmand : I grand'], ['pile usagée', 'U baisse']], 18),
  'ph2-radiateur': d('Radiateur de 2 kW pendant 3 h.', 'P = 2 kW · Δt = 3 h'),
  'ph2-lampe': d('Lampe de 60 W pendant 10 min.', 'P = 60 W · Δt = 10 min'),
  'ph2-ligne': cartes('Une ligne à très haute tension.', [['centrale', ''], ['ligne THT', ''], ['ville', '']], 20),
  'ph2-joule': d('Fil de 2,0 Ω parcouru par 3,0 A.', 'R = 2,0 Ω · I = 3,0 A'),
  'ph2-rdt': transfo('Une machine reçoit 100 W et fournit 80 W utiles.', '100 W reçus', '80 W utiles'),
  'ph2-bouilloire': d('Une bouilloire électrique.', 'bouilloire électrique', 'quelle puissance ?'),
  // énergie mécanique
  'ph2-voiture': transfo('La vitesse d’une voiture double.', 'vitesse v', 'vitesse 2v'),
  'ph2-cycliste': d('80 kg roulant à 36 km/h.', 'm = 80 kg · v = 36 km·h⁻¹', 'soit 10 m·s⁻¹'),
  'ph2-perp': function Fig() { return <Cadre hauteur={140} titre="Une force perpendiculaire au déplacement.">{bloc(180, 70, 'objet', 80)}<Fleche x1={220} y1={70} x2={220} y2={15} e={4} /><Texte x={245} y={30} taille={18} gras>F</Texte><Fleche x1={265} y1={92} x2={380} y2={92} e={4} /><Texte x={325} y={82} taille={15}>déplacement</Texte></Cadre>; },
  'ph2-frottement': function Fig() { return <Cadre hauteur={110} titre="Une force de frottement pendant un glissement.">{bloc(180, 30, 'objet', 80)}<Fleche x1={265} y1={52} x2={380} y2={52} e={4} /><Texte x={325} y={38} taille={15}>déplacement</Texte><Fleche x1={175} y1={72} x2={80} y2={72} e={4} /><Texte x={125} y={95} taille={16} gras>frottement</Texte></Cadre>; },
  'ph2-tec': d('Théorème de l’énergie cinétique.', 'théorème de l’énergie cinétique'),
  'ph2-chariot': d('Chariot de 2,0 kg au repos, poussé sur 3,0 m par 8,0 N, sans frottement.', 'v₀ = 0 · m = 2,0 kg · F = 8,0 N', 'sur 3,0 m, sans frottement'),
  'ph2-monte': function Fig() { return <Cadre hauteur={130} titre="Un objet monte de 2 mètres.">{bloc(150, 80, 'objet', 70)}<Fleche x1={260} y1={115} x2={260} y2={25} e={4} /><Texte x={295} y={75} taille={18} gras>+2 m</Texte></Cadre>; },
  'ph2-pomme': d('Pomme de 0,20 kg à 3,0 m, g = 9,8 N/kg.', 'm = 0,20 kg · z = 3,0 m', 'g = 9,8 N·kg⁻¹, z = 0 au sol'),
  'ph2-cas': cartes('Quatre situations.', [['chute', 'libre'], ['glissade', 'frottée'], ['para-', 'chute'], ['freinage', '']], 16),
  'ph2-bille': d('Une bille rebondit moins haut à chaque rebond.', 'rebonds de moins en moins hauts'),
  'ph2-pointage': d('Pointage vidéo : Ec augmente de 1,0 J, Epp diminue de 1,0 J.', 'ΔEc = +1,0 J · ΔEpp = −1,0 J'),
};
