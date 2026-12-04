// Exercices ANA (prévoir sans calculer) et VAL (ça paraît plausible ?) ajoutés aux chapitres de première générale « Ondes mécaniques », « Couleurs »,
// « Image donnée par une lentille mince », « Modèles de la lumière » et « Mesure et incertitudes » (lot 2 : un exercice par capacité exigible qui n'en avait pas).
// Branchés dans AtelierAnalyserBanque.js (PREVOIR) et AtelierValiderBanque.js (PLAUSIBLES). Chaque exercice répond à une capacité du programme de première spécialité.
const D_CEL = 'Ondes mécaniques : célérité et retard';
const D_PER = 'Ondes mécaniques périodiques';
const D_COUL = 'Couleurs : synthèses additive et soustractive, couleur des objets';
const D_LEN = 'Lentille mince';
const D_PHOT = 'Domaines spectraux et énergie d’un photon';
const D_NIV = 'Niveaux d’énergie : absorption, émission et spectres de raies';
const D_MES = 'Mesure et incertitudes (1G)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const ONDES1G_ANA = [
  // Ondes mécaniques : propagation d'une perturbation sans transport de matière
  // Ondes mécaniques : retard et localisation d'une source
  { id: 'ond1g-celerite-localiser-egale', domaine: D_CEL, titre: 'Deux capteurs, aucun retard',
    enonce: 'Deux capteurs A et B sont posés sur un sol plat, à 200 m l’un de l’autre. Une secousse naît en un point S du sol et se propage avec la même célérité dans toutes les directions. Les deux capteurs enregistrent son arrivée exactement au même instant.',
    q: 'Que peut-on en déduire sur la position de la source S ?', options: [
      V('S est à la même distance de A et de B', 'Même célérité et même durée de propagation jusqu’à chaque capteur : les deux distances parcourues sont égales.'),
      F('S est très proche de l’un des deux capteurs', 'Si S était plus près de A que de B, la secousse arriverait en A avant d’arriver en B : il y aurait un retard entre les capteurs.'),
      F('S est forcément au milieu du segment AB', 'Être à égale distance de A et de B ne place pas S sur le segment : d’autres positions de S donnent aussi un retard nul.'),
      F('on ne peut rien dire sans connaître la célérité', 'La valeur de c n’est pas nécessaire : seule compte l’égalité des durées de propagation, à célérité identique.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('d = c × Δt : même c et même Δt jusqu’à A et jusqu’à B donnent la même distance', 'Une durée de propagation égale, à la même célérité, correspond à une distance parcourue égale.'),
      F('un retard nul signifie que l’onde est arrivée à l’instant où elle a été émise', 'L’onde met toujours un certain temps à se propager : un retard nul entre A et B n’est pas une durée de propagation nulle.'),
      F('les deux capteurs sont à 200 m l’un de l’autre, donc S est à 100 m de chacun', 'La distance AB ne fixe pas la position de S : seule l’égalité des distances SA et SB est établie.'),
    ] } },
  // Ondes périodiques : périodicités spatiale et temporelle
  { id: 'ond1g-periode-spatiale-temporelle', domaine: D_PER, titre: 'Une photographie et un enregistrement',
    schema: { type: 'onde', cas: 'photo-enregistrement' },
    enonce: 'Une onde sinusoïdale se propage le long d’une corde. On dispose de deux documents : une photographie de la corde prise à un instant donné (l’élongation y en fonction de la position x), et l’enregistrement du mouvement d’un seul point de la corde (y en fonction du temps t).', q: 'Que lit-on directement sur chacun des deux documents ?', options: [
      V('photographie : la longueur d’onde ; enregistrement : la période', 'La photographie donne la répétition dans l’espace (distance entre deux crêtes voisines) ; l’enregistrement donne la répétition dans le temps (durée d’une oscillation).'),
      F('photographie : la période de l’onde ; enregistrement : sa longueur d’onde', 'Les deux grandeurs sont échangées : regardez ce que représente l’axe horizontal de chaque document.'),
      F('les deux documents donnent directement la période', 'Un des deux documents est pris à un seul instant : on n’y lit pas de durée.'),
      F('les deux documents donnent directement la longueur d’onde', 'Un des deux documents concerne un seul point de la corde : on n’y lit pas de distance.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la photographie fige le temps (axe des positions) ; l’enregistrement fixe le point (axe des temps)', 'Un axe de positions donne des distances, un axe de temps donne des durées.'),
      F('la longueur d’onde est une durée et la période est une distance', 'Une longueur d’onde est une distance (en mètres) et une période est une durée (en secondes).'),
      F('un seul document suffit pour lire à la fois la période et la longueur d’onde', 'Chaque document ne montre qu’une des deux périodicités : celle dans l’espace ou celle dans le temps.'),
    ] } },
  { id: 'ond1g-periode-lecture-lambda', domaine: D_PER, titre: 'Lire la longueur d’onde sur une photographie',
    schema: { type: 'onde', cas: 'cretes', n: 4 },
    enonce: 'Sur la photographie d’une corde parcourue par une onde sinusoïdale, on repère quatre crêtes consécutives. On mesure, à la règle, la distance entre la première crête et la quatrième : 90 cm.',
    q: 'Quelle est la longueur d’onde λ de l’onde ?', options: [
      V('30 cm', 'Deux crêtes voisines sont séparées de λ : entre la première et la quatrième crête, il y a trois intervalles égaux, soit frac(90 cm|3) = 30 cm chacun.'),
      F('22,5 cm', 'On a partagé 90 cm entre quatre parts : or les crêtes ne délimitent pas autant d’intervalles qu’elles sont nombreuses.'),
      F('90 cm', 'On a pris la distance mesurée pour une seule longueur d’onde : elle en contient plusieurs.'),
      F('360 cm', 'La distance mesurée contient plusieurs λ : elle est donc plus grande que λ, et non plus petite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('quatre crêtes consécutives délimitent 3 intervalles, chacun égal à λ', 'λ = frac(90 cm|3) : on divise par le nombre d’intervalles entre les crêtes.'),
      F('λ est la distance entre la première et la dernière crête repérées', 'λ est la distance entre deux crêtes voisines seulement, pas entre la première et la dernière.'),
      F('il faut diviser la distance par le nombre de crêtes, ici 4', 'Le nombre d’intervalles entre n crêtes consécutives est n − 1, pas n.'),
    ] } },
  // Couleurs : couleur blanche, complémentaires, trichromie, choix du modèle
  { id: 'coul1g-ana-complementaires', domaine: D_COUL, titre: 'On ajoute une lampe bleue à une lampe jaune',
    enonce: 'Dans une pièce sans autre lumière, une lampe jaune (qui envoie du rouge et du vert) éclaire un point d’un écran blanc. On ajoute une lampe bleue sur le même point.', q: 'Quelle couleur observe-t-on maintenant au point éclairé par les deux lampes ?', options: [
      V('blanche : les trois radiations sont présentes', 'Les lumières s’ajoutent : rouge + vert + bleu donne du blanc. Le jaune et le bleu sont deux couleurs complémentaires.'),
      F('verte : comme un mélange de peintures', 'C’est le raisonnement des peintures (synthèse soustractive). Des lampes émettent de la lumière : les radiations s’ajoutent, rien n’est absorbé.'),
      F('noire : les deux lumières s’annulent', 'Des lumières ne s’éteignent pas entre elles : elles s’ajoutent, et le point est plus lumineux qu’avec une seule lampe.'),
      F('jaune : le bleu est trop faible pour compter', 'Le bleu stimule les cônes sensibles au bleu : avec le rouge et le vert déjà présents, l’œil perçoit du blanc.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('des lumières s’ajoutent : les trois radiations sont alors présentes ensemble', 'La lampe bleue apporte la radiation qui manquait au jaune pour avoir rouge, vert et bleu : le point paraît blanc.'),
      F('des lumières se mélangent comme des peintures : le bleu et le jaune donnent du vert', 'Le mélange de peintures obéit à la synthèse soustractive ; des lampes, elles, additionnent leurs radiations.'),
      F('une lumière plus faible est toujours masquée par la plus forte', 'Les cônes de l’œil réagissent à chaque radiation présente : le bleu, même plus faible, est perçu.'),
    ] } },
  { id: 'coul1g-ana-trichromie-ecran', domaine: D_COUL, titre: 'Un morceau d’écran qui passe du blanc au jaune',
    enonce: 'L’écran d’un téléphone est formé de minuscules points lumineux rouges, verts et bleus, qui s’allument séparément. Un morceau de l’écran, tout allumé, paraît blanc de loin. On change son affichage pour qu’il paraisse jaune.', q: 'Que fait-on aux points lumineux de ce morceau ?', options: [
      V('on éteint les points bleus, les rouges et les verts restent allumés', 'Le jaune est perçu quand les cônes sensibles au rouge et au vert sont stimulés, mais pas ceux du bleu : l’œil additionne les lumières des points voisins.'),
      F('on garde les trois allumés, mais plus lumineux', 'Rouge + vert + bleu donnent du blanc, quelle que soit l’intensité : on aurait un blanc plus brillant.'),
      F('on éteint les rouges et les verts, les bleus restent allumés', 'Les points bleus seuls donneraient du bleu. Le jaune est complémentaire du bleu : l’un avec l’autre, ils donnent du blanc.'),
      F('on éteint les rouges, les verts et les bleus restent allumés', 'Vert + bleu donnent du cyan, pas du jaune : il faut garder le rouge et le vert.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le jaune est la sensation produite par le rouge et le vert ensemble, sans bleu', 'Le rouge et le vert stimulent les cônes correspondants ; le bleu absent ne stimule pas les cônes bleus.'),
      F('le jaune est complémentaire du bleu : il faut donc allumer davantage les bleus', 'Complémentaires veut dire que leur somme donne du blanc : allumer des bleus avec du jaune redonnerait du blanc.'),
      F('l’écran contient des points jaunes qu’il suffit d’allumer', 'L’écran n’a que des points rouges, verts et bleus : le jaune est une sensation produite par le rouge et le vert ensemble.'),
    ] } },
  { id: 'lum1-grandissement-image-reelle', domaine: D_LEN, titre: 'On rapproche l’objet : l’image se redresse-t-elle ?',
    enonce: 'Une lentille convergente donne sur un écran l’image nette d’un objet réel AB (grandissement γ = frac(OA′|OA)). On rapproche l’objet de la lentille, en le gardant au-delà du foyer, et on déplace l’écran pour garder une image nette.',
    q: 'Pendant ce déplacement, le signe de γ…', options: [
      V('reste négatif : l’image reste renversée (et devient plus grande)', 'Tant que l’image se forme sur un écran, OA′ > 0 et OA < 0 : γ = frac(OA′|OA) reste négatif. Seule la taille de l’image change.'),
      F('devient positif : en se rapprochant, l’objet donne une image droite', 'Une image droite est virtuelle pour une lentille convergente : on ne pourrait plus la recueillir sur l’écran.'),
      F('change de signe quand l’objet passe à 2f′', 'À 2f′, c’est la taille de l’image qui devient égale à celle de l’objet (|γ| = 1), pas son sens.'),
      F('devient nul quand l’image est la plus grande', 'γ = 0 voudrait dire que l’image a une taille nulle : une image nette sur écran n’a jamais cette valeur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('tant que l’image se forme sur un écran, elle est réelle (OA′ > 0) alors que OA < 0 : le quotient est négatif', 'Le signe de γ ne dépend que des signes de OA et de OA′ : il ne change pas tant que l’image reste réelle.'),
      F('une image plus grande que l’objet est forcément droite', 'La taille et le sens sont deux choses distinctes : une image réelle peut être agrandie et renversée (projecteur).'),
      F('le signe de γ dépend seulement de la distance focale de la lentille', 'Le signe dépend de la nature de l’image (réelle ou virtuelle), qui dépend de la position de l’objet par rapport au foyer.'),
    ] } },
  // Lentille mince : mise au point et estimation de la distance focale
  { id: 'lum1-mise-au-point', domaine: D_LEN, titre: 'Mise au point : objet rapproché de la lentille',
    schema: { type: 'optique', cas: 'conjugaison', d: 20, f: 10, apres: { reponse: true } },
    enonce: 'Une lentille convergente de distance focale f′ = 10 cm donne, sur un écran, l’image nette d’un objet placé à 30 cm devant elle : l’écran est à 15 cm derrière la lentille. On rapproche l’objet à 20 cm de la lentille, sans toucher à celle-ci.',
    q: 'Que faut-il faire pour retrouver une image nette sur l’écran ?', options: [
      V('éloigner l’écran : l’image se forme à 20 cm de la lentille', '1/OA′ = 1/f′ + 1/OA = 1/10 − 1/20 = 1/20, donc OA′ = +20 cm, plus grand que les 15 cm initiaux.'),
      F('rapprocher l’écran : l’image se forme à 10 cm de la lentille', 'Le sens est inversé : quand l’objet se rapproche, l’image s’éloigne de la lentille. 10 cm est la distance focale, pas la position de l’image.'),
      F('laisser l’écran à sa place : l’image reste nette à 15 cm', 'La position de l’image dépend de celle de l’objet : si OA change, OA′ change aussi.'),
      F('éloigner l’écran jusqu’à 30 cm : l’image se forme à 30 cm', 'Cette valeur correspond à un objet placé à 15 cm de la lentille, pas à 20 cm.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus l’objet se rapproche du foyer, plus son image s’éloigne de la lentille', 'Quand OA diminue en valeur absolue, 1/OA′ = 1/f′ + 1/OA diminue : OA′ augmente.'),
      F('l’image se forme toujours à la même distance de la lentille, qui ne dépend que de f′', 'Seul un objet très éloigné donne une image à la distance f′ ; sinon la position de l’image dépend de celle de l’objet.'),
      F('quand l’objet se rapproche de la lentille, l’image se rapproche aussi', 'Rapprocher l’objet ne rapproche pas l’image : au-delà du foyer, l’image s’éloigne quand l’objet se rapproche.'),
    ] } },
  // Modèles de la lumière : domaines spectraux et spectres de raies
  { id: 'phot1g-ana-ordre-domaines', domaine: D_PHOT, titre: 'Radio FM, wifi, lumière bleue et rayons X',
    enonce: 'Sur une échelle de fréquences croissantes, les domaines se succèdent ainsi : ondes radio, micro-ondes, infrarouge, visible, ultraviolet, rayons X. On compare quatre ondes : la radio FM, le wifi (micro-ondes), la lumière bleue et les rayons X d’une radiographie.',
    q: 'Laquelle a la plus grande longueur d’onde, et laquelle la plus petite ?', options: [
      V('la radio FM la plus grande, les rayons X la plus petite', 'λ = frac(c|ν) diminue quand la fréquence augmente : l’onde de plus basse fréquence (radio FM) a la plus grande λ, celle de plus haute fréquence (rayons X) la plus petite.'),
      F('les rayons X la plus grande, la radio FM la plus petite', 'C’est l’inverse : une fréquence plus élevée correspond à une longueur d’onde plus petite, puisque λ = frac(c|ν).'),
      F('le wifi la plus grande, la lumière bleue la plus petite', 'Le wifi a une fréquence plus élevée que la radio FM, donc une longueur d’onde plus petite ; et les rayons X ont une λ plus petite que la lumière bleue.'),
      F('la lumière bleue la plus grande, les rayons X la plus petite', 'La lumière bleue a une fréquence bien plus élevée que la radio FM et le wifi : sa longueur d’onde est donc plus petite que les leurs.'),
    ] },
  { id: 'niv1g-ana-lampe-raies', domaine: D_NIV, titre: 'Une lampe à incandescence et une lampe au sodium',
    enonce: 'À travers un réseau, on observe le spectre de deux lampes : une lampe à incandescence, qui donne un spectre continu (toutes les couleurs, sans interruption), et une lampe à vapeur de sodium (gaz de sodium sous faible pression), qui ne donne que quelques raies colorées.',
    q: 'Comment expliquer que le gaz de sodium n’émette que des longueurs d’onde bien précises ?', options: [
      V('l’énergie d’un atome est quantifiée : seuls certains ΔE existent', 'Les atomes isolés du gaz n’ont que certains niveaux d’énergie : un photon émis a l’énergie d’un écart ΔE entre deux niveaux, donc une longueur d’onde λ = frac(h·c|ΔE) bien précise.'),
      F('le gaz est moins chaud que le filament de la lampe à incandescence', 'La température joue sur la brillance des raies, pas sur leur nombre : même très chaud, un gaz d’atomes isolés n’émet que des raies.'),
      F('le gaz émet toutes les couleurs, mais l’œil n’en perçoit que quelques-unes', 'Le réseau sépare toutes les longueurs d’onde émises : les couleurs absentes du spectre ne sont pas émises par le gaz.'),
      F('tous les photons émis ont la même énergie, quels que soient les niveaux', 'On observe plusieurs raies : les photons n’ont pas tous la même énergie, mais seulement des énergies égales aux écarts entre niveaux.'),
    ] },
  // Mesure et incertitudes : histogramme, écriture du résultat
];

