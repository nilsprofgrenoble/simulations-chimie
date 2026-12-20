// ====================================================
// « Arduino sans peur (2) : brancher et téléverser » : modèle PUR (aucun dessin) de la liaison carte ↔ ordinateur et du téléversement.
// Il s'appuie sur l'atelier commun (arduinoAtelierModele.js) pour la partie électrique du montage.
//
// Ce que le modèle représente (hypothèses, rappelées dans le panneau d'hypothèses de la simulation) :
//  - Un ordinateur sous Windows ; les ports s'appellent COM3, COM4… (sous macOS : /dev/cu.usbmodem… ; sous Linux : /dev/ttyACM0…).
//  - Un port « COM4 » existe toujours (port série d'un autre appareil, par exemple Bluetooth) : ce n'est pas la carte.
//  - Un câble USB est « de données » (courant + fils de données) ou « de charge seule » (courant seulement) : à l'œil, rien ne les distingue.
//  - La carte est une Uno d'origine (le logiciel la nomme : « COM3 (Arduino Uno) ») ou un clone à puce CH340 (le port apparaît
//    sans nom de carte, et seulement si le pilote est installé sur l'ordinateur).
//  - Un seul programme à la fois peut garder un port ouvert. Le logiciel Arduino libère lui-même son propre moniteur série pendant
//    un téléversement ; un AUTRE logiciel (second moniteur série, page web connectée à la carte) bloque le téléversement.
//  - Messages d'erreur : les lignes en anglais sont celles du vrai logiciel (avrdude) pour ce type de panne ; le reste est reformulé.
//  - Messages de choix de la carte : « Arduino Uno » (la bonne), « Arduino Mega or Mega 2560 » et « Arduino Uno WiFi Rev2 » (deux
//    erreurs classiques, décrites dans l'aide officielle d'Arduino) ; la vraie liste de cartes est beaucoup plus longue.
//  - Le programme déjà dans la carte est vide au départ (rien ne clignote).
// ====================================================
import * as M from './arduinoAtelierModele.js';

export const PORT_AUTRE = 'COM4';        // port d'un autre appareil (Bluetooth) : jamais la carte
export const PORT_OFFICIELLE = 'COM3';
export const PORT_CLONE = 'COM5';

export const CARTES = [
  { id: 'uno', nom: 'Arduino Uno' },
  { id: 'wifi', nom: 'Arduino Uno WiFi Rev2' },
  { id: 'mega', nom: 'Arduino Mega or Mega 2560' },
];
export const nomCarteChoisie = id => (CARTES.find(c => c.id === id) || { nom: 'Aucune carte sélectionnée' }).nom;

// ---------- programmes ----------
// sorties / lit / periode / envoi : mêmes champs que PROGRAMME_DEMO de l'atelier (lus par M.evaluer)
export const PROGRAMMES = {
  vide: { id: 'vide', nom: 'Aucun programme', sorties: {}, lit: [], periode: 1000, code: [] },
  blink: { id: 'blink', nom: 'Blink', sorties: { D13: 'clignote' }, lit: [], periode: 2000,
    code: ['void setup() {', '  pinMode(LED_BUILTIN, OUTPUT);', '}', '', 'void loop() {', '  digitalWrite(LED_BUILTIN, HIGH);', '  delay(1000);', '  digitalWrite(LED_BUILTIN, LOW);', '  delay(1000);', '}'] },
  mesure: { ...M.PROGRAMME_DEMO, id: 'mesure', nom: 'Clignote et mesure',
    code: ['void setup() {', '  pinMode(8, OUTPUT);', '  Serial.begin(9600);', '}', '', 'void loop() {', '  digitalWrite(8, HIGH);', '  Serial.print("A0 = ");', '  Serial.println(analogRead(A0));', '  delay(500);', '  digitalWrite(8, LOW);', '  Serial.print("A0 = ");', '  Serial.println(analogRead(A0));', '  delay(500);', '}'] },
};

// ---------- état du poste ----------
// cable : 'aucun' | 'donnees' | 'charge' ; carte : 'officielle' | 'clone' ; pilote : pilote CH340 installé sur l'ordinateur ;
// choixCarte : null | 'uno' | 'wifi' | 'mega' ; port : null | 'COM3' … ; autre : null | 'moniteur' | 'page' (programme qui garde le port) ;
// dansCarte : programme présent dans la carte
export const POSTE0 = { cable: 'aucun', carte: 'officielle', pilote: true, choixCarte: null, port: null, autre: null, dansCarte: 'vide' };
export const alimentee = p => p.cable !== 'aucun';
export const portCarte = p => {
  if (p.cable !== 'donnees') return null;
  if (p.carte === 'officielle') return PORT_OFFICIELLE;
  return p.pilote ? PORT_CLONE : null;
};
export function portsDispo(p) {
  const l = [{ id: PORT_AUTRE, nom: PORT_AUTRE, carte: false }];
  const pc = portCarte(p);
  if (pc) l.push({ id: pc, nom: p.carte === 'officielle' ? `${pc} (Arduino Uno)` : pc, carte: true });
  return l.sort((a, b) => a.id.localeCompare(b.id));
}
// ce que le Gestionnaire de périphériques de Windows affiche pour la carte
export function gestionnaire(p) {
  if (p.cable !== 'donnees') return { etat: 'rien', texte: 'Aucun appareil USB nouveau.' };
  if (p.carte === 'officielle') return { etat: 'ok', texte: 'Ports (COM et LPT) : Arduino Uno (COM3)' };
  if (p.pilote) return { etat: 'ok', texte: 'Ports (COM et LPT) : USB-SERIAL CH340 (COM5)' };
  return { etat: 'sans-pilote', texte: 'Autres périphériques : USB Serial, avec un point d’exclamation jaune (pilote absent)' };
}
// une phrase pour décrire ce qu'on voit sur la carte
export const ledOn = p => alimentee(p);

