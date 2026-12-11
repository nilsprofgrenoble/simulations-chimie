import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE, Frac, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as S from "./sol1Modele";
import { Noyau, Preparation, Dilution, Gamme, Balance, CarteIsotopes, CarteQuantite, CarteConcentration, CarteDilution, CarteGamme } from "./Sol1Scene";
import { Chips, StyleAnim } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 420 — « Préparer une solution : masse molaire, quantité de matière, concentration » (première STL, PCM, Constitution de la matière, Solvants et solutés).
//  Parcours 1 « De l'atome à la quantité de matière » : noyau et isotopes (cuivre), masse molaire d'un élément et d'une espèce, n = m / M, pureté, masse et quantité d'un liquide (densité).
//  Parcours 2 « Dissoudre, diluer, gamme étalon » : c = n / V, ions d'un solide ionique, protocole de dissolution, masse à peser, dilution (volume de mère, verrerie), gamme étalon, encadrement.
//  Capacités visées (jamais affichées) : partie « Isotopes, masse molaire, masse volumique, densité, pureté, quantité de matière, concentration, dilution » du programme de PCM de 1STL (annexe 3).
//  Notions de la séquence 2 du Moodle PCM 1STL de Montpellier, sans ses situations, espèces ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = S.NB, ec = S.ecrit, nb = S.nbf;
const SIM_ID = 420, CLES = ['sol1-guide-p1', 'sol1-guide-p2'];
declarerDefis(SIM_ID, [['masse', 'Quelle masse peser ?'], ['dil', 'Choisir la verrerie d’une dilution']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);
const KMN = S.solute('kmno4'), NA2 = S.solute('na2so4');
const M_KMN = S.M(KMN), M_CU = S.masseMolaireMoyenne(S.CUIVRE.isotopes);
const M_NA2CO3 = 106.0, M_ETH = S.masseMolaire({ C: 2, H: 6, O: 1 });
const m1 = 0.395, n1 = m1 / M_KMN;
const m_carb = 5.30, p_carb = 0.98, n_carb = m_carb * p_carb / M_NA2CO3;
const V_eth = 25.0, d_eth = 0.789, m_eth = S.masseLiquide(d_eth, V_eth), m_eth3 = Math.round(m_eth * 10) / 10, n_eth = m_eth3 / M_ETH;
const c_p2 = n1 / 0.250;
const c_mas = 2.0e-2, V_mas = 0.100, m_mas = S.masseAPeser(c_mas, V_mas, M_KMN);
const C_MERE = 1.0e-3, CIBLES = [1e-4, 2e-4, 3e-4, 4e-4, 5e-4], V_FIL = 50;
const X_INC = 3.4e-4;
const Tableau = ({ lignes, titre }) => <div style={{ ...styleBoite, padding: 8 }}>
  {titre && <div style={{ fontWeight: 700, fontSize: 14.5, color: KIT.txt, marginBottom: 6 }}>{titre}</div>}
  {lignes.map(([a, b]) => <div key={a} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, padding: '5px 0', borderTop: `1px solid ${KIT.bord}`, fontSize: 14.5 }}><span>{a}</span><strong>{b}</strong></div>)}
</div>;

