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
import { CLE_ARDUINO } from "../passerelleArduino";
import { ESPECES, SOURCES, SOURCES_LAMBDA, espece, systeme, formuleForme, trouver } from "./simTitrageCatalogue";
import { courbe, pHTitrage, repartition, systemesTitrage, diagnosticBurette, conductivite } from "./simTitrageModele";
import { feuille, texteTabule, HYPOTHESES, HYPOTHESES_SIGMA, sigmaAffichee } from "./simTitrageExport";

const ACCENT = '#0369a1';
const CLE = 'simtitrage-v1';
const INIT = { becher: [{ id: 'phosphorique-0', c: '0,050' }], V0: '10', Veau: '40', burette: { id: 'naoh', c: '0,100' }, Vb: 25,
  derivee: false, repart: true, indic: '', pas: 0.1, expDer: true, expPct: true, grandeur: 'pH', corrige: false, expSigma: false };
const BECHER_MAX = 4, GARDEES_MAX = 3;
// Indicateurs colorés : zones de virage d'après la table « Acid-Base Indicators » (LibreTexts, d'après le CRC Handbook)
const INDICATEURS = [
  { id: 'helianthine', nom: 'hélianthine (méthylorange)', zone: [3.2, 4.4], teintes: 'rouge → jaune' },
  { id: 'vbc', nom: 'vert de bromocrésol', zone: [3.8, 5.4], teintes: 'jaune → bleu' },
  { id: 'rm', nom: 'rouge de méthyle', zone: [4.8, 6.0], teintes: 'rouge → jaune' },
  { id: 'bbt', nom: 'bleu de bromothymol', zone: [6.0, 7.6], teintes: 'jaune → bleu' },
  { id: 'rp', nom: 'rouge de phénol', zone: [6.6, 8.0], teintes: 'jaune → rouge' },
  { id: 'bt', nom: 'bleu de thymol (2e virage)', zone: [8.0, 9.6], teintes: 'jaune → bleu' },
  { id: 'php', nom: 'phénolphtaléine', zone: [8.2, 10.0], teintes: 'incolore → rose' },
  { id: 'tph', nom: 'thymolphtaléine', zone: [9.4, 10.6], teintes: 'incolore → bleu' },
  { id: 'jar', nom: 'jaune d’alizarine R', zone: [10.1, 12.0], teintes: 'jaune → rouge' },
];
const SOURCE_INDIC = 'zones de virage : table « Acid-Base Indicators », LibreTexts (d’après le CRC Handbook)';
// Traits distincts sans la couleur
const TRAITS = ['', '9 5', '2 4', '12 4 2 4', '16 6', '5 3 1 3'];
const COULEURS = ['#0f766e', '#b45309', '#7c3aed', '#be185d', '#1d4ed8', '#4d7c0f', '#9f1239'];
const GARDEES = [{ trait: '7 5', c: '#64748b' }, { trait: '2 4', c: '#64748b' }, { trait: '12 4 2 4', c: '#64748b' }];

const nombre = s => { const x = lireNombre(String(s)); return Number.isFinite(x) ? x : NaN; };
const ecrire = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—');
const virgule = x => String(x).replace('.', ',');
const ecrireS = x => (Math.abs(x) >= 1 ? x.toFixed(3) : x.toPrecision(3)).replace('.', ',');

// Paramètres numériques valides (ou une erreur lisible)
function lireParams(E) {
  const V0 = nombre(E.V0), Veau = E.Veau === '' ? 0 : nombre(E.Veau), cb = nombre(E.burette.c);
  const becher = E.becher.map(x => ({ id: x.id, c: nombre(x.c) }));
  if (!(V0 > 0 && V0 <= 500)) return { erreur: 'Prise d’essai : un volume entre 0 et 500 mL.' };
  if (!(Veau >= 0 && Veau <= 1000)) return { erreur: 'Eau ajoutée : un volume entre 0 et 1 000 mL (ou rien).' };
  if (becher.some(x => !(x.c > 0 && x.c <= 5))) return { erreur: 'Bécher : chaque concentration entre 0 et 5 mol/L.' };
  if (!(cb > 0 && cb <= 5)) return { erreur: 'Burette : une concentration entre 0 et 5 mol/L.' };
  return { p: { becher, V0, Veau, burette: { id: E.burette.id, c: cb } } };
}

