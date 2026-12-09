import { relectureScientifique } from './relectureScientifique.js';
// Contrôle avant de rendre un TP : repère ce qui manque ou semble périmé dans le compte rendu (sans jamais bloquer le rendu)
// etat : le compte rendu (document Texte : { ordre, b }) ; majSources : { idDocument: { maj: ms, titre } } pour les tableurs / grapheurs d'où viennent les figures
const sansBalises = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
export function avertissementsRendu(etat, majSources = {}) {
  const out = [];
  if (!etat || !Array.isArray(etat.ordre)) return out;
  let figures = 0, texte = 0;
  const vieux = new Map();   // source → { titre, n }
  for (const id of etat.ordre) {
    const b = etat.b && etat.b[id]; if (!b) continue;
    if (b.t === 'fig') {
      if (b.f && b.f.k === 'saut') continue;   // un saut de page n'est pas une figure
      figures += 1;
      const s = b.f && b.f.src, m = s && majSources[s.d];
      if (s && s.t && m && m.maj > Number(s.t) + 20000) { const v = vieux.get(s.d) || { titre: m.titre || 'un document', n: 0 }; v.n += 1; vieux.set(s.d, v); }
    } else if (b.t === 'p') texte += sansBalises(b.h).length;
  }
  if (figures === 0) out.push({ cle: 'sans-figure', texte: 'Votre compte rendu ne contient encore aucun tableau ni graphique.' });
  for (const [d, v] of vieux) out.push({ cle: 'donnees-' + d, texte: `Les données de « ${v.titre} » ont changé depuis l’ajout ${v.n > 1 ? `de ${v.n} de vos figures` : 'de votre figure'} : elles ne sont peut-être plus à jour.` });
  if (texte < 40) out.push({ cle: 'sans-texte', texte: 'Il y a très peu de texte écrit (conclusion, commentaires…).' });
  for (const r of relectureScientifique(etat)) out.push({ cle: r.cle, texte: r.texte, science: true });   // relecture scientifique : unités, incertitudes, chiffres, axes
  return out;
}
