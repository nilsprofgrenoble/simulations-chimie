import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1CombustionModele";
import { VERT, ORANGE, BLEU, ROUGE, Pas } from "./Sti2dPileCommun";
import { SceneRefuge, SceneEquation, SceneMelange, SceneFamilles, SceneProfil, SceneComparer, SceneOrigine, CourbeAir, airDe, ouvDe, CarteTriangle, CarteEnergie, CarteEquation, CarteIncomplete, CarteFamilles, CartePC } from "./Sti1CombustionScenes";

// ====================================================
// SIM 483 — « Combustions : équation, CO₂ émis et énergie libérée » (1re STI2D, chapitres « Combustions » et « Énergie chimique »).
//  Capacités, modèle et sources : en-tête de sti1CombustionModele.js. Fil : le réchaud à gaz d'un refuge de montagne inventé, le refuge des Cimes.
//  Notations (ordre d'apparition) : formules des molécules ; E (énergie libérée, kJ), m (masse de combustible, kg), PC (pouvoir calorifique, kJ/kg).
// ====================================================
const { NB, nbf, COMBUSTIBLES: CB } = M;
const deLe = c => (c.le.startsWith('le ') ? `du ${c.nom}` : `de ${c.le}`);                      // « du méthane », « de l’éthanol »
const SIM_ID = 483, CLE = 'sti1-combustion-p1';
declarerDefis(SIM_ID, [['equation', 'Ajuster une équation de combustion'], ['energie', 'Énergie libérée ou masse à brûler'], ['limitant', 'Trouver le réactif limitant']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const LIGNE = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, color: KIT.txt };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>PC</mi></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-comb) { max-height: 46vh; } [data-scene-haut] .sp-comb svg { max-height: 40vh; } }';
const DEPART = [100, 160], BRULEUR = [208, 184], PROPANE = CB.propane;

