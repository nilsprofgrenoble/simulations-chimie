// Tests des exercices « construire un montage » (node src/simulations/montageExo.test.mjs)
import assert from 'node:assert/strict';
import { EXERCICES } from './exosMontages.js';
import { monter, centrer, verifier, poser, deplacerGroupe, groupe, ajouterLibre, translater, ancres, ciblesLegende, legendeJuste, retirer, BANC, LARG, boitePiece } from './montageExo.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const etape = (id, t = 'montage') => EXERCICES.find(e => e.id === id).construire().etapes.find(e => e.type === t);
const ref = e => centrer(monter(e.reference, Object.fromEntries(e.pieces.map(p => [p[0], p[1] || {}]))));
const echecs = (e, l) => verifier(e.regles, l).echecs.map(x => x.id);

// 1. chaque montage de référence respecte toutes ses règles, tient dans la zone et utilise des pièces de la réserve
for (const ex of EXERCICES) {
  for (const st of ex.construire().etapes.filter(x => x.type === 'montage')) { const lst = ref(st); ok(verifier(st.regles, lst).ok, `${ex.id}/${st.id} : la référence est juste (${echecs(st, lst)})`); for (const r of st.regles) ok(r.msgs.length === 3 && r.msgs.every(m => m.length > 10), `${ex.id}/${st.id} : ${r.id} a trois messages`); }
  const e = etape(ex.id), l = ref(e);
  ok(verifier(e.regles, l).ok, `${ex.id} : la référence est juste (${echecs(e, l)})`);
  const bs = l.map(boitePiece);
  ok(Math.min(...bs.map(b => b.x)) > 0 && Math.max(...bs.map(b => b.x + b.w)) < LARG && Math.min(...bs.map(b => b.y)) > 0, `${ex.id} : la référence tient dans la zone`);
  for (const p of l) ok(e.pieces.some(x => x[0] === p.v), `${ex.id} : ${p.v} est dans la réserve`);
  for (const r of e.regles) ok(r.msgs.length === 3 && r.msgs.every(m => m.length > 10), `${ex.id} : ${r.id} a trois messages`);
  ok(!verifier(e.regles, []).ok, `${ex.id} : paillasse vide refusée`);
}
// 2. erreurs classiques détectées
{
  const e = etape('syn2gt-schema-montage'), l = ref(e);
  const inv = l.map(p => (p.v === 'eauIn' ? { ...p, v: 'eauOut' } : p.v === 'eauOut' ? { ...p, v: 'eauIn' } : p));
  ok(echecs(e, inv).includes('sens'), 'reflux : eau entrant par le haut détectée');
  let b = ajouterLibre(l, 'bouchon', 99);
  const r = b.find(p => p.v === 'refrigerant'), col = ancres(r).find(a => a.k === 'col'), bo = b.find(p => p.uid === 99), ab = ancres(bo).find(a => a.k === 'bouchon');
  b = poser(b.map(p => (p.uid === 99 ? translater(p, col.x - ab.x, col.y - ab.y - 5) : p)), 99);
  ok(b.find(p => p.uid === 99).liens.some(k => k.h === r.uid), 'bouchon : s’emboîte sur le haut du réfrigérant');
  ok(echecs(e, b).includes('intrus-bouchon'), 'reflux : montage fermé détecté');
  ok(echecs(e, retirer(l, l.find(p => p.v === 'pierrePonce').uid)).includes('ponce'), 'reflux : pierre ponce manquante détectée');
  ok(echecs(e, retirer(l, l.find(p => p.v === 'elevateur').uid)).includes('elevateur'), 'reflux : chauffe-ballon sans support élévateur détecté');
}
{
  const e = etape('dsimple-montage'), l = ref(e);
  // thermomètre glissé dans le col du ballon (sans tête de distillation) : plonge dans le liquide
  const sans = retirer(retirer(l, l.find(p => p.v === 'coude').uid), l.find(p => p.v === 'thermometre').uid);
  let t = ajouterLibre(sans, 'thermometre', 99);
  const ba = t.find(p => p.v === 'ballon'), col = ancres(ba).find(a => a.k === 'col'), th = t.find(p => p.uid === 99), pt = ancres(th).find(a => a.k === 'pointe');
  t = poser(t.map(p => (p.uid === 99 ? translater(p, col.x - pt.x, col.y - pt.y - 4) : p)), 99);
  const th2 = t.find(p => p.uid === 99);
  ok(th2.liens.some(k => k.h === ba.uid), 'thermomètre : s’emboîte dans le col du ballon');
  ok(ancres(th2).find(a => a.k === 'pointe').y > ba.y + ba.h * 0.75, 'thermomètre dans le ballon : il plonge dans le liquide');
  ok(echecs(e, t).includes('tete') && echecs(e, t).includes('thermo'), 'distillation : thermomètre mal placé et tête absente détectés');
  ok(echecs(e, l.filter(p => p.v !== 'erlenmeyer')).includes('recueil'), 'distillation : récipient de recueil manquant détecté');
}
{
  const e = etape('stlsyn-montage-coulee'), l = ref(e);
  ok(echecs(e, retirer(l, l.find(p => p.v === 'thermometre').uid)).includes('col'), 'tricol : col resté ouvert détecté');
}
// 2 bis. pince qui suit : déplacer une pièce emporte ce qui y est emboîté, avec pinces et potences ; la potence reste accrochée
{
  const l = ref(etape('dsimple-montage')), ba = l.find(p => p.v === 'ballon'), re = l.find(p => p.v === 'refrigerant');
  const S = groupe(l, ba.uid), pots = l.filter(p => p.v === 'potence');
  ok(S.has(re.uid) && pots.every(q => S.has(q.uid)), 'déplacer le ballon emporte la tête, le réfrigérant tenu et les deux potences');
  const m = poser(deplacerGroupe(l, ba.uid, 40, 0, S), ba.uid);
  ok(m.find(p => p.uid === ba.uid).liens.some(k => pots.some(q => q.uid === k.h)) && m.find(p => p.uid === re.uid).liens.some(k => pots.some(q => q.uid === k.h)), 'après déplacement, ballon et réfrigérant restent tenus');
  const ch = l.find(p => p.v === 'chauffeBallon');
  ok(!groupe(l, ch.uid).has(ba.uid), 'baisser le chauffe-ballon laisse en place le ballon tenu (simplement posé dessus)');
  const pot = pots.find(q => ba.liens.some(k => k.h === q.uid));
  ok(groupe(l, pot.uid).has(ba.uid), 'glisser la potence emporte la pièce qu’elle tient');
}
// 3. déplacements : le groupe emporté, l'emboîtement, le support élévateur glissé sous une pièce posée
{
  const l = ref(etape('syn2gt-schema-montage'));
  const ch = l.find(p => p.v === 'chauffeBallon'), ba = l.find(p => p.v === 'ballon'), re = l.find(p => p.v === 'refrigerant');
  ok(!groupe(l, ch.uid).has(ba.uid), 'baisser le chauffe-ballon ne descend pas le ballon tenu par la pince');
  ok(groupe(l, ba.uid).has(re.uid), 'déplacer le ballon emporte le réfrigérant');
  // réfrigérant décroché puis reposé près du col : il revient s'emboîter
  const sans = l.map(p => (p.uid === re.uid ? { ...translater(p, 18, -14), liens: p.liens.filter(k => false) } : p));
  const remis = poser(sans, re.uid);
  ok(remis.find(p => p.uid === re.uid).liens.some(k => k.h === ba.uid), 'réfrigérant approché du col : il s’emboîte');
}
{
  let l = ajouterLibre([], 'chauffeBallon', 1);
  ok(Math.abs(ancres(l[0]).find(a => a.k === 'fond').y - BANC) < 0.5, 'une pièce ajoutée d’un toucher est posée sur la paillasse');
  l = ajouterLibre(l, 'elevateur', 2);
  const ch = l[0], c = ancres(ch).find(a => a.k === 'fond');
  l = l.map(p => (p.uid === 2 ? translater(p, c.x - (p.x + p.w / 2), BANC - 20 - (p.y + p.h)) : p));
  l = poser(l, 2);
  ok(l.find(p => p.uid === 1).liens.some(k => k.h === 2) && ancres(l.find(p => p.uid === 1)).find(a => a.k === 'fond').y < BANC - 30, 'support élévateur glissé sous le chauffe-ballon : il le soulève');
}
// 4. légendes
{
  const e = etape('syn2gt-schema-montage'), leg = etape('syn2gt-schema-montage', 'legendeMontage'), l = ref(e), c = ciblesLegende(l);
  const bas = c.find(x => x.v === 'eauBas'), haut = c.find(x => x.v === 'eauHaut');
  ok(bas.y > haut.y, 'légende : l’entrée d’eau désigne l’embout du bas');
  ok(legendeJuste(leg.legendes.find(x => x.id === 'ein'), bas.cle, c) && !legendeJuste(leg.legendes.find(x => x.id === 'ein'), haut.cle, c), 'légende : entrée d’eau juste en bas, fausse en haut');
  ok(legendeJuste(leg.legendes.find(x => x.id === 'x1'), undefined, c) && !legendeJuste(leg.legendes.find(x => x.id === 'x1'), bas.cle, c), 'légende : une intruse doit rester dans la liste');
}
for (const ex of EXERCICES) {
  const leg = ex.construire().etapes.find(e => e.type === 'legendeMontage'); if (!leg) continue;
  const c = ciblesLegende(ref(ex.construire().etapes.find(e => e.id === leg.source) || etape(ex.id)));
  for (const x of leg.legendes.filter(y => y.cible)) ok(c.some(y => [].concat(x.cible).includes(y.v)), `${ex.id} : la cible de « ${x.txt} » existe dans le montage de référence`);
  ok(leg.legendes.some(y => !y.cible), `${ex.id} : au moins une étiquette intruse`);
}
{ // CCM : la plaque dans la cuve B (éluant trop haut) est refusée, avec le message sur le niveau
  const e = etape('ccm2gt-montage-cuve'), l = ref(e), cu = l.find(p => p.v === 'cuveCcm');
  const faux = l.map(p => (p.uid === cu.uid ? { ...p, v: 'cuveCcmB', n: 0.28 } : p));
  ok(echecs(e, faux)[0] === 'niveau', 'CCM : une plaque dans la cuve B est refusée (niveau d’éluant)');
  ok(echecs(e, l.filter(p => p.v !== 'couvercle'))[0] === 'couvercle', 'CCM : une cuve ouverte est refusée');
}
// 8. niveaux de difficulté : facile (utile seul), intermédiaire (réserve de l'exercice), expert (toute la verrerie, par familles)
for (const ex of EXERCICES) for (const st of ex.construire().etapes.filter(x => x.type === 'montage')) {
  const N = st.niveaux, nm = `${ex.id}/${st.id}`, utiles = new Set(st.reference.map(r => r[0]));
  ok(N && N.facile && N.intermediaire && N.expert, `${nm} : trois niveaux`);
  ok(N.facile.pieces.length === utiles.size && N.facile.pieces.every(p => utiles.has(p[0])), `${nm} : facile = seulement le matériel utile`);
  ok(N.facile.pieces.length < N.intermediaire.pieces.length && N.intermediaire.pieces.length < N.expert.pieces.length, `${nm} : de plus en plus de pièces`);
  ok(N.expert.pieces.length >= 40 && N.expert.groupes.length >= 6, `${nm} : l’expert propose toute la verrerie, par familles`);
  ok(N.expert.groupes.flatMap(g => g.vs).length === N.expert.pieces.length, `${nm} : chaque pièce de l’expert est dans une famille`);
  for (const [k, v] of Object.entries(N)) {
    const e2 = { ...st, ...v }, l = ref(e2);
    ok(verifier(e2.regles, l).ok, `${nm} (${k}) : la référence est juste`);
    for (const r of e2.regles) ok(r.msgs.length === 3 && r.msgs.every(m => m.length > 10), `${nm} (${k}) : ${r.id} a trois messages`);
    for (const [p] of v.pieces) if (!utiles.has(p)) ok(echecs(e2, ajouterLibre(l, p, 999)).some(x => x === `intrus-${p}` || x === 'air'), `${nm} (${k}) : ${p} inutile est refusé`);
    for (const c of st.reference.map(r => r[0])) ok(v.pieces.some(p => p[0] === c && (p[2] || 1) >= st.reference.filter(r => r[0] === c).length), `${nm} (${k}) : ${c} en quantité suffisante`);
  }
  // une pièce inutile mise sur la paillasse expert reçoit un message qui la nomme
  const inutile = N.expert.pieces.map(p => p[0]).find(v => !utiles.has(v) && !st.regles.some(r => r.id === `intrus-${v}`));
  if (inutile) { const r = N.expert.regles.find(x => x.id === `intrus-${inutile}`); ok(r && r.msgs.every(m => m.includes('«')), `${nm} : message générique pour ${inutile}`); }
}
// 9. récipient de recueil posé sous la sortie sans s'y emboîter (élévateur placé avant) : accepté ; loin de la sortie : refusé
{
  const e = etape('dist-montage-fractionnee'), l = ref(e), rf = l.find(p => p.v === 'refrigerant'), er = l.find(p => p.v === 'erlenmeyer');
  const sansLien = l.map(p => (p.uid === rf.uid ? { ...p, liens: p.liens.filter(k => k.h !== er.uid) } : p));
  ok(!echecs(e, sansLien).includes('recueil'), 'recueil : erlenmeyer sous la sortie du réfrigérant, sans emboîtement, accepté');
  const loin = sansLien.map(p => (p.uid === er.uid ? translater(p, 90, 0) : p));
  ok(echecs(e, loin).includes('recueil'), 'recueil : erlenmeyer à côté de la sortie refusé');
  const bas = sansLien.map(p => (p.uid === er.uid ? translater(p, 0, 160) : p));
  ok(echecs(e, bas).includes('recueil'), 'recueil : erlenmeyer bien trop bas refusé');
}
console.log(`montageExo : ${n} vérifications réussies`);
