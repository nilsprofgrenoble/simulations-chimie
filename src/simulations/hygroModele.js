// Modèle (hygroModele.js) de la simulation 373 « Étalonner un capteur : courbe d'étalonnage et gamme adaptée » (première STL, SPCL, Instrumentation : instruments de mesure).
// Un capteur d'humidité à sortie en tension (grandeur d'entrée : humidité relative HR en %, grandeur de sortie : tension U en V) est étalonné avec des étalons
// d'humidité : des bocaux fermés contenant une solution saturée d'un sel, au-dessus de laquelle l'air prend une humidité relative connue (valeurs de référence
// à 25 °C, L. Greenspan, J. Res. NBS 81A, 1977). On trace la courbe d'étalonnage U = f(HR), on la modélise par une droite sur la gamme des étalons,
// puis on lit HR = (U − b) / a. Au-delà d'environ 76 %, la réponse du capteur s'incurve (écart d'environ 4 % HR à 97 %, choix de la simulation) : un modèle affine ajusté sur 11 à 75 % ne vaut plus.
export const NB = ' ', nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- capteur ----------
export const A0 = 0.031, B0 = 0.80, H_COUDE = 76, K_COUDE = 0.0003;   // pente et ordonnée du capteur proches de la droite typique d'un capteur capacitif du commerce (≈ 31 mV/% et 0,8 V sous 5 V)
export const tension = hr => B0 + A0 * hr - K_COUDE * Math.max(0, hr - H_COUDE) ** 2;
export const arr3 = v => Math.round(v * 1000 + 1e-9) / 1000;
// petite erreur reproductible pour une humidité quelconque (± 8 mV au plus)
export const bruitHR = hr => 0.008 * Math.sin(hr * 0.91) * Math.cos(hr * 0.23);

// ---------- étalons : solutions saturées à 25 °C (valeurs de référence de l'humidité relative de l'air au-dessus) ----------
// bruit : écart reproductible de la tension lue (dispersion du capteur, équilibre imparfait, température), en V
export const SELS = [
  { id: 'licl', f: 'LiCl', nom: 'chlorure de lithium', hr: 11.3, bruit: 0.010 },
  { id: 'mgcl2', f: 'MgCl₂', nom: 'chlorure de magnésium', hr: 32.8, bruit: -0.008 },
  { id: 'k2co3', f: 'K₂CO₃', nom: 'carbonate de potassium', hr: 43.2, bruit: 0.005 },
  { id: 'mgno3', f: 'Mg(NO₃)₂', nom: 'nitrate de magnésium', hr: 52.9, bruit: 0.006 },
  { id: 'nacl', f: 'NaCl', nom: 'chlorure de sodium', hr: 75.3, bruit: -0.009 },
  { id: 'kcl', f: 'KCl', nom: 'chlorure de potassium', hr: 84.3, bruit: 0.004 },
  { id: 'k2so4', f: 'K₂SO₄', nom: 'sulfate de potassium', hr: 97.3, bruit: -0.006 },
];
export const sel = id => SELS.find(s => s.id === id);
export const mesureSel = s => arr3(tension(s.hr) + s.bruit);
export const mesureHR = hr => arr3(tension(hr) + bruitHR(hr));

// ---------- modèle affine ----------
export function droite(points) {   // points {x: HR, y: U}
  const n = points.length; if (n < 2) return null;
  const mx = points.reduce((s, q) => s + q.x, 0) / n, my = points.reduce((s, q) => s + q.y, 0) / n;
  let sxy = 0, sxx = 0; for (const q of points) { sxy += (q.x - mx) * (q.y - my); sxx += (q.x - mx) ** 2; }
  if (sxx < 1e-12) return null;
  const a = sxy / sxx; return { a, b: my - a * mx };
}
// coefficients tels que le logiciel les affiche (a à 3 chiffres significatifs, b au millième) : tous les calculs de l'élève partent de ces valeurs
export const arrondiModele = m => (m ? { a: Number(m.a.toPrecision(3)), b: arr3(m.b) } : null);
export const modeleDe = ids => arrondiModele(droite(ids.map(id => { const s = sel(id); return { x: s.hr, y: mesureSel(s) }; })));
export const hrDeU = (m, u) => (u - m.b) / m.a;
export const gammeDe = ids => { const h = ids.map(id => sel(id).hr); return h.length ? [Math.min(...h), Math.max(...h)] : null; };
export const dansGamme = (g, hr) => !!g && hr >= g[0] - 1e-9 && hr <= g[1] + 1e-9;
export const uHR = (uU, a) => uU / Math.abs(a);

// ---------- valeurs du parcours ----------
export const ETALONS_1 = ['licl', 'mgcl2', 'mgno3', 'nacl'];          // gamme 11,3 à 75,3 %
export const ETALONS_2 = ['nacl', 'kcl', 'k2so4'];                     // gamme 75,3 à 97,3 % (modèle local)
export const M1 = modeleDe(ETALONS_1);                                 // U = 0,0308 × HR + 0,809
export const M2 = modeleDe(ETALONS_2);                                 // U = 0,0247 × HR + 1,284
export const U_SALLE = 2.05, U_HUMIDE = 3.60, U_U = 0.006;
export const ecarts = (m, ids) => ids.map(id => { const s = sel(id), hc = hrDeU(m, mesureSel(s)); return { id, ref: s.hr, calc: hc, er: Math.abs(s.hr - hc) }; });
export const equation = m => `U = ${nbf(m.a, 4)} × HR + ${nbf(m.b, 3)}`;

