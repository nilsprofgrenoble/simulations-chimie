import { useState, useRef } from "react";
import { stylePetitBouton, LigneMesure, avecIndices } from "../commun";
import { ecrire, ecrireAvecIncertitude, uniteQuotient, diagnostics, testDispersion, echelle } from "./grapheurModele";
import { NB_PARAMETRES, echelleLog, valeurSegments, courbeLissee } from "./grapheurCalculs";
import "./Grapheur.css";
import { Pic } from "../Pictos";

// ====================================================
//  BRIQUES DU GRAPHIQUE DE MESURES (utilisées par le tableur, page 324) : tracé (Graphique), écarts au modèle (Residus),
//  résultats et hypothèses d'un ajustement, intersection de deux droites.
//  L'ancien outil « Grapheur » (page 124) a été retiré le 8 décembre 2026 : ses documents ont été recopiés dans le tableur
//  (grapheurVersTableur.js). Calculs : grapheurModele.js et grapheurCalculs.js (testés).
// ====================================================

const NBSP = ' ';
const BLEU = '#1d4ed8', ORANGE = '#d9730d', VERT = '#15803d', GRIS = '#64748b', VIOLET = '#7c3aed';


const nomAxe = c => c.unite ? `${c.nom} (${c.unite})` : c.nom;
const SUPER = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '-': '⁻' };
// unité « uy · ux^(−p) » : « m·s⁻² », « s⁻¹ »…
function unitePuissance(uy, ux, p) {
  const sup = n => String(n).split('').map(c => SUPER[c] || c).join('');
  const bas = ux ? (p === 0 ? '' : ux + sup(-p)) : '';
  return [uy, bas].filter(Boolean).join('·');
}

// ── Axes ────────────────────────────────────────────────────────────────────────────────────────
// Un axe : bornes (en unités de position : valeur, ou log10(valeur)), graduations, conversions
// o (facultatif, réglages de l'élève) : { min, max, pas (écart entre deux graduations), sous (nombre de subdivisions du quadrillage secondaire) }
function axe(vals, log, o) {
  const lo0 = Math.min(...vals), hi0 = Math.max(...vals);
  const regle = o && (Number.isFinite(o.min) || Number.isFinite(o.max) || o.pas > 0 || o.sous >= 2);
  const mi = regle && Number.isFinite(o.min) && (!log || o.min > 0) ? o.min : null, ma = regle && Number.isFinite(o.max) && (!log || o.max > 0) ? o.max : null;
  if (log) {
    const l = echelleLog(lo0, hi0);
    let lo = l.min, hi = l.max;
    if (mi != null) lo = Math.log10(mi);
    if (ma != null) hi = Math.log10(ma);
    if (!(hi > lo)) { lo = l.min; hi = l.max; }
    return { log: true, lo, hi, tr: Math.log10, inv: v => 10 ** v,
      ticks: l.graduations.filter(g => !regle || (Math.log10(g.v) >= lo - 1e-9 && Math.log10(g.v) <= hi + 1e-9)).map(g => ({ pos: Math.log10(g.v), label: g.principale || l.max - l.min <= 1 ? ecrire(g.v, 3) : null })) };
  }
  if (!regle) { const e = echelle(lo0, hi0, 5); return { log: false, lo: e.min, hi: e.max, tr: v => v, inv: v => v, ticks: e.graduations.map(g => ({ pos: g, label: ecrire(g, 3) })) }; }
  let lo, hi;
  if (mi != null && ma != null && ma > mi) { lo = mi; hi = ma; }
  else { const e = echelle(mi ?? lo0, ma ?? hi0, 5); lo = mi ?? e.min; hi = ma ?? e.max; if (!(hi > lo)) { lo = e.min; hi = e.max; } }
  const net = v => Number(v.toPrecision(12)), eps = (hi - lo) * 1e-9;
  let majeures;
  if (o.pas > 0 && (hi - lo) / o.pas <= 200) { majeures = []; for (let k = Math.ceil(lo / o.pas - 1e-9); k * o.pas <= hi + eps; k++) majeures.push(net(k * o.pas)); }
  else majeures = echelle(lo, hi, 5, false).graduations.filter(v => v >= lo - eps && v <= hi + eps);
  const ticks = majeures.map(g => ({ pos: g, label: ecrire(g, 3) }));
  if (o.sous >= 2 && majeures.length >= 2) {
    const d = (majeures[1] - majeures[0]) / o.sous;
    for (let v = majeures[0] - (o.sous - 1) * d; v <= hi + eps; v += d) if (v >= lo - eps && !majeures.some(m => Math.abs(m - v) < d / 10)) ticks.push({ pos: net(v), label: null });
  }
  return { log: false, lo, hi, tr: v => v, inv: v => v, ticks };
}

// ── Graphique ──────────────────────────────────────────────────────────────────────────────────
// Un graphique peut porter plusieurs courbes (axe d'ordonnées de gauche ou de droite). Chaque courbe : { key, s, c (colonne), couleur, forme, mode, pts, axe, principale }.
// Seule la courbe principale porte le modèle, les barres d'incertitude et la tangente.
const W0 = 360, H0 = 270, ML0 = 46, MR = 12, MT = 12, MB = 42, MR_DROITE = 62;

// Repère d'un point de mesure : rond, carré, losange, triangle (on ne distingue pas les courbes par la seule couleur)
// contour = false : points serrés (beaucoup de mesures) : sans liseré blanc, sinon chaque point efface le précédent et la courbe disparaît
function Marque({ forme, x, y, couleur, plein = true, r = 4, contour = true }) {
  const f = plein ? couleur : 'white', st = plein ? (contour ? 'white' : 'none') : couleur, sw = plein ? 1.5 : 2.2;
  if (forme === 'x') return <g stroke={couleur} strokeWidth={2.2} strokeLinecap="round"><line x1={x - r} y1={y - r} x2={x + r} y2={y + r}/><line x1={x - r} y1={y + r} x2={x + r} y2={y - r}/></g>;   // point écarté (aberrant)
  if (forme === 1) return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={f} stroke={st} strokeWidth={sw}/>;
  if (forme === 2) return <polygon points={`${x},${y - r * 1.3} ${x + r * 1.3},${y} ${x},${y + r * 1.3} ${x - r * 1.3},${y}`} fill={f} stroke={st} strokeWidth={sw}/>;
  if (forme === 3) return <polygon points={`${x},${y - r * 1.25} ${x + r * 1.2},${y + r} ${x - r * 1.2},${y + r}`} fill={f} stroke={st} strokeWidth={sw}/>;
  return <circle cx={x} cy={y} r={r} fill={f} stroke={st} strokeWidth={sw}/>;
}

