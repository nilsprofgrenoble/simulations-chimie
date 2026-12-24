import { useState } from "react";
import { declarerDefis } from "../suivi";
import { Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille } from "./TpCoquille";
import * as M from "./sti1MvModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { ScenePointage, SceneGraphe, CartePointage, CarteVitesse, CarteAccel } from "./Sti1MvScenes";

// ====================================================
// SIM 514 — TP « Pointer un film : vitesses et accélérations » (première et terminale STI2D, « Énergie mécanique »).
//  Capacités et modèle : en-tête de sti1MvModele.js.
// ====================================================
const { NB, nbf, CAS } = M;
const SIM_ID = 514, CLE = 'sti1-mv-p1';
declarerDefis(SIM_ID, [['vitesse', 'Vitesse instantanée'], ['accel', 'Accélération'], ['distance', 'Distance parcourue'], ['nature', 'Nature du mouvement']]);
const F_V = <Formule><msub><mi>v</mi><mi>i</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>x</mi><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>−</mo><msub><mi>x</mi><mrow><mi>i</mi><mo>−</mo><mn>1</mn></mrow></msub></mrow><mrow><mn>2</mn><mo>×</mo><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_A = <Formule><mi>a</mi><mo>=</mo><mfrac><mrow><msub><mi>v</mi><mn>2</mn></msub><mo>−</mo><msub><mi>v</mi><mn>1</mn></msub></mrow><mrow><msub><mi>t</mi><mn>2</mn></msub><mo>−</mo><msub><mi>t</mi><mn>1</mn></msub></mrow></mfrac></Formule>;
const th = { padding: '3px 8px', border: '1px solid #cbd5e1', textAlign: 'center' };
const Tableau = ({ cas, n }) => <table style={{ borderCollapse: 'collapse', fontSize: 14, margin: '8px auto' }}><tbody><tr><th style={th}>image</th>{M.positions(cas).slice(0, n).map((_, i) => <td key={i} style={th}>{i}</td>)}</tr><tr><th style={th}>x (cm)</th>{M.positions(cas).slice(0, n).map((v, i) => <td key={i} style={th}>{nbf(v, 1)}</td>)}</tr></tbody></table>;

