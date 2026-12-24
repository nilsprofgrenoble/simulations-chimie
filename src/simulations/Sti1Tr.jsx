import { useState, useEffect, useRef } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille, Reglage } from "./TpCoquille";
import * as M from "./sti1TrModele";
import { ORANGE, VERT } from "./Sti2dPileCommun";
import { SceneTreuil, SceneBouilloire, CarteMontage, CarteEnergies, CarteRendement } from "./Sti1TrScenes";

// ====================================================
// SIM 505 — TP « Mesurer une énergie et un rendement » (première STI2D, « L’énergie et ses enjeux »).
//  Capacités et modèle : en-tête de sti1TrModele.js.
// ====================================================
const { NB, nbf, fixe, MASSES, TENSIONS, HAUTEUR, G } = M;
const SIM_ID = 505, CLE = 'sti1-tr-p1';
declarerDefis(SIM_ID, [['elec', 'Énergie électrique'], ['utile', 'Énergie utile'], ['rendement', 'Rendement'], ['besoin', 'Énergie à fournir']]);
const F_EE = <Formule><mi>E</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi><mo>×</mo><mi>t</mi></Formule>;
const F_EU = <Formule><mi>E</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>g</mi><mo>×</mo><mi>h</mi></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>E</mi><mtext>utile</mtext></msub><msub><mi>E</mi><mtext>reçue</mtext></msub></mfrac></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };

// Montée de la masse, au rythme réel ; onFin est appelée quand la masse arrive en haut
function useMontee(T) {
  const [etat, setEtat] = useState({ marche: false, t: 0 });
  const minuterie = useRef(null);
  const stop = () => clearInterval(minuterie.current);
  useEffect(() => stop, []);
  const lancer = onFin => {
    stop(); let t = 0; setEtat({ marche: true, t: 0 });
    minuterie.current = setInterval(() => {
      t = Math.min(T, t + 0.1); setEtat({ marche: t < T, t });
      if (t >= T) { stop(); if (onFin) onFin(); }
    }, 100);
  };
  return { ...etat, lancer, reset: () => { stop(); setEtat({ marche: false, t: 0 }); }, fini: !etat.marche && etat.t >= T };
}

