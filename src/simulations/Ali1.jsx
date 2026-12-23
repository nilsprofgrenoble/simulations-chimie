import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./aliModele";
import { Montage, Oscillo, Carac, JaugeCan, CarteAmpli, CarteSat, CarteCan, F_A, Banc, Cablage, Calibre, VE_MASSE, COUL_VE, COUL_VS, BASE_TEMPS } from "./AliScene";
import { usePhase, reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 410 — « Amplifier avec un ALI : rapport d'amplification et saturation » (première STL, SPCL, Instrumentation : chaîne de mesure).
//  Parcours « Amplifier pour mieux mesurer » : rôle de l'amplification dans un conditionneur, montage non inverseur, A = 1 + R2/R1,
//  mesure de A à l'oscilloscope, écarts, saturation (± 11 V pour ± 12 V), tension d'entrée maximale, choix de R2 pour remplir la plage du CAN, gain en finesse.
//  Capacités visées (jamais affichées) : réaliser un circuit à ALI à partir d'un schéma et mesurer le rapport d'amplification ; identifier les limites dues à la saturation ;
//  adapter les paramètres (résistances, facteur d'amplification) d'un conditionneur pour optimiser une mesure ; impact de la conversion sur la qualité de la mesure.
//  Notions seulement du Moodle « Instrumentation 1ère », séquence 4 (liste interdite : claude/plan_374_chaine_mesure.md : pas de module K = 10, pas de limite 15 V).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 410, CLE = 'ali1-guide-v2';
declarerDefis(SIM_ID, [['mesure', 'Mesurer le rapport d’amplification à l’oscilloscope'], ['choix', 'Choisir R2 pour remplir la plage du CAN']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const Puce = ({ n, v, c = KIT.txt }) => <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, background: '#f1f5f9', border: `1.5px solid ${KIT.bord}`, fontSize: 14, fontWeight: 700, color: c, margin: '0 6px 6px 0' }}>{n} : {v}</span>;
const OPT_R = M.E12.map(r => [String(r), M.kohm(r)]);
const OPT_CAL = M.CALIBRES.map(c => [String(c), `${nb(c, c < 0.1 ? 2 : c < 1 ? 1 : 0)} V/div`]);
const UMAX = 0.4;

// horloge : avance de 1 par seconde (points qui circulent, point lumineux de l'oscilloscope)
const useTemps = () => usePhase(1 / (2 * Math.PI), !reduitMouvement(), 0);
const spotDe = t => ((t * 0.35) % 1) * 10 * BASE_TEMPS;

function Exploration() {
  const [r, setR] = useState({ source: 'capteur', R1: 1, R2: 10, n: 2, ve: 0.3, c1: 0.1, c2: 1, auto: true, vu: 0.4 });
  const t = useTemps();
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const capteur = r.source === 'capteur', ve = capteur ? r.n * VE_MASSE : r.ve;
  const A = M.gain(r.R1, r.R2), s = M.sature(ve, A);
  // en continu, on garde une marge pour que le trait ne soit pas collé au bord de l'écran
  const marge = capteur ? 1.3 : 1;
  const c1 = r.auto ? M.calibreAuto(marge * ve || 0.05) : r.c1, c2 = r.auto ? M.calibreAuto(marge * Math.min(M.VSAT, A * ve) || 0.05) : r.c2;
  const bSource = (k, l) => <button type="button" onClick={() => set('source', k)} aria-pressed={r.source === k} style={{ ...stylePetitBouton(r.source === k, BLEU), minHeight: 42 }}>{l}</button>;
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 1040, margin: '0 auto' }}>
      <div role="group" aria-label="Signal d’entrée" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>Signal d’entrée :
        {bSource('capteur', 'Capteur de force')}{bSource('gbf', 'Générateur (signal sinusoïdal)')}</div>
      {capteur ? <div style={{ ...styleBoite, padding: 6 }}><Banc n={r.n} A={A} t={t} regler={v => set('n', v)} /></div>
        : <Curseur nom="Amplitude de Ve" valeur={r.ve} onChange={v => setR(o => ({ ...o, ve: v, vu: Math.max(o.vu, v) }))} min={0.05} max={2} pas={0.05} unite={`${NB}V`} decimales={2} couleur="#ea580c" />}
      <div className="a1i-ex">
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <Oscillo ve={ve} A={A} c1={c1} c2={c2} continu={capteur} spot={spotDe(t)} />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Calibre nom="voie 1" couleur={COUL_VE} valeur={c1} onChange={v => setR(o => ({ ...o, c1: v, c2, auto: false }))} />
            <Calibre nom="voie 2" couleur={COUL_VS} valeur={c2} onChange={v => setR(o => ({ ...o, c2: v, c1, auto: false }))} />
            {!r.auto && <button type="button" onClick={() => set('auto', true)} style={{ ...styleBouton(false), minHeight: 40 }}>Calibres automatiques</button>}
          </div>
        </div>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <Montage R1={r.R1} R2={r.R2} satur={s} />
          <div className="a1i-deux">
            <Choix nom="R1" valeur={String(r.R1)} onChange={v => set('R1', Number(v))} options={M.R1_LISTE.map(x => [String(x), M.kohm(x)])} />
            <Choix nom="R2" valeur={String(r.R2)} onChange={v => set('R2', Number(v))} options={OPT_R} />
          </div>
          <div><Puce n="A" v={nb(A, 2)} /><Puce n={capteur ? 'Vs' : 'amplitude de Vs'} v={`${nb(Math.min(M.VSAT, A * ve), 2)}${NB}V`} c={s ? '#dc2626' : '#0369a1'} />{s && <Puce n="état" v="saturation" c="#dc2626" />}</div>
          <Carac A={A} ve={ve} />
          {!capteur && <JaugeCan v={A * ve} umax={ve} />}
        </div>
      </div>
    </div>);
}

