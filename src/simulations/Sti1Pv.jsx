import { useState } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille } from "./TpCoquille";
import * as M from "./sti1PvModele";
import { ORANGE, VERT } from "./Sti2dPileCommun";
import { ScenePanneau, SceneCourbePv, CarteIrradiance, CarteCourbe, CarteBilan } from "./Sti1PvScenes";

// ====================================================
// SIM 507 — TP « Irradiance et bilan d’un panneau » (première STI2D, « Énergie transportée par la lumière »).
//  Capacités et modèle : en-tête de sti1PvModele.js.
// ====================================================
const { NB, nbf, fixe, DISTANCES, ANGLES, RESISTANCES, S } = M;
const SIM_ID = 507, CLE = 'sti1-pv-p1';
declarerDefis(SIM_ID, [['recue', 'Puissance reçue'], ['elec', 'Puissance électrique'], ['rendement', 'Rendement'], ['surface', 'Surface nécessaire']]);
const F_PR = <Formule><msub><mi>P</mi><mtext>reçue</mtext></msub><mo>=</mo><mi>E</mi><mo>×</mo><mi>S</mi></Formule>;
const F_PE = <Formule><mi>P</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>P</mi><mtext>élec</mtext></msub><msub><mi>P</mi><mtext>reçue</mtext></msub></mfrac></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };

