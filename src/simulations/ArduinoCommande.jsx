import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useRef, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as P from "./arduinoProgrammeModele";
import * as D from "./arduinoCommandeModele";
import { useTemps } from "./useTempsArduino";
import { useEtroit } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";
import { Editeur, CarteMini, Moniteur, Console } from "./ArduinoProgrammeVues";
import { SvgDeuxSens, SvgCaractere, SvgFinLigne, SvgAvailable, SvgParseInt, SvgContrat } from "./ArduinoSchemasD";
import { FinEnseignantArduino } from "./FinEnseignantArduino";
import { LienArduino } from "./LienArduino";
import { LigneSerieArduino } from "./SerieArduino";

// ====================================================
// SIM 466 — « Apprendre Arduino (4) : piloter la carte depuis l’ordinateur » (première STL, SPCL, chaîne de mesure ; aussi pour les professeurs débutants).
//  Quatrième et dernière simulation de la série (A 462, B 463, C 465, D 466). Jusqu’ici la carte parlait ; ici l’ordinateur lui parle.
//  Modèle : arduinoCommandeModele.js (programme, compilation, exécution d’une commande, format lu par la page « Expériences connectées »).
//  Parcours 1 « Piloter la carte » (13 étapes) : sens de la conversation, caractère et code, fin de ligne, Serial.available et Serial.read,
//  comparaison de caractères, deux commandes et casse, le else qui lit la fin de ligne, parseInt, réglages des deux côtés, format attendu par la page.
//  Parcours 2 « Pour l’enseignant » (5 étapes) : ce que reçoit la carte, toucher la faute (étape interactive), la fin de ligne, le format de la page, la suite.
//  Capacités (jamais affichées ; BO 1STL SPCL, « Chaîne de mesure ») : « Utiliser un microcontrôleur pour afficher la valeur de la mesure » ;
//  « Différencier un signal analogique d’un signal numérique » (les caractères reçus sont des codes).
// ====================================================
const SIM_ID = 466, CLE_P1 = 'ard4-guide-p1', CLE_P2 = 'ard4-guide-p2';
declarerDefis(SIM_ID, [['bogue', 'Trouvez pourquoi la carte ne répond pas']]);
const BLEU = '#0369a1', NB = '\u00a0';
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const DUR_COMPIL = 700, DUR_ENVOI = 2000;
const FINS = Object.entries(D.FINS_NOMS);
const BAUDS = [9600, 115200];

// ---------- un « banc » : programme affiché, programme dans la carte, réglages de l’ordinateur, dernier envoi ----------
const maintenant = () => (typeof performance === 'undefined' ? 0 : performance.now());
function banc({ cfg = {}, carte = null, reglages = {}, saisie = '1', direct = false } = {}) {
  const c = { ...D.CFG0, ...cfg };
  return { cfg: c, carte: carte ? { ...D.CFG0, ...carte } : c, reglages: { fin: 'nl', baudMoniteur: D.BAUD_MONITEUR, ...reglages }, saisie, direct,
    envoi: null, journal: '', base: { led8: 0, led13: 0 }, tele: null, signalee: null, choisie: null, hist: [], nTele: 0, k: 0, trouves: {}, mauvais: null, pasK: -1, formats: {}, suiv: false };
}
const memeProg = (a, b) => D.textes(a).join('\n') === D.textes(b).join('\n');
// changement du programme affiché ; en mode « direct », la carte l’exécute aussitôt (s’il compile)
function chg(s, o) {
  const cfg = { ...s.cfg, ...o };
  if (s.direct && D.compiler(cfg).ok) return { ...s, cfg, carte: cfg, envoi: null, journal: '', base: { led8: 0, led13: 0 }, signalee: null, pasK: -1 };
  return { ...s, cfg, signalee: null };
}
const gestes = maj => ({
  saisie: v => maj(s => ({ ...s, saisie: v })),
  fin: v => maj(s => ({ ...s, reglages: { ...s.reglages, fin: v } })),
  baudM: v => maj(s => ({ ...s, reglages: { ...s.reglages, baudMoniteur: Number(v) } })),
  champ: (c, v) => maj(s => (c === 'baud' ? chg(s, { baud: v }) : s)),
  fixer: o => maj(s => chg(s, o)),
  recharger: cfg => maj(s => ({ ...s, cfg: { ...D.CFG0, ...cfg }, carte: s.carte, signalee: null })),
  envoyer: () => maj(s => {
    const octets = D.octetsEnvoyes(s.saisie, s.reglages.fin);
    if (!octets) return s;
    const res = D.simuler(s.carte, octets, { baudMoniteur: s.reglages.baudMoniteur });
    const prev = s.envoi ? D.etatA(s.envoi.res, Infinity, s.base) : null;
    return { ...s, envoi: { t0: maintenant(), res, texte: s.saisie, fin: s.reglages.fin }, journal: (s.journal || '') + (prev ? prev.sortie : ''), base: prev ? { led8: prev.led8, led13: prev.led13 } : s.base,
      hist: [...s.hist, { texte: s.saisie, fin: s.reglages.fin, baud: s.carte.baud, baudM: s.reglages.baudMoniteur, comprend: res.comprend, evts: res.events.length, allume: D.dureeAllumee(res), cfg: s.carte }] };
  }),
  pas: () => maj(s => ({ ...s, pasK: Math.min(s.pasK + 1, D.passe(s.carte, '1').lignes.length) })),
  reprendre: () => maj(s => ({ ...s, pasK: -1 })),
  lancer: envoyer => maj(s => ({ ...s, tele: { t0: maintenant(), envoyer, c: D.compiler(s.cfg), cfg: { ...s.cfg } }, signalee: null })),
  finTele: t0 => maj(s => {
    if (!s.tele || s.tele.t0 !== t0 || s.tele.fini) return s;
    const tele = { ...s.tele, fini: true }, c = tele.c;
    if (!c.ok) return { ...s, tele, signalee: c.erreur.ligne - 1 };
    if (!tele.envoyer) return { ...s, tele };
    return { ...s, tele, carte: tele.cfg, envoi: null, journal: '', base: { led8: 0, led13: 0 }, nTele: s.nTele + 1, pasK: -1 };
  }),
  choisir: i => maj(s => ({ ...s, choisie: i })),
  vuFormat: id => maj(s => ({ ...s, formats: { ...s.formats, [id]: true } })),
});
// console selon la phase de la compilation et de l’envoi
function consoleDe(tele, now) {
  if (!tele) return { lignes: [], phase: 'repos' };
  const dt = now - tele.t0, c = tele.c;
  if (dt < DUR_COMPIL) return { lignes: [{ t: 'Compilation en cours…', k: 'prog' }], phase: 'compile' };
  if (!c.ok) {
    const e = c.erreur, [l0, ...reste] = D.messagesErreur(e);
    return { lignes: [{ t: l0, k: 'err' }, ...reste.map(t => ({ t, k: /note:/.test(t) ? 'note' : 'err' }))], phase: 'fini', erreur: e };
  }
  if (!tele.envoyer) return { lignes: [{ t: 'Compilation terminée : aucune erreur.', k: 'ok' }], phase: 'fini' };
  if (dt < DUR_ENVOI) return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, { t: 'Téléversement en cours…', k: 'prog' }], phase: 'envoi' };
  return { lignes: [{ t: 'Compilation terminée', k: 'ok' }, { t: 'Téléversement terminé', k: 'ok' }], phase: 'fini' };
}
function enClairDe(e) {
  if (!e) return null;
  const n = e.ligne;
  if (/forbids comparison between pointer and integer/.test(e.msg)) return <>En clair : la ligne {n} compare le caractère c à un <strong>texte</strong> (entre guillemets). Un caractère s’écrit entre <strong>apostrophes</strong>.</>;
  if (/^expected ';' before/.test(e.msg)) return <>En clair : il manque un <strong>point-virgule</strong>. Le compilateur s’en aperçoit en lisant la ligne {n} ; la faute est souvent à la fin de la ligne <strong>juste au-dessus</strong>.</>;
  if (/has no member named/.test(e.msg)) return <>En clair : la ligne {n} utilise un nom de fonction qui n’existe pas. Regardez les <strong>majuscules</strong> : la fonction s’écrit available.</>;
  if (/was not declared in this scope/.test(e.msg)) return <>En clair : la ligne {n} utilise un mot que le compilateur ne connaît pas. Regardez les <strong>majuscules</strong> : l’objet s’appelle Serial.</>;
  return <>En clair : la ligne {n} ne respecte pas l’écriture du langage.</>;
}
// ce que dit chaque ligne (étape « pas à pas » et défi), selon son rôle
const EXPLIQUE = {
  test: 'Serial.available() donne le nombre de caractères arrivés dans le tampon de la carte. Le programme n’entre dans le bloc que s’il y en a au moins un.',
  lecture: 'Serial.read() retire le premier caractère du tampon et le range dans la variable c.',
  cmp1: 'La carte compare le contenu de c au caractère « 1 » (code 49).',
  hi: 'La broche 8 passe à 5 V : la LED s’allume.',
  ecoHi: 'La carte répond : le texte part vers l’ordinateur par la liaison série.',
  cmp0: 'La carte compare c au caractère « 0 » (code 48).',
  lo: 'La broche 8 passe à 0 V : la LED s’éteint.',
  ecoLo: 'La carte répond : le texte part vers l’ordinateur.',
  else: 'else : ce bloc s’exécute pour tout caractère qui n’est pas « 1 ».',
  cmpA: 'La carte compare c au caractère de la ligne.', hiA: 'La broche 13 passe à 5 V : la LED L de la carte s’allume.',
  cmpE: 'La carte compare c au caractère de la ligne.', loE: 'La broche 13 passe à 0 V : la LED L s’éteint.',
  parse: 'parseInt() saute les caractères qui ne sont pas des chiffres, lit les chiffres, et s’arrête au premier non-chiffre ou après 1 s d’attente.',
  hiV: 'La LED s’allume.', delay: 'La carte attend le nombre de millisecondes lu.', loV: 'La LED s’éteint.', ecoV: 'La carte écrit la valeur lue dans le moniteur.',
  begin: 'Serial.begin ouvre la liaison série à la vitesse donnée, en bauds.', pin8: 'La broche 8 devient une sortie.', pin13: 'La broche 13 devient une sortie.',
};
const roleDe = (cfg, i) => Object.entries(D.generer(cfg).roles).find(([, k]) => k === i)?.[0] || null;

