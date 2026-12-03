// Modèle de la simulation 364 « Quel procédé choisir ? » (1re STL, SPCL, Chimie et développement durable : recyclage, principes de la chimie verte, impacts).
// Capacité visée (jamais affichée) : appliquer les principes de la chimie verte pour choisir parmi différents procédés (recyclage d’un solvant, méthode d’analyse),
// en comparant les impacts environnemental, économique et social.
// Hypothèses (annoncées dans la simulation) : ordres de grandeur pédagogiques, prix fictifs ; contaminants non combustibles ; trois impacts gardés séparés (pas de note globale).

// ---------- Dossier 1 : un solvant usagé (acétate d’éthyle) ----------
export const SOLV = { nom: 'acétate d’éthyle', f: 'C₄H₈O₂', M: 88 };
export const CO2_COMB = 4 * 44 / 88;        // kg de CO₂ par kg de solvant brûlé (4 C par molécule) = 2,0
export const PCI = 23;                       // MJ libérés par kg brûlé (ordre de grandeur)
export const C_LIQ = 1.9e-3, DT = 57, L_VAP = 0.40, FACT = 3;   // MJ/(kg·K), K (20 → 77 °C), MJ/kg, facteur d’appareil (pertes, reflux)
export const E_CHAUFFE = C_LIQ * DT, E_DIST_MJ = (C_LIQ * DT + L_VAP) * FACT;   // MJ par kg distillé
export const E_DIST_KWH = E_DIST_MJ / 3.6;
export const CO2_ELEC = 0.06, PRIX_ELEC = 0.20;   // kg CO₂/kWh, €/kWh
export const CO2_FAB = 2.0;                  // kg CO₂ pour fabriquer 1 kg de solvant neuf (valeur pédagogique)
export const CO2_GAZ = 0.056;                // kg CO₂ par MJ de gaz naturel remplacé
export const RECUP = 0.90, X_MAX = 30;       // fraction du solvant pur récupérée ; contamination maximale admise pour régénérer (%)
export const F_DIST = 300, COUT_ELIM = 0.60, COUT_VALO = 0.30;   // €/an (appareil amorti), €/kg éliminé, €/kg valorisé
export const H_DIST = 0.2, H_COND = 0.02;   // heures de manipulation par kg (distillation sur place ; conditionnement pour l’enlèvement)

export const VOIES = [
  { id: 'regen', nom: 'Régénérer sur place', court: 'Régénérer', sous: 'distiller, puis réutiliser' },
  { id: 'valo', nom: 'Valoriser l’énergie', court: 'Valoriser', sous: 'brûler, récupérer la chaleur' },
  { id: 'elim', nom: 'Éliminer', court: 'Éliminer', sous: 'incinérer, sans récupérer' },
];
export const nomV = id => VOIES.find(v => v.id === id).nom;
export const M_OPT = [50, 100, 200, 400], X_OPT = [2, 5, 10, 20, 30, 40], P_OPT = [1, 2, 4];

// Une voie pour { m (kg/an), x (% de contaminants), p (€/kg de solvant neuf) }.
export function voie(id, { m, x, p }) {
  const pur = m * (1 - x / 100);
  if (id === 'regen') {
    if (x > X_MAX) return { id, possible: false };
    const R = RECUP * pur, achat = m - R, culotSolv = pur - R, kwh = E_DIST_KWH * m;
    return { id, possible: true, R, achat, kwh, Q: 0,
      co2: CO2_FAB * achat + CO2_COMB * culotSolv + CO2_ELEC * kwh,
      cout: achat * p + F_DIST + PRIX_ELEC * kwh + COUT_ELIM * achat,
      dechets: achat, heures: H_DIST * m, risque: 2 };
  }
  if (id === 'valo') {
    const Q = PCI * pur;
    return { id, possible: true, R: 0, achat: m, kwh: 0, Q, co2: CO2_FAB * m + CO2_COMB * pur - CO2_GAZ * Q, cout: m * p + COUT_VALO * m, dechets: 0, heures: H_COND * m, risque: 0 };
  }
  return { id, possible: true, R: 0, achat: m, kwh: 0, Q: 0, co2: CO2_FAB * m + CO2_COMB * pur, cout: m * p + COUT_ELIM * m, dechets: m, heures: H_COND * m, risque: 0 };
}
export const toutes = c => VOIES.map(v => voie(v.id, c));
export const RISQUE = ['faible', 'moyen', 'élevé'];

