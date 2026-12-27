/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL (mesure et incertitudes, transmission des signaux) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
// points de mesure le long d'un axe, avec valeur de référence éventuelle
const Points = ({ titre, xs, ref, bas }) => (
  <Cadre hauteur={130} titre={titre}><Fleche x1={30} y1={80} x2={420} y2={80} />{xs.map((x, i) => <circle key={i} cx={x} cy={62 - (i % 3) * 9} r="6" fill={BLEU} />)}{ref && <><path d={`M${ref},30 V88`} stroke={COTE} strokeWidth="4" strokeDasharray="6 4" /><Texte x={ref} y={22} taille={16} gras c={COTE}>référence</Texte></>}<Texte x={220} y={115} taille={17} gras>{bas}</Texte></Cadre>);
// signal au cours du temps
const Courbe = ({ titre, f, haut, bas, note, seuils }) => {
  let p = ''; for (let i = 0; i <= 200; i++) p += `${i ? 'L' : 'M'}${40 + i * 1.9},${f(i / 200).toFixed(1)} `;
  return <Cadre hauteur={190} titre={titre}><Fleche x1={30} y1={95} x2={430} y2={95} /><path d={p} fill="none" stroke={BLEU} strokeWidth="3" />{seuils && [78, 112].map(y => <path key={y} d={`M30,${y} H430`} stroke={COTE} strokeWidth="2.5" strokeDasharray="8 5" />)}{haut && <Texte x={60} y={22} taille={17} gras anchor="start">{haut}</Texte>}{bas && <Texte x={60} y={180} taille={17} gras anchor="start">{bas}</Texte>}{note && <Texte x={380} y={180} taille={17}>{note}</Texte>}</Cadre>;
};
const sinus = (titre, o) => function Fig() { return <Courbe titre={titre} {...o} />; };
const bloc = (titre, entree, nom, sortie) => function Fig() {
  return <Cadre hauteur={120} titre={titre}><rect x="150" y="30" width="140" height="70" rx="10" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={72} taille={20} gras>{nom}</Texte><Fleche x1={30} y1={65} x2={145} y2={65} e={4} /><Fleche x1={295} y1={65} x2={410} y2={65} e={4} /><Texte x={85} y={45} taille={17} gras>{entree}</Texte><Texte x={355} y={45} taille={17} gras>{sortie}</Texte></Cadre>;
};
// gain d'un filtre en fonction de la fréquence
const gain = (titre, chemin, bas, marques = []) => function Fig() {
  return <Cadre hauteur={200} titre={titre}><Fleche x1={45} y1={160} x2={430} y2={160} /><Fleche x1={45} y1={160} x2={45} y2={15} /><path d={chemin} fill="none" stroke={BLEU} strokeWidth="4" /><Texte x={65} y={25} taille={17} gras>A</Texte><Texte x={405} y={188} taille={17} gras>f</Texte>{marques.map(([x, t]) => <g key={t}><path d={`M${x},156 v10`} stroke={MUR} strokeWidth="3" /><Texte x={x} y={185} taille={15}>{t}</Texte></g>)}<Texte x={225} y={198} taille={15} gras>{bas}</Texte></Cadre>;
};

