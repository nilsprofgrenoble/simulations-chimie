// Quelle est la question en cours, et quelle est la prochaine action ? Même ordre qu'au tableau : ouvrir, fermer, corriger, suivante.
export function questionEnCours(questions) {
  const ouverte = questions.find(q => q.etat === 'ouverte');
  if (ouverte) return ouverte;
  const posees = questions.filter(q => q.etat !== 'prete');
  if (!posees.length) return questions[0] || null;
  return posees.reduce((a, b) => (String(b.ouverte_le || '') >= String(a.ouverte_le || '') ? b : a));
}
export function prochaineAction(questions) {
  const q = questionEnCours(questions);
  if (!q) return null;
  const rang = x => questions.indexOf(x) + 1;
  if (q.etat === 'prete') return { q, rang: rang(q), etapes: [{ lib: `Ouvrir la question ${rang(q)}`, id: q.id, etat: 'ouverte' }] };
  if (q.etat === 'ouverte') return { q, rang: rang(q), etapes: [{ lib: 'Fermer les réponses', id: q.id, etat: 'fermee' }] };
  if (q.etat === 'fermee') return { q, rang: rang(q), etapes: [{ lib: 'Afficher la correction', id: q.id, etat: 'corrigee' }, { lib: 'Rouvrir', id: q.id, etat: 'ouverte', discret: true }] };
  const suivante = questions.slice(rang(q)).find(x => x.etat === 'prete') || questions.find(x => x.etat === 'prete');
  return { q, rang: rang(q), etapes: suivante ? [{ lib: `Ouvrir la question ${rang(suivante)}`, id: suivante.id, etat: 'ouverte' }] : [] };
}
