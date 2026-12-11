// ====================================================================================
//  Comparer deux méthodes : analyse de variance (ANOVA à un facteur) et test de Fisher.
//  Modèle pur, sans dessin. Toutes les fonctions sont testées par compMethodesModele.test.mjs.
//  Hypothèses (rappelées dans le panneau du site) : essais indépendants, résultats d'une même méthode répartis « en cloche »
//  (loi normale), dispersions comparables entre méthodes. Seuil de risque α = 5 %.
// ====================================================================================
export const NB = ' ';
export const COUL = ['#0369a1', '#ea580c', '#15803d', '#7c3aed'];
export const ALPHA = 0.05;

// ---------- formatage (virgule décimale, signe moins typographique) ----------
export const nbf = (v, d = 2) => {
  if (!Number.isFinite(v)) return '—';
  const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',');
  return s.replace('-', '−');
};

// Nombre à cs chiffres significatifs (échelle quelconque : 4,994 ; 0,004994), virgule décimale
export const nbs = (v, cs = 4) => {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  return nbf(v, Math.min(12, Math.max(0, cs - 1 - Math.floor(Math.log10(Math.abs(v))))));
};

// ---------- fonctions spéciales : bêta incomplète régularisée (fractions continues de Lentz) ----------
const lnGamma = x => {
  const c = [76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
  let s = 1.000000000190015;
  for (let j = 0; j < 6; j++) s += c[j] / ++y;
  return -t + Math.log(2.5066282746310007 * s / x);
};
const fracCont = (a, b, x) => {
  const TINY = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1);
  if (Math.abs(d) < TINY) d = TINY; d = 1 / d; let h = d;
  for (let m = 1; m <= 400; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY; c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY; c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d;
    const del = d * c; h *= del;
    if (Math.abs(del - 1) < 3e-16) break;
  }
  return h;
};
export const betaInc = (a, b, x) => {
  if (!(x > 0)) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * fracCont(a, b, x) / a : 1 - bt * fracCont(b, a, 1 - x) / b;
};

// ---------- loi de Fisher (d1, d2 degrés de liberté) ----------
export const fisherCdf = (x, d1, d2) => (x <= 0 ? 0 : betaInc(d1 / 2, d2 / 2, d1 * x / (d1 * x + d2)));
export const pValeur = (x, d1, d2) => (x <= 0 ? 1 : betaInc(d2 / 2, d1 / 2, d2 / (d2 + d1 * x)));   // P(F ≥ x), sans perte de précision dans la queue
export const fCritique = (d1, d2, alpha = ALPHA) => {
  let lo = 0, hi = 1;
  while (pValeur(hi, d1, d2) > alpha && hi < 1e8) hi *= 2;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pValeur(m, d1, d2) > alpha) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
// Densité (pour le dessin de la cloche)
export const densiteF = (x, d1, d2) => {
  if (x <= 0) return d1 === 1 ? Infinity : d1 === 2 ? 1 : 0;
  const lb = lnGamma(d1 / 2) + lnGamma(d2 / 2) - lnGamma((d1 + d2) / 2);
  return Math.exp(0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) - Math.log(x) - lb);
};
// Table de Fisher 5 % telle qu'elle est donnée aux élèves (valeurs arrondies à 2 décimales)
export const DDL1_TABLE = [1, 2, 3, 4, 5, 6];
// Pourcentage affiché : une décimale près du seuil de 80 % (79,65 % ne s'affiche pas « 80 % » quand il est refusé)
export const pcAff = p => nbf(p * 100, Math.abs(p * 100 - 80) < 0.5 ? 1 : 0);
export const DDL2_TABLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30, 40, 60];
export const fTable = (d1, d2) => Math.round(fCritique(d1, d2) * 100) / 100;