// ───────────── VAL : ça paraît plausible ? ─────────────
export const ONDES1G_VAL = [
  P({ id: 'ond1g-celerite-val-localiser', domaine: D_CEL, niveau: 2, titre: 'Distance d’un séisme à partir de deux stations', plausible: false,
    enonce: 'Un séisme, la station A et la station B sont alignés dans cet ordre, avec AB = 12 km. La station B enregistre l’onde 2,4 s après la station A. La célérité est c = 5,0 km/s. Un élève écrit : « c × Δt = 5,0 × 2,4 = 12 km, donc le séisme s’est produit à 12 km de la station A ».',
    reperes: [['Ondes P dans la croûte', 'environ 6 km/s']],
    estimation: { q: 'Les deux stations enregistrent l’onde à 2,4 s d’écart. Que représente cette durée de 2,4 s ?', aide: 'Relisez ce que mesure chacune des deux stations : un instant d’arrivée, pas un instant de départ.', conclusion: 'Cette durée est celle que l’onde met pour aller de A à B : l’élève l’a utilisée comme durée depuis le séisme, son raisonnement n’est pas plausible.', options: [
      V('la durée de propagation de l’onde de la station A à la station B', 'Les deux enregistrements sont décalés de la durée que l’onde met pour aller de A à B.'),
      F('la durée de propagation de l’onde du séisme à la station A', 'La station A enregistre déjà l’onde un certain temps après le séisme : ce temps-là n’est pas connu ici.'),
      F('la durée de propagation de l’onde du séisme à la station B', 'Ce serait la durée depuis le séisme jusqu’à B, qui est plus grande que 2,4 s puisque B est plus loin.'),
    ] },
    ver: 'Le produit c × Δt = 12 km est bien la distance AB entre les deux stations : le retard est la durée de propagation de A à B. Il ne dit rien sur la distance du séisme à A : il faudrait la durée écoulée depuis le séisme, ou une troisième station.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('il a pris le retard entre les stations pour la durée depuis le séisme', 'Le retard Δt = 2,4 s est la durée de A à B : c × Δt donne la distance AB (12 km), et non la distance du séisme à A.'),
      F('il a utilisé une mauvaise relation : il fallait diviser la célérité par Δt', 'La relation d = c × Δt est bonne ; l’erreur porte sur le sens donné à Δt, pas sur la formule.'),
      F('il a oublié l’aller-retour de l’onde entre les deux stations', 'Les stations enregistrent l’onde à l’aller seulement : il n’y a pas d’aller-retour, donc pas de facteur 2 à ajouter.'),
    ] }),
  P({ id: 'ond1g-periode-val-celerite-ok', domaine: D_PER, niveau: 1, titre: 'Célérité d’une onde sur une corde : le bon calcul', plausible: true,
    enonce: 'Sur une photo de corde, on lit λ = 20 cm. Sur l’enregistrement d’un point, on lit T = 0,40 s. Un élève calcule c = frac(λ|T) = frac(0,20 m|0,40 s) = 0,50 m/s.',
    reperes: [['Voiture sur autoroute', 'environ 30 m/s (110 km/h)'], ['Son dans l’air', 'environ 340 m/s']],
    estimation: { q: 'Avec λ = 20 cm et T = 0,40 s, quelle célérité attend-on, à peu près ?', aide: 'Pendant une période, l’onde avance d’une longueur d’onde.', options: [
      V('de l’ordre de 50 cm/s, soit 0,5 m/s', '20 cm en 0,40 s, c’est environ 50 cm chaque seconde.'),
      F('de l’ordre de 50 m/s', 'Cela reviendrait à confondre les centimètres et les mètres : un facteur 100.'),
      F('de l’ordre de 8 cm/s', 'On a multiplié 20 cm par 0,40 s : une célérité est une distance divisée par une durée.'),
    ] },
    ver: 'λ = 20 cm = 0,20 m : le quotient frac(0,20|0,40) = 0,50 m/s est bien exprimé en m/s, avec un ordre de grandeur réaliste pour une corde secouée à la main. Le résultat est plausible.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : λ est converti en mètres et 0,50 m/s est réaliste', 'La relation est bien utilisée, avec des unités cohérentes, et l’ordre de grandeur est celui d’une corde peu tendue.'),
      F('Pas cohérent : une célérité aussi faible n’existe pas, il faut 340 m/s', '340 m/s est la célérité du son dans l’air, pas celle d’une onde sur une corde peu tendue : la célérité dépend du milieu.'),
      F('Pas cohérent : il fallait diviser T par λ au lieu de diviser λ par T', 'Une célérité est une distance divisée par une durée, donc frac(λ|T) ; frac(T|λ) serait en s/m.'),
    ] }),
  P({ id: 'coul1g-val-complementaires', domaine: D_COUL, niveau: 1, titre: 'Rouge et vert, couleurs complémentaires ?', plausible: false,
    enonce: 'Un élève éclaire un écran blanc, dans le noir, avec une lampe rouge et une lampe verte. Il affirme : « Le rouge et le vert sont des couleurs complémentaires : dans la zone commune, on voit du blanc. »',
    reperes: [['Lumière blanche', 'rouge + vert + bleu'], ['Un écran de téléphone', 'trois sortes de points lumineux : rouges, verts et bleus']],
    estimation: { q: 'Un disque de lumière rouge et un disque de lumière verte se superposent sur un écran blanc, dans le noir. Combien de radiations (rouge, vert, bleu) sont présentes dans la zone commune ?', aide: 'Une lampe rouge n’envoie que du rouge, une lampe verte que du vert.', conclusion: 'Il manque le bleu : la zone commune n’est pas blanche, donc le rouge et le vert ne sont pas complémentaires. L’affirmation n’est pas plausible.', options: [
      V('deux : le rouge et le vert, le bleu manque', 'Les lumières s’ajoutent, mais aucune lampe n’envoie de bleu : la zone commune ne contient que du rouge et du vert.'),
      F('trois : donc du blanc', 'Il faudrait une source de bleu pour avoir les trois radiations : ni la lampe rouge ni la lampe verte n’en envoie.'),
      F('une seule : les deux lumières se gênent', 'Des lumières ne se retirent pas : elles s’ajoutent. Les deux radiations sont présentes.'),
    ] },
    ver: 'Rouge + vert donnent du jaune : il manque le bleu pour obtenir du blanc. La complémentaire du rouge est le cyan (vert + bleu), celle du vert est le magenta (rouge + bleu), celle du bleu est le jaune (rouge + vert).',
    q2: 'Quelle erreur explique le mieux cette affirmation ?',
    options: [
      V('il prend deux lumières primaires pour des complémentaires', 'Le rouge et le vert sont deux des trois radiations de base ; deux couleurs complémentaires, elles, apportent à elles deux les trois radiations.'),
      F('il applique à des lampes le modèle des peintures qui absorbent', 'Avec des peintures, rouge et vert donneraient un marron, pas du blanc : son erreur est un mauvais choix de couleurs complémentaires.'),
      F('il oublie que le rouge et le vert se compensent comme des opposés', 'Des lumières ne se compensent pas : elles s’ajoutent. Rouge + vert ne retire rien et donne du jaune.'),
    ] }),
  P({ id: 'coul1g-val-complementaires-ok', domaine: D_COUL, niveau: 1, titre: 'Rouge et cyan, couleurs complémentaires ?', plausible: true,
    enonce: 'Un élève éclaire un écran blanc, dans le noir, avec une lampe rouge et une lampe cyan. Il affirme : « Le cyan est la couleur complémentaire du rouge : dans la zone commune, on voit du blanc. »',
    reperes: [['Lumière blanche', 'rouge + vert + bleu'], ['Un écran de téléphone', 'trois sortes de points lumineux : rouges, verts et bleus']],
    estimation: { q: 'Un disque de lumière rouge et un disque de lumière cyan (qui envoie du vert et du bleu) se superposent sur un écran blanc. Combien de radiations sont présentes dans la zone commune ?', aide: 'Comptez les radiations apportées par chaque lampe, sans compter deux fois la même.', conclusion: 'Les trois radiations sont présentes : la zone commune est blanche, et le rouge et le cyan sont complémentaires. L’affirmation est plausible.', options: [
      V('trois : le rouge, le vert et le bleu', 'La lampe rouge apporte le rouge, la lampe cyan le vert et le bleu : à elles deux, elles apportent les trois radiations.'),
      F('deux seulement : le rouge et le cyan se gênent', 'Des lumières s’ajoutent sans se retirer : toutes les radiations émises sont présentes.'),
      F('une seule : celle de la lampe la plus puissante', 'Une lumière plus forte ne masque pas l’autre : les radiations de chaque lampe sont présentes.'),
    ] },
    ver: 'Le cyan apporte le vert et le bleu, le rouge apporte le rouge : les trois radiations sont présentes et la zone commune paraît blanche. Le cyan et le rouge sont des couleurs complémentaires.',
    q2: 'Quel jugement est correct ?',
    options: [
      V('cohérent : à eux deux, le rouge et le cyan apportent les trois radiations', 'Rouge + (vert + bleu) = les trois radiations : la somme des lumières donne du blanc.'),
      F('pas cohérent : le cyan contient du rouge, il ne peut pas compléter le rouge', 'Le cyan est formé de vert et de bleu : il ne contient pas de rouge, c’est pourquoi il complète le rouge.'),
      F('pas cohérent : deux lampes superposées donnent toujours du jaune', 'Le jaune vient seulement du rouge et du vert. La couleur obtenue dépend des radiations ajoutées.'),
    ] }),
  P({ id: 'lum1-val-focale-estimee', domaine: D_LEN, niveau: 1, titre: 'Distance focale estimée avec un lampadaire', plausible: false,
    enonce: 'Pour estimer la distance focale d’une lentille convergente, un élève forme sur un écran l’image nette d’un lampadaire situé à 80 m. L’écran est à 12 cm de la lentille. Il écrit : « f′ = 80 m, la distance du lampadaire à la lentille ».',
    reperes: [['Lentille de banc d’optique', 'f′ de quelques centimètres à quelques dizaines de centimètres'], ['Objectif d’appareil photo', 'focale de 3 à 6 cm environ']],
    estimation: { q: 'L’image nette du lampadaire lointain se forme à 12 cm de la lentille. Quel ordre de grandeur attend-on pour la distance focale ?', aide: 'Pour un objet très éloigné, l’image se forme presque au foyer image.', conclusion: 'La distance focale est de l’ordre de 10 cm, comme la distance lentille–écran : f′ = 80 m n’est pas plausible pour une lentille de banc d’optique.', options: [
      V('de l’ordre de 10 cm, comme la distance lentille–écran', 'Un objet très éloigné donne une image presque dans le plan focal : la distance lentille–écran est proche de f′.'),
      F('de l’ordre de 80 m, comme la distance du lampadaire', 'La distance de l’objet n’est pas la distance focale : c’est une caractéristique de la lentille, qui ne dépend pas de l’objet observé.'),
      F('de l’ordre de 25 cm, le double de la distance lentille–écran', 'Le double de la focale correspond à un objet placé à 2f′, pas à un objet très éloigné.'),
    ] },
    ver: 'La distance focale se lit sur la distance lentille–écran : f′ ≈ 12 cm. Une focale de 80 m n’a pas de sens pour une lentille de banc d’optique : l’élève a repris la distance de l’objet.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('il a pris la distance de l’objet comme distance focale', 'f′ ≈ OA′ = 12 cm pour un objet très éloigné ; 80 m est la distance OA de l’objet, qui ne donne pas f′.'),
      F('il a oublié de convertir la distance de 12 cm en mètres', 'Une conversion donnerait 0,12 m, qui n’a aucun rapport avec 80 m : son résultat est la distance du lampadaire.'),
      F('il a utilisé le double de la distance focale au lieu de f′', 'Doubler la distance de 12 cm donnerait 24 cm : 80 m ne vient pas de la mesure faite sur l’écran.'),
    ] }),
  P({ id: 'lum1-val-grandissement-inverse', domaine: D_LEN, niveau: 1, titre: 'Grandissement : rapport écrit à l’envers', plausible: false,
    enonce: 'Une lentille convergente a une distance focale f′ = 8 cm. Un objet est placé à 24 cm devant elle (OA = −24 cm), et la relation de conjugaison donne OA′ = +12 cm. Un élève écrit γ = frac(OA|OA′) = −frac(24|12) = −2 et conclut : « l’image est renversée et deux fois plus grande que l’objet ».',
    reperes: [['Appareil photo', 'un objet éloigné donne une image beaucoup plus petite que l’objet'], ['Projecteur', 'la diapositive est tout près de la lentille et l’image sur l’écran est grande']],
    estimation: { q: 'L’objet est à 24 cm, c’est-à-dire au-delà de 2f′ = 16 cm. L’image est-elle plus grande ou plus petite que l’objet ?', aide: 'Un objet éloigné de la lentille donne une image réduite, comme sur le capteur d’un appareil photo.', conclusion: 'L’image attendue est plus petite que l’objet : « deux fois plus grande » n’est pas plausible.', options: [
      V('plus petite que l’objet', 'Objet au-delà de 2f′ : l’image est réelle, renversée et réduite.'),
      F('plus grande que l’objet', 'Une image agrandie demande un objet plus proche de la lentille, entre f′ et 2f′.'),
      F('exactement de même taille que l’objet', 'Une image de même taille correspond à un objet placé exactement à 2f′ (16 cm), pas à 24 cm.'),
    ] },
    ver: 'L’objet est à 24 cm, au-delà de 2f′ = 16 cm : l’image est plus petite que l’objet. Le bon calcul est γ = frac(OA′|OA) = frac(12|−24) = −0,5 : image renversée et deux fois plus petite. L’élève a écrit le rapport à l’envers.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('il a calculé frac(OA|OA′) au lieu de frac(OA′|OA)', 'γ = frac(OA′|OA) = frac(12|−24) = −0,5 ; son quotient −frac(24|12) = −2 est l’inverse du bon : le signe est juste, la taille est fausse.'),
      F('il a oublié le signe : γ aurait dû être positif', 'γ est bien négatif : une image réelle donnée par une lentille convergente est renversée. Seul le rapport de tailles est faux.'),
      F('il a pris OA = +24 cm au lieu de OA = −24 cm', 'Avec OA = +24 cm, γ serait positif, ce n’est pas le −2 de l’élève : son −2 vient de −frac(24|12).'),
    ] }),
  P({ id: 'lum1-val-test-relation', domaine: D_LEN, niveau: 2, titre: 'Tester la relation de conjugaison', plausible: true,
    enonce: 'Pour tester la relation de conjugaison, un élève mesure, sur un banc d’optique, deux couples de positions pour la même lentille : OA = −40 cm et OA′ = +24 cm, puis OA = −30 cm et OA′ = +30 cm. Il calcule 1/OA′ − 1/OA dans chaque cas et conclut : « la relation est vérifiée, avec f′ ≈ 15 cm ».',
    reperes: [['Banc d’optique', 'positions lues au centimètre près, parfois moins bien pour la position de l’image nette'], ['Une même lentille', 'garde la même distance focale quand on déplace l’objet']],
    estimation: { q: 'Si la relation de conjugaison est vérifiée, que doit-on trouver en calculant 1/OA′ − 1/OA pour les deux couples de mesures ?', aide: 'On utilise la même lentille dans les deux cas.', conclusion: 'On attend la même valeur dans les deux cas, aux incertitudes de lecture près : l’élève trouve f′ ≈ 15 cm deux fois, sa conclusion est plausible.', options: [
      V('la même valeur pour les deux couples, aux incertitudes de lecture près', 'Cette grandeur vaut 1/f′ : c’est une caractéristique de la lentille, qui ne change pas quand on déplace l’objet.'),
      F('une valeur qui double quand l’objet est plus proche', 'Rien ne justifie une variation : la lentille est la même, sa distance focale ne dépend pas de la position de l’objet.'),
      F('OA′ égale à −OA pour chaque couple', 'OA′ = −OA seulement pour un objet à 2f′ (ici 30 cm) ; ce n’est pas ce que prévoit la relation en général.'),
    ] },
    ver: 'Premier couple : 1/24 + 1/40 = 8/120 = 1/15. Second couple : 1/30 + 1/30 = 2/30 = 1/15. Les deux couples donnent la même valeur, f′ = 15 cm : la relation est vérifiée, aux incertitudes de lecture près.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('cohérent : les deux couples donnent la même valeur de f′', 'Les deux couples conduisent à 1/(15 cm) : c’est ce que prévoit la relation, avec une lentille de focale constante.'),
      F('pas cohérent : OA′ devrait être égale à −OA pour chaque couple', 'OA′ = −OA seulement pour un objet à 2f′ (ici 30 cm) ; pour les autres positions, ce n’est pas le cas.'),
      F('pas cohérent : un seul couple suffisait, le second ne sert à rien', 'Un test demande plusieurs positions : un seul couple ne permettrait pas de voir si f′ reste la même.'),
    ] }),
  P({ id: 'phot1g-val-rayons-x-longueur', domaine: D_PHOT, niveau: 2, titre: 'Longueur d’onde des rayons X d’une radiographie', plausible: false,
    enonce: 'Les rayons X d’une radiographie ont une fréquence de l’ordre de 3 × 10¹⁸ Hz. Un élève calcule λ = frac(c|ν) = frac(3,00 × 10⁸|3 × 10¹⁸) = 1 × 10⁻¹⁰ m, puis écrit : « ces rayons ont une longueur d’onde d’environ 1 mm ».',
    reperes: [['Relation', 'λ = frac(c|ν), avec λ en mètres'], ['Lumière visible', 'λ de 400 à 780 nm, soit environ 10⁻⁷ m'], ['Rayons X', 'λ plus petite que celle du visible']],
    ver: 'Le calcul est bon : λ = 1 × 10⁻¹⁰ m, soit 0,1 nm, bien plus petite que le visible, comme il se doit pour des rayons X. Écrire « 1 mm » est une erreur de conversion d’un facteur 10⁷ environ.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('il a mal converti 10⁻¹⁰ m en une autre unité', '1 mm vaut 10⁻³ m : le résultat correct, 10⁻¹⁰ m, s’exprime en nanomètres (0,1 nm), pas en millimètres.'),
      F('il a multiplié c par ν au lieu de les diviser', 'Multiplier donnerait un nombre énorme (de l’ordre de 10²⁷) : son calcul numérique est bien une division.'),
      F('il a utilisé la célérité du son au lieu de celle de la lumière', 'Il a bien pris c = 3,00 × 10⁸ m/s, la célérité de la lumière dans le vide.'),
    ] }),
  P({ id: 'phot1g-val-frequence-verte-ok', domaine: D_PHOT, niveau: 1, titre: 'Fréquence d’une lumière verte', plausible: true,
    enonce: 'Un élève calcule la fréquence d’une lumière verte de longueur d’onde 532 nm dans le vide : ν = frac(c|λ) = frac(3,00 × 10⁸|532 × 10⁻⁹) ≈ 5,6 × 10¹⁴ Hz.',
    reperes: [['Relation', 'ν = frac(c|λ), avec λ en mètres'], ['Nanomètre', '1 nm = 10⁻⁹ m'], ['Lumière visible', 'fréquence de l’ordre de 4 × 10¹⁴ à 8 × 10¹⁴ Hz']],
    ver: 'λ = 532 nm = 5,32 × 10⁻⁷ m : ν = frac(3,00 × 10⁸|5,32 × 10⁻⁷) ≈ 5,6 × 10¹⁴ Hz, valeur typique du visible. Le résultat est plausible.',
    q2: 'Quel jugement est correct ?',
    options: [
      V('plausible : 5,6 × 10¹⁴ Hz est une fréquence de lumière visible', 'La conversion de λ en mètres est faite et le résultat est dans la plage des fréquences du visible.'),
      F('invraisemblable : une fréquence de lumière devrait être de l’ordre du GHz', 'Le gigahertz (10⁹ Hz) est l’ordre de grandeur des micro-ondes (wifi) : la lumière visible oscille environ 10⁵ fois plus vite.'),
      F('invraisemblable : il fallait diviser λ par c, ce qui donne environ 1,8 × 10⁻¹⁵ s', 'frac(λ|c) est une durée (la période de l’onde), pas une fréquence : la relation est ν = frac(c|λ).'),
    ] }),
  P({ id: 'mes1g-val-ecriture-ok', domaine: D_MES, niveau: 1, titre: 'Écriture correcte d’une masse et de son incertitude', plausible: true,
    enonce: 'Après plusieurs pesées, un élève obtient une masse moyenne de 12,3456 g et une incertitude-type u = 0,0273 g. Il écrit : « m = 12,35 ± 0,03 g ».',
    reperes: [['Balance du lycée', 'affichage au centième ou au millième de gramme'], ['Pour comparer', 'une calculatrice donne de nombreux chiffres, dont la plupart n’ont pas de sens pour une mesure']],
    estimation: { q: 'L’incertitude est de l’ordre de 0,03 g. Quelle écriture de la masse attend-on, à peu près ?', aide: 'Les chiffres de la masse plus fins que l’incertitude ne sont pas connus : on ne les écrit pas.', conclusion: 'On attend une masse écrite au centième de gramme, avec une incertitude d’un seul chiffre significatif : l’écriture de l’élève est plausible.', options: [
      V('une masse au centième de gramme, avec une incertitude à un chiffre significatif', 'L’incertitude porte sur le centième : on écrit la masse jusqu’au centième et l’incertitude avec un seul chiffre significatif.'),
      F('une masse avec ses quatre décimales, comme sur la calculatrice', 'Les décimales plus fines que l’incertitude (millième, dix-millième) ne sont pas connues : les écrire laisserait croire à une précision qu’on n’a pas.'),
      F('une masse au gramme près, car l’incertitude est petite devant 1 g', 'Une incertitude de 0,03 g permet de connaître la masse bien mieux qu’au gramme : on garde les dixièmes et les centièmes.'),
    ] },
    ver: 'u = 0,0273 g est arrondie par excès à 0,03 g (1 chiffre significatif, car le premier chiffre est 2) ; la masse est arrondie au centième : 12,3456 devient 12,35 g. L’écriture est correcte.',
    q2: 'Quel jugement est correct ?',
    options: [
      V('correct : u est arrondie par excès à 0,03 g et m est écrite au centième', 'L’incertitude a un chiffre significatif et la valeur s’arrête à la même décimale qu’elle.'),
      F('incorrect : il faut garder les quatre décimales de la balance, 12,3456 g', 'Les décimales plus fines que l’incertitude (millième, dix-millième) ne sont pas significatives : 12,3456 laisserait croire à une précision qu’on n’a pas.'),
      F('incorrect : u devait s’écrire avec trois chiffres, 0,0273 g', 'Écrire u avec trois chiffres suggère une précision qu’elle n’a pas : 1 ou 2 chiffres significatifs suffisent.'),
    ] }),
  P({ id: 'mes1g-val-ecriture-u-trop-precise', domaine: D_MES, niveau: 1, titre: 'Une incertitude écrite avec trop de chiffres', plausible: false,
    enonce: 'Un élève mesure un diamètre avec un pied à coulisse et obtient d = 5,24 mm, avec une incertitude-type u = 0,0364 mm. Il écrit : « d = 5,24 ± 0,0364 mm ».',
    reperes: [['Pied à coulisse', 'lecture au centième de millimètre, au mieux'], ['Pour comparer', 'l’épaisseur d’un cheveu est de l’ordre de 0,05 mm']],
    estimation: { q: 'On connaît le diamètre au centième de millimètre. Combien de chiffres significatifs un physicien écrit-il pour l’incertitude elle-même ?', aide: 'Une incertitude est elle-même mal connue : écrire ses chiffres de plus en plus fins n’a pas de sens.', conclusion: 'Une incertitude s’écrit avec un ou deux chiffres significatifs au plus : écrire 0,0364 mm n’est pas plausible.', options: [
      V('un seul, parfois deux : l’incertitude est elle-même approximative', 'Une incertitude n’est qu’une estimation : un chiffre significatif suffit, deux au plus (si le premier est 1).'),
      F('trois, comme la valeur mesurée', 'La valeur mesurée et son incertitude n’ont pas le même rôle : l’incertitude, elle-même approximative, ne s’écrit pas avec autant de chiffres.'),
      F('autant que possible, pour ne rien perdre de l’information', 'Les chiffres supplémentaires de u ne contiennent aucune information fiable : ils donnent seulement une fausse impression de précision.'),
    ] },
    ver: 'L’incertitude s’écrit avec un seul chiffre significatif, arrondi par excès : 0,0364 devient 0,04 mm. La valeur est ensuite arrondie à la même décimale : d = 5,24 ± 0,04 mm. Ici, la valeur était déjà au centième : seule l’écriture de u est à corriger.',
    q2: 'Quelle erreur a-t-il commise en écrivant ce résultat ?',
    options: [
      V('l’incertitude est écrite avec trop de chiffres', 'u = 0,0364 mm doit devenir 0,04 mm : trois chiffres significatifs suggèrent une précision que l’incertitude n’a pas.'),
      F('la valeur 5,24 mm est écrite avec trop de décimales', 'Au contraire : 5,24 est au centième, comme u = 0,04 mm une fois arrondie. La valeur est cohérente.'),
      F('l’incertitude devrait être arrondie vers zéro, soit 0,03 mm', 'On arrondit par excès (0,04 mm) pour ne pas sous-estimer l’incertitude.'),
    ] }),
];
