// Modèle de la simulation 365 « Extraire une espèce : quel solvant ? » (1re STL, SPCL).
// Capacités visées (jamais affichées) : justifier le choix d'un solvant pour extraire une espèce chimique d'un mélange, à l'aide de données tabulées ;
// réaliser une extraction par solvant et un séchage.
// Valeurs : ordres de grandeur pédagogiques (20 °C), à lire comme des données tabulées simplifiées.

export const V_EAU = 100;        // mL de solution aqueuse à traiter
export const V_SOLV = 30;        // mL de solvant d'extraction disponibles au total
export const SEUIL_K = 3;        // « nettement plus soluble » : rapport des solubilités au moins égal à 3

// Solvants candidats. d : densité (eau = 1) ; teb : température d'ébullition (°C) ; miscible : avec l'eau.
// pictos : pictogrammes SGH de l'étiquette ; interdit : usage écarté au lycée (toxique, cancérogène suspecté, détruit la couche d'ozone).
export const SOLVANTS = {
  ethanol:         { id: 'ethanol', art: 'l’', nom: 'éthanol', formule: 'C₂H₆O', d: 0.79, teb: 78, miscible: true, pictos: ['GHS02', 'GHS07'], note: 'inflammable' },
  acetone:         { id: 'acetone', art: 'l’', nom: 'acétone', formule: 'C₃H₆O', d: 0.79, teb: 56, miscible: true, pictos: ['GHS02', 'GHS07'], note: 'très inflammable' },
  cyclohexane:     { id: 'cyclohexane', art: 'le ', nom: 'cyclohexane', formule: 'C₆H₁₂', d: 0.78, teb: 81, miscible: false, pictos: ['GHS02', 'GHS08', 'GHS07', 'GHS09'], note: 'inflammable, nocif pour l’environnement' },
  dichloromethane: { id: 'dichloromethane', art: 'le ', nom: 'dichlorométhane', formule: 'CH₂Cl₂', d: 1.33, teb: 40, miscible: false, pictos: ['GHS08', 'GHS07'], note: 'cancérogène suspecté : sous hotte' },
  tetrachloromethane: { id: 'tetrachloromethane', art: 'le ', nom: 'tétrachlorométhane', formule: 'CCl₄', d: 1.59, teb: 77, miscible: false, pictos: ['GHS06', 'GHS08', 'GHS09'], interdit: true, note: 'toxique, détruit la couche d’ozone : usage proscrit' },
};
export const ORDRE_SOLVANTS = ['ethanol', 'acetone', 'cyclohexane', 'dichloromethane', 'tetrachloromethane'];

// Espèces à extraire de l'eau. sol : solubilité (g/L) dans l'eau et dans chaque solvant ; null = non pertinent (solvant miscible à l'eau).
export const ESPECES = {
  diiode: {
    id: 'diiode', art: 'le ', nom: 'diiode', formule: 'I₂', source: 'une solution aqueuse de diiode', eauTxt: 'eau iodée', eauDe: 'd’eau iodée',
    solEau: 0.3, sol: { ethanol: 200, acetone: 250, cyclohexane: 25, tetrachloromethane: 30 },
    candidats: ['ethanol', 'acetone', 'cyclohexane', 'tetrachloromethane'],
    cEau: '#b45309', cOrg: '#7e22ce', pt: '#7c2d12',
  },
  cafeine: {
    id: 'cafeine', art: 'la ', nom: 'caféine', formule: 'C₈H₁₀N₄O₂', source: 'un thé fort', eauTxt: 'thé', eauDe: 'de thé',
    solEau: 22, sol: { ethanol: 18, cyclohexane: 0.5, dichloromethane: 140, tetrachloromethane: 1 },
    candidats: ['ethanol', 'cyclohexane', 'dichloromethane', 'tetrachloromethane'],
    cEau: '#a16207', cOrg: '#a16207', pt: '#1d4ed8',
  },
};

