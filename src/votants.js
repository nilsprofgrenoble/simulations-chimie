// Qui participe ? Ceux qui ont répondu aux questions déjà fermées (compte, code ou carte), plus ceux qui répondent maintenant.
// Tant qu'aucune autre question n'est fermée (la première), on ne connaît pas le total : 0, et l'écran dit seulement « 17 réponses ».
export function nbVotants(parQuestion, idQuestion, reponses) {
  const vus = new Set();
  for (const [id, ids] of parQuestion) if (id !== idQuestion) for (const u of ids) vus.add(u);
  if (!vus.size) return 0;
  for (const r of reponses) vus.add(r.user_id);
  return vus.size;
}