// ---------- analyse de variance ----------
const somme = t => t.reduce((s, x) => s + x, 0);
export const moyenne = t => (t.length ? somme(t) / t.length : NaN);
export const ecartType = t => (t.length < 2 ? NaN : Math.sqrt(somme(t.map(x => (x - moyenne(t)) ** 2)) / (t.length - 1)));
// groupes : [{ nom, v:[...] }]. Renvoie null si l'analyse est impossible (moins de 2 groupes, groupe de moins de 2 valeurs).
export const anova = groupes => {
  const g = groupes.filter(x => x.v.length > 0);
  const k = g.length, N = somme(g.map(x => x.v.length));
  if (k < 2 || g.some(x => x.v.length < 2) || N - k < 1) return null;
  const tous = g.flatMap(x => x.v), m = moyenne(tous);
  const sceInter = somme(g.map(x => x.v.length * (moyenne(x.v) - m) ** 2));
  const sceIntra = somme(g.map(x => somme(x.v.map(y => (y - moyenne(x.v)) ** 2))));
  const d1 = k - 1, d2 = N - k;
  const msInter = sceInter / d1, msIntra = sceIntra / d2;
  const F = msIntra > 0 ? msInter / msIntra : (sceInter > 0 ? Infinity : 0);
  const fcrit = fCritique(d1, d2), p = Number.isFinite(F) ? pValeur(F, d1, d2) : 0;
  const s = g.map(x => ecartType(x.v)), smax = Math.max(...s), smin = Math.min(...s);
  return { k, N, d1, d2, moyGen: m, sceInter, sceIntra, sceTotale: sceInter + sceIntra, msInter, msIntra, F, p, fcrit, signif: F > fcrit,
    moyennes: g.map(x => moyenne(x.v)), n: g.map(x => x.v.length), s, rapportS: smin > 0 ? smax / smin : Infinity };
};

// ---------- tirages aléatoires (générateur injecté pour des tests reproductibles) ----------
export const mulberry32 = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const gauss = rnd => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
// c0 : valeur de référence (mmol/L) ; biais en % ; disp = écart-type en % de c0 ; n essais
export const C0 = 5.00;
export const serie = (n, c0, biaisPct, dispPct, rnd) => Array.from({ length: n }, () => c0 * (1 + biaisPct / 100) + c0 * dispPct / 100 * gauss(rnd));
export const deuxSeries = (n, biaisPct, dispPct, rnd, c0 = C0) => [
  { nom: 'Manuelle', v: serie(n, c0, 0, dispPct, rnd) },
  { nom: 'Automatisée', v: serie(n, c0, biaisPct, dispPct, rnd) }];
// Refaire le TP nRep fois : renvoie la liste des F et la part de F > F critique
export const statF2 = (a, b) => {   // F de l'ANOVA à deux groupes, sans calculs annexes (utilisé pour les 1 000 répétitions)
  const m = (moyenne(a) + moyenne(b)) / 2, n1 = a.length, n2 = b.length, mg = (n1 * moyenne(a) + n2 * moyenne(b)) / (n1 + n2);
  const inter = n1 * (moyenne(a) - mg) ** 2 + n2 * (moyenne(b) - mg) ** 2, intra = somme(a.map(x => (x - moyenne(a)) ** 2)) + somme(b.map(x => (x - moyenne(b)) ** 2));
  void m; return intra > 0 ? inter / (intra / (n1 + n2 - 2)) : (inter > 0 ? Infinity : 0);
};
export const repeter = (nRep, n, biaisPct, dispPct, rnd) => {
  const Fs = [], fc = fCritique(1, 2 * n - 2); let rej = 0;
  for (let i = 0; i < nRep; i++) { const g = deuxSeries(n, biaisPct, dispPct, rnd), F = statF2(g[0].v, g[1].v); Fs.push(F); if (F > fc) rej++; }
  return { Fs, fcrit: fc, part: rej / nRep };
};

// ---------- puissance exacte (loi de Fisher non centrée, mélange de lois bêta) ----------
// Deux groupes de n essais, écart δ entre moyennes (en % de c0), écart-type σ (en % de c0) : λ = n δ² / (2 σ²)
export const puissance = (n, biaisPct, dispPct) => {
  if (n < 2) return ALPHA;
  if (dispPct <= 0) return biaisPct === 0 ? ALPHA : 1;
  const d1 = 1, d2 = 2 * n - 2, fc = fCritique(d1, d2), x = d1 * fc / (d1 * fc + d2);
  const lam = n * biaisPct * biaisPct / (2 * dispPct * dispPct);
  let w = Math.exp(-lam / 2), cdf = 0, cum = 0;
  for (let j = 0; j < 4000; j++) {
    cdf += w * betaInc(d1 / 2 + j, d2 / 2, x); cum += w;
    w *= (lam / 2) / (j + 1);
    if (cum > 1 - 1e-13 && w < 1e-16) break;
  }
  return Math.min(1, Math.max(0, 1 - cdf));
};
export const nMinPuissance = (biaisPct, dispPct, cible = 0.8, nMax = 200) => { for (let n = 2; n <= nMax; n++) if (puissance(n, biaisPct, dispPct) >= cible) return n; return null; };

