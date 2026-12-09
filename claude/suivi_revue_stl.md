# Suivi de la revue des exercices TSTL (programme, annales, ECE)

Démarrée le 08/12/2026. Grille : capacité exigible citée ; ressemble à une annale ou une ECE ; un élève de STL le fait-il vraiment ? Références : `referentiel_annales_stl_spcl.md`, `conception_formats_exercices.md`.

Statuts : **0** non revu · **1** titres et questions audités · **2** énoncés et corrigés relus · **3** corrections publiées · **4** validé par Nils.
Un chapitre n'est « revu » qu'au statut 4.

## Décisions de Nils (à appliquer partout)
- 08/12 : plateaux théoriques hors programme.
- 08/12 : échangeurs : le calcul de S connaissant P, U et ΔTm EST au programme (ANA857, VAL638 conformes).
- 08/12 : fluides : la relation de Bernoulli est toujours donnée ; calculs simples, pas trop de maths.
- 08/12 : contrôle des systèmes : pas de calcul de champ magnétique.
- 08/12 : distillation : ni hydrodistillation ni entraînement à la vapeur (en SPCL tout est miscible) ; supprimés : SAPP66, SAPP67, SAPP68, ANA48, ANA71, ANA72, ANA234, ANA235, VAL86.
- 08/12 : formats validés (voir conception) ; ANA « hypothèses d'un modèle » à ne pas multiplier (ennuyeux) ; ANA « ordre de grandeur » : bof ; VAL : creuser « confronter modèle et expérience ».
- 08/12 : les S'APP qui ne sont que des calculs doivent disparaître ou être transformés.

## SPCL · Systèmes et procédés
| Chapitre | Exos | Statut | Candidats (codes affichés) | Remarques |
|---|---|---|---|---|
| Contrôle des systèmes | 34 | 3 | — | corrigé et publié le 08/12 (ANA17, ANA46, ANA70, VAL30, VAL113, VAL125, VAL127, sims 44-45-46) |
| Transmission de signaux numériques | 100 | 1 | — | titres conformes (CAN, filtres, seuils) |
| Régulation | 44 | 1 | — | titres conformes (P, PI, TOR, écart statique) ; chapitre pilote des nouveaux formats |
| Transferts thermiques | 44 | 1 | SAPP122 (limite théorique du COP) ; VAL12, VAL13, VAL116, VAL139, ANA244 (calorimétrie : plutôt PCM ?) | ANA857, VAL638 conformes |
| Transport des fluides | 53 | 1 | ANA85, ANA789, ANA790, ANA792, VAL531, VAL532 (formule λ·L/d : maths trop lourdes ?) | vérifier que Bernoulli est donnée partout |
| Distillation | 20 | 3 | VAL85 (pression réduite : au programme ?) | 9 exercices supprimés le 08/12 ; la simulation 42 parle encore de colonne à plateaux (à revoir) |
| Évaporation et cristallisation | 28 | 1 | VAL87 (dépression 0,80 bar sur Büchner : au programme ?) | reste conforme : solubilité, refroidissement, rendement, bilan d'évaporateur |
| Mesure et incertitudes | 29 | 3 | ANA43 et ANA44 retirés du chapitre TSTL le 08/12 (restent en Terminale générale) ; autres exercices (ANA67, ANA68, ANA79, ANA910, ANA124, ANA249, VAL108, VAL110) : relation déjà fournie dans l'énoncé, conservés | principe : en STL la relation est fournie dans un document, comme aux annales 2022 et 2024 |

