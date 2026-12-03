// Modèle de la simulation 368 « La CCM et la pureté d'un produit » (1re STL, SPCL).
// Capacités visées (jamais affichées) : expliquer le principe de la CCM ; effectuer une CCM et interpréter les chromatogrammes ; commenter la pureté d'un produit à l'aide d'une CCM.
// Phase stationnaire : silice, polaire. Chaque composé a une polarité p (0 à 1), chaque éluant une polarité e (0 à 1) ; rapport frontal Rf = 1 / (1 + exp(6 (p − e))).
// Composés et éluants fictifs ou génériques : valeurs arrondies, annoncées dans les hypothèses.
export const ELUANTS = {
  heptane: { id: 'heptane', nom: 'heptane', e: 0.05 },
  h80: { id: 'h80', nom: 'heptane et acétone (80 / 20)', e: 0.3 },
  h50: { id: 'h50', nom: 'heptane et acétone (50 / 50)', e: 0.52 },
  acetone: { id: 'acetone', nom: 'acétone', e: 0.78 },
};
export const ORDRE_ELUANTS = ['heptane', 'h80', 'h50', 'acetone'];
export const COMPOSES = {
  A: { id: 'A', nom: 'A', coul: '#eab308', coulNom: 'jaune', p: 0.25 },
  B: { id: 'B', nom: 'B', coul: '#dc2626', coulNom: 'rouge', p: 0.5 },
  C: { id: 'C', nom: 'C', coul: '#2563eb', coulNom: 'bleu', p: 0.78 },
};
export const rf = (p, e) => 1 / (1 + Math.exp(6 * (p - e)));
export const RfDe = (c, eluant, comp = COMPOSES) => rf(comp[c].p, ELUANTS[eluant].e);
export const nb = (x, d = 2) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
// Plaque : hauteur de la ligne de dépôt et du front, en cm (plaque de 6 cm, dépôt à 1 cm du bas, front arrêté à 5 cm).
export const H = { depot: 1, front: 5 };
export const distFront = H.front - H.depot;                          // 4 cm parcourus par l'éluant
export const distSpot = (c, eluant, comp) => RfDe(c, eluant, comp) * distFront;
// Séparation : plus petit écart de Rf entre deux composés d'un jeu, et Rf extrêmes.
export function qualite(comps, eluant, table = COMPOSES) {
  const r = comps.map(c => RfDe(c, eluant, table)).sort((a, b) => a - b);
  let ecart = 1; for (let i = 1; i < r.length; i++) ecart = Math.min(ecart, r[i] - r[i - 1]);
  const bord = Math.min(r[0], 1 - r[r.length - 1]);
  return { ecart, bord, r, bien: ecart >= 0.15 && r[0] >= 0.1 && r[r.length - 1] <= 0.9 };
}
export const separes = (a, b, eluant, table) => Math.abs(RfDe(a, eluant, table) - RfDe(b, eluant, table)) >= 0.1;
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Défi 1 : choisir l'éluant qui sépare bien trois composés dont les polarités sont tirées.
export function tirageEluant() {
  for (let essai = 0; essai < 200; essai++) {
    const ps = [0.2 + Math.random() * 0.12, 0.42 + Math.random() * 0.12, 0.7 + Math.random() * 0.12];
    const table = { A: { ...COMPOSES.A, p: ps[0] }, B: { ...COMPOSES.B, p: ps[1] }, C: { ...COMPOSES.C, p: ps[2] } };
    const q = ORDRE_ELUANTS.map(id => ({ id, ...qualite(['A', 'B', 'C'], id, table) }));
    const bons = q.filter(x => x.bien);
    if (bons.length === 1) return { table, bonne: bons[0].id, options: melange(ORDRE_ELUANTS) };
  }
  return { table: COMPOSES, bonne: 'h50', options: melange(ORDRE_ELUANTS) };
}
export function diagEluant(d, rep) {
  const q = qualite(['A', 'B', 'C'], rep || d.bonne, d.table);
  if (rep === d.bonne) return { ok: true, msg: `Avec ${ELUANTS[rep].nom}, les trois taches sont bien séparées (Rf entre ${nb(q.r[0])} et ${nb(q.r[2])}).` };
  const cause = q.r[2] > 0.9 ? 'toutes les taches montent presque jusqu’au front : l’éluant est trop polaire' : q.r[0] < 0.1 ? 'les taches restent presque sur la ligne de dépôt : l’éluant est trop peu polaire' : 'deux taches restent trop proches pour être distinguées';
  return { ok: false, msg: `Avec ${ELUANTS[rep].nom}, ${cause}. Le bon choix est ${ELUANTS[d.bonne].nom}.` };
}
// Défi 2 : que conclure d'une CCM ? Lanes : brut, référence (produit attendu A).
export const SCEN = {
  impur: { lanes: [['brut', ['A', 'B']], ['réf. A', ['A']]], conclu: 'impur', why: 'Le produit brut donne deux taches : l’une est à la hauteur de la référence A, l’autre non. Il contient donc A et au moins une autre espèce : il n’est pas pur.' },
  pur: { lanes: [['brut', ['A']], ['réf. A', ['A']]], conclu: 'pur', why: 'Une seule tache, à la hauteur de la référence A : avec cet éluant, aucune impureté n’est détectée. On ne peut pas dire « pur à coup sûr », mais le résultat est compatible avec un produit pur.' },
  autre: { lanes: [['brut', ['B']], ['réf. A', ['A']]], conclu: 'autre', why: 'Le produit brut donne une seule tache, mais pas à la hauteur de A : ce n’est pas le produit attendu.' },
};
export const CONCLUS = { impur: 'Le produit contient A et une autre espèce', pur: 'Une seule espèce détectée, compatible avec A pur', autre: 'Le produit n’est pas A' };
export const tirageConclusion = () => { const k = tire(Object.keys(SCEN)); return { k, el: tire(['h80', 'h50']), options: melange(Object.keys(CONCLUS)) }; };
export const diagConclusion = (d, rep) => ({ ok: rep === d.k, msg: SCEN[d.k].why });
