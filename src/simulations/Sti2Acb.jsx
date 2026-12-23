import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2AcbModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneMesure, SceneProton, SceneDilution, CartePH, CarteAcide, CarteDilution, CarteReaction } from "./Sti2AcbScenes";

// ====================================================
// SIM 490 — « Acides, bases et pH : pluies acides et détartrage » (Tle STI2D, chapitre « Réactions chimiques acido-basiques »).
//  Capacités et modèle : en-tête de sti2AcbModele.js. Fil : une pluie acide et le lac qu'elle acidifie, puis le tartre.
//  Notations (ordre d'apparition) : pH, [H₃O⁺] (concentration en ions oxonium, mol/L), H⁺ (proton).
// ====================================================
const { NB, nbf, sci, COUPLES, REACTIONS, LIQUIDES } = M;
const SIM_ID = 490, CLE = 'sti2-acido-p1';
declarerDefis(SIM_ID, [['conc', 'Du pH à la concentration'], ['ph', 'De la concentration au pH'], ['role', 'Acide ou base dans un couple']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const H3O = <mrow><mo>[</mo><mi mathvariant="normal">H₃O⁺</mi><mo>]</mo></mrow>;
const F_PH = <Formule><mi>pH</mi><mo>=</mo><mo>−</mo><mi>log</mi><mo>(</mo>{H3O}<mo>)</mo></Formule>;
const F_H = <Formule>{H3O}<mo>=</mo><msup><mn>10</mn><mrow><mo>−</mo><mi>pH</mi></mrow></msup></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-acb) { max-height: 46vh; } [data-scene-haut] .sp-acb svg { max-height: 40vh; } }';
const EQ = ({ t }) => <div style={{ fontSize: 17, fontWeight: 700, textAlign: 'center', margin: '8px 0' }}>{t}</div>;
const COUP = ({ k }) => <strong style={{ whiteSpace: 'nowrap' }}>{M.nomCouple(k)}</strong>;
const H42 = M.concH(4.2), HLAC = 2.0e-6, PHLAC = M.pHde(HLAC);

