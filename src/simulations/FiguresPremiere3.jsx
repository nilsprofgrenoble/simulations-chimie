// Schémas des questions en direct de 1re générale (ondes, couleurs, lumière) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
const disque = (x, y, c, t) => <g><circle cx={x} cy={y} r="45" fill={c} fillOpacity=".75" stroke={MUR} strokeWidth="2" /><Texte x={x} y={y + 6} taille={16} gras>{t}</Texte></g>;
const filtre = (x, t, c) => <g><rect x={x} y="25" width="26" height="80" rx="4" fill={c} stroke={MUR} strokeWidth="2" /><Texte x={x + 13} y={125} taille={15} gras>{t}</Texte></g>;

export const DESSINS_PREMIERE3 = {
  'pi-bouchon': function Fig() { return <Cadre hauteur={130} titre="Un bouchon flotte sur l’eau au passage de vagues."><path d="M20,75 q30,-28 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 V120 H20 Z" fill={EAU} stroke={BLEU} strokeWidth="3" /><circle cx="200" cy="66" r="12" fill="#fde047" stroke={MUR} strokeWidth="2" /><Fleche x1={300} y1={30} x2={390} y2={30} e={4} /><Texte x={345} y={20} taille={15}>vagues</Texte></Cadre>; },
  'pi-tonnerre': d('Tonnerre entendu 6,0 s après l’éclair.', 'éclair puis tonnerre : 6,0 s', 'son : 340 m·s⁻¹, lumière instantanée'),
  'pi-sonar': function Fig() { return <Cadre hauteur={140} titre="Un sonar émet une impulsion et reçoit l’écho 0,50 s plus tard."><rect x="20" y="45" width="80" height="40" rx="8" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={60} y={70} taille={16} gras>sonar</Texte><rect x="390" y="30" width="20" height="70" fill={MUR} /><Fleche x1={110} y1={55} x2={380} y2={55} e={3} /><Fleche x1={380} y1={78} x2={110} y2={78} e={3} /><Texte x={245} y={115} taille={17} gras>Δt = 0,50 s · distance d</Texte></Cadre>; },
  'pi-capteurs': function Fig() { return <Cadre hauteur={150} titre="Trois capteurs détectent la même perturbation à des instants différents."><circle cx="120" cy="90" r="10" fill="#c2410c" /><Texte x={120} y={120} taille={15}>source ?</Texte>{[[250, 40, 't₁'], [340, 90, 't₂'], [260, 130, 't₃']].map(([x, y, t]) => <g key={t}><rect x={x - 25} y={y - 15} width="50" height="30" rx="6" fill={EAU} stroke={MUR} strokeWidth="2" /><Texte x={x} y={y + 6} taille={16} gras>{t}</Texte></g>)}</Cadre>; },
  'pi-son': d('Célérité d’une onde sonore.', 'célérité du son : de quoi dépend-elle ?'),
  'pi-lambda': d('Onde sonore de 440 Hz, célérité 340 m/s.', 'f = 440 Hz · v = 340 m·s⁻¹'),
  'pi-relation': d('Trois grandeurs d’une onde.', 'v, λ et T : quelle relation ?'),
  'pi-longueur': function Fig() { return <Cadre hauteur={120} titre="Une onde sinusoïdale dessinée dans l’espace."><path d="M20,60 q30,-55 60,0 t60,0 t60,0 t60,0 t60,0 t60,0" fill="none" stroke={BLEU} strokeWidth="4" /><Texte x={220} y={112} taille={17}>qu’appelle-t-on λ ?</Texte></Cadre>; },
  'pi-rv': function Fig() { return <Cadre hauteur={130} titre="Une lumière rouge et une lumière verte se superposent.">{disque(185, 65, '#ef4444', 'R')}{disque(255, 65, '#22c55e', 'V')}<path d="M220,36.7 A45,45 0 0 1 220,93.3 A45,45 0 0 1 220,36.7 Z" fill="#f1f5f9" stroke={MUR} strokeWidth="2" /><Texte x={220} y={72} taille={18} gras>?</Texte></Cadre>; },
  'pi-compl': d('La couleur complémentaire du jaune.', 'jaune : couleur complémentaire ?'),
  'pi-cones': cartes('L’œil et ses cônes.', [['rouge', 'cône'], ['vert', 'cône'], ['bleu', 'cône']], 20),
  'pi-filtre': function Fig() { return <Cadre hauteur={140} titre="De la lumière blanche traverse un filtre jaune."><Fleche x1={60} y1={65} x2={180} y2={65} e={6} /><Texte x={120} y={45} taille={16} gras>blanche</Texte>{filtre(200, 'filtre jaune', '#fde047')}<Fleche x1={240} y1={65} x2={360} y2={65} e={6} /><Texte x={300} y={45} taille={18} gras>?</Texte></Cadre>; },
  'pi-tomate': function Fig() { return <Cadre hauteur={130} titre="Une tomate rouge éclairée en lumière blanche."><Texte x={70} y={40} taille={16} gras>blanche</Texte><Fleche x1={40} y1={65} x2={150} y2={65} e={6} /><circle cx="210" cy="65" r="42" fill="#ef4444" stroke={MUR} strokeWidth="2.5" /><Texte x={330} y={70} taille={17} gras>paraît rouge</Texte></Cadre>; },
  'pi-tomate-verte': function Fig() { return <Cadre hauteur={130} titre="La même tomate éclairée en lumière verte."><Texte x={70} y={40} taille={16} gras>verte</Texte><Fleche x1={40} y1={65} x2={150} y2={65} e={6} c="#16a34a" /><circle cx="210" cy="65" r="42" fill="#d6d3d1" stroke={MUR} strokeWidth="2.5" /><Texte x={330} y={70} taille={17} gras>paraît… ?</Texte></Cadre>; },
  'pi-peinture': cartes('Mélange de peintures.', [['peinture 1', ''], ['peinture 2', ''], ['mélange', '?']], 18),
  'pi-ecran': function Fig() { return <Cadre hauteur={130} titre="Un écran à sous-pixels rouges, verts et bleus affiche du jaune.">{[['R', '#ef4444'], ['V', '#22c55e'], ['B', '#3b82f6']].map(([t, c], i) => <g key={t}><rect x={60 + i * 60} y="20" width="45" height="70" fill={c} fillOpacity=".8" stroke={MUR} strokeWidth="2" /><Texte x={82 + i * 60} y={112} taille={16} gras>{t}</Texte></g>)}<Texte x={340} y={60} taille={17} gras>on voit jaune</Texte></Cadre>; },
  'pi-foyer': function Fig() { return <Cadre hauteur={140} titre="Des rayons parallèles arrivent sur une lentille mince."><path d="M220,15 V125" stroke={MUR} strokeWidth="4" /><path d="M212,27 L220,14 L228,27 M212,113 L220,126 L228,113" stroke={MUR} strokeWidth="3" fill="none" />{[40, 70, 100].map(y => <Fleche key={y} x1={40} y1={y} x2={205} y2={y} e={3} />)}<Texte x={330} y={75} taille={18} gras>ensuite ?</Texte></Cadre>; },
  'pi-ecran-net': d('Une image à obtenir nette sur un écran.', 'objet · lentille · écran : image floue'),
  'pi-gamma-neg': d('Grandissement négatif.', 'γ < 0 : que signifie ce signe ?'),
  'pi-loupe': d('Objet entre la lentille et son foyer objet (loupe).', 'objet entre le foyer F et la lentille', 'comme une loupe'),
  'pi-reelle': d('Objet au-delà du foyer objet.', 'objet au-delà du foyer objet F'),
  'pi-soleil': d('Une source très lointaine comme le Soleil.', 'source très lointaine : comment estimer f′ ?'),
  'pi-domaines': cartes('Quatre domaines des ondes électromagnétiques.', [['radio', ''], ['micro-', 'ondes'], ['visible', ''], ['rayons X', '']], 17),
  'pi-visible': d('La lumière visible.', 'lumière visible : quelles λ ?'),
  'pi-600': d('Lumière de longueur d’onde 600 nm dans le vide.', 'λ = 600 nm · c = 3,00×10⁸ m·s⁻¹'),
  'pi-nu-lambda': transfo('La fréquence augmente dans le vide.', 'ν augmente', 'λ ?', 'dans le vide'),
  'pi-photons': cartes('Quatre photons.', [['radio', ''], ['infrarouge', ''], ['rouge', ''], ['UV', '']], 16),
  'pi-620': d('Photon de 620 nm.', 'λ = 620 nm', 'h = 6,63×10⁻³⁴ J·s ; c = 3,00×10⁸ m·s⁻¹'),
  'pi-transition': function Fig() { return <Cadre hauteur={150} titre="Un atome passe d’un niveau E2 à un niveau plus bas E1."><path d="M110,35 H330" stroke={MUR} strokeWidth="4" /><path d="M110,120 H330" stroke={MUR} strokeWidth="4" /><Texte x={360} y={41} taille={18} gras>E₂</Texte><Texte x={360} y={126} taille={18} gras>E₁</Texte><Fleche x1={220} y1={42} x2={220} y2={112} e={5} /></Cadre>; },
  'pi-typea': d('25 mesures d’écart-type 0,10 cm.', 'N = 25 mesures · s = 0,10 cm'),
  'pi-typea-q': d('On augmente le nombre de mesures.', 'N augmente : u(type A) ?'),
  'pi-typeb': d('Lecture d’une graduation, loi uniforme.', 'demi-étendue a = 0,5 mm', 'loi uniforme'),
  'pi-typeb-choix': d('Un instrument lu une seule fois.', 'une seule lecture', 'quelle évaluation ?'),
  'pi-ecriture': d('Écrire un résultat avec son incertitude.', 'écrire L avec u(L)'),
  'pi-dispersion': cartes('Deux défauts de mesure.', [['dispersion', ''], ['décalage', 'systématique']], 22),
};
