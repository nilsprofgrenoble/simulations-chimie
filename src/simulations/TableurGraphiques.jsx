// ════════════════════════════════════════════════════════════════════════════
//  TABLEUR — GRAPHIQUES POSÉS SUR LA FEUILLE ET LEUR ÉDITEUR (dans l'esprit de Google Sheets)
//  • ObjetGraphique : le graphique sur la feuille (déplacer, redimensionner, supprimer, modifier).
//  • EditeurGraphique : panneau latéral « Configurer / Personnaliser / Modéliser ».
//    « Modéliser » reprend les outils du grapheur : modèles sur une partie des points, incertitudes-types,
//    écarts, hypothèses, intersection de deux droites (dosage conductimétrique).
//  Données et calculs : tableurGraphiques.js (testé). Dessin : Graphique du grapheur (mêmes conventions).
// ════════════════════════════════════════════════════════════════════════════
import { useCompteRendu } from "./compteRenduContexte";
import { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { Graphique, PanneauResultat, PanneauIntersection, HypothesesModele, Residus } from './Grapheur';
import { MODELES_GRAPHIQUE, SERIES_MAX, MODELES_PAR_SERIE, lirePlage } from './tableurGraphiques';
import { ecrire, ecrireAvecIncertitude, lireNombre } from './grapheurModele';
import { FONCTIONS_COLONNE } from './grapheurCalculs';
import { analyserModele } from './modeleLibre';
import { construireTangentes, indexProche, ecartPenteB } from '../methodeTangentes.js';
import { Pic } from '../Pictos';

const nomAxe = c => (c.unite ? `${c.nom} (${c.unite})` : c.nom);
const SYMBOLES = ['●', '■', '◆', '▲'];
const NOM_MODELE = Object.fromEntries(MODELES_GRAPHIQUE);
export const LARGEUR_MIN_G = 240, HAUTEUR_MIN_G = 180;

// Réglages d'échelle du graphique (g.ech : textes saisis par l'élève) → nombres pour le Graphique ; null si tout est automatique
function echellesDe(g) {
  const e = g.ech; if (!e) return null;
  const lire = a => { const o = e[a] || {}, q = { min: lireNombre(o.min), max: lireNombre(o.max), pas: lireNombre(o.pas), sous: Number(e.sous) || 0 }; return q; };
  const r = { x: lire('x'), y: lire('y'), y2: lire('y2') };
  return [r.x, r.y, r.y2].some(q => Number.isFinite(q.min) || Number.isFinite(q.max) || q.pas > 0 || q.sous >= 2) ? r : null;
}
// Courbes au format du Graphique du grapheur. Les points marqués « aberrants » forment une courbe à part (croix, sans ligne, hors légende).
function courbesDe(g, calc) {
  const visibles = calc.series.filter(sr => sr.cy && sr.s.x.length && !(g.s[sr.k] || {}).cache);   // série masquée (œil) : gardée, pas tracée
  const sous = (s, garder) => { const p = a => (a || []).filter((_, i) => garder(i)); return { x: p(s.x), y: p(s.y), u: p(s.u), lig: p(s.lig) }; };
  const base = visibles.map((sr, i) => ({
    key: `s${sr.k}`, kSerie: sr.k, s: sr.exclus.some(Boolean) ? sous(sr.s, j => !sr.exclus[j]) : sr.s, c: { nom: sr.cy.nom, unite: sr.cy.unite }, cx: { nom: sr.cx.nom, unite: sr.cx.unite },   // chaque courbe a son abscisse (commune, ou propre à la série)
    couleur: sr.couleur, forme: sr.k % 4, mode: (g.s[sr.k] || {}).type || g.type || 'nuage', pts: g.pts !== false, axe: sr.axe, principale: i === 0,   // tracé : celui de la série, sinon celui du graphique
    mods: sr.axe === 'd' ? sr.modeles.filter(t => t.m).map(t => ({ m: t.m, lo: t.pl.lo, hi: t.pl.hi, active: t.pl.active })) : [],
  }));
  const ecartes = visibles.filter(sr => sr.exclus.some(Boolean)).map(sr => ({
    key: `x${sr.k}`, kSerie: sr.k, exclus: true, s: sous(sr.s, j => sr.exclus[j]), c: { nom: `${sr.cy.nom} (points écartés)`, unite: sr.cy.unite }, cx: { nom: sr.cx.nom, unite: sr.cx.unite },
    couleur: sr.couleur, forme: 'x', mode: 'nuage', pts: true, axe: sr.axe, principale: false, mods: [],
  }));
  return [...base, ...ecartes];
}
// Modèles des séries de l'axe de gauche : chacun dans sa couleur (ceux de l'axe de droite suivent la couleur de leur série)
const modelesGauche = calc => calc.series.filter(sr => sr.cy && sr.axe !== 'd').flatMap(sr => sr.modeles).filter(t => t.m).map(t => ({ m: t.m, lo: t.pl.lo, hi: t.pl.hi, active: t.pl.active, couleur: t.couleur }));
// Paramètres d'un modèle, en court (légende sous le graphique)
function resumeModele(id, m) {
  const e = v => ecrire(v, 3);
  if (id === 'libre') return (m.params || []).map(q => `${q.nom} = ${e(q.val)}`).join(' ; ');
  if (id === 'proportionnel') return `k = ${e(m.a)}`;
  if (id === 'affine') return `a = ${e(m.a)} ; b = ${e(m.b)}${isFinite(m.r2) ? ` ; R² = ${ecrire(m.r2, 4)}` : ''}`;
  if (id === 'parabole') return `a = ${e(m.p[0])} ; b = ${e(m.p[1])} ; c = ${e(m.p[2])}`;
  if (id === 'exponentielle') return `A = ${e(m.A)} ; k = ${e(m.k)}`;
  return `y₀ = ${e(m.y0)} ; A = ${e(m.A)} ; k = ${e(m.k)}`;
}
// eslint-disable-next-line react-refresh/only-export-components
export function lignesResultats(g, calc) {
  if (g.res === false) return [];
  const L = [];
  calc.series.forEach(sr => sr.modeles.forEach(t => { if (t.m) L.push({ couleur: sr.axe === 'd' ? sr.couleur : t.couleur, texte: `${sr.cy ? sr.cy.nom : ''} — ${NOM_MODELE[t.id] || t.id} : ${resumeModele(t.id, t.m)}` }); }));
  const it = calc.inter;
  if (it && !it.parallele && isFinite(it.x)) L.push({ couleur: '#0f172a', texte: `Intersection : ${calc.cx.nom}* = ${ecrireAvecIncertitude(it.x, it.ux, calc.cx.unite)}`, fort: true });
  return L;
}

// ── Le graphique sur la feuille ─────────────────────────────────────────────────────────────
// Allure de chaque modèle (comme dans LatisPro) : petite courbe dessinée sur le bouton
const ALLURES = {
  proportionnel: 'M4 26 L40 4', affine: 'M4 20 L40 4', parabole: 'M4 6 Q22 44 40 6', exponentielle: 'M4 4 C12 20 22 25 40 26',
  'exponentielle-asymptote': 'M4 26 C10 8 20 6 40 5',
};
function Vignette({ id }) {
  return <svg width="44" height="30" viewBox="0 0 44 30" aria-hidden="true" className="tb-vignette">
    <path d="M2 28 H42 M2 28 V2" stroke="#94a3b8" strokeWidth="1.2" fill="none"/>
    {ALLURES[id] ? <path d={ALLURES[id]} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round"/> : <text x="22" y="20" textAnchor="middle" fontSize="13" fontStyle="italic" fill="currentColor">f(x)</text>}
  </svg>;
}
// Modèle écrit à la main : l'expression, puis des valeurs de départ (facultatives) pour chaque paramètre
function ModeleLibreChamps({ m, sr, maj }) {
  let noms = [];
  try { noms = m.expr ? analyserModele(m.expr).noms : []; } catch { noms = []; }
  return <div className="tb-ge-libre" data-modele-libre>
    <label className="tb-ge-plage"><b>{sr.cy.nom} =</b> <input className="gr-in" value={m.expr || ''} onChange={e => maj({ expr: e.target.value.slice(0, 120) })} placeholder="ex. a*exp(-k*x)+b" aria-label="Expression du modèle" spellCheck={false} style={{ flex: '1 1 12em' }}/></label>
    <span className="gr-note">Écrivez x pour {sr.cx.nom}. Opérations + − * / ^ ; fonctions exp, ln, log, sqrt, sin, cos ; paramètres à ajuster : des lettres (a, b, k, tau…).</span>
    {noms.length > 0 && <span className="tb-ge-plage gr-note">Valeurs de départ (facultatif) :
      {noms.map(nm => <label key={nm}>{nm} ≈ <input className="gr-in tb-ge-borne" value={(m.dep || {})[nm] || ''} onChange={e => maj({ dep: { ...(m.dep || {}), [nm]: e.target.value } })} placeholder="auto" aria-label={`Valeur de départ de ${nm}`}/></label>)}</span>}
  </div>;
}
// Deux traits verticaux à faire glisser (début et fin de la plage de points d'un modèle), comme dans Regressi.
// La valeur suit l'échelle du graphique (linéaire ou logarithmique) ; elle n'est enregistrée qu'au lâcher.
function Poignees({ p, ech, zoneRef }) {
  const [glisse, setGlisse] = useState(null);   // { cote: 'lo' | 'hi', v }
  const versT = v => (ech.log ? (Math.log10(v) - Math.log10(ech.x0)) / (Math.log10(ech.x1) - Math.log10(ech.x0)) : (v - ech.x0) / (ech.x1 - ech.x0));
  const deT = t => (ech.log ? 10 ** (Math.log10(ech.x0) + t * (Math.log10(ech.x1) - Math.log10(ech.x0))) : ech.x0 + t * (ech.x1 - ech.x0));
  const pct = v => { const t = Math.min(1, Math.max(0, versT(v))); return 100 * (ech.ml + t * (ech.mr - ech.ml)); };
  const lo = glisse && glisse.cote === 'lo' ? glisse.v : p.lo, hi = glisse && glisse.cote === 'hi' ? glisse.v : p.hi;
  if (!isFinite(lo) || !isFinite(hi) || !(ech.x1 > ech.x0)) return null;
  const valeur = ev => { const r = zoneRef.current.getBoundingClientRect(), f = (ev.clientX - r.left) / r.width; return deT(Math.min(1, Math.max(0, (f - ech.ml) / (ech.mr - ech.ml)))); };
  const prendre = cote => ev => { ev.preventDefault(); ev.stopPropagation(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* rien */ } setGlisse({ cote, v: cote === 'lo' ? p.lo : p.hi }); };
  const bouger = ev => { if (glisse) { ev.stopPropagation(); setGlisse(q => ({ ...q, v: valeur(ev) })); } };
  const lacher = ev => { if (!glisse) return; ev.stopPropagation(); const a = glisse.cote === 'lo' ? glisse.v : p.lo, b = glisse.cote === 'hi' ? glisse.v : p.hi; setGlisse(null); p.onChange(Math.min(a, b), Math.max(a, b)); };
  const trait = (cote, v) => <div key={cote} className={'tb-borne' + (glisse && glisse.cote === cote ? ' tb-borne-active' : '')} style={{ left: `${pct(v)}%`, '--c': p.couleur }}
    onPointerDown={prendre(cote)} onPointerMove={bouger} onPointerUp={lacher} onPointerCancel={lacher} role="slider" aria-label={cote === 'lo' ? 'Début de la plage du modèle' : 'Fin de la plage du modèle'}
    aria-valuenow={v} tabIndex={0} title="Glisser pour choisir les points du modèle"><span>{ecrire(v, 3)}</span></div>;
  return <div className="tb-bornes-glisse" aria-label="Plage de points du modèle">
    {glisse && <div className="tb-borne-bande" style={{ left: `${pct(Math.min(lo, hi))}%`, width: `${Math.abs(pct(hi) - pct(lo))}%`, '--c': p.couleur }}/>}
    {trait('lo', lo)}{trait('hi', hi)}
  </div>;
}

// integre : graphique affiché dans la vue d'analyse (à côté du tableau), à la taille du panneau, sans déplacement ni poignées
// poignees : { lo, hi, couleur, onChange(lo, hi) } — bornes d'un modèle à faire glisser sur le graphique (remplacent les deux clics)
export function ObjetGraphique({ g, calc, z, gid, choisi, edite, bornes, poignees, onChoisir, onGeo, onModifier, onAction, onPoser, onPoint, onExclure, onEffacer, integre = false, largeur, hauteur }) {
  const zoneRef = useRef(null), [ech, setEch] = useState(null), clicBornes = bornes && !poignees;
  // échelle horizontale du dessin (lue sur le graphique tracé) : sert à placer les poignées des bornes
  useLayoutEffect(() => {   // eslint-disable-line react-hooks/exhaustive-deps -- relu à chaque rendu, ne met à jour que si l’échelle change
    const sv = zoneRef.current && zoneRef.current.querySelector('svg[data-echelle]'), v = sv ? sv.getAttribute('data-echelle') : null;
    if (v !== (ech ? ech.brut : null)) { const [ml, mr, x0, x1, lg] = (v || '').split(',').map(Number); setEch(v ? { brut: v, ml, mr, x0, x1, log: lg === 1 } : null); }   // eslint-disable-line react-hooks/set-state-in-effect
  });
  const cr = useCompteRendu();
  const [geo, setGeo] = useState(null);   // position / taille pendant un glissement (enregistrée au lâcher)
  const glis = useRef(null);
  const [rt, setRt] = useState(false), [survol, setSurvol] = useState(null), [fixe, setFixe] = useState(null);   // réticule : lecture d'un point (survol à la souris, clic pour le garder)
  const [ptSel, setPtSel] = useState(null);   // point de mesure touché : { k (série), lig (ligne de la feuille), x, y } — vue « à côté du tableau »
  const [tg, setTg] = useState(false);   // méthode des tangentes : outil ouvert ou non (la construction elle-même est enregistrée dans le graphique : g.tg = { c: clé de la série, xa, xb })
  const x = integre ? 0 : geo ? geo.x : g.x, y = integre ? 0 : geo ? geo.y : g.y, w = integre ? largeur : geo ? geo.w : g.w, h = integre ? hauteur : geo ? geo.h : g.h;
  const courbes = calc.vide ? [] : courbesDe(g, calc);
  const legende = courbes.filter(c => !c.exclus).length > 1;
  const kT = g.tg ? courbes.findIndex(c => c.key === g.tg.c) : -1, cT = kT >= 0 ? courbes[kT] : null;
  const rtg0 = cT && !g.logx && !g.logy ? construireTangentes(cT.s.x, cT.s.y, g.tg) : null, rtg = rtg0 ? { ...rtg0, k: kT } : null, ecB = ecartPenteB(rtg);
  const cxT = cT ? cT.cx : calc.cx, nomX = cxT ? cxT.nom : 'x', uniteX = cxT && cxT.unite ? ' ' + cxT.unite : '';
  const nomSerieT = cT ? cT.c.nom : '';
  const lignesTg = g.logx || g.logy ? (tg ? [{ couleur: '#b45309', texte: 'Méthode des tangentes : décochez l’échelle logarithmique.' }] : [])
    : !rtg ? (tg ? [{ couleur: '#7c3aed', texte: 'Méthode des tangentes : touchez un point de la courbe, d’un côté du saut.' }] : [])
    : !rtg.B ? (tg ? [{ couleur: '#7c3aed', texte: 'Touchez maintenant un point de l’autre côté du saut (2e tangente parallèle).' }] : [])
    : [rtg.eq ? { couleur: '#166534', fort: true, texte: `Équivalence (tangentes${courbes.length > 1 ? ', ' + nomSerieT : ''}) : ${nomX}éq = ${ecrire(rtg.eq.x, 4)}${uniteX}` } : { couleur: '#b45309', texte: 'La droite verte ne coupe pas la courbe : choisissez deux points de part et d’autre du saut.' },
      ...(tg && ecB != null && ecB > 0.35 ? [{ couleur: '#b45309', texte: '⚠ La 2e tangente ne touche pas la courbe : touchez un autre point de ce côté.' }] : [])];
  const ptLu = rt ? (survol || fixe) : null;
  const lignesRt = ptLu ? [{ couleur: '#334155', fort: true, texte: `Point lu : ${nomX} = ${ecrire(ptLu.x, 4)}${uniteX}, ${ptLu.nom || 'y'} = ${ecrire(ptLu.y, 4)}${ptLu.unite ? ' ' + ptLu.unite : ''}` }]
    : rt ? [{ couleur: '#334155', texte: 'Réticule : passez la souris (ou touchez) sur la courbe ; un clic garde le point.' }] : [];
  const res = [...lignesResultats(g, calc), ...lignesTg, ...lignesRt];
  const hTitre = g.titre ? 26 : 0, hLeg = legende ? 20 : 0, hRes = res.length ? res.length * 16 + 6 : 0;
  const hSvg = Math.max(110, h - 2 - hTitre - hLeg - hRes - (integre ? 38 : 0)), wSvg = Math.max(160, w - 2);
  const debut = (ev, mode) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    ev.stopPropagation();
    if (integre) return;   // vue d'analyse : ni déplacement ni redimensionnement
    if (ev.pointerType === 'touch' && !choisi) { onChoisir(); return; }   // au doigt : le 1er appui sélectionne seulement (le défilement de la page reste possible)
    if ((bornes || tg || rt) && mode === 'deplacer' && ev.target.closest && ev.target.closest('svg')) return;   // choix des bornes : le clic va au graphique
    onChoisir();
    glis.current = { mode, x0: ev.clientX, y0: ev.clientY, g0: { x: g.x, y: g.y, w: g.w, h: g.h }, bouge: false };
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* rien */ }
  };
  const bouger = ev => {
    const q = glis.current; if (!q) return;
    const dx = (ev.clientX - q.x0) / (z || 1), dy = (ev.clientY - q.y0) / (z || 1);
    if (!q.bouge && Math.hypot(dx, dy) < 3) return;
    q.bouge = true;
    setGeo(q.mode === 'deplacer' ? { ...q.g0, x: Math.max(0, Math.round(q.g0.x + dx)), y: Math.max(0, Math.round(q.g0.y + dy)) }
      : { ...q.g0, w: Math.max(LARGEUR_MIN_G, Math.round(q.g0.w + (q.mode !== 'h' ? dx : 0))), h: Math.max(HAUTEUR_MIN_G, Math.round(q.g0.h + (q.mode !== 'l' ? dy : 0))) });
  };
  const fin = () => { const q = glis.current; glis.current = null; if (q && q.bouge && geo) onGeo(geo); setGeo(null); };
  const clavier = ev => {
    if (ev.ctrlKey || ev.metaKey) return;   // Ctrl+Z, Ctrl+Y… : gérés par le tableur
    ev.stopPropagation();
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); onAction('supprimer'); }
    else if (ev.key === 'Enter') { ev.preventDefault(); onModifier(); }
    else if (ev.key.startsWith('Arrow')) {
      ev.preventDefault();
      const p = ev.shiftKey ? 20 : 4, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[ev.key];
      onGeo({ x: Math.max(0, g.x + d[0]), y: Math.max(0, g.y + d[1]), w: g.w, h: g.h });
    }
  };
  return (
    <div className={'tb-graph' + (choisi ? ' tb-graph-choisi' : '') + (bornes ? ' tb-graph-bornes' : '') + (integre ? ' tb-graph-integre' : '')} data-tb-graphique={g.id} tabIndex={0} role="group"
      aria-label={`Graphique${g.titre ? ' « ' + g.titre + ' »' : ''} : Entrée pour le modifier, Suppr pour le supprimer, flèches pour le déplacer`}
      style={{ left: x, top: y, width: w, height: h }}
      onPointerDown={ev => debut(ev, 'deplacer')} onPointerMove={bouger} onPointerUp={fin} onPointerCancel={fin}
      onMouseDown={ev => ev.stopPropagation()} onDoubleClick={ev => { ev.stopPropagation(); onModifier(); }} onKeyDown={clavier}
      onCopy={ev => ev.stopPropagation()} onPaste={ev => ev.stopPropagation()} onCut={ev => ev.stopPropagation()}>
      {g.titre && <div className="tb-graph-titre">{g.titre}</div>}
      {legende && <div className="tb-graph-legende">{courbes.filter(c => !c.exclus).map(c => <span key={c.key} style={{ color: c.couleur }}>{SYMBOLES[c.forme]} <span>{nomAxe(c.c)}{c.axe === 'd' ? ' (axe de droite)' : ''}</span></span>)}</div>}
      {calc.vide ? <div className="tb-graph-vide" style={{ height: hSvg }}>{edite ? 'Choisissez les données dans l’éditeur, à droite : la plage de l’axe horizontal (X) et au moins une série.' : 'Graphique sans données : double-cliquez pour choisir les colonnes.'}</div>
        : <div className="tb-graph-zone" ref={zoneRef}><Graphique gid={gid} courbes={courbes} modele={null} bornes={null} supModeles={modelesGauche(calc)}
          inter={calc.inter && !calc.inter.parallele && isFinite(calc.inter.x) ? { x: calc.inter.x, y: calc.inter.y, texte: `${calc.cx.nom}* = ${ecrire(calc.inter.x, 4)}` } : null}
          logx={!!g.logx} logy={!!g.logy} xVals={courbes.flatMap(c => c.s.x)} outil={clicBornes ? 'bornes' : tg ? 'tangentes' : rt ? 'reticule' : integre && onPoint ? 'points' : null} aimant={rt && !tg} tgs={rtg} survol={ptLu ? { ...ptLu, graphe: gid } : null}
          onPoser={pt => { if (tg && !clicBornes) { if (pt.ck != null && pt.ci != null && courbes[pt.ck]) { const c = courbes[pt.ck], xp = c.s.x[pt.ci], b = g.tg && g.tg.c === c.key ? g.tg : null;
              onGeo({ tg: b && b.xa != null ? (indexProche(c.s.x, b.xa) !== pt.ci ? { ...b, xb: xp } : b) : { c: c.key, xa: xp, xb: null } }); } } else if (rt) setFixe({ x: pt.x, y: pt.y, nom: pt.nom, unite: pt.unite });
            else if (!clicBornes && integre && onPoint) {   // clic sur un point de mesure : sa cellule est sélectionnée dans le tableau
              const c = courbes[pt.ck];
              if (c && pt.dpt != null && pt.dpt < 14) { const lig = c.s.lig[pt.ci]; setPtSel({ k: c.kSerie, lig, x: c.s.x[pt.ci], y: c.s.y[pt.ci] }); onPoint(c.kSerie, lig); } else setPtSel(null);
            } else onPoser && onPoser(pt.x); }} onSurvol={p => setSurvol(p ? { x: p.x, y: p.y, nom: p.nom, unite: p.unite } : null)} largeur={wSvg} hauteur={hSvg}
          titreX={g.tx || ''} titreY={g.ty || ''} echelles={echellesDe(g)} onAxe={nom => { onModifier(); setTimeout(() => window.dispatchEvent(new CustomEvent('tableur-axe', { detail: { gid: g.id, axe: nom } })), 0); }} classe={'tb-graph-svg' + (integre && onPoint && !clicBornes && !tg && !rt ? ' tb-graph-svg-points' : '')}/>
          {poignees && ech && <Poignees p={poignees} ech={ech} zoneRef={zoneRef}/>}</div>}
      {ptSel && calc.series[ptSel.k] && calc.series[ptSel.k].cy && (() => {
        const sr = calc.series[ptSel.k], ex = (g.s[ptSel.k].ex || []).includes(ptSel.lig);
        return <div className="tb-graph-point" role="status" data-point-choisi={`${ptSel.k}:${ptSel.lig}`} onPointerDown={ev => ev.stopPropagation()}>
          <span><b>Ligne {ptSel.lig + 1}</b> · {sr.cx.nom} = {ecrire(ptSel.x, 4)}{sr.cx.unite ? ' ' + sr.cx.unite : ''} ; {sr.cy.nom} = {ecrire(ptSel.y, 4)}{sr.cy.unite ? ' ' + sr.cy.unite : ''}{ex ? ' · point écarté' : ''}</span>
          <button type="button" onClick={() => { onExclure(ptSel.k, ptSel.lig, !ex); setPtSel(null); }} title={ex ? 'Le point compte de nouveau dans les modèles' : 'Le point reste dans le tableau et sur le graphique (croix), mais n’est plus utilisé par les modèles'}>{ex ? 'Rétablir ce point' : 'Écarter ce point (aberrant)'}</button>
          <button type="button" onClick={() => { onEffacer(ptSel.k, ptSel.lig); setPtSel(null); }} title="Efface la valeur dans le tableau (Ctrl+Z pour annuler)">Effacer la valeur</button>
          <button type="button" className="tb-graph-point-x" onClick={() => setPtSel(null)} aria-label="Fermer"><Pic n="x"/></button>
        </div>; })()}
      {res.length > 0 && <div className="tb-graph-res">{res.map((r, k) => <div key={k} style={{ color: r.couleur, fontWeight: r.fort ? 700 : 400 }}>{r.texte}</div>)}</div>}
      {choisi && <>
        <div className="tb-graph-outils" onPointerDown={ev => ev.stopPropagation()}>
          <button type="button" onClick={onModifier} title="Modifier le graphique (données, apparence, modélisation)" aria-label="Modifier le graphique"><Pic n="pencil"/> Modifier</button>
          <button type="button" className={rt ? 'tb-actif' : ''} aria-pressed={rt} data-reticule-graphique onClick={() => { setRt(r => !r); setTg(false); setFixe(null); setSurvol(null); }} title="Réticule : lire les coordonnées d’un point de la courbe (par exemple le maximum de la dérivée)" aria-label="Réticule"><Pic n="target"/></button>
          <button type="button" className={tg ? 'tb-actif' : ''} aria-pressed={tg} data-tangentes-graphique onClick={() => { setTg(t => !t); setRt(false); }} title="Méthode des tangentes (équivalence d’un titrage pH-métrique) : touchez deux points de part et d’autre du saut" aria-label="Méthode des tangentes">⟋⟋</button>
          {g.tg && <button type="button" data-tangentes-effacer onClick={() => onGeo({ tg: null })} title="Effacer la construction des tangentes" aria-label="Effacer les tangentes">↺</button>}
          <button type="button" onClick={() => onAction('rapport')} title={cr ? 'Ajouter ce graphique à mon compte rendu' : 'Ouvrir l’outil Texte et y placer ce graphique'} aria-label={cr ? 'Ajouter au compte rendu' : 'Au compte rendu'} data-cr-graphique><Pic n={cr ? 'plus' : 'file'}/></button>
          <button type="button" onClick={() => onAction('imprimer')} title="Imprimer ce graphique seul (ou l’enregistrer en PDF)" aria-label="Imprimer ce graphique"><Pic n="printer"/></button>
          <button type="button" onClick={() => onAction('supprimer')} title="Supprimer le graphique (Suppr)" aria-label="Supprimer le graphique"><Pic n="trash"/></button>
        </div>
        {!integre && <>
          <span className="tb-graph-poignee tb-graph-p-l" onPointerDown={ev => debut(ev, 'l')} aria-hidden="true"/>
          <span className="tb-graph-poignee tb-graph-p-h" onPointerDown={ev => debut(ev, 'h')} aria-hidden="true"/>
          <span className="tb-graph-poignee tb-graph-p-lh" onPointerDown={ev => debut(ev, 'lh')} aria-hidden="true"/>
        </>}
      </>}
    </div>
  );
}

