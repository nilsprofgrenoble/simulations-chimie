// ════════════════════════════════════════════════════════════════════════════
//  « METTRE EN ROUTE LE MONTAGE » : ce qui se passe quand on met en route le montage de l'élève (modèle, sans DOM).
//  Montage correct : il fonctionne (chauffage, ébullition, eau qui circule, gouttes qui coulent, récipients qui se remplissent…).
//  Montage faux : la conséquence réaliste de la PREMIÈRE erreur (vapeurs qui s'échappent, surpression, soubresauts, pièce qui tombe…),
//  puis le message habituel de la règle. Affichage : MontageExo.jsx (composant Marche). Testé par montageMarche.test.mjs.
//  Un scénario = { type, duree (s), textes, effets (dessins animés en coordonnées de la paillasse), pieces (animations de pièces), niveaux(t) }.
// ════════════════════════════════════════════════════════════════════════════
import { VERRERIE, pointsTuyau } from './texteDessin.js';
import { ancres, local, estTuyau, boitePiece, centre, BANC, verifier, groupe } from './montageExo.js';

const CHAUFFAGES = new Set(['chauffeBallon', 'chauffeAgitant']);
const CONDENSEURS = new Set(['refrigerant', 'refrigerantBoules']);
const VERSEURS = new Set(['burette', 'ampoule', 'ampouleCoulee', 'colonneChroma', 'buchner']);
const DANGER = new Set(['intrus-bouchon', 'intrus-bunsen']);
const par = (l, uid) => l.find(p => p.uid === uid);
const anc = (p, k) => ancres(p).find(a => a.k === k);
const interieur = p => !!(VERRERIE[p.v] || {}).int && !estTuyau(p);
const r1 = v => Math.round(v * 10) / 10;
// point du dessin → repère local de la pièce (boîte 100 × 100), inverse de local()
function versLocal(p, x, y) {
  const c = centre(p), a = -(p.rot || 0) * Math.PI / 180, dx = x - c.x, dy = y - c.y;
  const lx = c.x + dx * Math.cos(a) - dy * Math.sin(a), ly = c.y + dx * Math.sin(a) + dy * Math.cos(a);
  return { x: (lx - p.x) / p.w * 100, y: (ly - p.y) / p.h * 100 };
}
// surface du liquide d'une pièce (n : fraction de remplissage), en coordonnées de la paillasse
export function surface(p, n = p.n ?? (VERRERIE[p.v] || {}).n0 ?? 0.3) {
  const d = VERRERIE[p.v] || {}, [a, b] = d.ny || [10, 95];
  return local(p, 50, b - Math.max(0, Math.min(1, n)) * (b - a));
}
// pièces chauffées : posées dans un chauffe-ballon
const chauffees = l => l.filter(p => p.liens.some(k => { const h = par(l, k.h); return h && CHAUFFAGES.has(h.v); }));
const chauffage = l => l.filter(p => CHAUFFAGES.has(p.v));
const eauBranchee = l => ['eauIn', 'eauOut'].every(v => l.some(p => p.v === v && p.liens.length));
// récipient qui reçoit ce qui coule du point (x, y) : la pièce où entre la pointe, sinon le premier récipient ouvert dessous
function recepteur(l, s, pt) {
  const k = s.liens.find(x => ancres(s)[x.a]?.k === 'pointe'), h = k && par(l, k.h);
  if (h) return interieur(h) ? h : 'conduit';
  const sous = l.filter(p => p !== s && interieur(p) && !estTuyau(p) && p.v !== 'thermometre' && p.v !== 'pipette' && !VERSEURS.has(p.v)).filter(p => { const b = boitePiece(p); return pt.x > b.x + b.w * 0.15 && pt.x < b.x + b.w * 0.85 && b.y + b.h > pt.y + 4; });
  sous.sort((a, b) => boitePiece(a).y - boitePiece(b).y);
  return sous[0] || null;
}
// sol sous un point : dessus de la première pièce rencontrée, sinon la paillasse
function sol(l, s, pt, sansRecipient = false) {
  const ys = l.filter(p => p !== s && !estTuyau(p) && p.v !== 'potence' && !(sansRecipient && interieur(p))).map(boitePiece).filter(b => pt.x > b.x && pt.x < b.x + b.w && b.y > pt.y + 2).map(b => b.y);
  return Math.min(BANC, ...ys);
}
// début du trajet d'une goutte dans une pièce qui verse : un peu au-dessus de sa pointe, le long de son axe
function depart(s) {
  if (CONDENSEURS.has(s.v) || s.v === 'allongeVide') return anc(s, 'col');
  return local(s, 50, 80);
}

