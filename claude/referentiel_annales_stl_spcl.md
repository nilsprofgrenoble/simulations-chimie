# Référentiel « esprit de la filière » : annales STL SPCL (Systèmes et procédés)

Créé le 08/12/2026 à partir du Drive de Nils (annales 2013-2026 et ECE). À relire avant de créer ou rénover un exercice TSTL SPCL.
Règle : un exercice doit ressembler à une question de ce référentiel ET viser une capacité exigible du programme.

## Ce que les annales demandent en « Analyse et contrôle des flux d'informations »
Source : bac 2022 (vaccin, partie A), bac 2024 (savons, partie D), tableau « ANNALES STL SPCL » de Nils.
- Moteur pas à pas : **compter des pas** (512 pas = 1 tour, donc 256 pas pour un demi-tour), convertir en fractions de tour (1/3 de tour = 512/3 pas), expliquer **pourquoi le rotor ne revient pas exactement à sa position** après un tour (nombre de pas non entier, arrondi).
- Microcontrôleur / Arduino : **lire un extrait de programme** (step(), delay(), boucle loop()), **le modifier** (autres durées, fractions de tour), **compléter une condition** (if masse > 200), **tracer un algorigramme**.
- Chaîne de mesure : CAN (nombre de valeurs 2^n, quantum q = ΔU/(2^n − 1) ou ΔU/2^n selon l'énoncé), caractéristique U = f(θ) capteur-transmetteur, vérifier le cahier des charges.
- Régulation : TOR ou action continue, nommer les éléments de la boucle (consigne, mesure, commande, perturbation), avantage de l'action continue.
- Métrologie : écart normalisé z = |X − Xref| / u(X), compatible si z < 2 (ou ≤ 2) ; l'énoncé fournit le critère.
- Capteurs : détecteur à lames vibrantes (résonance, facteur de qualité), sonde à ultrasons (célérité, durée aller-retour), Pt100.

## Ce que les annales ne demandent jamais (vérifié sur 2022 et 2024)
- Aucun calcul de champ magnétique (ni boussole des tangentes, ni superposition vectorielle, ni formule de solénoïde, ni loi en 1/r³).
- Pas de calcul d'angle à partir de B(aimant) et B(Terre).
- Le moteur pas à pas est un **objet technique piloté** : on s'intéresse au nombre de pas, au programme et à la cause d'un décalage, pas aux champs créés par les bobines.

## Précisions de Nils (08/12/2026)
- Échangeurs : calcul de la surface S connaissant la puissance transférée, U et ΔTm : au programme.
- Fluides : la relation de Bernoulli est toujours donnée dans l'énoncé ; les calculs restent simples.
- Distillation : pas de plateaux théoriques.

## Style des questions
- Verbes d'action : citer, nommer, indiquer, justifier, vérifier que (valeur donnée), calculer (une seule étape), déterminer graphiquement, compléter.
- Calculs : une ou deux étapes, valeurs « rondes » ou fournies, formules souvent données dans un document.
- Chaque question s'appuie sur un document (schéma, extrait de programme, courbe).

## Réserve
Je n'ai lu en entier que les sujets 2022 (vaccin) et 2024 (savons). Le tableau récapitulatif de Nils décrit les autres années ; les ECE du Drive n'ont pas été dépouillées une à une (aucun sujet trouvé sur champ magnétique ou moteur pas à pas par recherche de texte, mais les PDF scannés peuvent échapper à la recherche).

## Conséquence pour le site
- Sims 44 et 45 (moteur pas à pas, code) : le cœur doit rester pas / tour / programme / algorigramme, comme dans les annales.
- Sim 46 (boussole, champ) : activité expérimentale qualitative (capacités expérimentales du programme), jamais de calcul.
