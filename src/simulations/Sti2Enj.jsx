import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2EnjModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneFlux } from "./Sti1EnjScenes";
import { SceneCourbe, SceneEnergie, SceneReleve, SceneReversible, CarteAire, CarteMoyenne, CarteInstant, CarteRendementRev } from "./Sti2EnjScenes";

// ====================================================
// SIM 496 — « Puissance et énergie : de la courbe à l'autonomie » (terminale STI2D, « L'énergie et ses enjeux »).
//  Capacités et modèle : en-tête de sti2EnjModele.js. Fil : un trajet à vélo électrique (puissance au cours du temps),
//  l'aire sous la courbe, l'autonomie, la puissance instantanée (pente de E), le rendement et la réversibilité.
//  Notations : P (puissance, W), E (énergie, Wh), t et Δt (durée, min ou h), η (rendement, en %).
// ====================================================
const { NB, nbf, PROFILS, DUREE } = M;
const SIM_ID = 496, CLE = 'sti2-enj-p1';
declarerDefis(SIM_ID, [['aire', 'Aire sous la courbe'], ['autonomie', 'Autonomie'], ['pente', 'Puissance à partir de l’énergie'], ['rendement', 'Rendement']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>P</mi><mo>×</mo><mi>Δt</mi></Formule>;
const F_PM = <Formule><mi>P</mi><mo>=</mo><mfrac><mi>ΔE</mi><mi>Δt</mi></mfrac></Formule>;
const F_DT = <Formule><mi>Δt</mi><mo>=</mo><mfrac><mi>E</mi><mi>P</mi></mfrac></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><mtext>P utile</mtext><mtext>P absorbée</mtext></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-pe) { max-height: 46vh; } [data-scene-haut] .sp-pe svg { max-height: 40vh; } }';
const TABLE = <table style={{ borderCollapse: 'collapse', margin: '8px 0', fontSize: 15 }}><tbody>
  <tr><th style={{ border: `1px solid ${KIT.bord}`, padding: '3px 10px' }}>t (s)</th>{[0, 2, 4].map(v => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '3px 10px', textAlign: 'center' }}>{v}</td>)}</tr>
  <tr><th style={{ border: `1px solid ${KIT.bord}`, padding: '3px 10px' }}>E (J)</th>{[0, 100, 500].map(v => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '3px 10px', textAlign: 'center' }}>{v}</td>)}</tr></tbody></table>;

