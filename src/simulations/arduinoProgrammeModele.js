// ====================================================
// « Apprendre Arduino (3) : lire et modifier le programme » (sim 465) : modèle PUR (aucun dessin) d'un petit programme Arduino.
// Il s'appuie sur l'atelier commun (arduinoAtelierModele.js) pour la partie électrique (LED sur la broche 8, thermistance sur A0).
//
// Ce que le modèle représente (hypothèses, rappelées dans le panneau d'hypothèses de la simulation) :
//  - Un tout petit sous-ensemble du langage Arduino : void setup() { … }, void loop() { … }, pinMode, digitalWrite, delay,
//    analogRead(A0), Serial.begin, Serial.print, Serial.println, commentaires « // ». Pas de variables, de if ni de boucles.
//  - Compilation : on cherche la PREMIÈRE erreur, dans l'ordre de lecture, et on écrit le message sous la forme du vrai compilateur
//    de la carte Uno (avr-gcc 7) : « expected ';' before 'delay' », « 'digitalWrit' was not declared in this scope »,
//    « expected '}' at end of input », « expected unqualified-id before '{' token »,
//    « a function-definition is not allowed here before '{' token ». Le vrai compilateur peut ajouter d'autres lignes à la suite.
//    Point-virgule oublié : avr-gcc 7 signale l'erreur sur la ligne du mot SUIVANT (des versions plus récentes la placent au bout
//    de la ligne fautive).
//  - Exécution : les instructions autres que delay durent quelques microsecondes : on les compte comme instantanées. Exception : quand la
//    boucle va plus vite que la liaison série (environ 1,04 ms par caractère à 9600 bauds), la mémoire d'envoi se remplit et chaque
//    Serial.print attend que ses caractères partent : il dure alors le temps de leur envoi.
//  - digitalWrite(broche, HIGH) sur une broche qui n'a pas reçu pinMode(…, OUTPUT) : la carte branche seulement une résistance interne
//    de tirage vers 5 V (« pull-up », quelques dizaines de kΩ) ; la LED ne reçoit qu'un très faible courant (comportement décrit
//    dans la documentation de digitalWrite).
//  - Moniteur série réglé à 9600 bauds : un programme qui parle à une autre vitesse donne des caractères illisibles.
// ====================================================
import * as M from './arduinoAtelierModele.js';

export const FICHIER = 'Clignote_et_mesure.ino';
export const BAUD_MONITEUR = 9600;
export const MS_PAR_CARACTERE = 10000 / 9600;   // 10 bits par caractère (départ, 8 données, arrêt) à 9600 bits par seconde

// ---------- programme de référence (même comportement que le programme de la sim 462/463) ----------
// index (base 0) : 0 commentaire, 1 void setup() {, 2 pinMode, 3 Serial.begin, 4 }, 5 vide, 6 void loop() {, 7 HIGH, 8 print, 9 println,
// 10 delay, 11 LOW, 12 delay, 13 }
export const CONFIG0 = { broche: 8, d1: 500, d2: 500, baud: 9600, ln: true, titre: null, sansPinMode: false, comPrint: false, comDelay2: false, deuxHigh: false };

// segments : chaîne simple, ou { champ, v } pour un nombre modifiable dans l'éditeur
export function generer(cfg = CONFIG0) {
  const c = { ...CONFIG0, ...cfg };
  const L = [];
  const ligne = (cle, ...segs) => L.push({ cle, segs });
  ligne('com0', '// LED sur la broche 8, capteur sur A0');
  ligne('setup', 'void setup() {');
  ligne('pinMode', c.sansPinMode ? '  // ' : '  ', 'pinMode(', { champ: 'broche', v: c.broche }, ', OUTPUT);');
  ligne('begin', '  Serial.begin(', { champ: 'baud', v: c.baud }, ');');
  if (c.titre === 'setup') ligne('titre', '  Serial.println("Mesure de A0");');
  ligne('finSetup', '}');
  ligne('vide', '');
  ligne('loop', 'void loop() {');
  if (c.titre === 'loop') ligne('titre', '  Serial.println("Mesure de A0");');
  ligne('high', '  digitalWrite(', { champ: 'broche', v: c.broche }, ', HIGH);');
  ligne('print', c.comPrint ? '  // ' : '  ', 'Serial.print("A0 = ");');
  ligne('println', c.ln ? '  Serial.println(analogRead(A0));' : '  Serial.print(analogRead(A0));');
  ligne('delay1', '  delay(', { champ: 'd1', v: c.d1 }, ');');
  ligne('low', '  digitalWrite(', { champ: 'broche', v: c.broche }, c.deuxHigh ? ', HIGH);' : ', LOW);');
  ligne('delay2', c.comDelay2 ? '  // ' : '  ', 'delay(', { champ: 'd2', v: c.d2 }, ');');
  ligne('finLoop', '}');
  return L;
}
export const texteLigne = l => (typeof l === 'string' ? l : l.segs.map(s => (typeof s === 'string' ? s : String(s.v))).join(''));
export const textes = lignes => lignes.map(texteLigne);
export const PROG_REF = textes(generer(CONFIG0));

