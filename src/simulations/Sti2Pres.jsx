import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces } from "./Sti1ForcesScenes";
import * as M from "./sti2PresModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneAppui, SceneCuve, SceneHublot, SceneManometre, CartePression, CarteHydro, CarteAbsolue } from "./Sti2PresScenes";

// ====================================================
// SIM 500 — « Sous pression » (terminale STI2D, « Énergie mécanique » : force pressante, statique des fluides).
//  Capacités et modèle : en-tête de sti2PresModele.js.
//  Notations : F (force, N), S (surface, m²), p (pression, Pa), h (profondeur, m), ρ (masse volumique, kg/m³), g (N/kg).
// ====================================================
const { NB, nbf, APPUIS, LIQUIDES, POIDS, pression, relative, absolue, forcePressante } = M;
const SIM_ID = 500, CLE = 'sti2-pres-p1';
declarerDefis(SIM_ID, [['pression', 'Pression d’appui'], ['profondeur', 'Pression en profondeur'], ['absolue', 'Pression absolue'], ['force', 'Force pressante']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_F = <Formule><mi>p</mi><mo>=</mo><mfrac><mi>F</mi><mi>S</mi></mfrac></Formule>;
const F_H = <Formule><mi>Δp</mi><mo>=</mo><mi>ρ</mi><mo>×</mo><mi>g</mi><mo>×</mo><mi>h</mi></Formule>;
const F_FS = <Formule><mi>F</mi><mo>=</mo><mi>p</mi><mo>×</mo><mi>S</mi></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-ps) { max-height: 46vh; } [data-scene-haut] .sp-ps svg { max-height: 40vh; } }';

