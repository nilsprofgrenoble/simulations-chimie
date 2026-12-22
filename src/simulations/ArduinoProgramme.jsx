import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useRef, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./arduinoAtelierModele";
import * as P from "./arduinoProgrammeModele";
import * as G from "./arduinoGuirlandeModele";
import { AtelierScene } from "./ArduinoAtelier";
import { useTemps } from "./useTempsArduino";
import { useEtroit } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";
import { Editeur, CarteMini, Moniteur, Console, BarreLecture } from "./ArduinoProgrammeVues";
import { SvgAnatomie, SvgDelayMs, SvgLiaisonSerie, SvgCommentaire, SvgLireErreur, SvgDeuxErreurs } from "./ArduinoSchemasC";
import { FinEnseignantArduino } from "./FinEnseignantArduino";
import { LienArduino } from "./LienArduino";
import { LigneSerieArduino, ChoixParcoursArduino, BoutonSuiteArduino } from "./SerieArduino";
import { SapinGuirlande, PanneauNoel } from "./ArduinoGuirlande";

// ====================================================
// SIM 465 — « Apprendre Arduino (3) : lire et modifier le programme » (première STL, SPCL, chaîne de mesure ; aussi pour les professeurs débutants).
//  Troisième simulation de la série (A le montage 462, B brancher et téléverser 463, C lire et modifier le programme, D piloter la carte).
//  Modèle : arduinoProgrammeModele.js (lecture du code, compilation, exécution ligne à ligne et en temps réel) ; atelier commun pour le montage.
//  Parcours 1 « Lire et modifier » : lire les lignes, setup()/loop() pas à pas, delay en millisecondes, moniteur série, modifier delay,
//  la broche, mettre en commentaire, ajouter un println, erreurs de compilation (point-virgule, faute de frappe, accolade, « ; » en trop),
//  erreur de logique (delay(1)).
//  Parcours 2 « Pour l'enseignant » : le strict nécessaire, les erreurs à reconnaître (étape interactive), faire modifier sans tout casser,
//  puis (facultatif, saisonnier : AVEC_NOEL) le « Défi de Noël » : allumer une guirlande de trois LED, puis un chenillard (arduinoGuirlandeModele.js, ArduinoGuirlande.jsx).
//  Capacités (jamais affichées ; BO 1STL SPCL, « Chaîne de mesure ») : « Utiliser un microcontrôleur pour afficher la valeur de la mesure » ;
//  « Différencier un signal analogique d'un signal numérique » (digitalWrite : deux états ; analogRead : N de 0 à 1023).
// ====================================================
const SIM_ID = 465, CLE_P1 = 'ard3-guide-p1', CLE_P2 = 'ard3-guide-p2';
declarerDefis(SIM_ID, [['bogue', 'Trouver le bogue']]);
const BLEU = '#0369a1', NB = '\u00a0';
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const DUR_COMPIL = 700, DUR_ENVOI = 2000;         // durées raccourcies par rapport au vrai logiciel
const PAUSE = { lent: 1300, moyen: 700, rapide: 260 };
const DELAIS = [1, 100, 250, 500, 1000, 2000];
// Défi de Noël : étape facultative du parcours enseignant. Pour la retirer après les fêtes : AVEC_NOEL = false (rien d'autre à toucher).
const AVEC_NOEL = true;
if (AVEC_NOEL) declarerDefis(SIM_ID, [['noel', 'Défi de Noël']]);
const IDS2 = ['prof0', 'prof1', 'prof2', ...(AVEC_NOEL ? ['noel'] : []), 'prof3', 'prof4'];
const IDX_NOEL = IDS2.indexOf('noel');
const REF_PROG = P.compiler(P.PROG_REF).prog;
const CARTE_REF = { lignes: P.PROG_REF, prog: REF_PROG, cfg: P.CONFIG0 };
const memeTexte = (a, b) => P.textes(a).join('\n') === P.textes(b).join('\n');
const SEQ_ELEVE = ['frappe-dw', 'accolade-setup', 'pv-entete'];
const SEQ_PROF = ['pv-delay', 'frappe-pinmode', 'accolade-setup', 'sans-pinmode'];
const DIT_PROF = {
  'pv-delay': '« J’ai une erreur à la ligne 12, mais la ligne 12 est juste ! »',
  'frappe-pinmode': '« Il dit “not declared in this scope”, je ne comprends pas. »',
  'accolade-setup': '« Il dit que loop() n’est pas permise ici ! »',
  'sans-pinmode': '« Ça compile, ça téléverse, mais ma LED reste presque éteinte. »',
};

