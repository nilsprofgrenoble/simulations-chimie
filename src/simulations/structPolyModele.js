// Modèle pur de la simulation 438 « De la structure aux propriétés : thermoplastique, élastomère, thermodurcissable » (BTS MDC, Synthèse : les polymères).
// Référentiel BTS MC, S6 Synthèse, « Les polymères » (texte exact) : notions « Classification des polymères : thermoplastiques amorphe, semi-cristallin,
//  thermodurcissables, élastomères » ; « Propriétés physico-chimiques : gonflement – solubilité » ; « Structure et cohésion des macromolécules » ;
//  capacité « Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné ».
// Modèle QUALITATIF (aucune loi chiffrée affichée) : trois matériaux réels, ordres de grandeur des tables usuelles.
//  PS (polystyrène atactique) : chaînes linéaires, liaisons faibles entre chaînes ; Tg ≈ 100 °C ; s'écoule nettement vers 150 à 200 °C ; se dissout dans le toluène.
//  Caoutchouc naturel vulcanisé (polyisoprène réticulé au soufre) : réseau lâche ; Tg ≈ −70 °C ; élastique à 20 °C ; ne fond pas ; se dégrade vers 200 °C ; gonfle dans le toluène.
//  Résine époxy durcie : réseau dense ; Tg ≈ 120 °C (selon la formulation) ; ne fond pas ; se dégrade vers 300 °C ; ne se dissout pas, gonfle à peine.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

export const MATERIAUX = {
  ps: { id: 'ps', nom: 'Polystyrène (PS)', archi: 'lineaire', famille: 'thermoplastique', Tg: 100, Tecoul: 160, Tdeg: 320, gonfleMax: 1, ruptureFragile: 1.03, noeuds: 0 },
  cao: { id: 'cao', nom: 'Caoutchouc naturel vulcanisé', archi: 'lache', famille: 'élastomère', Tg: -70, Tecoul: null, Tdeg: 200, gonfleMax: 1.55, ruptureFragile: null, noeuds: 1 },
  epo: { id: 'epo', nom: 'Résine époxy durcie', archi: 'dense', famille: 'thermodurcissable', Tg: 120, Tecoul: null, Tdeg: 300, gonfleMax: 1.04, ruptureFragile: 1.03, noeuds: 4 },
};
export const LISTE = ['ps', 'cao', 'epo'];
export const T_MIN = 20, T_MAX = 300;
const lisse = (x, a, b) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a));
export const mobilite = (m, T) => lisse(T, m.Tg - 8, m.Tg + 8);           // 0 vitreux, 1 caoutchouteux
export const ecoulement = (m, T) => (m.Tecoul ? lisse(T, m.Tecoul - 30, m.Tecoul + 30) : 0);   // 0 pas d'écoulement, 1 liquide visqueux
export const degradation = (m, T) => lisse(T, m.Tdeg - 10, m.Tdeg + 30);

// État au chauffage
export function etatChauffe(m, T) {
  const deg = degradation(m, T), ec = ecoulement(m, T), mob = mobilite(m, T);
  if (deg > 0.05) return { cle: 'degrade', court: m.archi === 'lineaire' ? 'se décompose' : 'se dégrade sans fondre', deg, ec, mob };
  if (ec > 0.5) return { cle: 'fluide', court: 'ramolli : il s’écoule', deg, ec, mob };
  if (mob < 0.5) return { cle: 'rigide', court: 'rigide (vitreux)', deg, ec, mob };
  if (m.archi === 'lineaire') return { cle: 'souple', court: 'souple : on peut le mettre en forme', deg, ec, mob };
  return { cle: 'elastique', court: m.archi === 'lache' ? 'élastique' : 'un peu moins rigide, ne fond pas', deg, ec, mob };
}

