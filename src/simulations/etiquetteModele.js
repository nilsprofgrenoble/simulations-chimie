// Modèle de la simulation 360 « Lire une étiquette CLP » (1re STL, SPCL, Chimie et développement durable : sécurité au laboratoire).
// Capacités visées (jamais affichées à l’élève) : analyser et respecter les consignes de sécurité à l’aide des pictogrammes, des phrases H et P ;
// exploiter une étiquette conforme au règlement CLP pour en tirer des informations sur les propriétés et le stockage d’une substance.
// Données : pictogrammes SGH01 à SGH09, mentions de danger (H) et conseils de prudence (P) du règlement CLP (libellés français officiels),
// étiquettes de produits courants du laboratoire (classification harmonisée ou usuelle : ordres de grandeur pédagogiques, à vérifier sur la FDS du fournisseur).

export const PICTOS = {
  GHS01: { nom: 'Bombe qui explose', danger: 'explosif', court: 'explosif' },
  GHS02: { nom: 'Flamme', danger: 'inflammable', court: 'inflammable' },
  GHS03: { nom: 'Flamme sur un cercle', danger: 'comburant', court: 'comburant' },
  GHS04: { nom: 'Bouteille de gaz', danger: 'gaz sous pression', court: 'gaz sous pression' },
  GHS05: { nom: 'Corrosion', danger: 'corrosif', court: 'corrosif' },
  GHS06: { nom: 'Tête de mort', danger: 'toxique (toxicité aiguë)', court: 'toxique' },
  GHS07: { nom: 'Point d’exclamation', danger: 'irritant ou nocif', court: 'irritant, nocif' },
  GHS08: { nom: 'Danger pour la santé', danger: 'danger grave pour la santé (cancérogène, organes, aspiration)', court: 'danger pour la santé' },
  GHS09: { nom: 'Environnement', danger: 'dangereux pour le milieu aquatique', court: 'danger pour l’environnement' },
};
export const IDP = Object.keys(PICTOS);

// Mentions de danger : code → [texte, pictogramme associé]. Série 2 : dangers physiques ; 3 : dangers pour la santé ; 4 : dangers pour l’environnement.
export const HTXT = {
  H220: ['Gaz extrêmement inflammable.', 'GHS02'],
  H225: ['Liquide et vapeurs très inflammables.', 'GHS02'],
  H226: ['Liquide et vapeurs inflammables.', 'GHS02'],
  H270: ['Peut provoquer ou aggraver un incendie ; comburant.', 'GHS03'],
  H272: ['Peut aggraver un incendie ; comburant.', 'GHS03'],
  H280: ['Contient un gaz sous pression ; peut exploser sous l’effet de la chaleur.', 'GHS04'],
  H290: ['Peut être corrosif pour les métaux.', 'GHS05'],
  H302: ['Nocif en cas d’ingestion.', 'GHS07'],
  H304: ['Peut être mortel en cas d’ingestion et de pénétration dans les voies respiratoires.', 'GHS08'],
  H314: ['Provoque de graves brûlures de la peau et de graves lésions des yeux.', 'GHS05'],
  H315: ['Provoque une irritation cutanée.', 'GHS07'],
  H319: ['Provoque une sévère irritation des yeux.', 'GHS07'],
  H335: ['Peut irriter les voies respiratoires.', 'GHS07'],
  H336: ['Peut provoquer somnolence ou vertiges.', 'GHS07'],
  H351: ['Susceptible de provoquer le cancer.', 'GHS08'],
  H370: ['Risque avéré d’effets graves pour les organes.', 'GHS08'],
  H410: ['Très toxique pour les organismes aquatiques, entraîne des effets néfastes à long terme.', 'GHS09'],
  'H301+H311+H331': ['Toxique en cas d’ingestion, par contact cutané ou par inhalation.', 'GHS06'],
};
// Conseils de prudence : code → texte. La série (premier chiffre) donne la famille : 1 général, 2 prévention, 3 intervention, 4 stockage, 5 élimination.
export const PTXT = {
  P210: 'Tenir à l’écart de la chaleur, des surfaces chaudes, des étincelles, des flammes nues et de toute autre source d’inflammation. Ne pas fumer.',
  P220: 'Tenir à l’écart des vêtements et d’autres matières combustibles.',
  P233: 'Maintenir le récipient fermé de manière étanche.',
  P260: 'Ne pas respirer les vapeurs.',
  P273: 'Éviter le rejet dans l’environnement.',
  P280: 'Porter des gants de protection, des vêtements de protection, un équipement de protection des yeux, du visage.',
  P281: 'Utiliser l’équipement de protection individuel requis.',
  'P301+P310': 'EN CAS D’INGESTION : appeler immédiatement un centre antipoison ou un médecin.',
  'P303+P361+P353': 'EN CAS DE CONTACT AVEC LA PEAU : enlever immédiatement les vêtements contaminés. Rincer la peau à l’eau.',
  'P304+P340': 'EN CAS D’INHALATION : transporter la victime à l’extérieur et la maintenir au repos dans une position où elle peut confortablement respirer.',
  'P305+P351+P338': 'EN CAS DE CONTACT AVEC LES YEUX : rincer avec précaution à l’eau pendant plusieurs minutes. Enlever les lentilles de contact si la victime en porte et si elles peuvent être facilement enlevées. Continuer à rincer.',
  'P308+P313': 'EN CAS d’exposition prouvée ou suspectée : consulter un médecin.',
  P331: 'NE PAS faire vomir.',
  'P337+P313': 'Si l’irritation oculaire persiste : consulter un médecin.',
  'P403+P235': 'Stocker dans un endroit bien ventilé. Tenir au frais.',
  P405: 'Garder sous clef.',
  P501: 'Éliminer le contenu et le récipient dans une installation agréée de traitement des déchets.',
};
export const FAMILLES_P = { 1: 'général', 2: 'prévention', 3: 'intervention', 4: 'stockage', 5: 'élimination' };
export const FAMILLES_H = { 2: 'dangers physiques', 3: 'dangers pour la santé', 4: 'dangers pour l’environnement' };
export const serieH = code => Number(code.replace('H', '')[0]);
export const serieP = code => Number(code.replace('P', '')[0]);
export const picDe = code => HTXT[code][1];