// ── choix d'une espèce dans la bibliothèque ──
function ChoixEspece({ valeur, onChoix, etiquette }) {
  const [ouvert, setOuvert] = useState(false), [q, setQ] = useState('');
  const e = espece(valeur), champ = useRef(null);
  useEffect(() => { if (ouvert && champ.current) champ.current.focus(); }, [ouvert]);
  const liste = useMemo(() => trouver(q, ESPECES), [q]);
  const familles = useMemo(() => { const m = new Map(); liste.forEach(x => { if (!m.has(x.famille)) m.set(x.famille, []); m.get(x.famille).push(x); }); return [...m]; }, [liste]);
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
      <button type="button" data-choix-espece={etiquette} aria-expanded={ouvert} onClick={() => setOuvert(o => !o)}
        style={{ width: '100%', textAlign: 'left', border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 10, padding: '8px 10px', cursor: 'pointer', fontSize: 15, color: KIT.txt, lineHeight: 1.3 }}>
        <b>{e ? e.formule : '?'}</b> <span style={{ color: KIT.txt2 }}>{e ? e.nom : 'choisir'}</span> <span aria-hidden="true" style={{ float: 'right', color: '#94a3b8' }}>▾</span>
      </button>
      {ouvert && <div role="dialog" aria-label={`Choisir ${etiquette}`} style={{ position: 'absolute', zIndex: 30, left: 0, right: 0, top: '100%', marginTop: 4, background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12, boxShadow: '0 10px 30px rgba(15,23,42,.18)', padding: 8, minWidth: 260 }}>
        <input ref={champ} value={q} onChange={ev => setQ(ev.target.value)} placeholder="Chercher : phosphate, NH3, acide citrique…" aria-label="Chercher une espèce"
          onKeyDown={ev => { if (ev.key === 'Escape') setOuvert(false); if (ev.key === 'Enter' && liste[0]) { onChoix(liste[0].id); setOuvert(false); setQ(''); } }}
          style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: `1px solid ${KIT.bord}`, fontSize: 15 }}/>
        <div style={{ maxHeight: 300, overflowY: 'auto', marginTop: 6 }}>
          {familles.map(([fam, xs]) => <div key={fam}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em', margin: '8px 4px 2px' }}>{fam}</div>
            {xs.map(x => <button key={x.id} type="button" data-espece={x.id} onClick={() => { onChoix(x.id); setOuvert(false); setQ(''); }}
              style={{ display: 'block', width: '100%', textAlign: 'left', border: 0, background: x.id === valeur ? '#e0f2fe' : 'transparent', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', fontSize: 14.5, color: KIT.txt }}>
              <b>{x.formule}</b> — {x.nom}</button>)}
          </div>)}
          {!liste.length && <p style={{ margin: 8, color: KIT.txt2, fontSize: 14 }}>Rien trouvé. Essayez le nom (sans accents) ou la formule (H2PO4).</p>}
        </div>
      </div>}
    </div>);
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
const graduations = (max, cible) => { const brut = max / cible, p = 10 ** Math.floor(Math.log10(brut)), pas = [1, 2, 5, 10].map(k => k * p).find(s => s >= brut) || p * 10; const t = []; for (let x = 0; x <= max + 1e-9; x += pas) t.push(Number(x.toFixed(10))); return t; };