// ---------- les caractères reçus, un par un ----------
function Octets({ octets, texte }) {
  if (!octets || !octets.length) return null;
  return (
    <div style={{ ...styleBoite, padding: 8 }} role="group" aria-label={`Caractères reçus par la carte pour le texte ${texte}`}>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Ce que la carte a reçu, caractère par caractère</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {octets.slice(0, 8).map((o, i) => (
          <div key={i} style={{ textAlign: 'center', minWidth: 46 }}>
            <div style={{ borderRadius: 8, padding: '4px 8px', fontFamily: MONO, fontSize: 16, fontWeight: 800, background: o.special ? '#fef3c7' : '#e0f2fe', border: `2px solid ${o.special ? '#d97706' : BLEU}`, color: o.special ? '#b45309' : BLEU }}>{o.nom}</div>
            <div style={{ fontSize: 13, color: KIT.txt2, fontFamily: MONO }}>code {o.code}</div>
          </div>))}
      </div>
    </div>);
}

// ---------- le banc complet (programme, carte, ordinateur) ----------
// cfg : { octets, fins, baudM, champBaud, tele, verif, touch, verdicts, saisie: false pour la masquer, pas, notes }
function Banc({ S, g, cfg, etroit, apresEditeur = null, pulse = null }) {
  useTemps(true);
  const now = maintenant();
  const con = consoleDe(S.tele, now);
  const fini = !!S.tele && !S.tele.fini && (now - S.tele.t0 >= (S.tele.c.ok && S.tele.envoyer ? DUR_ENVOI : DUR_COMPIL));
  useEffect(() => { if (fini) g.finTele(S.tele.t0); }, [fini, S.tele, g]);
  const dansCarte = memeProg(S.cfg, S.carte);
  const lignes = D.generer(S.cfg).lignes;
  const e = S.envoi, t = e ? now - e.t0 : 0;
  const A = e && dansCarte ? D.etatA(e.res, t, S.base) : { led8: S.base.led8, led13: S.base.led13, sortie: '', ligne: null };
  const rouleEncore = !!e && dansCarte && t < e.res.fin + 60;
  const sortie = (S.journal || '') + (e ? D.etatA(e.res, t, S.base).sortie : '');
  const enCours = con.phase === 'compile' || con.phase === 'envoi';
  let courante = null;
  if (cfg.pas && S.pasK >= 0) courante = D.passe(S.carte, '1').lignes[Math.min(S.pasK, D.passe(S.carte, '1').lignes.length - 1)] ?? null;
  else if (rouleEncore && A.ligne != null) courante = A.ligne;
  const signalee = S.signalee != null && S.tele && S.tele.fini && memeProg(S.cfg, S.tele.cfg) ? S.signalee : null;
  const choisieLigne = typeof S.choisie === 'number' ? S.choisie : null;
  const editeur = (
    <Editeur lignes={lignes} etroit={etroit} courante={courante} signalee={signalee} choisie={choisieLigne} verdicts={cfg.verdicts || {}} surLigne={cfg.touch || null}
      champs={cfg.champBaud ? { baud: BAUDS } : {}} onChamp={g.champ} titre={D.FICHIER} pulse={pulse}/>);
  const logiciel = (cfg.tele || cfg.verif) && (
    <div style={{ display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {cfg.verif !== false && <button onClick={() => g.lancer(false)} disabled={enCours} style={{ ...styleBouton(false, '#0f766e'), minHeight: 44 }}>✓ Vérifier le programme</button>}
        {cfg.tele && <button onClick={() => g.lancer(true)} disabled={enCours} className={pulse === 'tele' ? 'ac-pulse' : undefined} style={{ ...styleBouton(true, '#0f766e'), minHeight: 44 }}>→ Téléverser</button>}
      </div>
      <Console lignes={con.lignes} enClair={con.phase === 'fini' && con.erreur ? enClairDe(con.erreur) : null}/>
    </div>);
  const pins = { D8: A.led8 ? 'haut' : 'bas', D7: 'libre', D13: S.carte.deux ? (A.led13 ? 'haut' : 'bas') : 'libre' };
  const carte = <CarteMini pins={pins} eclat={A.led8} tx={rouleEncore && A.sortie !== ''} rx={rouleEncore} etroit={etroit}/>;
  const avis = !S.direct && !dansCarte && cfg.tele && <div className="ac-o-avis" role="status" style={{ fontSize: 13.5, color: '#b45309', fontWeight: 700, margin: '0 2px' }}>Ce programme n’est pas encore dans la carte : la carte exécute encore l’ancien. Téléversez-le.</div>;
  // observations sur le dernier envoi (rien qui explique : seulement ce qu’on a vu)
  const notes = [];
  if (e && cfg.notes !== false && dansCarte) {
    if (!e.res.comprend && S.carte.baud !== S.reglages.baudMoniteur) notes.push(`La carte écoute à ${S.carte.baud} bauds, le moniteur parle à ${S.reglages.baudMoniteur} bauds : la carte n’a rien reconnu.`);
    if (e.res.comprend && !rouleEncore && e.res.events.length === 0 && S.carte.mode === 'led') notes.push('La carte n’a pas réagi : ni LED, ni message.');
    if (e.res.comprend && !rouleEncore && e.res.events.length === 0 && S.carte.mode === 'valeur') notes.push('La carte n’a pas réagi.');
    const dur = D.dureeAllumee(e.res);
    if (e.res.comprend && !e.res.inondation && S.carte.mode === 'led' && dur > 0 && dur < 40 && !rouleEncore) notes.push(`La LED n’est restée allumée qu’environ ${String(Math.round(dur * 10) / 10).replace('.', ',')}${NB}ms : trop court pour l’œil.`);
    if (e.res.inondation) notes.push('Le moniteur reçoit des « LED eteinte » sans arrêt, même sans rien envoyer.');
    if (e.res.attenteDelai && !rouleEncore) notes.push('La carte a attendu 1 s la fin du nombre avant de réagir.');
  }
  const blocCarte = <div className="ac-o-carte" style={{ ...styleBoite, padding: 6 }}>{carte}
    {notes.length > 0 && <div role="status" style={{ fontSize: 13.5, color: '#b45309', margin: '4px 6px 2px', lineHeight: 1.45 }}>{notes.map(n => <div key={n}>{n}</div>)}</div>}</div>;
  const saisie = cfg.saisie !== false && { valeur: S.saisie, onValeur: g.saisie, fin: S.reglages.fin, onFin: g.fin, onEnvoyer: g.envoyer, fins: cfg.fins ? FINS : null, pulse: pulse === 'saisie' };
  const reglBaud = cfg.baudM && <label style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>Vitesse du moniteur
    <select value={S.reglages.baudMoniteur} onChange={ev => g.baudM(ev.target.value)} style={{ width: 'auto', minHeight: 42, fontSize: 15, maxWidth: '100%' }}>{BAUDS.map(b => <option key={b} value={b}>{b} bauds</option>)}</select></label>;
  const moniteur = cfg.saisie !== false || cfg.moniteur
    ? <div className="ac-o-mon" style={{ display: 'grid', gap: 6 }}>
      <Moniteur texte={sortie} baud={S.reglages.baudMoniteur} etroit={etroit} saisie={saisie || null} info={sortie === '' && !S.envoi ? 'Rien n’est encore arrivé. Tapez un texte, puis touchez Envoyer.' : null}/>
      {reglBaud}
      {cfg.octets && e && <Octets octets={e.res.octets} texte={e.texte}/>}
    </div> : null;
  const stepper = cfg.pas && (
    <div className="ac-o-lect" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={g.pas} className={pulse === 'pas' ? 'ac-pulse' : undefined} style={{ ...styleBouton(true, '#c2410c'), minHeight: 44 }}>Pas suivant ▶</button>
        <button onClick={g.reprendre} style={{ ...styleBouton(false, '#334155'), minHeight: 44 }}>Recommencer</button></div>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>
        {S.pasK < 0 ? <>Le caractère « 1 » vient d’arriver dans le tampon de la carte. Touchez « Pas suivant » : la carte exécute une ligne à la fois.</>
          : <>Variable <strong style={{ fontFamily: MONO }}>c</strong> : {S.pasK >= 1 ? <strong style={{ fontFamily: MONO }}>{"'1'"} (code 49)</strong> : 'pas encore lue'}</>}
      </div>
      {courante != null && <div role="status" style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}><strong>Ligne {courante + 1}</strong> : {EXPLIQUE[roleDe(S.carte, courante)] || 'La carte lit cette ligne.'}</div>}
    </div>);
  return (
    <div className="ac-banc">
      <div className="ac-code">
        <div className="ac-o-code">{editeur}</div>
        {apresEditeur && <div className="ac-o-apres">{apresEditeur}</div>}
        {avis}
        {logiciel && <div className="ac-o-logi">{logiciel}</div>}
      </div>
      <div className="ac-carte">
        {stepper}{blocCarte}{moniteur}
      </div>
    </div>);
}

// ---------- le « contrat » avec la page « Expériences connectées » ----------
const EXPL_FORMAT = {
  'ok-pv': 'Deux nombres séparés par un point-virgule : la page trace ces deux colonnes.',
  'ok-virgule-dec': 'Avec un point-virgule comme séparateur, la virgule décimale est acceptée.',
  'ok-titres': 'Une ligne de mots séparés par un point-virgule est lue comme les titres des colonnes. On l’envoie une fois, dans setup().',
  'ok-nommees': 'Des valeurs nommées « nom:valeur » sont lues comme une mesure ; les noms deviennent les titres des colonnes.',
  'ok-mot-deux-points': 'Un mot, deux-points, puis un nombre : la page lit une valeur nommée.',
  'ko-virgule-sep': 'La virgule sert ici de séparateur et de virgule décimale : la page lit trois colonnes au lieu de deux. Avec des virgules décimales, il faut séparer par un point-virgule.',
  'ko-egal': 'Le signe = n’est pas celui que la page attend : la ligne est affichée comme du texte, sans courbe.',
  'ko-mots': 'Des mots suivis d’un signe = : la page affiche la ligne comme du texte, sans courbe.',
  'ko-unite': 'Un nombre suivi de « °C » : la page voit un mot dans la ligne et l’affiche comme du texte. L’unité va dans le titre de la colonne, pas dans chaque mesure.',
};
const fr = x => String(x).replace('.', ',');
function decritPage(ligne) {
  const r = D.lirePage(ligne);
  if (r.type === 'titres') return `Ligne de titres : ${r.titres.join(' | ')}`;
  if (r.type === 'mesure') return r.noms ? `Mesure : ${r.noms.map((n, i) => `${n} = ${fr(r.v[i])}`).join(' ; ')}` : `Mesure à ${r.v.length} colonne${r.v.length > 1 ? 's' : ''} : ${r.v.map(fr).join(' ; ')}`;
  return 'Texte affiché dans « La carte dit » : pas de courbe.';
}
function Contrat({ g, etroit }) {
  const [id, setId] = useState(null);
  const f = id ? D.formatPage(id) : null, bon = id && id.startsWith('ok');
  const choisir = k => { setId(k); g.vuFormat(k); };
  return (
    <div style={{ ...styleBoite, padding: 10, display: 'grid', gap: 8 }}>
      <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.5 }}>Touchez un format de ligne : on voit le programme qui l’envoie, puis ce que la page « Expériences connectées » en fait.</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {D.FORMATS.map(x => <button key={x.id} onClick={() => choisir(x.id)} aria-pressed={id === x.id}
          style={{ ...stylePetitBouton(id === x.id, BLEU), minHeight: 44, fontFamily: MONO, fontSize: etroit ? 13.5 : 14.5 }}>{x.ligne}</button>)}
      </div>
      {f && <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <div style={{ borderRadius: 10, border: '2px solid #334155', background: 'white', padding: '6px 10px', fontFamily: MONO, fontSize: etroit ? 13 : 14.5, lineHeight: 1.5, overflowWrap: 'anywhere' }}>{f.prog.map((l, i) => <div key={i}>{l}</div>)}</div>
        <div style={{ borderRadius: 10, border: '2px solid #334155', background: '#0f172a', color: '#a7f3d0', padding: '6px 10px', fontFamily: MONO, fontSize: 14.5, overflowWrap: 'anywhere' }}>Ligne reçue par la page : {f.ligne}</div>
        <div role="status" style={{ borderRadius: 10, padding: '8px 10px', fontSize: 14.5, lineHeight: 1.55, color: KIT.txt, background: bon ? '#f0fdf4' : '#fef2f2', border: `2px solid ${bon ? '#16a34a' : '#dc2626'}` }}>
          <strong>{bon ? '✓ ' : '✗ '}{decritPage(f.ligne)}</strong><div>{EXPL_FORMAT[f.id]}</div></div>
      </div>}
    </div>);
}

