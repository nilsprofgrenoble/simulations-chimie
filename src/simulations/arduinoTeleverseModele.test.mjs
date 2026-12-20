import assert from 'node:assert/strict';
import * as T from './arduinoTeleverseModele.js';
const P = o => ({ ...T.POSTE0, ...o });
// bon poste
const bon = P({ cable:'donnees', choixCarte:'uno', port:'COM3' });
assert.equal(T.televerser(bon,'blink').ok, true);
assert.deepEqual(T.televerser(bon,'blink').lignes, ['Compilation terminée','Téléversement terminé']);
assert.equal(T.apresTeleversement(bon,'blink').dansCarte, 'blink');
// pas de carte / pas de port
assert.equal(T.televerser(P({cable:'donnees'}),'blink').cause,'sans-carte');
assert.equal(T.televerser(P({cable:'donnees',choixCarte:'uno'}),'blink').cause,'sans-port');
// câble de charge : pas de port carte, carte alimentée
const ch = P({cable:'charge'}); assert.equal(T.portCarte(ch),null); assert.equal(T.alimentee(ch),true);
assert.deepEqual(T.portsDispo(ch).map(x=>x.id),['COM4']);
// clone sans pilote / avec pilote
assert.equal(T.portCarte(P({cable:'donnees',carte:'clone',pilote:false})),null);
assert.equal(T.portCarte(P({cable:'donnees',carte:'clone',pilote:true})),'COM5');
assert.equal(T.portsDispo(bon).find(x=>x.id==='COM3').nom,'COM3 (Arduino Uno)');
assert.equal(T.portsDispo(P({cable:'donnees',carte:'clone'})).find(x=>x.id==='COM5').nom,'COM5');
// pannes : chacune échoue, la réparation de l'élément fautif (et lui seul) réussit
for (const pa of T.PANNES) {
  const e = T.etatPanne(pa.id);
  // la panne est visible : le téléversement échoue (ou le port manque)
  let q = { ...e };
  if (!q.port && T.portCarte(q)) q.port = 'COM3';
  const r0 = T.televerser(q,'blink');
  const sansPort = !T.portCarte(e);
  assert.ok(!r0.ok || false, pa.id+' devrait échouer');
  // réparer le fautif
  let rep = T.reparer(e, pa.fautif);
  if (pa.fautif==='cable'||pa.fautif==='pilote') rep.port = 'COM3'==T.portCarte(rep)?'COM3':T.portCarte(rep);
  assert.equal(T.televerser(rep,'blink').ok, true, pa.id+' réparée devrait réussir');
  // réparer un autre élément ne suffit pas
  for (const autre of ['cable','pilote','carte','port','autre'].filter(x=>x!==pa.fautif)) {
    let r = T.reparer(e, autre);
    assert.equal(T.televerser(r,'blink').ok, false, pa.id+' + réparation de '+autre+' ne doit pas suffire');
  }
}
// messages avrdude
assert.match(T.televerser(P({cable:'donnees',choixCarte:'uno',port:'COM3',autre:'page'}),'blink').lignes[0],/Access is denied/);
assert.match(T.televerser(P({cable:'donnees',choixCarte:'mega',port:'COM3'}),'blink').lignes.join(' '),/stk500v2_getsync\(\): timeout communicating with programmer/);
assert.match(T.televerser(P({cable:'donnees',choixCarte:'uno',port:'COM4'}),'blink').lignes[0],/not in sync/);
// évaluation : carte éteinte sans câble, L clignote avec Blink
assert.equal(T.evaluerPoste([], P({cable:'aucun'})).ledCarte.ON,false);
const ev1 = T.evaluerPoste([], { ...bon, dansCarte:'blink' }, {t:100}), ev2 = T.evaluerPoste([], { ...bon, dansCarte:'blink' }, {t:1100});
assert.equal(ev1.ledCarte.ON,true); assert.notEqual(ev1.ledCarte.L, ev2.ledCarte.L);
assert.equal(T.evaluerPoste([], bon, {t:100}).ledCarte.L,false);
assert.equal(T.moniteurPossible(bon),true); assert.equal(T.moniteurPossible({...bon,autre:'page'}),false);
// tirage borné
for (let i=0;i<200;i++){ const id=T.tiragePanne(Math.random,'portOccupe'); assert.ok(T.PANNES.some(p=>p.id===id)&&id!=='portOccupe'); }
console.log('arduinoTeleverseModele OK');