export const miscible = s => SOLVANTS[s].miscible;
// Position des phases dans l'ampoule : { haut, bas } ; null si le mélange est monophasique.
export const phases = s => (miscible(s) ? null : (SOLVANTS[s].d < 1 ? { haut: s, bas: 'eau' } : { haut: 'eau', bas: s }));
export const nomPhase = p => (p === 'eau' ? 'phase aqueuse' : 'phase organique');
// Rapport des solubilités (coefficient de partage estimé) : concentration dans le solvant / concentration dans l'eau.
export const K = (e, s) => (miscible(s) ? null : ESPECES[e].sol[s] / ESPECES[e].solEau);
// Les trois conditions du choix d'un solvant d'extraction.
export const criteres = (e, s) => {
  const S = SOLVANTS[s], k = K(e, s);
  return { nonMiscible: !S.miscible, plusSoluble: !S.miscible && k >= SEUIL_K, sur: !S.interdit, k };
};
export const convient = (e, s) => { const c = criteres(e, s); return c.nonMiscible && c.plusSoluble && c.sur; };
export const bons = e => ESPECES[e].candidats.filter(s => convient(e, s));

// Fraction de l'espèce restant dans l'eau après n extractions successives, avec V_SOLV/n de solvant chacune.
export const fractionRestante = (k, n, vs = V_SOLV, ve = V_EAU) => Math.pow(1 / (1 + k * (vs / n) / ve), n);
export const fractionExtraite = (k, n, vs = V_SOLV, ve = V_EAU) => 1 - fractionRestante(k, n, vs, ve);

// Noms avec article (« le cyclohexane », « l’éthanol ») ; maj = première lettre en capitale.
const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
export const leS = (s, m = false) => { const t = SOLVANTS[s].art + SOLVANTS[s].nom; return m ? maj(t) : t; };
export const leE = (e, m = false) => { const t = ESPECES[e].art + ESPECES[e].nom; return m ? maj(t) : t; };
// Message d'analyse d'un solvant pour une espèce (tableau et correction).
export function analyse(e, s) {
  const E = ESPECES[e], S = SOLVANTS[s], c = criteres(e, s);
  if (S.miscible) return { ok: false, msg: `${leS(s, true)} se mélange à l’eau : il n’y aurait qu’une seule phase, impossible à séparer.` };
  if (!c.plusSoluble) return { ok: false, msg: `${leE(e, true)} est à peine plus soluble dans ${leS(s)} (${nbf(E.sol[s])} g/L) que dans l’eau (${nbf(E.solEau)} g/L) : l’espèce ne passerait pas dans le solvant.` };
  if (!c.sur) return { ok: false, msg: `${leS(s, true)} conviendrait par la chimie, mais il est toxique et détruit la couche d’ozone : on ne l’utilise pas.` };
  return { ok: true, msg: `${leS(s, true)} est non miscible à l’eau, et ${leE(e)} y est ${nbf(Math.round(c.k))} fois plus soluble que dans l’eau.` };
}
export const nbd = v => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const nbf = v => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: v < 1 ? 1 : 0 });

// ---------- Défis ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Défi 1 : choisir le solvant (une seule bonne réponse parmi quatre candidats, ordre mélangé).
export const tirageSolvant = () => { const e = tire(['diiode', 'cafeine']); return { e, options: melange(ESPECES[e].candidats), bonne: bons(e)[0] }; };
export const diagSolvant = (d, rep) => {
  const ok = rep === d.bonne;
  return { ok, msg: ok ? analyse(d.e, rep).msg : `${analyse(d.e, rep).msg} Le bon choix est ${leS(d.bonne)} : ${analyse(d.e, d.bonne).msg}` };
};
// Défi 2 : où est quelle phase, et laquelle sort la première ?
export const tiragePhase = () => {
  const s = tire(ORDRE_SOLVANTS.filter(x => !miscible(x))), e = tire(['haut', 'bas']);
  return { s, quoi: e };            // quoi : 'haut' = quelle phase est en haut ? ; 'bas' = laquelle sort la première par le robinet ?
};
export const bonnePhase = d => { const p = phases(d.s); return d.quoi === 'haut' ? p.haut : p.bas; };
export const diagPhase = (d, rep) => {
  const p = phases(d.s), S = SOLVANTS[d.s], bonne = bonnePhase(d), ok = rep === bonne;
  const why = `${leS(d.s, true)} a une densité de ${nbd(S.d)} : ${S.d < 1 ? 'plus faible' : 'plus forte'} que celle de l’eau (1,00), donc la ${nomPhase(p.haut)} est en haut et la ${nomPhase(p.bas)} en bas. Le robinet est en bas : la ${nomPhase(p.bas)} sort la première.`;
  return { ok, msg: why };
};
