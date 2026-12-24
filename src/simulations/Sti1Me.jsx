import { useState } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille } from "./TpCoquille";
import * as M from "./sti1MeModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneFil, SceneIndice, ScenePlaque, CarteRho, CarteN, CarteR } from "./Sti1MeScenes";

// ====================================================
// SIM 508 — TP « Résistivité, indice, résistance thermique » (première STI2D, « Propriétés des matériaux »).
//  Capacités et modèle : en-tête de sti1MeModele.js.
// ====================================================
const { NB, nbf, fixe, FILS, LONGUEURS, DIAMETRES, INDICES, ANGLES_I, ISOLANTS, EPAISSEURS } = M;
const SIM_ID = 508, CLE = 'sti1-me-p1';
declarerDefis(SIM_ID, [['resistance', 'Résistance'], ['rho', 'Résistivité'], ['indice', 'Indice'], ['thermique', 'Résistance thermique']]);
const F_R = <Formule><mi>R</mi><mo>=</mo><mfrac><mi>U</mi><mi>I</mi></mfrac></Formule>;
const F_RHO = <Formule><mi>ρ</mi><mo>=</mo><mfrac><mrow><mi>R</mi><mo>×</mo><mi>S</mi></mrow><mi>L</mi></mfrac></Formule>;
const F_N = <Formule><mi>n</mi><mo>=</mo><mfrac><mrow><mi>sin</mi><mspace width="0.2em"/><mi>i</mi></mrow><mrow><mi>sin</mi><mspace width="0.2em"/><mi>r</mi></mrow></mfrac></Formule>;
const F_RS = <Formule><mi>R</mi><mo>=</mo><mfrac><mrow><msub><mi>θ</mi><mn>1</mn></msub><mo>−</mo><msub><mi>θ</mi><mn>2</mn></msub></mrow><mi>φ</mi></mfrac></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const tableFils = 'cuivre 0,017 ; aluminium 0,028 ; fer 0,10 ; constantan 0,49 ; nichrome 1,10';
const tableN = 'eau 1,33 ; plexiglas 1,49 ; verre 1,52 ; cristal au plomb 1,70';

