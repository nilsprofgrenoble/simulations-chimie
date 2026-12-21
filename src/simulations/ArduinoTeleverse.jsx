import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useRef, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./arduinoAtelierModele";
import * as T from "./arduinoTeleverseModele";
import { AtelierScene } from "./ArduinoAtelier";
import { useTemps } from "./useTempsArduino";
import { useEtroit } from "./exploAnim";
import { SvgCableCharge, SvgCarteEtPort, SvgProgrammeDansCarte, SvgUnSeulProgramme, SvgPasDePort, SvgLireErreur } from "./ArduinoSchemasB";
import { LienArduino } from "./LienArduino";
import { LigneSerieArduino, BoutonSuiteArduino } from "./SerieArduino";

// ====================================================
// SIM 463 — « Apprendre Arduino (B) : brancher et téléverser » (première STL, SPCL, chaîne de mesure ; aussi pour les professeurs débutants).
//  Deuxième simulation de la série « Apprendre Arduino sans carte » (A le montage, B brancher et téléverser, C lire et modifier le programme,
//  D piloter la carte depuis l'ordinateur). Atelier commun : arduinoAtelierModele.js + ArduinoAtelier.jsx (dessin de la carte) ;
//  modèle propre à B : arduinoTeleverseModele.js (câble, port, carte choisie, messages du logiciel d'envoi).
//  Parcours 1 « Brancher et téléverser » : câble USB (courant et données), logiciel inspiré de l'IDE Arduino, choix de la carte et du port,
//  téléversement de Blink, le programme reste dans la carte, programme du montage de A et moniteur série, puis cinq pannes réelles.
//  Parcours 2 « Pour l'enseignant » : préparer les postes, la routine de dépannage, les cinq pannes à reconnaître, les habitudes.
//  Capacités (jamais affichées ; BO 1STL SPCL, « Chaîne de mesure ») : « Utiliser un microcontrôleur pour afficher la valeur de la mesure » ;
//  « Différencier un signal analogique d'un signal numérique » (programme du montage, valeur N sur le moniteur série).
// ====================================================
const SIM_ID = 463, CLE_P1 = 'ard2-guide-p1', CLE_P2 = 'ard2-guide-p2';
declarerDefis(SIM_ID, [['panne', 'Trouver la panne de téléversement']]);
const BLEU = '#0369a1', NB = '\u00a0';
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const DUR_COMPIL = 900, DUR_ENVOI = 2200;          // fins de phase (ms après le clic sur Téléverser) ; durées raccourcies par rapport au vrai logiciel
const AUTRES = { page: ['Page web « Mesures Arduino en direct »', 'connectée à la carte sur COM3'], moniteur: ['Second moniteur série (autre logiciel)', 'ouvert sur COM3'] };
const ZONES = [['cable', 'Le câble USB'], ['pilote', 'Le pilote (puce USB de la carte)'], ['carte', 'La carte choisie dans le logiciel'], ['port', 'Le port choisi dans le logiciel'], ['autre', 'Un autre programme ouvert']];
const NOM_ZONE = { cable: 'le câble USB', pilote: 'le pilote', carte: 'la carte choisie', port: 'le port choisi', autre: 'cette autre fenêtre' };
const PANNES_PROF = ['cableCharge', 'cloneSansPilote', 'portOccupe', 'mauvaisPort', 'mauvaiseCarte'];
const DIT = {
  cableCharge: '« La LED ON de la carte est allumée, mais je ne trouve pas mon port. »',
  cloneSansPilote: '« Ma carte est allumée, mais aucun port n’apparaît dans la liste. »',
  portOccupe: '« Quand je téléverse, j’ai un message avec “Access is denied”. »',
  mauvaisPort: '« Ça ne téléverse pas : plein de lignes avec “not in sync”. »',
  mauvaiseCarte: '« Le téléversement s’arrête avec “timeout communicating with programmer”. »',
};

// ---------- état d'une scène (poste de travail) ----------
const S0 = (poste, prog = 'blink') => ({ poste, prog, mon: false, tele: null, debr: false, cableAvant: 'donnees', echecs: 0 });
const effectif = s => (s.tele && s.tele.fini && s.tele.res.ok ? { ...s.poste, dansCarte: s.tele.prog } : s.poste);
const reussi = s => !!(s.tele && s.tele.fini && s.tele.res.ok);
const BON = { cable: 'donnees', carte: 'officielle', pilote: true, choixCarte: 'uno', port: T.PORT_OFFICIELLE, autre: null, dansCarte: 'vide' };
const P0 = o => ({ ...T.POSTE0, ...o });
function init(id) {
  switch (id) {
    case 'cable': return S0(P0({}));
    case 'ledon': return S0(P0({ cable: 'donnees' }));
    case 'ide': return S0(P0({ cable: 'donnees' }));
    case 'port': return S0(P0({ cable: 'donnees', choixCarte: 'uno' }));
    case 'blink': return S0(P0({ ...BON }), 'blink');
    case 'garde': return S0(P0({ ...BON, dansCarte: 'blink' }), 'blink');
    case 'moniteur': return S0(P0({ ...BON }), 'mesure');
    case 'occupe': return S0(P0({ ...BON, autre: 'page' }));
    case 'charge': return S0(P0({ ...BON, cable: 'charge', port: null }));
    case 'clone': return S0(P0({ ...BON, carte: 'clone', pilote: false, port: null }));
    case 'mport': return S0(P0({ ...BON, port: T.PORT_AUTRE }));
    case 'mcarte': return S0(P0({ ...BON, choixCarte: 'mega' }));
    default: return S0(P0({ ...BON }));
  }
}
// actions communes (guidé, défi, exploration) : f(majS) renvoie les gestes du poste
const gestes = majS => ({
  basculerCable: () => majS(s => (s.poste.cable !== 'aucun'
    ? { ...s, poste: { ...s.poste, cable: 'aucun' }, cableAvant: s.poste.cable, debr: true }
    : { ...s, poste: { ...s.poste, cable: s.cableAvant || 'donnees' } })),
  fixer: ch => majS(s => ({ ...s, poste: { ...s.poste, ...ch } })),
  carte: id => majS(s => ({ ...s, poste: { ...s.poste, choixCarte: id || null } })),
  port: id => majS(s => ({ ...s, poste: { ...s.poste, port: id || null } })),
  prog: id => majS(s => ({ ...s, prog: id })),
  moniteur: () => majS(s => ({ ...s, mon: !s.mon })),
  lancer: () => majS(s => { const e = effectif(s); return { ...s, poste: e, tele: { t0: performance.now(), res: T.televerser(e), prog: s.prog, fini: false } }; }),
  fin: t0 => majS(s => (s.tele && s.tele.t0 === t0 && !s.tele.fini ? { ...s, tele: { ...s.tele, fini: true }, echecs: s.echecs + (s.tele.res.ok ? 0 : 1) } : s)),
});
// messages de la console selon la phase
function consoleDe(tele, now) {
  if (!tele) return { lignes: [], phase: 'repos' };
  const dt = now - tele.t0, r = tele.res;
  if (!r.compile) return { lignes: [{ t: r.aide, k: 'info' }], phase: 'fini' };
  if (dt < DUR_COMPIL) return { lignes: [{ t: 'Compilation en cours…', k: 'prog' }], phase: 'compile' };
  if (dt < DUR_ENVOI) return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, { t: 'Téléversement en cours…', k: 'prog' }], phase: 'envoi' };
  if (r.ok) return { lignes: r.lignes.map(t => ({ t, k: 'ok' })), phase: 'fini' };
  if (!r.lignes.length) return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, { t: r.aide, k: 'info' }], phase: 'fini' };
  return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, ...r.lignes.map(t => ({ t, k: 'err' }))], phase: 'fini' };
}
// ce que le moniteur série affiche
function moniteurDe(eff, t) {
  if (!eff.port) return { info: 'Aucun port n’est choisi : le moniteur série ne sait pas où écouter.' };
  if (T.portCarte(eff) !== eff.port) return { info: eff.port === T.PORT_AUTRE ? 'Rien n’arrive : ce port n’est pas celui de la carte.' : `Le port ${eff.port} est introuvable.` };
  if (eff.autre) return { info: 'Le moniteur série ne peut pas ouvrir le port : il est déjà utilisé par un autre programme.' };
  const prog = T.PROGRAMMES[eff.dansCarte] || T.PROGRAMMES.vide;
  if (!prog.lit.length) return { info: 'Aucun message : le programme de la carte n’envoie rien à l’ordinateur.' };
  const k = Math.floor(t / 500), lignes = [];
  for (let i = Math.max(0, k - 5); i <= k; i++) { const N = T.evaluerPoste(M.MONTAGE_COMPLET, eff, { T: 20, t: i * 500 }).lectures.A0; lignes.push(`A0 = ${N ? N.N : '?'}`); }
  return { lignes };
}

