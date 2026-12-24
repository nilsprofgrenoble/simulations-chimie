// Tests de la couche pure de la lecture sonore : node src/lectureSonore.test.mjs
import { prononcer, decouperPhrases, choisirVoix, creerLecteur, lectureActivee, empreinte, texteOral } from './lectureSonore.js';

let echecs = 0;
const verifier = (nom, obtenu, attendu) => {
  const ok = JSON.stringify(obtenu) === JSON.stringify(attendu);
  if (!ok) { echecs++; console.log(`✗ ${nom}\n   obtenu : ${JSON.stringify(obtenu)}\n   attendu: ${JSON.stringify(attendu)}`); }
};
const contient = (nom, texte, morceau) => { if (!texte.includes(morceau)) { echecs++; console.log(`✗ ${nom}\n   « ${texte} » ne contient pas « ${morceau} »`); } };

// Puissances de dix et unités
verifier('éthane : le H collé à un chiffre n’est plus lu « heures »', prononcer('l’éthane C2H6 est un gaz'), "l'éthane cé 2 ache 6 est un gaz");
contient('puissance de dix', prononcer('1,26 × 10⁻³ mol'), '1,26 fois dix puissance moins 3 molle');
verifier('mol·L⁻¹', prononcer('0,10 mol·L⁻¹'), '0,10 molle par litre');
verifier('g·mol⁻¹', prononcer('M = 249,68 g·mol⁻¹'), 'emme égale 249,68 gramme par molle');
verifier('g/mol', prononcer('249,68 g/mol'), '249,68 gramme par molle');
verifier('ohm', prononcer('R = 1000 Ω, puis 4,7 kΩ, en Ω.'), 'erre égale 1000 ohms, puis 4,7 kilo-ohms, en ohm.');
verifier('P en Pa', prononcer('avec P en Pa et h en m.'), 'avec la pression pé en pascal et la hauteur h en mètre.');
verifier('grandeur déjà nommée', prononcer('la pression P en Pa, la profondeur h en m'), 'la pression pé en pascal, la profondeur h en mètre');
verifier('unité après en', prononcer('Convertissez en cm, puis en s.'), 'Convertissez en centimètre, puis en seconde.');
verifier('en ne touche pas les mots', prononcer('en mesure et en hauteur'), 'en mesure et en hauteur');
verifier('J·g⁻¹·°C⁻¹', prononcer('4,18 J·g⁻¹·°C⁻¹'), '4,18 joule par gramme et par degré Celsius');
verifier('pluriel après un nombre', prononcer('Un bécher contient 100 mL, soit 5,0 mmol.'), 'Un bécher contient 100 millilitres, soit 5,0 millimolle.');
verifier('singulier sous 2', prononcer('on verse 1,0 mL'), 'on verse 1,0 millilitre');
verifier('°C et %', prononcer('à 25 °C, soit 12 %'), 'à 25 degrés Celsius, soit 12 pour cent');
verifier('m/s', prononcer('v = 3 m/s'), 'v égale 3 mètre par seconde');
// Formules
verifier('H2O', prononcer('de l’eau H2O'), "de l'eau ache 2 o");
verifier('CO2', prononcer('le CO2 dissous'), 'le cé o 2 dissous');
verifier('H₃O⁺', prononcer('les ions H₃O⁺ réagissent'), 'les ions ache 3 o plus réagissent');
verifier('formule longue renvoyée à l’écran', prononcer('l’acide C₂H₅COOH'), "l'acide, voir la formule écrite");
verifier('formule courte épelée', prononcer('l’éthane C₂H₆'), "l'éthane cé 2 ache 6");
verifier('charge double', prononcer('SO₄²⁻'), 'esse o 4 2 moins');
verifier('Cu²⁺', prononcer('ions Cu²⁺ en solution'), 'ions cé u 2 plus en solution');
verifier('formule longue entre parenthèses', prononcer('n(C₂H₅COO⁻) = 4,0 mmol'), 'n, voir la formule écrite, égale 4,0 millimolle');
verifier('Ca(OH)₂', prononcer('Ca(OH)₂'), 'cé a o ache 2');
verifier('mots ordinaires intacts', prononcer('Le tampon On ajoute Si possible'), 'Le tampon On ajoute Si possible');
verifier('pH et pKa', prononcer('pH = 4,9 et pKa = 4,9'), 'pé ache égale 4,9 et pé ka a égale 4,9');
// Flèches de réaction
verifier('équation de réaction : renvoyée à l’écran', prononcer('H₃O⁺ + C₂H₅COO⁻ → C₂H₅COOH + H₂O'), "voir l'équation de réaction écrite");
verifier('équilibre', prononcer('Dans le sens A ⇌ B on conclut'), "Dans le sens, voir l'équation de réaction écrite, on conclut");
// Formule MathML remplacée
verifier('formule affichée', prononcer('On utilise \uE000 pour calculer.'), 'On utilise, voir la formule écrite, pour calculer.');
// Découpage
const texte = 'Un bécher contient 100 mL d’eau pure, de pH égal à 7,0. On y verse 1,0 mL d’acide ! Quelle valeur ?';
const ph = decouperPhrases(texte);
verifier('3 phrases', ph.length, 3);
verifier('position fidèle', ph.map(p => texte.slice(p.debut, p.fin) === p.texte), [true, true, true]);
verifier('décimale non coupée', ph[0].texte.endsWith('7,0.'), true);
const long = 'Mot, '.repeat(120).trim();
const morceaux = decouperPhrases(long, 200);
verifier('texte long coupé', morceaux.length > 1 && morceaux.every(m => m.texte.length <= 200), true);
verifier('formule seule gardée', decouperPhrases('Avant. \uE000').length, 2);
// Voix : seules les voix françaises LOCALES comptent
const voix = [
  { name: 'Microsoft Denise Online (Natural) - French (France)', lang: 'fr-FR', localService: false },
  { name: 'Google français', lang: 'fr-FR', localService: false },
  { name: 'Microsoft Hortense - French (France)', lang: 'fr-FR', localService: true },
  { name: 'Thomas', lang: 'fr-FR', localService: true },
  { name: 'Alex', lang: 'en-US', localService: true },
];
verifier('voix locale choisie', choisirVoix(voix).name, 'Thomas');
verifier('aucune voix locale', choisirVoix(voix.filter(v => !v.localService)), null);
// Niveaux
verifier('TSTL activé (phase test)', lectureActivee(141, { 141: 'TSTL' }, [141]), true);
verifier('autre sim TSTL hors test', lectureActivee(5, { 5: 'TSTL' }, [141]), false);
verifier('phase test terminée', lectureActivee(5, { 5: 'TSTL' }, null), true);
verifier('BTS', lectureActivee(7, { 7: 'BTS ' }, null), true);
verifier('1G jamais', lectureActivee(10, { 10: '1G' }, null), false);
verifier('2GT', lectureActivee(56, { 56: '2GT' }, null), true);
verifier('1G jamais', lectureActivee(56, { 56: '1G' }, null), false);

