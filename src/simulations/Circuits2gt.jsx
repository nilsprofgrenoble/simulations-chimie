import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, accepte, diagnostiquer, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import * as M from "./circuits2gtModele";
import { SceneCircuit, StyleCircuit, auxBornes, ROUGE, BLEU } from "./Circuits2gtScenes";
import { CarteBoucle, CarteAmpere, CarteTension, CarteMailles, CarteDerivation, CarteNoeud } from "./Circuits2gtFiches";

// ====================================================
// SIM 68 — « Circuits électriques : intensité et tension » (2GT, « Signaux et capteurs »).
//  Capacités : exploiter la loi des mailles et la loi des nœuds dans un circuit d'au plus deux mailles ; mesurer une tension et une intensité.
//  Une table d'expérience : générateur réglable, deux lampes à dévisser, un ampèremètre et un voltmètre à placer soi-même ; montage réel et schéma superposables.
//  Notations (ordre d'apparition) : L₁, L₂ (lampes), I (mA), U, U_G, U₁, U₂ (V), I₁, I₂ (mA). Modèle et hypothèses : circuits2gtModele.js.
// ====================================================
const { NB, nbf } = M;
const SIM = 68, CLE = 'circuits-guide-v2';
declarerDefis(SIM, [['tensions', 'Loi des mailles'], ['intensites', 'Loi des nœuds'], ['prevoir', 'Prévoir l’effet d’un changement']]);
const TITRES = { tensions: 'Loi des mailles', intensites: 'Loi des nœuds', prevoir: 'Prévoir un changement' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const champ = { minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', display: 'block', marginTop: 3 };
const UG = <>U<sub>G</sub></>;
const ug = <msub><mi>U</mi><mi>G</mi></msub>, mu = n => <msub><mi>U</mi><mn>{n}</mn></msub>, mi = n => <msub><mi>I</mi><mn>{n}</mn></msub>;
const F_MAILLE = <Formule>{ug}<mo>=</mo>{mu(1)}<mo>+</mo>{mu(2)}</Formule>;
const F_DERIV = <Formule>{mu(1)}<mo>=</mo>{mu(2)}<mo>=</mo>{ug}</Formule>;
const F_NOEUD = <Formule><mi>I</mi><mo>=</mo>{mi(1)}<mo>+</mo>{mi(2)}</Formule>;

const PAIRE = { circuit: 'serie', ug: 6, d1: 'l100', d2: 'l100', dev1: false, dev2: false };   // deux petites lampes en série
const INEGAL = { ...PAIRE, d2: 'l300' };                                                       // petite et grosse lampe
const DERIV = { ...INEGAL, circuit: 'derivation' };
const BASES = { boucle: PAIRE, sens: PAIRE, amper: INEGAL, unicite: INEGAL, tension: INEGAL, mailles: INEGAL, deriv: DERIV, derivU: DERIV, noeud: DERIV, prevoir: DERIV, bilan: DERIV };
const DEPART = { amp: null, volt: null, lus: {}, dev1: false, dev2: false };

export function SimulationCircuits() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const [ouv, setOuv] = useState({ valeurs: false, essayer: false, retenir: false, hypo: false });

  // ════════════════ PARCOURS GUIDÉ ════════════════
  // m : ce que l'élève a fait à l'étape affichée (remis à zéro quand on change d'étape)
  const [m, setM] = useState({ etape: -1, ...DEPART });
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f(base) }; });
  const poserAmp = p => agir(o => ({ amp: p, lus: { ...o.lus, [p]: true } }));
  const lu3 = !!(g.lus.a && g.lus.b && g.lus.c);
  const ETAPES = [
    { id: 'boucle', titre: 'Que se passe-t-il si l’on dévisse une lampe ?',
      texte: <>Un <strong>générateur</strong> alimente deux lampes identiques, <strong>L₁</strong> et <strong>L₂</strong>. Tout est relié par des fils, l’un après l’autre : le montage est <strong>en série</strong>. Les points orange montrent le courant électrique qui circule.</>,
      tache: { type: 'action', ok: enGuide && g.dev1, label: '👆 Dévisser L₁ pour moi', faire: () => agir(() => ({ dev1: true })), consigne: 'Touchez la lampe L₁ pour la dévisser, et regardez la lampe L₂.' } },
    { id: 'sens', titre: 'Le circuit est une boucle',
      retenirTitre: 'Un circuit est une boucle', retenir: <CarteBoucle/>,
      texte: <>L₁ dévissée, L₂ s’est éteinte aussi : la boucle était coupée. Voici le <strong>schéma</strong> du même montage. Le générateur est un cercle marqué G, une lampe est un cercle barré d’une croix. Le générateur a une borne <strong>+</strong> et une borne <strong>−</strong>.</>,
      tache: { type: 'qcm', q: 'D’après les flèches du schéma, comment circule le courant hors du générateur ?', ordreFixe: true, bonne: 1,
        options: ['De la borne − vers la borne +, en passant par L₂ puis L₁', 'De la borne + vers la borne −, en passant par L₁ puis L₂', 'Il part des deux bornes à la fois et s’arrête dans les lampes'],
        expl: 'Par convention, hors du générateur, le courant va de la borne + vers la borne −.', indice: 'Partez de la borne + et suivez les flèches orange avec le doigt.' } },
    { id: 'amper', titre: 'Mesurer l’intensité du courant',
      texte: <>L’<strong>intensité I</strong> dit combien de charges électriques passent chaque seconde. Son unité est l’<strong>ampère (A)</strong> ; on utilise souvent le milliampère : 1{NB}A = 1{'\u202f'}000{NB}mA. L’<strong>ampèremètre</strong> se place <strong>dans</strong> la boucle, pour que le courant le traverse. Ici, L₂ est maintenant une grosse lampe.</>,
      tache: { type: 'action', ok: enGuide && lu3, label: g.amp ? '👆 Aller à l’emplacement suivant' : '👆 Placer l’ampèremètre pour moi', faire: () => poserAmp(!g.lus.a ? 'a' : !g.lus.b ? 'b' : 'c'), consigne: `Placez l’ampèremètre en a, en b, puis en c (touchez le repère ou faites glisser l’appareil). Emplacements mesurés : ${Object.keys(g.lus).length} sur 3.` } },
    { id: 'unicite', titre: 'Dans une seule boucle',
      retenirTitre: 'L’intensité du courant', retenir: <CarteAmpere/>,
      texte: <>L’ampèremètre a indiqué <strong>92{NB}mA</strong> en a, en b et en c. L₁ brille fort et L₂ à peine : ces deux lampes sont différentes, et pourtant…</>,
      tache: { type: 'qcm', q: 'Que peut-on dire de l’intensité dans un circuit en série ?', ordreFixe: true, bonne: 2,
        options: ['Elle diminue après chaque lampe', 'Elle est plus grande dans la lampe qui brille le plus', 'Elle est la même partout dans la boucle'],
        expl: 'Le courant n’a qu’un seul chemin : les lampes ne le « consomment » pas, l’intensité est la même partout.', indice: 'Comparez les trois mesures : avant L₁, entre les lampes, après L₂.' } },
    { id: 'tension', titre: 'Mesurer une tension',
      texte: <>La <strong>tension U</strong> se mesure <strong>entre deux points</strong> du circuit. Son unité est le <strong>volt (V)</strong>. On ne coupe pas la boucle : on pose les deux pointes du <strong>voltmètre</strong> de chaque côté de la lampe. Pour l’instant, elles sont sur les bornes du générateur : {UG} = 6,00{NB}V.</>,
      tache: { type: 'action', ok: enGuide && !!g.volt && auxBornes('serie', g.volt, 'L1'), label: '👆 Placer les pointes pour moi', faire: () => agir(() => ({ volt: { rouge: '1a', noir: '1b' } })), consigne: 'Faites glisser les deux pointes sur les bornes de L₁ (une de chaque côté).' } },
    { id: 'mailles', titre: 'La loi des mailles',
      retenirTitre: 'La tension', retenir: <CarteTension/>,
      texte: <>Une <strong>maille</strong> est une boucle fermée du circuit (en violet). La tension du générateur se partage entre les deux lampes :{F_MAILLE}Sur le schéma, chaque tension est une flèche bleue. On a mesuré {UG} = 6,00{NB}V et U₁ = 5,21{NB}V.</>,
      tache: { type: 'num', carnet: false, q: 'Tension U₂ aux bornes de L₂', unite: 'V', vrai: 0.79, tol: 0.013, affiche: v => nbf(v, 2),
        pieges: [[11.21, 'U₁ et U₂ s’ajoutent pour donner la tension du générateur : ici, il faut soustraire.'], [5.21, 'C’est U₁, la tension aux bornes de L₁. On cherche U₂.'], [6, 'C’est la tension du générateur : U₂ n’en est qu’une partie.']],
        calcul: () => ['Loi des mailles : U_G = U₁ + U₂.', 'On isole U₂ : U₂ = U_G − U₁.', 'U₂ = 6,00 − 5,21 = 0,79 V.'],
        expl: 'U₂ = 6,00 − 5,21 = 0,79 V. L₂ reçoit une petite tension : voilà pourquoi elle brille à peine.', indice: 'Écrivez U₂ = … à partir de la loi des mailles. Le résultat est plus petit que 6 V.' } },
    { id: 'deriv', titre: 'Un autre montage : en dérivation',
      retenirTitre: 'La loi des mailles (en série)', retenir: <CarteMailles/>,
      texte: <>Les mêmes lampes, mais chacune sur <strong>sa propre branche</strong>, entre les mêmes bornes du générateur : le montage est <strong>en dérivation</strong>. Cette fois, les deux lampes brillent bien.</>,
      tache: { type: 'action', ok: enGuide && g.dev1, label: '👆 Dévisser L₁ pour moi', faire: () => agir(() => ({ dev1: true })), consigne: 'Dévissez de nouveau L₁. Que devient L₂ ?' } },
    { id: 'derivU', titre: 'La tension en dérivation',
      texte: <>L₂ est restée allumée : elle a son propre chemin. Il y a maintenant <strong>deux mailles</strong> qui passent par le générateur : l’une avec L₁ (<strong>maille 1</strong>, en violet), l’autre avec L₂ (<strong>maille 2</strong>, le grand tour).</>,
      tache: { type: 'qcm', q: 'Le générateur impose 6 V. Que vaut la tension U₂ aux bornes de L₂ ?', ordreFixe: true, bonne: 0,
        options: ['6 V, comme aux bornes du générateur', '3 V, car les deux lampes se partagent les 6 V', '12 V, car il y a deux lampes dans le circuit'],
        expl: 'La maille 2 ne contient que le générateur et L₂ : U₂ = 6 V. De même, U₁ = 6 V dans la maille 1.', indice: 'Dans la maille 2, y a-t-il une autre lampe avec qui partager la tension du générateur ?' } },
    { id: 'noeud', titre: 'La loi des nœuds',
      retenirTitre: 'La tension en dérivation', retenir: <CarteDerivation/>,
      texte: <>Un <strong>nœud</strong> est un point où se rejoignent au moins trois fils. Le courant I y arrive et se partage entre les deux branches :{F_NOEUD}L’ampèremètre indique I = 400{NB}mA à la sortie du générateur, et I₁ = 100{NB}mA dans la branche de L₁.</>,
      tache: { type: 'num', carnet: false, q: 'Intensité I₂ dans la branche de L₂', unite: 'mA', vrai: 300, tol: 0.01, affiche: v => nbf(v, 0),
        pieges: [[500, 'I₁ et I₂ s’ajoutent pour donner I : ici, il faut soustraire.'], [100, 'C’est I₁. On cherche I₂, l’autre partie du courant.'], [400, 'C’est I, tout le courant du générateur. I₂ n’en est qu’une partie.'], [0.3, 'C’est la valeur en ampères : la réponse est demandée en mA.']],
        calcul: () => ['Loi des nœuds : I = I₁ + I₂.', 'On isole I₂ : I₂ = I − I₁.', 'I₂ = 400 − 100 = 300 mA.'],
        expl: 'I₂ = 400 − 100 = 300 mA.', indice: 'Écrivez I₂ = … à partir de la loi des nœuds. Tout est déjà en mA.' } },
    { id: 'prevoir', titre: 'Comme à la maison',
      retenirTitre: 'La loi des nœuds', retenir: <CarteNoeud/>,
      texte: <>À la maison, les appareils sont branchés en dérivation. On imagine que quelqu’un éteint l’un d’eux : ici, on va dévisser L₁. Avant : I = 400{NB}mA, I₁ = 100{NB}mA et I₂ = 300{NB}mA.</>,
      tache: { type: 'qcm', q: 'Que deviendront les intensités une fois L₁ dévissée ?', ordreFixe: true, bonne: 1,
        options: ['I reste à 400 mA, et tout passe dans L₂', 'I₂ reste à 300 mA, et I descend à 300 mA', 'Plus aucun courant ne circule dans le circuit'],
        expl: 'L₂ est toujours soumise à 6 V : I₂ ne change pas. I₁ est nulle, donc I = 0 + 300 = 300 mA.', indice: 'La tension aux bornes de L₂ change-t-elle ? Appliquez ensuite la loi des nœuds avec I₁ = 0.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><strong>En série</strong>, une seule boucle : même intensité partout, et les tensions s’ajoutent.{F_MAILLE}<strong>En dérivation</strong>, plusieurs branches : même tension, et les intensités s’ajoutent.{F_DERIV}{F_NOEUD}À vous d’explorer : changez les lampes et placez les appareils où vous voulez.</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const fait = idE === 'boucle' || idE === 'deriv' ? reussie && m.etape !== guide.etape : false;   // retour sur une étape déjà faite
  const scenes = () => {
    const c = { ...BASES[idE], dev1: g.dev1 || fait || (idE === 'prevoir' && reussie) };
    const p = { c, etroit, vue: 'montage', montre: {}, on: {} };
    if (idE === 'boucle' || idE === 'deriv') { p.on.lampe = n => agir(o => ({ [`dev${n}`]: !o[`dev${n}`] })); p.invite = 'lampe'; p.c = { ...c, dev2: g.dev2 }; }
    if (idE === 'sens') { p.vue = 'schema'; p.montre = { sens: true }; }
    if (idE === 'amper' || idE === 'unicite') { p.amp = g.amp || (idE === 'unicite' ? 'b' : null); p.montre = { places: true }; p.on.amp = poserAmp; p.invite = p.amp ? null : 'amp'; }
    if (idE === 'tension') { p.volt = g.volt || (reussie ? { rouge: '1a', noir: '1b' } : { rouge: 'gp', noir: 'gn' }); p.on.volt = v => agir(() => ({ volt: v })); p.invite = g.volt || reussie ? null : 'volt'; }
    if (idE === 'mailles') { p.vue = 'schema'; p.montre = { maille: 1, u: ['UG', 'U1', 'U2'], valU: { UG: `6,00${NB}V`, U1: `5,21${NB}V`, U2: reussie ? `0,79${NB}V` : '?' } }; }
    if (idE === 'derivU') { p.vue = 'schema'; p.montre = { maille: reussie ? 2 : 1, u: ['UG', 'U1', 'U2'], valU: { UG: `6${NB}V`, U1: reussie ? `6${NB}V` : '?', U2: reussie ? `6${NB}V` : '?' } }; }
    if (idE === 'noeud') { p.vue = 'schema'; p.montre = { noeuds: true, sens: true }; p.fixes = [{ place: 'a', texte: `400${NB}mA` }, { place: 'b', texte: `100${NB}mA` }, { place: 'c', texte: reussie ? `300${NB}mA` : '?' }]; }
    if (idE === 'prevoir') { p.fixes = reussie ? [{ place: 'a', texte: `300${NB}mA` }, { place: 'b', texte: `0${NB}mA` }, { place: 'c', texte: `300${NB}mA` }] : [{ place: 'a', texte: `400${NB}mA` }, { place: 'b', texte: `100${NB}mA` }, { place: 'c', texte: `300${NB}mA` }]; }
    if (idE === 'bilan') { p.vue = 'schema'; p.montre = { noeuds: true, sens: true, u: ['UG', 'U1', 'U2'] }; }
    return <SceneCircuit key={idE === 'deriv' ? 'd' : 's'} {...p}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ ...INEGAL, vue: 'montage', amp: 'a', volt: { rouge: '1a', noir: '1b' }, maille: 0, touche: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...f }));
  const s = M.etat(x), serie = x.circuit === 'serie';
  const nomD = n => (M.DIPOLES[x[`d${n}`]].type === 'lampe' ? 'L' : 'R') + '₁₂'[n - 1];
  const choixD = n => <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Dipôle {n}
    <select value={x[`d${n}`]} onChange={ev => majX({ [`d${n}`]: ev.target.value, [`dev${n}`]: false })} style={champ}>{Object.entries(M.DIPOLES).map(([k, d]) => <option key={k} value={k}>{d.nom}</option>)}</select></label>;
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const mA = v => <strong style={{ color: ROUGE }}>{nbf(v, 0)}{NB}mA</strong>, vo = v => <strong style={{ color: BLEU }}>{nbf(v, 2)}{NB}V</strong>;
  const exploration = (
    <div className="ci2-ex">
      <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        <SceneCircuit key={x.circuit} c={x} vue={x.vue} etroit={false} amp={x.amp} volt={x.volt} invite={x.touche ? null : 'lampe'} montre={{ places: true, sens: x.vue === 'schema', noeuds: x.vue === 'schema', maille: x.maille }}
          on={{ lampe: n => majX({ [`dev${n}`]: !x[`dev${n}`] }), amp: p => majX({ amp: p }), volt: v => majX({ volt: v }), ug: v => majX({ ug: v }) }}/>
        <div style={{ fontSize: 14, fontWeight: 700, color: ROUGE, textAlign: 'center' }}>
          {x.dev1 || x.dev2 ? (serie ? 'La boucle est ouverte : plus aucun courant. Où se trouve la tension du générateur ?' : 'Une branche est ouverte : l’autre fonctionne comme avant.') : 'Touchez une lampe pour la dévisser, faites glisser l’ampèremètre et les pointes du voltmètre.'}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, alignContent: 'start' }}>
        <div style={{ ...styleBoite, display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <Seg label="Montage" valeur={x.circuit} onChange={v => majX({ circuit: v, amp: 'a', volt: { rouge: '1a', noir: '1b' }, maille: 0, dev1: false, dev2: false })} options={[['serie', 'en série'], ['derivation', 'en dérivation']]}/>
            <Seg label="Voir" valeur={x.vue} onChange={v => majX({ vue: v })} options={[['montage', 'le montage'], ['schema', 'le schéma']]}/>
          </div>
          <Curseur nom="Tension du générateur" val={x.ug} min={M.UG_MIN} max={M.UG_MAX} pas={M.UG_PAS} set={v => majX({ ug: v })} unite=" V" d={1}/>
          {choixD(1)}{choixD(2)}
          <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Colorer une maille
            <select value={x.maille} onChange={ev => majX({ maille: +ev.target.value })} style={champ}><option value={0}>aucune</option>{serie ? <option value={1}>la seule maille du circuit</option> : <><option value={1}>maille 1 : générateur et {nomD(1)}</option><option value={2}>maille 2 : générateur et {nomD(2)}</option></>}</select></label>
        </div>
        {bloc('valeurs', 'Toutes les valeurs, et les deux lois', <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.75 }}>
          {serie ? <>Intensité, partout dans la boucle : I = {mA(s.I)}<br/>Tensions : U₁ = {vo(s.U1)} ; U₂ = {vo(s.U2)}<br/>Loi des mailles : {nbf(s.U1, 2)} + {nbf(s.U2, 2)} = {nbf(x.ug, 2)}{NB}V = {UG}</>
            : <>Tensions : U₁ = U₂ = {UG} = {vo(x.ug)}<br/>Intensités : I₁ = {mA(s.I1)} ; I₂ = {mA(s.I2)}<br/>Loi des nœuds : I = {nbf(s.I1, 0)} + {nbf(s.I2, 0)} = {mA(s.I)}</>}</div>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(o => ({ type, d: M.tirageDefi(type, Math.random, o?.d?.q), reps: {}, verifie: false, solution: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('tensions'); };
  const evaluer = ({ type, d, reps }) => {
    if (type === 'prevoir') { const ok = reps.d === d.vrai; return { ok, lignes: [[ok, ok ? `Bonne réponse. ${d.expl}` : reps.d ? 'Ce n’est pas cela. Regardez si le circuit a une seule boucle ou plusieurs branches.' : 'Choisissez une réponse.']] }; }
    const v = lireNombre(reps.v), ok = accepte(v, reps.v, d.vrai, d.tol);
    const pieges = type === 'tensions' ? [[d.c.ug, 'C’est la tension du générateur. U₂ n’en est qu’une partie.'], [d.U1, 'C’est U₁. On cherche la tension aux bornes de l’autre dipôle.'], [d.c.ug + d.U1, 'U₁ et U₂ s’ajoutent pour donner la tension du générateur : il faut soustraire.']]
      : [[d.I, 'C’est I, tout le courant du générateur. I₂ n’en est qu’une partie.'], [d.I1, 'C’est I₁. On cherche l’intensité dans l’autre branche.'], [d.I + d.I1, 'I₁ et I₂ s’ajoutent pour donner I : il faut soustraire.'], [d.vrai / 1000, 'C’est la valeur en ampères : la réponse est demandée en mA.']];
    return { ok, lignes: [[ok, ok ? (type === 'tensions' ? 'Tension correcte.' : 'Intensité correcte.') : diagnostiquer(reps.v || '', d.vrai, { pieges, tol: d.tol })]] };
  };
  const enonce = ({ type, d }, { champ: ch, choix }) => type === 'tensions' ? <>Le générateur est réglé sur {UG} = <strong>{nbf(d.c.ug, 1)}{NB}V</strong>. Le voltmètre est branché aux bornes de {M.DIPOLES[d.c.d1].type === 'lampe' ? 'la lampe L₁' : 'R₁'} : il indique <strong>U₁ = {nbf(d.U1, 1)}{NB}V</strong>. Quelle est la tension U₂ aux bornes de l’autre dipôle ?<div style={{ marginTop: 8 }}>{ch('v', 'V')}</div></>
    : type === 'intensites' ? <>Un ampèremètre, à la sortie du générateur, indique <strong>I = {d.I}{NB}mA</strong>. Un autre, dans la première branche, indique <strong>I₁ = {d.I1}{NB}mA</strong>. Quelle est l’intensité I₂ dans l’autre branche ?<div style={{ marginTop: 8 }}>{ch('v', 'mA')}</div></>
      : <>{d.q}<div style={{ marginTop: 8 }}>{choix('d', [['plus', 'augmente'], ['moins', 'diminue'], ['meme', 'ne change pas'], ['nul', 'devient nulle']])}</div></>;
  const indiceDefi = ({ type }) => type === 'tensions' ? <>En série, une seule maille : {UG} = U₁ + U₂. Isolez U₂ avant de calculer.</> : type === 'intensites' ? <>Loi des nœuds : I = I₁ + I₂. Isolez I₂ ; tout est déjà en mA.</>
    : <>En série, il n’y a qu’une boucle. En dérivation, chaque branche garde la tension du générateur, quoi qu’il arrive dans l’autre.</>;
  const solution = ({ type, d }) => type === 'tensions' ? <>U₂ = {UG} − U₁ = {nbf(d.c.ug, 1)} − {nbf(d.U1, 1)} = <strong>{nbf(d.vrai, 1)}{NB}V</strong>.</> : type === 'intensites' ? <>I₂ = I − I₁ = {d.I} − {d.I1} = <strong>{d.vrai}{NB}mA</strong>.</> : <>{d.expl}</>;
  const sceneDefi = () => {
    if (!defi) return null; const { type, d } = defi, vu = (defi.verifie && evaluer(defi).ok) || defi.solution;
    if (type === 'tensions') return <SceneCircuit key="dt" c={d.c} vue="montage" etroit={etroit} volt={{ rouge: '1a', noir: '1b' }} texteVolt={`${nbf(d.U1, 1)}${NB}V`}/>;
    if (type === 'intensites') return <SceneCircuit key="di" c={d.c} vue="montage" etroit={etroit} fixes={[{ place: 'a', texte: `${d.I}${NB}mA` }, { place: 'b', texte: `${d.I1}${NB}mA` }, { place: 'c', texte: vu ? `${d.vrai}${NB}mA` : '?' }]}/>;
    return <><SceneCircuit key={'dp' + d.avant.circuit} c={vu ? d.apres : d.avant} vue="montage" etroit={etroit}/><div style={{ textAlign: 'center', fontSize: 14, fontWeight: 700, color: KIT.txt2, marginTop: 6 }}>{vu ? 'Après le changement' : 'Avant le changement'}</div></>;
  };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Générateur idéal</strong> : il garde la tension choisie, quel que soit le courant demandé.</li>
    <li><strong>Fils et appareils de mesure parfaits</strong> : ils ne changent rien au circuit.</li>
    <li><strong>Lampes à filament</strong> marquées 6{NB}V ; leur intensité augmente avec la tension, mais pas proportionnellement (valeurs réalistes, choisies pour la simulation).</li>
    <li><strong>Points orange</strong> : ils avancent dans le sens conventionnel du courant, d’autant plus vite que l’intensité est grande. Dans les fils, ce sont en réalité des électrons qui se déplacent, en sens inverse, et très lentement.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleCircuit/>
      <style>{`
        .ci2-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ci2-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .ci2-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ci2-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .ci2-ex > *, .ci2-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Circuits électriques : intensité et tension</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Deux lampes, un générateur, un ampèremètre et un voltmètre : dévissez, déplacez, mesurez.</div>
      {!enExplore && <div className="ci2-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>En série, dévissez L₁ et placez le voltmètre à ses bornes : que lit-on ? Et aux bornes de L₂ ?</li>
          <li>Posez les deux pointes du voltmètre sur le même fil : pourquoi lit-on 0{NB}V ?</li>
          <li>Échangez les deux pointes : que devient la valeur affichée ?</li>
          <li>Avec deux lampes identiques, en série puis en dérivation : dans quel montage brillent-elles le plus ?</li>
          <li>En dérivation, changez le dipôle 2 : l’intensité dans la première branche change-t-elle ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li><strong>En série</strong> : même intensité partout ; les tensions s’ajoutent.</li></ul>{F_MAILLE}<ul style={ULS}><li><strong>En dérivation</strong> : même tension ; les intensités s’ajoutent au nœud.</li></ul>{F_DERIV}{F_NOEUD}<ul style={ULS}><li>Ampèremètre en série, voltmètre en dérivation.</li></ul></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
