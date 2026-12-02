// Modèle pur de la simulation 353 « Chimie verte : économie d’atomes et choix d’un procédé » (1re STL, SPCL, Chimie et développement durable).
//  Utilisation atomique (économie d’atomes) : UA = M(produit désiré) / Σ ν_i M(réactifs i) × 100, pour une équation ajustée (ν = coefficients stœchiométriques).
//  Elle ne dépend que de l’équation, pas du rendement : UA mesure la part des atomes des réactifs qui se retrouve dans le produit voulu.
//  Valeurs de masses molaires arrondies (g/mol). Réactions choisies pour illustrer trois voies de synthèse d’un même ester et deux autres types de réaction.
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',').replace('-', '−');
export const ESPECES = {
  ethanol: { nom: 'éthanol', f: 'C₂H₆O', M: 46.07 }, acide: { nom: 'acide butanoïque', f: 'C₄H₈O₂', M: 88.11 }, ester: { nom: 'butanoate d’éthyle', f: 'C₆H₁₂O₂', M: 116.16 },
  eau: { nom: 'eau', f: 'H₂O', M: 18.02 }, chlorure: { nom: 'chlorure de butanoyle', f: 'C₄H₇ClO', M: 106.55 }, hcl: { nom: 'chlorure d’hydrogène', f: 'HCl', M: 36.46 },
  anhydride: { nom: 'anhydride butanoïque', f: 'C₈H₁₄O₃', M: 158.20 }, ethene: { nom: 'éthène', f: 'C₂H₄', M: 28.05 }, h2: { nom: 'dihydrogène', f: 'H₂', M: 2.02 }, ethane: { nom: 'éthane', f: 'C₂H₆', M: 30.07 },
};
// rend : rendement typique INDICATIF (ordre de grandeur, %) proposé en exploration ; 67 % = limite d’équilibre de l’estérification d’un alcool primaire en proportions équimolaires.
// type : ce que le programme appelle substitution, addition, élimination ; produit : espèce voulue ; reactifs/sousProduits : [clé, coefficient]
export const VOIES = {
  acide: { id: 'acide', nom: 'Estérification directe', type: 'substitution', reactifs: [['acide', 1], ['ethanol', 1]], produit: 'ester', sous: [['eau', 1]], cat: 'H₂SO₄ (catalyseur)', rend: 67 },
  chlorure: { id: 'chlorure', nom: 'Par le chlorure d’acyle', type: 'substitution', reactifs: [['chlorure', 1], ['ethanol', 1]], produit: 'ester', sous: [['hcl', 1]], cat: '', rend: 90 },
  anhydride: { id: 'anhydride', nom: 'Par l’anhydride d’acide', type: 'substitution', reactifs: [['anhydride', 1], ['ethanol', 1]], produit: 'ester', sous: [['acide', 1]], cat: '', rend: 85 },
  hydrog: { id: 'hydrog', nom: 'Hydrogénation d’un alcène', type: 'addition', reactifs: [['ethene', 1], ['h2', 1]], produit: 'ethane', sous: [], cat: 'Pd/C (catalyseur)', rend: 95 },
  elim: { id: 'elim', nom: 'Déshydratation d’un alcool', type: 'élimination', reactifs: [['ethanol', 1]], produit: 'ethene', sous: [['eau', 1]], cat: 'H₂SO₄ (catalyseur)', rend: 80 },
};
export const IDS = ['acide', 'chlorure', 'anhydride', 'hydrog', 'elim'];
export const masseReactifs = v => v.reactifs.reduce((s, [k, n]) => s + n * ESPECES[k].M, 0);
export const masseProduit = v => ESPECES[v.produit].M;                       // le produit voulu a le coefficient 1
export const UA = v => masseProduit(v) / masseReactifs(v) * 100;             // %
// Masse de réactifs à engager pour obtenir mProd (g) de produit avec le rendement R (en %), et masse de déchets associée (le reste, conservation de la masse)
export const reactifsPour = (v, mProd, R = 100) => mProd * masseReactifs(v) / masseProduit(v) / (R / 100);
export const dechetsPour = (v, mProd, R = 100) => reactifsPour(v, mProd, R) - mProd;
export const equation = v => `${v.reactifs.map(([k, n]) => (n > 1 ? n + ' ' : '') + ESPECES[k].f).join(' + ')} → ${[[v.produit, 1], ...v.sous].map(([k, n]) => (n > 1 ? n + ' ' : '') + ESPECES[k].f).join(' + ')}`;
// ---------- 12 principes de la chimie verte (fiche de synthèse) ----------
export const PRINCIPES = [
  [1, 'Prévention', 'éviter la formation de déchets'], [2, 'Économie d’atomes', 'incorporer le maximum d’atomes des réactifs dans le produit'],
  [3, 'Produits chimiques plus sûrs', 'réactifs et produits les moins dangereux possible'], [4, 'Produits plus respectueux', 'durée de vie adaptée à la durée d’utilisation'],
  [5, 'Solvants moins polluants', 'solvants et auxiliaires moins polluants'], [6, 'Rendement énergétique', 'réduire la dépense d’énergie'],
  [7, 'Ressources renouvelables', 'matières premières renouvelables'], [8, 'Moins de dérivés', 'limiter les groupements protecteurs'],
  [9, 'Catalyse', 'catalyseur plutôt que réactif en quantité stœchiométrique'], [10, 'Dégradation', 'produits conçus pour se dégrader'],
  [11, 'Observation en temps réel', 'suivre la réaction pour prévenir la pollution'], [12, 'Chimie plus sûre', 'prévenir accidents, incendies, explosions'],
];
// ---------- Défis ----------
export const TOL = 0.03;
const tire = t => t[Math.floor(Math.random() * t.length)];
export const tirageUA = () => { const id = tire(IDS); return { id, rep: UA(VOIES[id]) }; };
export function diagUA(d, rep, ok) {
  const v = VOIES[d.id];
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez l’utilisation atomique en pourcentage (un nombre positif).' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (rep > 100) return { ok: false, msg: 'UA ne dépasse pas 100 % : c’est la masse molaire du produit voulu divisée par celle de tous les réactifs, pas l’inverse.' };
  const somme = masseReactifs(v) + v.sous.reduce((s, [k, n]) => s + n * ESPECES[k].M, 0);
  if (ok(rep, masseProduit(v) / somme * 100, 0.02)) return { ok: false, msg: 'Au dénominateur, ne comptez que les réactifs, pas les sous-produits.' };
  if (ok(rep, d.rep / 100, 0.03)) return { ok: false, msg: 'Exprimez UA en pourcentage : multipliez le rapport par 100.' };
  return { ok: false, msg: 'UA = M(produit voulu) / somme des masses molaires des réactifs, × 100, avec les coefficients de l’équation.' };
}
// Défi « principe » : affirmation → principe respecté (numéro)
export const AFFIRMATIONS = [
  ['On remplace le dichlorométhane par de l’éthanol comme solvant de la réaction.', 5], ['La synthèse se fait à température ambiante au lieu de 120 °C pendant 6 h.', 6],
  ['On utilise quelques gouttes d’acide sulfurique, régénéré en fin de réaction, au lieu d’un réactif consommé en grande quantité.', 9],
  ['On choisit une voie où tous les atomes des réactifs se retrouvent dans le produit voulu.', 2], ['On extrait la matière première d’un déchet agricole au lieu du pétrole.', 7],
  ['On adapte le protocole pour que la réaction ne produise presque aucun résidu à traiter.', 1], ['On suit la réaction par chromatographie pour l’arrêter avant la formation de produits indésirables.', 11],
  ['On supprime l’étape qui protège un groupe fonctionnel puis le libère.', 8], ['On remplace un réactif très toxique par un réactif peu dangereux.', 3],
];
export const tirageAffirmation = () => { const [txt, p] = tire(AFFIRMATIONS); const autres = [...new Set(PRINCIPES.map(x => x[0]).filter(n => n !== p))].sort(() => Math.random() - 0.5).slice(0, 3); return { txt, p, options: [p, ...autres].sort(() => Math.random() - 0.5) }; };
