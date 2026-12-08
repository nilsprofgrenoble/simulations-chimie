// ====================================================================================
//  Ajouts dosés avec une électrode spécifique aux ions fluorure (volume variable).
//  Modèle pur, sans dessin, testé par ajoutsDosesModele.test.mjs.
//  Hypothèses (rappelées dans le panneau du site) : réponse nernstienne E = K + S·log[F⁻] (S négative pour un anion),
//  force ionique et pH fixés par le TISAB, même pente S dans l’échantillon et dans les étalons, K constant pendant la série,
//  dilution par les ajouts prise en compte. Deux « perturbations » illustratives : une fraction f de F⁻ masquée par la matrice
//  (agit de la même façon sur le F⁻ de l’échantillon et sur le F⁻ ajouté : effet de matrice proportionnel) et une fraction g
//  du fluor présente sous une forme que l’électrode ne voit pas (monofluorophosphate) tant qu’on n’a pas hydrolysé.
// ====================================================================================
export const NB = ' ';
// Couleurs par famille de grandeurs (schéma du protocole, relation, tableaux) : orange = étalon, cyan = échantillon, bleu = bécher, violet = électrode, rouge = inconnue
export const COUL = { et: '#c2410c', ech: '#0e7490', vt: '#1d4ed8', el: '#6d28d9', inc: '#dc2626', txt: '#0f172a', gris: '#475569' };
export const S_DEF = -58.2;      // mV par décade à 20 °C (loi de Nernst : −0,1984 × T en kelvin)
export const K_DEF = 120;        // mV, constante de l’électrode (valeur illustrative)
export const PARAM = { Vech: 10, Vtampon: 10, Cet: 1000, Vfiole: 100 };
export const VETS_GUIDE = [0, 0.1, 0.35, 0.65, 1.3];   // volumes cumulés d’étalon ajoutés (mL)

export const nbf = (v, d = 2) => {
  if (!Number.isFinite(v)) return '—';
  const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',');
  return s.replace('-', '−');
};
export const nbs = (v, cs = 3) => {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  return nbf(v, Math.min(12, Math.max(0, cs - 1 - Math.floor(Math.log10(Math.abs(v))))));
};
export const mulberry32 = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const gauss = rnd => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };

// Volume initial du bécher : prise d’essai + tampon (+ eau éventuellement ajoutée)
export const vtot0 = (p = PARAM) => p.Vech + p.Vtampon + (p.Veau || 0);
// Pente théorique de Nernst pour un ion de charge −1 (mV par décade) à la température T (°C) : S = −(R·T·ln 10)/F
export const penteNernst = T => -(8.314462618 * (T + 273.15) * Math.LN10 / 96485.33212) * 1000;
// concentration (mg/L) de F⁻ dans la fiole de dentifrice : teneur en ppm (mg de F⁻ par kg), masse de pâte en g, volume de la fiole en mL
export const c0DeTeneur = (ppm, m, Vfiole = PARAM.Vfiole) => ppm * m / Vfiole;
export const teneurDeC0 = (c0, m, Vfiole = PARAM.Vfiole) => c0 * Vfiole / m;

// F⁻ libre vu par l’électrode (mg/L) dans le bécher après Vet mL d’étalon (f : fraction masquée, g : fraction invisible)
export const cLibre = ({ C0, f = 0, g = 0, Vet = 0, p = PARAM }) => (1 - f) * ((1 - g) * C0 * p.Vech + p.Cet * Vet) / (vtot0(p) + Vet);
export const potentiel = (c, K = K_DEF, S = S_DEF) => (c > 0 ? K + S * Math.log10(c) : NaN);
export const arrondi01 = x => Math.round(x * 10) / 10;

// Série de potentiels pour une liste de volumes cumulés ; bruit : écart-type en mV (0 = sans bruit) ; résolution 0,1 mV
export function serieAjouts({ C0, f = 0, g = 0, vets = VETS_GUIDE, bruit = 0, rnd = Math.random, K = K_DEF, S = S_DEF, p = PARAM }) {
  return vets.map(Vet => arrondi01(potentiel(cLibre({ C0, f, g, Vet, p }), K, S) + (bruit > 0 ? bruit * gauss(rnd) : 0)));
}

function regression(x, y) {
  const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  if (!(sxx > 0)) return null;
  const a = sxy / sxx, b = my - a * mx;
  return { a, b, r2: syy === 0 ? 1 : (sxy * sxy) / (sxx * syy) };
}

