// ════════════════════════════════════════════════════════════════════════════
//  OUTIL 436 — SIMULATEUR DE TITRAGES (acide-base, suivi pH-métrique)
//  Un logiciel de simulation qu'on paramètre (bécher, burette), pas une simulation guidée : pas de parcours, de défi ni d'exercices.
//  Capacité BTS MDC : « Utiliser un logiciel de simulation pour déterminer des courbes de répartitions ou de titrage,
//  proposer ou adapter des protocoles, confronter la courbe simulée à la courbe expérimentale et exploiter les résultats. »
//  Modèle : simTitrageModele.js (solveur général, testé) ; bibliothèque : simTitrageCatalogue.js (constantes sourcées) ;
//  export vers le tableur : simTitrageExport.js (même chemin que la page Arduino).
//  Lisible sans la couleur : chaque courbe a son type de trait et son nom écrit sur le graphique.
// ════════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { KIT, lireNombre, useEtatPersistant } from "../commun";
import { useSession } from "../serveur";
import { Pic } from "../Pictos";
import { CLE_ARDUINO } from "../passerelleArduino";
import { useMesuresArduino } from "./chateauLaboMesures";
import { SOURCES, SYSTEMES } from "./simTitrageCatalogue";
import { REACTIFS, reactif, SOLIDES, COMPOSANTS, REFERENCES, espSol, MILIEUX, COUPLES_FORMELS } from "./simChimie";
import { courbe, inventaire, pointUnique, repartitionPoint, exclusParDefaut, especesDuMilieu, HYPOTHESES_FORMELS, HYPOTHESES_RETOUR, HYPOTHESES_ASCORBIQUE, ascorbiqueOxyde, ascorbiqueNonModelise, volumeInitial } from "./simTitrageG";
import { sauts } from "./simTitrageModele";
import ChoixEspece from "./SimTitrageBibliotheque";
import SchemaMontage from "./SimTitrageMontage";
const ETAPES = ['becher', 'burette', 'suivi', 'indic'];   // ordre des zones numérotées du schéma
import { couleurSolution } from "./simTitrageCouleurs";
import FenetreExemples from "./SimTitrageExemplesFenetre";
import AjusterModele from "./SimTitrageAjuster";
import { etatExemple, encoderTitrage, decoderTitrage } from "./simTitrageExemples";
import { indicsDuGroupe, GROUPES_INDIC, HYPOTHESES_INDIC, indicateur, sourceIndic, descrIndic, bandeau, zoneVirage, teintePoint } from "./simTitrageIndicateurs";
import { feuille, texteTabule, HYPOTHESES, HYPOTHESES_TAMPON, HYPOTHESES_SIGMA, HYPOTHESES_E, sigmaAffichee, potentiel, sigleRef, nomPX, formesVisibles, pctForme, sourcesUtilisees, lireMesuresCollees } from "./simTitrageExport";

const ACCENT = '#0369a1';
const CLE = 'simtitrage-v1';
const INIT = { becher: [{ id: 'phosphorique-0', c: '0,050' }], V0: '10', Veau: '40', burette: { id: 'naoh', c: '0,100' }, Vb: 25,
  derivee: false, repart: true, indic: '', pas: 0.1, expDer: true, expPct: true, grandeur: 'pH', corrige: false, expSigma: false, electrode: 'pt', ref: 'esh', px: '', exclus: [], element: '', phMode: 'calcule', phVal: '7', milieu: '', exces: null };
const BECHER_MAX = 4, GARDEES_MAX = 3;
// À l'ouverture, la page part d'un titrage vide (le précédent reste disponible : « Reprendre mon dernier titrage »)
const VIDE = { becher: [], burette: { id: '', c: '' }, indic: '', exclus: [], inclus: [], phMode: 'calcule', phVal: '7', milieu: '', exces: null, grandeur: 'pH', px: '', element: '' };
const CLE_DERNIER = 'simtitrage-dernier-v1';
// Ions qu'une électrode sélective du commerce peut suivre (liste des électrodes sélectives courantes : NH₄⁺/NH₃, Br⁻, Cd²⁺, Ca²⁺, Cl⁻,
// Cu²⁺, F⁻, I⁻/CN⁻, Pb²⁺, NO₃⁻, ClO₄⁻, K⁺, Ag⁺/S²⁻, Na⁺, SCN⁻). Pour les autres (Fe³⁺, Mg²⁺ seul…), le pX est seulement calculé.
const ISE = new Set(['ammonium', 'Br', 'Cd', 'Ca', 'Cl', 'Cu', 'hf', 'I', 'hcn', 'Pb', 'NO3', 'ClO4', 'K', 'Ag', 'h2s', 'Na', 'thiocyanate']);
// Traits distincts sans la couleur
const TRAITS = ['', '9 5', '2 4', '12 4 2 4', '16 6', '5 3 1 3'];
const COULEURS = ['#0f766e', '#b45309', '#7c3aed', '#be185d', '#1d4ed8', '#4d7c0f', '#9f1239'];
const GARDEES = [{ trait: '7 5', c: '#64748b' }, { trait: '2 4', c: '#64748b' }, { trait: '12 4 2 4', c: '#64748b' }];

// Fonction « point → valeur de la grandeur suivie » (hors du composant : construite à partir de réglages simples)
const fabriqueVal = (p, grandeur, corrige, electrode, ref, px) => (grandeur === 'sigma' ? q => sigmaAffichee(p, q, corrige) : grandeur === 'E' ? q => potentiel(q, electrode, ref)
  : grandeur === 'pX' ? q => (q.libres[px] != null ? -q.libres[px] : null) : q => q.pH);
const horodatage = () => Date.now();
// Ouvert depuis la page Arduino d'un titrateur (« Comparer à la simulation ») : ?sim=436&tp=titrateur ou titrateur-ph
const TP_TITRATEURS = { titrateur: { grandeur: 'E', electrode: 'pt' }, 'titrateur-ph': { grandeur: 'pH' } };
// Lien partagé (?t=…) : lu une fois à l'ouverture, écrit dans les réglages, puis retiré de l'adresse
const titrageDeLUrl = () => {
  try {
    const u = new URL(window.location.href), t = u.searchParams.get('t'); if (!t) return null;
    const o = decoderTitrage(t, id => !!reactif(id));
    u.searchParams.delete('t'); window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
    return o || 'abime';
  } catch { return null; }
};
const tpDeLUrl = () => { try { const t = new URLSearchParams(window.location.search).get('tp'); return TP_TITRATEURS[t] ? t : ''; } catch { return ''; } };
// Mesures reçues : titres « V (mL);E (V) » ; on garde le dernier essai qui a des points
function mesuresDe(m) {
  if (!m || !m.essais.length) return null;
  const titres = String(m.titres || '').split(/[;\t]/).map(t => t.trim());
  const essai = [...m.essais].reverse().find(e => e.lignes.length);
  if (!essai) return null;
  const pts = essai.lignes.map(l => ({ V: Number(String(l[0]).replace(',', '.')), y: Number(String(l[1]).replace(',', '.')) })).filter(q => Number.isFinite(q.V) && Number.isFinite(q.y));
  return { pts, nom: essai.nom, grandeur: /ph/i.test(titres[1] || '') ? 'pH' : 'E', titre: titres[1] || 'mesure' };
}
// Image PNG des graphiques (courbe, bandeau, répartition) avec un titre, fond blanc
async function imageGraphiques(boite, titre) {
  const svgs = [...boite.querySelectorAll('svg')];
  if (!svgs.length) return null;
  const echelle = 2, W = Math.max(...svgs.map(x => x.viewBox.baseVal.width || x.clientWidth)), entete = 50;
  const H = entete + 10 + svgs.reduce((t, x) => t + (x.viewBox.baseVal.height || x.clientHeight) + 6, 0);
  const cv = document.createElement('canvas'); cv.width = W * echelle; cv.height = H * echelle;
  const ctx = cv.getContext('2d'); ctx.scale(echelle, echelle); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0f172a'; ctx.font = '700 17px system-ui, sans-serif'; ctx.fillText(titre, 8, 22);
  ctx.fillStyle = '#64748b'; ctx.font = '12px system-ui, sans-serif'; ctx.fillText('Simulation — Paillasse virtuelle, simulateur de titrages', 8, 40);
  let y = entete;
  for (const x of svgs) {
    const c = x.cloneNode(true), w = x.viewBox.baseVal.width || x.clientWidth, h = x.viewBox.baseVal.height || x.clientHeight;
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('font-family', 'system-ui, Segoe UI, Arial, sans-serif');
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' }));
    try { const img = new Image(); await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; }); ctx.drawImage(img, 0, y, w, h); }
    finally { URL.revokeObjectURL(url); }
    y += h + 6;
  }
  return new Promise(ok => cv.toBlob(ok, 'image/png'));
}
// Nom d'un « élément » de la répartition : le composant et sa forme de référence (ex. « fer (Fe³⁺, Fe²⁺…) »)
const NOMS_ELEMENTS = { Fe3: 'fer', Mn2: 'manganèse', Ce3: 'cérium', Cr3: 'chrome', I: 'iode', thiosulfate: 'soufre du thiosulfate', Ag: 'argent', Cl: 'chlorure', Br: 'bromure', Ca: 'calcium', Mg: 'magnésium',
  Ba: 'baryum', Pb: 'plomb', Zn: 'zinc', Cu: 'cuivre', Ni: 'nickel', Co: 'cobalt', edta: 'EDTA', ammonium: 'ammoniac / ammonium', sulfate: 'sulfate', chromate: 'chromate' };
const nomElement = c => { const sy = SYSTEMES.find(x => x.id === c); return NOMS_ELEMENTS[c] || (sy ? sy.nom : (COMPOSANTS.get(c)?.nom || c)); };   // hors du composant (règle des fonctions pures au rendu)
const nombre = s => { const x = lireNombre(String(s)); return Number.isFinite(x) ? x : NaN; };
const ecrire = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const virgule = x => String(x).replace('.', ',');
const ecrireS = x => (Math.abs(x) >= 1 ? x.toFixed(3) : x.toPrecision(3)).replace('.', ',');

// Paramètres numériques valides (ou une erreur lisible)
function lireParams(E) {
  const V0 = nombre(E.V0), Veau = E.Veau === '' ? 0 : nombre(E.Veau), cb = nombre(E.burette.c);
  const becher = E.becher.filter(x => x.id && reactif(x.id)).map(x => ({ id: x.id, c: nombre(x.c) }));
  if (!becher.length || !reactif(E.burette.id)) return { vide: true };
  if (!(V0 > 0 && V0 <= 500)) return { erreur: 'Prise d’essai : un volume entre 0 et 500 mL.' };
  if (!(Veau >= 0 && Veau <= 1000)) return { erreur: 'Eau ajoutée : un volume entre 0 et 1 000 mL (ou rien).' };
  if (E.becher.filter(x => x.id && reactif(x.id)).some(x => !(nombre(x.c) > 0 && nombre(x.c) <= 5))) return { erreur: 'Bécher : chaque concentration entre 0 et 5 mol/L.' };
  if (!(cb > 0 && cb <= 5)) return { erreur: 'Burette : une concentration entre 0 et 5 mol/L.' };
  let exces = null;
  if (E.exces && E.exces.id && reactif(E.exces.id)) {
    const c = nombre(E.exces.c), V = nombre(E.exces.V);
    if (!(c > 0 && c <= 5)) return { erreur: 'Réactif en excès : une concentration entre 0 et 5 mol/L.' };
    if (!(V > 0 && V <= 200)) return { erreur: 'Réactif en excès : un volume entre 0 et 200 mL.' };
    exces = { id: E.exces.id, c, V };
  }
  const impose = E.phMode === 'impose', pHFixe = impose ? nombre(E.phVal) : null;
  if (impose && !(pHFixe >= 0 && pHFixe <= 14)) return { erreur: 'pH imposé : une valeur entre 0 et 14.' };
  return { p: { becher, V0, Veau, burette: { id: E.burette.id, c: cb }, ...(exces ? { exces } : {}), ...(impose ? { pHFixe } : {}), ...(MILIEUX.some(m => m.id === E.milieu) ? { milieu: E.milieu } : {}) } };
}