// ---------- dessin : ordinateur, câble USB, carte (vue réduite) ----------
function Liaison({ eff, ev, flash, etroit }) {
  const cable = eff.cable !== 'aucun', on = !!ev.ledCarte.ON, clone = eff.carte === 'clone';
  const led = (x, y, f, c) => <rect x={x - 7} y={y - 4} width={14} height={8} rx={1.5} fill={f ? c : '#5b4a1a'}/>;
  return (
    <svg className="sans-zoom" viewBox="0 0 440 172" width="100%" role="img" style={{ display: 'block', margin: '0 auto', maxWidth: etroit ? 480 : 560 }}
      aria-label={`Ordinateur et carte Arduino. Câble USB ${cable ? 'branché' : 'débranché'}. Carte ${on ? 'allumée' : 'éteinte'}.`}>
      <defs>
        <linearGradient id="lb-pcb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={clone ? '#2563eb' : '#0b8f9a'}/><stop offset="1" stopColor={clone ? '#1e40af' : '#06707a'}/></linearGradient>
        <linearGradient id="lb-met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
      </defs>
      <rect x={0} y={0} width={440} height={172} rx={12} fill="#f8fafc"/>
      {/* ordinateur portable */}
      <rect x={14} y={16} width={130} height={84} rx={7} fill="#1e293b"/>
      <rect x={21} y={23} width={116} height={70} rx={3} fill="#e2e8f0"/>
      <rect x={28} y={31} width={64} height={6} rx={2} fill="#94a3b8"/><rect x={28} y={43} width={92} height={6} rx={2} fill="#cbd5e1"/><rect x={28} y={55} width={78} height={6} rx={2} fill="#cbd5e1"/>
      <rect x={4} y={100} width={150} height={12} rx={5} fill="#94a3b8"/>
      <rect x={146} y={94} width={10} height={9} rx={1.5} fill="#475569"/>
      <text x={79} y={132} textAnchor="middle" fontSize={14} fontWeight={700} fill="#334155">Ordinateur</text>
      {/* câble */}
      {cable
        ? <g><path d="M 156 98 C 200 98 205 72 262 72" fill="none" stroke="#0f172a" strokeWidth={8} strokeLinecap="round" opacity={0.55}/>
          <path d="M 156 98 C 200 98 205 72 262 72" fill="none" stroke="#334155" strokeWidth={5.5} strokeLinecap="round"/>
          <rect x={246} y={62} width={22} height={20} rx={3} fill="url(#lb-met)" stroke="#475569"/></g>
        : <g><path d="M 156 98 C 190 104 200 128 214 138" fill="none" stroke="#0f172a" strokeWidth={8} strokeLinecap="round" opacity={0.55}/>
          <path d="M 156 98 C 190 104 200 128 214 138" fill="none" stroke="#334155" strokeWidth={5.5} strokeLinecap="round"/>
          <rect x={206} y={132} width={22} height={20} rx={3} fill="url(#lb-met)" stroke="#475569" transform="rotate(-20 217 142)"/></g>}
      <text x={196} y={cable ? 52 : 34} textAnchor="middle" fontSize={14} fontWeight={700} fill="#334155">Câble USB</text>
      {!cable && <text x={196} y={166} textAnchor="middle" fontSize={13} fontWeight={700} fill="#b91c1c">débranché</text>}
      {/* carte (vue réduite) */}
      <rect x={272} y={30} width={160} height={104} rx={10} fill="url(#lb-pcb)" stroke={clone ? '#1e3a8a' : '#04545c'} strokeWidth={1.5}/>
      <rect x={262} y={56} width={28} height={36} rx={3} fill="url(#lb-met)" stroke="#64748b"/><rect x={268} y={64} width={16} height={20} rx={2} fill="#334155"/>
      <rect x={334} y={46} width={72} height={16} rx={2} fill="#111827"/>
      {on && <circle cx={416} cy={102} r={12} fill="#bbf7d0" opacity={0.6}/>}
      <rect x={410} y={98} width={13} height={8} rx={1.5} fill={on ? '#4ade80' : '#14532d'}/>
      {led(304, 98, on && ev.ledCarte.L, '#f59e0b')}{led(338, 98, flash.tx, '#fbbf24')}{led(372, 98, flash.rx, '#fbbf24')}
      {[['L', 304], ['TX', 338], ['RX', 372], ['ON', 416]].map(([n, x]) => <text key={n} x={x} y={124} textAnchor="middle" fontSize={13} fontWeight={700} fill="white">{n}</text>)}
      <text x={352} y={156} textAnchor="middle" fontSize={14} fontWeight={700} fill="#334155">{clone ? 'Carte compatible Uno (clone)' : 'Carte Arduino Uno'}</text>
    </svg>);
}