// ── fonctionnement « normal » : chaque partie du montage s'anime selon ce qui est branché ──
function fonctionnement(l, { eau = true, gris = [], horsRecipient = false } = {}) {
  const ef = [], niv = {}, pcs = {};
  const flacons = chauffees(l), chaud = flacons.length > 0;
  let distille = false;
  for (const c of chauffage(l)) { const pl = anc(c, 'plateau'); ef.push({ k: 'lueur', x: r1(pl.x), y: r1(pl.y + c.h * 0.1), rx: r1(c.w * 0.36), ry: r1(c.h * 0.16) }); }
  for (const f of flacons) {
    const fo = anc(f, 'fond') || local(f, 50, 96), su = surface(f), co = anc(f, 'col');
    ef.push({ k: 'bulles', x: r1(fo.x), demi: r1(f.w * 0.22), yb: r1(fo.y - 6), ys: r1(su.y + 2) });
    if (co) ef.push({ k: 'vapeur', x: r1(co.x), y: r1(su.y - 4), h: r1(Math.max(30, su.y - co.y + 30)) });
  }
  // eau dans les tuyaux et dans la gaine du réfrigérant
  if (eau && eauBranchee(l)) {
    for (const t of l.filter(p => p.v === 'eauIn' || p.v === 'eauOut')) {
      const P = pointsTuyau(t, 14).map(([x, y]) => [r1(x), r1(y)]);
      ef.push({ k: 'eau', pts: t.v === 'eauIn' ? P.reverse() : P });
    }
    for (const r of l.filter(p => CONDENSEURS.has(p.v))) {
      const pts = ancres(r).filter(a => a.k === 'eau').sort((a, b) => b.y - a.y);
      if (pts.length === 2) {   // dans la gaine : de l'entrée du bas à la sortie du haut, le long de la paroi
        const [ya, yb] = pts.map(a => versLocal(r, a.x, a.y).y), cote = versLocal(r, pts[0].x, pts[0].y).x < 50 ? 28 : 72;
        ef.push({ k: 'eau', pts: [pts[0], local(r, cote, ya), local(r, cote, yb), pts[1]].map(a => [r1(a.x), r1(a.y)]), gaine: 1 });
      }
    }
  }
  for (const t of l.filter(p => p.v === 'vide' && p.liens.length)) ef.push({ k: 'air', pts: pointsTuyau(t, 14).map(([x, y]) => [r1(x), r1(y)]) });
  // ce qui coule : condensat (si on chauffe et que l'eau refroidit), burette, ampoule, colonne, Büchner…
  const sources = l.filter(p => !gris.includes(p.uid) && ((CONDENSEURS.has(p.v) && chaud && eau && eauBranchee(l)) || (p.v === 'allongeVide' && chaud && eau && eauBranchee(l)) || VERSEURS.has(p.v)));
  for (const s of sources) {
    if ((s.v === 'ampoule' || s.v === 'ampouleCoulee') && l.some(b => b.v === 'bouchon' && b.liens.some(k => k.h === s.uid))) continue;
    const pt = anc(s, 'pointe'); if (!pt) continue;
    const d0 = depart(s), rec0 = recepteur(l, s, pt), rec = horsRecipient && rec0 !== 'conduit' && !flacons.includes(rec0) && (CONDENSEURS.has(s.v) || s.v === 'allongeVide') ? null : rec0, coul = s.v === 'colonneChroma' ? '#facc15' : s.r || (flacons[0] && flacons[0].r) || '#bae6fd';
    if (s.v === 'colonneChroma' && !(s.rot % 360)) {   // les deux bandes descendent dans la silice : la jaune (ferrocène, moins retenue) plus vite que l'orange
      const y = v => r1(local(s, 50, v).y), x = r1(local(s, 28, 0).x), w = r1(local(s, 72, 0).x - x);
      ef.push({ k: 'bandes', x, w, y0: y(35), y1: y(75), bandes: [{ c: '#ea580c', y: y(42), h: r1(y(47) - y(42)), dy: r1(y(62) - y(42)) }, { c: '#facc15', y: y(57), h: r1(y(61) - y(57)), dy: r1(y(75) - y(57)), sort: 1 }] });
    }
    const trajet = [[r1(d0.x), r1(d0.y)], [r1(pt.x), r1(pt.y)]];
    if (rec === 'conduit') { ef.push({ k: 'goutte', pts: trajet, c: coul }); continue; }
    if (rec) {
      const su = surface(rec);
      trajet.push([r1(pt.x), r1(Math.max(pt.y + 4, su.y))]);
      ef.push({ k: 'goutte', pts: trajet, c: coul });
      if (flacons.includes(rec)) continue;   // reflux : le liquide retombe dans le ballon chauffé
      if (CONDENSEURS.has(s.v) || s.v === 'allongeVide') distille = true;
      const n0 = rec.n ?? 0, plein = rec.v === 'soxhlet' ? 'siphon' : rec.v === 'deanStark' ? 'eau' : 'monte';
      niv[rec.uid] = { n0, r: rec.r || coul, mode: plein };
      if (s.n != null && !CONDENSEURS.has(s.v)) niv[s.uid] = { n0: s.n, mode: 'baisse' };
    } else {
      const y = sol(l, s, pt, horsRecipient);
      trajet.push([r1(pt.x), r1(y - 2)]);
      ef.push({ k: 'goutte', pts: trajet, c: coul }, { k: 'flaque', x: r1(pt.x), y: r1(y), rx: 34, c: coul });
    }
  }
  if (distille) for (const f of flacons) if (!niv[f.uid]) niv[f.uid] = { n0: f.n ?? 0.35, mode: 'distille' };
  // pipette avec propipette : on aspire (la pipette se remplit, le bécher se vide)
  for (const pi of l.filter(p => p.v === 'pipette')) {
    if (l.some(p => p.v === 'propipette' && (p.liens.some(k => k.h === pi.uid) || pi.liens.some(k => k.h === p.uid)))) {
      niv[pi.uid] = { n0: 0.05, r: pi.r || '#f9a8d4', mode: 'aspire' };
      const pt = anc(pi, 'pointe'), b = pt && recepteur(l, pi, { x: pt.x, y: pt.y - 40 });
      if (b && b !== 'conduit' && b.n != null) niv[b.uid] = { n0: b.n, mode: 'baisse' };
    } else { const pt = anc(pi, 'pointe'), rec = pt && recepteur(l, pi, pt); if (rec && rec !== 'conduit') { const su = surface(rec); ef.push({ k: 'goutte', pts: [[r1(pt.x), r1(pt.y - 30)], [r1(pt.x), r1(pt.y)], [r1(pt.x), r1(Math.max(pt.y + 4, su.y))]], c: pi.r || '#f9a8d4' }); niv[rec.uid] = { n0: rec.n ?? 0, r: rec.r || pi.r || '#f9a8d4', mode: 'monte' }; niv[pi.uid] = { n0: pi.n ?? 0.6, mode: 'baisse' }; } }
  }
  for (const pi of l.filter(p => p.v === 'pissette')) { const b = boitePiece(pi), rec = l.find(p => p.v === 'fiole'); if (rec) { const co = anc(rec, 'col'); ef.push({ k: 'goutte', pts: [[r1(b.x + b.w * 0.15), r1(b.y + 4)], [r1(co.x), r1(co.y + 6)]], c: '#e0f2fe' }); } }
  // thermomètre dans les vapeurs ou le liquide chauffé : il monte puis se stabilise
  if (chaud) for (const t of l.filter(p => p.v === 'thermometre')) niv[t.uid] = { n0: t.n ?? 0.4, mode: 'thermo' };
  // bain eau-glace : des cristaux apparaissent dans le ballon
  for (const b of l.filter(p => p.v === 'bainGlace')) {
    const f = l.find(p => interieur(p) && p.liens.some(k => k.h === b.uid)) || l.filter(interieur).find(p => { const bb = boitePiece(b), c = centre(p); return c.x > bb.x && c.x < bb.x + bb.w && boitePiece(p).y + boitePiece(p).h > bb.y; });
    if (f && !l.some(p => p.v === 'ampouleCoulee')) { const fo = anc(f, 'fond') || local(f, 50, 96); ef.push({ k: 'cristaux', x: r1(fo.x), y: r1(fo.y - 5), demi: r1(f.w * 0.2) }); }
  }
  // agitation : le barreau tourne
  for (const b of l.filter(p => p.v === 'barreau')) pcs[b.uid] = { a: 'tourne' };
  // CCM : l'éluant monte sur la plaque, les taches apparaissent
  for (const pl of l.filter(p => p.v === 'plaqueCcm')) { const b = boitePiece(pl), cu = l.find(p => p.v === 'cuveCcm' || p.v === 'cuveCcmB'), y0 = cu ? surface(cu).y : b.y + b.h * 0.9; ef.push({ k: 'front', x: r1(b.x + 2), w: r1(b.w - 4), y0: r1(y0), y1: r1(b.y + b.h * 0.12) }); }
  // mesures : l'appareil affiche une valeur qui évolue
  for (const m of l.filter(p => p.v === 'phmetre' || p.v === 'conductimetre')) { const b = boitePiece(m); ef.push({ k: 'mesure', x: r1(b.x + b.w / 2), y: r1(b.y - 10), u: l.some(p => p.v === 'cellule') ? 'mS/cm' : 'pH' }); }
  for (const u of gris) { pcs[u] = { a: 'gris' }; const p = par(l, u); if (p && !estTuyau(p)) { const b = boitePiece(p); ef.push({ k: 'etiquette', x: r1(b.x + b.w / 2), y: r1(b.y) }); } }
  return { ef, niv, pcs };
}