// ── choix d'une espèce : voir SimTitrageBibliotheque.jsx (bibliothèque rangée par onglets et rayons) ──

// Petites icônes des boutons d'en-tête
const IcoLievre = () => <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ verticalAlign: '-4px', marginRight: 6 }}><path fill="currentColor" d="M5.5 2c1.1 0 2.6 2.4 3.3 5.2C10 6.8 11.3 6.6 12.6 6.8c.9-2.6 2.5-4.6 3.5-4.4 1.2.3.6 3.4-.5 5.6 3.2 1.3 5.4 4.2 5.4 7.4 0 1.6-.6 2.9-1.6 3.8l1.4 1.9c.3.4 0 1-.5 1h-3.1l-1.1-1.5c-1 .3-2 .4-3.1.4H9.3l-1 1.4c-.2.2-.4.4-.7.4H4.8c-.5 0-.8-.6-.5-1l1.5-1.9C4.6 18.6 4 17.2 4 15.6c0-2.3 1.1-4.4 2.9-5.9C5.4 7 4.6 2 5.5 2Zm11.2 10.3a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"/></svg>;
const IcoAmpoule = () => <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ verticalAlign: '-4px', marginRight: 6 }}><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/></svg>;
const IcoLien = () => <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" style={{ verticalAlign: '-4px', marginRight: 6 }}><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>;

// Section repliable (informations de référence) : titre, résumé à droite, contenu
function Repli({ titre, sous = '', data, ouvert = false, children }) {
  return <details data-repli={data} open={ouvert} style={{ background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: '8px 12px' }}>
    <summary style={{ cursor: 'pointer', fontSize: 15, fontWeight: 700, color: KIT.txt, listStylePosition: 'inside' }}>{titre}{sous && <span style={{ fontWeight: 400, fontSize: 13, color: KIT.txt2 }}> · {sous}</span>}</summary>
    <div style={{ marginTop: 8 }}>{children}</div>
  </details>;
}

function Champ({ label, valeur, onChange, unite, largeur = 84, nom }) {
  const ok = Number.isFinite(nombre(valeur)) || valeur === '';
  return <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14.5, color: KIT.txt }}>
    {label}
    <input data-champ={nom} inputMode="decimal" value={valeur} onChange={ev => onChange(ev.target.value)} aria-invalid={!ok}
      style={{ width: largeur, padding: '7px 8px', borderRadius: 8, border: `1.5px solid ${ok ? KIT.bord : '#dc2626'}`, fontSize: 15, textAlign: 'right' }}/>
    {unite && <span style={{ color: KIT.txt2 }}>{unite}</span>}
  </label>;
}

const carte = { minWidth: 0, boxSizing: 'border-box', overflowWrap: 'anywhere', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 14, padding: '12px 14px' };
const titreCarte = { margin: '0 0 8px', fontSize: 16, fontWeight: 800, color: KIT.txt };
const petitBouton = { border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 9, padding: '6px 11px', fontWeight: 700, cursor: 'pointer', fontSize: 14, color: KIT.txt };

// ── graphiques (SVG) ──
function useLargeur(ref) {
  const [w, setW] = useState(800);
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(e => setW(Math.round(e[0].contentRect.width)));
    ro.observe(ref.current); return () => ro.disconnect();
  }, [ref]);
  return w;
}
const graduationsEntre = (min, max, cible) => { const brut = (max - min) / cible, p = 10 ** Math.floor(Math.log10(brut)), pas = [1, 2, 5, 10].map(k => k * p).find(s => s >= brut) || p * 10; const t = []; for (let x = Math.ceil(min / pas - 1e-9) * pas; x <= max + 1e-9; x += pas) t.push(Number(x.toFixed(10))); return t; };
const graduations = (max, cible) => { const brut = max / cible, p = 10 ** Math.floor(Math.log10(brut)), pas = [1, 2, 5, 10].map(k => k * p).find(s => s >= brut) || p * 10; const t = []; for (let x = 0; x <= max + 1e-9; x += pas) t.push(Number(x.toFixed(10))); return t; };

// serie : { val (point → ordonnée), max, pas, nom, unite } ; pour le pH : max 14, pas 2
function Graphiques({ pts, gardees, Vmax, curseur, setCurseur, derivee, repart, zone = null, bande = null, nomInd = '', formes, etroit, serie, absente, mesures = null }) {
  const boite = useRef(null), W = useLargeur(boite);
  const fs = etroit ? 13 : 16, mg = { g: etroit ? 38 : 52, d: derivee ? (etroit ? 40 : 56) : 16, h: 14, b: etroit ? 38 : 46 };
  const H1 = etroit ? 270 : 390, H2 = etroit ? 180 : 230;
  mg.h = fs + 10;   // place pour les noms des courbes au sommet
  const lx = W - mg.g - mg.d, X = V => mg.g + (V / Vmax) * lx;
  const ymin = serie.min || 0, Y1 = y => mg.h + (1 - (y - ymin) / (serie.max - ymin)) * (H1 - mg.h - mg.b);
  const dMax = Math.max(1e-6, ...pts.map(q => Math.abs(q.d))), Yd = d => mg.h + (1 - Math.abs(d) / (dMax * 1.08)) * (H1 - mg.h - mg.b);
  const Y2 = pc => mg.h + (1 - pc / 100) * (H2 - mg.h - mg.b);
  const chemin = (arr, fx, fy) => { let d = '', leve = true; for (const q of arr) { const y = fy(q); if (!Number.isFinite(y)) { leve = true; continue; } d += `${leve ? 'M' : 'L'}${fx(q).toFixed(1)},${y.toFixed(1)}`; leve = false; } return d; };   // un point sans valeur (potentiel non défini) coupe la courbe
  const tv = graduations(Vmax, etroit ? 5 : 10);
  const glisser = useRef(false);
  const versV = ev => { const r = ev.currentTarget.getBoundingClientRect(), x = (ev.clientX - r.left) * (W / r.width); return Math.max(0, Math.min(Vmax, (x - mg.g) / lx * Vmax)); };
  const pointeur = { onPointerDown: ev => { glisser.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); setCurseur(versV(ev)); },
    onPointerMove: ev => { if (glisser.current) setCurseur(versV(ev)); }, onPointerUp: () => { glisser.current = false; }, onPointerCancel: () => { glisser.current = false; } };
  const clavier = ev => { const pas = ev.shiftKey ? 1 : 0.1; if (ev.key === 'ArrowRight') { setCurseur(Math.min(Vmax, curseur + pas)); ev.preventDefault(); } if (ev.key === 'ArrowLeft') { setCurseur(Math.max(0, curseur - pas)); ev.preventDefault(); } };
  // formes de la répartition, avec trait et couleur propres ; étiquette placée au sommet de chaque courbe
  const axeV = (H) => <g>
    <line x1={mg.g} y1={H - mg.b} x2={W - mg.d} y2={H - mg.b} stroke="#334155"/>
    {tv.map(v => <g key={v}><line x1={X(v)} y1={mg.h} x2={X(v)} y2={H - mg.b} stroke="#e2e8f0"/><text x={X(v)} y={H - mg.b + fs + 4} fontSize={fs} textAnchor="middle" fill="#334155">{virgule(v)}</text></g>)}
    <text x={W - mg.d} y={H - 4} fontSize={fs} textAnchor="end" fill="#0f172a" fontWeight="700">V versé (mL)</text>
  </g>;
  const xc = X(curseur);
  return (
    <div ref={boite} data-graphiques="1" className="sans-zoom">   {/* le curseur se fait glisser au doigt : pas de loupe du site sur ces graphiques */}
      <svg width={W} height={H1} viewBox={`0 0 ${W} ${H1}`} role="img" aria-label={`Courbe de titrage ${serie.nom} = f(V)`} tabIndex={0} onKeyDown={clavier} {...pointeur} style={{ display: 'block', touchAction: 'none', cursor: 'ew-resize', outline: 'none' }}>
        <defs><pattern id="hachures-ind" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="2"/></pattern></defs>
        {zone && (() => { const yh = Math.max(mg.h, Math.min(H1 - mg.b, Y1(zone.hi))), yb = Math.max(mg.h, Math.min(H1 - mg.b, Y1(zone.lo))); return yb - yh > 0 && <g data-zone-indicateur="1"><rect x={mg.g} y={yh} width={lx} height={yb - yh} fill="url(#hachures-ind)" opacity=".45"/>
          <text x={mg.g + 6} y={yh > mg.h + fs + 4 ? yh - 4 : yb + fs} fontSize={fs - 1} fill="#334155">{zone.texte}</text></g>; })()}
        {graduationsEntre(ymin, serie.max, 7).map(y => <g key={y}><line x1={mg.g} y1={Y1(y)} x2={W - mg.d} y2={Y1(y)} stroke="#e2e8f0"/><text x={mg.g - 6} y={Y1(y) + fs / 3} fontSize={fs} textAnchor="end" fill="#334155">{virgule(y)}</text></g>)}
        <line x1={mg.g} y1={mg.h} x2={mg.g} y2={H1 - mg.b} stroke="#334155"/>
        <text x={mg.g + 6} y={mg.h + fs} fontSize={fs} fill="#0f172a" fontWeight="700">{serie.nom}{serie.unite ? ` (${serie.unite})` : ''}</text>
        {axeV(H1)}
        {gardees.map((g, i) => <g key={i} data-courbe-gardee={i}>
          <path d={chemin(g.pts, q => X(q.V), q => Y1(q.y))} fill="none" stroke={GARDEES[i].c} strokeWidth="2" strokeDasharray={GARDEES[i].trait}/>
          <text x={X(g.pts[Math.floor(g.pts.length * 0.82)].V)} y={Y1(g.pts[Math.floor(g.pts.length * 0.82)].y) - 6} fontSize={fs - 2} fill="#475569">courbe {g.num}</text></g>)}
        {derivee && <g data-derivee="1">
          <path d={chemin(pts, q => X(q.V), q => Yd(q.d))} fill="none" stroke="#b45309" strokeWidth="1.8" strokeDasharray="2 3"/>
          <line x1={W - mg.d} y1={mg.h} x2={W - mg.d} y2={H1 - mg.b} stroke="#b45309"/>
          <text x={W - 4} y={mg.h - 4} fontSize={fs - 2} fill="#b45309" textAnchor="end">dpH/dV (mL⁻¹)</text>
          {[0, 0.5].map(f => <g key={f}><line x1={W - mg.d} x2={W - mg.d + 4} y1={Yd(dMax * 1.08 * f)} y2={Yd(dMax * 1.08 * f)} stroke="#b45309"/><text x={W - mg.d + 6} y={Yd(dMax * 1.08 * f) + fs / 3} fontSize={fs - 3} fill="#b45309">{ecrire(dMax * 1.08 * f, dMax > 10 ? 0 : 1)}</text></g>)}
        </g>}
        {absente ? <text x={mg.g + lx / 2} y={H1 / 2} fontSize={fs} textAnchor="middle" fill="#b45309" fontWeight="700">{absente}</text> : <>
          <path data-courbe-ph="1" data-grandeur={serie.nom} d={chemin(pts, q => X(q.V), q => { const v = serie.val(q); return v == null ? NaN : Y1(v); })} fill="none" stroke={ACCENT} strokeWidth="3"/>
          {Number.isFinite(valeurPour(pts, curseur, serie.val)) && <circle cx={xc} cy={Y1(valeurPour(pts, curseur, serie.val))} r="5" fill="#fff" stroke="#0f172a" strokeWidth="2"/>}</>}
        {mesures && <g data-mesures-carte={mesures.pts.length}>
          {mesures.pts.filter(q => q.V >= 0 && q.V <= Vmax).map((q, i) => <rect key={i} x={X(q.V) - 3.5} y={Y1(q.y) - 3.5} width="7" height="7" fill="#fff" stroke="#b91c1c" strokeWidth="1.8"/>)}
          <rect x={W - mg.d - 150} y={mg.h + 4} width="9" height="9" fill="#fff" stroke="#b91c1c" strokeWidth="1.8"/>
          <text x={W - mg.d - 136} y={mg.h + 12} fontSize={fs - 2} fill="#7f1d1d">{mesures.legende || 'mesures de la carte'}</text>
        </g>}
        <line x1={xc} y1={mg.h} x2={xc} y2={H1 - mg.b} stroke="#0f172a" strokeWidth="1.5"/>
      </svg>
      {bande && <div data-bandeau-teinte="1" style={{ marginTop: 2 }}>
        <svg width={W} height={34} viewBox={`0 0 ${W} 34`} role="img" aria-label={`Teinte du bécher avec l’indicateur ${nomInd}`} shapeRendering="crispEdges" {...pointeur} style={{ display: 'block', touchAction: 'none', cursor: 'ew-resize' }}>
          {bande.couleurs ? <>
            {pts.map((q, i) => i < pts.length - 1 && <rect key={i} x={X(q.V)} y={4} width={Math.max(0.5, X(pts[i + 1].V) - X(q.V) + 0.6)} height={22} fill={bande.couleurs[i]}/>)}
            <rect x={mg.g} y={4} width={lx} height={22} fill="none" stroke="#94a3b8"/>
            <line x1={xc} y1={0} x2={xc} y2={30} stroke="#0f172a" strokeWidth="1.5"/>
          </> : <text x={mg.g + 6} y={20} fontSize={fs - 2} fill="#b45309">{bande.absent}</text>}
          <text x={mg.g - 6} y={20} fontSize={fs - 3} textAnchor="end" fill="#334155">teinte</text>
        </svg>
      </div>}
      {repart && formes.length > 0 && <svg width={W} height={H2} viewBox={`0 0 ${W} ${H2}`} role="img" aria-label="Répartition des espèces en pourcentage" {...pointeur} style={{ display: 'block', touchAction: 'none', cursor: 'ew-resize', marginTop: 4 }}>
        {[0, 50, 100].map(pc => <g key={pc}><line x1={mg.g} y1={Y2(pc)} x2={W - mg.d} y2={Y2(pc)} stroke="#e2e8f0"/><text x={mg.g - 6} y={Y2(pc) + fs / 3} fontSize={fs} textAnchor="end" fill="#334155">{pc}</text></g>)}
        <line x1={mg.g} y1={mg.h} x2={mg.g} y2={H2 - mg.b} stroke="#334155"/>
        <text x={mg.g + 6} y={mg.h + fs} fontSize={fs} fill="#0f172a" fontWeight="700">%</text>
        {axeV(H2)}
        {formes.map((fo, j) => {
          const val = q => pctForme(q, fo);
          let im = 0; pts.forEach((q, i) => { if (val(q) > val(pts[im])) im = i; });
          const xm = Math.min(W - mg.d - 30, Math.max(mg.g + 30, X(pts[im].V))), ym = Math.max(mg.h + fs, Y2(val(pts[im])) - 5);
          return <g key={fo.c + fo.id} data-forme={fo.f}>
            <path d={chemin(pts, q => X(q.V), q => Y2(val(q)))} fill="none" stroke={COULEURS[j % COULEURS.length]} strokeWidth="2.4" strokeDasharray={TRAITS[j % TRAITS.length]}/>
            {val(pts[im]) > 5 && <text x={xm} y={ym} fontSize={fs} textAnchor="middle" fill={COULEURS[j % COULEURS.length]} fontWeight="800" stroke="#fff" strokeWidth="3" paintOrder="stroke">{fo.f}</text>}
          </g>;
        })}
        <line x1={xc} y1={mg.h} x2={xc} y2={H2 - mg.b} stroke="#0f172a" strokeWidth="1.5"/>
      </svg>}
    </div>);
}
function valeurPour(pts, V, val) { // interpolation sur la courbe affichée (le texte du curseur, lui, est calculé exactement)
  const n = pts.length - 1, Vm = pts[n].V, k = Math.max(0, Math.min(n - 1, Math.floor(V / Vm * n))), a = pts[k], b = pts[k + 1], t = (V - a.V) / (b.V - a.V || 1);
  const va = val(a), vb = val(b); return va == null || vb == null ? NaN : va + (vb - va) * t;
}