// File d'attente : le bogue classique (cancel() déclenche « end » et relance la lecture)
class FauxUtterance { constructor(t) { this.text = t; } }
const journal = [];
let courante = null;
const synth = {
  speak(u) { courante = u; journal.push(u.text); },
  cancel() { const u = courante; courante = null; if (u && u.onend) u.onend(); },   // comportement réel : « end » après cancel
};
const finir = () => { const u = courante; courante = null; if (u && u.onend) u.onend(); };
let phrases = [], fin = false;
const l = creerLecteur({ synth, Utterance: FauxUtterance, phrases: ['un', 'deux', 'trois'].map(parle => ({ parle })), onFin: () => { fin = true; }, attendre: fn => fn() });
l.demarrer();
verifier('lecture démarrée', journal, ['un']);
finir();
verifier('phrase suivante', journal, ['un', 'deux']);
l.pause();
verifier('pause : rien ne repart seul', journal, ['un', 'deux']);
l.reprendre();
verifier('reprise sur la même phrase', journal, ['un', 'deux', 'deux']);
l.arreter();
verifier('arrêt : rien ne repart seul', [journal.length, l.etat()], [3, 'arret']);
l.demarrer(); finir(); finir(); finir();
verifier('lecture jusqu’au bout', [fin, l.etat()], [true, 'arret']);

// Variables, sigles et symboles des cours de Systèmes et procédés
verifier('Rth', prononcer('La résistance thermique Rth, en K/W'), 'La résistance thermique erre té ache, en kelvin par watt');
verifier('indices collés', prononcer('TFE égale 15 °C et QvC égale 150 L/h'), 'té froid entrée égale 15 degrés Celsius et ku vé chaud égale 150 litre par heure');
verifier('lettre isolée', prononcer('G égale delta T / delta Y'), 'gé égale delta té sur delta i grec');
verifier('lettre + chiffre', prononcer('T1 et T2'), 'té 1 et té 2');
verifier('valeur absolue', prononcer('|Q| égale 5 J'), 'valeur absolue de ku égale 5 joules');
verifier('tesla', prononcer('1 µT égale 10⁻⁶ T'), '1 micro tesla égale dix puissance moins 6 tesla');
verifier('lettres grecques', prononcer('λ et θ'), 'lambda et thêta');
verifier('plage', prononcer('de 1 – 10 T'), 'de 1 à 10 teslas');
verifier('mot « Y a-t-il » intact', prononcer('Y a-t-il un capteur ?'), 'Ya-t-il un capteur?');
verifier('apostrophe : pas une lettre isolée', prononcer('C’est l’eau'), "C'est l'eau");