// ── L'éditeur (panneau latéral) ────────────────────────────────────────────────────────────
// Plage d'un axe : menu déroulant des colonnes de la feuille (par leur titre), puis la plage elle-même, modifiable ou à sélectionner dans le tableau
function ChampPlage({ valeur, onChange, onChoisir, actif, label, colonnes, vide = 'choisir une colonne…' }) {
  const ok = !valeur || !!lirePlage(valeur), connue = (colonnes || []).some(c => c.plage === valeur);
  return <span className="tb-ge-plage">
    {colonnes && colonnes.length > 0 && <select className="gr-select tb-ge-col" value={connue ? valeur : ''} onChange={e => e.target.value && onChange(e.target.value)} aria-label={`${label} : colonne`} title="Choisir la grandeur par le titre de sa colonne">
      {!connue && <option value="">{valeur ? `plage ${valeur}` : vide}</option>}
      {colonnes.map(c => <option key={c.plage} value={c.plage}>{c.nom}</option>)}
    </select>}
    <input className={'gr-in tb-ge-plage-in' + (ok ? '' : ' tb-ge-faux')} value={valeur || ''} onChange={e => onChange(e.target.value.toUpperCase())} aria-label={label} placeholder="ex. A1:A12" spellCheck={false} title="Plage de cellules (modifiable)"/>
    <button type="button" className={'tb-ge-choisir' + (actif ? ' tb-actif' : '')} onClick={onChoisir} title="Puis sélectionner les cellules dans le tableau (cliqué-glissé)" aria-label={`${label} : sélectionner dans le tableau`}><Pic n="table"/> {actif ? 'Sélection en cours…' : 'Dans le tableau'}</button>
  </span>;
}

