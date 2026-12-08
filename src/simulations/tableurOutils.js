// ====================================================
//  TABLEUR — tri d'une zone (sans React), testé par tableurOutils.test.mjs
//  Hypothèses de travail (explicites) :
//   • on trie les LIGNES de la zone sélectionnée selon les valeurs affichées d'une colonne (celle de la cellule active) ; la première ligne peut être laissée en place (en-têtes) ;
//   • les nombres passent avant les textes (ordre alphabétique sans tenir compte des majuscules ni des accents, avec chiffres « naturels » : « T2 » avant « T10 ») ; les cellules vides et les erreurs restent à la fin, quel que soit le sens ;
//   • le tri est stable (deux lignes égales gardent leur ordre) ;
//   • une ligne déplacée emporte ses valeurs et sa mise en forme ; ses formules sont décalées comme par une recopie vers le bas / le haut (les références relatives suivent la ligne) :
//     une formule qui cite une AUTRE ligne de la zone peut donc donner un autre résultat après le tri (comme dans un tableur usuel) ; vérifiez-les.
// ====================================================
import { adresse, translaterFormule } from './tableurCalculs.js';

const plie = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cle = r => {
  if (!r || r.e || r.v === null || r.v === undefined || r.v === '') return { t: 2 };
  if (typeof r.v === 'number') return { t: 0, n: r.v };
  return { t: 1, s: plie(r.v) };
};
const cmpTexte = (a, b) => a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' });
// plage : { c1, l1, c2, l2 } ; colonne : indice de colonne dans la plage ; res : résultats de calculer()
export function trierPlage({ cells, formats }, res, plage, colonne, croissant = true, entete = false) {
  const { c1, c2, l2 } = plage, debut = plage.l1 + (entete ? 1 : 0);
  if (colonne < c1 || colonne > c2 || l2 <= debut) return { cells, formats, change: false };
  const lignes = [];
  for (let l = debut; l <= l2; l++) lignes.push({ l, k: cle(res[adresse(colonne, l)]) });
  const sens = croissant ? 1 : -1;
  const tri = lignes.map((x, i) => ({ ...x, i })).sort((a, b) => {
    if (a.k.t === 2 || b.k.t === 2) return a.k.t === b.k.t ? a.i - b.i : a.k.t === 2 ? 1 : -1;
    if (a.k.t !== b.k.t) return sens * (a.k.t - b.k.t);
    const d = a.k.t === 0 ? a.k.n - b.k.n : cmpTexte(a.k.s, b.k.s);
    return d !== 0 ? sens * d : a.i - b.i;
  });
  const nc = { ...cells }, nf = { ...formats };
  for (let l = debut; l <= l2; l++) for (let c = c1; c <= c2; c++) { delete nc[adresse(c, l)]; delete nf[adresse(c, l)]; }
  tri.forEach((x, i) => {
    const cible = debut + i;
    for (let c = c1; c <= c2; c++) {
      const src = adresse(c, x.l), dst = adresse(c, cible);
      if (cells[src] !== undefined && cells[src] !== '') nc[dst] = translaterFormule(cells[src], 0, cible - x.l);
      if (formats[src] !== undefined) nf[dst] = formats[src];
    }
  });
  return { cells: nc, formats: nf, change: tri.some((x, i) => x.l !== debut + i) };
}

// ── Grandeurs calculées (reprises du grapheur) : une NOUVELLE colonne remplie de FORMULES lisibles, recopiées ligne par ligne ──
// y, x : indices des colonnes ; l1..l2 : lignes des valeurs (sans le titre) ; dest : colonne à remplir ; titre écrit en ligne l1 − 1 si ligneTitre.
// Hypothèses (rappelées dans l'aide) : points rangés par x croissant (dérivée, intégrale) ; dérivée par différences centrées (avant / arrière aux
// extrémités) ; intégrale par la méthode des trapèzes, nulle au premier point ; moyenne glissante sur n points centrés (fenêtre raccourcie aux bords).
export const GRANDEURS_CALCULEES = [
  ['derivee', 'Dérivée dy/dx (différences centrées)'], ['integrale', 'Intégrale de y en fonction de x (trapèzes)'], ['cumul', 'Somme cumulée de y'],
  ['glissante', 'Moyenne glissante de y (lissage)'], ['ecart', 'Écart à la moyenne : y − moyenne'], ['inverse', 'Inverse : 1/y'], ['ln', 'Logarithme népérien : ln(y)'], ['log', 'Logarithme décimal : log(y)'],
];
export function colonneCalculee({ op, y, x, l1, l2, dest, n = 5, nomY = 'y', nomX = 'x', ligneTitre = true }) {
  const Y = l => adresse(y, l), X = l => adresse(x, l), D = l => adresse(dest, l), f = {};
  const k = Math.max(1, Math.floor(n / 2));
  for (let l = l1; l <= l2; l++) {
    let t;
    if (op === 'derivee') { const a = Math.max(l1, l - 1), b = Math.min(l2, l + 1); t = a === b ? '' : `=(${Y(b)}-${Y(a)})/(${X(b)}-${X(a)})`; }
    else if (op === 'integrale') t = l === l1 ? '=0' : `=${D(l - 1)}+(${Y(l)}+${Y(l - 1)})/2*(${X(l)}-${X(l - 1)})`;
    else if (op === 'cumul') t = l === l1 ? `=${Y(l)}` : `=${D(l - 1)}+${Y(l)}`;
    else if (op === 'glissante') t = `=MOYENNE(${Y(Math.max(l1, l - k))}:${Y(Math.min(l2, l + k))})`;
    else if (op === 'ecart') t = `=${Y(l)}-MOYENNE(${adresse(y, l1).replace(/(\D+)(\d+)/, '$$$1$$$2')}:${adresse(y, l2).replace(/(\D+)(\d+)/, '$$$1$$$2')})`;
    else if (op === 'inverse') t = `=1/${Y(l)}`;
    else if (op === 'ln') t = `=LN(${Y(l)})`;
    else if (op === 'log') t = `=LOG10(${Y(l)})`;
    if (t) f[D(l)] = t;
  }
  const titres = { derivee: `d${nomY}/d${nomX}`, integrale: `∫${nomY} d${nomX}`, cumul: `Σ ${nomY}`, glissante: `${nomY} lissé (${2 * k + 1} pts)`, ecart: `${nomY} − moyenne`, inverse: `1/${nomY}`, ln: `ln(${nomY})`, log: `log(${nomY})` };
  if (ligneTitre && l1 > 0) f[adresse(dest, l1 - 1)] = titres[op];
  return f;
}
