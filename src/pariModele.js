// ====================================================
//  MODÈLE DU « PARI DESSINÉ » : l'élève trace la courbe qu'il prévoit AVANT de voir la vraie.
//  Un tracé est une liste de N valeurs de y (ou null) : une par colonne, x = xMax · i / (N − 1).
//  Repasser sur une partie du tracé la remplace. Aucune dépendance à React ni au dessin (testé par node).
// ====================================================
export const N = 101;
const arr = v => Math.round(v * 100) / 100;
export const traceVide = () => Array(N).fill(null);
export const traceValide = t => Array.isArray(t) && t.length === N && t.every(v => v === null || Number.isFinite(v));
const col = (x, xMax) => Math.max(0, Math.min(N - 1, Math.round(x / xMax * (N - 1))));

// Un trait de crayon entre deux points [x, y] : remplit toutes les colonnes traversées
export function peindre(trace, p0, p1, xMax) {
  const t = [...trace], a = col(p0[0], xMax), b = col(p1[0], xMax);
  if (a === b) { t[b] = arr(p1[1]); return t; }
  const s = b > a ? 1 : -1;
  for (let i = a; i !== b + s; i += s) t[i] = arr(p0[1] + (p1[1] - p0[1]) * (i - a) / (b - a));
  return t;
}

// Petits trous comblés : au plus `max` colonnes, bords compris (le doigt part rarement pile du bord)
export function combler(trace, max = 4) {
  const t = [...trace];
  for (let i = 0; i < N;) {
    if (t[i] !== null) { i++; continue; }
    let j = i; while (j < N && t[j] === null) j++;
    if (j - i <= max && !(i === 0 && j === N)) {
      const g = i > 0 ? t[i - 1] : t[j], d = j < N ? t[j] : t[i - 1];
      for (let k = i; k < j; k++) t[k] = arr(g + (d - g) * (k - i + 1) / (j - i + 1));
    }
    i = j;
  }
  return t;
}
// Zones [x début, x fin] encore vides
export function trous(trace, xMax) {
  const z = [];
  for (let i = 0; i < N;) {
    if (trace[i] !== null) { i++; continue; }
    let j = i; while (j < N && trace[j] === null) j++;
    z.push([Math.max(0, i - 1) / (N - 1) * xMax, Math.min(N - 1, j) / (N - 1) * xMax]);
    i = j;
  }
  return z;
}
export const complet = trace => trace.every(v => v !== null);
export const vide = trace => trace.every(v => v === null);

// Plus forte montée du tracé sur une largeur donnée (en unités de x) : { hausse, x } où x est le milieu de la montée
export function plusForteMontee(trace, xMax, largeur) {
  const l = Math.max(1, Math.round(largeur / xMax * (N - 1)));
  let hausse = -Infinity;
  for (let i = 0; i + l < N; i++) hausse = Math.max(hausse, trace[i + l] - trace[i]);
  // plusieurs fenêtres contiennent le même saut : on prend le milieu de celles qui valent le maximum
  const bons = [];
  for (let i = 0; i + l < N; i++) if (trace[i + l] - trace[i] >= hausse - 0.05) bons.push(i + l / 2);
  const milieu = bons.reduce((s, v) => s + v, 0) / bons.length;
  return { hausse, x: milieu / (N - 1) * xMax };
}

