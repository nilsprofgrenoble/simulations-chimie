import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./chmModele";
import { JaugeScene, GrapheCarac, LoupeCAN, GrapheReponse, BlocCAN } from "./ChmScene";
import { SvgChaineCarte, SvgPontCarte, SvgAdaptationCarte, SvgCanCarte, SvgResolutionCarte, SvgReponseCarte } from "./ChmSchemas";
import { Chips, StyleAnim } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 374 — « La chaîne de mesure : conditionner et numériser » (première STL, SPCL, Instrumentation).
//  Situation propre au site : jauge à flotteur d'un réservoir de carburant de laboratoire (capteur résistif de 10 à 180 Ω sur 0 à 40 cm).
//  Parcours 1 « Conditionner » : capteur résistif, pont diviseur, choix de la résistance fixe, amplification, saturation, occupation de la pleine échelle.
//  Parcours 2 « Numériser » : CAN (états, quantum, nombre N), sensibilité moyenne, résolution, nombre de bits, pleine échelle, temps de réponse à 90 %.
//  Capacités visées (jamais affichées) : identifier les éléments d'une chaîne de mesure ; décrire le rôle d'un conditionneur ; pont diviseur ; amplification et limites ;
//  numérisation : quantum, nombre d'états, résolution ; temps de réponse. Notions reprises du Moodle SPCL « Instrumentation 1ère », séquence 4, sans ses situations
//  (ni détecteur gel/incendie, ni éclairement d'atelier, ni enceinte climatique, ni pendule, ni CTN, ni niveau d'eau, ni girouette).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 374, CLE_P1 = 'chm1-guide-p1', CLE_P2 = 'chm1-guide-p2';
declarerDefis(SIM_ID, [['a', 'Choisir le facteur d’amplification'], ['bits', 'Choisir le nombre de bits du CAN']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const RF0 = 47, A0 = 6, N0 = 10, PE0 = 5, TAU1 = 1.5;
const UMIN47 = M.umin(RF0), UMAX47 = M.umax(RF0), DU47 = M.dU(RF0);
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(Number(ev.target.value))} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);
const SEL_RF = M.RF_LISTE.map(r => [r, `${r}${NB}Ω`]);

// ---------- réponse à un échelon (animation) ----------
function useEchelon(tau, tmax) {
  const [e, setE] = useState({ t: 0, joue: false });
  useEffect(() => {
    if (!e.joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min((now - der) / 1000, 0.05); der = now; setE(x => { const nt = Math.min(tmax, x.t + dt * 1.2); return { t: nt, joue: nt < tmax }; }); raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [e.joue, tmax, tau]);
  return { t: e.t, joue: e.joue, setT: t => setE({ t, joue: false }), lancer: () => setE({ t: reduitMouvement() ? tmax : 0, joue: !reduitMouvement() }) };
}
function Echelon({ tau, montre90 = true, avecTau }) {
  const L = useEchelon(tau, 10);
  return (
    <div style={{ ...styleBoite, padding: 6 }}>
      <GrapheReponse tau={tau} t={L.t} montre90={montre90}/>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 4px' }}>
        <button onClick={L.lancer} style={styleBouton(true, BLEU)}>▶ Remplir brusquement</button>
        <label style={{ flex: '1 1 160px', minWidth: 0 }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Temps : {nb(L.t, 2)}{NB}s</span>
          <input type="range" min={0} max={10} step={0.05} value={L.t} onChange={ev => L.setT(Number(ev.target.value))} aria-label="Temps après le remplissage" style={{ width: '100%', minHeight: 30 }}/>
        </label>
      </div>
      {avecTau && <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '2px 6px 4px' }}>Constante de temps de l’ensemble capteur et conditionneur : τ = {nb(tau, 1)}{NB}s.</div>}
    </div>);
}

// ---------- scènes du parcours 1 ----------
const CFG1 = {
  jauge: { niveau: 1, h: 18 },
  capteur: { niveau: 1, curH: true },
  cond: { niveau: 2, curH: true, Rf: 100 },
  pont: { niveau: 2, h: 20, Rf: 100, cacheU: true },
  caract: { niveau: 2, curH: true, Rf: 100, graphe: true, A: 1, pe: false },
  choixRf: { niveau: 2, curH: true, selRf: true, graphe: true, A: 1, pe: false, chipsDU: true },
  plein: { niveau: 2, Rf: 47, curH: true, graphe: true, A: 1, pe: true },
  ampli: { niveau: 3, Rf: 47, curH: false, h: 20, A: 4, graphe: true, pe: true, noLabel: true },
  sat: { niveau: 3, Rf: 47, curH: true, A: 8, graphe: true, pe: true },
  amax: { niveau: 3, Rf: 47, curH: false, h: 20, A: 8, graphe: true, pe: true, noLabel: true },
  regle: { niveau: 3, Rf: 47, curH: true, curA: true, graphe: true, pe: true, chipsA: true },
  bilan1: { niveau: 3, Rf: 47, curH: true, A: A0, graphe: true, pe: true, chipsA: true },
};
function ScenePartie1({ id, h, setH, Rf, setRf, A, setA }) {
  const c = CFG1[id], hh = c.h ?? h, rf = c.Rf ?? Rf, a = c.A ?? A;
  const dU = M.dU(rf);
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <JaugeScene h={hh} Rf={rf} A={a} n={N0} pe={PE0} niveau={c.niveau} cacheU={c.cacheU}/>
        {c.curH && <div style={{ margin: '4px 8px' }}><Curseur nom="Niveau de carburant (réglage de l’expérience)" valeur={h} onChange={setH} min={0} max={40} pas={1} unite={`${NB}cm`} decimales={0} couleur="#ea580c"/></div>}
        {c.selRf && <div style={{ margin: '6px 8px' }}><Choix nom="Résistance fixe Rf du pont" valeur={Rf} onChange={setRf} options={SEL_RF} aide="Essayez chaque valeur et regardez la variation de tension ΔU entre réservoir vide et plein."/></div>}
        {c.curA && <div style={{ margin: '4px 8px' }}><Curseur nom="Facteur d’amplification A" valeur={A} onChange={setA} min={1} max={10} pas={0.1} unite="" decimales={1} couleur="#0369a1"/></div>}
      </div>
      {c.graphe && <div style={{ ...styleBoite, padding: 6 }}>
        <GrapheCarac Rf={rf} A={a} pe={PE0} h={hh} montrePE={c.pe} etiquette={!c.noLabel}/>
        {(c.chipsDU || c.chipsA) && <Chips items={c.chipsA
          ? [['Us au niveau maximal', `${nb(M.uDeH(40, rf, a), 2)}${NB}V`, a * M.umax(rf) > M.VSAT ? '#dc2626' : '#15803d'], ['Part de la pleine échelle utilisée', `${nb(M.fraction(rf, a, PE0) * 100, 0)}${NB}%`, '#7c3aed']]
          : [['ΔU (plein − vide)', `${nb(dU * 1000, 0)}${NB}mV`, '#15803d'], ['Rf', `${rf}${NB}Ω`, '#0369a1']]}/>}
      </div>}
    </div>);
}