// Panneau de la méthode des tangentes (partagé avec le tableur)
export function PanneauTangentes({ tgs, ecartB, cx, cy, logs, onRecommencer }) {
  const NB = '\u00A0';
  return <div className="gr-lecture-outil" aria-live="polite" data-panneau-tangentes="1">
    {logs ? 'Les tangentes ne sont pas tracées en échelle logarithmique : décochez « en log ».'
      : !tgs ? 'Étape 1 : touchez un point de la courbe, d’un côté du saut de ' + cy.nom + ' : la tangente en ce point est tracée.'
      : !tgs.B ? <>Étape 2 : touchez maintenant un point de l’autre côté du saut. La deuxième tangente sera <b>parallèle</b> à la première (pente{NB}={NB}{ecrire(tgs.p, 4)}).</>
      : <>
        <div>Les deux tangentes (violettes) sont parallèles. La droite verte pointillée est à égale distance des deux.</div>
        {tgs.eq ? <div className="gr-mesure" data-resultat-tangentes="1"><b>{cx.nom}<sub>éq</sub>{NB}={NB}{ecrire(tgs.eq.x, 4)}{cx.unite ? NB + cx.unite : ''}</b> ; {cy.nom}{NB}={NB}{ecrire(tgs.eq.y, 4)}{cy.unite ? NB + cy.unite : ''}</div>
          : <div className="gr-avert">⚠ La droite verte ne coupe pas la courbe entre les deux points : choisissez deux points de part et d’autre du saut.</div>}
        {ecartB != null && ecartB > 0.35 && <div className="gr-avert" data-avert-tangentes="1">⚠ La deuxième tangente ne semble pas toucher la courbe : en B, la courbe a une pente différente. Touchez un autre point de ce côté, jusqu’à ce que la droite violette effleure la courbe.</div>}
        <div className="gr-note">Un nouveau toucher déplace le point B.</div>
        <details className="gr-hyp"><summary>Hypothèses de la méthode</summary><ul className="gr-note">
          <li>C’est une méthode graphique : le résultat dépend du choix des points A et B. Pour estimer l’incertitude, refaites la construction avec d’autres points.</li>
          <li>La pente de la première tangente est calculée avec le point touché et ses deux voisins : elle est sensible au bruit de mesure.</li>
          <li>On suppose la courbe à peu près symétrique de part et d’autre de l’équivalence ; sinon la droite verte coupe la courbe à côté du vrai point d’équivalence.</li>
          <li>L’équivalence est lue sur la ligne brisée qui joint les points de mesure (interpolation linéaire entre deux points voisins).</li></ul></details>
      </>}
    {tgs && <div><button onClick={onRecommencer} style={stylePetitBouton(false, GRIS)}>↺ Recommencer</button></div>}
  </div>;
}

