// Modèle de la sim 466 « Apprendre Arduino (4) : piloter la carte depuis l'ordinateur ».
// L'ordinateur envoie des caractères à la carte ; le programme les lit avec Serial.available(), Serial.read() ou Serial.parseInt().
//
// Ce qui est VÉRIFIÉ dans la documentation et le code source du cœur Arduino (Stream.cpp, Serial.read, Serial.available, parseInt) :
//  - Serial.available() : nombre d'octets arrivés et stockés dans le tampon de réception (64 octets sur une Uno).
//  - Serial.read() : premier octet disponible, qu'il retire du tampon ; -1 s'il n'y a rien. Un octet est un code (« 1 » = 49), pas le nombre 1.
//  - Serial.parseInt() : saute les caractères qui ne sont ni des chiffres ni « - » (en les retirant du tampon), lit les chiffres, s'arrête au premier
//    non-chiffre SANS le retirer du tampon, ou au délai d'attente (1000 ms par défaut, Serial.setTimeout) ; renvoie 0 si aucun chiffre n'a été lu.
//  - Moniteur série du logiciel : fin de ligne « aucune », « nouvelle ligne » (\n), « retour chariot » (\r) ou « les deux » (\r\n) ajoutée à ce qu'on envoie.
//  - Messages du compilateur : « ISO C++ forbids comparison between pointer and integer [-fpermissive] » (comparaison d'un char avec "1"),
//    « expected ';' before … », « 'class HardwareSerial' has no member named … », « '…' was not declared in this scope ».
// Simplifications (dites dans le panneau d'hypothèses) : les instructions autres que delay et l'attente de parseInt durent 0 ms ;
// la carte ne comprend pas un caractère reçu à une vitesse différente de la sienne (en vrai, des caractères déformés arrivent, le plus souvent illisibles).
import * as P from './arduinoProgrammeModele.js';

export const FICHIER = 'Commande_LED.ino';
export const BAUD_MONITEUR = 9600;
export const MS_PAR_CAR = P.MS_PAR_CARACTERE;      // 10 bits par caractère à 9600 bauds : environ 1,04 ms
export const DELAI_PARSEINT = 1000;                 // Serial.setTimeout : 1000 ms par défaut
export const TAMPON = 64;

export const FINS = { aucune: '', nl: '\n', cr: '\r', crnl: '\r\n' };
export const FINS_NOMS = { aucune: 'Aucune fin de ligne', nl: 'Nouvelle ligne', cr: 'Retour chariot', crnl: 'Les deux (NL et CR)' };
export const octetsEnvoyes = (texte, fin = 'nl') => `${texte}${FINS[fin] ?? ''}`;
// un octet lisible : « 1 » → { c: '1', code: 49, nom: '1' } ; \n → nom « ⏎ NL »
export function descriptionOctet(c) {
  const code = c.charCodeAt(0), nom = c === '\n' ? 'NL' : c === '\r' ? 'CR' : c;
  return { c, code, nom, special: c === '\n' || c === '\r' };
}

export const CFG0 = { mode: 'led', test: 'ok', lecture: 'c', struct: 'deuxif', cmp: "'1'", deux: false, lettre: 'a', baud: 9600, faute: null, echo: true };

