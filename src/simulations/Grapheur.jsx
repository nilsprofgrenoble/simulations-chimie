import { lireOuverture, effacerOuverture } from "../ouvertureFenetre";
import { useState, useRef, useMemo, useEffect } from "react";
import { cardStyle, useEtatPersistant, styleBouton, stylePetitBouton, styleBoite, LigneMesure, avecIndices } from "../commun";
import {
  lireNombre, ecrire, lectureInverse, ecrireAvecIncertitude, uniteQuotient, diagnostics, testDispersion, analyserTexte,
  versCSV, versTexteTableur, echelle,
} from "./grapheurModele";
import { imprimerPage, enteteImpression, tableHtml, MSG_FENETRE_BLOQUEE, echapper } from "../impression";
import { construireTangentes, indexProche, ecartPenteB } from "../methodeTangentes.js";
import { evaluerColonnes, serieDe, ajuster, NB_PARAMETRES, MIN_POINTS, echelleLog, penteLocale, penteFonction, valeurSegments, courbeLissee, restreindre, intersectionDroites } from "./grapheurCalculs";
import { useSession, estEleve, estProf } from "../serveur";
import { BarreEspaces } from "./GrapheurClasse";
import { useEspacePartage, useSauvegardePrincipal, useDocumentCourant, API } from "../grapheurClasse";
import { grapheurVersClasseur } from "./grapheurVersTableur";
import { useHistorique, surToucheHistorique, texteEnregistrement } from "../historique";
import { CadreDevoir } from "./DevoirsClasse";
import { CompteRenduProvider, BoutonsCompteRendu } from "./CompteRendu";
import { useCompteRendu } from "./compteRenduContexte";
import { empreinte, compacterSvg } from "../compteRendu";
import { deposerFigure, demanderInsertionAuto } from "../passerelle";
import { aller as allerOutil } from "../ouvertureFenetre";
import { SVG_MAX } from "./texteDoc";
import { Menu, Item, Titre } from "./menusOutils";
import { BarreHistorique, usePlaceDocument } from "../HistoriqueBarre";
import "./Grapheur.css";
import { Emo, Pic, AvecPicto } from "../Pictos";

// ====================================================
//  GRAPHEUR DE MESURES (page 124 : réservé à l'administrateur pour l'instant, menu « Outils »)
//  Un outil de traitement de mesures pour les lycéens, dans l'esprit de Regressi / LatisPro : tableau de mesures (colonnes saisies ou calculées
//  par une formule) → graphique (réticule, tangente, barres d'incertitude, échelles linéaires ou logarithmiques) → modèle
//  (proportionnel, affine, parabole, exponentielles) avec incertitudes-types, écarts au modèle et hypothèses du calcul.
//  Fonctionne sans réseau, sans compte ; les données restent sur l'appareil. Calculs : grapheurModele.js et grapheurCalculs.js (testés).
// ====================================================

const CLE_OUTIL = 'grapheur-outil-v1';
const NBSP = ' ';
const BLEU = '#1d4ed8', ORANGE = '#d9730d', VERT = '#15803d', GRIS = '#64748b', VIOLET = '#7c3aed';
const COULEURS_MODELES = ['#0891b2', '#7c3aed', '#be185d'];   // modèles 2, 3 et 4 (le modèle 1 est orange)
const NB_MODELES_SUP = 3;
const COULEURS_COURBES = [BLEU, '#0f766e', '#be185d', '#a16207', '#4338ca'];   // courbe principale, puis les courbes ajoutées

const VIDE = { colonnes: [{ nom: 'x', unite: '' }, { nom: 'y', unite: '' }], lignes: Array.from({ length: 6 }, () => ['', '']), modele: 'aucun' };
const DEPART = VIDE;   // départ : données vides
const MODELES = [['aucun', 'Aucun modèle'], ['proportionnel', 'Proportionnel'], ['affine', 'Affine'], ['parabole', 'Parabole'], ['exponentielle', 'Exponentielle'], ['exponentielle-asymptote', 'Expo. avec asymptote']];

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
const MODES = [['nuage', 'Nuage de points'], ['segments', 'Segments'], ['lissee', 'Courbe lissée'], ['histogramme', 'Histogramme']];

// Repère d'un point de mesure : rond, carré, losange, triangle (on ne distingue pas les courbes par la seule couleur)
function Marque({ forme, x, y, couleur, plein = true, r = 4 }) {
  const f = plein ? couleur : 'white', st = plein ? 'white' : couleur, sw = plein ? 1.5 : 2.2;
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
export function Graphique({ gid, courbes, modele, bornes, supModeles, inter, logx, logy, xVals, outil, aimant, ret, survol, tang, tgs, lecture, onPoser, onSurvol, largeur, hauteur, titreX, titreY, titreD, classe, echelles, onAxe }) {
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
    if (aimant) courbes.forEach((c, k) => {
      const py = pyc(c), ordonnee = v => (c.axe !== 'd' && logG && v <= 0 ? null : py(v));
      const essayer = (xx, yy, d) => { if (d < dmin) { dmin = d; pt = { x: xx, y: yy, axe: c.axe, cle: c.key, nom: c.c.nom, unite: c.c.unite, suit: true }; } };
      // le modèle, ou la ligne tracée (segments, courbe lissée) : on garde l'abscisse touchée
      const ligne = c.principale && modele ? modele.f(x) : c.mods && c.mods.length ? (c.mods.find(q => !q.active || (x >= q.lo && x <= q.hi)) || c.mods[0]).m.f(x) : c.mode === 'segments' ? valeurSegments(c.s.x, c.s.y, x) : c.mode === 'lissee' ? valeurSegments(lisses[k].map(p => p.x), lisses[k].map(p => p.y), x) : null;
      if (ligne != null && isFinite(ligne)) { const o = ordonnee(ligne); if (o != null) essayer(x, ligne, Math.abs(o - vy)); }
      // les points de mesure visibles : on se place sur le plus proche
      if (c.mode === 'nuage' || c.mode === 'histogramme' || c.pts) idxs[k].forEach(i => { const o = ordonnee(c.s.y[i]); if (o != null) essayer(c.s.x[i], c.s.y[i], Math.hypot(px(c.s.x[i]) - vx, o - vy)); });
    });
    if (!pt) { const c0 = principale || gauche[0]; pt = { x, y: yG, axe: 'g', cle: c0.key, nom: c0.c.nom, unite: c0.c.unite, suit: false }; }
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
      <text x={(ML + W - MRd) / 2} y={H - 6} fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">{titreX || nomsX}{logx ? ' — échelle log' : ''}</text>
      <text transform={`translate(15 ${(MT + H - MB) / 2}) rotate(-90)`} fontSize={tailleTitre((titreY || nomsAxe(gauche)) + (logG ? ' — log' : ''))} fontWeight="700" fill={coulTitre(gauche)} textAnchor="middle">{titreY || nomsAxe(gauche)}{logG ? ' — log' : ''}</text>
      {onAxe && <g fill="transparent" data-zones-axes="1">
        <rect x={ML} y={H - MB + 2} width={W - ML - MRd} height={MB - 2} style={{ cursor: 'pointer' }} onDoubleClick={ev => { ev.stopPropagation(); onAxe('x'); }}><title>Double-clic : régler l’échelle de l’axe horizontal</title></rect>
        <rect x={0} y={MT} width={ML - 2} height={H - MT - MB} style={{ cursor: 'pointer' }} onDoubleClick={ev => { ev.stopPropagation(); onAxe('y'); }}><title>Double-clic : régler l’échelle de l’axe vertical</title></rect>
        {ay2 && <rect x={W - MRd + 2} y={MT} width={MRd - 2} height={H - MT - MB} style={{ cursor: 'pointer' }} onDoubleClick={ev => { ev.stopPropagation(); onAxe('y2'); }}><title>Double-clic : régler l’échelle de l’axe de droite</title></rect>}
      </g>}
      {ay2 && <text transform={`translate(${W - 8} ${(MT + H - MB) / 2}) rotate(90)`} fontSize={tailleTitre(titreD || nomsAxe(droite))} fontWeight="700" fill={coulTitre(droite)} textAnchor="middle">{titreD || nomsAxe(droite)}</text>}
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
        return <g key={c.key} clipPath={echelles ? `url(#gr-zonep-${gid})` : undefined}>{fond}
          {c.principale && idxs[k].map(i => c.s.u[i] > 0 && <g key={`u${i}`} stroke={c.couleur} strokeWidth="1.6">
            <line x1={px(c.s.x[i])} x2={px(c.s.x[i])} y1={borne(py(c.s.y[i] + c.s.u[i]))} y2={borne(py(bas(c, i)))}/>
            <line x1={px(c.s.x[i]) - 4} x2={px(c.s.x[i]) + 4} y1={borne(py(c.s.y[i] + c.s.u[i]))} y2={borne(py(c.s.y[i] + c.s.u[i]))}/>
            <line x1={px(c.s.x[i]) - 4} x2={px(c.s.x[i]) + 4} y1={borne(py(bas(c, i)))} y2={borne(py(bas(c, i)))}/></g>)}
          {idxs[k].map(i => <g key={i}>
            {avecPoints && <Marque forme={c.forme} x={px(c.s.x[i])} y={py(c.s.y[i])} couleur={c.couleur} plein={!(c.principale && bornes && bornes.dedans[i] === false)}/>}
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

// ── Tableau de données ─────────────────────────────────────────────────────────────────────────
function Tableau({ colonnes, lignes, valeurs, erreurs, editable, onCellule, onEntete, onAjouter, onSupprimer, onAjouterColonne, onSupprimerColonne, onPreset }) {
  return (
    <div className="gr-tableau-zone">
      <table className="gr-tableau" data-tableau-donnees="1">
        <thead>
          <tr>
            {colonnes.map((c, j) => <th key={j} scope="col">
              {editable
                ? <div className="gr-entete">
                  <div className="gr-entete-l">
                    <input aria-label={`Nom de la colonne ${j + 1}`} value={c.nom} onChange={e => onEntete(j, { nom: e.target.value })} className="gr-in gr-in-nom"/>
                    {colonnes.length > 2 && <button onClick={() => onSupprimerColonne(j)} aria-label={`Supprimer la colonne ${c.nom || j + 1}`} className="gr-sup" title="Supprimer cette colonne"><Pic n="x"/></button>}
                  </div>
                  <input aria-label={`Unité de la colonne ${j + 1}`} value={c.unite} placeholder="unité" onChange={e => onEntete(j, { unite: e.target.value })} className="gr-in gr-in-unite"/>
                  {c.formule !== undefined && <input aria-label={`Formule de la colonne ${c.nom || j + 1}`} value={c.formule} placeholder="formule, ex. ln(U)" onChange={e => onEntete(j, { formule: e.target.value })} className={`gr-in gr-in-formule${erreurs[j] ? ' gr-invalide' : ''}`} spellCheck={false}/>}
                  {erreurs[j] && <div className="gr-err-formule" role="alert">{erreurs[j]}</div>}
                </div>
                : <>{avecIndices(c.nom)}{c.unite && <span className="gr-unite"> ({c.unite})</span>}</>}
            </th>)}
            {editable && <th aria-hidden="true" className="gr-th-vide"/>}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l, i) => <tr key={i}>
            {colonnes.map((c, j) => <td key={j}>
              {!editable ? l[j]
                : c.formule !== undefined
                  ? <span className="gr-calcule" title="Valeur calculée par la formule">{Number.isFinite(valeurs[j][i]) ? ecrire(valeurs[j][i], 5) : '—'}</span>
                  : <input inputMode="decimal" aria-label={`${c.nom || 'colonne ' + (j + 1)}, ligne ${i + 1}`} value={l[j] ?? ''} onChange={e => onCellule(i, j, e.target.value)}
                    className={`gr-in gr-in-cel${(l[j] ?? '') !== '' && !isFinite(lireNombre(l[j])) ? ' gr-invalide' : ''}`}/>}
            </td>)}
            {editable && <td className="gr-td-sup"><button onClick={() => onSupprimer(i)} aria-label={`Supprimer la ligne ${i + 1}`} className="gr-sup" title="Supprimer cette ligne"><Pic n="x"/></button></td>}
          </tr>)}
        </tbody>
      </table>
      {editable && <div className="gr-ligne-btn">
        <button onClick={onAjouter} style={stylePetitBouton(false, '#1a7abf')}>+ Ligne</button>
        <button onClick={() => onAjouterColonne(false)} style={stylePetitBouton(false, '#1a7abf')}>+ Colonne</button>
        <button onClick={() => onAjouterColonne(true)} style={stylePetitBouton(false, VIOLET)} title="Une colonne calculée à partir des autres, par une formule">+ Colonne calculée</button>
        <select aria-label="Ajouter une grandeur calculée prête à l’emploi" value="" onChange={ev => { if (ev.target.value) onPreset(ev.target.value); }} className="gr-select gr-select-preset">
          <option value="">+ Grandeur prête à l’emploi…</option>
          {PRESETS.map(([k, nom]) => <option key={k} value={k}>{nom}</option>)}
        </select>
      </div>}
    </div>
  );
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
function Import({ onUtiliser, accueil = false }) {
  const [texte, setTexte] = useState('');
  const [lu, setLu] = useState(null), [noteFichier, setNoteFichier] = useState('');
  const analyser = t => setLu(t.trim() ? analyserTexte(t) : null);
  const fichier = async e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    e.target.value = '';
    setNoteFichier('');
    try {
      if (/\.(xlsx|xlsm|ods)$/i.test(f.name || '')) {   // classeur Excel ou LibreOffice : on lit la première feuille comme un collage
        const { lireFichier, feuilleVersTexte } = await import('./tableurImport.js');
        const r = await lireFichier(f), t = feuilleVersTexte(r.feuilles[0]);
        setTexte(t); analyser(t);
        if (r.feuilles.length > 1) setNoteFichier(`Ce fichier a plusieurs feuilles : seule la première (« ${r.feuilles[0].nom} ») est lue.`);
      } else { const t = await f.text(); setTexte(t); analyser(t); }
    } catch (er) { setLu({ ok: false, raison: er && er.message ? er.message : 'Ce fichier ne peut pas être lu.' }); }
  };
  return (
    <div className="gr-import">
      <label htmlFor="gr-coller" className="gr-label">Collez ici des cellules copiées depuis un tableur (Excel, LibreOffice, Google Sheets), ou le contenu d’un fichier CSV :</label>
      <textarea id="gr-coller" value={texte} onChange={e => { setTexte(e.target.value); analyser(e.target.value); }} rows={accueil ? 9 : 4} autoFocus={accueil} className="gr-zone-texte"
        placeholder={'C (mmol/L)\tA\n0,05\t0,112\n0,10\t0,218'} spellCheck={false}/>
      <div className="gr-ligne-btn">
        <label className="gr-fichier"><Pic n="folder"/> Charger un fichier (.csv, .txt, .xlsx)
          <input type="file" accept=".csv,.txt,.tsv,.xlsx,.xlsm,.ods,text/plain,text/csv" onChange={fichier} aria-label="Choisir un fichier de données"/></label>
        {noteFichier && <span className="gr-note">{noteFichier}</span>}
      </div>
      {lu && !lu.ok && <div className="gr-erreur" role="alert">{lu.raison}</div>}
      {lu && lu.ok && <div className="gr-apercu" data-apercu-import="1">
        <div className="gr-note">J’ai reconnu : séparateur « {lu.nomSeparateur} » ; décimale : {lu.decimale === 'aucune' ? 'entiers' : lu.decimale} ; {lu.entete ? 'première ligne = noms des colonnes' : 'pas de ligne de noms'} ;
          {' '}{lu.lignes.length} ligne{lu.lignes.length > 1 ? 's' : ''} × {lu.colonnes.length} colonne{lu.colonnes.length > 1 ? 's' : ''}.</div>
        {lu.avertissements.map((a, i) => <div key={i} className="gr-avert"><Pic n="warn"/> {a}</div>)}
        <Tableau colonnes={lu.colonnes} lignes={lu.brutes.slice(0, 6)} editable={false}/>
        {lu.lignes.length > 6 && <div className="gr-note">… et {lu.lignes.length - 6} autre(s) ligne(s).</div>}
        <button onClick={() => { onUtiliser(lu); setTexte(''); setLu(null); }} style={styleBouton(true, '#16a34a')}><Pic n="ok"/> Utiliser ces données</button>
      </div>}
    </div>
  );
}

// ── Export ─────────────────────────────────────────────────────────────────────────────────────
function telecharger(nom, contenu, type) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function telechargerPNG(svgs, nom) {
  if (!svgs || !svgs.length) return;
  const charger = svg => new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img); img.onerror = ko;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  });
  Promise.all(svgs.map(charger)).then(imgs => {
    const h1 = Math.round(1000 * 270 / 360);
    const c = document.createElement('canvas');
    c.width = 1000; c.height = h1 * imgs.length;
    const g = c.getContext('2d');
    g.fillStyle = 'white'; g.fillRect(0, 0, c.width, c.height);
    imgs.forEach((img, k) => g.drawImage(img, 0, k * h1, 1000, h1));
    c.toBlob(b => { if (b) { const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); } }, 'image/png');
  }).catch(() => { /* image non générée */ });
}