export function SimulationPanneauSti1() {
  const [vu, setVu] = useState({ solar: false, ui: false, autres: false, loin: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const ETAPES = [
    { id: 'irradiance', titre: 'La lumière qui arrive',
      texte: <>Une lampe éclaire un petit panneau photovoltaïque. Ce TP mesure ce que la lumière apporte et ce que le panneau fournit.</>,
      tache: { type: 'qcm', q: 'L’irradiance est :', ordreFixe: true, bonne: 1, options: ['l’énergie totale de la lampe', 'la puissance reçue par mètre carré', 'la tension aux bornes du panneau'],
        expl: 'Elle s’exprime en W/m² : puissance reçue sur chaque mètre carré.', indice: 'Son unité contient des mètres carrés.' } },
    { id: 'solar', titre: 'Mesurer avec un solarimètre',
      texte: <>Placez le capteur du solarimètre à côté du panneau, à la même distance, face à la lampe.<Rangee><Bouton actif={vu.solar} onClick={() => note('solar')}>Lire le solarimètre</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.solar, consigne: vu.solar ? 'E = 800 W/m².' : 'Lisez le solarimètre.' } },
    { id: 'recue', titre: 'La puissance reçue',
      retenirTitre: 'L’irradiance', retenir: <CarteIrradiance/>,
      texte: <>E = <strong>800{NB}W/m²</strong>. Le panneau mesure <strong>12{NB}cm × 10{NB}cm</strong>.{F_PR}</>,
      tache: { type: 'num', q: 'Puissance reçue par le panneau', unite: 'W', vrai: 9.6, tol: 0.02, affiche: v => fixe(v, 1), aide: 'Surface en m².',
        calcul: () => ['S = 0,12 × 0,10 = 0,012 m²', 'P = 800 × 0,012 = 9,6 W'], pieges: [[96000, 'La surface doit être en mètres carrés.'], [66667, 'On multiplie l’irradiance par la surface.']], expl: 'La lumière apporte 9,6 W au panneau.', indice: '800 × 0,012.' } },
    { id: 'brancher', titre: 'Brancher le panneau',
      texte: <>Le panneau alimente une résistance réglable.</>,
      tache: { type: 'qcm', q: 'Pour mesurer ce qu’il fournit :', ordreFixe: true, bonne: 2, options: ['un voltmètre en série, un ampèremètre aux bornes', 'un seul voltmètre posé à côté du panneau', 'un ampèremètre en série, un voltmètre aux bornes'],
        expl: 'P = U × I demande la tension aux bornes et le courant qui circule.', indice: 'Il faut U et I.' } },
    { id: 'lire', titre: 'Lire U et I',
      texte: <>La résistance est réglée sur <strong>15{NB}Ω</strong>.<Rangee><Bouton actif={vu.ui} onClick={() => note('ui')}>Lire les appareils</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.ui, consigne: vu.ui ? 'U = 4,52 V et I = 0,301 A.' : 'Lisez les appareils.' } },
    { id: 'elec', titre: 'La puissance fournie',
      texte: <>Vos relevés : <strong>U = 4,52{NB}V</strong> et <strong>I = 0,301{NB}A</strong>.{F_PE}</>,
      tache: { type: 'num', q: 'Puissance électrique fournie', unite: 'W', vrai: 1.36, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Tension × intensité.',
        calcul: () => ['P = 4,52 × 0,301 = 1,36 W'], pieges: [[15.0, 'On multiplie, on ne divise pas.']], expl: 'Le panneau fournit 1,36 W.', indice: '4,52 × 0,301.' } },
    { id: 'maximum', titre: 'Chercher le maximum',
      texte: <>Essayez d’autres résistances : <strong>10</strong> puis <strong>22{NB}Ω</strong>.<Rangee><Bouton actif={vu.autres} onClick={() => note('autres')}>Essayer 10 Ω et 22 Ω</Bouton></Rangee>
        {vu.autres && <div style={lbl}>10{NB}Ω : 1,02{NB}W · 15{NB}Ω : 1,36{NB}W · 22{NB}Ω : 1,25{NB}W</div>}</>,
      tache: { type: 'action', ok: vu.autres, consigne: vu.autres ? 'La puissance la plus grande est obtenue avec 15 Ω.' : 'Essayez les deux autres résistances.' } },
    { id: 'rendement', titre: 'Le rendement',
      retenirTitre: 'Le point de puissance maximale', retenir: <CarteCourbe/>,
      texte: <>Au mieux, le panneau fournit <strong>1,36{NB}W</strong> pour <strong>9,6{NB}W</strong> reçus.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement, en pourcentage', unite: '%', vrai: 14, tol: 0.03, affiche: v => nbf(v, 0), aide: 'Puissance électrique divisée par puissance reçue, × 100.',
        calcul: () => ['η = frac(1,36 W|9,6 W) = 0,14 soit 14 %'], pieges: [[0.14, 'Donnez la réponse en pourcentage.'], [706, 'Le rapport est inversé.']], expl: 'Environ 14 % de la lumière devient de l’électricité.', indice: '1,36 divisé par 9,6, puis × 100.' } },
    { id: 'bilan_e', titre: 'Le bilan énergétique',
      retenirTitre: 'Le bilan', retenir: <CarteBilan/>,
      texte: <>Sur 9,6{NB}W reçus, 1,36{NB}W deviennent électriques.</>,
      tache: { type: 'qcm', q: 'Les 8,2 W restants :', ordreFixe: true, bonne: 0, options: ['chauffent le panneau ou sont renvoyés', 'sont stockés pour plus tard dans le panneau', 'disparaissent parce que le panneau est petit'],
        expl: 'L’énergie se conserve : une partie est réfléchie, l’essentiel chauffe le panneau.', indice: 'Touchez un panneau au soleil.' } },
    { id: 'loin', titre: 'Éloigner la lampe',
      texte: <>Doublez la distance : 60{NB}cm au lieu de 30.<Rangee><Bouton actif={vu.loin} onClick={() => note('loin')}>Éloigner à 60 cm</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.loin, consigne: vu.loin ? 'E tombe à 200 W/m² : quatre fois moins à distance double.' : 'Éloignez la lampe.' } },
    { id: 'angle', titre: 'Incliner le panneau',
      texte: <>Les rayons arrivent sur un panneau incliné.</>,
      tache: { type: 'qcm', q: 'Que devient la puissance reçue ?', ordreFixe: true, bonne: 2, options: ['elle augmente, car le panneau est plus long', 'elle ne change pas pour la même lampe', 'elle diminue, il intercepte moins de rayons'],
        expl: 'La puissance reçue est maximale quand les rayons arrivent perpendiculairement.', indice: 'Imaginez le panneau presque de profil.' } },
    { id: 'juste', titre: 'Comparer deux panneaux',
      texte: <>Vous voulez comparer le rendement de deux panneaux.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire ?', ordreFixe: true, bonne: 1, options: ['prendre la même résistance, quelle que soit la lumière', 'mesurer chaque fois E et chercher la puissance maximale', 'choisir la lampe la plus forte pour le meilleur'],
        expl: 'Le rendement se compare à irradiance connue et au point de puissance maximale.', indice: 'Deux choses doivent être maîtrisées.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>le solarimètre donne E, donc la puissance reçue{NB};</li><li>U et I donnent la puissance fournie, à maximiser{NB};</li><li>le rendement compare les deux.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : changez la distance, l’inclinaison et la résistance.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, reussi, etroit) => {
    const sc = p => <ScenePanneau etroit={etroit} {...p}/>;
    const lu = { E: 800, U: 4.52, I: 0.301 };
    if (idE === 'irradiance') return sc({ cacheE: true, cacheUI: true });
    if (idE === 'solar') return sc({ E: 800, cacheE: !vu.solar, cacheUI: true });
    if (idE === 'recue' || idE === 'brancher') return sc({ E: 800, cacheUI: true });
    if (idE === 'lire') return sc({ ...lu, cacheUI: !vu.ui });
    if (idE === 'maximum') return vu.autres ? <SceneCourbePv R={15} etroit={etroit}/> : sc(lu);
    if (idE === 'loin') return sc(vu.loin ? { d: 60, E: 200, ...M.point(200, 15) } : lu);
    if (idE === 'angle') return sc({ angle: 60, ...M.point(400, 15), E: 400 });
    return sc(lu);
  };

  // ════════════════ TP LIBRE ════════════════
  const [d, setD] = useState(30), [angle, setAngle] = useState(0), [R, setR] = useState(15), [releves, setReleves] = useState([]);
  const E = M.irradiance(d, angle), p = M.point(E, R);
  const meme = releves.filter(r => r.d === d && r.angle === angle), best = meme.length ? meme.reduce((a, b) => (a.P > b.P ? a : b)) : null;
  const noter = () => setReleves(l => [...l.filter(r => !(r.d === d && r.angle === angle && r.R === R)), M.mesure(d, angle, R)].slice(-12));
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><ScenePanneau d={d} angle={angle} R={R} E={E} U={p.U} I={p.I} etroit={etroit}/></div>
        <div><SceneCourbePv E={E} R={R} etroit={etroit}/></div></div>
      <div className="tp-col">
        <Rangee titre="Distance lampe – panneau">{DISTANCES.map(v => <Bouton key={v} actif={d === v} onClick={() => setD(v)}>{v}{NB}cm</Bouton>)}</Rangee>
        <Rangee titre="Inclinaison">{ANGLES.map(v => <Bouton key={v} actif={angle === v} onClick={() => setAngle(v)}>{v}°</Bouton>)}</Rangee>
        <Rangee titre="Résistance">{RESISTANCES.map(v => <Bouton key={v} actif={R === v} onClick={() => setR(v)}>{nbf(v, 1)}{NB}Ω</Bouton>)}</Rangee>
        <Grille><Puce nom="puissance reçue">{nbf(M.recue(E), 2)}{NB}W</Puce><Puce nom="puissance fournie" couleur={ORANGE}>{fixe(p.P, 2)}{NB}W</Puce><Puce nom="rendement">{nbf(M.rendement(p.P, E) * 100, 1)}{NB}%</Puce><Puce nom="surface">{nbf(S, 3)}{NB}m²</Puce></Grille>
        <Rangee><Bouton onClick={noter}>Noter ce relevé</Bouton><Bouton onClick={() => setReleves([])} disabled={!releves.length}>Effacer</Bouton></Rangee>
        {meme.length > 0 && <div style={lbl}><strong>Mes relevés</strong> (à cette distance et cet angle)
          <ul style={{ margin: '4px 0', paddingLeft: 18 }}>{[...meme].sort((a, b) => a.R - b.R).map(r => <li key={r.R}>{nbf(r.R, 1)}{NB}Ω : {fixe(r.U, 2)}{NB}V × {fixe(r.I, 3)}{NB}A = <strong>{fixe(r.P, 2)}{NB}W</strong></li>)}</ul>
          {meme.length > 2 && <div style={{ color: VERT, fontWeight: 700 }}>Maximum relevé : {fixe(best.P, 2)}{NB}W avec {nbf(best.R, 1)}{NB}Ω, rendement {nbf(best.eta * 100, 0)}{NB}%</div>}</div>}
      </div>
    </div>);

  const vide = etroit => <ScenePanneau cacheE cacheUI muet etroit={etroit}/>;
  const DEFIS = [
    { g: 'recue', nom: 'Puissance reçue', unite: 'W', rate: 'Irradiance × surface en m².', aide: F_PR,
      enonce: d => <>Sous une irradiance de <strong>{d.E}{NB}W/m²</strong>, quelle puissance reçoit un panneau de <strong>{nbf(d.s, 3)}{NB}m²</strong>, en W ?</>,
      corrige: d => <>P = {d.E} × {nbf(d.s, 3)} = {nbf(d.vrai)} W</>, scene: (d, gagne, etroit) => <ScenePanneau E={d.E} cacheUI muet etroit={etroit}/> },
    { g: 'elec', nom: 'Puissance fournie', unite: 'W', rate: 'Tension × intensité.', aide: F_PE,
      enonce: d => <>Un panneau fournit <strong>{nbf(d.U)}{NB}V</strong> et <strong>{nbf(d.I, 3)}{NB}A</strong>. Quelle puissance électrique, en W ?</>,
      corrige: d => <>P = {nbf(d.U)} × {nbf(d.I, 3)} = {nbf(d.vrai)} W</>, scene: (d, gagne, etroit) => <ScenePanneau U={d.U} I={d.I} cacheE muet etroit={etroit}/> },
    { g: 'rendement', nom: 'Rendement', unite: '%', rate: 'Électrique divisée par reçue, × 100.', aide: F_ETA,
      enonce: d => <>Un panneau reçoit <strong>{d.Pr}{NB}W</strong> et fournit <strong>{nbf(d.Pe)}{NB}W</strong>. Quel est son rendement, en pourcentage ?</>,
      corrige: d => <>η = {nbf(d.Pe)} divisé par {d.Pr} = {nbf(d.vrai / 100)} soit {d.vrai} %</>, scene: (d, gagne, etroit) => vide(etroit) },
    { g: 'surface', nom: 'Surface', unite: 'm²', rate: 'La puissance fournie par mètre carré est E × rendement.', aide: <>S = P divisée par (E × rendement), le rendement en nombre décimal.</>,
      enonce: d => <>Il faut <strong>{d.P}{NB}W</strong> électriques avec E = <strong>{d.E}{NB}W/m²</strong> et un rendement de <strong>{d.p}{NB}%</strong>. Quelle surface de panneaux, en m² ?</>,
      corrige: d => <>S = {d.P} divisé par ({d.E} × {nbf(d.p / 100)}) = {nbf(d.vrai)} m²</>, scene: (d, gagne, etroit) => vide(etroit) },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : irradiance et bilan d’un panneau" accroche="Combien de la lumière devient de l’électricité ? Mesurez avec un solarimètre, un voltmètre et un ampèremètre."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Panneau et lampe</strong> : modèle simplifié ; l’irradiance décroît comme l’inverse du carré de la distance (lampe petite) et comme le cosinus de l’inclinaison.</li><li><strong>Valeurs</strong> du panneau choisies d’après un petit panneau de laboratoire (rendement d’environ 14 %).</li><li>L’échauffement du panneau, qui diminue un peu sa tension, est négligé.</li></>}
    essayer={['Quelle résistance donne la puissance maximale à 30 cm ? et à 60 cm ?', 'Que devient E quand la distance double ?', 'Le rendement change-t-il avec l’éclairement ?']}
    retenir={<>{F_PR}{F_PE}{F_ETA}</>}/>;
}
