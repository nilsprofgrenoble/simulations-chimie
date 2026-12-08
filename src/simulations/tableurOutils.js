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
// Hypothèses (écrites aussi dans le panneau, sous le choix du calcul : HYPOTHESES_CALCULEES) : lignes rangées par x croissant (dérivées,
// intégrale, Savitzky-Golay) ; dérivée par différences centrées (avant / arrière aux extrémités) ; dérivée seconde par la formule à trois points
// (pas irrégulier admis, aucune valeur aux deux extrémités) ; intégrale par la méthode des trapèzes, nulle au premier point ; moyenne glissante
// et médiane glissante sur n points centrés (fenêtre raccourcie aux bords) ; Savitzky-Golay : parabole des moindres carrés sur n points voisins
// (fenêtre décalée aux bords pour garder n points), lue au point. Mêmes calculs que deriv, deriv2, lisse, mediane et savgol du grapheur.
export const GRANDEURS_CALCULEES = [
  ['derivee', 'Dérivée dy/dx (différences centrées)'], ['derivee2', 'Dérivée seconde d²y/dx²'], ['integrale', 'Intégrale de y en fonction de x (trapèzes)'], ['cumul', 'Somme cumulée de y'],
  ['glissante', 'Lissage : moyenne glissante de y'], ['mediane', 'Lissage : médiane glissante de y'], ['savgol', 'Lissage de Savitzky-Golay (parabole glissante)'], ['ecart', 'Écart à la moyenne : y − moyenne'], ['inverse', 'Inverse : 1/y'], ['ln', 'Logarithme népérien : ln(y)'], ['log', 'Logarithme décimal : log(y)'],
];
// Calculs qui ont besoin de x, et réglage du nombre de points (choix proposés, valeur par défaut)
// Calculs dont le panneau montre un aperçu (mesures et résultat) avant de créer la colonne
export const OPS_APERCU = ['glissante', 'mediane', 'savgol', 'derivee', 'derivee2'];
export const AVEC_X = ['derivee', 'derivee2', 'integrale', 'savgol'];
export const FENETRES = { glissante: [[3, 5, 7, 9], 5], mediane: [[3, 5, 7, 9], 5], savgol: [[5, 7, 9, 11, 15], 7] };
// Hypothèses de calcul, affichées dans le panneau « Grandeur calculée »
export const HYPOTHESES_CALCULEES = {
  derivee: 'Différences centrées : (y suivant − y précédent) / (x suivant − x précédent) ; différence avant et arrière aux deux extrémités. Les lignes doivent être rangées par x croissant.',
  derivee2: 'Formule à trois points, valable aussi quand le pas en x n’est pas régulier : 2 × (pente à droite − pente à gauche) / (x suivant − x précédent). Pas de valeur sur la première et la dernière ligne. Une dérivée seconde amplifie beaucoup le bruit de mesure : lissez d’abord y si la courbe obtenue est trop irrégulière. Lignes rangées par x croissant.',
  integrale: 'Méthode des trapèzes, intégrale nulle au premier point. Les lignes doivent être rangées par x croissant.',
  glissante: 'Moyenne des n points voisins, centrée sur chaque point ; fenêtre plus courte aux deux extrémités. Elle atténue le bruit mais arrondit les pics et les sauts.',
  mediane: 'Médiane des n points voisins, centrée sur chaque point ; fenêtre plus courte aux deux extrémités. Elle efface un point aberrant isolé et garde les sauts nets, mais écrête les pics plus étroits que la fenêtre.',
  savgol: 'Parabole des moindres carrés (non pondérés) ajustée sur les n points voisins, puis lue au point (fonction SAVGOL) ; aux deux extrémités, la fenêtre est décalée pour garder n points. Elle conserve mieux la hauteur des pics qu’une moyenne glissante ; une fenêtre trop large les écrase quand même. Les lignes doivent être rangées par x croissant.',
  cumul: 'Somme de y depuis la première ligne jusqu’à la ligne courante.',
  ecart: 'y moins la moyenne de toute la colonne y (cellules vides et texte ignorés).',
};
// Titre de la nouvelle colonne : nom puis unité entre parenthèses (lue par les graphiques), l'unité étant déduite de celles de y et de x
export function colonneCalculee({ op, y, x, l1, l2, dest, n = 5, nomY = 'y', nomX = 'x', uniteY = '', uniteX = '', ligneTitre = true }) {
  const Y = l => adresse(y, l), X = l => adresse(x, l), D = l => adresse(dest, l), f = {};
  const k = Math.max(1, Math.floor(n / 2));
  for (let l = l1; l <= l2; l++) {
    let t;
    if (op === 'derivee') { const a = Math.max(l1, l - 1), b = Math.min(l2, l + 1); t = a === b ? '' : `=(${Y(b)}-${Y(a)})/(${X(b)}-${X(a)})`; }
    else if (op === 'derivee2') t = l === l1 || l === l2 ? '' : `=2*((${Y(l + 1)}-${Y(l)})/(${X(l + 1)}-${X(l)})-(${Y(l)}-${Y(l - 1)})/(${X(l)}-${X(l - 1)}))/(${X(l + 1)}-${X(l - 1)})`;
    else if (op === 'integrale') t = l === l1 ? '=0' : `=${D(l - 1)}+(${Y(l)}+${Y(l - 1)})/2*(${X(l)}-${X(l - 1)})`;
    else if (op === 'cumul') t = l === l1 ? `=${Y(l)}` : `=${D(l - 1)}+${Y(l)}`;
    else if (op === 'glissante') t = `=MOYENNE(${Y(Math.max(l1, l - k))}:${Y(Math.min(l2, l + k))})`;
    else if (op === 'mediane') t = `=MEDIANE(${Y(Math.max(l1, l - k))}:${Y(Math.min(l2, l + k))})`;
    else if (op === 'savgol') { const m = Math.min(2 * k + 1, l2 - l1 + 1), a = Math.max(l1, Math.min(l2 - m + 1, l - k)), b = a + m - 1; t = m < 3 ? '' : `=SAVGOL(${Y(a)}:${Y(b)};${X(a)}:${X(b)};${X(l)})`; }
    else if (op === 'ecart') t = `=${Y(l)}-MOYENNE(${adresse(y, l1).replace(/(\D+)(\d+)/, '$$$1$$$2')}:${adresse(y, l2).replace(/(\D+)(\d+)/, '$$$1$$$2')})`;
    else if (op === 'inverse') t = `=1/${Y(l)}`;
    else if (op === 'ln') t = `=LN(${Y(l)})`;
    else if (op === 'log') t = `=LOG10(${Y(l)})`;
    if (t) f[D(l)] = t;
  }
  const p = 2 * k + 1, uq = (a, b) => (a || b ? `${a || '1'}/${b}` : ''), u = t => (t ? ` (${t})` : '');
  const titres = { derivee: `d${nomY}/d${nomX}${u(uniteX ? uq(uniteY, uniteX) : uniteY)}`, derivee2: `d²${nomY}/d${nomX}²${u(uniteX ? uq(uniteY, uniteX + '²') : uniteY)}`,
    integrale: `∫${nomY} d${nomX}${u([uniteY, uniteX].filter(Boolean).join('·'))}`, cumul: `Σ ${nomY}${u(uniteY)}`,
    glissante: `${nomY} lissé, moyenne ${p} pts${u(uniteY)}`, mediane: `${nomY} lissé, médiane ${p} pts${u(uniteY)}`, savgol: `${nomY} lissé, S-G ${p} pts${u(uniteY)}`,
    ecart: `${nomY} − moyenne${u(uniteY)}`, inverse: `1/${nomY}${u(uniteY ? '1/' + uniteY : '')}`, ln: `ln(${nomY})`, log: `log(${nomY})` };
  if (ligneTitre && l1 > 0) f[adresse(dest, l1 - 1)] = titres[op];
  return f;
}
