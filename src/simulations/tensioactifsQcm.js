// QCM du parcours guidé de la simulation 146 (Tensioactifs). L'ordre des propositions est mélangé à l'affichage.
export const QCM = {
  amphi: { options: ['La tête chargée : le groupe sulfate', 'La longue chaîne carbonée de la molécule', 'Les deux, car la molécule est amphiphile', 'Aucune des deux parties de la molécule'], bonne: 0 },
  famille: { options: ['Anionique', 'Cationique', 'Amphotère', 'Non ionique'], bonne: 0 },
  interface: { options: ['À la surface : tête dans l’eau, queue hors de l’eau', 'Au fond du récipient, où ils s’accumulent par gravité', 'Dans l’eau, en micelles dès les premières molécules', 'À la surface : la queue dans l’eau, la tête dans l’air'], bonne: 0 },
  micelles: { options: ['Elles s’associent en micelles, queues vers l’intérieur', 'Elles s’empilent en plusieurs couches à la surface', 'Elles restent isolées dans l’eau, de plus en plus nombreuses', 'Elles quittent la solution et passent dans l’air'], bonne: 0 },
  tension: { options: ['Au début du plateau, où la courbe cesse de descendre', 'Au point de départ de la courbe, à concentration nulle', 'Au point où la tension superficielle est la plus élevée', 'Au milieu de la partie qui descend, à la pente maximale'], bonne: 0 },
  conducti: { options: ['Non : sans ions, pas de rupture de pente ; on utilise la tensiométrie', 'Oui : la conductimétrie est la seule méthode possible pour la CMC', 'Oui : la conductivité s’effondre brutalement à la CMC', 'Non : la tensiométrie ne fonctionne que pour les non ioniques'], bonne: 0 },
  chaine: { options: ['Elle diminue fortement', 'Elle augmente fortement', 'Elle ne change pratiquement pas', 'Elle devient strictement nulle'], bonne: 0 },
  tete: { options: ['Le maltoside non ionique', 'Le SDS anionique', 'Les deux ont la même CMC', 'On ne peut pas le prévoir'], bonne: 0 },
  emulsion: { options: ['Il se place à l’interface huile-eau (queue dans l’huile, tête dans l’eau)', 'Il dissout l’huile dans l’eau pour former une seule phase', 'Il rend l’huile plus dense que l’eau pour qu’elle ne remonte plus à la surface', 'Il réagit chimiquement avec l’huile pour la rendre soluble dans l’eau'], bonne: 0 },
};