// ---------- téléversement ----------
const L_ACCES = port => [`avrdude: ser_open(): can't open device "\\\\.\\${port}": Access is denied.`, 'Failed uploading: uploading error: exit status 1'];
const L_SYNC = ['avrdude: stk500_getsync() attempt 1 of 10: not in sync: resp=0x00', 'avrdude: stk500_getsync() attempt 2 of 10: not in sync: resp=0x00', '(…)', 'avrdude: stk500_getsync() attempt 10 of 10: not in sync: resp=0x00', 'Failed uploading: uploading error: exit status 1'];
const L_MEGA = ['avrdude: stk500v2_ReceiveMessage(): timeout', 'avrdude: stk500v2_ReceiveMessage(): timeout', '(…)', 'avrdude: stk500v2_getsync(): timeout communicating with programmer', 'Failed uploading: uploading error: exit status 1'];
const L_WIFI = ['avrdude: jtagmkII_getsync(): sign-on command: status -1', 'Failed uploading: uploading error: exit status 1'];

// renvoie { ok, cause, compile (bool), lignes (messages du logiciel), aide (explication en français) }
export function televerser(p) {
  if (!p.choixCarte) return { ok: false, cause: 'sans-carte', compile: false, lignes: [], aide: 'Aucune carte n’est choisie : on choisit d’abord la carte dans le menu Outils › Carte.' };
  if (!p.port) return { ok: false, cause: 'sans-port', compile: false, lignes: [], aide: 'Aucun port n’est choisi : on choisit d’abord le port dans le menu Outils › Port.' };
  const dispo = portsDispo(p);
  if (!dispo.some(x => x.id === p.port)) return { ok: false, cause: 'port-disparu', compile: true, lignes: [], aide: `Le port ${p.port} n’existe plus : la carte a été débranchée, ou le câble ne transmet plus. Rebranchez, puis choisissez de nouveau le port.` };
  const pc = portCarte(p);
  if (p.autre && p.port === pc) return { ok: false, cause: 'port-occupe', compile: true, lignes: L_ACCES(p.port), aide: 'Le port est déjà ouvert par un autre programme. Un port ne peut servir qu’à un seul programme à la fois : il faut fermer l’autre programme.' };
  if (p.choixCarte === 'mega') return { ok: false, cause: 'mauvaise-carte', compile: true, lignes: L_MEGA, aide: 'Le logiciel parle à la carte comme à une Mega 2560, qui ne répond pas ainsi : la carte choisie dans le menu n’est pas celle qui est branchée.' };
  if (p.choixCarte === 'wifi') return { ok: false, cause: 'mauvaise-carte', compile: true, lignes: L_WIFI, aide: 'La carte choisie dans le menu (Uno WiFi Rev2) n’est pas celle qui est branchée : le logiciel ne parle pas à la carte comme elle l’attend.' };
  if (p.port !== pc) return { ok: false, cause: 'mauvais-port', compile: true, lignes: L_SYNC, aide: `Le port ${p.port} n’est pas celui de la carte : le logiciel envoie son programme, mais personne ne répond comme une carte Arduino.` };
  return { ok: true, cause: null, compile: true, lignes: ['Compilation terminée', 'Téléversement terminé'], aide: 'Le programme est maintenant dans la carte.' };
}
// état du poste après un téléversement réussi
export const apresTeleversement = (p, progId) => (televerser(p).ok ? { ...p, dansCarte: progId } : p);

// ---------- évaluation du montage avec le poste ----------
// montage : composants de la plaque (peut être vide) ; renvoie le résultat de M.evaluer, corrigé : carte éteinte si le câble est absent
export function evaluerPoste(montage, p, opts = {}) {
  const prog = PROGRAMMES[p.dansCarte] || PROGRAMMES.vide;
  const ev = M.evaluer(montage || [], { T: opts.T ?? 20, t: opts.t ?? 0, programme: prog });
  const alim = alimentee(p) && ev.alimentee;
  if (!alim) return { ...ev, alimentee: false, port: false, leds: (ev.leds || []).map(l => ({ ...l, I: 0, etat: 'eteinte' })), lectures: {}, sorties: {}, ledCarte: { ON: false, L: false } };
  return { ...ev, port: !!portCarte(p) && ev.alimentee };
}
// le moniteur série affiche des lignes si la carte est vue par l'ordinateur ET le port choisi est le bon ET aucun autre logiciel ne le garde
export const moniteurPossible = p => !!portCarte(p) && p.port === portCarte(p) && !p.autre;