// ---------- Dossier 2 : une méthode d’analyse ----------
export const SEM = 36;   // semaines de travail par an
export const METHODES = [
  { id: 'titr', nom: 'Titrage colorimétrique', court: 'Titrage', sous: 'burette et indicateur coloré' },
  { id: 'spec', nom: 'Spectrophotométrie', court: 'Spectrophotométrie', sous: 'appareil et gamme d’étalonnage' },
];
export const nomM = id => METHODES.find(v => v.id === id).nom;
export const N_OPT = [2, 5, 10, 20, 40, 60, 100];
export const TITR = { cout: 0.40, dech: 0.050, min: 10 };                  // par échantillon : €, L de déchets, minutes
export const SPEC = { cout: 0.10, dech: 0.005, min: 3, F: 400, gCout: 1, gDech: 0.050, gMin: 20 };   // par échantillon ; appareil amorti (€/an) ; gamme hebdomadaire
export function methode(id, N) {
  if (id === 'titr') return { id, cout: SEM * N * TITR.cout, dechets: SEM * N * TITR.dech, heures: SEM * N * TITR.min / 60 };
  return { id, cout: SPEC.F + SEM * (SPEC.gCout + N * SPEC.cout), dechets: SEM * (SPEC.gDech + N * SPEC.dech), heures: SEM * (SPEC.gMin + N * SPEC.min) / 60 };
}
export const toutesM = N => METHODES.map(v => methode(v.id, N));

// ---------- meilleur choix selon la priorité ----------
export const PRIOS = { env: 'l’environnement', cout: 'le coût', soc: 'les conditions de travail et la sécurité' };
export function meilleure(dossier, c, prio) {
  const L = dossier === 1 ? toutes(c).filter(v => v.possible) : toutesM(c.N);
  const cle = v => dossier === 1
    ? (prio === 'env' ? [v.co2] : prio === 'cout' ? [v.cout] : [v.risque, v.heures, v.co2])
    : (prio === 'env' ? [v.dechets] : prio === 'cout' ? [v.cout] : [v.heures]);
  const cmp = (a, b) => { const A = cle(a), B = cle(b); for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > 1e-9) return A[i] - B[i]; return 0; };
  return [...L].sort(cmp)[0].id;
}
// écart relatif entre les deux premiers (pour éviter les quasi-égalités dans les défis)
export function ecart(dossier, c, prio) {
  const L = dossier === 1 ? toutes(c).filter(v => v.possible) : toutesM(c.N);
  const k = prio === 'env' ? (dossier === 1 ? 'co2' : 'dechets') : prio === 'cout' ? 'cout' : null;
  if (!k) return 1;
  const v = L.map(x => x[k]).sort((a, b) => a - b);
  return v.length < 2 ? 1 : (v[1] - v[0]) / Math.max(Math.abs(v[1]), 1);
}