// ── niveau des liquides à l'instant t (0 → 1) ──
export function niveaux(sc, t) {
  const res = {};
  for (const [u, s] of Object.entries(sc.niv || {})) {
    const k = Math.min(1, Math.max(0, t));
    if (s.mode === 'monte') res[u] = { n: Math.min(0.92, s.n0 + 0.3 * k), r: s.r };
    else if (s.mode === 'baisse') res[u] = { n: Math.max(0.03, s.n0 - 0.3 * k) };
    else if (s.mode === 'distille') res[u] = { n: Math.max(0.08, s.n0 - 0.12 * k) };
    else if (s.mode === 'aspire') res[u] = { n: Math.min(0.85, s.n0 + 0.8 * k), r: s.r };
    else if (s.mode === 'thermo') res[u] = { n: Math.min(0.72, s.n0 + 0.32 * Math.min(1, k / 0.55)) };
    else if (s.mode === 'siphon') { const c = (k * 2) % 1; res[u] = { n: c < 0.8 ? 0.12 + 0.68 * c / 0.8 : 0.12 + 0.68 * (1 - (c - 0.8) / 0.2), r: s.r }; }
    else if (s.mode === 'eau') res[u] = { n: Math.min(0.75, s.n0 + 0.25 * k), r2: '#bfdbfe', n2: 0.05 + 0.35 * k };
  }
  return res;
}

