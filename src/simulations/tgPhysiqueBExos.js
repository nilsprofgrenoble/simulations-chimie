// Exercices de remédiation AJOUTÉS pour les chapitres de Terminale spécialité « tg-images-photons », « tg-circuit-rc », « tg-gaz-parfait » et « tg-bilans-energie »
// (capacités du programme qui n'avaient aucun exercice). Branchés dans AtelierAnalyserBanque.js (PREVOIR, RELATIONS, HYPOTHESES),
// AtelierValiderBanque.js (PLAUSIBLES) et AtelierDonneesBanque.js (ENONCES). Les schémas sont décrits dans SchemasTGPhysiqueB.jsx.
// Préfixes d'identifiants : lun- (lunette), pho- (photons), rc-, gpf-, pp1-, thm-, tht- (modes de transfert), ter- (bilan de la Terre).
import { presenter } from './presenter.js';

export const DOM_PHOTONS = 'Photons : effet photoélectrique et cellule photovoltaïque';
export const DOM_TRANSFERTS = 'Transferts thermiques et bilan de la Terre (TG)';
const DOM_LUN = 'Lunette afocale : schéma, faisceau et grossissement';
const DOM_RC = 'Circuit RC : charge et décharge d’un condensateur';
const DOM_GPF = 'Gaz parfait : équation d’état et limites du modèle';
const DOM_PP1 = 'Premier principe : énergie interne, transferts et bilan d’énergie';
const DOM_THM = 'Loi de Newton et thermostat : température d’un système au cours du temps';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const tire = t => t[Math.floor(Math.random() * t.length)];
const nb = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

