import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1MatModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneEtagere, SceneBalance, SceneTest, SceneChaine, SceneFil, SceneParoi, SceneRayon, SceneChoix, SceneCycle, ETAPES_CYCLE, COURT, CarteFamilles, CarteTests, CarteGrandeurs, CarteChoix, CarteCycle } from "./Sti1MatScenes";

// ====================================================
// SIM 494 — « Matériaux : familles, propriétés et choix » (1re STI2D, chapitre « Propriétés des matériaux et organisation de la matière »).
//  Capacités et modèle : en-tête de sti1MatModele.js. Fil : une étagère d'échantillons, des tests, des grandeurs, un cahier des charges, le cycle de vie.
//  Notations : ρ (masse volumique en g/cm³ ou résistivité en Ω·m, toujours nommée), m (g), V (cm³), L (m), S (mm²), e (m), λ (conductivité thermique, W·m⁻¹·K⁻¹), R (résistance), n (indice).
// ====================================================
const { NB, nbf, MATERIAUX, FAMILLES, CRITERES } = M;
const SIM_ID = 494, CLE = 'sti1-mat-p1';
declarerDefis(SIM_ID, [['densite', 'Identifier par la densité'], ['thermique', 'Paroi isolante'], ['electrique', 'Résistance d’un fil'], ['choix', 'Choisir un matériau']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_RHO = <Formule><mi>ρ</mi><mo>=</mo><mfrac><mi>m</mi><mi>V</mi></mfrac></Formule>;
const F_FIL = <Formule><mi>R</mi><mo>=</mo><mfrac><mrow><mi>ρ</mi><mo>×</mo><mi>L</mi></mrow><mi>S</mi></mfrac></Formule>;
const F_TH = <Formule><mi>R</mi><mo>=</mo><mfrac><mi>e</mi><mi>λ</mi></mfrac></Formule>;
const F_N = <Formule><mi>n</mi><mo>=</mo><mfrac><mrow><mi>sin</mi><mo>&#8289;</mo><msub><mi>i</mi><mn>1</mn></msub></mrow><mrow><mi>sin</mi><mo>&#8289;</mo><msub><mi>i</mi><mn>2</mn></msub></mrow></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-mat) { max-height: 46vh; } [data-scene-haut] .sp-mat svg { max-height: 40vh; } }';

export function SimulationMateriauxSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [selG, setSelG] = useState(null), [vusG, setVusG] = useState([]), [testG, setTestG] = useState('aimant'), [kTest, setKTest] = useState('acier'), [etapeC, setEtapeC] = useState(0);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const toucher = k => { setSelG(k); setVusG(v => (v.includes(k) ? v : [...v, k])); };
  const boutons = (liste, val, set) => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{liste.map(([k, n]) => <button key={k} type="button" onClick={() => set(k)} aria-pressed={val === k} style={stylePetitBouton(val === k, ORANGE)}>{n}</button>)}</div>;
  const ETAPES = [
    { id: 'etagere', titre: 'Sur l’étagère',
      texte: <>Voici huit échantillons. Touchez-en au moins quatre : chacun appartient à une <strong>famille</strong> de matériaux.</>,
      tache: { type: 'action', ok: vusG.length >= 4, consigne: vusG.length >= 4 ? 'Métaux, organiques, minéraux et composites : quatre grandes familles.' : `Échantillons touchés : ${vusG.length} sur 4 au moins.` } },
    { id: 'alliage', titre: 'L’acier',
      texte: <>L’acier contient surtout du fer et un peu de carbone.</>,
      tache: { type: 'qcm', q: 'L’acier est :', ordreFixe: true, bonne: 1,
        options: ['un matériau organique, car il contient du carbone', 'un alliage, un mélange dont un métal', 'un composite de fibres et de résine'],
        expl: 'Un alliage est un métal mélangé à un autre élément. Un matériau organique est fait surtout de carbone et d’hydrogène.', indice: 'Le fer est le constituant principal.' } },
    { id: 'chaine', titre: 'Les matières plastiques',
      retenirTitre: 'Les familles', retenir: <CarteFamilles/>,
      texte: <>Le polyéthylène d’un sac est fait de très longues chaînes d’atomes de carbone et d’hydrogène.</>,
      tache: { type: 'qcm', q: 'Comment appelle-t-on une molécule faite d’un motif répété des milliers de fois ?', ordreFixe: true, bonne: 2,
        options: ['un alliage métallique massif', 'un minéral', 'une macromolécule'],
        expl: 'Une macromolécule est une très grande molécule. Le polyéthylène, le bois ou le caoutchouc sont organiques et en contiennent.', indice: '« Macro » veut dire grand.' } },
    { id: 'densite', titre: 'Peser et mesurer',
      texte: <>Un bloc brillant pèse <strong>270{NB}g</strong> pour un volume de <strong>100{NB}cm³</strong>.{F_RHO}La <strong>masse volumique ρ</strong> en g/cm³ est aussi la densité.</>,
      tache: { type: 'num', q: 'Masse volumique ρ du bloc', unite: 'g/cm³', vrai: 2.7, tol: 0.02, affiche: v => nbf(v), aide: 'Divisez la masse par le volume.',
        calcul: () => ['ρ = frac(m|V)', 'ρ = frac(270 g|100 cm³) = 2,7 g/cm³'], pieges: [[27000, 'Il faut diviser la masse par le volume.'], [0.37, 'La masse va en haut de la fraction.']],
        expl: 'C’est la valeur de l’aluminium : 2,7 g/cm³.', indice: 'Masse divisée par volume.' } },
    { id: 'aimant', titre: 'Le test de l’aimant',
      texte: <>Deux métaux se ressemblent : acier et aluminium. Essayez l’aimant sur les deux.{boutons([['acier', 'Acier'], ['alu', 'Aluminium']], kTest, setKTest)}</>,
      tache: { type: 'qcm', q: 'À quoi sert ce test ?', ordreFixe: true, bonne: 0,
        options: ['À trier l’acier, attiré par l’aimant', 'À mesurer la masse de chaque métal à la balance', 'À savoir s’il brûle'],
        expl: 'L’acier courant est attiré par un aimant, l’aluminium non : c’est une propriété magnétique, très utile pour trier les déchets.', indice: 'Observez lequel bouge vers l’aimant.' } },
    { id: 'tests', titre: 'Eau, flamme et courant',
      texte: <>Changez de test et d’échantillon.{boutons([['eau', 'Dans l’eau'], ['flamme', 'Flamme'], ['courant', 'Courant']], testG, setTestG)}{boutons([['pe', 'PE'], ['pvc', 'PVC'], ['cuivre', 'Cuivre']], kTest, setKTest)}</>,
      tache: { type: 'qcm', q: 'Comment distinguer le PE du PVC ?', ordreFixe: true, bonne: 2,
        options: ['Seul le PVC est un isolant électrique', 'Seul le PE brûle', 'Le PE flotte, le PVC coule'],
        expl: 'Le PE (0,95 g/cm³) est moins dense que l’eau, le PVC (1,38 g/cm³) plus dense. Les deux brûlent et sont isolants.', indice: 'Essayez le test de l’eau.' } },
    { id: 'fil', titre: 'La résistance d’un fil',
      retenirTitre: 'Identifier un matériau', retenir: <CarteTests/>,
      texte: <>Un câble de cuivre mesure <strong>L = 10{NB}m</strong> pour une section <strong>S = 1,0{NB}mm²</strong> (1{NB}mm² = 10⁻⁶{NB}m²). La <strong>résistivité</strong> du cuivre vaut ρ = 1,7 × 10⁻⁸{NB}Ω·m.{F_FIL}</>,
      tache: { type: 'num', q: 'Résistance R du fil', unite: 'Ω', vrai: 0.17, tol: 0.03, affiche: v => nbf(v), aide: 'La section doit être en mètres carrés.',
        calcul: () => ['R = frac(ρ × L|S)', 'R = frac(1,7 × 10⁻⁸ × 10|1,0 × 10⁻⁶) = 0,17 Ω'], pieges: [[1.7e-7, 'Il faut diviser par la section, en m².'], [170, 'La section vaut 10⁻⁶ m², pas 10⁻³.']],
        expl: 'Une faible résistivité donne un bon conducteur : presque pas de pertes.', indice: '1,0 mm² = 1,0 × 10⁻⁶ m².' } },
    { id: 'paroi', titre: 'La résistance thermique',
      texte: <>On isole un mur avec <strong>e = 10{NB}cm</strong> de laine de verre, de conductivité thermique <strong>λ = 0,040{NB}W·m⁻¹·K⁻¹</strong>.{F_TH}R est ici la <strong>résistance thermique surfacique</strong>, en m²·K/W.</>,
      tache: { type: 'num', q: 'Résistance thermique surfacique R', unite: 'm²·K/W', vrai: 2.5, tol: 0.03, affiche: v => nbf(v), aide: 'L’épaisseur doit être en mètres.',
        calcul: () => ['R = frac(e|λ)', 'R = frac(0,10 m|0,040 W·m⁻¹·K⁻¹) = 2,5 m²·K/W'], pieges: [[250, 'L’épaisseur doit être en mètres : 10 cm = 0,10 m.'], [0.4, 'L’épaisseur va en haut de la fraction.']],
        expl: 'Plus R est grande, plus la paroi freine le transfert de chaleur.', indice: '10 cm = 0,10 m.' } },
    { id: 'indice', titre: 'La lumière dans un matériau',
      texte: <>Un rayon passe de l’air dans un bloc transparent. Il arrive avec l’angle <strong>i₁ = 40°</strong> et repart avec <strong>i₂ = 25,4°</strong>.{F_N}</>,
      tache: { type: 'num', q: 'Indice de réfraction n du matériau', unite: '', vrai: 1.5, tol: 0.03, affiche: v => nbf(v), aide: 'Calculatrice en degrés.',
        calcul: () => ['n = frac(sin i₁|sin i₂)', 'n = frac(sin 40°|sin 25,4°) = 1,50'], pieges: [[1.57, 'Calculez avec les sinus, pas avec les angles.'], [0.67, 'L’angle dans l’air va en haut.']],
        expl: 'Un indice de 1,5 est celui d’un verre courant.', indice: 'Divisez les sinus, pas les angles.' } },
    { id: 'choix', titre: 'Le cahier des charges',
      retenirTitre: 'Des grandeurs mesurables', retenir: <CarteGrandeurs/>,
      texte: <>On veut le <strong>fond d’une casserole</strong> : il doit bien conduire la chaleur et ne pas brûler.</>,
      tache: { type: 'qcm', q: 'Quel matériau choisir parmi ceux-ci ?', ordreFixe: true, bonne: 1,
        options: ['le bois de chêne', 'l’aluminium', 'le PE'],
        expl: 'L’aluminium conduit très bien la chaleur et ne brûle pas. Le bois et le PE sont des isolants thermiques qui brûlent.', indice: 'La chaleur du feu doit atteindre les aliments.' } },
    { id: 'cycle', titre: 'La vie d’un matériau',
      retenirTitre: 'Choisir un matériau', retenir: <CarteChoix/>,
      texte: <>Une canette d’aluminium suit un <strong>cycle de vie</strong>. Parcourez les étapes.{boutons(ETAPES_CYCLE.map((n, i) => [i, n]), etapeC, setEtapeC)}</>,
      tache: { type: 'qcm', q: 'Quel est l’intérêt de recycler l’aluminium ?', ordreFixe: true, bonne: 0,
        options: ['Économiser environ 95 % de l’énergie de production', 'Rendre le métal de la canette beaucoup plus lourd et résistant', 'Supprimer complètement l’étape de fabrication de la canette'],
        expl: 'Refondre une canette demande environ vingt fois moins d’énergie que produire de l’aluminium à partir du minerai.', indice: 'Produire du métal neuf coûte beaucoup d’énergie.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Cycle de vie', retenir: <CarteCycle/>,
      texte: <><ul style={ULS}><li>quatre familles : métaux, organiques, minéraux, composites{NB};</li><li>on identifie avec la densité et des tests{NB};</li><li>on choisit d’après un cahier des charges{NB};</li><li>le recyclage économise énergie et matières.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : testez chaque échantillon, puis cherchez le matériau qui répond à vos critères.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-mat"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'etagere') return boite(<SceneEtagere sel={selG} onSel={toucher} vus={vusG} etroit={etroit}/>);
    if (idE === 'alliage') return boite(<SceneEtagere sel="acier" vus={['acier', 'alu', 'cuivre', 'verre', 'pe', 'bois', 'cfrp', 'pvc'].filter(k => k !== 'acier' || reussi)} etroit={etroit}/>);
    if (idE === 'chaine') return boite(<SceneChaine motifs={reussi} etroit={etroit}/>);
    if (idE === 'densite') return boite(<SceneBalance revele={reussi} etroit={etroit}/>);
    if (idE === 'aimant') return boite(<SceneTest test="aimant" k={kTest === 'alu' ? 'alu' : 'acier'} t={t} etroit={etroit}/>);
    if (idE === 'tests') return boite(<SceneTest test={testG} k={['pe', 'pvc', 'cuivre'].includes(kTest) ? kTest : 'pe'} t={t} etroit={etroit}/>);
    if (idE === 'fil') return boite(<SceneFil revele={reussi} etroit={etroit}/>);
    if (idE === 'paroi') return boite(<SceneParoi revele={reussi} t={t} etroit={etroit}/>);
    if (idE === 'indice') return boite(<SceneRayon cacheN={!reussi} etroit={etroit}/>);
    if (idE === 'choix') return boite(<SceneChoix parmi={['bois', 'pe', 'alu']} criteres={['conducteurTh', 'ininflammable']} titre="le fond d’une casserole" juger={reussi} etroit={etroit}/>);
    if (idE === 'cycle') return boite(<SceneCycle actif={etapeC} etroit={etroit}/>);
    return <SceneEtagere vus={Object.keys(MATERIAUX)} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('tester'), [k, setK] = useState('acier'), [test, setTest] = useState('aimant'), [crit, setCrit] = useState(['leger']), [etC, setEtC] = useState(0);
  const tx = useHorloge(enExplore, `ex${vue}${test}${k}`, 1.2);
  const m = MATERIAUX[k];
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: c || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const resTxt = m.res === null ? 'isolant' : `${M.sci(m.res)} Ω·m`;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['tester', 'Tester'], ['choisir', 'Choisir'], ['cycle', 'Cycle de vie']]} onChange={setVue}/></div>
      {vue === 'tester' && <div className="ma-ex">
        <div className="ma-col"><div><SceneTest test={test} k={k} t={tx} etroit={etroit}/></div></div>
        <div className="ma-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Échantillon<select value={k} onChange={ev => setK(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(MATERIAUX).map(([c, x]) => <option key={c} value={c}>{x.nom}</option>)}</select></label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['aimant', 'Aimant'], ['eau', 'Dans l’eau'], ['flamme', 'Flamme'], ['courant', 'Courant']].map(([c, n]) => <button key={c} type="button" onClick={() => setTest(c)} aria-pressed={test === c} style={stylePetitBouton(test === c, BLEU)}>{n}</button>)}</div>
          {grille([puce('famille', FAMILLES[m.fam].nom), puce('densité', `${nbf(m.rho)} g/cm³`, ORANGE), puce('résistivité électrique', resTxt), puce('conductivité thermique λ', `${nbf(m.lam)} W·m⁻¹·K⁻¹`)])}
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}><strong>Fin de vie</strong> : {m.recyclage}.</div>
        </div>
      </div>}
      {vue === 'choisir' && <div className="ma-ex">
        <div className="ma-col"><div><SceneChoix criteres={crit} juger etroit={etroit}/></div></div>
        <div className="ma-col">
          <div style={{ ...lbl, fontWeight: 700 }}>Mes critères</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{Object.entries(CRITERES).map(([c, x]) => <button key={c} type="button" onClick={() => setCrit(l => (l.includes(c) ? l.filter(y => y !== c) : [...l, c]))} aria-pressed={crit.includes(c)} style={stylePetitBouton(crit.includes(c), BLEU)}>{x.nom}</button>)}</div>
          <div style={lbl}>{(() => { const ok = M.conviennent(crit); return ok.length ? <>Conviennent : <strong>{ok.map(c => COURT[c]).join(', ')}</strong>.</> : 'Aucun matériau ne convient : retirez un critère.'; })()}</div>
        </div>
      </div>}
      {vue === 'cycle' && <div className="ma-ex">
        <div className="ma-col"><div><SceneCycle actif={etC} etroit={etroit}/></div></div>
        <div className="ma-col">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{ETAPES_CYCLE.map((n, i) => <button key={n} type="button" onClick={() => setEtC(i)} aria-pressed={etC === i} style={stylePetitBouton(etC === i, BLEU)}>{n}</button>)}</div>
          <div style={lbl}>{['On extrait des minerais, du pétrole, du sable ou du bois. Les ressources ne sont pas infinies.', 'On transforme la matière : c’est souvent l’étape qui consomme le plus d’énergie.', 'Le produit sert : il doit durer, être réparable et peu gourmand.', 'Le produit est jeté, trié, réparé ou démonté.', 'La matière repart en fabrication : on économise énergie et matières premières.'][etC]}</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('densite');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const juger = (ok, msg) => { setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ densite: noterD, thermique: noterT, electrique: noterE, choix: noterC })[d.genre](ok); };
  const verifier = () => {
    const x = lireNombre(defi.n);
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    const ok = Math.abs(x - d.vrai) <= 0.03 * d.vrai;
    juger(ok, ok ? 'Juste.' : d.genre === 'thermique' ? 'Divisez l’épaisseur, en mètres, par la conductivité.' : 'Multipliez la résistivité par la longueur, puis divisez par la section en m².');
  };
  const saisie = d && (d.genre === 'thermique' || d.genre === 'electrique');
  const boutonsChoix = (liste, noms, juste, msg) => <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>{liste.map(v => <button key={v} type="button" onClick={() => juger(juste(v), juste(v) ? 'Juste.' : msg)} style={{ ...styleBouton(true, BLEU), minWidth: 120 }}>{noms(v)}</button>)}</div>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['densite', 'Densité'], ['thermique', 'Paroi'], ['electrique', 'Fil'], ['choix', 'Choisir']].map(([g, n]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{n}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'densite' && <><div style={lbl}>Un échantillon pèse <strong>{nbf(d.m)}{NB}g</strong> pour <strong>{d.v}{NB}cm³</strong>. Valeurs de référence en g/cm³ : {M.DENSITES_DEFI.map(c => `${COURT[c]} ${nbf(MATERIAUX[c].rho)}`).join(' ; ')}. Quel est ce matériau ?</div>{boutonsChoix(M.DENSITES_DEFI, c => COURT[c], c => c === d.vrai, 'Calculez la masse volumique, puis comparez à la liste.')}</>}
    {d.genre === 'choix' && <><div style={lbl}>Choisissez un matériau pour <strong>{d.c.nom}</strong>. Il doit être : {d.c.criteres.map(x => CRITERES[x].nom).join(' ; ')}.</div>{boutonsChoix(d.c.parmi, c => COURT[c], c => d.vrai.includes(c), 'Ce matériau ne remplit pas tous les critères.')}</>}
    {d.genre === 'thermique' && <div style={lbl}>Une paroi de <strong>{d.e}{NB}cm</strong> de {d.nom} a une conductivité λ = <strong>{nbf(d.lam)}{NB}W·m⁻¹·K⁻¹</strong>. Calculez sa résistance thermique surfacique, en m²·K/W.</div>}
    {d.genre === 'electrique' && <div style={lbl}>Un fil de {MATERIAUX[d.k].nom} (ρ = {M.sci(MATERIAUX[d.k].res)}{NB}Ω·m) mesure <strong>{d.L}{NB}m</strong> et sa section vaut <strong>{nbf(d.S)}{NB}mm²</strong>. Calculez sa résistance, en ohms.</div>}
    {saisie && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.genre === 'thermique' ? 'm²·K/W' : 'Ω'}</span></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ densite: <>{F_RHO}</>, thermique: <>{F_TH}e en mètres.</>, electrique: <>{F_FIL}1 mm² = 10⁻⁶ m².</>, choix: <>Vérifiez les critères un par un et éliminez.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {saisie && <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={saisie && defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'thermique' && <div>R = frac(e|λ) = frac({nbf(d.e / 100)} m|{nbf(d.lam)}) = {nbf(Number(d.vrai.toPrecision(3)))} m²·K/W</div>}
      {d.genre === 'electrique' && <div>R = {M.sci(MATERIAUX[d.k].res)} × {d.L} divisé par {nbf(d.S)} × 10⁻⁶ = {nbf(Number(d.vrai.toPrecision(3)))} Ω</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'densite') return <SceneBalance k={gagne ? d.vrai : 'pe'} m={d.m} v={d.v} revele={gagne} etroit={etroit}/>;
    if (d.genre === 'choix') return <SceneChoix parmi={d.c.parmi} criteres={d.c.criteres} juger={gagne} etroit={etroit}/>;
    if (d.genre === 'thermique') return <SceneParoi e={d.e} lam={d.lam} nom={d.nom} revele={gagne} etroit={etroit}/>;
    return <SceneFil k={d.k} L={d.L} S={d.S} revele={gagne} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Valeurs</strong> : ordres de grandeur usuels, à 20 °C. Elles changent selon la nuance de l’alliage, du plastique ou du bois.</li>
      <li><strong>Aimant</strong> : l’acier courant est attiré ; certains aciers inoxydables ne le sont presque pas.</li>
      <li><strong>Choix</strong> : simplifié. Un vrai choix tient aussi compte du prix, de la forme et de la mise en œuvre.</li>
      <li><strong>Tests</strong> : les essais à la flamme se font sous hotte, par le professeur.</li>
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
        .ma-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ma-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ma-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ma-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ma-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ma-ex > *, .ma-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Matériaux : familles, propriétés et choix</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment choisir le bon matériau pour un objet ?</div>
      {!enExplore && <div className="ma-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ densite: suiviD, thermique: suiviT, electrique: suiviE, choix: suiviC }[d.genre]}/></div> : <div/>}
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
            <li>Quels matériaux sont à la fois légers et isolants électriques ?</li>
            <li>Comment trier un tas de canettes d’acier et d’aluminium ?</li>
            <li>Quel échantillon flotte, et pourquoi ?</li>
            <li>À quelle étape le recyclage évite-t-il d’extraire de la matière ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_RHO}{F_TH}<ul style={ULS}><li>Quatre familles : métaux, organiques, minéraux, composites.</li><li>On choisit d’après un cahier des charges.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