// ---------- défis ----------
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
export const lireNb = s => { const t = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-').replace(/[×x]10\^?/i, 'e'); return t === '' ? NaN : Number(t); };
export const accepteRel = (x, vrai, tol) => isFinite(x) && Math.abs(x - vrai) <= Math.abs(vrai) * tol + 1e-12;
// Défi 1 : modèle donné par le tableur, gamme des étalons, tension mesurée : HR, u(HR) et fiabilité (mesure dans la gamme ou non)
export function tirageDefiMesure(rnd = Math.random) {
  for (;;) {
    const a = tire([0.0250, 0.0275, 0.0300, 0.0320, 0.0350], rnd), b = tire([0.600, 0.700, 0.750, 0.800, 0.900], rnd);
    const i0 = Math.floor(rnd() * 3), i1 = i0 + 2 + Math.floor(rnd() * 3);
    if (i1 >= SELS.length) continue;
    const g = [SELS[i0].hr, SELS[i1].hr];
    const dedans = rnd() < 0.5;
    const hr = dedans ? g[0] + 3 + rnd() * (g[1] - g[0] - 6) : (g[1] < 90 && rnd() < 0.7 ? g[1] + 5 + rnd() * (95 - g[1] - 5) : Math.max(5, g[0] - 5 - rnd() * 10));
    if (hr < 3 || hr > 98 || (!dedans && hr >= g[0] && hr <= g[1])) continue;
    const u = arr3(a * hr + b), uU = tire([0.005, 0.006, 0.010], rnd);
    const hrc = (u - b) / a;
    return { a, b, g, ids: SELS.slice(i0, i1 + 1).map(s => s.id), u, uU, hr: hrc, uhr: uU / a, fiable: dansGamme(g, hrc), rep: { hr: '', uhr: '', fiable: null } };
  }
}
export const TOL_DEFI = { hr: 0.02, uhr: 0.06 };
export function diagDefiMesure(d, cle) {
  if (cle === 'fiable') {
    if (d.rep.fiable == null) return { ok: false, msg: 'Répondez : le résultat est-il fiable ?' };
    if (d.rep.fiable === d.fiable) return { ok: true };
    return { ok: false, msg: d.fiable ? `La valeur trouvée est entre ${nbf(d.g[0], 1)} % et ${nbf(d.g[1], 1)} %, la gamme des étalons : le modèle s’applique.` : `La valeur trouvée est en dehors de la gamme des étalons (${nbf(d.g[0], 1)} % à ${nbf(d.g[1], 1)} %) : le modèle est prolongé sans preuve, le résultat n’est pas fiable.` };
  }
  const x = lireNb(d.rep[cle]);
  if (!isFinite(x)) return { ok: false, msg: 'Entrez un nombre (virgule ou point acceptés).' };
  const vrai = d[cle];
  if (accepteRel(x, vrai, TOL_DEFI[cle])) return { ok: true };
  const pres = v => accepteRel(x, v, 0.02);
  if (cle === 'hr') {
    if (pres(d.u / d.a)) return { ok: false, msg: 'Vous avez fait frac(U|a) en oubliant l’ordonnée à l’origine : HR = frac(U − b|a).' };
    if (pres((d.u + d.b) / d.a)) return { ok: false, msg: 'Erreur de signe : U = a × HR + b donne HR = frac(U − b|a) (on retranche b).' };
    if (pres(d.a * d.u + d.b)) return { ok: false, msg: 'Vous avez appliqué la relation dans le mauvais sens : on connaît U, on cherche HR = frac(U − b|a).' };
    return { ok: false, msg: `Isolez HR : HR = frac(U − b|a) = frac(${nbf(d.u, 3)} − ${nbf(d.b, 3)}|${nbf(d.a, 4)}).` };
  }
  if (pres(d.uU * d.a)) return { ok: false, msg: 'Vous avez multiplié u(U) par la sensibilité a : il faut diviser, u(HR) = frac(u(U)|a).' };
  return { ok: false, msg: 'u(HR) = frac(u(U)|a), avec u(U) en V et a en V/% : le résultat est en %.' };
}
// Défi 2 : choisir les étalons pour une plage d'humidité à mesurer (au moins 3 étalons, le plus petit sous la plage, le plus grand au-dessus)
const PLAGES = [[20, 45], [35, 60], [40, 70], [60, 90], [15, 50], [50, 80], [70, 95], [25, 75]];
export function tirageDefiGamme(rnd = Math.random) { const [lo, hi] = tire(PLAGES, rnd); return { lo, hi, choix: [] }; }
export function diagDefiGamme(d) {
  const ch = SELS.filter(s => d.choix.includes(s.id));
  if (ch.length < 3) return { ok: false, msg: `Choisissez au moins 3 étalons : avec 2 points, on ne peut pas vérifier que la caractéristique est bien une droite.` };
  const g = [Math.min(...ch.map(s => s.hr)), Math.max(...ch.map(s => s.hr))];
  if (g[0] > d.lo + 1e-9) return { ok: false, msg: `Votre plus petit étalon (${nbf(g[0], 1)} %) est au-dessus de ${d.lo} % : le bas de la plage à mesurer serait hors de la gamme d’étalonnage.` };
  if (g[1] < d.hi - 1e-9) return { ok: false, msg: `Votre plus grand étalon (${nbf(g[1], 1)} %) est sous ${d.hi} % : le haut de la plage à mesurer serait hors de la gamme d’étalonnage.` };
  return { ok: true, msg: `✓ Correct : vos ${ch.length} étalons vont de ${nbf(g[0], 1)} % à ${nbf(g[1], 1)} % et encadrent la plage de ${d.lo} à ${d.hi} %.` };
}
export const bonsEtalons = d => SELS.filter(s => s.hr <= d.lo).slice(-1).concat(SELS.filter(s => s.hr > d.lo && s.hr < d.hi), SELS.filter(s => s.hr >= d.hi).slice(0, 1));
export const clampHR = v => clamp(v, 0, 100);