export function SimulationRendementSti1() {
  const [vu, setVu] = useState({ cable: false, ui: false, masse2: false, trois: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const g = useMontee(3.2);
  const ETAPES = [
    { id: 'chaine', titre: 'Ce que l’on veut savoir',
      texte: <>Un moteur électrique monte une masse. Ce TP mesure l’énergie qu’il <strong>reçoit</strong> et celle qui est <strong>utile</strong>.</>,
      tache: { type: 'qcm', q: 'L’énergie utile est ici :', ordreFixe: true, bonne: 1, options: ['l’énergie électrique prise au générateur', 'l’énergie gagnée par la masse en montant', 'la chaleur dégagée par le moteur'],
        expl: 'Le moteur sert à monter la masse : son énergie de position augmente.', indice: 'À quoi sert ce moteur ?' } },
    { id: 'brancher', titre: 'Brancher les appareils',
      retenirTitre: 'Brancher et calculer', retenir: <CarteMontage/>,
      texte: <>Il faut la tension U et l’intensité I du moteur.</>,
      tache: { type: 'qcm', q: 'Comment brancher les deux appareils ?', ordreFixe: true, bonne: 0, options: ['ampèremètre en série, voltmètre en dérivation', 'ampèremètre en dérivation, voltmètre en série', 'les deux en série sur la même branche du moteur'],
        expl: 'L’intensité traverse l’ampèremètre (série) ; la tension se prend aux bornes (dérivation).', indice: 'L’intensité « traverse », la tension se prend « entre deux points ».' } },
    { id: 'lire', titre: 'Lire U et I',
      texte: <>Le circuit est câblé. Alimentez le moteur et relevez les deux appareils.<Rangee><Bouton actif={vu.ui} onClick={() => note('ui')}>Lire les appareils</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.ui, consigne: vu.ui ? 'U = 6,00 V et I = 0,24 A.' : 'Lisez les appareils.' } },
    { id: 'chrono', titre: 'Chronométrer la montée',
      texte: <>La masse (<strong>200{NB}g</strong>) monte de <strong>80{NB}cm</strong>. Démarrez le moteur : le chronomètre s’arrête en haut.<Rangee><Bouton actif={g.marche} disabled={g.marche} onClick={() => g.lancer()}>Démarrer</Bouton></Rangee></>,
      tache: { type: 'action', ok: g.fini, consigne: g.fini ? 'Durée de la montée : t = 3,20 s.' : g.marche ? 'La masse monte…' : 'Démarrez le moteur.' } },
    { id: 'puissance', titre: 'La puissance reçue',
      texte: <>Vos relevés : <strong>U = 6,00{NB}V</strong> et <strong>I = 0,24{NB}A</strong>.</>,
      tache: { type: 'num', q: 'Puissance électrique reçue', unite: 'W', vrai: 1.44, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Puissance = tension × intensité.',
        calcul: () => ['P = U × I = 6,00 × 0,24 = 1,44 W'], pieges: [[25, 'On multiplie, on ne divise pas.'], [6.24, 'On multiplie, on n’additionne pas.']], expl: 'Le moteur reçoit 1,44 W.', indice: '6,00 × 0,24.' } },
    { id: 'recue', titre: 'L’énergie reçue',
      texte: <><strong>P = 1,44{NB}W</strong> pendant <strong>t = 3,20{NB}s</strong>.</>,
      tache: { type: 'num', q: 'Énergie électrique reçue', unite: 'J', vrai: 4.61, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Énergie = puissance × durée.',
        calcul: () => ['E = P × t = 1,44 × 3,20 = 4,61 J'], pieges: [[0.45, 'On multiplie la puissance par la durée.'], [1.44, 'C’est la puissance, pas l’énergie.']], expl: 'Le générateur a fourni environ 4,6 J.', indice: '1,44 × 3,20.' } },
    { id: 'utile', titre: 'L’énergie utile',
      retenirTitre: 'Les deux énergies', retenir: <CarteEnergies/>,
      texte: <>La masse <strong>m = 0,200{NB}kg</strong> est montée de <strong>h = 0,80{NB}m</strong> (g = 9,81{NB}N·kg⁻¹).{F_EU}</>,
      tache: { type: 'num', q: 'Énergie gagnée par la masse', unite: 'J', vrai: 1.57, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Masse en kg, hauteur en m.',
        calcul: () => ['E = 0,200 × 9,81 × 0,80 = 1,57 J'], pieges: [[1570, 'La masse doit être en kilogrammes.'], [156.96, 'La hauteur doit être en mètres.']], expl: 'Seul ce qui monte la masse est utile.', indice: '0,200 × 9,81 × 0,80.' } },
    { id: 'rendement', titre: 'Le rendement',
      texte: <>Énergie utile <strong>1,57{NB}J</strong>, énergie reçue <strong>4,61{NB}J</strong>.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement, en pourcentage', unite: '%', vrai: 34, tol: 0.03, affiche: v => nbf(v, 0), aide: 'Utile divisée par reçue, puis × 100.',
        calcul: () => ['η = frac(1,57 J|4,61 J) = 0,34 soit 34 %'], pieges: [[0.34, 'Donnez la réponse en pourcentage.'], [294, 'Le rapport est inversé.']], expl: 'Un tiers environ de l’énergie reçue sert à monter la masse.', indice: '1,57 divisé par 4,61, puis × 100.' } },
    { id: 'pertes', titre: 'Où va le reste ?',
      retenirTitre: 'Le rendement', retenir: <CarteRendement/>,
      texte: <>Sur 4,61{NB}J reçus, 1,57{NB}J montent la masse.</>,
      tache: { type: 'qcm', q: 'Le reste :', ordreFixe: true, bonne: 2, options: ['retourne entièrement dans le générateur', 'disparaît sans laisser de trace', 'devient surtout de la chaleur'],
        expl: 'L’énergie se conserve : elle chauffe les bobinages et les paliers (effet Joule et frottements).', indice: 'Touchez un moteur après usage.' } },
    { id: 'repeter', titre: 'Répéter la mesure',
      texte: <>Le chronomètre manuel varie un peu d’un essai à l’autre.<Rangee><Bouton actif={vu.trois} onClick={() => note('trois')}>Faire trois essais</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.trois, consigne: vu.trois ? 'Trois rendements : 33 %, 35 %, 34 %. La moyenne, 34 %, est la valeur à annoncer.' : 'Faites trois essais.' } },
    { id: 'charge', titre: 'Changer la charge',
      texte: <>Avec une masse de <strong>300{NB}g</strong>, le même moteur est-il aussi efficace ?<Rangee><Bouton actif={vu.masse2} onClick={() => note('masse2')}>Essayer avec 300 g</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.masse2, consigne: vu.masse2 ? 'Rendement mesuré : 40 %. Le rendement dépend de la charge.' : 'Essayez avec 300 g.' } },
    { id: 'bouilloire', titre: 'Un autre convertisseur',
      texte: <>Une bouilloire chauffe 0,50{NB}kg d’eau. Un joulemètre mesure l’énergie électrique ; le thermomètre donne l’échauffement.</>,
      tache: { type: 'qcm', q: 'Pour ce rendement, l’énergie utile est :', ordreFixe: true, bonne: 0, options: ['Q = m × c × Δθ reçue par l’eau', 'la valeur lue sur le joulemètre', 'm × g × h, comme pour la masse'],
        expl: 'L’objectif est de chauffer l’eau : l’énergie utile est la chaleur reçue par l’eau.', indice: 'À quoi sert une bouilloire ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>mesurer U, I et t donne l’énergie reçue{NB};</li><li>mesurer m et h donne l’énergie utile{NB};</li><li>le rendement compare les deux, toujours sous 100 %.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : changez la tension, la masse, et comparez avec une bouilloire.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, reussi, etroit) => {
    const sc = p => <SceneTreuil etroit={etroit} {...p}/>;
    const lu = { U: 6, I: 0.24, t: 3.2 };
    if (idE === 'chaine') return sc({ branche: false, cacheU: true, cacheI: true, cacheT: true });
    if (idE === 'brancher') return sc({ branche: reussi, cacheU: true, cacheI: true, cacheT: true });
    if (idE === 'lire') return sc({ ...lu, cacheU: !vu.ui, cacheI: !vu.ui, cacheT: true });
    if (idE === 'chrono') return sc({ U: 6, I: 0.24, f: g.t / 3.2, t: g.t });
    if (idE === 'charge') return sc({ masse: vu.masse2 ? 0.3 : 0.2, U: 6, I: vu.masse2 ? 0.3 : 0.24, t: vu.masse2 ? 3.27 : 3.2, f: vu.masse2 ? 1 : 0 });
    if (idE === 'bouilloire') return <SceneBouilloire temp={99} energie={194000} etroit={etroit}/>;
    return sc({ ...lu, f: 1 });
  };

  // ════════════════ TP LIBRE ════════════════
  const [objet, setObjet] = useState('treuil'), [masse, setMasse] = useState('0.2'), [U, setU] = useState(6), [essais, setEssais] = useState([]), [dernier, setDernier] = useState(null);
  const m = +masse, T = M.duree(m, U), f = useMontee(T);
  const [prevu, setPrevu] = useState(null);
  const changer = fn => v => { fn(v); f.reset(); setDernier(null); setPrevu(null); };
  const demarrer = () => { const r = M.mesure(m, U); setDernier(null); setPrevu(r); f.lancer(() => { setDernier(r); setEssais(l => [...l, r].slice(-6)); setPrevu(null); }); };
  const [meau, setMeau] = useState(500), [dt, setDt] = useState(60);
  const Ejoule = M.chauffe(meau / 1000, dt) / M.BOUILLOIRE.eta, memes = essais.filter(e => e.m === m);
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div>{objet === 'treuil'
        ? <SceneTreuil masse={m} f={dernier ? 1 : f.t / T} U={prevu ? prevu.U : dernier ? dernier.U : U} I={prevu ? prevu.I : dernier ? dernier.I : MASSES[m].I} t={dernier ? dernier.t : f.t} etroit={etroit}/>
        : <SceneBouilloire meau={meau / 1000} temp={19 + dt} energie={Ejoule} etroit={etroit}/>}</div></div>
      <div className="tp-col">
        <Rangee titre="Convertisseur étudié"><Bouton actif={objet === 'treuil'} onClick={() => setObjet('treuil')}>moteur et masse</Bouton><Bouton actif={objet === 'bouilloire'} onClick={() => setObjet('bouilloire')}>bouilloire</Bouton></Rangee>
        {objet === 'treuil' ? <>
          <Rangee titre="Masse">{Object.keys(MASSES).map(k => <Bouton key={k} actif={masse === k} onClick={() => changer(setMasse)(k)}>{nbf(+k * 1000, 0)}{NB}g</Bouton>)}</Rangee>
          <Rangee titre="Tension du générateur">{TENSIONS.map(v => <Bouton key={v} actif={U === v} onClick={() => changer(setU)(v)}>{nbf(v)}{NB}V</Bouton>)}</Rangee>
          <Rangee><Bouton actif={f.marche} disabled={f.marche} onClick={demarrer}>Démarrer le moteur</Bouton></Rangee>
          {dernier && <Grille><Puce nom="énergie reçue">{fixe(dernier.Ee, 2)}{NB}J</Puce><Puce nom="énergie utile">{fixe(dernier.Eu, 2)}{NB}J</Puce><Puce nom="rendement" couleur={ORANGE}>{nbf(dernier.eta * 100, 0)}{NB}%</Puce><Puce nom="hauteur">{fixe(HAUTEUR, 2)}{NB}m</Puce></Grille>}
          {essais.length > 0 && <div style={lbl}><strong>Mes essais</strong><ul style={{ margin: '4px 0', paddingLeft: 18 }}>{essais.map((e, i) => <li key={i}>{nbf(e.m * 1000, 0)}{NB}g, {fixe(e.U, 1)}{NB}V : t = {fixe(e.t, 2)}{NB}s, rendement <strong>{nbf(e.eta * 100, 0)}{NB}%</strong></li>)}</ul>
            {memes.length > 1 && <div style={{ color: VERT, fontWeight: 700 }}>Moyenne à {nbf(m * 1000, 0)}{NB}g : {nbf(M.moyenne(memes.map(e => e.eta)) * 100, 0)}{NB}%</div>}</div>}
        </> : <>
          <Reglage nom="Masse d’eau" valeur={meau} affiche={`${meau}\u00a0g`} min={250} max={1500} pas={250} onChange={setMeau}/>
          <Reglage nom="Échauffement" valeur={dt} affiche={`${dt}\u00a0°C`} min={20} max={80} pas={10} onChange={setDt}/>
          <Grille><Puce nom="énergie reçue (joulemètre)">{nbf(Ejoule / 1000, 1)}{NB}kJ</Puce><Puce nom="énergie utile : m c Δθ">{nbf(M.chauffe(meau / 1000, dt) / 1000, 1)}{NB}kJ</Puce><Puce nom="rendement" couleur={ORANGE}>{nbf(M.BOUILLOIRE.eta * 100, 0)}{NB}%</Puce><Puce nom="durée à 2 000 W">{nbf(M.dureeBouilloire(meau / 1000, dt), 0)}{NB}s</Puce></Grille>
        </>}
      </div>
    </div>);

  const scVide = etroit => <SceneTreuil cacheU cacheI cacheT etroit={etroit}/>;
  const DEFIS = [
    { g: 'elec', nom: 'Énergie reçue', unite: 'J', rate: 'Tension, fois intensité, fois durée.', aide: F_EE,
      enonce: d => <>Un moteur alimenté sous <strong>{d.U}{NB}V</strong> est traversé par <strong>{nbf(d.I)}{NB}A</strong> pendant <strong>{fixe(d.t, 1)}{NB}s</strong>. Quelle énergie électrique reçoit-il, en J ?</>,
      corrige: d => <>E = {d.U} × {nbf(d.I)} × {fixe(d.t, 1)} = {nbf(d.vrai)} J</>, scene: (d, gagne, etroit) => <SceneTreuil U={d.U} I={d.I} t={d.t} etroit={etroit}/> },
    { g: 'utile', nom: 'Énergie utile', unite: 'J', rate: 'Masse en kg, fois 9,81, fois hauteur en m.', aide: F_EU,
      enonce: d => <>Un moteur monte une masse de <strong>{nbf(d.m * 1000, 0)}{NB}g</strong> de <strong>{nbf(d.h * 100, 0)}{NB}cm</strong> (g = 9,81{NB}N·kg⁻¹). Quelle énergie utile, en J ?</>,
      corrige: d => <>E = {nbf(d.m, 3)} × 9,81 × {nbf(d.h)} = {nbf(d.vrai)} J</>, scene: (d, gagne, etroit) => <SceneTreuil masse={d.m} f={1} cacheU cacheI cacheT etroit={etroit}/> },
    { g: 'rendement', nom: 'Rendement', unite: '%', rate: 'Utile divisée par reçue, puis × 100.', aide: F_ETA,
      enonce: d => <>Un moteur reçoit <strong>{d.Ee}{NB}J</strong> et fournit <strong>{nbf(d.Eu)}{NB}J</strong> utiles. Quel est son rendement, en pourcentage ?</>,
      corrige: d => <>η = {nbf(d.Eu)} divisé par {d.Ee} = {nbf(d.vrai / 100)} soit {d.vrai} %</>, scene: (d, gagne, etroit) => scVide(etroit) },
    { g: 'besoin', nom: 'Énergie à fournir', unite: 'J', rate: 'L’énergie reçue est plus grande que l’énergie utile.', aide: <>Énergie reçue = énergie utile divisée par le rendement (en nombre décimal).</>,
      enonce: d => <>Un moteur de rendement <strong>{d.p}{NB}%</strong> doit fournir <strong>{d.Eu}{NB}J</strong> utiles. Combien d’énergie électrique doit-il recevoir, en J ?</>,
      corrige: d => <>E reçue = {d.Eu} divisé par {nbf(d.p / 100)} = {nbf(d.vrai)} J</>, scene: (d, gagne, etroit) => scVide(etroit) },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : mesurer une énergie et un rendement" accroche="Quelle part de l’électricité sert vraiment à monter la masse ? Mesurez avec un voltmètre, un ampèremètre et un chronomètre."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Moteur et poulie</strong> : intensités et rendements choisis pour la simulation, de l’ordre de grandeur d’un petit moteur de laboratoire (20 à 40 %).</li><li><strong>Bouilloire</strong> : 2 000 W, 86 % de l’énergie dans l’eau.</li><li><strong>g</strong> = {nbf(G)} N·kg⁻¹ ; la masse monte à vitesse constante.</li></>}
    essayer={['Quelle masse donne le meilleur rendement ?', 'Changer la tension change-t-il beaucoup le rendement ?', 'La bouilloire a-t-elle un meilleur rendement que le moteur ? Pourquoi ?']}
    retenir={<>{F_EE}{F_EU}{F_ETA}</>}/>;
}