// ───────────── ANA : prévoir sans calculer ─────────────
export const TGPB_ANA = [
  // ── Lunette afocale ──
  { id: 'lun-ana-identifier', domaine: DOM_LUN, titre: 'On échange les deux lentilles',
    ...presenter({ contexte: 'Une lunette afocale est construite avec deux lentilles minces convergentes : L₁ (distance focale 800 mm) tournée vers l’astre, L₂ (distance focale 40 mm) près de l’œil. On échange ensuite les deux lentilles, puis on refait le réglage afocal.' }),
    q: 'Que devient le grossissement de la lunette ?', options: [
      F('il reste égal à 20, car ce sont les mêmes lentilles', 'Les lentilles sont les mêmes, mais pas leurs rôles : G est le rapport de la distance focale de l’objectif à celle de l’oculaire, l’échange inverse ce rapport.'),
      V('il passe d’environ 20 à 0,05 : la lunette ne grossit plus', 'G = frac(f′_obj|f′_oc) : avant l’échange frac(800|40) = 20 ; après, frac(40|800) = 0,05. L’astre est alors vu sous un angle 20 fois plus petit.'),
      F('il augmente : la lentille la plus convergente est maintenant tournée vers l’astre', 'La lentille la plus convergente est celle de plus petite distance focale. Placée en objectif, elle donne G = frac(40|800) = 0,05, et non un plus grand grossissement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('G dépend de la somme des deux distances focales, qui ne change pas quand on échange', 'G n’est pas une somme mais un rapport. La somme f′_obj + f′_oc est la distance entre les deux lentilles : elle ne change pas, mais ce n’est pas G.'),
      V('G est le rapport des deux distances focales (objectif sur oculaire) : échanger les rôles inverse ce rapport', 'L’objectif est au numérateur de G, l’oculaire au dénominateur : échanger les lentilles remplace G par son inverse.'),
      F('l’objectif sert seulement à recueillir la lumière : sa focale ne compte pas dans la valeur de G', 'La focale de l’objectif intervient dans G : elle fixe la taille A₁B₁ = f′_obj × θ de l’image intermédiaire que l’oculaire regarde.'),
    ] } },
  { id: 'lun-ana-image-intermediaire', domaine: DOM_LUN, titre: 'Un objectif de plus grande focale',
    ...presenter({ schema: { type: 'lunetteTG', montre: { ocu: true, noms: true }, apres: { montre: { ocu: true, noms: true, incl: true, plan: true, image: true, foyers: 1 } } },
      contexte: 'Une lunette afocale vise une étoile hors de l’axe, vue sous un petit angle θ. L’objectif forme dans son plan focal image une image intermédiaire A₁B₁ ; l’oculaire la regarde ensuite.',
      suite: 'On remplace l’objectif par un autre, de distance focale deux fois plus grande (même angle θ, même oculaire).' }),
    q: 'Que devient la taille de l’image intermédiaire A₁B₁ ?', options: [
      V('elle est multipliée par 2', 'Pour un petit angle θ, A₁B₁ = f′_obj × θ : à θ fixé, la taille de l’image intermédiaire est proportionnelle à la distance focale de l’objectif.'),
      F('elle est divisée par 2', 'C’est l’inverse : un objectif de plus grande distance focale forme une image plus grande, car A₁B₁ = f′_obj × θ.'),
      F('elle ne change pas, car elle ne dépend que de l’angle θ', 'A₁B₁ dépend aussi de f′_obj : A₁B₁ = f′_obj × θ. À θ égal, l’image se forme plus loin de l’objectif et elle est plus grande.'),
      F('elle est multipliée par 4', 'A₁B₁ est proportionnelle à f′_obj (et non à son carré) : doubler f′_obj double A₁B₁.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’image intermédiaire ne dépend que de l’angle θ, pas de l’objectif', 'A₁B₁ = f′_obj × θ : elle dépend aussi de f′_obj, car le plan focal image est plus loin de l’objectif quand f′_obj augmente.'),
      F('une focale plus grande rapproche l’image de l’objectif, donc l’image intermédiaire est plus petite', 'Une focale plus grande éloigne le plan focal image de l’objectif, et l’image qui s’y forme est plus grande.'),
      V('A₁B₁ = f′_obj × θ : à θ fixé, l’image est proportionnelle à la distance focale de l’objectif', 'Si f′_obj double, A₁B₁ double : la hauteur de l’image intermédiaire est proportionnelle à f′_obj.'),
    ] } },
  // ── Effet photoélectrique ──
  { id: 'pho-ana-seuil', domaine: DOM_PHOTONS, titre: 'Une lumière rouge cent fois plus intense',
    ...presenter({ schema: { type: 'photoTG' },
      contexte: 'Une plaque de zinc éjecte des électrons sous une lumière ultraviolette, même très peu intense. Éclairée par une lumière rouge, elle n’en éjecte aucun. On multiplie par 100 l’intensité de la lumière rouge.' }),
    q: 'Que se passe-t-il avec la lumière rouge, devenue cent fois plus intense ?', options: [
      F('des électrons sont maintenant éjectés, car les photons sont plus nombreux', 'Les photons n’additionnent pas leurs énergies sur un même électron : plus de photons, ce n’est pas plus d’énergie par photon.'),
      F('des électrons sont éjectés, mais moins nombreux qu’avec l’ultraviolet', 'Tant que l’énergie d’un photon est inférieure à W, aucun électron n’est éjecté : ce n’est pas « moins nombreux », c’est aucun.'),
      V('toujours aucun électron éjecté', 'Un électron absorbe un seul photon, qui lui cède toute son énergie hν. Si hν est inférieure au travail d’extraction W, aucun électron ne sort, quel que soit le nombre de photons.'),
      F('la plaque, plus chauffée, libère ses électrons comme dans l’effet photoélectrique', 'L’échauffement ne remplace pas l’effet photoélectrique : celui-ci dépend de l’énergie d’un photon, pas de la puissance lumineuse reçue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('il suffit que la plaque reçoive assez d’énergie au total pour arracher des électrons, même avec des photons rouges', 'C’est l’énergie d’un seul photon qui compte : l’énergie totale reçue ne se cumule pas sur un électron.'),
      V('l’énergie hν d’un photon rouge est inférieure à W, et chaque électron n’absorbe qu’un photon', 'Le nombre de photons ne change pas l’énergie que reçoit un électron : sans hν supérieure à W, l’éjection est impossible.'),
      F('l’ultraviolet est plus intense que le rouge, donc il est plus efficace', 'Dans l’énoncé, l’ultraviolet est même très peu intense : seule compte l’énergie de chaque photon, pas l’intensité.'),
    ] } },
  { id: 'pho-ana-intensite', domaine: DOM_PHOTONS, titre: 'On double l’intensité lumineuse',
    ...presenter({ schema: { type: 'photoTG' },
      contexte: 'Une plaque métallique éjecte des électrons sous une lumière de fréquence ν, supérieure à la fréquence seuil.', suite: 'On double l’intensité de la lumière, sans changer sa fréquence.' }),
    q: 'Que deviennent le nombre d’électrons éjectés par seconde et leur énergie cinétique maximale ?', options: [
      V('le nombre double ; l’énergie cinétique maximale reste la même', 'L’intensité est proportionnelle au nombre de photons par seconde : deux fois plus de photons éjectent deux fois plus d’électrons. L’énergie d’un photon, hν, est inchangée, donc E_c,max = hν − W aussi.'),
      F('le nombre ne change pas ; l’énergie cinétique maximale double', 'Doubler l’intensité ne change pas l’énergie hν de chaque photon, donc pas E_c,max ; en revanche il y a plus de photons, donc plus d’électrons.'),
      F('le nombre et l’énergie cinétique maximale doublent', 'E_c,max = hν − W ne dépend que de la fréquence (et du métal), pas de l’intensité.'),
      F('rien ne change tant que la fréquence est la même', 'Le nombre d’électrons éjectés par seconde est proportionnel au nombre de photons reçus : il double.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('plus d’intensité signifie des photons plus énergétiques, donc des électrons plus rapides', 'L’intensité change le nombre de photons par seconde, pas l’énergie de chacun, qui vaut hν et ne dépend que de la fréquence.'),
      F('un électron peut absorber plusieurs photons à la fois pour gagner plus d’énergie', 'Dans le modèle du cours, un électron absorbe un seul photon : on ne cumule pas les énergies de plusieurs photons.'),
      V('l’intensité fixe le nombre de photons, pas l’énergie hν de chacun, qui ne dépend que de la fréquence', 'Deux fois plus de photons éjectent deux fois plus d’électrons, chacun avec la même énergie cinétique maximale hν − W.'),
    ] } },
  { id: 'pho-ana-frequence', domaine: DOM_PHOTONS, titre: 'De la lumière bleue à la lumière violette',
    ...presenter({ schema: { type: 'photoTG' },
      contexte: 'Une plaque métallique est éclairée par une lumière bleue qui éjecte des électrons. On la remplace par une lumière violette (fréquence plus grande), de même intensité.' }),
    q: 'Que devient l’énergie cinétique maximale des électrons éjectés ?', options: [
      V('elle augmente : E_c,max = hν − W avec ν plus grande', 'Le bilan d’énergie d’un photon absorbé s’écrit hν = W + E_c,max. Avec un ν plus grand et un même métal (même W), E_c,max est plus grande, et elle augmente linéairement avec ν.'),
      F('elle ne change pas, car W ne change pas', 'W ne change pas, mais hν augmente : E_c,max = hν − W augmente.'),
      F('elle diminue, car la lumière violette est plus absorbée', 'L’énergie du photon augmente avec la fréquence : l’énergie disponible pour l’électron éjecté augmente aussi.'),
      F('elle augmente seulement si l’intensité augmente', 'E_c,max ne dépend pas de l’intensité mais de la fréquence : un photon de plus grande fréquence cède plus d’énergie à l’électron.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('W augmente aussi avec la fréquence, ce qui compense', 'W est une propriété du métal : elle ne dépend pas de la lumière qui l’éclaire.'),
      V('hν augmente alors que W reste fixé (même métal) : E_c,max = hν − W augmente', 'Le métal est le même, donc W aussi ; seul hν change, et il augmente avec la fréquence.'),
      F('une fréquence plus grande signifie plus de photons, donc plus d’électrons mais pas plus énergétiques', 'La fréquence change l’énergie de chaque photon, pas leur nombre (fixé par l’intensité) : chaque électron éjecté est plus énergétique.'),
    ] } },
  // ── Circuit RC ──
  { id: 'rc-ana-charge-tension', domaine: DOM_RC, titre: 'On double la tension aux bornes',
    ...presenter({ contexte: 'Un condensateur de capacité C est chargé sous une tension u. On le charge ensuite sous une tension deux fois plus grande, sans le changer.' }),
    q: 'Que deviennent la charge q d’une armature et la capacité C ?', options: [
      V('q double ; C ne change pas', 'q = C × u : à C fixée, q est proportionnelle à u. La capacité dépend de la construction du condensateur (surfaces, distance, isolant), pas de la tension appliquée.'),
      F('q ne change pas ; C double', 'C est une propriété du condensateur : elle ne change pas avec la tension. C’est la charge q = C × u qui double.'),
      F('q et C doublent', 'Seule q double : C est fixée par la géométrie et l’isolant du condensateur.'),
      F('q double ; C est divisée par 2', 'C ne varie pas du tout : si C était divisée par 2, q = C × u resterait constante.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('C est la charge stockée : elle double quand la tension double', 'La capacité n’est pas la charge : C se mesure en farads, la charge q en coulombs. C est une propriété du condensateur lui-même.'),
      V('q = C × u et C est fixée par le condensateur : q varie comme la tension', 'La capacité dépend de la géométrie et de l’isolant, pas de la tension appliquée : à C constante, q est proportionnelle à u.'),
      F('comme C = frac(q|u), si u double alors C est divisée par 2', 'Le rapport frac(q|u) reste le même : q varie avec u, mais C, elle, est une caractéristique du dipôle qui ne dépend pas de u.'),
    ] } },
  { id: 'rc-ana-decharge-capacite', domaine: DOM_RC, titre: 'Décharger un condensateur plus gros',
    ...presenter({ schema: { type: 'rcSerie', generateur: false, signes: true, uC: true, i: true },
      contexte: 'Un condensateur de capacité C, chargé sous la tension E, est déchargé à travers un résistor de résistance R. On refait l’expérience avec un condensateur de capacité deux fois plus grande (2C), chargé sous la même tension E, et le même résistor.' }),
    q: 'Que deviennent le temps caractéristique τ et la tension initiale u_C(0) ?', options: [
      V('τ double ; u_C(0) = E ne change pas', 'τ = R × C est proportionnel à C : il double, la décharge est deux fois plus lente. La tension initiale est celle de la charge précédente, E.'),
      F('τ est divisé par 2 ; u_C(0) = E', 'Un condensateur plus gros stocke plus de charge à évacuer à travers le même R : la décharge est plus lente, τ = R × C augmente.'),
      F('τ ne change pas, car il ne dépend que de R ; u_C(0) = E', 'τ = R × C dépend aussi de C : il double.'),
      F('τ double ; u_C(0) = 2E', 'La tension initiale vaut E dans les deux cas (même tension de charge) : c’est la charge q = C × E qui double.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un condensateur plus gros a plus de place pour évacuer ses charges : il se vide plus vite', 'Un condensateur plus gros stocke davantage de charge ; la résistance de passage n’a pas changé, ce qui joue sur la durée.'),
      F('la tension initiale est proportionnelle à la capacité : u_C(0) double aussi', 'La tension initiale est imposée par la charge précédente : elle ne dépend pas de la capacité du condensateur.'),
      V('τ = R × C est proportionnel à C ; la tension initiale est celle de la charge précédente', 'Le produit R × C double avec C ; et le condensateur chargé sous la même tension E part de u_C(0) = E.'),
    ] } },
  { id: 'rc-ana-capteur-niveau', domaine: DOM_RC, titre: 'Un capteur capacitif de niveau',
    ...presenter({ schema: { type: 'condoTG', cas: 'niveau' },
      contexte: 'Deux électrodes verticales sont plongées dans un réservoir contenant un liquide isolant. La capacité entre les électrodes est plus grande avec du liquide qu’avec de l’air entre elles. Le réservoir se remplit : le liquide monte entre les électrodes. Le capteur reste branché sous la même tension.' }),
    q: 'Que deviennent la capacité du capteur et la charge stockée sur ses électrodes ?', options: [
      F('C ne change pas ; q augmente car on ajoute du liquide', 'La capacité dépend de ce qui sépare les électrodes : en remplaçant de l’air par un liquide isolant, C change.'),
      V('C augmente et, à tension fixée, q = C × u augmente aussi', 'Plus de liquide entre les électrodes augmente C ; à tension fixée, la charge q = C × u augmente dans la même proportion.'),
      F('C diminue : le liquide gêne le passage du courant entre les électrodes', 'Le liquide est isolant : il ne conduit pas de courant. Ce qui compte, c’est son effet sur la capacité, qui est plus grande qu’avec de l’air.'),
      F('C augmente ; q ne change pas car la tension est la même', 'La charge n’est pas fixée par la tension seule : q = C × u, et C a augmenté.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la charge ne dépend que de la tension appliquée, pas des caractéristiques du capteur', 'Pour une même tension, un condensateur de capacité plus grande stocke plus de charge : q = C × u fait intervenir C.'),
      V('plus de liquide entre les électrodes augmente C, donc q = C × u augmente', 'La mesure de C permet de remonter à la hauteur de liquide : c’est le principe du capteur capacitif.'),
      F('le liquide devient conducteur et court-circuite les électrodes', 'Un liquide conducteur laisserait passer un courant permanent entre les électrodes : ce n’est pas le fonctionnement d’un condensateur, ici le liquide est isolant.'),
    ] } },
  { id: 'rc-ana-capteur-tau', domaine: DOM_RC, titre: 'Un capteur d’humidité dans un circuit RC',
    ...presenter({ schema: { type: 'rcSerie', generateur: true, uC: true, i: true },
      contexte: 'La capacité d’un capteur d’humidité capacitif augmente quand l’air devient plus humide. On le place en série avec un résistor de résistance R et on charge l’ensemble avec une source de tension constante ; on mesure le temps caractéristique τ de la charge.' }),
    q: 'L’air devient plus humide. Que devient τ ?', options: [
      V('τ augmente : C augmente et τ = R × C, la charge ralentit', 'Le circuit se charge plus lentement quand C est plus grande. Mesurer τ donne donc C, puis le taux d’humidité.'),
      F('τ diminue : plus d’humidité facilite la circulation du courant', 'L’humidité agit sur la capacité C du capteur, et τ = R × C augmente avec C.'),
      F('τ ne change pas, car τ ne dépend que de R', 'τ = R × C dépend aussi de C, et c’est justement C qui porte l’information sur l’humidité.'),
      F('τ ne change pas, mais la tension finale augmente', 'La tension finale est la tension E de la source, quelle que soit C. Seul τ change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’humidité rend l’air conducteur : le courant passe mieux, donc τ diminue', 'L’humidité agit sur la capacité du capteur, pas sur la résistance du circuit : le résistor en série reste le même.'),
      F('τ ne dépend que de la résistance du circuit', 'τ est le produit R × C : un changement de C modifie τ même si R est fixé.'),
      V('τ = R × C et C du capteur augmente avec l’humidité', 'À R fixée, τ varie comme C : mesurer τ revient à mesurer C, donc l’humidité.'),
    ] } },
  // ── Gaz parfait ──
  { id: 'gpf-ana-micro-pression', domaine: DOM_GPF, titre: 'Pourquoi la pression augmente quand on chauffe',
    ...presenter({ schema: { type: 'gazTG', cas: 'bouteille' },
      contexte: 'Une bouteille rigide et fermée contient un gaz. On le chauffe, sans en ajouter ni en retirer ; la pression mesurée par le manomètre augmente.' }),
    q: 'Que prévoit-on à l’échelle microscopique ?', options: [
      F('les molécules vont aussi vite, mais elles deviennent plus nombreuses', 'La bouteille est fermée et on n’ajoute rien : le nombre de molécules ne change pas.'),
      F('les molécules grossissent et occupent davantage de place dans la bouteille', 'Les molécules ne changent pas de taille ; dans le modèle du gaz parfait, leur volume est de toute façon négligé.'),
      V('les molécules vont plus vite ; leur nombre ne change pas', 'La température traduit l’agitation des molécules : chauffer augmente leur vitesse moyenne, sans en changer le nombre.'),
      F('les molécules s’attirent plus fortement entre elles', 'Les interactions entre molécules sont négligées dans le modèle du gaz parfait ; elles ne changent pas avec la température.'),
    ],
    justification: { q: 'Pourquoi la pression augmente-t-elle alors ?', options: [
      F('la bouteille se dilate et comprime le gaz', 'La bouteille est rigide : son volume ne change pas, ce n’est pas elle qui fait varier la pression.'),
      F('chaque molécule pousse la paroi plus fort parce qu’elle est devenue plus grosse', 'Les molécules ne grossissent pas : c’est leur vitesse qui change, pas leur taille.'),
      V('les molécules frappent les parois plus souvent et plus violemment', 'La pression macroscopique vient des chocs des molécules sur les parois : plus d’agitation, plus de chocs et des chocs plus forts.'),
    ] } },
  { id: 'gpf-ana-micro-temperature', domaine: DOM_GPF, titre: 'Deux ballons à des températures différentes',
    ...presenter({ contexte: 'Deux récipients rigides identiques contiennent le même nombre de molécules du même gaz. Le récipient B est à une température plus élevée que le récipient A.' }),
    q: 'Comment se comparent la pression et l’agitation des molécules ?', options: [
      V('la pression est plus grande dans B ; les molécules y sont plus agitées', 'La température est une mesure macroscopique de l’agitation des molécules. À volume et quantité de matière fixés, P est proportionnelle à T : plus d’agitation, plus de chocs sur les parois, plus de pression.'),
      F('la pression est la même ; les molécules de B sont plus agitées', 'À V et n fixés, P × V = n × R × T donne une pression plus grande pour une température plus grande.'),
      F('la pression est plus grande dans B ; les molécules y sont moins agitées', 'La température plus élevée correspond à une agitation plus grande, pas plus faible.'),
      F('la pression est plus faible dans B ; les molécules y sont plus agitées', 'Plus d’agitation signifie plus de chocs sur les parois, donc une pression plus grande.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la pression ne dépend que du nombre de molécules et du volume, identiques dans A et B : P est la même', 'À n et V fixés, la température intervient aussi : P × V = n × R × T.'),
      V('à n et V fixés, P est proportionnelle à T : plus d’agitation, plus de chocs sur les parois', 'La température mesure l’agitation des molécules : plus elles sont agitées, plus la pression est grande.'),
      F('plus les molécules vont vite, moins elles frappent les parois', 'Des molécules plus rapides frappent les parois plus souvent et plus fort : la pression augmente.'),
    ] } },
  { id: 'gpf-ana-limites-volume', domaine: DOM_GPF, titre: 'Comprimer un gaz de plus en plus',
    ...presenter({ schema: { type: 'gazTG', cas: 'piston' },
      contexte: 'À température constante, le modèle du gaz parfait donne P × V = constante : si on augmente la pression sans limite, le volume du gaz tendrait vers zéro. On comprime réellement un gaz à très haute pression.' }),
    q: 'Que prévoit-on pour le volume du gaz réel ?', options: [
      F('il tend bien vers zéro, comme le prévoit le modèle', 'Les molécules occupent un volume : on ne peut pas les « écraser » jusqu’à un volume nul.'),
      F('il devient négatif à partir d’une certaine pression', 'Un volume ne peut pas être négatif : il y a une limite à la compression, mais ce n’est pas celle-là.'),
      V('il ne tend pas vers zéro : il reste un volume minimal', 'Les molécules ont un volume propre, négligé par le modèle : à très haute pression, ce volume se fait sentir.'),
      F('il augmente quand la pression augmente à température fixe', 'Comprimer un gaz fait diminuer son volume, même si le modèle du gaz parfait s’éloigne de la réalité.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le modèle néglige le volume des molécules et leurs interactions, qui comptent à haute pression', 'À très haute pression, les molécules sont très proches : leur volume propre et leurs interactions ne sont plus négligeables.'),
      F('la température augmente forcément pendant la compression, donc P × V ne reste pas constant', 'La compression est supposée à température constante : la limite du modèle est ailleurs, dans le volume propre des molécules.'),
      F('la quantité de matière diminue pendant la compression, donc P × V ne reste pas constant', 'Dans un piston fermé, la quantité de matière reste constante : ce n’est pas la cause.'),
    ] } },
  // ── Premier principe ──
  { id: 'pp1-ana-contributions', domaine: DOM_PP1, titre: 'Un glaçon qui fond à 0 °C',
    ...presenter({ contexte: 'Un glaçon à 0 °C reçoit un transfert thermique et fond entièrement, en restant à 0 °C pendant toute la fusion.' }),
    q: 'Que devient l’énergie interne de l’eau, alors que sa température ne change pas ?', options: [
      V('U augmente, alors que la température du glaçon reste la même', 'U regroupe l’énergie cinétique microscopique (liée à T) et l’énergie potentielle d’interaction : le glaçon a reçu de l’énergie, donc U a augmenté.'),
      F('U reste constante, puisque la température ne change pas', 'U ne dépend pas que de T : l’énergie potentielle d’interaction augmente pendant la fusion, donc U augmente.'),
      F('U diminue, puisque le glaçon se transforme en liquide', 'Le glaçon reçoit de l’énergie : son énergie interne augmente.'),
      F('U augmente à cause de l’agitation, que le thermomètre ne détecte pas', 'L’agitation est liée à la température : si T est constante, l’énergie cinétique microscopique l’est aussi.'),
    ],
    justification: { q: 'Pourquoi la température reste-t-elle à 0 °C ?', options: [
      V('l’énergie reçue modifie les interactions entre molécules, pas leur agitation', 'Pendant la fusion, des liaisons sont rompues : l’énergie potentielle d’interaction augmente, l’agitation (donc T) reste la même.'),
      F('le thermomètre est trop lent pour détecter la hausse de température', 'Le thermomètre indique bien 0 °C : l’agitation des molécules n’augmente pas pendant la fusion.'),
      F('l’énergie reçue est aussitôt évacuée vers l’extérieur du glaçon', 'Le glaçon reçoit de l’énergie et la garde : elle sert à la fusion, elle n’est pas évacuée.'),
    ] } },
  { id: 'pp1-ana-gaz-contribution', domaine: DOM_PP1, titre: 'Chauffer un gaz parfait à volume constant',
    ...presenter({ schema: { type: 'gazTG', cas: 'bouteille' },
      contexte: 'Un gaz parfait enfermé dans une bouteille rigide est chauffé : il reçoit un transfert thermique et aucun travail.' }),
    q: 'Quelle contribution microscopique à l’énergie interne varie ?', options: [
      V('seule l’énergie cinétique microscopique (agitation) augmente', 'Dans un gaz parfait, les molécules n’interagissent pas : il n’y a pas d’énergie potentielle d’interaction. U est la somme des énergies cinétiques microscopiques, qui augmente avec T.'),
      F('seule l’énergie potentielle d’interaction augmente', 'Les interactions sont négligées dans le modèle du gaz parfait : cette contribution est nulle.'),
      F('l’énergie cinétique microscopique et l’énergie potentielle d’interaction augmentent', 'Un gaz parfait n’a pas d’énergie potentielle d’interaction : seule l’agitation compte.'),
      F('aucune : le travail est nul, donc U est constante', 'Le transfert thermique reçu change U : ΔU = W + Q = Q ≠ 0, et l’agitation augmente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un gaz parfait n’a pas d’interactions entre molécules : seule l’agitation compte', 'Le modèle du gaz parfait néglige les interactions : U est la somme des énergies cinétiques microscopiques.'),
      F('en chauffant à volume constant, les molécules se rapprochent et interagissent davantage', 'À volume constant, la distance moyenne ne change pas ; et le modèle néglige de toute façon les interactions.'),
      F('le travail est nul, donc l’énergie interne ne change pas', 'ΔU = W + Q = Q : le transfert thermique reçu fait augmenter U même si W = 0.'),
    ] } },
  // ── Modes de transfert thermique ──
  { id: 'tht-ana-modes', domaine: DOM_TRANSFERTS, titre: 'Une poignée en bois à la place du métal',
    ...presenter({ contexte: 'Sur une casserole posée sur le feu, la poignée métallique devient chaude alors que seul le fond est chauffé. On remplace cette poignée par une poignée en bois, de même forme.' }),
    q: 'Que devient la température de la poignée après quelques minutes ?', options: [
      V('elle augmente moins que celle de la poignée métallique', 'L’énergie se transmet de proche en proche, par conduction, dans la poignée : le bois conduit mal, la poignée chauffe moins vite.'),
      F('elle augmente davantage : le bois retient mieux la chaleur', 'Retenir la chaleur n’est pas la conduire : le bois conduit mal l’énergie vers la poignée, qui reste plus froide.'),
      F('elle est identique : la forme de la poignée fixe la température', 'La forme est la même, mais la conductivité thermique du matériau change : le flux transmis n’est pas le même.'),
      F('elle ne chauffe pas du tout, car le bois est un isolant parfait', 'Aucun matériau n’isole parfaitement : le bois conduit un peu, la poignée chauffe, mais moins que le métal.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le transfert se fait par conduction, de proche en proche, et le bois conduit mal', 'La conduction est le transfert de proche en proche dans un solide, sans déplacement de matière ; elle dépend du matériau.'),
      F('le transfert se fait par convection : l’air chaud monte vers la poignée', 'La convection suppose un déplacement de fluide : dans une poignée solide, la matière ne se déplace pas.'),
      F('le transfert se fait par rayonnement du feu, qui ne dépend pas du matériau de la poignée', 'La poignée, éloignée du feu, en reçoit peu : l’échauffement vient de la conduction depuis le fond de la casserole.'),
    ] } },
  { id: 'tht-ana-thermos', domaine: DOM_TRANSFERTS, titre: 'Une bouteille isolante sans vide',
    ...presenter({
      contexte: 'Une bouteille isolante est faite d’une double paroi dont les surfaces intérieures sont argentées ; entre les deux parois, il y a du vide. Un défaut d’étanchéité laisse entrer de l’air à la place du vide.' }),
    q: 'Que devient la qualité d’isolation de la bouteille ?', options: [
      V('elle diminue : l’air permet la conduction et la convection', 'Sans vide, de la matière est présente entre les parois : l’énergie se transmet de proche en proche et par déplacement d’air. Le rayonnement reste limité par l’argenture.'),
      F('elle augmente : l’air est plus isolant que le vide', 'Le vide supprime la conduction et la convection, ce que l’air ne peut pas faire.'),
      F('elle ne change pas : seule l’argenture isole', 'L’argenture limite le rayonnement ; sans le vide, conduction et convection ne sont plus supprimées.'),
      F('elle diminue : l’air absorbe le rayonnement et le renvoie à l’extérieur', 'L’air n’est pas à l’origine de la perte : ce sont la conduction et la convection, rendues possibles par la présence de matière.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('conduction et convection ont besoin de matière pour transférer l’énergie', 'Sans matière, ces deux modes disparaissent ; le rayonnement, lui, se propage aussi dans le vide.'),
      F('le rayonnement ne se propage que dans la matière, donc l’air l’aide', 'Le rayonnement se propage dans le vide : l’argenture suffit à le limiter.'),
      F('l’air et le vide ont la même conductivité thermique', 'Le vide ne contient presque pas de molécules : il ne conduit pas l’énergie, contrairement à l’air.'),
    ] } },
  // ── Terre ──
  { id: 'ter-ana-albedo', domaine: DOM_TRANSFERTS, titre: 'Moins de glace, moins d’albédo',
    ...presenter({ schema: { type: 'terreTG' },
      contexte: 'On modélise la Terre sans atmosphère. Elle réfléchit une fraction A du rayonnement solaire (l’albédo), absorbe le reste et émet un rayonnement infrarouge. À l’équilibre, la puissance absorbée est égale à celle qui est émise (loi de Stefan-Boltzmann : puissance émise proportionnelle à T⁴).',
      suite: 'Une partie des glaces fond : l’albédo diminue.' }),
    q: 'Que devient la température d’équilibre ?', options: [
      V('elle augmente : plus d’énergie solaire absorbée, donc plus d’énergie à émettre', 'Puissance absorbée ∝ (1 − A) : elle augmente quand A diminue. À l’équilibre, la puissance émise (∝ T⁴) doit augmenter aussi, donc T augmente.'),
      F('elle diminue : une Terre plus sombre émet moins de rayonnement infrarouge', 'Une Terre moins réfléchissante absorbe plus d’énergie ; pour l’évacuer elle doit émettre davantage, donc T augmente.'),
      F('elle ne change pas : la température ne dépend que de la distance entre la Terre et le Soleil', 'T dépend aussi de la fraction de rayonnement absorbée, donc de l’albédo.'),
      F('on ne peut pas savoir sans connaître la valeur numérique de l’albédo', 'Le sens de variation se prévoit sans valeur : moins d’albédo, plus d’énergie absorbée, T plus grande.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus de puissance absorbée impose, à l’équilibre, plus de puissance émise : T augmente', 'À l’équilibre, σ T⁴ est égale à la puissance absorbée par m² : si celle-ci augmente, T augmente.'),
      F('l’albédo ne modifie que la puissance émise, pas celle qui est absorbée', 'L’albédo est la fraction réfléchie : il règle la puissance absorbée, proportionnelle à (1 − A).'),
      F('une Terre plus sombre garde la même température, car l’équilibre est automatique, quel que soit l’albédo', 'L’équilibre existe, mais il s’établit à une température plus élevée quand la puissance absorbée augmente.'),
    ] } },
  { id: 'ter-ana-serre', domaine: DOM_TRANSFERTS, titre: 'Plus de gaz à effet de serre',
    ...presenter({ schema: { type: 'terreTG', serre: true },
      contexte: 'Les gaz à effet de serre (dioxyde de carbone, méthane, vapeur d’eau) laissent passer le rayonnement visible du Soleil, mais absorbent une partie du rayonnement infrarouge émis par la surface et en renvoient une partie vers elle.' }),
    q: 'Leur concentration augmente. Que devient la température moyenne de la surface ?', options: [
      V('elle augmente : plus d’infrarouge est renvoyé vers la surface, qui doit se réchauffer', 'L’atmosphère renvoie davantage d’énergie vers le sol. Pour que la puissance qui s’échappe vers l’espace reste égale à celle reçue du Soleil, la température de la surface augmente.'),
      F('elle diminue : plus d’énergie est renvoyée vers l’espace par l’atmosphère', 'Les gaz à effet de serre renvoient une partie de l’infrarouge vers la surface, pas seulement vers l’espace : le résultat est un réchauffement.'),
      F('elle ne change pas : l’énergie reçue du Soleil reste la même, donc la température aussi', 'L’énergie reçue du Soleil est la même, mais l’atmosphère modifie la façon dont l’énergie quitte la Terre, donc la température d’équilibre.'),
      F('elle augmente, car ces gaz émettent davantage de lumière visible vers le sol', 'Ils absorbent et réémettent surtout de l’infrarouge, pas de la lumière visible.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’atmosphère renvoie une partie de l’infrarouge vers la surface, qui perd moins d’énergie', 'Le bilan de la surface reçoit en plus l’infrarouge renvoyé : l’équilibre s’établit à plus haute température.'),
      F('ces gaz bloquent la lumière du Soleil, donc la surface reçoit moins d’énergie', 'Ils laissent passer le rayonnement visible du Soleil : c’est l’infrarouge qu’ils absorbent.'),
      F('ces gaz réfléchissent tout le rayonnement vers l’espace, ce qui refroidit la surface', 'Ils renvoient une partie de l’infrarouge vers la surface, et pas seulement vers l’espace.'),
    ] } },
  { id: 'ter-ana-planetes', domaine: DOM_TRANSFERTS, titre: 'Mars et Vénus : laquelle est la plus froide ?',
    ...presenter({ contexte: 'On calcule la température d’équilibre de deux planètes sans atmosphère avec le même modèle : puissance absorbée par m² = frac((1 − A) × S₀|4) ; puissance émise = σ × T⁴. Mars reçoit S₀ = 586 W·m⁻² et a pour albédo A = 0,25. Vénus, plus proche du Soleil, reçoit S₀ = 2601 W·m⁻² (4,4 fois plus) mais son albédo est A = 0,77.' }),
    q: 'Quelle planète a la température d’équilibre la plus basse ?', options: [
      V('Mars : elle reçoit beaucoup moins de puissance du Soleil', 'P_abs vaut environ 110 W·m⁻² pour Mars et 150 W·m⁻² pour Vénus : Vénus absorbe plus malgré son albédo élevé, donc sa température d’équilibre (227 K) est plus haute que celle de Mars (210 K).'),
      F('Vénus : son albédo élevé réfléchit presque tout le rayonnement', 'L’albédo réduit la puissance absorbée, mais Vénus reçoit 4,4 fois plus de puissance : elle en absorbe encore 23 %, soit environ 150 W·m⁻², contre 110 pour Mars.'),
      F('Aucune : l’albédo compense exactement la distance au Soleil', 'Les puissances absorbées valent environ 110 et 150 W·m⁻² : elles ne sont pas égales, donc les températures non plus.'),
      F('On ne peut pas savoir sans connaître le rayon de chaque planète', 'Le rayon se simplifie dans le bilan (disque π R² éclairé, sphère 4 π R² qui émet) : il n’intervient pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('même avec un albédo élevé, Vénus absorbe plus de puissance par mètre carré que Mars', 'La puissance absorbée vaut environ 150 W·m⁻² pour Vénus contre 110 W·m⁻² pour Mars.'),
      F('la planète la plus éloignée du Soleil est forcément la plus froide', 'L’albédo compte aussi : il faut comparer les puissances absorbées, pas seulement les distances.'),
      F('l’albédo n’intervient pas, seule la puissance reçue compte', 'L’albédo fixe la fraction réfléchie : il intervient dans la puissance absorbée, proportionnelle à (1 − A).'),
    ] } },
  { id: 'cel-ana-seuil', domaine: DOM_PHOTONS, titre: 'Quelle lumière une cellule en silicium ne convertit-elle pas ?',
    ...presenter({ contexte: 'Une cellule photovoltaïque en silicium a pour énergie seuil 1,12 eV : un photon n’est absorbé que si son énergie est au moins égale à cette valeur. On change la lumière qui l’éclaire : quatre lumières monochromatiques, de même puissance, sont essayées l’une après l’autre.' }),
    q: 'Avec quelle lumière, parmi ces quatre, le courant est-il nul ?', options: [
      F('un rouge de longueur d’onde 700 nm', 'Son énergie vaut environ 1,77 eV, supérieure à 1,12 eV : ces photons sont absorbés et libèrent des électrons.'),
      F('un vert de longueur d’onde 550 nm', 'Son énergie vaut environ 2,25 eV, supérieure au seuil : ces photons sont absorbés.'),
      V('un infrarouge de 1400 nm', 'Son énergie est frac(h × c|λ) ≈ 0,89 eV, inférieure à 1,12 eV : ses photons ne sont pas absorbés, même en grand nombre.'),
      F('un bleu de longueur d’onde 450 nm', 'Son énergie vaut environ 2,76 eV, supérieure au seuil : ces photons sont absorbés (l’excédent est perdu en chaleur).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les photons de plus grande longueur d’onde sont les plus énergétiques, donc absorbés', 'C’est l’inverse : E = frac(h × c|λ) diminue quand λ augmente.'),
      F('le silicium n’absorbe que la lumière visible', 'Le critère est l’énergie d’un photon comparée au seuil, pas le domaine visible : le silicium absorbe aussi l’infrarouge proche, jusqu’à environ 1100 nm.'),
      V('un photon de 1400 nm a une énergie inférieure au seuil de 1,12 eV : il n’est pas absorbé', 'Un photon est absorbé seulement si son énergie atteint le seuil ; un grand nombre de photons trop peu énergétiques ne change rien.'),
    ] } },
  { id: 'cel-ana-exces', domaine: DOM_PHOTONS, titre: 'Photon bleu ou photon rouge : lequel chauffe le plus la cellule ?',
    ...presenter({ contexte: 'Une cellule en silicium (énergie seuil 1,12 eV) absorbe un photon bleu d’énergie 2,8 eV. On change la lumière : elle absorbe ensuite un photon rouge d’énergie 1,8 eV. Chaque photon absorbé libère un seul électron, qui emporte l’énergie du seuil.' }),
    q: 'Lequel des deux photons chauffe le plus la cellule ?', options: [
      F('le photon rouge, moins énergétique, car il est moins bien absorbé', 'Le photon rouge (1,8 eV) dépasse le seuil : il est absorbé. Moins énergétique, il a moins d’excédent à perdre en chaleur.'),
      F('aucun des deux : toute l’énergie absorbée devient électrique', 'Chaque photon libère un seul électron, qui n’emporte que l’énergie du seuil ; le reste chauffe la cellule.'),
      F('les deux autant, car ils libèrent chacun un électron', 'Les excédents d’énergie diffèrent : 1,68 eV pour le bleu, 0,68 eV pour le rouge.'),
      V('le photon bleu, dont l’énergie dépasse davantage le seuil', 'L’énergie utile est limitée au seuil (1,12 eV) : l’excédent vaut 1,68 eV pour le bleu contre 0,68 eV pour le rouge, et il chauffe la cellule.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un photon plus énergétique donne un courant plus grand, donc moins de chaleur', 'Chaque photon libère un seul électron : le courant ne dépend que du nombre de photons absorbés. Plus d’énergie par photon, c’est plus de chaleur.'),
      V('l’excédent au-dessus du seuil est perdu en chaleur : 1,68 eV pour le bleu contre 0,68 eV pour le rouge', '2,8 − 1,12 = 1,68 eV ; 1,8 − 1,12 = 0,68 eV : le photon bleu laisse davantage d’énergie sous forme de chaleur.'),
      F('un photon rouge est moins bien absorbé, donc son énergie est dissipée en chaleur', 'Un photon rouge d’énergie supérieure au seuil est absorbé : ce qui chauffe, c’est l’excédent d’énergie, plus petit pour lui.'),
    ] } },
  { id: 'cel-ana-chaleur', domaine: DOM_PHOTONS, titre: 'Deux modules, deux rendements',
    ...presenter({ contexte: 'Deux modules photovoltaïques de même surface reçoivent le même éclairement en plein Soleil. Le module A a un rendement de 15 %, le module B un rendement de 22 %. On suppose que la puissance lumineuse reçue qui n’est pas convertie en électricité est transformée en chaleur.' }),
    q: 'Lequel des deux modules s’échauffe le plus ?', options: [
      F('le module B (22 %) : il produit plus de courant, donc il chauffe davantage', 'Le courant produit est de l’énergie électrique envoyée au circuit, pas de la chaleur : plus le rendement est grand, moins il reste d’énergie à transformer en chaleur.'),
      F('les deux de la même manière, puisqu’ils reçoivent la même puissance', 'Ils reçoivent la même puissance mais n’en convertissent pas la même part : les pertes valent 85 % de la puissance reçue pour A, 78 % pour B.'),
      V('le module A (15 %), qui convertit moins de lumière en électricité', 'Les pertes valent (1 − η) × P_reçue : 85 % de la puissance reçue pour A, 78 % pour B.'),
      F('aucun des deux : un module photovoltaïque ne chauffe pas, il convertit la lumière', 'Un rendement inférieur à 100 % signifie que le reste de la puissance reçue est perdu, ici sous forme de chaleur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('plus le rendement est grand, plus la puissance perdue en chaleur est grande', 'C’est l’inverse : η est la part convertie en électricité, la part perdue vaut 1 − η.'),
      F('la chaleur ne dépend que de l’éclairement, pas du rendement', 'La puissance reçue est la même, mais la part transformée en électricité diffère : la part qui reste en chaleur aussi.'),
      V('les pertes valent (1 − η) × P_reçue : elles sont plus grandes quand η est plus petit', 'Avec la même puissance reçue, le module de plus faible rendement transforme la plus grande part en chaleur.'),
    ] } },
  { id: 'phe-ana-metaux', domaine: DOM_PHOTONS, titre: 'Une lumière jaune sur deux métaux',
    ...presenter({ contexte: 'Un photon de lumière jaune transporte une énergie hν d’environ 2,1 eV. On éclaire d’abord une plaque de césium (travail d’extraction W = 2,0 eV), puis on la remplace par une plaque de zinc (W = 4,3 eV).' }),
    q: 'Avec cette lumière jaune, que se passe-t-il pour chaque plaque ?', options: [
      F('des électrons sont éjectés du zinc seulement, car son travail d’extraction est plus grand', 'Un travail d’extraction plus grand rend l’éjection plus difficile, pas plus facile : il faut des photons plus énergétiques.'),
      F('des électrons sont éjectés des deux métaux, mais plus vite du zinc', 'L’énergie du photon (2,1 eV) est inférieure au travail d’extraction du zinc (4,3 eV) : aucun électron n’en sort.'),
      V('des électrons sont éjectés du césium seulement', 'Pour le césium, hν = 2,1 eV dépasse W = 2,0 eV : des électrons sortent, avec E_c,max = 0,1 eV. Pour le zinc, hν est inférieure à W = 4,3 eV : aucun électron, même si la lumière est très intense.'),
      F('aucun électron n’est éjecté, la lumière visible n’ayant jamais assez d’énergie', 'Cela dépend du métal : le césium a un travail d’extraction faible (2,0 eV), inférieur à l’énergie d’un photon jaune.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le métal dont le travail d’extraction est le plus grand est celui qui éjecte le plus facilement', 'W est l’énergie à fournir pour arracher un électron : plus il est grand, plus l’éjection est difficile.'),
      V('hν = 2,1 eV dépasse le W du césium (2,0 eV) mais pas celui du zinc (4,3 eV)', 'Un électron est éjecté seulement si hν est supérieure à W ; la condition est vérifiée pour le césium, pas pour le zinc.'),
      F('la lumière visible n’éjecte jamais d’électrons : seuls les rayons X le font', 'Cela dépend du métal : un photon visible de 2,1 eV suffit si W est assez petit, comme pour le césium.'),
    ] } },
  { id: 'phe-ana-droite', domaine: DOM_PHOTONS, titre: 'Deux métaux, deux droites',
    ...presenter({ contexte: 'On trace l’énergie cinétique maximale E_c,max des électrons éjectés en fonction de la fréquence ν de la lumière, pour deux métaux. Le métal B a un travail d’extraction plus grand (W = 4,3 eV) que le métal A (W = 2,0 eV).' }),
    q: 'Comment sont les deux droites E_c,max = f(ν) ?', options: [
      F('parallèles, celle de B quittant l’axe des fréquences la première', 'Le seuil ν₀ = frac(W|h) est plus petit quand W est plus petit : c’est la droite de A qui commence en premier.'),
      F('de pentes différentes : la pente dépend du travail d’extraction', 'La pente est la constante de Planck h, la même pour tous les métaux ; W décale seulement la droite.'),
      V('parallèles, celle de A démarrant à plus basse fréquence', 'E_c,max = hν − W : la pente vaut h pour tous les métaux (droites parallèles). La droite quitte l’axe quand hν = W, donc pour une fréquence plus petite avec A (W plus petit).'),
      F('confondues : la droite ne dépend pas du métal', 'W intervient dans E_c,max = hν − W : la droite est décalée vers les grandes fréquences quand W augmente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la pente vaut W, elle dépend donc du métal étudié', 'La droite E_c,max = hν − W a pour pente h, constante universelle, et pour valeur à l’origine −W : le métal agit sur la position de la droite, pas sur sa pente.'),
      F('les deux droites sont confondues, car la lumière utilisée est la même', 'La lumière est la même, mais le métal change W : à même fréquence, E_c,max diffère.'),
      V('E_c,max = hν − W : même pente h pour tous les métaux, seul W décale la droite', 'Une droite d’équation hν − W : pente h (identique), seule la valeur de W change d’un métal à l’autre.'),
    ] } },
];

