// Modèle de la simulation 492 « L’enceinte chauffée du labo : modèle et mesure » (régulation TOR de température, sur le principe du 435).
// Bilan thermique d'une enceinte à température homogène :
//     dT/dt = H · u(t − retard) − (T − Ta) / tau
//   H : vitesse de chauffe de la lampe seule (°C/s) ; tau : constante de temps des pertes vers la pièce (s) ;
//   Ta : température de la pièce (°C) ; u : 1 lampe allumée, 0 éteinte ;
//   retard : temps entre l'ordre de la carte et la réaction du capteur (lampe, air, inertie de la thermistance).
// Le modèle applique le programme de la carte (RegulTemp_A : un seuil ; RegulTemp_B : deux seuils). Testé : regulTempModele.test.mjs.

export const DT = 0.5;              // pas de calcul (s)
export const PAS_MES = 2;           // la carte mesure toutes les 2 s (delay(2000) des programmes)
export const RETARD_MAX = 90;

export function colonnes(titres) {
  const n = String(titres || '').split(/[;\t]/).map(s => s.trim()), c = re => n.findIndex(x => re.test(x));
  return { t: c(/^(t|temps)\s*(\(|$)/i), T: c(/^(T|temp[ée]rature)\s*(\(|$)/), u: c(/chauffage|lampe|relais/i), bas: c(/seuil\s*bas/i), haut: c(/seuil\s*haut/i), consigne: c(/consigne/i) };
}
// un essai → { t, T, u, bas, haut } ; un seul seuil : bas = haut = consigne ; état du chauffage absent : déduit des seuils
export function serieDepuis(essai, col) {
  const t = [], T = [], u = [];
  let bas = NaN, haut = NaN, etat = NaN;
  for (const l of essai.lignes || []) {
    const v = Array.isArray(l) ? l : l.v;
    if (!v) continue;
    const tt = v[col.t], x = v[col.T];
    if (!Number.isFinite(tt) || !Number.isFinite(x) || (t.length && tt < t[t.length - 1])) continue;
    if (col.consigne >= 0 && Number.isFinite(v[col.consigne])) bas = haut = v[col.consigne];
    if (col.bas >= 0 && Number.isFinite(v[col.bas])) bas = v[col.bas];
    if (col.haut >= 0 && Number.isFinite(v[col.haut])) haut = v[col.haut];
    if (col.u >= 0) etat = v[col.u] ? 1 : 0; else if (x < bas) etat = 1; else if (x > haut) etat = 0;
    t.push(tt); T.push(x); u.push(etat);
  }
  return { t, T, u, bas, haut };
}
// instants (indices) où la lampe s'allume : un cycle par allumage
export const allumages = s => s.t.map((_, i) => i).filter(i => i && s.u[i] === 1 && s.u[i - 1] === 0);

// Simulation autonome à partir de l'allumage : température T0, lampe qui vient d'être commandée (elle était éteinte avant).
export function simuler({ H, tau, Ta, retard }, { T0, duree, bas, haut }) {
  const t = [], T = [], u = [];
  const nMes = Math.round(PAS_MES / DT), nRet = Math.round(retard / DT), file = Array(nRet).fill(0);
  let x = T0, uc = 1;
  for (let i = 0; i <= Math.round(duree / DT); i++) {
    // deux seuils : bascule dès que le seuil est atteint ; un seul seuil : décision à chaque mesure, comme la carte
    if (bas < haut) { if (x <= bas) uc = 1; if (x >= haut) uc = 0; } else if (i % nMes === 0) uc = x < bas ? 1 : 0;
    t.push(i * DT); T.push(x); u.push(uc);
    let applique = uc;
    if (nRet) { file.push(uc); applique = file.shift(); }
    x += DT * (H * applique - (x - Ta) / tau);
  }
  return { t, T, u };
}
export const valeurA = (sim, tt) => {
  const i = Math.floor(tt / DT), n = sim.t.length;
  if (i < 0 || i >= n) return NaN;
  return i === n - 1 ? sim.T[i] : sim.T[i] + (tt / DT - i) * (sim.T[i + 1] - sim.T[i]);
};
export function ecartMoyen(p, serie, i0, fin, bas = serie.bas, haut = serie.haut) {
  const t0 = serie.t[i0], sim = simuler(p, { T0: serie.T[i0], duree: fin - t0, bas, haut });
  let s = 0, n = 0;
  for (let i = i0; i < serie.t.length && serie.t[i] <= fin; i++) { const v = valeurA(sim, serie.t[i] - t0); if (Number.isFinite(v)) { s += (v - serie.T[i]) ** 2; n++; } }
  return n ? Math.sqrt(s / n) : Infinity;
}

// Première estimation : pour chaque retard, H et 1/tau par moindres carrés sur la pente mesurée et l'état réel de la lampe.
function estimer(serie, Ta) {
  const { t, T, u } = serie;
  const uA = x => { let lo = 0, hi = t.length - 1; if (x < t[0]) return 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (t[m] <= x) lo = m; else hi = m - 1; } return u[lo] === 1 ? 1 : 0; };
  let mieux = null;
  for (let retard = 0; retard <= RETARD_MAX; retard += 1) {
    let a = 0, b = 0, c = 0, d = 0, e = 0; const pts = [];
    for (let i = 2; i < t.length - 2; i++) {
      const dt = t[i + 2] - t[i - 2]; if (!(dt > 0)) continue;
      const y = (T[i + 2] - T[i - 2]) / dt, x1 = [-2, -1, 0, 1, 2].reduce((s, k) => s + uA(t[i + k] - retard), 0) / 5, x2 = -(T[i] - Ta);
      a += x1 * x1; b += x1 * x2; c += x2 * x2; d += x1 * y; e += x2 * y; pts.push([x1, x2, y]);
    }
    const det = a * c - b * b; if (!(det > 1e-12)) continue;
    const H = (d * c - b * e) / det, k = (a * e - b * d) / det;
    if (!(H > 0) || !(k > 0)) continue;
    const s = pts.reduce((q, [x1, x2, y]) => q + (y - H * x1 - k * x2) ** 2, 0);
    if (!mieux || s < mieux.s) mieux = { s, H, tau: 1 / k, retard };
  }
  return mieux;
}

// Ce que l'élève lit sur sa courbe : vitesse de montée (lampe allumée) et de descente (éteinte), en °C/min, au milieu des seuils.
export const versModele = ({ vm, vd, retard, Ta }, bas, haut) => ({ H: (vm + vd) / 60, tau: Math.max(1, (bas + haut) / 2 - Ta) * 60 / vd, retard, Ta });
export const versReglages = ({ H, tau, retard, Ta }, bas, haut) => { const vd = ((bas + haut) / 2 - Ta) / tau * 60; return { vm: H * 60 - vd, vd, retard, Ta }; };

// Ajustement : les réglages non bloqués sont cherchés pour que la courbe autonome du modèle suive la mesure sur [départ ; fin].
// depart : réglages { vm, vd, retard, Ta } ; bloque : { vm, vd, retard, Ta } (true : ne pas modifier). null si les mesures ne suffisent pas.
export function ajuster(serie, i0, fin, depart, bloque = {}) {
  if (allumages(serie).length < 1 || serie.t.length < 20 || !serie.u.includes(0)) return null;
  const { bas, haut } = serie, est = estimer(serie, depart.Ta), lu = est ? versReglages(est, bas, haut) : depart;
  let p = {};
  for (const k of ['vm', 'vd', 'retard', 'Ta']) p[k] = bloque[k] ? depart[k] : lu[k] > 0 || k === 'retard' ? lu[k] : depart[k];
  const cout = q => ecartMoyen(versModele(q, bas, haut), serie, i0, fin);
  let s = cout(p);
  const essayer = q => { const v = cout(q); if (v < s) { p = q; s = v; return true; } return false; };
  const libres = ['vm', 'vd', 'retard', 'Ta'].filter(k => !bloque[k]);
  const pas = { vm: 0.2, vd: 0.2, retard: 6, Ta: 2 };
  for (let tour = 0; tour < 80 && libres.length; tour++) {
    let mieux = false;
    for (const k of libres) for (const sens of [1, -1]) {
      const q = { ...p };
      if (k === 'retard') q.retard = Math.max(0, Math.min(RETARD_MAX, p.retard + sens * pas.retard));
      else if (k === 'Ta') q.Ta = Math.max(5, Math.min(bas - 1, p.Ta + sens * pas.Ta));
      else q[k] = p[k] * (1 + sens * pas[k]);
      if (essayer(q)) { mieux = true; break; }
    }
    // réglages liés (ils se compensent sur la durée d'un cycle) : on les essaie aussi ensemble
    const lies = [];
    for (const sens of [1, -1]) {
      if (!bloque.vm && !bloque.vd) lies.push({ vm: p.vm * (1 + sens * pas.vm), vd: p.vd * (1 + sens * pas.vd) }, { vm: p.vm * (1 + sens * pas.vm), vd: p.vd / (1 + sens * pas.vd) });
      if (!bloque.retard) for (const k of ['vm', 'vd']) if (!bloque[k]) for (const f of [1 + pas[k], 1 / (1 + pas[k])]) lies.push({ [k]: p[k] * f, retard: Math.max(0, Math.min(RETARD_MAX, p.retard + sens * pas.retard)) });
    }
    for (const q of lies) if (essayer({ ...p, ...q })) mieux = true;
    if (!mieux) { pas.vm /= 2; pas.vd /= 2; pas.retard = Math.max(0.5, pas.retard / 2); pas.Ta /= 2; if (pas.vm < 0.004) break; }
  }
  return { ...p, ecart: s };
}

// ── exemple : enceinte simulée avec une inertie de thermistance (le modèle ci-dessus ne la connaît que comme un retard) ──
export const TITRES_DEMO = 't (s);Seuil bas (°C);Seuil haut (°C);T (°C);Chauffage (0/1)';
export function essaisDemo() {
  const C = 500, R = 1.2, P = 25, Ta = 20, tauC = 10, bas = 32, haut = 35, lignes = [];
  let T = 30, Tc = 30, ch = 1;
  for (let t = 0; t <= 900; t += PAS_MES) {
    const bruit = 0.06 * Math.sin(t * 12.9898);
    const Tm = Math.round((Tc + bruit) * 100) / 100;
    if (Tm < bas) ch = 1; if (Tm > haut) ch = 0;
    lignes.push([t, bas, haut, Tm, ch]);
    for (let k = 0; k < 20; k++) { T += (P * ch - (T - Ta) / R) / C * 0.1; Tc += (T - Tc) / tauC * 0.1; }
  }
  return [{ nom: 'Exemple', lignes }];
}