// echelles (facultatif) : { x, y, y2 } réglages de chaque axe (voir axe()) ; onAxe(nom) : double-clic sur un axe ('x', 'y', 'y2')
export function Graphique({ gid, courbes, modele, bornes, supModeles, inter, logx, logy, xVals, outil, aimant, vise, ret, survol, tang, tgs, lecture, onPoser, onSurvol, largeur, hauteur, titreX, titreY, titreD, classe, echelles, onAxe }) {
  const ref = useRef(null);
  const W = largeur || W0, H = hauteur || H0;   // dimensions : par défaut celles du grapheur ; le tableur passe la taille réelle (écritures de taille fixe)
  const logG = !!logy;                                     // l'échelle logarithmique en y ne concerne que l'axe de gauche
  const gauche = courbes.filter(c => c.axe !== 'd'), droite = courbes.filter(c => c.axe === 'd');
  const principale = courbes.find(c => c.principale);
  const okx = v => !logx || v > 0;
  const idxDe = c => c.s.x.map((_, i) => i).filter(i => okx(c.s.x[i]) && (!(logG && c.axe !== 'd') || c.s.y[i] > 0));
  const idxs = courbes.map(idxDe);
  if (idxs.every(a => a.length === 0)) return <div className="gr-vide">Aucun point à tracer : complétez le tableau{(logx || logG) ? ' (une échelle logarithmique n’accepte que des valeurs positives)' : ''}.</div>;
  const MRd = droite.length ? MR_DROITE : MR;
  const bas = (c, i) => (logG && c.axe !== 'd' && c.s.y[i] - c.s.u[i] <= 0 ? c.s.y[i] : c.s.y[i] - c.s.u[i]);
  const valsG = [], valsD = [];
  courbes.forEach((c, k) => {
    const cible = c.axe === 'd' ? valsD : valsG;
    idxs[k].forEach(i => { if (c.principale) cible.push(bas(c, i), c.s.y[i] + c.s.u[i]); else cible.push(c.s.y[i]); });
    if (c.mode === 'histogramme' && !(logG && c.axe !== 'd')) cible.push(0);
  });
  const xv = xVals.filter(okx);
  const E = echelles || {}, ax = axe(xv.length ? xv : [0, 1], logx, E.x), ay = axe(valsG.length ? valsG : [0, 1], logG, E.y), ay2 = droite.length ? axe(valsD.length ? valsD : [0, 1], false, E.y2) : null;
  // marge de gauche élargie quand les graduations sont longues (ex. 25000) : le titre de l'axe vertical ne les chevauche plus
  const ML = Math.max(ML0, Math.ceil(30 + 6.2 * Math.max(0, ...ay.ticks.filter(g => g.label).map(g => String(g.label).length))));
  const px = v => ML + (ax.tr(v) - ax.lo) / (ax.hi - ax.lo) * (W - ML - MRd);
  const pyG = v => H - MB - (ay.tr(v) - ay.lo) / (ay.hi - ay.lo) * (H - MT - MB);
  const pyD = v => H - MB - (ay2.tr(v) - ay2.lo) / (ay2.hi - ay2.lo) * (H - MT - MB);
  const pyc = c => (c.axe === 'd' && ay2 ? pyD : pyG);
  const pyPoint = p => (p.axe === 'd' && ay2 ? pyD : pyG)(p.y);
  const borne = v => Math.max(-5000, Math.min(5000, v));

  // modèle : trait plein dans la plage utilisée pour l'ajustement, pointillé en dehors (extrapolation)
  const tracer = (mod, b, py = pyG, sansLog = false) => {
    if (!mod) return { plein: '', hors: '' };
    const xs = [];
    for (let i = 0; i <= 160; i++) xs.push(ax.inv(ax.lo + (ax.hi - ax.lo) * i / 160));
    if (b) [b.lo, b.hi].forEach(v => { if (isFinite(v) && v >= xs[0] && v <= xs[xs.length - 1]) xs.push(v); });
    xs.sort((p, q) => p - q);
    const chemin = garde => {
      let d = '', debut = true;
      xs.forEach(xx => {
        const yy = mod.f(xx);
        if (!garde(xx) || !isFinite(yy) || (logG && !sansLog && yy <= 0)) { debut = true; return; }
        d += `${debut ? 'M' : 'L'}${px(xx).toFixed(1)} ${borne(py(yy)).toFixed(1)} `; debut = false;
      });
      return d;
    };
    return { plein: chemin(v => !b || (v >= b.lo && v <= b.hi)), hors: b ? chemin(v => v <= b.lo || v >= b.hi) : '' };
  };
  const { plein: traitPlein, hors: traitHors } = tracer(modele, bornes);
  const tracesSup = (supModeles || []).map(t => ({ ...t, ...tracer(t.m, t.active ? { lo: t.lo, hi: t.hi } : null) }));
  // modèles portés par les courbes ajoutées : tracés sur l'axe de leur courbe, dans la couleur de la courbe
  const tracesCourbes = courbes.flatMap(c => (c.mods || []).map(q => ({ cle: c.key, couleur: c.couleur, ...tracer(q.m, q.active ? { lo: q.lo, hi: q.hi } : null, pyc(c), c.axe === 'd') })));
  // courbes lissées (calculées une fois, pour le tracé et pour « suivre la courbe »)
  const lisses = courbes.map((c, k) => (c.mode === 'lissee' ? courbeLissee(idxs[k].map(i => c.s.x[i]), idxs[k].map(i => c.s.y[i])) : null));

  const actif = outil && (gid === 0 || outil === 'reticule' || outil === 'bornes' || outil === 'tangentes' || outil === 'points');
  const lire = ev => {
    const el = ref.current; if (!el) return null;
    const r = el.getBoundingClientRect(), vx0 = (ev.clientX - r.left) / r.width * W, vy0 = (ev.clientY - r.top) / r.height * H;
    // marge de tolérance autour de la zone tracée : un point posé sur un axe (premier point, x = 0…) reste cliquable ; le clic est ramené dans la zone
    const TOL = 16;
    if (vx0 < ML - TOL || vx0 > W - MRd + TOL || vy0 < MT - TOL || vy0 > H - MB + TOL) return null;
    const vx = Math.min(W - MRd, Math.max(ML, vx0)), vy = Math.min(H - MB, Math.max(MT, vy0));
    const x = ax.inv(ax.lo + (vx - ML) / (W - ML - MRd) * (ax.hi - ax.lo));
    const yG = ay.inv(ay.hi - (vy - MT) / (H - MT - MB) * (ay.hi - ay.lo));
    let pt = null, dmin = Infinity;
    // vise (tableur) : { cle : courbe visée (null = toutes), modele : lire sur le modèle de la courbe plutôt que sur ses points }
    if (aimant) courbes.forEach((c, k) => {
      if (vise && vise.cle && c.key !== vise.cle) return;
      const py = pyc(c), ordonnee = v => (c.axe !== 'd' && logG && v <= 0 ? null : py(v));
      const essayer = (xx, yy, d, surModele = false) => { if (d < dmin) { dmin = d; pt = { x: xx, y: yy, axe: c.axe, cle: c.key, nom: c.c.nom, unite: c.c.unite, suit: true, modele: surModele }; } };
      if (vise && vise.modele) {   // sur le modèle : le point du modèle à l'abscisse touchée (celui dont la plage contient x, sinon le premier)
        const ms = c.modsLire || []; if (!ms.length) return;
        const q = ms.find(t => t.active && x >= t.lo && x <= t.hi) || ms.find(t => !t.active) || ms[0], v = q.m.f(x);
        if (isFinite(v)) { const o = ordonnee(v); if (o != null) essayer(x, v, Math.abs(o - vy), true); }
        return;
      }
      // le modèle, ou la ligne tracée (segments, courbe lissée) : on garde l'abscisse touchée ; « points » visés (tableur) : jamais le modèle
      const lignePropre = c.mode === 'segments' ? valeurSegments(c.s.x, c.s.y, x) : c.mode === 'lissee' ? valeurSegments(lisses[k].map(p => p.x), lisses[k].map(p => p.y), x) : null;
      const ligne = vise ? lignePropre : c.principale && modele ? modele.f(x) : c.mods && c.mods.length ? (c.mods.find(q => !q.active || (x >= q.lo && x <= q.hi)) || c.mods[0]).m.f(x) : lignePropre;
      if (ligne != null && isFinite(ligne)) { const o = ordonnee(ligne); if (o != null) essayer(x, ligne, Math.abs(o - vy)); }
      // les points de mesure visibles : on se place sur le plus proche
      if (c.mode === 'nuage' || c.mode === 'histogramme' || c.pts) idxs[k].forEach(i => { const o = ordonnee(c.s.y[i]); if (o != null) essayer(c.s.x[i], c.s.y[i], Math.hypot(px(c.s.x[i]) - vx, o - vy)); });
    });
    if (!pt) {
      const c0 = (vise && vise.cle && courbes.find(c => c.key === vise.cle)) || principale || gauche[0] || courbes[0], d = c0.axe === 'd' && ay2;
      pt = { x, y: d ? ay2.inv(ay2.hi - (vy - MT) / (H - MT - MB) * (ay2.hi - ay2.lo)) : yG, axe: d ? 'd' : 'g', cle: c0.key, nom: c0.c.nom, unite: c0.c.unite, suit: false };
    }
    let proche = null, d2 = Infinity;
    if (principale) idxs[courbes.indexOf(principale)].forEach(i => { const d = (px(principale.s.x[i]) - vx) ** 2 + (pyG(principale.s.y[i]) - vy) ** 2; if (d < d2) { d2 = d; proche = i; } });
    let ck = null, ci = null, dg = Infinity;   // point de mesure le plus proche, toutes courbes confondues (méthode des tangentes)
    courbes.forEach((c, k) => idxs[k].forEach(i => { const d = (px(c.s.x[i]) - vx) ** 2 + (pyc(c)(c.s.y[i]) - vy) ** 2; if (d < dg) { dg = d; ck = k; ci = i; } }));
    return { ...pt, i: proche, ck, ci, dpt: Math.sqrt(dg), xLibre: x, yLibre: yG };   // dpt : distance au point de mesure le plus proche (unités du dessin)
  };
  const dans = x => x >= ax.inv(ax.lo) && x <= ax.inv(ax.hi);
  const nomsAxe = cs0 => {
    const cs = cs0.filter(c => !c.exclus).length ? cs0.filter(c => !c.exclus) : cs0;   // les points écartés ne changent pas le nom de l'axe
    const unites = [...new Set(cs.map(c => c.c.unite))];
    return cs.length === 1 ? nomAxe(cs[0].c) : `${cs.map(c => c.c.nom).join(', ')}${unites.length === 1 && unites[0] ? ` (${unites[0]})` : ''}`;
  };
  const tailleTitre = t => (t.length > 26 ? 8.5 : t.length > 16 ? 10 : 12);   // titre d'axe long : police réduite pour rester dans le cadre
  const coulTitre = cs => (cs.length === 1 && courbes.length > 1 ? cs[0].couleur : '#0f172a');
  const nomsX = [...new Set(courbes.map(c => nomAxe(c.cx)))].join(' ; ');   // une seule abscisse le plus souvent ; sinon celles de chaque courbe
  const resume = `Graphique ${gid + 1} : ${courbes.map(c => `${nomAxe(c.c)}${c.axe === 'd' ? ' (axe de droite)' : ''}`).join(' ; ')} en fonction de ${nomsX}.${modele ? ' Une courbe modèle est tracée.' : ''}${supModeles && supModeles.length ? ` ${supModeles.length} autre${supModeles.length > 1 ? 's' : ''} modèle${supModeles.length > 1 ? 's' : ''} sont tracés.` : ''}${inter ? ` Le point d’intersection des deux modèles est repéré en x = ${ecrire(inter.x, 4)}.` : ''}`;
  const xmin = ax.inv(ax.lo), xmax = ax.inv(ax.hi);
  const pxb = v => (!isFinite(v) ? null : (logx && v <= 0 ? ML : px(v)));
  const bandeG = bornes && principale && bornes.active ? (pxb(bornes.lo) ?? ML) : null, bandeD = bornes && principale && bornes.active ? (pxb(bornes.hi) ?? (W - MRd)) : null;
  const bandesSup = [...(principale ? (supModeles || []).filter(t => t.active).map(t => ({ g: pxb(t.lo) ?? ML, d: pxb(t.hi) ?? (W - MRd), couleur: t.couleur })) : []),
    ...courbes.flatMap(c => (c.mods || []).filter(q => q.active).map(q => ({ g: pxb(q.lo) ?? ML, d: pxb(q.hi) ?? (W - MRd), couleur: c.couleur })))];

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={resume} data-gr-graphe={gid}
      data-echelle={`${ML / W},${(W - MRd) / W},${xmin},${xmax},${logx ? 1 : 0}`} className={`gr-svg${actif ? ' gr-svg-actif' : ''}${classe ? ' ' + classe : ''}`} xmlns="http://www.w3.org/2000/svg" fontFamily="sans-serif"
      onPointerDown={ev => { if (!actif) return; const p = lire(ev); if (p) onPoser({ ...p, graphe: gid }); }}
      onPointerMove={ev => { if (ev.pointerType === 'mouse' && outil === 'reticule' && actif) { const p = lire(ev); onSurvol(p ? { ...p, graphe: gid } : null); } }}
      onPointerLeave={() => onSurvol && onSurvol(null)}>
      <rect x="0" y="0" width={W} height={H} fill="white"/>
      <clipPath id={`gr-zone-${gid}`}><rect x={ML} y={MT} width={W - ML - MRd} height={H - MT - MB}/></clipPath>
      <clipPath id={`gr-zonep-${gid}`}><rect x={ML - 7} y={MT - 7} width={W - ML - MRd + 14} height={H - MT - MB + 14}/></clipPath>
      {bandeG != null && bandeD != null && <rect x={Math.min(bandeG, bandeD)} y={MT} width={Math.abs(bandeD - bandeG)} height={H - MT - MB} fill="#fff7ed" clipPath={`url(#gr-zone-${gid})`}/>}
      {bandesSup.map((b, k) => <rect key={`bs${k}`} x={Math.min(b.g, b.d)} y={MT} width={Math.abs(b.d - b.g)} height={H - MT - MB} fill={b.couleur} fillOpacity="0.08" clipPath={`url(#gr-zone-${gid})`}/>)}
      {ax.ticks.map((g, k) => <g key={`x${k}`}>
        <line x1={px(ax.inv(g.pos))} x2={px(ax.inv(g.pos))} y1={MT} y2={H - MB} stroke={g.label ? '#e2e8f0' : '#f1f5f9'} strokeWidth="1"/>
        {g.label && <text x={px(ax.inv(g.pos))} y={H - MB + 19} fontSize="11" fill="#334155" textAnchor="middle">{g.label}</text>}</g>)}
      {ay.ticks.map((g, k) => <g key={`y${k}`}>
        <line x1={ML} x2={W - MRd} y1={pyG(ay.inv(g.pos))} y2={pyG(ay.inv(g.pos))} stroke={g.label ? '#e2e8f0' : '#f1f5f9'} strokeWidth="1"/>
        {g.label && <text x={ML - 6} y={pyG(ay.inv(g.pos)) + 4.5} fontSize="11" fill={coulTitre(gauche)} textAnchor="end">{g.label}</text>}</g>)}
      {ay2 && ay2.ticks.map((g, k) => <g key={`d${k}`}>
        <line x1={W - MRd} x2={W - MRd + 4} y1={pyD(g.pos)} y2={pyD(g.pos)} stroke={coulTitre(droite)} strokeWidth="1.2"/>
        {g.label && <text x={W - MRd + 7} y={pyD(g.pos) + 4.5} fontSize="11" fill={coulTitre(droite)} textAnchor="start">{g.label}</text>}</g>)}
      <line x1={ML} x2={W - MRd} y1={H - MB} y2={H - MB} stroke="#334155" strokeWidth="1.5"/>
      <line x1={ML} x2={ML} y1={MT} y2={H - MB} stroke="#334155" strokeWidth="1.5"/>
      {ay2 && <line x1={W - MRd} x2={W - MRd} y1={MT} y2={H - MB} stroke={coulTitre(droite)} strokeWidth="1.5"/>}
      <text data-axe="x" x={(ML + W - MRd) / 2} y={H - 6} fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">{titreX || nomsX}{logx ? ' — échelle log' : ''}</text>
      <text data-axe="y" transform={`translate(15 ${(MT + H - MB) / 2}) rotate(-90)`} fontSize={tailleTitre((titreY || nomsAxe(gauche)) + (logG ? ' — log' : ''))} fontWeight="700" fill={coulTitre(gauche)} textAnchor="middle">{titreY || nomsAxe(gauche)}{logG ? ' — log' : ''}</text>
      {onAxe && <g fill="transparent" data-zones-axes="1">
        <rect x={ML} y={H - MB + 2} width={W - ML - MRd} height={MB - 2} style={{ cursor: 'pointer' }} onDoubleClick={ev => { ev.stopPropagation(); onAxe('x'); }}><title>Double-clic : régler l’échelle de l’axe horizontal</title></rect>
        <rect x={0} y={MT} width={ML - 2} height={H - MT - MB} style={{ cursor: 'pointer' }} onDoubleClick={ev => { ev.stopPropagation(); onAxe('y'); }}><title>Double-clic : régler l’échelle de l’axe vertical</title></rect>
        {ay2 && <rect x={W - MRd + 2} y={MT} width={MRd - 2} height={H - MT - MB} style={{ cursor: 'pointer' }} onDoubleClick={ev => { ev.stopPropagation(); onAxe('y2'); }}><title>Double-clic : régler l’échelle de l’axe de droite</title></rect>}
      </g>}
      {ay2 && <text data-axe="y2" transform={`translate(${W - 8} ${(MT + H - MB) / 2}) rotate(90)`} fontSize={tailleTitre(titreD || nomsAxe(droite))} fontWeight="700" fill={coulTitre(droite)} textAnchor="middle">{titreD || nomsAxe(droite)}</text>}
      {traitHors && <path d={traitHors} fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4" opacity="0.55" clipPath={`url(#gr-zone-${gid})`}/>}
      {traitPlein && <path d={traitPlein} fill="none" stroke={ORANGE} strokeWidth="2.5" clipPath={`url(#gr-zone-${gid})`}/>}
      {tracesSup.map((t, k) => <g key={`ms${k}`}>
        {t.hors && <path d={t.hors} fill="none" stroke={t.couleur} strokeWidth="2" strokeDasharray="5 4" opacity="0.55" clipPath={`url(#gr-zone-${gid})`}/>}
        {t.plein && <path d={t.plein} fill="none" stroke={t.couleur} strokeWidth="2.5" clipPath={`url(#gr-zone-${gid})`}/>}</g>)}
      {tracesCourbes.map((t, k) => <g key={`mc${k}`} data-modele-courbe={t.cle}>
        {t.hors && <path d={t.hors} fill="none" stroke={t.couleur} strokeWidth="2" strokeDasharray="5 4" opacity="0.55" clipPath={`url(#gr-zone-${gid})`}/>}
        {t.plein && <path d={t.plein} fill="none" stroke={t.couleur} strokeWidth="3" clipPath={`url(#gr-zone-${gid})`}/>}</g>)}
      {inter && principale && !logx && !logG && inter.x >= xmin && inter.x <= xmax && <g data-intersection="1">
        <line x1={px(inter.x)} x2={px(inter.x)} y1={borne(pyG(inter.y))} y2={H - MB} stroke="#0f172a" strokeWidth="1.5" strokeDasharray="4 4" clipPath={`url(#gr-zone-${gid})`}/>
        <circle cx={px(inter.x)} cy={borne(pyG(inter.y))} r="7" fill="white" fillOpacity="0.6" stroke="#0f172a" strokeWidth="2.2"/>
        <text x={px(inter.x) + 10} y={H - MB - 8} fontSize="11" fontWeight="800" fill="#0f172a" stroke="white" strokeWidth="3" paintOrder="stroke">{inter.texte}</text></g>}
      {tang && principale && !logx && !logG && <line x1={px(xmin)} y1={borne(pyG(tang.y0 + tang.pente * (xmin - tang.x0)))} x2={px(xmax)} y2={borne(pyG(tang.y0 + tang.pente * (xmax - tang.x0)))}
        stroke={VIOLET} strokeWidth="2" strokeDasharray="6 4" clipPath={`url(#gr-zone-${gid})`}/>}
      {tgs && courbes[tgs.k] && !logx && !logG && (() => { const pyT = pyc(courbes[tgs.k]); return <g data-methode-tangentes="1">
        {[[tgs.b1, '#7c3aed'], [tgs.b2, '#7c3aed'], [tgs.b, '#16a34a']].filter(([b]) => b != null).map(([b, c], k) =>
          <line key={k} x1={px(xmin)} y1={borne(pyT(tgs.p * xmin + b))} x2={px(xmax)} y2={borne(pyT(tgs.p * xmax + b))} stroke={c} strokeWidth={k === 2 ? 2 : 1.8} strokeDasharray={k === 2 ? '2 4' : '6 4'} clipPath={`url(#gr-zone-${gid})`}/>)}
        <circle cx={px(tgs.A.x)} cy={pyT(tgs.A.y)} r="6" fill="none" stroke="#7c3aed" strokeWidth="2.5"/>
        {tgs.B && <circle cx={px(tgs.B.x)} cy={pyT(tgs.B.y)} r="6" fill="none" stroke="#7c3aed" strokeWidth="2.5"/>}
        {tgs.eq && <g data-eq-tangentes="1">
          <line x1={px(tgs.eq.x)} x2={px(tgs.eq.x)} y1={pyT(tgs.eq.y)} y2={H - MB} stroke="#16a34a" strokeWidth="1.8" strokeDasharray="4 4"/>
          <circle cx={px(tgs.eq.x)} cy={pyT(tgs.eq.y)} r="6" fill="white" fillOpacity="0.7" stroke="#16a34a" strokeWidth="2.4"/>
          <text x={px(tgs.eq.x) + 9} y={H - MB - 8} fontSize="11" fontWeight="800" fill="#166534" stroke="white" strokeWidth="3" paintOrder="stroke">{`${courbes[tgs.k].cx ? courbes[tgs.k].cx.nom : 'x'}éq = ${ecrire(tgs.eq.x, 4)}${courbes[tgs.k].cx && courbes[tgs.k].cx.unite ? ' ' + courbes[tgs.k].cx.unite : ''}`}</text></g>}
      </g>; })()}
      {tang && principale && <circle cx={px(tang.x0)} cy={pyG(tang.y0)} r="6" fill="none" stroke={VIOLET} strokeWidth="2.5"/>}
      {lecture && principale && isFinite(lecture.y0) && lecture.y0 >= ay.inv(ay.lo) && lecture.y0 <= ay.inv(ay.hi) && <g>
        <line x1={ML} x2={lecture.x0 != null ? px(lecture.x0) : W - MRd} y1={pyG(lecture.y0)} y2={pyG(lecture.y0)} stroke={VERT} strokeWidth="1.8" strokeDasharray="5 4"/>
        {lecture.x0 != null && isFinite(lecture.x0) && <line x1={px(lecture.x0)} x2={px(lecture.x0)} y1={pyG(lecture.y0)} y2={H - MB} stroke={VERT} strokeWidth="1.8" strokeDasharray="5 4"/>}
      </g>}
      {courbes.map((c, k) => {
        const ordre = [...idxs[k]].sort((a, b) => c.s.x[a] - c.s.x[b]), py = pyc(c);
        const ligne = pts => pts.map((p, j) => `${j ? 'L' : 'M'}${px(p.x).toFixed(1)} ${borne(py(p.y)).toFixed(1)}`).join(' ');
        const info = i => `${c.cx.nom} = ${ecrire(c.s.x[i], 4)} ; ${c.c.nom} = ${ecrire(c.s.y[i], 4)}${c.principale && bornes && bornes.dedans[i] === false ? ' (hors de la plage utilisée pour le modèle)' : ''}`;
        let fond = null;
        if (c.mode === 'segments' && ordre.length > 1) fond = <path d={ligne(ordre.map(i => ({ x: c.s.x[i], y: c.s.y[i] })))} fill="none" stroke={c.couleur} strokeWidth="2.2" strokeLinejoin="round" clipPath={`url(#gr-zone-${gid})`}/>;
        else if (c.mode === 'lissee' && ordre.length > 1) fond = <path d={ligne(lisses[k])} fill="none" stroke={c.couleur} strokeWidth="2.2" strokeLinejoin="round" clipPath={`url(#gr-zone-${gid})`}/>;
        else if (c.mode === 'histogramme') {
          const ecarts = ordre.slice(1).map((i, j) => px(c.s.x[i]) - px(c.s.x[ordre[j]])).filter(g => g > 0.5);
          const gap = ecarts.length ? Math.min(...ecarts) : 40, lb = Math.max(3, Math.min(0.7 * gap, 40));
          const y0 = c.axe !== 'd' && logG ? H - MB : Math.max(MT, Math.min(H - MB, py(0)));
          fond = <g clipPath={`url(#gr-zone-${gid})`}>{ordre.map(i => { const yy = borne(py(c.s.y[i])); return <rect key={i} x={px(c.s.x[i]) - lb / 2} y={Math.min(yy, y0)} width={lb} height={Math.abs(yy - y0)} fill={c.couleur} fillOpacity="0.5" stroke={c.couleur} strokeWidth="1.2"><title>{info(i)}</title></rect>; })}</g>;
        }
        const avecPoints = c.mode === 'nuage' || ((c.mode === 'segments' || c.mode === 'lissee') && c.pts);
        const serres = idxs[k].length * 8 > (W - ML - MRd);   // moins de 8 px par point en moyenne : petits points pleins

        return <g key={c.key} clipPath={echelles ? `url(#gr-zonep-${gid})` : undefined}>{fond}
          {c.principale && idxs[k].map(i => c.s.u[i] > 0 && <g key={`u${i}`} stroke={c.couleur} strokeWidth="1.6">
            <line x1={px(c.s.x[i])} x2={px(c.s.x[i])} y1={borne(py(c.s.y[i] + c.s.u[i]))} y2={borne(py(bas(c, i)))}/>
            <line x1={px(c.s.x[i]) - 4} x2={px(c.s.x[i]) + 4} y1={borne(py(c.s.y[i] + c.s.u[i]))} y2={borne(py(c.s.y[i] + c.s.u[i]))}/>
            <line x1={px(c.s.x[i]) - 4} x2={px(c.s.x[i]) + 4} y1={borne(py(bas(c, i)))} y2={borne(py(bas(c, i)))}/></g>)}
          {idxs[k].map(i => <g key={i}>
            {avecPoints && <Marque forme={c.forme} x={px(c.s.x[i])} y={py(c.s.y[i])} couleur={c.couleur} plein={!(c.principale && bornes && bornes.dedans[i] === false)} r={serres ? 2 : 4} contour={!serres}/>}
            {avecPoints && <title>{info(i)}</title>}</g>)}
        </g>;
      })}
      {survol && survol.graphe === gid && dans(survol.x) && <g stroke={GRIS} strokeWidth="1.2" strokeDasharray="3 3">
        <line x1={px(survol.x)} x2={px(survol.x)} y1={MT} y2={H - MB}/><line x1={ML} x2={W - MRd} y1={pyPoint(survol)} y2={pyPoint(survol)}/></g>}
      {ret && ret.graphe === gid && ret.A && <g>
        {ret.B && <polyline points={`${px(ret.A.x)},${pyPoint(ret.A)} ${px(ret.B.x)},${pyPoint(ret.A)} ${px(ret.B.x)},${pyPoint(ret.B)}`} fill="none" stroke="#0f172a" strokeWidth="1.6" strokeDasharray="5 3" clipPath={`url(#gr-zone-${gid})`}/>}
        {[['A', ret.A], ['B', ret.B]].filter(([, p]) => p).map(([nom, p]) => <g key={nom}>
          <circle cx={px(p.x)} cy={pyPoint(p)} r="8" fill="none" stroke="#0f172a" strokeWidth="2"/>
          <line x1={px(p.x) - 12} x2={px(p.x) + 12} y1={pyPoint(p)} y2={pyPoint(p)} stroke="#0f172a" strokeWidth="1"/>
          <line x1={px(p.x)} x2={px(p.x)} y1={pyPoint(p) - 12} y2={pyPoint(p) + 12} stroke="#0f172a" strokeWidth="1"/>
          <text x={px(p.x) + 10} y={pyPoint(p) - 10} fontSize="12" fontWeight="800" fill="#0f172a" stroke="white" strokeWidth="3" paintOrder="stroke">{nom}</text></g>)}
      </g>}
    </svg>
  );
}