// Exploitation des ajouts : x = Cet·Vet·Vtot,i / Vech (µg), y = (Vtot,i + Vet)·10^(ΔE/S) (mL) ; pente a = 1/C0
export function analyseAjouts(vets, Es, { S = S_DEF, p = PARAM } = {}) {
  const n = Math.min(vets.length, Es.length);
  if (n < 3 || !(S < 0)) return null;
  const V0 = vtot0(p), pts = [];
  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(vets[i]) || !Number.isFinite(Es[i]) || vets[i] < 0) continue;
    const dE = Es[i] - Es[0];
    pts.push({ Vet: vets[i], E: Es[i], dE, x: p.Cet * vets[i] * V0 / p.Vech, y: (V0 + vets[i]) * 10 ** (dE / S) });
  }
  if (pts.length < 3 || !(pts[pts.length - 1].dE < 0)) return null;   // E doit baisser quand on ajoute du fluorure
  const r = regression(pts.map(q => q.x), pts.map(q => q.y));
  if (!r || !(r.a > 0)) return null;
  pts.forEach(q => { q.res = q.y - (r.a * q.x + r.b); });   // résidus (mL)
  return { pts, a: r.a, b: r.b, r2: r.r2, C0: 1 / r.a, rapportB: r.b / V0, V0 };
}

// Étalonnage externe (étalons dans l’eau + TISAB : f = g = 0) : on lit la concentration de la fiole d’après E de l’échantillon seul
export const c0Etalonnage = (E0, { K = K_DEF, S = S_DEF, p = PARAM } = {}) => 10 ** ((E0 - K) / S) * vtot0(p) / p.Vech;

// Résultat des deux méthodes sur une situation (sans bruit) : teneurs en ppm
export function deuxMethodes({ teneur, m, f = 0, g = 0, hydrolyse = false, vets = VETS_GUIDE, bruit = 0, rnd = Math.random, p = PARAM }) {
  const gEff = hydrolyse ? 0 : g, C0 = c0DeTeneur(teneur, m, p.Vfiole);
  const Es = serieAjouts({ C0, f, g: gEff, vets, bruit, rnd, p });
  const aj = analyseAjouts(vets, Es, { p });
  const etal = c0Etalonnage(Es[0], { p });
  return { C0, Es, aj, ppmEtal: teneurDeC0(etal, m, p.Vfiole), ppmAjouts: aj ? teneurDeC0(aj.C0, m, p.Vfiole) : NaN };
}

// ---------- critères pratiques des ajouts dosés (fiche Metrohm « Ion-selective electrodes : standard addition ») ----------
//  au moins 4 ajouts ; au moins 12 mV de variation de E par ajout ; volume total ajouté ≤ 25 % du volume initial ; contrôle b ≈ Vtot,i (à 10 %)
export function criteresAjouts(an) {
  if (!an) return [];
  const pts = an.pts, n = pts.filter(q => q.Vet > 0).length;
  let pasMin = Infinity; for (let i = 1; i < pts.length; i++) pasMin = Math.min(pasMin, Math.abs(pts[i].E - pts[i - 1].E));
  const part = pts[pts.length - 1].Vet / an.V0;
  return [
    { id: 'nb', ok: n >= 4, txt: `Nombre d’ajouts : ${n} (au moins 4)` },
    { id: 'pas', ok: pasMin >= 12, txt: `Plus petite variation de E entre deux points : ${nbf(pasMin, 1)} mV (au moins 12 mV)` },
    { id: 'vol', ok: part <= 0.25, txt: `Volume total ajouté : ${nbf(part * 100, 1)} % du volume initial Vtot,i (au plus 25 %)` },
    { id: 'b', ok: Math.abs(an.rapportB - 1) <= 0.1, txt: `Ordonnée à l’origine b = ${nbf(an.b, 2)} mL pour Vtot,i = ${nbf(an.V0, 2)} mL (rapport ${nbf(an.rapportB, 2)}, attendu proche de 1)` },
  ];
}