export function EditeurGraphique({ g, calc, colonnes, maj, choix, setChoix, bornesCible, setBornesCible, onAction }) {
  const cr = useCompteRendu();
  const [onglet, setOnglet] = useState('configurer'), [menuCR, setMenuCR] = useState(false);
  // double-clic sur un axe du graphique : on ouvre « Titres et axes » sur les réglages de cet axe
  useEffect(() => {
    const ecoute = ev => { if (ev.detail && ev.detail.gid === g.id) { setOnglet('personnaliser'); setTimeout(() => { const el = document.querySelector(`[data-echelle-axe="${ev.detail.axe}"] input`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } }, 60); } };
    window.addEventListener('tableur-axe', ecoute); return () => window.removeEventListener('tableur-axe', ecoute);
  }, [g.id]);
  const majEch = (a, cle, v) => maj(e => ({ ech: { ...(e.ech || {}), [a]: { ...((e.ech || {})[a] || {}), [cle]: v } } }));
  const majSerie = (k, p) => maj(e => ({ s: e.s.map((x, j) => (j === k ? { ...x, ...p } : x)) }));
  const majModele = (k, j, p) => maj(e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ms: (x.ms || []).map((m, b) => (b === j ? { ...m, ...p } : m)) } : x)) }));
  const nbModeles = calc.series.reduce((n, sr) => n + sr.modeles.filter(t => t.m).length, 0);
  const nomSerie = sr => (sr.cy ? nomAxe(sr.cy) : 'série sans données');
  const tousI = calc.tous.map(t => ({ ...t, nom: `${calc.series[t.k].cy ? calc.series[t.k].cy.nom : 'série ' + (t.k + 1)} — modèle ${t.j + 1}` }));
  const iA = tousI.findIndex(t => t.cle === calc.iA), iB = tousI.findIndex(t => t.cle === calc.iB);
  const eligiblesI = calc.eligibles.map(c => tousI.findIndex(t => t.cle === c));
  return (
    <div className="tb-ge" data-editeur-graphique="1">
      <strong className="tb-ge-titre"><Pic n="chartup"/> Éditeur de graphique</strong>
      <div className="tb-ge-onglets" role="tablist">
        {[['configurer', '1 · Données'], ['personnaliser', '2 · Titres et axes'], ['modeliser', `3 · Modèle${nbModeles ? ` (${nbModeles})` : ''}`]].map(([k, t]) =>
          <button key={k} type="button" role="tab" aria-selected={onglet === k} className={onglet === k ? 'tb-ge-on' : ''} onClick={() => setOnglet(k)}>{t}</button>)}
      </div>
      {choix && <p className="tb-tracer-guide" role="status"><Pic n="arrow"/> Dans le tableau, sélectionnez par <b>cliqué-glissé</b> {choix === 'x' ? 'la colonne de l’axe horizontal (X)' : String(choix).startsWith('x:') ? 'la colonne d’abscisse de cette courbe' : choix === 'nouvelle' ? 'une ou plusieurs colonnes à ajouter' : choix === 'u' ? 'la colonne des incertitudes' : 'la colonne de cette série'}{g.ent ? <>, <b>en-tête compris</b></> : ''}.
        <button type="button" onClick={() => setChoix(null)}>Annuler</button></p>}

      {onglet === 'configurer' && <div className="tb-ge-corps">
        {!calc.vide && calc.cx && <p className="tb-ge-resume" data-resume="1">Ce graphique montre <b>{calc.series.filter(c => c.cy && !c.propre).map(c => nomAxe(c.cy)).join(' et ') || '…'}</b> en fonction de <b>{nomAxe(calc.cx)}</b>
          {calc.series.filter(c => c.cy && c.propre).map(c => <span key={c.k}>, et <b>{nomAxe(c.cy)}</b> en fonction de <b>{nomAxe(c.cx)}</b></span>)}.</p>}
        {calc.vide && <p className="gr-avert">Commencez par choisir vos données : cliquez sur « Choisir dans le tableau », puis sélectionnez une colonne.</p>}
        <div className="tb-ge-champ" data-relier="1"><span><b>Relier les points ?</b> <span className="gr-note">· aspect du tracé de toutes les courbes (chaque courbe peut avoir le sien, plus bas)</span></span>
          <span className="tb-ge-seg" role="group" aria-label="Type de graphique">
            {[['nuage', 'Points seuls'], ['segments', 'Segments'], ['lissee', 'Courbe lissée'], ['histogramme', 'Colonnes']].map(([k, t]) =>
              <button key={k} type="button" aria-pressed={(g.type || 'nuage') === k} className={(g.type || 'nuage') === k ? 'tb-actif' : ''} onClick={() => maj({ type: k })}>{t}</button>)}
          </span></div>
        <div className="tb-ge-champ"><span><b>Axe horizontal (abscisse)</b> <span className="gr-note">· la grandeur que l’on fait varier (temps, volume versé…)</span></span>
          <ChampPlage valeur={g.px} colonnes={g.ent ? colonnes : null} label="Plage de l’axe X" actif={choix === 'x'} onChoisir={() => setChoix(choix === 'x' ? null : 'x')}
            onChange={v => maj(e => ({ px: v, s: (e.s || []).map(x => (x.px ? x : { ...x, ms: (x.ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) })), inter: undefined }))}/></div>
        <div className="tb-ge-champ"><span><b>Axe vertical (ordonnée)</b> <span className="gr-note">· la ou les grandeurs mesurées</span></span>
          {(g.s || []).map((sr, k) => { const c = calc.series[k]; return <div key={k} className="tb-ge-serie" data-serie={k}>
            <span className="tb-ge-pastille" style={{ color: c.couleur }} aria-hidden="true">{SYMBOLES[k % 4]}</span>
            <span className="tb-ge-nom">{nomSerie(c)}{c.cy && <span className="gr-note"> · {c.s.x.length} point{c.s.x.length > 1 ? 's' : ''}</span>}</span>
            <ChampPlage valeur={sr.p} colonnes={g.ent ? colonnes : null} label={`Plage de la série ${k + 1}`} actif={choix === k} onChange={v => majSerie(k, { p: v, pu: k === 0 && v !== sr.p ? undefined : sr.pu })} onChoisir={() => setChoix(choix === k ? null : k)}/>
            <span className="tb-ge-reglages">
            <select className="gr-select" value={sr.axe === 'd' ? 'd' : 'g'} onChange={e => majSerie(k, { axe: e.target.value })} aria-label={`Axe de la série ${k + 1}`}><option value="g">échelle de gauche</option><option value="d">échelle de droite</option></select>
            <select className="gr-select" value={sr.type || ''} onChange={e => majSerie(k, { type: e.target.value || undefined })} aria-label={`Tracé de la série ${k + 1}`} title="Tracé de cette courbe seulement">
              <option value="">tracé du graphique</option><option value="nuage">points seuls</option><option value="segments">segments</option><option value="lissee">courbe lissée</option></select>
            <button type="button" className={'tb-ge-oeil' + (sr.cache ? ' tb-ge-oeil-off' : '')} onClick={() => majSerie(k, { cache: sr.cache ? undefined : true })} aria-pressed={!sr.cache}
              title={sr.cache ? 'Courbe masquée : cliquer pour la montrer' : 'Masquer cette courbe sans la supprimer'} aria-label={sr.cache ? `Montrer la série ${k + 1}` : `Masquer la série ${k + 1}`}><Pic n="eye"/></button></span>
            <button type="button" className="tb-ge-x" onClick={() => maj(e => ({ s: e.s.filter((_, j) => j !== k), inter: undefined }))} aria-label={`Retirer la série ${k + 1}`} title="Retirer cette série"><Pic n="x"/></button>
            {k > 0 && (sr.px || choix === `x:${k}` ? <div className="tb-ge-incert" data-abscisse-serie={k}><span className="gr-note">Abscisse propre à cette courbe : chaque valeur de la courbe va avec celle de la même ligne dans cette colonne</span>
              <ChampPlage valeur={sr.px || ''} colonnes={g.ent ? colonnes : null} label={`Abscisse de la série ${k + 1}`} actif={choix === `x:${k}`} onChange={v => majSerie(k, { px: v || undefined })} onChoisir={() => setChoix(choix === `x:${k}` ? null : `x:${k}`)}/>
              {sr.px && <button type="button" className="tb-ge-lien" onClick={() => majSerie(k, { px: undefined, ms: (sr.ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) })}>Revenir à l’abscisse commune</button>}</div>
              : <button type="button" className="tb-ge-lien" data-abscisse-propre={k} onClick={() => setChoix(`x:${k}`)} title="Pour une courbe mesurée à d’autres instants ou d’autres volumes que la première">Cette courbe a sa propre abscisse…</button>)}
            {k === 0 && <div className="tb-ge-incert"><span className="gr-note">Barres d’incertitude (facultatif) : colonne des incertitudes sur cette grandeur</span>
              <ChampPlage valeur={sr.pu || ''} colonnes={g.ent ? colonnes : null} vide="aucune" label="Plage des incertitudes" actif={choix === 'u'} onChange={v => majSerie(k, { pu: v || undefined })} onChoisir={() => setChoix(choix === 'u' ? null : 'u')}/></div>}
          </div>; })}
          {(g.s || []).length < SERIES_MAX && <button type="button" className={'tb-ge-ajout' + (choix === 'nouvelle' ? ' tb-actif' : '')} onClick={() => setChoix(choix === 'nouvelle' ? null : 'nouvelle')}>＋ Tracer une autre grandeur</button>}
        </div>
        <label className="tb-ge-case"><input type="checkbox" checked={!!g.ent} onChange={e => maj({ ent: e.target.checked })}/> La première cellule de chaque colonne est un titre (exemple : « V (mL) »), pas une valeur</label>
        <p className="gr-note">Astuce : les colonnes n’ont pas besoin d’être côte à côte. Chaque valeur de l’axe horizontal est associée à la valeur de la même ligne.</p>
      </div>}

      {onglet === 'personnaliser' && <div className="tb-ge-corps">
        <label className="tb-ge-champ">Titre du graphique<input className="gr-in" value={g.titre || ''} onChange={e => maj({ titre: e.target.value.slice(0, 80) })} placeholder="(aucun)"/></label>
        <label className="tb-ge-champ">Titre de l’axe horizontal<input className="gr-in" value={g.tx || ''} onChange={e => maj({ tx: e.target.value.slice(0, 60) })} placeholder={calc.cx ? nomAxe(calc.cx) + ' (automatique)' : 'automatique'}/></label>
        <label className="tb-ge-champ">Titre de l’axe vertical<input className="gr-in" value={g.ty || ''} onChange={e => maj({ ty: e.target.value.slice(0, 60) })} placeholder="automatique (nom et unité)"/></label>
        <div className="tb-ge-champ" data-echelles="1"><span><b>Échelles</b> <span className="gr-note">· laissez vide pour une échelle automatique (aussi : double-clic sur un axe du graphique)</span></span>
          {[['x', 'Axe horizontal'], ['y', 'Axe vertical (gauche)'], ...(calc.series.some(sr => sr.axe === 'd') ? [['y2', 'Axe de droite']] : [])].map(([a, t]) => { const o = (g.ech || {})[a] || {}; return (
            <div key={a} className="tb-ge-echelle" data-echelle-axe={a}><b>{t}</b>
              <label>de <input className="gr-in" value={o.min || ''} onChange={e => majEch(a, 'min', e.target.value)} placeholder="auto" aria-label={`${t} : minimum`}/></label>
              <label>à <input className="gr-in" value={o.max || ''} onChange={e => majEch(a, 'max', e.target.value)} placeholder="auto" aria-label={`${t} : maximum`}/></label>
              <label>graduation tous les <input className="gr-in" value={o.pas || ''} onChange={e => majEch(a, 'pas', e.target.value)} placeholder="auto" aria-label={`${t} : écart entre deux graduations`}/></label>
            </div>); })}
          <label className="tb-ge-echelle">Quadrillage secondaire <select className="gr-select" value={(g.ech || {}).sous || ''} onChange={e => maj(x => ({ ech: { ...(x.ech || {}), sous: e.target.value } }))} aria-label="Quadrillage secondaire">
            <option value="">aucun</option><option value="2">2 cases entre deux graduations</option><option value="4">4 cases</option><option value="5">5 cases</option><option value="10">10 cases</option></select></label>
          {g.ech && <button type="button" className="tb-ge-lien" onClick={() => maj({ ech: undefined })}>Revenir aux échelles automatiques</button>}
        </div>
        <label className="tb-ge-case"><input type="checkbox" checked={!!g.logx} onChange={e => maj({ logx: e.target.checked })}/> Axe horizontal en échelle logarithmique</label>
        <label className="tb-ge-case"><input type="checkbox" checked={!!g.logy} onChange={e => maj({ logy: e.target.checked })}/> Axe vertical (gauche) en échelle logarithmique</label>
        {['segments', 'lissee'].includes(g.type) && <label className="tb-ge-case"><input type="checkbox" checked={g.pts !== false} onChange={e => maj({ pts: e.target.checked })}/> Afficher les points de mesure</label>}
        <label className="tb-ge-case"><input type="checkbox" checked={g.res !== false} onChange={e => maj({ res: e.target.checked })}/> Écrire les résultats de la modélisation sous le graphique</label>
        <label className="tb-ge-champ">Taille
          <span className="tb-ge-plage">{[['Petit', 360, 260], ['Moyen', 460, 320], ['Grand', 620, 420]].map(([t, w, h]) => <button key={t} type="button" onClick={() => maj({ w, h })}>{t}</button>)}</span></label>
      </div>}

      {onglet === 'modeliser' && <div className="tb-ge-corps">
        <p className="gr-note">Ajustez un modèle sur tout ou partie des points d’une série. Exemple, dosage conductimétrique : deux modèles affines sur la même série, un avant et un après l’équivalence ; leur intersection donne le volume équivalent, avec son incertitude.</p>
        {calc.vide && <p className="gr-avert">Choisissez d’abord les données (onglet « Configurer »).</p>}
        {calc.series.map((sr, k) => sr.cy && sr.s.x.length > 0 && <details key={k} className="tb-ge-bloc" data-modeles-serie={k} open>
          <summary className="tb-ge-sous" style={{ color: sr.couleur }} title="Cliquer pour replier ou déplier les modèles de cette série">{SYMBOLES[k % 4]} {nomSerie(sr)}
            {sr.modeles.some(t => t.m) && <span className="gr-note"> · {sr.modeles.filter(t => t.m).map(t => NOM_MODELE[t.id] || t.id).join(', ')}</span>}</summary>
          {sr.modeles.map(t => { const j = t.j, cible = `${k}:${j}`, m = (g.s[k].ms || [])[j]; return <div key={j} className="tb-ge-modele" data-modele={cible} style={{ borderLeft: `4px solid ${sr.axe === 'd' ? sr.couleur : t.couleur}` }}>
            <div className="tb-ge-plage">
              <span className="tb-ge-vignettes" role="radiogroup" aria-label={`Modèle ${j + 1} de ${sr.cy.nom}`}>
                {MODELES_GRAPHIQUE.map(([a, b]) => <button key={a} type="button" role="radio" aria-checked={m.modele === a} className={m.modele === a ? 'tb-actif' : ''} onClick={() => majModele(k, j, { modele: a })} title={b}>
                  <Vignette id={a}/><span>{b}</span></button>)}
              </span>
              <button type="button" className="tb-ge-x" onClick={() => { if (bornesCible === cible) setBornesCible(null); maj(e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ms: (x.ms || []).filter((_, b) => b !== j) } : x)), inter: undefined })); }} aria-label={`Retirer le modèle ${j + 1}`} title="Retirer ce modèle"><Pic n="x"/></button>
            </div>
            {m.modele === 'libre' && <ModeleLibreChamps m={m} sr={sr} maj={p => majModele(k, j, p)}/>}
            <div className="tb-ge-plage">points de {sr.cx.nom} =
              <input className="gr-in tb-ge-borne" value={m.bmin || ''} onChange={e => majModele(k, j, { bmin: e.target.value })} placeholder="début" aria-label={`Modèle ${j + 1} : début de la plage`}/> à
              <input className="gr-in tb-ge-borne" value={m.bmax || ''} onChange={e => majModele(k, j, { bmax: e.target.value })} placeholder="fin" aria-label={`Modèle ${j + 1} : fin de la plage`}/>
              <button type="button" className={bornesCible === cible ? 'tb-actif' : ''} onClick={() => setBornesCible(bornesCible === cible ? null : cible)} title="Deux traits apparaissent sur le graphique : faites-les glisser au début et à la fin des points à modéliser"><Pic n="pin"/> {bornesCible === cible ? 'Terminé' : 'Régler sur le graphique'}</button>
            </div>
            {bornesCible === cible && <p className="tb-tracer-guide"><Pic n="arrow"/> Faites <b>glisser les deux traits</b> sur le graphique jusqu’au début et à la fin des points à modéliser (ou écrivez les valeurs ci-dessus).</p>}
            <p className="gr-note">{t.pl.active ? `${t.pl.sous.x.length} point${t.pl.sous.x.length > 1 ? 's' : ''} sur ${sr.s.x.length} utilisés.` : `Tous les points (${sr.s.x.length}) sont utilisés. Laissez vide pour tout prendre.`}</p>
            {sr.exclus.some(Boolean) && <p className="gr-note" data-points-ecartes>{(n => `${n} point${n > 1 ? 's' : ''} écarté${n > 1 ? 's' : ''} (croix sur le graphique) : exclu${n > 1 ? 's' : ''} de ce modèle.`)(sr.exclus.filter(Boolean).length)} Hypothèse : on n’écarte un point que pour une raison identifiée (erreur de mesure ou de saisie), et on le signale dans le compte rendu. Pour le rétablir : cliquez dessus.</p>}
            {t.m ? <>
              <PanneauResultat id={t.id} modele={t.m} cx={sr.cx} cy={sr.cy} titre={`Résultat — modèle ${j + 1}`} couleur={sr.axe === 'd' ? sr.couleur : t.couleur}/>
              <details className="tb-ge-details"><summary>Écarts au modèle et hypothèses du calcul</summary>
                <Residus s={sr.s} r={sr.s.x.map((xx, i) => sr.s.y[i] - t.m.f(xx))} dedans={t.pl.dedans} sr={t.m.sr} cx={sr.cx} cy={sr.cy} logx={!!g.logx}/>
                <p className="gr-note">Pour le mettre dans votre compte rendu : bouton <b>« Au compte rendu ▾ »</b> en bas de ce panneau, puis « Graphique des écarts (résidus) ».</p>
                <HypothesesModele id={t.id} s={t.pl.sous} m={t.m} plage={{ ...t.pl, total: sr.s.x.length }}/>
              </details>
            </> : <p className="gr-avert">{t.erreur || 'Pas assez de points dans cette plage pour ce modèle.'}</p>}
          </div>; })}
          {sr.modeles.length < MODELES_PAR_SERIE && <button type="button" className="tb-ge-ajout" onClick={() => majSerie(k, { ms: [...(g.s[k].ms || []), { modele: 'affine', bmin: '', bmax: '' }] })}>＋ Ajouter un modèle à {sr.cy.nom}</button>}
        </details>)}
        {eligiblesI.length >= 2 && iA >= 0 && iB >= 0 && calc.inter && <PanneauIntersection tous={tousI} iA={iA} iB={iB} eligibles={eligiblesI} croisement={calc.inter}
          cx={calc.cx} cy={calc.series[tousI[iA].k].cy} s={calc.series[tousI[iA].k].s} onChoix={(a, b) => maj({ inter: [tousI[a].cle, tousI[b].cle] })}/>}
      </div>}

      <div className="tb-tracer-btn tb-ge-actions">
        {(() => { const mods = calc.series.flatMap(sr => sr.cy ? sr.modeles.filter(t => t.m).map(t => ({ t, sr })) : []);
          if (!mods.length) return <button type="button" onClick={() => onAction('rapport')} title={cr ? 'Ajouter ce graphique à mon compte rendu' : 'Ouvre le traitement de texte et y place ce graphique'}><Pic n={cr ? 'plus' : 'file'}/> Au compte rendu</button>;
          return <span className="tb-ge-menu-cr"><button type="button" aria-expanded={menuCR} aria-haspopup="menu" onClick={() => setMenuCR(v => !v)}><Pic n="plus"/> Au compte rendu ▾</button>
            {menuCR && <div className="tb-ge-menu" role="menu" data-menu-compte-rendu>
              <button type="button" role="menuitem" onClick={() => { setMenuCR(false); onAction('rapport'); }}><Pic n="chartup"/> Le graphique</button>
              {mods.map(({ t, sr }) => { const nom = `${NOM_MODELE[t.id] || t.id} de ${sr.cy.nom}`; return [
                <button key={`r${t.cle}`} type="button" role="menuitem" onClick={() => { setMenuCR(false); onAction(`rapport-resultats:${t.k}:${t.j}`); }}><Pic n="table"/> Résultats : {nom} (tableau)</button>,
                <button key={`e${t.cle}`} type="button" role="menuitem" onClick={() => { setMenuCR(false); onAction(`rapport-ecarts:${t.k}:${t.j}`); }}><Pic n="bars"/> Graphique des écarts (résidus) : {nom}</button>]; })}
            </div>}</span>; })()}
        <button type="button" onClick={() => onAction('imprimer')} title="Imprimer ce graphique seul (ou l’enregistrer en PDF)"><Pic n="printer"/> Imprimer</button>
        <button type="button" onClick={() => onAction('supprimer')}><Pic n="trash"/> Supprimer</button>
      </div>
    </div>
  );
}

