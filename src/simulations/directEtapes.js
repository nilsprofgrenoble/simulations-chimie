// Étapes d'une séance en direct (ruban d'aide de DirectRuban.jsx)
export const ETAPES_DIRECT = [
  ['Lancer', 'Donnez un nom à la séance et lancez-la. Les élèves se connectent avec leur compte sur leur téléphone.'],
  ['Choisir', 'Piochez des questions dans la banque du chapitre (« Tout sélectionner », puis « Ajouter la sélection »).'],
  ['Poser', 'Cliquez « Ouvrir aux élèves » : la question apparaît sur leurs téléphones. « Projeter » l’affiche au tableau, sans les noms.'],
  ['Corriger', 'Quand tout le monde a répondu : « Fermer les réponses », puis « Afficher la correction ».'],
  ['Terminer', 'Après la dernière question : « Terminer et montrer le classement » (le top 5, avec les pseudos).'],
];

// Étape en cours (0 à 4) d'après l'état de la séance : sert au surlignage du ruban
export function etapeDirect(seance, questions) {
  if (!seance) return 0;
  if (!questions.length) return 1;
  if (questions.some(q => q.etat === 'ouverte')) return 2;
  if (questions.some(q => q.etat === 'fermee')) return 3;
  if (questions.every(q => q.etat === 'corrigee')) return 4;
  return 2;
}

// Mémoire de l'appareil (sans elle, l'aide reste simplement visible)
export const lireMemo = cle => { try { return window.localStorage.getItem(cle); } catch { return null; } };
export const ecrireMemo = (cle, v) => { try { if (v === null) window.localStorage.removeItem(cle); else window.localStorage.setItem(cle, v); } catch { /* sans mémorisation */ } };
export const marquerDejaLance = () => ecrireMemo('direct-deja-lance', '1');
export const dejaLance = () => lireMemo('direct-deja-lance') === '1';
