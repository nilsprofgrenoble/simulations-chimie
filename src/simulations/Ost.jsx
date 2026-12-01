import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useEffect, useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./ostModele";
import { SceneCorde, CourbeCorde, JaugeCorde } from "./OstScene";
import { SvgProgStatCarte, SvgSuperpCarte, SvgNoeudVentreCarte, SvgDistanceCarte, SvgFrequencesCarte, SvgMilieuLimiteCarte } from "./OstSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim, nbf } from "./exploAnim";

// ====================================================
// SIM 327 — « Onde stationnaire : superposition d’une onde qui va et d’une onde qui revient » (terminale STL, SPCL, Ondes, séquence 5 : produire des ondes sonores).
//  Une idée : sur une corde attachée à un mur, l’onde incidente et l’onde réfléchie se superposent ; pour certaines fréquences seulement, la corde vibre fortement
//  en formant une onde stationnaire (nœuds, ventres, distance entre deux nœuds = λ/2). Une onde stationnaire a besoin d’un milieu limité.
//  Capacités visées (jamais affichées à l’élève) : distinguer une onde stationnaire d’une onde progressive ; l’interpréter comme la superposition de deux ondes progressives ;
//  établir la relation entre la longueur d’onde et la distance entre deux nœuds ou deux ventres ; interpréter les modes propres avec le modèle des ondes stationnaires (début).
//  Hors périmètre (sim 328) : relation f_n = n f₁ en fonction de la longueur de la corde, tension et masse linéique, timbre. Modèle : ostModele.js.
// ====================================================
const BLEU = '#0369a1';
const SIM_ID = 327, CLE_GUIDE = 'ost-guide-v1';
declarerDefis(SIM_ID, [['ventres', 'Obtenir le bon nombre de ventres'], ['lambda', 'Mesurer puis calculer la longueur d’onde']]);
const IDS = ['prog', 'mur', 'superposition', 'noeuds', 'distance', 'calcul', 'frequences', 'multiples', 'extremites', 'limite', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 2) => nbf(v, d);
// Configuration de la scène par étape : mode (absorbeur ou mur), fréquence de départ, éléments introduits (ils restent visibles ensuite).
const DEF = {
  prog: { mode: 'prog', f0: 7.5 }, mur: { mode: 'stat', f0: 3.6, compos: true }, superposition: { mode: 'stat', f0: 5, compos: true },
  noeuds: { mode: 'stat', f0: 7.5, compos: true, reperes: true }, distance: { mode: 'stat', f0: 5, compos: true, reperes: true, lambda: true },
  calcul: { mode: 'stat', f0: 5, compos: true, reperes: true, lambda: true }, frequences: { mode: 'stat', f0: 3.6, compos: true, courbe: true },
  multiples: { mode: 'stat', f0: 3.6, compos: true, courbe: true }, extremites: { mode: 'stat', f0: 7.5, compos: true, reperes: true, courbe: true },
  limite: { mode: 'prog', f0: 7.5 }, fin: { mode: 'stat', f0: 5, compos: true, reperes: true, courbe: true },
};

