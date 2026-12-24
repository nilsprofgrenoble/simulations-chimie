import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2RotModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneCle, SceneVolant, SceneTreuil, SceneCaracteristique, CarteMoment, CarteVitesse, CartePoint } from "./Sti2RotScenes";

// ====================================================
// SIM 499 — « Faire tourner : moment d’une force et moteur » (terminale STI2D, « Énergie mécanique »).
//  Capacités et modèle : en-tête de sti2RotModele.js.
//  Notations : F (force, N), d (bras de levier, m), M (moment, N·m), R (rayon, m), ω (vitesse angulaire, rad/s),
//  v (vitesse, m/s), C (couple, N·m), P (puissance mécanique, W).
// ====================================================
const { NB, nbf, moment, fonctionnement, vitesse, puissance, R_TAMBOUR, C0, W0 } = M;
const SIM_ID = 499, CLE = 'sti2-rot-p1';
declarerDefis(SIM_ID, [['moment', 'Moment d’une force'], ['vitesse', 'Vitesse linéaire'], ['point', 'Point de fonctionnement'], ['puissance', 'Puissance d’un moteur']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_M = <Formule><mi>M</mi><mo>=</mo><mi>F</mi><mo>×</mo><mi>d</mi></Formule>;
const F_V = <Formule><mi>v</mi><mo>=</mo><mi>R</mi><mo>×</mo><mi>ω</mi></Formule>;
const F_P = <Formule><mi>P</mi><mo>=</mo><mi>C</mi><mo>×</mo><mi>ω</mi></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-ro) { max-height: 46vh; } [data-scene-haut] .sp-ro svg { max-height: 40vh; } }';

