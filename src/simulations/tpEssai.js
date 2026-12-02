// ═══════════════════════════════════════════════════════════════════════════
//  ESSAI DU TP À RENDRE (page 358) : logique pure, sans React ni réseau.
//  Une classe imaginaire de 30 élèves. L'enseignant publie et corrige dans la VRAIE fiche de devoir (MaClasse.jsx),
//  branchée sur ce faux serveur ; l'élève 7 est joué par le visiteur ; les 29 autres avancent tout seuls,
//  toujours de la même façon (le scénario reste lisible).
//  Exemple de TP : titrage pH-métrique d'un vinaigre dilué 10 fois (mêmes mesures que compteRenduEssai.js).
//  Hypothèses de l'exemple : Va = 20,0 mL de vinaigre dilué, soude à cb = 0,100 mol·L⁻¹, équivalence lue à VE = 15,0 mL
//  → ca = cb × VE / Va = 7,50×10⁻² mol·L⁻¹ (vinaigre pur : 0,750 mol·L⁻¹, soit environ 45 g·L⁻¹ d'acide éthanoïque).
// ═══════════════════════════════════════════════════════════════════════════

export const NB_ELEVES_ESSAI_TP = 30;
export const NUM_SUIVI_TP = 7;
export const ELEVE_SUIVI_TP = `essai-${NUM_SUIVI_TP}`;
export const ELEVES_ESSAI_TP = Array.from({ length: NB_ELEVES_ESSAI_TP }, (_, i) => ({ eleve: `essai-${i + 1}`, identifiant: `Élève ${i + 1}` }));

export const ID_DEVOIR_TP = 'tp-essai';
export const DOC_MESURES = 'doc-mesures', DOC_CR = 'doc-cr';
export const TITRE_TP = 'TP · Titrage d’un vinaigre';
export const CONSIGNE_TP = 'Titrer Va = 20,0 mL de vinaigre dilué 10 fois par la soude (cb = 0,100 mol·L⁻¹), en relevant le pH.\n'
  + 'Notez vos mesures dans « Mes mesures », tracez pH = f(V), puis ajoutez la courbe au compte rendu et rédigez.';
export const PARTIES_CR = ['Objectif', 'Mesures', 'Exploitation', 'Conclusion'];
// V (mL), pH : calculés pour un acide faible (pKa = 4,76) puis arrondis comme une lecture de pH-mètre ;
// mesures resserrées autour de l'équivalence (14,5 et 15,5 mL), comme on le demande en TP
export const MESURES_TP = [[0, 2.9], [2, 3.9], [4, 4.3], [6, 4.6], [8, 4.8], [10, 5.1], [12, 5.4], [14, 5.9], [14.5, 6.2], [15, 8.6], [15.5, 11.0], [16, 11.3], [18, 11.8], [20, 12.0]];
export const virgule = x => String(x).replace('.', ',');

// Ce que l'élève 7 a écrit autour de son graphique (la figure arrive dans « Exploitation » quand il clique)
export const TEXTE_ELEVE_TP = {
  Objectif: 'Déterminer la concentration en acide éthanoïque du vinaigre dilué 10 fois.',
  Mesures: 'On verse la soude progressivement en relevant le pH ; les mesures sont dans « Mes mesures ».',
  Exploitation: 'Le saut de pH se produit vers 15 mL. Par la méthode des tangentes : VE = 15,0 mL.',
  Conclusion: 'À l’équivalence, ca × Va = cb × VE, donc ca = 0,100 × 15,0 / 20,0 = 0,075 mol/L.',
};
// Retour proposé au professeur (il peut le modifier) : il porte sur une vraie faiblesse de la copie
export const RETOUR_PROPOSE_TP = 'Courbe propre et équivalence bien repérée.\n'
  + 'Attention aux chiffres significatifs : les données en ont 3, donc ca = 7,50×10⁻² mol·L⁻¹.\n'
  + 'Et la concentration du vinaigre pur ?';

const MS_H = 3600000, MS_J = 24 * MS_H;
// Date limite : dans 7 jours, à 18 h
export function echeanceTP(maintenant = new Date()) {
  const d = new Date(maintenant.getTime() + 7 * MS_J); d.setHours(18, 0, 0, 0);
  return d.toISOString();
}

// Ce que font les 29 autres élèves « le lendemain soir » (rangs dans la classe, l'élève 7 exclu)
export const AUTRES_TP = {
  rendu: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 17, 18, 19, 21, 22, 24, 26],   // 20
  en_cours: [12, 16, 20, 25, 28],                                                   // 5
  ouvert: [23, 29],                                                                 // 2
  // pas commencé : 27, 30
};

const clone = x => JSON.parse(JSON.stringify(x));

