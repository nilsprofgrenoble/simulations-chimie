import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces } from "./Sti1ForcesScenes";
import * as M from "./sti2EtatModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneMolecules, SceneDiagramme, SceneChauffe, SceneCalorimetre, CarteLiaisons, CarteDiagramme, CarteBilan } from "./Sti2EtatScenes";

// ====================================================
// SIM 501 — « Changer d’état » (terminale STI2D, « Propriétés des matériaux et organisation de la matière »).
//  Capacités et modèle : en-tête de sti2EtatModele.js.
//  Notations : Q (énergie reçue, J), m (masse, kg), c (capacité thermique massique), L (énergie massique de changement d’état, J/kg), ΔT (écart de température, °C).
// ====================================================
const { NB, nbf, C_EAU, L_FUS, L_VAP } = M;
const SIM_ID = 501, CLE = 'sti2-etat-p1';
declarerDefis(SIM_ID, [['etat', 'État sur le diagramme'], ['sensible', 'Chauffer'], ['changement', 'Changer d’état'], ['total', 'Deux étapes']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_S = <Formule><mi>Q</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>c</mi><mo>×</mo><mi>ΔT</mi></Formule>;
const F_L = <Formule><mi>Q</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>L</mi></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.se-ps) { max-height: 46vh; } [data-scene-haut] .se-ps svg { max-height: 40vh; } }';

