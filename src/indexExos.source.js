// Construit l'index des exercices à partir des banques. N'est JAMAIS chargé par le site : le plugin de scripts/plugin-index-exos.js
// l'exécute au moment de la construction et n'envoie au navigateur que le résultat (quelques champs par exercice).
import { ENONCES } from './simulations/AtelierDonneesBanque';
import { SITUATIONS } from './simulations/AtelierSituationsBanque';
import { SCENARIOS } from './simulations/AtelierGraphiqueBanque';
import { FAMILLES as FAM_REA } from './simulations/AtelierRealiserBanque';
import { FAMILLES as FAM_ANA } from './simulations/AtelierAnalyserBanque';
import { FAMILLES as FAM_VAL } from './simulations/AtelierValiderBanque';
import { BANQUE_DIRECT } from './simulations/directBanque';
import { etapeDe } from './simulations/realiserParcours';
import { RETIRES } from './exosRetires';
import { PLIEES } from './formuleExos';

const TRANSVERSAL = 'Tous thèmes (transversal)';

// Titre court d'un graphique (la fonction titre dépend des valeurs tirées au hasard)
const titreGraphique = s => {
  try { return String(s.titre(s.gen ? s.gen() : {})).replace(/\s*\(.*\)\s*$/, ''); } catch { return s.id; }
};

function exercices() {
  const L = [];
  ENONCES.forEach(e => e.noms.forEach((n, q) => (e.masquees || []).includes(q) || RETIRES.has(`34:${e.id}`) || L.push({ atelier: 34, comp: "S'APP", cle: `34:${e.id}.${q}`, ex: `${e.id}.${q}`, domaine: e.domaine, titre: `${e.titre} — ${n}` })));
  SITUATIONS.forEach(s => L.push({ atelier: 34, comp: "S'APP", cle: `34:${s.id}`, ex: s.id, domaine: s.domaine, ...(s.montage ? { montage: true } : {}), titre: `${s.montage ? 'Schématiser un montage' : 'Comprendre une situation'} — ${s.titre}` }));
  SCENARIOS.forEach(s => L.push({ atelier: 35, comp: "S'APP", cle: `35:${s.id}`, ex: s.id, domaine: s.domaine, titre: titreGraphique(s) }));
  FAM_ANA.forEach(f => f.liste.forEach(it => L.push({ atelier: 37, comp: 'ANA', cle: `37:${f.id}:${it.id}`, ex: `${f.id}.${it.id}`, domaine: it.domaine, titre: `${it.familleTitre ?? f.titre} — ${it.titre}` })));
  FAM_VAL.forEach(f => f.liste.forEach(it => L.push({ atelier: 77, comp: 'VAL', cle: `77:${f.id}:${it.id}`, ex: `${f.id}.${it.id}`, domaine: it.domaine, niveau: it.niveau, titre: `${it.familleTitre ?? f.titre} — ${it.titre}` })));
  FAM_REA.forEach(f => L.push({ atelier: 36, comp: 'REA', cle: `36:${f.id}`, ex: f.id, domaine: f.domaine || TRANSVERSAL, titre: f.titre, ...(f.chapitres ? { chapitres: f.chapitres } : {}) }));
  PLIEES.forEach(f => L.push({ atelier: 36, comp: 'REA', cle: `36:${f.id}`, ex: f.id, domaine: f.domaine, titre: f.titre, chapitres: f.chapitres }));
  return L;
}

export const INDEX = {
  EXOS: exercices(),
  ETAPES_REA: Object.fromEntries([...FAM_REA, ...PLIEES].map(f => [f.id, etapeDe(f)])),                                    // place de chaque calcul REA dans la démarche
  NB_DIRECT: Object.fromEntries(Object.entries(BANQUE_DIRECT).map(([chap, b]) => [chap, b.questions.length])),   // questions en direct prêtes, par chapitre
};
