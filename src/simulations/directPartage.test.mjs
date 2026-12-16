// node src/simulations/directPartage.test.mjs
import assert from 'node:assert/strict';
import { BANQUE_DIRECT } from './directBanque.js';
import { enonceEnregistre } from './directDerniere.js';
import { identifiantsBanque, lienPartage, lirePartage, courrielPartage, garderRecue, lireRecue, effacerRecue, CLE_RECUE, MAX_QUESTIONS_LIEN } from './directPartage.js';

const B = BANQUE_DIRECT['2gt-microscopique'];
const ligne = (q, extra = {}) => ({ type: q.type, enonce: enonceEnregistre(q), chapitre: '2gt-microscopique', ...extra });
const [a, b, c] = B.questions;

// questions de la banque + une écrite à la main : seules les premières comptent
const sel = identifiantsBanque([ligne(a), ligne(b), { type: 'qcm', enonce: 'Ma question perso', chapitre: null }, ligne(c)], BANQUE_DIRECT);
assert.equal(sel.chapitre, '2gt-microscopique'); assert.deepEqual(sel.ids, [a.id, b.id, c.id]);
// aucune question de la banque : rien (donc pas de bouton)
assert.equal(identifiantsBanque([{ type: 'qcm', enonce: 'À la main', chapitre: null }], BANQUE_DIRECT), null);
assert.equal(identifiantsBanque([], BANQUE_DIRECT), null); assert.equal(identifiantsBanque(null, BANQUE_DIRECT), null);
// doublons retirés
assert.deepEqual(identifiantsBanque([ligne(a), ligne(a)], BANQUE_DIRECT).ids, [a.id]);
// plusieurs chapitres : le plus présent
const autre = Object.entries(BANQUE_DIRECT).find(([k]) => k !== '2gt-microscopique')[1];
const mix = identifiantsBanque([ligne(a), ligne(autre.questions[0], { chapitre: autre.questions[0].chapitre }), ligne(autre.questions[1], { chapitre: autre.questions[1].chapitre })], BANQUE_DIRECT);
assert.notEqual(mix.chapitre, '2gt-microscopique'); assert.ok(mix.ids.length <= 2);

// lien : chapitre et identifiants seulement
const lien = lienPartage('https://exemple.fr/', sel);
assert.match(lien, /^https:\/\/exemple\.fr\/\?sim=349&dchap=2gt-microscopique&dq=/);
assert.ok(!/classe|eleve|nom|reponse/i.test(lien.replace('dchap', '').replace('2gt-microscopique', '')), 'rien d’autre dans le lien');
const lu = lirePartage(lien.split('?')[1], BANQUE_DIRECT);
assert.deepEqual(lu, sel);
// lien abîmé, chapitre inconnu, identifiants inconnus : jamais d'erreur
assert.equal(lirePartage('sim=349&dchap=nimporte&dq=a.b', BANQUE_DIRECT), null);
assert.equal(lirePartage('sim=349&dchap=2gt-microscopique', BANQUE_DIRECT), null);
assert.equal(lirePartage('sim=349&dchap=2gt-microscopique&dq=zzz.yyy', BANQUE_DIRECT), null);
assert.deepEqual(lirePartage(`dchap=2gt-microscopique&dq=zzz.${a.id}`, BANQUE_DIRECT).ids, [a.id], 'identifiants inconnus ignorés');
assert.equal(lirePartage(null, BANQUE_DIRECT), null);
assert.ok(lirePartage(`dchap=2gt-microscopique&dq=${B.questions.map(q => q.id).join('.')}`, BANQUE_DIRECT).ids.length <= MAX_QUESTIONS_LIEN);

// courriel
const m = courrielPartage('2nde 5', 'https://exemple.fr/?sim=349&dchap=x&dq=a');
assert.equal(m.corps, 'J’ai fait ça avec mes 2nde 5, essaie en 2 minutes, sans compte : https://exemple.fr/?sim=349&dchap=x&dq=a');
assert.ok(m.href.startsWith('mailto:?subject=') && m.href.includes('&body=') && !m.href.includes(' '));
assert.equal(decodeURIComponent(m.href.split('&body=')[1]), m.corps);

// séance reçue gardée chez le collègue
const mp = new Map(), st = { getItem: k => (mp.has(k) ? mp.get(k) : null), setItem: (k, v) => mp.set(k, v), removeItem: k => mp.delete(k) };
const T = Date.UTC(2026, 11, 16);
assert.equal(lireRecue(BANQUE_DIRECT, T, st), null);
assert.equal(garderRecue(sel, T, st), true);
assert.deepEqual(lireRecue(BANQUE_DIRECT, T + 1000, st), { ...sel, t: T });
assert.equal(lireRecue(BANQUE_DIRECT, T + 31 * 24 * 3600 * 1000, st), null, 'plus de 30 jours : oubliée'); assert.equal(mp.size, 0);
garderRecue(sel, T, st); effacerRecue(st); assert.equal(lireRecue(BANQUE_DIRECT, T, st), null);
mp.set(CLE_RECUE, '{abîmé'); assert.equal(lireRecue(BANQUE_DIRECT, T, st), null);
mp.set(CLE_RECUE, JSON.stringify({ chapitre: 'inconnu', ids: ['x'], t: T })); assert.equal(lireRecue(BANQUE_DIRECT, T, st), null);
const refuse = { getItem: () => { throw new Error('privé'); }, setItem: () => { throw new Error('privé'); }, removeItem: () => { throw new Error('privé'); } };
assert.equal(garderRecue(sel, T, refuse), false); assert.equal(lireRecue(BANQUE_DIRECT, T, refuse), null); effacerRecue(refuse);
assert.equal(garderRecue({ chapitre: 'x', ids: [] }, T, st), false);
console.log('directPartage : OK');
