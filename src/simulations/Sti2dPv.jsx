import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dPvModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneMaison, ScenePhoton, nomCouleur, SceneCircuit, SceneBilanPv, SceneChauffe, CartePhoton, CarteConversion, CartePoint, CarteMax, CarteThermique } from "./Sti2dPvScenes";

// ====================================================
// SIM 485 — « Panneaux solaires : photon, point de fonctionnement et rendement » (Tle STI2D, chapitre « Énergie transportée par la lumière »).
//  Capacités, modèle et valeurs : en-tête de sti2dPvModele.js. Fil : une maison inventée avec un panneau photovoltaïque et un chauffe-eau solaire.
//  Notations (ordre d'apparition) : h, f, ΔE (photon), U, I, R, P, E (irradiance), S, η, m, c, Δθ, Δt, Q.
// ====================================================
const { NB, nbf, sci, RES, txtR, PANNEAU, PARCOURS, CHAUFFE } = M;
const SIM_ID = 485, CLE = 'sti2-pv-p1';
declarerDefis(SIM_ID, [['photon', 'Énergie d’un photon'], ['point', 'Point de fonctionnement et rendement d’un panneau'], ['thermique', 'Rendement d’un chauffe-eau solaire']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_PH = <Formule><mi>ΔE</mi><mo>=</mo><mi>h</mi><mo>×</mo><mi>f</mi></Formule>;
const F_P = <Formule><mi>P</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;
const F_R = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>P</mi><mtext>utile</mtext></msub><mrow><mi>E</mi><mo>×</mo><mi>S</mi></mrow></mfrac></Formule>;
const F_Q = <Formule><mi>Q</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>c</mi><mo>×</mo><mi>Δθ</mi></Formule>;
const F_PU = <Formule><msub><mi>P</mi><mtext>utile</mtext></msub><mo>=</mo><mfrac><mi>Q</mi><mi>Δt</mi></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-pv) { max-height: 48vh; } [data-scene-haut] .sp-pv svg { max-height: 43vh; } }';
const Curseur = ({ nom, texte, v, min, max, pas, f, dire }) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" min={min} max={max} step={pas} value={v} aria-label={nom} aria-valuetext={dire || texte} onChange={ev => f(Number(ev.target.value))} style={{ width: '100%', minHeight: 34 }}/></label>;
const CurseurR = ({ i, set }) => <Curseur nom="Résistance branchée" texte={txtR(RES[i])} v={i} min={0} max={RES.length - 1} pas={1} f={set}/>;

