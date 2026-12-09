// ════════════════════════════════════════════════════════════════════════════
//  ÉDITEUR DE DESSIN du compte rendu : fenêtre par-dessus le document, sur le modèle des éditeurs de schémas de laboratoire
//  (bibliothèque de matériel à gauche, dessin au centre, propriétés de la sélection à droite).
//  • Bibliothèque : matériel classé par rubriques (texteDessin.js, dessins propres au site), recherche ; clic = au centre de la vue, ou glisser-déposer.
//  • Outils : sélection, ligne, flèche, rectangle, rectangle arrondi, ellipse, triangle, texte, crayon ; image importée (3 au plus).
//  • Propriétés : liquide (couleur, niveau), rotation et retournement, couleurs, épaisseur, pointillés, flèches, texte (taille, gras,
//    formules chimiques automatiques : H2O → H₂O), plans, alignement de plusieurs éléments, dupliquer, supprimer.
//  • Sélection : clic, Maj+clic, cadre tiré sur le fond, Ctrl+A ; poignées (redimensionner, tourner) ; grille aimantée ; zoom.
//  À l'enregistrement, le dessin est recadré sur son contenu. Modèle et image : texteDessin.js.
// ════════════════════════════════════════════════════════════════════════════
import { useState, useRef, useEffect, useLayoutEffect, useCallback, memo } from 'react';
import { createPortal } from 'react-dom';
import { dessinSur, elementSvg, boite, boiteVue, boiteTexte, simplifier, formuleChimique, emboiter, pointsTuyau, VERRERIE, CATEGORIES, ELEMENTS_MAX, IMAGES_MAX, IMAGE_DESSIN_MAX } from './texteDessin';
import { MONTAGES, fabriquerMontage } from './texteMontages';
import { reduireImage } from './texteImage';
import { Pic } from '../Pictos';
import './EditeurDessin.css';

const W0 = 900, H0 = 560, GRILLE = 10;
const COULEURS = [['Noir', '#111827'], ['Gris', '#6b7280'], ['Rouge', '#dc2626'], ['Orange', '#ea580c'], ['Vert', '#15803d'], ['Bleu', '#1d4ed8'], ['Violet', '#7c3aed'], ['Blanc', '#ffffff']];
const FONDS = [['Aucun', ''], ['Bleu clair (eau)', '#bfdbfe'], ['Bleu', '#60a5fa'], ['Violet (permanganate)', '#c084fc'], ['Rose', '#f9a8d4'], ['Jaune', '#fde68a'], ['Orange', '#fdba74'], ['Rouge', '#f87171'], ['Vert clair', '#bbf7d0'], ['Vert', '#4ade80'], ['Gris clair', '#e5e7eb'], ['Marron', '#a16207']];
const EPAISSEURS = [1, 2, 3, 5, 8];
const TAILLES = [12, 14, 18, 24, 32, 44];
const SYMBOLES = ['₀', '₁', '₂', '₃', '₄', '⁺', '⁻', '²⁺', '³⁺', '²⁻', '→', '⇌', '°', 'α', 'λ', 'Δ', 'µ', '·'];
const OUTILS = [
  ['sel', 'Sélectionner, déplacer, redimensionner, tourner', <svg key="s" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 3 L15 11 L10.5 11.6 L13 17 L11 17.8 L8.6 12.4 L5 15 Z" fill="currentColor"/></svg>],
  ['ligne', 'Ligne (Maj : droite à 45°)', <svg key="l" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 16 L16 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>],
  ['fleche', 'Flèche (légende, sens d’un écoulement)', <svg key="f" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 16 L14 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M16 4 L9 6 L14 11 Z" fill="currentColor"/></svg>],
  ['rect', 'Rectangle', <svg key="r" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="14" height="10" fill="none" stroke="currentColor" strokeWidth="2"/></svg>],
  ['arrondi', 'Rectangle arrondi', <svg key="a" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="14" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="2"/></svg>],
  ['ellipse', 'Ellipse (cercle avec Maj)', <svg key="e" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><ellipse cx="10" cy="10" rx="7" ry="5.5" fill="none" stroke="currentColor" strokeWidth="2"/></svg>],
  ['triangle', 'Triangle', <svg key="t" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 4 L17 16 L3 16 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>],
  ['texte', 'Texte, légende (formules chimiques : H2O → H₂O)', <span key="x" style={{ fontWeight: 800, fontFamily: 'serif', fontSize: 17 }}>T</span>],
  ['tuyau', 'Tuyau souple (eau, vide, câble) : tirer d’un bout à l’autre, puis courber par la poignée du milieu', <svg key="u" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 5 Q10 22 17 5" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round"/><path d="M3 5 Q10 22 17 5" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round"/></svg>],
  ['trait', 'Crayon (main levée)', <svg key="c" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 14 C6 6 9 16 12 9 S16 7 17 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>],
];
const TACTILE = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;   // doigt : poignées et tolérance plus grandes
const ROTATIFS = ['rect', 'arrondi', 'ellipse', 'triangle', 'texte', 'verre', 'image'];
const copie = x => JSON.parse(JSON.stringify(x));
const rad = d => d * Math.PI / 180;
const tourner = (x, y, cx, cy, deg) => { const a = rad(deg), c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
const dist2Segment = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); const qx = x1 + t * dx - px, qy = y1 + t * dy - py; return qx * qx + qy * qy; };
// L'élément sous le point (le plus au-dessus d'abord) ; rotation comprise
function toucher(el, x, y, tol) {
  for (let i = el.length - 1; i >= 0; i--) {
    const e = el[i], m = tol + (e.e || 2) / 2;
    if (e.t === 'ligne') { if (dist2Segment(x, y, e.x1, e.y1, e.x2, e.y2) <= m * m) return i; continue; }
    if (e.t === 'trait') { for (let k = 2; k < e.pts.length; k += 2) if (dist2Segment(x, y, e.pts[k - 2], e.pts[k - 1], e.pts[k], e.pts[k + 1]) <= m * m) return i; continue; }
    if (e.t === 'tuyau') { const P = pointsTuyau(e), mm = m + e.e + 2; for (let k = 1; k < P.length; k++) if (dist2Segment(x, y, P[k - 1][0], P[k - 1][1], P[k][0], P[k][1]) <= mm * mm) return i; continue; }
    const b = boite(e);
    let [px, py] = [x, y];
    if (e.rot) [px, py] = tourner(x, y, b.x + b.w / 2, b.y + b.h / 2, -e.rot);
    if (px >= b.x - tol && px <= b.x + b.w + tol && py >= b.y - tol && py <= b.y + b.h + tol) return i;
  }
  return -1;
}
function remettreDans(e, b0, b1) {
  const sx = b0.w ? b1.w / b0.w : 1, sy = b0.h ? b1.h / b0.h : 1, X = v => b1.x + (v - b0.x) * sx, Y = v => b1.y + (v - b0.y) * sy;
  if (e.t === 'trait') return { ...e, pts: e.pts.map((v, i) => Math.round((i % 2 ? Y(v) : X(v)) * 10) / 10) };
  if (e.t === 'ligne') return { ...e, x1: X(e.x1), y1: Y(e.y1), x2: X(e.x2), y2: Y(e.y2) };
  if (e.t === 'tuyau') return { ...e, x1: X(e.x1), y1: Y(e.y1), x2: X(e.x2), y2: Y(e.y2), qx: X(e.qx), qy: Y(e.qy) };
  return { ...e, x: b1.x, y: b1.y, w: Math.max(4, b1.w), h: Math.max(4, b1.h) };
}
const deplacerEl = (e, dx, dy) => (e.t === 'tuyau' ? { ...e, x1: e.x1 + dx, y1: e.y1 + dy, x2: e.x2 + dx, y2: e.y2 + dy, qx: e.qx + dx, qy: e.qy + dy } : e.t === 'ligne' ? { ...e, x1: e.x1 + dx, y1: e.y1 + dy, x2: e.x2 + dx, y2: e.y2 + dy } : e.t === 'trait' ? { ...e, pts: e.pts.map((v, i) => Math.round((v + (i % 2 ? dy : dx)) * 10) / 10) } : { ...e, x: e.x + dx, y: e.y + dy });
const boiteGroupe = (l, vue = true) => { if (!l.length) return null; const bs = l.map(vue ? boiteVue : boite); const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y)); return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y }; };
const arrondir = e => { const o = { ...e }; for (const k of ['x', 'y', 'w', 'h', 'x1', 'y1', 'x2', 'y2', 'qx', 'qy', 'rot']) if (typeof o[k] === 'number') o[k] = Math.round(o[k] * 10) / 10; return o; };
// Recadrage à l'enregistrement : le dessin commence à 12 unités de son contenu
function recadrer(el) {
  const bs = el.map(e => { const b = boiteVue(e), m = (e.t === 'tuyau' ? e.e * 2 + 5 : (e.e || 2)) + (e.t === 'ligne' && e.fl ? 12 : 0); return { x1: b.x - m, y1: b.y - m, x2: b.x + b.w + m, y2: b.y + b.h + m }; });
  const x0 = Math.min(...bs.map(b => b.x1)) - 12, y0 = Math.min(...bs.map(b => b.y1)) - 12, x1 = Math.max(...bs.map(b => b.x2)) + 12, y1 = Math.max(...bs.map(b => b.y2)) + 12;
  return { w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0), el: el.map(e => arrondir(deplacerEl(e, -x0, -y0))) };
}
// Un élément du dessin : redessiné seulement s'il change (sinon le navigateur perd le doigt posé dessus pendant un pincement)
const ElementDessin = memo(function ElementDessin({ x, i }) { return <g dangerouslySetInnerHTML={{ __html: elementSvg(x, i) }}/>; });
// Petite image d'un élément de la bibliothèque (étirée dans un carré, proportions gardées)
// (dessinée comme sur le dessin : même verre, liquide, robinet, graduations)
function Vignette({ k, v, taille = 40 }) {
  const h = v.hauteur || 160, w = h * v.ratio, L = Math.max(w, h) * 1.08 + 6;
  const e = { t: 'verre', v: k, c: '#111827', e: 2, x: 0, y: 0, w, h, ...(v.int ? { r: v.rdef || '#bfdbfe' } : v.sol ? { r: v.rdef || '#e5e7eb' } : {}) };
  return <svg viewBox={`${w / 2 - L / 2} ${h / 2 - L / 2} ${L} ${L}`} width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: elementSvg(e, 'vg-' + k) }}/>;
}
function Pastilles({ liste, val, onChoix, nom }) {
  return <div className="ed-pastilles" role="group" aria-label={nom}>{liste.map(([n, c]) =>
    <button key={n} type="button" className={'ed-pastille' + (val === c ? ' ed-on' : '')} title={n} aria-label={n} onClick={() => onChoix(c)} style={{ background: c || 'repeating-linear-gradient(45deg,#fff,#fff 3px,#e2e8f0 3px,#e2e8f0 5px)' }}/>)}</div>;
}
function Bibliotheque({ onPoser, actif }) {
  const [q, setQ] = useState('');
  const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const liste = Object.entries(VERRERIE).filter(([, v]) => !v.cache && (!q.trim() || n(v.nom).includes(n(q.trim()))));
  return <>
    <input className="ed-recherche" value={q} onChange={e => setQ(e.target.value)} placeholder="Chercher (burette, ballon…)" aria-label="Chercher du matériel"/>
    {CATEGORIES.map(([cat, titre]) => { const l = liste.filter(([, v]) => v.cat === cat); if (!l.length) return null; return (
      <details key={cat} className="ed-cat" open>
        <summary>{titre}</summary>
        <div className="ed-items">{l.map(([k, v]) => <button key={k} type="button" className={'ed-item' + (actif === k ? ' ed-on' : '')} draggable onDragStart={e => { e.dataTransfer.setData('text/plain', 'verre:' + k); e.dataTransfer.effectAllowed = 'copy'; }}
          onClick={() => onPoser(k)} title={`${v.nom} : cliquer pour l’ajouter, ou le glisser sur le dessin`} data-verre={k}><Vignette k={k} v={v}/><span>{v.nom}</span></button>)}</div>
      </details>); })}
  </>;
}

