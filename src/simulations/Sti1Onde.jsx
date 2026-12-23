import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1OndeModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneCorde, SceneRessort, SceneCloche, SceneGuideOnde, SceneGraphe, ScenePhoto, SceneEmetteur, SceneCode, CarteEnergie, CarteSens, CarteMilieu, CartePeriodique, CarteFrequence, CarteInfo } from "./Sti1OndeScenes";

// ====================================================
// SIM 491 — « Notion d'onde : propagation, longueur d'onde et information » (1re STI2D, chapitre « Notion d'onde »).
//  Capacités et modèle : en-tête de sti1OndeModele.js. Fil : une corde, puis la maison connectée (capteur, box, message).
//  Notations (ordre d'apparition) : T (période, s), λ (longueur d'onde, m), c (célérité, m/s), f (fréquence, Hz).
// ====================================================
const { NB, nbf, MILIEUX } = M;
const SIM_ID = 491, CLE = 'sti1-onde-p1';
declarerDefis(SIM_ID, [['calc', 'Longueur d’onde, célérité, fréquence'], ['type', 'Quelle sorte d’onde ?'], ['code', 'Lire un message']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_C = <Formule><mi>c</mi><mo>=</mo><mfrac><mi>λ</mi><mi>T</mi></mfrac></Formule>;
const F_F = <Formule><mi>f</mi><mo>=</mo><mfrac><mn>1</mn><mi>T</mi></mfrac></Formule>;
const F_L = <Formule><mi>λ</mi><mo>=</mo><mfrac><mi>c</mi><mi>f</mi></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-onde) { max-height: 46vh; } [data-scene-haut] .sp-onde svg { max-height: 40vh; } }';
const BITS = [1, 0, 1, 0];

