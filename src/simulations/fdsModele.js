// Modèle de la simulation 361 « La fiche de données de sécurité (FDS) » (1re STL, SPCL, Chimie et développement durable : sécurité au laboratoire).
// Capacités visées (jamais affichées à l’élève) : relever sur une fiche de données de sécurité les données relatives à la toxicité des espèces chimiques ;
// analyser les consignes de sécurité (rubriques de la FDS : dangers, secours, stockage, protection individuelle, élimination).
// Données : les 16 rubriques réglementaires (règlement REACH, annexe II), quelques espèces courantes du laboratoire. Les valeurs de toxicité (DL50, VLEP) sont des
// ordres de grandeur d’après des fiches usuelles : à vérifier sur la FDS du fournisseur. La DL50 dépend de l’espèce, de la voie et du protocole d’essai.
import { PRODUITS as PE, PTXT, HTXT } from './etiquetteModele.js';

// Les 16 rubriques : [numéro, titre, ce qu’on y trouve, famille]. Familles (pour mémoriser) : 1 identité, 2 agir, 3 propriétés, 4 effets et déchets, 5 règles.
export const RUBRIQUES = [
  [1, 'Identification de la substance et de la société', 'nom du produit, usages, coordonnées du fournisseur, numéro d’appel d’urgence', 1],
  [2, 'Identification des dangers', 'classement du produit, pictogrammes, mention d’avertissement, mentions H et conseils P', 1],
  [3, 'Composition, informations sur les composants', 'nom, formule et numéro CAS des composants, pureté', 1],
  [4, 'Premiers secours', 'que faire selon la voie d’exposition : inhalation, peau, yeux, ingestion', 2],
  [5, 'Mesures de lutte contre l’incendie', 'moyens d’extinction adaptés, dangers particuliers', 2],
  [6, 'Mesures à prendre en cas de dispersion accidentelle', 'précautions, nettoyage d’un déversement', 2],
  [7, 'Manipulation et stockage', 'précautions de manipulation, conditions de stockage, incompatibilités', 2],
  [8, 'Contrôles de l’exposition, protection individuelle', 'valeurs limites d’exposition (VLEP), équipements de protection individuelle', 2],
  [9, 'Propriétés physiques et chimiques', 'état, température d’ébullition, point d’éclair, solubilité', 3],
  [10, 'Stabilité et réactivité', 'réactions dangereuses, produits incompatibles', 3],
  [11, 'Informations toxicologiques', 'effets sur la santé, toxicité aiguë (DL50, CL50)', 4],
  [12, 'Informations écologiques', 'toxicité pour le milieu aquatique, persistance', 4],
  [13, 'Considérations relatives à l’élimination', 'comment éliminer le produit et son emballage', 4],
  [14, 'Informations relatives au transport', 'numéro ONU, classe de danger pour le transport', 5],
  [15, 'Informations relatives à la réglementation', 'textes applicables au produit', 5],
  [16, 'Autres informations', 'date de révision, liste des abréviations', 5],
];
export const COUL_RUB = { 1: '#0369a1', 2: '#c2410c', 3: '#6d28d9', 4: '#b91c1c', 5: '#475569' };
export const FAMILLES_RUB = { 1: 'Qui est-ce ? (1 à 3)', 2: 'Que faire ? (4 à 8)', 3: 'Propriétés (9 et 10)', 4: 'Effets et déchets (11 à 13)', 5: 'Transport et textes (14 à 16)' };
// Pour un élève : la question à laquelle chaque rubrique répond, et des situations concrètes avec la rubrique à consulter.
export const QUESTION_RUB = [
  'Qui est ce produit ? Qui l’a fabriqué ? Qui appeler en urgence ?', 'Quels sont ses dangers ? (comme sur l’étiquette)', 'De quoi est-il fait ? Quelle est sa pureté ?',
  'Que faire si quelqu’un est touché (yeux, peau, ingestion, inhalation) ?', 'Avec quoi éteindre un incendie ?', 'Que faire si le flacon se renverse ?',
  'Comment le manipuler et le ranger ?', 'Quelle protection porter ? Quelle concentration tolérée dans l’air ?', 'Quelles sont ses propriétés : état, point d’éclair… ?',
  'Avec quoi réagit-il dangereusement ?', 'Quels effets sur la santé ? À quelle dose est-il mortel ?', 'Quels effets sur la nature : eau, poissons ?',
  'Comment s’en débarrasser ?', 'Comment le transporter ?', 'Quels textes de loi s’appliquent ?', 'Date de la fiche, abréviations',
];
export const SITUATIONS = [
  ['Un camarade a avalé un peu de produit : que faire ?', 4], ['Quels gants et quelles lunettes dois-je porter ?', 8], ['Le produit prend feu : avec quoi l’éteindre ?', 5],
  ['Le flacon se renverse sur la paillasse : que faire ?', 6], ['Comment et où ranger le flacon ?', 7], ['Le produit est-il très toxique ?', 11],
  ['Quelle concentration dans l’air est tolérée ?', 8], ['Peut-on en verser dans l’évier ?', 13], ['Le produit peut-il polluer une rivière ?', 12],
  ['Quels pictogrammes et quelle mention sur le flacon ?', 2], ['Quel est son numéro CAS ?', 3],
];
// Aide à la lecture de chaque rubrique détaillée
export const LIRE = {
  2: 'Mêmes pictogrammes et mêmes mentions H que sur l’étiquette : la FDS les reprend.', 4: 'Repérez la voie d’exposition (yeux, peau, ingestion, inhalation) puis le geste à faire.',
  7: 'Les conseils P2xx (prévention) et P4xx (stockage) se retrouvent ici : précautions avant et pendant l’emploi, et rangement.', 8: 'VLEP 8 h : moyenne sur une journée de travail. Court terme : pic de 15 minutes, plus haut. ppm et mg/m³ : la même limite.',
  11: 'Une DL50 petite signifie un produit très toxique. On compare des DL50 de même voie et de même espèce.', 12: 'Dit si le produit est dangereux pour les poissons et l’eau : c’est la raison du pictogramme « environnement ».',
  13: 'Jamais à l’évier : un produit dangereux part dans une filière de déchets, indiquée ici.',
};
export const titreRub = n => RUBRIQUES[n - 1][1];
export const courtRub = n => ['Identification', 'Dangers', 'Composition', 'Premiers secours', 'Incendie', 'Dispersion accidentelle', 'Manipulation et stockage', 'Protection individuelle', 'Propriétés physiques', 'Stabilité et réactivité', 'Toxicologie', 'Écologie', 'Élimination', 'Transport', 'Réglementation', 'Autres informations'][n - 1];