// Étirement jusqu'au facteur s (longueur / longueur initiale), à la température T.
//  rompu : l'éprouvette casse ; sMax : allongement atteint ; residuel : allongement qui reste après relâchement (facteur ≥ 1)
export function etirer(m, T, s) {
  const mob = mobilite(m, T), ec = ecoulement(m, T);
  let sMax = 3;
  if (mob < 0.5) sMax = m.ruptureFragile || 1.05;            // vitreux : rupture fragile après un très faible allongement
  else if (m.archi === 'dense') sMax = 1.12;                  // réseau dense : peu déformable même au-dessus de Tg
  const rompu = s > sMax + 1e-9, sEff = Math.min(s, sMax);
  // part permanente : les chaînes linéaires glissent les unes sur les autres ; un réseau ramène les chaînes (les nœuds sont des liaisons covalentes)
  const perm = m.archi === 'lineaire' ? (mob < 0.5 ? 0 : 0.7 + 0.3 * ec) : 0;
  return { rompu, sMax, sEff, residuel: 1 + (sEff - 1) * perm };
}

// Contact avec un solvant (toluène, 20 °C) pendant la durée relative u (0 → 1)
//  dissous : progression de la dissolution (chaînes séparées) ; gonfle : facteur d'agrandissement linéaire du morceau
export function solvant(m, u) {
  const v = Math.max(0, Math.min(1, u));
  if (m.archi === 'lineaire') return { dissous: lisse(v, 0.15, 0.95), gonfle: 1 + 0.25 * Math.sin(Math.PI * Math.min(1, v / 0.6)) * (1 - lisse(v, 0.5, 0.95)) };
  return { dissous: 0, gonfle: 1 + (m.gonfleMax - 1) * (1 - Math.exp(-4 * v)) / (1 - Math.exp(-4)) };
}

// ---------- défis ----------
const tire = (rnd, t) => t[Math.floor(rnd() * t.length)];
// Défi 1 : un matériau inconnu, trois essais décrits ; retrouver sa famille
export function tirageFamille(rnd) {
  const m = MATERIAUX[tire(rnd, LISTE)];
  return { m, vrai: m.famille };
}
// Défi 2 : un cahier des charges, choisir la famille de polymère
export const CAHIERS = [
  { id: 'joint', texte: 'Un joint de hublot doit être écrasé quand on ferme le hublot, puis reprendre sa forme quand on l’ouvre, à température ambiante.', vrai: 'élastomère', pourquoi: 'Il faut une déformation importante et réversible : un réseau lâche de chaînes souples, un élastomère.' },
  { id: 'manche', texte: 'Le manche d’une casserole doit rester rigide quand il est chauffé vers 150 °C et ne jamais se ramollir ni couler.', vrai: 'thermodurcissable', pourquoi: 'Un réseau dense de liaisons covalentes ne fond pas : un thermodurcissable garde sa forme à chaud.' },
  { id: 'gobelet', texte: 'Des gobelets doivent être moulés par injection en grande série, puis broyés et refondus pour être recyclés.', vrai: 'thermoplastique', pourquoi: 'Il faut pouvoir ramollir puis refondre la matière plusieurs fois : des chaînes non réticulées, un thermoplastique.' },
  { id: 'bandeau', texte: 'Un bracelet doit pouvoir être étiré jusqu’à deux fois sa longueur pour passer la main, puis revenir à sa taille.', vrai: 'élastomère', pourquoi: 'Grande déformation réversible : un élastomère.' },
  { id: 'prise', texte: 'Le boîtier d’une prise électrique doit rester rigide près d’un composant chaud, sans jamais se déformer ni fondre.', vrai: 'thermodurcissable', pourquoi: 'Rigide à chaud et infusible : un thermodurcissable.' },
  { id: 'film', texte: 'Un film d’emballage doit être fabriqué par extrusion (matière fondue poussée dans une filière), puis soudé à chaud.', vrai: 'thermoplastique', pourquoi: 'Mise en forme et soudure à l’état fondu : un thermoplastique.' },
];
export const tirageCahier = rnd => tire(rnd, CAHIERS);
export const FAMILLES = ['thermoplastique', 'élastomère', 'thermodurcissable'];