// ---------- états de départ ----------
const initBogue = (id, extra = {}) => {
  const b = D.bogue(id), compile = D.compiler(b.cfg).ok;
  return { ...banc({ cfg: b.cfg, carte: compile ? b.cfg : D.CFG0, reglages: b.reglages, saisie: b.envoi }), fault: id, verifie: false, ok: false, corr: false, ...extra };
};
const BOGUES_DEFI = D.BOGUES.map(b => b.id);
const SEQ_PROF = ['guillemets', 'egal0', 'ifelse', 'baud-moniteur'];
const DIT_PROF = {
  guillemets: '« Le logiciel refuse de compiler et je ne comprends pas pourquoi. »',
  egal0: '« J’envoie 1 et il ne se passe rien. »',
  ifelse: '« La LED s’allume une milliseconde, puis s’éteint. »',
  'baud-moniteur': '« Mon programme est bon, mais la carte ne répond pas. »',
};
const NOMS_ERR = { guillemets: 'guillemets au lieu d’apostrophes', pv: 'point-virgule oublié', majuscule: 'Serial.Available avec une majuscule', 'serial-min': 'serial.read avec une minuscule' };

// choix d'un réglage de l'ordinateur comme « ligne fautive » (défi et étape enseignant)
function ChoixReglage({ choisie, onChoix, verdicts = {} }) {
  const o = [['reglage:baud', 'Réglage : vitesse du moniteur'], ['reglage:fin', 'Réglage : fin de ligne']];
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {o.map(([k, n]) => <button key={k} onClick={() => onChoix(k)} aria-pressed={choisie === k}
        style={{ ...stylePetitBouton(choisie === k, verdicts[k] === 'ok' ? '#15803d' : verdicts[k] === 'ko' ? '#dc2626' : '#7c2d12'), minHeight: 44 }}>{n}</button>)}
    </div>);
}

