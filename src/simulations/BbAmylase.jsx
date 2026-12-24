import { cloneElement, useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, VoirCorrection } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, StyleAnim } from "./exploAnim";
import * as M from "./bbAmylaseModele";
import { VERT, ORANGE, BLEU, VIOLET } from "./Sti2dPileCommun";
import { ScenePaillasse, SceneIode, SceneFehling, SceneMolecules, SceneProduits, SceneEnzyme, SceneTrajet, SceneEnquete, Courbe, RangeeEnzymes, SchemaBbAmylase, DUREE_MOL, CarteIode, CarteHydrolyse, CarteDenaturation, CarteOptimum } from "./BbAmylaseScenes";

// ====================================================
// SIM 503 — « La digestion de l’amidon par l’amylase » (première STL, biochimie-biologie, « Nutrition »).
//  Capacités, modèle et sources des nombres : en-tête de bbAmylaseModele.js.
//  Niveau en préparation (src/niveauxBrouillon.js) : visible de l’administrateur seul tant qu’un professeur de biotechnologies n’a pas relu.
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 503, CLE = 'bb-amylase-p1';
declarerDefis(SIM_ID, [['cause', 'Le TP raté'], ['plaque', 'Prévoir la plaque']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const choixStyle = { display: 'block', width: '100%', minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, marginTop: 3 };
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.ba-ps) { max-height: 48vh; } [data-scene-haut] .ba-ps svg { max-height: 44vh; } }';
const DUREE_ESSAI = 7;                                        // secondes à l’écran pour un essai entier
const RIEN = Array(6).fill(null), calme = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const EXPL_CAUSE = {
  oubli: 'Il n’y a aucune protéine dans le tube : l’enzyme avait été oubliée.',
  bouillie: 'Une protéine est présente, à la bonne température et au bon pH, mais elle ne digère plus : elle est dénaturée.',
  acide: 'Le pH est très bas. Même l’amylase neuve y perd son activité.',
  froid: 'Une fois le tube à 37 °C, l’amidon disparaît : l’enzyme était intacte, seulement ralentie.',
};
const GENRES = { vite: 'l’amidon disparaît avant la fin', lent: 'l’amidon n’est coupé qu’en partie', rien: 'presque rien ne se passe' };
const explPlaque = c => (c.enzyme === 'absente' ? 'Sans enzyme, l’amidon n’est pas digéré.' : c.enzyme === 'bouillie' ? 'L’enzyme bouillie est dénaturée.' : c.pH < 4 ? 'À ce pH, l’amylase perd son activité.' : c.T >= 70 ? 'À cette température, l’enzyme est dénaturée en quelques instants.' : c.T <= 5 ? 'À cette température, l’enzyme est presque arrêtée.' : c.T < 30 ? 'L’enzyme est intacte mais plus lente qu’à 37 °C.' : 'Température et pH conviennent : l’enzyme digère vite.');

// Lecture d’un essai : t en minutes de tube, et numéro du godet qui vient de recevoir une goutte
function useEssai(duree) {
  const L = useLecture(DUREE_ESSAI, false), t = L.t / DUREE_ESSAI * duree;
  const lancer = () => { if (calme()) { L.setT(DUREE_ESSAI); L.setTouche(true); } else L.demarrer(); };
  const rang = Math.floor(t / duree * 5 + 1e-6);
  return { t, fini: L.fin, joue: L.joue, lancer, remettre: L.reset, finir: () => L.setT(DUREE_ESSAI), rang, goutte: L.joue && t / duree * 5 - rang < 0.45 ? rang : -1 };
}

