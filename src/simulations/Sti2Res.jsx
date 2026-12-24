import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2ResModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneReseau, SceneTransfo, SceneLigne, CarteReseau, CarteTransfo, CarteTension, CarteFacteur } from "./Sti2ResScenes";

// ====================================================
// SIM 497 — « Du réseau à la prise : transformateur et pertes en ligne » (terminale STI2D, « Énergie électrique »).
//  Capacités et modèle : en-tête de sti2ResModele.js. Fil : un refuge de montagne alimenté depuis une petite centrale.
//  Notations : U (tension efficace, V), I (intensité efficace, A), P (puissance active, W), R (résistance des fils, Ω),
//  m (rapport de transformation, sans unité), η (rendement), k (facteur de puissance, sans unité).
// ====================================================
const { NB, nbf, ELEMENTS, TENSIONS, P_ENVOI, R_FILS } = M;
const SIM_ID = 497, CLE = 'sti2-res-p1';
declarerDefis(SIM_ID, [['intensite', 'Intensité dans la ligne'], ['pertes', 'Pertes en ligne'], ['rapport', 'Rapport de transformation'], ['rendement', 'Rendement d’un transformateur']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_M = <Formule><mi>m</mi><mo>=</mo><mfrac><msub><mi>U</mi><mn>2</mn></msub><msub><mi>U</mi><mn>1</mn></msub></mfrac></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>P</mi><mn>2</mn></msub><msub><mi>P</mi><mn>1</mn></msub></mfrac></Formule>;
const F_I = <Formule><mi>I</mi><mo>=</mo><mfrac><mi>P</mi><mrow><mi>U</mi><mo>×</mo><mi>k</mi></mrow></mfrac></Formule>;
const F_J = <Formule><msub><mi>P</mi><mtext>pertes</mtext></msub><mo>=</mo><mi>R</mi><mo>×</mo><msup><mi>I</mi><mn>2</mn></msup></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-re) { max-height: 46vh; } [data-scene-haut] .sp-re svg { max-height: 40vh; } }';