// Produits de la FDS : on réutilise le classement (pictogrammes, mentions H, conseils P) de la simulation 360, et on ajoute les données propres à la FDS.
//  dl50 : toxicité aiguë par ingestion chez le rat, en mg de produit par kg de masse de l’animal. vlep : valeur limite d’exposition professionnelle dans l’air,
//  h8 (moyenne sur 8 heures) et ct (court terme, 15 minutes), chacune en ppm et en mg/m³ ; null quand la valeur n’est pas reprise dans cet extrait.
export const FDS = {
  ethanol: { k: 'ethanol', cas: '64-17-5', dl50: 7060, vlep: null, filiere: 'solvant organique non halogéné' },
  acetone: { k: 'acetone', cas: '67-64-1', dl50: 5800, vlep: { h8: [500, 1210], ct: [1000, 2420] }, filiere: 'solvant organique non halogéné' },
  dcm: { k: 'dcm', cas: '75-09-2', dl50: 1600, vlep: { h8: [50, 178], ct: [100, 356] }, filiere: 'solvant organique halogéné' },
  methanol: { k: 'methanol', cas: '67-56-1', dl50: 5600, vlep: { h8: [200, 260], ct: [1000, 1300] }, filiere: 'solvant organique non halogéné' },
  cyclohexane: { k: 'cyclohexane', cas: '110-82-7', dl50: null, vlep: null, filiere: 'solvant organique non halogéné' },
  kmno4: { k: 'kmno4', cas: '7722-64-7', dl50: 1090, vlep: null, filiere: 'déchet oxydant (ne pas mélanger aux solvants)' },
};
export const IDFDS = Object.keys(FDS);
// Produits dont la DL50 sert à comparer des toxicités : méthanol exclu (très toxique pour l’homme alors que sa DL50 chez le rat est élevée : l’espèce compte).
export const COMPARABLES = ['ethanol', 'acetone', 'dcm', 'kmno4'];
export const VLEP_PRODUITS = ['acetone', 'dcm', 'methanol'];
export const nomF = k => PE[k].nom;
export const formF = k => PE[k].f;

