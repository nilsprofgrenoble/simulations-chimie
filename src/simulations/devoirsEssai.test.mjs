// Test de l’essai des devoirs (devoirs.js importe sans extension : passer par esbuild) :
//   npx esbuild src/simulations/devoirsEssai.test.mjs --bundle --platform=node --format=esm --outfile=/tmp/de.mjs --log-level=error --define:import.meta.env={} && node /tmp/de.mjs
import assert from 'node:assert/strict';
import { ELEVES_ESSAI_DEVOIRS, ELEVE_SUIVI, EN_DIFFICULTE, INACTIFS, activitesEssai, creerApiDevoirsEssai, resultatsEssai, dansNJours } from './devoirsEssai.js';
import { suiviClasse, avancement, defisDeSim } from '../devoirs.js';
import { aReprendreEnClasse } from '../reprise.js';

assert.equal(ELEVES_ESSAI_DEVOIRS.length, 30);
assert.ok(EN_DIFFICULTE.includes(ELEVE_SUIVI) && !INACTIFS.includes(ELEVE_SUIVI));

// Choix des activités : une simulation puis deux exercices du chapitre, qualitatifs d'abord, toujours les mêmes
const items = [
  { cle: 'sim:57', comp: 'SIM', sim: 57 }, { cle: '9:r', comp: 'REA', domaine: 'x' },
  { cle: '1:a', comp: 'ANA', sim: 57 }, { cle: '1:s', comp: "S'APP", sim: 58 }, { cle: '1:d', comp: 'DÉFI', sim: 57 }, { cle: '2:z', comp: 'ANA', sim: 999 },
];
assert.deepEqual(activitesEssai('2gt-microscopique', items), ['sim:57', '1:s', '1:a']);
assert.deepEqual(activitesEssai('chapitre-inconnu', items), []);

// Faux serveur : création, lecture, recul de deux jours
const T0 = new Date('2026-12-02T10:00:00');
const api = creerApiDevoirsEssai({ maintenant: () => T0 });
const d = await api.creer({ classe_id: 'essai', titre: 'Révisions', cles: ['sim:57', '1:s', '1:a'], echeance: '2026-12-05' });
assert.equal((await api.lire('essai')).liste.length, 1);
api.avancer(2);
const [d2] = api.tous();
assert.equal(d2.echeance, '2026-12-03');
assert.equal(new Date(d2.cree_le).getTime(), T0.getTime() - 2 * 86400000);
assert.equal(dansNJours(3, T0), '2026-12-05');

// Résultats fabriqués : 4 inactifs, 9 en difficulté sur le dernier exercice, 2 parcours guidés inachevés
const lignes = resultatsEssai(d2, ELEVES_ESSAI_DEVOIRS, { maintenant: T0, defisDe: defisDeSim });
assert.deepEqual(lignes, resultatsEssai(d2, ELEVES_ESSAI_DEVOIRS, { maintenant: T0, defisDe: defisDeSim }), 'toujours la même classe');
const s = suiviClasse(d2, ELEVES_ESSAI_DEVOIRS, lignes);
assert.equal(s.effectif, 30);
assert.equal(s.termines, 30 - 4 - 2 - 4, 'tout fait : ni inactif, ni parcours inachevé, ni exercice jamais réussi');
const moi = avancement(d2, lignes.filter(l => l.user_id === ELEVE_SUIVI));
assert.deepEqual(moi.faits, [true, true, false], 'élève suivi : simulation et premier exercice faits, dernier exercice raté');
const R = aReprendreEnClasse(ELEVES_ESSAI_DEVOIRS, lignes, items, 7, T0);
assert.equal(R.aReprendre.length, 1, 'un seul exercice à reprendre');
assert.equal(R.aReprendre[0].item.cle, '1:a');
assert.equal(R.aReprendre[0].nbDiff, EN_DIFFICULTE.length);
assert.ok(R.aReprendre[0].qui.bloque.includes('Élève 7'));

// Devoir de rattrapage ciblé : seul l'élève suivi (parmi les en difficulté) le voit
const r = await api.creer({ classe_id: 'essai', titre: 'À retravailler', cles: ['1:a'], eleves: EN_DIFFICULTE });
assert.ok(r.eleves.includes(ELEVE_SUIVI) && !r.eleves.includes('essai-1'));
console.log('devoirsEssai : OK');
