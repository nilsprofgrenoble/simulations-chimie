import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { BLEU, VERT, ORANGE } from "./SonScenes";
import { SceneTubesBbt, SceneFormes, SceneDiagramme, SceneDeux, SvgCarteEgalite, SvgCarteDiagramme, SvgCarteCourbes, SvgCartePolyacide } from "./PredomStlScenes";
import * as P from "./predomStlModele";

// ====================================================
// SIM 148 — « Acides et bases : pH, pKa et prédominance » (TSTL SPCL, « Chimie et développement durable », Acides et bases).
//  Capacités (BO) : exprimer la constante d'acidité ; comparer la force de deux acides faibles à partir de leur pKa ; utiliser un diagramme de
//  distribution des espèces, y compris pour un polyacide.
//  Parcours 1 : quelle forme prédomine (bleu de bromothymol, puis acide éthanoïque). Parcours 2 : les polyacides.
//  Refaite le 22 déc. 2026 (avant : partie « distrib » d'AcidesBases.jsx, un seul graphique).
//  Notations (ordre d'apparition) : pH, pKa, AH et A⁻ (cas général), [ ] en mol/L, Ka.
// ====================================================
const SIM_ID = 148, CLES = ['ab-distrib-guide-v2', 'ab-distrib-guide-v2-p2'];
declarerDefis(SIM_ID, [['rapport', 'Calculer le rapport des deux formes à un pH donné'], ['espece', 'Trouver l’espèce prédominante']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Qui prédomine ?', '2. Les polyacides'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F = P.FAMILLES, pKa = <>p<em>K</em><sub>a</sub></>, pour = x => `${nbf(100 * x, 0)}${NB}%`, r1 = x => Math.round(x * 10) / 10;
const Cr = ({ e }) => <><mo>[</mo><mtext>{e}</mtext><mo>]</mo></>;
const F_KA = <Formule><msub><mi>K</mi><mi>a</mi></msub><mo>=</mo><mfrac><mrow><Cr e="A⁻"/><mo>×</mo><Cr e="H₃O⁺"/></mrow><mrow><Cr e="AH"/></mrow></mfrac></Formule>;
const F_R = <Formule><mfrac><mrow><Cr e="A⁻"/></mrow><mrow><Cr e="AH"/></mrow></mfrac><mo>=</mo><msup><mn>10</mn><mrow><mi>pH</mi><mo>−</mo><mi>p</mi><msub><mi>K</mi><mi>a</mi></msub></mrow></msup></Formule>;
// Les équilibres entre formes successives, toujours visibles
const Equation = ({ f }) => (
  <div style={{ fontSize: 16.5, fontWeight: 700, color: KIT.txt, textAlign: 'center', padding: '6px 8px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, lineHeight: 1.55 }}>
    {f.pKas.map((p, i) => <div key={p}><span style={{ whiteSpace: 'nowrap' }}><span style={{ color: f.coul[i] }}>{f.especes[i]}</span> + H₂O</span> <span style={{ whiteSpace: 'nowrap' }}>⇌ <span style={{ color: f.coul[i + 1] }}>{f.especes[i + 1]}</span> + H₃O⁺</span></div>)}
  </div>);

export function SimulationPredomStl() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sRa, nRa] = useCompteurDefi(), [sEs, nEs] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('ab-distrib-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [tube, setTube] = useState(0), [front, setFront] = useState(10), [phC, setPhC] = useState(2), [phP, setPhP] = useState(1), [phM, setPhM] = useState(2);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.3);
  const frC = P.fractions(F.etha, phC), frM = P.fractions(F.citr, phM);
  const P1 = [
    { id: 'tubes', titre: 'Un couple que l’on voit',
      texte: <>Le <strong>bleu de bromothymol</strong> existe sous deux formes : l’acide HIn, jaune, et sa base conjuguée In⁻, bleue. On en a mis quelques gouttes dans sept tubes de pH différents.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>Tube regardé : pH {nbf(P.PHS_BBT[tube], 1)}</div></>,
      tache: { type: 'action', ok: tube === 6, label: 'Aller au tube de pH 10', faire: () => setTube(6), consigne: 'Glissez la loupe du tube de pH 4 jusqu’à celui de pH 10.' } },
    { id: 'jaune', titre: 'À pH 4',
      texte: <>À pH{NB}4, le tube est jaune. À pH{NB}10, il est bleu. Presque toutes les molécules sont alors sous la même forme : on dit que cette forme <strong>prédomine</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle forme prédomine à pH 4 ?', ordreFixe: true, bonne: 1,
        options: ['La base In⁻', 'L’acide HIn', 'Aucune des deux'],
        expl: 'La solution est jaune : c’est la couleur de HIn. En milieu acide, c’est la forme acide qui prédomine.', indice: 'Regardez la couleur des boules dans la loupe.' } },
    { id: 'vert', titre: 'Le tube vert',
      texte: <>À pH{NB}7,1, le tube est vert. Il n’y a pourtant aucune molécule verte.</>,
      tache: { type: 'qcm', q: 'Pourquoi est-il vert ?', ordreFixe: true, bonne: 2,
        options: ['Une troisième forme, verte, apparaît', 'Le colorant est détruit à ce pH', 'Il y a autant de HIn que de In⁻'],
        expl: 'Jaune et bleu mélangés donnent du vert. Le pH pour lequel les deux formes sont à égalité est le pKₐ du couple : ici 7,1.', indice: 'Comptez les boules jaunes et les boules bleues.' } },
    { id: 'frontiere', titre: 'Tracer la frontière',
      retenirTitre: 'pH et pKa', retenir: <><SvgCarteEgalite/></>,
      texte: <>L’acide éthanoïque, celui du vinaigre, est incolore : on ne voit pas ses deux formes, mais la règle est la même. Son {pKa} vaut 4,8. On résume tout sur un axe : le <strong>diagramme de prédominance</strong>.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>Frontière placée à pH = {nbf(front, 1)}</div></>,
      tache: { type: 'action', ok: Math.abs(front - 4.8) < 0.11, label: 'Placer la frontière pour moi', faire: () => setFront(4.8), consigne: 'Glissez la frontière entre les deux formes au bon endroit.' } },
    { id: 'vinaigre', titre: 'Lire le diagramme',
      texte: <>Un vinaigre a un pH de 2,5 environ. Le sang a un pH de 7,4. Le {pKa} du couple CH₃COOH / CH₃COO⁻ vaut 4,8.</>,
      tache: { type: 'qcm', q: 'Sous quelle forme trouve-t-on surtout l’espèce ?', ordreFixe: true, bonne: 0,
        options: ['CH₃COOH dans le vinaigre, CH₃COO⁻ dans le sang', 'CH₃COO⁻ dans le vinaigre, CH₃COOH dans le sang', 'CH₃COOH dans le vinaigre et aussi dans le sang'],
        expl: '2,5 est inférieur à 4,8 : l’acide prédomine. 7,4 est supérieur à 4,8 : la base prédomine.', indice: 'Placez 2,5 puis 7,4 sur l’axe : de quel côté de la frontière tombent-ils ?' } },
    { id: 'rapport', titre: 'De combien ?',
      retenirTitre: 'Diagramme de prédominance', retenir: <><SvgCarteDiagramme/><ul style={ULS}><li>AH : l’acide ; A⁻ : sa base conjuguée.</li></ul></>,
      texte: <>La constante d’acidité s’écrit :{F_KA}On en tire le rapport des deux formes :{F_R}La solution est à pH = 5,8, et {pKa} = 4,8.</>,
      tache: { type: 'num', q: 'Combien de A⁻ pour une molécule AH ?', unite: '', vrai: 10, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['pH − pKₐ = 5,8 − 4,8 = 1.', '10^(1) = 10.'], pieges: [[1, 'C’est l’exposant : calculez 10 puissance 1.'], [0.1, 'Vous avez inversé : au-dessus du pKₐ, c’est la base qui prédomine.']],
        expl: '10 ions A⁻ pour 1 molécule AH. Une unité de pH au-dessus du pKₐ, et la base est déjà dix fois plus abondante.', indice: 'Calculez pH − pKₐ, puis 10 puissance ce nombre.' } },
    { id: 'courbes', titre: 'Les courbes de distribution',
      retenirTitre: 'Le rapport des deux formes', retenir: <>{F_R}<ul style={ULS}><li>Chaque unité de pH multiplie ce rapport par 10.</li></ul></>,
      texte: <>Le diagramme dit qui prédomine. Les <strong>courbes de distribution</strong> disent en quelle proportion.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>pH = {nbf(phC, 1)} · CH₃COOH : {pour(frC[0])} · CH₃COO⁻ : {pour(frC[1])}</div></>,
      tache: { type: 'action', ok: Math.abs(phC - 4.8) < 0.06, label: 'Aller au croisement', faire: () => setPhC(4.8), consigne: 'Glissez le pH jusqu’au point où les deux courbes se croisent.' } },
    { id: 'lire', titre: 'Lire un pourcentage',
      texte: <>Les courbes se croisent à 50{NB}%, pour pH = {pKa} = 4,8. On se place maintenant à pH = 5,2.</>,
      tache: { type: 'num', q: 'Pourcentage de CH₃COO⁻', unite: '%', vrai: 100 * P.fractions(F.etha, 5.2)[1], tol: 0.08, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['On suit le trait orange jusqu’à la courbe de CH₃COO⁻, puis on lit sur l’axe vertical : environ 72 %.'], pieges: [[28, 'Vous avez lu la courbe de l’acide CH₃COOH.']],
        expl: 'Environ 72 % de CH₃COO⁻, et donc 28 % de CH₃COOH : le total fait toujours 100 %.', indice: 'Prenez la courbe qui monte avec le pH : c’est celle de la base.' } },
    { id: 'force', titre: 'Comparer deux acides',
      retenirTitre: 'Courbes de distribution', retenir: <><SvgCarteCourbes/><ul style={ULS}><li>À chaque pH, la somme des pourcentages vaut 100{NB}%.</li></ul></>,
      texte: <>L’acide méthanoïque a un {pKa} de 3,8, l’acide éthanoïque un {pKa} de 4,8. On les place tous deux dans une solution de pH = 4,3.</>,
      tache: { type: 'qcm', q: 'Lequel est l’acide le plus fort ?', ordreFixe: true, bonne: 1,
        options: ['L’acide éthanoïque, de plus grand pKₐ', 'L’acide méthanoïque, de plus petit pKₐ', 'Les deux se valent au même pH'],
        expl: 'À pH 4,3, l’acide méthanoïque a déjà cédé la plupart de ses protons, pas l’acide éthanoïque. Plus le pKₐ est petit, plus l’acide est fort.', indice: 'Au même pH, lequel est surtout sous sa forme basique ?' } },
    { id: 'bilan1', titre: 'Le bilan',
      texte: <>Pour savoir quelle forme prédomine, on compare le pH au {pKa} : l’acide en dessous, la base au-dessus, autant des deux à égalité. Le parcours 2 s’attaque aux acides qui peuvent céder plusieurs protons, comme l’acide du citron.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'protons', titre: 'Trois protons à céder',
      texte: <>L’acide citrique du citron, noté H₃A, peut céder trois protons, l’un après l’autre. Chaque petite boule blanche est un proton.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>pH = {nbf(phP, 1)} · forme prédominante : {F.citr.especes[P.dominante(F.citr, phP)]}</div></>,
      tache: { type: 'action', ok: phP >= 8, label: 'Monter à pH 8,5', faire: () => setPhP(8.5), consigne: 'Augmentez le pH jusqu’à 8 au moins et regardez les protons partir.' } },
    { id: 'combien', titre: 'Compter les formes',
      texte: <>En montant de pH{NB}1 à pH{NB}8, on a vu défiler H₃A, H₂A⁻, HA²⁻ puis A³⁻.</>,
      tache: { type: 'qcm', q: 'Combien de pKₐ possède l’acide citrique ?', ordreFixe: true, bonne: 0,
        options: ['Trois : un par proton cédé', 'Quatre : un par forme observée', 'Un seul : c’est un seul acide'],
        expl: 'Chaque proton cédé correspond à un couple, donc à un pKₐ : 3,1 puis 4,8 puis 6,4. Ce sont les trois frontières du diagramme.', indice: 'Combien de frontières faut-il pour séparer quatre zones ?' } },
    { id: 'citron', titre: 'Dans un jus de citron',
      retenirTitre: 'Les polyacides', retenir: <><SvgCartePolyacide/><ul style={ULS}><li>Entre deux {pKa} voisins, une seule forme prédomine.</li></ul></>,
      texte: <>Un jus de citron a un pH de 2,3. Les {pKa} de l’acide citrique sont 3,1 ; 4,8 et 6,4.</>,
      tache: { type: 'qcm', q: 'Quelle forme prédomine dans le jus ?', ordreFixe: true, bonne: 2,
        options: ['H₂A⁻', 'A³⁻', 'H₃A', 'HA²⁻'],
        expl: '2,3 est inférieur au premier pKₐ : l’acide a gardé ses trois protons.', indice: 'De quel côté de la première frontière, 3,1, se trouve-t-on ?' } },
    { id: 'limonade', titre: 'Dans une limonade',
      texte: <>Dans une limonade, l’acide citrique est mélangé à un peu de citrate. Le pH vaut 4,0. Les {pKa} sont 3,1 ; 4,8 et 6,4.</>,
      tache: { type: 'qcm', q: 'Quelle forme prédomine ?', ordreFixe: true, bonne: 1,
        options: ['H₃A', 'H₂A⁻', 'HA²⁻', 'A³⁻'],
        expl: '4,0 est compris entre 3,1 et 4,8 : l’acide a cédé un seul proton.', indice: 'Entre quels pKₐ se trouve 4,0 ?' } },
    { id: 'maximum', titre: 'Le maximum de H₂A⁻',
      texte: <>Une forme intermédiaire apparaît, passe par un maximum, puis disparaît.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>pH = {nbf(phM, 1)} · H₂A⁻ : {pour(frM[1])}</div></>,
      tache: { type: 'action', ok: Math.abs(phM - 3.95) < 0.16, label: 'Aller au maximum', faire: () => setPhM(4), consigne: 'Glissez le pH jusqu’au maximum de la courbe de H₂A⁻.' } },
    { id: 'milieu', titre: 'Où est ce maximum ?',
      texte: <>H₂A⁻ est maximale vers pH = 4,0 et n’atteint que 78{NB}%. Les deux {pKa} qui l’encadrent sont 3,1 et 4,8.</>,
      tache: { type: 'qcm', q: 'Pourquoi n’atteint-elle jamais 100 % ?', ordreFixe: true, bonne: 0,
        options: ['Ses deux pKₐ sont trop proches', 'Il n’y a pas assez d’acide citrique', 'Le pH de l’eau l’en empêche toujours'],
        expl: 'Quand H₂A⁻ se forme, elle commence déjà à céder son proton suivant. Le maximum se trouve au milieu des deux pKₐ : frac(3,1 + 4,8|2) ≈ 4,0.', indice: 'Au maximum de H₂A⁻, quelles autres formes sont encore présentes ?' } },
    { id: 'sang', titre: 'Dans le sang',
      texte: <>Le dioxyde de carbone rejeté par nos cellules se dissout dans le sang, de pH = 7,4. Il s’y trouve sous trois formes : CO₂,H₂O, puis HCO₃⁻, puis CO₃²⁻. Les {pKa} valent 6,4 et 10,3.</>,
      tache: { type: 'qcm', q: 'Sous quelle forme circule-t-il surtout ?', ordreFixe: true, bonne: 2,
        options: ['CO₂,H₂O', 'CO₃²⁻', 'HCO₃⁻'],
        expl: '7,4 est compris entre 6,4 et 10,3 : l’ion hydrogénocarbonate HCO₃⁻ prédomine. C’est l’un des tampons du sang.', indice: 'Situez 7,4 par rapport à 6,4 et à 10,3.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Un polyacide a un {pKa} par proton qu’il peut céder. Sur l’axe des pH, ces {pKa} sont les frontières entre ses formes : plus le pH monte, plus l’espèce perd de protons. En exploration, suivez les formes de l’acide phosphorique ou comparez deux acides.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]) || !!(guide.verifs && guide.verifs[idx] && ETAPES[idx].tache && guide.reps[idx] === ETAPES[idx].tache.bonne);
  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  const eq = f => !etroit && <Equation key="e" f={f}/>;
  const dia = (f, o) => <div key="d"><SceneDiagramme f={f} etroit={etroit} {...o}/></div>;
  const dia2 = (f, o) => <div key="d2"><SceneDiagramme f={f} etroit={etroit} {...o}/></div>;
  const formes = (f, ph, o = {}) => <div key="f"><SceneFormes f={f} ph={ph} t={tg} etroit={etroit} {...o}/></div>;
  const sceneP1 = () => {
    if (idE === 'tubes') return pile(eq(F.bbt), <div key="t"><SceneTubesBbt rang={tube} setRang={setTube} t={tg} etroit={etroit} invite={tube === 0}/></div>);
    if (idE === 'jaune' || idE === 'vert') return pile(eq(F.bbt), <div key="t"><SceneTubesBbt rang={idE === 'jaune' ? 0 : 3} t={tg} etroit={etroit}/></div>);
    if (idE === 'frontiere') return pile(eq(F.etha), dia(F.etha, { frontiere: front, setFrontiere: setFront, invite: front === 10 }), !etroit && formes(F.etha, 4.8, { titre: 'à pH = 4,8' }));
    if (idE === 'vinaigre') return pile(eq(F.etha), dia(F.etha, reussie ? { ph: 2.5 } : {}), reussie && !etroit && dia2(F.etha, { ph: 7.4 }));
    if (idE === 'rapport') return pile(eq(F.etha), (!etroit || !reussie) && dia(F.etha, { ph: 5.8 }), reussie && formes(F.etha, 5.8));
    if (idE === 'courbes') return pile(eq(F.etha), dia(F.etha, { courbes: true, ph: phC, setPh: setPhC, invite: phC === 2 }), !etroit && formes(F.etha, phC));
    if (idE === 'lire') return pile(eq(F.etha), dia(F.etha, { courbes: true, ph: 5.2 }));
    return pile(<div key="2"><SceneDeux a={F.form} b={F.etha} ph={4.3} lus={reussie || idE === 'bilan1'} etroit={etroit}/></div>);
  };
  const sceneP2 = () => {
    if (idE === 'protons') return pile(eq(F.citr), !etroit && formes(F.citr, phP), dia(F.citr, { ph: phP, setPh: setPhP, invite: phP === 1 }));
    if (idE === 'combien') return pile(eq(F.citr), formes(F.citr, 4.8));
    if (idE === 'citron' || idE === 'limonade') { const ph = idE === 'citron' ? 2.3 : 4; return pile(eq(F.citr), (!etroit || !reussie) && dia(F.citr, reussie ? { ph } : {}), reussie && formes(F.citr, ph)); }
    if (idE === 'maximum') return pile(dia(F.citr, { courbes: true, ph: phM, setPh: setPhM, invite: phM === 2 }), !etroit && formes(F.citr, phM));
    if (idE === 'milieu') return pile(dia(F.citr, { courbes: true, ph: 4 }), !etroit && formes(F.citr, 4));
    if (idE === 'sang') return pile(eq(F.carb), (!etroit || !reussie) && dia(F.carb, reussie ? { ph: 7.4 } : {}), reussie && formes(F.carb, 7.4));
    return pile(dia(F.citr, { courbes: true }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('formes'), [xf, setXf] = useState({ cle: 'phos', ph: 5 }), [xd, setXd] = useState({ a: 'form', b: 'ammo', ph: 7 }), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.3), fX = F[xf.cle], frX = P.fractions(fX, xf.ph), dX = P.dominante(fX, xf.ph);
  const majF = f => { setBouge(true); setXf(o => ({ ...o, ...f })); }, majD = f => { setBouge(true); setXd(o => ({ ...o, ...f })); };
  const aide = <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Glissez le pH le long de l’axe.</div>;
  const choix = (nom, valeur, cles, agir) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={valeur} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{cles.map(k => <option key={k} value={k}>{F[k].nom} (pKa {F[k].pKas.map(p => nbf(p, 1)).join(' ; ')})</option>)}</select></label>;
  const reglePh = (ph, agir) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>pH de la solution : {nbf(ph, 1)}<input type="range" aria-label="pH de la solution" min={0} max={14} step={0.1} value={ph} onChange={ev => agir(r1(+ev.target.value))} style={{ width: '100%', minHeight: 36 }}/></label>;
  const exploFormes = () => (
    <div className="ps-ex">
      <div className="ps-col">
        <Equation f={fX}/>
        <div><SceneDiagramme f={fX} courbes lus ph={xf.ph} setPh={ph => majF({ ph })} etroit={etroit} invite={!bouge}/></div>
        {aide}
      </div>
      <div className="ps-col">
        <div><SceneFormes f={fX} ph={xf.ph} t={tx} etroit={etroit} pourcents/></div>
        <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>{choix('Espèce', xf.cle, ['phos', 'citr', 'carb', 'etha', 'ammo', 'bbt'], cle => majF({ cle }))}{reglePh(xf.ph, ph => majF({ ph }))}</div>
        <div style={{ ...styleBoite, ...lbl, fontSize: 14 }} role="status">{fX.pKas.some(p => Math.abs(p - xf.ph) < 0.05) ? 'Le pH est égal à un pKa : deux formes sont à égalité.' : <>Forme prédominante : <strong style={{ color: fX.coul[dX] }}>{fX.especes[dX]}</strong>, à {pour(frX[dX])}.{frX[dX] < 0.91 ? ' Une autre forme est encore bien présente : le pH est proche d’un pKa.' : ''}</>}</div>
      </div>
    </div>);
  const exploDeux = () => (
    <div className="ps-ex">
      <div className="ps-col">
        <div><SceneDeux a={F[xd.a]} b={F[xd.b]} ph={xd.ph} setPh={ph => majD({ ph })} lus etroit={etroit} invite={!bouge}/></div>
        {aide}
      </div>
      <div className="ps-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>{choix('Premier acide', xd.a, ['form', 'etha', 'bbt', 'ammo'], a => majD({ a }))}{choix('Second acide', xd.b, ['form', 'etha', 'bbt', 'ammo'], b => majD({ b }))}{reglePh(xd.ph, ph => majD({ ph }))}</div>
        <div style={styleBoite} role="status">{[xd.a, xd.b].map((k, i) => <LigneMesure key={i} nom={`${F[k].especes[1]} pour une espèce ${F[k].especes[0]}`} valeur={(x => (x >= 1000 ? 'plus de 1 000' : x < 0.001 ? 'moins de 0,001' : nbf(x, x >= 10 ? 0 : x >= 1 ? 1 : 3)))(P.rapport(F[k].pKas[0], xd.ph))} couleur={F[k].coul[1]}/>)}
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{xd.a === xd.b ? 'Choisissez deux acides différents pour les comparer.' : `L’acide le plus fort est celui de plus petit pKa : ${F[xd.a].pKas[0] < F[xd.b].pKas[0] ? F[xd.a].nom : F[xd.b].nom}.`}</div></div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('espece'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ g, d: g === 'rapport' ? P.defiRapport() : P.defiEspece(), rep: '', choix: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const maj = f => setDefi(o => ({ ...o, ...f, verifie: false }));
  const g = defi && defi.g, d = defi && defi.d, fD = d && F[d.cle], gagne = defi && defi.verifie && defi.ok;
  const nbR = x => nbf(x, x >= 1 ? 0 : x === 0.01 ? 2 : 1);
  const verifier = () => {
    let ok, msg;
    if (g === 'rapport') {
      const x = lireNombre(defi.rep), pres = v => isFinite(x) && Math.abs(x / v - 1) <= 0.06; ok = pres(d.vrai);
      msg = ok ? `✓ Juste : ${nbR(d.vrai)}.` : !isFinite(x) ? 'Écrivez un nombre, par exemple 5 ou 0,2.' : pres(1 / d.vrai) ? `Vous avez inversé le rapport : le pH est ${d.ecart > 0 ? 'supérieur' : 'inférieur'} au pKa, donc ${d.ecart > 0 ? 'la base' : 'l’acide'} doit prédominer.` : Math.abs(x - d.ecart) < 0.02 ? 'C’est l’écart pH − pKa. Il reste à calculer 10 puissance ce nombre.' : 'Calculez pH − pKa, puis 10 puissance ce nombre.';
    } else {
      const k = +defi.choix; ok = k === d.k;
      msg = ok ? `✓ Juste : à pH ${nbf(d.ph, 1)}, ${fD.especes[d.k]} prédomine.` : `${fD.especes[k]} prédomine à un pH plus ${k > d.k ? 'grand' : 'petit'}.`;
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (g === 'rapport' ? nRa : nEs)(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['espece', 'Espèce prédominante'], ['rapport', 'Rapport des deux formes']].map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {g === 'rapport' ? 'le rapport des deux formes' : 'quelle forme prédomine ?'}</div>
    {g === 'rapport' ? <div style={{ ...lbl, marginBottom: 8 }}>Une solution contient le couple {fD.especes[0]} / {fD.especes[1]}, de {pKa} = {nbf(fD.pKas[0], 1)}. Son pH vaut <strong>{nbf(d.ph, 1)}</strong>. Combien y a-t-il de {fD.especes[1]} pour une espèce {fD.especes[0]} ? Un seul chiffre significatif suffit.
      <div style={{ marginTop: 8 }}><label style={{ fontWeight: 700 }}>Rapport : <input inputMode="decimal" aria-label="Rapport des deux formes" value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} style={{ ...champ, width: 110 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/></label></div></div>
      : <div style={{ ...lbl, marginBottom: 8 }}>Une solution contient {fD.nom === 'acide citrique' || fD.nom === 'acide phosphorique' ? `l’${fD.nom}` : `le ${fD.nom}`} et ses bases. Son pH vaut <strong>{nbf(d.ph, 1)}</strong>.
        <div style={{ fontWeight: 700, margin: '8px 0 6px' }}>Quelle forme prédomine ?</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{fD.especes.map((e, k) => <button key={e} type="button" onClick={() => maj({ choix: String(k) })} aria-pressed={defi.choix === String(k)} style={{ ...stylePetitBouton(defi.choix === String(k), BLEU), minHeight: 44, minWidth: 72 }}>{e}</button>)}</div></div>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{g === 'rapport' ? <>Le rapport vaut 10 puissance (pH − {pKa}). Repère utile : 10 puissance 0,3 fait environ 2.</> : <>Placez le pH sur l’axe : entre quelles frontières tombe-t-il ?</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} disabled={g === 'espece' && !defi.choix} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!(g === 'rapport' ? defi.rep.trim() : defi.choix)} key={defi.msg}>
      {g === 'rapport' ? <div>pH − {pKa} = {nbf(d.ph, 1)} − {nbf(fD.pKas[0], 1)} = {nbf(d.ecart, Number.isInteger(d.ecart) ? 0 : 1)}. Le rapport vaut 10<sup>{nbf(d.ecart, Number.isInteger(d.ecart) ? 0 : 1).replace('-', '−')}</sup> = <strong>{nbR(d.vrai)}</strong> environ.</div>
        : g === 'espece' && <div>{d.k === 0 ? `${nbf(d.ph, 1)} est inférieur au premier pKa, ${nbf(fD.pKas[0], 1)}` : d.k === fD.pKas.length ? `${nbf(d.ph, 1)} est supérieur au dernier pKa, ${nbf(fD.pKas.at(-1), 1)}` : `${nbf(d.ph, 1)} est compris entre ${nbf(fD.pKas[d.k - 1], 1)} et ${nbf(fD.pKas[d.k], 1)}`} : <strong>{fD.especes[d.k]}</strong> prédomine.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => d && pile(<Equation key="e" f={fD}/>, dia(fD, gagne ? { ph: d.ph } : {}), gagne && formes(fD, d.ph));

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>{pKa}</strong> : valeurs à 25{NB}°C, arrondies au dixième, proches de celles des tables.</li>
      <li><strong>Solutions diluées</strong> : on confond activités et concentrations. Dans un liquide salé comme le sang, à 37{NB}°C, le premier {pKa} du dioxyde de carbone est un peu plus petit, 6,1. La conclusion ne change pas.</li>
      <li><strong>Prédominer</strong> : être la forme la plus abondante. Près d’un {pKa}, l’autre forme reste donc bien présente.</li>
      <li><strong>Loupe</strong> : 25 molécules dessinées dans les proportions calculées, arrondies à une molécule près. Une forme rare peut donc ne pas apparaître.</li>
      <li><strong>Couleurs</strong> : celles des tubes imitent le bleu de bromothymol. Celles des autres espèces servent seulement à les distinguer.</li>
      <li><strong>Jus de citron, limonade, vinaigre</strong> : valeurs de pH courantes, données comme ordres de grandeur.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : les polyacides</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ps-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ps-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .ps-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ps-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .ps-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ps-ex > *, .ps-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>pH, pKa et prédominance</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="ps-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={g === 'rapport' ? sRa : sEs}/></div> : <div/>}
        <div>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['formes', 'Suivre les formes'], ['deux', 'Comparer deux acides']]}/></div>
        {vue === 'formes' ? exploFormes() : exploDeux()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'formes' ? <>
            <li>L’acide phosphorique : à quel pH H₂PO₄⁻ et HPO₄²⁻ sont-ils à égalité ?</li>
            <li>Pourquoi H₂PO₄⁻ atteint-elle presque 100{NB}%, et pas H₂A⁻ de l’acide citrique ?</li>
            <li>Dans l’eau de mer, de pH 8,1, sous quelle forme trouve-t-on le dioxyde de carbone dissous ?</li></> : <>
            <li>Existe-t-il un pH pour lequel les deux acides sont surtout sous leur forme basique ?</li>
            <li>De combien le rapport des deux formes change-t-il quand le pH augmente de 1 ?</li>
            <li>Avec l’acide méthanoïque et l’ion ammonium, dans quelle zone de pH les formes prédominantes sont-elles HCOO⁻ et NH₄⁺ ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_R}<ul style={ULS}><li>pH inférieur au {pKa} : l’acide prédomine. pH supérieur : la base prédomine.</li><li>Plus le {pKa} est petit, plus l’acide est fort.</li><li>Un polyacide a un {pKa} par proton cédé.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
