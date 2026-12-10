// Tests du modèle de la simulation 416 (œil). Lancer : node src/simulations/oeil1Modele.test.mjs
import * as M from './oeil1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));

t(proche(M.fDeC(M.C0), 17), 'f′ au repos = 17 mm');
t(proche(M.puncta(17).pp, 250, 1e-9), 'punctum proximum normal = 25 cm');
t(M.puncta(17).pr >= M.INFINI, 'punctum remotum normal à l’infini');
const pm = M.puncta(17.5), ph = M.puncta(16.5);
t(pm.pr > 500 && pm.pr < 700 && pm.pp < 250, `myope : PR ≈ 60 cm et PP < 25 cm (${pm.pr}, ${pm.pp})`);
t(ph.prVirtuel && ph.pp > 400 && ph.pp < 500, `hypermétrope : accommode pour l’infini, PP ≈ 45 cm (${ph.pp})`);
// image d'un objet à l'infini, œil au repos : au foyer (17 mm) ; myope : devant la rétine ; hypermétrope : derrière
t(proche(M.positionImage(M.INFINI, M.C0), 17), 'image de l’infini au foyer');
t(M.ecartDelta(M.INFINI, 17.5, M.C0) > 0 && M.ecartDelta(M.INFINI, 16.5, M.C0) < 0, 'sens de l’écart myope / hypermétrope');
// la relation interne redonne une image exactement sur la rétine
for (const L of [16.5, 17, 17.5]) for (const D of [200, 250, 400, 1000, M.INFINI]) {
  const C = M.cNecessaire(D, L);
  t(proche(M.positionImage(D, C), L), `image sur la rétine (L=${L}, D=${D})`);
  const r = M.rayons(8, D, C);
  const y = r.liste.map(q => q.yApres(L));
  t(Math.abs(y[0] - y[1]) < 1e-6 && Math.abs(y[0] - y[2]) < 1e-6, `rayons concourants sur la rétine (L=${L}, D=${D})`);
}
// correction : la lentille de contact rend la vision de loin nette (myope) et la vision à 25 cm possible (hypermétrope)
const vm = M.verreCorrecteur(17.5), vh = M.verreCorrecteur(16.5);
t(vm < 0 && M.typeVerre(vm) === 'divergente' && vh > 0 && M.typeVerre(vh) === 'convergente', 'type des verres');
t(M.nette(M.INFINI, 17.5, M.cAuto(M.INFINI, 17.5, vm)), 'myope corrigé voit net au loin');
t(M.nette(250, 16.5, M.cAuto(250, 16.5, vh)), 'hypermétrope corrigé voit net à 25 cm');
t(!M.nette(M.INFINI, 17.5, M.cAuto(M.INFINI, 17.5, 0)), 'myope non corrigé : flou au loin');
t(!M.nette(250, 16.5, M.cAuto(250, 16.5, 0)), 'hypermétrope non corrigé : flou à 25 cm');
// persistance
t(proche(M.fMin(), 20) && M.continue_(25) && !M.continue_(10), 'persistance : 20 images par seconde');
// défis
let s = 0.31; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; };
for (let k = 0; k < 3000; k++) {
  const d = M.tirageDefiOeil(R);
  t(M.diagDefiOeil({ ...d, repType: d.type, repVerre: d.verre }).ok, 'défi œil : bonne réponse acceptée');
  t(!M.diagDefiOeil({ ...d, repType: d.type === 'myope' ? 'hyper' : 'myope', repVerre: d.verre }).ok, 'défi œil : mauvais type refusé');
  t(d.pp >= 15 && d.pp <= 60, `défi œil : PP plausible (${d.pp})`);
  const a = M.tirageDefiAcc(R);
  t(a.marge >= 0.15, 'défi accommoder : pas de cas limite');
  if (a.possible) {
    const xs = []; for (let i = 0; i <= 100; i++) if (M.diagDefiAcc({ ...a, x: i / 100 }).ok) xs.push(i);
    t(xs.length >= 3, `défi accommoder : au moins 3 positions justes du curseur (${a.oeil}, ${a.D}, ${xs.length})`);
    t(!M.diagDefiAcc({ ...a, impossible: true }).ok, 'défi accommoder : « impossible » refusé si possible');
  } else {
    let jamais = true; for (let i = 0; i <= 100; i++) if (M.diagDefiAcc({ ...a, x: i / 100 }).ok) jamais = false;
    t(jamais && M.diagDefiAcc({ ...a, impossible: true }).ok, `défi accommoder : cas impossible cohérent (${a.oeil}, ${a.D})`);
  }
}
t(M.nbf(NaN) === '—' && M.distTexte(M.INFINI).includes('infini') && M.distTexte(250) === `25${M.NB}cm`, 'affichages');
console.log(`oeil1Modele : ${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
