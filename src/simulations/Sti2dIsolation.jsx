import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dIsolationModele";
import { Ecoute } from "./Sti2dSonCommun";
import { SceneLocaux, SceneParoi, BarreParts, Bandes, SceneEcho, GrapheEcho, TableCloisons, TableAlpha,
  SvgCarteParts, SvgCarteR, SvgCarteIsoler, SvgCarteGraves, SvgCarteDeux, BLEU, VERT, ORANGE, ROUGE } from "./Sti2dIsolationScenes";

// ====================================================
// SIM 476 — « Isolation acoustique : réfléchir, absorber, transmettre » (Tle STI2D, « Ondes sonores »).
//  Capacités, sources et modèle : en-tête de sti2dIsolationModele.js. Un local de répétition à côté d'une salle d'étude : deux plaintes, deux solutions.
//  Notations (ordre d'apparition) : I_i, I_r, I_a, I_t (W·m⁻²), L₁ et L₂ (dB), R (dB), α (sans unité).
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 476, CLE = 'sti2-isolation-p1';
declarerDefis(SIM_ID, [['niveau', 'Niveau chez le voisin'], ['cloison', 'Choisir une cloison'], ['plainte', 'Absorber ou isoler']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const ind = (l, i) => <msub><mi>{l}</mi>{typeof i === 'number' ? <mn>{i}</mn> : <mi>{i}</mi>}</msub>;
const F_I = <Formule>{ind('I', 'i')}<mo>=</mo>{ind('I', 'r')}<mo>+</mo>{ind('I', 'a')}<mo>+</mo>{ind('I', 't')}</Formule>;
const F_R = <Formule><mi>R</mi><mo>=</mo>{ind('L', 1)}<mo>−</mo>{ind('L', 2)}</Formule>;
const F_A = <Formule><mi>α</mi><mo>=</mo><mn>1</mn><mo>−</mo><mfrac>{ind('I', 'r')}{ind('I', 'i')}</mfrac></Formule>;
const NOMS = { i: 'incidente', r: 'réfléchie', a: 'absorbée', t: 'transmise' };
const sons = (source, liste) => liste.map(([id, nom, cloison]) => ({ id, nom, ...M.ecoute(source, cloison) }));
const pct = p => (p >= 1 ? `${nbf(p, 0)}${NB}%` : p >= 0.001 ? `${nbf(p, p >= 0.1 ? 1 : p >= 0.01 ? 2 : 3)}${NB}%` : `moins de 0,001${NB}%`);

export function SimulationIsolationSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviN, noterN] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.3);
  const ETAPES = [
    { id: 'plaintes', titre: 'Deux plaintes',
      texte: <>Un lycée a installé un <strong>local de répétition</strong> juste à côté d’une <strong>salle d’étude</strong>. Les musiciens se plaignent : « ici, ça résonne ». Les élèves d’à côté aussi : « on entend tout ».</>,
      tache: { type: 'qcm', q: 'Ces deux plaintes décrivent-elles le même problème ?', ordreFixe: true, bonne: 1,
        options: ['Oui : le son est trop fort, il suffit de baisser le volume', 'Non : d’un côté le son revient, de l’autre il traverse', 'Non : les musiciens entendent mal, leurs voisins aussi'],
        expl: 'Les musiciens subissent le son renvoyé par les murs. Les voisins reçoivent le son qui traverse la cloison. Deux problèmes, donc deux solutions à chercher.',
        indice: 'Pour chaque plainte, demandez-vous d’où vient le son qui gêne.' } },
    { id: 'mots', titre: 'Trois ondes sur une paroi',
      texte: <>Quand l’<strong>onde incidente</strong> (celle qui arrive) atteint la cloison, elle se partage en trois : une onde <strong>réfléchie</strong>, une onde <strong>absorbée</strong> et une onde <strong>transmise</strong>. Sur le schéma, elles s’appellent A, B et C.</>,
      tache: { type: 'qcm', q: 'Comment compléter le schéma ?', ordreFixe: true, bonne: 2,
        options: ['A : transmise, B : réfléchie, C : absorbée', 'A : absorbée, B : transmise, C : réfléchie', 'A : réfléchie, B : absorbée, C : transmise'],
        expl: 'A repart dans le local, B s’éteint dans la cloison, C continue dans la salle d’étude.',
        indice: 'Suivez chaque flèche : où finit-elle ?' } },
    { id: 'absorbee', titre: 'L’onde absorbée',
      texte: <>L’onde absorbée s’éteint dans la laine de la cloison. Or le son transporte de l’énergie, et l’énergie ne disparaît jamais.</>,
      tache: { type: 'qcm', q: 'Que devient l’énergie de l’onde absorbée ?', ordreFixe: true, bonne: 0,
        options: ['Elle est convertie en énergie interne dans la laine', 'Elle est stockée, puis rendue quand la musique s’arrête', 'Elle est détruite par les frottements de l’air'],
        expl: 'L’air qui vibre frotte sur les fibres : la laine s’échauffe. L’échauffement est infime, on ne le sent pas en la touchant.',
        indice: 'Pensez à ce que produisent des frottements.' } },
    { id: 'conservation', titre: 'Faire les comptes',
      texte: <>L’<strong>intensité acoustique</strong> I, en W·m⁻², est la puissance reçue par mètre carré. Celle de l’onde incidente, I<sub>i</sub>, se partage entre les ondes réfléchie, absorbée et transmise :{F_I}Exemple : un panneau de bois léger réfléchit 90{NB}% de l’intensité incidente et en absorbe 9{NB}%.</>,
      tache: { type: 'num', q: 'Part de l’intensité transmise, en % de l’intensité incidente', unite: '%', vrai: 1, tol: 0.001, cs: 1, affiche: v => nbf(v, 0), carnet: false,
        calcul: () => ['I_t = I_i − I_r − I_a.', 'I_t = 100 − 90 − 9 = 1 % de l’intensité incidente.'],
        pieges: [[99, 'C’est la somme des parts réfléchie et absorbée : cherchez ce qui reste.'], [81, 'La part absorbée se retranche aussi de 100, pas de 90 seulement.'], [10, 'C’est tout ce qui n’est pas réfléchi : retirez aussi la part absorbée.']],
        expl: '1 % traverse le panneau. Les trois parts font toujours 100 % de l’intensité incidente. Ce calcul se fait avec des intensités, jamais avec des décibels.', indice: 'La somme des trois parts vaut 100 %.' } },
    { id: 'lire', titre: 'Mesurer des deux côtés',
      retenirTitre: 'Une onde sur une paroi', retenir: <><SvgCarteParts/>{F_I}<ul style={ULS}><li>Les trois parts font 100{NB}% de l’intensité incidente.</li></ul></>,
      texte: <>La cloison actuelle : deux plaques de plâtre séparées par un vide. On place un <strong>sonomètre</strong> dans chaque salle. Il mesure le <strong>niveau sonore</strong> L, en décibels (dB) : L<sub>1</sub> côté batterie, L<sub>2</sub> dans la salle d’étude.</>,
      tache: { type: 'num', q: 'Niveau sonore L₂ dans la salle d’étude', unite: 'dB', vrai: 61, tol: 0.006, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['L’écran du sonomètre de droite frémit autour de 61,0 dB.'],
        pieges: [[95, 'C’est L₁, le niveau dans le local de répétition.']],
        expl: 'L₂ = 61 dB : le niveau d’une conversation animée. Difficile de travailler !', indice: 'Lisez l’appareil placé dans la salle d’étude.' } },
    { id: 'affaiblissement', titre: 'L’affaiblissement d’une cloison',
      texte: <>On compare les cloisons avec leur <strong>affaiblissement</strong> R, en dB :{F_R}Mesures : L<sub>1</sub> = 95{NB}dB et L<sub>2</sub> = 61{NB}dB.</>,
      tache: { type: 'num', q: 'Affaiblissement R de la cloison', unite: 'dB', vrai: 34, tol: 0.006, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['R = L_1 − L_2 = 95 − 61 = 34 dB.'],
        pieges: [[156, 'Un affaiblissement est une différence : on retranche.'], [-34, 'L₁, côté batterie, est le plus grand : R est positif.']],
        expl: 'R = 34 dB. Plus R est grand, plus la cloison isole.', indice: 'Remplacez L₁ et L₂ par les deux mesures.' } },
    { id: 'trente', titre: 'Ce que valent 30 dB',
      retenirTitre: 'L’affaiblissement d’une cloison', retenir: <><SvgCarteR/>{F_R}<ul style={ULS}><li>Niveaux et affaiblissement en dB. Plus R est grand, moins on entend.</li></ul></>,
      texte: <>Rappel : quand l’intensité acoustique est <strong>divisée par 10</strong>, le niveau sonore baisse de 10{NB}dB. Prenons une cloison d’affaiblissement R = 30{NB}dB.</>,
      tache: { type: 'qcm', q: 'Quelle part de l’intensité incidente laisse-t-elle passer ?', ordreFixe: true, bonne: 2,
        options: ['Un trentième', 'Trois dixièmes, soit 30 %', 'Un millième'],
        expl: '30 dB = 10 + 10 + 10 : l’intensité est divisée par 10 × 10 × 10 = 1000. À 50 dB, il n’en passe plus qu’un cent-millième.',
        indice: 'Découpez 30 dB en paquets de 10 dB.' } },
    { id: 'laine', titre: 'Remplir le vide de laine',
      texte: <>On garde les deux plaques, mais on remplit le vide avec de la <strong>laine minérale</strong>. La cloison a la même épaisseur (7,2{NB}cm). Avant : R = 34{NB}dB et L<sub>2</sub> = 61{NB}dB. Prévoyez l’effet avant de mesurer.</>,
      tache: { type: 'qcm', q: 'Que va afficher le sonomètre de la salle d’étude ?', ordreFixe: true, bonne: 1,
        options: ['61 dB, car l’épaisseur n’a pas changé', 'Moins de 61 dB, car la laine absorbe une partie du son', 'Plus de 61 dB, car la laine conduit mieux le son que l’air'],
        expl: 'Mesure : L₂ = 53 dB, donc R = 95 − 53 = 42 dB. La laine fait gagner 8 dB sans perdre de place. (Contre le froid, la même laine joue un autre rôle.)',
        indice: 'Qu’avez-vous appris sur l’onde absorbée ?' } },
    { id: 'objectif', titre: 'Fixer l’objectif',
      texte: <>Pour travailler au calme, on veut au plus <strong>45{NB}dB</strong> dans la salle d’étude. La batterie produit toujours L<sub>1</sub> = 95{NB}dB. Avec la laine, on est à 53{NB}dB : ce n’est pas assez.{F_R}</>,
      tache: { type: 'num', q: 'Affaiblissement R minimal de la cloison à choisir', unite: 'dB', vrai: 50, tol: 0.006, cs: 2, affiche: v => nbf(v, 0), carnet: 'Affaiblissement R minimal',
        calcul: () => ['R = L_1 − L_2 = 95 − 45 = 50 dB.'],
        pieges: [[42, 'C’est l’affaiblissement de la cloison avec laine.'], [8, 'C’est ce qui manque à la cloison actuelle : on cherche R en entier.'], [140, 'On retranche l’objectif, on ne l’ajoute pas.']],
        expl: 'Il faut R ≥ 50 dB.', indice: 'Prenez pour L₂ la plus grande valeur acceptée.' } },
    { id: 'choisir', titre: 'Choisir la cloison',
      texte: <>Voici un extrait de catalogue (72/48 : 72{NB}mm d’épaisseur en tout, montants métalliques de 48{NB}mm). Objectif : R au moins égal à 50{NB}dB. Le plancher de l’étage est ancien : il faut aussi une cloison <strong>légère</strong>.<TableCloisons/></>,
      tache: { type: 'qcm', q: 'Quelle cloison choisir ?', ordreFixe: true, bonne: 0,
        options: ['Doubles plaques 120/70 avec laine', 'Doubles plaques 98/48 avec laine', 'Béton de 15 cm, le plus grand affaiblissement'],
        expl: '120/70 : R = 52 dB et L₂ = 43 dB. La 98/48 échoue de peu (46 dB). Le béton isole encore mieux (40 dB), mais il pèse 350 kg par m², sept fois plus.',
        indice: 'Éliminez d’abord les cloisons dont R est trop petit, puis comparez les masses.' } },
    { id: 'graves', titre: 'Pourquoi entend-on les basses ?',
      retenirTitre: 'Comment isoler', retenir: <><SvgCarteIsoler/><ul style={ULS}><li>Isoler, c’est réduire l’onde transmise.</li></ul></>,
      texte: <>Le R du catalogue résume toutes les fréquences en un seul nombre. En laboratoire, on envoie un bruit d’essai de <strong>70{NB}dB</strong> dans chaque bande de fréquences sur la cloison 72/48 avec laine. Sous le graphique : R dans chaque bande.<Ecoute key="graves" sons={sons('batterie', [['avant', 'Écouter dans le local'], ['apres', 'Écouter chez le voisin', 'laine']])}/><span style={{ fontSize: 14 }}>De près, le rythme est clair et net. Derrière la cloison, il ne reste qu’un « boum » sourd.</span></>,
      tache: { type: 'num', q: 'Niveau transmis dans la bande de 125 Hz', unite: 'dB', vrai: 52.5, tol: 0.012, cs: 2, carnet: false, affiche: v => nbf(v, 1),
        calcul: () => ['L_2 = L_1 − R = 70 − 17,5 = 52,5 dB.'],
        pieges: [[28, 'Vous avez pris le R global (42 dB) : lisez celui de la bande de 125 Hz.'], [87.5, 'On retranche l’affaiblissement.'], [17.5, 'C’est R : il faut encore calculer le niveau transmis.'], [38.2, 'C’est le résultat pour la bande de 250 Hz.']],
        expl: '52,5 dB à 125 Hz, mais 16 dB à 1000 Hz : chez le voisin, il reste surtout les graves. Le R global (42 dB) est donc trop optimiste pour une batterie.', indice: 'Lisez R sous 125 Hz, puis utilisez L₂ = L₁ − R.' } },
    { id: 'resonne', titre: 'Pourquoi ça résonne ?',
      retenirTitre: 'Les graves passent mieux', retenir: <><SvgCarteGraves/><ul style={ULS}><li>L’affaiblissement d’une cloison dépend de la fréquence.</li></ul></>,
      texte: <>Retour à la première plainte. Dans le local aux murs de béton, une musicienne claque une fois des mains. L’animation est très ralentie : suivez le son d’un mur à l’autre.</>,
      tache: { type: 'qcm', q: 'Pourquoi le claquement semble-t-il durer ?', ordreFixe: true, bonne: 2,
        options: ['Le béton amplifie le son à chaque réflexion', 'Le béton garde le son, puis le libère lentement', 'Le béton renvoie presque tout le son, de nombreuses fois'],
        expl: 'À chaque réflexion, le béton renvoie presque toute l’intensité. Le son repasse des dizaines de fois avant de s’éteindre : c’est la réverbération.',
        indice: 'Regardez le niveau affiché après chaque réflexion.' } },
    { id: 'absorbant', titre: 'Poser un absorbant',
      texte: <>Le <strong>coefficient d’absorption</strong> α est la part de l’intensité qui n’est pas renvoyée :{F_A}<TableAlpha/></>,
      tache: { type: 'num', q: 'Part de l’intensité renvoyée par la mousse, en %', unite: '%', vrai: 10, tol: 0.006, cs: 2, affiche: v => nbf(v, 0), carnet: false,
        calcul: () => ['frac(I_r|I_i) = 1 − α.', 'frac(I_r|I_i) = 1 − 0,90 = 0,10, soit 10 %.'],
        pieges: [[90, 'C’est la part qui n’est pas renvoyée.'], [0.1, 'Le résultat est demandé en pourcentage : multipliez par 100.'], [98, 'C’est la part renvoyée par le béton.']],
        expl: 'La mousse ne renvoie que 10 % de l’intensité : le son perd 10 dB à chaque réflexion, contre 0,1 dB environ sur le béton.', indice: 'La part renvoyée et α font 1 à elles deux.' } },
    { id: 'mousse', titre: 'La mousse et le voisin',
      texte: <>Les musiciens sont ravis : la mousse a supprimé l’écho. L’un d’eux propose : « collons-en aussi sur la cloison, et les voisins ne nous entendront plus ! » La mousse est légère et pleine d’air.</>,
      tache: { type: 'qcm', q: 'Cette idée règle-t-elle le problème des voisins ?', ordreFixe: true, bonne: 0,
        options: ['Non : le son traverse presque comme avant', 'Oui : la mousse absorbe 90 % du son, il n’en reste que 10 %', 'Oui : le son absorbé ne peut plus être transmis'],
        expl: 'La mousse réduit le son renvoyé dans le local. La batterie envoie toujours son onde directe sur la cloison, dont l’affaiblissement ne change presque pas. Même avec dix fois moins d’intensité, on ne gagnerait que 10 dB.',
        indice: 'Que fait la mousse : réduit-elle l’onde réfléchie ou l’onde transmise ?' } },
    { id: 'bilan', titre: 'Vérifier après les travaux',
      retenirTitre: 'Absorber n’est pas isoler', retenir: <><SvgCarteDeux/><ul style={ULS}><li>α proche de 1 : peu de son renvoyé. R grand : peu de son transmis.</li></ul></>,
      texte: <>Travaux terminés : mousse aux murs du local, cloison 120/70 avec laine (R = 52{NB}dB en laboratoire). On attendait 43{NB}dB dans la salle d’étude. Le sonomètre affiche <strong>48{NB}dB</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle est l’explication la plus probable ?', ordreFixe: true, bonne: 1,
        options: ['Le sonomètre est en panne : un calcul ne se trompe pas', 'Le son passe aussi par le plafond, la porte et les côtés', 'La mousse du local renvoie le son vers les voisins'],
        expl: 'R ne concerne que la cloison, mesurée en laboratoire. Dans un vrai bâtiment, le son la contourne : le résultat est souvent moins bon de plus de 5 dB. On prévoit donc une marge, et on mesure toujours.',
        indice: 'R décrit la cloison seule. Le son a-t-il d’autres chemins ?' } },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
    const locaux = o => <div key="l"><SceneLocaux t={t} etroit={etroit} {...o}/></div>;
    const paroi = o => <div key="p"><SceneParoi t={t} etroit={etroit} {...o}/></div>;
    if (idE === 'plaintes') return locaux({ sono: false });
    if (idE === 'mots') return paroi({ noms: reussie ? NOMS : { i: 'incidente', r: 'A', a: 'B', t: 'C' } });
    if (idE === 'absorbee') return paroi({ noms: NOMS });
    if (idE === 'conservation') return pile(paroi({ noms: NOMS, paroi: 'bois' }), <div key="b"><BarreParts val={{ r: 90, a: 9, t: reussie ? 1 : null }}/></div>);
    if (idE === 'lire' || idE === 'affaiblissement') return locaux({ L2: 61 });
    if (idE === 'trente') return paroi({ noms: { i: '100 %', t: reussie ? '0,1 %' : '?' } });
    if (idE === 'laine') return locaux({ cloison: 'laine', L2: reussie ? 53 : null });
    if (idE === 'objectif') return locaux({ cloison: 'laine', L2: 53 });
    if (idE === 'choisir') return locaux({ cloison: reussie ? 'd120' : 'laine', L2: reussie ? 43 : 53 });
    if (idE === 'graves') return <div><Bandes avant={M.SOURCES.essai.L} apres={reussie ? M.bandesTransmises('essai', 'laine') : null} R={M.R_BANDES.laine} etroit={etroit}/></div>;
    if (idE === 'resonne') return <div><SceneEcho t={t} etroit={etroit}/></div>;
    if (idE === 'absorbant') return reussie ? pile(<div key="e"><SceneEcho surface="mousse" t={t} etroit={etroit}/></div>, !etroit && <div key="g"><GrapheEcho liste={[['beton', '#57534e'], ['mousse', ORANGE]]}/></div>) : <div><SceneEcho surface="mousse" t={t} etroit={etroit} valeurs={false}/></div>;
    if (idE === 'mousse') return locaux({ cloison: 'laine', mousse: true, L1: null, L2: null, gene: true });
    return locaux({ cloison: 'd120', mousse: true, L1: 95, L2: 48 });
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('cloison'), [struct, setStruct] = useState('simple'), [laine, setLaine] = useState(false), [Ls, setLs] = useState(95), [pose, setPose] = useState(false), [touchee, setTouchee] = useState(false);
  const [source, setSource] = useState('batterie'), [cloB, setCloB] = useState('laine'), [surface, setSurface] = useState('beton');
  const tx = useHorloge(enExplore, 'explore', 1.3), te = useHorloge(enExplore && vue === 'echo', surface, 1.3);
  const cl = M.cloisonDe(struct, laine), C = M.CLOISONS[cl], L2x = M.transmis(Ls, C.R), P = M.parts(C.face, C.R), creuse = !['carreaux', 'beton'].includes(struct);
  const basculer = () => { setTouchee(true); setLaine(v => !v); };
  const apresB = M.bandesTransmises(source, cloB), al = M.SURFACES[surface].alpha;
  const menu = (nom, v, agir, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={v} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const coche = (nom, v, agir, cle) => <label style={{ ...lbl, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, minHeight: 40 }}><input type="checkbox" data-coche={cle} checked={v} onChange={agir} style={{ width: 22, height: 22 }}/>{nom}</label>;
  const phrase = tx2 => <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6, lineHeight: 1.5 }}>{tx2}</div>;
  const exploration = (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['cloison', 'La cloison'], ['bandes', 'Graves et aigus'], ['echo', 'La résonance']]}/></div>
      <div className="is-ex">
        <div className="is-col">
          {vue === 'cloison' && <>{creuse && <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Touchez l’intérieur de la cloison pour {laine ? 'retirer' : 'ajouter'} la laine.</div>}
            <div><SceneLocaux cloison={cl} L1={Ls} L2={L2x} t={tx} etroit={etroit} mousse={pose} onCavite={creuse ? basculer : undefined} invite={!touchee} maxWidth={640}/></div></>}
          {vue === 'bandes' && <div><Bandes avant={M.SOURCES[source].L} apres={apresB} R={M.R_BANDES[cloB]} etroit={etroit} maxWidth={620}/></div>}
          {vue === 'echo' && <><div><SceneEcho surface={surface} t={te} etroit={etroit} maxWidth={620}/></div><div><GrapheEcho liste={surface === 'beton' ? [['beton', '#57534e']] : [['beton', '#57534e'], [surface, ORANGE]]} etroit={etroit} maxWidth={620}/></div></>}
        </div>
        <div className="is-col">
          {vue === 'cloison' && <>
            <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>
              {menu('Structure de la cloison', struct, setStruct, M.STRUCTURES.map(s => [s[0], s[1]]))}
              {creuse && coche('Laine minérale dans la cloison', laine, basculer, 'laine')}
              {coche('Mousse sur les murs du local', pose, () => setPose(v => !v), 'mousse')}
              <label style={{ ...lbl, fontWeight: 700 }}>Niveau dans le local L₁ : {Ls}{NB}dB<input type="range" aria-label="Niveau sonore dans le local de répétition" min="70" max="105" step="1" value={Ls} onChange={ev => setLs(+ev.target.value)} style={{ width: '100%', minHeight: 34 }}/></label>
            </div>
            <div style={styleBoite} role="status">
              <LigneMesure nom="Affaiblissement R" valeur={`${C.R}${NB}dB`}/>
              <LigneMesure nom="Niveau chez les voisins L₂" valeur={`${nbf(L2x, 0)}${NB}dB`} couleur={L2x > M.OBJECTIF ? ROUGE : VERT}/>
              <LigneMesure nom="Épaisseur" valeur={`${nbf(C.e, C.e % 1 ? 1 : 0)}${NB}cm`}/>
              <LigneMesure nom="Masse" valeur={`${C.m}${NB}kg par m²`}/>
              <LigneMesure nom="Part de l’intensité transmise" valeur={pct(P.t)}/>
              {phrase(<>{L2x > M.OBJECTIF ? 'Trop bruyant pour étudier : plus de 45 dB.' : 'Objectif tenu : 45 dB au plus dans la salle d’étude.'}{pose && ' La mousse réduit l’écho dans le local. L’affaiblissement de la cloison, lui, reste le même.'}</>)}
            </div></>}
          {vue === 'bandes' && <>
            <Ecoute key={`b${source === 'voix'}`} sons={sons(source, [['avant', 'Écouter dans le local'], ['apres', 'Écouter chez le voisin', cloB]])}/>
            <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>
              {menu('Source sonore', source, setSource, Object.entries(M.SOURCES).map(([k, s]) => [k, s.nom]))}
              {menu('Cloison', cloB, setCloB, Object.keys(M.R_BANDES).map(k => [k, M.CLOISONS[k].nom]))}
            </div>
            <div style={styleBoite} role="status">
              <LigneMesure nom="Bande la plus forte dans le local" valeur={`${M.bandeDominante(M.SOURCES[source].L)}${NB}Hz`} couleur={BLEU}/>
              <LigneMesure nom="Bande la plus forte chez le voisin" valeur={`${M.bandeDominante(apresB)}${NB}Hz`} couleur={VERT}/>
              {phrase('Chez le voisin, le son est affaibli, mais aussi transformé : les graves dominent. À l’écoute, la baisse de volume est réduite pour que l’on entende encore quelque chose.')}
            </div></>}
          {vue === 'echo' && <>
            <div style={{ ...styleBoite }}>{menu('Surface des deux murs', surface, setSurface, Object.entries(M.SURFACES).map(([k, s]) => [k, s.nom]))}</div>
            <div style={styleBoite} role="status">
              <LigneMesure nom="Coefficient d’absorption α (1000 Hz)" valeur={nbf(al, 2)}/>
              <LigneMesure nom="Part de l’intensité renvoyée" valeur={`${nbf(100 * (1 - al), 0)}${NB}%`} couleur={ORANGE}/>
              <LigneMesure nom="Perte à chaque réflexion" valeur={`${nbf(M.perteReflexion(al), 1)}${NB}dB`}/>
              {phrase(al < 0.1 ? 'Le son repasse des dizaines de fois : la pièce résonne.' : al < 0.6 ? 'Le son s’éteint plus vite : la pièce résonne moins.' : 'Le son s’éteint après quelques réflexions : la pièce ne résonne presque plus.')}
            </div></>}
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('niveau'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const td = useHorloge(enDefi, d ? d.genre : '', 1.3);
  const noter = ok => ({ niveau: noterN, cloison: noterC, plainte: noterP })[d.genre](ok);
  const CHOIX = !d || d.genre === 'niveau' ? null : d.genre === 'cloison' ? M.CHOIX_CLOISON.map(k => [k, M.CLOISONS[k].nom]) : [['absorber', 'Absorber : poser des panneaux absorbants'], ['isoler', 'Isoler : renforcer la paroi']];
  const diagChoix = () => {
    if (d.genre === 'plainte') return d.vrai === 'absorber' ? 'Le bruit gênant reste dans la même pièce : il ne traverse aucune paroi.' : 'Le bruit gênant vient d’une autre pièce : il traverse la paroi.';
    const R = M.CLOISONS[defi.rep].R; return R < d.besoin ? `Avec R = ${R} dB, il reste ${d.L - R} dB : c’est plus que l’objectif.` : 'Cette cloison convient, mais une plus mince suffit.';
  };
  const verifier = () => {
    if (CHOIX) { const ok = defi.rep === d.vrai; setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? '✓ Juste.' : defi.rep ? diagChoix() : 'Choisissez d’abord une réponse.' })); if (defi.rep) noter(ok); return; }
    const tol = 0.006, v = lireNombre(defi.rep), ok = accepte(v, defi.rep, d.vrai, tol), R = M.CLOISONS[d.c].R;
    const msg = ok ? `✓ Juste : ${nbf(d.vrai, 0)} dB.` : diagnostiquer(defi.rep, d.vrai, { pieges: [[d.L + R, 'Une cloison diminue le niveau : on retranche R.'], [R, 'C’est l’affaiblissement R, pas le niveau chez le voisin.'], [-d.vrai, 'Le niveau de départ est le plus grand : L₂ = L₁ − R.']], tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  const TITRES = { niveau: 'Niveau chez le voisin', cloison: 'Choisir une cloison', plainte: 'Absorber ou isoler' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[d.genre].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'niveau' && <>Dans le local, le niveau sonore vaut <strong>{d.L}{NB}dB</strong>. Cloison : {M.CLOISONS[d.c].nom.toLowerCase()}. Quel niveau L<sub>2</sub> mesure-t-on de l’autre côté ?<TableCloisons/></>}
      {d.genre === 'cloison' && <>Un atelier produit <strong>{d.L}{NB}dB</strong>. Le bureau voisin ne doit pas recevoir plus de <strong>{d.max}{NB}dB</strong>. Quelle est la cloison <strong>la plus mince</strong> qui convient ?<TableCloisons/></>}
      {d.genre === 'plainte' && <>« {d.texte} » Quelle solution proposer ?</>}
    </div>
    {CHOIX ? <div role="group" aria-label="Votre réponse" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{CHOIX.map(([k, l]) => <button key={k} type="button" data-choix={k} aria-pressed={defi.rep === k} onClick={() => setDefi(o => ({ ...o, rep: k, verifie: false }))} style={{ ...stylePetitBouton(defi.rep === k, BLEU), minHeight: 44, fontSize: 14.5 }}>{l}</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}dB</label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{d.genre === 'niveau' ? <>Cherchez R dans le tableau, puis isolez L<sub>2</sub> dans R = L<sub>1</sub> − L<sub>2</sub>.</>
      : d.genre === 'cloison' ? <>Calculez d’abord le plus petit R acceptable : R = L<sub>1</sub> − L<sub>2</sub>, avec L<sub>2</sub> égal à l’objectif.</> : <>Le son qui gêne est-il renvoyé dans la pièce, ou vient-il d’une autre pièce ?</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep} key={defi.msg}>
      {d.genre === 'niveau' && <div>L<sub>2</sub> = L<sub>1</sub> − R = {d.L} − {M.CLOISONS[d.c].R} = <strong>{d.vrai}{NB}dB</strong>.</div>}
      {d.genre === 'cloison' && <div>Il faut R ≥ {d.L} − {d.max} = {d.besoin}{NB}dB. La plus mince qui convient : <strong>{M.CLOISONS[d.vrai].nom.toLowerCase()}</strong> (R = {M.CLOISONS[d.vrai].R}{NB}dB).</div>}
      {d.genre === 'plainte' && <div>Il faut <strong>{d.vrai}</strong>. {diagChoix()}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'niveau') return <SceneLocaux cloison={d.c} L1={d.L} L2={null} t={td} etroit={etroit} gene={false}/>;
    if (d.genre === 'cloison') return <SceneParoi t={td} etroit={etroit} noms={NOMS} milieux={['atelier', 'bureau']}/>;
    return <SceneParoi t={td} etroit={etroit} noms={NOMS} milieux={['pièce', 'pièce voisine']}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Situation inventée</strong> : 95{NB}dB pour la batterie, objectif de 45{NB}dB et 48{NB}dB mesurés après travaux sont des ordres de grandeur réalistes. Le panneau de bois (90, 9 et 1{NB}%) est un exemple.</li>
      <li><strong>R = L<sub>1</sub> − L<sub>2</sub></strong> est une simplification : la surface de la cloison et le mobilier comptent aussi. Le son passe en plus par les côtés, le plafond et la porte. Le résultat réel est moins bon, souvent de plus de 5{NB}dB (Centre d’information sur le bruit, fiche A5).</li>
      <li><strong>Cloisons</strong> : R du catalogue = indice global R<sub>w</sub> mesuré en laboratoire (Centre d’information sur le bruit, fiche B2). 72/48 : 72{NB}mm d’épaisseur totale, ossature de 48{NB}mm.</li>
      <li><strong>R par bande de fréquences</strong> : essais en laboratoire publiés par Rockwool (cloisons 72/48 et 120/70 avec laine). La 120/70 de cet essai a un indice global de 50{NB}dB, contre 52{NB}dB dans le catalogue : la laine n’est pas la même. Les niveaux de la batterie et de la voix sont inventés.</li>
      <li><strong>α</strong> à 1000{NB}Hz (fiche B2). α compte tout ce qui n’est pas renvoyé dans la pièce, y compris ce qui traverse. Il change avec la fréquence : la mousse absorbe mal les graves.</li>
      <li><strong>Réverbération</strong> : on suit un seul son entre deux murs face à face. Dans une vraie salle, il part dans toutes les directions et s’affaiblit aussi avec la distance. La réalité mêle tous ces effets.</li>
      <li><strong>Mousse</strong> : en réduisant l’écho, elle peut faire baisser un peu le niveau dans le local, donc un peu aussi à côté. Cet effet est négligé ici.</li>
      <li><strong>Écoute</strong> : sons fabriqués par l’ordinateur, volume non étalonné. Ce que vous entendez n’a pas la valeur en décibels affichée, et les petits haut-parleurs rendent mal les graves.</li>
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
        .is-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .is-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .is-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 1000px) { .is-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .is-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .is-ex > *, .is-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Isolation acoustique : réfléchir, absorber, transmettre</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un local de répétition à côté d’une salle d’étude : deux plaintes, deux solutions.</div>
      {!enExplore && <div className="is-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ niveau: suiviN, cloison: suiviC, plainte: suiviP }[d.genre]}/></div> : <div/>}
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
            <li>Combien de décibels la laine fait-elle gagner dans chaque structure ?</li>
            <li>Quelle cloison de moins de 10{NB}cm isole le mieux ?</li>
            <li>La mousse change-t-elle le niveau chez les voisins ?</li>
            <li>La voix ou la batterie : laquelle traverse le mieux la cloison ?</li>
            <li>Après combien de réflexions le son passe-t-il sous 40{NB}dB avec de la moquette, puis avec de la mousse ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_I}{F_R}<ul style={ULS}><li>Absorber réduit le son renvoyé dans la pièce ; isoler réduit le son transmis à côté.</li><li>R augmente de 10{NB}dB quand l’intensité transmise est divisée par 10.</li><li>Les graves traversent mieux les cloisons légères.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