// ── scénario : fonctionnement normal ou conséquence de la première erreur ──
const TEXTES = {
  marche: 'Le montage fonctionne.',
  inutile: 'Le montage fonctionne… mais une pièce ne sert à rien.',
  fuite: 'Les vapeurs ne sont pas condensées : elles s’échappent du montage !',
  surpression: 'Arrêt d’urgence : surpression dans le montage fermé !',
  soubresauts: 'Ébullition irrégulière : soubresauts et projections de liquide !',
  chute: 'Une pièce ne repose sur rien : elle tombe et se brise.',
  bascule: 'Rien ne tient le montage : il bascule quand on abaisse le chauffage.',
  flaque: 'Le distillat coule… mais aucun récipient ne le recueille !',
  flamme: 'Les vapeurs inflammables prennent feu au contact de la flamme !',
  froid: 'Rien ne chauffe : le mélange reste froid.',
  bouche: 'L’air ne peut pas entrer par le haut : le liquide ne coule pas.',
  probleme: 'Le montage ne peut pas fonctionner ainsi.',
};
export const DUREES = { marche: 6, inutile: 6, chute: 3, bascule: 3.5, froid: 2.5, bouche: 3, probleme: 2.2 };
export function scenario(regles, l) {
  const r = verifier(regles, l), id = r.premier && r.premier.id, cibles = (r.premier && r.premier.cibles) || [];
  const flacons = chauffees(l), chaud = flacons.length > 0;
  const sc = (type, base, plus = {}) => ({ type, duree: DUREES[type] || 4, texte: TEXTES[type], ok: r.ok, id, cibles, ef: base.ef, niv: base.niv, pcs: base.pcs, ...plus });
  if (r.ok) return sc('marche', fonctionnement(l));
  const echecs = r.echecs.map(x => x.id);
  if (echecs.every(x => x.startsWith('intrus-') && !DANGER.has(x))) {
    const gris = [...new Set(r.echecs.flatMap(x => x.cibles || []))];
    return sc('inutile', fonctionnement(l, { gris }));
  }
  const point = f => anc(f, 'col') || local(f, 50, 2);
  if ((id === 'eau' || id === 'sens' || id === 'refrigerant') && chaud) {
    const base = fonctionnement(l, { eau: id === 'sens' }), ou = [];
    const rs = l.filter(p => CONDENSEURS.has(p.v));
    if (rs.length) for (const rf of rs) { const versFlacon = rf.liens.some(k => ancres(rf)[k.a]?.k === 'pointe' && par(l, k.h) && interieur(par(l, k.h))); const a = versFlacon ? anc(rf, 'col') : anc(rf, 'pointe'); ou.push(a); }
    else { const co = l.find(p => p.v === 'coude' && flacons.some(f => p.liens.some(k => k.h === f.uid))); ou.push(co ? local(co, 100, 38) : point(flacons[0])); }
    base.ef = base.ef.filter(e => e.k !== 'goutte').concat(ou.map(a => ({ k: 'fumee', x: r1(a.x), y: r1(a.y), retard: 1 })));
    return sc('fuite', base);
  }
  if ((id === 'intrus-bouchon' || id === 'ouvert') && chaud) {
    const base = fonctionnement(l);
    base.ef = base.ef.filter(e => e.k !== 'goutte');
    return sc('surpression', base, { tremble: 1 });
  }
  if (id === 'ponce' && chaud) {
    const base = fonctionnement(l);
    base.ef = base.ef.map(e => (e.k === 'bulles' ? { ...e, fort: 1 } : e));
    for (const f of flacons) { const su = surface(f); base.ef.push({ k: 'projection', x: r1(su.x), y: r1(su.y), demi: r1(f.w * 0.25) }); }
    return sc('soubresauts', base);
  }
  if (id === 'air') {
    const pcs = {}, ef = [];
    for (const u of cibles) {
      const p = par(l, u); if (!p) continue;
      const b = boitePiece(p), dy = r1(Math.max(0, BANC - (b.y + b.h)));
      for (const q of groupe(l, u)) { const pq = par(l, q); if (pq && !estTuyau(pq) && pq.v !== 'potence') pcs[q] = { a: 'tombe', dy }; }
      ef.push({ k: 'eclats', x: r1(b.x + b.w / 2), y: BANC, retard: 0.9 });
    }
    return sc('chute', { ef, niv: {}, pcs });
  }
  if (id === 'tenu') {
    const ch = chauffage(l)[0], f = flacons[0] || l.find(p => interieur(p) && !estTuyau(p));
    if (ch && f) {
      const pcs = {}, bas = new Set([ch.uid]);
      for (const p of l) if (p.v === 'elevateur' && ch.liens.some(k => k.h === p.uid)) bas.add(p.uid);
      const fo = anc(f, 'fond') || local(f, 50, 98);
      // ce qui bascule : le ballon et ce qui y est emboîté, sauf les pièces tenues par leur propre pince (elles restent en place)
      const tenue = p => l.some(q => q.v === 'potence') && p.liens.some(k => par(l, k.h)?.v === 'potence');
      const chute = new Set([f.uid]), file = [f];
      while (file.length) {
        const p = file.pop();
        const voisins = l.filter(q => !chute.has(q.uid) && (q.liens.some(k => k.h === p.uid) || p.liens.some(k => k.h === q.uid)));
        for (const q of voisins) { if (bas.has(q.uid) || q.v === 'potence' || estTuyau(q) || q.liens.some(k => k.h === 'banc') || tenue(q)) continue; chute.add(q.uid); file.push(q); }
      }
      for (const q of chute) { pcs[q] = { a: 'bascule', ox: r1(fo.x + f.w * 0.5), oy: r1(fo.y - f.h * 0.15), dy: 26 }; }
      for (const t of l.filter(p => estTuyau(p) && p.liens.some(k => pcs[k.h]))) pcs[t.uid] = { ...pcs[f.uid] };   // les tuyaux suivent
      for (const u of bas) if (par(l, u).v !== 'elevateur') pcs[u] = { a: 'descend', dy: 30 };
      for (const u of bas) if (par(l, u).v === 'elevateur') pcs[u] = { a: 'ecrase', oy: r1(anc(par(l, u), 'fond').y) };
      return sc('bascule', { ef: [{ k: 'eclats', x: r1(fo.x + 40), y: BANC, retard: 1.4 }], niv: {}, pcs });
    }
  }
  if (id === 'recueil') return sc('flaque', fonctionnement(l, { horsRecipient: true }));
  if (id === 'intrus-bunsen') {
    const bu = l.find(p => p.v === 'bunsen'), base = chaud ? fonctionnement(l) : { ef: [], niv: {}, pcs: {} };
    if (bu) {
      const b = boitePiece(bu); base.ef.push({ k: 'flamme', x: r1(b.x + b.w / 2), y: r1(b.y + 4), s: 1 });
      const haut = flacons[0] || l.find(p => interieur(p) && p.v !== 'thermometre');
      if (haut) { const a = point(haut); base.ef.push({ k: 'flamme', x: r1(a.x), y: r1(a.y), s: 2.2, retard: 1 }); }
      return sc('flamme', base);
    }
  }
  if (id === 'chauffage') return sc('froid', { ef: [], niv: {}, pcs: {} });
  if (id === 'bouchon' && l.some(p => p.v === 'ampoule')) return sc('bouche', { ef: [], niv: {}, pcs: {} });
  const pcs = {}; for (const u of cibles) pcs[u] = { a: 'clignote' };
  return sc('probleme', { ef: [], niv: {}, pcs });
}
