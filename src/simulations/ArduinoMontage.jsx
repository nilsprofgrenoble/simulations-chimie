import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useRef, useMemo, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./arduinoAtelierModele";
import { AtelierScene, Ordinateur } from "./ArduinoAtelier";
import { useTemps } from "./useTempsArduino";
const nomR = M.nomR;
import { SvgBrochesCarte, SvgPlaqueCarte, SvgLedCarte, SvgPontCarte, SvgCourtCarte } from "./ArduinoSchemas";
import { useEtroit } from "./exploAnim";
import { LienArduino } from "./LienArduino";

// ====================================================
// SIM 462 — « Arduino sans peur (A) : le montage » (première STL, SPCL, chaîne de mesure ; aussi pour les professeurs débutants).
//  Première simulation de la série « Arduino sans peur » (A le montage, B brancher et téléverser, C lire et modifier le programme,
//  D piloter la carte depuis l'ordinateur). Atelier commun : arduinoAtelierModele.js (modèle électrique) et ArduinoAtelier.jsx (dessin).
//  Parcours 1 « Le montage » : broches de la carte (entrées analogiques, broches numériques, alimentation), plaque d'essai (colonnes,
//  rails, coupure), LED + résistance sur une sortie numérique, sens de la LED, thermistance en pont diviseur sur A0, valeur affichée
//  par l'ordinateur, panne classique du court-circuit 5V–GND (fusible, carte qui disparaît de l'ordinateur).
//  Parcours 2 « Pour l'enseignant » : matériel, ce que je dirai aux élèves, pannes fréquentes, protéger la carte.
//  Capacités (jamais affichées ; BO 1STL SPCL, « Chaîne de mesure ») : « Concevoir et réaliser un conditionneur à partir d'un pont
//  diviseur de tension pour un capteur résistif » ; « Identifier les grandeurs d'entrée et de sortie du capteur et du conditionneur » ;
//  « Différencier un signal analogique d'un signal numérique » ; « Utiliser un microcontrôleur pour afficher la valeur de la mesure ».
// ====================================================
const SIM_ID = 462, CLE_P1 = 'ard1-guide-p1', CLE_P2 = 'ard1-guide-p2';
declarerDefis(SIM_ID, [['panne', 'Trouver la panne du montage']]);
const BLEU = '#0369a1', NB = '\u00a0';
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const C = M.COMP;
const sans = (liste, ...ids) => liste.filter(c => !ids.includes(c.id));
const avecFil = (liste, fil) => (fil ? [...liste, fil] : liste);
const evalHaut = m => M.evaluer(m, { T: 20, sorties: { D8: 1 } });
// les quatre pannes les plus fréquentes en séance (parcours enseignant)
const PANNES_PROF = ['resColonne', 'ledInversee', 'a0Bas', 'gndBas'];
function nomElement(montage, id) {
  const c = montage.find(x => x.id === id); if (!c) return 'cet élément';
  if (c.type === 'fil') return `le fil ${c.couleur}`;
  if (c.type === 'led') return 'la LED'; if (c.type === 'ctn') return 'la thermistance';
  return `la résistance de ${M.nomR(c.R)}`;
}
// état de la LED pour l'affichage : on regarde la LED quand la broche 8 est à 5 V (le programme la fait clignoter)
function etatLed(montage, ev, led) {
  if (!led) return 'absente';
  if (!ev.alimentee) return 'éteinte';
  const h = evalHaut(montage).leds.find(l => l.id === led.id);
  if (h && h.etat === 'trop') return 'trop de courant !';
  return h && h.etat === 'allumee' ? 'clignote' : 'éteinte';
}

// ---------- température de la thermistance (doigts) ----------
const T_PIECE = 20, T_DOIGTS = 32;
function tempCtn(ch, maintenant = performance.now()) {
  if (!ch) return T_PIECE;
  const dt = Math.max(0, (maintenant - ch.t0) / 1000);
  if (ch.mode === 'chauffe') return ch.T0 + (T_DOIGTS - ch.T0) * (1 - Math.exp(-dt / 3));
  return T_PIECE + (ch.T0 - T_PIECE) * Math.exp(-dt / 6);
}
const basculerChauffe = ch => {
  const T0 = tempCtn(ch);
  return ch && ch.mode === 'chauffe' ? { mode: 'refroidit', t0: performance.now(), T0 } : { mode: 'chauffe', t0: performance.now(), T0 };
};

// ---------- banc : scène + écran de l'ordinateur + état, avec sa propre horloge ----------
function Banc({ montage, etroit, plaque = true, ordi = false, infos = [], hautes, cibles, depart, onTrou, onComposant, prioriteComposants, chauffe, aria, cachees, selection = null, sousScene = null, entreDeux = null }) {
  const t = useTemps(true);
  const T = tempCtn(chauffe);
  const ev = M.evaluer(montage, { T, t });
  const led = ev.leds.find(l => l.id === 'led') || ev.leds[0];
  const lec = ev.lectures.A0;
  const N = !lec ? null : lec.flottant ? M.lectureFlottante(t) : lec.N;
  const puces = {
    carte: ['Carte', ev.alimentee ? 'allumée (LED ON)' : 'éteinte', ev.alimentee ? '#15803d' : '#dc2626'],
    led: ['LED de la plaque', etatLed(montage, ev, led), led && led.etat === 'trop' ? '#dc2626' : '#b91c1c'],
    temp: ['Thermistance', `${String(Math.round(T * 10) / 10).replace('.', ',')}${NB}°C`, '#c2410c'],
    a0: ['Nombre N lu sur A0', !ev.alimentee ? '—' : N == null ? '?' : lec.flottant ? `${N} (flotte)` : String(N), '#1d4ed8'],
  };
  const ariaTxt = `${aria || 'Carte Arduino Uno et plaque d’essai.'} Carte ${ev.alimentee ? 'allumée' : 'éteinte'}.${led ? ` LED ${led.etat === 'eteinte' ? 'éteinte à cet instant' : 'allumée'}.` : ''}`;
  return (
    <div className="am-banc" style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <AtelierScene montage={montage} ev={ev} t={t} etroit={etroit} hautes={hautes} cibles={cibles} depart={depart} onTrou={onTrou} onComposant={onComposant}
          prioriteComposants={prioriteComposants} chauffe={!!chauffe && chauffe.mode === 'chauffe'} aria={ariaTxt} cachees={cachees} plaque={plaque} selection={selection}/>
        {sousScene}
        {infos.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 2px 0' }}>
          {infos.map(k => puces[k]).filter(Boolean).map(([n, v, c]) => (
            <div key={n} style={{ ...styleBoite, padding: '4px 10px', flex: '1 1 120px' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: KIT.txt2 }}>{n}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: c }}>{v}</div>
            </div>))}
        </div>}
        {ev.alertes.length > 0 && <div role="status" style={{ margin: '6px 2px 0', padding: '6px 10px', borderRadius: 8, background: '#fef2f2', border: '1.5px solid #fca5a5', color: '#991b1b', fontSize: 14, lineHeight: 1.5 }}>
          {ev.alertes.map(a => <div key={a.msg}>⚠ {a.msg}</div>)}
        </div>}
      </div>
      {entreDeux}
      {ordi && <Ordinateur ev={ev} t={t} lireAvant={dtMs => { const l = M.evaluer(montage, { T: tempCtn(chauffe, performance.now() - dtMs), t: t - dtMs }).lectures.A0; return !l ? null : l.flottant ? M.lectureFlottante(t - dtMs) : l.N; }}/>}
    </div>);
}

