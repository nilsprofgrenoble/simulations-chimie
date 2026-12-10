import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./cvbModele";
import { SceneMonocorde, SpectreCorde, RALENTI } from "./CvbScene";
import { SvgModesCarte, SvgFreqModesCarte, SvgParametresCarte, SvgPinceeCarte, SvgInstrumentCarte } from "./CvbSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim, nbf } from "./exploAnim";

// ====================================================
// SIM 328 — « Corde vibrante : modes propres » (terminale STL, SPCL, Ondes, séquence 5 : produire des ondes sonores).
//  Une idée : une corde fixée à ses deux extrémités ne vibre en onde stationnaire que pour des fréquences particulières (modes propres) ;
//  λ_n = 2L/n, f_n = n·f₁ avec f₁ = v/(2L) ; f₁ dépend de la longueur, de la tension et de la masse linéique ; corde pincée : fondamental + harmoniques (hauteur, timbre).
//  Capacités visées (jamais affichées à l’élève) : interpréter les modes propres avec le modèle des ondes stationnaires ; établir et exploiter la relation entre la longueur
//  d’une corde et la fréquence de ses modes propres ; expliquer le principe des instruments à corde ; caractériser un son (hauteur, timbre) ; influence de L, T, μ.
//  La relation v = √(T/μ) est DONNÉE (hors programme) : jamais demandée, seulement exploitée qualitativement. Modèle : cvbModele.js (réutilise ostModele.js).
// ====================================================
const BLEU = '#0369a1';
const SIM_ID = 328, CLE_GUIDE = 'cvb-guide-v1';
declarerDefis(SIM_ID, [['chevalet', 'Placer le chevalet pour une note donnée'], ['fuseaux', 'Compter les fuseaux puis calculer f₁']]);
const IDS = ['corde', 'fondamental', 'harmoniques', 'lambdan', 'frequences', 'calculf', 'longueur', 'parametres', 'pincee', 'timbre', 'instruments', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => nbf(v, d);
// Configuration de la scène par étape : type (modes ou corde pincée), longueur de départ (cm), contrôles proposés, éléments affichés.
const DEF = {
  corde: { kind: 'modes', L: 60, n: 1 },
  fondamental: { kind: 'modes', L: 70, n: 1, reperes: true },
  harmoniques: { kind: 'modes', L: 60, n: 1, reperes: true, ctl: { n: true }, freq: true },
  lambdan: { kind: 'modes', L: 60, n: 3, reperes: true },
  frequences: { kind: 'modes', L: 60, n: 1, reperes: true, ctl: { n: true }, freq: true },
  calculf: { kind: 'modes', L: 60, n: 3, reperes: true },
  longueur: { kind: 'modes', L: 60, n: 1, ctl: { L: true }, freq: true },
  parametres: { kind: 'modes', L: 60, n: 1, ctl: { T: true, c: true }, freq: true },
  pincee: { kind: 'pincee', L: 60, p: 0.5, ctl: { p: true }, spectre: true },
  timbre: { kind: 'pincee', L: 60, p: 0.5, ctl: { p: true }, spectre: true },
  instruments: { kind: 'pincee', L: 60, p: 0.25, ctl: { L: true }, spectre: true },
  fin: { kind: 'modes', L: 60, n: 2, reperes: true },
};

// ---------- curseur à réglage fin ----------
function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: BLEU }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: BLEU, touchAction: 'pan-y' }}/>
    </div>);
}

