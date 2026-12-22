import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule, lireNombre, accepte, diagnostiquer } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dChoixModele";
import { Pas, borner, VERT, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import { SceneVelo } from "./Sti2dPacScenes";
import { SceneParc, SceneTri, SceneEtiquette, SceneEnergie, SceneSerie, SceneRangees, SceneVolumes, SceneCycles, SvgCartePile, SvgCarteEnergie, SvgCarteAssemblage, SvgCarteMassique, SvgCarteChoisir } from "./Sti2dChoixScenes";

// ====================================================
// SIM 480 — « Pile ou accumulateur ? Énergie stockée et choix d’une batterie » (terminale STI2D, « Énergie chimique »).
//  Capacités, données et modèle : sti2dChoixModele.js. Un parc de vélos de location à équiper ; cahier des charges inventé.
//  Notations (ordre d'apparition) : E (énergie, Wh ou J), U (tension, V), Q (quantité d'électricité stockée, ou capacité, Ah ou C), m (masse, kg), Em (énergie massique), Ev (énergie volumique), V (volume, L).
// ====================================================
const { NB, nbf, CAHIERS, TYPES } = M;
const SIM_ID = 480, CLE = 'sti2-choix-p1';
declarerDefis(SIM_ID, [['etiquette', 'Énergie d’après une étiquette'], ['capacite', 'Capacité d’après l’énergie et la tension'], ['choix', 'Choisir pour un nouveau cahier des charges']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { boxSizing: 'border-box', maxWidth: '100%', minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLOC = { background: '#fff', border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '6px 10px', margin: '8px 0' };
const TD = { border: `1px solid ${KIT.bord}`, padding: '4px 5px', textAlign: 'center' };
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>Q</mi></Formule>;
const F_Q = <Formule><mi>Q</mi><mo>=</mo><mfrac><mi>E</mi><mi>U</mi></mfrac></Formule>;
const F_EM = <Formule><msub><mi>E</mi><mi>m</mi></msub><mo>=</mo><mfrac><mi>E</mi><mi>m</mi></mfrac></Formule>;
const F_V = <Formule><mi>V</mi><mo>=</mo><mfrac><mi>E</mi><msub><mi>E</mi><mi>v</mi></msub></mfrac></Formule>;
const montee = (t, dur, pause = 3) => borner((Math.max(0, t) % (dur + pause)) / dur);

// Tableau des cinq solutions ; cols : colonnes montrées
const Tableau = ({ cols = ['U', 'E', 'm', 'em', 'cycles'] }) => {
  const T = { U: ['Tension', b => `${nbf(b.U, b.U % 1 ? 1 : 0)}${NB}V`], E: ['Énergie', b => `${nbf(b.E, 0)}${NB}Wh`], m: ['Masse', b => `${nbf(b.m, 1)}${NB}kg`], em: ['Wh/kg', b => nbf(M.massique(b.E, b.m), 0)], cycles: ['Cycles', b => M.texteCycles(b.type)] };
  return <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 13 }}><thead><tr><th style={TD}>Solution</th>{cols.map(c => <th key={c} style={TD}>{T[c][0]}</th>)}</tr></thead>
    <tbody>{M.SOLUTIONS.map(([k]) => { const b = M.solution(k); return <tr key={k}><td style={{ ...TD, fontWeight: 700, textAlign: 'left' }}>{TYPES[k].court}</td>{cols.map(c => <td key={c} style={TD}>{T[c][1](b)}</td>)}</tr>; })}</tbody></table></div>;
};
const Cahier = ({ c = CAHIERS.velo, cles = ['U', 'E', 'm', 'cycles'] }) => <div style={{ ...BLOC, fontSize: 14 }}><strong>Cahier des charges inventé ({c.nom.toLowerCase()})</strong><ul style={ULS}>
  {cles.includes('U') && <li>tension : environ {c.U}{NB}V ;</li>}{cles.includes('E') && <li>énergie : {c.E}{NB}Wh au moins ;</li>}{cles.includes('m') && <li>masse de la batterie : {c.mMax}{NB}kg au plus ;</li>}{cles.includes('cycles') && <li>{c.cycles ? `${c.cycles} cycles au moins.` : 'aucune recharge.'}</li>}</ul></div>;

export function SimulationChoixSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi(), [suiviX, noterX] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [nS, setNS] = useState(3), [choix, setChoix] = useState({ sol: '', crit: '' });
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 30);
  const accord = (choix.sol === 'nmc' && choix.crit === 'masse') || (choix.sol === 'lfp' && choix.crit === 'duree');
  const ETAPES = [
    { id: 'besoin', titre: 'Un parc de vélos à équiper',
      texte: <>Une ville loue des vélos électriques et doit choisir leurs batteries. Chaque vélo roule <strong>60{NB}km par jour</strong>. Son moteur a besoin d’environ <strong>6{NB}Wh par kilomètre</strong>. Le wattheure (Wh) est une unité d’énergie.</>,
      tache: { type: 'num', q: 'Énergie nécessaire pour une journée', unite: 'Wh', vrai: 360, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['60 km × 6 Wh par km = 360 Wh.'], pieges: [[10, 'On multiplie la distance par l’énergie d’un kilomètre.'], [0.1, 'On multiplie la distance par l’énergie d’un kilomètre.']],
        expl: 'La batterie devra stocker 360 Wh au moins.', indice: 'Un kilomètre demande 6 Wh. Combien pour 60 kilomètres ?' } },
    { id: 'tri', titre: 'Pile ou accumulateur ?',
      texte: <>Une <strong>pile</strong> s’utilise une seule fois. Un <strong>accumulateur</strong> se recharge : un courant imposé par un chargeur refait la réaction chimique en sens inverse.</>,
      tache: { type: 'qcm', q: 'Lequel de ces objets contient une pile ?', ordreFixe: true, bonne: 2,
        options: ['Le téléphone', 'La brosse à dents électrique', 'La montre'],
        expl: 'La pile de la montre se remplace. Le téléphone, la brosse à dents et la voiture contiennent des accumulateurs : on les recharge. Plusieurs accumulateurs ou piles assemblés forment une batterie.', indice: 'Lequel n’est jamais rechargé ?' } },
    { id: 'etiquette', titre: 'Lire l’étiquette',
      texte: <>Voici la batterie d’un vélo. Son étiquette donne une <strong>tension</strong>, U = 36{NB}V, et une <strong>capacité</strong>, Q = 11{NB}Ah (ampères-heures). La scène la montre qui débite 1,0{NB}A.</>,
      tache: { type: 'qcm', q: 'Que signifie 11 Ah ?', ordreFixe: true, bonne: 0,
        options: ['Elle peut fournir 1 A pendant 11 heures', 'Elle fournit toujours un courant de 11 A', 'Elle se recharge en 11 heures'],
        expl: 'Q est la quantité d’électricité stockée : Q = I × Δt. Avec 1 A, elle tient 11 h ; avec 2 A, 5,5 h. Ce n’est ni une intensité ni une énergie.', indice: 'Ah : des ampères multipliés par des heures. Comptez les heures sur la scène.' } },
    { id: 'coulombs', titre: 'Des ampères-heures aux coulombs', retenirTitre: 'Pile ou accumulateur', retenir: <SvgCartePile/>,
      texte: <>La quantité d’électricité s’exprime aussi en coulombs (C) : <strong>1{NB}C = 1{NB}A pendant 1{NB}s</strong>. Rappel : 1{NB}h = 3600{NB}s. La batterie stocke Q = 11{NB}Ah.</>,
      tache: { type: 'num', q: 'Quantité d’électricité Q, en coulombs', unite: 'C', vrai: 39600, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['1 Ah = 1 A × 3600 s = 3600 C.', `Q = 11 × 3600 = 39${NB}600 C.`], pieges: [[660, 'Une heure compte 3600 secondes, pas 60.'], [11 / 3600, 'On multiplie par 3600.']],
        expl: `Q = 39${NB}600 C.`, indice: 'Combien de coulombs dans 1 Ah ?' } },
    { id: 'energie', titre: 'L’énergie stockée',
      texte: <>La batterie transfère son énergie au moteur. L’énergie stockée vaut la tension multipliée par la quantité d’électricité :{F_E}Avec U en volts et Q en <strong>ampères-heures</strong>, E est en wattheures. Ici U = 36{NB}V et Q = 11{NB}Ah.</>,
      tache: { type: 'num', q: 'Énergie E de la batterie', unite: 'Wh', vrai: 396, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['E = U × Q = 36 × 11 = 396 Wh.'], pieges: [[36 / 11, 'C’est un produit, pas un quotient.'], [47, 'On multiplie U par Q, on ne les ajoute pas.'], [1425600, 'C’est l’énergie en joules. Elle est demandée en wattheures.']],
        expl: 'E = 396 Wh : c’est plus que les 360 Wh d’une journée.', indice: 'Multipliez la tension par la capacité.' } },
    { id: 'joules', titre: 'En joules',
      texte: <>L’unité d’énergie du Système international est le joule (J). Un wattheure, c’est 1{NB}W pendant 3600{NB}s : <strong>1{NB}Wh = 3600{NB}J</strong>. La batterie stocke E = 396{NB}Wh.</>,
      tache: { type: 'num', q: 'Énergie E, en mégajoules (1 MJ = 1 000 000 J)', unite: 'MJ', vrai: 1.4256, tol: 0.02, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => [`E = 396 × 3600 = 1${NB}425${NB}600 J ≈ 1,43 MJ.`], pieges: [[1425600, 'C’est la valeur en joules. Divisez par un million pour des mégajoules.'], [0.11, 'On multiplie par 3600.']],
        expl: 'E ≈ 1,43 MJ. On retrouve ce résultat avec Q en coulombs : 36 V × 39 600 C.', indice: 'Multipliez par 3600, puis divisez par 1 000 000.' } },
    { id: 'serie', titre: 'Atteindre 36 V', retenirTitre: 'L’énergie stockée', retenir: <SvgCarteEnergie/>,
      texte: <>Un élément lithium-ion « NMC » n’a qu’une tension de 3,6{NB}V. On en place plusieurs <strong>en série</strong> : le pôle + de l’un relié au pôle − du suivant. Ajoutez des éléments jusqu’à 36{NB}V.<div style={{ textAlign: 'center', margin: '8px 0' }}><Pas nom="nombre d’éléments en série" v={nS} set={setNS} min={1} max={12}/></div></>,
      tache: { type: 'action', ok: nS === 10, consigne: nS === 10 ? 'Dix éléments en série : les tensions s’ajoutent (10 × 3,6 V = 36 V). La capacité reste celle d’un élément, 11 Ah : le même courant les traverse tous.' : nS < 10 ? 'La tension est trop faible : ajoutez des éléments.' : 'La tension dépasse 36 V : retirez des éléments.' } },
    { id: 'rangees', titre: 'Et avec des piles ?',
      texte: <>Essayons des piles alcalines AA : 1,5{NB}V et 2,5{NB}Ah chacune. Il en faut <strong>24 en série</strong> pour 36{NB}V. Une rangée stocke alors 36 × 2,5 = 90{NB}Wh. On branche des rangées identiques <strong>en parallèle</strong> : leurs capacités s’ajoutent, la tension reste 36{NB}V.</>,
      tache: { type: 'num', q: 'Nombre de rangées pour atteindre 360 Wh', unite: '', vrai: 4, tol: 0.001, cs: 1, affiche: v => nbf(v, 0),
        calcul: () => ['360 Wh divisés par 90 Wh par rangée = 4 rangées.', '4 × 24 = 96 piles.'], pieges: [[144, 'Une rangée de 24 piles stocke 90 Wh, pas 2,5 Wh.'], [96, 'C’est le nombre de piles. On demande le nombre de rangées.']],
        expl: '4 rangées, soit au moins 96 piles… à jeter chaque soir, puisqu’une pile ne se recharge pas.', indice: 'Combien de fois 90 Wh dans 360 Wh ?' } },
    { id: 'plomb', titre: 'Le plomb sur la balance',
      texte: <>Les piles sont écartées. Voici des accumulateurs au plomb : des batteries de 12{NB}V et 12{NB}Ah, <strong>trois en série</strong>. La balance ne compte que la batterie.</>,
      tache: { type: 'qcm', q: 'Que donne l’ensemble des trois ?', ordreFixe: true, bonne: 1,
        options: ['36 V et 36 Ah', '36 V et 12 Ah', '12 V et 36 Ah'],
        expl: 'En série, les tensions s’ajoutent, pas les capacités : 36 V et 12 Ah, soit 432 Wh. La masse, elle, s’ajoute toujours : 12 kg, trois fois plus que les 4 kg autorisés.', indice: 'Qu’avez-vous observé avec les éléments en série ?' } },
    { id: 'massique', titre: 'L’énergie par kilogramme', retenirTitre: 'Série et parallèle', retenir: <SvgCarteAssemblage/>,
      texte: <>Pour comparer, on calcule l’<strong>énergie massique</strong>, l’énergie stockée par kilogramme :{F_EM}La batterie au plomb : 432{NB}Wh pour 12{NB}kg, soit 36{NB}Wh/kg. La batterie lithium-ion NMC : <strong>396{NB}Wh</strong> pour <strong>2,5{NB}kg</strong>, boîtier compris.</>,
      tache: { type: 'num', q: 'Énergie massique de la batterie NMC', unite: 'Wh/kg', vrai: 158.4, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Em = frac(396|2,5) ≈ 158 Wh/kg.'], pieges: [[990, 'On divise l’énergie par la masse.'], [2.5 / 396, 'Le quotient est inversé.']],
        expl: 'Environ 158 Wh/kg : plus de quatre fois mieux que le plomb.', indice: 'Divisez l’énergie par la masse.' } },
    { id: 'volume', titre: 'Et la place ?',
      texte: <>L’<strong>énergie volumique</strong> est l’énergie stockée par litre. Celle des éléments au plomb vaut environ E<sub>v</sub> = 104{NB}Wh/L. Quel volume faudrait-il pour E = 360{NB}Wh ?{F_V}</>,
      tache: { type: 'num', q: 'Volume V des éléments au plomb', unite: 'L', vrai: 360 / 104, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['V = frac(360|104) ≈ 3,5 L.'], pieges: [[37440, 'On divise l’énergie par l’énergie volumique.'], [104 / 360, 'Le quotient est inversé.']],
        expl: 'Environ 3,5 L pour le plomb, contre 0,6 L pour des éléments lithium-ion NMC (580 Wh/L).', indice: 'Divisez l’énergie par l’énergie volumique.' } },
    { id: 'cycles', titre: 'Trois ans de recharges', retenirTitre: 'Comparer deux batteries', retenir: <SvgCarteMassique/>,
      texte: <>Une charge suivie d’une décharge forme un <strong>cycle</strong>. Chaque vélo est rechargé une fois par jour, <strong>250 jours par an</strong>, et la ville veut garder les batteries <strong>3 ans</strong>.</>,
      tache: { type: 'num', q: 'Nombre de cycles nécessaire', unite: 'cycles', vrai: 750, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['250 × 3 = 750 cycles.'], pieges: [[1095, 'Les vélos ne servent que 250 jours par an.'], [250, 'C’est le nombre de cycles d’une seule année.']],
        expl: '750 cycles au moins. Au-delà de sa durée de vie, une batterie n’est pas « morte » : sa capacité a beaucoup baissé.', indice: 'Une recharge par jour d’utilisation, pendant trois ans.' } },
    { id: 'eliminer', titre: 'Qui reste en course ?',
      texte: <><Cahier/><Tableau cols={['E', 'm', 'cycles']}/></>,
      tache: { type: 'qcm', q: 'Quelles solutions respectent tout le cahier des charges ?', ordreFixe: true, bonne: 2,
        options: ['Les piles et le plomb', 'Le NiMH et le NMC', 'Les deux lithium-ion'],
        expl: 'Les piles ne se rechargent pas. Le plomb est trop lourd (12 kg) et n’atteint que 200 cycles. Le NiMH dépasse 4 kg. Restent les batteries lithium-ion NMC et LFP.', indice: 'Barrez une solution dès qu’un seul critère n’est pas respecté.' } },
    { id: 'choisir', titre: 'Choisir et justifier',
      texte: <><Tableau cols={['m', 'em', 'cycles']}/>Les deux conviennent : il n’y a pas une seule bonne réponse. Choisissez, puis donnez l’argument qui va avec.
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Je choisis<select value={choix.sol} onChange={e => setChoix(c => ({ ...c, sol: e.target.value }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option><option value="nmc">la batterie NMC</option><option value="lfp">la batterie LFP</option></select></label>
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>parce qu’elle<select value={choix.crit} onChange={e => setChoix(c => ({ ...c, crit: e.target.value }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option><option value="masse">est la plus légère</option><option value="duree">supporte le plus de cycles</option></select></label></>,
      tache: { type: 'action', ok: accord, consigne: accord ? 'Choix argumenté. NMC : 1 kg de moins sur le vélo. LFP : elle durera plus longtemps.' : choix.sol && choix.crit ? 'L’argument ne va pas avec la batterie choisie : relisez le tableau.' : 'Choisissez une batterie et un argument.' } },
    { id: 'autonomie', titre: 'Quelle autonomie ?', retenirTitre: 'Choisir une batterie', retenir: <SvgCarteChoisir/>,
      texte: <>La ville retient la batterie NMC : <strong>396{NB}Wh</strong>. Le moteur a toujours besoin de <strong>6{NB}Wh par kilomètre</strong>. On suppose la batterie neuve et entièrement déchargée en fin de trajet.</>,
      tache: { type: 'num', q: 'Autonomie d’un vélo', unite: 'km', vrai: 66, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['396 Wh divisés par 6 Wh par km = 66 km.'], pieges: [[2376, 'On divise l’énergie stockée par l’énergie d’un kilomètre.']],
        expl: '66 km, pour 60 km demandés. La marge diminuera quand la batterie vieillira. Bilan : une batterie se choisit d’après sa tension, son énergie, sa masse ou son volume, et son nombre de cycles. À vous d’explorer : composez votre batterie pour un autre engin.', indice: 'Combien de kilomètres avec 396 Wh, à 6 Wh chacun ?' } },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const k = montee(tg, 2.5, 6), vel = { batterie: true, etroit };
    if (idE === 'besoin') { const u = montee(tg, 8, 2); return <div><SceneVelo {...vel} d={u * 1400} niveau={1 - 0.9 * u}/><div style={{ ...lbl, textAlign: 'center', fontWeight: 700 }}>distance parcourue : {Math.round(60 * u)}{NB}km</div></div>; }
    if (idE === 'tri') return <SceneTri t={tg} etroit={etroit} reponse={reussie}/>;
    if (idE === 'etiquette') return <SceneEtiquette h={montee(tg, 11, 2) * 11} t={tg} etroit={etroit}/>;
    if (idE === 'coulombs') return <SceneEtiquette etroit={etroit}/>;
    if (idE === 'energie' || idE === 'joules') { const u = montee(tg, 7, 2), j = idE === 'joules'; return <SceneEnergie u={u} etroit={etroit} unite={j ? 'MJ' : 'Wh'} valeur={reussie ? (j ? nbf(1.43 * u, 2) : nbf(396 * u, 0)) : null}/>; }
    if (idE === 'serie') return <SceneSerie n={nS} t={tg} etroit={etroit}/>;
    if (idE === 'rangees') return <SceneRangees r={reussie ? 4 : 1 + Math.floor(montee(tg, 6, 2) * 3.99)} total={reussie} etroit={etroit}/>;
    if (idE === 'plomb') return <SceneParc type="plomb" serie={3} k={k} etroit={etroit}/>;
    if (idE === 'massique') return <SceneParc type="nmc" serie={10} k={k} etroit={etroit}/>;
    if (idE === 'volume') return <SceneVolumes t={tg % 9} montre={reussie} etroit={etroit}/>;
    if (idE === 'cycles') { const u = montee(tg, 7, 3); return <SceneCycles jour={Math.round(u * (reussie ? 750 : 250))} etroit={etroit}/>; }
    if (idE === 'eliminer') return reussie ? <SceneParc type={tg % 10 < 5 ? 'nmc' : 'lfp'} serie={tg % 10 < 5 ? 10 : 12} k={montee(tg % 5, 2, 9)} etroit={etroit}/> : <SceneCycles jour={Math.round(montee(tg, 8, 3) * 750)} etroit={etroit}/>;
    if (idE === 'choisir') { const s = choix.sol || (tg % 10 < 5 ? 'nmc' : 'lfp'); return <SceneParc type={s} serie={s === 'nmc' ? 10 : 12} k={choix.sol ? 1 : montee(tg % 5, 2, 9)} etroit={etroit}/>; }
    const u = montee(tg, 8, 2); return <div><SceneVelo {...vel} d={u * 1500} niveau={1 - (reussie ? 1 : 0.8) * u}/>{reussie && <div style={{ ...lbl, textAlign: 'center', fontWeight: 700 }}>distance parcourue : {Math.round(66 * u)}{NB}km</div>}</div>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [type, setType] = useState('nmc'), [serie, setSerie] = useState(10), [rang, setRang] = useState(1), [cle, setCle] = useState('velo'), [posage, setPosage] = useState(0);
  const MAX = { alcaline: [30, 8], nimh: [36, 10], plomb: [4, 3], nmc: [14, 4], lfp: [16, 4] }[type];
  const b = M.batterie(type, serie, rang), c = CAHIERS[cle], v = M.verifier(b, c);
  const te = useHorloge(enExplore, `e${posage}`, 30);
  const changerType = k => { const [, s, r] = M.SOLUTIONS.find(x => x[0] === k); setType(k); setSerie(s); setRang(r); setPosage(p => p + 1); };
  const roule = te > 2 ? ((te - 2) % 9) / 8 : 0, niveau = 1 - borner(roule);
  const ligne = (nom, val, etat, besoin) => <div style={{ display: 'grid', gridTemplateColumns: '22px minmax(0, 1fr) auto', gap: 6, alignItems: 'baseline', padding: '3px 0', borderBottom: `1px solid ${KIT.bord}` }}><strong style={{ color: etat === true ? VERT : etat === false ? ROUGE : ORANGE }}>{etat === true ? '✓' : etat === false ? '✗' : '?'}</strong><span style={lbl}>{nom} <span style={{ color: KIT.txt2 }}>({besoin})</span></span><strong style={{ ...lbl, whiteSpace: 'nowrap' }}>{val}</strong></div>;
  const select = (nom, val, set, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom}<select value={val} onChange={e => set(e.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const bloc = (k, titre, contenu) => <Section key={k} titre={titre} ouvert={ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{contenu}</Section>;
  const exploration = (
    <div className="ch-ex">
      <div className="ch-col">
        <div><SceneParc type={type} serie={serie} rangees={rang} objet={cle} k={borner(te / 1.6)} a={v.tension && b.E > 0 && te > 2 ? (te - 2) * 90 * (niveau > 0.02 ? 1 : 0) : 0} etroit={etroit} maxWidth={620}/></div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', color: v.convient ? VERT : ORANGE, minHeight: 44 }}>{v.convient ? 'Cette batterie convient au cahier des charges.' : !v.tension ? 'Mauvaise tension : le moteur ne peut pas être alimenté correctement. Changez le nombre en série.' : !v.energie ? 'Pas assez d’énergie : ajoutez des rangées.' : !v.masse ? 'Trop lourd.' : 'Le nombre de cycles n’est pas assuré.'}</div>
        {cle !== 'balise' && v.tension && <div style={{ ...styleBoite, ...lbl }}>En route : {Math.round(borner(roule) * 100)}{NB}% de la journée parcourue, réserve <strong>{Math.max(0, Math.round(b.E - c.E * borner(roule)))}{NB}Wh</strong><div style={{ height: 12, borderRadius: 6, background: '#e2e8f0', overflow: 'hidden', marginTop: 4 }}><div style={{ height: '100%', width: `${Math.max(0, (b.E - c.E * borner(roule)) / b.E) * 100}%`, background: VERT }}/></div></div>}
      </div>
      <div className="ch-col">
        {select('Cahier des charges', cle, setCle, Object.entries(CAHIERS).map(([k, x]) => [k, x.nom]))}
        <div style={{ ...lbl, fontSize: 13.5, color: KIT.txt2 }}>{c.detail}.</div>
        {select('Type d’élément', type, changerType, Object.entries(TYPES).map(([k, t]) => [k, `${t.nom} : ${nbf(t.U, t.U % 1 ? 1 : 0)} V, ${nbf(t.Q, t.Q % 1 ? 1 : 0)} Ah`]))}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <div style={lbl}>En série<br/><Pas nom="éléments en série" v={serie} set={setSerie} min={1} max={MAX[0]}/></div>
          <div style={lbl}>Rangées en parallèle<br/><Pas nom="rangées en parallèle" v={rang} set={setRang} min={1} max={MAX[1]}/></div>
        </div>
        <div style={{ ...BLOC, margin: 0 }}>
          {ligne('Tension', `${nbf(b.U, 1)}${NB}V`, v.tension, `environ ${c.U} V`)}
          {ligne('Énergie', `${nbf(b.E, 0)}${NB}Wh`, v.energie, `${c.E} Wh au moins`)}
          {ligne('Masse', `${nbf(b.m, 1)}${NB}kg`, v.masse, `${c.mMax} kg au plus`)}
          {ligne('Cycles', M.texteCycles(type), v.cycles, c.cycles ? `${c.cycles} au moins` : 'aucune recharge')}
          <div style={{ ...lbl, paddingTop: 4 }}>Capacité : {nbf(b.Q, 1)}{NB}Ah · {b.n} élément{b.n > 1 ? 's' : ''} · volume : {nbf(b.v, 1)}{NB}L</div>
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('etiquette');
  const nouveauDefi = g => setDefi(o => ({ no: (o ? o.no : 0) + 1, d: M.tirageDefi(g, o && o.d), x: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, td = useHorloge(enDefi, d ? `${d.genre}${defi.no}` : '', 6);
  const unite = d && d.genre === 'etiquette' ? 'Wh' : 'Ah';
  const complet = d && String(defi.x).trim() !== '';
  const NOTER = { etiquette: noterE, capacite: noterC, choix: noterX };
  const verifier = () => {
    let ok = false, msg = '';
    if (d.genre === 'choix') {
      ok = defi.x === d.bonne;
      const s = d.sols[defi.x];
      msg = !complet ? 'Choisissez une batterie avant de vérifier.' : ok ? 'Juste : c’est la seule qui respecte les trois critères.' : s[0] < d.E ? 'Cette batterie ne stocke pas assez d’énergie.' : s[1] > d.mMax ? 'Cette batterie est trop lourde.' : 'Cette batterie ne supporte pas assez de cycles.';
    } else { const x = lireNombre(defi.x); ok = accepte(x, defi.x, d.vrai, M.TOL); msg = ok ? `Juste : ${nbf(d.vrai, d.vrai % 1 ? 1 : 0)} ${unite}.` : diagnostiquer(defi.x, d.vrai, { pieges: M.piegesDefi(d), tol: M.TOL }); }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) NOTER[d.genre](ok);
  };
  const TITRES = { etiquette: 'Énergie', capacite: 'Capacité', choix: 'Choisir' }, TITRES_L = { etiquette: 'l’énergie d’après l’étiquette', capacite: 'la capacité d’après l’énergie', choix: 'choisir une batterie' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES_L[d.genre]}</div>
    {d.genre === 'etiquette' && <div style={lbl}>L’étiquette de la batterie d’un appareil ({d.objet}) indique <strong>{nbf(d.U, d.U % 1 ? 1 : 0)}{NB}V</strong> et <strong>{nbf(d.Q, d.Q % 1 ? 1 : 0)}{NB}Ah</strong>. Calculez l’énergie stockée.</div>}
    {d.genre === 'capacite' && <div style={lbl}>Une batterie ({d.objet}) stocke <strong>E = {nbf(d.E, 0)}{NB}Wh</strong> sous une tension <strong>U = {d.U}{NB}V</strong>. Calculez sa capacité Q.</div>}
    {d.genre === 'choix' && <><div style={lbl}>Pour {d.objet}, il faut : <strong>{d.E}{NB}Wh au moins</strong>, <strong>{nbf(d.mMax, d.mMax % 1 ? 1 : 0)}{NB}kg au plus</strong>, <strong>{d.cycles} cycles au moins</strong>. Les tensions conviennent toutes (valeurs inventées).</div>
      <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 13.5 }}><thead><tr>{['', 'Énergie', 'Masse', 'Cycles'].map(h => <th key={h} style={TD}>{h}</th>)}</tr></thead><tbody>{Object.entries(d.sols).map(([k, [E, m, n]]) => <tr key={k}><th style={TD}>{k}</th><td style={TD}>{E}{NB}Wh</td><td style={TD}>{nbf(m, 1)}{NB}kg</td><td style={TD}>{n}</td></tr>)}</tbody></table>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Je choisis<select value={defi.x} onChange={e => setDefi(o => ({ ...o, x: e.target.value, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{['A', 'B', 'C'].map(k => <option key={k} value={k}>la batterie {k}</option>)}</select></label></>}
    {d.genre !== 'choix' && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Réponse : <input inputMode="text" value={defi.x} onChange={e => setDefi(o => ({ ...o, x: e.target.value, verifie: false }))} onKeyDown={e => { if (e.key === 'Enter') verifier(); }} aria-label={`Votre réponse, en ${unite}`} style={{ ...champ, width: 120 }}/> {unite}</label>}
    <IndiceDefi key={`indice${defi.no}`} cache={defi.verifie && defi.ok}>{{ etiquette: <>Une relation suffit.{F_E}Avec U en V et Q en Ah, E est en Wh.</>, capacite: <>Isolez Q dans E = U × Q.{F_Q}</>, choix: 'Barrez chaque batterie qui manque un seul des trois critères.' }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={`corr${defi.no}${defi.msg}`}>
      {d.genre === 'etiquette' && <div>{`E = U × Q = ${nbf(d.U, d.U % 1 ? 1 : 0)} × ${nbf(d.Q, d.Q % 1 ? 1 : 0)} = ${nbf(d.vrai, d.vrai % 1 ? 1 : 0)} Wh.`}</div>}
      {d.genre === 'capacite' && <div style={{ lineHeight: 2.5 }}>{indicesProfond(`Q = frac(E|U) = frac(${d.E}|${d.U}) = ${nbf(d.vrai, d.vrai % 1 ? 1 : 0)} Ah.`)}</div>}
      {d.genre === 'choix' && <div>La batterie {d.bonne} : énergie suffisante, masse acceptée et assez de cycles. Chacune des deux autres manque un critère.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'choix') return null;
    return <SceneEnergie u={montee(td, 6, 2)} etroit={etroit} unite="Wh" valeur={d.genre === 'capacite' ? nbf(d.E, 0) : defi.verifie && defi.ok ? nbf(d.vrai, 0) : null}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Cahiers des charges, intensités et tableau des défis : inventés</strong>, mais réalistes.</li>
      <li><strong>Énergie E = U × Q</strong> : tension supposée constante et décharge complète. La tension imprimée sur l’étiquette est la tension dite nominale ; la <strong>tension à vide</strong>, mesurée sans rien brancher, est un peu différente.</li>
      <li><strong>Pile alcaline AA</strong> : 1,5{NB}V, 23{NB}g (fiche Energizer E91). La capacité de 2,5{NB}Ah vaut à petit courant : d’après le graphique du fabricant, elle est d’environ 2,6{NB}Ah pour 0,1{NB}A et de 1,6{NB}Ah seulement pour 0,5{NB}A. Dans un vélo, il faudrait donc encore plus de piles.</li>
      <li><strong>Plomb</strong> : 12{NB}V, 12{NB}Ah, 4,0{NB}kg, 200 cycles en décharge complète (fiche Yuasa NP12-12). <strong>NiMH AA</strong> : 1,2{NB}V, 1,9{NB}Ah, 27{NB}g (fiche Panasonic).</li>
      <li><strong>Lithium-ion</strong> : NMC 36{NB}V, 11{NB}Ah, environ 2,5{NB}kg, proche d’une batterie de vélo du commerce (Bosch PowerPack 400). La masse de la LFP (3,5{NB}kg) et son assemblage sont inventés, cohérents avec 95 à 172{NB}Wh/kg.</li>
      <li><strong>Masses et volumes</strong> : piles, NiMH et plomb sans boîtier commun ; lithium-ion, batterie complète pour la masse, éléments seuls pour le volume. Énergies volumiques et cycles : Wikipédia (« LFP battery », « Comparison of battery types »).</li>
      <li><strong>Nombre de cycles</strong> : il dépend de la profondeur de décharge et de la température. C’est une fourchette, pas une limite nette.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ch-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ch-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ch-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1120px; margin: 0 auto; }
        @media (min-width: 1000px) { .ch-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ch-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ch-ex > *, .ch-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Pile ou accumulateur ? Énergie stockée et choix d’une batterie</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Quelle batterie pour un parc de vélos de location ?</div>
      {!enExplore && <div className="ch-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ etiquette: suiviE, capacite: suiviC, choix: suiviX }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1120, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Pour le vélo, composez une batterie au plomb qui convient. Est-ce possible ?</li>
            <li>Doublez le nombre de rangées. Qu’est-ce qui change ? Qu’est-ce qui ne change pas ?</li>
            <li>Choisissez la balise en mer. Pourquoi des piles peuvent-elles convenir ?</li>
            <li>Pour le fauteuil roulant, trouvez la solution la plus légère.</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Une pile s’utilise une fois, un accumulateur se recharge.</li><li>E = U × Q : en Wh si Q est en Ah, en J si Q est en C.</li><li>En série, les tensions s’ajoutent ; en parallèle, les capacités.</li><li>Choisir : tension, énergie, masse ou volume, cycles.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