// ---------- exploration libre ----------
const OUTILS = [
  ['voir', 'Voir les liaisons'], ['fil', 'Fil'], ['led', 'LED'], ['r220', 'Résistance 220 Ω'], ['r10k', 'Résistance 10 kΩ'], ['ctn', 'Thermistance'], ['retirer', 'Retirer'],
];
const COULEURS = ['jaune', 'vert', 'bleu', 'orange', 'violet', 'rouge', 'noir'];
const SPAN = { led: 1, r220: 2, r10k: 2, ctn: 2 };
function placer(type, pos, montage) {
  const p = M.lirePos(pos);
  if (!p || p.type !== 'trou') return null;
  const s = SPAN[type];
  const col2 = p.col + s <= M.NCOL ? p.col + s : p.col - s;
  const b = `${p.rang}${col2}`;
  const n = montage.filter(c => c.type === (type === 'led' ? 'led' : type === 'ctn' ? 'ctn' : 'res')).length;
  const id = `${type}-${Date.now().toString(36)}-${n}`;
  if (type === 'led') return { id, type: 'led', a: pos, b };
  if (type === 'ctn') return { id, type: 'ctn', a: pos, b };
  return { id, type: 'res', a: pos, b, R: type === 'r220' ? 220 : 10000 };
}
function Exploration({ etroit }) {
  const [montage, setMontage] = useState(M.MONTAGE_COMPLET);
  const [outil, setOutil] = useState('voir');
  const [depart, setDepart] = useState(null);
  const [vu, setVu] = useState(null);
  const [sel, setSel] = useState(null);
  const [chauffe, setChauffe] = useState(null);
  const [msg, setMsg] = useState('Touchez un trou de la plaque ou une broche : tout ce qui lui est relié s’éclaire.');
  const [clavier, setClavier] = useState({ a: 'P:D8', b: 'a1' });
  const [clavOuv, setClavOuv] = useState(false);
  const nCoul = useRef(0);
  const ajouterFil = (a, b) => {
    if (a === b) return;
    const couleur = M.bandeDe(a) === 'GND' || M.bandeDe(b) === 'GND' ? 'noir' : M.bandeDe(a) === '5V' || M.bandeDe(b) === '5V' ? 'rouge' : COULEURS[nCoul.current++ % 5];
    setMontage(m => [...m, { id: `fil-${Date.now().toString(36)}-${m.length}`, type: 'fil', a, b, couleur }]);
    setMsg(`Fil planté de ${M.nomPos(a)} à ${M.nomPos(b)}.`);
  };
  const onTrou = pos => {
    if (outil === 'voir') { setVu(pos); setMsg(`${M.nomPos(pos)[0].toUpperCase()}${M.nomPos(pos).slice(1)} : les positions reliées par la plaque ou par des fils s’éclairent.`); return; }
    if (outil === 'fil') {
      if (!depart) { setDepart(pos); setMsg(`Début du fil : ${M.nomPos(pos)}. Touchez maintenant l’autre bout.`); return; }
      ajouterFil(depart, pos); setDepart(null); return;
    }
    if (outil in SPAN) {
      const c = placer(outil, pos, montage);
      if (!c) { setMsg('Les composants se plantent dans les trous de la plaque (pas dans les rails ni sur la carte).'); return; }
      setMontage(m => [...m, c]);
      setMsg(`${outil === 'led' ? 'LED' : outil === 'ctn' ? 'Thermistance' : `Résistance de ${nomR(c.R)}`} plantée en ${c.a} et ${c.b}${outil === 'led' ? ' (patte longue, +, à gauche)' : ''}.`);
    }
  };
  const onComposant = id => {
    if (outil === 'retirer') { setMontage(m => m.filter(c => c.id !== id)); setSel(null); setMsg('Élément retiré.'); return; }
    const c = montage.find(x => x.id === id);
    if (c && c.type === 'led') { setSel(id); setMsg('LED choisie : utilisez « Retourner la LED » pour inverser ses pattes.'); }
  };
  // positions reliées à la position touchée (plaque + fils)
  const hautes = useMemo(() => {
    if (!vu) return [];
    const ev0 = M.evaluer(montage, { T: 20 });
    const n = ev0.net(vu), l = [];
    for (const r of [...M.RAILS, ...M.RANGS_HAUT, ...M.RANGS_BAS]) for (let c = 1; c <= M.NCOL; c++) { const p = `${r}${c}`; if (ev0.net(p) === n) l.push(p); }
    for (const b of M.BROCHES_UTILES) if (ev0.net(`P:${b}`) === n) l.push(`P:${b}`);
    return l;
  }, [vu, montage]);
  const toutes = [...M.BROCHES_UTILES].map(b => `P:${b}`).concat([...M.RAILS, ...M.RANGS_HAUT, ...M.RANGS_BAS].flatMap(r => Array.from({ length: M.NCOL }, (_, i) => `${r}${i + 1}`)));
  const ledSel = montage.find(c => c.id === sel && c.type === 'led');
  const panneau = (
      <div className="am-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', alignSelf: 'start' }}>
        <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }} role="status">{msg}</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Outil</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {OUTILS.map(([k, l]) => <button key={k} onClick={() => { setOutil(k); setDepart(null); setVu(null); setSel(null); setMsg(k === 'voir' ? 'Touchez un trou ou une broche.' : k === 'fil' ? 'Touchez le début du fil, puis son autre bout.' : k === 'retirer' ? 'Touchez un composant ou un fil pour le retirer.' : 'Touchez le trou de la patte gauche du composant.'); }}
              aria-pressed={outil === k} style={{ ...stylePetitBouton(outil === k, k === 'retirer' ? '#b91c1c' : '#0f766e'), minHeight: 40 }}>{l}</button>)}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => setChauffe(ch => basculerChauffe(ch))} aria-pressed={!!chauffe && chauffe.mode === 'chauffe'} style={{ ...stylePetitBouton(!!chauffe && chauffe.mode === 'chauffe', '#c2410c'), minHeight: 40 }}>{chauffe && chauffe.mode === 'chauffe' ? 'Lâcher la thermistance' : 'Chauffer la thermistance avec les doigts'}</button>
          {ledSel && <button onClick={() => setMontage(m => m.map(c => (c.id === sel ? { ...c, a: c.b, b: c.a } : c)))} style={{ ...stylePetitBouton(false, '#b91c1c'), minHeight: 40 }}>Retourner la LED</button>}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Montage</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[['Complet', M.MONTAGE_COMPLET], ['LED seule', M.MONTAGE_LED], ['Thermistance seule', M.MONTAGE_PONT], ['Plaque vide', []]].map(([l, m]) => (
              <button key={l} onClick={() => { setMontage(m); setVu(null); setSel(null); setDepart(null); setMsg(`Montage « ${l} ».`); }} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>{l}</button>))}
          </div>
        </div>
        <Section titre="Brancher un fil au clavier" ouvert={clavOuv} onBascule={() => setClavOuv(o => !o)}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'end' }}>
            {['a', 'b'].map(k => <label key={k} style={{ fontSize: 13.5, display: 'grid', gap: 2 }}>{k === 'a' ? 'De' : 'À'}
              <select value={clavier[k]} onChange={e => setClavier(c => ({ ...c, [k]: e.target.value }))} style={{ minHeight: 42, fontSize: 15 }}>
                {toutes.map(p => <option key={p} value={p}>{M.estBroche(p) ? `broche ${M.etiquetteBroche(M.brocheDe(p))}` : p}</option>)}
              </select></label>)}
            <button onClick={() => ajouterFil(clavier.a, clavier.b)} style={{ ...styleBouton(true, '#0f766e'), minHeight: 42 }}>Planter le fil</button>
          </div>
        </Section>
      </div>);
  return (
    <div className="am-ex">
      <div className="am-a">
        <Banc montage={montage} etroit={etroit} ordi infos={['carte', 'led', 'temp', 'a0']} hautes={hautes} depart={depart} onTrou={onTrou} onComposant={onComposant}
          prioriteComposants={outil === 'retirer'} chauffe={chauffe} aria="Atelier libre : carte Arduino Uno, plaque d’essai et composants."
          selection={sel} entreDeux={etroit ? panneau : null}/>
      </div>
      {!etroit && panneau}
    </div>);
}