// ---------- exploration ----------
function Exploration({ etroit }) {
  const [S, setS] = useState(() => ({ ...banc({ cfg: { echo: true } }), err: '' }));
  const [g] = useState(() => gestes(f => setS(f)));
  const [touche, setTouche] = useState(false);
  const T = f => { setTouche(true); f(); };
  const sel = { minHeight: 42, fontSize: 15, maxWidth: '100%', width: 'auto' };
  const lab = { fontSize: 13.5, fontWeight: 700, color: KIT.txt2, display: 'grid', gap: 2 };
  const val = S.cfg;
  const panneau = (
    <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start' }}>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Choisissez les réglages et les lignes du programme, <strong>téléversez</strong>, puis envoyez un texte à la carte depuis le moniteur.</div>
      <label style={lab}>Ce que la carte lit
        <select value={val.mode} onChange={e => T(() => g.fixer({ mode: e.target.value }))} style={sel}>
          <option value="led">un caractère : 1 allume, 0 éteint</option><option value="valeur">un nombre : durée en ms (parseInt)</option></select></label>
      {val.mode === 'led' && <>
        <label style={lab}>Comparaison du caractère reçu
          <select value={val.cmp} onChange={e => T(() => g.fixer({ cmp: e.target.value, faute: null }))} style={sel} disabled={!!S.err}>
            <option value="'1'">{"c == '1'  (caractère)"}</option><option value="1">{'c == 1  (nombre)'}</option><option value={'"1"'}>{'c == "1"  (texte)'}</option><option value="= '1'">{"c = '1'  (un seul =)"}</option></select></label>
        <label style={lab}>Avec le caractère « 0 »
          <select value={val.struct} onChange={e => T(() => g.fixer({ struct: e.target.value }))} style={sel}>
            <option value="deuxif">un second if (c == '0')</option><option value="ifelse">un else (tout le reste éteint)</option></select></label>
        <label style={lab}>Test Serial.available()
          <select value={val.test} onChange={e => T(() => g.fixer({ test: e.target.value }))} style={sel}>
            <option value="ok">available() &gt; 0</option><option value="absent">pas de test</option><option value="egal0">available() == 0</option></select></label>
        <label style={lab}>Lecture
          <select value={val.lecture} onChange={e => T(() => g.fixer({ lecture: e.target.value }))} style={sel}>
            <option value="c">une fois, dans la variable c</option><option value="double">read() appelé à chaque test</option></select></label>
        <label style={lab}>Seconde LED (broche 13, LED L de la carte)
          <select value={val.deux ? val.lettre : ''} onChange={e => T(() => (e.target.value ? g.fixer({ deux: true, lettre: e.target.value }) : g.fixer({ deux: false })))} style={sel}>
            <option value="">pas de seconde LED</option><option value="a">« a » allume, « e » éteint</option><option value="A">« A » allume, « E » éteint</option></select></label>
      </>}
      <label style={lab}>Introduire une erreur de compilation
        <select value={S.err} onChange={e => T(() => setS(s => ({ ...s, err: e.target.value, cfg: { ...s.cfg, faute: ['pv', 'majuscule', 'serial-min'].includes(e.target.value) ? e.target.value : null, cmp: e.target.value === 'guillemets' ? '"1"' : s.cfg.cmp === '"1"' ? "'1'" : s.cfg.cmp } })))} style={sel}>
          <option value="">aucune</option>{Object.entries(NOMS_ERR).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <button onClick={() => T(() => setS(() => ({ ...banc({ cfg: { echo: true } }), err: '' })))} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>Programme de départ</button>
    </div>);
  return (
    <div>
      {!touche && <div style={{ fontSize: 14.5, color: KIT.txt, margin: '0 0 8px', fontWeight: 700 }}><span className="ac-pulse" aria-hidden="true" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 10, background: '#f97316', marginRight: 8 }}/>Envoyez « 1 » avec « Envoyer », puis changez un réglage et recommencez.</div>}
      <Banc S={S} g={g} etroit={etroit} apresEditeur={panneau}
        cfg={{ tele: true, verif: true, moniteur: true, saisie: true, fins: true, baudM: true, octets: true, champBaud: true }}/>
    </div>);
}

// ---------- défi « trouvez pourquoi la carte ne répond pas » ----------
function Defi({ etroit, noter, suivi }) {
  const [S, setS] = useState(() => initBogue(D.tirage()));
  const [g] = useState(() => gestes(f => setS(f)));
  const b = D.bogue(S.fault);
  const nouveau = () => setS(s => initBogue(D.tirage(Math.random, s.fault)));
  const bonne = c => (typeof c === 'number' ? b.fautives.includes(c) : c === `reglage:${b.reglage}`);
  const verifier = () => { const ok = bonne(S.choisie); setS(s => ({ ...s, verifie: true, ok })); noter(ok); };
  const choisir = c => setS(s => (s.verifie && s.ok ? s : { ...s, choisie: c, verifie: false, corr: false }));
  const montre = S.verifie && (S.ok || S.corr);
  const verdicts = S.verifie ? (montre ? Object.fromEntries(b.fautives.map(i => [i, 'ok'])) : (typeof S.choisie === 'number' ? { [S.choisie]: 'ko' } : {})) : {};
  const vReg = S.verifie ? (montre && b.reglage ? { [`reglage:${b.reglage}`]: 'ok' } : typeof S.choisie === 'string' ? { [S.choisie]: 'ko' } : {}) : {};
  const nomChoix = S.choisie == null ? 'aucune' : typeof S.choisie === 'number' ? `ligne ${S.choisie + 1}` : S.choisie === 'reglage:baud' ? 'réglage de la vitesse du moniteur' : 'réglage de la fin de ligne';
  return (
    <div className="ac-defi">
      <div style={styleBoite}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : trouvez pourquoi la carte ne répond pas</div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>Ce qu’on voulait : <em>{b.intention}</em> Ce qu’on constate : <strong>{b.symptome}</strong>{' '}
          Le texte à envoyer est déjà tapé : essayez-le, puis <strong>touchez la ligne fautive</strong> du programme, ou le <strong>réglage</strong> fautif de l’ordinateur, et validez.</div>
        <IndiceDefi>Commencez par « Vérifier le programme ». Sans message, envoyez le texte et comparez avec ce qu’on voulait : la carte a-t-elle reçu ce qu’on croit (regardez les caractères reçus) ? La vitesse et la fin de ligne comptent autant que les lignes du programme.</IndiceDefi>
        <div style={{ fontSize: 14, color: KIT.txt, marginTop: 8 }}>Choix : <strong>{nomChoix}</strong></div>
        <div style={{ marginTop: 6 }}><ChoixReglage choisie={S.choisie} onChoix={choisir} verdicts={vReg}/></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          <button onClick={verifier} disabled={S.choisie == null} style={styleBouton(true, '#15803d')}>Valider mon choix</button>
          <button onClick={nouveau} style={styleBouton(false)}><Pic n="refresh"/>Nouveau cas</button>
          {S.verifie && !S.ok && <button onClick={() => setS(s => ({ ...s, corr: !s.corr }))} style={styleBouton(false, '#b45309')}>{S.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
        </div>
        {S.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: S.ok ? '#15803d' : '#dc2626' }}>
          {S.ok ? '✓ Bien vu !' : `✗ Ce n’est pas là : ${nomChoix}. ${b.type === 'syntaxe' ? 'Le logiciel refuse de compiler : lisez le message, la faute est sur la ligne signalée ou juste au-dessus.' : 'Envoyez le texte, regardez les caractères reçus et ce que fait la carte, puis cherchez ce qui ne colle pas.'}`}</div>}
        {montre && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
          <strong>{b.type === 'syntaxe' ? 'Erreur de compilation' : b.type === 'reglage' ? 'Mauvais réglage de l’ordinateur' : 'Erreur de logique'}{b.fautives.length ? `, ligne ${b.fautives[0] + 1}` : ''}.</strong> {b.expl}</div>}
        <SuiviDefi cle={`${SIM_ID}:defi.bogue`} etat={suivi}/>
      </div>
      <Banc S={S} g={g} etroit={etroit}
        cfg={{ verif: true, moniteur: true, saisie: true, fins: true, baudM: true, octets: true, touch: i => choisir(i), verdicts }}/>
    </div>);
}