export const DESSINS_SIGNAL = {
  // mesure et incertitudes
  'sg-type-a': d('Série de 9 mesures du même volume, écart-type 0,12 mL.', '9 mesures · s = 0,12 mL', 'mesures indépendantes'),
  'sg-diviser': transfo('Diviser l’incertitude-type de type A par 2.', 'u', 'u / 2', 'même instrument, même protocole'),
  'sg-deux-s': cartes('Deux séries de même taille, écarts-types s et 2s.', [['série 1', 's'], ['série 2', '2 × s']], 24),
  'sg-s-u': d('Dispersion 0,30 g, incertitude voulue 0,10 g.', 's = 0,30 g', 'u voulue = 0,10 g'),
  'sg-indep': cartes('Hypothèse d’indépendance des mesures d’une série.', [['mesure 1', ''], ['mesure 2', ''], ['mesure 3', '']], 20),
  'sg-resolution': d('Balance de résolution 0,01 g.', 'résolution r = 0,01 g', 'a = r/2 · loi uniforme'),
  'sg-tolerance': function Tol() { return <Cadre hauteur={120} titre="Intervalle de tolérance de plus ou moins a autour de la valeur."><Fleche x1={30} y1={70} x2={420} y2={70} /><rect x="120" y="45" width="200" height="50" fill={EAU} stroke={MUR} /><Fleche x1={220} y1={30} x2={320} y2={30} double /><Texte x={270} y={20} taille={18} gras>a</Texte><Texte x={220} y={112} taille={17} gras>valeur ± a, loi uniforme</Texte></Cadre>; },
  'sg-materiel': cartes('Éprouvette de tolérance 0,5 mL et pipette jaugée de tolérance 0,05 mL ; on veut u inférieure à 0,05 mL.', [['éprouvette', '± 0,5 mL'], ['pipette jaugée', '± 0,05 mL']], 22),
  'sg-rel': d('Incertitudes relatives 0,50 % (masse) et 0,30 % (volume), dans un quotient.', 'u(m)/m = 0,50 %', 'u(V)/V = 0,30 % · c = m / (M·V)'),
  'sg-abs': d('Concentration 0,200 mol par litre, incertitudes relatives 1,5 % et 2,0 %.', 'c = 0,200 mol·L⁻¹', 'incertitudes relatives : 1,5 % et 2,0 %'),
  'sg-dominant': cartes('Deux grandeurs d’incertitudes relatives 3,0 % et 0,5 %.', [['grandeur X', '3,0 %'], ['grandeur Y', '0,5 %']], 24),
  'sg-quad': d('Composition d’incertitudes de grandeurs indépendantes.', 'u = √(u₁² + u₂²)', 'et non u₁ + u₂'),
  'sg-ecr12': d('Masse 12,3456 g, incertitude 0,0278 g.', 'm = 12,3456 g · u(m) = 0,0278 g', 'u : 2 chiffres si le premier est 1 à 4'),
  'sg-ecr46': d('Concentration 4,2831, incertitude 0,46 mmol par litre.', 'c = 4,2831 · u(c) = 0,46 mmol·L⁻¹', '1 chiffre si 5 à 9, 2 si 1 à 4'),
  'sg-phrase': d('Écriture d’un résultat avec son incertitude.', 'm = 12,346 g ; u(m) = 0,028 g'),
  'sg-ecart': d('Écart normalisé 1,6.', 'écart normalisé = 1,6', 'compatible si l’écart est ≤ 2'),
  'sg-series': d('Deux séries : 25,4 avec u 0,3 ; 26,5 avec u 0,4.', 'x₁ = 25,4 (u₁ = 0,3)', 'x₂ = 26,5 (u₂ = 0,4) · même unité'),
  'sg-incompat': function Inc() { return <Points titre="Des mesures éloignées de la valeur de référence." xs={[90, 100, 110, 118, 96]} ref={330} bas="résultat incompatible : que chercher ?" />; },
  'sg-zero': d('Balance non tarée affichant 0,20 g à vide.', 'balance vide : 0,20 g'),
  'sg-derive': d('Pesées successives de la même masse, toutes les minutes.', '25,00 → 25,03 → 25,06 → 25,09 g', 'même masse, une pesée par minute'),
  'sg-etalonner': function Sys() { return <Points titre="Instrument avec une erreur systématique." xs={[300, 312, 322, 306]} ref={180} bas="erreur systématique d’un instrument" />; },
  // signaux
  'sg-capteur': bloc('Un capteur transforme une grandeur en tension.', 'grandeur', 'capteur', 'tension U'),
  'sg-cdc': d('Temps de réponse exigé au plus 3,0 s ; capteur à 2,0 s.', 'exigé : t_r ≤ 3,0 s', 'capteur étudié : t_r = 2,0 s'),
  'sg-lent': sinus('Une grandeur qui varie rapidement et un capteur lent.', { f: t => 95 - 55 * Math.sin(t * 6 * Math.PI), haut: 'grandeur rapide', bas: 'capteur lent : mesure ?' }),
  'sg-pont-r': d('Pont diviseur, sortie aux bornes de R₂ ; R₂ augmente.', 'sortie aux bornes de R₂ ; R₂ ↗', 'R₁ et Ue constants'),
  'sg-quantum': bloc('CAN de 10 bits, tensions de 0 à 5,0 V.', '0 à 5,0 V', 'CAN 10 bits', 'N'),
  'sg-12bits': bloc('CAN de 12 bits.', 'U', 'CAN 12 bits', 'N'),
  'sg-11bits': cartes('CAN de 10 bits remplacé par un CAN de 11 bits de même plage.', [['CAN 10 bits', 'même plage'], ['CAN 11 bits', 'même plage']], 22),
  'sg-u-n': bloc('CAN 10 bits de 0 à 5,0 V recevant 1,20 V.', 'U = 1,20 V', 'CAN 10 bits', '0 à 5,0 V'),
  'sg-n-u': bloc('CAN 10 bits de 0 à 3,3 V fournissant 512.', '0 à 3,3 V', 'CAN 10 bits', 'N = 512'),
  'sg-sature': bloc('CAN 10 bits de 0 à 5,0 V recevant 6,0 V.', 'U = 6,0 V', 'CAN 10 bits', 'N = ?'),
  'sg-bruit': sinus('Signal constant entaché d’un bruit.', { f: t => 70 + 12 * Math.sin(t * 190) + 8 * Math.sin(t * 71), haut: 'signal constant + bruit', bas: 'on moyenne N acquisitions' }),
  'sg-offset20': d('Décalage constant de 20 mV sur toutes les mesures.', 'décalage constant : + 20 mV', 'sur toutes les mesures'),
  'sg-shannon': sinus('Signal sonore de fréquence maximale 1200 Hz.', { f: t => 95 - 55 * Math.sin(t * 12 * Math.PI), haut: 'f_max = 1 200 Hz' }),
  'sg-debit': d('Échantillonnage à 8000 Hz sur 12 bits.', 'fₑ = 8 000 Hz · 12 bits'),
  'sg-taille': d('Enregistrement de 60 s à 8000 Hz sur 16 bits.', '60 s · fₑ = 8 000 Hz · 16 bits', '1 octet = 8 bits'),
  'sg-repli': d('Signal de 5 kHz échantillonné à 6 kHz.', 'signal 5 kHz · fₑ = 6 kHz'),
  'sg-gain': bloc('Filtre avec 0,50 V à l’entrée et 0,20 V à la sortie.', 'Ue = 0,50 V', 'filtre', 'Us = 0,20 V'),
  'sg-pb': gain('Gain constant à basse fréquence puis diminuant.', 'M45,50 H200 C270,50 300,150 420,155', 'gain A en fonction de f'),
  'sg-coupure': gain('Filtre passe-bas d’amplification maximale 2,0.', 'M45,50 H200 C270,50 300,150 420,155', 'A_max = 2,0 · fréquence de coupure ?'),
  'sg-bande': gain('Filtre passe-bande de coupures 200 et 3400 Hz.', 'M50,155 C110,150 110,50 180,50 H260 C330,50 330,150 420,155', '', [[125, '200 Hz'], [315, '3 400 Hz']]),
  'sg-continu': sinus('Signal avec une composante continue.', { f: t => 60 - 30 * Math.sin(t * 8 * Math.PI), haut: 'signal + composante continue' }),
  'sg-50hz': cartes('Signal utile à 1 kHz et perturbation à 50 Hz.', [['perturbation', '50 Hz'], ['signal utile', '1 kHz']], 22),
  'sg-cascade': cartes('Passe-haut 300 Hz puis passe-bas 3400 Hz en cascade.', [['passe-haut', '300 Hz'], ['passe-bas', '3 400 Hz']], 22),
  'sg-amp': bloc('Amplificateur de facteur 4,0.', 'Ue = 0,35 V', 'A = 4,0', 'Us = ?'),
  'sg-inv': bloc('Amplificateur inverseur de facteur −2,5.', 'Ue = +0,40 V', 'A = −2,5', 'Us = ?'),
  'sg-amp-can': d('Signal d’amplitude 0,25 V centré sur 1,65 V envoyé à un CAN 0 à 3,30 V.', 'signal : amplitude 0,25 V autour de 1,65 V', 'CAN : 0 à 3,30 V · sans écrêtage'),
  'sg-seuils': sinus('Mesure oscillante autour d’un seuil haut et d’un seuil bas.', { f: t => 95 - 20 * Math.sin(t * 4 * Math.PI) - 10 * Math.sin(t * 60), haut: 'seuil haut : on allume', bas: 'seuil bas : on éteint', seuils: true }),
  'sg-analog': bloc('Arduino Uno : tension analogique de 0 à 5 V sur A0.', '0 à 5 V', 'CAN 10 bits', 'analogRead'),
  'sg-bp': gain('Courbe de gain d’un filtre.', 'M50,155 C110,150 110,50 180,50 H260 C330,50 330,150 420,155', 'bande passante d’un filtre ?'),
};
