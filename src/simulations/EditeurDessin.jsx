// ════════════════════════════════════════════════════════════════════════════
//  ÉDITEUR DE DESSIN du compte rendu (comme l'outil « Dessin » de Google Docs) : fenêtre par-dessus le document.
//  Outils : sélection, ligne, flèche, rectangle, rectangle arrondi, ellipse, triangle, texte, crayon (main levée), verrerie de laboratoire.
//  Sélection : un élément (clic), plusieurs (Maj+clic, ou cadre tiré sur le fond, Ctrl+A) ; déplacer, redimensionner (poignées, aussi pour un groupe),
//  extrémités d'une ligne, double-clic sur un texte pour l'écrire, Suppr, Ctrl+Z / Ctrl+Y, Ctrl+D (dupliquer), flèches du clavier, premier / arrière-plan.
//  Images importées (photo, capture) : réduites sur l'appareil, IMAGES_MAX au plus par dessin.
//  À l'enregistrement, le dessin est recadré sur son contenu (marge de 12) ; modèle et image : texteDessin.js.
// ════════════════════════════════════════════════════════════════════════════
import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { dessinSur, elementSvg, boite, boiteTexte, simplifier, VERRERIE, ELEMENTS_MAX, IMAGES_MAX, IMAGE_DESSIN_MAX } from './texteDessin';
import { reduireImage } from './texteImage';
import { Pic } from '../Pictos';
import './EditeurDessin.css';