// ---------- un « banc » : programme affiché, programme dans la carte, exécution ----------
const maintenant = () => (typeof performance === 'undefined' ? 0 : performance.now());
function banc({ cfg = P.CONFIG0, lignes = null, carte = CARTE_REF, mode = 'ligne' } = {}) {
  return { cfg, lignesFixes: lignes, carte, m: P.MACHINE0, joue: false, vit: 'moyen', mode, t0: maintenant(), tele: null, signalee: null, choisie: null, vues: {}, k: 0, trouves: {}, mauvais: null, nTele: 0, hist: [] };
}
const lignesDe = S => S.lignesFixes || (S.noel ? G.generer(S.noel.niv, S.noel.cfg) : P.generer(S.cfg));
// banc du défi de Noël : programme de départ du niveau déjà dans la carte ; fait : niveaux déjà réussis
function fraicheNoel(niv, fait = {}) {
  return { ...banc({ carte: { lignes: G.generer(niv), prog: G.compilerNiveau(niv).prog, cfg: null }, mode: 'reel' }), noel: { niv, cfg: G.CFG0[niv], fait } };
}
// gestes communs (parcours, exploration, défi) : f(maj) avec maj(s => s')
const gestes = maj => ({
  pas: () => maj(s => ({ ...s, m: P.pas(s.m, P.etapes(s.carte.prog), () => P.nA0(s.chauffe ? 32 : 20)) })),
  joue: () => maj(s => ({ ...s, joue: !s.joue })),
  reset: () => maj(s => ({ ...s, m: P.MACHINE0, joue: false, t0: maintenant() })),
  vit: v => maj(s => ({ ...s, vit: v })),
  mode: md => maj(s => ({ ...s, mode: md, joue: false, t0: maintenant(), m: P.MACHINE0 })),
  champ: (c, v) => maj(s => (s.noel
    ? { ...s, noel: { ...s.noel, cfg: { ...s.noel.cfg, [c]: v } }, signalee: null }
    : { ...s, cfg: { ...s.cfg, ...(c === 'd1' || c === 'd2' || c === 'broche' || c === 'baud' ? { [c]: v } : {}) }, signalee: null })),
  fixer: o => maj(s => ({ ...s, cfg: { ...s.cfg, ...o }, signalee: null })),
  commenter: cle => maj(s => {
    const k = { pinMode: 'sansPinMode', print: 'comPrint', delay2: 'comDelay2' }[cle];
    return k ? { ...s, cfg: { ...s.cfg, [k]: !s.cfg[k] }, signalee: null } : s;
  }),
  // Vérifier (compiler) ou Téléverser
  lancer: envoyer => maj(s => { const L = lignesDe(s), c = P.compiler(L); return { ...s, tele: { t0: maintenant(), envoyer, c, lignes: L, cfg: s.lignesFixes ? null : s.cfg }, signalee: null }; }),
  finTele: t0 => maj(s => {
    if (!s.tele || s.tele.t0 !== t0 || s.tele.fini) return s;
    const tele = { ...s.tele, fini: true }, c = tele.c;
    if (!c.ok) return { ...s, tele, signalee: c.erreur.ligne - 1 };
    if (!tele.envoyer) return { ...s, tele };
    return { ...s, tele, carte: { lignes: tele.lignes, prog: c.prog, cfg: tele.cfg }, m: P.MACHINE0, joue: false, t0: maintenant(), nTele: s.nTele + 1, hist: [...(s.hist || []), tele.cfg || {}] };
  }),
  choisir: i => maj(s => ({ ...s, choisie: i })),
  chauffer: () => maj(s => ({ ...s, chauffe: !s.chauffe })),
});
// console selon la phase de la compilation et de l'envoi
function consoleDe(tele, now) {
  if (!tele) return { lignes: [], phase: 'repos', enClair: null };
  const dt = now - tele.t0, c = tele.c;
  if (dt < DUR_COMPIL) return { lignes: [{ t: 'Compilation en cours…', k: 'prog' }], phase: 'compile' };
  if (!c.ok) {
    const e = c.erreur, [l0, ...reste] = P.messagesErreur(e);
    return { lignes: [{ t: l0, k: 'err' }, ...reste.map(t => ({ t, k: /note:/.test(t) ? 'note' : 'err' }))], phase: 'fini', erreur: e };
  }
  if (!tele.envoyer) return { lignes: [{ t: 'Compilation terminée : aucune erreur.', k: 'ok' }], phase: 'fini' };
  if (dt < DUR_ENVOI) return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, { t: 'Téléversement en cours…', k: 'prog' }], phase: 'envoi' };
  return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, { t: 'Téléversement terminé', k: 'ok' }], phase: 'fini' };
}
// explication en français du premier message d'erreur
function enClairDe(e) {
  if (!e) return null;
  const n = e.ligne;
  if (/^expected ';' before/.test(e.msg)) return <>En clair : il manque un <strong>point-virgule</strong>. Le compilateur s’en aperçoit en lisant la ligne {n} ; la faute est souvent à la fin de la ligne <strong>juste au-dessus</strong>.</>;
  if (/was not declared in this scope/.test(e.msg)) return <>En clair : la ligne {n} utilise un mot que le compilateur ne connaît pas (« pas déclaré »). Souvent une <strong>faute de frappe</strong> ou une majuscule oubliée.{e.note ? <> La note propose le mot voisin qui existe : {e.note.replace('suggested alternative: ', '')}.</> : null}</>;
  if (/end of input/.test(e.msg)) return <>En clair : le programme se termine alors qu’un bloc est encore ouvert : il manque une <strong>accolade fermante</strong> {'}'}.</>;
  if (/function-definition is not allowed/.test(e.msg)) return <>En clair : la ligne {n} commence une nouvelle fonction alors que la précédente n’est pas fermée : il manque l’<strong>accolade fermante</strong> de la fonction d’avant.</>;
  if (/unqualified-id before '\{'/.test(e.msg)) return <>En clair : une accolade {'{'} arrive seule, à la ligne {n}. Regardez juste avant elle : un <strong>point-virgule en trop</strong> entre ) et {'{'} coupe l’en-tête de la fonction.</>;
  return <>En clair : la ligne {n} ne respecte pas l’écriture du langage.</>;
}
// état affiché (LED, broches, moniteur, ligne surlignée) selon le mode
function etatAffiche(S, now) {
  const lire = () => P.nA0(S.chauffe ? 32 : 20);
  const br = (etat, b) => P.etatBroche(etat, b);
  const eclatDe = e => (e === 'haut' ? 1 : e === 'pullup' ? 0.1 : 0);
  if (S.mode === 'ligne') {
    const d = S.m.derniere, etat = S.m.etat;
    return { etat, ligne: S.m.ligne, sortie: S.m.sortie, tCarte: S.m.t, tx: !!(d && d.envoi), eclat: eclatDe(br(etat, 'D8')),
      attente: d && d.k === 'delay' ? `la carte attend ${d.ms}${NB}ms` : null, ouverte: !!etat.baud, debut: S.m.phase === 'debut' };
  }
  const t = Math.max(0, now - S.t0);
  const r = P.etatAuTemps(S.carte.prog, t, lire);
  const e8 = br(r.etat, 'D8');
  const insLigne = P.texteLigne(S.carte.lignes[r.ligne] || '');
  return { etat: r.etat, ligne: r.ligne, sortie: r.sortie, tCarte: t, tx: now - S.t0 - r.tEnvoi < 140, eclat: r.rapide && e8 !== 'pullup' ? r.dutyD8 : eclatDe(e8),
    attente: /delay\(/.test(insLigne) ? 'la carte attend (delay)' : null, ouverte: !!r.etat.baud, rapide: r.rapide };
}
const pinsDe = etat => ({ D8: P.etatBroche(etat, 'D8'), D7: P.etatBroche(etat, 'D7'), D13: P.etatBroche(etat, 'D13') });
// montage complet de l'atelier (exploration, vue « plaque d'essai »)
function evAtelier(etat, eclat, T) {
  const pins = pinsDe(etat), sorties = {};
  for (const b of ['D7', 'D8', 'D13']) if (pins[b] === 'haut' || pins[b] === 'bas') sorties[b] = pins[b] === 'haut' ? 1 : 0;
  const ev = M.evaluer(M.MONTAGE_COMPLET, { T, programme: { sorties: Object.fromEntries(Object.keys(sorties).map(b => [b, 'bas'])), lit: ['A0'] }, sorties });
  return { ...ev, leds: ev.leds.map(l => (l.id === 'led' ? { ...l, force: eclat } : l)), ledCarte: { ON: true, L: pins.D13 === 'haut' } };
}

// ---------- hook : horloge, lecture automatique, fin de téléversement ----------
function useMoteur(S, g) {
  useTemps(true);
  // eslint-disable-next-line react-hooks/purity -- l'horloge du banc se rafraîchit toutes les 100 ms
  const now = performance.now();
  const con = consoleDe(S.tele, now);
  const fini = !!S.tele && !S.tele.fini && (now - S.tele.t0 >= (S.tele.c.ok && S.tele.envoyer ? DUR_ENVOI : DUR_COMPIL));
  useEffect(() => { if (fini) g.finTele(S.tele.t0); }, [fini, S.tele, g]);
  useEffect(() => {
    if (!S.joue || S.mode !== 'ligne') return undefined;
    const d = S.m.derniere, att = PAUSE[S.vit] * (d && d.k === 'delay' ? 1.6 : 1);
    const id = setTimeout(g.pas, att);
    return () => clearTimeout(id);
  }, [S.joue, S.mode, S.m, S.vit, g]);
  return { now, con };
}

// ---------- le banc complet (éditeur, carte, moniteur, logiciel) ----------
// cfg : { carte, moniteur, lecture: { reel, auto }, tele, verif, champs, commentables, touch, explication, atelier }
function Banc({ S, g, cfg, etroit, sous = null, apresEditeur = null, pulse = null }) {
  const { now, con } = useMoteur(S, g);
  const L = lignesDe(S), A = etatAffiche(S, now);
  const dansCarte = memeTexte(L, S.carte.lignes);
  const enCours = con.phase === 'compile' || con.phase === 'envoi';
  const envoi = con.phase === 'envoi', clign = envoi && Math.floor((now - S.tele.t0) / 120) % 2 === 0;
  const signalee = S.signalee != null && S.tele && S.tele.fini && memeTexte(L, S.tele.lignes) ? S.signalee : null;
  const montrerCourante = cfg.carte && dansCarte && !(S.mode === 'ligne' && A.debut);
  const pins = pinsDe(A.etat);
  if (A.rapide && A.eclat > 0.03 && A.eclat < 0.97 && (pins.D8 === 'haut' || pins.D8 === 'bas')) pins.D8 = 'vite';
  const seul = !cfg.carte && !cfg.moniteur && !cfg.lecture && !sous;
  const editeur = (
    <Editeur lignes={L} etroit={etroit} courante={montrerCourante ? A.ligne : null} signalee={signalee} choisie={S.choisie}
      verdicts={cfg.verdicts || {}} surLigne={cfg.touch || null} champs={cfg.champs || {}} onChamp={g.champ}
      commentables={cfg.commentables || {}} onCommenter={g.commenter} vues={cfg.vues || null} pulse={pulse}/>);
  const logiciel = (cfg.tele || cfg.verif) && (
    <div style={{ display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {cfg.verif !== false && <button onClick={() => g.lancer(false)} disabled={enCours} style={{ ...styleBouton(false, '#0f766e'), minHeight: 44 }}>✓ Vérifier le programme</button>}
        {cfg.tele && <button onClick={() => g.lancer(true)} disabled={enCours} className={pulse === 'tele' ? 'ac-pulse' : undefined} style={{ ...styleBouton(true, '#0f766e'), minHeight: 44 }}>→ Téléverser</button>}
      </div>
      <Console lignes={con.lignes} enClair={con.phase === 'fini' && con.erreur ? enClairDe(con.erreur) : null}/>
    </div>);
  const carte = cfg.carte && (cfg.sapin ? cfg.sapin(A) : cfg.atelier
    ? <AtelierScene montage={M.MONTAGE_COMPLET} ev={evAtelier(A.etat, A.eclat, S.chauffe ? 32 : 20)} t={0} etroit={etroit} chauffe={!!S.chauffe} txrx={{ tx: clign || A.tx, rx: envoi && !clign }}
      aria={`Montage de la simulation 1 sur la plaque d’essai : LED sur la broche 8, thermistance sur A0. LED ${A.eclat > 0.7 ? 'allumée' : A.eclat > 0.03 ? 'faiblement allumée' : 'éteinte'}.`}/>
    : <CarteMini pins={pins} eclat={A.eclat} tx={clign || A.tx} rx={envoi && !clign} etroit={etroit}/>);
  const avis = cfg.carte && !dansCarte && <div className="ac-o-avis" role="status" style={{ fontSize: 13.5, color: '#b45309', fontWeight: 700, margin: '0 2px' }}>Ce programme n’est pas encore dans la carte : la carte exécute encore l’ancien. Téléversez-le.</div>;
  const lecture = cfg.lecture && <div className="ac-o-lect" style={{ ...styleBoite, padding: 8 }}>
    <BarreLecture mode={S.mode} setMode={g.mode} joue={S.joue} onJoue={g.joue} onPas={g.pas} onReset={g.reset} vit={S.vit} setVit={g.vit}
      tCarte={A.tCarte} attente={A.attente} avecReel={cfg.lecture.reel !== false} avecAuto={cfg.lecture.auto !== false} pulse={pulse}/></div>;
  const blocCarte = carte && <div className="ac-o-carte" style={{ ...styleBoite, padding: 6 }}>{carte}
    {!cfg.sapin && A.rapide && A.eclat > 0.03 && A.eclat < 0.97 && <div style={{ fontSize: 13.5, color: '#b45309', margin: '4px 6px 0' }}>La LED change d’état bien trop vite pour l’œil : on la voit allumée en continu.</div>}
    {!cfg.sapin && pins.D8 === 'pullup' && <div style={{ fontSize: 13.5, color: '#a16207', margin: '4px 6px 0' }}>Broche 8 « faible » : elle n’est pas une sortie, la LED ne reçoit presque pas de courant.</div>}
  </div>;
  const moniteur = cfg.moniteur && <div className="ac-o-mon"><Moniteur texte={A.sortie} etroit={etroit} info={S.mode === 'ligne' && !A.ouverte && !A.sortie ? 'La liaison n’est pas encore ouverte : la carte n’a pas lu Serial.begin.' : null}/></div>;
  // quand un encart long suit le code (consignes, choix…), Vérifier / Téléverser passent en haut de la colonne de droite : ils restent visibles sans défiler
  const logiHaut = !!(apresEditeur && logiciel && !seul);
  // ordinateur : code et logiciel à gauche, lecture, carte, moniteur à droite ; téléphone (une colonne) : lecture, carte, code, logiciel, moniteur
  return (
    <div className={seul ? 'ac-banc ac-seul' : 'ac-banc'}>
      <div className="ac-code">
        <div className="ac-o-code">{editeur}</div>
        {apresEditeur && <div className="ac-o-apres">{apresEditeur}</div>}
        {avis}
        {logiciel && !logiHaut && <div className="ac-o-logi">{logiciel}</div>}
      </div>
      <div className="ac-carte">
        {logiHaut && <div className="ac-o-logi">{logiciel}</div>}
        {lecture}{blocCarte}{moniteur}
        {sous && <div className="ac-o-sous">{sous}</div>}
      </div>
    </div>);
}

// ---------- exploration libre ----------
const BOGUES_SYNTAXE = P.BOGUES.filter(b => b.type === 'syntaxe');
const NOMS_BOGUES = { 'pv-high': 'point-virgule oublié (ligne 8)', 'pv-delay': 'point-virgule oublié (ligne 11)', 'pv-fin': 'point-virgule oublié (ligne 13)', 'pv-pinmode': 'point-virgule oublié (ligne 3)',
  'frappe-dw': 'faute de frappe : digitalWrit', 'frappe-pinmode': 'majuscule oubliée : pinmode', 'frappe-output': 'faute de frappe : OUTPOUT', 'accolade-setup': 'accolade de setup() oubliée',
  'accolade-loop': 'accolade de loop() oubliée', 'pv-entete': 'point-virgule en trop : void loop();' };
function Exploration({ etroit }) {
  const [S, setS] = useState(() => ({ ...banc({ mode: 'reel' }), chauffe: false, vueAtelier: false, bogue: '' }));
  const [g] = useState(() => gestes(f => setS(f)));
  const [touche, setTouche] = useState(false);
  const maj = f => { setTouche(true); setS(f); };
  const [gT] = useState(() => ({ ...g, champ: (c, v) => { setTouche(true); g.champ(c, v); }, commenter: k => { setTouche(true); g.commenter(k); }, lancer: e => { setTouche(true); g.lancer(e); } }));
  const sel = { minHeight: 42, fontSize: 15, maxWidth: '100%' };
  const lab = { fontSize: 13.5, fontWeight: 700, color: KIT.txt2, display: 'grid', gap: 2 };
  const bogue = S.bogue;
  const panneau = (
    <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start' }}>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Changez un nombre orange dans le programme, ou mettez une ligne en commentaire (bouton //), puis <strong>téléversez</strong> et regardez la carte.</div>
      <label style={lab}>Message de titre « Mesure de A0 »
        <select value={S.cfg.titre || ''} disabled={!!bogue} onChange={e => maj(s => ({ ...s, cfg: { ...s.cfg, titre: e.target.value || null } }))} style={sel}>
          <option value="">pas de titre</option><option value="setup">dans setup()</option><option value="loop">dans loop()</option></select></label>
      <label style={lab}>Envoi de la valeur de A0
        <select value={S.cfg.ln ? 'ln' : 'print'} disabled={!!bogue} onChange={e => maj(s => ({ ...s, cfg: { ...s.cfg, ln: e.target.value === 'ln' } }))} style={sel}>
          <option value="ln">Serial.println (passe à la ligne)</option><option value="print">Serial.print (reste sur la ligne)</option></select></label>
      <label style={lab}>Seconde ligne digitalWrite
        <select value={S.cfg.deuxHigh ? 'HIGH' : 'LOW'} disabled={!!bogue} onChange={e => maj(s => ({ ...s, cfg: { ...s.cfg, deuxHigh: e.target.value === 'HIGH' } }))} style={sel}>
          <option value="LOW">LOW (éteindre)</option><option value="HIGH">HIGH (allumer)</option></select></label>
      <label style={lab}>Introduire une erreur de compilation
        <select value={bogue} onChange={e => { const id = e.target.value; maj(s => ({ ...s, bogue: id, lignesFixes: id ? P.bogue(id).lignes : null, signalee: null })); }} style={sel}>
          <option value="">aucune</option>{BOGUES_SYNTAXE.map(b => <option key={b.id} value={b.id}>{NOMS_BOGUES[b.id]}</option>)}</select></label>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => maj(s => ({ ...s, vueAtelier: !s.vueAtelier }))} aria-pressed={S.vueAtelier} style={{ ...stylePetitBouton(S.vueAtelier, '#334155'), minHeight: 40 }}>{S.vueAtelier ? 'Voir le schéma simple' : 'Voir la plaque d’essai'}</button>
        <button onClick={() => { setTouche(true); g.chauffer(); }} aria-pressed={!!S.chauffe} style={{ ...stylePetitBouton(!!S.chauffe, '#c2410c'), minHeight: 40 }}>{S.chauffe ? 'Lâcher la thermistance' : 'Chauffer la thermistance (doigts)'}</button>
        <button onClick={() => { setTouche(true); setS(() => ({ ...banc({ mode: 'reel' }), chauffe: false, vueAtelier: S.vueAtelier, bogue: '' })); }} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>Programme de départ</button>
      </div>
    </div>);
  return (
    <div>
      {!touche && <div style={{ fontSize: 14.5, color: KIT.txt, margin: '0 0 8px', fontWeight: 700 }}><span className="ac-pulse" aria-hidden="true" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 10, background: '#f97316', marginRight: 8 }}/>Changez la valeur d’un delay (nombre orange), puis touchez « Téléverser ».</div>}
      <Banc S={S} g={gT} etroit={etroit} pulse={touche ? null : 'd1'}
        cfg={{ carte: true, moniteur: true, lecture: { reel: true, auto: true }, tele: true, verif: true, atelier: S.vueAtelier,
          champs: bogue ? {} : { broche: [8, 7, 13], d1: DELAIS, d2: DELAIS, baud: [9600, 115200] },
          commentables: bogue ? {} : { pinMode: true, print: true, delay2: true } }}
        sous={panneau}/>
    </div>);
}