// ---------- programme affiché ----------
// renvoie { lignes: [{ cle, segs }…], roles: { nom: index } } ; la ligne Serial.begin porte un nombre modifiable { champ: 'baud', v }
export function generer(cfg = CFG0) {
  const c = { ...CFG0, ...cfg }, L = [], R = {};
  const ajoute = (txt, role = null, segs = null) => { if (role) R[role] = L.length; L.push({ cle: role, segs: segs || [txt] }); };
  const avail = c.faute === 'majuscule' ? 'Serial.Available()' : 'Serial.available()';
  const lit = c.faute === 'serial-min' ? 'serial.read()' : 'Serial.read()';
  ajoute('void setup() {');
  ajoute('', 'begin', ['  Serial.begin(', { champ: 'baud', v: c.baud }, ');']);
  ajoute('  pinMode(8, OUTPUT);', 'pin8');
  if (c.deux) ajoute('  pinMode(13, OUTPUT);', 'pin13');
  ajoute('}');
  ajoute('');
  ajoute('void loop() {');
  let ind = '  ';
  if (c.mode === 'valeur') {
    ajoute(`  if (${avail} > 0) {`, 'test');
    ajoute('    int duree = Serial.parseInt();', 'parse');
    ajoute('    digitalWrite(8, HIGH);', 'hiV');
    ajoute('    delay(duree);', 'delay');
    ajoute('    digitalWrite(8, LOW);', 'loV');
    ajoute('    Serial.println(duree);', 'ecoV');
    ajoute('  }');
    ajoute('}');
    return { lignes: L, roles: R };
  }
  if (c.test === 'ok') { ajoute(`  if (${avail} > 0) {`, 'test'); ind = '    '; }
  else if (c.test === 'egal0') { ajoute(`  if (${avail} == 0) {`, 'test'); ind = '    '; }
  const dbl = c.lecture === 'double';
  if (!dbl) ajoute(`${ind}char c = ${lit};`, 'lecture');
  const quoi = dbl ? `${lit}` : 'c';
  const cmp1 = c.cmp === "= '1'" ? `${quoi} = '1'` : c.cmp === '1' ? `${quoi} == 1` : c.cmp === '"1"' ? `${quoi} == "1"` : `${quoi} == '1'`;
  ajoute(`${ind}if (${cmp1}) {`, 'cmp1');
  ajoute(c.faute === 'pv' ? `${ind}  digitalWrite(8, HIGH)` : `${ind}  digitalWrite(8, HIGH);`, 'hi');
  if (c.echo) ajoute(`${ind}  Serial.println("LED allumee");`, 'ecoHi');
  if (c.struct === 'ifelse') ajoute(`${ind}} else {`, 'else');
  else { ajoute(`${ind}}`); ajoute(`${ind}if (${quoi} == '0') {`, 'cmp0'); }
  ajoute(`${ind}  digitalWrite(8, LOW);`, 'lo');
  if (c.echo) ajoute(`${ind}  Serial.println("LED eteinte");`, 'ecoLo');
  ajoute(`${ind}}`);
  if (c.deux) {
    const A = c.lettre, E = c.lettre === 'A' ? 'E' : 'e';
    ajoute(`${ind}if (${quoi} == '${A}') {`, 'cmpA'); ajoute(`${ind}  digitalWrite(13, HIGH);`, 'hiA'); ajoute(`${ind}}`);
    ajoute(`${ind}if (${quoi} == '${E}') {`, 'cmpE'); ajoute(`${ind}  digitalWrite(13, LOW);`, 'loE'); ajoute(`${ind}}`);
  }
  if (ind === '    ') ajoute('  }');
  ajoute('}');
  return { lignes: L, roles: R };
}
export const textes = cfg => generer(cfg).lignes.map(P.texteLigne);

// ---------- compilation : première erreur, au format du compilateur de la carte Uno (avr-gcc 7) ----------
export function compiler(cfg = CFG0) {
  const c = { ...CFG0, ...cfg }, { lignes, roles } = generer(c), T = lignes.map(P.texteLigne);
  const err = (i, col, msg, note = null) => ({ ok: false, erreur: { ligne: i + 1, col, msg, note } });
  if (c.faute === 'majuscule') return err(roles.test, T[roles.test].indexOf('.') + 2, "'class HardwareSerial' has no member named 'Available'");
  if (c.faute === 'serial-min') return err(roles.lecture, T[roles.lecture].indexOf('serial') + 1, "'serial' was not declared in this scope");
  if (c.cmp === '"1"' && c.mode === 'led') return err(roles.cmp1, T[roles.cmp1].indexOf('==') + 1, 'ISO C++ forbids comparison between pointer and integer [-fpermissive]');
  if (c.faute === 'pv') {
    const suiv = T[roles.hi + 1].trim(), mot = suiv.startsWith('}') ? "'}' token" : `'${suiv.split(/[.\s(]/)[0]}'`;
    return err(roles.hi + 1, T[roles.hi + 1].length - suiv.length + 1, `expected ';' before ${mot}`);
  }
  return { ok: true };
}
export const messagesErreur = e => P.messagesErreur(e).map(t => t.replace(P.FICHIER, FICHIER));

