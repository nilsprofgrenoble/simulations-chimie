import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac } from "../commun";
import { TpRate } from "../TpRate";
import { JEU_1STL } from "../tpRateModele";
import { Pic } from "../Pictos";
import * as M from "./tit1Modele";
import { SchemaBurette } from "./titrageCommun";
import { PariDessine } from "../PariDessine";
import { retoursPH } from "../pariModele";
import { I as Ind, CourbePH, TableauQuantites, BarresQuantites, Histogrammes, CarteTitrage, CarteEquivalence, CarteCourbe, CarteMethodes, COUL } from "./Tit1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 411 — « Titrage direct : équivalence, courbe pH-métrique et choix de la méthode » (première STL, SPCL, Chimie et développement durable, Analyses physico-chimiques).
//  Parcours 1 « Titrer et repérer l'équivalence » : montage, réaction support, quantités et concentrations au cours du dosage, équivalence, courbe pH-métrique, V_E par la dérivée, concentration inconnue, pKa à la demi-équivalence, choix d'un indicateur.
//  Parcours 2 « Indicateur coloré ou pH-mètre ? » : dosage par changement de couleur, sources d'erreur, séries de 10 binômes, incertitude-type de type A, compatibilité, choix de la méthode.
//  Capacités visées (jamais affichées) : « Dosages directs par titrage » du programme de SPCL de 1STL (annexe 4).
//  Notions de la séquence 6 du Moodle « CDD 1ère » de Montpellier, sans ses situations, espèces ni valeurs (liste interdite : claude/suivi_voieB_1STL.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 411, CLES = ['tit1-guide-p1', 'tit1-guide-p2'];
declarerDefis(SIM_ID, [['inconnu', 'Un acide faible inconnu : V_E, concentration et pKa']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);

// Situation du parcours : détartrant à l'acide lactique dilué 10 fois, prise d'essai 10,0 mL, soude 0,100 mol/L
const LAC = M.acide('lactique');
const P0 = { Ca: 0.150, Va: 10.0, Cb: 0.100, pKa: LAC.pKa };
const VE0 = M.volumeEquivalence(P0); // 15,0 mL
const PH_DEMI = M.pH({ ...P0, Vb: VE0 / 2 }), PH_E = M.pH({ ...P0, Vb: VE0 });
const SER = M.series(VE0, 282);
// statistiques arrondies comme le tableur les affiche (moyenne et s au centième, u au centième) : tous les calculs affichés partent de ces valeurs
const arr = st => ({ n: st.n, m: Math.round(st.m * 100) / 100, s: Math.round(st.s * 100) / 100, u: Math.round(st.s / Math.sqrt(st.n) * 100) / 100 });
const ST_PH = arr(M.stats(SER.ph)), ST_IND = arr(M.stats(SER.ind));
const PHP = M.indicateur('php');
const r2 = v => Math.round(v * 100) / 100;

const equation = a => a.pKa == null ? <>H₃O⁺ + HO⁻ → 2 H₂O</> : <>{a.AH} + HO⁻ → {a.A} + H₂O</>;
function Equation({ a, Cb }) {
  return <div style={{ ...styleBoite, padding: '6px 10px', marginBottom: 10, fontSize: 17, color: KIT.txt, lineHeight: 1.5, display: 'flex', flexWrap: 'wrap', gap: '2px 14px', alignItems: 'baseline' }}>
    <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Réaction support (totale) :</span>
    <strong style={{ whiteSpace: 'nowrap' }}>{equation(a)}</strong>
    <span style={{ fontSize: 14, color: KIT.txt2 }}>titré : {a.nom} ; titrant : soude (Na⁺ + HO⁻) à {nb(Cb, 3)}{NB}mol/L</span>
  </div>;
}
const Montage = ({ V2, coul = '#e0f2fe', indic = null, pHaff = null, ouvert = false }) => (
  <div style={{ maxWidth: 420, margin: '0 auto' }}>
    <SchemaBurette V2={Math.min(M.VMAX, V2)} ouvert={ouvert} coul={coul} indicateur={indic} reperes={false} legendeCouleur={!!indic && pHaff == null}
      etiquetteBurette="soude" etiquetteErlen={<>Erlenmeyer :<br />prise d’essai</>} sonde={pHaff != null ? { nom: 'pH-mètre', valeur: nb(pHaff, 2) } : null} />
  </div>);

// ---------- exploration ----------
const CONCS = [[0.05, '0,050 mol/L'], [0.1, '0,10 mol/L'], [0.15, '0,15 mol/L'], [0.2, '0,20 mol/L']];
function Exploration() {
  const [id, setId] = useState('lactique'), [Ca, setCa] = useState(0.1), [Va, setVa] = useState(10), [Cb, setCb] = useState(0.1);
  const [ind, setInd] = useState('php'), [Vb, setVb] = useState(0), [der, setDer] = useState(false), [auto, setAuto] = useState(false), [touche, setTouche] = useState(false);
  const [ouv, setOuv] = useState({ sol: true, ind: false });
  const a = M.acide(id), p = { Ca, Va, Cb, pKa: a.pKa }, q = M.quantites({ ...p, Vb }), ph = M.pH({ ...p, Vb }), VE = M.volumeEquivalence(p);
  const I = M.indicateur(ind);
  useEffect(() => {
    if (!auto) return undefined;
    const t = setInterval(() => setVb(v => { const w = Math.round((v + 0.2) * 10) / 10; if (w >= M.VMAX) { setAuto(false); return M.VMAX; } return w; }), 70);
    return () => clearInterval(t);
  }, [auto]);
  const act = f => { f(); setTouche(true); };
  const reset = () => { setVb(0); setAuto(false); };
  return (
    <div>
      <Equation a={a} Cb={Cb} />
      <div className="tit1-ex">
        <div className="tit1-a" style={{ ...styleBoite, padding: 6 }}>
          <Montage V2={Vb} coul={M.teinte(ph, I)} indic={I.a != null ? I.nom : null} pHaff={ph} ouvert={auto} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '6px 8px' }}>
            <span style={{ fontSize: 13.5, color: KIT.txt2, flex: '1 1 100%' }}>{touche ? 'Regardez le pH, la couleur et les quantités changer à chaque ajout.' : <><span className="tit1-pulse" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#ea580c', marginRight: 6 }} />Versez la soude : la courbe se trace point par point.</>}</span>
            <button onClick={() => act(() => setAuto(x => !x))} style={stylePetitBouton(auto, '#15803d')}>{auto ? '⏸ Pause' : '▶ Verser en continu'}</button>
            <button onClick={() => act(() => setVb(v => Math.min(M.VMAX, r2(v + 1))))} style={stylePetitBouton(false, BLEU)}>+ 1 mL</button>
            <button onClick={() => act(() => setVb(v => Math.min(M.VMAX, r2(v + 0.1))))} style={stylePetitBouton(false, BLEU)}>+ 0,1 mL</button>
            <button onClick={() => act(reset)} style={stylePetitBouton(false, '#334155')}>Vider la burette</button>
          </div>
          <div style={{ margin: '0 8px' }}><Curseur nom="Volume de soude versé V (mL)" valeur={Vb} onChange={v => act(() => { setAuto(false); setVb(v); })} min={0} max={M.VMAX} pas={0.1} decimales={1} couleur="#ea580c" /></div>
          <CourbePH p={p} Vb={Vb} der={der} zone={I.a != null ? I : null} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 8px' }}>
            <button onClick={() => act(() => setDer(x => !x))} aria-pressed={der} style={stylePetitBouton(der, COUL.der)}>{der ? 'Masquer la dérivée' : 'Afficher la dérivée dpH/dV'}</button>
          </div>
          <Chips items={[['V versé', `${nb(Vb, 1)}${NB}mL`, '#0f172a'], ['pH', nb(ph, 2), COUL.ph], ['équivalence prévue', Number.isFinite(VE) && VE <= M.VMAX ? `${nb(VE, 1)}${NB}mL` : 'hors burette', '#15803d'], ['couleur', I.a == null ? '—' : M.cote(ph, I) === 'acide' ? 'teinte acide' : M.cote(ph, I) === 'basique' ? 'teinte basique' : 'zone de virage', COUL.ind]]} />
          <BarresQuantites q={q} label={`Quantités : acide restant ${nb(q.AH, 2)} mmol, produit formé (base conjuguée ou eau) ${nb(q.A, 2)} mmol, ions hydroxyde en excès ${nb(q.OH, 2)} mmol.`} />
        </div>
        <div className="tit1-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', alignSelf: 'start' }}>
          <Section titre={`Solution titrée · ${a.nom} · ${nb(Ca, 2)}${NB}mol/L · ${Va}${NB}mL`} ouvert={ouv.sol} onBascule={() => setOuv(o => ({ ...o, sol: !o.sol }))}>
            <div style={{ display: 'grid', gap: 8 }}>
              <Choix nom="Espèce titrée" valeur={id} onChange={v => act(() => { setId(v); reset(); })} options={M.ACIDES.map(x => [x.id, `${x.nom} (${x.pKa == null ? 'acide fort' : `pKa ${nb(x.pKa, 1)}`})`])} />
              <Choix nom="Concentration de la solution titrée" valeur={Ca} onChange={v => act(() => { setCa(Number(v)); reset(); })} options={CONCS} />
              <Choix nom="Prise d’essai (pipette jaugée)" valeur={Va} onChange={v => act(() => { setVa(Number(v)); reset(); })} options={[[10, '10,0 mL'], [20, '20,0 mL']]} />
              <Choix nom="Concentration de la soude (titrant)" valeur={Cb} onChange={v => act(() => { setCb(Number(v)); reset(); })} options={[[0.05, '0,050 mol/L'], [0.1, '0,100 mol/L'], [0.2, '0,200 mol/L']]} />
              <div style={{ fontSize: 13, color: KIT.txt2 }}>Si V<sub>E</sub> dépasse 25 mL, la burette ne suffit pas : prenez une soude plus concentrée ou une prise d’essai plus petite.</div>
            </div>
          </Section>
          <Section titre={`Indicateur coloré · ${I.nom}`} ouvert={ouv.ind} onBascule={() => setOuv(o => ({ ...o, ind: !o.ind }))}>
            <div style={{ display: 'grid', gap: 8 }}>
              <Choix nom="Indicateur ajouté (quelques gouttes)" valeur={ind} onChange={v => act(() => setInd(v))} options={M.INDICATEURS.map(x => [x.id, x.a == null ? x.nom : `${x.nom} (${nb(x.a, 1)} à ${nb(x.b, 1)})`])} />
              <div style={{ fontSize: 13, color: KIT.txt2 }}>La bande colorée sur la courbe montre la zone de virage. Le virage est net quand cette zone est traversée par le saut de pH.</div>
            </div>
          </Section>
        </div>
      </div>
    </div>);
}

