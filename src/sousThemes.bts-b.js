// ═══════════════════════════════════════════════════════════════════════════
//  SOUS-THÈMES des chapitres BTS Métiers de la chimie « bts-mecanismes », « bts-cinetique », « bts-solubilite », « bts-films »,
//  « bts-rheologie », « bts-tensioactifs » et « bts-plans » (lot 2). Même structure que SOUS_THEMES (voir sousThemes.js).
//  Chaque sous-thème correspond à une capacité exigible du référentiel du BTS MC (S6 Synthèse, S7 Formulation) ; la capacité est
//  reprise au plus près du texte du référentiel. Exercices ajoutés : voir src/simulations/exosBtsB.js.
// ═══════════════════════════════════════════════════════════════════════════
const A = (...ids) => ids.map(i => `37:prevoir:${i}`);          // ANA : prévoir sans calculer
const VV = (...ids) => ids.map(i => `77:plausible:${i}`);       // VAL : ça paraît plausible ?
const S = (...ids) => ids.map(i => `34:${i}`);                  // S'APP : comprendre une situation (ou énoncé)
const R = (...ids) => ids.map(i => `36:${i}`);                  // REA : calcul

export default {
  // ───────────────────────── S6 · Synthèse : mécanismes réactionnels ─────────────────────────
  'bts-mecanismes': [
    { id: 'type', nom: 'Reconnaître le type de réaction', capacite: 'Reconnaître, dans un mécanisme réactionnel, une addition, une substitution, une élimination, une insertion, une réaction acide-base ou une transposition.',
      refs: [...S('tr-type'), ...A('tr-ana-transposition', 'tr-ana-e1-acidebase'), ...VV('tr-val-addition-substitution')] },
    { id: 'sn-e', nom: 'Substitution ou élimination ?', capacite: 'Extraire d’un mécanisme les informations qui expliquent la formation du produit d’intérêt et des sous-produits : substitution ou élimination selon le substrat, le réactif et la température.',
      refs: S('sn-meca', 'sn-conditions') },
    { id: 'etape-lente', nom: 'L’étape lente et la loi de vitesse', capacite: 'Relier le mécanisme (une ou deux étapes, étape cinétiquement déterminante) à la loi de vitesse, pour prévoir les paramètres d’influence sur la cinétique.',
      refs: [...S('sn-ordre'), ...A('sn-ana-etape-lente'), ...VV('sn-val-sn2-ordre')] },
    { id: 'profil', nom: 'Lire un profil de réaction', capacite: 'Extraire d’un profil de réaction les informations permettant d’expliquer la formation d’un produit : intermédiaire de réaction, états de transition, étape cinétiquement déterminante.',
      refs: S('sn-profil', 'tr-profil') },
    { id: 'carbocation', nom: 'Carbocation et transposition', capacite: 'Extraire d’un mécanisme les informations qui expliquent la formation d’un produit d’intérêt et d’un sous-produit : intermédiaire carbocation, transposition (migration 1,2).',
      refs: S('tr-carbocation', 'tr-produits') },
    { id: 'bromonium', nom: 'Addition de Br₂ : l’ion bromonium', capacite: 'Reconnaître une addition et identifier l’intermédiaire de réaction (ion bromonium) qui explique que l’addition se fasse en anti.',
      refs: S('br-test', 'br-meca') },
    { id: 'stereo', nom: 'Stéréochimie du produit', capacite: 'Extraire d’un mécanisme la ou les sélectivité(s) observée(s) : inversion ou racémique, stéréospécificité, addition syn ou anti.',
      refs: S('sn-stereo', 'br-stereo', 'br-cyclo') },
  ],

  // ───────────────────────── S6 · Synthèse : produit majoritaire, facteurs cinétique et thermodynamique ─────────────────────────
  'bts-protocoles': [
    { id: 'proto-materiel', nom: 'Adapter le matériel à la transformation : à froid, à l’abri de l’humidité, en éliminant l’eau', capacite: 'Identifier ou adapter le matériel nécessaire à la transformation à réaliser ; choisir le(s) paramètre(s) qui permet(tent) d’augmenter le rendement d’une transformation.',
      refs: ['34:btsmont-acylation-froid', '34:btsmont-deanstark-acetal'] },
    { id: 'proto-extraction', nom: 'Extraire : liquide-liquide (lavage, relargage) et solide-liquide (Soxhlet)', capacite: 'Mettre en œuvre une extraction au laboratoire en respectant les règles de sécurité ; choisir la nature et la quantité d’un solvant d’extraction en minimisant les impacts environnementaux.',
      refs: ['34:btsmont-lavage-dcm', '34:btsmont-soxhlet'] },
    { id: 'proto-extraction-bilan', nom: 'Extraction liquide-liquide : partage, extractions successives, bilan de matière, procédé continu', capacite: 'Réaliser le bilan de matière d’un procédé d’extraction. ; Choisir la nature et la quantité d’un solvant d’extraction en minimisant les impacts environnementaux. ; Adapter un protocole expérimental d’extraction liquide-liquide à l’échelle industrielle pour la conduite d’une opération d’extraction discontinue ou continue.',
      refs: ['37:prevoir:ell-ana-fractionner', '37:prevoir:ell-ana-k', '37:prevoir:ell-ana-volume-eau', '37:prevoir:ell-ana-continu', '77:plausible:ell-val-somme', '77:plausible:ell-val-ok', '77:plausible:ell-val-quantites', '77:plausible:ell-val-continu', '34:ell-sapp-ampoule', '36:ell-calcul'] },
    { id: 'proto-distillation', nom: 'Distiller à pression normale ou réduite', capacite: 'En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole de distillation à pression normale ou réduite.',
      refs: ['34:btsmont-fractionnee', '34:btsmont-distillation-vide', '34:vap-sapp-donnees', ...A('vap-ana-evaporateur', 'vap-ana-fin'), ...VV('vap-val-vide')] },
    { id: 'proto-entrainement', nom: 'Deux liquides non miscibles : diagramme isobare, entraînement à la vapeur, hydrodistillation', capacite: 'Diagrammes liquide-vapeur avec miscibilité totale, partielle ou nulle à l’état liquide ; Choisir la méthode de purification la plus adaptée pour une espèce chimique donnée.',
      refs: [...A('vap-ana-octane', 'vap-ana-quantites', 'vap-ana-glycerol'), ...VV('vap-val-moles', 'vap-val-chloro-ok', 'vap-val-palier'), ...R('vap-calcul')] },
    { id: 'proto-solvant-recrist', nom: 'Choisir le solvant de recristallisation ; isoler une espèce par précipitation', capacite: 'Recenser les données physicochimiques d’un solvant afin de choisir celui qui est le mieux adapté à : - la purification d’une espèce chimique ; ; Choisir des conditions expérimentales pour isoler une espèce chimique par précipitation. ; Adapter la nature et la quantité d’un solvant pour minimiser les impacts environnementaux.',
      refs: [...A('brec-ana-solvant', 'brec-ana-amine', 'brec-ana-volume'), ...VV('brec-val-unite'), '34:brec-sapp-donnees', ...R('brec-calcul')] },
    { id: 'proto-recrist-purete', nom: 'Recristalliser : filtration à chaud, refroidissement, lavage, pureté ; cristallisation industrielle', capacite: 'En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole : - de recristallisation ; ; Adapter un protocole de purification d’un solide pour proposer une opération de cristallisation à l’échelle industrielle. ; contrôler la pureté du produit synthétisé.',
      refs: [...A('brec-ana-filtration', 'brec-ana-cuve', 'brec-ana-lavage'), ...VV('brec-val-ok', 'brec-val-plus100', 'brec-val-fusion')] },
    { id: 'proto-purifier-solide', nom: 'Purifier : recristallisation et chromatographie sur colonne', capacite: 'Proposer et mettre en œuvre un protocole de recristallisation ou de séparation par chromatographie sur colonne ; choisir la méthode de purification la plus adaptée.',
      refs: ['36:bts-rendement-guide', '34:btsmont-recristallisation', '34:btsmont-colonne'] },
    { id: 'proto-rectification', nom: 'Rectifier : bilans de matière, débits et taux de reflux', capacite: 'Adapter un protocole de purification d’une espèce chimique par distillation afin de proposer une opération de rectification discontinue ou continue à l’échelle industrielle. ; Effectuer un bilan de matière sur un procédé de rectification.',
      refs: ['37:prevoir:rect-ana-purete', '37:prevoir:rect-ana-reflux', '37:prevoir:rect-ana-alimentation', '37:prevoir:rect-ana-richesse', '77:plausible:rect-val-ecarts', '77:plausible:rect-val-ferme', '77:plausible:rect-val-vapeur', '77:plausible:rect-val-taux', '34:rect-sapp-bilan', '36:rect-calcul'] },
  ],
  // ───────────────────────── S6 · Synthèse : les polymères ─────────────────────────
  'bts-polymeres': [
    { id: 'poly-voie', nom: 'Choisir la polymérisation et les monomères : polyaddition ou polycondensation', capacite: 'Choisir le type de réaction de polymérisation et la nature du ou des monomère(s) mis en jeu afin d’obtenir les propriétés physico-chimiques souhaitées dans le cahier des charges',
      refs: ['37:prevoir:polym-ana-voie', '37:prevoir:polym-ana-triol', '37:prevoir:polym-ana-deroulement', '77:plausible:polym-val-eau', '77:plausible:polym-val-pet-ok', '34:polym-sapp-choix'] },
    { id: 'poly-dp', nom: 'Motif et degré de polymérisation', capacite: 'Choisir le type de réaction de polymérisation et la nature du ou des monomère(s) mis en jeu (motif, degré de polymérisation, notions du cours)',
      refs: ['77:plausible:polym-val-dp', '36:polym-dp'] },
    { id: 'poly-masses', nom: 'Pour aller plus loin : masses molaires moyennes et indice de polymolécularité', capacite: 'Pour aller plus loin (cours du lycée, hors référentiel) : masses molaires moyennes en nombre et en masse, indice de polymolécularité, degrés de polymérisation moyens.',
      refs: ['37:prevoir:polym-ana-courtes', '37:prevoir:polym-ana-etalon', '77:plausible:polym-val-ip', '77:plausible:polym-val-ip-ok', '34:polym-sapp-moyennes', '36:polym-moy'] },
    { id: 'poly-structure', nom: 'Chaînes libres ou réseau : thermoplastique, élastomère, thermodurcissable', capacite: 'Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné',
      refs: ['37:prevoir:spoly-ana-recyclage', '37:prevoir:spoly-ana-hydrogene', '77:plausible:spoly-val-refondre', '77:plausible:spoly-val-joint', '34:spoly-sapp-essais'] },
    { id: 'poly-solvant', nom: 'Dissoudre ou gonfler : chaînes libres et réseaux dans un solvant', capacite: 'Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné (notion : gonflement – solubilité)',
      refs: ['37:prevoir:spoly-ana-vulcanisation', '37:prevoir:spoly-ana-brut', '77:plausible:spoly-val-gonflement'] },
    { id: 'poly-dsc', nom: 'Lire un thermogramme DSC : transition vitreuse, cristallisation, fusion', capacite: 'Analyser un thermogramme (DSC) pour déterminer une température de transition vitreuse.',
      refs: ['34:dsc-sapp-lecture', '37:prevoir:dsc-ana-amorphe', '37:prevoir:dsc-ana-trempe', '77:plausible:dsc-val-pic', '77:plausible:dsc-val-mihauteur', '77:plausible:dsc-val-sens'] },
    { id: 'poly-proprietes', nom: 'Relier T_g et T_f à l’état du matériau et à un cahier des charges', capacite: 'Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné',
      refs: ['34:dsc-sapp-fiche', '37:prevoir:dsc-ana-plastifiant', '37:prevoir:dsc-ana-pp'] },
    { id: 'poly-vieillissement', nom: 'Vieillissement : facteurs de dégradation et stabilisants', capacite: 'Identifier les facteurs agissant sur la dégradation d’un polymère pour contrôler son vieillissement.',
      refs: ['37:prevoir:pfin-ana-uv', '37:prevoir:pfin-ana-stabilisant'] },
    { id: 'poly-fin-de-vie', nom: 'Fin de vie : recyclage, valorisation énergétique, biodégradabilité', capacite: 'Extraire et exploiter des informations sur les modalités de retraitement et de valorisation d’un polymère.',
      refs: ['37:prevoir:pfin-ana-pla', '77:plausible:pfin-val-pmma', '77:plausible:pfin-val-melange', '34:pfin-sapp-dechet'] },
  ],
  'bts-cinetique': [
    { id: 'bcin-suivi', nom: 'Suivre une transformation : choisir la technique, estimer la durée d’une synthèse', capacite: 'Choisir une technique d’analyse pour suivre l’évolution temporelle d’une transformation chimique et estimer la durée d’une synthèse.',
      refs: [...A('bcin-ana-technique', 'bcin-ana-duree'), ...VV('bcin-val-duree')] },
    { id: 'bcin-loi', nom: 'Loi de vitesse : ordres, dégénérescence de l’ordre, constante de vitesse', capacite: 'Exploiter une loi de vitesse afin de prévoir les paramètres d’influence sur la cinétique d’une transformation.',
      refs: [...A('bcin-ana-exces', 'bcin-ana-limitant'), ...VV('bcin-val-unite', 'bcin-val-ok'), '34:bcin-sapp-donnees', ...R('bcin-calcul')] },
    { id: 'bcin-arrhenius', nom: 'Chocs efficaces, température et loi d’Arrhenius ; choisir les paramètres', capacite: 'Relier la vitesse d’une réaction à la fréquence des chocs efficaces entre les entités chimiques au niveau microscopique. ; Choisir le(s) paramètre(s) qui permet(tent) d’améliorer la cinétique d’une transformation.',
      refs: [...A('bcin-ana-dilution', 'bcin-ana-parametre'), ...VV('bcin-val-celsius')] },
    { id: 'eqt-thermo', nom: 'Enthalpie, entropie et enthalpie libre de réaction avec les tables ; K° et température', capacite: 'À l’aide de données tabulées, déterminer l’enthalpie standard de réaction afin de prévoir l’influence de la température sur le rendement d’une réaction et afin d’adapter les échangeurs thermiques aux réacteurs. ; À l’aide de données tabulées, déterminer une entropie standard de réaction. ; À l’aide de données tabulées, déterminer une enthalpie libre standard de réaction à une température donnée. ; Relier l’enthalpie libre standard de réaction à la constante thermodynamique d’équilibre.',
      refs: ['37:prevoir:eqt-ana-chauffer', '77:plausible:eqt-val-unites', '77:plausible:eqt-val-celsius', '77:plausible:eqt-val-ok', '34:eqt-sapp-tables', '36:eqt-calcul'] },
    { id: 'eqt-optimiser', nom: 'Optimiser le rendement : pression, catalyseur, sens d’évolution (Qr et K°)', capacite: 'Choisir le(s) paramètre(s) qui permet(tent) d’augmenter le rendement d’une transformation. ; Prévoir le sens d’évolution spontanée d’un système physicochimique par comparaison de Qr et K°.',
      refs: ['37:prevoir:eqt-ana-pression', '37:prevoir:eqt-ana-catalyseur', '77:plausible:eqt-val-sens'] },
    { id: 'ctl-nature', nom: 'Catalyse homogène, hétérogène ou enzymatique : reconnaître, surface, empoisonnement, catalyse biphasique', capacite: 'Identifier la nature de la catalyse mise en jeu dans une synthèse. ; Extraire et exploiter des informations sur les procédés industriels catalysés et biocatalysés. ; Expliquer l’intérêt de la catalyse biphasique dans un procédé industriel pour améliorer la protection de l’environnement.',
      refs: ['37:prevoir:ctl-ana-biphasique', '37:prevoir:ctl-ana-surface', '37:prevoir:ctl-ana-poison', '77:plausible:ctl-val-equilibre'] },
    { id: 'ctl-enzyme-cycle', nom: 'Catalyse enzymatique et spécificité lue dans un cycle catalytique', capacite: 'Identifier une synthèse mettant en jeu une catalyse enzymatique et en citer les principales caractéristiques et les avantages. ; Extraire d’un cycle catalytique donné les informations permettant d’expliquer la formation d’un produit principal et de sous-produits ainsi que la spécificité (syn, anti, régiosélectivité, …).',
      refs: ['37:prevoir:ctl-ana-lessive', '37:prevoir:ctl-ana-syn', '77:plausible:ctl-val-enzyme-chaud'] },
    { id: 'ctl-cout', nom: 'Efficacité d’un catalyseur et coût de production : nombre de cycles, réutilisation', capacite: 'Relier l’efficacité d’un catalyseur au coût d’une production',
      refs: ['77:plausible:ctl-val-ton-unites', '77:plausible:ctl-val-ton-ok', '77:plausible:ctl-val-cout', '34:ctl-sapp-cout', '36:ctl-calcul'] },
    { id: 'allylique', nom: 'Deux produits d’un diène conjugué', capacite: 'Extraire d’un mécanisme les informations permettant d’expliquer la formation d’un produit d’intérêt et d’un sous-produit : carbocation allylique, addition 1,2 et addition 1,4.',
      refs: [...S('cinet-diene'), ...A('cinet-ana-non-conjugue')] },
    { id: 'profil', nom: 'Lire un profil à deux produits', capacite: 'Extraire d’un profil de réaction les informations qui expliquent la formation de deux produits : barrières d’activation, stabilité des produits.',
      refs: [...S('cinet-profil'), ...VV('cinet-val-stable-rapide')] },
    { id: 'conditions', nom: 'Contrôle cinétique ou thermodynamique', capacite: 'Produit majoritaire : facteurs temps et température. Exploiter les conditions expérimentales (température, durée) pour savoir quel produit domine.',
      refs: ['36:bts-arrhenius-guide', ...S('cinet-conditions'), ...A('cinet-ana-froid-long')] },
    { id: 'equilibre', nom: 'La composition à l’équilibre', capacite: 'Exploiter les conditions expérimentales pour rendre compte du produit majoritaire obtenu à l’équilibre.',
      refs: ['36:bts-keq-guide', ...S('cinet-equilibre'), ...VV('cinet-val-equilibre-egal')] },
  ],

  // ───────────────────────── S7 · Formulation : comment solubiliser des matières premières ? ─────────────────────────
  'bts-solubilite': [
    { id: 'hansen', nom: 'Les paramètres de Hansen et la sphère de solubilité', capacite: 'Paramètre de solubilité, système de Hansen : exploiter un diagramme de solubilité (les trois paramètres δD, δP, δH, le centre et le rayon R₀ de la sphère).',
      refs: [...S('for-hansen-sapp-donnees'), ...A('for-hansen-r0')] },
    { id: 'red', nom: 'Distance de Hansen et RED', capacite: 'Exploiter un diagramme de solubilité : calculer et lire la distance Ra et le RED = Ra / R₀ pour savoir si un solvant dissout un polymère.',
      refs: [...A('for-hansen-red'), ...VV('for-hansen-ra-sans-racine', 'for-hansen-red-ethanol-ok')] },
    { id: 'melange', nom: 'Formuler un mélange de solvants', capacite: 'Exploiter un diagramme de solubilité pour formuler un mélange de solvants (paramètres du mélange pondérés par les fractions volumiques).',
      refs: [...A('for-hansen-melange'), ...VV('for-hansen-melange-moyenne-red')] },
    { id: 'volatilite', nom: 'Volatilité des solvants et séchage', capacite: 'Expliquer le choix des solvants en tenant compte de leur volatilité (taux d’évaporation, solvants lourds, légers et moyens) ; expliquer l’évolution des propriétés du produit formulé lors du séchage.',
      refs: [...A('for-solv-ana-pinceau', 'for-solv-ana-sechage-melange', 'vcov-ana-encre', 'vcov-ana-retardateur', 'vcov-ana-toluene', 'vcov-ana-epaisseur'), ...VV('vcov-val-inverse', 'vcov-val-teb', 'vcov-val-sec')] },
    { id: 'cov', nom: 'Le taux de COV', capacite: 'Évaluer un taux de COV à partir de la constitution du produit formulé.',
      refs: [...S('for-cov-sapp-formule', 'vcov-sapp-donnees'), ...A('vcov-ana-plastifiant'), ...VV('for-cov-val-eau', 'vcov-val-gl-ok', 'vcov-val-plastifiant'), ...R('vcov-calcul')] },
  ],

  // ───────────────────────── S7 · Formulation : comment se forment les films ? ─────────────────────────
  'bts-films': [
    { id: 'extrait-sec', nom: 'Extrait sec et film sec', capacite: 'Évaluer quelques grandeurs caractéristiques d’un produit formulé : extrait sec.',
      refs: [...VV('for-val-extrait-sec')] },
    { id: 'mode', nom: 'Séchage physique ou chimique ?', capacite: 'Identifier le mode de séchage à partir de la nature de la matière filmogène ; expliquer le choix d’une matière filmogène selon les propriétés recherchées.',
      refs: [...A('sec-ana-mode-nitro', 'sec-ana-choix-pu'), ...VV('sec-val-photo-ombre')] },
    { id: 'latex', nom: 'Séchage d’un latex : coalescence', capacite: 'Séchage physique (coalescence et fusion des dispersions acryliques et vinyliques) ; expliquer le choix des additifs selon le mode de séchage : agents de coalescence.',
      refs: A('for-tmff') },
    { id: 'oxydant', nom: 'Séchage oxydant : siccatif et anti-peau', capacite: 'Séchage chimique (siccativation des huiles siccatives et résines alkydes) ; expliquer le choix des additifs selon le mode de séchage : siccatifs et antipeaux.',
      refs: ['36:bts-fox-guide', ...A('for-lasure-siccatif'), ...VV('for-lasure-antipeau-seche-plus-vite')] },
    { id: 'durcisseur', nom: 'Bicomposant : la quantité de durcisseur', capacite: 'Évaluer la quantité de durcisseur à employer à partir des poids équivalents (séchage chimique par réaction entre deux composants : polyuréthanes et époxy).',
      refs: [...S('sec-sapp-durcisseur'), ...A('sec-ana-durcisseur-exces'), ...VV('sec-val-durcisseur-inverse')] },
    { id: 'cpv', nom: 'CPV, CPVC et aspect du film', capacite: 'Évaluer la concentration pigmentaire volumique (CPV) ; établir un lien entre le brillant et les caractéristiques d’une formule (CPV, CPVC).',
      refs: A('for-cpvc', 'for-aspect-cpv', 'for-prise-huile') },
  ],

  // ───────────────────────── S7 · Formulation : propriétés rhéologiques ─────────────────────────
  'bts-rheologie': [
    { id: 'grandeurs', nom: 'Gradient, contrainte et viscosité', capacite: 'Gradient de vitesse, contrainte de cisaillement, viscosité dynamique : mettre en œuvre une méthode de contrôle de la rhéologie (viscosimétrie).',
      refs: [...A('rhc-ana-newton'), ...VV('rhc-val-conversion'), ...R('rhc-calcul')] },
    { id: 'comportements', nom: 'Reconnaître le comportement d’un fluide', capacite: 'Identifier à partir de rhéogrammes (courbe de viscosité, courbe d’écoulement) les comportements : newtonien, plastique idéal, plastique non idéal, pseudoplastique, rhéoépaississant.',
      refs: [...A('rhc-ana-pseudo', 'rhc-ana-seuil', 'rhc-ana-droite-seuil', 'rhc-ana-palier'), ...VV('rhc-val-newtonienne', 'rhc-val-seuil-extrapole')] },
    { id: 'thixotropie', nom: 'La thixotropie : montée et descente', capacite: 'Identifier à partir de rhéogrammes le comportement thixotrope (boucle aller-retour : la viscosité au retour est plus faible).',
      refs: [...S('rhc-sapp-perte', 'rheo-peintures'), ...A('rhc-ana-thixo'), ...VV('rhc-val-thixo-ok')] },
    { id: 'itt', nom: 'Le test en trois intervalles (3ITT)', capacite: 'Mettre en œuvre des méthodes de contrôle de la rhéologie (rhéométrie) : mesurer la régénération d’une peinture après cisaillement et prévoir nivellement ou coulures.',
      refs: [...S('itt-sapp-m1', 'itt-sapp-pente', 'rheo-3itt'), ...A('itt-ana-court', 'itt-ana-rapide', 'itt-ana-lente'), ...VV('itt-val-pourcent', 'itt-val-temps', 'itt-val-pente'), ...R('itt-calcul')] },
    { id: 'additifs', nom: 'Comment agit un épaississant', capacite: 'Additifs rhéologiques : épaississants inorganiques, organiques (non associatifs, associatifs et associants). Expliquer le mode d’action des additifs rhéologiques.',
      refs: [...S('rheo-thixol', 'rheo-ase'), ...A('rheo-ana-argile-ici', 'rheo-ana-ase-ph')] },
    { id: 'choix', nom: 'Choisir un additif rhéologique', capacite: 'Expliquer le choix d’un additif rhéologique selon le comportement attendu.',
      refs: [...S('rheo-famille', 'rheo-pot-mur'), ...A('rheo-ana-choix-heur', 'rheo-ana-bille'), ...VV('rheo-val-un-point', 'rheo-val-garnissant-brookfield')] },
    { id: 'defloculation', nom: 'Dispersant : courbe de défloculation et flow point', capacite: 'Influence des agents dispersants ; courbe de défloculation et « flow point » : évaluer la dosologie optimale d’un dispersant à partir de sa courbe de défloculation.',
      refs: [...A('disp-ana-optimum', 'rheo-ana-flow-point', 'rheo-ana-defloc-cote'), ...VV('rheo-val-defloc-optimum', 'rheo-val-defloc-premier')] },
  ],

  // ───────────────────────── S7 · Formulation : qu'est-ce qu'un milieu dispersé ? ─────────────────────────
  'bts-milieux-disperses': [
    { id: 'types', nom: 'Les types de milieux dispersés', capacite: 'Distinguer les différents types de milieux dispersés (émulsion, suspension, mousse, aérosol, formes solides) selon l’état de la phase dispersée et de la phase continue.',
      refs: [...A('mdisp-ana-fumee', 'mdisp-ana-beurre'), ...VV('mdisp-val-brouillard', 'mdisp-val-colloide')] },
    { id: 'causes', nom: 'Problèmes de stabilité et causes d’instabilité', capacite: 'Identifier les problèmes liés à l’instabilité des milieux dispersés (crémage, sédimentation, floculation, coalescence) et en identifier les causes (masse volumique, taille, viscosité, forces de van der Waals).',
      refs: [...A('mdisp-ana-vdw')] },
    { id: 'sens', nom: 'Sens d’une émulsion et épaississement', capacite: 'Identifier expérimentalement le sens d’une émulsion (E/H ou H/E) ; distinguer les différents types de milieux dispersés.',
      refs: [...A('semul-ana-dilution', 'semul-ana-conduct-faible', 'semul-ana-rouge-soudan', 'semul-ana-epaissir-sauce', 'semul-ana-epaissir-eh', 'semul-ana-limite'),
        ...VV('semul-val-conduct-faible', 'semul-val-epaissir-eh')] },
    { id: 'instabilites', nom: 'Les instabilités d’une émulsion', capacite: 'Coalescence, crémage, floculation, sédimentation : identifier les problèmes liés à l’instabilité des milieux dispersés et en identifier les causes.',
      refs: [...A('inst-ana-cremage-haut', 'inst-ana-stokes-rayon', 'inst-ana-stokes-viscosite', 'inst-ana-floculation', 'inst-ana-coalescence', 'inst-ana-coal-volume', 'inst-ana-ostwald', 'inst-ana-remede-ostwald'),
        ...VV('inst-val-stokes-diametre', 'inst-val-agitation-coalescence', 'inst-val-cremage-duree', 'inst-val-viscosite-duree')] },
  ],

  // ───────────────────────── S7 · Formulation : tensioactifs, mouillage ─────────────────────────
  'bts-tensioactifs': [
    { id: 'familles', nom: 'Familles de tensioactifs et charge selon le pH', capacite: 'Tensioactifs, différentes familles (cationiques, anioniques, amphotères, non ioniques) : expliquer le rôle émulsifiant d’un tensioactif et prévoir sa charge selon le pH.',
      refs: [...A('chtens-ana-sulfate', 'chtens-ana-savon', 'chtens-ana-betaine', 'chtens-ana-emulsion'),
        ...VV('chtens-val-savon-amphotere', 'chtens-val-nonionique-ph', 'chtens-val-sel-amphotere')] },
    { id: 'cmc', nom: 'Micelles et concentration micellaire critique', capacite: 'Concentration micellaire critique : évaluer la CMC par conductimétrie ou par tensiométrie ; distinguer monomères libres et micelles.',
      refs: [...S('tens-libres', 'tens-micelles'), ...A('tens-ana-plateau', 'tens-ana-conducti', 'tens-ana-chaine', 'tens-ana-tete'), ...VV('tens-val-monomeres', 'tens-val-micelles'), ...R('tens-libres-micelles')] },
    { id: 'winsor', nom: 'Microémulsions : types de Winsor et effet du sel', capacite: 'Microémulsions : distinguer microémulsion et émulsion ; identifier les types de Winsor I à IV, prévoir l’effet de la salinité et du mélange actif, repérer la formulation optimale.',
      refs: [...A('wins-ana-micro', 'wins-ana-type-i', 'wins-ana-sel', 'wins-ana-iv'), ...VV('wins-val-sel', 'wins-val-masse', 'wins-val-optimum')] },
    { id: 'ternaire', nom: 'Microémulsions : lire un diagramme ternaire', capacite: 'Microémulsions : exploiter un diagramme ternaire (teneurs, nombre de phases, ligne de conjugaison, composition des phases, ajout de mélange actif, ligne de dilution).',
      refs: [...A('tern-ana-trois', 'tern-ana-conjug', 'tern-ana-ajout'), ...VV('tern-val-exces', 'tern-val-sel', 'tern-val-dilution')] },
    { id: 'hlb', nom: 'HLB requis et mélange d’émulsifiants', capacite: 'Notion de balance hydrophile-lipophile (HLB) : évaluer la composition d’un mélange d’émulsifiants par la méthode du RHLB (HLB requis).',
      refs: ['36:bts-hlb-guide', ...A('hlb-ana-choix-seul', 'hlb-ana-hors-portee', 'hlb-ana-trop-lipophile', 'hlb-ana-sens', 'hlb-ana-limites'),
        ...VV('hlb-val-moyenne-simple', 'hlb-val-melange-ok', 'hlb-val-fraction-inversee', 'hlb-val-hors-intervalle', 'for-hlb-melange-ok')] },
    { id: 'mousses', nom: 'Les mousses et les antimousses', capacite: 'Cas des mousses : expliquer le mode d’action d’un tensioactif dans une mousse ; expliquer le mode d’action des agents antimousse.',
      refs: [...A('mou-ana-lamelle', 'mou-ana-cmc', 'mou-ana-bikerman', 'mou-ana-eau-dure', 'mou-ana-antimousse-nature'), ...VV('mou-val-dose', 'mou-val-cmc-masse', 'mou-val-moussa-stab', 'mou-val-dodecanol')] },
    { id: 'suspension', nom: 'Stabilité d’une suspension : charge, pH et sel', capacite: 'Identifier les causes d’instabilité d’une suspension (floculation, sédimentation) et prévoir l’effet de la charge de surface, du pH et d’un sel.',
      refs: [...A('susp-ana-charge-acide', 'susp-ana-delta', 'susp-ana-sel-valence', 'susp-ana-liant', 'susp-ana-taille'),
        ...VV('susp-val-pie-interpole', 'susp-val-sel-stabilise', 'susp-val-signe-inverse', 'susp-val-silice-pie')] },
    { id: 'mouiller-disperser', nom: 'Mouiller et disperser une poudre', capacite: 'Cas des suspensions : expliquer le choix d’un agent mouillant ou d’un agent dispersant selon son mode d’action ; identifier les situations de mouillage total, partiel ou de non-mouillage selon l’angle de raccordement ; contrôler l’homogénéité par une mesure granulométrique.',
      refs: [...A('disp-ana-mouillant-role', 'disp-ana-broyage', 'disp-ana-milieu-organique', 'disp-ana-optimum', 'disp-ana-angle', 'disp-ana-zisman'),
        ...VV('disp-val-agglo-d50', 'disp-val-dosage-eau', 'disp-val-pce-ions', 'disp-val-angle-grand')] },
  ],

  // ───────────────────────── S7 · Formulation : mouillage ─────────────────────────
  'bts-materiaux': [
    { id: 'adh-mecanismes', nom: 'Pourquoi ça adhère : contact, mouillage, mécanismes ; améliorer l’adhésion', capacite: 'Améliorer les propriétés d’adhésion d’un produit en intervenant sur sa formulation et sa mise en œuvre (préparation, application, séchage).',
      refs: [...A('adh-ana-bois', 'adh-ana-silane', 'adh-ana-corona')] },
    { id: 'adh-tests', nom: 'Tests d’adhérence : quadrillage, arrachement, pelage', capacite: 'Mettre en œuvre différents tests d’adhérence : quadrillage, arrachement, pelage…',
      refs: [...A('adh-ana-pelage'), ...VV('adh-val-quadrillage', 'adh-val-plot'), '34:adh-sapp-donnees', ...R('adh-calcul')] },
    { id: 'adh-rupture', nom: 'Rupture adhésive ou cohésive ; rapport cohésion / adhésion', capacite: 'Distinguer expérimentalement une rupture cohésive et une rupture adhésive. ; Modifier le rapport cohésion/adhésion en intervenant sur la formulation et la mise en œuvre.',
      refs: [...A('adh-ana-souscuit', 'adh-ana-beton'), ...VV('adh-val-cohesive', 'adh-val-surcuit')] },
  ],
  'bts-mouillage': [
    { id: 'tension-angle', nom: 'Tension superficielle et angle de contact', capacite: 'Mettre en œuvre une méthode de mesure de la tension interfaciale ; identifier les situations de mouillage total, partiel et non mouillage selon l’angle de raccordement.',
      refs: [...A('angc-ana-situation'), ...VV('angc-val-wilhelmy')] },
    { id: 'young-zisman', nom: 'Young-Dupré et tension critique de Zisman', capacite: 'Appliquer la loi de Young-Dupré pour déterminer un critère simple de mouillage ; déterminer et utiliser la tension critique de Zisman d’un solide.',
      refs: ['36:bts-young-guide', ...A('angc-ana-critere'), ...VV('angc-val-young', 'angc-val-zisman')] },
    { id: 'ameliorer', nom: 'Améliorer le mouillage : tensioactif et traitement de surface', capacite: 'Améliorer le mouillage d’une encre sur un film : abaisser la tension superficielle du liquide ou traiter le solide (corona, plasma, dégraissage).',
      refs: [...A('angc-ana-tensioactif', 'angc-ana-corona')] },
  ],

  // ───────────────────────── S7 · Formulation : plans d’expériences ─────────────────────────
  'bts-plans': [
    { id: 'melange', nom: 'Plan de mélange : fractions et somme égale à 1', capacite: 'Plan de mélanges ternaires : mettre en œuvre un plan d’expériences pour développer ou optimiser une formule (facteurs d’entrée, réponses, fractions dont la somme vaut 1).',
      refs: [...S('pmel-melange'), ...A('pmel-composant-seul'), ...VV('pmel-val-fractions')] },
    { id: 'modele-melange', nom: 'Exploiter le modèle d’un plan de mélange', capacite: 'Exploiter les résultats d’un plan de mélange : interaction entre deux constituants (synergie, antagonisme), prévision d’une formule.',
      refs: [...A('pmel-ecart-milieu-sens'), ...VV('pmel-val-prevision'), ...R('pmel-calcul')] },
    { id: 'factoriel', nom: 'Plan factoriel : coder, calculer les effets', capacite: 'Plan factoriel complet : mettre en œuvre un plan, coder les niveaux, calculer les effets des facteurs et exploiter les résultats (interactions).',
      refs: [...S('pfac-flan'), ...A('pfac-parallele'), ...VV('pfac-val-coefficient'), ...R('pfac-calcul')] },
    { id: 'validite', nom: 'Valider un plan et ses limites', capacite: 'Évaluer la validité d’un plan d’expériences : degrés de liberté, essai de contrôle, effets confondus (les plans fractionnaires sont un prolongement du référentiel).',
      refs: [...A('pmel-centre-controle', 'pfac-fraction-essais', 'pfac-alias-hierarchie'), ...VV('pfac-val-sature')] },
    { id: 'isoreponses', nom: 'Courbes isoréponses : choisir ses conditions', capacite: 'Exploiter des courbes isoréponses pour choisir les conditions de formulation.',
      refs: [...A('pmel-iso-resserrees', 'pfac-iso-fenetre'), ...VV('pfac-iso-extrapolation')] },
  ],
  // ───────────────────────── S8 · Formulation : aspect, produire les couleurs ───
  'bts-couleur-produire': [
    { id: 'synthese-couleurs', nom: 'Couleur : synthèses additive et soustractive', capacite: 'Aspect : expliquer le résultat du mélange de lumières colorées (primaires, complémentaires) et de teintes (synthèse soustractive) ; relier la perception de la couleur à la théorie de Young et aux anomalies de la vision des couleurs.',
      refs: [...S('ads-sapp-filtres'), ...A('ads-ana-daltonisme', 'ads-ana-filtres-serie', 'ads-ana-filtres-rouge', 'ads-ana-blanc-peinture', 'xyy-ana-melange'), ...VV('ads-val-peintures-moyenne', 'ads-val-filtres-somme', 'ads-val-ecran-jaune', 'xyy-val-melange'), ...R('ads-calcul')] },
    { id: 'metamerisme', nom: 'Couleur : éclairage, réflectance et métamérisme', capacite: 'Aspect : distinguer des sources de lumière à partir de leurs spectres ; relier la couleur d’un objet à sa courbe de réflectance ; expliquer le métamérisme (causes et conséquences).',
      refs: [...S('mtm-sapp-eclairage'), ...A('mtm-ana-reflectance', 'mtm-ana-eclairage', 'mtm-ana-controle'), ...VV('mtm-val-courbes', 'mtm-val-identiques', 'mtm-val-ecart')] },
  ],
  // ───────────────────────── S8 · Formulation : aspect, mesurer les couleurs ───
  'bts-couleur-mesurer': [
    { id: 'xyy', nom: 'Couleur : lire le diagramme de chromaticité', capacite: 'Aspect : repérer une couleur sur le diagramme de chromaticité ; en déduire longueur d’onde dominante, pureté et complémentaire ; situer le domaine reproductible par un écran.',
      refs: [...S('xyy-sapp-purete'), ...A('xyy-ana-purete', 'xyy-ana-ecran'), ...VV('xyy-val-dominante', 'xyy-val-ecran'), ...R('xyy-calcul')] },
    { id: 'cielab', nom: 'Couleur : lire L*a*b* et calculer un écart', capacite: 'Aspect : relier la couleur à la teinte, la luminosité et la saturation ; évaluer un écart colorimétrique à partir de (L*, a*, b*) et (L*, C*, h) ; exploiter une tolérance.',
      refs: [...S('lab-sapp-tolerance'), ...A('lab-ana-chroma', 'lab-ana-deltae', 'lab-ana-tol'), ...VV('lab-val-somme', 'lab-val-angle', 'lab-val-cmc'), ...R('lab-calcul')] },
  ],
};