// ---------- jeux de données fixes du parcours (c en mmol/L, 5 essais par méthode) ----------
export const JEU_ECART = [   // un écart net entre les deux méthodes
  { nom: 'Manuelle', v: [5.07, 5.02, 5.11, 5.04, 5.09] },
  { nom: 'Automatisée', v: [4.93, 4.98, 4.90, 4.96, 4.99] }];
export const JEU_PROCHE = [  // dispersion forte, moyennes un peu écartées : le test ne conclut pas
  { nom: 'Manuelle', v: [5.25, 4.95, 5.10, 4.88, 5.22] },
  { nom: 'Automatisée', v: [4.82, 5.10, 4.78, 5.03, 4.90] }];

// ---------- lecture de données collées (bloc « Méthode ; c » du classeur) ----------
// Accepte tabulation, point-virgule ou espaces ; virgule ou point décimal ; lignes vides et en-tête ignorés.
const nombreOk = s => /^[-+−]?\d+([.,]\d+)?([eE][-+]?\d+)?$/.test(s.trim());
const versNombre = s => Number(s.trim().replace('−', '-').replace(',', '.'));
export const lireDonnees = texte => {
  const ordre = [], par = {}, ignorees = [];
  String(texte ?? '').split(/\r?\n/).forEach((brut, i) => {
    const ligne = brut.trim(); if (!ligne) return;
    let nom, val;
    if (ligne.includes('\t')) { const c = ligne.split('\t').map(x => x.trim()).filter(x => x !== ''); val = c[c.length - 1]; nom = c.slice(0, -1).join(' '); }
    else if (ligne.includes(';')) { const c = ligne.split(';').map(x => x.trim()).filter(x => x !== ''); val = c[c.length - 1]; nom = c.slice(0, -1).join(' '); }
    else { const m = ligne.match(/^(.*\S)\s+([-+−]?\d+(?:[.,]\d+)?(?:[eE][-+]?\d+)?)$/); if (m) { nom = m[1]; val = m[2]; } }
    if (!nom || val === undefined || !nombreOk(val)) { if (i > 0) ignorees.push(i + 1); return; }
    const x = versNombre(val); if (!Number.isFinite(x) || x <= 0) { ignorees.push(i + 1); return; }
    if (!par[nom]) { par[nom] = []; ordre.push(nom); }
    par[nom].push(x);
  });
  return { groupes: ordre.map(nom => ({ nom, v: par[nom] })), ignorees };
};
export const diagnosticDonnees = lec => {
  const g = lec.groupes;
  if (!g.length) return { ok: false, msg: 'Aucune ligne lisible. Collez les deux colonnes « Méthode » et « c (mmol/L) » du classeur.' };
  if (g.length < 2) return { ok: false, msg: 'Il faut au moins deux méthodes différentes (deux noms dans la première colonne).' };
  if (g.length > 4) return { ok: false, msg: 'Plus de quatre méthodes : vérifiez la première colonne (un nom par méthode, écrit toujours de la même façon).' };
  const court = g.find(x => x.v.length < 2);
  if (court) return { ok: false, msg: `La méthode « ${court.nom} » n’a qu’une valeur : il en faut au moins deux pour mesurer une dispersion.` };
  return { ok: true, msg: '' };
};

// ---------- verdicts ----------
export const verdict = a => (a.signif ? 'ecart' : 'pasEcart');
export const phraseVerdict = a => (a.signif
  ? 'Fexp est plus grand que Ftable : l’écart entre les méthodes est trop grand pour n’être dû qu’à la dispersion. Les méthodes donnent des résultats significativement différents.'
  : 'Fexp est plus petit que Ftable : l’écart entre les méthodes reste compatible avec la dispersion. On ne met pas de différence en évidence (ce n’est pas une preuve que les méthodes sont équivalentes).');
// Hypothèse de dispersions comparables : règle simple et annoncée (rapport des écarts-types au plus 3)
export const dispersionsComparables = a => a.rapportS <= 3;

