// Enregistrement « type » d'une régulation tout ou rien à deux seuils d'un bain chauffé (exercices rgb-tor-*, schéma SchemasTorBain.jsx).
// Ce N'EST PAS le modèle de la simulation 384 : c'est une courbe dessinée pour être LUE (valeurs rondes sur le quadrillage), avec l'allure
// d'un essai réel où la résistance chauffante a de l'inertie (elle continue de chauffer un moment après la coupure).
// Seuils 48 °C et 52 °C ; la température MESURÉE franchit 48 °C en descendant à t = 1 min et 8 min (mise en marche), 52 °C en montant à 5 min et 12 min (arrêt).
// Extrêmes : 47 °C et 53 °C. Chauffe 4 min, arrêt 3 min, cycle 7 min. Vérifié par torBainExos.test.mjs.
export const SEUIL_BAS = 48, SEUIL_HAUT = 52, T_MIN = 47, T_MAX = 53, CHAUFFE = 4, CYCLE = 7, T_ON = 1, DUREE = 14;

// raccord en S entre deux extrêmes (pente nulle aux extrêmes)
const h = s => 3 * s * s - 2 * s * s * s;
// fraction du raccord où la courbe franchit un seuil (même valeur à la montée et à la descente : seuils à 1 °C des extrêmes)
const fr = (SEUIL_HAUT - T_MIN) / (T_MAX - T_MIN);
let a = 0.5, b = 1;
for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (h(m) < fr) a = m; else b = m; }
const S = (a + b) / 2;
// durées de la montée (minimum → maximum) et de la descente, choisies pour que les seuils soient franchis aux instants voulus
export const L_MONTEE = (CHAUFFE - (1 - S) * CYCLE) / (2 * S - 1), L_DESCENTE = CYCLE - L_MONTEE;
export const T_MINI = T_ON + (1 - S) * L_DESCENTE;          // date du premier minimum (après la mise en marche : inertie)

// température mesurée (°C) à la date t (min)
export function temperature(t) {
  const p = (((t - T_MINI) % CYCLE) + CYCLE) % CYCLE;
  return p < L_MONTEE ? T_MIN + (T_MAX - T_MIN) * h(p / L_MONTEE) : T_MAX - (T_MAX - T_MIN) * h((p - L_MONTEE) / L_DESCENTE);
}

// intervalles de marche du relais sur [0, DUREE] : 'bon' (aux seuils), 'monte' (pendant que T monte : erreur), 'inverse'
const coupe = (liste) => liste.map(([d, f]) => [Math.max(0, d), Math.min(DUREE, f)]).filter(([d, f]) => f > d);
export function marches(cas = 'bon') {
  const r = [];
  for (let k = -1; k < 3; k++) {
    const t0 = T_ON + k * CYCLE;
    if (cas === 'bon') r.push([t0, t0 + CHAUFFE]);
    else if (cas === 'monte') r.push([T_MINI + k * CYCLE, T_MINI + k * CYCLE + L_MONTEE]);
    else r.push([t0 + CHAUFFE, t0 + CYCLE]);
  }
  return coupe(r);
}