// Écarts au modèle : un bâton par point, même échelle horizontale que le graphique ; bande ±2·s. Les points hors de la plage d'ajustement sont en gris.
export function Residus({ s, r, dedans, sr, cx, cy, logx }) {
  const Wr = 360, Hr = 152, ml = 66, mr = 12, mt = 12, mb = 42;
  const idx = s.x.map((_, i) => i).filter(i => (!logx || s.x[i] > 0) && isFinite(r[i]));
  if (!idx.length) return null;
  const ex = axe(idx.map(i => s.x[i]), logx);
  const rmax = Math.max(...idx.map(i => Math.abs(r[i])), 2 * sr, 1e-12) * 1.15;
  const px = v => ml + (ex.tr(v) - ex.lo) / (ex.hi - ex.lo) * (Wr - ml - mr);
  const py = v => mt + (rmax - v) / (2 * rmax) * (Hr - mt - mb);
  return (<figure className="gr-residus" data-residus="1" style={{ margin: '6px 0' }}>
    <figcaption style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a', margin: '0 0 4px' }}>Graphique des écarts au modèle (résidus) : mesure − modèle, en fonction de {cx.nom}</figcaption>
    <svg viewBox={`0 0 ${Wr} ${Hr}`} role="img" aria-label={`Écarts entre les mesures de ${cy.nom} et le modèle, en fonction de ${cx.nom}`} className="gr-svg gr-svg-res" xmlns="http://www.w3.org/2000/svg" fontFamily="sans-serif">
      <rect x="0" y="0" width={Wr} height={Hr} fill="white"/>
      <rect x={ml} y={py(2 * sr)} width={Wr - ml - mr} height={py(-2 * sr) - py(2 * sr)} fill="#fef3c7"/>
      <text x={Wr - mr - 4} y={py(2 * sr) + 13} fontSize="11" fill="#92400e" textAnchor="end">bande ±2 s</text>
      <line x1={ml} x2={Wr - mr} y1={py(0)} y2={py(0)} stroke="#334155" strokeWidth="1.5"/>
      <line x1={ml} x2={ml} y1={mt} y2={Hr - mb} stroke="#334155" strokeWidth="1.5"/>
      <text x={ml - 6} y={py(0) + 4.5} fontSize="11" fill="#334155" textAnchor="end">0</text>
      <text x={ml - 6} y={mt + 10} fontSize="11" fill="#334155" textAnchor="end">+{ecrire(rmax / 1.15, 2)}</text>
      <text x={ml - 6} y={Hr - mb} fontSize="11" fill="#334155" textAnchor="end">−{ecrire(rmax / 1.15, 2)}</text>
      {ex.ticks.filter(g => g.label).map((g, k) => <text key={k} x={px(ex.inv(g.pos))} y={Hr - mb + 18} fontSize="11" fill="#334155" textAnchor="middle">{g.label}</text>)}
      <text x={(ml + Wr - mr) / 2} y={Hr - 4} fontSize="11" fontWeight="700" fill="#0f172a" textAnchor="middle">{nomAxe(cx)}</text>
      {idx.map(i => { const coul = dedans[i] ? ORANGE : '#94a3b8'; return <g key={i}>
        <line x1={px(s.x[i])} x2={px(s.x[i])} y1={py(0)} y2={py(r[i])} stroke={coul} strokeWidth="2"/>
        <circle cx={px(s.x[i])} cy={py(r[i])} r="4.5" fill={dedans[i] ? coul : 'white'} stroke={dedans[i] ? 'white' : coul} strokeWidth="1.6"/>
        <title>{`écart = ${ecrire(r[i], 3)}${dedans[i] ? '' : ' (point hors de la plage utilisée pour le modèle)'}`}</title></g>; })}
    </svg></figure>
  );
}