// ---------- scènes du parcours 2 ----------
function ScenePartie2({ id, h, setH, U, setU }) {
  const bloc = { etats: { montreN: false, u: 2 }, quantum: { montreN: false, u: 2 }, nombre: { montreN: false, u: 1.75 } }[id];
  const echelon = id === 'reponse' ? TAU1 : id === 'attendre' ? 3 : id === 'bilan2' ? TAU1 : null;
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {bloc && <div style={{ ...styleBoite, padding: 6 }}><BlocCAN u={bloc.u} n={N0} pe={PE0} montreN={bloc.montreN}/></div>}
      {id === 'escalier' && <div style={{ ...styleBoite, padding: 6 }}>
        <LoupeCAN u={U} pe={PE0} n={N0}/>
        <div style={{ margin: '4px 8px' }}><Curseur nom="Tension U à l’entrée du CAN" valeur={U} onChange={setU} min={0.5} max={4.5} pas={0.0005} unite={`${NB}V`} decimales={4} couleur="#7c3aed"/></div>
      </div>}
      {id === 'numerique' && <div style={{ ...styleBoite, padding: 6 }}>
        <JaugeScene h={h} Rf={RF0} A={A0} n={N0} pe={PE0} niveau={4}/>
        <div style={{ margin: '4px 8px' }}><Curseur nom="Niveau de carburant (réglage de l’expérience)" valeur={h} onChange={setH} min={0} max={40} pas={0.5} unite={`${NB}cm`} decimales={1} couleur="#ea580c"/></div>
      </div>}
      {['sens', 'resolution', 'ampli1'].includes(id) && <div style={{ ...styleBoite, padding: 6 }}><GrapheCarac Rf={RF0} A={id === 'ampli1' ? 1 : A0} pe={PE0} h={20} etiquette={false}/></div>}
      {id === 'bits' && <div style={{ ...styleBoite, padding: 6 }}><BlocCAN u={2} n={12} pe={PE0} montreN={false} aria="Convertisseur analogique-numérique dont on cherche le nombre de bits."/></div>}
      {id === 'pe' && <div style={{ ...styleBoite, padding: 6 }}><GrapheCarac Rf={RF0} A={A0} pe={PE0} h={20} etiquette={false}/></div>}
      {echelon && <Echelon tau={echelon} montre90 avecTau={id !== 'reponse'}/>}
    </div>);
}