export function SimulationPointageSti() {
  const [vu, setVu] = useState({ etal: false, n: 1, graphe: false, n2: 1 });
  const note = (k, v) => setVu(o => ({ ...o, [k]: v }));
  const x = M.positions('piste inclinée');
  const ETAPES = [
    { id: 'but', titre: 'Filmer le mouvement',
      texte: <>On filme un chariot qui descend une piste inclinée, avec une image toutes les <strong>0,2{NB}s</strong>.</>,
      tache: { type: 'qcm', q: 'Que faut-il mettre dans le champ de la caméra ?', ordreFixe: true, bonne: 1, options: ['un chronomètre à la place de la règle', 'une règle étalon dans le plan du mouvement', 'un thermomètre près de la piste'],
        expl: 'La règle permet de convertir les distances sur l’image en centimètres réels.', indice: 'Comment mesurer une distance sur une image ?' } },
    { id: 'etalon', titre: 'Étalonner',
      retenirTitre: 'Bien filmer', retenir: <CartePointage/>,
      texte: <>Indiquez à l’ordinateur que la règle mesure <strong>50{NB}cm</strong>.<Rangee><Bouton actif={vu.etal} onClick={() => note('etal', true)}>Étalonner</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.etal, consigne: vu.etal ? 'L’échelle est réglée.' : 'Étalonnez avec la règle.' } },
    { id: 'pointer', titre: 'Pointer',
      texte: <>Pointez le centre du chariot sur chacune des 6 images.<Rangee><Bouton onClick={() => note('n', Math.min(M.N, vu.n + 1))} disabled={vu.n >= M.N}>Image suivante</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.n >= M.N, consigne: vu.n >= M.N ? 'Les 6 positions sont relevées.' : `${vu.n} positions sur 6.` } },
    { id: 'v2', titre: 'La vitesse à une image',
      texte: <><Tableau cas="piste inclinée" n={M.N}/>{F_V}</>,
      tache: { type: 'num', q: 'Vitesse à l’image 2', unite: 'm/s', vrai: M.vitesse(x, 2), tol: 0.02, affiche: v => nbf(v), aide: 'Distance entre les images 1 et 3, divisée par 2 × 0,2 s.',
        calcul: () => ['v = frac(0,18 m − 0,02 m|0,40 s) = 0,40 m/s'], pieges: [[40, 'Convertissez les centimètres en mètres.'], [0.8, 'Divisez par 2 × Δt, soit 0,40 s.']], expl: 'La vitesse à l’image 2 est 0,40 m/s.', indice: 'x₁ = 2 cm, x₃ = 18 cm.' } },
    { id: 'v4', titre: 'Plus tard',
      retenirTitre: 'Mesurer une vitesse', retenir: <CarteVitesse/>,
      texte: <><Tableau cas="piste inclinée" n={M.N}/></>,
      tache: { type: 'num', q: 'Vitesse à l’image 4', unite: 'm/s', vrai: M.vitesse(x, 4), tol: 0.02, affiche: v => nbf(v), aide: 'Images 3 et 5.',
        calcul: () => ['v = frac(0,50 m − 0,18 m|0,40 s) = 0,80 m/s'], pieges: [[80, 'Convertissez les centimètres en mètres.']], expl: 'Le chariot va plus vite.', indice: 'x₃ = 18 cm, x₅ = 50 cm.' } },
    { id: 'espacement', titre: 'Regarder les points',
      texte: <>Les points pointés sont de plus en plus <strong>écartés</strong>.</>,
      tache: { type: 'qcm', q: 'Le mouvement est :', ordreFixe: true, bonne: 0, options: ['rectiligne accéléré', 'rectiligne uniforme', 'rectiligne ralenti'],
        expl: 'En une même durée, le chariot parcourt de plus en plus de distance.', indice: 'La durée entre deux points est toujours la même.' } },
    { id: 'acc', titre: 'L’accélération',
      texte: <>v = <strong>0,40{NB}m/s</strong> à t = 0,4{NB}s et v = <strong>0,80{NB}m/s</strong> à t = 0,8{NB}s.{F_A}</>,
      tache: { type: 'num', q: 'Accélération du chariot', unite: 'm/s²', vrai: 1, tol: 0.02, affiche: v => nbf(v), aide: 'Variation de vitesse divisée par la durée.',
        calcul: () => ['a = frac(0,80 − 0,40|0,8 − 0,4) = 1,0 m/s²'], pieges: [[2, 'Divisez par 0,4 s et non par 0,2 s.'], [0.4, 'Divisez la variation par la durée.']], expl: 'La vitesse augmente de 1,0 m/s chaque seconde.', indice: '0,40 divisé par 0,40.' } },
    { id: 'graphe', titre: 'Tracer v(t)',
      texte: <>Placez les vitesses mesurées sur un graphique.<Rangee><Bouton actif={vu.graphe} onClick={() => note('graphe', true)}>Tracer v(t)</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.graphe, consigne: vu.graphe ? 'Les points sont alignés.' : 'Tracez la vitesse.' } },
    { id: 'pente', titre: 'Lire la droite',
      retenirTitre: 'Accélération', retenir: <CarteAccel/>,
      texte: <>Les points de v(t) sont sur une <strong>droite</strong> qui monte.</>,
      tache: { type: 'qcm', q: 'La pente de cette droite représente :', ordreFixe: true, bonne: 2, options: ['la position du chariot', 'la durée entre les images', 'l’accélération du chariot'],
        expl: 'Une droite v(t) signifie une accélération constante, égale à sa pente.', indice: 'Pente : variation de v divisée par variation de t.' } },
    { id: 'horiz', titre: 'Une autre piste',
      texte: <>Un second film montre le chariot sur une piste horizontale.<Rangee><Bouton onClick={() => note('n2', Math.min(M.N, vu.n2 + 1))} disabled={vu.n2 >= M.N}>Image suivante</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.n2 >= M.N, consigne: vu.n2 >= M.N ? 'Les points sont régulièrement espacés.' : `${vu.n2} positions sur 6.` } },
    { id: 'unif', titre: 'Conclure',
      texte: <>Les écarts valent <strong>10{NB}cm</strong> à chaque fois, en 0,2{NB}s.</>,
      tache: { type: 'qcm', q: 'L’accélération de ce chariot vaut :', ordreFixe: true, bonne: 1, options: ['50 m/s²', '0 m/s²', '0,5 m/s²'],
        expl: 'La vitesse reste égale à 0,5 m/s : elle ne varie pas.', indice: 'La vitesse change-t-elle ?' } },
    { id: 'bilan', titre: 'Ce qu’on retient',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>étalonner puis pointer une position par image{NB};</li><li>v : distance entre images voisines divisée par la durée{NB};</li><li>a : pente de la courbe v(t).</li></ul></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    const sc = p => <ScenePointage etroit={etroit} etalon={vu.etal || (idE !== 'but' && idE !== 'etalon')} {...p}/>;
    if (idE === 'but') return sc({ n: 1 });
    if (idE === 'etalon') return sc({ n: 1 });
    if (idE === 'pointer') return sc({ n: vu.n });
    if (idE === 'graphe') return <SceneGraphe montre={vu.graphe} etroit={etroit}/>;
    if (idE === 'pente') return <SceneGraphe etroit={etroit}/>;
    if (idE === 'horiz') return sc({ cas: 'piste horizontale', n: vu.n2 });
    if (idE === 'unif') return sc({ cas: 'piste horizontale', n: M.N });
    return sc({ n: M.N });
  };

  // ════════════════ TP LIBRE ════════════════
  const [cas, setCas] = useState('piste inclinée'), [n, setN] = useState(1);
  const pos = M.positions(cas);
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><ScenePointage cas={cas} n={n} etalon etroit={etroit}/></div><div><SceneGraphe cas={cas} montre={n === M.N} etroit={etroit}/></div></div>
      <div className="tp-col">
        <Rangee titre="Film">{Object.keys(CAS).map(k => <Bouton key={k} actif={cas === k} onClick={() => { setCas(k); setN(1); }}>{k}</Bouton>)}</Rangee>
        <Rangee><Bouton disabled={n >= M.N} onClick={() => setN(v => Math.min(M.N, v + 1))}>Image suivante</Bouton><Bouton onClick={() => setN(1)}>Recommencer</Bouton></Rangee>
        <Tableau cas={cas} n={n}/>
        {n === M.N ? <Grille><Puce nom="v image 2" couleur={ORANGE}>{nbf(M.vitesse(pos, 2))}{NB}m/s</Puce><Puce nom="v image 4" couleur={ORANGE}>{nbf(M.vitesse(pos, 4))}{NB}m/s</Puce><Puce nom="accélération" couleur={BLEU}>{nbf(CAS[cas].a)}{NB}m/s²</Puce><Puce nom="mouvement">{M.nature(CAS[cas].a)}</Puce></Grille> : <div style={{ fontSize: 14 }}>Pointez les 6 images pour voir les vitesses.</div>}
      </div>
    </div>);

  const DEFIS = [
    { g: 'vitesse', nom: 'Vitesse', unite: 'm/s', rate: 'Distance en mètres divisée par 2 × Δt.', aide: F_V,
      enonce: d => <>Images toutes les <strong>{nbf(d.dt, 1)}{NB}s</strong>. x à l’image 2 : <strong>{d.x1}{NB}cm</strong> ; à l’image 4 : <strong>{d.x2}{NB}cm</strong>. Vitesse à l’image 3, en m/s ?</>,
      corrige: d => <>v = {nbf((d.x2 - d.x1) / 100)} m divisé par {nbf(2 * d.dt, 1)} s = {nbf(d.vrai)} m/s</>, scene: (d, g, etroit) => <ScenePointage n={1} muet etroit={etroit}/> },
    { g: 'accel', nom: 'Accélération', unite: 'm/s²', rate: 'Variation de vitesse divisée par la durée.', aide: F_A,
      enonce: d => <>La vitesse passe de <strong>{nbf(d.v1)}</strong> à <strong>{nbf(d.v2)}{NB}m/s</strong> en <strong>{nbf(d.t)}{NB}s</strong>. Accélération, en m/s² ?</>,
      corrige: d => <>a = {nbf(d.v2 - d.v1)} divisé par {nbf(d.t)} = {nbf(d.vrai)} m/s²</>, scene: (d, g, etroit) => <SceneGraphe muet etroit={etroit}/> },
    { g: 'distance', nom: 'Distance', unite: 'cm', rate: 'Vitesse multipliée par la durée, puis en centimètres.', aide: <>d = v × t, puis × 100 pour des cm.</>,
      enonce: d => <>Un chariot roule à <strong>{nbf(d.v)}{NB}m/s</strong> pendant <strong>{nbf(d.t)}{NB}s</strong>, sans accélérer. Quelle distance, en cm ?</>,
      corrige: d => <>d = {nbf(d.v)} × {nbf(d.t)} = {nbf(d.vrai / 100)} m = {nbf(d.vrai)} cm</>, scene: (d, g, etroit) => <ScenePointage muet etroit={etroit}/> },
    { g: 'nature', nom: 'Nature', unite: '', choix: ['accéléré', 'uniforme', 'ralenti'], rate: 'Comparez les écarts successifs.', aide: <>Écarts croissants : accéléré. Constants : uniforme.</>,
      enonce: d => <>Entre images successives, les écarts sont <strong>{d.e.join(' ; ')}{NB}cm</strong>. Le mouvement est ?</>,
      corrige: d => <>Écarts {d.e.join(' ; ')} : mouvement {d.vrai}.</>, scene: (d, g, etroit) => <ScenePointage muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : pointer un film, vitesses et accélérations" accroche="Étalonnez une image, pointez un chariot sur chaque image, puis mesurez sa vitesse et son accélération."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Positions</strong> calculées avec une accélération constante, sans erreur de pointage.</li><li>La vitesse à une image est la vitesse moyenne entre les images voisines.</li></>}
    essayer={['Que devient v(t) sur la piste horizontale ?', 'Comment voit-on un freinage sur les points pointés ?', 'La piste plus inclinée donne-t-elle une pente plus forte ?']}
    retenir={<>{F_V}{F_A}</>}/>;
}