// ───────────── RELATIONS : choisir la bonne relation ─────────────
export const TGPB_REL = [
  { id: 'rc-rel-intensite', domaine: DOM_RC, titre: 'Intensité du courant et charge',
    ...presenter({ schema: { type: 'rcSerie', generateur: true, uC: false, i: true, armature: 'A' },
      contexte: 'Un condensateur se charge : la charge q de son armature A augmente au cours du temps. L’intensité i du courant est fléchée vers cette armature.', question: 'On cherche le lien entre i et q.' }),
    q: 'Quelle relation permet de répondre ?', options: [
      V('i = frac(dq|dt)', 'L’intensité est le débit de charges : la dérivée de q par rapport au temps. À intensité constante, q = i × Δt.'),
      F('i = frac(q × t|C)', 'Cette expression n’a pas la dimension d’une intensité : i est une charge par unité de temps, soit dq divisé par dt.'),
      F('i = frac(q|C)', 'frac(q|C) est une tension (u_C = frac(q|C)), pas une intensité.'),
      F('i = frac(dt|dq) (rapport inversé)', 'Le rapport est inversé : l’intensité est la variation de charge par unité de temps (dq / dt).'),
    ] },
  { id: 'rc-rel-equation', domaine: DOM_RC, titre: 'Équation différentielle de la charge',
    ...presenter({ schema: { type: 'rcSerie', generateur: true, uC: true, i: true },
      contexte: 'À t = 0, on ferme l’interrupteur : le condensateur de capacité C, initialement déchargé, est relié à une source idéale de tension E par un résistor de résistance R.', question: 'On cherche l’équation vérifiée par u_C(t).' }),
    q: 'Quelle équation différentielle convient ?', options: [
      V('R·C · du_C/dt + u_C = E', 'Loi des mailles : E = u_R + u_C, avec u_R = R × i et i = C × du_C/dt. On obtient E = R·C · du_C/dt + u_C.'),
      F('R·C · du_C/dt + u_C = −E', 'Le signe du second membre est faux : la loi des mailles s’écrit E = u_R + u_C avec E positive. Avec −E, la tension u_C deviendrait négative.'),
      F('R·C · du_C/dt + u_C = 0', 'C’est l’équation de la décharge (sans source). En charge, la source impose le second membre E.'),
      F('du_C/dt + RC·u_C = E', 'Les facteurs sont mal placés : le produit R·C multiplie la dérivée, et non u_C (sinon l’équation n’est pas homogène).'),
    ] },
  { id: 'thm-rel-equation', domaine: DOM_THM, titre: 'Équation différentielle du refroidissement',
    ...presenter({ schema: { type: 'thermoTG', cas: 'tasse' },
      contexte: 'Un café de capacité thermique C est à la température T(t) dans une pièce de température constante T_ext. Le flux thermique reçu par le café suit la loi de Newton : φ = h × S × (T_ext − T). Il n’y a aucun autre échange d’énergie.', question: 'On écrit le bilan d’énergie pour trouver l’équation vérifiée par T(t).' }),
    q: 'Quelle équation différentielle convient ?', options: [
      V('C · dT/dt = h × S × (T_ext − T)', 'Pendant une durée dt, la variation d’énergie interne (C × dT) est égale à l’énergie reçue (φ × dt). En divisant par dt, on obtient l’équation proposée, avec φ = h × S × (T_ext − T).'),
      F('C · dT/dt = −h × S × (T_ext − T)', 'Le signe est inversé : le café plus chaud que la pièce doit se refroidir (T diminue au cours du temps), et cette équation le ferait se réchauffer.'),
      F('dT/dt = h × S × (T_ext − T)', 'La capacité thermique C est oubliée : un système de grande capacité thermique varie plus lentement.'),
      F('C · dT/dt = h × S × T_ext', 'Le flux dépend de l’écart (T_ext − T) et non de T_ext seule : sinon il resterait non nul à l’équilibre.'),
    ] },
  { id: 'thm-rel-solution', domaine: DOM_THM, titre: 'Solution du refroidissement',
    ...presenter({ contexte: 'La température d’un café vérifie τ · dT/dt + T = T_ext, avec τ = frac(C|h × S), la température T_ext de la pièce étant constante. Le café est à T₀ à l’instant initial.', question: 'On cherche l’expression de T(t).' }),
    q: 'Quelle expression est la solution ?', options: [
      V('T(t) = T_ext + (T₀ − T_ext) · exp(−t/τ)', 'La solution générale de l’équation différentielle du refroidissement s’écrit T = T_ext + A · exp(−t sur τ). La condition T(0) = T₀ donne A = T₀ − T_ext, et T tend vers T_ext.'),
      F('T(t) = T₀ · exp(−t/τ)', 'Cette fonction tend vers 0, et non vers T_ext : elle ne vérifie pas l’équation (le second membre T_ext est oublié).'),
      F('T(t) = T_ext + (T₀ − T_ext) · (1 − exp(−t/τ))', 'À t = 0 on aurait T = T_ext et non T₀ : cette forme ne respecte pas la condition initiale.'),
      F('T(t) = T_ext − (T₀ − T_ext) · exp(−t/τ)', 'À t = 0 on trouverait 2·T_ext − T₀ au lieu de T₀ : le signe devant l’exponentielle est faux.'),
    ] },
  // ── Compléter une ligne de programme Python (format des sujets de bac : capacité numérique du programme) ──
  { id: 'rc-rel-python-euler', domaine: DOM_RC, titre: 'Python : la charge d’un condensateur par la méthode d’Euler',
    ...presenter({ schema: { type: 'rcSerie', generateur: true, uC: true, i: false, armature: 'A' },
      contexte: 'Un condensateur initialement déchargé est chargé par une source idéale de tension E à travers un résistor. L’équation différentielle vérifiée par u_C est R·C·du_C/dt + u_C = E (fournie). On la résout par la méthode d’Euler : u_C(t + Δt) ≈ u_C(t) + (du_C/dt) × Δt. Dans le programme Python ci-dessous, la ligne 9 est à compléter.',
      code: 'R = 1.0e3      # ohm\nC = 1.0e-6     # farad\nE = 5.0        # volt\ndt = 1.0e-4    # seconde\nt = [0.0]\nu = [0.0]\nfor i in range(100):\n    t.append(t[i] + dt)\n    u.append(u[i] + ........)   # ligne 9 à compléter',
      question: 'Par quelle expression remplacer les points de la ligne 9 ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`(E - u[i]) / (R*C) * dt`', 'On isole la dérivée : du_C/dt = (E − u_C) / (R·C). Le pas d’Euler ajoute à u[i] la quantité (du_C/dt) × Δt, soit (E − u[i]) / (R*C) * dt.'),
      F('`(E - u[i]) / R*C * dt`', 'En Python, l’opérateur / puis * s’effectuent de gauche à droite : on divise par R puis on multiplie par C. Il faut des parenthèses pour diviser par le produit R*C.'),
      F('`-u[i] / (R*C) * dt`', 'C’est la dérivée de la décharge (sans source) : ici la source impose le terme E dans le numérateur.'),
      F('`(E - u[i]) / (R*C)`', 'Il manque le facteur dt : (E − u_C)/(R·C) est une dérivée (en V·s⁻¹), pas une variation de tension pendant le pas Δt.'),
    ] },
  { id: 'thm-rel-python-euler', domaine: DOM_THM, titre: 'Python : le refroidissement d’un café par la méthode d’Euler',
    ...presenter({ schema: { type: 'thermoTG', cas: 'tasse' },
      contexte: 'La température T d’un café dans une pièce à T_ext vérifie dT/dt = (T_ext − T) / τ, où τ = C/(h·S) est le temps caractéristique (équation fournie). On la résout par la méthode d’Euler : T(t + Δt) ≈ T(t) + (dT/dt) × Δt. Dans le programme Python ci-dessous, la ligne 7 est à compléter.',
      code: 'tau = 400.0    # seconde\nT_ext = 20.0   # degré Celsius\ndt = 10.0      # seconde\nt = [0.0]\nT = [85.0]\nfor i in range(300):\n    T.append(T[i] + ........)   # ligne 7 à compléter\n    t.append(t[i] + dt)',
      question: 'Par quelle expression remplacer les points de la ligne 7 ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`(T_ext - T[i]) / tau * dt`', 'dT/dt = (T_ext − T) / τ : le café plus chaud que la pièce a une dérivée négative, il se refroidit. On multiplie cette dérivée par le pas dt pour obtenir la variation de température pendant ce pas.'),
      F('`(T[i] - T_ext) / tau * dt`', 'Le signe est inversé : le café, plus chaud que la pièce, se réchaufferait au lieu de se refroidir.'),
      F('`(T_ext - T[i]) * tau * dt`', 'τ doit diviser et non multiplier : un grand τ correspond à un refroidissement lent.'),
      F('`(T_ext - T[i]) / tau`', 'Il manque le facteur dt : cette expression est une vitesse de variation en °C par seconde, pas une variation pendant le pas dt.'),
    ] },
  { id: 'cin-rel-python-ordre1', domaine: 'Cinétique : vitesse volumique et ordre 1', titre: 'Python : la constante de vitesse d’une réaction d’ordre 1',
    ...presenter({
      contexte: 'Pour une réaction d’ordre 1 par rapport à un réactif A, [A](t) = [A]₀ · exp(−k·t), donc ln[A] = ln[A]₀ − k·t. On a mesuré [A] à plusieurs dates et on veut en déduire la constante de vitesse k par régression linéaire. Dans le programme Python ci-dessous (numpy importé sous le nom np), la ligne 5 est à compléter.',
      code: 'import numpy as np\nt = np.array([0, 60, 120, 180, 240])                   # s\nA = np.array([0.100, 0.074, 0.055, 0.041, 0.030])     # mol/L\npente, ordonnee = np.polyfit(t, np.log(A), 1)\nk = ........   # ligne 5 à compléter',
      question: 'Par quelle expression remplacer les points pour obtenir la constante de vitesse k (positive) ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`-pente`', 'La droite ln[A] = f(t) a pour pente −k : la constante de vitesse est l’opposé de la pente, donc positive, ici k ≈ 5,0×10⁻³ s⁻¹.'),
      F('`pente`', 'La pente de ln[A] en fonction de t est négative (la concentration diminue) : elle vaut −k, et non +k. Avec cette ligne, k serait négative.'),
      F('`np.exp(-pente)`', 'L’exponentielle n’intervient pas ici : la régression est faite sur ln[A], et la pente est directement égale à −k.'),
      F('`1 / pente`', 'L’inverse de −k n’est pas k. On ne passerait par un inverse que pour un temps caractéristique, τ = 1/k.'),
    ] },
  { id: 'cdt-rel-python-equivalence', domaine: 'Conductimétrie : conductivité et titrage', titre: 'Python : le volume équivalent par intersection de deux droites',
    ...presenter({
      contexte: 'Lors d’un titrage conductimétrique, la conductivité σ est une fonction affine du volume versé V de part et d’autre de l’équivalence. On modélise chaque portion par une droite : σ = a₁·V + b₁ avant l’équivalence, σ = a₂·V + b₂ après. Le volume équivalent V_E est l’abscisse de leur intersection. Dans le programme Python ci-dessous, la ligne 4 est à compléter.',
      code: 'a1, b1 = np.polyfit(V[:8], sigma[:8], 1)     # avant l’équivalence\na2, b2 = np.polyfit(V[10:], sigma[10:], 1)   # après l’équivalence\n# à l’équivalence : a1*VE + b1 = a2*VE + b2\nVE = ........   # ligne 4 à compléter',
      question: 'Par quelle expression remplacer les points pour obtenir V_E ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`(b2 - b1) / (a1 - a2)`', 'On résout a₁·V_E + b₁ = a₂·V_E + b₂ : (a₁ − a₂)·V_E = b₂ − b₁, donc V_E = (b₂ − b₁) / (a₁ − a₂).'),
      F('`(b1 - b2) / (a1 - a2)`', 'Le signe est faux : en regroupant a₁·V_E − a₂·V_E = b₂ − b₁, le numérateur est b₂ − b₁ quand le dénominateur est a₁ − a₂.'),
      F('`(a1 - a2) / (b2 - b1)`', 'Le quotient est inversé : V_E a la dimension d’un volume, il s’obtient en divisant une différence d’ordonnées (b) par une différence de pentes (a).'),
      F('`(b1 + b2) / (a1 + a2)`', 'Les droites se coupent quand leurs ordonnées sont égales : on soustrait les termes, on ne les additionne pas.'),
    ] },
  { id: 'icc-rel-python-composee', domaine: 'Incertitudes-types composées et comparaison à une valeur de référence', titre: 'Python : l’incertitude-type composée d’une masse volumique',
    ...presenter({
      contexte: 'La masse volumique d’un cylindre est ρ = 4m / (π·d²·h). Pour une grandeur de la forme ρ = k·mᵃ·dᵇ·hᶜ, la formule fournie, valable pour des mesures indépendantes (sans erreur commune), est : u(ρ)/ρ = √[ (a·u(m)/m)² + (b·u(d)/d)² + (c·u(h)/h)² ]. Dans le programme Python ci-dessous (module math importé), la ligne 6 est à compléter.',
      code: 'from math import pi, sqrt\nm, u_m = 24.8, 0.05    # g\nd, u_d = 1.50, 0.02    # cm\nh, u_h = 5.20, 0.02    # cm\nrho = 4*m / (pi * d**2 * h)\nu_rho = ........   # ligne 6 à compléter',
      question: 'Par quelle expression remplacer les points pour obtenir u(ρ) ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`rho * sqrt((u_m/m)**2 + (2*u_d/d)**2 + (u_h/h)**2)`', 'La masse volumique varie comme d⁻² : l’exposant (en valeur absolue) 2 multiplie l’incertitude relative sur d. On additionne les carrés des termes relatifs, puis on multiplie par ρ pour revenir à une incertitude absolue.'),
      F('`rho * sqrt((u_m/m)**2 + (u_d/d)**2 + (u_h/h)**2)`', 'L’exposant 2 de d est oublié : le diamètre intervient au carré, son incertitude relative compte deux fois.'),
      F('`rho * ((u_m/m) + (2*u_d/d) + (u_h/h))`', 'Les incertitudes de mesures indépendantes se composent en quadrature (racine de la somme des carrés), pas en additionnant directement les termes.'),
      F('`sqrt((u_m/m)**2 + (2*u_d/d)**2 + (u_h/h)**2)`', 'Ce résultat est une incertitude relative (sans unité). Pour obtenir l’incertitude-type u(ρ) en g·cm⁻³, il faut le multiplier par ρ.'),
    ] },
  { id: 'icc-rel-python-quotient', domaine: 'Incertitudes-types composées et comparaison à une valeur de référence', titre: 'Python : comparer un résultat à une valeur de référence',
    ...presenter({
      contexte: 'On a obtenu ρ = 2,73 g·cm⁻³ avec une incertitude-type u(ρ) = 0,04 g·cm⁻³, et on veut le comparer à la valeur de référence ρ_ref = 2,70 g·cm⁻³. La valeur de référence est supposée exacte ; le programme calcule le quotient de comparaison, puis conclut avec le critère z < 2 (2 : facteur d’élargissement usuel, loi normale supposée). La ligne 3 est à compléter.',
      code: 'rho, u_rho = 2.73, 0.04\nrho_ref = 2.70\nz = ........   # ligne 3 à compléter\nprint("compatible" if z < 2 else "non compatible")',
      question: 'Par quelle expression remplacer les points pour obtenir le quotient z ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`abs(rho - rho_ref) / u_rho`', 'Le quotient de comparaison est |ρ − ρ_ref| / u(ρ) : un écart exprimé en nombre d’incertitudes-types. Ici z = 0,03/0,04 = 0,75 < 2 : le résultat est compatible avec la référence.'),
      F('`(rho - rho_ref) / u_rho`', 'Sans valeur absolue, z serait négatif quand ρ < ρ_ref, et le test z < 2 serait toujours vrai : un écart par défaut serait jugé compatible, quelle que soit sa taille.'),
      F('`abs(rho - rho_ref) * u_rho`', 'Il faut diviser par u(ρ) : un résultat plus précis (u plus petit) rend la comparaison plus exigeante, donc z plus grand.'),
      F('`abs(rho - rho_ref) / rho_ref`', 'C’est l’écart relatif à la référence, pas le quotient avec l’incertitude-type : il ne dit rien sur la précision de la mesure.'),
    ] },
  { id: 'cin-rel-python-demi-vie', domaine: 'Cinétique : vitesse volumique et ordre 1', titre: 'Python : le temps de demi-réaction d’une réaction d’ordre 1',
    ...presenter({
      contexte: 'Pour une réaction d’ordre 1, la constante de vitesse k et le temps de demi-réaction t½ sont liés par t½ = ln 2 / k (relation fournie). La constante k a déjà été obtenue par régression linéaire. Dans le programme Python ci-dessous (module math importé), la ligne 3 est à compléter.',
      code: 'from math import log\nk = 5.0e-3          # s^-1\nt_demi = ........   # ligne 3 à compléter\nprint(t_demi)',
      question: 'Par quelle expression remplacer les points pour obtenir t½ ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`log(2) / k`', 'La relation fournie est t½ = ln 2 / k. En Python, le logarithme népérien ln s’écrit log (module math) : log(2) / k ≈ 139 s.'),
      F('`log10(2) / k`', 'log10 est le logarithme décimal : la relation fait intervenir le logarithme népérien ln, noté log en Python.'),
      F('`log(2) * k`', 'La constante k est au dénominateur : plus la réaction est rapide (k grand), plus le temps de demi-réaction est court.'),
      F('`1 / (log(2) * k)`', 'C’est l’inverse de la bonne expression : t½ = ln 2 / k, et non 1/(k·ln 2).'),
    ] },
  { id: 'syn-rel-python-rendement', domaine: 'Optimisation d’une étape de synthèse : vitesse et rendement', titre: 'Python : le rendement d’une synthèse',
    ...presenter({
      contexte: 'Une synthèse part de n_A = 0,050 mol d’un réactif A et de n_B = 0,080 mol d’un réactif B, selon A + B → P (coefficients stœchiométriques tous égaux à 1). On a isolé n_P = 0,036 mol de produit P. Le rendement est η = n_P(obtenu) / n_P(maximal) × 100. Dans le programme Python ci-dessous, la ligne 4 est à compléter.',
      code: 'n_A = 0.050\nn_B = 0.080\nn_P = 0.036\nrendement = ........   # ligne 4 à compléter, en pourcentage\nprint(rendement)',
      question: 'Par quelle expression remplacer les points pour obtenir le rendement en pourcentage ?' }),
    q: 'Quelle expression convient ?', options: [
      V('`n_P / min(n_A, n_B) * 100`', 'Le réactif limitant est celui de plus petite quantité (coefficients égaux à 1) : n_P(maximal) = min(n_A, n_B) = 0,050 mol. Rendement = 0,036 / 0,050 × 100 = 72 %.'),
      F('`n_P / max(n_A, n_B) * 100`', 'La quantité maximale de produit est fixée par le réactif limitant (le plus petit), pas par le réactif en excès : on trouverait 45 %, un rendement sous-estimé.'),
      F('`n_P / (n_A + n_B) * 100`', 'Les quantités des deux réactifs ne s’additionnent pas : la quantité maximale de produit est celle que permet le réactif limitant.'),
      F('`min(n_A, n_B) / n_P * 100`', 'Le quotient est inversé : le rendement compare ce qu’on obtient (n_P) à ce qu’on pourrait obtenir au maximum, il ne dépasse pas 100 %.'),
    ] },
];

