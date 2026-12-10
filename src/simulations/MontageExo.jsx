// ════════════════════════════════════════════════════════════════════════════
//  « CONSTRUIRE UN MONTAGE » : la paillasse de l'exercice (pièces à glisser, emboîtement, vérification) et la légende du schéma.
//  Modèle : montageExo.js ; exercices : exosMontages.js ; moteur d'étapes : AtelierSituations.jsx.
//  Tactile : un toucher sur une pièce de la réserve la pose sur la paillasse ; on la fait ensuite glisser à sa place.
//  À la souris : on peut aussi la faire glisser directement depuis la réserve.
// ════════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { scenario, niveaux as niveauxMarche } from './montageMarche.js';
import { MarcheEffets, styleAnime } from './MontageMarche.jsx';
import {
  LARG, HAUT, BANC, NOMS, creerPiece, ajouterLibre, poser, tourner, retirer, groupe, deplacerGroupe, chercherAccroche, translater, centre,
  pieceSvg, pinceSvg, couche, estTuyau, ancres, TUYAUX, boitePiece, boutTuyau, referenceMontage, ciblesLegende, cibleProche, legendeJuste, disposerLegendes, bilanLegende,
  potenceDe, NIVEAUX,
} from './montageExo';
import { VERRERIE, elementSvg } from './texteDessin';
import './MontageExo.css';

const SEUIL = 48;
const trier = l => [...l].sort((a, b) => couche(a) - couche(b));


