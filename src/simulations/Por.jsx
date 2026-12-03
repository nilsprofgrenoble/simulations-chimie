import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./porModele";
import { SceneModul, SceneSpectre } from "./PorScene";
import { SvgPorteuseCarte, SvgSelectionCarte } from "./PorSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 339 — « Porteuse et sélection d’une station » (terminale STL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Une idée : un message de basse fréquence est transporté par une porteuse de haute fréquence (modulation d’amplitude) ; un circuit RLC accordé, filtre passe-bande,
//  sélectionne la station voulue (f0 = 1 / (2π √(LC)), Δf = f0 / Q) et atténue les stations voisines ; sa bande doit rester au moins aussi large que le signal.
//  Capacités visées (jamais affichées à l’élève) : rôle d’une porteuse ; sélection par filtre passe-bande ; f0, Q, bande passante ; choix de Q selon la largeur du signal.
//  Modèle : porModele.js. Troisième des quatre simulations de la séquence 16 (337 atténuation, 338 numérique, 340 fibre).
// ====================================================
const ROUGE = '#6d28d9';
const SIM_ID = 339, CLE_GUIDE = 'por-guide-v1';
declarerDefis(SIM_ID, [['accord', 'Accorder le circuit sur une station'], ['brouillage', 'Station voisine : de combien est-elle atténuée ?']]);
const IDS = ['porteuse', 'modul', 'periode', 'rapport', 'stations', 'f0', 'capa', 'Q', 'bande', 'voisine', 'compromis', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const L0 = 220, C0 = 150, R0 = 12;
const DEF = {
  porteuse: { modul: true }, modul: { modul: true, curs: ['m'] }, periode: { modul: true }, rapport: { modul: true },
  stations: { spectre: true, L: L0, C: 115, R: 30, curs: [] },
  f0: { spectre: true, L: L0, C: C0, R: R0, montreF0: false, montreCourbe: false },
  capa: { spectre: true, L: L0, C: 150, R: R0, curs: ['accord'] },
  Q: { spectre: true, L: L0, C: C0, R: R0 },
  bande: { spectre: true, L: L0, C: C0, R: R0 },
  voisine: { spectre: true, L: L0, C: 142, R: 12, montreCourbe: false, mise: 909 },
  compromis: { spectre: true, L: L0, C: 142, R: 12, curs: ['R'] },
  fin: { spectre: true, L: L0, C: 115, R: 12, curs: ['accord'] },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

// Panneau de scènes partagé par le parcours guidé et l’exploration
function PanneauPor({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [m, setM] = useState(0.6), [L, setL] = useState(cfg.L ?? L0), [Cp, setCp] = useState(cfg.C ?? C0), [R, setR] = useState(cfg.R ?? R0);
  const f0 = M.f0(L * 1e-6, Cp * 1e-12) / 1e3, Q = M.Qserie(L * 1e-6, Cp * 1e-12, R), df = M.bande(f0, Q);
  const accorder = f => setCp(Math.round(M.capaPour(f * 1e3, L * 1e-6) * 1e12 * 10) / 10);
  const montrerM = complet || cfg.modul, montrerS = complet || cfg.spectre;
  const items = complet ? [['Fréquence d’accord', `${nbs(f0, 0)}${NB}kHz`, '#6d28d9'], ['Facteur de qualité Q', nbs(Q, 0), '#475569'], ['Bande passante', `${nbs(df, 1)}${NB}kHz`, '#0369a1']] : [];
  const tune = (complet || cfg.curs?.includes('accord')) ? accorder : null;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {montrerM && <SceneModul m={complet ? m : (cfg.curs?.includes('m') ? m : 0.6)} t={lec.t} etroit={etroit} aria="Un message sonore lent, une porteuse rapide et le signal modulé en amplitude, dont l’enveloppe suit le message."/>}
      {montrerS && <div style={{ marginTop: montrerM ? 10 : 0 }}><SceneSpectre f0={f0} Q={Q} t={lec.t} etroit={etroit} onTune={tune} montreF0={complet || cfg.montreF0 !== false} montreCourbe={complet || cfg.montreCourbe !== false} mise={complet ? null : cfg.mise ?? null} aria="Cinq stations de fréquences différentes et la courbe d’un circuit accordé : les stations proches de la fréquence d’accord sont reçues, les autres sont atténuées."/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
        {(complet || cfg.curs?.includes('m')) && <Curseur id="por-m" label="Taux de modulation" min={0.1} max={1} step={0.05} val={m} onChange={setM} fmt={x => nbs(x, 2)}/>}
        {complet && <Curseur id="por-L" label="Inductance L" min={150} max={470} step={10} val={L} onChange={setL} fmt={x => `${x}${NB}µH`}/>}
        {complet && <Curseur id="por-C" label="Capacité C" min={20} max={500} step={1} val={Cp} onChange={setCp} fmt={x => `${nbs(x, 0)}${NB}pF`}/>}
        {(complet || cfg.curs?.includes('R')) && <Curseur id="por-R" label="Résistance R" min={2} max={60} step={1} val={R} onChange={setR} fmt={x => `${x}${NB}Ω`}/>}
      </div>
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationPor() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('accord');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
    const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const T1 = M.periode(900e3) * 1e6, RAP = M.rapportFreq(900e3, 3e3), F0 = M.f0(220e-6, 150e-12) / 1e3, CAP = M.capaPour(1000e3, 220e-6) * 1e12;
  const QQ = M.Qserie(220e-6, 150e-12, 12), DF = M.bande(F0, QQ), HV = M.H(909, 900, 100), QM = M.QmaxMessage(900, 3);
  const ETAPES = [
    { id: 'porteuse', titre: 'Pourquoi une porteuse ?',
      texte: <>Un son a une fréquence basse (quelques kilohertz au plus), alors que les antennes émettent efficacement des ondes de <strong>haute fréquence</strong>. On fait donc voyager le message sur une onde <strong>porteuse</strong>, de fréquence f<sub>p</sub> bien plus grande. Chaque station utilise sa propre porteuse, ce qui permet d’en recevoir plusieurs à la fois.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle de la porteuse ?', options: ['transporter le message à une fréquence adaptée à l’émission', 'amplifier le message pour qu’il porte plus loin', 'remplacer le message par un signal numérique', 'supprimer le bruit présent dans le message'], bonne: 0,
        expl: 'La porteuse est une onde de haute fréquence que le message vient « moduler » : elle transporte l’information, sans l’amplifier ni la coder en bits.', indice: 'Pensez à ce qui permet à chaque station d’avoir « sa » fréquence.' } },
    { id: 'modul', titre: 'Moduler l’amplitude',
      texte: <>Dans la <strong>modulation d’amplitude</strong>, l’amplitude de la porteuse varie au rythme du message : l’<strong>enveloppe</strong> (pointillés) reproduit le message. <strong>Changez le taux de modulation</strong> : plus il est grand, plus l’amplitude varie.</>,
      tache: { type: 'qcm', q: 'Dans une modulation d’amplitude, quelle grandeur de la porteuse suit le message ?', options: ['sa fréquence', 'son amplitude', 'sa phase initiale', 'sa durée'], bonne: 1,
        expl: 'C’est l’amplitude de la porteuse qui varie : son enveloppe a la même forme que le message. La fréquence de la porteuse reste constante.', indice: 'Regardez l’enveloppe en pointillés sur le signal modulé.' } },
    { id: 'periode', titre: 'La période de la porteuse',
      texte: <>Une porteuse a la fréquence <strong>f<sub>p</sub> = 900 kHz</strong>. Sa période est <strong>T = {avecIndices('frac(1|f)')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la période de la porteuse, en µs ? (3 chiffres significatifs)', unite: 'µs', vrai: T1, tol: 0.02, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['T = frac(1|f), avec f = 900 × 10³ Hz.', `T = frac(1|900 × 10³) = ${nbs(T1, 2)} × 10⁻⁶ s = ${nbs(T1, 2)} µs.`],
        pieges: [[1 / 900, 'Vous avez divisé 1 par 900 sans convertir les kilohertz en hertz : 900 kHz = 900 × 10³ Hz.'], [T1 / 1000, 'Il y a une erreur de puissance de 10 : frac(1|900 × 10³) = 1,11 × 10⁻⁶ s = 1,11 µs.']],
        expl: `T = frac(1|900 × 10³) = ${nbs(T1, 2)} µs.`, indice: 'Convertissez les kilohertz en hertz, puis prenez l’inverse, et passez des secondes aux microsecondes.' } },
    { id: 'rapport', titre: 'Porteuse et message : un rapport de fréquences',
      texte: <>Le message a ici la fréquence maximale <strong>f<sub>m</sub> = 3,0 kHz</strong>. Pour que l’enveloppe soit bien définie, la porteuse doit être <strong>très grande devant le message</strong> (sur le dessin, le rapport est réduit à 16 pour rester lisible).</>,
      tache: { type: 'num', q: 'Combien de périodes de la porteuse (900 kHz) contient une période du message (3,0 kHz) ? (2 chiffres significatifs)', unite: '', vrai: RAP, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Rapport = frac(f(p)|f(m)) = frac(900|3,0).', `Rapport = ${nbs(RAP, 0)}.`],
        pieges: [[1 / RAP, 'Vous avez calculé frac(f(m)|f(p)) : il y a bien plus de périodes de porteuse que de période de message.']],
        expl: `frac(900|3,0) = ${nbs(RAP, 0)} périodes de porteuse pendant une période du message.`, indice: 'Divisez la fréquence de la porteuse par celle du message, dans la même unité.' } },
    { id: 'stations', titre: 'Plusieurs stations à la fois',
      retenirTitre: 'À retenir : porteuse et modulation', retenir: <><SvgPorteuseCarte/><ul style={ULS}>
        <li>Le message (basse fréquence) <strong>module l’amplitude</strong> d’une porteuse de haute fréquence ; chaque station a sa porteuse.</li>
        <li>Le signal modulé occupe une bande de largeur <strong>2 f<sub>m</sub></strong> autour de f<sub>p</sub>.</li></ul></>,
      texte: <>L’antenne reçoit <strong>toutes les stations en même temps</strong> (A à E, sur des porteuses différentes). Il faut en choisir une : le récepteur contient un <strong>circuit accordé</strong>, qui se comporte comme un <strong>filtre passe-bande</strong> centré sur la fréquence f₀ choisie. <strong>Déplacez le repère violet</strong> : les stations proches de f₀ sont reçues (vert), les autres atténuées.</>,
      tache: { type: 'qcm', q: 'Quelle fonction doit réaliser le récepteur pour isoler une station ?', options: ['un filtre passe-bas, qui ne garde que les basses fréquences', 'un filtre passe-bande, centré sur la porteuse choisie', 'un filtre passe-haut, qui ne garde que les hautes fréquences', 'un amplificateur, qui amplifie toutes les stations'], bonne: 1,
        expl: 'Il faut ne garder qu’une bande étroite de fréquences autour de la porteuse voulue : c’est un filtre passe-bande. Un passe-bas ou un passe-haut laisserait passer plusieurs stations.', indice: 'On veut garder des fréquences proches de f₀, et rejeter celles qui sont plus basses et plus hautes.' } },
    { id: 'f0', titre: 'La fréquence d’accord',
      texte: <>Le circuit RLC série est <strong>accordé</strong> sur la fréquence <strong>f₀ = {avecIndices('frac(1|2π √(LC))')}</strong>. Un récepteur utilise une bobine <strong>L = 220 µH</strong> et un condensateur <strong>C = 150 pF</strong> (1 pF = 10⁻¹² F).</>,
      tache: { type: 'num', q: 'Quelle est la fréquence d’accord f₀, en kHz ? (3 chiffres significatifs)', unite: 'kHz', vrai: F0, tol: 0.02, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['f₀ = frac(1|2π √(LC)) avec L = 220 × 10⁻⁶ H et C = 150 × 10⁻¹² F.', `f₀ = ${nbs(F0 * 1e3, 0)} Hz = ${nbs(F0, 0)} kHz.`],
        pieges: [[F0 * 2 * Math.PI, 'Vous avez oublié de diviser par 2π : frac(1|√(LC)) est une pulsation (rad/s), pas une fréquence.'], [F0 * 1e3, 'C’est la valeur en Hz : on demande des kHz (÷ 1 000).']],
        expl: `f₀ = frac(1|2π √(220 × 10⁻⁶ × 150 × 10⁻¹²)) = ${nbs(F0, 0)} kHz.`, indice: 'Convertissez L en H et C en F, calculez √(LC), multipliez par 2π, puis prenez l’inverse.' } },
    { id: 'capa', titre: 'Accorder sur une station',
      texte: <>On garde L = 220 µH et on veut recevoir une station à <strong>1,00 MHz</strong>. On isole C : <strong>C = {avecIndices('frac(1|4π² f² L)')}</strong>. <strong>Déplacez le repère</strong> à 1 000 kHz pour voir le filtre se centrer sur la station.</>,
      tache: { type: 'num', q: 'Quelle capacité faut-il régler, en pF ? (3 chiffres significatifs)', unite: 'pF', vrai: CAP, tol: 0.03, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['C = frac(1|4π² f² L) avec f = 1,00 × 10⁶ Hz et L = 220 × 10⁻⁶ H.', `C = ${nbs(CAP, 0)} × 10⁻¹² F = ${nbs(CAP, 0)} pF.`],
        pieges: [[CAP / (2 * Math.PI), 'Il manque un facteur 2π : C = frac(1|4π² f² L), avec le carré de 2π.'], [CAP * 1e3, 'Vérifiez l’unité : C en farads vaut environ 10⁻¹⁰, soit un peu plus de 100 pF.']],
        expl: `C = frac(1|4π² × (1,00 × 10⁶)² × 220 × 10⁻⁶) = ${nbs(CAP, 0)} pF.`, indice: 'Élevez f au carré, multipliez par 4π² et par L, puis prenez l’inverse.' } },
    { id: 'Q', titre: 'Le facteur de qualité',
      texte: <>Le <strong>facteur de qualité</strong> du circuit série vaut <strong>{avecIndices('Q = frac(1|R) sqrt(frac(L|C))')}</strong>. Avec L = 220 µH, C = 150 pF et un résistor de <strong>R = 12 Ω</strong>, la courbe violette a un pic plus ou moins étroit.</>,
      tache: { type: 'num', q: 'Quel est le facteur de qualité Q ? (3 chiffres significatifs)', unite: '', vrai: QQ, tol: 0.03, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['Q = frac(1|R) √(frac(L|C)) avec L = 220 × 10⁻⁶ H et C = 150 × 10⁻¹² F.', `Q = frac(1|12) × √(frac(220 × 10⁻⁶|150 × 10⁻¹²)) = ${nbs(QQ, 0)}.`],
        pieges: [[QQ * 12, 'Vous avez oublié de diviser par R.'], [(220e-6 / 150e-12) / 12, 'Il manque la racine carrée de frac(L|C).']],
        expl: `Q = frac(1|12) √(frac(220 × 10⁻⁶|150 × 10⁻¹²)) = ${nbs(QQ, 0)}.`, indice: 'Calculez frac(L|C) (en H et F), prenez la racine carrée, puis divisez par R.' } },
    { id: 'bande', titre: 'La bande passante',
      texte: <>La <strong>bande passante à −3 dB</strong> est la largeur de la plage de fréquences bien reçues : <strong>Δf = {avecIndices('frac(f₀|Q)')}</strong>. Pour le circuit précédent (f₀ = {nbs(F0, 0)} kHz, Q = {nbs(QQ, 0)}), un Q plus grand donnerait une bande plus étroite et un meilleur tri des stations.</>,
      tache: { type: 'num', q: 'Quelle est la bande passante Δf, en kHz ? (2 chiffres significatifs)', unite: 'kHz', vrai: DF, tol: 0.04, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['Δf = frac(f₀|Q).', `Δf = frac(${nbs(F0, 0)}|${nbs(QQ, 0)}) = ${nbs(DF, 1)} kHz.`],
        pieges: [[F0 * QQ, 'Vous avez multiplié f₀ par Q : la bande passante est f₀ divisée par Q.'], [DF * 1000, 'C’est la valeur en Hz : on demande des kHz.']],
        expl: `Δf = frac(${nbs(F0, 0)}|${nbs(QQ, 0)}) = ${nbs(DF, 1)} kHz.`, indice: 'Gardez f₀ en kHz et divisez par Q : le résultat est en kHz.' } },
    { id: 'voisine', titre: 'Rejeter la station voisine',
      retenirTitre: 'À retenir : circuit accordé', retenir: <><SvgSelectionCarte/><ul style={ULS}>
        <li>Un circuit RLC série accordé est un <strong>filtre passe-bande</strong> : f₀ = {avecIndices('frac(1|2π √(LC))')}, Δf = {avecIndices('frac(f₀|Q)')}.</li>
        <li>Plus Q est grand, plus le filtre est <strong>sélectif</strong> : les stations voisines sont mieux atténuées.</li></ul></>,
      texte: <>Un autre circuit est accordé sur <strong>f₀ = 900 kHz</strong> avec <strong>Q = 100</strong>. Une station voisine émet à <strong>909 kHz</strong> (repère « voisine »). Le rapport des amplitudes en sortie est <strong>H = {avecIndices('frac(1|√(1 + Q² x²))')}</strong>, avec <strong>x = {avecIndices('frac(f|f₀)')} − {avecIndices('frac(f₀|f)')}</strong>.</>,
      tache: { type: 'num', q: 'Quel est le rapport H entre l’amplitude de la station voisine et celle de la station reçue ? (2 chiffres significatifs)', unite: '', vrai: HV, tol: 0.05, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['x = frac(909|900) − frac(900|909) = 1,0100 − 0,99010 = 0,0199 ; H = frac(1|√(1 + Q² x²)).', `H = frac(1|√(1 + (100 × 0,0199)²)) = ${nbs(HV, 2)}.`],
        pieges: [[1 / (1 + 100 * 100 * 0.0199 * 0.0199), 'Il manque la racine carrée au dénominateur.'], [Math.abs(1 / (100 * 0.0199)), 'Vous avez oublié le « 1 + » : H = frac(1|√(1 + Q² x²)).']],
        expl: `H = frac(1|√(1 + (100 × 0,0199)²)) = ${nbs(HV, 2)} : la voisine est atténuée, mais encore à ${nbs(HV * 100, 0)} % de l’amplitude.`, indice: 'Calculez d’abord x avec cinq décimales, puis Q x, puis le dénominateur.' } },
    { id: 'compromis', titre: 'Jusqu’où augmenter Q ?',
      texte: <>La bande passante doit rester <strong>au moins aussi large que le signal modulé</strong> (2 f<sub>m</sub>) : sinon les extrémités du message sont coupées et le son est déformé. Station à <strong>f₀ = 900 kHz</strong>, message jusqu’à <strong>f<sub>m</sub> = 3,0 kHz</strong> : <strong>Δf = {avecIndices('frac(f₀|Q)')} ≥ 2 f<sub>m</sub></strong>.</>,
      tache: { type: 'num', q: 'Quelle valeur maximale de Q convient ? (2 chiffres significatifs)', unite: '', vrai: QM, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Δf = frac(f₀|Q) ≥ 2 f(m) ; Q ≤ frac(f₀|2 f(m)).', `Q ≤ frac(900|2 × 3,0) = ${nbs(QM, 0)}.`],
        pieges: [[900 / 3, 'Vous avez oublié que le signal occupe 2 f(m) : la bande doit couvrir f(p) ± f(m).'], [QM * 2, 'Vous avez pris 4 f(m) : la largeur est 2 f(m).']],
        expl: `Δf ≥ 2 × 3,0 = 6,0 kHz, donc Q ≤ frac(900|6,0) = ${nbs(QM, 0)}.`, indice: 'La plus petite bande acceptable vaut 2 f(m) : isolez Q dans frac(f₀|Q) = 2 f(m).' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez dire pourquoi on utilise une porteuse modulée, régler un circuit accordé (f₀, Q, Δf), et choisir Q pour séparer les stations sans déformer le message. Suite : la fibre optique. Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'accord') { const d = M.tirageDefiAccord(); setDefi({ genre: 'accord', d, rep: '', verifie: false, corr: false }); }
    else setDefi({ genre: 'brouillage', d: M.tirageDefiBrouillage(), rep: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiAccord(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiBrouillage(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="por-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('por-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/> {unite}</label></div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'accord') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : accorder le circuit</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un récepteur contient une bobine de <strong>{nbs(d.L * 1e6, 0)}{NB}µH</strong>. On veut recevoir la station qui émet à <strong>{d.fs}{NB}kHz</strong>. Quelle <strong>capacité</strong> faut-il régler sur le condensateur, en picofarads ?</div>
        <div ref={racineD}><StyleAnim/><SceneSpectre f0={d.fs} Q={80} stations={[{ nom: 'X', f: d.fs }, ...M.STATIONS.filter(s => Math.abs(s.f - d.fs) > 120)]} t={lecD.t} etroit={etroitD} onTune={null} montreF0={false} montreCourbe={false} aria={`Des stations de fréquences différentes, dont la station X à ${d.fs} kilohertz.`}/></div>
        {champ('capacité', 'pF')}
        <IndiceDefi cache={false}>À l’accord, f₀ = f de la station : C = {avecIndices('frac(1|4π² f² L)')}. Convertissez f en Hz et L en H, puis C (en F) en pF.</IndiceDefi>
        {boutonsDefi(verifierA, 'accord')}
        {retour(defi.ok, `✓ Correct : C ≈ ${nbs(d.C * 1e12, 0)} pF.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>C = <Frac haut={<>1</>} bas={<>4π² × ({nbs(d.fs * 1e3, 0)})² × {nbs(d.L * 1e6, 0)} × 10⁻⁶</>} /> = <strong>{nbs(d.C * 1e12, 0)}{NB}pF</strong>.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : station voisine</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un circuit est accordé sur <strong>{d.f0v}{NB}kHz</strong> avec un facteur de qualité <strong>Q = {d.Q}</strong>. Une station voisine émet à <strong>{d.fb}{NB}kHz</strong>. Quel est le <strong>rapport H</strong> entre l’amplitude de la voisine et celle de la station reçue, à la sortie (nombre entre 0 et 1) ?</div>
      <div ref={racineD}><StyleAnim/><SceneSpectre f0={d.f0v} Q={d.Q} stations={[{ nom: 'X', f: d.f0v }]} t={lecD.t} etroit={etroitD} montreF0 montreCourbe={false} mise={d.fb} aria={`Une station reçue à ${d.f0v} kilohertz et une station voisine à ${d.fb} kilohertz.`}/></div>
      {champ('H', '')}
      <IndiceDefi cache={false}>{avecIndices('H = frac(1|sqrt(1 + Q² x²)) avec x = frac(f|f₀) − frac(f₀|f)')}, où f est la fréquence de la voisine (calculez x avec cinq décimales).</IndiceDefi>
      {boutonsDefi(verifierB, 'brouillage')}
      {retour(defi.ok, `✓ Correct : H ≈ ${nbs(d.h, 2)}.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>x = <Frac haut={<>{nbs(d.fb, 0)}</>} bas={<>{nbs(d.f0v, 0)}</>} /> − <Frac haut={<>{nbs(d.f0v, 0)}</>} bas={<>{nbs(d.fb, 0)}</>} /> = {nbs(d.fb / d.f0v - d.f0v / d.fb, 5)} ; H = <Frac haut={<>1</>} bas={<>√(1 + ({d.Q} × {nbs(Math.abs(d.fb / d.f0v - d.f0v / d.fb), 5)})²)</>} /> = <strong>{nbs(d.h, 2)}</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modulation d’amplitude</strong> : traitée de façon qualitative ; le signal modulé occupe f<sub>p</sub> ± f<sub>m</sub>, soit une largeur 2 f<sub>m</sub>. Sur les dessins, le rapport {avecIndices('frac(f_p|f_m)')} est réduit à 16 pour la lisibilité ; il vaut plusieurs centaines en réalité.</li>
      <li><strong>Circuit RLC série</strong> : composants idéaux, source de tension idéale, tension mesurée aux bornes du résistor ; la bobine réelle a une résistance qu’on inclut dans R. Les formules f₀ = {avecIndices('frac(1|2π √(LC))')}, Q = (1/R) √(L/C), Δf = f₀ / Q et H(f) = 1 / √(1 + Q² (f/f₀ − f₀/f)²) sont exactes pour ce modèle (Δf à −3 dB, valable surtout pour Q grand).</li>
      <li><strong>Stations</strong> : cinq stations fictives, d’amplitudes égales à l’antenne, dans la bande 450 – 1 750 kHz ; la couleur d’une barre indique la fraction d’amplitude conservée (vert élevé, rouge faible).</li>
      <li><strong>Valeurs choisies pour la simulation</strong> : L entre 150 et 470 µH, C entre 20 et 500 pF, R entre 2 et 60 Ω ; elles ne représentent pas un récepteur précis.</li>
      <li><strong>Défis</strong> : capacité acceptée à 4 % près ; rapport H à 5 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Déplacez le repère violet : quelle capacité faut-il pour recevoir la station C (1 008 kHz) avec L = 220 µH ?</li>
        <li>Diminuez R : que devient la bande passante ? Quelles stations sont mieux éliminées ?</li>
        <li>À partir de quelle valeur de R le circuit laisse-t-il passer deux stations voisines ?</li>
        <li>Augmentez L en gardant la même station : comment faut-il changer C ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Message de basse fréquence + porteuse de haute fréquence : modulation d’amplitude.</li>
        <li>Circuit accordé : f₀ = {avecIndices('frac(1|2π √(LC))')}, Q = (1/R) √(L/C), Δf = f₀ / Q.</li>
        <li>Plus Q est grand, meilleure est la sélectivité ; mais Δf doit rester supérieure à 2 f<sub>m</sub>.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .por-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .por-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .por-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .por-in { animation: por-fondu 0.35s ease-out; } @keyframes por-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Porteuse et sélection d’une station</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment une station voyage sur une porteuse, et comment un circuit accordé la choisit parmi les autres ?</div>
      {!enExplore && <div className={`por-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'accord' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['accord', 'Accorder sur une station'], ['brouillage', 'Station voisine']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="por-in" key="scene"><PanneauPor key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauPor cfg={{ L: L0, C: 115, R: 12 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
