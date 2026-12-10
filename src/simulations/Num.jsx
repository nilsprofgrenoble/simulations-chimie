import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./numModele";
import { SceneDebit, SceneBits, SceneRetard } from "./NumScene";
import { SvgBitDebitCarte, SvgNumeriqueCarte, SvgRetardCarte } from "./NumSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 338 — « Signal numérique et débit binaire » (terminale STL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Une idée : une information codée en bits se transmet à un débit D = N / Δt ; le signal numérique, décidé par un seuil et régénéré, résiste au bruit là où un signal analogique l’accumule ;
//  une impulsion met un retard τ à traverser un câble : v = d / τ, toujours inférieure à c.
//  Capacités visées (jamais affichées à l’élève) : coder une information en bits ; calculer un débit binaire ; expliquer l’intérêt du numérique ; exploiter v = d / τ.
//  Modèle : numModele.js. Deuxième des quatre simulations de la séquence 16 (337 atténuation, 339 porteuse, 340 fibre).
// ====================================================
const ROUGE = '#4338ca';
const SIM_ID = 338, CLE_GUIDE = 'num-guide-v1';
declarerDefis(SIM_ID, [['debit', 'Durée ou débit minimal d’un transfert'], ['retard', 'Célérité d’une impulsion dans un câble']]);
const IDS = ['chaine', 'octets', 'debit', 'duree', 'seuil', 'lecture', 'bruit', 'regen', 'snr', 'retard', 'proptemps', 'rapportc', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const BITS = M.suiteBits(4, 16);
const DEF = {
  chaine: { bits: ['emis'] },
  octets: { debit: { Mo: 3.2, D: 20e6, montreD: false, montreT: false } },
  debit: { debit: { Mo: 36, D: 24e6, montreD: false, montreT: true } },
  duree: { debit: { Mo: 450, D: 60e6, montreD: true, montreT: false } },
  seuil: { bits: ['emis', 'num'], n: 1, rsb: 8 },
  lecture: { bits: ['emis', 'num'], n: 1, rsb: 6 },
  bruit: { bits: ['emis', 'ana'], n: 8, rsb: 5, curs: ['n'] },
  regen: { bits: ['emis', 'ana', 'num'], n: 8, rsb: 5, curs: ['n'] },
  snr: { bits: ['emis', 'ana', 'num'], n: 6, rsb: 2.5, curs: ['rsb'] },
  retard: { retard: { d: 115, v: 2.3e8, curs: true } },
  proptemps: { retard: { d: 3200, v: 2.0e8, curs: false } },
  rapportc: { retard: { d: 115, v: 2.3e8, montreTau: true } },
  fin: { debit: { Mo: 90, D: 24e6, montreD: true, montreT: true } },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

// Panneau de scènes partagé par le parcours guidé et l’exploration
function PanneauNum({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [Mo, setMo] = useState(cfg.debit?.Mo ?? 60), [Dm, setDm] = useState((cfg.debit?.D ?? 24e6) / 1e6);
  const [n, setN] = useState(cfg.n ?? 6), [rsb, setRsb] = useState(cfg.rsb ?? 4), [graine, setGraine] = useState(1);
  const [d, setD] = useState(cfg.retard?.d ?? 150), [cur, setCur] = useState(0.4e-6);
  const v = cfg.retard?.v ?? 2.0e8, tau = M.retard(d, v);
  const rg = M.transmettre(BITS, n, rsb, graine);
  const montrerD = complet || cfg.debit, montrerB = complet || cfg.bits, montrerR = complet || cfg.retard;
  const items = [];
  if (complet) { items.push(['Durée du transfert', `${nbs(M.duree(M.bitsDepuisOctets(Mo * 1e6), Dm * 1e6), 1)}${NB}s`, '#0369a1']); items.push(['Erreurs : analogique / numérique', `${rg.erreursAna} / ${rg.erreursNum} sur 16`, '#475569']); items.push(['Retard de l’impulsion', `${nbs(tau * 1e6, 2)}${NB}µs`, '#c2410c']); }
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {montrerD && <SceneDebit D={Dm * 1e6} Mo={Mo} t={lec.t} etroit={etroit} montreD={complet || cfg.debit.montreD} montreT={complet || cfg.debit.montreT} aria={`Un fichier de ${Mo} mégaoctets traverse un canal ; une barre montre l’avancement du transfert.`}/>}
      {montrerB && <div style={{ marginTop: montrerD ? 10 : 0 }}><SceneBits bits={BITS} n={n} rsb={rsb} graine={graine} t={lec.t} etroit={etroit} lignes={complet ? ['emis', 'ana', 'num'] : cfg.bits} aria="Une suite de bits émise, puis reçue après plusieurs tronçons : le signal analogique garde le bruit, le signal numérique est régénéré à chaque tronçon."/></div>}
      {montrerR && <div style={{ marginTop: 10 }}><SceneRetard d={complet ? d : (cfg.retard?.d ?? d)} v={v} t={lec.t} etroit={etroit} cur={cfg.retard?.curs || complet ? cur : null} onCur={cfg.retard?.curs || complet ? setCur : null} montreTau={complet || !!cfg.retard?.montreTau} aria="Un câble et deux oscillogrammes : l’impulsion émise à l’entrée et la même impulsion reçue en sortie avec un retard."/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
        {montrerB && <button type="button" onClick={() => setGraine(g => g + 1)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau bruit</button>}
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
        {complet && <Curseur id="num-mo" label="Taille du fichier" min={12} max={240} step={6} val={Mo} onChange={setMo} fmt={x => `${x}${NB}Mo`}/>}
        {complet && <Curseur id="num-dm" label="Débit" min={4} max={100} step={2} val={Dm} onChange={setDm} fmt={x => `${x}${NB}Mbit/s`}/>}
        {(complet || cfg.curs?.includes('n')) && <Curseur id="num-n" label="Nombre de tronçons" min={1} max={12} step={1} val={n} onChange={setN} fmt={x => String(x)}/>}
        {(complet || cfg.curs?.includes('rsb')) && <Curseur id="num-rsb" label="Signal / bruit (A / σ)" min={1.5} max={10} step={0.5} val={rsb} onChange={setRsb} fmt={x => nbs(x, 1)}/>}
        {complet && <Curseur id="num-d" label="Longueur du câble" min={50} max={400} step={10} val={d} onChange={setD} fmt={x => `${x}${NB}m`}/>}
      </div>
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationNum() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('debit');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const [curDefi, setCurDefi] = useState(0.3e-6);
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const B = M.bitsDepuisOctets(3.2e6) / 1e6, D1 = M.debit(M.bitsDepuisOctets(36e6), 12) / 1e6, T1 = M.duree(M.bitsDepuisOctets(450e6), 60e6), SEU = M.seuil(M.A_NIV);
  const V1 = M.celerite(115, 0.5e-6) / 1e8, TP = M.retard(3200, 2.0e8) * 1e6, RC = M.rapportC(2.3e8);
  const ETAPES = [
    { id: 'chaine', titre: 'Coder l’information en bits',
      texte: <>Un son, une image, un texte se transmettent aujourd’hui sous forme <strong>numérique</strong> : l’information est <strong>codée</strong> en une suite de <strong>bits</strong> (0 ou 1), chacun représenté par un des <strong>deux niveaux</strong> de tension du signal. Un <strong>octet</strong> regroupe <strong>8 bits</strong>.</>,
      tache: { type: 'qcm', q: 'Comment un signal numérique représente-t-il l’information ?', options: ['par une tension qui varie de façon continue, comme le son d’origine', 'par une suite de 0 et de 1, codés par deux niveaux de tension', 'par une fréquence qui varie avec le contenu du message', 'par un seul bit répété tant que le message dure'], bonne: 1,
        expl: 'Le signal numérique ne prend que deux niveaux : un niveau haut pour « 1 », un niveau bas pour « 0 ». C’est la suite de ces niveaux qui porte l’information.', indice: 'Combien de valeurs différentes peut prendre un bit ?' } },
    { id: 'octets', titre: 'Des octets aux bits',
      texte: <>La taille d’un fichier se donne en <strong>octets</strong> (Mo : 1 Mo = 10⁶ octets), alors que le <strong>débit</strong> se compte en <strong>bits</strong> par seconde. Il faut donc convertir : <strong>N (bits) = 8 × nombre d’octets</strong>. Une photo de <strong>3,2 Mo</strong> traverse le canal : son nombre de bits est <strong>N</strong>.</>,
      tache: { type: 'num', q: 'Combien de bits contient la photo, en Mbit (millions de bits) ? (3 chiffres significatifs)', unite: 'Mbit', vrai: B, tol: 0.02, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['N = 8 × nombre d’octets.', `N = 8 × 3,2 = ${nbs(B, 1)} Mbit.`],
        pieges: [[3.2, 'C’est le nombre d’octets : il faut le multiplier par 8 pour avoir des bits.'], [3.2 / 8, 'Vous avez divisé par 8 : un octet contient 8 bits, il y a donc plus de bits que d’octets.']],
        expl: `N = 8 × 3,2 = ${nbs(B, 1)} Mbit.`, indice: 'Multipliez le nombre d’octets (en millions) par 8.' } },
    { id: 'debit', titre: 'Le débit binaire',
      texte: <>Le <strong>débit binaire</strong> est le nombre de bits transmis par seconde : <strong>D = {avecIndices('frac(N|Δt)')}</strong>, en bit/s (ou Mbit/s). Un fichier de <strong>36 Mo</strong> est reçu en <strong>12 s</strong> : <strong>regardez la barre se remplir</strong>, puis calculez le débit du canal.</>,
      tache: { type: 'num', q: 'Quel est le débit du canal, en Mbit/s ? (2 chiffres significatifs)', unite: 'Mbit/s', vrai: D1, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['N = 8 × 36 = 288 Mbit, puis D = frac(N|Δt).', `D = frac(288|12) = ${nbs(D1, 0)} Mbit/s.`],
        pieges: [[36 / 12, 'Vous avez oublié de convertir les octets en bits : 36 Mo = 288 Mbit.'], [D1 * 8, 'Vous avez multiplié par 8 deux fois : une seule conversion suffit.']],
        expl: `D = frac(8 × 36|12) = ${nbs(D1, 0)} Mbit/s.`, indice: 'Convertissez d’abord 36 Mo en Mbit (× 8), puis divisez par la durée.' } },
    { id: 'duree', titre: 'Durée d’un transfert',
      retenirTitre: 'À retenir : bit, octet et débit', retenir: <><SvgBitDebitCarte/><ul style={ULS}>
        <li>1 octet = <strong>8 bits</strong> ; la taille N d’un fichier se convertit en bits avant tout calcul de débit.</li>
        <li><strong>D = {avecIndices('frac(N|Δt)')}</strong> : à taille fixée, un débit plus grand donne une durée plus courte.</li></ul></>,
      texte: <>On retourne la relation : <strong>Δt = {avecIndices('frac(N|D)')}</strong>. Un fichier de <strong>450 Mo</strong> est envoyé sur un canal de débit <strong>60 Mbit/s</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la durée du transfert, en s ? (2 chiffres significatifs)', unite: 's', vrai: T1, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['N = 8 × 450 = 3 600 Mbit, puis Δt = frac(N|D).', `Δt = frac(3 600|60) = ${nbs(T1, 0)} s.`],
        pieges: [[450 / 60, 'Vous n’avez pas converti les octets en bits : 450 Mo = 3 600 Mbit.'], [T1 / 8, 'Vous avez divisé deux fois par 8 : la conversion se fait une fois, sur la taille.']],
        expl: `Δt = frac(8 × 450|60) = ${nbs(T1, 0)} s.`, indice: 'Même démarche : taille en Mbit, divisée par le débit en Mbit/s.' } },
    { id: 'seuil', titre: 'Décider avec un seuil',
      texte: <>Le signal numérique prend deux niveaux : <strong>0 V</strong> pour « 0 » et <strong>4,0 V</strong> pour « 1 ». Le récepteur décide en comparant la tension à un <strong>seuil placé à mi-hauteur</strong> (trait en pointillés) : au-dessus, il lit « 1 », en dessous « 0 ».</>,
      tache: { type: 'num', q: 'Quelle est la valeur du seuil, en V ? (2 chiffres significatifs)', unite: 'V', vrai: SEU, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['Seuil = frac(niveau haut + niveau bas|2) = frac(4,0 + 0|2).', `Seuil = ${nbs(SEU, 1)} V.`],
        pieges: [[4.0, 'C’est le niveau haut : le seuil est à mi-chemin entre les deux niveaux.']],
        expl: `Seuil = frac(4,0|2) = ${nbs(SEU, 1)} V.`, indice: 'Placez le seuil à égale distance des deux niveaux.' } },
    { id: 'lecture', titre: 'Lire un bit bruité',
      texte: <>Le bruit modifie un peu la tension reçue, mais tant qu’il ne fait pas <strong>franchir le seuil</strong>, la décision est la bonne : les bits lus (en vert) sont ceux émis. <strong>Cliquez sur « Nouveau bruit »</strong> pour voir d’autres tirages.</>,
      tache: { type: 'qcm', q: 'À l’arrivée, un bit émis à 4,0 V est reçu à 2,6 V (seuil de 2,0 V). Quel bit le récepteur lit-il ?', options: ['« 0 », car la tension est inférieure à 4,0 V', '« 1 », car la tension est supérieure au seuil', 'aucun bit : la tension n’est pas égale à 4,0 V', 'un demi-bit, car la tension est entre les deux niveaux'], bonne: 1,
        expl: '2,6 V est au-dessus du seuil de 2,0 V : le récepteur décide « 1 », qui est bien le bit émis. Le bruit a été « effacé » par la décision.', indice: 'Comparez 2,6 V non pas au niveau haut, mais au seuil.' } },
    { id: 'bruit', titre: 'Le bruit s’accumule',
      texte: <>Un signal traverse plusieurs <strong>tronçons</strong>. À chaque tronçon, du <strong>bruit</strong> s’ajoute. Un signal <strong>analogique</strong> amplifié garde son bruit à chaque amplification : il s’accumule. <strong>Augmentez le nombre de tronçons</strong> et regardez la trace orange.</>,
      tache: { type: 'qcm', q: 'Pour un signal analogique amplifié, que devient le bruit quand le nombre de tronçons augmente ?', options: ['il disparaît, car l’amplificateur le supprime', 'il reste le même, car il est ajouté une seule fois', 'il s’accumule : le bruit est amplifié aussi', 'il devient du signal utile après amplification'], bonne: 2,
        expl: 'L’amplificateur ne sait pas distinguer le signal du bruit : il amplifie les deux. À chaque tronçon, du bruit s’ajoute à celui déjà présent.', indice: 'Un amplificateur sait-il faire la différence entre le signal et le bruit ?' } },
    { id: 'regen', titre: 'Régénérer le signal numérique',
      texte: <>Un signal <strong>numérique</strong> peut être <strong>régénéré</strong> : un répéteur décide chaque bit avec le seuil et <strong>ré-émet des niveaux propres</strong>, sans bruit. Comparez les traces : la ligne bleue reste proche de la ligne émise, alors que l’orange se dégrade.</>,
      tache: { type: 'qcm', q: 'Que fait un répéteur régénérateur ?', options: ['il amplifie le signal et le bruit de la même façon', 'il décide chaque bit et ré-émet un signal propre', 'il ajoute du bruit pour masquer les erreurs', 'il réduit le débit pour éviter les erreurs'], bonne: 1,
        expl: 'Le répéteur compare chaque niveau reçu au seuil, redécide le bit, puis émet de nouveau 0 V ou 4,0 V. Le bruit accumulé est effacé à chaque relais.', indice: 'Que gagne-t-on à décider chaque bit avant de le ré-émettre ?' } },
    { id: 'snr', titre: 'Quand le bruit est trop fort',
      retenirTitre: 'À retenir : signal numérique', retenir: <><SvgNumeriqueCarte/><ul style={ULS}>
        <li>Numérique : un <strong>seuil</strong> décide chaque bit ; un répéteur <strong>régénère</strong> des niveaux propres.</li>
        <li>Analogique : le bruit s’<strong>accumule</strong> et ne peut plus être séparé du signal.</li></ul></>,
      texte: <>La régénération a une limite : si le bruit est <strong>comparable à l’écart entre les niveaux</strong>, il fait franchir le seuil et le bit est mal décidé. <strong>Diminuez le rapport signal / bruit</strong> (curseur) : des erreurs (en rouge) apparaissent, même en numérique.</>,
      tache: { type: 'qcm', q: 'Quand le bruit devient aussi grand que l’écart entre les niveaux, que se passe-t-il pour le signal numérique ?', options: ['rien, car le seuil corrige toujours les erreurs', 'il passe automatiquement en analogique', 'des bits sont mal décidés malgré la régénération', 'le débit augmente automatiquement pour compenser'], bonne: 2,
        expl: 'Si le bruit dépasse la moitié de l’écart entre niveaux, il peut franchir le seuil : le bit est faux, et la régénération ne le corrige plus, elle le recopie.', indice: 'À quelle condition le bruit peut-il faire franchir le seuil ?' } },
    { id: 'retard', titre: 'Le retard d’une impulsion',
      texte: <>Une impulsion envoyée dans un câble de <strong>115 m</strong> arrive avec un <strong>retard τ</strong>. Sur l’oscillogramme, <strong>déplacez le repère</strong> pour lire τ en microsecondes. La <strong>célérité</strong> est <strong>v = {avecIndices('frac(d|τ)')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la célérité de l’impulsion, en 10⁸ m/s ? (2 chiffres significatifs)', unite: '10⁸ m/s', vrai: V1, tol: 0.10, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['Lecture : τ ≈ 0,50 µs ; v = frac(d|τ) avec τ en secondes.', `v = frac(115|0,50 × 10⁻⁶) = ${nbs(V1, 1)} × 10⁸ m/s.`],
        pieges: [[115 / 0.5, 'Vous avez gardé τ en µs : 0,50 µs = 0,50 × 10⁻⁶ s.'], [V1 * 1e6 / 1e8, 'Il manque la conversion du retard en secondes (× 10⁻⁶).']],
        expl: `v = frac(115|0,50 × 10⁻⁶) = ${nbs(V1, 1)} × 10⁸ m/s.`, indice: 'Lisez τ sur l’axe (en µs), convertissez-le en s, puis divisez 115 m par ce temps.' } },
    { id: 'proptemps', titre: 'Durée de propagation',
      texte: <>La célérité est une propriété du câble : on peut s’en servir pour prévoir un retard. Dans un autre câble, la célérité vaut <strong>2,0 × 10⁸ m/s</strong> et sa longueur est <strong>3,2 km</strong>. Le retard est <strong>τ = {avecIndices('frac(d|v)')}</strong>.</>,
      tache: { type: 'num', q: 'Quel est le retard τ de l’impulsion, en µs ? (2 chiffres significatifs)', unite: 'µs', vrai: TP, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['τ = frac(d|v) avec d = 3 200 m.', `τ = frac(3 200|2,0 × 10⁸) = ${nbs(TP, 0)} × 10⁻⁶ s = ${nbs(TP, 0)} µs.`],
        pieges: [[3.2 / 2.0, 'Vous avez divisé 3,2 km par 2,0 sans tenir compte des puissances de 10 : d = 3 200 m, v = 2,0 × 10⁸ m/s.'], [TP * 1000, 'Il y a une erreur de puissance de 10 : frac(3 200|2,0 × 10⁸) = 1,6 × 10⁻⁵ s = 16 µs.']],
        expl: `τ = frac(3 200|2,0 × 10⁸) = ${nbs(TP, 0)} µs.`, indice: 'Convertissez d en m, divisez par v en m/s, puis passez des s aux µs.' } },
    { id: 'rapportc', titre: 'Comparer avec c',
      retenirTitre: 'À retenir : retard et célérité', retenir: <><SvgRetardCarte/><ul style={ULS}>
        <li><strong>v = {avecIndices('frac(d|τ)')}</strong> : la célérité se mesure par le retard d’une impulsion sur une longueur connue.</li>
        <li>Dans un câble, v est <strong>inférieure à c</strong> ; le retard est proportionnel à la longueur.</li></ul></>,
      texte: <>Reprenons le premier câble (<strong>v = 2,3 × 10⁸ m/s</strong>). On compare à la célérité de la lumière dans le vide, <strong>c = 3,00 × 10⁸ m/s</strong> : le rapport <strong>{avecIndices('frac(v|c)')}</strong> mesure la « lenteur » du câble.</>,
      tache: { type: 'num', q: 'Quel est le rapport frac(v|c) ? (2 chiffres significatifs)', unite: '', vrai: RC, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['frac(v|c) = frac(2,3 × 10⁸|3,00 × 10⁸).', `frac(v|c) = ${nbs(RC, 2)}.`],
        pieges: [[1 / RC, 'Vous avez calculé frac(c|v) : on demande frac(v|c), qui est inférieur à 1.']],
        expl: `frac(v|c) = frac(2,3|3,00) = ${nbs(RC, 2)}, soit environ les trois quarts de c.`, indice: 'Divisez la célérité dans le câble par celle de la lumière dans le vide.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez coder une information en bits, calculer un débit et une durée de transfert, expliquer pourquoi un signal numérique résiste au bruit grâce au seuil et à la régénération, et mesurer une célérité par un retard. Suite : porteuse et sélection d’une station, puis fibre optique. Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'debit') setDefi({ genre: 'debit', d: M.tirageDefiDebit(), rep: '', verifie: false, corr: false });
    else { const d = M.tirageDefiRetard(); setCurDefi(d.tau * 0.4); setDefi({ genre: 'retard', d, rep: '', verifie: false, corr: false }); }
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierD = () => { const att = lireNombre(defi.rep), r = M.diagDefiDebit(defi.d, att, (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterD(r.ok); };
  const verifierR = () => { const r = M.diagDefiRetard(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterR(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre, idV) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id={idV} onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('num-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/> {unite}</label></div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'debit') {
      const u = d.genre === 'duree' ? 's' : 'Mbit/s', att = d.genre === 'duree' ? d.rep : d.rep / 1e6;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {d.genre === 'duree' ? 'durée d’un transfert' : 'débit minimal'}</div>
        <div style={{ ...lbl, marginBottom: 8 }}>{d.genre === 'duree' ? <>Un fichier de <strong>{d.Mo}{NB}Mo</strong> est transféré par un canal de débit <strong>{nbs(d.D / 1e6, 0)}{NB}Mbit/s</strong>. Quelle est la <strong>durée du transfert</strong>, en secondes ? (1 Mo = 10<sup>6</sup> octets)</> : <>Un fichier de <strong>{d.Mo}{NB}Mo</strong> doit arriver en <strong>{d.T}{NB}s</strong> au plus. Quel est le <strong>débit minimal</strong> du canal, en Mbit/s ? (1 Mo = 10<sup>6</sup> octets)</>}</div>
        <div ref={racineD}><StyleAnim/><SceneDebit D={d.genre === 'duree' ? d.D : d.rep} Mo={d.Mo} t={lecD.t} etroit={etroitD} montreD={d.genre === 'duree'} montreT={false} aria={`Un fichier de ${d.Mo} mégaoctets traverse un canal ; une barre montre l’avancement.`}/></div>
        {champ(d.genre === 'duree' ? 'durée' : 'débit minimal', u)}
        <IndiceDefi cache={false}>{d.genre === 'duree' ? 'Convertissez la taille en bits (× 8), puis divisez par le débit : Δt = N / D.' : 'Convertissez la taille en bits (× 8), puis divisez par la durée : D = N / Δt, à exprimer en Mbit/s.'}</IndiceDefi>
        {boutonsDefi(verifierD, 'debit', 'num-verif-b')}
        {retour(defi.ok, `✓ Correct : ${nbs(att, 1)} ${u}.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>N = 8 × {d.Mo} = <strong>{nbs(M.bitsDepuisOctets(d.Mo), 0)}{NB}Mbit</strong>, donc {d.genre === 'duree' ? <>Δt = <Frac haut={<>{nbs(M.bitsDepuisOctets(d.Mo), 0)}</>} bas={<>{nbs(d.D / 1e6, 0)}</>} /> = <strong>{nbs(att, 1)}{NB}s</strong></> : <>D = <Frac haut={<>{nbs(M.bitsDepuisOctets(d.Mo), 0)}</>} bas={<>{d.T}</>} /> = <strong>{nbs(att, 1)}{NB}Mbit/s</strong></>}.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : célérité d’une impulsion</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une impulsion traverse un câble de <strong>{d.d}{NB}m</strong>. <strong>Déplacez le repère</strong> sur l’oscillogramme jusqu’à l’impulsion reçue pour lire le retard, puis donnez la <strong>célérité</strong> en m/s (par exemple 2,0e8).</div>
      <div ref={racineD}><StyleAnim/><SceneRetard d={d.d} v={d.v} t={lecD.t} etroit={etroitD} cur={curDefi} onCur={c => { setCurDefi(c); modifie({}); }} aria={`Un câble de ${d.d} mètres et deux oscillogrammes : entrée et sortie.`}/></div>
      {champ('célérité', 'm/s')}
      <IndiceDefi cache={false}>Lisez τ au début de l’impulsion reçue (en µs), convertissez en secondes (× 10⁻⁶), puis calculez v = {avecIndices('frac(d|τ)')}.</IndiceDefi>
      {boutonsDefi(verifierR, 'retard', 'num-verif-b')}
      {retour(defi.ok, `✓ Correct : v ≈ ${nbs(d.v / 1e8, 1)} × 10⁸ m/s (τ = ${nbs(d.tau * 1e6, 2)} µs).`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>τ = <strong>{nbs(d.tau * 1e6, 2)}{NB}µs</strong>, donc v = {d.d} / ({nbs(d.tau * 1e6, 2)} × 10⁻⁶) = <strong>{nbs(d.v / 1e8, 1)} × 10⁸{NB}m/s</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Unités</strong> : 1 Mo = 10⁶ octets et 1 Mbit = 10⁶ bits (préfixes du Système international) ; on ne distingue pas ici le « mébioctet » (2²⁰ octets). Le débit utile est supposé égal au débit du canal : on néglige les en-têtes, les erreurs et les retransmissions.</li>
      <li><strong>Signal numérique</strong> : deux niveaux, 0 V et 4,0 V, décidés par un seuil à mi-hauteur (2,0 V) ; le bruit est supposé gaussien, indépendant à chaque tronçon, d’écart-type σ = A / (rapport signal / bruit).</li>
      <li><strong>Signal analogique</strong> : un amplificateur parfait compense l’atténuation de chaque tronçon, mais amplifie aussi le bruit déjà présent, qui s’accumule. La lecture finale utilise le même seuil, pour comparer.</li>
      <li><strong>Régénération</strong> : le répéteur décide chaque bit puis ré-émet des niveaux propres ; une décision fausse est recopiée et ne se corrige plus.</li>
      <li><strong>Retard</strong> : l’impulsion se propage sans déformation, à célérité constante ; v est comprise entre 1,9 × 10⁸ et 2,3 × 10⁸ m/s selon le câble (les valeurs sont choisies pour la simulation et ne représentent pas un câble particulier).</li>
      <li><strong>Défis</strong> : durée et débit acceptés à 3 % près ; célérité à 10 % près (lecture du repère).</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Doublez le débit : que devient la durée du transfert ? Et si la taille du fichier double ?</li>
        <li>Avec 1 tronçon puis 12, comparez les erreurs en analogique et en numérique pour un bon rapport signal / bruit.</li>
        <li>À partir de quel rapport signal / bruit le numérique commence-t-il à se tromper ?</li>
        <li>Allongez le câble : comment évoluent le retard et la célérité ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>1 octet = 8 bits ; D = {avecIndices('frac(N|Δt)')} (bit/s).</li>
        <li>Numérique : seuil et régénération ; analogique : le bruit s’accumule.</li>
        <li>v = {avecIndices('frac(d|τ)')} ; dans un câble, v est inférieure à c.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .num-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .num-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .num-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .num-in { animation: num-fondu 0.35s ease-out; } @keyframes num-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Signal numérique et débit binaire</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment transmettre une information en bits, à quelle vitesse, et pourquoi le numérique résiste mieux au bruit ?</div>
      {!enExplore && <div className={`num-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'debit' ? suiviD : suiviR}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['debit', 'Durée ou débit'], ['retard', 'Célérité d’une impulsion']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="num-in" key="scene"><PanneauNum key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauNum cfg={{}} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
