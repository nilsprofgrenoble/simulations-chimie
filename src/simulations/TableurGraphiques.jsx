// ════════════════════════════════════════════════════════════════════════════
//  TABLEUR — GRAPHIQUES POSÉS SUR LA FEUILLE ET LEUR ÉDITEUR (dans l'esprit de Google Sheets)
//  • ObjetGraphique : le graphique sur la feuille (déplacer, redimensionner, supprimer, modifier).
//  • EditeurGraphique : panneau latéral « Configurer / Personnaliser / Modéliser ».
//    « Modéliser » reprend les outils du grapheur : modèles sur une partie des points, incertitudes-types,
//    écarts, hypothèses, intersection de deux droites (dosage conductimétrique).
//  Données et calculs : tableurGraphiques.js (testé). Dessin : Graphique du grapheur (mêmes conventions).
// ════════════════════════════════════════════════════════════════════════════
import { useCompteRendu } from "./compteRenduContexte";
import { useState, useRef } from 'react';
import { Graphique, PanneauResultat, PanneauIntersection, HypothesesModele, Residus } from './Grapheur';
import { MODELES_GRAPHIQUE, SERIES_MAX, MODELES_PAR_SERIE, lirePlage } from './tableurGraphiques';
import { ecrire, ecrireAvecIncertitude } from './grapheurModele';
import { construireTangentes, indexProche, ecartPenteB } from '../methodeTangentes.js';
import { Pic } from '../Pictos';

const nomAxe = c => (c.unite ? `${c.nom} (${c.unite})` : c.nom);
const SYMBOLES = ['●', '■', '◆', '▲'];
const NOM_MODELE = Object.fromEntries(MODELES_GRAPHIQUE);
export const LARGEUR_MIN_G = 240, HAUTEUR_MIN_G = 180;

