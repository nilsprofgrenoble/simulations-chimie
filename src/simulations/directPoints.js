// ═══════════════════════════════════════════════════════════════════════════
//  « POINTS TRAITÉS » d'une classe sur un chapitre (P0, 16 déc. 2026) : l'enseignant coche les points du programme (sous-thèmes de la banque
//  « Questions en direct ») déjà vus en classe ; la séance express ne tire que dedans, et « Composer ma séance » replie les autres.
//  Aucune coche = « Tout le programme du chapitre ».
//  Gardé dans le navigateur de l'enseignant (localStorage, protégé par try/catch) : aucun script SQL, aucune donnée envoyée au serveur.
//  Un point suit donc l'ordinateur où il a été coché, pas le compte. Clé : une classe (ou « code » pour une séance avec code sans classe) × un chapitre.
// ═══════════════════════════════════════════════════════════════════════════
const PREFIXE = 'paillasse-direct-points';
export const cleMemoPoints = (classeId, chapitre) => `${PREFIXE}:${classeId || 'code'}:${chapitre}`;

// Points (clés de B.themes) d'un chapitre de la banque
export const clesDesPoints = B => (B?.themes || []).map(t => t[0]);

// Lecture : seules les clés qui existent encore dans le chapitre sont gardées (une banque qui évolue ne casse jamais la mémoire)
export function lirePoints(lire, classeId, chapitre, B) {
  try {
    const brut = lire(cleMemoPoints(classeId, chapitre));
    if (!brut) return new Set();
    const valides = new Set(clesDesPoints(B));
    return new Set(JSON.parse(brut).filter(k => valides.has(k)));
  } catch { return new Set(); }
}

export function ecrirePoints(ecrire, classeId, chapitre, points) {
  ecrire(cleMemoPoints(classeId, chapitre), points.size ? JSON.stringify([...points]) : null);
}

// Cocher ou décocher un point (renvoie un nouvel ensemble)
export function basculerPoint(points, cle) {
  const n = new Set(points);
  if (n.has(cle)) n.delete(cle); else n.add(cle);
  return n;
}

// Capacité → point du chapitre (3e élément de chaque capacité de la banque)
export const pointDeCapacite = B => Object.fromEntries((B?.capacites || []).map(c => [c[0], c[2]]));

// Une question est-elle dans les points traités ? (aucun point coché = tout le programme)
export const dansLesPoints = (B, points, q) => !points || !points.size || points.has(pointDeCapacite(B)[q.cap]);

// Nombre de questions de la banque par point (pour afficher « Débits (6) »)
export function nbParPoint(B) {
  const ct = pointDeCapacite(B), n = {};
  for (const q of B?.questions || []) n[ct[q.cap]] = (n[ct[q.cap]] || 0) + 1;
  return n;
}