function fraicheDe(idE) {
  switch (idE) {
    case 'sens': case 'caractere': case 'fin': return banc({ reglages: { fin: 'aucune' } });
    case 'pas': case 'bilan': case 'prof0': return banc();
    case 'sans': return banc({ cfg: { struct: 'ifelse', test: 'absent' }, direct: true, reglages: { fin: 'aucune' } });
    case 'completer': return banc({ cfg: { cmp: '"1"' } });
    case 'deux': return banc({ cfg: { deux: true, lettre: 'a' }, direct: true, saisie: 'a' });
    case 'else': return banc({ cfg: { struct: 'ifelse' }, direct: true });
    case 'parseint': return banc({ cfg: { mode: 'valeur' }, direct: true, saisie: '500', reglages: { fin: 'aucune' } });
    case 'reglages': return banc();
    case 'prof1': return initBogue(SEQ_PROF[0], { k: 0, trouves: {} });
    case 'prof2': return banc({ cfg: { mode: 'valeur' }, direct: true, saisie: '500' });
    default: return banc();
  }
}

export function SimulationArduinoCommande() {
  const [viaLienProf, setViaLienProf] = useState(() => { try { return new URLSearchParams(window.location.search).get('parcours') === 'enseignant'; } catch { return false; } });
  const [mode, setMode] = useState(() => (viaLienProf ? 'guide' : modeOuverture(CLE_P1)));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi();
  const [parcStocke, setParcStocke] = useEtatPersistant('ard4-parcours-choix', 1);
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

  const IDS1 = ['sens', 'caractere', 'fin', 'pas', 'sans', 'completer', 'deux', 'else', 'parseint', 'reglages', 'contrat', 'bilan'];
  const idE = parc === 1 ? IDS1[Math.min(g1.etape, IDS1.length - 1)] : `prof${Math.min(g2.etape, 4)}`;
  const S = loc.pour === idE ? loc : { ...fraicheDe(idE), pour: idE };
  if (loc.pour !== idE) setLoc({ ...fraicheDe(idE), pour: idE });
  const [gCour] = useState(() => gestes(f => setLoc(l => ({ ...f(l), pour: l.pour }))));
  const maj = f => setLoc(l => ({ ...f(l.pour === idE ? l : { ...fraicheDe(idE), pour: idE }), pour: idE }));
  const hist = S.hist || [];
  const nbTrouves = Object.keys(S.trouves || {}).length;
  const kSeq = Math.min(S.k || 0, SEQ_PROF.length - 1), bSeq = D.bogue(SEQ_PROF[kSeq]);
  const nbFormats = Object.keys(S.formats || {}).length;
  const aEnvoye = t => hist.some(h => h.texte === t);

  // étape enseignant : toucher la faute
  const toucher = c => maj(s => {
    const b = D.bogue(SEQ_PROF[kSeq]);
    const bon = typeof c === 'number' ? b.fautives.includes(c) : c === `reglage:${b.reglage}`;
    return bon ? { ...s, choisie: c, trouves: { ...s.trouves, [b.id]: true }, mauvais: null } : { ...s, choisie: c, mauvais: c };
  });
  const suivantSeq = () => maj(s => ({ ...initBogue(SEQ_PROF[kSeq + 1], { k: kSeq + 1, trouves: s.trouves }) }));
  const trouveCourant = !!(S.trouves || {})[bSeq.id];
  const blocFaute = (
    <div role="status" style={{ ...styleBoite, marginTop: 8, fontSize: 14, lineHeight: 1.55, color: KIT.txt }}>
      <div style={{ fontWeight: 700 }}>Programme {kSeq + 1} sur {SEQ_PROF.length} · trouvés : {nbTrouves}</div>
      <div style={{ marginTop: 4 }}>L’élève vous appelle : <em>{DIT_PROF[bSeq.id]}</em></div>
      {trouveCourant ? <div style={{ marginTop: 6 }}><div style={{ color: '#15803d', fontWeight: 700 }}>✓ C’est bien là.</div><div>{bSeq.expl}</div></div>
        : S.mauvais != null ? <div style={{ marginTop: 6, color: '#b45309' }}>Ce n’est pas là. {bSeq.type === 'syntaxe' ? 'Touchez « Vérifier le programme » et lisez le numéro de ligne du message.' : 'Envoyez le texte, regardez les caractères reçus, et comparez avec ce qu’on voulait.'}</div>
          : <div style={{ marginTop: 6 }}>Essayez d’abord : « Vérifier le programme », ou « Envoyer ». Puis touchez la ligne ou le réglage fautif.</div>}
      {trouveCourant && kSeq < SEQ_PROF.length - 1 && <button onClick={suivantSeq} style={{ ...styleBouton(true, '#7c2d12'), marginTop: 8 }}>Programme suivant ▶</button>}
    </div>);
  const vProf = trouveCourant ? { ...Object.fromEntries(bSeq.fautives.map(i => [i, 'ok'])) } : typeof S.mauvais === 'number' ? { [S.mauvais]: 'ko' } : {};
  const vRegProf = trouveCourant && bSeq.reglage ? { [`reglage:${bSeq.reglage}`]: 'ok' } : typeof S.mauvais === 'string' ? { [S.mauvais]: 'ko' } : {};

  const boutonsStruct = (cle, liste) => (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {liste.map(([v, l]) => <button key={l} onClick={() => gCour.fixer({ [cle]: v })} aria-pressed={S.cfg[cle] === v} style={{ ...stylePetitBouton(S.cfg[cle] === v, '#7c3aed'), minHeight: 44 }}>{l}</button>)}</div>);

  const scene = (() => {
    const base = { moniteur: true, saisie: true };
    switch (idE) {
      case 'sens': return { cfg: { ...base, fins: false }, pulse: hist.length ? null : 'saisie' };
      case 'caractere': return { cfg: { ...base, octets: true } };
      case 'fin': return { cfg: { ...base, fins: true, octets: true } };
      case 'pas': return { cfg: { ...base, pas: true, octets: true }, pulse: S.pasK < 0 ? 'pas' : null };
      case 'sans': return { cfg: { ...base }, apres: boutonsStruct('test', [['absent', 'Sans test available()'], ['ok', 'Avec le test available() > 0']]) };
      case 'completer': return { cfg: { ...base, tele: true, verif: true }, pulse: S.nTele ? null : 'tele', apres: boutonsStruct('cmp', [["'1'", "c == '1'"], ['1', 'c == 1'], ['"1"', 'c == "1"'], ["= '1'", "c = '1'"]]) };
      case 'deux': return { cfg: { ...base, octets: true }, apres: boutonsStruct('lettre', [['a', 'Le programme attend « a »'], ['A', 'Le programme attend « A »']]) };
      case 'else': return { cfg: { ...base, fins: true, octets: true }, apres: boutonsStruct('struct', [['ifelse', 'Avec else'], ['deuxif', 'Avec un second if']]) };
      case 'parseint': return { cfg: { ...base, fins: true, octets: true } };
      case 'reglages': return { cfg: { ...base, tele: true, verif: false, baudM: true, champBaud: true, octets: true } };
      case 'bilan': return { cfg: { ...base, fins: true, octets: true } };
      case 'prof0': return { cfg: { ...base, fins: true, octets: true, baudM: true } };
      case 'prof1': return { cfg: { verif: true, ...base, fins: true, baudM: true, octets: true, touch: i => toucher(i), verdicts: vProf }, apres: <><ChoixReglage choisie={S.choisie} onChoix={toucher} verdicts={vRegProf}/>{blocFaute}</> };
      case 'prof2': return { cfg: { ...base, fins: true, octets: true } };
      default: return { cfg: { ...base } };
    }
  })();
  const contratSeul = idE === 'contrat' || idE === 'prof3';

  const E1 = [
    { id: 'sens', titre: 'La conversation va dans les deux sens',
      retenirTitre: 'Deux sens de conversation',
      retenir: <><SvgDeuxSens/><ul style={ULS}>
        <li>Carte → ordinateur : <strong>Serial.print</strong>. Ordinateur → carte : le champ du moniteur et <strong>Serial.read</strong>.</li>
        <li>Même fil USB, même vitesse en bauds des deux côtés.</li></ul></>,
      texte: <>Jusqu’ici la carte <strong>parlait</strong> : elle envoyait ses mesures à l’ordinateur. Ici, l’ordinateur lui <strong>parle</strong> aussi, par le même câble USB. Le programme de droite attend des ordres : le caractère <strong>1</strong> allume la LED de la broche 8, le caractère <strong>0</strong> l’éteint, et la carte répond dans le moniteur. Tapez 1, touchez <strong>Envoyer</strong>, puis faites de même avec 0.</>,
      tache: { type: 'action', ok: (aEnvoye('1') && aEnvoye('0')) || !!g1.reussies?.[0], consigne: aEnvoye('1') && aEnvoye('0') ? '✓ Vous avez allumé puis éteint la LED depuis l’ordinateur.' : 'Envoyez 1, puis 0, avec le bouton « Envoyer ».', attente: aEnvoye('1') && aEnvoye('0') ? null : 'Touchez Envoyer.' } },
    { id: 'caractere', titre: 'La carte reçoit un caractère, pas un nombre',
      retenirTitre: 'Un caractère a un code',
      retenir: <><SvgCaractere/><ul style={ULS}>
        <li>Ce qui arrive est le <strong>caractère « 1 »</strong>, de code 49, pas le nombre 1.</li>
        <li>Un caractère s’écrit entre <strong>apostrophes</strong> : {"'1'"}.</li></ul></>,
      texte: <>Sous le moniteur, la carte affiche <strong>chaque caractère reçu</strong> avec son code. Ce que l’ordinateur envoie, ce sont des codes : celui du caractère « 1 » est 49, celui de « 0 » est 48. Le programme compare donc le caractère reçu à <strong>{"'1'"}</strong> (entre apostrophes), pas au nombre 1. Envoyez « 1 » et regardez ce que la carte a reçu.</>,
      tache: { type: 'qcm', q: 'Quand on envoie « 1 », que reçoit exactement la carte ?', ordreFixe: true, bonne: 2, bloque: aEnvoye('1') ? null : 'Envoyez 1 depuis le moniteur.',
        options: ['le nombre entier un, donc la valeur 1', 'un signal de 1 volt sur la broche 8', 'le caractère « 1 », de code 49 en ASCII', 'le mot « un », écrit en toutes lettres'],
        expl: 'La carte reçoit des octets : ici l’octet 49, qui est le code du caractère « 1 ». Le nombre un n’arrive pas tel quel ; il faut comparer à \'1\' ou convertir.',
        indice: 'Regardez la case sous le moniteur : quel nombre est écrit sous « 1 » ?' } },
    { id: 'fin', titre: 'La fin de ligne est un caractère aussi',
      retenirTitre: 'La fin de ligne s’envoie aussi',
      retenir: <><SvgFinLigne/><ul style={ULS}>
        <li>Le menu du moniteur ajoute, ou non, un caractère de <strong>fin de ligne</strong> après le texte.</li>
        <li>« Nouvelle ligne » ajoute un caractère ; « Les deux » en ajoute deux.</li></ul></>,
      texte: <>À côté du bouton Envoyer, un menu décide de ce qui est <strong>ajouté</strong> au texte : rien, un « Nouvelle ligne », un « Retour chariot », ou les deux. Ces caractères invisibles voyagent comme les autres. Changez le menu, envoyez « 1 », et comptez les caractères reçus.</>,
      tache: { type: 'qcm', q: 'On envoie « 1 » avec « Nouvelle ligne ». Combien de caractères la carte reçoit-elle ?', ordreFixe: true, bonne: 1, bloque: hist.some(h => h.texte === '1' && h.fin === 'nl') ? null : 'Choisissez « Nouvelle ligne », envoyez 1, et regardez.',
        options: ['Un seul : le caractère « 1 »', 'Deux : « 1 » puis un caractère de fin', 'Trois : « 1 », puis deux caractères de fin', 'Aucun avant d’avoir touché la touche Entrée'],
        expl: 'Le « 1 » et le caractère de fin de ligne (NL, code 10) sont envoyés ensemble : la carte reçoit deux caractères. La fin de ligne n’est pas invisible pour la carte.',
        indice: 'Comptez les cases sous le moniteur après l’envoi.' } },
    { id: 'pas', titre: 'Pas à pas : que fait la carte du « 1 » ?',
      texte: <>Le « 1 » vient d’arriver dans la mémoire de réception de la carte. À chaque <strong>Pas suivant</strong>, elle exécute une ligne : <strong>Serial.available()</strong> dit combien de caractères attendent ; <strong>Serial.read()</strong> en retire <strong>un</strong> et le range dans la variable c ; puis la comparaison décide. Avancez jusqu’à la fin du tour.</>,
      tache: { type: 'action', ok: S.pasK >= D.passe(S.carte, '1').lignes.length - 1 || !!g1.reussies?.[3], consigne: S.pasK >= D.passe(S.carte, '1').lignes.length - 1 ? '✓ Le caractère a été lu, comparé, puis la LED a obéi.' : 'Touchez « Pas suivant » jusqu’à la fin du tour.', attente: S.pasK >= D.passe(S.carte, '1').lignes.length - 1 ? null : 'Pas suivant.' } },
    { id: 'sans', titre: 'Sans available() : la carte lit dans le vide',
      retenirTitre: 'Lire seulement s’il y a quelque chose',
      retenir: <><SvgAvailable/><ul style={ULS}>
        <li><strong>Serial.available()</strong> : nombre de caractères en attente.</li>
        <li><strong>Serial.read()</strong> retire un caractère ; s’il n’y en a pas, il donne -1.</li></ul></>,
      texte: <>La carte repasse dans loop() des milliers de fois par seconde, même quand l’ordinateur n’envoie rien. Sans le test <strong>available() &gt; 0</strong>, elle lit quand même : <strong>Serial.read()</strong> renvoie alors -1, qui n’est pas un caractère reçu. Le programme de droite n’a pas ce test, et il a un else. Envoyez « 1 » et regardez le moniteur, puis remettez le test.</>,
      tache: { type: 'qcm', q: 'Sans test, que renvoie Serial.read() quand rien n’est arrivé ?', ordreFixe: true, bonne: 3, bloque: hist.some(h => h.cfg.test === 'absent') ? null : 'Envoyez 1 avec le programme sans test.',
        options: ['0, le caractère nul, qui ne fait rien', 'rien : la carte attend qu’un caractère arrive', 'une erreur : le programme s’arrête aussitôt', '-1, valeur qui n’est pas un caractère reçu'],
        expl: 'D’après la documentation Arduino, read() renvoie -1 s’il n’y a rien à lire. Le else s’exécute alors à chaque tour : le moniteur se remplit sans arrêt de « LED eteinte ».',
        indice: 'Que fait le else à chaque tour de loop() quand c ne vaut pas \'1\' ?' } },
    { id: 'completer', titre: 'Compléter la ligne de comparaison',
      texte: <>Ce programme ne compile pas : la comparaison est mal écrite. À vous de choisir, parmi les quatre écritures proposées, celle qui compare bien le <strong>caractère reçu</strong> au <strong>caractère « 1 »</strong>. Essayez-les : <strong>Vérifier</strong> ou <strong>Téléverser</strong> montre ce que dit le logiciel, puis envoyez « 1 ».</>,
      tache: { type: 'action', ok: hist.some(h => h.cfg.cmp === "'1'" && h.evts > 0) || !!g1.reussies?.[5], consigne: hist.some(h => h.cfg.cmp === "'1'" && h.evts > 0) ? '✓ c == \'1\' : on compare un caractère à un caractère.' : 'Choisissez la bonne comparaison, téléversez, puis envoyez 1.', attente: 'Téléverser, puis Envoyer.' } },
    { id: 'deux', titre: 'Deux commandes, et les majuscules comptent',
      texte: <>On ajoute une seconde commande : « a » allume la petite LED <strong>L</strong> de la carte (broche 13), « e » l’éteint. Pour la carte, <strong>a</strong> et <strong>A</strong> sont deux caractères différents (codes 97 et 65). Envoyez « a », puis « A » (le programme attend la lettre choisie ci-dessous).</>,
      tache: { type: 'qcm', q: 'Le programme attend « A ». Vous envoyez « a ». Que fait la carte ?', ordreFixe: true, bonne: 0, bloque: hist.length >= 2 ? null : 'Choisissez la lettre attendue, envoyez a et A, et regardez.',
        options: ['Rien : « a » et « A » diffèrent pour la carte', 'Elle change « a » en « A » avant de comparer', 'Elle affiche une erreur dans le moniteur série', 'Elle allume la LED, mais moins fort qu’avec « A »'],
        expl: 'Les codes de « a » (97) et de « A » (65) diffèrent : la comparaison est fausse et la carte ne fait rien. Il n’y a aucune conversion automatique.',
        indice: 'Comparez les codes affichés sous le moniteur avec ceux du programme.' } },
    { id: 'else', titre: 'Le else lit aussi la fin de ligne',
      texte: <>Avec un <strong>else</strong>, tout caractère qui n’est pas « 1 » éteint la LED. Mettez le menu sur <strong>Nouvelle ligne</strong> et envoyez « 1 » : la carte reçoit deux caractères, et le second passe lui aussi dans le programme. Essayez avec else, puis avec un second if (c == {"'0'"}).</>,
      tache: { type: 'qcm', q: 'Avec else, pourquoi la LED s’éteint-elle presque aussitôt après « 1 » plus la fin de ligne ?', ordreFixe: true, bonne: 2, bloque: hist.some(h => h.cfg.struct === 'ifelse' && h.fin !== 'aucune') ? null : 'Gardez « Avec else », une fin de ligne, et envoyez 1.',
        options: ['Le moniteur envoie un 0 en plus, sans le dire', 'La carte éteint la LED après une seconde exactement', 'La fin de ligne n’est pas « 1 », donc le else s’exécute', 'Le else s’exécute toujours, même après un caractère « 1 »'],
        expl: 'La fin de ligne est un caractère reçu qui n’est pas \'1\' : else l’éteint une milliseconde après. Avec un second if sur \'0\', ce caractère n’est pas pris en compte.',
        indice: 'Combien de caractères la carte a-t-elle reçus ? Que fait else pour le second ?' } },
    { id: 'parseint', titre: 'Lire un nombre : parseInt',
      retenirTitre: 'parseInt lit un nombre, et attend',
      retenir: <><SvgParseInt/><ul style={ULS}>
        <li><strong>parseInt()</strong> lit les chiffres jusqu’au premier non-chiffre.</li>
        <li>Sans fin de ligne, il attend 1 s (délai par défaut) avant de conclure.</li></ul></>,
      texte: <>Pour envoyer une <strong>durée</strong>, on ne peut pas envoyer un nombre : on envoie ses chiffres, comme des caractères, et <strong>Serial.parseInt()</strong> les rassemble. Il saute ce qui n’est pas un chiffre, lit les chiffres, et s’arrête au premier non-chiffre ou après <strong>1 s sans rien recevoir</strong>. Envoyez 500 <strong>sans fin de ligne</strong>, puis avec « Nouvelle ligne ».</>,
      tache: { type: 'qcm', q: 'Avec « 500 » sans fin de ligne, pourquoi la LED ne s’allume-t-elle qu’après environ 1 s ?', ordreFixe: true, bonne: 1, bloque: hist.some(h => h.texte === '500' && h.fin === 'aucune') ? null : 'Mettez « Aucune fin de ligne » et envoyez 500.',
        options: ['La carte attend 500 ms avant d’allumer la LED', 'parseInt attend 1 s un éventuel chiffre de plus', 'Le moniteur envoie les chiffres un à un, lentement', 'delay(500) est exécuté avant digitalWrite(8, HIGH)'],
        expl: 'parseInt ne sait pas que le nombre est fini : sans caractère après les chiffres, il attend jusqu’à son délai (1 s) puis renvoie 500. Une fin de ligne le termine tout de suite, mais reste alors à lire au tour suivant.',
        indice: 'Qu’est-ce qui dit à parseInt que le nombre est terminé ?' } },
    { id: 'reglages', titre: 'Les deux côtés doivent parler à la même vitesse',
      texte: <>Le programme ouvre la liaison avec <strong>Serial.begin(9600)</strong>. Le moniteur est lui aussi réglé à une vitesse, en bauds. Si les deux ne coïncident pas, la carte <strong>ne reconnaît rien</strong>. Changez le nombre orange du programme (il faut téléverser) ou la vitesse du moniteur, envoyez « 1 », puis remettez les deux d’accord.</>,
      tache: { type: 'action', ok: (hist.some(h => !h.comprend) && hist.some(h => h.comprend && h.evts > 0)) || !!g1.reussies?.[9], consigne: hist.some(h => !h.comprend) && hist.some(h => h.comprend && h.evts > 0) ? '✓ Vitesses différentes : rien ; vitesses égales : la carte répond.' : hist.some(h => !h.comprend) ? 'Remettez la même vitesse des deux côtés, puis envoyez 1.' : 'Mettez deux vitesses différentes et envoyez 1.', attente: 'Envoyer.' } },
    { id: 'contrat', titre: 'Parler à la page « Expériences connectées »',
      retenirTitre: 'Le contrat avec la page',
      retenir: <><SvgContrat/><ul style={ULS}>
        <li>Une ligne par mesure, des nombres séparés par <strong>;</strong>, un titre au départ.</li>
        <li>Pas d’unité ni de texte dans la mesure : la page l’afficherait, sans la tracer.</li></ul></>,
      texte: <>Pour tracer des courbes, la page « Expériences connectées » lit chaque ligne envoyée par la carte. Elle attend un <strong>format précis</strong> : on touche chaque exemple ci-dessous, et on voit ce que la page en fait. Regardez au moins <strong>quatre</strong> formats, dont un qui échoue.</>,
      tache: { type: 'action', ok: nbFormats >= 4 || !!g1.reussies?.[10], consigne: nbFormats >= 4 ? '✓ Vous connaissez le format attendu par la page.' : `Touchez des formats (${nbFormats} sur 4).`, attente: 'Touchez un format.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Vous savez envoyer une commande à la carte (un caractère, un nombre), régler ensemble la vitesse et la fin de ligne, éviter les pièges classiques (guillemets, =, majuscules, else, lecture dans le vide), et écrire des lignes que la page « Expériences connectées » sait tracer. La série « Apprendre Arduino sans carte » est terminée : vous pouvez passer au <strong>vrai montage</strong> avec le bouton ci-dessous. En défi, cherchez pourquoi la carte ne répond pas.</>,
      tache: null },
  ];

  const E2 = [
    { id: 'prof0', titre: 'Ce que reçoit réellement la carte',
      texte: <>Un élève tape un texte dans le moniteur ; la carte reçoit une suite de <strong>codes</strong>, un par caractère, plus ceux de la <strong>fin de ligne</strong> si le menu en ajoute. Envoyez « 1 » avec chaque réglage du menu : c’est le premier réflexe de dépannage, <strong>regarder ce que la carte a vraiment reçu</strong>.</>,
      tache: null },
    { id: 'prof1', titre: 'Les pannes que vous verrez',
      texte: <>Mettez-vous à la place de l’élève qui vous appelle. Quatre cas : une erreur de compilation, deux erreurs de logique, un mauvais réglage de l’ordinateur. Pour chacun, essayez (vérifier, envoyer), puis <strong>touchez la ligne</strong> ou <strong>le réglage</strong> en cause.</>,
      tache: { type: 'action', ok: nbTrouves >= SEQ_PROF.length, consigne: nbTrouves >= SEQ_PROF.length ? '✓ Les quatre pannes sont trouvées.' : `Trouvez les quatre pannes (${nbTrouves} sur 4).`, attente: 'Touchez la ligne ou le réglage fautif.' } },
    { id: 'prof2', titre: 'La cause cachée : la fin de ligne',
      texte: <><ul style={ULS}>
        <li>La fin de ligne est la panne la plus fréquente : elle est <strong>invisible</strong> dans le moniteur.</li>
        <li>Avec <strong>parseInt</strong>, « Nouvelle ligne » laisse un caractère à lire au tour suivant ; « Aucune » fait attendre 1 s.</li>
        <li>Avec un <strong>else</strong>, la fin de ligne est prise pour une commande.</li></ul>Essayez les deux réglages avec l’envoi de 500 : regardez les caractères reçus et la réaction de la LED.</>,
      tache: { type: 'qcm', q: 'Un élève : « Avec parseInt, ma LED réagit une seconde trop tard. » Que regarder en premier ?', ordreFixe: true, bonne: 3,
        options: ['La vitesse du moniteur série, en bas de la fenêtre', 'Le port choisi dans le menu Outils du logiciel', 'Le câble USB, qui est peut-être un câble de charge', 'La fin de ligne choisie dans le menu du moniteur'],
        expl: 'Sans fin de ligne, parseInt attend 1 s avant de conclure. La liaison fonctionne (la LED réagit) : le câble, le port et la vitesse sont bons.',
        indice: 'La LED finit par réagir : qu’est-ce que cela prouve sur le câble, le port et la vitesse ?' } },
    { id: 'prof3', titre: 'Le format attendu par la page',
      texte: <>Les élèves enregistrent souvent leurs mesures avec des unités et des mots (« T = 21,5 °C »). La page ne trace que des <strong>nombres</strong> séparés par un point-virgule, avec une ligne de titres au départ. Touchez les exemples pour vérifier ce que la page en fait. <em>Cette étape reprend le fonctionnement de la page actuelle ; si la page évolue, revérifiez avec elle.</em></>,
      tache: { type: 'action', ok: nbFormats >= 3 || !!g2.reussies?.[3], consigne: nbFormats >= 3 ? '✓ Vous savez ce que la page accepte.' : `Touchez des formats (${nbFormats} sur 3).`, attente: 'Touchez un format.' } },
    { id: 'prof4', titre: 'La suite : le vrai montage',
      texte: <>La série « Apprendre Arduino sans carte » est terminée : montage, téléversement, lecture du programme, commandes depuis l’ordinateur. La suite se passe avec la <strong>vraie carte</strong>, sur la page « Expériences connectées » de la Paillasse (Chrome ou Edge, sur ordinateur).</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? E1 : E2;
  const idx = Math.min(guide.etape, ETAPES.length - 1);
  const urlVrai = (typeof window === 'undefined' ? '' : import.meta.env.BASE_URL) + D.PAGE_ADRESSE;
  const boutonVrai = <a href={urlVrai} target="_blank" rel="noopener" style={{ ...styleBouton(true, '#15803d'), minHeight: 44, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>Je passe au vrai ↗</a>;
  const fin = parc === 1
    ? <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => setMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => setMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défi</button>
      {boutonVrai}</span>
    : <span style={{ display: 'grid', gap: 8 }}>
      <FinEnseignantArduino simId={SIM_ID} texteEleves="Les élèves arrivent directement sur le parcours « Piloter la carte depuis l’ordinateur » : lien à copier dans l’ENT, ou QR code à projeter."/>
      <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{boutonVrai}
        <button onClick={() => setParc(1)} style={styleBouton(false, '#334155')}>Revenir au parcours des élèves</button></span></span>;

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Langage</strong> : un petit morceau du langage Arduino (Serial.available, Serial.read, Serial.parseInt, if, else, comparaison de caractères). Les élèves choisissent parmi des écritures proposées, sans saisie libre de code.</li>
      <li><strong>Messages de compilation</strong> : les lignes en anglais ont la forme de celles du compilateur de la carte Uno (avr-gcc 7) ; seule la <strong>première</strong> erreur est affichée. Les phrases « En clair » sont des réécritures en français.</li>
      <li><strong>Liaison série</strong> : environ 1{NB}ms par caractère à 9600{NB}bauds (10 bits par caractère). Le tampon de réception de la Uno contient 64 caractères ; la simulation ne dépasse jamais cette taille.</li>
      <li><strong>Caractères</strong> : la carte reçoit des octets, un par caractère ; « 1 » a pour code 49, « 0 » 48, « a » 97, « A » 65, « Nouvelle ligne » 10, « Retour chariot » 13.</li>
      <li><strong>parseInt</strong> : saute les caractères qui ne sont pas des chiffres, s’arrête au premier non-chiffre (sans le retirer) ou après 1{NB}s (délai par défaut) ; il renvoie 0 si aucun chiffre n’est arrivé (documentation Arduino).</li>
      <li><strong>Format de la page</strong> : celui de la page « Expériences connectées » de ce site à la date de la simulation ; un point-virgule sépare les colonnes et la virgule décimale est alors acceptée.</li>
      <li><strong>Durées</strong> : l’exécution du programme est instantanée devant la durée d’envoi des caractères ; l’animation est ralentie, et compilation et téléversement sont raccourcis.</li>
      <li>Interface simplifiée, <strong>inspirée</strong> du logiciel Arduino, sans copie de son dessin ni de son logo.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Envoyez « 1 » avec chacun des quatre réglages de fin de ligne : combien de caractères la carte reçoit-elle ?</li>
        <li>Remplacez la comparaison par c == 1, puis c = {"'1'"} : que fait la LED ? Que dit le compilateur ?</li>
        <li>Passez au mode « nombre » : envoyez 500 sans fin de ligne, puis avec « Nouvelle ligne » : que change la réaction de la LED ?</li>
        <li>Envoyez 500 avec « Nouvelle ligne », deux fois de suite : que lit parseInt au second envoi ?</li>
        <li>Réglez le moniteur à 115200 bauds : la carte répond-elle encore ?</li>
        <li>Introduisez chaque erreur de compilation : la ligne du message est-elle toujours la ligne fautive ?</li>
      </ul>
      <LienArduino texte="Avec une vraie carte, la page « Expériences connectées » lit les lignes envoyées par Serial.println : la carte lui parle comme au moniteur."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>La carte reçoit des <strong>caractères</strong> (codes), fin de ligne comprise ; on les compare à {"'1'"} (apostrophes), pas à 1.</li>
        <li>Lire seulement si <strong>Serial.available() &gt; 0</strong> ; chaque Serial.read() retire un caractère.</li>
        <li>parseInt lit un nombre ; sans fin de ligne, il attend 1 s.</li>
        <li>Même vitesse en bauds des deux côtés. Pour la page : une ligne par mesure, des nombres séparés par un point-virgule.</li>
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
          .ac-o-logi { order: 6; } .ac-o-mon { order: 7; }
        }
        .ac-zone { container-type: inline-size; }
        @container (min-width: 700px) { .ac-banc { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        .ac-defi { display: grid; gap: 12px; align-items: start; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 960px) { .ac-defi { grid-template-columns: minmax(260px, 0.6fr) minmax(0, 2fr); } }
        .ac-pulse { animation: ac-pulse 1.4s ease-in-out infinite; }
        @keyframes ac-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(249,115,22,.55); } 50% { box-shadow: 0 0 0 6px rgba(249,115,22,0); } }
        @media (prefers-reduced-motion: reduce) { .ac-pulse { animation: none; box-shadow: 0 0 0 3px rgba(249,115,22,.5); } }
        @media (max-width: 700px) { [data-scene-haut]:has(.ac-banc) { max-height: 72vh; } [data-scene-haut] .ac-banc { padding-top: 38px; } }
      `}</style>
      <LigneSerieArduino courant={466}/>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Apprendre Arduino (4) : piloter la carte depuis l’ordinateur</h2>
        <BoutonsModes mode={mode} setMode={setMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Sans carte et sans risque : <strong>envoyer des ordres</strong> à la carte depuis le moniteur série, comprendre ce qu’elle reçoit, et préparer le passage à la vraie page de mesures. Pour les élèves et pour les professeurs qui débutent.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Piloter la carte'], [2, '2. Pour l’enseignant']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {enGuide && <div className="ac-l1">
        <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
        <div className="ac-zone">
          {contratSeul
            ? <Contrat g={gCour} etroit={etroit}/>
            : <Banc key={`${parc}-${idx}`} S={S} g={gCour} etroit={etroit} cfg={scene.cfg} apresEditeur={scene.apres || null} pulse={reduitMouvement() ? null : scene.pulse || null}/>}
          {idx >= ETAPES.length - 1 && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enDefi && <><div className="ac-zone"><Defi etroit={etroit} noter={noterS} suivi={suiviS}/></div>{panneauHypo}</>}
      {enExplore && <div>
        <div className="ac-zone"><Exploration etroit={etroit}/></div>
        <div style={{ maxWidth: 1100, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
    </div>
  );
}