export function SimulationRotationSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviM, noterM] = useCompteurDefi(), [suiviV, noterV] = useCompteurDefi(), [suiviO, noterO] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bouton = (k, actif, f, n) => <button key={k} type="button" onClick={f} aria-pressed={actif} style={stylePetitBouton(actif, BLEU)}>{n}</button>;
  const rangee = x => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{x}</div>;
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const curseur = (nom, v, min, max, step, set, unite) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {nbf(v, 3)}{NB}{unite}<input type="range" min={min} max={max} step={step} value={v} onChange={ev => set(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [long, setLong] = useState(0.1), [force, setForce] = useState(100);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const devisse = moment(force, long) >= 60;
  const ETAPES = [
    { id: 'devisser', titre: 'Desserrer un boulon',
      texte: <>Un boulon de roue ne tourne que si le moment atteint <strong>60{NB}N·m</strong>. Réglez la clé et la force.
        {rangee([0.1, 0.2, 0.4].map(x => bouton('l' + x, long === x, () => setLong(x), `clé ${nbf(x)} m`)))}{rangee([100, 150, 200].map(x => bouton('f' + x, force === x, () => setForce(x), `force ${x} N`)))}</>,
      tache: { type: 'action', ok: devisse, consigne: devisse ? 'Le boulon tourne : le moment atteint 60 N·m.' : 'Pas encore : allongez la clé ou poussez plus fort.' } },
    { id: 'moment', titre: 'Le moment d’une force',
      texte: <>La force est perpendiculaire à la clé. La distance <strong>d</strong> entre l’axe et la force est le <strong>bras de levier</strong>.{F_M}</>,
      tache: { type: 'num', q: 'Moment pour F = 150 N et d = 0,20 m', unite: 'N·m', vrai: 30, tol: 0.02, affiche: v => nbf(v), aide: 'Multipliez la force par le bras de levier.',
        calcul: () => ['M = F × d', 'M = 150 × 0,20 = 30 N·m'], pieges: [[750, 'On multiplie, on ne divise pas.'], [150.2, 'On multiplie les deux valeurs.']],
        expl: 'Le moment mesure l’aptitude d’une force à faire tourner.', indice: '150 × 0,20.' } },
    { id: 'double', titre: 'Une clé plus longue',
      retenirTitre: 'Le moment d’une force', retenir: <CarteMoment/>,
      texte: <>On garde la même force et on double la longueur de la clé.</>,
      tache: { type: 'qcm', q: 'Le moment est :', ordreFixe: true, bonne: 1, options: ['divisé environ par deux', 'multiplié par deux', 'inchangé'],
        expl: 'M = F × d est proportionnel au bras de levier.', indice: 'Regardez la formule.' } },
    { id: 'axe', titre: 'Tirer dans l’axe',
      texte: <>Cette fois, on tire <strong>dans le prolongement de la clé</strong>.</>,
      tache: { type: 'qcm', q: 'La force fait-elle tourner le boulon ?', ordreFixe: true, bonne: 2, options: ['oui, deux fois plus', 'oui, comme avant', 'non, pas du tout'],
        expl: 'La droite de la force passe par l’axe : le bras de levier est nul, le moment aussi.', indice: 'Quelle distance entre l’axe et la droite de la force ?' } },
    { id: 'couple', titre: 'Un couple de forces',
      texte: <>Sur un volant de vanne, les deux mains exercent deux forces opposées de <strong>25{NB}N</strong>, distantes de <strong>0,40{NB}m</strong>. C’est un <strong>couple</strong>.</>,
      tache: { type: 'num', q: 'Moment du couple', unite: 'N·m', vrai: 10, tol: 0.02, affiche: v => nbf(v), aide: 'Force multipliée par la distance entre les deux forces.',
        calcul: () => ['M = F × d', 'M = 25 × 0,40 = 10 N·m'], pieges: [[20, 'Comptez la distance entre les deux forces une seule fois.'], [5, 'La distance est le diamètre, 0,40 m.']],
        expl: 'Un couple fait tourner sans déplacer le volant.', indice: '25 × 0,40.' } },
    { id: 'vitesse', titre: 'La vitesse de la charge',
      texte: <>Un moteur fait tourner un tambour de rayon <strong>R = 2,0{NB}cm</strong> à <strong>ω = 75{NB}rad/s</strong>.{F_V}</>,
      tache: { type: 'num', q: 'Vitesse v de la corde', unite: 'm/s', vrai: 1.5, tol: 0.02, affiche: v => nbf(v), aide: 'Mettez le rayon en mètres.',
        calcul: () => ['R = 2,0 cm = 0,020 m', 'v = R × ω = 0,020 × 75 = 1,5 m/s'], pieges: [[150, 'Le rayon doit être en mètres.'], [3750, 'On multiplie par le rayon en mètres.']],
        expl: 'Un point à la distance R de l’axe avance à v = R × ω.', indice: '0,020 × 75.' } },
    { id: 'caracteristique', titre: 'La caractéristique d’un moteur',
      retenirTitre: 'Vitesse et rotation', retenir: <CarteVitesse/>,
      texte: <>La droite bleue donne le couple que ce moteur peut fournir selon sa vitesse ω.</>,
      tache: { type: 'qcm', q: 'Quand le moteur accélère, son couple :', ordreFixe: true, bonne: 0, options: ['diminue', 'augmente', 'reste constant'],
        expl: 'La droite descend : plus le moteur tourne vite, moins son couple est grand.', indice: 'Suivez la droite de gauche à droite.' } },
    { id: 'point', titre: 'Le point de fonctionnement',
      texte: <>La charge demande un couple constant de <strong>20{NB}N·m</strong> (trait rouge). En régime permanent, moteur et charge ont le même couple.</>,
      tache: { type: 'num', q: 'Vitesse de fonctionnement ω, à lire sur le graphique', unite: 'rad/s', vrai: 75, tol: 0.05, affiche: v => nbf(v), aide: 'Cherchez le croisement des deux droites.',
        calcul: () => ['Les deux droites se croisent à ω = 75 rad/s.'], pieges: [[20, 'Lisez l’axe horizontal, celui de ω.'], [150, 'C’est la vitesse à vide, sans charge.']],
        expl: 'Le point de fonctionnement est l’intersection des deux caractéristiques.', indice: 'Descendez du croisement vers l’axe des ω.' } },
    { id: 'lourd', titre: 'Une charge plus lourde',
      texte: <>On accroche une charge qui demande davantage de couple.</>,
      tache: { type: 'qcm', q: 'En régime permanent, le moteur tourne :', ordreFixe: true, bonne: 1, options: ['bien plus vite qu’avant', 'moins vite qu’avant', 'à la même vitesse'],
        expl: 'Le trait rouge monte : il croise la droite du moteur plus à gauche.', indice: 'Imaginez le trait rouge plus haut.' } },
    { id: 'puissance', titre: 'La puissance fournie',
      retenirTitre: 'Point de fonctionnement', retenir: <CartePoint/>,
      texte: <>Au point de fonctionnement, <strong>C = 20{NB}N·m</strong> et <strong>ω = 75{NB}rad/s</strong>.{F_P}</>,
      tache: { type: 'num', q: 'Puissance mécanique du moteur', unite: 'W', vrai: 1500, tol: 0.02, affiche: v => nbf(v), aide: 'Couple multiplié par vitesse angulaire.',
        calcul: () => ['P = C × ω', 'P = 20 × 75 = 1 500 W'], pieges: [[3.75, 'On multiplie, on ne divise pas.'], [95, 'On multiplie C par ω.']],
        expl: 'C’est la puissance transmise à la charge.', indice: '20 × 75.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>M = F × d, avec d le bras de levier{NB};</li><li>v = R × ω{NB};</li><li>le moteur et sa charge se stabilisent au croisement des caractéristiques{NB};</li><li>P = C × ω.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : changez la charge et regardez la vitesse.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-ro"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'devisser') return boite(<SceneCle F={force} d={long} etroit={etroit}/>);
    if (idE === 'moment') return boite(<SceneCle F={150} d={0.2} cacheM={!reussi} etroit={etroit}/>);
    if (idE === 'double') return boite(<SceneCle F={150} d={0.4} cacheM={!reussi} etroit={etroit}/>);
    if (idE === 'axe') return boite(<SceneCle F={150} d={0.2} angle={0} cacheM={!reussi} etroit={etroit}/>);
    if (idE === 'couple') return boite(<SceneVolant cacheM={!reussi} etroit={etroit}/>);
    if (idE === 'vitesse') return boite(<SceneTreuil w={75} t={t} masquer etroit={etroit}/>);
    if (idE === 'caracteristique') return boite(<SceneCaracteristique charge={false} etroit={etroit}/>);
    if (idE === 'point') return boite(<SceneCaracteristique point={reussi} etroit={etroit}/>);
    if (idE === 'lourd') return boite(<SceneCaracteristique Cr={reussi ? 30 : 20} etroit={etroit}/>);
    return boite(<SceneCaracteristique etroit={etroit}/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('moteur'), [Cr, setCr] = useState(20), [F, setF] = useState(150), [dl, setDl] = useState(0.2), [angle, setAngle] = useState(90);
  const tx = useHorloge(enExplore, `ex${vue}`, 1.2);
  const pf = fonctionnement(Cr);
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['moteur', 'Le moteur'], ['cle', 'La clé']]} onChange={setVue}/></div>
      {vue === 'moteur' && <div className="ro-ex">
        <div className="ro-col"><div><SceneCaracteristique Cr={Cr} etroit={etroit}/></div><div><SceneTreuil w={pf.w} t={tx} etroit={etroit}/></div></div>
        <div className="ro-col">{curseur('Couple demandé par la charge', Cr, 0, 40, 1, setCr, 'N·m')}
          {grille([puce('vitesse angulaire', `${nbf(pf.w, 0)}${NB}rad/s`, BLEU), puce('couple', `${nbf(pf.C, 0)}${NB}N·m`, ORANGE), puce('vitesse de la corde', `${nbf(vitesse(R_TAMBOUR, pf.w), 2)}${NB}m/s`), puce('puissance', `${nbf(puissance(pf.C, pf.w), 0)}${NB}W`, VERT)])}
          {pf.w === 0 && <div style={lbl}>La charge demande autant que le moteur à l’arrêt : il cale.</div>}</div>
      </div>}
      {vue === 'cle' && <div className="ro-ex">
        <div className="ro-col"><div><SceneCle F={F} d={dl} angle={angle} etroit={etroit}/></div></div>
        <div className="ro-col">{curseur('Force', F, 20, 300, 10, setF, 'N')}{curseur('Longueur', dl, 0.1, 0.4, 0.05, setDl, 'm')}
          <div><div style={{ ...lbl, fontWeight: 700 }}>Direction de la force</div>{rangee([[90, 'perpendiculaire'], [0, 'dans l’axe']].map(([a, n]) => bouton(a, angle === a, () => setAngle(a), n)))}</div></div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('moment');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const ONGLETS = [['moment', 'Moment'], ['vitesse', 'Vitesse'], ['point', 'Moteur'], ['puissance', 'Puissance']];
  const NOTER = { moment: noterM, vitesse: noterV, point: noterO, puissance: noterP };
  const SUIVIS = { moment: suiviM, vitesse: suiviV, point: suiviO, puissance: suiviP };
  const RATE = { moment: 'Multipliez la force par le bras de levier.', vitesse: 'Multipliez le rayon par la vitesse angulaire.', point: 'Lisez ω au croisement des deux droites.', puissance: 'Multipliez le couple par la vitesse angulaire.' };
  const UNITE = { moment: 'N·m', vitesse: 'm/s', point: 'rad/s', puissance: 'W' };
  const AIDE = { moment: F_M, vitesse: F_V, point: <>Cherchez l’intersection des deux droites.</>, puissance: F_P };
  const ENONCE = !d ? {} : {
    moment: <>Une force de <strong>{d.F}{NB}N</strong>, perpendiculaire à une clé, agit à <strong>{nbf(d.l || 0)}{NB}m</strong> de l’axe. Quel est son moment, en N·m ?</>,
    vitesse: <>Un point à <strong>{nbf(d.R || 0)}{NB}m</strong> de l’axe tourne à <strong>{d.w}{NB}rad/s</strong>. Quelle est sa vitesse, en m/s ?</>,
    point: <>La charge demande <strong>{d.Cr}{NB}N·m</strong>. Lisez sur le graphique la vitesse de fonctionnement, en rad/s.</>,
    puissance: <>Un moteur fournit un couple de <strong>{d.C}{NB}N·m</strong> à <strong>{d.w}{NB}rad/s</strong>. Quelle puissance, en watts ?</>,
  };
  const CORRIGE = !d ? {} : {
    moment: <>M = {d.F} × {nbf(d.l || 0)} = {nbf(d.vrai)} N·m</>, vitesse: <>v = {nbf(d.R || 0)} × {d.w} = {nbf(d.vrai)} m/s</>,
    point: <>Les droites se croisent à ω = {nbf(d.vrai, 0)} rad/s.</>, puissance: <>P = {d.C} × {d.w} = {nbf(d.vrai)} W</>,
  };
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'moment') return <SceneCle F={d.F} d={d.l} cacheM={!gagne} etroit={etroit}/>;
    if (d.genre === 'vitesse') return <SceneTreuil w={d.w} R={d.R} masquer etroit={etroit}/>;
    if (d.genre === 'point') return <SceneCaracteristique Cr={d.Cr} point={gagne} etroit={etroit}/>;
    return <SceneTreuil w={d.w} R={null} masquer etroit={etroit}/>;
  };

  const verifier = () => {
    const x = lireNombre(defi.n);
    const ok = Number.isFinite(x) && x > 0 && Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !Number.isFinite(x) || x <= 0 ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : RATE[d.genre] }));
    if (Number.isFinite(x) && x > 0) NOTER[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {ONGLETS.map(([g, n]) => bouton(g, typeDefi === g, () => choisirDefi(g), n))}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    <div style={lbl}>{ENONCE[d.genre]}</div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{UNITE[d.genre]}</span></label>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{AIDE[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}><div>{CORRIGE[d.genre]}</div></VoirCorrection>
  </div>);
  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Moteur</strong> : caractéristique supposée droite, valeurs choisies (40 N·m à l’arrêt, 150 rad/s à vide).</li>
      <li><strong>Charge</strong> : couple résistant supposé constant, comme un treuil qui soulève une charge.</li>
      <li><strong>Régime permanent</strong> : le démarrage n’est pas étudié ; les pertes mécaniques sont négligées.</li>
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
        .ro-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ro-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ro-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ro-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ro-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ro-ex > *, .ro-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Faire tourner : moment d’une force et moteur</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment une force fait-elle tourner, et à quelle vitesse tourne un moteur chargé ?</div>
      {!enExplore && <div className="ro-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={SUIVIS[d.genre]}/></div> : <div/>}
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
            <li>Pour quelle charge la puissance fournie est-elle la plus grande ?</li>
            <li>Que se passe-t-il si la charge demande 40 N·m ?</li>
            <li>Pourquoi les poignées de porte sont-elles loin des gonds ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_M}{F_V}{F_P}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
