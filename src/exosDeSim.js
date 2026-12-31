import { chapitresDeSim, domainesDe } from './chapitres.js';
// ════════════════════════════════════════════════════════════════════════════
//  QUELS EXERCICES DE REMÉDIATION VONT AVEC QUELLE SIMULATION (maillage fin)
//  Une simulation → des motifs qui reconnaissent l'identifiant de l'exercice (le code « ex » de la banque, ex. « prevoir.for-hansen-red »).
//  Pour rattacher un nouvel exercice à une simulation : ajouter un motif (ou le nom de l'exercice) à la ligne de la simulation.
//  Une simulation absente de cette table (ou sans exercice) renvoie vers la page de son chapitre, sans filtre.
// ════════════════════════════════════════════════════════════════════════════
export const EXOS_DE_SIM = {
  // ── BTS · Formulation ──
  4: [/for-hansen-/],                                                                                                 // Hansen
  14: [/for-(extrait-sec|cpv|cpvc|aspect-cpv|tmff|coalescent|sechage-latex|prise-huile)/, /for-val-extrait-sec/],         // Peinture à l'eau
  126: [/pmel-/],
  127: [/pfac-/],
  128: [/pfac-parallele/, /pmel-ecart-milieu-sens/],     // introduction : seuls les exercices sur l’interaction
  218: [/(^|\.)itt-/, /plausible\.itt-/],   // Thixotropie : le test 3ITT (BTS)
  217: [/(^|\.)rhc-/, /plausible\.rhc-/],   // Courbes d’écoulement et de viscosité : lire un rhéogramme (BTS)
  100: [/^rheo-/],                                                                                                      // Épaississants associatifs
  146: [/(^|\.)tens-/, /plausible\.tens-/],                                                                           // Tensioactifs : de la structure à la CMC
  220: [/(^|\.)chtens-/, /plausible\.chtens-/],   // Charge d’un tensioactif selon le pH (BTS)
  221: [/(^|\.)semul-/, /plausible\.semul-/],   // Sens de l’émulsion et épaississement (BTS)
  222: [/(^|\.)inst-/, /plausible\.inst-/],   // Instabilités des émulsions (BTS)
  223: [/(^|\.)hlb-/, /plausible\.hlb-/],   // HLB requis et mélange d’émulsifiants (BTS)
  224: [/(^|\.)susp-/, /plausible\.susp-/],   // Stabilité d’une suspension (BTS)
  225: [/(^|\.)disp-/, /plausible\.disp-/, /rheo-ana-(flow-point|defloc-cote)/, /rheo-val-defloc-/],   // Mouiller, disperser, stabiliser une suspension (BTS) ; parcours 2 : courbe de défloculation
  399: [/(^|\.)ajd-(ana|val|sapp|calcul)(-|\.|$)/],   // Ajouts dosés avec une électrode spécifique (BTS)
  398: [/(^|\.)cmp-(ana|val|sapp|calcul)(-|\.|$)/],
  401: [/(^|\.)bie-(ana|val|sapp|calcul)(-|\.|$)/],   // Où se cache mon incertitude ? Budget d’un dosage par étalonnage (BTS)   // Comparer deux méthodes : analyse de variance et test de Fisher (BTS)
  397: [/rheo-ana-(argile-ici|ase-ph|bentonite|choix-heur)/, /rheo-val-garnissant-brookfield/, /rheo-famille/],   // Choisir un épaississant (BTS)
  226: [/(^|\.)mou-/, /plausible\.mou-/],   // Mousses : former, stabiliser, détruire (BTS)
  234: [/(^|\.)angc-/, /plausible\.angc-/],   // Mouillage : tension superficielle, angle de contact, tension critique (BTS)
  237: [/(^|\.)mdisp-/, /plausible\.mdisp-/],   // Milieux dispersés : types et causes d'instabilité (BTS)
  243: [/(^|\.)wins-/, /plausible\.wins-/],   // Microémulsions : types de Winsor et effet du sel (BTS)
  246: [/(^|\.)tern-/, /plausible\.tern-/],   // Microémulsions : lire un diagramme ternaire (BTS)
  247: [/(^|\.)lab-/, /plausible\.lab-/],   // Couleur : lire L*a*b* et calculer un écart (BTS)
  248: [/(^|\.)xyy-(?!ana-complem|ana-melange|val-melange)/, /plausible\.xyy-(?!val-melange)/],   // Couleur : lire le diagramme de chromaticité (BTS)
  303: [/(^|\.)chro-/, /plausible\.chro-/],   // UV-visible : couleur, conjugaison et auxochromes (BTS Analyse)
  302: [/(^|\.)frx-/, /plausible\.frx-/],   // Fluorescence X (BTS Analyse)
  313: [/(^|\.)flm-/, /plausible\.flm-/],   // Atomes dans une flamme : SEF et SAA (BTS Analyse)
  314: [/(^|\.)icp-/, /plausible\.icp-/],   // ICP : pourquoi un plasma ? (BTS Analyse)
  304: [/(^|\.)hook-/, /plausible\.hook-/, /(^|\.)irc-/, /plausible\.irc-/],   // Infrarouge : de la liaison-ressort au spectre (BTS Analyse)
  301: [/(^|\.)spf-/, /plausible\.spf-/, /(^|\.)fluo-/, /plausible\.fluo-/],   // Fluorescence et phosphorescence : Perrin-Jablonski (BTS Analyse)
  300: [/(^|\.)lmt-/, /plausible\.lmt-/],   // Photons, niveaux d’énergie et domaines spectraux (BTS Analyse)
  299: [/(^|\.)ads-/, /plausible\.ads-/, /(^|\.)xyy-(ana-complem|ana-melange)/, /plausible\.xyy-val-melange/],   // Couleur : synthèses additive et soustractive (BTS)
  249: [/(^|\.)mtm-/, /plausible\.mtm-/],   // Couleur : éclairage, réflectance et métamérisme (BTS)
  101: [/for-lasure-/],                                                                                                 // Lasure alkyde
  // ── BTS · Synthèse organique (un thème d'exercices par simulation) ──
  93: [/^regio-/], 94: [/^cinet-/], 95: [/^sn-/], 96: [/^br-/], 97: [/^tr-/], 98: [/^se-/], 99: [/^ch-/],
  // ── BTS · RMN et cristallographie ──
  75: [/rmn-(singulet|triplet|integration|deplacement|nombre|tms|champ|solvant|val|ethanal)/],
  76: [/rmn-(13c|cosy|hsqc)/],
  74: [/cri-(motifs|compacite|contact|masse-volumique|sites|taille|val-)/],
  73: [/cri-(bragg|distance-plans|extinctions)/],
  // ── BTS · Analyse ──
  13: [/met-ei-/],
  9: [/met-fid-/],
  16: [/met-apt-/],
  12: [/chr-(clhp|resolution)/],
  54: [/chr-(cpg|resolution)/],
  55: [/chr-sm/],
  11: [/relation\.dilution|beer|etalonnage|absorbance|etalon-nacl/],
  3: [/elc-/],
  29: [/iE-/],
  // ── 2GT ──
  57: [/^noyau/, /mic-(electrons|ion-|octet|masse-noyau|taille|masse-carbone)/],
  58: [/mic-(famille|gaz-nobles|octet)/],
  178: [/(^|\.)mol2gt-/, /plausible\.mol2gt-/],                                                                // Quantité de matière (2GT) : compter les entités et la mole
  190: [/(^|\.)son2gt-per-/, /plausible\.son2gt-per-/],                                                          // Signal sonore (2GT) : période, fréquence, hauteur et timbre
  179: [/(^|\.)eq2gt-/, /plausible\.eq2gt-/],                                                                      // Équation de réaction (2GT) : ajuster, états, charge, spectatrices, proportions
  61: [/^(rho|conc)2/, /sol-(masse-double|volume-double|masse-conservee|saturation)/, /sol-masse-volumique-unite/],
  180: [/rl2gt-/],
  197: [/(^|\.)ccm2gt-/, /plausible\.ccm2gt-/],                                                                    // Chromatographie sur couche mince (2GT) : lire, comparer, rapport frontal, limites
  202: [/(^|\.)noy2gt-/, /plausible\.noy2gt-/],                                                                    // Le noyau de l’atome : taille, masse et écriture ZAX (2GT)
  204: [/(^|\.)syn2gt-/, /plausible\.syn2gt-/],                                                                    // Synthèse et reflux (2GT) : montage à reflux, CCM de comparaison
  201: [/(^|\.)prisme2gt-/, /plausible\.prisme2gt-/],                                                                // Dispersion de la lumière par un prisme (2GT)
  196: [/(^|\.)pur2gt-/, /plausible\.pur2gt-/],                                                                    // Corps pur ou mélange : température de changement d’état (2GT)
  200: [/(^|\.)oeil2gt-/, /plausible\.oeil2gt-/],                                                                    // L’œil réduit (2GT) : image réelle, Thalès, netteté, accommodation
  203: [/(^|\.)nuc2gt-/, /plausible\.nuc2gt-/],                                                                // Transformation nucléaire (2GT) : isotopes, nature d’une transformation, fusion et fission
  195: [/(^|\.)etat2gt-/, /plausible\.etat2gt-/],                                                                // Changement d’état (2GT) : équation, sens du transfert, E = m × L
  199: [/(^|\.)img2gt-/, /plausible\.img2gt-/],                                                                    // Image réelle et grandissement avec une lentille convergente (2GT) : trois rayons, image, grandissement par les tailles et par Thalès
  198: [/(^|\.)test2gt-/, /plausible\.test2gt-/],                                                              // Tests chimiques (2GT) : eau, H₂, O₂, CO₂, identifier un gaz inconnu
  191: [/(^|\.)son2gt-emis-/, /plausible\.son2gt-emis-/],                                                    // Le son (2GT) : émission et propagation, vitesse du son
  62: [/^conc2/, /sol-(dilution|dilutions|echelle)/],
  63: [/^rho2/, /sol-(huile-eau|saturation|masse-volumique)/],
  64: [/^(indice|snell)2/, /lum-(reflexion|air-eau|incidence|verre-air|indice-inverse|angle-refracte)/],
  65: [/lum-(lentille|image-infini|vergence)/],
  66: [/lum-(spectre|etoile|longueur-onde)/],
  193: [/(^|\.)mes2gt-var-/, /plausible\.mes2gt-var-/],                                                           // Mesure : variabilité, histogramme, moyenne et écart-type (2GT)
  192: [/(^|\.)son2gt-niv-/, /plausible\.son2gt-niv-/],                                                           // Niveau sonore et dangers de l'exposition (2GT)
  194: [/(^|\.)mes2gt-inc-/, /plausible\.mes2gt-inc-/],                                                           // Mesure : incertitude-type et résultat (2GT)
  68: [/cir-(serie|derivation|voltmetre|tension-serie|resistance-derivation|puissance)/],
  69: [/^ohm2/, /cir-ohm/],
  59: [/^poids2/, /frc-(masse-poids|poids-prop|actions|echelle|direction-poids|poids-pomme|poids-rover|vecteur|hyp-vecteur|reciproques|distance-contact|liste-forces)/],
  60: [/frc-(objet-immobile|vitesse-constante|cycliste|glissement|parachutiste|reaction-sol|actions|support|inventaire|liste-forces)/],
  67: [/^poids2/, /frc-(chute-sans-air|iss-flotte)/],
  140: [/^chute2/, /frc-(dv-|sommet|chrono-uniforme|chute-sans-air|parachutiste|vitesse-constante)/],
  // ── 1re spé ──
  102: [/(^|\.)org-/],                                                                                         // Nomenclature et groupes caractéristiques
  1: [/avancement-max/, /^cinetique$/],
  2: [/relation\.dilution/, /^titrage$/, /aspirine/, /vinaigre/, /relation\.diacide/, /hypothese\.titrage/, /deux-methodes/],
  25: [/^titrage$/, /aspirine/, /hypothese\.titrage/, /avancement-max/],
  10: [/beer|absorbance|etalonnage|etalon-nacl/],
  51: [/electro\.0/, /ch-(signes|q-double)/, /coulomb/],
  48: [/poids-planete|g-pendule|gravi\.1/, /champ\./, /ch-(champ|force|altitude|masse-poids)/, /relation\.ch-(champ-g|force-champ)/, /poids-lune/],
  49: [/gravi\.0/, /electro\.0/, /ch-(d-double|m-double|q-double|reaction)/, /relation\.ch-(grav|coulomb)/, /hyp-newton/, /coulomb-cm|gravitation-eleves/],
  50: [/force-champ/, /electro\.1/, /champ\.(champ-uniforme|champ-force)/, /deux-gouttelettes/],
  71: [/^ener2/, /ene-(puissance|duree|joule|rendement|haute|kwh)/, /plausible\.ene-(batterie|kwh|rendement|joule)/],
  72: [/ene-(loi-mailles|pente|pile-reelle)/],
  114: [/(^|\.)dop-/, /plausible\.dop-/],
  116: [/(^|\.)dopg-/, /plausible\.dopg-/],
  119: [/(^|\.)titph-/, /plausible\.titph-/],
  121: [/(^|\.)phc-/, /plausible\.phc-/],
  122: [/(^|\.)cinv-/, /plausible\.cinv-/],
  123: [/(^|\.)rad-/, /plausible\.rad-/],
  184: [/(^|\.)rda-/, /plausible\.rda-/],                                                                           // Radioactivité : diagramme (N, Z) et équations de désintégration (TG)
  152: [/(^|\.)mol1g-qte-/, /plausible\.mol1g-qte-/],
  153: [/(^|\.)mol1g-conc-/, /plausible\.mol1g-conc-/],
  154: [/(^|\.)lewis1g-/, /plausible\.lewis1g-/],                                                              // Schéma de Lewis : établir celui d’une molécule ou d’un ion
  156: [/(^|\.)redox1g-/, /plausible\.redox1g-/],                                                                    // Oxydo-réduction : couples, demi-équations et équation de réaction
  155: [/(^|\.)geo1g-/, /plausible\.geo1g-/],
  160: [/(^|\.)coul1g-/, /plausible\.coul1g-/],                                                                        // Couleurs : synthèses additive et soustractive, couleur des objets
  158: [/(^|\.)savon1g-/, /plausible\.savon1g-/],                                                              // Savons et amphiphilie : pourquoi un savon lave
  157: [/(^|\.)diss1g-/, /plausible\.diss1g-/],                                                              // Dissolution d’un solide ionique : équation et concentration des ions
  163: [/(^|\.)fl1g-statique-/, /plausible\.fl1g-statique-/],                                                                // Statique des fluides : pression et profondeur
  161: [/(^|\.)mes1g-/, /plausible\.mes1g-/],                                                                  // Mesure et incertitudes : variabilité, types A et B
  164: [/(^|\.)phot1g-/, /plausible\.phot1g-/],                                                                  // Lumière : domaines spectraux et énergie d’un photon
  165: [/(^|\.)niv1g-/, /plausible\.niv1g-/],                                                                  // Niveaux d’énergie : absorption, émission et spectres de raies
  162: [/(^|\.)fl1g-pression-/, /plausible\.fl1g-pression-/],                                                  // Fluide au repos : pression, force pressante et loi de Mariotte
  159: [/(^|\.)comb1g-/, /plausible\.comb1g-/],                                                              // Combustions : équation, énergies de liaison, énergie de réaction, pouvoir calorifique
  125: [/(^|\.)equ-/, /plausible\.equ-/],
  129: [/(^|\.)fab-/, /plausible\.fab-/],
  130: [/(^|\.)pdi-/, /plausible\.pdi-/],
  131: [/(^|\.)tmp-/, /plausible\.tmp-/],
  134: [/(^|\.)aam-/, /plausible\.aam-/],
  135: [/(^|\.)cdt-/, /plausible\.cdt-/],
  255: [/(^|\.)cdp-/, /plausible\.cdp-/],
  256: [/(^|\.)kcd-/, /plausible\.kcd-/],
  257: [/(^|\.)acd-/, /plausible\.acd-/],
  258: [/(^|\.)cet-/, /plausible\.cet-/],
  292: [/(^|\.)nrn-/, /plausible\.nrn-/],
  293: [/(^|\.)sev-/, /plausible\.sev-/],
  294: [/(^|\.)mab-/, /plausible\.mab-/],
  295: [/(^|\.)tcr-/, /plausible\.tcr-/],
  297: [/(^|\.)tpt-/, /plausible\.tpt-/],
  298: [/(^|\.)tix-/, /plausible\.tix-/],
  136: [/(^|\.)etl-/, /plausible\.etl-/],
  170: [/(^|\.)irt-/, /plausible\.irt-/],
  173: [/(^|\.)pol-/, /plausible\.pol-/],
  167: [/(^|\.)fre-/, /plausible\.fre-/],
  171: [/(^|\.)lun-/, /plausible\.lun-/],                                                                           // Lunette afocale : schéma, faisceau, grossissement (TG)
  172: [/(^|\.)top-/, /plausible\.top-/],                                                                        // Formules topologiques et isomérie de constitution (TG)
  174: [/(^|\.)rc-/, /plausible\.rc-/],                                                                              // Circuit RC : charge et décharge d’un condensateur (TG)
  215: [/(^|\.)gpf-/, /plausible\.gpf-/],                                                                           // Gaz parfait : équation d’état et limites du modèle (TG)
  216: [/(^|\.)pp1-/, /plausible\.pp1-/],                                                                           // Premier principe : énergie interne, transferts et bilan d’énergie (TG)
  235: [/(^|\.)tht-/, /plausible\.tht-/],                                                                           // Transferts thermiques : modes, flux et résistance thermique (TG)
  240: [/(^|\.)phe-/, /plausible\.phe-/, /^prevoir\.pho-ana-(seuil|intensite|frequence)$/, /^plausible\.pho-val-(energie-photon|ec-ok)$/],   // Effet photoélectrique (TG) ; les exercices pho- sur la cellule photovoltaïque vont avec la simulation suivante
  242: [/(^|\.)cel-/, /plausible\.cel-/, /(^|\.)pho-(ana-applications|sapp-panneau|val-rendement)/, /plausible\.pho-val-rendement/],   // Cellule photovoltaïque : photon, seuil, puissance et rendement (TG)
  236: [/(^|\.)ter-/, /plausible\.ter-/],   // Bilan thermique de la Terre : albédo, effet de serre (TG)
  212: [/(^|\.)thm-/, /plausible\.thm-/],                                                                           // Loi de Newton et thermostat : température d’un système au cours du temps (TG)
  214: [/(^|\.)ber-/, /plausible\.ber-/],                                                                           // Écoulement d’un fluide : débit, relation de Bernoulli et effet Venturi (TG)
  213: [/(^|\.)arc-/, /plausible\.arc-/],                                                                           // Poussée d’Archimède : origine, expression et flottaison (TG)
  168: [/(^|\.)nwt-/, /plausible\.nwt-/],
  175: [/(^|\.)pes-/, /plausible\.pes-/],                                                                           // Mouvement dans un champ de pesanteur uniforme (TG)
  185: [/(^|\.)icc-/, /plausible\.icc-/],                                                                           // Incertitudes-types composées et comparaison à une valeur de référence (TG)
  186: [/(^|\.)mrx-/, /plausible\.mrx-/],  // Mécanismes réactionnels et flèches courbes (TG)
  211: [/(^|\.)isn-/, /plausible\.isn-/],                                                                              // Intensité sonore, niveau d’intensité et atténuation (TG)
  189: [/(^|\.)opt-/, /plausible\.opt-/],                                                                           // Optimiser une étape de synthèse : vitesse et rendement (TG)
  210: [/(^|\.)str-/, /plausible\.str-/],                                                                           // Stratégie de synthèse multi-étapes, protection, synthèse écoresponsable (TG)
  241: [/(^|\.)chc-/, /plausible\.chc-/],   // Modifier la chaîne carbonée : allongement, ramification, raccourcissement (TG)
  188: [/(^|\.)brn-/, /plausible\.brn-/],   // Transferts de H⁺ : acides carboxyliques, amines (TG)
  186: [/(^|\.)mrx-/, /plausible\.mrx-/],   // Mécanismes réactionnels et flèches courbes (TG)
  187: [/(^|\.)cin-/, /plausible\.cin-/],    // Facteurs cinétiques, catalyse et choix d’un capteur (TG)
  183: [/(^|\.)itf-/, /plausible\.itf-/],                                                                           // Interférences de deux ondes (TG)
  176: [/(^|\.)cpl-/, /plausible\.cpl-/],                                                                           // Particule chargée dans un condensateur plan (TG)
  177: [/(^|\.)kep-/, /plausible\.kep-/],    // Satellites et lois de Kepler (TG)
  181: [/(^|\.)dif-/, /plausible\.dif-/],                                                                           // Diffraction d’une onde : angle caractéristique (TG)                                                                              // Satellites et lois de Kepler (TG)
  182: [/(^|\.)you-/, /plausible\.you-/],                                                                           // Trous d’Young et interfrange (TG)
  166: [/(^|\.)vac-/, /plausible\.vac-/],
  169: [/(^|\.)uvv-/, /plausible\.uvv-/],
  132: [/(^|\.)pil-/, /plausible\.pil-/],
  133: [/(^|\.)ely-/, /plausible\.ely-/],
  112: [/(^|\.)ext-/, /plausible\.ext-/],
  111: [/(^|\.)ir-/, /plausible\.ir-/],
  109: [/(^|\.)syn-/, /plausible\.syn-/, /(^|\.)ccm-/, /plausible\.ccm-/],
  108: [/mec-pointage/, /plausible\.mec-pointage/],
  117: [/oeil-/, /plausible\.oeil-/],                                                                                // L'œil et la loupe (TSTL)
  118: [/microsc-/, /plausible\.microsc-/],                                                                              // Le microscope (TSTL)
  137: [/(^|\.)chir-(asym|pas-asym|val-pentane|val-ethanol|ana-(remplacer|plan-symetrie|cram-lecture)|miroir-distance|cram-liaisons|reperer|cram-bilan)/, /plausible\.chir-(val-pentane|val-ethanol)/],   // Chiralité et carbone asymétrique (TSTL, PCM)
  145: [/(^|\.)chir-(ana-echange-groupes|priorit|voisins|h-devant|miroir-R|halogenes|heteroatomes|configuration)/, /plausible\.chir-(val-h-devant|val-serine)/],   // Configuration absolue R/S (TSTL, PCM)
  138: [/(^|\.)dissoc-/, /plausible\.dissoc-/],                                                                      // Acide faible : α, Ka, pKa (TSTL, PCM)
  139: [/(^|\.)predo-/, /plausible\.predo-/],                                                                      // pH, pKa et prédominance (TSTL, PCM)
  143: [/(^|\.)extrac-/, /plausible\.extrac-/],
  227: [/(^|\.)pvc-/, /plausible\.pvc-/],
  228: [/(^|\.)pvr-/, /plausible\.pvr-/],
  229: [/(^|\.)pve-/, /plausible\.pve-/],
  230: [/(^|\.)las-/, /plausible\.las-/],
  231: [/(^|\.)bat-/, /plausible\.bat-/],
  232: [/(^|\.)jou-/, /plausible\.jou-/],
  233: [/(^|\.)cha-/, /plausible\.cha-/],
  238: [/(^|\.)sgn-/, /plausible\.sgn-/],
  244: [/(^|\.)frm-/, /plausible\.frm-/],
  245: [/(^|\.)mtr-/, /plausible\.mtr-/],
  250: [/(^|\.)pdt-/, /plausible\.pdt-/],
  251: [/(^|\.)lcv-/, /plausible\.lcv-/],
  260: [/(^|\.)dfr-/, /plausible\.dfr-/],
  261: [/(^|\.)chh-/, /plausible\.chh-/],
  262: [/(^|\.)lpg-/, /plausible\.lpg-/],
  263: [/(^|\.)flp-/, /plausible\.flp-/],
  264: [/(^|\.)vac-/, /plausible\.vac-/],
  265: [/(^|\.)pxt-/, /plausible\.pxt-/],
  266: [/(^|\.)grv-/, /plausible\.grv-/],
  267: [/(^|\.)chel-/, /plausible\.chel-/],
  268: [/(^|\.)nwr-/, /plausible\.nwr-/],
  269: [/(^|\.)clp-/, /plausible\.clp-/],
  305: [/(^|\.)pilp-/, /plausible\.pilp-/],
  310: [/(^|\.)rpm-/, /plausible\.rpm-/],
  376: [/(^|\.)loiv-/, /plausible\.loiv-/],
  377: [/(^|\.)suivc-/, /plausible\.suivc-/],
  378: [/(^|\.)nox-/, /plausible\.nox-/],
  379: [/(^|\.)ench-/, /plausible\.ench-/],
  380: [/(^|\.)hess-/, /plausible\.hess-/],
  383: [/(^|\.)ondsi-/, /plausible\.ondsi-/],
  306: [/(^|\.)rmns-/, /plausible\.rmns-/],
  309: [/(^|\.)ksq-/, /plausible\.ksq-/],
  311: [/(^|\.)hyd-/, /plausible\.hyd-/],
  312: [/(^|\.)tsol-/, /plausible\.tsol-/],
  316: [/(^|\.)filt-/, /plausible\.filt-/],
  317: [/(^|\.)gab-/, /plausible\.gab-/],
  315: [/(^|\.)amp-/, /plausible\.amp-/],
  318: [/(^|\.)biot-/, /plausible\.biot-/],
  319: [/(^|\.)meso-/, /plausible\.meso-/],
  320: [/(^|\.)sta-/, /plausible\.sta-/],
  321: [/(^|\.)osl-/, /plausible\.osl-/],
  322: [/(^|\.)ose-/, /plausible\.ose-/],
  323: [/(^|\.)osr-/, /plausible\.osr-/],
  327: [/(^|\.)ost-/, /plausible\.ost-/],
  328: [/(^|\.)cvb-/, /plausible\.cvb-/],
  329: [/(^|\.)tuy-/, /plausible\.tuy-/],
  330: [/(^|\.)ray-/, /plausible\.ray-/],
  331: [/(^|\.)phm-/, /plausible\.phm-/],
  332: [/(^|\.)ecl-/, /plausible\.ecl-/],
  333: [/(^|\.)oem-/, /plausible\.oem-/],
  334: [/(^|\.)rfl-/, /plausible\.rfl-/],
  335: [/(^|\.)ind-/, /plausible\.ind-/],
  336: [/(^|\.)rfc-/, /plausible\.rfc-/],
  337: [/(^|\.)att-/, /plausible\.att-/],
  338: [/(^|\.)num-/, /plausible\.num-/],
  339: [/(^|\.)por-/, /plausible\.por-/],
  340: [/(^|\.)fib-/, /plausible\.fib-/],
  341: [/(^|\.)mir-/, /plausible\.mir-/],
  342: [/(^|\.)tel-/, /plausible\.tel-/],
  343: [/(^|\.)res-/, /plausible\.res-/],
  344: [/(^|\.)pol-/, /plausible\.pol-/],
  345: [/(^|\.)lcd-/, /plausible\.lcd-/],
  346: [/(^|\.)dop-/, /plausible\.dop-/],
  347: [/(^|\.)cap-/, /plausible\.cap-/],
  348: [/(^|\.)pas-/, /plausible\.pas-/],
  350: [/(^|\.)elt-/, /plausible\.elt-/],
  351: [/(^|\.)edp-/, /plausible\.edp-/],
  353: [/(^|\.)cv-/, /plausible\.cv-/],
  354: [/(^|\.)tyr-/, /plausible\.tyr-/],
  355: [/(^|\.)alc-/, /plausible\.alc-/],
  356: [/(^|\.)aci-/, /plausible\.aci-/],
  360: [/(^|\.)etq-/, /plausible\.etq-/],
  361: [/(^|\.)fds-/, /plausible\.fds-/],
  362: [/(^|\.)prot-/, /plausible\.prot-/],
  363: [/(^|\.)dch-/, /plausible\.dch-/],
  364: [/(^|\.)vproc-/, /plausible\.vproc-/],
  365: [/(^|\.)extrsolv-/, /plausible\.extrsolv-/],
  366: [/(^|\.)dsimple-/, /plausible\.dsimple-/],
  367: [/(^|\.)recrist-/, /plausible\.recrist-/],
  368: [/(^|\.)ccmpur-/, /plausible\.ccmpur-/],
  369: [/(^|\.)fusion-/, /plausible\.fusion-/],
  370: [/(^|\.)rdtpur-/, /plausible\.rdtpur-/],
  371: [/(^|\.)jfi-/, /plausible\.jfi-/],
  372: [/(^|\.)capt-/, /plausible\.capt-/],
  373: [/(^|\.)eta1-/, /plausible\.eta1-/],
  374: [/(^|\.)chm-/, /(^|\.)chm1-/, /plausible\.chm-/],
  462: [/(^|\.)ard1-/],
  463: [/(^|\.)ard2-/],
  465: [/(^|\.)ard3-/],
  466: [/(^|\.)ard4-/],
  467: [/(^|\.)sti1c-/],
  468: [/(^|\.)sti1m-/],
  469: [/(^|\.)sti1f-/],
  502: [/(^|\.)sti1res-/],
  516: [/(^|\.)sti2tpir-/],
  515: [/(^|\.)sti2tptf-/],
  514: [/(^|\.)sti1tpmv-/],
  513: [/(^|\.)sti1tpen-/],
  512: [/(^|\.)sti1tpus-/],
  510: [/(^|\.)sti2dil-/],
  509: [/(^|\.)sti2tb-/],
  508: [/(^|\.)sti1me-/],
  507: [/(^|\.)sti1pv-/],
  506: [/(^|\.)sti1li-/],
  505: [/(^|\.)sti1tr-/],
  504: [/(^|\.)sti1pc-/],
  503: [/(^|\.)bbam-/],
  511: [/(^|\.)bbgly-/],
  471: [/(^|\.)sti1circ-/],
  472: [/(^|\.)sti1sig-/],
  473: [/(^|\.)sti2puis-/],
  474: [/(^|\.)sti2spec-/],
  475: [/(^|\.)sti2niv-/],
  482: [/(^|\.)sti2ant-/],
  483: [/(^|\.)sti1comb-/],
  484: [/(^|\.)sti1lum-/],
  488: [/(^|\.)sti2rad-/],
  489: [/(^|\.)sti2fis-/],
  490: [/(^|\.)sti2acb-/],
  491: [/(^|\.)sti1onde-/],
  493: [/(^|\.)sti1em-/],
  494: [/(^|\.)sti1mat-/],
  495: [/(^|\.)sti1enj-/],
  496: [/(^|\.)sti2enj-/],
  497: [/(^|\.)sti2res-/],
  498: [/(^|\.)sti2prot-/],
  499: [/(^|\.)sti2rot-/],
  500: [/(^|\.)sti2pres-/],
  501: [/(^|\.)sti2etat-/],
  485: [/(^|\.)sti2pv-/],
  486: [/(^|\.)sti1mes-/],
  487: [/(^|\.)sti2mes-/],
  480: [/(^|\.)sti2choix-/],
  479: [/(^|\.)sti2accu-/],
  478: [/(^|\.)sti2pac-/],
  481: [/(^|\.)sti1corr-/],
  477: [/(^|\.)sti1pile-/],
  476: [/(^|\.)sti2iso-/],
  470: [/(^|\.)sti2dyn-/],
  464: [/(^|\.)sti2p-/],
  416: [/(^|\.)oeil1-/, /plausible\.oeil1-/],
  417: [/(^|\.)coul1-/, /plausible\.coul1-/],
  414: [/(^|\.)lent1-/, /plausible\.lent1-/],
  419: [/(^|\.)ab1-/, /plausible\.ab1-/],
  415: [/(^|\.)app1-/, /plausible\.app1-/],
  420: [/(^|\.)sol1-/, /plausible\.sol1-/],
  418: [/(^|\.)num1-/, /plausible\.num1-/],
  410: [/(^|\.)ali1-/, /plausible\.ali1-/],
  421: [/(^|\.)vsp1-/, /plausible\.vsp1-/],
  422: [/(^|\.)org1-/, /plausible\.org1-/],
  423: [/(^|\.)dis1-/, /plausible\.dis1-/],
  424: [/(^|\.)cin1-/, /plausible\.cin1-/],
  425: [/(^|\.)mvt1-/, /plausible\.mvt1-/],
  426: [/(^|\.)int1-/, /plausible\.int1-/],
  427: [/(^|\.)ond1-/, /plausible\.ond1-/],
  428: [/(^|\.)oem1-/, /plausible\.oem1-/],
  411: [/(^|\.)tit1-/, /plausible\.tit1-/],
  412: [/(^|\.)spc1-/, /plausible\.spc1-/],
  413: [/(^|\.)idt1-/, /plausible\.idt1-/],
  375: [/(^|\.)tor1-/, /plausible\.tor1-/],
  384: [/(^|\.)rgb-/, /plausible\.rgb-/],
  429: [/(^|\.)tor2-/, /plausible\.tor2-/, /(^|\.)rgb-tor-/, /plausible\.rgb-tor-/, /(^|\.)dsr-sapp-(tracer|algorigramme|relais)/, /niveauTOR|reg-hysteresis-double|algo-entre-seuils|algo-pourquoi-deux/],
  430: [/(^|\.)cct-(ana|val|sapp|calcul)(-|\.|$)/],   // Carte de contrôle : suivre un appareil avec un matériau de référence (BTS)
  431: [/(^|\.)dur-(ana|val|sapp|calcul)(-|\.|$)/, /tit-cplx-/],   // Dureté d’une eau : titrage complexométrique par l’EDTA (BTS)
  432: [/(^|\.)tcp-(ana|val|sapp|calcul)(-|\.|$)/, /cap-bts-/],
  433: [/(^|\.)jvt-(ana|val|sapp|calcul)(-|\.|$)/],
  442: [/(^|\.)lin-(ana|val|sapp|calcul)(-|\.|$)/],
  434: [/(^|\.)rect-(ana|val|sapp|calcul)(-|\.|$)/],
  440: [/(^|\.)ell-(ana|val|sapp|calcul)(-|\.|$)/],
  441: [/(^|\.)eqt-(ana|val|sapp|calcul)(-|\.|$)/],
  443: [/(^|\.)ctl-(ana|val|sapp|calcul)(-|\.|$)/],
  444: [/(^|\.)vcov-(ana|val|sapp|calcul)(-|\.|$)/],
  445: [/(^|\.)vap-(ana|val|sapp|calcul)(-|\.|$)/],
  446: [/(^|\.)bcin-(ana|val|sapp|calcul)(-|\.|$)/],
  447: [/(^|\.)brec-(ana|val|sapp|calcul)(-|\.|$)/],
  452: [/(^|\.)rgp-(ana|val|sapp|calcul)(-|\.|$)/],
  453: [/(^|\.)fpf-(ana|val|sapp|calcul)(-|\.|$)/],
  454: [/(^|\.)emec-(ana|val|sapp|calcul)(-|\.|$)/],
  455: [/(^|\.)sxc-(ana|val|sapp|calcul)(-|\.|$)/],
  456: [/(^|\.)cmes-(ana|val|sapp)(-|\.|$)/],
  457: [/(^|\.)psol-(ana|val|sapp)(-|\.|$)/],
  460: [/(^|\.)ita-(ana|val|sapp|calcul)(-|\.|$)/],
  458: [/(^|\.)psyn-(ana|val|sapp)(-|\.|$)/, /btsmont-(acylation-froid|deanstark-acetal|fractionnee)/, /bts-rendement-guide/],
  451: [/(^|\.)lgv-(ana|val|sapp|calcul)(-|\.|$)/],
  450: [/(^|\.)psup-(ana|val|sapp|calcul)(-|\.|$)/],
  448: [/(^|\.)adh-(ana|val|sapp|calcul)(-|\.|$)/],
  449: [/(^|\.)rmat-(ana|val|sapp|calcul)(-|\.|$)/],
  437: [/(^|\.)dsc-(ana|val|sapp)(-|\.|$)/],
  438: [/(^|\.)spoly-(ana|val|sapp)(-|\.|$)/],
  439: [/(^|\.)polym-(ana|val|sapp|dp|moy)(-|\.|$)/],
  435: [/(^|\.)chl-(ana|val|sapp|calcul)(-|\.|$)/],   // Le château d’eau du labo : modèle et mesure (TSTL)   // Rectification et bilan de matière (BTS)   // Tolérance, capabilité et décision de conformité (BTS)
  308: [/uvs-ana-ir-ester$/, /uvs-ana-oxydation$/, /plausible\.uvs-val-ir$/],
  307: [/uvs-ana-energie$/, /uvs-ana-lambdamax$/, /plausible\.uvs-val-energie$/, /plausible\.uvs-val-etalonnage$/, /(^|\.)uvs-sapp-/],
  270: [/(^|\.)fvi-/, /plausible\.fvi-/, /(^|\.)eul-/, /plausible\.eul-/],
  144: [/(^|\.)stereo-/, /plausible\.stereo-/],
  142: [/(^|\.)co2dis-/, /plausible\.co2dis-/],
  // ── TSTL · Acides et bases (ancienne simulation 85 découpée en quatre, 19/11/2026)
  147: [/ab-(rel-ph-acide-faible|hyp-ph-acide-faible|dilution-acide-faible|acide-fort-faible-meme-c|ph-formule-base)/, /ab-acf-/],
  148: [/ab-(predominance-ph-pka|citrique-ph4)/, /relation\.diacide/, /ab-pred-/],
  149: [/ab-(rel-henderson|hyp-henderson|tampon-meme-ajout)/, /^abTampon/, /ab-tamp-/],
  85: [/ab-(choix-indicateur-acide-faible|demi-equivalence|pka-demi-equivalence|ph-equivalence-ok)/, /^titrage/, /hypothese\.titrage/, /^titrage-direct/, /ab-titr-/],
  141: [/(^|\.)tampstl-/, /plausible\.tampstl-/],                                                                  // Solution tampon : choix du couple et préparation (TSTL, PCM)
  120: [/lunet-/, /plausible\.lunet-/],                                                                              // La lunette astronomique (TSTL)
  151: [/ond1g-periode/, /plausible\.ond1g-periode/],                                                                // Ondes mécaniques : période, longueur d'onde (1G)
  115: [/lum1-/, /plausible\.lum1-/],                                                                                  // Lentille mince (1G)
  150: [/ond1g-celerite/, /plausible\.ond1g-celerite/],                                                          // Ondes mécaniques : célérité et retard (1G)
  107: [/mec-(em|epp|chute)/, /plausible\.mec-(epp|em)/],
  106: [/mec-(theoreme|travail|barriere|ec-)/, /plausible\.mec-/],
  // ── Terminale STL ──
  8: [/photoresistance|ctn|pont|eclairement|ur-|up-|ug-|r-augmente|echange-positions|n-(eclairement|plausible|hors)|sig-(gain|etalonnage)|modele-|arduino|algo|conforme-/],
  15: [/can|quantum|^(prevoir\.)?(bits|plage|fichier)/, /nb-valeurs|debit|n-hors|n-plausible|tension-can|sig-(moyenne|enregistreur)|repliement|echant|moyennage/],
  33: [/reponse-/, /^capteur$/, /sig-prev-rampe-retard/, /conforme-fumee/, /premord|premier-ordre|temps-reponse|tps-reponse|tr-modele|capteur-assez-rapide|prevoir\.reponse/],
  26: [/reservoir|flu-statique|manometre|statique|hauteur|vases|pression-cuve|tube-u|niveau|rho-eau/],
  27: [/flu-debit|flu-conv-debit|debit-2methodes|probleme\.cuve|flu-section\.2/],
  28: [/flu-section|retrecissement|conservation|diametre|probleme\.tuyau|vitesse-eau|cinetique|flu-venturi/],
  17: [/flu-pompe|^pompe$|relation\.pompe|p-hydraulique|pertes|bernoulli|torricelli|flu-jet/],
  5: [/regulP|commande-P|regulation-P|reg-pi|gain|soutirage|hysteresis|bande|equilibre|niveauTOR|reg-/],
  6: [/regulP|equilibre|commande-P|regulation-P|ecart-acceptable|gain|reg-ecart/],
  42: [/enrichissement|regle-leviers|plateaux|azeotrope|dist-simple-titre|bilan-residu|teb-melange/],
  41: [/montage-fractionnee|teb-ethanol|distil|alambic|rendement-dist|dist-bilan|plateaux|reflux|pierre-ponce|tete-colonne|dist-simple|hydro|dist-pression/],
  43: [/refracto/, /distil-pur/],
  31: [/paroi|epaisseur|^prevoir\.surface|vitrage|therm-lambda|therm-prev-serie/],
  32: [/probleme\.chauffeeau|relation\.vaporiser|^prevoir\.masse|bouilloire|paroi\.0|therm-pertes|chauffer-eau|chauffage|resistance|therm-cuve|energie-chauffage|c-eau/],
  30: [/therm-prev-glace|therm-fusion-glace|echangeur|therm-cocourant|^plausible\.melange/],
  605: [/chaudiere|chaufferie|therm-val-debit-gaz|relation\.vaporiser/],
  89: [/pac-|frigo|thermo-limite|chambrefroide/],
  46: [/champB|boussole|dipole|champ-aimant|champ-terre|deviation|deux-mesures-champ/],
  44: [/dsr-ana-pap|dsr-sapp-reducteur|moteurPas|vitesse-moteur|frequence-pas|pas-complet|delai-double|charge-pas-perdus|vitesse-limite|angle-pas|rotation-16|ctl-driver|bobine-chaude/],
  45: [/ctl-prev|delai-double|ctl-bobine-champ/],
  83: [/ondDiffraction|ond-.*diffraction|ond-diff|ond-fil|ond-cuve/],
  84: [/ondYoung|ondReseau|young|reseau|interferences|ond-spectro/],
  87: [/son-/],
  88: [/ech-/],
  91: [/e2d-/],
  86: [/^estRendement|est-/],
  92: [/^meca-/],
  // ── TSTL · Évaporation et cristallisation ──
  7: [/^cristal\.|crist-evaporateur|^solubilite$|cristaux-masse|plausible\.cristaux|relation\.solubilite-masse|rendement-crist|crist-evap-isotherme|crist-rendement-max|crist-bilan|crist-hyp-interpolation|crist-eau|crist-nacl-refroidir|crist-sursaturation-ok/],
};
export const aDesExosPropres = simId => (EXOS_DE_SIM[simId] || []).length > 0;
// Thèmes d'un autre chapitre qui concernent aussi la simulation (ex. temps de réponse d'un capteur : exercices de « Régulation »)
const DOMAINES_SUPPL = { 33: ['Régulation'] };
// Les exercices ne sont cherchés que parmi les thèmes du chapitre de la simulation (évite les homonymes d'un autre chapitre)
export const exosDeSim = (exos, simId) => {
  const m = EXOS_DE_SIM[simId] || [];
  if (!m.length) return [];
  const doms = [...domainesDe(chapitresDeSim(Number(simId))), ...(DOMAINES_SUPPL[simId] || [])];
  return exos.filter(e => e.comp !== 'REA' && doms.includes(e.domaine) && m.some(r => r.test(e.ex)));
};