export function SimulationCombustionSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviQ, noterQ] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [all, setAll] = useState(DEPART), [allume, setAllume] = useState(false), [co1, setCo1] = useState([1, 1, 1, 1]), [co2, setCo2] = useState([2, 1, 1, 1]), [mE, setME] = useState(0.3);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 5);
  const poserAll = p => { setAll(p); if (Math.hypot(p[0] - BRULEUR[0], p[1] - BRULEUR[1]) < 34) setAllume(true); };
  const ok1 = M.equilibree(PROPANE, co1), ok2 = M.equilibree(PROPANE, co2, 'CO'), okM = Math.abs(27000 * mE / 23000 - 1) <= 0.03;
  const pas = (co, setCo, noms) => <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{noms.map(([i, nom]) => <div key={i} style={LIGNE}><strong style={{ width: 46 }}>{nom}</strong><Pas nom={nom} v={co[i]} min={1} max={9} set={v => setCo(o => o.map((x, k) => (k === i ? v : x)))}/></div>)}</div>;
  const manque = (co, carbone) => { const n = M.compte(PROPANE, co, carbone); return n.C[0] !== n.C[1] ? 'Commencez par le carbone : il en faut autant à gauche qu’à droite.' : n.H[0] !== n.H[1] ? 'Le carbone est bon. Passez à l’hydrogène, avec les molécules d’eau.' : 'Carbone et hydrogène sont bons. Terminez par l’oxygène, avec O₂.'; };
  const ETAPES = [
    { id: 'refuge', titre: 'De l’eau chaude au refuge',
      texte: <>Le refuge des Cimes est loin de tout. Pour chauffer la soupe, son gardien utilise un réchaud au <strong>propane</strong>. La bouteille est dehors, un tuyau amène le gaz. Le propane est le <strong>combustible</strong> : c’est lui qui brûle. Il réagit avec un autre gaz, le <strong>comburant</strong>.</>,
      tache: { type: 'qcm', q: 'Quel gaz de l’air est le comburant ?', ordreFixe: true, bonne: 1,
        options: ['Le diazote N₂', 'Le dioxygène O₂', 'Le dioxyde de carbone CO₂'],
        expl: 'Une combustion est une transformation chimique entre un combustible, ici le propane, et un comburant, le dioxygène de l’air. L’air en contient environ 20 %.',
        indice: 'C’est aussi le gaz de l’air dont nous avons besoin pour respirer.' } },
    { id: 'allumer', titre: 'Allumer le réchaud',
      texte: <>Le gaz est ouvert : le propane se mélange à l’air. Pourtant, rien ne brûle. Approchez l’allumette du brûleur, en tirant sur le rond blanc.</>,
      tache: { type: 'action', ok: allume, consigne: allume ? 'Le propane s’enflamme. L’allumette a apporté l’énergie nécessaire pour démarrer : c’est l’énergie d’activation.' : 'Combustible et comburant sont là, mais il manque quelque chose. Amenez la flamme sous la marmite.' } },
    { id: 'entretien', titre: 'La flamme continue seule',
      texte: <>L’allumette est maintenant éteinte et rangée. Du gaz froid arrive toujours au brûleur, et il s’enflamme à son tour.</>,
      tache: { type: 'qcm', q: 'Pourquoi la flamme ne s’éteint-elle pas ?', ordreFixe: true, bonne: 2,
        options: ['La marmite chaude enflamme le gaz qui passe sous elle', 'L’allumette a donné assez d’énergie pour toute la soirée', 'La combustion enflamme elle-même le gaz suivant'],
        expl: 'La combustion fournit elle-même l’énergie d’activation du gaz qui arrive : elle s’auto-entretient. Pour l’arrêter, il faut supprimer le combustible, le comburant ou la chaleur. Le gardien ferme le gaz.',
        indice: 'Qu’est-ce qui est très chaud, juste à côté du gaz qui sort du brûleur ?' } },
    { id: 'energie', titre: 'D’où vient cette énergie ?',
      retenirTitre: 'Triangle du feu', retenir: <CarteTriangle/>,
      texte: <>Appelons <strong>système</strong> l’ensemble du propane et du dioxygène. La marmite et l’air autour forment le <strong>milieu extérieur</strong>. L’allumette fait d’abord monter un peu l’énergie du système. Ensuite, la combustion chauffe la marmite.</>,
      tache: { type: 'qcm', q: 'Que fait l’énergie du système, du début à la fin ?', ordreFixe: true, bonne: 0,
        options: ['Elle diminue, car le système en cède à la marmite', 'Elle augmente, car le système devient très chaud', 'Elle reste constante, car la flamme est bien régulière'],
        expl: 'Le système cède de l’énergie au milieu extérieur : son énergie diminue. La transformation est exothermique. Une transformation endothermique ferait l’inverse.',
        indice: 'L’eau de la marmite reçoit de l’énergie. Qui la perd ?' } },
    { id: 'ajuster', titre: 'Que devient le propane ?',
      retenirTitre: 'Transformation exothermique', retenir: <CarteEnergie/>,
      texte: <>Avec assez d’air, la combustion est <strong>complète</strong> : il se forme seulement du dioxyde de carbone CO₂ et de l’eau H₂O. Les atomes ne disparaissent pas, ils changent de partenaires. Ajustez les nombres de molécules pour 1 propane C₃H₈.{pas(co1, setCo1, [[1, 'O₂'], [2, 'CO₂'], [3, 'H₂O']])}</>,
      tache: { type: 'action', ok: ok1, consigne: ok1 ? `L’équation est ajustée : ${M.equation(PROPANE)}.` : manque(co1, 'CO2') } },
    { id: 'quantites', titre: 'Compter le CO₂',
      texte: <>L’équation de la combustion est : <strong>{M.equation(PROPANE)}</strong>. Elle se lit aussi en moles : 1{NB}mol de propane forme 3{NB}mol de CO₂. En une heure, le réchaud brûle <strong>4,0{NB}mol</strong> de propane.</>,
      tache: { type: 'num', q: 'Quantité de CO₂ formée en une heure', unite: 'mol', vrai: 12, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['1 mol de propane forme 3 mol de CO₂', '4,0 mol de propane forment 3 × 4,0 = 12 mol de CO₂'],
        pieges: [[4, 'C’est la quantité de propane. Chaque mole de propane forme plusieurs moles de CO₂.'], [16, 'Vous avez utilisé le nombre placé devant H₂O.'], [20, 'Vous avez utilisé le nombre placé devant O₂.'], [1.3333, 'Il faut multiplier par 3, pas diviser.'], [7, 'Les nombres de l’équation se multiplient, ils ne s’ajoutent pas.']],
        expl: 'Cela fait plus d’un demi-kilogramme de CO₂ rejeté dans l’air chaque heure.', indice: 'Regardez le nombre placé devant CO₂ dans l’équation. La quantité de propane est 4 fois plus grande que 1 mol.' } },
    { id: 'limitant', titre: 'Et si l’air vient à manquer ?',
      retenirTitre: 'Équation de combustion complète', retenir: <CarteEquation/>,
      texte: <>Un soir de tempête, quelqu’un bouche l’aération du refuge. Près du brûleur, il reste <strong>5 molécules de dioxygène pour 2 de propane</strong>. L’équation reste {M.equation(PROPANE)}.</>,
      tache: { type: 'qcm', q: 'Quel est le réactif limitant, celui qui manque en premier ?', ordreFixe: true, bonne: 1,
        options: ['Le propane, car il y en a le moins', 'Le dioxygène, car il en faudrait 10', 'Aucun des deux, car 5 correspond à l’équation'],
        expl: 'Il faut 5 O₂ pour chaque propane, donc 10 pour deux. Il n’y en a que 5 : le dioxygène est le réactif limitant, et un propane reste.',
        indice: 'Combien de molécules O₂ faut-il pour brûler 1 propane ? Et pour en brûler 2 ?' } },
    { id: 'incomplete', titre: 'Une combustion incomplète',
      texte: <>En réalité, quand le dioxygène manque, le propane brûle quand même, mais mal. La combustion est <strong>incomplète</strong> : il se forme du monoxyde de carbone CO et de l’eau. Ajustez l’équation pour 2 propane.{pas(co2, setCo2, [[1, 'O₂'], [2, 'CO'], [3, 'H₂O']])}</>,
      tache: { type: 'action', ok: ok2, consigne: ok2 ? `Ajustée : ${M.equation(PROPANE, M.INCOMPLETE, 'CO')}. Il a fallu 7 O₂ au lieu de 10.` : manque(co2, 'CO') } },
    { id: 'danger', titre: 'Le détecteur sonne',
      texte: <>La flamme est devenue <strong>jaune</strong>. Sur le mur, le détecteur de monoxyde de carbone sonne. Ce gaz est toxique : il provoque des maux de tête, des vertiges, puis le coma. Il peut tuer.</>,
      tache: { type: 'qcm', q: 'Pourquoi faut-il un détecteur ?', ordreFixe: true, bonne: 3,
        options: ['Le CO éteint la flamme du réchaud', 'Le CO sent le gaz, mais trop tard', 'Le CO reste caché derrière la marmite', 'Le CO est invisible et sans odeur'],
        expl: 'On ne peut ni le voir ni le sentir. Il faut aérer, éteindre l’appareil, sortir, puis appeler les secours : 112, 18 ou 15. Pour l’éviter : ne jamais boucher une aération, et faire entretenir les appareils chaque année.',
        indice: 'Comment pourrait-on remarquer ce gaz sans appareil ?' } },
    { id: 'familles', titre: 'Trois combustibles, trois familles',
      retenirTitre: 'Combustion complète ou incomplète', retenir: <CarteIncomplete/>,
      texte: <>D’autres molécules brûlent aussi. Un <strong>alcane</strong> n’a que des liaisons simples entre ses carbones. Un <strong>alcène</strong> a une double liaison C=C. Un <strong>alcool</strong> porte un groupe –OH, dit hydroxyle, sur sa chaîne de carbones.</>,
      tache: { type: 'qcm', q: 'À quelles familles appartiennent A, B et C ?', ordreFixe: true, bonne: 0,
        options: ['A est un alcane, B un alcène, C un alcool', 'A est un alcène, B un alcane, C un alcool', 'A est un alcool, B un alcène, C un alcane'],
        expl: 'A est le propane, B le propène, C l’éthanol. Avec 3 carbones, l’alcane a 8 hydrogènes et l’alcène 6 : la double liaison prend la place de 2 hydrogènes.',
        indice: 'Cherchez d’abord la molécule qui porte –OH, puis celle qui contient le signe =.' } },
    { id: 'chaleur', titre: 'L’énergie d’une soirée',
      retenirTitre: 'Alcane, alcène, alcool', retenir: <CarteFamilles/>,
      texte: <>Le <strong>pouvoir calorifique</strong> PC est l’énergie libérée par 1{NB}kg de combustible. Pour le propane, PC{NB}={NB}<strong>46{'\u202f'}000{NB}kJ/kg</strong>. L’énergie libérée par une masse m se calcule par :{F_E}Pour le repas du soir, le réchaud brûle <strong>m{NB}={NB}0,50{NB}kg</strong> de propane.</>,
      tache: { type: 'num', q: 'Énergie E libérée', unite: 'kJ', vrai: 23000, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['E = m × PC', 'E = 0,50 × 46 000 = 23 000 kJ'],
        pieges: [[92000, 'Il faut multiplier la masse par le pouvoir calorifique, pas diviser.'], [23, 'C’est la valeur en mégajoules : la réponse est demandée en kilojoules.'], [23000000, 'C’est la valeur en joules : la réponse est demandée en kilojoules.'], [46000, 'C’est l’énergie libérée par 1 kg. Ici, on n’en brûle que la moitié.']],
        expl: 'Environ la moitié sert vraiment à chauffer les marmites. Le reste chauffe l’air du refuge.', indice: '0,50 kg, c’est la moitié d’un kilogramme.' } },
    { id: 'comparer', titre: 'Remplacer le propane ?',
      texte: <>Le gardien envisage un réchaud à l’éthanol, appelé bioéthanol quand il vient de plantes. Son pouvoir calorifique vaut 27{'\u202f'}000{NB}kJ/kg. Réglez la masse d’éthanol pour libérer la même énergie qu’avec 0,50{NB}kg de propane.</>,
      tache: { type: 'action', ok: okM, consigne: okM ? `Il faut environ ${nbf(mE, 2)}${NB}kg d’éthanol au lieu de 0,50${NB}kg de propane : son pouvoir calorifique est plus petit, il y a plus à porter.` : 27000 * mE < 23000 ? 'L’énergie est encore trop petite : ajoutez de l’éthanol.' : 'L’énergie est maintenant trop grande : retirez de l’éthanol.' } },
    { id: 'origine', titre: 'Fossile ou agro-carburant',
      retenirTitre: 'Pouvoir calorifique', retenir: <CartePC/>,
      texte: <>Le propane vient du pétrole ou du gaz naturel : c’est un combustible <strong>fossile</strong>, comme l’essence et le gazole. Le bioéthanol est un <strong>agro-carburant</strong>. Les deux rejettent du CO₂, un gaz à effet de serre qui réchauffe le climat.</>,
      tache: { type: 'qcm', q: 'Pourquoi le CO₂ du bioéthanol compte-t-il moins ?', ordreFixe: true, bonne: 2,
        options: ['Ce CO₂ est plus léger que celui du propane', 'Ce CO₂ reste dans la marmite, mêlé à la vapeur d’eau', 'Ce CO₂ avait été pris dans l’air par la plante'],
        expl: 'La plante a pris ce carbone dans l’air en poussant ; il y retourne. Le bilan n’est pas nul pour autant : engrais, tracteurs et distillation rejettent aussi des gaz à effet de serre, et ces cultures occupent des terres.',
        indice: 'Suivez le trajet du CO₂ sur chaque moitié du dessin.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Le gardien sait maintenant choisir et surveiller son réchaud :
        <ul style={ULS}><li>combustible, dioxygène et énergie d’activation sont nécessaires{NB};</li><li>4,0{NB}mol de propane forment 12{NB}mol de CO₂{NB};</li><li>0,50{NB}kg de propane libère 23{'\u202f'}000{NB}kJ{NB};</li><li>sans assez d’air, il se forme du CO, un gaz mortel.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : quatre combustibles et une aération à régler.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-comb"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'refuge') return <SceneRefuge t={tg} etroit={etroit} vapeur={0.8}/>;
    if (idE === 'allumer') return boite(<SceneRefuge t={tg} etroit={etroit} flamme={allume ? 'bleue' : ''} allumette={all} onAllumette={poserAll} invite={all === DEPART}/>);
    if (idE === 'entretien') return boite(<SceneRefuge t={tg} etroit={etroit} vapeur={0.8}/>);
    if (idE === 'energie') return boite(<SceneProfil t={tg} etroit={etroit} revele={reussi}/>);
    if (idE === 'ajuster') return boite(<SceneEquation coefs={co1} etroit={etroit}/>);
    if (idE === 'quantites') return boite(<SceneEquation coefs={[1, 5, 3, 4]} etroit={etroit}/>);
    if (idE === 'limitant') return boite(<SceneMelange revele={reussi} etroit={etroit}/>);
    if (idE === 'incomplete') return boite(<SceneEquation coefs={co2} carbone="CO" etroit={etroit}/>);
    if (idE === 'danger') return boite(<SceneRefuge t={tg} etroit={etroit} flamme="jaune" vapeur={0.5} montreAir ouv={0.05} alarme/>);
    if (idE === 'familles') return boite(<SceneFamilles etroit={etroit}/>);
    if (idE === 'chaleur') return boite(<SceneRefuge t={tg} etroit={etroit} vapeur={1} montreAir ouv={1} alarme={false}/>);
    if (idE === 'comparer') return boite(<SceneComparer m={mE} onM={setME} etroit={etroit} invite={mE === 0.3}/>);
    if (idE === 'origine') return boite(<SceneOrigine t={tg} etroit={etroit}/>);
    return <SceneRefuge t={tg} etroit={etroit} vapeur={1} montreAir ouv={1} alarme={false}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [combu, setCombu] = useState('propane'), [mX, setMX] = useState(20), [air, setAir] = useState(1.3), [feu, setFeu] = useState(0), [touche, setTouche] = useState(false);
  const DUREE = 7, tx = useHorloge(enExplore, `feu${feu}`, DUREE), u = feu ? Math.min(1, tx / DUREE) : 0, S = CB[combu], F = M.foyer(S, mX, air), fini = feu > 0 && u >= 1, brule = feu > 0 && u < 1;
  const allumer = () => { setFeu(n => n + 1); setTouche(true); };
  const changer = f => v => { f(v); setFeu(0); setTouche(true); };
  const tempX = Math.min(100, M.T0 + (1000 * F.E * M.RENDEMENT / (M.EAU * 1000 * 4.18)) * u);
  const messageX = !feu ? 'Réglez l’aération et la masse de combustible, puis allumez le réchaud.'
    : F.part < 1 ? `Combustion incomplète : il se forme du CO, toxique, et ${nbf(F.imbrule, 0)}${NB}g de combustible ne brûlent pas.`
      : !F.complete ? 'Combustion incomplète : une partie du carbone donne du CO, toxique. Ouvrez l’aération.'
        : F.bout ? 'Combustion complète, flamme bleue : l’eau bout.' : 'Combustion complète, flamme bleue. L’eau ne bout pas : il faudrait plus de combustible.';
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const exploration = (
    <div className="cb-ex">
      <div className="cb-col">
        <div><SceneRefuge t={tx} etroit={etroit} flamme={brule ? (F.complete ? 'bleue' : 'jaune') : ''} montreAir ouv={ouvDe(air)} onOuv={v => { setAir(Math.round(100 * airDe(v)) / 100); setFeu(0); setTouche(true); }} alarme={feu > 0 && u > 0.12 && F.CO > 0} temp={tempX} vapeur={brule ? borneV(tempX) : 0} reservoir={S.nom} invite={!touche} onAllumer={allumer} actif={!fini}/></div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 45, color: feu && F.CO > 0 ? ROUGE : KIT.txt }}>{messageX}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('énergie', `${nbf(F.E * u, 0)}${NB}kJ`, ORANGE)}{puce('CO₂ formé', `${nbf(F.gCO2 * u, 0)}${NB}g`)}{puce('CO formé', `${nbf(F.gCO * u, 0)}${NB}g`, F.gCO * u > 0.5 ? ROUGE : undefined)}</div>
        <button type="button" onClick={feu ? () => setFeu(0) : allumer} style={{ ...styleBouton(true, ORANGE), justifySelf: 'center' }}>{feu ? (fini ? <><Pic n="refresh"/>Recommencer</> : 'Éteindre') : 'Allumer le réchaud'}</button>
      </div>
      <div className="cb-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <label style={{ ...lbl, fontWeight: 700 }}>Combustible<select value={combu} onChange={ev => changer(setCombu)(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{['propane', 'butane', 'methane', 'ethanol'].map(k => <option key={k} value={k}>{CB[k].nom} ({CB[k].famille}), {nbf(CB[k].pc)}{NB}kJ/kg</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Masse à brûler : {mX}{NB}g<input type="range" min={5} max={60} step={1} value={mX} aria-label="Masse de combustible" aria-valuetext={`${mX} grammes`} onChange={ev => changer(setMX)(Number(ev.target.value))} style={{ width: '100%', minHeight: 34 }}/></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Dioxygène disponible : {Math.round(air * 100)}{NB}% du besoin<input type="range" min={40} max={130} step={1} value={Math.round(air * 100)} aria-label="Dioxygène disponible" aria-valuetext={`${Math.round(air * 100)} % du besoin`} onChange={ev => changer(setAir)(Number(ev.target.value) / 100)} style={{ width: '100%', minHeight: 34 }}/></label>
          <div style={{ ...lbl, fontSize: 14 }}>Combustion complète : <strong>{M.equation(S)}</strong></div>
        </div>
        <div><CourbeAir c={S} m={mX} air={air} etroit={etroit}/></div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('equation');
  const vierge = d => (d.genre === 'equation' ? [M.coefficients(CB[d.id])[0], 1, 1, 1] : d.genre === 'limitant' ? { lim: '', n: '' } : '');
  const nouveauDefi = g => setDefi(o => { const d = M.tirageDefi(g, o && o.d); return { d, rep: vierge(d), verifie: false, ok: false, msg: '' }; });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, cD = d && CB[d.id], gagne = !!defi && defi.verifie && defi.ok, td = useHorloge(enDefi, d ? d.genre : '', 1.2);
  const repondre = v => setDefi(o => ({ ...o, rep: typeof v === 'function' ? v(o.rep) : v, verifie: false }));
  const complet = d && (d.genre === 'equation' || (d.genre === 'energie' ? defi.rep !== '' : defi.rep.lim !== '' && defi.rep.n !== ''));
  const verifier = () => {
    let ok = false, msg = '';
    const refuse = m => setDefi(o => ({ ...o, verifie: true, ok: false, msg: m }));
    if (d.genre === 'equation') {
      ok = M.equilibree(cD, defi.rep); const n = M.compte(cD, defi.rep), faux = ['C', 'H', 'O'].find(e => n[e][0] !== n[e][1]);
      msg = ok ? 'Juste : chaque sorte d’atome est conservée.' : `Il y a ${n[faux][0]} atome${n[faux][0] > 1 ? 's' : ''} ${faux} avant et ${n[faux][1]} après.`;
    } else if (d.genre === 'energie') {
      const x = lireNombre(defi.rep), v = d.vrai, pr = y => Math.abs(x - y) <= 0.04 * y;
      if (!Number.isFinite(x) || x <= 0) { refuse(`Écrivez un nombre positif, en ${d.sens === 'E' ? 'kilojoules' : 'kilogrammes'}.`); return; }
      ok = pr(v); const inv = d.sens === 'E' ? cD.pc / d.kg : cD.pc / d.E, prod = d.E * cD.pc;
      msg = ok ? 'Juste.' : pr(v / 1000) || pr(v * 1000) ? 'Les chiffres sont bons, mais l’unité ne correspond pas.' : pr(inv) || pr(prod) ? (d.sens === 'E' ? 'Il faut multiplier la masse par le pouvoir calorifique.' : 'Il faut diviser l’énergie par le pouvoir calorifique.') : d.sens === 'E' ? 'Partez de l’énergie libérée par 1 kg, puis tenez compte de la masse.' : 'Combien de fois l’énergie d’un kilogramme est-elle contenue dans l’énergie voulue ?';
    } else {
      const x = lireNombre(defi.rep.n), okL = defi.rep.lim === d.limitant;
      if (!defi.rep.lim) { refuse('Choisissez d’abord le réactif limitant.'); return; }
      if (!Number.isFinite(x) || x < 0) { refuse('Écrivez la quantité de CO₂ formée, en moles.'); return; }
      const okN = Math.abs(x - d.vrai) <= 0.03 * d.vrai, tout = d.n * M.atomes(cD).C; ok = okL && okN;
      msg = ok ? 'Juste.' : !okL ? `Pour brûler ${d.n} mol ${cD.du}, il faudrait ${nbf(d.n * M.besoinO2(cD), 0)} mol de dioxygène. Comparez avec les ${d.o} mol présentes.` : Math.abs(x - tout) < 0.01 ? 'Le réactif limitant est bon, mais tout le combustible n’a pas brûlé.' : 'Le réactif limitant est bon. Reprenez la quantité de CO₂ à partir de lui, avec l’équation.';
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) ({ equation: noterQ, energie: noterE, limitant: noterL })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['equation', 'Équation'], ['energie', 'Énergie'], ['limitant', 'Réactif limitant']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ equation: 'ajuster une équation', energie: d.sens === 'E' ? 'l’énergie libérée' : 'la masse à brûler', limitant: 'le réactif limitant' }[d.genre]}</div>
    {d.genre === 'equation' && <><div style={lbl}>Ajustez l’équation de la combustion complète {deLe(cD)} <strong>{cD.brute}</strong> ({cD.semi}, un {cD.famille}). Le nombre placé devant {cD.brute} est donné : {defi.rep[0]}.</div>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{[[1, 'O₂'], [2, 'CO₂'], [3, 'H₂O']].map(([i, nom]) => <div key={i} style={LIGNE}><strong style={{ width: 46 }}>{nom}</strong><Pas nom={nom} v={defi.rep[i]} min={1} max={14} set={v => repondre(o => o.map((x, k) => (k === i ? v : x)))}/></div>)}</div></>}
    {d.genre === 'energie' && <><div style={lbl}>{d.sens === 'E' ? <>{d.txt} <strong>{nbf(d.kg, 1)}{NB}kg</strong> {cD.du}.</> : <>{d.txt} {deLe(cD)}. On veut libérer <strong>{nbf(d.E)}{NB}kJ</strong>.</>} Donnée : PC = <strong>{nbf(cD.pc)}{NB}kJ/kg</strong>.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{d.sens === 'E' ? 'Énergie libérée' : `Masse ${cD.du}`}<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.rep} onChange={ev => repondre(ev.target.value)} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.sens === 'E' ? 'kJ' : 'kg'}</span></label></>}
    {d.genre === 'limitant' && <><div style={lbl}>On mélange <strong>{d.n}{NB}mol</strong> {cD.du} et <strong>{d.o}{NB}mol</strong> de dioxygène. La combustion est complète : {M.equation(cD)}.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Réactif limitant<select value={defi.rep.lim} onChange={ev => { const v = ev.target.value; repondre(o => ({ ...o, lim: v })); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">choisir…</option><option value="combustible">{cD.le}</option><option value="O2">le dioxygène</option></select></label>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Quantité de CO₂ formée<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.rep.n} onChange={ev => { const v = ev.target.value; repondre(o => ({ ...o, n: v })); }} inputMode="decimal" aria-label="Quantité de CO₂, en moles" style={{ ...champ, width: 110 }}/>mol</span></label></>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ equation: 'Procédez dans l’ordre : le carbone avec CO₂, l’hydrogène avec H₂O, et l’oxygène en dernier avec O₂. Le dessin compte les atomes.', energie: d.sens === 'E' ? <>L’énergie libérée vaut {F_E} avec m en kilogrammes.</> : <>La masse à brûler vaut <Formule><mi>m</mi><mo>=</mo><mfrac><mi>E</mi><mi>PC</mi></mfrac></Formule> avec E en kilojoules.</>, limitant: `L’équation donne le nombre de moles de O₂ nécessaires pour 1 mol ${cD.du}. Multipliez par ${d.n}, puis comparez à ce qui est présent.` }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'equation' && <div>{M.equation(cD)}</div>}
      {d.genre === 'energie' && <div>{indicesProfond(d.sens === 'E' ? `E = m × PC = ${nbf(d.kg, 1)} × ${nbf(cD.pc)} = ${nbf(d.E)} kJ.` : `m = frac(E|PC) = frac(${nbf(d.E)}|${nbf(cD.pc)}) = ${nbf(d.kg, 1)} kg.`)}</div>}
      {d.genre === 'limitant' && <div>Il faudrait {nbf(d.n * M.besoinO2(cD), 0)}{NB}mol de O₂ pour brûler {d.n}{NB}mol {cD.du} ; il y en a {d.o}. Le réactif limitant est {d.limitant === 'O2' ? 'le dioxygène' : cD.le}. Il brûle {nbf(M.melange(cD, d.n, d.o).brule, 0)}{NB}mol {cD.du}, et il se forme {nbf(d.vrai, 0)}{NB}mol de CO₂.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'equation') return <SceneEquation id={d.id} coefs={defi.rep} etroit={etroit}/>;
    if (d.genre === 'limitant') return <SceneMelange id={d.id} n={d.n} o={d.o} revele={gagne} etroit={etroit}/>;
    return <SceneRefuge t={td} etroit={etroit} reservoir={cD.nom} vapeur={0.8}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Le refuge des Cimes</strong> est inventé, ainsi que les quantités brûlées (4,0{NB}mol par heure, 0,50{NB}kg par soirée).</li>
      <li><strong>Molécules</strong> : dessinées à plat, en boules. Leur forme réelle est dans l’espace.</li>
      <li><strong>Pouvoirs calorifiques</strong> : valeurs arrondies, quand l’eau formée part en vapeur (pouvoir calorifique inférieur). Méthane 50,0 ; propane 46,4 ; butane 45,7 ; éthanol 27,0{NB}MJ/kg (encyclopédie Citizendium). 1{NB}MJ = 1000{NB}kJ.</li>
      <li><strong>Combustion incomplète</strong> : en réalité, il se forme un mélange de CO, de CO₂, d’eau et parfois de suie (carbone solide), qui rend la flamme jaune. L’équation du parcours est le cas où tout le carbone donne du CO. L’exploration ne calcule pas la suie.</li>
      <li><strong>Exploration</strong> : la moitié de l’énergie chauffe 2,0{NB}L d’eau prise à 10{NB}°C ; le reste est perdu. La durée du feu est très raccourcie. Le dessin garde la même bouteille pour les quatre combustibles ; en réalité, l’éthanol est un liquide versé dans un réservoir, et le méthane arrive par le réseau de gaz de ville. « Dioxygène disponible » compare ce qui arrive au brûleur à ce que demande l’équation.</li>
      <li><strong>Air</strong> : une pièce fermée ne manque pas de dioxygène d’un coup. Un brûleur mal réglé ou encrassé peut aussi produire du CO dans une pièce aérée.</li>
      <li><strong>Réchauds</strong> : ne jamais utiliser à l’intérieur un appareil prévu pour l’extérieur, ni s’en servir pour chauffer une pièce.</li>
      <li><strong>Bioéthanol</strong> : en France, il est fait surtout à partir de blé, de maïs et de betterave (FranceAgriMer, 2026).</li>
      <li><strong>Sécurité</strong> : ministère de la Santé (monoxyde de carbone), INRS (triangle du feu).</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc_(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .cb-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .cb-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .cb-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .cb-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .cb-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .cb-ex > *, .cb-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Combustions : équation, CO₂ émis et énergie libérée</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment chauffer la soupe d’un refuge de montagne sans gaspiller, ni s’intoxiquer ?</div>
      {!enExplore && <div className="cb-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ equation: suiviQ, energie: suiviE, limitant: suiviL }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc_('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Quelle est la plus petite masse de propane qui fait bouillir l’eau ? Et avec l’éthanol ?</li>
            <li>Fermez peu à peu l’aération : à partir de quand le CO apparaît-il ?</li>
            <li>Fermez-la encore : pourquoi l’énergie libérée diminue-t-elle ?</li>
            <li>À masse égale, quel combustible rejette le moins de CO₂ ? Et à énergie égale ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Il faut un combustible, un comburant (le dioxygène) et une énergie d’activation.</li><li>Une combustion est exothermique : l’énergie du système diminue.</li><li>Combustion complète : CO₂ et H₂O. Pas assez de dioxygène : CO, un gaz toxique.</li><li>L’énergie libérée se calcule par :{F_E}</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
const borneV = T => Math.min(1, Math.max(0, (T - 40) / 50));
