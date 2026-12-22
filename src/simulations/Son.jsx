import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure, sci,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import * as M from "./sonModele";
import { Analyseur, Ecoute } from "./Sti2dSonCommun";
import { SceneSynthe, SvgCarteRangs, SvgCarteTimbre } from "./Sti2dSpectreScenes";
import { TOUCHES } from "./sti2dSpectreModele";
import { Echelle, SvgCarteNiveau, SvgCarteSources } from "./Sti2dNiveauScenes";
import { SceneAir, AnalyseurActif, SceneFete, CourbeDistance, SvgCarteOnde, SvgCarteDistance, COULS, BLEU, VERT, ORANGE, ROUGE, VIOLET } from "./SonScenes";

// ====================================================
// SIM 87 — « Son : spectre, hauteur, timbre et niveau sonore » (TSTL SPCL, « Ondes acoustiques » et « Ondes progressives périodiques »).
//  Capacités (BO) : modéliser une onde acoustique par la propagation d'une vibration et d'une surpression ; exploiter le spectre d'une onde périodique (fondamental,
//  harmoniques, composante de fréquence nulle) ; son pur ou complexe ; hauteur et timbre ; puissance proportionnelle au carré de l'amplitude ; niveau en décibels.
//  Parcours 1 : un clavier numérique imite des instruments. Parcours 2 : une fête en plein air. Refaite le 22 déc. 2026 avec les dessins et l'écoute des sims 474 et 475.
//  Notations (ordre d'apparition) : d (ms), T (s), f (Hz), n (rang), f_n (Hz) ; r (m), I et I_0 (W·m⁻²), L (dB).
// ====================================================
const SIM_ID = 87, CLES = ['son-guide-v2', 'son-guide-v2-p2'];
declarerDefis(SIM_ID, [['freq', 'Quelle est la fréquence fondamentale du son ?'], ['timbre', 'Quel son a la même hauteur mais un autre timbre ?'], ['niveau', 'Quel niveau sonore dans une autre situation ?']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Spectre, hauteur et timbre', '2. Niveau sonore'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_TF = <Formule><mi>f</mi><mo>=</mo><mfrac><mn>1</mn><mi>T</mi></mfrac></Formule>;
const F_FN = <Formule><msub><mi>f</mi><mi>n</mi></msub><mo>=</mo><mi>n</mi><mo>×</mo><mi>f</mi></Formule>;
const F_L = <Formule><mi>L</mi><mo>=</mo><mn>10</mn><mo>×</mo><mi>log</mi><mo>(</mo><mfrac><mi>I</mi><msub><mi>I</mi><mn>0</mn></msub></mfrac><mo>)</mo></Formule>;
const RALENTI = 800, JAUNE = COULS[1], CYAN = '#38bdf8', BLANC = '#f8fafc';
const NOM_TIMBRE = { pur: 'son pur', flute: 'flûte', clarinette: 'clarinette', violon: 'violon', creux: 'fondamental faible', nonper: 'cloche (non périodique)', bruit: 'bruit' };
const cfgDe = (preset, f1 = 500, u0 = 0) => ({ preset, f1, a: M.PRESETS[preset].a, u0 });
const VIOLON = cfgDe('violon'), PUR = cfgDe('pur'), GRAVE = cfgDe('violon', 250), CLARI = cfgDe('clarinette'), DECALE = cfgDe('violon', 500, 1), CLOCHE = cfgDe('nonper'), MYSTERE = cfgDe('clarinette', 250);
const fn = cfg => { const c = M.composantes(cfg), u0 = cfg.u0 || 0; return t => M.valeur(c, u0, t); };
const membrane = cfg => { const c = M.composantes(cfg), k = M.creux(cfg); return t => M.valeur(c, 0, t) / k; };
const rang = (cfg, c) => (M.typeDe(cfg.preset) === 'periodique' ? Math.round(c.f / cfg.f1) : 1);
const barres = (cfg, o = {}) => [...(cfg.u0 ? [{ f: 0, a: cfg.u0, couleur: COULS[0], ...o }] : []), ...M.composantes(cfg).map(c => ({ f: c.f, a: c.a, couleur: M.typeDe(cfg.preset) === 'periodique' ? COULS[rang(cfg, c)] : CYAN, ...o }))];
const signal = (courbes, o = {}) => ({ type: 'signal', courbes, tmax: 0.010, pasT: 0.001, yMin: -2, yMax: 3, pas: 1, fin: 0.5, ...o });
const spectre = (raies, o = {}) => ({ type: 'spectre', raies, fMax: 3500, pasF: 500, finF: 250, aMax: 1.2, pas: 0.4, fin: 0.2, ...o });
const naturel = p => (['flute', 'clarinette', 'violon'].includes(p) ? p : undefined);
const ecouter = (id, nom, cfg, gain = 1) => ({ id, nom, gain, comps: M.pourEcoute(cfg), timbre: naturel(cfg.preset), bruit: cfg.preset === 'bruit' });
const musique = (id, nom, L, Lmax) => ecouter(id, nom, cfgDe('violon', 440), Math.min(1, Math.max(0.06, 10 ** ((L - Lmax) / 30))));   // baisse adoucie, pour rester audible
const borner = (v, a, b) => Math.min(b, Math.max(a, v));

export function SimulationSon() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviF, noterF] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi(), [suiviN, noterN] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('son-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [rep, setRep] = useState([1.2, 9.4]), [rG, setRG] = useState(8);
  const tg = useHorloge(enGuide, `guide${parc}-${guide.etape}`, 0.9), ts = tg / RALENTI;
  const surSommet = t => Math.abs(t / 2 - Math.round(t / 2)) * 2 <= 0.15, ecart = Math.abs(rep[1] - rep[0]);
  const repOk = Math.abs(ecart - 6) <= 0.15 && rep.every(surSommet);
  const P1 = [
    { id: 'onde', titre: 'Un son dans l’air',
      texte: <>La membrane d’un haut-parleur vibre et pousse l’air. L’air se comprime puis se détend : c’est la <strong>surpression</strong>, positive là où l’air est comprimé. Le mouvement est très ralenti. Suivez la tranche d’air orange.</>,
      tache: { type: 'qcm', q: 'Que fait la tranche d’air orange ?', ordreFixe: true, bonne: 1,
        options: ['Elle avance jusqu’au micro, avec le son', 'Elle oscille autour de sa place', 'Elle reste immobile, seul le son bouge'],
        expl: 'Chaque tranche d’air oscille sur place et pousse la suivante, avec un petit retard. Ce qui avance jusqu’au micro, c’est la vibration, et avec elle la surpression : c’est l’onde sonore.',
        indice: 'Le trait pointillé marque sa place au repos.' } },
    { id: 'repere', titre: 'Mesurer trois périodes',
      retenirTitre: 'L’onde sonore', retenir: <><SvgCarteOnde/><ul style={ULS}><li>Une vibration et une surpression se propagent. L’air ne voyage pas.</li></ul></>,
      texte: <>Un <strong>clavier numérique</strong>, réglé sur « violon », joue un si₃. Le micro donne une tension u(t) : son motif se répète, le son est <strong>périodique</strong>. Pour mesurer précisément la période, on mesure <strong>trois</strong> motifs d’un coup.<Ecoute key="repere" sons={[ecouter('v', 'Écouter la note', VIOLON)]}/></>,
      tache: { type: 'action', ok: repOk, label: 'Placer pour moi', faire: () => setRep([2, 8]), consigne: 'Placez les repères 1 et 2 sur deux grands sommets, séparés de trois motifs.' } },
    { id: 'periode', titre: 'La période',
      texte: <>Entre les deux repères, la durée est d = 6,0{NB}ms, pour trois motifs. La <strong>période</strong> T est la durée d’<strong>un</strong> motif.</>,
      tache: { type: 'num', q: 'Période T du son', unite: 'ms', vrai: 2, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['T = frac(d|3) = frac(6,0|3) = 2,0 ms.'],
        pieges: [[6, 'C’est la durée de trois motifs : divisez-la par 3.'], [18, 'Il faut diviser par 3, pas multiplier.'], [0.002, 'C’est la bonne durée, mais en secondes : la réponse est attendue en millisecondes.']],
        expl: 'T = 2,0 ms.', indice: 'Trois motifs durent 6,0 ms : combien dure un seul motif ?' } },
    { id: 'freq', titre: 'La fréquence',
      texte: <>La <strong>fréquence</strong> f est le nombre de motifs par seconde, en hertz (Hz) :{F_TF}T doit être en <strong>secondes</strong> : 2,0{NB}ms = 0,0020{NB}s.</>,
      tache: { type: 'num', q: 'Fréquence f du son', unite: 'Hz', vrai: 500, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['f = frac(1|T) = frac(1|0,0020) = 500 Hz.'],
        pieges: [[0.5, 'T est restée en millisecondes : convertissez en secondes.'], [0.002, 'C’est la période en secondes : il faut calculer 1 divisé par T.']],
        expl: 'f = 500 Hz.', indice: 'Divisez 1 par 0,0020.' } },
    { id: 'pur', titre: 'Un son pur et son spectre',
      texte: <>On règle le clavier sur « son pur » : le signal est une <strong>sinusoïde</strong>. L’analyseur affiche aussi son <strong>spectre</strong> : un trait, appelé <strong>raie</strong>, par sinusoïde présente dans le son.<Ecoute key="pur" sons={[ecouter('p', 'Écouter le son pur', PUR)]}/></>,
      tache: { type: 'qcm', q: 'Que lit-on sur ce spectre ?', ordreFixe: true, bonne: 2,
        options: ['Le son dure 500 ms et sa période est de 1,0 s', 'Le son contient 500 sinusoïdes de même amplitude', 'Une sinusoïde de 500 Hz, d’amplitude 1,0 V'],
        expl: 'La position de la raie donne la fréquence, sa hauteur donne l’amplitude. Un son pur n’a qu’une raie.',
        indice: 'Lisez le nom de chaque axe du spectre.' } },
    { id: 'complexe', titre: 'Pur ou complexe ?',
      texte: <>On revient au réglage « violon », avec la même touche.<Ecoute key="complexe" sons={[ecouter('p', 'Écouter le son pur', PUR), ecouter('v', 'Écouter le violon', VIOLON)]}/></>,
      tache: { type: 'qcm', q: 'Le son du violon est-il pur ou complexe ?', ordreFixe: true, bonne: 0,
        options: ['Complexe : son spectre a plusieurs raies', 'Pur : son motif se répète à l’identique, il est donc périodique', 'Complexe : sa courbe n’est pas périodique'],
        expl: 'Un son pur a une seule raie, un son complexe en a plusieurs. Les deux peuvent être périodiques : ici, le motif dure toujours 2,0 ms.',
        indice: 'Comptez les raies.' } },
    { id: 'harm', titre: 'Fondamental et harmoniques',
      texte: <>La première raie a la même fréquence que le son, f = 500{NB}Hz : c’est le <strong>fondamental</strong>, de rang 1. Les suivantes sont les <strong>harmoniques</strong>. L’harmonique de rang n a pour fréquence :{F_FN}</>,
      tache: { type: 'num', q: 'Fréquence de l’harmonique de rang 4', unite: 'Hz', vrai: 2000, tol: 0.01, cs: 1, affiche: v => nbf(v, 0),
        calcul: () => ['f₄ = 4 × f = 4 × 500 = 2000 Hz.'],
        pieges: [[2500, 'C’est le rang 5 : le fondamental compte, il est de rang 1.'], [1500, 'C’est l’harmonique de rang 3.'], [504, 'On multiplie la fréquence par le rang, on ne l’ajoute pas.'], [125, 'On multiplie par le rang, on ne divise pas.']],
        expl: 'On retrouve bien une raie à 2000 Hz.', indice: 'Multipliez la fréquence du fondamental par le rang, puis vérifiez sur le spectre.' } },
    { id: 'hauteur', titre: 'Changer de touche : la hauteur',
      retenirTitre: 'Spectre d’un son périodique', retenir: <><SvgCarteRangs/>{F_FN}<ul style={ULS}><li>Une seule raie{NB}: son pur. Plusieurs raies{NB}: son complexe.</li></ul></>,
      texte: <>On garde le réglage « violon » et on joue une autre touche. Comparez les deux spectres.<Ecoute key="hauteur" sons={[ecouter('A', 'Écouter A (si₃)', VIOLON), ecouter('B', 'Écouter B (si₂)', GRAVE)]}/></>,
      tache: { type: 'qcm', q: 'Comment est le son B, comparé au son A ?', ordreFixe: true, bonne: 1,
        options: ['Plus aigu : ses raies sont plus serrées', 'Plus grave : son fondamental est à 250 Hz', 'De même hauteur : il a le même nombre de raies'],
        expl: 'La hauteur d’un son, grave ou aigu, est la fréquence de son fondamental : 250 Hz au lieu de 500 Hz. Les amplitudes des raies n’ont pas changé.',
        indice: 'Repérez la première raie de chaque spectre.' } },
    { id: 'timbre', titre: 'Changer d’instrument : le timbre',
      texte: <>On revient à la touche si₃. A est le réglage « violon », B le réglage « clarinette ».<Ecoute key="timbre" sons={[ecouter('A', 'Écouter A (violon)', VIOLON), ecouter('B', 'Écouter B (clarinette)', CLARI)]}/></>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui distingue les sons A et B ?', ordreFixe: true, bonne: 2,
        options: ['Leur hauteur : la clarinette joue une note plus aiguë', 'Leur période : le motif de la clarinette est plus court', 'Leur timbre : leurs harmoniques diffèrent'],
        expl: 'Même fondamental, donc même période et même hauteur. Mais les harmoniques n’ont pas les mêmes amplitudes : pour la clarinette, seuls les rangs impairs sont présents. C’est le timbre, qui permet de reconnaître un instrument.',
        indice: 'Comparez d’abord la première raie, puis les autres.' } },
    { id: 'zero', titre: 'Une raie à 0 Hz',
      retenirTitre: 'Hauteur et timbre', retenir: <><SvgCarteTimbre/><ul style={ULS}><li>Hauteur : fréquence du fondamental.</li><li>Timbre : harmoniques présents et leurs amplitudes.</li></ul></>,
      texte: <>On branche un autre micro. Son électronique ajoute une tension constante au signal : une raie apparaît à <strong>0{NB}Hz</strong>.</>,
      tache: { type: 'qcm', q: 'Que représente la raie à 0 Hz ?', ordreFixe: true, bonne: 0,
        options: ['La valeur moyenne du signal : 1,0 V', 'Un harmonique extrêmement grave, que l’on entend à peine', 'Le silence entre deux notes'],
        expl: 'Une fréquence nulle correspond à une grandeur qui ne varie pas : c’est la valeur moyenne du signal, autour de laquelle il oscille. Elle ne fait pas vibrer l’air : on ne l’entend pas.',
        indice: 'Qu’est-ce qui a changé sur la courbe u(t) ? La raie à 0 Hz a une hauteur de 1,0 V.' } },
    { id: 'cloche', titre: 'Un son sans hauteur précise',
      texte: <>Dernier réglage : « cloche ». Cherchez un motif qui se répète sur la courbe, puis comparez l’écart entre les raies.<Ecoute key="cloche" sons={[ecouter('v', 'Écouter le violon', VIOLON), ecouter('c', 'Écouter la cloche', CLOCHE)]}/></>,
      tache: { type: 'qcm', q: 'Que peut-on dire de ce son ?', ordreFixe: true, bonne: 1,
        options: ['Il est périodique, car son spectre a plusieurs raies', 'Il n’est pas périodique : ses raies ne sont pas des multiples', 'C’est un son pur, car on n’entend qu’une seule cloche'],
        expl: 'Les raies ne sont pas à f, 2f, 3f… : aucun motif ne se répète. L’oreille ne trouve pas de hauteur bien nette.',
        indice: 'Si la première raie est à 500 Hz, où devraient être les harmoniques ?' } },
    { id: 'mystere', titre: 'Le son mystère',
      texte: <>Un ami vous envoie ce spectre. À vous de retrouver la touche et le réglage du clavier. Rappels : si₃, 500{NB}Hz ; si₂, 250{NB}Hz ; violon, tous les rangs ; clarinette, rangs impairs seulement.</>,
      tache: { type: 'qcm', q: 'Quel son a été enregistré ?', ordreFixe: true, bonne: 2,
        options: ['La clarinette, touche si₃', 'Le violon, touche si₂', 'La clarinette, touche si₂'],
        expl: 'La première raie est à 250 Hz : si₂. Les suivantes sont à 750 et 1250 Hz, soit les rangs 3 et 5 : clarinette. Un spectre donne donc la hauteur et le timbre.',
        indice: 'Lisez la fréquence de la première raie, puis calculez le rang des autres.' } },
    { id: 'bilan1', titre: 'Le bilan',
      texte: <>Ce que le spectre dit d’un son :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['Pur ou complexe', 'une raie, ou plusieurs'], ['Hauteur', 'fréquence du fondamental'], ['Timbre', 'harmoniques et leurs amplitudes'], ['Raie à 0 Hz', 'valeur moyenne du signal, inaudible']].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i ? 400 : 700 }}>{v}</td>)}</tr>)}
        </tbody></table>
        Le parcours 2 s’intéresse à la force du son : le niveau en décibels.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'placer', titre: 'La fête du lycée',
      texte: <>Une enceinte joue dehors, pour la fête du lycée. Vous mesurez le bruit avec un <strong>sonomètre</strong>. Son écran est encore éteint. Placez-le à la distance r = 1,0{NB}m de l’enceinte.</>,
      tache: { type: 'action', ok: rG === 1, label: 'Placer pour moi', faire: () => setRG(1), consigne: 'Faites glisser le sonomètre jusqu’à 1,0 m.' } },
    { id: 'niveau', titre: 'De l’intensité au niveau',
      texte: <>À 1,0{NB}m, chaque mètre carré reçoit une puissance de 0,0010{NB}W : c’est l’<strong>intensité sonore</strong> I = 1,0 × 10⁻³{NB}W·m⁻². Le <strong>niveau d’intensité sonore</strong> L, en décibels (dB), la compare au plus petit son audible, I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻² :{F_L}Utilisez la touche «{NB}log{NB}» de la calculatrice.</>,
      tache: { type: 'num', q: 'Niveau L à 1,0 m', unite: 'dB', vrai: 90, tol: 0.006, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['frac(I|I₀) = frac(1,0 × 10⁻³|1,0 × 10⁻¹²) = 10⁹.', 'L = 10 × log(10⁹) = 10 × 9 = 90 dB.'],
        pieges: [[9, 'Il reste à multiplier par 10.'], [-30, 'Vous avez pris le logarithme de I seul : divisez d’abord I par I₀.'], [207.2, 'C’est la touche « ln » : il faut la touche « log ».']],
        expl: 'L = 90 dB : le sonomètre, allumé, confirme.', indice: 'Divisez I par I₀, prenez le logarithme, puis multipliez par 10.' } },
    { id: 'dix', titre: 'Dix fois moins d’intensité',
      retenirTitre: 'Niveau d’intensité sonore', retenir: <><SvgCarteNiveau/>{F_L}<ul style={ULS}><li>I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻² : seuil d’audibilité, 0{NB}dB. Douleur : vers 120{NB}dB.</li></ul></>,
      texte: <>On baisse le son : l’intensité devient <strong>10 fois plus petite</strong>, I = 1,0 × 10⁻⁴{NB}W·m⁻². Le niveau était de 90{NB}dB.</>,
      tache: { type: 'qcm', q: 'Qu’affiche maintenant le sonomètre ?', ordreFixe: true, bonne: 1,
        options: ['9 dB : le niveau est aussi divisé par 10', '80 dB : le niveau perd 10 dB', '89 dB : le niveau perd 1 dB'],
        expl: 'L = 10 × log(10⁸) = 80 dB. Diviser l’intensité par 10 retire 10 dB ; la multiplier par 10 ajoute 10 dB.',
        indice: 'Remplacez I par 1,0 × 10⁻⁴ dans la formule.' } },
    { id: 'amplitude', titre: 'Amplitude et puissance',
      texte: <>On revient au réglage de départ. Cette fois, on divise par 2 l’<strong>amplitude</strong> du mouvement de la membrane. La puissance transportée par une onde est <strong>proportionnelle au carré de son amplitude</strong>.</>,
      tache: { type: 'qcm', q: 'Que devient la puissance de l’onde ?', ordreFixe: true, bonne: 2,
        options: ['Elle est divisée par 2, comme l’amplitude', 'Elle ne change pas, car la fréquence du son est la même', 'Elle est divisée par 4'],
        expl: '2² = 4 : amplitude divisée par 2, puissance divisée par 4. L’intensité, qui est une puissance par mètre carré, est aussi divisée par 4.',
        indice: 'Le carré de 2 est 4.' } },
    { id: 'quart', titre: 'L’effet en décibels',
      texte: <>À 1,0{NB}m, l’intensité est maintenant I = 2,5 × 10⁻⁴{NB}W·m⁻², quatre fois plus petite qu’au départ (90{NB}dB). Rappel : I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻².{F_L}<Ecoute key="quart" sons={[musique('a', 'Écouter avant', 90, 90), musique('b', 'Écouter après', 84, 90)]}/></>,
      tache: { type: 'num', q: 'Niveau L, amplitude divisée par 2', unite: 'dB', vrai: 84, tol: 0.006, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['frac(I|I₀) = frac(2,5 × 10⁻⁴|1,0 × 10⁻¹²) = 2,5 × 10⁸.', 'L = 10 × log(2,5 × 10⁸) ≈ 84 dB.'],
        pieges: [[22.5, 'Le niveau n’est pas divisé par 4 : refaites le calcul avec la formule.'], [8.4, 'Il reste à multiplier par 10.'], [45, 'Le niveau n’est pas divisé par 2 : refaites le calcul avec la formule.']],
        expl: 'L ≈ 84 dB : diviser l’intensité par 4 retire 6 dB.', indice: 'Même calcul qu’à la deuxième étape, avec la nouvelle intensité.' } },
    { id: 'sources', titre: 'Une deuxième enceinte',
      texte: <>On remet le réglage de départ : une enceinte donne 90{NB}dB à 1,0{NB}m. On pose dessus une <strong>deuxième enceinte identique</strong>. Ce sont les intensités qui s’ajoutent : I = 2,0{NB}×{NB}10⁻³{NB}W·m⁻².</>,
      tache: { type: 'qcm', q: 'Quel est le nouveau niveau à 1,0 m ?', ordreFixe: true, bonne: 0,
        options: ['93 dB', '180 dB', '90 dB'],
        expl: 'L = 10 × log(2,0 × 10⁹) ≈ 93 dB. Doubler l’intensité ajoute 3 dB. On n’ajoute jamais deux niveaux.',
        indice: 'Doubler, c’est moins que multiplier par 10, qui ajouterait 10 dB. Vérifiez avec la formule.' } },
    { id: 'distance', titre: 'S’éloigner',
      retenirTitre: 'Plusieurs sources', retenir: <><SvgCarteSources/><ul style={ULS}><li>Les intensités s’ajoutent, jamais les niveaux.</li></ul></>,
      texte: <>Il ne reste qu’une enceinte : 90{NB}dB à 1,0{NB}m. Éloignez le sonomètre en regardant son écran.<Ecoute key="distance" sons={[musique('m', 'Écouter ici', M.niveauFete({ r: rG }), 90)]}/></>,
      tache: { type: 'action', ok: rG === 2, label: 'Placer à 2,0 m', faire: () => setRG(2), consigne: 'Arrêtez-vous à 2,0 m, le double de la distance de départ.' } },
    { id: 'double', titre: 'Pourquoi 6 dB de moins ?',
      texte: <>À 1,0{NB}m : 90{NB}dB. À 2,0{NB}m : 84{NB}dB. En s’éloignant, le son s’étale sur une surface de plus en plus grande.</>,
      tache: { type: 'qcm', q: 'Pourquoi le niveau baisse-t-il de 6 dB quand la distance double ?', ordreFixe: true, bonne: 1,
        options: ['L’intensité est divisée par 2, car la distance est multipliée par 2', 'La surface est 4 fois plus grande : I est divisée par 4', 'Le son ralentit en s’éloignant de l’enceinte'],
        expl: 'La longueur et la largeur de la surface doublent : sa taille est multipliée par 4. La même puissance se répartit dessus, donc I est divisée par 4, soit 6 dB de moins.',
        indice: 'Vous avez déjà rencontré une baisse de 6 dB : par combien l’intensité était-elle divisée ?' } },
    { id: 'loge', titre: 'Chez le gardien',
      retenirTitre: 'L’effet de la distance', retenir: <><SvgCarteDistance/><ul style={ULS}><li>En plein air : distance doublée, 6{NB}dB de moins.</li><li>Amplitude divisée par 2 : puissance divisée par 4, 6{NB}dB de moins.</li></ul></>,
      texte: <>La loge du gardien est à <strong>16{NB}m</strong> de l’enceinte. À 1,0{NB}m, le niveau est de 90{NB}dB. Chaque fois que la distance double, il baisse de 6{NB}dB.</>,
      tache: { type: 'num', q: 'Niveau L devant la loge', unite: 'dB', vrai: 66, tol: 0.008, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['1 m, puis 2 m, 4 m, 8 m, 16 m : la distance double 4 fois.', '90 − 4 × 6 = 66 dB.'],
        pieges: [[84, 'C’est le niveau à 2 m : continuez jusqu’à 16 m.'], [72, 'C’est le niveau à 8 m : il reste un doublement.'], [60, 'Vous avez compté un doublement de trop : de 1 à 16 m, il y en a 4.'], [5.625, 'Le niveau n’est pas divisé par la distance : comptez les doublements.'], [-6, 'La distance n’a pas doublé 16 fois : comptez 1, 2, 4, 8, 16.']],
        expl: 'L ≈ 66 dB devant la loge.', indice: 'Comptez les doublements : de 1 à 2 m, de 2 à 4 m…' } },
    { id: 'demande', titre: 'La demande du gardien',
      texte: <>Le gardien voudrait <strong>60{NB}dB</strong> au plus devant sa loge. Il y a 66{NB}dB. Rappels : intensité divisée par 2, 3{NB}dB de moins ; divisée par 4, 6{NB}dB de moins.</>,
      tache: { type: 'qcm', q: 'Quel réglage suffit tout juste ?', ordreFixe: true, bonne: 2,
        options: ['Diviser par 2 la puissance de l’enceinte', 'Baisser à peine le son, car 6 dB ne s’entendent pas', 'Diviser par 2 l’amplitude de la membrane'],
        expl: 'Amplitude divisée par 2 : puissance divisée par 4, donc 6 dB de moins, soit 60 dB. Diviser seulement la puissance par 2 donnerait 63 dB.',
        indice: 'Il faut perdre 6 dB : par combien faut-il diviser l’intensité ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Quatre effets à reconnaître :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['Ce que l’on fait', 'Intensité', 'Niveau'], ['Intensité × 10', '× 10', '+ 10 dB'], ['Deux enceintes', '× 2', '+ 3 dB'], ['Amplitude divisée par 2', 'divisée par 4', '− 6 dB'], ['Distance doublée', 'divisée par 4', '− 6 dB']].map((l, k) => <tr key={l[0]}>{l.map((v, i) => <td key={i} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: k === 0 || i === 2 ? 700 : 400, whiteSpace: i === 2 ? 'nowrap' : undefined }}>{v}</td>)}</tr>)}
        </tbody></table>
        En exploration, combinez-les : enceintes, volume et distance.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);

  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  const sceneP1 = () => {
    const an = (panneaux, o) => <div key="a"><Analyseur etroit={etroit} spot={ts % 0.008} panneaux={panneaux} {...o}/></div>;
    const clavier = (cfg, touche = 500) => <div key="s"><SceneSynthe etroit={etroit} f={membrane(cfg)} t={ts} touche={touche}/></div>;
    const jaune = (cfg, o) => signal([{ f: fn(cfg), couleur: JAUNE }], o);
    if (idE === 'onde') return <SceneAir t={tg} etroit={etroit}/>;
    if (idE === 'repere') return pile(!etroit && clavier(VIOLON), <div key="r"><AnalyseurActif etroit={etroit} spot={ts % 0.008} panneaux={[jaune(VIOLON, { h: etroit ? 150 : 170 })]} reperes={rep} setReperes={setRep} invite={rep[0] === 1.2 && rep[1] === 9.4 ? 'reperes' : null}/>
      <div role="status" style={{ textAlign: 'center', fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginTop: 4 }}>Durée entre les repères : d = {nbf(ecart, 1)}{NB}ms</div></div>);
    if (idE === 'periode' || idE === 'freq') {
      const [a, b] = idE === 'periode' && !reussie ? [2, 8] : [2, 4], c = '#fdba74';
      return pile(!etroit && clavier(VIOLON), an([jaune(VIOLON, { h: etroit ? 150 : 170, calque: ({ X, Y }) => <g fill="none" stroke={c} strokeWidth="2.6"><path d={`M${X(a / 1000)},${Y(3)} V${Y(-2)} M${X(b / 1000)},${Y(3)} V${Y(-2)}`} strokeDasharray="7 4"/><path d={`M${X(a / 1000) + 2},${Y(-1.45)} H${X(b / 1000) - 2} m-9,-5 l9,5 l-9,5 M${X(a / 1000) + 11},${Y(-1.45) - 5} l-9,5 l9,5`}/><text x={X((a + b) / 2000)} y={Y(-1.45) - 9} textAnchor="middle" fontSize="16" fontWeight="800" fill={c} stroke="#0e2836" strokeWidth="5" paintOrder="stroke">{b === 8 ? 'd = 6,0 ms' : 'T = 2,0 ms'}</text></g> })]));
    }
    if (idE === 'pur') return an([jaune(PUR), spectre(barres(PUR))]);
    if (idE === 'complexe') return an([jaune(VIOLON), spectre(barres(VIOLON))]);
    if (idE === 'harm') return an([...(etroit ? [] : [jaune(VIOLON)]), spectre(barres(VIOLON).map((r, i) => ({ ...r, nom: i === 0 ? 'fondamental' : reussie ? `rang ${i + 1}` : undefined })), { h: 170 })]);
    if (idE === 'hauteur') return pile(!etroit && clavier(GRAVE, 250), an([spectre(barres(VIOLON), { h: 100, nom: 'A : amplitude (V)' }), spectre(barres(GRAVE), { h: 100, nom: 'B : amplitude (V)' })]));
    if (idE === 'timbre') return an([signal([{ f: fn(VIOLON), couleur: JAUNE }, { f: fn(CLARI), couleur: CYAN }], { legende: [['A', JAUNE], ['B', CYAN]] }), spectre([...barres(VIOLON, { couleur: JAUNE, dx: -5 }), ...barres(CLARI, { couleur: CYAN, dx: 5 })], { legende: [['A', JAUNE], ['B', CYAN]] })]);
    if (idE === 'zero') return an([jaune(DECALE, { yMin: -1, yMax: 4, calque: ({ Y, x0, x1 }) => (reussie ? <path d={`M${x0},${Y(1)} H${x1}`} stroke={COULS[0]} strokeWidth="2.6" strokeDasharray="8 5"/> : null), legende: reussie ? [['valeur moyenne', COULS[0]]] : undefined }), spectre(barres(DECALE))]);
    if (idE === 'cloche') return an([signal([{ f: fn(CLOCHE), couleur: JAUNE }], { yMin: -3, yMax: 3, tmax: 0.020, pasT: 0.002 }), spectre(barres(CLOCHE), { fMax: 2500 })]);
    if (idE === 'bilan1') return pile(clavier(MYSTERE, 250), !etroit && an([jaune(MYSTERE), spectre(barres(MYSTERE))]));
    return an([spectre(barres(MYSTERE, { couleur: JAUNE }), { fMax: 1750, pasF: 250, finF: 50, h: 170 }), ...(!etroit && reussie ? [jaune(MYSTERE)] : [])]);
  };
  const sceneP2 = () => {
    const fete = o => <div key="f"><SceneFete t={tg} etroit={etroit} r={1} L={null} {...o}/></div>;
    const ech = marques => <div key="e"><Echelle marques={marques} etroit={etroit}/></div>;
    const dep = { L: 90, nom: 'départ : 90 dB', couleur: BLEU };
    if (idE === 'placer') return fete({ r: rG, bouger: setRG, invite: rG === 8 });
    if (idE === 'niveau') return pile(fete({ L: reussie ? 90 : null }), !etroit && ech(reussie ? [{ ...dep, nom: '90 dB' }] : []));
    if (idE === 'dix') return pile(fete({ amp: Math.sqrt(0.1), L: reussie ? 80 : null }), !etroit && ech([dep, ...(reussie ? [{ L: 80, nom: '80 dB', couleur: ORANGE }] : [])]));
    if (idE === 'amplitude' || idE === 'quart') {
      const s = k => ({ f: t => k * Math.cos(2 * Math.PI * 500 * t) });
      return pile((!etroit || idE === 'quart') && fete({ amp: 0.5, L: idE === 'quart' && reussie ? 84 : null }), (!etroit || idE === 'amplitude') && <div key="a"><Analyseur etroit={etroit} spot={(tg / RALENTI) % 0.008} panneaux={[signal([{ ...s(1), couleur: JAUNE, tirets: '6 5', ep: 2.4 }, { ...s(0.5), couleur: BLANC }], { h: 130, yMin: -1, yMax: 1, pas: 0.5, fin: 0.1, nom: 'membrane (u. a.)', legende: [['avant', JAUNE], ['après', BLANC]] })]}/></div>);
    }
    if (idE === 'sources') return pile(fete({ n: 2, L: reussie ? 93 : null }), !etroit && ech(reussie ? [{ L: 93, nom: '2 enceintes : 93 dB', couleur: ORANGE }] : [{ ...dep, nom: '1 enceinte : 90 dB' }]));
    if (idE === 'distance') return fete({ r: rG, bouger: setRG, L: M.niveauFete({ r: rG }) });
    if (idE === 'double') return pile(fete({ r: 2, L: 84 }), !etroit && reussie && <div key="c" style={{ background: '#fff', borderRadius: 14, border: `1px solid ${KIT.bord}`, padding: 8 }}><SvgCarteDistance/></div>);
    if (idE === 'loge') return fete({ r: 16, L: reussie ? 66 : null });
    if (idE === 'demande') return pile(fete({ r: 16, amp: reussie ? 0.5 : 1, L: reussie ? 60 : 66 }), !etroit && ech(reussie ? [{ L: 60, nom: 'loge : 60 dB', couleur: VERT }] : [{ L: 66, nom: 'loge : 66 dB', couleur: ROUGE }]));
    return fete({ r: 16, amp: 0.5, L: 60 });
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('spectre'), [sy, setSy] = useState(VIOLON), [touchee, setTouchee] = useState(false), [ref, setRef] = useState(null);
  const [avecRep, setAvecRep] = useState('non'), [repX, setRepX] = useState([2, 8]), [nPer, setNPer] = useState(3), [fen, setFen] = useState('10');
  const [fete, setFete] = useState({ r: 4, n: 1, amp: 1 }), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 0.9), txs = tx / RALENTI;
  const typeSy = M.typeDe(sy.preset), regle = f => { setTouchee(true); setSy(o => ({ ...o, ...f })); };
  const reglerRaie = (n, v) => { const x = Math.round(borner(v, 0, 1.2) * 20) / 20; if (n) regle({ a: sy.a.map((y, i) => (i === n - 1 ? x : y)), preset: sy.preset === 'nonper' ? 'nonper' : 'perso' }); else regle({ u0: x }); };
  const nRaies = M.composantes(sy).length, periodique = typeSy === 'periodique' && nRaies > 0;
  const rangs = sy.a.map((a, i) => (a > 0 ? i + 1 : 0)).filter(Boolean), pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
  const fSon = periodique ? sy.f1 * rangs.reduce((g, n) => pgcd(g, n), 0) : null;       // si le fondamental manque, le motif garde la période commune aux raies présentes
  const ampSig = [sy, ...(ref ? [ref] : [])].reduce((m, c) => { const f = fn(c); let x = m; for (let i = 0; i < 120; i++) x = Math.max(x, Math.abs(f(i / 120 * 4 / c.f1))); return x; }, 0), yM = [1, 2, 3, 4, 6, 8].find(v => v >= ampSig - 1e-6) || 8;
  const fMax = Math.max(sy.f1, ref ? ref.f1 : 0) <= 540 ? 3500 : 7000, tFen = +fen / 1000, dRep = Math.abs(repX[1] - repX[0]);
  const choisirTimbre = k => { if (k !== 'perso') regle({ preset: k, a: M.PRESETS[k].a }); };
  const menu = (nom, v, agir, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={v} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>;
  const curseur = (nom, v, min, max, pas, agir, texte) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" aria-label={nom} min={min} max={max} step={pas} value={v} onChange={ev => agir(+ev.target.value)} style={{ width: '100%', minHeight: 34 }}/></label>;
  const nomSon = c => `${NOM_TIMBRE[c.preset] || 'votre réglage'}, ${nbf(c.f1, 0)}${NB}Hz`;
  const exploSpectre = () => (
    <div className="so-ex">
      <div className="so-col">
        <div><SceneSynthe etroit={etroit} f={membrane(sy)} t={txs} touche={sy.f1} jouer={f => regle({ f1: f })} invite={!touchee} maxWidth={620}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touchee ? 'La courbe, la membrane et l’écoute suivent vos réglages.' : 'Jouez une touche du clavier, ou tirez sur le sommet d’une raie.'}</div>
        <div><AnalyseurActif etroit={etroit} plat={false} maxWidth={620} spot={txs % Math.min(tFen, 0.008)} invite={touchee ? null : 'raies'}
          reperes={avecRep === 'oui' ? repX.map(v => Math.min(v, +fen)) : null} setReperes={setRepX} tirer={typeSy === 'bruit' ? null : { a: sy.a, dc: sy.u0, fs: M.pourEcoute(sy).map(c => c.f), max: 1.4, agir: reglerRaie }}
          panneaux={[signal([{ f: fn(sy), couleur: BLANC }, ...(ref ? [{ f: fn(ref), couleur: JAUNE, ep: 1.8, tirets: '6 5', opacite: 0.85 }] : [])], { tmax: tFen, pasT: tFen / 10, yMin: -yM, yMax: yM, pas: yM > 4 ? 2 : 1, fin: 0.5, legende: ref ? [['gardé', JAUNE], ['actuel', BLANC]] : undefined }),
            spectre([...(ref ? barres(ref, { couleur: JAUNE, ombre: true, dx: -4 }) : []), ...barres(sy)], { fMax, pasF: fMax === 3500 ? 500 : 1000, aMax: 1.4, pas: 0.2, fin: 0.1, h: 160 })]}/></div>
      </div>
      <div className="so-col">
        <Ecoute key="explore" note={false} sons={[ecouter('son', 'Écouter ce son', sy), ...(ref ? [ecouter('ref', 'Écouter le son gardé', ref)] : [])]}/>
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          {menu('Réglage du clavier', sy.preset, choisirTimbre, [...Object.entries(NOM_TIMBRE), ...(sy.preset === 'perso' ? [['perso', 'votre réglage']] : [])])}
          <button type="button" onClick={() => { setTouchee(true); setRef(ref ? null : { ...sy }); }} style={{ ...stylePetitBouton(!!ref, BLEU), minHeight: 44, fontSize: 14.5 }}>{ref ? 'Oublier le son gardé' : 'Garder ce son pour le comparer'}</button>
          {ref && <div style={{ fontSize: 14, color: KIT.txt }}>Son gardé : {nomSon(ref)}. Changez de touche ou de réglage.</div>}
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Son joué" valeur={nomSon(sy)}/>
          <LigneMesure nom="Fréquence du son (hauteur)" valeur={fSon ? `${nbf(fSon, 0)}${NB}Hz` : 'non définie'}/>
          <LigneMesure nom="Période" valeur={fSon ? `${nbf(1000 / fSon, 2)}${NB}ms` : '–'}/>
          <LigneMesure nom="Nature" valeur={typeSy === 'bruit' ? 'bruit' : nRaies === 0 ? 'silence' : nRaies === 1 ? 'pur' : 'complexe'}/>
          <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6, lineHeight: 1.5 }}>{typeSy === 'bruit' ? 'Un très grand nombre de raies, sans ordre : ni hauteur, ni motif.' : typeSy === 'nonper' ? 'Les raies ne sont pas des multiples d’une même fréquence : aucun motif ne se répète.' : nRaies === 0 ? 'Aucune sinusoïde : la membrane ne bouge pas.' : sy.u0 > 0 ? 'La raie à 0 Hz décale la courbe, mais ne s’entend pas.' : 'La touche fixe la hauteur, les amplitudes des raies fixent le timbre.'}</div>
        </div>
        {bloc('precis', 'Mesurer et régler précisément', <div style={{ display: 'grid', gap: 10 }}>
          <Seg label="Repères de mesure sur la courbe" valeur={avecRep} onChange={setAvecRep} options={[['non', 'non'], ['oui', 'oui']]}/>
          {avecRep === 'oui' && <div><LigneMesure nom="Durée d entre les repères" valeur={`${nbf(dRep, 1)}${NB}ms`}/>
            {fSon && curseur('Nombre de motifs entre les repères', nPer, 1, 10, 1, setNPer, nPer)}
            {fSon && dRep > 0 && <><LigneMesure nom="Période mesurée" valeur={`${nbf(dRep / nPer, 2)}${NB}ms`} couleur={VERT}/><LigneMesure nom="Fréquence mesurée" valeur={`${nbf(1000 * nPer / dRep, 0)}${NB}Hz`} couleur={VERT}/></>}</div>}
          <Seg label="Durée affichée" valeur={fen} onChange={setFen} options={[['10', '10 ms'], ['20', '20 ms']]}/>
          {curseur('Fréquence de la première raie', sy.f1, 100, 1000, 10, v => regle({ f1: v }), `${sy.f1}${NB}Hz`)}
          {typeSy !== 'bruit' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '4px 14px' }}>{[[0, sy.u0], ...sy.a.map((a, i) => [i + 1, a])].map(([n, a]) => <div key={n}>{curseur(n ? `Raie ${n}` : 'Raie à 0 Hz', a, 0, 1.2, 0.05, v => reglerRaie(n, v), `${nbf(a, 2)}${NB}V`)}</div>)}</div>}
        </div>)}
      </div>
    </div>);
  const I = M.intensiteFete(fete), L = M.niveau(I), dL = L - 90, setF = f => { setBouge(true); setFete(o => ({ ...o, ...f })); };
  const exploNiveau = () => (
    <div className="so-ex">
      <div className="so-col">
        <div><SceneFete {...fete} L={L} t={tx} etroit={etroit} bouger={r => setF({ r })} invite={!bouge} maxWidth={620}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Faites glisser le sonomètre.</div>
        <div><CourbeDistance {...fete} etroit={etroit}/></div>
      </div>
      <div className="so-col">
        <Ecoute key="fete" sons={[musique('m', 'Écouter à cet endroit', L, 100)]}/>
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setF({ n: Math.max(1, fete.n - 1) })} disabled={fete.n <= 1} style={{ ...stylePetitBouton(false, BLEU), minHeight: 44 }}>− enceinte</button>
            <button type="button" onClick={() => setF({ n: Math.min(10, fete.n + 1) })} disabled={fete.n >= 10} style={{ ...stylePetitBouton(false, BLEU), minHeight: 44 }}>+ enceinte</button>
            <span style={{ ...lbl, fontWeight: 700 }}>{fete.n} enceinte{fete.n > 1 ? 's' : ''}</span>
          </div>
          {curseur('Amplitude de la membrane', Math.round(fete.amp * 100), 10, 200, 10, v => setF({ amp: v / 100 }), `${Math.round(fete.amp * 100)}${NB}% du réglage de départ`)}
          {curseur('Distance r', fete.r, 1, 16, 0.5, r => setF({ r }), `${nbf(fete.r, 1)}${NB}m`)}
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Intensité sonore I" valeur={`${sci(I, 2)}${NB}W·m⁻²`}/>
          <LigneMesure nom="Niveau L" valeur={`${nbf(L, 1)}${NB}dB`} couleur={ORANGE}/>
          <LigneMesure nom="Écart avec une enceinte à 1 m" valeur={`${dL >= -0.05 ? '+' : '−'}${NB}${nbf(Math.abs(dL), 1)}${NB}dB`}/>
          <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6, lineHeight: 1.5 }}>{L >= 85 ? 'À ce niveau, le risque pour l’oreille augmente avec la durée d’écoute.' : L > 60 ? 'Au-dessus d’une conversation (environ 60 dB).' : 'Le niveau d’une conversation, ou moins.'}</div>
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('freq'), [defi, setDefi] = useState(null), [repD, setRepD] = useState([1, 9]);
  const nouveauDefi = g => { setDefi({ g, d: { freq: M.nouveauDefiFreq, timbre: M.nouveauDefiTimbre, niveau: M.nouveauDefiNiveau }[g](), rep: '', verifie: false }); setRepD([1, 9]); };
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const g = defi && defi.g, d = defi && defi.d;
  const cfgD = g === 'freq' ? cfgDe(d.timbre, d.f1) : null, vraiD = g === 'freq' ? d.f1 : g === 'niveau' ? d.vrai : null, uniteD = g === 'freq' ? 'Hz' : 'dB', tFenD = g === 'freq' ? (d.f1 >= 350 ? 0.010 : 0.020) : 0;
  const tolD = g === 'niveau' ? 0.6 / (vraiD || 1) : 0.06, noter = ok => ({ freq: noterF, timbre: noterT, niveau: noterN })[g](ok);
  const piegesD = () => (g === 'freq' ? [[d.f1 / 1000, 'La période est restée en millisecondes : convertissez-la en secondes.'], [d.f1 / 2, 'Vous avez pris la durée de deux motifs pour une période.'], [d.f1 / 3, 'Vous avez pris la durée de trois motifs pour une période.'], [2 * d.f1, 'Vous avez pris la moitié du motif : allez jusqu’au même point du motif suivant.']]
    : d.variante === 'sources' ? [[d.L1 * d.n, 'On ne multiplie pas un niveau : ce sont les intensités qui s’ajoutent.'], [d.L1, 'C’est le niveau d’une seule machine.']]
    : [[2 * d.L1 - d.vrai, 'Le sens est inversé : plus on est loin, plus le niveau est faible.'], [d.L1 * d.r1 / d.r2, 'Le niveau n’est pas inversement proportionnel à la distance.'], [d.L1 - 10 * Math.log10(d.r2 / d.r1), 'L’intensité varie avec le carré de la distance : distance doublée, 6 dB de moins.']]);
  const diagTimbre = () => { const c = d.cands.find(x => x.id === defi.rep), memeT = c.timbre === d.ref.timbre; return `La première raie de ce son est à ${nbf(c.f, 0)} Hz, au lieu de ${nbf(d.ref.f, 0)} Hz : il n’a pas la même hauteur${memeT ? ', et il a le même timbre' : ''}.`; };
  const verifier = () => {
    if (g === 'timbre') { const ok = defi.rep === d.bonne; setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? '✓ Juste : même première raie, autres amplitudes.' : defi.rep ? diagTimbre() : 'Choisissez d’abord un son.' })); if (defi.rep) noter(ok); return; }
    const ok = accepte(lireNombre(defi.rep), defi.rep, vraiD, tolD);
    setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? `✓ Juste : ${nbf(vraiD, 0)} ${uniteD}.` : diagnostiquer(defi.rep, vraiD, { pieges: piegesD(), tol: tolD }) })); noter(ok);
  };
  const TITRES = { freq: 'Fréquence', timbre: 'Timbre', niveau: 'Niveau sonore' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[g].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {g === 'freq' && <>Un micro enregistre une note. Déplacez les deux repères, puis calculez la <strong>fréquence du fondamental</strong>, à 5{NB}% près.<div style={{ fontWeight: 700 }}>Durée entre les repères : d = {nbf(Math.abs(repD[1] - repD[0]), 1)}{NB}ms</div></>}
      {g === 'timbre' && <>Quel son, A, B ou C, a la <strong>même hauteur</strong> que le son de référence, mais un <strong>autre timbre</strong> ?</>}
      {g === 'niveau' && d.variante === 'distance' && <>En plein air, une machine donne <strong>{d.L1}{NB}dB</strong> à {d.r1}{NB}m. Quel est le niveau à <strong>{d.r2}{NB}m</strong>, à l’unité près ?</>}
      {g === 'niveau' && d.variante === 'sources' && <>Une machine donne <strong>{d.L1}{NB}dB</strong> à l’endroit où l’on se trouve. Quel est le niveau avec <strong>{d.n} machines identiques</strong>, à l’unité près ?</>}
    </div>
    {g === 'timbre' ? <div role="group" aria-label="Votre réponse" style={{ display: 'flex', gap: 8 }}>{['A', 'B', 'C'].map(k => <button key={k} type="button" aria-pressed={defi.rep === k} onClick={() => setDefi(o => ({ ...o, rep: k, verifie: false }))} style={{ ...stylePetitBouton(defi.rep === k, BLEU), minHeight: 44, minWidth: 64, fontSize: 16 }}>{k}</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="text" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{uniteD}</label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{g === 'freq' ? <>Placez les repères sur deux sommets identiques, séparés de plusieurs motifs. T = <Frac haut="d" bas="nombre de motifs"/>, à convertir en secondes, puis f = <Frac haut="1" bas="T"/>.</>
      : g === 'timbre' ? <>Même hauteur : la première raie est à la même fréquence. Autre timbre : les raies suivantes n’ont pas les mêmes amplitudes.</>
      : d.variante === 'distance' ? <>Distance multipliée par 2 : 6{NB}dB de moins. Multipliée par 10 : 20{NB}dB de moins. Si l’on se rapproche, c’est l’inverse.</>
      : <>Intensité multipliée par 2 : 3{NB}dB de plus. Multipliée par 10 : 10{NB}dB de plus. Pour 4 ou 8, on double plusieurs fois.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {g === 'freq' && <div>Un motif dure T = {nbf(1000 / d.f1, 2)}{NB}ms = {nbf(1 / d.f1, 5)}{NB}s. Puis f = <Frac haut="1" bas={nbf(1 / d.f1, 5)}/> ≈ <strong>{nbf(d.f1, 0)}{NB}Hz</strong>.</div>}
      {g === 'timbre' && <div>La réponse est <strong>{d.bonne}</strong> : sa première raie est aussi à {nbf(d.ref.f, 0)}{NB}Hz, mais ses autres raies ont des amplitudes différentes.</div>}
      {g === 'niveau' && d.variante === 'distance' && <div>La distance est {d.r2 > d.r1 ? 'multipliée' : 'divisée'} par {Math.max(d.r1, d.r2) / Math.min(d.r1, d.r2)} : le niveau {d.r2 > d.r1 ? 'baisse' : 'monte'} de {nbf(Math.abs(d.vrai - d.L1), 0)}{NB}dB. L ≈ <strong>{nbf(d.vrai, 0)}{NB}dB</strong>.</div>}
      {g === 'niveau' && d.variante === 'sources' && <div>L’intensité est multipliée par {d.n} : le niveau monte de 10 × log({d.n}) ≈ {nbf(d.vrai - d.L1, 0)}{NB}dB. L ≈ <strong>{nbf(d.vrai, 0)}{NB}dB</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (g === 'freq') return <AnalyseurActif etroit={etroit} panneaux={[signal([{ f: fn(cfgD), couleur: JAUNE }], { h: 190, tmax: tFenD, pasT: tFenD / 10, finT: tFenD / 20 })]} reperes={repD} setReperes={setRepD} invite={repD[0] === 1 && repD[1] === 9 ? 'reperes' : null}/>;
    if (g === 'timbre') return <Analyseur etroit={etroit} plat={false} panneaux={[{ id: 'réf.', ...d.ref }, ...d.cands].map((c, i) => spectre(barres(cfgDe(c.timbre, c.f), { couleur: i ? CYAN : JAUNE }).filter(r => r.f <= 3000), { h: 70, fMax: 3000, pasF: 400, finF: 80, aMax: 1.2, pas: 0.4, fin: 0, sansAxe: i < 3, nom: i ? `son ${c.id}` : 'référence' }))}/>;
    return <div style={{ ...styleBoite, display: 'grid', justifyItems: 'center', gap: 6 }}>
      <Echelle etroit={etroit} avecI={false} marques={[{ L: d.L1, nom: `départ : ${d.L1} dB`, couleur: BLEU }, ...(defi.verifie && defi.ok ? [{ L: d.vrai, nom: `${nbf(d.vrai, 0)} dB`, couleur: ORANGE }] : [])]}/>
      <div style={{ fontSize: 14, color: KIT.txt }}>{d.variante === 'distance' ? `Distance : de ${d.r1} m à ${d.r2} m.` : `De 1 à ${d.n} machines identiques, au même endroit.`}</div></div>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Timbres simplifiés</strong> : les amplitudes des raies du violon, de la clarinette, de la flûte et de la cloche sont inventées, dans l’esprit des vrais instruments. Une vraie clarinette a aussi des harmoniques pairs, plus faibles.</li>
      <li><strong>Note tenue</strong> : ni attaque ni extinction, qui comptent aussi dans le timbre. L’écoute ajoute une attaque et un léger vibrato, absents des courbes.</li>
      <li><strong>Notes</strong> : si₂ et si₃ sont arrondis à 250 et 500{NB}Hz (au lieu de 247 et 494{NB}Hz).</li>
      <li><strong>Mouvements</strong> ralentis et très agrandis ; tension du micro proportionnelle à la surpression.</li>
      <li><strong>Fête en plein air</strong> : son émis de la même façon dans toutes les directions, sans écho ni sol qui réfléchit, enceintes au même endroit. Valeur de départ inventée : 90{NB}dB à 1,0{NB}m. L’enceinte et le sonomètre sont agrandis ; les distances sont à l’échelle.</li>
      <li><strong>Écoute</strong> : le volume ne correspond pas aux décibels affichés, et ses variations sont adoucies pour rester audibles.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : niveau sonore</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .so-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .so-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .so-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .so-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .so-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .so-ex > *, .so-l1 > * { min-width: 0; }
        .sp-touche:focus-visible rect { stroke: #dc2626; stroke-width: 3; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Son : spectre, hauteur, timbre et niveau sonore</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="so-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={{ freq: suiviF, timbre: suiviT, niveau: suiviN }[g]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && <div>{sceneDefi()}</div>}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['spectre', 'Le clavier et le spectre'], ['niveau', 'Le niveau sonore']]}/></div>
        {vue === 'spectre' ? exploSpectre() : exploNiveau()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'spectre' ? <>
            <li>Gardez le violon, puis choisissez la clarinette : quelles raies ont disparu ?</li>
            <li>Avec «{NB}fondamental faible{NB}», la hauteur est-elle celle de la plus grande raie ?</li>
            <li>À partir du son pur, tirez des raies pour imiter la flûte : l’entendez-vous changer ?</li>
            <li>Mettez à zéro les raies de rangs impairs : que devient la hauteur ?</li></> : <>
            <li>Avec dix enceintes, à quelle distance retrouve-t-on les 90{NB}dB d’une seule enceinte à 1{NB}m ?</li>
            <li>Trouvez deux façons de gagner 6{NB}dB sans déplacer le sonomètre.</li>
            <li>Où le niveau baisse-t-il le plus vite : près de l’enceinte, ou loin d’elle ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{vue === 'spectre' ? <>{F_TF}{F_FN}<ul style={ULS}><li>Son pur : une raie. Son complexe : plusieurs raies.</li><li>Hauteur : fréquence du fondamental. Timbre : harmoniques et leurs amplitudes.</li></ul></> : <>{F_L}<ul style={ULS}><li>Puissance proportionnelle au carré de l’amplitude.</li><li>Intensité doublée : + 3{NB}dB. Distance doublée : − 6{NB}dB.</li></ul></>}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