export function SimulationAli1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [st, setSt] = useState({ ve: 0.3, R2: 1, n: 0, vu: 0.3, c1: 0.1, c2: 1, cab: { borne: null, masse: null, retour: null } });
  const setS = (k, v) => setSt(o => ({ ...o, [k]: v }));
  const t = useTemps();
  // câblage : un toucher sur une résistance fait défiler « vide, R1, R2 »
  const cabler = (cle, v) => setSt(o => ({ ...o, cab: { ...o.cab, [cle]: cle === 'borne' ? v : v === 1 ? 4.7 : 1 } }));
  const CABLE = { borne: '+', masse: 1, retour: 4.7 };
  const okCable = Object.keys(CABLE).every(k => st.cab[k] === CABLE[k]);
  const msgCable = () => {
    const c = st.cab;
    if (!c.borne) return 'Touchez d’abord l’entrée de l’ALI qui doit recevoir le capteur.';
    if (c.borne === '−') return 'Le capteur est sur l’entrée −. Dans le montage non inverseur, il arrive sur l’autre entrée.';
    if (!c.masse || !c.retour) return 'Touchez les deux cases orange pour y placer les résistances.';
    if (c.masse === c.retour) return 'Les deux cases contiennent la même résistance : il en faut une de chaque.';
    return 'R1 et R2 sont échangées : R1 relie l’entrée − à la masse, R2 relie la sortie à l’entrée −.';
  };
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('mesure');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const okSat = M.sature(st.ve, 11), okBanc = st.n === 4, okR2 = st.R2 === M.meilleurR2(UMAX);

  const ETAPES = [
    { id: 'banc', titre: 'Le capteur et le CAN',
      texte: <>Un capteur de force plie sous les masses et donne une tension : <strong>0,10{NB}V pour 100{NB}g</strong>. Ici elle arrive directement sur le <strong>CAN</strong> d’une carte, qui la transforme en un nombre entier de 0 à 1023 (pleine échelle 5{NB}V, 10 bits). Accrochez les quatre masses et regardez le nombre.</>,
      tache: { type: 'action', ok: okBanc, label: 'Accrocher les 4 masses', faire: () => setS('n', 4), consigne: okBanc ? '✓ 400 g : 0,40 V, et le CAN ne monte que jusqu’à 82 sur 1023.' : 'Ajoutez les masses une à une.' } },
    { id: 'role', titre: 'Pourquoi amplifier ?',
      texte: <>Avec 400{NB}g, le capteur donne sa plus grande tension, 0,40{NB}V, et le nombre lu n’est que 82. Le quantum du CAN vaut q = frac(5 V|2¹⁰ − 1) ≈ 4,9{NB}mV.</>,
      tache: { type: 'qcm', q: 'Pourquoi amplifier la tension du capteur avant le CAN ?', ordreFixe: true, bonne: 1,
        options: ['Pour que le capteur consomme moins d’énergie', 'Pour utiliser toute la plage du CAN', 'Pour changer la grandeur mesurée', 'Pour que le CAN aille plus vite'],
        expl: 'Sans amplification, la mesure ne dispose que de 82 nombres. Amplifiée vers 5 V, elle en utilise près de 1 000 : la mesure est beaucoup plus fine.',
        indice: 'Combien de nombres différents le CAN peut-il donner entre 0 et 0,40 V ? entre 0 et 5 V ?' } },
    { id: 'schema', titre: 'Câbler l’amplificateur',
      texte: <>On utilise un <strong>amplificateur linéaire intégré</strong> (ALI), alimenté en ± 12{NB}V (l’alimentation n’est pas dessinée ici). Réalisez un montage <strong>non inverseur</strong> : le capteur sur la bonne entrée, <strong>R1 = 1,0{NB}kΩ</strong> entre l’autre entrée et la masse, <strong>R2 = 4,7{NB}kΩ</strong> entre la sortie et cette même entrée. Touchez une borne ou une case du schéma.</>,
      tache: { type: 'action', ok: okCable, label: 'Me montrer le câblage', faire: () => setS('cab', CABLE), consigne: okCable ? '✓ Montage correct : l’ALI amplifie la tension du capteur.' : msgCable() } },
    { id: 'formule', titre: 'Le rapport d’amplification',
      texte: <>Le rapport d’amplification (sans unité) est A = frac(Vs|Ve). Pour ce montage, si l’ALI fonctionne en régime linéaire :
        <div style={{ margin: '8px 0' }}>{F_A}</div>On prend <strong>R1 = 1,0{NB}kΩ</strong> et <strong>R2 = 4,7{NB}kΩ</strong>.</>,
      tache: { type: 'num', q: 'Calculez le rapport d’amplification A.', unite: '', vrai: 5.7, tol: 0.01, affiche: v => nb(v, 1), cs: 2, carnet: 'A (R2 = 4,7 kΩ)',
        calcul: () => ['A = 1 + frac(R2|R1) = 1 + frac(4,7|1,0) = 5,7'],
        pieges: [[4.7, 'Il faut ajouter 1 : A = 1 + frac(R2|R1).', 0.01], [1 + 1 / 4.7, 'Rapport inversé : c’est R2 divisé par R1.', 0.01]],
        expl: 'A = 5,7 : la sortie est 5,7 fois plus grande que l’entrée.', indice: 'Les deux résistances sont dans la même unité : calculez R2 divisé par R1, puis ajoutez 1.' } },
    { id: 'mesure', titre: 'Mesurer A à l’oscilloscope',
      retenirTitre: 'L’amplificateur non inverseur', retenir: <><CarteAmpli />{F_A}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Ve sur l’entrée + ; R1 vers la masse, R2 vers la sortie.</li><li>A sans unité, plus grand que 1.</li></ul></>,
      texte: <>On remplace R2 par <strong>10{NB}kΩ</strong> (R1 = 1,0{NB}kΩ) et on envoie une tension sinusoïdale. L’oscilloscope affiche Ve (voie 1, orange) et Vs (voie 2, bleue). Lisez les amplitudes : nombre de divisions (du centre au sommet ; petites graduations de 0,2 division) × calibre de la voie. Vous pouvez changer les calibres avec les boutons sous l’appareil.</>,
      tache: { type: 'num', q: 'Quel rapport d’amplification mesurez-vous ?', unite: '', vrai: 11, tol: 0.08, affiche: v => nb(v, 1), cs: 2, carnet: 'A mesuré (R2 = 10 kΩ)',
        calcul: () => ['Ve : 3 divisions × 0,1 V/div = 0,30 V', 'Vs : environ 3,3 divisions × 1 V/div ≈ 3,3 V', 'A = frac(3,3|0,30) = 11 (lecture à quelques % près)'],
        pieges: [[1.1, 'Vous avez comparé les nombres de divisions : chaque voie a son propre calibre.', 0.08], [1 / 11, 'Rapport inversé : A = Vs divisé par Ve.', 0.08]],
        expl: 'A ≈ 11, comme le prévoit 1 + frac(10|1,0) = 11.', indice: 'Amplitude = divisions (du centre au sommet) × calibre de la voie. Puis A = frac(Vs|Ve).' } },
    { id: 'ecart', titre: 'Mesure et calcul',
      texte: <>Au laboratoire, on trouve souvent A = 10,6 ou 11,3 au lieu de 11 exactement.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui explique ces petits écarts ?', ordreFixe: true, bonne: 2,
        options: ['L’ALI change de modèle en cours de mesure', 'La formule ne marche que pour R2 = R1', 'Tolérance des résistances et lecture', 'La tension du capteur est trop faible'],
        expl: 'Les résistances ont une tolérance (± 5 % pour la série E12) et la lecture sur l’écran a sa propre incertitude : quelques pour cent d’écart sont normaux.',
        indice: 'Une résistance marquée 10 kΩ vaut-elle exactement 10 kΩ ?' } },
    { id: 'saturer', titre: 'Les limites : la saturation',
      texte: <>Gardez A = 11 et augmentez l’amplitude de Ve jusqu’à ce que la sortie ne suive plus. Le graphe de Vs en fonction de Ve se trace au fur et à mesure.
        <div style={{ margin: '8px 0' }}><Curseur nom="Amplitude de Ve" valeur={st.ve} onChange={v => setSt(o => ({ ...o, ve: v, vu: Math.max(o.vu, v) }))} min={0.1} max={2} pas={0.05} unite={`${NB}V`} decimales={2} couleur="#ea580c" /></div></>,
      tache: { type: 'action', ok: okSat, label: 'Monter jusqu’à 1,6 V', faire: () => setSt(o => ({ ...o, ve: 1.6, vu: 1.6 })), consigne: okSat ? `✓ Ve = ${nb(st.ve, 2)} V : la sortie est écrêtée, l’ALI sature.` : `Augmentez l’amplitude de Ve. Vs = ${nb(11 * st.ve, 2)} V : la sortie suit encore.` } },
    { id: 'satQ', titre: 'Pourquoi un plafond ?',
      texte: <>En saturation, les sommets de Vs sont aplatis vers ± 11{NB}V, quelle que soit l’amplitude de Ve.</>,
      tache: { type: 'qcm', q: 'Pourquoi la sortie ne dépasse-t-elle pas environ 11 V ?', ordreFixe: true, bonne: 3,
        options: ['Les résistances limitent le courant', 'L’oscilloscope coupe automatiquement les grands signaux', 'Le capteur ne peut pas aller plus haut', 'La sortie reste sous l’alimentation de ± 12 V'],
        expl: 'La sortie d’un ALI ne peut pas dépasser ses tensions d’alimentation (ici ± 12 V) ; en pratique, elle plafonne un peu en dessous, vers ± 11 V : c’est la tension de saturation. Au-delà, Vs n’est plus proportionnelle à Ve : la mesure est faussée.',
        indice: 'D’où l’ALI tire-t-il l’énergie de sa sortie ?' } },
    { id: 'veMax', titre: 'La plus grande tension d’entrée',
      retenirTitre: 'La saturation', retenir: <><CarteSat /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>|Vs| ne dépasse pas la tension de saturation Vsat, un peu moins que l’alimentation.</li><li>En saturation, Vs n’est plus proportionnelle à Ve.</li></ul></>,
      texte: <>Avec A = 11 et une tension de saturation de 11{NB}V.</>,
      tache: { type: 'num', q: 'Quelle amplitude maximale de Ve, en V, ne provoque pas de saturation ?', unite: 'V', vrai: 1, tol: 0.02, affiche: v => nb(v, 2), cs: 2, carnet: 'Ve max (A = 11)',
        calcul: () => ['A × Ve ≤ 11 V', 'Ve ≤ frac(11|11) = 1,0 V'],
        pieges: [[121, 'On divise la tension de saturation par A, on ne multiplie pas.', 0.02], [12 / 11, 'La sortie plafonne à la tension de saturation (11 V), un peu en dessous de l’alimentation.', 0.02]],
        expl: 'Ve max = 1,0 V.', indice: 'Vs = A × Ve doit rester sous 11 V.' } },
    { id: 'adapter', titre: 'Adapter le conditionneur au CAN',
      texte: <>Retour au capteur de force (0 à 0,40{NB}V), R1 = 1,0{NB}kΩ. Choisissez R2 dans la série E12 pour que la tension maximale amplifiée remplisse le plus possible la plage du CAN (0 à 5{NB}V) <strong>sans la dépasser</strong>.
        <div style={{ margin: '8px 0', maxWidth: 260 }}><Choix nom="R2" valeur={String(st.R2)} onChange={v => setS('R2', Number(v))} options={OPT_R} /></div></>,
      tache: { type: 'action', ok: okR2, label: 'Me montrer la bonne valeur', faire: () => setS('R2', M.meilleurR2(UMAX)), consigne: okR2 ? `✓ R2 = ${M.kohm(st.R2)} : A = ${nb(M.gain(1, st.R2), 1)}, Vs max = ${nb(M.gain(1, st.R2) * UMAX, 2)} V.` : M.gain(1, st.R2) * UMAX > M.CAN_MAX ? `Vs max = ${nb(M.gain(1, st.R2) * UMAX, 2)} V dépasse 5 V : choisissez R2 plus petite.` : `Vs max = ${nb(M.gain(1, st.R2) * UMAX, 2)} V : une R2 plus grande est encore possible.` } },
    { id: 'finesse', titre: 'Le gain en finesse',
      texte: <>Avec A = 11, la tension maximale du capteur devient 4,4{NB}V. Le quantum du CAN vaut toujours q ≈ 4,9{NB}mV (frac(5 V|1 023)).</>,
      tache: { type: 'num', q: 'Combien de pas du CAN la mesure couvre-t-elle maintenant (de 0 à 4,4 V) ?', unite: 'pas', vrai: 4.4 / M.QUANTUM, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'pas du CAN (A = 11)',
        calcul: () => [`N = frac(4,4 V|q) = frac(4,4|${nb(M.QUANTUM * 1000, 2)} × 10⁻³) ≈ 900 pas`],
        pieges: [[0.4 / M.QUANTUM, 'C’est sans amplification (0,40 V) : environ 82 pas.', 0.02], [4.4 * 1023, 'Divisez par le quantum, ne multipliez pas.', 0.02]],
        expl: 'Environ 900 pas au lieu de 82 : on distingue des variations de force 11 fois plus petites.', indice: 'Nombre de pas = tension divisée par le quantum (en volts).' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Adapter le conditionneur', retenir: <><CarteCan /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Choisir A pour que A × Ve max approche la pleine échelle du CAN, sans la dépasser.</li><li>Vérifier aussi que l’ALI ne sature pas.</li></ul></>,
      texte: <>Vous savez lire un schéma d’amplificateur non inverseur, calculer et mesurer le rapport d’amplification, reconnaître la saturation et choisir les résistances d’un conditionneur pour utiliser au mieux un CAN. En exploration, essayez d’autres résistances ; en défi, mesurez A et choisissez R2.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const resolu = !!((guide.reussies && guide.reussies[idx]) || (guide.reps && guide.reps[`vu${idx}`]));

  const nouveauDefi = t => setDefi(t === 'mesure' ? { ...M.tirageDefiMesure(), genre: 'mesure', verifie: false, corr: false } : { ...M.tirageDefiChoix(), genre: 'choix', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const box = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{ch}</div>;
  function sceneGuide() {
    if (idE === 'banc') return box(<Banc n={st.n} t={t} regler={v => setS('n', v)} />);
    if (idE === 'role') return box(<Banc n={4} t={t} />);
    if (idE === 'schema') return box(<><Cablage cab={st.cab} regler={cabler} />{okCable && <Banc n={4} A={M.gain(1, 4.7)} t={t} />}</>);
    if (idE === 'formule') return box(<Montage R1={1} R2={4.7} cacheA={!resolu} />);
    if (idE === 'mesure' || idE === 'ecart') return box(<><Montage R1={1} R2={10} cacheA={idE === 'mesure' && !resolu} />
      <Oscillo ve={0.3} A={11} c1={st.c1} c2={st.c2} spot={spotDe(t)} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Calibre nom="voie 1" couleur={COUL_VE} valeur={st.c1} onChange={v => setS('c1', v)} />
        <Calibre nom="voie 2" couleur={COUL_VS} valeur={st.c2} onChange={v => setS('c2', v)} />
      </div></>);
    if (idE === 'saturer' || idE === 'satQ' || idE === 'veMax') { const v = idE === 'saturer' ? st.ve : 1.6;
      return box(<><Oscillo ve={v} A={11} c1={M.calibreAuto(v)} c2={5} spot={spotDe(t)} /><Carac A={11} ve={idE === 'veMax' && !resolu ? null : v} vu={idE === 'saturer' ? st.vu : null} /></>); }
    if (idE === 'adapter') return box(<><Banc n={4} A={M.gain(1, st.R2)} t={t} /><Montage R1={1} R2={st.R2} /></>);
    return box(<Banc n={4} A={11} t={t} cacheN={idE === 'finesse' && !resolu} />);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'mesure') { const dq = M.diagDefiMesure(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiChoix(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['mesure', 'Mesurer A'], ['choix', 'Choisir R2']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'mesure' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : mesurer le rapport d’amplification</div>
      <div style={lbl}>Les résistances de ce montage sont cachées. À partir de l’oscilloscope, déterminez A (à 15{NB}% près).</div>
      <label style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>A =
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.txt} onChange={ev => maj({ txt: ev.target.value })} inputMode="decimal" style={{ ...sel, width: 120 }} /></span></label>
      <IndiceDefi>Amplitude = nombre de divisions (du centre au sommet) × calibre de la voie ; A = frac(Vs|Ve).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : remplir la plage du CAN</div>
      <div style={lbl}>Un capteur donne au plus <strong>{nb(defi.umax, 2)}{NB}V</strong>. Avec R1 = 1,0{NB}kΩ, choisissez R2 (série E12) pour que la tension amplifiée maximale approche 5{NB}V sans la dépasser.</div>
      <div style={{ maxWidth: 260, marginTop: 6 }}><Choix nom="R2" valeur={String(defi.R2)} onChange={v => maj({ R2: Number(v) })} options={OPT_R} /></div>
      <IndiceDefi>Le facteur d’amplification maximal vaut frac(5 V|{nb(defi.umax, 2)} V) ; R2 = (A − 1) × R1 : prenez la valeur E12 juste en dessous.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'mesure' ? <>Ve = {nb(defi.ve, 2)} V ; Vs = {nb(defi.A * defi.ve, 2)} V ; <strong>A = {nb(defi.A, 2)}</strong> (R1 = {M.kohm(defi.R1)}, R2 = {M.kohm(defi.R2)}).</>
        : <>A max = frac(5|{nb(defi.umax, 2)}) = {nb(M.aMaxCan(defi.umax), 1)} ; R2 = <strong>{M.kohm(M.meilleurR2(defi.umax))}</strong> (A = {nb(M.gain(1, M.meilleurR2(defi.umax)), 1)}).</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'mesure'
    ? <Oscillo ve={defi.ve} A={defi.A} c1={defi.c1} c2={defi.c2} />
    : <><Montage R1={1} R2={defi.R2} /><JaugeCan v={M.gain(1, defi.R2) * defi.umax} umax={defi.umax} /></>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>ALI idéal</strong> en régime linéaire : A = 1 + frac(R2|R1), indépendant de la fréquence (on ignore la bande passante de l’ALI et les petites tensions de décalage).</li>
      <li><strong>Saturation</strong> : sortie limitée à ± 11 V pour une alimentation de ± 12 V (ordre de grandeur courant ; la valeur exacte dépend du modèle d’ALI et de la charge).</li>
      <li><strong>Résistances</strong> : valeurs nominales de la série E12 (tolérance réelle ± 5 %, non simulée).</li>
      <li><strong>CAN</strong> : pleine échelle 5 V, 10 bits ; quantum q = frac(5 V|2¹⁰ − 1) ≈ 4,9 mV (convention de la 1STL du site ; on trouve aussi frac(5 V|2¹⁰)).</li>
      <li><strong>Oscilloscope</strong> : amplitudes lues du centre de l’écran au sommet ; calibres de la suite 1, 2, 5.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Quelles résistances donnent A = 2 ? A = 23 ?</li>
        <li>Avec A = 48, quelle amplitude de Ve fait saturer l’ALI ?</li>
        <li>Mettez les calibres à la main : que se passe-t-il si le calibre de la voie 2 est trop petit ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>{F_A}
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Mesure de A : amplitudes lues avec le calibre de chaque voie.</li>
          <li>Saturation vers ± 11 V (alimentation ± 12 V) : Vs n’est plus proportionnelle à Ve.</li>
          <li>Conditionneur : choisir A pour remplir la plage du CAN sans la dépasser.</li>
        </ul></div>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .a1i-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .a1i-l1.cote { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.25fr); }
        @media (max-width: 960px) { .a1i-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .a1i-ex { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .a1i-ex { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); } }
        .a1i-deux { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Amplifier avec un ALI : rapport d’amplification et saturation</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Dans une chaîne de mesure, un <strong>amplificateur linéaire intégré</strong> agrandit la tension d’un capteur avant le <strong>CAN</strong> : rapport d’amplification, mesure à l’oscilloscope, <strong>saturation</strong>, choix des résistances.</div>
      {!enExplore && <div className={`a1i-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'mesure' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{sceneDefi}</div>}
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
