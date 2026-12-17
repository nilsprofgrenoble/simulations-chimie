// Exercices ANA, VAL et S'APP de la simulation 439 « Choisir sa polymérisation » (BTS Métiers de la chimie, Synthèse : les polymères).
// Préfixe : polym-. Le REA est la famille « polym-dp » d'AtelierRealiserBanque.jsx (motif et degré de polymérisation).
// Capacité exigible visée (référentiel BTS MC, S6 Synthèse, « Les polymères », texte exact) :
//   [CHOIX] « Choisir le type de réaction de polymérisation et la nature du ou des monomère(s) mis en jeu afin d’obtenir les propriétés physico-chimiques
//   souhaitées dans le cahier des charges » ; notions : « Réaction de polymérisation : polymérisation par étapes, polymérisation en chaîne ».
import { presenter } from './presenter.js';

const DOM = 'Polymères : choisir sa polymérisation';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────────────────────── ANA ─────────────────────────────
export const POLYM_ANA = [
  // [CHOIX] Erreur visée : croire qu'un monomère sans C=C peut faire une polyaddition.
  { id: 'polym-ana-voie', domaine: DOM, titre: 'Quelle voie pour le tétrafluoroéthylène ?',
    ...presenter({ contexte: 'On veut fabriquer le PTFE (revêtement antiadhésif) à partir du tétrafluoroéthylène, CF₂=CF₂.' }),
    q: 'Par quelle voie ce monomère polymérise-t-il ?', options: [
      V('Par polyaddition : sa double liaison C=C s’ouvre', 'Les monomères à C=C polymérisent par polyaddition, sans élimination de petite molécule.'),
      F('Par polycondensation, en éliminant du fluorure d’hydrogène HF', 'Il n’a pas de fonctions qui réagiraient deux à deux en éliminant une petite molécule.'),
      F('Il ne peut pas polymériser seul : il faut un diol', 'Un monomère à C=C polymérise seul.'),
      F('Par polycondensation avec de l’eau comme partenaire', 'L’eau n’est pas un monomère ; elle est parfois le sous-produit d’une polycondensation.'),
    ],
    justification: { q: 'Quel est le motif du PTFE ?', options: [
      F('CF₂=CF₂, le monomère lui-même', 'Dans le polymère, la double liaison a disparu.'),
      V('−CF₂−CF₂−', 'La double liaison s’est ouverte : deux liaisons simples relient le motif à ses voisins.'),
      F('−CF=CF−, en gardant une double liaison', 'Chaque carbone garde ses deux fluors ; la double liaison est devenue deux liaisons simples vers les voisins.'),
    ] } },

  // [CHOIX] Erreur visée : un triol donnerait seulement des chaînes plus longues.
  { id: 'polym-ana-triol', domaine: DOM, titre: 'Remplacer un diol par un triol',
    ...presenter({ contexte: 'Un polyester linéaire est fabriqué à partir d’acide téréphtalique (deux fonctions acide) et d’éthane-1,2-diol (deux fonctions alcool). On remplace le diol par du glycérol, qui porte trois fonctions alcool.' }),
    q: 'Quelle structure obtient-on ?', options: [
      F('Des chaînes linéaires plus longues, du même polyester', 'La troisième fonction permet de relier une troisième chaîne : ce n’est plus linéaire.'),
      F('Un mélange de monomères qui ne réagissent plus', 'Les fonctions acide et alcool réagissent toujours.'),
      V('Un réseau : chaque glycérol peut relier trois chaînes', 'Avec un monomère à trois fonctions, les chaînes se relient entre elles par des liaisons covalentes.'),
      F('Un polyamide, car le glycérol contient de l’azote', 'Le glycérol, C₃H₈O₃, ne contient pas d’azote.'),
    ],
    justification: { q: 'Que devient le comportement à chaud ?', options: [
      F('Il fond plus facilement, car les chaînes sont ramifiées', 'Un réseau covalent ne fond pas.'),
      V('Il ne fond plus : c’est un thermodurcissable', 'Le réseau empêche les chaînes de glisser.'),
      F('Il devient élastique, comme un caoutchouc', 'Avec autant de nœuds, le réseau est dense : il est rigide, pas élastique.'),
    ] } },

  // [CHOIX] Erreur visée : confondre déroulement en chaîne et par étapes.
  { id: 'polym-ana-deroulement', domaine: DOM, titre: 'À mi-réaction : en chaîne ou par étapes ?',
    ...presenter({ contexte: 'On arrête deux polymérisations à mi-chemin. Dans le réacteur 1 (polymérisation du styrène), on trouve beaucoup de monomères qui n’ont pas réagi et quelques très longues chaînes. Dans le réacteur 2 (acide adipique et hexane-1,6-diamine), presque plus de monomères, mais seulement de petites molécules de 2 à 6 motifs.' }),
    q: 'Quel réacteur correspond à une polymérisation par étapes ?', options: [
      F('Le réacteur 1, car ses chaînes grandissent par étapes', 'Dans le réacteur 1, quelques centres actifs ajoutent les monomères un à un : c’est une réaction en chaîne.'),
      V('Le réacteur 2 : toutes les molécules réagissent deux à deux', 'Par étapes, les monomères disparaissent vite mais les longues chaînes n’apparaissent qu’en fin de réaction.'),
      F('Les deux, car toute polymérisation se fait par étapes', 'La polymérisation radicalaire du styrène se fait en chaîne.'),
      F('Aucun des deux : par étapes, il n’y a plus de monomère dès le début', 'Les monomères réagissent progressivement, deux à deux.'),
    ],
    justification: { q: 'Que trouverait-on aussi dans le réacteur 2 ?', options: [
      V('De l’eau, éliminée à chaque liaison amide formée', 'Acide + amine → amide + eau.'),
      F('Des radicaux libres en bout de chaîne, comme pour le styrène', 'Les radicaux sont propres à la polymérisation radicalaire en chaîne.'),
      F('Du dihydrogène, libéré par les amines', 'C’est l’eau qui est éliminée.'),
    ] } },
  // [PLUS LOIN] (cours de Mme Bonnet, hors référentiel) Erreur visée : croire que les chaînes courtes pèsent sur M_w autant que sur Mₙ.
  { id: 'polym-ana-courtes', domaine: DOM, titre: 'Pour aller plus loin : des chaînes très courtes dans un lot',
    ...presenter({ contexte: 'Un lot de polymère contient surtout des chaînes de longueur moyenne. Une réaction mal arrêtée y ajoute un grand nombre de chaînes très courtes (quelques motifs), qui représentent pourtant une très faible part de la masse du lot.' }),
    q: 'Quelle masse molaire moyenne baisse le plus ?', options: [
      F('M_w, car les chaînes courtes sont légères', 'Dans M_w, chaque chaîne compte selon sa masse : des chaînes légères pèsent peu dans cette moyenne.'),
      V('M_n, car chaque chaîne y compte pour une', 'Les chaînes courtes sont nombreuses : elles tirent fortement vers le bas la moyenne en nombre.'),
      F('Aucune des deux : leur masse est trop faible', 'Leur nombre suffit à faire baisser Mₙ.'),
      F('Les deux baissent exactement de la même façon', 'Les deux moyennes ne pondèrent pas les chaînes de la même manière.'),
    ],
    justification: { q: 'Que devient l’indice de polymolécularité Ip = frac(M_w|M_n) ?', options: [
      V('Il augmente : la distribution s’élargit', 'Mₙ baisse beaucoup plus que M_w : le rapport augmente.'),
      F('Il diminue : le lot devient plus homogène', 'Ajouter des chaînes très différentes élargit la distribution.'),
      F('Il reste égal à 1', 'Ip = 1 seulement si toutes les chaînes ont la même masse molaire.'),
    ] } },

  // [PLUS LOIN] Erreur visée : penser qu'un Ip élevé est souhaitable pour des étalons de masse molaire.
  { id: 'polym-ana-etalon', domaine: DOM, titre: 'Pour aller plus loin : des étalons de masse molaire',
    ...presenter({ contexte: 'Un fournisseur vend des étalons de polystyrène pour la chromatographie d’exclusion stérique (une méthode qui trie les chaînes selon leur taille). Chaque étalon doit avoir une masse molaire bien définie, connue sur l’étiquette.' }),
    q: 'Quel indice de polymolécularité Ip le fournisseur doit-il viser ?', options: [
      F('Un indice proche de 0, le plus petit possible', 'Ip = frac(M_w|M_n) est toujours supérieur ou égal à 1.'),
      F('Un indice le plus grand possible', 'Un grand Ip veut dire des chaînes de longueurs très différentes : la masse molaire ne serait pas bien définie.'),
      V('Un indice très proche de 1', 'Toutes les chaînes ont alors presque la même masse molaire : l’étalon est presque monodispersé.'),
      F('Un indice égal à 2 exactement', 'Ip ≈ 2 correspond à une distribution large.'),
    ],
    justification: { q: 'Pour un tel étalon, comment sont Mₙ et M_w ?', options: [
      F('M_w vaut environ deux fois Mₙ', 'Ce serait Ip ≈ 2, une distribution large.'),
      F('M_w est nettement plus petite que Mₙ', 'M_w est toujours supérieure ou égale à Mₙ.'),
      V('Presque égales', 'Ip = frac(M_w|M_n) proche de 1 : les deux moyennes sont très voisines.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const POLYM_VAL = [
  P({ id: 'polym-val-dp', domaine: DOM, niveau: 2, titre: 'Un degré de polymérisation de 0,0007', plausible: false,
    ...presenter({ contexte: 'Un poly(chlorure de vinyle) (PVC), de motif C₂H₃Cl (M₀ = 62,5 g/mol), a une masse molaire moyenne M = 87 500 g/mol.',
      suite: 'Un élève écrit : « DP = 62,5 / 87 500 = 0,000 71. »' }),
    reperes: [['M₀', '62,5 g/mol'], ['M', '87 500 g/mol']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour un degré de polymérisation ?', aide: 'DP est le nombre moyen de motifs par chaîne.', conclusion: 'Un polymère compte des centaines à des dizaines de milliers de motifs par chaîne : DP ≈ 0,0007 est absurde.', options: [
      F('Moins de 1, car une chaîne est très légère', 'Une chaîne contient au moins un motif, et en réalité des milliers.'),
      F('Entre 1 et 10 motifs par chaîne', 'Ce serait un oligomère, pas un polymère.'),
      V('Des centaines à des milliers', 'C’est l’ordre de grandeur usuel.'),
    ] },
    ver: 'Le rapport est inversé : DP = frac(M|M₀) = frac(87 500|62,5) = 1 400.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('M₀ est faux : il faut compter le chlore deux fois', 'M₀ = 2 × 12,0 + 3 × 1,0 + 35,5 = 62,5 g/mol est juste.'),
      V('Il a inversé le rapport : M au numérateur', 'DP = frac(M|M₀).'),
      F('Il fallait multiplier M par M₀', 'On divise : M = DP × M₀.'),
    ] }),

  P({ id: 'polym-val-eau', domaine: DOM, niveau: 1, titre: 'De l’eau formée par polyaddition ?', plausible: false,
    ...presenter({ contexte: 'On polymérise le méthacrylate de méthyle, CH₂=C(CH₃)−COO−CH₃, pour obtenir du PMMA (verre organique).',
      suite: 'Un élève écrit : « À chaque liaison formée entre deux motifs, une molécule d’eau est éliminée. »' }),
    reperes: [['Monomère', 'CH₂=C(CH₃)−COO−CH₃'], ['Voie', 'à trouver']],
    estimation: { q: 'Quelle partie du monomère réagit ?', aide: 'Cherchez une double liaison C=C.', conclusion: 'C’est la double liaison C=C : polyaddition, aucune petite molécule n’est éliminée.', options: [
      V('La double liaison C=C', 'Elle s’ouvre et relie les motifs.'),
      F('La fonction ester, qui libère du méthanol', 'L’ester reste intact, sur le côté de la chaîne.'),
      F('Les groupes CH₃, qui s’associent deux à deux', 'Ils ne participent pas à la polymérisation.'),
    ] },
    ver: 'Le PMMA est obtenu par polyaddition : la double liaison C=C s’ouvre, tous les atomes du monomère restent dans le polymère. Aucune eau n’est formée.',
    q2: 'Quelle confusion a faite l’élève ?',
    options: [
      F('Il a confondu PMMA et PVC, deux polyadditions', 'Le PVC est aussi obtenu par polyaddition, sans élimination.'),
      F('Il a oublié qu’il faut un catalyseur', 'Ce n’est pas la question : l’eau n’apparaît pas.'),
      V('Il a pris une polyaddition pour une polycondensation', 'Seule la polycondensation élimine une petite molécule.'),
    ] }),

  P({ id: 'polym-val-pet-ok', domaine: DOM, niveau: 1, titre: 'Le PET : un polyester linéaire', plausible: true,
    ...presenter({ contexte: 'Le PET est fabriqué à partir d’acide téréphtalique, HOOC−C₆H₄−COOH, et d’éthane-1,2-diol, HO−CH₂−CH₂−OH.',
      suite: 'Un élève écrit : « C’est une polycondensation : les fonctions acide et alcool forment des liaisons ester en éliminant de l’eau ; chaque monomère a deux fonctions, donc les chaînes sont linéaires et le PET est un thermoplastique. »' }),
    reperes: [['Fonctions du diacide', '2'], ['Fonctions du diol', '2']],
    estimation: { q: 'Acide carboxylique + alcool : quelle fonction se forme ?', aide: 'C’est la réaction d’estérification.', conclusion: 'Un ester, avec élimination d’eau : le raisonnement de l’élève est cohérent.', options: [
      F('Une fonction amide', 'Il faudrait une amine.'),
      V('Une fonction ester', 'Acide + alcool → ester + eau.'),
      F('Une double liaison C=C', 'Ce n’est pas une polyaddition.'),
    ] },
    ver: 'Tout est juste : polycondensation, liaisons ester, eau éliminée, deux fonctions par monomère donc chaînes linéaires : un thermoplastique (on le moule, on le recycle).',
    q2: 'Que changerait le remplacement du diol par un triol ?',
    options: [
      V('On obtiendrait un réseau : un thermodurcissable', 'Le triol relie trois chaînes.'),
      F('Rien, car il y a toujours des liaisons ester', 'La structure change : réseau au lieu de chaînes.'),
      F('On obtiendrait un polyamide', 'Il n’y a pas d’amine.'),
    ] }),
  // [PLUS LOIN] (hors référentiel) Ip < 1 est impossible.
  P({ id: 'polym-val-ip', domaine: DOM, niveau: 1, titre: 'Pour aller plus loin : un indice de polymolécularité de 0,79', plausible: false,
    ...presenter({ contexte: 'Un élève analyse un lot de polymère composé de chaînes de longueurs différentes.',
      suite: 'Il écrit : « M_n = 52 000 g/mol ; M_w = 41 000 g/mol ; Ip = frac(M_w|M_n) ≈ 0,79. »' }),
    reperes: [['M_n annoncée', '52 000 g/mol'], ['M_w annoncée', '41 000 g/mol']],
    estimation: { q: 'Comment se placent M_w et Mₙ pour un même lot ?', aide: 'Dans M_w, les chaînes lourdes comptent davantage.', conclusion: 'M_w ≥ Mₙ, donc Ip ≥ 1 : un indice de 0,79 est impossible.', options: [
      V('M_w est toujours supérieure ou égale à Mₙ', 'Les chaînes lourdes comptent plus dans M_w.'),
      F('M_w est toujours plus petite que Mₙ', 'C’est l’inverse.'),
      F('Les deux peuvent se placer dans n’importe quel ordre', 'M_w ≥ Mₙ pour tout lot.'),
    ] },
    ver: 'Ip ne peut pas être inférieur à 1. L’élève a probablement échangé les deux moyennes : avec M_w = 52 000 g/mol et Mₙ = 41 000 g/mol, Ip ≈ 1,27.',
    q2: 'Quelle est l’erreur la plus probable ?',
    options: [
      V('Il a échangé Mₙ et M_w', 'Avec les valeurs échangées, Ip ≈ 1,27 : c’est plausible.'),
      F('Il a oublié de convertir en kg/mol', 'Ip est sans unité : la conversion ne change pas le rapport.'),
      F('Il fallait faire la différence M_w − Mₙ', 'Ip est un rapport, pas une différence.'),
    ] }),

  P({ id: 'polym-val-ip-ok', domaine: DOM, niveau: 2, titre: 'Pour aller plus loin : un lot à deux populations', plausible: true,
    ...presenter({ contexte: 'Un lot de polymère (inventé) contient 400 chaînes de 15 000 g/mol et 100 chaînes de 60 000 g/mol.',
      suite: 'Un élève écrit : « M_n = frac(400 × 15 000 + 100 × 60 000|500) = 24 000 g/mol ; M_w = frac(400 × 15 000² + 100 × 60 000²|12 000 000) = 37 500 g/mol ; Ip ≈ 1,56. »' }),
    reperes: [['Populations', '400 × 15 000 g/mol ; 100 × 60 000 g/mol'], ['M_n annoncée', '24 000 g/mol']],
    estimation: { q: 'Entre quelles valeurs doit se trouver Mₙ ?', aide: 'Une moyenne est comprise entre la plus petite et la plus grande valeur.', conclusion: 'Mₙ = 24 000 g/mol est entre 15 000 et 60 000 g/mol, plus près de 15 000 car les chaînes courtes sont les plus nombreuses : c’est cohérent.', options: [
      F('Au-dessus de 60 000 g/mol', 'Une moyenne ne dépasse pas la plus grande valeur.'),
      V('Entre 15 000 et 60 000 g/mol, plus près de 15 000', 'Les chaînes de 15 000 g/mol sont quatre fois plus nombreuses.'),
      F('Exactement à mi-chemin des deux masses molaires', 'Ce serait la moyenne non pondérée, qui ignore le nombre de chaînes.'),
    ] },
    ver: 'Tout est juste : Σ Nᵢ·Mᵢ = 12 000 000 g/mol, Mₙ = 24 000 g/mol, Σ Nᵢ·Mᵢ² = 4,5 × 10¹¹ (g/mol)², M_w = 37 500 g/mol, Ip ≈ 1,56 ≥ 1.',
    q2: 'Que vaudrait Ip si les 500 chaînes avaient toutes la même masse molaire ?',
    options: [
      F('0, car il n’y aurait plus de dispersion', 'Ip = frac(M_w|M_n) n’est jamais inférieur à 1.'),
      V('Exactement 1 : le lot serait monodispersé', 'Si toutes les chaînes sont identiques, M_w = Mₙ.'),
      F('2, la valeur la plus courante', 'Ip ≈ 2 correspond à une distribution large.'),
    ] }),
];

// ───────────────────────────── S'APP (situation) ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const BESOINS = [
  { b: 'une fibre textile solide, filée à l’état fondu, avec des liaisons hydrogène entre les chaînes', bon: 'acide adipique + hexane-1,6-diamine', pourquoi: 'polyamide linéaire : il fond (filage) et ses groupes −CO−NH− forment des liaisons hydrogène' },
  { b: 'un vernis qui durcit en un réseau infusible', bon: 'acide téréphtalique + glycérol', pourquoi: 'le triol relie les chaînes en réseau : thermodurcissable' },
  { b: 'un film d’emballage obtenu sans élimination de petite molécule', bon: 'éthylène seul', pourquoi: 'polyaddition de l’éthylène : rien n’est éliminé' },
];
export const POLYM_SIT = [
  {
    id: 'polym-sapp-choix', domaine: DOM, niveau: 2, titre: 'Polymérisation : choisir les monomères d’un cahier des charges',
    construire: () => {
      const c = tire(BESOINS);
      const tous = ['acide adipique + hexane-1,6-diamine', 'acide téréphtalique + glycérol', 'éthylène seul', 'acide téréphtalique + éthane-1,2-diol'];
      return {
        enonce: `Un laboratoire veut obtenir ${c.b}. Il dispose des monomères ci-dessous.`,
        tableau: { entetes: ['Monomère', 'Formule', 'Fonctions'], lignes: [['éthylène', 'CH₂=CH₂', 'double liaison C=C'], ['acide adipique', 'HOOC−(CH₂)₄−COOH', '2 acides'], ['acide téréphtalique', 'HOOC−C₆H₄−COOH', '2 acides'], ['hexane-1,6-diamine', 'H₂N−(CH₂)₆−NH₂', '2 amines'], ['éthane-1,2-diol', 'HO−CH₂−CH₂−OH', '2 alcools'], ['glycérol', 'HO−CH₂−CH(OH)−CH₂−OH', '3 alcools']] },
        etapes: [
          { id: 'exige', titre: 'Ce qui est exigé', q: 'Quelle colonne du tableau aide le plus à choisir ?', aide: 'La voie de polymérisation et la structure dépendent de ce qui réagit dans chaque monomère.',
            o: [F('La formule complète, pour calculer la masse molaire', 'La masse molaire ne dit pas comment le monomère réagit.'), V('La colonne « Fonctions »', 'Elle dit si le monomère peut faire une polyaddition (C=C) ou une polycondensation, et avec combien de fonctions.'), F('Le nom du monomère, qui indique la famille', 'Le nom aide, mais c’est la nature et le nombre des fonctions qui comptent.')] },
          { id: 'choix', titre: 'Le choix', q: 'Quels monomères choisir ?', aide: 'C=C : polyaddition. Acide + amine : amide. Acide + alcool : ester. Trois fonctions : réseau.',
            o: tous.map(t => (t === c.bon ? V(t, `Oui : ${c.pourquoi}.`) : F(t, t === 'éthylène seul' ? 'Polyaddition : polyéthylène, sans liaisons hydrogène ni réseau.' : t.includes('glycérol') ? 'Le triol donne un réseau infusible.' : t.includes('diamine') ? 'Diacide + diamine : polyamide linéaire, avec élimination d’eau.' : 'Diacide + diol : polyester linéaire, avec élimination d’eau.'))) },
        ],
        retenir: ['Pour choisir les monomères : la nature des fonctions fixe la voie et la liaison (C=C : polyaddition ; acide + amine : amide ; acide + alcool : ester) ; leur nombre fixe la structure (deux : linéaire ; trois : réseau).'],
      };
    },
  },  // [PLUS LOIN] (cours de Mme Bonnet, hors référentiel) : quelles données pour calculer Ip ?
  {
    id: 'polym-sapp-moyennes', domaine: DOM, niveau: 2, titre: 'Pour aller plus loin : quelles données pour calculer Ip ?',
    construire: () => {
      const lot = tire([{ nom: 'A', pops: [['300', '20 000'], ['150', '60 000'], ['50', '150 000']] }, { nom: 'B', pops: [['500', '10 000'], ['200', '40 000'], ['100', '90 000']] }]);
      return {
        enonce: `Pour aller plus loin. Un technicien doit calculer l’indice de polymolécularité Ip du lot ${lot.nom} d’un polymère. La fiche du lot donne les informations ci-dessous.`,
        tableau: { entetes: ['Information', `Lot ${lot.nom}`], lignes: [['Nombre de chaînes de chaque population', lot.pops.map(p => p[0]).join(' ; ')], ['Masse molaire de chaque population (g/mol)', lot.pops.map(p => p[1]).join(' ; ')], ['Température de transition vitreuse', '100 °C'], ['Masse volumique', '1,05 g/cm³'], ['Masse du lot livré', '25 kg']] },
        etapes: [
          { id: 'exige', titre: 'Les données utiles', q: 'Quelles informations faut-il pour calculer Mₙ et M_w ?', aide: 'Les deux moyennes s’écrivent avec les Nᵢ et les Mᵢ seulement.',
            o: [F('La masse du lot livré et la masse volumique', 'Elles ne disent rien de la répartition des longueurs de chaîne.'), V('Le nombre de chaînes et la masse molaire de chaque population', 'Mₙ et M_w ne dépendent que des Nᵢ et des Mᵢ.'), F('La température de transition vitreuse', 'Elle dépend du polymère, mais ne sert pas à calculer les moyennes.')] },
          { id: 'choix', titre: 'La démarche', q: 'Dans quel ordre calculer ?', aide: 'Ip = frac(M_w|M_n).',
            o: [V('Calculer Mₙ et M_w, puis Ip = frac(M_w|M_n)', 'Ip est le rapport des deux moyennes.'), F('Faire la moyenne des trois masses molaires, puis la diviser par 3', 'Une moyenne non pondérée ignore le nombre de chaînes.'), F('Diviser la masse du lot livré par le nombre de chaînes', 'La masse du lot ne sert pas au calcul de Ip.')] },
        ],
        retenir: ['Mₙ, M_w et Ip ne dépendent que de la répartition des chaînes : le nombre Nᵢ et la masse molaire Mᵢ de chaque population.'],
      };
    },
  },
];