// ---------- pannes du défi « trouvez la panne » ----------
// fautif : 'cable' | 'pilote' | 'carte' | 'port' | 'autre'
const BON = { cable: 'donnees', carte: 'officielle', pilote: true, choixCarte: 'uno', port: PORT_OFFICIELLE, autre: null, dansCarte: 'vide' };
export const PANNES = [
  { id: 'cableCharge', fautif: 'cable', titre: 'Câble qui ne fait que charger',
    etat: { ...BON, cable: 'charge', port: null },
    voit: 'La LED ON de la carte est allumée, mais le menu Port ne propose que COM4 : aucune carte.',
    verif: 'Essayer un autre câble, connu pour transmettre des données (celui d’une carte qui marche chez un voisin).',
    repare: 'Remplacer le câble par un câble de données.',
    expl: 'Un câble « de charge seule » n’a que les fils du courant : la carte s’allume, mais l’ordinateur ne la voit pas. À l’œil, il ressemble à un câble de données.' },
  { id: 'cloneSansPilote', fautif: 'pilote', titre: 'Clone sans pilote CH340',
    etat: { ...BON, carte: 'clone', pilote: false, port: null },
    voit: 'La LED ON est allumée, le menu Port ne propose que COM4, et le Gestionnaire de périphériques montre « USB Serial » avec un point d’exclamation jaune.',
    verif: 'Ouvrir le Gestionnaire de périphériques de Windows : un appareil inconnu apparaît quand on branche la carte.',
    repare: 'Installer le pilote CH340 sur l’ordinateur (il faut parfois un administrateur).',
    expl: 'Beaucoup de clones de Uno utilisent une puce USB « CH340 ». Sans son pilote, l’ordinateur ne crée pas de port : la carte est alimentée mais invisible.' },
  { id: 'portOccupe', fautif: 'autre', titre: 'Port gardé par un autre programme',
    etat: { ...BON, autre: 'page' },
    voit: 'Le port COM3 (Arduino Uno) est choisi, mais le téléversement échoue avec « Access is denied » (accès refusé).',
    verif: 'Regarder les autres fenêtres ouvertes : une page ou un moniteur série est-il resté connecté à la carte ?',
    repare: 'Fermer ou déconnecter l’autre programme, puis téléverser de nouveau.',
    expl: 'Un port ne peut être ouvert que par un seul programme à la fois. Tant qu’un autre programme (un second moniteur série, une page web connectée à la carte) le garde, le logiciel Arduino ne peut pas y envoyer le programme.' },
  { id: 'mauvaisPort', fautif: 'port', titre: 'Mauvais port choisi',
    etat: { ...BON, port: PORT_AUTRE },
    voit: 'Le téléversement échoue avec des lignes « not in sync » : le logiciel envoie, personne ne répond.',
    verif: 'Débrancher la carte : le port qui disparaît de la liste est le sien. Le rebrancher et choisir ce port.',
    repare: 'Choisir le port de la carte (COM3, avec la mention Arduino Uno).',
    expl: 'COM4 est le port d’un autre appareil, pas celui de la carte : le programme est envoyé à quelqu’un qui ne sait pas le recevoir.' },
  { id: 'mauvaiseCarte', fautif: 'carte', titre: 'Mauvaise carte choisie',
    etat: { ...BON, choixCarte: 'mega' },
    voit: 'La compilation réussit, mais le téléversement échoue avec des lignes « timeout communicating with programmer ».',
    verif: 'Comparer la carte choisie dans Outils › Carte avec le nom écrit sur la carte réelle (« Uno »).',
    repare: 'Choisir « Arduino Uno » dans Outils › Carte.',
    expl: 'Le logiciel prépare le programme pour la carte choisie, puis le téléverse en parlant à la carte comme à ce modèle. Si la carte branchée est une autre carte, elle ne répond pas.' },
];
export const etatPanne = id => ({ ...(PANNES.find(x => x.id === id) || PANNES[0]).etat });
export function tiragePanne(rnd = Math.random, eviter = null) {
  const l = PANNES.filter(p => p.id !== eviter);
  return l[Math.min(l.length - 1, Math.floor(rnd() * l.length))].id;
}
// l'état réparé d'une panne : on corrige seulement l'élément fautif
export function reparer(p, fautif) {
  const q = { ...p };
  if (fautif === 'cable') { q.cable = 'donnees'; q.port = q.port || null; }
  if (fautif === 'pilote') q.pilote = true;
  if (fautif === 'autre') q.autre = null;
  if (fautif === 'port') q.port = portCarte(q) || PORT_OFFICIELLE;
  if (fautif === 'carte') q.choixCarte = 'uno';
  return q;
}