// ---------- défi « trouve la panne » ----------
function Defi({ etroit, noter, suivi }) {
  const [d, setD] = useState(() => ({ panne: M.tiragePanne(), choix: null, verifie: false, corr: false, repare: false }));
  const p = M.PANNES.find(x => x.id === d.panne);
  const montage = d.repare ? M.MONTAGE_COMPLET : M.montagePanne(d.panne);
  const nouveau = () => setD(x => ({ panne: M.tiragePanne(Math.random, x.panne), choix: null, verifie: false, corr: false, repare: false }));
  const nom = id => { const c = montage.find(x => x.id === id); if (!c) return '?'; if (c.type === 'fil') return `le fil ${c.couleur} (${M.nomPos(c.a)} → ${M.nomPos(c.b)})`; if (c.type === 'led') return 'la LED'; if (c.type === 'ctn') return 'la thermistance'; return `la résistance de ${nomR(c.R)}`; };
  const verifier = () => { const ok = d.choix === p.fautif; setD(x => ({ ...x, verifie: true, ok })); noter(ok); };
  return (
    <div className="am-l1 cote">
      <div style={styleBoite}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : trouvez la panne</div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>Ce montage devrait faire clignoter la LED (broche 8) et envoyer à l’ordinateur la mesure de la thermistance (A0). <strong>Une seule erreur</strong> s’est glissée. Regardez la carte, la LED et l’écran, cherchez l’erreur, puis <strong>touchez l’élément fautif</strong> (fil ou composant) et vérifiez.</div>
        <div style={{ margin: '8px 0', fontSize: 14.5 }}>Élément choisi : <strong>{d.choix ? nom(d.choix) : 'aucun'}</strong></div>
        <IndiceDefi>Suivez le chemin du courant : de la broche 8 à la LED puis à GND, et de 5V à A0 puis à GND. Dans chaque colonne de la plaque, les 5 trous sont reliés ; la coupure centrale sépare le haut et le bas ; une LED a un sens.</IndiceDefi>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          <button onClick={verifier} disabled={!d.choix || d.repare} style={styleBouton(true, '#15803d')}>Vérifier</button>
          <button onClick={nouveau} style={styleBouton(false)}><Pic n="refresh"/>Nouveau montage</button>
          {d.verifie && !d.ok && <button onClick={() => setD(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{d.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
          {d.verifie && (d.ok || d.corr) && <button onClick={() => setD(x => ({ ...x, repare: !x.repare }))} style={styleBouton(false, '#0f766e')}>{d.repare ? 'Revoir la panne' : 'Réparer le montage'}</button>}
        </div>
        {d.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: d.ok ? '#15803d' : '#dc2626' }}>
          {d.ok ? `✓ Bien vu : c’est ${nom(p.fautif)}. ${p.expl}` : `✗ Ce n’est pas ${nom(d.choix)} : cet élément est bien placé. Regardez ce qui ne marche pas (carte, LED ou nombre N), puis suivez le chemin du courant de ce côté-là.`}
        </div>}
        {d.verifie && !d.ok && d.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
          L’élément fautif est <strong>{nom(p.fautif)}</strong>. {p.expl}</div>}
        <SuiviDefi cle={`${SIM_ID}:defi.panne`} etat={suivi}/>
      </div>
      <Banc montage={montage} etroit={etroit} ordi infos={['carte', 'led', 'a0']} cibles={d.choix ? [d.choix] : []} onComposant={id => !d.repare && setD(x => ({ ...x, choix: id, verifie: false, corr: false }))} prioriteComposants
        aria="Montage à dépanner : carte Arduino, LED et thermistance."/>
    </div>);
}

// fin du parcours « Pour l'enseignant » : donner la simulation aux élèves (lien + QR code) ou passer à la suivante de la série
function FinEnseignant() {
  const [ouvert, setOuvert] = useState(false);
  const [svg, setSvg] = useState('');
  const [copie, setCopie] = useState(false);
  const base = typeof window === 'undefined' ? '' : window.location.origin + import.meta.env.BASE_URL;
  const lien = `${base}?sim=${SIM_ID}`;
  useEffect(() => {
    if (!ouvert) return undefined;
    let vivant = true;
    import('qrcode-generator').then(m => {
      const q = m.default(0, 'M'); q.addData(lien); q.make();
      if (vivant) setSvg(q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }));
    }).catch(() => { /* sans QR : le lien reste utilisable */ });
    return () => { vivant = false; };
  }, [ouvert, lien]);
  const copier = () => { try { navigator.clipboard.writeText(lien).then(() => setCopie(true)); } catch { /* copie impossible : le lien reste affiché */ } };
  return (
    <span style={{ display: 'grid', gap: 8, width: '100%' }}>
      <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => setOuvert(o => !o)} aria-expanded={ouvert} style={{ ...styleBouton(true, ORANGE_GUIDE), minHeight: 44 }}>Donner cette simulation à mes élèves</button>
        <button onClick={() => { window.location.assign(`${base}?sim=463`); }} style={{ ...styleBouton(true, BLEU), minHeight: 44 }}>Suite : brancher et téléverser</button>
      </span>
      {ouvert && <span style={{ ...styleBoite, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', padding: 10 }}>
        <span role="img" aria-label="QR code du lien de la simulation" style={{ width: 120, height: 120, flex: 'none' }} dangerouslySetInnerHTML={{ __html: svg }} />
        <span style={{ display: 'grid', gap: 6, minWidth: 0, flex: 1, fontSize: 14, lineHeight: 1.5, color: KIT.txt }}>
          <span>Les élèves arrivent directement sur le parcours « Le montage » : lien à copier dans l’ENT, ou QR code à projeter.</span>
          <strong style={{ overflowWrap: 'anywhere' }}>{lien}</strong>
          <button onClick={copier} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40, justifySelf: 'start' }}>{copie ? 'Lien copié' : 'Copier le lien'}</button>
        </span>
      </span>}
    </span>);
}