// ── décor commun : mur clair, carrelage discret, paillasse ──
function Decor({ uid, x0 = 0, w = LARG }) {
  return <>
    <defs>
      <linearGradient id={`${uid}mur`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset="1" stopColor="#eef2f7"/></linearGradient>
      <pattern id={`${uid}car`} width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0 L0 0 0 48" fill="none" stroke="#e2e8f0" strokeWidth="1"/></pattern>
      <linearGradient id={`${uid}banc`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9a06b"/><stop offset="0.35" stopColor="#b97a45"/><stop offset="1" stopColor="#8a5a31"/></linearGradient>
      <linearGradient id={`${uid}face`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c4f2a"/><stop offset="1" stopColor="#5b3a1f"/></linearGradient>
      <filter id={`${uid}ombre`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#0f172a" floodOpacity="0.16"/></filter>
      <filter id={`${uid}rouge`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#dc2626" floodOpacity="0.9"/></filter>
    </defs>
    <rect x={x0} y="0" width={w} height={BANC} fill={`url(#${uid}mur)`}/>
    <rect x={x0} y="0" width={w} height={BANC} fill={`url(#${uid}car)`} opacity="0.7"/>
    <rect x={x0} y={BANC} width={w} height="16" fill={`url(#${uid}banc)`}/>
    <rect x={x0} y={BANC + 16} width={w} height={HAUT - BANC - 16} fill={`url(#${uid}face)`}/>
    <line x1={x0} y1={BANC + 0.5} x2={x0 + w} y2={BANC + 0.5} stroke="#f3d3b0" strokeWidth="1.2" opacity=".8"/>
    <line x1={x0} y1={BANC + 16} x2={x0 + w} y2={BANC + 16} stroke="#4a2f19" strokeWidth="1.2"/>
  </>;
}
// cadre resserré sur un montage (marge m), en gardant la paillasse en bas
function vueSerree(l, m, mx = m) {
  const bs = l.map(boitePiece), x0 = Math.min(...bs.map(b => b.x)) - mx, x1 = Math.max(...bs.map(b => b.x + b.w)) + mx, y0 = Math.max(0, Math.min(...bs.map(b => b.y)) - m);
  return `${x0} ${y0} ${x1 - x0} ${HAUT - y0}`;
}
const svgHtml = (p, id) => ({ __html: pieceSvg(p, id) });
function Bout({ p, l = [] }) {
  const b = boutTuyau(p, l), fr = p.v === 'eauIn', vide = p.v === 'vide';
  return <g pointerEvents="none">
    <circle cx={p.x1} cy={p.y1} r="5" fill="none" stroke="#0f172a" strokeWidth="1.6"/>
    {b && (() => { const w = Math.max(52, b.txt.length * 7 + 14); return <>
      <rect x={b.x - w / 2} y={b.y + 6} width={w} height="18" rx="9" fill={fr ? '#e0f2fe' : vide ? '#fee2e2' : '#f1f5f9'} stroke={fr ? '#0284c7' : vide ? '#b91c1c' : '#64748b'} strokeWidth="1"/>
      <text x={b.x} y={b.y + 18.5} textAnchor="middle" fontSize="11.5" fontFamily="system-ui, sans-serif" fill={fr ? '#075985' : vide ? '#7f1d1d' : '#334155'}>{b.txt}</text></>; })()}
  </g>;
}
// Vignette d'une pièce de la réserve
function Vignette({ v, opt }) {
  if (TUYAUX[v]) {
    const T = TUYAUX[v], fin = v.startsWith('cable');
    return <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M6 8 Q34 4 30 34" fill="none" stroke={T.c} strokeWidth={fin ? 3 : 7} strokeLinecap="round"/>{!fin && <path d="M6 8 Q34 4 30 34" fill="none" stroke={T.r} strokeWidth="4" strokeLinecap="round"/>}<circle cx="6" cy="8" r="3.5" fill="none" stroke="#0f172a" strokeWidth="1.4"/></svg>;
  }
  if (v === 'potence') return <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><rect x="3" y="34" width="26" height="4" rx="1" fill="#94a3b8"/><line x1="8" y1="3" x2="8" y2="34" stroke="#64748b" strokeWidth="2.6"/><rect x="5" y="9" width="6" height="6" rx="1" fill="#475569"/><line x1="11" y1="12" x2="30" y2="12" stroke="#475569" strokeWidth="2"/><path d="M28 8 L36 8 M28 16 L36 16 M28 8 L28 16" stroke="#334155" strokeWidth="1.6" fill="none"/></svg>;
  if (v === 'elevateur') return <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><rect x="4" y="10" width="32" height="4" rx="1" fill="#cbd5e1" stroke="#475569"/><rect x="4" y="30" width="32" height="4" rx="1" fill="#cbd5e1" stroke="#475569"/><path d="M8 14 L32 30 M32 14 L8 30" stroke="#475569" strokeWidth="1.8"/></svg>;
  const d = VERRERIE[v], h = 36 / Math.max(1, d.ratio), w = h * d.ratio, liquide = d.int && opt && opt.r;
  const el = { t: 'verre', v, c: '#1e293b', e: 1.3, x: (40 - w) / 2, y: (40 - h) / 2, w, h, r: liquide ? opt.r : d.sol ? d.rdef : (v === 'thermometre' ? '#dc2626' : undefined), n: liquide ? opt.n : v === 'thermometre' ? 0.4 : undefined, vt: 1 };
  return <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" dangerouslySetInnerHTML={{ __html: elementSvg(el, `vg${v}`) }}/>;
}

// ════════════ étape « construire le montage » ════════════
// Plein écran : tout tient sur un seul écran (téléphone surtout). Écran entier du navigateur quand il le permet (Android, ordinateur) ; sinon (iPhone) un calque qui couvre la page.
function usePleinEcran() {
  const [plein, setPlein] = useState(false);
  const entrer = () => {
    setPlein(true);
    const d = document.documentElement;
    try { const r = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen && d.webkitRequestFullscreen(); if (r && r.catch) r.catch(() => {}); } catch { /* calque seul */ }
  };
  const sortir = () => {
    setPlein(false);
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch { /* sans effet */ }
  };
  useEffect(() => {
    if (!plein) return undefined;
    const b = document.body, avant = b.style.overflow; b.style.overflow = 'hidden';
    let etaitPlein = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const change = () => { const now = !!(document.fullscreenElement || document.webkitFullscreenElement); if (etaitPlein && !now) setPlein(false); etaitPlein = now; };
    const echap = ev => { if (ev.key === 'Escape') setPlein(false); };
    document.addEventListener('fullscreenchange', change); document.addEventListener('webkitfullscreenchange', change); window.addEventListener('keydown', echap);
    return () => { b.style.overflow = avant; document.removeEventListener('fullscreenchange', change); document.removeEventListener('webkitfullscreenchange', change); window.removeEventListener('keydown', echap); };
  }, [plein]);
  return { plein, entrer, sortir };
}

// Zoom de la paillasse : vue { z, cx, cy } (z = grossissement, centre en coordonnées de la paillasse), toujours contenue dans la paillasse
const ZMAX = 4;
const bornes = (a, lo, hi) => Math.min(hi, Math.max(lo, a));
function cadrerVue(v) {
  const z = bornes(v.z, 1, ZMAX), W = LARG / z, H = HAUT / z, x0 = bornes(v.cx - W / 2, 0, LARG - W), y0 = bornes(v.cy - H / 2, 0, HAUT - H);
  return { z, cx: x0 + W / 2, cy: y0 + H / 2, x0, y0, W, H };
}
function vueSurPieces(pieces) {
  if (!pieces.length) return { z: 1, cx: LARG / 2, cy: HAUT / 2 };
  const bs = pieces.filter(p => !estTuyau(p)).map(boitePiece); if (!bs.length) return { z: 1, cx: LARG / 2, cy: HAUT / 2 };
  const x0 = Math.min(...bs.map(b => b.x)), x1 = Math.max(...bs.map(b => b.x + b.w)), y0 = Math.min(...bs.map(b => b.y)), y1 = Math.max(...bs.map(b => b.y + b.h));
  const z = bornes(0.86 * Math.min(LARG / Math.max(60, x1 - x0), HAUT / Math.max(60, y1 - y0)), 1, 3.2);
  return { z, cx: (x0 + x1) / 2, cy: Math.min((y0 + y1) / 2 + 20, HAUT - HAUT / z / 2) };
}
// Zoom de la légende : la vue de base (viewBox du schéma) agrandie de z autour de (cx, cy)
function vueSurBase(b, v) {
  const z = bornes(v.z, 1, ZMAX), W = b.w / z, H = b.h / z, x0 = bornes(v.cx - W / 2, b.x, b.x + b.w - W), y0 = bornes(v.cy - H / 2, b.y, b.y + b.h - H);
  return { z, x0, y0, W, H, cx: x0 + W / 2, cy: y0 + H / 2 };
}
const IconePlein = ({ sortir }) => (
  <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    {sortir ? <path d="M7 2 V7 H2 M13 2 V7 H18 M7 18 V13 H2 M13 18 V13 H18"/> : <path d="M2 7 V2 H7 M13 2 H18 V7 M2 13 V18 H7 M18 13 V18 H13"/>}
  </svg>);

export function MontageEtape({ e, val, onChange, dernier, corrige, voir, onVerifier, niveau, onNiveau, niveauBloque, onCalque, onMarche, niveauImpose }) {
  const uid = useId().replace(/:/g, '');
  const svg = useRef(null), glis = useRef(null);
  const [hist, setHist] = useState([]), [fut, setFut] = useState([]);
  const pieces = useMemo(() => (val && val.pieces) || [], [val]), suivant = (val && val.n) || 1;
  const [apercu, setApercu] = useState(null), [halo, setHalo] = useState(null), [sel, setSel] = useState(null), [pose, setPose] = useState(null);
  const ref = useMemo(() => (voir ? referenceMontage(e) : null), [voir, e]);
  // « Mettre en route le montage » : scénario joué à chaque essai (dernier.t), puis le message habituel
  const [marche, setMarche] = useState(null), [tm, setTm] = useState(0);
  const essai = dernier && dernier.t;
  useEffect(() => {
    if (!essai) return undefined;
    const calme = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sc = scenario(e.regles, pieces);
    setMarche({ sc, pieces, fin: false, n: essai }); setTm(0);   // eslint-disable-line react-hooks/set-state-in-effect
    const t0 = Date.now(), d = (calme ? 0.6 : 1) * sc.duree * 1000;
    const id = setInterval(() => { const k = (Date.now() - t0) / d; if (k >= 1) { clearInterval(id); setTm(1); setMarche(m => (m && m.n === essai ? { ...m, fin: true } : m)); } else setTm(k); }, 90);
    return () => clearInterval(id);
  }, [essai]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (marche && marche.pieces !== pieces) setMarche(null); }, [pieces, marche]);   // eslint-disable-line react-hooks/set-state-in-effect
  const enRoute = !!marche && !marche.fin;
  useEffect(() => { if (onMarche) onMarche(enRoute); }, [enRoute]);   // eslint-disable-line react-hooks/exhaustive-deps
  const passer = () => { setMarche(m => (m ? { ...m, fin: true } : null)); setTm(1); };
  const animees = useMemo(() => {
    if (!marche) return null;
    const nv = niveauxMarche(marche.sc, marche.fin ? 1 : tm);
    return pieces.map(p => (nv[p.uid] ? { ...p, ...Object.fromEntries(Object.entries(nv[p.uid]).filter(([, v]) => v != null)) } : p));
  }, [marche, tm, pieces]);
  const montrees = apercu || animees || pieces;
  // indices visuels : 1 = matériel utile entouré, 2 = ordre de construction, 3 = calque du montage correct
  const [indice, setIndice] = useState(0), [ouverts, setOuverts] = useState({ recipients: true }), calqueVu = useRef(false);
  const rang = useMemo(() => { const r = {}; (e.reference || []).forEach((x, i) => { (r[x[0]] = r[x[0]] || []).push(i + 1); }); return r; }, [e.reference]);
  const calque = useMemo(() => (indice >= 3 ? referenceMontage(e) : null), [indice, e]);
  const suivantV = useMemo(() => {   // prochaine pièce à poser : la première de la référence dont le nombre n'est pas encore atteint
    const poses = {}, vus = {};
    for (const p of pieces) poses[p.v] = (poses[p.v] || 0) + 1;
    for (const r of e.reference || []) { vus[r[0]] = (vus[r[0]] || 0) + 1; if ((poses[r[0]] || 0) < vus[r[0]]) return r[0]; }
    return null;
  }, [pieces, e.reference]);
  const indiceSuivant = () => {
    if (indice >= 3) { setIndice(0); return; }
    const n = indice + 1; setIndice(n);
    if (n === 1 && e.groupes) setOuverts(o => { const m = { ...o }; for (const g of e.groupes) if (g.vs.some(v => rang[v])) m[g.id] = true; return m; });
    if (n === 3 && !calqueVu.current) { calqueVu.current = true; if (onCalque) onCalque(); }
  };
  const [enMain, setEnMain] = useState(null);
  const { plein, entrer, sortir } = usePleinEcran();
  const [vue, setVue] = useState({ z: 1, cx: LARG / 2, cy: HAUT / 2 });
  const vueRef = useRef(vue), pince = useRef(null), pan = useRef(null);
  useEffect(() => { vueRef.current = vue; }, [vue]);
  const V = cadrerVue(vue);
  // iPhone/iPad (Safari) n'applique pas « touch-action: none » : sans ceci, le doigt fait défiler la page au lieu de déplacer la pièce.
  // Écouteurs natifs non passifs : un doigt posé sur une pièce, puis qui glisse, ne fait ni défiler, ni zoomer, ni sélectionner.
  useEffect(() => {
    const s = svg.current; if (!s) return undefined;
    const surPiece = ev => !!(ev.target && ev.target.closest && ev.target.closest('.mx-el'));
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const debutT = ev => {
      if (ev.touches.length === 2) {   // pincement : on annule le geste en cours et on zoome
        ev.preventDefault(); glis.current = null; pan.current = null; setApercu(null); setEnMain(null); setHalo(null);
        const t = ev.touches, m = s.getScreenCTM();
        const w = new DOMPoint((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2).matrixTransform(m.inverse());   // point de la paillasse sous les doigts
        pince.current = { d0: dist(t), z0: cadrerVue(vueRef.current).z, wx: w.x, wy: w.y };
        return;
      }
      if (surPiece(ev) || (vueRef.current.z > 1 && !surPiece(ev))) ev.preventDefault();
    };
    const bougeT = ev => {
      if (pince.current && ev.touches.length === 2) {
        ev.preventDefault();
        const t = ev.touches, P = pince.current, z = bornes(P.z0 * dist(t) / P.d0, 1, ZMAX), m = s.getScreenCTM(), c = cadrerVue(vueRef.current);
        const mx = (t[0].clientX + t[1].clientX) / 2, my = (t[0].clientY + t[1].clientY) / 2;
        const ox = m.a * c.x0 + m.e, oy = m.d * c.y0 + m.f, a = m.a * z / c.z;   // bord gauche/haut de la vue à l'écran, échelle après zoom
        setVue({ z, cx: P.wx - (mx - ox) / a + LARG / z / 2, cy: P.wy - (my - oy) / a + HAUT / z / 2 });
        return;
      }
      if (glis.current || pan.current || surPiece(ev) || vueRef.current.z > 1) ev.preventDefault();
    };
    const finT = ev => { if (ev.touches.length < 2) pince.current = null; };
    s.addEventListener('touchstart', debutT, { passive: false });
    s.addEventListener('touchmove', bougeT, { passive: false });
    s.addEventListener('touchend', finT); s.addEventListener('touchcancel', finT);
    return () => { s.removeEventListener('touchstart', debutT); s.removeEventListener('touchmove', bougeT); s.removeEventListener('touchend', finT); s.removeEventListener('touchcancel', finT); };
  }, [plein]);
  const tuyauEnMain = !!apercu && enMain != null && estTuyau(apercu.find(p => p.uid === enMain) || {});
  const restant = v => { const it = e.pieces.find(p => p[0] === v); return it ? (it[2] || 1) - pieces.filter(p => p.v === v).length : 0; };

  const valider = (l, n = suivant) => { setHist(h => [...h.slice(-40), { pieces, n: suivant }]); setFut([]); onChange({ pieces: l, n }); };
  const point = ev => { const s = svg.current; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(s.getScreenCTM().inverse()); return { x: p.x, y: p.y }; };
  const signaler = (l, u) => { setPose(u); setTimeout(() => setPose(x => (x === u ? null : x)), 450); return l; };

  const ajouter = v => {
    if (restant(v) <= 0) return;
    const opt = (e.pieces.find(p => p[0] === v) || [])[1];
    const l = ajouterLibre(pieces, v, suivant, opt);
    valider(l, suivant + 1); setSel(suivant);
    const np = l.find(x => x.uid === suivant);
    if (np && vue.z > 1) { const c = centre(np); setVue(w => ({ ...w, cx: c.x, cy: c.y })); }   // zoomé : la pièce posée reste visible
  };
  const zoomer = f => setVue(w => ({ ...w, z: bornes(w.z * f, 1, ZMAX) }));
  const cadrer = () => setVue(vueSurPieces(pieces));
  const toutVoir = () => setVue({ z: 1, cx: LARG / 2, cy: HAUT / 2 });
  // ── glisser ──
  const debut = (ev, u) => {
    if (ev.button > 0) return;
    ev.stopPropagation(); ev.preventDefault();
    try { svg.current.setPointerCapture(ev.pointerId); } catch { /* sans effet */ }
    glis.current = { u, p0: point(ev), depart: pieces, S: groupe(pieces, u), bouge: false };
    setSel(u);
  };
  const debutReserve = (ev, v) => {
    if (ev.pointerType === 'touch' || ev.button > 0 || restant(v) <= 0) return;   // au doigt : un toucher suffit (clic)
    ev.preventDefault();
    const opt = (e.pieces.find(p => p[0] === v) || [])[1], p0 = point(ev);
    let p = creerPiece(v, suivant, opt);
    const c = centre(p); p = translater(p, p0.x - c.x, p0.y - c.y);
    const depart = [...pieces, p];
    try { svg.current.setPointerCapture(ev.pointerId); } catch { /* sans effet */ }
    glis.current = { u: suivant, p0, depart, S: new Set([suivant]), bouge: false, nouveau: v, ev0: [ev.clientX, ev.clientY] };
    setApercu(depart);
  };
  const bouger = ev => {
    const pn = pan.current;
    if (pn) { const a = svg.current.getScreenCTM().a; setVue({ z: pn.z, cx: pn.cx - (ev.clientX - pn.x) / a, cy: pn.cy - (ev.clientY - pn.y) / a }); return; }
    const g = glis.current; if (!g) return;
    const p = point(ev), dx = p.x - g.p0.x, dy = p.y - g.p0.y;
    if (!g.bouge && Math.hypot(dx, dy) < 3) return;
    if (!g.bouge) setEnMain(g.u);
    g.bouge = true;
    const l = deplacerGroupe(g.depart, g.u, dx, dy, g.S);
    setApercu(l);
    const a = chercherAccroche(l, g.u, SEUIL, g.S);
    setHalo(a ? { x: a.x, y: a.y } : null);
  };
  const fin = ev => {
    if (pan.current) { pan.current = null; return; }
    const g = glis.current; glis.current = null; setHalo(null); setEnMain(null);
    if (!g) return;
    if (g.nouveau && !g.bouge) { setApercu(null); ajouter(g.nouveau); return; }
    if (!g.bouge) { setApercu(null); return; }
    const p = point(ev);
    if (g.nouveau && (p.x < 0 || p.x > LARG || p.y < 0 || p.y > HAUT)) { setApercu(null); return; }   // lâché hors de la paillasse
    const l = poser(apercu || g.depart, g.u, SEUIL);
    setApercu(null);
    valider(signaler(l, g.u), g.nouveau ? suivant + 1 : suivant);
  };
  const choisie = pieces.find(p => p.uid === sel);
  const tournerSel = da => { if (choisie && !estTuyau(choisie)) valider(tourner(pieces, sel, da)); };
  const potSel = choisie && choisie.v !== 'potence' ? potenceDe(pieces, choisie) : null;
  // retirer une pièce tenue retire aussi sa pince (elle revient dans la réserve)
  const retirerSel = () => { if (!choisie) return; let l = retirer(pieces, sel); if (potSel) l = retirer(l, potSel.uid); valider(l); setSel(null); };
  const retirerPince = () => { if (potSel) valider(retirer(pieces, potSel.uid)); };
  const annuler = () => { try { svg.current.focus({ preventScroll: true }); } catch { /* sans effet */ } const h = hist[hist.length - 1]; if (h) { setHist(x => x.slice(0, -1)); setFut(f => [...f, { pieces, n: suivant }]); onChange(h); setSel(null); } };
  const retablir = () => { try { svg.current.focus({ preventScroll: true }); } catch { /* sans effet */ } const h = fut[fut.length - 1]; if (h) { setFut(x => x.slice(0, -1)); setHist(x => [...x, { pieces, n: suivant }]); onChange(h); setSel(null); } };
  const toutEffacer = () => { if (pieces.length && window.confirm('Retirer toutes les pièces de la paillasse ?')) { valider([], suivant); setSel(null); } };
  const clavier = ev => {
    if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'z' || ev.key === 'Z' || ev.key === 'y')) { ev.preventDefault(); if (ev.key === 'y' || ev.shiftKey) retablir(); else annuler(); return; }
    if (!choisie) return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); retirerSel(); }
    else if (ev.key === 'r' || ev.key === 'R') { ev.preventDefault(); tournerSel(ev.key === 'R' ? -15 : 15); }
    else if (ev.key.startsWith('Arrow')) { ev.preventDefault(); const d = ev.shiftKey ? 10 : 2, [dx, dy] = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[ev.key]; valider(poser(deplacerGroupe(pieces, sel, dx, dy), sel, 12)); }
  };

  const msg = dernier && !dernier.ok ? (e.regles.find(r => r.id === dernier.id) || {}).msgs : null;
  const rouges = dernier && !dernier.ok && dernier.niveau >= 1 ? new Set(dernier.cibles || []) : new Set();
  const perime = dernier && !corrige;

  const bouton = ([v, opt]) => {
    const n = restant(v), utile = !!rang[v];
    return <button key={v} type="button" role="listitem" disabled={n <= 0} data-montage-piece={v}
      className={`mx-piece${n <= 0 ? ' mx-piece-prise' : ''}${indice >= 1 && utile ? ' mx-utile' : ''}${indice >= 1 && !utile ? ' mx-hors' : ''}${indice >= 2 && n > 0 && v === suivantV ? ' mx-suivant' : ''}`}
      onPointerDown={ev => debutReserve(ev, v)}
      onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ajouter(v); } }}
      onPointerUp={ev => { if (ev.pointerType === 'touch') ajouter(v); }}
      title={n <= 0 ? `${NOMS[v]} : déjà sur la paillasse` : `${NOMS[v]} : touchez pour la poser, ou faites-la glisser`}>
      <Vignette v={v} opt={opt}/><span>{NOMS[v]}</span>{n > 1 && Number.isFinite(n) && <b className="mx-nb">×{n}</b>}
      {indice >= 2 && utile && n > 0 && <b className="mx-rang" aria-label={`étape ${rang[v].join(' et ')}`}>{rang[v].join('·')}</b>}
    </button>;
  };
  const infoIndice = ['', 'Les pièces utiles sont entourées dans la réserve ; les autres sont atténuées.', 'Les numéros donnent l’ordre de construction ; la prochaine pièce à poser clignote.', 'Le calque gris montre le montage correct : posez les pièces sur leur silhouette. Cet indice compte comme une correction vue.'][indice];
  const niv = NIVEAUX.find(x => x[0] === niveau);

  const corps = (
    <div className={`mx${plein ? ' mx-plein' : ''}`} onKeyDown={clavier} role={plein ? 'dialog' : undefined} aria-modal={plein || undefined} aria-label={plein ? 'Construire le montage, plein écran' : undefined}>
      {plein && <div className="mx-plein-haut">
        <span className="mx-plein-titre">Construire le montage</span>
        <button type="button" className="mx-quitter" onClick={sortir} data-montage-plein-sortir><IconePlein sortir/>Quitter le plein écran</button>
      </div>}
      {!plein && onNiveau && <div className="mx-niveaux" role="radiogroup" aria-label="Niveau de difficulté">
        <span className="mx-niveaux-titre">Niveau</span>
        {NIVEAUX.map(([id, nomN, desc]) => <button key={id} type="button" role="radio" aria-checked={niveau === id} title={desc} disabled={niveauBloque}
          className={`mx-niveau${niveau === id ? ' mx-niveau-actif' : ''}`} onClick={() => { if (id !== niveau) { setIndice(0); onNiveau(id); } }} data-montage-niveau={id}>{nomN}</button>)}
        {niv && <span className="mx-niveaux-desc">{niveauImpose ? 'Niveau imposé par le professeur. ' : ''}{niv[2]}</span>}
      </div>}
      <div className="mx-plan">
      {e.groupes
        ? <div className="mx-reserve mx-groupes" role="group" aria-label="Matériel disponible, par famille">
          {e.groupes.map(g => {
            const ouvert = !!ouverts[g.id], util = indice >= 1 && g.vs.some(v => rang[v]);
            return <div key={g.id} className="mx-groupe" data-montage-groupe={g.id}>
              <button type="button" className={`mx-groupe-titre${util ? ' mx-groupe-utile' : ''}`} aria-expanded={ouvert} onClick={() => setOuverts(o => ({ ...o, [g.id]: !o[g.id] }))}>
                <span aria-hidden="true">{ouvert ? '▾' : '▸'}</span> {g.titre} <span className="mx-groupe-nb">{g.vs.length}</span></button>
              {ouvert && <div className="mx-groupe-liste" role="list">{g.vs.map(v => bouton(e.pieces.find(p => p[0] === v)))}</div>}
            </div>;
          })}
        </div>
        : <div className="mx-reserve" role="list" aria-label="Matériel disponible">{e.pieces.map(bouton)}</div>}
      <div className="mx-cadre">
        <svg ref={svg} tabIndex={-1} className={`mx-svg mx-tactile sans-zoom${enRoute ? ' mx-en-route' : ''}`} viewBox={`${V.x0} ${V.y0} ${V.W} ${V.H}`} role="img" aria-label="Paillasse : montage en cours"
          onPointerMove={bouger} onPointerUp={fin} onPointerCancel={fin} onPointerDownCapture={() => { try { svg.current.focus({ preventScroll: true }); } catch { /* sans effet */ } }} onPointerDown={ev => {
            if (ev.target === svg.current || ev.target.dataset.fond) {
              setSel(null);
              if (V.z > 1 && !pince.current) { try { svg.current.setPointerCapture(ev.pointerId); } catch { /* sans effet */ } pan.current = { x: ev.clientX, y: ev.clientY, cx: V.cx, cy: V.cy, z: V.z }; }
            }
          }}>
          <Decor uid={uid}/>
          <rect data-fond="1" x="0" y="0" width={LARG} height={HAUT} fill="transparent"/>
          {!montrees.length && !calque && <text x={LARG / 2} y={BANC / 2} textAnchor="middle" fontSize="19" fill="#94a3b8" fontFamily="system-ui, sans-serif">Posez le matériel ici : touchez une pièce de la réserve</text>}
          {calque && <g className="mx-calque" pointerEvents="none" opacity=".3" aria-hidden="true">
            {trier(calque).map((p, i) => <g key={p.uid}><g dangerouslySetInnerHTML={svgHtml(p, `${uid}k${i}`)}/>{estTuyau(p) && <Bout p={p} l={calque}/>}</g>)}
            {calque.filter(p => p.v === 'potence').map((p, i) => <g key={`kc${p.uid}`} dangerouslySetInnerHTML={{ __html: pinceSvg(p, `${uid}kc${i}`) }}/>)}
          </g>}
          <g className={marche && marche.sc.tremble && !marche.fin ? 'mx-a-tremble' : undefined}>
          {trier(montrees).map((p, i) => (
            <g key={p.uid} data-uid={p.uid} data-v={p.v} className={`mx-el${sel === p.uid ? ' mx-sel' : ''}${pose === p.uid ? ' mx-pose' : ''}`}
              style={marche ? styleAnime(marche.sc.pcs[p.uid]) : undefined}
              filter={rouges.has(p.uid) || (marche && marche.sc.pcs[p.uid]?.a === 'clignote') ? `url(#${uid}rouge)` : `url(#${uid}ombre)`} onPointerDown={ev => debut(ev, p.uid)}>
              <g dangerouslySetInnerHTML={svgHtml(p, `${uid}${i}`)}/>
              {!estTuyau(p) && (() => {   // zone de prise : le rectangle de la pièce, tourné avec elle (un réfrigérant incliné ne capte plus les clics autour de lui)
                if (p.v === 'potence') { const t = p.x + p.w * (p.fx ? 0.6 : 0.4); return <rect className="mx-zone" x={t - 10} y={p.y} width="20" height={p.h} rx="6"/>; }   // la tige seule : la potence ne masque plus les pièces
                const m = Math.max(5, 16 - Math.min(p.w, p.h) / 3), c = centre(p);
                return <rect className="mx-zone" x={p.x - m} y={p.y - m} width={p.w + 2 * m} height={p.h + 2 * m} rx="6" transform={p.rot ? `rotate(${p.rot} ${c.x} ${c.y})` : undefined}/>; })()}
              {estTuyau(p) && <Bout p={p} l={montrees}/>}
            </g>
          ))}
          {montrees.filter(p => p.v === 'potence').map((p, i) => <g key={`pi${p.uid}`} pointerEvents="none" dangerouslySetInnerHTML={{ __html: pinceSvg(p, `${uid}c${i}`) }}/>)}
          </g>
          {marche && <MarcheEffets key={marche.n} sc={marche.sc} t={marche.fin ? 1 : tm} uid={uid}/>}
          {montrees.flatMap(p => (estTuyau(p) ? [] : ancres(p).filter(a => a.k === 'eau' || a.k === 'vide' || a.k === 'prise')).map(a => <circle key={`${p.uid}-${a.n}`} data-eau={a.n} className={`mx-port${tuyauEnMain ? ' mx-port-actif' : ''}`} cx={a.x} cy={a.y} r="6"/>))}
          {halo && <circle className="mx-halo" cx={halo.x} cy={halo.y} r="13"/>}
        </svg>
        {marche && <div key={marche.n} className={`mx-bandeau mx-bandeau-${marche.sc.ok ? 'ok' : ['probleme', 'froid', 'inutile'].includes(marche.sc.type) ? 'info' : 'ko'}`} role="status" data-montage-marche={marche.sc.type}>{marche.sc.texte}</div>}
        {enRoute && <button type="button" className="mx-passer" onClick={passer} data-montage-passer>Passer l’animation</button>}
      </div>
      </div>
      <div className="mx-outils">
        <span className="mx-histo" role="group" aria-label="Annuler ou rétablir">
          <button type="button" className="mx-annuler" onClick={annuler} disabled={!hist.length} title="Annuler le dernier geste (Ctrl+Z)" data-montage-annuler><span aria-hidden="true">↶</span> Annuler</button>
          <button type="button" onClick={retablir} disabled={!fut.length} title="Rétablir (Ctrl+Y)" aria-label="Rétablir" data-montage-retablir><span aria-hidden="true">↷</span></button>
        </span>
        <button type="button" className={`mx-indice${indice ? ' mx-indice-actif' : ''}`} onClick={indiceSuivant} data-montage-indice title="Indice visuel, en trois temps : matériel utile, ordre, puis calque du montage">
          {indice === 0 ? 'Indice visuel' : indice < 3 ? `Indice suivant (${indice + 1}/3)` : 'Masquer les indices'}</button>
        {choisie ? <>
          <span className="mx-nom">{NOMS[choisie.v]}</span>
          {!estTuyau(choisie) && <><button type="button" onClick={() => tournerSel(-15)} title="Tourner vers la gauche (Maj+R)" aria-label="Tourner vers la gauche">↺</button>
            <button type="button" onClick={() => tournerSel(15)} title="Tourner vers la droite (R)" aria-label="Tourner vers la droite">↻</button></>}
          {potSel && <button type="button" onClick={retirerPince} data-montage-retirer-pince>Retirer la pince</button>}
          <button type="button" onClick={retirerSel} data-montage-retirer>Retirer</button>
        </> : <span className="mx-aide">Faites glisser une pièce près de sa place : elle s’emboîte d’elle-même. Pour tenir une pièce, approchez-en une pince : la potence suit.</span>}
        <span className="mx-espace"/>
        <span className="mx-zoom" role="group" aria-label="Zoom de la paillasse">
          <button type="button" onClick={() => zoomer(1 / 1.4)} disabled={V.z <= 1} aria-label="Éloigner" title="Éloigner">−</button>
          <button type="button" onClick={() => zoomer(1.4)} disabled={V.z >= ZMAX} aria-label="Agrandir" title="Agrandir">+</button>
          <button type="button" onClick={V.z > 1 && !pieces.length ? toutVoir : cadrer} data-montage-cadrer title="Agrandir sur le montage">Cadrer</button>
          {V.z > 1 && <button type="button" onClick={toutVoir} title="Revoir toute la paillasse">Tout voir</button>}
        </span>
        <button type="button" onClick={toutEffacer} disabled={!pieces.length}>Tout retirer</button>
        {!plein && <button type="button" className="mx-btn-plein" onClick={entrer} data-montage-plein><IconePlein/>Plein écran</button>}
      </div>
      {indice > 0 && <div className="mx-indice-info" role="status" data-montage-indice-info={indice}>{infoIndice}</div>}
      {dernier && !enRoute && (dernier.ok
        ? <div className="mx-retour mx-ok" role="status">Montage correct : il fonctionne, chaque pièce est à sa place.{plein && <button type="button" className="mx-suite" onClick={sortir}>Continuer l’exercice</button>}</div>
        : <div className={`mx-retour${perime ? ' mx-perime' : ''}`} role="status" data-montage-retour={dernier.id}>
          <div className="mx-retour-titre">{dernier.n > 1 ? `Encore ${dernier.n} points à revoir. Commençons par celui-ci :` : 'Encore un point à revoir :'}</div>
          {msg && <div className="mx-retour-msg">{msg[Math.min(dernier.niveau, msg.length - 1)]}</div>}
          <div className="mx-retour-pied">{perime ? 'Montage modifié : remettez-le en route.' : dernier.niveau < 2 ? 'Si ce point reste à revoir, le prochain essai en dira plus.' : 'La pièce concernée est entourée de rouge.'}</div>
        </div>)}
      {plein && onVerifier && <div className="mx-plein-bas">
        <button type="button" className="mx-verifier" onClick={onVerifier} disabled={enRoute} data-montage-verifier><svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2.5 1.5 L10.5 6 L2.5 10.5 Z" fill="currentColor"/></svg>Mettre en route le montage</button>
      </div>}
      {ref && !plein && <div className="mx-ref">
        <div className="mx-ref-titre">Un montage correct</div>
        <svg className="mx-svg" viewBox={vueSerree(ref, 40)} role="img" aria-label="Montage correct">
          <Decor uid={`${uid}r`}/>
          {trier(ref).map((p, i) => <g key={p.uid} filter={`url(#${uid}rombre)`}><g dangerouslySetInnerHTML={svgHtml(p, `${uid}r${i}`)}/>{estTuyau(p) && <Bout p={p} l={ref}/>}</g>)}
          {ref.filter(p => p.v === 'potence').map((p, i) => <g key={`pi${p.uid}`} dangerouslySetInnerHTML={{ __html: pinceSvg(p, `${uid}rc${i}`) }}/>)}
        </svg>
      </div>}
    </div>
  );
  return plein && typeof document !== 'undefined' ? <>{createPortal(corps, document.body)}<div className="mx-plein-place">Montage ouvert en plein écran.</div></> : corps;
}

