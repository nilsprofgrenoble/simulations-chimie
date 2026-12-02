// « Séance express » : à partir d'un chapitre, 8 questions prêtes à ouvrir, sans rien choisir.
// Principe : questions qualitatives d'abord (rythme vif, lisibles au tableau), une par capacité du programme à tour de rôle
// (on balaie le chapitre au lieu de s'attarder sur un point), puis rangées de la plus facile à la plus difficile.
// Fonction pure : l'aléa est injecté pour les tests.
export const NB_EXPRESS = 8;

export function selectionExpress(chapitre, { n = NB_EXPRESS, deja = new Set(), hasard = Math.random } = {}) {
  if (!chapitre || !Array.isArray(chapitre.questions)) return [];
  const libres = chapitre.questions.filter(q => !deja.has(q.enonce));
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
  return choisies.map((q, i) => [q, i]).sort((a, b) => (a[0].niv || 0) - (b[0].niv || 0) || a[1] - b[1]).map(x => x[0]);
}
