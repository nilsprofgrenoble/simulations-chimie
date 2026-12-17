// Modèle de la simulation 443 « Catalyse : homogène, hétérogène, enzymatique » (BTS Métiers de la chimie, Synthèse).
// Fil rouge de l'exploration : la dismutation du peroxyde d'hydrogène 2 H₂O₂(aq) → 2 H₂O(l) + O₂(g), catalysée de trois façons
// (ions fer(III) dissous : homogène ; platine solide : hétérogène ; catalase : enzymatique). Le volume de dioxygène recueilli suit
// une loi d'ordre 1 : V(t) = V_max·(1 − e^(−k·t)). Les constantes k sont des ORDRES DE GRANDEUR choisis pour la simulation
// (annoncés dans les hypothèses), pas des valeurs mesurées.
// Calculs du parcours et des exercices : nombre de cycles (TON = n_produit divisée par n_catalyseur), coût du catalyseur par kg de produit.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';
import { nbf } from './capabiliteModele.js';

// ---------- dismutation de H₂O₂ ----------
export const VM = 24.0;                          // volume molaire des gaz à 20 °C sous 1 bar (L/mol)
export const H2O2 = { c: 0.50, V: 10 };          // 10 mL de solution à 0,50 mol/L : 5,0 mmol de H₂O₂
export const nO2max = () => H2O2.c * H2O2.V / 2;                 // mmol de O₂ (2 H₂O₂ → O₂)
export const VO2max = () => nO2max() * VM;                       // mL de O₂ : 2,5 mmol × 24 mL/mmol = 60 mL
export const TYPES = ['sans', 'fe', 'pt', 'enz'];
export const NOM_TYPE = { sans: 'Sans catalyseur', fe: 'Ions fer(III) dissous', pt: 'Platine solide', enz: 'Catalase (enzyme)' };
export const NATURE = { sans: '—', fe: 'homogène', pt: 'hétérogène', enz: 'enzymatique' };
export const LISTE_T = [10, 20, 30, 37, 40, 45, 50, 60, 70];
export const LISTE_PH = [3, 5, 7, 9, 11];
export const LISTE_FE = [1, 2, 4];                                // mL de solution de chlorure de fer(III)
export const FORMES_PT = ['fil', 'mousse'];

// Activité relative de la catalase (1 à l'optimum ≈ 40 °C, pH 7) : doublement tous les 10 °C, puis dénaturation (sigmoïde centrée sur 47 °C)
const brut = T => 2 ** ((T - 20) / 10) / (1 + Math.exp((T - 47) / 3));
const TOPT = (() => { let b = 20, v = 0; for (let T = 20; T <= 60; T += 0.5) { const a = brut(T); if (a > v) { v = a; b = T; } } return b; })();
export const T_OPTIMUM = TOPT;
export const activiteT = T => brut(T) / brut(TOPT);
export const activitePH = pH => Math.exp(-(((pH - 7) / 1.6) ** 2));
// facteur thermique d'une catalyse chimique (règle qualitative : environ ×2 tous les 10 °C)
export const facteurT = T => 2 ** ((T - 20) / 10);

// Constante de vitesse k (s⁻¹) selon le catalyseur et les réglages
export function constanteK({ type, T = 20, pH = 7, fe = 2, forme = 'fil', poison = 0 }) {
  if (type === 'sans') return 2e-6 * facteurT(T);
  if (type === 'fe') return 0.0035 * fe * facteurT(T);
  if (type === 'pt') return (forme === 'mousse' ? 0.016 : 0.0022) * (1 - Math.min(1, Math.max(0, poison))) * facteurT(T);
  return 0.10 * activiteT(T) * activitePH(pH);   // catalase : nettement plus rapide que Fe³⁺ (≈ 13 fois à 37 °C contre 20 °C), valeur illustrative
}
export const volumeO2 = (k, t) => VO2max() * (1 - Math.exp(-k * t));
export const demiReaction = k => (k > 0 ? Math.LN2 / k : Infinity);
// Ce que dit la scène : quantités de catalyseur au début et à la fin (identiques : le catalyseur est régénéré)
export function bilanCatalyseur(type, reglages = {}) {
  if (type === 'fe') { const n = 0.10 * (reglages.fe ?? 2); return { debut: n, fin: n, unite: 'mmol de Fe³⁺' }; }
  return null;
}