// ---------- contenu d’une rubrique pour un produit : tableau de lignes [libellé, valeur] ----------
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const vlepTexte = v => `${fmt(v[0])} ppm (${fmt(v[1])} mg/m³)`;
export function contenu(k, n) {
  const P = PE[k], F = FDS[k], pas = '—';
  switch (n) {
    case 1: return [['Nom du produit', P.nom], ['Usage identifié', 'réactif ou solvant de laboratoire']];
    case 2: return [['Mention d’avertissement', P.mention], ['Mentions de danger', P.h.map(h => `${h.replace(/\+/g, ' + ')} : ${HTXT[h][0]}`).join(' ')]];
    case 3: return [['Substance', `${P.nom} (${P.f})`], ['Numéro CAS', F.cas]];
    case 4: { const t = P.p.filter(c => c[1] === '3').map(c => `${c.replace(/\+/g, ' + ')} : ${PTXT[c]}`); return t.length ? t.map((x, i) => [i ? '' : 'Conseils d’intervention', x]) : [['Conseils d’intervention', 'consulter un médecin en cas de gêne']]; }
    case 7: { const t = P.p.filter(c => c[1] === '2' || c[1] === '4').map(c => `${c.replace(/\+/g, ' + ')} : ${PTXT[c]}`); return t.map((x, i) => [i ? '' : 'Précautions et stockage', x]); }
    case 8: {
      const l = [];
      l.push(['VLEP, moyenne sur 8 h', F.vlep ? vlepTexte(F.vlep.h8) : 'non reprise dans cet extrait']);
      if (F.vlep) l.push(['VLEP, court terme (15 min)', vlepTexte(F.vlep.ct)]);
      l.push(['Protection individuelle', P.p.includes('P280') ? 'gants, vêtements de protection, lunettes ou écran facial (P280)' : 'lunettes de protection et blouse en usage courant']);
      return l;
    }
    case 9: return [['État physique', P.etat]];
    case 11: {
      const l = [];
      l.push(['Toxicité aiguë par voie orale', F.dl50 ? `DL50 : ${fmt(F.dl50)} mg/kg (rat)` : 'valeur non reprise dans cet extrait']);
      return l;
    }
    case 12: return [['Milieu aquatique', P.h.includes('H410') ? 'très toxique pour les organismes aquatiques (H410)' : 'non classé dangereux pour le milieu aquatique dans cet extrait']];
    case 13: return [['Élimination', `déchet dangereux : filière « ${F.filiere} », installation agréée (P501) ; jamais à l’évier`]];
    default: return [['Contenu', pas]];
  }
}
// Rubriques détaillées dans la simulation ; les autres montrent seulement ce qu’on y trouve.
export const DETAILLEES = [1, 2, 3, 4, 7, 8, 9, 11, 12, 13];

// ---------- toxicité ----------
export const plusToxique = (a, b) => FDS[a].dl50 < FDS[b].dl50 ? a : b;
export const doseMg = (k, masseG) => FDS[k].dl50 * masseG / 1000;        // dose correspondant à la DL50 pour un animal de masse donnée, en mg
export const pourcentVlep = (c, vlep) => c / vlep * 100;
// Conversion ppm → mg/m³ pour un gaz à 20 °C sous 1 atm (volume molaire 24,0 L/mol) : exploration seulement.
export const VM = 24.0;
export const ppmEnMg = (ppm, M) => ppm * M / VM;
export const mgEnPpm = (mg, M) => mg * VM / M;
export const MASSE_MOLAIRE = { acetone: 58.08, dcm: 84.93, methanol: 32.04 };

// ---------- défis ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const SUJETS = [
  ['les gestes de premiers secours après une projection', 4], ['les équipements de protection individuelle à porter', 8], ['la valeur limite d’exposition dans l’air', 8],
  ['la dose létale DL50', 11], ['le numéro CAS et la formule du composé', 3], ['les pictogrammes et les mentions H et P', 2], ['la façon d’éliminer le produit', 13],
  ['le caractère dangereux pour les poissons', 12], ['les conditions de stockage', 7], ['l’état physique et le point d’éclair', 9], ['les moyens d’extinction d’un incendie', 5], ['le numéro d’appel d’urgence du fournisseur', 1],
];
// Défi 1 : à quelle rubrique chercher une information ?
export function tirageRubrique() {
  const [q, n] = pick(SUJETS);
  const amb = { 8: [7, 11], 7: [8], 4: [6], 6: [4], 5: [6], 13: [12], 12: [13], 11: [12] }[n] || [];
  const autres = melange([...Array(16)].map((_, i) => i + 1).filter(x => x !== n && !amb.includes(x))).slice(0, 3);
  return { q, bonne: n, opts: melange([n, ...autres]) };
}
export const diagRubrique = (d, rep) => rep === d.bonne ? { ok: true, msg: `Oui : c’est la rubrique ${d.bonne}, « ${titreRub(d.bonne)} ».` } : { ok: false, msg: `Non : c’est la rubrique ${d.bonne}, « ${titreRub(d.bonne)} ».` };
// Défi 2 : comparer deux toxicités à partir de deux extraits de FDS
export function tirageToxicite() {
  const [a, b] = melange(COMPARABLES).slice(0, 2);
  return { a, b, bonne: plusToxique(a, b) };
}
export const diagToxicite = (d, rep) => rep === d.bonne ? { ok: true, msg: `Oui : ${nomF(d.bonne).toLowerCase()} a la plus petite DL50 (${fmt(FDS[d.bonne].dl50)} mg/kg) : il faut moins de produit pour tuer la moitié des animaux.` }
  : { ok: false, msg: `Non : ${nomF(d.bonne).toLowerCase()} a la plus petite DL50 (${fmt(FDS[d.bonne].dl50)} mg/kg), donc il est plus toxique par ingestion.` };
export { fmt };
