// « Séance express » : à partir d’un chapitre, 5 questions prêtes à ouvrir, sans rien choisir.
// Principe : questions qualitatives d'abord (rythme vif, lisibles au tableau), une par capacité du programme à tour de rôle
// (on balaie le chapitre au lieu de s'attarder sur un point), puis rangées de la plus facile à la plus difficile.
// `points` (facultatif) : ensemble de points du programme (clés de `chapitre.themes`) déjà traités en classe ; la séance ne tire que dedans.
// Vide ou absent = tout le chapitre.
// `vues` (facultatif, Map énoncé → date) : si les questions jamais posées ne suffisent pas, on complète avec les déjà posées, les plus anciennes d'abord.
// Fonction pure : l'aléa est injecté pour les tests.
export const NB_EXPRESS = 5;

export function selectionExpress(chapitre, { n = NB_EXPRESS, deja = new Set(), hasard = Math.random, points = null, vues = null } = {}) {
  if (!chapitre || !Array.isArray(chapitre.questions)) return [];
  const pointDe = Object.fromEntries((chapitre.capacites || []).map(c => [c[0], c[2]]));
  const dansPoints = q => !points || !points.size || points.has(pointDe[q.cap]);
  const libres = chapitre.questions.filter(q => !deja.has(q.enonce) && dansPoints(q));
  const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ordreCap = (chapitre.capacites || []).map(c => c[0]);
  const choisies = [];
  // d'abord les qualitatives, puis (si le chapitre en manque) les questions à calcul
  for (const genre of ['qcm', 'num']) {
    if (choisies.length >= n) break;
    const parCap = new Map();
    for (const q of libres.filter(x => x.type === genre)) { if (!parCap.has(q.cap)) parCap.set(q.cap, []); parCap.get(q.cap).push(q); }
    const files = [...parCap.entries()].sort((a, b) => (ordreCap.indexOf(a[0]) + 1 || 999) - (ordreCap.indexOf(b[0]) + 1 || 999)).map(([, qs]) => melange(qs));
    while (choisies.length < n && files.some(f => f.length)) for (const f of files) { if (f.length && choisies.length < n) choisies.push(f.shift()); }
  }
  if (vues && choisies.length < n) {
    const posees = chapitre.questions.filter(q => deja.has(q.enonce) && dansPoints(q) && !choisies.includes(q));
    const ordre = melange(posees).sort((a, b) => (vues.get(a.enonce) || 0) - (vues.get(b.enonce) || 0));   // tri stable : à date égale, l'ordre mélangé
    for (const q of ordre) { if (choisies.length >= n) break; choisies.push(q); }
  }
  return choisies.map((q, i) => [q, i]).sort((a, b) => (a[0].niv || 0) - (b[0].niv || 0) || a[1] - b[1]).map(x => x[0]);
}
