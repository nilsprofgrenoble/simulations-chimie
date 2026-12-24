import { useState } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille, Reglage } from "./TpCoquille";
import * as M from "./sti1LiModele";
import { ORANGE, ROUGE } from "./Sti2dPileCommun";
import { SceneLigne, SceneCourbe, CartePuissance, CartePertesL, CarteEnergieL } from "./Sti1LiScenes";

// ====================================================
// SIM 506 — TP « La puissance et l’énergie transportées par une ligne » (première STI2D, « Énergie électrique »).
//  Capacités et modèle : en-tête de sti1LiModele.js.
// ====================================================
const { NB, nbf, fixe, LIGNES, CHARGES, TENSIONS } = M;
const SIM_ID = 506, CLE = 'sti1-li-p1';
declarerDefis(SIM_ID, [['puissance', 'Puissance'], ['pertes', 'Pertes en ligne'], ['rendement', 'Rendement'], ['energie', 'Énergie transportée']]);
const F_P = <Formule><mi>P</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>P</mi><mo>×</mo><mi>Δt</mi></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>P</mi><mtext>sortie</mtext></msub><msub><mi>P</mi><mtext>entrée</mtext></msub></mfrac></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const E = M.etat(12, 20, 22);

export function SimulationLigneSti1() {
  const [vu, setVu] = useState({ entree: false, sortie: false, alt: false, longue: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const ETAPES = [
    { id: 'but', titre: 'La ligne électrique',
      texte: <>Un générateur alimente un récepteur au bout d’une <strong>ligne</strong> de deux fils. Ce TP mesure ce qui part et ce qui arrive.</>,
      tache: { type: 'qcm', q: 'Pour connaître les pertes, on mesure la puissance :', ordreFixe: true, bonne: 2, options: ['au récepteur seulement, à la sortie', 'au générateur seulement, à l’entrée', 'à l’entrée puis à la sortie de la ligne'],
        expl: 'Les pertes sont la différence entre les deux.', indice: 'Il faut comparer deux valeurs.' } },
    { id: 'brancher', titre: 'Brancher à chaque bout',
      texte: <>À chaque bout, on mesure la tension entre les deux fils et l’intensité dans un fil.</>,
      tache: { type: 'qcm', q: 'L’ampèremètre se branche :', ordreFixe: true, bonne: 0, options: ['en série dans un fil de la ligne', 'entre les deux fils de la ligne', 'aux bornes du récepteur seul'],
        expl: 'Le voltmètre, lui, se branche entre les deux fils (en dérivation).', indice: 'L’intensité « traverse » l’appareil.' } },
    { id: 'entree', titre: 'Mesurer à l’entrée',
      texte: <>Le générateur est en courant continu, réglé sur 12{NB}V. Relevez l’entrée.<Rangee><Bouton actif={vu.entree} onClick={() => note('entree')}>Lire l’entrée</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.entree, consigne: vu.entree ? 'U₁ = 12,00 V et I = 0,500 A.' : 'Lisez les appareils d’entrée.' } },
    { id: 'sortie', titre: 'Mesurer à la sortie',
      texte: <>Relevez maintenant à la sortie, près du récepteur.<Rangee><Bouton actif={vu.sortie} onClick={() => note('sortie')}>Lire la sortie</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.sortie, consigne: vu.sortie ? 'U₂ = 11,00 V et I = 0,500 A : la tension a baissé, pas l’intensité.' : 'Lisez les appareils de sortie.' } },
    { id: 'p1', titre: 'La puissance fournie',
      retenirTitre: 'Puissance', retenir: <CartePuissance/>,
      texte: <>À l’entrée : <strong>U₁ = 12,00{NB}V</strong> et <strong>I = 0,500{NB}A</strong>.</>,
      tache: { type: 'num', q: 'Puissance à l’entrée P₁', unite: 'W', vrai: 6, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Tension × intensité.',
        calcul: () => ['P₁ = U₁ × I = 12,00 × 0,500 = 6,00 W'], pieges: [[24, 'On multiplie, on ne divise pas.'], [12.5, 'On multiplie, on n’additionne pas.']], expl: 'Le générateur fournit 6,00 W.', indice: '12,00 × 0,500.' } },
    { id: 'p2', titre: 'La puissance livrée',
      texte: <>À la sortie : <strong>U₂ = 11,00{NB}V</strong> et <strong>I = 0,500{NB}A</strong>.</>,
      tache: { type: 'num', q: 'Puissance à la sortie P₂', unite: 'W', vrai: 5.5, tol: 0.02, affiche: v => fixe(v, 2), aide: 'Prenez la tension de sortie.',
        calcul: () => ['P₂ = U₂ × I = 11,00 × 0,500 = 5,50 W'], pieges: [[6, 'Prenez la tension à la sortie, U₂.']], expl: 'Le récepteur reçoit 5,50 W.', indice: '11,00 × 0,500.' } },
    { id: 'pertes', titre: 'Les pertes dans la ligne',
      retenirTitre: 'Pertes en ligne', retenir: <CartePertesL/>,
      texte: <>Il part <strong>6,00{NB}W</strong>, il arrive <strong>5,50{NB}W</strong>.</>,
      tache: { type: 'num', q: 'Puissance perdue dans la ligne', unite: 'W', vrai: 0.5, tol: 0.03, affiche: v => fixe(v, 2), aide: 'Faites la différence.',
        calcul: () => ['pertes = P₁ − P₂ = 6,00 − 5,50 = 0,50 W'], pieges: [[11.5, 'On soustrait, on n’additionne pas.']], expl: 'Elles chauffent les fils : effet Joule.', indice: '6,00 − 5,50.' } },
    { id: 'rendement', titre: 'Le rendement de la ligne',
      texte: <>P₁ = <strong>6,00{NB}W</strong>, P₂ = <strong>5,50{NB}W</strong>.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement, en pourcentage', unite: '%', vrai: 92, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Sortie divisée par entrée, puis × 100.',
        calcul: () => ['η = frac(5,50 W|6,00 W) = 0,917 soit environ 92 %'], pieges: [[0.917, 'Donnez la réponse en pourcentage.'], [109, 'Le rapport est inversé.']], expl: 'Environ 92 % de la puissance arrivent.', indice: '5,50 divisé par 6,00.' } },
    { id: 'energie', titre: 'L’énergie transportée',
      retenirTitre: 'Énergie transportée', retenir: <CarteEnergieL/>,
      texte: <>La ligne livre <strong>5,50{NB}W</strong> pendant <strong>10 minutes</strong>.{F_E}</>,
      tache: { type: 'num', q: 'Énergie livrée au récepteur', unite: 'J', vrai: 3300, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Durée en secondes.',
        calcul: () => ['10 min = 600 s', 'E = 5,50 × 600 = 3 300 J'], pieges: [[55, 'La durée doit être en secondes.'], [3600, 'Prenez la puissance à la sortie.']], expl: 'Environ 3,3 kJ.', indice: '5,50 × 600.' } },
    { id: 'alterne', titre: 'En courant alternatif',
      texte: <>Avec un générateur alternatif (12{NB}V efficaces), la puissance varie à chaque instant. Un système d’acquisition calcule p(t) = u(t) × i(t).<Rangee><Bouton actif={vu.alt} onClick={() => note('alt')}>Afficher p(t)</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.alt, consigne: vu.alt ? 'La courbe de sortie oscille entre 0 et 11 W.' : 'Affichez la courbe.' } },
    { id: 'moyenne', titre: 'La puissance moyenne',
      texte: <>La courbe de la sortie oscille entre <strong>0</strong> et <strong>11{NB}W</strong>, avec la forme d’une sinusoïde.</>,
      tache: { type: 'qcm', q: 'La puissance moyenne vaut :', ordreFixe: true, bonne: 1, options: ['11 W, la valeur la plus haute', '5,5 W, le milieu de la courbe', '0 W, car elle repasse par zéro'],
        expl: 'La courbe est symétrique autour de 5,5 W : c’est la valeur que donne un wattmètre.', indice: 'Cherchez la valeur autour de laquelle elle oscille.' } },
    { id: 'longue', titre: 'Une ligne plus longue',
      texte: <>On remplace la ligne de 20{NB}m par une ligne de 50{NB}m, même récepteur.<Rangee><Bouton actif={vu.longue} onClick={() => note('longue')}>Allonger la ligne</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.longue, consigne: vu.longue ? 'La sortie tombe à 9,78 V : les pertes montent à 0,99 W et le rendement à 81 %.' : 'Allongez la ligne.' } },
    { id: 'securite', titre: 'La sécurité',
      texte: <>Vous voulez modifier le câblage d’une ligne alimentée.</>,
      tache: { type: 'qcm', q: 'Que faire d’abord ?', ordreFixe: true, bonne: 2, options: ['toucher un seul fil à la fois avec la main', 'garder le générateur allumé pour vérifier', 'couper le générateur avant de toucher'],
        expl: 'On ne câble jamais sous tension ; on fait vérifier avant de rallumer.', indice: 'Pensez au courant.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>U et I à chaque bout donnent les puissances{NB};</li><li>la différence donne les pertes, le rapport le rendement{NB};</li><li>E = P × durée donne l’énergie transportée.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : changez la tension, la ligne et le récepteur.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, reussi, etroit) => {
    const sc = p => <SceneLigne etroit={etroit} {...p}/>;
    const lu = { U1: 12, U2: 11, I: 0.5 };
    if (idE === 'but' || idE === 'brancher') return sc({ cacheE: true, cacheS: true });
    if (idE === 'entree') return sc({ ...lu, cacheE: !vu.entree, cacheS: true });
    if (idE === 'sortie') return sc({ ...lu, cacheS: !vu.sortie });
    if (idE === 'alterne') return vu.alt ? <SceneCourbe moyenneVue={false} etroit={etroit}/> : sc({ ...lu, alt: true });
    if (idE === 'moyenne') return <SceneCourbe moyenneVue={reussi} etroit={etroit}/>;
    if (idE === 'longue') { const e = M.etat(12, 50, 22); return sc(vu.longue ? { L: 50, U1: 12, U2: e.U2, I: e.I } : lu); }
    return sc(lu);
  };

  // ════════════════ TP LIBRE ════════════════
  const [U, setU] = useState(12), [L, setL] = useState(20), [Rc, setRc] = useState(22), [alt, setAlt] = useState(false), [min, setMin] = useState(10), [mes, setMes] = useState(null), [essais, setEssais] = useState([]);
  const changer = fn => v => { fn(v); setMes(null); };
  const mesurer = () => { const r = M.mesure(U, L, Rc); setMes(r); setEssais(l => [...l, { ...r, L, Rc, U }].slice(-5)); };
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><SceneLigne U={U} L={L} alt={alt} U1={mes ? mes.U1 : undefined} U2={mes ? mes.U2 : undefined} I={mes ? mes.I : undefined} P1={mes ? mes.P1 : undefined} P2={mes ? mes.P2 : undefined} etroit={etroit}/></div>
        {alt && mes && <div><SceneCourbe P={mes.P2} etroit={etroit}/></div>}</div>
      <div className="tp-col">
        <Rangee titre="Générateur"><Bouton actif={!alt} onClick={() => changer(setAlt)(false)}>continu</Bouton><Bouton actif={alt} onClick={() => changer(setAlt)(true)}>alternatif</Bouton></Rangee>
        <Rangee titre={alt ? 'Tension efficace' : 'Tension'}>{TENSIONS.map(v => <Bouton key={v} actif={U === v} onClick={() => changer(setU)(v)}>{v}{NB}V</Bouton>)}</Rangee>
        <Rangee titre="Longueur de la ligne">{Object.keys(LIGNES).map(k => <Bouton key={k} actif={L === +k} onClick={() => changer(setL)(+k)}>{k}{NB}m</Bouton>)}</Rangee>
        <Rangee titre="Récepteur">{CHARGES.map(r => <Bouton key={r} actif={Rc === r} onClick={() => changer(setRc)(r)}>{r}{NB}Ω</Bouton>)}</Rangee>
        <Rangee><Bouton onClick={mesurer}>Mesurer</Bouton></Rangee>
        {!mes && <div style={{ ...lbl, color: KIT.txt2 }}>Réglez, puis mesurez.</div>}
        {mes && <><Grille><Puce nom="puissance perdue" couleur={ROUGE}>{fixe(mes.pertes, 2)}{NB}W</Puce><Puce nom="rendement de la ligne" couleur={ORANGE}>{nbf(mes.eta * 100, 0)}{NB}%</Puce></Grille>
          <Reglage nom="Durée" valeur={min} affiche={`${min}\u00a0min`} min={5} max={60} pas={5} onChange={setMin}/>
          <Grille><Puce nom="énergie fournie">{nbf(M.energie(mes.P1, min * 60) / 1000, 2)}{NB}kJ</Puce><Puce nom="énergie livrée">{nbf(M.energie(mes.P2, min * 60) / 1000, 2)}{NB}kJ</Puce></Grille></>}
        {essais.length > 1 && <div style={lbl}><strong>Mes essais</strong><ul style={{ margin: '4px 0', paddingLeft: 18 }}>{essais.map((e, i) => <li key={i}>{e.U}{NB}V, {e.L}{NB}m, {e.Rc}{NB}Ω : rendement <strong>{nbf(e.eta * 100, 0)}{NB}%</strong></li>)}</ul></div>}
      </div>
    </div>);

  const vide = etroit => <SceneLigne cacheE cacheS muet etroit={etroit}/>;
  const DEFIS = [
    { g: 'puissance', nom: 'Puissance', unite: 'W', rate: 'Tension × intensité.', aide: F_P,
      enonce: d => <>En courant continu, on lit <strong>{d.U}{NB}V</strong> et <strong>{nbf(d.I)}{NB}A</strong>. Quelle puissance, en W ?</>,
      corrige: d => <>P = {d.U} × {nbf(d.I)} = {nbf(d.vrai)} W</>, scene: (d, gagne, etroit) => <SceneLigne U={d.U} U1={d.U} I={d.I} cacheS etroit={etroit}/> },
    { g: 'pertes', nom: 'Pertes', unite: 'W', rate: 'Écart de tension × intensité.', aide: <>pertes = (U₁ − U₂) × I</>,
      enonce: d => <>Une ligne reçoit <strong>{d.U1}{NB}V</strong> et livre <strong>{nbf(d.U2)}{NB}V</strong> avec <strong>{nbf(d.I)}{NB}A</strong>. Quelle puissance est perdue, en W ?</>,
      corrige: d => <>pertes = ({d.U1} − {nbf(d.U2)}) × {nbf(d.I)} = {nbf(d.vrai)} W</>, scene: (d, gagne, etroit) => <SceneLigne U={d.U1} U1={d.U1} U2={d.U2} I={d.I} etroit={etroit}/> },
    { g: 'rendement', nom: 'Rendement', unite: '%', rate: 'Sortie divisée par entrée, × 100.', aide: F_ETA,
      enonce: d => <>Une ligne reçoit <strong>{d.P1}{NB}W</strong> et livre <strong>{nbf(d.P2)}{NB}W</strong>. Quel est son rendement, en pourcentage ?</>,
      corrige: d => <>η = {nbf(d.P2)} divisé par {d.P1} = {nbf(d.vrai / 100)} soit {d.vrai} %</>, scene: (d, gagne, etroit) => vide(etroit) },
    { g: 'energie', nom: 'Énergie', unite: 'J', rate: 'Puissance × durée en secondes.', aide: F_E,
      enonce: d => <>Une ligne livre une puissance moyenne de <strong>{d.P}{NB}W</strong> pendant <strong>{d.min}{NB}min</strong>. Quelle énergie, en J ?</>,
      corrige: d => <>E = {d.P} × {d.min * 60} = {nbf(d.vrai, 0)} J</>, scene: (d, gagne, etroit) => vide(etroit) },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : la puissance transportée par une ligne" accroche="Tout ce que fournit le générateur arrive-t-il au bout du fil ? Mesurez à l’entrée et à la sortie de la ligne."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Ligne de maquette</strong> : 1, 2 ou 5 Ω pour 10, 20 ou 50 m (deux fils), valeurs grandes pour que les pertes se voient.</li><li><strong>Récepteur</strong> résistif : en alternatif, la puissance moyenne vaut U × I en valeurs efficaces.</li><li>Les très faibles courants dans les appareils de mesure sont négligés.</li></>}
    essayer={['Que deviennent les pertes si on double la longueur de la ligne ?', 'Avec 24 V au lieu de 12 V, le rendement change-t-il avec le même récepteur ?', 'Quel récepteur donne le meilleur rendement ? Pourquoi ?']}
    retenir={<>{F_P}{F_E}{F_ETA}</>}/>;
}