// ---------- logiciel (vue simplifiée, inspirée de l'IDE Arduino, sans logo) ----------
function Logiciel({ eff, S, g, menus, tele: boutonTele, monBtn, now, t }) {
  const prog = T.PROGRAMMES[S.prog] || T.PROGRAMMES.vide, con = consoleDe(S.tele, now);
  const ports = T.portsDispo(eff), mon = S.mon && monBtn ? moniteurDe(eff, t) : null;
  const sel = { minHeight: 42, fontSize: 15, maxWidth: '100%' };
  const lab = { fontSize: 13, fontWeight: 700, color: '#334155', display: 'grid', gap: 2, flex: '1 1 150px', minWidth: 0 };
  const enCours = con.phase === 'compile' || con.phase === 'envoi';
  const couleur = { ok: '#86efac', err: '#fbbf24', prog: '#cbd5e1', info: '#cbd5e1' };
  return (
    <div role="group" aria-label="Logiciel Arduino, vue simplifiée" style={{ borderRadius: 12, border: '2px solid #334155', background: '#e2e8f0', overflow: 'hidden', fontSize: 14 }}>
      <div style={{ background: '#1e293b', color: '#e2e8f0', padding: '6px 10px', fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span aria-hidden="true" style={{ display: 'inline-flex', gap: 4 }}>{['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 9, height: 9, borderRadius: 9, background: c, display: 'inline-block' }}/>)}</span>
        <span>{prog.nom} · logiciel Arduino (vue simplifiée)</span>
      </div>
      <div style={{ padding: '8px 10px', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
        {menus.includes('prog') && <label style={lab}>Fichier › Exemples
          <select value={S.prog} onChange={e => g.prog(e.target.value)} style={sel} aria-label="Programme à téléverser">
            <option value="blink">Blink</option><option value="mesure">Clignote et mesure</option></select></label>}
        {menus.includes('carte') && <label style={lab}>Outils › Carte
          <select value={eff.choixCarte || ''} onChange={e => g.carte(e.target.value)} style={sel} aria-label="Carte">
            <option value="">— choisir une carte —</option>{T.CARTES.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</select></label>}
        {menus.includes('port') && <label style={lab}>Outils › Port
          <select value={eff.port || ''} onChange={e => g.port(e.target.value)} style={sel} aria-label="Port">
            <option value="">— choisir un port —</option>{ports.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
            {eff.port && !ports.some(p => p.id === eff.port) && <option value={eff.port}>{eff.port} (introuvable)</option>}</select></label>}
      </div>
      {(boutonTele || monBtn) && <div style={{ padding: '0 10px 8px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {boutonTele && <button onClick={g.lancer} disabled={enCours} style={{ ...styleBouton(true, '#0f766e'), minHeight: 44 }}>→ Téléverser</button>}
        {monBtn && <button onClick={g.moniteur} aria-pressed={S.mon} style={{ ...stylePetitBouton(S.mon, '#334155'), minHeight: 44 }}>Moniteur série</button>}
      </div>}
      {boutonTele && <details style={{ margin: '0 10px 8px' }}>
        <summary style={{ minHeight: 36, display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 700, color: '#334155' }}>Voir le programme</summary>
        <pre style={{ margin: 0, padding: '6px 10px', background: 'white', borderRadius: 8, fontSize: 13, lineHeight: 1.4, overflowX: 'auto', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{prog.code.join('\n')}</pre>
      </details>}
      {(boutonTele) && <div style={{ background: '#0f172a', padding: '8px 10px', minHeight: 70, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 13, lineHeight: 1.45 }} aria-live="polite">
        {con.lignes.length === 0 && <div style={{ color: '#64748b', fontFamily: 'system-ui, sans-serif' }}>Console : les messages du logiciel apparaîtront ici.</div>}
        {con.lignes.map((l, i) => <div key={i} style={{ color: couleur[l.k], fontFamily: l.k === 'info' ? 'system-ui, sans-serif' : undefined, fontStyle: l.k === 'info' ? 'italic' : undefined }}>{l.t}</div>)}
        {con.phase === 'fini' && con.lignes.some(l => l.k === 'err') && <div style={{ color: '#94a3b8', fontFamily: 'system-ui, sans-serif', fontSize: 12.5, marginTop: 4 }}>Les lignes en anglais viennent du programme qui envoie le fichier à la carte (avrdude).</div>}
      </div>}
      {mon && <div style={{ background: '#0f172a', borderTop: '1px solid #334155', padding: '8px 10px', minHeight: 110, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: '#a7f3d0', lineHeight: 1.45 }}>
        <div style={{ color: '#94a3b8', fontSize: 12.5, marginBottom: 4, fontFamily: 'system-ui, sans-serif' }}>Moniteur série · 9600 bauds</div>
        {mon.info ? <div style={{ color: '#cbd5e1', fontStyle: 'italic', fontFamily: 'system-ui, sans-serif' }}>{mon.info}</div>
          : mon.lignes.map((l, i) => <div key={i} style={{ opacity: 0.45 + 0.55 * (i + 1) / mon.lignes.length }}>{l}</div>)}
      </div>}
    </div>);
}

function Fenetres({ eff, g }) {
  const a = eff.autre ? AUTRES[eff.autre] : null;
  return (
    <div style={{ ...styleBoite, padding: '6px 10px', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}>Fenêtres ouvertes sur l’ordinateur</div>
      <div>• Logiciel Arduino</div>
      {a && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>• {a[0]} : {a[1]}
        <button onClick={() => g.fixer({ autre: null })} style={{ ...stylePetitBouton(false, '#b91c1c'), minHeight: 40 }}>Fermer cette fenêtre</button></div>}
    </div>);
}
function Gestionnaire({ eff }) {
  const gst = T.gestionnaire(eff);
  return (
    <div style={{ ...styleBoite, padding: '6px 10px', fontSize: 14, lineHeight: 1.5, color: KIT.txt }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}>Gestionnaire de périphériques (Windows)</div>
      <div style={{ color: gst.etat === 'sans-pilote' ? '#b45309' : KIT.txt, fontWeight: gst.etat === 'sans-pilote' ? 700 : 400 }}>{gst.etat === 'sans-pilote' ? '⚠ ' : ''}{gst.texte}</div>
    </div>);
}

// ---------- poste complet : câble, carte, logiciel, fenêtres ouvertes (la scène de toutes les étapes) ----------
function Poste({ S, g, cfg = {}, etroit, sous = null, montageFull = false }) {
  const t = useTemps(true);
  // eslint-disable-next-line react-hooks/purity -- l'horloge du poste se rafraîchit toutes les 100 ms
  const now = performance.now();
  const eff = effectif(S);
  const ev = T.evaluerPoste(montageFull ? M.MONTAGE_COMPLET : [], eff, { T: 20, t });
  const con = consoleDe(S.tele, now);
  const envoi = con.phase === 'envoi' && S.tele.res.ok, env = envoi && Math.floor((now - S.tele.t0) / 120) % 2 === 0;
  const envoie = ev.ledCarte.ON && eff.dansCarte === 'mesure' && T.moniteurPossible(eff) && (t % 500) < 90;
  const flash = { tx: env || envoie, rx: envoi && !env };
  const fini = !!S.tele && !S.tele.fini && (!S.tele.res.compile || now - S.tele.t0 >= DUR_ENVOI);
  useEffect(() => { if (fini) g.fin(S.tele.t0); }, [fini, S.tele, g]);
  const menus = cfg.menus || [];
  return (
    <div className="ab-poste" style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {!montageFull && <div style={{ ...styleBoite, padding: 6 }}><Liaison eff={eff} ev={ev} flash={flash} etroit={etroit}/>
        {cfg.cableBtn && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 2px 0' }}>
          <button onClick={g.basculerCable} style={{ ...styleBouton(true, '#334155'), minHeight: 44 }}>{eff.cable === 'aucun' ? 'Brancher le câble USB' : 'Débrancher le câble USB'}</button></div>}
      </div>}
      {montageFull && <div style={{ ...styleBoite, padding: 6 }}>
        <AtelierScene montage={M.MONTAGE_COMPLET} ev={ev} t={t} etroit={etroit} txrx={flash} aria="Carte Arduino Uno reliée à l’ordinateur par le câble USB, avec le montage de la simulation précédente (LED sur la broche 8, thermistance sur A0)."/></div>}
      {sous}
      {cfg.fenetres && <Fenetres eff={eff} g={g}/>}
      {cfg.gestionnaire && <Gestionnaire eff={eff}/>}
      {menus.length > 0 && <Logiciel eff={eff} S={S} g={g} menus={menus} tele={!!cfg.tele} monBtn={!!cfg.monBtn} now={now} t={t}/>}
    </div>);
}

// ---------- exploration libre ----------
function Exploration({ etroit }) {
  const [S, setS] = useState(() => ({ ...S0(P0({ ...BON, cable: 'donnees', choixCarte: null, port: null }), 'blink') }));
  const [g] = useState(() => gestes(f => setS(f)));
  const eff = effectif(S);
  const sel = { minHeight: 42, fontSize: 15 };
  const champ = (nom, valeur, onChange, options) => (
    <label style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, display: 'grid', gap: 2 }}>{nom}
      <select value={valeur} onChange={e => onChange(e.target.value)} style={sel}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>);
  const panneau = (
    <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Réglez le matériel, puis essayez de téléverser : voyez ce qui change dans la liste des ports et dans les messages.</div>
      {champ('Câble USB', eff.cable, v => g.fixer({ cable: v }), [['aucun', 'Débranché'], ['donnees', 'Câble de données'], ['charge', 'Câble de charge seule']])}
      {champ('Carte branchée', eff.carte, v => g.fixer({ carte: v }), [['officielle', 'Arduino Uno'], ['clone', 'Clone compatible Uno (puce CH340)']])}
      {eff.carte === 'clone' && champ('Pilote CH340 sur l’ordinateur', eff.pilote ? 'oui' : 'non', v => g.fixer({ pilote: v === 'oui' }), [['oui', 'Installé'], ['non', 'Absent']])}
      {champ('Autre programme qui utilise le port', eff.autre || '', v => g.fixer({ autre: v || null }), [['', 'Aucun'], ['page', 'Page web connectée à la carte'], ['moniteur', 'Second moniteur série']])}
    </div>);
  return (
    <div className="ab-ex">
      <div className="ab-a"><Poste S={S} g={g} etroit={etroit} cfg={{ menus: ['prog', 'carte', 'port'], tele: true, monBtn: true, fenetres: true, gestionnaire: true }} montageFull={eff.cable !== 'aucun' && eff.dansCarte === 'mesure'}/></div>
      {panneau}
    </div>);
}

// ---------- défi « trouvez la panne » ----------
const initDefi = (id) => ({ ...S0(T.etatPanne(id), 'blink'), fault: id, choix: null, verifie: false, ok: false, corr: false });
function Defi({ etroit, noter, suivi }) {
  const [S, setS] = useState(() => initDefi(T.tiragePanne()));
  const [gest, setGest] = useState(false);
  const [g] = useState(() => gestes(f => setS(f)));
  const p = T.PANNES.find(x => x.id === S.fault);
  const nouveau = () => { setS(s => initDefi(T.tiragePanne(Math.random, s.fault))); setGest(false); };
  const verifier = () => { const ok = S.choix === p.fautif; setS(s => ({ ...s, verifie: true, ok })); noter(ok); };
  const reparer = () => setS(s => { const r = T.reparer(effectif(s), p.fautif); return { ...s, poste: { ...r, port: T.portCarte(r) || r.port }, tele: null, repare: true }; });
  return (
    <div className="ab-l1 cote">
      <div style={styleBoite}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : trouvez la panne</div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>On voudrait téléverser Blink dans la carte, mais <strong>ça ne marche pas</strong>. Une seule chose cloche. Essayez : débranchez, changez un réglage du logiciel, téléversez, regardez les messages. Puis <strong>touchez l’élément fautif</strong> et vérifiez.</div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, margin: '10px 0 4px' }}>Où est la panne ?</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {ZONES.map(([k, l]) => <button key={k} onClick={() => !S.repare && setS(s => ({ ...s, choix: k, verifie: false, corr: false }))} aria-pressed={S.choix === k} style={{ ...stylePetitBouton(S.choix === k, '#7c2d12'), minHeight: 44, textAlign: 'left' }}>{l}</button>)}
        </div>
        <IndiceDefi>Quatre questions, dans l’ordre : la carte est-elle allumée ? Le port de la carte apparaît-il dans la liste ? La carte choisie est-elle celle qu’on a branchée ? Un autre programme garde-t-il le port ? Pour trouver le port de la carte, débranchez le câble : le port qui disparaît est le sien.</IndiceDefi>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          <button onClick={verifier} disabled={!S.choix || S.repare} style={styleBouton(true, '#15803d')}>Vérifier</button>
          <button onClick={nouveau} style={styleBouton(false)}><Pic n="refresh"/>Nouvelle panne</button>
          <button onClick={() => setGest(x => !x)} aria-pressed={gest} style={styleBouton(false, '#334155')}>Gestionnaire de périphériques</button>
          {S.verifie && !S.ok && <button onClick={() => setS(s => ({ ...s, corr: !s.corr }))} style={styleBouton(false, '#b45309')}>{S.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
          {S.verifie && (S.ok || S.corr) && !S.repare && <button onClick={reparer} style={styleBouton(false, '#0f766e')}>Réparer</button>}
        </div>
        {S.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: S.ok ? '#15803d' : '#dc2626' }}>
          {S.ok ? '✓ Bien vu !' : `✗ Pas celui-là : ${NOM_ZONE[S.choix]} est en bon état. Cherchez ce qui change quand vous modifiez un réglage (câble, carte, port) ou quand vous téléversez.`}</div>}
        {S.verifie && (S.ok || S.corr) && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
          <strong>L’élément fautif : {NOM_ZONE[p.fautif]}.</strong> {p.expl}
          <div style={{ marginTop: 4 }}><strong>On le voit :</strong> {p.voit}</div>
          <div><strong>On le vérifie :</strong> {p.verif}</div>
          <div><strong>On le répare :</strong> {p.repare}</div></div>}
        <SuiviDefi cle={`${SIM_ID}:defi.panne`} etat={suivi}/>
      </div>
      <Poste S={S} g={g} etroit={etroit} cfg={{ menus: ['carte', 'port'], tele: true, fenetres: true, gestionnaire: gest }}/>
    </div>);
}

export function SimulationArduinoTeleverse() {
  // lien direct vers le parcours enseignant : ?sim=463&parcours=enseignant
  const [viaLienProf, setViaLienProf] = useState(() => { try { return new URLSearchParams(window.location.search).get('parcours') === 'enseignant'; } catch { return false; } });
  const [mode, setMode] = useState(() => (viaLienProf ? 'guide' : modeOuverture(CLE_P1)));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi();
  const [parcStocke, setParcStocke] = useEtatPersistant('ard2-parcours-choix', 1);
  const parc = viaLienProf ? 2 : parcStocke;
  const setParc = k => { setViaLienProf(false); setParcStocke(k); };
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [loc, setLoc] = useState({ pour: null });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null);
  const etroit = useEtroit(refL, 700);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;

  const ETAPES_IDS1 = ['cable', 'ledon', 'ide', 'port', 'blink', 'garde', 'moniteur', 'occupe', 'charge', 'clone', 'mport', 'mcarte', 'bilan'];
  const idx1 = Math.min(g1.etape, ETAPES_IDS1.length - 1);
  const idE = parc === 1 ? ETAPES_IDS1[idx1] : `prof${Math.min(g2.etape, 4)}`;
  // état de la scène de l'étape en cours (remis à zéro quand on change d'étape)
  const fraiche = () => (idE === 'prof2' ? { ...S0(T.etatPanne(PANNES_PROF[0]), 'blink'), k: 0, trouves: {}, mauvais: null } : init(idE));
  const S = loc.pour === idE ? loc : { ...fraiche(), pour: idE };
  const majS = f => setLoc(l => ({ ...f(l.pour === idE ? l : { ...fraiche(), pour: idE }), pour: idE }));
  const g = gestes(majS);
  const eff = effectif(S), ok = reussi(S);
  const nbTrouvees = Object.keys(S.trouves || {}).length;
  const kProf = Math.min(S.k || 0, PANNES_PROF.length - 1), panneProf = T.PANNES.find(x => x.id === PANNES_PROF[kProf]);

  // ---------- ce que montre l'écran à chaque étape ----------
  const resume = id => { const p = T.PANNES.find(x => x.id === id); return ok ? <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }} role="status">
    <div style={{ color: '#15803d', fontWeight: 700 }}>✓ Réparé : « Téléversement terminé ».</div>
    <div><strong>On le voyait :</strong> {p.voit}</div><div><strong>On le vérifie :</strong> {p.verif}</div><div><strong>On le répare :</strong> {p.repare}</div></div> : null; };
  const scene = (() => {
    const tout = ['prog', 'carte', 'port'];
    switch (idE) {
      case 'cable': return { cfg: { cableBtn: true }, sous: eff.cable !== 'aucun' ? <div style={{ fontSize: 14, margin: '0 4px', color: '#15803d' }}>✓ La LED ON de la carte est allumée : la carte reçoit du courant.</div> : null };
      case 'ledon': return { cfg: {} };
      case 'ide': return { cfg: { menus: ['carte'] } };
      case 'port': return { cfg: { cableBtn: true, menus: ['carte', 'port'] } };
      case 'blink': return { cfg: { menus: tout, tele: true } };
      case 'garde': return { cfg: { cableBtn: true } };
      case 'moniteur': return { cfg: { menus: tout, tele: true, monBtn: true }, full: true };
      case 'occupe': return { cfg: { menus: tout, tele: true, fenetres: true }, sous: resume('portOccupe') };
      case 'charge': return { cfg: { menus: tout, tele: true, cableBtn: false }, sous: <>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={g.basculerCable} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 44 }}>{eff.cable === 'aucun' ? 'Rebrancher le câble' : 'Débrancher / rebrancher le câble'}</button>
          {eff.cable === 'charge' && <button onClick={() => g.fixer({ cable: 'donnees' })} style={{ ...stylePetitBouton(false, '#0f766e'), minHeight: 44 }}>Essayer un autre câble (de données)</button>}</div>{resume('cableCharge')}</> };
      case 'clone': return { cfg: { menus: tout, tele: true, gestionnaire: true }, sous: <>
        {!eff.pilote && <button onClick={() => g.fixer({ pilote: true })} style={{ ...stylePetitBouton(false, '#0f766e'), minHeight: 44 }}>Installer le pilote CH340</button>}{resume('cloneSansPilote')}</> };
      case 'mport': return { cfg: { cableBtn: true, menus: tout, tele: true }, sous: resume('mauvaisPort') };
      case 'mcarte': return { cfg: { menus: tout, tele: true }, sous: resume('mauvaiseCarte') };
      case 'prof0': case 'prof1': return { cfg: { menus: tout, tele: true, monBtn: true }, full: false };
      case 'prof2': {
        const trouve = !!(S.trouves || {})[panneProf.id];
        return { cfg: { menus: ['carte', 'port'], tele: true, fenetres: true, gestionnaire: true }, sous: <div role="status" style={{ ...styleBoite, fontSize: 14, lineHeight: 1.55, color: KIT.txt }}>
          <div style={{ fontWeight: 700 }}>Panne {kProf + 1} sur {PANNES_PROF.length} · trouvées : {nbTrouvees}</div>
          <div style={{ marginTop: 4 }}>L’élève vous appelle : <em>{DIT[panneProf.id]}</em></div>
          {trouve ? <><div style={{ color: '#15803d', marginTop: 4 }}>✓ C’est bien {NOM_ZONE[panneProf.fautif]}. {panneProf.expl}</div>
            <div><strong>On le vérifie :</strong> {panneProf.verif}</div><div><strong>On le répare :</strong> {panneProf.repare}</div>
            {kProf < PANNES_PROF.length - 1 && <button onClick={() => majS(l => ({ ...S0(T.etatPanne(PANNES_PROF[kProf + 1]), 'blink'), k: kProf + 1, trouves: l.trouves, mauvais: null }))} style={{ ...styleBouton(true, '#7c2d12'), marginTop: 6 }}>Panne suivante ▶</button>}</>
            : <><div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ZONES.map(([k, l]) => <button key={k} onClick={() => majS(s => (k === panneProf.fautif ? { ...s, trouves: { ...(s.trouves || {}), [panneProf.id]: true }, mauvais: null } : { ...s, mauvais: k }))} style={{ ...stylePetitBouton(S.mauvais === k, '#7c2d12'), minHeight: 44, textAlign: 'left' }}>{l}</button>)}</div>
              <div style={{ marginTop: 6, color: S.mauvais ? '#b45309' : KIT.txt }}>{S.mauvais ? `Ce n’est pas ${NOM_ZONE[S.mauvais]} : il est en bon état. Essayez de téléverser, de débrancher, de regarder le Gestionnaire de périphériques.` : 'Faites comme avec un élève : observez, essayez, puis touchez l’élément fautif.'}</div></>}
        </div> };
      }
      default: return { cfg: { menus: tout, tele: true, monBtn: true } };
    }
  })();

  const portOk = eff.port === T.PORT_OFFICIELLE && eff.cable !== 'aucun';
  const ETAPES1 = [
    { id: 'cable', titre: 'Le câble USB',
      texte: <>Pour travailler, on relie la carte à l’ordinateur par un <strong>câble USB</strong>. Il a deux rôles : il apporte le <strong>courant</strong> qui alimente la carte, et il transporte les <strong>messages</strong> entre la carte et l’ordinateur (ce qu’on appelle les <strong>données</strong>). Pour l’instant, le câble est débranché : <strong>branchez-le</strong>.</>,
      tache: { type: 'action', ok: eff.cable !== 'aucun' || !!g1.reussies?.[0], consigne: eff.cable !== 'aucun' ? '✓ Câble branché : la LED ON s’allume.' : 'Touchez « Brancher le câble USB » sous le dessin.', attente: eff.cable !== 'aucun' ? null : 'Brancher le câble USB.' } },
    { id: 'ledon', titre: 'La carte est allumée : et alors ?',
      texte: <>La LED <strong>ON</strong> de la carte est allumée. C’est le premier réflexe de tout le monde : « elle marche ». Mais la carte et l’ordinateur sont deux appareils différents, qui doivent aussi <strong>se parler</strong>.</>,
      tache: { type: 'qcm', q: 'La LED ON de la carte est allumée. Que peut-on en conclure ?', ordreFixe: true, bonne: 2,
        options: ['L’ordinateur voit la carte et peut lui envoyer un programme dès maintenant', 'Le câble utilisé est forcément un câble de données, pas de charge', 'La carte reçoit du courant ; l’ordinateur ne la voit pas forcément', 'Un programme tourne déjà dans la carte'],
        expl: 'La LED ON montre seulement que la carte reçoit du courant. Certains câbles USB, dits « de charge », n’ont que les fils du courant : la carte s’allume, mais l’ordinateur ne la voit pas. À l’œil, on ne les distingue pas des câbles de données.',
        indice: 'Un câble apporte du courant, et parfois aussi des messages. La LED ON réagit à quoi ?' } },
    { id: 'ide', titre: 'Dire au logiciel quelle carte est branchée',
      retenirTitre: 'Allumée ne veut pas dire vue',
      retenir: <><SvgCableCharge/><ul style={ULS}>
        <li>Un câble de <strong>données</strong> apporte courant <em>et</em> messages ; un câble de <strong>charge</strong> n’apporte que le courant.</li>
        <li>La LED <strong>ON</strong> prouve le courant, pas la communication.</li></ul></>,
      texte: <>On écrit les programmes, et on les envoie à la carte, avec un logiciel installé sur l’ordinateur : le <strong>logiciel Arduino</strong> (ici une vue simplifiée, inspirée du vrai). Il prépare le programme pour <strong>un modèle précis de carte</strong> : il faut donc lui dire lequel. Le nom est écrit sur la carte, à côté du logo : <strong>UNO</strong>. Dans le menu <strong>Outils › Carte</strong>, choisissez <strong>Arduino Uno</strong>.</>,
      tache: { type: 'action', ok: eff.choixCarte === 'uno', consigne: eff.choixCarte === 'uno' ? '✓ Carte choisie : Arduino Uno.' : 'Choisissez « Arduino Uno » dans le menu Outils › Carte.', attente: eff.choixCarte === 'uno' ? null : 'Menu Outils › Carte.' } },
    { id: 'port', titre: 'Choisir le bon port',
      texte: <>Le <strong>port</strong> est la « prise virtuelle » par laquelle l’ordinateur parle à la carte. Sous Windows, les ports s’appellent COM3, COM4… et le numéro change d’un ordinateur à l’autre. Plusieurs ports existent, souvent : lequel est celui de la carte ? <strong>Astuce qui marche partout</strong> : débranchez le câble et regardez la liste <strong>Outils › Port</strong> ; le port qui disparaît est celui de la carte. Rebranchez, puis choisissez-le. (Sur une carte d’origine, le nom de la carte est aussi écrit entre parenthèses ; ce n’est pas le cas de tous les clones.)</>,
      tache: { type: 'action', ok: S.debr && portOk, consigne: S.debr && portOk ? '✓ Port de la carte choisi.' : !S.debr ? 'Débranchez le câble, regardez la liste des ports, rebranchez-le, puis choisissez le port de la carte.' : 'Rebranchez le câble et choisissez le port de la carte dans Outils › Port.', attente: S.debr && portOk ? null : 'Port de la carte.' } },
    { id: 'blink', titre: 'Téléverser le programme Blink',
      retenirTitre: 'Carte et port à choisir',
      retenir: <><SvgCarteEtPort/><ul style={ULS}>
        <li><strong>Outils › Carte</strong> : le modèle branché (Arduino Uno).</li>
        <li><strong>Outils › Port</strong> : celui qui disparaît quand on débranche.</li></ul></>,
      texte: <>Le programme <strong>Blink</strong> (« clignoter ») est le plus simple de tous : il allume puis éteint la petite LED <strong>L</strong> de la carte, une seconde chacune. Il est ouvert dans le logiciel ; carte et port sont choisis. Touchez <strong>Téléverser</strong> : le logiciel <strong>compile</strong> le programme (il le traduit en instructions que la carte comprend), puis l’<strong>envoie</strong> par le câble. Regardez les messages, les LED TX et RX de la carte pendant l’envoi, puis la LED L.</>,
      tache: { type: 'action', ok, consigne: ok ? '✓ « Téléversement terminé » : le programme est dans la carte, la LED L clignote.' : 'Touchez « Téléverser » et attendez le message « Téléversement terminé ».', attente: ok ? null : 'Téléverser Blink.' } },
    { id: 'garde', titre: 'Où est le programme ?',
      texte: <>La LED L clignote : la carte exécute Blink. Pour savoir où le programme est rangé, <strong>débranchez le câble</strong> (la carte s’éteint), puis <strong>rebranchez-le</strong> avec le bouton sous le dessin. Regardez la LED L.</>,
      tache: { type: 'qcm', q: 'Après le rebranchement, que fait la LED L ?', ordreFixe: true, bonne: 3,
        options: ['Elle reste éteinte tant qu’on n’a pas téléversé de nouveau le programme', 'Elle reste allumée en continu jusqu’à la prochaine action', 'Elle clignote plus vite, car la carte redémarre', 'Elle clignote de nouveau : le programme est resté dans la carte'],
        expl: 'Le programme est copié dans la mémoire de la carte, qui le garde même sans courant. Quand la carte reçoit de nouveau du courant, elle redémarre et exécute son programme. L’ordinateur ne sert qu’à envoyer un nouveau programme.',
        indice: 'Où le programme a-t-il été copié au moment du téléversement : dans l’ordinateur ou dans la carte ?' } },
    { id: 'moniteur', titre: 'Le programme du montage et le moniteur série',
      retenirTitre: 'Le programme vit dans la carte',
      retenir: <><SvgProgrammeDansCarte/><ul style={ULS}>
        <li><strong>Téléverser</strong> copie le programme dans la mémoire de la carte.</li>
        <li>Il y reste sans courant, jusqu’au prochain téléversement.</li></ul></>,
      texte: <>On retrouve le montage de la simulation précédente : une LED sur la broche 8, une thermistance sur A0. Il lui faut un autre programme, « <strong>Clignote et mesure</strong> » : il fait clignoter la LED de la broche 8 et <strong>envoie</strong> à l’ordinateur le nombre N lu sur A0. Dans <strong>Fichier › Exemples</strong>, choisissez ce programme et téléversez-le. Puis ouvrez le <strong>moniteur série</strong> : c’est la fenêtre où le logiciel affiche les messages envoyés par la carte.</>,
      tache: { type: 'action', ok: S.mon && eff.dansCarte === 'mesure', consigne: S.mon && eff.dansCarte === 'mesure' ? '✓ Le nombre N lu sur A0 arrive sur l’ordinateur.' : eff.dansCarte !== 'mesure' ? 'Choisissez « Clignote et mesure », puis téléversez.' : 'Ouvrez le moniteur série.', attente: 'Téléverser, puis moniteur série.' } },
    { id: 'occupe', titre: 'Panne 1 : le port est déjà pris',
      texte: <>Un port ne peut être utilisé que par <strong>un seul programme à la fois</strong>. Ici, une page web est restée connectée à la carte : regardez les « fenêtres ouvertes ». Touchez <strong>Téléverser</strong> et lisez le message : « Access is denied » veut dire « accès refusé ». Puis réparez, et téléversez de nouveau.</>,
      tache: { type: 'action', ok, consigne: ok ? '✓ Réparé.' : 'Téléversez, lisez le message, trouvez quoi fermer, puis téléversez de nouveau.', attente: ok ? null : 'Téléversement réussi.' } },
    { id: 'charge', titre: 'Panne 2 : un câble qui ne fait que charger',
      retenirTitre: 'Un seul programme par port',
      retenir: <><SvgUnSeulProgramme/><ul style={ULS}>
        <li>Un port est ouvert par <strong>un seul</strong> programme à la fois.</li>
        <li>Le logiciel Arduino libère son propre moniteur ; <strong>pas</strong> les autres fenêtres.</li></ul></>,
      texte: <>Autre jour, autre carte : la LED ON est allumée, mais regardez la liste des ports : <strong>la carte n’y est pas</strong>. Débranchez et rebranchez : rien ne change. Le câble est peut-être un câble de <strong>charge</strong>, sans les fils des données. Changez de câble, choisissez le port de la carte, puis téléversez.</>,
      tache: { type: 'action', ok, consigne: ok ? '✓ Réparé.' : 'Changez le câble, choisissez le port de la carte, puis téléversez.', attente: ok ? null : 'Téléversement réussi.' } },
    { id: 'clone', titre: 'Panne 3 : un clone sans pilote',
      texte: <>Cette carte est un <strong>clone</strong> : une carte compatible, moins chère, avec une autre puce USB (la <strong>CH340</strong>). Elle s’allume, mais le câble est bon et aucun port n’apparaît. Regardez le <strong>Gestionnaire de périphériques</strong> de Windows : « USB Serial » est marqué d’un point d’exclamation. Il manque le <strong>pilote</strong>, le petit logiciel qui explique à l’ordinateur comment parler à cette puce. Installez-le, choisissez le nouveau port, puis téléversez.</>,
      tache: { type: 'action', ok, consigne: ok ? '✓ Réparé.' : 'Installez le pilote, choisissez le nouveau port, puis téléversez.', attente: ok ? null : 'Téléversement réussi.' } },
    { id: 'mport', titre: 'Panne 4 : un mauvais port',
      retenirTitre: 'Pas de port : câble ou pilote',
      retenir: <><SvgPasDePort/><ul style={ULS}>
        <li>LED ON allumée mais <strong>aucun port nouveau</strong> : câble de charge, ou pilote absent.</li>
        <li>Pour les départager : <strong>autre câble</strong>, puis Gestionnaire de périphériques.</li></ul></>,
      texte: <>Cette fois, un port est choisi, mais <strong>pas le bon</strong> : COM4 est le port d’un autre appareil de l’ordinateur. Touchez <strong>Téléverser</strong> et lisez : le logiciel envoie son fichier, mais personne ne répond comme une carte Arduino (« not in sync » : pas synchronisé). Retrouvez le port de la carte comme à l’étape 4, puis téléversez de nouveau.</>,
      tache: { type: 'action', ok, consigne: ok ? '✓ Réparé.' : 'Trouvez le port de la carte, choisissez-le, puis téléversez.', attente: ok ? null : 'Téléversement réussi.' } },
    { id: 'mcarte', titre: 'Panne 5 : une mauvaise carte choisie',
      texte: <>Dernière panne. Le logiciel prépare le programme pour la carte qu’on lui a indiquée. Ici, on a indiqué « Arduino Mega or Mega 2560 », mais la carte branchée est une Uno. Téléversez : la compilation réussit, mais l’envoi échoue (« timeout » : la carte n’a pas répondu à temps). Choisissez la bonne carte, puis téléversez de nouveau.</>,
      tache: { type: 'action', ok, consigne: ok ? '✓ Réparé.' : 'Choisissez la carte branchée, puis téléversez.', attente: ok ? null : 'Téléversement réussi.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Lire le message d’erreur',
      retenir: <><SvgLireErreur/><ul style={ULS}>
        <li>Chaque panne laisse une <strong>trace</strong> : port absent, « Access is denied », « not in sync », « timeout ».</li>
        <li>On vérifie dans l’ordre : <strong>câble, port, carte, autre programme</strong>.</li></ul></>,
      texte: <>Vous savez brancher la carte, choisir la carte et le port, téléverser un programme, lire les messages du logiciel et reconnaître les cinq pannes les plus fréquentes. En exploration, essayez toutes les combinaisons ; en défi, trouvez la panne. Simulation suivante de la série « Apprendre Arduino sans carte » : <strong>lire et modifier le programme</strong>, avec le bouton ci-dessous.</>,
      tache: null },
  ];

  const ETAPES2 = [
    { id: 'prof0', titre: 'Avant la séance : préparer les postes',
      texte: <><ul style={ULS}>
        <li>Installez le <strong>logiciel Arduino</strong> sur chaque poste et <strong>testez une carte</strong> de bout en bout (brancher, choisir carte et port, téléverser Blink) sur un poste de chaque type.</li>
        <li>Si vous avez des <strong>clones</strong> (puce CH340), installez leur pilote sur les postes : il faut souvent les droits d’administrateur, donc demandez au service informatique <strong>avant</strong> la séance.</li>
        <li>Repérez vos câbles : <strong>un point de couleur</strong> sur ceux dont vous avez vérifié qu’ils transmettent des données. Un câble de charge ne se distingue pas à l’œil.</li>
        <li>Fermez les pages web et logiciels qui se connectent aux cartes (autre moniteur série, page « Expériences connectées ») avant de téléverser.</li></ul></>,
      tache: null },
    { id: 'prof1', titre: 'La routine en cinq questions',
      texte: <><div>Quand un élève appelle, posez toujours les mêmes questions, <strong>dans cet ordre</strong> :</div><ol style={ULS}>
        <li>La LED <strong>ON</strong> de la carte est-elle allumée ? (sinon : câble, prise USB)</li>
        <li>Le <strong>port de la carte</strong> apparaît-il dans Outils › Port ? Pour le trouver, on débranche : le port qui disparaît est le sien. (sinon : câble de charge, ou pilote d’un clone)</li>
        <li>La <strong>carte choisie</strong> est-elle celle qui est branchée ? (« timeout » au téléversement)</li>
        <li>Le <strong>port choisi</strong> est-il celui de la carte ? (« not in sync »)</li>
        <li>Un <strong>autre programme</strong> garde-t-il le port ? (« Access is denied » : fermer l’autre fenêtre)</li></ol></>,
      tache: null },
    { id: 'prof2', titre: 'Les cinq pannes à reconnaître',
      texte: <>Mettez-vous à la place de l’élève qui vous appelle. Voici les <strong>cinq pannes</strong> de la simulation, l’une après l’autre. Pour chacune : observez, essayez le logiciel (téléverser, débrancher, Gestionnaire de périphériques), puis <strong>touchez l’élément fautif</strong>. Vos élèves peuvent s’entraîner de la même façon dans le défi.</>,
      tache: { type: 'action', ok: nbTrouvees >= PANNES_PROF.length, consigne: nbTrouvees >= PANNES_PROF.length ? '✓ Les cinq pannes sont trouvées.' : `Trouvez les cinq pannes (${nbTrouvees} sur 5).`, attente: nbTrouvees >= PANNES_PROF.length ? null : 'Touchez l’élément fautif.' } },
    { id: 'prof3', titre: 'Les habitudes qui évitent les pannes',
      texte: <><ul style={ULS}>
        <li>Le <strong>numéro du port</strong> (COM3, COM5…) peut changer quand on change de prise USB : on le re-choisit à chaque changement de poste.</li>
        <li>Le logiciel Arduino libère <strong>son propre</strong> moniteur série pendant un téléversement ; un moniteur ou une page <strong>extérieurs</strong>, non.</li>
        <li>Sous Linux, un message « permission denied » sur le port signifie souvent que l’utilisateur n’a pas le droit d’ouvrir les ports série (il faut l’ajouter au groupe prévu : demandez à l’administrateur).</li>
        <li>Une carte qui a déjà son programme garde son comportement : une LED qui clignote ne prouve donc pas que le dernier téléversement a réussi.</li></ul></>,
      tache: { type: 'qcm', q: 'Un élève dit : « Ça marchait hier, aujourd’hui j’ai “Access is denied” ». Que regarder en premier ?', ordreFixe: true, bonne: 1,
        options: ['Si le câble est un câble de charge, car il est peut-être abîmé ou mal enfoncé dans la prise', 'Les autres fenêtres : un moniteur série ou une page connectée garde le port', 'Si la carte choisie est bien Uno, car le menu a peut-être changé', 'Si le pilote de la puce USB est encore installé sur l’ordinateur'],
        expl: '« Access is denied » veut dire que le port existe (la carte est donc vue, le câble et le pilote sont bons) mais qu’un autre programme le garde. On cherche cette fenêtre, on la ferme, puis on téléverse de nouveau.',
        indice: 'Le message dit que le port est refusé, pas qu’il est absent : la carte est-elle vue ?' } },
    { id: 'prof4', titre: 'La suite',
      texte: <>La série « Apprendre Arduino sans carte » continue avec : <strong>lire et modifier le programme</strong> (setup, loop, moniteur et traceur série), avec le bouton ci-dessous, puis <strong>piloter la carte depuis l’ordinateur</strong>, jusqu’au passage au vrai matériel avec la page « Expériences connectées » de la Paillasse.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1);
  const fin = parc === 1
    ? <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => setMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => setMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défi</button>
      <BoutonSuiteArduino vers={465} libelle="Suite : lire et modifier le programme"/></span>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <BoutonSuiteArduino vers={465} libelle="Suite : lire et modifier le programme"/>
      <button onClick={() => setParc(1)} style={styleBouton(true, ORANGE_GUIDE)}>Revenir au parcours des élèves</button></span>;

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Ordinateur</strong> : sous Windows, où les ports série s’appellent COM3, COM4… (sous macOS et Linux, ils ont d’autres noms, par exemple /dev/ttyACM0). Un port COM4, celui d’un autre appareil (liaison Bluetooth), existe toujours : ce n’est jamais la carte.</li>
      <li><strong>Câbles</strong> : un câble de charge n’a que les fils du courant ; à l’œil, rien ne le distingue d’un câble de données.</li>
      <li><strong>Clone</strong> : carte compatible dont la puce USB est une CH340. Sans son pilote, l’ordinateur ne crée pas de port ; selon l’ordinateur, le pilote peut déjà être présent (ici, il manque ou il est installé, au choix du scénario). Une carte d’origine est nommée entre parenthèses dans la liste des ports (« COM3 (Arduino Uno) ») ; un clone ne l’est pas.</li>
      <li><strong>Ports</strong> : un seul programme à la fois peut ouvrir un port. Le logiciel Arduino libère son propre moniteur série pendant un téléversement ; une autre fenêtre (page web, second moniteur) bloque le téléversement.</li>
      <li><strong>Messages</strong> : les lignes en anglais sont celles que le logiciel d’envoi (avrdude) affiche pour ce type de panne ; leur nombre exact et certains détails varient selon les versions, et les lignes répétées sont abrégées par « (…) ». « Compilation terminée » et « Téléversement terminé » sont écrits ici en français. Les durées sont raccourcies, et les lignes d’occupation de mémoire que le vrai logiciel affiche ne sont pas reproduites.</li>
      <li><strong>Cartes proposées</strong> : trois seulement (Uno, Uno WiFi Rev2, Mega 2560) ; la vraie liste en compte beaucoup plus. Choisir la Mega ou la Uno WiFi Rev2 pour une Uno fait échouer l’envoi.</li>
      <li><strong>Programmes</strong> : Blink fait clignoter la LED L (broche 13), une seconde allumée, une seconde éteinte. « Clignote et mesure » est celui du montage de la simulation précédente. Le programme est conservé dans la mémoire de la carte, même sans courant. Interface simplifiée, inspirée du logiciel Arduino, sans copie de son dessin.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Choisissez un câble de charge : quels ports voyez-vous ? Que change le pilote ?</li>
        <li>Choisissez un clone sans pilote : que voit le Gestionnaire de périphériques ?</li>
        <li>Téléversez Blink, puis « Clignote et mesure » : que devient la LED L ? Que montre le moniteur série ?</li>
        <li>Laissez une page connectée à la carte, puis téléversez : que dit le message ? Comment le réparer ?</li>
        <li>Téléversez avec la carte Mega, puis avec la carte Uno WiFi Rev2 : les messages sont-ils les mêmes ?</li>
      </ul>
      <LienArduino texte="Avec une vraie carte, la page « Expériences connectées » se connecte à la carte par le même port : ne la laissez pas ouverte pendant un téléversement."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>LED ON allumée : la carte reçoit du courant ; pour être vue, il faut un câble de données (et le pilote pour un clone).</li>
        <li>Outils › Carte : le modèle branché. Outils › Port : celui qui disparaît quand on débranche.</li>
        <li>Téléverser copie le programme dans la mémoire de la carte, qui le garde sans courant.</li>
        <li>« Access is denied » : port pris. « not in sync » : mauvais port. « timeout » : mauvaise carte. Pas de port : câble ou pilote.</li>
      </ul>
    </Section>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ab-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ab-l1.cote { grid-template-columns: minmax(270px, 0.7fr) minmax(0, 1.9fr); }
        @media (max-width: 900px) { .ab-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .ab-ex { display: grid; gap: 10px; max-width: 1100px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 960px) { .ab-ex { grid-template-columns: minmax(0, 1.7fr) minmax(260px, 0.8fr); } }
        @media (max-width: 700px) { [data-scene-haut]:has(.ab-poste) { max-height: 56vh; } }
      `}</style>
      <LigneSerieArduino courant={463}/>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Apprendre Arduino (2) : brancher et téléverser</h2>
        <BoutonsModes mode={mode} setMode={setMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Sans carte et sans risque : brancher une carte <strong>Arduino Uno</strong>, choisir la carte et le port dans le logiciel, <strong>téléverser</strong> un programme, lire les messages, et reconnaître les pannes classiques. Pour les élèves et pour les professeurs qui débutent.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Brancher et téléverser'], [2, '2. Pour l’enseignant']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {enGuide && <div className="ab-l1 cote">
        <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
        <div>
          <Poste key={`${parc}-${idx}`} S={S} g={g} etroit={etroit} cfg={scene.cfg} sous={scene.sous || null} montageFull={!!scene.full}/>
          {idx >= ETAPES.length - 1 && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enDefi && <><Defi etroit={etroit} noter={noterS} suivi={suiviS}/>{panneauHypo}</>}
      {enExplore && <div>
        <Exploration etroit={etroit}/>
        <div style={{ maxWidth: 1100, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
    </div>
  );
}