export function SimulationAcidoSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [mes, setMes] = useState(false), [nDil, setNDil] = useState(0);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 6);
  const idxG = Math.min(guide.etape, 12), reussi = !!(guide.reussies && guide.reussies[idxG]);
  const DR = 1.6, tr = useHorloge(enGuide && reussi, `proton${guide.etape}`, DR), uP = reussi ? Math.min(1, tr / DR) : 0;
  const ETAPES = [
    { id: 'pluie', titre: 'Une pluie à examiner',
      texte: <>Près d’une zone industrielle, les arbres et les poissons d’un lac souffrent. On a recueilli de l’eau de pluie. Plongez le <strong>pH-mètre</strong> dans le bécher.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setMes(true)} style={styleBouton(true, ORANGE)}>Mesurer le pH</button></div></>,
      tache: { type: 'action', ok: mes, consigne: mes ? 'Le pH-mètre affiche 4,2. Une pluie ordinaire a un pH d’environ 5,6.' : 'Appuyez sur « Mesurer le pH ».' } },
    { id: 'sens', titre: 'Ce que dit le pH',
      texte: <>Cette pluie a un pH de <strong>4,2</strong>. Une pluie ordinaire a un pH de <strong>5,6</strong>.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire de la pluie de pH 4,2 ?', ordreFixe: true, bonne: 1,
        options: ['Elle contient beaucoup moins d’ions oxonium H₃O⁺', 'Elle contient davantage d’ions oxonium H₃O⁺', 'Elle contient autant d’ions H₃O⁺'],
        expl: 'Plus le pH est petit, plus la solution contient d’ions oxonium : elle est plus acide.', indice: 'Le jus de citron, très acide, a un pH proche de 2.' } },
    { id: 'conc', titre: 'Combien d’ions oxonium ?',
      texte: <>La concentration en ions oxonium, notée [H₃O⁺], en mol/L, se calcule à partir du pH :{F_H}La pluie a un pH de <strong>4,2</strong>.</>,
      tache: { type: 'num', q: 'Concentration [H₃O⁺] de la pluie', unite: 'mol/L', vrai: H42, tol: 0.03, affiche: v => sci(v), aide: 'Pour écrire 3 × 10⁻⁴, tapez 3e-4.',
        calcul: () => ['[H₃O⁺] = 10^(−pH)', `[H₃O⁺] = 10^(−4,2) = ${sci(H42)} mol/L`],
        pieges: [[4.2e-4, 'Ne recopiez pas le pH : calculez 10 puissance moins 4,2.'], [10 ** 4.2, 'Il manque le signe moins dans la puissance.']],
        expl: 'C’est environ vingt-cinq fois plus que dans une pluie ordinaire.', indice: 'Sur la calculatrice, utilisez la touche 10 puissance, avec −4,2.' } },
    { id: 'lac', titre: 'Et dans le lac ?',
      texte: <>Dans le lac, un laboratoire a trouvé <strong>[H₃O⁺] = {sci(HLAC)}{NB}mol/L</strong>. La relation dans l’autre sens s’écrit :{F_PH}</>,
      tache: { type: 'num', q: 'pH de l’eau du lac', unite: '', vrai: PHLAC, tol: 0.01, affiche: v => nbf(v, 1), aide: 'Donnez le résultat avec un chiffre après la virgule.',
        calcul: () => ['pH = −log [H₃O⁺]', `pH = −log(${sci(HLAC)}) = ${nbf(PHLAC, 1)}`],
        pieges: [[6, 'Le 2,0 compte aussi : entrez tout le nombre dans le logarithme.'], [-PHLAC, 'Il manque le signe moins devant le logarithme.']],
        expl: 'Le lac est acide, mais moins que la pluie qui l’alimente.', indice: 'Touche « log » de la calculatrice, puis changez le signe.' } },
    { id: 'donneur', titre: 'D’où viennent ces ions ?',
      retenirTitre: 'Le pH', retenir: <CartePH/>,
      texte: <>Les fumées contiennent des gaz qui, dans les nuages, donnent de l’acide nitrique. Au contact de l’eau :<EQ t={M.equation('no3', 'h3o')}/>Un <strong>proton</strong>, noté H⁺, passe d’une espèce à une autre.</>,
      tache: { type: 'qcm', q: 'Quelle espèce a donné le proton ?', ordreFixe: true, bonne: 2,
        options: ['L’eau, notée H₂O', 'L’ion nitrate NO₃⁻', 'La molécule HNO₃', 'L’ion oxonium H₃O⁺'],
        expl: 'HNO₃ perd un H⁺ et devient NO₃⁻ : c’est un acide. L’eau capte ce H⁺ : elle joue le rôle d’une base.', indice: 'Cherchez, à gauche de la flèche, l’espèce qui a un H de moins après.' } },
    { id: 'couple', titre: 'Acide et base d’un couple',
      texte: <>Un élevage voisin rejette de l’ammoniac. Le couple concerné est <COUP k="nh4"/>.</>,
      tache: { type: 'qcm', q: 'Dans ce couple, quelle espèce est la base ?', ordreFixe: true, bonne: 1,
        options: ['NH₄⁺, il donne un proton', 'NH₃, car il peut capter un proton', 'Les deux, car elles contiennent de l’azote'],
        expl: 'La base capte un proton : NH₃ devient NH₄⁺. Dans un couple, on écrit l’acide puis la base.', indice: 'Une base est un accepteur de proton. Laquelle a un H de moins ?' } },
    { id: 'chauler', titre: 'Soigner le lac',
      retenirTitre: 'Acide et base', retenir: <CarteAcide/>,
      texte: <>Pour traiter le lac, on y répand du calcaire broyé. Il apporte des ions carbonate CO₃²⁻, qui réagissent avec les ions oxonium. Couples : <COUP k="h3o"/> et <COUP k="hco3"/>.</>,
      tache: { type: 'qcm', q: 'Quelle équation traduit cette réaction ?', ordreFixe: true, bonne: 0,
        options: ['H₃O⁺ + CO₃²⁻ → H₂O + HCO₃⁻', 'H₂O + HCO₃⁻ → H₃O⁺ + CO₃²⁻', 'H₃O⁺ + HCO₃⁻ → H₂O + CO₃²⁻'],
        expl: 'L’acide H₃O⁺ donne un proton à la base CO₃²⁻. Les ions oxonium sont consommés : le pH remonte.', indice: 'À gauche : l’acide d’un couple et la base de l’autre.' } },
    { id: 'tartre', titre: 'Détartrer une bouilloire',
      texte: <>Le tartre d’une bouilloire contient aussi des ions carbonate. On verse du vinaigre, qui contient de l’acide éthanoïque. Couples : <COUP k="eth"/> et <COUP k="hco3"/>.</>,
      tache: { type: 'qcm', q: 'Quelle équation traduit le détartrage ?', ordreFixe: true, bonne: 2,
        options: ['CH₃COO⁻ + HCO₃⁻ → CH₃COOH + CO₃²⁻', 'CH₃COOH + HCO₃⁻ → CH₃COO⁻ + CO₃²⁻', 'CH₃COOH + CO₃²⁻ → CH₃COO⁻ + HCO₃⁻'],
        expl: 'L’acide du vinaigre donne un proton à l’ion carbonate : le tartre se dissout.', indice: 'L’acide éthanoïque donne un H⁺ à la base de l’autre couple.' } },
    { id: 'prevoir', titre: 'Et si on ajoute de l’eau ?',
      retenirTitre: 'Réaction acide-base', retenir: <CarteReaction/>,
      texte: <>On dilue la pluie acide, de pH <strong>4,2</strong>, avec de l’eau pure.</>,
      tache: { type: 'qcm', q: 'Comment évolue son pH quand on la dilue ?', ordreFixe: true, bonne: 1,
        options: ['Il descend, et la solution devient plus acide', 'Il monte, sans dépasser la valeur 7', 'Il monte et peut dépasser 7 si on dilue beaucoup', 'Il reste à 4,2'],
        expl: 'Les ions oxonium sont plus dispersés : la solution est moins acide. Elle ne devient jamais basique avec de l’eau pure.', indice: 'L’eau pure a un pH de 7. Peut-on rendre une solution basique avec de l’eau ?' } },
    { id: 'diluer', titre: 'Vérifions',
      texte: <>Diluez la pluie acide par 10, plusieurs fois de suite, et regardez le pH.
        <div style={{ marginTop: 8, display: 'flex', gap: 6 }}><button type="button" onClick={() => setNDil(n => Math.min(6, n + 1))} style={styleBouton(true, ORANGE)}>Diluer 10 fois</button><button type="button" onClick={() => setNDil(0)} style={styleBouton(false)}>Recommencer</button></div></>,
      tache: { type: 'action', ok: nDil >= 4, consigne: nDil >= 4 ? 'Le pH monte d’environ 1 à chaque fois, puis il s’arrête près de 7.' : `Diluez encore (${nDil} sur 4).` } },
    { id: 'basique', titre: 'Et une solution basique ?',
      texte: <>Un bidon d’eau de Javel diluée a un pH de <strong>11,5</strong>. On la dilue encore beaucoup avec de l’eau pure.</>,
      tache: { type: 'qcm', q: 'Comment évolue son pH ?', ordreFixe: true, bonne: 2,
        options: ['Il monte vers 14', 'Il reste à 11,5', 'Il descend vers 7', 'Il descend jusqu’à 2'],
        expl: 'La dilution rapproche toujours le pH de 7 : une solution basique le voit descendre.', indice: 'Plus on dilue, plus la solution ressemble à de l’eau.' } },
    { id: 'protocole', titre: 'Préparer une dilution',
      retenirTitre: 'Dilution et pH', retenir: <CarteDilution/>,
      texte: <>Au laboratoire, on veut <strong>100{NB}mL</strong> d’eau du lac diluée exactement <strong>10 fois</strong>.</>,
      tache: { type: 'qcm', q: 'Quel protocole convient ?', ordreFixe: true, bonne: 0,
        options: ['Pipette jaugée de 10,0 mL, fiole jaugée de 100 mL, compléter', 'Bécher de 90 mL d’eau du lac, ajouter 10 mL d’eau du robinet', 'Éprouvette de 10 mL, puis verser dans un bécher et ajouter 100 mL d’eau distillée'],
        expl: 'On prélève 10,0 mL à la pipette jaugée, on les verse dans une fiole de 100 mL, puis on complète avec de l’eau distillée jusqu’au trait.', indice: 'Le volume final doit être dix fois le volume prélevé.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>pH = −log [H₃O⁺] : plus le pH est petit, plus la solution est acide{NB};</li><li>un acide donne un proton, une base le capte{NB};</li><li>diluer avec de l’eau rapproche le pH de 7{NB};</li><li>contre les pluies acides, le mieux est de rejeter moins de fumées ; le calcaire ne fait que réparer.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : mesurez et diluez d’autres liquides, et lancez d’autres réactions.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const sceneGuide = () => {
    const boite = x => <div className="sp-acb"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'pluie') return boite(<SceneMesure mesure={mes} t={tg} etroit={etroit}/>);
    if (idE === 'sens') return boite(<SceneMesure mesure marques={[{ pH: 4.2, l: '4,2', c: ORANGE }, { pH: 5.6, l: '5,6', c: BLEU }]} t={tg} etroit={etroit}/>);
    if (idE === 'conc') return boite(<SceneMesure mesure t={tg} etroit={etroit}/>);
    if (idE === 'lac') return boite(<SceneMesure mesure={reussi} liq="pluie" nom="eau du lac" pH={PHLAC} t={tg} etroit={etroit}/>);
    if (idE === 'donneur') return boite(<SceneProton u={uP} cache={!reussi} etroit={etroit}/>);
    if (idE === 'couple') return boite(<SceneProton x="h3o" y="nh4" u={uP} cache={!reussi} etroit={etroit}/>);
    if (idE === 'chauler') return boite(<SceneProton x="h3o" y="hco3" u={uP} cache={!reussi} etroit={etroit}/>);
    if (idE === 'tartre') return boite(<SceneProton x="eth" y="hco3" u={uP} cache={!reussi} etroit={etroit}/>);
    if (idE === 'prevoir') return boite(<SceneDilution n={reussi ? 1 : 0} etroit={etroit}/>);
    if (idE === 'diluer') return boite(<SceneDilution n={nDil} etroit={etroit}/>);
    if (idE === 'basique') return boite(<SceneDilution pH0={11.5} c={LIQUIDES.javel.c} nom="eau de Javel" n={reussi ? 3 : 0} etroit={etroit}/>);
    if (idE === 'protocole') return boite(<SceneDilution pH0={PHLAC} nom="eau du lac" n={reussi ? 1 : 0} etroit={etroit}/>);
    return <SceneDilution n={0} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('liquide'), [liq, setLiq] = useState('acidepluie'), [nX, setNX] = useState(0), [rx, setRx] = useState('lac'), [passe, setPasse] = useState(0);
  const tx = useHorloge(enExplore, `ex${vue}${passe}${rx}`, passe ? DR : 0), uX = passe ? Math.min(1, tx / DR) : 0, R = REACTIONS[rx], L = LIQUIDES[liq], pHx = M.pHDilue(L.pH, 10 ** nX);
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['liquide', 'Un liquide'], ['reaction', 'Une réaction']]} onChange={v => { setVue(v); setPasse(0); }}/></div>
      {vue === 'liquide' ? <div className="ac-ex">
        <div className="ac-col"><div><SceneDilution pH0={L.pH} c={L.c} nom={L.nom} n={nX} etroit={etroit}/></div></div>
        <div className="ac-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Liquide<select value={liq} onChange={ev => { setLiq(ev.target.value); setNX(0); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(LIQUIDES).map(([k, x]) => <option key={k} value={k}>{x.nom}</option>)}</select></label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button type="button" onClick={() => setNX(n => Math.min(8, n + 1))} style={styleBouton(true, ORANGE)}>Diluer 10 fois</button><button type="button" onClick={() => setNX(0)} style={styleBouton(false)}>Recommencer</button></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('pH', nbf(pHx, 1), ORANGE)}{puce('[H₃O⁺] en mol/L', sci(M.concH(pHx)))}{puce('solution', M.nature(pHx))}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Dilution avec de l’eau pure, à 25{NB}°C.</div>
        </div>
      </div> : <div className="ac-ex">
        <div className="ac-col"><div><SceneProton x={R.x} y={R.y} u={uX} etroit={etroit}/></div>
          <button type="button" onClick={() => setPasse(n => n + 1)} style={{ ...styleBouton(true, ORANGE), justifySelf: 'center' }}>{passe ? 'Recommencer' : 'Lancer la réaction'}</button></div>
        <div className="ac-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Réaction<select value={rx} onChange={ev => { setRx(ev.target.value); setPasse(0); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(REACTIONS).map(([k, x]) => <option key={k} value={k}>{x.nom}</option>)}</select></label>
          <div style={{ ...styleBoite, fontSize: 14.5, lineHeight: 1.7 }}>Acide : <strong>{COUPLES[R.x].a}</strong>, du couple {M.nomCouple(R.x)}<br/>Base : <strong>{COUPLES[R.y].b}</strong>, du couple {M.nomCouple(R.y)}</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('conc');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const complet = d && defi.n !== '';
  const juger = (ok, msg) => { setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ conc: noterC, ph: noterP, role: noterR })[d.genre](ok); };
  const verifier = () => {
    const x = lireNombre(defi.n);
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    const ok = Math.abs(x - d.vrai) <= (d.genre === 'ph' ? 0.051 : 0.05 * d.vrai);
    if (d.genre === 'conc') juger(ok, ok ? 'Juste.' : 'Calculez 10 puissance moins pH, avec le signe moins.');
    else juger(ok, ok ? 'Juste.' : 'Calculez −log de la concentration, en entrant tout le nombre.');
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['conc', 'Trouver [H₃O⁺]'], ['ph', 'Trouver le pH'], ['role', 'Acide ou base']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ conc: 'la concentration', ph: 'le pH', role: 'acide ou base ?' }[d.genre]}</div>
    {d.genre === 'role' && <><div style={lbl}>Dans le couple <strong>{M.nomCouple(d.k)}</strong>, quelle espèce est {d.role === 'acide' ? 'l’acide' : 'la base'} ?</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>{[COUPLES[d.k].b, COUPLES[d.k].a].sort().map(v => <button key={v} type="button" onClick={() => juger(v === d.vrai, v === d.vrai ? 'Juste.' : 'L’acide donne un proton ; la base le capte.')} style={{ ...styleBouton(true, BLEU), minWidth: 120 }}>{v}</button>)}</div></>}
    {d.genre === 'conc' && <div style={lbl}>Une eau a un pH de <strong>{nbf(d.pH, 1)}</strong>. Quelle est sa concentration en ions oxonium ?</div>}
    {d.genre === 'ph' && <div style={lbl}>Une eau contient <strong>[H₃O⁺] = {nbf(d.m, 1)}{NB}×{NB}{M.puissance10(d.e)}{NB}mol/L</strong>. Quel est son pH ?</div>}
    {d.genre !== 'role' && <><label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{d.genre === 'conc' ? '[H₃O⁺]' : 'pH'}<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode={d.genre === 'conc' ? 'text' : 'decimal'} aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.genre === 'conc' ? 'mol/L' : ''}</span></label>
      {d.genre === 'conc' && <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Pour écrire 3 × 10⁻⁴, tapez 3e-4.</div>}</>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ conc: F_H, ph: F_PH, role: <>Dans un couple, on écrit l’acide puis la base. L’acide a un H⁺ de plus.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {d.genre !== 'role' && <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={d.genre !== 'role' && defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'conc' && <div>[H₃O⁺] = 10<sup>−{nbf(d.pH, 1)}</sup> = {sci(d.vrai)}{NB}mol/L.</div>}
      {d.genre === 'ph' && <div>pH = −log({nbf(d.m, 1)} × {M.puissance10(d.e)}) = {nbf(d.vrai, 1)}.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'role') return null;
    return <SceneMesure liq="eau" nom="eau à analyser" pH={d.genre === 'conc' ? d.pH : d.vrai} mesure={d.genre === 'conc' || gagne} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Relation pH</strong> : [H₃O⁺] est exprimée en mol/L. La relation vaut pour des solutions diluées.</li>
      <li><strong>pH des liquides</strong> : valeurs usuelles, qui varient d’un produit à l’autre. Les valeurs de la pluie et du lac sont choisies pour la simulation.</li>
      <li><strong>Dilution</strong> : calculée comme pour un acide fort ou une base forte. Un vinaigre ou un jus de citron voient en réalité leur pH monter moins vite.</li>
      <li><strong>Pluie ordinaire</strong> : un peu acide à cause du dioxyde de carbone de l’air.</li>
      <li><strong>Dessins</strong> : le proton est dessiné seul pendant son trajet ; en réalité il passe directement d’une espèce à l’autre. CO₂,H₂O désigne le dioxyde de carbone dissous.</li>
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
        .ac-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ac-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ac-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ac-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ac-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ac-ex > *, .ac-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Acides, bases et pH : pluies acides et détartrage</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi une pluie peut-elle abîmer un lac, et comment le soigner ?</div>
      {!enExplore && <div className="ac-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ conc: suiviC, ph: suiviP, role: suiviR }[d.genre]}/></div> : <div/>}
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
            <li>Combien de fois faut-il diluer le jus de citron pour atteindre pH 5 environ ?</li>
            <li>La soude diluée peut-elle devenir acide ?</li>
            <li>Quelle concentration correspond à un pH de 7 ?</li>
            <li>Dans quelle réaction l’ion oxonium est-il un produit ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_PH}{F_H}<ul style={ULS}><li>Un acide donne un proton, une base le capte.</li><li>Diluer avec de l’eau rapproche le pH de 7.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
