import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useRef, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Curseur, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as D from "./dis1Modele";
import { Dissolution, CourbeKNO3, BecherKNO3, CourbePH, Amphiphile, CarteSolvants, CarteDissolution, CarteSolubilite, CartePHT, CarteAmphiphile } from "./Dis1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 423 — « Dissoudre : solvants et solubilité » (première STL, PCM, Constitution de la matière, Solvants et solutés).
//  Parcours 1 « Solvants et dissolution » : solvants polaires et apolaires, dissolution d'un solide ionique (solvatation), équation et bilan, solide moléculaire, amphiphile.
//  Parcours 2 « Solubilité, température et pH » : solubilité massique et molaire, solution saturée, influence de la température (nitrate de potassium), influence du pH (acide salicylique).
//  Capacités visées (jamais affichées) : parties « Solvants usuels, dissolution, bilan de matière » et « Solubilité, solution saturée, influence du pH et de la température »
//  du programme de PCM de 1STL (annexe 3). Notions de la séquence 2 du Moodle PCM 1STL de Montpellier, sans ses situations, espèces ni valeurs
//  (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = D.NB, nb = D.nbf;
const SIM_ID = 423, CLES = ['dis1-guide-p1', 'dis1-guide-p2'];
declarerDefis(SIM_ID, [['sature', 'Saturée ou non ?'], ['solvant', 'Quel solvant ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const ent = v => String(Math.round(v));
const Tableau = ({ lignes, titre }) => <div style={{ ...styleBoite, padding: 8, maxWidth: 440, margin: '0 auto' }}>
  {titre && <div style={{ fontWeight: 700, fontSize: 14.5, color: KIT.txt, marginBottom: 6 }}>{titre}</div>}
  {lignes.map(([a, b]) => <div key={a} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, padding: '5px 0', borderTop: `1px solid ${KIT.bord}`, fontSize: 14.5 }}><span>{a}</span><strong>{b}</strong></div>)}
</div>;
const sKN = D.sKNO3(20), sM = sKN * 10, sMol = sM / D.KNO3.M, dep = D.etat(50, 100, 20).depot, crist = D.cristaux(100, 60, 20);

// ---------- exploration ----------
function Exploration() {
  const [ong, setOng] = useState('diss'), [sid, setSid] = useState('kcl'), [svid, setSvid] = useState('eau'), [hy, setHy] = useState(true), [n, setN] = useState(0.02);
  const [T, setT] = useState(20), [m, setM] = useState(50), [pH, setPH] = useState(2);
  const s = D.solute(sid), sv = D.solvant(svid), ok = D.sedissout(s, sv), e = D.etat(m, 100, T);
  // animation de la dissolution : t de 0 à 1 en 6 s (les ions quittent le solide un à un, puis l'eau les entoure)
  const [tAnim, setTAnim] = useState(1), raf = useRef(0);
  const lancer = () => { cancelAnimationFrame(raf.current); const t0 = performance.now(); const pas = now => { const u = Math.min(1, (now - t0) / 6000); setTAnim(u); if (u < 1) raf.current = requestAnimationFrame(pas); }; setTAnim(0); raf.current = requestAnimationFrame(pas); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const arret = () => { cancelAnimationFrame(raf.current); setTAnim(1); };
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{[['diss', 'Dissolution'], ['sat', 'Saturation et température'], ['ph', 'Influence du pH']].map(([k, l]) => <button key={k} role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={stylePetitBouton(ong === k, BLEU)}>{l}</button>)}</div>
      {ong === 'diss' && <div className="dis1-ex">
        <div style={{ ...styleBoite, padding: 6 }}><Dissolution soluteId={sid} solvantId={svid} hydrat={hy} t={tAnim} />
          {ok && <div style={{ textAlign: 'center', margin: '4px 0' }}><button onClick={lancer} disabled={tAnim < 1} style={{ ...stylePetitBouton(true, '#0369a1'), minHeight: 42 }}>{tAnim < 1 ? 'Dissolution en cours…' : '▶ Voir la dissolution pas à pas'}</button></div>}
          {ok && s.ionique && <Chips items={D.concentrationsIons(s, n, 0.25).map(([io, c]) => [`[${io}] (mol/L)`, nb(c, 3), BLEU])} />}</div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Soluté" valeur={sid} onChange={v => { arret(); setSid(v); }} options={D.SOLUTES.map(x => [x.id, `${x.f} : ${x.nom}`])} />
          <Choix nom="Solvant" valeur={svid} onChange={v => { arret(); setSvid(v); }} options={D.SOLVANTS.map(x => [x.id, `${x.nom} (${x.peuPolaire ? 'peu polaire, non miscible à l’eau' : x.polaire ? 'polaire' : 'apolaire'})`])} />
          {s.ionique && svid === 'eau' && <button onClick={() => setHy(v => !v)} aria-pressed={hy} style={stylePetitBouton(hy, '#ef4444')}>Molécules d’eau autour des ions</button>}
          <div style={{ fontSize: 14, color: KIT.txt }}>Équation : <strong style={{ whiteSpace: 'nowrap' }}>{s.eq}</strong></div>
          {s.ionique && <Curseur nom="Quantité dissoute dans 250 mL" valeur={n} onChange={setN} min={0.005} max={0.1} pas={0.005} unite={`${NB}mol`} decimales={3} couleur="#ea580c" />}
        </div></div>}
      {ong === 'sat' && <div className="dis1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}><CourbeKNO3 T={T} m={m} /><BecherKNO3 m={m} T={T} />
          <Chips items={[['s (g/100 mL)', nb(D.sKNO3(T), 1), BLEU], ['dissous (g)', nb(e.dissous, 1), '#15803d'], ['au fond (g)', nb(e.depot, 1), '#b91c1c']]} /></div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Température de l’eau" valeur={T} onChange={setT} min={0} max={80} pas={1} unite="°C" decimales={0} couleur="#ef4444" />
          <Curseur nom="Masse de nitrate de potassium (dans 100 mL d’eau)" valeur={m} onChange={setM} min={5} max={170} pas={5} unite={`${NB}g`} decimales={0} couleur="#ea580c" />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Le losange marque votre mélange : au-dessus de la courbe, la solution est saturée et du solide reste au fond.</div>
        </div></div>}
      {ong === 'ph' && <div className="dis1-ex">
        <div style={{ ...styleBoite, padding: 6 }}><CourbePH pH={pH} /><Chips items={[['s (g/L)', nb(D.sSali(pH), D.sSali(pH) < 10 ? 1 : 0), '#6d28d9'], ['forme ionique (%)', nb(100 * D.fractionBasique(pH), 0), BLEU]]} /></div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="pH de la solution" valeur={pH} onChange={setPH} min={0} max={8} pas={0.1} unite="" decimales={1} couleur="#6d28d9" />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Acide salicylique (pKa = 3,0). Au-delà de 200 g/L, la courbe est arrêtée : le modèle ne s’applique plus.</div>
        </div></div>}
    </div>);
}

export function SimulationDis1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('dis1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [Tg, setTg] = useState(20), [pHg, setPHg] = useState(1.5);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('sature');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okChauffe = !D.etat(50, 100, Tg).sature;

  const ETAPES1 = [
    { id: 'solvants', titre: 'Solvants polaires et apolaires',
      texte: <>Un <strong>solvant</strong> est le liquide dans lequel on dissout une espèce, le <strong>soluté</strong>. Un solvant est <strong>polaire</strong> si ses molécules sont polaires (liaisons polarisées, G⁺ et G⁻ distincts), <strong>apolaire</strong> sinon. Ci-contre, quatre solvants usuels du laboratoire.</>,
      tache: { type: 'qcm', q: 'Lequel de ces solvants est apolaire ?', ordreFixe: true, bonne: 3,
        options: ['L’eau, au groupe O–H', 'L’éthanol, au groupe O–H', 'L’éthanoate d’éthyle, au groupe C=O', 'L’heptane, seulement C et H'],
        expl: 'L’heptane C₇H₁₆ ne contient que des liaisons C–C et C–H, non polarisées : il est apolaire. Eau et éthanol (O–H) sont polaires ; l’éthanoate d’éthyle (C=O, C–O) est peu polaire (il ne se mélange pas à l’eau).',
        indice: 'Cherchez la molécule qui n’a aucune liaison polarisée.' } },
    { id: 'kcl', titre: 'Dissoudre un solide ionique dans l’eau',
      retenirTitre: 'Solvants', retenir: <><CarteSolvants /><ul style={ULS}><li>Solvants polaires : eau, éthanol… ; apolaires : heptane, toluène…</li><li>Un soluté se dissout bien dans un solvant qui lui ressemble.</li></ul></>,
      texte: <>On dissout du chlorure de potassium KCl dans l’eau. Le solide se <strong>disperse</strong> : ses ions K⁺ et Cl⁻ se séparent. Puis chaque ion s’entoure de molécules d’eau : c’est la <strong>solvatation</strong> (ou hydratation).</>,
      tache: { type: 'qcm', q: 'Quel atome des molécules d’eau est tourné vers un ion K⁺ ?', ordreFixe: true, bonne: 0,
        options: ['L’atome O, qui porte la charge δ−', 'Un atome H, qui porte la charge δ+', 'Indifféremment O ou H', 'Aucun : l’eau ne s’oriente pas'],
        expl: 'K⁺ est positif : il attire le côté δ− de la molécule d’eau, l’atome O. Autour de Cl⁻, ce sont les atomes H (δ+) qui se tournent vers l’ion.',
        indice: 'Des charges de signes contraires s’attirent.' } },
    { id: 'heptane', titre: 'Et dans l’heptane ?',
      texte: <>On essaie de dissoudre le même chlorure de potassium dans l’heptane (apolaire).</>,
      tache: { type: 'qcm', q: 'Pourquoi le chlorure de potassium ne se dissout-il pas dans l’heptane ?', ordreFixe: true, bonne: 2,
        options: ['L’heptane est trop dense pour les ions', 'Les ions sont trop gros pour passer entre les molécules d’heptane', 'L’heptane, apolaire, ne solvate pas les ions', 'Il faudrait chauffer l’heptane à ébullition'],
        expl: 'Les molécules d’heptane n’ont pas de charges partielles : elles ne peuvent pas solvater les ions ni compenser leur attraction mutuelle. Le cristal reste entier.',
        indice: 'Ce qui permet la solvatation, ce sont les charges partielles du solvant.' } },
    { id: 'equation', titre: 'L’équation de dissolution',
      texte: <>Le sulfate de potassium K₂SO₄ est un solide ionique formé d’ions potassium K⁺ et d’ions sulfate SO₄²⁻. On écrit sa dissolution dans l’eau avec l’état de chaque espèce : (s) solide, (aq) dissous dans l’eau.</>,
      tache: { type: 'qcm', q: 'Quelle équation modélise sa dissolution ?', ordreFixe: true, bonne: 1,
        options: ['K₂SO₄(s) → K₂⁺(aq) + SO₄²⁻(aq)', 'K₂SO₄(s) → 2 K⁺(aq) + SO₄²⁻(aq)', 'K₂SO₄(s) → K⁺(aq) + SO₄⁻(aq)', 'K₂SO₄(s) → K₂SO₄(aq), sans ions séparés'],
        expl: 'Deux ions K⁺ pour un ion SO₄²⁻ : l’équation est conservée en éléments et en charges (2 × (+1) − 2 = 0).',
        indice: 'Vérifiez que les charges se compensent de chaque côté.' } },
    { id: 'bilan', titre: 'Le bilan de matière',
      texte: <>On dissout totalement <strong>n = 0,0200{NB}mol</strong> de sulfate de potassium dans une fiole jaugée de <strong>250,0{NB}mL</strong> (équation de l’étape précédente).</>,
      tache: { type: 'num', q: 'Quelle est la concentration en ions potassium [K⁺] (en mol/L) ?', unite: 'mol/L', vrai: 0.16, tol: 0.01, cs: 3, carnet: '[K⁺]',
        calcul: () => ['Concentration en soluté apporté : c = frac(n|V) = frac(0,0200|0,2500) = 0,0800 mol/L', 'Deux K⁺ par K₂SO₄ : [K⁺] = 2c = 0,160 mol/L ; [SO₄²⁻] = c = 0,0800 mol/L'],
        pieges: [[0.08, 'C’est c, ou [SO₄²⁻] : chaque K₂SO₄ libère deux ions K⁺.', 0.01], [0.04, 'On multiplie par 2, on ne divise pas.', 0.01], [0.00016, 'Le volume doit être en litres (250,0 mL = 0,2500 L).', 0.01]],
        expl: '[K⁺] = 2 × 0,0800 = 0,160 mol/L.', indice: 'D’abord c = n sur V (en L), puis le coefficient de K⁺ dans l’équation.' } },
    { id: 'molec', titre: 'Un solide moléculaire',
      retenirTitre: 'Dissolution', retenir: <><CarteDissolution /><ul style={ULS}><li>Solide ionique : dispersion des ions puis solvatation.</li><li>Équation et bilan : chaque ion a sa concentration (coefficients).</li></ul></>,
      texte: <>Le saccharose C₁₂H₂₂O₁₁ (le sucre de table) est un solide <strong>moléculaire</strong> : ses molécules portent de nombreux groupes –OH.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand il se dissout dans l’eau ?', ordreFixe: true, bonne: 3,
        options: ['Il libère des ions H⁺ et des ions OH⁻ dans l’eau', 'Ses molécules se cassent en atomes de C, H et O', 'Rien : un solide moléculaire est toujours insoluble', 'Ses molécules entières se dispersent dans l’eau'],
        expl: 'Les molécules restent entières : C₁₂H₂₂O₁₁(s) → C₁₂H₂₂O₁₁(aq). Leurs groupes –OH forment des liaisons hydrogène avec l’eau.',
        indice: 'Un solide moléculaire n’est pas fait d’ions.' } },
    { id: 'amphi', titre: 'Une molécule amphiphile',
      texte: <>On qualifie une espèce : <strong>hydrophile</strong> (« aime l’eau », donc lipophobe) ou <strong>hydrophobe</strong> (lipophile, « aime les graisses »). L’ion laurate (ci-contre), présent dans les savons, possède une longue chaîne carbonée et une tête carboxylate COO⁻ : il est <strong>amphiphile</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle partie de l’ion laurate est hydrophile ?', ordreFixe: true, bonne: 1,
        options: ['La longue chaîne carbonée', 'La tête carboxylate chargée COO⁻', 'Les deux parties à égalité', 'Aucune : l’ion est hydrophobe'],
        expl: 'La tête ionique COO⁻ interagit fortement avec l’eau (hydrophile) ; la chaîne carbonée, apolaire, est hydrophobe (lipophile). Les deux à la fois : amphiphile.',
        indice: 'Quelle partie est chargée ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Amphiphile', retenir: <><CarteAmphiphile /><ul style={ULS}><li>Hydrophile = lipophobe ; hydrophobe = lipophile.</li><li>Amphiphile : une partie hydrophile et une partie hydrophobe.</li></ul></>,
      texte: <>Vous savez classer des solvants, décrire la dissolution d’un solide ionique (dispersion, solvatation) ou moléculaire, écrire l’équation de dissolution et faire le bilan de matière, et employer les mots hydrophile, hydrophobe, lipophile, lipophobe et amphiphile. Parcours suivant : « 2. Solubilité, température et pH ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'smass', titre: 'La solubilité',
      texte: <>La <strong>solubilité</strong> s d’une espèce est la quantité maximale qu’on peut dissoudre par litre de solution (on assimile ici le volume de la solution à celui de l’eau). À 20{NB}°C, on peut dissoudre au plus <strong>31,6{NB}g</strong> de nitrate de potassium KNO₃ dans <strong>100{NB}mL</strong> d’eau.</>,
      tache: { type: 'num', q: 'Quelle est sa solubilité massique s (en g/L) ?', unite: 'g/L', vrai: sM, tol: 0.01, affiche: ent, cs: 3, carnet: 'solubilité massique de KNO₃ à 20 °C',
        calcul: () => ['100 mL = 0,100 L', 's = frac(31,6|0,100) = 316 g/L'],
        pieges: [[31.6, 'C’est la masse pour 100 mL : rapportez-la à 1 L.', 0.01], [3.16, 'Pour 1 L (10 fois plus que 100 mL), on multiplie par 10.', 0.01]],
        expl: 's = 316 g/L.', indice: 'Combien de fois 100 mL dans 1 L ?' } },
    { id: 'smol', titre: 'Solubilité molaire',
      texte: <>La solubilité molaire s’exprime en mol/L. La masse molaire de KNO₃ vaut M = 101,1{NB}g/mol ; sa solubilité massique est 316{NB}g/L (étape précédente).</>,
      tache: { type: 'num', q: 'Quelle est sa solubilité molaire (en mol/L) ?', unite: 'mol/L', vrai: sMol, tol: 0.01, cs: 3, carnet: 'solubilité molaire de KNO₃',
        calcul: () => ['s(molaire) = frac(s(massique)|M) = frac(316|101,1)', `= ${nb(sMol, 2)} mol/L`],
        pieges: [[sM * D.KNO3.M, 'On divise par la masse molaire, on ne multiplie pas.', 0.01], [D.KNO3.M / sM, 'Fraction renversée : g/L divisés par g/mol donnent des mol/L.', 0.01]],
        expl: `${nb(sMol, 2)} mol/L.`, indice: 'g/L divisés par g/mol : mol/L.' } },
    { id: 'sature', titre: 'Une solution saturée',
      texte: <>On verse <strong>50{NB}g</strong> de nitrate de potassium dans 100{NB}mL d’eau à 20{NB}°C et on agite longuement (ci-contre).</>,
      tache: { type: 'qcm', q: 'Que peut-on dire du mélange obtenu ?', ordreFixe: true, bonne: 2,
        options: ['Tout finit par se dissoudre, il suffit d’attendre assez', 'Rien ne se dissout : 50 g, c’est beaucoup trop', 'La solution est saturée : du solide reste au fond', 'Le solide se transforme en un autre corps'],
        expl: 'Au plus 31,6 g se dissolvent dans 100 mL à 20 °C : la solution est saturée et l’excès reste solide au fond.',
        indice: 'Comparez 50 g à la masse maximale dissoute dans 100 mL.' } },
    { id: 'depot', titre: 'La masse non dissoute',
      texte: <>Toujours 50{NB}g de nitrate de potassium dans 100{NB}mL d’eau à 20{NB}°C (au plus 31,6{NB}g dissous).</>,
      tache: { type: 'num', q: 'Quelle masse de solide reste au fond (en g) ?', unite: 'g', vrai: dep, tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'masse au fond à 20 °C',
        calcul: () => ['Masse dissoute au maximum : 31,6 g', 'Masse au fond : 50 − 31,6 = 18,4 g'],
        pieges: [[31.6, 'C’est la masse dissoute : la masse au fond est ce qui dépasse.', 0.01], [50, 'Une partie se dissout.', 0.01]],
        expl: '18,4 g restent au fond.', indice: 'Masse versée moins masse maximale dissoute.' } },
    { id: 'chauffe', titre: 'Chauffer pour dissoudre',
      retenirTitre: 'Solubilité', retenir: <><CarteSolubilite /><ul style={ULS}><li>Solubilité : maximum dissous par litre ; au-delà, solution saturée.</li><li>s molaire = s massique divisée par M.</li></ul></>,
      texte: <>La solubilité dépend de la <strong>température</strong>. Chauffez le mélange (50{NB}g dans 100{NB}mL) avec le curseur jusqu’à ce que tout le solide se dissolve, et repérez la température sur la courbe.<div style={{ marginTop: 8 }}><Curseur nom="Température" valeur={Tg} onChange={setTg} min={0} max={80} pas={1} unite="°C" decimales={0} couleur="#ef4444" /></div></>,
      tache: { type: 'action', ok: okChauffe, consigne: okChauffe ? `✓ À ${Tg} °C, s = ${nb(D.sKNO3(Tg), 1)} g pour 100 mL : les 50 g sont dissous.` : 'Augmentez la température.', attente: null } },
    { id: 'cristaux', titre: 'Refroidir : des cristaux',
      texte: <>On prépare une solution saturée de nitrate de potassium dans 100{NB}mL d’eau à 60{NB}°C (s = 110{NB}g pour 100{NB}mL), puis on la refroidit à 20{NB}°C (s = 31,6{NB}g pour 100{NB}mL).</>,
      tache: { type: 'num', q: 'Quelle masse de cristaux apparaît (en g) ?', unite: 'g', vrai: crist, tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'cristaux formés en refroidissant',
        calcul: () => ['Dissous à 60 °C : 110 g ; dissous au plus à 20 °C : 31,6 g', 'Cristaux : 110 − 31,6 = 78,4 g'],
        pieges: [[31.6, 'C’est ce qui reste dissous à 20 °C.', 0.01], [110, 'Une partie reste dissoute à 20 °C.', 0.01]],
        expl: '78,4 g de cristaux : c’est le principe d’une recristallisation.', indice: 'Différence des masses maximales dissoutes aux deux températures.' } },
    { id: 'ph', titre: 'L’influence du pH',
      texte: <>L’acide salicylique (pKa = 3,0) est peu soluble dans l’eau. Faites varier le pH : la courbe donne sa solubilité totale (forme acide et ion salicylate).<div style={{ marginTop: 8 }}><Curseur nom="pH" valeur={pHg} onChange={setPHg} min={0} max={8} pas={0.1} unite="" decimales={1} couleur="#6d28d9" /></div></>,
      tache: { type: 'qcm', q: 'Dans quelle solution l’acide salicylique est-il le plus soluble ?', ordreFixe: true, bonne: 3,
        options: ['À pH 1, très acide', 'À pH 3, égal au pKa', 'La solubilité ne dépend pas du pH', 'À pH 6, au-dessus du pKa'],
        expl: 'Quand pH > pKa, la forme basique (ion salicylate) prédomine ; elle est bien plus soluble : la solubilité totale augmente fortement.',
        indice: 'Quelle forme prédomine quand le pH dépasse le pKa ?' } },
    { id: 'pourquoi', titre: 'Pourquoi le pH compte',
      texte: <>La forme acide de l’acide salicylique est une molécule neutre ; sa forme basique est un ion (charge négative).</>,
      tache: { type: 'qcm', q: 'Pourquoi la forme basique est-elle plus soluble dans l’eau ?', ordreFixe: true, bonne: 0,
        options: ['Chargée, elle est solvatée par l’eau polaire', 'Elle est plus légère et plus petite que la forme acide', 'Elle forme des liaisons covalentes avec l’eau', 'Elle est apolaire, comme les molécules d’eau'],
        expl: 'Un ion est solvaté par l’eau (interactions avec les charges partielles des molécules d’eau) : il est hydrophile. La molécule neutre est plus hydrophobe.',
        indice: 'Repensez à la solvatation des ions du parcours 1.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Température et pH', retenir: <><CartePHT /><ul style={ULS}><li>La solubilité augmente le plus souvent avec la température.</li><li>pH : la forme ionique d’une espèce est plus soluble dans l’eau.</li></ul></>,
      texte: <>Vous savez définir et calculer une solubilité massique et molaire, dire si une solution est saturée, prévoir l’effet d’un chauffage ou d’un refroidissement et interpréter l’effet du pH. En exploration, comparez solutés et solvants, températures et pH ; en défi, prévoyez une saturation ou choisissez un solvant.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(d => (t === 'sature' ? { genre: 'sature', ...D.tirageDefi(), verifie: false, corr: false } : { genre: 'solvant', ...D.tirageSolvant(Math.random, d && d.genre === 'solvant' ? d.k : null), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'solvants') return <Tableau titre="Quatre solvants du laboratoire" lignes={D.SOLVANTS.filter(s => ['eau', 'ethanol', 'acetEth', 'heptane'].includes(s.id)).map(s => [s.nom, s.f])} />;
      if (idE === 'kcl') return b(<Dissolution soluteId="kcl" solvantId="eau" hydrat legende={false} label="Chlorure de potassium dans l’eau : ions K⁺ et Cl⁻ dispersés, chacun entouré de molécules d’eau (atome O en rouge, atomes H en blanc)." />);
      if (idE === 'heptane') return b(<Dissolution soluteId="kcl" solvantId="heptane" />);
      if (idE === 'equation') return b(<Dissolution soluteId="k2so4" solvantId="eau" hydrat={false} label="Sulfate de potassium dissous dans l’eau : ions potassium et ions sulfate dispersés." />);
      if (idE === 'bilan') return b(<Dissolution soluteId="k2so4" solvantId="eau" hydrat={false} label="Sulfate de potassium dissous dans l’eau : ions potassium et ions sulfate dispersés." />);
      if (idE === 'molec') return b(<Dissolution soluteId="saccharose" solvantId="eau" hydrat={false} label="Saccharose dans l’eau." />);
      return b(<Amphiphile legendes={idE !== 'amphi'} label={idE === 'amphi' ? 'Ion laurate : une longue chaîne carbonée en zigzag et une tête carboxylate COO⁻.' : undefined} />);
    }
    if (idE === 'smass' || idE === 'smol') return b(<BecherKNO3 m={30} T={20} label="Nitrate de potassium dissous dans 100 mL d’eau à 20 °C." />);
    if (idE === 'sature') return b(<BecherKNO3 m={50} T={20} voir="rien" label="50 g de nitrate de potassium agités longuement dans 100 mL d’eau à 20 °C." />);
    if (idE === 'depot') return b(<BecherKNO3 m={50} T={20} voir="depot" label="Mélange de 50 g de nitrate de potassium et 100 mL d’eau à 20 °C : du solide reste au fond." />);
    if (idE === 'chauffe') return b(<><CourbeKNO3 T={Tg} m={50} /><BecherKNO3 m={50} T={Tg} /></>);
    if (idE === 'cristaux') return b(<CourbeKNO3 T={60} label="Courbe de solubilité du nitrate de potassium en fonction de la température." />);
    if (idE === 'ph' || idE === 'pourquoi') return b(<CourbePH pH={pHg} />);
    return b(<CourbeKNO3 T={20} />);
  }

  // ---------- défis ----------
  const verifier = () => {
    const dq = defi.genre === 'sature' ? D.diagDefi(defi, lireNombre(defi.depotRep)) : D.diagSolvant(defi);
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'sature' ? noterA : noterB)(dq.ok);
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const eD = defi && defi.genre === 'sature' ? D.etat(defi.m, defi.V, defi.T) : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['sature', 'Saturée ou non ?'], ['solvant', 'Quel solvant ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'sature' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : saturée ou non ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On verse <strong>{defi.m}{NB}g</strong> de nitrate de potassium dans <strong>{defi.V}{NB}mL</strong> d’eau à <strong>{defi.T}{NB}°C</strong> et on agite longuement. Lisez la solubilité sur la courbe ci-contre.</div>
      <Choix nom="La solution est-elle saturée ?" valeur={defi.rep} onChange={v => maj({ rep: v })} options={[['', 'choisir…'], ['sature', 'oui, du solide reste au fond'], ['non', 'non, tout se dissout']]} />
      {defi.rep === 'sature' && <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, marginTop: 8 }}>Masse au fond : <input value={defi.depotRep} onChange={ev => maj({ depotRep: ev.target.value })} inputMode="decimal" aria-label="Masse de solide au fond, en grammes" style={{ ...sel, width: 110 }} /> g</label>}
      <IndiceDefi>Lisez s sur la courbe (g pour 100 mL), calculez la masse maximale pour {defi.V} mL, puis comparez à {defi.m} g. Lecture à quelques grammes près.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : quel solvant ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Pour dissoudre : <strong>{D.SOLUTES_DEFI[defi.k].nom}</strong>, quel solvant choisir ?</div>
      <Choix nom="Solvant" valeur={defi.rep} onChange={v => maj({ rep: v })} options={[['', 'choisir…'], ['eau', 'eau (polaire)'], ['heptane', 'heptane (apolaire)']]} />
      <IndiceDefi>Le soluté est-il ionique ou porte-t-il des groupes polaires (–OH, –NH₂, C=O) ? Ou n’est-il fait que de chaînes carbonées ?</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && defi.genre === 'sature' && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && eD && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      À {defi.T}{NB}°C, s = {nb(D.sKNO3(defi.T), 1)}{NB}g pour 100{NB}mL, soit {nb(eD.max, 1)}{NB}g au plus dans {defi.V}{NB}mL. {eD.depot > 0 ? <>Saturée : {defi.m} − {nb(eD.max, 1)} = <strong>{nb(eD.depot, 1)}{NB}g</strong> au fond.</> : <>Non saturée : tout se dissout.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'sature' ? <CourbeKNO3 T={defi.T} label="Courbe de solubilité du nitrate de potassium (g pour 100 mL d’eau) en fonction de la température." /> : <Dissolution soluteId="kcl" solvantId="eau" hydrat label="Rappel : dans l’eau, les ions sont entourés de molécules d’eau orientées." />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Solubilités</strong> : valeurs de tables arrondies (tables en g pour 100 g d’eau ; 100 g d’eau ≈ 100 mL), exprimées pour 100 mL ou 1 L d’<strong>eau</strong> ; on assimile le volume de la solution à celui de l’eau (approximation d’autant moins bonne que la solution est concentrée).</li>
      <li><strong>Courbe du nitrate de potassium</strong> : points de table tous les 10 °C, reliés par des segments ; lectures à quelques grammes près.</li>
      <li><strong>Influence du pH</strong> : on suppose que seule la forme acide a une solubilité limitée (2,2 g/L à 25 °C) et que la forme ionique reste dissoute ; le modèle est arrêté à 200 g/L.</li>
      <li><strong>Dissolution</strong> : schéma qualitatif (nombre et taille des ions et des molécules d’eau non à l’échelle).</li>
      <li><strong>Polarité des solvants</strong> : classement qualitatif ; certains solvants sont « peu polaires » (éthanoate d’éthyle, dichlorométhane) : ils ne se mélangent pas à l’eau.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Le saccharose se dissout-il dans l’eau ? dans le toluène ? dans le dichlorométhane ?</li>
        <li>À quelle température faut-il chauffer pour dissoudre 100 g de nitrate de potassium dans 100 mL d’eau ?</li>
        <li>De combien la solubilité de l’acide salicylique est-elle multipliée entre pH 3 et pH 4 ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Solvant polaire pour un soluté ionique ou polaire ; apolaire pour un soluté apolaire.</li>
        <li>Solide ionique : dispersion puis solvatation ; équation et bilan avec les coefficients.</li>
        <li>Solubilité massique (g/L) et molaire (mol/L) ; au-delà : solution saturée.</li>
        <li>Solubilité : souvent croissante avec T ; plus grande pour la forme ionique d’une espèce.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .dis1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .dis1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .dis1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .dis1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .dis1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Dissoudre : solvants et solubilité</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Choisir un <strong>solvant</strong>, décrire une <strong>dissolution</strong> et son bilan ; mesurer la <strong>solubilité</strong>, reconnaître une solution <strong>saturée</strong> et l’effet de la <strong>température</strong> et du <strong>pH</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Solvants et dissolution'], [2, '2. Solubilité, température et pH']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`dis1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'sature' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration />
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