// ---------- lecture d'une ligne ----------
// retire le commentaire « // … » (hors chaîne de caractères)
export function sansCommentaire(s) {
  let dans = false;
  for (let i = 0; i < s.length - 1; i++) {
    if (s[i] === '"') dans = !dans;
    if (!dans && s[i] === '/' && s[i + 1] === '/') return s.slice(0, i);
  }
  return s;
}
export const estCommentaire = s => /^\s*\/\//.test(s);
const RE_ENTETE = /^void\s+(setup|loop)\s*\(\s*\)\s*(;?)\s*(\{?)\s*$/;
const RE_INSTR = /^([A-Za-z_]\w*)(?:\.([A-Za-z_]\w*))?\s*\((.*)\)\s*(;*)\s*$/;
export const FONCTIONS = ['pinMode', 'digitalWrite', 'delay', 'analogRead'];
export const METHODES = ['begin', 'print', 'println'];
export const CONSTANTES = { OUTPUT: 'OUTPUT', INPUT: 'INPUT', INPUT_PULLUP: 'INPUT_PULLUP', HIGH: 1, LOW: 0, LED_BUILTIN: 13, A0: 'A0', A1: 'A1', A2: 'A2', A3: 'A3', A4: 'A4', A5: 'A5' };
const CONNUS = [...FONCTIONS];   // le compilateur propose un nom voisin pour une fonction mal écrite ; on ne le fait pas pour les mots comme OUTPUT

// distance d'édition (suggestion « suggested alternative », comme le compilateur)
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export function suggestion(nom) {
  let best = null, d0 = 3;
  for (const k of CONNUS) { const d = distance(nom, k); if (d < d0) { d0 = d; best = k; } }
  return best && best !== nom && d0 <= Math.max(1, Math.floor(nom.length / 3)) ? best : null;
}
// découpe les arguments au premier niveau de parenthèses
function arguments_(s) {
  const r = []; let prof = 0, dans = false, cur = '';
  for (const ch of s) {
    if (ch === '"') dans = !dans;
    if (!dans && ch === '(') prof++;
    if (!dans && ch === ')') prof--;
    if (!dans && prof === 0 && ch === ',') { r.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim() !== '' || r.length) r.push(cur.trim());
  return r;
}
// premier mot d'une ligne de code (pour « expected ';' before 'X' »)
const premierMot = s => { const t = s.trim(); if (t.startsWith('}')) return "'}' token"; const m = t.match(/^[A-Za-z_]\w*/); return m ? `'${m[0]}'` : `'${t[0]}' token`; };

// valeur d'un argument : nombre, constante, chaîne, analogRead(Ax) ; renvoie { ok, v } ou { err: nom inconnu }
function valeur(a) {
  if (/^-?\d+$/.test(a)) return { ok: true, v: Number(a) };
  if (/^".*"$/.test(a)) return { ok: true, v: { txt: a.slice(1, -1) } };
  const m = a.match(/^([A-Za-z_]\w*)\s*\((.*)\)$/);
  if (m) {
    if (m[1] !== 'analogRead') return FONCTIONS.includes(m[1]) ? { ok: true, v: null } : { err: m[1] };
    const x = valeur(m[2].trim());
    if (x.err) return x;
    return { ok: true, v: { lecture: x.v } };
  }
  if (/^[A-Za-z_]\w*$/.test(a)) return a in CONSTANTES ? { ok: true, v: CONSTANTES[a] } : { err: a };
  return { ok: true, v: null };
}

// ---------- compilation ----------
// lignes : tableau de chaînes. Renvoie { ok, erreur: { ligne (1 à n, comme le compilateur), col, msg, note, fautives: [index base 0] }, prog }
export function compiler(lignes) {
  const L = lignes.map(texteLigne);
  const prog = { setup: null, loop: null };
  let fn = null, enAttentePV = null;      // fonction ouverte ; ligne à laquelle il manque « ; »
  const err = (i, col, msg, fautives, note = null) => ({ ok: false, prog: null, erreur: { ligne: i + 1, col, msg, note, fautives } });
  for (let i = 0; i < L.length; i++) {
    const brut = sansCommentaire(L[i]), code = brut.trim();
    if (code === '') continue;
    const col = brut.indexOf(code[0]) + 1;
    if (enAttentePV != null) return err(i, col, `expected ';' before ${premierMot(code)}`, [enAttentePV]);
    const h = code.match(RE_ENTETE);
    if (h) {
      const colAcc = brut.lastIndexOf('{') + 1;
      if (fn) return err(i, colAcc, "a function-definition is not allowed here before '{' token", [...lignesAvant(L, i)]);
      if (h[2] === ';') return err(i, colAcc || col, "expected unqualified-id before '{' token", [i]);
      if (!h[3]) return err(i, col + code.length, "expected '{' before end of line", [i]);
      if (prog[h[1]]) return err(i, col, `redefinition of 'void ${h[1]}()'`, [i]);
      fn = h[1]; prog[fn] = { ligne: i, instr: [], fin: null };
      continue;
    }
    if (code === '}') {
      if (!fn) return err(i, col, "expected declaration before '}' token", [i]);
      prog[fn].fin = i; fn = null; continue;
    }
    const m = code.match(RE_INSTR);
    if (!m) return err(i, col, `expected primary-expression before ${premierMot(code)}`, [i]);
    if (!fn) return err(i, col + m[0].indexOf('('), "expected constructor, destructor, or type conversion before '(' token", [i]);
    const [, nom, meth, args, pv] = m;
    if (meth) {
      if (nom !== 'Serial') return err(i, col, `'${nom}' was not declared in this scope`, [i]);
      if (!METHODES.includes(meth)) return err(i, col + 7, `'class HardwareSerial' has no member named '${meth}'`, [i]);
    } else if (!['pinMode', 'digitalWrite', 'delay'].includes(nom)) {
      const s = suggestion(nom);
      return err(i, col, `'${nom}' was not declared in this scope`, [i], s ? `suggested alternative: '${s}'` : null);
    }
    const a = arguments_(args), vals = [];
    for (const x of a) {
      const v = valeur(x);
      if (v.err) return err(i, col + code.indexOf(v.err), `'${v.err}' was not declared in this scope`, [i], FONCTIONS.includes(suggestion(v.err)) ? `suggested alternative: '${suggestion(v.err)}'` : null);
      vals.push(v.v);
    }
    const attendu = { pinMode: [2], digitalWrite: [2], delay: [1], begin: [1], print: [1], println: [0, 1] }[meth || nom];
    if (!attendu.includes(a.length)) return err(i, col, a.length > Math.max(...attendu) ? `too many arguments to function '${meth || nom}'` : `too few arguments to function '${meth || nom}'`, [i]);
    if (!pv) enAttentePV = i;
    let ins;
    if (nom === 'pinMode') ins = { k: 'pinMode', p: vals[0], mode: vals[1] };
    else if (nom === 'digitalWrite') ins = { k: 'dw', p: vals[0], v: vals[1] === 1 ? 1 : 0 };
    else if (nom === 'delay') ins = { k: 'delay', ms: Math.max(0, Number(vals[0]) || 0) };
    else if (meth === 'begin') ins = { k: 'begin', baud: vals[0] };
    else ins = { k: 'print', arg: vals[0] ?? { txt: '' }, ln: meth === 'println' };
    prog[fn].instr.push({ ...ins, ligne: i });
  }
  const der = L.length - 1;
  if (enAttentePV != null) return err(der, L[der].length + 1, "expected ';' at end of input", [enAttentePV]);
  if (fn) return err(der, L[der].length + 1, "expected '}' at end of input", [der]);
  if (!prog.setup || !prog.loop) return { ok: false, prog: null, erreur: { ligne: 0, col: 0, msg: `undefined reference to \`${prog.setup ? 'loop' : 'setup'}'`, note: null, fautives: [] } };
  return { ok: true, erreur: null, prog };
}
// lignes de code non vides juste avant l'index i (pour l'accolade de setup() oubliée : la fin de setup)
function lignesAvant(L, i) {
  const r = [];
  for (let j = i - 1; j >= 0 && r.length < 2; j--) { r.push(j); if (sansCommentaire(L[j]).trim() !== '') break; }
  return r;
}
// lignes affichées par le logiciel en cas d'erreur (forme du vrai logiciel, chemin du fichier abrégé)
export function messagesErreur(e) {
  if (!e) return [];
  const l = [`${FICHIER}:${e.ligne}:${e.col}: error: ${e.msg}`];
  if (e.note) l.push(`${FICHIER}:${e.ligne}:${e.col}: note: ${e.note}`);
  l.push('exit status 1', `Compilation error: ${e.msg}`);
  return l;
}

// ---------- exécution ----------
// étapes : entrée dans la fonction (ligne de l'en-tête), instructions, fin (ligne de l'accolade)
export function etapes(prog) {
  const f = nom => [{ k: 'entree', fn: nom, ligne: prog[nom].ligne }, ...prog[nom].instr, { k: 'fin', fn: nom, ligne: prog[nom].fin }];
  return { setup: f('setup'), loop: f('loop') };
}
export const ETAT0 = { modes: {}, niv: {}, baud: null };
export const brocheNom = p => (typeof p === 'number' ? `D${p}` : String(p));
// texte envoyé par une instruction print (lireA0() donne N)
export function texteEnvoye(ins, lireA0) {
  const a = ins.arg;
  let s = '';
  if (a && typeof a === 'object' && 'txt' in a) s = a.txt;
  else if (a && typeof a === 'object' && 'lecture' in a) { const N = lireA0(); s = N == null ? '?' : String(N); }
  else if (typeof a === 'number') s = String(a);
  return ins.ln ? `${s}\n` : s;
}
// applique une étape à l'état des broches ; renvoie { etat, duree (ms), envoi (texte), lecture }
export function appliquer(etat, ins, lireA0 = () => 0) {
  if (ins.k === 'pinMode') return { etat: { ...etat, modes: { ...etat.modes, [brocheNom(ins.p)]: ins.mode } }, duree: 0 };
  if (ins.k === 'dw') return { etat: { ...etat, niv: { ...etat.niv, [brocheNom(ins.p)]: ins.v } }, duree: 0 };
  if (ins.k === 'delay') return { etat, duree: ins.ms };
  if (ins.k === 'begin') return { etat: { ...etat, baud: ins.baud }, duree: 0 };
  if (ins.k === 'print') {
    const t = texteEnvoye(ins, lireA0);
    return { etat, duree: 0, envoi: etat.baud ? t : '', lecture: ins.arg && typeof ins.arg === 'object' && 'lecture' in ins.arg };
  }
  return { etat, duree: 0 };
}
// état électrique d'une broche : 'haut' (5 V), 'bas' (0 V), 'pullup' (faible, sans pinMode), 'libre'
export function etatBroche(etat, b) {
  const mode = etat.modes[b], v = etat.niv[b];
  if (mode === 'OUTPUT') return v === 1 ? 'haut' : 'bas';
  if (mode === 'INPUT_PULLUP' || v === 1) return 'pullup';   // digitalWrite(HIGH) sur une entrée : résistance de tirage interne
  return 'libre';
}
// caractères illisibles (moniteur à 9600 bauds, programme à une autre vitesse) : déterministes
const BROUILLE = ['ÿ', '€', 'þ', 'x', 'ø', '¿', 'Ã', '~', '¸', 'â'];
export function brouiller(s, graine0 = 0) {
  const graine = Math.abs(Math.floor(graine0)) % 997;
  let r = '';
  for (let i = 0; i < s.length; i++) { if (s[i] === '\n') { if ((i + graine) % 3 === 0) r += '\n'; continue; } r += BROUILLE[(s.charCodeAt(i) * 7 + i * 3 + graine) % BROUILLE.length]; }
  return r;
}
export const recu = (txt, baud, graine = 0) => (baud === BAUD_MONITEUR ? txt : brouiller(txt, graine));

// ---------- exécution ligne à ligne (animation) ----------
// machine : { phase: 'debut' | 'setup' | 'loop', i (index de l'étape faite), iter (tours de loop commencés), etat, t (ms de la carte), sortie (texte reçu), ligne (index surligné) }
export const MACHINE0 = { phase: 'debut', i: -1, iter: 0, etat: ETAT0, t: 0, sortie: '', ligne: null, derniere: null };
export function pas(m, E, lireA0 = () => 0) {
  let phase = m.phase, i = m.i + 1, iter = m.iter;
  if (phase === 'debut') { phase = 'setup'; i = 0; }
  if (phase === 'setup' && i >= E.setup.length) { phase = 'loop'; i = 0; }
  if (phase === 'loop' && i >= E.loop.length) { i = 0; }
  if (phase === 'loop' && i === 0) iter += 1;
  const ins = (phase === 'setup' ? E.setup : E.loop)[i];
  const r = appliquer(m.etat, ins, lireA0);
  const envoi = r.envoi ? recu(r.envoi, m.etat.baud, m.t) : '';
  const sortie = (m.sortie + envoi).slice(-1500);
  return { phase, i, iter, etat: r.etat, t: m.t + r.duree, sortie, ligne: ins.ligne, derniere: { ...ins, duree: r.duree, envoi: !!r.envoi, lecture: !!r.lecture } };
}
// fin de setup atteinte, puis un tour complet de loop : nombre de pas pour aller du début au retour en haut de loop
export const nbPasPremierTour = E => E.setup.length + E.loop.length;

// ---------- exécution en temps réel ----------
// durée d'un passage dans une liste d'étapes (ms) et nombre de caractères envoyés
function passage(liste, etat0, t0, lireA0, bloquant = false) {
  let etat = etat0, t = t0; const evts = [], envois = [];
  for (const ins of liste) {
    evts.push({ t, ligne: ins.ligne, etat, ins });
    const r = appliquer(etat, ins, () => lireA0(t));
    if (r.envoi) envois.push({ t, txt: r.envoi, baud: etat.baud });
    etat = r.etat; t += r.duree + (bloquant && r.envoi ? nCaracteres(r.envoi) * MS_PAR_CARACTERE : 0);
  }
  return { evts, envois, etatFin: etat, duree: t - t0 };
}
// println envoie deux caractères de fin de ligne (retour chariot et saut de ligne) : le texte reçu n'en garde qu'un
const nCaracteres = txt => txt.length + (txt.match(/\n/g) || []).length;
// la liaison série limite-t-elle la boucle ? (caractères d'un tour plus longs à envoyer que les delay du tour)
function bloque(E, etatSetup, lireA0) {
  const a = passage(E.loop, etatSetup, 0, lireA0);
  const nCar = a.envois.reduce((n, e) => n + nCaracteres(e.txt), 0);
  return nCar * MS_PAR_CARACTERE > a.duree;
}
// période d'un tour de loop (ms), et part du temps passée dans delay
export function periodeLoop(prog, lireA0 = () => 0) {
  const E = etapes(prog);
  const s = passage(E.setup, ETAT0, 0, lireA0);
  const a0 = passage(E.loop, s.etatFin, 0, lireA0);
  const bl = bloque(E, s.etatFin, lireA0);
  const a = passage(E.loop, s.etatFin, 0, lireA0, bl);
  const nCar = a.envois.reduce((n, e) => n + nCaracteres(e.txt), 0);
  return { P: Math.max(0.01, a.duree), delais: a0.duree, nCar, bloquant: bl };
}
// état de la carte à l'instant t (ms depuis la mise sous tension), programme compilé.
// renvoie { etat, ligne, iter, sortie (texte reçu), rapide (bascules trop rapides pour l'œil), dutyD8 (part du temps où D8 est à 5 V), P }
// Les tours de loop() sont identiques à partir du deuxième (les instructions n'écrivent que des valeurs fixes).
export function etatAuTemps(prog, t, lireA0 = () => 0, opts = {}) {
  const E = etapes(prog);
  const s = passage(E.setup, ETAT0, 0, lireA0);
  const tS = s.duree;
  const { P, bloquant: bl } = periodeLoop(prog, lireA0);
  const A = passage(E.loop, s.etatFin, 0, lireA0, bl), B = passage(E.loop, A.etatFin, 0, lireA0, bl);
  const apres = e => appliquer(e.etat, e.ins).etat;
  let etat, ligne, iter;
  if (t < tS) {
    const ev = [...s.evts].reverse().find(e => e.t <= t) || s.evts[0];
    etat = apres(ev); ligne = ev.ligne; iter = 0;
  } else {
    const k = Math.floor((t - tS) / P), off = (t - tS) - k * P;
    const pat = k === 0 ? A : B;
    let idx = 0;
    for (let j = 0; j < pat.evts.length; j++) if (pat.evts[j].t <= off + 1e-9) idx = j;
    etat = apres(pat.evts[idx]); ligne = pat.evts[idx].ligne; iter = k + 1;
  }
  // part du temps où la broche 8 est à l'état haut, sur un tour (à partir du deuxième)
  let tHaut = 0;
  for (let j = 0; j < B.evts.length; j++) {
    const e = B.evts[j], fin = j + 1 < B.evts.length ? B.evts[j + 1].t : Math.max(B.duree, e.t);
    if (etatBroche(apres(e), 'D8') === 'haut') tHaut += Math.max(0, fin - e.t);
  }
  const dutyD8 = B.duree > 0 ? Math.min(1, tHaut / B.duree) : (etatBroche(B.etatFin, 'D8') === 'haut' ? 1 : 0);
  // texte reçu : setup puis les derniers tours jusqu'à t
  const morceaux = s.envois.filter(e => e.t <= t).map(e => recu(e.txt, e.baud, 0));
  let tEnvoi = s.envois.filter(e => e.t <= t).reduce((x, e) => Math.max(x, e.t), -Infinity);
  if (t >= tS) {
    const k = Math.floor((t - tS) / P);
    for (let j = Math.max(0, k - (opts.tours ?? 30)); j <= k; j++) {
      const debut = tS + j * P;
      const p = passage(E.loop, j === 0 ? s.etatFin : A.etatFin, debut, lireA0, bl);
      for (const e of p.envois) if (e.t <= t) { morceaux.push(recu(e.txt, e.baud, j)); if (e.txt) tEnvoi = Math.max(tEnvoi, e.t); }
    }
  }
  return { etat, ligne, iter, sortie: morceaux.join('').slice(-1500), rapide: P < 40, dutyD8, P, tEnvoi };
}
// les n dernières lignes d'un texte reçu (la dernière peut être incomplète)
export function dernieresLignes(txt, n = 6) {
  const l = txt.split('\n');
  if (l.length && l[l.length - 1] === '') l.pop();
  return l.slice(-n).map(x => (x.length > 60 ? `${x.slice(0, 57)}…` : x));
}

// ---------- lecture de A0 (montage de la 462) ----------
const cacheN = new Map();
export function nA0(T = 20) {
  const k = Math.round(T * 10);
  if (!cacheN.has(k)) { const ev = M.evaluer(M.MONTAGE_COMPLET, { T, programme: { sorties: {}, lit: ['A0'] } }); cacheN.set(k, ev.lectures.A0 ? ev.lectures.A0.N : null); }
  return cacheN.get(k);
}

// ---------- explications ligne par ligne ----------
export function expliquer(s) {
  if (estCommentaire(s)) return 'Commentaire : tout ce qui suit // est ignoré par la carte. Il sert aux humains qui lisent le programme.';
  const code = sansCommentaire(s).trim();
  if (code === '') return 'Ligne vide : elle ne fait rien, elle aère le programme.';
  const h = code.match(RE_ENTETE);
  if (h && h[1] === 'setup') return 'Début de setup() : les lignes entre ses accolades { } s’exécutent une seule fois, au démarrage de la carte.';
  if (h && h[1] === 'loop') return 'Début de loop() : les lignes entre ses accolades { } se répètent sans fin, tant que la carte est alimentée.';
  if (code === '}') return 'Accolade fermante : fin du bloc ouvert plus haut. Pour loop(), la carte repart alors en haut de loop().';
  const m = code.match(RE_INSTR);
  if (!m) return 'Ligne que la carte ne sait pas lire.';
  const a = arguments_(m[3]);
  if (m[1] === 'pinMode') return `La broche ${a[0]} devient une ${a[1] === 'OUTPUT' ? 'sortie' : 'entrée'} : la carte pourra y imposer 5 V ou 0 V.`;
  if (m[1] === 'digitalWrite') return `Met la broche ${a[0]} à l’état ${a[1] === 'HIGH' ? 'haut (5 V) : la LED branchée sur cette broche s’allume' : 'bas (0 V) : la LED branchée sur cette broche s’éteint'}.`;
  if (m[1] === 'delay') { const ms = Number(a[0]); return `Attend ${a[0]} millisecondes (${String(ms / 1000).replace('.', ',')} s) sans rien faire d’autre.`; }
  if (m[2] === 'begin') return `Ouvre la liaison série avec l’ordinateur, à ${a[0]} bauds (bits par seconde). Le moniteur série doit être réglé à la même vitesse.`;
  if (m[2] === 'print' || m[2] === 'println') {
    const ln = m[2] === 'println' ? ', puis passe à la ligne' : ', sans passer à la ligne';
    if (/analogRead/.test(a[0] || '')) return `Lit la tension sur A0 : analogRead(A0) donne un nombre N entier entre 0 et 1023. Ce nombre est envoyé à l’ordinateur${ln}.`;
    return `Envoie le texte entre guillemets à l’ordinateur${ln}.`;
  }
  return 'Instruction du programme.';
}

// ---------- programmes fautifs (défi « Trouvez le bogue » et parcours) ----------
// fautives : index (base 0) des lignes acceptées comme fautives ; intention : ce que le programme devrait faire
const R = PROG_REF;
const rempl = (i, s) => R.map((x, j) => (j === i ? s : x));
const sans = i => R.filter((_, j) => j !== i);
export const INTENTION = 'La LED de la broche 8 clignote (0,5 s allumée, 0,5 s éteinte) et la valeur de A0 s’affiche dans le moniteur, une ligne par seconde.';
export const BOGUES = [
  { id: 'pv-high', type: 'syntaxe', lignes: rempl(7, '  digitalWrite(8, HIGH)'), fautives: [7],
    expl: 'Le point-virgule manque à la fin de « digitalWrite(8, HIGH) ». Le compilateur ne s’en aperçoit qu’en lisant le mot suivant, Serial : il signale donc la ligne d’après.' },
  { id: 'pv-delay', type: 'syntaxe', lignes: rempl(10, '  delay(500)'), fautives: [10],
    expl: 'Le point-virgule manque à la fin de « delay(500) ». Le message vise la ligne suivante, celle de digitalWrite : la faute est juste au-dessus.' },
  { id: 'pv-fin', type: 'syntaxe', lignes: rempl(12, '  delay(500)'), fautives: [12],
    expl: 'Le point-virgule manque à la fin du dernier delay. Le compilateur tombe ensuite sur l’accolade : « expected \';\' before \'}\' token ».' },
  { id: 'pv-pinmode', type: 'syntaxe', lignes: rempl(2, '  pinMode(8, OUTPUT)'), fautives: [2],
    expl: 'Le point-virgule manque après pinMode(8, OUTPUT). Le message vise la ligne de Serial.begin, juste en dessous.' },
  { id: 'frappe-dw', type: 'syntaxe', lignes: rempl(11, '  digitalWrit(8, LOW);'), fautives: [11],
    expl: 'Faute de frappe : « digitalWrit » au lieu de « digitalWrite ». Le compilateur ne connaît pas ce nom (« not declared in this scope ») et propose le bon.' },
  { id: 'frappe-pinmode', type: 'syntaxe', lignes: rempl(2, '  pinmode(8, OUTPUT);'), fautives: [2],
    expl: 'Majuscule oubliée : « pinmode » au lieu de « pinMode ». Pour le compilateur, majuscules et minuscules sont des lettres différentes.' },
  { id: 'frappe-output', type: 'syntaxe', lignes: rempl(2, '  pinMode(8, OUTPOUT);'), fautives: [2],
    expl: 'Faute de frappe dans le mot OUTPUT (« OUTPOUT ») : ce nom n’existe pas.' },
  { id: 'accolade-setup', type: 'syntaxe', lignes: sans(4), fautives: [3, 4],
    expl: 'L’accolade qui ferme setup() a disparu : le compilateur croit que loop() est écrite à l’intérieur de setup(), ce qui est interdit. Le message vise void loop(), mais la faute est à la fin de setup().' },
  { id: 'accolade-loop', type: 'syntaxe', lignes: R.slice(0, 13), fautives: [12],
    expl: 'L’accolade qui ferme loop() manque à la fin du programme : « expected \'}\' at end of input » (il manquait une accolade à la fin).' },
  { id: 'pv-entete', type: 'syntaxe', lignes: rempl(6, 'void loop(); {'), fautives: [6],
    expl: 'Point-virgule en trop après void loop() : pour le compilateur, l’en-tête s’arrête au point-virgule et l’accolade { se retrouve seule. Un point-virgule ne se met jamais entre ) et {.' },
  { id: 'secondes', type: 'logique', lignes: R.map((x, j) => (j === 10 || j === 12 ? '  delay(1);' : x)), fautives: [10, 12], intention: 'La LED de la broche 8 devait rester allumée 1 seconde, puis éteinte 1 seconde.',
    expl: 'delay compte en millisecondes : delay(1) attend 1 ms, pas 1 s. La LED change d’état des dizaines de fois par seconde : l’œil la voit allumée en continu. Il fallait delay(1000).' },
  { id: 'sans-pinmode', type: 'logique', lignes: rempl(2, '  // pinMode(8, OUTPUT);'), fautives: [2],
    expl: 'La ligne pinMode(8, OUTPUT) est en commentaire : la broche 8 n’est pas une sortie. digitalWrite(8, HIGH) ne fait alors que brancher une résistance interne de tirage : la LED reste presque éteinte.' },
  { id: 'broche-7', type: 'logique', lignes: R.map(x => x.replace('(8,', '(7,')), fautives: [2, 7, 11], intention: 'La LED est câblée sur la broche 8 : elle devait clignoter.',
    expl: 'Le programme commande la broche 7, mais le fil de la LED est sur la broche 8 : la broche 7 change bien d’état, sans rien qui y soit branché. Le programme et le câblage doivent utiliser la même broche.' },
  { id: 'deux-high', type: 'logique', lignes: rempl(11, '  digitalWrite(8, HIGH);'), fautives: [11],
    expl: 'La deuxième ligne digitalWrite met la broche à HIGH au lieu de LOW : la LED n’est jamais éteinte.' },
  { id: 'baud', type: 'logique', lignes: rempl(3, '  Serial.begin(115200);'), fautives: [3],
    expl: 'Le programme parle à 115200 bauds alors que le moniteur série écoute à 9600 bauds : les caractères arrivent illisibles. Il faut la même vitesse des deux côtés.' },
  { id: 'print-sans-ln', type: 'logique', lignes: rempl(9, '  Serial.print(analogRead(A0));'), fautives: [9],
    expl: 'Serial.print n’ajoute pas de retour à la ligne : toutes les mesures se suivent sur une seule ligne. Il faut Serial.println pour la dernière valeur.' },
];
export function tirageBogue(rnd = Math.random, eviter = null) {
  const l = BOGUES.filter(b => b.id !== eviter);
  return l[Math.min(l.length - 1, Math.floor(rnd() * l.length))].id;
}
export const bogue = id => BOGUES.find(b => b.id === id) || BOGUES[0];