// serie : { val (point → ordonnée), max, pas, nom, unite } ; pour le pH : max 14, pas 2
function Graphiques({ pts, gardees, Vmax, curseur, setCurseur, derivee, repart, indic, ids, etroit, serie, absente }) {
  const boite = useRef(null), W = useLargeur(boite);
  const fs = etroit ? 13 : 16, mg = { g: etroit ? 38 : 52, d: derivee ? (etroit ? 40 : 56) : 16, h: 14, b: etroit ? 38 : 46 };
  const H1 = etroit ? 270 : 390, H2 = etroit ? 180 : 230;
  mg.h = fs + 10;   // place pour les noms des courbes au sommet
  const lx = W - mg.g - mg.d, X = V => mg.g + (V / Vmax) * lx;
  const Y1 = y => mg.h + (1 - y / serie.max) * (H1 - mg.h - mg.b);
  const dMax = Math.max(1e-6, ...pts.map(q => Math.abs(q.d))), Yd = d => mg.h + (1 - Math.abs(d) / (dMax * 1.08)) * (H1 - mg.h - mg.b);
  const Y2 = pc => mg.h + (1 - pc / 100) * (H2 - mg.h - mg.b);
  const chemin = (arr, fx, fy) => arr.map((q, i) => `${i ? 'L' : 'M'}${fx(q).toFixed(1)},${fy(q).toFixed(1)}`).join('');
  const tv = graduations(Vmax, etroit ? 5 : 10);
  const glisser = useRef(false);
  const versV = ev => { const r = ev.currentTarget.getBoundingClientRect(), x = (ev.clientX - r.left) * (W / r.width); return Math.max(0, Math.min(Vmax, (x - mg.g) / lx * Vmax)); };
  const pointeur = { onPointerDown: ev => { glisser.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); setCurseur(versV(ev)); },
    onPointerMove: ev => { if (glisser.current) setCurseur(versV(ev)); }, onPointerUp: () => { glisser.current = false; }, onPointerCancel: () => { glisser.current = false; } };
  const clavier = ev => { const pas = ev.shiftKey ? 1 : 0.1; if (ev.key === 'ArrowRight') { setCurseur(Math.min(Vmax, curseur + pas)); ev.preventDefault(); } if (ev.key === 'ArrowLeft') { setCurseur(Math.max(0, curseur - pas)); ev.preventDefault(); } };
  const ind = INDICATEURS.find(i => i.id === indic);
  // formes de la répartition, avec trait et couleur propres ; étiquette placée au sommet de chaque courbe
  const formes = ids.flatMap(id => { const s = systeme(id); return s.pKas.map((_, k) => k).concat(s.pKas.length).map(k => ({ id, k, f: formuleForme(s, k) })); });
  const axeV = (H) => <g>
    <line x1={mg.g} y1={H - mg.b} x2={W - mg.d} y2={H - mg.b} stroke="#334155"/>
    {tv.map(v => <g key={v}><line x1={X(v)} y1={mg.h} x2={X(v)} y2={H - mg.b} stroke="#e2e8f0"/><text x={X(v)} y={H - mg.b + fs + 4} fontSize={fs} textAnchor="middle" fill="#334155">{virgule(v)}</text></g>)}
    <text x={W - mg.d} y={H - 4} fontSize={fs} textAnchor="end" fill="#0f172a" fontWeight="700">V versé (mL)</text>
  </g>;
  const xc = X(curseur);
  return (
    <div ref={boite} data-graphiques="1" className="sans-zoom">   {/* le curseur se fait glisser au doigt : pas de loupe du site sur ces graphiques */}
      <svg width={W} height={H1} viewBox={`0 0 ${W} ${H1}`} role="img" aria-label="Courbe de titrage pH = f(V)" tabIndex={0} onKeyDown={clavier} {...pointeur} style={{ display: 'block', touchAction: 'none', cursor: 'ew-resize', outline: 'none' }}>
        <defs><pattern id="hachures-ind" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="2"/></pattern></defs>
        {ind && <g data-zone-indicateur="1"><rect x={mg.g} y={Y1(ind.zone[1])} width={lx} height={Y1(ind.zone[0]) - Y1(ind.zone[1])} fill="url(#hachures-ind)" opacity=".45"/>
          <text x={mg.g + 6} y={Y1(ind.zone[1]) - 4} fontSize={fs - 1} fill="#334155">{ind.nom} : {virgule(ind.zone[0])} à {virgule(ind.zone[1])}</text></g>}
        {graduations(serie.max, 7).map(y => <g key={y}><line x1={mg.g} y1={Y1(y)} x2={W - mg.d} y2={Y1(y)} stroke="#e2e8f0"/><text x={mg.g - 6} y={Y1(y) + fs / 3} fontSize={fs} textAnchor="end" fill="#334155">{virgule(y)}</text></g>)}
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
          <path data-courbe-ph="1" data-grandeur={serie.nom} d={chemin(pts, q => X(q.V), q => Y1(serie.val(q)))} fill="none" stroke={ACCENT} strokeWidth="3"/>
          <circle cx={xc} cy={Y1(pts.length ? valeurPour(pts, curseur, serie.val) : 0)} r="5" fill="#fff" stroke="#0f172a" strokeWidth="2"/></>}
        <line x1={xc} y1={mg.h} x2={xc} y2={H1 - mg.b} stroke="#0f172a" strokeWidth="1.5"/>
      </svg>
      {repart && formes.length > 0 && <svg width={W} height={H2} viewBox={`0 0 ${W} ${H2}`} role="img" aria-label="Répartition des espèces en pourcentage" {...pointeur} style={{ display: 'block', touchAction: 'none', cursor: 'ew-resize', marginTop: 4 }}>
        {[0, 50, 100].map(pc => <g key={pc}><line x1={mg.g} y1={Y2(pc)} x2={W - mg.d} y2={Y2(pc)} stroke="#e2e8f0"/><text x={mg.g - 6} y={Y2(pc) + fs / 3} fontSize={fs} textAnchor="end" fill="#334155">{pc}</text></g>)}
        <line x1={mg.g} y1={mg.h} x2={mg.g} y2={H2 - mg.b} stroke="#334155"/>
        <text x={mg.g + 6} y={mg.h + fs} fontSize={fs} fill="#0f172a" fontWeight="700">%</text>
        {axeV(H2)}
        {formes.map((fo, j) => {
          const val = q => q.pct[fo.id][fo.k];
          let im = 0; pts.forEach((q, i) => { if (val(q) > val(pts[im])) im = i; });
          const xm = Math.min(W - mg.d - 30, Math.max(mg.g + 30, X(pts[im].V))), ym = Math.max(mg.h + fs, Y2(val(pts[im])) - 5);
          return <g key={fo.id + fo.k} data-forme={fo.f}>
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
  return val(a) + (val(b) - val(a)) * t;
}

// ── page ──
export function SimulateurTitrage() {
  const [E, setE] = useEtatPersistant(CLE, INIT);
  const [curseurBrut, setCurseur] = useState(0), [gardees, setGardees] = useState([]), [notice, setNotice] = useState(false), [msg, setMsg] = useState('');
  const [bloc, setBloc] = useState('becher');   // téléphone : un seul bloc de réglages ouvert
  const racine = useRef(null), Wp = useLargeur(racine), etroit = Wp < 860;
  const maj = f => setE(e => ({ ...e, ...f }));
  const lu = lireParams(E), erreur = lu.erreur, cleP = lu.p ? JSON.stringify(lu.p) : '';
  const p = useMemo(() => (cleP ? JSON.parse(cleP) : null), [cleP]);   // mêmes réglages → même objet (pas de recalcul inutile)
  const Vmax = E.Vb;
  const conducti = E.grandeur === 'sigma';
  const pts = useMemo(() => (p ? courbe(p, Vmax, etroit ? 300 : 500, { sigma: conducti }) : []), [p, Vmax, etroit, conducti]);
  const manquants = conducti && pts.manquants ? pts.manquants : [];
  const serie = useMemo(() => {
    if (!conducti || !p) return { val: q => q.pH, max: 14, nom: 'pH', unite: '' };
    const val = q => sigmaAffichee(p, q, E.corrige) ?? 0;
    const m = Math.max(1e-6, ...pts.map(val));
    const pas = graduations(m * 1.1, 6), max = pas[pas.length - 1] < m * 1.05 ? pas[pas.length - 1] + (pas[1] - pas[0]) : pas[pas.length - 1];
    return { val, max, nom: E.corrige ? 'σ corrigée' : 'σ', unite: 'mS/cm' };
  }, [conducti, p, pts, E.corrige]);
  const cleSerie = `${E.grandeur}-${E.corrige}`;
  const ids = useMemo(() => (p ? systemesTitrage(p) : []), [p]);
  const diag = useMemo(() => (p ? diagnosticBurette(p, Vmax) : { ok: true }), [p, Vmax]);
  const curseur = Math.min(curseurBrut, Vmax);   // burette raccourcie : le trait reste sur le graphique
  const lecture = useMemo(() => {
    if (!p) return null;
    const ph = pHTitrage(p, curseur), sg = conducti ? conductivite(p, curseur, ph) : null;
    return { ph, rep: repartition(p, curseur, ph), sigma: sg && sg.sigma != null ? sigmaAffichee(p, { V: curseur, sigma: sg.sigma }, E.corrige) : null };
  }, [p, curseur, conducti, E.corrige]);
  const flash = t => { setMsg(t); setTimeout(() => setMsg(''), 5000); };

  const majBecher = (i, f) => maj({ becher: E.becher.map((x, j) => (j === i ? { ...x, ...f } : x)) });
  const resume = p ? `${conducti ? 'Suivi conductimétrique — ' : ''}Bécher : ${E.V0} mL de ${E.becher.map(x => `${espece(x.id)?.formule} ${x.c} mol/L`).join(' + ')}${nombre(E.Veau) > 0 ? ` + ${E.Veau} mL d’eau` : ''} — Burette : ${espece(E.burette.id)?.formule} ${E.burette.c} mol/L (${Vmax} mL)` : '';
  const opts = { pas: E.pas, derivee: E.expDer, especes: E.expPct, grandeur: E.grandeur, sigma: E.expSigma || conducti, corrige: E.corrige };
  const versTableur = () => {
    if (!p) return;
    try { localStorage.setItem(CLE_ARDUINO, JSON.stringify({ v: 1, t: Date.now(), titre: 'Titrage simulé', source: 'simulation', feuilles: [feuille(p, Vmax, opts)] })); }
    catch { flash('Le navigateur refuse l’enregistrement : utilisez « Copier le tableau ».'); return; }
    const w = window.open((import.meta.env.BASE_URL || '/') + '?sim=324', 'paillasse-tableur');
    flash(w ? 'Le tableur s’ouvre dans un autre onglet : la simulation y est ajoutée comme nouvel onglet « Simulation ».' : 'Le navigateur a bloqué le nouvel onglet : autorisez-le, ou ouvrez le tableur (menu « Mes outils ») dans les 12 heures.');
  };
  const copier = async () => { if (!p) return; try { await navigator.clipboard.writeText(texteTabule(p, Vmax, opts)); flash('Tableau copié : collez-le dans un tableur (Ctrl + V).'); } catch { flash('La copie n’a pas marché sur ce navigateur.'); } };
  const garder = () => {
    if (!p || manquants.length) return;
    setGardees(g => { const num = (g.length ? g[g.length - 1].num : 0) + 1; return [...g, { num, cle: cleSerie, resume, pts: pts.map(q => ({ V: q.V, y: serie.val(q) })) }].slice(-GARDEES_MAX); });
    flash('Courbe gardée en pointillés : changez un réglage pour comparer.');
  };

  const blocBecher = <section style={carte} data-bloc="becher">
    <h3 style={titreCarte}>Bécher</h3>
    {E.becher.map((x, i) => <div key={i} style={{ marginBottom: 10, paddingBottom: E.becher.length > 1 ? 8 : 0, borderBottom: E.becher.length > 1 ? `1px dashed ${KIT.bord}` : 0 }}>
      <div style={{ display: 'flex', gap: 6 }}><ChoixEspece valeur={x.id} onChoix={id => majBecher(i, { id })} etiquette={`espèce ${i + 1} du bécher`}/>
        {E.becher.length > 1 && <button type="button" aria-label="Retirer cette espèce" title="Retirer cette espèce" onClick={() => maj({ becher: E.becher.filter((_, j) => j !== i) })} style={{ ...petitBouton, padding: '6px 10px' }}>✕</button>}</div>
      <div style={{ marginTop: 6 }}><Champ label="Concentration" valeur={x.c} onChange={c => majBecher(i, { c })} unite="mol/L" nom={`becher-c-${i}`} largeur={90}/></div>
    </div>)}
    {E.becher.length < BECHER_MAX && <button type="button" data-ajouter-espece="1" onClick={() => maj({ becher: [...E.becher, { id: 'acetique-0', c: '0,010' }] })} style={{ ...petitBouton, marginBottom: 10 }}>+ Ajouter une espèce</button>}
    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      <Champ label="Prise d’essai" valeur={E.V0} onChange={V0 => maj({ V0 })} unite="mL" nom="V0" largeur={64}/>
      <Champ label="Eau ajoutée" valeur={E.Veau} onChange={Veau => maj({ Veau })} unite="mL" nom="Veau" largeur={64}/>
    </div>
    <p style={{ margin: '6px 0 0', fontSize: 13, color: KIT.txt2 }}>Les concentrations sont celles de la prise d’essai, avant l’ajout d’eau.</p>
  </section>;
  const blocBurette = <section style={carte} data-bloc="burette">
    <h3 style={titreCarte}>Burette</h3>
    <div style={{ display: 'flex' }}><ChoixEspece valeur={E.burette.id} onChoix={id => maj({ burette: { ...E.burette, id } })} etiquette="solution titrante"/></div>
    <div style={{ margin: '6px 0 8px' }}><Champ label="Concentration" valeur={E.burette.c} onChange={c => maj({ burette: { ...E.burette, c } })} unite="mol/L" nom="burette-c" largeur={90}/></div>
    <label style={{ fontSize: 14.5, color: KIT.txt }}>Burette de{' '}
      <select value={E.Vb} onChange={ev => maj({ Vb: Number(ev.target.value) })} style={{ fontSize: 15, padding: '5px 6px', borderRadius: 8 }}>{[10, 25, 50].map(v => <option key={v} value={v}>{v} mL</option>)}</select></label>
  </section>;
  const blocAffichage = <section style={carte} data-bloc="affichage">
    <h3 style={titreCarte}>Affichage</h3>
    <div role="radiogroup" aria-label="Grandeur suivie" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
      {[['pH', 'pH-métrie'], ['sigma', 'Conductimétrie']].map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={E.grandeur === k} data-grandeur-choix={k} onClick={() => maj({ grandeur: k })}
        style={{ ...petitBouton, padding: '8px 6px', background: E.grandeur === k ? ACCENT : '#fff', color: E.grandeur === k ? '#fff' : KIT.txt, borderColor: E.grandeur === k ? ACCENT : KIT.bord }}>{t}</button>)}
    </div>
    {conducti && <label style={{ display: 'block', fontSize: 14.5, marginBottom: 6 }}><input type="checkbox" data-corrige="1" checked={E.corrige} onChange={ev => maj({ corrige: ev.target.checked })}/> σ corrigée de la dilution, σ × (V₀ + V<sub>eau</sub> + V) / (V₀ + V<sub>eau</sub>)</label>}
    {!conducti && <label style={{ display: 'block', fontSize: 14.5, marginBottom: 6 }}><input type="checkbox" checked={E.derivee} onChange={ev => maj({ derivee: ev.target.checked })}/> Dérivée dpH/dV (axe de droite, pointillés)</label>}
    <label style={{ display: 'block', fontSize: 14.5, marginBottom: 6 }}><input type="checkbox" checked={E.repart} onChange={ev => maj({ repart: ev.target.checked })}/> Répartition des espèces (%)</label>
    {!conducti && <label style={{ display: 'block', fontSize: 14.5 }}>Indicateur coloré{' '}
      <select data-indicateur="1" value={E.indic} onChange={ev => maj({ indic: ev.target.value })} style={{ fontSize: 15, padding: '5px 6px', borderRadius: 8, width: '100%', marginTop: 4 }}>
        <option value="">aucun</option>{INDICATEURS.map(i => <option key={i.id} value={i.id}>{i.nom} ({virgule(i.zone[0])} – {virgule(i.zone[1])}, {i.teintes})</option>)}</select></label>}
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" data-garder="1" onClick={garder} style={petitBouton}>Garder cette courbe</button>
      {gardees.length > 0 && <button type="button" onClick={() => setGardees([])} style={petitBouton}>Effacer les courbes gardées ({gardees.length})</button>}
    </div>
    {gardees.length > 0 && <ol style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 13, color: KIT.txt2, listStyle: 'none' }}>{gardees.map(g => <li key={g.num}>courbe {g.num} : {g.resume}{g.cle !== cleSerie ? ' (autre grandeur : non tracée)' : ''}</li>)}</ol>}
  </section>;
  const blocHypotheses = <section data-hypotheses="1" style={{ ...carte, background: KIT.fond }}>
    <h3 style={{ ...titreCarte, fontSize: 15 }}>Hypothèses du modèle</h3>
    <p style={{ margin: 0, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>{HYPOTHESES}{conducti ? ' ' + HYPOTHESES_SIGMA : ''} Au-delà d’environ 0,1 mol/L, l’écart avec un vrai pH-mètre grandit (les activités ne sont plus égales aux concentrations). Les constantes sont à force ionique nulle.</p>
  </section>;

  const pKaUtilises = ids.map(id => { const s = systeme(id); return { id, t: `${formuleForme(s, 0)} : pKa ${s.pKas.map(x => virgule(x)).join(' ; ')}`, note: s.note, src: s.src }; });
  const sourcesUtilisees = [...new Set(pKaUtilises.map(x => x.src))];

  return (
    <div ref={racine} data-simulateur-titrage="1" style={{ color: KIT.txt }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <p data-resume="1" style={{ flex: 1, minWidth: 240, margin: 0, fontSize: etroit ? 14.5 : 16, fontWeight: 700, lineHeight: 1.45 }}>{resume || erreur}</p>
        <button type="button" onClick={() => setNotice(n => !n)} aria-expanded={notice} style={petitBouton}>{notice ? 'Fermer la notice' : 'Notice'}</button>
      </div>
      {notice && <div data-notice="1" style={{ ...carte, marginBottom: 10, fontSize: 14.5, lineHeight: 1.55 }}>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>Composez le <b>bécher</b> : une à quatre espèces, avec leur concentration, la prise d’essai et l’eau ajoutée.</li>
          <li>Choisissez la <b>burette</b> : la solution titrante et sa concentration.</li>
          <li>Faites glisser le <b>trait vertical</b> (ou flèches du clavier) : pH et pourcentage de chaque espèce au même volume.</li>
          <li>Adaptez le protocole (prise d’essai, dilution, titrant…) ; « Garder cette courbe » permet de comparer deux réglages.</li>
          <li><b>Ouvrir dans le tableur</b> : la courbe simulée arrive dans un onglet ; collez vos mesures dans les colonnes « V mesuré » et « pH mesuré » pour superposer les deux courbes.</li>
          <li><b>Conductimétrie</b> (carte Affichage) : la courbe σ = f(V) remplace la courbe de pH, éventuellement corrigée de la dilution ; elle n’est tracée que si la conductivité de chaque ion est connue.</li>
          <li>Le logiciel ne donne ni volume équivalent ni pKa : c’est à vous de les exploiter.</li>
        </ol></div>}
      <div style={{ display: 'grid', gridTemplateColumns: etroit ? '1fr' : 'minmax(320px, 380px) 1fr', gap: 14, alignItems: 'start' }}>
        {!etroit && <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>{blocBecher}{blocBurette}{blocAffichage}{blocHypotheses}</div>}
        <div style={{ minWidth: 0 }}>
          <div style={{ ...carte, padding: etroit ? '8px 6px' : '12px 14px' }}>
            {erreur ? <p role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</p> : <>
              {!diag.ok && <p role="status" data-alerte-burette="1" style={{ margin: '0 0 8px', padding: '8px 10px', background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 10, fontSize: 14.5 }}>
                {diag.raison === 'au-dela' ? 'Aucun saut de pH dans la burette : il se produirait au-delà. Réduisez la prise d’essai ou augmentez la concentration du titrant.' : 'Aucun saut de pH net, même au-delà de la burette : le titrage ne serait pas exploitable ainsi (espèce trop diluée ou trop faible ?).'}</p>}
              {manquants.length > 0 && <p role="status" data-sigma-absente="1" style={{ margin: '0 0 8px', padding: '8px 10px', background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 10, fontSize: 14.5 }}>
                Conductivité non simulée : la conductivité ionique molaire de {manquants.join(', ')} n’est pas dans les tables utilisées, et on n’invente pas de valeur. Choisissez la pH-métrie, ou d’autres espèces.</p>}
              <Graphiques pts={pts} gardees={gardees.filter(g => g.pts.length && g.cle === cleSerie)} Vmax={Vmax} curseur={curseur} setCurseur={setCurseur} derivee={E.derivee && !conducti} repart={E.repart} indic={conducti ? '' : E.indic} ids={ids} etroit={etroit}
                serie={serie} absente={manquants.length ? 'Conductivité non simulée (voir ci-dessus)' : ''}/>
              {lecture && <div data-lecture="1" aria-live="polite" style={{ marginTop: 8, padding: '8px 10px', background: KIT.fond, borderRadius: 10, fontSize: etroit ? 14.5 : 16, lineHeight: 1.5 }}>
                <b>V = {ecrire(curseur, 2)} mL ; pH = {ecrire(lecture.ph, 2)}{lecture.sigma != null ? ` ; ${E.corrige ? 'σ corrigée' : 'σ'} = ${ecrireS(lecture.sigma)} mS/cm` : ''}</b>
                {lecture.rep.map(r => { const s = systeme(r.id); return <span key={r.id}> ; {r.pct.map((pc, k) => ({ pc, k })).filter(x => x.pc >= 0.5).map(x => `${formuleForme(s, x.k)} ${ecrire(x.pc, 0)} %`).join(', ')}</span>; })}
              </div>}
            </>}
          </div>
          <div style={{ ...carte, marginTop: 10 }} data-export="1">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" data-vers-tableur="1" disabled={!p} onClick={versTableur} style={{ border: 0, background: ACCENT, color: '#fff', borderRadius: 12, padding: '11px 18px', fontWeight: 800, fontSize: 16, cursor: 'pointer', flex: etroit ? '1 1 100%' : '0 0 auto' }}>Ouvrir dans le tableur</button>
              <button type="button" data-copier="1" disabled={!p} onClick={copier} style={{ ...petitBouton, padding: '10px 14px', flex: etroit ? '1 1 100%' : '0 0 auto' }}>Copier le tableau</button>
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, fontSize: 14 }}>
              <label>Un point tous les{' '}<select value={E.pas} onChange={ev => maj({ pas: Number(ev.target.value) })} style={{ fontSize: 14, borderRadius: 6 }}>{[0.05, 0.1, 0.2, 0.5, 1].map(v => <option key={v} value={v}>{virgule(v)} mL</option>)}</select></label>
              <label><input type="checkbox" checked={E.expDer} onChange={ev => maj({ expDer: ev.target.checked })}/> colonne dérivée</label>
              <label><input type="checkbox" checked={E.expPct} onChange={ev => maj({ expPct: ev.target.checked })}/> colonnes des espèces (%)</label>
              {!conducti && <label><input type="checkbox" checked={E.expSigma} onChange={ev => maj({ expSigma: ev.target.checked })}/> colonne conductivité σ</label>}
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: KIT.txt2 }}>Le tableur de la Paillasse demande un compte. Sans compte, « Copier le tableau » puis collez dans le tableur de votre choix.</p>
            {msg && <p role="status" style={{ margin: '6px 0 0', fontWeight: 700, color: ACCENT }}>{msg}</p>}
          </div>
          {etroit && <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
            <div role="tablist" aria-label="Réglages" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              {[['becher', 'Bécher'], ['burette', 'Burette'], ['affichage', 'Affichage']].map(([k, t]) => <button key={k} role="tab" aria-selected={bloc === k} onClick={() => setBloc(k)}
                style={{ ...petitBouton, padding: '10px 6px', background: bloc === k ? ACCENT : '#fff', color: bloc === k ? '#fff' : KIT.txt, borderColor: bloc === k ? ACCENT : KIT.bord }}>{t}</button>)}
            </div>
            {bloc === 'becher' ? blocBecher : bloc === 'burette' ? blocBurette : blocAffichage}
            {blocHypotheses}
          </div>}
          <div data-sources="1" style={{ marginTop: 10, fontSize: 13, color: KIT.txt2, lineHeight: 1.5 }}>
            {pKaUtilises.length > 0 && <p style={{ margin: '0 0 4px' }}><b>Constantes utilisées (25 °C)</b> : {pKaUtilises.map(x => x.t).join(' — ')}.</p>}
            {pKaUtilises.filter(x => x.note).map(x => <p key={x.id} style={{ margin: '0 0 4px' }}>{formuleForme(systeme(x.id), 0)} : {x.note}</p>)}
            <p style={{ margin: 0 }}>Sources : {sourcesUtilisees.map(s => SOURCES[s]).join(' ; ') || SOURCES.DEF}{E.indic && !conducti ? ' ; ' + SOURCE_INDIC : ''}{conducti || E.expSigma ? ' ; conductivités ioniques molaires : ' + Object.values(SOURCES_LAMBDA).join(' ; ') : ''}. Ke = 1,0·10⁻¹⁴.</p>
          </div>
        </div>
      </div>
    </div>);
}
export default SimulateurTitrage;
