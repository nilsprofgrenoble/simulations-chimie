import { useState } from "react";
import { declarerDefis } from "../suivi";
import { Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille, Reglage } from "./TpCoquille";
import * as M from "./sti1UsModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneDelai, SceneLambda, SceneObstacle, SceneTube, CarteCelerite, CarteObstacle, CarteGuide } from "./Sti1UsScenes";

// ====================================================
// SIM 512 — TP « Ultrasons : célérité, obstacles et guide d’onde » (première STI2D, « Ondes sonores » et « Notion d’onde »).
//  Capacités et modèle : en-tête de sti1UsModele.js.
// ====================================================
const { NB, nbf, OBSTACLES } = M;
const SIM_ID = 512, CLE = 'sti1-us-p1';
declarerDefis(SIM_ID, [['delai', 'Célérité par le retard'], ['lambda', 'Célérité par la longueur d’onde'], ['echo', 'Distance par un écho'], ['obstacle', 'Que fait l’onde ?']]);
const F_C = <Formule><mi>c</mi><mo>=</mo><mfrac><mi>d</mi><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_L = <Formule><mi>c</mi><mo>=</mo><mi>λ</mi><mo>×</mo><mi>f</mi></Formule>;

export function SimulationUltrasonsSti1() {
  const [vu, setVu] = useState({ salve: false, lambda: false, metal: false, mousse: false, sans: false, tube: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const bouton = (k, texte) => <Rangee><Bouton actif={vu[k]} onClick={() => note(k)}>{texte}</Bouton></Rangee>;
  const ETAPES = [
    { id: 'but', titre: 'Voir les ultrasons',
      texte: <>Les ultrasons sont des sons trop aigus pour l’oreille. Un récepteur les transforme en signal électrique.</>,
      tache: { type: 'qcm', q: 'Avec quel appareil voir ce signal au cours du temps ?', ordreFixe: true, bonne: 1, options: ['un sonomètre posé sur la table', 'un oscilloscope relié au récepteur', 'un ohmmètre relié à l’émetteur'],
        expl: 'L’oscilloscope trace la tension au cours du temps.', indice: 'On veut un graphique en fonction du temps.' } },
    { id: 'salve', titre: 'Envoyer une salve',
      texte: <>L’émetteur et le récepteur sont à <strong>d = 68{NB}cm</strong>. L’oscilloscope montre la salve émise et la salve reçue.{bouton('salve', 'Envoyer une salve')}</>,
      tache: { type: 'action', ok: vu.salve, consigne: vu.salve ? 'La salve reçue est décalée de 2 carreaux, soit 2,0 ms.' : 'Envoyez une salve.' } },
    { id: 'delai', titre: 'La célérité par le retard',
      texte: <>La salve parcourt <strong>68{NB}cm</strong> en <strong>Δt = 2,0{NB}ms</strong>.{F_C}</>,
      tache: { type: 'num', q: 'Célérité du son dans l’air', unite: 'm/s', vrai: 340, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Convertissez en mètres et en secondes.',
        calcul: () => ['c = frac(0,68 m|0,0020 s) = 340 m/s'], pieges: [[34, 'La distance vaut 0,68 m.'], [0.34, 'Δt = 0,0020 s et non 2,0 s.']], expl: 'Le son parcourt environ 340 mètres par seconde.', indice: '68 cm = 0,68 m ; 2,0 ms = 0,0020 s.' } },
    { id: 'lambda', titre: 'La longueur d’onde',
      texte: <>En signal continu (f = 40{NB}kHz), reculez le récepteur : les deux signaux reviennent en phase à chaque longueur d’onde.{bouton('lambda', 'Reculer de 10 coïncidences')}</>,
      tache: { type: 'action', ok: vu.lambda, consigne: vu.lambda ? '10 coïncidences : le récepteur a reculé de 85 mm.' : 'Comptez 10 coïncidences.' } },
    { id: 'lambdac', titre: 'Une seule longueur d’onde',
      texte: <>Le récepteur a reculé de <strong>85{NB}mm</strong> pour 10 longueurs d’onde.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ', unite: 'mm', vrai: 8.5, tol: 0.02, affiche: v => nbf(v), aide: 'Divisez par le nombre de longueurs d’onde.',
        calcul: () => ['λ = frac(85 mm|10) = 8,5 mm'], pieges: [[85, 'C’est la distance pour 10 longueurs d’onde.']], expl: 'Mesurer 10 longueurs d’onde divise l’erreur de lecture par 10.', indice: '85 divisé par 10.' } },
    { id: 'clambda', titre: 'Vérifier la célérité',
      retenirTitre: 'Mesurer une célérité', retenir: <CarteCelerite/>,
      texte: <><strong>λ = 8,5{NB}mm</strong> et <strong>f = 40{NB}kHz</strong>.{F_L}</>,
      tache: { type: 'num', q: 'Célérité obtenue', unite: 'm/s', vrai: 340, tol: 0.02, affiche: v => nbf(v, 0), aide: 'λ en mètres, f en hertz.',
        calcul: () => ['c = 0,0085 m × 40 000 Hz = 340 m/s'], pieges: [[340000, 'Convertissez λ en mètres.']], expl: 'Les deux méthodes donnent la même célérité.', indice: '8,5 mm = 0,0085 m.' } },
    { id: 'metal', titre: 'Une plaque de métal',
      texte: <>Une plaque de métal est posée entre les deux. On mesure l’amplitude reçue <strong>derrière</strong> puis <strong>devant</strong> (en % de la mesure sans plaque).{bouton('metal', 'Mesurer des deux côtés')}</>,
      tache: { type: 'action', ok: vu.metal, consigne: vu.metal ? 'Derrière : 2 %. Devant : 90 %.' : 'Mesurez les deux amplitudes.' } },
    { id: 'qmetal', titre: 'Que fait le métal ?',
      texte: <>Derrière le métal : <strong>2{NB}%</strong>. Devant : <strong>90{NB}%</strong>.</>,
      tache: { type: 'qcm', q: 'Le métal surtout :', ordreFixe: true, bonne: 0, options: ['réfléchit l’onde', 'transmet l’onde', 'absorbe l’onde'],
        expl: 'L’onde repart presque entièrement : c’est une réflexion.', indice: 'Où retrouve-t-on le signal ?' } },
    { id: 'mousse', titre: 'Une plaque de mousse',
      texte: <>On remplace le métal par de la mousse.{bouton('mousse', 'Mesurer des deux côtés')}</>,
      tache: { type: 'action', ok: vu.mousse, consigne: vu.mousse ? 'Derrière : 12 %. Devant : 10 %.' : 'Mesurez les deux amplitudes.' } },
    { id: 'qmousse', titre: 'Que fait la mousse ?',
      retenirTitre: 'Trois comportements', retenir: <CarteObstacle/>,
      texte: <>Derrière la mousse : <strong>12{NB}%</strong>. Devant : <strong>10{NB}%</strong>.</>,
      tache: { type: 'qcm', q: 'La mousse surtout :', ordreFixe: true, bonne: 2, options: ['réfléchit l’onde', 'transmet l’onde', 'absorbe l’onde'],
        expl: 'Presque rien ne repart et presque rien ne traverse : le reste est absorbé.', indice: 'Ce qui n’est ni réfléchi ni transmis est absorbé.' } },
    { id: 'sans', titre: 'Loin, sans guide',
      texte: <>Plus de plaque. Le récepteur est à <strong>100{NB}cm</strong> (référence 100{NB}% à 10{NB}cm).{bouton('sans', 'Mesurer sans tube')}</>,
      tache: { type: 'action', ok: vu.sans, consigne: vu.sans ? 'Il ne reste que 10 % : l’onde s’est étalée.' : 'Mesurez l’amplitude.' } },
    { id: 'tube', titre: 'Avec un tube',
      texte: <>Placez un tube entre l’émetteur et le récepteur.{bouton('tube', 'Poser le tube et mesurer')}</>,
      tache: { type: 'action', ok: vu.tube, consigne: vu.tube ? '73 % à 100 cm : beaucoup plus qu’avant.' : 'Posez le tube.' } },
    { id: 'qtube', titre: 'À quoi sert le guide ?',
      retenirTitre: 'Guide d’onde', retenir: <CarteGuide/>,
      texte: <>Sans tube : <strong>10{NB}%</strong>. Avec le tube : <strong>73{NB}%</strong>.</>,
      tache: { type: 'qcm', q: 'Le tube est un guide d’onde parce qu’il :', ordreFixe: true, bonne: 1, options: ['ajoute de l’énergie à l’onde émise', 'empêche l’onde de s’étaler partout', 'augmente la fréquence de l’onde'],
        expl: 'L’onde reste enfermée, comme la lumière dans une fibre optique.', indice: 'Aucune source d’énergie dans le tube.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>célérité : par le retard ou par la longueur d’onde{NB};</li><li>obstacle : réflexion, transmission ou absorption{NB};</li><li>un guide d’onde évite l’étalement.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : changez la distance, l’obstacle, le tube.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    const del = p => <SceneDelai dist={68} etroit={etroit} {...p}/>, obs = p => <SceneObstacle etroit={etroit} {...p}/>, tube = p => <SceneTube etroit={etroit} {...p}/>;
    if (idE === 'but') return del({});
    if (idE === 'salve') return del({ mesure: vu.salve });
    if (idE === 'delai') return del({ mesure: true });
    if (idE === 'lambda') return <SceneLambda n={vu.lambda ? 10 : 0} etroit={etroit}/>;
    if (idE === 'lambdac' || idE === 'clambda') return <SceneLambda n={10} etroit={etroit}/>;
    if (idE === 'metal') return obs({ obstacle: 'plaque de métal', muet: !vu.metal, recepteur: vu.metal ? 'devant' : 'derrière' });
    if (idE === 'qmetal') return obs({ obstacle: 'plaque de métal', recepteur: 'devant' });
    if (idE === 'mousse') return obs({ obstacle: 'plaque de mousse', muet: !vu.mousse });
    if (idE === 'qmousse') return obs({ obstacle: 'plaque de mousse' });
    if (idE === 'sans') return tube({ muet: !vu.sans });
    if (idE === 'tube') return tube({ tube: vu.tube });
    return tube({ tube: true });
  };

  // ════════════════ TP LIBRE ════════════════
  const [dist, setDist] = useState(50), [obstacle, setObstacle] = useState('aucun'), [recepteur, setRecepteur] = useState('derrière'), [tube, setTube] = useState(false);
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><SceneDelai dist={dist} mesure etroit={etroit}/></div><div><SceneObstacle obstacle={obstacle} recepteur={recepteur} etroit={etroit}/></div><div><SceneTube dist={dist} tube={tube} etroit={etroit}/></div></div>
      <div className="tp-col">
        <Reglage nom="Distance" valeur={dist} affiche={`${dist} cm`} min={20} max={100} pas={5} onChange={setDist}/>
        <Grille><Puce nom="retard" couleur={ORANGE}>{nbf(M.delaiMs(dist))}{NB}ms</Puce><Puce nom="célérité" couleur={BLEU}>{M.C_AIR}{NB}m/s</Puce></Grille>
        <Rangee titre="Obstacle">{Object.keys(OBSTACLES).map(k => <Bouton key={k} actif={obstacle === k} onClick={() => setObstacle(k)}>{k}</Bouton>)}</Rangee>
        <Rangee titre="Récepteur"><Bouton actif={recepteur === 'derrière'} onClick={() => setRecepteur('derrière')}>derrière</Bouton><Bouton actif={recepteur === 'devant'} onClick={() => setRecepteur('devant')}>devant (réflexion)</Bouton></Rangee>
        <Grille><Puce nom="absorbé">{M.absorbe(obstacle)}{NB}%</Puce></Grille>
        <Rangee titre="Tube (guide d’onde)"><Bouton actif={!tube} onClick={() => setTube(false)}>sans</Bouton><Bouton actif={tube} onClick={() => setTube(true)}>avec</Bouton></Rangee>
      </div>
    </div>);

  const DEFIS = [
    { g: 'delai', nom: 'Retard', unite: 'm/s', rate: 'Distance en mètres divisée par le retard en secondes.', aide: F_C,
      enonce: d => <>Une salve parcourt <strong>{d.dist}{NB}cm</strong> en <strong>{nbf(d.dt)}{NB}ms</strong>. Quelle est la célérité, en m/s ?</>,
      corrige: d => <>c = {nbf(d.dist / 100)} m divisé par {nbf(d.dt / 1000, 4)} s = {nbf(d.vrai, 0)} m/s</>, scene: (d, g, etroit) => <SceneDelai dist={d.dist} mesure muet etroit={etroit}/> },
    { g: 'lambda', nom: 'Longueur d’onde', unite: 'm/s', rate: 'Trouvez d’abord une seule longueur d’onde.', aide: F_L,
      enonce: d => <>À <strong>{d.f}{NB}kHz</strong>, <strong>{d.n}</strong> longueurs d’onde mesurent <strong>{nbf(d.total, 0)}{NB}mm</strong>. Quelle célérité, en m/s ?</>,
      corrige: d => <>λ = {nbf(d.total, 0)} divisé par {d.n} = {nbf(d.total / d.n)} mm ; c = λ × f = {nbf(d.vrai, 0)} m/s</>, scene: (d, g, etroit) => <SceneLambda n={10} muet etroit={etroit}/> },
    { g: 'echo', nom: 'Écho', unite: 'cm', rate: 'L’onde fait l’aller et le retour : divisez par 2.', aide: <>c = 340 m/s ; l’onde parcourt 2 × d.</>,
      enonce: d => <>Un capteur reçoit l’écho <strong>{d.dt}{NB}ms</strong> après l’émission. À quelle distance est l’obstacle, en cm ? (c = 340 m/s)</>,
      corrige: d => <>d = 340 × {nbf(d.dt / 1000, 3)} divisé par 2 = {nbf(d.vrai / 100)} m = {nbf(d.vrai, 0)} cm</>, scene: (d, g, etroit) => <SceneObstacle obstacle="plaque de métal" muet etroit={etroit}/> },
    { g: 'obstacle', nom: 'Obstacle', unite: '', choix: ['réflexion', 'transmission', 'absorption'], rate: 'Regardez ce qui domine ; le reste est absorbé.', aide: <>Le reste, ni réfléchi ni transmis, est absorbé.</>,
      enonce: d => <>Devant un obstacle : <strong>{d.r}{NB}%</strong>. Derrière : <strong>{d.t}{NB}%</strong>. Quel phénomène domine ?</>,
      corrige: d => <>Réfléchi {d.r} %, transmis {d.t} %, absorbé {100 - d.r - d.t} % : {d.vrai}.</>, scene: (d, g, etroit) => <SceneObstacle obstacle="plaque de mousse" muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : ultrasons, obstacles et guide d’onde" accroche="Mesurez la célérité du son de deux façons, observez ce qu’une onde fait sur un obstacle, puis guidez-la dans un tube."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Célérité</strong> de 340{NB}m/s dans l’air à température ambiante.</li><li><strong>Amplitudes reçues</strong> avec obstacle ou tube : valeurs inventées, en ordres de grandeur.</li><li>L’absorption est comptée comme le reste (en amplitude) : c’est une simplification.</li></>}
    essayer={['Doublez la distance : que devient le retard ?', 'Quel obstacle laisse presque tout passer ?', 'Le tube change-t-il beaucoup à courte distance ?']}
    retenir={<>{F_C}{F_L}</>}/>;
}
