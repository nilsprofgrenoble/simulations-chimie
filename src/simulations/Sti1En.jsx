import { useState } from "react";
import { declarerDefis } from "../suivi";
import { Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille, Reglage } from "./TpCoquille";
import * as M from "./sti1EnModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneEnceinte, SceneCourbe, CarteTemp, CarteStationnaire, CarteParoi } from "./Sti1EnScenes";

// ====================================================
// SIM 513 — TP « Bilan thermique d’une enceinte » (première STI2D, « Énergie interne »).
//  Capacités et modèle : en-tête de sti1EnModele.js.
// ====================================================
const { NB, nbf, fixe } = M;
const SIM_ID = 513, CLE = "sti1-en-p1";
declarerDefis(SIM_ID, [['puissance', 'Puissance apportée'], ['rth', 'Résistance thermique'], ['chauffage', 'Puissance à fournir'], ['kelvin', 'En kelvin']]);
const F_P = <Formule><mi>P</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;
const F_R = <Formule><msub><mi>R</mi><mrow><mi mathvariant="normal">th</mi></mrow></msub><mo>=</mo><mfrac><mrow><msub><mi>θ</mi><mi mathvariant="normal">int</mi></msub><mo>−</mo><msub><mi>θ</mi><mi mathvariant="normal">ext</mi></msub></mrow><mi>Φ</mi></mfrac></Formule>;

