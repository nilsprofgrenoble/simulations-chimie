// Schémas des questions en direct de TSTI2D : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

export const DESSINS_STI1B = {
  'sb-s1m-ref': ligne('Dans le train qui roule, le voyageur assis est immobile par rapport à… train en marche', 'train en marche', undefined, 24),
  'sb-s1m-translation': ligne('La cabine d’une grande roue reste horizontale. Son mouvement est… cabine de grande roue', 'cabine de grande roue', undefined, 24),
  'sb-s1m-vm': ligne('Quelle vitesse moyenne, en m/s ? d = 100 m ; Δt = 20 s', 'd = 100 m', 'Δt = 20 s', 24),
  'sb-s1m-kmh': ligne('Combien font 90 km/h en m/s ? 90 km·h⁻¹', '90 km·h⁻¹', undefined, 24),
  'sb-s1m-uniforme': ligne('À vitesse constante en ligne droite, les forces… voiture à 50 km/h constants ; ligne droite', 'voiture à 50 km/h constants', 'ligne droite', 20),
  'sb-s1m-travail': ligne('Quel travail de la force, en J ? F = 200 N · d = 10 m', 'F = 200 N · d = 10 m', undefined, 24),
  'sb-s1m-frott': transfo('Le travail des frottements sur une voiture qui avance est… mouvement vers frottement', 'mouvement', 'frottement', 'sens opposés'),
  'sb-s1m-puissance': ligne('Quelle puissance pour maintenir la vitesse, en kW ? frottements 500 N ; v = 20 m·s⁻¹', 'frottements 500 N', 'v = 20 m·s⁻¹', 24),
  'sb-s1m-ec': ligne('La vitesse double. L’énergie cinétique est multipliée par… v × 2', 'v × 2', undefined, 24),
  'sb-s1m-chute': transfo('Une balle tombe sans frottement. Que devient son énergie mécanique ? Ep diminue vers Ec augmente', 'Ep diminue', 'Ec augmente'),
  'sb-s1m-frein': ligne('Au freinage, où va l’énergie cinétique ? voiture qui freine', 'voiture qui freine', undefined, 24),
  'sb-s1m-ressort': ligne('Quelle force exerce le ressort, en N ? k = 200 N·m⁻¹ ; allongement 5 cm', 'k = 200 N·m⁻¹', 'allongement 5 cm', 24),
  'sb-s1m-epe': ligne('Si l’allongement double, l’énergie élastique est multipliée par… Δl × 2', 'Δl × 2', undefined, 24),
  'sb-s1m-echange': transfo('Un ressort comprimé lance une bille. Quelle conversion ? ressort comprimé vers bille lancée', 'ressort comprimé', 'bille lancée'),
  'sb-s1l-unite': ligne('Dans quelle unité s’exprime l’irradiance ? irradiance E ?', 'irradiance E ?', undefined, 24),
  'sb-s1l-puissance': ligne('Quelle puissance reçoit le panneau, en W ? E = 800 W·m⁻² ; S = 1,5 m²', 'E = 800 W·m⁻²', 'S = 1,5 m²', 24),
  'sb-s1l-conv': transfo('Que convertit un panneau photovoltaïque ? rayonnement vers ?', 'rayonnement', '?'),
  'sb-s1l-rdt': ligne('Quel est le rendement, en % ? reçue : 1 200 W ; électrique : 180 W', 'reçue : 1 200 W', 'électrique : 180 W', 24),
  'sb-s1l-laser': ligne('Laquelle décrit la lumière d’un laser ? faisceau laser', 'faisceau laser', undefined, 24),
  'sb-s1l-directif': ligne('Pourquoi un laser de 1 mW peut-il être dangereux ? 1 mW sur une petite tache', '1 mW sur une petite tache', undefined, 24),
  'sb-s1l-irr': ligne('Quelle irradiance, en W·m⁻² ? P = 1 mW ; S = 2 mm²', 'P = 1 mW', 'S = 2 mm²', 24),
  'sb-s1l-protection': ligne('Quelle précaution avec un laser de laboratoire ? faisceau laser', 'faisceau laser', undefined, 24),
  'sb-s1mt-acier': cartes('L’acier appartient à quelle famille ? métal alliage ; organique  ; minéral  ; composite ', [['métal', 'alliage'], ['organique', ''], ['minéral', ''], ['composite', '']], 15),
  'sb-s1mt-composite': ligne('Un matériau composite, c’est… fibres de carbone + résine', 'fibres de carbone + résine', undefined, 24),
  'sb-s1mt-test': ligne('Un solide est attiré par un aimant. Que peut-on penser ? solide + aimant', 'solide + aimant', undefined, 24),
  'sb-s1mt-velo': ligne('Pour un cadre de vélo léger et rigide, on regarde d’abord… cadre léger et rigide', 'cadre léger et rigide', undefined, 24),
  'sb-s1mt-casserole': ligne('Pourquoi le manche d’une casserole est-il souvent en plastique ? manche de casserole', 'manche de casserole', undefined, 24),
  'sb-s1mt-cycle': cartes('Qu’étudie une analyse du cycle de vie ? extraire  ; fabriquer  ; utiliser  ; recycler ', [['extraire', ''], ['fabriquer', ''], ['utiliser', ''], ['recycler', '']], 15),
  'sb-s1mt-rho': cartes('Lequel est le meilleur conducteur électrique ? cuivre ρ = 1,7×10⁻⁸ ; verre ρ ≈ 10¹²', [['cuivre', 'ρ = 1,7×10⁻⁸'], ['verre', 'ρ ≈ 10¹²']], 21),
  'sb-s1mt-rth': cartes('Une paroi isole bien quand sa résistance thermique est… simple vitrage R petite ; mur isolé R grande', [['simple vitrage', 'R petite'], ['mur isolé', 'R grande']], 21),
  'sb-s1mt-indice': transfo('La lumière passe de l’air dans le verre (n = 1,5). Sa vitesse… air n = 1,00 vers verre n = 1,50', 'air n = 1,00', 'verre n = 1,50'),
  'sb-s1k-produits': transfo('Combustion complète d’un hydrocarbure : quels produits ? CₓH_y + O₂ vers ?', 'CₓH_y + O₂', '?'),
  'sb-s1k-equation': ligne('CH₄ + … O₂ → CO₂ + 2 H₂O. Quel nombre manque ? CH₄ + ? O₂ → CO₂ + 2 H₂O', 'CH₄ + ? O₂ → CO₂ + 2 H₂O', undefined, 24),
  'sb-s1k-limitant': cartes('1 mol de CH₄ et 3 mol de O₂ : quel réactif est limitant ? CH₄ 1 mol ; O₂ 3 mol', [['CH₄', '1 mol'], ['O₂', '3 mol']], 21),
  'sb-s1k-co2': ligne('Quelle quantité de CO₂ se forme, en mol ? n(CH₄) = 3 mol ; O₂ en excès', 'n(CH₄) = 3 mol', 'O₂ en excès', 24),
  'sb-s1k-fossile': cartes('Lequel est un agro-carburant ? betterave éthanol ; pétrole gazole', [['betterave', 'éthanol'], ['pétrole', 'gazole']], 21),
  'sb-s1k-impact': ligne('Quel gaz à effet de serre vient de la combustion de carburants fossiles ? carburant fossile brûlé', 'carburant fossile brûlé', undefined, 24),
  'sb-s1k-groupe': ligne('Quel groupe caractéristique porte cette molécule ? CH₃–CH₂–OH', 'CH₃–CH₂–OH', undefined, 24),
  'sb-s1k-chaine': ligne('Combien d’atomes de carbone dans cette chaîne ? CH₃–CH₂–CH₂–OH', 'CH₃–CH₂–CH₂–OH', undefined, 24),
  'sb-s1r-oxydant': transfo('Un oxydant est une espèce qui… oxydant + n e⁻ vers réducteur', 'oxydant + n e⁻', 'réducteur'),
  'sb-s1r-oxydation': ligne('Zn → Zn²⁺ + 2 e⁻. Le zinc subit… Zn → Zn²⁺ + 2 e⁻', 'Zn → Zn²⁺ + 2 e⁻', undefined, 24),
  'sb-s1r-lame': ligne('Une lame de zinc se couvre de cuivre. Qui cède les électrons ? Zn dans Cu²⁺ → dépôt de Cu', 'Zn dans Cu²⁺ → dépôt de Cu', undefined, 24),
  'sb-s1r-demi': ligne('Combien d’électrons dans Fe → Fe²⁺ + … e⁻ ? Fe → Fe²⁺ + ? e⁻', 'Fe → Fe²⁺ + ? e⁻', undefined, 24),
  'sb-s1r-bilan': cartes('Quelle équation est correcte ? Cu²⁺/Cu  ; Zn²⁺/Zn ', [['Cu²⁺/Cu', ''], ['Zn²⁺/Zn', '']], 21),
  'sb-s1r-rouille': ligne('La corrosion du fer est… fer + air humide', 'fer + air humide', undefined, 24),
  'sb-s1r-oxyd': ligne('Dans la rouille, quelle espèce joue le rôle d’oxydant ? fer + O₂ + eau', 'fer + O₂ + eau', undefined, 24),
  'sb-s1r-zinc': ligne('Pourquoi recouvrir d’acier de zinc (galvanisation) ? acier zingué rayé', 'acier zingué rayé', undefined, 24),
  'sb-s1r-inox': cartes('Quel matériau résiste bien à la corrosion ? fer  ; inox ', [['fer', ''], ['inox', '']], 21),
  'sb-s1o-vide': cartes('Quelle onde se propage dans le vide ? son  ; lumière  ; vague ', [['son', ''], ['lumière', ''], ['vague', '']], 18),
  'sb-s1o-meca': ligne('Laquelle n’est pas une onde mécanique ? onde mécanique ou non ?', 'onde mécanique ou non ?', undefined, 24),
  'sb-s1o-matiere': ligne('Une onde transporte… bouchon sur une vague', 'bouchon sur une vague', undefined, 24),
  'sb-s1o-trans': transfo('La perturbation est perpendiculaire à la propagation. L’onde est… propagation → vers mouvement ↑↓', 'propagation →', 'mouvement ↑↓'),
  'sb-s1o-celerite': ligne('Quelle célérité, en m/s ? λ = 0,68 m ; f = 500 Hz', 'λ = 0,68 m', 'f = 500 Hz', 24),
  'sb-s1o-periode': ligne('Quelle période, en ms ? f = 250 Hz', 'f = 250 Hz', undefined, 24),
  'sb-s1o-fibre': ligne('Dans une fibre optique, la lumière reste guidée grâce… fibre optique', 'fibre optique', undefined, 24),
  'sb-s1o-module': transfo('Pour transporter une information, on… message vers onde modulée', 'message', 'onde modulée'),
  'sb-s1s-vide': ligne('Dans le vide, le son… sonnette sous cloche à vide', 'sonnette sous cloche à vide', undefined, 20),
  'sb-s1s-milieux': cartes('Où le son est-il le plus rapide ? air 340 m/s ; eau 1 500 m/s ; acier 5 000 m/s', [['air', '340 m/s'], ['eau', '1 500 m/s'], ['acier', '5 000 m/s']], 18),
  'sb-s1s-echo': ligne('À quelle distance est la paroi, en m ? écho reçu après 0,2 s ; v = 340 m·s⁻¹', 'écho reçu après 0,2 s', 'v = 340 m·s⁻¹', 24),
  'sb-s1s-hauteur': cartes('Un son plus aigu a… son A 200 Hz ; son B 800 Hz', [['son A', '200 Hz'], ['son B', '800 Hz']], 21),
  'sb-s1s-audible': ligne('Quel est le domaine audible de l’oreille humaine ? domaine audible ?', 'domaine audible ?', undefined, 24),
  'sb-s1s-fort': ligne('Comment est le son si l’amplitude augmente ? amplitude × 2 ; même fréquence', 'amplitude × 2', 'même fréquence', 24),
  'sb-s1s-intensite': ligne('Quelle intensité sonore, en W·m⁻² ? P = 0,02 W ; S = 2 m²', 'P = 0,02 W', 'S = 2 m²', 24),
  'sb-s1s-distance': ligne('Quand on s’éloigne de la source, l’intensité sonore… source sonore ((( ', 'source sonore ((( ', undefined, 24),
  'sb-s1m1-ordre': ligne('Fréquence croissante : quel ordre est correct ? radio · visible · UV · IR ; à classer', 'radio · visible · UV · IR', 'à classer', 24),
  'sb-s1m1-visible': ligne('Quelles longueurs d’onde sont visibles ? lumière visible : λ = ?', 'lumière visible : λ = ?', undefined, 24),
  'sb-s1m1-c': ligne('Célérité de la lumière dans le vide ? c = ?', 'c = ?', undefined, 24),
  'sb-s1m1-led': ligne('Quelle source a un spectre continu de lumière ? spectre continu ?', 'spectre continu ?', undefined, 24),
  'sb-s1m1-laser': ligne('Que signifie « λ = 650 nm » sur un laser ? laser λ = 650 nm ; P < 1 mW', 'laser λ = 650 nm', 'P < 1 mW', 24),
  'sb-s1m1-directif': ligne('Pourquoi le faisceau laser éclaire-t-il loin ? pointeur laser au mur ; à 20 m', 'pointeur laser au mur', 'à 20 m', 24),
  'sb-s1m1-uv': cartes('Quel rayonnement est responsable des coups de soleil ? UV  ; visible  ; IR ', [['UV', ''], ['visible', ''], ['IR', '']], 18),
  'sb-s1m1-protection': ligne('Quelle protection contre les UV au ski ? neige au soleil', 'neige au soleil', undefined, 24),
  'sb-xt': function PositionTemps() {
    return (
      <Cadre hauteur={230} titre="Position en fonction du temps : montée, palier, montée.">
        <path d="M60,20 V200 H420" stroke={MUR} strokeWidth="2.5" fill="none" />
        <path d="M60,200 L170,110 H290 L400,45" fill="none" stroke={BLEU} strokeWidth="4" />
        <Texte x={35} y={30} taille={18} gras>x</Texte><Texte x={405} y={222} taille={18} gras>t</Texte>
      </Cadre>);
  },
  'sb-forces': function Voiture() {
    return (
      <Cadre hauteur={220} titre="Voiture posée sur une route horizontale : son poids est dessiné, la force opposée est inconnue.">
        <path d="M30,150 H410" stroke={MUR} strokeWidth="4" />
        <rect x="150" y="90" width="140" height="42" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" />
        {[180, 260].map(x => <circle key={x} cx={x} cy="136" r="14" fill={MUR} />)}
        <Fleche x1={220} y1={112} x2={220} y2={200} /><Texte x={270} y={195} taille={20} gras>poids</Texte>
        <Texte x={220} y={55} taille={30} gras c="#c2410c">?</Texte>
      </Cadre>);
  },
  'sb-panneau': function Panneau() {
    return (
      <Cadre hauteur={220} titre="Rayons du Soleil arrivant sur un panneau incliné.">
        <circle cx="60" cy="45" r="28" fill="#fbbf24" />
        {[0, 1, 2].map(i => <Fleche key={i} x1={105 + i * 20} y1={45 + i * 28} x2={225 + i * 20} y2={95 + i * 28} c="#d97706" />)}
        <path d="M250,190 L370,70" stroke={BLEU} strokeWidth="12" /><path d="M200,195 H420" stroke={MUR} strokeWidth="3" />
      </Cadre>);
  },
  'sb-pile': function Pile() {
    return (
      <Cadre hauteur={230} titre="Pile zinc cuivre : deux demi-piles reliées par un pont salin et un fil avec une lampe.">
        {[[60, 'Zn', 'Zn²⁺', '#9ca3af'], [260, 'Cu', 'Cu²⁺', '#d97706']].map(([x, m, ion, c]) => <g key={m}>
          <rect x={x} y="120" width="120" height="70" fill={EAU} /><path d={`M${x},90 V190 H${x + 120} V90`} fill="none" stroke={MUR} strokeWidth="3" />
          <rect x={x + 25} y="75" width="22" height="100" fill={c} /><Texte x={x + 36} y={215} taille={18} gras>{m}</Texte><Texte x={x + 85} y={170} taille={17}>{ion}</Texte></g>)}
        <path d="M162,150 V105 H272 V150" fill="none" stroke="#a8a29e" strokeWidth="14" /><Texte x={220} y={130} taille={15}>pont salin</Texte>
        <path d="M96,75 V30 H296 V75" fill="none" stroke={MUR} strokeWidth="3" /><circle cx="196" cy="30" r="18" fill="#fde68a" stroke={MUR} strokeWidth="2.5" />
      </Cadre>);
  },
  'sb-lambda': function Onde() {
    const d = Array.from({ length: 121 }, (_, i) => { const x = 60 + i * 3; return `${i ? 'L' : 'M'}${x},${(120 - 50 * Math.sin(2 * Math.PI * (x - 60) / 120)).toFixed(1)}`; }).join(' ');
    return (
      <Cadre hauteur={210} titre="Élongation d’une onde en fonction de la distance, avec une double flèche entre deux crêtes.">
        <path d="M60,40 V190 M60,120 H430" stroke={MUR} strokeWidth="2" fill="none" /><path d={d} fill="none" stroke={BLEU} strokeWidth="3.5" />
        <Fleche x1={90} y1={45} x2={210} y2={45} double /><Texte x={150} y={35} taille={24} gras c="#c2410c">?</Texte><Texte x={380} y={200} taille={16}>distance</Texte>
      </Cadre>);
  },
};