// ---------- une passe de loop() pour un caractère reçu (ligne à ligne) ----------
// lu : le caractère renvoyé par Serial.read() ('' si le tampon est vide : -1)
// renvoie { lignes: indices des lignes exécutées, effets: [{ type: 'led8'|'led13'|'print', val | texte, ligne }], c: valeur de la variable c }
export function passe(cfg, lu) {
  const c0 = { ...CFG0, ...cfg }, { roles } = generer(c0);
  const lignes = [], effets = [];
  const vu = i => { if (i != null) lignes.push(i); };
  const effet = (e, ligne) => { effets.push({ ...e, ligne }); };
  let c = lu;                                          // contenu de la variable c ('' = -1)
  const avail = lu !== '';
  if (c0.mode === 'valeur') return { lignes, effets, c };
  const entre = c0.test === 'ok' ? avail : c0.test === 'egal0' ? !avail : true;
  if (c0.test !== 'absent') vu(roles.test);
  if (!entre) return { lignes, effets, c };
  if (c0.lecture !== 'double') vu(roles.lecture);
  const dbl = c0.lecture === 'double';
  let lecture1 = dbl ? lu : c;                        // en double lecture : chaque test appelle Serial.read()
  const second = '';                                  // la 2e lecture arrive 1 octet plus tard (1 ms) : -1
  const cmp = c0.cmp === "= '1'" ? () => { c = '1'; lecture1 = '1'; return true; } : c0.cmp === '1' ? () => lecture1 === String.fromCharCode(1) : () => lecture1 === '1';
  vu(roles.cmp1);
  const m1 = cmp();
  if (m1) {
    vu(roles.hi); effet({ type: 'led8', val: 1 }, roles.hi);
    if (c0.echo) { vu(roles.ecoHi); effet({ type: 'print', texte: 'LED allumee' }, roles.ecoHi); }
  }
  const lire2 = dbl ? second : c;                     // valeur testée ensuite
  if (c0.struct === 'ifelse') {
    if (!m1) { vu(roles.else); vu(roles.lo); effet({ type: 'led8', val: 0 }, roles.lo); if (c0.echo) { vu(roles.ecoLo); effet({ type: 'print', texte: 'LED eteinte' }, roles.ecoLo); } }
  } else {
    vu(roles.cmp0);
    if (lire2 === '0') { vu(roles.lo); effet({ type: 'led8', val: 0 }, roles.lo); if (c0.echo) { vu(roles.ecoLo); effet({ type: 'print', texte: 'LED eteinte' }, roles.ecoLo); } }
  }
  if (c0.deux) {
    const A = c0.lettre, E = c0.lettre === 'A' ? 'E' : 'e', v = dbl ? second : c;
    vu(roles.cmpA); if (v === A) { vu(roles.hiA); effet({ type: 'led13', val: 1 }, roles.hiA); }
    vu(roles.cmpE); if (v === E) { vu(roles.loE); effet({ type: 'led13', val: 0 }, roles.loE); }
  }
  return { lignes, effets, c };
}