export function SimulationEnceinteSti1() {
  const [vu, setVu] = useState({ sondes: false, chauffe: false, attendre: false, double: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const bouton = (k, texte) => <Rangee><Bouton actif={vu[k]} onClick={() => note(k)}>{texte}</Bouton></Rangee>;
  const ETAPES = [
    { id: 'but', titre: 'Mesurer une température',
      texte: <>On veut suivre la température de l’air dans une enceinte chauffée.</>,
      tache: { type: 'qcm', q: 'Où placer la sonde de température ?', ordreFixe: true, bonne: 1, options: ['posée sur la résistance chauffante', 'au centre, loin de la résistance', 'collée sur la paroi extérieure'],
        expl: 'La sonde doit mesurer l’air, pas la résistance ni la paroi.', indice: 'On veut la température de l’air intérieur.' } },
    { id: 'sondes', titre: 'Lire avant de chauffer',
      texte: <>Installez une sonde dedans et une dehors.{bouton('sondes', 'Installer les sondes')}</>,
      tache: { type: 'action', ok: vu.sondes, consigne: vu.sondes ? 'Dedans et dehors : 20,0 °C.' : 'Installez les sondes.' } },
    { id: 'kelvin', titre: 'En kelvin',
      retenirTitre: 'Mesurer une température', retenir: <CarteTemp/>,
      texte: <>Les deux sondes affichent <strong>20{NB}°C</strong>.</>,
      tache: { type: 'num', q: 'Cette température en kelvin', unite: 'K', vrai: 293, tol: 0.003, affiche: v => nbf(v, 0), aide: 'Ajoutez 273.',
        calcul: () => ['T = 20 + 273 = 293 K'], pieges: [[-253, 'Ajoutez 273 au lieu de retrancher.']], expl: 'Une température en kelvin vaut la température en °C plus 273.', indice: 'T = θ + 273.' } },
    { id: 'chauffe', titre: 'Chauffer',
      texte: <>Alimentez la résistance sous <strong>12{NB}V</strong>. L’ampèremètre affiche <strong>2,0{NB}A</strong>.{bouton('chauffe', 'Mettre en marche')}</>,
      tache: { type: 'action', ok: vu.chauffe, consigne: vu.chauffe ? 'La résistance chauffe : la température monte.' : 'Mettez le chauffage en marche.' } },
    { id: 'puissance', titre: 'La puissance apportée',
      texte: <><strong>U = 12{NB}V</strong> et <strong>I = 2,0{NB}A</strong>.{F_P}</>,
      tache: { type: 'num', q: 'Puissance apportée à l’enceinte', unite: 'W', vrai: 24, tol: 0.02, affiche: v => nbf(v), aide: 'Tension multipliée par intensité.',
        calcul: () => ['P = 12 × 2,0 = 24 W'], pieges: [[6, 'Multipliez au lieu de diviser.'], [14, 'Multipliez au lieu d’additionner.']], expl: 'La résistance transforme l’énergie électrique en énergie thermique.', indice: 'P = U × I.' } },
    { id: 'attendre', titre: 'Attendre',
      texte: <>Relevez la température dedans pendant <strong>60{NB}min</strong>.{bouton('attendre', 'Avancer le temps')}</>,
      tache: { type: 'action', ok: vu.attendre, consigne: vu.attendre ? 'La courbe monte puis reste à 40,0 °C.' : 'Faites passer le temps.' } },
    { id: 'regime', titre: 'Le régime stationnaire',
      texte: <>Vers la fin, la température reste à <strong>40{NB}°C</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne monte-t-elle plus ?', ordreFixe: true, bonne: 2, options: ['la résistance ne reçoit plus de courant', 'la paroi ne laisse plus passer d’énergie', 'les pertes égalent la puissance apportée'],
        expl: 'Autant d’énergie sort par la paroi que la résistance en apporte : c’est le régime stationnaire.', indice: 'Ce qui entre est égal à ce qui sort.' } },
    { id: 'flux', titre: 'Le bilan',
      retenirTitre: 'Régime stationnaire', retenir: <CarteStationnaire/>,
      texte: <>Puissance apportée : <strong>24{NB}W</strong>.</>,
      tache: { type: 'num', q: 'Flux thermique Φ perdu par la paroi', unite: 'W', vrai: 24, tol: 0.02, affiche: v => nbf(v), aide: 'En régime stationnaire, apporté égale perdu.',
        calcul: () => ['Φ = P = 24 W'], pieges: [[0, 'La paroi laisse bien sortir de l’énergie.']], expl: 'Le bilan s’écrit : puissance apportée = flux perdu.', indice: 'La température ne change plus.' } },
    { id: 'modes', titre: 'Par où part l’énergie ?',
      texte: <>L’énergie va de l’air chaud vers la paroi, puis la traverse.</>,
      tache: { type: 'qcm', q: 'À travers la paroi solide, le transfert se fait surtout par :', ordreFixe: true, bonne: 0, options: ['conduction dans le matériau', 'convection du matériau solide', 'rayonnement à travers l’isolant'],
        expl: 'Dans un solide immobile, l’énergie passe de proche en proche : c’est la conduction. L’air, lui, la transporte par convection.', indice: 'Le solide ne bouge pas.' } },
    { id: 'rth', titre: 'Qualifier l’isolation',
      texte: <>Dedans <strong>40{NB}°C</strong>, dehors <strong>20{NB}°C</strong>, flux <strong>24{NB}W</strong>.{F_R}</>,
      tache: { type: 'num', q: 'Résistance thermique de l’enceinte', unite: 'K·W⁻¹', vrai: 0.833, tol: 0.03, affiche: v => fixe(v, 2), aide: 'Écart de température divisé par le flux.',
        calcul: () => ['Δθ = 40 − 20 = 20 K', 'R = frac(20|24) = 0,83 K·W⁻¹'], pieges: [[1.2, 'Le rapport est inversé.'], [1.67, 'Prenez l’écart des deux températures.']], expl: 'Un écart de 20 °C fait sortir 24 W.', indice: '20 divisé par 24.' } },
    { id: 'double', titre: 'Mieux isoler',
      texte: <>Remplacez la paroi par une paroi deux fois plus épaisse, avec la même puissance.{bouton('double', 'Isoler mieux et attendre')}</>,
      tache: { type: 'action', ok: vu.double, consigne: vu.double ? 'La température se stabilise à 60,0 °C.' : 'Essayez la paroi épaisse.' } },
    { id: 'conclure', titre: 'Conclure',
      retenirTitre: 'Isolation', retenir: <CarteParoi/>,
      texte: <>Avec <strong>24{NB}W</strong> : <strong>40{NB}°C</strong> avec la paroi mince, <strong>60{NB}°C</strong> avec l’épaisse.</>,
      tache: { type: 'qcm', q: 'Pour rester à 40 °C avec la paroi épaisse, il faut :', ordreFixe: true, bonne: 1, options: ['chauffer deux fois plus', 'chauffer deux fois moins', 'chauffer de la même façon'],
        expl: 'La résistance thermique est doublée : le flux à compenser est divisé par deux.', indice: 'Moins de fuites, moins à compenser.' } },
    { id: 'bilan', titre: 'Ce qu’on retient',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>mesurer les températures dedans et dehors{NB};</li><li>en régime stationnaire, puissance apportée = flux perdu{NB};</li><li>une grande résistance thermique, c’est moins de pertes.</li></ul></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    const enc = p => <SceneEnceinte etroit={etroit} ti={20} te={20} {...p}/>;
    if (idE === 'but') return enc({ sondes: false });
    if (idE === 'sondes') return enc({ sondes: vu.sondes });
    if (idE === 'kelvin') return enc({});
    if (idE === 'chauffe') return enc({ U: vu.chauffe ? 12 : 0 });
    if (idE === 'puissance') return enc({ U: 12, ti: 25 });
    if (idE === 'attendre') return <SceneCourbe t={vu.attendre ? 60 : 3} U={12} paroi="mince" ext={20} etroit={etroit}/>;
    if (idE === 'regime') return <SceneCourbe t={60} U={12} paroi="mince" ext={20} etroit={etroit}/>;
    if (idE === 'flux' || idE === 'modes') return enc({ U: 12, ti: 40, flux: idE === 'modes' ? 24 : undefined });
    if (idE === 'rth') return enc({ U: 12, ti: 40, flux: 24 });
    if (idE === 'double') return enc({ U: 12, paroi: vu.double ? 'épaisse' : 'mince', ti: vu.double ? 60 : 40 });
    return enc({ U: 12, paroi: 'épaisse', ti: 60 });
  };

  // ════════════════ TP LIBRE ════════════════
  const [U, setU] = useState(12), [paroi, setParoi] = useState('mince'), [ext, setExt] = useState(20), [t, setT] = useState(10);
  const ti = M.temp(t, U, paroi, ext), P = M.puissance(U), flux = (ti - ext) / M.PAROIS[paroi];
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><SceneEnceinte ti={ti} te={ext} U={U} paroi={paroi} flux={flux || undefined} etroit={etroit}/></div><div><SceneCourbe t={t} U={U} paroi={paroi} ext={ext} etroit={etroit}/></div></div>
      <div className="tp-col">
        <Reglage nom="Tension" valeur={U} affiche={`${U} V`} min={0} max={15} pas={3} onChange={setU}/>
        <Reglage nom="Température dehors" valeur={ext} affiche={`${ext} °C`} min={0} max={25} pas={5} onChange={setExt}/>
        <Reglage nom="Temps écoulé" valeur={t} affiche={`${t} min`} min={0} max={60} pas={2} onChange={setT}/>
        <Rangee titre="Paroi">{Object.keys(M.PAROIS).map(k => <Bouton key={k} actif={paroi === k} onClick={() => setParoi(k)}>{k}</Bouton>)}</Rangee>
        <Grille><Puce nom="apportée" couleur={ORANGE}>{nbf(P)}{NB}W</Puce><Puce nom="perdue" couleur={BLEU}>{nbf(flux, 1)}{NB}W</Puce><Puce nom="dedans">{fixe(ti, 1)}{NB}°C</Puce><Puce nom="régime">{M.stationnaire(t) || U === 0 ? 'stationnaire' : 'transitoire'}</Puce></Grille>
      </div>
    </div>);

  const DEFIS = [
    { g: 'puissance', nom: 'Puissance', unite: 'W', rate: 'Tension multipliée par intensité.', aide: F_P,
      enonce: d => <>La résistance est sous <strong>{d.U}{NB}V</strong> avec <strong>{nbf(d.I)}{NB}A</strong>. Quelle puissance apporte-t-elle, en W ?</>,
      corrige: d => <>P = {d.U} × {nbf(d.I)} = {nbf(d.vrai)} W</>, scene: (d, g, etroit) => <SceneEnceinte U={d.U} muet etroit={etroit}/> },
    { g: 'rth', nom: 'Résistance thermique', unite: 'K·W⁻¹', rate: 'Écart de température divisé par le flux.', aide: F_R,
      enonce: d => <>En régime stationnaire : dedans <strong>{d.ti}{NB}°C</strong>, dehors <strong>{d.te}{NB}°C</strong>, chauffage <strong>{d.P}{NB}W</strong>. Résistance thermique de l’enceinte, en K·W⁻¹ ?</>,
      corrige: d => <>R = {d.ti - d.te} divisé par {d.P} = {nbf(d.vrai)} K·W⁻¹</>, scene: (d, g, etroit) => <SceneEnceinte U={12} flux={1} muet etroit={etroit}/> },
    { g: 'chauffage', nom: 'Puissance à fournir', unite: 'W', rate: 'Écart de température divisé par la résistance thermique.', aide: <>Φ = écart de température divisé par R.</>,
      enonce: d => <>Une enceinte de résistance thermique <strong>{nbf(d.R)}{NB}K·W⁻¹</strong> doit rester <strong>{d.dT}{NB}°C</strong> plus chaude que l’extérieur. Quelle puissance fournir, en W ?</>,
      corrige: d => <>P = Φ = {d.dT} divisé par {nbf(d.R)} = {nbf(d.vrai)} W</>, scene: (d, g, etroit) => <SceneEnceinte U={12} muet etroit={etroit}/> },
    { g: 'kelvin', nom: 'Kelvin', unite: 'K', rate: 'Ajoutez 273.', aide: <>T (K) = θ (°C) + 273.</>,
      enonce: d => <>Une sonde affiche <strong>{nbf(d.c)}{NB}°C</strong>. Quelle est cette température en kelvin ?</>,
      corrige: d => <>T = {nbf(d.c)} + 273 = {d.vrai} K</>, scene: (d, g, etroit) => <SceneEnceinte muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : bilan thermique d’une enceinte" accroche="Chauffez une enceinte isolée, attendez le régime stationnaire, puis faites le bilan : ce qui entre est égal à ce qui sort."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Enceinte</strong> de résistance thermique choisie pour la simulation (0,83 ou 1,67{NB}K·W⁻¹), constante de temps de 10{NB}min.</li><li>Toute l’énergie électrique de la résistance devient énergie thermique dans l’enceinte.</li><li>L’ouverture de la paroi et les fuites d’air sont négligées.</li></>}
    essayer={['Combien de temps avant que la température se stabilise ?', 'La température dehors change-t-elle l’écart final ?', 'Avec la paroi épaisse, quelle tension donne 40 °C ?']}
    retenir={<>{F_P}{F_R}</>}/>;
}