// Faux serveur : mêmes fonctions (et mêmes réponses) que COURS dans grapheurClasse.js, pour la fiche de devoir
export function creerCoursEssai(maintenant = new Date()) {
  const t0 = maintenant.getTime();
  let decalage = 0, n = 0;
  const iso = (ms = 0) => new Date(t0 + decalage + ms + (n++)).toISOString();   // n : deux instants jamais égaux
  const ecouteurs = new Set();
  const prevenir = (quoi, info) => ecouteurs.forEach(f => f(quoi, info));
  const devoir = {
    id: ID_DEVOIR_TP, titre: TITRE_TP, consigne: CONSIGNE_TP, echeance: echeanceTP(maintenant), cibles: null, cles: [], sans_correction: false,
    publie_le: null, cree_le: new Date(t0).toISOString(),
    docs: [
      { id: DOC_MESURES, titre: 'Mes mesures (titrage)', outil: 'tableur', mode: 'copie', source: 'src-mesures', source_existe: true },
      { id: DOC_CR, titre: 'Compte rendu · Titrage d’un vinaigre', outil: 'texte', mode: 'copie', source: 'src-cr', source_existe: true },
    ],
    eleves: ELEVES_ESSAI_TP.map(e => ({ ...e, copies: {}, rendu_le: null, retour_le: null, retour: '', niveau: '', groupe: null })),
  };
  const ligne = id => devoir.eleves.find(e => e.eleve === id);
  const copier = (e, doc, version) => { e.copies[doc] = { id: `${e.eleve}|${doc}`, version, maj: iso() }; };
  const doc = id => devoir.docs.find(x => x.id === id);
  // Le retour proposé n'est qu'un brouillon : il préremplit le formulaire du professeur pour l'élève suivi
  ligne(ELEVE_SUIVI_TP).retour = RETOUR_PROPOSE_TP;

  return {
    // ── API de la fiche (COURS) ──
    detail: async () => clone(devoir),
    eleves: async () => ELEVES_ESSAI_TP.map(e => ({ ...e })),
    creer: async () => devoir.id,
    modifier: async (id, titre, consigne, echeance, cibles) => { Object.assign(devoir, { titre, consigne, echeance, cibles }); },
    cles: async (id, cles) => { devoir.cles = cles || []; },
    sansCorrection: async (id, oui) => { devoir.sans_correction = !!oui; },
    publier: async (id, oui = true) => { devoir.publie_le = oui ? iso() : null; prevenir('publier', oui); },
    docMode: async (id, mode) => { const x = doc(id); if (x) x.mode = mode; },
    docOrdre: async (id, ids) => { devoir.docs = ids.map(doc).filter(Boolean); },
    docRetirer: async id => { devoir.docs = devoir.docs.filter(x => x.id !== id); },
    docAjouter: async () => { throw new Error('Dans l’essai, les documents sont déjà choisis.'); },
    retour: async (dv, eleve, retour, niveau, renvoyer = false) => {
      const e = ligne(eleve); if (!e) return;
      Object.assign(e, { retour, niveau, retour_le: iso(1000) });
      if (renvoyer) e.rendu_le = null;
      prevenir('retour', { eleve, renvoyer });
    },
    niveau: async (dv, eleve, niveau) => { const e = ligne(eleve); if (e) e.niveau = niveau; },
    // ── Pour la scène ──
    etat: () => clone(devoir),
    ecouter: f => { ecouteurs.add(f); return () => ecouteurs.delete(f); },
    // l'élève suivi : ouvre ses documents (copies créées), modifie, rend
    ouvrirEleve: id => { const e = ligne(id); for (const x of devoir.docs) if (!e.copies[x.id]) copier(e, x.id, 1); prevenir('eleve', id); },
    modifierEleve: (id, d) => { const e = ligne(id); copier(e, d, Math.max(2, (e.copies[d]?.version || 1) + 1)); prevenir('eleve', id); },
    rendreEleve: id => { const e = ligne(id); e.rendu_le = iso(); prevenir('eleve', id); },
    // le temps passe : les autres élèves avancent (toujours de la même façon)
    avancer: (jours = 1) => {
      const soir = new Date(t0); soir.setDate(soir.getDate() + jours); soir.setHours(20, 30, 0, 0);
      decalage = soir.getTime() - t0;   // « le lendemain soir », 20 h 30
      const de = rang => ligne(`essai-${rang}`);
      // rendus étalés dans l'après-midi et la soirée (entre 16 h et 20 h environ)
      AUTRES_TP.rendu.forEach((r, i) => { const e = de(r); copier(e, DOC_MESURES, 3 + (i % 4)); copier(e, DOC_CR, 4 + (i % 5)); e.rendu_le = iso(-(((i * 37) % 240) + 20) * 60000); });
      AUTRES_TP.en_cours.forEach((r, i) => { const e = de(r); copier(e, DOC_MESURES, 2 + i); copier(e, DOC_CR, 1 + (i % 2)); });
      AUTRES_TP.ouvert.forEach(r => { const e = de(r); copier(e, DOC_MESURES, 1); copier(e, DOC_CR, 1); });
      prevenir('avancer', jours);
    },
  };
}

// Le devoir tel que le voit l'élève suivi dans « Mes devoirs » (même forme que cours_devoirs_eleve)
export function devoirDeLEleve(devoir, eleve = ELEVE_SUIVI_TP) {
  const e = devoir.eleves.find(x => x.eleve === eleve) || {};
  return {
    id: devoir.id, titre: devoir.titre, consigne: devoir.consigne, echeance: devoir.echeance, cree_le: devoir.publie_le || devoir.cree_le, cles: [],
    rendu_le: e.rendu_le || null, retour_le: e.retour_le || null, retour: e.retour_le ? e.retour : '', niveau: e.retour_le ? e.niveau : '', groupe: null,
    docs: devoir.docs.map(x => ({ id: x.id, titre: x.titre, outil: x.outil, mode: x.mode, commence: !!(e.copies && e.copies[x.id] && e.copies[x.id].version > 1) })),
  };
}

// Résumé attendu après « le lendemain soir » (pour le test et la consigne)
export function bilanTP(devoir) {
  const r = { rendu: 0, en_cours: 0, ouvert: 0, afaire: 0 };
  for (const e of devoir.eleves) {
    const c = Object.values(e.copies || {});
    if (e.rendu_le) r.rendu++; else if (c.some(x => x.version > 1)) r.en_cours++; else if (c.length) r.ouvert++; else r.afaire++;
  }
  return r;
}