// ---------- défis ----------
const tire = (rnd, t) => t[Math.min(t.length - 1, Math.floor(rnd() * t.length))];
export const TOL_VERDICT = 0.07;   // un écart de moins de 7 % à la valeur de référence est jugé « compatible » (incertitude de 5 % + arrondis)
export function tirageDefiDiagnostic(rnd = Math.random) {
  const cas = tire(rnd, ['ok', 'matrice', 'invisible', 'matrice', 'invisible']);
  const teneur = tire(rnd, [1000, 1100, 1200, 1450, 1500, 2000, 2500]), m = Math.round((0.45 + 0.55 * rnd()) * 100) / 100;
  const f = cas === 'matrice' ? tire(rnd, [0.2, 0.3, 0.4]) : 0, g = cas === 'invisible' ? tire(rnd, [0.2, 0.3, 0.4]) : 0;
  const r = deuxMethodes({ teneur, m, f, g, bruit: 0.15, rnd });
  const dix = x => Math.round(x / 10) * 10;
  const ppmEtal = dix(r.ppmEtal), ppmAjouts = dix(r.ppmAjouts);
  return { cas, teneur, m, f, g, ppmEtal, ppmAjouts, Es: r.Es };
}
// Diagnostic JUGÉ SUR LES VALEURS AFFICHÉES (étiquette, étalonnage externe, ajouts)
export function diagnostic({ teneur, ppmEtal, ppmAjouts }) {
  const bon = x => Math.abs(x / teneur - 1) <= TOL_VERDICT;
  if (bon(ppmEtal) && bon(ppmAjouts)) return 'ok';
  if (!bon(ppmEtal) && bon(ppmAjouts)) return 'matrice';
  if (!bon(ppmEtal) && !bon(ppmAjouts)) return 'invisible';
  return 'autre';   // étalonnage juste mais ajouts faux : jamais produit par le tirage
}
// Défi « régression » : l'élève lit a et b donnés par le tableur, calcule C₀ = 1/a puis la teneur, et juge le contrôle b ≈ Vtot,i.
// Une fois sur trois, la pente S utilisée pour l'exploitation est fausse (électrode non étalonnée) : b s'écarte nettement de Vtot,i.
export const TOL_CONTROLE_B = 0.10;
export function tirageDefiTeneur(rnd = Math.random) {
  const teneur = tire(rnd, [900, 1000, 1200, 1450, 1800, 2200]), m = Math.round((0.5 + 0.5 * rnd()) * 100) / 100;
  const f = tire(rnd, [0, 0, 0.2, 0.3]), sFaux = rnd() < 1 / 3;
  const Sutil = sFaux ? Number((S_DEF * tire(rnd, [0.8, 0.85])).toFixed(1)) : S_DEF;   // pente trop faible en valeur absolue (électrode vieillie, mal étalonnée)
  const C0 = c0DeTeneur(teneur, m), Es = serieAjouts({ C0, f, bruit: 0.15, rnd });
  const aj = analyseAjouts(VETS_GUIDE, Es, { S: Sutil });
  const aAff = Number(aj.a.toPrecision(3)), bAff = Number(aj.b.toPrecision(3));   // valeurs affichées par le tableur (3 chiffres significatifs)
  const C0aff = 1 / aAff, vrai = teneurDeC0(C0aff, m);
  const controleOk = Math.abs(bAff / vtot0() - 1) <= TOL_CONTROLE_B;
  return { teneur, m, f, Es, aAff, bAff, Sutil, sFaux, controleOk, C0aff, vrai, pts: aj.pts };
}

// ---------- lecture d’un bloc copié du classeur (colonnes J:K de l’onglet Ajouts) ----------
const num = s => { const t = String(s).trim().replace(/\s/g, '').replace(',', '.'); if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return NaN; return Number(t); };
export function lireBloc(texte) {
  const vets = [], Es = [], param = {}, ignorees = [];
  for (const brut of String(texte || '').split(/\r\n|\r|\n/)) {
    const ligne = brut.trim(); if (!ligne) continue;
    const c = ligne.split(/\t|;/).map(s => s.trim());
    if (c.length < 2) { ignorees.push(ligne); continue; }
    const a = num(c[0]), b = num(c[1]);
    if (Number.isFinite(a) && Number.isFinite(b)) { vets.push(a); Es.push(b); continue; }
    const v = num(c[1]);
    if (!Number.isFinite(v)) continue;   // ligne d’en-tête
    const n = c[0].toLowerCase();
    if (n.startsWith('vech')) param.Vech = v; else if (n.startsWith('vtampon')) param.Vtampon = v; else if (n.startsWith('cet')) param.Cet = v;
    else if (n.startsWith('s ')) param.S = v; else if (n.startsWith('masse')) param.m = v; else if (n.startsWith('volume de la fiole')) param.Vfiole = v;
  }
  return { vets, Es, param, ignorees };
}
export function diagnosticBloc(l) {
  if (l.vets.length < 3) return { ok: false, msg: 'Il faut au moins 3 points (Vet, E). Copiez le bloc « Export » de l’onglet Ajouts du classeur, titres compris.' };
  if (l.vets[0] !== 0) return { ok: false, msg: 'Le premier point doit être Vet = 0 (potentiel de l’échantillon avant tout ajout).' };
  for (let i = 1; i < l.vets.length; i++) if (!(l.vets[i] > l.vets[i - 1])) return { ok: false, msg: 'Les volumes Vet sont des volumes cumulés : ils doivent augmenter d’une ligne à l’autre.' };
  if (!(l.Es[l.Es.length - 1] < l.Es[0])) return { ok: false, msg: 'E doit diminuer quand on ajoute du fluorure (l’électrode d’un anion donne une pente négative). Vérifiez la colonne E (mV).' };
  const p = { ...PARAM, ...l.param };
  if (!(p.Vech > 0) || !(p.Vtampon >= 0) || !(p.Cet > 0)) return { ok: false, msg: 'Les paramètres Vech, Vtampon et Cet doivent être positifs.' };
  const S = l.param.S !== undefined ? l.param.S : S_DEF;
  if (!(S < 0)) return { ok: false, msg: 'La pente S doit être négative (en mV par décade, par exemple −58).' };
  return { ok: true, p, S };
}