// ── Résultat de l'ajustement ───────────────────────────────────────────────────────────────────
// eslint-disable-next-line react-refresh/only-export-components
export function parametres(id, m, cx, cy) {
  const uy = cy.unite, ux = cx.unite;
  if (id === 'libre') return { eq: `${cy.nom}${NBSP}=${NBSP}${String(m.expr || '').replace(/\bx\b/g, cx.nom)}`, liste: (m.params || []).map(q => ({ nom: q.nom, val: q.val, u: q.u, unite: '' })) };
  if (id === 'proportionnel') return { eq: `${cy.nom}${NBSP}=${NBSP}k${NBSP}×${NBSP}${cx.nom}`, liste: [{ nom: 'k', val: m.a, u: m.ua, unite: uniteQuotient(uy, ux) }] };
  if (id === 'affine') return { eq: `${cy.nom}${NBSP}=${NBSP}a${NBSP}×${NBSP}${cx.nom}${NBSP}+${NBSP}b`, liste: [{ nom: 'a', val: m.a, u: m.ua, unite: uniteQuotient(uy, ux) }, { nom: 'b', val: m.b, u: m.ub, unite: uy }] };
  if (id === 'parabole') return { eq: `${cy.nom}${NBSP}=${NBSP}a${NBSP}×${NBSP}${cx.nom}²${NBSP}+${NBSP}b${NBSP}×${NBSP}${cx.nom}${NBSP}+${NBSP}c`,
    liste: [{ nom: 'a', val: m.p[0], u: m.u[0], unite: unitePuissance(uy, ux, 2) }, { nom: 'b', val: m.p[1], u: m.u[1], unite: unitePuissance(uy, ux, 1) }, { nom: 'c', val: m.p[2], u: m.u[2], unite: uy }] };
  const tau = { nom: 'τ = 1/|k|', val: m.tau, u: m.utau, unite: ux };
  if (id === 'exponentielle') return { eq: `${cy.nom}${NBSP}=${NBSP}A${NBSP}×${NBSP}exp(k${NBSP}×${NBSP}${cx.nom})`,
    liste: [{ nom: 'A', val: m.A, u: m.uA, unite: uy }, { nom: 'k', val: m.k, u: m.uk, unite: unitePuissance('', ux, 1) }, tau] };
  return { eq: `${cy.nom}${NBSP}=${NBSP}y₀${NBSP}+${NBSP}A${NBSP}×${NBSP}exp(k${NBSP}×${NBSP}${cx.nom})`,
    liste: [{ nom: 'y₀', val: m.y0, u: m.uy0, unite: uy }, { nom: 'A', val: m.A, u: m.uA, unite: uy }, { nom: 'k', val: m.k, u: m.uk, unite: unitePuissance('', ux, 1) }, tau] };
}
export function PanneauResultat({ id, modele, cx, cy, titre = 'Résultat de l’ajustement', couleur = ORANGE }) {
  const { eq, liste } = parametres(id, modele, cx, cy);
  const [inc, setInc] = useState(false);   // incertitudes masquées par défaut : vue allégée
  const valeur = p => `${ecrire(p.val)}${p.unite ? NBSP + p.unite : ''}`;
  return (
    <div className="gr-resultat" data-resultat="1">
      <div className="gr-titre-bloc" style={{ color: couleur }}>{titre}</div>
      <div className="gr-eq">{eq}</div>
      <div className="gr-valeurs" data-valeurs="1">
        {liste.map(p => <span key={p.nom} className="gr-valeur"><span className="gr-valeur-nom">{avecIndices(p.nom)}</span> = <b style={{ color: couleur }}>{valeur(p)}</b></span>)}
        {id !== 'proportionnel' && isFinite(modele.r2) && <span className="gr-valeur"><span className="gr-valeur-nom">R²</span> = <b>{ecrire(modele.r2, 5)}</b></span>}
      </div>
      <button type="button" className="gr-btn-inc" data-incertitudes-bouton="1" aria-expanded={inc} onClick={() => setInc(v => !v)}>{inc ? 'Masquer les incertitudes' : 'Afficher les incertitudes'}</button>
      {inc && <div className="gr-inc" data-incertitudes="1">
        {modele.ddl === 0
          ? <div className="gr-avert" data-deux-points="1"><Pic n="warn"/> 2 points seulement : la droite passe exactement par eux, donc le grapheur ne peut estimer aucune incertitude (il en faut au moins 3).</div>
          : liste.map(p => <LigneMesure key={p.nom} nom={p.nom} valeur={ecrireAvecIncertitude(p.val, p.u, p.unite)} couleur={couleur}/>)}
        <LigneMesure nom="s, dispersion des points autour du modèle (écart-type des écarts mesure − modèle)" valeur={`${ecrire(modele.sr, 2)}${cy.unite ? NBSP + cy.unite : ''}`}/>
        <div className="gr-note">Les valeurs après « ± » sont des incertitudes-types u. Un R² proche de 1 ne prouve pas que le modèle convient : regardez les écarts.</div>
      </div>}
    </div>
  );
}

