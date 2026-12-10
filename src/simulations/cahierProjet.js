// ════════════════════════════════════════════════════════════════════════════
//  CAHIER DE PROJET (TSTL) — modèle de la maquette (page 402) : séances, demande de matériel, délai, produits à surveiller.
//  Aucune donnée réelle : tout est fabriqué. Pas d'accès au réseau, pas de nom d'élève (le site ne les connaît pas).
// ════════════════════════════════════════════════════════════════════════════

export const NB_SEANCES = 15;
// Une demande déposée moins de DELAI_ALERTE_JOURS jours avant la manipulation est signalée « tardive » (avertissement, jamais un blocage).
// Délai demandé par Nils pour les techniciennes (10/12/2026) : 2 jours.
export const DELAI_ALERTE_JOURS = 2;
// Date du jour de l'essai : fixe, pour que la maquette soit toujours la même (les vraies pages liront la date réelle)
export const DATE_DEMANDE_ESSAI = '2026-12-10';

export const STATUTS = { envoyee: 'Envoyée', validee: 'Validée', refusee: 'Refusée' };

const MS_JOUR = 86400000;
const enJours = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3]) / MS_JOUR;
};
// Nombre de jours entre la demande et la manipulation (null si une date manque ou n'est pas valide)
export function joursAvant(dateManip, dateDemande = DATE_DEMANDE_ESSAI) {
  const a = enJours(dateDemande), b = enJours(dateManip);
  return a === null || b === null ? null : Math.round(b - a);
}
export const demandeTardive = (dateManip, dateDemande = DATE_DEMANDE_ESSAI, delai = DELAI_ALERTE_JOURS) => {
  const j = joursAvant(dateManip, dateDemande);
  return j !== null && j < delai;
};
export const dateFr = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '')); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };

// Produits sur lesquels l'enseignant est prévenu au moment de valider (repris des fiches de sécurité du protocole d'hydrodistillation)
export const PRODUITS_A_SURVEILLER = [
  { motif: /cyclohexane/i, texte: 'très inflammable, nocif : sous hotte, sans flamme, gants et lunettes' },
  { motif: /hexane|heptane/i, texte: 'très inflammable, nocif : sous hotte, sans flamme, gants et lunettes' },
  { motif: /éthanol|ethanol/i, texte: 'très inflammable : sans flamme, ventilation' },
  { motif: /acétate d.éthyle|acetate d.ethyle/i, texte: 'très inflammable : sans flamme, ventilation' },
  { motif: /soude|hydroxyde de sodium|naoh/i, texte: 'corrosif : gants et lunettes' },
  { motif: /acide (chlorhydrique|sulfurique|nitrique)|hcl|h2so4/i, texte: 'corrosif : gants et lunettes' },
];
export function produitsASurveiller(solutions) {
  const vus = [];
  for (const s of solutions || []) {
    const hit = PRODUITS_A_SURVEILLER.find(p => p.motif.test(String(s.nom || '')));
    if (hit) vus.push({ nom: String(s.nom).trim(), texte: hit.texte });
  }
  return vus;
}

const nonVide = v => String(v ?? '').trim().length > 0;
export const ligneVerrerieValide = l => nonVide(l.nom) && Number.isFinite(Number(l.quantite)) && Number(l.quantite) >= 1;
export const ligneSolutionValide = l => nonVide(l.nom) && nonVide(l.quantite);
// Une demande est envoyable si elle a un titre, une date de manipulation, et au moins un article de verrerie ou de produit ;
// toute ligne commencée doit être complète (une ligne vide est ignorée).
export function demandeValide(d) {
  if (!d || !nonVide(d.titre) || joursAvant(d.dateManip) === null) return false;
  const verre = (d.verrerie || []).filter(l => nonVide(l.nom) || nonVide(l.volume) || nonVide(l.quantite));
  const prod = (d.solutions || []).filter(l => nonVide(l.nom) || nonVide(l.conc) || nonVide(l.quantite));
  if (verre.some(l => !ligneVerrerieValide(l)) || prod.some(l => !ligneSolutionValide(l))) return false;
  return verre.length + prod.length > 0;
}
export const lignesUtiles = {
  verrerie: d => (d.verrerie || []).filter(ligneVerrerieValide),
  solutions: d => (d.solutions || []).filter(ligneSolutionValide),
};

