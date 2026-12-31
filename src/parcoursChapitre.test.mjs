// Un exercice ouvert sans chapitre (code, lien) reste dans son chapitre d'origine ; ouvert depuis un chapitre, il y reste.
import assert from 'node:assert/strict';
import { sanitiser, rattachement, filtrer } from './parcoursCommun.js';
const it = (id, domaine, cle) => ({ id, cle, type: 't', ...rattachement(domaine, cle) });
const items = [it('probleme.chauffage', 'Transferts thermiques', '37:hypothese:chauffage')], types = [{ id: 't', filtre: 'niveau' }];
const base = { type: '', niv: '', ens: '', ch: '', st: '', dif: '', ex: 'probleme.chauffage' };
assert.ok(items[0].chapitres.includes('tg-bilans-energie'), 'exercice emprunté par la TG');
assert.equal(sanitiser(base, items, types).ch, 'tstl-thermique');
assert.equal(sanitiser({ ...base, ch: 'tg-bilans-energie' }, items, types).ch, 'tg-bilans-energie');
const s = sanitiser(base, items, types);
assert.ok(filtrer(items, s).every(i => i.chapitres.includes('tstl-thermique')));
console.log('parcoursChapitre : OK');
