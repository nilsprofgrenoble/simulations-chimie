// ════════════════════════════════════════════════════════════════════════════
//  MONTAGES TOUT FAITS de l'outil Dessin : chaque pièce est posée par ses points d'emboîtement (texteDessin.js : ANCRES),
//  de sorte que tout tient (burette dans la pince, pointe dans le col, ballon dans le chauffe-ballon…). Légendes modifiables.
//  Testé par texteDessin.test.mjs (montages valides, pièces emboîtées).
// ════════════════════════════════════════════════════════════════════════════
import { VERRERIE, ancresMonde, POTENCE } from './texteDessin.js';

const NOIR = '#111827';
const BALLON = 150;   // hauteur des ballons des montages (le chauffe-ballon s'y ajuste)
const piece = (v, h, plus = {}) => { const d = VERRERIE[v]; return { t: 'verre', v, c: NOIR, e: 2, x: 0, y: 0, h, w: Math.round(h * d.ratio), ...(d.int ? { r: '#bfdbfe' } : d.sol ? { r: d.rdef } : {}), ...plus }; };
const ancre = (e, k, n = 0) => ancresMonde(e).filter(a => a.k === k)[n];
// place e pour que son point k (n-ième) soit en pt (décalé de dy vers le bas)
function placer(e, k, pt, n = 0, dy = 0) { const a = ancre(e, k, n); e.x += pt.x - a.x; e.y += pt.y + dy - a.y; return e; }
// point local (boîte 100 × 100) d'une pièce → coordonnées du dessin (rotation comprise)
function local(e, ax, ay) {
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2, a = (e.rot || 0) * Math.PI / 180;
  const x = e.x + ax / 100 * e.w - cx, y = e.y + ay / 100 * e.h - cy;
  return { x: cx + x * Math.cos(a) - y * Math.sin(a), y: cy + x * Math.sin(a) + y * Math.cos(a) };
}
// potence dont la pince tient le point « tenue » et dont le socle est posé à la hauteur yBas (la hauteur de la potence s'en déduit)
function potence(tenue, yBas, autres = [], tenu = null) {
  const h = Math.max(160, (yBas - tenue.y) / 0.75);
  // bras assez long pour que la tige passe à côté de la pièce tenue (et de ce qui est dessous)
  const demi = Math.max(0, ...autres.filter(o => o.t === 'verre' && Math.abs(o.x + o.w / 2 - tenue.x) < 30).map(o => o.w / 2), tenu ? tenu.w / 2 : 0) + 16;
  // … et socle assez loin pour ne pas passer sous ce qui est posé sur la paillasse
  const bas = Math.max(0, ...autres.filter(o => o.t === 'verre' && o.y + o.h > yBas - 15 && Math.abs(o.x + o.w / 2 - tenue.x) < 40).map(o => o.w / 2)) + 8;
  const w = Math.max(h * VERRERIE.potence.ratio, demi / (POTENCE.pince - POTENCE.tige), bas / (POTENCE.pince - POTENCE.socle[1]));
  let mieux = null, score = Infinity;
  for (const fx of [0, 1]) {   // socle et tige du côté où ils ne heurtent aucune autre pièce
    const p = placer({ ...piece('potence', Math.round(h), fx ? { fx: 1 } : {}), w: Math.round(w) }, 'pince', tenue);
    const X = k => (fx ? p.x + p.w * (1 - k) : p.x + p.w * k), tige = X(POTENCE.tige), s0 = Math.min(X(POTENCE.socle[0]), X(POTENCE.socle[1])), s1 = Math.max(X(POTENCE.socle[0]), X(POTENCE.socle[1]));
    const sc = autres.filter(o => o.t === 'verre').reduce((n, o) => n
      + (o.x < tige + 4 && tige - 4 < o.x + o.w && o.y < p.y + p.h - 10 && p.y < o.y + o.h ? 1 : 0)
      + (o.x < s1 && s0 < o.x + o.w && o.y + o.h > p.y + p.h - 12 && o.y < p.y + p.h ? 1 : 0), 0);
    if (sc < score) { score = sc; mieux = p; }
  }
  return mieux;
}
// chauffe-ballon dont la cuvette a exactement le rayon d'un ballon de hauteur hb (panse : 32,5 % de la hauteur ; cuvette : 56,25 %)
const chauffePour = hb => Math.round(hb * 0.325 / 0.5625 + 1.5);
const texte = (txt, x, y, ts = 15) => ({ t: 'texte', c: NOIR, x, y, txt, ts, ch: 1 });
const fleche = (x1, y1, x2, y2) => ({ t: 'ligne', c: '#475569', e: 1, x1, y1, x2, y2, fl: 1 });
// légende à droite (ou à gauche) d'un point, avec une flèche qui le désigne
function legende(txt, pt, dx = 110, dy = 0) {
  const x = pt.x + dx, y = pt.y + dy - 8, aGauche = dx < 0, l = txt.length * 15 * 0.56;
  return [texte(txt, aGauche ? x - l : x, y), fleche(aGauche ? x + 4 : x - 4, y + 8, pt.x + (aGauche ? -6 : 6), pt.y)];
}
const tuyau = (p1, p2, q, plus = {}) => ({ t: 'tuyau', c: '#475569', e: 2, r: '#e0f2fe', x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, qx: q.x, qy: q.y, ...plus });
const arrondir = l => l.map(e => { const o = { ...e }; for (const k of ['x', 'y', 'w', 'h', 'x1', 'y1', 'x2', 'y2', 'qx', 'qy']) if (typeof o[k] === 'number') o[k] = Math.round(o[k] * 10) / 10; return o; });
// élévateur (cale) sous une pièce, jusqu'au dessus de la paillasse
const cale = (e, yHaut) => { const f = ancre(e, 'fond'), w = Math.max(70, e.w * 0.9); return { t: 'verre', v: 'elevateur', c: NOIR, e: 2, x: f.x - w / 2, y: f.y, w, h: Math.max(6, yHaut - f.y) }; };

