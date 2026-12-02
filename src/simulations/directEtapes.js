// Étapes d'une séance en direct (ruban d'aide de DirectRuban.jsx)
export const ETAPES_DIRECT = [
  ['Lancer', 'Donnez un nom à la séance et lancez-la. Les élèves se connectent sur leur téléphone avec l’identifiant que vous leur avez remis, ou tapent le code de la séance (sans compte).'],
  ['Choisir', 'Piochez des questions dans la banque du chapitre (« Tout sélectionner », puis « Ajouter la sélection »).'],
  ['Questions', 'Pour chaque question : ouvrir aux élèves, fermer les réponses, afficher la correction. Le gros bouton de la barre vous guide.'],
  ['Terminer', 'Après la dernière question : « Terminer et montrer le classement » (le top 5, avec les pseudos).'],
];

// Étape en cours (0 à 3) d'après l'état de la séance : sert au surlignage du ruban
export function etapeDirect(seance, questions) {
  if (!seance) return 0;
  if (!questions.length) return 1;
  if (questions.every(q => q.etat === 'corrigee')) return 3;
  return 2;   // « Questions » : ouvrir, fermer, corriger, pour chacune
}

// Où en est-on ? La question « en cours » (celle qu'on regarde, sinon l'ouverte, sinon la première pas encore corrigée),
// son rang, et la question à enchaîner une fois celle-ci corrigée (null après la dernière : il reste à terminer la séance).
export function pointDeSeance(questions, focusId) {
  if (!questions.length) return null;
  const reste = questions.filter(q => q.etat !== 'corrigee');
  const courante = questions.find(q => q.id === focusId) || questions.find(q => q.etat === 'ouverte') || reste[0] || questions[questions.length - 1];
  const rang = questions.indexOf(courante);
  const suivante = courante.etat === 'corrigee'
    ? (questions.slice(rang + 1).find(q => q.etat !== 'corrigee') || reste.find(q => q.id !== courante.id) || null)
    : null;
  return { courante, rang, total: questions.length, suivante };
}

// Phrase de la barre d'action : où on en est, en mots simples
export function consigneBarre({ q, nbRep, nbEleves, suivante }) {
  if (q.etat === 'prete') return 'Les élèves ne la voient pas encore. Ouvrez-la : elle s’affiche sur leurs téléphones.';
  if (q.etat === 'ouverte') return nbRep >= nbEleves && nbEleves > 0 ? 'Tout le monde a répondu. Vous pouvez fermer les réponses.' : 'Les élèves répondent. Fermez les réponses quand vous voulez passer à la correction.';
  if (q.etat === 'fermee') return 'Les réponses sont fermées. Affichez la correction : les élèves voient la bonne réponse.';
  return suivante ? 'La correction est affichée aux élèves. Passez à la question suivante.' : 'C’était la dernière question. Terminez la séance pour voir le classement.';
}
// Mémoire de l'appareil (sans elle, l'aide reste simplement visible)
export const lireMemo = cle => { try { return window.localStorage.getItem(cle); } catch { return null; } };
export const ecrireMemo = (cle, v) => { try { if (v === null) window.localStorage.removeItem(cle); else window.localStorage.setItem(cle, v); } catch { /* sans mémorisation */ } };
export const marquerDejaLance = () => ecrireMemo('direct-deja-lance', '1');
export const dejaLance = () => lireMemo('direct-deja-lance') === '1';
export const marquerEssaiFait = () => ecrireMemo('direct-essai-fait', '1');
export const essaiFait = () => lireMemo('direct-essai-fait') === '1';

// Après l'essai public : « Créer mon compte et préparer ma séance ». La demande survit au lien du mail
// (nouvel onglet, même navigateur) ; elle expire au bout de deux jours. « Mes classes » ouvre alors directement
// la séance avec code, et « Mon compte » propose d'y aller dès que le compte est créé.
const CLE_PREMIERE = 'direct-premiere-seance';
export const demanderPremiereSeance = () => ecrireMemo(CLE_PREMIERE, String(Date.now()));
export const premiereSeanceDemandee = () => { const t = Number(lireMemo(CLE_PREMIERE)); return t > 0 && Date.now() - t < 2 * 24 * 3600 * 1000; };
export const oublierPremiereSeance = () => ecrireMemo(CLE_PREMIERE, null);
