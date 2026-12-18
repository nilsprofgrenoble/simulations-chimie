// ====================================================
//  Modèle de la simulation 456 « Chaîne de mesure au laboratoire : choisir, adapter, étalonner, détecter une défaillance » (BTS MC, Analyse,
//  chapitre « Mesures et fiabilité »). Référentiel, « Comment choisir et mettre en œuvre une chaîne de mesure ? » (texte exact) :
//  « Déterminer la grandeur d’entrée d’une chaîne de mesure. » ; « À partir d’une documentation, choisir une chaîne de mesure adaptée au cahier
//  des charges. » ; « Adapter les conditions de l’expérience à une chaîne de mesure fournie. » ; « Valider à l’aide des résultats expérimentaux
//  le choix de la chaîne de mesure et des conditions de l’expérience. » ; « Détecter une éventuelle défaillance d’une chaîne de mesure. » ;
//  « Identifier le capteur ou le détecteur sur une chaîne de mesure numérique. » ; « Étalonner une chaîne de mesure à partir d’une procédure donnée. »
//  VALEURS : documentation des trois sondes FICTIVE mais réaliste (ordres de grandeur des notices de sondes Pt100 gainées, thermocouples K fins,
//  thermistances CTN en perle) ; pente théorique d’une électrode de verre à 25 °C : 59,16 mV par unité de pH (ln 10 × RT / F, valeur exacte) ;
//  tampons techniques 4,01 / 7,00 / 10,01 à 25 °C ; critères d’acceptation de l’étalonnage FICTIFS (procédure d’un laboratoire, ordres de grandeur usuels).
//  Hypothèses : réponse du premier ordre (t₉₀ = τ × ln 10) ; erreur d’immersion en exp(−p / λ) (modèle illustratif) ; électrode : E = E₇ − s × (pH − 7).
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const T_AIR = 20;                          // °C, température de la pièce
export const PENTE_TH = 59.16;                    // mV par unité de pH, à 25 °C
export const TAMPONS = [4.01, 7.0, 10.01];
export const CRIT = { pMin: 95, pMax: 102, offMax: 20, ctrl: 0.05 };   // procédure (fictive) : pente en %, |décalage| en mV, écart au tampon de contrôle

// documentation (fictive) : étendue de mesure (°C), résolution de l’afficheur (°C), t₉₀ dans l’eau agitée (s), exactitude (± °C), λ (mm) pour l’immersion
export const SONDES = {
  pt100: { nom: 'Sonde Pt100 gainée inox', court: 'Pt100', min: -50, max: 250, res: 0.1, t90: 25, exact: 0.3, lambda: 10, imm: 60 },
  tck: { nom: 'Thermocouple K à gaine fine', court: 'Thermocouple K', min: -50, max: 1000, res: 1, t90: 2, exact: 1.5, lambda: 3, imm: 20 },
  ctn: { nom: 'Thermistance CTN en perle', court: 'CTN', min: 0, max: 100, res: 0.1, t90: 3, exact: 0.5, lambda: 4, imm: 25 },
};
export const ORDRE_SONDES = ['pt100', 'tck', 'ctn'];

// ---------- réponse d’une sonde de température ----------
export const tauDe = t90 => t90 / Math.LN10;
// température « vue » par l’élément sensible : bain partiellement corrigé par l’immersion p (mm)
export const tSensible = (Tbain, p, lambda) => Tbain - (Tbain - T_AIR) * Math.exp(-Math.max(0, p) / lambda);
// réponse du premier ordre à un échelon de T0 vers Tf
export const reponse = (T0, Tf, t, t90) => Tf + (T0 - Tf) * Math.exp(-Math.max(0, t) / tauDe(t90));
// affichage : décalage éventuel, puis quantification à la résolution ; hors étendue → 'OL'
export function affichage(T, s, decalage = 0) {
  const S = SONDES[s]; const v = T + decalage;
  if (!Number.isFinite(v)) return { txt: '—', val: NaN, hors: true };
  if (v > S.max || v < S.min) return { txt: 'OL', val: NaN, hors: true };
  const q = Math.round(v / S.res) * S.res;
  return { txt: nbf(q, S.res < 1 ? 1 : 0), val: q, hors: false };
}
// sonde complète à l’instant t après avoir plongé (depuis l’air) : panne ∈ aucune | decalage | coupure
export function lectureSonde({ s, Tbain, p, t, panne = 'aucune' }) {
  const S = SONDES[s];
  if (panne === 'coupure') return { txt: 'Err', val: NaN, hors: true, Tvue: NaN };
  const Tf = tSensible(Tbain, p, S.lambda), Tvue = reponse(T_AIR, Tf, t, S.t90);
  return { ...affichage(Tvue, s, panne === 'decalage' ? 2.4 : 0), Tvue };
}
// une sonde convient-elle au cahier des charges ?
export const convient = (s, c) => { const S = SONDES[s]; return S.min <= c.tmin && S.max >= c.tmax && S.res <= c.res + 1e-9 && S.t90 <= c.t90max; };

