import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { reduitMouvement, usePhase } from "./hookHorloge";
import * as M from "./structPolyModele";
import { SvgReseau, SvgEprouvette, SvgArchitectures } from "./StructPolyScenes";
import { SvgRetenirArchi, SvgRetenirThermoplastique, SvgRetenirThermodur, SvgRetenirElastomere, SvgRetenirSolvant, SvgRetenirChoisir } from "./StructPolySchemas";

// ====================================================
// SIM 438 — « De la structure aux propriétés : thermoplastique, élastomère, thermodurcissable » (BTS Métiers de la chimie, Synthèse, chapitre « Les polymères »).
//  Référentiel BTS MC, S6 Synthèse, « Les polymères » (texte exact) : notions « Classification des polymères : thermoplastiques amorphe, semi-cristallin,
//  thermodurcissables, élastomères » ; « Propriétés physico-chimiques : gonflement – solubilité » ; « Structure et cohésion des macromolécules » ;
//  capacité « Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné ».
//  Notions inspirées du cours de Mme Bonnet (lycée Argouges, autorisation donnée à Nils) : aucune figure, valeur ni question reprise.
//  Trois matériaux réels : polystyrène (chaînes linéaires), caoutchouc naturel vulcanisé (réseau lâche), résine époxy durcie (réseau dense). Modèle qualitatif.
// ====================================================
const SIM_ID = 438, CLE = 'structpoly-guide-v1';
declarerDefis(SIM_ID, [['famille', 'Reconnaître la famille d’un matériau inconnu'], ['cahier', 'Choisir une famille pour un cahier des charges']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const DUREE = { chauffe: 10, solvant: 8 };
const MAT = M.MATERIAUX;

// lecture d'une grandeur de 0 à 1 (chauffe ou contact avec le solvant) ; vuPour = clé de la dernière lecture menée jusqu'au bout
function useLecture() {
  const [u, setUs] = useState(0), [joue, setJoue] = useState(false), [duree, setDuree] = useState(10), [pour, setPour] = useState(null), [vuPour, setVuPour] = useState(null);
  const uRef = useRef(0);
  const setU = v => { uRef.current = v; setUs(v); };
  useEffect(() => {
    if (!joue) return undefined;
    let id, prev = null;
    const pas = now => {
      const dt = prev == null ? 0 : Math.min(0.05, (now - prev) / 1000); prev = now;
      const y = Math.min(1, uRef.current + dt / duree); uRef.current = y; setUs(y);
      if (y >= 1) { setJoue(false); setVuPour(pour); } else id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [joue, duree, pour]);
  return { u, setU, joue, setJoue, vuPour, setVuPour, lancer: (cle, d) => { setPour(cle); setDuree(d); if (uRef.current >= 1 - 1e-9) setU(0); setJoue(true); } };
}

export function SimulationStructPoly() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviF, noterF] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const temps = usePhase(1 / (2 * Math.PI), !reduitMouvement() && !enDefi, 0);
  const L = useLecture();
  // état de la scène : matériau, essai, température (essai étirement), allongement
  const [matId, setMatId] = useState('ps'), [essai, setEssai] = useState('chauffe'), [Tetire, setTetire] = useState(20);
  const [s, setS] = useState(1), [rompu, setRompu] = useState(false), [sMaxVu, setSMaxVu] = useState(1), [relache, setRelache] = useState(false);
  const [solvVus, setSolvVus] = useState({});
  const rafS = useRef(0);
  const m = MAT[matId];
  const T = essai === 'chauffe' ? M.T_MIN + (M.T_MAX - M.T_MIN) * L.u : essai === 'etire' ? Tetire : 20;
  const etirerA = v => {
    cancelAnimationFrame(rafS.current); setRelache(false);
    const r = M.etirer(m, Tetire, v);
    if (r.rompu) { setRompu(true); setS(r.sMax); } else if (!rompu) { setS(v); setSMaxVu(x => Math.max(x, v)); }
  };
  const relacher = () => {
    if (rompu) return;
    const cible = M.etirer(m, Tetire, s).residuel, d0 = s, t0 = performance.now();
    setRelache(true);
    const pas = now => { const k = Math.min(1, (now - t0) / 650), e = 1 - (1 - k) ** 3; setS(d0 + (cible - d0) * e); if (k < 1) rafS.current = requestAnimationFrame(pas); };
    rafS.current = requestAnimationFrame(pas);
  };
  const remettre = () => { cancelAnimationFrame(rafS.current); setS(1); setRompu(false); setSMaxVu(1); setRelache(false); };
  const choisirMat = id => { setMatId(id); remettre(); L.setJoue(false); L.setU(0); };
  const choisirEssai = e => { setEssai(e); remettre(); L.setJoue(false); L.setU(0); };
  const lancerSolvant = cle => L.lancer(cle, DUREE.solvant);
  const lancerChauffe = cle => L.lancer(cle, DUREE.chauffe);
  // fin d'une immersion dans le solvant : mémorisée par matériau (étape « solvant »)
  const solvCle = `solv-${matId}`;
  const solvFini = L.vuPour === solvCle && L.u >= 1 - 1e-9;
  const [solvVu, setSolvVu] = useState(null);
  if (solvFini && solvVu !== solvCle) { setSolvVu(solvCle); setSolvVus(v => ({ ...v, [matId]: true })); }

  // ---------- parcours guidé ----------
  const idxBrut = guide.etape;
  const ETAPES = [
    { id: 'archi', titre: 'Comment les chaînes sont-elles assemblées ?',
      texte: <>Un polymère est fait de très longues chaînes, les <strong>macromolécules</strong>. Ces chaînes peuvent être <strong>linéaires</strong>, <strong>ramifiées</strong> (avec des branches) ou reliées entre elles par des liaisons covalentes : on dit alors que le polymère est <strong>réticulé</strong>. Les points où deux chaînes sont liées s’appellent des <strong>nœuds</strong> (en rouge) ; il y en a peu dans un réseau <strong>lâche</strong>, beaucoup dans un réseau <strong>dense</strong>.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui distingue un polymère réticulé d’un polymère linéaire ?', ordreFixe: true, bonne: 1,
        options: ['Ses chaînes sont plus courtes et plus nombreuses que dans le linéaire', 'Des liaisons covalentes relient ses chaînes entre elles', 'Ses chaînes portent des branches courtes, sans lien entre elles', 'Il contient un plastifiant qui colle ses chaînes entre elles'],
        expl: 'Dans un polymère réticulé, des liaisons covalentes (les nœuds) relient les chaînes : elles forment un réseau à trois dimensions. Des branches sans lien entre chaînes, c’est un polymère ramifié.',
        indice: 'Regardez les traits rouges sur le schéma : ils relient deux chaînes différentes.' } },
    { id: 'cohesion', titre: 'Ce qui tient les chaînes ensemble',
      retenirTitre: 'Chaînes libres ou réseau', retenir: <><SvgRetenirArchi/><ul style={ULS}><li>Linéaire ou ramifié : chaînes libres, tenues par des liaisons faibles.</li><li>Réticulé : des liaisons covalentes (nœuds) relient les chaînes.</li></ul></>,
      texte: <>Voici les chaînes d’un <strong>polystyrène</strong> (PS), vues de très près : elles sont linéaires, sans nœuds. Ce qui les tient entre elles, ce sont des <strong>liaisons faibles</strong> (pointillés) : interactions de van der Waals, et parfois liaisons hydrogène dans d’autres polymères.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il pour ces liaisons faibles quand on chauffe fort ?', ordreFixe: true, bonne: 3,
        options: ['Elles deviennent covalentes, ce qui soude les chaînes', 'Elles disparaissent pour toujours, même après refroidissement', 'Rien : elles sont plus solides que les liaisons covalentes', 'Elles se rompent : les chaînes peuvent glisser entre elles'],
        expl: 'Les liaisons faibles se rompent quand on chauffe et se reforment quand on refroidit. Les chaînes, libres, peuvent alors glisser : le matériau ramollit. Les liaisons covalentes des chaînes, elles, ne sont pas touchées.',
        indice: 'Une liaison faible demande peu d’énergie pour être rompue.' } },
    { id: 'chauffeps', titre: 'Chauffer un thermoplastique',
      texte: <>Chauffez l’éprouvette de PS jusqu’à 200{'\u00a0'}°C au moins (bouton « Lancer la chauffe » ou curseur) et regardez les chaînes. On rappelle que la transition vitreuse du PS est vers 100{'\u00a0'}°C.</>,
      tache: { type: 'qcm', q: 'Que fait le PS au-dessus de 150 °C environ, et que se passe-t-il si on le refroidit ensuite ?', ordreFixe: true, bonne: 0,
        bloque: matId === 'ps' && essai === 'chauffe' && T >= 200 ? undefined : 'Chauffez d’abord le PS jusqu’à 200 °C au moins.',
        options: ['Il s’écoule ; refroidi, il durcit dans sa nouvelle forme', 'Il fond puis se dégrade ; refroidi, il reste en poudre', 'Il reste rigide, car ses chaînes sont trop longues pour bouger', 'Il ramollit ; refroidi, il retrouve tout seul sa forme de départ'],
        expl: 'Les chaînes libres glissent : le PS ramollit puis s’écoule. En refroidissant, les liaisons faibles se reforment et la forme est figée. On peut recommencer : c’est un thermoplastique, qu’on met en forme à chaud (injection, extrusion) et qu’on peut recycler en le refondant.',
        indice: 'Regardez l’éprouvette et les chaînes au-dessus de 150 °C. Les liaisons faibles se reforment-elles en refroidissant ?' } },
    { id: 'chauffeepo', titre: 'Chauffer un thermodurcissable',
      retenirTitre: 'Le thermoplastique', retenir: <><SvgRetenirThermoplastique/><ul style={ULS}><li>Chaînes libres : elles glissent à chaud, le matériau ramollit.</li><li>Réversible : on le remet en forme, on le recycle en le refondant.</li></ul></>,
      texte: <>Une <strong>résine époxy</strong> durcie forme un réseau <strong>dense</strong>. Chauffez-la jusqu’à 300{'\u00a0'}°C.</>,
      tache: { type: 'qcm', q: 'Que fait la résine époxy quand on la chauffe très fort ?', ordreFixe: true, bonne: 2,
        bloque: matId === 'epo' && essai === 'chauffe' && T >= 290 ? undefined : 'Chauffez d’abord la résine époxy jusqu’à 300 °C.',
        options: ['Elle fond et s’écoule, comme le PS, mais plus tard', 'Elle se dissout dans l’air chaud du four de chauffage', 'Elle ne fond pas : elle garde sa forme, puis se dégrade', 'Elle s’allonge beaucoup sous son propre poids, puis revient'],
        expl: 'Les nœuds covalents empêchent les chaînes de glisser : le réseau ne peut pas couler. À très haute température, ce sont les liaisons covalentes elles-mêmes qui se cassent : le matériau se dégrade (il noircit, il fume). C’est un thermodurcissable : il ne se refond pas.',
        indice: 'Les nœuds rouges sont des liaisons covalentes : peuvent-ils se rompre à la même température que les liaisons faibles ?' } },
    { id: 'etirecao', titre: 'Étirer un élastomère',
      retenirTitre: 'Le thermodurcissable', retenir: <><SvgRetenirThermodur/><ul style={ULS}><li>Réseau dense de nœuds covalents : il ne fond pas.</li><li>Sa forme est fixée une fois pour toutes ; trop chauffé, il se dégrade.</li></ul></>,
      texte: <>Le <strong>caoutchouc naturel vulcanisé</strong> est un réseau <strong>lâche</strong> : peu de nœuds, et des chaînes très souples à 20{'\u00a0'}°C (sa transition vitreuse est vers −70{'\u00a0'}°C). Faites glisser la pince violette pour l’étirer au moins jusqu’à × 2, puis lâchez.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand on lâche, et pourquoi ?', ordreFixe: true, bonne: 1,
        bloque: matId === 'cao' && essai === 'etire' && sMaxVu >= 2 && relache ? undefined : 'Étirez d’abord le caoutchouc jusqu’à × 2 au moins, puis lâchez la pince.',
        options: ['Il reste allongé, car ses chaînes ont glissé les unes sur les autres', 'Il reprend sa forme : les nœuds ramènent les chaînes dépliées', 'Il casse, car il a été étiré au-delà de sa limite', 'Il reprend sa forme, car il refroidit après l’étirement'],
        expl: 'Les chaînes souples se déplient quand on étire, mais les nœuds les empêchent de glisser : quand on lâche, elles reprennent leur forme pelotonnée. C’est un élastomère : grande déformation réversible.',
        indice: 'Comparez les chaînes étirées et relâchées : les nœuds rouges ont-ils bougé les uns par rapport aux autres ?' } },
    { id: 'etireps', titre: 'Étirer un thermoplastique chaud',
      texte: <>On chauffe une plaque de PS à 130{'\u00a0'}°C, au-dessus de sa transition vitreuse, pour la mettre en forme (c’est le principe du thermoformage). Étirez-la jusqu’à × 1,8 au moins, puis lâchez.</>,
      tache: { type: 'qcm', q: 'Pourquoi le PS ne reprend-il presque pas sa forme ?', ordreFixe: true, bonne: 3,
        bloque: matId === 'ps' && essai === 'etire' && Tetire >= 120 && sMaxVu >= 1.8 && relache ? undefined : 'Étirez d’abord le PS chaud jusqu’à × 1,8 au moins, puis lâchez la pince.',
        options: ['Parce qu’il a été étiré trop vite pour pouvoir revenir', 'Parce que ses chaînes se sont cassées pendant l’étirement', 'Parce qu’il est plus lourd que le caoutchouc naturel', 'Parce que ses chaînes, sans nœuds, ont glissé'],
        expl: 'Sans nœuds, rien ne ramène les chaînes : elles ont glissé et restent dans leur nouvelle position. En refroidissant sous T_g, la forme est figée : c’est ainsi qu’on thermoforme des barquettes. À 20 °C, au contraire, le PS vitreux casse au lieu de s’étirer (essayez en exploration).',
        indice: 'Qu’est-ce qui ramenait les chaînes du caoutchouc ? Le PS en a-t-il ?' } },
    { id: 'solvant', titre: 'Dissoudre ou gonfler ?',
      retenirTitre: 'L’élastomère', retenir: <><SvgRetenirElastomere/><ul style={ULS}><li>Réseau lâche de chaînes souples (au-dessus de leur T<sub>g</sub>).</li><li>Étirées, les chaînes se déplient ; relâchées, elles reviennent.</li></ul></>,
      texte: <>Le <strong>toluène</strong> est un bon solvant du PS et du caoutchouc. Plongez d’abord le PS, puis le caoutchouc (choisissez le matériau sous la scène), et comparez.</>,
      tache: { type: 'qcm', q: 'Quelle différence entre le PS et le caoutchouc vulcanisé dans le toluène ?', ordreFixe: true, bonne: 2,
        bloque: solvVus.ps && solvVus.cao ? undefined : `Plongez ${solvVus.ps ? '' : 'le PS'}${!solvVus.ps && !solvVus.cao ? ' puis ' : ''}${solvVus.cao ? '' : 'le caoutchouc'} dans le toluène jusqu’au bout.`,
        options: ['Les deux se dissolvent, mais le caoutchouc va plus vite', 'Le PS gonfle ; le caoutchouc se dissout entièrement', 'Le PS se dissout ; le caoutchouc gonfle sans se dissoudre', 'Aucun des deux ne change : le toluène est un liquide inerte'],
        expl: 'Le solvant s’insère entre les chaînes. Les chaînes libres du PS se séparent complètement : il se dissout. Les chaînes du caoutchouc sont tenues par les nœuds : le réseau absorbe le solvant et gonfle, mais il ne peut pas se disperser.',
        indice: 'Des chaînes reliées par des liaisons covalentes peuvent-elles se séparer complètement ?' } },
    { id: 'densite', titre: 'Plus ou moins réticulé',
      texte: <>On plonge aussi la résine époxy (réseau dense) dans le toluène. Comparez au caoutchouc (réseau lâche) : les deux résultats sont affichés.</>,
      tache: { type: 'qcm', q: 'Pourquoi la résine époxy gonfle-t-elle à peine ?', ordreFixe: true, bonne: 0,
        options: ['Ses nombreux nœuds empêchent les chaînes de s’écarter', 'Le toluène ne peut pas mouiller la surface de la résine', 'Elle est plus dense que le toluène et coule au fond', 'Ses chaînes sont plus courtes que celles du caoutchouc'],
        expl: 'Plus un réseau est réticulé, plus les nœuds sont proches : les chaînes ne peuvent presque pas s’écarter pour laisser entrer le solvant. Un réseau lâche gonfle beaucoup : c’est ainsi que fonctionnent les polymères superabsorbants des couches, peu réticulés.',
        indice: 'Comparez le nombre de nœuds rouges dans les deux réseaux.' } },
    { id: 'cahier', titre: 'Un cahier des charges',
      retenirTitre: 'Dissoudre ou gonfler', retenir: <><SvgRetenirSolvant/><ul style={ULS}><li>Chaînes libres dans un bon solvant : dissolution.</li><li>Réseau : gonflement, d’autant plus faible qu’il est plus réticulé.</li></ul></>,
      texte: <>Le manche d’une casserole doit rester <strong>rigide</strong> quand il chauffe vers 150{'\u00a0'}°C, ne jamais se ramollir ni couler, et ne pas se dissoudre dans les produits de nettoyage.</>,
      tache: { type: 'qcm', q: 'Quelle famille de polymère choisir ?', ordreFixe: true, bonne: 1,
        options: ['Un thermoplastique, facile à mouler et à recycler en fin de vie', 'Un thermodurcissable : réseau dense, il ne fond pas', 'Un élastomère, qui absorbe bien les chocs du quotidien', 'N’importe lequel, car 150 °C reste une faible température'],
        expl: 'Un thermodurcissable ne fond pas et ne se dissout pas : c’est le choix classique pour les manches de casserole (résines phénoliques, par exemple). Un thermoplastique ramollirait ; un élastomère serait trop souple.',
        indice: 'Quelle famille ne ramollit jamais en chauffant, et ne se dissout pas ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Choisir une famille', retenir: <><SvgRetenirChoisir/><ul style={ULS}><li>La structure (chaînes libres, réseau lâche, réseau dense) fixe le comportement à chaud, à l’étirement et dans un solvant.</li></ul></>,
      texte: <>Vous savez relier la structure des chaînes (libres, réseau lâche, réseau dense) au comportement du matériau : à chaud, à l’étirement et dans un solvant, et choisir une famille pour un cahier des charges. En exploration, essayez tous les essais sur les trois matériaux, par exemple étirer le PS ou l’époxy à 20 °C.</> },
  ];
  const idx = Math.min(idxBrut, ETAPES.length - 1), idE = ETAPES[idx].id;
  // à chaque changement d'étape : matériau et essai de l'étape (état dérivé, mis à jour pendant le rendu)
  const [etapeVue, setEtapeVue] = useState(null);
  if (enGuide && etapeVue !== idE) {
    setEtapeVue(idE);
    const cfg = { archi: ['ps', 'chauffe', 20], cohesion: ['ps', 'chauffe', 20], chauffeps: ['ps', 'chauffe', 20], chauffeepo: ['epo', 'chauffe', 20], etirecao: ['cao', 'etire', 20], etireps: ['ps', 'etire', 130], solvant: ['ps', 'solvant', 20], densite: ['epo', 'solvant', 20], cahier: ['epo', 'chauffe', 20], bilan: ['cao', 'etire', 20] }[idE] || ['ps', 'chauffe', 20];
    setMatId(cfg[0]); setEssai(cfg[1]); setTetire(cfg[2]); setS(1); setRompu(false); setSMaxVu(1); setRelache(false); L.setJoue(false); L.setU(0);
  }

  // ---------- état des vues ----------
  const sol = M.solvant(m, L.u);
  const ech = M.etatChauffe(m, T);
  const eReseau = essai === 'chauffe' ? { mob: ech.mob, fluide: ech.ec, deg: ech.deg }
    : essai === 'etire' ? { s, rompu, mob: M.mobilite(m, Tetire) } : { g: sol.gonfle, diss: sol.dissous, solv: L.u > 0.02, mob: M.mobilite(m, 20) };
  const legende = essai === 'chauffe' ? ech.court : essai === 'etire' ? (rompu ? 'rupture' : s > 1.02 ? (relache ? 'relâché' : 'étiré') : 'au repos') : (sol.dissous > 0.9 ? 'chaînes dispersées : dissous' : sol.gonfle > 1.1 ? 'réseau gonflé de solvant' : L.u > 0.02 ? 'le solvant entre' : 'avant le solvant');
  const reseau = (mm = m, e = eReseau, leg = legende, o = {}) => <SvgReseau archi={mm.archi} e={e} temps={temps} legende={leg} etroit={etroit} {...o}/>;
  const eprouvette = (o = {}) => <SvgEprouvette m={m} essai={essai} T={T} s={s} rompu={rompu} u={L.u} etroit={etroit} onEtire={essai === 'etire' ? etirerA : undefined} onRelache={relacher} {...o}/>;
  const commandes = (cleL) => {
    if (essai === 'chauffe') return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', maxWidth: 560, margin: '6px auto 0' }}>
        {L.joue ? <button onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button onClick={() => lancerChauffe(cleL)} style={styleBouton(true, '#c2410c')}>{L.u >= 1 - 1e-9 ? '↻ Recommencer' : 'Lancer la chauffe'}</button>}
        <label style={{ flex: '1 1 170px' }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Température : {Math.round(T)} °C</span>
          <input type="range" min={0} max={1} step={1 / 280} value={L.u} aria-label="Température du four" aria-valuetext={`${Math.round(T)} °C`} onChange={ev => { L.setJoue(false); L.setU(Number(ev.target.value)); }} style={{ width: '100%', minHeight: 32 }}/></label>
      </div>);
    if (essai === 'etire') return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', margin: '6px auto 0', fontSize: 13.5, color: KIT.txt2 }}>
        <span style={{ fontWeight: 700, color: '#7c3aed' }}>Faites glisser la pince violette, puis lâchez.</span>
        <button onClick={remettre} style={stylePetitBouton(false, BLEU)}><Pic n="refresh"/>Nouvelle éprouvette</button>
      </div>);
    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', margin: '6px auto 0' }}>
        {L.joue ? <button onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button onClick={() => lancerSolvant(cleL)} style={styleBouton(true, BLEU)}>{L.u >= 1 - 1e-9 ? '↻ Recommencer' : 'Plonger dans le toluène'}</button>}
        <span style={{ fontSize: 13.5, color: KIT.txt2, fontWeight: 700 }}>Durée : {Math.round(L.u * 60)} min</span>
      </div>);
  };
  const selMat = (liste = M.LISTE) => (
    <label style={{ ...lbl, fontWeight: 700, display: 'block', maxWidth: 560, margin: '8px auto 0' }}>Matériau
      <select value={matId} onChange={ev => choisirMat(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{liste.map(id => <option key={id} value={id}>{MAT[id].nom}</option>)}</select></label>);
  const banc = (cleL, extra = null) => <div style={{ display: 'grid', gap: 8 }}><div className="sp-vues">{eprouvette()}{reseau()}</div>{commandes(cleL)}{extra}</div>;

  const sceneGuide = () => {
    if (idE === 'archi') return <SvgArchitectures etroit={etroit}/>;
    if (idE === 'cohesion') return reseau(MAT.ps, { mob: 0 }, 'liaisons faibles en pointillés', { titre: 'Polystyrène : chaînes linéaires' });
    if (idE === 'solvant') return banc(solvCle, selMat(['ps', 'cao']));
    if (idE === 'densite') return <div className="sp-vues">
      <SvgEprouvette m={MAT.cao} essai="solvant" u={1} etroit={etroit} titre="Caoutchouc (réseau lâche)"/><SvgEprouvette m={MAT.epo} essai="solvant" u={1} etroit={etroit} titre="Époxy (réseau dense)"/>
      <SvgReseau archi="lache" e={{ g: M.solvant(MAT.cao, 1).gonfle, solv: true }} temps={temps} legende="beaucoup de solvant entre" etroit={etroit} titre="Réseau lâche"/>
      <SvgReseau archi="dense" e={{ g: M.solvant(MAT.epo, 1).gonfle, solv: true }} temps={temps} legende="le solvant entre à peine" etroit={etroit} titre="Réseau dense"/></div>;
    if (idE === 'cahier') return <div className="sp-vues">{reseau(MAT.epo, { mob: 0 }, 'réseau dense', { titre: 'Résine thermodurcissable' })}<SvgEprouvette m={MAT.epo} essai="chauffe" T={150} etroit={etroit} titre="Chauffée à 150 °C"/></div>;
    if (idE === 'bilan') return <div style={{ display: 'grid', gap: 8 }}><SvgArchitectures etroit={etroit}/></div>;
    return banc(idE);
  };

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('famille'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi(t === 'famille' ? { genre: 'famille', d: M.tirageFamille(r), rep: null, verifie: false } : { genre: 'cahier', d: M.tirageCahier(r), rep: null, verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); L.setJoue(false); if (md === 'defi' && !defi) nouveauDefi(typeDefi); if (md === 'explore') { remettre(); L.setU(0); } };
  const repondre = f => {
    const d = defi.d, ok = f === d.vrai;
    const msg = ok ? `✓ Juste : ${d.vrai}.` : defi.genre === 'famille'
      ? (f === 'thermoplastique' ? 'Non : un thermoplastique s’écoulerait à chaud et se dissoudrait dans un bon solvant. Regardez les essais 1 et 3.' : f === 'élastomère' ? 'Non : un élastomère s’étire beaucoup à 20 °C et revient. Regardez l’essai 2.' : 'Non : un thermodurcissable ne s’écoule pas à chaud et gonfle à peine. Regardez les essais 1 et 3.')
      : 'Non : relisez ce qui est exigé (à chaud, à l’étirement, mise en forme ou recyclage) et cherchez la structure qui le permet.';
    setDefi(o => ({ ...o, rep: f, verifie: true, ok, msg })); (defi.genre === 'famille' ? noterF : noterC)(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['famille', 'Matériau inconnu'], ['cahier', 'Cahier des charges']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.genre === 'famille' ? 'Défi : à quelle famille appartient ce matériau ?' : 'Défi : quelle famille choisir ?'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>{defi.genre === 'famille' ? 'Un laboratoire a fait trois essais sur un polymère inconnu (résultats sur les trois schémas) : chauffé à 250 °C ; étiré à 20 °C jusqu’à deux fois sa longueur, puis relâché ; laissé une heure dans le toluène à 20 °C.' : dc.texte}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {M.FAMILLES.map(f => <button key={f} onClick={() => repondre(f)} aria-pressed={defi.rep === f} style={{ ...stylePetitBouton(defi.rep === f, BLEU), textAlign: 'left', minHeight: 42 }}>{f[0].toUpperCase() + f.slice(1)}</button>)}
    </div>
    <IndiceDefi cache={defi.verifie && defi.ok}>{defi.genre === 'famille' ? 'Chaînes libres : s’écoulent à chaud et se dissolvent. Réseau lâche : s’étire et revient, gonfle beaucoup. Réseau dense : ne coule pas, gonfle à peine, casse si on l’étire à froid.' : 'Ramollir et refondre : chaînes libres. Grande déformation réversible : réseau lâche. Rigide à chaud et infusible : réseau dense.'}</IndiceDefi>
    <div style={{ marginTop: 10 }}><button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button></div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok} key={`${defi.rep}`}>
      {defi.genre === 'famille' ? <>C’était un <strong>{dc.vrai}</strong> ({dc.m.nom}). {dc.vrai === 'thermoplastique' ? 'Il s’écoule à chaud, casse à froid et se dissout : chaînes libres.' : dc.vrai === 'élastomère' ? 'Il s’étire et revient, ne coule pas, gonfle beaucoup : réseau lâche.' : 'Il ne coule pas, casse à froid, gonfle à peine : réseau dense.'}</> : <>Réponse : <strong>{dc.vrai}</strong>. {dc.pourquoi}</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'cahier') return <SvgArchitectures etroit={etroit}/>;
    const mm = dc.m, r = M.etirer(mm, 20, 2);
    return <div className="sp-vues">
      <SvgEprouvette m={mm} essai="chauffe" T={250} etroit={etroit} titre="Essai 1 : chauffé à 250 °C"/>
      <SvgEprouvette m={mm} essai="etire" T={20} s={r.rompu ? r.sMax : r.residuel} rompu={r.rompu} etroit={etroit} titre="Essai 2 : étiré à × 2, relâché"/>
      <SvgEprouvette m={mm} essai="solvant" u={1} etroit={etroit} titre="Essai 3 : une heure dans le toluène"/>
    </div>;
  };

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle qualitatif</strong> : les dessins montrent des comportements, pas des valeurs mesurées. Les chaînes sont schématiques : en réalité elles sont beaucoup plus longues et enchevêtrées, et un réseau de caoutchouc a environ un nœud pour quelques centaines de motifs.</li>
      <li><strong>Matériaux et ordres de grandeur</strong> : polystyrène (chaînes linéaires, T<sub>g</sub> ≈ 100 °C, s’écoule vers 150 à 200 °C) ; caoutchouc naturel vulcanisé au soufre (réseau lâche, T<sub>g</sub> ≈ −70 °C, se dégrade vers 200 °C) ; résine époxy durcie (réseau dense, T<sub>g</sub> de l’ordre de 100 à 150 °C selon la formulation, se dégrade vers 300 °C).</li>
      <li><strong>Étirement</strong> : sous T<sub>g</sub>, un polymère vitreux casse après un très faible allongement (rupture fragile). Au-dessus de T<sub>g</sub>, des chaînes libres glissent (déformation permanente), un réseau revient. Les durées et vitesses d’étirement ne sont pas prises en compte.</li>
      <li><strong>Solvant</strong> : le toluène est un bon solvant du PS et du caoutchouc naturel. Un polymère semi-cristallin (le polyéthylène par exemple) ne se dissout souvent qu’à chaud : ses cristaux doivent d’abord fondre.</li>
      <li><strong>Liaisons faibles</strong> : interactions de van der Waals, et liaisons hydrogène dans les polyamides par exemple. Plus elles sont fortes, plus il faut chauffer pour ramollir un thermoplastique.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Étirez le PS à 20 °C, puis à 130 °C : pourquoi casse-t-il dans un cas et pas dans l’autre ?</li>
        <li>Étirez la résine époxy à 20 °C puis à 200 °C : que change le passage au-dessus de T<sub>g</sub> ? Peut-on l’étirer autant que le caoutchouc ?</li>
        <li>Chauffez le caoutchouc : fond-il ? Que se passe-t-il au-delà de 200 °C ?</li>
        <li>Plongez les trois matériaux dans le toluène : classez-les du plus gonflé au moins gonflé. Qu’est-ce qui change d’un réseau à l’autre ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Thermoplastique : chaînes libres (liaisons faibles) ; ramollit à chaud, se remet en forme, se dissout dans un bon solvant.</li>
        <li>Élastomère : réseau lâche de chaînes souples ; grande déformation réversible ; gonfle dans un solvant.</li>
        <li>Thermodurcissable : réseau dense ; ne fond pas, se dégrade à très haute température ; gonfle à peine.</li>
      </ul>)}
    </Section>);
  const exploration = (
    <div className="sp-ex">
      <div className="sp-a" style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }} role="group" aria-label="Choix de l’essai">
          {[['chauffe', 'Chauffer'], ['etire', 'Étirer'], ['solvant', 'Plonger dans un solvant']].map(([k, t]) => <button key={k} onClick={() => choisirEssai(k)} aria-pressed={essai === k} style={stylePetitBouton(essai === k, '#334155')}>{t}</button>)}
        </div>
        {banc('explo')}
      </div>
      <div className="sp-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          {selMat()}
          {essai === 'etire' && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Température de l’essai
            <select value={Tetire} onChange={ev => { setTetire(Number(ev.target.value)); remettre(); }} style={{ ...champ, display: 'block', width: '100%' }}>{[20, 80, 130, 200].map(v => <option key={v} value={v}>{v} °C</option>)}</select></label>}
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>À gauche, l’éprouvette à notre échelle ; à droite, les mêmes chaînes vues de très près (pointillés gris : liaisons faibles ; traits rouges : nœuds covalents).</div>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .sp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .sp-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .sp-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .sp-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .sp-ex > .sp-a { grid-column: 1; grid-row: 1; } .sp-ex > .sp-c { grid-column: 2; grid-row: 1; } }
        .sp-vues { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); max-width: 680px; margin: 0 auto; width: 100%; }
        @media (min-width: 620px) { .sp-vues { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>De la structure aux propriétés : thermoplastique, élastomère, thermodurcissable</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Chaînes libres, réseau lâche ou réseau dense : chauffer, étirer, plonger dans un solvant, et relier ce qu’on voit aux chaînes.</div>
      {!enExplore && <div className={`sp-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'famille' ? suiviF : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