export function SimulationAmylase() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bouton = (k, f, n, off) => <button key={k} type="button" onClick={f} disabled={off} style={{ ...styleBouton(true, BLEU), minHeight: 44, opacity: off ? 0.5 : 1 }}>{n}</button>;
  const rangee = x => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{x}</div>;
  const choix = (nom, v, set, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom}<select value={v} onChange={ev => set(ev.target.value)} style={choixStyle}>{options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>;
  const godets = (cond, essai, duree = 10) => M.plaque(duree, cond).map((p, i) => (essai === true || i <= essai.rang ? p.X : null));

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [iode, setIode] = useState(false), [fehling, setFehling] = useState(false), [cinLance, setCinLance] = useState(false);
  const [froid, setFroid] = useState(0), [bouil, setBouil] = useState(false);        // froid : 0 rien, 1 dans la glace, 2 remis à 37 °C
  const cin = useEssai(10), eF = useEssai(10), eB = useEssai(10), mol = useLecture(DUREE_MOL, false);
  const [tG, setTG] = useState(20), [pG, setPG] = useState(9);
  const idx = Math.min(guide.etape, 14), faite = i => !!(guide.reussies && guide.reussies[i]);
  const optT = M.optimum(M.courbeT(10));
  const ETAPES = [
    { id: 'iode', titre: 'Repérer l’amidon',
      texte: <>Le pain, le riz et les pâtes sont riches en <strong>amidon</strong>. On en a cuit un peu dans l’eau : c’est de l’<strong>empois d’amidon</strong>. On en dépose une goutte sur de l’eau iodée.{rangee([bouton('i', () => setIode(true), 'Déposer la goutte')])}</>,
      tache: { type: 'action', ok: iode, consigne: iode ? 'Le mélange devient bleu-noir : l’eau iodée révèle l’amidon.' : 'Déposez la goutte d’empois.' } },
    { id: 'cinetique', titre: 'Ajouter l’enzyme de la salive',
      texte: <>L’<strong>amylase</strong> est une enzyme de la salive. On l’ajoute au tube, à 37{NB}°C, la température du corps. Toutes les 2{NB}minutes, on teste une goutte à l’eau iodée.{rangee([bouton('l', () => { setCinLance(true); cin.lancer(); }, cinLance && cin.fini ? 'Recommencer' : 'Ajouter l’amylase', cin.joue)])}</>,
      tache: { type: 'action', ok: cinLance && cin.fini, consigne: cinLance && cin.fini ? 'La couleur passe du bleu-noir au brun-rouge, puis au jaune.' : 'Ajoutez l’amylase et suivez la plaque.' } },
    { id: 'interpreter', titre: 'Lire la plaque',
      texte: <>Le dernier godet, à 10{NB}min, est jaune comme l’eau iodée seule.</>,
      tache: { type: 'qcm', q: 'Que peut-on en conclure ?', ordreFixe: true, bonne: 2, options: ['l’eau iodée ne marche plus à 37 °C', 'l’amylase a teint le tube en jaune', 'il n’y a plus assez d’amidon à révéler'],
        expl: 'L’eau iodée garde sa couleur jaune quand elle ne rencontre plus d’amidon.', indice: 'Revoyez ce que donnait l’eau iodée seule.' } },
    { id: 'temoin', titre: 'Et si l’amidon disparaissait tout seul ?',
      texte: <>Un camarade doute que l’amylase y soit pour quelque chose. Il faut un <strong>tube témoin</strong>.</>,
      tache: { type: 'qcm', q: 'Quel tube B lui répondra ?', ordreFixe: true, bonne: 0, options: ['de l’empois et de l’eau, à 37 °C', 'de l’empois et de l’amylase, dans la glace', 'de l’amylase sans empois, à 37 °C'],
        expl: 'L’eau remplace l’amylase, à volume égal : c’est la seule différence entre A et B. Le tube B reste bleu-noir, donc c’est bien elle qui agit.', indice: 'Le témoin ne diffère du tube A que par ce que l’on veut tester.' } },
    { id: 'fehling', titre: 'Qu’est devenu l’amidon ?',
      retenirTitre: 'Suivre l’amidon', retenir: <CarteIode/>,
      texte: <>La <strong>liqueur de Fehling</strong>, bleue, donne à chaud un dépôt rouge brique avec certains petits sucres, dits réducteurs. L’amidon, lui, ne la fait pas changer.{rangee([bouton('f', () => setFehling(true), 'Chauffer les deux tubes')])}</>,
      tache: { type: 'action', ok: fehling, consigne: fehling ? 'Un dépôt rouge brique avec l’amylase : des sucres réducteurs sont apparus.' : 'Chauffez les tubes.' } },
    { id: 'coupure', titre: 'À l’échelle des molécules',
      texte: <>L’amidon est un <strong>polymère</strong> : de longues chaînes de <strong>glucoses</strong> reliés par des liaisons osidiques. Regardez l’amylase travailler.{rangee([bouton('m', () => (calme() ? mol.setT(DUREE_MOL) : mol.demarrer()), mol.fin ? 'Revoir' : 'Lancer l’animation', mol.joue)])}</>,
      tache: { type: 'qcm', q: 'À chaque liaison coupée :', ordreFixe: true, bonne: 1, options: ['un glucose est détruit', 'une molécule d’eau est consommée', 'une molécule d’amylase est consommée'],
        expl: 'Une coupure qui consomme une molécule d’eau est une hydrolyse. L’amylase, elle, ressort intacte et recommence.', indice: 'Suivez les deux compteurs, en bas du schéma.' } },
    { id: 'produits', titre: 'Les morceaux obtenus',
      texte: <><strong>Pour aller plus loin.</strong> L’amylase coupe les liaisons α(1→4) à l’intérieur des chaînes. Elle ne coupe pas les liaisons α(1→6), celles des ramifications.</>,
      tache: { type: 'qcm', q: 'Que trouve-t-on à la fin dans le tube ?', ordreFixe: true, bonne: 2, options: ['uniquement du glucose', 'des chaînes d’amidon aussi longues qu’au départ', 'du maltose et d’autres petits fragments'],
        expl: 'Du maltose (2 glucoses), du maltotriose (3 glucoses), un peu de glucose et de petits fragments ramifiés, les dextrines limites. D’autres enzymes de l’intestin finiront le travail jusqu’au glucose.', indice: 'Comptez les glucoses de chaque morceau sur le schéma.' } },
    { id: 'froid', titre: 'Dans la glace',
      retenirTitre: 'Digérer, c’est couper', retenir: <CarteHydrolyse/>,
      texte: <>On recommence avec un nouveau tube, plongé dans la glace. Puis on remet <strong>le même tube</strong> à 37{NB}°C.{rangee([bouton('g', () => { setFroid(1); eF.lancer(); }, '10 min dans la glace', eF.joue), bouton('c', () => { setFroid(2); eF.lancer(); }, 'puis 10 min à 37 °C', eF.joue || froid < 1)])}</>,
      tache: { type: 'action', ok: froid === 2 && eF.fini, consigne: froid === 2 && eF.fini ? 'Dans la glace, l’enzyme est très ralentie. Réchauffée, elle repart : elle n’est pas abîmée.' : 'Faites les deux essais, dans l’ordre.' } },
    { id: 'bouillie', titre: 'Après l’eau bouillante',
      texte: <>Cette fois, on fait <strong>bouillir l’amylase</strong> 5{NB}min, on la laisse refroidir, puis on l’ajoute à l’empois à 37{NB}°C.{rangee([bouton('b', () => { setBouil(true); eB.lancer(); }, 'Ajouter l’amylase bouillie', eB.joue)])}</>,
      tache: { type: 'action', ok: bouil && eB.fini, consigne: bouil && eB.fini ? 'Rien ne se passe, même à 37 °C : l’enzyme ne retrouve pas son activité.' : 'Lancez l’essai.' } },
    { id: 'denaturation', titre: 'Ce que la chaleur a fait à l’enzyme',
      texte: <>Une enzyme est une <strong>protéine</strong> : une chaîne d’acides aminés repliée. Des <strong>liaisons faibles</strong> tiennent ce repli. Il forme un creux, le <strong>site actif</strong>, où l’amidon, son <strong>substrat</strong>, se place.</>,
      tache: { type: 'qcm', q: 'Qu’a fait l’ébullition à l’enzyme ?', ordreFixe: true, bonne: 0, options: ['elle a déplié sa chaîne', 'elle a coupé sa chaîne en morceaux', 'elle l’a seulement ralentie'],
        expl: 'Les liaisons faibles sont rompues, la chaîne se déplie et le site actif disparaît : l’enzyme est dénaturée. La chaîne reste entière.', indice: 'Comparez les deux dessins, bille par bille.' } },
    { id: 'optimum', titre: 'La température optimale',
      retenirTitre: 'Froid ou trop chaud', retenir: <CarteDenaturation/>,
      texte: <>On refait l’essai de 10{NB}min à toutes les températures. L’activité monte, puis s’effondre. Faites glisser le point orange jusqu’au sommet.</>,
      tache: { type: 'action', ok: Math.abs(tG - optT) <= 2, consigne: Math.abs(tG - optT) <= 2 ? `Vers ${optT} °C dans ce modèle : c’est la température optimale de cet essai. En TP, on trouve souvent moins, vers 40 °C : elle dépend de la durée et des conditions.` : 'Cherchez la température où l’activité est la plus grande.' } },
    { id: 'duree', titre: 'Pour aller plus loin : le sommet se déplace',
      texte: <>Dans ce modèle, pour un essai de 60{NB}min au lieu de 10, le sommet passe d’environ {optT}{NB}°C à {M.optimum(M.courbeT(60))}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Pourquoi le sommet recule-t-il ?', ordreFixe: true, bonne: 1, options: ['l’amidon devient plus difficile à couper', 'l’enzyme se dénature peu à peu', 'l’eau du tube s’évapore'],
        expl: 'À chaud, l’enzyme travaille vite mais s’abîme. Plus l’essai dure, plus cette perte compte. On travaille souvent à 37 °C, la température du corps : l’enzyme y est moins rapide, mais elle reste active des heures.', indice: 'Que se passe-t-il pour une enzyme laissée longtemps au chaud ?' } },
    { id: 'ph', titre: 'L’effet du pH',
      texte: <>À 37{NB}°C, on change maintenant le pH. L’activité est la plus grande vers <strong>pH{NB}6,8</strong>, le <strong>pH optimal</strong>, proche de celui de la salive. Faites glisser le point.</>,
      tache: { type: 'qcm', q: 'Quelle est l’activité de l’amylase à pH 3 ?', ordreFixe: true, bonne: 0, options: ['presque nulle', 'environ la moitié du maximum', 'proche du maximum'],
        expl: 'Un pH trop éloigné de l’optimum change les charges de l’enzyme ; à un pH aussi acide, elle finit par se dénaturer : son pH limite est dépassé.', indice: 'Amenez le point sur pH 3 et lisez l’activité.' } },
    { id: 'trajet', titre: 'De la bouche à l’intestin',
      retenirTitre: 'Température et pH optimaux', retenir: <CarteOptimum/>,
      texte: <>Une bouchée de pain est mâchée, avalée, puis mélangée au suc gastrique très acide de l’estomac. Dans l’intestin grêle, le pancréas apporte sa propre amylase.</>,
      tache: { type: 'qcm', q: 'Que devient la digestion de l’amidon ?', ordreFixe: true, bonne: 2, options: ['elle garde la même vitesse dans l’estomac', 'elle ne commence que dans l’intestin grêle', 'elle s’arrête dans l’estomac puis reprend'],
        expl: 'L’acidité de l’estomac arrête peu à peu l’amylase salivaire, à mesure que le suc gastrique pénètre la bouchée. L’amylase du pancréas prend le relais dans l’intestin grêle.', indice: 'Comparez le pH de chaque organe avec le pH optimal, 6,8.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>l’amylase hydrolyse l’amidon en petits sucres : une simplification moléculaire{NB};</li><li>le froid la ralentit, une forte chaleur la dénature{NB};</li><li>elle agit surtout à un pH proche de 7, celui de la bouche{NB}; dans l’intestin grêle, l’amylase du pancréas prend le relais.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : réglez vous-même la température, le pH et la durée.</div></>,
      tache: null },
  ];
  const idE = ETAPES[idx].id;
  const sceneGuide = () => {
    const boite = x => <div className="ba-ps"><style>{STYLE_ETROIT}</style>{cloneElement(x, { marge: etroit ? 50 : 0 })}</div>;
    const tube = X => [{ X }];
    if (idE === 'iode') return boite(<SceneIode fait={iode || faite(0)}/>);
    if (idE === 'cinetique') { const vu = cinLance || !faite(1); return boite(<ScenePaillasse t={vu ? cin.t : 10} goutte={cinLance ? cin.goutte : -1} tubes={tube(vu ? M.travail(cin.t) : 10)} lignes={[{ X: cinLance ? godets({}, cin) : vu ? RIEN : godets({}, true) }]}/>); }
    if (idE === 'interpreter') return boite(<ScenePaillasse t={10} tubes={tube(10)} lignes={[{ X: godets({}, true) }]}/>);
    if (idE === 'temoin') return boite(<ScenePaillasse t={10} tubes={[{ nom: 'A', X: 10 }, ...(faite(3) ? [{ nom: 'B', X: 0 }] : [])]} lignes={[{ nom: 'A', X: godets({}, true) }, { nom: 'B', X: faite(3) ? godets({ enzyme: 'absente' }, true) : RIEN }]}/>);
    if (idE === 'fehling') return boite(<SceneFehling fait={fehling || faite(4)}/>);
    if (idE === 'coupure') return boite(<SceneMolecules t={mol.t}/>);
    if (idE === 'produits') return boite(faite(6) ? <SceneProduits/> : <SceneMolecules t={DUREE_MOL}/>);
    if (idE === 'froid') {
      const X1 = M.travail(10, { T: 0 }), fr = froid === 0 && faite(7) ? 2 : froid, fini2 = froid === 0 && faite(7);
      const l1 = fr === 1 ? godets({ T: 0 }, eF) : fr === 2 ? godets({ T: 0 }, true) : RIEN, l2 = fr === 2 ? M.instants(10).map((t, i) => (fini2 || i <= eF.rang ? X1 + M.travail(t) : null)) : RIEN;
      return boite(<ScenePaillasse temp={fr === 2 ? 37 : 0} t={fini2 ? 10 : eF.t} tubes={tube(fr === 2 ? X1 + M.travail(fini2 ? 10 : eF.t) : M.travail(fr ? eF.t : 0, { T: 0 }))} lignes={[{ nom: '0 °C', X: l1 }, { nom: '37 °C', X: l2 }]}/>);
    }
    if (idE === 'bouillie') return boite(<ScenePaillasse t={!bouil && faite(8) ? 10 : eB.t} goutte={bouil ? eB.goutte : -1} tubes={tube(0)} lignes={[{ X: !bouil && faite(8) ? godets({ enzyme: 'bouillie' }, true) : bouil ? godets({ enzyme: 'bouillie' }, eB) : RIEN }]}/>);
    if (idE === 'denaturation') return boite(<SceneEnzyme/>);
    if (idE === 'optimum') return boite(<Courbe courbes={[{ pts: M.courbeT(10), c: BLEU }]} val={tG} onVal={setTG} touche={tG !== 20} note={`essais de 10${NB}min`}/>);
    if (idE === 'duree') return boite(<Courbe courbes={[{ pts: M.courbeT(10), c: BLEU, nom: `essai de 10${NB}min` }, { pts: M.courbeT(60), c: VIOLET, nom: `essai de 60${NB}min`, tirets: '9 5' }]} reperes={[{ x: 37, nom: `37${NB}°C`, a: 'end' }]}/>);
    if (idE === 'ph') return boite(<Courbe genre="pH" courbes={[{ pts: M.courbePH(10), c: BLEU }]} val={pG} onVal={setPG} touche={pG !== 9} note={`37${NB}°C, 10${NB}min`}/>);
    if (idE === 'trajet') return boite(<SceneTrajet montre={3}/>);
    return boite(<SceneProduits/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [T, setT] = useState(37), [pH, setPH] = useState('6.8'), [enzyme, setEnzyme] = useState('active'), [duree, setDuree] = useState('10'), [vue, setVue] = useState('T'), [touche, setTouche] = useState(false), [rejoue, setRejoue] = useState(false);
  const eX = useEssai(+duree), cond = { T, pH: +pH, enzyme }, enCours = rejoue && !eX.fini, tx = enCours ? eX.t : +duree;
  const regler = f => v => { f(v); setTouche(true); setRejoue(false); eX.remettre(); };
  const Xf = M.travail(tx, cond), fa = M.fractionActive(tx, cond);
  const message = enzyme !== 'active' ? (enzyme === 'bouillie' ? 'Enzyme dénaturée avant l’essai : aucune température ne la réveille.' : 'Sans enzyme, l’amidon reste intact.')
    : fa < 0.5 ? (M.pertesPH(+pH, T) > M.pertesT(T) ? 'Milieu trop acide : l’enzyme est inactivée pendant l’essai.' : 'Trop chaud : l’enzyme se dénature pendant l’essai.')
      : M.digere(Xf) ? 'Tout l’amidon est digéré.' : T < 30 ? (M.effetPH(+pH) < 0.5 ? 'Enzyme ralentie par le froid et peu active à ce pH.' : 'Enzyme intacte, mais ralentie par le froid.') : M.effetPH(+pH) < 0.5 ? 'Enzyme peu active à ce pH.' : 'Digestion en cours.';
  const exploration = (
    <div className="ba-ex sans-zoom">
      <div className="ba-col">
        <ScenePaillasse temp={T} onT={regler(setT)} touche={touche} duree={+duree} t={tx} goutte={enCours ? eX.goutte : -1} tubes={[{ X: Xf }]} lignes={[{ X: godets(cond, enCours ? eX : true, +duree) }]}/>
        <div style={{ ...lbl, fontWeight: 700, textAlign: 'center' }} role="status">{message}</div>
        <RangeeEnzymes f={fa} enzyme={enzyme}/>
      </div>
      <div className="ba-col">
        <div style={{ ...lbl, color: KIT.txt2 }}>Tirez l’étiquette du thermomètre : la plaque change aussitôt.</div>
        {rangee([bouton('l', () => { setTouche(true); setRejoue(true); eX.lancer(); }, 'Voir l’essai se dérouler', enCours)])}
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          {choix('Amylase', enzyme, regler(setEnzyme), [['active', 'fraîche'], ['bouillie', 'bouillie avant'], ['absente', 'aucune (témoin)']])}
          {choix('pH du tube', pH, regler(setPH), ['2', '3', '4', '5', '6', '6.8', '7.5', '8', '9', '10'].map(v => [v, v.replace('.', ',')]))}
          {choix('Durée de l’essai', duree, regler(setDuree), [['10', '10 min'], ['30', '30 min'], ['60', '60 min']])}
          {choix('Graphique', vue, setVue, [['T', 'température'], ['pH', 'pH']])}
        </div>
        {vue === 'T' ? <Courbe courbes={[{ pts: M.courbeT(+duree, +pH), c: BLEU }]} val={T} onVal={regler(setT)} touche note={`pH${NB}${pH.replace('.', ',')}, ${duree}${NB}min`}/>
          : <Courbe genre="pH" courbes={[{ pts: M.courbePH(+duree, Math.min(T, 70)), c: BLEU }]} val={+pH} note={`${Math.min(T, 70)}${NB}°C, ${duree}${NB}min`}/>}
        <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.45 }}>Courbe de l’amylase fraîche ; 100{NB}% est son propre sommet.</div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('cause');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d.genre === g ? o.d : null), faits: [], choix: '', verifie: false, ok: false, msg: '' }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const verifier = () => {
    if (!defi.choix) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Choisissez d’abord une réponse.' })); return; }
    if (d.genre === 'plaque') { const ok = defi.choix === d.vrai; setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? `Juste. ${explPlaque(d)}` : 'Ce n’est pas cette plaque. Regardez la température, le pH et l’état de l’enzyme.' })); noterP(ok); return; }
    const reste = M.possibles(defi.faits, d.cause), bon = defi.choix === d.cause, ok = bon && reste.length === 1;
    const msg = ok ? `Juste, et prouvé. ${EXPL_CAUSE[d.cause]}` : !defi.faits.length ? 'La plaque seule ne suffit pas : faites au moins un essai.' : reste.length > 1 && reste.includes(defi.choix) ? `Possible, mais pas encore prouvé : vos essais laissent ${reste.length} causes possibles. Faites-en un autre.` : 'Un de vos essais contredit cette cause. Relisez les résultats.';
    setDefi(o => ({ ...o, verifie: true, ok, msg }));
    if (ok || !reste.includes(defi.choix)) noterC(ok);
  };
  const optionsDefi = !d ? [] : d.genre === 'cause' ? Object.entries(M.CAUSES) : d.ordre.map((g, i) => [g, `plaque ${'ABC'[i]}`]);
  const COND = { vite: { T: 37 }, lent: { T: 22 }, rien: { enzyme: 'absente' } };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['cause', 'Le TP raté'], ['plaque', 'Prévoir la plaque']].map(([g, n]) => <button key={g} type="button" aria-pressed={typeDefi === g} onClick={() => { setTypeDefi(g); nouveauDefi(g); }} style={{ ...stylePetitBouton(typeDefi === g, BLEU), minHeight: 44 }}>{n}</button>)}
    </div>
    {d.genre === 'cause' ? <><div style={lbl}>Un binôme a mélangé empois et amylase pendant 10{NB}min. Tous ses godets sont restés foncés. Faites des essais sur son tube pour trouver ce qui n’a pas marché, et <strong>prouvez-le</strong>.</div>
      <div style={{ ...lbl, fontWeight: 700, marginTop: 8 }}>Vos essais (10{NB}min chacun)</div>
      <div style={{ display: 'grid', gap: 6, marginTop: 4 }}>{Object.entries(M.ESSAIS).map(([k, n]) => <button key={k} type="button" disabled={defi.faits.includes(k) || gagne} onClick={() => setDefi(o => ({ ...o, faits: [...o.faits, k], verifie: false }))} style={{ ...stylePetitBouton(defi.faits.includes(k), BLEU), minHeight: 44, textAlign: 'left' }}>{n}{defi.faits.includes(k) && <> : <strong>{M.lireEssai(k, d.cause, d.pH)}</strong></>}</button>)}</div></>
      : <div style={lbl}>On mélange de l’empois d’amidon à pH{NB}<strong>{nbf(d.pH, 1)}</strong> et {d.enzyme === 'absente' ? <strong>de l’eau, sans amylase</strong> : d.enzyme === 'bouillie' ? <strong>de l’amylase bouillie puis refroidie</strong> : <strong>de l’amylase fraîche</strong>}. Le tube reste 10{NB}min à <strong>{d.T}{NB}°C</strong>. Quelle plaque ressemble le plus au résultat ?</div>}
    <div role="group" aria-label="Votre réponse" style={{ display: 'grid', gap: 6, marginTop: 10, gridTemplateColumns: d.genre === 'cause' ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))' }}>
      {d.genre === 'cause' && <div style={{ ...lbl, fontWeight: 700 }}>La cause</div>}
      {optionsDefi.map(([k, n]) => <button key={k} type="button" aria-pressed={defi.choix === k} onClick={() => setDefi(o => ({ ...o, choix: k, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === k, ORANGE), minHeight: 44, textAlign: d.genre === 'cause' ? 'left' : 'center' }}>{n}</button>)}
    </div>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{d.genre === 'cause' ? 'Une enzyme ralentie par le froid repart au chaud. Une enzyme dénaturée reste une protéine : le biuret, violet avec les protéines, la repère encore.' : 'Demandez-vous d’abord si l’enzyme est présente et intacte, puis si la température et le pH lui conviennent.'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#b91c1c' }}>{defi.ok ? '✓' : '✗'} {defi.msg}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.choix && (d.genre === 'plaque' || defi.faits.length > 0)} key={defi.msg}><div>{d.genre === 'cause' ? `Cause : ${M.CAUSES[d.cause]}. ${EXPL_CAUSE[d.cause]}` : `Plaque ${'ABC'[d.ordre.indexOf(d.vrai)]} : ${GENRES[d.vrai]}. ${explPlaque(d)}`}</div></VoirCorrection>
  </div>);
  const sceneDefi = () => (!d ? null : d.genre === 'cause' ? <SceneEnquete faits={defi.faits} cause={d.cause} pH={d.pH}/>
    : <SchemaBbAmylase titre="Trois plaques possibles" lignes={d.ordre.map((g, i) => ({ nom: `plaque ${'ABC'[i]}`, X: godets(COND[g], true) }))}/>);

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Couleurs et durées</strong> illustratives : la quantité d’amylase est choisie pour que l’amidon disparaisse en 10{NB}min à 37{NB}°C et pH{NB}6,8. Avec de la vraie salive, la durée change d’une personne à l’autre. Tous les tests à l’eau iodée sont lus à froid.</li>
      <li><strong>Température</strong> : la vitesse double tous les 10{NB}°C, en accord avec la salive humaine (3,2 fois plus active à 37 qu’à 20{NB}°C, étude de plusieurs laboratoires, Scientific Reports, 2025). La dénaturation est réglée sur l’α-amylase humaine (base BRENDA : environ 15{NB}% de perte en 90{NB}min à 45{NB}°C, 80{NB}% en 30{NB}min à 55{NB}°C).</li>
      <li><strong>Température optimale</strong> : calculée, pas mesurée. La vitesse est extrapolée au-delà de 37{NB}°C, et la courbe donne l’activité moyenne pendant l’essai, en supposant que l’amidon ne manque jamais. Des mesures publiées et beaucoup de manuels donnent de 37 à 40{NB}°C : la valeur dépend de la durée et des conditions (sels, amidon).</li>
      <li><strong>pH</strong> : sommet placé à 6,8 (valeurs publiées de 6,7 à 7,0) ; la largeur de la cloche est illustrative. À pH{NB}3 et 37{NB}°C, il reste 6{NB}% d’activité après une heure sans amidon, 56{NB}% avec (Rosenblum, 1988){NB}: le modèle retient le premier cas. L’inactivation aux pH basiques n’est pas prise en compte.</li>
      <li><strong>Défi</strong> : la solution d’amylase est supposée assez concentrée pour le test du biuret.</li>
      <li><strong>Trajet</strong> : pH de l’estomac et de l’intestin grêle, ordres de grandeur chez l’adulte (Fallingborg, 1999). Le pH de l’estomac, donné à jeun, remonte pendant un repas. Le gros intestin n’est pas dessiné.</li>
      <li><strong>Dessins</strong> hors échelle : l’amylase est bien plus grosse qu’un glucose, compte environ 500 acides aminés et une vraie chaîne d’amidon des centaines de glucoses ou plus.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/>
      <style>{`
        .ba-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ba-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ba-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ba-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        .ba-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ba-ex > *, .ba-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>L’amylase, une enzyme qui digère l’amidon</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Que devient le pain dans la bouche, et pourquoi l’enzyme de la salive s’arrête-t-elle dans l’estomac ?</div>
      {!enExplore && <div className="ba-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={d.genre === 'cause' ? suiviC : suiviP}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Où est le sommet de la courbe pour un essai de 10{NB}min ? Et pour 60{NB}min ?</li>
            <li>À 0{NB}°C et à 80{NB}°C, la plaque est presque la même. Les enzymes sont-elles dans le même état ?</li>
            <li>Peut-on compenser un pH défavorable en laissant agir plus longtemps ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}><li>Le froid ralentit l’enzyme, une forte chaleur la dénature.</li><li>L’activité est la plus grande à la température optimale et au pH optimal.</li></ul>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
      {enDefi && panneauHypo}
    </div>
  );
}
