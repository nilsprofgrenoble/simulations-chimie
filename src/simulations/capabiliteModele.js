// ====================================================================================
//  Tolérance, capabilité de la mesure et décision de conformité (BTS Métiers de la chimie, S5 « Comment décider de l'acceptabilité
//  d'un résultat à l'aide de l'incertitude de mesure ? »). Modèle pur, testé par capabiliteModele.test.mjs.
//  Hypothèses : variabilité de fabrication et erreur de mesure indépendantes, chacune selon une loi normale ; les variances s'additionnent :
//  s_obs² = s_fab² + u² (u : incertitude-type de la mesure, écart-type de répétabilité ici). Incertitude élargie U = 2 u (k = 2, ≈ 95 %).
//  Capabilité : relation fournie par le laboratoire (une convention parmi d'autres) C_m = IT / (4 U), mesure capable si C_m ≥ 1.
//  Règle de décision : conforme si tout l'intervalle [x − U ; x + U] est dans la tolérance ; non conforme s'il est entièrement dehors ;
//  sinon zone de doute (on ne peut pas conclure).
// ====================================================================================
export const NB = ' ';
export const COUL_DEC = { conforme: '#15803d', non: '#dc2626', doute: '#ea580c' };
export const nbf = (v, d = 1) => (!Number.isFinite(v) ? '—' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−'));

export function mulberry32(a) {
  let s = a >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hasard = () => mulberry32(Math.floor(Math.random() * 1e9));
export const gauss = rnd => { let u = 0; while (u < 1e-12) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };

export const IT = (lti, lts) => lts - lti;
export const sFab = (sObs, u) => (sObs > u ? Math.sqrt(sObs * sObs - u * u) : 0);
export const sObs = (sf, u) => Math.sqrt(sf * sf + u * u);
export const Cm = (it, U) => (U > 0 ? it / (4 * U) : Infinity);
export const Umax = it => it / 4;

// décision : 'conforme' | 'non' | 'doute'
export function decision(x, U, lti, lts) {
  const a = x - U, b = x + U;
  if (a >= lti && b <= lts) return 'conforme';
  if (b < lti || a > lts) return 'non';
  return 'doute';
}
export const NOMS_DECISION = { conforme: 'conforme', non: 'non conforme', doute: 'zone de doute : on ne peut pas conclure' };

// Simulation de n produits : valeur vraie ~ N(cible, sf), mesure = vraie + N(0, u). Bilan des décisions face au statut vrai.
export function lot({ n, cible, sf, u, lti, lts }, rnd) {
  const U = 2 * u, b = { n, conformes: 0, nonConformes: 0, doute: 0, accepteATort: 0, rejeteATort: 0, vraisNC: 0 };
  const pts = [];
  for (let i = 0; i < n; i++) {
    const vrai = cible + sf * gauss(rnd), x = vrai + u * gauss(rnd), d = decision(x, U, lti, lts), ok = vrai >= lti && vrai <= lts;
    if (!ok) b.vraisNC++;
    if (d === 'conforme') { b.conformes++; if (!ok) b.accepteATort++; } else if (d === 'non') { b.nonConformes++; if (ok) b.rejeteATort++; } else b.doute++;
    if (pts.length < 400) pts.push({ vrai, x, d, ok });
  }
  return { ...b, pts };
}

// ---------- défis ----------
// Décision : tolérance cible ± t, résultat et U au dixième, cas réparti entre les trois décisions, jamais à moins de 0,2 d'une frontière
export function tirageDecision(rnd) {
  const cibles = [[500, 25, 'mg', 'teneur en paracétamol d’un comprimé'], [250, 10, 'mg', 'teneur en vitamine C d’un comprimé'], [12.0, 0.6, '%', 'titre massique en éthanol d’une lotion'], [5.0, 0.3, 'g/L', 'concentration en chlorure d’une saumure']];
  const [c, t, unite, quoi] = cibles[Math.floor(rnd() * cibles.length)];
  const lti = c - t, lts = c + t, d = t >= 5 ? 0 : t >= 1 ? 1 : 2, pas = 10 ** -d;
  const voulu = ['conforme', 'non', 'doute'][Math.floor(rnd() * 3)];
  for (let i = 0; i < 2000; i++) {
    const U = Math.max(pas, Math.round((t * (0.1 + rnd() * 0.5)) / pas) * pas), x = Math.round((c + (rnd() * 2 - 1) * t * 1.6) / pas) * pas;
    const dec = decision(x, U, lti, lts), marge = Math.min(Math.abs(x - U - lti), Math.abs(x + U - lts), Math.abs(x + U - lti), Math.abs(x - U - lts));
    if (dec === voulu && marge >= pas * 1.5) return { c, t, lti, lts, U, x, unite, quoi, d, dec };
  }
  return null;
}
// Capabilité : IT et u donnés, C_m attendu ; on demande aussi si la mesure est capable
export function tirageCapabilite(rnd) {
  const [c, t, unite, quoi] = [[500, 25, 'mg', 'teneur en paracétamol'], [250, 10, 'mg', 'teneur en vitamine C'], [12.0, 0.6, '%', 'titre en éthanol'], [7.00, 0.20, '', 'pH d’un shampoing']][Math.floor(rnd() * 4)];
  const it = 2 * t;
  for (let i = 0; i < 500; i++) {
    const u0 = it * (0.03 + rnd() * 0.12), e = 10 ** (Math.floor(Math.log10(u0)) - 1), u = Number((Math.round(u0 / e) * e).toPrecision(10)), cm = Cm(it, 2 * u);
    if (Math.abs(cm - 1) > 0.08) return { c, t, it, u, U: 2 * u, cm, capable: cm >= 1, unite, quoi };
  }
  return null;
}
