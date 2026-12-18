// ====================================================
//  Modèle de la simulation 458 « Protocole de synthèse : montages, sécurité et rendement » (BTS MC, S6 Synthèse).
//  Capacités visées (texte exact) : en tête de ProtoSynBts.jsx.
//  VALEURS RÉELLES : masses molaires (acide salicylique 138,12 g/mol ; anhydride éthanoïque 102,09 g/mol, masse volumique 1,08 g/mL ;
//  acide acétylsalicylique 180,16 g/mol) ; températures de fusion (aspirine ≈ 135 °C, acide salicylique ≈ 159 °C) ;
//  températures d’ébullition (éthanoate d’éthyle 77 °C, cyclohexane 81 °C, eau 100 °C, heptane 98 °C) ;
//  pictogrammes de l’anhydride éthanoïque (au moins SGH02 inflammable, SGH05 corrosif) et de l’acide sulfurique concentré (SGH05).
//  VALEURS FICTIVES : protocole rédigé pour la simulation (quantités usuelles d’une synthèse d’aspirine de TP), masse obtenue,
//  pertes de l’atelier « Suivre le protocole » (ordres de grandeur illustratifs).
//  Hypothèses : réaction supposée totale (stœchiométrie 1 : 1) ; rendement calculé sur le produit purifié et sec.
// ====================================================
import { EXERCICES } from './exosMontages.js';
import { referenceMontage } from './montageExo.js';

export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

// ---------- données de l’aspirine (parcours) ----------
export const M_AS = 138.12, M_ANH = 102.09, RHO_ANH = 1.08, M_ASP = 180.16;
export const m_AS = 5.00, V_ANH = 7.0;
export const n_AS = Math.round((m_AS / M_AS) * 1e4) / 1e4;                 // 0,0362 mol
export const n_ANH = Math.round((V_ANH * RHO_ANH / M_ANH) * 1e4) / 1e4;    // 0,0741 mol
export const m_EXP = 4.90;                                                   // masse d’aspirine purifiée et sèche (fictive)
export const rendement = (mExp, nLim, Mprod) => (nLim > 0 && Mprod > 0 && mExp >= 0 ? mExp / (nLim * Mprod) : NaN);
export const ETA = rendement(m_EXP, n_AS, M_ASP);                            // ≈ 0,751

// protocole (rédigé pour la simulation) et nature de chaque étape
export const PROTOCOLE = [
  { txt: 'Sous la hotte, introduire dans un ballon sec de 100 mL : 5,00 g d’acide salicylique, 7,0 mL d’anhydride éthanoïque, puis 5 gouttes d’acide sulfurique concentré.', nature: 'transformation' },
  { txt: 'Adapter un réfrigérant à eau ; chauffer 20 min au bain-marie à 60 °C, sous agitation.', nature: 'transformation' },
  { txt: 'Laisser refroidir, puis ajouter lentement 50 mL d’eau glacée : l’aspirine cristallise.', nature: 'séparation' },
  { txt: 'Filtrer sous vide sur Büchner ; rincer les cristaux à l’eau glacée.', nature: 'séparation' },
  { txt: 'Recristalliser dans un mélange eau-éthanol.', nature: 'purification' },
  { txt: 'Sécher à l’étuve, peser ; mesurer la température de fusion au banc Kofler et réaliser une CCM.', nature: 'identification' },
];
export const NATURES = { transformation: 'Transformation', 'séparation': 'Séparation', purification: 'Purification', identification: 'Identification' };
export const COUL_NATURE = { transformation: '#b45309', 'séparation': '#0369a1', purification: '#7c3aed', identification: '#15803d' };