// ---------- défis ----------
// Défi 1 : nombre d'essais par méthode minimal pour détecter un écart avec une probabilité d'au moins 80 %
export const tirageDefiEssais = (rnd = Math.random) => {
  for (let i = 0; i < 100; i++) {
    const biais = [1.0, 1.5, 2.0, 3.0][Math.floor(rnd() * 4)], disp = [1.0, 1.5, 2.0][Math.floor(rnd() * 3)];
    const nmin = nMinPuissance(biais, disp, 0.8, 60);
    if (nmin !== null && nmin >= 3 && nmin <= 30) return { biais, disp, nmin, txt: '' };
  }
  return { biais: 2.0, disp: 1.0, nmin: nMinPuissance(2.0, 1.0, 0.8, 60), txt: '' };
};
export const diagDefiEssais = d => {
  const x = Number(String(d.txt).replace(',', '.'));
  if (!Number.isFinite(x) || !Number.isInteger(x) || x < 2) return { ok: false, msg: 'Donnez un nombre entier d’essais par méthode (au moins 2).' };
  const p = puissance(x, d.biais, d.disp), pmoins = puissance(d.nmin - 1, d.biais, d.disp);
  if (x === d.nmin) return { ok: true, msg: `✓ Avec ${x} essais par méthode, le test détecte l’écart dans ${pcAff(p)} % des cas.` };
  if (x < d.nmin) return { ok: false, msg: `Avec ${x} essais par méthode, le test ne détecte l’écart que dans ${pcAff(p)} % des cas : c’est moins de 80 %.` };
  return { ok: false, msg: `Avec ${x} essais, on détecte l’écart dans ${pcAff(p)} % des cas, mais on peut faire moins : avec ${d.nmin - 1} essais on n’atteint que ${pcAff(pmoins)} %.` };
};
// Défi 2 : verdict sur un jeu tiré. Réponses : 'ecart' | 'pasEcart' | 'douteux' (dispersions trop différentes pour appliquer le test)
export const tirageDefiVerdict = (rnd = Math.random) => {
  const type = ['ecart', 'pasEcart', 'douteux'][Math.floor(rnd() * 3)];
  for (let essai = 0; essai < 400; essai++) {
    const n = 5 + Math.floor(rnd() * 3);
    let g;
    if (type === 'douteux') { g = [{ nom: 'Manuelle', v: serie(n, C0, 0, 0.5, rnd) }, { nom: 'Automatisée', v: serie(n, C0, rnd() * 3, 2.5 + rnd() * 1.5, rnd) }]; }
    else if (type === 'ecart') g = deuxSeries(n, (rnd() < 0.5 ? -1 : 1) * (2.5 + rnd() * 1.5), 0.8 + rnd() * 0.6, rnd);
    else g = deuxSeries(n, (rnd() < 0.5 ? -1 : 1) * 0.3 * rnd(), 1.2 + rnd() * 1.0, rnd);
    g = g.map(x => ({ nom: x.nom, v: x.v.map(y => Math.round(y * 100) / 100) }));
    const a = anova(g); if (!a) continue;
    const bonne = !dispersionsComparables(a) ? 'douteux' : a.signif ? 'ecart' : 'pasEcart';
    const marge = Math.abs(a.F - a.fcrit) / a.fcrit;
    if (bonne === type && (type === 'douteux' || marge > 0.25)) return { g, a, bonne, rep: null, verifie: false };
  }
  return { g: JEU_ECART, a: anova(JEU_ECART), bonne: 'ecart', rep: null, verifie: false };
};
export const diagDefiVerdict = d => {
  if (!d.rep) return { ok: false, msg: 'Choisissez une conclusion.' };
  const ok = d.rep === d.bonne;
  if (ok) return { ok, msg: '✓ Conclusion exacte.' };
  if (d.bonne === 'douteux') return { ok, msg: 'Regardez les dispersions : l’une est bien plus grande que l’autre. Le test suppose des dispersions comparables, on ne peut pas conclure sans précaution.' };
  if (d.bonne === 'ecart') return { ok, msg: 'Comparez Fexp à Ftable : Fexp est le plus grand, l’écart est significatif.' };
  return { ok, msg: 'Comparez Fexp à Ftable : Fexp est le plus petit, aucun écart n’est mis en évidence.' };
};