const phPari = v => M.pH({ ...P0, Vb: v });
const retoursPari = t => retoursPH(t, { ref: phPari, xMax: 25 });
// en direct, l’énoncé donne la concentration : la place du saut (15 mL) est jugée
const retoursDirect = t => retoursPH(t, { ref: phPari, xMax: 25, VE: 15 });

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: CLES[0] + '-pari',
  xMax: 25,
  yMax: 14,
  pasX: 5,
  pasY: 2,
  unX: 'mL',
  nomY: 'pH',
  nomX: 'volume de soude versé (mL)',
  reference: phPari,
  retours: retoursPari, retoursDirect,
  libelleLancer: 'Lancer le titrage',
  nomReference: 'la courbe du titrage',
  lecture: (v, y) => `${nb(v, 1)}${NB}mL versés · pH ${nb(y, 1)}`,
  conclusion: 'La place du saut dépend de la quantité d’acide : c’est justement ce que le titrage va mesurer.',
  indice: <>Posez-vous trois questions. Avant de verser, la solution est-elle acide ou basique ? Que devient l’acide à chaque ajout de soude ? Une fois tout l’acide consommé, qu’est-ce qui s’accumule ?</>,
};

export function SimulationTit1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0], true));
  useSignalerMode(mode);
  const [suivi, noter] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('tit1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [pari, setPari] = useEtatPersistant(CLES[0] + '-pari', { t: null, revele: false });
  const [r, setR] = useState({ Vb1: 0, Vb3: 0, Vc: 0 });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const qAv = M.quantites({ ...P0, Vb: 6.0 });
  const okAvant = Math.abs(r.Vb1 - 6) < 0.05;
  const okCourbe = r.Vb3 >= 20 - 1e-9;
  const phC = M.pH({ ...P0, Vb: r.Vc }), coteC = M.cote(phC, PHP);
  const okVirage = coteC !== 'acide' && phC >= 8.6 && r.Vc <= VE0 + 0.3 + 1e-9;

  const ETAPES1 = [
    { id: 'montage', titre: 'Le montage du titrage',
      texte: <>Un détartrant contient de l’<strong>acide lactique</strong> (noté AH). Pour contrôler sa concentration, on le dilue 10 fois, puis on <strong>titre</strong> une <strong>prise d’essai</strong> de <strong>V<sub>A</sub> = 10,0{NB}mL</strong> de la solution diluée par une solution de soude de concentration connue <strong>C<sub>B</sub> = 0,100{NB}mol/L</strong>, placée dans la burette graduée. L’acide lactique est l’<strong>espèce titrée</strong>, l’ion hydroxyde HO⁻ l’<strong>espèce titrante</strong>.</>,
      tache: { type: 'qcm', q: 'Avec quel instrument prélève-t-on la prise d’essai de 10,0 mL ?', ordreFixe: true, bonne: 1,
        options: ['Une éprouvette graduée de 10 mL, rincée à l’eau distillée', 'Une pipette jaugée de 10,0 mL rincée à la solution', 'Un bécher de 50 mL, en lisant les graduations', 'La burette graduée qui contient déjà la soude'],
        expl: 'Le volume de la prise d’essai entre directement dans le calcul de la concentration : on le prélève avec l’instrument le plus juste, la pipette jaugée. Une éprouvette ou un bécher sont bien moins justes ; la burette sert à verser le titrant.',
        indice: 'Quel instrument de verrerie donne un volume fixe avec la plus petite incertitude ?' } },
    { id: 'support', titre: 'La réaction support du titrage',
      texte: <>La transformation qui sert au titrage est la <strong>réaction support</strong>, affichée en haut de l’écran : C₃H₆O₃ + HO⁻ → C₃H₅O₃⁻ + H₂O. Chaque goutte de soude versée réagit aussitôt avec l’acide encore présent.</>,
      tache: { type: 'qcm', q: 'Quelles propriétés la réaction support d’un titrage doit-elle avoir ?', ordreFixe: true, bonne: 3,
        options: ['Être lente, pour bien lire la burette entre deux gouttes', 'Être limitée, pour garder un peu de chaque réactif', 'Produire un gaz, pour voir l’équivalence', 'Être totale, rapide, et seule à consommer le titrant'],
        expl: 'Totale : tout le titrant versé réagit tant qu’il reste de l’espèce titrée. Rapide : la réaction suit les ajouts. Unique : sinon le titrant serait aussi consommé par autre chose et le volume versé ne mesurerait plus seulement l’espèce titrée.',
        indice: 'Le volume de soude versé doit mesurer exactement la quantité d’acide présente.' } },
    { id: 'avant', titre: 'Avant l’équivalence : qui reste ?',
      retenirTitre: 'Titrer une espèce', retenir: <><CarteTitrage /><ul style={ULS}><li>Le titrant, de concentration connue, est dans la burette ; l’espèce titrée dans l’erlenmeyer.</li><li>La réaction support est totale, rapide et unique.</li></ul></>,
      texte: <>La quantité initiale d’acide n<sub>0</sub> est inconnue : c’est elle que le titrage va mesurer. Versez <strong>6,0{NB}mL</strong> de soude avec le curseur. Tant qu’il reste de l’acide, chaque ion HO⁻ versé réagit aussitôt (réaction totale) : la soude versée est le réactif limitant.</>,
      tache: { type: 'num', q: 'Quelle quantité d’ions lactate C₃H₅O₃⁻ s’est formée (en mmol) ?', unite: 'mmol', vrai: qAv.A, tol: 0.02, cs: 2, carnet: 'ions lactate formés après 6,0 mL de soude',
        bloque: okAvant ? null : 'Versez d’abord 6,0 mL de soude avec le curseur.',
        calcul: () => ['HO⁻ versé : n = C_B × V = 0,100 mol/L × 6,0 mL = 0,60 mmol (mol/L × mL = mmol)', 'Réaction totale, 1 pour 1, HO⁻ limitant : 0,60 mmol de C₃H₅O₃⁻ formé'],
        pieges: [[6, 'mol/L × mL donne des mmol : 0,100 × 6,0 = 0,60.'], [0.0006, 'Le résultat est demandé en mmol, pas en mol.']],
        expl: 'n(HO⁻) versé = 0,100 × 6,0 = 0,60 mmol, entièrement consommé : il s’est formé 0,60 mmol d’ions lactate (et autant d’acide a disparu).',
        indice: 'Calculez la quantité d’ions HO⁻ versée (mol/L × mL donne des mmol), puis utilisez l’équation : 1 HO⁻ consommé, 1 ion lactate formé.' } },
    { id: 'conc', titre: 'Une concentration au cours du dosage',
      texte: <>Après ces <strong>6,0{NB}mL</strong> de soude, il s’est formé <strong>0,60{NB}mmol</strong> d’ions lactate C₃H₅O₃⁻. Le volume de la solution dans l’erlenmeyer vaut 10,0 + 6,0 = <strong>16,0{NB}mL</strong> (on n’a pas ajouté d’eau ici).</>,
      tache: { type: 'num', q: 'Quelle est la concentration en ions lactate dans l’erlenmeyer (en mol/L) ?', unite: 'mol/L', vrai: 0.6 / 16, tol: 0.02, cs: 2, carnet: '[C₃H₅O₃⁻] après 6,0 mL',
        calcul: () => ['[C₃H₅O₃⁻] = frac(n|V_total)', '= frac(0,60 mmol|16,0 mL) = 0,0375 mol/L (mmol/mL = mol/L)', 'Arrondi : 0,038 mol/L'],
        pieges: [[0.06, 'Vous avez divisé par 10,0 mL : le volume total vaut 10,0 + 6,0 = 16,0 mL.'], [0.1, 'C’est la concentration de la soude dans la burette, pas celle des ions lactate dans l’erlenmeyer.'], [37.5, 'mmol divisé par mL donne directement des mol/L.']],
        expl: '[C₃H₅O₃⁻] = frac(0,60|16,0) = 0,0375 mol/L ≈ 0,038 mol/L : on divise par le volume total du mélange.',
        indice: 'Concentration = quantité divisée par le volume total ; mmol/mL = mol/L.' } },
    { id: 'eq', titre: 'L’équivalence',
      texte: <>On continue de verser. À un moment précis, la quantité d’ions HO⁻ versée devient égale à n<sub>0</sub> : c’est l’<strong>équivalence</strong>. Faites glisser le curseur au-delà et regardez les barres.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il à l’équivalence ?', ordreFixe: true, bonne: 0,
        options: ['Titré et titrant ont été introduits en proportions stœchiométriques', 'La solution devient neutre, de pH égal à 7, quel que soit l’acide titré', 'La réaction support s’arrête car l’erlenmeyer contient trop d’eau', 'Il reste juste autant d’acide que d’ions HO⁻ en excès dans l’erlenmeyer'],
        expl: 'À l’équivalence, les réactifs ont été introduits dans les proportions de l’équation : tous deux sont entièrement consommés. Le pH n’y vaut pas forcément 7 : ici l’ion lactate formé est une base faible.',
        indice: 'Comparez la quantité d’ions HO⁻ versée à la quantité d’acide initiale.' } },
    { id: 'pari', titre: 'Votre pari sur la courbe',
      texte: <>Un pH-mètre va plonger dans l’erlenmeyer. Avant de mesurer, <strong>dessinez</strong> le pH que vous prévoyez quand on verse la soude de 0 à 25{NB}mL. La quantité d’acide est inconnue : c’est la <strong>forme</strong> de la courbe qui compte.</>,
      tache: { type: 'action', ok: !!pari.revele, consigne: pari.revele ? '✓ Votre pari est comparé à la courbe mesurée.' : 'Tracez votre pari sur le graphique, puis lancez le titrage' } },
    { id: 'courbe', titre: 'Tracer la courbe pH-métrique',
      retenirTitre: 'L’équivalence', retenir: <><CarteEquivalence /><ul style={ULS}><li>À l’équivalence, titré et titrant ont été introduits en proportions stœchiométriques.</li><li>Avant : le titrant versé est limitant ; après : il est en excès.</li></ul></>,
      texte: <>Un pH-mètre étalonné plonge dans l’erlenmeyer. On mesure le pH après chaque ajout, en resserrant les ajouts quand le pH varie vite. Versez la soude <strong>jusqu’à au moins 20{NB}mL</strong>.</>,
      tache: { type: 'action', ok: okCourbe, consigne: okCourbe ? '✓ La courbe montre un saut de pH.' : 'Faites glisser le curseur du volume versé.', attente: okCourbe ? null : r.Vb3 > 0 ? 'Continuez : le saut de pH n’est pas encore passé.' : null } },
    { id: 've', titre: 'Lire le volume à l’équivalence',
      texte: <>Le <strong>volume à l’équivalence V<sub>E</sub></strong> correspond au <strong>saut de pH</strong>. Le logiciel d’acquisition calcule la <strong>dérivée dpH/dV</strong> (en pointillés orange) : V<sub>E</sub> est l’abscisse de son <strong>maximum</strong>.</>,
      tache: { type: 'num', q: 'Quel est le volume à l’équivalence V_E (en mL) ?', unite: 'mL', vrai: VE0, tol: 0.02, cs: 3, affiche: v => nb(v, 1), carnet: 'V_E (pH-mètre)',
        calcul: () => ['Maximum de la dérivée dpH/dV : au milieu du saut de pH', 'V_E = 15,0 mL'],
        pieges: [[7.5, 'C’est la moitié de V_E (la demi-équivalence) : V_E est au pic de la dérivée.'], [20, 'C’est la fin de l’ajout, pas l’équivalence.']],
        expl: 'Le pic de la dérivée est à 15,0 mL : V_E = 15,0 mL. On le retrouve au milieu du saut de pH.',
        indice: 'Lisez l’abscisse du sommet de la courbe orange en pointillés.' } },
    { id: 'ca', titre: 'La concentration de la solution titrée',
      texte: <>À l’équivalence, la quantité d’ions HO⁻ versée est égale à la quantité initiale d’acide (réaction 1 pour 1) : <strong>C<sub>A</sub> × V<sub>A</sub> = C<sub>B</sub> × V<sub>E</sub></strong>. Données : V<sub>A</sub> = 10,0{NB}mL ; C<sub>B</sub> = 0,100{NB}mol/L ; V<sub>E</sub> = 15,0{NB}mL.</>,
      tache: { type: 'num', q: 'Quelle est la concentration C_A de la solution diluée (en mol/L) ?', unite: 'mol/L', vrai: P0.Ca, tol: 0.02, cs: 3, carnet: 'C_A (solution diluée)',
        calcul: () => ['C_A = frac(C_B × V_E|V_A)', '= frac(0,100 × 15,0|10,0)', 'C_A = 0,150 mol/L (les volumes en mL se simplifient)'],
        pieges: [[0.1 * 10 / 15, 'Fraction renversée : C_A = C_B × V_E divisé par V_A.'], [1.5, 'C’est la concentration du détartrant pur (solution diluée × 10), pas celle de la solution titrée.']],
        expl: 'C_A = frac(0,100 × 15,0|10,0) = 0,150 mol/L. Le détartrant, dilué 10 fois, contient donc 1,50 mol/L d’acide lactique.',
        indice: 'Isolez C_A dans C_A × V_A = C_B × V_E ; les deux volumes sont dans la même unité.' } },
    { id: 'pka', titre: 'Estimer le pKa',
      texte: <>À la <strong>demi-équivalence</strong> (V = <Frac haut={<>V<sub>E</sub></>} bas="2" /> = 7,5{NB}mL), la moitié de l’acide a réagi : il y a autant d’acide AH que de base A⁻. Pour un acide faible, le pH y est voisin du <strong>pKa</strong> du couple. Lisez le pH sur la courbe à 7,5{NB}mL.</>,
      tache: { type: 'num', q: 'Quelle valeur approchée du pKa du couple C₃H₆O₃ / C₃H₅O₃⁻ lit-on ?', unite: '', vrai: PH_DEMI, tol: 0.04, cs: 2, affiche: v => nb(v, 1), carnet: 'pKa estimé (acide lactique)',
        calcul: () => ['Demi-équivalence : [AH] = [A⁻], donc pH ≈ pKa', `pH lu à 7,5 mL : ${nb(PH_DEMI, 1)}`],
        pieges: [[PH_E, 'C’est le pH à l’équivalence : lisez à la demi-équivalence, 7,5 mL.']],
        expl: `À 7,5 mL, pH ≈ ${nb(PH_DEMI, 1)} : pKa ≈ ${nb(PH_DEMI, 1)} (les tables donnent 3,9 pour l’acide lactique).`,
        indice: 'Suivez le trait vertical à 7,5 mL jusqu’à la courbe, puis lisez le pH sur l’axe vertical.' } },
    { id: 'indic', titre: 'Choisir un indicateur coloré',
      retenirTitre: 'La courbe pH-métrique', retenir: <><CarteCourbe /><ul style={ULS}><li>V<sub>E</sub> : milieu du saut de pH, maximum de la dérivée dpH/dV.</li><li>Acide faible titré : pH ≈ pKa à la demi-équivalence.</li></ul></>,
      texte: <>On veut refaire le titrage sans pH-mètre, avec un <strong>indicateur coloré</strong> qui change de couleur dans sa <strong>zone de virage</strong>. Ici, le pH à l’équivalence vaut environ <strong>{nb(PH_E, 1)}</strong>. Indicateurs disponibles : rouge de méthyle (4,2 à 6,2) ; bleu de bromothymol (6,0 à 7,6) ; phénolphtaléine (8,2 à 10,0) ; jaune d’alizarine R (10,1 à 12,0).</>,
      tache: { type: 'qcm', q: 'Quel indicateur choisir (sa zone de virage doit contenir le pH à l’équivalence) ?', ordreFixe: true, bonne: 2,
        options: ['Le rouge de méthyle, qui vire en milieu acide', 'Le bleu de bromothymol, qui vire autour de 7', 'La phénolphtaléine', 'Le jaune d’alizarine R, qui vire en milieu très basique'],
        expl: `On choisit l’indicateur dont la zone de virage contient le pH à l’équivalence (${nb(PH_E, 1)}) : la phénolphtaléine, incolore puis rose. Cette règle n’est pas une frontière absolue : tout indicateur dont la zone est entièrement dans le saut de pH donne un virage net. Le bleu de bromothymol (6,0 à 7,6) ne contient pas ce pH : son virage tombe très près de l’équivalence pour ce dosage concentré, mais ce ne serait plus vrai avec une solution plus diluée.`,
        indice: 'Repérez la zone de virage qui contient le pH à l’équivalence.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez décrire un titrage, suivre les quantités et les concentrations au cours du dosage, définir l’équivalence, lire V<sub>E</sub> sur une courbe pH-métrique, calculer une concentration inconnue (ici 1,50{NB}mol/L d’acide lactique dans le détartrant), estimer un pKa et choisir un indicateur. Parcours suivant : « 2. Indicateur coloré ou pH-mètre ? ».</>, tache: null },
  ];

  const ETAPES2 = [
    { id: 'virage', titre: 'Un dosage par changement de couleur',
      texte: <>Même prise d’essai (10,0{NB}mL de détartrant dilué), même soude (0,100{NB}mol/L), avec quelques gouttes de <strong>phénolphtaléine</strong>. Le pH-mètre avait donné V<sub>E</sub> = 15,0{NB}mL. Versez vite jusqu’à 13{NB}mL environ, puis <strong>goutte à goutte</strong> : arrêtez-vous dès que la teinte rose <strong>persiste</strong>.</>,
      tache: { type: 'action', ok: okVirage, consigne: okVirage ? `✓ Virage repéré à ${nb(r.Vc, 2)} mL.` : 'Versez la soude avec les boutons.', attente: okVirage ? null : r.Vc > VE0 + 0.3 ? 'Trop tard : la solution est rose depuis plusieurs gouttes. Recommencez.' : r.Vc > 0 ? 'Pas encore de teinte rose qui persiste : continuez.' : null } },
    { id: 'erreurs', titre: 'Les sources d’erreur',
      texte: <>Dans les deux méthodes, on ajuste le trait de jauge de la pipette, on lit la burette, et la concentration de la soude n’est connue qu’à une incertitude près. Une source d’erreur s’ajoute avec l’indicateur.</>,
      tache: { type: 'qcm', q: 'Quelle source d’erreur ne concerne que le dosage avec indicateur ?', ordreFixe: true, bonne: 1,
        options: ['L’ajustement du ménisque au trait de jauge de la pipette', 'Le repérage du changement de couleur par l’œil', 'La lecture du volume versé sur les graduations de la burette', 'La concentration de la soude'],
        expl: 'Repérer la teinte qui persiste dépend de l’œil, de l’éclairage et de la taille des gouttes : on dépasse souvent l’équivalence d’une à trois gouttes. Les trois autres sources d’erreur existent aussi avec le pH-mètre.',
        indice: 'Qu’est-ce que le pH-mètre n’a pas besoin de faire ?' } },
    { id: 'series', titre: 'Dix binômes, deux méthodes',
      texte: <>Dix binômes ont fait les deux dosages sur la même solution. Les histogrammes montrent leurs volumes équivalents (lus au 0,05{NB}mL près).</>,
      tache: { type: 'qcm', q: 'Quelle méthode est la plus fidèle ?', ordreFixe: true, bonne: 0,
        options: ['Le dosage pH-métrique : ses valeurs sont les moins dispersées', 'Le dosage avec indicateur : ses valeurs sont plus grandes', 'Les deux, puisque tous les binômes ont trouvé environ 15 mL', 'Aucune : il faudrait connaître la valeur vraie'],
        expl: 'La fidélité décrit la dispersion des valeurs obtenues en répétant la mesure : les volumes du pH-mètre sont plus resserrés. La fidélité ne dit rien de la justesse (écart à la valeur vraie).',
        indice: 'Fidélité = valeurs proches les unes des autres.' } },
    { id: 'u', titre: 'L’incertitude-type de type A',
      texte: <>Le tableur donne, pour chaque série de n = 10 valeurs, la moyenne V̄ et l’écart-type expérimental s. Pour l’indicateur : V̄ = {nb(ST_IND.m, 2)}{NB}mL et s = {nb(ST_IND.s, 2)}{NB}mL. L’incertitude-type de la moyenne (type A) vaut u(V̄) = <Frac haut="s" bas="√n" />.</>,
      tache: { type: 'num', q: 'Que vaut u(V̄) pour le dosage avec indicateur (en mL) ?', unite: 'mL', vrai: r2(ST_IND.s) / Math.sqrt(10), tol: 0.06, cs: 2, carnet: 'u(V̄) indicateur',
        calcul: () => [`u(V̄) = frac(s|√n) = frac(${nb(ST_IND.s, 2)}|√10)`, `u(V̄) = ${nb(r2(ST_IND.s) / Math.sqrt(10), 3)} mL ≈ ${nb(r2(ST_IND.s) / Math.sqrt(10), 2)} mL`],
        pieges: [[r2(ST_IND.s), 'C’est s : divisez-le par √n.'], [r2(ST_IND.s) / 10, 'Vous avez divisé par n : le diviseur est √10 ≈ 3,16.']],
        expl: `u(V̄) = frac(${nb(ST_IND.s, 2)}|√10) ≈ ${nb(r2(ST_IND.s) / Math.sqrt(10), 2)} mL. Hypothèses : valeurs indépendantes, obtenues dans les mêmes conditions.`,
        indice: 'Divisez s par la racine carrée du nombre de valeurs.' } },
    { id: 'compat', titre: 'Les deux résultats sont-ils compatibles ?',
      texte: <>Résultats : pH-mètre V̄ = {nb(ST_PH.m, 2)}{NB}mL avec u = {nb(ST_PH.u, 2)}{NB}mL ; indicateur V̄ = {nb(ST_IND.m, 2)}{NB}mL avec u = {nb(ST_IND.u, 2)}{NB}mL. On considère deux résultats compatibles si les intervalles V̄ − 2u à V̄ + 2u se recouvrent.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 3,
        options: ['Compatibles : les deux moyennes valent environ 15 mL', 'Compatibles : l’indicateur a la plus grande incertitude, il couvre tout', 'On ne peut rien dire sans la valeur vraie de V_E', 'Pas compatibles : les deux intervalles ne se recouvrent pas'],
        expl: `pH-mètre : ${nb(ST_PH.m - 2 * ST_PH.u, 2)} à ${nb(ST_PH.m + 2 * ST_PH.u, 2)} mL ; indicateur : ${nb(ST_IND.m - 2 * ST_IND.u, 2)} à ${nb(ST_IND.m + 2 * ST_IND.u, 2)} mL. Pas de recouvrement : l’écart entre les moyennes est systématique. L’indicateur donne un volume un peu trop grand (virage repéré une ou deux gouttes trop tard) : c’est un défaut de justesse.`,
        indice: 'Calculez V̄ − 2u et V̄ + 2u pour chaque méthode, puis comparez.' } },
    { id: 'choix', titre: 'Quelle méthode pour un contrôle qualité ?',
      retenirTitre: 'Comparer deux méthodes', retenir: <><CarteMethodes /><ul style={ULS}><li>Fidélité : faible dispersion (s petit) ; justesse : pas d’écart systématique.</li><li>Type A : u(V̄) = frac(s|√n) ; compatibles si les intervalles V̄ ± 2u se recouvrent.</li></ul></>,
      texte: <>Le laboratoire doit contrôler chaque lot de détartrant et choisir une méthode.</>,
      tache: { type: 'qcm', q: 'Quelle méthode retenir, et pourquoi ?', ordreFixe: true, bonne: 1,
        options: ['L’indicateur coloré : son incertitude plus grande rend le résultat plus sûr', 'Le pH-mètre : plus fidèle et sans erreur de perception du virage', 'L’indicateur coloré : les valeurs trouvées sont plus grandes, donc plus complètes', 'Peu importe : les deux méthodes se valent'],
        expl: 'Le dosage pH-métrique est plus fidèle (s plus petit) et ne dépend pas de l’œil de l’opérateur. Le dosage avec indicateur reste utile : rapide, sans appareil, il suffit pour une vérification grossière.',
        indice: 'Une incertitude plus grande n’est pas un avantage.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez réaliser un dosage par changement de couleur, citer les sources d’erreur d’un titrage, comparer deux méthodes à l’aide de séries de mesures (fidélité, incertitude-type de type A, compatibilité) et choisir une méthode. En exploration, changez l’acide, les concentrations et l’indicateur ; en défi, titrez un acide inconnu.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = () => setDefi({ ...M.tirageDefi(), Vb: 0, der: false, reps: { ve: '', c: '', pka: '' }, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défi</button>
      <button onClick={() => changerMode('rate')} style={styleBouton(true, '#9a3412')}><Pic n="warn"/>Le TP raté</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  const ord = k => ETAPES1.findIndex(e => e.id === k);
  function sceneGuide() {
    if (parc === 1) {
      const i = idx;
      if (i <= ord('support')) return b(<Montage V2={0} />);
      if (i <= ord('eq')) {
        const Vb = idE === 'avant' ? r.Vb1 : idE === 'conc' ? 6 : r.Vb1;
        const q = M.quantites({ ...P0, Vb });
        return b(<><Montage V2={Vb} />
          {idE !== 'conc' && <div style={{ margin: '4px 8px' }}><Curseur nom="Volume de soude versé V (mL)" valeur={r.Vb1} onChange={v => set('Vb1', v)} min={0} max={idE === 'eq' ? 20 : 12} pas={0.5} decimales={1} couleur="#ea580c" /></div>}
          <TableauQuantites q={q} a={LAC} cache={idE === 'avant' ? ['AH', 'A'] : ['AH']} />
          {idE === 'eq' && <BarresQuantites q={q} sansValeurs label={`Quantités après ${nb(Vb, 1)} mL : barres de l’acide restant, des ions lactate formés et des ions hydroxyde en excès.`} />}</>);
      }
      if (idE === 'pari') return b(<div style={{ padding: '4px 8px' }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Comment le pH va-t-il évoluer ?</div>
        <PariDessine {...PARI} etat={pari} setEtat={setPari}/></div>);
      if (idE === 'courbe') return b(<><Montage V2={r.Vb3} pHaff={M.pH({ ...P0, Vb: r.Vb3 })} />
        <div style={{ margin: '4px 8px' }}><Curseur nom="Volume de soude versé V (mL)" valeur={r.Vb3} onChange={v => set('Vb3', v)} min={0} max={25} pas={0.5} decimales={1} couleur="#ea580c" /></div>
        <CourbePH p={P0} Vb={r.Vb3} /></>);
      if (idE === 've') return b(<CourbePH p={P0} Vb={20} der />);
      if (idE === 'ca') return b(<CourbePH p={P0} Vb={20} der reperes={[{ V: VE0, texte: <><Ind b="V" i="E" s={14} /> = 15,0 mL</> }]} />);
      if (idE === 'pka') return b(<CourbePH p={P0} Vb={20} reperes={[{ V: VE0 / 2, c: COUL.der, texte: '7,5 mL' }, { V: VE0, c: '#15803d' }]} />);
      if (idE === 'indic') return b(<CourbePH p={P0} Vb={20} reperes={[{ V: VE0, pH: PH_E, texte: `pH ≈ ${nb(PH_E, 1)}` }]} />);
      return b(<CourbePH p={P0} Vb={20} der zone={PHP} />);
    }
    if (idE === 'virage') {
      const ajoute = dv => set('Vc', Math.min(M.VMAX, r2(r.Vc + dv)));
      return b(<><Montage V2={r.Vc} coul={M.teinte(phC, PHP)} indic="phénolphtaléine" />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 8px', justifyContent: 'center' }}>
          <button onClick={() => ajoute(1)} style={stylePetitBouton(false, BLEU)}>+ 1 mL</button>
          <button onClick={() => ajoute(0.5)} style={stylePetitBouton(false, BLEU)}>+ 0,5 mL</button>
          <button onClick={() => ajoute(0.05)} style={stylePetitBouton(false, BLEU)}>+ 1 goutte (0,05 mL)</button>
          <button onClick={() => set('Vc', 0)} style={stylePetitBouton(false, '#334155')}>Recommencer</button>
        </div>
        <Chips items={[['V versé', `${nb(r.Vc, 2)}${NB}mL`, '#0f172a']]} /></>);
    }
    if (idE === 'erreurs') return b(<Montage V2={15.05} coul={M.teinte(M.pH({ ...P0, Vb: 15.05 }), PHP)} indic="phénolphtaléine" />);
    const hist = <Histogrammes s1={SER.ph} s2={SER.ind} moyennes={idx >= 3} label={`Histogrammes des volumes équivalents de 10 binômes : pH-mètre de ${nb(Math.min(...SER.ph), 2)} à ${nb(Math.max(...SER.ph), 2)} mL, indicateur de ${nb(Math.min(...SER.ind), 2)} à ${nb(Math.max(...SER.ind), 2)} mL.`} />;
    const tab = <div style={{ fontSize: 13.5, color: KIT.txt, margin: '4px 8px', lineHeight: 1.6 }}><div><strong style={{ color: COUL.ph }}>pH-mètre (mL) :</strong> {SER.ph.map(v => nb(v, 2)).join(' ; ')}</div><div><strong style={{ color: COUL.ind }}>indicateur (mL) :</strong> {SER.ind.map(v => nb(v, 2)).join(' ; ')}</div></div>;
    if (idE === 'series') return b(<>{hist}{tab}</>);
    if (idE === 'u') return b(<>{hist}<Chips items={[['pH-mètre : V̄', `${nb(ST_PH.m, 2)}${NB}mL`, COUL.ph], ['pH-mètre : s', `${nb(ST_PH.s, 2)}${NB}mL`, COUL.ph], ['indicateur : V̄', `${nb(ST_IND.m, 2)}${NB}mL`, COUL.ind], ['indicateur : s', `${nb(ST_IND.s, 2)}${NB}mL`, COUL.ind]]} /></>);
    return b(<>{hist}<Chips items={[['pH-mètre', `${nb(ST_PH.m, 2)} ± ${nb(ST_PH.u, 2)}${NB}mL`, COUL.ph], ['indicateur', `${nb(ST_IND.m, 2)} ± ${nb(ST_IND.u, 2)}${NB}mL`, COUL.ind]]} /></>);
  }

  // ---------- défi ----------
  const pD = defi && { Ca: defi.Ca, Va: defi.Va, Cb: defi.Cb, pKa: defi.pKa };
  const majD = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const lu = defi ? { ve: lireNombre(defi.reps.ve), c: lireNombre(defi.reps.c), pka: lireNombre(defi.reps.pka) } : {};
  // tolérances : V_E lu au pointé (5 %) ; C_A refaite avec le V_E de l'élève s'il est juste à 5 % (même tolérance + arrondi) ; pKa à ± 0,2
  const okVE = defi && accepte(lu.ve, defi.reps.ve, defi.VE, 0.05);
  const cAvecSonVE = defi && Number.isFinite(lu.ve) ? defi.Cb * lu.ve / defi.Va : NaN;
  const okC = defi && (accepte(lu.c, defi.reps.c, defi.Ca, 0.05) || (okVE && accepte(lu.c, defi.reps.c, cAvecSonVE, 0.03)));
  const okPka = defi && Number.isFinite(lu.pka) && Math.abs(lu.pka - defi.pKa) <= 0.2 + 1e-9;
  const toutOk = okVE && okC && okPka;
  const verifier = () => { setDefi(d => ({ ...d, verifie: true })); noter(toutOk); };
  const champ = (k, nom, unite) => (
    <label style={{ display: 'block', fontSize: 14.5, color: KIT.txt, margin: '6px 0' }}>{indicesProfond(nom)}
      <span style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 3 }}>
        <input inputMode="decimal" value={defi.reps[k]} onChange={ev => majD({ reps: { ...defi.reps, [k]: ev.target.value } })} style={{ ...sel, width: 140 }} />{unite}
        {defi.verifie && <strong style={{ color: { ve: okVE, c: okC, pka: okPka }[k] ? '#15803d' : '#dc2626' }}>{{ ve: okVE, c: okC, pka: okPka }[k] ? '✓' : '✗'}</strong>}
      </span></label>);
  const vide = k => !String(defi.reps[k] ?? '').trim();
  const diagVE = defi && (vide('ve') || !Number.isFinite(lu.ve) ? diagnostiquer(defi.reps.ve, defi.VE)
    : Math.abs(lu.ve - defi.VE / 2) <= 0.05 * defi.VE / 2 ? 'C’est la demi-équivalence : V_E est au maximum de la dérivée.'
    : `${lu.ve > defi.VE ? 'Trop grand' : 'Trop petit'} : lisez l’abscisse du sommet de la dérivée (milieu du saut de pH), en resserrant le curseur autour du saut.`);
  const diagC = defi && (okVE ? diagnostiquer(defi.reps.c, cAvecSonVE, { tol: 0.03, pieges: [[defi.Va / (defi.Cb * lu.ve), 'Fraction renversée : C_A = C_B × V_E divisé par V_A.']] }) : 'Corrigez d’abord V_E : la concentration se calcule avec lui.');
  const diagP = defi && (!Number.isFinite(lu.pka) ? diagnostiquer(defi.reps.pka, defi.pKa) : lu.pka > defi.pKa ? 'Trop grand : lisez le pH à la demi-équivalence, pas plus loin.' : 'Trop petit : lisez le pH à la demi-équivalence.');
  const voletDefi = defi && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : un acide faible inconnu</div>
    <div style={{ ...lbl, marginBottom: 6 }}>Un flacon contient un acide faible inconnu (une seule acidité). On en titre une prise d’essai de <strong>V<sub>A</sub> = {nb(defi.Va, 1)}{NB}mL</strong> par la soude à <strong>C<sub>B</sub> = {nb(defi.Cb, 3)}{NB}mol/L</strong>. Versez la soude, tracez la courbe, puis donnez V<sub>E</sub>, la concentration C<sub>A</sub> (2 ou 3 chiffres significatifs) et une valeur approchée du pKa.</div>
    {champ('ve', 'Volume à l’équivalence V_E', 'mL')}
    {champ('c', 'Concentration C_A de l’acide', 'mol/L')}
    {champ('pka', 'pKa estimé', '')}
    <IndiceDefi cache={toutOk && defi.verifie}>V<sub>E</sub> : maximum de la dérivée (affichez-la). C<sub>A</sub> = <Frac haut="C_B × V_E" bas="V_A" />. pKa : pH lu à la demi-équivalence.</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: toutOk ? '#15803d' : '#dc2626' }}>
      {toutOk ? <>✓ Bravo : V<sub>E</sub> = {nb(defi.VE, 1)}{NB}mL, C<sub>A</sub> = {nb(defi.Ca, defi.Ca < 0.1 ? 4 : 3)}{NB}mol/L, pKa = {nb(defi.pKa, 1)}.</> : <ul style={{ margin: 0, paddingLeft: 18 }}>{!okVE && <li>V<sub>E</sub> : {indicesProfond(diagVE)}</li>}{!okC && <li>C<sub>A</sub> : {indicesProfond(diagC)}</li>}{!okPka && <li>pKa : {diagP}</li>}</ul>}</div>}
    {defi.verifie && !toutOk && <VoirCorrection>V<sub>E</sub> = {nb(defi.VE, 1)}{NB}mL (maximum de la dérivée). C<sub>A</sub> = <Frac haut={`${nb(defi.Cb, 3)} × ${nb(defi.VE, 1)}`} bas={nb(defi.Va, 1)} /> = {nb(defi.Ca, 3)}{NB}mol/L. pH à {nb(defi.VE / 2, 2)}{NB}mL : {nb(M.pH({ ...pD, Vb: defi.VE / 2 }), 1)}, donc pKa ≈ {nb(defi.pKa, 1)}.</VoirCorrection>}
  </div>);
  const sceneDefi = defi && (<>
    <Equation a={{ AH: 'AH', A: 'A⁻', pKa: 1, nom: 'acide inconnu AH' }} Cb={defi.Cb} />
    <Montage V2={defi.Vb} pHaff={M.pH({ ...pD, Vb: defi.Vb })} />
    <div style={{ margin: '4px 8px' }}><Curseur nom="Volume de soude versé V (mL)" valeur={defi.Vb} onChange={v => setDefi(d => ({ ...d, Vb: v }))} min={0} max={M.VMAX} pas={0.1} decimales={1} couleur="#ea580c" /></div>
    <CourbePH p={pD} Vb={defi.Vb} pas={0.2} resserrer={false} der={defi.der} label="Courbe du pH en fonction du volume de soude versé pour l’acide inconnu." />
    <div style={{ margin: '6px 8px' }}><button onClick={() => setDefi(d => ({ ...d, der: !d.der }))} aria-pressed={defi.der} style={stylePetitBouton(defi.der, COUL.der)}>{defi.der ? 'Masquer la dérivée' : 'Afficher la dérivée dpH/dV'}</button></div>
  </>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Réaction support totale</strong> (programme) : AH + HO⁻ → A⁻ + H₂O. Le tableau des quantités l’applique strictement ; le pH, lui, est calculé par la conservation des charges (eau comprise), à 25{NB}°C, en confondant activités et concentrations (solutions diluées), avec Ke = 1,0 × 10⁻¹⁴.</li>
      <li><strong>pKa</strong> : valeurs usuelles à 25{NB}°C arrondies au dixième (acide lactique 3,9 ; acide méthanoïque 3,8 ; acide propanoïque 4,9 ; ion ammonium 9,2). Dans le défi, l’acide est inventé : pKa tiré entre 3,4 et 5,0.</li>
      <li><strong>pKa à la demi-équivalence</strong> : pH ≈ pKa si l’acide est faible et pas trop dilué (ici l’écart est inférieur à 0,05). Pour un acide fort, la demi-équivalence ne donne pas de pKa.</li>
      <li><strong>Détartrant</strong> : situation inventée ; seul l’acide lactique y réagit avec la soude. <strong>Volumes</strong> additifs ; on n’ajoute pas d’eau dans l’erlenmeyer dans le parcours (le volume total sert au calcul des concentrations).</li>
      <li><strong>Points de mesure</strong> : tous les 0,5{NB}mL, resserrés à 0,1{NB}mL autour du saut (parcours et exploration) ; tous les 0,2{NB}mL dans le défi. La dérivée est calculée à partir de ces points, comme le fait un logiciel d’acquisition.</li>
      <li><strong>Indicateur coloré</strong> : teinte calculée d’après la proportion de sa forme basique (pK de l’indicateur au milieu de la zone de virage). La règle « zone de virage contenant le pH à l’équivalence » n’est pas une frontière absolue.</li>
      <li><strong>Incertitudes</strong> : seule la composante de type A est prise en compte ; les incertitudes de type B (graduation de la burette, pipette, concentration de la soude), communes aux deux méthodes, sont négligées dans la comparaison. Le facteur 2 des intervalles V̄ ± 2u suppose une distribution proche de la loi normale. Le pH-mètre est supposé étalonné et sans erreur de lecture, et le CO₂ dissous est ignoré.</li>
      <li><strong>Séries des 10 binômes</strong> : fabriquées par ordinateur (loi normale, valeurs arrondies à 0,05{NB}mL comme une lecture de burette) ; pH-mètre : écart-type 0,05{NB}mL autour de V<sub>E</sub> ; indicateur : écart-type 0,15{NB}mL et dépassement moyen de 0,10{NB}mL (virage repéré une ou deux gouttes trop tard). Type A : s est l’écart-type expérimental (division par n − 1), u(V̄) = frac(s|√n), valeurs supposées indépendantes ; la formule n’exige pas la loi normale. Critère de compatibilité : intervalles V̄ ± 2u qui se recouvrent.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Acide nitrique (fort) puis acide lactique (faible), même concentration : où le saut de pH commence-t-il ? Le pH à l’équivalence vaut-il 7 dans les deux cas ?</li>
        <li>Ion ammonium : pourquoi le saut est-il si faible ? Ce titrage serait-il précis ?</li>
        <li>Doublez la concentration de la soude : que devient V<sub>E</sub> ?</li>
        <li>Quel indicateur convient pour l’acide nitrique ? Le bleu de bromothymol convient-il aussi ?</li>
        <li>Pour l’acide propanoïque, lisez le pH à la demi-équivalence : retrouvez-vous le pKa ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Titrage : réaction support totale, rapide, unique ; titrant de concentration connue dans la burette.</li>
        <li>Équivalence : titré et titrant introduits en proportions stœchiométriques ; réaction 1 pour 1 : C_A × V_A = C_B × V_E.</li>
        <li>Courbe pH-métrique : V_E au saut de pH (maximum de dpH/dV) ; acide faible : pH ≈ pKa à la demi-équivalence.</li>
        <li>Indicateur : zone de virage dans le saut de pH, si possible autour du pH à l’équivalence.</li>
        <li>Comparer deux méthodes : fidélité (s), justesse (écart systématique), u(V̄) = frac(s|√n).</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .tit1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .tit1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .tit1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .tit1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .tit1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        @keyframes tit1p { 0% { opacity: .9; } 70% { opacity: .1; } 100% { opacity: .9; } }
        .tit1-pulse { animation: tit1p 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .tit1-pulse { animation: none; opacity: .5; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Titrage direct : équivalence, courbe pH-métrique et choix de la méthode</h2>
        <BoutonsModes mode={mode} setMode={changerMode} modes={['guide', 'explore', 'defi', 'rate']} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Doser une espèce par une réaction totale : repérer l’<strong>équivalence</strong> au pH-mètre ou avec un <strong>indicateur coloré</strong>, calculer une <strong>concentration</strong>, estimer un <strong>pKa</strong> et comparer deux méthodes avec des <strong>séries de mesures</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Titrer et repérer l’équivalence'], [2, '2. Indicateur coloré ou pH-mètre ?']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {enGuide && <Equation a={LAC} Cb={P0.Cb} />}
      {mode === 'rate' && <TpRate jeu={JEU_1STL}/>}
      {(enGuide || enDefi) && <div className={`tit1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.inconnu`} etat={suivi} /></div>}</div> : null}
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