// ---------- atelier « Suivre le protocole » : choix de l’opérateur et masse obtenue (illustratif) ----------
//  part transformée et isolée du brut : 0,92 ; rinçage : glacé 0,97 / tiède 0,80 ; recristallisation : minimum de solvant 0,86 / excès 0,58 /
//  omise 1 (produit impur) ; séchage incomplet : la masse pesée contient de l’eau (× 1,35).
export const CHOIX = {
  rincage: { glace: 0.97, tiede: 0.80 },
  recrist: { juste: 0.842, exces: 0.58, sans: 1 },
  sechage: { complet: 1, incomplet: 1.35 },
};
export function atelier({ rincage = 'glace', recrist = 'juste', sechage = 'complet' } = {}) {
  const r = CHOIX.rincage[rincage] ?? 0.97, c = CHOIX.recrist[recrist] ?? 0.86, s = CHOIX.sechage[sechage] ?? 1;
  const mth = n_AS * M_ASP;
  const mSec = mth * 0.92 * r * c;
  const mPesee = mSec * s;
  const pur = recrist !== 'sans';
  return { mth, mSec, mPesee, eta: mPesee / mth, etaVrai: mSec / mth, pur, sec: sechage === 'complet',
    tf: pur ? '134 à 136 °C' : '118 à 130 °C', ccm: pur ? 1 : 2 };
}
export const ETAPES_ATELIER = ['Introduire les réactifs (hotte)', 'Chauffer 20 min à 60 °C', 'Refroidir, ajouter l’eau glacée', 'Filtrer sur Büchner, rincer', 'Recristalliser', 'Sécher, peser, contrôler'];