// Calculs et formules : renvoyés à l'écran ; les égalités chiffrées simples restent lues
verifier('calcul symbolique renvoyé à l’écran', prononcer('Y = Kp × (consigne − mesure), bornée de 0 à 100 %.'), 'voir la formule écrite, bornée de 0 à 100 pour cent.');
verifier('égalité simple lue', prononcer('Remettez Kp = 20 %/m.'), 'Remettez ka pé égale 20 pour cent par mètre.');
verifier('formule vide (MathML)', prononcer('Même formule : Rth = \uE000.'), 'Même formule: voir la formule écrite.');
verifier('puissance de dix lue', prononcer('n = 1,26 × 10⁻³ mol'), 'n égale 1,26 fois dix puissance moins 3 molle');
verifier('somme = valeur : le résultat est lu', prononcer('avec Vbase + Vacide = 100 mL'), 'avec, voir la formule écrite, égale 100 millilitres');

// Textes oraux : une phrase à calcul est remplacée par sa version rédigée ; les autres sont lues telles quelles
verifier('texte oral', texteOral('ES = consigne − H.').startsWith('L\'écart statique est la consigne'), true);
verifier('texte oral : blancs insensibles', texteOral('ES = consigne − H.') === texteOral('ES\u00a0= consigne − H.'), true);
verifier('phrase sans texte oral inchangée', texteOral('Un bécher.'), 'Un bécher.');

// Empreinte : stable, courte, sensible au moindre changement
verifier('empreinte stable', empreinte('Un bécher.'), empreinte('Un bécher.'));
verifier('empreinte sensible', empreinte('Un bécher.') !== empreinte('Un bécher,'), true);
verifier('empreinte format', /^[0-9a-z]{8,11}$/.test(empreinte('Un bécher.')), true);

// Lecture avec enregistrements : audio si disponible, sinon voix du navigateur, pause réelle de l'audio
const jAudio = [];
const faux = {
  src: '', playbackRate: 1, onended: null, onerror: null, enPause: false,
  play() { jAudio.push('play ' + this.src); this.enPause = false; return Promise.resolve(); },
  pause() { jAudio.push('pause'); this.enPause = true; },
};
const jNav = [];
let nav = null;
const synth2 = { speak(u) { nav = u; jNav.push(u.text); }, cancel() { const u = nav; nav = null; if (u && u.onend) u.onend(); } };
const ph2 = [{ parle: 'a', h: 'ha' }, { parle: 'b', h: null }, { parle: 'c', h: 'hc' }];
let fin2 = false;
const l2 = creerLecteur({ synth: synth2, Utterance: FauxUtterance, phrases: ph2, audio: faux, urlAudio: p => (p.h ? `/x/${p.h}.mp3` : null), vitesse: 1.2, onFin: () => { fin2 = true; }, attendre: fn => fn() });
l2.demarrer();
verifier('phrase 1 : enregistrement', [jAudio[jAudio.length - 1], jNav.length, faux.playbackRate.toFixed(3)], ['play /x/ha.mp3', 0, '1.143']);
l2.pause();
verifier('pause audio : vraie pause', [faux.enPause, l2.etat()], [true, 'pause']);
l2.reprendre();
verifier('reprise audio : même fichier', jAudio[jAudio.length - 1], 'play /x/ha.mp3');
faux.onended();
verifier('phrase 2 sans enregistrement : voix du navigateur', jNav, ['b']);
nav.onend();
verifier('phrase 3 : enregistrement', jAudio[jAudio.length - 1], 'play /x/hc.mp3');
faux.onerror();
verifier('fichier introuvable : repli sur la voix du navigateur', jNav, ['b', 'c']);
nav.onend();
verifier('fin de lecture', [fin2, l2.etat()], [true, 'arret']);
// Sans voix du navigateur : la phrase sans enregistrement est sautée
const jA3 = [];
const faux3 = { ...faux, play() { jA3.push(this.src); return Promise.resolve(); } };
let fin3 = false;
const l3 = creerLecteur({ synth: null, Utterance: null, phrases: ph2, audio: faux3, urlAudio: p => (p.h ? `/x/${p.h}.mp3` : null), onFin: () => { fin3 = true; }, attendre: fn => fn() });
l3.demarrer(); faux3.onended(); faux3.onended();
verifier('sans voix navigateur : phrase sautée', [jA3, fin3], [['/x/ha.mp3', '/x/hc.mp3'], true]);

if (echecs) { console.log(`${echecs} échec(s)`); process.exit(1); }
console.log('lectureSonore : tous les tests passent');