// ---------- défi « choisir la chaîne » : cahiers des charges qui désignent UNE seule sonde ----------
export const CAHIERS = (() => {
  const L = [];
  const situ = [
    { quoi: 'la température d’un four de calcination', tmin: 20, tmax: 550 }, { quoi: 'la température d’un bain d’huile de silicone', tmin: 20, tmax: 180 },
    { quoi: 'l’échauffement d’une dissolution exothermique', tmin: 15, tmax: 60 }, { quoi: 'la température d’un bain thermostaté', tmin: 20, tmax: 80 },
    { quoi: 'le refroidissement d’un mélange réfrigérant', tmin: -20, tmax: 25 }, { quoi: 'la température d’une réaction dans un réacteur', tmin: 20, tmax: 95 },
  ];
  for (const si of situ) for (const res of [0.1, 1]) for (const t90max of [5, 60]) {
    const c = { ...si, res, t90max }; const ok = ORDRE_SONDES.filter(s => convient(s, c));
    if (ok.length === 1) L.push({ ...c, bonne: ok[0] });
  }
  return L;
})();

// ---------- électrode de verre et pH-mètre ----------
// états de l’électrode : p (pente en % de la théorique), e7 (potentiel à pH 7, mV), tau (s), bruit (mV)
export const ELECTRODES = {
  neuve: { nom: 'électrode neuve', p: 98.6, e7: -6, tau: 2.5, bruit: 0 },
  vieillie: { nom: 'électrode vieillie', p: 89.5, e7: 9, tau: 8, bruit: 0 },
  encrassee: { nom: 'électrode encrassée', p: 96.0, e7: 31, tau: 14, bruit: 0 },
  bulle: { nom: 'bulle d’air dans le bulbe', p: 98.6, e7: -6, tau: 2.5, bruit: 9 },
};
export const ORDRE_ELEC = ['neuve', 'vieillie', 'encrassee', 'bulle'];
export const eElectrode = (el, pH) => el.e7 - PENTE_TH * el.p / 100 * (pH - 7);
// potentiel affiché t secondes après l’immersion, depuis E0 (bruit déterministe si rnd fourni)
export const eAffiche = (el, pH, E0, t, rnd) => { const Ef = eElectrode(el, pH); return Ef + (E0 - Ef) * Math.exp(-Math.max(0, t) / el.tau) + (el.bruit && rnd ? el.bruit * (rnd() - 0.5) * 2 : 0); };
// étalonnage à deux points (tampons 7,00 puis 4,01) : pente (mV par unité de pH), pente en %, décalage (mV à pH 7)
export function etalonner(E7, E4) {
  const s = (E4 - E7) / (7.0 - 4.01);
  return { s, pct: 100 * s / PENTE_TH, off: E7 };
}
export const phMesure = (cal, E) => (cal && cal.s > 0 ? 7 + (cal.off - E) / cal.s : NaN);
export const verdictEtal = cal => {
  const okP = cal.pct >= CRIT.pMin && cal.pct <= CRIT.pMax, okO = Math.abs(cal.off) <= CRIT.offMax;
  return { okP, okO, ok: okP && okO, cle: okP && okO ? 'accepter' : !okP && !okO ? 'deux' : !okP ? 'pente' : 'decalage' };
};

// ---------- défi « accepter ou refuser un étalonnage » : valeurs loin des seuils ----------
export const hasard = (g = Date.now() % 2147483647) => { let s = g || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
export function tirageEtal(r) {
  for (let k = 0; k < 200; k++) {
    const cas = ['accepter', 'pente', 'decalage', 'deux'][Math.floor(r() * 4)];
    const p = cas === 'accepter' || cas === 'decalage' ? 96 + 5 * r() : 84 + 9 * r();
    const offA = 2 + 14 * r(), offR = 26 + 14 * r(), sg = r() < 0.5 ? -1 : 1;
    const e7 = Math.round(sg * (cas === 'accepter' || cas === 'pente' ? offA : offR));
    const e4 = Math.round(e7 + PENTE_TH * p / 100 * 2.99);
    const cal = etalonner(e7, e4), v = verdictEtal(cal);
    const loin = Math.min(Math.abs(cal.pct - CRIT.pMin), Math.abs(cal.pct - CRIT.pMax)) > 0.8 && Math.abs(Math.abs(cal.off) - CRIT.offMax) > 4;
    if (v.cle === cas && loin) return { e7, e4, cal, cle: cas };
  }
  return { e7: -5, e4: 166, cal: etalonner(-5, 166), cle: 'accepter' };
}
export function tirageCahier(r) { return CAHIERS[Math.floor(r() * CAHIERS.length)]; }
