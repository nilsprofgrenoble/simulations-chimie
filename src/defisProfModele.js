// ═══════════════════════════════════════════════════════════════════════════
//  DÉFIS ET PALIERS DES ENSEIGNANTS (logique pure, sans réseau : testée par defisProfModele.test.mjs).
//  Un défi = une action réelle sur le site. 1 étoile par défi réussi. Six paliers (noms choisis par Nils) :
//  les cinq premiers se débloquent avec les étoiles ; le dernier, honorifique, demande le palier 5 ET le bonus des élèves
//  (1 point par élève actif avec pseudo visible dans sa classe, 40 par classe au plus : jamais central).
//  Les clés correspondent à supabase/50-defis-enseignants.sql (fonction prof_defis).
// ═══════════════════════════════════════════════════════════════════════════
export const PALIERS = [
  { n: 1, nom: 'Blouse encore sous plastique', seuil: 0, devise: 'Les premiers pas' },
  { n: 2, nom: 'Bécher à moitié plein', seuil: 3, devise: 'Une classe prête à travailler' },
  { n: 3, nom: 'Réaction amorcée', seuil: 6, devise: 'Les premiers usages avec les élèves' },
  { n: 4, nom: 'Catalyseur de vocations', seuil: 11, devise: 'Des élèves qui participent' },
  { n: 5, nom: 'Verrerie de classe A', seuil: 16, devise: 'Tout le site au service de la classe' },
  { n: 6, nom: 'Nobel de la paillasse', seuil: null, devise: 'Honorifique : le palier 5 et des élèves engagés' },
];
export const BONUS_NOBEL = 20;
export const BONUS_CADRE = 10; // cadre doré autour de l'aquarelle dès 10 points d'élèves engagés
export const BONUS_MAX_PAR_CLASSE = 40;

// Défi -> page d'essai public (sans compte, rien n'est enregistré) qui montre la marche à suivre : 349 questions en direct, 357 devoirs, 358 TP à rendre, 359 créer sa classe
export const ESSAI_DEFI = {
  classe_creee: 359, imprimer_fiches: 359,
  devoir_sim: 357, a_reprendre: 357, devoir_cible: 357,
  direct_essai: 349, direct_lance: 349, direct_prepare: 349, direct_classement: 349,
  tp_rendre: 358, compte_rendu: 358, retour: 358, devoir_donnees: 358,
};

