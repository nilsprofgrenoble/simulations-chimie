// Modèle de la simulation 367 « Recristalliser un solide » (1re STL, SPCL).
// Capacités visées (jamais affichées) : expliquer le principe d'une recristallisation en justifiant le choix du solvant ; réaliser une recristallisation (dissolution, filtration, refroidissement, filtration sous vide, lavage, séchage).
// Solubilités : interpolation exponentielle entre la valeur à 20 °C et celle à la température d'ébullition du solvant (ordres de grandeur pédagogiques pour un produit P et une impureté I inventés).
export const M_P = 5.0, M_I = 0.5;                       // g de produit P et d'impureté I dans le solide brut
export const SOLV = {
  eau: { id: 'eau', art: 'l’', nom: 'eau', Tb: 100, P: [2, 60], I: [30, 60], note: 'non toxique, bon marché', bon: true },
  ethanol: { id: 'ethanol', art: 'l’', nom: 'éthanol', Tb: 78, P: [120, 300], I: [40, 90], note: 'inflammable', bon: false },
  cyclohexane: { id: 'cyclohexane', art: 'le ', nom: 'cyclohexane', Tb: 81, P: [0.1, 0.6], I: [0.1, 0.5], note: 'inflammable, nocif pour l’environnement', bon: false },
  toluene: { id: 'toluene', art: 'le ', nom: 'toluène', Tb: 111, P: [4, 60], I: [0.3, 20], note: 'inflammable, toxique', bon: false },
};
export const ORDRE = ['eau', 'ethanol', 'cyclohexane', 'toluene'];
const sol = (paire, Tb, T) => paire[0] * Math.pow(paire[1] / paire[0], (T - 20) / (Tb - 20));
export const sP = (s, T) => sol(SOLV[s].P, SOLV[s].Tb, T);          // g/L
export const sI = (s, T) => sol(SOLV[s].I, SOLV[s].Tb, T);
export const Vmin = s => M_P / sP(s, SOLV[s].Tb) * 1000;            // mL de solvant bouillant pour dissoudre exactement P
// État d'équilibre à la température T avec un volume v (mL) de solvant.
export function etat(s, T, v) {
  const V = v / 1000, dP = Math.min(M_P, sP(s, T) * V), dI = Math.min(M_I, sI(s, T) * V);
  return { dP, cP: M_P - dP, dI, cI: M_I - dI };
}
// Bilan d'une recristallisation menée avec un volume v = fexc × Vmin, refroidie à Tf.
export function bilan(s, fexc, Tf) {
  const v = Vmin(s) * fexc, e = etat(s, Tf, v), cristaux = e.cP + e.cI;
  return { v, perdu: e.dP, recu: e.cP, impur: e.cI, rendement: e.cP / M_P, puretes: cristaux > 0 ? e.cP / cristaux : 0, brut: M_P / (M_P + M_I) };
}
// Jugement du solvant : { ok, msg }.
export function jugement(s) {
  const S = SOLV[s], b = bilan(s, 1, 0), v = Vmin(s);
  if (v > 1500) return { ok: false, cle: 'peu', msg: `${cap(S.art)}${S.nom} dissout très mal P, même bouillant : il faudrait ${Math.round(v / 100) / 10} L de solvant pour 5 g.` };
  if (b.rendement < 0.8) return { ok: false, cle: 'trop', msg: `P reste trop soluble dans ${S.art}${S.nom} à froid : on perdrait plus de ${Math.round((1 - b.rendement) * 10) * 10} % du produit.` };
  if (b.impur > 0.1) return { ok: false, cle: 'imp', msg: `L’impureté cristallise aussi dans ${S.art}${S.nom} en refroidissant : le solide n’est pas purifié.` };
  return { ok: true, cle: 'ok', msg: `P est très soluble dans ${S.art}${S.nom} bouillant et peu soluble à froid, et l’impureté reste dissoute : ${cap(S.art)}${S.nom} convient.` };
}
const cap = a => a.replace(/^./, c => c.toUpperCase()).replace(/^l’$/, 'L’').replace(/^le $/, 'Le ');
export const nbp = (x, d = 1) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
// Défi 1 : choisir le solvant (tirage d'un jeu de solvants dont un seul convient).
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const tirageSolvant = () => { const o = melange(ORDRE); return { options: o, bonne: 'eau' }; };
export const diagSolvant = (d, rep) => ({ ok: rep === d.bonne, msg: jugement(rep || d.bonne).msg + (rep === d.bonne ? '' : ` Le bon choix est ${SOLV[d.bonne].art}${SOLV[d.bonne].nom}.`) });
// Défi 2 : diagnostiquer une recristallisation ratée.
export const CAUSES = {
  exces: { nom: 'trop de solvant', obs: 'Après le refroidissement, très peu de cristaux se forment et il reste presque tout le produit dans le liquide.', why: 'Avec trop de solvant, la solution reste non saturée à froid : le produit reste dissous. On dissout avec la quantité minimale de solvant bouillant.' },
  rapide: { nom: 'refroidissement trop rapide', obs: 'On a plongé tout de suite le ballon chaud dans un bain d’eau glacée : on obtient une fine poudre colorée.', why: 'Un refroidissement brutal donne de petits cristaux qui piègent l’impureté. On laisse d’abord refroidir lentement à température ambiante, puis on passe au bain de glace.' },
  chaud: { nom: 'lavage avec du solvant chaud', obs: 'Les cristaux étaient beaux, mais après le lavage sur le Büchner avec du solvant tiède, il n’en reste presque plus.', why: 'Le solvant chaud redissout les cristaux. On lave avec très peu de solvant froid.' },
  mauvais: { nom: 'mauvais solvant', obs: 'Le produit brut ne se dissout pas, même au reflux, dans le solvant choisi.', why: 'Le solvant doit dissoudre le produit à chaud. Ici il est trop mauvais solvant : il faut en choisir un autre.' },
};
export const tirageCause = () => { const k = tire(Object.keys(CAUSES)); return { k, options: melange(Object.keys(CAUSES)) }; };
export const diagCause = (d, rep) => ({ ok: rep === d.k, msg: `${CAUSES[d.k].nom[0].toUpperCase()}${CAUSES[d.k].nom.slice(1)}. ${CAUSES[d.k].why}` });
