import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./tuyModele";
import { SceneTuyau, SpectreTuyau } from "./TuyScene";
import { RALENTI } from "./CvbScene";
import { SvgExtremitesCarte, SvgOuvertCarte, SvgFermeCarte, SvgSpectresCarte, SvgInstrumentsAirCarte } from "./TuySchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim, nbf } from "./exploAnim";

// ====================================================
// SIM 329 — « Colonne d’air : tuyau ouvert, tuyau fermé » (terminale STL, SPCL, Ondes, séquence 5 : produire des ondes sonores).
//  Une idée : l’air d’un tuyau résonne en onde stationnaire pour des fréquences particulières. Extrémité fermée = nœud, extrémité ouverte = ventre (mouvement de l’air).
//  Tuyau ouvert : λ = 2L/h, f_h = h·f₁ (h = 1, 2, 3…), f₁ = v/(2L). Tuyau fermé à un bout : λ = 4L/h, f_h = h·f₁ (h impair), f₁ = v/(4L). Timbre : harmoniques présents.
//  Capacités visées (jamais affichées à l’élève) : interpréter les modes propres avec le modèle des ondes stationnaires ; établir et exploiter la relation entre la longueur d’un tuyau
//  et la fréquence de ses modes propres ; expliquer le principe des instruments à vent ; caractériser un son (hauteur, timbre). Modèle : tuyModele.js.
// ====================================================
const BLEU = '#0369a1';
const SIM_ID = 329, CLE_GUIDE = 'tuy-guide-v1';
declarerDefis(SIM_ID, [['longueur', 'Régler la longueur du tuyau pour une note donnée'], ['ventres', 'Compter les ventres puis calculer f₁']]);
const IDS = ['tuyau', 'ouvert1', 'ouvertfreq', 'ouvertcalc', 'ferme1', 'fermemodes', 'fermeimpairs', 'fermecalc', 'compare', 'longueur', 'timbre', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => nbf(v, d);
// Configuration de la scène par étape : type de tuyau, longueur de départ (cm), rang du mode, contrôles proposés, éléments affichés.
const DEF = {
  tuyau: { type: 'ouvert', L: 50, h: 1 },
  ouvert1: { type: 'ouvert', L: 50, h: 1, reperes: true },
  ouvertfreq: { type: 'ouvert', L: 50, h: 1, reperes: true, ctl: { h: true }, freq: true },
  ouvertcalc: { type: 'ouvert', L: 85, h: 1 },
  ferme1: { type: 'ferme', L: 50, h: 1, reperes: true },
  fermemodes: { type: 'ferme', L: 50, h: 1, reperes: true, ctl: { h: true }, freq: true },
  fermeimpairs: { type: 'ferme', L: 50, h: 3, reperes: true },
  fermecalc: { type: 'ferme', L: 100, h: 1 },
  compare: { type: 'ouvert', L: 50, h: 1, ctl: { type: true }, freq: true },
  longueur: { type: 'ferme', L: 60, h: 1, ctl: { L: true } },
  timbre: { type: 'ouvert', L: 100, h: 1, ctl: { type: true }, spectre: true, memeF1: true, freq: true },
  fin: { type: 'ferme', L: 50, h: 3, reperes: true },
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
function PanneauTuyau({ cfg, onEvent, complet = false, onVals }) {
  const [type, setType] = useState(cfg.type ?? 'ouvert'), [L, setL] = useState(cfg.L ?? 50), [h, setH] = useState(cfg.h ?? 1);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ctl = complet ? { h: true, L: true, type: true } : (cfg.ctl || {}), ty = complet || ctl.type ? type : (cfg.type ?? 'ouvert');
  const Lm = L / 100, f1 = M.f1De(ty, Lm), fh = h * f1, aff = complet ? true : !!cfg.reperes, freq = complet || cfg.freq, rangs = M.rangsPossibles(ty);
  const chL = x => { setL(x); onEvent && onEvent('L'); onVals && onVals({ L: x }); };
  const chH = x => { setH(x); onEvent && onEvent('h', x); };
  const chType = x => { setType(x); const nh = x === 'ferme' && h % 2 === 0 ? h - 1 : h; setH(nh); if (cfg.memeF1) setL(x === 'ouvert' ? 100 : 50); onEvent && onEvent('type'); };
  const aria = `Tuyau ${ty === 'ouvert' ? 'ouvert aux deux extrémités' : 'fermé à gauche et ouvert à droite'}, de ${nbs(L)} centimètres, excité par un haut-parleur sur le mode de rang ${h}. ${ty === 'ouvert' ? 'Les deux extrémités sont des ventres.' : 'L’extrémité fermée est un nœud et l’extrémité ouverte est un ventre.'}`;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {(complet || ctl.type) && <div style={{ marginBottom: 8 }}><Seg label="" valeur={type} onChange={chType} options={[['ouvert', 'Tuyau ouvert'], ['ferme', 'Tuyau fermé à une extrémité']]}/></div>}
      <SceneTuyau type={ty} L={Lm} h={h} t={lec.t} etroit={etroit} reperes={aff} aria={aria}/>
      {(complet || cfg.spectre) && <div style={{ ...styleBoite, padding: 8, marginTop: 8, maxWidth: 560 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}>Spectre du son émis (amplitudes données à titre d’exemple)</div><SpectreTuyau type={ty} f1={f1} etroit={etroit}/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Image ralentie environ {nbs(RALENTI(f1))} fois ; les mouvements de l’air sont très agrandis. Les points orange permettent de suivre quelques particules.</div>
      {ctl.h && <div style={{ marginTop: 10 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Rang h du mode excité</div>
        <div role="group" aria-label="Rang du mode excité" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{rangs.map(k => <button key={k} type="button" onClick={() => chH(k)} aria-pressed={h === k} style={{ ...stylePetitBouton(h === k, BLEU), minHeight: 44, minWidth: 44 }}>{k}</button>)}</div></div>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        {ctl.L && !cfg.memeF1 && <Curseur id="tuy-L" label="Longueur du tuyau" min={20} max={100} step={1} val={L} onChange={chL} fmt={x => `${nbs(x)} cm`}/>}
      </div>
      {(complet || freq) && <Chips items={[['Fréquence du haut-parleur', `${nbs(fh)} Hz`, BLEU], ['Longueur d’onde λ', `${nbs(M.lambdaMode(ty, h, Lm), 2)} m`, '#ea580c'], ['Fondamental f₁', `${nbs(f1)} Hz`, '#15803d'], ['Célérité du son v', `${M.V_SON} m/s`, '#334155']]}/>}
    </div>);
}

export function SimulationTuy() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviL, noterL] = useCompteurDefi(), [suiviV, noterV] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [rangs, setRangs] = useState({});
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('longueur');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const ev = (k, val) => { if (k === 'h') setRangs(m => (m[val] ? m : { ...m, [val]: true })); };

  // ---------- étapes du parcours ----------
  const ETAPES = [
    { id: 'tuyau', titre: 'L’air d’un tuyau qui résonne',
      texte: <>Un haut-parleur (à droite) envoie un son dans un tuyau de <strong>0,50 m</strong>, ouvert aux deux bouts. Pour certaines fréquences, l’air du tuyau se met à résonner : une <strong>onde stationnaire</strong> s’établit. Les points sont des particules d’air qui avancent et reculent ; la courbe en pointillés donne l’amplitude de leur mouvement. L’image est ralentie.</>,
      tache: { type: 'qcm', q: 'À une extrémité ouverte du tuyau, que font les particules d’air ?', options: ['elles ne bougent jamais : c’est un nœud', 'elles sont immobiles à certains instants seulement', 'elles oscillent au maximum : c’est un ventre', 'elles oscillent avec une amplitude toujours nulle'], bonne: 2,
        expl: 'À l’extrémité ouverte, l’air n’est pas retenu : il bouge avec l’amplitude maximale. C’est un ventre de l’onde stationnaire. À une extrémité fermée, au contraire, l’air ne peut pas avancer : c’est un nœud.', indice: 'Regardez l’amplitude (courbe en pointillés) au bord ouvert du tuyau : est-elle nulle ou maximale ?' } },
    { id: 'ouvert1', titre: 'Le mode fondamental du tuyau ouvert',
      retenirTitre: 'À retenir : extrémités d’un tuyau', retenir: <><SvgExtremitesCarte/><ul style={ULS}>
        <li>Une extrémité <strong>fermée</strong> est un <strong>nœud</strong> (l’air n’y bouge pas).</li>
        <li>Une extrémité <strong>ouverte</strong> est un <strong>ventre</strong>.</li></ul></>,
      texte: <>Pour le mode le plus grave (le <strong>fondamental</strong>), le tuyau de <strong>L = 0,50 m</strong> présente un ventre à chaque extrémité et un nœud au milieu. De ventre à ventre consécutifs, il y a une <strong>demi-longueur d’onde</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λ₁ de ce mode, en m ?', unite: 'm', vrai: 1, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['De ventre à ventre, il y a une demi-longueur d’onde : L = frac(λ₁|2).', 'λ₁ = 2 × L = 2 × 0,50 m = 1,00 m.'],
        pieges: [[0.5, 'Vous avez donné la longueur du tuyau : L n’est que la moitié de λ₁.'], [0.25, 'Vous avez divisé L par 2 : c’est le contraire, λ₁ = 2L.'], [2, 'Vous avez multiplié par 4 : λ₁ = 2L, pas 4L.']],
        expl: 'λ₁ = 2L = 2 × 0,50 m = 1,00 m.', indice: 'De ventre à ventre consécutifs : une demi-longueur d’onde, donc L = frac(λ₁|2).' } },
    { id: 'ouvertfreq', titre: 'Les fréquences du tuyau ouvert',
      texte: <>Excitez le tuyau sur les modes de <strong>rang h</strong> = 2, 3, 4… avec les boutons (rang h : nombre de fuseaux) et lisez la fréquence du haut-parleur dans les puces. Comparez-les à celle du mode de rang 1.</>,
      tache: { type: 'qcm', q: 'Comment les fréquences des modes propres d’un tuyau ouvert sont-elles reliées à f₁ ?', options: ['elles valent f₁ augmentée d’un écart fixe', 'seulement les multiples impairs : 3f₁, 5f₁…', 'tous les multiples entiers : 2f₁, 3f₁, 4f₁…', 'elles n’ont aucun lien simple avec f₁'], bonne: 2,
        expl: 'Le mode de rang h a h fuseaux : λ = frac(2L|h), donc f = frac(v|λ) = h × f₁. Tous les harmoniques existent : 2f₁, 3f₁, 4f₁…', indice: 'Divisez la fréquence du mode de rang 2, puis celle du rang 3, par celle du rang 1.' } },
    { id: 'ouvertcalc', titre: 'Calculer le fondamental',
      texte: <>Un tuyau ouvert aux deux bouts mesure <strong>L = 0,85 m</strong>. La célérité du son dans l’air est <strong>v = 340 m/s</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la fréquence f₁ du mode fondamental, en Hz ?', unite: 'Hz', vrai: 200, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['λ₁ = 2L et f₁ = frac(v|λ₁), donc f₁ = frac(v|2L).', 'f₁ = frac(340 m/s|2 × 0,85 m) = 200 Hz.'],
        pieges: [[400, 'Vous avez oublié le facteur 2 : λ₁ = 2L, donc f₁ = frac(v|2L).'], [100, 'Vous avez utilisé 4L, valable pour un tuyau fermé à une extrémité : ici le tuyau est ouvert aux deux bouts.'], [289, 'Vous avez multiplié v par L : f₁ = frac(v|2L).']],
        expl: 'f₁ = frac(v|2L) = frac(340 m/s|2 × 0,85 m) = 200 Hz.', indice: 'Longueur d’onde du fondamental : λ₁ = 2L ; puis f₁ = frac(v|λ₁).' } },
    { id: 'ferme1', titre: 'On ferme une extrémité',
      retenirTitre: 'À retenir : tuyau ouvert aux deux bouts', retenir: <><SvgOuvertCarte/><ul style={ULS}>
        <li>Un ventre à chaque extrémité : le mode de rang <strong>h</strong> a <strong>h fuseaux</strong>, <strong>λ = <Frac haut={<>2L</>} bas={<>h</>} /></strong>.</li>
        <li>Tous les harmoniques : <strong>f<sub>h</sub> = h × f₁</strong>, avec <strong>f₁ = <Frac haut={<>v</>} bas={<>2L</>} /></strong>.</li></ul></>,
      texte: <>On bouche maintenant l’extrémité de gauche : le tuyau est <strong>fermé à une extrémité</strong> et ouvert à l’autre (<strong>L = 0,50 m</strong>). Pour le fondamental, il y a un nœud côté fermé et un ventre côté ouvert : de nœud à ventre consécutifs, il y a un <strong>quart de longueur d’onde</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λ₁ du mode fondamental de ce tuyau fermé, en m ?', unite: 'm', vrai: 2, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['De nœud à ventre : L = frac(λ₁|4).', 'λ₁ = 4 × L = 4 × 0,50 m = 2,00 m.'],
        pieges: [[1, 'Vous avez utilisé 2L, valable pour un tuyau ouvert aux deux bouts : ici de nœud à ventre, on a un quart de λ₁.'], [0.5, 'Vous avez donné la longueur du tuyau : L n’est que le quart de λ₁.'], [0.125, 'Vous avez divisé L par 4 : c’est le contraire, λ₁ = 4L.']],
        expl: 'λ₁ = 4L = 4 × 0,50 m = 2,00 m.', indice: 'De nœud à ventre consécutifs : un quart de longueur d’onde, donc L = frac(λ₁|4).' } },
    { id: 'fermemodes', titre: 'Les autres modes du tuyau fermé',
      texte: <>Essayez les boutons de rang <strong>h</strong> proposés pour ce tuyau et observez, sur le dessin, le nœud à gauche et le ventre à droite. Excitez <strong>trois modes</strong> différents et lisez les fréquences du haut-parleur.</>,
      tache: { type: 'action', ok: Object.keys(rangs).length >= 3, consigne: Object.keys(rangs).length >= 3 ? '✓ Vous avez observé trois modes différents.' : `Excitez trois modes différents (${Object.keys(rangs).length} sur 3) avec les boutons.` } },
    { id: 'fermeimpairs', titre: 'Quels modes existent ?',
      texte: <>Le tuyau est fermé à une extrémité : il faut un <strong>nœud</strong> à gauche et un <strong>ventre</strong> à droite. De nœud à ventre, la longueur contient un <strong>nombre impair</strong> de quarts de longueur d’onde. Le dessin montre le mode de rang 3.</>,
      tache: { type: 'qcm', q: 'Quelles fréquences un tuyau fermé à une extrémité peut-il émettre ?', options: ['tous les multiples entiers de f₁', 'seulement les multiples pairs : 2f₁, 4f₁…', 'seulement f₁, sans autre mode', 'f₁ et ses multiples impairs : 3f₁, 5f₁…'], bonne: 3,
        expl: 'L = h × frac(λ|4) avec h impair : f = h × f₁ avec h = 1, 3, 5… Les harmoniques de rang pair (2f₁, 4f₁…) n’existent pas.', indice: 'Les boutons proposés pour ce tuyau ne comportent pas tous les rangs : lesquels sont proposés ?' } },
    { id: 'fermecalc', titre: 'Calculer la fréquence d’un mode',
      texte: <>Un tuyau fermé à une extrémité a un fondamental de fréquence <strong>f₁ = 85 Hz</strong> (L = 1,00 m).</>,
      tache: { type: 'num', q: 'Quelle est la fréquence du mode de rang 3, en Hz ?', unite: 'Hz', vrai: 255, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Pour un tuyau fermé : f_h = h × f₁, avec h impair.', 'f₃ = 3 × 85 Hz = 255 Hz.'],
        pieges: [[170, 'Vous avez calculé 2 × f₁ : ce mode n’existe pas dans un tuyau fermé ; le mode suivant est celui de rang 3.'], [28.3, 'Vous avez divisé par 3 : le mode de rang 3 est plus aigu, f₃ = 3 × f₁.'], [340, 'Vous avez calculé 4 × f₁ : le rang de ce mode est 3, pas 4.']],
        expl: 'f₃ = 3 × f₁ = 3 × 85 Hz = 255 Hz.', indice: 'Le mode de rang h a pour fréquence h × f₁.' } },
    { id: 'compare', titre: 'Ouvert ou fermé ?',
      retenirTitre: 'À retenir : tuyau fermé à une extrémité', retenir: <><SvgFermeCarte/><ul style={ULS}>
        <li>Nœud côté fermé, ventre côté ouvert : <strong>λ = <Frac haut={<>4L</>} bas={<>h</>} /></strong>, avec <strong>h impair</strong>.</li>
        <li><strong>f<sub>h</sub> = h × f₁</strong> avec <strong>f₁ = <Frac haut={<>v</>} bas={<>4L</>} /></strong> : seuls les rangs impairs existent.</li></ul></>,
      texte: <>Comparez deux tuyaux de <strong>même longueur</strong> (0,50 m) : changez le type avec les boutons et regardez le fondamental dans les puces.</>,
      tache: { type: 'qcm', q: 'À longueur égale, comment est le fondamental du tuyau fermé par rapport à celui du tuyau ouvert ?', options: ['deux fois plus haut (octave supérieure)', 'le même, car la longueur est égale', 'deux fois plus bas (octave inférieure)', 'quatre fois plus bas (deux octaves)'], bonne: 2,
        expl: 'f₁ = frac(v|4L) pour le tuyau fermé, f₁ = frac(v|2L) pour le tuyau ouvert : la fréquence est divisée par 2, le son est une octave plus grave.', indice: 'Comparez les fréquences f₁ affichées pour les deux types de tuyaux.' } },
    { id: 'longueur', titre: 'Fabriquer un tuyau pour une note',
      texte: <>On veut fabriquer un tuyau <strong>fermé à une extrémité</strong> dont le fondamental est <strong>f₁ = 340 Hz</strong>. La célérité du son est <strong>v = 340 m/s</strong>.</>,
      tache: { type: 'num', q: 'Quelle doit être la longueur L du tuyau, en cm ?', unite: 'cm', vrai: 25, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['f₁ = frac(v|4L), donc L = frac(v|4 × f₁).', 'L = frac(340 m/s|4 × 340 Hz) = 0,25 m = 25 cm.'],
        pieges: [[50, 'Vous avez utilisé la formule du tuyau ouvert : ici le tuyau est fermé à une extrémité, L = frac(v|4 × f₁).'], [0.25, 'Vous avez laissé le résultat en mètres : il est demandé en centimètres.'], [100, 'Vous avez pris L = frac(v|f₁) : il faut un facteur 4 au dénominateur.']],
        expl: 'L = frac(v|4 × f₁) = frac(340 m/s|4 × 340 Hz) = 0,25 m = 25 cm.', indice: 'Pour un tuyau fermé : f₁ = frac(v|4L). Isolez L, puis convertissez en centimètres.' } },
    { id: 'timbre', titre: 'Hauteur et timbre',
      retenirTitre: 'À retenir : instruments à vent', retenir: <><SvgInstrumentsAirCarte/><ul style={ULS}>
        <li>Plus le tuyau est <strong>long</strong>, plus le fondamental est <strong>grave</strong> ; boucher ou ouvrir des trous change la longueur qui résonne.</li>
        <li>À longueur égale, un tuyau fermé à une extrémité sonne une <strong>octave plus bas</strong>.</li></ul></>,
      texte: <>Un tuyau ouvert de <strong>1,00 m</strong> et un tuyau fermé de <strong>0,50 m</strong> ont le même fondamental. Changez le type de tuyau : la longueur s’adapte et le fondamental reste le même. Comparez les <strong>spectres</strong> des deux sons.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des sons émis par ces deux tuyaux ?', options: ['même hauteur, timbres différents', 'hauteurs différentes, même timbre', 'hauteurs et timbres différents', 'même hauteur, même timbre'], bonne: 0,
        expl: 'Même fondamental : même hauteur. Le spectre du tuyau fermé n’a que des harmoniques impairs, celui du tuyau ouvert les a tous : les timbres diffèrent.', indice: 'Comparez la position du premier pic (fondamental) puis la liste des harmoniques présents.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : le timbre d’un tuyau', retenir: <><SvgSpectresCarte/><ul style={ULS}>
        <li>Tuyau <strong>ouvert</strong> : tous les harmoniques sont présents.</li>
        <li>Tuyau <strong>fermé</strong> à une extrémité : seulement les harmoniques de rang <strong>impair</strong> ; le timbre change.</li></ul></>,
      texte: <>Vous savez interpréter les modes propres d’une colonne d’air (nœud côté fermé, ventre côté ouvert), relier la longueur d’un tuyau aux fréquences de ses modes, et expliquer le principe d’un instrument à vent. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'longueur') setDefi({ genre: 'longueur', d: M.tirageLongueur(), L: 50, verifie: false, corr: false });
    else setDefi({ genre: 'ventres', d: M.tirageVentres(), saisie: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierL = () => { const r = M.diagLongueur(defi.d, defi.L); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterL(r.ok); };
  const verifierV = () => { const r = M.diagF1(defi.d, defi.saisie); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterV(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const nomType = ty => (ty === 'ouvert' ? 'ouvert aux deux bouts' : 'fermé à une extrémité');
  const voletDefi = defi && (() => {
    if (defi.genre === 'longueur') {
      const { type, f, Lcm } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler la longueur du tuyau pour une note donnée</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La célérité du son dans l’air est <strong>v = {M.V_SON} m/s</strong>. On veut qu’un tuyau <strong>{nomType(type)}</strong> ait un <strong>mode fondamental</strong> de fréquence <strong>f₁ = {nbs(f)} Hz</strong>. Calculez la longueur qu’il faut, puis <strong>réglez-la</strong> avec le curseur et cliquez sur « Vérifier ».</div>
        <PanneauTuyau key={defi.d.cle} cfg={{ type, L: 50, h: 1, ctl: { L: true } }} onVals={x => modifie({ L: x.L })}/>
        <IndiceDefi cache={false}>{type === 'ouvert' ? 'Pour un tuyau ouvert aux deux bouts, le fondamental a pour longueur d’onde λ₁ = 2L et f₁ = frac(v|λ₁), donc L = frac(v|2 × f₁).' : 'Pour un tuyau fermé à une extrémité, le fondamental a pour longueur d’onde λ₁ = 4L et f₁ = frac(v|λ₁), donc L = frac(v|4 × f₁).'} Convertissez en centimètres.</IndiceDefi>
        {boutons(verifierL, 'longueur')}
        {retour(defi.ok, `✓ Correct : L = ${nbs(Lcm)} cm donne un fondamental de ${nbs(f)} Hz.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`${type === 'ouvert' ? 'f₁ = frac(v|2L), donc L = frac(v|2 × f₁) = frac(' + nbs(M.V_SON) + ' m/s|2 × ' + nbs(f) + ' Hz) = ' : 'f₁ = frac(v|4L), donc L = frac(v|4 × f₁) = frac(' + nbs(M.V_SON) + ' m/s|4 × ' + nbs(f) + ' Hz) = '}`}<strong>{nbs(Lcm / 100, 3)} m, soit {nbs(Lcm)} cm</strong>. Votre réglage est {nbs(defi.L)} cm.</div>}
      </div>);
    }
    const { type, L, h, f, f1, nv } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : compter les ventres puis calculer f₁</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un tuyau <strong>{nomType(type)}</strong>, de {nbs(L * 100, 1)} cm, est excité par un haut-parleur de fréquence <strong>{nbs(f)} Hz</strong> : l’air résonne sur l’un des modes propres du tuyau. <strong>Comptez les ventres</strong> (extrémités comprises), déduisez le <strong>rang h</strong> du mode, puis calculez la <strong>fréquence fondamentale f₁</strong> du tuyau, en hertz.</div>
      <PanneauTuyau key={defi.d.cle} cfg={{ type, L: Math.round(L * 1000) / 10, h }}/>
      <div style={{ marginTop: 8, maxWidth: 260 }}>
        <label htmlFor="tuy-f1" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Fréquence fondamentale f₁ (Hz)</label>
        <input id="tuy-f1" type="text" inputMode="decimal" value={defi.saisie} onChange={e => modifie({ saisie: e.target.value })} placeholder="ex. 200" style={{ font: 'inherit', fontSize: 16, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, width: '100%', boxSizing: 'border-box' }}/>
      </div>
      <IndiceDefi cache={false}>{type === 'ouvert' ? 'Tuyau ouvert : le mode de rang h a h fuseaux, donc h + 1 ventres (un à chaque extrémité). Sa fréquence vaut h × f₁, donc f₁ = frac(f|h).' : 'Tuyau fermé : le mode de rang h (impair) a un ventre côté ouvert et (h + 1)/2 ventres en tout. Sa fréquence vaut h × f₁, donc f₁ = frac(f|h).'}</IndiceDefi>
      {boutons(verifierV, 'ventres')}
      {retour(defi.ok, `✓ Correct : ${nv} ventres, donc h = ${h} et f₁ = frac(${nbs(f)}|${h}) = ${nbs(f1)} Hz.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`Il y a ${nv} ventres : le mode a pour rang h = ${h}. Sa fréquence est f = ${h} × f₁, donc f₁ = frac(${nbs(f)} Hz|${h}) = `}<strong>{nbs(f1)} Hz</strong>.</div>}
    </div>);
  })();

  // ---------- hypothèses, pistes, rappels ----------
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle</strong> : tuyau rectiligne et étroit, parois rigides, air sans pertes, célérité du son v = 340 m/s (air vers 15 à 20 °C), la même pour toutes les fréquences.</li>
      <li><strong>Ce qu’on représente</strong> : le <em>mouvement</em> (déplacement) des particules d’air. Nœud de mouvement à l’extrémité fermée, ventre à l’extrémité ouverte. Les variations de pression sont en opposition (ventre de pression là où il y a un nœud de mouvement) : elles ne sont pas utilisées ici.</li>
      <li><strong>Extrémité ouverte</strong> : on place le ventre exactement à l’ouverture. Dans un vrai tuyau, il se trouve un peu au-delà (correction d’extrémité, proportionnelle au diamètre) : cet effet est négligé pour un tuyau étroit.</li>
      <li><strong>Excitation</strong> : le haut-parleur impose la fréquence ; on se place à la résonance, sur un mode propre (régime permanent).</li>
      <li><strong>Spectres</strong> : les amplitudes des harmoniques (proportionnelles à 1/h) sont données à titre d’exemple ; les instruments réels ont des amplitudes différentes. Ce qui est sûr : les rangs présents (tous pour l’ouvert, impairs pour le fermé).</li>
      <li><strong>Instruments</strong> : un orgue à tuyaux ouverts ou fermés suit ce modèle ; une clarinette (tuyau cylindrique fermé côté bec) en est une approximation ; la forme réelle des instruments modifie un peu les fréquences.</li>
      <li><strong>Images</strong> : les fréquences réelles (centaines de hertz) sont ralenties ; les mouvements de l’air, de l’ordre du micromètre, sont énormément agrandis. Longueurs de tuyau : 20 à 100 cm.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Pour un tuyau ouvert, excitez les rangs 1 à 6 : comptez les ventres et comparez la fréquence à f₁.</li>
        <li>Passez au tuyau fermé : quels rangs sont proposés ? Que se passe-t-il à chaque extrémité ?</li>
        <li>Pour une même longueur, comparez le fondamental du tuyau ouvert et celui du tuyau fermé.</li>
        <li>Raccourcissez le tuyau : dans quel sens varie f₁ ? Comparez f₁ × L pour deux longueurs.</li>
        <li>Comparez les spectres des deux types de tuyaux : quels harmoniques manquent dans le tuyau fermé ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Extrémité fermée : nœud ; extrémité ouverte : ventre.</li>
        <li>Tuyau ouvert aux deux bouts : λ<sub>h</sub> = <Frac haut={<>2L</>} bas={<>h</>} />, f<sub>h</sub> = h × f₁ pour tout h entier, f₁ = <Frac haut={<>v</>} bas={<>2L</>} />.</li>
        <li>Tuyau fermé à une extrémité : λ<sub>h</sub> = <Frac haut={<>4L</>} bas={<>h</>} />, f<sub>h</sub> = h × f₁ pour h impair seulement, f₁ = <Frac haut={<>v</>} bas={<>4L</>} />.</li>
        <li>Plus le tuyau est long, plus le son est grave ; à longueur égale, le tuyau fermé sonne une octave plus bas.</li>
        <li>Les harmoniques présents font le timbre : tous pour l’ouvert, impairs pour le fermé.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .tuy-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .tuy-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .tuy-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .tuy-in { animation: tuy-fondu 0.35s ease-out; } @keyframes tuy-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Colonne d’air : tuyau ouvert, tuyau fermé</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>L’air d’un tuyau ne résonne que pour des fréquences bien précises. Lesquelles, et en quoi un tuyau fermé à une extrémité diffère-t-il d’un tuyau ouvert ?</div>
      {!enExplore && <div className={`tuy-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'longueur' ? suiviL : suiviV}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['longueur', 'Régler la longueur'], ['ventres', 'Compter les ventres']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="tuy-in" key="scene"><PanneauTuyau key={idE} cfg={cfg} onEvent={ev}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauTuyau cfg={{ type: 'ferme', L: 50, h: 3 }} complet onEvent={ev}/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
