import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, coordSvg, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dSpectreModele";
import { Analyseur, Ecoute, COUL_RANG } from "./Sti2dSonCommun";
import { SceneSynthe, SceneTelephone, SvgCarteSomme, SvgCarteRangs, SvgCarteLire, SvgCarteTimbre, SvgCarteFormes, SvgCarteTransmettre, BLEU, VERT, ORANGE } from "./Sti2dSpectreScenes";

// ====================================================
// SIM 474 — « Spectre d'un signal périodique : fondamental, harmoniques et timbre » (Tle STI2D, « Notion d'onde » et « Ondes sonores »).
//  Capacités et modèle : en-tête de sti2dSpectreModele.js. Un synthétiseur additionne des sinusoïdes ; la note est ensuite envoyée par téléphone.
//  Notations (ordre d'apparition) : u(t) (V), T (s), f (Hz), n (rang, sans unité), f_n (Hz).
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 474, CLE = 'sti2-spectre-p1';
declarerDefis(SIM_ID, [['frequence', 'Lire la fréquence d’un signal'], ['spectre', 'Exploiter un spectre'], ['associer', 'Associer un spectre et une courbe']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_F = <Formule><mi>f</mi><mo>=</mo><mfrac><mn>1</mn><mi>T</mi></mfrac></Formule>;
const F_N = <Formule><mi>n</mi><mo>=</mo><mfrac><msub><mi>f</mi><mi>n</mi></msub><mi>f</mi></mfrac></Formule>;
const F_FN = <Formule><msub><mi>f</mi><mi>n</mi></msub><mo>=</mo><mi>n</mi><mo>×</mo><mi>f</mi></Formule>;

const RALENTI = 800;                                               // 4,0 ms de signal durent 3,2 s à l'écran
const JAUNE = COUL_RANG[1], CYAN = '#38bdf8', BLANC = '#f8fafc';
const CREUX = 1.7;                                                 // amplitude qui donne à la membrane sa course maximale
const NOMS = ['', 'fondamental', 'rang 2', 'rang 3', 'rang 4', 'rang 5'];
const fn = s => t => M.u(s, t);
const membrane = s => t => (M.u(s, t) - s.dc) / CREUX;
const signal = (courbes, o = {}) => ({ type: 'signal', courbes, tmax: 0.010, pasT: 0.001, yMin: -2, yMax: 2, pas: 1, fin: 0.2, ...o });
const spectre = (raies, o = {}) => ({ type: 'spectre', raies, fMax: 1500, pasF: 250, finF: 50, aMax: 1.2, pas: 0.2, fin: 0.1, ...o });
const barres = (s, noms = false, o = {}) => [...(s.dc ? [{ f: 0, a: Math.abs(s.dc), couleur: COUL_RANG[0], ...o }] : []), ...M.raies(s).map(r => ({ f: r.f, a: r.a, couleur: COUL_RANG[r.n], nom: noms ? NOMS[r.n] : undefined, ...o }))];
const ecouter = (id, nom, s) => ({ id, nom, comps: M.pourEcoute(s) });
const borner = (v, a, b) => Math.min(b, Math.max(a, v));
const RECUE = M.transmettre(M.NOTE, ...M.TELEPHONE);

export function SimulationSpectreSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviF, noterF] = useCompteurDefi(), [suiviS, noterS] = useCompteurDefi(), [suiviA, noterA] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [rangs, setRangs] = useState([1, 2]), [decale, setDecale] = useState(false);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 0.9), td0 = useHorloge(enGuide && decale, `decale${decale}`, 9);
  const ts = tg / RALENTI, spot = ts % 0.008;
  const avance = decale ? borner(td0 / 1.6, 0, 1) : 0, formeB = { ...M.NOTE, av: M.AVANCE.map(v => v * avance) };
  const enConstruction = { ...M.NOTE, a: M.AMP.map((a, i) => (rangs.includes(i + 1) ? a : 0)) };
  const ajouter = n => setRangs(l => (l.includes(n) ? l.filter(x => x !== n) : [...l, n]));
  const ETAPES = [
    { id: 'touche', titre: 'Une touche, un son',
      texte: <>Un <strong>synthétiseur</strong> fabrique une note : il envoie une tension au haut-parleur, qui pousse l’air. La touche si₂ reste enfoncée. Ici, le mouvement est 800 fois plus lent qu’en réalité.</>,
      tache: { type: 'qcm', q: 'Observez la membrane du haut-parleur. Comment bouge-t-elle ?', ordreFixe: true, bonne: 1,
        options: ['Elle avance, puis s’arrête', 'Elle refait sans cesse le même mouvement', 'Elle bouge au hasard, sans jamais se répéter'],
        expl: 'Le même mouvement revient à intervalles réguliers : la tension et le son sont périodiques.',
        indice: 'Suivez la membrane pendant une dizaine de secondes.' } },
    { id: 'periode', titre: 'Lire la période',
      texte: <>Un analyseur affiche la tension u(t) aux bornes du haut-parleur. La <strong>période</strong> T est la durée du motif qui se répète.</>,
      tache: { type: 'num', q: 'Période T du signal', unite: 'ms', vrai: 4, tol: 0.04, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Un sommet principal est suivi du même sommet 4 carreaux plus loin.', 'Un carreau vaut 1 ms : T = 4,0 ms.'],
        pieges: [[2, 'C’est une demi-période : le motif complet va d’un sommet principal au sommet principal suivant.'], [8, 'C’est la durée de deux motifs.'], [10, 'C’est la durée de tout l’écran.'], [0.004, 'C’est la bonne durée, mais en secondes : la réponse est attendue en millisecondes.']],
        expl: 'T = 4,0 ms.', indice: 'Repérez un sommet principal, puis le suivant : quelle durée les sépare ?' } },
    { id: 'frequence', titre: 'Calculer la fréquence',
      texte: <>La <strong>fréquence</strong> f est le nombre de périodes par seconde, en hertz (Hz) :{F_F}T doit être en <strong>secondes</strong>. On divise les millisecondes par 1000 : 4,0{NB}ms = 0,0040{NB}s.</>,
      tache: { type: 'num', q: 'Fréquence f du signal', unite: 'Hz', vrai: 250, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['T = 4,0 ms = 0,0040 s.', 'f = frac(1|T) = frac(1|0,0040) = 250 Hz.'],
        pieges: [[0.25, 'T est restée en millisecondes : convertissez en secondes.'], [0.004, 'C’est la période en secondes : il faut calculer 1 divisé par T.']],
        expl: 'f = 250 Hz : la membrane fait 250 allers-retours par seconde.', indice: 'Divisez 1 par 0,0040.' } },
    { id: 'pur', titre: 'Un son pur et son spectre',
      texte: <>Le synthétiseur part toujours d’un <strong>son pur</strong> : une seule sinusoïde. L’analyseur en donne aussi le <strong>spectre d’amplitude</strong> : un trait, appelé <strong>raie</strong>, par sinusoïde.<Ecoute key="pur" sons={[ecouter('pur', 'Écouter le son pur', M.PUR), ecouter('note', 'Écouter la note', M.NOTE)]}/></>,
      tache: { type: 'qcm', q: 'Que nous apprend cette raie ?', ordreFixe: true, bonne: 0,
        options: ['La sinusoïde a une fréquence de 250 Hz et une amplitude de 1,0 V', 'La sinusoïde a une amplitude de 250 V et une fréquence de 1,0 Hz', 'Le signal est la somme de 250 sinusoïdes, d’amplitude 1,0 V chacune'],
        expl: 'La position de la raie donne la fréquence, sa hauteur donne l’amplitude : la valeur maximale de la sinusoïde.',
        indice: 'Lisez le nom de chaque axe du spectre.' } },
    { id: 'rang2', titre: 'Ajouter une sinusoïde',
      texte: <>Le synthétiseur <strong>ajoute</strong> maintenant une deuxième sinusoïde, de fréquence 500{NB}Hz : elle oscille deux fois plus vite que la première. Imaginez la somme des deux.</>,
      tache: { type: 'qcm', q: 'Que devient le signal ?', ordreFixe: true, bonne: 2,
        options: ['Il devient deux fois plus rapide : sa période passe de 4,0 ms à 2,0 ms', 'Il reste une sinusoïde de période 4,0 ms, mais avec des sommets plus hauts', 'Sa période reste 4,0 ms, mais ce n’est plus une sinusoïde'],
        expl: 'Au bout de 4,0 ms, la première sinusoïde a fait un tour et la seconde deux : le motif recommence. La somme, en blanc, a une autre forme. Le spectre montre deux raies.',
        indice: 'Au bout de combien de temps les deux sinusoïdes repartent-elles ensemble ?' } },
    { id: 'autres', titre: 'Reconstruire la note',
      texte: <>La raie de même fréquence que le signal est le <strong>fondamental</strong> (rang 1). Les suivantes sont les <strong>harmoniques</strong>. Ajoutez ceux qui manquent et regardez la courbe changer.
        <div role="group" aria-label="Harmoniques à ajouter" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>{[2, 3, 4, 5].map(n => { const a = rangs.includes(n); return <button key={n} type="button" data-rang={n} aria-pressed={a} onClick={() => ajouter(n)} style={{ ...stylePetitBouton(a, BLEU), minHeight: 44, fontSize: 14.5 }}>{a ? '✓' : '+'} {n * 250}{NB}Hz</button>; })}</div></>,
      tache: { type: 'action', ok: rangs.length === 5, label: 'Tout ajouter', faire: () => setRangs([1, 2, 3, 4, 5]), consigne: rangs.length === 5 ? 'C’est la courbe du début : la note est la somme de cinq sinusoïdes. Un son à plusieurs raies est un son complexe.' : 'Ajoutez les harmoniques manquants.' } },
    { id: 'lire', titre: 'Lire une amplitude',
      retenirTitre: 'Décomposer un signal périodique', retenir: <><SvgCarteSomme/><ul style={ULS}><li>Fondamental : même fréquence que le signal.</li><li>Une seule sinusoïde : son pur. Plusieurs : son complexe.</li></ul></>,
      texte: <>Voici le spectre complet de la note. Sur l’axe vertical, un petit carreau vaut 0,1{NB}V.</>,
      tache: { type: 'num', q: 'Amplitude de l’harmonique à 750 Hz', unite: 'V', vrai: 0.4, tol: 0.05, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['On cherche 750 Hz sur l’axe horizontal.', 'Le sommet de cette raie est à 0,40 V sur l’axe vertical.'],
        pieges: [[0.6, 'C’est l’amplitude de l’harmonique à 500 Hz.'], [0.2, 'C’est l’amplitude de l’harmonique à 1000 Hz.'], [4, 'Vous avez compté les petits carreaux : chacun vaut 0,1 V.'], [1, 'C’est l’amplitude du fondamental.']],
        expl: 'Amplitude : 0,40 V.', indice: 'Partez de 750 Hz, montez jusqu’en haut de la raie, puis allez vers l’axe vertical.' } },
    { id: 'rang', titre: 'Le rang d’un harmonique',
      texte: <>La fréquence f<sub>n</sub> d’un harmonique est un multiple entier de la fréquence f du signal. Ce nombre entier est son <strong>rang</strong> n :{F_N}Rappel : f = 250{NB}Hz.</>,
      tache: { type: 'num', q: 'Rang n de l’harmonique à 1000 Hz', unite: '', vrai: 4, tol: 0.01, cs: 1, affiche: v => nbf(v, 0),
        calcul: () => ['n = frac(f_n|f) = frac(1000|250) = 4.'],
        pieges: [[3, 'Le fondamental compte : il est de rang 1.'], [750, 'On divise les deux fréquences, on ne les soustrait pas.'], [0.25, 'La fraction est à l’envers : la fréquence de l’harmonique est au numérateur.']],
        expl: 'n = 4. Une raie à 600 Hz donnerait 2,4 : ce ne serait pas un harmonique de ce signal.', indice: 'Combien de fois 250 dans 1000 ?' } },
    { id: 'continu', titre: 'Une raie à 0 Hz',
      retenirTitre: 'Rang d’un harmonique', retenir: <><SvgCarteRangs/>{F_FN}<ul style={ULS}><li>Le rang n est un nombre entier. Le fondamental est de rang 1.</li></ul></>,
      texte: <>On branche l’analyseur plus tôt, à la sortie de l’électronique du synthétiseur. Le signal a la même forme, mais il est décalé vers le haut. Une raie apparaît à 0{NB}Hz.</>,
      tache: { type: 'qcm', q: 'Que représente cette nouvelle raie ?', ordreFixe: true, bonne: 1,
        options: ['La valeur maximale atteinte par le signal : 2,0 V', 'La composante continue du signal : 2,0 V', 'Un harmonique très grave'],
        expl: 'La courbe oscille autour de 2,0 V, sa valeur moyenne : c’est la composante continue. Le spectre n’en donne que la valeur absolue, pas le signe. Elle ne fait pas vibrer la membrane : on ne l’entend pas.',
        indice: 'Autour de quelle valeur la courbe oscille-t-elle ? Une grandeur de fréquence nulle varie-t-elle ?' } },
    { id: 'hauteur', titre: 'Changer de touche : la hauteur',
      retenirTitre: 'Lire un spectre', retenir: <><SvgCarteLire/><ul style={ULS}><li>À 0{NB}Hz : valeur absolue de la composante continue.</li></ul></>,
      texte: <>On joue une deuxième note, plus <strong>aiguë</strong>. Le réglage du synthétiseur ne change pas. Comparez les deux spectres.<Ecoute key="hauteur" sons={[ecouter('A', 'Écouter A (si₂)', M.NOTE), ecouter('B', 'Écouter B (si₃)', M.AIGUE)]}/></>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui a changé dans le spectre ?', ordreFixe: true, bonne: 2,
        options: ['L’amplitude des raies : elles sont toutes plus hautes', 'Le nombre de raies : il y en a deux fois plus', 'La fréquence des raies : le fondamental est à 500 Hz'],
        expl: 'Le fondamental passe de 250 Hz à 500 Hz et les harmoniques suivent. La hauteur d’un son, grave ou aigu, est la fréquence de son fondamental.',
        indice: 'Comptez les raies, puis comparez leurs hauteurs et leurs positions.' } },
    { id: 'timbre', titre: 'Changer de réglage : le timbre',
      texte: <>On revient à la touche si₂, avec un autre réglage du synthétiseur. Attention : pour le son B, la raie la plus haute n’est pas la première.<Ecoute key="timbre" sons={[ecouter('A', 'Écouter A', M.NOTE), ecouter('B', 'Écouter B', M.TIMBRE_B)]}/></>,
      tache: { type: 'qcm', q: 'Qu’ont en commun les sons A et B ?', ordreFixe: true, bonne: 0,
        options: ['Leur hauteur : ils ont la même période et le même fondamental', 'Leur timbre : ils ont le même nombre de raies, aux mêmes places', 'Rien : B est plus aigu que A'],
        expl: 'Les deux motifs se répètent toutes les 4,0 ms : le fondamental est à 250 Hz, même s’il est plus faible dans B. Seules les amplitudes changent : c’est la même note avec un autre timbre.',
        indice: 'Comparez les périodes des deux courbes, puis les amplitudes des raies.' } },
    { id: 'formes', titre: 'Deux formes, un seul spectre ?',
      retenirTitre: 'Hauteur et timbre', retenir: <><SvgCarteTimbre/><ul style={ULS}><li>Hauteur : fréquence du fondamental.</li><li>Timbre : ce qui distingue deux sons de même hauteur. Il dépend des harmoniques présents et de leurs amplitudes.</li></ul></>,
      texte: <>On garde les cinq sinusoïdes de la note, mais on <strong>décale dans le temps</strong> celles de rangs 2 et 4.
        <div style={{ marginTop: 8 }}><button type="button" data-decaler aria-pressed={decale} onClick={() => setDecale(o => !o)} style={{ ...stylePetitBouton(decale, VERT), minHeight: 44, fontSize: 14.5 }}>{decale ? 'Remettre comme avant' : 'Décaler les rangs 2 et 4'}</button></div>
        <Ecoute key="formes" note={false} sons={[ecouter('A', 'Écouter avant', M.NOTE), ecouter('B', 'Écouter après', M.NOTE_DECALEE)]}/></>,
      tache: { type: 'qcm', q: 'Après le décalage, que constate-t-on ?', ordreFixe: true, bonne: 1,
        options: ['La courbe et le spectre changent tous les deux', 'La courbe change, mais le spectre reste identique', 'Le spectre change, mais la courbe reste identique'],
        expl: 'Fréquences et amplitudes sont les mêmes : le spectre ne change pas. Un spectre d’amplitude ne suffit donc pas à retrouver la forme du signal. À l’oreille, la différence est à peine perceptible.',
        indice: 'Appuyez sur « Décaler » en regardant la courbe, puis recommencez en regardant les raies.' } },
    { id: 'intervalle', titre: 'Que faut-il transmettre ?',
      retenirTitre: 'Limite du spectre d’amplitude', retenir: <><SvgCarteFormes/><ul style={ULS}><li>Deux signaux de formes différentes peuvent avoir le même spectre d’amplitude.</li></ul></>,
      texte: <>On veut envoyer la note à un ami sans l’abîmer. L’appareil de transmission ne laisse passer qu’un <strong>intervalle de fréquences</strong>. Les raies en dehors sont perdues.</>,
      tache: { type: 'qcm', q: 'Quel intervalle faut-il pour garder le fondamental et tous les harmoniques ?', ordreFixe: true, bonne: 2,
        options: ['De 0 Hz à 250 Hz', 'De 500 Hz à 1250 Hz', 'De 250 Hz à 1250 Hz'],
        expl: 'Il faut aller de la raie la plus basse, 250 Hz, à la plus haute, 1250 Hz.',
        indice: 'Repérez la première et la dernière raie du spectre.' } },
    { id: 'telephone', titre: 'La note passe au téléphone',
      texte: <>Un téléphone classique transmet les fréquences de 300{NB}Hz à 3400{NB}Hz. La note a besoin de l’intervalle de 250{NB}Hz à 1250{NB}Hz.<Ecoute key="telephone" sons={[ecouter('A', 'Écouter la note envoyée', M.NOTE), ecouter('B', 'Écouter la note reçue', RECUE)]}/></>,
      tache: { type: 'qcm', q: 'Que reçoit votre ami ?', ordreFixe: true, bonne: 0,
        options: ['La note sans son fondamental : son timbre a changé', 'La note complète, car 1250 Hz est inférieur à 3400 Hz', 'Le fondamental seul : les harmoniques sont perdus'],
        expl: '250 Hz est inférieur à 300 Hz : le fondamental est perdu, les quatre harmoniques passent. Le timbre change. L’oreille reconnaît pourtant encore la même note, car le motif se répète toujours toutes les 4,0 ms.',
        indice: 'Placez chaque raie par rapport à 300 Hz et à 3400 Hz.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Transmettre un signal', retenir: <><SvgCarteTransmettre/><ul style={ULS}><li>Une raie hors de l’intervalle est perdue : le timbre change.</li></ul></>,
      texte: <>Une note de synthétiseur, trois lectures :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['Hauteur', 'fréquence du fondamental', '250 Hz'], ['Timbre', 'harmoniques et amplitudes', '4 harmoniques'], ['À transmettre', 'de la première à la dernière raie', '250 à 1250 Hz']].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i === 1 ? 400 : 700 }}>{v}</td>)}</tr>)}
        </tbody></table>
        À vous de composer un son : jouez au clavier et tirez sur les raies.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);

  const sceneGuide = () => {
    const an = (panneaux, o) => <div key="a"><Analyseur etroit={etroit} spot={spot} panneaux={panneaux} {...o}/></div>;
    const synthe = (s = M.NOTE, touche = 250) => <div key="s"><SceneSynthe etroit={etroit} f={membrane(s)} t={ts} touche={touche}/></div>;
    const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
    const cote = o => ({ calque: ({ X, Y }) => <g fill="none" stroke="#fdba74" strokeWidth="2.6"><path d={`M${X(0.00035)},${Y(1.67)} H${X(0.00435)} m-9,-5 l9,5 l-9,5 M${X(0.00035) + 9},${Y(1.67) - 5} l-9,5 l9,5`}/><text x={X(0.00235)} y={Y(1.67) + 20} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fdba74" stroke="#0e2836" strokeWidth="5" paintOrder="stroke">T = 4,0 ms</text></g>, ...o });
    const note = [{ f: fn(M.NOTE), couleur: JAUNE }];
    if (idE === 'touche') return pile(synthe(), !etroit && reussie && an([signal(note)]));
    if (idE === 'periode' || idE === 'frequence') return pile(!etroit && synthe(), an([signal(note, { h: etroit ? 150 : 170, ...(idE === 'frequence' || reussie ? cote() : {}) })]));
    if (idE === 'pur') return an([signal([{ f: fn(M.PUR), couleur: JAUNE }]), spectre(barres(M.PUR))]);
    if (idE === 'rang2') {
      const deux = M.son(250, [1, 0.6]), h2 = M.sinusoide(M.NOTE, 2);
      return an([signal([...(reussie ? [{ f: fn(deux), couleur: BLANC, ep: 4 }] : []), { f: fn(M.PUR), couleur: JAUNE, ep: reussie ? 2 : 3, opacite: reussie ? 0.75 : 1 }, { f: fn(h2), couleur: CYAN, ep: reussie ? 2 : 3, opacite: reussie ? 0.75 : 1 }],
        { legende: [...(reussie ? [['somme', BLANC]] : []), ['250 Hz', JAUNE], ['500 Hz', CYAN]] }), spectre(barres(reussie ? deux : M.PUR))]);
    }
    if (idE === 'autres') return an([signal([{ f: fn(enConstruction), couleur: BLANC }]), spectre([...barres(enConstruction, true), ...M.raies(M.NOTE).filter(r => !rangs.includes(r.n)).map(r => ({ f: r.f, a: r.a, couleur: '#94a3b8', ombre: true }))])]);
    if (idE === 'lire') return an([...(etroit ? [] : [signal(note)]), spectre(barres(M.NOTE), { h: 170, calque: ({ X, Y, x0 }) => (reussie ? <path d={`M${X(750)},${Y(0.4)} H${x0}`} stroke="#4ade80" strokeWidth="2.6" strokeDasharray="7 5"/> : null) })]);
    if (idE === 'rang') return an([...(etroit ? [] : [signal(note)]), spectre(barres(M.NOTE).map((r, i) => ({ ...r, nom: reussie ? NOMS[i + 1] : i === 0 ? 'fondamental' : undefined })), { h: 170 })]);
    if (idE === 'continu') return an([signal([{ f: fn(M.NOTE_DC), couleur: JAUNE }], { yMin: 0, yMax: 4, calque: ({ Y, x0, x1 }) => (reussie ? <path d={`M${x0},${Y(2)} H${x1}`} stroke={COUL_RANG[0]} strokeWidth="2.6" strokeDasharray="8 5"/> : null), legende: reussie ? [['composante continue', COUL_RANG[0]]] : undefined }), spectre(barres(M.NOTE_DC), { aMax: 2.4, pas: 0.4 })]);
    if (idE === 'hauteur') return pile(!etroit && synthe(M.AIGUE, 500), an([spectre(barres(M.NOTE), { fMax: 3000, pasF: 500, finF: 250, fin: 0.2, pas: 0.4, h: 100, nom: 'A : amplitude (V)' }), spectre(barres(M.AIGUE), { fMax: 3000, pasF: 500, finF: 250, fin: 0.2, pas: 0.4, h: 100, nom: 'B : amplitude (V)' })]));
    if (idE === 'timbre') return an([signal([{ f: fn(M.NOTE), couleur: JAUNE }, { f: fn(M.TIMBRE_B), couleur: CYAN }], { legende: [['A', JAUNE], ['B', CYAN]] }),
      spectre([...barres(M.NOTE, false, { couleur: JAUNE, dx: -5 }), ...barres(M.TIMBRE_B, false, { couleur: CYAN, dx: 5 })], { legende: [['A', JAUNE], ['B', CYAN]] })]);
    if (idE === 'formes') return an([signal([{ f: fn(formeB), couleur: BLANC }, ...(decale ? [{ f: fn(M.NOTE), couleur: JAUNE, ep: 2, tirets: '6 5' }] : [])], { legende: decale ? [['avant', JAUNE], ['après', BLANC]] : undefined }), spectre(barres(M.NOTE))]);
    if (idE === 'intervalle') return pile(!etroit && synthe(), an([spectre(barres(M.NOTE), { h: 170, zone: reussie ? [250, 1250] : undefined })]));
    if (idE === 'telephone') return pile((!etroit || !reussie) && <div key="t"><SceneTelephone s={M.NOTE} recu={reussie ? RECUE : null} t={tg} etroit={etroit}/></div>,
      (!etroit || reussie) && an([spectre(reussie ? [...barres(RECUE), { f: 250, a: 1, couleur: JAUNE, ombre: true }] : barres(M.NOTE), { fMax: 3500, pasF: 500, finF: 100, pas: 0.4, fin: 0.2, h: 130, zone: reussie ? M.TELEPHONE : undefined, legende: reussie ? [['zone transmise', '#4ade80']] : undefined })]));
    return pile(synthe(), !etroit && an([signal(note), spectre(barres(M.NOTE, true))]));
  };

  // ════════════════ EXPLORATION ════════════════
  const [touche, setTouche] = useState(250), [amp, setAmp] = useState(M.AMP), [dc, setDc] = useState(0), [forme, setForme] = useState('non'), [timbre, setTimbre] = useState('synthe');
  const [tel, setTel] = useState('aucun'), [libre, setLibre] = useState([400, 1600]), [touchee, setTouchee] = useState(false);
  const refA = useRef(null), prise = useRef(null), saisie = useRef(false);
  const tx = useHorloge(enExplore, 'explore', 0.9) / RALENTI;
  const emis = { f1: touche, a: amp, dc, av: forme === 'oui' ? M.AVANCE : M.PUR.av };
  const avecTel = tel !== 'aucun', zone = tel === 'classique' ? M.TELEPHONE : tel === 'hd' ? M.VOIX_HD : libre;
  const recu = avecTel ? M.transmettre(emis, ...zone) : emis;
  const FMAX = avecTel ? 4000 : 3000, NIV = 2;
  const regler = (n, v) => { const x = Math.round(borner(v, 0, n ? 1.2 : 2) * 20) / 20; setTouchee(true); setTimbre('perso'); if (n) setAmp(l => l.map((a, i) => (i === n - 1 ? x : a))); else setDc(x); };
  const reglerZone = (k, f) => { const x = Math.round(f / 50) * 50; setLibre(z => (k ? [z[0], borner(x, z[0] + 100, 4000)] : [borner(x, 0, z[1] - 100), z[1]])); };
  const ext = M.extremes(emis, 300), besoin = Math.max(Math.abs(ext.min), Math.abs(ext.max), 1), yM = [1, 2, 3, 4, 6, 8].find(v => v >= besoin - 1e-9) || 8;
  const poignees = ({ X, Y, x0, x1, y0, y1 }) => {
    const ecart = Math.min(17, (X(touche) - X(0)) / 2 + 2);
    const inv = c => (y1 - c.Y) / (y1 - y0) * NIV, invF = c => (c.X - x0) / (x1 - x0) * FMAX;
    const prendre = o => ev => { ev.preventDefault(); refA.current.setPointerCapture?.(ev.pointerId); saisie.current = true; prise.current = o; };
    const clavier = agir => ev => { const s = /Up|Right/.test(ev.key) ? 1 : /Down|Left/.test(ev.key) ? -1 : 0; if (ev.key.startsWith('Arrow') && s) { ev.preventDefault(); agir(s); } };
    return <g>
      {[[0, dc], ...amp.map((a, i) => [i + 1, a])].map(([n, a]) => { const f = n * touche, cx = X(f), cy = Y(a), c = COUL_RANG[n]; return f > FMAX ? null : (
        <g key={n} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-poignee={n} aria-label={n ? `Amplitude du rang ${n}, à ${f} hertz` : 'Composante continue, en volts'} aria-valuemin={0} aria-valuemax={n ? 1.2 : 2} aria-valuenow={a} aria-valuetext={`${nbf(a, 2)} V`}
          onPointerDown={prendre({ agir: p => regler(n, inv(p)) })} onKeyDown={clavier(s => regler(n, a + s * 0.05))}>
          {!touchee && n === 2 && <circle cx={cx} cy={cy} r="15" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
          <circle cx={cx} cy={cy} r={ecart} fill="transparent"/><circle className="fo-anneau" cx={cx} cy={cy} r="8.5" fill="#fff" stroke={c} strokeWidth="3.5"/><path d={`M${cx},${cy - 4.5} v9 m-2.6,-2.6 l2.6,2.6 l2.6,-2.6 M${cx - 2.6},${cy - 1.9} l2.6,-2.6 l2.6,2.6`} fill="none" stroke="#0f172a" strokeWidth="1.5"/></g>); })}
      {tel === 'libre' && libre.map((f, k) => <g key={`z${k}`} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-zone={k} aria-label={k ? 'Fréquence la plus haute transmise' : 'Fréquence la plus basse transmise'} aria-valuemin={0} aria-valuemax={4000} aria-valuenow={f} aria-valuetext={`${f} Hz`}
        onPointerDown={prendre({ agir: p => reglerZone(k, invF(p)) })} onKeyDown={clavier(s => reglerZone(k, f + s * 50))}>
        <rect x={X(f) - 16} y={y0 - 4} width="32" height="38" fill="transparent"/><rect className="fo-anneau" x={X(f) - 13} y={y0 + 2} width="26" height="22" rx="7" fill="#fff" stroke="#16a34a" strokeWidth="3"/><path d={`M${X(f) - 7},${y0 + 13} h14 m-4,-3.5 l4,3.5 l-4,3.5 M${X(f) - 3},${y0 + 9.5} l-4,3.5 l4,3.5`} fill="none" stroke="#166534" strokeWidth="2"/></g>)}
    </g>;
  };
  const gestes = { onPointerMove: ev => { if (prise.current && refA.current) prise.current.agir(coordSvg(refA.current, ev)); }, onPointerUp: () => { prise.current = null; }, onPointerCancel: () => { prise.current = null; }, onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; } };   // sinon, sur téléphone, lâcher la poignée ouvre le plein écran
  const nRecues = M.raies(recu).length, nEmises = M.raies(emis).length, fSig = M.frequence(emis), inter = M.intervalle(emis);
  const nomTouche = M.TOUCHES.find(k => k.f === touche).nom;
  const choisirTimbre = k => { setTimbre(k); setTouchee(true); if (M.TIMBRES[k]) setAmp(M.TIMBRES[k][1]); };
  const menu = (nom, v, agir, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={v} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>;
  const exploration = (
    <div className="sp-ex">
      <div className="sp-col">
        <div><SceneSynthe etroit={etroit} f={membrane(recu)} t={tx} touche={touche} jouer={f => { setTouche(f); setTouchee(true); }} invite={!touchee} maxWidth={620}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touchee ? 'La courbe, la membrane et l’écoute suivent vos réglages.' : 'Touchez une touche du clavier, ou tirez sur le sommet d’une raie.'}</div>
        <div><Analyseur svgRef={refA} gestes={gestes} etroit={etroit} plat={false} maxWidth={620} spot={tx % (2 / touche)} panneaux={[
          signal([{ f: fn(recu), couleur: BLANC }, ...(avecTel ? [{ f: fn(emis), couleur: JAUNE, ep: 1.8, tirets: '6 5', opacite: 0.8 }] : [])], { yMin: -yM, yMax: yM, pas: yM > 4 ? 2 : 1, fin: yM > 2 ? 0.5 : 0.2, legende: avecTel ? [['envoyé', JAUNE], ['reçu', BLANC]] : undefined }),
          spectre([...barres(emis).map(r => (avecTel && !(r.f === 0 ? zone[0] <= 0 : M.passe(r.f, ...zone)) ? { ...r, ombre: true } : r))], { fMax: FMAX, pasF: 500, finF: 100, aMax: NIV, pas: 0.5, fin: 0.1, h: 160, zone: avecTel ? zone : undefined, legende: avecTel ? [['zone transmise', '#4ade80']] : undefined, calque: poignees })]}/></div>
      </div>
      <div className="sp-col">
        <Ecoute key="explore" sons={[ecouter('son', avecTel ? 'Écouter le son reçu' : 'Écouter ce son', recu)]} note={false}/>
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          {menu('Réglage du synthétiseur', timbre, choisirTimbre, [...Object.entries(M.TIMBRES).map(([k, [n]]) => [k, n]), ...(timbre === 'perso' ? [['perso', 'votre réglage']] : [])])}
          {menu('Transmission', tel, v => { setTel(v); setTouchee(true); }, [['aucun', 'aucune : son direct'], ['classique', 'téléphone classique, 300 à 3400 Hz'], ['hd', 'voix haute définition, 50 à 7000 Hz'], ['libre', 'intervalle à régler (poignées vertes)']])}
          <Seg label="Rangs 2 et 4 décalés dans le temps" valeur={forme} onChange={setForme} options={[['non', 'non'], ['oui', 'oui']]}/>
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Touche" valeur={`${nomTouche} : ${touche}${NB}Hz`}/>
          <LigneMesure nom="Fréquence du signal" valeur={fSig ? `${nbf(fSig, 0)}${NB}Hz` : '–'}/>
          <LigneMesure nom="Période" valeur={fSig ? `${nbf(1000 / fSig, 2)}${NB}ms` : '–'}/>
          <LigneMesure nom="Nature du son" valeur={nEmises === 0 ? 'silence' : nEmises === 1 ? 'pur' : 'complexe'}/>
          <LigneMesure nom="Intervalle à transmettre" valeur={!inter ? '–' : inter[0] === inter[1] ? `${inter[0]}${NB}Hz seulement` : `${inter[0]} à ${inter[1]}${NB}Hz`}/>
          {avecTel && <LigneMesure nom="Raies reçues (hors 0 Hz)" valeur={`${nRecues} sur ${nEmises}`} couleur={nRecues === nEmises ? VERT : '#dc2626'}/>}
          <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6, lineHeight: 1.5 }}>{nEmises === 0 ? 'Aucune sinusoïde : la membrane ne bouge pas.' : !avecTel ? (dc > 0 ? 'La composante continue décale la courbe, mais la membrane n’en tient pas compte.' : 'La touche fixe la hauteur, les amplitudes des raies fixent le timbre.') : nRecues === 0 ? 'Aucune raie ne passe : votre ami n’entend rien.' : nRecues < nEmises ? 'Des raies sont perdues : le timbre change.' : 'Toutes les raies passent : le timbre est conservé.'}</div>
        </div>
        {bloc('precis', 'Réglage précis des amplitudes', <div style={{ display: 'grid', gap: 6 }}>{[[0, dc], ...amp.map((a, i) => [i + 1, a])].map(([n, a]) => <label key={n} style={{ ...lbl, fontWeight: 700 }}>{n ? `Rang ${n} (${n * touche}${NB}Hz)` : 'Composante continue (0 Hz)'} : {nbf(a, 2)}{NB}V
          <input type="range" aria-label={n ? `Amplitude du rang ${n}` : 'Composante continue'} min={0} max={n ? 1.2 : 2} step={0.05} value={a} onChange={ev => regler(n, +ev.target.value)} style={{ width: '100%', minHeight: 34 }}/></label>)}</div>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('frequence'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const tdf = useHorloge(enDefi, d ? d.genre : '', 0.9) / RALENTI;
  const noter = ok => ({ frequence: noterF, spectre: noterS, associer: noterA })[d.genre](ok);
  const pieges = () => d.genre === 'frequence' ? [[d.vrai / 1000, 'La période est restée en millisecondes : convertissez-la en secondes.'], [d.T, 'C’est la période en millisecondes : il reste à calculer la fréquence.'], [2 * d.vrai, 'Vous avez pris la moitié du motif : allez jusqu’au même point du motif suivant.'], [d.vrai / 2, 'Vous avez pris la durée de deux motifs.']]
    : d.quoi === 'rang' ? [[d.vrai + 1, 'La raie à 0 Hz est la composante continue : elle ne compte pas dans les rangs.'], [d.vrai - 1, 'Le fondamental compte : il est de rang 1.'], [d.vrai * d.s.f1, 'C’est la fréquence de l’harmonique : divisez-la par celle du fondamental.']]
    : [[d.s.a[0], 'C’est l’amplitude du fondamental : la composante continue est la raie à 0 Hz.'], [d.s.a[1], 'C’est l’amplitude du rang 2 : la composante continue est la raie à 0 Hz.'], [d.s.f1, 'C’est une fréquence : on cherche une tension.']];
  const diagAssocier = () => {
    const c = d.choix['ABC'.indexOf(defi.rep)].s;
    if (c.f1 !== d.s.f1) return 'Cette courbe n’a pas la bonne période : la première raie, hors 0 Hz, donne la fréquence du signal.';
    if (!!c.dc !== !!d.s.dc) return d.s.dc ? 'Ce spectre a une raie à 0 Hz : la courbe ne doit pas être centrée sur 0 V.' : 'Cette courbe est décalée vers le haut : son spectre aurait une raie à 0 Hz.';
    return M.estPur(d.s) ? 'Ce spectre n’a qu’une raie hors 0 Hz : la courbe est une sinusoïde.' : 'Ce spectre a plusieurs raies : la courbe n’est pas une sinusoïde.';
  };
  const verifier = () => {
    if (d.genre === 'associer') { const ok = defi.rep === 'ABC'[d.vrai]; setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? '✓ Juste.' : defi.rep ? diagAssocier() : 'Choisissez d’abord une courbe.' })); if (defi.rep) noter(ok); return; }
    const tol = d.quoi === 'rang' ? 0.01 : 0.05, v = lireNombre(defi.rep), ok = accepte(v, defi.rep, d.vrai, tol);
    const msg = ok ? `✓ Juste : ${nbf(d.vrai, d.quoi === 'continue' ? 1 : 0)}${d.unite ? ` ${d.unite}` : ''}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges(), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  const TITRES = { frequence: 'Fréquence', spectre: 'Lire un spectre', associer: 'Associer' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[d.genre].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'frequence' && <>Un micro enregistre le son d’un instrument. Quelle est la <strong>fréquence</strong> de ce signal, en hertz ?</>}
      {d.quoi === 'continue' && <>Voici le spectre d’amplitude d’une tension périodique. Quelle est la <strong>valeur absolue de sa composante continue</strong>, en volts ?</>}
      {d.quoi === 'rang' && <>Voici le spectre d’amplitude d’une tension périodique. Quel est le <strong>rang</strong> de l’harmonique de fréquence {d.n * d.s.f1}{NB}Hz ?</>}
      {d.genre === 'associer' && <>Un seul des trois signaux A, B et C a ce spectre. <strong>Lequel ?</strong></>}
    </div>
    {d.genre === 'associer' ? <div role="group" aria-label="Votre réponse" style={{ display: 'flex', gap: 8 }}>{['A', 'B', 'C'].map(k => <button key={k} type="button" aria-pressed={defi.rep === k} onClick={() => setDefi(o => ({ ...o, rep: k, verifie: false }))} style={{ ...stylePetitBouton(defi.rep === k, BLEU), minHeight: 44, minWidth: 64, fontSize: 16 }}>{k}</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="text" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
        onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{d.unite && <>{NB}{d.unite}</>}</label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{d.genre === 'frequence' ? <>Choisissez un point de la courbe et allez jusqu’au même point du motif suivant. Convertissez cette durée en secondes, puis f = <Frac haut="1" bas="T"/>.</>
      : d.quoi === 'rang' ? <>n = <Frac haut={<>f<sub>n</sub></>} bas="f"/>, où f est la fréquence du fondamental : la première raie après 0{NB}Hz.</>
      : d.quoi === 'continue' ? <>Une composante continue ne varie pas : sa fréquence est nulle.</> : <>Lisez la fréquence du fondamental, calculez la période, puis regardez s’il y a une raie à 0{NB}Hz et combien il y a d’autres raies.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {d.genre === 'frequence' && <div>Le motif se répète toutes les {nbf(d.T, 1)}{NB}ms = {nbf(d.T / 1000, 4)}{NB}s. Puis f = <Frac haut="1" bas={nbf(d.T / 1000, 4)}/> = <strong>{nbf(d.vrai, 0)}{NB}Hz</strong>.</div>}
      {d.quoi === 'continue' && <div>La raie à 0{NB}Hz monte jusqu’à <strong>{nbf(d.vrai, 1)}{NB}V</strong>.</div>}
      {d.quoi === 'rang' && <div>Le fondamental est à {d.s.f1}{NB}Hz. n = <Frac haut={d.n * d.s.f1} bas={d.s.f1}/> = <strong>{d.vrai}</strong>.</div>}
      {d.genre === 'associer' && <div>La réponse est <strong>{'ABC'[d.vrai]}</strong>. Le fondamental est à {d.s.f1}{NB}Hz : la période vaut {nbf(1000 / d.s.f1, 1)}{NB}ms. {d.s.dc ? 'La raie à 0 Hz décale la courbe vers le haut. ' : 'Sans raie à 0 Hz, la courbe est centrée sur 0 V. '}{M.estPur(d.s) ? 'Une seule raie hors 0 Hz : c’est une sinusoïde.' : 'Plusieurs raies : ce n’est pas une sinusoïde.'}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'frequence') return <Analyseur etroit={etroit} spot={tdf % (2 * d.T / 1000)} panneaux={[signal([{ f: fn(d.s), couleur: JAUNE }], { h: 190, tmax: d.tmax / 1000, pasT: d.tmax === 10 ? 0.001 : 0.002, finT: d.tmax === 10 ? 0.0005 : 0.001 })]}/>;
    if (d.genre === 'spectre') return <Analyseur etroit={etroit} panneaux={[spectre(barres(d.s, false, { couleur: JAUNE }), { h: 200, fMax: d.fMax, pasF: d.s.f1, finF: d.s.f1 / 5, aMax: 2, pas: 0.5, fin: 0.1 })]}/>;
    const tm = d.f === 250 ? 0.010 : 0.020;
    return <Analyseur etroit={etroit} panneaux={[spectre(barres(d.s, false, { couleur: JAUNE }), { h: 92, fMax: 12 * d.f, pasF: 2 * d.f, finF: d.f, aMax: 1.2, pas: 0.4, fin: 0.2 }),
      ...d.choix.map((c, i) => signal([{ f: fn(c.s), couleur: CYAN }], { h: 76, sansAxe: i < 2, tmax: tm, pasT: tm / 10, fin: 0, nom: `${'ABC'[i]} : tension u (V)` }))]}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Note tenue</strong> : ni attaque, ni extinction. Dans un vrai instrument, elles comptent aussi dans le timbre.</li>
      <li><strong>Amplitudes inventées</strong> mais réalistes. Le synthétiseur est limité à cinq sinusoïdes.</li>
      <li><strong>Notes</strong> : la₃ vaut 440{NB}Hz. Les deux «{NB}si{NB}» sont arrondis à 250 et 500{NB}Hz (au lieu de 247 et 494{NB}Hz) pour des calculs simples.</li>
      <li><strong>Haut-parleur</strong> : la membrane suit exactement la tension, sans sa composante continue. Son mouvement est ralenti 800 fois et très agrandi.</li>
      <li><strong>Téléphone</strong> : coupure supposée nette. En réalité, l’affaiblissement est progressif. Intervalles usuels : 300 à 3400{NB}Hz pour un téléphone classique, 50 à 7000{NB}Hz pour la voix haute définition.</li>
      <li><strong>Écoute</strong> : les petits haut-parleurs (téléphone, ordinateur) rendent mal les graves. Le volume est ajusté automatiquement : il ne dépend pas des tensions affichées.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .sp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .sp-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .sp-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .sp-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .sp-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .sp-ex > *, .sp-l1 > * { min-width: 0; }
        .sp-touche:focus-visible rect { stroke: #dc2626; stroke-width: 3; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Spectre d’un signal périodique : fondamental, harmoniques et timbre</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un synthétiseur fabrique une note en additionnant des sinusoïdes.</div>
      {!enExplore && <div className="sp-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ frequence: suiviF, spectre: suiviS, associer: suiviA }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && <div>{sceneDefi()}</div>}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Mettez le fondamental à 0{NB}V. La période du signal change-t-elle ?</li>
            <li>Gardez seulement les rangs 2 et 4. Que devient la fréquence du signal ?</li>
            <li>Avec le téléphone classique, à partir de quelle touche le fondamental est-il transmis ?</li>
            <li>Décalez les rangs 2 et 4 en écoutant : la courbe change, et le son ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_F}{F_FN}<ul style={ULS}><li>Signal périodique : composante continue, fondamental et harmoniques.</li><li>Hauteur : fréquence du fondamental. Timbre : harmoniques présents et leurs amplitudes.</li><li>Intervalle à transmettre : de la première à la dernière raie utile.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