// ---------- défi « trouvez le bogue » ----------
const initDefi = id => ({ ...banc({ lignes: P.bogue(id).lignes, mode: 'reel' }), fault: id, verifie: false, ok: false, corr: false });
function Defi({ etroit, noter, suivi }) {
  const [S, setS] = useState(() => initDefi(P.tirageBogue()));
  const [g] = useState(() => gestes(f => setS(f)));
  const b = P.bogue(S.fault);
  const nouveau = () => setS(s => initDefi(P.tirageBogue(Math.random, s.fault)));
  const verifier = () => { const ok = b.fautives.includes(S.choisie); setS(s => ({ ...s, verifie: true, ok })); noter(ok); };
  const intention = b.intention || P.INTENTION;
  const verdicts = S.verifie ? (S.ok || S.corr ? Object.fromEntries(b.fautives.map(i => [i, 'ok'])) : { [S.choisie]: 'ko' }) : {};
  return (
    <div className="ac-defi">
      <div style={styleBoite}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : trouvez le bogue</div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>Ce programme a <strong>une faute</strong>. Ce qu’il devrait faire : <em>{intention}</em> La carte contient encore le programme correct.
          Vérifiez-le (compilation), téléversez-le, comparez, puis <strong>touchez la ligne fautive</strong> dans le programme et validez.</div>
        <IndiceDefi>Commencez par « Vérifier le programme ». S’il y a un message, la faute est sur la ligne signalée ou juste au-dessus. S’il n’y en a pas, téléversez et comparez ce que fait la carte à ce qu’on voulait : quelle ligne commande ce qui ne va pas ?</IndiceDefi>
        <div style={{ fontSize: 14, color: KIT.txt, marginTop: 8 }}>Ligne choisie : <strong>{S.choisie == null ? 'aucune (touchez une ligne)' : `ligne ${S.choisie + 1}`}</strong></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          <button onClick={verifier} disabled={S.choisie == null} style={styleBouton(true, '#15803d')}>Valider ma ligne</button>
          <button onClick={nouveau} style={styleBouton(false)}><Pic n="refresh"/>Nouveau programme</button>
          {S.verifie && !S.ok && <button onClick={() => setS(s => ({ ...s, corr: !s.corr }))} style={styleBouton(false, '#b45309')}>{S.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
        </div>
        {S.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: S.ok ? '#15803d' : '#dc2626' }}>
          {S.ok ? '✓ Bien vu !' : `✗ La ligne ${S.choisie + 1} n’est pas en cause. ${b.type === 'syntaxe' ? 'Relisez le message du compilateur : il signale une ligne, la faute est elle-même ou juste au-dessus.' : 'Le programme compile : téléversez-le et cherchez la ligne qui commande ce qui ne va pas.'}`}</div>}
        {S.verifie && (S.ok || S.corr) && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
          <strong>{b.type === 'syntaxe' ? 'Erreur de compilation' : 'Erreur de logique'}, ligne{b.fautives.length > 1 ? 's' : ''} {b.fautives.map(i => i + 1).join(', ')}.</strong> {b.expl}</div>}
        <SuiviDefi cle={`${SIM_ID}:defi.bogue`} etat={suivi}/>
      </div>
      <Banc S={S} g={g} etroit={etroit}
        cfg={{ carte: true, moniteur: true, lecture: { reel: true, auto: true }, tele: true, verif: true, touch: i => { if (!S.verifie || !S.ok) setS(s => ({ ...s, choisie: i, verifie: false, corr: false })); }, verdicts }}/>
    </div>);
}

