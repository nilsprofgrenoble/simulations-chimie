// Cellules fusionnées du tableur. Une fusion est un rectangle [c1, l1, c2, l2] (indices à partir de 0) ;
// la cellule en haut à gauche porte le contenu, les autres sont « couvertes » (masquées).
export const FUSIONS_MAX = 200;
const valide = z => Array.isArray(z) && z.length === 4 && z.every(Number.isInteger) && z[0] >= 0 && z[1] >= 0 && z[2] >= z[0] && z[3] >= z[1] && (z[2] > z[0] || z[3] > z[1]);
export const nettoyer = (m, nc = 26, nl = 200) => (Array.isArray(m) ? m : []).filter(z => valide(z) && z[2] < nc && z[3] < nl).slice(0, FUSIONS_MAX);
const dans = (z, c, l) => c >= z[0] && c <= z[2] && l >= z[1] && l <= z[3];
export const fusionDe = (m, c, l) => (m || []).find(z => dans(z, c, l)) || null;
export const estCouverte = (m, c, l) => { const z = fusionDe(m, c, l); return !!z && !(z[0] === c && z[1] === l); };
export const maitreDe = (m, c, l) => { const z = fusionDe(m, c, l); return z ? { c: z[0], l: z[1] } : { c, l }; };
const croise = (z, p) => !(z[2] < p.c1 || z[0] > p.c2 || z[3] < p.l1 || z[1] > p.l2);
// Agrandit une plage jusqu'à ce qu'elle contienne entièrement toutes les fusions qu'elle touche
export function etendrePlage(m, p) {
  let r = { ...p }, change = true;
  while (change) {
    change = false;
    for (const z of m || []) if (croise(z, r) && (z[0] < r.c1 || z[2] > r.c2 || z[1] < r.l1 || z[3] > r.l2)) { r = { c1: Math.min(r.c1, z[0]), c2: Math.max(r.c2, z[2]), l1: Math.min(r.l1, z[1]), l2: Math.max(r.l2, z[3]) }; change = true; }
  }
  return r;
}
export const plageFusionnee = (m, p) => (m || []).some(z => croise(z, p));
// Fusionne la plage (les fusions qu'elle recoupe sont d'abord défaites) ; renvoie la nouvelle liste
export function fusionner(m, p) {
  const q = etendrePlage(m, p);
  if (q.c1 === q.c2 && q.l1 === q.l2) return m || [];
  return [...(m || []).filter(z => !croise(z, q)), [q.c1, q.l1, q.c2, q.l2]];
}
export const separer = (m, p) => (m || []).filter(z => !croise(z, p));
// Valeurs d'affichage d'une fusion
export const spans = z => ({ colSpan: z[2] - z[0] + 1, rowSpan: z[3] - z[1] + 1 });