// ---------- efficacité et coût ----------
export const ton = (nProduit, nCat) => nProduit / nCat;
export const tof = (nProduit, nCat, duree) => nProduit / nCat / duree;
// coût du catalyseur par kg de produit (€/kg) : masse de catalyseur × prix, réparti sur la production de toutes ses utilisations
export const coutParKg = ({ mCat, prix, mProduit, usages = 1 }) => (mCat * prix) / (mProduit * usages);

// ---------- procédés réels pour le défi « nature de la catalyse » ----------
// p : phases des réactifs ; c : catalyseur et sa phase ; nature : réponse attendue ; pourquoi : justification affichée après coup.
export const PROCEDES = [
  { id: 'haber', nom: 'Synthèse de l’ammoniac (procédé Haber-Bosch)', p: 'diazote et dihydrogène gazeux', c: 'fer solide (avec un peu d’oxydes)', nature: 'het', pourquoi: 'Le catalyseur est solide, les réactifs gazeux : deux phases différentes.' },
  { id: 'ester', nom: 'Estérification au laboratoire', p: 'acide éthanoïque et éthanol liquides, mélangés', c: 'quelques gouttes d’acide sulfurique concentré, qui se mélangent au milieu', nature: 'hom', pourquoi: 'Les ions H⁺ de l’acide sulfurique sont dans la même phase liquide que les réactifs : catalyse homogène acido-basique.' },
  { id: 'margarine', nom: 'Hydrogénation d’une huile végétale', p: 'huile liquide et dihydrogène gazeux', c: 'nickel solide finement divisé', nature: 'het', pourquoi: 'Le nickel est un solide, dans une autre phase que l’huile et le dihydrogène.' },
  { id: 'pot', nom: 'Pot catalytique d’une voiture', p: 'gaz d’échappement (CO, NO, hydrocarbures)', c: 'platine, palladium et rhodium déposés sur une céramique', nature: 'het', pourquoi: 'Les métaux solides déposés sur la céramique catalysent des réactions entre gaz.' },
  { id: 'lessive', nom: 'Lessive « aux enzymes »', p: 'taches grasses et protéines, dans l’eau de lavage à 30-40 °C', c: 'lipases et protéases (protéines)', nature: 'enz', pourquoi: 'Les lipases et protéases sont des enzymes : catalyse enzymatique, à température modérée.' },
  { id: 'isoglucose', nom: 'Sirop de glucose-fructose', p: 'glucose en solution aqueuse vers 60 °C', c: 'glucose isomérase (protéine fixée sur des grains)', nature: 'enz', pourquoi: 'La glucose isomérase est une enzyme ; elle est fixée sur des grains pour être réutilisée, mais la catalyse reste enzymatique.' },
  { id: 'oxo', nom: 'Hydroformylation d’un alcène (procédé oxo)', p: 'alcène, monoxyde de carbone et dihydrogène, dans un solvant', c: 'complexe de rhodium dissous dans le même solvant', nature: 'hom', pourquoi: 'Le complexe de rhodium est dissous dans la phase des réactifs : catalyse homogène par un métal de transition.' },
  { id: 'contact', nom: 'Fabrication de l’acide sulfurique (procédé de contact)', p: 'dioxyde de soufre et dioxygène gazeux', c: 'oxyde de vanadium(V) solide', nature: 'het', pourquoi: 'Le catalyseur est solide, les réactifs gazeux.' },
  { id: 'methanol', nom: 'Synthèse du méthanol', p: 'monoxyde de carbone et dihydrogène gazeux', c: 'cuivre et oxyde de zinc solides', nature: 'het', pourquoi: 'Le catalyseur est un solide, les réactifs sont des gaz.' },
  { id: 'oxyde', nom: 'Oxyde d’éthylène', p: 'éthylène et dioxygène gazeux', c: 'argent déposé sur une alumine poreuse', nature: 'het', pourquoi: 'L’argent solide, sur son support poreux, est dans une autre phase que les gaz.' },
  { id: 'amylase', nom: 'Hydrolyse de l’amidon en sucres', p: 'amidon en solution aqueuse, vers 60 °C', c: 'amylase (protéine)', nature: 'enz', pourquoi: 'L’amylase est une enzyme.' },
  { id: 'wacker', nom: 'Oxydation de l’éthylène en éthanal (procédé Wacker)', p: 'éthylène et dioxygène qui barbotent dans une solution aqueuse', c: 'chlorure de palladium et chlorure de cuivre dissous dans l’eau', nature: 'hom', pourquoi: 'Les sels de palladium et de cuivre sont dissous dans la solution où se fait la réaction : catalyse homogène.' },
  { id: 'iodure', nom: 'Dismutation de l’eau oxygénée par les ions iodure', p: 'peroxyde d’hydrogène en solution aqueuse', c: 'ions iodure I⁻ dissous', nature: 'hom', pourquoi: 'Les ions iodure sont dissous dans la même solution que le peroxyde d’hydrogène.' },
  { id: 'petase', nom: 'Dépolymérisation enzymatique du PET', p: 'PET broyé dans l’eau vers 70 °C', c: 'cutinase modifiée (protéine)', nature: 'enz', pourquoi: 'La cutinase est une enzyme, modifiée pour résister à 70 °C.' },
  { id: 'saccharose', nom: 'Hydrolyse du saccharose en milieu acide', p: 'saccharose en solution aqueuse', c: 'acide chlorhydrique dilué', nature: 'hom', pourquoi: 'Les ions H⁺ sont dans la même solution que le saccharose : catalyse homogène acido-basique.' },
];
export const NOMS_NATURE = { hom: 'homogène', het: 'hétérogène', enz: 'enzymatique' };
export function tirageNature(rnd, sauf) {
  const natures = ['hom', 'het', 'enz'], n = natures[Math.floor(rnd() * 3)];
  const liste = PROCEDES.filter(p => p.nature === n && p.id !== sauf);
  return liste[Math.floor(rnd() * liste.length)];
}