const W0 = 800, H0 = 450;
const COULEURS = [['Noir', '#111827'], ['Gris', '#6b7280'], ['Rouge', '#dc2626'], ['Orange', '#ea580c'], ['Vert', '#15803d'], ['Bleu', '#1d4ed8'], ['Violet', '#7c3aed'], ['Blanc', '#ffffff']];
const FONDS = [['Aucun', ''], ['Bleu clair (eau)', '#bfdbfe'], ['Violet (permanganate)', '#c084fc'], ['Rose', '#f9a8d4'], ['Jaune', '#fde68a'], ['Orange', '#fdba74'], ['Vert clair', '#bbf7d0'], ['Gris clair', '#e5e7eb'], ['Noir', '#111827']];
const EPAISSEURS = [1, 2, 3, 5, 8];
const TAILLES = [12, 14, 18, 24, 32, 44];
const SYMBOLES = ['₀', '₁', '₂', '₃', '₄', '⁺', '⁻', '²⁺', '³⁺', '²⁻', '→', '⇌', '°', 'α', 'λ', 'Δ', 'µ', '·'];
const OUTILS = [
  ['sel', 'Sélectionner, déplacer, redimensionner', <svg key="s" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 3 L15 11 L10.5 11.6 L13 17 L11 17.8 L8.6 12.4 L5 15 Z" fill="currentColor"/></svg>],
  ['ligne', 'Ligne', <svg key="l" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 16 L16 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>],
  ['fleche', 'Flèche', <svg key="f" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 16 L14 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M16 4 L9 6 L14 11 Z" fill="currentColor"/></svg>],
  ['rect', 'Rectangle', <svg key="r" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="14" height="10" fill="none" stroke="currentColor" strokeWidth="2"/></svg>],
  ['arrondi', 'Rectangle arrondi', <svg key="a" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="14" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="2"/></svg>],
  ['ellipse', 'Ellipse (cercle avec Maj)', <svg key="e" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><ellipse cx="10" cy="10" rx="7" ry="5.5" fill="none" stroke="currentColor" strokeWidth="2"/></svg>],
  ['triangle', 'Triangle', <svg key="t" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 4 L17 16 L3 16 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>],
  ['texte', 'Texte (cliquer à l’endroit voulu)', <span key="x" style={{ fontWeight: 800, fontFamily: 'serif', fontSize: 17 }}>T</span>],
  ['trait', 'Crayon (main levée)', <svg key="c" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 14 C6 6 9 16 12 9 S16 7 17 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>],
];
const copie = x => JSON.parse(JSON.stringify(x));
const dist2Segment = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); const qx = x1 + t * dx - px, qy = y1 + t * dy - py; return qx * qx + qy * qy; };
// L'élément sous le point (le plus au-dessus d'abord)
function toucher(el, x, y, tol) {
  for (let i = el.length - 1; i >= 0; i--) {
    const e = el[i], m = tol + (e.e || 2) / 2;
    if (e.t === 'ligne') { if (dist2Segment(x, y, e.x1, e.y1, e.x2, e.y2) <= m * m) return i; continue; }
    if (e.t === 'trait') { for (let k = 2; k < e.pts.length; k += 2) if (dist2Segment(x, y, e.pts[k - 2], e.pts[k - 1], e.pts[k], e.pts[k + 1]) <= m * m) return i; continue; }
    const b = boite(e);
    if (x >= b.x - tol && x <= b.x + b.w + tol && y >= b.y - tol && y <= b.y + b.h + tol) return i;
  }
  return -1;
}
// Redimensionner un élément d'une boîte vers une autre
function remettreDans(e, b0, b1) {
  const sx = b0.w ? b1.w / b0.w : 1, sy = b0.h ? b1.h / b0.h : 1, X = v => b1.x + (v - b0.x) * sx, Y = v => b1.y + (v - b0.y) * sy;
  if (e.t === 'trait') return { ...e, pts: e.pts.map((v, i) => Math.round((i % 2 ? Y(v) : X(v)) * 10) / 10) };
  if (e.t === 'ligne') return { ...e, x1: X(e.x1), y1: Y(e.y1), x2: X(e.x2), y2: Y(e.y2) };
  return { ...e, x: b1.x, y: b1.y, w: Math.max(4, b1.w), h: Math.max(4, b1.h) };
}
const deplacerEl = (e, dx, dy) => (e.t === 'ligne' ? { ...e, x1: e.x1 + dx, y1: e.y1 + dy, x2: e.x2 + dx, y2: e.y2 + dy } : e.t === 'trait' ? { ...e, pts: e.pts.map((v, i) => Math.round((v + (i % 2 ? dy : dx)) * 10) / 10) } : { ...e, x: e.x + dx, y: e.y + dy });
const boiteGroupe = l => { if (!l.length) return null; const bs = l.map(boite); const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y)); return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y }; };
const arrondir = e => { const o = { ...e }; for (const k of ['x', 'y', 'w', 'h', 'x1', 'y1', 'x2', 'y2']) if (typeof o[k] === 'number') o[k] = Math.round(o[k] * 10) / 10; return o; };
// Recadrage à l'enregistrement : le dessin commence à 12 unités de son contenu
function recadrer(el) {
  const bs = el.map(e => { const b = boite(e), m = (e.e || 2) + (e.t === 'ligne' && e.fl ? 12 : 0); return { x1: b.x - m, y1: b.y - m, x2: b.x + b.w + m, y2: b.y + b.h + m }; });
  const x0 = Math.min(...bs.map(b => b.x1)) - 12, y0 = Math.min(...bs.map(b => b.y1)) - 12, x1 = Math.max(...bs.map(b => b.x2)) + 12, y1 = Math.max(...bs.map(b => b.y2)) + 12;
  const dx = -x0, dy = -y0;
  const el2 = el.map(e => {
    if (e.t === 'trait') return { ...e, pts: e.pts.map((v, i) => Math.round((v + (i % 2 ? dy : dx)) * 10) / 10) };
    if (e.t === 'ligne') return arrondir({ ...e, x1: e.x1 + dx, y1: e.y1 + dy, x2: e.x2 + dx, y2: e.y2 + dy });
    return arrondir({ ...e, x: e.x + dx, y: e.y + dy });
  });
  return { w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0), el: el2 };
}

function Pastilles({ liste, val, onChoix, nom, fermer }) {
  return <div className="ed-pastilles" role="group" aria-label={nom}>{liste.map(([n, c]) =>
    <button key={n} type="button" className={'ed-pastille' + (val === c ? ' ed-on' : '')} title={n} aria-label={n} onClick={() => { onChoix(c); fermer(); }} style={{ background: c || 'repeating-linear-gradient(45deg,#fff,#fff 3px,#e2e8f0 3px,#e2e8f0 5px)' }}/>)}</div>;
}

