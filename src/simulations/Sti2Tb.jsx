import { useState } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille, Reglage } from "./TpCoquille";
import * as M from "./sti2TbModele";
import { ORANGE, VERT } from "./Sti2dPileCommun";
import { SceneFeuille, SceneGraphe, CodePython, CartePinst, CarteSomme, CarteAutonomie } from "./Sti2TbScenes";

// ====================================================
// SIM 509 — TP « Traiter des relevés au tableur ou par programme » (terminale STI2D, « L’énergie et ses enjeux »).
//  Capacités et modèle : en-tête de sti2TbModele.js.
// ====================================================
const { NB, nbf, DT, JEUX } = M;
const SIM_ID = 509, CLE = 'sti2-tb-p1';
declarerDefis(SIM_ID, [['puissance', 'Puissance'], ['energie', 'Énergie cumulée'], ['moyenne', 'Puissance moyenne'], ['autonomie', 'Autonomie']]);
const F_P = <Formule><mi>P</mi><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>E</mi></mrow><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_E = <Formule><mi>E</mi><mo>=</mo><mo>∑</mo><mi>P</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></Formule>;
const F_A = <Formule><mi>t</mi><mo>=</mo><mfrac><msub><mi>E</mi><mtext>stockée</mtext></msub><msub><mi>P</mi><mtext>moyenne</mtext></msub></mfrac></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const E0 = JEUX['vélo électrique'].E;

