// ════════════════════════════════════════════════════════════════════════════
//  FUSION DE DEUX MODIFICATIONS D'UNE FENÊTRE PARTAGÉE DU GRAPHEUR (sans React, testée par grapheurFusion.test.mjs)
//  Deux élèves modifient la même fenêtre : chacun part d'une version « de base » commune, puis le serveur n'accepte que la
//  version la plus récente. Quand une écriture est refusée parce que l'autre a écrit entre-temps, on fusionne :
//    base (dernière version connue des deux), local (ma version), distant (la version du serveur).
//  Hypothèses de travail (explicites) :
//   • on fusionne champ par champ (cellule par cellule dans le tableau) : deux modifications de cellules différentes sont toutes les deux gardées ;
//   • si les deux élèves ont changé LA MÊME cellule, c'est la modification la plus récente (la mienne, qui arrive en dernier) qui l'emporte ;
//   • ajouter des lignes ou des colonnes se combine avec les modifications de cellules de l'autre ; si l'un supprime des lignes ou des colonnes
//     pendant que l'autre modifie la même zone, le plus récent l'emporte pour ce tableau (une des deux modifications peut être perdue) ;
//   • il n'y a pas d'historique : on ne peut pas annuler la modification d'un camarade.
// ════════════════════════════════════════════════════════════════════════════
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const objet = x => x !== null && typeof x === 'object' && !Array.isArray(x);

// Liste d'identifiants uniques (ordre des paragraphes d'un texte, des onglets d'un classeur) : on garde l'ordre de l'autre,
// on retire ce que l'un des deux a supprimé, et on replace mes ajouts juste après le paragraphe qui les précède chez moi.
const listeIds = x => Array.isArray(x) && x.every(v => typeof v === 'string') && new Set(x).size === x.length;
function fusionOrdre(base, local, distant) {
  const B = new Set(base), L = new Set(local), D = new Set(distant);
  const res = distant.filter(x => L.has(x) || !B.has(x));   // retire ce que j'ai supprimé (ce que l'autre a supprimé est déjà absent)
  local.forEach((x, i) => {
    if (B.has(x) || D.has(x)) return;   // pas un ajout de ma part
    let k = i - 1; while (k >= 0 && !res.includes(local[k])) k--;
    res.splice(k < 0 ? 0 : res.indexOf(local[k]) + 1, 0, x);
  });
  return res;
}

export function fusionner(base, local, distant) {
  if (egal(local, base)) return distant;      // je n'ai rien changé ici : je prends la version de l'autre
  if (egal(distant, base)) return local;      // l'autre n'a rien changé ici
  if (egal(local, distant)) return local;
  if (objet(local) && objet(distant)) {
    const b = objet(base) ? base : {}, sortie = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(distant)])) {
      const v = k === 'ordre' && listeIds(b[k]) && listeIds(local[k]) && listeIds(distant[k]) && !egal(local[k], b[k]) && !egal(distant[k], b[k])
        ? fusionOrdre(b[k], local[k], distant[k]) : fusionner(b[k], local[k], distant[k]);
      if (v !== undefined) sortie[k] = v;
    }
    return sortie;
  }
  if (Array.isArray(local) && Array.isArray(distant) && Array.isArray(base)) {
    const n = base.length;
    // aucun des deux n'a supprimé d'éléments : on fusionne élément par élément, et on garde les ajouts faits à la fin (les miens d'abord)
    if (local.length >= n && distant.length >= n) {
      return [...base.map((_, i) => fusionner(base[i], local[i], distant[i])), ...local.slice(n), ...distant.slice(n)];
    }
  }
  return local;   // conflit sur la même valeur, ou suppression : la modification la plus récente (la mienne) l'emporte
}