// Hypothèses : modèles linéaires → diagnostics testés (grapheurModele) ; autres modèles → liste adaptée
function hypotheses(id, s, m, plage) {
  let L;
  if (id === 'proportionnel' || id === 'affine') L = diagnostics(s.x, s.y, m);
  else {
    L = [{ id: 'independance', statut: 'info', titre: 'Mesures indépendantes', texte: 'Chaque mesure est supposée ne pas dépendre des précédentes. Le grapheur ne peut pas le vérifier.' }];
    if (m.ddl <= 2) L.push({ id: 'points', statut: 'doute', titre: 'Assez de points pour ce modèle', texte: `Il y a ${m.n} points pour ${NB_PARAMETRES[id] ?? m.nbp} paramètres : seulement ${m.ddl} degré${m.ddl > 1 ? 's' : ''} de liberté. Le modèle passe presque par tous les points, quelle que soit sa pertinence ; les incertitudes sont très peu fiables.` });
    else L.push({ id: 'points', statut: 'ok', titre: 'Assez de points pour ce modèle', texte: `${m.n} points pour ${NB_PARAMETRES[id] ?? m.nbp} paramètres : ${m.ddl} degrés de liberté.` });
    L.push({ id: 'modele', statut: 'info', titre: 'Le modèle est le bon', texte: 'Le grapheur ne sait pas dire si ce modèle est le bon. Regardez les écarts : un motif régulier (une courbe, des signes qui alternent) trahit un mauvais choix. Le choix doit aussi être justifié par la physique, pas seulement par la valeur de s.' });
    const d = testDispersion(s.x, m.residus);
    L.push(d ? { id: 'dispersion', statut: d.inegale ? 'doute' : 'ok', titre: 'Même dispersion pour tous les points', texte: d.inegale ? `Les écarts semblent plus grands d’un côté de la gamme que de l’autre (rapport ≈ ${ecrire(d.rapport, 2)}). Les incertitudes sont à prendre avec prudence.` : `Les écarts ont des tailles comparables sur toute la gamme (rapport ≈ ${ecrire(d.rapport, 2)}).` }
      : { id: 'dispersion', statut: 'info', titre: 'Même dispersion pour tous les points', texte: 'Avec moins de 6 points, on ne peut pas tester que tous les points sont aussi précis.' });
    L.push({ id: 'abscisse', statut: 'info', titre: 'L’incertitude sur x est négligeable', texte: 'Seules les incertitudes sur y sont prises en compte, ce qui suppose x connu bien plus précisément que y.' });
    if (id === 'libre') L.push({ id: 'recherche', statut: 'info', titre: 'Recherche par essais successifs', texte: 'Le modèle écrit à la main est ajusté pas à pas (méthode de Levenberg-Marquardt), en partant de plusieurs valeurs de départ et de celles que vous donnez. La solution affichée est la meilleure trouvée, sans garantie absolue : si la courbe passe loin des points, donnez des valeurs de départ plausibles. Les unités des paramètres ne sont pas écrites : à vous de les déduire de l’expression.' });
    if (id !== 'parabole') L.push({ id: 'lineaire', statut: 'info', titre: 'Incertitudes des paramètres : approximation', texte: (id === 'libre' ? 'Pour un modèle écrit à la main' : 'Pour une exponentielle') + ', les incertitudes viennent d’une linéarisation autour de la solution trouvée (comme dans Regressi ou Python/scipy). Elles sont fiables si le modèle est bon et le bruit faible ; sinon, elles sont indicatives.' });
    L.push({ id: 'loi', statut: 'info', titre: 'Les écarts suivent une loi normale', texte: 'Lire « ± » comme « environ 68 % de confiance » suppose des écarts normaux ; avec ' + m.n + ' points, cela reste approximatif.' });
  }
  if (plage && plage.active) {
    const peu = s.x.length < (NB_PARAMETRES[id] ?? m.nbp ?? 2) + 3;
    L.unshift({ id: 'plage', statut: peu ? 'doute' : 'info', titre: 'Le modèle ne porte que sur une partie des points',
      texte: `Seuls ${s.x.length} points sur ${plage.total}, ceux dont x est dans la plage choisie, servent à calculer le modèle ; les autres sont tracés en creux et ne comptent pas. Ce choix doit être justifié par la physique (par exemple la zone où la loi est vérifiée), pas pour « améliorer » le résultat. Le modèle tracé en pointillé hors de la plage est une extrapolation.${peu ? ' Il reste peu de points : les incertitudes sont très peu fiables.' : ''}` });
  }
  if (s.u.some(v => v > 0)) {
    L.push({ id: 'ajustement', statut: 'info', titre: 'Barres d’incertitude et ajustement', texte: 'Les barres d’incertitude sont tracées mais n’interviennent pas dans le calcul : l’ajustement donne le même poids à tous les points (moindres carrés ordinaires). Un ajustement pondéré n’est pas encore proposé.' });
    const pairs = m.residus.map((r, i) => [r, s.u[i]]).filter(([, u]) => u > 0);
    const hors = pairs.filter(([r, u]) => Math.abs(r) > 2 * u).length;
    const admis = pairs.length >= 10 ? 1 : 0;
    L.push({ id: 'barres', statut: hors > admis ? 'doute' : 'ok', titre: 'Écarts au modèle compatibles avec les barres',
      texte: hors > admis ? `${hors} point${hors > 1 ? 's' : ''} sur ${pairs.length} s’écarte${hors > 1 ? 'nt' : ''} du modèle de plus de 2 fois son incertitude (seuil de 2 : convention). Soit le modèle ne convient pas, soit les incertitudes sont sous-estimées.`
        : `Les écarts au modèle sont, pour presque tous les points, inférieurs à 2 fois l’incertitude indiquée (seuil de 2 : convention). Si tous les écarts sont bien plus petits que les barres, ces dernières sont peut-être surestimées.` });
  }
  return L;
}

