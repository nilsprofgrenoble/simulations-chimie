// ====================================================================================
//  Carte de contrôle d'un appareil avec un matériau de référence (BTS Métiers de la chimie, S5 « Comment garantir un processus d'analyse ? »).
//  Modèle pur, sans dessin, testé par carteControleModele.test.mjs.
//  Hypothèses (rappelées dans le panneau du site) : quand l'appareil est « sous contrôle », les résultats du matériau de référence sont
//  indépendants d'un jour à l'autre et répartis selon une loi normale de moyenne et d'écart-type constants, estimés sur une période
//  préparatoire d'environ 20 mesures. Limites de surveillance : moyenne ± 2 s ; limites d'action : moyenne ± 3 s.
//  Règles de décision de ce site (règles courantes ; un laboratoire peut en fixer d'autres, par exemple 9 points au lieu de 7) :
//   R1 un point hors des limites d'action ; R2 deux points sur trois consécutifs entre limite de surveillance et limite d'action, du même côté ;
//   R3 sept points consécutifs du même côté de la ligne centrale ; R4 sept points consécutifs qui montent (ou qui descendent) sans arrêt.
// ====================================================================================
export const NB = ' ';
export const C = { bleu: '#0369a1', orange: '#ea580c', orangeF: '#c2410c', rouge: '#dc2626', vert: '#15803d', gris: '#475569', ink: '#0f172a', bord: '#cbd5e1' };
export const hasard = () => mulberry32(Math.floor(Math.random() * 1e9));
export const REF = 25.0;      // valeur du matériau de référence interne (nitrates, mg/L) : valeur fictive
export const S0 = 0.4;        // écart-type de la période préparatoire (mg/L) : valeur fictive

