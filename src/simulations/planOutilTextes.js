// Vocabulaire (infobulles) et lecture en clair des résultats de l'outil « Plan factoriel »
export const GLOSSAIRE = {
  facteur: ['Facteur', 'Un réglage que vous choisissez et faites varier : une température, une quantité d’additif, un type de produit.'],
  niveau: ['Niveau', 'Chacune des deux valeurs essayées pour un facteur. On les note −1 (bas, ou premier choix) et +1 (haut, ou second choix).'],
  reponse: ['Réponse', 'Ce que vous mesurez sur chaque essai : une durée, une viscosité, une note.'],
  essai: ['Essai', 'Une combinaison précise des niveaux, réalisée puis mesurée. Un plan complet à k facteurs en compte 2ᵏ.'],
  repetition: ['Répétition', 'Le même essai refait entièrement : nouvelles pesées, nouveau mélange. L’écart entre les deux résultats montre la dispersion : on sait alors si un effet est plus grand que le hasard. Mesurer deux fois le même échantillon ne montre que la dispersion de l’appareil.'],
  effet: ['Effet (coefficient)', 'La moitié de l’écart entre la réponse moyenne à +1 et la réponse moyenne à −1. Son signe donne le sens : positif, la réponse monte.'],
  interaction: ['Interaction', 'L’effet d’un facteur change selon le niveau d’un autre. Sur le graphique, les deux droites ne sont pas parallèles.'],
  seuil: ['Seuil de décision', 'Un effet plus petit que ce seuil peut venir de la seule dispersion des mesures. Au-delà, on le dit significatif (risque de 5 % de se tromper, pour chaque effet : plus on en teste, plus un faux signal est probable).'],
  modele: ['Modèle', 'Une formule qui prévoit la réponse à partir des niveaux : la moyenne, plus chaque effet multiplié par sa variable codée.'],
  r2: ['Les trois R²', 'R² = 1 − somme des carrés des écarts / somme des carrés totale. Ajusté : on divise chacune par ses degrés de liberté. Prévisionnel : on remplace les écarts par ceux d’essais prévus sans avoir servi au calcul (PRESS).'],
  isoreponse: ['Courbe d’isoréponse', 'Une ligne qui relie les réglages donnant la même réponse prévue, comme une courbe de niveau sur une carte.'],
  constituant: ['Constituant', 'Un ingrédient dont vous faites varier la part. Les autres ingrédients de la formule gardent la même quantité dans tous les essais.'],
  minimum: ['Part minimale', 'La plus petite part acceptée pour ce constituant. Les trois minimums fixent le triangle étudié : le maximum de chacun s’en déduit, puisque le total fait 100 %.'],
  melange: ['Plan de mélange', 'Un plan où les facteurs sont des proportions. Leur somme vaut 100 % : si l’une monte, une autre baisse. On ne peut pas les régler séparément, d’où le triangle.'],
  synergie: ['Interaction dans un mélange', 'Le mélange de deux constituants donne une réponse différente de la moyenne des deux. Plus haute ou plus basse : c’est un effet du mélange lui-même.'],
  degmel: ['Trois modèles', 'Linéaire : la réponse est la moyenne des constituants, pondérée par leurs parts. Quadratique : on ajoute un terme par paire. Cubique spécial : on ajoute un terme pour les trois ensemble.'],
  ddl: ['Degrés de liberté', 'Le nombre de mesures moins le nombre de coefficients calculés. À zéro, le modèle repasse par toutes les mesures : plus rien ne permet de le vérifier.'],
  ajustement: ['Test d’ajustement', 'Il compare les écarts au modèle à la dispersion des essais refaits. Si les écarts sont nettement plus grands, il manque quelque chose au modèle.'],
  cahier: ['Cahier des charges', 'Les limites à respecter pour chaque réponse : au moins telle valeur, au plus telle autre.'],
  compromis: ['Compromis', 'La formule qui satisfait le mieux plusieurs objectifs à la fois, parfois contradictoires.'],
};

// Lecture en phrases d'une analyse (aide donnée à la demande)
export function lecture(A, noms, niveaux, fmt, unite) {
  const phrases = [];
  const tri = [...A.effets].sort((a, b) => Math.abs(b.a) - Math.abs(a.a));
  const net = tri.filter(e => (A.seuil ? e.significatif : true));
  if (A.seuil && !net.length) return ['Aucun effet ne dépasse le seuil : avec ces mesures, on ne peut distinguer aucun effet de la dispersion. Cela ne prouve pas que les facteurs n’agissent pas.'];
  if (!A.seuil) phrases.push('Il n’y a pas de seuil pour l’instant : on peut classer les effets par taille, sans dire lesquels sont réels.');
  const principaux = net.filter(e => e.t.length === 1).slice(0, A.seuil ? 5 : 2);
  principaux.forEach(e => {
    const i = e.t[0];
    const depend = net.some(q => q.t.length > 1 && q.t.includes(i) && A.seuil);
    phrases.push(`${noms[i]} : passer de « ${niveaux[i][0]} » à « ${niveaux[i][1]} » fait ${e.a >= 0 ? 'monter' : 'baisser'} la réponse de ${fmt(Math.abs(2 * e.a))}${unite} en moyenne${depend ? ', mais cet effet dépend d’un autre facteur (voir ci-dessous)' : ''}.`);
  });
  net.filter(e => e.t.length > 1).slice(0, A.seuil ? 4 : 1).forEach(e => phrases.push(`Interaction entre ${e.t.map(i => noms[i]).join(' et ')} : l’effet de l’un change selon le niveau ${e.t.length > 2 ? 'des autres' : 'de l’autre'}. Lisez les deux ensemble.`));
  const reste = A.seuil ? A.effets.filter(e => e.t.length === 1 && !e.significatif).map(e => noms[e.t[0]]) : [];
  if (reste.length) phrases.push(`Sous le seuil pour ${reste.join(', ')} : on ne peut pas distinguer son effet moyen de la dispersion.`);
  return phrases;
}