const ICONES = { ok: ['✔', '#15803d', 'testée, compatible'], doute: ['⚠', '#b45309', 'testée, douteuse'], info: ['ⓘ', '#475569', 'non testable ici : à discuter'] };
function BandeauHypotheses({ liste }) {
  return (
    <div className="gr-hyp" data-bandeau-hypotheses="1">
      <div className="gr-titre-bloc">Hypothèses de ce calcul</div>
      <ul className="gr-hyp-liste">
        {liste.map(h => {
          const [pic, coul, etat] = ICONES[h.statut];
          return (
            <li key={h.id}>
              <details open={h.statut === 'doute'}>
                <summary><span aria-hidden="true" style={{ color: coul, fontWeight: 800, marginRight: 6 }}>{pic}</span><strong>{h.titre}</strong>
                  <span className="gr-etat" style={{ color: coul }}> — {etat}</span></summary>
                <p>{h.texte}</p>
              </details>
            </li>);
        })}
      </ul>
    </div>
  );
}

// Hypothèses d'un modèle, sous forme de bandeau (utilisé aussi par les graphiques du tableur)
export function HypothesesModele({ id, s, m, plage }) { return <BandeauHypotheses liste={hypotheses(id, s, m, plage)}/>; }

// ── Import : collage depuis un tableur, ou fichier CSV / TXT ─────────────────────────────────────
// Intersection de deux modèles linéaires, avec son incertitude (grapheurCalculs.intersectionDroites)
export function PanneauIntersection({ tous, iA, iB, eligibles, croisement, cx, cy, s, onChoix }) {
  const noms = k => `${tous[k].nom} (${tous[k].id === 'proportionnel' ? 'proportionnel' : 'affine'})`;
  const ma = tous[iA], mb = tous[iB];
  const partages = s.x.filter((_, i) => ma.pl.dedans[i] && mb.pl.dedans[i]).length;
  const xs = [...ma.pl.sous.x, ...mb.pl.sous.x], lo = Math.min(...xs), hi = Math.max(...xs);
  const alertes = [];
  if (croisement && !croisement.parallele) {
    if (partages > 0) alertes.push(`Les deux plages ont ${partages} point${partages > 1 ? 's' : ''} en commun : les deux droites ne sont plus indépendantes, l’incertitude ci-dessus est sous-estimée. Séparez les plages.`);
    if (croisement.x < lo || croisement.x > hi) alertes.push(`Le point d’intersection est en dehors de la zone mesurée (${cx.nom} de ${ecrire(lo, 4)} à ${ecrire(hi, 4)}) : c’est une extrapolation.`);
    [ma, mb].forEach(t => { if (t.m.ddl != null && t.m.ddl <= 2) alertes.push(`${t.nom} : seulement ${t.m.n} points. Avec si peu de points, l’incertitude estimée est peu fiable.`); });
  }
  return (
    <div className="gr-intersection gr-resultat" data-intersection-panneau="1">
      <div className="gr-titre-bloc">Intersection de deux modèles</div>
      <div className="gr-bornes-champs">
        <label>entre <select value={iA} aria-label="Premier modèle" onChange={ev => { const a = Number(ev.target.value); onChoix(a, a === iB ? eligibles.find(k => k !== a) : iB); }}>{eligibles.map(k => <option key={k} value={k}>{noms(k)}</option>)}</select></label>
        <label>et <select value={iB} aria-label="Second modèle" onChange={ev => { const b = Number(ev.target.value); onChoix(b === iA ? eligibles.find(k => k !== b) : iA, b); }}>{eligibles.map(k => <option key={k} value={k}>{noms(k)}</option>)}</select></label>
      </div>
      {croisement && croisement.parallele && <div className="gr-avert"><Pic n="warn"/> Les deux droites sont parallèles : elles ne se coupent pas.</div>}
      {croisement && !croisement.parallele && <>
        <LigneMesure nom={`${cx.nom}* (abscisse)`} valeur={ecrireAvecIncertitude(croisement.x, croisement.ux, cx.unite)} couleur="#0f172a"/>
        <LigneMesure nom={`${cy.nom}* (ordonnée)`} valeur={ecrireAvecIncertitude(croisement.y, croisement.uy, cy.unite)} couleur="#0f172a"/>
        <div className="gr-note">Incertitudes-types u (niveau de confiance d’environ 68 %). Une incertitude élargie U = 2u correspond à environ 95 % si les écarts suivent une loi normale.</div>
        {alertes.map((t, k) => <div key={k} className="gr-avert"><Pic n="warn"/> {t}</div>)}
        <details className="gr-hyp">
          <summary>Hypothèses du calcul</summary>
          <ul className="gr-note">
            <li>Chaque modèle est ajusté sur des points <b>différents</b> : les deux droites sont donc supposées indépendantes.</li>
            <li>Chaque portion de courbe est réellement une droite : regardez les écarts de chaque modèle avant de faire confiance au résultat.</li>
            <li>Les écarts aux droites sont indépendants et de même dispersion sur chaque portion ; la dispersion est estimée avec les points de la plage (peu de points : estimation peu fiable).</li>
            <li>L’incertitude sur {cx.nom} (réglage, lecture) est négligée devant celle de {cy.nom}.</li>
            <li>Les incertitudes sont propagées avec la covariance entre pente et ordonnée à l’origine de chaque droite (loi de propagation des incertitudes).</li>
            <li>Le point d’intersection est le croisement des deux droites ajustées : il ne tient pas compte de l’arrondi de la courbe réelle autour de l’équivalence.</li>
          </ul>
        </details>
      </>}
    </div>
  );
}