// ---------- exploration ----------
function Exploration() {
  const [h, setH] = useState(25), [Rf, setRf] = useState(RF0), [A, setA] = useState(A0), [n, setN] = useState(N0), [pe, setPe] = useState(PE0), [tau, setTau] = useState(TAU1);
  const [ouv, setOuv] = useState({ cond: true, can: false, rep: false });
  const U = M.uPont(M.rDeH(h), Rf), Us = M.uAmpli(U, A), q = M.quantum(pe, n);
  const hs = M.saturePourH(Rf, A), res = M.resolution(Rf, A, pe, n) * 10;
  return (
    <div className="chm-ex">
      <div className="chm-a" style={{ ...styleBoite, padding: 6 }}>
        <JaugeScene h={h} Rf={Rf} A={A} n={n} pe={pe} niveau={5}/>
        <div style={{ margin: '4px 8px' }}><Curseur nom="Niveau de carburant" valeur={h} onChange={setH} min={0} max={40} pas={0.5} unite={`${NB}cm`} decimales={1} couleur="#ea580c"/></div>
        <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '2px 8px 4px' }}>Déplacez le niveau : le capteur, le conditionneur, le CAN et l’afficheur réagissent en même temps.</div>
      </div>
      <div className="chm-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <Section titre={`Conditionneur · Rf = ${Rf}${NB}Ω · A = ${nb(A, 1)}`} ouvert={ouv.cond} onBascule={() => setOuv(o => ({ ...o, cond: !o.cond }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Résistance fixe Rf du pont" valeur={Rf} onChange={setRf} options={SEL_RF} aide="Elle règle la variation de tension ΔU du pont diviseur."/>
            <Curseur nom="Facteur d’amplification A" valeur={A} onChange={setA} min={1} max={10} pas={0.1} unite="" decimales={1} couleur="#0369a1"/>
            <div style={{ fontSize: 13, color: KIT.txt2 }}>Au-delà de 5 V, la sortie de l’amplificateur sature.</div>
          </div>
        </Section>
        <Section titre={`CAN · ${n} bits · pleine échelle ${nb(pe, pe % 1 ? 1 : 0)}${NB}V`} ouvert={ouv.can} onBascule={() => setOuv(o => ({ ...o, can: !o.can }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Nombre de bits n" valeur={n} onChange={setN} options={M.BITS.map(b => [b, `${b} bits`])} aide="Un bit de plus : deux fois plus de nombres possibles."/>
            <Choix nom="Pleine échelle du CAN" valeur={pe} onChange={setPe} options={M.PES.map(v => [v, `${nb(v, v % 1 ? 1 : 0)}${NB}V`])} aide="Tension maximale que le CAN accepte à son entrée."/>
          </div>
        </Section>
        <Section titre={`Réponse à un remplissage brusque · τ = ${nb(tau, 1)}${NB}s`} ouvert={ouv.rep} onBascule={() => setOuv(o => ({ ...o, rep: !o.rep }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Constante de temps τ de l’ensemble" valeur={tau} onChange={setTau} options={M.TAUS.map(v => [v, `${nb(v, 1)}${NB}s`])} aide="Un capteur plus lent a un temps de réponse plus long."/>
            <Echelon tau={tau}/>
          </div>
        </Section>
      </div>
      <div className="chm-c" style={{ ...styleBoite, padding: 6 }}>
        <GrapheCarac Rf={Rf} A={A} pe={pe} h={h}/>
        <Chips items={[['ΔU du pont', `${nb(M.dU(Rf) * 1000, 0)}${NB}mV`, '#15803d'], ['Part de la pleine échelle', `${nb(M.fraction(Rf, A, pe) * 100, 0)}${NB}%`, '#7c3aed'], ['Quantum q', `${nb(q * 1000, 2)}${NB}mV`, '#0369a1'], ['Résolution moyenne', `${nb(res, 2)}${NB}mm`, '#b45309'], ['Saturation', hs === null ? 'aucune' : `au-dessus de ${nb(hs, 0)}${NB}cm`, hs === null ? '#15803d' : '#dc2626']]}/>
        <div style={{ fontSize: 13, color: KIT.txt2, margin: '4px 8px' }}>Us = {nb(Us, 3)}{NB}V à {nb(h, 1)}{NB}cm. La résolution est calculée avec la pente moyenne de la caractéristique : elle est meilleure en bas du réservoir qu’en haut.</div>
      </div>
      <div className="chm-d" style={{ ...styleBoite, padding: 6 }}><LoupeCAN u={Us} pe={pe} n={n}/></div>
    </div>);
}

export function SimulationChm() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('chm1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [h, setH] = useState(25), [Rf, setRf] = useState(100), [A, setA] = useState(8), [U, setU] = useState(1.75), [h2, setH2] = useState(20);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('a');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;

  const okRf = Rf === 47, okA = A >= 5.5 && A <= 6.31;
  const ETAPES1 = [
    { id: 'jauge', titre: 'Mesurer le niveau d’un réservoir',
      texte: <>Un laboratoire veut afficher, sur un écran, le <strong>niveau de carburant</strong> d’un réservoir de 40{NB}cm de hauteur. Un <strong>flotteur</strong> suit la surface du liquide et déplace le curseur d’un <strong>capteur résistif</strong> : sa résistance varie avec le niveau. Toute la suite construit la <strong>chaîne de mesure</strong> qui transforme ce niveau en un nombre affiché.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur physique mesurée, et quelle grandeur électrique le capteur délivre-t-il ?', ordreFixe: true, bonne: 1,
        options: ['Le niveau, converti en un nombre N', 'Le niveau, converti en une résistance', 'Une résistance, convertie en un niveau', 'Une tension, convertie en une résistance'],
        expl: 'Le capteur transforme la grandeur physique (le niveau) en grandeur électrique, ici une résistance. Le nombre N n’apparaît que plus loin, à la sortie du convertisseur.',
        indice: 'Un capteur prend en entrée la grandeur physique et fournit en sortie une grandeur électrique. Qu’est-ce qui varie avec la position du curseur ?' } },
    { id: 'capteur', titre: 'La résistance du capteur',
      texte: <>La résistance du capteur vaut <strong>10{NB}Ω</strong> quand le réservoir est vide (h = 0) et <strong>180{NB}Ω</strong> quand il est plein (h = 40{NB}cm). Elle varie <strong>linéairement</strong> (de façon affine) avec le niveau h. Déplacez le curseur de niveau et regardez la résistance R.</>,
      tache: { type: 'num', q: 'Quelle est la résistance du capteur pour un niveau de 30 cm (en Ω) ?', unite: 'Ω', vrai: M.rDeH(30), tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'R pour h = 30 cm',
        calcul: () => ['Pente : frac(180 − 10|40) = 4,25 Ω par cm.', 'R = 10 + 4,25 × 30 = 137,5 Ω.'],
        pieges: [[4.25 * 30, 'Vous avez oublié les 10 Ω du réservoir vide : R = 10 + 4,25 × h.', 0.01], [180 * 30 / 40, 'Vous avez pris 0 Ω pour le réservoir vide : le capteur vaut 10 Ω à vide.', 0.01]],
        expl: 'R = 10 + frac(180 − 10|40) × 30 = 10 + 4,25 × 30 = 137,5 Ω.', indice: 'Pente = frac(R plein − R vide|40 cm), puis R = R vide + pente × h.' } },
    { id: 'cond', titre: 'Pourquoi un conditionneur ?',
      texte: <>Le calculateur de la chaîne est un microcontrôleur. Il ne lit pas une résistance : son convertisseur analogique-numérique (CAN) mesure une <strong>tension</strong>. Entre le capteur et le CAN, on place un <strong>conditionneur</strong>. Ici, c’est un <strong>pont diviseur de tension</strong> : un générateur de 1,00{NB}V alimente en série une résistance fixe Rf et le capteur.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne peut-on pas relier directement le capteur à l’entrée du CAN ?', ordreFixe: true, bonne: 2,
        options: ['Parce que le capteur est trop lent pour suivre le rythme de conversion du CAN', 'Parce que le CAN ne peut lire que des nombres entiers, pas des valeurs décimales', 'Parce que le CAN lit une tension, alors que le capteur donne une résistance', 'Parce que la résistance du capteur est trop faible pour être mesurée'],
        expl: 'Le CAN convertit une tension en nombre. Le conditionneur transforme la variation de résistance du capteur en variation de tension, dans une gamme adaptée à l’entrée du CAN.',
        indice: 'Quelle grandeur électrique le CAN sait-il mesurer ? Quelle grandeur le capteur fournit-il ?' } },
    { id: 'pont', titre: 'La tension du pont diviseur',
      retenirTitre: 'Une chaîne de mesure', retenir: <><SvgChaineCarte/><ul style={ULS}><li>Le <strong>capteur</strong> transforme la grandeur physique en grandeur électrique.</li><li>Le <strong>conditionneur</strong> adapte ce signal au CAN ; le <strong>CAN</strong> le transforme en nombre N.</li><li>Le <strong>calculateur</strong> en déduit la valeur de la grandeur, que l’<strong>afficheur</strong> montre.</li></ul></>,
      texte: <>Le pont est alimenté sous E = 1,00{NB}V avec Rf = 100{NB}Ω. La tension Us aux bornes du <strong>capteur</strong> se calcule avec la loi d’Ohm et la loi des mailles : Us = E × <Frac haut={<>R</>} bas={<>R + Rf</>}/>. Le niveau est de <strong>20{NB}cm</strong>, donc le capteur vaut R = 95{NB}Ω.</>,
      tache: { type: 'num', q: 'Quelle est la tension Us aux bornes du capteur (en V) ?', unite: 'V', vrai: M.uPont(95, 100), tol: 0.01, affiche: v => nb(v, 3), cs: 3, carnet: 'Us pour h = 20 cm (Rf = 100 Ω)',
        calcul: () => ['Les deux résistances sont en série : courant I = frac(1,00|95 + 100) = 5,13 mA.', 'Us = R × I = 95 × 5,13·10⁻³ = 0,487 V.', 'Autrement dit Us = E × frac(R|R + Rf) = 1,00 × frac(95|195) = 0,487 V.'],
        pieges: [[1 * 100 / 195, 'Vous avez calculé la tension aux bornes de Rf : Us est la tension aux bornes du capteur, R au numérateur.', 0.01], [95 / 100, 'Il faut diviser par R + Rf = 195 Ω, pas par Rf seule.', 0.01]],
        expl: 'Us = 1,00 × frac(95|95 + 100) = 0,487 V.', indice: 'Us = E × frac(R|R + Rf) avec E = 1,00 V, R = 95 Ω et Rf = 100 Ω.' } },
    { id: 'caract', titre: 'La caractéristique de l’ensemble capteur et conditionneur',
      texte: <>La courbe donne la tension Us en fonction du niveau, pour Rf = 100{NB}Ω. Déplacez le curseur de niveau pour parcourir la courbe. La zone violette est la <strong>pleine échelle du CAN</strong> : de 0 à 5{NB}V.</>,
      tache: { type: 'qcm', q: 'Quand le niveau augmente, comment varie la tension Us ?', ordreFixe: true, bonne: 3,
        options: ['Elle diminue : le capteur devient de plus en plus résistant', 'Elle reste constante : le pont diviseur stabilise la tension de sortie', 'Elle augmente proportionnellement au niveau (droite, sans aplatissement)', 'Elle augmente, mais de moins en moins vite (courbe qui s’aplatit)'],
        expl: 'R augmente avec h, donc Us = E × frac(R|R + Rf) augmente. Ce n’est pas une droite : la courbe s’aplatit quand R devient grand devant Rf. La caractéristique de l’ensemble n’est pas celle du capteur seul.',
        indice: 'Regardez la courbe : sa pente est-elle la même en bas et en haut du réservoir ?' } },
    { id: 'choixRf', titre: 'Choisir la résistance fixe',
      retenirTitre: 'Le pont diviseur de tension', retenir: <><SvgPontCarte/><ul style={ULS}><li>Us = E × <Frac haut={<>R</>} bas={<>R + Rf</>}/> : la tension suit R, mais pas de façon affine.</li><li>Le choix de Rf règle la <strong>variation de tension</strong> ΔU disponible.</li></ul></>,
      texte: <>Plus la variation de tension ΔU entre réservoir vide et réservoir plein est grande, mieux le CAN pourra distinguer deux niveaux. <strong>Choisissez la valeur de Rf</strong> (dans la série proposée) qui donne le plus grand ΔU.</>,
      tache: { type: 'action', ok: okRf, consigne: okRf ? '✓ Rf = 47 Ω donne la plus grande variation de tension de la série.' : 'Essayez les huit valeurs de Rf et gardez celle qui donne le plus grand ΔU.', attente: okRf ? null : 'Le ΔU est écrit sous le graphique.' } },
    { id: 'plein', titre: 'Quelle part de la pleine échelle ?',
      texte: <>Avec Rf = 47{NB}Ω, la tension du pont vaut <strong>{nb(UMIN47 * 1000, 0)}{NB}mV</strong> réservoir vide et <strong>{nb(UMAX47 * 1000, 0)}{NB}mV</strong> réservoir plein. L’entrée du CAN accepte de 0 à <strong>5{NB}V</strong> : c’est sa pleine échelle.</>,
      tache: { type: 'num', q: 'Quelle part de la pleine échelle occupe la variation de tension ΔU (en %) ?', unite: '%', vrai: DU47 / 5 * 100, tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 'part de la pleine échelle occupée sans amplification',
        calcul: () => [`ΔU = ${nb(UMAX47 * 1000, 0)} − ${nb(UMIN47 * 1000, 0)} = ${nb(DU47 * 1000, 0)} mV.`, `Part = frac(${nb(DU47, 3)}|5) = ${nb(DU47 / 5 * 100, 1)} %.`],
        pieges: [[DU47, 'C’est ΔU en volts : comparez-le à la pleine échelle (5 V) et exprimez-le en pourcent.', 0.02], [UMAX47 / 5 * 100, 'Vous avez utilisé la tension maximale seule : c’est la variation ΔU (plein − vide) qui compte.', 0.03]],
        expl: 'ΔU = 793 − 175 = 618 mV, soit frac(0,618|5) = 12,4 % de la pleine échelle : le CAN n’utilise qu’une petite partie de sa plage.', indice: 'ΔU = tension du pont plein − tension du pont vide ; part = frac(ΔU|5 V) × 100.' } },
    { id: 'ampli', titre: 'Amplifier la tension',
      texte: <>On ajoute au conditionneur un <strong>amplificateur</strong> : il multiplie la tension du pont par un facteur A = <Frac haut={<>Vs</>} bas={<>Ve</>}/>. Ici, A = 4. Au niveau maximal (40{NB}cm), la tension du pont vaut {nb(UMAX47, 3)}{NB}V.</>,
      tache: { type: 'num', q: 'Quelle est la tension de sortie de l’amplificateur au niveau maximal (en V) ?', unite: 'V', vrai: 4 * UMAX47, tol: 0.01, affiche: v => nb(v, 2), cs: 3, carnet: 'tension de sortie avec A = 4',
        calcul: () => [`Vs = A × Ve = 4 × ${nb(UMAX47, 3)} = ${nb(4 * UMAX47, 2)} V.`], pieges: [[UMAX47, 'C’est la tension avant l’amplificateur : multipliez-la par A = 4.', 0.01], [UMAX47 / 4, 'On multiplie par A, on ne divise pas : A = Vs / Ve.', 0.01]],
        expl: `Vs = 4 × ${nb(UMAX47, 3)} = ${nb(4 * UMAX47, 2)} V : la tension utile couvre une plus grande part de la pleine échelle.`, indice: 'A = frac(Vs|Ve), donc Vs = A × Ve.' } },
    { id: 'sat', titre: 'Amplifier trop',
      texte: <>On règle maintenant A = 8. L’amplificateur est alimenté sous 5{NB}V : <strong>sa sortie ne peut pas dépasser 5{NB}V</strong> (limite en amplitude). Déplacez le niveau et regardez la courbe.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand le réservoir est presque plein ?', ordreFixe: true, bonne: 0,
        options: ['La sortie sature à 5 V : les niveaux élevés ne se distinguent plus', 'La sortie continue d’augmenter jusqu’à 6,3 V sans problème', 'La sortie diminue pour revenir sous 5 V quand le niveau monte', 'Le CAN délivre un nombre plus grand que 1 023 pour coder la tension'],
        expl: 'À partir d’un certain niveau, A × Ve dépasse 5 V : la sortie reste bloquée à 5 V (saturation). Deux niveaux différents donnent alors la même tension, donc le même nombre N : l’information est perdue.',
        indice: 'Regardez où la courbe se coupe : que devient la tension après le coude ?' } },
    { id: 'amax', titre: 'Le facteur d’amplification maximal',
      texte: <>Pour ne jamais saturer, la sortie doit rester inférieure ou égale à <strong>5{NB}V</strong> au niveau maximal, où la tension du pont vaut {nb(UMAX47, 3)}{NB}V.</>,
      tache: { type: 'num', q: 'Quel est le facteur d’amplification maximal A qui évite la saturation ?', unite: '', vrai: M.Amax(RF0), tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'A maximal sans saturation',
        calcul: () => [`A × ${nb(UMAX47, 3)} ≤ 5, donc A ≤ frac(5|${nb(UMAX47, 3)}) = ${nb(M.Amax(RF0), 2)}.`], pieges: [[UMAX47 / 5, 'Rapport inversé : A = Vs / Ve, avec Vs = 5 V et Ve la tension du pont.', 0.02], [5, 'Le pont ne délivre pas 1 V mais ' + nb(UMAX47, 3) + ' V au niveau maximal.', 0.02]],
        expl: `A max = frac(5|${nb(UMAX47, 3)}) = ${nb(M.Amax(RF0), 1)}.`, indice: 'A × (tension maximale du pont) ≤ 5 V.' } },
    { id: 'regle', titre: 'Régler l’amplification',
      texte: <>Réglez le facteur A pour que la tension <strong>occupe presque toute la pleine échelle sans jamais saturer</strong> : prenez une valeur proche du maximum calculé, sans le dépasser.</>,
      tache: { type: 'action', ok: okA, consigne: okA ? '✓ A est proche du maximum, sans saturation.' : A > 6.31 ? 'Trop grand : la sortie sature au niveau maximal.' : 'Trop petit : le CAN n’utilise pas toute sa pleine échelle.', attente: okA ? null : 'Réglez A entre 5,5 et 6,3.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Occuper la pleine échelle', retenir: <><SvgAdaptationCarte/><ul style={ULS}><li>Sans amplification, la variation de tension n’occupe qu’une petite part de la pleine échelle.</li><li>A max = <Frac haut={<>Vsat</>} bas={<>tension maximale du pont</>}/> : au-delà, la sortie sature.</li></ul></>,
      texte: <>Vous savez dire ce que fait chaque bloc d’une chaîne de mesure, calculer la tension d’un pont diviseur, choisir la résistance fixe, et régler l’amplification pour occuper la pleine échelle sans saturer. Parcours suivant : « 2. Numériser ».</>, tache: null },
  ];

  const q0 = M.quantum(PE0, N0), s6 = M.sensMoy(RF0, A0), s1 = M.sensMoy(RF0, 1);
  const ETAPES2 = [
    { id: 'numerique', titre: 'Du signal analogique au nombre',
      texte: <>La tension de sortie du conditionneur peut prendre <strong>n’importe quelle valeur</strong> entre 0 et 5{NB}V : c’est un signal <strong>analogique</strong>. Le microcontrôleur ne manipule que des <strong>nombres</strong> en nombre limité. Le CAN (10 bits, de 0 à 5{NB}V) fait le passage. Déplacez le niveau et regardez N.</>,
      tache: { type: 'qcm', q: 'Quelle différence y a-t-il entre l’entrée et la sortie du CAN ?', ordreFixe: true, bonne: 2,
        options: ['L’entrée est un nombre binaire, la sortie une tension analogique continue', 'L’entrée et la sortie sont toutes les deux analogiques, seule l’amplitude change', 'L’entrée peut prendre une infinité de valeurs, la sortie un nombre limité d’entiers', 'L’entrée est un nombre entier compris entre 0 et 1 023, la sortie une tension'],
        expl: 'Un CAN transforme une tension analogique (une infinité de valeurs possibles) en un nombre entier N parmi un nombre fini de valeurs. Plusieurs tensions voisines donnent le même N.', indice: 'Combien de valeurs différentes une tension peut-elle prendre ? Et le nombre N ?' } },
    { id: 'etats', titre: 'Les nombres possibles à la sortie',
      texte: <>Un CAN à <strong>n bits</strong> peut donner <strong>2ⁿ</strong> nombres différents, en commençant à 0. Le nombre N = 0 correspond à 0{NB}V ; le plus grand nombre correspond à la <strong>pleine échelle</strong>.</>,
      tache: { type: 'num', q: 'Quel est le plus grand nombre N que peut donner ce CAN de 10 bits ?', unite: '', vrai: 1023, tol: 0.0005, affiche: v => nb(v, 0), cs: 4, carnet: 'plus grand N, 10 bits',
        calcul: () => ['10 bits : 2¹⁰ = 1 024 nombres possibles, de 0 à 1 023.'], pieges: [[1024, 'Il y a 1 024 nombres possibles, mais on commence à 0 : le plus grand est 1 023.', 0.0005], [10, 'C’est le nombre de bits : il y a 2¹⁰ nombres possibles.', 0.0005]],
        expl: '2¹⁰ = 1 024 nombres, de 0 à 1 023 : le plus grand N vaut 1 023.', indice: 'Nombre d’états = 2ⁿ ; le premier est 0, donc le dernier est 2ⁿ − 1.' } },
    { id: 'quantum', titre: 'Le quantum',
      texte: <>Le <strong>quantum q</strong> est la variation de tension qui fait passer N à l’entier suivant. Hypothèse de la simulation : le plus grand nombre (1 023) correspond à la pleine échelle (5{NB}V), donc q = <Frac haut={<>pleine échelle</>} bas={<>2ⁿ − 1</>}/>. (Certains documents écrivent <Frac haut={<>pleine échelle</>} bas={<>2ⁿ</>}/> : l’écart est inférieur à 0,1{NB}% pour 10 bits.)</>,
      tache: { type: 'num', q: 'Quel est le quantum de ce CAN, en mV ?', unite: 'mV', vrai: q0 * 1000, tol: 0.005, affiche: v => nb(v, 2), cs: 3, carnet: 'quantum du CAN 10 bits, 5 V',
        calcul: () => ['q = frac(5|1 023) = 4,89·10⁻³ V = 4,89 mV.'], pieges: [[q0, 'C’est le quantum en volts : l’énoncé le demande en millivolts (1 V = 1 000 mV).', 0.005], [5 / 10 * 1000, 'On divise par le nombre d’états 2ⁿ − 1, pas par le nombre de bits.', 0.005]],
        expl: 'q = frac(5|1 023) ≈ 4,89 mV.', indice: 'q = frac(pleine échelle|2ⁿ − 1), puis convertissez en mV.' } },
    { id: 'nombre', titre: 'Le nombre N pour une tension donnée',
      texte: <>Le nombre N est le nombre entier le plus proche de <Frac haut={<>U</>} bas={<>q</>}/>. La tension à l’entrée du CAN vaut <strong>U = 1,75{NB}V</strong> et le quantum q = 4,89{NB}mV.</>,
      tache: { type: 'num', q: 'Quel nombre N le CAN délivre-t-il ?', unite: '', vrai: M.nDeU(1.75, PE0, N0), tol: 0.003, affiche: v => nb(v, 0), cs: 3, carnet: 'N pour U = 1,75 V',
        calcul: () => ['N = frac(1,75|0,00489) = 358,05, arrondi à 358.'], pieges: [[1.75 / 5 * 100, 'Pourcentage de la pleine échelle, pas N : divisez U par le quantum q.', 0.01]],
        expl: 'N = frac(U|q) = frac(1,75|0,004888) ≈ 358.', indice: 'N = frac(U|q) avec U et q dans la même unité (V ou mV).' } },
    { id: 'escalier', titre: 'L’escalier du CAN',
      texte: <>La loupe montre N en fonction de U autour de la tension réglée : un <strong>escalier</strong>. Faites glisser U très lentement et observez quand N change.</>,
      tache: { type: 'qcm', q: 'Deux tensions qui diffèrent de 1 mV peuvent-elles donner le même nombre N ?', ordreFixe: true, bonne: 1,
        options: ['Non : N change à chaque variation de 1 mV de la tension d’entrée', 'Oui : un pas de l’escalier vaut le quantum, ici 4,89 mV', 'Non : N dépend seulement du nombre de bits du convertisseur', 'Oui, mais seulement si la tension U est proche de 0 V ou de 5 V'],
        expl: 'N ne change que lorsque U franchit le milieu d’un pas de largeur q = 4,89 mV. Les tensions qui diffèrent de moins de q (souvent) donnent le même N : le CAN ne voit pas les variations plus petites que le quantum.', indice: 'Comparez 1 mV à la largeur d’une marche de l’escalier.' } },
    { id: 'sens', titre: 'La sensibilité de la chaîne',
      retenirTitre: 'Le convertisseur (CAN)', retenir: <><SvgCanCarte/><ul style={ULS}><li>n bits : 2ⁿ nombres, de 0 à 2ⁿ − 1.</li><li>Quantum q = <Frac haut={<>pleine échelle</>} bas={<>2ⁿ − 1</>}/> ; N est l’entier le plus proche de <Frac haut={<>U</>} bas={<>q</>}/>.</li></ul></>,
      texte: <>Avec l’amplificateur réglé sur A = 6, la tension de sortie du conditionneur varie de <strong>{nb(A0 * UMIN47, 2)}{NB}V</strong> (réservoir vide) à <strong>{nb(A0 * UMAX47, 2)}{NB}V</strong> (réservoir plein), sur 40{NB}cm. On prend la <strong>pente moyenne</strong> de la caractéristique (la courbe n’est pas une droite).</>,
      tache: { type: 'num', q: 'Quelle est la sensibilité moyenne de l’ensemble capteur et conditionneur (en mV par cm) ?', unite: 'mV/cm', vrai: s6 * 1000, tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'sensibilité moyenne, A = 6',
        calcul: () => [`s = frac(${nb(A0 * UMAX47, 2)} − ${nb(A0 * UMIN47, 2)}|40) = ${nb(s6 * 1000, 1)} mV par cm.`], pieges: [[A0 * (UMAX47 - UMIN47), 'C’est la variation totale de tension : divisez-la par 40 cm pour obtenir une sensibilité par cm.', 0.02], [s6, 'Résultat en V par cm : l’énoncé demande des mV par cm (× 1 000).', 0.02]],
        expl: `s = frac(variation de tension|variation de niveau) = frac(${nb((A0 * UMAX47 - A0 * UMIN47), 2)} V|40 cm) ≈ ${nb(s6 * 1000, 1)} mV/cm.`, indice: 's = frac(Δ Us|Δ h) avec Δh = 40 cm.' } },
    { id: 'resolution', titre: 'La résolution de la mesure',
      texte: <>La <strong>résolution</strong> est la plus petite variation de niveau qui fait changer N d’une unité : c’est le quantum divisé par la sensibilité. Ici s = {nb(s6 * 1000, 1)}{NB}mV/cm et q = 4,89{NB}mV.</>,
      tache: { type: 'num', q: 'Quelle est la résolution de la mesure de niveau (en mm) ?', unite: 'mm', vrai: M.resolution(RF0, A0, PE0, N0) * 10, tol: 0.03, affiche: v => nb(v, 2), cs: 2, carnet: 'résolution, A = 6, 10 bits',
        calcul: () => [`Résolution = frac(q|s) = frac(4,89|${nb(s6 * 1000, 1)}) = ${nb(q0 * 1000 / (s6 * 1000), 3)} cm = ${nb(M.resolution(RF0, A0, PE0, N0) * 10, 2)} mm.`], pieges: [[M.resolution(RF0, A0, PE0, N0), 'Résultat en cm : l’énoncé demande des mm (× 10).', 0.03], [s6 * 1000 / (q0 * 1000) * 10, 'Rapport inversé : la résolution est q divisé par s.', 0.03]],
        expl: `Résolution = frac(4,89 mV|${nb(s6 * 1000, 1)} mV/cm) ≈ ${nb(M.resolution(RF0, A0, PE0, N0), 3)} cm ≈ ${nb(M.resolution(RF0, A0, PE0, N0) * 10, 2)} mm.`, indice: 'Résolution = frac(q|s) ; attention aux unités : mV et mV par cm, résultat en cm puis en mm.' } },
    { id: 'ampli1', titre: 'Et sans amplification ?',
      texte: <>Sans amplificateur (A = 1), la sensibilité moyenne est six fois plus petite : <strong>{nb(s1 * 1000, 1)}{NB}mV/cm</strong>. Le CAN est le même (q = 4,89{NB}mV).</>,
      tache: { type: 'num', q: 'Quelle est alors la résolution de la mesure (en mm) ?', unite: 'mm', vrai: M.resolution(RF0, 1, PE0, N0) * 10, tol: 0.03, affiche: v => nb(v, 2), cs: 2, carnet: 'résolution sans amplification',
        calcul: () => [`Résolution = frac(4,89|${nb(s1 * 1000, 1)}) = ${nb(M.resolution(RF0, 1, PE0, N0), 3)} cm = ${nb(M.resolution(RF0, 1, PE0, N0) * 10, 2)} mm.`], pieges: [[M.resolution(RF0, 1, PE0, N0), 'Résultat en cm : l’énoncé demande des mm.', 0.03]],
        expl: `Résolution ≈ ${nb(M.resolution(RF0, 1, PE0, N0) * 10, 2)} mm : environ six fois moins bonne qu’avec A = 6.`, indice: 'Même formule : frac(q|s), avec la nouvelle sensibilité.' } },
    { id: 'bits', titre: 'Choisir le nombre de bits',
      retenirTitre: 'La résolution', retenir: <><SvgResolutionCarte/><ul style={ULS}><li>Résolution = <Frac haut={<>q</>} bas={<>s</>}/> : quantum divisé par sensibilité.</li><li>Plus de bits ou plus d’amplification : résolution plus fine (sans saturer).</li></ul></>,
      texte: <>On garde A = 1 (s = {nb(s1 * 1000, 1)}{NB}mV/cm) et on veut une résolution d’<strong>1{NB}mm</strong> au plus, avec une pleine échelle de 5{NB}V. Il faut que le quantum soit inférieur ou égal à s × 0,1{NB}cm = {nb(s1 * 100, 2)}{NB}mV, avec q = <Frac haut={<>5</>} bas={<>2ⁿ − 1</>}/>.</>,
      tache: { type: 'num', q: 'Quel est le nombre de bits minimal du CAN ?', unite: 'bits', vrai: M.bitsMini(s1, 0.1, 5), tol: 0.001, affiche: v => nb(v, 0), cs: 2, carnet: 'bits minimaux pour 1 mm, A = 1',
        calcul: () => [`q ≤ ${nb(s1 * 100, 2)} mV, donc 2ⁿ − 1 ≥ frac(5000|${nb(s1 * 100, 2)}) = ${nb(5000 / (s1 * 100), 0)}.`, `2¹¹ − 1 = 2 047 (trop petit), 2¹² − 1 = 4 095 (convient) : n = 12 bits.`], pieges: [[11, 'Avec 11 bits, q = frac(5|2 047) = 2,44 mV : plus grand que 1,54 mV, la résolution serait de 1,6 mm.', 0.001], [10, 'Avec 10 bits, q = 4,89 mV : la résolution est de 3,2 mm, c’est le CAN de départ.', 0.001]],
        expl: 'Il faut 2ⁿ − 1 ≥ 3 238 : 11 bits ne suffisent pas (2 047), 12 bits conviennent (4 095).', indice: 'Cherchez le plus petit n tel que 2ⁿ − 1 soit au moins égal à frac(pleine échelle|q maximal).' } },
    { id: 'pe', titre: 'Choisir la pleine échelle',
      texte: <>Avec l’amplificateur réglé sur A = 6, la tension de sortie du conditionneur va jusqu’à <strong>{nb(A0 * UMAX47, 2)}{NB}V</strong>. Quatre CAN de 10 bits sont disponibles : pleine échelle 2,5{NB}V, 3,3{NB}V, 5{NB}V ou 10{NB}V.</>,
      tache: { type: 'qcm', q: 'Quel CAN choisir ?', ordreFixe: true, bonne: 2,
        options: ['Pleine échelle 2,5 V : le quantum est le plus petit', 'Pleine échelle 3,3 V : plus proche de la tension d’alimentation', 'Pleine échelle 5 V : elle couvre la tension maximale', 'Pleine échelle 10 V : plus la plage est grande, mieux c’est'],
        expl: 'La pleine échelle doit être au moins égale à la tension maximale (4,76 V) : 2,5 V et 3,3 V saturent. Parmi les CAN qui conviennent, 5 V donne le plus petit quantum ; 10 V convient aussi mais gaspille la moitié de la plage, donc la résolution est deux fois moins bonne.', indice: 'La tension maximale du conditionneur doit rester dans la plage du CAN, sans en gaspiller.' } },
    { id: 'reponse', titre: 'Le temps de réponse',
      texte: <>On remplit brusquement le réservoir de 10 à 30{NB}cm. L’ensemble capteur et conditionneur ne suit pas instantanément : l’affichage met du temps à atteindre 30{NB}cm. Le <strong>temps de réponse à 90 %</strong> est la durée au bout de laquelle l’affichage a parcouru 90{NB}% de l’écart (28{NB}cm).</>,
      tache: { type: 'num', q: 'Lisez sur le graphique : au bout de combien de temps l’affichage atteint-il 28 cm (en s) ?', unite: 's', vrai: M.tR(TAU1), tol: 0.1, affiche: v => nb(v, 1), cs: 2, carnet: 'temps de réponse à 90 % lu sur le graphique',
        calcul: () => ['Après le remplissage, la courbe passe par 28 cm vers t = 3,5 s : c’est le temps de réponse à 90 %.'], pieges: [[TAU1, 'À t = 1,5 s l’affichage n’est qu’à 63 % de l’écart (environ 22,6 cm) : cherchez 90 %, soit 28 cm.', 0.06]],
        expl: 'La courbe atteint 28 cm (90 % de l’écart de 20 cm) à environ 3,5 s : t90 ≈ 3,5 s.', indice: 'Lancez le remplissage puis déplacez le curseur de temps jusqu’à ce que l’affichage atteigne 28 cm (ligne verte).' } },
    { id: 'attendre', titre: 'Attendre avant de lire',
      texte: <>Pour un système du premier ordre, la sortie atteint 90 % de l’écart quand e<sup>−t/τ</sup> = 0,1, soit <strong>t = τ × ln 10 ≈ 2,3 τ</strong>. Avec τ = 1,5{NB}s, le temps de réponse est 3,5{NB}s. Un capteur plus lent a τ = 3{NB}s.</>,
      tache: { type: 'num', q: 'Quel est le temps de réponse à 90 % avec τ = 3 s (en s) ?', unite: 's', vrai: M.tR(3), tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 'temps de réponse à 90 %, τ = 3 s',
        calcul: () => [`t90 = τ ln 10 = 3 × 2,30 = ${nb(M.tR(3), 1)} s.`], pieges: [[3, 'À t = τ, l’affichage n’a parcouru que 63 % de l’écart : il faut attendre environ 2,3 τ.', 0.03], [M.tR(3) / 3, 'C’est le rapport t90 / τ : multipliez par τ = 3 s.', 0.03]],
        expl: `t90 = 2,3 × 3 ≈ ${nb(M.tR(3), 1)} s.`, indice: 't90 = 2,3 × τ.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Le temps de réponse à 90 %', retenir: <><SvgReponseCarte/><ul style={ULS}><li>Après un changement brusque, la sortie atteint 90 % de l’écart au bout de t90.</li><li>Premier ordre : t90 ≈ 2,3 τ ; il faut attendre t90 avant de lire.</li></ul></>,
      texte: <>Vous savez dire ce que fait un CAN, calculer son quantum et le nombre N, estimer la résolution d’une mesure, choisir le nombre de bits et la pleine échelle, et estimer un temps de réponse. En exploration, réglez la chaîne complète ; en défi, choisissez l’amplification ou le CAN.</>, tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'a' ? { ...M.tirageDefiA(), genre: 'a', verifie: false, corr: false } : { ...M.tirageDefiBits(), genre: 'bits', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'a') { const dq = M.diagDefiA(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiBits(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['a', 'Facteur d’amplification'], ['bits', 'Nombre de bits']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'a' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : le facteur d’amplification maximal</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Une jauge à capteur résistif varie de 10{NB}Ω à <strong>{defi.rmax}{NB}Ω</strong>. Elle est placée dans un pont diviseur alimenté sous E = 1,00{NB}V, avec une résistance fixe <strong>Rf = {defi.Rf}{NB}Ω</strong>. La tension du pont est amplifiée par un facteur A ; la sortie de l’amplificateur est limitée à 5{NB}V. Quel est le facteur d’amplification <strong>maximal</strong> A qui évite toute saturation (au niveau maximal, R = {defi.rmax}{NB}Ω) ? Donnez-le au dixième près.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>A maximal = <input inputMode="decimal" value={defi.txt} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, txt: v, verifie: false, corr: false })); }} aria-label="Facteur d’amplification maximal" style={{ width: 90, minHeight: 40, fontSize: 16, padding: '2px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}` }}/></label>
      <IndiceDefi>Tension maximale du pont : Ve = E × frac(R|R + Rf) avec R = {defi.rmax} Ω. Puis A = frac(5|Ve).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : le nombre de bits du CAN</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Un ensemble capteur et conditionneur a une sensibilité moyenne de <strong>{defi.s}{NB}mV par cm</strong>. On veut mesurer le niveau avec une résolution d’<strong>{M.nbf(defi.delta, defi.delta % 1 ? 1 : 0)}{NB}mm</strong> au plus. Le CAN a une pleine échelle de <strong>{M.nbf(defi.pe, defi.pe % 1 ? 1 : 0)}{NB}V</strong>, avec q = <Frac haut={<>pleine échelle</>} bas={<>2ⁿ − 1</>}/>. Quel est le nombre de bits <strong>minimal</strong> n ?</div>
      <label style={{ ...lbl, fontWeight: 700 }}>n minimal = <input inputMode="numeric" value={defi.txt} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, txt: v, verifie: false, corr: false })); }} aria-label="Nombre de bits minimal" style={{ width: 90, minHeight: 40, fontSize: 16, padding: '2px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}` }}/> bits</label>
      <IndiceDefi>Il faut q ≤ s × résolution (en mV et en cm). Puis cherchez le plus petit n tel que 2ⁿ − 1 ≥ frac(pleine échelle|q).</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'a'
        ? <>Ve = 1,00 × <Frac haut={<>{defi.rmax}</>} bas={<>{defi.rmax} + {defi.Rf}</>}/> = {M.nbf(defi.um, 3)} V ; A max = <Frac haut={<>5</>} bas={<>{M.nbf(defi.um, 3)}</>}/> ≈ <strong>{M.nbf(defi.rep, 1)}</strong>.</>
        : <>q ≤ {defi.s} mV/cm × {M.nbf(defi.delta / 10, 2)} cm = {M.nbf(defi.s * defi.delta / 10, 2)} mV, donc 2ⁿ − 1 ≥ <Frac haut={<>{M.nbf(defi.pe * 1000, 0)}</>} bas={<>{M.nbf(defi.s * defi.delta / 10, 2)}</>}/> = {M.nbf(defi.pe * 1000 / (defi.s * defi.delta / 10), 0)} : n = <strong>{defi.n}</strong> bits.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'a' ? <SvgPontCarte/> : <SvgCanCarte/>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Capteur</strong> : résistance variant linéairement avec le niveau, de 10 Ω (vide) à 180 Ω (40 cm) ; valeurs fictives (aucun capteur réel). Aucun échauffement ni dérive : le capteur est supposé juste.</li>
      <li><strong>Pont diviseur</strong> : alimenté sous 1,00 V (faible tension, par sécurité en atmosphère explosive) ; le capteur est en bas, la résistance fixe Rf en haut ; le CAN et l’amplificateur ne prélèvent aucun courant (impédance d’entrée infinie).</li>
      <li><strong>Amplificateur</strong> : idéal, de facteur A, sortie limitée à 0 – 5 V (saturation au-delà) ; sa limite en fréquence n’est pas modélisée (le niveau varie lentement).</li>
      <li><strong>CAN</strong> : n bits, de 0 à la pleine échelle ; <strong>convention du site : q = <Frac haut={<>pleine échelle</>} bas={<>2ⁿ − 1</>}/></strong> (le nombre 2ⁿ − 1 correspond à la pleine échelle) et N est l’entier le plus proche de U / q. Certains documents prennent q = pleine échelle / 2ⁿ et des intervalles de conversion en escalier : l’écart relatif est de l’ordre de 1/2ⁿ (inférieur à 0,1 % pour 10 bits) mais change la forme exacte de l’escalier.</li>
      <li><strong>Résolution</strong> : calculée avec la pente <strong>moyenne</strong> de la caractéristique sur 40 cm, q / s. La caractéristique d’un pont diviseur n’est pas une droite : la résolution réelle est meilleure en bas du réservoir et moins bonne en haut. L’erreur de quantification est, au mieux, de ± q / 2 ; les erreurs du capteur et du conditionneur ne sont pas modélisées.</li>
      <li><strong>Temps de réponse</strong> : l’ensemble capteur et conditionneur est supposé du premier ordre, de constante de temps τ (valeurs fictives de 0,8 à 3 s) ; t90 = τ ln 10 ≈ 2,3 τ.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec A = 1, essayez les huit valeurs de Rf : laquelle donne le plus grand ΔU ? Est-ce la plus petite, la plus grande ou une valeur intermédiaire ?</li>
        <li>Montez A jusqu’à ce que la sortie sature : à partir de quel niveau les valeurs ne se distinguent-elles plus ?</li>
        <li>Comparez 8, 10, 12 et 16 bits : comment évolue la résolution moyenne ? Quel est l’effet d’un bit de plus ?</li>
        <li>Avec une pleine échelle de 10 V au lieu de 5 V, que devient la résolution ? Pourquoi ?</li>
        <li>Dans la loupe, déplacez le niveau d’un demi-centimètre : N change-t-il en bas du réservoir ? et en haut ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Chaîne : capteur, conditionneur, CAN, calculateur, afficheur.</li>
        <li>Pont diviseur : Us = E × frac(R|R + Rf) ; Rf règle ΔU ; la caractéristique n’est pas une droite.</li>
        <li>Amplification : A = Vs / Ve ; A max = frac(Vsat|Ve max) ; au-delà, saturation.</li>
        <li>CAN n bits : 2ⁿ nombres ; q = frac(pleine échelle|2ⁿ − 1) ; N ≈ frac(U|q).</li>
        <li>Résolution = frac(q|s) ; temps de réponse à 90 % : t90 ≈ 2,3 τ.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/>
      <style>{`
        .chm-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .chm-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .chm-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .chm-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .chm-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "a c" "b c" "d d"; } .chm-ex > .chm-a { grid-area: a; } .chm-ex > .chm-b { grid-area: b; } .chm-ex > .chm-c { grid-area: c; align-self: start; } .chm-ex > .chm-d { grid-area: d; max-width: 480px; margin: 0 auto; width: 100%; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>La chaîne de mesure : conditionner et numériser</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Du <strong>capteur</strong> au <strong>nombre affiché</strong> : on adapte le signal d’une jauge de réservoir avec un <strong>conditionneur</strong>, puis on le <strong>numérise</strong> avec un convertisseur analogique-numérique.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Conditionner'], [2, '2. Numériser']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`chm-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'a' ? suiviA : suiviB}/></div>}</div> : null}
        <div>
          {enGuide && parc === 1 && <ScenePartie1 id={idE} h={h} setH={setH} Rf={Rf} setRf={setRf} A={A} setA={setA}/>}
          {enGuide && parc === 2 && <ScenePartie2 key={idE} id={idE} h={h2} setH={setH2} U={U} setU={setU}/>}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
