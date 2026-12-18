// ====================================================
//  Modèle de la simulation 450 « Protéger un support : rayonnements UV, eau et corrosion » (BTS Métiers de la chimie, Formulation).
//  Référentiel, « Comment adapter la protection aux différents supports ? » : photo-oxydation (mécanisme radicalaire), photoprotection
//  (absorbants UV, antioxydants) ; hydrolyse, fragilisation mécanique, corrosion, déshydratation ; imperméabilisation, additifs anticorrosion
//  (inhibiteurs, pigments anticorrosion), agents humectants et émollients.
//  MODÈLE ILLUSTRATIF : chaque défaut est un indice de gravité de 0 (aucun) à 1 (très marqué), qui croît comme 1 − exp(−k × dose).
//  Les constantes k sont CHOISIES pour reproduire les tendances qualitatives du manuel de formulation (Antzoulatos, Éduscol, chap. 9) :
//    • l’absorbant UV protège l’intérieur du film et le support, mal la surface du film (loi de Beer-Lambert : trajet presque nul en surface) ;
//    • le capteur de radicaux (HALS) protège aussi la surface ; le TiO₂ anatase catalyse la photo-oxydation, le rutile enrobé beaucoup moins ;
//    • l’eau et le sel accélèrent la corrosion ; le pigment anticorrosion agit aussi à une rayure, les charges lamellaires seulement sous un film intact ;
//    • l’hydrofuge limite l’eau dans le bois et le béton.
//  Durée en années d’exposition extérieure ; climats : coefficients choisis.
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const T_MAX = 6;                                        // années simulées

export const SUPPORTS = {
  acier: { nom: 'tôle d’acier peinte en blanc', court: 'acier peint', film: 'peinture blanche (liant + TiO₂)' },
  bois: { nom: 'bardage en bois verni', court: 'bois verni', film: 'vernis incolore' },
  beton: { nom: 'façade en béton', court: 'béton', film: 'imprégnation incolore' },
};
export const ORDRE_SUPPORTS = ['acier', 'bois', 'beton'];
export const CLIMATS = {
  ville: { nom: 'ville, climat tempéré', uv: 1, eau: 1, sel: 1 },
  montagne: { nom: 'montagne ensoleillée', uv: 1.6, eau: 0.8, sel: 1 },
  mer: { nom: 'bord de mer', uv: 1.2, eau: 1.6, sel: 2.2 },
};
export const ORDRE_CLIMATS = ['ville', 'montagne', 'mer'];
// additifs : uv (absorbant UV), hals (capteur de radicaux), zinc (pigment anticorrosion), barriere (charges lamellaires), hydro (hydrofuge)
export const ADDITIFS = {
  uv: { nom: 'absorbant UV', detail: 'ex. benzotriazole : absorbe les UV et les dissipe en chaleur' },
  hals: { nom: 'capteur de radicaux (HALS)', detail: 'amine encombrée : bloque la propagation des radicaux' },
  zinc: { nom: 'pigment anticorrosion', detail: 'phosphate de zinc : passive l’acier' },
  barriere: { nom: 'charges lamellaires', detail: 'paillettes de mica : effet barrière' },
  hydro: { nom: 'hydrofuge siliconé', detail: 'rend le matériau hydrophobe, le laisse respirer' },
};
export const ADDITIFS_DU_SUPPORT = { acier: ['uv', 'hals', 'zinc', 'barriere'], bois: ['uv', 'hals', 'hydro'], beton: ['uv', 'hals', 'hydro'] };
export const PIGMENTS = { rutile: 'TiO₂ rutile enrobé (extérieur)', anatase: 'TiO₂ anatase (intérieur)' };

const g = (k, dose) => (dose <= 0 ? 0 : 1 - Math.exp(-k * dose));
const clamp = v => Math.max(0, Math.min(1, v));