// ---------- défi de Noël (dans le mode Défi, à côté de « trouvez le bogue ») ----------
function DefiNoel({ etroit, noter, suivi }) {
  const [S, setS] = useState(() => fraicheNoel(1));
  const [g] = useState(() => gestes(f => setS(f)));
  const N = S.noel, ev = G.evaluer(N.niv, S.carte.prog), fete = G.sapinTermine(N.fait, N.niv, ev.ok);
  const niveau = n => setS(s => fraicheNoel(n, { ...s.noel.fait, [s.noel.niv]: s.noel.fait[s.noel.niv] || G.evaluer(s.noel.niv, s.carte.prog).ok }));
  useEffect(() => { if (fete) noter(true); }, [fete, noter]);
  return (
    <div>
      <div style={{ ...styleBoite, marginBottom: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi de Noël : allumer les guirlandes</div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>Le sapin a trois guirlandes. Pour chacun des <strong>quatre modes</strong>, complétez le programme en choisissant les mots dans les listes, téléversez-le dans la carte et regardez le sapin. Quand les quatre modes sont réussis, l’étoile s’allume.</div>
        <SuiviDefi cle={`${SIM_ID}:defi.noel`} etat={suivi}/>
      </div>
      <Banc S={S} g={g} etroit={etroit}
        cfg={{ carte: true, sapin: A => <SapinGuirlande lum={G.lumieres(A.etat)} fete={fete}/>, lecture: { reel: true, auto: true }, moniteur: false, tele: true, verif: false, champs: G.CHAMPS[N.niv] }}
        pulse={reduitMouvement() || S.nTele ? null : Object.keys(G.CHAMPS[N.niv])[0]}
        apresEditeur={<PanneauNoel niv={N.niv} fait={N.fait} ev={ev} onNiveau={niveau} onRecommencer={() => niveau(N.niv)}/>}/>
    </div>);
}

function fraicheDe(idE) {
    switch (idE) {
      case 'moniteur': case 'vite': case 'broche': case 'commentaire': case 'ajouter': case 'bilan': return banc({ mode: 'reel' });
      case 'erreur1': return banc({ lignes: P.bogue('pv-delay').lignes });
      case 'erreurs': return banc({ lignes: P.bogue(SEQ_ELEVE[0]).lignes });
      case 'prof1': return banc({ lignes: P.bogue(SEQ_PROF[0]).lignes, mode: 'reel' });
      case 'logique': { const l = P.bogue('secondes').lignes; return banc({ lignes: l, carte: { lignes: l, prog: P.compiler(l).prog, cfg: null }, mode: 'reel' }); }
      case 'prof2': return banc({ mode: 'reel' });
      case 'noel': return fraicheNoel(1);
      default: return banc();
    }
}

export function SimulationArduinoProgramme() {
  // liens directs : ?parcours=enseignant ; ?defi=noel ouvre le parcours enseignant sur le Défi de Noël
  const urlA = cle => { try { return new URLSearchParams(window.location.search).get(cle); } catch { return null; } };
  const [aOuvrirNoel, setAOuvrirNoel] = useState(() => AVEC_NOEL && urlA('defi') === 'noel');
  const [viaLienProf, setViaLienProf] = useState(() => aOuvrirNoel || urlA('parcours') === 'enseignant');
  const [mode, setMode] = useState(() => (viaLienProf ? 'guide' : modeOuverture(CLE_P1)));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi();
  const [suiviN, noterN] = useCompteurDefi();
  const [quelDefi, setQuelDefi] = useState('bogue');
  const [parcStocke, setParcStocke] = useEtatPersistant('ard3-parcours-choix', 1);
  const parc = viaLienProf ? 2 : parcStocke;
  const setParc = k => { setViaLienProf(false); setParcStocke(k); };
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- ouverture par lien direct, une seule fois : l'étape enregistrée est remplacée par celle du défi
  useEffect(() => { if (aOuvrirNoel) { setAOuvrirNoel(false); setG2(e => ({ ...e, etape: IDX_NOEL })); } }, [aOuvrirNoel, setG2]);
  const [loc, setLoc] = useState({ pour: null });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null);
  const etroit = useEtroit(refL, 700);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;

  const IDS1 = ['lire', 'pas', 'setup', 'delay', 'moniteur', 'vite', 'broche', 'commentaire', 'ajouter', 'erreur1', 'erreurs', 'logique', 'bilan'];
  const idE = parc === 1 ? IDS1[Math.min(g1.etape, IDS1.length - 1)] : IDS2[Math.min(g2.etape, IDS2.length - 1)];
  const S = loc.pour === idE ? loc : { ...fraicheDe(idE), pour: idE };
  // nouvelle étape : banc remis à neuf pendant le rendu (état dérivé, comme le conseille React) ; les gestes restent stables
  if (loc.pour !== idE) setLoc({ ...fraicheDe(idE), pour: idE });
  const [gCour] = useState(() => gestes(f => setLoc(l => ({ ...f(l), pour: l.pour }))));
  const maj = f => setLoc(l => ({ ...f(l.pour === idE ? l : { ...fraicheDe(idE), pour: idE }), pour: idE }));
  const ccarte = S.carte.cfg || {};
  const nbVues = Object.keys(S.vues || {}).filter(i => P.texteLigne(lignesDe(S)[i] || '').trim() !== '').length;
  const nbTrouves = Object.keys(S.trouves || {}).length;
  const seq = idE === 'prof1' ? SEQ_PROF : SEQ_ELEVE, kSeq = Math.min(S.k || 0, seq.length - 1), bSeq = P.bogue(seq[kSeq]);

  // touchers de lignes selon l'étape
  const toucherLire = i => maj(s => ({ ...s, choisie: i, vues: { ...s.vues, [i]: true } }));
  const toucherFaute = (id, i) => maj(s => (P.bogue(id).fautives.includes(i) ? { ...s, choisie: i, trouves: { ...s.trouves, [id]: true }, mauvais: null } : { ...s, choisie: i, mauvais: i }));
  const suivantSeq = () => maj(s => ({ ...banc({ lignes: P.bogue(seq[kSeq + 1]).lignes, mode: s.mode }), k: kSeq + 1, trouves: s.trouves }));

  // ---------- ce que montre l'écran à chaque étape ----------
  const LECT = { reel: true, auto: true };
  const explLigne = S.choisie != null && (idE === 'lire' || idE === 'prof0') ? <div role="status" style={{ ...styleBoite, marginTop: 8, fontSize: 14.5, lineHeight: 1.55, color: KIT.txt }}>
    <strong>Ligne {S.choisie + 1}</strong> : {P.expliquer(P.texteLigne(lignesDe(S)[S.choisie]))}</div> : null;
  const verdictsDe = id => ((S.trouves || {})[id] && S.choisie != null ? { [S.choisie]: 'ok' } : S.mauvais != null ? { [S.mauvais]: 'ko' } : {});
  const blocFaute = id => {
    const b = P.bogue(id), trouve = !!(S.trouves || {})[id], sig = S.signalee;
    return (
      <div role="status" style={{ ...styleBoite, marginTop: 8, fontSize: 14, lineHeight: 1.55, color: KIT.txt }}>
        {trouve ? <><div style={{ color: '#15803d', fontWeight: 700 }}>✓ C’est bien la ligne {S.choisie + 1}.</div><div>{b.expl}</div></>
          : S.mauvais != null ? <div style={{ color: '#b45309' }}>{S.mauvais === sig ? `La ligne ${S.mauvais + 1} est celle que le compilateur signale. La faute est-elle bien sur cette ligne, ou juste au-dessus ?` : `La ligne ${S.mauvais + 1} est correcte. ${b.type === 'syntaxe' ? 'Touchez « Vérifier le programme » et lisez le numéro de ligne du message.' : 'Téléversez et regardez la carte.'}`}</div>
            : <div>{b.type === 'syntaxe' ? 'Touchez « Vérifier le programme », lisez le message, puis touchez la ligne fautive.' : 'Téléversez, regardez la carte, puis touchez la ligne fautive.'}</div>}
      </div>);
  };
  const scene = (() => {
    switch (idE) {
      case 'lire': return { cfg: { touch: toucherLire, vues: S.vues }, apres: explLigne };
      case 'pas': return { cfg: { carte: true, lecture: { reel: false, auto: false } }, pulse: S.m.phase === 'debut' ? 'pas' : null };
      case 'setup': return { cfg: { carte: true, lecture: { reel: false, auto: true } } };
      case 'delay': return { cfg: { carte: true, lecture: LECT } };
      case 'moniteur': return { cfg: { carte: true, lecture: LECT, moniteur: true } };
      case 'vite': return { cfg: { carte: true, lecture: LECT, moniteur: true, tele: true, verif: false, champs: { d1: DELAIS, d2: DELAIS } }, pulse: S.nTele ? null : 'd1' };
      case 'broche': return { cfg: { carte: true, lecture: LECT, moniteur: true, tele: true, verif: false, champs: { broche: [8, 7, 13] } }, pulse: S.nTele ? null : 'broche' };
      case 'commentaire': return { cfg: { carte: true, lecture: LECT, moniteur: true, tele: true, verif: false, commentables: { delay2: true } }, pulse: S.nTele ? null : '//delay2' };
      case 'ajouter': return { cfg: { carte: true, lecture: LECT, moniteur: true, tele: true, verif: false }, apres: <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        {[[null, 'Sans la ligne'], ['setup', 'L’ajouter dans setup()'], ['loop', 'L’ajouter dans loop()']].map(([v, l]) => <button key={l} onClick={() => gCour.fixer({ titre: v })} aria-pressed={S.cfg.titre === v} style={{ ...stylePetitBouton(S.cfg.titre === v, '#7c3aed'), minHeight: 44 }}>{l}</button>)}</div> };
      case 'erreur1': return { cfg: { verif: true, touch: i => toucherFaute('pv-delay', i), verdicts: verdictsDe('pv-delay') }, apres: blocFaute('pv-delay') };
      case 'erreurs': case 'prof1': {
        const trouve = !!(S.trouves || {})[bSeq.id];
        return { cfg: { verif: true, tele: bSeq.type === 'logique', carte: idE === 'prof1', moniteur: false, lecture: idE === 'prof1' ? { reel: true, auto: false } : null, touch: i => toucherFaute(bSeq.id, i), verdicts: verdictsDe(bSeq.id) },
          apres: <>
            <div style={{ ...styleBoite, marginTop: 8, fontSize: 14, fontWeight: 700, color: KIT.txt }}>Programme {kSeq + 1} sur {seq.length} · trouvés : {nbTrouves}
              {idE === 'prof1' && <div style={{ fontWeight: 400, marginTop: 4 }}>L’élève vous appelle : <em>{DIT_PROF[bSeq.id]}</em></div>}</div>
            {blocFaute(bSeq.id)}
            {trouve && kSeq < seq.length - 1 && <button onClick={suivantSeq} style={{ ...styleBouton(true, '#7c2d12'), marginTop: 8 }}>Programme suivant ▶</button>}</> };
      }
      case 'logique': return { cfg: { carte: true, lecture: { reel: true, auto: true }, moniteur: false } };
      case 'bilan': return { cfg: { carte: true, lecture: LECT, moniteur: true } };
      case 'prof0': return { cfg: { touch: toucherLire, carte: true, lecture: LECT, moniteur: true }, apres: explLigne };
      case 'prof2': return { cfg: { carte: true, lecture: LECT, moniteur: true, tele: true, verif: true, champs: { broche: [8, 7, 13], d1: DELAIS, d2: DELAIS }, commentables: { pinMode: true, delay2: true } } };
      case 'noel': {
        const N = S.noel, ev = G.evaluer(N.niv, S.carte.prog), fete = G.sapinTermine(N.fait, N.niv, ev.ok);
        const niveau = n => maj(s => ({ ...fraicheNoel(n, { ...s.noel.fait, [s.noel.niv]: s.noel.fait[s.noel.niv] || G.evaluer(s.noel.niv, s.carte.prog).ok }), pour: s.pour }));
        return { cfg: { carte: true, sapin: A => <SapinGuirlande lum={G.lumieres(A.etat)} fete={fete}/>, lecture: LECT, moniteur: false, tele: true, verif: false, champs: G.CHAMPS[N.niv] },
          pulse: S.nTele ? null : Object.keys(G.CHAMPS[N.niv])[0],
          apres: <PanneauNoel niv={N.niv} fait={N.fait} ev={ev} onNiveau={niveau} onRecommencer={() => niveau(N.niv)}/> };
      }
      default: return { cfg: { carte: true, lecture: LECT, moniteur: true } };
    }
  })();

  const E1 = [
    { id: 'lire', titre: 'Un programme, c’est du texte',
      texte: <>Voici le programme que la carte exécutait dans les deux simulations précédentes : la LED de la broche 8 clignote, et la valeur lue sur A0 est envoyée à l’ordinateur. Un programme Arduino est un <strong>texte</strong>, écrit dans un langage très strict, que la carte exécute ligne après ligne. <strong>Touchez une ligne</strong> pour lire ce qu’elle fait ; lisez-en au moins quatre.</>,
      tache: { type: 'action', ok: nbVues >= 4 || !!g1.reussies?.[0], consigne: nbVues >= 4 ? '✓ Vous savez lire les lignes du programme.' : `Touchez des lignes du programme (${nbVues} sur 4).`, attente: nbVues >= 4 ? null : 'Touchez une ligne.' } },
    { id: 'pas', titre: 'Pas à pas : une ligne à la fois',
      texte: <>On ralentit énormément la carte : à chaque <strong>Pas suivant</strong>, elle exécute une seule ligne, surlignée en jaune, et la carte dessinée réagit au même moment (la pastille au-dessus de la broche 8 indique 5{NB}V ou 0{NB}V). Avancez jusqu’à ce que la carte <strong>revienne en haut de loop()</strong> une deuxième fois.</>,
      tache: { type: 'action', ok: S.m.iter >= 2 || !!g1.reussies?.[1], consigne: S.m.iter >= 2 ? '✓ Après l’accolade de fin, la carte est repartie en haut de loop().' : 'Touchez « Pas suivant » jusqu’au retour en haut de loop().', attente: S.m.iter >= 2 ? null : 'Pas suivant.' } },
    { id: 'setup', titre: 'setup() une fois, loop() sans fin',
      texte: <>Vous l’avez vu : la carte lit d’abord le bloc <strong>setup()</strong>, puis le bloc <strong>loop()</strong>, et à la fin de loop() elle <strong>repart en haut de loop()</strong>, jamais en haut de setup(). Rejouez avec « Lecture » si vous voulez revoir.</>,
      tache: { type: 'qcm', q: 'Tant que la carte reste alimentée, combien de fois exécute-t-elle la ligne pinMode(8, OUTPUT) ?', ordreFixe: true, bonne: 2,
        options: ['À chaque tour de loop(), comme toutes les autres lignes', 'Deux fois : au démarrage, puis à l’arrêt', 'Une seule fois, au démarrage de la carte', 'Jamais, car elle est écrite avant loop()'],
        expl: 'pinMode(8, OUTPUT) est dans setup() : la carte l’exécute une seule fois, au démarrage. Les lignes de loop() se répètent ensuite sans fin.',
        indice: 'Dans quel bloc la ligne pinMode est-elle écrite ? Où la carte repart-elle à la fin de loop() ?' } },
    { id: 'delay', titre: 'delay : attendre en millisecondes',
      retenirTitre: 'Anatomie d’un programme',
      retenir: <><SvgAnatomie/><ul style={ULS}>
        <li><strong>setup()</strong> : une fois, au démarrage ; <strong>loop()</strong> : en boucle, sans fin.</li>
        <li>Une instruction finit par un point-virgule <strong>;</strong> et un bloc s’ouvre par {'{'}, se ferme par {'}'}.</li></ul></>,
      texte: <>La carte passe presque tout son temps sur les lignes <strong>delay</strong> : elle y attend. Passez <strong>en temps réel</strong> : la carte va à sa vraie vitesse, regardez l’horloge et la LED. Le nombre entre parenthèses est une durée en <strong>millisecondes</strong> (ms) ; 1{NB}000{NB}ms font 1{NB}s.</>,
      tache: { type: 'qcm', q: 'Avec delay(500), combien de temps la LED reste-t-elle allumée à chaque tour de loop() ?', ordreFixe: true, bonne: 1,
        options: ['500 secondes, soit plus de 8 minutes', '0,5 seconde (500 millisecondes)', '5 secondes', 'Le temps de lire la ligne delay'],
        expl: 'delay(500) attend 500 millisecondes, soit 0,5 seconde : la LED est allumée 0,5 s, puis éteinte 0,5 s. Un tour de loop() dure donc 1 s.',
        indice: 'L’unité de delay est la milliseconde : combien de millisecondes dans une seconde ?' } },
    { id: 'moniteur', titre: 'Le moniteur série : la carte parle à l’ordinateur',
      retenirTitre: 'delay compte en millisecondes',
      retenir: <><SvgDelayMs/><ul style={ULS}>
        <li><strong>delay(n)</strong> attend n millisecondes : 1{NB}000{NB}ms = 1{NB}s.</li>
        <li>Pendant delay, la carte ne fait rien d’autre.</li></ul></>,
      texte: <><strong>Serial.begin(9600)</strong> ouvre la liaison avec l’ordinateur (comme dans la simulation 2). <strong>analogRead(A0)</strong> lit la tension sur A0 et la donne sous forme d’un nombre entier N, de 0 à 1{NB}023 : c’est le signal <strong>numérique</strong> qui représente la tension <strong>analogique</strong> du capteur. <strong>Serial.print</strong> l’envoie sans passer à la ligne, <strong>Serial.println</strong> l’envoie puis passe à la ligne. Regardez le moniteur série et l’horloge.</>,
      tache: { type: 'qcm', q: 'Combien de lignes « A0 = … » arrivent dans le moniteur chaque seconde ?', ordreFixe: true, bonne: 3,
        options: ['Deux : une pendant chaque delay(500)', 'Des milliers : la carte envoie sans arrêt', 'Aucune : la carte envoie tout à la fin', 'Une : println est lu une fois par tour'],
        expl: 'La ligne Serial.println est lue une fois par tour de loop(), et un tour dure 1 s (500 ms + 500 ms) : une ligne par seconde.',
        indice: 'Combien de fois la ligne println est-elle lue par tour, et combien de temps dure un tour ?' } },
    { id: 'vite', titre: 'Modifier : clignoter deux fois plus vite',
      retenirTitre: 'La carte parle par la liaison série',
      retenir: <><SvgLiaisonSerie/><ul style={ULS}>
        <li><strong>Serial.begin</strong> et le moniteur : la même vitesse, en bauds.</li>
        <li><strong>analogRead(A0)</strong> donne un nombre entier N de 0 à 1{NB}023.</li></ul></>,
      texte: <>À vous de modifier le programme. Les nombres <strong>orange</strong> se changent au doigt. Aujourd’hui, un clignotement complet dure 500 + 500 = 1{NB}000{NB}ms. Faites clignoter la LED <strong>deux fois plus vite</strong>, puis <strong>téléversez</strong> le programme modifié dans la carte, comme dans la simulation 2.</>,
      tache: { type: 'action', ok: (ccarte.d1 === 250 && ccarte.d2 === 250) || !!g1.reussies?.[5], consigne: ccarte.d1 === 250 && ccarte.d2 === 250 ? '✓ Un clignotement dure 250 + 250 = 500 ms : deux fois plus vite.' : S.nTele && ccarte.d1 ? `La carte a reçu delay(${ccarte.d1}) puis delay(${ccarte.d2}) : un clignotement dure ${ccarte.d1 + ccarte.d2}${NB}ms. Il faut 500${NB}ms en tout, partagés en deux.` : 'Changez les deux delay, puis téléversez.', attente: ccarte.d1 === 250 && ccarte.d2 === 250 ? null : 'Deux fois plus vite.' } },
    { id: 'broche', titre: 'Changer la broche… et le fil ?',
      texte: <>Le numéro de broche apparaît trois fois : pinMode, et les deux digitalWrite. Ici, les trois changent ensemble. Choisissez la broche <strong>7</strong>, téléversez, et regardez les pastilles des broches et la LED. Essayez aussi <strong>13</strong> : c’est la broche de la petite LED <strong>L</strong> de la carte.</>,
      tache: { type: 'qcm', q: 'La broche 7 passe bien à 5 V puis à 0 V, mais la LED du montage ne clignote plus. Pourquoi ?', ordreFixe: true, bonne: 0,
        bloque: (S.hist || []).some(c => c.broche === 7) ? null : 'Choisissez 7 dans le programme, puis téléversez.',
        options: ['Le fil de la LED est resté sur la broche 8', 'La broche 7 ne peut pas fournir 5 V à une LED', 'Il faut aussi changer les deux delay(500)', 'Le programme n’a pas été envoyé à la carte'],
        expl: 'Le programme commande la broche 7, mais le fil de la LED est branché sur la broche 8. Le programme et le câblage doivent toujours utiliser le même numéro de broche.',
        indice: 'Regardez où arrive le fil jaune de la LED sur la carte.' } },
    { id: 'commentaire', titre: 'Mettre une ligne en commentaire',
      texte: <>Deux barres obliques <strong>//</strong> transforment la fin d’une ligne en <strong>commentaire</strong> : la carte l’ignore. C’est pratique pour désactiver une ligne sans l’effacer. Touchez le bouton <strong>//</strong> du second delay, téléversez, et regardez la LED.</>,
      tache: { type: 'qcm', q: 'Le second delay(500) est maintenant un commentaire. Que fait la LED ?', ordreFixe: true, bonne: 2,
        bloque: (S.hist || []).some(c => c.comDelay2) ? null : 'Mettez le second delay en commentaire, puis téléversez.',
        options: ['Elle reste éteinte : la carte ignore tout le bloc loop()', 'Elle clignote deux fois plus lentement qu’avant', 'Elle paraît allumée en continu, sans clignoter', 'Elle clignote comme avant : un commentaire ne change rien'],
        expl: 'Sans le second delay, LOW est suivi aussitôt du retour en haut de loop() et de HIGH : la LED n’est éteinte que quelques microsecondes, l’œil la voit allumée en continu.',
        indice: 'Après digitalWrite(8, LOW), qu’est-ce que la carte exécute maintenant, et combien de temps attend-elle ?' } },
    { id: 'ajouter', titre: 'Ajouter un message',
      retenirTitre: 'Le commentaire',
      retenir: <><SvgCommentaire/><ul style={ULS}>
        <li><strong>//</strong> : la suite de la ligne est ignorée par la carte.</li>
        <li>Pour expliquer le programme, ou désactiver une ligne sans l’effacer.</li></ul></>,
      texte: <>On veut un titre au-dessus des mesures, avec la ligne <strong>Serial.println("Mesure de A0");</strong> (le texte entre guillemets est envoyé tel quel). Essayez de l’ajouter dans setup(), puis dans loop() : téléversez à chaque fois et regardez le moniteur.</>,
      tache: { type: 'qcm', q: 'Où placer Serial.println("Mesure de A0"); pour que ce titre s’affiche une seule fois, au-dessus des mesures ?', ordreFixe: true, bonne: 1,
        bloque: (S.hist || []).some(c => c.titre) ? null : 'Ajoutez la ligne (dans setup ou dans loop), puis téléversez.',
        options: ['Dans loop(), juste avant digitalWrite', 'Dans setup(), après Serial.begin(9600)', 'Avant la ligne void setup() {', 'Après la dernière accolade du programme'],
        expl: 'setup() n’est lu qu’une fois, au démarrage : le titre s’affiche une seule fois. Il doit venir après Serial.begin, qui ouvre la liaison. Hors des blocs, une instruction ne compile pas.',
        indice: 'Quel bloc la carte ne lit qu’une fois ? Et quelle ligne ouvre la liaison avec l’ordinateur ?' } },
    { id: 'erreur1', titre: 'Une erreur de compilation',
      texte: <>Avant d’envoyer un programme, le logiciel le <strong>compile</strong> : il le traduit pour la carte, et refuse tout ce qui ne respecte pas le langage. Dans ce programme, une faute s’est glissée. Touchez <strong>Vérifier le programme</strong> : le message est en anglais et commence par le nom du fichier, le <strong>numéro de ligne</strong> et le numéro de colonne. Puis <strong>touchez la ligne fautive</strong>.</>,
      tache: { type: 'action', ok: !!(S.trouves || {})['pv-delay'] || !!g1.reussies?.[9], consigne: (S.trouves || {})['pv-delay'] ? '✓ La faute est bien sur la ligne au-dessus de la ligne signalée.' : 'Vérifiez, lisez le message, puis touchez la ligne fautive.', attente: (S.trouves || {})['pv-delay'] ? null : 'Touchez la ligne fautive.' } },
    { id: 'erreurs', titre: 'Trois autres erreurs classiques',
      texte: <>Trois programmes, trois fautes que l’on fait tous : une faute de frappe, une accolade oubliée, un point-virgule en trop. Pour chacun : vérifiez le programme, lisez le message et l’explication en clair, puis touchez la ligne fautive.</>,
      tache: { type: 'action', ok: nbTrouves >= 3 || !!g1.reussies?.[10], consigne: nbTrouves >= 3 ? '✓ Les trois fautes sont trouvées.' : `Trouvez les trois fautes (${nbTrouves} sur 3).`, attente: nbTrouves >= 3 ? null : 'Touchez la ligne fautive.' } },
    { id: 'logique', titre: 'Ça compile… mais ça ne marche pas',
      retenirTitre: 'Lire une erreur de compilation',
      retenir: <><SvgLireErreur/><ul style={ULS}>
        <li>Le message donne le <strong>numéro de ligne</strong> ; la faute est sur cette ligne ou juste au-dessus.</li>
        <li>On corrige la <strong>première</strong> erreur, puis on vérifie de nouveau.</li></ul></>,
      texte: <>Un élève voulait une LED allumée <strong>1 seconde</strong>, puis éteinte 1 seconde. Son programme compile et il est déjà dans la carte, qui tourne en temps réel. Lisez les deux lignes delay et regardez la LED.</>,
      tache: { type: 'qcm', q: 'Que voit-on, et pourquoi ?', ordreFixe: true, bonne: 3,
        options: ['Elle clignote lentement : delay(1) attend une seconde entière', 'Rien : un programme faux n’est jamais envoyé', 'Elle reste éteinte : delay(1) n’existe pas', 'Allumée en continu : delay(1) ne dure que 1 ms'],
        expl: 'delay compte en millisecondes : delay(1) attend 1 ms. Un tour de loop() ne dure plus que quelques millisecondes (le temps d’envoyer la mesure à l’ordinateur) : la LED change d’état bien trop vite pour l’œil, qui la voit allumée en continu. Le compilateur ne peut pas deviner l’intention : il fallait écrire delay(1000).',
        indice: 'Quelle est l’unité de delay ? Que voit l’œil d’une lumière qui s’allume et s’éteint des centaines de fois par seconde ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Deux sortes d’erreurs',
      retenir: <><SvgDeuxErreurs/><ul style={ULS}>
        <li><strong>Compilation</strong> : le programme ne part pas ; le message désigne une ligne.</li>
        <li><strong>Logique</strong> : le programme part, mais la carte ne fait pas ce qu’on voulait.</li></ul></>,
      texte: <>Vous savez lire un programme Arduino (setup, loop, pinMode, digitalWrite, delay, analogRead, Serial), le suivre ligne à ligne, le modifier (durée, broche, commentaire, message), et corriger les erreurs de compilation et de logique les plus fréquentes. En exploration, modifiez librement ; en défi, trouvez le bogue. Simulation suivante de la série « Apprendre Arduino sans carte » : <strong>piloter la carte depuis l’ordinateur</strong>, avec le bouton ci-dessous.</>,
      tache: null },
  ];

  const E2 = [
    { id: 'prof0', titre: 'Le strict nécessaire à savoir lire',
      texte: <>Pour un TP de chaîne de mesure, les élèves n’écrivent presque jamais un programme : ils le <strong>lisent</strong> et changent un nombre. Ce qu’il faut savoir lire, en tout :<ul style={ULS}>
        <li><strong>setup()</strong> une fois, <strong>loop()</strong> sans fin ;</li>
        <li><strong>pinMode</strong>, <strong>digitalWrite</strong> (deux états, 5{NB}V ou 0{NB}V), <strong>delay</strong> (en millisecondes) ;</li>
        <li><strong>analogRead</strong> (un nombre N de 0 à 1{NB}023) et <strong>Serial</strong> (envoi au moniteur) ;</li>
        <li>le <strong>;</strong> final, les accolades, et <strong>//</strong> pour les commentaires.</li></ul>Touchez une ligne du programme pour voir l’explication donnée aux élèves.</>,
      tache: null },
    { id: 'prof1', titre: 'Les erreurs que vous verrez',
      texte: <>Mettez-vous à la place de l’élève qui vous appelle. Quatre programmes, l’un après l’autre : trois erreurs de compilation et une de logique. Pour chacun, faites comme un élève (vérifier le programme, lire le message, téléverser si ça compile), puis <strong>touchez la ligne fautive</strong>. Vos élèves s’entraînent de la même façon dans le défi.</>,
      tache: { type: 'action', ok: nbTrouves >= SEQ_PROF.length, consigne: nbTrouves >= SEQ_PROF.length ? '✓ Les quatre fautes sont trouvées.' : `Trouvez les quatre fautes (${nbTrouves} sur 4).`, attente: nbTrouves >= SEQ_PROF.length ? null : 'Touchez la ligne fautive.' } },
    { id: 'prof2', titre: 'Faire modifier sans tout casser',
      texte: <><ul style={ULS}>
        <li><strong>Une seule modification à la fois</strong>, puis on téléverse et on regarde : on sait alors ce qui a changé.</li>
        <li>Faire <strong>enregistrer une copie</strong> (Fichier › Enregistrer sous) avant de modifier ; garder le programme d’origine intact.</li>
        <li><strong>Désactiver</strong> une ligne par // plutôt que l’effacer : on la retrouve facilement.</li>
        <li>Le menu <strong>Outils › Formatage automatique</strong> remet les retraits en ordre : une accolade oubliée saute alors aux yeux.</li>
        <li>Avant de chercher dans le code : la broche du programme est-elle celle du fil ? pinMode est-il là ?</li></ul>Le programme à droite se modifie comme en exploration.</>,
      tache: { type: 'qcm', q: 'Un élève : « Ça compile, ça téléverse, mais ma LED ne s’allume pas. » Que regarder en premier ?', ordreFixe: true, bonne: 0,
        options: ['La broche du programme, celle du fil, puis pinMode', 'Le port COM choisi dans le menu Outils du logiciel', 'La vitesse du moniteur série, en bas de la fenêtre', 'Le câble USB, qui est peut-être un câble de charge'],
        expl: 'Si le téléversement réussit, le câble, le port et la carte sont bons. Reste le programme et le câblage : même numéro de broche des deux côtés, et pinMode(…, OUTPUT) présent dans setup().',
        indice: '« Téléversement terminé » : qu’est-ce que cela prouve déjà sur le câble et le port ?' } },
    ...(AVEC_NOEL ? [{ id: 'noel', titre: 'Défi de Noël (facultatif) : allumer les guirlandes',
      texte: <>Un petit défi pour fêter la fin d’année, <strong>sans aucune chimie</strong>. Trois guirlandes décorent un sapin : rouge sur la broche 8, jaune sur la 9, bleue sur la 10. Vous n’écrivez jamais de code : vous <strong>choisissez les mots orange</strong> dans les listes, comme vos élèves, puis vous téléversez. Quatre modes, à faire dans l’ordre ou dans celui que vous voulez :<ul style={ULS}>
        <li><strong>Mode 1</strong> : tout allumé.</li>
        <li><strong>Mode 2</strong> : les unes après les autres, une seule à la fois.</li>
        <li><strong>Mode 3</strong> : tout clignote ensemble.</li>
        <li><strong>Mode 4</strong> : en alternance, la jaune à contretemps des deux autres.</li></ul>Une dizaine de minutes pour les quatre. Cette étape est facultative : passez-la si vous préférez.</>,
      tache: null }] : []),
    { id: 'prof3', titre: 'Ce que la simulation ne montre pas',
      texte: <><ul style={ULS}>
        <li>Le vrai compilateur peut afficher <strong>plusieurs</strong> erreurs à la suite d’une seule faute : on corrige toujours la <strong>première</strong>, puis on vérifie de nouveau.</li>
        <li>Les messages sont ceux du compilateur de la carte Uno ; avec d’autres cartes, la ligne signalée pour un point-virgule oublié peut être la ligne fautive elle-même.</li>
        <li>Les élèves ne tapent rien ici : sur le vrai logiciel, la saisie ajoute ses propres fautes (guillemets, parenthèses, majuscules).</li></ul></>,
      tache: null },
    { id: 'prof4', titre: 'La suite',
      texte: <>La série « Apprendre Arduino sans carte » se termine avec <strong>piloter la carte depuis l’ordinateur</strong> (envoyer une commande à la carte, lire ses mesures sur une page web), jusqu’au passage au vrai matériel avec la page « Expériences connectées » de la Paillasse.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? E1 : E2;
  const idx = Math.min(guide.etape, ETAPES.length - 1);
  const fin = parc === 1
    ? <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => setMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => setMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défi</button>
      <BoutonSuiteArduino vers={466} libelle="Suite : piloter la carte"/></span>
    : <span style={{ display: 'grid', gap: 8 }}>
      <FinEnseignantArduino simId={SIM_ID} suite={{ libelle: 'Suite : piloter la carte depuis l’ordinateur', sim: 466 }} texteEleves="Les élèves arrivent directement sur le parcours « Lire et modifier le programme » : lien à copier dans l’ENT, ou QR code à projeter."/>
      <button onClick={() => setParc(1)} style={styleBouton(false, '#334155')}>Revenir au parcours des élèves</button></span>;

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Langage</strong> : un tout petit morceau du langage Arduino (setup, loop, pinMode, digitalWrite, delay, analogRead, Serial.begin, print, println, commentaires //). Pas de variables, de conditions ni de boucles. Les élèves modifient par des choix proposés, sans saisie libre.</li>
      <li><strong>Programme</strong> : réécrit pour être court (une mesure par seconde) ; il fait la même chose que celui des simulations 1 et 2 (LED de la broche 8 qui clignote, valeur de A0 envoyée).</li>
      <li><strong>Messages de compilation</strong> : les lignes en anglais ont la forme de celles du compilateur de la carte Uno (avr-gcc 7) ; le chemin du fichier est abrégé, et seule la <strong>première</strong> erreur est affichée (le vrai compilateur en ajoute parfois d’autres). Avec ce compilateur, un point-virgule oublié est signalé sur la ligne du mot suivant ; des versions plus récentes le signalent au bout de la ligne fautive. « Compilation terminée » et « Téléversement terminé » sont écrits en français ; l’« explication en clair » est une aide de la simulation.</li>
      <li><strong>Durées</strong> : les instructions autres que delay durent quelques microsecondes ; elles sont comptées comme instantanées. Exception : si la boucle va plus vite que la liaison série (environ 1{NB}ms par caractère à 9600{NB}bauds), Serial.print attend que ses caractères partent. Le mode « ligne à ligne » est un ralenti : l’horloge de la carte, elle, avance de la vraie durée de chaque ligne. Compilation et envoi sont raccourcis.</li>
      <li><strong>LED</strong> : une LED qui change d’état plus de 25 fois par seconde environ paraît allumée en continu, d’autant moins brillante qu’elle est éteinte longtemps (on dessine sa luminosité moyenne). Sans pinMode(…, OUTPUT), digitalWrite(…, HIGH) ne fait que brancher une résistance interne de tirage vers 5{NB}V : la LED reçoit un très faible courant (documentation de digitalWrite).</li>
      <li><strong>Liaison série</strong> : 9600 bauds des deux côtés ; un programme qui parle à 115200 bauds donne des caractères illisibles dans un moniteur réglé à 9600 (les caractères dessinés sont inventés).</li>
      <li><strong>Mesure</strong> : thermistance (CTN 10{NB}kΩ) côté 5{NB}V et résistance de 10{NB}kΩ côté GND, comme dans la simulation 1 ; N = 455 environ à 20{NB}°C, et N augmente quand on chauffe la thermistance.</li>
      <li>Interface simplifiée, <strong>inspirée</strong> du logiciel Arduino, sans copie de son dessin ni de son logo.</li>
      {AVEC_NOEL && <li><strong>Défi de Noël</strong> : trois guirlandes de {G.NB_LED} LED en parallèle, chaque LED avec sa résistance (non dessinée), sur les broches 8, 9 et 10 ; les {G.NB_LED} LED d’une guirlande sont donc toujours dans le même état. On suppose des LED économes (environ 2{NB}mA chacune, soit 10{NB}mA par broche) : une broche de carte Uno est prévue pour 20{NB}mA (40{NB}mA est un maximum à ne jamais atteindre) ; avec de grosses LED ou des guirlandes plus longues, il faudrait un transistor entre la broche et la guirlande, non traité ici. Les trous du programme se remplissent par des choix, jamais par de la saisie libre, et chaque mode est un programme complet : ce langage simplifié n’a ni variable ni test, on ne change donc pas de mode en route. La réussite est jugée sur ce que fait le programme <strong>téléversé dans la carte</strong>, pas sur son texte. Une guirlande ne s’allume jamais plus de 3 fois par seconde (au plus 2,2 : delay d’au moins 150{NB}ms) : pas de lumière qui clignote trop vite. Sans pinMode(…, OUTPUT), digitalWrite(…, HIGH) ne fait briller les LED que très faiblement.</li>}
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Mettez delay(100) puis delay(1) : à partir de quand ne voit-on plus la LED clignoter ?</li>
        <li>Choisissez des delay différents (100 et 2000) : la LED est-elle plus souvent allumée ou éteinte ?</li>
        <li>Mettez pinMode en commentaire : que fait la LED ? Que dit la pastille de la broche 8 ?</li>
        <li>Choisissez 115200 bauds : que montre le moniteur réglé à 9600 ?</li>
        <li>Chauffez la thermistance avec les doigts : comment varie N dans le moniteur ?</li>
        <li>Introduisez chaque erreur de compilation : la ligne du message est-elle toujours la ligne fautive ?</li>
      </ul>
      <LienArduino texte="Avec une vraie carte, la page « Expériences connectées » lit les lignes envoyées par Serial.println : c’est ce même programme qui lui parle."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>setup() une fois au démarrage, loop() sans fin ; chaque instruction finit par ;.</li>
        <li>delay(n) attend n millisecondes. digitalWrite : 5 V ou 0 V. analogRead(A0) : un nombre N de 0 à 1 023.</li>
        <li>Serial.begin et le moniteur à la même vitesse ; println passe à la ligne.</li>
        <li>// met la fin de la ligne en commentaire. Erreur de compilation : ligne signalée ou juste au-dessus ; erreur de logique : ça compile, mais la carte ne fait pas ce qu’on voulait.</li>
      </ul>
    </Section>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ac-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(270px, 0.75fr) minmax(0, 2fr); }
        @media (max-width: 900px) { .ac-l1 { grid-template-columns: minmax(0, 1fr); } }
        .ac-banc { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        .ac-code, .ac-carte { display: grid; gap: 8px; min-width: 0; }
        @container (max-width: 699px) {
          .ac-banc .ac-code, .ac-banc .ac-carte { display: contents; }
          .ac-o-lect { order: 1; } .ac-o-carte { order: 2; } .ac-o-code { order: 3; } .ac-o-apres { order: 4; } .ac-o-avis { order: 5; }
          .ac-o-logi { order: 6; } .ac-o-mon { order: 7; } .ac-o-sous { order: 8; }
        }
        .ac-zone { container-type: inline-size; }
        @container (min-width: 700px) { .ac-banc:not(.ac-seul) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        .ac-defi { display: grid; gap: 12px; align-items: start; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 960px) { .ac-defi { grid-template-columns: minmax(260px, 0.6fr) minmax(0, 2fr); } }
        .ac-pulse { animation: ac-pulse 1.4s ease-in-out infinite; }
        @keyframes ac-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(249,115,22,.55); } 50% { box-shadow: 0 0 0 6px rgba(249,115,22,0); } }
        @media (prefers-reduced-motion: reduce) { .ac-pulse { animation: none; box-shadow: 0 0 0 3px rgba(249,115,22,.5); } }
        @media (max-width: 700px) { [data-scene-haut]:has(.ac-banc) { max-height: 72vh; } [data-scene-haut] .ac-banc { padding-top: 38px; } }
      `}</style>
      <LigneSerieArduino courant={465}/>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Apprendre Arduino (3) : lire et modifier le programme</h2>
        <BoutonsModes mode={mode} setMode={setMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Sans carte et sans risque : <strong>lire</strong> un programme Arduino ligne à ligne, le voir s’exécuter, le <strong>modifier</strong> et corriger les erreurs les plus fréquentes. Pour les élèves et pour les professeurs qui débutent.</div>
      {enGuide && <ChoixParcoursArduino parc={parc} setParc={setParc} nbEleves={E1.length} nbProf={E2.length} etapeEleves={g1.etape} etapeProf={g2.etape}/>}
      {enGuide && <div className="ac-l1">
        <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
        <div className="ac-zone">
          <Banc key={`${parc}-${idx}`} S={S} g={gCour} etroit={etroit} cfg={scene.cfg} apresEditeur={scene.apres || null} pulse={reduitMouvement() ? null : scene.pulse || null}/>
          {idx >= ETAPES.length - 1 && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enDefi && <><div className="ac-zone">
        {AVEC_NOEL && <div role="group" aria-label="Choix du défi" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          <button onClick={() => setQuelDefi('bogue')} aria-pressed={quelDefi === 'bogue'} style={{ ...stylePetitBouton(quelDefi === 'bogue', BLEU), minHeight: 44 }}>Trouver le bogue</button>
          <button onClick={() => setQuelDefi('noel')} aria-pressed={quelDefi === 'noel'} style={{ ...stylePetitBouton(quelDefi === 'noel', '#b91c1c'), minHeight: 44 }}>🎄 Défi de Noël</button></div>}
        {AVEC_NOEL && quelDefi === 'noel' ? <DefiNoel etroit={etroit} noter={noterN} suivi={suiviN}/> : <Defi etroit={etroit} noter={noterS} suivi={suiviS}/>}</div>{panneauHypo}</>}
      {enExplore && <div>
        <div className="ac-zone"><Exploration etroit={etroit}/></div>
        <div style={{ maxWidth: 1100, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
    </div>
  );
}