// ---------- titrage d'un acide par une base forte, suivi au pH-mètre ----------
// Compare le tracé à la vraie courbe et renvoie 3 constats { cle, ok, code } ; les phrases sont écrites par la simulation.
// ref : fonction x → pH ; VE : volume équivalent (mL), ou null si l'élève ne peut pas le connaître (concentration inconnue) :
// la place du saut n'est alors pas jugée
export function analyserPariPH(trace, { ref, VE, xMax }) {
  const d = trace[0] - ref(0), f = trace[N - 1] - ref(xMax), m = plusForteMontee(trace, xMax, 0.06 * xMax);
  const depart = Math.abs(d) <= 1 ? 'juste' : trace[0] >= 6.5 ? 'pas-acide' : d > 0 ? 'haut' : 'bas';
  const ecart = VE == null ? 0 : m.x - VE;
  const saut = trace[N - 1] <= trace[0] ? 'descend' : m.hausse < 3 ? 'aucun' : Math.abs(ecart) <= 0.06 * xMax ? 'juste' : ecart < 0 ? 'tot' : 'tard';
  const fin = Math.abs(f) <= 1 ? 'juste' : f > 0 ? 'haut' : 'bas';
  return [['depart', depart], ['saut', saut], ['fin', fin]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// ---------- titrage conductimétrique par précipitation : deux droites et un coude ----------
// Colonne du coude : celle qui sépare le mieux le tracé en deux droites (moindres carrés)
export function coude(trace, xMax) {
  const ecarts = (a, b) => {
    const n = b - a + 1; let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (let i = a; i <= b; i++) { sx += i; sy += trace[i]; sxx += i * i; sxy += i * trace[i]; syy += trace[i] * trace[i]; }
    const vx = sxx - sx * sx / n, c = sxy - sx * sy / n;
    return syy - sy * sy / n - (vx ? c * c / vx : 0);
  };
  let mieux = Infinity, k = 0;
  for (let i = 5; i <= N - 6; i++) { const e = ecarts(0, i) + ecarts(i, N - 1); if (e < mieux) { mieux = e; k = i; } }
  return k / (N - 1) * xMax;
}
// ref : fonction x → conductivité ; VE : volume équivalent ; yMax : haut de l'axe (les seuils en dépendent)
export function analyserPariSigma(trace, { ref, VE, xMax, yMax }) {
  const d = trace[0] - ref(0);
  const depart = Math.abs(d) <= 0.12 * yMax ? 'juste' : trace[0] <= 0.08 * yMax ? 'nul' : d > 0 ? 'haut' : 'bas';
  const pente1 = trace[col(0.9 * VE, xMax)] - trace[0];
  const avant = Math.abs(pente1) <= 0.1 * yMax ? 'juste' : pente1 > 0 ? 'monte' : 'descend';
  const hausse = trace[N - 1] - trace[col(VE, xMax)];
  const ecart = coude(trace, xMax) - VE;
  const apres = hausse < -0.1 * yMax ? 'descend' : hausse < 0.2 * yMax ? 'plat' : Math.abs(ecart) <= 0.1 * xMax ? 'juste' : ecart < 0 ? 'tot' : 'tard';
  return [['depart', depart], ['avant', avant], ['apres', apres]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// ---------- titrage potentiométrique : un saut de potentiel entre deux montées lentes ----------
// ref : fonction x → E (V). La place du saut n'est pas jugée : elle dépend de la concentration cherchée.
export function analyserPariPot(trace, { ref, xMax }) {
  const d = trace[0] - ref(0), f = trace[N - 1] - ref(xMax), m = plusForteMontee(trace, xMax, 0.08 * xMax);
  const depart = Math.abs(d) <= 0.15 ? 'juste' : d > 0 ? 'haut' : 'bas';
  const saut = trace[N - 1] < trace[0] - 0.05 ? 'descend' : m.hausse < 0.25 ? 'aucun' : 'juste';
  const fin = Math.abs(f) <= 0.15 ? 'juste' : f > 0 ? 'haut' : 'bas';
  return [['depart', depart], ['saut', saut], ['fin', fin]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// Phrases communes aux titrages pH-métriques d'un acide faible. VE null (concentration inconnue) : la place du saut n'est pas jugée ;
// en direct l'énoncé donne la concentration, on la juge (retoursDirect)
export function retoursPH(trace, { ref, xMax, VE = null }) {
  const fin = String(Math.round(ref(xMax))), TXT = {
    depart: ['Le départ', { juste: 'Avant tout ajout, l’acide n’a pas réagi : le pH est bien inférieur à 7.',
      'pas-acide': 'l’erlenmeyer ne contient que l’acide au départ, le pH est donc bien inférieur à 7.',
      haut: 'le pH de départ est plus bas : la solution est nettement acide.',
      bas: 'le pH de départ est moins bas : il s’agit d’un acide faible, qui réagit peu avec l’eau.' }],
    saut: ['La forme', { juste: 'Le pH change peu pendant un moment, puis il grimpe d’un coup.',
      aucun: 'le pH ne monte pas régulièrement. Il change peu pendant un moment, puis il grimpe d’un coup.',
      descend: 'on verse une base, le pH monte.',
      tot: 'le saut a lieu plus tard : calcule le volume à verser pour atteindre l’équivalence.',
      tard: 'le saut a lieu plus tôt : calcule le volume à verser pour atteindre l’équivalence.' }],
    fin: ['La fin', { juste: 'À la fin, la soude est en excès et la solution est nettement basique.',
      haut: `à la fin, le pH se stabilise vers ${fin}.`, bas: `à la fin, la soude est en excès : le pH monte jusque vers ${fin}.` }],
  };
  return analyserPariPH(trace, { ref, VE, xMax }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT[c.cle][0], txt: TXT[c.cle][1][c.code] }));
}

// ====================================================
//  Critères des paris de BTS : un dessin n'est jamais exact, on juge des traits de la courbe (départ, sens, forme, place d'une cassure),
//  avec de larges marges, sur des valeurs moyennées pour ne pas pénaliser un trait tremblé.
// ====================================================
const val = (t, x, xMax) => { const i = col(x, xMax), a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3); let s = 0; for (let k = a; k <= b; k++) s += t[k]; return s / (b - a + 1); };
const constats = l => l.map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));

// Allure d'une grandeur qui doit diminuer de plus en plus lentement : 'juste' (creusée), 'droite', 'inverse' (bombée), 'monte' (ne diminue pas)
export function allureDecroissante(t, xMax) {
  const debut = val(t, 0, xMax), fin = val(t, xMax, xMax), chute = debut - fin;
  if (chute <= 0 || chute < 0.1 * Math.max(...t)) return 'monte';
  const creux = [0.25, 0.4].map(f => (debut - chute * f - val(t, f * xMax, xMax)) / chute);
  const m = (creux[0] + creux[1]) / 2;
  return m >= 0.1 ? 'juste' : m <= -0.1 ? 'inverse' : 'droite';
}

// Cinétique : concentration d'un réactif limitant en fonction du temps (c0 donnée à l'élève)
export function analyserPariCinetique(t, { c0, xMax }) {
  const d = val(t, 0, xMax) - c0;
  return constats([
    ['depart', Math.abs(d) <= 0.15 * c0 ? 'juste' : d > 0 ? 'haut' : 'bas'],
    ['allure', allureDecroissante(t, xMax)],
    ['fin', val(t, xMax, xMax) <= 0.2 * c0 ? 'juste' : 'haut'],
  ]);
}

// Viscosité d'un fluide rhéofluidifiant en fonction du gradient (la valeur de départ n'est pas connue de l'élève)
export function analyserPariViscosite(t, { xMax, yMax }) {
  return constats([['allure', allureDecroissante(t, xMax)], ['fin', t[N - 1] > 0.01 * yMax ? 'juste' : 'zero']]);
}

// Tension superficielle en fonction de log c (xCMC : abscisse de la CMC, donnée à l'élève ; eau pure = 100)
export function analyserPariTension(t, { xCMC, xMax }) {
  const debut = val(t, 0, xMax), fin = val(t, xMax, xMax);
  // cassure : là où commence le palier (dernier point encore éloigné de la valeur finale). Un dessin en S est ainsi jugé comme une droite suivie d'un palier.
  let i = N - 1; while (i > 0 && Math.abs(val(t, i / (N - 1) * xMax, xMax) - fin) <= 5) i--;
  const cassure = i / (N - 1) * xMax;
  const baisse = debut - val(t, xCMC, xMax);
  const sens = baisse >= 15 ? 'juste' : baisse <= -10 ? 'monte' : 'plat';
  // palier : après la CMC, la courbe ne bouge presque plus
  const variation = val(t, xMax, xMax) - val(t, Math.min(xMax, xCMC + 0.4), xMax);
  const palier = Math.abs(variation) <= 10 ? 'juste' : variation < 0 ? 'descend' : 'remonte';
  // place de la cassure : environ un tiers de décade près (le début du palier précède un peu la CMC sur une courbe arrondie)
  const place = sens !== 'juste' || Math.abs(val(t, cassure, xMax) - debut) < 10 ? 'aucune' : cassure - xCMC >= -0.55 && cassure - xCMC <= 0.35 ? 'juste' : cassure < xCMC ? 'tot' : 'tard';
  return constats([['depart', debut >= 80 ? 'juste' : 'bas'], ['sens', sens], ['place', palier === 'juste' || place === 'aucune' ? place : 'aucune'], ['palier', palier]]);
}

// Traction d'un polymère ductile : contrainte (MPa) en fonction de l'allongement (%)
export function analyserPariTraction(t, { xMax }) {
  const debut = val(t, 0.01 * xMax, xMax), quart = val(t, 0.25 * xMax, xMax), fin = val(t, xMax, xMax);
  const max = Math.max(...t), xDuMax = t.indexOf(max) / (N - 1) * xMax;
  const montee = quart - t[0] >= 20 ? 'juste' : 'lente';
  const apres = max - fin >= 4 && xDuMax <= 0.6 * xMax ? 'juste' : fin - quart > 8 ? 'monte' : 'plat';
  return constats([['depart', t[0] <= 10 && debut <= 30 ? 'juste' : 'haut'], ['montee', montee], ['apres', apres]]);
}

// Titrage conductimétrique d'un acide fort, concentration inconnue : la courbe descend, passe par un minimum, puis remonte.
// La valeur de départ et la place du minimum ne sont pas jugées (elles dépendent de la concentration cherchée).
export function analyserPariConductimetrie(t, { yMax }) {
  const min = Math.min(...t), i = t.indexOf(min), milieu = i > 0.1 * (N - 1) && i < 0.9 * (N - 1);
  const avant = milieu && t[0] - min >= 0.1 * yMax ? 'juste' : t[Math.round(0.3 * (N - 1))] > t[0] + 0.05 * yMax ? 'monte' : 'plat';
  const apres = t[N - 1] - min >= 0.08 * yMax ? 'juste' : t[N - 1] < t[0] - 0.1 * yMax ? 'descend' : 'plat';
  return [['avant', avant], ['apres', apres]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// Thermogramme DSC d'un polymère trempé (endo vers le haut, abscisse 0 à 300 °C) : un saut, un pic vers le bas puis un grand pic vers le haut.
// Les températures ne sont pas jugées (l'élève les découvre) ; on juge la présence, le sens et l'ordre des trois événements.
export function analyserPariDsc(t) {
  const L = t.map((_, i) => val(t, i / (N - 1) * 300, 300)), depart = L[1];
  let p = 0; for (let i = 1; i < N; i++) if (L[i] > L[p]) p = i;                                // sommet
  const apresPic = Math.min(...L.slice(p)), pic = p > 0.45 * N && L[p] - depart >= 2 && L[p] - apresPic >= 1;
  const borne = pic ? p : Math.round(0.75 * N);
  // creux avant le sommet : le point le plus enfoncé entre le niveau qui précède et la remontée qui suit
  let c = 0, fond = 0; for (let i = Math.round(0.15 * N); i < borne; i++) { const f = Math.min(Math.max(...L.slice(0, i + 1)), Math.max(...L.slice(i, borne + 1))) - L[i]; if (f > fond) { fond = f; c = i; } }
  const creux = fond >= 1;
  // un pic vers le haut bien avant la fusion : ça monte puis ça redescend
  let bosse = false; for (let i = 1, haut = depart; i < borne - 8; i++) { haut = Math.max(haut, L[i]); if (haut - depart >= 1.2 && haut - L[i] >= 1) bosse = true; }
  const marche = Math.max(...L.slice(0, creux ? c : Math.round(0.5 * N))) - depart;
  return constats([
    ['saut', (creux ? marche > 2.5 : bosse) ? 'pic' : marche >= 0.4 ? 'juste' : 'aucun'],
    ['cristallisation', creux ? 'juste' : bosse ? 'sens' : 'aucun'],
    ['fusion', pic ? 'juste' : depart - Math.min(...L.slice(Math.round(0.6 * N))) >= 1.2 ? 'sens' : 'aucun'],
  ]);
}

// Test 3ITT (abscisse 0 à 120 s ; gradient fort de 20 à 40 s) : la viscosité chute, puis remonte peu à peu, sans dépasser le départ.
export function analyserPari3itt(t) {
  const m = (a, b) => { let s = 0, n = 0; for (let x = a; x <= b; x++) { s += t[col(x, 120)]; n++; } return s / n; };
  const repos = m(5, 15), fort = m(25, 35), debut = val(t, 44, 120), fin = m(105, 120), gain = fin - fort;
  const chute = fort < 0.6 * repos ? 'juste' : fort > 1.15 * repos ? 'monte' : 'plat';
  const remontee = gain < 0.25 * repos ? 'absente' : debut - fort > 0.65 * gain ? 'immediate' : 'juste';
  return constats([['chute', chute], ['remontee', remontee], ['fin', fin > 1.1 * repos ? 'depasse' : remontee === 'absente' ? 'bas' : 'juste']]);
}