export function SimulationOndeSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [lance, setLance] = useState(0), [vide, setVide] = useState(false), [envoi, setEnvoi] = useState(0);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const tl = useHorloge(enGuide && lance > 0, `lance${lance}`, 4), uL = lance ? Math.min(1, tl / 2.2) : 0;
  const te = useHorloge(enGuide && envoi > 0, `envoi${envoi}`, 4);
  const ETAPES = [
    { id: 'bosse', titre: 'Secouer une corde',
      texte: <>Une corde est tendue. Secouez son extrémité, puis observez le <strong>ruban rouge</strong>.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setLance(n => n + 1)} style={styleBouton(true, ORANGE)}>Secouer la corde</button></div></>,
      tache: { type: 'action', ok: lance > 0, consigne: lance > 0 ? 'La bosse avance ; le ruban monte, puis revient à sa place.' : 'Appuyez sur « Secouer la corde ».' } },
    { id: 'energie', titre: 'Qu’est-ce qui voyage ?',
      texte: <>La bosse a parcouru toute la corde. Le ruban rouge, lui, est revenu à sa place.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce que l’onde a transporté jusqu’au bout ?', ordreFixe: true, bonne: 1,
        options: ['De la matière, un bout de la corde', 'De l’énergie, sans matière', 'Le ruban rouge'],
        expl: 'Une onde est une perturbation qui se propage : elle transporte de l’énergie, sans transporter de matière.', indice: 'Regardez où se trouve le ruban à la fin.' } },
    { id: 'sens', titre: 'Deux façons de vibrer',
      retenirTitre: 'Une onde', retenir: <CarteEnergie/>,
      texte: <>Dans la corde, le ruban bouge de bas en haut, <strong>en travers</strong> de la direction de l’onde : l’onde est dite <strong>transversale</strong>. Voici un long ressort qu’on pousse et tire.</>,
      tache: { type: 'qcm', q: 'La spire rouge bouge dans la même direction que l’onde. Cette onde est :', ordreFixe: true, bonne: 2,
        options: ['transversale, comme pour la corde', 'sans direction particulière', 'longitudinale'],
        expl: 'Quand la matière vibre dans la direction de propagation, l’onde est longitudinale. Le son dans l’air en est une.', indice: 'Longitudinal veut dire « dans le sens de la longueur ».' } },
    { id: 'vide', titre: 'Et sans air ?',
      retenirTitre: 'Deux façons de vibrer', retenir: <CarteSens/>,
      texte: <>Sous une cloche, un téléphone sonne et son écran est allumé. Pompez l’air.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setVide(v => !v)} style={styleBouton(true, ORANGE)}>{vide ? 'Faire rentrer l’air' : 'Pomper l’air'}</button></div></>,
      tache: { type: 'qcm', q: 'Que montre cette expérience ?', ordreFixe: true, bonne: 0,
        options: ['Le son a besoin d’un milieu, pas la lumière', 'La lumière a besoin d’un milieu, pas le son', 'Ni le son ni la lumière ne traversent le vide'],
        expl: 'Le son est une onde mécanique : il lui faut un milieu matériel. La lumière est une onde électromagnétique : elle traverse aussi le vide.', indice: 'Qu’est-ce qui n’arrive plus quand l’air est pompé ?' } },
    { id: 'guide', titre: 'Guider une onde',
      retenirTitre: 'Deux familles d’ondes', retenir: <CarteMilieu/>,
      texte: <>Une lampe éclaire dans toutes les directions. Dans une <strong>fibre optique</strong>, la lumière reste enfermée et avance d’un bout à l’autre.</>,
      tache: { type: 'qcm', q: 'Quel est l’intérêt d’un guide d’onde comme la fibre ?', ordreFixe: true, bonne: 2,
        options: ['Il ajoute de l’énergie', 'Il fait avancer l’onde sans aucun milieu', 'Il évite que l’énergie se disperse'],
        expl: 'Un guide d’onde canalise l’onde : l’énergie et l’information arrivent au récepteur au lieu de se disperser.', indice: 'Comparez les deux dessins : où va la lumière en haut ?' } },
    { id: 'periode', titre: 'Un mouvement qui se répète',
      texte: <>On secoue maintenant la corde <strong>sans arrêt</strong>. Ce graphique donne la hauteur du ruban rouge au cours du temps. La <strong>période T</strong> est la durée d’un motif complet.</>,
      tache: { type: 'num', q: 'Période T du mouvement', unite: 's', vrai: 0.5, tol: 0.03, affiche: v => nbf(v), aide: 'Lisez l’écart entre deux sommets voisins.',
        calcul: () => ['Deux sommets voisins sont séparés de 0,50 s', 'T = 0,50 s'], pieges: [[0.25, 'C’est la moitié : un motif complet va d’un sommet au sommet suivant.'], [1.5, 'C’est la durée de tout le graphique.']],
        expl: 'Le mouvement se répète toutes les 0,50 s.', indice: 'Repérez deux sommets qui se suivent.' } },
    { id: 'lambda', titre: 'Le même motif dans l’espace',
      texte: <>Voici une photo de la même corde. La <strong>longueur d’onde λ</strong> est la distance d’un motif complet.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ', unite: 'm', vrai: 2, tol: 0.03, affiche: v => nbf(v), aide: 'Lisez l’écart entre deux sommets voisins sur la règle.',
        calcul: () => ['Deux sommets voisins sont séparés de 2,0 m', 'λ = 2,0 m'], pieges: [[1, 'C’est la moitié d’un motif : d’un sommet à un creux.'], [5, 'C’est la longueur de toute la photo.']],
        expl: 'Un motif complet de la corde mesure 2,0 m.', indice: 'D’un sommet au sommet suivant.' } },
    { id: 'celerite', titre: 'La vitesse de l’onde',
      texte: <>Pendant une période <strong>T = 0,50{NB}s</strong>, l’onde avance d’une longueur d’onde <strong>λ = 2,0{NB}m</strong>. Sa vitesse, appelée <strong>célérité c</strong>, vaut donc :{F_C}</>,
      tache: { type: 'num', q: 'Célérité c de l’onde sur la corde', unite: 'm/s', vrai: 4, tol: 0.03, affiche: v => nbf(v), calcul: () => ['c = frac(λ|T)', 'c = frac(2,0 m|0,50 s) = 4,0 m/s'],
        pieges: [[1, 'Il faut diviser la distance par la durée, pas multiplier.'], [0.25, 'La distance va en haut de la fraction.']], expl: 'L’onde avance de 4,0 m chaque seconde.', indice: 'Distance divisée par durée.' } },
    { id: 'ultrason', titre: 'Le capteur à ultrasons',
      retenirTitre: 'Onde périodique', retenir: <CartePeriodique/>,
      texte: <>Un portail automatique a un capteur qui émet des ultrasons de fréquence <strong>f = 40{NB}kHz</strong>. La fréquence est le nombre de motifs par seconde.{F_L}Dans l’air, c = 340{NB}m/s.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ de ces ultrasons', unite: 'mm', vrai: 8.5, tol: 0.03, affiche: v => nbf(v), aide: 'Convertissez d’abord 40 kHz en Hz.',
        calcul: () => ['λ = frac(c|f)', 'λ = frac(340 m/s|40 000 Hz) = 0,0085 m', 'λ = 8,5 mm'], pieges: [[8500, 'La fréquence doit être en hertz : 40 kHz = 40 000 Hz.'], [0.0085, 'La réponse est demandée en millimètres.']],
        expl: 'Des ultrasons très courts permettent de repérer de petits obstacles.', indice: '1 kHz = 1000 Hz, et 1 m = 1000 mm.' } },
    { id: 'wifi', titre: 'La box Wi-Fi',
      texte: <>La box émet des ondes radio de fréquence <strong>f = 2,4{NB}GHz</strong>. Elles sont électromagnétiques : c = 3,0{NB}×{NB}10⁸{NB}m/s.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ du Wi-Fi', unite: 'cm', vrai: 12.5, tol: 0.03, affiche: v => nbf(v), aide: '1 GHz = 1 000 000 000 Hz.',
        calcul: () => ['λ = frac(c|f)', 'λ = frac(3,0 × 10⁸ m/s|2,4 × 10⁹ Hz) = 0,125 m', 'λ = 12,5 cm'], pieges: [[0.125, 'La réponse est demandée en centimètres.'], [8, 'La célérité va en haut de la fraction.']],
        expl: 'Environ la largeur d’une main.', indice: '2,4 GHz = 2,4 × 10⁹ Hz.' } },
    { id: 'envoi', titre: 'Envoyer un message',
      retenirTitre: 'Longueur d’onde et fréquence', retenir: <CarteFrequence/>,
      texte: <>Un interrupteur connecté envoie un ordre à la lampe : l’émetteur émet une onde pour un <strong>1</strong>, et se tait pour un <strong>0</strong>. C’est une onde <strong>modulée</strong>.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setEnvoi(n => n + 1)} style={styleBouton(true, ORANGE)}>Envoyer le message</button></div></>,
      tache: { type: 'action', ok: envoi > 0, consigne: envoi > 0 ? 'La lampe reçoit la même suite de 1 et de 0 que l’interrupteur a émise.' : 'Appuyez sur « Envoyer le message ».' } },
    { id: 'code', titre: 'Comprendre le message',
      texte: <>La table partagée dit : <strong>1010</strong> = allumer la lampe, <strong>1100</strong> = fermer les volets. L’appareil reçoit <strong>1100</strong>.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui transporte l’information jusqu’à l’appareil ?', ordreFixe: true, bonne: 1,
        options: ['La matière de l’air, qui part de l’interrupteur', 'L’onde modulée, lue avec un code commun', 'Un fil caché entre les deux appareils'],
        expl: 'L’onde porte l’information grâce à ses variations. Émetteur et récepteur doivent utiliser le même code : ici, 1100 ferme les volets.', indice: 'Sans fil, et sans déplacement de matière.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Onde et information', retenir: <CarteInfo/>,
      texte: <><ul style={ULS}><li>une onde transporte de l’énergie, pas de matière{NB};</li><li>transversale ou longitudinale, selon la direction du mouvement{NB};</li><li>mécanique avec un milieu, électromagnétique même dans le vide{NB};</li><li>λ = c divisée par f, et une onde modulée transporte une information.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : changez de milieu et de fréquence, puis envoyez vos messages.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-onde"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'bosse' || idE === 'energie') return boite(<SceneCorde u={idE === 'energie' ? 1 : uL} etroit={etroit}/>);
    if (idE === 'sens') return boite(<SceneRessort t={t} fleches etroit={etroit}/>);
    if (idE === 'vide') return boite(<SceneCloche vide={vide} t={t} etroit={etroit}/>);
    if (idE === 'guide') return boite(<SceneGuideOnde t={t} etroit={etroit}/>);
    if (idE === 'periode') return boite(<SceneGraphe marque={reussi} etroit={etroit}/>);
    if (idE === 'lambda') return boite(<ScenePhoto marque={reussi} etroit={etroit}/>);
    if (idE === 'celerite') return boite(<SceneCorde mode="sinus" t={t} etroit={etroit}/>);
    if (idE === 'ultrason') return boite(<SceneEmetteur texte="f = 40 kHz" t={t} etroit={etroit}/>);
    if (idE === 'wifi') return boite(<SceneEmetteur genre="radio" texte="f = 2,4 GHz" t={t} etroit={etroit}/>);
    if (idE === 'envoi') return boite(<SceneCode bits={BITS} t={envoi ? te : 0} recu={envoi > 0} etroit={etroit}/>);
    if (idE === 'code') return boite(<SceneCode bits={[1, 1, 0, 0]} t={9} etroit={etroit}/>);
    return <SceneCorde mode="sinus" t={t} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('onde'), [mil, setMil] = useState('corde'), [iF, setIF] = useState(1), [bits, setBits] = useState([1, 0, 1, 0]), [canal, setCanal] = useState('l’air'), [passe, setPasse] = useState(1);
  const m = MILIEUX[mil], f = m.f[Math.min(iF, m.f.length - 1)], l = M.lambda(m.c, f);
  const tx = useHorloge(enExplore && vue === 'onde', `ex${mil}${iF}`, 1.2), tm = useHorloge(enExplore && vue === 'message', `msg${passe}${bits.join('')}`, 4);
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const sceneMilieu = () => {
    if (m.sorte === 'corde') return <SceneCorde mode="sinus" t={tx * f / 2} etroit={etroit}/>;
    if (m.sorte === 'ressort') return <SceneRessort t={tx * f} etroit={etroit}/>;
    if (m.sorte === 'fibre') return <SceneGuideOnde t={tx} etroit={etroit}/>;
    return <SceneEmetteur genre={m.sorte === 'radio' ? 'radio' : 'ultrason'} t={tx} texte={`f = ${M.freqTexte(f)}`} etroit={etroit}/>;
  };
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['onde', 'Une onde'], ['message', 'Un message']]} onChange={setVue}/></div>
      {vue === 'onde' ? <div className="on-ex">
        <div className="on-col"><div>{sceneMilieu()}</div></div>
        <div className="on-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Onde<select value={mil} onChange={ev => { setMil(ev.target.value); setIF(Math.min(1, MILIEUX[ev.target.value].f.length - 1)); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(MILIEUX).map(([k, x]) => <option key={k} value={k}>{x.nom}</option>)}</select></label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{m.f.map((v, i) => <button key={v} type="button" onClick={() => setIF(i)} aria-pressed={f === v} style={stylePetitBouton(f === v, BLEU)}>{M.freqTexte(v)}</button>)}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('célérité c', M.celeriteTexte(m.c))}{puce('fréquence f', M.freqTexte(f))}{puce('longueur d’onde λ', M.longueurTexte(l), ORANGE)}</div>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>Onde <strong>{m.long ? 'longitudinale' : 'transversale'}</strong>, {m.meca ? <><strong>mécanique</strong> : il lui faut un milieu.</> : <><strong>électromagnétique</strong> : elle traverse aussi le vide.</>}</div>
        </div>
      </div> : <div className="on-ex">
        <div className="on-col"><div><SceneCode bits={bits} t={tm} milieu={canal} etroit={etroit}/></div></div>
        <div className="on-col">
          <div style={{ ...lbl, fontWeight: 700 }}>Votre message (touchez un chiffre)</div>
          <div style={{ display: 'flex', gap: 6 }}>{bits.map((b, i) => <button key={i} type="button" aria-label={`Chiffre ${i + 1} : ${b}`} onClick={() => setBits(x => x.map((y, k) => (k === i ? 1 - y : y)))} style={{ ...stylePetitBouton(!!b, BLEU), minWidth: 48, minHeight: 48, fontSize: 20 }}>{b}</button>)}</div>
          <label style={{ ...lbl, fontWeight: 700 }}>Canal<select value={canal} onChange={ev => setCanal(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{['l’air', 'une fibre optique', 'le vide'].map(k => <option key={k} value={k}>{k}</option>)}</select></label>
          <button type="button" onClick={() => setPasse(n => n + 1)} style={{ ...styleBouton(true, ORANGE), justifySelf: 'start' }}>Envoyer</button>
          <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>{M.ORDRES[M.bitsTexte(bits)] ? <>D’après la table partagée : <strong>{M.ORDRES[M.bitsTexte(bits)]}</strong>.</> : 'Ce code n’est pas dans la table : l’appareil ne fait rien.'}<br/>Ici, le signal est une onde électromagnétique (le vide convient).</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('calc');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const juger = (ok, msg) => { setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ calc: noterC, type: noterT, code: noterM })[d.genre](ok); };
  const verifier = () => {
    const x = lireNombre(defi.n);
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    const ok = Math.abs(x - d.vrai) <= 0.03 * d.vrai;
    juger(ok, ok ? 'Juste.' : d.q === 'c' ? 'Divisez la longueur d’onde par la période.' : 'Divisez la célérité par la fréquence, ou par la longueur d’onde.');
  };
  const uniteD = d && d.genre === 'calc' ? { lambda: 'm', c: 'm/s', f: 'Hz' }[d.q] : '';
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['calc', 'Calculer'], ['type', 'Sorte d’onde'], ['code', 'Lire un message']].map(([g, n]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{n}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'type' && <><div style={lbl}>Voici <strong>{d.t[0]}</strong>. {d.q === 'milieu' ? 'Cette onde est :' : 'La matière vibre : cette onde est :'}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>{(d.q === 'milieu' ? ['mécanique', 'électromagnétique'] : ['longitudinale', 'transversale']).map(v => <button key={v} type="button" onClick={() => juger(v === d.vrai, v === d.vrai ? 'Juste.' : d.q === 'milieu' ? 'Une onde mécanique a besoin d’un milieu matériel.' : 'Regardez si le mouvement est en travers ou dans le sens de l’onde.')} style={{ ...styleBouton(true, BLEU), minWidth: 140 }}>{v}</button>)}</div></>}
    {d.genre === 'calc' && <div style={lbl}>{d.q === 'c' ? <>Une onde a une longueur d’onde de <strong>{nbf(d.l)}{NB}m</strong> et une période de <strong>{nbf(d.T)}{NB}s</strong>. Calculez sa célérité.</>
      : d.q === 'f' ? <>Une onde sonore de célérité <strong>{d.c}{NB}m/s</strong> a une longueur d’onde de <strong>{nbf(d.l)}{NB}m</strong>. Calculez sa fréquence.</>
      : <>Une onde sonore de célérité <strong>{d.c}{NB}m/s</strong> a une fréquence de <strong>{d.f}{NB}Hz</strong>. Calculez sa longueur d’onde.</>}</div>}
    {d.genre === 'code' && <><div style={lbl}>Le récepteur a reçu ce signal. Écrivez la suite de 0 et de 1, par exemple 0101.</div></>}
    {d.genre !== 'type' && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode={d.genre === 'code' ? 'numeric' : 'decimal'} aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{uniteD}</span></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ calc: <>{F_C}{F_F}</>, type: <>Mécanique : il faut un milieu. Longitudinale : le mouvement est dans le sens de l’onde.</>, code: <>Une durée avec oscillations vaut 1, une durée plate vaut 0.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {d.genre !== 'type' && <button type="button" onClick={d.genre === 'code' ? () => { const ok = defi.n.replace(/\s/g, '') === d.vrai; juger(ok, ok ? 'Juste.' : 'Regardez chaque durée : oscillations pour 1, ligne plate pour 0.'); } : verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={d.genre !== 'type' && defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'code' && <div>Le code reçu est {d.vrai}.</div>}
      {d.genre === 'calc' && <div>{d.q === 'c' ? `c = frac(λ|T) = frac(${nbf(d.l)} m|${nbf(d.T)} s)` : d.q === 'f' ? `f = frac(c|λ) = frac(${d.c} m/s|${nbf(d.l)} m)` : `λ = frac(c|f) = frac(${d.c} m/s|${d.f} Hz)`} = {nbf(Number(d.vrai.toPrecision(3)))} {uniteD}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'code') return <SceneCode bits={d.bits} t={9} cache={!gagne} etroit={etroit}/>;
    if (d.genre === 'calc') return <SceneCorde mode="sinus" t={0} etroit={etroit}/>;
    return null;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Célérités</strong> : valeurs usuelles, arrondies. Elles dépendent de la température et du matériau.</li>
      <li><strong>Dessins</strong> : le mouvement est ralenti et agrandi pour qu’on le voie. La longueur d’onde dessinée n’est pas à l’échelle quand on change de milieu.</li>
      <li><strong>Vague</strong> : elle est présentée comme transversale ; en réalité l’eau décrit de petits cercles.</li>
      <li><strong>Code</strong> : très simplifié. Les vrais appareils ajoutent une adresse et une vérification, et modulent autrement.</li>
      <li><strong>Situations</strong> : la maison, le portail et la table d’ordres sont inventés.</li>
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
        .on-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .on-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .on-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .on-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .on-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .on-ex > *, .on-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Notion d’onde : propagation, longueur d’onde et information</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment un message traverse-t-il la maison sans fil ?</div>
      {!enExplore && <div className="on-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ calc: suiviC, type: suiviT, code: suiviM }[d.genre]}/></div> : <div/>}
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
            <li>Que devient la longueur d’onde quand la fréquence double ?</li>
            <li>Pour le même son de 440 Hz, où est-elle la plus grande : air, eau ou acier ?</li>
            <li>Quelle onde peut traverser le vide ?</li>
            <li>Envoyez un ordre de la table, puis changez un seul chiffre.</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_C}{F_L}<ul style={ULS}><li>Une onde transporte de l’énergie, pas de matière.</li><li>Une onde modulée transporte une information.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
