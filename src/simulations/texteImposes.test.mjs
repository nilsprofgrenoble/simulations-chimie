// Parties imposées d'un modèle de compte rendu : l'élève ne peut ni les modifier, ni les supprimer, ni en créer
import assert from 'node:assert/strict';
import { garderImposes, ajouterZonesLibres } from './texteDoc.js';
const av = { ordre: ['t1', 'c1', 'e1', 't2', 'e2'], b: { t1: { t: 'h2', h: 'Protocole', v: 1 }, c1: { t: 'p', h: 'Décrivez le protocole.', v: 1 }, e1: { t: 'p', h: 'Mon texte' }, t2: { t: 'h2', h: 'Exploitation', v: 1 }, e2: { t: 'p', h: '' } } };
// modification d'un paragraphe libre : rien n'est touché (même objet)
const ap1 = { ...av, b: { ...av.b, e1: { t: 'p', h: 'Mon texte modifié' } } };
assert.equal(garderImposes(av, ap1), ap1);
// consigne modifiée : remise
const ap2 = { ...av, b: { ...av.b, c1: { t: 'p', h: 'Décrivez' , v: 1 } } };
assert.deepEqual(garderImposes(av, ap2).b.c1, av.b.c1);
// sélection effacée : titre et consigne supprimés → remis à leur place
const ap3 = { ordre: ['e1', 't2', 'e2'], b: { e1: { t: 'p', h: 'x' }, t2: av.b.t2, e2: av.b.e2 } };
assert.deepEqual(garderImposes(av, ap3).ordre, ['t1', 'c1', 'e1', 't2', 'e2']);
const ap4 = { ordre: ['t1', 'c1', 'e1', 'e2'], b: { t1: av.b.t1, c1: av.b.c1, e1: av.b.e1, e2: av.b.e2 } };
assert.deepEqual(garderImposes(av, ap4).ordre, ['t1', 'c1', 'e1', 't2', 'e2']);
// un élève ne crée pas de partie imposée
const ap5 = { ordre: [...av.ordre, 'z'], b: { ...av.b, z: { t: 'p', h: 'faux', v: 1 } } };
assert.equal(garderImposes(av, ap5).b.z.v, undefined);
// sans partie imposée : inchangé
const libre = { ordre: ['a'], b: { a: { t: 'p', h: 'a' } } };
assert.equal(garderImposes(libre, { ordre: [], b: {} }).ordre.length, 0);
// zones libres : avant un titre imposé qui suit une partie imposée, et à la fin
const z = ajouterZonesLibres({ ordre: ['t1', 'c1', 't2', 'c2'], b: { t1: av.b.t1, c1: av.b.c1, t2: av.b.t2, c2: { t: 'p', h: 'Calculez C.', v: 1 } } });
assert.deepEqual(z.ordre.map(id => z.b[id].v ? id : 'libre'), ['t1', 'c1', 'libre', 't2', 'c2', 'libre']);
assert.equal(ajouterZonesLibres(av).ordre.length, 5);   // déjà des zones libres : on n'ajoute rien… sauf à la fin si le dernier est imposé
console.log('texteImposes : OK');