// ---------- ce qui se passe quand l'ordinateur envoie du texte ----------
// opts : { baudMoniteur, horizon } ; renvoie { octets: [{c, code, t}], events: [{ t, type, val | texte, ligne }], fin, comprend }
export function simuler(cfg, octets, opts = {}) {
  const c = { ...CFG0, ...cfg }, baudM = opts.baudMoniteur ?? BAUD_MONITEUR, horizon = opts.horizon ?? 3000;
  const o = [...octets].map((ch, k) => ({ ...descriptionOctet(ch), t: (k + 1) * MS_PAR_CAR }));
  const res = { octets: o, events: [], fin: 0, comprend: true, tampon: Math.min(o.length, TAMPON) };
  if (!compiler(c).ok) { res.comprend = false; return res; }
  if (c.baud !== baudM) { res.comprend = false; return res; }       // vitesses différentes : la commande n'est pas reconnue
  const ev = res.events, n = o.length;
  if (c.mode === 'valeur') {
    let pos = 0, now = 0;
    const roles = generer(c).roles;
    while (pos < n) {
      now = Math.max(now, o[pos].t);
      // parseInt : saute les non-chiffres (et les retire), puis lit les chiffres ; attente maximale de 1 000 ms entre deux caractères
      let dernier = now, v = 0, neg = false, trouve = false;
      while (pos < n && !/[0-9-]/.test(o[pos].c)) { dernier = Math.max(dernier, o[pos].t); pos++; }
      if (pos >= n) { now = dernier + DELAI_PARSEINT; res.parseSansChiffre = true; }
      else {
        if (o[pos].c === '-') { neg = true; dernier = Math.max(dernier, o[pos].t); pos++; }
        while (pos < n && /[0-9]/.test(o[pos].c)) { v = v * 10 + Number(o[pos].c); trouve = true; dernier = Math.max(dernier, o[pos].t); pos++; }
        if (pos < n) now = Math.max(dernier, o[pos].t);      // un non-chiffre : fin immédiate, sans le retirer
        else { now = dernier + DELAI_PARSEINT; res.attenteDelai = (res.attenteDelai || 0) + DELAI_PARSEINT; }
        if (!trouve) v = 0;
        if (neg) v = -v;
      }
      const d = Math.max(0, v);
      ev.push({ t: now, type: 'led8', val: 1, ligne: roles.hiV });
      ev.push({ t: now + d, type: 'led8', val: 0, ligne: roles.loV });
      ev.push({ t: now + d, type: 'print', texte: String(v), ligne: roles.ecoV });
      now += d;
      if (now > horizon * 4) break;
    }
    res.fin = now;
    return res;
  }
  // mode « led » : un caractère par passe de loop()
  const passes = [];
  if (c.test === 'egal0') { res.fin = n ? o[n - 1].t : 0; return res; }   // ne lit que lorsque rien n'est arrivé : jamais un caractère
  for (let k = 0; k < n; k++) {
    const p = passe(c, o[k].c);
    p.effets.forEach(e => ev.push({ ...e, t: o[k].t })); passes.push(p);
    if (c.test === 'absent') { const q = passe(c, ''); q.effets.forEach(e => ev.push({ ...e, t: o[k].t + 0.01, inactif: true })); }
  }
  // sans test Serial.available() et avec else : les passes à vide exécutent aussi la branche else, en continu
  if (c.test === 'absent' && c.struct === 'ifelse' && c.echo) {
    const periode = MS_PAR_CAR * ('LED eteinte'.length + 2);
    const base = ev.filter(e => !e.inactif);
    const flood = [];
    for (let t = periode; t < horizon; t += periode) flood.push({ t, type: 'print', texte: 'LED eteinte', ligne: generer(c).roles.ecoLo, inactif: true }, { t, type: 'led8', val: 0, ligne: generer(c).roles.lo, inactif: true });
    const reels = base.filter(e => e.t > 0);
    res.events = [...flood, ...reels].sort((a, b) => a.t - b.t);
    res.inondation = true;
  }
  res.fin = ev.length ? ev[ev.length - 1].t : 0;
  return res;
}
// état à l'instant t (ms) : LED du montage (broche 8), LED L (broche 13), texte reçu dans le moniteur
export function etatA(res, t, base = { led8: 0, led13: 0 }) {
  let led8 = base.led8, led13 = base.led13, sortie = '';
  for (const e of res.events) {
    if (e.t > t) break;
    if (e.type === 'led8') led8 = e.val; else if (e.type === 'led13') led13 = e.val; else if (e.type === 'print') sortie += `${e.texte}\n`;
  }
  const ligne = [...res.events].reverse().find(e => e.t <= t)?.ligne ?? null;
  return { led8, led13, sortie, ligne };
}
// durée totale pendant laquelle la LED 8 est restée allumée (ms)
export function dureeAllumee(res) {
  let on = null, tot = 0;
  for (const e of res.events) if (e.type === 'led8') { if (e.val && on == null) on = e.t; else if (!e.val && on != null) { tot += e.t - on; on = null; } }
  return tot;
}
export const sortieTexte = res => res.events.filter(e => e.type === 'print').map(e => e.texte).join('\n');

