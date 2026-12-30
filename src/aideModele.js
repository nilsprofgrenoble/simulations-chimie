// ═══════════════════════════════════════════════════════════════════════════
//  « L'AIDE QUI S'EFFACE » : l'exercice arrive résolu, puis une ligne de plus est laissée à l'élève à chaque essai réussi,
//  en commençant par la dernière. Ici : le moteur (nombres, lignes, niveau d'aide). Exercices : aideSeries2gt.js, aideSeriesTstl.js.
//  Règle (Nils, 29 déc.) : chaque question dit dans quelle unité on attend la réponse.
// ═══════════════════════════════════════════════════════════════════════════
export const n = s => { const t = String(s ?? '').replace(/\s/g, '').replace(',', '.').replace('−', '-'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN; };

export const LIGNES = 4;          // chaque corrigé a quatre lignes : on peut donc retirer 0 à 4 lignes
export const NB = '\u00a0';
export const ecrire = (x, min = 2, max = 3) => x.toLocaleString('fr-FR', { minimumSignificantDigits: min, maximumSignificantDigits: max });

export const juste = (saisie, vrai) => { const x = n(saisie); return Number.isFinite(x) && Math.abs(x - vrai) <= Math.abs(vrai) * 0.01; };

// ---------- fabrique des quatre sortes de lignes ----------
export const donnees = champs => ({ id: 'donnees', titre: 'Ce que je sais', type: 'donnees', champs: champs.map(([sym, vrai]) => ({ sym, vrai })) });
export const formule = (gauche, haut, bas, jetons, aide) => ({ id: 'formule', titre: 'La formule', type: 'formule', gauche, haut, bas, jetons, aide });
export const nombre = (id, titre, o) => ({ id, titre, type: 'nombre', ...o });
/** On touche le graphique : la commande est à la puissance maximale ('max') ou nulle ('0') sur une zone. */
export const palier = (id, titre, question, niveau, aide) => ({ id, titre, type: 'palier', question, niveau, aide });
export const choix = (id, titre, question, options, vrai, aide) => ({ id, titre, type: 'choix', question, options, vrai, aide });

/** Les lignes laissées à l'élève quand on en retire k : toujours les dernières. */
export const aFaire = (i, k) => i >= LIGNES - k;

/** Le niveau d'aide après un essai : une ligne de moins si tout est trouvé, sinon on reste (ou on en redonne une). */
export const suivant = (k, montrees) => (montrees === 0 ? Math.min(LIGNES, k + 1) : montrees === 1 ? k : Math.max(1, k - 1));

/** Jugement d'une formule : les jetons du haut et du bas, dans n'importe quel ordre. */
export const formuleJuste = (ligne, haut, bas) => { const t = l => [...l].sort().join('|'); return t(haut) === t(ligne.haut) && t(bas) === t(ligne.bas); };

/** L'exercice numéro k d'une famille (on tourne dans la liste des cas). */
export function exercice(serie, famille, k) {
  const f = serie.familles.find(x => x.id === famille);
  return { famille, ...f.faire(f.cas[k % f.cas.length]) };
}

/** La valeur à n chiffres significatifs : celle que l’élève lit, puis réutilise à la ligne suivante. */
export const arrondi = (x, n = 3) => Number(x.toPrecision(n));