## Retraits déjà publiés (réversibles ; codes affichés conservés)
- Lot 1 (08/12) : 169 S'APP masqués (`masquees`) : calculs déguisés ayant un jumeau Réaliser, doublons, mal rangés (dont SAPP289-290, SAPP262, SAPP291, SAPP548, SAPP805-806).
- Lot 2 : 27 exercices hors programme (`src/exosRetires.js`) : Malus (REA297), modulation d'amplitude et RLC accordé (ANA1490, ANA1491, ANA1493, VAL860, REA286, REA287, SAPP779-782), disque optique 1,22λ/ON (REA302, REA303, VAL877), poussée d'Archimède (ANA1327, ANA1328, VAL775, REA205), Henry (REA50, REA51), méso (ANA490), tan i (ANA1474, REA278).
- Lot 3 : looping entier (SAPP590-593, ANA1259, ANA1260, VAL741, REA173), Archimède (SAPP651-652), doublons (ANA1267, ANA1268, ANA914, REA299).
- Sous-thèmes supprimés car vidés : « Équation de dissolution et expression de Ks » (comblé ensuite : ANA1663, ANA1664, VAL963), « Porteuse et modulation d'amplitude », « Circuit accordé », « Looping ».
- Lot 4 : ANA315/318/1293 ajustés ; VAL810, VAL260, ANA1254, ANA1308 retirés.
- Lot 5 (revue des Réaliser) : REA241 (indice de stabilité inventé), REA53 + ANA483 + VAL266 (coefficient de distribution D), SAPP129 (unités fictives). REA337/ANA1640/VAL946 (puissance ∝ amplitude²) conservés : la capacité est au programme.
- Lot 6 : pertes de charge de Darcy hors programme : ANA85, VAL531, VAL532.
- Lot 7 : REA47, REA209, REA188, REA170, ANA1296 retirés ; SAPP620-621 masqués (calculs au-delà des capacités).
- Lot 8 : ANA1504 retiré (luminosité d'un télescope) ; REA292 sans la question sur le diamètre du faisceau ; ANA1457 : émissivité définie dans l'énoncé ; SAPP302-304 masqués (algèbre C·r/(1+r)).
- Lot 9 : SAPP528-531 (laser), SAPP522-523 (dimensionner un panneau), SAPP624-625 (force sur un ion) masqués : calculs enchaînés ayant un jumeau Réaliser.
- Lot 10 : SAPP549 masqué (Q/Δt trivial), SAPP128 retiré (rendement par équation du second degré).
- Lot 11 : ANA1535 (m ∝ t trivial), ANA1423 et REA239 (charge moyenne d'un hybride) retirés ; SAPP713-714 et SAPP715-716 masqués.
- Lot 12 : doublons retirés : VAL273, ANA915, VAL747, VAL748, ANA1326, ANA1347 ; ANA1295 (K′ = √K) retiré.
- Lot 13 : retirés ANA1461 (vision scotopique), VAL207 (œil myope), VAL643 (AFM), REA291 (champ d'un miroir plan), VAL853 (propagation avec tan), ANA1513, ANA1275, ANA1162 (doublons) ; masqués SAPP763-766, SAPP785-786, SAPP789-790, SAPP811-814.
- Formules ajoutées (décision de Nils pour les points « à trancher » : on garde et on fournit la relation) : VAL164, VAL165, VAL270 (relations de pH d'acide et de base faibles), ANA1375 (E = hc/λ), ANA1279, ANA1280, ANA1282, VAL751 (loi de gravitation), REA152 (ΔU = mcΔT), REA215 (tensions en série). Les SAPP et les autres REA affichaient déjà leurs formules ; ANA304 reste un choix de relation (les relations du formulaire sont à choisir).
- Ajouts : ANA1665 (hypothèses de la relation de Nernst) ; SAPP947 (schéma d'échangeur à contre-courant) ; SAPP948 (schéma de montage de distillation) ; VAL964-965 (confronter le modèle masse-ressort et la mesure) ; SAPP949 (schéma d'électrolyseur).
- Les REA « calcul » BTS (rhéologie, couleur, fluorescence X, ICP…) relèvent du BTS, hors périmètre TSTL.

## À trancher par Nils (programme : mention partielle)
énergie interne et Q = mcΔT (SAPP546-547, SAPP558-559, REA152-153) ; pH d'un acide faible par ½(pKa − log C) (SAPP297-298, ANA304, ANA306, VAL164, VAL165, VAL270, REA63-64) ; énergie du photon E = hν (SAPP672-673, REA217, ANA1375, VAL800) ; gravitation universelle et g = GM/R² (SAPP610-613, ANA1279-1282, VAL751, REA183-184) ; piles en série (REA215) ; cinétique quantitative en SPCL (SAPP125, SAPP127) ; ANA315, ANA318, VAL810 (équations du 2d et 3e degré) ; REA241 et SAPP129 (scores inventés) ; pente de σ par mL versé (SAPP573, SAPP594-597, VAL744, REA164, REA175-176) ; propagation d'incertitude de l'indice avec tan i déjà retirée.

## Reste à faire sur tous les chapitres (statut 1 → 2)
Exercices « à ajuster » (classe B des audits) : formules à fournir dans l'énoncé (annales : formulaire), calculs à alléger, vocabulaire. Rapports détaillés : `/tmp/w/audit_*.md` (session du 08/12).

## SPCL · Ondes
| Chapitre | Exos (avant retraits) | Statut | Remarques |
|---|---|---|---|
| Ondes | 12 | 1 | audité |
| Phénomènes oscillants | 31 | 1 | titres de SAPP727/SAPP728 inversés (SAPP retirés ou à corriger) ; énergie du ressort à vérifier |
| Ondes stationnaires et modes propres | 29 | 1 | le plus fidèle au programme ; SAPP retirés |
| Rayonnement et photométrie | 43 | 1 | Malus retiré ; sous-thème « sources d'éclairage » à garder (efficacité lumineuse, Wien au programme) |
| Réfraction, réflexion totale, indice | 35 | 1 | tan i retiré |
| Transmettre l'information | 45 | 1 | RLC accordé et modulation retirés ; débit max d'une fibre conservé |
| Miroirs et télescope | 31 | 1 | formule 1,22λ/ON à fournir ou retirer (REA294) |
| Stocker, lire et afficher l'information | 57 | 1 | disque optique retiré |
| L'œil, la loupe, le microscope, la lunette | 33 | 1 | VAL207, REA27 (œil myope), VAL643 (AFM) à vérifier |

## SPCL · Chimie et développement durable
| Chapitre | Exos (avant retraits) | Statut | Remarques |
|---|---|---|---|
| Acides et bases | 41 | 1 | pH d'acide faible : à trancher ; doublons ANA314/ANA914 traités |
| Conductivité et titrages conductimétriques | 47 | 1 | pentes de σ par mL : à passer en comparaison qualitative |
| Oxydo-réduction : potentiel et titrages | 70 | 1 | ajouter 1 ou 2 exercices sur les hypothèses de Nernst (activités, 0,06 V à 25 °C) |
| Spectroscopies | 22 | 1 | énergie du photon à trancher |
| Solubilité | 32 | 1 | **sous-thème Ks vide** : créer ANA/VAL équation de dissolution et Ks |
| Électrolyse et électrosynthèse | 21 | 1 | manque un schéma d'électrolyseur et « prévoir les réactions aux électrodes » |
| Synthèse organique | 62 | 1 | REA241, SAPP129, ANA315, ANA318, VAL810 à revoir |

## PCM (référentiel d'annales PCM à constituer : sans lui, jugement fondé sur le seul programme)
| Chapitre | Exos (avant retraits) | Statut | Remarques |
|---|---|---|---|
| Structure spatiale | 36 | 1 | ANA490 retiré ; SAPP262, SAPP291 retirés |
| Réactions acido-basiques | 59 | 1 | Henry retiré ; extraction K et D à revoir (VAL265-266) |
| Oxydo-réduction et piles | 20 | 1 | piles en série à trancher |
| Énergie chimique | 24 | 1 | pouvoir calorifique conservé (VAL942 à vérifier) |
| Cinétique | 22 | 1 | |
| Radioactivité | 12 | 1 | loi de décroissance conservée |
| Mouvements et interactions | 81 | 1 | Archimède retiré ; gravitation à trancher |
| Énergie électrique | 34 | 1 | proche du programme |
| Énergie et ondes | 34 | 1 | éclairement à distance : fournir S = 4πd² et l'hypothèse source isotrope |
| Chaînes énergétiques | 43 | 1 | énergie interne : à trancher |
| Énergie mécanique | 70 | 1 | looping retiré ; doublons retirés |

## 2GT — lot 1 (9 déc. 2026)
Référence : programme de seconde GT (BO 2019) — « relier qualitativement intensité sonore et niveau d'intensité sonore ».
Retirés/masqués (niveau sonore, facteur d'intensité ×10 / +3 dB hors programme) : SAPP401 (masqué), ANA649, VAL415, REA106 (questions « combien de fois plus intense » et « machines identiques » enlevées). Reste dans la sim 192 (parcours et fiches) : repère +10 dB ≈ ×10, à trancher.
Le reste du 2GT (mouvement, forces, mole, équation, réactif limitant, CCM, lentille, prisme, Ohm, incertitude) est conforme au programme.

## 1G — lot 1 (9 déc. 2026)
Référence : programme de première spécialité (BO 2019) ; comparaison à une valeur de référence = qualitative en première, critère quantitatif (|x − x_ref| ≤ 2u) en terminale.
Sortis de la Première (restent en TG/BTS) : « Degré d'un vinaigre », « Masse d'acide dans un comprimé d'aspirine », « Deux méthodes de dosage », « Contrôle d'une solution étalon », « Mesure de l'intensité de la pesanteur » (VAL, règle 2u).
Reste conforme : incertitude type A et B (au programme de 1re), énergies de liaison, Mariotte, statique des fluides (relation fournie), lentille (relations fournies), photons/niveaux, électricité (Joule, rendement, source réelle).

## 2GT — sim 192 alignée sur le programme (9 déc. 2026)
Parcours guidé, fiches, défi « Classer » et hypothèses passés en qualitatif : plus de « +10 dB = ×10 » ni « +3 dB = ×2 » à restituer ou calculer. Étape « Du facteur au niveau » supprimée (parcours : 11 étapes, clé de sauvegarde v2). Défi : classement seulement. Le sonomètre fictif de l'exploration affiche toujours l'intensité relative (illustration, précisée dans les hypothèses). Reste : durée repère « +3 dB : durée ÷ 2 » (lecture d'un tableau de prévention).

## Terminale générale : lot 0 et lot 1 (09/12/2026)
- Fiche de référence créée : claude/annales_bac_generale.md (4 sujets bac 2025-2026).
- Famille VAL « compatible » : le quotient |x − x_ref| / u (écriture du bac) est rappelé dans la méthode et dans l'aide du verdict ; la règle « écart ≤ 2·u » est inchangée.
- Relations fournies ajoutées aux énoncés : ANA737, ANA738, ANA739, ANA1113, ANA1114 (relation de Bernoulli) et ANA1155 (φ = ΔT / R_th). Les ANA sur l'albédo, Mars/Vénus, le refroidissement de Newton énonçaient déjà leur loi.
- Balayage automatique des ANA de Tg : plus aucune loi citée sans être énoncée.
- Reste à faire : revue des SAPP/VAL/REA de Tg chapitre par chapitre ; exercices « compléter une ligne Python » (absents des banques d'exercices Tg, présents dans les sujets de bac).

## Terminale générale : exercices Python (09/12/2026)
- Six ANA « Choisir la bonne relation » où l'élève complète une ligne de programme Python (format des sujets de bac) : ANA1666 (Euler, charge RC), ANA1667 (Euler, refroidissement de Newton), ANA1668 (ordre 1 : k = −pente de ln[A]), ANA1669 (titrage conductimétrique : V_E par intersection de deux droites), ANA1670 (incertitude composée avec exposant), ANA1671 (quotient |ρ − ρ_ref| / u).
- Affichage : bloc de code numéroté dans l'énoncé ; options Python écrites entre accents graves (`...`) dans la banque pour être affichées en code brut.
- Ajout : ANA1672 (t½ = ln 2 / k en Python, relation fournie) et ANA1673 (rendement d'une synthèse avec le réactif limitant). Les hypothèses sont explicitées dans ANA1670 (mesures indépendantes) et ANA1671 (référence exacte, facteur d'élargissement 2, loi normale).
- Contrôle de pertinence (09/12/2026) : les huit programmes ont été exécutés avec la réponse correcte (RC → E, Newton → T_ext, k ≈ 5,0×10⁻³ s⁻¹, u(ρ) ≈ 0,073 g·cm⁻³, z = 0,75, t½ ≈ 139 s, η = 72 %) ; chaque exercice a une seule bonne réponse et la valide sur le site.

## Terminale générale : S'APP et REA, mécanismes (09/12/2026)
- SAPP413 et SAPP414 (compter des chocs efficaces dans une boîte) masqués ; REA110 réduit à deux questions (atomes d'un acte, bilan d'un mécanisme), titre « Mécanismes réactionnels : atomes d'un acte et bilan d'un mécanisme (TG) ». Motif : pourcentages sur des chocs, sans capacité du programme (les chocs efficaces s'interprètent qualitativement).
- Parcours des 101 S'APP et 47 REA de Tg par titre : autre point douteux relevé mais laissé : SAPP435/436 (électrons de valence, schéma de Lewis : prérequis de Première dans le chapitre « composition »).

## Terminale générale : relecture des REA et des problèmes ANA (09/12/2026)
- Relecture des questions des 47 REA de Tg (un tirage chacun) : aucune question hors programme trouvée en dehors de REA110 (traité). Points laissés : REA95 (orbite stationnaire, racine cubique), REA120 (distance par niveau sonore en champ libre) : calculs en une relation fournie, dans l'esprit des sujets de bac ; REA39 (acides α-aminés) : dans le programme.
- Problèmes ANA de Tg : seulement ANA283 (fil et diffraction), ANA14 (pompe doseuse) et ANA15 (nombre de mesures) ; conservés.
- Lewis (SAPP435, SAPP436, REA116) conservés à la demande de Nils (prérequis des transferts de H⁺).

## Contrôle des parcours guidés Tg et SAPP125/127 (09/12/2026)
- Parcours guidés rejoués sur les 47 simulations de Tg (55 parcours, 609 étapes jouées) après tous les changements du jour : 0 problème ; 44 étapes manuelles (curseurs, dessin) non testables par le robot.
- SAPP125 et SAPP127 (temps de demi-réaction, catalyseur) : conservés, t½ = ln 2 / k avec k donné, dans l'esprit des sujets.

## Sim 192 (niveau sonore 2GT) : alignement qualitatif
- Retiré : ligne « Intensité (par rapport à la référence) × facteur » du sonomètre fictif, et la phrase sur l'« intensité relative ».
- Retiré : repère « +3 dB ⇒ durée ÷ 2 » (fiche, notes, liste) ; remplacé par « plus le niveau est élevé, plus la durée repère est courte ».
- Parcours rejoué : 11 étapes, 0 problème.

## Revue des 47 simulations de Terminale générale
- Parcours rejoués : 0 problème (revue précédente).
- Balayage du contenu : dérivées, primitives, équations différentielles du 1er ordre, ln, loi de Kohlrausch, Bernoulli, Doppler, etc. sont tous au programme de Terminale ; les solutions d'équations différentielles sont données dans l'énoncé (RC, Newton, ordre 1).
- Les limites de modèle (Kohlrausch > 10 mmol/L, lumière parasite UV-visible, relativité hors programme, particule non relativiste) sont signalées comme telles dans les notes.
- Aucune dérive calculatoire trouvée : rien à retirer. Sim 192 (2GT) déjà alignée.