// Aperçu d'une grandeur calculée (panneau « Grandeur calculée ») : les mesures et le résultat, tracés avant de créer la colonne,
// pour régler la méthode et le nombre de points en voyant l'effet. Mêmes calculs que les formules créées (vérifié par les tests).
const CALC_APERCU = {
  glissante: (y, x, n) => FONCTIONS_COLONNE.lisse.f(y, [n]), mediane: (y, x, n) => FONCTIONS_COLONNE.mediane.f(y, [n]), savgol: (y, x, n) => FONCTIONS_COLONNE.savgol.f(y, x, [n]),
  derivee: (y, x) => FONCTIONS_COLONNE.deriv.f(y, x), derivee2: (y, x) => FONCTIONS_COLONNE.deriv2.f(y, x),
};
export function ApercuCalcul({ op, n, x, y, cx, cy, largeur = 320 }) {
  if (!CALC_APERCU[op] || x.length < 3) return null;
  const r = CALC_APERCU[op](y, x, n), lissage = ['glissante', 'mediane', 'savgol'].includes(op);
  const ok = r.map((v, i) => Number.isFinite(v) && Number.isFinite(x[i]));
  const calcule = { x: x.filter((_, i) => ok[i]), y: r.filter((_, i) => ok[i]) };
  const nomR = op === 'derivee' ? `d${cy.nom}/d${cx.nom}` : op === 'derivee2' ? `d²${cy.nom}/d${cx.nom}²` : `${cy.nom} lissé`;
  const courbes = [
    { key: 'm', s: { x, y, u: x.map(() => 0) }, c: cy, cx, couleur: '#94a3b8', forme: 0, mode: 'nuage', pts: true, axe: 'g', principale: true, mods: [] },
    { key: 'r', s: calcule, c: { nom: nomR, unite: lissage ? cy.unite : '' }, cx, couleur: '#7c3aed', forme: 1, mode: 'segments', pts: false, axe: lissage ? 'g' : 'd', principale: false, mods: [] },
  ];
  return <figure className="tb-apercu sans-zoom" data-apercu-calcul={op} style={{ margin: '4px 0' }}>
    <figcaption className="gr-note"><b>Aperçu</b> : mesures (points gris) et {lissage ? 'courbe lissée' : nomR + ' (axe de droite)'} (violet). Changez le calcul ou le nombre de points : l’aperçu suit.</figcaption>
    <Graphique gid={900} courbes={courbes} modele={null} bornes={null} supModeles={[]} logx={false} logy={false} xVals={x} outil={null} onPoser={() => {}} onSurvol={() => {}}
      largeur={largeur} hauteur={Math.round(largeur * 0.62)} titreX="" titreY="" classe="tb-graph-svg"/>
  </figure>;
}
