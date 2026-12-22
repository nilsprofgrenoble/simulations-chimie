import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import * as M from "./sti2dPfdModele";
import { StyleForces, useHorloge, ORANGE, BLEU, VERT, VIOLET, ROUGE } from "./Sti1ForcesScenes";
import { SceneRoute, SceneSoufflerie, SceneToboggan, SceneChute, GrapheV, Tableau, ROSE, SvgCartePfd, SvgCarteSens, SvgCarteAir, SvgCarteFrott, SvgCarteChute } from "./Sti2dPfdScenes";

// ====================================================
// SIM 470 — « Principe fondamental de la dynamique : accélération et résistance de l'air » (terminale STI2D, « Énergie mécanique »).
//  Capacités et modèle : en-tête de sti2dPfdModele.js. Quatre situations étudiées séparément : démarrer et freiner, la soufflerie, le toboggan, la chute.
//  Notations (mêmes que la 469 de première) : P (poids), R (soutien), F_m (force motrice), f (frottements), m, g, v ; nouvelles : a (accélération),
//  ΣF (résultante), f_air, k, W (travail), Ec, h, L. La puissance n'intervient pas ici.
// ====================================================
const { NB, nbf, nbc } = M;
const SIM_ID = 470, CLE = 'sti2-pfd-p1';
declarerDefis(SIM_ID, [['resultante', 'Trouver la résultante à partir d’un graphique'], ['air', 'Prévoir la résistance de l’air'], ['toboggan', 'Déterminer une force de frottement']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };

const F_A = <Formule><mi>a</mi><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>v</mi></mrow><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_PFD = <Formule><mi>Σ</mi><mover><mi>F</mi><mo>→</mo></mover><mo>=</mo><mi>m</mi><mo>×</mo><mover><mi>a</mi><mo>→</mo></mover></Formule>;
const F_AIR = <Formule><msub><mi>f</mi><mtext>air</mtext></msub><mo>=</mo><mi>k</mi><mo>×</mo><msup><mi>v</mi><mn>2</mn></msup></Formule>;
const F_WP = <Formule><mi>W</mi><mtext>&#xA0;du poids</mtext><mo>=</mo><mi>m</mi><mo>×</mo><mi>g</mi><mo>×</mo><mi>h</mi></Formule>;
const F_WF = <Formule><mi>W</mi><mtext>&#xA0;du frottement</mtext><mo>=</mo><mo>−</mo><mi>f</mi><mo>×</mo><mi>L</mi></Formule>;
const F_EC = <Formule><msub><mi>E</mi><mi>c</mi></msub><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>×</mo><mi>m</mi><mo>×</mo><msup><mi>v</mi><mn>2</mn></msup></Formule>;
const F_TEC = <Formule><msub><mi>E</mi><mi>c</mi></msub><mtext>&#xA0;finale</mtext><mo>−</mo><msub><mi>E</mi><mi>c</mi></msub><mtext>&#xA0;initiale</mtext><mo>=</mo><mtext>somme des travaux</mtext></Formule>;

const PTS_DEM = [[0, 0], [M.T_DEM, M.V_DEM]];
const GrapheDem = ({ etroit, point }) => <GrapheV etroit={etroit} series={[{ pts: PTS_DEM, coul: VERT }]} tMax={10} vMax={25} pasT={1} pasV={1} majT={2} majV={5} point={point}/>;
const tableauAir = (etroit, avecRapports, actif) => <Tableau titre="Soufflerie : mesures traitées au tableur" actif={actif} marge={etroit}
  colonnes={avecRapports ? ['v (m/s)', 'f air (N)', 'f air / v', 'f air / v²'] : ['v (m/s)', 'f air (N)']}
  lignes={M.MESURES_AIR.map(([v, f]) => avecRapports ? [v, f, nbf(f / v, 1), nbf(f / (v * v), 2)] : [v, f])}/>;
const tableauChute = (nom, mes) => <Tableau titre={`Pointage vidéo : ${nom}`} colonnes={['t (s)', 'v (m/s)']} lignes={M.T_MES.map((t, i) => [nbf(t, 1), nbf(mes[i], 2)])}/>;
const serie = (mes, coul) => ({ pts: M.T_MES.map((t, i) => [t, mes[i]]), coul, points: true });
const GrapheChute = ({ etroit, series, titre }) => <GrapheV etroit={etroit} series={series} tMax={0.6} vMax={6} pasT={0.05} pasV={0.2} majT={0.1} majV={1} titre={titre}/>;

export function SimulationPfdSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviR, noterR] = useCompteurDefi(), [suiviA, noterA] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'acc', titre: 'La voiture démarre',
      texte: <>Une voiture électrique part arrêtée, en ligne droite, sur une piste horizontale. Sa vitesse est enregistrée : le graphique v(t) est un segment de droite. L’<strong>accélération a</strong> est alors la pente de ce segment :{F_A}</>,
      tache: { type: 'num', q: 'Accélération pendant le démarrage', unite: 'm/s²', vrai: 2.5, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Lecture : v = 0 à t = 0 et v = 20 m/s à t = 8 s.', 'Formule littérale : a = frac(Δv|Δt).', 'Application numérique : a = frac(20|8) = 2,5 m/s².'],
        pieges: [[0.4, 'C’est la durée divisée par la vitesse : faites Δv divisé par Δt.'], [160, 'On divise la variation de vitesse par la durée.'], [2, 'Lisez à nouveau : le segment s’arrête à t = 8 s, pas à 10 s.']],
        expl: 'a = 20 divisés par 8 = 2,5 m/s².', indice: 'Prenez les deux extrémités du segment.' } },
    { id: 'sens', titre: 'Dans quel sens ?',
      texte: <>L’accélération est un <strong>vecteur</strong> <span style={{ whiteSpace: 'nowrap' }}>{avecIndices('vec(a)')}</span>. En mouvement rectiligne, sa direction est celle de la trajectoire ; il reste à trouver son sens.</>,
      tache: { type: 'qcm', q: 'Pendant le démarrage, quel est le sens du vecteur accélération ?', ordreFixe: true, bonne: 0,
        options: ['Le sens du mouvement : la vitesse augmente', 'Le sens opposé au mouvement, vers l’arrière', 'Vers le bas, comme le poids de la voiture'],
        expl: 'Quand la vitesse augmente, l’accélération est dans le sens du mouvement.', indice: 'La voiture va de plus en plus vite.' } },
    { id: 'pfd', titre: 'La résultante des forces',
      retenirTitre: 'Sens de l’accélération', retenir: <><SvgCarteSens/><ul style={ULS}><li>Mouvement accéléré : {avecIndices('vec(a)')} dans le sens du mouvement. Freinage : sens opposé. Vitesse constante : a = 0.</li></ul></>,
      texte: <><strong>Principe fondamental de la dynamique</strong> : la somme des forces extérieures, ou <strong>résultante</strong>, est égale à la masse multipliée par l’accélération.{F_PFD}La résultante a donc la même direction et le même sens que <span style={{ whiteSpace: 'nowrap' }}>{avecIndices('vec(a)')}</span>. Masse : m = 1{'\u202f'}200{NB}kg.</>,
      tache: { type: 'num', q: 'Norme de la résultante pendant le démarrage', unite: 'N', vrai: 3000, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : ΣF = m × a.', 'Application numérique : ΣF = 1 200 × 2,5 = 3 000 N.'],
        pieges: [[480, 'On multiplie la masse par l’accélération, on ne la divise pas.'], [M.M * 9.81, 'C’est le poids : ici l’accélération est 2,5 m/s², pas g.']],
        expl: 'ΣF = 1 200 × 2,5 = 3 000 N, vers l’avant.', indice: 'Masse en kg multipliée par a en m/s².' } },
    { id: 'motrice', titre: 'La force motrice',
      texte: <>Sur la route horizontale, le poids et le soutien se compensent. Il reste la force motrice <span style={{ whiteSpace: 'nowrap' }}>{avecIndices('vec(F_m)')}</span> vers l’avant et les frottements <span style={{ whiteSpace: 'nowrap' }}>{avecIndices('vec(f)')}</span> vers l’arrière, pris égaux à 300{NB}N. On a montré que la résultante vaut 3{'\u202f'}000{NB}N, vers l’avant.</>,
      tache: { type: 'num', q: 'Norme de la force motrice', unite: 'N', vrai: 3300, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Sur l’axe du mouvement : ΣF = F_m − f.', 'Formule littérale : F_m = ΣF + f.', 'Application numérique : F_m = 3 000 + 300 = 3 300 N.'],
        pieges: [[2700, 'Les frottements s’opposent au mouvement : la force motrice doit les compenser en plus.'], [3000, 'C’est la résultante : ajoutez les frottements à vaincre.']],
        expl: 'F_m = 3 000 + 300 = 3 300 N.', indice: 'La résultante est la force motrice moins les frottements.' } },
    { id: 'uniforme', titre: 'La vitesse se stabilise',
      texte: <>La voiture garde maintenant 20{NB}m/s, en ligne droite. Les frottements valent toujours 300{NB}N.</>,
      tache: { type: 'qcm', q: 'Que vaut alors la force motrice ?', ordreFixe: true, bonne: 2,
        options: ['3 300 N, comme au démarrage', 'Zéro : la voiture continue sur son élan', '300 N : elle compense les frottements'],
        expl: 'Vitesse constante : a = 0, donc la résultante est nulle et F_m = f = 300 N.', indice: 'Que vaut a quand la vitesse ne change pas ?' } },
    { id: 'frein', titre: 'Le freinage : des forces à l’accélération',
      retenirTitre: 'Principe fondamental de la dynamique', retenir: <><SvgCartePfd/>{F_PFD}<ul style={ULS}><li>ΣF en N, m en kg, a en m/s².</li></ul></>,
      texte: <>Cette fois on connaît les forces et on cherche l’accélération. Au freinage, la force de freinage vaut 6{'\u202f'}000{NB}N, vers l’arrière ; les autres frottements sont négligés. On demande la valeur de a, sans signe.</>,
      tache: { type: 'num', q: 'Accélération pendant le freinage', unite: 'm/s²', vrai: 5, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Formule littérale : a = frac(ΣF|m).', 'Application numérique : a = frac(6 000|1 200) = 5,0 m/s².', 'Le vecteur a est dirigé vers l’arrière.'],
        pieges: [[0.2, 'C’est la masse divisée par la force : faites ΣF divisée par m.'], [7200000, 'On divise la force par la masse.']],
        expl: 'a = 6 000 divisés par 1 200 = 5,0 m/s², vers l’arrière : la voiture ralentit.', indice: 'Isolez a dans ΣF = m × a.' } },
    { id: 'modele', titre: 'La soufflerie : quel modèle ?',
      texte: <>Deuxième situation : on mesure la <strong>résistance de l’air</strong> f<sub>air</sub>. Dans une soufflerie, la voiture est immobile sur une balance et l’air arrive à vitesse constante : la force est la même que si elle roulait à cette vitesse dans un air calme. Le tableur calcule deux rapports.</>,
      tache: { type: 'qcm', q: 'D’après les mesures, quel modèle convient ?', ordreFixe: true, bonne: 1,
        options: ['Elle est proportionnelle à la vitesse v', 'Elle est proportionnelle au carré de v', 'Elle reste la même, quelle que soit v'],
        expl: 'Le rapport f air / v² reste voisin de 0,40, alors que f air / v augmente sans cesse. Le modèle est f air = k × v².', indice: 'Cherchez la colonne qui reste presque constante.' } },
    { id: 'k', titre: 'Utiliser le modèle',
      texte: <>Le modèle est{F_AIR}avec k = 0,40{NB}N·s²/m² d’après le tableau. On veut la résistance de l’air à 36{NB}m/s, soit environ 130{NB}km/h, vitesse qui n’a pas été essayée.</>,
      tache: { type: 'num', q: 'Résistance de l’air à 36 m/s', unite: 'N', vrai: M.fAir(36), tol: 0.02, cs: 2, affiche: v => nbf(Math.round(v / 10) * 10, 0),
        calcul: () => ['Formule littérale : f_air = k × v².', 'Application numérique : f_air = 0,40 × 36² ≈ 520 N.'],
        pieges: [[14.4, 'La vitesse est au carré : 36² et non 36.'], [M.fAir(130), 'La vitesse doit être en m/s : 36 m/s, pas 130.'], [207.36, 'Élevez seulement v au carré, pas le produit k × v.']],
        expl: 'f air = 0,40 × 36² ≈ 520 N.', indice: 'Élevez 36 au carré, puis multipliez par 0,40.' } },
    { id: 'wp', titre: 'Le toboggan à colis',
      retenirTitre: 'Résistance de l’air', retenir: <><SvgCarteAir/>{F_AIR}<ul style={ULS}><li>Modèle établi à partir de mesures à vitesse constante. v en m/s.</li></ul></>,
      texte: <>Troisième situation : dans un entrepôt, un colis de 8{NB}kg part arrêté et glisse sur un toboggan de longueur L = 4,0{NB}m, qui descend de h = 1,5{NB}m. Le travail du poids ne dépend que de la hauteur descendue :{F_WP}g = 9,81{NB}N/kg.</>,
      tache: { type: 'num', q: 'Travail du poids pendant la glissade', unite: 'J', vrai: M.wPoids(8, 1.5), tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : W = m × g × h.', 'Application numérique : W = 8 × 9,81 × 1,5 ≈ 118 J.'],
        pieges: [[M.wPoids(8, 4), 'Le travail du poids dépend de la hauteur h, pas de la longueur L.'], [12, 'Il manque g = 9,81 N/kg.']],
        expl: 'W = 8 × 9,81 × 1,5 ≈ 118 J.', indice: 'm × g × h, avec la hauteur et non la longueur.' } },
    { id: 'ec', titre: 'La vitesse à l’arrivée',
      texte: <>Un capteur mesure la vitesse du colis en bas : v = 3,0{NB}m/s. Son énergie cinétique est{F_EC}</>,
      tache: { type: 'num', q: 'Énergie cinétique du colis en bas', unite: 'J', vrai: 36, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : Ec = frac(1|2) × m × v².', 'Application numérique : Ec = 0,5 × 8 × 3,0² = 36 J.'],
        pieges: [[72, 'N’oubliez pas le facteur un demi.'], [12, 'La vitesse est au carré : 3,0² = 9,0.']],
        expl: 'Ec = 0,5 × 8 × 9 = 36 J.', indice: 'Élevez 3,0 au carré d’abord.' } },
    { id: 'frott', titre: 'En déduire le frottement',
      texte: <>Le poids a fourni environ 118{NB}J, mais le colis n’a que 36{NB}J à l’arrivée. Le frottement, supposé constant, a un travail négatif :{F_WF}Le soutien, perpendiculaire au toboggan, ne travaille pas. Et la variation d’énergie cinétique vaut la somme des travaux :{F_TEC}</>,
      tache: { type: 'num', q: 'Norme de la force de frottement', unite: 'N', vrai: M.COLIS.f, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['36 − 0 = 118 − f × L.', 'Formule littérale : f = frac(W du poids − Ec|L).', 'Application numérique : f = frac(118 − 36|4,0) ≈ 20 N.'],
        pieges: [[29.5, 'Le poids n’a pas tout donné au colis : retirez d’abord les 36 J d’énergie cinétique.'], [38.5, 'Le travail du frottement est négatif : on fait 118 − 36, pas 118 + 36.'], [82, 'C’est le travail perdu, en joules : divisez par la longueur L.']],
        expl: 'f = (118 − 36) divisés par 4,0 ≈ 20 N.', indice: 'L’énergie manquante, divisée par la longueur.' } },
    { id: 'libre', titre: 'La chute libre : prévoir',
      retenirTitre: 'Frottement entre solides', retenir: <><SvgCarteFrott/>{F_TEC}<ul style={ULS}><li>Frottement constant : travail −f × L. On en déduit f à partir d’une mesure de vitesse.</li></ul></>,
      texte: <>Quatrième situation : on lâche une bille d’acier. En <strong>chute libre</strong>, seul le poids agit, de norme P = m × g.</>,
      tache: { type: 'qcm', q: 'Que prévoit le principe fondamental de la dynamique ?', ordreFixe: true, bonne: 0,
        options: ['a = g, quelle que soit la masse de la bille', 'a est plus grande pour une bille beaucoup plus lourde', 'v constante, car une seule force agit'],
        expl: 'm × a = m × g : la masse se simplifie, a = g = 9,81 m/s², vers le bas.', indice: 'Écrivez m × a = P, puis remplacez P.' } },
    { id: 'valider', titre: 'La chute libre : vérifier',
      texte: <>Une caméra donne la vitesse de la bille tous les 0,1{NB}s. Les points de v(t) sont presque alignés : la pente de la droite qui va de l’origine au dernier point est l’accélération mesurée.</>,
      tache: { type: 'num', q: 'Accélération mesurée de la bille', unite: 'm/s²', vrai: M.MES_BILLE[6] / 0.6, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Lecture : à t = 0,6 s, v ≈ 5,9 m/s.', 'Formule littérale : a = frac(Δv|Δt).', 'Application numérique : a = frac(5,9|0,6) ≈ 9,8 m/s².'],
        pieges: [[5.87, 'C’est la vitesse finale : divisez-la par la durée.'], [3.52, 'On divise la variation de vitesse par la durée.'], [0.1, 'C’est la durée divisée par la vitesse.']],
        expl: 'a ≈ 9,8 m/s², très proche de g = 9,81 m/s² : le modèle de la chute libre est validé pour la bille.', indice: 'Lisez le dernier point, à t = 0,6 s.' } },
    { id: 'volant', titre: 'Et avec un volant de badminton ?',
      texte: <>Même mesure avec un volant de badminton. Au tableur, l’accélération entre deux mesures vaut successivement {M.accelerations(M.MES_VOLANT).map(a => nbf(a, 1)).join(' ; ')}{NB}m/s².</>,
      tache: { type: 'qcm', q: 'Le modèle de la chute libre convient-il au volant ?', ordreFixe: true, bonne: 2,
        options: ['Oui : la première valeur est proche de g', 'Oui : il est lâché sans vitesse initiale', 'Non : l’accélération diminue, car l’air agit'],
        expl: 'L’accélération diminue quand la vitesse augmente : la résistance de l’air n’est plus négligeable. Le modèle n’est acceptable qu’au tout début.', indice: 'En chute libre, l’accélération devrait rester la même.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Chute libre', retenir: <><SvgCarteChute/><ul style={ULS}><li>Chute libre : seul le poids, a = g. Elle se vérifie avec la pente de v(t).</li></ul></>,
      texte: <>Vous savez passer de l’accélération aux forces et des forces à l’accélération, modéliser la résistance de l’air, trouver un frottement avec l’énergie cinétique et juger le modèle de la chute libre. Explorez maintenant.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const iE = id => ETAPES.findIndex(e => e.id === id);
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const apres = id => idx > iE(id) || (idE === id && reussie);
  const situation = idx <= iE('frein') ? 'route' : idx <= iE('k') ? 'air' : idx <= iE('frott') ? 'tobo' : 'chute';
  const tg = useHorloge(enGuide, `${situation}-${idE === 'uniforme' ? 'u' : idE === 'frein' ? 'f' : 'd'}`, 3);

  const sceneRouteGuide = () => {
    if (idE === 'uniforme') return <SceneRoute x={M.V_DEM * tg} v={M.V_DEM} f={M.F_RES} Fm={reussie ? M.F_RES : 0} verticales valeurs={{ f: `300${NB}N`, F: reussie ? `300${NB}N` : null }} etroit={etroit}/>;
    if (idE === 'frein') {
      const u = tg % 5.5, t = Math.min(u, 4), v = 20 - 5 * t;
      return <SceneRoute x={20 * t - 2.5 * t * t} v={v} a={v > 0 ? -5 : 0} f={v > 0 ? M.F_FREIN : 0} voirA={reussie} feux={v > 0} verticales
        valeurs={{ f: `6${'\u202f'}000${NB}N`, a: reussie && v > 0 ? `a = 5,0${NB}m/s²` : null }} etroit={etroit}/>;
    }
    const t = Math.min(tg % 9.5, M.T_DEM);
    const forces = iE(idE) >= iE('motrice');
    return <SceneRoute x={M.A_DEM * t * t / 2} v={M.A_DEM * t} a={M.A_DEM} voirA={apres('sens')} verticales={forces} Fm={forces ? 3300 : 0} f={forces ? M.F_RES : 0}
      valeurs={{ a: apres('acc') ? `a = 2,5${NB}m/s²` : null, F: apres('motrice') ? `3${'\u202f'}300${NB}N` : null, f: forces ? `300${NB}N` : null }} etroit={etroit}/>;
  };
  const sceneGuide = () => {
    const col = { display: 'grid', gap: 8 };
    if (situation === 'route') {
      const t = Math.min(tg % 9.5, M.T_DEM);
      const graphe = idE === 'acc' && <GrapheDem etroit={etroit} point={[t, M.A_DEM * t]}/>;
      return <div style={col}>{etroit && graphe ? graphe : <>{sceneRouteGuide()}{graphe}</>}</div>;
    }
    if (situation === 'air') {
      const i = idE === 'k' ? 4 : Math.floor(tg / 2.5) % M.MESURES_AIR.length;
      // au téléphone, un seul des deux dans la bande collée en bas : le tableau pour choisir le modèle, la soufflerie ensuite
      return <div style={col}>{etroit && idE === 'modele' ? null : <SceneSoufflerie v={M.MESURES_AIR[i][0]} t={tg} etroit={etroit}/>}{etroit && idE === 'k' ? null : tableauAir(etroit, true, idE === 'modele' ? i : null)}</div>;
    }
    if (situation === 'tobo') return <div style={col}><SceneToboggan ob={M.toboggan(M.COLIS.f)} t={tg} etroit={etroit} forces={idE === 'frott'}
      valeurs={{ depart: 'départ arrêté', v: idE === 'wp' ? '' : `en bas : v = 3,0${NB}m/s` }}/></div>;
    if (idE === 'libre') return <SceneChute objets={[{ cle: 'bille', ...M.OBJETS.bille }]} t={tg} etroit={etroit} sansAir/>;
    const graphe = idE === 'valider' ? <GrapheChute etroit={etroit} series={[serie(M.MES_BILLE, BLEU)]} titre="bille : vitesse v (m/s)"/>
      : <GrapheChute etroit={etroit} series={[serie(M.MES_BILLE, BLEU), serie(M.MES_VOLANT, ORANGE)]} titre="bleu : bille ; orange : volant (m/s)"/>;
    return <div style={col}>{!etroit && <SceneChute objets={idE === 'valider' ? [{ cle: 'bille', ...M.OBJETS.bille }] : [{ cle: 'bille', ...M.OBJETS.bille }, { cle: 'volant', ...M.OBJETS.volant }]} t={tg} etroit={etroit}/>}{graphe}{idE === 'valider' && !etroit && tableauChute('bille d’acier', M.MES_BILLE)}</div>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [sit, setSit] = useState('route');
  const [Fm, setFm] = useState(900), [mAuto, setMAuto] = useState(M.M);
  const [fSol, setFSol] = useState(20);
  const [objet, setObjet] = useState('volant'), [air, setAir] = useState('air');
  const [touche, setTouche] = useState(false), [pause, setPause] = useState(false), [tour, setTour] = useState(0), [fige, setFige] = useState(0);
  const tx = useHorloge(enExplore && !pause, `${sit}-${Fm}-${mAuto}-${fSol}-${objet}-${air}-${tour}`, 6);
  const tAff = pause ? fige : tx;
  const toucher = f => x => { setTouche(true); setPause(false); f(x); };
  const chips = l => <div role="status" className="fo-chips">{l.map(([n, val, c]) => (
    <div key={n} style={{ ...styleBoite, padding: '6px 8px', textAlign: 'center' }}>
      <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div>
      <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, fontWeight: 700, color: c }}>{val}</div>
    </div>))}</div>;
  // voiture : 120 s de parcours rejouées en 15 s
  const courbe = M.courbeVoiture(Fm, mAuto), tv = Math.min(120, (tAff % 17) * 8), pv = courbe[Math.floor(tv)];
  const xv = courbe.slice(0, Math.floor(tv) + 1).reduce((s, p) => s + p[1], 0);
  const tobo = M.toboggan(fSol);
  const obj = { cle: objet, ...M.OBJETS[objet] }, vl = air === 'air' ? obj.vLim : Infinity;
  const exploration = (
    <div>
      <div role="group" aria-label="Situation étudiée" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }}>
        {[['route', 'La voiture et l’air'], ['tobo', 'Le toboggan'], ['chute', 'La chute']].map(([k, l]) => <button key={k} type="button" onClick={() => { setSit(k); setPause(false); }} aria-pressed={sit === k} style={styleBouton(sit === k, BLEU)}>{l}</button>)}
      </div>
      <div className="fo-ex">
        <div style={{ minWidth: 0, display: 'grid', gap: 8, alignContent: 'start' }}>
          {sit === 'route' && <><SceneRoute x={xv / 4} v={pv[1]} a={pv[2]} Fm={Fm} f={M.resistances(pv[1])} valeurs={{ F: `${nbf(Fm, 0)}${NB}N`, f: `${nbf(M.resistances(pv[1]), 0)}${NB}N`, a: `a = ${nbf(pv[2], 2)}${NB}m/s²` }} etroit={etroit}
              poignee={{ invite: !touche, valeur: Fm, regler: toucher(setFm) }}/>
            <GrapheV etroit={etroit} tMax={120} vMax={60} pasT={10} pasV={5} majT={20} majV={10} point={[pv[0], pv[1]]}
              series={[{ pts: courbe.map(p => [p[0], p[1]]), coul: VERT }, { pts: [[0, M.vMax(Fm)], [120, M.vMax(Fm)]], coul: ROUGE, tirets: true }]}/></>}
          {sit === 'tobo' && <SceneToboggan ob={tobo} t={tAff} etroit={etroit} forces valeurs={{ depart: 'départ arrêté', v: tobo.v > 0 ? `en bas : v = ${nbf(tobo.v, 1)}${NB}m/s` : '' }} poignee={{ invite: !touche, valeur: fSol, regler: toucher(setFSol) }}/>}
          {sit === 'chute' && <><SceneChute objets={[obj]} t={tAff} etroit={etroit} sansAir={air === 'vide'}/>
            <GrapheChute etroit={etroit} titre="vitesse v (m/s)" series={[{ pts: Array.from({ length: 25 }, (_, i) => [i * 0.025, M.vChute(i * 0.025, vl)]), coul: ORANGE }, { pts: [[0, 0], [0.6, M.vChute(0.6)]], coul: BLEU, tirets: true }]}/></>}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => { if (pause) { setPause(false); setTour(n => n + 1); } else { setFige(tx); setPause(true); } }} style={styleBouton(true, '#475569')}>{pause ? '▶ Relancer' : <><Pic n="pause"/>Pause</>}</button>
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{{ route: 'Faites glisser le point orange pour changer la force motrice. Pointillés rouges : vitesse limite.', tobo: 'Faites glisser le point orange pour changer le frottement.', chute: 'Choisissez un objet, avec ou sans air. Pointillés bleus : chute libre.' }[sit]}</div>
        </div>
        <div style={{ minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, alignContent: 'start' }}>
          {sit === 'route' && <><div style={styleBoite}><Seg label="Masse de la voiture" valeur={mAuto} onChange={x => { setMAuto(x); setPause(false); }} options={[[1200, '1 200 kg'], [1800, '1 800 kg']]}/></div>
            {chips([['Temps', `${nbf(pv[0], 0)}${NB}s`, KIT.txt], ['Vitesse v', `${nbf(pv[1], 1)}${NB}m/s`, VERT], ['Résultante ΣF', `${nbf(Math.max(0, Fm - M.resistances(pv[1])), 0)}${NB}N`, ROSE], ['Vitesse limite', `${nbf(M.vMax(Fm), 0)}${NB}m/s`, ROUGE]])}
            <div style={styleBoite}>{F_PFD}<div style={{ fontSize: 13, color: KIT.txt2 }}>Ici les frottements sont : roulement (140{NB}N) + air (0,40 × v²).</div></div></>}
          {sit === 'tobo' && <>{chips([['Travail du poids', `${nbf(M.wPoids(8, 1.5), 0)}${NB}J`, VIOLET], ['Travail du frottement', `−${nbf(fSol * 4, 0)}${NB}J`, ROUGE], ['Ec en bas', `${nbf(M.ec(8, tobo.v), 0)}${NB}J`, VERT], ['Accélération', `${nbf(tobo.a, 2)}${NB}m/s²`, ROSE]])}
            <div style={{ ...styleBoite, fontSize: 13 }}>{F_TEC}</div></>}
          {sit === 'chute' && <><div style={styleBoite}>
              <Seg label="Objet" valeur={objet} onChange={x => { setObjet(x); setPause(false); }} options={[['bille', 'bille'], ['pingpong', 'ping-pong'], ['volant', 'volant']]}/>
              <Seg label="Milieu" valeur={air} onChange={x => { setAir(x); setPause(false); }} options={[['air', 'dans l’air'], ['vide', 'sans air']]}/></div>
            {chips([['v après 0,6 s', `${nbf(M.vChute(0.6, vl), 1)}${NB}m/s`, ORANGE], ['Chute libre', `${nbf(M.vChute(0.6), 1)}${NB}m/s`, BLEU]])}</>}
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('resultante'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const pieges = () => d.genre === 'resultante' ? [[d.a, 'C’est l’accélération : multipliez-la par la masse.'], [d.m * d.a * d.T, 'Divisez la vitesse par la durée avant de multiplier par la masse.']]
    : d.genre === 'air' ? [[d.f1 * d.v2 / d.v1, 'La résistance varie comme le carré de la vitesse, pas comme la vitesse.'], [d.k, 'C’est le coefficient k : multipliez-le par la nouvelle vitesse au carré.']]
    : [[M.wPoids(d.m, d.h) / d.L, 'Retirez d’abord l’énergie cinétique à l’arrivée.'], [M.wPoids(d.m, d.h) - M.ec(d.m, d.v), 'C’est un travail en joules : divisez par la longueur.']];
  const verifier = () => {
    const ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, 0.04);
    const msg = ok ? `✓ Juste : ${nbf(d.vrai, d.vrai < 100 ? 1 : 0)} ${d.unite}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges(), tol: 0.03 });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ resultante: noterR, air: noterA, toboggan: noterT })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['resultante', 'Résultante'], ['air', 'Air'], ['toboggan', 'Frottement']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{{ resultante: 'Défi : la résultante des forces', air: 'Défi : la résistance de l’air', toboggan: 'Défi : le frottement du toboggan' }[d.genre]}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'resultante' && <>Un véhicule de <strong>{nbf(d.m, 0)}{NB}kg</strong> démarre en ligne droite. Le graphique donne sa vitesse. Quelle est la norme de la résultante des forces, en N ?</>}
      {d.genre === 'air' && <>Sur un autre véhicule, on a mesuré f<sub>air</sub> = <strong>{d.f1}{NB}N</strong> à <strong>{d.v1}{NB}m/s</strong>. On admet le modèle f<sub>air</sub> = k × v². Que vaut f<sub>air</sub> à <strong>{d.v2}{NB}m/s</strong> ?</>}
      {d.genre === 'toboggan' && <>Un colis de <strong>{d.m}{NB}kg</strong> part arrêté, descend de <strong>{nbc(d.h)}{NB}m</strong> sur un toboggan de <strong>{d.L}{NB}m</strong> et arrive à <strong>{nbc(d.v)}{NB}m/s</strong>. Que vaut le frottement, supposé constant, en N ? (g = 9,81{NB}N/kg)</>}
    </div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
      onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{d.unite}</label>
    <IndiceDefi cache={defi.verifie && defi.ok}>{{ resultante: <>La pente du segment donne a, puis ΣF = m × a.</>, air: <>Calculez k avec la mesure, puis appliquez le modèle à la nouvelle vitesse.</>, toboggan: <>Travail du poids, moins énergie cinétique à l’arrivée : c’est ce que le frottement a retiré sur la longueur L.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {d.genre === 'resultante' && <div>Lecture : {nbc(d.a * d.T)}{NB}m/s à {d.T}{NB}s, donc a = {nbc(d.a)}{NB}m/s². ΣF = m × a = {nbf(d.m, 0)} × {nbc(d.a)} = <strong>{nbf(d.vrai, 0)}{NB}N</strong>.</div>}
      {d.genre === 'air' && <div>k = {d.f1} divisé par {d.v1}² = {nbc(Math.round(d.k * 1000) / 1000)} ; f<sub>air</sub> = k × {d.v2}² = <strong>{nbf(d.vrai, 0)}{NB}N</strong>.</div>}
      {d.genre === 'toboggan' && <div>W du poids = {nbf(M.wPoids(d.m, d.h), 0)}{NB}J ; E<sub>c</sub> = {nbf(M.ec(d.m, d.v), 0)}{NB}J ; f = la différence divisée par {d.L}{NB}m = <strong>{nbf(d.vrai, 1)}{NB}N</strong>.</div>}
    </VoirCorrection>
  </div>);
  const td = useHorloge(enDefi, d ? `${d.genre}-${d.vrai}` : '', 3);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'resultante') return <GrapheV etroit={etroit} series={[{ pts: [[0, 0], [d.T, d.a * d.T]], coul: VERT }]} tMax={10} vMax={25} pasT={1} pasV={1} majT={2} majV={5}/>;
    if (d.genre === 'air') return <SceneSoufflerie v={[10, 15, 20, 25, 30][Math.floor(td / 2) % 5]} t={td} etroit={etroit}/>;
    return <SceneToboggan ob={{ ...M.toboggan(Math.max(0, d.vrai), d) }} t={td} etroit={etroit} valeurs={{ depart: 'départ arrêté' }}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Quatre situations séparées</strong> : chacune a ses forces et ses hypothèses. On ne les mélange pas.</li>
      <li><strong>Objets vus comme des points</strong> en translation ; rotation des roues non étudiée.</li>
      <li><strong>Démarrage</strong> : frottements pris égaux à 300{NB}N pendant toute la phase (en réalité ils augmentent avec la vitesse), accélération constante.</li>
      <li><strong>Freinage</strong> : force constante, autres frottements négligés.</li>
      <li><strong>Exploration de la voiture</strong> : force motrice constante et roulement de 140{NB}N. Une vraie voiture ne peut pas garder la même force à grande vitesse : la puissance de son moteur la limite.</li>
      <li><strong>Soufflerie</strong> : le modèle k × v² n’est vérifié qu’entre 10 et 30{NB}m/s ; au-delà, c’est une prévision. Valeurs de mesure choisies pour l’exercice.</li>
      <li><strong>Toboggan</strong> : frottement supposé constant, résistance de l’air négligée.</li>
      <li><strong>Chute</strong> : mesures de la bille et du volant construites pour l’exercice, avec des ordres de grandeur réalistes.</li>
      <li><strong>Longueurs des flèches</strong> : elles ne sont pas toutes à la même échelle ; les forces verticales sont très raccourcies.</li>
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
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Principe fondamental de la dynamique : accélération et résistance de l’air</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une voiture qui démarre, une soufflerie, un toboggan à colis et une chute filmée.</div>
      {!enExplore && <div className={`fo-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : enDefi && defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ resultante: suiviR, air: suiviA, toboggan: suiviT }[d.genre]}/></div> : <div/>}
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
            <li>Pourquoi l’accélération de la voiture diminue-t-elle alors que la force motrice ne change pas ?</li>
            <li>À force motrice égale, qu’est-ce qu’une voiture plus lourde change : la vitesse limite ou le temps pour l’atteindre ?</li>
            <li>Sur le toboggan, à partir de quel frottement le colis reste-t-il immobile ?</li>
            <li>Quel objet s’écarte le plus de la chute libre ? Et sans air ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_A}{F_PFD}{F_AIR}{F_TEC}<ul style={ULS}><li>Vitesse constante en ligne droite : accélération nulle, résultante nulle.</li><li>Chute libre : seul le poids agit, a = g.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