// ---------- le « contrat » avec la page « Expériences connectées » (public/arduino-direct.html, fonction lire) ----------
const CHAMP = /^[-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][-+]?\d+)?$/;
export function lirePage(ligne) {
  const avecSep = /[;\t]/.test(ligne);
  const virguleSep = !avecSep && (ligne.includes('.') || (ligne.match(/,/g) || []).length >= 2);
  const champs = ligne.trim().split(avecSep ? /\s*[;\t]\s*/ : virguleSep ? /\s*,\s*|\s+/ : /\s+/);
  if (champs.length && champs.every(x => CHAMP.test(x))) return { type: 'mesure', v: champs.map(x => Number(x.replace(',', '.'))) };
  const paires = ligne.trim().split(/\s*[,;\t]\s*|\s+(?=[^\s:]+:)/).map(x => x.match(/^([^:]+):\s*([-+]?[\d.,]+(?:[eE][-+]?\d+)?)$/));
  if (paires.length && paires.every(m => m && CHAMP.test(m[2]))) return { type: 'mesure', v: paires.map(m => Number(m[2].replace(',', '.'))), noms: paires.map(m => m[1].trim()) };
  if (avecSep && champs.length >= 2 && champs.every(x => /[A-Za-zÀ-ÿ]/.test(x))) return { type: 'titres', titres: champs };
  return { type: 'texte' };
}
// formats de lignes proposés dans la simulation, avec ce que la page en fait
export const FORMATS = [
  { id: 'ok-pv', prog: ['Serial.print(t);', 'Serial.print(";");', 'Serial.println(T);'], ligne: '12;21.5' },
  { id: 'ok-virgule-dec', prog: ['Serial.print(t);', 'Serial.print(";");', 'Serial.println(T, 1);'], ligne: '12;21,5' },
  { id: 'ok-titres', prog: ['Serial.println("t (s);T (°C)");'], ligne: 't (s);T (°C)' },
  { id: 'ok-nommees', prog: ['Serial.print("t:");', 'Serial.print(t);', 'Serial.print(" T:");', 'Serial.println(T);'], ligne: 't:12 T:21.5' },
  { id: 'ko-virgule-sep', prog: ['Serial.print(t);', 'Serial.print(",");', 'Serial.println(T, 1);'], ligne: '12,21,5' },
  { id: 'ko-egal', prog: ['Serial.print("T=");', 'Serial.println(T);'], ligne: 'T=21.5' },
  { id: 'ok-mot-deux-points', prog: ['Serial.print("Temperature : ");', 'Serial.println(T);'], ligne: 'Temperature : 21.5' },
  { id: 'ko-mots', prog: ['Serial.print("Temperature = ");', 'Serial.println(T);'], ligne: 'Temperature = 21.5' },
  { id: 'ko-unite', prog: ['Serial.print(T);', 'Serial.println(" °C");'], ligne: '21.5 °C' },
];
export const formatPage = id => FORMATS.find(f => f.id === id);
export const PAGE_ADRESSE = 'experiences.html';      // page d'accueil des Expériences connectées (public/experiences.html)