// ---------- principes de la chimie verte utilisés ----------
export const PRINCIPES = [
  { n: 1, nom: 'Prévenir les déchets plutôt que les traiter' },
  { n: 5, nom: 'Utiliser moins de solvants et d’auxiliaires, et des solvants plus sûrs' },
  { n: 6, nom: 'Réduire la dépense d’énergie' },
  { n: 12, nom: 'Prévenir les accidents (incendie, explosion, fuite)' },
];
export const nomPr = n => PRINCIPES.find(x => x.n === n).nom;
export const DECISIONS = [
  ['Distiller le solvant usagé pour le réutiliser, au lieu d’en acheter du neuf et de jeter l’ancien.', 1],
  ['Préparer seulement le volume de solution nécessaire à la séance.', 1],
  ['Choisir une méthode d’analyse qui produit dix fois moins de déchets par échantillon.', 1],
  ['Remplacer le dichlorométhane d’une extraction par un solvant moins toxique.', 5],
  ['Faire une chromatographie sur une plaque plus petite, qui demande moins d’éluant.', 5],
  ['Utiliser l’eau comme solvant quand la réaction le permet.', 5],
  ['Mener une réaction à température ambiante plutôt qu’au reflux, quand c’est possible.', 6],
  ['Calorifuger la colonne de distillation pour qu’elle consomme moins d’électricité.', 6],
  ['Confier la distillation d’un solvant inflammable à une entreprise équipée, plutôt que de la faire sur une paillasse.', 12],
  ['Stocker au laboratoire le plus petit volume possible de solvant inflammable.', 12],
];

// ---------- tirages des défis ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
export const melange = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export function tirageConseil() {
  for (let k = 0; k < 200; k++) {
    const dossier = pick([1, 1, 2]), prio = pick(['env', 'cout', 'soc']);
    const c = dossier === 1 ? { m: pick(M_OPT), x: pick(X_OPT), p: pick(P_OPT) } : { N: pick(N_OPT) };
    if (ecart(dossier, c, prio) < 0.08) continue;
    return { dossier, c, prio, bonne: meilleure(dossier, c, prio) };
  }
  return { dossier: 1, c: { m: 400, x: 5, p: 2 }, prio: 'env', bonne: 'regen' };
}
const nf = v => Math.round(v).toLocaleString('fr-FR');
export function raisonConseil(d) {
  if (d.dossier === 2) {
    const L = toutesM(d.c.N), b = L.find(v => v.id === d.bonne), a = L.find(v => v.id !== d.bonne);
    const k = d.prio === 'env' ? ['dechets', 'L de déchets'] : d.prio === 'cout' ? ['cout', '€'] : ['heures', 'h de manipulation'];
    return `${nomM(d.bonne)} : ${nf(b[k[0]])} ${k[1]} par an, contre ${nf(a[k[0]])} ${k[1]} pour « ${nomM(a.id).toLowerCase()} ».`;
  }
  const L = toutes(d.c), b = L.find(v => v.id === d.bonne);
  const imp = d.c.x > X_MAX ? ` La régénération est impossible : au-delà de ${X_MAX} % de contaminants, le distillat n’est plus assez pur.` : '';
  if (d.prio === 'soc') return `${nomV(d.bonne)} : aucune distillation de solvant inflammable sur place (risque d’incendie ${RISQUE[b.risque]}, ${nf(b.heures)} h de manipulation par an), et moins de CO₂ que l’élimination simple.${imp}`;
  const k = d.prio === 'env' ? ['co2', 'kg de CO₂'] : ['cout', '€'];
  const autres = L.filter(v => v.possible && v.id !== d.bonne).map(v => `${nf(v[k[0]])} ${k[1]} pour « ${VOIES.find(x => x.id === v.id).court.toLowerCase()} »`);
  return `${nomV(d.bonne)} : ${nf(b[k[0]])} ${k[1]} par an, contre ${autres.join(' et ')}.${imp}`;
}
export function diagConseil(d, rep) {
  const ok = rep === d.bonne;
  return { ok, msg: (ok ? 'Oui. ' : 'Non. ') + raisonConseil(d) };
}
export function tiragePrincipe() { const [texte, n] = pick(DECISIONS); return { texte, bonne: n, options: PRINCIPES.map(x => x.n) }; }
export const diagPrincipe = (d, rep) => ({ ok: rep === d.bonne, msg: `${rep === d.bonne ? 'Oui' : 'Non'} : cette décision applique le principe ${d.bonne}, « ${nomPr(d.bonne).toLowerCase()} ».` });