export function SimulationReseauSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviI, noterI] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [vus, setVus] = useState([]);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const toucher = k => setVus(l => (l.includes(k) ? l : [...l, k]));
  const tous = ELEMENTS.map(e => e[0]);
  const ETAPES = [
    { id: 'chemin', titre: 'De la centrale au refuge',
      texte: <>Une petite centrale alimente un refuge de montagne. Touchez les éléments du chemin de l’électricité.</>,
      tache: { type: 'action', ok: vus.length >= 5, consigne: vus.length >= 5 ? 'Produire, élever, transporter, abaisser, utiliser.' : `Éléments touchés : ${vus.length} sur 5.` } },
    { id: 'ordre', titre: 'Dans quel ordre ?',
      texte: <>La centrale produit une tension alternative. Ensuite vient la ligne, qui peut être très longue.</>,
      tache: { type: 'qcm', q: 'Juste après la centrale, la tension est :', ordreFixe: true, bonne: 0,
        options: ['élevée pour le transport', 'abaissée pour le logement', 'redressée en continu'],
        expl: 'On élève la tension avant de transporter, puis on l’abaisse près de l’utilisateur.', indice: 'La haute tension sert à transporter.' } },
    { id: 'reseau', titre: 'Le réseau français',
      texte: <>Le réseau comprend le transport à très haute tension, puis la distribution.</>,
      tache: { type: 'qcm', q: 'Quelle est la tension à la prise d’un logement en France ?', ordreFixe: true, bonne: 2,
        options: ['400 kV à 50 Hz', '12 V en continu', '230 V à 50 Hz'],
        expl: 'La basse tension à la prise vaut 230 V, à la fréquence de 50 Hz. Le transport se fait jusqu’à 400 kV.', indice: 'C’est la tension du secteur.' } },
    { id: 'roles', titre: 'À quoi sert un transformateur ?',
      retenirTitre: 'Le réseau', retenir: <CarteReseau/>,
      texte: <>Un <strong>transformateur</strong> a deux enroulements sur un noyau de fer. Aucun fil ne relie les deux côtés.</>,
      tache: { type: 'qcm', q: 'Lequel n’est PAS un rôle du transformateur ?', ordreFixe: true, bonne: 1,
        options: ['élever une tension', 'produire de l’énergie', 'isoler entre eux deux circuits'],
        expl: 'Il élève ou abaisse une tension et isole les circuits (isolation galvanique). Il ne crée pas d’énergie.', indice: 'Aucun convertisseur ne crée d’énergie.' } },
    { id: 'rapport', titre: 'Le rapport de transformation',
      texte: <>Sur un banc de mesure : <strong>U₁ = 230{NB}V</strong> à l’entrée et <strong>U₂ = 23{NB}V</strong> à la sortie.{F_M}</>,
      tache: { type: 'num', q: 'Rapport de transformation m', unite: '', vrai: 0.1, tol: 0.02, affiche: v => nbf(v), aide: 'La sortie divisée par l’entrée.',
        calcul: () => ['m = frac(U₂|U₁)', 'm = frac(23 V|230 V) = 0,10'], pieges: [[10, 'La tension de sortie va en haut.'], [207, 'On divise les tensions, on ne les soustrait pas.']],
        expl: 'm inférieur à 1 : le transformateur abaisse la tension.', indice: 'U₂ divisée par U₁.' } },
    { id: 'rendement', titre: 'Le rendement',
      texte: <>Le même banc mesure <strong>P₁ = 50{NB}W</strong> reçus et <strong>P₂ = 46{NB}W</strong> fournis.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement η, en %', unite: '%', vrai: 92, tol: 0.02, affiche: v => nbf(v), aide: 'Puissance fournie divisée par puissance reçue.',
        calcul: () => ['η = frac(46 W|50 W) = 0,92', 'soit 92 %'], pieges: [[0.92, 'Écrivez le résultat en pourcentage.'], [108.7, 'La puissance fournie va en haut.']],
        expl: 'Les 4 W perdus chauffent le transformateur.', indice: 'P₂ divisée par P₁.' } },
    { id: 'courant', titre: 'Le courant dans la ligne',
      retenirTitre: 'Le transformateur', retenir: <CarteTransfo/>,
      texte: <>On envoie <strong>P = 9{NB}200{NB}W</strong> au refuge sous <strong>U = 230{NB}V</strong>, avec un facteur de puissance k = 1.{F_I}</>,
      tache: { type: 'num', q: 'Intensité I dans la ligne', unite: 'A', vrai: 40, tol: 0.02, affiche: v => nbf(v), aide: 'P divisée par U × k.',
        calcul: () => ['I = frac(P|U × k)', 'I = frac(9 200 W|230 V × 1) = 40 A'], pieges: [[2116000, 'Il faut diviser P par U.'], [0.025, 'La puissance va en haut de la fraction.']],
        expl: 'La ligne doit transporter 40 A.', indice: '9 200 divisé par 230.' } },
    { id: 'pertes', titre: 'Les pertes dans les fils',
      texte: <>Les fils ont une résistance totale <strong>R = 0,50{NB}Ω</strong> et sont traversés par <strong>I = 40{NB}A</strong>.{F_J}</>,
      tache: { type: 'num', q: 'Puissance perdue dans les fils', unite: 'W', vrai: 800, tol: 0.02, affiche: v => nbf(v), aide: 'N’oubliez pas le carré.',
        calcul: () => ['P = R × I²', 'P = 0,50 × 40² = 800 W'], pieges: [[20, 'L’intensité est au carré.'], [400, 'Vérifiez le carré de 40 : 1 600.']],
        expl: 'Ces 800 W chauffent les fils sans servir au refuge.', indice: '40² = 1 600.' } },
    { id: 'haute', titre: 'La même puissance sous 2 300 V',
      texte: <>Avec un transformateur, la ligne passe à <strong>2{NB}300{NB}V</strong>. Le courant n’est plus que de <strong>4,0{NB}A</strong>, les fils gardent <strong>R = 0,50{NB}Ω</strong>.</>,
      tache: { type: 'num', q: 'Nouvelle puissance perdue', unite: 'W', vrai: 8, tol: 0.02, affiche: v => nbf(v), aide: 'Même formule, avec 4,0 A.',
        calcul: () => ['P = R × I²', 'P = 0,50 × 4,0² = 8 W'], pieges: [[80, 'L’intensité est au carré : 16, et non 160.'], [2, 'L’intensité est au carré.']],
        expl: 'Tension multipliée par 10 : courant divisé par 10, pertes divisées par 100.', indice: '4² = 16.' } },
    { id: 'facteur', titre: 'Et le facteur de puissance ?',
      retenirTitre: 'Élever la tension', retenir: <CarteTension/>,
      texte: <>Deux appareils demandent la même puissance active sous la même tension. L’un a k = 0,5, l’autre k = 1.</>,
      tache: { type: 'qcm', q: 'Celui dont k = 0,5 :', ordreFixe: true, bonne: 2,
        options: ['diminue un peu les pertes dans la ligne', 'ne change rien à la ligne', 'demande plus de courant à la ligne'],
        expl: 'I = P divisée par U × k : si k est divisé par 2, le courant double et les pertes sont multipliées par 4.', indice: 'k est au dénominateur.' } },
    { id: 'isoler', titre: 'Isoler sans changer la tension',
      retenirTitre: 'Facteur de puissance', retenir: <CarteFacteur/>,
      texte: <>La prise rasoir d’une salle de bains contient un transformateur qui ne change pas la tension.</>,
      tache: { type: 'qcm', q: 'À quoi sert-il ?', ordreFixe: true, bonne: 0,
        options: ['À séparer la prise du réseau', 'À doubler la puissance fournie', 'À créer une tension continue'],
        expl: 'C’est l’isolation galvanique : aucun fil ne relie la prise au réseau.', indice: 'Aucun fil ne passe d’un enroulement à l’autre.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>on élève la tension pour transporter, on l’abaisse pour utiliser{NB};</li><li>m = U₂ sur U₁, η = P₂ sur P₁{NB};</li><li>à puissance égale, plus de tension, moins de pertes{NB};</li><li>un facteur de puissance faible augmente le courant.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : réglez la tension et regardez les fils.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-re"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'chemin') return boite(<SceneReseau vus={vus} onSel={toucher} t={t} etroit={etroit}/>);
    if (idE === 'ordre') return boite(<SceneReseau t={t} etroit={etroit}/>);
    if (idE === 'reseau') return boite(<SceneReseau vus={tous} t={t} niveaux={reussi} etroit={etroit}/>);
    if (idE === 'roles') return boite(<SceneTransfo mesures={false} t={t} etroit={etroit}/>);
    if (idE === 'rapport') return boite(<SceneTransfo t={t} etroit={etroit}/>);
    if (idE === 'rendement') return boite(<SceneTransfo P1={50} P2={46} t={t} etroit={etroit}/>);
    if (idE === 'courant') return boite(<SceneLigne U={230} I={reussi ? undefined : '?'} pertes={null} t={t} etroit={etroit}/>);
    if (idE === 'pertes') return boite(<SceneLigne U={230} pertes={reussi ? undefined : null} t={t} etroit={etroit}/>);
    if (idE === 'haute') return boite(<SceneLigne U={2300} pertes={reussi ? undefined : null} t={t} etroit={etroit}/>);
    if (idE === 'facteur') return boite(<SceneLigne U={230} I="?" pertes={null} t={t} etroit={etroit}/>);
    if (idE === 'isoler') return boite(<SceneTransfo U1={230} U2={230} t={t} etroit={etroit}/>);
    return <SceneReseau vus={tous} t={t} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('ligne'), [U, setU] = useState(230), [P, setP] = useState(P_ENVOI), [R, setR] = useState(R_FILS), [k, setK] = useState(1), [U2, setU2] = useState(23);
  const tx = useHorloge(enExplore, `ex${vue}${U}`, 1.2);
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const curseur = (nom, v, min, max, step, set, unite) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {nbf(v)}{NB}{unite}<input type="range" min={min} max={max} step={step} value={v} onChange={ev => set(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>;
  const choix = (nom, liste, v, set, unite) => <div><div style={{ ...lbl, fontWeight: 700 }}>{nom}</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>{liste.map(x => <button key={x} type="button" onClick={() => set(x)} aria-pressed={v === x} style={stylePetitBouton(v === x, BLEU)}>{nbf(x)}{NB}{unite}</button>)}</div></div>;
  const l = M.ligne(U, P, R, k);
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['ligne', 'La ligne'], ['transfo', 'Transformateur'], ['reseau', 'Réseau']]} onChange={setVue}/></div>
      {vue === 'ligne' && <div className="re-ex">
        <div className="re-col"><div><SceneLigne U={U} P={P} I={`${nbf(l.I, 1)}${NB}A`} pertes={l.pertes} t={tx} etroit={etroit}/></div></div>
        <div className="re-col">{choix('Tension de la ligne', TENSIONS, U, setU, 'V')}{curseur('Puissance envoyée', P, 1000, 10000, 100, setP, 'W')}{curseur('Résistance des fils', R, 0.1, 2, 0.1, setR, 'Ω')}{curseur('Facteur de puissance', k, 0.4, 1, 0.05, setK, '')}
          {grille([puce('intensité', `${nbf(l.I, 2)}${NB}A`, BLEU), puce('pertes en ligne', `${nbf(l.pertes, 1)}${NB}W`, '#dc2626'), puce('part perdue', `${nbf(l.pertes / P * 100, 2)}${NB}%`), puce('au refuge', `${nbf(Math.max(0, P - l.pertes), 0)}${NB}W`, VERT)])}</div>
      </div>}
      {vue === 'transfo' && <div className="re-ex">
        <div className="re-col"><div><SceneTransfo U1={230} U2={U2} t={tx} etroit={etroit}/></div></div>
        <div className="re-col">{choix('Tension de sortie, entrée à 230 V', [12, 23, 230, 2300, 20000], U2, setU2, 'V')}
          {grille([puce('rapport m', nbf(M.rapport(U2, 230), 3), ORANGE), puce('rôle', U2 < 230 ? 'abaisseur' : U2 > 230 ? 'élévateur' : 'isolement')])}
          <div style={lbl}>Le transformateur ne fonctionne qu’avec une tension alternative.</div></div>
      </div>}
      {vue === 'reseau' && <div className="re-ex">
        <div className="re-col"><div><SceneReseau vus={tous} niveaux t={tx} etroit={etroit}/></div></div>
        <div className="re-col"><ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Transport : 400 kV, 225 kV, puis 90 ou 63 kV.</li><li>Distribution en moyenne tension, entre 1 et 50 kV.</li><li>Basse tension, sous 1 kV : 230 V à la prise, à 50 Hz.</li></ul></div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('intensite');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const RATE = { intensite: 'Divisez la puissance par la tension.', pertes: 'Multipliez la résistance par l’intensité au carré.', rapport: 'Divisez la tension de sortie par la tension d’entrée.', rendement: 'Divisez la puissance fournie par la puissance reçue, puis écrivez en pourcentage.' };
  const UNITE = { intensite: 'A', pertes: 'W', rapport: '', rendement: '%' };
  const verifier = () => {
    const x = lireNombre(defi.n);
    const ok = Number.isFinite(x) && x > 0 && Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !Number.isFinite(x) || x <= 0 ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : RATE[d.genre] }));
    if (Number.isFinite(x) && x > 0) ({ intensite: noterI, pertes: noterP, rapport: noterM, rendement: noterR })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['intensite', 'Courant'], ['pertes', 'Pertes'], ['rapport', 'Rapport'], ['rendement', 'Rendement']].map(([g, n]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{n}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'intensite' && <div style={lbl}>Une ligne transporte <strong>{nbf(d.P)}{NB}W</strong> sous <strong>{nbf(d.U)}{NB}V</strong>, avec k = 1. Quelle est l’intensité, en ampères ?</div>}
    {d.genre === 'pertes' && <div style={lbl}>Des fils de résistance totale <strong>{nbf(d.R)}{NB}Ω</strong> sont traversés par <strong>{d.I}{NB}A</strong>. Quelle puissance est perdue, en watts ?</div>}
    {d.genre === 'rapport' && <div style={lbl}>Un transformateur reçoit <strong>{d.U1}{NB}V</strong> et fournit <strong>{nbf(d.U2)}{NB}V</strong>. Quel est son rapport de transformation ?</div>}
    {d.genre === 'rendement' && <div style={lbl}>Un transformateur reçoit <strong>{nbf(d.P1)}{NB}W</strong> et fournit <strong>{nbf(d.P2)}{NB}W</strong>. Quel est son rendement, en % ?</div>}
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{UNITE[d.genre]}</span></label>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ intensite: <>{F_I}</>, pertes: <>{F_J}</>, rapport: <>{F_M}</>, rendement: <>{F_ETA}</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'intensite' && <div>I = {nbf(d.P)} W divisés par {nbf(d.U)} V = {nbf(d.vrai)} A</div>}
      {d.genre === 'pertes' && <div>P = {nbf(d.R)} × {d.I}² = {nbf(d.vrai)} W</div>}
      {d.genre === 'rapport' && <div>m = {nbf(d.U2)} V divisés par {d.U1} V = {nbf(d.vrai, 3)}</div>}
      {d.genre === 'rendement' && <div>η = {nbf(d.P2)} W divisés par {nbf(d.P1)} W, soit {nbf(d.vrai)}{NB}%</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'intensite') return <SceneLigne U={d.U} P={d.P} I="?" pertes={null} etroit={etroit}/>;
    if (d.genre === 'pertes') return <SceneLigne U={230} P={d.I * 230} I={`${d.I} A`} pertes={gagne ? d.vrai : null} etroit={etroit}/>;
    if (d.genre === 'rapport') return <SceneTransfo U1={d.U1} U2={d.U2} etroit={etroit}/>;
    return <SceneTransfo U1={230} U2={23} P1={d.P1} P2={d.P2} mesures={false} etroit={etroit}/>;
  };
  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Ligne</strong> : puissance envoyée fixée, chute de tension dans les fils négligée. À 230 V elle atteindrait 20 V, soit 9 % : ce n’est pas rien.</li>
      <li><strong>Transformateurs</strong> : supposés parfaits dans la ligne ; les valeurs du banc de mesure sont inventées.</li>
      <li><strong>Tensions du réseau</strong> : ministère chargé de l’énergie ; 400 kV, 225 kV, 90 ou 63 kV, puis moyenne et basse tension.</li>
      <li><strong>Schéma</strong> : une seule ligne dessinée, le réseau réel est triphasé et maillé.</li>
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
        .re-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .re-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .re-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .re-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .re-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .re-ex > *, .re-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Du réseau à la prise : transformateur et pertes en ligne</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment transporter l’électricité sans trop en perdre ?</div>
      {!enExplore && <div className="re-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ intensite: suiviI, pertes: suiviP, rapport: suiviM, rendement: suiviR }[d.genre]}/></div> : <div/>}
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
            <li>Que deviennent les pertes si la tension est multipliée par 10 ?</li>
            <li>Et si le facteur de puissance passe de 1 à 0,5 ?</li>
            <li>Pourquoi ne transporte-t-on pas directement sous 230 V sur des dizaines de kilomètres ?</li>
            <li>Quel transformateur ne change pas la tension, et à quoi sert-il ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_M}{F_J}<ul style={ULS}><li>Haute tension : moins de courant, moins de pertes.</li><li>Le transformateur isole les circuits.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