export function SimulationTableurSti2() {
  const [vu, setVu] = useState({ charger: false, etirer: false, graphe: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const ETAPES = [
    { id: 'idee', titre: 'La puissance instantanée',
      texte: <>Un compteur relève l’<strong>énergie</strong> consommée par un vélo électrique. Ce TP calcule la <strong>puissance</strong> avec un tableur, puis fait l’inverse.</>,
      tache: { type: 'qcm', q: 'La puissance instantanée est :', ordreFixe: true, bonne: 1, options: ['l’énergie totale depuis le départ', 'la dérivée de l’énergie par rapport au temps', 'la durée divisée par l’énergie consommée'],
        expl: 'C’est la limite de la puissance moyenne sur une durée de plus en plus petite.', indice: 'Pensez à la vitesse, dérivée de la position.' } },
    { id: 'charger', titre: 'Les relevés',
      texte: <>Le compteur a noté l’énergie toutes les <strong>0,5{NB}h</strong>.<Rangee><Bouton actif={vu.charger} onClick={() => note('charger')}>Charger la feuille</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.charger, consigne: vu.charger ? 'La colonne A donne le temps, la B l’énergie en Wh.' : 'Chargez les relevés.' } },
    { id: 'p1', titre: 'Le premier calcul à la main',
      retenirTitre: 'Puissance', retenir: <CartePinst/>,
      texte: <>En B2, E = 0{NB}Wh à t = 0 ; en B3, E = <strong>20{NB}Wh</strong> à t = <strong>0,5{NB}h</strong>.{F_P}</>,
      tache: { type: 'num', q: 'Puissance moyenne sur le premier intervalle', unite: 'W', vrai: 40, tol: 0.01, affiche: v => nbf(v, 0), aide: 'Variation d’énergie divisée par la durée.',
        calcul: () => ['P = frac(20 − 0|0,5 − 0) = 40 W'], pieges: [[10, 'On divise par la durée, on ne multiplie pas.'], [20, 'La durée n’est pas d’une heure.']], expl: 'Des Wh divisés par des h donnent des W.', indice: '20 divisé par 0,5.' } },
    { id: 'formule', titre: 'La formule en C3',
      texte: <>Dans un tableur, on écrit la formule une fois puis on l’<strong>étire</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle formule en C3 ?', ordreFixe: true, bonne: 2, options: ['=B3/A3', '=(B3+B2)/(A3-A2)', '=(B3-B2)/(A3-A2)'],
        expl: 'La puissance vient de la variation d’énergie et de la durée de l’intervalle.', indice: 'Deux différences : énergie et temps.' } },
    { id: 'etirer', titre: 'Étirer la formule',
      texte: <>Étirez la formule vers le bas.<Rangee><Bouton actif={vu.etirer} onClick={() => note('etirer')}>Étirer jusqu’à la ligne 8</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.etirer, consigne: vu.etirer ? 'La colonne C affiche 40, 60, 30, 20, 80 et 70 W.' : 'Étirez la formule.' } },
    { id: 'graphe', titre: 'Représenter P(t)',
      texte: <>Un graphique montre quand le moteur consomme le plus.<Rangee><Bouton actif={vu.graphe} onClick={() => note('graphe')}>Tracer P(t)</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.graphe, consigne: vu.graphe ? 'Le maximum, 80 W, correspond à une montée.' : 'Tracez le graphique.' } },
    { id: 'inverse', titre: 'De la puissance vers l’énergie',
      retenirTitre: 'Énergie par l’aire', retenir: <CarteSomme/>,
      texte: <>On fait maintenant l’inverse : on connaît P et on veut E cumulée. La colonne C contient P.</>,
      tache: { type: 'qcm', q: 'Quelle formule pour l’énergie en D3 (D2 = 0) ?', ordreFixe: true, bonne: 0, options: ['=D2+C3*(A3-A2)', '=C3*A3', '=D2+C3'],
        expl: 'Chaque intervalle ajoute P × Δt au total précédent.', indice: 'On ajoute l’énergie du dernier intervalle.' } },
    { id: 'cumul', titre: 'Additionner des intervalles',
      texte: <>Un autre appareil donne : <strong>100{NB}W</strong>, puis <strong>80{NB}W</strong>, puis <strong>120{NB}W</strong>, chacun pendant <strong>0,5{NB}h</strong>.{F_E}</>,
      tache: { type: 'num', q: 'Énergie totale', unite: 'Wh', vrai: 150, tol: 0.01, affiche: v => nbf(v, 0), aide: 'Additionnez les P × Δt.',
        calcul: () => ['E = (100 + 80 + 120) × 0,5 = 150 Wh'], pieges: [[300, 'Multipliez par la durée de 0,5 h.'], [600, 'On multiplie par 0,5, on ne divise pas.']], expl: 'C’est l’aire sous la courbe.', indice: '300 × 0,5.' } },
    { id: 'python', titre: 'La même chose en Python',
      texte: <>La boucle parcourt la liste des puissances.<CodePython ligne="???"/></>,
      tache: { type: 'qcm', q: 'Quelle ligne remplace ??? :', ordreFixe: true, bonne: 1, options: ['E = p * dt', 'E = E + p * dt', 'E = E + p'],
        expl: 'On ajoute à chaque tour l’énergie de l’intervalle au total.', indice: 'Il faut garder ce qui est déjà compté.' } },
    { id: 'moy', titre: 'La puissance moyenne',
      texte: <>Le vélo a consommé <strong>150{NB}Wh</strong> en <strong>3{NB}h</strong>.</>,
      tache: { type: 'num', q: 'Puissance moyenne', unite: 'W', vrai: 50, tol: 0.01, affiche: v => nbf(v, 0), aide: 'Énergie totale divisée par durée totale.',
        calcul: () => ['P = frac(150|3) = 50 W'], pieges: [[450, 'On divise, on ne multiplie pas.']], expl: 'Elle diffère des valeurs de chaque intervalle.', indice: '150 divisé par 3.' } },
    { id: 'auto', titre: 'L’autonomie',
      retenirTitre: 'Autonomie', retenir: <CarteAutonomie/>,
      texte: <>La batterie stocke <strong>600{NB}Wh</strong> et la puissance moyenne est <strong>50{NB}W</strong>.{F_A}</>,
      tache: { type: 'num', q: 'Durée d’autonomie', unite: 'h', vrai: 12, tol: 0.01, affiche: v => nbf(v, 0), aide: 'Énergie stockée divisée par la puissance.',
        calcul: () => ['t = frac(600|50) = 12 h'], pieges: [[30000, 'On divise l’énergie par la puissance.']], expl: 'Environ 12 h d’usage identique.', indice: '600 divisé par 50.' } },
    { id: 'limite', titre: 'Les limites de l’estimation',
      texte: <>Le lendemain, la route monte beaucoup plus.</>,
      tache: { type: 'qcm', q: 'Que devient l’autonomie ?', ordreFixe: true, bonne: 2, options: ['elle reste de 12 h exactement', 'elle augmente grâce à la montée', 'elle baisse, la puissance moyenne monte'],
        expl: 'L’estimation suppose la même consommation moyenne.', indice: 'Monter demande plus de puissance.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>P = variation d’énergie par durée, avec une formule étirée{NB};</li><li>E = somme des P × durée, tableur ou boucle{NB};</li><li>autonomie = énergie stockée par puissance moyenne.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : modifiez les relevés.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, reussi, etroit) => {
    const f = p => <SceneFeuille etroit={etroit} {...p}/>;
    if (idE === 'idee') return f({ muet: true });
    if (idE === 'charger') return f({ muet: !vu.charger });
    if (idE === 'p1') return f({ sel: 1 });
    if (idE === 'formule') return f({ sel: 1, nP: 1, formule: reussi ? 'C3 : =(B3-B2)/(A3-A2)' : 'C3 : …' });
    if (idE === 'etirer') return f({ nP: vu.etirer ? 6 : 1, formule: 'C3 : =(B3-B2)/(A3-A2)' });
    if (idE === 'graphe') return vu.graphe ? <SceneGraphe valeurs={M.puissances(E0)} etroit={etroit}/> : f({ nP: 6 });
    if (idE === 'inverse') return f({ nP: 6, formule: reussi ? 'D3 : =D2+C3*(A3-A2)' : 'D3 : …' });
    if (idE === 'cumul') return <SceneGraphe valeurs={[100, 80, 120]} etroit={etroit}/>;
    if (idE === 'python') return <SceneGraphe valeurs={M.puissances(E0)} etroit={etroit}/>;
    return <SceneGraphe valeurs={E0} unite="E (Wh)" barres={false} etroit={etroit}/>;
  };

  // ════════════════ TP LIBRE ════════════════
  const [jeu, setJeu] = useState('vélo électrique'), [vals, setVals] = useState(E0), [vue, setVue] = useState('tableur'), [cap, setCap] = useState(600);
  const choisirJeu = k => { setJeu(k); setVals(JEUX[k].E); setCap(JEUX[k].batterie); };
  const modifier = (i, x) => setVals(l => { const n = [...l]; n[i] = Math.max(x, n[i - 1]); for (let k = i + 1; k < n.length; k++) n[k] = Math.max(n[k], n[k - 1]); return n; });
  const P = M.puissances(vals), pm = M.moyenne(vals);
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col">
        <div><SceneFeuille E={vals} nP={6} etroit={etroit}/></div>
        <div><SceneGraphe valeurs={P} etroit={etroit}/></div>
      </div>
      <div className="tp-col">
        <Rangee titre="Relevés">{Object.keys(JEUX).map(k => <Bouton key={k} actif={jeu === k} onClick={() => choisirJeu(k)}>{k}</Bouton>)}</Rangee>
        <div style={{ ...lbl, fontWeight: 700 }}>Modifiez l’énergie relevée (Wh)</div>
        {vals.slice(1).map((v, k) => <Reglage key={k} nom={`à ${nbf((k + 1) * DT)}\u00a0h`} valeur={v} affiche={`${nbf(v)}\u00a0Wh`} min={0} max={Math.max(200, JEUX[jeu].E[6] * 2)} onChange={x => modifier(k + 1, x)}/>)}
        <Reglage nom="Capacité de la batterie" valeur={cap} affiche={`${cap}\u00a0Wh`} min={20} max={1000} pas={20} onChange={setCap}/>
        <Grille><Puce nom="puissance moyenne" couleur={ORANGE}>{nbf(pm, 1)}{NB}W</Puce><Puce nom="autonomie" couleur={VERT}>{pm > 0 ? `${nbf(M.autonomie(cap, pm), 1)}\u00a0h` : '–'}</Puce></Grille>
        <Rangee titre="Voir le calcul en"><Bouton actif={vue === 'tableur'} onClick={() => setVue('tableur')}>tableur</Bouton><Bouton actif={vue === 'python'} onClick={() => setVue('python')}>Python</Bouton></Rangee>
        {vue === 'tableur' ? <div style={lbl}>C3 : <code>=(B3-B2)/(A3-A2)</code>, étirée vers le bas.</div>
          : <pre style={{ margin: 0, padding: '10px 12px', background: '#0f172a', color: '#e2e8f0', borderRadius: 10, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', maxWidth: '100%' }}>{`E = [${vals.join(', ')}]  # Wh
dt = ${DT}  # h
P = []
for i in range(1, len(E)):
    P.append((E[i] - E[i-1]) / dt)
print(P)  # W`}</pre>}
      </div>
    </div>);

  const vide = etroit => <SceneFeuille muet etroit={etroit}/>;
  const DEFIS = [
    { g: 'puissance', nom: 'Puissance', unite: 'W', rate: 'Variation d’énergie divisée par la durée.', aide: F_P,
      enonce: d => <>L’énergie passe de <strong>{d.E1}{NB}Wh</strong> à <strong>{d.E2}{NB}Wh</strong> en <strong>{nbf(d.dt)}{NB}h</strong>. Quelle puissance moyenne, en W ?</>,
      corrige: d => <>P = ({d.E2} − {d.E1}) divisé par {nbf(d.dt)} = {nbf(d.vrai)} W</>, scene: (d, gagne, etroit) => vide(etroit) },
    { g: 'energie', nom: 'Énergie', unite: 'Wh', rate: 'Additionnez les P × durée.', aide: F_E,
      enonce: d => <>On relève <strong>{d.P.join(', ')}{NB}W</strong> sur trois intervalles de <strong>{nbf(d.dt)}{NB}h</strong>. Quelle énergie totale, en Wh ?</>,
      corrige: d => <>E = ({d.P.join(' + ')}) × {nbf(d.dt)} = {nbf(d.vrai)} Wh</>, scene: (d, gagne, etroit) => <SceneGraphe valeurs={d.P} muet etroit={etroit}/> },
    { g: 'moyenne', nom: 'Puissance moyenne', unite: 'W', rate: 'Énergie totale divisée par durée totale.', aide: F_P,
      enonce: d => <>Un appareil consomme <strong>{d.E}{NB}Wh</strong> en <strong>{d.t}{NB}h</strong>. Quelle puissance moyenne, en W ?</>,
      corrige: d => <>P = {d.E} divisé par {d.t} = {nbf(d.vrai)} W</>, scene: (d, gagne, etroit) => vide(etroit) },
    { g: 'autonomie', nom: 'Autonomie', unite: 'h', rate: 'Énergie stockée divisée par la puissance.', aide: F_A,
      enonce: d => <>Une batterie de <strong>{d.C}{NB}Wh</strong> alimente un appareil de <strong>{d.P}{NB}W</strong>. Quelle autonomie, en h ?</>,
      corrige: d => <>t = {d.C} divisé par {d.P} = {nbf(d.vrai)} h</>, scene: (d, gagne, etroit) => vide(etroit) },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : traiter des relevés au tableur" accroche="D’un tableau de relevés, on tire la puissance, l’énergie et l’autonomie, avec une feuille de calcul ou un programme."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Relevés</strong> fictifs, toutes les 0,5 h ; énergie en wattheures (Wh), puissance en watts.</li><li>La puissance entre deux relevés est la <strong>moyenne</strong> sur l’intervalle : des relevés plus rapprochés donnent une valeur proche de l’instantanée.</li><li>L’autonomie suppose une consommation inchangée et toute la capacité utilisable.</li></>}
    essayer={['Que se passe-t-il si l’énergie reste la même entre deux relevés ?', 'Comment changer une valeur fait-il varier la puissance moyenne ?', 'Quelle batterie pour une autonomie de 10 h ?']}
    retenir={<>{F_P}{F_E}{F_A}</>}/>;
}