export const nbf = (v, d = 2) => {
  if (!Number.isFinite(v)) return '—';
  return (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−');
};

// ---------- hasard reproductible ----------
export function mulberry32(a) {
  let s = a >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const gauss = rnd => { let u = 0; while (u < 1e-12) u = rnd(); const v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// ---------- loi normale ----------
const erf = x => { // Abramowitz-Stegun 7.1.26 (erreur < 1,5e-7)
  const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
};
export const phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
// Proportion des résultats à l'intérieur de moyenne ± k s
export const partDans = k => phi(k) - phi(-k);

// ---------- statistiques d'une série ----------
export function moyenneEcartType(v) {
  const n = v.length; if (n < 2) return null;
  const m = v.reduce((a, b) => a + b, 0) / n;
  const s = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1));
  return { n, m, s };
}
export const limites = (m, s) => ({ m, s, LSS: m + 2 * s, LIS: m - 2 * s, LSA: m + 3 * s, LIA: m - 3 * s });

// ---------- scénarios ----------
// Chaque scénario donne, pour le jour j (0, 1, 2…), la moyenne vraie et l'écart-type vrai du résultat du matériau de référence.
export const SCENARIOS = {
  stable: { nom: 'Appareil sous contrôle', court: 'Sous contrôle', cause: 'Aucune : seules les variations aléatoires de la mesure.', f: () => ({ mu: 0, k: 1 }) },
  decalage: { nom: 'Décalage brutal (étalonnage décalé)', court: 'Décalage', cause: 'Une nouvelle solution étalon mal préparée décale tous les résultats d’un coup (erreur systématique).', f: (j, d) => ({ mu: j >= d ? 1.2 : 0, k: 1 }) },
  derive: { nom: 'Dérive progressive (lampe qui vieillit)', court: 'Dérive', cause: 'La lampe du spectrophotomètre faiblit : l’erreur systématique grandit chaque jour.', f: (j, d) => ({ mu: j >= d ? -0.28 * (j - d + 1) : 0, k: 1 }) },
  dispersion: { nom: 'Dispersion qui augmente (cuve rayée)', court: 'Dispersion', cause: 'Une cuve rayée ou sale rend les lectures plus dispersées (erreur aléatoire plus grande).', f: (j, d) => ({ mu: 0, k: j >= d ? 2.6 : 1 }) },
  aberrant: { nom: 'Un incident isolé (bulle dans la cuve)', court: 'Incident isolé', cause: 'Une bulle d’air dans la cuve fausse une seule mesure.', f: (j, d) => ({ mu: j === d ? 3.8 : 0, k: 1 }) },
};
export const CLES_SCENARIOS = Object.keys(SCENARIOS);

// Série de nj résultats (mg/L), en écarts-types normalisés puis convertis. debut = jour où l'anomalie commence.
export function serie({ nj = 30, scenario = 'stable', debut = 12, m = REF, s = S0 }, rnd) {
  const f = (SCENARIOS[scenario] || SCENARIOS.stable).f;
  const out = [];
  for (let j = 0; j < nj; j++) { const { mu, k } = f(j, debut); out.push(m + s * (mu + k * gauss(rnd))); }
  return out;
}

// ---------- règles de décision ----------
export const REGLES = {
  R1: { nom: 'Point hors des limites d’action', court: '1 point hors action' },
  R2: { nom: '2 points sur 3 consécutifs en zone de surveillance, du même côté', court: '2 sur 3 en surveillance' },
  R3: { nom: 'Points consécutifs du même côté de la ligne centrale', court: 'même côté' },
  R4: { nom: 'Points consécutifs qui montent (ou descendent) sans arrêt', court: 'tendance' },
};
// Renvoie la liste des alarmes { j, regle } : le jour j est celui où la règle se déclenche (dernier point de la séquence).
// nSuite : 7 (par défaut) ou 9 points pour R3 et R4. actives : règles utilisées.
export function alarmes(v, m, s, { nSuite = 7, actives = ['R1', 'R2', 'R3', 'R4'] } = {}) {
  const z = v.map(x => Math.round(((x - m) / s) * 1e9) / 1e9), out = [];   // arrondi : un point pile sur une limite reste pile dessus
  const A = new Set(actives);
  for (let j = 0; j < z.length; j++) {
    const r = [];
    if (A.has('R1') && Math.abs(z[j]) > 3) r.push('R1');
    if (A.has('R2') && j >= 1) {
      // fenêtre des 3 derniers points (ou 2 au début) : au moins 2 points entre 2 s et 3 s du même côté, dont le point j
      const w = z.slice(Math.max(0, j - 2), j + 1);
      for (const sg of [1, -1]) {
        const zone = x => sg * x > 2 && sg * x <= 3;
        if (zone(z[j]) && w.filter(zone).length >= 2) r.push('R2');
      }
    }
    if (A.has('R3') && j >= nSuite - 1) {
      const w = z.slice(j - nSuite + 1, j + 1);
      if (w.every(x => x > 0) || w.every(x => x < 0)) r.push('R3');
    }
    if (A.has('R4') && j >= nSuite - 1) {
      const w = z.slice(j - nSuite + 1, j + 1);
      let monte = true, desc = true;
      for (let i = 1; i < w.length; i++) { if (!(w[i] > w[i - 1])) monte = false; if (!(w[i] < w[i - 1])) desc = false; }
      if (monte || desc) r.push('R4');
    }
    for (const x of [...new Set(r)]) out.push({ j, regle: x });
  }
  return out;
}
export const premiereAlarme = (v, m, s, o) => { const a = alarmes(v, m, s, o); return a.length ? a[0] : null; };
// Zone d'un point : 'centre' (|z| ≤ 2), 'surv' (2 < |z| ≤ 3), 'action' (|z| > 3)
export const zone = (x, m, s) => { const z = Math.round(Math.abs((x - m) / s) * 1e9) / 1e9; return z > 3 ? 'action' : z > 2 ? 'surv' : 'centre'; };

// ---------- fausses alarmes : proportion de mois (nj jours) sans anomalie qui déclenchent au moins une alarme ----------
export function fausseAlarme(nMois, nj, o, rnd) {
  let k = 0;
  for (let i = 0; i < nMois; i++) { const v = serie({ nj, scenario: 'stable' }, rnd); if (alarmes(v, REF, S0, o).length) k++; }
  return k / nMois;
}

// ---------- défi « lire la carte » ----------
// Tire une carte de 25 jours où la PREMIÈRE alarme (règles R1 à R4, 7 points) est due à l'anomalie du scénario, ou aucune alarme (stable).
// Renvoie { v, scenario, debut, alarme } ; alarme = null pour une carte sous contrôle.
export function tirageDefi(rnd, scenario) {
  const scs = ['stable', 'decalage', 'derive', 'dispersion', 'aberrant'];
  const sc = scenario || scs[Math.floor(rnd() * scs.length)];
  for (let essai = 0; essai < 500; essai++) {
    const debut = 8 + Math.floor(rnd() * 9);
    const v = serie({ nj: 25, scenario: sc, debut }, rnd).map(x => Math.round(x * 100) / 100);
    if (ambigu(v)) continue;
    const a = premiereAlarme(v, REF, S0);
    if (sc === 'stable') { if (!a) return { v, scenario: sc, debut: null, alarme: null }; continue; }
    if (a && a.j >= debut && a.j <= 23) return { v, scenario: sc, debut, alarme: a };
  }
  return null;
}
// Carte difficile à lire à l'œil : un point presque sur une limite ou sur la ligne centrale, ou deux points consécutifs presque égaux
export const ambigu = (v, m = REF, s = S0) => v.some((x, j) => { const z = Math.abs((x - m) / s); return Math.abs(z - 2) < 0.06 || Math.abs(z - 3) < 0.06 || z < 0.05 || (j > 0 && Math.abs(x - v[j - 1]) < 0.03 * s); });
// Réponse attendue au défi : la règle du premier déclenchement et le jour (numéroté à partir de 1)
export function corrigeDefi(d) {
  if (!d.alarme) return { sousControle: true, jour: null, regles: [] };
  const regles = alarmes(d.v, REF, S0).filter(x => x.j === d.alarme.j).map(x => x.regle);
  return { sousControle: false, jour: d.alarme.j + 1, regles };
}

// ---------- défi « calculer les limites » ----------
// Période préparatoire de 20 valeurs arrondies au centième ; on demande une des 4 limites.
export function tirageLimites(rnd) {
  for (let essai = 0; essai < 200; essai++) {
    const m0 = [12.0, 25.0, 40.0, 50.0, 80.0][Math.floor(rnd() * 5)], s0 = m0 * (0.012 + rnd() * 0.02);
    const v = Array.from({ length: 20 }, () => Math.round((m0 + s0 * gauss(rnd)) * 100) / 100);
    const st = moyenneEcartType(v);
    const mR = Math.round(st.m * 100) / 100, sR = Math.round(st.s * 1000) / 1000;
    const quelle = ['LSS', 'LIS', 'LSA', 'LIA'][Math.floor(rnd() * 4)];
    if (sR > 0) return { v, m: mR, s: sR, quelle, vrai: limites(mR, sR)[quelle] };
  }
  return null;
}
export const NOMS_LIMITES = { LSS: 'limite supérieure de surveillance', LIS: 'limite inférieure de surveillance', LSA: 'limite supérieure d’action', LIA: 'limite inférieure d’action' };