export function SimulationPressionSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviH, noterH] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi(), [suiviF, noterF] = useCompteurDefi();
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
  const [appui, setAppui] = useState('chaussures'), [prof, setProf] = useState(2), [vus, setVus] = useState(false);
  const ETAPES = [
    { id: 'neige', titre: 'Marcher dans la neige',
      texte: <>La même personne essaie des appuis différents. Essayez les raquettes.
        {rangee(Object.entries(APPUIS).map(([k, a]) => bouton(k, appui === k, () => { setAppui(k); if (k !== 'chaussures') setVus(true); }, a.nom)))}</>,
      tache: { type: 'action', ok: vus, consigne: vus ? 'La surface d’appui est plus grande : on s’enfonce moins.' : 'Choisissez un autre appui que les chaussures.' } },
    { id: 'pression', titre: 'La pression',
      texte: <>Le poids <strong>F = 700{NB}N</strong> appuie sur une surface <strong>S = 0,035{NB}m²</strong> avec des chaussures.{F_F}</>,
      tache: { type: 'num', q: 'Pression sur la neige', unite: 'Pa', vrai: 20000, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Divisez la force par la surface.',
        calcul: () => ['p = frac(F|S)', 'p = frac(700 N|0,035 m²) = 20 000 Pa'], pieges: [[24.5, 'On divise, on ne multiplie pas.'], [2000, 'Vérifiez la virgule : S = 0,035 m².']],
        expl: 'La pression est la force par unité de surface.', indice: '700 divisé par 0,035.' } },
    { id: 'raquettes', titre: 'Avec des raquettes',
      retenirTitre: 'Force pressante', retenir: <CartePression/>,
      texte: <>Les raquettes ont une surface <strong>dix fois plus grande</strong> que les chaussures.</>,
      tache: { type: 'qcm', q: 'La pression sur la neige est :', ordreFixe: true, bonne: 1, options: ['dix fois plus forte', 'dix fois plus faible', 'égale à avant'],
        expl: 'À force égale, la pression diminue quand la surface augmente.', indice: 'p = F divisée par S.' } },
    { id: 'capteur', titre: 'Descendre dans l’eau',
      texte: <>Un capteur descend dans une cuve. Faites-le descendre.
        {rangee([2, 10, 20].map(x => bouton(x, prof === x, () => setProf(x), `${x} m`)))}</>,
      tache: { type: 'action', ok: prof >= 10, consigne: prof >= 10 ? 'Plus on descend, plus la pression augmente.' : 'Descendez au moins à 10 m.' } },
    { id: 'hydro', titre: 'La loi de l’hydrostatique',
      texte: <>Eau : <strong>ρ = 1 000{NB}kg/m³</strong>, <strong>g = 9,81{NB}N/kg</strong>. La différence de pression avec la surface est :{F_H}</>,
      tache: { type: 'num', q: 'Différence de pression à 10 m de profondeur', unite: 'Pa', vrai: 98100, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Multipliez les trois valeurs.',
        calcul: () => ['Δp = ρ × g × h', 'Δp = 1 000 × 9,81 × 10 = 98 100 Pa'], pieges: [[9810, 'N’oubliez pas la profondeur de 10 m.'], [10000, 'N’oubliez pas g = 9,81.']],
        expl: '98 100 Pa, soit environ 1 bar tous les 10 m.', indice: '1 000 × 9,81 × 10.' } },
    { id: 'forme', titre: 'La forme du récipient',
      retenirTitre: 'Hydrostatique', retenir: <CarteHydro/>,
      texte: <>Voici un récipient évasé, rempli à la même profondeur.</>,
      tache: { type: 'qcm', q: 'À 10 m de profondeur, la pression est :', ordreFixe: true, bonne: 2, options: ['plus forte à cause du volume', 'plus faible qu’avant', 'la même qu’avant'],
        expl: 'La pression dépend de la profondeur, du liquide et de g, pas de la forme ni de la quantité.', indice: 'Regardez la formule : que faut-il changer ?' } },
    { id: 'absolue', titre: 'Absolue ou relative ?',
      texte: <>La <strong>pression absolue</strong> compte aussi l’air au-dessus de l’eau : environ <strong>100 000{NB}Pa</strong>. La pression <strong>relative</strong> ne compte que l’écart avec l’air.</>,
      tache: { type: 'num', q: 'Pression absolue à 10 m (écart calculé : 98 100 Pa)', unite: 'Pa', vrai: 198100, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Ajoutez la pression de l’air.',
        calcul: () => ['p absolue = p atmosphérique + Δp', 'p = 100 000 + 98 100 = 198 100 Pa'], pieges: [[1900, 'On additionne, on ne soustrait pas.'], [98100, 'Il manque l’air au-dessus de l’eau.']],
        expl: 'À 10 m, la pression absolue vaut environ 2 bar.', indice: '100 000 + 98 100.' } },
    { id: 'pneu', titre: 'Le manomètre d’un pneu',
      retenirTitre: 'Absolue et relative', retenir: <CarteAbsolue/>,
      texte: <>Le manomètre d’un pneu indique <strong>2,2{NB}bar</strong> : c’est une pression relative.</>,
      tache: { type: 'qcm', q: 'La pression absolue dans le pneu vaut :', ordreFixe: true, bonne: 0, options: ['environ 3,2 bar', 'environ 2,2 bar', 'environ 1,2 bar'],
        expl: 'On ajoute la pression atmosphérique, environ 1 bar.', indice: 'absolue = relative + atmosphérique.' } },
    { id: 'hublot', titre: 'La force sur un hublot',
      texte: <>Un engin est à 30{NB}m sous l’eau. L’air à l’intérieur est à la pression de l’atmosphère : l’écart de pression sur le hublot vaut <strong>294 300{NB}Pa</strong>. Sa surface est <strong>0,050{NB}m²</strong>.{F_FS}</>,
      tache: { type: 'num', q: 'Force pressante sur le hublot', unite: 'N', vrai: 14715, tol: 0.02, affiche: v => nbf(v, 0), aide: 'Multipliez la pression par la surface.',
        calcul: () => ['F = p × S', 'F = 294 300 × 0,050 = 14 715 N'], pieges: [[5886000, 'On multiplie par la surface, on ne divise pas.'], [1471500, 'La surface est 0,050 m².']],
        expl: 'Presque 15 000 N, le poids d’une voiture : le hublot doit être épais.', indice: '294 300 × 0,050.' } },
    { id: 'barrage', titre: 'Le mur d’un barrage',
      texte: <>Le mur d’un barrage retient un lac.</>,
      tache: { type: 'qcm', q: 'Pourquoi est-il plus épais en bas ?', ordreFixe: true, bonne: 1, options: ['l’eau du fond est plus lourde', 'la pression augmente en bas', 'le mur est chauffé en bas'],
        expl: 'La pression augmente avec la profondeur, la force sur le mur aussi.', indice: 'Δp = ρ g h.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>p = F sur S : à force égale, une grande surface répartit{NB};</li><li>Δp = ρ × g × h, quelle que soit la forme{NB};</li><li>pression absolue = relative + atmosphérique.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : changez de liquide et descendez.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-ps"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'neige') return boite(<SceneAppui appui={appui} cacheP etroit={etroit}/>);
    if (idE === 'pression') return boite(<SceneAppui appui="chaussures" cacheP={!reussi} etroit={etroit}/>);
    if (idE === 'raquettes') return boite(<SceneAppui appui="raquettes" cacheP={!reussi} etroit={etroit}/>);
    if (idE === 'capteur') return boite(<SceneCuve h={prof} etroit={etroit}/>);
    if (idE === 'hydro') return boite(<SceneCuve h={10} cacheP={!reussi} etroit={etroit}/>);
    if (idE === 'forme') return boite(<SceneCuve h={10} forme="evasee" cacheP={!reussi} etroit={etroit}/>);
    if (idE === 'absolue') return boite(<SceneCuve h={10} absolu cacheP={!reussi} etroit={etroit}/>);
    if (idE === 'pneu') return boite(<SceneManometre bar={2.2} etroit={etroit}/>);
    if (idE === 'hublot') return boite(<SceneHublot h={30} S={0.05} cacheF={!reussi} etroit={etroit}/>);
    return boite(<SceneCuve h={30} etroit={etroit}/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('cuve'), [h, setH] = useState(5), [liq, setLiq] = useState('eau'), [abs, setAbs] = useState(false), [ap, setAp] = useState('chaussures'), [S, setS] = useState(0.05);
  const rho = LIQUIDES[liq].rho;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['cuve', 'La profondeur'], ['appui', 'L’appui'], ['hublot', 'Le hublot']]} onChange={setVue}/></div>
      {vue === 'cuve' && <div className="ps-ex">
        <div className="ps-col"><div><SceneCuve h={h} liquide={liq} absolu={abs} etroit={etroit}/></div></div>
        <div className="ps-col">{curseur('Profondeur', h, 0, 40, 1, setH, 'm')}
          <div><div style={{ ...lbl, fontWeight: 700 }}>Liquide</div>{rangee(Object.entries(LIQUIDES).map(([k, l]) => bouton(k, liq === k, () => setLiq(k), l.nom)))}</div>
          <div><div style={{ ...lbl, fontWeight: 700 }}>Pression affichée</div>{rangee([bouton('r', !abs, () => setAbs(false), 'relative'), bouton('a', abs, () => setAbs(true), 'absolue')])}</div>
          {grille([puce('relative', `${nbf(relative(h, rho), 0)}${NB}Pa`, BLEU), puce('absolue', `${nbf(absolue(h, rho), 0)}${NB}Pa`, ORANGE)])}</div>
      </div>}
      {vue === 'appui' && <div className="ps-ex">
        <div className="ps-col"><div><SceneAppui appui={ap} etroit={etroit}/></div></div>
        <div className="ps-col"><div><div style={{ ...lbl, fontWeight: 700 }}>Appui</div>{rangee(Object.entries(APPUIS).map(([k, a]) => bouton(k, ap === k, () => setAp(k), a.nom)))}</div>
          {grille([puce('surface', `${nbf(APPUIS[ap].S, 3)}${NB}m²`), puce('pression', `${nbf(pression(POIDS, APPUIS[ap].S), 0)}${NB}Pa`, ORANGE)])}</div>
      </div>}
      {vue === 'hublot' && <div className="ps-ex">
        <div className="ps-col"><div><SceneHublot h={h} S={S} etroit={etroit}/></div></div>
        <div className="ps-col">{curseur('Profondeur', h, 0, 40, 1, setH, 'm')}{curseur('Surface du hublot', S, 0.01, 0.2, 0.01, setS, 'm²')}
          {grille([puce('écart de pression', `${nbf(relative(h), 0)}${NB}Pa`, BLEU), puce('force', `${nbf(forcePressante(relative(h), S), 0)}${NB}N`, ORANGE)])}</div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('pression');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const ONGLETS = [['pression', 'Appui'], ['profondeur', 'Profondeur'], ['absolue', 'Manomètre'], ['force', 'Force']];
  const NOTER = { pression: noterA, profondeur: noterH, absolue: noterB, force: noterF };
  const SUIVIS = { pression: suiviA, profondeur: suiviH, absolue: suiviB, force: suiviF };
  const RATE = { pression: 'Divisez la force par la surface.', profondeur: 'Multipliez ρ, g et h.', absolue: 'Ajoutez 1 bar à la pression relative.', force: 'Multipliez la pression par la surface.' };
  const UNITE = { pression: 'Pa', profondeur: 'Pa', absolue: 'bar', force: 'N' };
  const AIDE = { pression: F_F, profondeur: F_H, absolue: <>absolue = relative + environ 1 bar</>, force: F_FS };
  const ENONCE = !d ? {} : {
    pression: <>Une force de <strong>{d.F}{NB}N</strong> appuie sur <strong>{nbf(d.S || 0)}{NB}m²</strong>. Quelle pression, en Pa ?</>,
    profondeur: <>Dans l’eau (ρ = 1 000{NB}kg/m³, g = 9,81{NB}N/kg), quel écart de pression à <strong>{d.h}{NB}m</strong> de profondeur, en Pa ?</>,
    absolue: <>Un manomètre indique <strong>{nbf(d.bar || 0)}{NB}bar</strong> (relative). Quelle pression absolue, en bar ?</>,
    force: <>Une pression de <strong>{nbf(d.p || 0, 0)}{NB}Pa</strong> agit sur <strong>{nbf(d.S || 0)}{NB}m²</strong>. Quelle force, en N ?</>,
  };
  const CORRIGE = !d ? {} : {
    pression: <>p = {d.F} divisé par {nbf(d.S || 0)} = {nbf(d.vrai, 0)} Pa</>, profondeur: <>Δp = 1 000 × 9,81 × {d.h} = {nbf(d.vrai, 0)} Pa</>,
    absolue: <>p = {nbf(d.bar || 0)} + 1 = {nbf(d.vrai)} bar</>, force: <>F = {nbf(d.p || 0, 0)} × {nbf(d.S || 0)} = {nbf(d.vrai, 0)} N</>,
  };
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'pression') return <SceneAppui F={d.F} S={d.S} cacheP etroit={etroit}/>;
    if (d.genre === 'profondeur') return <SceneCuve h={d.h} cacheP={!gagne} etroit={etroit}/>;
    if (d.genre === 'absolue') return <SceneManometre bar={d.bar} etroit={etroit}/>;
    return <SceneHublot h={null} S={d.S} cacheF etroit={etroit}/>;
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
      <li><strong>Liquide</strong> au repos et incompressible ; pression atmosphérique arrondie à 100 000 Pa.</li>
      <li><strong>Surfaces</strong> des appuis : ordres de grandeur choisis pour la situation.</li>
      <li><strong>Hublot</strong> : supposé petit devant la profondeur, la pression y est la même partout.</li>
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
        .ps-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ps-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ps-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ps-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ps-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ps-ex > *, .ps-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Sous pression : surfaces, profondeur et manomètres</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi des raquettes, et pourquoi un sous-marin a-t-il des hublots si épais ?</div>
      {!enExplore && <div className="ps-l1">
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
            <li>À quelle profondeur la pression relative vaut-elle environ 1 bar ?</li>
            <li>La pression à 10 m est-elle la même dans l’huile et dans l’eau de mer ?</li>
            <li>Que devient la force sur le hublot si sa surface double ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_F}{F_H}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