export default function EditeurDessin({ initial, onValider, onAnnuler }) {
  const d0 = initial ? dessinSur(initial) : null;
  const [el, setEl] = useState(() => (d0 ? copie(d0.el) : []));
  const [taille, setTaille] = useState(() => ({ w: Math.max(W0, d0 ? d0.w + 40 : 0), h: Math.max(H0, d0 ? d0.h + 40 : 0) }));
  const [outil, setOutil] = useState(d0 ? 'sel' : 'fleche'), [verre, setVerre] = useState('becher');
  const [sel, setSel] = useState([]);   // indices des éléments choisis
  const [style, setStyle] = useState({ c: '#111827', e: 2, r: '', p: 0, ts: 18, b: 0 });
  const [histo, setHisto] = useState({ passe: [], futur: [] });
  const [ecrit, setEcrit] = useState(null);   // texte en cours d'écriture : { i, txt }
  const [temp, setTemp] = useState(null);     // élément en cours de tracé
  const [cadre, setCadre] = useState(null);   // cadre de sélection tiré sur le fond
  const [z, setZ] = useState(1), [menu, setMenu] = useState(null), [msg, setMsg] = useState('');
  const svgRef = useRef(null), zoneRef = useRef(null), glis = useRef(null), elRef = useRef(el), zoneTexte = useRef(null), fichier = useRef(null);
  useLayoutEffect(() => { elRef.current = el; }, [el]);
  const modifie = useRef(false);

  // la zone de dessin tient dans la largeur de la fenêtre (zoom ≤ 1)
  useLayoutEffect(() => {
    const zo = zoneRef.current; if (!zo) return undefined;
    const maj = () => setZ(Math.min(1, Math.max(0.3, (zo.clientWidth - 24) / taille.w)));
    maj();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(maj); ro.observe(zo); return () => ro.disconnect();
  }, [taille.w]);

  const memoriser = useCallback(avant => { modifie.current = true; setHisto(h => ({ passe: [...h.passe.slice(-60), avant], futur: [] })); }, []);
  const changer = useCallback(f => { const avant = elRef.current; const apres = f(copie(avant)); memoriser(avant); setEl(apres); }, [memoriser]);
  const annuler = () => setHisto(h => { if (!h.passe.length) return h; const prec = h.passe[h.passe.length - 1]; const cour = elRef.current; setEl(prec); setSel([]); return { passe: h.passe.slice(0, -1), futur: [cour, ...h.futur] }; });
  const retablir = () => setHisto(h => { if (!h.futur.length) return h; const suiv = h.futur[0]; const cour = elRef.current; setEl(suiv); setSel([]); return { passe: [...h.passe, cour], futur: h.futur.slice(1) }; });

  const point = ev => { const s = svgRef.current, m = s.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()); return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }; };
  const nouveau = (t, x, y) => {
    const base = { c: style.c, e: style.e };
    if (style.p) base.p = 1;
    if (t === 'ligne' || t === 'fleche') return { t: 'ligne', ...base, x1: x, y1: y, x2: x, y2: y, ...(t === 'fleche' ? { fl: 1 } : {}) };
    if (t === 'trait') return { t: 'trait', ...base, pts: [x, y] };
    if (t === 'verre') { const v = VERRERIE[verre]; const h = v.hauteur || 160, w = Math.round(h * v.ratio); return { t: 'verre', v: verre, ...base, ...(v.solution ? { r: style.r || '#bfdbfe' } : {}), x: x - w / 2, y: y - h / 2, w, h }; }
    return { t, ...base, ...(style.r ? { r: style.r } : {}), x, y, w: 0, h: 0 };
  };

  // ── souris / doigt sur la zone de dessin ──
  const appui = ev => {
    if (ev.button > 0) return;
    if (ecrit) { validerTexte(); return; }
    setMenu(null); setMsg('');
    const p = point(ev), tol = 6 / z, l = elRef.current;
    const poignee = ev.target.getAttribute && ev.target.getAttribute('data-poignee');
    try { svgRef.current.setPointerCapture(ev.pointerId); } catch { /* rien */ }
    if (poignee && sel.length) {
      if (sel.length === 1 && l[sel[0]].t === 'ligne') { glis.current = { mode: 'bout', h: poignee, x0: p.x, y0: p.y, avant: l, orig: copie(l[sel[0]]) }; return; }
      glis.current = { mode: 'poignee', h: poignee, x0: p.x, y0: p.y, avant: l, origs: sel.map(i => copie(l[i])), b0: boiteGroupe(sel.map(i => l[i])) };
      return;
    }
    if (outil === 'sel') {
      const i = toucher(l, p.x, p.y, tol);
      if (i < 0) { if (!ev.shiftKey) setSel([]); glis.current = { mode: 'cadre', x0: p.x, y0: p.y, plus: ev.shiftKey ? sel : [] }; setCadre({ x: p.x, y: p.y, w: 0, h: 0 }); return; }
      let s2 = sel;
      if (ev.shiftKey) s2 = sel.includes(i) ? sel.filter(k => k !== i) : [...sel, i];
      else if (!sel.includes(i)) s2 = [i];
      setSel(s2);
      if (s2.includes(i)) glis.current = { mode: 'bouger', x0: p.x, y0: p.y, avant: l, origs: s2.map(k => [k, copie(l[k])]), bouge: false };
      return;
    }
    if (outil === 'texte') {
      const i = toucher(l, p.x, p.y, tol);
      if (i >= 0 && l[i].t === 'texte') { setSel([i]); setEcrit({ i, txt: l[i].txt }); return; }
      if (l.length >= ELEMENTS_MAX) return;
      const e = { t: 'texte', c: style.c, x: p.x, y: p.y, txt: '', ts: style.ts, ...(style.b ? { b: 1 } : {}) };
      memoriser(l);
      setEl(x => [...x, e]); setSel([l.length]); setEcrit({ i: l.length, txt: '' });
      return;
    }
    if (l.length >= ELEMENTS_MAX) return;
    glis.current = { mode: 'creer', x0: p.x, y0: p.y, avant: l };
    setTemp(nouveau(outil, p.x, p.y));
  };
  const deplacer = ev => {
    const g = glis.current; if (!g) return;
    const p = point(ev), dx = p.x - g.x0, dy = p.y - g.y0, maj = ev.shiftKey;
    if (g.mode === 'creer') {
      setTemp(t => {
        if (!t) return t;
        if (t.t === 'ligne') { let x2 = p.x, y2 = p.y; if (maj) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), L = Math.hypot(dx, dy); x2 = g.x0 + L * Math.cos(a); y2 = g.y0 + L * Math.sin(a); } return { ...t, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10 }; }
        if (t.t === 'trait') return { ...t, pts: [...t.pts, p.x, p.y] };
        if (t.t === 'verre') return { ...t, x: p.x - t.w / 2, y: p.y - t.h / 2 };
        let w = Math.abs(dx), h = Math.abs(dy); if (maj) w = h = Math.max(w, h);
        return { ...t, x: dx < 0 ? g.x0 - w : g.x0, y: dy < 0 ? g.y0 - h : g.y0, w, h };
      });
      return;
    }
    if (g.mode === 'cadre') { setCadre({ x: Math.min(g.x0, p.x), y: Math.min(g.y0, p.y), w: Math.abs(dx), h: Math.abs(dy) }); return; }
    if (g.mode === 'bouger') {
      if (!g.bouge && Math.hypot(dx, dy) * z < 3) return;
      g.bouge = true;
      const m = new Map(g.origs.map(([k, o]) => [k, arrondir(deplacerEl(o, dx, dy))]));
      setEl(l => l.map((x, i) => m.get(i) || x));
      return;
    }
    if (g.mode === 'bout') { const o = g.orig, i0 = sel[0]; setEl(l => l.map((x, i) => (i === i0 ? arrondir(g.h === 'p1' ? { ...o, x1: o.x1 + dx, y1: o.y1 + dy } : { ...o, x2: o.x2 + dx, y2: o.y2 + dy }) : x))); return; }
    if (g.mode === 'poignee') {
      const b0 = g.b0, b = { ...b0 }, garde = maj || (g.origs.length === 1 && ['verre', 'image'].includes(g.origs[0].t)) || g.origs.length > 1 && g.origs.some(o => o.t === 'texte');
      if (g.h.includes('w')) { b.x = b0.x + dx; b.w = b0.w - dx; }
      if (g.h.includes('e')) b.w = b0.w + dx;
      if (g.h.includes('n')) { b.y = b0.y + dy; b.h = b0.h - dy; }
      if (g.h.includes('s')) b.h = b0.h + dy;
      if (garde && g.h.length === 2 && b0.w && b0.h) {   // proportions gardées (verrerie, image, ou avec Maj)
        const k = Math.max(b.w / b0.w, b.h / b0.h); const nw = b0.w * k, nh = b0.h * k;
        if (g.h.includes('w')) b.x = b0.x + b0.w - nw; if (g.h.includes('n')) b.y = b0.y + b0.h - nh; b.w = nw; b.h = nh;
      }
      if (b.w < 4) b.w = 4; if (b.h < 4) b.h = 4;
      const kt = b0.h ? b.h / b0.h : 1;
      const m = new Map(sel.map((k, j) => { const o = g.origs[j]; if (o.t === 'texte') { const bt = boite(o); return [k, arrondir({ ...o, x: b.x + (bt.x - b0.x) * (b0.w ? b.w / b0.w : 1), y: b.y + (bt.y - b0.y) * kt, ts: Math.max(8, Math.min(72, Math.round(o.ts * kt))) })]; }
        const bo = boite(o), sx = b0.w ? b.w / b0.w : 1, sy = b0.h ? b.h / b0.h : 1;
        return [k, arrondir(remettreDans(o, bo, { x: b.x + (bo.x - b0.x) * sx, y: b.y + (bo.y - b0.y) * sy, w: bo.w * sx, h: bo.h * sy }))]; }));
      setEl(l => l.map((x, i) => m.get(i) || x));
    }
  };
  const lacher = () => {
    const g = glis.current; glis.current = null; if (!g) return;
    if (g.mode === 'creer') {
      let t = temp; setTemp(null); if (!t) return;
      if (t.t === 'trait') { t = { ...t, pts: simplifier(t.pts, 1.5 / z) }; if (t.pts.length < 4) return; }
      else if (t.t === 'ligne') { if (Math.hypot(t.x2 - t.x1, t.y2 - t.y1) < 4) { t = { ...t, x2: t.x1 + 120, y2: t.y1 }; } }
      else if (t.t !== 'verre' && (t.w < 4 || t.h < 4)) t = { ...t, w: t.t === 'triangle' ? 100 : 120, h: t.t === 'rect' || t.t === 'arrondi' ? 70 : 90 };   // simple clic : forme de taille moyenne
      memoriser(g.avant);
      setEl(l => [...l, arrondir(t)]); setSel([elRef.current.length]);
      if (t.t !== 'trait') setOutil('sel');   // comme dans Google : on revient à la sélection après une forme (le crayon reste actif)
      return;
    }
    if (g.mode === 'cadre') {
      const c = cadre; setCadre(null);
      if (c && c.w * z > 3 && c.h * z > 3) {   // les éléments touchés par le cadre sont choisis
        const dedans = elRef.current.map((e, i) => { const b = boite(e); return b.x <= c.x + c.w && b.x + b.w >= c.x && b.y <= c.y + c.h && b.y + b.h >= c.y ? i : -1; }).filter(i => i >= 0);
        setSel([...new Set([...g.plus, ...dedans])]);
      }
      return;
    }
    if (g.mode === 'bouger' && !g.bouge) return;
    memoriser(g.avant);
  };
  const doubleClic = ev => {
    const p = point(ev), i = toucher(elRef.current, p.x, p.y, 6 / z);
    if (i >= 0 && elRef.current[i].t === 'texte') { setSel([i]); setEcrit({ i, txt: elRef.current[i].txt }); }
  };

  // ── texte ──
  const validerTexte = useCallback(() => {
    setEcrit(ec => {
      if (!ec) return ec;
      const txt = ec.txt.replace(/\s+$/, '');
      setEl(l => (txt ? l.map((x, i) => (i === ec.i ? { ...x, txt } : x)) : l.filter((_, i) => i !== ec.i)));
      if (!txt) setSel([]);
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
      const k = Math.min(1, 360 / dim.w, 260 / dim.h), w = Math.round(dim.w * k), h = Math.round(dim.h * k);
      changer(l => [...l, { t: 'image', src, x: 30, y: 30, w, h }]); setSel([elRef.current.length]); setOutil('sel'); setMsg('');
    } catch (e) { setMsg(e.message || 'Image impossible à importer.'); }
  };

  // ── style : appliqué aux éléments choisis, et retenu pour les suivants ──
  const poserStyle = p => {
    setStyle(s => ({ ...s, ...p }));
    if (!sel.length) return;
    changer(l => l.map((x, i) => {
      if (!sel.includes(i) || x.t === 'image') return x;
      const n = { ...x };
      for (const [k, v] of Object.entries(p)) {
        if (k === 'r' && ['ligne', 'trait', 'texte'].includes(n.t)) continue;
        if ((k === 'ts' || k === 'b') && n.t !== 'texte') continue;
        if (k === 'fl' && n.t !== 'ligne') continue;
        if (k === 'r' && n.t === 'verre' && !VERRERIE[n.v].solution) continue;
        if (v === '' || v === 0 || v === null) delete n[k]; else n[k] = v;
      }
      return n;
    }));
  };
  const choisis = sel.map(i => el[i]).filter(Boolean);
  const choisi = choisis.length === 1 ? choisis[0] : null;
  const supprimer = () => { if (!sel.length) return; changer(l => l.filter((_, i) => !sel.includes(i))); setSel([]); };
  const dupliquer = () => { if (!sel.length || el.length + sel.length > ELEMENTS_MAX) return; if (choisis.filter(e => e.t === 'image').length + nbImages > IMAGES_MAX) { setMsg(`Un dessin contient ${IMAGES_MAX} images au plus.`); return; } const n = el.length; changer(l => [...l, ...sel.map(i => arrondir(deplacerEl(l[i], 16, 16)))]); setSel(sel.map((_, j) => n + j)); };
  const plan = dessus => { if (!sel.length) return; const ordre = [...sel].sort((a, b) => a - b); changer(l => { const pris = ordre.map(i => l[i]), reste = l.filter((_, i) => !sel.includes(i)); return dessus ? [...reste, ...pris] : [...pris, ...reste]; }); setSel(dessus ? ordre.map((_, j) => el.length - ordre.length + j) : ordre.map((_, j) => j)); };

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
      if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel.length) { ev.preventDefault(); supprimer(); return; }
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

  // ── rendu ──
  const hs = 9 / z;   // taille des poignées (constante à l'écran)
  const bc = choisis.length ? boiteGroupe(choisis) : null;
  const poignees = !bc || ecrit ? null : choisi && choisi.t === 'ligne' ? [['p1', choisi.x1, choisi.y1], ['p2', choisi.x2, choisi.y2]]
    : choisi && choisi.t === 'texte' ? [] : [['nw', bc.x, bc.y], ['n', bc.x + bc.w / 2, bc.y], ['ne', bc.x + bc.w, bc.y], ['e', bc.x + bc.w, bc.y + bc.h / 2], ['se', bc.x + bc.w, bc.y + bc.h], ['s', bc.x + bc.w / 2, bc.y + bc.h], ['sw', bc.x, bc.y + bc.h], ['w', bc.x, bc.y + bc.h / 2]];
  const curseur = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', p1: 'move', p2: 'move' };
  const ref = choisis.find(e => e.t !== 'image');
  const st = ref ? { c: ref.c, e: ref.e, r: ref.r || '', p: ref.p || 0, ts: ref.ts, b: ref.b || 0 } : style;
  const types = choisis.map(e => e.t);
  const montreFond = choisis.length ? choisis.some(e => !['ligne', 'trait', 'texte', 'image'].includes(e.t)) : !['ligne', 'fleche', 'trait', 'texte'].includes(outil);
  const montreTexte = choisis.length ? types.includes('texte') : outil === 'texte';
  const montreTrait = choisis.length ? choisis.some(e => !['texte', 'image'].includes(e.t)) : outil !== 'texte';
  const ecritEl = ecrit ? el[ecrit.i] : null;
  const aide = sel.length > 1 ? `${sel.length} éléments choisis : glissez pour les déplacer ensemble, poignées pour les agrandir.`
    : outil === 'sel' ? 'Cliquez sur un élément pour le choisir (Maj+clic ou cadre tiré sur le fond : plusieurs).' : outil === 'texte' ? 'Cliquez où écrire le texte.' : outil === 'trait' ? 'Dessinez en maintenant le bouton appuyé.' : outil === 'verre' ? 'Cliquez où poser le matériel.' : 'Cliquez-glissez pour tracer (Maj : droit / carré).';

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
          <span className="ed-menu">
            <button type="button" className={'ed-bt ed-bt-txt' + (outil === 'verre' ? ' ed-on' : '')} onClick={() => setMenu(m => (m === 'verre' ? null : 'verre'))} aria-expanded={menu === 'verre'} title="Verrerie et matériel de laboratoire" data-outil="verre">
              <svg viewBox="0 0 100 100" width="18" height="18" aria-hidden="true"><path d={VERRERIE.erlenmeyer.contour} fill="none" stroke="currentColor" strokeWidth="8"/></svg> Matériel ▾</button>
            {menu === 'verre' && <div className="ed-pan ed-pan-verre">{Object.entries(VERRERIE).map(([k, v]) => { const lw = Math.min(1, v.ratio), lh = Math.min(1, 1 / v.ratio); return (
              <button key={k} type="button" className={verre === k && outil === 'verre' ? 'ed-on' : ''} onClick={() => { setVerre(k); setOutil('verre'); setSel([]); setMenu(null); }} data-verre={k}>
                <svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true"><g transform={`translate(${50 - 50 * lw} ${50 - 50 * lh}) scale(${lw} ${lh})`}>{v.solution && <path d={v.solution} fill="#bfdbfe"/>}<path d={v.contour} fill="none" stroke="#111827" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></g></svg>{v.nom}</button>); })}</div>}
          </span>
          <button type="button" className="ed-bt ed-bt-txt" onClick={() => fichier.current && fichier.current.click()} disabled={nbImages >= IMAGES_MAX} title={nbImages >= IMAGES_MAX ? `${IMAGES_MAX} images au plus par dessin` : 'Importer une image (photo du montage, capture…), réduite automatiquement'} data-dessin-image><Pic n="image"/> Image</button>
          <input ref={fichier} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={importer} aria-label="Choisir une image à mettre dans le dessin"/>
          <span className="ed-sep"/>
          {montreTrait && <span className="ed-menu"><button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'c' ? null : 'c'))} aria-expanded={menu === 'c'} title="Couleur du trait"><span className="ed-ic-trait" style={{ borderColor: st.c }}/>▾</button>
            {menu === 'c' && <div className="ed-pan"><Pastilles fermer={() => setMenu(null)} liste={COULEURS} val={st.c} nom="Couleur du trait" onChoix={c => poserStyle({ c })}/></div>}</span>}
          {montreFond && <span className="ed-menu"><button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'r' ? null : 'r'))} aria-expanded={menu === 'r'} title={types.includes('verre') || outil === 'verre' ? 'Couleur de la solution' : 'Remplissage'}><span className="ed-ic-fond" style={{ background: st.r || 'repeating-linear-gradient(45deg,#fff,#fff 2px,#cbd5e1 2px,#cbd5e1 4px)' }}/>▾</button>
            {menu === 'r' && <div className="ed-pan"><Pastilles fermer={() => setMenu(null)} liste={FONDS} val={st.r} nom="Remplissage" onChoix={r => poserStyle({ r })}/></div>}</span>}
          {montreTrait && <span className="ed-menu"><button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'e' ? null : 'e'))} aria-expanded={menu === 'e'} title="Épaisseur du trait">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 5 H17" stroke="currentColor" strokeWidth="1"/><path d="M3 10 H17" stroke="currentColor" strokeWidth="2.5"/><path d="M3 15.5 H17" stroke="currentColor" strokeWidth="4"/></svg>▾</button>
            {menu === 'e' && <div className="ed-pan ed-liste">{EPAISSEURS.map(n => <button key={n} type="button" className={st.e === n ? 'ed-on' : ''} onClick={() => { poserStyle({ e: n }); setMenu(null); }}><svg width="60" height="14" aria-hidden="true"><path d="M4 7 H56" stroke="#111827" strokeWidth={n}/></svg> {n}</button>)}
              <button type="button" className={st.p ? 'ed-on' : ''} onClick={() => { poserStyle({ p: st.p ? 0 : 1 }); setMenu(null); }}><svg width="60" height="14" aria-hidden="true"><path d="M4 7 H56" stroke="#111827" strokeWidth="2" strokeDasharray="6 5"/></svg> pointillés</button></div>}</span>}
          {types.includes('ligne') && <span className="ed-menu"><button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'fl' ? null : 'fl'))} aria-expanded={menu === 'fl'} title="Pointes de flèche">→▾</button>
            {menu === 'fl' && <div className="ed-pan ed-liste">{[[0, 'sans pointe'], [1, 'flèche au bout'], [2, 'flèches aux deux bouts']].map(([v, t]) => <button key={v} type="button" className={((choisis.find(e => e.t === 'ligne') || {}).fl || 0) === v ? 'ed-on' : ''} onClick={() => { poserStyle({ fl: v }); setMenu(null); }}>{t}</button>)}</div>}</span>}
          {montreTexte && <>
            <select className="ed-select" value={(choisis.find(e => e.t === 'texte') || style).ts || 18} onChange={e => poserStyle({ ts: Number(e.target.value) })} aria-label="Taille du texte" title="Taille du texte">{TAILLES.map(n => <option key={n} value={n}>{n}</option>)}</select>
            <button type="button" className={'ed-bt' + ((choisis.find(e => e.t === 'texte') || style).b ? ' ed-on' : '')} onClick={() => poserStyle({ b: (choisis.find(e => e.t === 'texte') || style).b ? 0 : 1 })} title="Gras" aria-label="Gras" style={{ fontWeight: 900 }}>G</button>
            {!montreTrait && <span className="ed-menu"><button type="button" className="ed-bt ed-bt-txt" onClick={() => setMenu(m => (m === 'ct' ? null : 'ct'))} aria-expanded={menu === 'ct'} title="Couleur du texte"><span style={{ fontWeight: 800, borderBottom: `3px solid ${st.c}` }}>A</span>▾</button>
              {menu === 'ct' && <div className="ed-pan"><Pastilles fermer={() => setMenu(null)} liste={COULEURS} val={st.c} nom="Couleur du texte" onChoix={c => poserStyle({ c })}/></div>}</span>}
          </>}
          {sel.length > 0 && <>
            <span className="ed-sep"/>
            <button type="button" className="ed-bt" onClick={() => plan(true)} title="Mettre au premier plan" aria-label="Premier plan"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.5"/><rect x="8" y="8" width="9" height="9" fill="currentColor"/></svg></button>
            <button type="button" className="ed-bt" onClick={() => plan(false)} title="Mettre à l’arrière-plan" aria-label="Arrière-plan"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="8" y="8" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.5"/><rect x="3" y="3" width="9" height="9" fill="currentColor"/></svg></button>
            <button type="button" className="ed-bt" onClick={dupliquer} title="Dupliquer (Ctrl+D)" aria-label="Dupliquer"><Pic n="cards"/></button>
            <button type="button" className="ed-bt ed-rouge" onClick={supprimer} title="Supprimer (Suppr)" aria-label="Supprimer"><Pic n="trash"/></button>
          </>}
        </div>
        {msg && <div className="ed-msg" role="alert"><Pic n="warn"/> {msg}</div>}
        <div className="ed-zone" ref={zoneRef} onPointerDown={ev => { if (ev.target === zoneRef.current) { validerTexte(); setSel([]); setMenu(null); } }}>
          <div className="ed-feuille" style={{ width: taille.w * z, height: taille.h * z }}>
            <svg ref={svgRef} className={'ed-svg ed-outil-' + outil} viewBox={`0 0 ${taille.w} ${taille.h}`} width={taille.w * z} height={taille.h * z}
              onPointerDown={appui} onMouseDown={e => e.preventDefault()} onPointerMove={deplacer} onPointerUp={lacher} onPointerCancel={lacher} onDoubleClick={doubleClic}>
              <defs><pattern id="ed-grille" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" fill="#cbd5e1"/></pattern></defs>
              <rect width={taille.w} height={taille.h} fill="url(#ed-grille)"/>
              {el.map((x, i) => (ecrit && ecrit.i === i ? null : <g key={i} dangerouslySetInnerHTML={{ __html: elementSvg(x) }}/>))}
              {temp && (temp.t !== 'trait' || temp.pts.length >= 4) && <g dangerouslySetInnerHTML={{ __html: elementSvg(temp.t === 'trait' ? temp : { ...temp, w: Math.max(1, temp.w || 1), h: Math.max(1, temp.h || 1) }) }}/>}
              {choisis.length > 1 && choisis.map((e, j) => { const b = boite(e); return <rect key={j} x={b.x - 2 / z} y={b.y - 2 / z} width={b.w + 4 / z} height={b.h + 4 / z} fill="none" stroke="#93c5fd" strokeWidth={1 / z} pointerEvents="none"/>; })}
              {bc && !ecrit && <rect x={bc.x - 3 / z} y={bc.y - 3 / z} width={bc.w + 6 / z} height={bc.h + 6 / z} fill="none" stroke="#1a73e8" strokeWidth={1 / z} strokeDasharray={`${4 / z} ${3 / z}`} pointerEvents="none"/>}
              {poignees && poignees.map(([k, x, y]) => <rect key={k} data-poignee={k} x={x - hs / 2} y={y - hs / 2} width={hs} height={hs} fill="#fff" stroke="#1a73e8" strokeWidth={1.5 / z} style={{ cursor: curseur[k] }}/>)}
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
      </div>
    </div>, document.body);
}