export function SimulationEtatSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviS, noterS] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bouton = (k, actif, f, n) => <button key={k} type="button" onClick={f} aria-pressed={actif} style={stylePetitBouton(actif, BLEU)}>{n}</button>;
  const rangee = x => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{x}</div>;
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const curseur = (nom, v, min, max, step, set, unite) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {nbf(v, 3)}{NB}{unite}<input type="range" min={min} max={max} step={step} value={v} onChange={ev => set(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [et, setEt] = useState('solide'), [vus, setVus] = useState(false), [pt, setPt] = useState([20, 1]), [bouge, setBouge] = useState(false), [verse, setVerse] = useState(false);
  const boutonsEtat = () => rangee([['solide', 'Glace'], ['liquide', 'Eau liquide'], ['gaz', 'Vapeur']].map(([k, n]) => bouton(k, et === k, () => { setEt(k); if (k !== 'solide') setVus(true); }, n)));
  const ETAPES = [
    { id: 'glace', titre: 'La même eau, trois états',
      texte: <>Une casserole de glace est posée sur le feu. Les mêmes molécules changent d’organisation.{boutonsEtat()}</>,
      tache: { type: 'action', ok: vus, consigne: vus ? 'Les molécules restent des molécules d’eau : seuls les liens changent.' : 'Chauffez : choisissez un autre état que la glace.' } },
    { id: 'fondre', titre: 'La glace fond',
      texte: <>En pointillés, les <strong>liaisons hydrogène</strong> : des liens faibles entre molécules voisines.{boutonsEtat()}</>,
      tache: { type: 'qcm', q: 'Quand la glace fond :', ordreFixe: true, bonne: 1, options: ['les molécules d’eau se cassent', 'des liaisons hydrogène se rompent', 'des liaisons hydrogène se forment'],
        expl: 'La molécule H₂O reste entière ; ce sont des liens entre molécules qui se rompent. Il faut fournir de l’énergie.', indice: 'Comptez les pointillés dans la glace puis dans l’eau.' } },
    { id: 'vapeur', titre: 'L’eau se vaporise',
      retenirTitre: 'Liaisons hydrogène', retenir: <CarteLiaisons/>,
      texte: <>Comparez l’eau liquide et la vapeur.{boutonsEtat()}</>,
      tache: { type: 'qcm', q: 'Dans la vapeur, il reste :', ordreFixe: true, bonne: 2, options: ['plus de liaisons hydrogène', 'autant de liaisons hydrogène', 'presque aucune liaison hydrogène'],
        expl: 'Les molécules sont séparées : vaporiser rompt les liens restants.', indice: 'Regardez la vue « Vapeur ».' } },
    { id: 'diagramme', titre: 'Le diagramme d’état',
      texte: <>Ce diagramme donne l’état de l’eau selon la température et la pression. Déplacez le point.
        {rangee([[[20, 1], '20 °C, 1 bar'], [[-20, 1], '−20 °C, 1 bar'], [[150, 1], '150 °C, 1 bar']].map(([v, n]) => bouton(n, pt[0] === v[0] && pt[1] === v[1], () => { setPt(v); setBouge(true); }, n)))}</>,
      tache: { type: 'action', ok: bouge, consigne: bouge ? 'La zone où se trouve le point donne l’état.' : 'Choisissez un point du diagramme.' } },
    { id: 'vide', titre: 'À basse pression',
      texte: <>On pompe l’air d’une enceinte : l’eau y est à <strong>20{NB}°C</strong> sous <strong>0,01{NB}bar</strong>.</>,
      tache: { type: 'qcm', q: 'Dans quel état finit cette eau ?', ordreFixe: true, bonne: 0, options: ['gaz', 'liquide', 'solide'],
        expl: 'Le point est dans la zone du gaz : l’eau bout sans être chauffée.', indice: 'Placez-vous à 20 °C et descendez jusqu’à 0,01 bar.' } },
    { id: 'cocotte', titre: 'La cocotte-minute',
      retenirTitre: 'Diagramme d’état', retenir: <CarteDiagramme/>,
      texte: <>Dans une cocotte-minute fermée, l’eau est à <strong>110{NB}°C</strong> sous <strong>2{NB}bar</strong>.</>,
      tache: { type: 'qcm', q: 'Cette eau est :', ordreFixe: true, bonne: 1, options: ['à l’état de gaz', 'encore liquide', 'à l’état solide'],
        expl: 'Sous 2 bar, l’eau bout vers 120 °C : à 110 °C elle est encore liquide, et les aliments cuisent plus vite.', indice: 'Le point est-il au-dessus ou au-dessous de la courbe ?' } },
    { id: 'chauffer', titre: 'Réchauffer la glace',
      texte: <>On part de <strong>0,20{NB}kg</strong> de glace à <strong>−20{NB}°C</strong>. Capacité thermique massique de la glace : <strong>c = 2 100{NB}J·kg⁻¹·°C⁻¹</strong>.{F_S}</>,
      tache: { type: 'num', q: 'Énergie pour l’amener à 0 °C', unite: 'J', vrai: 8400, tol: 0.02, affiche: v => nbf(v, 0), aide: 'L’écart de température vaut 20 °C.',
        calcul: () => ['Q = m × c × ΔT', 'Q = 0,20 × 2 100 × 20 = 8 400 J'], pieges: [[420, 'N’oubliez pas l’écart de 20 °C.'], [8400000, 'La masse est en kilogrammes : 0,20 kg.']],
        expl: 'Pendant ce temps, la température monte.', indice: '0,20 × 2 100 × 20.' } },
    { id: 'fusion', titre: 'Faire fondre la glace',
      texte: <>À 0{NB}°C, la température ne monte plus tant qu’il reste de la glace. Énergie massique de fusion : <strong>L = 334 000{NB}J·kg⁻¹</strong>.{F_L}</>,
      tache: { type: 'num', q: 'Énergie pour faire fondre les 0,20 kg', unite: 'J', vrai: 66800, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Multipliez la masse par L.',
        calcul: () => ['Q = m × L', 'Q = 0,20 × 334 000 = 66 800 J'], pieges: [[1670000, 'On multiplie, on ne divise pas.'], [1336000, 'Pas d’écart de température ici : Q = m × L.']],
        expl: 'Huit fois plus que pour la réchauffer de 20 °C.', indice: '0,20 × 334 000.' } },
    { id: 'bouillir', titre: 'Et pour tout vaporiser ?',
      retenirTitre: 'Bilan d’énergie', retenir: <CarteBilan/>,
      texte: <>Chauffer cette eau de 0 à 100{NB}°C demande <strong>83 600{NB}J</strong>. Énergie massique de vaporisation : <strong>2 260 000{NB}J·kg⁻¹</strong>.</>,
      tache: { type: 'qcm', q: 'Vaporiser ensuite les 0,20 kg demande :', ordreFixe: true, bonne: 2, options: ['moins que ces 83 600 J', 'autant que ces 83 600 J', 'plus de cinq fois autant'],
        expl: '0,20 × 2 260 000 = 452 000 J : presque toutes les liaisons hydrogène sont rompues.', indice: 'Calculez m × L.' } },
    { id: 'verser', titre: 'L’expérience du calorimètre',
      texte: <>Pour mesurer L soi-même : on verse <strong>40{NB}g</strong> de glaçons à 0{NB}°C dans <strong>200{NB}g</strong> d’eau à <strong>40{NB}°C</strong>, dans un récipient isolé.
        {rangee([bouton('v', verse, () => setVerse(true), 'Verser les glaçons')])}</>,
      tache: { type: 'action', ok: verse, consigne: verse ? 'Tous les glaçons ont fondu et le thermomètre indique 20 °C.' : 'Versez les glaçons et lisez la température.' } },
    { id: 'cede', titre: 'Ce que l’eau a donné',
      texte: <>L’eau (0,200{NB}kg) est passée de 40 à 20{NB}°C. Pour l’eau liquide, <strong>c = 4 180{NB}J·kg⁻¹·°C⁻¹</strong>.</>,
      tache: { type: 'num', q: 'Énergie cédée par l’eau', unite: 'J', vrai: 16720, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Écart de température : 20 °C.',
        calcul: () => ['Q = m × c × ΔT', 'Q = 0,200 × 4 180 × 20 = 16 720 J'], pieges: [[33440, 'L’écart vaut 20 °C, pas 40 °C.'], [836, 'N’oubliez pas l’écart de température.']],
        expl: 'Cette énergie a été reçue par les glaçons.', indice: '0,200 × 4 180 × 20.' } },
    { id: 'mesure', titre: 'En déduire L',
      texte: <>Les glaçons (0,040{NB}kg) ont fondu, puis leur eau est montée de 0 à 20{NB}°C, ce qui a demandé <strong>3 344{NB}J</strong>. Sur les <strong>16 720{NB}J</strong> reçus, le reste a servi à la fusion.</>,
      tache: { type: 'num', q: 'Énergie massique de fusion mesurée', unite: 'J·kg⁻¹', vrai: 334400, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Retirez 3 344 J, puis divisez par la masse de glace.',
        calcul: () => ['Q fusion = 16 720 − 3 344 = 13 376 J', 'L = frac(13 376 J|0,040 kg) = 334 400 J·kg⁻¹'], pieges: [[418000, 'Retirez d’abord les 3 344 J.'], [13376, 'Divisez encore par la masse de glace.']],
        expl: 'On retrouve la valeur des tables, environ 334 000 J·kg⁻¹.', indice: '(16 720 − 3 344) divisé par 0,040.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>fondre ou vaporiser rompt des liaisons hydrogène{NB};</li><li>le diagramme (T{NB};{NB}p) donne l’état{NB};</li><li>m × c × ΔT quand la température change, m × L quand l’état change.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : chauffez la glace jusqu’à la vapeur.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="se-ps"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'glace') return boite(<SceneMolecules etat={et} cacheLiaisons etroit={etroit}/>);
    if (idE === 'fondre' || idE === 'vapeur') return boite(<SceneMolecules etat={et} etroit={etroit}/>);
    if (idE === 'diagramme') return boite(<SceneDiagramme t={pt[0]} p={pt[1]} etroit={etroit}/>);
    if (idE === 'vide') return boite(<SceneDiagramme t={20} p={reussi ? 0.01 : 1} cacheEtat={!reussi} etroit={etroit}/>);
    if (idE === 'cocotte') return boite(<SceneDiagramme t={110} p={2} cacheEtat={!reussi} etroit={etroit}/>);
    if (idE === 'chauffer') return boite(<SceneChauffe E={reussi ? 8400 : 0} etroit={etroit}/>);
    if (idE === 'fusion') return boite(<SceneChauffe E={reussi ? 75200 : 8400} etroit={etroit}/>);
    if (idE === 'bouillir') return boite(<SceneChauffe E={reussi ? 610800 : 158800} etroit={etroit}/>);
    if (idE === 'verser' || idE === 'cede' || idE === 'mesure') return boite(<SceneCalorimetre verse={verse || idE !== 'verser'} etroit={etroit}/>);
    return boite(<SceneChauffe E={M.total(0.2)} etroit={etroit}/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('chauffer'), [part, setPart] = useState(0), [tx, setTx] = useState(20), [lp, setLp] = useState(0), [te, setTe] = useState(40), [mg, setMg] = useState(40);
  const E = part / 1000 * M.total(0.2), s = M.chauffe(0.2, E), px = Math.pow(10, lp), cal = M.calorimetre(0.2, te, mg / 1000);
  const etatScene = s.phase === 'La glace fond' ? (s.part < 0.5 ? 'solide' : 'liquide') : s.phase === 'L’eau bout' ? (s.part < 0.5 ? 'liquide' : 'gaz') : s.etat;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['chauffer', 'Chauffer la glace'], ['diagramme', 'Le diagramme'], ['calorimetre', 'Le calorimètre']]} onChange={setVue}/></div>
      {vue === 'chauffer' && <div className="se-ex">
        <div className="se-col"><div><SceneChauffe E={E} etroit={etroit}/></div><div><SceneMolecules etat={etatScene}/></div></div>
        <div className="se-col">{curseur('Chauffage', Math.round(part / 10), 0, 100, 1, v => setPart(v * 10), '%')}
          {grille([puce('énergie reçue', `${nbf(E / 1000, 0)}${NB}kJ`, ORANGE), puce('température', `${nbf(s.t, 0)}${NB}°C`, BLEU)])}
          <div style={{ ...lbl, color: KIT.txt2 }}>0,20{NB}kg de glace, sous 1 bar. Sur un palier, la molécule dessinée montre l’état le plus présent.</div></div>
      </div>}
      {vue === 'diagramme' && <div className="se-ex">
        <div className="se-col"><div><SceneDiagramme t={tx} p={px} onPoint={(t, l) => { setTx(t); setLp(Math.round(l * 10) / 10); }} etroit={etroit}/></div></div>
        <div className="se-col">{curseur('Température', tx, -40, 200, 1, setTx, '°C')}
          <label style={{ ...lbl, fontWeight: 700 }}>Pression : {nbf(px, 4)}{NB}bar<input type="range" min={-4} max={2} step={0.1} value={lp} onChange={ev => setLp(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>
          {grille([puce('état', M.etat(tx, px), ORANGE), puce('molécules', M.etat(tx, px) === 'gaz' ? 'séparées' : 'liées', BLEU)])}
          <div><SceneMolecules etat={M.etat(tx, px)}/></div></div>
      </div>}
      {vue === 'calorimetre' && <div className="se-ex">
        <div className="se-col"><div><SceneCalorimetre te={te} mg={mg / 1000} verse={verse} etroit={etroit}/></div></div>
        <div className="se-col">{curseur('Eau au départ', te, 10, 80, 1, v => { setTe(v); setVerse(false); }, '°C')}{curseur('Glaçons', mg, 10, 200, 10, v => { setMg(v); setVerse(false); }, 'g')}
          {rangee([bouton('v', verse, () => setVerse(true), 'Verser'), bouton('r', false, () => setVerse(false), 'Retirer')])}
          {verse && grille([puce('température finale', `${nbf(cal.t)}${NB}°C`, BLEU), puce('glace fondue', `${nbf(cal.fondue * 1000, 0)}${NB}g`, ORANGE)])}</div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('etat');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const ONGLETS = [['etat', 'Diagramme'], ['sensible', 'Chauffer'], ['changement', 'Changer d’état'], ['total', 'Deux étapes']];
  const NOTER = { etat: noterE, sensible: noterS, changement: noterC, total: noterT };
  const SUIVIS = { etat: suiviE, sensible: suiviS, changement: suiviC, total: suiviT };
  const RATE = { etat: 'Placez le point et regardez la zone.', sensible: 'La température change : m × c × ΔT.', changement: 'L’état change : m × L.', total: 'Ajoutez la fusion puis le réchauffement.' };
  const AIDE = { etat: <>la zone du diagramme où tombe le point donne l’état</>, sensible: F_S, changement: F_L, total: <>Q = m × L + m × c × ΔT</> };
  const ENONCE = !d ? {} : {
    etat: <>Dans quel état est l’eau à <strong>{nbf(d.t || 0, 0)}{NB}°C</strong> sous <strong>{nbf(d.p || 0, 5)}{NB}bar</strong> ?</>,
    sensible: <>On chauffe <strong>{nbf(d.m || 0, 2)}{NB}kg</strong> d’eau liquide de <strong>{d.dt}{NB}°C</strong> (c = 4{NB}180{NB}J·kg⁻¹·°C⁻¹). Quelle énergie, en J ?</>,
    changement: <>Quelle énergie, en J, pour la <strong>{d.sens}</strong> de <strong>{nbf(d.m || 0, 2)}{NB}kg</strong> {d.sens === 'fusion' ? 'de glace' : 'd’eau'} (L = {nbf(d.sens === 'fusion' ? L_FUS : L_VAP, 0)}{NB}J·kg⁻¹) ?</>,
    total: <>On fait fondre <strong>{nbf(d.m || 0, 2)}{NB}kg</strong> de glace à 0{NB}°C, puis on chauffe l’eau jusqu’à <strong>{d.t}{NB}°C</strong>. L = 334{NB}000{NB}J·kg⁻¹, c = 4{NB}180{NB}J·kg⁻¹·°C⁻¹. Quelle énergie totale, en J ?</>,
  };
  const CORRIGE = !d ? {} : {
    etat: <>Le point est dans la zone : {d.vrai}.</>, sensible: <>Q = {nbf(d.m || 0, 2)} × 4 180 × {d.dt} = {nbf(d.vrai, 0)} J</>,
    changement: <>Q = {nbf(d.m || 0, 2)} × {nbf(d.sens === 'fusion' ? L_FUS : L_VAP, 0)} = {nbf(d.vrai, 0)} J</>,
    total: <>Q = {nbf(d.m || 0, 2)} × 334 000 + {nbf(d.m || 0, 2)} × 4 180 × {d.t} = {nbf(d.vrai, 0)} J</>,
  };
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'etat') return <SceneDiagramme t={d.t} p={d.p} cacheEtat={!gagne} etroit={etroit}/>;
    if (d.genre === 'sensible') return <SceneMolecules etat="liquide" etroit={etroit}/>;
    if (d.genre === 'changement') return <SceneMolecules etat={d.sens === 'fusion' ? 'solide' : 'liquide'} etroit={etroit}/>;
    return <SceneMolecules etat="solide" etroit={etroit}/>;
  };

  const verifier = rep => {
    if (d.genre === 'etat') { const ok = rep === d.vrai; setDefi(o => ({ ...o, n: rep, verifie: true, ok, msg: ok ? 'Juste.' : RATE.etat })); noterE(ok); return; }
    const x = lireNombre(defi.n);
    const ok = Number.isFinite(x) && x > 0 && Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !Number.isFinite(x) || x <= 0 ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : RATE[d.genre] }));
    if (Number.isFinite(x) && x > 0) NOTER[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {ONGLETS.map(([g, n]) => bouton(g, typeDefi === g, () => choisirDefi(g), n))}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    <div style={lbl}>{ENONCE[d.genre]}</div>
    {d.genre === 'etat'
      ? rangee(['solide', 'liquide', 'gaz'].map(k => bouton(k, defi.n === k, () => verifier(k), k)))
      : <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>J</span></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{AIDE[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {d.genre !== 'etat' && <button type="button" onClick={() => verifier()} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}><div>{CORRIGE[d.genre]}</div></VoirCorrection>
  </div>);
  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Eau pure</strong> ; diagramme tracé à partir de quelques valeurs de référence, échelle des pressions en puissances de 10.</li>
      <li><strong>Valeurs</strong> : c = 2 100 (glace), 4 180 (eau), 2 000 (vapeur) J·kg⁻¹·°C⁻¹ ; L = 334 000 (fusion) et 2 260 000 (vaporisation) J·kg⁻¹.</li>
      <li><strong>Calorimètre</strong> : supposé parfaitement isolé, sa propre capacité thermique est négligée. Dans la réalité, la mesure de L est moins précise.</li>
      <li><strong>Molécules</strong> : dessin simplifié, en deux dimensions.</li>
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
        .se-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .se-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .se-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .se-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .se-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .se-ex > *, .se-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Changer d’état : liaisons, diagramme et énergie</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi l’eau bout-elle plus chaud dans une cocotte-minute, et pourquoi la glace refroidit-elle si bien ?</div>
      {!enExplore && <div className="se-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={SUIVIS[d.genre]}/></div> : <div/>}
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
            <li>Quel palier de la courbe de chauffage est le plus long ? Pourquoi ?</li>
            <li>À quelle pression l’eau bout-elle à 60 °C ?</li>
            <li>Combien de glaçons faut-il pour qu’il en reste dans le calorimètre ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_S}{F_L}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