// aide : la marche à suivre (où cliquer), volontairement sans bouton « Y aller » : l'enseignant apprend ainsi où se trouve la fonction
export const DEFIS = [
  { cle: 'compte', palier: 1, titre: 'Créer mon compte enseignant', aide: 'C’est fait : bienvenue !' },
  { cle: 'voir_eleve', palier: 1, titre: 'Voir le site comme un élève', aide: '« Mon compte et outils » (sous le choix de la classe) → « Voir comme un élève ».' },
  { cle: 'ouvrir_sim', palier: 1, titre: 'Ouvrir une simulation de mon niveau', aide: 'Depuis l’accueil du site, choisissez votre niveau puis une simulation : le bouton « Donner en devoir » apparaît en haut.' },
  { cle: 'classe_creee', palier: 2, titre: 'Créer ma première classe', aide: '« Mon compte et outils » → « Nouvelle classe » : un nom, un préfixe, un nombre d’élèves. Les comptes sont créés d’un coup.' },
  { cle: 'imprimer_fiches', palier: 2, titre: 'Imprimer les fiches de connexion', aide: 'Les fiches s’impriment juste après la création d’une classe ou l’ajout d’élèves, quand les mots de passe s’affichent (une seule fois) : bouton « Imprimer les fiches ». Si des élèves de vos classes se sont déjà connectés, ce défi est validé automatiquement.' },
  { cle: 'chapitre', palier: 2, titre: 'Choisir le chapitre en cours', aide: 'Onglet « Réglages » → « Chapitre en cours » : les élèves le voient en tête de leur entraînement.' },
  { cle: 'devoir_sim', palier: 3, titre: 'Donner un premier devoir de simulation', aide: 'Onglet « Donner du travail » → « Nouveau devoir ».' },
  { cle: 'direct_essai', palier: 3, titre: 'Essayer les Questions en direct sans élèves', aide: 'Onglet « Questions en direct » → « Essayer sans élèves » : une séance fictive de 2 minutes avec les vrais boutons.' },
  { cle: 'direct_lance', palier: 3, titre: 'Lancer ma première séance de Questions en direct', aide: 'Onglet « Questions en direct » (ou la carte « Questions en direct » de l’accueil de la classe) : lancez une séance, les élèves répondent sur leur téléphone et vous voyez les réponses arriver.' },
  { cle: 'eleve_connecte', palier: 3, titre: 'Voir un premier élève travailler', aide: 'Distribuez les fiches : le défi se coche tout seul dès qu’un élève a travaillé.' },
  { cle: 'a_reprendre', palier: 3, titre: 'Consulter « À reprendre en classe »', aide: 'Onglet « Accueil » de la classe → carte « À reprendre en classe » → « Voir tout ».' },
  { cle: 'direct_classement', palier: 4, titre: 'Projeter le classement de fin de séance', aide: 'À la fin d’une séance en direct : « Terminer et montrer le classement ».' },
  { cle: 'pseudos_classe', palier: 4, titre: 'Voir des élèves dans le classement de la classe', aide: 'Il est ouvert par défaut. Demandez aux élèves de choisir un pseudo et de cocher « Montrer mon pseudo dans ma classe » (onglet « Ma classe » de leur espace). Il suffit de 5 élèves, ou de la moitié d’une petite classe.' },
  { cle: 'vie_classe', palier: 4, titre: 'Activer la vie de classe', aide: 'Onglet « Réglages » → « Vie de classe » → « Activer la vie de classe » : objectif collectif et prouesses de la semaine, sans classement individuel.' },
  { cle: 'classe_active', palier: 4, titre: 'Avoir la moitié de la classe active sur 30 jours', aide: 'Un devoir régulier et des Questions en direct font l’essentiel.' },
  { cle: 'classement_public', palier: 4, titre: 'Ouvrir le classement public', aide: 'Onglet « Réglages » → « Établissement et classement public » : indiquez l’établissement de la classe.' },
  { cle: 'devoir_cible', palier: 5, titre: 'Donner un devoir à quelques élèves seulement', aide: 'Dans le formulaire de devoir : choisissez les élèves concernés.' },
  { cle: 'direct_prepare', palier: 5, titre: 'Préparer une séance en direct à l’avance', aide: 'Onglet « Questions en direct » → « Composer ma séance » → « Préparer sans lancer ».' },
  { cle: 'tp_rendre', palier: 5, titre: 'Publier un TP à rendre', aide: 'Onglet « Donner du travail », menu « Nouveau devoir », puis « TP à rendre ».' },
  { cle: 'compte_rendu', palier: 5, titre: 'Ajouter un compte rendu à un TP', aide: 'Dans la fiche du TP : carte « Compte rendu à compléter ».' },
  { cle: 'devoir_donnees', palier: 5, titre: 'Donner un devoir avec le Tableur', aide: 'Fiche du TP : ajoutez un document Tableur.' },
  { cle: 'groupes', palier: 5, titre: 'Former des binômes', aide: 'Fiche du TP, onglet « Groupes ».' },
  { cle: 'retour', palier: 5, titre: 'Rédiger un retour sur une copie', aide: 'Fiche du TP, copie d’un élève rendue : commentaire et niveau.' },
  { cle: 'collegue', palier: 5, titre: 'Partager ma classe avec un collègue', aide: 'Bouton « Inviter un collègue », en haut de « Mes classes », à côté du nom de la classe.' },
  { cle: 'signalement', palier: 6, titre: 'Signaler un problème ou une idée', aide: 'Bouton « Un problème ? » en bas de page : un retour direct à l’auteur du site.' },
];

const CLES = new Set(DEFIS.map(d => d.cle));
const ensemble = faits => new Set((faits || []).filter(c => CLES.has(c)));

export const etoilesProf = faits => ensemble(faits).size;

// Palier atteint : cinq premiers par les étoiles ; Nobel = palier 5 + bonus des élèves
export function palierProf(faits, bonus = 0) {
  const e = etoilesProf(faits);
  let n = 1;
  for (const p of PALIERS) if (p.seuil !== null && e >= p.seuil) n = p.n;
  if (n >= 5 && bonus >= BONUS_NOBEL) n = 6;
  return n;
}

// Premier défi non réussi, dans l'ordre de la liste (palier le plus bas d'abord)
export function prochainDefi(faits) {
  const f = ensemble(faits);
  return DEFIS.find(d => !f.has(d.cle)) || null;
}

// Avancée vers le palier suivant : { suivant, manque, fait, cible } (suivant = null si tout est atteint)
export function avanceeProf(faits, bonus = 0) {
  const e = etoilesProf(faits), n = palierProf(faits, bonus);
  const prochain = PALIERS.find(p => p.n === n + 1);
  if (!prochain) return { suivant: null, manque: 0, fait: e, cible: e };
  if (prochain.seuil === null) return { suivant: prochain, manque: Math.max(0, BONUS_NOBEL - bonus), fait: bonus, cible: BONUS_NOBEL, parBonus: true };
  return { suivant: prochain, manque: Math.max(0, prochain.seuil - e), fait: e, cible: prochain.seuil };
}

export const defisDuPalier = n => DEFIS.filter(d => d.palier === n);