// ════════════ étape « légender le schéma » ════════════
const MARGE = 235;
export function LegendeMontageEtape({ e, montage, val, onChange, corrige, voir, onVerifier }) {
  const uid = useId().replace(/:/g, '');
  const svg = useRef(null);
  const { plein, entrer, sortir } = usePleinEcran();
  const [choix, setChoix] = useState(null);
  const [zv, setZv] = useState({ z: 1, cx: 0, cy: 0 });
  const zvRef = useRef(zv), baseRef = useRef({ x: 0, y: 0, w: 1, h: 1 }), pinceL = useRef(null), panL = useRef(null);
  const [etroit] = useState(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width: 600px)').matches);
  const comp = etroit || plein;   // schéma serré et pastilles numérotées : sur téléphone et en plein écran
  const poses = useMemo(() => (val && val.poses) || {}, [val]);
  const cibles = useMemo(() => ciblesLegende(montage), [montage]);
  const [ordre] = useState(() => [...e.legendes].map(l => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
  // correction : chaque légende utile sur une cible du bon type
  const correction = useMemo(() => {
    const out = {};
    for (const l of e.legendes) if (l.cible) { const c = cibles.find(x => [].concat(l.cible).includes(x.v) && !Object.values(out).includes(x.cle)); if (c) out[l.id] = c.cle; }
    return out;
  }, [e, cibles]);
  const affiches = voir ? correction : poses;
  const bs = montage.map(boitePiece), bx0 = Math.min(...bs.map(b => b.x)), bx1 = Math.max(...bs.map(b => b.x + b.w));
  const xg = bx0 - 26, xd = bx1 + 26, vx0 = xg - MARGE, vw = xd + MARGE - vx0, vy0 = Math.max(0, Math.min(...bs.map(b => b.y)) - 36);
  const places = disposerLegendes(affiches, cibles, { xg, xd, milieu: (bx0 + bx1) / 2 });
  const [bx, by, bw, bh] = (comp ? vueSerree(montage, 30, 24) : `${vx0} ${vy0} ${vw} ${HAUT - vy0}`).split(' ').map(Number);
  const base = { x: bx, y: by, w: bw, h: bh }, ZV = vueSurBase(base, zv.z > 1 && !zv.cx ? { ...zv, cx: bx + bw / 2, cy: by + bh / 2 } : zv);
  useEffect(() => { zvRef.current = zv; baseRef.current = { x: bx, y: by, w: bw, h: bh }; }, [zv, bx, by, bw, bh]);
  const zoomer = f => setZv(w => { const c = vueSurBase(baseRef.current, w.z === 1 ? { ...w, cx: baseRef.current.x + baseRef.current.w / 2, cy: baseRef.current.y + baseRef.current.h / 2 } : w); return { z: bornes(c.z * f, 1, ZMAX), cx: c.cx, cy: c.cy }; });
  // pincement à deux doigts (écouteurs natifs : iPhone)
  useEffect(() => {
    const s = svg.current; if (!s) return undefined;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const debut = ev => {
      if (ev.touches.length === 2) {
        ev.preventDefault(); panL.current = null;
        const t = ev.touches, w = new DOMPoint((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2).matrixTransform(s.getScreenCTM().inverse());
        pinceL.current = { d0: dist(t), z0: vueSurBase(baseRef.current, zvRef.current).z, wx: w.x, wy: w.y };
      } else if (zvRef.current.z > 1) ev.preventDefault();
    };
    const bouge = ev => {
      if (pinceL.current && ev.touches.length === 2) {
        ev.preventDefault();
        const t = ev.touches, P = pinceL.current, b = baseRef.current, z = bornes(P.z0 * dist(t) / P.d0, 1, ZMAX), m = s.getScreenCTM(), c = vueSurBase(b, zvRef.current);
        const mx = (t[0].clientX + t[1].clientX) / 2, my = (t[0].clientY + t[1].clientY) / 2, ox = m.a * c.x0 + m.e, oy = m.d * c.y0 + m.f, a = m.a * z / c.z;
        setZv({ z, cx: P.wx - (mx - ox) / a + b.w / z / 2, cy: P.wy - (my - oy) / a + b.h / z / 2 });
      } else if (zvRef.current.z > 1) ev.preventDefault();
    };
    const fin = ev => { if (ev.touches.length < 2) pinceL.current = null; };
    s.addEventListener('touchstart', debut, { passive: false }); s.addEventListener('touchmove', bouge, { passive: false });
    s.addEventListener('touchend', fin); s.addEventListener('touchcancel', fin);
    return () => { s.removeEventListener('touchstart', debut); s.removeEventListener('touchmove', bouge); s.removeEventListener('touchend', fin); s.removeEventListener('touchcancel', fin); };
  }, [plein]);
  const point = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.current.getScreenCTM().inverse()); return { x: p.x, y: p.y }; };
  const toucher = ev => {
    if (!choix || voir) return;
    const p = point(ev), c = cibleProche(cibles, p.x, p.y, 80); if (!c) return;
    const n = Object.fromEntries(Object.entries(poses).filter(([id, cle]) => id !== choix && cle !== c.cle));
    n[choix] = c.cle; onChange({ poses: n }); setChoix(null);
  };
  // zoomé : un doigt qui glisse déplace la vue ; un simple toucher pose la légende (au relâchement)
  const appui = ev => {
    if (zvRef.current.z <= 1) { toucher(ev); return; }
    if (pinceL.current) return;
    try { svg.current.setPointerCapture(ev.pointerId); } catch { /* sans effet */ }
    panL.current = { x: ev.clientX, y: ev.clientY, cx: ZV.cx, cy: ZV.cy, bouge: false };
  };
  const glisse = ev => {
    const pn = panL.current; if (!pn || pinceL.current) return;
    if (!pn.bouge && Math.hypot(ev.clientX - pn.x, ev.clientY - pn.y) < 6) return;
    pn.bouge = true; const a = svg.current.getScreenCTM().a;
    setZv({ z: zvRef.current.z, cx: pn.cx - (ev.clientX - pn.x) / a, cy: pn.cy - (ev.clientY - pn.y) / a });
  };
  const leve = ev => { const pn = panL.current; panL.current = null; if (pn && !pn.bouge && ev.type === 'pointerup') toucher(ev); };
  const enlever = id => { if (voir) return; const n = { ...poses }; delete n[id]; onChange({ poses: n }); };
  const num = id => ordre.findIndex(l => l.id === id) + 1;
  const etat = l => (!(corrige || voir) ? '' : legendeJuste(l, affiches[l.id], cibles) ? ' mx-etq-bon' : ' mx-etq-faux');
  const txt = id => e.legendes.find(l => l.id === id).txt;
  const bilan = plein && corrige ? bilanLegende(e, montage, val) : null;
  const corps = (
    <div className={`mx${plein ? ' mx-plein mx-plein-leg' : ''}`} role={plein ? 'dialog' : undefined} aria-modal={plein || undefined} aria-label={plein ? 'Légender le schéma, plein écran' : undefined}>
      {plein && <div className="mx-plein-haut">
        <span className="mx-plein-titre">Légender le schéma</span>
        <button type="button" className="mx-quitter" onClick={sortir} data-montage-plein-sortir><IconePlein sortir/>Quitter le plein écran</button>
      </div>}
      <div className="mx-etiquettes" role="list" aria-label="Étiquettes">
        {ordre.map(l => {
          const posee = affiches[l.id] != null;
          return <button key={l.id} type="button" role="listitem" data-legende={l.id} className={`mx-etq${choix === l.id ? ' mx-etq-choisie' : ''}${posee ? ' mx-etq-posee' : ''}${etat(l)}`}
            aria-pressed={choix === l.id} onClick={() => (posee && !voir ? enlever(l.id) : setChoix(c => (c === l.id ? null : l.id)))} disabled={voir}>
            {comp && posee && <b className="mx-etq-num">{num(l.id)}</b>}{l.txt}{posee && <span className="mx-etq-x" aria-hidden="true">{voir ? '' : ' ×'}</span>}
          </button>;
        })}
      </div>
      <p className="mx-consigne" aria-live="polite">{voir ? 'Voici les légendes attendues.' : choix ? <>Touchez sur le schéma ce que désigne <b>« {txt(choix)} »</b>.</> : Object.keys(poses).length ? 'Touchez une étiquette posée pour la retirer.' : '\u00a0'}</p>
      <div className="mx-cadre">
        <svg ref={svg} className={`mx-svg sans-zoom${choix ? ' mx-vise' : ''}`} viewBox={`${ZV.x0} ${ZV.y0} ${ZV.W} ${ZV.H}`} role="img" aria-label="Schéma à légender" onPointerDown={appui} onPointerMove={glisse} onPointerUp={leve} onPointerCancel={leve}>
          <Decor uid={uid} x0={vx0} w={vw}/>
          {trier(montage).map((p, i) => <g key={p.uid} data-lv={p.v} filter={`url(#${uid}ombre)`}><g dangerouslySetInnerHTML={svgHtml(p, `${uid}${i}`)}/>{estTuyau(p) && <Bout p={p} l={montage}/>}</g>)}
          {montage.filter(p => p.v === 'potence').map((p, i) => <g key={`pi${p.uid}`} pointerEvents="none" dangerouslySetInnerHTML={{ __html: pinceSvg(p, `${uid}c${i}`) }}/>)}
          {choix && cibles.map(c => <circle key={c.cle} className="mx-cible" cx={c.x} cy={c.y} r="7"/>)}
          {comp && Object.entries(affiches).map(([id, cle]) => {
            const c = cibles.find(x => x.cle === cle); if (!c) return null;
            const l = e.legendes.find(x => x.id === id), bon = (corrige || voir) ? legendeJuste(l, cle, cibles) : null, coul = bon == null ? '#0369a1' : bon ? '#15803d' : '#b91c1c';
            return <g key={id} className="mx-leg" onPointerDown={ev => { ev.stopPropagation(); enlever(id); }}>
              <circle cx={c.x} cy={c.y} r="15" fill={coul} stroke="#fff" strokeWidth="2.5"/>
              <text x={c.x} y={c.y + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">{num(id)}</text>
            </g>;
          })}
          {!comp && places.map(pl => {
            const l = e.legendes.find(x => x.id === pl.id), bon = (corrige || voir) ? legendeJuste(l, affiches[l.id], cibles) : null;
            const coul = bon == null ? '#1e293b' : bon ? '#15803d' : '#b91c1c', lx = pl.gauche ? pl.x + 6 : pl.x - 6;
            return <g key={pl.id}>
              <line x1={lx} y1={pl.y} x2={pl.px} y2={pl.py} stroke={coul} strokeWidth="1.3" pointerEvents="none"/>
              <circle cx={pl.px} cy={pl.py} r="3" fill={coul} pointerEvents="none"/>
              <text className="mx-leg" onPointerDown={ev => { ev.stopPropagation(); enlever(pl.id); }} x={pl.x} y={pl.y + 5} textAnchor={pl.gauche ? 'end' : 'start'} fontSize="15" fontWeight="600" fontFamily="system-ui, sans-serif" fill={coul} paintOrder="stroke" stroke="#f8fafc" strokeWidth="4">{l.txt}</text>
            </g>;
          })}
        </svg>
      </div>
      <div className="mx-outils">
        <span className="mx-zoom" role="group" aria-label="Zoom du schéma">
          <button type="button" onClick={() => zoomer(1 / 1.4)} disabled={ZV.z <= 1} aria-label="Éloigner" title="Éloigner">−</button>
          <button type="button" onClick={() => zoomer(1.4)} disabled={ZV.z >= ZMAX} aria-label="Agrandir" title="Agrandir" data-legende-zoom>+</button>
          {ZV.z > 1 && <button type="button" onClick={() => setZv({ z: 1, cx: 0, cy: 0 })} title="Revoir tout le schéma">Tout voir</button>}
        </span>
        <span className="mx-espace"/>
        {!plein && !voir && <button type="button" className="mx-btn-plein" onClick={entrer} data-montage-plein><IconePlein/>Plein écran</button>}
      </div>
      {bilan && <div className={`mx-retour${bilan.ok ? ' mx-ok' : ''}`} role="status">
        {bilan.ok ? 'Toutes les légendes sont justes.' : `${bilan.justes} étiquette${bilan.justes > 1 ? 's' : ''} sur ${bilan.total} bien traitée${bilan.justes > 1 ? 's' : ''} : les étiquettes en rouge sont à revoir (une intruse doit rester dans la liste).`}
        {bilan.ok && <button type="button" className="mx-suite" onClick={sortir}>Continuer l’exercice</button>}
      </div>}
      {plein && onVerifier && <div className="mx-plein-bas">
        <button type="button" className="mx-verifier" onClick={onVerifier} data-montage-verifier>✓ Corriger</button>
      </div>}
    </div>
  );
  return plein && typeof document !== 'undefined' ? <>{createPortal(corps, document.body)}<div className="mx-plein-place">Légende ouverte en plein écran.</div></> : corps;
}
