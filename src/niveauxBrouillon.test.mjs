// Niveaux en préparation (src/niveauxBrouillon.js) : node src/niveauxBrouillon.test.mjs
import assert from 'node:assert/strict';
import { NIVEAUX_BROUILLON, SIMS_NIVEAUX_BROUILLON, BROUILLONS_OUVERTS, simRefusee } from './niveauxBrouillon.js';
import { TOUS_LES_CHAPITRES, CHAPITRES, NIVEAUX_CHAPITRES, NIVEAUX_EN_PREPARATION } from './chapitres.js';
import { aAdressePropre } from './slugs.js';
import { readFileSync } from 'node:fs';
// Les simulations listées sont exactement celles des chapitres des niveaux en préparation
const simsNiv = new Set(TOUS_LES_CHAPITRES.filter(c => NIVEAUX_BROUILLON.includes(c.niveau)).flatMap(c => [...c.sims, ...(c.simsAudela || [])]));
assert.deepEqual([...simsNiv].sort(), [...SIMS_NIVEAUX_BROUILLON].sort(), 'SIMS_NIVEAUX_BROUILLON doit lister les simulations des chapitres en préparation');
// Un niveau en préparation n'est pas dans les niveaux publics, mais il a un libellé
for (const n of NIVEAUX_BROUILLON) {
  assert.ok(!NIVEAUX_CHAPITRES.some(x => x.key === n), `${n} ne doit pas être dans NIVEAUX_CHAPITRES`);
  assert.ok(NIVEAUX_EN_PREPARATION.some(x => x.key === n), `${n} doit avoir un libellé dans NIVEAUX_EN_PREPARATION`);
}
// Aucune page statique ni ligne du plan du site
for (const id of SIMS_NIVEAUX_BROUILLON) assert.equal(aAdressePropre(id), false, `sim ${id} : pas d’adresse propre`);
// Dans node, tout est ouvert (contrôles) ; la règle de refus ne vise que les navigateurs sans administrateur
assert.equal(BROUILLONS_OUVERTS, true);
if (SIMS_NIVEAUX_BROUILLON.length) assert.equal(simRefusee(SIMS_NIVEAUX_BROUILLON[0], false), false);
// L'application refuse l'adresse directe et filtre le menu
const app = readFileSync(new URL('./App.jsx', import.meta.url), 'utf8');
assert.ok(app.includes('simRefusee(activeIdBrut, adminConnecte)'), 'App.jsx : adresse directe refusée');
assert.ok(app.includes('!niveauEnPreparation(m.key) || BROUILLONS_OUVERTS'), 'App.jsx : menu du niveau réservé');
// Chapitres « aVenir » : jamais dans la liste vue, et tout chapitre vu a un contenu
for (const c of TOUS_LES_CHAPITRES.filter(c => c.aVenir)) { assert.ok(!c.sims.length && !c.domaines.length, `${c.id} : aVenir mais déjà du contenu`); assert.ok(!CHAPITRES.includes(c), `${c.id} : aVenir doit être caché`); }
assert.ok(NIVEAUX_CHAPITRES.some(x => x.key === 'TSTI2D') && CHAPITRES.some(c => c.id === 'sti2-interne'));
console.log('niveauxBrouillon : OK');