// ───────────── HYPOTHÈSES d'un modèle ─────────────
export const TGPB_HYP = [
  { id: 'rc-hyp-modele', domaine: DOM_RC, titre: 'Charge d’un condensateur : hypothèses du modèle RC',
    ...presenter({ schema: { type: 'rcSerie', generateur: true, uC: true, i: true },
      contexte: 'On modélise la charge d’un condensateur par un circuit RC série : u_C(t) = E × (1 − exp(−t/τ)), avec τ = R × C.' }), options: [
      V('Source idéale : tension constante E, sans résistance', 'La loi des mailles E = u_R + u_C avec E constante conduit à une solution exponentielle.'),
      V('Le condensateur est idéal : sa capacité C est constante et il ne fuit pas', 'La relation q = C × u_C est supposée valable à tout instant, sans courant de fuite.'),
      V('Le condensateur est déchargé à l’instant initial : u_C(0) = 0', 'C’est la condition initiale qui donne la forme E × (1 − exp(−t/τ)).'),
      V('La résistance des fils et de l’interrupteur est négligeable devant R', 'Sinon la résistance totale du circuit ne serait pas R.'),
      F('L’intensité du courant est constante pendant la charge', 'i = frac(E − u_C|R) diminue au cours de la charge et tend vers 0.'),
      F('Des charges traversent l’isolant du condensateur', 'Les charges s’accumulent sur les armatures sans traverser l’isolant : c’est le principe du condensateur.'),
    ] },
  { id: 'gpf-hyp-modele', domaine: DOM_GPF, titre: 'Le modèle du gaz parfait : hypothèses',
    ...presenter({ contexte: 'On applique l’équation d’état P × V = n × R × T à un gaz.' }), options: [
      V('Les molécules sont assimilées à des points : volume propre négligeable', 'C’est ce qui permet de décrire tout le volume V comme disponible pour le mouvement des molécules.'),
      V('Les interactions entre molécules, en dehors des chocs, sont négligeables', 'Sinon la pression dépendrait aussi des forces d’attraction ou de répulsion entre molécules.'),
      V('Le mouvement des molécules est désordonné, sans direction privilégiée', 'La pression est alors la même sur toutes les parois : c’est l’agitation thermique.'),
      F('Les molécules restent immobiles dans le récipient, sans agitation', 'Le gaz est en agitation permanente : ce sont les chocs des molécules en mouvement sur les parois qui créent la pression.'),
      F('Le gaz est proche de son point de liquéfaction, à forte pression', 'Au contraire : près de la liquéfaction, les interactions entre molécules ne sont plus négligeables et le modèle échoue.'),
      F('La pression est indépendante de la température du gaz, à n et V fixés', 'L’équation d’état montre que P est proportionnelle à T à n et V fixés.'),
    ] },
  { id: 'thm-hyp-newton', domaine: DOM_THM, titre: 'Refroidissement de Newton : hypothèses',
    ...presenter({ schema: { type: 'thermoTG', cas: 'tasse' },
      contexte: 'On modélise le refroidissement d’un café par la loi de Newton : T(t) = T_ext + (T₀ − T_ext) × exp(−t/τ).' }), options: [
      V('La température du café est la même en tout point à chaque instant', 'On attribue une seule température T(t) au café : on néglige les écarts entre le centre et les bords.'),
      V('La température T_ext de la pièce est constante (thermostat)', 'C’est ce qui donne un second membre constant à l’équation différentielle.'),
      V('Le produit h × S est constant pendant le refroidissement', 'La loi de Newton φ = h × S × (T_ext − T) n’est utilisée qu’avec h × S constant.'),
      V('Le seul échange d’énergie est le transfert thermique avec la pièce (évaporation négligée)', 'Un autre échange (par exemple l’évaporation) modifierait le bilan d’énergie.'),
      F('Le flux thermique reste constant pendant le refroidissement', 'φ = h × S × (T_ext − T) diminue en valeur absolue quand T se rapproche de T_ext.'),
      F('La capacité thermique du café augmente quand il refroidit', 'C est supposée constante : c’est ce qui donne un τ constant.'),
    ] },
];