export function SimulationArduinoMontage() {
  // lien direct vers le parcours enseignant : ?sim=462&parcours=enseignant (page « Pour les enseignants », Expériences connectées)
  const [viaLienProf, setViaLienProf] = useState(() => { try { return new URLSearchParams(window.location.search).get('parcours') === 'enseignant'; } catch { return false; } });
  const [mode, setMode] = useState(() => (viaLienProf ? 'guide' : modeOuverture(CLE_P1)));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi();
  const [parcStocke, setParcStocke] = useEtatPersistant('ard1-parcours-choix', 1);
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

  // ---------- montages et vérifications de chaque étape ----------
  const LED_SANS_D8 = sans(M.MONTAGE_LED, 'fD8');
  const PONT_SANS_A0 = sans(M.MONTAGE_PONT, 'fA0');
  const ETAPES_IDS1 = ['carte', 'entrees', 'plaque', 'colonnes', 'rails', 'ledFil', 'boucle', 'resistance', 'sens', 'pont', 'chauffer', 'court', 'bilan'];
  const idx1 = Math.min(g1.etape, ETAPES_IDS1.length - 1);
  const idE = parc === 1 ? ETAPES_IDS1[idx1] : `prof${Math.min(g2.etape, 4)}`;
  const L = loc.pour === idE ? loc : { pour: idE };
  const majL = f => setLoc(l => ({ ...(l.pour === idE ? l : { pour: idE }), ...f(l.pour === idE ? l : { pour: idE }) }));
  const touches = L.touches || [];
  const filD8 = { ...C.fD8, b: L.finD8 || null };
  const filA0 = { ...C.fA0, b: L.finA0 || null };
  const okD8 = !!L.finD8 && M.bandeDe(L.finD8) === M.bandeDe('b1');
  const okA0 = !!L.finA0 && M.bandeDe(L.finA0) === M.bandeDe('b9');
  const ledInv = !!L.ledInv;
  const avecLed = inv => M.MONTAGE_LED.map(c => (c.id === 'led' && inv ? { ...c, a: c.b, b: c.a } : c));
  const fautCourt = { id: 'fCourt', type: 'fil', a: 'h+12', b: 'e11', couleur: 'orange' };
  const okSens = !!L.retournee && !ledInv;
  const okCourt = !!L.courtRetire;
  const nbTrouvees = Object.keys(L.trouves || {}).length;

  const scene = (() => {
    switch (idE) {
      case 'carte': return { montage: [], plaque: false, cibles: ['P:5V'], onTrou: pos => majL(() => ({ touche5V: pos === 'P:5V' || L.touche5V, dernier: pos })),
        sous: L.dernier ? <div style={{ fontSize: 14, margin: '6px 4px', color: L.dernier === 'P:5V' ? '#15803d' : KIT.txt }}>{L.dernier === 'P:5V' ? '✓ C’est la broche 5V : elle fournit une tension de 5 volts au montage.' : `Vous avez touché ${M.nomPos(L.dernier)}. Cherchez « 5V » en bas, dans le groupe ALIMENTATION.`}</div> : null };
      case 'entrees': return { montage: [], plaque: false, hautes: ['P:A0', 'P:A1', 'P:A2', 'P:A3', 'P:A4', 'P:A5'] };
      case 'plaque': return { montage: [], hautes: L.vu ? M.trousRelies(L.vu) : [], onTrou: pos => { if (M.estBroche(pos)) return; majL(l => ({ vu: pos, touches: [...new Set([...(l.touches || []), M.bandeDe(pos)])] })); },
        sous: <div style={{ fontSize: 14, margin: '6px 4px', color: KIT.txt }}>{L.vu ? `${M.nomPos(L.vu)[0].toUpperCase()}${M.nomPos(L.vu).slice(1)} est relié aux trous éclairés en bleu.` : 'Touchez un trou de la plaque.'} ({Math.min(3, touches.length)} / 3 groupes de trous essayés)</div> };
      case 'colonnes': return { montage: [], hautes: M.trousRelies('c5'), cibles: ['c5'] };
      case 'rails': return { montage: [], hautes: M.trousRelies('h-1') };
      case 'ledFil': return { montage: avecFil(LED_SANS_D8, L.finD8 ? filD8 : null), depart: L.finD8 ? null : 'P:D8', 
        onTrou: pos => { if (M.estBroche(pos)) return; majL(() => ({ finD8: pos })); }, infos: ['carte', 'led'],
        sous: L.finD8 ? <div style={{ fontSize: 14, margin: '6px 4px', color: okD8 ? '#15803d' : '#b45309' }}>{okD8 ? `✓ Fil planté en ${L.finD8} : ce trou est relié à la patte gauche de la résistance (colonne 1). La LED clignote.` : `Fil planté en ${L.finD8} : ce trou n’est pas relié à la résistance (sa patte gauche est en b1). Touchez un autre trou pour déplacer le bout du fil.`}</div> : null };
      case 'boucle': return { montage: M.MONTAGE_LED, infos: ['carte', 'led'], cibles: ['fD8', 'fCath', 'fGND'] };
      case 'resistance': return { montage: L.sansR ? M.montagePanne('sansResistance').filter(c => M.MONTAGE_LED.some(x => x.id === c.id)) : M.MONTAGE_LED, infos: ['carte', 'led'],
        sous: <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 4px' }}><button onClick={() => majL(l => ({ sansR: !l.sansR }))} style={{ ...stylePetitBouton(!!L.sansR, '#b91c1c'), minHeight: 40 }}>{L.sansR ? 'Remettre le fil dans la colonne 1' : 'Essayer : planter le fil jaune en a3 (sans passer par la résistance)'}</button></div> };
      case 'sens': return { montage: avecLed(ledInv), infos: ['carte', 'led'], cibles: ['led'], prioriteComposants: true,
        onComposant: id => { if (id === 'led') majL(l => ({ ledInv: !l.ledInv, retournee: true })); },
        sous: <div style={{ fontSize: 14, margin: '6px 4px', color: KIT.txt }}>{ledInv ? 'LED à l’envers : sa patte longue (+) est du côté de GND. Touchez-la pour la remettre dans le bon sens.' : L.retournee ? '✓ LED remise dans le bon sens : patte longue (+) du côté de la broche 8.' : 'Touchez la LED pour la retourner.'}</div> };
      case 'pont': return { montage: avecFil([...M.MONTAGE_LED, ...PONT_SANS_A0], L.finA0 ? filA0 : null), depart: L.finA0 ? null : 'P:A0', ordi: true, infos: ['carte', 'a0'],
        onTrou: pos => { if (M.estBroche(pos)) return; majL(() => ({ finA0: pos })); },
        sous: L.finA0 ? <div style={{ fontSize: 14, margin: '6px 4px', color: okA0 ? '#15803d' : '#b45309' }}>{okA0 ? `✓ Fil vert planté en ${L.finA0}, dans la colonne 9 : A0 est reliée au point commun de la thermistance et de la résistance. Regardez l’écran de l’ordinateur.` : `Fil planté en ${L.finA0} : ${M.bandeDe(L.finA0) === M.bandeDe('g9') ? 'c’est la colonne 9, mais dans la moitié du bas : la coupure la sépare de la colonne 9 du haut.' : 'ce trou n’est pas dans la colonne 9.'} A0 ne mesure rien d’utile. Touchez un autre trou.`}</div> : null };
      case 'chauffer': return { montage: M.MONTAGE_COMPLET, ordi: true, infos: ['temp', 'a0'], cibles: ['ctn'],
        sous: <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 4px' }}><button onClick={() => majL(l => ({ chauffe: basculerChauffe(l.chauffe) }))} aria-pressed={!!L.chauffe && L.chauffe.mode === 'chauffe'} style={{ ...stylePetitBouton(!!L.chauffe && L.chauffe.mode === 'chauffe', '#c2410c'), minHeight: 40 }}>{L.chauffe && L.chauffe.mode === 'chauffe' ? 'Lâcher la thermistance' : 'Pincer la thermistance entre deux doigts'}</button></div> };
      case 'court': return { montage: okCourt ? M.MONTAGE_COMPLET : [...M.MONTAGE_COMPLET, fautCourt], ordi: true, infos: ['carte', 'led', 'a0'], prioriteComposants: true,
        onComposant: id => { if (id === 'fCourt') majL(() => ({ courtRetire: true })); else majL(() => ({ mauvais: id })); },
        sous: <div style={{ fontSize: 14, margin: '6px 4px', color: okCourt ? '#15803d' : KIT.txt }}>{okCourt ? '✓ Fil retiré : le fusible se réarme, la carte se rallume et revient sur l’ordinateur.' : L.mauvais ? 'Cet élément est à sa place. Suivez les fils à partir du rail + : lequel arrive dans une colonne reliée au rail − ?' : 'Touchez le fil fautif pour le retirer.'}</div> };
      case 'bilan': return { montage: M.MONTAGE_COMPLET, ordi: true, infos: ['carte', 'led', 'a0'] };
      case 'prof0': case 'prof1': return { montage: M.MONTAGE_COMPLET, ordi: true, infos: ['carte', 'led', 'a0'] };
      case 'prof2': {
        const k = Math.min(L.k || 0, PANNES_PROF.length - 1), p = M.PANNES.find(x => x.id === PANNES_PROF[k]), trouve = !!(L.trouves || {})[p.id];
        return { montage: M.montagePanne(p.id), ordi: true, infos: ['carte', 'led', 'a0'], cibles: trouve ? [p.fautif] : [], prioriteComposants: true,
          onComposant: id => { if (trouve) return; if (id === p.fautif) majL(l => ({ trouves: { ...(l.trouves || {}), [p.id]: true }, mauvais: null })); else majL(() => ({ mauvais: id })); },
          sous: <div style={{ margin: '6px 4px', fontSize: 14, lineHeight: 1.55, color: KIT.txt }} role="status">
            <div style={{ fontWeight: 700 }}>Panne {k + 1} sur {PANNES_PROF.length} · trouvées : {nbTrouvees}</div>
            {trouve ? <><div style={{ color: '#15803d', marginTop: 4 }}>✓ C’est bien {nomElement(M.montagePanne(p.id), p.fautif)}. {p.expl}</div>
              {k < PANNES_PROF.length - 1 && <button onClick={() => majL(l => ({ k: (l.k || 0) + 1, mauvais: null }))} style={{ ...styleBouton(true, '#7c2d12'), marginTop: 6 }}>Panne suivante ▶</button>}</>
              : L.mauvais ? <div style={{ color: '#b45309', marginTop: 4 }}>Ce n’est pas {nomElement(M.montagePanne(p.id), L.mauvais)} : cet élément est à sa place. Regardez ce qui ne marche pas (LED, nombre N), puis suivez le chemin du courant de ce côté-là.</div>
              : <div style={{ marginTop: 4 }}>Regardez la carte, la LED et l’écran, puis <strong>touchez l’élément fautif</strong> (fil ou composant).</div>}
          </div> };
      }
      default: return { montage: M.MONTAGE_COMPLET, ordi: true, infos: ['carte', 'a0'] };
    }
  })();

  const ETAPES1 = [
    { id: 'carte', titre: 'La carte et ses broches',
      texte: <>Voici une carte <strong>Arduino Uno</strong>, vue de dessus. Elle se branche à l’ordinateur par la prise <strong>USB</strong> (à gauche), qui l’alimente. Sur ses bords, des <strong>broches</strong> (petits trous noirs) reçoivent des fils ; chacune a un nom écrit sur la carte. <strong>Touchez la broche 5V</strong> : elle est en bas, dans le groupe ALIMENTATION.</>,
      tache: { type: 'action', ok: !!L.touche5V || !!g1.reussies?.[0], consigne: L.touche5V ? '✓ Broche 5V trouvée.' : 'Touchez la broche 5V sur la carte.', attente: L.touche5V ? null : 'Broche 5V, en bas de la carte.' } },
    { id: 'entrees', titre: 'Entrées analogiques ou broches numériques ?',
      texte: <>Pour échanger avec un montage, la carte a deux familles de broches. Les <strong>entrées analogiques A0 à A5</strong> (en bas à droite, éclairées en bleu) mesurent une tension qui peut prendre <strong>toutes les valeurs</strong> entre 0 et 5 V. Les <strong>broches numériques 0 à 13</strong> (en haut) ne connaissent que <strong>deux états</strong> : 0 V ou 5 V. Une thermistance, montée comme on le verra plus loin, donne une tension qui varie <strong>petit à petit</strong> avec la température.</>,
      tache: { type: 'qcm', q: 'Sur quelle broche brancher la tension de la thermistance pour la mesurer ?', ordreFixe: true, bonne: 1,
        options: ['Sur la broche numérique 8, puisqu’elle lit une tension', 'Sur l’entrée analogique A0, qui mesure une tension', 'Sur la broche 5V, qui sert à alimenter le montage', 'Sur la broche GND de la carte, à 0 V'],
        expl: 'La tension de la thermistance varie de façon continue : c’est un signal analogique. Seule une entrée analogique (A0 à A5) la mesure ; une broche numérique ne dirait que « 0 » ou « 1 ». Les broches 5V et GND servent à alimenter le montage, pas à mesurer.',
        indice: 'Une tension qui prend toutes les valeurs entre 0 et 5 V : quelle famille de broches sait la mesurer ?' } },
    { id: 'plaque', titre: 'La plaque d’essai',
      retenirTitre: 'Les broches de la carte',
      retenir: <><SvgBrochesCarte/><ul style={ULS}>
        <li><strong>5V</strong> et <strong>GND</strong> alimentent le montage ; <strong>A0 à A5</strong> mesurent une tension (signal analogique).</li>
        <li>Les broches <strong>0 à 13</strong> sont numériques : deux états seulement, 0 V ou 5 V.</li></ul></>,
      texte: <>La <strong>plaque d’essai</strong> sert à relier des composants <strong>sans soudure</strong> : on plante leurs pattes et des fils dans ses trous. Sous les trous, des lamelles de métal relient certains trous entre eux. <strong>Touchez plusieurs trous</strong> de la plaque (au moins trois endroits différents, dont une rangée longue du haut) : ceux qui sont reliés au trou touché s’éclairent en bleu.</>,
      tache: { type: 'action', ok: touches.length >= 3 && touches.some(k => k.startsWith('R')), consigne: touches.length >= 3 && touches.some(k => k.startsWith('R')) ? '✓ Vous avez vu comment les trous sont reliés.' : 'Touchez au moins trois endroits différents de la plaque, dont une rangée longue (+ ou −).', attente: 'Touchez des trous de la plaque.' } },
    { id: 'colonnes', titre: 'Les colonnes de la plaque',
      texte: <>Le trou <strong>c5</strong> (rangée c, colonne 5) est entouré en orange. Les trous qui lui sont reliés sont éclairés en bleu. Remarquez le sillon au milieu de la plaque, entre les rangées e et f : c’est la <strong>coupure centrale</strong>.</>,
      tache: { type: 'qcm', q: 'Quels trous sont reliés au trou c5 ?', ordreFixe: true, bonne: 2,
        options: ['b5 et d5 seulement : les deux trous juste à côté de c5', 'Toute la rangée c, de c1 jusqu’à c12, d’un bout à l’autre', 'a5, b5, d5 et e5 : la colonne 5, dans la moitié du haut', 'Toute la colonne 5, de a5 à j5, des deux côtés du sillon'],
        expl: 'Dans chaque moitié de la plaque, les cinq trous d’une même colonne sont reliés par une lamelle : a5, b5, c5, d5 et e5. La coupure centrale sépare cette colonne de f5 à j5. Deux colonnes voisines ne sont pas reliées.',
        indice: 'Regardez la bande bleue sur la plaque : dans quel sens va-t-elle, et s’arrête-t-elle au sillon ?' } },
    { id: 'rails', titre: 'Les rails + et −',
      texte: <>En haut et en bas de la plaque, deux rangées longues sont repérées par une ligne <strong style={{ color: '#dc2626' }}>rouge (+)</strong> et une ligne <strong style={{ color: '#2563eb' }}>bleue (−)</strong> : ce sont les <strong>rails</strong>. On y branche souvent 5V (rail +) et GND (rail −), pour les avoir près de chaque composant. Le rail − du haut est éclairé en bleu.</>,
      tache: { type: 'qcm', q: 'Comment sont reliés les trous du rail − du haut ?', ordreFixe: true, bonne: 0,
        options: ['Tous ensemble, sur toute la longueur de la plaque', 'Par colonnes de cinq trous, comme au milieu de la plaque', 'Pas du tout : chaque trou du rail est isolé', 'Avec le rail − du bas, de l’autre côté'],
        expl: 'Un rail est une longue lamelle : tous ses trous sont reliés. Les rails du haut et du bas ne sont pas reliés entre eux : il faut un fil pour les relier si on veut utiliser les deux.',
        indice: 'Regardez la bande bleue : couvre-t-elle une colonne ou toute la rangée ?' } },
    { id: 'ledFil', titre: 'Câbler une LED sur la broche 8',
      retenirTitre: 'La plaque d’essai',
      retenir: <><SvgPlaqueCarte/><ul style={ULS}>
        <li>Les 5 trous d’une <strong>colonne</strong> sont reliés ; la <strong>coupure centrale</strong> sépare le haut et le bas.</li>
        <li>Un <strong>rail</strong> (+ ou −) est relié sur toute sa longueur.</li></ul></>,
      texte: <>Le programme déjà dans la carte allume et éteint la <strong>broche 8</strong> (une broche numérique, en sortie) toutes les demi-secondes. Sur la plaque, une <strong>résistance de 220 Ω</strong> (pattes en b1 et b3) et une <strong>LED</strong> (pattes en c3 et c4) sont déjà plantées, ainsi que deux fils noirs : de la colonne 4 au rail −, et du rail − à GND. Un <strong>fil jaune</strong> part de la broche 8 : <strong>touchez un trou de la plaque</strong> pour y planter son autre bout, de façon à relier la broche 8 à la résistance.</>,
      tache: { type: 'action', ok: okD8, consigne: okD8 ? '✓ La broche 8 est reliée à la résistance : la LED clignote.' : 'Plantez le bout du fil jaune dans un trou relié à la patte gauche de la résistance.', attente: okD8 ? null : 'Colonne de la patte gauche de la résistance.' } },
    { id: 'boucle', titre: 'Le chemin du courant',
      texte: <>La LED clignote. Quand la broche 8 est à 5 V, un courant sort de la broche, passe dans le fil jaune, la résistance, puis la LED. Les éléments du circuit sont entourés en orange.</>,
      tache: { type: 'qcm', q: 'Après la LED, par où le courant revient-il à la carte ?', ordreFixe: true, bonne: 3,
        options: ['Par le fil jaune, qui le ramène vers la broche 8', 'Par la broche 5V, qui est reliée au rail +', 'Il ne revient pas : la LED garde le courant pour briller', 'Par le fil noir, le rail −, puis GND'],
        expl: 'Un courant ne circule que dans une boucle fermée : broche 8, résistance, LED, fil noir vers le rail −, puis fil noir vers GND, la borne 0 V de la carte. Sans le retour à GND, la LED resterait éteinte.',
        indice: 'Un courant circule toujours dans une boucle fermée : suivez les fils noirs à partir de la patte droite de la LED.' } },
    { id: 'resistance', titre: 'Pourquoi une résistance ?',
      texte: <>Essayez le bouton sous le montage : le fil jaune est planté en a3, dans la colonne de la patte + de la LED, et le courant ne passe plus par la résistance. Regardez la LED et le message rouge, puis remettez le fil en place.</>,
      tache: { type: 'qcm', q: 'À quoi sert la résistance de 220 Ω ?', ordreFixe: true, bonne: 1,
        options: ['À faire clignoter la LED à la bonne vitesse, une fois par seconde', 'À limiter le courant dans la LED et la broche', 'À donner sa couleur rouge à la LED', 'À relier la LED à GND à la place du fil noir'],
        expl: 'Avec la résistance, le courant vaut environ 11 mA : la LED brille sans danger. Sans elle, il dépasserait 40 mA, la limite d’une broche de la carte : la LED et la broche risquent d’être abîmées. C’est le programme, pas la résistance, qui fait clignoter la LED.',
        indice: 'Comparez le message rouge sans résistance et l’état normal du montage.' } },
    { id: 'sens', titre: 'Une LED a un sens',
      texte: <>Une LED a une <strong>patte longue (+)</strong> et une <strong>patte courte (−)</strong> ; le bord de son chapeau est aplati du côté −. Sur le dessin, le + rouge repère la patte longue. <strong>Touchez la LED</strong> pour la retourner, regardez ce qui se passe, puis touchez-la de nouveau pour la remettre dans le bon sens.</>,
      tache: { type: 'action', ok: okSens, consigne: okSens ? '✓ Retournée, la LED reste éteinte ; remise dans le bon sens, elle clignote.' : ledInv ? 'La LED est à l’envers : remettez-la dans le bon sens.' : 'Touchez la LED pour la retourner.', attente: okSens ? null : 'Touchez la LED.' } },
    { id: 'pont', titre: 'La thermistance et A0',
      retenirTitre: 'LED et résistance en série',
      retenir: <><SvgLedCarte/><ul style={ULS}>
        <li>Boucle fermée : broche, <strong>résistance</strong>, LED, puis retour à <strong>GND</strong>.</li>
        <li>La résistance limite le courant ; la <strong>patte longue (+)</strong> va du côté de la broche.</li></ul></>,
      texte: <>On ajoute une chaîne de mesure de température. Une <strong>thermistance CTN</strong> (sa résistance diminue quand elle chauffe) est plantée en b7 et b9, une <strong>résistance de 10 kΩ</strong> en c9 et c11. Le fil rouge amène 5V au rail +, puis à la colonne 7 ; la colonne 11 est reliée au rail −. Ce montage est un <strong>pont diviseur de tension</strong> : la tension du point commun (colonne 9) dépend de la température. Le <strong>fil vert</strong> part de A0 : <strong>touchez un trou</strong> pour relier A0 à ce point commun.</>,
      tache: { type: 'action', ok: okA0, consigne: okA0 ? '✓ A0 est reliée au point commun : la carte envoie sa mesure à l’ordinateur.' : 'Plantez le bout du fil vert dans un trou relié au point commun de la thermistance et de la résistance.', attente: okA0 ? null : 'Point commun : colonne 9, moitié du haut.' } },
    { id: 'chauffer', titre: 'La valeur de la mesure sur l’ordinateur',
      texte: <>L’écran de l’ordinateur affiche ce que la carte envoie : <strong>A0 = N</strong>, deux fois par seconde. La carte convertit la tension de A0 (de 0 à 5 V) en un <strong>nombre N</strong> entier, de 0 à 1 023. À 20{NB}°C, N vaut un peu moins de 512. <strong>Pincez la thermistance</strong> entre deux doigts (bouton sous le montage) et regardez N, puis lâchez-la.</>,
      tache: { type: 'qcm', q: 'Quand la thermistance chauffe, que fait le nombre N ?', ordreFixe: true, bonne: 2,
        options: ['Il diminue, car la résistance de la CTN baisse', 'Il ne change pas : la carte mesure seulement une tension', 'Il augmente : la tension de A0 se rapproche de 5 V', 'Il passe brusquement de 0 à 1 023, sans valeur entre les deux'],
        expl: 'La résistance de la CTN diminue quand elle chauffe ; elle est entre 5V et A0, donc A0 se rapproche de 5 V : la tension de A0 augmente, et N avec elle. Grandeur d’entrée : la température ; le capteur la change en résistance, le pont diviseur en tension, la carte en nombre N affiché par l’ordinateur.',
        indice: 'Pincez la thermistance et regardez les dernières lignes de l’écran.' } },
    { id: 'court', titre: 'La panne classique : le court-circuit',
      retenirTitre: 'La thermistance en pont diviseur',
      retenir: <><SvgPontCarte/><ul style={ULS}>
        <li>Le pont diviseur transforme la <strong>résistance</strong> de la CTN en <strong>tension</strong> sur A0.</li>
        <li>La carte convertit cette tension en un nombre <strong>N de 0 à 1 023</strong>, envoyé à l’ordinateur.</li></ul></>,
      texte: <>En rangeant, quelqu’un a planté un <strong>fil orange</strong> par erreur. Regardez la LED <strong>ON</strong> de la carte, la LED de la plaque et l’écran de l’ordinateur : la carte s’est éteinte et l’ordinateur ne la voit plus. Le 5 V et le GND sont reliés par des fils, sans aucun composant entre eux : c’est un <strong>court-circuit</strong>. Le <strong>fusible</strong> de la carte a coupé l’alimentation pour protéger l’ordinateur. <strong>Touchez le fil fautif</strong> pour le retirer.</>,
      tache: { type: 'action', ok: okCourt, consigne: okCourt ? '✓ Court-circuit retiré : tout repart.' : 'Touchez le fil qui relie le 5 V au GND sans passer par un composant.', attente: okCourt ? null : 'Cherchez le fil orange.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Le court-circuit 5V – GND',
      retenir: <><SvgCourtCarte/><ul style={ULS}>
        <li>Un fil entre 5V et GND : le <strong>fusible</strong> coupe, la LED ON s’éteint, l’ordinateur ne voit plus la carte.</li>
        <li>On débranche l’USB, on retire le fil : le fusible se réarme seul.</li></ul></>,
      texte: <>Vous savez repérer les broches d’une carte Uno (alimentation, entrées analogiques, broches numériques), relier des composants sur une plaque d’essai (colonnes, rails, coupure centrale), câbler une LED avec sa résistance dans le bon sens, réaliser un pont diviseur avec une thermistance sur A0 et lire la mesure sur l’ordinateur, et reconnaître un court-circuit. En exploration, câblez librement ; en défi, trouvez la panne d’un montage. Simulation suivante de la série « Arduino sans peur » : <strong>brancher la carte et téléverser un programme</strong>, dans le même chapitre.</>,
      tache: null },
  ];

  const ETAPES2 = [
    { id: 'prof0', titre: 'Avant la séance : le matériel',
      texte: <><div>Pour refaire ce montage en vrai, par poste :</div><ul style={ULS}>
        <li>une carte <strong>Uno</strong> (ou un clone compatible) et un <strong>câble USB qui transmet les données</strong> (certains câbles ne font que charger : la carte s’allume mais l’ordinateur ne la voit pas) ;</li>
        <li>une plaque d’essai et des fils mâle-mâle de plusieurs couleurs (rouge pour 5V, noir pour GND : une habitude qui évite des erreurs) ;</li>
        <li>une LED rouge et une résistance de 220 Ω ; une thermistance CTN de 10 kΩ et une résistance de 10 kΩ.</li></ul>
        <div style={{ marginTop: 6 }}>Testez chaque carte avant la séance : la LED ON s’allume, l’ordinateur voit un port.</div></>,
      tache: null },
    { id: 'prof1', titre: 'Ce que je dirai aux élèves',
      texte: <ul style={ULS}>
        <li>« On <strong>débranche l’USB</strong> avant de câbler ou de modifier le montage, on rebranche à la fin. »</li>
        <li>« Dans la plaque, les <strong>cinq trous d’une colonne</strong> sont reliés ; un composant se plante <strong>à cheval</strong> sur deux colonnes. »</li>
        <li>« <strong>Rouge</strong> pour le 5V, <strong>noir</strong> pour GND, et <strong>jamais</strong> de fil directement de l’un à l’autre. »</li>
        <li>« La <strong>patte longue</strong> de la LED va du côté de la broche ; toujours une <strong>résistance</strong> avec une LED. »</li>
        <li>« Si la LED ON s’éteint : on débranche tout de suite et on cherche le court-circuit. »</li></ul>,
      tache: null },
    { id: 'prof2', titre: 'Les pannes les plus fréquentes en TP',
      texte: <>Mettez-vous à la place de l’élève qui vous appelle : « ça ne marche pas ! ». Voici les <strong>quatre pannes les plus fréquentes en séance</strong>, l’une après l’autre. Pour chacune, regardez ce qui ne marche pas (LED de la plaque, nombre N sur l’écran), suivez le chemin du courant, puis <strong>touchez l’élément fautif</strong> sur le montage. Vos élèves peuvent s’entraîner de la même façon dans le défi « Trouvez la panne » (8 pannes).</>,
      tache: { type: 'action', ok: nbTrouvees >= PANNES_PROF.length, consigne: nbTrouvees >= PANNES_PROF.length ? '✓ Les quatre pannes sont trouvées.' : `Trouvez les quatre pannes (${nbTrouvees} sur 4).`, attente: nbTrouvees >= PANNES_PROF.length ? null : 'Touchez l’élément fautif sur le montage.' } },
    { id: 'prof3', titre: 'Protéger la carte et l’ordinateur',
      texte: <><ul style={ULS}>
        <li>La Uno a un <strong>fusible réarmable</strong> sur l’USB : au-delà de 500 mA (court-circuit), il coupe l’alimentation tant que le défaut est là.</li>
        <li>Une broche de la carte ne doit pas fournir plus de <strong>40 mA</strong> : d’où la résistance avec une LED.</li>
        <li>Les broches <strong>0 et 1</strong> servent à la liaison avec l’ordinateur : on évite d’y brancher des composants, sinon le téléversement peut échouer.</li></ul></>,
      tache: { type: 'qcm', q: 'Un élève signale que la LED ON de sa carte vient de s’éteindre pendant qu’il câblait. Que faire ?', ordreFixe: true, bonne: 0,
        options: ['Débrancher l’USB, chercher et retirer le fil fautif, puis rebrancher', 'Changer tout de suite de carte : celle-ci est grillée', 'Appuyer plusieurs fois sur RESET jusqu’à ce qu’elle se rallume', 'Changer le câble USB et le port de l’ordinateur'],
        expl: 'Une LED ON qui s’éteint pendant le câblage signale presque toujours un court-circuit entre 5V et GND : le fusible a coupé. On débranche, on retire le fil fautif, on rebranche : le fusible se réarme seul après quelques secondes. RESET relance seulement le programme ; il ne supprime pas le court-circuit.',
        indice: 'Que fait le fusible tant que le court-circuit est là ?' } },
    { id: 'prof4', titre: 'La suite',
      texte: <>Suite de la série « Arduino sans peur » : <strong>brancher et téléverser</strong> (carte, port, pilote des clones) est disponible, avec le bouton ci-dessous. À venir : <strong>lire et modifier le programme</strong> (setup, loop, moniteur et traceur série), <strong>piloter la carte depuis l’ordinateur</strong>, jusqu’au passage au vrai matériel avec la page « Expériences connectées » de la Paillasse.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1);
  const changerMode = md => setMode(md);
  const fin = parc === 1
    ? <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défi</button></span>
    : <span style={{ display: 'grid', gap: 8 }}><FinEnseignant/><button onClick={() => setParc(1)} style={styleBouton(false, '#334155')}>Revenir au parcours des élèves</button></span>;

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Carte</strong> : dessin simplifié d’une Uno R3 (ordre et noms des broches comme sur la vraie carte, pas à l’échelle). Alimentation 5 V par l’USB ; fusible réarmable de 500 mA. Une broche numérique en sortie est vue comme une source de 5 V ou 0 V avec une résistance interne de 25 Ω (ordre de grandeur) ; au-delà de 40 mA, la notice de la carte annonce un risque pour la broche.</li>
      <li><strong>Plaque d’essai</strong> : vue partielle de 12 colonnes. Sur certaines grandes plaques, les rails sont coupés au milieu : à vérifier sur le matériel du lycée.</li>
      <li><strong>Composants</strong> : fils sans résistance ; LED rouge modélisée par un seuil de 2,0 V et une résistance de 15 Ω (ordre de grandeur), éteinte en dessous du seuil ou à l’envers ; thermistance CTN de 10 kΩ à 25 °C (coefficient B = 3 950 K, valeur courante des fiches techniques).</li>
      <li><strong>Mesure</strong> : N = partie entière de 1 024 × U / 5, au plus 1 023 (comme analogRead). Une entrée reliée à rien « flotte » : sa valeur change au hasard. La température des doigts est prise égale à 32 °C.</li>
      <li><strong>Ordinateur</strong> : interface simplifiée inspirée du logiciel Arduino, pas une copie ; le port s’appelle COM3 comme souvent sous Windows (le nom change selon l’ordinateur).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Remplacez la résistance de 220 Ω de la LED par une de 10 kΩ : que devient la LED ?</li>
        <li>Échangez la thermistance et la résistance de 10 kΩ : N augmente-t-il encore quand on chauffe ?</li>
        <li>Débranchez le fil vert de A0 : que lit l’ordinateur ?</li>
        <li>Reliez le rail + du haut au rail − du bas : que se passe-t-il, et pourquoi ?</li>
      </ul>
      <LienArduino tp="regulation" texte="Avec une vraie carte, une thermistance et la page « Expériences connectées », vous pouvez tracer la température en direct (TP de régulation de température)."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>5V et GND alimentent ; A0 à A5 mesurent une tension (N de 0 à 1 023) ; les broches 0 à 13 valent 0 V ou 5 V.</li>
        <li>Plaque : colonnes de 5 trous reliés, rails reliés sur la longueur, coupure centrale.</li>
        <li>LED : toujours une résistance en série, patte longue du côté de la broche.</li>
        <li>Pont diviseur (CTN + résistance) : la tension du point commun, lue sur A0, dépend de la température.</li>
        <li>Fil direct 5V – GND : court-circuit, la carte s’éteint.</li>
      </ul>
    </Section>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .am-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .am-l1.cote { grid-template-columns: minmax(270px, 0.7fr) minmax(0, 1.9fr); }
        @media (max-width: 900px) { .am-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .am-ex { display: grid; gap: 10px; max-width: 1100px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 960px) { .am-ex { grid-template-columns: minmax(0, 1.7fr) minmax(260px, 0.8fr); } }
        /* téléphone : l'atelier collé en bas de l'écran garde sa pleine largeur (on y plante des fils) ; on fait défiler dans le cadre */
        @media (max-width: 700px) { [data-scene-haut]:has(.am-banc) { max-height: 56vh; } [data-scene-haut] .am-banc svg { max-height: none !important; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Arduino sans peur (1) : le montage</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Sans carte et sans risque : les broches d’une carte <strong>Arduino Uno</strong>, la <strong>plaque d’essai</strong>, une LED et une thermistance à câbler, et les pannes classiques. Pour les élèves et pour les professeurs qui débutent.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Le montage'], [2, '2. Pour l’enseignant']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {enGuide && <div className="am-l1 cote">
        <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
        <div>
          <Banc key={`${parc}-${idx}`} montage={scene.montage} etroit={etroit} plaque={scene.plaque !== false} ordi={!!scene.ordi} infos={scene.infos || []} hautes={scene.hautes || []} cibles={scene.cibles || []}
            depart={scene.depart || null} onTrou={scene.onTrou} onComposant={scene.onComposant} prioriteComposants={!!scene.prioriteComposants} chauffe={L.chauffe || null}
            aria={`Étape « ${ETAPES[idx].titre} » : carte Arduino Uno${scene.plaque === false ? '' : ' et plaque d’essai'}.`} sousScene={scene.sous || null}/>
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