// ---------- scène, courbe et commandes ----------
function PanneauCorde({ cfg, onEvent, complet = false, o, jauge = false, f0, onF, regle = false, curseurs = null, onCurseur, valeurF = true, figee = false }) {
  const [f, setF] = useState(f0 ?? cfg.f0 ?? 3.6), [touche, setTouche] = useState(false);
  const [mode, setMode] = useState(cfg.mode ?? 'stat'), [compos, setCompos] = useState(!!cfg.compos), [rep, setRep] = useState(false), [lam, setLam] = useState(false), [reg, setReg] = useState(false);
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const L = useLecture(1e6, true);
  const oo = o ?? {}, vE = oo.v ?? M.REGLAGES.v, LE = oo.L ?? M.REGLAGES.L;
  const evtsRef = useRef(null);
  useEffect(() => { evtsRef.current = (v) => { if (!onEvent) return; onEvent('fe'); const mp = M.modeProche(v, oo); if (mp.ok) { onEvent('pic'); onEvent('mode', mp.n); } }; });
  const changerF = v => { const x = Math.max(M.REGLAGES.fMin, Math.min(M.REGLAGES.fMax, Math.round(v / M.REGLAGES.pas) * M.REGLAGES.pas)); setF(x); setTouche(true); evtsRef.current(x); onF && onF(x); };
  const md = complet ? mode : (cfg.mode ?? 'stat'), mp = M.modeProche(f, oo), t = L.t;
  const montrerCompos = complet ? compos : !!cfg.compos, montrerRep = complet ? rep : !!cfg.reperes, montrerLam = complet ? lam : !!cfg.lambda;
  const courbe = cfg.courbe || complet;
  const A = M.ampMax(f, oo), lamV = M.lambdaDe(f, vE);
  const aria = md === 'prog' ? `Une corde est secouée à la main à ${nbs(f, 2)} hertz ; son autre bout est plongé dans un absorbeur : l’onde avance vers l’absorbeur sans revenir.`
    : `Une corde est secouée à la main à ${nbs(f, 2)} hertz et attachée à un mur : l’onde réfléchie se superpose à l’onde incidente${mp.ok ? ` et la corde vibre fortement en formant ${mp.n} ${mp.n > 1 ? 'fuseaux' : 'fuseau'}` : ' ; la corde vibre peu'}.`;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 460px', minWidth: 0 }}>
      <SceneCorde mode={md} f={f} t={t} etroit={etroit} o={oo} compos={montrerCompos} reperes={montrerRep} lambda={montrerLam} regle={regle || (complet && reg) ? true : null}
        curseurs={curseurs} onCurseur={onCurseur} onF={changerF} touche={touche} valeurF={valeurF} aria={aria} knob={!figee}/>
      </div>
      {courbe && <div style={{ ...styleBoite, flex: '1 1 280px', minWidth: 0, maxWidth: 420, padding: 6 }}>
        <CourbeCorde f={f} o={oo} etroit={etroit} onPick={changerF}/>
        <div style={{ fontSize: 13, color: KIT.txt2, padding: '0 4px 2px' }}>Touchez la courbe pour choisir la fréquence de la main.</div>
      </div>}
      </div>
      {jauge && <div style={{ ...styleBoite, padding: 8, marginTop: 10, maxWidth: 520 }}><JaugeCorde A={A}/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {!figee && <button type="button" aria-label="Diminuer la fréquence" onClick={() => changerF(f - M.REGLAGES.pas)} style={{ ...styleBouton(false), minWidth: 44, minHeight: 44 }}>−</button>}
        {!figee && <button type="button" aria-label="Augmenter la fréquence" onClick={() => changerF(f + M.REGLAGES.pas)} style={{ ...styleBouton(false), minWidth: 44, minHeight: 44 }}>+</button>}
        {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => L.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>{figee ? 'Les boutons ×½ et ×¼ ralentissent le mouvement, Pause l’arrête.' : 'Saisissez la poignée sous la corde (ou touchez − et +) pour changer la fréquence de la main. Les boutons ×½ et ×¼ ralentissent le mouvement.'}</div>
      {complet && <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        <Seg label="Extrémité de la corde" valeur={mode} onChange={setMode} options={[['prog', 'Absorbeur'], ['stat', 'Mur']]}/>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Afficher</div>
          <div role="group" aria-label="Éléments à afficher" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {[['Les deux ondes', compos, setCompos, md === 'stat'], ['Nœuds et ventres', rep, setRep, md === 'stat'], ['Longueur d’onde', lam, setLam, md === 'stat'], ['Règle', reg, setReg, true]].map(([n, v, set, actif]) =>
              <button key={n} type="button" disabled={!actif} onClick={() => set(!v)} aria-pressed={v} style={{ ...stylePetitBouton(v, BLEU), minHeight: 38, opacity: actif ? 1 : 0.45 }}>{n}</button>)}
          </div></div>
      </div>}
      {complet && <Chips items={[['Fréquence f', `${nbs(f, 2)} Hz`, BLEU], ['Longueur d’onde λ', `${nbs(lamV, 2)} m`, '#ea580c'], ['Distance entre deux nœuds', md === 'stat' ? `${nbs(lamV / 2, 2)} m` : '—', '#15803d'], [md === 'stat' ? 'Corde' : 'Onde', md === 'stat' ? (mp.ok ? `résonance : ${mp.n} ${mp.n > 1 ? 'fuseaux' : 'fuseau'}` : 'pas de résonance') : 'progressive', '#334155']]}/>}
      {complet && md === 'stat' && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Amplitude maximale de la corde : {nbs(A, 1)} cm (la main, elle, vibre avec {nbs(M.REGLAGES.a, 1)} cm). Vertical agrandi par rapport à l’horizontal.</div>}
      {complet && md === 'stat' && <div style={{ fontSize: 13, color: KIT.txt2 }}>Corde de longueur {nbs(LE, 1)} m, célérité {nbs(vE, 0)} m/s.</div>}
    </div>);
}

export function SimulationOst() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviV, noterV] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [vus, setVus] = useState({}), [modes7, setModes7] = useState({});
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('ventres');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const ev = (k, val) => { if (k === 'mode') setModes7(m => (m[val] ? m : { ...m, [val]: true })); else setVus(v => (v[k] ? v : { ...v, [k]: true })); };

  // ---------- étapes du parcours ----------
  const ETAPES = [
    { id: 'prog', titre: 'Une onde progressive sur une corde',
      texte: <>Une corde est secouée à la main, à gauche. Son autre bout est plongé dans un <strong>absorbeur</strong> (un bac de sable) : l’onde qui arrive au bout y disparaît, elle ne revient pas. Une onde qui <strong>avance</strong> ainsi le long de la corde est une <strong>onde progressive</strong>. Saisissez la poignée sous la corde pour changer la fréquence de la main.</>,
      tache: { type: 'qcm', q: 'Dans cette onde progressive, que fait le motif ondulé quand le temps passe ?', options: ['il reste immobile et seuls les points montent et descendent', 'il avance le long de la corde, vers l’absorbeur', 'il avance puis recule, en alternance, sans cesse', 'il grandit puis rétrécit sans changer de place'], bonne: 1,
        expl: 'Dans une onde progressive, le motif se déplace le long de la corde ; chaque point, lui, monte et descend sans avancer. Tous les points vibrent avec la même amplitude.', indice: 'Suivez du regard une crête : reste-t-elle au même endroit ou se déplace-t-elle ?' } },
    { id: 'mur', titre: 'On attache la corde à un mur',
      texte: <>L’absorbeur est remplacé par un <strong>mur</strong> : l’onde qui arrive au bout est <strong>réfléchie</strong> et repart vers la main. Changez la fréquence de la main : la plupart du temps la corde bouge peu, mais pour certaines fréquences elle se met à vibrer très fort, alors que la main bouge à peine.</>,
      tache: { type: 'action', ok: !!vus.pic, consigne: vus.pic ? '✓ Vous avez trouvé une fréquence pour laquelle la corde vibre avec une grande amplitude.' : 'Cherchez une fréquence pour laquelle la corde vibre avec une grande amplitude (la poignée ou les boutons − et +).' } },
    { id: 'superposition', titre: 'Deux ondes qui se superposent',
      retenirTitre: 'À retenir : onde progressive et onde stationnaire', retenir: <><SvgProgStatCarte/><ul style={ULS}>
        <li>Onde <strong>progressive</strong> : le motif <strong>avance</strong> ; tous les points vibrent avec la même amplitude.</li>
        <li>Onde <strong>stationnaire</strong> : le motif <strong>ne progresse pas</strong> ; l’amplitude dépend du point.</li></ul></>,
      texte: <>Trois courbes sont maintenant tracées. L’onde <strong style={{ color: '#ea580c' }}>incidente</strong> (orange) va de la main vers le mur ; l’onde <strong style={{ color: '#7c3aed' }}>réfléchie</strong> (violet) revient du mur. Elles ont la même fréquence et la même célérité, mais des sens de propagation contraires. La corde elle-même est la courbe bleue.</>,
      tache: { type: 'qcm', q: 'Que représente la courbe bleue, c’est-à-dire la corde elle-même ?', options: ['la somme de l’onde incidente et de l’onde réfléchie', 'l’onde incidente, la seule qui existe vraiment sur la corde', 'l’onde réfléchie, la seule que l’on puisse observer', 'la différence entre la fréquence de la main et celle du mur'], bonne: 0,
        expl: 'La corde porte en même temps l’onde incidente et l’onde réfléchie : son mouvement est leur superposition (leur somme point par point).', indice: 'À chaque instant, ajoutez l’élongation de l’orange et celle du violet en un point : vous obtenez celle de la corde.' } },
    { id: 'noeuds', titre: 'Nœuds et ventres',
      retenirTitre: 'À retenir : onde incidente et onde réfléchie', retenir: <><SvgSuperpCarte/><ul style={ULS}>
        <li>La corde porte une onde <strong>incidente</strong> et une onde <strong>réfléchie</strong> : de même fréquence, de même célérité, de sens contraires.</li>
        <li>Leur <strong>somme</strong> est une <strong>onde stationnaire</strong>.</li></ul></>,
      texte: <>La corde est en résonance. Les points où elle <strong>ne bouge jamais</strong> sont des <strong>nœuds</strong> (repérés par la lettre N) ; ceux où elle bouge le <strong>plus</strong> sont des <strong>ventres</strong> (lettre V). Entre deux nœuds consécutifs, la corde forme un <strong>fuseau</strong>.</>,
      tache: { type: 'qcm', q: 'Un point de la corde situé sur un nœud…', options: ['bouge avec la plus grande amplitude de toute la corde', 'bouge, mais moins vite que les points voisins', 'ne bouge jamais, quel que soit l’instant', 'ne bouge qu’à certains instants de la période'], bonne: 2,
        expl: 'En un nœud, l’onde incidente et l’onde réfléchie se compensent à chaque instant : le point reste immobile. L’amplitude y est nulle.', indice: 'Regardez la corde pendant quelques secondes : un des points marqués N bouge-t-il ?' } },
    { id: 'distance', titre: 'Distance entre deux nœuds',
      retenirTitre: 'À retenir : nœuds et ventres', retenir: <><SvgNoeudVentreCarte/><ul style={ULS}>
        <li>Un <strong>nœud</strong> est un point qui ne vibre jamais ; un <strong>ventre</strong> est un point de vibration maximale.</li>
        <li>Entre deux nœuds consécutifs : un <strong>fuseau</strong>.</li></ul></>,
      texte: <>L’accolade <strong style={{ color: '#ea580c' }}>λ</strong> repère la <strong>longueur d’onde</strong> : la distance au bout de laquelle le motif se répète. L’accolade <strong style={{ color: BLEU }}>d</strong> repère la distance entre deux nœuds consécutifs. Comparez-les sur l’écran.</>,
      tache: { type: 'qcm', q: 'Quelle relation y a-t-il entre la distance d de deux nœuds consécutifs et la longueur d’onde λ ?', options: ['d vaut exactement la longueur d’onde λ', 'd vaut la moitié de la longueur d’onde λ', 'd vaut le double de la longueur d’onde λ', 'd vaut le quart de la longueur d’onde λ, environ'], bonne: 1,
        expl: 'Un fuseau (de nœud à nœud) est une demi-longueur d’onde : d = frac(λ|2). Deux fuseaux consécutifs font une longueur d’onde.', indice: 'Combien de distances d mettez-vous bout à bout pour couvrir la longueur d’onde λ ?' } },
    { id: 'calcul', titre: 'Calculer une longueur d’onde',
      retenirTitre: 'À retenir : distance entre deux nœuds', retenir: <><SvgDistanceCarte/><ul style={ULS}>
        <li>Deux <strong>nœuds</strong> consécutifs, ou deux <strong>ventres</strong> consécutifs, sont distants d’une <strong>demi-longueur d’onde</strong>.</li>
        <li><strong>d = <Frac haut={<>λ</>} bas={<>2</>} /></strong>, donc λ = 2d.</li></ul></>,
      texte: <>On observe une autre corde en résonance : la distance entre deux nœuds consécutifs est <strong>d = 0,45 m</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λ de l’onde stationnaire sur cette corde ?', unite: 'm', vrai: 0.9, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['Entre deux nœuds consécutifs, il y a une demi-longueur d’onde : d = frac(λ|2).', 'λ = 2 × d = 2 × 0,45 m = 0,90 m.'],
        pieges: [[0.45, 'Vous avez donné la distance d entre deux nœuds : la longueur d’onde en est le double.'], [0.225, 'Vous avez divisé d par 2 : c’est le contraire, λ = 2d.'], [1.8, 'Vous avez multiplié par 4 : λ = 2d, pas 4d.']],
        expl: 'λ = 2d = 2 × 0,45 m = 0,90 m.', indice: 'Entre deux nœuds consécutifs il y a une demi-longueur d’onde : d = frac(λ|2), donc λ = 2d.' } },
    { id: 'frequences', titre: 'Les fréquences où la corde résonne',
      texte: <>La <strong>courbe de résonance</strong> donne l’amplitude maximale de la corde pour chaque fréquence de la main. Touchez la courbe (ou la poignée) et cherchez les fréquences pour lesquelles la corde vibre très fort.</>,
      tache: { type: 'action', ok: Object.keys(modes7).length >= 3, consigne: Object.keys(modes7).length >= 3 ? '✓ Vous avez trouvé trois fréquences où la corde résonne.' : `Trouvez trois fréquences différentes où la corde vibre très fort (${Object.keys(modes7).length} sur 3).` } },
    { id: 'multiples', titre: 'Une suite de fréquences',
      texte: <>La corde ne résonne que pour certaines fréquences : ce sont les <strong>pics</strong> de la courbe. On note <strong>f₁</strong> la plus petite d’entre elles, puis on regarde les suivantes.</>,
      tache: { type: 'qcm', q: 'Que remarque-t-on sur les autres fréquences de résonance, par rapport à f₁ ?', options: ['elles sont réparties au hasard sur la courbe', 'elles valent f₁ plus 1 Hz, plus 2 Hz, plus 3 Hz…', 'elles sont toutes égales à f₁, à quelques hertz près', 'ce sont des multiples de f₁ : 2f₁, 3f₁, 4f₁…'], bonne: 3,
        expl: 'Les pics sont régulièrement espacés : les fréquences de résonance sont f₁, 2f₁, 3f₁, 4f₁… Elles sont discrètes : la corde ne résonne pas pour les autres valeurs.', indice: 'Lisez sur l’axe la fréquence du premier pic, puis celle du deuxième et du troisième : comparez-les à la première.' } },
    { id: 'extremites', titre: 'Pourquoi seulement ces fréquences ?',
      retenirTitre: 'À retenir : les fréquences de résonance', retenir: <><SvgFrequencesCarte/><ul style={ULS}>
        <li>La corde ne résonne que pour des <strong>fréquences particulières</strong>, discrètes.</li>
        <li>Ce sont des <strong>multiples</strong> de la plus basse, f₁.</li></ul></>,
      texte: <>Le mur est fixe : la corde ne peut pas y bouger. La main, à la résonance, bouge à peine. Regardez les extrémités de la corde sur le motif en résonance : qu’y observez-vous ?</>,
      tache: { type: 'qcm', q: 'Pour qu’une onde stationnaire de grande amplitude s’établisse sur la corde, il faut que…', options: ['la main bouge avec la plus grande amplitude possible', 'la corde soit la plus courte possible', 'les extrémités de la corde soient des nœuds', 'les extrémités de la corde soient des ventres'], bonne: 2,
        expl: 'Les extrémités fixes imposent des nœuds : seules les fréquences pour lesquelles la corde contient un nombre entier de fuseaux conviennent.', indice: 'Le mur empêche la corde de bouger à son extrémité : y a-t-il un nœud ou un ventre ?' } },
    { id: 'limite', titre: 'Une onde stationnaire demande un milieu limité',
      texte: <>Revenons à la corde de la première étape, terminée par l’absorbeur : l’onde n’y est pas réfléchie.</>,
      tache: { type: 'qcm', q: 'Pourquoi n’observe-t-on pas d’onde stationnaire sur cette corde terminée par l’absorbeur ?', options: ['parce que la fréquence de la main est trop faible pour qu’une onde puisse s’établir', 'parce que l’onde n’est pas réfléchie : rien ne revient', 'parce que la corde est beaucoup trop longue pour vibrer', 'parce que le sable de l’absorbeur est beaucoup trop lourd'], bonne: 1,
        expl: 'Une onde stationnaire résulte de la superposition d’une onde incidente et d’une onde réfléchie : il faut des réflexions, donc un milieu limité.', indice: 'Pour avoir deux ondes de sens contraires, que faut-il au bout de la corde ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : un milieu limité', retenir: <><SvgMilieuLimiteCarte/><ul style={ULS}>
        <li>Une onde stationnaire n’existe que dans un <strong>milieu limité</strong>, où l’onde est réfléchie.</li>
        <li>Une extrémité fixe est un <strong>nœud</strong>.</li></ul></>,
      texte: <>Vous savez distinguer une onde stationnaire d’une onde progressive, l’interpréter comme la superposition d’une onde incidente et d’une onde réfléchie, repérer nœuds et ventres, et relier la distance entre deux nœuds à la longueur d’onde. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'ventres') setDefi({ genre: 'ventres', d: M.tirageVentres(), f: 3.6, verifie: false, corr: false });
    else { const d = M.tirageLambda(); setDefi({ genre: 'lambda', d, saisie: '', cur: [Math.round(d.Lcm * 0.15), Math.round(d.Lcm * 0.45)], verifie: false, corr: false }); }
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierV = () => { const r = M.diagVentres(defi.d, defi.f); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterV(r.ok); };
  const verifierL = () => { const r = M.diagLambda(defi.d, defi.saisie, defi.cur[0], defi.cur[1]); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterL(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    if (defi.genre === 'ventres') {
      const { n, f1, L, v } = defi.d, o = { L, v }, mp = M.modeProche(defi.f, o);
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : obtenir {n} ventres</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La corde de cette expérience est inconnue. <strong>Réglez la fréquence de la main pour que la corde vibre fortement avec exactement {n} ventres</strong>, puis cliquez sur « Vérifier ». Surveillez la jauge d’amplitude et comptez les fuseaux.</div>
        <PanneauCorde key={defi.d.cle} cfg={{ mode: 'stat', f0: 3.6 }} o={o} jauge f0={3.6} onF={f => modifie({ f })}/>
        <IndiceDefi cache={false}>Balayez les fréquences lentement avec les boutons − et + : l’amplitude de la jauge devient grande aux résonances. À chaque résonance, comptez les ventres (points où la corde bouge le plus) : ils sont plus nombreux quand la fréquence augmente.</IndiceDefi>
        {boutons(verifierV, 'ventres')}
        {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : à ${nbs(defi.f, 2)} Hz la corde vibre avec ${n} ventres.` : `✗ ${defi.r.msg}`}</div>}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>La corde résonne pour {nbs(f1, 1)} Hz (1 ventre), {nbs(2 * f1, 1)} Hz (2 ventres), {nbs(3 * f1, 1)} Hz (3 ventres)… Pour {n} ventres il faut <strong>{nbs(n * f1, 1)} Hz</strong>. Vous étiez à {nbs(defi.f, 2)} Hz{mp.ok ? ` (${mp.n} ${mp.n > 1 ? 'ventres' : 'ventre'})` : ', hors résonance'}.</div>}
      </div>);
    }
    const { L, n, d, lam } = defi.d, o = { L, v: M.REGLAGES.v }, dm = Math.abs(defi.cur[1] - defi.cur[0]);
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : mesurer puis calculer la longueur d’onde</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une corde de {nbs(L, 1)} m est en résonance. Placez les deux repères orange <strong>sur deux nœuds consécutifs</strong> (points qui ne bougent pas) en les glissant sur la règle, lisez leur distance, puis <strong>calculez la longueur d’onde λ</strong> en centimètres.</div>
      <PanneauCorde key={defi.d.cle} cfg={{ mode: 'stat', f0: M.fMode(n, L, M.REGLAGES.v) }} o={o} f0={M.fMode(n, L, M.REGLAGES.v)} regle curseurs={defi.cur} onCurseur={(i, c) => setDefi(x => ({ ...x, cur: x.cur.map((v, j) => (j === i ? c : v)), verifie: false, corr: false }))} valeurF={false} figee/>
      <div style={{ ...lbl, marginTop: 8 }}>Distance entre vos deux repères : <strong>{dm} cm</strong>.</div>
      <div style={{ marginTop: 8, maxWidth: 260 }}>
        <label htmlFor="ost-lam" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Longueur d’onde λ (cm)</label>
        <input id="ost-lam" type="text" inputMode="decimal" value={defi.saisie} onChange={e => modifie({ saisie: e.target.value })} placeholder="ex. 90" style={{ font: 'inherit', fontSize: 16, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, width: '100%', boxSizing: 'border-box' }}/>
      </div>
      <IndiceDefi cache={false}>Entre deux nœuds consécutifs il y a une demi-longueur d’onde : d = frac(λ|2). Mesurez d avec les repères, puis calculez λ = 2d. Un pointé à quelques centimètres près est accepté.</IndiceDefi>
      {boutons(verifierL, 'lambda')}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : λ vaut environ ${lam} cm (nœuds distants de ${d} cm).` : `✗ ${defi.r.msg}`}</div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Les nœuds consécutifs sont distants de d = {d} cm. Donc λ = 2d = 2 × {d} cm = <strong>{lam} cm</strong>. Avec vos repères : d = {dm} cm, soit λ ≈ {2 * dm} cm.</div>}
    </div>);
  })();

  // ---------- hypothèses, pistes, rappels ----------
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle</strong> : corde idéale, onde transversale de petite amplitude, de célérité constante v = 10 m/s (la célérité ne dépend pas de la fréquence). Régime permanent : le régime transitoire est terminé.</li>
      <li><strong>Extrémités</strong> : le mur est un point fixe (nœud). L’absorbeur absorbe toute l’onde : aucune réflexion. La main impose un petit mouvement sinusoïdal ; à la résonance elle est presque un nœud.</li>
      <li><strong>Pertes</strong> : les frottements sont modélisés par une atténuation constante le long de la corde. Elle borne l’amplitude à la résonance ; sans elle l’amplitude serait infinie. Les ondes incidente et réfléchie sont alors un peu atténuées, et les nœuds ne sont pas rigoureusement immobiles (écart de quelques pour cent).</li>
      <li><strong>Valeurs</strong> : longueur 2,0 m, célérité 10 m/s, main de 1,8 cm d’amplitude (4,5 cm pour l’onde progressive) : valeurs choisies pour la lisibilité, pas un appareil précis. L’échelle verticale est agrandie par rapport à l’échelle horizontale.</li>
      <li><strong>Hors programme ici</strong> : la relation entre la fréquence des résonances et la longueur de la corde est étudiée dans la simulation suivante.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Choisissez « Absorbeur » : que devient le motif ? Qu’observez-vous quand vous passez à « Mur » ?</li>
        <li>Pour quelles fréquences la corde vibre-t-elle très fort ? Combien de ventres compte-t-on à chacune ?</li>
        <li>Affichez « Les deux ondes » : en un nœud, que font l’onde incidente et l’onde réfléchie l’une par rapport à l’autre ?</li>
        <li>Affichez « Longueur d’onde » : comparez λ et la distance entre deux nœuds.</li>
        <li>Avec la règle, mesurez la distance entre deux nœuds consécutifs et comparez-la à λ/2.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Onde progressive : le motif avance. Onde stationnaire : le motif ne progresse pas.</li>
        <li>Onde stationnaire = onde incidente + onde réfléchie, de même fréquence et de même célérité.</li>
        <li>Nœud : amplitude nulle à tout instant. Ventre : amplitude maximale.</li>
        <li>Deux nœuds consécutifs (ou deux ventres consécutifs) sont distants de <Frac haut={<>λ</>} bas={<>2</>} />.</li>
        <li>Une onde stationnaire n’existe que dans un milieu limité ; une extrémité fixe est un nœud ; seules certaines fréquences, discrètes, conviennent.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ost-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ost-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .ost-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ost-in { animation: ost-fondu 0.35s ease-out; } @keyframes ost-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Onde stationnaire : l’onde qui va et l’onde qui revient</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une corde secouée à la main est attachée à un mur. Que devient l’onde quand elle revient ? Pourquoi la corde ne vibre-t-elle fortement que pour certaines fréquences ?</div>
      {!enExplore && <div className={`ost-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'ventres' ? suiviV : suiviL}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['ventres', 'Compter les ventres'], ['lambda', 'Mesurer λ']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="ost-in" key="scene"><PanneauCorde key={idE} cfg={cfg} onEvent={ev}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauCorde cfg={{ mode: 'stat', f0: 5 }} complet onEvent={ev}/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
