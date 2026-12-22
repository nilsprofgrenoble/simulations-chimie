import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import * as M from "./sti1ForcesModele";
import { StyleForces, useHorloge, SceneRoule, SceneFrein, SceneDescente, Courbe, SvgCarteBilan, SvgCarteTravail, SvgCartePuissance, SvgCarteEc, SvgCarteEm,
  ORANGE, BLEU, VERT, VIOLET, ROUGE } from "./Sti1ForcesScenes";

// ====================================================
// SIM 469 — « Forces, travail et énergie d'un véhicule : freinage, frottements, puissance » (première STI2D, « Énergie mécanique »).
//  Capacités et modèle : en-tête de sti1ForcesModele.js. Une voiture électrique, trois situations étudiées séparément : rouler, freiner, descendre.
//  Notations (ordre d'apparition) : P (poids, N), R (soutien de la route), F_m (force motrice), f (frottements), m (masse, kg), g (N/kg), v (m/s),
//  W (travail, J), d (distance, m), α (angle), P (puissance, W ; en italique, sans flèche), Δt (s), Ec (J), F_fr (force de freinage, N), h (hauteur), z (altitude), Ep, Em (J).
// ====================================================
const { NB, nbf, nbc } = M;
const SIM_ID = 469, CLE = 'sti1-forces-p1';
declarerDefis(SIM_ID, [['puissance', 'Estimer la puissance pour rouler'], ['freinage', 'Trouver une distance de freinage'], ['hauteur', 'Calculer une énergie potentielle']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };

const F_POIDS = <Formule><mi>P</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>g</mi></Formule>;
const F_W = <Formule><mi>W</mi><mo>=</mo><mi>F</mi><mo>×</mo><mi>d</mi><mo>×</mo><mi>cos</mi><mo>&#x2061;</mo><mi>α</mi></Formule>;
const F_PW = <Formule><msub><mi>P</mi><mtext>moy</mtext></msub><mo>=</mo><mfrac><mi>W</mi><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_PFV = <Formule><msub><mi>P</mi><mtext>moy</mtext></msub><mo>=</mo><mi>F</mi><mo>×</mo><mi>v</mi></Formule>;
const F_KMH = <Formule><mi>v</mi><mtext>&#xA0;en m/s</mtext><mo>=</mo><mfrac><mrow><mi>v</mi><mtext>&#xA0;en km/h</mtext></mrow><mn>3,6</mn></mfrac></Formule>;
const F_EC = <Formule><msub><mi>E</mi><mi>c</mi></msub><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>×</mo><mi>m</mi><mo>×</mo><msup><mi>v</mi><mn>2</mn></msup></Formule>;
const F_TEC = <Formule><msub><mi>E</mi><mi>c</mi></msub><mtext>&#xA0;finale</mtext><mo>−</mo><msub><mi>E</mi><mi>c</mi></msub><mtext>&#xA0;initiale</mtext><mo>=</mo><mtext>somme des travaux</mtext></Formule>;
const F_EP = <Formule><msub><mi>E</mi><mi>p</mi></msub><mo>=</mo><mi>m</mi><mo>×</mo><mi>g</mi><mo>×</mo><mi>z</mi></Formule>;
const F_EM = <Formule><msub><mi>E</mi><mi>m</mi></msub><mo>=</mo><msub><mi>E</mi><mi>c</mi></msub><mo>+</mo><msub><mi>E</mi><mi>p</mi></msub></Formule>;

const FR = M.freinage(M.V_ROULE);
const DE0 = M.descente(M.H_GUIDE), DEF = M.descente(M.H_GUIDE, M.F_DESC);
const TOUTES = { P: true, R: true, F: true, f: true };

export function SimulationForcesSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviP, noterP] = useCompteurDefi(), [suiviF, noterF] = useCompteurDefi(), [suiviH, noterH] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'inventaire', titre: 'Quelles forces sur la voiture ?',
      texte: <>Une voiture électrique roule <strong>en ligne droite à vitesse constante</strong> sur une route horizontale. Le système étudié est la voiture, représentée par son centre (point noir). Une <strong>force</strong> modélise l’action d’un autre objet sur elle.</>,
      tache: { type: 'qcm', q: 'Quel inventaire des forces est complet ?', ordreFixe: true, bonne: 1,
        options: ['La force motrice et les frottements seulement', 'Le poids, le soutien de la route, la force motrice et les frottements', 'Le poids, la force motrice et la vitesse de la voiture, dirigée vers l’avant'],
        expl: 'La Terre exerce le poids. La route soutient la voiture et la pousse vers l’avant par les pneus. L’air et la route s’opposent au mouvement. La vitesse n’est pas une force.',
        indice: 'Cherchez tout ce qui agit sur la voiture : la Terre, la route, l’air.' } },
    { id: 'poids', titre: 'Représenter le poids',
      texte: <>Les quatre forces sont dessinées. Chaque flèche est un <strong>vecteur</strong> : il a une direction, un sens et une <strong>norme</strong> (sa valeur, en newtons). Le poids <span style={{ whiteSpace: 'nowrap' }}>{avecIndices('vec(P)')}</span> est vertical, vers le bas. Sa norme est {F_POIDS}avec la masse m = 1{'\u202f'}200{NB}kg et g = 9,81{NB}N/kg.</>,
      tache: { type: 'num', q: 'Norme du poids de la voiture', unite: 'N', vrai: M.poids(), tol: 0.01, cs: 3, affiche: v => nbf(Math.round(v / 100) * 100, 0),
        calcul: () => ['Formule littérale : P = m × g.', 'Application numérique : P = 1 200 × 9,81 ≈ 11 800 N.'],
        pieges: [[1200, 'C’est la masse, en kilogrammes : multipliez-la par g pour obtenir une force.'], [1200 / 9.81, 'On multiplie la masse par g, on ne la divise pas.']],
        expl: 'P = 1 200 × 9,81 ≈ 11 800 N.', indice: 'Multipliez la masse en kg par g.' } },
    { id: 'uniforme', titre: 'À vitesse constante',
      texte: <>La voiture avance tout droit, sans accélérer ni ralentir : c’est une <strong>translation rectiligne uniforme</strong>. La <strong>résultante</strong> est la somme des vecteurs forces.</>,
      tache: { type: 'qcm', q: 'Que vaut alors la résultante des quatre forces ?', ordreFixe: true, bonne: 2,
        options: ['Elle est dirigée vers l’avant : la voiture avance', 'Elle est dirigée vers le bas, car le poids est le plus grand', 'Elle est nulle : les forces se compensent deux à deux'],
        expl: 'En translation rectiligne uniforme, la résultante est nulle. Le soutien de la route compense le poids, la force motrice compense les frottements.',
        indice: 'La voiture garde la même vitesse dans la même direction : que se passe-t-il pour un objet à l’équilibre ?' } },
    { id: 'lecture', titre: 'La force motrice à 72 km/h',
      retenirTitre: 'Bilan des forces', retenir: <><SvgCarteBilan/><ul style={ULS}><li>Équilibre ou translation rectiligne uniforme : la résultante des forces est nulle.</li></ul></>,
      texte: <>La voiture roule à 72{NB}km/h, soit 20{NB}m/s :{F_KMH}Les frottements <span style={{ whiteSpace: 'nowrap' }}>{avecIndices('vec(f)')}</span> (surtout l’air) dépendent de la vitesse : lisez le graphique.</>,
      tache: { type: 'num', q: 'Norme de la force motrice à 20 m/s', unite: 'N', vrai: 300, tol: 0.04, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Lecture : à v = 20 m/s, f = 300 N.', 'Les deux forces horizontales se compensent : F_m = f.', 'F_m = 300 N.'],
        pieges: [[M.poids() + 300, 'Seules les forces horizontales se compensent entre elles : le poids est vertical.'], [350, 'Lisez à nouveau : chaque petit carreau vertical vaut 50 N.'], [250, 'Lisez à nouveau : chaque petit carreau vertical vaut 50 N.']],
        expl: 'Sur le graphique, f = 300 N à 20 m/s. La force motrice compense les frottements : 300 N.', indice: 'Lisez f à 20 m/s, puis comparez les deux forces horizontales.' } },
    { id: 'travail', titre: 'Le travail de la force motrice',
      texte: <>La voiture parcourt d = 1{'\u202f'}000{NB}m avec F = 300{NB}N de force motrice. Une force qui déplace son point d’application fournit un <strong>travail W</strong>, en joules :{F_W}α est l’angle entre la force et le déplacement. Ici α = 0° et cos{NB}0° = 1.</>,
      tache: { type: 'num', q: 'Travail de la force motrice, en kJ', unite: 'kJ', vrai: 300, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : W = F × d × cos α.', 'Application numérique : W = 300 × 1 000 × 1 = 300 000 J = 300 kJ.'],
        pieges: [[300000, 'C’est la valeur en joules : divisez par 1 000 pour des kilojoules.'], [0, 'La force est dans le sens du déplacement : cos 0° vaut 1.'], [0.3, 'W = 300 × 1 000 en joules, soit 300 000 J.']],
        expl: 'W = 300 × 1 000 = 300 000 J = 300 kJ.', indice: 'W = F × d, puisque cos 0° = 1 ; puis convertissez en kJ.' } },
    { id: 'signes', titre: 'Et le travail du poids ?',
      texte: <>Sur la même route horizontale de 1{'\u202f'}000{NB}m, le poids reste vertical et le déplacement est horizontal. Rappel : cos{NB}90° = 0 et cos{NB}180° = −1.</>,
      tache: { type: 'qcm', q: 'Que vaut le travail du poids sur ce trajet ?', ordreFixe: true, bonne: 0,
        options: ['Zéro : il est perpendiculaire au déplacement', 'Environ 11 800 kJ, poids multiplié par la distance', 'Négatif : il pointe vers le bas'],
        expl: 'α = 90°, donc W = 0. Le soutien de la route ne travaille pas non plus. Les frottements, opposés au déplacement (α = 180°), ont un travail négatif : −300 kJ.',
        indice: 'Quel est l’angle entre le poids et le déplacement ? Quel est son cosinus ?' } },
    { id: 'puissance', titre: 'La puissance du moteur',
      retenirTitre: 'Travail d’une force constante', retenir: <><SvgCarteTravail/>{F_W}<ul style={ULS}><li>W en J, F en N, d en m, α : angle entre la force et le déplacement.</li></ul></>,
      texte: <>La <strong>puissance moyenne P<sub>moy</sub></strong> (en watts, à ne pas confondre avec le poids) est le travail fourni à chaque seconde :{F_PW}La voiture a fourni W = 300{NB}kJ sur 1{'\u202f'}000{NB}m, à 20{NB}m/s : le trajet dure Δt = 50{NB}s.</>,
      tache: { type: 'num', q: 'Puissance nécessaire pour rouler à 20 m/s, en kW', unite: 'kW', vrai: 6, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Formule littérale : P_moy = frac(W|Δt).', 'Application numérique : P_moy = frac(300 000|50) = 6 000 W = 6,0 kW.'],
        pieges: [[6000, 'C’est la valeur en watts : divisez par 1 000 pour des kilowatts.'], [15000, 'On divise le travail par la durée, on ne multiplie pas.'], [15, 'C’est le travail multiplié par la durée : il faut diviser.']],
        expl: 'P_moy = 300 kJ divisés par 50 s = 6,0 kW.', indice: 'Travail en joules divisé par durée en secondes, puis convertissez en kW.' } },
    { id: 'vite', titre: 'Rouler plus vite',
      texte: <>Comme F compense les frottements et que la distance par seconde est la vitesse, la puissance s’écrit aussi :{F_PFV}La voiture roule maintenant à 108{NB}km/h.</>,
      tache: { type: 'num', q: 'Puissance nécessaire à 108 km/h, en kW', unite: 'kW', vrai: 16.5, tol: 0.04, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Conversion : v = frac(108|3,6) = 30 m/s.', 'Lecture : à 30 m/s, f = 550 N, donc F = 550 N.', 'Formule littérale : P_moy = F × v.', 'Application numérique : P_moy = 550 × 30 = 16 500 W = 16,5 kW.'],
        pieges: [[59.4, 'Convertissez d’abord la vitesse en m/s : 108 km/h divisés par 3,6.'], [9, 'Les frottements changent avec la vitesse : relisez f à 30 m/s.'], [16500, 'C’est la valeur en watts : divisez par 1 000.']],
        expl: 'P_moy = 550 × 30 = 16,5 kW : la vitesse est multipliée par 1,5 et la puissance par presque 3.', indice: 'Convertissez en m/s, lisez f à cette vitesse, puis P_moy = F × v.' } },
    { id: 'ec', titre: 'L’énergie de la voiture en mouvement',
      retenirTitre: 'Puissance moyenne', retenir: <><SvgCartePuissance/>{F_PW}<ul style={ULS}><li>À vitesse constante, pour compenser les frottements : P<sub>moy</sub> = F × v (W, N, m/s).</li></ul></>,
      texte: <>Deuxième situation : le <strong>freinage</strong>, depuis 20{NB}m/s. Une voiture en mouvement possède une <strong>énergie cinétique</strong> :{F_EC}Masse : m = 1{'\u202f'}200{NB}kg.</>,
      tache: { type: 'num', q: 'Énergie cinétique à 20 m/s, en kJ', unite: 'kJ', vrai: 240, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : Ec = frac(1|2) × m × v².', 'Application numérique : Ec = 0,5 × 1 200 × 20² = 240 000 J = 240 kJ.'],
        pieges: [[12, 'La vitesse est au carré : 20² = 400.'], [480, 'N’oubliez pas le facteur un demi.'], [240000, 'C’est la valeur en joules : divisez par 1 000.']],
        expl: 'Ec = 0,5 × 1 200 × 400 = 240 000 J = 240 kJ.', indice: 'Élevez la vitesse au carré avant de multiplier.' } },
    { id: 'freinage', titre: 'La distance de freinage',
      texte: <>La variation d’énergie cinétique est égale à la somme des travaux des forces :{F_TEC}Ici Ec passe de 240{NB}kJ à 0. La force de freinage, F = 6{'\u202f'}000{NB}N, s’oppose au mouvement (α = 180°). Les frottements de l’air, bien plus petits, sont négligés. Le poids et le soutien ne travaillent pas.</>,
      tache: { type: 'num', q: 'Distance de freinage d, en mètres', unite: 'm', vrai: 40, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Seule la force de freinage travaille : W = −F × d.', 'Formule littérale : 0 − Ec = −F × d, donc d = frac(Ec|F).', 'Application numérique : d = frac(240 000|6 000) = 40 m.'],
        pieges: [[0.04, 'L’énergie doit être en joules : 240 kJ = 240 000 J.'], [-40, 'Une distance est positive : les deux signes moins se simplifient.'], [80, 'Reprenez : toute l’énergie cinétique, 240 000 J, divisée par 6 000 N.']],
        expl: 'd = 240 000 J divisés par 6 000 N = 40 m.', indice: 'Écrivez 0 − Ec = −F × d, puis isolez d, avec Ec en joules.' } },
    { id: 'double', titre: 'Et deux fois plus vite ?',
      retenirTitre: 'Travail et énergie cinétique', retenir: <><SvgCarteEc/>{F_TEC}<ul style={ULS}><li>Ec augmente : mouvement accéléré. Ec diminue : mouvement ralenti.</li></ul></>,
      texte: <>À 20{NB}m/s, la voiture s’arrête en 40{NB}m avec 6{'\u202f'}000{NB}N. Elle roule maintenant à 40{NB}m/s, et freine avec la même force.</>,
      tache: { type: 'qcm', q: 'Quelle est la nouvelle distance de freinage ?', ordreFixe: true, bonne: 1,
        options: ['80 m, car la distance double quand la vitesse double', '160 m : l’énergie cinétique est multipliée par quatre', '40 m, car la force de freinage n’a pas changé du tout'],
        expl: 'Ec dépend du carré de la vitesse : deux fois plus vite, quatre fois plus d’énergie à retirer, donc une distance quatre fois plus grande.',
        indice: 'Comment change v² quand v double ?' } },
    { id: 'ep', titre: 'En haut d’une côte',
      texte: <>Troisième situation : la voiture est arrêtée en haut d’une route en pente, à h = 20{NB}m au-dessus du bas. En hauteur, elle possède une <strong>énergie potentielle de pesanteur</strong> :{F_EP}z est l’altitude, comptée depuis le bas de la pente. g = 9,81{NB}N/kg et m = 1{'\u202f'}200{NB}kg.</>,
      tache: { type: 'num', q: 'Énergie potentielle en haut, en kJ', unite: 'kJ', vrai: M.ep(20) / 1000, tol: 0.02, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : Ep = m × g × z.', 'Application numérique : Ep = 1 200 × 9,81 × 20 ≈ 235 000 J = 235 kJ.'],
        pieges: [[24, 'Il manque g = 9,81 N/kg.'], [M.ep(20), 'C’est la valeur en joules : divisez par 1 000.']],
        expl: 'Ep = 1 200 × 9,81 × 20 ≈ 235 kJ.', indice: 'Multipliez m, g et la hauteur, puis convertissez en kJ.' } },
    { id: 'em', titre: 'La descente, moteur coupé',
      texte: <>On desserre le frein. Regardez les barres pendant la descente <strong>avec frottements</strong>. L’<strong>énergie mécanique</strong> est{F_EM}En haut, Ec = 0 et Ep = 235{NB}kJ.</>,
      tache: { type: 'qcm', q: 'Avec frottements, que devient l’énergie mécanique ?', ordreFixe: true, bonne: 2,
        options: ['Elle reste égale à 235 kJ jusqu’en bas', 'Elle augmente, puisque la voiture va de plus en plus vite', 'Elle diminue : une partie est dissipée en chaleur'],
        expl: 'Ep se transforme en Ec, mais une partie est dissipée par les frottements : Em diminue. Sans frottements, Em se conserverait.',
        indice: 'Regardez la barre orange Em entre le haut et le bas.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Énergie mécanique', retenir: <><SvgCarteEm/>{F_EM}{F_EP}<ul style={ULS}><li>Sans frottements, Em se conserve ; avec frottements, elle diminue.</li></ul></>,
      texte: <>Vous savez faire le bilan des forces, calculer un travail et une puissance, relier travail et énergie cinétique, et suivre l’énergie mécanique. À vous d’explorer : changez la vitesse, la route et la hauteur.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const iE = id => ETAPES.findIndex(e => e.id === id);
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const apres = id => idx > iE(id) || (idE === id && reussie);
  const situation = idx <= iE('vite') ? 'roule' : idx <= iE('double') ? 'frein' : 'pente';
  const tg = useHorloge(enGuide, situation, situation === 'frein' ? 9 : 1.6);

  const sceneGuide = () => {
    if (situation === 'roule') {
      const v = idE === 'vite' ? 30 : 20;
      const forces = idE === 'inventaire' && !reussie ? {} : TOUTES;
      const valeurs = { P: apres('poids') ? `11${'\u202f'}800${NB}N` : null, F: apres('lecture') && idE !== 'vite' ? `300${NB}N` : null, f: apres('lecture') && idE !== 'vite' ? `300${NB}N` : null };
      const scene = <SceneRoule v={v} t={tg} etroit={etroit} forces={forces} valeurs={valeurs}/>;
      const graphe = (idE === 'lecture' || idE === 'vite') && <Courbe q="f" etroit={etroit} point={reussie ? v : null}/>;
      // Au téléphone, le schéma reste collé en bas de l'écran : pour lire le graphique, il est seul.
      return <div style={{ display: 'grid', gap: 8 }}>{etroit && graphe ? graphe : <>{scene}{graphe}</>}</div>;
    }
    if (situation === 'frein') {
      const fr = idE === 'double' && reussie ? M.freinage(40) : FR;
      return <SceneFrein fr={fr} t={tg} etroit={etroit} force={idE !== 'ec'} montrerD={apres('freinage')} echelle={idE === 'double' && reussie ? 180 : 100}/>;
    }
    return (
      <div style={{ display: 'grid', gap: 8 }}>
        <SceneDescente de={DEF} t={idE === 'ep' ? 0 : tg} etroit={etroit} barres={idE !== 'ep'} frottAffiche={idE !== 'ep'} valeurs={apres('em') ? { Ec: true, Ep: true, Em: true } : {}}/>
        {idE === 'bilan' && <><div style={{ ...lbl, textAlign: 'center', fontWeight: 700 }}>Pour comparer : la même descente sans frottements</div><SceneDescente de={DE0} t={tg} etroit={etroit} valeurs={{ Ec: true, Ep: true, Em: true }}/></>}
      </div>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [sit, setSit] = useState('roule');
  const [v, setV] = useState(20), [voirG, setVoirG] = useState('f');
  const [vf, setVf] = useState(20), [route, setRoute] = useState(M.F_SEC);
  const [h, setH] = useState(20), [avecF, setAvecF] = useState(M.F_DESC);
  const [touche, setTouche] = useState(false), [pause, setPause] = useState(false), [tour, setTour] = useState(0);
  const fx = M.freinage(vf, route), dx = M.descente(h, avecF);
  const tx = useHorloge(enExplore && !pause, `${sit}-${vf}-${route}-${h}-${avecF}-${tour}`, 30);
  const [fige, setFige] = useState(0);
  const tAff = pause ? fige : tx;
  const toucher = f => x => { setTouche(true); f(x); };
  const chips = l => <div role="status" className="fo-chips">{l.map(([n, val, c]) => (
    <div key={n} style={{ ...styleBoite, padding: '6px 8px', textAlign: 'center' }}>
      <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div>
      <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, fontWeight: 700, color: c }}>{val}</div>
    </div>))}</div>;
  const de = M.descenteA(dx, Math.max(0, (tAff % (dx.T + 1.6)) - 0.4));
  const exploration = (
    <div>
      <div role="group" aria-label="Situation étudiée" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }}>
        {[['roule', 'Rouler à vitesse constante'], ['frein', 'Freiner'], ['pente', 'Descendre une côte']].map(([k, l]) => <button key={k} type="button" onClick={() => { setSit(k); setPause(false); }} aria-pressed={sit === k} style={styleBouton(sit === k, BLEU)}>{l}</button>)}
      </div>
      <div className="fo-ex">
        <div style={{ minWidth: 0, display: 'grid', gap: 8, alignContent: 'start' }}>
          {sit === 'roule' && <><SceneRoule v={v} t={tAff} etroit={etroit} forces={TOUTES} valeurs={{ F: `${nbf(M.frott(v), 0)}${NB}N`, f: `${nbf(M.frott(v), 0)}${NB}N` }}
              poignee={{ invite: !touche, regler: toucher(x => setV(Math.min(35, Math.max(10, Math.round(x))))) }}/>
            <Courbe q={voirG} etroit={etroit} point={v}/>
            <Seg label="Graphique affiché" valeur={voirG} onChange={setVoirG} options={[['f', 'Frottements'], ['P', 'Puissance']]}/></>}
          {sit === 'frein' && <SceneFrein fr={fx} t={tAff} etroit={etroit} force montrerD echelle={150}/>}
          {sit === 'pente' && <SceneDescente de={dx} t={tAff} etroit={etroit} frottAffiche valeurs={{ Ec: true, Ep: true, Em: true }}
            poignee={{ invite: !touche, regler: toucher(x => setH(Math.min(30, Math.max(5, Math.round(x / 5) * 5)))) }}/>}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => { if (pause) { setPause(false); setTour(n => n + 1); } else { setFige(tx); setPause(true); } }} style={styleBouton(true, '#475569')}>{pause ? '▶ Relancer' : <><Pic n="pause"/>Pause</>}</button>
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{{ roule: 'Faites glisser le point orange pour changer la vitesse.', frein: 'Changez la vitesse et la route : la voiture freine en boucle.', pente: 'Faites glisser le point orange pour changer la hauteur.' }[sit]}</div>
        </div>
        <div style={{ minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, alignContent: 'start' }}>
          {sit === 'roule' && <>{chips([['Vitesse v', `${nbc(v * 3.6)}${NB}km/h`, KIT.txt], ['Frottements f', `${nbf(M.frott(v), 0)}${NB}N`, ROUGE], ['Puissance moyenne', `${nbf(M.puissance(v) / 1000, 1)}${NB}kW`, ORANGE], ['Travail sur 1 km', `${nbf(M.frott(v), 0)}${NB}kJ`, VERT]])}
            <div style={styleBoite}>{F_PFV}</div></>}
          {sit === 'frein' && <>
            <div style={styleBoite}>
              <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Vitesse au début du freinage
                <select value={vf} onChange={ev => { setVf(Number(ev.target.value)); setPause(false); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
                  {[10, 15, 20, 25, 30].map(x => <option key={x} value={x}>{x} m/s ({nbc(x * 3.6)} km/h)</option>)}</select></label>
              <Seg label="Route" valeur={route} onChange={x => { setRoute(x); setPause(false); }} options={[[M.F_SEC, 'sèche (6 000 N)'], [M.F_MOUILLE, 'mouillée (4 000 N)']]}/>
            </div>
            {chips([['Énergie cinétique', `${nbf(M.ec(vf) / 1000, 0)}${NB}kJ`, VERT], ['Travail du freinage', `−${nbf(M.ec(vf) / 1000, 0)}${NB}kJ`, ROUGE], ['Distance de freinage', `${nbf(fx.d, 0)}${NB}m`, ORANGE], ['Durée', `${nbf(fx.T, 1)}${NB}s`, KIT.txt]])}
            <div style={{ ...styleBoite, fontSize: 13 }}>{F_EC}{F_TEC}</div></>}
          {sit === 'pente' && <>
            <div style={styleBoite}><Seg label="Frottements" valeur={avecF} onChange={x => { setAvecF(x); setPause(false); }} options={[[M.F_DESC, 'avec (300 N)'], [0, 'sans']]}/></div>
            {chips([['Hauteur z', `${nbf(de.z, 1)}${NB}m`, VIOLET], ['Vitesse v', `${nbf(de.v, 1)}${NB}m/s`, VERT], ['Ec + Ep = Em', `${nbf(de.Em / 1000, 0)}${NB}kJ`, ORANGE], ['Énergie dissipée', `${nbf(de.Q / 1000, 0)}${NB}kJ`, ROUGE]])}
            <div style={styleBoite}>{F_EP}{F_EM}</div></>}
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('puissance'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const pieges = () => d.genre === 'puissance' ? [[M.frott(d.v, d.c) * d.v, 'C’est la valeur en watts : divisez par 1 000.'], [M.frott(d.v, d.c) / 1000, 'N’oubliez pas la vitesse : P_moy = F × v.'], [M.frott(d.v, d.c), 'C’est la force lue sur le graphique : multipliez-la par la vitesse.']]
    : d.genre === 'freinage' ? [[2 * d.vrai, 'N’oubliez pas le facteur un demi dans l’énergie cinétique.'], [d.m * d.v / 2 / d.F, 'La vitesse est au carré dans l’énergie cinétique.']]
    : [[d.m * d.h / 1000, 'Il manque g = 9,81 N/kg.'], [d.vrai * 1000, 'C’est la valeur en joules : divisez par 1 000.']];
  const verifier = () => {
    const ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, 0.04);
    const msg = ok ? `✓ Juste : ${nbc(Math.round(d.vrai * 10) / 10)} ${d.unite}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges(), tol: 0.03 });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ puissance: noterP, freinage: noterF, hauteur: noterH })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['puissance', 'Puissance'], ['freinage', 'Freinage'], ['hauteur', 'Hauteur']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{{ puissance: 'Défi : la puissance pour rouler', freinage: 'Défi : la distance de freinage', hauteur: 'Défi : l’énergie en hauteur' }[d.genre]}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'puissance' && <>Un autre véhicule roule à vitesse constante à <strong>{d.v}{NB}m/s</strong>. Le graphique donne ses frottements. Quelle puissance le moteur doit-il fournir aux roues, en kW ?</>}
      {d.genre === 'freinage' && <>Un véhicule de <strong>{nbf(d.m, 0)}{NB}kg</strong> roule à <strong>{d.v}{NB}m/s</strong>, puis freine avec une force constante de <strong>{nbf(d.F, 0)}{NB}N</strong>. Quelle distance lui faut-il pour s’arrêter, en m ? (frottements de l’air négligés)</>}
      {d.genre === 'hauteur' && <>Un véhicule de <strong>{nbf(d.m, 0)}{NB}kg</strong> est à <strong>{d.h}{NB}m</strong> au-dessus du bas d’une côte. Quelle est son énergie potentielle de pesanteur, en kJ ? (g = 9,81{NB}N/kg)</>}
    </div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
      onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{d.unite}</label>
    <IndiceDefi cache={defi.verifie && defi.ok}>{{ puissance: <>Lisez f à la bonne vitesse, puis P<sub>moy</sub> = F × v.</>, freinage: <>Calculez Ec, puis écrivez que le travail du freinage retire toute cette énergie.</>, hauteur: <>E<sub>p</sub> = m × g × z.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {d.genre === 'puissance' && <div>Lecture : f = {nbf(M.frott(d.v, d.c), 0)}{NB}N à {d.v}{NB}m/s, donc P<sub>moy</sub> = F × v = {nbf(M.frott(d.v, d.c), 0)} × {d.v} = <strong>{nbc(d.vrai)}{NB}kW</strong>.</div>}
      {d.genre === 'freinage' && <div>E<sub>c</sub> = 0,5 × {nbf(d.m, 0)} × {d.v}² = {nbf(M.ec(d.v, d.m), 0)}{NB}J ; d = E<sub>c</sub> divisée par la force = <strong>{nbf(d.vrai, 1)}{NB}m</strong>.</div>}
      {d.genre === 'hauteur' && <div>E<sub>p</sub> = {nbf(d.m, 0)} × 9,81 × {d.h} = <strong>{nbf(d.vrai, 0)}{NB}kJ</strong>.</div>}
    </VoirCorrection>
  </div>);
  const td = useHorloge(enDefi, d ? d.genre : '', 1.6);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'puissance') return <Courbe q="f" c={d.c} etroit={etroit} point={defi.verifie && defi.ok ? d.v : null}/>;
    if (d.genre === 'freinage') return <SceneFrein fr={M.freinage(d.v, d.F, d.m)} t={td} etroit={etroit} force montrerD={defi.verifie && defi.ok} echelle={180}/>;
    return <SceneDescente de={M.descente(d.h, 0, d.m)} t={td} etroit={etroit} barres={false}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Trois situations séparées</strong> : rouler, freiner et descendre ne font pas jouer les mêmes forces. On étudie chacune à part, avec ses propres hypothèses.</li>
      <li><strong>Voiture vue comme un point</strong> en translation ; les roues, qui tournent, ne sont pas étudiées.</li>
      <li><strong>Action de la route en deux parts</strong> : le soutien, vertical, et la force motrice (ou de freinage), horizontale. Ce sont en réalité les composantes d’une même action.</li>
      <li><strong>Longueurs des flèches</strong> : les forces verticales sont très raccourcies par rapport aux forces horizontales.</li>
      <li><strong>Force motrice</strong> : sa puissance est celle fournie aux roues ; la batterie en fournit davantage (pertes du moteur).</li>
      <li><strong>Freinage</strong> : force constante, frottements de l’air négligés. La distance parcourue pendant le temps de réaction du conducteur n’est pas comptée.</li>
      <li><strong>Descente</strong> : moteur coupé, frottements supposés constants (en réalité ceux de l’air augmentent avec la vitesse).</li>
    </ul>);
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>;
  const bloc = (cle, titre, contenu) => <Section titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .fo-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .fo-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .fo-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .fo-ex { grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); } }
        .fo-ex > * { min-width: 0; }
        .fo-chips { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Forces, travail et énergie d’un véhicule : freinage, frottements, puissance</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une voiture électrique qui roule, qui freine, puis qui descend une côte.</div>
      {!enExplore && <div className={`fo-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : enDefi && defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ puissance: suiviP, freinage: suiviF, hauteur: suiviH }[d.genre]}/></div> : <div/>}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Passez de 20 m/s à 30 m/s : de combien augmentent les frottements ? Et la puissance ?</li>
            <li>Comparez la distance de freinage à 15 m/s et à 30 m/s. Par combien est-elle multipliée ?</li>
            <li>Sur route mouillée, à quelle vitesse faut-il rouler pour ne pas dépasser la distance obtenue à 25 m/s sur route sèche ?</li>
            <li>Dans la descente, supprimez les frottements : quelle barre reste toujours à la même hauteur ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_W}{F_PW}{F_EC}{F_EP}<ul style={ULS}><li>Translation rectiligne uniforme : résultante des forces nulle.</li><li>La variation d’énergie cinétique est égale à la somme des travaux des forces.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