export default function EditeurDessin({ initial, onValider, onAnnuler }) {
  const d0 = initial ? dessinSur(initial) : null;
  const [el, setEl] = useState(() => (d0 ? copie(d0.el) : []));
  const [taille, setTaille] = useState(() => ({ w: Math.max(W0, d0 ? d0.w + 40 : 0), h: Math.max(H0, d0 ? d0.h + 40 : 0) }));
  const [outil, setOutil] = useState('sel');
  const [sel, setSel] = useState([]);
  const [style, setStyle] = useState({ c: '#111827', e: 2, r: '', p: 0, ts: 18, b: 0, ch: 1 });
  const [histo, setHisto] = useState({ passe: [], futur: [] });
  const [ecrit, setEcrit] = useState(null);
  const [temp, setTemp] = useState(null), [cadre, setCadre] = useState(null);
  const [zFit, setZFit] = useState(1), [zUser, setZUser] = useState(1), [aimant, setAimant] = useState(false);
  const [menu, setMenu] = useState(null), [msg, setMsg] = useState(''), [dernier, setDernier] = useState(null), [accroche, setAccroche] = useState(null);
  const z = zFit * zUser, zUserMax = Math.max(3, 3 / zFit);   // jusqu'à 300 % de la taille réelle, même sur un petit écran
  const plusGrand = v => Math.min(zUserMax, v * 1.25);
  const [pinceTic, setPinceTic] = useState(0);
  const pince = useRef(null), dernierTap = useRef(null), zoomRef = useRef({ zFit, zUser, zUserMax });
  const svgRef = useRef(null), zoneRef = useRef(null), glis = useRef(null), elRef = useRef(el), zoneTexte = useRef(null), fichier = useRef(null);
  useLayoutEffect(() => { elRef.current = el; }, [el]);
  useLayoutEffect(() => { zoomRef.current = { zFit, zUser, zUserMax }; }, [zFit, zUser, zUserMax]);
  const modifie = useRef(false);

  useLayoutEffect(() => {   // le dessin tient dans la largeur de sa zone (zoom « Ajuster »)
    const zo = zoneRef.current; if (!zo) return undefined;
    const maj = () => setZFit(Math.min(1, Math.max(0.3, (zo.clientWidth - 24) / taille.w)));
    maj();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(maj); ro.observe(zo); return () => ro.disconnect();
  }, [taille.w]);

  const memoriser = useCallback(avant => { modifie.current = true; setHisto(h => ({ passe: [...h.passe.slice(-60), avant], futur: [] })); }, []);
  const changer = useCallback(f => { const avant = elRef.current; const apres = f(copie(avant)); memoriser(avant); setEl(apres); }, [memoriser]);
  const annuler = () => setHisto(h => { if (!h.passe.length) return h; const prec = h.passe[h.passe.length - 1]; const cour = elRef.current; setEl(prec); setSel([]); return { passe: h.passe.slice(0, -1), futur: [cour, ...h.futur] }; });
  const retablir = () => setHisto(h => { if (!h.futur.length) return h; const suiv = h.futur[0]; const cour = elRef.current; setEl(suiv); setSel([]); return { passe: [...h.passe, cour], futur: h.futur.slice(1) }; });

  const versDessin = (cx, cy) => { const s = svgRef.current, m = s && s.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()); return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }; };
  const point = ev => versDessin(ev.clientX, ev.clientY);
  const aim = v => (aimant ? Math.round(v / GRILLE) * GRILLE : v);
  const centreVue = () => { const zo = zoneRef.current.getBoundingClientRect(), sv = svgRef.current.getBoundingClientRect(); const cx = Math.max(sv.left + 40, Math.min(sv.right - 40, zo.left + zo.width / 2)), cy = Math.max(sv.top + 40, Math.min(sv.bottom - 40, zo.top + zo.height / 2)); return versDessin(cx, cy); };

  // ── ajout d'un élément de la bibliothèque (au centre de la vue, ou là où il est déposé) ──
  const poserMateriel = (k, p = centreVue()) => {
    const v = VERRERIE[k]; if (!v || elRef.current.length >= ELEMENTS_MAX) return;
    const h = v.hauteur || 160, w = Math.round(h * v.ratio);
    const e = { t: 'verre', v: k, c: style.c, e: style.e, x: aim(p.x - w / 2), y: aim(p.y - h / 2), w, h };
    if (v.int) e.r = style.r || v.rdef || '#bfdbfe'; else if (v.sol) e.r = v.rdef || '#e5e7eb';
    const em = emboiter(e, elRef.current, 34); if (em) { e.x += em.dx; e.y += em.dy; }   // déposé près d'un autre élément : il s'emboîte
    changer(l => [...l, arrondir(e)]); setSel([elRef.current.length]); setOutil('sel'); setDernier(k); setMenu(null);
  };
  // ── montage tout fait : ajouté au centre de la vue, tout sélectionné (on le déplace d'un bloc) ──
  const poserMontage = k => {
    const m = fabriquerMontage(k); if (!m.length || elRef.current.length + m.length > ELEMENTS_MAX) return;
    const b = boiteGroupe(m), c = elRef.current.length ? centreVue() : { x: b.w / 2 + 30, y: b.h / 2 + 30 };
    const dx = Math.round(c.x - b.w / 2 - b.x), dy = Math.round(Math.max(20 - b.y, c.y - b.h / 2 - b.y));
    const n = elRef.current.length, ajout = m.map(e => arrondir(deplacerEl(e, dx, dy)));
    const fin = boiteGroupe(ajout); setTaille(t => ({ w: Math.min(1500, Math.max(t.w, Math.ceil(fin.x + fin.w + 30))), h: Math.min(1100, Math.max(t.h, Math.ceil(fin.y + fin.h + 30))) }));
    changer(l => [...l, ...ajout]); setSel(ajout.map((_, j) => n + j)); setOutil('sel'); setMenu(null);
    setMsg('');
  };
  const deposer = ev => { const t = ev.dataTransfer.getData('text/plain') || ''; if (!t.startsWith('verre:')) return; ev.preventDefault(); poserMateriel(t.slice(6), point(ev)); };

  // ── souris / doigt sur le dessin ──
  const appui = ev => {
    if (ev.button > 0 || !ev.isPrimary || pince.current) return;   // deuxième doigt : c'est un pincement (zoom), pas un tracé
    if (ecrit) { validerTexte(); return; }
    setMenu(null); setMsg('');
    const p = point(ev), tol = (TACTILE ? 12 : 6) / z, l = elRef.current;
    const poignee = ev.target.getAttribute && ev.target.getAttribute('data-poignee');
    try { svgRef.current.setPointerCapture(ev.pointerId); } catch { /* rien */ }
    if (poignee && sel.length) {
      const e0 = l[sel[0]];
      if (poignee === 'rot') { const b = boite(e0); glis.current = { mode: 'rot', cx: b.x + b.w / 2, cy: b.y + b.h / 2, avant: l, orig: copie(e0) }; return; }
      if (sel.length === 1 && (e0.t === 'ligne' || e0.t === 'tuyau')) { glis.current = { mode: 'bout', h: poignee, x0: p.x, y0: p.y, avant: l, orig: copie(e0) }; return; }
      if (sel.length === 1 && e0.rot) { glis.current = { mode: 'poigneeRot', h: poignee, x0: p.x, y0: p.y, avant: l, orig: copie(e0), b0: boite(e0) }; return; }
      glis.current = { mode: 'poignee', h: poignee, x0: p.x, y0: p.y, avant: l, origs: sel.map(i => copie(l[i])), b0: boiteGroupe(sel.map(i => l[i]), false) };
      return;
    }
    if (outil === 'sel') {
      const i = toucher(l, p.x, p.y, tol);
      if (i < 0) { if (!ev.shiftKey) setSel([]); glis.current = { mode: 'cadre', x0: p.x, y0: p.y, plus: ev.shiftKey ? sel : [] }; setCadre({ x: p.x, y: p.y, w: 0, h: 0 }); return; }
      if (ev.pointerType === 'touch' && l[i].t === 'texte') {   // double toucher sur un texte : on le réécrit (le double-clic n'existe pas au doigt)
        const t0 = dernierTap.current; dernierTap.current = { i, t: ev.timeStamp };
        if (t0 && t0.i === i && ev.timeStamp - t0.t < 400) { setSel([i]); setEcrit({ i, txt: l[i].txt }); return; }
      }
      let s2 = sel;
      if (ev.shiftKey) s2 = sel.includes(i) ? sel.filter(k => k !== i) : [...sel, i];
      else if (!sel.includes(i)) s2 = [i];
      setSel(s2);
      if (s2.includes(i)) glis.current = { mode: 'bouger', x0: p.x, y0: p.y, avant: l, origs: s2.map(k => [k, copie(l[k])]), b0: boiteGroupe(s2.map(k => l[k])), bouge: false };
      return;
    }
    if (outil === 'texte') {
      const i = toucher(l, p.x, p.y, tol);
      if (i >= 0 && l[i].t === 'texte') { setSel([i]); setEcrit({ i, txt: l[i].txt }); return; }
      if (l.length >= ELEMENTS_MAX) return;
      const e = { t: 'texte', c: style.c, x: aim(p.x), y: aim(p.y), txt: '', ts: style.ts, ...(style.b ? { b: 1 } : {}), ...(style.ch ? { ch: 1 } : {}) };
      memoriser(l);
      setEl(x => [...x, e]); setSel([l.length]); setEcrit({ i: l.length, txt: '' });
      return;
    }
    if (l.length >= ELEMENTS_MAX) return;
    const x0 = aim(p.x), y0 = aim(p.y), base = { c: style.c, e: style.e, ...(style.p ? { p: 1 } : {}) };
    glis.current = { mode: 'creer', x0, y0, avant: l };
    if (outil === 'tuyau') setTemp({ t: 'tuyau', c: '#475569', e: style.e, r: '#e0f2fe', x1: x0, y1: y0, x2: x0, y2: y0, qx: x0, qy: y0 });
    else if (outil === 'ligne' || outil === 'fleche') setTemp({ t: 'ligne', ...base, x1: x0, y1: y0, x2: x0, y2: y0, ...(outil === 'fleche' ? { fl: 1 } : {}) });
    else if (outil === 'trait') setTemp({ t: 'trait', ...base, pts: [p.x, p.y] });
    else setTemp({ t: outil, ...base, ...(style.r ? { r: style.r } : {}), x: x0, y: y0, w: 0, h: 0 });
  };
  const deplacer = ev => {
    const g = glis.current; if (!g || !ev.isPrimary) return;
    const p = point(ev), dx = p.x - g.x0, dy = p.y - g.y0, maj = ev.shiftKey;
    if (g.mode === 'creer') {
      setTemp(t => {
        if (!t) return t;
        if (t.t === 'ligne') { let x2 = aim(p.x), y2 = aim(p.y); if (maj) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), L = Math.hypot(dx, dy); x2 = g.x0 + L * Math.cos(a); y2 = g.y0 + L * Math.sin(a); } return { ...t, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10 }; }
        if (t.t === 'trait') return { ...t, pts: [...t.pts, p.x, p.y] };
        if (t.t === 'tuyau') { const x2 = aim(p.x), y2 = aim(p.y), L = Math.hypot(x2 - g.x0, y2 - g.y0); return { ...t, x2, y2, qx: (g.x0 + x2) / 2, qy: (g.y0 + y2) / 2 + L * 0.25 }; }   // le tuyau pend un peu
        let w = Math.abs(aim(p.x) - g.x0), h = Math.abs(aim(p.y) - g.y0); if (maj) w = h = Math.max(w, h);
        return { ...t, x: p.x < g.x0 ? g.x0 - w : g.x0, y: p.y < g.y0 ? g.y0 - h : g.y0, w, h };
      });
      return;
    }
    if (g.mode === 'cadre') { setCadre({ x: Math.min(g.x0, p.x), y: Math.min(g.y0, p.y), w: Math.abs(dx), h: Math.abs(dy) }); return; }
    if (g.mode === 'bouger') {
      if (!g.bouge && Math.hypot(dx, dy) * z < 3) return;
      g.bouge = true;
      let ddx = aim(g.b0.x + dx) - g.b0.x, ddy = aim(g.b0.y + dy) - g.b0.y;
      if (g.origs.length === 1 && g.origs[0][1].t === 'verre' && !maj) {   // emboîtement : un point compatible d'un autre élément est tout près (Maj : sans emboîtement)
        const [k0, o0] = g.origs[0], em = emboiter(deplacerEl(o0, ddx, ddy), elRef.current.filter((_, i) => i !== k0), 16 / Math.max(0.5, z));
        if (em) { ddx += em.dx; ddy += em.dy; setAccroche({ x: em.x, y: em.y }); } else setAccroche(null);
      }
      const m = new Map(g.origs.map(([k, o]) => [k, arrondir(deplacerEl(o, ddx, ddy))]));
      setEl(l => l.map((x, i) => m.get(i) || x));
      return;
    }
    if (g.mode === 'rot') {   // rotation par la poignée ronde : pas de 1°, 15° avec Maj (et 0 / 90 / 180 aimantés)
      let a = Math.atan2(p.y - g.cy, p.x - g.cx) * 180 / Math.PI + 90;
      if (a > 180) a -= 360;
      a = maj ? Math.round(a / 15) * 15 : Math.round(a);
      for (const c of [-180, -90, 0, 90, 180]) if (Math.abs(a - c) < 4) a = c;
      if (a === -180) a = 180;
      const i0 = sel[0]; setEl(l => l.map((x, i) => (i === i0 ? { ...x, rot: a || undefined } : x)));
      return;
    }
    if (g.mode === 'bout') { const o = g.orig, i0 = sel[0]; setEl(l => l.map((x, i) => (i === i0 ? arrondir(g.h === 'p1' ? { ...o, x1: aim(o.x1 + dx), y1: aim(o.y1 + dy) } : g.h === 'q' ? { ...o, qx: o.qx + dx, qy: o.qy + dy } : { ...o, x2: aim(o.x2 + dx), y2: aim(o.y2 + dy) }) : x))); return; }
    const garde = o => maj || ['verre', 'image'].includes(o.t);
    const nouvelleBoite = (b0, h, ldx, ldy, proportions) => {
      const b = { ...b0 };
      if (h.includes('w')) { b.x = b0.x + ldx; b.w = b0.w - ldx; }
      if (h.includes('e')) b.w = b0.w + ldx;
      if (h.includes('n')) { b.y = b0.y + ldy; b.h = b0.h - ldy; }
      if (h.includes('s')) b.h = b0.h + ldy;
      if (proportions && h.length === 2 && b0.w && b0.h) { const k = Math.max(b.w / b0.w, b.h / b0.h); const nw = b0.w * k, nh = b0.h * k; if (h.includes('w')) b.x = b0.x + b0.w - nw; if (h.includes('n')) b.y = b0.y + b0.h - nh; b.w = nw; b.h = nh; }
      if (b.w < 4) b.w = 4; if (b.h < 4) b.h = 4;
      return b;
    };
    if (g.mode === 'poigneeRot') {   // élément tourné : on redimensionne dans son propre repère, le coin opposé reste en place
      const o = g.orig, a = rad(o.rot), ldx = dx * Math.cos(a) + dy * Math.sin(a), ldy = -dx * Math.sin(a) + dy * Math.cos(a);
      const b = nouvelleBoite(g.b0, g.h, ldx, ldy, garde(o));
      const dcx = b.x + b.w / 2 - (g.b0.x + g.b0.w / 2), dcy = b.y + b.h / 2 - (g.b0.y + g.b0.h / 2);
      const [wx, wy] = [dcx * Math.cos(a) - dcy * Math.sin(a), dcx * Math.sin(a) + dcy * Math.cos(a)];
      const cx = g.b0.x + g.b0.w / 2 + wx, cy = g.b0.y + g.b0.h / 2 + wy;
      const i0 = sel[0]; setEl(l => l.map((x, i) => (i === i0 ? arrondir({ ...o, x: cx - b.w / 2, y: cy - b.h / 2, w: b.w, h: b.h }) : x)));
      return;
    }
    if (g.mode === 'poignee') {
      const b0 = g.b0, b = nouvelleBoite(b0, g.h, dx, dy, maj || (g.origs.length === 1 && garde(g.origs[0])) || g.origs.some(o => o.t === 'texte'));
      const sx = b0.w ? b.w / b0.w : 1, sy = b0.h ? b.h / b0.h : 1;
      const m = new Map(sel.map((k, j) => { const o = g.origs[j], bo = boite(o);
        if (o.t === 'texte') return [k, arrondir({ ...o, x: b.x + (bo.x - b0.x) * sx, y: b.y + (bo.y - b0.y) * sy, ts: Math.max(8, Math.min(72, Math.round(o.ts * sy))) })];
        return [k, arrondir(remettreDans(o, bo, { x: b.x + (bo.x - b0.x) * sx, y: b.y + (bo.y - b0.y) * sy, w: bo.w * sx, h: bo.h * sy }))]; }));
      setEl(l => l.map((x, i) => m.get(i) || x));
    }
  };
  const lacher = ev => {
    if (ev && ev.isPrimary === false) return;
    const g = glis.current; glis.current = null; setAccroche(null); if (!g) return;
    if (g.mode === 'creer') {
      let t = temp; setTemp(null); if (!t) return;
      if (t.t === 'trait') { t = { ...t, pts: simplifier(t.pts, 1.5 / z) }; if (t.pts.length < 4) return; }
      else if (t.t === 'ligne') { if (Math.hypot(t.x2 - t.x1, t.y2 - t.y1) < 4) t = { ...t, x2: t.x1 + 120, y2: t.y1 }; }
      else if (t.t === 'tuyau') { if (Math.hypot(t.x2 - t.x1, t.y2 - t.y1) < 4) t = { ...t, x2: t.x1 + 140, y2: t.y1, qx: t.x1 + 70, qy: t.y1 + 40 }; }
      else if (t.w < 4 || t.h < 4) t = { ...t, w: t.t === 'triangle' ? 100 : 120, h: t.t === 'rect' || t.t === 'arrondi' ? 70 : 90 };
      memoriser(g.avant);
      setEl(l => [...l, arrondir(t)]); setSel([elRef.current.length]);
      if (t.t !== 'trait') setOutil('sel');
      return;
    }
    if (g.mode === 'cadre') {
      const c = cadre; setCadre(null);
      if (c && c.w * z > 3 && c.h * z > 3) {
        const dedans = elRef.current.map((e, i) => { const b = boiteVue(e); return b.x <= c.x + c.w && b.x + b.w >= c.x && b.y <= c.y + c.h && b.y + b.h >= c.y ? i : -1; }).filter(i => i >= 0);
        setSel([...new Set([...g.plus, ...dedans])]);
      }
      return;
    }
    if (g.mode === 'bouger' && !g.bouge) return;
    memoriser(g.avant);
  };
  const doubleClic = ev => { const p = point(ev), i = toucher(elRef.current, p.x, p.y, (TACTILE ? 12 : 6) / z); if (i >= 0 && elRef.current[i].t === 'texte') { setSel([i]); setEcrit({ i, txt: elRef.current[i].txt }); } };

  // ── doigts : un doigt dessine ou déplace (sans faire défiler la page, iPhone compris) ; deux doigts zooment et font glisser la vue ──
  useEffect(() => {
    const s = svgRef.current; if (!s) return undefined;
    const ecart = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const milieu = t => ({ mx: (t[0].clientX + t[1].clientX) / 2, my: (t[0].clientY + t[1].clientY) / 2 });
    const debut = ev => {
      ev.preventDefault();
      if (ev.touches.length < 2) return;
      const g = glis.current; glis.current = null;   // le geste d'un doigt commencé est annulé
      if (g && g.avant && g.mode !== 'creer' && g.mode !== 'cadre' && (g.mode !== 'bouger' || g.bouge)) setEl(g.avant);
      setTemp(null); setCadre(null); setAccroche(null);
      const { zFit: zf, zUser: zu } = zoomRef.current, m = milieu(ev.touches), r = s.getBoundingClientRect(), zt = zf * zu;
      pince.current = { d0: ecart(ev.touches), zu0: zu, wx: (m.mx - r.left) / zt, wy: (m.my - r.top) / zt, ...m };
    };
    const bouge = ev => {
      ev.preventDefault();
      const P = pince.current; if (!P || ev.touches.length < 2) return;
      Object.assign(P, milieu(ev.touches));
      const { zUserMax: zm } = zoomRef.current;
      setZUser(Math.min(zm, Math.max(0.5, P.zu0 * ecart(ev.touches) / P.d0))); setPinceTic(t => t + 1);
    };
    const fin = ev => { if (ev.touches.length < 2) pince.current = null; };
    s.addEventListener('touchstart', debut, { passive: false }); s.addEventListener('touchmove', bouge, { passive: false });
    s.addEventListener('touchend', fin); s.addEventListener('touchcancel', fin);
    return () => { s.removeEventListener('touchstart', debut); s.removeEventListener('touchmove', bouge); s.removeEventListener('touchend', fin); s.removeEventListener('touchcancel', fin); };
  }, []);
  useLayoutEffect(() => {   // pendant le pincement, le point du dessin pris entre les doigts reste sous les doigts
    const P = pince.current, zo = zoneRef.current, s = svgRef.current; if (!P || !zo || !s) return;
    const r = s.getBoundingClientRect();
    zo.scrollLeft += r.left + P.wx * z - P.mx; zo.scrollTop += r.top + P.wy * z - P.my;
  }, [z, pinceTic]);

  // ── texte ──
  const validerTexte = useCallback(() => {
    setEcrit(ec => {
      if (!ec) return ec;
      setEl(l => { const e = l[ec.i]; let txt = ec.txt.replace(/\s+$/, ''); if (txt && e && e.ch) txt = formuleChimique(txt); return txt ? l.map((x, i) => (i === ec.i ? { ...x, txt } : x)) : l.filter((_, i) => i !== ec.i); });
      if (!ec.txt.trim()) setSel([]);
      modifie.current = true;
      return null;
    });
  }, []);
  useEffect(() => { if (ecrit && zoneTexte.current) zoneTexte.current.focus(); }, [ecrit && ecrit.i]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ── image importée ──
  const nbImages = el.filter(e => e.t === 'image').length;
  const importer = async ev => {
    const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    if (nbImages >= IMAGES_MAX) { setMsg(`Un dessin contient ${IMAGES_MAX} images au plus.`); return; }
    try {
      const src = await reduireImage(f, IMAGE_DESSIN_MAX, 600);
      const dim = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => ko(new Error('Image illisible.')); i.src = src; });
      const k = Math.min(1, 360 / dim.w, 260 / dim.h), w = Math.round(dim.w * k), h = Math.round(dim.h * k), c = centreVue();
      changer(l => [...l, { t: 'image', src, x: Math.round(c.x - w / 2), y: Math.round(c.y - h / 2), w, h }]); setSel([elRef.current.length]); setOutil('sel'); setMsg('');
    } catch (e) { setMsg(e.message || 'Image impossible à importer.'); }
  };

  // ── propriétés : appliquées aux éléments choisis, et retenues pour les suivants ──
  const poserStyle = p => {
    if (!('ri' in p)) setStyle(s => ({ ...s, ...p }));
    if (!sel.length) return;
    changer(l => l.map((x, i) => {
      if (!sel.includes(i)) return x;
      const n = { ...x };
      for (const [k, v] of Object.entries(p)) {
        if (x.t === 'image' && k !== 'rot' && k !== 'fx') continue;
        if (k === 'r' && ['ligne', 'trait', 'texte', 'tuyau'].includes(n.t)) continue;
        if (k === 'ri') { if (n.t === 'tuyau' && v) n.r = v; continue; }
        if ((k === 'ts' || k === 'b' || k === 'ch') && n.t !== 'texte') continue;
        if (k === 'fl' && n.t !== 'ligne') continue;
        if (k === 'n' && !(n.t === 'verre' && VERRERIE[n.v].int)) continue;
        if ((k === 'rot' || k === 'fx') && !ROTATIFS.includes(n.t)) continue;
        if ((k === 'e' || k === 'p') && n.t === 'texte') continue;
        if (v === '' || v === 0 || v === null) { if (k === 'n') n.n = 0; else delete n[k]; } else n[k] = v;
      }
      if (p.ch && n.t === 'texte') n.txt = formuleChimique(n.txt);
      return n;
    }));
  };
  const choisis = sel.map(i => el[i]).filter(Boolean);
  const choisi = choisis.length === 1 ? choisis[0] : null;
  const supprimer = () => { if (!sel.length) return; changer(l => l.filter((_, i) => !sel.includes(i))); setSel([]); };
  const dupliquer = () => { if (!sel.length || el.length + sel.length > ELEMENTS_MAX) return; if (choisis.filter(e => e.t === 'image').length + nbImages > IMAGES_MAX) { setMsg(`Un dessin contient ${IMAGES_MAX} images au plus.`); return; } const n = el.length; changer(l => [...l, ...sel.map(i => arrondir(deplacerEl(l[i], 20, 20)))]); setSel(sel.map((_, j) => n + j)); };
  const plan = dessus => { if (!sel.length) return; const ordre = [...sel].sort((a, b) => a - b); changer(l => { const pris = ordre.map(i => l[i]), reste = l.filter((_, i) => !sel.includes(i)); return dessus ? [...reste, ...pris] : [...pris, ...reste]; }); setSel(dessus ? ordre.map((_, j) => el.length - ordre.length + j) : ordre.map((_, j) => j)); };
  const tournerSel = d => changer(l => l.map((x, i) => { if (!sel.includes(i) || !ROTATIFS.includes(x.t)) return x; let a = (x.rot || 0) + d; while (a > 180) a -= 360; while (a <= -180) a += 360; return { ...x, rot: a || undefined }; }));
  const retourner = () => changer(l => l.map((x, i) => (sel.includes(i) && ROTATIFS.includes(x.t) && x.t !== 'texte' ? { ...x, fx: x.fx ? undefined : 1 } : x)));
  const aligner = mode => {   // plusieurs éléments : alignés sur le bord ou le centre de la sélection
    const bg = boiteGroupe(choisis);
    changer(l => l.map((x, i) => { if (!sel.includes(i)) return x; const b = boiteVue(x); const dx = mode === 'g' ? bg.x - b.x : mode === 'd' ? bg.x + bg.w - (b.x + b.w) : mode === 'c' ? bg.x + bg.w / 2 - (b.x + b.w / 2) : 0; const dy = mode === 'h' ? bg.y - b.y : mode === 'b' ? bg.y + bg.h - (b.y + b.h) : mode === 'm' ? bg.y + bg.h / 2 - (b.y + b.h / 2) : 0; return arrondir(deplacerEl(x, dx, dy)); }));
  };

  // ── clavier ──
  useEffect(() => {
    const f = ev => {
      if (ecrit) { if (ev.key === 'Escape') { ev.preventDefault(); validerTexte(); } return; }
      if (ev.target && /^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName)) return;
      const ctrl = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
      if (ctrl && k === 'z') { ev.preventDefault(); if (ev.shiftKey) retablir(); else annuler(); return; }
      if (ctrl && k === 'y') { ev.preventDefault(); retablir(); return; }
      if (ctrl && k === 'd') { ev.preventDefault(); dupliquer(); return; }
      if (ctrl && k === 'a') { ev.preventDefault(); setOutil('sel'); setSel(el.map((_, i) => i)); return; }
      if (ctrl && (k === '+' || k === '=')) { ev.preventDefault(); setZUser(plusGrand); return; }
      if (ctrl && k === '-') { ev.preventDefault(); setZUser(v => Math.max(0.5, v / 1.25)); return; }
      if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel.length) { ev.preventDefault(); supprimer(); return; }
      if (k === 'r' && !ctrl && sel.length) { ev.preventDefault(); tournerSel(ev.shiftKey ? -15 : 15); return; }
      if (ev.key === 'Escape') { ev.preventDefault(); if (menu) setMenu(null); else if (sel.length) setSel([]); else setOutil('sel'); return; }
      if (ev.key.startsWith('Arrow') && sel.length) {
        ev.preventDefault(); const p = ev.shiftKey ? 10 : 1, [dx, dy] = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[ev.key];
        changer(l => l.map((x, i) => (sel.includes(i) ? arrondir(deplacerEl(x, dx, dy)) : x)));
      }
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });

  const enregistrer = () => {
    if (ecrit) validerTexte();
    const liste = elRef.current.filter(e => e.t !== 'texte' || String(e.txt).trim());
    if (!liste.length) { onAnnuler(); return; }
    const r = recadrer(liste), f = dessinSur({ k: 'dessin', ...r });
    if (f) onValider(f); else onAnnuler();
  };
  const fermer = () => { if (modifie.current && !window.confirm('Fermer sans enregistrer le dessin ? Les modifications seront perdues.')) return; onAnnuler(); };

  // ── sélection affichée ──
  const hs = (TACTILE ? 18 : 9) / z;
  const curseur = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', p1: 'move', p2: 'move', q: 'move', rot: 'grab' };
  let contour = null, poignees = null, attache = null;
  if (choisis.length && !ecrit) {
    if (choisi && choisi.t === 'ligne') poignees = [['p1', choisi.x1, choisi.y1], ['p2', choisi.x2, choisi.y2]];
    else if (choisi && choisi.t === 'tuyau') poignees = [['p1', choisi.x1, choisi.y1], ['p2', choisi.x2, choisi.y2], ['q', choisi.qx, choisi.qy]];
    else if (choisi && choisi.rot) {   // élément tourné : cadre et poignées tournés avec lui
      const b = boite(choisi), cx = b.x + b.w / 2, cy = b.y + b.h / 2, T = (x, y) => tourner(x, y, cx, cy, choisi.rot);
      contour = [T(b.x, b.y), T(b.x + b.w, b.y), T(b.x + b.w, b.y + b.h), T(b.x, b.y + b.h)].map(c => c.join(',')).join(' ');
      poignees = choisi.t === 'texte' ? [] : [['nw', b.x, b.y], ['n', cx, b.y], ['ne', b.x + b.w, b.y], ['e', b.x + b.w, cy], ['se', b.x + b.w, b.y + b.h], ['s', cx, b.y + b.h], ['sw', b.x, b.y + b.h], ['w', b.x, cy]].map(([k, x, y]) => [k, ...T(x, y)]);
      poignees.push(['rot', ...T(cx, b.y - (TACTILE ? 40 : 26) / z)]); attache = T(cx, b.y);
    } else {
      const b = boiteGroupe(choisis);
      contour = `${b.x},${b.y} ${b.x + b.w},${b.y} ${b.x + b.w},${b.y + b.h} ${b.x},${b.y + b.h}`;
      poignees = choisi && choisi.t === 'texte' ? [] : [['nw', b.x, b.y], ['n', b.x + b.w / 2, b.y], ['ne', b.x + b.w, b.y], ['e', b.x + b.w, b.y + b.h / 2], ['se', b.x + b.w, b.y + b.h], ['s', b.x + b.w / 2, b.y + b.h], ['sw', b.x, b.y + b.h], ['w', b.x, b.y + b.h / 2]];
      if (choisi && ROTATIFS.includes(choisi.t)) { poignees.push(['rot', b.x + b.w / 2, b.y - (TACTILE ? 40 : 26) / z]); attache = [b.x + b.w / 2, b.y]; }
    }
  }
  const ecritEl = ecrit ? el[ecrit.i] : null;
  const aide = sel.length > 1 ? `${sel.length} éléments choisis : glissez pour les déplacer ensemble ; propriétés et alignement à droite.`
    : outil === 'sel' ? 'Matériel à gauche : cliquez ou glissez-le sur le dessin. Cliquez sur un élément pour le choisir (Maj+clic ou cadre : plusieurs).' : outil === 'texte' ? 'Cliquez où écrire. H2O s’écrit H₂O, SO4^2- s’écrit SO₄²⁻.' : outil === 'trait' ? 'Dessinez en maintenant le bouton appuyé.' : 'Cliquez-glissez pour tracer (Maj : droit / carré).';

  // ── panneau des propriétés ──
  const types = choisis.map(e => e.t);
  const ref = choisis.find(e => e.t !== 'image') || style;
  const liquides = choisis.filter(e => e.t === 'verre' && VERRERIE[e.v].int), zonesCol = choisis.filter(e => e.t === 'verre' && VERRERIE[e.v].sol);
  const avecTrait = choisis.length ? choisis.some(e => !['texte', 'image'].includes(e.t)) : outil !== 'texte';
  const FORMES = ['rect', 'arrondi', 'ellipse', 'triangle'];
  const avecFond = choisis.length ? choisis.some(e => FORMES.includes(e.t)) : FORMES.includes(outil);
  const texte = choisis.find(e => e.t === 'texte') || (choisis.length ? null : outil === 'texte' ? style : null);
  const rotatifs = choisis.filter(e => ROTATIFS.includes(e.t));
  const nomType = e => (e.t === 'verre' ? VERRERIE[e.v].nom : { ligne: e.fl ? 'Flèche' : 'Ligne', rect: 'Rectangle', arrondi: 'Rectangle arrondi', ellipse: 'Ellipse', triangle: 'Triangle', texte: 'Texte', trait: 'Tracé à main levée', image: 'Image', tuyau: 'Tuyau' }[e.t]);
  const niveau = liquides.length ? Math.round(100 * (liquides[0].n ?? VERRERIE[liquides[0].v].n0)) : 0;
  const proprietes = <div className="ed-props" aria-label="Propriétés">
    <p className="ed-props-titre">{choisis.length ? (choisi ? nomType(choisi) : `${choisis.length} éléments`) : 'Style des prochains éléments'}</p>
    {liquides.length > 0 && <section><h4>Liquide</h4>
      <Pastilles liste={FONDS} val={liquides[0].r || ''} nom="Couleur du liquide" onChoix={r => poserStyle({ r })}/>
      <label className="ed-curseur">Niveau <input type="range" min="0" max="100" step="1" value={niveau} onChange={e => poserStyle({ n: Number(e.target.value) / 100 })} aria-label="Niveau du liquide" data-niveau/> <span>{niveau} %</span></label>
    </section>}
    {zonesCol.length > 0 && !liquides.length && <section><h4>Couleur</h4><Pastilles liste={FONDS} val={zonesCol[0].r || ''} nom="Couleur" onChoix={r => poserStyle({ r })}/></section>}
    {avecTrait && <section><h4>Trait</h4>
      <Pastilles liste={COULEURS} val={ref.c} nom="Couleur du trait" onChoix={c => poserStyle({ c })}/>
      <div className="ed-boutons">{EPAISSEURS.map(n => <button key={n} type="button" className={ref.e === n ? 'ed-on' : ''} onClick={() => poserStyle({ e: n })} title={`Épaisseur ${n}`} aria-label={`Épaisseur ${n}`}><svg width="24" height="14" aria-hidden="true"><path d="M3 7 H21" stroke="#111827" strokeWidth={n}/></svg></button>)}
        <button type="button" className={ref.p ? 'ed-on' : ''} onClick={() => poserStyle({ p: ref.p ? 0 : 1 })} title="Pointillés" aria-label="Pointillés"><svg width="24" height="14" aria-hidden="true"><path d="M3 7 H21" stroke="#111827" strokeWidth="2" strokeDasharray="4 3"/></svg></button></div>
    </section>}
    {types.includes('tuyau') && <section><h4>Intérieur du tuyau</h4><Pastilles liste={FONDS.filter(f => f[1])} val={(choisis.find(e => e.t === 'tuyau') || {}).r || ''} nom="Couleur intérieure du tuyau" onChoix={r => poserStyle({ ri: r })}/></section>}
    {(types.includes('ligne') || (!choisis.length && (outil === 'ligne' || outil === 'fleche'))) && <section><h4>Pointes</h4><div className="ed-boutons">{[[0, '—'], [1, '→'], [2, '↔']].map(([v, t]) => <button key={v} type="button" className={((choisis.find(e => e.t === 'ligne') || {}).fl || 0) === v ? 'ed-on' : ''} onClick={() => poserStyle({ fl: v })} title={['sans pointe', 'flèche au bout', 'flèches aux deux bouts'][v]}>{t}</button>)}</div></section>}
    {avecFond && <section><h4>Remplissage</h4><Pastilles liste={FONDS} val={(choisis.find(e => FORMES.includes(e.t)) || style).r || ''} nom="Remplissage" onChoix={r => poserStyle({ r })}/></section>}
    {texte && <section><h4>Texte</h4>
      <div className="ed-boutons"><select className="ed-select" value={texte.ts || 18} onChange={e => poserStyle({ ts: Number(e.target.value) })} aria-label="Taille du texte">{TAILLES.map(n => <option key={n} value={n}>{n}</option>)}</select>
        <button type="button" className={texte.b ? 'ed-on' : ''} onClick={() => poserStyle({ b: texte.b ? 0 : 1 })} title="Gras" aria-label="Gras" style={{ fontWeight: 900 }}>G</button></div>
      <Pastilles liste={COULEURS} val={texte.c} nom="Couleur du texte" onChoix={c => poserStyle({ c })}/>
      <label className="ed-case"><input type="checkbox" checked={!!texte.ch} onChange={e => poserStyle({ ch: e.target.checked ? 1 : 0 })}/> Formules chimiques (H2O → H₂O, Fe^3+ → Fe³⁺)</label>
    </section>}
    {rotatifs.length > 0 && <section><h4>Rotation</h4>
      <label className="ed-curseur"><input type="range" min="-180" max="180" step="1" value={rotatifs[0].rot || 0} onChange={e => poserStyle({ rot: Number(e.target.value) })} aria-label="Angle de rotation" data-rotation/> <span>{rotatifs[0].rot || 0}°</span></label>
      <div className="ed-boutons"><button type="button" onClick={() => tournerSel(-90)} title="Tourner de 90° vers la gauche">⟲ 90°</button><button type="button" onClick={() => tournerSel(90)} title="Tourner de 90° vers la droite">⟳ 90°</button>
        {rotatifs.some(e => e.t !== 'texte') && <button type="button" className={rotatifs[0].fx ? 'ed-on' : ''} onClick={retourner} title="Retourner (miroir gauche-droite)">⇋ Miroir</button>}
        {rotatifs.some(e => e.rot) && <button type="button" onClick={() => poserStyle({ rot: 0 })} title="Remettre droit">0°</button>}</div>
    </section>}
    {choisis.length > 1 && <section><h4>Aligner</h4><div className="ed-boutons">
      {[['g', '⇤', 'à gauche'], ['c', '↔', 'au centre (vertical)'], ['d', '⇥', 'à droite'], ['h', '⤒', 'en haut'], ['m', '↕', 'au milieu (horizontal)'], ['b', '⤓', 'en bas']].map(([k, t, n]) => <button key={k} type="button" onClick={() => aligner(k)} title={`Aligner ${n}`} aria-label={`Aligner ${n}`}>{t}</button>)}</div></section>}
    {choisis.length > 0 && <section><h4>Disposition</h4><div className="ed-boutons">
      <button type="button" onClick={() => plan(true)} title="Premier plan">Devant</button><button type="button" onClick={() => plan(false)} title="Arrière-plan">Derrière</button>
      <button type="button" onClick={dupliquer} title="Dupliquer (Ctrl+D)">Dupliquer</button><button type="button" className="ed-rouge" onClick={supprimer} title="Supprimer (Suppr)">Supprimer</button></div></section>}
    {!choisis.length && <p className="ed-astuce">Astuces : R tourne l’élément choisi de 15° ; Ctrl+D le duplique ; Maj+clic pour en choisir plusieurs.</p>}
  </div>;

  return createPortal(
    <div className="ed-fond" role="dialog" aria-modal="true" aria-label="Dessin" data-editeur-dessin>
      <div className="ed-fenetre">
        <div className="ed-tete">
          <b className="ed-titre">Dessin</b>
          <span className="ed-aide">{aide}</span>
          <button type="button" className="ed-bt-sec" onClick={fermer}>Annuler</button>
          <button type="button" className="ed-bt-prim" onClick={enregistrer} data-dessin-enregistrer>Enregistrer et fermer</button>
        </div>
        <div className="ed-barre" role="toolbar" aria-label="Outils de dessin">
          <button type="button" className="ed-bt" onClick={annuler} disabled={!histo.passe.length} title="Annuler (Ctrl+Z)" aria-label="Annuler"><Pic n="undo"/></button>
          <button type="button" className="ed-bt" onClick={retablir} disabled={!histo.futur.length} title="Rétablir (Ctrl+Y)" aria-label="Rétablir"><Pic n="redo"/></button>
          <span className="ed-sep"/>
          {OUTILS.map(([k, t, ic]) => <button key={k} type="button" className={'ed-bt' + (outil === k ? ' ed-on' : '')} aria-pressed={outil === k} title={t} aria-label={t} onClick={() => { validerTexte(); setOutil(k); if (k !== 'sel') setSel([]); }} data-outil={k}>{ic}</button>)}
          <span className="ed-menu ed-seul-etroit">
            <button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'verre' ? null : 'verre'))} aria-expanded={menu === 'verre'} title="Matériel de laboratoire" data-outil="verre">Matériel ▾</button>
            {menu === 'verre' && <div className="ed-pan ed-pan-biblio"><Bibliotheque onPoser={k => poserMateriel(k)} actif={dernier}/></div>}
          </span>
          <span className="ed-menu">
            <button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'montages' ? null : 'montages'))} aria-expanded={menu === 'montages'} title="Montages tout faits, à compléter" data-montages>Montages ▾</button>
            {menu === 'montages' && <div className="ed-pan ed-liste">{MONTAGES.map(([k, nom]) => <button key={k} type="button" onClick={() => poserMontage(k)} data-montage={k}>{nom}</button>)}
              <p className="ed-astuce" style={{ maxWidth: 230 }}>Le montage arrive tout sélectionné : déplacez-le d’un bloc, puis modifiez les pièces et les légendes une par une.</p></div>}
          </span>
          <button type="button" className="ed-bt ed-bt-txt" onClick={() => fichier.current && fichier.current.click()} disabled={nbImages >= IMAGES_MAX} title={nbImages >= IMAGES_MAX ? `${IMAGES_MAX} images au plus par dessin` : 'Importer une image (photo du montage, capture…), réduite automatiquement'} data-dessin-image><Pic n="image"/> Image</button>
          <input ref={fichier} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={importer} aria-label="Choisir une image à mettre dans le dessin"/>
          <span className="ed-sep"/>
          <button type="button" className="ed-bt" onClick={() => setZUser(v => Math.max(0.5, v / 1.25))} title="Zoom arrière (Ctrl+−)" aria-label="Zoom arrière">−</button>
          <button type="button" className="ed-bt ed-bt-txt" onClick={() => setZUser(1)} title="Ajuster le dessin à la fenêtre">{Math.round(z * 100)} %</button>
          <button type="button" className="ed-bt" onClick={() => setZUser(plusGrand)} title="Zoom avant (Ctrl++)" aria-label="Zoom avant">+</button>
          <button type="button" className={'ed-bt ed-bt-txt' + (aimant ? ' ed-on' : '')} aria-pressed={aimant} onClick={() => setAimant(a => !a)} title="Aimanter à la grille : les éléments se placent sur les points de la grille (alignements faciles)">Grille aimantée</button>
        </div>
        {msg && <div className="ed-msg" role="alert"><Pic n="warn"/> {msg}</div>}
        <div className="ed-corps">
          <aside className="ed-biblio" aria-label="Bibliothèque de matériel"><Bibliotheque onPoser={k => poserMateriel(k)} actif={dernier}/></aside>
          <div className="ed-zone" ref={zoneRef} onPointerDown={ev => { if (ev.target === zoneRef.current) { validerTexte(); setSel([]); setMenu(null); } }}>
            <div className="ed-feuille" style={{ width: taille.w * z, height: taille.h * z }} onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }} onDrop={deposer}>
              <svg ref={svgRef} className={'ed-svg ed-outil-' + outil} viewBox={`0 0 ${taille.w} ${taille.h}`} width={taille.w * z} height={taille.h * z}
                onPointerDown={appui} onMouseDown={e => e.preventDefault()} onPointerMove={deplacer} onPointerUp={lacher} onPointerCancel={lacher} onDoubleClick={doubleClic}>
                <defs><pattern id="ed-grille" width={GRILLE * 2} height={GRILLE * 2} patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" fill={aimant ? '#94a3b8' : '#cbd5e1'}/></pattern></defs>
                <rect width={taille.w} height={taille.h} fill="url(#ed-grille)"/>
                {el.map((x, i) => (ecrit && ecrit.i === i ? null : <ElementDessin key={i} x={x} i={i}/>))}
                {temp && (temp.t !== 'trait' || temp.pts.length >= 4) && <g dangerouslySetInnerHTML={{ __html: elementSvg(temp.t === 'trait' ? temp : { ...temp, w: Math.max(1, temp.w || 1), h: Math.max(1, temp.h || 1) }, 999) }}/>}
                {choisis.length > 1 && choisis.map((e, j) => { const b = boiteVue(e); return <rect key={j} x={b.x - 2 / z} y={b.y - 2 / z} width={b.w + 4 / z} height={b.h + 4 / z} fill="none" stroke="#93c5fd" strokeWidth={1 / z} pointerEvents="none"/>; })}
                {contour && <polygon points={contour} fill="none" stroke="#1a73e8" strokeWidth={1 / z} strokeDasharray={`${4 / z} ${3 / z}`} pointerEvents="none"/>}
                {attache && poignees && poignees.filter(q => q[0] === 'rot').map(([, x, y]) => <line key="l" x1={attache[0]} y1={attache[1]} x2={x} y2={y} stroke="#1a73e8" strokeWidth={1 / z} pointerEvents="none"/>)}
                {poignees && poignees.map(([k, x, y]) => (k === 'rot'
                  ? <circle key={k} data-poignee="rot" cx={x} cy={y} r={hs * 0.7} fill="#1a73e8" stroke="#fff" strokeWidth={1.5 / z} style={{ cursor: curseur.rot }}><title>Tourner (Maj : par 15°)</title></circle>
                  : k === 'q' ? <circle key={k} data-poignee="q" cx={x} cy={y} r={hs * 0.65} fill="#fff" stroke="#1a73e8" strokeWidth={2 / z} style={{ cursor: 'move' }}><title>Courber le tuyau</title></circle>
                  : <rect key={k} data-poignee={k} x={x - hs / 2} y={y - hs / 2} width={hs} height={hs} fill="#fff" stroke="#1a73e8" strokeWidth={1.5 / z} style={{ cursor: curseur[k] }}/>))}
                {accroche && <circle cx={accroche.x} cy={accroche.y} r={9 / z} fill="rgba(22,163,74,.25)" stroke="#16a34a" strokeWidth={2 / z} pointerEvents="none"/>}
                {cadre && <rect x={cadre.x} y={cadre.y} width={cadre.w} height={cadre.h} fill="rgba(26,115,232,.08)" stroke="#1a73e8" strokeWidth={1 / z} strokeDasharray={`${4 / z} ${3 / z}`} pointerEvents="none"/>}
              </svg>
              {ecrit && ecritEl && (() => { const b = boiteTexte({ ...ecritEl, txt: ecrit.txt || ' ' }); return <textarea ref={zoneTexte} className="ed-texte" value={ecrit.txt} aria-label="Texte du dessin"
                onChange={e => setEcrit(x => ({ ...x, txt: e.target.value.slice(0, 300) }))} onBlur={() => setTimeout(validerTexte, 120)}
                style={{ left: ecritEl.x * z, top: ecritEl.y * z, fontSize: ecritEl.ts * z, color: ecritEl.c, fontWeight: ecritEl.b ? 700 : 400, width: Math.max(160, b.w * z + 30), height: b.h * z + 14 }}/>; })()}
            </div>
            {ecrit && <div className="ed-symboles" onMouseDown={e => e.preventDefault()} onPointerDown={e => e.preventDefault()}>{SYMBOLES.map(t => <button key={t} type="button" onClick={() => { const ta = zoneTexte.current; if (!ta) return; const a = ta.selectionStart, b = ta.selectionEnd; setEcrit(x => ({ ...x, txt: (x.txt.slice(0, a) + t + x.txt.slice(b)).slice(0, 300) })); setTimeout(() => { ta.focus(); ta.setSelectionRange(a + t.length, a + t.length); }, 0); }}>{t}</button>)}</div>}
            <div className="ed-taille-zone">
              <button type="button" onClick={() => setTaille(t => ({ ...t, h: Math.min(1100, t.h + 150) }))}>Agrandir la zone vers le bas</button>
              <button type="button" onClick={() => setTaille(t => ({ ...t, w: Math.min(1500, t.w + 200) }))}>vers la droite</button>
              <span>L’image du compte rendu est recadrée sur le dessin à l’enregistrement.</span>
            </div>
          </div>
          <aside className="ed-cote" aria-label="Propriétés de la sélection">{proprietes}</aside>
        </div>
      </div>
    </div>, document.body);
}