// Défauts à l’instant t (années) ; o : { sup, climat, add: {uv, hals, zinc, barriere, hydro}, pigment, raye }
export function defauts({ sup = 'acier', climat = 'ville', add = {}, pigment = 'rutile', raye = false }, t) {
  const C = CLIMATS[climat] || CLIMATS.ville, tt = Math.max(0, Math.min(T_MAX, Number(t) || 0));
  const dUV = C.uv * tt, dEau = C.eau * tt;
  const fH = add.hals ? 0.3 : 1, fA = add.uv ? 0.25 : 1, cat = sup === 'acier' && pigment === 'anatase' ? 2.2 : 1;
  if (sup === 'acier') {
    const farinage = g(0.32 * fH * (add.uv ? 0.9 : 1) * cat, dUV);              // surface : l’absorbant n’y protège presque pas
    const jaunissement = g(0.12 * fH * fA * cat, dUV);                           // dans l’épaisseur du liant
    const kc = 0.05 * C.eau * C.sel * (add.zinc ? 0.25 : 1) * (add.barriere ? 0.35 : 1) * (1 + 1.5 * farinage);
    const rouille = g(kc, tt);                                                    // rouille sous le film et cloques
    const rayure = raye ? g(0.55 * C.eau * C.sel * (add.zinc ? 0.04 : 1), tt) : 0; // à la rayure : la barrière ne sert plus
    return { farinage, jaunissement, rouille, rayure };
  }
  if (sup === 'bois') {
    const grisaillement = g(0.55 * (add.uv ? 0.08 : 1) * (add.hals ? 0.7 : 1), dUV);  // les UV traversent le vernis incolore
    const humidite = g(0.18 * (add.hydro ? 0.15 : 1), dEau);                          // bois qui gonfle, fissures, taches
    const ecaillage = clamp(g(0.9, Math.max(0, grisaillement - 0.25) * 3 + Math.max(0, humidite - 0.35) * 2));
    return { grisaillement, ecaillage, humidite };
  }
  const efflorescences = g(0.22 * (add.hydro ? 0.12 : 1), dEau);
  const mousses = g(0.14 * (add.hydro ? 0.2 : 1) * (climat === 'montagne' ? 0.7 : 1), dEau);
  return { efflorescences, mousses };
}
export const NOMS_DEFAUTS = {
  farinage: 'farinage (surface poudreuse, perte de brillant)', jaunissement: 'jaunissement du liant',
  rouille: 'rouille sous le film et cloques', rayure: 'rouille qui part de la rayure',
  grisaillement: 'bois grisé sous le vernis', ecaillage: 'vernis qui s’écaille', humidite: 'bois gonflé, fissures, taches',
  efflorescences: 'efflorescences (traces blanches de sels)', mousses: 'mousses et algues (verdissement)',
};
export const COURTS = {
  farinage: 'farinage', jaunissement: 'jaunissement', rouille: 'rouille sous film', rayure: 'rouille à la rayure',
  grisaillement: 'bois grisé', ecaillage: 'écaillage', humidite: 'humidité du bois', efflorescences: 'efflorescences', mousses: 'mousses, algues',
};
export const brillant = d => 88 * (1 - 0.85 * (d.farinage || 0));           // brillant spéculaire à 60° (unités de brillant), valeur illustrative
export const gravite = v => (v < 0.15 ? 'aucun' : v < 0.4 ? 'léger' : v < 0.7 ? 'marqué' : 'grave');
export function principal(d) { let m = null; for (const [k, v] of Object.entries(d)) if (m == null || v > d[m]) m = k; return m; }

// ---------- Beer-Lambert dans un film (parcours, REA) ----------
export const absorbance = (eps, lCm, c) => eps * lCm * c;            // A = ε × ℓ × c (sans unité)
export const transmis = A => Math.pow(10, -A);                         // fraction du rayonnement transmis
export const PARC_BL = { eps: 1.6e4, lum: 30, c: 0.02 };               // L·mol⁻¹·cm⁻¹ ; µm ; mol/L (ordres de grandeur, valeurs fictives)
export const parcA = () => absorbance(PARC_BL.eps, PARC_BL.lum * 1e-4, PARC_BL.c);   // 0,96
// fraction des UV restant à la profondeur z (µm) dans le film
export const restantA = (z, P = PARC_BL) => transmis(absorbance(P.eps, z * 1e-4, P.c));

