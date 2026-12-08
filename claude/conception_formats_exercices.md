# Nouveaux formats d'exercices par compétence (proposition à valider par Nils)

Rédigé le 08/12/2026. Point de départ : aujourd'hui presque tous les exercices S'APP se terminent par un calcul (« repérer les données utiles puis répondre : quelle est la valeur… »). Le calcul relève surtout de RÉALISER. Chaque compétence doit retrouver ses propres capacités (programme STL, tableau des compétences de la démarche scientifique).

## Capacités officielles et formats proposés

| Compétence | Capacités du programme | Formats proposés | Existe déjà ? |
|---|---|---|---|
| S'APPROPRIER | Énoncer une problématique ; rechercher et organiser l'information ; représenter la situation par un schéma | 1. **Légender un schéma** (étiquettes à placer sur des repères numérotés) ; 2. **Compléter un schéma-bloc** (boucle de régulation, chaîne de mesure) ; 3. **Trier les informations** d'un document : utiles / inutiles pour la question posée ; 4. **Choisir la problématique** qui correspond à une situation | 3 en partie ; 1, 2, 4 à créer |
| ANALYSER / RAISONNER | Hypothèses ; stratégie ; planifier ; ordre de grandeur ; choisir un modèle ; protocole ; prévoir | 1. Hypothèses d'un modèle ; 2. Choisir la relation ; 3. Prévoir sans calculer ; 4. **Ordonner les étapes** d'une stratégie ou d'un protocole ; 5. Estimer un ordre de grandeur | 1, 2, 3, 5 oui ; 4 à créer |
| RÉALISER | Mettre en œuvre une démarche ; utiliser un modèle ; procédures courantes (calculs, représentations) | Calculs à une ou deux étapes, conversions, lecture graphique, compléter un programme (Arduino), tracer un algorigramme | oui (REA), à enrichir avec les calculs aujourd'hui rangés en S'APP |
| VALIDER | Esprit critique, vraisemblance ; sources d'erreur, incertitude, référence ; confronter modèle et expérience ; améliorations | Plausible ? ; Compatible ? (hypothèses de métrologie explicites) ; **Identifier une source d'erreur** ; **Proposer une amélioration** | 2 premiers oui ; 2 derniers à créer |

## Exemple pilote : chapitre Régulation (inspiré du bac 2022, partie C)

**S'APP · Légender la boucle de régulation d'un camion frigorifique.** Schéma-bloc avec 4 cases numérotées et 4 flèches lettrées. L'élève place : correcteur, actionneur (groupe froid), procédé (caisson), capteur-transmetteur ; puis consigne, mesure, commande, perturbation. Capacité exigible : « identifier, nommer et connaître la fonction des éléments ; repérer les grandeurs réglée, réglante et perturbatrices ».

**S'APP · Quelle est la problématique ?** Court texte sur un bain thermostaté qui « dérive » : choisir parmi 3 formulations celle qui pose vraiment le problème (précision de la régulation), pas une question de détail.

**ANA · Ordonner la démarche** pour déterminer l'écart statique : tracer la caractéristique du régulateur, tracer celle du procédé, repérer le point de fonctionnement, lire l'écart.

**REA · Calcul** : écart statique à partir du point de fonctionnement lu (ce qui est aujourd'hui SAPP16).

**VAL · Source d'erreur** : le temps de réponse mesuré est plus long que prévu ; quelle cause est la plus probable ?

## Côté technique (à faire une seule fois, réutilisé partout)
- **Schéma à légender** : un schéma du site (les composants de schémas existent déjà) avec des pastilles numérotées ; sous le schéma, une liste déroulante par pastille, avec des étiquettes-pièges. Fonctionne au téléphone (pas de glisser-déposer). Correction pastille par pastille.
- **Ordonner** : liste d'étapes à remettre dans l'ordre avec des flèches haut/bas.
- Les autres formats sont des variantes de QCM existants.

## Retour de Nils (08/12/2026)
- Formats S'APP : validés, très bien.
- ANA : « hypothèses d'un modèle » risque d'être ennuyeux (ne pas en faire beaucoup) ; « choisir la relation », « prévoir sans calculer », « ordonner » : oui ; « ordre de grandeur » : bof.
- VAL : difficile à rendre intéressant ; piste à creuser : confronter un modèle à une expérience.
- Exemple pilote Régulation : validé.
- S'APP purement calculatoires : à retirer (« on se décrédibilise »), ou à transformer.

## Décisions à prendre par Nils (état initial)
1. Valider les formats ci-dessus (ou en retirer / ajouter).
2. Les exercices S'APP qui sont en réalité des calculs : les **laisser** (codes inchangés) et ajouter les nouveaux S'APP à côté, ou les **déplacer en REA** (ils changeraient alors de code). Proposition : les laisser, pour ne pas casser les codes déjà utilisés par les élèves.
3. Chapitre pilote : Régulation (proposé), puis généralisation chapitre par chapitre.