// ── Comparaison de modèles ─────────────────────────────────────────────────────────────────────
function Comparaison({ s, cy, courant, onChoisir }) {
  const lignes = ['proportionnel', 'affine', 'parabole', 'exponentielle', 'exponentielle-asymptote'].map(id => ({ id, nom: MODELES.find(m => m[0] === id)[1], m: ajuster(id, s.x, s.y) }));
  return (
    <div>
      <div className="gr-titre-bloc">Comparer les modèles sur ces mêmes points</div>
      <div className="gr-tableau-zone">
        <table className="gr-tableau"><thead><tr><th>Modèle</th><th>Paramètres</th><th>s{cy.unite ? ` (${cy.unite})` : ''}</th><th/></tr></thead>
          <tbody>{lignes.map(l => <tr key={l.id} className={l.id === courant ? 'gr-ligne-courante' : ''}>
            <td style={{ textAlign: 'left' }}>{l.nom}</td><td>{NB_PARAMETRES[l.id]}</td><td>{l.m ? ecrire(l.m.sr, 2) : '—'}</td>
            <td>{l.m && l.id !== courant && <button onClick={() => onChoisir(l.id)} style={stylePetitBouton(false, ORANGE)}>Utiliser</button>}</td></tr>)}</tbody></table>
      </div>
      <div className="gr-note">Attention : un modèle avec plus de paramètres colle presque toujours mieux aux points, sans être meilleur. Le choix du modèle se justifie d’abord par la physique (quelle loi attend-on ?), puis par les écarts ; un s plus petit ne suffit pas.</div>
    </div>
  );
}