export function SimulationPvSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const ref = useRef(null), etroit = useEtroit(ref, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [lam, setLam] = useState(650), [iR, setIR] = useState(RES.indexOf(10)), [essais, setEssais] = useState([RES.indexOf(10)]), [iM, setIM] = useState(RES.indexOf(1));
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 30);
  const bouge = i => { setIR(i); setEssais(e => (e.includes(i) ? e : [...e, i])); };
  const vuCourt = essais.includes(0), vuOuvert = essais.includes(RES.length - 1), okTrace = vuCourt && vuOuvert && essais.length >= 5;
  const Pmax = M.pointMax(PARCOURS.E).P, qM = M.point(PARCOURS.E, RES[iM]), okMax = qM.P >= 0.98 * Pmax;
  const Pu = M.puissanceUtile(CHAUFFE.m, CHAUFFE.t1 - CHAUFFE.t0, CHAUFFE.dt), Prth = CHAUFFE.E * CHAUFFE.S;
  const ETAPES = [
    { id: 'maison', titre: 'Deux capteurs sur un toit',
      texte: <>Cette maison porte deux capteurs solaires qui se ressemblent. Le <strong>panneau A</strong> alimente une lampe. Le <strong>capteur B</strong> est parcouru par de l’eau, qui va ensuite dans un ballon.</>,
      tache: { type: 'qcm', q: 'Quelle forme d’énergie utile chacun fournit-il ?', ordreFixe: true, bonne: 1,
        options: ['A : de la chaleur ; B : de l’électricité', 'A : de l’électricité ; B : de la chaleur', 'A : de la lumière ; B : de l’électricité'],
        expl: 'Le panneau A réalise une conversion photovoltaïque : la lumière devient de l’électricité. Le capteur B réalise une conversion photothermique : la lumière chauffe l’eau.',
        indice: 'Que reçoit la lampe ? Que reçoit le ballon ?' } },
    { id: 'photon', titre: 'La lumière arrive par paquets',
      texte: <>La lumière transporte son énergie par petits paquets, les <strong>photons</strong>. Chaque couleur a sa fréquence f. L’énergie ΔE d’un photon vaut :{F_PH}h est la constante de Planck, h{NB}={NB}6,63{NB}×{NB}10⁻³⁴{NB}J·s.<Curseur nom="Longueur d’onde" texte={`${nbf(lam)} nm (${nomCouleur(lam)})`} v={lam} min={380} max={750} pas={5} f={setLam}/></>,
      tache: { type: 'action', ok: lam <= 480, consigne: lam <= 480 ? 'Du rouge au bleu, la fréquence augmente, et l’énergie de chaque photon augmente avec elle.' : 'Allez vers le bleu et observez la barre d’énergie.' } },
    { id: 'energie', titre: 'L’énergie d’un photon bleu',
      texte: <>Un photon bleu a une fréquence <strong>f{NB}={NB}6,5{NB}×{NB}10¹⁴{NB}Hz</strong>.{F_PH}h{NB}={NB}6,63{NB}×{NB}10⁻³⁴{NB}J·s.</>,
      tache: { type: 'num', q: 'Énergie ΔE de ce photon', unite: 'J', vrai: M.energiePhoton(6.5e14), tol: 0.02, affiche: v => sci(v), aide: 'Pour écrire 4\u00a0×\u00a010⁻¹⁹, tapez 4e-19.',
        calcul: () => ['ΔE = h × f', 'ΔE = 6,63 × 10⁻³⁴ × 6,5 × 10¹⁴ = 4,3 × 10⁻¹⁹ J'],
        pieges: [[6.5e14 / 6.63e-34, 'On multiplie h par f, on ne divise pas.'], [6.63e-34 / 6.5e14, 'On multiplie h par f, on ne divise pas.'], [4.31e-20, 'Il y a une erreur d’un facteur 10 sur les puissances de 10.'], [4.31e-18, 'Il y a une erreur d’un facteur 10 sur les puissances de 10.']],
        expl: 'C’est une énergie minuscule. Une lampe en envoie des milliards de milliards chaque seconde.', indice: 'Multipliez h par f. Les exposants s’additionnent : −34 + 14.' } },
    { id: 'intensite', titre: 'Plus de lumière, même couleur',
      retenirTitre: 'Photon', retenir: <CartePhoton/>,
      texte: <>Le Soleil sort d’un nuage : le panneau reçoit <strong>plus de lumière</strong>, de la même couleur qu’avant.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui change ?', ordreFixe: true, bonne: 2,
        options: ['Chaque photon transporte plus d’énergie', 'La fréquence des photons augmente', 'Il arrive plus de photons par seconde'],
        expl: 'L’énergie d’un photon ne dépend que de sa fréquence, donc de sa couleur. Une lumière plus intense, c’est davantage de photons par seconde.',
        indice: 'Regardez la formule ΔE = h × f : qu’est-ce qui n’a pas changé ?' } },
    { id: 'conversion', titre: 'Le bilan d’un panneau',
      texte: <>Le panneau A reçoit les photons. Une partie de leur énergie devient de l’électricité, envoyée à la maison.</>,
      tache: { type: 'qcm', q: 'Que devient le reste ?', ordreFixe: true, bonne: 0,
        options: ['De la chaleur dans le panneau, et des reflets', 'Une réserve gardée dans le panneau pour la nuit', 'Rien : l’énergie en trop disparaît'],
        expl: 'L’énergie se conserve. Le reste chauffe le panneau ou repart en reflets. Un panneau ne stocke pas : il faut une batterie pour cela.',
        indice: 'L’énergie ne disparaît jamais.' } },
    { id: 'caracteristique', titre: 'La carte d’identité du panneau',
      retenirTitre: 'Deux conversions', retenir: <CarteConversion/>,
      texte: <>Branchons le panneau sur une résistance réglable, sous <strong>800{NB}W/m²</strong>. Changez la résistance et laissez des points sur le graphique, jusqu’aux deux extrémités : <strong>0{NB}Ω</strong> (un simple fil) et le <strong>circuit ouvert</strong>.<CurseurR i={iR} set={bouge}/></>,
      tache: { type: 'action', ok: okTrace, consigne: okTrace ? 'Les points dessinent la caractéristique intensité-tension du panneau.' : !vuCourt ? 'Essayez 0 Ω, le bout gauche du curseur.' : !vuOuvert ? 'Essayez le circuit ouvert, le bout droit du curseur.' : 'Essayez encore quelques résistances entre les deux.' } },
    { id: 'extremes', titre: 'Les deux extrémités',
      texte: <>Avec un fil (R{NB}={NB}0{NB}Ω), la tension est <strong>nulle</strong> et l’intensité vaut 7,2{NB}A : c’est le <strong>courant de court-circuit</strong>. En circuit ouvert, l’intensité est <strong>nulle</strong> et la tension vaut 36,6{NB}V : c’est la <strong>tension à vide</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle puissance le panneau fournit-il à ces deux points ?', ordreFixe: true, bonne: 1,
        options: ['La puissance maximale aux deux points', 'Une puissance nulle aux deux points', 'Plus au court-circuit, moins à vide'],
        expl: 'La puissance électrique vaut P = U × I. Au court-circuit U = 0, à vide I = 0 : dans les deux cas le produit est nul.',
        indice: 'Rappel : P = U × I.' } },
    { id: 'point', titre: 'Le point de fonctionnement',
      texte: <>Le panneau alimente maintenant un radiateur de <strong>R{NB}={NB}2{NB}Ω</strong>. La droite bleue est la caractéristique de la résistance :<Formule><mi>I</mi><mo>=</mo><mfrac><mi>U</mi><mi>R</mi></mfrac></Formule>Le point de fonctionnement est au croisement des deux courbes. On y lit <strong>U{NB}={NB}14,4{NB}V</strong> et <strong>I{NB}={NB}7,2{NB}A</strong>.</>,
      tache: { type: 'num', q: 'Puissance électrique P fournie au radiateur', unite: 'W', vrai: 103.7, tol: 0.03, affiche: v => nbf(v, 0),
        calcul: () => ['P = U × I', 'P = 14,4 × 7,2 = 104 W'],
        pieges: [[2, 'On multiplie la tension par l’intensité.'], [14.4 / 7.2, 'On multiplie U par I, on ne divise pas.'], [21.6, 'On multiplie, on n’ajoute pas.']],
        expl: 'Le panneau pourrait fournir beaucoup plus : ce radiateur ne le fait pas travailler au mieux.', indice: 'Au point de fonctionnement : P = U × I.' } },
    { id: 'maximum', titre: 'Trouver la puissance maximale',
      retenirTitre: 'Point de fonctionnement', retenir: <CartePoint/>,
      texte: <>La courbe verte montre la puissance. Réglez la résistance pour que le panneau fournisse <strong>le plus de puissance possible</strong>.<CurseurR i={iM} set={setIM}/></>,
      tache: { type: 'action', ok: okMax, consigne: okMax ? 'Le panneau fournit environ 209 W, au coude de la courbe.' : qM.U < 31 ? 'La puissance monte encore. Augmentez la résistance.' : 'Vous avez dépassé le maximum : diminuez la résistance.' } },
    { id: 'rendement', titre: 'Le rendement du panneau',
      texte: <>Au mieux, le panneau fournit <strong>P{NB}={NB}210{NB}W</strong>. Sa surface est <strong>S{NB}={NB}1,5{NB}m²</strong> et l’irradiance <strong>E{NB}={NB}800{NB}W/m²</strong> : il reçoit E{NB}×{NB}S de lumière.{F_R}</>,
      tache: { type: 'num', q: 'Rendement η, en nombre décimal', unite: '(sans unité)', vrai: 210 / 1200, tol: 0.02, affiche: v => nbf(v, 3),
        calcul: () => ['Puissance reçue : E × S = 800 × 1,5 = 1200 W', 'η = frac(210|1200) = 0,175'],
        pieges: [[17.5, 'C’est la valeur en pourcentage : écrivez-la en nombre décimal.'], [1200 / 210, 'Le quotient est inversé.'], [210 / 800, 'Il faut aussi tenir compte de la surface.'], [990, 'C’est la puissance perdue, en watts.']],
        expl: 'Environ 18\u00a0% : c’est l’ordre de grandeur des panneaux vendus aujourd’hui.', indice: 'Calculez d’abord la puissance reçue, E × S.' } },
    { id: 'nuage', titre: 'Un nuage passe',
      retenirTitre: 'Puissance et rendement', retenir: <CarteMax/>,
      texte: <>L’irradiance tombe de 800 à <strong>400{NB}W/m²</strong>. La courbe en pointillés gris est l’ancienne.</>,
      tache: { type: 'qcm', q: 'Comment la courbe a-t-elle changé ?', ordreFixe: true, bonne: 3,
        options: ['La tension à vide est divisée par deux', 'Rien n’a changé, seule la couleur diffère', 'La tension et l’intensité sont divisées par deux', 'Le courant est divisé par deux, la tension baisse peu'],
        expl: 'Deux fois moins de photons : le courant de court-circuit est divisé par deux. La tension à vide ne baisse que de 36,6 à 35,2 V. La puissance maximale est à peu près divisée par deux.',
        indice: 'Comparez où les deux courbes touchent l’axe I, puis l’axe U.' } },
    { id: 'chaleur', titre: 'Le chauffe-eau : la chaleur gagnée',
      texte: <>Le capteur B chauffe <strong>{CHAUFFE.m}{NB}kg</strong> d’eau (un ballon de {CHAUFFE.m}{NB}L) de {CHAUFFE.t0} à {CHAUFFE.t1}{NB}°C en <strong>4,0{NB}h</strong>. La chaleur gagnée par l’eau est Q, avec c{NB}={NB}4180{NB}J/(kg·°C), puis la puissance utile :{F_Q}{F_PU}</>,
      tache: { type: 'num', q: 'Puissance utile du capteur', unite: 'W', vrai: Pu, tol: 0.03, affiche: v => nbf(v, 0),
        calcul: () => ['Q = m × c × Δθ = 150 × 4180 × 20 = 1,25 × 10⁷ J', 'Δt = 4,0 × 3600 = 14400 s', 'P = frac(Q|Δt) = frac(1,25 × 10⁷|14400) = 871 W'],
        pieges: [[Pu * 3600, 'La durée doit être en secondes : 4 h = 14 400 s.'], [1.254e7, 'C’est la chaleur Q en joules. Divisez-la par la durée.'], [1.254e7 / 4, 'La durée doit être en secondes : 4 h = 14 400 s.'], [Pu * 35 / 20, 'Δθ est l’écart de température : 35 − 15.']],
        expl: 'Environ 870 W pendant quatre heures.', indice: 'Calculez Q, convertissez 4 h en secondes, puis divisez.' } },
    { id: 'rendth', titre: 'Le rendement photothermique',
      retenirTitre: 'Capteur thermique', retenir: <CarteThermique/>,
      texte: <>Le capteur B a une surface <strong>S{NB}={NB}2,0{NB}m²</strong> et reçoit <strong>E{NB}={NB}800{NB}W/m²</strong>. Il fournit à l’eau une puissance utile de <strong>871{NB}W</strong>.</>,
      tache: { type: 'num', q: 'Rendement photothermique, en nombre décimal', unite: '(sans unité)', vrai: Pu / Prth, tol: 0.03, affiche: v => nbf(v, 2),
        calcul: () => ['Puissance reçue : E × S = 800 × 2,0 = 1600 W', 'η = frac(871|1600) = 0,54'],
        pieges: [[54, 'C’est la valeur en pourcentage : écrivez-la en nombre décimal.'], [1600 / 871, 'Le quotient est inversé.'], [871 / 800, 'Il faut aussi tenir compte de la surface du capteur.']],
        expl: 'Le capteur thermique transforme environ la moitié de la lumière en chaleur utile, contre moins d’un cinquième pour le panneau photovoltaïque. Mais il ne fournit pas d’électricité.', indice: 'La puissance utile se place au numérateur, E × S au dénominateur.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Sur le même toit, deux conversions de la même lumière :
        <ul style={ULS}><li>un photon transporte ΔE{NB}={NB}h{NB}×{NB}f ;</li><li>le panneau A fournit de l’électricité, au mieux 210{NB}W ({nbf(0.175 * 100, 1)}{NB}%) ;</li><li>le capteur B chauffe l’eau, avec un rendement de 54{NB}% ;</li><li>le point de fonctionnement dépend de ce qu’on branche sur le panneau.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : changez le soleil, la résistance, la taille du capteur.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-pv"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'maison') return boite(<SceneMaison t={tg} etroit={etroit} revele={reussi}/>);
    if (idE === 'photon') return boite(<ScenePhoton lambda={lam} t={tg} etroit={etroit}/>);
    if (idE === 'energie') return boite(<ScenePhoton lambda={460} t={tg} etroit={etroit} valeurs={reussi}/>);
    if (idE === 'intensite') return boite(<ScenePhoton lambda={460} n={reussi ? 6 : 2} t={tg} etroit={etroit} valeurs={false}/>);
    if (idE === 'conversion') return boite(<SceneBilanPv recue={1200} utile={210} revele={reussi} t={tg} etroit={etroit}/>);
    if (idE === 'caracteristique') return boite(<SceneCircuit R={RES[iR]} t={tg} etroit={etroit} trace={essais.map(i => RES[i])} courbeVisible={okTrace}/>);
    if (idE === 'extremes') return boite(<SceneCircuit R={Infinity} t={tg} etroit={etroit} trace={[0]}/>);
    if (idE === 'point') return boite(<SceneCircuit R={PARCOURS.R} t={tg} etroit={etroit} droite montreP={reussi}/>);
    if (idE === 'maximum') return boite(<SceneCircuit R={RES[iM]} t={tg} etroit={etroit} droite puissance montreP/>);
    if (idE === 'rendement') return boite(<SceneBilanPv recue={1200} utile={210} revele={reussi} t={tg} etroit={etroit}/>);
    if (idE === 'nuage') return boite(<SceneCircuit E={PARCOURS.E2} avant={PARCOURS.E} R={4} t={tg} etroit={etroit}/>);
    if (idE === 'chaleur') return boite(<SceneChauffe T1={15 + 20 * Math.min(1, tg / 6)} heure={4 * Math.min(1, tg / 6)} t={tg} etroit={etroit} marche={tg < 6}/>);
    if (idE === 'rendth') return boite(<SceneBilanPv recue={Prth} utile={Math.round(Pu)} revele={reussi} nom="eau chaude" perdu="pertes et reflets" t={tg} etroit={etroit}/>);
    return <SceneMaison t={tg} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('pv'), [EX, setEX] = useState(800), [iX, setIX] = useState(RES.indexOf(5)), [courbeP, setCourbeP] = useState(true), [lamX, setLamX] = useState(560), [nX, setNX] = useState(3);
  const [SX, setSX] = useState(2), [mX, setMX] = useState(150), [etaX, setEtaX] = useState(55), [EthX, setEthX] = useState(800), [jour, setJour] = useState(0), [hX, setHX] = useState(0);
  const DUREE = 8, tx = useHorloge(enExplore, `ex${vue}${jour}`, jour ? 8 : 0), heure = jour ? Math.min(DUREE, tx) : hX, enJour = jour > 0 && heure < DUREE;
  const qX = M.point(EX, RES[iX]), mxX = M.pointMax(EX), Tx = M.temperature(15, etaX / 100, EthX, SX, mX, heure * 3600);
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: 6, textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const puces = l => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{l}</div>;
  const msgPv = !Number.isFinite(RES[iX]) || RES[iX] === 0 ? 'Puissance nulle : la tension ou l’intensité est nulle.' : qX.P >= 0.98 * mxX.P ? 'Le panneau travaille à sa puissance maximale.' : qX.U < mxX.U ? 'Résistance trop petite : augmentez-la.' : 'Résistance trop grande : diminuez-la.';
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['pv', 'Le panneau'], ['photon', 'Le photon'], ['th', 'Le chauffe-eau']]} onChange={v => { setVue(v); setJour(0); setHX(0); }}/></div>
      {vue === 'pv' && <div className="pv-ex">
        <div className="pv-col"><div><SceneCircuit E={EX} R={RES[iX]} t={tx} etroit={etroit} droite puissance={courbeP} montreP/></div><div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 24 }}>{msgPv}</div></div>
        <div className="pv-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}><Curseur nom="Irradiance" texte={`${nbf(EX)} W/m²`} v={EX} min={100} max={1000} pas={50} f={setEX}/><CurseurR i={iX} set={setIX}/>
            <label style={{ ...lbl, fontWeight: 700 }}><input type="checkbox" checked={courbeP} onChange={ev => setCourbeP(ev.target.checked)} style={{ width: 20, height: 20, marginRight: 8, verticalAlign: 'middle' }}/>Courbe de puissance</label></div>
          {puces([puce('puissance', `${nbf(qX.P)} W`, VERT), puce('maximum possible', `${nbf(mxX.P)} W`), puce('rendement', `${nbf(100 * qX.P / (EX * PANNEAU.S), 1)} %`, ORANGE)])}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Panneau de {nbf(PANNEAU.S, 1)}{NB}m². Rendement : puissance fournie divisée par la puissance reçue, E{NB}×{NB}S.</div>
        </div>
      </div>}
      {vue === 'photon' && <div className="pv-ex">
        <div className="pv-col"><div><ScenePhoton lambda={lamX} n={nX} t={tx} etroit={etroit}/></div></div>
        <div className="pv-col"><div style={{ ...styleBoite, display: 'grid', gap: 10 }}><Curseur nom="Longueur d’onde" texte={`${nbf(lamX)} nm (${nomCouleur(lamX)})`} v={lamX} min={350} max={900} pas={5} f={setLamX}/><Curseur nom="Nombre de photons par seconde (schéma)" texte={`${nX}`} v={nX} min={1} max={8} pas={1} f={setNX}/></div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>La longueur d’onde λ et la fréquence f sont liées par f = c / λ, avec c = 3,00 × 10⁸{NB}m/s.</div></div>
      </div>}
      {vue === 'th' && <div className="pv-ex">
        <div className="pv-col"><div><SceneChauffe T1={Tx} E={EthX} S={SX} m={mX} heure={heure} duree={DUREE} t={tx} etroit={etroit} marche={enJour}/></div>
          <button type="button" onClick={() => { if (enJour) { setHX(heure); setJour(0); } else setJour(n => n + 1); }} style={{ ...styleBouton(true, ORANGE), justifySelf: 'center' }}>{enJour ? 'Arrêter' : 'Chauffer pendant 8 heures'}</button></div>
        <div className="pv-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}><Curseur nom="Irradiance" texte={`${nbf(EthX)} W/m²`} v={EthX} min={100} max={1000} pas={50} f={setEthX}/><Curseur nom="Surface du capteur" texte={`${nbf(SX, 1)} m²`} v={SX} min={1} max={5} pas={0.5} f={setSX}/><Curseur nom="Volume d’eau" texte={`${nbf(mX)} L`} v={mX} min={50} max={300} pas={10} f={setMX}/><Curseur nom="Rendement" texte={`${etaX} %`} v={etaX} min={30} max={75} pas={1} f={setEtaX}/></div>
          {puces([puce('reçue', `${nbf(EthX * SX)} W`), puce('utile', `${nbf(EthX * SX * etaX / 100)} W`, VERT), puce('eau', `${nbf(Tx)} °C`, ORANGE)])}
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('photon');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok, td = useHorloge(enDefi, d ? d.genre : '', 30);
  const verifier = () => {
    const x = lireNombre(defi.n), pr = (y, t = 0.03) => Math.abs(x - y) <= t * Math.abs(y); let ok, msg;
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    if (d.genre === 'photon') { ok = pr(d.vrai); msg = ok ? 'Juste.' : pr(d.f / M.H) || pr(M.H / d.f) ? 'On multiplie h par f, on ne divise pas.' : pr(d.vrai * 10, 0.05) || pr(d.vrai / 10, 0.05) ? 'Il y a un facteur 10 à reprendre sur les puissances de 10.' : 'Reprenez : ΔE = h × f.'; }
    else if (d.genre === 'point') { ok = pr(100 * d.vrai, 0.03); msg = ok ? 'Juste.' : pr(d.vrai, 0.03) ? 'Le calcul est bon. Écrivez-le en pourcentage.' : pr(d.U * d.I) ? 'C’est la puissance électrique, en watts. Il faut la diviser par la puissance reçue.' : pr(100 * d.U * d.I / d.E) ? 'Vous avez oublié la surface dans la puissance reçue.' : 'Calculez U × I, puis divisez par E × S.'; }
    else { const Pu_ = M.puissanceUtile(d.m, d.dTheta, d.h * 3600); ok = pr(100 * d.vrai, 0.03); msg = ok ? 'Juste.' : pr(d.vrai, 0.03) ? 'Le calcul est bon. Écrivez-le en pourcentage.' : pr(100 * d.vrai * 3600) ? 'La durée doit être en secondes.' : pr(Pu_) ? 'C’est la puissance utile. Il reste à la diviser par la puissance reçue.' : 'Calculez la chaleur, la puissance utile, puis divisez par E × S.'; }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ photon: noterA, point: noterB, thermique: noterC })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['photon', 'Photon'], ['point', 'Panneau'], ['thermique', 'Chauffe-eau']].map(([g, l]) => <button key={g} type="button" onClick={() => { setTypeDefi(g); nouveauDefi(g); }} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ photon: 'l’énergie d’un photon', point: 'le rendement au point de fonctionnement', thermique: 'le rendement d’un chauffe-eau' }[d.genre]}</div>
    {d.genre === 'photon' && <div style={lbl}>Une lumière {d.txt} a une fréquence <strong>f{NB}={NB}{sci(d.f)}{NB}Hz</strong>. Avec h{NB}={NB}6,63{NB}×{NB}10⁻³⁴{NB}J·s, quelle est l’énergie d’un de ses photons ?</div>}
    {d.genre === 'point' && <div style={lbl}>Un panneau de <strong>{nbf(d.S, 1)}{NB}m²</strong> reçoit <strong>E{NB}={NB}{nbf(d.E)}{NB}W/m²</strong>. Au point de fonctionnement, on lit <strong>U{NB}={NB}{d.U}{NB}V</strong> et <strong>I{NB}={NB}{nbf(d.I, 1)}{NB}A</strong>. Quel est son rendement, en pourcentage ?</div>}
    {d.genre === 'thermique' && <div style={lbl}>Un capteur de <strong>{d.S}{NB}m²</strong> reçoit <strong>{nbf(d.E)}{NB}W/m²</strong>. En <strong>{d.h}{NB}h</strong>, il échauffe <strong>{d.m}{NB}kg</strong> d’eau de <strong>{d.dTheta}{NB}°C</strong> (c{NB}={NB}4180{NB}J/(kg·°C)). Quel est son rendement, en pourcentage ?</div>}
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{d.genre === 'photon' ? 'Énergie' : 'Rendement'}<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode={d.genre === 'photon' ? 'text' : 'decimal'} aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.genre === 'photon' ? 'J' : '%'}</span></label>
    {d.genre === 'photon' && <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Pour écrire 4 × 10⁻¹⁹, tapez 4e-19.</div>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ photon: <>{F_PH}</>, point: <>Puissance électrique : {F_P} Puis :{F_R}</>, thermique: <>{F_Q}{F_PU}Puis :{F_R}</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'photon' && <div>ΔE = h × f = 6,63 × 10⁻³⁴ × {sci(d.f)} = {sci(d.vrai)}{NB}J.</div>}
      {d.genre === 'point' && <div>{indicesProfond(`P = U × I = ${d.U} × ${nbf(d.I, 1)} = ${nbf(d.U * d.I)} W. Puissance reçue : ${nbf(d.E)} × ${nbf(d.S, 1)} = ${nbf(d.E * d.S)} W. η = frac(${nbf(d.U * d.I)}|${nbf(d.E * d.S)}) = ${nbf(d.vrai, 3)}, soit ${nbf(100 * d.vrai, 1)} %.`)}</div>}
      {d.genre === 'thermique' && <div>{indicesProfond(`Q = ${d.m} × 4180 × ${d.dTheta} = ${sci(d.m * 4180 * d.dTheta)} J. P = frac(Q|${d.h * 3600}) = ${nbf(M.puissanceUtile(d.m, d.dTheta, d.h * 3600))} W. η = frac(P|${nbf(d.E * d.S)}) = ${nbf(d.vrai, 2)}, soit ${nbf(100 * d.vrai, 1)} %.`)}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'photon') return <ScenePhoton lambda={M.C / d.f * 1e9} t={td} etroit={etroit} valeurs={gagne}/>;
    if (d.genre === 'point') return <SceneBilanPv recue={d.E * d.S} utile={Math.round(d.U * d.I)} revele={gagne} t={td} etroit={etroit}/>;
    return <SceneChauffe T1={15 + d.dTheta} E={d.E} S={d.S} m={d.m} heure={d.h} duree={d.h} t={td} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>La maison</strong> et ses valeurs sont inventées : panneau de 1,5{NB}m², ballon de 150{NB}L, capteur de 2{NB}m², 4{NB}h de chauffage.</li>
      <li><strong>Panneau photovoltaïque</strong> : courbe d’un modèle simplifié à 25{NB}°C. En réalité, la puissance baisse quand le panneau chauffe. Le fonctionnement interne n’est pas étudié.</li>
      <li><strong>Irradiance</strong> : lumière supposée arriver de face et de façon égale sur toute la surface.</li>
      <li><strong>Chauffe-eau</strong> : rendement supposé constant et pertes du ballon négligées dans l’exploration. En réalité, le rendement baisse quand l’eau est déjà chaude.</li>
      <li><strong>Photon</strong> : le dessin montre quelques photons ; une lampe en envoie des milliards de milliards chaque seconde.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={ref} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .pv-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pv-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .pv-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .pv-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .pv-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .pv-ex > *, .pv-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Panneaux solaires : photon, point de fonctionnement et rendement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Sur un toit, comment la lumière devient-elle de l’électricité, ou de l’eau chaude ?</div>
      {!enExplore && <div className="pv-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ photon: suiviA, point: suiviB, thermique: suiviC }[d.genre]}/></div> : <div/>}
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
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Sous 300{NB}W/m², quelle résistance donne la puissance maximale ? Est-ce la même qu’en plein soleil ?</li>
            <li>Quand le panneau fonctionne sur 2{NB}Ω, pourquoi son rendement est-il si faible ?</li>
            <li>Quelle surface de capteur faut-il pour chauffer 200{NB}L à 45{NB}°C en une journée ?</li>
            <li>Un photon infrarouge transporte-t-il plus ou moins d’énergie qu’un photon violet ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Énergie d’un photon :{F_PH}</li><li>Puissance électrique au point de fonctionnement :{F_P}</li><li>Rendement d’un capteur :{F_R}</li><li>Chaleur reçue par l’eau :{F_Q}</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
