import { useState, useEffect } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille, Reglage } from "./TpCoquille";
import * as M from "./sti1PcModele";
import { ORANGE, BLEU, VERT } from "./Sti2dPileCommun";
import { SceneMontage, CarteMesure, CartePc, CartePertes } from "./Sti1PcScenes";

// ====================================================
// SIM 504 — TP « Le pouvoir calorifique d’un combustible » (première STI2D, « Énergie chimique »).
//  Capacités et modèle : en-tête de sti1PcModele.js.
// ====================================================
const { NB, nbf, fixe, COMBUSTIBLES, MONTAGES, THETA0 } = M;
const SIM_ID = 504, CLE = 'sti1-pc-p1';
declarerDefis(SIM_ID, [['masse', 'Masse brûlée'], ['chaleur', 'Énergie reçue'], ['pc', 'Pouvoir calorifique'], ['besoin', 'Combustible nécessaire']]);
const F_Q = <Formule><mi>Q</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>c</mi><mo>×</mo><mi>Δθ</mi></Formule>;
const F_PC = <Formule><mi>PC</mi><mo>=</mo><mfrac><mi>Q</mi><mi>m</mi></mfrac></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };

// Combustion animée (10 fois plus vite que la réalité) : masse brûlée en grammes
function useCombustion(comb) {
  const [etat, setEtat] = useState({ allume: false, mb: 0 });
  useEffect(() => {
    if (!etat.allume) return undefined;
    const id = setInterval(() => setEtat(o => (o.allume ? { allume: o.mb < 2.4, mb: o.mb + COMBUSTIBLES[comb].debit * 2 } : o)), 200);
    return () => clearInterval(id);
  }, [etat.allume, comb]);
  return { ...etat, allumer: () => setEtat(o => ({ ...o, allume: true })), eteindre: () => setEtat(o => ({ ...o, allume: false })), reset: () => setEtat({ allume: false, mb: 0 }) };
}