// ───────────── VAL : plausible ? ─────────────
export const TGPB_VAL = [
  P({ id: 'pho-val-energie-photon', domaine: DOM_PHOTONS, niveau: 2, titre: 'Énergie d’un photon vert, calculée par un élève', plausible: false,
    ...presenter({ contexte: 'Un élève calcule l’énergie d’un photon de lumière verte, de longueur d’onde λ = 530 nm :', suite: '« E = frac(h·c|λ) = frac(6,63×10⁻³⁴ × 3,00×10⁸|530) = 3,8×10⁻²⁸ J ».' }),
    reperes: [['1 eV', '1,60×10⁻¹⁹ J'], ['Photon X d’un appareil de radiographie', 'énergie de l’ordre de 10⁻¹⁶ J'], ['Photon d’une onde radio FM', 'énergie de l’ordre de 10⁻²⁶ J']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’énergie d’un photon de lumière verte, en joules ?', aide: 'Situez la lumière visible entre les ondes radio, très peu énergétiques, et les rayons X, très énergétiques.', conclusion: 'Le résultat annoncé (3,8×10⁻²⁸ J) est environ 10⁹ fois plus petit que l’ordre de grandeur attendu (10⁻¹⁹ J) : il n’est pas plausible.', options: [
      F('de l’ordre de 10⁻¹⁶ J', 'C’est l’énergie d’un photon X : la lumière visible est bien moins énergétique.'),
      F('de l’ordre de 10⁻²⁸ J', 'Ce serait moins que l’énergie d’un photon radio (10⁻²⁶ J) : un photon de lumière visible est bien plus énergétique que cela.'),
      V('de l’ordre de 10⁻¹⁹ J', 'Un photon visible transporte quelques électronvolts, soit quelques 10⁻¹⁹ J (1 eV = 1,60×10⁻¹⁹ J).'),
    ] },
    ver: 'La longueur d’onde n’a pas été convertie en mètres : avec λ = 530×10⁻⁹ m, E = frac(1,989×10⁻²⁵|530×10⁻⁹) = 3,75×10⁻¹⁹ J, soit environ 2,3 eV. Une énergie de 10⁻²⁸ J serait 10⁹ fois trop faible pour un photon visible.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('λ a été utilisée en nm au lieu de m', 'Avec λ en mètres (530×10⁻⁹ m), E ≈ 3,75×10⁻¹⁹ J ≈ 2,3 eV : c’est un facteur 10⁹ d’écart.'),
      F('il fallait multiplier h·c par λ au lieu de diviser', 'On trouverait environ 10⁻³¹ J : encore plus absurde. E = frac(h·c|λ) est la bonne relation.'),
      F('la valeur de la constante de Planck est fausse', 'h = 6,63×10⁻³⁴ J·s est correcte : l’erreur de 10⁹ vient de l’unité de λ.'),
    ] }),
  P({ id: 'pho-val-ec-ok', domaine: DOM_PHOTONS, niveau: 1, titre: 'Électrons éjectés d’une plaque de sodium', plausible: true,
    ...presenter({ contexte: 'Une plaque de sodium (travail d’extraction W = 2,3 eV) est éclairée par une lumière de longueur d’onde 400 nm. Un élève annonce : « l’énergie cinétique maximale des électrons éjectés est E_c,max = 0,8 eV ».' }),
    reperes: [['Constante utile', 'h × c ≈ 1 240 eV·nm'], ['Électronvolt', '1 eV = 1,60×10⁻¹⁹ J']],
    estimation: { q: 'Une lumière de 400 nm (des photons d’environ 3 eV) éclaire du sodium (W = 2,3 eV). Quel ordre de grandeur attend-on pour l’énergie cinétique maximale des électrons éjectés ?', aide: 'Comparez l’énergie d’un photon à celle qu’il faut dépenser pour arracher l’électron.', conclusion: 'Le résultat annoncé (0,8 eV) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      F('environ 3 eV : toute l’énergie du photon', 'Une partie de l’énergie du photon sert à arracher l’électron au métal : il n’en reste pas la totalité.'),
      V('moins de 1 eV : ce qui reste de l’énergie du photon après W', 'Le photon (environ 3 eV) dépense 2,3 eV pour extraire l’électron : il reste moins de 1 eV.'),
      F('environ 5 eV : l’énergie du photon augmentée de W', 'L’électron ne peut pas repartir avec plus d’énergie que n’en apporte le photon.'),
    ] },
    ver: 'Le photon a une énergie hν ≈ frac(1240|400) = 3,1 eV, supérieure à W = 2,3 eV : des électrons sont éjectés, avec E_c,max = 3,1 − 2,3 = 0,8 eV. L’annonce est cohérente.',
    q2: 'Que penser de cette annonce ?',
    options: [
      V('cohérente : hν ≈ 3,1 eV et 3,1 − 2,3 = 0,8 eV', 'Le photon cède son énergie à un électron, dont une partie (W) sert à l’extraire : il reste 0,8 eV sous forme d’énergie cinétique.'),
      F('incohérente : E_c,max devrait valoir l’énergie du photon, 3,1 eV', 'Une partie de l’énergie du photon sert à arracher l’électron du métal (travail d’extraction) : E_c,max = hν − W.'),
      F('incohérente : la lumière visible ne peut pas éjecter d’électrons', 'Cela dépend du métal : pour le sodium, W = 2,3 eV est inférieur à l’énergie des photons à 400 nm.'),
    ] }),
  P({ id: 'pho-val-rendement', domaine: DOM_PHOTONS, niveau: 2, titre: 'Rendement d’un panneau photovoltaïque', plausible: false,
    ...presenter({ contexte: 'Un panneau photovoltaïque reçoit une puissance lumineuse de 1 700 W et fournit une puissance électrique de 304 W. Un élève calcule :', suite: '« η = frac(1700|304) = 5,6, soit un rendement de 560 % ».' }),
    reperes: [['Moteur thermique d’une voiture', 'rendement d’environ 30 %']],
    estimation: { q: 'Un panneau reçoit 1 700 W de lumière et fournit 304 W d’électricité. Que peut-on prévoir pour son rendement ?', aide: 'Comparez la puissance fournie à la puissance reçue : laquelle est la plus grande ?', conclusion: 'Le résultat annoncé (560 %) est environ trente fois plus grand que l’ordre de grandeur attendu (moins de 100 %) : il n’est pas plausible.', options: [
      F('plus grand que 1, de l’ordre de 5 ou 6', 'Un panneau ne peut pas fournir plus d’énergie qu’il n’en reçoit.'),
      V('inférieur à 1, de l’ordre de quelques dixièmes ou moins', 'La puissance fournie (304 W) est bien plus petite que la puissance reçue (1 700 W) : le rendement est inférieur à 1.'),
      F('très proche de 1, car la lumière est presque entièrement convertie', 'Une grande part de la lumière est réfléchie ou perdue en chaleur : 304 W sur 1 700 W n’est pas « presque tout ».'),
    ] },
    ver: 'Un rendement ne peut pas dépasser 100 % : l’élève a inversé le rapport. η = frac(304|1700) = 0,18, soit 18 %, valeur courante pour un panneau.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a divisé la puissance reçue par la puissance utile', 'η = frac(P_utile|P_reçue) = frac(304|1700) ≈ 18 %.'),
      F('il aurait dû convertir les watts en kilowatts', 'Les deux puissances sont en watts : l’unité se simplifie dans le rapport.'),
      F('rien : certains panneaux ont un rendement supérieur à 100 %', 'Aucun convertisseur ne fournit plus d’énergie qu’il n’en reçoit : le rendement reste inférieur à 100 %.'),
    ] }),
  P({ id: 'rc-val-debit-charges', domaine: DOM_RC, niveau: 2, titre: 'Charge accumulée par un courant constant', plausible: true,
    ...presenter({ contexte: 'Un courant constant d’intensité 0,50 mA charge un condensateur pendant 4,0 s. Un élève calcule la charge accumulée :', suite: '« q = i × Δt = 0,50×10⁻³ × 4,0 = 2,0×10⁻³ C ».' }),
    reperes: [['Charge portée par un nuage lors d’un éclair', 'quelques dizaines de C'], ['Charge d’une pile bouton de 200 mAh', 'environ 700 C']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour la charge accumulée ?', aide: 'Exprimez d’abord l’intensité en ampères, puis multipliez par la durée en secondes.', conclusion: 'Le résultat annoncé (2,0×10⁻³ C) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      F('de l’ordre de 2 C, comme une charge d’éclair', 'Il faudrait un courant de l’ordre de 0,5 A pendant 4 s : l’intensité donnée est mille fois plus faible.'),
      V('de l’ordre de 2 mC (2×10⁻³ C)', '0,50 mA = 5,0×10⁻⁴ A ; multiplié par 4,0 s, cela donne 2,0×10⁻³ C.'),
      F('de l’ordre de 2 µC (2×10⁻⁶ C)', 'Cela correspondrait à un courant de 0,5 µA, mille fois plus faible que celui de l’énoncé.'),
    ] },
    ver: 'L’intensité est bien convertie en ampères : q = 0,50×10⁻³ × 4,0 = 2,0×10⁻³ C = 2,0 mC, une charge usuelle pour un condensateur de TP. Le résultat est plausible.',
    q2: 'Quel raisonnement valide ce résultat ?',
    options: [
      F('trop petit : une charge s’exprime en coulombs entiers, pas en millièmes de coulomb', 'Le coulomb est une unité très grande : en TP, les charges se comptent plutôt en mC ou en µC.'),
      V('plausible : i est convertie en A (0,50×10⁻³ A) puis multipliée par Δt', 'q = i × Δt avec i en ampères et Δt en secondes donne bien des coulombs : 2,0×10⁻³ C.'),
      F('faux : il fallait diviser l’intensité par la durée', 'Une intensité est une charge par seconde : on multiplie par la durée pour retrouver la charge, on ne divise pas.'),
    ] }),
  P({ id: 'rc-val-decharge', domaine: DOM_RC, niveau: 2, titre: 'Tension lue à t = τ en décharge', plausible: false,
    ...presenter({ contexte: 'Un condensateur de capacité 100 µF, chargé sous 6,0 V, se décharge dans un résistor de 10 kΩ (τ = 1,0 s). Un élève lit sur la courbe : « à t = 1,0 s, u_C = 3,8 V ».' }),
    reperes: [['Un condensateur qui se décharge', 'sa tension diminue au cours du temps'], ['Durée pratique d’une décharge complète', 'environ 5 τ']],
    estimation: { q: 'À t = τ, quelle tension attend-on aux bornes du condensateur qui se décharge ?', aide: 'Au bout d’un temps caractéristique, la tension a perdu une grande partie de sa valeur initiale, mais pas tout.', conclusion: 'Le résultat annoncé (3,8 V) est nettement supérieur à l’ordre de grandeur attendu (environ 2 V) : il n’est pas plausible.', options: [
      F('environ 4 V, les deux tiers de la valeur initiale', 'Les deux tiers de E sont atteints en charge à t = τ ; en décharge, c’est ce qui a été perdu, pas ce qui reste.'),
      F('0 V : le condensateur est vide à t = τ', 'La tension tend vers 0 sans l’atteindre en un temps fini : à t = τ, il reste encore une partie de E.'),
      V('environ 2 V, soit un peu plus du tiers de la valeur initiale', 'En décharge, u_C = E × e⁻¹ ≈ 0,37 × 6,0 V ≈ 2,2 V à t = τ.'),
    ] },
    ver: 'En décharge, à t = τ, u_C = 6,0 × e⁻¹ ≈ 2,2 V. La valeur 3,8 V correspond à 63 % de E : c’est la lecture d’une courbe de charge, pas de décharge.',
    q2: 'Quelle erreur explique la valeur lue ?',
    options: [
      V('il a pris la valeur de la charge, soit 63 % de E', 'En décharge, à t = τ, il reste 37 % de E, soit 2,2 V ; 63 % de 6,0 V font 3,8 V, la valeur lue.'),
      F('il a lu la courbe à t = 0, quand u_C vaut E', 'À t = 0, u_C vaut 6,0 V : 3,8 V n’est pas la valeur initiale.'),
      F('il a confondu τ avec 5 τ, durée de fin de décharge', 'À t = 5 τ, la tension est presque nulle (0,04 V environ) : 3,8 V n’est pas cette valeur.'),
    ] }),
  P({ id: 'gpf-val-limites-co2', domaine: DOM_GPF, niveau: 3, titre: 'Dioxyde de carbone comprimé à 100 bar', plausible: false,
    ...presenter({ contexte: 'Une bouteille de 1,0 L contient du dioxyde de carbone (M = 44 g·mol⁻¹) à 20 °C sous 100 bar. Un élève applique l’équation d’état du gaz parfait :', suite: '« n = frac(P·V|R·T) = frac(1,0×10⁷ × 1,0×10⁻³|8,314 × 293) = 4,1 mol, donc une masse de 180 g de gaz ».' }),
    reperes: [['Masse d’un litre d’eau liquide', 'environ 1 kg'], ['Un litre d’air à pression ordinaire', 'environ 1 g']],
    estimation: { q: 'Quel ordre de grandeur de la masse de dioxyde de carbone attend-on dans la bouteille de 1,0 L ?', aide: 'À 20 °C, le dioxyde de carbone se liquéfie vers 57 bar : à 100 bar, dans quel état est-il ?', conclusion: 'Le résultat annoncé (180 g) est environ 5 fois plus petit que l’ordre de grandeur attendu (1 kg) : il n’est pas plausible.', options: [
      F('de l’ordre de 200 g, comme le calcul avec le gaz parfait', 'Ce résultat suppose que le CO₂ reste un gaz sans interactions à 100 bar : or il est liquéfié.'),
      V('de l’ordre de 1 kg, car le CO₂ est liquide à cette pression', 'Un litre de liquide pèse de l’ordre du kilogramme : le CO₂ liquide est un peu moins dense que l’eau, environ 0,8 kg par litre.'),
      F('de l’ordre de 2 g, comme un litre de gaz à pression ordinaire', 'À 100 bar, il y a environ 100 fois plus de matière qu’à 1 bar dans le même volume : bien plus que 2 g.'),
    ] },
    ver: 'Le calcul est juste dans le modèle, mais le modèle ne s’applique pas : à 100 bar et 20 °C, le dioxyde de carbone est liquide (environ 0,8 kg dans 1 L), pas un gaz parfait. La valeur de 180 g est donc fausse d’un facteur environ 5.',
    q2: 'Quelle erreur la démarche de l’élève comporte-t-elle ?',
    options: [
      F('la pression n’a pas été convertie en pascals', 'La pression a bien été convertie (100 bar = 1,0×10⁷ Pa) : l’erreur est dans le choix du modèle.'),
      V('il a appliqué le modèle du gaz parfait à un CO₂ devenu liquide', 'Les interactions entre molécules et leur volume propre ne sont plus négligeables : l’équation du gaz parfait sous-estime fortement la quantité de matière.'),
      F('il n’y a pas d’erreur : le calcul est juste, les unités sont cohérentes (SI)', 'Le calcul numérique est juste, mais ce n’est pas le problème : le modèle utilisé n’est plus valable à 100 bar pour le dioxyde de carbone à 20 °C.'),
    ] }),
  P({ id: 'pp1-val-fusion', domaine: DOM_PP1, niveau: 2, titre: 'Eau liquide et glace à 0 °C', plausible: false,
    ...presenter({ contexte: 'Un élève affirme : « 1,0 kg d’eau liquide à 0 °C et 1,0 kg de glace à 0 °C ont la même énergie interne, car la température est la même ».' }),
    reperes: [['Fusion de la glace', 'environ 334 kJ pour 1,0 kg, à température constante'], ['Température', 'liée à l’agitation des molécules']],
    estimation: { q: 'Quelle énergie faut-il fournir à 1,0 kg de glace à 0 °C pour obtenir 1,0 kg d’eau liquide à 0 °C ?', aide: 'Un glaçon qui fond absorbe de l’énergie sans que sa température change.', conclusion: 'L’énergie à fournir (environ 334 kJ) n’est pas nulle : les deux états n’ont pas la même énergie interne, l’affirmation n’est pas plausible.', options: [
      F('aucune : la température ne change pas, donc il n’y a rien à fournir', 'La fusion demande de l’énergie, même sans variation de température : elle sert à modifier les interactions.'),
      V('de l’ordre de 300 kJ : la fusion consomme de l’énergie à température constante', 'La fusion de 1,0 kg de glace absorbe environ 334 kJ : l’eau liquide à 0 °C a plus d’énergie interne que la glace.'),
      F('environ 4 kJ, de quoi échauffer l’eau de 1 K', 'Échauffer 1 kg d’eau de 1 K demande environ 4 kJ, mais ici la température ne change pas : l’énergie sert à la fusion.'),
    ] },
    ver: 'Fondre 1,0 kg de glace à 0 °C demande environ 334 kJ sans changer la température : l’eau liquide à 0 °C a une énergie interne plus grande que la glace, par son énergie potentielle d’interaction.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a cru que l’énergie interne ne dépend que de la température', 'U regroupe l’agitation (liée à T) et l’énergie potentielle d’interaction : la fusion modifie la seconde à T constante.'),
      F('il a confondu énergie interne et énergie mécanique', 'L’énergie mécanique n’est pas en cause : l’énergie interne regroupe les deux contributions microscopiques.'),
      F('il a oublié que la fusion se fait en changeant de température', 'La fusion se fait à température constante : c’est justement ce qui rend le raisonnement de l’élève tentant.'),
    ] }),
  P({ id: 'tht-val-flux', domaine: DOM_TRANSFERTS, niveau: 2, titre: 'Flux thermique à travers un mur', plausible: false,
    ...presenter({ contexte: 'Un mur de résistance thermique R_th = 0,050 K·W⁻¹ sépare une pièce à 20 °C de l’extérieur à −5 °C. Un élève calcule le flux thermique :', suite: '« Φ = R_th × ΔT = 0,050 × 25 = 1,3 W ».' }),
    reperes: [['Écart de températures', '25 K entre l’intérieur et l’extérieur'], ['Mur plus isolant', 'laisse passer moins d’énergie']],
    estimation: { q: 'Quel flux thermique attend-on à travers ce mur ?', aide: 'Un mur peu isolant laisse passer un flux de l’ordre de la puissance d’un radiateur, soit quelques centaines de watts.', conclusion: 'Le résultat annoncé (1,3 W) est environ 400 fois plus petit que l’ordre de grandeur attendu (500 W) : il n’est pas plausible.', options: [
      F('de l’ordre de 1 W, comme une petite veilleuse', 'Un flux de 1 W ne compenserait que les pertes d’une minuscule veilleuse : ce n’est pas celui d’un mur peu isolant.'),
      F('de l’ordre de 50 kW, comme un four industriel', 'Un flux de 50 kW demanderait un mur bien moins isolant : R_th serait environ 0,0005 K·W⁻¹.'),
      V('de l’ordre de 500 W, comme un petit radiateur', 'Φ = frac(25|0,050) = 500 W : c’est ce qu’il faut fournir pour compenser les pertes de ce mur.'),
    ] },
    ver: 'Le flux est inversement proportionnel à la résistance thermique : Φ = frac(ΔT|R_th) = frac(25|0,050) = 500 W. Avec la multiplication, un mur plus isolant laisserait passer plus de chaleur, ce qui est absurde.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a multiplié par R_th au lieu de diviser', 'Φ = frac(ΔT|R_th) = 500 W : plus R_th est grande, plus le flux est petit.'),
      F('il aurait dû utiliser ΔT = 20 − 5 = 15 K', 'L’écart de températures est bien 20 − (−5) = 25 K : il faut soustraire en tenant compte du signe.'),
      F('il aurait dû convertir ΔT en kelvins par 25 + 273', 'Un écart de température a la même valeur en °C et en K : aucune conversion n’est nécessaire.'),
    ] }),
  P({ id: 'ter-val-temperature', domaine: DOM_TRANSFERTS, niveau: 2, titre: 'Température d’équilibre de la Terre sans atmosphère', plausible: false,
    ...presenter({ contexte: 'Pour une Terre sans atmosphère, la puissance absorbée par mètre carré de surface est frac((1 − A) × S₀|4) ; la puissance émise est σ × T⁴ (loi de Stefan-Boltzmann). Avec A = 0,30, S₀ = 1,36×10³ W·m⁻² et σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴, un élève écrit :', suite: '« T = ⁴√[frac((1 − A) × S₀|4σ)] = 255 °C ».' }),
    reperes: [['Température moyenne observée de la Terre', 'environ 15 °C (288 K)'], ['Eau liquide', 'sous 1 bar, elle bout à 100 °C']],
    estimation: { q: 'Quelle température d’équilibre attend-on pour la Terre sans atmosphère ?', aide: 'Sans effet de serre, elle est plus froide que la température moyenne observée, 288 K.', conclusion: 'Le résultat annoncé (255 °C) est très supérieur à l’ordre de grandeur attendu (255 K, soit environ −18 °C) : il n’est pas plausible.', options: [
      F('environ 255 °C, car la Terre est proche du Soleil et reçoit beaucoup', 'À 255 °C, l’eau des océans serait vaporisée : la Terre est à 15 °C en moyenne.'),
      F('environ 288 K, soit la température moyenne observée sur Terre', 'Le modèle sans atmosphère ignore l’effet de serre : il donne une température plus basse que celle observée.'),
      V('environ 255 K, soit −18 °C, plus froid que la moyenne observée', 'L’absence d’effet de serre abaisse la température d’équilibre d’environ 33 K par rapport à la valeur observée.'),
    ] },
    ver: 'La loi de Stefan-Boltzmann donne T en kelvins : T ≈ 255 K, soit environ −18 °C. L’élève a donné l’unité °C au lieu de K. Ce résultat est inférieur à la température moyenne observée (15 °C) ; l’écart d’environ 33 K s’explique par l’effet de serre.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a écrit en °C une valeur obtenue en kelvins', 'La formule donne T en kelvins : 255 K ≈ −18 °C, plus froid que la moyenne observée à cause de l’absence d’effet de serre dans ce modèle.'),
      F('il aurait dû diviser S₀ par 2 et non par 4', 'Le facteur 4 vient du rapport entre la surface interceptée (π R²) et la surface émettrice (4 π R²) : il est correct.'),
      F('il a oublié l’albédo dans le calcul de la puissance absorbée', 'L’albédo A = 0,30 est bien pris en compte : le facteur (1 − A) figure dans la formule.'),
    ] }),
  P({ id: 'ter-val-mars', domaine: DOM_TRANSFERTS, niveau: 2, titre: 'Température d’équilibre de Mars', plausible: true,
    ...presenter({ contexte: 'Pour Mars sans atmosphère (S₀ = 586 W·m⁻², albédo A = 0,25), un élève calcule :', suite: '« P_abs = frac((1 − 0,25) × 586|4) ≈ 110 W·m⁻² ; T = ⁴√[frac(110|5,67×10⁻⁸)] ≈ 210 K ».' }),
    reperes: [['Atmosphère de Mars', 'très ténue : effet de serre faible'], ['Terre sans atmosphère', 'environ 255 K']],
    estimation: { q: 'Quelle température d’équilibre attend-on pour Mars sans atmosphère ?', aide: 'Mars reçoit moins de puissance du Soleil que la Terre : elle est plus froide que la Terre sans atmosphère.', conclusion: 'Le résultat annoncé (210 K) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      F('environ 300 K, plus chaude que la Terre sans atmosphère', 'Mars reçoit moins de puissance que la Terre : elle ne peut pas être plus chaude.'),
      V('de l’ordre de 200 K, plus froide que la Terre sans atmosphère', 'La puissance absorbée est plus faible (environ 110 W·m⁻² contre 240 pour la Terre) : T est plus basse, autour de 210 K.'),
      F('environ 20 K, presque le zéro absolu, car Mars est très loin du Soleil', 'Une puissance absorbée de plus de 100 W·m⁻² impose une température bien plus élevée : σ T⁴ doit l’égaler.'),
    ] },
    ver: 'P_abs = frac(0,75 × 586|4) ≈ 110 W·m⁻² ; T⁴ = frac(110|5,67×10⁻⁸) ≈ 1,9×10⁹ K⁴, d’où T ≈ 210 K. Ce résultat est proche de la température observée, ce qui est cohérent : l’atmosphère de Mars est trop ténue pour produire un effet de serre notable.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : Mars a peu d’effet de serre, donc T calculée ≈ T observée', 'L’atmosphère de Mars est très ténue : peu d’infrarouge est renvoyé vers le sol, et la température observée (210 K) est proche de celle du calcul.'),
      F('Cohérent : le calcul redonne toujours la température observée, quelle que soit la planète', 'Pour la Terre, le calcul donne 255 K contre 288 K observés, et pour Vénus 227 K contre 737 K : l’effet de serre crée un écart d’autant plus grand que l’atmosphère est épaisse.'),
      F('Pas cohérent : il faut ajouter 33 K, l’écart de la Terre, à toute planète', 'L’écart de 33 K est propre à l’atmosphère terrestre ; il dépend de l’atmosphère de chaque planète et n’a aucune raison d’être le même sur Mars.'),
    ] }),
  P({ id: 'cel-val-longueur', domaine: DOM_PHOTONS, niveau: 2, titre: 'Longueur d’onde maximale du silicium : 1,1 mm ?', plausible: false,
    ...presenter({ contexte: 'Pour le silicium (énergie seuil 1,12 eV), un élève calcule λ_max = frac(h × c|E_seuil) :', suite: '« λ_max = frac(6,63×10⁻³⁴ × 3,00×10⁸|1,12 × 1,60×10⁻¹⁹) = 1,11×10⁻³ m, soit 1,1 mm ».' }),
    reperes: [['Visible', 'de 400 à 800 nm environ'], ['Ondes radio et micro-ondes', 'de quelques millimètres à plusieurs mètres']],
    estimation: { q: 'Le silicium absorbe la lumière visible et une partie de l’infrarouge proche. Quel ordre de grandeur attend-on pour la longueur d’onde maximale λ_max qu’il peut absorber ?', aide: 'Les grandes longueurs d’onde correspondent à des photons peu énergétiques.', conclusion: 'Le résultat annoncé (1,1 mm) est mille fois plus grand que l’ordre de grandeur attendu (1 µm) : il n’est pas plausible.', options: [
      F('de l’ordre de 10 nm, dans l’ultraviolet', 'C’est du côté des petites longueurs d’onde, très énergétiques : λ_max est la limite du côté des grandes longueurs d’onde.'),
      V('de l’ordre du micromètre, juste au-delà du visible', 'Le seuil 1,12 eV correspond à des photons de l’infrarouge proche : λ_max est de l’ordre de 1 µm.'),
      F('de l’ordre du millimètre, comme les micro-ondes', 'Un photon de 1 mm est mille fois moins énergétique qu’un photon de 1 µm : il est très en dessous du seuil.'),
    ] },
    ver: 'Le calcul donne 1,11×10⁻⁶ m (et non 10⁻³ m) : c’est 1,11 µm, soit 1110 nm, dans l’infrarouge proche, juste après le visible. Un millimètre serait une onde bien plus longue que les micro-ondes, hors de propos pour une cellule.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('il fallait multiplier h × c par E_seuil au lieu de diviser', 'On trouverait un résultat minuscule et sans unité de longueur : la relation λ_max = frac(h × c|E_seuil) est la bonne.'),
      V('une erreur de puissance de 10 dans le calcul', 'Avec les données de l’énoncé, frac(6,63×10⁻³⁴ × 3,00×10⁸|1,12 × 1,60×10⁻¹⁹) ≈ 1,11×10⁻⁶ m : l’élève s’est trompé de trois puissances de 10.'),
      F('l’énergie seuil aurait dû rester en électronvolts', 'Pour utiliser h en J·s, l’énergie doit être en joules : l’élève a bien converti 1,12 eV en 1,12 × 1,60×10⁻¹⁹ J.'),
    ] }),
  P({ id: 'cel-val-rendement', domaine: DOM_PHOTONS, niveau: 2, titre: 'Rendement d’une cellule : 18 % ?', plausible: true,
    ...presenter({ contexte: 'Une cellule de surface 0,020 m² reçoit un éclairement de 1000 W·m⁻² et délivre U = 0,54 V avec I = 6,7 A. Un élève calcule :', suite: '« P_reçue = 1000 × 0,020 = 20 W ; P_él = 0,54 × 6,7 ≈ 3,6 W ; η = frac(3,6|20) = 0,18, soit 18 % ».' }),
    reperes: [['Moteur thermique d’une voiture', 'rendement d’environ 30 %']],
    estimation: { q: 'Une cellule en silicium reçoit la lumière du plein Soleil. Quel ordre de grandeur attend-on pour son rendement ?', aide: 'Pensez aux pertes : lumière réfléchie, photons trop ou pas assez énergétiques, chaleur.', conclusion: 'Le résultat annoncé (18 %) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      F('de l’ordre de 90 %', 'Aucun module en silicium du commerce ne convertit presque toute la lumière : une grande partie est réfléchie ou perdue en chaleur.'),
      F('de l’ordre de 1 %', 'Ce serait bien trop faible pour un module du commerce : les cellules en silicium convertissent environ un cinquième de la lumière.'),
      V('de l’ordre de 15 à 25 %', 'Un module en silicium du commerce convertit environ un cinquième de la puissance lumineuse reçue.'),
    ] },
    ver: 'P_reçue = 20 W, P_él = 0,54 × 6,7 = 3,6 W, η = frac(3,6|20) = 0,18 : le calcul est juste et le rendement est dans l’ordre de grandeur des cellules en silicium.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('plausible : P_él divisée par P_reçue donne 18 %', 'η = frac(P_él|P_reçue) (utile sur reçue) = frac(3,6|20) = 18 % : cohérent avec les rendements des modules en silicium.'),
      F('pas plausible : un rendement aussi bas montre une cellule défectueuse', 'Les modules en silicium convertissent seulement 15 à 22 % de la lumière reçue : 18 % est normal.'),
      F('pas plausible : il fallait diviser la puissance reçue par la puissance électrique', 'Le rendement compare ce qui est utile (électrique) à ce qui est reçu : P_él au numérateur.'),
    ] }),
  P({ id: 'cel-val-puissance', domaine: DOM_PHOTONS, niveau: 2, titre: 'Puissance reçue par une cellule : 40 000 W ?', plausible: false,
    ...presenter({ contexte: 'Une cellule de surface 0,020 m² est éclairée avec 800 W·m⁻². Un élève calcule :', suite: '« P_reçue = frac(E|S) = frac(800|0,020) = 40 000 W ».' }),
    reperes: [['Ampoule de salon', 'puissance de 10 à 100 W'], ['Éclairement du plein Soleil', 'environ 1000 W·m⁻² (pour 1 m²)']],
    estimation: { q: 'Une surface de 1 m² reçoit environ 800 W de lumière du Soleil. Quel ordre de grandeur attend-on pour une cellule cinquante fois plus petite (0,020 m²) ?', aide: 'Cinquante fois plus petite : la puissance reçue est aussi plus petite, dans le même rapport.', conclusion: 'Le résultat annoncé (40 000 W) est environ 2 500 fois plus grand que l’ordre de grandeur attendu (16 W) : il n’est pas plausible.', options: [
      F('de l’ordre de 40 000 W', 'Ce serait la puissance d’un gros moteur, bien plus que les 800 W reçus par 1 m² entier : une petite surface reçoit moins, pas plus.'),
      F('de l’ordre de 0,1 W', 'Ce serait beaucoup trop faible : la cellule reçoit environ le cinquantième de 800 W, soit plus de 10 W.'),
      V('de l’ordre de 10 à 20 W', 'Cinquante fois moins que 800 W, soit environ 16 W : la puissance d’une petite ampoule.'),
    ] },
    ver: 'L’éclairement est une puissance par mètre carré : on multiplie par la surface. P_reçue = 800 × 0,020 = 16 W, ordre de grandeur d’une petite ampoule. 40 000 W est la puissance d’un grand moteur, impossible pour 200 cm² de lumière.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('il a oublié que le Soleil éclaire plus fortement que 800 W·m⁻²', '800 W·m⁻² est une valeur courante (le plein Soleil donne environ 1000 W·m⁻²) : ce n’est pas la donnée qui est en cause.'),
      V('il a divisé par la surface au lieu de multiplier', 'Un éclairement en W·m⁻² multiplié par une surface en m² donne une puissance en W : 800 × 0,020 = 16 W.'),
      F('il a additionné l’éclairement et la surface', 'On trouverait environ 800 W et non 40 000 W : l’élève a bien fait une division, frac(800|0,020) = 40 000.'),
    ] }),
  P({ id: 'phe-val-ec-negative', domaine: DOM_PHOTONS, niveau: 2, titre: 'Une énergie cinétique négative', plausible: false,
    ...presenter({ contexte: 'Une lumière rouge de longueur d’onde 650 nm, dont les photons ont une énergie h ν ≈ 1,9 eV, éclaire du potassium (W = 2,3 eV). Un élève écrit :', suite: '« E_c,max = h ν − W = 1,9 − 2,3 = −0,4 eV : les électrons sont éjectés avec une énergie cinétique de −0,4 eV ».' }),
    reperes: [['Photons de la lumière visible', 'énergie de 1,6 eV (rouge) à 3,3 eV (violet) environ']],
    estimation: { q: 'Un photon rouge (1,9 eV) arrive sur du potassium dont il faut dépenser 2,3 eV pour arracher un électron. Que peut-on en attendre ?', aide: 'Comparez l’énergie du photon à celle qu’il faut dépenser pour arracher l’électron.', conclusion: 'Le résultat annoncé (−0,4 eV) ne peut pas décrire des électrons éjectés : il n’est pas plausible.', options: [
      F('des électrons éjectés avec une énergie cinétique de −0,4 eV, c’est-à-dire freinés par le métal', 'Une énergie cinétique est toujours positive ou nulle : un électron ne peut pas sortir avec une énergie négative.'),
      V('aucun électron éjecté : le photon n’apporte pas assez d’énergie', '1,9 eV est inférieure aux 2,3 eV à dépenser : l’électron ne peut pas quitter le métal.'),
      F('quelques électrons éjectés, mais très lents', 'Un électron qui n’a pas reçu l’énergie W ne sort pas : il n’y a pas d’éjection « lente » sous le seuil.'),
    ] },
    ver: 'Une énergie cinétique ne peut pas être négative. Le résultat négatif signifie que h ν est inférieure à W : le photon n’a pas assez d’énergie, aucun électron n’est éjecté (E_c,max n’a pas de sens physique ici).',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('il fallait ajouter W : E_c,max = hν + W', 'Le bilan est hν = W + E_c,max : on retranche W. En additionnant, on trouverait 4,2 eV, un résultat positif mais faux.'),
      F('il fallait convertir les eV en joules avant de soustraire', 'Les deux énergies sont déjà dans la même unité (eV) : la conversion ne changerait pas le signe du résultat.'),
      V('il a appliqué la formule sous le seuil (hν < W)', 'Quand hν est inférieure à W, le photon ne peut pas arracher l’électron : le résultat négatif signale l’absence d’effet photoélectrique.'),
    ] }),
  P({ id: 'phe-val-cuivre-visible', domaine: DOM_PHOTONS, niveau: 1, titre: 'Lumière bleue sur une plaque de cuivre', plausible: false,
    ...presenter({ contexte: 'Un élève affirme : « une lampe à lumière bleue (λ = 450 nm), assez intense, éjecte des électrons d’une plaque de cuivre (W = 4,7 eV) : avec assez de lumière, on finit par fournir l’énergie nécessaire ».' }),
    reperes: [['Constante utile', 'h × c ≈ 1 240 eV·nm'], ['Photons de la lumière visible', 'énergie de 1,6 eV (rouge) à 3,3 eV (violet) environ']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’énergie d’un photon de lumière bleue de 450 nm ?', aide: 'Utilisez la valeur de h × c : divisez-la par la longueur d’onde en nm.', conclusion: 'Les photons bleus (environ 3 eV) ont moins d’énergie que le travail d’extraction du cuivre (4,7 eV) : l’affirmation n’est pas plausible.', options: [
      F('environ 0,3 eV', 'C’est environ dix fois trop peu : à 450 nm, un photon n’est pas un photon infrarouge lointain.'),
      V('environ 3 eV', 'frac(1240|450) ≈ 2,8 eV : de l’ordre de 3 eV, comme tous les photons visibles.'),
      F('environ 30 eV', 'Ce serait dix fois trop : de telles énergies correspondent à l’ultraviolet lointain.'),
    ] },
    ver: 'Un photon de 450 nm a une énergie h ν ≈ frac(1240|450) ≈ 2,8 eV, inférieure à W = 4,7 eV : aucun électron n’est éjecté, même avec une lampe très intense. Il faudrait de l’ultraviolet (λ inférieure à environ 264 nm).',
    q2: 'Quelle erreur de raisonnement l’élève a-t-il faite ?',
    options: [
      F('il a confondu la fréquence et la longueur d’onde de la lumière bleue', 'Rien dans son affirmation ne trahit cette confusion : c’est son raisonnement sur l’intensité qui est faux.'),
      V('il a cru que les photons peuvent s’additionner sur un électron', 'Un électron n’absorbe qu’un seul photon : si hν (environ 2,8 eV) est inférieure à W (4,7 eV), aucune intensité ne suffit.'),
      F('il a cru que le travail d’extraction du cuivre dépend de l’intensité de la lampe', 'W est une propriété du métal : elle ne dépend pas de la lumière qui l’éclaire. Ce n’est pas ce que dit l’élève.'),
    ] }),
  P({ id: 'phe-val-intensite-ok', domaine: DOM_PHOTONS, niveau: 1, titre: 'Du zinc sous ultraviolet, intensité triplée', plausible: true,
    ...presenter({ contexte: 'Du zinc (W = 4,3 eV) est éclairé par une lumière ultraviolette de longueur d’onde 200 nm : l’énergie cinétique maximale des électrons est E_c,max ≈ 1,9 eV. On triple l’intensité lumineuse sans changer la longueur d’onde. Un élève annonce : « le courant triple, et E_c,max reste égale à 1,9 eV ».' }),
    reperes: [['Constante utile', 'h × c ≈ 1 240 eV·nm']],
    estimation: { q: 'On triple l’intensité de la lumière ultraviolette sans changer sa longueur d’onde. Que peut-on prévoir pour le courant et pour E_c,max ?', aide: 'Pensez à ce que change l’intensité : le nombre de photons, ou l’énergie de chacun.', conclusion: 'L’annonce de l’élève (le courant triple, E_c,max inchangée) est conforme à ce qu’on attend : elle est plausible.', options: [
      F('le courant ne change pas, mais E_c,max triple', 'L’énergie de chaque photon ne change pas, donc E_c,max non plus ; mais il y a plus de photons, donc plus d’électrons.'),
      V('le courant triple et E_c,max reste la même', 'Trois fois plus de photons éjectent trois fois plus d’électrons, chacun avec la même énergie cinétique maximale.'),
      F('le courant triple et E_c,max triple aussi', 'L’énergie cinétique maximale dépend de la fréquence, pas de l’intensité.'),
    ] },
    ver: 'Le photon de 200 nm a une énergie ≈ 6,2 eV : E_c,max = 6,2 − 4,3 = 1,9 eV. Tripler l’intensité triple le nombre de photons, donc le nombre d’électrons et le courant ; l’énergie de chaque photon est inchangée, donc E_c,max aussi. L’annonce est cohérente.',
    q2: 'Que penser de cette annonce ?',
    options: [
      V('cohérente : trois fois plus de photons, mais chacun a la même énergie', 'Le nombre d’électrons éjectés par seconde est proportionnel au nombre de photons ; E_c,max = h ν − W ne dépend pas de l’intensité.'),
      F('incohérente : E_c,max devrait aussi tripler', 'E_c,max ne dépend que de la fréquence et du métal : elle ne varie pas avec l’intensité.'),
      F('incohérente : le courant ne devrait pas changer, seule la fréquence compte', 'Le courant est proportionnel au nombre d’électrons éjectés par seconde, donc à l’intensité lumineuse.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, ' '), quoi, use: { val, u } });
const T = id => ({ t: id });
export const TGPB_SAPP = [
  {
    id: 'pho-sapp-panneau', domaine: DOM_PHOTONS, titre: 'Un panneau photovoltaïque', noms: ['Puissance lumineuse reçue', 'Rendement du panneau'],
    gen: () => { const [S, E, U, I] = tire([[1.7, 1000, 32, 9.5], [1.6, 1000, 30, 9.0], [1.9, 800, 34, 8.0], [1.7, 800, 32, 7.5]]); return { S, E, U, I, th: tire([25, 35, 45]), prix: tire([189, 239, 289]) }; },
    build: (p, q) => {
      const tokens = {
        S: tok(`${nb(p.S, 1)} m²`, 'Surface du panneau', p.S, 'm²'),
        E: tok(`${p.E} W·m⁻²`, 'Puissance lumineuse reçue par mètre carré (éclairement)', p.E, 'W·m⁻²'),
        U: tok(`${p.U} V`, 'Tension aux bornes du panneau', p.U, 'V'),
        I: tok(`${nb(p.I, 1)} A`, 'Intensité du courant fourni', p.I, 'A'),
        th: tok(`${p.th} °C`, 'Température du panneau', p.th, '°C'),
        prix: tok(`${p.prix} €`, 'Prix du panneau', p.prix, '€'),
        Uo: tok(`${p.U + 6} V`, 'Tension à vide du panneau (sans récepteur)', p.U + 6, 'V'),
      };
      const debut = ['Un panneau photovoltaïque de surface ', T('S'), ' est éclairé avec une puissance de ', T('E'), '. Il fournit à un récepteur une tension ', T('U'), ' et une intensité ', T('I'), '. Sa température est de ', T('th'), ' et il a coûté ', T('prix'), '. '];
      const raisons = { th: 'La température n’intervient pas dans le calcul : le rendement est un rapport de puissances.', prix: 'Le prix n’a aucun lien avec les grandeurs physiques du panneau.' };
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'Quelle est la puissance lumineuse reçue par le panneau ?'], utiles: ['S', 'E'], raisons: { ...raisons, U: 'La tension concerne la puissance électrique fournie, pas la lumière reçue.', I: 'L’intensité concerne la puissance électrique fournie, pas la lumière reçue.' },
        cherche: { bonne: 'La puissance lumineuse reçue par le panneau (en W)', faux: ['La puissance électrique fournie par le panneau (en W)', 'Le rendement du panneau (en %)', 'L’énergie reçue en une heure (en kWh)'] },
        manque: null, solution: { txt: 'P_reçue = éclairement × surface', val: p.E * p.S, u: 'W' } };
      return { tokens, derivees: [],
        texte: [...debut, 'À vide, sa tension est de ', T('Uo'), '. Quel est le rendement du panneau ?'], utiles: ['S', 'E', 'U', 'I'], raisons: { ...raisons, Uo: 'La tension à vide n’est pas celle du fonctionnement avec le récepteur : la puissance électrique fournie se calcule avec la tension et l’intensité en fonctionnement.' },
        cherche: { bonne: 'Le rendement η du panneau (en %)', faux: ['La puissance électrique fournie par le panneau (en W)', 'La puissance lumineuse reçue par le panneau (en W)', 'Les pertes sous forme de chaleur (en W)'] },
        manque: null, solution: { txt: 'η = frac(P_él|P_reçue) = frac(U × I|éclairement × surface)', val: 100 * p.U * p.I / (p.E * p.S), u: '%' } };
    },
  },
  {
    id: 'ter-sapp-bilan', schema: () => ({ type: 'soleilTerre' }), domaine: DOM_TRANSFERTS, titre: 'La Terre sans atmosphère', noms: ['Puissance solaire absorbée par mètre carré', 'Température d’équilibre'],
    gen: () => ({ A: tire([0.29, 0.30, 0.31, 0.35]), S0: tire([1361, 1360, 1370]), R: 6371, d: 150 }),
    build: (p, q) => {
      const tokens = {
        S0: tok(`${p.S0} W·m⁻²`, 'Puissance solaire reçue par mètre carré face au Soleil', p.S0, 'W·m⁻²'),
        A: tok(`${nb(p.A, 2)}`, 'Albédo de la Terre (fraction du rayonnement réfléchie)', p.A, ''),
        sig: tok('5,67×10⁻⁸ W·m⁻²·K⁻⁴', 'Constante de Stefan-Boltzmann', 5.67e-8, 'W·m⁻²·K⁻⁴'),
        R: tok(`${p.R} km`, 'Rayon de la Terre', p.R, 'km'),
        d: tok(`${p.d} millions de km`, 'Distance Terre-Soleil', p.d, 'millions de km'),
      };
      const debut = ['La Terre sans atmosphère (rayon ', T('R'), ') est à ', T('d'), ' du Soleil et reçoit ', T('S0'), ' face au Soleil ; elle en réfléchit une fraction ', T('A'), ' (albédo). Elle émet σ·T⁴ par m², avec σ = ', T('sig'), '. À l’équilibre, puissance absorbée = puissance émise. '];
      const rr = 'Le rayon n’intervient pas : il se simplifie entre la surface qui intercepte le rayonnement (π R²) et la surface qui émet (4 π R²).';
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'Quelle puissance solaire la Terre absorbe-t-elle par mètre carré de surface ?'], utiles: ['S0', 'A'],
        raisons: { sig: 'La constante de Stefan-Boltzmann sert à calculer la puissance émise, pas celle qui est absorbée.', R: rr, d: 'La distance est déjà prise en compte dans la valeur donnée de la puissance reçue par mètre carré.' },
        cherche: { bonne: 'La puissance solaire absorbée par mètre carré de surface terrestre (en W·m⁻²)', faux: ['La puissance solaire réfléchie par mètre carré (en W·m⁻²)', 'La température d’équilibre de la Terre (en K)', 'La puissance totale absorbée par la Terre (en W)'] },
        manque: null, solution: { txt: 'P_abs = frac((1 − A) × S₀|4) (disque de surface π R² éclairé, sphère de surface 4 π R²)', val: (1 - p.A) * p.S0 / 4, u: 'W·m⁻²' } };
      const T4 = (1 - p.A) * p.S0 / 4 / 5.67e-8;
      return { tokens, derivees: [],
        texte: [...debut, 'Quelle est la température d’équilibre de la Terre ?'], utiles: ['S0', 'A', 'sig'], raisons: { R: rr, d: 'La distance est déjà prise en compte dans la valeur donnée de la puissance reçue par mètre carré.' },
        cherche: { bonne: 'La température d’équilibre de la Terre (en K)', faux: ['La puissance solaire absorbée par mètre carré (en W·m⁻²)', 'La puissance solaire réfléchie par mètre carré (en W·m⁻²)', 'La puissance émise par la Terre entière (en W)'] },
        manque: null, solution: { txt: 'σ × T⁴ = frac((1 − A) × S₀|4), donc T = ⁴√[frac((1 − A) × S₀|4σ)]', val: Math.pow(T4, 0.25), u: 'K' } };
    },
  },
  {
    id: 'cel-sapp-seuil', schema: () => ({ type: 'lampeFiltre', observateur: false, lampe: 'lampe', filtre: 'cellule', couleurLampe: '#fde047', couleurFiltre: '#93c5fd' }), domaine: DOM_PHOTONS, titre: 'Une cellule éclairée par une lampe', noms: ['Énergie d’un photon de la lampe', 'Longueur d’onde maximale absorbée'],
    gen: () => ({ gap: tire([1.12, 1.12, 1.4, 1.5]), L: tire([450, 520, 600, 650]), P: tire([20, 40, 60]), S: tire([0.010, 0.015, 0.020]) }),
    build: (p, q) => {
      const tokens = {
        gap: tok(`${nb(p.gap, 2)} eV`, 'Énergie seuil du semi-conducteur de la cellule', p.gap, 'eV'),
        L: tok(`${p.L} nm`, 'Longueur d’onde de la lumière de la lampe', p.L, 'nm'),
        h: tok('6,63×10⁻³⁴ J·s', 'Constante de Planck', 6.63e-34, 'J·s'),
        c: tok('3,00×10⁸ m·s⁻¹', 'Célérité de la lumière', 3.00e8, 'm·s⁻¹'),
        ev: tok('1,60×10⁻¹⁹ J', 'Valeur d’un électronvolt en joules', 1.60e-19, 'J'),
        P: tok(`${p.P} W`, 'Puissance électrique consommée par la lampe', p.P, 'W'),
        S: tok(`${nb(p.S, 3)} m²`, 'Surface de la cellule', p.S, 'm²'),
      };
      const debut = ['Une cellule photovoltaïque de surface ', T('S'), ' a pour énergie seuil ', T('gap'), '. Elle est éclairée par une lampe de puissance électrique ', T('P'), ' qui émet à la longueur d’onde ', T('L'), '. Données : h = ', T('h'), ' ; c = ', T('c'), ' ; 1 eV = ', T('ev'), '. '];
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'Quelle est l’énergie d’un photon de cette lumière, en joules ?'], utiles: ['L', 'h', 'c'],
        raisons: { gap: 'L’énergie seuil sert à savoir si le photon est absorbé, pas à calculer son énergie.', ev: 'Le facteur de conversion ne servirait que pour exprimer l’énergie en eV ; ici elle est demandée en joules.', P: 'La puissance consommée par la lampe n’intervient pas dans l’énergie d’un seul photon.', S: 'La surface de la cellule n’intervient pas dans l’énergie d’un seul photon.' },
        cherche: { bonne: 'L’énergie d’un photon de la lumière de la lampe (en J)', faux: ['L’énergie seuil de la cellule (en J)', 'La puissance lumineuse reçue par la cellule (en W)', 'Le nombre de photons reçus par seconde'] },
        manque: null, solution: { txt: 'E_ph = frac(h × c|λ) (λ en mètres)', val: 6.63e-34 * 3.00e8 / (p.L * 1e-9), u: 'J' } };
      return { tokens, derivees: [],
        texte: [...debut, 'Quelle est la plus grande longueur d’onde que la cellule peut absorber, en nanomètres ?'], utiles: ['gap', 'ev', 'h', 'c'],
        raisons: { L: 'La longueur d’onde de la lampe ne sert pas à trouver la limite de la cellule.', P: 'La puissance de la lampe n’intervient pas dans la longueur d’onde maximale.', S: 'La surface de la cellule n’intervient pas dans la longueur d’onde maximale.' },
        cherche: { bonne: 'La longueur d’onde maximale absorbée par la cellule (en nm)', faux: ['La longueur d’onde de la lumière de la lampe (en nm)', 'L’énergie d’un photon de la lampe (en eV)', 'La puissance reçue par la cellule (en W)'] },
        manque: null, solution: { txt: 'λ_max = frac(h × c|E_seuil) (en joules)', val: 6.63e-34 * 3.00e8 / (p.gap * 1.60e-19) * 1e9, u: 'nm' } };
    },
  },
  {
    id: 'phe-sapp-photon', domaine: DOM_PHOTONS, titre: 'Une plaque métallique éclairée', noms: ['Énergie d’un photon', 'Énergie cinétique maximale des électrons'],
    gen: () => { const [metal, W, lam] = tire([['calcium', 2.9, 250], ['calcium', 2.9, 300], ['calcium', 2.9, 320], ['zinc', 4.3, 200], ['zinc', 4.3, 220], ['zinc', 4.3, 240]]); return { metal, W, lam, S: tire([4, 6, 10]), P: tire([20, 50, 100]) }; },
    build: (p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'),
        W: tok(`${nb(p.W, 1)} eV`, 'Travail d’extraction du métal', p.W, 'eV'),
        h: tok('6,63×10⁻³⁴ J·s', 'Constante de Planck', 6.63e-34, 'J·s'),
        c: tok('3,00×10⁸ m·s⁻¹', 'Célérité de la lumière dans le vide', 3.00e8, 'm·s⁻¹'),
        e: tok('1,60×10⁻¹⁹ J', 'Valeur d’un électronvolt', 1.60e-19, 'J'),
        S: tok(`${p.S} cm²`, 'Surface éclairée de la plaque', p.S, 'cm²'),
        P: tok(`${p.P} mW`, 'Puissance de la lampe', p.P, 'mW'),
      };
      const E = 6.63e-34 * 3.00e8 / (p.lam * 1e-9) / 1.60e-19;
      const debut = ['Une plaque de ', p.metal, ' (travail d’extraction ', T('W'), ') reçoit, sur ', T('S'), ', la lumière d’une lampe de ', T('P'), ' qui émet à la longueur d’onde ', T('lam'), '. Données : h = ', T('h'), ' ; c = ', T('c'), ' ; 1 eV = ', T('e'), '. '];
      const rs = { S: 'La surface éclairée ne change ni l’énergie d’un photon ni celle des électrons éjectés : elle ne sert pas dans ce calcul.', P: 'La puissance de la lampe fixe le nombre de photons par seconde, pas l’énergie de chacun.' };
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'Quelle est l’énergie d’un photon de cette lumière ?'], utiles: ['lam', 'h', 'c', 'e'], raisons: { ...rs, W: 'Le travail d’extraction sert à calculer l’énergie cinétique des électrons, pas l’énergie du photon.' },
        cherche: { bonne: 'L’énergie d’un photon de cette lumière (en eV)', faux: ['L’énergie cinétique maximale des électrons éjectés (en eV)', 'Le nombre de photons envoyés par seconde', 'La fréquence seuil du métal (en Hz)'] },
        manque: null, solution: { txt: 'E = frac(h × c|λ), puis conversion en eV (division par 1,60×10⁻¹⁹ J)', val: E, u: 'eV' } };
      return { tokens, derivees: [],
        texte: [...debut, 'Quelle est l’énergie cinétique maximale des électrons éjectés ?'], utiles: ['lam', 'h', 'c', 'e', 'W'], raisons: rs,
        cherche: { bonne: 'L’énergie cinétique maximale des électrons éjectés (en eV)', faux: ['L’énergie d’un photon de cette lumière (en eV)', 'La fréquence seuil du métal (en Hz)', 'Le nombre d’électrons éjectés par seconde'] },
        manque: null, solution: { txt: 'E_c,max = h ν − W, avec h ν = frac(h × c|λ) (en eV)', val: E - p.W, u: 'eV' } };
    },
  },
];