export function SimulationMesuresMatSti1() {
  const [vu, setVu] = useState({ fil: false, laser: false, plaque: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const ETAPES = [
    { id: 'but', titre: 'Trois propriétés à mesurer',
      texte: <>Pour choisir un matériau, on mesure ses propriétés. Ce TP en mesure trois : <strong>électrique</strong>, <strong>optique</strong> et <strong>thermique</strong>.</>,
      tache: { type: 'qcm', q: 'Pour isoler une maison, on regarde :', ordreFixe: true, bonne: 2, options: ['la résistivité électrique du matériau', 'l’indice de réfraction du matériau', 'la résistance thermique du matériau'],
        expl: 'Elle dit à quel point le matériau retient la chaleur.', indice: 'On veut garder la chaleur.' } },
    { id: 'fil', titre: 'Le fil métallique',
      texte: <>Un fil de <strong>2,0{NB}m</strong> et de diamètre <strong>0,4{NB}mm</strong> est alimenté. Relevez U et I.<Rangee><Bouton actif={vu.fil} onClick={() => note('fil')}>Lire les appareils</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.fil, consigne: vu.fil ? 'U = 3,00 V et I = 0,385 A.' : 'Lisez les appareils.' } },
    { id: 'R', titre: 'La résistance du fil',
      texte: <>Vos relevés : <strong>U = 3,00{NB}V</strong>, <strong>I = 0,385{NB}A</strong>.{F_R}</>,
      tache: { type: 'num', q: 'Résistance du fil', unite: 'Ω', vrai: 7.79, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Tension divisée par intensité.',
        calcul: () => ['R = frac(3,00|0,385) = 7,79 Ω'], pieges: [[1.155, 'On divise U par I, on ne multiplie pas.'], [0.128, 'Le rapport est inversé.']], expl: 'La résistance dépend aussi de la longueur et de la section.', indice: '3,00 divisé par 0,385.' } },
    { id: 'rho', titre: 'La résistivité',
      retenirTitre: 'Résistivité', retenir: <CarteRho/>,
      texte: <>La section du fil vaut <strong>S = 0,126{NB}mm²</strong> ; L = 2,0{NB}m. En mm² et en m, ρ sort en µΩ·m.{F_RHO}</>,
      tache: { type: 'num', q: 'Résistivité du fil, en µΩ·m', unite: 'µΩ·m', vrai: 0.49, tol: 0.03, affiche: v => fixe(v, 2), aide: 'R × S, puis divisez par L.',
        calcul: () => ['ρ = frac(7,79 × 0,126|2,0) = 0,49 µΩ·m'], pieges: [[124, 'On divise par L, pas par S.'], [1.96, 'Divisez par la longueur, 2,0 m.']], expl: 'La résistivité ne dépend que du métal.', indice: '7,79 × 0,126 divisé par 2,0.' } },
    { id: 'identfil', titre: 'Quel métal ?',
      texte: <>Vous trouvez <strong>0,49{NB}µΩ·m</strong>. Table : {tableFils} (µΩ·m).</>,
      tache: { type: 'qcm', q: 'Le fil est en :', ordreFixe: true, bonne: 1, options: ['cuivre', 'constantan', 'nichrome'],
        expl: 'On compare à la table : le constantan.', indice: 'Cherchez 0,49.' } },
    { id: 'laser', titre: 'Le rayon dans le plexiglas',
      texte: <>Un laser arrive sur un demi-disque transparent avec <strong>i = 40°</strong>. Repérez l’angle r dans le bloc.<Rangee><Bouton actif={vu.laser} onClick={() => note('laser')}>Lire l’angle r</Bouton></Rangee>
        <div style={lbl}>Ne regardez jamais le faisceau dans l’axe.</div></>,
      tache: { type: 'action', ok: vu.laser, consigne: vu.laser ? 'r = 25,6°.' : 'Lisez l’angle.' } },
    { id: 'n', titre: 'L’indice de réfraction',
      retenirTitre: 'Indice de réfraction', retenir: <CarteN/>,
      texte: <>i = <strong>40°</strong> et r = <strong>25,6°</strong>.{F_N}</>,
      tache: { type: 'num', q: 'Indice de réfraction n', unite: '', vrai: 1.49, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Calculatrice en degrés.',
        calcul: () => ['sin 40° = 0,643 et sin 25,6° = 0,432', 'n = frac(0,643|0,432) = 1,49'], pieges: [[1.56, 'Prenez les sinus des angles, pas les angles.'], [0.67, 'Le rapport est inversé.']], expl: 'L’indice n’a pas d’unité.', indice: 'sin 40° divisé par sin 25,6°.' } },
    { id: 'identn', titre: 'Quel matériau transparent ?',
      texte: <>n = <strong>1,49</strong>. Table : {tableN}.</>,
      tache: { type: 'qcm', q: 'Le bloc est en :', ordreFixe: true, bonne: 0, options: ['plexiglas', 'cristal au plomb', 'eau'],
        expl: 'La valeur mesurée correspond au plexiglas.', indice: 'Cherchez 1,49.' } },
    { id: 'plaque', titre: 'La plaque isolante',
      texte: <>Une plaque de <strong>5{NB}cm</strong> est chauffée d’un côté. Relevez les températures et le flux <strong>φ</strong>, la puissance qui traverse chaque m².<Rangee><Bouton actif={vu.plaque} onClick={() => note('plaque')}>Lire les appareils</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.plaque, consigne: vu.plaque ? 'θ₁ = 40,0 °C, θ₂ = 20,0 °C, φ = 16,0 W/m².' : 'Lisez les appareils.' } },
    { id: 'rs', titre: 'La résistance thermique surfacique',
      retenirTitre: 'Résistance thermique', retenir: <CarteR/>,
      texte: <>θ₁ = <strong>40,0{NB}°C</strong>, θ₂ = <strong>20,0{NB}°C</strong>, φ = <strong>16,0{NB}W/m²</strong>.{F_RS}</>,
      tache: { type: 'num', q: 'Résistance thermique R', unite: 'm²·K·W⁻¹', vrai: 1.25, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Écart de température divisé par le flux.',
        calcul: () => ['Δθ = 40,0 − 20,0 = 20,0 K', 'R = frac(20,0|16,0) = 1,25 m²·K·W⁻¹'], pieges: [[2.5, 'Prenez l’écart des deux températures.'], [0.8, 'Le rapport est inversé.']], expl: 'Un écart en °C a la même valeur en kelvins.', indice: '20,0 divisé par 16,0.' } },
    { id: 'isoler', titre: 'Comparer deux isolants',
      texte: <>Deux plaques de même épaisseur : R = 1,25 et R = 0,33{NB}m²·K·W⁻¹.</>,
      tache: { type: 'qcm', q: 'Laquelle isole le mieux ?', ordreFixe: true, bonne: 0, options: ['celle de 1,25', 'celle de 0,33', 'les deux isolent autant'],
        expl: 'Plus R est grande, moins la chaleur passe.', indice: 'R est une résistance au passage de la chaleur.' } },
    { id: 'fiable', titre: 'Une mesure fiable',
      texte: <>Une seule mesure de résistance est fragile.</>,
      tache: { type: 'qcm', q: 'Pour l’améliorer :', ordreFixe: true, bonne: 2, options: ['garder la première mesure sans la refaire', 'chauffer le fil jusqu’à ce qu’il rougisse', 'mesurer plusieurs longueurs et comparer'],
        expl: 'La résistance doit être proportionnelle à la longueur : on vérifie et on prend la moyenne.', indice: 'R = ρ L divisé par S.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>U et I, puis S et L, donnent ρ{NB};</li><li>les angles donnent n{NB};</li><li>les températures et le flux donnent R.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : identifiez d’autres matériaux.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    if (idE === 'laser' || idE === 'n' || idE === 'identn') return <SceneIndice i={40} r={vu.laser || idE !== 'laser' ? 25.6 : undefined} mat="plexiglas" etroit={etroit}/>;
    if (idE === 'plaque' || idE === 'rs' || idE === 'isoler') { const ok = vu.plaque || idE !== 'plaque'; return <ScenePlaque t1={ok ? 40 : undefined} t2={ok ? 20 : undefined} phi={ok ? 16 : undefined} etroit={etroit}/>; }
    const lu = idE !== 'but' && (vu.fil || idE !== 'fil');
    return <SceneFil U={lu ? 3 : undefined} I={lu ? 0.385 : undefined} etroit={etroit}/>;
  };

  // ════════════════ TP LIBRE ════════════════
  const [quoi, setQuoi] = useState('fil');
  const [fil, setFil] = useState('constantan'), [L, setL] = useState(2), [d, setD] = useState(0.4);
  const [bloc, setBloc] = useState('plexiglas'), [ang, setAng] = useState(40);
  const [iso, setIso] = useState('laine de verre'), [ep, setEp] = useState(5);
  const [mes, setMes] = useState(null);
  const changer = fn => v => { fn(v); setMes(null); };
  const mesurer = () => setMes(quoi === 'fil' ? M.mesureFil(fil, L, d) : quoi === 'indice' ? M.mesureAngle(bloc, ang) : M.mesurePlaque(iso, ep));
  const choix = (liste, val, set, fmt = x => x) => liste.map(k => <Bouton key={k} actif={val === k} onClick={() => changer(set)(k)}>{fmt(k)}</Bouton>);
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div>{quoi === 'fil' ? <SceneFil L={L} d={d} U={mes ? mes.U : undefined} I={mes ? mes.I : undefined} etroit={etroit}/>
        : quoi === 'indice' ? <SceneIndice mat={bloc} i={ang} r={mes ? mes.r : undefined} etroit={etroit}/>
          : <ScenePlaque mat={iso} e={ep} t1={mes ? mes.t1 : undefined} t2={mes ? mes.t2 : undefined} phi={mes ? mes.phi : undefined} etroit={etroit}/>}</div></div>
      <div className="tp-col">
        <Rangee titre="Que mesurer ?"><Bouton actif={quoi === 'fil'} onClick={() => changer(setQuoi)('fil')}>résistivité</Bouton><Bouton actif={quoi === 'indice'} onClick={() => changer(setQuoi)('indice')}>indice</Bouton><Bouton actif={quoi === 'plaque'} onClick={() => changer(setQuoi)('plaque')}>isolation</Bouton></Rangee>
        {quoi === 'fil' && <><Rangee titre="Métal">{choix(Object.keys(FILS), fil, setFil)}</Rangee><Rangee titre="Longueur">{choix(LONGUEURS, L, setL, k => `${k}${NB}m`)}</Rangee><Rangee titre="Diamètre">{choix(DIAMETRES, d, setD, k => `${nbf(k, 1)}${NB}mm`)}</Rangee></>}
        {quoi === 'indice' && <><Rangee titre="Bloc">{choix(Object.keys(INDICES), bloc, setBloc)}</Rangee><Rangee titre="Angle d’incidence">{choix(ANGLES_I, ang, setAng, k => `${k}°`)}</Rangee></>}
        {quoi === 'plaque' && <><Rangee titre="Matériau">{choix(Object.keys(ISOLANTS), iso, setIso)}</Rangee><Rangee titre="Épaisseur">{choix(EPAISSEURS, ep, setEp, k => `${k}${NB}cm`)}</Rangee></>}
        <Rangee><Bouton onClick={mesurer}>Mesurer</Bouton></Rangee>
        {!mes && <div style={{ ...lbl, color: KIT.txt2 }}>Choisissez, puis mesurez.</div>}
        {mes && quoi === 'fil' && <Grille><Puce nom="R = U divisée par I">{fixe(mes.R, 2)}{NB}Ω</Puce><Puce nom="section S">{nbf(M.section(d), 3)}{NB}mm²</Puce><Puce nom="ρ mesurée" couleur={ORANGE}>{nbf(mes.rho, 3)}{NB}µΩ·m</Puce><Puce nom="table" couleur={BLEU}>{nbf(FILS[fil], 3)}{NB}µΩ·m</Puce></Grille>}
        {mes && quoi === 'indice' && <Grille><Puce nom="angle r">{fixe(mes.r, 1)}°</Puce><Puce nom="n mesuré" couleur={ORANGE}>{fixe(mes.n, 2)}</Puce><Puce nom="table" couleur={BLEU}>{fixe(INDICES[bloc], 2)}</Puce></Grille>}
        {mes && quoi === 'plaque' && <Grille><Puce nom="R mesurée" couleur={ORANGE}>{nbf(mes.R, 3)}{NB}m²·K·W⁻¹</Puce><Puce nom="théorie e divisée par λ" couleur={BLEU}>{nbf(M.rSurf(iso, ep), 3)}</Puce></Grille>}
      </div>
    </div>);

  const DEFIS = [
    { g: 'resistance', nom: 'Résistance', unite: 'Ω', rate: 'U divisée par I.', aide: F_R,
      enonce: d => <>On mesure <strong>{nbf(d.U)}{NB}V</strong> aux bornes d’un fil traversé par <strong>{nbf(d.I)}{NB}A</strong>. Quelle résistance, en Ω ?</>,
      corrige: d => <>R = {nbf(d.U)} divisé par {nbf(d.I)} = {nbf(d.vrai)} Ω</>, scene: (d, gagne, etroit) => <SceneFil U={d.U} I={d.I} muet etroit={etroit}/> },
    { g: 'rho', nom: 'Résistivité', unite: 'µΩ·m', rate: 'R × S divisé par L.', aide: F_RHO,
      enonce: d => <>Un fil de <strong>{d.L}{NB}m</strong> et de section <strong>{nbf(d.s)}{NB}mm²</strong> a une résistance de <strong>{d.R}{NB}Ω</strong>. Quelle résistivité, en µΩ·m ?</>,
      corrige: d => <>ρ = {d.R} × {nbf(d.s)} divisé par {d.L} = {nbf(d.vrai, 3)} µΩ·m</>, scene: (d, gagne, etroit) => <SceneFil muet etroit={etroit}/> },
    { g: 'indice', nom: 'Indice', unite: '', rate: 'sin i divisé par sin r, calculatrice en degrés.', aide: F_N,
      enonce: d => <>Un rayon passe de l’air dans un bloc avec i = <strong>{d.i}°</strong> et r = <strong>{fixe(d.r, 1)}°</strong>. Quel est l’indice du bloc ?</>,
      corrige: d => <>n = sin {d.i}° divisé par sin {fixe(d.r, 1)}° = {fixe(d.vrai, 2)}</>, scene: (d, gagne, etroit) => <SceneIndice i={d.i} r={d.r} muet etroit={etroit}/> },
    { g: 'thermique', nom: 'Résistance thermique', unite: 'm²·K·W⁻¹', rate: 'Écart de température divisé par le flux.', aide: F_RS,
      enonce: d => <>Une paroi a <strong>{d.dT}{NB}°C</strong> d’écart entre ses faces pour un flux de <strong>{d.phi}{NB}W/m²</strong>. Quelle résistance thermique surfacique ?</>,
      corrige: d => <>R = {d.dT} divisé par {d.phi} = {nbf(d.vrai)} m²·K·W⁻¹</>, scene: (d, gagne, etroit) => <ScenePlaque muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : résistivité, indice, résistance thermique" accroche="Trois mesures pour reconnaître et choisir un matériau : un fil, un bloc transparent, une plaque isolante."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Valeurs de table</strong> à 20 °C, arrondies. Les fils sont supposés à section constante.</li><li><strong>Indice</strong> : lumière d’un laser rouge, dépend peu de la couleur.</li><li><strong>Plaque</strong> : régime établi, côté froid à 20 °C, pertes sur les bords négligées.</li></>}
    essayer={['La résistance double-t-elle quand la longueur double ?', 'Quel métal conduit le mieux ?', 'Doubler l’épaisseur d’un isolant change-t-il sa résistance thermique ?']}
    retenir={<>{F_RHO}{F_N}{F_RS}</>}/>;
}