// ── page ──
export function SimulateurTitrage() {
  const [tp] = useState(tpDeLUrl);
  // venant d'un titrateur : la grandeur suivie est celle de la carte (une fois, à l'ouverture ; l'élève peut ensuite la changer)
  useState(() => {
    if (!tp) return 0;
    try {
      const brut = window.localStorage.getItem(CLE), e0 = brut ? JSON.parse(brut) : {};
      const vide = !Array.isArray(e0.becher) || !e0.becher.some(x => x && x.id) || !(e0.burette && e0.burette.id);
      const e = !vide ? e0 : { ...e0, ...(tp === 'titrateur' ? { becher: [{ id: 'selmohr', c: '0,100' }, { id: 'h2so4', c: '0,5' }], V0: '10', Veau: '50', burette: { id: 'kmno4', c: '0,020' }, Vb: 25 } : { becher: INIT.becher, burette: INIT.burette }) };
      window.localStorage.setItem(CLE, JSON.stringify({ ...INIT, ...e, ...TP_TITRATEURS[tp] }));
    } catch { /* navigation privée : réglages par défaut */ }
    return 0;
  });
  const [partage] = useState(() => {   // titrage reçu par un lien : il remplace les réglages de ce navigateur
    const o = tp ? null : titrageDeLUrl();
    try {
      const brut = window.localStorage.getItem(CLE), e = brut ? JSON.parse(brut) : {};
      if (o && o !== 'abime') window.localStorage.setItem(CLE, JSON.stringify({ ...INIT, ...e, exclus: [], inclus: [], ...o }));
      else if (!tp) {   // ouverture ordinaire : titrage vide ; le précédent est mis de côté (préférences d'affichage gardées)
        if (Array.isArray(e.becher) && e.becher.some(x => x && x.id)) window.localStorage.setItem(CLE_DERNIER, brut);
        window.localStorage.setItem(CLE, JSON.stringify({ ...INIT, ...e, ...VIDE }));
      }
    } catch { /* navigation privée */ }
    return o;
  });
  const [E, setE] = useEtatPersistant(CLE, INIT);
  const [dernier] = useState(() => { try { const d = JSON.parse(window.localStorage.getItem(CLE_DERNIER) || 'null'); return d && Array.isArray(d.becher) && d.becher.some(x => x && reactif(x.id)) && reactif(d.burette?.id) ? d : null; } catch { return null; } });
  const recu = useMesuresArduino(tp || 'aucun');
  const mesures = useMemo(() => (tp ? mesuresDe(recu) : null), [tp, recu]);
  const [curseurBrut, setCurseur] = useState(0), [gardees, setGardees] = useState([]), [notice, setNotice] = useState(false), [msg, setMsg] = useState(partage === 'abime' ? 'Le lien de partage est incomplet : réglages habituels affichés.' : partage ? 'Titrage partagé chargé. Vous pouvez le modifier librement.' : '');
  const minuterieMsg = useRef(null);   // un seul message à la fois : le nouveau n'est pas effacé par la minuterie de l'ancien
  const [etape, setEtape] = useState('becher'), [constOuv, setConstOuv] = useState(false), [exemples, setExemples] = useState(false);   // étape de réglage ouverte (1 bécher… 4 indicateur)
  const racine = useRef(null), Wp = useLargeur(racine), etroit = Wp < 860;
  const [verse, setVerse] = useState(false), [goutte, setGoutte] = useState(0);
  const [reduit] = useState(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const maj = f => setE(e => ({ ...e, ...f }));
  const lu = lireParams(E), erreur = lu.erreur, cleP = lu.p ? JSON.stringify(lu.p) : '';
  const p = useMemo(() => (cleP ? JSON.parse(cleP) : null), [cleP]);   // mêmes réglages → même objet (pas de recalcul inutile)
  const Vmax = E.Vb;
  // Fe(OH)₃(s) décoché d'office quand le bécher contient du fer(III) et que la burette ne verse pas de base :
  // à la paillasse, la solution reste limpide (précipitation lente) ; avec de la soude, le précipité se forme bien
  const raisonsDefaut = p ? exclusParDefaut(p, E.inclus || []) : {};
  const cleDefaut = Object.keys(raisonsDefaut).join(',');
  const exclus = useMemo(() => [...new Set([...(E.exclus || []), ...(cleDefaut ? cleDefaut.split(',') : [])])], [E.exclus, cleDefaut]);
  const inv = useMemo(() => (p ? inventaire(p) : { comps: [], solides: [], redox: false, argent: false }), [p]);
  const electrodes = [...(inv.redox ? [['pt', 'platine (couple rédox)']] : []), ...(inv.argent ? [['ag', 'argent (ion Ag⁺)']] : [])];
  const electrode = electrodes.some(([k]) => k === E.electrode) ? E.electrode : (electrodes[0] || ['pt'])[0];
  const pxPossibles = useMemo(() => inv.comps.filter(c => !['H', 'e', 'Na', 'K', 'NO3', 'ClO4'].includes(c)), [inv]);
  const px = useMemo(() => (pxPossibles.includes(E.px) ? E.px : (pxPossibles.find(c => ['Ag', 'Ca', 'Cu', 'Pb', 'Cd'].includes(c)) || pxPossibles.find(c => ['Mg', 'Zn', 'Ni', 'Ba', 'Co', 'Fe3'].includes(c)) || pxPossibles[0] || '')), [pxPossibles, E.px]);
  const grandeur = E.grandeur === 'E' && !electrodes.length ? 'pH' : E.grandeur === 'pX' && !px ? 'pH' : E.grandeur;
  const conducti = grandeur === 'sigma', potentio = grandeur === 'E', modePX = grandeur === 'pX';
  const pts = useMemo(() => { if (!p) return []; const r = courbe(p, Vmax, etroit ? 250 : 400, { exclus }); r.forEach(q => { q.rep = repartitionPoint(q); }); return r; }, [p, Vmax, etroit, exclus]);
  const manquants = conducti && pts.manquants ? pts.manquants : [];
  // les mesures de la carte se tracent seulement sur la grandeur qu'elles représentent (E sur la potentiométrie, pH sur la pH-métrie)
  const collees = useMemo(() => lireMesuresCollees(E.colle, grandeur), [E.colle, grandeur]);
  const mesuresVisibles = collees.pts.length ? { pts: collees.pts, nom: 'mes mesures', grandeur, legende: 'mes mesures' }
    : mesures && mesures.pts.length && ((mesures.grandeur === 'E' && grandeur === 'E') || (mesures.grandeur === 'pH' && grandeur === 'pH')) ? mesures : null;
  // « Ajuster à mes mesures » : le décalage trouvé reste appliqué tant que la grandeur, l'électrode et les espèces ne changent pas
  const [ajustBrut, setAjust] = useState(null);
  const cleAjust = `${grandeur}-${electrode}-${E.ref}-${E.burette.id}-${E.becher.map(x => x.id).join('+')}`;
  const ajust = ajustBrut && ajustBrut.cle === cleAjust ? ajustBrut : null;
  const decalage = ajust ? ajust.decalage : 0;
  const decale = val => (decalage ? q => { const v = val(q); return v == null ? v : v + decalage; } : val);
  const appliquerConc = c => { let k = 0; maj({ becher: E.becher.map(x => (x.id && reactif(x.id) ? { ...x, c: c[k++] } : x)) }); };
  const ajuste = r => {
    const actifs = E.becher.filter(x => x.id && reactif(x.id));
    const avant = ajust ? ajust.avant : p.becher.map(x => x.c), texteAvant = ajust ? ajust.texteAvant : actifs.map(x => x.c);
    appliquerConc(actifs.map((x, i) => (r.libres.includes(i) ? virgule(Number(r.c[i].toPrecision(3))) : x.c)));
    setAjust({ ...r, avant, texteAvant, cle: cleAjust });
  };
  const annulerAjust = () => { appliquerConc(ajust.texteAvant); setAjust(null); };
  const serie = (() => {   // calcul léger (quelques centaines de points) : pas de mémorisation
    const borne = (val, nom, unite, pas0 = 6, min0 = null) => {
      const v = [...pts.map(val), ...(mesuresVisibles ? mesuresVisibles.pts.map(q => q.y) : [])].filter(Number.isFinite); if (!v.length) return { val, min: 0, max: 1, nom, unite };
      const lo = min0 != null ? min0 : Math.min(...v), hi = Math.max(...v), marge = (hi - lo || 1) * 0.06;
      const t = graduationsEntre(min0 != null ? min0 : lo - marge, hi + marge, pas0), d = t[1] - t[0] || 1;
      return { val, min: min0 != null ? min0 : Math.min(t[0], lo - marge > t[0] ? t[0] : t[0] - d), max: t[t.length - 1] >= hi + marge * 0.5 ? t[t.length - 1] : t[t.length - 1] + d, nom, unite };
    };
    if (!p) return { val: q => q.pH, min: 0, max: 14, nom: 'pH', unite: '' };
    if (conducti) return borne(q => sigmaAffichee(p, q, E.corrige), E.corrige ? 'σ corrigée' : 'σ', 'mS/cm', 6, 0);
    if (potentio) return borne(decale(q => potentiel(q, electrode, E.ref)), `E / ${sigleRef(E.ref)}`, 'V');
    if (modePX) return borne(q => (q.libres[px] != null ? -q.libres[px] : null), nomPX(px), '', 6, 0);
    return { val: grandeur === 'pH' ? decale(q => q.pH) : q => q.pH, min: 0, max: 14, nom: 'pH', unite: '' };
  })();
  const cleSerie = `${grandeur}-${E.corrige}-${electrode}-${E.ref}-${px}`;
  const formesToutes = useMemo(() => formesVisibles(pts), [pts]);
  // répartition d'UN élément à la fois (lisibilité) : par défaut, celui de la première espèce du bécher
  const elements = useMemo(() => [...new Set(formesToutes.map(f => f.c))], [formesToutes]);
  const elementDefaut = useMemo(() => { const r = p && reactif(p.becher[0]?.id); const cs = r ? Object.keys(r.T) : []; return cs.find(c => elements.includes(c)) || elements[0] || ''; }, [elements, p]);
  const element = elements.includes(E.element) ? E.element : elementDefaut;
  const formes = useMemo(() => formesToutes.filter(f => f.c === element), [formesToutes, element]);
  // Alerte de protocole : aucun saut net de la grandeur suivie dans la burette (jamais de volume équivalent donné)
  const diag = useMemo(() => {
    if (!p || grandeur === 'sigma') return { ok: true };
    const val = fabriqueVal(p, grandeur, E.corrige, electrode, E.ref, px), seuil = grandeur === 'E' ? 0.03 : 0.5;
    const derivees = arr => arr.map((q, i) => { const a = arr[Math.max(0, i - 1)], b = arr[Math.min(arr.length - 1, i + 1)], va = val(a), vb = val(b); return { V: q.V, d: va == null || vb == null ? 0 : (vb - va) / (b.V - a.V) / seuil * 0.5 }; });
    if (sauts(derivees(pts)).length) return { ok: true };
    const loin = courbe(p, 4 * Vmax, 160, { exclus });
    return { ok: false, raison: sauts(derivees(loin)).some(V => V > Vmax) ? 'au-dela' : 'aucun' };
  }, [p, pts, grandeur, E.corrige, electrode, E.ref, px, Vmax, exclus]);
  const curseur = Math.min(curseurBrut, Vmax);   // burette raccourcie : le trait reste sur le graphique
  // « Verser » : la burette coule d'elle-même, lentement là où la grandeur suivie varie vite (autour des sauts)
  const vitesses = useRef({ pts, serie, Vmax });
  useEffect(() => { vitesses.current = { pts, serie, Vmax }; });
  useEffect(() => {
    if (!verse) return undefined;
    let id, avant = null;
    const image = t => {
      const dt = avant == null ? 0 : Math.min(0.05, (t - avant) / 1000); avant = t;
      setCurseur(v0 => {
        const { pts: L, serie: S, Vmax: fin } = vitesses.current, v = Math.min(v0, fin);
        const ici = valeurPour(L, v, S.val), apres = valeurPour(L, Math.min(fin, v + 0.8), S.val);
        const pente = Number.isFinite(ici) && Number.isFinite(apres) ? Math.abs(apres - ici) / (S.max - S.min || 1) : 0;
        return Math.min(fin, v + dt * Math.max(0.2, 2.2 / (1 + 30 * pente)));
      });
      id = requestAnimationFrame(image);
    };
    id = requestAnimationFrame(image);
    return () => cancelAnimationFrame(id);
  }, [verse]);
  const enCours = verse && !!p && curseur < Vmax;
  if (verse && !enCours) setVerse(false);   // burette vide, ou réglages devenus incomplets
  const placer = v => { setVerse(false); setCurseur(v); };
  const lecture = useMemo(() => {
    if (!p) return null;
    const q = pointUnique(p, curseur, exclus), rep = repartitionPoint(q);
    return { q, ph: q.pH, rep, val: fabriqueVal(p, grandeur, E.corrige, electrode, E.ref, px)(q) };
  }, [p, curseur, exclus, grandeur, E.corrige, electrode, E.ref, px]);
  const ind = indicateur(E.indic);
  const zoneInd = zoneVirage(ind, grandeur, { refE: (REFERENCES.find(r => r.id === E.ref) || REFERENCES[0]).E, electrode, px, pH: lecture ? lecture.ph : NaN });
  const bandeInd = useMemo(() => (ind ? bandeau(ind, pts) : null), [ind, pts]);
  const teinteLue = ind && lecture ? teintePoint(ind, lecture.q) : null;
  // schéma du montage : teinte au curseur, teinte de la solution de la burette, valeur sur l'écran de l'appareil
  const couleurMontage = couleurSolution(lecture ? lecture.q : null, teinteLue && teinteLue.c ? teinteLue.c : null);
  // teinte là où tombent les gouttes : comme s'il y avait un peu plus de titrant à cet endroit
  const vImpact = enCours ? Math.min(Vmax, Math.round((curseur + 0.8) * 5) / 5) : null;
  const couleurImpact = useMemo(() => {
    if (vImpact == null) return null;
    const q = pointUnique(p, vImpact, exclus), t = ind ? teintePoint(ind, q) : null;
    return couleurSolution(q, t && t.c ? t.c : null).fond;
  }, [p, vImpact, exclus, ind]);
  const cleBur = p ? `${p.burette.id}|${p.burette.c}` : '';
  const couleurBurette = useMemo(() => { if (!cleBur) return '#ffffff'; const [id, c] = cleBur.split('|'); try { return couleurSolution(pointUnique({ becher: [{ id, c: Number(c) }], V0: 1, Veau: 0, burette: { id, c: 0 } }, 0)).fond; } catch { return '#ffffff'; } }, [cleBur]);
  // téléphone : quand on arrive avec un titrage tout prêt, la courbe passe juste sous le schéma (l'ordre ne change pas pendant qu'on compose)
  const [courbeEnHaut, setCourbeEnHaut] = useState(() => !!p);
  const sansCompte = !useSession()?.profil;   // le tableur demande un compte : sans compte, « Copier le tableau » reste possible
  const flash = (t, duree = 5000) => { setMsg(t); clearTimeout(minuterieMsg.current); minuterieMsg.current = setTimeout(() => setMsg(''), duree); };
  const chargerExemple = ex => { setE(e => ({ ...e, ...etatExemple(ex) })); setExemples(false); placer(0); setGardees([]); setCourbeEnHaut(true); flash(`Titrage chargé : ${ex.titre}. ${ex.note || 'Modifiez ce que vous voulez.'}`, ex.note ? 20000 : 5000); };

  const majBecher = (i, f) => maj({ becher: E.becher.map((x, j) => (j === i ? { ...x, ...f } : x)) });
  const suivi = { sigma: 'Suivi conductimétrique — ', E: 'Suivi potentiométrique — ', pX: `Suivi de ${nomPX(px)} — ` }[grandeur] || '';
  const resume = p ? `${suivi}Bécher : ${E.V0} mL de ${E.becher.map(x => `${reactif(x.id)?.formule} ${x.c} mol/L`).join(' + ')}${nombre(E.Veau) > 0 ? ` + ${E.Veau} mL d’eau` : ''}${p.exces ? ` + ${E.exces.V} mL de ${reactif(p.exces.id)?.formule} ${E.exces.c} mol/L en excès` : ''}${p.pHFixe != null ? ` — pH imposé à ${E.phVal}` : ''} — Burette : ${reactif(E.burette.id)?.formule} ${E.burette.c} mol/L (${Vmax} mL)` : '';
  const opts = { pas: E.pas, derivee: E.expDer, especes: E.expPct, grandeur, sigma: E.expSigma || conducti, corrige: E.corrige, electrode, ref: E.ref, px, exclus };
  const versTableur = () => {
    if (!p) return;
    try { localStorage.setItem(CLE_ARDUINO, JSON.stringify({ v: 1, t: horodatage(), titre: 'Titrage simulé', source: 'simulation', feuilles: [feuille(p, Vmax, opts)] })); }
    catch { flash('Le navigateur refuse l’enregistrement : utilisez « Copier le tableau ».'); return; }
    const w = window.open((import.meta.env.BASE_URL || '/') + '?sim=324', 'paillasse-tableur');
    flash(w ? 'Le tableur s’ouvre dans un autre onglet : la simulation y est ajoutée comme nouvel onglet « Simulation ».' : 'Le navigateur a bloqué le nouvel onglet : autorisez-le, ou ouvrez le tableur (menu « Mes outils ») dans les 12 heures.');
  };
  useEffect(() => { if (!partage) return undefined; const t = setTimeout(() => setMsg(''), 8000); return () => clearTimeout(t); }, [partage]);
  const [lienPartage, setLienPartage] = useState(null);
  const lienAJour = lienPartage && lienPartage.cle === encoderTitrage(E) ? lienPartage.lien : '';
  const partager = async () => {
    const u = new URL(window.location.href); u.searchParams.delete('tp'); if (!/\/sim\/436/.test(u.pathname)) u.searchParams.set('sim', '436'); u.searchParams.set('t', encoderTitrage(E));
    const lien = u.toString(); setLienPartage({ cle: encoderTitrage(E), lien });
    try { await navigator.clipboard.writeText(lien); flash('Lien copié : collez-le dans un message ou un devoir. Il ouvre ce titrage tel quel.'); } catch { flash('Copiez le lien ci-dessous.'); }
  };
  // l'adresse de la page suit le titrage en cours (?t=…) : le bouton « Partager » du site partage donc aussi ce titrage
  const codeT = p ? encoderTitrage(E) : '';
  useEffect(() => {
    if (tp) return undefined;
    const t = setTimeout(() => { try {
      const u = new URL(window.location.href);
      if (codeT) u.searchParams.set('t', codeT); else u.searchParams.delete('t');
      if (u.toString() !== window.location.href) window.history.replaceState(window.history.state, '', u.toString());
    } catch { /* adresse non modifiable : sans conséquence */ } }, 400);
    return () => clearTimeout(t);
  }, [codeT, tp]);
  const telechargerImage = async () => {
    const boite = document.querySelector('[data-graphiques]'); if (!boite) return;
    try { const blob = await imageGraphiques(boite, titreCourt); if (!blob) throw new Error();
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `titrage-${grandeur}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      flash('Image téléchargée : insérez-la dans votre compte rendu.'); }
    catch { flash('L’image n’a pas pu être créée sur ce navigateur.'); }
  };
  const copier = async () => { if (!p) return; try { await navigator.clipboard.writeText(texteTabule(p, Vmax, opts)); flash('Tableau copié : collez-le dans un tableur (Ctrl + V).'); } catch { flash('La copie n’a pas marché sur ce navigateur.'); } };
  const garder = () => {
    if (!p || manquants.length) return;
    setGardees(g => { const num = (g.length ? g[g.length - 1].num : 0) + 1; return [...g, { num, cle: cleSerie, resume, pts: pts.map(q => ({ V: q.V, y: serie.val(q) ?? NaN })) }].slice(-GARDEES_MAX); });
    flash('Courbe gardée en pointillés : changez un réglage pour comparer.');
  };

  // potentiels formels : proposés seulement si le titrage contient un couple qui en a (fer, cérium)
  const formelsPossibles = Object.keys(COUPLES_FORMELS).filter(k => inv.comps.includes({ Fe2: 'Fe3', Ce4: 'Ce3' }[k]) && inv.redox);
  const milieuChoisi = p && p.milieu ? MILIEUX.find(m => m.id === p.milieu) : null;
  const pHdebut = pts.length && Number.isFinite(pts[0].pH) ? pts[0].pH : null;
  const avertMilieu = milieuChoisi && pHdebut != null && pHdebut > (milieuChoisi.pHmax || 0.5) ? `Le pH du bécher est ${ecrire(pHdebut, 2)} au départ : le bécher est bien moins acide que ${milieuChoisi.nom} (pH ≈ ${milieuChoisi.pHmax ? '1,3' : '0'}). Ajoutez cet acide dans le bécher à cette concentration, sinon le potentiel formel décrit mal la courbe.` : '';
  const blocBecher = <div data-bloc="becher">
    {E.becher.map((x, i) => <div key={i} style={{ marginBottom: 10, paddingBottom: E.becher.length > 1 ? 8 : 0, borderBottom: E.becher.length > 1 ? `1px dashed ${KIT.bord}` : 0 }}>
      <div style={{ display: 'flex', gap: 6 }}><ChoixEspece valeur={x.id} onChoix={id => majBecher(i, { id })} etiquette={`espèce ${i + 1} du bécher`}/>
        {(E.becher.length > 1 || !x.id) && <button type="button" aria-label="Retirer cette espèce" title="Retirer cette espèce" onClick={() => maj({ becher: E.becher.filter((_, j) => j !== i) })} style={{ ...petitBouton, padding: '6px 10px' }}>✕</button>}</div>
      <div style={{ marginTop: 6 }}><Champ label="Concentration" valeur={x.c} onChange={c => majBecher(i, { c })} unite="mol/L" nom={`becher-c-${i}`} largeur={90}/></div>
    </div>)}
    {E.becher.length < BECHER_MAX && <button type="button" data-ajouter-espece="1" onClick={() => maj({ becher: [...E.becher, { id: '', c: E.becher.length ? '0,010' : '0,100' }] })} style={{ ...petitBouton, marginBottom: 10, ...(E.becher.length ? {} : { background: ACCENT, color: '#fff', borderColor: ACCENT, fontWeight: 700 }) }}>{E.becher.length ? '+ Ajouter une espèce' : '+ Choisir l’espèce à titrer'}</button>}
    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      <Champ label="Prise d’essai" valeur={E.V0} onChange={V0 => maj({ V0 })} unite="mL" nom="V0" largeur={64}/>
      <Champ label="Eau ajoutée" valeur={E.Veau} onChange={Veau => maj({ Veau })} unite="mL" nom="Veau" largeur={64}/>
    </div>
    <p style={{ margin: '6px 0 0', fontSize: 13, color: KIT.txt2 }}>Les concentrations sont celles de la prise d’essai, avant l’ajout d’eau.</p>
    <div data-exces="1" style={{ marginTop: 10, paddingTop: 8, borderTop: `1px dashed ${KIT.bord}` }}>
      {!E.exces ? <button type="button" data-ajouter-exces="1" onClick={() => maj({ exces: { id: '', c: '0,010', V: '20' } })} style={petitBouton}>+ Dosage en retour : ajouter un réactif en excès</button> : <>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Dosage en retour : réactif ajouté en excès</div>
        <p style={{ margin: '0 0 6px', fontSize: 13, color: KIT.txt2 }}>Versé à la pipette avant le titrage, en quantité connue et supérieure à ce qu’il faut : il réagit avec l’espèce à doser, puis la burette titre ce qui en reste. La réaction est supposée totale et rapide (équilibre atteint) : ne convient pas aux complexes inertes (Al³⁺, Cr³⁺ avec l’EDTA).</p>
        <div style={{ display: 'flex', gap: 6 }}><ChoixEspece valeur={E.exces.id} onChoix={id => maj({ exces: { ...E.exces, id } })} etiquette="réactif en excès"/>
          <button type="button" aria-label="Retirer le réactif en excès" title="Retirer le réactif en excès" onClick={() => maj({ exces: null })} style={{ ...petitBouton, padding: '6px 10px' }}>✕</button></div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 6 }}>
          <Champ label="Concentration" valeur={E.exces.c} onChange={c => maj({ exces: { ...E.exces, c } })} unite="mol/L" nom="exces-c" largeur={90}/>
          <Champ label="Volume" valeur={E.exces.V} onChange={V => maj({ exces: { ...E.exces, V } })} unite="mL" nom="exces-V" largeur={64}/>
        </div></>}
    </div>
    <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px dashed ${KIT.bord}` }}>
      <label style={{ display: 'block', fontSize: 14.5, color: KIT.txt }}>pH du milieu{' '}
        <select data-ph-mode="1" value={E.phMode || 'calcule'} onChange={ev => maj({ phMode: ev.target.value })} style={{ fontSize: 14.5, borderRadius: 8, width: '100%', marginTop: 4 }}>
          <option value="calcule">calculé à partir du contenu du bécher</option>
          <option value="impose">imposé par un tampon (pH constant)</option>
        </select></label>
      {E.phMode === 'impose' && <div style={{ marginTop: 6 }}><Champ label="pH imposé" valeur={E.phVal} onChange={phVal => maj({ phVal })} nom="phVal" largeur={64}/></div>}
      {E.phMode === 'impose' && <p style={{ margin: '6px 0 0', fontSize: 13, color: KIT.txt2 }}>Tampon idéal : le pH reste exactement à cette valeur pendant tout le titrage. Utile pour un titrage complexométrique (EDTA à pH 10) ou rédox (permanganate en milieu acide). {grandeur === 'pH' ? 'La courbe de pH est donc plate : suivez plutôt le potentiel, un pX ou la conductivité.' : ''}</p>}
    </div>
    {formelsPossibles.length > 0 && <div data-milieu="1" style={{ marginTop: 10, paddingTop: 8, borderTop: `1px dashed ${KIT.bord}` }}>
      <label style={{ display: 'block', fontSize: 14.5, color: KIT.txt }}>Potentiels des couples rédox
        <select data-milieu-choix="1" value={E.milieu || ''} onChange={ev => maj({ milieu: ev.target.value })} style={{ fontSize: 14.5, borderRadius: 8, width: '100%', marginTop: 4 }}>
          <option value="">standard E° (force ionique nulle)</option>
          {MILIEUX.filter(m => formelsPossibles.some(k => m.E[k] != null)).map(m => <option key={m.id} value={m.id}>formels E°′ en {m.nom}</option>)}
        </select></label>
      <p style={{ margin: '6px 0 0', fontSize: 13, color: KIT.txt2 }}>{milieuChoisi
        ? `${formelsPossibles.map(k => milieuChoisi.E[k] != null ? `${COUPLES_FORMELS[k].nom} : E°′ = ${virgule(milieuChoisi.E[k])} V` : `${COUPLES_FORMELS[k].nom} : pas de potentiel formel dans ce milieu, E° gardé`).join(' ; ')}. Mettez cet acide dans le bécher (concentration indiquée) : le potentiel formel ne vaut que dans ce milieu.`
        : 'Un vrai titrage se fait en milieu acide concentré : le potentiel formel du milieu (E°′) décrit mieux la courbe mesurée que E°.'}</p>
      {avertMilieu && <p data-avert-milieu="1" style={{ margin: '6px 0 0', fontSize: 13, color: '#92400e', background: '#fffbeb', borderRadius: 8, padding: '6px 8px' }}>{avertMilieu}</p>}
    </div>}
  </div>;
  const blocBurette = <div data-bloc="burette">
    <div style={{ display: 'flex' }}><ChoixEspece valeur={E.burette.id} onChoix={id => maj({ burette: { id, c: E.burette.c || '0,100' } })} etiquette="solution titrante"/></div>
    <div style={{ margin: '6px 0 8px' }}><Champ label="Concentration" valeur={E.burette.c} onChange={c => maj({ burette: { ...E.burette, c } })} unite="mol/L" nom="burette-c" largeur={90}/></div>
    <label style={{ fontSize: 14.5, color: KIT.txt }}>Burette de{' '}
      <select value={E.Vb} onChange={ev => maj({ Vb: Number(ev.target.value) })} style={{ fontSize: 15, padding: '5px 6px', borderRadius: 8 }}>{[10, 25, 50].map(v => <option key={v} value={v}>{v} mL</option>)}</select></label>
  </div>;
  const selStyle = { fontSize: 14.5, borderRadius: 8, padding: '5px 6px', maxWidth: '100%' };
  // en-tête de la carte « Mesure » : grandeur suivie, électrodes, indicateur
  // étape 3 : grandeur suivie (seulement celles qu'on peut mesurer avec le contenu du bécher et de la burette)
  const raisonsGrandeur = { E: electrodes.length ? '' : 'Potentiométrie indisponible : il faut un couple rédox (Fe²⁺/Fe³⁺, MnO₄⁻/Mn²⁺, I₃⁻/I⁻…) ou des ions argent dans le bécher ou la burette.',
    pX: px ? '' : 'pX indisponible : il faut un ion métallique ou un ion complexant ou précipitant.' };
  const blocSuivi = <div data-bloc="suivi">
    <div role="radiogroup" aria-label="Grandeur suivie" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
      {[['pH', 'pH-métrie'], ['sigma', 'Conductimétrie'], ['E', 'Potentiométrie'], ['pX', 'pX (ion libre)']].map(([k, t]) => { const possible = !raisonsGrandeur[k]; return <button key={k} type="button" role="radio" aria-checked={grandeur === k} disabled={!possible} data-grandeur-choix={k} onClick={() => maj({ grandeur: k })}
        style={{ ...petitBouton, padding: '9px 6px', fontWeight: 700, opacity: possible ? 1 : 0.45, background: grandeur === k ? ACCENT : '#fff', color: grandeur === k ? '#fff' : KIT.txt, borderColor: grandeur === k ? ACCENT : KIT.bord }}>{t}</button>; })}
    </div>
    {Object.values(raisonsGrandeur).filter(Boolean).map(r => <p key={r} style={{ margin: '0 0 6px', fontSize: 12.5, color: KIT.txt2 }}>{r}</p>)}
    <div style={{ display: 'grid', gap: 6, fontSize: 14.5 }}>
      {potentio && <label>Électrode de mesure<select data-electrode="1" value={electrode} onChange={ev => maj({ electrode: ev.target.value })} style={{ ...selStyle, display: 'block', width: '100%', marginTop: 3 }}>{electrodes.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>}
      {potentio && <label>Électrode de référence<select data-reference="1" value={E.ref} onChange={ev => maj({ ref: ev.target.value })} style={{ ...selStyle, display: 'block', width: '100%', marginTop: 3 }}>{REFERENCES.map(r => <option key={r.id} value={r.id}>{r.nom}{r.E ? ` (+${virgule(r.E)} V)` : ''}</option>)}</select></label>}
      {modePX && <label>Ion suivi<select data-px="1" value={px} onChange={ev => maj({ px: ev.target.value })} style={{ ...selStyle, display: 'block', width: '100%', marginTop: 3 }}>{pxPossibles.map(c => <option key={c} value={c}>{nomPX(c)} = −log [{COMPOSANTS.get(c).f}]{ISE.has(c) ? ' (électrode sélective)' : ' (calcul seul)'}</option>)}</select></label>}
    </div>
    {modePX && px && <p data-note-px="1" style={{ margin: '6px 0 0', fontSize: 13, color: ISE.has(px) ? KIT.txt2 : '#92400e', background: ISE.has(px) ? 'transparent' : '#fffbeb', borderRadius: 8, padding: ISE.has(px) ? 0 : '6px 8px' }}>
      {ISE.has(px) ? `Mesurable : il existe une électrode sélective de ${COMPOSANTS.get(px).f} (à associer à une électrode de référence, sur un ionomètre).`
        : `Aucune électrode courante ne mesure ${COMPOSANTS.get(px).f} libre : la courbe de ${nomPX(px)} est calculée par le modèle, elle ne se suit pas directement au laboratoire. Pour suivre ce titrage, utilisez le potentiel, le pH, la conductivité ou un indicateur coloré.`}</p>}
  </div>;
  // étape 4 : indicateur coloré (facultatif)
  const blocIndic = <div data-bloc="indicateur">
    <label style={{ fontSize: 14.5 }}>Indicateur coloré de fin de titrage<select data-indicateur="1" value={E.indic} onChange={ev => maj({ indic: ev.target.value })} style={{ ...selStyle, display: 'block', width: '100%', marginTop: 3 }}>
      <option value="">aucun</option>
      {GROUPES_INDIC.map(([t, titre]) => <optgroup key={t} label={titre}>{indicsDuGroupe(t).map(i => <option key={i.id} value={i.id}>{i.nom} ({descrIndic(i)})</option>)}</optgroup>)}
    </select></label>
    <p style={{ margin: '6px 0 0', fontSize: 13, color: KIT.txt2 }}>{ind ? 'La teinte du bécher s’affiche sur le schéma et dans le bandeau sous la courbe' + (zoneInd ? ' ; la zone de virage est hachurée sur la courbe.' : '.') : 'Facultatif : choisissez-le une fois le titrage et la grandeur suivie fixés.'}</p>
    {ind && ind.note && <p style={{ margin: '4px 0 0', fontSize: 12.5, color: KIT.txt2 }}>{ind.note}</p>}
  </div>;
  // étapes : 1 bécher, 2 burette, 3 suivi, 4 indicateur (une seule zone de réglage ouverte, reliée au schéma)
  const faits = { becher: E.becher.some(x => x.id && reactif(x.id)), burette: !!reactif(E.burette.id), suivi: !!p, indic: !!ind };
  const TITRES_ETAPES = { becher: 'Bécher', burette: 'Burette', suivi: 'Suivi', indic: 'Indicateur' };
  const panneauEtapes = <div data-etapes="1">
    <div role="tablist" aria-label="Étapes du réglage" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, margin: '6px 0 10px' }}>
      {ETAPES.map((id, i) => { const actif = etape === id, fait = faits[id]; return <button key={id} type="button" role="tab" aria-selected={actif} data-etape={id} onClick={() => setEtape(id)}
        style={{ border: `1.5px solid ${actif ? ACCENT : KIT.bord}`, background: actif ? '#e0f2fe' : '#fff', borderRadius: 10, padding: '6px 2px', cursor: 'pointer', color: KIT.txt, fontSize: 12.5, fontWeight: 700, lineHeight: 1.2 }}>
        <span style={{ display: 'inline-flex', width: 20, height: 20, borderRadius: 999, alignItems: 'center', justifyContent: 'center', marginBottom: 2, background: actif ? ACCENT : fait ? '#15803d' : '#e2e8f0', color: actif || fait ? '#fff' : '#334155', fontSize: 12 }}>{fait && !actif ? '✓' : i + 1}</span>
        <span style={{ display: 'block' }}>{TITRES_ETAPES[id]}</span></button>; })}
    </div>
    <div role="tabpanel" style={{ minHeight: 120 }}>
      {etape === 'becher' ? blocBecher : etape === 'burette' ? blocBurette : etape === 'suivi' ? blocSuivi : blocIndic}
    </div>
    {etape !== 'indic' && <div style={{ textAlign: 'right', marginTop: 8 }}>
      <button type="button" data-suivant="1" onClick={() => setEtape(ETAPES[ETAPES.indexOf(etape) + 1])} style={{ ...petitBouton, padding: '6px 12px' }}>{`Étape ${ETAPES.indexOf(etape) + 2} : ${TITRES_ETAPES[ETAPES[ETAPES.indexOf(etape) + 1]].toLowerCase()} →`}</button></div>}
  </div>;
  // options d'affichage, sous la courbe
  const blocOptions = <div data-bloc="options" style={{ display: 'flex', gap: '6px 16px', flexWrap: 'wrap', alignItems: 'center', marginTop: 8, fontSize: 14 }}>
    {grandeur === 'pH' && <label><input type="checkbox" checked={E.derivee} onChange={ev => maj({ derivee: ev.target.checked })}/> dérivée dpH/dV</label>}
    {conducti && <label title="σ × (V₀ + V(eau) + V) / (V₀ + V(eau))"><input type="checkbox" data-corrige="1" checked={E.corrige} onChange={ev => maj({ corrige: ev.target.checked })}/> σ corrigée de la dilution</label>}
    <label><input type="checkbox" checked={E.repart} onChange={ev => maj({ repart: ev.target.checked })}/> répartition des espèces</label>
    {E.repart && elements.length > 1 && <label>de l’élément{' '}<select data-element="1" value={element} onChange={ev => maj({ element: ev.target.value })} style={{ ...selStyle, fontSize: 14 }}>
      {elements.map(c => <option key={c} value={c}>{nomElement(c)}</option>)}</select></label>}
    <span style={{ flex: 1 }}/>
    <button type="button" data-garder="1" onClick={garder} style={{ ...petitBouton, padding: '6px 10px' }}>Garder cette courbe</button>
    {gardees.length > 0 && <button type="button" onClick={() => setGardees([])} style={{ ...petitBouton, padding: '6px 10px' }}>Effacer ({gardees.length})</button>}
    {gardees.length > 0 && <ol style={{ flex: '1 1 100%', margin: 0, paddingLeft: 0, fontSize: 13, color: KIT.txt2, listStyle: 'none' }}>{gardees.map(g => <li key={g.num}>courbe {g.num} : {g.resume}{g.cle !== cleSerie ? ' (autre grandeur : non tracée)' : ''}</li>)}</ol>}
  </div>;
  const nbDefaut = Object.keys(raisonsDefaut).filter(id => inv.solides.includes(id)).length;
  const blocPrecipites = inv.solides.length > 0 && <Repli titre={`Précipités possibles (${inv.solides.length})`} sous={nbDefaut ? `${nbDefaut} décoché${nbDefaut > 1 ? 's' : ''} d’office` : exclus.length ? `${exclus.length} exclu${exclus.length > 1 ? 's' : ''}` : ''} data="precipites">
    {inv.solides.map(id => { const so = SOLIDES.find(x => x.id === id); return <label key={id} style={{ display: 'block', fontSize: 14 }}><input type="checkbox" data-solide={id} checked={!exclus.includes(id)}
      onChange={ev => maj(ev.target.checked ? { exclus: (E.exclus || []).filter(x => x !== id), inclus: [...(E.inclus || []).filter(x => x !== id), id] } : { exclus: [...(E.exclus || []).filter(x => x !== id), id], inclus: (E.inclus || []).filter(x => x !== id) })}/> {so.f} ({so.pKs != null ? `pKs = ${virgule(so.pKs)}` : so.redox}){so.couleur ? `, ${so.couleur}` : ''}
      {raisonsDefaut[id] && <span style={{ display: 'block', marginLeft: 22, fontSize: 12.5, color: KIT.txt2 }}>{raisonsDefaut[id]}</span>}</label>; })}
    <p style={{ margin: '4px 0 0', fontSize: 12.5, color: KIT.txt2 }}>Décochez un précipité qui ne se forme pas en pratique (formation lente, sursaturation) : il est alors exclu du calcul.</p>
  </Repli>;
  const blocHypotheses = <Repli titre="Hypothèses du modèle" data="hypotheses">
    <p style={{ margin: 0, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>{HYPOTHESES}{p && p.pHFixe != null ? ' ' + HYPOTHESES_TAMPON : ''}{p && p.exces ? ' ' + HYPOTHESES_RETOUR : ''}{ascorbiqueOxyde(p) ? ' ' + HYPOTHESES_ASCORBIQUE : ''}{milieuChoisi ? ' ' + HYPOTHESES_FORMELS(milieuChoisi) : ''}{conducti ? ' ' + HYPOTHESES_SIGMA : ''}{potentio ? ' ' + HYPOTHESES_E : ''}{ind ? ' ' + HYPOTHESES_INDIC[ind.type] : ''} Au-delà d’environ 0,1 mol/L, l’écart avec une vraie mesure grandit (les activités ne sont plus égales aux concentrations). Les constantes sont à force ionique nulle, sauf mention. Teintes du schéma : indicatives (absorption approchée de chaque espèce colorée). {exclus.length ? ` Précipités exclus du calcul : ${exclus.map(id => SOLIDES.find(x => x.id === id)?.f || id).join(', ')}.` : ''}</p>
  </Repli>;

  // constantes et notes des couples et espèces présents
  const presents = useMemo(() => { const ids = new Set(); for (const q of [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]].filter(Boolean)) { Object.keys(q.conc).forEach(k => ids.add(k)); Object.keys(q.solides).forEach(k => ids.add(k)); } return ids; }, [pts]);
  const couples = SYSTEMES.filter(sy => [...presents].some(k => k.startsWith(sy.id + '-')) && sy.pKas.length);
  const espM = especesDuMilieu(p ? p.milieu : ''), espSolM = id => espM.find(x => x.id === id) || espSol(id);
  const autres = [...presents].map(espSolM).filter(e => e && e.src !== 'DEF' && !e.couple);
  const solidesPresents = SOLIDES.filter(x => presents.has(x.id));
  const notes = [...couples.filter(x => x.note).map(x => `${x.nom} : ${x.note}`), ...autres.filter(x => x.note).map(x => `${x.f} : ${x.note}`), ...solidesPresents.filter(x => x.note).map(x => `${x.f} : ${x.note}`)];
  const sourcesTxt = sourcesUtilisees(pts, { sigma: conducti || E.expSigma, E: potentio });
  const titreCourt = p ? `${p.becher.map(x => reactif(x.id)?.formule).join(' + ')}${p.exces ? ` + ${reactif(p.exces.id)?.formule} en excès` : ''} titré par ${reactif(p.burette.id)?.formule}` : 'Nouveau titrage';
  const valAppareil = !lecture ? '—' : grandeur === 'pH' ? `pH ${ecrire(lecture.ph + decalage, 2)}` : grandeur === 'E' ? (lecture.val == null ? '— mV' : `${Math.round((lecture.val + decalage) * 1000)} mV`)
    : grandeur === 'sigma' ? (lecture.val == null ? '—' : `${ecrireS(lecture.val)} mS/cm`) : (lecture.val == null ? '—' : `${serie.nom} ${ecrire(lecture.val, 2)}`);
  const carteMontage = <section style={carte} data-bloc="montage" className="sans-zoom">
    <h3 style={{ ...titreCarte, marginBottom: 2 }}>Le montage</h3>
    <p style={{ margin: '0 0 4px', fontSize: 12.5, color: KIT.txt2 }}>Touchez une zone numérotée du schéma ou une étape pour la régler.</p>
    <SchemaMontage V={p ? curseur : 0} Vb={Vmax} Vtot0={p ? volumeInitial(p) : 50} couleur={p ? couleurMontage : { fond: '#ffffff', voile: null }} couleurBurette={p ? couleurBurette : '#ffffff'} titrant={p ? reactif(p.burette.id)?.formule || '' : '?'}
      grandeur={grandeur} electrode={electrode} refSigle={sigleRef(E.ref)} valeur={p ? valAppareil : '—'} ionPX={px ? COMPOSANTS.get(px)?.f : ''} iseOk={ISE.has(px)}
      etape={etape} faits={faits} onZone={setEtape} teinteIndic={ind && teinteLue && teinteLue.c ? teinteLue.c : null} nomIndic={ind ? ind.nom : ''}
      verse={enCours} goutte={goutte} anime={!reduit} couleurImpact={couleurImpact}/>
    {p && <div data-versement="1">
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
        <button type="button" data-verser="1" aria-pressed={enCours} onClick={() => { if (enCours) setVerse(false); else { if (curseur >= Vmax) setCurseur(0); setVerse(true); } }}
          style={{ ...petitBouton, background: ACCENT, borderColor: ACCENT, color: '#fff', minWidth: 112 }}><Pic n={enCours ? 'pause' : 'play'}/> {enCours ? 'Pause' : 'Verser'}</button>
        <button type="button" data-goutte="1" disabled={curseur >= Vmax} onClick={() => { placer(Math.min(Vmax, Math.round((curseur + 0.05) * 100) / 100)); setGoutte(n => n + 1); }} style={petitBouton}><Pic n="drop"/> 1 goutte</button>
        <button type="button" data-remplir="1" disabled={curseur === 0} onClick={() => { placer(0); setGoutte(0); }} style={petitBouton}><Pic n="refresh"/> Remplir</button>
      </div>
      <p style={{ margin: '4px 0 0', fontSize: 12.5, color: KIT.txt2, textAlign: 'center' }}>Ou faites glisser le trait sur la courbe.</p>
    </div>}
    {!(etroit && courbeEnHaut && p) && panneauEtapes}
  </section>;
  const carteReglages = etroit && courbeEnHaut && p ? <section style={carte} data-bloc="reglages">{panneauEtapes}</section> : null;
  // réactions que le modèle ne calcule pas : prévenir au lieu de tracer une courbe trompeuse
  const alerteNonModelise = ascorbiqueNonModelise(p)
    ? 'Non modélisé : l’oxydation de l’acide ascorbique (vitamine C) par les ions fer(III) n’est pas dans le modèle. La courbe affichée ne décrit donc pas ce mélange.' : '';
  const nomsGrandeur = { pH: 'pH-métrie', sigma: 'conductimétrie', E: 'potentiométrie', pX: `${nomPX(px || 'X')} (calculé)` };
  const carteMesure = <section style={{ ...carte, padding: etroit ? '10px 8px' : '12px 14px' }} data-bloc="courbe">
    {p && <p data-resume-suivi="1" style={{ margin: '0 0 6px', fontSize: 14, color: KIT.txt2 }}>
      <b style={{ color: KIT.txt }}>Suivi :</b> {nomsGrandeur[grandeur]}{potentio ? ` (${electrode === 'ag' ? 'argent' : 'platine'} / ${sigleRef(E.ref)})` : ''}{ind ? <> · <b style={{ color: KIT.txt }}>Indicateur :</b> {ind.nom}</> : ''}{' '}
      <button type="button" onClick={() => setEtape('suivi')} style={{ border: 0, background: 'none', color: ACCENT, textDecoration: 'underline', cursor: 'pointer', fontSize: 13.5, padding: 0 }}>modifier</button></p>}
    {alerteNonModelise && <p role="alert" data-non-modelise="1" style={{ margin: '0 0 8px', fontSize: 14, color: '#991b1b', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 10, padding: '8px 10px' }}>{alerteNonModelise}</p>}
    {lu.vide ? <div data-titrage-vide="1" style={{ padding: etroit ? '14px 6px' : '24px 18px', textAlign: 'center' }}>
      <p style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: KIT.txt }}>Composez votre titrage</p>
      <ol style={{ display: 'inline-block', textAlign: 'left', margin: '0 0 14px', paddingLeft: 22, fontSize: 15, lineHeight: 1.7, color: KIT.txt }}>
        <li>{E.becher.some(x => x.id) ? '✓ ' : ''}Choisissez l’espèce à titrer (<b>Bécher</b>).</li>
        <li>{reactif(E.burette.id) ? '✓ ' : ''}Choisissez la solution titrante (<b>Burette</b>).</li>
        <li>Choisissez la grandeur suivie (<b>Suivi</b>), puis, si besoin, un indicateur coloré (<b>Indicateur</b>).</li>
      </ol>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        {!E.becher.length && <button type="button" onClick={() => { maj({ becher: [{ id: '', c: '0,100' }] }); setEtape('becher'); }} style={{ ...petitBouton, background: ACCENT, color: '#fff', borderColor: ACCENT, fontWeight: 700 }}>Commencer</button>}
        <button type="button" onClick={() => setExemples(true)} style={petitBouton}>Partir d’un titrage classique</button>
        {dernier && <button type="button" data-reprendre="1" onClick={() => { setE(e => ({ ...e, ...dernier })); setCourbeEnHaut(true); }} style={petitBouton}>Reprendre mon dernier titrage ({dernier.becher.filter(x => reactif(x.id)).map(x => reactif(x.id).formule).join(' + ')} par {reactif(dernier.burette.id).formule})</button>}
      </div>
    </div> : erreur ? <p role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</p> : <>
              {!diag.ok && <p role="status" data-alerte-burette="1" style={{ margin: '0 0 8px', padding: '8px 10px', background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 10, fontSize: 14.5 }}>
                {diag.raison === 'au-dela' ? `Aucun saut de ${serie.nom} dans la burette : il se produirait au-delà. Réduisez la prise d’essai ou augmentez la concentration du titrant.` : `Aucun saut de ${serie.nom} net, même au-delà de la burette : le titrage ne serait pas exploitable ainsi (espèce trop diluée, réaction trop peu favorable ?).`}</p>}
              {tp && <p role="status" data-etat-mesures={recu.statut} style={{ margin: '0 0 8px', padding: '8px 10px', borderRadius: 10, fontSize: 14.5, background: recu.statut === 'direct' ? '#ecfdf5' : '#fff7ed', border: `1px solid ${recu.statut === 'direct' ? '#10b981' : '#f59e0b'}` }}>
                {recu.statut === 'aucun' ? 'En attente des mesures : gardez ouverte la page Arduino du titrateur (elle envoie ses mesures à cet onglet).'
                  : recu.statut === 'direct' ? `Mesures en direct de la ${recu.carte === 'demo' ? 'démonstration' : 'carte'} : ${mesures ? `${mesures.pts.length} points (${mesures.nom})` : 'pas encore de point'}${recu.pause ? ', en pause' : ''}.`
                  : <>Mesures arrêtées : la page Arduino est fermée. <a href={`${import.meta.env.BASE_URL || '/'}arduino-direct.html?tp=${tp}`}>Rouvrir la page Arduino</a> ; les points reçus restent affichés.</>}
                {mesures && !mesuresVisibles && ` Elles sont tracées en ${mesures.grandeur === 'E' ? 'potentiométrie' : 'pH-métrie'} (bouton au-dessus de la courbe).`}
                {mesuresVisibles && mesures.grandeur === 'E' && ' La carte envoie la tension qu’elle mesure : choisissez la même électrode de référence que sur le montage pour comparer.'}</p>}
              {manquants.length > 0 && <p role="status" data-sigma-absente="1" style={{ margin: '0 0 8px', padding: '8px 10px', background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 10, fontSize: 14.5 }}>
                Conductivité non simulée : la conductivité ionique molaire de {manquants.join(', ')} n’est pas dans les tables utilisées, et on n’invente pas de valeur. Choisissez la pH-métrie, ou d’autres espèces.</p>}
              {p && mesuresVisibles && (grandeur === 'E' || grandeur === 'pH') && <AjusterModele p={p} mesures={mesuresVisibles.pts} grandeur={grandeur} electrode={electrode} refE={E.ref} exclus={exclus} ajust={ajust} onAjuste={ajuste} onAnnuler={annulerAjust} accent={ACCENT}/>}
              <Graphiques pts={pts} gardees={gardees.filter(g => g.pts.length && g.cle === cleSerie)} Vmax={Vmax} curseur={curseur} setCurseur={placer} derivee={E.derivee && grandeur === 'pH'} repart={E.repart} zone={zoneInd} bande={bandeInd} nomInd={ind ? ind.nom : ''} formes={formes} etroit={etroit}
                serie={serie} absente={manquants.length ? 'Conductivité non simulée (voir ci-dessus)' : ''} mesures={mesuresVisibles}/>
              {lecture && <div data-lecture="1" aria-live="polite" style={{ marginTop: 8, padding: '8px 10px', background: KIT.fond, borderRadius: 10, fontSize: etroit ? 14.5 : 16, lineHeight: 1.5 }}>
                <b>V = {ecrire(curseur, 2)} mL ; pH = {ecrire(lecture.ph + (grandeur === 'pH' ? decalage : 0), 2)}{grandeur !== 'pH' ? ` ; ${serie.nom} = ${lecture.val == null ? 'non défini' : (conducti ? ecrireS(lecture.val) : ecrire(lecture.val + (potentio ? decalage : 0), potentio ? 3 : 2)) + (serie.unite ? ' ' + serie.unite : '')}` : ''}</b>
                {grandeur !== 'pH' && potentio && lecture.val == null && <span> (une seule forme du couple rédox est présente)</span>}
                {teinteLue && teinteLue.c && <span data-teinte-lue="1"> ; teinte <span aria-hidden="true" style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 4, background: teinteLue.c, border: '1px solid #94a3b8', verticalAlign: '-2px' }}/> {teinteLue.texte}</span>}
                {Object.entries(lecture.rep).filter(([, parts]) => parts.filter(x => x.pct >= 0.5).length > 1 || parts.some(x => x.solide)).map(([c, parts]) => <span key={c}> ; {parts.filter(x => x.pct >= 0.5).map(x => `${x.f} ${ecrire(x.pct, 0)} %`).join(', ')}</span>)}
              </div>}
      {blocOptions}
    </>}
  </section>;
  const carteExport = <section style={carte} data-export="1">
    <h3 style={{ ...titreCarte, marginBottom: 6 }}>Exploiter la courbe</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" data-vers-tableur="1" disabled={!p} onClick={versTableur} style={{ border: 0, background: ACCENT, color: '#fff', borderRadius: 12, padding: '11px 18px', fontWeight: 800, fontSize: 16, cursor: 'pointer', flex: etroit ? '1 1 100%' : '0 0 auto' }}>Ouvrir dans le tableur</button>
              <button type="button" data-copier="1" disabled={!p} onClick={copier} style={{ ...petitBouton, padding: '10px 14px', flex: etroit ? '1 1 100%' : '0 0 auto' }}>Copier le tableau</button>
              <button type="button" data-image="1" disabled={!p} onClick={telechargerImage} style={{ ...petitBouton, padding: '10px 14px', flex: etroit ? '1 1 100%' : '0 0 auto' }}>Télécharger l’image de la courbe</button>
            </div>
            {sansCompte && <p data-tableur-compte="1" style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.45, color: '#475569' }}><span aria-hidden="true">🔒 </span>Le tableur demande un compte (élève ou enseignant). Sans compte, « Copier le tableau » fonctionne : collez-le dans le tableur de votre choix.</p>}
    <details style={{ marginTop: 6 }}><summary style={{ cursor: 'pointer', fontSize: 13.5, color: KIT.txt2 }}>Options du tableau</summary>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, fontSize: 14 }}>
              <label>Un point tous les{' '}<select value={E.pas} onChange={ev => maj({ pas: Number(ev.target.value) })} style={{ fontSize: 14, borderRadius: 6 }}>{[0.05, 0.1, 0.2, 0.5, 1].map(v => <option key={v} value={v}>{virgule(v)} mL</option>)}</select></label>
              <label><input type="checkbox" checked={E.expDer} onChange={ev => maj({ expDer: ev.target.checked })}/> colonne dérivée</label>
              <label><input type="checkbox" checked={E.expPct} onChange={ev => maj({ expPct: ev.target.checked })}/> colonnes des espèces (%)</label>
              {!conducti && <label><input type="checkbox" checked={E.expSigma} onChange={ev => maj({ expSigma: ev.target.checked })}/> colonne conductivité σ</label>}
            </div>
    </details>
    <details data-coller="1" open={!!E.colle} style={{ marginTop: 6 }}><summary style={{ cursor: 'pointer', fontSize: 13.5, color: KIT.txt2 }}>Superposer mes mesures{collees.pts.length ? ` (${collees.pts.length} points tracés)` : ''}</summary>
      <p style={{ margin: '6px 0 4px', fontSize: 13.5, color: KIT.txt2 }}>Collez deux colonnes copiées d’un tableur ou d’un logiciel d’acquisition : V versé (mL), puis {{ pH: 'pH', E: 'E en V ou en mV', sigma: 'σ en mS/cm', pX: 'pX' }[grandeur]}. Elles s’affichent en carrés rouges sur la courbe ; elles restent dans ce navigateur et ne partent pas avec le lien de partage.{potentio ? ' Choisissez la même électrode de référence que pour la mesure.' : ''}</p>
      <textarea data-coller-texte="1" value={E.colle || ''} onChange={ev => maj({ colle: ev.target.value.slice(0, 20000) })} rows={5} placeholder={'0\t2,9\n1\t3,6\n2\t4,0\n…'} aria-label="Mes mesures : volume et valeur, une ligne par point"
        style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'monospace', fontSize: 14, padding: 8, borderRadius: 8, border: `1px solid ${KIT.bord}` }}/>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', fontSize: 13.5, color: KIT.txt2 }}>
        <span data-coller-bilan="1">{E.colle ? (collees.pts.length ? `${collees.pts.length} points lus${collees.conversion ? ` (${collees.conversion})` : ''}.` : 'Aucun point lu : une ligne = un volume puis une valeur.') : ''}</span>
        {E.colle && <button type="button" onClick={() => maj({ colle: '' })} style={{ ...petitBouton, padding: '4px 10px', fontSize: 13 }}>Effacer mes mesures</button>}
      </div>
    </details>
  </section>;
  const blocReference = <div style={{ display: 'grid', gap: 8 }}>
    {blocPrecipites}
    {blocHypotheses}
    <Repli titre="Constantes, notes et sources" data="sources">
      <div data-sources="1" style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.5 }}>
            {(couples.length > 0 || autres.length > 0 || solidesPresents.length > 0) && <p style={{ margin: '0 0 4px' }}><button type="button" data-constantes="1" aria-expanded={!!constOuv} onClick={() => setConstOuv(o => !o)} style={{ ...petitBouton, padding: '4px 10px', fontSize: 13, marginRight: 6 }}>{constOuv ? 'Masquer les constantes' : 'Afficher les constantes utilisées'}</button>{constOuv && <><b>Constantes utilisées (25 °C sauf mention)</b> : {[
              ...couples.map(x => `${x.nom} : pKa ${x.pKas.map(v => virgule(v)).join(' ; ')}`),
              ...autres.filter(x => x.redox).map(x => x.redox),
              ...autres.filter(x => !x.redox).map(x => `${x.f} : ${x.constante || `log β = ${virgule(Number(x.logK.toFixed(2)))}`}`),
              ...solidesPresents.map(x => `${x.f} : ${x.pKs != null ? `pKs = ${virgule(x.pKs)}` : x.redox}`)].join(' — ')}.</>}</p>}
            {notes.map(t => <p key={t} style={{ margin: '0 0 4px' }}>{t}</p>)}
            <p style={{ margin: 0 }}>Sources : {sourcesTxt.join(' ; ') || SOURCES.DEF}{ind ? ' ; ' + sourceIndic(ind) : ''}. Ke = 1,0·10⁻¹⁴.</p>
      </div>
    </Repli>
  </div>;
  return (
    <div ref={racine} data-simulateur-titrage="1" style={{ color: KIT.txt }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <h2 data-titre-titrage="1" style={{ margin: 0, fontSize: etroit ? 18 : 21, lineHeight: 1.3, color: KIT.txt }}>{titreCourt}</h2>
          <p data-resume="1" style={{ margin: '2px 0 0', fontSize: etroit ? 13.5 : 14.5, color: KIT.txt2, lineHeight: 1.45 }}>{resume || erreur}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" data-exemples="1" onClick={() => setExemples(true)} aria-haspopup="dialog" style={{ ...petitBouton, background: ACCENT, borderColor: ACCENT, color: '#fff', fontWeight: 700 }}><IcoLievre/>Titrages classiques</button>
          <button type="button" data-partager="1" disabled={!p} title={p ? 'Copier un lien qui ouvre ce titrage' : 'Composez d’abord un titrage'} onClick={partager} style={petitBouton}><IcoLien/>Partager ce titrage</button>
          <button type="button" onClick={() => setNotice(n => !n)} aria-expanded={notice} style={petitBouton}><IcoAmpoule/>{notice ? 'Fermer la notice' : 'Notice'}</button>
        </div>
        {(msg || lienAJour) && <div style={{ flex: '1 1 100%' }}>
          {msg && <p role="status" data-message="1" style={{ margin: 0, fontWeight: 700, color: ACCENT }}>{msg}</p>}
          {lienAJour && <input readOnly value={lienAJour} aria-label="Lien de partage" onFocus={ev => ev.target.select()} style={{ width: '100%', boxSizing: 'border-box', marginTop: 4, fontSize: 13, padding: '5px 8px', borderRadius: 8, border: `1px solid ${KIT.bord}`, color: KIT.txt2 }}/>}
        </div>}
      </div>
      {notice && <div data-notice="1" style={{ ...carte, marginBottom: 10, fontSize: 14.5, lineHeight: 1.55 }}>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>Composez le <b>bécher</b> : une à quatre espèces, avec leur concentration, la prise d’essai et l’eau ajoutée.</li>
          <li>Choisissez la <b>burette</b> : la solution titrante et sa concentration.</li>
          <li>Faites glisser le <b>trait vertical</b> (ou flèches du clavier) : pH et pourcentage de chaque espèce au même volume.</li>
          <li>Adaptez le protocole (prise d’essai, dilution, titrant…) ; « Garder cette courbe » permet de comparer deux réglages.</li>
          <li><b>Ouvrir dans le tableur</b> : la courbe simulée arrive dans un onglet ; collez vos mesures dans les colonnes « V mesuré » et « pH mesuré » pour superposer les deux courbes.</li>
          <li><b>Grandeur suivie</b> (étape 3 « Suivi » ; les choix impossibles sont expliqués) : pH, conductivité σ (seulement si la conductivité de chaque ion est connue), potentiel E d’une électrode de platine ou d’argent par rapport à une référence au choix, ou pX = −log [X] d’un ion libre (pAg, pCa…).</li>
          <li>Acide-base, oxydoréduction, complexation et précipitation sont calculées ensemble. Les <b>précipités possibles</b> sont listés : décochez-en un pour l’exclure du calcul.</li>
          <li>Le logiciel ne donne ni volume équivalent ni pKa : c’est à vous de les exploiter.</li>
        </ol></div>}
      {etroit ? <div style={{ display: 'grid', gap: 10 }}>
        {carteMontage}
        {carteMesure}
        {carteReglages}
        {p && carteExport}
        {blocReference}
      </div> : <div style={{ display: 'grid', gridTemplateColumns: 'minmax(330px, 380px) 1fr', gap: 14, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>{carteMontage}</div>
        <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>{carteMesure}{p && carteExport}{blocReference}</div>
      </div>}
      {exemples && <FenetreExemples onChoix={chargerExemple} onFermer={() => setExemples(false)}/>}
    </div>);
}
export default SimulateurTitrage;