// ---------- exploration ----------
function Exploration() {
  const [sid, setSid] = useState('kmno4'), [m, setM] = useState(0.40), [V, setV] = useState(250), [etape, setEtape] = useState(4), [touche, setTouche] = useState(false);
  const [Vp, setVp] = useState(10), [Vf, setVf] = useState(100);
  const [ouv, setOuv] = useState({ sol: true, dil: false });
  const s = S.solute(sid), Mm = S.M(s), n = m / Mm, c = n / (V / 1000), cf = c * Vp / Vf;
  useEffect(() => {
    if (etape >= 4) return undefined;
    const t = setTimeout(() => setEtape(e => Math.min(4, e + 1)), reduitMouvement() ? 10 : 950);
    return () => clearTimeout(t);
  }, [etape]);
  const preparer = () => { setTouche(true); setEtape(reduitMouvement() ? 4 : 0); };
  return (
    <div className="sol1-ex">
      <div style={{ ...styleBoite, padding: 6 }}>
        <Preparation s={s} m={m} V={V} c={c} etape={etape} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 8px' }}>
          <span style={{ fontSize: 13.5, color: KIT.txt2, flex: '1 1 220px' }}>{touche ? 'Changez la masse ou la fiole, puis relancez la préparation.' : <><span className="sol1-pulse" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#ea580c', marginRight: 6 }} />Cliquez sur « Préparer » pour voir les cinq gestes d’une dissolution.</>}</span>
          <button onClick={preparer} style={stylePetitBouton(false, BLEU)}>▶ Préparer</button>
        </div>
        <Chips items={[['M (g/mol)', nb(Mm, 1), '#0f172a'], ['n (mol)', ec(n, 3), '#7c3aed'], ['c (mol/L)', ec(c, 3), BLEU], ...s.ions.slice(0, 2).map(([io, k]) => [`[${io}] (mol/L)`, ec(c * k, 3), '#b45309'])]} />
        <div style={{ ...styleBoite, padding: 6, marginTop: 10 }}>
          <Dilution s={s} cm={c} Vp={Vp} Vf={Vf} />
          <Chips items={[['facteur F', nb(Vf / Vp, Vf % Vp ? 1 : 0), '#0f172a'], ['c fille (mol/L)', ec(cf, 3), BLEU]]} />
        </div>
      </div>
      <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', alignSelf: 'start' }}>
        <Section titre={`Dissolution · ${s.f} · ${nb(m, 2)}${NB}g · ${V}${NB}mL`} ouvert={ouv.sol} onBascule={() => setOuv(o => ({ ...o, sol: !o.sol }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Soluté" valeur={sid} onChange={v => { setSid(v); setTouche(true); setM(v === 'kmno4' ? 0.40 : v === 'tartra' ? 0.05 : 1.5); }} options={S.SOLUTES.map(x => [x.id, `${x.f} : ${x.nom}`])} />
            <Curseur nom="Masse pesée" valeur={m} onChange={v => { setM(v); setTouche(true); }} min={sid === 'tartra' || sid === 'kmno4' ? 0.01 : 0.05} max={sid === 'tartra' ? 0.5 : sid === 'kmno4' ? 2 : 20} pas={sid === 'tartra' || sid === 'kmno4' ? 0.01 : 0.05} unite={`${NB}g`} decimales={2} couleur="#ea580c" />
            <Choix nom="Fiole jaugée" valeur={V} onChange={v => { setV(Number(v)); setTouche(true); }} options={S.VERRERIE.fioles.map(v => [v, `${v},0 mL`])} />
            <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Dissolution : <strong style={{ whiteSpace: 'nowrap' }}>{s.eq}</strong></div>
            <div style={{ fontSize: 13, color: KIT.txt2 }}>La couleur de la solution est d’autant plus intense que la concentration est grande (solutions colorées seulement).</div>
          </div>
        </Section>
        <Section titre={`Dilution · ${Vp}${NB}mL dans ${Vf}${NB}mL`} ouvert={ouv.dil} onBascule={() => setOuv(o => ({ ...o, dil: !o.dil }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Pipette jaugée (mère prélevée)" valeur={Vp} onChange={v => setVp(Number(v))} options={S.VERRERIE.pipettes.map(v => [v, `${v},0 mL`])} />
            <Choix nom="Fiole jaugée (fille)" valeur={Vf} onChange={v => setVf(Number(v))} options={S.VERRERIE.fioles.filter(f => f > Vp).map(v => [v, `${v},0 mL`])} />
            <div style={{ fontSize: 13, color: KIT.txt2 }}>La solution mère est celle préparée ci-dessus.</div>
          </div>
        </Section>
      </div>
    </div>);
}

export function SimulationSol1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('sol1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [r, setR] = useState({ etape: 0, vg: ['', '', '', '', ''] });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('masse');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const vgOk = r.vg.map((v, i) => (v === '' ? null : Math.abs(C_MERE * Number(v) / V_FIL - CIBLES[i]) < 1e-9));
  const okGamme = vgOk.every(v => v === true), okProto = r.etape >= 4;

  const ETAPES1 = [
    { id: 'noyau', titre: 'Le noyau d’un atome de cuivre',
      texte: <>Le noyau d’un atome contient des <strong>protons</strong> et des <strong>neutrons</strong> (les nucléons). On l’écrit <strong>ᴬ<sub>Z</sub>X</strong> : <strong>Z</strong> (numéro atomique) est le nombre de protons, <strong>A</strong> (nombre de masse) le nombre de nucléons. Le cuivre 65 s’écrit ⁶⁵<sub>29</sub>Cu.</>,
      tache: { type: 'num', q: 'Combien de neutrons contient ce noyau ?', unite: 'neutrons', vrai: 36, tol: 0.001, affiche: v => nb(v, 0), cs: 2, carnet: 'neutrons du cuivre 65',
        calcul: () => ['Nombre de neutrons = A − Z', '= 65 − 29 = 36'], pieges: [[65, 'C’est A, le nombre de nucléons (protons et neutrons ensemble).', 0.001], [29, 'C’est Z, le nombre de protons.', 0.001], [94, 'On soustrait Z à A, on ne les ajoute pas.', 0.001]],
        expl: 'A − Z = 65 − 29 = 36 neutrons.', indice: 'Nucléons = protons + neutrons.' } },
    { id: 'isotope', titre: 'Deux isotopes',
      texte: <>Le cuivre naturel contient aussi des atomes de cuivre 63, ⁶³<sub>29</sub>Cu, dont le noyau est dessiné ici.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des noyaux ⁶³Cu et ⁶⁵Cu ?', ordreFixe: true, bonne: 2,
        options: ['Ce sont deux éléments chimiques différents', 'Ils ont le même nombre de neutrons mais pas de protons', 'Ce sont des isotopes : même Z, A différents', 'Ils ont la même masse'],
        expl: 'Même nombre de protons (Z = 29) : même élément, le cuivre. Ils diffèrent par le nombre de neutrons (34 et 36) : ce sont des isotopes.',
        indice: 'Qu’est-ce qui définit l’élément chimique : le nombre de protons ou de neutrons ?' } },
    { id: 'mmoy', titre: 'La masse molaire de l’élément cuivre',
      texte: <>La <strong>masse molaire</strong> M d’un élément est la masse d’une mole de ses atomes, en g/mol. On prend la masse molaire d’un isotope égale à son nombre A (en g/mol). Dans la nature, le cuivre contient <strong>69,2 %</strong> de ⁶³Cu et <strong>30,8 %</strong> de ⁶⁵Cu : M(Cu) est la moyenne pondérée par ces proportions.</>,
      tache: { type: 'num', q: 'Quelle est la masse molaire M(Cu) de l’élément cuivre (en g/mol) ?', unite: 'g/mol', vrai: M_CU, tol: 0.002, affiche: v => nb(v, 1), cs: 3, carnet: 'M(Cu)',
        calcul: () => ['M(Cu) = 0,692 × 63 + 0,308 × 65', '= 43,60 + 20,02 = 63,6 g/mol'],
        pieges: [[64, 'C’est la moyenne simple de 63 et 65 : il faut tenir compte des proportions.', 0.003], [6362, 'Les pourcentages s’utilisent divisés par 100 (69,2 % = 0,692).', 0.003]],
        expl: 'M(Cu) = 0,692 × 63 + 0,308 × 65 ≈ 63,6 g/mol. Le tableau périodique donne 63,5 g/mol : l’écart vient de l’approximation « masse molaire d’un isotope = A ».', indice: 'Moyenne pondérée : chaque A multiplié par sa proportion (en fraction), puis on additionne.' } },
    { id: 'mesp', titre: 'La masse molaire d’une espèce',
      retenirTitre: 'Isotopes et masse molaire', retenir: <><CarteIsotopes /><ul style={ULS}><li>Isotopes : même Z, A différents ; A − Z neutrons.</li><li>M d’un élément : moyenne des isotopes pondérée par leurs abondances.</li></ul></>,
      texte: <>La masse molaire d’une espèce est la somme des masses molaires des atomes de sa formule. Le <strong>permanganate de potassium</strong> a pour formule KMnO₄. Données : M(K) = 39,1 ; M(Mn) = 54,9 ; M(O) = 16,0 (g/mol).</>,
      tache: { type: 'num', q: 'Quelle est la masse molaire M(KMnO₄) (en g/mol) ?', unite: 'g/mol', vrai: M_KMN, tol: 0.002, affiche: v => nb(v, 1), cs: 3, carnet: 'M(KMnO₄)',
        calcul: () => ['M(KMnO₄) = M(K) + M(Mn) + 4 × M(O)', '= 39,1 + 54,9 + 4 × 16,0 = 158,0 g/mol'],
        pieges: [[110, 'Il y a quatre atomes d’oxygène : 4 × 16,0.', 0.003]],
        expl: 'M = 39,1 + 54,9 + 64,0 = 158,0 g/mol.', indice: 'Chaque atome compte autant de fois que l’indice qui le suit.' } },
    { id: 'nm', titre: 'Masse et quantité de matière',
      texte: <>On pèse <strong>m = 0,395{NB}g</strong> de permanganate de potassium (M = 158,0{NB}g/mol, valeur trouvée à l’étape précédente). La <strong>quantité de matière</strong> n (en mol) se déduit de la masse : n = <Frac haut="m" bas="M" />.</>,
      tache: { type: 'num', q: 'Quelle quantité de matière n a-t-on pesée (en mol) ?', unite: 'mol', vrai: n1, tol: 0.01, cs: 3, carnet: 'n de KMnO₄ pesée',
        calcul: () => ['n = frac(m|M) = frac(0,395|158,0)', `n = ${ec(n1, 3)} mol`],
        pieges: [[m1 * M_KMN, 'On divise la masse par la masse molaire, on ne multiplie pas.', 0.02], [M_KMN / m1, 'C’est M sur m : la fraction est renversée.', 0.02]],
        expl: `n = frac(0,395|158,0) = ${ec(n1, 3)} mol.`, indice: 'n en mol, m en g, M en g/mol.' } },
    { id: 'purete', titre: 'Un solide qui n’est pas pur',
      texte: <>Un flacon de carbonate de sodium Na₂CO₃ (M = 106,0{NB}g/mol) indique une <strong>pureté p = 98 %</strong> : 98 % de la masse est du carbonate de sodium, le reste des impuretés. On pèse <strong>m = 5,30{NB}g</strong> de ce solide.</>,
      tache: { type: 'num', q: 'Quelle quantité de carbonate de sodium contient l’échantillon (en mol) ?', unite: 'mol', vrai: n_carb, tol: 0.01, cs: 3, carnet: 'n de Na₂CO₃',
        calcul: () => ['Masse de carbonate de sodium : p × m = 0,98 × 5,30 = 5,19 g', `n = frac(p × m|M) = frac(0,98 × 5,30|106,0) = ${ec(n_carb, 3)} mol`],
        pieges: [[m_carb / M_NA2CO3, 'C’est la quantité si le solide était pur : multipliez par la pureté.', 0.008], [m_carb / M_NA2CO3 / p_carb, 'On multiplie par la pureté (0,98), on ne divise pas.', 0.008]],
        expl: `n = frac(0,98 × 5,30|106,0) = ${ec(n_carb, 3)} mol.`, indice: 'Seuls 98 % de la masse pesée sont du carbonate de sodium.' } },
    { id: 'liquide', titre: 'La masse d’un liquide',
      texte: <>Pour un liquide, on mesure plutôt un volume. La <strong>masse volumique</strong> ρ = <Frac haut="m" bas="V" /> et la <strong>densité</strong> d = <Frac haut="ρ" bas="ρ(eau)" /> (sans unité, avec ρ(eau) = 1,00{NB}g/mL) relient masse et volume. On prélève <strong>V = 25,0{NB}mL</strong> d’éthanol, de densité <strong>d = 0,789</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la masse d’éthanol prélevée (en g) ?', unite: 'g', vrai: m_eth, tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'masse d’éthanol',
        calcul: () => ['ρ = d × ρ(eau) = 0,789 × 1,00 = 0,789 g/mL', `m = ρ × V = 0,789 × 25,0 = ${nb(m_eth, 1)} g`],
        pieges: [[V_eth / d_eth, 'On multiplie le volume par la masse volumique, on ne divise pas.', 0.01], [V_eth, 'C’est le volume : 1 mL d’éthanol pèse moins de 1 g.', 0.01]],
        expl: `m = d × ρ(eau) × V = ${nb(m_eth, 1)} g.`, indice: 'm = ρ × V, avec ρ = d × ρ(eau) en g/mL et V en mL.' } },
    { id: 'nliq', titre: 'La quantité d’éthanol',
      texte: <>L’éthanol a pour formule C₂H₆O. On a prélevé m = {nb(m_eth3, 1)}{NB}g d’éthanol. Données : M(C) = 12,0 ; M(H) = 1,0 ; M(O) = 16,0 (g/mol).</>,
      tache: { type: 'num', q: 'Quelle quantité d’éthanol a-t-on prélevée (en mol) ?', unite: 'mol', vrai: n_eth, tol: 0.01, cs: 3, carnet: 'n d’éthanol',
        calcul: () => ['M(C₂H₆O) = 2 × 12,0 + 6 × 1,0 + 16,0 = 46,0 g/mol', `n = frac(m|M) = frac(${nb(m_eth3, 1)}|46,0) = ${ec(n_eth, 3)} mol`],
        pieges: [[m_eth3 / 29, 'Vérifiez M : deux C, six H, un O.', 0.02]],
        expl: `n = frac(${nb(m_eth3, 1)}|46,0) = ${ec(n_eth, 3)} mol.`, indice: 'Calculez d’abord M(C₂H₆O), puis n = m sur M.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Quantité de matière', retenir: <><CarteQuantite /><ul style={ULS}><li>n = m sur M (pureté p : n = p × m sur M).</li><li>Liquide : m = ρ × V = d × ρ(eau) × V.</li></ul></>,
      texte: <>Vous savez lire la composition d’un noyau, reconnaître des isotopes, calculer une masse molaire (élément et espèce) et une quantité de matière à partir d’une masse, d’une pureté ou d’un volume de liquide. Parcours suivant : « 2. Dissoudre, diluer, gamme étalon ».</>, tache: null },
  ];

  const ETAPES2 = [
    { id: 'conc', titre: 'La concentration en quantité de matière',
      texte: <>On dissout les {ec(n1, 3)}{NB}mol de permanganate de potassium pesées au parcours 1 dans une fiole jaugée de <strong>250,0{NB}mL</strong>. La <strong>concentration en quantité de matière</strong> du soluté est c = <Frac haut="n" bas="V" />, en mol/L, avec V le volume de la solution en litres.</>,
      tache: { type: 'num', q: 'Quelle est la concentration c de la solution (en mol/L) ?', unite: 'mol/L', vrai: c_p2, tol: 0.01, cs: 3, carnet: 'c de la solution de KMnO₄',
        calcul: () => ['V = 250,0 mL = 0,2500 L', `c = frac(n|V) = frac(${ec(n1, 3)}|0,2500) = ${ec(c_p2, 3)} mol/L`],
        pieges: [[n1 / 250, 'Le volume doit être en litres : 250,0 mL = 0,2500 L.', 0.02], [n1 * 0.25, 'On divise par le volume, on ne multiplie pas.', 0.02]],
        expl: `c = ${ec(c_p2, 3)} mol/L.`, indice: 'Convertissez 250,0 mL en litres.' } },
    { id: 'ions', titre: 'Les ions d’un solide ionique',
      texte: <>Le sulfate de sodium est un solide ionique : Na₂SO₄(s) → 2 Na⁺(aq) + SO₄²⁻(aq). On en dissout de façon à obtenir une solution de concentration en soluté apporté <strong>c = 5,0 × 10⁻²{NB}mol/L</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la concentration en ions sodium [Na⁺] (en mol/L) ?', unite: 'mol/L', vrai: 0.1, tol: 0.01, cs: 2, carnet: '[Na⁺]',
        calcul: () => ['Une mole de Na₂SO₄ libère 2 moles de Na⁺', '[Na⁺] = 2 × c = 2 × 5,0 × 10⁻² = 0,10 mol/L'],
        pieges: [[0.05, 'C’est c, ou [SO₄²⁻] : chaque Na₂SO₄ libère deux ions Na⁺.', 0.01], [0.025, 'On multiplie par 2, on ne divise pas.', 0.01]],
        expl: '[Na⁺] = 2 c = 0,10 mol/L ; [SO₄²⁻] = c = 5,0 × 10⁻² mol/L.', indice: 'Regardez le nombre devant Na⁺ dans l’équation de dissolution.' } },
    { id: 'protocole', titre: 'Préparer une solution par dissolution',
      retenirTitre: 'Concentration', retenir: <><CarteConcentration /><ul style={ULS}><li>c = n sur V, en mol/L (V en litres).</li><li>Solide ionique : chaque ion a sa concentration (coefficients de l’équation).</li></ul></>,
      texte: <>Voici les cinq gestes pour préparer une solution de concentration précise. Suivez-les un par un avec le bouton « Geste suivant » : peser sur une coupelle, transférer dans la <strong>fiole jaugée</strong> avec un entonnoir (en rinçant), remplir aux deux tiers d’eau distillée et agiter jusqu’à dissolution complète, compléter au <strong>trait de jauge</strong> (bas du ménisque sur le trait), boucher et retourner plusieurs fois.</>,
      tache: { type: 'action', ok: okProto, consigne: okProto ? '✓ La solution est prête : le volume est celui de la fiole, à la précision du trait de jauge.' : 'Cliquez sur « Geste suivant ».', attente: null } },
    { id: 'masse', titre: 'Quelle masse peser ?',
      texte: <>On veut préparer <strong>100,0{NB}mL</strong> de solution de permanganate de potassium à <strong>c = 2,00 × 10⁻²{NB}mol/L</strong> (M = 158,0{NB}g/mol).</>,
      tache: { type: 'num', q: 'Quelle masse de solide faut-il peser (en g) ?', unite: 'g', vrai: m_mas, tol: 0.01, affiche: v => nb(v, 3), cs: 3, carnet: 'masse à peser',
        calcul: () => ['n = c × V = 2,00 × 10⁻² × 0,1000 = 2,00 × 10⁻³ mol', `m = n × M = 2,00 × 10⁻³ × 158,0 = ${nb(m_mas, 3)} g`],
        pieges: [[m_mas * 1000, 'Le volume doit être en litres (100,0 mL = 0,1000 L).', 0.02], [c_mas * V_mas, 'C’est la quantité de matière en mol : multipliez par M pour avoir la masse.', 0.02]],
        expl: `m = c × V × M = ${nb(m_mas, 3)} g.`, indice: 'D’abord n = c × V (V en L), puis m = n × M.' } },
    { id: 'dilution', titre: 'Diluer une solution',
      texte: <>On dispose d’une solution <strong>mère</strong> de permanganate de potassium à <strong>c<sub>mère</sub> = 1,00 × 10⁻³{NB}mol/L</strong>. On veut <strong>50,0{NB}mL</strong> de solution <strong>fille</strong> à <strong>c<sub>fille</sub> = 1,00 × 10⁻⁴{NB}mol/L</strong>. La quantité de soluté prélevée dans la mère se retrouve dans la fille : c<sub>mère</sub> × V<sub>mère</sub> = c<sub>fille</sub> × V<sub>fille</sub>.</>,
      tache: { type: 'num', q: 'Quel volume de solution mère V_mère faut-il prélever (en mL) ?', unite: 'mL', vrai: 5, tol: 0.01, affiche: v => nb(v, 2), cs: 3, carnet: 'volume de mère',
        calcul: () => ['V_mère = frac(c_fille × V_fille|c_mère)', '= frac(1,00 × 10⁻⁴ × 50,0|1,00 × 10⁻³) = 5,00 mL'],
        pieges: [[500, 'Formule renversée : la mère est plus concentrée, on en prélève moins que le volume final.', 0.01], [0.5, 'Vérifiez les puissances de 10 : la mère est 10 fois plus concentrée que la fille.', 0.01]],
        expl: 'V_mère = 5,00 mL : facteur de dilution F = frac(c_mère|c_fille) = 10.', indice: 'La mère est 10 fois plus concentrée : on en prélève un dixième du volume final.' } },
    { id: 'pipette', titre: 'La verrerie de la dilution',
      texte: <>Il faut prélever précisément 5,00{NB}mL de solution mère, puis compléter à 50,0{NB}mL dans une fiole jaugée.</>,
      tache: { type: 'qcm', q: 'Avec quoi prélever les 5,00 mL de solution mère ?', ordreFixe: true, bonne: 1,
        options: ['Une éprouvette graduée de 10 mL', 'Une pipette jaugée de 5,00 mL', 'Un bécher de 50 mL gradué', 'Une pipette Pasteur, en comptant les gouttes'],
        expl: 'La pipette jaugée délivre un volume précis (incertitude de quelques centièmes de mL). Éprouvette et bécher sont bien moins précis ; une pipette Pasteur ne sert qu’à ajuster un niveau.',
        indice: 'Quel instrument possède un trait de jauge pour un volume unique ?' } },
    { id: 'gamme', titre: 'Une gamme étalon',
      retenirTitre: 'Dilution', retenir: <><CarteDilution /><ul style={ULS}><li>c_mère × V_mère = c_fille × V_fille ; F = frac(c_mère|c_fille) = frac(V_fille|V_mère).</li><li>Pipette jaugée pour prélever, fiole jaugée pour compléter.</li></ul></>,
      texte: <>Une <strong>gamme étalon</strong> est une série de solutions de concentrations connues. À partir de la mère à 1,00 × 10⁻³{NB}mol/L, préparez cinq solutions de 50,0{NB}mL à 1,00 ; 2,00 ; 3,00 ; 4,00 et 5,00 × 10⁻⁴{NB}mol/L : choisissez le volume de mère de chaque fiole.</>,
      tache: { type: 'action', ok: okGamme, consigne: okGamme ? '✓ Gamme prête : couleur de plus en plus intense.' : 'Choisissez les cinq volumes.', attente: okGamme ? null : vgOk.some(v => v === false) ? 'Une fiole (✗) n’a pas la bonne concentration : le volume de mère vaut la concentration voulue multipliée par 50,0 mL, divisée par 1,00 × 10⁻³ mol/L.' : null } },
    { id: 'encadrer', titre: 'Encadrer une concentration inconnue',
      texte: <>Une solution X de permanganate de potassium, de concentration inconnue, est placée à côté de la gamme, dans une fiole identique. On compare les teintes.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire de la concentration de X ?', ordreFixe: true, bonne: 3,
        options: ['Elle vaut exactement 3,00 × 10⁻⁴ mol/L, comme la fiole S3', 'Elle dépasse 5,00 × 10⁻⁴ mol/L, la plus forte de la gamme', 'On ne peut rien en dire sans une nouvelle pesée', 'Elle est comprise entre 3,00 et 4,00 × 10⁻⁴ mol/L'],
        expl: 'X est plus foncée que S3 et plus claire que S4 : sa concentration est encadrée entre 3,00 et 4,00 × 10⁻⁴ mol/L. Pour une valeur précise, on mesurerait l’absorbance au spectrophotomètre.',
        indice: 'Entre quelles fioles de la gamme se place la teinte de X ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Gamme étalon', retenir: <><CarteGamme /><ul style={ULS}><li>Gamme étalon : dilutions d’une même mère, concentrations connues.</li><li>Une solution inconnue s’encadre entre deux étalons.</li></ul></>,
      texte: <>Vous savez calculer une concentration (et celle des ions d’un solide ionique), préparer une solution par dissolution (masse à peser, gestes, fiole jaugée) ou par dilution (volume de mère, pipette jaugée) et réaliser une gamme étalon. En exploration, préparez vos propres solutions ; en défi, calculez une masse ou choisissez la verrerie d’une dilution.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'masse' ? { ...S.tirageDefiMasse(), genre: 'masse', verifie: false, corr: false } : { ...S.tirageDefiDilution(), genre: 'dil', verifie: false, corr: false });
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
      if (idE === 'noyau') return b(<Noyau Z={29} A={65} X="Cu" montrerNombres={false} label="Noyau de cuivre 65 : protons en rouge, neutrons en gris, et sa notation avec A = 65 et Z = 29." />);
      if (idE === 'isotope') return b(<Noyau Z={29} A={63} X="Cu" />);
      if (idE === 'mmoy') return <Tableau titre="Le cuivre naturel" lignes={[['⁶³Cu (A = 63)', '69,2 %'], ['⁶⁵Cu (A = 65)', '30,8 %']]} />;
      if (idE === 'mesp') return <Tableau titre="KMnO₄ : atomes de la formule" lignes={[['K (M = 39,1 g/mol)', '× 1'], ['Mn (M = 54,9 g/mol)', '× 1'], ['O (M = 16,0 g/mol)', '× 4']]} />;
      if (idE === 'nm') return b(<svg viewBox="0 -10 300 120" style={{ width: '100%', maxWidth: 360, display: 'block', margin: '0 auto' }} role="img" aria-label="Balance affichant 0,395 g de permanganate de potassium."><Balance x={150} y={40} m={m1} label="permanganate de potassium pesé" /><circle cx="150" cy="30" r="7" fill="rgb(124,58,237)" /></svg>);
      if (idE === 'purete') return b(<svg viewBox="0 -10 300 120" style={{ width: '100%', maxWidth: 360, display: 'block', margin: '0 auto' }} role="img" aria-label="Balance affichant 5,300 g de carbonate de sodium, pureté 98 %."><Balance x={150} y={40} m={m_carb} label="Na₂CO₃ à 98 % (2 % d’impuretés)" /><circle cx="150" cy="30" r="8" fill="#f8fafc" stroke="#64748b" /></svg>);
      if (idE === 'liquide' || idE === 'nliq') return b(<svg viewBox="0 -10 300 224" style={{ width: "100%", maxWidth: 360, display: "block", margin: "0 auto" }} role="img" aria-label="Éprouvette de 25,0 mL d’éthanol."><path d="M 130 20 L 130 170 Q 130 180 140 180 L 160 180 Q 170 180 170 170 L 170 20" fill="none" stroke="#64748b" strokeWidth="2.6" /><rect x="132" y="60" width="36" height="118" rx="4" fill="#e0f2fe" />{[40, 60, 80, 100, 120, 140, 160].map(y => <line key={y} x1="160" x2="170" y1={y} y2={y} stroke="#94a3b8" />)}<line x1="118" x2="182" y1="186" y2="186" stroke="#94a3b8" strokeWidth="4" /><text x="185" y="64" fontSize="14" fontWeight="700" fill="#0f172a">25,0 mL</text><text x="150" y="202" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">éthanol</text></svg>);
      if (idE === 'bilan1') return null;
      return b(<Noyau Z={29} A={65} X="Cu" />);
    }
    if (idE === 'conc') return b(<Preparation seule s={KMN} m={m1} V={250} c={c_p2} etape={4} label="Fiole jaugée de 250,0 mL contenant la solution violette de permanganate de potassium." />);
    if (idE === 'ions') return b(<svg viewBox="0 -30 420 250" style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto' }} role="img" aria-label="Bécher de solution de sulfate de sodium : les ions sodium et sulfate sont dispersés et mélangés, deux ions sodium pour un ion sulfate.">
      <path d="M 70 20 L 70 196 Q 70 208 82 208 L 338 208 Q 350 208 350 196 L 350 20" fill="none" stroke="#64748b" strokeWidth="2.6" /><rect x="72" y="44" width="276" height="162" rx="8" fill="#eff6ff" />
      {[[110, 80, 'Na⁺'], [178, 120, 'SO₄²⁻'], [240, 70, 'Na⁺'], [300, 150, 'Na⁺'], [292, 92, 'SO₄²⁻'], [116, 172, 'Na⁺'], [226, 178, 'Na⁺'], [108, 128, 'SO₄²⁻'], [318, 186, 'Na⁺']].map(([x, y, t], i) => <g key={i}><circle cx={x} cy={y} r={t === 'Na⁺' ? 17 : 23} fill={t === 'Na⁺' ? '#fde68a' : '#c7d2fe'} stroke="#64748b" /><text x={x} y={y + 5} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">{t}</text></g>)}
      <text x="210" y="34" textAnchor="middle" fontSize="13" fontWeight="600" fill="#475569">eau (molécules non dessinées)</text></svg>);
    if (idE === 'protocole') return b(<><Preparation s={KMN} m={m1} V={250} c={c_p2} etape={r.etape} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '6px 8px' }}><button onClick={() => set('etape', Math.min(4, r.etape + 1))} disabled={r.etape >= 4} style={stylePetitBouton(false, BLEU)}>Geste suivant ▶</button><button onClick={() => set('etape', 0)} style={stylePetitBouton(false, '#334155')}>Recommencer</button></div></>);
    if (idE === 'masse') return b(<Preparation s={KMN} m={0} V={100} c={c_mas} etape={0} label="Balance et fiole jaugée de 100,0 mL vide." />);
    if (idE === 'dilution') return b(<Dilution s={KMN} cm={C_MERE} Vp={null} Vf={50} label="Dilution : prélever un volume de solution mère et compléter à 50,0 mL." />);
    if (idE === 'pipette') return b(<Dilution s={KMN} cm={C_MERE} Vp={null} Vf={50} vm={`5,00${NB}mL`} label="Dilution : un volume de 5,00 mL de solution mère à prélever, puis à compléter à 50,0 mL dans une fiole jaugée." />);
    if (idE === 'gamme') return b(<><Gamme s={KMN} concs={r.vg.map(v => (v === '' ? 0 : C_MERE * Number(v) / V_FIL))} ok={vgOk} />
      <div style={{ display: 'grid', gap: 6, gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', margin: '6px 8px' }}>
        {CIBLES.map((cb, i) => <Choix key={i} nom={`S${i + 1} : ${nb(cb * 1e4, 2)}`} valeur={r.vg[i]} onChange={v => setR(o => ({ ...o, vg: o.vg.map((x, j) => (j === i ? v : x)) }))} options={[['', 'volume ?'], ...[2, 5, 10, 15, 20, 25, 30].map(v => [String(v), `${v},0 mL`])]} />)}
      </div></>);
    if (idE === 'encadrer') return b(<Gamme s={KMN} concs={CIBLES} inconnue={X_INC} />);
    return b(<Gamme s={KMN} concs={CIBLES} />);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'masse') { const dq = S.diagDefiMasse(defi, lireNombre(defi.rep)); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = S.diagDefiDilution(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const ds = defi && defi.genre === 'masse' ? S.solute(defi.s) : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['masse', 'Quelle masse ?'], ['dil', 'Quelle verrerie ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'masse' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : quelle masse peser ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On veut préparer <strong>{defi.V},0{NB}mL</strong> de solution de <strong>{ds.nom}</strong> ({ds.f}, M = {nb(S.M(ds), 1)}{NB}g/mol) à <strong>c = {ec(defi.c, 3)}{NB}mol/L</strong>{defi.p < 1 ? <>, avec un solide de <strong>pureté {nb(defi.p * 100, 0)} %</strong></> : <> (solide pur)</>}. Donnez la masse à peser avec 3 chiffres significatifs.</div>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>m = <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label="Masse à peser en grammes" style={{ ...sel, width: 120 }} /> g</label>
      <IndiceDefi>n = c × V (V en litres), puis m = n × M ; si le solide n’est pas pur, on divise par la pureté p (il faut peser un peu plus).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : la verrerie d’une dilution</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Solution mère à <strong>{ec(defi.cm, 3)}{NB}mol/L</strong>. On veut une solution fille à <strong>{ec(defi.cf, 3)}{NB}mol/L</strong>. Choisissez une pipette jaugée et une fiole jaugée qui conviennent.</div>
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        <Choix nom="Pipette jaugée" valeur={defi.pip} onChange={v => maj({ pip: v })} options={[['', 'choisir…'], ...S.VERRERIE.pipettes.map(v => [String(v), `${v},0 mL`])]} />
        <Choix nom="Fiole jaugée" valeur={defi.fiole} onChange={v => maj({ fiole: v })} options={[['', 'choisir…'], ...S.VERRERIE.fioles.map(v => [String(v), `${v},0 mL`])]} />
      </div>
      <IndiceDefi>Facteur de dilution F = c mère divisée par c fille ; il faut que le volume de la fiole divisé par celui de la pipette soit égal à F.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'masse'
        ? <>n = c × V = {ec(defi.c, 3)} × {nb(defi.V / 1000, 4)} = {ec(defi.c * defi.V / 1000, 3)}{NB}mol ; m = n × M{defi.p < 1 ? <> divisé par p</> : null} = <strong>{ec(S.vraiMasse(defi), 3)}{NB}g</strong>.</>
        : <>F = {nb(defi.cm / defi.cf, Number.isInteger(Number((defi.cm / defi.cf).toFixed(6))) ? 0 : 1)} : par exemple {S.VERRERIE.pipettes.flatMap(p => S.VERRERIE.fioles.map(f => [p, f])).filter(([p, f]) => Math.abs(defi.cm * p / f / defi.cf - 1) <= 0.005).map(([p, f]) => `${p} mL dans ${f} mL`).slice(0, 3).join(' ; ')}.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'masse'
    ? <Preparation s={ds} m={0} V={defi.V} c={defi.c} etape={0} label={`Balance et fiole jaugée de ${defi.V} mL.`} />
    : <Dilution s={KMN} cm={defi.cm} Vp={defi.pip ? Number(defi.pip) : null} Vf={defi.fiole ? Number(defi.fiole) : 100} />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Masses molaires</strong> : valeurs usuelles arrondies au dixième (H 1,0 ; C 12,0 ; N 14,0 ; O 16,0 ; Na 23,0 ; Mg 24,3 ; S 32,1 ; Cl 35,5 ; K 39,1 ; Mn 54,9 g/mol). La masse molaire d’un isotope est prise égale à son nombre de masse A en g/mol (la vraie valeur en diffère d’environ 0,1 % : on trouve ainsi M(Cu) ≈ 63,6 au lieu de 63,5 g/mol).</li>
      <li><strong>Cuivre</strong> : abondances naturelles ⁶³Cu 69,2 % et ⁶⁵Cu 30,8 % (valeurs de référence arrondies).</li>
      <li><strong>Densités à 20{NB}°C</strong> : éthanol 0,789 ; glycérol 1,26 ; éthanoate d’éthyle 0,902 ; ρ(eau) = 1,00 g/mL.</li>
      <li><strong>Dissolution</strong> supposée totale (solution non saturée) ; le volume de la solution est celui de la fiole jaugée.</li>
      <li><strong>Couleur</strong> : la teinte dessinée devient plus intense quand la concentration augmente (dessin simplifié : c’est l’absorbance, mesurée au spectrophotomètre, qui est proportionnelle à c) ; à l’œil, on ne peut qu’encadrer une concentration.</li>
      <li><strong>Verrerie</strong> : pipettes et fioles jaugées supposées exactes ; dans la réalité, chacune a une tolérance (quelques centièmes de mL pour une pipette de 5 mL).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>0,02 g de permanganate, fiole de 500 mL puis de 50 mL : comment change la couleur ? Et c ?</li>
        <li>Chlorure de magnésium : comparez [Mg²⁺] et [Cl⁻]. Pourquoi ?</li>
        <li>Diluez la solution avec une pipette de 10 mL dans une fiole de 100 mL : que vaut le facteur de dilution ?</li>
        <li>Tartrazine et permanganate : quelle masse faut-il pour que chacun donne une solution bien colorée dans 500 mL ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Isotopes : même Z, A différents ; M d’un élément = moyenne pondérée des isotopes.</li>
        <li>n = m sur M ; pureté : n = p × m sur M ; liquide : m = d × ρ(eau) × V.</li>
        <li>c = n sur V (mol/L) ; un solide ionique libère ses ions selon les coefficients de l’équation.</li>
        <li>Dilution : c_mère × V_mère = c_fille × V_fille ; pipette jaugée et fiole jaugée.</li>
        <li>Gamme étalon : solutions de concentrations connues pour encadrer une inconnue.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .sol1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .sol1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .sol1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .sol1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .sol1-ex { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); } }
        @keyframes sol1p { 0% { opacity: .9; } 70% { opacity: .1; } 100% { opacity: .9; } }
        .sol1-pulse { animation: sol1p 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .sol1-pulse { animation: none; opacity: .5; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Préparer une solution : masse molaire, quantité de matière, concentration</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Du <strong>noyau</strong> à la <strong>masse molaire</strong>, de la masse pesée à la <strong>quantité de matière</strong>, puis la <strong>concentration</strong> : préparer une solution par <strong>dissolution</strong> ou par <strong>dilution</strong>, et une <strong>gamme étalon</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. De l’atome à la quantité de matière'], [2, '2. Dissoudre, diluer, gamme étalon']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`sol1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'masse' ? suiviA : suiviB} /></div>}</div> : null}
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
