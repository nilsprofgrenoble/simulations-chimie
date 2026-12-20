// Exercices de la simulation 464 « Parois et isolation » (terminale STI2D, chapitre « Énergie interne »). Préfixe : sti2p-.
// NIVEAU EN PRÉPARATION : le thème ci-dessous n'apparaît qu'à l'administrateur (src/niveauxBrouillon.js, DOMAINES_CACHES).
// Règles du calibrage sur les annales (claude/sti2d_calibrage_annales.md) : un objet réel dans chaque exercice ; formule littérale avant l'application
// numérique ; un seul calcul (REA, AtelierRealiserBanque.jsx, famille sti2p-calcul) ; vocabulaire du programme. Les S'APP ne calculent jamais.
// Capacités visées (BO, annexe 3, terminale STI2D, « Énergie interne » ; jamais affichées à l'élève) :
//   [DEBIT] « Définir le flux thermique à travers une paroi comme un débit d’énergie équivalent à une puissance. »
//   [CALC]  « Calculer le flux thermique à travers une paroi. »
//   [REL]   « Exploiter la relation entre flux thermique à travers une paroi en régime permanent, résistance thermique et écart de température. »
//   [QUAL]  « Relier qualitativement l’augmentation de la résistance thermique d’une paroi à la diminution du flux thermique la traversant pour un même écart de température. »
//   [RCOU]  « Calculer la valeur de la résistance thermique d’une paroi à partir de son épaisseur et de la conductivité thermique du matériau. »
//   [RCOMP] « Calculer la résistance thermique d’une paroi composée de plusieurs couches de matériaux différents. »
//   [EXP]   « Déterminer expérimentalement la résistance thermique d’une paroi. »
export const STI2P_DOM = 'Parois et isolation (Tle STI2D)';
const DOM = STI2P_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── S'APP (situations à étapes, sans calcul) ─────────────
export const STI2P_SIT = [
  // [RCOU] [DEBIT]
  { id: 'sti2p-sapp-tiny', domaine: DOM, niveau: 1, titre: 'Tiny House : de la fiche technique à la résistance du mur',
    construire: () => ({
      enonce: 'Une famille fait construire une Tiny House. Le mur nord, de 12\u00a0m², sera isolé par de la laine de chanvre. La fiche technique de l’isolant indique : « épaisseur 14\u00a0cm ; conductivité thermique λ = 0,040\u00a0W·m⁻¹·K⁻¹ ; masse volumique 35\u00a0kg·m⁻³ ; prix 28\u00a0€ le mètre carré ; couleur naturelle beige ». On veut connaître la résistance thermique R_th de la couche d’isolant.',
      schema: { type: 'murSti2d', couches: [{ nom: 'Laine de chanvre', e: 14, mat: 'chanvre' }], titre: 'Couche d’isolant du mur nord' },
      etapes: [
        { id: 'donnees', titre: 'Quelles données utiles ?', q: 'Quelles données de la fiche servent à calculer R_th ?',
          aide: 'La résistance thermique d’une couche dépend du matériau et de la forme de la couche.',
          o: [
            F('La masse volumique et le prix au mètre carré', 'Ni la masse ni le prix n’interviennent dans la résistance thermique.'),
            V('L’épaisseur, la conductivité λ et la surface S', 'R_th dépend de l’épaisseur e, de la conductivité λ du matériau et de la surface S.'),
            F('La conductivité thermique seule, propre au matériau', 'λ ne suffit pas : la résistance dépend aussi de l’épaisseur et de la surface.'),
            F('La couleur de l’isolant et son épaisseur', 'La couleur d’un isolant caché dans le mur ne change pas sa résistance.'),
          ] },
        { id: 'relation', titre: 'Quelle relation ?', q: 'Quelle expression donne la résistance thermique R_th de la couche ? (on ne calcule pas)',
          aide: 'Plus la couche est épaisse, plus elle résiste ; plus la surface est grande, plus l’énergie passe facilement.',
          o: [
            F('λ × S divisé par e', 'Elle ferait diminuer la résistance quand l’épaisseur augmente : c’est l’inverse.'),
            F('e × λ × S, produit des trois grandeurs', 'Elle ferait augmenter la résistance avec λ, alors qu’un λ grand signifie un mauvais isolant.'),
            V('e divisé par le produit de λ par S', 'R_th augmente avec e et diminue quand λ ou S augmentent.'),
          ] },
        { id: 'unite', titre: 'Quelles unités ?', q: 'Dans quelle unité faut-il écrire l’épaisseur avant le calcul ?',
          aide: 'λ est en W·m⁻¹·K⁻¹ et S en m² : l’épaisseur doit être dans l’unité de longueur du système international.',
          o: [
            V('En mètres : 14 cm = 0,14 m', 'λ contient des mètres : e doit être en m pour obtenir R_th en K·W⁻¹.'),
            F('En centimètres, comme sur la fiche technique', 'Avec e en cm, le résultat serait 100 fois trop grand.'),
            F('En millimètres, pour plus de précision', 'L’unité doit être cohérente avec celle de λ, pas choisie pour la précision.'),
          ] },
        { id: 'sens', titre: 'Que dira le résultat ?', q: 'Une fois R_th connue, que permet-elle de prévoir, pour un écart de température donné ?',
          aide: 'Le flux thermique et la résistance sont reliés pour un même écart de température.',
          o: [
            F('La température qu’il fera dans la maison sans chauffage', 'R_th ne suffit pas à prévoir une température : il faudrait tout le bilan de la maison.'),
            V('Le flux thermique, l’énergie perdue chaque seconde', 'En régime permanent, Φ = frac(ΔT|R_th) : le flux se déduit de R_th et de l’écart de température.'),
            F('La masse d’isolant nécessaire pour tout le mur', 'C’est la masse volumique qui servirait à ce calcul, pas R_th.'),
          ] },
      ],
      retenir: ['R_th = frac(e|λ × S) : épaisseur en m, λ en W·m⁻¹·K⁻¹, surface en m².', 'La masse, le prix ou la couleur d’un isolant ne changent pas sa résistance thermique.', 'R_th connue, le flux se déduit de l’écart de température : Φ = frac(ΔT|R_th).'],
    }) },
  // [EXP] [REL]
  { id: 'sti2p-sapp-boite', domaine: DOM, niveau: 1, titre: 'Mesurer la résistance thermique d’un panneau isolant',
    construire: () => ({
      enonce: 'Un lycée teste des panneaux de laine de bois. On fabrique une boîte cubique de 40\u00a0cm de côté avec ces panneaux (masse de la boîte 1,2\u00a0kg). Une résistance chauffante, à l’intérieur, est alimentée sous U = 12,0\u00a0V et parcourue par I = 0,80\u00a0A. On relève la température intérieure toutes les 5 minutes pendant 3 heures ; l’air de la salle reste à 19,5\u00a0°C. Au bout de 2 heures, la température intérieure ne varie plus. On veut déterminer la résistance thermique R_th de la boîte.',
      etapes: [
        { id: 'regime', titre: 'Quand exploiter les mesures ?', q: 'Quelles mesures de température faut-il utiliser ?',
          aide: 'La relation entre flux, résistance et écart de température est écrite pour un régime particulier.',
          o: [
            F('La première mesure, prise juste après l’allumage', 'Au début, l’énergie sert surtout à réchauffer l’air et les panneaux : le flux à travers les parois n’est pas encore égal à la puissance fournie.'),
            V('Celles de la fin, quand la température ne varie plus', 'En régime permanent, toute l’énergie fournie chaque seconde traverse les parois.'),
            F('La moyenne de toutes les mesures, du début jusqu’à la fin', 'La moyenne mélange la montée et le régime permanent : elle sous-estime l’écart de température.'),
          ] },
        { id: 'flux', titre: 'Quel flux ?', q: 'Comment obtient-on le flux thermique Φ à travers les parois ? (on ne calcule pas)',
          aide: 'En régime permanent, où va toute l’énergie électrique reçue par la résistance ?',
          o: [
            F('En divisant la tension U par l’intensité I du courant', 'U divisé par I donne la résistance électrique du fil chauffant, pas une puissance.'),
            F('En multipliant la masse de la boîte par l’écart de température', 'Ce produit n’a pas l’unité d’une puissance ; la masse ne sert pas ici.'),
            V('Il est égal à la puissance électrique, produit de U par I', 'En régime permanent, Φ = P = U × I : toute l’énergie électrique traverse les parois.'),
          ] },
        { id: 'utiles', titre: 'Quelles données ?', q: 'Parmi ces données, laquelle est inutile pour obtenir R_th ?',
          aide: 'R_th se déduit de l’écart de température et du flux.',
          o: [
            V('La masse de la boîte, 1,2 kg', 'Elle ne sert ni au flux (U × I) ni à l’écart de température.'),
            F('La température de l’air de la salle, 19,5 °C', 'Elle sert à calculer l’écart de température ΔT.'),
            F('L’intensité du courant, 0,80 A', 'Elle sert à calculer le flux Φ = U × I.'),
          ] },
        { id: 'relation', titre: 'Quelle relation ?', q: 'Quelle expression donne alors R_th ? (on ne calcule pas)',
          aide: 'Partez de Φ = frac(ΔT|R_th).',
          o: [
            F('Φ divisé par ΔT', 'Fraction à l’envers : R_th s’exprime en K·W⁻¹, donc ΔT au numérateur.'),
            V('ΔT divisé par le flux Φ', 'De Φ = frac(ΔT|R_th), on tire R_th = frac(ΔT|Φ).'),
            F('le produit ΔT × Φ des deux grandeurs', 'Ce produit augmenterait avec le flux : une boîte qui laisse passer plus d’énergie serait plus résistante, ce qui est absurde.'),
          ] },
      ],
      retenir: ['On attend le régime permanent : la température ne varie plus.', 'Alors Φ = U × I (toute l’énergie électrique traverse les parois).', 'R_th = frac(ΔT|Φ), avec ΔT = T_int − T_ext ; la masse de la boîte est inutile.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI2P_ANA = [
  // [QUAL] Erreur visée : « deux fois plus d'isolant, deux fois plus de flux » ou « le flux ne dépend pas de l'épaisseur ».
  { id: 'sti2p-ana-epaisseur', domaine: DOM, titre: 'Doubler l’isolant des combles',
    enonce: 'Les combles d’une maison sont isolés par 15 cm de laine de verre. Le propriétaire en ajoute 15 cm de plus (même laine de verre). Les températures de la pièce et des combles ne changent pas.',
    schema: { type: 'murSti2d', couches: [{ nom: 'Laine de verre (avant)', e: 15, mat: 'verre' }, { nom: 'Laine de verre ajoutée', e: 15, mat: 'verre' }], gauche: 'pièce', droite: 'combles', titre: 'Isolant des combles, après l’ajout' },
    q: 'Que devient le flux thermique à travers l’isolant ?', options: [
      F('Il est multiplié par 2 : plus d’isolant, plus d’échange', 'Plus d’isolant freine davantage le transfert : le flux diminue.'),
      V('Il est divisé par 2 par rapport à avant l’ajout', 'L’épaisseur double, donc R_th double ; à écart de température égal, Φ = frac(ΔT|R_th) est divisé par 2.'),
      F('Il ne change pas : c’est le même matériau isolant', 'λ ne change pas, mais la résistance dépend aussi de l’épaisseur.'),
      F('Il devient nul : 30 cm d’isolant arrêtent tout', 'Aucun isolant n’arrête complètement le transfert : il le ralentit.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('R_th = frac(e|λ × S) double avec l’épaisseur e, et Φ = frac(ΔT|R_th)', 'Le flux est inversement proportionnel à la résistance, pour un même écart de température.'),
      F('λ de la laine de verre double quand on en met deux fois plus', 'λ est propre au matériau : elle ne dépend pas de l’épaisseur.'),
      F('l’écart de température entre la pièce et l’extérieur est divisé par 2', 'L’énoncé dit que les températures ne changent pas.'),
    ] } },
  // [RCOU] [QUAL] Erreur visée : « une grande paroi isole mieux ».
  { id: 'sti2p-ana-surface', domaine: DOM, titre: 'Une baie vitrée deux fois plus grande',
    enonce: 'Un architecte remplace une baie vitrée de 3 m² par une baie de 6 m², avec le même double vitrage (même épaisseur, mêmes matériaux). Les températures ne changent pas.',
    q: 'Comment évolue le flux thermique à travers la baie ?', options: [
      F('Il est divisé par 2, car la grande baie isole mieux', 'Une surface plus grande offre plus de passage à l’énergie : la résistance diminue.'),
      F('Il ne change pas, car le vitrage est le même', 'Le vitrage est le même, mais la surface traversée a doublé.'),
      V('Il est multiplié par 2, comme la surface vitrée', 'La surface double, donc R_th = frac(e|λ × S) est divisée par 2 et Φ = frac(ΔT|R_th) double.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('λ du verre double lorsque la surface vitrée double', 'λ ne dépend que du matériau.'),
      V('R_th = frac(e|λ × S) diminue quand S augmente', 'Deux fois plus de surface, deux fois moins de résistance.'),
      F('l’écart de température double avec la surface vitrée', 'L’écart de température est fixé par l’intérieur et l’extérieur.'),
    ] } },
  // [RCOMP] Erreur visée : « l'isolant côté extérieur protège mieux du froid, donc moins de flux ».
  { id: 'sti2p-ana-ordre', domaine: DOM, titre: 'Isoler par l’intérieur ou par l’extérieur ?',
    enonce: 'Un mur en béton de 20 cm peut être isolé avec 12 cm de polystyrène, soit côté intérieur, soit côté extérieur. Même surface, mêmes températures. On s’intéresse seulement au flux à travers le mur en régime permanent.',
    schema: [{ type: 'murSti2d', couches: [{ nom: 'Polystyrène', e: 12, mat: 'polystyrene' }, { nom: 'Béton', e: 20, mat: 'beton' }], titre: 'Solution A : isolant côté intérieur' }, { type: 'murSti2d', couches: [{ nom: 'Béton', e: 20, mat: 'beton' }, { nom: 'Polystyrène', e: 12, mat: 'polystyrene' }], titre: 'Solution B : isolant côté extérieur' }],
    q: 'Quelle solution laisse passer le plus faible flux thermique ?', options: [
      F('La solution B, car l’isolant arrête le froid avant qu’il n’entre', 'Le froid n’« entre » pas : c’est l’énergie qui sort, et la résistance totale est la même.'),
      F('La solution A, car l’isolant garde la chaleur à l’intérieur de la pièce', 'Les deux murs ont les mêmes couches : leur résistance totale est la même.'),
      V('Les deux laissent passer exactement le même flux thermique total', 'Les résistances s’ajoutent dans n’importe quel ordre : R_th et Φ sont les mêmes.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('R_th = R₁ + R₂ ne dépend pas de l’ordre des couches', 'Une somme ne change pas quand on permute ses termes.'),
      F('le béton conduit mieux l’énergie quand il est à l’extérieur', 'λ du béton ne dépend pas de sa place dans le mur.'),
      F('le flux est plus grand dans la couche extérieure que dans la couche intérieure', 'En régime permanent, le même flux traverse toutes les couches.'),
    ] } },
  // [DEBIT] Erreur visée : « le flux augmente avec la durée ».
  { id: 'sti2p-ana-duree', domaine: DOM, titre: 'Une semaine de grand froid',
    enonce: 'En janvier, le mur d’un chalet laisse passer un flux thermique constant pendant une journée de froid. Le froid dure ensuite une semaine entière, avec les mêmes températures.',
    q: 'Sur la semaine, comparé à une journée, que deviennent le flux thermique et l’énergie perdue par le mur ?', options: [
      F('Le flux est multiplié par 7 ; l’énergie perdue reste celle d’un jour', 'C’est l’inverse : le flux est un débit, il ne dépend pas de la durée.'),
      V('Le flux ne change pas ; l’énergie perdue est multipliée par 7', 'Le flux est un débit d’énergie (des joules par seconde) ; l’énergie vaut E = Φ × Δt.'),
      F('Le flux et l’énergie perdue sont tous deux multipliés par 7', 'Le flux ne dépend pas de la durée : seul l’écart de température et la résistance le fixent.'),
      F('Le flux et l’énergie perdue ne changent ni l’un ni l’autre', 'L’énergie perdue s’accumule avec le temps : E = Φ × Δt.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le mur se refroidit de plus en plus au fil de la semaine', 'Les températures restent les mêmes : le régime est permanent.'),
      F('un flux s’exprime en joules, qui s’additionnent jour après jour', 'Le flux s’exprime en watts (joules par seconde), pas en joules.'),
      V('le flux est une puissance, et l’énergie vaut alors E = Φ × Δt', 'E = Φ × Δt : à flux constant, l’énergie est proportionnelle à la durée.'),
    ] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI2P_VAL = [
  // [RCOU] [QUAL]
  P({ id: 'sti2p-val-beton-chanvre', domaine: DOM, niveau: 1, titre: 'Béton de chanvre à la place de laine de verre', plausible: false,
    enonce: 'Dans un projet de rénovation, un élève remplace 10 cm de laine de verre (λ = 0,035 W·m⁻¹·K⁻¹) par 10 cm de béton de chanvre (λ = 0,070 W·m⁻¹·K⁻¹). Il annonce : « le flux thermique à travers le mur sera divisé par 2 ».',
    reperes: [['Laine de verre', 'λ = 0,035 W·m⁻¹·K⁻¹'], ['Béton de chanvre', 'λ = 0,070 W·m⁻¹·K⁻¹ (deux fois plus grande)']],
    estimation: { q: 'À épaisseur et surface égales, que devient la résistance thermique de la couche ?', aide: 'R_th = frac(e|λ × S) : que se passe-t-il quand λ double ?', conclusion: 'λ double, donc R_th est divisée par 2 et le flux double. Le flux n’est pas divisé par 2 : l’annonce n’est pas plausible.', options: [
      V('Elle est divisée par 2, car λ est deux fois plus grande', 'R_th est inversement proportionnelle à λ.'),
      F('Elle est multipliée par 2, car λ est deux fois plus grande', 'λ est au dénominateur : quand elle double, R_th diminue.'),
      F('Elle ne change pas, car l’épaisseur reste de 10 cm', 'R_th dépend aussi de λ.'),
    ] },
    ver: 'Avec λ deux fois plus grande, la couche a une résistance deux fois plus faible : pour un même écart de température, le flux est multiplié par 2 (en ne comptant que l’isolant). Le béton de chanvre a d’autres qualités (inertie, régulation de l’humidité), mais il isole moins bien à épaisseur égale.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il a cru qu’une conductivité plus grande signifie un meilleur isolant', 'C’est l’inverse : λ petite, bon isolant.'),
      F('il a oublié de convertir l’épaisseur en mètres avant de faire le calcul', 'Les épaisseurs sont égales : la conversion ne change pas la comparaison.'),
      F('il a confondu la surface du mur avec son épaisseur', 'La surface est la même dans les deux cas.'),
    ] }),
  // [EXP] [REL]
  P({ id: 'sti2p-val-mesure', domaine: DOM, niveau: 2, titre: 'Une résistance mesurée plus grande que prévu', plausible: false,
    enonce: 'Avec une boîte chauffée en panneaux de chanvre, un groupe d’élèves calcule R_th = frac(e|λ × S) = 1,4 K·W⁻¹ d’après les données du fabricant. Il mesure ensuite R_th = 2,1 K·W⁻¹ et conclut : « l’écart vient des arêtes et des joints de la boîte, qui laissent passer de l’énergie ».',
    reperes: [['Calcul (fabricant)', 'R_th = 1,4 K·W⁻¹'], ['Mesure', 'R_th = 2,1 K·W⁻¹ (50 % de plus)']],
    estimation: { q: 'Si les arêtes et les joints laissent passer de l’énergie en plus, la résistance mesurée doit être…', aide: 'Une boîte qui laisse passer plus d’énergie, pour la même puissance, garde-t-elle un écart de température plus grand ou plus petit ?', conclusion: 'Des fuites rendraient la boîte moins isolante : R_th mesurée serait plus petite que 1,4 K·W⁻¹, pas plus grande. L’explication n’est pas plausible.', options: [
      F('plus grande que la valeur calculée', 'Des fuites aident l’énergie à sortir : la boîte résiste moins.'),
      V('plus petite que la valeur calculée', 'Plus de chemins pour l’énergie, c’est une résistance plus faible.'),
      F('égale à la valeur calculée, les fuites ne comptent pas', 'Les fuites modifient bien la résistance de la boîte.'),
    ] },
    ver: 'Des arêtes ou des joints qui laissent passer de l’énergie diminuent la résistance de la boîte : la valeur mesurée serait plus faible que 1,4 K·W⁻¹. Une valeur de 2,1 K·W⁻¹ doit faire chercher une erreur de mesure ou de calcul (puissance électrique sous-estimée, écart de température mal lu…).',
    q2: 'Que faut-il faire ?',
    options: [
      F('garder 2,1 K·W⁻¹, car une mesure vaut toujours mieux qu’un calcul', 'Une mesure peut contenir une erreur ; ici, son écart va dans le sens impossible pour l’explication donnée.'),
      V('revoir les mesures de U, de I et des températures', 'L’écart va dans le mauvais sens pour des fuites : il faut chercher une erreur.'),
      F('changer la valeur de λ du fabricant pour retrouver 2,1 K·W⁻¹', 'On ne modifie pas une donnée pour faire coller un résultat.'),
    ] }),
  // [DEBIT] [CALC] Classe énergétique (DPE, étiquette énergie, arrêté du 31 mars 2021) : lecture d'un tableau normatif, comme au bac.
  P({ id: 'sti2p-val-classe', domaine: DOM, niveau: 2, titre: 'Gagner une classe énergétique en isolant', plausible: true,
    enonce: 'Une maison de 100 m² consomme 260 kWh par m² et par an (énergie primaire) : elle est classée E. Après l’isolation des murs et des combles, la consommation tombe à 175 kWh par m² et par an. Le propriétaire affirme : « ma maison passe en classe C ». Seuils de l’étiquette énergie : A jusqu’à 70 ; B de 71 à 110 ; C de 111 à 180 ; D de 181 à 250 ; E de 251 à 330 ; F de 331 à 420 ; G au-delà de 420 (en kWh·m⁻²·an⁻¹). On ne regarde que l’étiquette énergie.',
    reperes: [['Avant', '260 kWh·m⁻²·an⁻¹'], ['Après', '175 kWh·m⁻²·an⁻¹']],
    estimation: { q: 'Dans quelle classe tombe une consommation de 175 kWh·m⁻²·an⁻¹ ?', aide: 'Cherchez l’intervalle du tableau qui contient 175.', conclusion: '175 est compris entre 111 et 180 : classe C. L’affirmation est plausible.', options: [
      V('C, car 175 est entre 111 et 180', 'C’est l’intervalle qui contient 175.'),
      F('D, car 175 est proche de 181', 'Proche ne suffit pas : 175 est inférieur à 181.'),
      F('B, car la consommation a beaucoup baissé', 'La classe dépend de la valeur, pas de la baisse.'),
    ] },
    ver: '175 kWh·m⁻²·an⁻¹ est compris entre 111 et 180 : la maison passe de E à C, en gagnant deux classes. (Le vrai diagnostic tient aussi compte des émissions de gaz à effet de serre ; on ne regarde ici que l’étiquette énergie.)',
    q2: 'Qu’est-ce qui rend l’affirmation plausible ?',
    options: [
      V('175 kWh·m⁻²·an⁻¹ se trouve dans l’intervalle de la classe C', 'La lecture du tableau suffit.'),
      F('une isolation fait toujours gagner exactement deux classes', 'Le gain dépend de la baisse de consommation : il n’y a pas de règle fixe.'),
      F('la surface de 100 m² de la maison donne à elle seule la classe C', 'La surface sert à ramener la consommation au m², pas à fixer la classe.'),
    ] }),
];
