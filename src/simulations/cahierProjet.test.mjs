import assert from 'node:assert/strict';
import { joursAvant, demandeTardive, dateFr, demandeValide, produitsASurveiller, DEMANDE_ESSAI, DATE_DEMANDE_ESSAI, SEANCES_ESSAI, NB_SEANCES } from './cahierProjet.js';

assert.equal(joursAvant('2026-12-17', '2026-12-10'), 7);
assert.equal(joursAvant('2026-12-11', '2026-12-10'), 1);
assert.equal(joursAvant('2027-01-02', '2026-12-31'), 2);                 // passage d'année
assert.equal(joursAvant('', '2026-12-10'), null);
assert.equal(joursAvant('2026-13-40x', '2026-12-10'), null);
assert.equal(demandeTardive('2026-12-12'), false);                        // 2 jours : exactement le délai, pas tardive
assert.equal(demandeTardive('2026-12-11'), true);                         // 1 jour
assert.equal(demandeTardive('2026-12-10'), true);                         // le jour même
assert.equal(demandeTardive('2026-12-17', '2026-12-10', 10), true);
assert.equal(dateFr('2026-12-17'), '17/12/2026');
assert.equal(dateFr('n’importe quoi'), '');

assert.equal(demandeValide(DEMANDE_ESSAI), true);
assert.equal(demandeValide({ ...DEMANDE_ESSAI, titre: ' ' }), false);
assert.equal(demandeValide({ ...DEMANDE_ESSAI, dateManip: '' }), false);
assert.equal(demandeValide({ ...DEMANDE_ESSAI, verrerie: [], solutions: [] }), false);
assert.equal(demandeValide({ ...DEMANDE_ESSAI, verrerie: [...DEMANDE_ESSAI.verrerie, { nom: '', volume: '', quantite: '' }] }), true, 'une ligne vide est ignorée');
assert.equal(demandeValide({ ...DEMANDE_ESSAI, verrerie: [...DEMANDE_ESSAI.verrerie, { nom: 'Pipette', volume: '10 mL', quantite: '' }] }), false, 'une ligne commencée doit être complète');
assert.equal(demandeValide({ ...DEMANDE_ESSAI, verrerie: [{ nom: 'Pipette', volume: '10 mL', quantite: '0' }] }), false, 'quantité d’au moins 1');

const p = produitsASurveiller(DEMANDE_ESSAI.solutions);
assert.equal(p.length, 1);
assert.equal(p[0].nom, 'Cyclohexane');
assert.deepEqual(produitsASurveiller([{ nom: 'Eau distillée' }]), []);

assert.equal(DATE_DEMANDE_ESSAI, '2026-12-10');
assert.ok(SEANCES_ESSAI.length <= NB_SEANCES);
assert.deepEqual(SEANCES_ESSAI.map(s => s.n), [1, 2, 3, 4]);
console.log('cahierProjet : OK');