// ---------- défi « Trouvez pourquoi la carte ne répond pas » ----------
// cfg : programme ; reglages : { fin, baudMoniteur } ; envoi : ce que l'élève tape ; fautive : rôle de la ligne fautive, ou « reglage:fin » / « reglage:baud »
export const BOGUES = [
  { id: 'guillemets', type: 'syntaxe', cfg: { cmp: '"1"' }, fautive: 'cmp1', symptome: 'Le logiciel refuse de compiler : le message parle d’une comparaison entre « pointer » et « integer ».',
    expl: 'Avec des guillemets doubles, "1" est un texte, pas un caractère. Un caractère s’écrit entre apostrophes : \'1\'. Le compilateur refuse de comparer le caractère c à un texte.' },
  { id: 'pv', type: 'syntaxe', cfg: { faute: 'pv' }, fautive: 'hi', symptome: 'Le logiciel refuse de compiler : il attend un « ; » à la ligne qui suit celle qu’il signale.',
    expl: 'Il manque le point-virgule à la fin de digitalWrite(8, HIGH). Le compilateur s’en aperçoit en lisant la ligne suivante : la faute est sur la ligne du dessus.' },
  { id: 'majuscule', type: 'syntaxe', cfg: { faute: 'majuscule' }, fautive: 'test', symptome: 'Le logiciel refuse de compiler : « no member named ».',
    expl: 'Serial.Available() avec une majuscule n’existe pas : la fonction s’appelle Serial.available(). En langage Arduino, majuscules et minuscules comptent.' },
  { id: 'serial-min', type: 'syntaxe', cfg: { faute: 'serial-min' }, fautive: 'lecture', symptome: 'Le logiciel refuse de compiler : « not declared in this scope ».',
    expl: 'Serial s’écrit avec une majuscule. serial.read() est un mot inconnu du compilateur : « was not declared in this scope ».' },
  { id: 'affectation', type: 'logique', cfg: { cmp: "= '1'" }, envoi: '0', fautive: 'cmp1', symptome: 'Vous envoyez 0 pour éteindre, mais la LED s’allume.',
    expl: 'Un seul = range la valeur \'1\' dans c : la condition est toujours vraie, et c vaut \'1\' quoi qu’on envoie. Pour comparer, il faut deux signes égal : ==.' },
  { id: 'chiffre', type: 'logique', cfg: { cmp: '1' }, envoi: '1', fautive: 'cmp1', symptome: 'Vous envoyez 1, la carte ne répond pas : la LED reste éteinte.',
    expl: 'Ce qui arrive est le caractère « 1 », de code 49. La condition c == 1 compare à l’entier 1 (code 1), qui n’est pas le même nombre. Il faut c == \'1\'.' },
  { id: 'egal0', type: 'logique', cfg: { test: 'egal0' }, envoi: '1', fautive: 'test', symptome: 'Vous envoyez 1, la carte ne répond pas : la LED reste éteinte.',
    expl: 'Serial.available() == 0 est vrai quand rien n’est arrivé : le programme ne lit que lorsqu’il n’y a rien à lire. Il faut > 0 : on lit quand au moins un caractère est arrivé.' },
  { id: 'double', type: 'logique', cfg: { lecture: 'double' }, envoi: '0', reglagesInit: { fin: 'aucune' }, fautive: 'cmp0', symptome: 'La LED s’allume avec 1, mais ne s’éteint jamais avec 0.',
    expl: 'Chaque Serial.read() retire un caractère du tampon. Le premier test a déjà lu et retiré le caractère : le second Serial.read() ne trouve plus rien (-1). Il faut lire une seule fois, dans une variable, puis tester la variable.' },
  { id: 'casse', type: 'logique', cfg: { deux: true, lettre: 'A' }, envoi: 'a', fautive: 'cmpA', symptome: 'Vous envoyez « a » pour allumer la LED L de la carte : rien ne se passe.',
    expl: 'La carte compare à \'A\' (majuscule) et vous envoyez « a » (minuscule) : ce sont deux caractères différents, de codes différents (65 et 97).' },
  { id: 'ifelse', type: 'logique', cfg: { struct: 'ifelse' }, envoi: '1', fautive: 'else', symptome: 'Vous envoyez 1 : le moniteur écrit « LED allumee » puis aussitôt « LED eteinte », et la LED ne reste pas allumée.',
    expl: 'La fin de ligne envoyée avec le 1 est elle-même un caractère. Le else s’exécute pour tout caractère qui n’est pas \'1\', donc aussi pour ce retour à la ligne : la LED est éteinte 1 ms après. Tester \'0\' avec un if, au lieu de else, règle le problème.' },
  { id: 'baud-prog', type: 'logique', cfg: { baud: 115200 }, envoi: '1', fautive: 'begin', symptome: 'Vous envoyez 1 : la carte ne répond pas, le moniteur reste vide.',
    expl: 'Serial.begin(115200) : la carte écoute à 115 200 bauds, alors que l’ordinateur parle à 9 600. Les deux côtés doivent utiliser la même vitesse.' },
  { id: 'baud-moniteur', type: 'reglage', cfg: {}, envoi: '1', reglagesInit: { baudMoniteur: 115200 }, fautive: 'reglage:baud', symptome: 'Le programme est correct, mais la carte ne répond pas à 1.',
    expl: 'Le moniteur est réglé à 115 200 bauds, le programme ouvre la liaison à 9 600 : la carte ne comprend pas ce que l’ordinateur envoie. Il faut régler le moniteur à la vitesse de Serial.begin.' },
  { id: 'fin-valeur', type: 'reglage', cfg: { mode: 'valeur' }, envoi: '500', fautive: 'reglage:fin', symptome: 'Vous envoyez 500 : la LED s’allume 0,5 s, le moniteur écrit 500, puis une seconde plus tard écrit 0.',
    expl: 'parseInt() s’arrête au retour à la ligne sans le retirer. Au tour suivant, il le saute, attend un chiffre pendant 1 s, puis renvoie 0. Sans fin de ligne, plus de caractère en trop ; mais parseInt attend alors 1 s la fin du nombre avant de réagir.' },
];
export function bogue(id) {
  const b = BOGUES.find(x => x.id === id) || BOGUES[0];
  const cfg = { ...CFG0, echo: true, ...b.cfg }, { lignes, roles } = generer(cfg);
  const fautives = b.fautive.startsWith('reglage:') ? [] : [roles[b.fautive]];
  return { ...b, cfg, lignes, roles, fautives, reglage: b.fautive.startsWith('reglage:') ? b.fautive.slice(8) : null,
    reglages: { fin: 'nl', baudMoniteur: BAUD_MONITEUR, ...(b.reglagesInit || {}) }, envoi: b.envoi || '1', intention: intentionDe(cfg) };
}
export const intentionDe = cfg => (cfg.mode === 'valeur'
  ? 'Envoyer un nombre de millisecondes : la LED s’allume pendant cette durée, puis la carte répond avec ce nombre.'
  : `Envoyer 1 allume la LED de la broche 8, envoyer 0 l’éteint, et la carte répond dans le moniteur${cfg.deux ? ' ; envoyer « a » allume la LED L de la carte, « e » l’éteint' : ''}.`);
export function tirage(rnd = Math.random, eviter = null) {
  const ids = BOGUES.map(b => b.id).filter(i => i !== eviter);
  return ids[Math.floor(rnd() * ids.length)];
}