export function SimulationPuissanceSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviU, noterU] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [tG, setTG] = useState(5), [vus, setVus] = useState([]);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const palier = v => (v < 20 ? 0 : v < 30 ? 1 : v < 40 ? 2 : 3);
  const pointer = v => { setTG(v); setVus(l => (l.includes(palier(v)) ? l : [...l, palier(v)])); };
  const ETAPES = [
    { id: 'lire', titre: 'Un trajet à vélo électrique',
      texte: <>La courbe donne la <strong>puissance</strong> P demandée à la batterie au cours du temps. Faites glisser le doigt sur la courbe et observez.</>,
      tache: { type: 'action', ok: vus.length >= 3, consigne: vus.length >= 3 ? 'La puissance change : plat, montée, descente, plat.' : `Portions du trajet explorées : ${vus.length} sur 3 au moins.` } },
    { id: 'aire', titre: 'Que représente la surface ?',
      texte: <>Pendant les vingt premières minutes, la puissance est constante : E = P × Δt.</>,
      tache: { type: 'qcm', q: 'Sur ce graphique, l’énergie correspond :', ordreFixe: true, bonne: 1,
        options: ['à la hauteur maximale de la courbe', 'à la surface sous la courbe', 'à la pente de la courbe'],
        expl: 'P en hauteur, Δt en largeur : leur produit est l’aire du rectangle. C’est l’énergie.', indice: 'P × Δt : une hauteur multipliée par une largeur.' } },
    { id: 'rectangle', titre: 'Calculer une aire',
      retenirTitre: 'L’énergie est une aire', retenir: <CarteAire/>,
      texte: <>De 0 à 20{NB}min, la puissance vaut <strong>150{NB}W</strong>.{F_E}</>,
      tache: { type: 'num', q: 'Énergie consommée entre 0 et 20 min', unite: 'Wh', vrai: 50, tol: 0.02, affiche: v => nbf(v), aide: 'Passez la durée en heures.',
        calcul: () => ['E = P × Δt', 'E = 150 W × frac(20|60) h = 50 Wh'], pieges: [[3000, 'La durée est en minutes : divisez par 60 pour avoir des heures.'], [7.5, 'Vérifiez la conversion : 20 min, soit un tiers d’heure.']],
        expl: 'C’est l’aire du premier rectangle.', indice: '20 min = un tiers d’heure.' } },
    { id: 'total', titre: 'Plusieurs rectangles',
      texte: <>De 0 à 20{NB}min : <strong>150{NB}W</strong>. De 20 à 30{NB}min, dans la montée : <strong>300{NB}W</strong>.</>,
      tache: { type: 'num', q: 'Énergie consommée entre 0 et 30 min', unite: 'Wh', vrai: 100, tol: 0.02, affiche: v => nbf(v), aide: 'Ajoutez les deux aires.',
        calcul: () => ['E = 150 W × frac(20|60) h + 300 W × frac(10|60) h', 'E = 50 Wh + 50 Wh = 100 Wh'], pieges: [[50, 'Il manque un des deux rectangles.'], [150, 'La montée dure 10 min, pas 30.']],
        expl: 'On additionne les aires : c’est la méthode des rectangles.', indice: 'Deux rectangles à additionner.' } },
    { id: 'moyenne', titre: 'La puissance moyenne',
      texte: <>Sur les <strong>30 premières minutes</strong>, le vélo a consommé <strong>100{NB}Wh</strong>.{F_PM}</>,
      tache: { type: 'num', q: 'Puissance moyenne sur ces 30 min', unite: 'W', vrai: 200, tol: 0.02, affiche: v => nbf(v), aide: '30 min = 0,5 h.',
        calcul: () => ['P = frac(ΔE|Δt)', 'P = frac(100 Wh|0,5 h) = 200 W'], pieges: [[3000, 'Il faut diviser par la durée en heures.'], [225, 'La moyenne tient compte de la durée de chaque portion.']],
        expl: 'La puissance constante qui consommerait la même énergie est 200 W.', indice: 'Divisez l’énergie par la durée en heures.' } },
    { id: 'autonomie', titre: 'Jusqu’où va la batterie ?',
      texte: <>La batterie stocke <strong>400{NB}Wh</strong>. On suppose une puissance moyenne de <strong>200{NB}W</strong>.{F_DT}</>,
      tache: { type: 'num', q: 'Durée de fonctionnement Δt', unite: 'h', vrai: 2, tol: 0.02, affiche: v => nbf(v), aide: 'Divisez l’énergie par la puissance.',
        calcul: () => ['Δt = frac(E|P)', 'Δt = frac(400 Wh|200 W) = 2 h'], pieges: [[80000, 'Il faut diviser, pas multiplier.'], [0.5, 'L’énergie va en haut de la fraction.']],
        expl: 'C’est l’autonomie d’un système qui n’est pas relié au réseau.', indice: 'E divisée par P.' } },
    { id: 'instant', titre: 'À un instant précis',
      retenirTitre: 'Moyenne et autonomie', retenir: <CarteMoyenne/>,
      texte: <>Voici l’énergie E fournie par un moteur au cours du temps. La droite rouge relie deux points séparés de Δt.</>,
      tache: { type: 'qcm', q: 'Pour approcher la puissance à un instant précis, il faut prendre Δt :', ordreFixe: true, bonne: 2,
        options: ['de plus en plus grand', 'égal à une heure', 'de plus en plus petit'],
        expl: 'La puissance instantanée est la limite de la puissance moyenne quand Δt devient très petit.', indice: 'Un instant est très court.' } },
    { id: 'derivee', titre: 'La pente',
      texte: <>Quand Δt devient très petit, la droite rouge devient la <strong>tangente</strong> à la courbe.</>,
      tache: { type: 'qcm', q: 'La puissance instantanée est :', ordreFixe: true, bonne: 0,
        options: ['la pente de la tangente à E(t)', 'l’aire sous la courbe E(t)', 'la valeur de E lue à cet instant'],
        expl: 'On dit que la puissance est la dérivée de l’énergie par rapport au temps : P = dE/dt.', indice: 'La puissance moyenne était la pente de la droite.' } },
    { id: 'tableau', titre: 'Avec un tableau de mesures',
      retenirTitre: 'Puissance instantanée', retenir: <CarteInstant/>,
      texte: <>Un capteur relève l’énergie reçue par un appareil, comme dans un tableur.{TABLE}</>,
      tache: { type: 'num', q: 'Puissance entre t = 2 s et t = 4 s', unite: 'W', vrai: 200, tol: 0.02, affiche: v => nbf(v), aide: 'Variation d’énergie divisée par variation de temps.',
        calcul: () => ['P = frac(500 J − 100 J|4 s − 2 s)', 'P = frac(400 J|2 s) = 200 W'], pieges: [[125, 'Prenez l’écart entre les deux mesures, pas la dernière valeur.'], [400, 'Il faut diviser par la durée.']],
        expl: 'Un tableur répète ce calcul à chaque ligne.', indice: 'ΔE divisée par Δt.' } },
    { id: 'rendement', titre: 'Ce que le moteur utilise vraiment',
      texte: <>Le moteur du vélo absorbe <strong>250{NB}W</strong> et fournit <strong>200{NB}W</strong> mécaniques.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement du moteur, en %', unite: '%', vrai: 80, tol: 0.02, affiche: v => nbf(v), aide: 'Utile divisée par absorbée.',
        calcul: () => ['η = frac(200 W|250 W) = 0,80', 'soit 80 %'], pieges: [[0.8, 'Écrivez le résultat en pourcentage.'], [125, 'La puissance utile va en haut.']],
        expl: 'Les 50 W restants chauffent le moteur.', indice: '0,80 s’écrit 80 %.' } },
    { id: 'reversible', titre: 'Dans la descente',
      texte: <>Dans la descente, P devient <strong>négative</strong> : la roue entraîne le moteur et la batterie se recharge.</>,
      tache: { type: 'qcm', q: 'Cette conversion est :', ordreFixe: true, bonne: 1,
        options: ['impossible à réaliser', 'réversible', 'non réversible'],
        expl: 'La même machine convertit dans les deux sens : moteur ou générateur. La batterie aussi, en se déchargeant ou en se chargeant.', indice: 'La machine peut fonctionner dans les deux sens.' } },
    { id: 'irreversible', titre: 'Et les autres appareils ?',
      retenirTitre: 'Rendement et réversibilité', retenir: <CarteRendementRev/>,
      texte: <>Toutes les conversions ne se font pas dans les deux sens.</>,
      tache: { type: 'qcm', q: 'Lequel de ces convertisseurs n’est pas réversible ?', ordreFixe: true, bonne: 2,
        options: ['une batterie rechargeable', 'une dynamo de vélo', 'un radiateur électrique'],
        expl: 'Chauffer un radiateur ne produit pas d’électricité : la conversion ne se fait que dans un sens.', indice: 'Lequel ne pourrait pas rendre de l’électricité ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>l’énergie est l’aire sous P(t){NB};</li><li>la puissance instantanée est la pente de E(t){NB};</li><li>l’autonomie vaut E divisée par P{NB};</li><li>le rendement est inférieur à 1, et certaines conversions sont réversibles.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : changez de courbe, déplacez le curseur, affinez les rectangles.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const dtAnim = 18 - 16 * Math.min(1, (t % 6) / 4.5);
  const sceneGuide = () => {
    const boite = x => <div className="sp-pe"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'lire') return boite(<SceneCourbe t={tG} aire={tG} onPick={pointer} valeur={`à ${tG} min : ${nbf(M.puissance('velo', Math.max(tG - 1e-6, 1e-6)), 0)} W`} etroit={etroit}/>);
    if (idE === 'aire') return boite(<SceneCourbe aire={20} etroit={etroit}/>);
    if (idE === 'rectangle') return boite(<SceneCourbe aire={20} valeur={reussi ? '50 Wh' : 'E = ?'} etroit={etroit}/>);
    if (idE === 'total') return boite(<SceneCourbe aire={30} valeur={reussi ? '100 Wh' : 'E = ?'} etroit={etroit}/>);
    if (idE === 'moyenne' || idE === 'autonomie') return boite(<SceneCourbe aire={30} etroit={etroit}/>);
    if (idE === 'instant') return boite(<SceneEnergie t={15} dt={reussi ? 1 : Math.round(dtAnim)} etroit={etroit}/>);
    if (idE === 'derivee') return boite(<SceneEnergie t={25} dt={1} chiffres={false} etroit={etroit}/>);
    if (idE === 'tableau') return boite(<SceneReleve etroit={etroit}/>);
    if (idE === 'rendement') return boite(<SceneFlux k="moteur" eta={0.8} Pin={250} chiffres={reussi} pertes={reussi} t={t} etroit={etroit}/>);
    if (idE === 'reversible') return boite(<SceneReversible sens={-1} t={t} etroit={etroit}/>);
    if (idE === 'irreversible') return boite(<SceneReversible sens={(t % 6) < 3 ? 1 : -1} t={t} etroit={etroit}/>);
    return <SceneCourbe aire={DUREE} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('aire'), [k, setK] = useState('velo'), [tx, setTx] = useState(25), [dt, setDt] = useState(10), [pas, setPas] = useState(10), [sens, setSens] = useState(1);
  const tAnim = useHorloge(enExplore, `ex${vue}${sens}`, 1.2);
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const choixProfil = <label style={{ ...lbl, fontWeight: 700 }}>Courbe<select value={k} onChange={ev => setK(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(PROFILS).map(([id, x]) => <option key={id} value={id}>{x.nom}</option>)}</select></label>;
  const curseur = (nom, v, min, max, step, set, unite) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {nbf(v)}{NB}{unite}<input type="range" min={min} max={max} step={step} value={v} onChange={ev => set(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>;
  const lignes = M.rectangles(k, pas), exact = M.energie(k, DUREE), approx = lignes[lignes.length - 1].cumul;
  const a = Math.min(tx, DUREE - dt);
  const td = { border: `1px solid ${KIT.bord}`, padding: '2px 8px', textAlign: 'right' };
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['aire', 'Aire'], ['pente', 'Pente'], ['tableur', 'Tableur'], ['sens', 'Sens']]} onChange={setVue}/></div>
      {vue === 'aire' && <div className="pe-ex">
        <div className="pe-col"><div><SceneCourbe k={k} t={tx} aire={tx} onPick={setTx} etroit={etroit}/></div></div>
        <div className="pe-col">{choixProfil}{curseur('Instant t', tx, 0, DUREE, 1, setTx, 'min')}
          {grille([puce('puissance à t', `${nbf(M.puissance(k, Math.max(tx - 1e-6, 1e-6)), 0)}${NB}W`, '#dc2626'), puce('énergie depuis 0', `${nbf(M.energie(k, tx), 1)}${NB}Wh`, ORANGE)])}
          <div style={lbl}>Surface orange : énergie dépensée. Surface violette : énergie récupérée.</div></div>
      </div>}
      {vue === 'pente' && <div className="pe-ex">
        <div className="pe-col"><div><SceneEnergie k={k} t={tx} dt={dt} onPick={setTx} etroit={etroit}/></div></div>
        <div className="pe-col">{choixProfil}{curseur('Instant t', a, 0, DUREE - dt, 1, setTx, 'min')}{curseur('Intervalle Δt', dt, 1, 20, 1, setDt, 'min')}
          {grille([puce('puissance moyenne', `${nbf(M.puissanceMoyenne(k, a, a + dt), 0)}${NB}W`, BLEU), puce('puissance à t', `${nbf(M.puissance(k, Math.max(a + 1e-6, 1e-6)), 0)}${NB}W`, '#dc2626')])}
          <div style={lbl}>Réduisez Δt : la puissance moyenne se rapproche de la puissance à l’instant t.</div></div>
      </div>}
      {vue === 'tableur' && <div className="pe-ex">
        <div className="pe-col"><div><SceneCourbe k={k} rect={pas} etroit={etroit}/></div></div>
        <div className="pe-col">{choixProfil}{curseur('Largeur d’un rectangle', pas, 1, 20, 1, setPas, 'min')}
          {grille([puce('somme des rectangles', `${nbf(approx, 1)}${NB}Wh`, ORANGE), puce('aire exacte', `${nbf(exact, 1)}${NB}Wh`, VERT)])}
          <div style={{ maxHeight: 220, overflow: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
            <thead><tr>{['t (min)', 'P (W)', 'P × Δt (Wh)', 'cumul (Wh)'].map(h => <th key={h} style={td}>{h}</th>)}</tr></thead>
            <tbody>{lignes.map(r => <tr key={r.t}><td style={td}>{r.t}</td><td style={td}>{nbf(r.P, 0)}</td><td style={td}>{nbf(r.dE, 1)}</td><td style={td}>{nbf(r.cumul, 1)}</td></tr>)}</tbody></table></div></div>
      </div>}
      {vue === 'sens' && <div className="pe-ex">
        <div className="pe-col"><div><SceneReversible sens={sens} t={tAnim} etroit={etroit}/></div></div>
        <div className="pe-col">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[[1, 'Sur le plat'], [-1, 'En descente']].map(([v, n]) => <button key={n} type="button" onClick={() => setSens(v)} aria-pressed={sens === v} style={stylePetitBouton(sens === v, BLEU)}>{n}</button>)}</div>
          <div style={lbl}>{sens > 0 ? 'La machine est un moteur : électrique vers mécanique.' : 'La même machine est un générateur : mécanique vers électrique. La conversion est réversible.'}</div></div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('aire');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const RATE = { aire: 'Calculez chaque rectangle avec la durée en heures, puis additionnez.', autonomie: 'Divisez l’énergie stockée par la puissance.', pente: 'Divisez la variation d’énergie par la durée.', rendement: 'Divisez la puissance utile par la puissance absorbée, puis écrivez en pourcentage.' };
  const verifier = () => {
    const x = lireNombre(defi.n);
    const ok = Number.isFinite(x) && x > 0 && Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !Number.isFinite(x) || x <= 0 ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : RATE[d.genre] }));
    if (Number.isFinite(x) && x > 0) ({ aire: noterA, autonomie: noterU, pente: noterP, rendement: noterR })[d.genre](ok);
  };
  const UNITE = { aire: 'Wh', autonomie: 'h', pente: 'W', rendement: '%' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['aire', 'Aire'], ['autonomie', 'Autonomie'], ['pente', 'Puissance'], ['rendement', 'Rendement']].map(([g, n]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{n}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'aire' && <div style={lbl}>Un appareil consomme <strong>{d.P1}{NB}W</strong> pendant <strong>{d.t1}{NB}min</strong>, puis <strong>{d.P2}{NB}W</strong> pendant <strong>{d.t2}{NB}min</strong>. Quelle énergie a-t-il consommée, en Wh ?</div>}
    {d.genre === 'autonomie' && <div style={lbl}>Une batterie de <strong>{d.Wh}{NB}Wh</strong> alimente un appareil de <strong>{d.P}{NB}W</strong>. Combien d’heures fonctionne-t-il ?</div>}
    {d.genre === 'pente' && <div style={lbl}>Un compteur indique <strong>{d.E1}{NB}J</strong>, puis <strong>{d.E2}{NB}J</strong> après <strong>{d.dt}{NB}s</strong>. Quelle est la puissance, en watts ?</div>}
    {d.genre === 'rendement' && <div style={lbl}>Un moteur absorbe <strong>{d.abs}{NB}W</strong> et fournit <strong>{d.utile}{NB}W</strong> utiles. Quel est son rendement, en % ?</div>}
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{UNITE[d.genre]}</span></label>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ aire: <>{F_E}60 min = 1 h.</>, autonomie: <>{F_DT}</>, pente: <>{F_PM}</>, rendement: <>{F_ETA}</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'aire' && <div>E = ({d.P1} × {d.t1} + {d.P2} × {d.t2}) divisé par 60 = {nbf(d.vrai)} Wh</div>}
      {d.genre === 'autonomie' && <div>Δt = {d.Wh} Wh divisés par {d.P} W = {nbf(d.vrai)} h</div>}
      {d.genre === 'pente' && <div>P = ({d.E2} − {d.E1}) J divisés par {d.dt} s = {nbf(d.vrai)} W</div>}
      {d.genre === 'rendement' && <div>η = {d.utile} W divisés par {d.abs} W = {nbf(d.vrai / 100)}, soit {nbf(d.vrai)}{NB}%</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'rendement') return <SceneFlux k="moteur" eta={d.utile / d.abs} Pin={d.abs} etroit={etroit}/>;
    if (d.genre === 'aire') { const fin = d.t1 + d.t2; return <SceneCourbe perso={{ nom: 'l’appareil du défi', min: 0, max: Math.max(d.P1, d.P2) + 60, pts: [[0, d.P1], [d.t1, d.P1], [d.t1, d.P2], [fin, d.P2]] }} etroit={etroit}/>; }
    if (d.genre === 'autonomie') return <SceneReversible sens={1} etroit={etroit}/>;
    return null;
  };
  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Courbes</strong> : simplifiées, avec des portions droites. Une mesure réelle est plus irrégulière.</li>
      <li><strong>Autonomie</strong> : on suppose une puissance moyenne constante et toute l’énergie de la batterie disponible.</li>
      <li><strong>Récupération</strong> : en réalité, seule une partie de l’énergie de la descente revient dans la batterie.</li>
      <li><strong>Rendement</strong> : 80 % est un ordre de grandeur pour un petit moteur électrique.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc_(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .pe-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pe-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .pe-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .pe-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .pe-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .pe-ex > *, .pe-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Puissance et énergie : de la courbe à l’autonomie</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment passer de la puissance à l’énergie, et prévoir une autonomie ?</div>
      {!enExplore && <div className="pe-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ aire: suiviA, autonomie: suiviU, pente: suiviP, rendement: suiviR }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc_('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Sur le vélo, à quel moment l’énergie consommée diminue-t-elle ?</li>
            <li>Avec quel Δt la puissance moyenne égale-t-elle la puissance à l’instant t ?</li>
            <li>Avec quelle largeur de rectangle la somme s’écarte-t-elle le plus de l’aire exacte ?</li>
            <li>Quelle courbe consomme le plus sur une heure ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_E}{F_PM}<ul style={ULS}><li>L’énergie est l’aire sous P(t).</li><li>La puissance est la dérivée de l’énergie.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