// ---------- défis : situations ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// remèdes proposés
export const REMEDES = {
  hals: 'Ajouter un capteur de radicaux (HALS) dans le film',
  uv: 'Ajouter un absorbant UV dans le vernis',
  rutile: 'Remplacer le TiO₂ anatase par du rutile enrobé',
  zinc: 'Ajouter un pigment anticorrosion (phosphate de zinc)',
  hydro: 'Imprégner d’un hydrofuge siliconé (qui laisse respirer)',
  epais: 'Appliquer une couche plus épaisse du même produit',
  noir: 'Peindre en noir pour cacher le défaut',
};
// cas des défis : situation, défaut principal attendu, remède
export const CAS = [
  { id: 'farinage', o: { sup: 'acier', climat: 'montagne', add: { uv: true, zinc: true }, pigment: 'rutile' }, defaut: 'farinage', remede: 'hals', recit: 'Portail en acier peint en blanc, en montagne, au soleil. La peinture contient un absorbant UV et un pigment anticorrosion.' },
  { id: 'anatase', o: { sup: 'acier', climat: 'ville', add: { hals: true, zinc: true }, pigment: 'anatase' }, defaut: 'farinage', remede: 'rutile', recit: 'Bardage métallique d’un hangar, peint en blanc avec un TiO₂ prévu pour l’intérieur. La peinture contient un HALS et un pigment anticorrosion.' },
  { id: 'rayure', o: { sup: 'acier', climat: 'mer', add: { uv: true, hals: true, barriere: true }, pigment: 'rutile', raye: true }, defaut: 'rayure', remede: 'zinc', recit: 'Garde-corps en acier peint, au bord de la mer, rayé lors du montage. La peinture contient absorbant UV, HALS et charges lamellaires.' },
  { id: 'grisaille', o: { sup: 'bois', climat: 'montagne', add: { hydro: true }, pigment: 'rutile' }, defaut: 'grisaillement', remede: 'uv', recit: 'Chalet en bois protégé par un vernis incolore hydrofugé, en plein soleil d’altitude.' },
  { id: 'boishumide', o: { sup: 'bois', climat: 'mer', add: { uv: true, hals: true }, pigment: 'rutile' }, defaut: 'humidite', remede: 'hydro', recit: 'Bardage en bois très exposé aux pluies d’ouest, verni avec absorbant UV et HALS.' },
  { id: 'efflo', o: { sup: 'beton', climat: 'mer', add: { uv: true, hals: true }, pigment: 'rutile' }, defaut: 'efflorescences', remede: 'hydro', recit: 'Mur en béton d’une résidence en bord de mer, traité par une imprégnation incolore anti-UV.' },
];
export const tirageCas = r => pick(r, CAS);
export const T_DEFI = 5;
// options d’un défi « défaut » : le défaut principal et trois autres défauts possibles du même support ou voisins
export function optionsDefaut(cas, r) {
  const d = defauts(cas.o, T_DEFI), autres = Object.keys(NOMS_DEFAUTS).filter(k => k !== cas.defaut && !(k in d && d[k] > 0.4));
  const pris = autres.sort((a, b) => Math.sin(a.length * 3 + r() * 7) - Math.sin(b.length * 3 + r() * 7)).slice(0, 3);
  return [cas.defaut, ...pris].sort(() => r() - 0.5);
}
export function optionsRemede(cas, r) {
  const autres = Object.keys(REMEDES).filter(k => k !== cas.remede && !(cas.o.add && cas.o.add[k]) && !(k === 'rutile' && cas.o.pigment !== 'anatase'));
  const pris = autres.sort((a, b) => Math.sin(a.length * 5 + r() * 9) - Math.sin(b.length * 5 + r() * 9)).slice(0, 3);
  return [cas.remede, ...pris].sort(() => r() - 0.5);
}
// applique un remède (pour vérifier qu’il corrige bien le défaut)
export function avecRemede(o, k) {
  if (k === 'rutile') return { ...o, pigment: 'rutile' };
  return { ...o, add: { ...(o.add || {}), [k]: true } };
}
