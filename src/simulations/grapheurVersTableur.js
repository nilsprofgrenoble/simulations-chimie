// ═════════════════════════════════════════════════════════════════════════════
//  Fusion du grapheur dans le tableur : un document du grapheur → un classeur du tableur (testé par grapheurVersTableur.test.mjs)
//  • chaque colonne du grapheur devient une colonne du tableur, titre « nom (unité) » en ligne 1, une mesure par ligne ;
//  • les colonnes CALCULÉES du grapheur (formules écrites avec les noms des colonnes) deviennent leurs VALEURS : leur formule est
//    rappelée dans une note sous le tableau (la syntaxe du grapheur n'est pas celle du tableur) ;
//  • le graphique est recréé sur la feuille : même abscisse, mêmes courbes (axe gauche ou droit, abscisse propre d'une courbe ajoutée),
//    modèles et plages de points, échelles log,
//    colonne d'incertitudes de la courbe principale. Le document du grapheur n'est ni modifié ni supprimé.
// ═════════════════════════════════════════════════════════════════════════════
import { evaluerColonnes } from './grapheurCalculs.js';
import { adresse, nomColonne, COLONNES_MAX, LIGNES_MAX } from './tableurCalculs.js';
import { normaliser } from './tableurClasseur.js';
import { SERIES_MAX } from './tableurGraphiques.js';

const ecrireNb = v => (Number.isFinite(v) ? String(Number(v.toPrecision(6))).replace('.', ',') : '');   // 6 chiffres significatifs : assez pour tracer et modéliser, lisible dans la cellule

export function grapheurVersClasseur(e) {
  const colonnes = (e && e.colonnes) || [], lignes = (e && e.lignes) || [];
  const nC = Math.min(colonnes.length, COLONNES_MAX), nL = Math.min(lignes.length, LIGNES_MAX - 4);
  const { valeurs } = evaluerColonnes(colonnes, lignes);
  const c = {}, f = {}, notes = [];
  for (let j = 0; j < nC; j++) {
    const col = colonnes[j], titre = col.unite ? `${col.nom} (${col.unite})` : (col.nom || `c${j + 1}`);
    c[adresse(j, 0)] = titre; f[adresse(j, 0)] = { b: 1, bg: '#dbeafe', al: 'c' };
    for (let i = 0; i < nL; i++) {
      const t = col.formule ? ecrireNb(valeurs[j][i]) : String(lignes[i][j] ?? '').trim();
      if (t !== '') c[adresse(j, i + 1)] = t;
    }
    if (col.formule) notes.push(`Colonne ${nomColonne(j)} (${col.nom}) : calculée dans le grapheur par « ${col.formule} » ; reprise ici en valeurs.`);
  }
  let derniere = nL;
  notes.forEach((t, k) => { c[adresse(0, nL + 2 + k)] = t; f[adresse(0, nL + 2 + k)] = { i: 1, fg: '#475569' }; derniere = nL + 2 + k; });
  // graphique
  const plage = j => `${nomColonne(j)}1:${nomColonne(j)}${nL + 1}`;
  const ix = Number.isInteger(e.ix) ? e.ix : 0, iy = Number.isInteger(e.iy) ? e.iy : 1;
  const msPrincipaux = [...(e.modele && e.modele !== 'aucun' ? [{ modele: e.modele, bmin: e.bmin || '', bmax: e.bmax || '' }] : []), ...((e.sup || []).filter(m => m && m.modele && m.modele !== 'aucun'))];
  const series = [];
  if (iy < nC) series.push({ p: plage(iy), axe: 'g', ms: msPrincipaux, ...(Number.isInteger(e.iu) && e.iu >= 0 && e.iu < nC ? { pu: plage(e.iu) } : {}) });
  (e.courbes || []).forEach(k => { if (Number.isInteger(k.iy) && k.iy < nC && series.length < SERIES_MAX) series.push({ p: plage(k.iy), axe: k.place === 'd' ? 'd' : 'g', ms: k.mo && k.ms ? k.ms : [],
    ...(Number.isInteger(k.ix) && k.ix >= 0 && k.ix < nC && k.ix !== ix ? { px: plage(k.ix) } : {}) }); });   // abscisse propre de la courbe (ex. deux cinétiques à des instants différents)
  const gx = ix < nC && series.length ? [{ id: 'g' + Date.now().toString(36), x: Math.min(nC, 6) * 112 + 64, y: 10, w: 480, h: 340, type: e.modeP || 'nuage', pts: e.ptsP !== false, ent: true,
    px: plage(ix), s: series, titre: '', tx: '', ty: '', res: true, logx: !!e.logx, logy: !!e.logy }] : [];
  const cl = normaliser(null), id = cl.ordre[0];
  cl.o[id] = { ...cl.o[id], nom: 'Mesures', c, f, nl: Math.max(30, derniere + 2), nc: Math.max(8, nC + 5), gx };
  return cl;
}