// ---------- scène, spectre et commandes ----------
function PanneauMono({ cfg, onEvent, complet = false, vFixe, onVals, spectreSeul = false }) {
  const [kind, setKind] = useState(cfg.kind ?? 'modes'), [L, setL] = useState(cfg.L ?? 60), [T, setT] = useState(cfg.T ?? M.REGLAGES.T), [cid, setCid] = useState(cfg.c ?? 'moyenne');
  const [n, setN] = useState(cfg.n ?? 1), [p, setP] = useState(cfg.p ?? 0.5), [rep, setRep] = useState(true);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ctl = complet ? { n: true, L: true, T: true, c: true, p: true } : (cfg.ctl || {}), kd = complet ? kind : (cfg.kind ?? 'modes');
  const mu = M.CORDES.find(c => c.id === cid).mu, v = vFixe ?? M.celerite(T, mu), Lm = L / 100, f1 = M.f1De(Lm, v), fn = n * f1;
  const aff = complet ? rep : !!cfg.reperes, freq = complet || cfg.freq;
  const maj = patch => { const x = { L, T, cid, n, p, ...patch }; onVals && onVals({ L: x.L, n: x.n }); };
  const chL = x => { setL(x); onEvent && onEvent('L'); maj({ L: x }); }, chT = x => { setT(x); onEvent && onEvent('T'); }, chC = x => { setCid(x); onEvent && onEvent('c'); };
  const chN = x => { setN(x); onEvent && onEvent('n', x); maj({ n: x }); }, chP = x => { setP(x); onEvent && onEvent('p'); };
  const aria = kd === 'modes' ? `Corde de ${nbs(L)} centimètres excitée par un vibreur à ${nbs(fn)} hertz : elle vibre en ${n} ${n > 1 ? 'fuseaux' : 'fuseau'}, les extrémités sont des nœuds.`
    : `Corde de ${nbs(L)} centimètres pincée à ${nbs(p * 100)} % de sa longueur : elle vibre avec son fondamental de ${nbs(f1)} hertz et des harmoniques.`;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {complet && <div style={{ marginBottom: 8 }}><Seg label="" valeur={kind} onChange={setKind} options={[['modes', 'Modes propres (vibreur)'], ['pincee', 'Corde pincée']]}/></div>}
      {!spectreSeul && <SceneMonocorde kind={kd} L={Lm} v={v} n={n} p={p} t={lec.t} etroit={etroit} reperes={aff} aria={aria}/>}
      {kd === 'pincee' && (complet || cfg.spectre) && <div style={{ ...styleBoite, padding: 8, marginTop: 8, maxWidth: 560 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}>Spectre du son émis</div><SpectreCorde p={p} f1={f1} etroit={etroit}/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Image ralentie environ {nbs(RALENTI(f1))} fois : à la vitesse réelle, la corde vibrerait trop vite pour être vue. L’échelle verticale est très agrandie.</div>
      {kd === 'modes' && ctl.n && <div style={{ marginTop: 10 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Mode excité (nombre de fuseaux)</div>
        <div role="group" aria-label="Mode excité" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{[1, 2, 3, 4, 5, 6].map(k => <button key={k} type="button" onClick={() => chN(k)} aria-pressed={n === k} style={{ ...stylePetitBouton(n === k, BLEU), minHeight: 44, minWidth: 44 }}>{k}</button>)}</div></div>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        {ctl.L && <Curseur id="cvb-L" label="Longueur de la corde (chevalet)" min={20} max={80} step={1} val={L} onChange={chL} fmt={x => `${nbs(x)} cm`}/>}
        {ctl.T && <Curseur id="cvb-T" label="Tension de la corde" min={M.REGLAGES.Tmin} max={M.REGLAGES.Tmax} step={5} val={T} onChange={chT} fmt={x => `${nbs(x)} N`}/>}
        {ctl.p && kd === 'pincee' && <Curseur id="cvb-p" label="Point de pincement (depuis le sillet)" min={0.1} max={0.5} step={0.05} val={p} onChange={chP} fmt={x => `${nbs(x * 100)} % de L`}/>}
      </div>
      {ctl.c && <div style={{ marginTop: 10 }}><Seg label="Corde" valeur={cid} onChange={chC} options={M.CORDES.map(c => [c.id, c.nom])}/></div>}
      {complet && kd === 'modes' && <div style={{ marginTop: 10 }}><button type="button" onClick={() => setRep(r => !r)} aria-pressed={rep} style={{ ...stylePetitBouton(rep, BLEU), minHeight: 38 }}>Nœuds et ventres</button></div>}
      {(complet || freq) && <Chips items={kd === 'modes'
        ? [['Fréquence du vibreur', `${nbs(fn)} Hz`, BLEU], ['Longueur d’onde λ', `${nbs(M.lambdaMode(n, Lm), 2)} m`, '#ea580c'], ['Fondamental f₁', `${nbs(f1)} Hz`, '#15803d'], ['Célérité v', `${nbs(v)} m/s`, '#334155']]
        : [['Fondamental f₁', `${nbs(f1)} Hz`, '#15803d'], ['Harmonique 2f₁', `${nbs(2 * f1)} Hz`, BLEU], ['Harmonique 3f₁', `${nbs(3 * f1)} Hz`, BLEU]]}/>}
      {complet && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Corde de masse linéique {nbs(mu, 1)} g/m, tension {nbs(T)} N : célérité v = {nbs(v)} m/s (relation donnée v = √(T/μ), hors programme).</div>}
    </div>);
}

export function SimulationCvb() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviF, noterF] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [modes3, setModes3] = useState({});
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('chevalet');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const ev = (k, val) => { if (k === 'n') setModes3(m => (m[val] ? m : { ...m, [val]: true })); };

  // ---------- étapes du parcours ----------
  const ETAPES = [
    { id: 'corde', titre: 'Une corde fixée à ses deux extrémités',
      texte: <>Une corde est tendue entre un <strong>sillet</strong> fixe (à gauche) et un <strong>chevalet</strong> (à droite). Un vibreur, collé au sillet, la secoue avec une fréquence qu’on peut régler : la corde se met à vibrer en formant des <strong>fuseaux</strong>. L’image est ralentie.</>,
      tache: { type: 'qcm', q: 'Les deux extrémités de la corde sont fixes. Que sont-elles pour l’onde stationnaire ?', options: ['des ventres, car la corde y vibre le plus', 'ni des nœuds ni des ventres, selon la fréquence', 'des nœuds, car la corde n’y bouge pas', 'tantôt des nœuds, tantôt des ventres'], bonne: 2,
        expl: 'Une extrémité fixe ne peut pas vibrer : c’est toujours un nœud, quelle que soit la fréquence.', indice: 'Peut-on faire bouger un point de la corde qui est fixé au sillet ?' } },
    { id: 'fondamental', titre: 'Le mode fondamental : un seul fuseau',
      texte: <>Pour la fréquence la plus basse qui fasse vibrer fortement la corde (le <strong>fondamental</strong>), elle forme un seul fuseau. La corde mesure ici <strong>L = 0,70 m</strong>, de nœud à nœud : un fuseau est une demi-longueur d’onde.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λ₁ de ce mode, en m ?', unite: 'm', vrai: 1.4, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['Un fuseau fait une demi-longueur d’onde : L = frac(λ₁|2).', 'λ₁ = 2 × L = 2 × 0,70 m = 1,40 m.'],
        pieges: [[0.7, 'Vous avez donné la longueur de la corde : un fuseau n’est que la moitié de λ₁.'], [0.35, 'Vous avez divisé L par 2 : c’est le contraire, λ₁ = 2L.']],
        expl: 'λ₁ = 2L = 2 × 0,70 m = 1,40 m.', indice: 'Entre deux nœuds consécutifs il y a une demi-longueur d’onde : L = frac(λ₁|2).' } },
    { id: 'harmoniques', titre: 'Les autres modes',
      texte: <>La corde vibre aussi avec <strong>2, 3, 4… fuseaux</strong> pour d’autres fréquences du vibreur : ce sont les <strong>modes propres</strong> (mode <em>n</em> = <em>n</em> fuseaux). Choisissez le mode avec les boutons et regardez la fréquence du vibreur.</>,
      tache: { type: 'action', ok: Object.keys(modes3).length >= 3, consigne: Object.keys(modes3).length >= 3 ? '✓ Vous avez observé trois modes différents.' : `Excitez trois modes différents (${Object.keys(modes3).length} sur 3) avec les boutons.` } },
    { id: 'lambdan', titre: 'Longueur d’onde d’un mode',
      texte: <>La corde de <strong>0,60 m</strong> vibre maintenant sur le mode à <strong>3 fuseaux</strong>. Trois fuseaux, c’est trois demi-longueurs d’onde.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λ₃ de ce mode, en m ?', unite: 'm', vrai: 0.4, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['Trois fuseaux : L = 3 × frac(λ₃|2), donc λ₃ = frac(2L|3).', 'λ₃ = frac(2 × 0,60 m|3) = 0,40 m.'],
        pieges: [[1.2, 'Vous avez donné 2L, la longueur d’onde du mode fondamental : ici il y a 3 fuseaux, divisez par 3.'], [0.6, 'Vous avez donné la longueur de la corde : λ₃ = frac(2L|3).'], [1.8, 'Vous avez multiplié par 3 : λ₃ = frac(2L|3).']],
        expl: 'λ₃ = frac(2L|3) = frac(2 × 0,60 m|3) = 0,40 m.', indice: 'Mode n : n demi-longueurs d’onde tiennent dans la corde, donc L = n × frac(λ|2).' } },
    { id: 'frequences', titre: 'Les fréquences des modes propres',
      retenirTitre: 'À retenir : modes propres d’une corde', retenir: <><SvgModesCarte/><ul style={ULS}>
        <li>Une corde fixée à ses deux extrémités vibre en <strong>n fuseaux</strong> ; les extrémités sont des <strong>nœuds</strong>.</li>
        <li><strong>λ<sub>n</sub> = <Frac haut={<>2L</>} bas={<>n</>} /></strong>.</li></ul></>,
      texte: <>Passez d’un mode à l’autre et lisez la fréquence du vibreur dans les puces : elle est écrite sous le dessin. Comparez les fréquences des modes 2 et 3 à celle du mode 1.</>,
      tache: { type: 'qcm', q: 'Comment les fréquences des modes propres sont-elles reliées à celle du mode 1 (le fondamental f₁) ?', options: ['elles valent f₁ plus 100 Hz, puis plus 200 Hz, plus 300 Hz…', 'elles sont des multiples entiers de f₁ : 2f₁, 3f₁, 4f₁…', 'elles décroissent : f₁ est la fréquence la plus haute', 'elles sont sans lien simple avec f₁, selon la corde'], bonne: 1,
        expl: 'Le mode n a n fuseaux : sa fréquence est f_n = n × f₁. Ce sont les harmoniques : 2f₁ (rang 2), 3f₁ (rang 3)…', indice: 'Divisez la fréquence du mode 2 par celle du mode 1, puis celle du mode 3 par celle du mode 1.' } },
    { id: 'calculf', titre: 'Calculer la fréquence d’un mode',
      texte: <>Sur une corde, la fréquence du mode fondamental est <strong>f₁ = 220 Hz</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la fréquence f₃ du mode à 3 fuseaux, en Hz ?', unite: 'Hz', vrai: 660, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['f₃ = 3 × f₁.', 'f₃ = 3 × 220 Hz = 660 Hz.'],
        pieges: [[73.3, 'Vous avez divisé par 3 : le mode à 3 fuseaux est plus aigu, f₃ = 3 × f₁.'], [440, 'Vous avez calculé 2 × f₁ : c’est le mode à 2 fuseaux.'], [880, 'Vous avez calculé 4 × f₁ : c’est le mode à 4 fuseaux.']],
        expl: 'f₃ = 3 × f₁ = 3 × 220 Hz = 660 Hz.', indice: 'Le mode n a pour fréquence n × f₁.' } },
    { id: 'longueur', titre: 'Raccourcir la corde',
      retenirTitre: 'À retenir : fréquences des modes propres', retenir: <><SvgFreqModesCarte/><ul style={ULS}>
        <li>Les fréquences des modes propres sont les <strong>multiples entiers</strong> du fondamental : <strong>f<sub>n</sub> = n × f₁</strong>.</li>
        <li><strong>f₁ = <Frac haut={<>v</>} bas={<>2L</>} /></strong> : plus la corde est courte, plus f₁ est élevée.</li></ul></>,
      texte: <>On déplace le chevalet pour changer la longueur de la corde (la tension et la corde restent les mêmes). Le vibreur reste sur le mode fondamental. Observez la fréquence du fondamental dans les puces.</>,
      tache: { type: 'qcm', q: 'On appuie sur la corde en son milieu : sa longueur est divisée par 2. Que devient la fréquence du fondamental ?', options: ['elle est divisée par 2', 'elle est multipliée par 2', 'elle ne change pas', 'elle est multipliée par quatre'], bonne: 1,
        expl: 'f₁ = frac(v|2L) : f₁ est inversement proportionnelle à L. Si L est divisée par 2, f₁ est multipliée par 2 : le son monte d’une octave.', indice: 'Dans f₁ = frac(v|2L), que devient f₁ si le dénominateur est divisé par 2 ?' } },
    { id: 'parametres', titre: 'Tension et masse linéique',
      texte: <>La célérité des ondes sur la corde dépend de sa <strong>tension</strong> T et de sa <strong>masse linéique</strong> μ (masse par mètre de corde) : elle augmente avec T et diminue quand μ augmente. <em>(Relation donnée : v = √(T/μ), non exigible.)</em> Modifiez T et la corde, et regardez f₁ dans les puces.</>,
      tache: { type: 'qcm', q: 'La longueur de la corde est fixée. Que faire pour obtenir un son fondamental plus grave ?', options: ['tendre davantage la corde', 'diminuer la tension de la corde', 'prendre une corde plus fine', 'raccourcir la corde avec le doigt'], bonne: 1,
        expl: 'f₁ = frac(v|2L), avec v plus petite si la tension diminue : relâcher la corde (ou prendre une corde plus grosse) donne un son plus grave. Raccourcir la corde ferait au contraire monter f₁.', indice: 'La tension fait augmenter la célérité v, donc f₁ : dans quel sens faut-il la changer pour baisser f₁ ?' } },
    { id: 'pincee', titre: 'Une corde pincée',
      retenirTitre: 'À retenir : hauteur du son d’une corde', retenir: <><SvgParametresCarte/><ul style={ULS}>
        <li>f₁ augmente quand la corde est <strong>plus courte</strong>, <strong>plus tendue</strong> ou <strong>plus fine</strong>.</li>
        <li>f₁ diminue quand elle est plus longue, plus relâchée ou plus grosse.</li></ul></>,
      texte: <>Dans un instrument, on ne secoue pas la corde avec un vibreur : on la <strong>pince</strong>. Elle vibre alors librement et émet plusieurs fréquences à la fois. Le <strong>spectre</strong> du son (en dessous) montre l’amplitude de chacune. Changez le point de pincement.</>,
      tache: { type: 'qcm', q: 'Quelles fréquences contient le son d’une corde pincée de fondamental f₁ ?', options: ['seulement la fréquence f₁, sans harmoniques', 'f₁ et des harmoniques de fréquences 2f₁, 3f₁…', 'des fréquences quelconques, sans rapport avec f₁', 'seulement des fréquences inférieures à f₁'], bonne: 1,
        expl: 'La corde pincée vibre sur plusieurs modes propres à la fois : le son contient le fondamental f₁ et des harmoniques de fréquences 2f₁, 3f₁… Le spectre est un spectre de raies.', indice: 'Lisez les fréquences écrites sous les barres du spectre.' } },
    { id: 'timbre', titre: 'Hauteur et timbre',
      texte: <>Pincez la corde au milieu, puis près du sillet. La <strong>hauteur</strong> du son est donnée par le fondamental ; le <strong>timbre</strong> dépend de l’importance relative des harmoniques. Comparez les spectres.</>,
      tache: { type: 'qcm', q: 'Quand on change le point de pincement sans toucher à la corde, que se passe-t-il pour le son ?', options: ['la hauteur change et le timbre reste le même', 'la hauteur et le timbre restent inchangés', 'la hauteur et le timbre changent tous les deux', 'la hauteur reste la même et le timbre change'], bonne: 3,
        expl: 'La longueur, la tension et la corde ne changent pas : le fondamental, donc la hauteur, reste le même. Les amplitudes des harmoniques changent : le timbre n’est plus tout à fait le même.', indice: 'Le fondamental f₁ change-t-il quand on change le point de pincement ? Et les barres des harmoniques ?' } },
    { id: 'instruments', titre: 'Instruments à cordes',
      retenirTitre: 'À retenir : son d’une corde pincée', retenir: <><SvgPinceeCarte/><ul style={ULS}>
        <li>Le son contient le <strong>fondamental</strong> (qui donne la <strong>hauteur</strong>) et des <strong>harmoniques</strong>.</li>
        <li>Les amplitudes des harmoniques font le <strong>timbre</strong>.</li></ul></>,
      texte: <>Dans un violon ou une guitare, le musicien appuie son doigt sur la corde : le chevalet est remplacé par le doigt, qui fixe la nouvelle extrémité de la partie qui vibre. Faites varier la longueur et regardez f₁.</>,
      tache: { type: 'qcm', q: 'Un musicien rapproche son doigt du chevalet : la partie vibrante est plus courte. Que devient le son fondamental ?', options: ['plus grave', 'plus aigu', 'inchangé, seul le timbre change', 'plus fort, mais de même hauteur'], bonne: 1,
        expl: 'f₁ = frac(v|2L) : plus L est petite, plus f₁ est grande, donc plus le son est aigu. La caisse de résonance, elle, amplifie le son sans changer sa hauteur.', indice: 'Plus la corde vibrante est courte, plus sa fréquence propre est grande.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : instruments à cordes', retenir: <><SvgInstrumentCarte/><ul style={ULS}>
        <li>Le doigt <strong>raccourcit</strong> la corde : le fondamental monte.</li>
        <li>La caisse <strong>amplifie</strong> le son ; elle ne change pas sa hauteur.</li></ul></>,
      texte: <>Vous savez interpréter les modes propres d’une corde avec les ondes stationnaires, relier la fréquence de ses modes à sa longueur (et qualitativement à sa tension et à sa masse linéique), et expliquer le principe d’un instrument à cordes. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'chevalet') { const d = M.tirageChevalet(); setDefi({ genre: 'chevalet', d, L: 50, verifie: false, corr: false }); }
    else setDefi({ genre: 'fuseaux', d: M.tirageFuseaux(), saisie: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierC = () => { const r = M.diagChevalet(defi.d, defi.L); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterC(r.ok); };
  const verifierF = () => { const r = M.diagF1(defi.d, defi.saisie); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterF(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const voletDefi = defi && (() => {
    if (defi.genre === 'chevalet') {
      const { v, f, Lcm } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : placer le chevalet pour une note donnée</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La célérité des ondes sur cette corde est <strong>v = {nbs(v)} m/s</strong>. On veut que le <strong>mode fondamental</strong> ait la fréquence <strong>f₁ = {nbs(f)} Hz</strong>. Calculez la longueur de corde qu’il faut, puis <strong>placez le chevalet</strong> à cette longueur avec le curseur, et cliquez sur « Vérifier ».</div>
        <PanneauMono key={defi.d.cle} cfg={{ kind: 'modes', L: 50, n: 1, ctl: { L: true } }} vFixe={v} onVals={x => modifie({ L: x.L })}/>
        <IndiceDefi cache={false}>Pour le mode fondamental, la corde est une demi-longueur d’onde : L = frac(λ₁|2), avec λ₁ = frac(v|f₁). Donc L = frac(v|2 × f₁). Convertissez en centimètres.</IndiceDefi>
        {boutons(verifierC, 'chevalet')}
        {retour(defi.ok, `✓ Correct : L = ${nbs(Lcm)} cm donne un fondamental de ${nbs(f)} Hz.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`f₁ = frac(v|2L), donc L = frac(v|2 × f₁) = frac(${nbs(v)} m/s|2 × ${nbs(f)} Hz) = `}<strong>{nbs(v / (2 * f), 3)} m, soit {nbs(Lcm)} cm</strong>. Votre chevalet est à {nbs(defi.L)} cm.</div>}
      </div>);
    }
    const { n, L, f, f1 } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : compter les fuseaux puis calculer f₁</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une corde de {nbs(L * 100)} cm est excitée par un vibreur de fréquence <strong>{nbs(f)} Hz</strong> : elle vibre sur l’un de ses modes propres. <strong>Comptez les fuseaux</strong>, puis calculez la <strong>fréquence fondamentale f₁</strong> de cette corde, en hertz.</div>
      <PanneauMono key={defi.d.cle} cfg={{ kind: 'modes', L: Math.round(L * 100), n }} vFixe={defi.d.v}/>
      <div style={{ marginTop: 8, maxWidth: 260 }}>
        <label htmlFor="cvb-f1" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Fréquence fondamentale f₁ (Hz)</label>
        <input id="cvb-f1" type="text" inputMode="decimal" value={defi.saisie} onChange={e => modifie({ saisie: e.target.value })} placeholder="ex. 250" style={{ font: 'inherit', fontSize: 16, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, width: '100%', boxSizing: 'border-box' }}/>
      </div>
      <IndiceDefi cache={false}>Le mode n a n fuseaux (un fuseau est la partie de corde entre deux nœuds consécutifs) et sa fréquence vaut n × f₁. Donc f₁ = frac(f|n).</IndiceDefi>
      {boutons(verifierF, 'fuseaux')}
      {retour(defi.ok, `✓ Correct : ${n} fuseaux, donc f₁ = frac(${nbs(f)}|${n}) = ${nbs(f1)} Hz.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>La corde vibre en {n} fuseaux : c’est le mode {n}. {`Sa fréquence est f = ${n} × f₁, donc f₁ = frac(${nbs(f)} Hz|${n}) = `}<strong>{nbs(f1)} Hz</strong>.</div>}
    </div>);
  })();

  // ---------- hypothèses, pistes, rappels ----------
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle</strong> : corde idéale, parfaitement souple, onde transversale de petite amplitude, de célérité constante v (indépendante de la fréquence). Les deux extrémités (sillet et chevalet) sont des points fixes, donc des nœuds.</li>
      <li><strong>Célérité</strong> : la simulation utilise la relation v = √(T/μ), <em>donnée</em> ici pour faire varier la tension et la corde ; elle n’est pas exigible. Seul le sens des variations est utilisé dans le parcours.</li>
      <li><strong>Excitation</strong> : le vibreur impose la fréquence ; on se place à la résonance sur un mode propre (régime permanent). Les frottements, très faibles, ne modifient pas les fréquences des modes.</li>
      <li><strong>Corde pincée</strong> : la corde est lâchée sans vitesse initiale depuis une forme triangulaire ; elle vibre ensuite sur ses modes propres, sans amortissement dans la simulation (un vrai son décroît).</li>
      <li><strong>Images</strong> : les fréquences réelles (centaines de hertz) sont ralenties pour qu’on voie le mouvement ; l’échelle verticale est très agrandie. Une vraie corde de guitare est aussi un peu raide, ce qui décale très légèrement les harmoniques : ce modèle ne le prend pas en compte.</li>
      <li><strong>Valeurs</strong> : longueurs de 20 à 80 cm, tensions de 40 à 160 N et masses linéiques de 0,5 à 4 g/m, choisies pour la lisibilité (ordre de grandeur d’une corde d’instrument), pas un appareil précis.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Passez du mode 1 au mode 6 : comptez les fuseaux et comparez la fréquence du vibreur à f₁.</li>
        <li>Raccourcissez la corde avec le chevalet : que devient f₁ ? Comparez f₁ × L pour deux longueurs.</li>
        <li>Augmentez la tension, puis prenez une corde plus grosse : dans quel sens varie f₁ ?</li>
        <li>Passez en « Corde pincée » : comparez les spectres obtenus en pinçant à 50 % puis à 10 % de la longueur.</li>
        <li>Pour quelle position de pincement un harmonique disparaît-il presque ? Lequel ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Corde fixée à ses deux extrémités : les extrémités sont des nœuds ; le mode n a n fuseaux et λ<sub>n</sub> = <Frac haut={<>2L</>} bas={<>n</>} />.</li>
        <li>Fréquences des modes propres : f<sub>n</sub> = n × f₁, avec f₁ = <Frac haut={<>v</>} bas={<>2L</>} />.</li>
        <li>Le fondamental monte quand la corde est plus courte, plus tendue ou plus fine.</li>
        <li>Une corde pincée émet le fondamental (hauteur) et des harmoniques (timbre).</li>
        <li>Dans un instrument à cordes, le doigt raccourcit la corde ; la caisse amplifie le son.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cvb-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cvb-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .cvb-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .cvb-in { animation: cvb-fondu 0.35s ease-out; } @keyframes cvb-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Corde vibrante : modes propres</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une corde tendue entre deux points fixes ne vibre fortement que pour des fréquences bien précises. Quelles sont-elles, et que choisit le musicien pour changer la note ?</div>
      {!enExplore && <div className={`cvb-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'chevalet' ? suiviC : suiviF}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['chevalet', 'Placer le chevalet'], ['fuseaux', 'Compter les fuseaux']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="cvb-in" key="scene"><PanneauMono key={idE} cfg={cfg} onEvent={ev}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauMono cfg={{ kind: 'modes', L: 60, n: 2 }} complet onEvent={ev}/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