// ---------- montages : construire pièce par pièce ----------
//  ex : exercice de montage (exosMontages.js) dont on reprend le montage de référence et les raisons de refus des intrus ;
//  anim : ce qui fonctionne quand on lance le montage.
export const MONTAGES = {
  reflux: { nom: 'Chauffage à reflux', ex: 'syn2gt-schema-montage', anim: 'reflux',
    but: 'Chauffer longtemps sans perdre de matière : les vapeurs se condensent dans le réfrigérant et retombent dans le ballon.' },
  coulee: { nom: 'Reflux avec ampoule de coulée', ex: 'stlsyn-montage-coulee', anim: 'coulee',
    but: 'Ajouter un réactif goutte à goutte pendant le chauffage, sans ouvrir le montage, en suivant la température.' },
  froid: { nom: 'Ajout à froid, à l’abri de l’humidité', ex: 'btsmont-acylation-froid', anim: 'froid',
    but: 'Garder le milieu vers 0 °C pendant un ajout très exothermique ; le tube de garde arrête l’humidité de l’air.' },
  dean: { nom: 'Montage de Dean-Stark', ex: 'btsmont-deanstark-acetal', anim: 'dean',
    but: 'Retirer l’eau formée au fur et à mesure : elle s’accumule au fond du tube gradué, le solvant retourne dans le ballon.' },
  simple: { nom: 'Distillation simple', ex: 'dsimple-montage', anim: 'distil',
    but: 'Séparer un liquide volatil d’une espèce beaucoup moins volatile.' },
  fract: { nom: 'Distillation fractionnée', ex: 'btsmont-fractionnee', anim: 'distil',
    but: 'Séparer deux liquides miscibles de températures d’ébullition proches.' },
};
export const ORDRE_MONTAGES = ['reflux', 'coulee', 'froid', 'dean', 'simple', 'fract'];
const etapeMontage = exId => { const e = EXERCICES.find(x => x.id === exId); return e ? e.construire().etapes.find(x => x.type === 'montage') : null; };
// Contexte du montage (énoncé de l’exercice de montage correspondant)
export function enonceMontage(cle) { const e = EXERCICES.find(x => x.id === MONTAGES[cle].ex); return e ? e.construire().enonce : ''; }
// Plan de construction d’un montage : étapes (pièce + pièce hôte), montage de référence complet, pièces proposées, raisons des intrus
export function planMontage(cle) {
  const st = etapeMontage(MONTAGES[cle].ex);
  const ref = referenceMontage(st);                       // uid = rang dans le plan + 1
  const etapes = st.reference.map(([v, , acc], i) => {
    let hv = null;
    if (acc[0] === 'sur' || acc[0] === 'potence' || acc[0] === 'elevateur') hv = acc[1];
    if (acc[0] === 'eau') hv = st.reference.some(r => r[0] === 'refrigerantBoules') ? 'refrigerantBoules' : 'refrigerant';
    let hote = null;
    if (hv) for (let j = i - 1; j >= 0; j--) if (st.reference[j][0] === hv) { hote = j; break; }
    return { i, v, hote, uid: i + 1 };
  });
  const utiles = new Set(st.reference.map(r => r[0]));
  const intrus = {};
  for (const [v] of st.pieces) if (!utiles.has(v)) {
    const r = st.regles.find(x => x.id === `intrus-${v}`);
    intrus[v] = r ? r.msgs[1] : null;
  }
  const proposees = [...new Set(st.pieces.map(p => p[0]))];
  return { cle, etapes, ref, proposees, intrus };
}
// Essayer d’ajouter une pièce v à un montage dont les étapes `faites` (indices) sont posées.
// Renvoie { ok, etape } ou { ok: false, raison }.
export const RAISON_GENERALE = {
  bouchon: 'Pas de bouchon : un montage chauffé ne doit jamais être fermé, la pression monterait et la verrerie pourrait éclater.',
  bunsen: 'Pas de flamme : les vapeurs organiques sont inflammables ; on chauffe avec un chauffe-ballon ou un bain.',
  becher: 'Un bécher est ouvert : on n’y fixe rien et les vapeurs s’échappent.',
  erlenmeyer: 'Pas d’erlenmeyer ici : il ne sert qu’à recueillir un distillat.',
  ampoule: 'L’ampoule à décanter sert à séparer deux phases liquides, pas à ajouter un réactif pendant le chauffage.',
};
export function essayer(plan, faites, v) {
  const fait = new Set(faites);
  const libres = plan.etapes.filter(e => e.v === v && !fait.has(e.i));
  if (!plan.etapes.some(e => e.v === v)) return { ok: false, raison: plan.intrus[v] || RAISON_GENERALE[v] || 'Cette pièce ne sert pas dans ce montage.' };
  if (!libres.length) return { ok: false, raison: 'Cette pièce est déjà en place.' };
  const e = libres.find(x => x.hote === null || fait.has(x.hote));
  if (!e) { const h = plan.etapes[libres[0].hote]; return { ok: false, raison: `Pas encore : il faut d’abord poser la pièce sur laquelle elle se fixe (${NOM_PIECE[h.v] || h.v}).`, attend: h.v }; }
  return { ok: true, etape: e.i };
}
export const NOM_PIECE = {
  elevateur: 'support élévateur', chauffeBallon: 'chauffe-ballon', ballon: 'ballon à fond rond', tricol: 'ballon tricol', pierrePonce: 'pierre ponce',
  refrigerant: 'réfrigérant à eau', refrigerantBoules: 'réfrigérant à boules', potence: 'pince et potence', eauIn: 'arrivée d’eau', eauOut: 'sortie d’eau',
  ampouleCoulee: 'ampoule de coulée', thermometre: 'thermomètre', agitateur: 'agitateur magnétique', bainGlace: 'bain eau-glace', barreau: 'barreau aimanté',
  tubeGarde: 'tube de garde', deanStark: 'appareil de Dean-Stark', coude: 'tête de distillation', erlenmeyer: 'erlenmeyer', vigreux: 'colonne de Vigreux',
  becher: 'bécher', bunsen: 'bec Bunsen', bouchon: 'bouchon', ampoule: 'ampoule à décanter',
};