// ── Courbes affichées : représentation de chaque courbe, courbes supplémentaires ───────────────────
const PLACES = [['g', 'Graphique 1 · axe de gauche'], ['d', 'Graphique 1 · axe de droite'], ['bas', 'Nouveau graphique en dessous']];
function PanneauCourbes({ colonnes, ix, cy, modeP, ptsP, courbes, maj, candidates, modCourbes, cibleBornes, outilBornes, onChoisirBornes }) {
  const optsMode = MODES.map(([k, n]) => <option key={k} value={k}>{n}</option>);
  const coul = k => COULEURS_COURBES[k % COULEURS_COURBES.length];
  const setCourbe = (ki, p) => maj(e => ({ courbes: (e.courbes || []).map((c, a) => (a === ki ? { ...c, ...p } : c)) }));
  const avecPoints = mode => mode === 'segments' || mode === 'lissee';
  // La courbe principale est celle que l'on modélise (réticule, tangente, modèles). « Modéliser cette courbe » l'échange avec une courbe ajoutée ;
  // « Retirer » sur la principale la remplace par la première courbe ajoutée. Les incertitudes et la valeur à lire (liées à l'ancienne ordonnée) sont réinitialisées.
  const echanger = (ki, retirerAncienne) => maj(e => {
    const l = e.courbes || [], c = l[ki]; if (!c) return {};
    const msP = [{ modele: e.modele, bmin: e.bmin || '', bmax: e.bmax || '' }, ...(e.sup || [])].filter(t => t.modele && t.modele !== 'aucun');   // les modèles suivent leur courbe
    const nouvelIx = Number.isInteger(c.ix) ? c.ix : e.ix;   // la courbe modélisée garde sa propre abscisse ; les courbes qui suivaient l'ancienne abscisse la gardent explicitement
    const ancienne = { iy: e.iy, place: 'd', mode: e.modeP || 'nuage', pts: e.ptsP ?? true, ms: msP, ...(nouvelIx !== e.ix ? { ix: e.ix } : {}) };
    const reste = l.map((x, a) => (a === ki ? ancienne : (nouvelIx !== e.ix && !Number.isInteger(x.ix) ? { ...x, ix: e.ix } : x))).filter((x, a) => !(retirerAncienne && a === ki));
    const [m1, ...autres] = c.ms || [];
    return { ix: nouvelIx, iy: c.iy, iu: -1, yEch: '', modeP: c.mode || 'nuage', ptsP: c.pts ?? true, modele: m1 ? m1.modele : 'aucun', bmin: m1 ? m1.bmin || '' : '', bmax: m1 ? m1.bmax || '' : '', sup: autres, iA: undefined, iB: undefined, courbes: reste };
  });
  return (
    <div className="gr-courbes">
      <div className="gr-courbe-ligne">
        <span className="gr-pastille" style={{ background: coul(0) }} aria-hidden="true"/>
        <strong className="gr-courbe-nom">{avecIndices(cy.nom)}</strong>
        <label className="gr-courbe-champ">Représentation
          <select aria-label="Représentation de la courbe principale" value={modeP} onChange={ev => maj(() => ({ modeP: ev.target.value }))}>{optsMode}</select></label>
        {avecPoints(modeP) && <label className="gr-case"><input type="checkbox" checked={ptsP} onChange={ev => maj(() => ({ ptsP: ev.target.checked }))}/> points visibles</label>}
        <span className="gr-note">courbe modélisée</span>
        {courbes.length > 0 && <button onClick={() => echanger(courbes[0].ki, true)} aria-label="Retirer la courbe principale" className="gr-sup" title="Retirer cette courbe : la première courbe ajoutée devient la courbe modélisée"><Pic n="x"/></button>}
      </div>
      {courbes.map(c => <div className="gr-courbe-ligne" key={c.ki}>
        <span className="gr-pastille" style={{ background: coul(c.ki + 1) }} aria-hidden="true"/>
        <label className="gr-courbe-champ">Courbe
          <select aria-label={`Grandeur tracée, courbe ajoutée ${c.ki + 1}`} value={c.iy} onChange={ev => setCourbe(c.ki, { iy: Number(ev.target.value) })}>
            {colonnes.map((k, j) => j !== (c.ixc ?? ix) && <option key={j} value={j}>{k.nom || `colonne ${j + 1}`}</option>)}</select></label>
        <label className="gr-courbe-champ">Abscisse
          <select aria-label={`Abscisse de la courbe ajoutée ${c.ki + 1}`} data-abscisse-courbe={c.ki} value={Number.isInteger(c.ix) ? c.ix : ''} onChange={ev => setCourbe(c.ki, { ix: ev.target.value === '' ? undefined : Number(ev.target.value), ms: (c.ms || []).map(t => ({ ...t, bmin: '', bmax: '' })) })}
            title="Par défaut, la même abscisse que la courbe principale ; choisissez une autre colonne si cette courbe a ses propres valeurs de x (autres instants de mesure, par exemple)">
            <option value="">comme la courbe principale ({avecIndices(colonnes[ix].nom)})</option>
            {colonnes.map((k, j) => j !== c.iy && j !== ix && <option key={j} value={j}>{k.nom || `colonne ${j + 1}`}</option>)}</select></label>
        <label className="gr-courbe-champ">Placée sur
          <select aria-label={`Emplacement de la courbe ajoutée ${c.ki + 1}`} value={c.place || 'g'} onChange={ev => setCourbe(c.ki, { place: ev.target.value })}>
            {PLACES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="gr-courbe-champ">Représentation
          <select aria-label={`Représentation de la courbe ajoutée ${c.ki + 1}`} value={c.mode || 'nuage'} onChange={ev => setCourbe(c.ki, { mode: ev.target.value })}>{optsMode}</select></label>
        {avecPoints(c.mode || 'nuage') && <label className="gr-case"><input type="checkbox" checked={c.pts ?? true} onChange={ev => setCourbe(c.ki, { pts: ev.target.checked })}/> points visibles</label>}
        <button onClick={() => setCourbe(c.ki, { mo: !c.mo })} aria-expanded={!!c.mo} aria-label={`Modèles de la courbe ajoutée ${c.ki + 1}`} data-modele-courbe-bouton={c.ki} style={stylePetitBouton(!!c.mo || (c.ms || []).length > 0, coul(c.ki + 1))}
          title="Ajuster des modèles (droite, parabole, exponentielle…) sur cette courbe, en même temps que sur la courbe principale"><Pic n="chartup"/> Modèle{(c.ms || []).length ? ` (${c.ms.length})` : ''}</button>
        <button onClick={() => echanger(c.ki, false)} aria-label={`Modéliser la courbe ajoutée ${c.ki + 1}`} style={stylePetitBouton(false, '#7c3aed')} title="Cette courbe devient la courbe principale : réticule, tangente et modèles s’appliquent à elle"><Pic n="ruler"/> Modéliser cette courbe</button>
        <button onClick={() => maj(e => ({ courbes: (e.courbes || []).filter((_, a) => a !== c.ki) }))} aria-label={`Retirer la courbe ajoutée ${c.ki + 1}`} className="gr-sup" title="Retirer cette courbe"><Pic n="x"/></button>
        {c.mo && (() => {
          const mc = modCourbes.find(q => q.ki === c.ki), cc = colonnes[c.iy], cxx = colonnes[c.ixc ?? ix], couleur = coul(c.ki + 1), ms = c.ms || [];
          const majM = (j, patch) => setCourbe(c.ki, { ms: ms.map((t, a) => (a === j ? { ...t, ...patch } : t)) });
          return <div className="gr-carte-modele" style={{ borderLeftColor: couleur, flexBasis: '100%' }} data-modele-courbe-panneau={c.ki}>
            <div className="gr-titre-bloc" style={{ color: couleur }}>Modèles de la courbe « {cc ? cc.nom : '?'} » <span className="gr-note">(indépendants de ceux de la courbe principale)</span></div>
            {ms.length === 0 && <div className="gr-note">Aucun modèle : ajoutez-en un (une droite, par exemple) ; en ajoutez-en deux pour les deux branches d’un dosage.</div>}
            {ms.map((t, j) => {
              const cle = `c${c.ki}:${j}`, it = mc && mc.items[j];
              return <div key={j} className="gr-carte-modele" style={{ borderLeftColor: couleur }} data-modele-courbe-item={`${c.ki}-${j}`}>
                <div className="gr-modeles" role="group" aria-label={`Courbe ajoutée ${c.ki + 1}, modèle ${j + 1} : choix`}>
                  {MODELES.filter(([q]) => q !== 'aucun').map(([q, nom]) => <button key={q} onClick={() => majM(j, { modele: q })} aria-pressed={t.modele === q} style={stylePetitBouton(t.modele === q, couleur)}>{nom}</button>)}
                  <button onClick={() => setCourbe(c.ki, { ms: ms.filter((_, a) => a !== j) })} aria-label={`Retirer le modèle ${j + 1} de la courbe ajoutée ${c.ki + 1}`} className="gr-sup" title="Retirer ce modèle"><Pic n="x"/></button></div>
                <div className="gr-ligne-btn">
                  <label>de {cxx.nom}{NBSP}={NBSP}<input inputMode="decimal" aria-label={`Courbe ajoutée ${c.ki + 1}, modèle ${j + 1} : borne inférieure de ${cxx.nom}`} value={t.bmin ?? ''} placeholder="début" onChange={ev => majM(j, { bmin: ev.target.value })} className="gr-in" style={{ width: 90 }}/></label>
                  <label>à {cxx.nom}{NBSP}={NBSP}<input inputMode="decimal" aria-label={`Courbe ajoutée ${c.ki + 1}, modèle ${j + 1} : borne supérieure de ${cxx.nom}`} value={t.bmax ?? ''} placeholder="fin" onChange={ev => majM(j, { bmax: ev.target.value })} className="gr-in" style={{ width: 90 }}/></label>
                  <button onClick={() => onChoisirBornes(cle)} aria-pressed={outilBornes && cibleBornes === cle} style={stylePetitBouton(outilBornes && cibleBornes === cle, couleur)}>{outilBornes && cibleBornes === cle ? 'Cliquez deux points sur le graphique…' : 'Choisir sur le graphique'}</button>
                  <button onClick={() => majM(j, { bmin: '', bmax: '' })} style={stylePetitBouton(false, GRIS)}>Tous les points</button>
                </div>
                {it && it.m ? <PanneauResultat id={t.modele} modele={it.m} cx={cxx} cy={cc} titre={`Résultat — ${cc.nom}, modèle ${j + 1}`} couleur={couleur}/>
                  : <div className="gr-avert"><Pic n="warn"/> Impossible d’ajuster ce modèle : pas assez de points ({MIN_POINTS[t.modele]} au minimum) dans cette plage, ou ils ne permettent pas le calcul.</div>}
              </div>;
            })}
            <div className="gr-ligne-btn"><button disabled={ms.length >= NB_MODELES_SUP + 1} onClick={() => setCourbe(c.ki, { ms: [...ms, { modele: 'affine', bmin: '', bmax: '' }] })} style={stylePetitBouton(false, couleur)}>+ Ajouter un modèle</button></div>
          </div>;
        })()}
      </div>)}
      <div className="gr-ligne-btn">
        <button disabled={candidates.length === 0} onClick={() => maj(e => ({ courbes: [...(e.courbes || []), { iy: candidates[0], place: 'd', mode: 'segments', pts: true }] }))}
          style={{ ...stylePetitBouton(false, '#1a7abf'), opacity: candidates.length ? 1 : 0.5 }}>+ Ajouter une courbe</button>
      </div>
      {candidates.length === 0 && courbes.length === 0 && <div className="gr-note">Pour tracer une deuxième courbe, ajoutez une colonne au tableau (« + Colonne » ou « + Colonne calculée »).</div>}
    </div>
  );
}

// Grandeurs calculées prêtes à l'emploi : elles s'appliquent à l'ordonnée (y) et à l'abscisse (x) du graphique ; la formule créée reste modifiable
const PRESETS = [['deriv', 'Dérivée de y par rapport à x'], ['deriv2', 'Dérivée seconde de y par rapport à x'], ['integ', 'Intégrale de y par rapport à x'],
  ['cumul', 'Somme cumulée de y'], ['ecart', 'Écart de y à sa moyenne'], ['lisse', 'y lissée : moyenne glissante (5 points)'], ['savgol', 'y lissée : Savitzky-Golay (7 points)'],
  ['mediane', 'y filtrée : médiane (3 points, écarte les valeurs aberrantes)'], ['inv', 'Inverse de y']];
const PREMIERES_LETTRES = ['x', 'y', 'z', 't', 'u', 'v', 'w', 'p', 'q', 'r', 's', 'a', 'b', 'c'];
const departDe = ex => ({ colonnes: ex.colonnes, lignes: ex.lignes, modele: ex.modele, ix: 0, iy: ex.iy ?? 1, iu: -1, logx: false, logy: false, yEch: '',
  courbes: ex.courbes || [], modeP: ex.modeP || 'nuage', ptsP: true, bmin: ex.bmin || '', bmax: ex.bmax || '', sup: ex.sup || [], modelOuvert: undefined });
const unite = (u) => (u ? NBSP + u : '');

// Le grapheur lui-même : l'état (etat / setEtat) vient de l'extérieur (navigateur, compte de l'élève, fenêtre partagée, ou copie lue par le professeur)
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

export function GrapheurCorps({ etat, setEtat: setEtatExt, entete = null, statutSauvegarde = null }) {
  const h = useHistorique(etat, setEtatExt), setEtat = h.set;
  const [outil, setOutil] = useState(null);
  const [retBrut, setRet] = useState(null), [tangBrut, setTang] = useState(null), [survol, setSurvol] = useState(null);
  const [aimant, setAimant] = useState(true), [noteRapport, setNoteRapport] = useState('');
  const [onglet, setOnglet] = useState('resultat');
  const [ouvert, setOuvert] = useState({ import: false, export: false, aide: false, courbes: true }), [plein, setPlein] = useState(false), [manuel, setManuel] = useState(false);
  const docOnglet = !!usePlaceDocument();   // onglet « document » : Annuler / Rétablir en icônes dans la barre de menus
  useEffect(() => {
    if (!plein) return undefined;
    const f = ev => { if (ev.key === 'Escape') setPlein(false); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [plein]);
  const racineRef = useRef(null);
  const [attenteBorne, setAttenteBorne] = useState(null);   // première borne posée au graphique, en attente de la seconde
  const [cibleBornes, setCibleBornes] = useState(null);       // modèle dont on choisit les bornes au graphique : null = modèle 1, k = modèle supplémentaire k + 2
  const { colonnes, lignes } = etat;
  const maj = f => setEtat(e => ({ ...e, ...f(e) }));
  const { valeurs, erreurs } = useMemo(() => evaluerColonnes(colonnes, lignes), [colonnes, lignes]);
  const nc = colonnes.length;
  const ix = Math.min(etat.ix, nc - 1), iy = Math.min(etat.iy, nc - 1), iu = etat.iu >= 0 && etat.iu < nc ? etat.iu : -1;
  const s = useMemo(() => serieDe(valeurs, ix, iy, iu), [valeurs, ix, iy, iu]);
  const id = etat.modele;
  // plage de points utilisée pour calculer le modèle (bornes en x) : par défaut, tous les points
  const bminV = lireNombre(etat.bmin), bmaxV = lireNombre(etat.bmax);
  const plage = useMemo(() => restreindre(s, bminV, bmaxV), [s, bminV, bmaxV]);
  const sMod = plage.sous;
  const m = useMemo(() => (id === 'aucun' || sMod.x.length === 0 ? null : ajuster(id, sMod.x, sMod.y)), [id, sMod]);
  // modèles supplémentaires : chacun a sa propre plage de points (par exemple les deux branches d'un titrage)
  const sup = useMemo(() => etat.sup || [], [etat.sup]);
  const supCalc = useMemo(() => sup.map(sp => {
    const pl = restreindre(s, lireNombre(sp.bmin), lireNombre(sp.bmax));
    return { ...sp, pl, m: pl.sous.x.length === 0 ? null : ajuster(sp.modele, pl.sous.x, pl.sous.y) };
  }), [sup, s]);
  const tous = [{ nom: 'Modèle 1', id, m, pl: plage, couleur: ORANGE }, ...supCalc.map((t, k) => ({ nom: `Modèle ${k + 2}`, id: t.modele, m: t.m, pl: t.pl, couleur: COULEURS_MODELES[k % COULEURS_MODELES.length] }))];
  const eligibles = tous.map((t, k) => k).filter(k => tous[k].m && ['proportionnel', 'affine'].includes(tous[k].id));
  const iA = eligibles.includes(etat.iA) ? etat.iA : eligibles[0], iB = eligibles.includes(etat.iB) && etat.iB !== iA ? etat.iB : eligibles.find(k => k !== iA);
  const croisement = iA != null && iB != null ? intersectionDroites(tous[iA].m, tous[iB].m) : null;
  const cx = colonnes[ix], cy = colonnes[iy];
  const lineaire = id === 'proportionnel' || id === 'affine';
  const yEch = lireNombre(etat.yEch);
  const lec = m && lineaire && isFinite(yEch) ? lectureInverse(m, yEch) : null;
  const modelOuvert = etat.modelOuvert ?? (id !== 'aucun');
  // le réticule et la tangente n'ont de sens que pour les axes et le modèle avec lesquels ils ont été posés
  const cle = `${ix}|${iy}|${id}|${!!etat.logx}|${!!etat.logy}`;
  const ret = retBrut && retBrut.cle === cle ? retBrut : null, tang = tangBrut && tangBrut.cle === cle ? tangBrut : null;
  // La construction (abscisses des points A et B) est enregistrée dans le document : elle reste affichée et part avec le graphique dans le compte rendu
  const cleTg = `${ix}|${iy}`, tgDoc = etat.tg && etat.tg.c === cleTg ? etat.tg : null;   // liée aux colonnes tracées, pas au modèle choisi
  const tgs0 = tgDoc ? construireTangentes(s.x, s.y, tgDoc) : null, tgs = tgs0 ? { ...tgs0, k: 0 } : null, ecartB = ecartPenteB(tgs);

  // courbes : la principale (porte le modèle) et celles que l'on a ajoutées ; chacune sur un axe de gauche ou de droite, ou dans un graphique en dessous
  const modeP = etat.modeP || 'nuage', ptsP = etat.ptsP ?? true;
  // une courbe ajoutée peut avoir sa propre abscisse (c.ix) : par exemple deux cinétiques A = f(t) mesurées à des instants différents
  const ixDe = c => (Number.isInteger(c.ix) && c.ix >= 0 && c.ix < nc ? c.ix : ix);
  const ajoutees = (etat.courbes || []).map((c, ki) => ({ ...c, ki, ixc: ixDe(c) })).filter(c => c.iy >= 0 && c.iy < nc && c.iy !== c.ixc);
  const courbePrincipale = { key: 'p', s, c: cy, cx, couleur: COULEURS_COURBES[0], forme: 0, mode: modeP, pts: ptsP, axe: 'g', principale: true };
  const courbesSup0 = ajoutees.map(c => ({ key: `s${c.ki}`, s: serieDe(valeurs, c.ixc, c.iy, -1), c: colonnes[c.iy], cx: colonnes[c.ixc], couleur: COULEURS_COURBES[(c.ki + 1) % COULEURS_COURBES.length], forme: (c.ki + 1) % 4,
    mode: c.mode || 'nuage', pts: c.pts ?? true, axe: c.place === 'd' ? 'd' : 'g', place: c.place || 'g' }));
  // un modèle par courbe ajoutée (indépendant de celui de la courbe principale), sur sa propre plage de points
  const modCourbes = ajoutees.map((c, k) => ({ ki: c.ki, items: (c.ms || []).map(t => {
    const pl = restreindre(courbesSup0[k].s, lireNombre(t.bmin), lireNombre(t.bmax));
    return { pl, m: !t.modele || t.modele === 'aucun' || pl.sous.x.length === 0 ? null : ajuster(t.modele, pl.sous.x, pl.sous.y) };
  }) }));
  const courbesSup = courbesSup0.map((c, k) => ({ ...c, mods: modCourbes[k].items.filter(it => it.m).map(it => ({ m: it.m, lo: it.pl.lo, hi: it.pl.hi, active: it.pl.active })) }));
  const graphes = [[courbePrincipale, ...courbesSup.filter(c => c.place !== 'bas')], ...courbesSup.filter(c => c.place === 'bas').map(c => [{ ...c, axe: 'g' }])];
  const xVals = [...s.x, ...courbesSup.flatMap(c => c.s.x)];
  if ([courbePrincipale, ...courbesSup].some(c => c.mode === 'histogramme') && xVals.length > 1) {   // de la place de part et d'autre des barres extrêmes
    const tri = [...new Set(xVals)].sort((a, b) => a - b), ecart = Math.min(...tri.slice(1).map((v, k) => v - tri[k]));
    if (isFinite(ecart) && ecart > 0) xVals.push(tri[0] - ecart / 2, tri[tri.length - 1] + ecart / 2);
  }
  // un point est « dans » la plage s'il sert à au moins un des modèles (les autres sont tracés en creux)
  const modelesActifs = tous.filter(t => t.id !== 'aucun');
  const dedansUnion = modelesActifs.length ? s.x.map((_, i) => modelesActifs.some(t => t.pl.dedans[i])) : plage.dedans;
  const supDessin = supCalc.map((t, k) => (t.m ? { m: t.m, lo: t.pl.lo, hi: t.pl.hi, active: t.pl.active, couleur: COULEURS_MODELES[k % COULEURS_MODELES.length] } : null)).filter(Boolean);
  const interDessin = croisement && !croisement.parallele && isFinite(croisement.x) ? { x: croisement.x, y: croisement.y, texte: `${cx.nom}* = ${ecrire(croisement.x, 4)}` } : null;
  const candidates = colonnes.map((_, j) => j).filter(j => j !== ix && j !== iy && !(etat.courbes || []).some(c => c.iy === j));

  const poser = pt => {
    if (outil === 'reticule') setRet(r => {
      const base = r && r.cle === cle && r.graphe === pt.graphe ? r : null;
      return !base || base.B ? { cle, graphe: pt.graphe, A: pt, B: null } : { ...base, B: pt };
    });
    else if (outil === 'tangentes' && pt.graphe === 0 && pt.ck === 0 && pt.ci != null) maj(e => { const b = e.tg && e.tg.c === cleTg ? e.tg : null, xp = s.x[pt.ci]; return { tg: b && b.xa != null ? (indexProche(s.x, b.xa) !== pt.ci ? { ...b, xb: xp } : b) : { c: cleTg, xa: xp, xb: null } }; });
    else if (outil === 'tangente' && pt.graphe === 0) {
      if (m) { const p = penteFonction(m.f, pt.x, (Math.max(...s.x) - Math.min(...s.x)) * 1e-4); if (p != null) setTang({ cle, x0: pt.x, y0: m.f(pt.x), pente: p, source: 'modèle' }); }
      else if (pt.i != null) { const p = penteLocale(s.x, s.y, pt.i); if (p != null) setTang({ cle, x0: s.x[pt.i], y0: s.y[pt.i], pente: p, source: 'points' }); }
    } else if (outil === 'bornes') {
      const ecrireBornes = (bmin, bmax) => maj(e => (typeof cibleBornes === 'string' ? { courbes: (e.courbes || []).map((x, k) => (k === Number(cibleBornes.slice(1).split(':')[0]) ? { ...x, ms: (x.ms || []).map((t, j) => (j === Number(cibleBornes.split(':')[1]) ? { ...t, bmin, bmax } : t)) } : x)) } : cibleBornes == null ? { bmin, bmax } : { sup: (e.sup || []).map((x, k) => (k === cibleBornes ? { ...x, bmin, bmax } : x)) }));
      if (attenteBorne == null) { setAttenteBorne(pt.x); ecrireBornes(ecrire(pt.x, 4), ''); }
      else { const a = attenteBorne, b = pt.x; setAttenteBorne(null); ecrireBornes(ecrire(Math.min(a, b), 4), ecrire(Math.max(a, b), 4)); }
    }
  };
  const choisirBornes = cible => {   // « Choisir sur le graphique » pour le modèle 1 (null) ou un modèle supplémentaire
    if (outil === 'bornes' && cibleBornes === cible) { setOutil(null); setAttenteBorne(null); return; }
    setCibleBornes(cible); setOutil('bornes'); setRet(null); setTang(null); setSurvol(null); setAttenteBorne(null);
  };
  const majSup = (k, patch) => maj(e => ({ sup: (e.sup || []).map((x, j) => (j === k ? { ...x, ...patch } : x)) }));
  const ajouterModele = () => maj(e => ((e.sup || []).length >= NB_MODELES_SUP ? {} : { sup: [...(e.sup || []), { modele: 'affine', bmin: '', bmax: '' }], modelOuvert: true }));
  const retirerModele = k => { if (cibleBornes === k) { setOutil(null); setCibleBornes(null); } maj(e => ({ sup: (e.sup || []).filter((_, j) => j !== k), iA: undefined, iB: undefined })); };
  const choisirOutil = o => { setOutil(prev => (prev === o ? null : o)); setRet(null); setTang(null); setSurvol(null); setAttenteBorne(null); };

  const lignesCompletes = lignes.map((_, i) => colonnes.map((_c, j) => (Number.isFinite(valeurs[j][i]) ? String(valeurs[j][i]) : '')));
  // Page à imprimer : graphique(s), résultats affichés (modèles, intersection), tableau de mesures
  const imprimerRapport = () => {
    const racineEl = racineRef.current; if (!racineEl) return;
    const graphes = [...racineEl.querySelectorAll('svg[data-gr-graphe]')].map(svg => `<div class="imp-graphique">${new XMLSerializer().serializeToString(svg)}</div>`).join('');
    const panneaux = [...racineEl.querySelectorAll('[data-resultat], [data-intersection-panneau]')].map(n => {
      const c = n.cloneNode(true);
      c.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
      const orig = [...n.querySelectorAll('select')];   // la valeur choisie se lit sur l'élément affiché (la copie ne la garde pas)
      c.querySelectorAll('select').forEach((sel, k) => { const t = document.createElement('b'); t.textContent = orig[k]?.options[orig[k].selectedIndex]?.text || ''; sel.replaceWith(t); });
      c.querySelectorAll('button, input').forEach(x => x.remove());
      return `<div class="imp-bloc">${c.outerHTML}</div>`;
    }).join('');
    const tete = colonnes.map(c => (c.unite ? `${c.nom} (${c.unite})` : c.nom));
    const ok = imprimerPage({ titre: 'Grapheur de mesures', avecStyleSite: true,
      corps: `${enteteImpression('Grapheur de mesures')}<div class="imp-bloc"><h2>Graphique</h2>${graphes}</div>${panneaux ? `<div class="imp-bloc"><h2>Modélisation</h2></div>${panneaux}` : ''}<div class="imp-bloc"><h2>Tableau de mesures</h2>${tableHtml(tete, lignesCompletes.map(l => l.map(x => (x === '' || !Number.isFinite(Number(x)) ? '' : ecrire(Number(x), 6)))))}</div><p class="imp-note">Incertitudes-types u (niveau de confiance d’environ 68 %). ${echapper('Les hypothèses du calcul sont rappelées dans les résultats.')}</p>`,
      styleSup: 'body{background:#fff} .gr-resultat{border:0;box-shadow:none;background:#fff}' });
    if (!ok) window.alert(MSG_FENETRE_BLOQUEE);
  };
  // Imprimer le graphique seul (sans résultats ni tableau)
  const imprimerGraphique = () => {
    const racineEl = racineRef.current; if (!racineEl) return;
    const graphes = [...racineEl.querySelectorAll('svg[data-gr-graphe]')].map(svg => `<div class="imp-graphique">${new XMLSerializer().serializeToString(svg)}</div>`).join('');
    if (!graphes) return;
    if (!imprimerPage({ titre: 'Graphique', corps: `${enteteImpression('Graphique')}${graphes}` })) window.alert(MSG_FENETRE_BLOQUEE);
  };
  // Graphique → figure à insérer dans le traitement de texte (passerelle.js)
  const cr = useCompteRendu();
  const svgCourant = () => { const svg = racineRef.current && racineRef.current.querySelector('svg[data-gr-graphe]'); return svg ? new XMLSerializer().serializeToString(svg) : ''; };
  const versRapport = () => {
    const texte = svgCourant(); if (!texte) { setNoteRapport('Aucun graphique à envoyer.'); return; }
    if (cr) {
      const c = compacterSvg(texte);
      if (c.length > SVG_MAX) { setNoteRapport('Ce graphique est trop détaillé pour le compte rendu : utilisez « Image du graphique (PNG) ».'); return; }
      setNoteRapport(''); cr.ajouter({ f: { k: 'img', svg: c }, src: { g: 'g', e: empreinte(JSON.stringify(etat)) }, nom: `${cy?.nom || 'y'} = f(${cx?.nom || 'x'})` }); return;
    }
    if (texte.length > SVG_MAX) { setNoteRapport('Ce graphique est trop détaillé pour être inséré dans le texte : utilisez « Image du graphique (PNG) ».'); return; }
    const q = deposerFigure({ k: 'img', svg: texte }, `Graphique ${cy?.nom || 'y'} = f(${cx?.nom || 'x'})`);
    if (!q.ok) { setNoteRapport('Impossible de garder le graphique (stockage du navigateur indisponible).'); return; }
    demanderInsertionAuto(q.id); allerOutil('texte', null);   // le traitement de texte s'ouvre et pose le graphique à la fin du document
  };
  // Tableau de mesures → compte rendu (valeurs calculées incluses, lignes vides ignorées)
  const rowsTableau = () => {
    const ent = colonnes.map(c => (c.unite ? `${c.nom} (${c.unite})` : c.nom));
    const corps = lignesCompletes.map(l => l.map(x => (x === '' || !Number.isFinite(Number(x)) ? '' : ecrire(Number(x), 6)))).filter(l => l.some(x => x !== ''));
    return [ent, ...corps];
  };
  const tableauVersRapport = () => {
    const rows = rowsTableau();
    if (rows.length < 2) { setNoteRapport('Le tableau est vide : il n’y a rien à ajouter au compte rendu.'); return; }
    if (rows.length > 60 || rows[0].length > 12) { setNoteRapport('Un tableau du compte rendu est limité à 59 mesures et 12 colonnes : retirez des lignes ou des colonnes.'); return; }
    setNoteRapport(''); cr.ajouter({ f: { k: 'tab', rows, ent: true }, src: { g: 't', e: empreinte(JSON.stringify(rows)) }, nom: 'Tableau de mesures' });
  };
  useEffect(() => {
    if (!cr) return;
    cr.verifier(src => {
      if (src.o !== 'grapheur') return null;
      if (src.g === 't') { const rows = rowsTableau(); return rows.length < 2 || rows.length > 60 ? null : { e: empreinte(JSON.stringify(rows)), fabriquer: () => ({ k: 'tab', rows, ent: true }) }; }
      return { e: empreinte(JSON.stringify(etat)), fabriquer: () => { const c = compacterSvg(svgCourant()); return c && c.length <= SVG_MAX ? { k: 'img', svg: c } : null; } };
    });
  });
  const nomFichier = ext => `grapheur-${cy?.nom || 'y'}-${cx?.nom || 'x'}.${ext}`.replace(/[^\w.-]+/g, '_');
  const ajouterColonne = calculee => maj(e => {
    const pris = new Set(e.colonnes.map(c => c.nom));
    const nom = PREMIERES_LETTRES.find(n => !pris.has(n)) || `c${e.colonnes.length + 1}`;
    return { colonnes: [...e.colonnes, calculee ? { nom, unite: '', formule: '' } : { nom, unite: '' }], lignes: e.lignes.map(l => [...l, '']) };
  });
  const supprimerColonne = j => maj(e => ({ colonnes: e.colonnes.filter((_, a) => a !== j), lignes: e.lignes.map(l => l.filter((_, a) => a !== j)), ix: 0, iy: Math.min(1, e.colonnes.length - 2), iu: -1, modele: 'aucun', courbes: [], bmin: '', bmax: '', sup: [] }));
  const utiliserDonnees = lu => { setOuvert(o => ({ ...o, import: false })); setManuel(true); maj(() => ({ colonnes: lu.colonnes, lignes: lu.brutes, ix: 0, iy: Math.min(1, lu.colonnes.length - 1), iu: -1, modele: 'aucun', yEch: '', logx: false, logy: false, courbes: [], bmin: '', bmax: '', sup: [] })); };
  const donneesVides = !lignes.some(r => r.some(x => String(x ?? '').trim() !== ''));
  const nouvellesDonnees = () => { if (!donneesVides && !window.confirm('Effacer le tableau et le graphique actuels pour repartir de données vides ? (Vous pourrez annuler avec « ↶ Annuler ».)')) return; setManuel(false); setOuvert(o => ({ ...o, import: false })); maj(() => departDe(VIDE)); };
  const creerPreset = k => maj(e => {
    const n = e.colonnes.length, Y = e.colonnes[Math.min(e.iy, n - 1)], X = e.colonnes[Math.min(e.ix, n - 1)];
    const pris = new Set(e.colonnes.map(c => c.nom));
    const unique = nom => { let a = nom, i = 2; while (pris.has(a)) a = nom + i++; return a; };
    const y = Y.nom, x = X.nom, uy = Y.unite, ux = X.unite;
    const def = {
      deriv: { nom: `d${y}_d${x}`, formule: `deriv(${y} ; ${x})`, unite: uniteQuotient(uy, ux) },
      deriv2: { nom: `d2${y}_d${x}2`, formule: `deriv2(${y} ; ${x})`, unite: unitePuissance(uy, ux, 2) },
      integ: { nom: `int_${y}`, formule: `integ(${y} ; ${x})`, unite: [uy, ux].filter(Boolean).join('·') },
      cumul: { nom: `cumul_${y}`, formule: `cumul(${y})`, unite: uy },
      ecart: { nom: `${y}_ecart`, formule: `${y} - moy(${y})`, unite: uy },
      lisse: { nom: `${y}_lisse`, formule: `lisse(${y} ; 5)`, unite: uy },
      savgol: { nom: `${y}_sg`, formule: `savgol(${y} ; ${x} ; 7)`, unite: uy },
      mediane: { nom: `${y}_med`, formule: `mediane(${y} ; 3)`, unite: uy },
      inv: { nom: `inv_${y}`, formule: `1/${y}`, unite: '' },
    }[k];
    return { colonnes: [...e.colonnes, { nom: unique(def.nom), unite: def.unite || '', formule: def.formule }], lignes: e.lignes.map(l => [...l, '']) };
  });
  const unitePente = uniteQuotient(cy.unite, cx.unite);
  const optionsCol = (avecAucune) => <>{avecAucune && <option value={-1}>aucune</option>}{colonnes.map((c, j) => <option key={j} value={j}>{c.nom || `colonne ${j + 1}`}</option>)}</>;
  const lignePoint = (nom, p) => <div>{nom} : {cx.nom}{NBSP}={NBSP}{ecrire(p.x, 4)}{unite(cx.unite)} ; {p.nom}{NBSP}={NBSP}{ecrire(p.y, 4)}{unite(p.unite)}
    {m && p.graphe === 0 && p.axe !== 'd' && isFinite(m.f(p.x)) && <> ; modèle en {cx.nom}{NBSP}={NBSP}{ecrire(p.x, 4)} : {ecrire(m.f(p.x), 4)}{unite(cy.unite)}</>}</div>;
  const mesure = ret && ret.A && ret.B ? (() => {
    const dx = ret.B.x - ret.A.x, dy = ret.B.y - ret.A.y, memeCourbe = ret.A.cle === ret.B.cle;
    const pente = memeCourbe && dx !== 0 ? dy / dx : null;
    return { dx, dy, memeCourbe, pente, unitePenteAB: uniteQuotient(ret.A.unite, cx.unite) };
  })() : null;
  const nomModele = (MODELES.find(k => k[0] === id) || [])[1];

  return (
    <div className={'gr-racine' + (plein ? ' mo-plein' : '')} ref={racineRef} style={{ ...cardStyle, textAlign: 'left' }} onKeyDown={ev => surToucheHistorique(h, ev)}>
      <div className="mo-entete">{entete}<BarreHistorique h={h} statut={statutSauvegarde}/></div>
      <div className="tb-menus" role="menubar" aria-label="Menus du grapheur">
        <Menu nom="Fichier" icone="📁" aide="Importer des données, enregistrer, imprimer">
          <Item ic="📂" t="Coller des données ou charger un fichier…" onClick={() => setOuvert(o => ({ ...o, import: true }))}/>
          <Item ic="☐" t="Nouvelles données (tout effacer)" onClick={nouvellesDonnees}/>
          <Titre t="Enregistrer et exporter"/>
          <Item ic="⬇" t="CSV (français : ; et virgule)" onClick={() => telecharger(nomFichier('csv'), '﻿' + versCSV(colonnes, lignesCompletes, true), 'text/csv;charset=utf-8')}/>
          <Item ic="⬇" t="CSV (international : , et point)" onClick={() => telecharger(nomFichier('csv'), versCSV(colonnes, lignesCompletes, false), 'text/csv;charset=utf-8')}/>
          <Item ic="⧉" t="Copier pour un tableur" onClick={() => { try { navigator.clipboard.writeText(versTexteTableur(colonnes, lignesCompletes)); } catch { /* copie impossible */ } }}/>
          <Item ic="🖼" t="Image du graphique (PNG)" onClick={() => telechargerPNG([...racineRef.current.querySelectorAll('svg[data-gr-graphe]')], nomFichier('png'))}/>
          <Item ic="🖨" t="Imprimer le graphique seul" onClick={imprimerGraphique}/>
          <Item ic="🖨" t="Imprimer (graphique, résultats, tableau)" onClick={imprimerRapport}/>
        </Menu>
        <Menu nom="Affichage" icone="👁" aide="Plein écran, échelles logarithmiques">
          <Item ic={plein ? '⤡' : '⛶'} t={plein ? 'Quitter le plein écran' : 'Plein écran'} kb="Échap" onClick={() => setPlein(p => !p)}/>
          <Titre t="Échelles du graphique"/>
          <Item t="Axe x en logarithme" coche={!!etat.logx} onClick={() => maj(() => ({ logx: !etat.logx }))}/>
          <Item t="Axe y en logarithme" coche={!!etat.logy} onClick={() => maj(() => ({ logy: !etat.logy }))}/>
        </Menu>
        <span className="tb-espace"/>
        <button type="button" className="tb-bt tb-plein-btn" onClick={() => setPlein(p => !p)} aria-pressed={plein} data-plein-ecran="1" title={plein ? 'Revenir à l’affichage normal (Échap)' : 'Travailler en grand écran, sans rien d’autre (Échap pour revenir)'}><Pic n={plein ? 'shrink' : 'expand'}/> <span className="tb-lib">{plein ? 'Quitter' : 'Plein écran'}</span></button>
        {(plein || docOnglet) && <><button type="button" className="tb-bt" onClick={h.annuler} disabled={!h.peutAnnuler} aria-label="Annuler" title="Annuler (Ctrl+Z)"><Pic n="undo"/></button><button type="button" className="tb-bt" onClick={h.retablir} disabled={!h.peutRetablir} aria-label="Rétablir" title="Rétablir (Ctrl+Y)"><Pic n="redo"/></button></>}
        {noteRapport && <span className="gr-note" role="status">{noteRapport}</span>}
        {cr ? <BoutonsCompteRendu onAjouter={versRapport} titre="Ajouter ce graphique à mon compte rendu, sans quitter le grapheur (le tableau de mesures a son propre bouton)"/>
          : <button type="button" className="tb-action tb-action2" onClick={versRapport} title="Ouvre l’outil Texte et y place ce graphique"><Pic n="file"/> <span className="tb-lib">Au compte rendu</span></button>}
        <button type="button" className={'tb-bt' + (ouvert.aide ? ' tb-bt-on' : '')} aria-expanded={ouvert.aide} onClick={() => setOuvert(o => ({ ...o, aide: !o.aide }))} title="Aide du grapheur" aria-label="Aide">?</button>
      </div>
      {ouvert.import && <div style={{ ...styleBoite, marginBottom: 10 }}>
        <button className="gr-bascule" aria-expanded="true" onClick={() => setOuvert(o => ({ ...o, import: false }))}><span>Importer ou coller des données</span><span aria-hidden="true"><Pic n="x"/> Fermer</span></button>
        <Import onUtiliser={utiliserDonnees}/>
      </div>}
      {ouvert.aide && <div className="gr-aide">
        <p><strong>Colonne calculée</strong> : cliquez sur « + Colonne calculée » puis écrivez une formule avec les noms des colonnes situées à sa gauche, par exemple <code>ln(U)</code>, <code>m*g*h</code> ou <code>sqrt(x^2+y^2)</code>.</p>
        <p>Opérations : <code>+ − * / ^</code> et parenthèses. Fonctions : <code>log</code> (décimal), <code>ln</code>, <code>exp</code>, <code>sqrt</code>, <code>abs</code>, <code>sin</code>, <code>cos</code>, <code>tan</code> (en radians), constante <code>pi</code>. La virgule ou le point sont acceptés pour les décimales.</p>
        <p><strong>Grandeurs prêtes à l’emploi</strong> : le menu « + Grandeur prête à l’emploi… » crée une colonne calculée à partir de l’ordonnée et de l’abscisse du graphique : dérivée, dérivée seconde, intégrale, somme cumulée, écart à la moyenne, lissages (moyenne glissante, Savitzky-Golay, médiane), inverse. Vous pouvez aussi écrire vous-même ces fonctions dans une formule, arguments séparés par « ; » : <code>deriv(z ; t)</code>, <code>deriv2(z ; t)</code>, <code>integ(U*I ; t)</code>, <code>cumul(y)</code>, <code>lisse(y ; 5)</code> (moyenne glissante sur 5 points), <code>savgol(y ; t ; 7)</code> (Savitzky-Golay : parabole locale sur 7 points), <code>mediane(y ; 3)</code> (filtre médian), <code>moy(y)</code>, <code>somme(y)</code>, <code>ecart(y)</code> (écart-type), <code>min(y)</code>, <code>max(y)</code>. Exemple : <code>y - moy(y)</code>.</p>
        <p><strong>Graphique</strong> : « Réticule » donne les coordonnées d’un point ; un premier clic pose le point A, un second le point B, et l’outil donne les écarts Δx et Δy entre A et B. « Tangente » trace la tangente au modèle (ou aux points voisins s’il n’y a pas de modèle). Pour afficher des barres d’incertitude, mettez les incertitudes dans une colonne et choisissez-la sous le tableau.</p>
        <p><strong>Courbes et affichage</strong> : choisissez pour chaque courbe sa représentation (nuage de points, segments, courbe lissée, histogramme). Avec « + Ajouter une courbe », tracez une autre grandeur du tableau : sur le même graphique (axe de gauche ou de droite) ou dans un graphique placé en dessous.</p>
        <p><strong>Plusieurs abscisses</strong> : pour comparer deux expériences mesurées à des instants différents (deux colonnes t, deux colonnes A), tracez la première, ajoutez une courbe puis, sur sa ligne, choisissez la liste « Abscisse » : elle prend alors ses propres valeurs de x.</p>
        <p><strong>Modélisation</strong> : ce bloc se replie. Vous pouvez y limiter le calcul du modèle à une plage de x (par exemple la zone où la relation est linéaire).</p>
      </div>}

      {donneesVides && !manuel ? <div className="gr-accueil" data-accueil-grapheur="1" style={styleBoite}>
        <h2 className="gr-accueil-titre">Tracer un graphique</h2>
        <p className="gr-note">1. Copiez vos mesures dans un tableur (Excel, LibreOffice, Google Sheets, ou le tableur du site), puis collez-les ci-dessous. 2. Ou chargez directement un fichier.</p>
        <Import onUtiliser={utiliserDonnees} accueil/>
        <div className="gr-accueil-format">
          <strong>Le bon format</strong> : la première ligne contient le nom de chaque grandeur, avec son unité entre parenthèses (par exemple <code>t (s)</code>, <code>U (V)</code>) ; ensuite, une ligne par mesure. Les colonnes sont séparées par une tabulation (c’est ce que fait un copier-coller depuis un tableur), un point-virgule ou une virgule ; les décimales s’écrivent avec une virgule ou un point.
          <pre>{'t (s)\tU (V)\n0\t5,02\n10\t3,04\n20\t1,83'}</pre>
          Vous pouvez aussi tracer directement dans le tableur du site : sélectionnez vos colonnes puis bouton « 📊 Graphique » (avec modélisation).
        </div>
        <div className="gr-ligne-btn"><button onClick={() => setManuel(true)} style={stylePetitBouton(false, '#475569')}><Pic n="pencil"/> Saisir les valeurs à la main</button></div>
      </div> :
      <div className="gr-l2">
        <div className="gr-col">
          <div style={styleBoite}>
            <details open className="gr-details-tab">
              <summary className="gr-titre-bloc">Tableau de mesures ({s.x.length} point{s.x.length > 1 ? 's' : ''} exploitable{s.x.length > 1 ? 's' : ''})</summary>
              {cr && <div className="gr-ligne-btn"><button type="button" className="cr-bt-tab" onClick={tableauVersRapport} disabled={cr.lecture} data-cr-tableau-grapheur title="Ajouter ce tableau de mesures à mon compte rendu, sans quitter le grapheur">＋ Ce tableau au compte rendu</button></div>}
              <Tableau colonnes={colonnes} lignes={lignes} valeurs={valeurs} erreurs={erreurs} editable
                onCellule={(i, j, v) => maj(e => ({ lignes: e.lignes.map((r, a) => (a === i ? r.map((c, b) => (b === j ? v : c)) : r)) }))}
                onEntete={(j, p) => maj(e => ({ colonnes: e.colonnes.map((c, a) => (a === j ? { ...c, ...p } : c)) }))}
                onAjouter={() => maj(e => ({ lignes: [...e.lignes, e.colonnes.map(() => '')] }))}
                onSupprimer={i => maj(e => ({ lignes: e.lignes.filter((_, a) => a !== i) }))}
                onAjouterColonne={ajouterColonne} onSupprimerColonne={supprimerColonne} onPreset={creerPreset}/>
              {colonnes.some(c => /deriv/.test(c.formule || '')) && <div className="gr-note">Dérivée numérique : calculée avec les points voisins (différence centrée), elle amplifie le bruit de mesure ; la dérivée seconde plus encore. Les extrémités sont moins précises. Une valeur lue sur la courbe dérivée est une estimation.</div>}
              {colonnes.some(c => /lisse|savgol|mediane/.test(c.formule || '')) && <div className="gr-note">Lissage : il réduit le bruit mais déforme la courbe (pics aplatis, extrémités moins fiables) et les points lissés ne sont plus indépendants. Pour déterminer un paramètre ou une incertitude, ajustez le modèle sur les mesures brutes ; le lissage sert surtout à repérer une forme ou à dériver. Le nombre de points de la fenêtre se modifie dans la formule.</div>}
              {colonnes.some(c => /integ|cumul/.test(c.formule || '')) && <div className="gr-note">Intégrale : méthode des trapèzes à partir du plus petit x, avec la valeur 0 au départ (la constante d’intégration est choisie nulle). La somme cumulée suit l’ordre des lignes.</div>}
              {nc > 2 && <div className="gr-choix-axes">
                <label>Abscisse : <select value={ix} onChange={ev => maj(e => ({ ix: Number(ev.target.value), bmin: '', bmax: '', sup: (e.sup || []).map(x => ({ ...x, bmin: '', bmax: '' })), courbes: (e.courbes || []).map(x => (Number.isInteger(x.ix) ? x : { ...x, ms: (x.ms || []).map(t => ({ ...t, bmin: '', bmax: '' })) })) }))}>{optionsCol(false)}</select></label>
                <label>Ordonnée : <select value={iy} onChange={ev => {
                  const v = Number(ev.target.value), ki = (etat.courbes || []).findIndex(c => c.iy === v);
                  if (ki < 0) maj(() => ({ iy: v }));
                  else maj(e => { const l = e.courbes, c = l[ki]; return { iy: v, modeP: c.mode || 'nuage', ptsP: c.pts ?? true, courbes: l.map((x, a) => (a === ki ? { iy: e.iy, place: x.place || 'd', mode: e.modeP || 'nuage', pts: e.ptsP ?? true } : x)) }; });   // cette grandeur était une courbe ajoutée : on échange les deux
                }}>{optionsCol(false)}</select></label>
                <label>Incertitude sur y : <select value={iu} onChange={ev => maj(() => ({ iu: Number(ev.target.value) }))}>{optionsCol(true)}</select></label>
              </div>}
            </details>
          </div>
        </div>

        <div className="gr-col">
          <div style={styleBoite}>
            <div className="gr-graphes">
              {graphes.map((cs, g) => <Graphique key={g} gid={g} courbes={cs} modele={g === 0 ? m : null} bornes={g === 0 ? { lo: plage.lo, hi: plage.hi, active: plage.active, dedans: dedansUnion } : null}
                supModeles={g === 0 ? supDessin : null} inter={g === 0 ? interDessin : null}
                logx={!!etat.logx} logy={g === 0 && !!etat.logy} xVals={xVals} outil={outil} aimant={aimant} ret={ret} survol={survol} tang={g === 0 ? tang : null} tgs={g === 0 ? tgs : null}
                lecture={g === 0 && lec ? { y0: yEch, x0: lec.x0 } : null} onPoser={poser} onSurvol={setSurvol}/>)}
            </div>
            <div className="gr-barre-outils">
              <button onClick={() => choisirOutil('reticule')} aria-pressed={outil === 'reticule'} style={stylePetitBouton(outil === 'reticule', GRIS)}><Pic n="target"/> Réticule</button>
              <button onClick={() => choisirOutil('tangente')} aria-pressed={outil === 'tangente'} style={stylePetitBouton(outil === 'tangente', VIOLET)}>⟋ Tangente</button>
              <button onClick={() => choisirOutil('tangentes')} aria-pressed={outil === 'tangentes'} data-outil-tangentes style={stylePetitBouton(outil === 'tangentes', VERT)} title="Méthode des tangentes pour trouver le point d’équivalence d’un titrage pH-métrique">⟋⟋ Méthode des tangentes</button>
              <label className="gr-case"><input type="checkbox" checked={!!etat.logx} onChange={ev => maj(() => ({ logx: ev.target.checked }))}/> x en log</label>
              <label className="gr-case"><input type="checkbox" checked={!!etat.logy} onChange={ev => maj(() => ({ logy: ev.target.checked }))}/> y en log</label>
              {outil === 'reticule' && <label className="gr-case"><input type="checkbox" checked={aimant} onChange={ev => setAimant(ev.target.checked)}/> suivre la courbe</label>}
            </div>
            {outil === 'reticule' && <div className="gr-lecture-outil" aria-live="polite">
              {!ret
                ? (survol ? lignePoint('Pointeur', survol) : 'Cliquez ou touchez le graphique pour poser le point A, puis un second point B : l’outil donne alors l’écart Δx, Δy entre les deux.')
                : <>
                  {lignePoint('A', { ...ret.A })}
                  {ret.B ? lignePoint('B', { ...ret.B }) : <div className="gr-note">Cliquez ou touchez un second point (B) pour mesurer l’écart.</div>}
                  {mesure && <div className="gr-mesure" data-mesure-reticule="1">
                    Δ{cx.nom}{NBSP}={NBSP}{cx.nom}<sub>B</sub> − {cx.nom}<sub>A</sub>{NBSP}={NBSP}{ecrire(mesure.dx, 4)}{unite(cx.unite)}
                    {mesure.memeCourbe
                      ? <> ; Δ{ret.A.nom}{NBSP}={NBSP}{ecrire(mesure.dy, 4)}{unite(ret.A.unite)}{mesure.pente != null && <> ; Δ{ret.A.nom}/Δ{cx.nom}{NBSP}={NBSP}{ecrire(mesure.pente, 4)}{unite(mesure.unitePenteAB)}</>}</>
                      : <div className="gr-note">A et B ne sont pas sur la même courbe : Δy n’est pas calculé (grandeurs différentes). Posez les deux points sur une même courbe.</div>}
                  </div>}
                  <div className="gr-note">Un nouveau clic recommence une mesure.</div>
                </>}
            </div>}
            {outil === 'tangentes' && <PanneauTangentes tgs={tgs} ecartB={ecartB} cx={cx} cy={cy} logs={!!(etat.logx || etat.logy)} onRecommencer={() => maj(() => ({ tg: null }))}/>}
            {outil === 'tangente' && <div className="gr-lecture-outil" aria-live="polite">{(etat.logx || etat.logy)
              ? 'La tangente n’est pas tracée en échelle logarithmique : décochez « en log ».'
              : tang ? <>Tangente en {cx.nom}{NBSP}={NBSP}{ecrire(tang.x0, 4)} : pente{NBSP}={NBSP}{ecrire(tang.pente, 4)}{unitePente ? NBSP + unitePente : ''} <span className="gr-note">({tang.source === 'modèle' ? 'dérivée du modèle' : 'calculée avec le point et ses deux voisins'})</span></>
                : `Touchez le graphique 1${m ? '' : ' près d’un point'} pour tracer la tangente.`}</div>}
          </div>

          <div style={styleBoite}>
            <button className="gr-bascule" aria-expanded={ouvert.courbes} onClick={() => setOuvert(o => ({ ...o, courbes: !o.courbes }))}><span>Courbes et représentation</span><span aria-hidden="true">{ouvert.courbes ? '▲' : '▼'}</span></button>
            {ouvert.courbes && <PanneauCourbes colonnes={colonnes} ix={ix} cy={cy} modeP={modeP} ptsP={ptsP} courbes={ajoutees} maj={maj} candidates={candidates} modCourbes={modCourbes} cibleBornes={cibleBornes} outilBornes={outil === 'bornes'} onChoisirBornes={choisirBornes}/>}
          </div>

          <div style={styleBoite} data-bloc-modelisation="1">
            <button className="gr-bascule" aria-expanded={modelOuvert} onClick={() => maj(() => ({ modelOuvert: !modelOuvert }))}>
              <span>Modélisation{id !== 'aucun' && nomModele ? ` : ${nomModele}` : ''}</span><span aria-hidden="true">{modelOuvert ? '▲' : '▼'}</span></button>
            {modelOuvert && <div className="gr-modelisation">
              <div className="gr-modeles" role="group" aria-label="Choix du modèle">
                {MODELES.map(([k, nom]) => <button key={k} onClick={() => maj(() => ({ modele: k }))} aria-pressed={id === k} style={stylePetitBouton(id === k, ORANGE)}>{nom}</button>)}
              </div>
              {id === 'aucun' && s.x.length > 0 && <div className="gr-note">Regardez d’abord le nuage de points : quelle forme dessinent-ils ? Puis choisissez un modèle, en vous appuyant sur la physique.</div>}
              {id !== 'aucun' && s.x.length > 0 && !m && <div className="gr-avert"><Pic n="warn"/> Impossible d’ajuster ce modèle : pas assez de points ({MIN_POINTS[id]} au minimum{plage.active ? ' dans la plage choisie' : ''}), ou ils ne permettent pas ce calcul (par exemple tous les x sont égaux).</div>}
              {id !== 'aucun' && <div className="gr-bornes">
                <div className="gr-titre-bloc">Bornes du modèle (plage de {cx.nom} utilisée pour l’ajustement)</div>
                <div className="gr-bornes-champs">
                  <label>de {cx.nom}{NBSP}={NBSP}<input inputMode="decimal" aria-label={`Borne inférieure de ${cx.nom}`} value={etat.bmin ?? ''} placeholder="début" onChange={ev => maj(() => ({ bmin: ev.target.value }))} className={`gr-in gr-in-cel${(etat.bmin ?? '') !== '' && !isFinite(bminV) ? ' gr-invalide' : ''}`}/></label>
                  <label>à {cx.nom}{NBSP}={NBSP}<input inputMode="decimal" aria-label={`Borne supérieure de ${cx.nom}`} value={etat.bmax ?? ''} placeholder="fin" onChange={ev => maj(() => ({ bmax: ev.target.value }))} className={`gr-in gr-in-cel${(etat.bmax ?? '') !== '' && !isFinite(bmaxV) ? ' gr-invalide' : ''}`}/></label>
                  {cx.unite && <span className="gr-note">{cx.unite}</span>}
                </div>
                <div className="gr-ligne-btn">
                  <button onClick={() => choisirBornes(null)} aria-pressed={outil === 'bornes' && cibleBornes === null} style={stylePetitBouton(outil === 'bornes' && cibleBornes === null, ORANGE)}><Pic n="hresize"/> Choisir sur le graphique</button>
                  <button onClick={() => { setAttenteBorne(null); maj(() => ({ bmin: '', bmax: '' })); }} style={stylePetitBouton(false, GRIS)}>Tous les points</button>
                </div>
                {outil === 'bornes' && cibleBornes === null && <div className="gr-lecture-outil" aria-live="polite">Cliquez sur le graphique pour la première borne, puis pour la seconde{attenteBorne != null ? ' (première borne posée)' : ''}.</div>}
                <div className="gr-note">{plage.active
                  ? `${sMod.x.length} point${sMod.x.length > 1 ? 's' : ''} sur ${s.x.length} servent au calcul du modèle ; les autres sont tracés en creux. Hors de la plage, le modèle est en pointillé (extrapolation).`
                  : 'Tous les points servent au calcul du modèle. Limitez la plage si la loi n’est vérifiée que sur une partie des mesures.'}</div>
              </div>}
              {m && <div className="gr-resultats">
                <div className="gr-modeles" role="group" aria-label="Affichage">
                  {[['resultat', 'Résultat'], ['ecarts', 'Écarts'], ['hypotheses', 'Hypothèses'], ['comparer', 'Comparer']].map(([k, nom]) =>
                    <button key={k} onClick={() => setOnglet(k)} aria-pressed={onglet === k} style={stylePetitBouton(onglet === k, '#1a7abf')}><AvecPicto texte={nom}/></button>)}
                </div>
                {onglet === 'resultat' && <>
                  <PanneauResultat id={id} modele={m} cx={cx} cy={cy}/>
                  {lineaire && <div className="gr-lecture">
                    <label htmlFor="gr-yech" className="gr-label">Lecture sur le modèle : valeur mesurée de {cy.nom}{cy.unite ? ` (${cy.unite})` : ''}</label>
                    <input id="gr-yech" inputMode="decimal" value={etat.yEch} onChange={ev => maj(() => ({ yEch: ev.target.value }))} placeholder="ex. 0,536" className="gr-in gr-in-cel"/>
                    {lec && <div className="gr-eq" data-lecture-resultat="1">{cx.nom}{NBSP}={NBSP}{ecrireAvecIncertitude(lec.x0, lec.u, cx.unite)}</div>}
                    {etat.yEch && !isFinite(yEch) && <div className="gr-avert"><Pic n="warn"/> Ce n’est pas un nombre.</div>}
                  </div>}
                </>}
                {onglet === 'ecarts' && <>
                  <div className="gr-titre-bloc">Écarts entre les mesures et le modèle</div>
                  <Residus s={s} r={s.x.map((v, i) => s.y[i] - m.f(v))} dedans={plage.dedans} sr={m.sr} cx={cx} cy={cy} logx={etat.logx}/></>}
                {onglet === 'hypotheses' && <BandeauHypotheses liste={hypotheses(id, sMod, m, { active: plage.active, total: s.x.length })}/>}
                {onglet === 'comparer' && <Comparaison s={sMod} cy={cy} courant={id} onChoisir={k => maj(() => ({ modele: k }))}/>}
              </div>}
              <div className="gr-sup" data-modeles-sup="1">
                <div className="gr-titre-bloc">Plusieurs modèles sur des plages différentes</div>
                {supCalc.length === 0 && <div className="gr-note">Pour modéliser des portions différentes de la courbe (par exemple les deux branches d’un titrage), ajoutez un modèle : chacun a sa propre plage de points, choisie sur le graphique.</div>}
                {supCalc.map((t, k) => {
                  const c = COULEURS_MODELES[k % COULEURS_MODELES.length], bmi = lireNombre(t.bmin), bma = lireNombre(t.bmax);
                  return <div key={k} className="gr-carte-modele" style={{ borderLeftColor: c }} data-modele-sup={k}>
                    <div className="gr-modeles" role="group" aria-label={`Modèle ${k + 2} : choix du modèle`}>
                      <strong style={{ color: c }}>Modèle {k + 2}</strong>
                      {MODELES.filter(([q]) => q !== 'aucun').map(([q, nom]) => <button key={q} onClick={() => majSup(k, { modele: q })} aria-pressed={t.modele === q} style={stylePetitBouton(t.modele === q, c)}>{nom}</button>)}
                    </div>
                    <div className="gr-bornes-champs">
                      <label>de {cx.nom}{NBSP}={NBSP}<input inputMode="decimal" aria-label={`Modèle ${k + 2} : borne inférieure de ${cx.nom}`} value={t.bmin ?? ''} placeholder="début" onChange={ev => majSup(k, { bmin: ev.target.value })} className={`gr-in gr-in-cel${(t.bmin ?? '') !== '' && !isFinite(bmi) ? ' gr-invalide' : ''}`}/></label>
                      <label>à {cx.nom}{NBSP}={NBSP}<input inputMode="decimal" aria-label={`Modèle ${k + 2} : borne supérieure de ${cx.nom}`} value={t.bmax ?? ''} placeholder="fin" onChange={ev => majSup(k, { bmax: ev.target.value })} className={`gr-in gr-in-cel${(t.bmax ?? '') !== '' && !isFinite(bma) ? ' gr-invalide' : ''}`}/></label>
                      {cx.unite && <span className="gr-note">{cx.unite}</span>}
                    </div>
                    <div className="gr-ligne-btn">
                      <button onClick={() => choisirBornes(k)} aria-pressed={outil === 'bornes' && cibleBornes === k} style={stylePetitBouton(outil === 'bornes' && cibleBornes === k, c)}><Pic n="hresize"/> Choisir sur le graphique</button>
                      <button onClick={() => { if (cibleBornes === k) setAttenteBorne(null); majSup(k, { bmin: '', bmax: '' }); }} style={stylePetitBouton(false, GRIS)}>Tous les points</button>
                      <button onClick={() => retirerModele(k)} style={stylePetitBouton(false, '#b91c1c')}><Pic n="trash"/> Retirer ce modèle</button>
                    </div>
                    {outil === 'bornes' && cibleBornes === k && <div className="gr-lecture-outil" aria-live="polite">Cliquez sur le graphique pour la première borne du modèle {k + 2}, puis pour la seconde{attenteBorne != null ? ' (première borne posée)' : ''}.</div>}
                    <div className="gr-note">{t.pl.sous.x.length} point{t.pl.sous.x.length > 1 ? 's' : ''} sur {s.x.length} servent à ce modèle.</div>
                    {t.m ? <PanneauResultat id={t.modele} modele={t.m} cx={cx} cy={cy} titre={`Résultat du modèle ${k + 2}`} couleur={c}/>
                      : <div className="gr-avert"><Pic n="warn"/> Impossible d’ajuster ce modèle : pas assez de points ({MIN_POINTS[t.modele]} au minimum) dans cette plage, ou ils ne permettent pas le calcul.</div>}
                  </div>;
                })}
                {supCalc.length < NB_MODELES_SUP && <div className="gr-ligne-btn"><button onClick={ajouterModele} style={stylePetitBouton(false, '#0891b2')}>+ Ajouter un modèle sur une autre plage</button></div>}
              </div>
              {eligibles.length >= 2 && <PanneauIntersection tous={tous} iA={iA} iB={iB} eligibles={eligibles} croisement={croisement} cx={cx} cy={cy} s={s}
                onChoix={(a, b) => maj(() => ({ iA: a, iB: b }))}/>}
            </div>}
          </div>
        </div>
      </div>}
      {!entete && <p className="gr-bas tb-pied">Vos données restent sur cet appareil : rien n’est envoyé sur Internet.</p>}
    </div>
  );
}

// Le grapheur rejoint le tableur : bandeau qui ouvre les données de ce document dans un NOUVEAU classeur (le document du grapheur est conservé)
function BandeauVersTableur({ etat, titre, connecte }) {
  const [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  const vide = !etat || !(etat.lignes || []).some(l => l.some(x => String(x ?? '').trim() !== ''));
  const convertir = async () => {
    setMsg(''); setOccupe(true);
    try {
      const cl = grapheurVersClasseur(etat);
      if (connecte) { const id = await API.creer(`${(titre || 'Mesures').slice(0, 60)} (tableur)`, cl, 'tableur'); allerOutil('tableur', typeof id === 'string' ? id : null); return; }
      let existe = false; try { existe = window.localStorage.getItem('tableur-outil-v1') !== null; } catch { /* rien */ }
      if (existe && !window.confirm('Le tableur contient déjà un travail sur cet appareil. Le remplacer par les données de ce grapheur ?')) { setOccupe(false); return; }
      window.localStorage.setItem('tableur-outil-v1', JSON.stringify(cl)); allerOutil('tableur', null);
    } catch { setMsg('La conversion a échoué : réessayez dans un instant.'); setOccupe(false); }
  };
  return <div className="gr-bandeau-tableur" role="note" data-vers-tableur="1">
    <span><Pic n="calc"/> <b>Le grapheur rejoint le tableur.</b> Courbes (chacune avec son abscisse si besoin), modèles, écarts, dérivées première et seconde, intégrale, lissages et barres d’incertitude s’y font maintenant, avec le graphique à côté du tableau.</span>
    {!vide && <button type="button" disabled={occupe} onClick={convertir}>{occupe ? 'Conversion…' : 'Ouvrir ces mesures dans le tableur'}</button>}
    {msg && <span className="gr-avert" role="alert">{msg}</span>}
  </div>;
}

// Fenêtre personnelle : état gardé dans le navigateur ; pour un élève connecté, copie automatique dans son compte (« Mon grapheur », visible de son professeur)
function GrapheurLocal({ eleve, onOuvrir }) {
  const [etat, setEtat] = useEtatPersistant(CLE_OUTIL, departDe(DEPART));
  const statut = useSauvegardePrincipal(etat, eleve);
  return <GrapheurCorps etat={etat} setEtat={setEtat} statutSauvegarde={texteEnregistrement(eleve, statut)} entete={<>
    <BandeauVersTableur etat={etat} connecte={false}/>
    {eleve && <BarreEspaces etatCourant={etat} courant={null} onOuvrir={onOuvrir}/>}
  </>}/>;
}
// Fenêtre partagée : état gardé sur le serveur, modifié à plusieurs
function GrapheurPartage({ id, onOuvrir }) {
  const { etat, setEtat, meta, statut } = useEspacePartage(id);
  useEffect(() => { if (statut === 'inaccessible') onOuvrir(null); }, [statut, onOuvrir]);   // document supprimé ou accès retiré : on rouvre le dernier document disponible
  const barre = <>{etat && !(meta && (meta.devoir || meta.cours || meta.lecture_seule)) && <BandeauVersTableur etat={etat} titre={meta && meta.titre} connecte/>}<BarreEspaces etatCourant={etat} etatVide={departDe(DEPART)} courant={id} meta={meta} statut={statut} onOuvrir={onOuvrir}/></>;
  if (!etat) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-vide">{statut === 'chargement' ? 'Ouverture du grapheur…' : 'Ce grapheur n’est pas disponible.'}</div></div>;
  return <CompteRenduProvider meta={meta} sourceId={id} outil="grapheur"><CadreDevoir meta={meta} statut={statut} outil="grapheur"><GrapheurCorps etat={etat} setEtat={setEtat} entete={barre}/></CadreDevoir></CompteRenduProvider>;
}
export function SimulationGrapheur() {
  const session = useSession(), eleve = estEleve(session), prof = estProf(session), connecte = eleve || prof;
  const [demande] = useState(() => lireOuverture());   // document demandé depuis « Mes documents » (sinon null : on rouvre le dernier utilisé)
  useEffect(() => { effacerOuverture(); }, []);
  const { id, ouvrir, indispo } = useDocumentCourant('grapheur', connecte, demande, CLE_OUTIL, () => departDe(DEPART));
  if (connecte && !indispo) return id ? <GrapheurPartage key={id} id={id} onOuvrir={ouvrir}/> : <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Ouverture de votre document…</div></div>;
  return <GrapheurLocal eleve={eleve} onOuvrir={ouvrir}/>;
}
