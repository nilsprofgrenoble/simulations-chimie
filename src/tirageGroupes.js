// ====================================================
//  TIRAGE AU SORT DES GROUPES : répartit des élèves en groupes de 2 à 5, de tailles presque égales.
//  Hypothèses : le tirage est uniforme (mélange de Fisher-Yates) ; la taille demandée est une cible, pas une obligation :
//  on garde le nombre de groupes le plus proche, borné pour que chaque groupe compte 2 à 5 élèves
//  (ex. 11 élèves en groupes de 5 → 3 groupes de 4, 4 et 3 ; 5 élèves en groupes de 2 → 3 et 2).
//  Un seul élève ne forme pas de groupe : liste vide.
// ====================================================
export const GROUPE_MIN = 2, GROUPE_MAX = 5;

// Tailles des groupes pour n élèves et une taille visée (la plus grande d'abord)
export function tailles(n, cible = 4) {
  if (n < GROUPE_MIN) return [];
  const bas = Math.ceil(n / GROUPE_MAX), haut = Math.floor(n / GROUPE_MIN);
  const nb = Math.min(haut, Math.max(bas, Math.round(n / Math.max(GROUPE_MIN, Math.min(GROUPE_MAX, cible)))));
  const base = Math.floor(n / nb), reste = n % nb;
  return Array.from({ length: nb }, (_, i) => base + (i < reste ? 1 : 0));
}

export function melanger(liste, alea = Math.random) {
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
}

// Groupes tirés au sort : tableau de tableaux d'identifiants
export function tirer(ids, cible = 4, alea = Math.random) {
  const m = melanger([...new Set(ids)], alea), sorties = []; let k = 0;
  for (const t of tailles(m.length, cible)) { sorties.push(m.slice(k, k + t)); k += t; }
  return sorties;
}

export const lettreDe = i => String.fromCharCode(65 + (i % 26));
