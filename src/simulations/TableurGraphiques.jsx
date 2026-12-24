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
import { EncartIncertitude } from './TableurIncertitude';
import { Pic } from '../Pictos';
import { axeSansUnite } from '../relectureScientifique';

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
    modsLire: sr.modeles.filter(t => t.m).map(t => ({ m: t.m, lo: t.pl.lo, hi: t.pl.hi, active: t.pl.active, nom: NOM_MODELE[t.id] || t.id })),   // réticule « modèle » (les deux axes)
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
  const crCtx = useCompteRendu(), cr = crCtx && crCtx.lie ? crCtx : null, crCache = !!crCtx && !crCtx.lie;
  const [geo, setGeo] = useState(null);   // position / taille pendant un glissement (enregistrée au lâcher)
  const glis = useRef(null);
  const [rt, setRt] = useState(false), [survol, setSurvol] = useState(null), [fixe, setFixe] = useState(null);   // réticule : lecture d'un point (survol à la souris, clic pour le garder)
  const [viseCle, setViseCle] = useState('');   // réticule : ce qu'il vise — '' (points de toutes les courbes), 'p:<clé>' (points d'une courbe), 'm:<clé>' (modèle d'une courbe)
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
  // Cibles du réticule : points (toutes les courbes, ou une seule) ou modèle d'une courbe
  const ccVis = courbes.filter(c => !c.exclus);
  const cibles = [...(ccVis.length > 1 ? [{ v: '', t: 'Points · toutes les courbes' }] : []),
    ...ccVis.map(c => ({ v: `p:${c.key}`, t: ccVis.length > 1 ? `Points · ${c.c.nom}` : 'Points de mesure' })),
    ...ccVis.filter(c => c.modsLire.length).map(c => ({ v: `m:${c.key}`, t: `Modèle · ${c.c.nom} : ${c.modsLire.map(q => q.nom.toLowerCase()).join(', ')}` }))];
  const viseOk = cibles.some(q => q.v === viseCle) ? viseCle : cibles.length ? cibles[0].v : '';
  const vise = viseOk ? { cle: viseOk.slice(2), modele: viseOk[0] === 'm' } : { cle: null, modele: false };
  const ptLu = rt ? (survol || fixe) : null;
  const lignesRt = ptLu ? [{ couleur: '#334155', fort: true, texte: `Point lu${ptLu.modele ? ' sur le modèle' : ''} : ${nomX} = ${ecrire(ptLu.x, 4)}${uniteX}, ${ptLu.nom || 'y'} = ${ecrire(ptLu.y, 4)}${ptLu.unite ? ' ' + ptLu.unite : ''}` }]
    : rt ? [{ couleur: '#334155', texte: vise.modele ? 'Réticule : passez la souris (ou touchez) le long du modèle ; un clic garde le point.' : 'Réticule : passez la souris (ou touchez) sur la courbe ; un clic garde le point.' }] : [];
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
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'c') { ev.preventDefault(); ev.stopPropagation(); onAction('copier'); return; }   // Ctrl+C : copier le graphique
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
      {calc.vide ? <div className="tb-graph-vide" style={{ height: hSvg }}>{edite ? 'Choisissez l’abscisse (étape 1), puis l’ordonnée (étape 2) dans les réglages du graphique.' : 'Graphique sans données : double-cliquez pour choisir les colonnes.'}</div>
        : <div className="tb-graph-zone" ref={zoneRef}><Graphique gid={gid} courbes={courbes} modele={null} bornes={null} supModeles={modelesGauche(calc)}
          inter={calc.inter && !calc.inter.parallele && isFinite(calc.inter.x) ? { x: calc.inter.x, y: calc.inter.y, texte: `${calc.cx.nom}* = ${ecrire(calc.inter.x, 4)}` } : null}
          logx={!!g.logx} logy={!!g.logy} xVals={courbes.flatMap(c => c.s.x)} outil={clicBornes ? 'bornes' : tg ? 'tangentes' : rt ? 'reticule' : integre && onPoint ? 'points' : null} aimant={rt && !tg} vise={rt && !tg ? vise : null} tgs={rtg} survol={ptLu ? { ...ptLu, graphe: gid } : null}
          onPoser={pt => { if (tg && !clicBornes) { if (pt.ck != null && pt.ci != null && courbes[pt.ck]) { const c = courbes[pt.ck], xp = c.s.x[pt.ci], b = g.tg && g.tg.c === c.key ? g.tg : null;
              onGeo({ tg: b && b.xa != null ? (indexProche(c.s.x, b.xa) !== pt.ci ? { ...b, xb: xp } : b) : { c: c.key, xa: xp, xb: null } }); } } else if (rt) setFixe({ x: pt.x, y: pt.y, nom: pt.nom, unite: pt.unite, modele: pt.modele });
            else if (!clicBornes && integre && onPoint) {   // clic sur un point de mesure : sa cellule est sélectionnée dans le tableau
              const c = courbes[pt.ck];
              if (c && pt.dpt != null && pt.dpt < 14) { const lig = c.s.lig[pt.ci]; setPtSel({ k: c.kSerie, lig, x: c.s.x[pt.ci], y: c.s.y[pt.ci] }); onPoint(c.kSerie, lig); } else setPtSel(null);
            } else onPoser && onPoser(pt.x); }} onSurvol={p => setSurvol(p ? { x: p.x, y: p.y, nom: p.nom, unite: p.unite, modele: p.modele } : null)} largeur={wSvg} hauteur={hSvg}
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
          {!integre && <button type="button" onClick={onModifier} title="Modifier le graphique (données, modèles, titres) — ou double-clic" aria-label="Modifier le graphique"><Pic n="pencil"/> Modifier</button>}
          <button type="button" className={rt ? 'tb-actif' : ''} aria-pressed={rt} data-reticule-graphique onClick={() => { setRt(r => !r); setTg(false); setFixe(null); setSurvol(null); }} title="Lire les coordonnées d’un point de la courbe (par exemple le maximum de la dérivée)"><Pic n="target"/> Lire</button>
          <button type="button" className={tg ? 'tb-actif' : ''} aria-pressed={tg} data-tangentes-graphique onClick={() => { setTg(t => !t); setRt(false); }} title="Méthode des tangentes (équivalence d’un titrage pH-métrique) : touchez deux points de part et d’autre du saut">⟋⟋ Tangentes</button>
          {g.tg && <button type="button" data-tangentes-effacer onClick={() => onGeo({ tg: null })} title="Effacer la construction des tangentes" aria-label="Effacer les tangentes">↺</button>}
          {!integre && <MenuPoints titre="Autres actions sur le graphique" classe="tb-graph-plus">
            {!crCache && <button type="button" data-ferme onClick={() => onAction('rapport')} data-cr-graphique><Pic n={cr ? 'plus' : 'file'}/> Au compte rendu</button>}
            <button type="button" data-ferme onClick={() => onAction('copier')} data-tb-copier-graphique title="Copier le graphique, puis le coller (Ctrl+V) dans le compte rendu, Word ou Google Docs"><Pic n="clipboard"/> Copier (Ctrl+C)</button>
            <button type="button" data-ferme onClick={() => onAction('imprimer')}><Pic n="printer"/> Imprimer (ou PDF)</button>
            <button type="button" data-ferme className="tb-ge-pp-danger" onClick={() => onAction('supprimer')}><Pic n="trash"/> Supprimer</button>
          </MenuPoints>}
        </div>
        {rt && !tg && cibles.length > 1 && <label className="tb-graph-viser" onPointerDown={ev => ev.stopPropagation()} title="Choisir ce que suit le réticule : les points d’une courbe ou son modèle">
          <Pic n="target"/> Viser
          <select className="gr-select" value={viseOk} data-reticule-viser onChange={e => { setViseCle(e.target.value); setFixe(null); setSurvol(null); }} aria-label="Ce que vise le réticule">
            {cibles.map(q => <option key={q.v} value={q.v}>{q.t}</option>)}
          </select>
        </label>}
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
// Refonte du 9 déc. 2026 (retours : « moins intuitif que Google Sheets, surcharge d'informations ») :
//  deux onglets seulement (Données, Modéliser) ; une ligne par axe avec un menu des colonnes par leur nom ;
//  tout ce qui sert rarement (plage écrite à la main, échelle de droite, tracé propre, abscisse propre, incertitudes) dans le « ⋯ » de la ligne ;
//  titres, échelles et apparence dans une rubrique repliée (le double-clic sur un axe l'ouvre) ; actions rares dans le « ⋯ » du bas.

// Petit menu « ⋯ » (se ferme en cliquant ailleurs ou par Échap)
function MenuPoints({ titre, children, classe = '', etiquette = '⋯' }) {
  const [ouvert, setOuvert] = useState(false), ref = useRef(null);
  useEffect(() => {
    if (!ouvert) return undefined;
    const dehors = ev => { if (ref.current && !ref.current.contains(ev.target)) setOuvert(false); };
    const touche = ev => { if (ev.key === 'Escape') setOuvert(false); };
    document.addEventListener('pointerdown', dehors); document.addEventListener('keydown', touche);
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', touche); };
  }, [ouvert]);
  return <span className={'tb-ge-pp ' + classe} ref={ref}>
    <button type="button" className="tb-ge-pp-bt" aria-haspopup="true" aria-expanded={ouvert} title={titre} aria-label={titre} onClick={() => setOuvert(o => !o)}>{etiquette}</button>
    {ouvert && <div className="tb-ge-pp-pan" role="menu" onClick={ev => { if (ev.target.closest('[data-ferme]')) setOuvert(false); }}>{children}</div>}
  </span>;
}

// Choix d'une colonne par son nom (menu) ; si la plage n'est pas une colonne entière connue, elle est montrée telle quelle
function ChoixColonne({ valeur, onChange, colonnes, label, vide = 'choisir une colonne…', aucune = null }) {
  const connue = (colonnes || []).some(c => c.plage === valeur);
  return <select className="gr-select tb-ge-col" value={connue ? valeur : (valeur ? '__plage' : '')} onChange={e => { const v = e.target.value; if (v === '__plage') return; onChange(v); }} aria-label={label} title={label}>
    {aucune !== null ? <option value="">{aucune}</option> : !valeur && <option value="">{vide}</option>}
    {valeur && !connue && <option value="__plage">cellules {valeur}</option>}
    {(colonnes || []).map(c => <option key={c.plage} value={c.plage}>{c.nom}</option>)}
  </select>;
}
// Plage écrite à la main, ou à sélectionner dans le tableau (rangé dans le « ⋯ » d'une ligne)
function PlagePrecise({ valeur, onChange, onChoisir, actif, label }) {
  const ok = !valeur || !!lirePlage(valeur);
  return <span className="tb-ge-plage">
    <input className={'gr-in tb-ge-plage-in' + (ok ? '' : ' tb-ge-faux')} value={valeur || ''} onChange={e => onChange(e.target.value.toUpperCase())} aria-label={label} placeholder="ex. A3:A40" spellCheck={false} title="Cellules exactes (modifiable)"/>
    <button type="button" className={'tb-ge-choisir' + (actif ? ' tb-actif' : '')} onClick={onChoisir} data-ferme title="Puis sélectionner les cellules dans le tableau (cliqué-glissé)"><Pic n="table"/> {actif ? 'Sélection en cours…' : 'Dans le tableau'}</button>
  </span>;
}

// Choix de la forme d'un modèle : boutons nommés (dessin + nom + écriture de la formule), pas seulement des icônes
const FORMES = {
  proportionnel: ['Proportionnel', 'y = k · x'], affine: ['Droite', 'y = a · x + b'], parabole: ['Parabole', 'y = a·x² + b·x + c'],
  exponentielle: ['Exponentielle', 'y = A · e^(−k·x)'], 'exponentielle-asymptote': ['Expo. + palier', 'y = y₀ + A · e^(−k·x)'], libre: ['Autre formule', 'je l’écris moi-même'],
};
function ChoixForme({ valeur, onChoisir, nomModele = 'Forme de la courbe' }) {
  return <div className="tb-ge-formes" role="radiogroup" aria-label={nomModele} data-formes="1">
    {MODELES_GRAPHIQUE.map(([a, b]) => <button key={a} type="button" role="radio" aria-checked={valeur === a} className={valeur === a ? 'tb-actif' : ''} onClick={() => onChoisir(a)} title={b} data-forme={a}>
      <Vignette id={a}/><span className="tb-ge-forme-nom">{(FORMES[a] || [b])[0]}</span><span className="tb-ge-forme-eq">{(FORMES[a] || ['', ''])[1]}</span></button>)}
  </div>;
}
// Petits dessins pour repérer l'axe (horizontal / vertical) et l'allure du tracé d'un coup d'œil
function IconeAxe({ sens }) {
  return <svg className="tb-ge-ic-axe" viewBox="0 0 22 22" width="20" height="20" aria-hidden="true"><path d="M4 3v15h15" fill="none" stroke="#94a3b8" strokeWidth="1.6"/>
    {sens === 'h' ? <path d="M4 18h15m-3-3 3 3-3 3" fill="none" stroke="#d9730d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
      : <path d="M4 18V3M1 6l3-3 3 3" fill="none" stroke="#1d4ed8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>}</svg>;
}
const TRACES = [['nuage', 'Points'], ['segments', 'Points reliés'], ['lissee', 'Courbe lissée'], ['histogramme', 'Colonnes']];
function IconeAllure({ t }) {
  const pts = [[3, 15], [9, 10], [15, 8], [21, 4]];
  return <svg viewBox="0 0 24 18" width="30" height="22" aria-hidden="true">
    {t === 'histogramme' ? pts.map(([x, y]) => <rect key={x} x={x - 2.5} y={y} width="5" height={18 - y} rx="1" fill="currentColor" opacity=".8"/>) : <>
      {t === 'segments' && <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5"/>}
      {t === 'lissee' && <path d="M3 15C7 11 9 10 12 9s6-2 9-5" fill="none" stroke="currentColor" strokeWidth="2"/>}
      {t !== 'lissee' && pts.map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.1" fill="currentColor"/>)}</>}
  </svg>;
}
// Titre d'un axe tel qu'il apparaît sur le graphique (automatique : nom et unité de la colonne), modifiable ; avertit s'il manque l'unité
function TitreAxe({ valeur, auto, onChange, nom, exemple }) {
  const [edite, setEdite] = useState(false);
  const affiche = (valeur || '').trim() || auto;
  const sansUnite = axeSansUnite(affiche);
  return <div className="tb-ge-titre-axe" data-titre-axe>
    {edite ? <span className="tb-ge-titre-edit">
        <input className="gr-in" autoFocus value={valeur || ''} onChange={e => onChange(e.target.value.slice(0, 60))} onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEdite(false); }} onBlur={() => setEdite(false)} placeholder={auto ? `automatique : ${auto}` : 'titre'} aria-label={`Titre ${nom}`}/>
        {valeur && <button type="button" className="tb-ge-lien" onMouseDown={e => e.preventDefault()} onClick={() => { onChange(''); setEdite(false); }}>automatique</button>}</span>
      : <><span className="tb-ge-titre-lbl">Titre sur le graphique :</span> <b className="tb-ge-titre-val">{affiche || '—'}</b>
        <button type="button" className="tb-ge-lien" onClick={() => setEdite(true)} aria-label={`Modifier le titre ${nom}`}><Pic n="pencil"/> modifier</button></>}
    {sansUnite && !edite && <span className="tb-ge-titre-alerte" role="note"><Pic n="warn"/> Pas d’unité : écrivez l’en-tête de la colonne sous la forme « {exemple} » (sauf grandeur sans unité : pH, absorbance…).</span>}
  </div>;
}

export function EditeurGraphique({ g, calc, colonnes, maj, choix, setChoix, bornesCible, setBornesCible, onAction, vue = null }) {
  const crCtx = useCompteRendu(), cr = crCtx && crCtx.lie ? crCtx : null, crCache = !!crCtx && !crCtx.lie;
  const [onglet, setOnglet] = useState('donnees'), [apparence, setApparence] = useState(false);
  // double-clic sur un axe du graphique : on ouvre « Titres, échelles et apparence » sur les réglages de cet axe
  useEffect(() => {
    const ecoute = ev => { if (ev.detail && ev.detail.gid === g.id) { setOnglet('donnees'); setApparence(true); setTimeout(() => { const el = document.querySelector(`[data-echelle-axe="${ev.detail.axe}"] input`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } }, 60); } };
    window.addEventListener('tableur-axe', ecoute); return () => window.removeEventListener('tableur-axe', ecoute);
  }, [g.id]);
  const cols = g.ent ? colonnes : null;
  const majEch = (a, cle, v) => maj(e => ({ ech: { ...(e.ech || {}), [a]: { ...((e.ech || {})[a] || {}), [cle]: v } } }));
  const majSerie = (k, p) => maj(e => ({ s: e.s.map((x, j) => (j === k ? { ...x, ...p } : x)) }));
  const majModele = (k, j, p) => maj(e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ms: (x.ms || []).map((m, b) => (b === j ? { ...m, ...p } : m)) } : x)) }));
  const changerX = v => maj(e => ({ px: v, s: (e.s || []).map(x => (x.px ? x : { ...x, ms: (x.ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) })), inter: undefined }));
  const nbModeles = calc.series.reduce((n, sr) => n + sr.modeles.filter(t => t.m).length, 0);
  const nomSerie = sr => (sr.cy ? nomAxe(sr.cy) : 'courbe sans données');
  const tousI = calc.tous.map(t => ({ ...t, nom: `${calc.series[t.k].cy ? calc.series[t.k].cy.nom : 'série ' + (t.k + 1)} — modèle ${t.j + 1}` }));
  const iA = tousI.findIndex(t => t.cle === calc.iA), iB = tousI.findIndex(t => t.cle === calc.iB);
  const eligiblesI = calc.eligibles.map(c => tousI.findIndex(t => t.cle === c));
  const restantes = (cols || []).filter(c => c.plage !== g.px && !(g.s || []).some(x => x.p === c.plage));
  const mods = calc.series.flatMap(sr => sr.cy ? sr.modeles.filter(t => t.m).map(t => ({ t, sr })) : []);
  // Étapes : abscisse choisie ? au moins une ordonnée avec des données ? Titres automatiques des axes (ceux du graphique)
  const xFait = !!calc.cx, yFait = calc.series.some(sr => sr.cy && sr.s.x.length > 0);
  const autoX = calc.cx ? nomAxe(calc.cx) : '';
  const gauche = calc.series.filter(sr => sr.cy && sr.axe !== 'd'), unitesY = [...new Set(gauche.map(sr => sr.cy.unite))];
  const autoY = gauche.length === 1 ? nomAxe(gauche[0].cy) : gauche.length ? `${gauche.map(sr => sr.cy.nom).join(', ')}${unitesY.length === 1 && unitesY[0] ? ` (${unitesY[0]})` : ''}` : '';
  return (
    <div className="tb-ge" data-editeur-graphique="1">
      <div className="tb-ge-onglets" role="tablist" aria-label="Éditeur de graphique">
        {[['donnees', 'Données'], ['modeliser', `Modéliser${nbModeles ? ` (${nbModeles})` : ''}`]].map(([k, t]) =>
          <button key={k} type="button" role="tab" aria-selected={onglet === k} className={onglet === k ? 'tb-ge-on' : ''} onClick={() => setOnglet(k)}>{t}</button>)}
      </div>
      {choix && <p className="tb-tracer-guide" role="status"><Pic n="arrow"/> Dans le tableau, sélectionnez par <b>cliqué-glissé</b> {choix === 'x' ? 'la colonne de l’axe horizontal' : String(choix).startsWith('x:') ? 'la colonne d’abscisse de cette courbe' : choix === 'nouvelle' ? 'une ou plusieurs colonnes à ajouter' : choix === 'u' ? 'la colonne des incertitudes' : 'la colonne de cette courbe'}{g.ent ? <>, <b>en-tête compris</b></> : ''}.
        <button type="button" onClick={() => setChoix(null)}>Annuler</button></p>}

      {onglet === 'donnees' && <div className="tb-ge-corps">
        {/* ① Abscisse */}
        <section className={'tb-ge-etape' + (xFait ? ' tb-ge-fait' : ' tb-ge-afaire')} data-etape="x" aria-label="Étape 1 : abscisse (axe horizontal)">
          <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">{xFait ? '✓' : '1'}</span><IconeAxe sens="h"/><b>Abscisse</b><span className="tb-ge-etape-aide">axe horizontal →</span></div>
          <div className="tb-ge-axe" data-axe-x="1" style={{ '--role': '#d9730d' }}>
            {cols ? <ChoixColonne valeur={g.px} colonnes={cols} label="Abscisse : grandeur de l’axe horizontal" vide="choisir la colonne…" onChange={changerX}/> : <PlagePrecise valeur={g.px} onChange={changerX} onChoisir={() => setChoix(choix === 'x' ? null : 'x')} actif={choix === 'x'} label="Cellules de l’axe horizontal"/>}
            {cols && <MenuPoints titre="Plus d’options pour l’abscisse">
              <p className="tb-ge-pp-t">Cellules exactes</p>
              <PlagePrecise valeur={g.px} onChange={changerX} onChoisir={() => setChoix(choix === 'x' ? null : 'x')} actif={choix === 'x'} label="Cellules de l’axe horizontal"/>
            </MenuPoints>}
          </div>
          {xFait && <TitreAxe valeur={g.tx} auto={autoX} onChange={v => maj({ tx: v })} nom="de l’axe horizontal" exemple="t (min)"/>}
        </section>

        {/* ② Ordonnée(s) */}
        <section className={'tb-ge-etape' + (yFait ? ' tb-ge-fait' : xFait ? ' tb-ge-afaire' : '')} data-etape="y" aria-label="Étape 2 : ordonnée (axe vertical)">
          <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">{yFait ? '✓' : '2'}</span><IconeAxe sens="v"/><b>Ordonnée</b><span className="tb-ge-etape-aide">axe vertical ↑</span></div>
          {(g.s || []).map((sr, k) => { const c = calc.series[k]; return <div key={k} className={'tb-ge-axe tb-ge-axe-y' + (sr.cache ? ' tb-ge-cache' : '')} data-serie={k} style={{ '--role': c.couleur }}>
            <span className="tb-ge-pastille-c" style={{ background: c.couleur }} title={c.cy ? `${c.s.x.length} point${c.s.x.length > 1 ? 's' : ''}` : ''} aria-hidden="true">{SYMBOLES[k % 4]}</span>
            {cols ? <ChoixColonne valeur={sr.p} colonnes={cols} label={k === 0 ? 'Ordonnée : grandeur de l’axe vertical' : `Grandeur de la courbe ${k + 1}`} vide="choisir la colonne…" onChange={v => majSerie(k, { p: v, pu: k === 0 && v !== sr.p ? undefined : sr.pu })}/>
              : <PlagePrecise valeur={sr.p} onChange={v => majSerie(k, { p: v })} onChoisir={() => setChoix(choix === k ? null : k)} actif={choix === k} label={`Cellules de la courbe ${k + 1}`}/>}
            {(g.s || []).length > 1 ? <button type="button" className={'tb-ge-oeil' + (sr.cache ? ' tb-ge-oeil-off' : '')} onClick={() => majSerie(k, { cache: sr.cache ? undefined : true })} aria-pressed={!sr.cache}
              title={sr.cache ? 'Courbe masquée : cliquer pour la montrer' : 'Masquer cette courbe sans la supprimer'} aria-label={sr.cache ? `Montrer la courbe ${k + 1}` : `Masquer la courbe ${k + 1}`}><Pic n="eye"/></button> : <span/>}
            <MenuPoints titre={`Plus d’options pour la courbe ${k + 1}`}>
              {cols && <><p className="tb-ge-pp-t">Cellules exactes</p>
                <PlagePrecise valeur={sr.p} onChange={v => majSerie(k, { p: v })} onChoisir={() => setChoix(choix === k ? null : k)} actif={choix === k} label={`Cellules de la courbe ${k + 1}`}/></>}
              {(g.s || []).length === 1 && <button type="button" data-ferme onClick={() => majSerie(k, { cache: sr.cache ? undefined : true })}><Pic n="eye"/> {sr.cache ? 'Montrer la courbe' : 'Masquer la courbe'}</button>}
              <label className="tb-ge-pp-l">Échelle <select className="gr-select" value={sr.axe === 'd' ? 'd' : 'g'} onChange={e => majSerie(k, { axe: e.target.value })}><option value="g">de gauche</option><option value="d">de droite (autre unité)</option></select></label>
              <label className="tb-ge-pp-l">Tracé <select className="gr-select" value={sr.type || ''} onChange={e => majSerie(k, { type: e.target.value || undefined })}>
                <option value="">comme les autres courbes</option><option value="nuage">points seuls</option><option value="segments">points reliés</option><option value="lissee">courbe lissée</option></select></label>
              {k === 0 && !cols && <><p className="tb-ge-pp-t">Barres d’incertitude (colonne des incertitudes)</p>
                <PlagePrecise valeur={sr.pu || ''} onChange={v => majSerie(k, { pu: v || undefined })} onChoisir={() => setChoix(choix === 'u' ? null : 'u')} actif={choix === 'u'} label="Cellules des incertitudes"/></>}
              {k > 0 && <div data-abscisse-serie={k}><p className="tb-ge-pp-t">Abscisse propre (courbe mesurée à d’autres instants ou volumes)</p>
                {cols ? <ChoixColonne valeur={sr.px || ''} colonnes={cols} aucune="la même que les autres courbes" label={`Abscisse de la courbe ${k + 1}`} onChange={v => majSerie(k, { px: v || undefined, ms: (sr.ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) })}/>
                  : <PlagePrecise valeur={sr.px || ''} onChange={v => majSerie(k, { px: v || undefined })} onChoisir={() => setChoix(choix === `x:${k}` ? null : `x:${k}`)} actif={choix === `x:${k}`} label={`Abscisse de la courbe ${k + 1}`}/>}</div>}
              <button type="button" className="tb-ge-pp-danger" data-ferme onClick={() => maj(e => ({ s: e.s.filter((_, j) => j !== k), inter: undefined }))}><Pic n="trash"/> Retirer cette courbe</button>
            </MenuPoints>
          </div>; })}
          {cols && (g.s || []).length > 0 && <label className="tb-ge-sousligne" data-incertitudes-y><span>Barres d’incertitude</span>
            <ChoixColonne valeur={(g.s[0] || {}).pu || ''} colonnes={cols} aucune="aucune" label="Colonne des incertitudes de l’ordonnée" onChange={v => majSerie(0, { pu: v || undefined })}/></label>}
          {(g.s || []).length < SERIES_MAX && <div className={'tb-ge-ajout-l' + ((g.s || []).length ? '' : ' tb-ge-axe')}>
            {cols && restantes.length > 0
              ? <select className={'gr-select ' + ((g.s || []).length ? 'tb-ge-ajout-sel' : 'tb-ge-col tb-ge-y-vide')} style={(g.s || []).length ? undefined : { '--role': '#1d4ed8' }} value="" onChange={e => { const v = e.target.value; if (v) maj(x => ({ s: [...(x.s || []), { p: v, axe: 'g', ms: [] }], inter: undefined })); }} aria-label={(g.s || []).length ? 'Tracer une autre grandeur' : 'Choisir l’ordonnée'} data-ajout-courbe>
                  <option value="">{(g.s || []).length ? '＋ Tracer une autre grandeur…' : 'choisir la colonne…'}</option>{restantes.map(c => <option key={c.plage} value={c.plage}>{c.nom}</option>)}</select>
              : <button type="button" className={'tb-ge-ajout' + (choix === 'nouvelle' ? ' tb-actif' : '')} onClick={() => setChoix(choix === 'nouvelle' ? null : 'nouvelle')}>＋ {(g.s || []).length ? 'Tracer une autre grandeur' : 'Choisir l’ordonnée'} (dans le tableau)</button>}
          </div>}
          {yFait && <TitreAxe valeur={g.ty} auto={autoY} onChange={v => maj({ ty: v })} nom="de l’axe vertical" exemple="C (mol/L)"/>}
        </section>

        {/* ③ Allure et titre */}
        <section className="tb-ge-etape" data-etape="allure" aria-label="Étape 3 : allure et titre">
          <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">3</span><b>Allure du tracé</b></div>
          <div className="tb-ge-allures" role="radiogroup" aria-label="Tracé des courbes" data-relier="1">
            {TRACES.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={(g.type || 'nuage') === v} className={(g.type || 'nuage') === v ? 'tb-actif' : ''} onClick={() => maj({ type: v })} data-allure={v}><IconeAllure t={v}/><span>{t}</span></button>)}
          </div>
          {['segments', 'lissee'].includes(g.type) && <label className="tb-ge-case"><input type="checkbox" checked={g.pts !== false} onChange={e => maj({ pts: e.target.checked })}/> Afficher aussi les points de mesure</label>}
          <label className="tb-ge-sousligne"><span>Titre du graphique</span><input className="gr-in" value={g.titre || ''} onChange={e => maj({ titre: e.target.value.slice(0, 80) })} placeholder="facultatif, ex. Absorbance au cours du temps" data-titre-graphique/></label>
        </section>

        <details className="tb-ge-details tb-ge-apparence" open={apparence} onToggle={e => setApparence(e.currentTarget.open)} data-apparence>
          <summary>Échelles et autres options</summary>
          <div className="tb-ge-corps">
            <div className="tb-ge-champ" data-echelles="1"><span>Échelles <span className="gr-note">· vide = automatique ; double-clic sur un axe du graphique pour venir ici</span></span>
              {[['x', 'Abscisse'], ['y', 'Ordonnée'], ...(calc.series.some(sr => sr.axe === 'd') ? [['y2', 'Droite']] : [])].map(([a, t]) => { const o = (g.ech || {})[a] || {}; return (
                <div key={a} className="tb-ge-echelle" data-echelle-axe={a}><b>{t}</b>
                  <label>de <input className="gr-in" value={o.min || ''} onChange={e => majEch(a, 'min', e.target.value)} placeholder="auto" aria-label={`${t} : minimum`}/></label>
                  <label>à <input className="gr-in" value={o.max || ''} onChange={e => majEch(a, 'max', e.target.value)} placeholder="auto" aria-label={`${t} : maximum`}/></label>
                  <label>pas <input className="gr-in" value={o.pas || ''} onChange={e => majEch(a, 'pas', e.target.value)} placeholder="auto" aria-label={`${t} : écart entre deux graduations`}/></label>
                </div>); })}
              <label className="tb-ge-echelle">Quadrillage fin <select className="gr-select" value={(g.ech || {}).sous || ''} onChange={e => maj(x => ({ ech: { ...(x.ech || {}), sous: e.target.value } }))} aria-label="Quadrillage secondaire">
                <option value="">aucun</option><option value="2">2 cases par graduation</option><option value="4">4 cases</option><option value="5">5 cases</option><option value="10">10 cases</option></select></label>
              {g.ech && <button type="button" className="tb-ge-lien" onClick={() => maj({ ech: undefined })}>Revenir aux échelles automatiques</button>}
            </div>
            <label className="tb-ge-case"><input type="checkbox" checked={!!g.logx} onChange={e => maj({ logx: e.target.checked })}/> Abscisse en échelle logarithmique</label>
            <label className="tb-ge-case"><input type="checkbox" checked={!!g.logy} onChange={e => maj({ logy: e.target.checked })}/> Ordonnée en échelle logarithmique</label>
            <label className="tb-ge-case"><input type="checkbox" checked={g.res !== false} onChange={e => maj({ res: e.target.checked })}/> Écrire les résultats des modèles sous le graphique</label>
            <label className="tb-ge-case"><input type="checkbox" checked={!!g.ent} onChange={e => maj({ ent: e.target.checked })}/> La première case de chaque colonne choisie est un titre (ex. « V (mL) »)</label>
            {!vue || !vue.analyse ? <span className="tb-ge-champ">Taille sur la feuille
              <span className="tb-ge-plage">{[['Petit', 360, 260], ['Moyen', 460, 320], ['Grand', 620, 420]].map(([t, w, h]) => <button key={t} type="button" onClick={() => maj({ w, h })}>{t}</button>)}</span></span> : null}
          </div>
        </details>
      </div>}

      {onglet === 'modeliser' && <div className="tb-ge-corps">
        {calc.vide && <p className="gr-avert">Choisissez d’abord les données (onglet « Données »).</p>}
        {!calc.vide && nbModeles === 0 && calc.series.every(sr => !sr.modeles.length) && <p className="tb-ge-intro" data-intro-modeliser><Pic n="arrow"/><span>Un <b>modèle</b> est la courbe « idéale » qui passe au plus près de vos points. Choisissez sa forme : le tableur la trace et calcule ses valeurs.</span></p>}
        {calc.series.map((sr, k) => sr.cy && sr.s.x.length > 0 && <div key={k} className="tb-ge-bloc" data-modeles-serie={k}>
          {calc.series.filter(x => x.cy).length > 1 && <span className="tb-ge-sous" style={{ color: sr.couleur }}>{SYMBOLES[k % 4]} {nomSerie(sr)}</span>}
          {sr.modeles.length === 0 && <section className="tb-ge-etape tb-ge-afaire" data-choix-forme={k}>
            <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">1</span><b>Quelle forme a la courbe ?</b></div>
            <ChoixForme valeur="" onChoisir={a => majSerie(k, { ms: [...(g.s[k].ms || []), { modele: a, bmin: '', bmax: '' }] })}/>
          </section>}
          {sr.modeles.map(t => { const j = t.j, cible = `${k}:${j}`, m = (g.s[k].ms || [])[j], partiel = bornesCible === cible || !!(m.bmin || m.bmax), couleurM = sr.axe === 'd' ? sr.couleur : t.couleur; return <div key={j} className="tb-ge-modele" data-modele={cible} style={{ borderLeft: `5px solid ${couleurM}` }}>
            <div className="tb-ge-modele-tete">
              <b className="tb-ge-modele-nom"><span className="tb-ge-trait" style={{ background: couleurM }} aria-hidden="true"/>Modèle {j + 1} <span className="tb-ge-modele-leg">trait de cette couleur sur le graphique</span></b>
              <button type="button" className="tb-ge-retirer" onClick={() => { if (bornesCible === cible) setBornesCible(null); maj(e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ms: (x.ms || []).filter((_, b) => b !== j) } : x)), inter: undefined })); }} aria-label={`Retirer le modèle ${j + 1}`} title="Retirer ce modèle (le graphique et les données ne sont pas touchés)"><Pic n="trash"/> Retirer</button>
            </div>

            <section className="tb-ge-etape tb-ge-fait" data-etape-forme aria-label="Forme de la courbe">
              <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">1</span><b>Forme de la courbe</b></div>
              <ChoixForme valeur={m.modele} onChoisir={a => majModele(k, j, { modele: a })} nomModele={`Modèle ${j + 1} de ${sr.cy.nom}`}/>
              {m.modele === 'libre' && <ModeleLibreChamps m={m} sr={sr} maj={p => majModele(k, j, p)}/>}
            </section>

            <section className="tb-ge-etape tb-ge-fait" data-etape-points aria-label="Points utilisés pour le modèle">
              <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">2</span><b>Points utilisés</b><span className="tb-ge-etape-aide">{t.pl.active ? `${t.pl.sous.x.length} sur ${sr.s.x.length}` : `${sr.s.x.length} sur ${sr.s.x.length}`}</span></div>
              <div className="tb-ge-allures tb-ge-deux" role="radiogroup" aria-label="Points utilisés">
                <button type="button" role="radio" aria-checked={!partiel} className={!partiel ? 'tb-actif' : ''} onClick={() => { if (bornesCible === cible) setBornesCible(null); majModele(k, j, { bmin: '', bmax: '' }); }} data-points-tous><span>Tous les points</span></button>
                <button type="button" role="radio" aria-checked={partiel} className={partiel ? 'tb-actif' : ''} onClick={() => setBornesCible(cible)} data-points-partie><span>Une partie seulement</span></button>
              </div>
              {partiel && <>
                <p className="tb-ge-etape-aide" data-aide-bornes><Pic n="pin"/> Sur le graphique, faites glisser les <b>deux traits verticaux</b> : seuls les points entre les deux sont utilisés.</p>
                <div className="tb-ge-plage">de <input className="gr-in tb-ge-borne" value={m.bmin || ''} onChange={e => majModele(k, j, { bmin: e.target.value })} placeholder="début" aria-label={`Modèle ${j + 1} : début de la plage`}/> à
                  <input className="gr-in tb-ge-borne" value={m.bmax || ''} onChange={e => majModele(k, j, { bmax: e.target.value })} placeholder="fin" aria-label={`Modèle ${j + 1} : fin de la plage`}/> <span className="gr-note">{sr.cx.unite}</span>
                  <button type="button" className="tb-ge-lien" onClick={() => { setBornesCible(null); majModele(k, j, { bmin: '', bmax: '' }); }}>revenir à tous les points</button></div>
              </>}
              {sr.exclus.some(Boolean) && <p className="gr-note" data-points-ecartes>{(n => `${n} point${n > 1 ? 's' : ''} écarté${n > 1 ? 's' : ''} (croix) : exclu${n > 1 ? 's' : ''} du modèle. On n’écarte un point que pour une raison identifiée, à signaler dans le compte rendu.`)(sr.exclus.filter(Boolean).length)}</p>}
            </section>

            <section className={'tb-ge-etape ' + (t.m ? 'tb-ge-fait' : 'tb-ge-afaire')} data-etape-resultat aria-label="Résultat du modèle">
              <div className="tb-ge-etape-tete"><span className="tb-ge-num" aria-hidden="true">{t.m ? '3' : '!'}</span><b>Résultat</b><span className="tb-ge-etape-aide">calculé par le tableur</span></div>
              {t.m ? <>
                <PanneauResultat id={t.id} modele={t.m} cx={sr.cx} cy={sr.cy} titre={`${NOM_MODELE[t.id] || t.id}`} couleur={couleurM}/>
                <details className="tb-ge-details"><summary>Le modèle convient-il ? Écarts et hypothèses du calcul</summary>
                  <Residus s={sr.s} r={sr.s.x.map((xx, i) => sr.s.y[i] - t.m.f(xx))} dedans={t.pl.dedans} sr={t.m.sr} cx={sr.cx} cy={sr.cy} logx={!!g.logx}/>
                  <HypothesesModele id={t.id} s={t.pl.sous} m={t.m} plage={{ ...t.pl, total: sr.s.x.length }}/>
                </details>
                {t.id === 'affine' && <EncartIncertitude g={g} t={t} sous={t.pl.sous} cx={sr.cx} cy={sr.cy} cle={cible} maj={maj}/>}
              </> : <p className="gr-avert">{t.erreur || 'Pas assez de points dans cette plage pour ce modèle.'}</p>}
            </section>
          </div>; })}
          {sr.modeles.length > 0 && sr.modeles.length < MODELES_PAR_SERIE && <button type="button" className="tb-ge-ajout" onClick={() => majSerie(k, { ms: [...(g.s[k].ms || []), { modele: 'affine', bmin: '', bmax: '' }] })}>＋ Essayer un autre modèle{calc.series.filter(x => x.cy).length > 1 ? ` pour ${sr.cy.nom}` : ''} <span className="gr-note">(pour comparer)</span></button>}
        </div>)}
        {eligiblesI.length >= 2 && iA >= 0 && iB >= 0 && calc.inter && <PanneauIntersection tous={tousI} iA={iA} iB={iB} eligibles={eligiblesI} croisement={calc.inter}
          cx={calc.cx} cy={calc.series[tousI[iA].k].cy} s={calc.series[tousI[iA].k].s} onChoix={(a, b) => maj({ inter: [tousI[a].cle, tousI[b].cle] })}/>}
      </div>}

      <div className="tb-ge-actions">
        {crCache ? null : !mods.length ? <button type="button" className="tb-ge-cr" onClick={() => onAction('rapport')} title={cr ? 'Ajouter ce graphique à mon compte rendu' : 'Ouvre le traitement de texte et y place ce graphique'}><Pic n={cr ? 'plus' : 'file'}/> Au compte rendu</button>
          : <MenuPoints titre="Ajouter au compte rendu" classe="tb-ge-menu-cr" etiquette={<><Pic n="plus"/> Au compte rendu ▾</>}>
            <button type="button" data-ferme onClick={() => onAction('rapport')}><Pic n="chartup"/> Le graphique</button>
            {mods.map(({ t, sr }) => { const nom = `${NOM_MODELE[t.id] || t.id} de ${sr.cy.nom}`; return [
              <button key={`r${t.cle}`} type="button" data-ferme onClick={() => onAction(`rapport-resultats:${t.k}:${t.j}`)}><Pic n="table"/> Résultats : {nom}</button>,
              <button key={`e${t.cle}`} type="button" data-ferme onClick={() => onAction(`rapport-ecarts:${t.k}:${t.j}`)}><Pic n="bars"/> Écarts au modèle : {nom}</button>]; })}
          </MenuPoints>}
        <MenuPoints titre="Autres actions sur le graphique" classe="tb-ge-plus">
          {vue && vue.large && (vue.analyse
            ? <button type="button" data-ferme onClick={() => vue.basculer(false)}><Pic n="table"/> Poser le graphique sur la feuille</button>
            : <button type="button" data-ferme onClick={() => vue.basculer(true)}><Pic n="chartup"/> Afficher le graphique à côté du tableau</button>)}
          <button type="button" data-ferme onClick={() => onAction('imprimer')}><Pic n="printer"/> Imprimer (ou PDF)</button>
          <button type="button" data-ferme className="tb-ge-pp-danger" onClick={() => onAction('supprimer')}><Pic n="trash"/> Supprimer le graphique</button>
        </MenuPoints>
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
