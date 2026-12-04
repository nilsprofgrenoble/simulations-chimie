// ═══════════════════════════════════════════════════════════════════════════
//  CLASSEMENT PUBLIC : logique pure (sans React ni réseau). Les scores sont calculés par le serveur
//  (fonction « classement_public », supabase/13-classement.sql) à partir des mêmes données que le carnet.
//  Seuls les élèves qui l'ont choisi apparaissent : pseudo (liste fixe de src/classe.js), établissement, classe et score.
// ═══════════════════════════════════════════════════════════════════════════

// Les lames (classements), dans l'ordre où on les fait défiler. « code » = clé renvoyée par le serveur.
export const LAMES = [
  { code: 'etoiles', titre: 'Étoiles', icone: '⭐', unite: ['étoile', 'étoiles'], couleur: '#b45309', fond: '#fef3c7',
    sous: 'Toutes les étoiles gagnées : 3 pour un exercice ou un défi réussi du premier coup, 2 après une erreur, 1 sinon ; pour un parcours guidé : 3 sans erreur, 2 avec 1 à 3 erreurs, 1 avec 4 erreurs ou plus.' },
  { code: 'semaine', titre: 'Cette semaine', icone: '🔥', unite: ['exercice', 'exercices'], couleur: '#c2410c', fond: '#ffedd5',
    sous: 'Exercices et défis réussis depuis lundi. Le classement repart de zéro chaque lundi : tout le monde peut y entrer !' },
  { code: 'defis', titre: 'Défis', icone: '🎯', unite: ['défi', 'défis'], couleur: '#be185d', fond: '#fce7f3',
    sous: 'Nombre de défis et de parcours guidés de simulations réussis.' },
  { code: 'regularite', titre: 'Régularité', icone: '📅', unite: ['semaine', 'semaines'], couleur: '#0f766e', fond: '#ccfbf1',
    sous: 'Nombre de semaines différentes où l’élève a travaillé sur le site : travailler un peu, souvent, ça paie.' },
  { code: 'laser', titre: 'Laser Maze', icone: '🔦', unite: ['étoile', 'étoiles'], couleur: '#0369a1', fond: '#e0f2fe',
    sous: 'Jeu Laser Maze : total des étoiles obtenues sur les 8 niveaux (3 étoiles si tu réussis avec peu de pièces posées).' },
  { code: 'urgence', titre: 'Urgence au labo', icone: '🧪', unite: ['seconde d’avance', 'secondes d’avance'], couleur: '#b91c1c', fond: '#fee2e2',
    sous: 'Jeu Urgence au labo : total des secondes qu’il te restait avant l’explosion, sur les 3 missions réussies. Rejoue pour faire mieux !' },
];

export const libelleScore = (lame, n) => `${n} ${n > 1 ? lame.unite[1] : lame.unite[0]}`;
// Médaille d'un rang : { nom, couleur } (le pictogramme « medal » prend la couleur d'accent), null au-delà du 3e
export const MEDAILLES = [{ nom: 'or', couleur: '#f5b301' }, { nom: 'argent', couleur: '#b4bfcb' }, { nom: 'bronze', couleur: '#cd7f32' }];
export const medaille = rang => (rang >= 1 && rang <= 3 ? MEDAILLES[rang - 1] : null);

// Une ligne du classement est-elle celle de l'élève connecté ? moi = { adj, nom, classe, etab } (ou null)
export const estMoi = (ligne, moi) => !!moi && ligne.adj === moi.adj && ligne.nom === moi.nom && ligne.classe === moi.classe && ligne.etab === (moi.etab || '').trim();

// Classement de la classe (supabase/48) : les lignes n'ont ni établissement ni classe ; les pseudos sont uniques dans une classe.
// moi = { adj, nom, visible } : seul un élève qui a coché « Montrer mon pseudo dans ma classe » apparaît.
export const estMoiClasse = (ligne, moi) => !!moi && !!moi.visible && ligne.adj === moi.adj && ligne.nom === moi.nom;

// Lignes d'une lame, telles que renvoyées par le serveur (jamais plus de 30), tableau vide si rien
export const lignesDe = (donnees, code) => (Array.isArray(donnees?.lames?.[code]) ? donnees.lames[code] : []);

// Signaux d'alerte pour le professeur (aide au repérage, JAMAIS une preuve) à partir des exercices agrégés d'un élève
// (detail : [{ cle, reussi }]), du catalogue actuel (etq : clé → exercice) et des réussites « à vérifier » repérées par la base
// (marques : [{ cle, raison }], supabase/61-reussites-a-verifier.sql) :
//  • inconnus : exercices « réussis » absents du catalogue actuel (clés inventées, ou très anciens exercices retirés du site) ;
//  • marques : défi réussi sans temps passé sur la simulation, exercice enregistré déjà réussi, réussites à la chaîne.
// (L'ancien signal « réussi en moins de 10 s » est abandonné : il touchait de vrais élèves sur les questions courtes.)
export const MIN_INCONNUS = 5;
export function signauxSuspects(detail, etq, marques = []) {
  const reussis = (detail || []).filter(a => a.reussi);
  const inconnus = reussis.filter(a => !etq[a.cle]).length;
  return { inconnus, marques, suspect: inconnus >= MIN_INCONNUS || marques.length > 0 };
}

// Lundi de la semaine en cours, pour l'affichage (« depuis lundi 9 novembre »)
export const jourLundi = donnees => {
  const d = donnees?.lundi ? new Date(donnees.lundi) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';
};