// ---------- défi « choisir le montage » ----------
export const SITUATIONS = [
  { id: 's-reflux', m: 'reflux', txt: 'Chauffer 1 h un mélange à l’ébullition du solvant (78 °C), sans rien perdre et sans rien ajouter en cours de route.' },
  { id: 's-coulee', m: 'coulee', txt: 'Ajouter goutte à goutte un réactif liquide à un mélange chauffé à reflux, en suivant la température du milieu.' },
  { id: 's-froid', m: 'froid', txt: 'Ajouter un chlorure d’acyle à une amine vers 0 °C : transformation très exothermique ; le chlorure d’acyle réagit aussi avec l’eau de l’air.' },
  { id: 's-dean', m: 'dean', txt: 'Estérification limitée par un équilibre, dans le cyclohexane à reflux : on veut un rendement élevé en retirant l’eau formée.' },
  { id: 's-fract', m: 'fract', txt: 'Séparer un mélange de deux liquides miscibles dont les températures d’ébullition valent 81 °C et 98 °C.' },
  { id: 's-simple', m: 'simple', txt: 'Récupérer l’éthanoate d’éthyle (ébullition 77 °C) d’une solution d’un produit très peu volatil (ébullition 260 °C).' },
];
export const hasard = (g = Date.now() % 2147483647) => { let s = g || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
const melanger = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function tirageMontage(r, exclure = null) {
  let s; let k = 0;
  do { s = SITUATIONS[Math.floor(r() * SITUATIONS.length)]; k++; } while (exclure && s.id === exclure && k < 20);
  const autres = melanger(ORDRE_MONTAGES.filter(x => x !== s.m), r).slice(0, 3);
  return { sit: s.id, bon: s.m, options: melanger([s.m, ...autres], r) };
}

// ---------- défi « rendement anormal » : observations du cahier → cause ----------
export const CAUSES = {
  humide: { nom: 'Le produit n’était pas sec quand on l’a pesé', expl: 'De l’eau restait dans les cristaux : la masse pesée est trop grande, le rendement apparent peut dépasser 100 %. On sèche jusqu’à masse constante.' },
  tiede: { nom: 'Les cristaux ont été rincés à l’eau tiède', expl: 'L’aspirine est plus soluble à chaud : une partie est passée dans le filtrat. On rince à l’eau glacée, en petite quantité.' },
  exces: { nom: 'Trop de solvant pour la recristallisation', expl: 'Avec trop de solvant, une grande partie du produit reste dissoute à froid : on dissout à chaud dans le minimum de solvant.' },
  impur: { nom: 'Le produit n’a pas été purifié', expl: 'Le produit brut contient encore de l’acide salicylique : température de fusion plus basse et étalée, deux taches en CCM. On recristallise.' },
};
export const OBS = {
  humide: ['Les cristaux pesés sont collants.', 'Remis 10 min à l’étuve, ils perdent encore de la masse.', 'Température de fusion : 134 à 136 °C.'],
  tiede: ['Le filtrat, refroidi dans la glace, se trouble : des cristaux y apparaissent.', 'Température de fusion : 134 à 136 °C ; une seule tache en CCM.'],
  exces: ['Cahier : « dissous dans 60 mL de mélange eau-éthanol chaud » ; le protocole en prévoyait 15 mL.', 'Température de fusion : 134 à 136 °C ; une seule tache en CCM.'],
  impur: ['Température de fusion : de 118 à 130 °C, étalée.', 'CCM : deux taches, dont une au niveau de l’acide salicylique.'],
};
export const ORDRE_CAUSES = ['humide', 'tiede', 'exces', 'impur'];
const BASE_CAUSE = { humide: { recrist: 'juste', rincage: 'glace', sechage: 'incomplet' }, tiede: { recrist: 'juste', rincage: 'tiede', sechage: 'complet' }, exces: { recrist: 'exces', rincage: 'glace', sechage: 'complet' }, impur: { recrist: 'sans', rincage: 'glace', sechage: 'complet' } };
export function tirageEcart(r) {
  const c = ORDRE_CAUSES[Math.floor(r() * ORDRE_CAUSES.length)];
  const a = atelier(BASE_CAUSE[c]);
  return { cause: c, eta: a.eta, obs: OBS[c], options: melanger(ORDRE_CAUSES, r) };
}