export function SimulationPouvoirCalorifique() {
  const [vu, setVu] = useState({ m1: false, t1: false, feu: false, m2: false, ecran: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const g = useCombustion('ethanol');
  const fin = 1.13, mbG = Math.min(g.mb, fin);
  const tG = M.theta('ethanol', 'paravent', 0.2, mbG);
  const ETAPES = [
    { id: 'securite', titre: 'Avant d’allumer',
      texte: <>Ce TP mesure l’énergie que donne un combustible. Il y a une flamme : commencez par la sécurité.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire ?', ordreFixe: true, bonne: 1, options: ['remplir la lampe près d’une flamme', 'porter des lunettes et aérer la salle', 'boucher la pièce contre les courants d’air'],
        expl: 'Lunettes, cheveux attachés, flacon d’alcool fermé et loin de la flamme, salle aérée.', indice: 'Pensez à vos yeux et à l’air que vous respirez.' } },
    { id: 'peser', titre: 'Peser la lampe à alcool',
      texte: <>La lampe contient de l’<strong>éthanol</strong>. Posez-la sur la balance et relevez sa masse <strong>m₁</strong>.<Rangee><Bouton actif={vu.m1} onClick={() => note('m1')}>Peser</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.m1, consigne: vu.m1 ? 'm₁ = 152,40 g.' : 'Pesez la lampe.' } },
    { id: 'eau', titre: 'L’eau à chauffer',
      texte: <>Versez <strong>200{NB}g</strong> d’eau dans le récipient, placez le paravent, puis lisez la température <strong>θ₁</strong>.<Rangee><Bouton actif={vu.t1} onClick={() => note('t1')}>Lire le thermomètre</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.t1, consigne: vu.t1 ? 'θ₁ = 19,0 °C.' : 'Lisez le thermomètre.' } },
    { id: 'chauffer', titre: 'Chauffer l’eau',
      texte: <>Allumez, agitez, et éteignez quand l’eau a gagné environ 20{NB}°C.<Rangee><Bouton actif={g.allume} onClick={() => { g.allumer(); note('feu'); }} disabled={g.mb >= fin}>Allumer</Bouton><Bouton onClick={g.eteindre} disabled={!g.allume || g.mb < fin}>Éteindre</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.feu && g.mb >= fin && !g.allume, consigne: g.mb >= fin ? (g.allume ? 'L’eau approche de 39 °C : éteignez.' : 'Température finale : θ₂ = 39,0 °C.') : g.allume ? 'La température monte…' : 'Allumez la lampe.' } },
    { id: 'repeser', titre: 'Repeser la lampe',
      texte: <>Sans rien ajouter, pesez de nouveau la lampe : masse <strong>m₂</strong>.<Rangee><Bouton actif={vu.m2} onClick={() => note('m2')}>Peser</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.m2, consigne: vu.m2 ? 'm₂ = 151,27 g.' : 'Pesez la lampe.' } },
    { id: 'brulee', titre: 'La masse brûlée',
      retenirTitre: 'La mesure', retenir: <CarteMesure/>,
      texte: <>Vos relevés : <strong>m₁ = 152,40{NB}g</strong> et <strong>m₂ = 151,27{NB}g</strong>.</>,
      tache: { type: 'num', q: 'Masse d’éthanol brûlée', unite: 'g', vrai: 1.13, tol: 0.01, affiche: v => fixe(v, 2), aide: 'Faites la différence.',
        calcul: () => ['m = m₁ − m₂ = 152,40 − 151,27 = 1,13 g'], pieges: [[303.67, 'On soustrait les deux masses.'], [151.27, 'Il s’agit de la masse disparue.']], expl: 'Ces 1,13 g se sont transformés en gaz.', indice: '152,40 − 151,27.' } },
    { id: 'chaleur', titre: 'L’énergie reçue par l’eau',
      texte: <>L’eau (<strong>0,200{NB}kg</strong>, c = 4{NB}180{NB}J·kg⁻¹·°C⁻¹) est passée de <strong>19,0</strong> à <strong>39,0{NB}°C</strong>.{F_Q}</>,
      tache: { type: 'num', q: 'Énergie reçue par l’eau', unite: 'J', vrai: 16720, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Δθ est l’écart de température.',
        calcul: () => ['Δθ = 39,0 − 19,0 = 20,0 °C', 'Q = 0,200 × 4 180 × 20,0 = 16 720 J'], pieges: [[32604, 'Utilisez l’écart de température, pas la température finale.'], [836, 'N’oubliez pas Δθ.']], expl: 'Soit environ 16,7 kJ.', indice: '0,200 × 4 180 × 20,0.' } },
    { id: 'pc', titre: 'Le pouvoir calorifique mesuré',
      retenirTitre: 'Pouvoir calorifique', retenir: <CartePc/>,
      texte: <>On suppose que toute l’énergie est allée dans l’eau : Q = <strong>16,72{NB}kJ</strong> pour <strong>0,00113{NB}kg</strong> d’éthanol.{F_PC}</>,
      tache: { type: 'num', q: 'Pouvoir calorifique mesuré', unite: 'kJ·kg⁻¹', vrai: 14796, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Énergie en kJ, masse en kg.',
        calcul: () => ['PC = frac(16,72 kJ|0,00113 kg) = 14 800 kJ·kg⁻¹'], pieges: [[14.8, 'La masse doit être en kilogrammes.'], [0.0189, 'On multiplie ? Non : on divise Q par m.']], expl: 'Environ 14 800 kJ·kg⁻¹.', indice: '16,72 divisé par 0,00113.' } },
    { id: 'ecart', titre: 'Comparer à la table',
      texte: <>La table donne pour l’éthanol <strong>26{NB}800{NB}kJ·kg⁻¹</strong>. Vous trouvez environ 14{NB}800.</>,
      tache: { type: 'qcm', q: 'La cause principale de cet écart :', ordreFixe: true, bonne: 2, options: ['l’eau pèse moins de 200 g', 'l’éthanol brûle sans dioxygène', 'une part chauffe l’air et le verre'],
        expl: 'Toute l’énergie libérée n’arrive pas dans l’eau : ce sont les pertes.', indice: 'Où va la chaleur d’une flamme ?' } },
    { id: 'ameliorer', titre: 'Améliorer le protocole',
      texte: <>On recommence en ajoutant un <strong>couvercle</strong> au paravent, avec la même masse brûlée.<Rangee><Bouton actif={vu.ecran} onClick={() => note('ecran')}>Poser le couvercle et refaire</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.ecran, consigne: vu.ecran ? 'L’eau atteint 42,6 °C : moins de pertes, la mesure (17 500 kJ·kg⁻¹) se rapproche de la table.' : 'Refaites la mesure.' } },
    { id: 'comparer', titre: 'Comparer des combustibles',
      retenirTitre: 'Pertes et sécurité', retenir: <CartePertes/>,
      texte: <>Tables : éthanol 26{NB}800, paraffine 45{NB}000, butane 45{NB}700{NB}kJ·kg⁻¹.</>,
      tache: { type: 'qcm', q: 'Pour la même énergie, on brûle le moins de :', ordreFixe: true, bonne: 0, options: ['butane', 'éthanol', 'paraffine'],
        expl: 'Plus le pouvoir calorifique est grand, moins il faut de combustible.', indice: 'm = Q divisée par PC.' } },
    { id: 'danger', titre: 'Le danger caché',
      texte: <>Un appareil de chauffage brûle du butane dans une pièce fermée.</>,
      tache: { type: 'qcm', q: 'Quel est le risque principal ?', ordreFixe: true, bonne: 1, options: ['le butane devient de l’eau', 'un gaz toxique, le CO, se forme', 'la pièce se remplit de dioxygène'],
        expl: 'Quand le dioxygène manque, la combustion est incomplète et produit du monoxyde de carbone, invisible et mortel.', indice: 'La combustion consomme le dioxygène de la pièce.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>peser avant et après donne la masse brûlée{NB};</li><li>l’eau donne l’énergie : Q = m × c × Δθ{NB};</li><li>PC = Q divisée par la masse brûlée, sous-estimé à cause des pertes.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : faites vos propres mesures sur les trois combustibles.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, reussi, etroit) => {
    const sc = p => <SceneMontage etroit={etroit} {...p}/>;
    if (idE === 'securite') return sc({ montage: 'nu', cacheMasse: true, cacheTemp: true });
    if (idE === 'peser') return sc({ montage: 'nu', cacheMasse: !vu.m1, cacheTemp: true });
    if (idE === 'eau') return sc({ cacheTemp: !vu.t1 });
    if (idE === 'chauffer') return sc({ temp: tG, masse: 152.4 - mbG, allume: g.allume, cacheMasse: true });
    if (idE === 'repeser') return sc({ temp: 39, masse: 151.27, cacheMasse: !vu.m2 });
    if (idE === 'ameliorer') return sc({ montage: 'couvercle', temp: vu.ecran ? 42.6 : THETA0, masse: 151.27 });
    if (idE === 'comparer') return sc({ comb: 'butane', allume: true, cacheMasse: true, cacheTemp: true });
    if (idE === 'danger') return sc({ comb: 'butane', montage: 'nu', allume: true, cacheMasse: true, cacheTemp: true });
    return sc({ temp: 39, masse: 151.27 });
  };

  // ════════════════ TP LIBRE ════════════════
  const [comb, setComb] = useState('ethanol'), [montage, setMontage] = useState('paravent'), [meau, setMeau] = useState(200), [essais, setEssais] = useState([]), [dernier, setDernier] = useState(null);
  const f = useCombustion(comb), temp = M.theta(comb, montage, meau / 1000, f.mb), c = COMBUSTIBLES[comb];
  const changer = fn => v => { fn(v); f.reset(); setDernier(null); };
  const relever = () => { f.eteindre(); const r = M.mesure(comb, montage, meau / 1000, f.mb); if (r) { setDernier(r); setEssais(l => [...l, r].slice(-6)); } };
  const memes = essais.filter(e => e.comb === comb && e.montage === montage);
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><SceneMontage comb={comb} montage={montage} meau={meau / 1000} temp={dernier ? dernier.t2 : temp} masse={dernier ? dernier.m2 : c.m0 - f.mb} allume={f.allume} etroit={etroit}/></div></div>
      <div className="tp-col">
        <Rangee titre="Combustible">{Object.entries(COMBUSTIBLES).map(([k, x]) => <Bouton key={k} actif={comb === k} onClick={() => changer(setComb)(k)}>{x.nom}</Bouton>)}</Rangee>
        <Rangee titre="Protection">{Object.entries(MONTAGES).map(([k, x]) => <Bouton key={k} actif={montage === k} onClick={() => changer(setMontage)(k)}>{x.nom}</Bouton>)}</Rangee>
        <Reglage nom="Masse d’eau" valeur={meau} affiche={`${meau}\u00a0g`} min={100} max={300} pas={50} onChange={changer(setMeau)}/>
        <Rangee><Bouton actif={f.allume} onClick={f.allumer} disabled={f.allume || !!dernier}>Allumer</Bouton><Bouton onClick={relever} disabled={!!dernier || f.mb === 0}>Éteindre et relever</Bouton><Bouton onClick={() => { f.reset(); setDernier(null); }}>Nouvel essai</Bouton></Rangee>
        {!dernier && <div style={{ ...lbl, color: KIT.txt2 }}>Départ : m₁ = {fixe(c.m0, 2)}{NB}g et θ₁ = {fixe(THETA0, 1)}{NB}°C. L’horloge va 10 fois plus vite.</div>}
        {dernier && <Grille><Puce nom="masse brûlée">{fixe(dernier.dm, 2)}{NB}g</Puce><Puce nom="écart de température">{fixe(dernier.dt, 1)}{NB}°C</Puce><Puce nom="PC mesuré (kJ·kg⁻¹)" couleur={ORANGE}>{nbf(Math.round(dernier.pc / 100) * 100, 0)}</Puce><Puce nom="table (kJ·kg⁻¹)" couleur={BLEU}>{nbf(c.pc, 0)}</Puce></Grille>}
        {essais.length > 0 && <div style={lbl}><strong>Mes essais</strong> (kJ·kg⁻¹)
          <ul style={{ margin: '4px 0', paddingLeft: 18 }}>{essais.map((e, i) => <li key={i}>{COMBUSTIBLES[e.comb].nom}, {MONTAGES[e.montage].nom} : <strong>{nbf(Math.round(e.pc / 100) * 100, 0)}</strong></li>)}</ul>
          {memes.length > 1 && <div style={{ color: VERT, fontWeight: 700 }}>Moyenne pour ce réglage ({memes.length} essais) : {nbf(Math.round(M.moyenne(memes.map(e => e.pc)) / 100) * 100, 0)}</div>}</div>}
      </div>
    </div>);

  const DEFIS = [
    { g: 'masse', nom: 'Masse brûlée', unite: 'g', rate: 'Faites la différence des deux pesées.', aide: <>m = m₁ − m₂</>,
      enonce: d => <>La lampe pèse <strong>{fixe(d.m1, 2)}{NB}g</strong> avant et <strong>{fixe(d.m2, 2)}{NB}g</strong> après. Quelle masse a brûlé, en g ?</>,
      corrige: d => <>m = {fixe(d.m1, 2)} − {fixe(d.m2, 2)} = {fixe(d.vrai, 2)} g</>, scene: (d, gagne, etroit) => <SceneMontage masse={d.m2} cacheTemp etroit={etroit}/> },
    { g: 'chaleur', nom: 'Énergie', unite: 'J', rate: 'Masse d’eau, fois c, fois l’écart de température.', aide: F_Q,
      enonce: d => <>De l’eau (<strong>{nbf(d.meau, 3)}{NB}kg</strong>, c = 4{NB}180{NB}J·kg⁻¹·°C⁻¹) s’échauffe de <strong>{d.dt}{NB}°C</strong>. Quelle énergie a-t-elle reçue, en J ?</>,
      corrige: d => <>Q = {nbf(d.meau, 3)} × 4 180 × {d.dt} = {nbf(d.vrai, 0)} J</>, scene: (d, gagne, etroit) => <SceneMontage meau={d.meau} allume cacheMasse temp={THETA0 + d.dt} etroit={etroit}/> },
    { g: 'pc', nom: 'PC', unite: 'kJ·kg⁻¹', rate: 'Divisez l’énergie en kJ par la masse en kg.', aide: F_PC,
      enonce: d => <>En brûlant <strong>{nbf(d.mb)}{NB}g</strong> de combustible, on a chauffé l’eau avec <strong>{d.q}{NB}kJ</strong>. Quel pouvoir calorifique mesure-t-on, en kJ·kg⁻¹ ?</>,
      corrige: d => <>PC = {d.q} kJ divisé par {nbf(d.mb / 1000, 5)} kg = {nbf(d.vrai, 0)} kJ·kg⁻¹</>, scene: (d, gagne, etroit) => <SceneMontage allume cacheMasse cacheTemp etroit={etroit}/> },
    { g: 'besoin', nom: 'Masse nécessaire', unite: 'g', rate: 'Divisez l’énergie par le pouvoir calorifique.', aide: <>m = Q divisée par PC</>,
      enonce: d => <>Il faut <strong>{d.q}{NB}kJ</strong>. Sans pertes, combien de grammes d’un combustible de PC = <strong>{nbf(d.pc, 0)}{NB}kJ·kg⁻¹</strong> faut-il brûler ?</>,
      corrige: d => <>m = {d.q} divisé par {nbf(d.pc, 0)} = {nbf(d.vrai / 1000, 5)} kg = {nbf(d.vrai)} g</>, scene: (d, gagne, etroit) => <SceneMontage comb="butane" allume cacheMasse cacheTemp etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : le pouvoir calorifique d’un combustible" accroche="Combien d’énergie donne un gramme d’alcool ? Mesurez-le avec une balance, un thermomètre et une flamme."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Valeurs de référence</strong> (pouvoirs calorifiques inférieurs, usuelles) : éthanol 26 800, paraffine 45 000, butane 45 700 kJ·kg⁻¹.</li><li><strong>Pertes</strong> : la part d’énergie reçue par l’eau (40 à 65 %) est un ordre de grandeur choisi pour la simulation.</li><li><strong>Récipient</strong> : sa propre énergie est comptée dans les pertes. L’horloge de la combustion est accélérée.</li></>}
    essayer={['Le paravent et le couvercle changent-ils beaucoup la mesure ?', 'Refaites trois essais identiques : trouvez-vous exactement la même valeur ?', 'Quel combustible faut-il brûler en moins grande quantité ?']}
    retenir={<>{F_Q}{F_PC}</>}/>;
}