// Courbes au format du Graphique du grapheur
function courbesDe(g, calc) {
  return calc.series.filter(sr => sr.cy && sr.s.x.length && !(g.s[sr.k] || {}).cache).map((sr, i) => ({   // série masquée (œil) : gardée, pas tracée
    key: `s${sr.k}`, s: sr.s, c: { nom: sr.cy.nom, unite: sr.cy.unite }, cx: { nom: sr.cx.nom, unite: sr.cx.unite },   // chaque courbe a son abscisse (commune, ou propre à la série)
    couleur: sr.couleur, forme: sr.k % 4, mode: (g.s[sr.k] || {}).type || g.type || 'nuage', pts: g.pts !== false, axe: sr.axe, principale: i === 0,   // tracé : celui de la série, sinon celui du graphique
    mods: sr.axe === 'd' ? sr.modeles.filter(t => t.m).map(t => ({ m: t.m, lo: t.pl.lo, hi: t.pl.hi, active: t.pl.active })) : [],
  }));
}
// Modèles des séries de l'axe de gauche : chacun dans sa couleur (ceux de l'axe de droite suivent la couleur de leur série)
const modelesGauche = calc => calc.series.filter(sr => sr.cy && sr.axe !== 'd').flatMap(sr => sr.modeles).filter(t => t.m).map(t => ({ m: t.m, lo: t.pl.lo, hi: t.pl.hi, active: t.pl.active, couleur: t.couleur }));
// Paramètres d'un modèle, en court (légende sous le graphique)
function resumeModele(id, m) {
  const e = v => ecrire(v, 3);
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
// integre : graphique affiché dans la vue d'analyse (à côté du tableau), à la taille du panneau, sans déplacement ni poignées
export function ObjetGraphique({ g, calc, z, gid, choisi, edite, bornes, onChoisir, onGeo, onModifier, onAction, onPoser, integre = false, largeur, hauteur }) {
  const cr = useCompteRendu();
  const [geo, setGeo] = useState(null);   // position / taille pendant un glissement (enregistrée au lâcher)
  const glis = useRef(null);
  const [rt, setRt] = useState(false), [survol, setSurvol] = useState(null), [fixe, setFixe] = useState(null);   // réticule : lecture d'un point (survol à la souris, clic pour le garder)
  const [tg, setTg] = useState(false);   // méthode des tangentes : outil ouvert ou non (la construction elle-même est enregistrée dans le graphique : g.tg = { c: clé de la série, xa, xb })
  const x = integre ? 0 : geo ? geo.x : g.x, y = integre ? 0 : geo ? geo.y : g.y, w = integre ? largeur : geo ? geo.w : g.w, h = integre ? hauteur : geo ? geo.h : g.h;
  const courbes = calc.vide ? [] : courbesDe(g, calc);
  const legende = courbes.length > 1;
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
      {legende && <div className="tb-graph-legende">{courbes.map(c => <span key={c.key} style={{ color: c.couleur }}>{SYMBOLES[c.forme]} <span>{nomAxe(c.c)}{c.axe === 'd' ? ' (axe de droite)' : ''}</span></span>)}</div>}
      {calc.vide ? <div className="tb-graph-vide" style={{ height: hSvg }}>{edite ? 'Choisissez les données dans l’éditeur, à droite : la plage de l’axe horizontal (X) et au moins une série.' : 'Graphique sans données : double-cliquez pour choisir les colonnes.'}</div>
        : <Graphique gid={gid} courbes={courbes} modele={null} bornes={null} supModeles={modelesGauche(calc)}
          inter={calc.inter && !calc.inter.parallele && isFinite(calc.inter.x) ? { x: calc.inter.x, y: calc.inter.y, texte: `${calc.cx.nom}* = ${ecrire(calc.inter.x, 4)}` } : null}
          logx={!!g.logx} logy={!!g.logy} xVals={courbes.flatMap(c => c.s.x)} outil={bornes ? 'bornes' : tg ? 'tangentes' : rt ? 'reticule' : null} aimant={rt && !tg} tgs={rtg} survol={ptLu ? { ...ptLu, graphe: gid } : null}
          onPoser={pt => { if (tg && !bornes) { if (pt.ck != null && pt.ci != null && courbes[pt.ck]) { const c = courbes[pt.ck], xp = c.s.x[pt.ci], b = g.tg && g.tg.c === c.key ? g.tg : null;
              onGeo({ tg: b && b.xa != null ? (indexProche(c.s.x, b.xa) !== pt.ci ? { ...b, xb: xp } : b) : { c: c.key, xa: xp, xb: null } }); } } else if (rt) setFixe({ x: pt.x, y: pt.y, nom: pt.nom, unite: pt.unite }); else onPoser && onPoser(pt.x); }} onSurvol={p => setSurvol(p ? { x: p.x, y: p.y, nom: p.nom, unite: p.unite } : null)} largeur={wSvg} hauteur={hSvg}
          titreX={g.tx || ''} titreY={g.ty || ''} classe="tb-graph-svg"/>}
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
function ChampPlage({ valeur, onChange, onChoisir, actif, label, nom }) {
  const ok = !valeur || !!lirePlage(valeur);
  return <span className="tb-ge-plage">
    {nom && <b className="tb-ge-plage-nom" title="Titre de la colonne choisie">{nom}</b>}
    <input className={'gr-in' + (ok ? '' : ' tb-ge-faux')} value={valeur || ''} onChange={e => onChange(e.target.value.toUpperCase())} aria-label={label} placeholder="ex. A1:A12" spellCheck={false}/>
    <button type="button" className={'tb-ge-choisir' + (actif ? ' tb-actif' : '')} onClick={onChoisir} title="Puis sélectionner les cellules dans le tableau (cliqué-glissé)" aria-label={`${label} : sélectionner dans le tableau`}><Pic n="table"/> {actif ? 'Sélection en cours…' : 'Choisir dans le tableau'}</button>
  </span>;
}

export function EditeurGraphique({ g, calc, maj, choix, setChoix, bornesCible, setBornesCible, onAction }) {
  const cr = useCompteRendu();
  const [onglet, setOnglet] = useState('configurer');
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
          <ChampPlage valeur={g.px} nom={calc.cx && g.ent ? nomAxe(calc.cx) : ''} label="Plage de l’axe X" actif={choix === 'x'} onChange={v => maj({ px: v })} onChoisir={() => setChoix(choix === 'x' ? null : 'x')}/>
          {(g.s || []).length === 1 && g.px && g.s[0].p && !g.s[0].px && <button type="button" className="tb-ge-lien" data-echanger-axes onClick={() => maj(e => ({ px: e.s[0].p, s: [{ ...e.s[0], p: e.px, pu: undefined, ms: (e.s[0].ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) }], inter: undefined }))}
            title="L’abscisse devient l’ordonnée et inversement">⇄ Échanger les deux axes</button>}</div>
        <div className="tb-ge-champ"><span><b>Axe vertical (ordonnée)</b> <span className="gr-note">· la ou les grandeurs mesurées</span></span>
          {(g.s || []).map((sr, k) => { const c = calc.series[k]; return <div key={k} className="tb-ge-serie" data-serie={k}>
            <span className="tb-ge-pastille" style={{ color: c.couleur }} aria-hidden="true">{SYMBOLES[k % 4]}</span>
            <span className="tb-ge-nom">{nomSerie(c)}{c.cy && <span className="gr-note"> · {c.s.x.length} point{c.s.x.length > 1 ? 's' : ''}</span>}</span>
            <ChampPlage valeur={sr.p} label={`Plage de la série ${k + 1}`} actif={choix === k} onChange={v => majSerie(k, { p: v })} onChoisir={() => setChoix(choix === k ? null : k)}/>
            <span className="tb-ge-reglages">
            <select className="gr-select" value={sr.axe === 'd' ? 'd' : 'g'} onChange={e => majSerie(k, { axe: e.target.value })} aria-label={`Axe de la série ${k + 1}`}><option value="g">échelle de gauche</option><option value="d">échelle de droite</option></select>
            <select className="gr-select" value={sr.type || ''} onChange={e => majSerie(k, { type: e.target.value || undefined })} aria-label={`Tracé de la série ${k + 1}`} title="Tracé de cette courbe seulement">
              <option value="">tracé du graphique</option><option value="nuage">points seuls</option><option value="segments">segments</option><option value="lissee">courbe lissée</option></select>
            <button type="button" className={'tb-ge-oeil' + (sr.cache ? ' tb-ge-oeil-off' : '')} onClick={() => majSerie(k, { cache: sr.cache ? undefined : true })} aria-pressed={!sr.cache}
              title={sr.cache ? 'Courbe masquée : cliquer pour la montrer' : 'Masquer cette courbe sans la supprimer'} aria-label={sr.cache ? `Montrer la série ${k + 1}` : `Masquer la série ${k + 1}`}><Pic n="eye"/></button></span>
            <button type="button" className="tb-ge-x" onClick={() => maj(e => ({ s: e.s.filter((_, j) => j !== k), inter: undefined }))} aria-label={`Retirer la série ${k + 1}`} title="Retirer cette série"><Pic n="x"/></button>
            {k > 0 && (sr.px || choix === `x:${k}` ? <div className="tb-ge-incert" data-abscisse-serie={k}><span className="gr-note">Abscisse propre à cette courbe : chaque valeur de la courbe va avec celle de la même ligne dans cette colonne</span>
              <ChampPlage valeur={sr.px || ''} label={`Abscisse de la série ${k + 1}`} actif={choix === `x:${k}`} onChange={v => majSerie(k, { px: v || undefined })} onChoisir={() => setChoix(choix === `x:${k}` ? null : `x:${k}`)}/>
              {sr.px && <button type="button" className="tb-ge-lien" onClick={() => majSerie(k, { px: undefined, ms: (sr.ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) })}>Revenir à l’abscisse commune</button>}</div>
              : <button type="button" className="tb-ge-lien" data-abscisse-propre={k} onClick={() => setChoix(`x:${k}`)} title="Pour une courbe mesurée à d’autres instants ou d’autres volumes que la première">Cette courbe a sa propre abscisse…</button>)}
            {k === 0 && <div className="tb-ge-incert"><span className="gr-note">Barres d’incertitude (facultatif) : colonne des incertitudes sur cette grandeur</span>
              <ChampPlage valeur={sr.pu || ''} label="Plage des incertitudes" actif={choix === 'u'} onChange={v => majSerie(k, { pu: v || undefined })} onChoisir={() => setChoix(choix === 'u' ? null : 'u')}/></div>}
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
              <select className="gr-select" value={m.modele} onChange={e => majModele(k, j, { modele: e.target.value })} aria-label={`Modèle ${j + 1} de ${sr.cy.nom}`}>{MODELES_GRAPHIQUE.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
              <button type="button" className="tb-ge-x" onClick={() => { if (bornesCible === cible) setBornesCible(null); maj(e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ms: (x.ms || []).filter((_, b) => b !== j) } : x)), inter: undefined })); }} aria-label={`Retirer le modèle ${j + 1}`} title="Retirer ce modèle"><Pic n="x"/></button>
            </div>
            <div className="tb-ge-plage">points de {sr.cx.nom} =
              <input className="gr-in tb-ge-borne" value={m.bmin || ''} onChange={e => majModele(k, j, { bmin: e.target.value })} placeholder="début" aria-label={`Modèle ${j + 1} : début de la plage`}/> à
              <input className="gr-in tb-ge-borne" value={m.bmax || ''} onChange={e => majModele(k, j, { bmax: e.target.value })} placeholder="fin" aria-label={`Modèle ${j + 1} : fin de la plage`}/>
              <button type="button" className={bornesCible === cible ? 'tb-actif' : ''} onClick={() => setBornesCible(bornesCible === cible ? null : cible)} title="Cliquer deux fois sur le graphique : début puis fin de la plage"><Pic n="pin"/> Sur le graphique</button>
            </div>
            {bornesCible === cible && <p className="tb-tracer-guide"><Pic n="arrow"/> Cliquez sur le graphique au <b>début</b> puis à la <b>fin</b> de la zone de points à modéliser.</p>}
            <p className="gr-note">{t.pl.active ? `${t.pl.sous.x.length} point${t.pl.sous.x.length > 1 ? 's' : ''} sur ${sr.s.x.length} utilisés.` : `Tous les points (${sr.s.x.length}) sont utilisés. Laissez vide pour tout prendre.`}</p>
            {t.m ? <>
              <PanneauResultat id={t.id} modele={t.m} cx={sr.cx} cy={sr.cy} titre={`Résultat — modèle ${j + 1}`} couleur={sr.axe === 'd' ? sr.couleur : t.couleur}/>
              <details className="tb-ge-details"><summary>Écarts au modèle et hypothèses du calcul</summary>
                <Residus s={sr.s} r={sr.s.x.map((xx, i) => sr.s.y[i] - t.m.f(xx))} dedans={t.pl.dedans} sr={t.m.sr} cx={sr.cx} cy={sr.cy} logx={!!g.logx}/>
                <HypothesesModele id={t.id} s={t.pl.sous} m={t.m} plage={{ ...t.pl, total: sr.s.x.length }}/>
              </details>
            </> : <p className="gr-avert">Pas assez de points dans cette plage pour ce modèle.</p>}
          </div>; })}
          {sr.modeles.length < MODELES_PAR_SERIE && <button type="button" className="tb-ge-ajout" onClick={() => majSerie(k, { ms: [...(g.s[k].ms || []), { modele: 'affine', bmin: '', bmax: '' }] })}>＋ Ajouter un modèle à {sr.cy.nom}</button>}
        </details>)}
        {eligiblesI.length >= 2 && iA >= 0 && iB >= 0 && calc.inter && <PanneauIntersection tous={tousI} iA={iA} iB={iB} eligibles={eligiblesI} croisement={calc.inter}
          cx={calc.cx} cy={calc.series[tousI[iA].k].cy} s={calc.series[tousI[iA].k].s} onChoix={(a, b) => maj({ inter: [tousI[a].cle, tousI[b].cle] })}/>}
      </div>}

      <div className="tb-tracer-btn tb-ge-actions">
        <button type="button" onClick={() => onAction('rapport')} title={cr ? 'Ajouter ce graphique à mon compte rendu' : 'Ouvre le traitement de texte et y place ce graphique'}><Pic n={cr ? 'plus' : 'file'}/> {cr ? 'Au compte rendu' : 'Au compte rendu'}</button>
        <button type="button" onClick={() => onAction('imprimer')} title="Imprimer ce graphique seul (ou l’enregistrer en PDF)"><Pic n="printer"/> Imprimer</button>
        <button type="button" onClick={() => onAction('supprimer')}><Pic n="trash"/> Supprimer</button>
      </div>
    </div>
  );
}