// Produits : état, nature acide ou basique (pour le stockage), mention d’avertissement, mentions H et conseils P.
export const PRODUITS = {
  ethanol: { nom: 'Éthanol', f: 'CH₃CH₂OH', etat: 'liquide', pictos: ['GHS02', 'GHS07'], mention: 'Danger', h: ['H225', 'H319'], p: ['P210', 'P233', 'P305+P351+P338', 'P403+P235'] },
  acetone: { nom: 'Propanone (acétone)', f: 'CH₃COCH₃', etat: 'liquide', pictos: ['GHS02', 'GHS07'], mention: 'Danger', h: ['H225', 'H319', 'H336'], p: ['P210', 'P233', 'P305+P351+P338', 'P403+P235'] },
  cyclohexane: { nom: 'Cyclohexane', f: 'C₆H₁₂', etat: 'liquide', pictos: ['GHS02', 'GHS07', 'GHS08', 'GHS09'], mention: 'Danger', h: ['H225', 'H304', 'H315', 'H336', 'H410'], p: ['P210', 'P273', 'P301+P310', 'P331', 'P501'] },
  methanol: { nom: 'Méthanol', f: 'CH₃OH', etat: 'liquide', pictos: ['GHS02', 'GHS06', 'GHS08'], mention: 'Danger', h: ['H225', 'H301+H311+H331', 'H370'], p: ['P210', 'P233', 'P280', 'P301+P310', 'P405'] },
  dcm: { nom: 'Dichlorométhane', f: 'CH₂Cl₂', etat: 'liquide', pictos: ['GHS08'], mention: 'Attention', h: ['H351'], p: ['P281', 'P308+P313'] },
  soude: { nom: 'Hydroxyde de sodium', f: 'NaOH', etat: 'solide', nature: 'base', pictos: ['GHS05'], mention: 'Danger', h: ['H290', 'H314'], p: ['P280', 'P303+P361+P353', 'P305+P351+P338'] },
  hcl: { nom: 'Acide chlorhydrique concentré', f: 'HCl (solution aqueuse)', etat: 'solution', nature: 'acide', pictos: ['GHS05', 'GHS07'], mention: 'Danger', h: ['H290', 'H314', 'H335'], p: ['P260', 'P280', 'P303+P361+P353', 'P304+P340', 'P305+P351+P338'] },
  ethac: { nom: 'Acide éthanoïque pur', f: 'CH₃COOH', etat: 'liquide', nature: 'acide', pictos: ['GHS02', 'GHS05'], mention: 'Danger', h: ['H226', 'H314'], p: ['P210', 'P280', 'P303+P361+P353', 'P305+P351+P338'] },
  citrique: { nom: 'Acide citrique', f: 'C₆H₈O₇', etat: 'solide', nature: 'acide', pictos: ['GHS07'], mention: 'Attention', h: ['H319'], p: ['P280', 'P305+P351+P338', 'P337+P313'] },
  kmno4: { nom: 'Permanganate de potassium', f: 'KMnO₄', etat: 'solide', pictos: ['GHS03', 'GHS05', 'GHS07', 'GHS09'], mention: 'Danger', h: ['H272', 'H302', 'H314', 'H410'], p: ['P220', 'P273', 'P280', 'P305+P351+P338'] },
  agno3: { nom: 'Nitrate d’argent', f: 'AgNO₃', etat: 'solide', pictos: ['GHS03', 'GHS05', 'GHS09'], mention: 'Danger', h: ['H272', 'H314', 'H410'], p: ['P220', 'P273', 'P280', 'P305+P351+P338'] },
  h2: { nom: 'Dihydrogène', f: 'H₂', etat: 'gaz comprimé', pictos: ['GHS02', 'GHS04'], mention: 'Danger', h: ['H220', 'H280'], p: ['P210'] },
  o2: { nom: 'Dioxygène', f: 'O₂', etat: 'gaz comprimé', pictos: ['GHS03', 'GHS04'], mention: 'Danger', h: ['H270', 'H280'], p: ['P220'] },
};
export const IDPROD = Object.keys(PRODUITS);
export const hPictos = h => [...new Set(h.map(picDe))].sort();
// Un produit « sous clef » : toxique (pictogramme tête de mort) ou conseil P405.
export const sousClef = k => PRODUITS[k].pictos.includes('GHS06') || PRODUITS[k].p.includes('P405');
export const gants = k => PRODUITS[k].p.includes('P280');
export const aPicto = (k, g) => PRODUITS[k].pictos.includes(g);