// chauffage : support élévateur posé sur la paillasse (yBanc), chauffe-ballon dessus (on peut le baisser pour arrêter vite le chauffage)
function chauffage(x, yBanc, ballon) {
  const ch = piece('chauffeBallon', chauffePour(BALLON));
  const el = placer({ ...piece('elevateur', 50), w: Math.round(ch.w * 1.1) }, 'fond', { x, y: yBanc });
  placer(ch, 'fond', ancre(el, 'plateau'));
  const bal = placer(piece('ballon', BALLON, ballon), 'fond', ancre(ch, 'plateau'));
  return [el, ch, bal];
}
// étiquettes des bouts libres des tuyaux d'eau : sous l'entrée, au-dessus de la sortie (jamais sur le tuyau)
const larg = txt => txt.length * 15 * 0.56;
const sousBout = (txt, p) => texte(txt, p.x - larg(txt) / 2, p.y + 8);
const surBout = (txt, p) => texte(txt, p.x - larg(txt) / 2, p.y - 26);
function titrage() {
  const ag = placer(piece('agitateur', 60), 'fond', { x: 300, y: 520 });
  const er = placer(piece('erlenmeyer', 150, { r: '#fef3c7', n: 0.3 }), 'fond', ancre(ag, 'plateau'));
  const ba = placer(piece('barreau', 12), 'fond', ancre(er, 'fond'), 0, -3);
  const bu = placer(piece('burette', 320, { r: '#c084fc', n: 0.85 }), 'pointe', ancre(er, 'col'), 0, 10);
  const po = potence(ancre(bu, 'tenue'), 520, [ag, er, ba, bu]);
  return [po, ag, er, ba, bu,
    ...legende('burette graduée : solution titrante', local(bu, 68, 30)),
    ...legende('erlenmeyer : solution titrée (+ indicateur coloré)', local(er, 80, 80), 120),
    ...legende('agitateur magnétique', local(ag, 96, 60), 60),
    ...legende('barreau aimanté', local(ba, 10, 50), -140, 30)];
}
function titragePh() {
  const ag = placer(piece('agitateur', 60), 'fond', { x: 300, y: 520 });
  const be = placer(piece('becher', 140, { r: '#fef3c7', n: 0.5 }), 'fond', ancre(ag, 'plateau'));
  const ba = placer(piece('barreau', 12), 'fond', ancre(be, 'fond'), 0, -3);
  const bu = placer(piece('burette', 320, { r: '#bfdbfe', n: 0.85 }), 'pointe', ancre(be, 'col'), 0, 10);
  bu.x -= 22;
  const el = piece('electrode', 170); el.x = be.x + be.w * 0.62 - el.w / 2; el.y = be.y + be.h - 26 - el.h;
  const po = potence(ancre(bu, 'tenue'), 520, [ag, be, ba, el, bu, placer(piece('phmetre', 90), 'fond', { x: 560, y: 520 })]);
  const pm = placer(piece('phmetre', 90), 'fond', { x: 560, y: 520 });
  const haut = local(el, 50, 0), cote = local(pm, 4, 70);
  return [po, ag, be, ba, el, bu, pm,
    tuyau(haut, cote, { x: (haut.x + cote.x) / 2 + 10, y: Math.min(haut.y, cote.y) - 70 }, { c: NOIR, e: 1, r: '#334155' }),
    texte('pH = 7,00', pm.x + pm.w * 0.2, pm.y + pm.h * 0.2, 14),
    ...legende('burette graduée : solution titrante', local(bu, 32, 30), -110),
    ...legende('électrode de pH (combinée)', local(el, 30, 62), -175, 25),
    ...legende('pH-mètre', local(pm, 96, 40), 40),
    ...legende('agitateur magnétique', local(ag, 50, 98), -60, 40)];
}
function reflux() {
  const [el, ch, bal] = chauffage(300, 590, { r: '#fde68a', n: 0.35 });
  const re = placer(piece('refrigerant', 260), 'pointe', ancre(bal, 'col'), 0, 10);
  const po = potence(ancre(re, 'tenue'), 590, [el, ch, bal, re]);
  const entree = local(re, 6, 77), sortie = local(re, 94, 23), e2 = { x: entree.x - 70, y: entree.y + 120 }, s2 = { x: sortie.x + 80, y: sortie.y - 40 };
  return [po, el, ch, bal, re,
    tuyau(entree, e2, { x: entree.x - 55, y: entree.y + 40 }),
    tuyau(sortie, s2, { x: sortie.x + 50, y: sortie.y + 5 }),
    sousBout('entrée d’eau', e2), surBout('sortie d’eau', s2),
    ...legende('réfrigérant à eau', local(re, 70, 50), 110),
    ...legende('ballon : mélange réactionnel', local(bal, 90, 40), 110, -40),
    ...legende('chauffe-ballon', local(ch, 90, 70), 90, 20),
    ...legende('support élévateur', local(el, 96, 60), 80, 20)];
}
function distillation() {
  const [el, ch, bal] = chauffage(200, 610, { r: '#fde68a', n: 0.4 });
  const co = placer(piece('coude', 90), 'pointe', ancre(bal, 'col'), 0, 8);
  const th = placer(piece('thermometre', 150), 'pointe', ancre(co, 'col'), 0, 36);   // réservoir à hauteur de la sortie des vapeurs
  const re = placer(piece('refrigerant', 260, { rot: -60 }), 'col', ancre(co, 'pointe', 1));
  const er = placer(piece('erlenmeyer', 120, { r: '#fde68a', n: 0.15 }), 'col', ancre(re, 'pointe'), 0, -6);
  const po = potence(ancre(bal, 'tenue'), 610, [el, ch, bal, co, th, re, er]);
  const ca = cale(er, 610);
  const entree = local(re, 6, 77), sortie = local(re, 94, 23), e2 = { x: entree.x - 20, y: entree.y + 110 }, s2 = { x: sortie.x + 40, y: sortie.y - 80 };
  return [po, el, ch, bal, co, th, re, er, ...(ca.h > 8 ? [ca] : []),
    tuyau(entree, e2, { x: entree.x - 30, y: entree.y + 40 }),
    tuyau(sortie, s2, { x: sortie.x + 40, y: sortie.y - 20 }),
    sousBout('entrée d’eau', e2), surBout('sortie d’eau', s2),
    ...legende('thermomètre', local(th, 50, 15), -110),
    ...legende('réfrigérant droit', local(re, 75, 55), 130, -10),
    ...legende('distillat', local(er, 85, 85), 70),
    ...legende('ballon + pierre ponce', local(bal, 8, 70), -140),
    ...legende('chauffe-ballon sur support élévateur', local(el, 4, 70), -150, 48)];
}
function distillationFractionnee() {
  const [el, ch, bal] = chauffage(200, 650, { r: '#fde68a', n: 0.4 });
  const vi = placer(piece('vigreux', 170), 'pointe', ancre(bal, 'col'), 0, 8);
  const co = placer(piece('coude', 90), 'pointe', ancre(vi, 'col'), 0, 8);
  const th = placer(piece('thermometre', 150), 'pointe', ancre(co, 'col'), 0, 36);
  const re = placer(piece('refrigerant', 260, { rot: -60 }), 'col', ancre(co, 'pointe', 1));
  const er = placer(piece('erlenmeyer', 120, { r: '#fde68a', n: 0.15 }), 'col', ancre(re, 'pointe'), 0, -6);
  const po = potence(ancre(bal, 'tenue'), 650, [el, ch, bal, vi, co, th, re, er], bal);
  const ca = cale(er, 650);
  const entree = local(re, 6, 77), sortie = local(re, 94, 23), e2 = { x: entree.x - 20, y: entree.y + 110 }, s2 = { x: sortie.x + 40, y: sortie.y - 80 };
  return [po, el, ch, bal, vi, co, th, re, er, ...(ca.h > 8 ? [ca] : []),
    tuyau(entree, e2, { x: entree.x - 30, y: entree.y + 40 }),
    tuyau(sortie, s2, { x: sortie.x + 40, y: sortie.y - 20 }),
    sousBout('entrée d’eau', e2), surBout('sortie d’eau', s2),
    ...legende('thermomètre', local(th, 50, 15), -110),
    ...legende('colonne de Vigreux', local(vi, 30, 55), -150),
    ...legende('réfrigérant droit', local(re, 75, 55), 130, -10),
    ...legende('distillat (le plus volatil)', local(er, 85, 85), 70),
    ...legende('ballon : mélange', local(bal, 8, 70), -140),
    ...legende('chauffe-ballon sur support élévateur', local(el, 4, 70), -150, 48)];
}
function deanStark() {
  const [el, ch, bal] = chauffage(300, 650, { r: '#fde68a', n: 0.4 });
  const ds = placer(piece('deanStark', 230, { r: '#60a5fa', n: 0.3 }), 'pointe', ancre(bal, 'col'), 0, 8);
  const re = placer(piece('refrigerantBoules', 250), 'pointe', ancre(ds, 'col'), 0, 8);
  const po = potence(ancre(bal, 'tenue'), 650, [el, ch, bal, ds, re], bal);
  const entree = local(re, 5, 78), sortie = local(re, 95, 22), e2 = { x: entree.x - 70, y: entree.y + 120 }, s2 = { x: sortie.x + 80, y: sortie.y - 40 };
  return [po, el, ch, bal, ds, re,
    tuyau(entree, e2, { x: entree.x - 55, y: entree.y + 40 }),
    tuyau(sortie, s2, { x: sortie.x + 50, y: sortie.y + 5 }),
    sousBout('entrée d’eau', e2), surBout('sortie d’eau', s2),
    ...legende('réfrigérant à boules', local(re, 70, 45), 120),
    ...legende('Dean-Stark : l’eau formée s’accumule au fond du tube gradué', local(ds, 80, 70), 110),
    ...legende('ballon : réactifs + cyclohexane', local(bal, 8, 70), -150),
    ...legende('chauffe-ballon', local(ch, 90, 60), 90, 20),
    ...legende('support élévateur', local(el, 96, 60), 80, 20)];
}
function soxhlet() {
  const [el, ch, bal] = chauffage(300, 670, { r: '#fef9c3', n: 0.4 });
  const so = placer(piece('soxhlet', 270, { r: '#fef08a', n: 0.45 }), 'pointe', ancre(bal, 'col'), 0, 8);
  const re = placer(piece('refrigerantBoules', 240), 'pointe', ancre(so, 'col'), 0, 8);
  const po = potence(ancre(bal, 'tenue'), 670, [el, ch, bal, so, re], bal);
  const entree = local(re, 5, 78), sortie = local(re, 95, 22), e2 = { x: entree.x - 70, y: entree.y + 120 }, s2 = { x: sortie.x + 80, y: sortie.y - 40 };
  return [po, el, ch, bal, so, re,
    tuyau(entree, e2, { x: entree.x - 55, y: entree.y + 40 }),
    tuyau(sortie, s2, { x: sortie.x + 50, y: sortie.y + 5 }),
    sousBout('entrée d’eau', e2), surBout('sortie d’eau', s2),
    ...legende('réfrigérant à boules', local(re, 70, 45), 120),
    ...legende('cartouche : solide à extraire', local(so, 62, 50), 120),
    ...legende('siphon', local(so, 86, 60), 80, 30),
    ...legende('ballon : solvant (+ espèce extraite)', local(bal, 8, 70), -170),
    ...legende('chauffe-ballon', local(ch, 90, 60), 90, 20),
    ...legende('support élévateur', local(el, 96, 60), 80, 20)];
}
function filtrationVide() {
  const fi = placer(piece('fioleVide', 170, { r: '#fef3c7', n: 0.18 }), 'fond', { x: 300, y: 520 });
  const bu = placer(piece('buchner', 110, { r: '#e5e7eb', n: 0.3 }), 'pointe', ancre(fi, 'col'), 0, 14);
  const bo = { t: 'rect', c: NOIR, e: 2, r: '#a8a29e', x: ancre(fi, 'col').x - 14, y: ancre(fi, 'col').y - 2, w: 28, h: 14 };
  const po = potence(ancre(fi, 'tenue'), 520, [fi, bu]);
  const bras = local(fi, 84, 19);
  return [po, fi, bo, bu,
    tuyau(bras, { x: bras.x + 170, y: bras.y + 10 }, { x: bras.x + 80, y: bras.y + 50 }, { r: '#fca5a5' }),
    texte('vers la trompe à eau (vide)', bras.x + 180, bras.y + 2),
    ...legende('entonnoir Büchner + filtre', local(bu, 6, 30), -120),
    ...legende('fiole à vide : filtrat', local(fi, 12, 80), -110)];
}
const DEUX = { aq: '#dbeafe', org: '#fde68a' };
function decantation() {
  const be = placer(piece('becher', 130, { r: '#f1f5f9', n: 0.05 }), 'fond', { x: 330, y: 560 });
  const am = placer(piece('ampoule', 250, { r: DEUX.aq, n: 0.3, r2: DEUX.org, n2: 0.3 }), 'pointe', ancre(be, 'col'), 0, 12);
  const po = potence(ancre(am, 'tenue'), 560, [be, am]);
  return [po, be, am,
    ...legende('ampoule à décanter', local(am, 90, 20), 120),
    ...legende('phase organique (la moins dense, en haut)', local(am, 80, 50), 130, -10),
    ...legende('phase aqueuse (la plus dense, en bas)', local(am, 70, 72), 130, 14),
    ...legende('robinet', local(am, 52, 93), 120, 30),
    ...legende('bécher de recueil', local(be, 10, 60), -120, 10)];
}
function hydrodistillation() {
  const [el, ch, bal] = chauffage(200, 610, { r: '#dbeafe', n: 0.45 });
  const ve = placer(piece('vegetal', 18), 'grain', ancre(bal, 'dedans'), 0, -6), pp = placer(piece('pierrePonce', 14), 'grain', ancre(bal, 'dedans'), 0, 0);
  ve.x -= 12; pp.x += 22;
  const co = placer(piece('coude', 90), 'pointe', ancre(bal, 'col'), 0, 8);
  const th = placer(piece('thermometre', 150), 'pointe', ancre(co, 'col'), 0, 36);
  const re = placer(piece('refrigerant', 260, { rot: -60 }), 'col', ancre(co, 'pointe', 1));
  const er = placer(piece('erlenmeyer', 120, { r: '#e0f2fe', n: 0.16, r2: DEUX.org, n2: 0.07 }), 'col', ancre(re, 'pointe'), 0, -6);
  const po = potence(ancre(bal, 'tenue'), 610, [el, ch, bal, co, th, re, er]);
  const ca = cale(er, 610);
  const entree = local(re, 6, 77), sortie = local(re, 94, 23), e2 = { x: entree.x - 20, y: entree.y + 110 }, s2 = { x: sortie.x + 40, y: sortie.y - 80 };
  return [po, el, ch, bal, ve, pp, co, th, re, er, ...(ca.h > 8 ? [ca] : []),
    tuyau(entree, e2, { x: entree.x - 30, y: entree.y + 40 }),
    tuyau(sortie, s2, { x: sortie.x + 40, y: sortie.y - 20 }),
    sousBout('entrée d’eau', e2), surBout('sortie d’eau', s2),
    ...legende('thermomètre', local(th, 50, 15), -110),
    ...legende('réfrigérant droit', local(re, 75, 55), 130, -10),
    ...legende('hydrolat + huile essentielle', local(er, 85, 85), 70),
    ...legende('ballon : eau + lavande + pierre ponce', local(bal, 8, 60), -170),
    ...legende('chauffe-ballon sur support élévateur', local(el, 4, 70), -150, 48)];
}
function ccm() {
  const cu = placer(piece('cuveCcm', 200, { r: '#fef3c7', n: 0.08 }), 'fond', { x: 320, y: 540 });
  const pl = placer(piece('plaqueCcm', 170), 'pointe', ancre(cu, 'col'), 0, 0.86 * cu.h);
  const co = placer(piece('couvercle', Math.round(cu.w / 6 * 1.05)), 'bouchon', ancre(cu, 'col'));
  co.w = Math.round(cu.w * 1.08); co.x = cu.x + cu.w / 2 - co.w / 2;
  return [cu, pl, co,
    ...legende('couvercle en verre (cuve fermée : atmosphère saturée en vapeur)', local(co, 90, 40), 70, -34),
    ...legende('plaque de CCM (phase stationnaire)', local(pl, 62, 20), 150, -10),
    ...legende('éluant (phase mobile), sous la ligne de dépôt', local(cu, 82, 90), 120, 10),
    ...legende('ligne de dépôt (au crayon)', local(pl, 40, 76), -110, 6),
    ...legende('cuve à chromatographie', local(cu, 6, 55), -110)];
}
function prelevement() {
  const be = placer(piece('becher', 150, { r: '#bbf7d0', n: 0.5 }), 'fond', { x: 330, y: 540 });
  const pi = placer(piece('pipette', 270, { r: '#bbf7d0', n: 0.62 }), 'pointe', ancre(be, 'col'), 0, 0.5 * be.h);
  const pr = placer(piece('propipette', 70), 'pointe', ancre(pi, 'col'));
  return [be, pi, pr,
    ...legende('propipette', local(pr, 70, 30), 110),
    ...legende('pipette jaugée : prélève un volume précis', local(pi, 60, 50), 120),
    ...legende('solution mère (dans un bécher)', local(be, 92, 60), 100, 18)];
}
function fiole() {
  const fi = placer(piece('fiole', 190, { r: '#dbeafe', n: 0.3 }), 'fond', { x: 420, y: 540 });
  const pi = placer(piece('pipette', 270, { r: '#bbf7d0', n: 0.62 }), 'pointe', ancre(fi, 'col'), 0, 0.3 * fi.h);
  const ps = placer(piece('pissette', 150), 'fond', { x: 600, y: 540 });
  return [fi, pi, ps,
    ...legende('pipette jaugée : la solution mère s’écoule dans la fiole', local(pi, 62, 30), 110),
    ...legende('fiole jaugée (trait de jauge)', local(fi, 6, 85), -70, 10),
    ...legende('pissette d’eau distillée : on ajuste au trait de jauge', local(ps, 90, 40), 70, -10)];
}
export const MONTAGES = [
  ['titrage', 'Titrage colorimétrique', titrage],
  ['titragePh', 'Titrage pH-métrique', titragePh],
  ['reflux', 'Chauffage à reflux', reflux],
  ['distillation', 'Distillation simple', distillation],
  ['fractionnee', 'Distillation fractionnée', distillationFractionnee],
  ['deanStark', 'Montage de Dean-Stark', deanStark],
  ['soxhlet', 'Extraction au Soxhlet', soxhlet],
  ['filtration', 'Filtration sous vide', filtrationVide],
  ['decantation', 'Décantation en ampoule à décanter', decantation],
  ['hydro', 'Hydrodistillation', hydrodistillation],
  ['ccm', 'Chromatographie sur couche mince', ccm],
  ['prelevement', 'Prélèvement à la pipette jaugée', prelevement],
  ['fiole', 'Préparation d’une solution en fiole jaugée', fiole],
];
export const fabriquerMontage = k => { const m = MONTAGES.find(x => x[0] === k); return m ? arrondir(m[2]()) : []; };