// ── Données de l'essai (groupe imaginaire, thème repris du cahier d'exemple : limonène des écorces de clémentine) ──────────────
export const GROUPE_ESSAI = {
  numero: 7,
  classe: 'TSTL 1',
  thematique: 'Extraction du limonène des écorces de clémentine',
  problematique: 'Comment la chimie permet-elle de créer une matière première pour la parfumerie à partir d’un déchet\u00a0?',
};

export const SEANCES_ESSAI = [
  { n: 1, date: '2026-09-24', etat: 'faite', objectifs: 'Constituer le groupe, choisir la thématique.',
    travail: 'Recherche des méthodes d’extraction : hydrodistillation et extraction par solvant. Pour les écorces de clémentine, l’hydrodistillation entraîne le limonène avec la vapeur d’eau.',
    sources: 'Cours de seconde ; site de l’académie.', ia: false, pense: 'Contacter un supermarché ou la cantine pour récupérer des écorces.' },
  { n: 2, date: '2026-11-19', etat: 'faite', objectifs: 'Choisir le solvant d’extraction et le type de fruit.',
    travail: 'Comparaison du cyclohexane, de l’acétate d’éthyle et de l’heptane (toxicité, inflammabilité). Choix de fruits non traités : 50 g de zeste coloré, sans la partie blanche.',
    sources: 'Fiches de sécurité des solvants ; un assistant d’IA pour une première liste de protocoles (à vérifier).', ia: true, pense: 'Écrire le protocole d’hydrodistillation et la liste du matériel.' },
  { n: 3, date: '2026-12-03', etat: 'faite', objectifs: 'Écrire le protocole d’hydrodistillation et la liste du matériel.',
    travail: 'Protocole rédigé avec nos mots : broyage des zestes, montage d’hydrodistillation, relargage au NaCl, extraction, séchage au MgSO₄, évaporation. Le montage est dessiné à la séance 4.',
    sources: 'Protocole du lycée ; notre cahier de séance 2.', ia: false, pense: 'Dessiner le montage et faire la demande de matériel pour la manipulation du 17 décembre.' },
  { n: 4, date: '2026-12-10', etat: 'encours', objectifs: 'Dessiner le montage et faire la demande de matériel pour la manipulation du 17 décembre.',
    travail: '', sources: '', ia: false, pense: '' },
];

export const DEMANDE_ESSAI = {
  titre: 'Hydrodistillation des écorces de clémentine',
  objectifs: 'Extraire l’huile essentielle de 50 g de zeste de clémentine, puis la séparer de l’hydrolat.',
  dateManip: '2026-12-17', heure: '14h00', matiere: 'CHIMIE',
  verrerie: [
    { nom: 'Ballon à fond rond', volume: '500 mL', quantite: '1' },
    { nom: 'Réfrigérant droit', volume: '', quantite: '1' },
    { nom: 'Ampoule à décanter', volume: '250 mL', quantite: '1' },
    { nom: 'Erlenmeyer', volume: '100 mL', quantite: '3' },
  ],
  solutions: [
    { nom: 'Chlorure de sodium (solide)', conc: '', quantite: 'environ 10 g' },
    { nom: 'Cyclohexane', conc: '', quantite: 'environ 30 mL' },
    { nom: 'Sulfate de magnésium anhydre (solide)', conc: '', quantite: 'environ 5 g' },
  ],
};

// Autres groupes de la classe, pour la vue de l'enseignant (nombre de séances rédigées sur 15, dernière activité)
export const AUTRES_GROUPES_ESSAI = [
  { numero: 1, theme: 'Savon à partir d’huile usagée', faites: 5, retour: 0 },
  { numero: 2, theme: 'Dosage de la vitamine C', faites: 4, retour: 1 },
  { numero: 3, theme: 'Colorants naturels', faites: 4, retour: 0 },
  { numero: 4, theme: 'Pile à base de fruits', faites: 3, retour: 2 },
  { numero: 5, theme: 'Désinfectant maison', faites: 5, retour: 0 },
  { numero: 6, theme: 'Cristallisation de l’alun', faites: 2, retour: 0 },
];