// Stockage : deux règles de séparation (comburant avec inflammable ; acide avec base). Toute autre paire du lot proposé est sans incompatibilité retenue ici.
export const RAISONS_STOCK = {
  oxy: 'un comburant aggrave l’incendie d’un produit inflammable',
  acbase: 'un acide et une base réagissent violemment ensemble',
  aucune: 'aucune incompatibilité : on peut les ranger ensemble',
};
export function incompat(a, b) {
  const A = PRODUITS[a], B = PRODUITS[b];
  if ((A.pictos.includes('GHS03') && B.pictos.includes('GHS02')) || (B.pictos.includes('GHS03') && A.pictos.includes('GHS02'))) return 'oxy';
  if ((A.nature === 'acide' && B.nature === 'base') || (A.nature === 'base' && B.nature === 'acide')) return 'acbase';
  return null;
}
// Paires choisies pour les défis : celles où la règle ci-dessus donne la bonne conclusion (pas d’acide fort avec un comburant, par exemple).
export const PAIRES_STOCK = [
  ['ethanol', 'kmno4'], ['acetone', 'agno3'], ['h2', 'o2'], ['cyclohexane', 'kmno4'],
  ['hcl', 'soude'], ['ethac', 'soude'], ['citrique', 'soude'],
  ['ethanol', 'acetone'], ['ethanol', 'cyclohexane'], ['acetone', 'methanol'], ['hcl', 'ethac'], ['kmno4', 'agno3'], ['soude', 'agno3'],
];

// ---------- défis ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Défi 1 : un pictogramme d’un produit étiqueté, quel danger ?
export function tiragePicto() {
  const k = pick(IDPROD.filter(x => PRODUITS[x].pictos.length > 0)), g = pick(PRODUITS[k].pictos);
  const bonne = PICTOS[g].danger, autres = melange(IDP.filter(x => x !== g && PICTOS[x].danger !== bonne)).slice(0, 3).map(x => PICTOS[x].danger);
  return { k, g, bonne, opts: melange([bonne, ...autres]) };
}
export const diagPicto = (d, rep) => rep === d.bonne ? { ok: true, msg: `Oui : le pictogramme « ${PICTOS[d.g].nom} » signale un produit ${d.bonne}.` } : { ok: false, msg: `Non : le pictogramme « ${PICTOS[d.g].nom} » signale un produit ${d.bonne}.` };
// Défi 2 : deux produits, peut-on les ranger ensemble ?
export function tirageStockage() {
  const [a, b] = pick(PAIRES_STOCK), inv = Math.random() < 0.5, bonne = incompat(a, b) || 'aucune';
  return { a: inv ? b : a, b: inv ? a : b, bonne, opts: melange(Object.keys(RAISONS_STOCK)) };
}
export const diagStockage = (d, rep) => rep === d.bonne ? { ok: true, msg: d.bonne === 'aucune' ? 'Oui : aucune des deux règles de séparation ne s’applique à ces deux produits.' : `Oui : on les range séparément, car ${RAISONS_STOCK[d.bonne]}.` }
  : { ok: false, msg: d.bonne === 'aucune' ? 'Non : ni comburant avec inflammable, ni acide avec base : on peut les ranger ensemble.' : `Non : on doit les ranger séparément, car ${RAISONS_STOCK[d.bonne]}.` };