// ---------- défi « efficacité et coût » ----------
// cible 'ton' : nombre de cycles ; cible 'cout' : coût du catalyseur par kg de produit (avec réutilisations)
export function tirageCout(rnd) {
  const r = l => l[Math.floor(rnd() * l.length)];
  if (rnd() < 0.5) {
    const nCat = r([0.10, 0.20, 0.25, 0.40, 0.50]), nP = r([0.60, 0.80, 1.2, 1.5, 2.0]);   // mmol ; mol
    const vrai = ton(nP * 1000, nCat);
    return { cible: 'ton', nCat, nP, vrai, pieges: [nP / nCat, nCat / (nP * 1000), nP * nCat] };
  }
  let mCat, prix, mP, usages, vrai;
  do {   // coût d'au moins 0,10 €/kg : deux chiffres significatifs lisibles
    mCat = r([10, 20, 25, 40]); prix = r([30, 45, 60, 80]); mP = r([100, 150, 200, 250]); usages = r([5, 8, 10, 20]);
    vrai = coutParKg({ mCat, prix, mProduit: mP, usages });
  } while (vrai < 0.1);
  return { cible: 'cout', mCat, prix, mP, usages, vrai, pieges: [coutParKg({ mCat, prix, mProduit: mP }), mCat * prix * usages / mP, mCat * prix / usages] };
}
export const nb = nbf;
