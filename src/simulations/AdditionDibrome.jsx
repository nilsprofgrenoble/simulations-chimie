// Addition de Br₂ sur un alcène (BTS) : ion bromonium, addition anti, stéréospécificité.
import { useState, useEffect, useMemo, useRef, lazy, Suspense } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, LigneMesure, ARetenir, avecIndices, fmt, lireNombre, proche, IndiceDefi } from "../commun";
import { Pic } from "../Pictos";
import { puces } from "./Travail";
import { FTest, FBromonium, FAnti, FRacemique, FMeso, FBilanBr } from "./BrSchemas";
import { ALCENES, activiteOptique } from "./brModele";
import MolVivante from "./MolVivante";
import BrMeca2D from "./BrMeca2D";
import { AnimAddition } from "./AnimAddition";
import { scenesBr, lettresDessin } from "./brVivant";
import { etat as etat3D } from "./br3dModele";
import { OngletsVue, BarreLecture, ProfilEnergie } from "./ongletsSim";

// Vue 3D (three.js), chargée à la demande : le pont bromonium et l'attaque anti vus dans l'espace
const Br3D = lazy(() => import("./Br3D"));
// Allure qualitative du profil (deux étapes, ion bromonium intermédiaire) : pas de valeurs numériques
const PROFIL_BR = [['réactifs', 0], ['ET₁', 55], ['bromonium', 25], ['ET₂', 45], ['produit', -70]];

const EQUATION = { Z: 'CH₃CH=CHCH₃ + Br₂ → CH₃CHBrCHBrCH₃', E: 'CH₃CH=CHCH₃ + Br₂ → CH₃CHBrCHBrCH₃', cyclo: 'C₆H₁₀ + Br₂ → C₆H₁₀Br₂ (1,2-dibromocyclohexane)' };

const SIM_ID = 96;
declarerDefis(SIM_ID, [['principal', 'Addition du dibrome']]);
const NOIR = '#0f172a', BRUN = '#9a3412', BLEU = '#1d4ed8', ROUGE = '#dc2626';

function etat(u) {
  if (u < 0.35) return <>Le dibrome Br₂, <strong>polarisable</strong>, s'approche de la double liaison C=C, riche en électrons (nucléophile). La molécule Br–Br se polarise.</>;
  if (u < 0.55) return <><strong>Étape 1</strong> : le doublet π attaque Br (δ+) ; Br⁻ part. Il se forme l'<strong>ion bromonium</strong> : un pont Br⁺ à trois chaînons, d'un seul côté du plan de l'alcène.</>;
  return <><strong>Étape 2</strong> : Br⁻ attaque l'un des deux carbones par la <strong>face opposée</strong> au pont, en repoussant le pont (comme une SN2 intramoléculaire). Les deux Br se retrouvent de part et d'autre du plan : <strong>addition anti</strong>.</>;
}

// ── Parcours guidé ──
function etapesGuide(st, regler) {
  const { alc } = st;
  const ici = k => ({ type: 'action', ok: alc === k, faire: () => regler(k), label: 'Le faire pour moi', consigne: `Choisis ${ALCENES[k].nom}.`, indice: 'Utilise le menu « Alcène ».' });
  return [
    { titre: 'Le test au dibrome', texte: <>L'eau de dibrome est <strong>brune</strong>. Mélangée à un alcène, elle se <strong>décolore</strong> : les doubles liaisons C=C réagissent avec Br₂ par addition, et il ne reste plus de dibrome coloré.</>,
      tache: { type: 'qcm', q: 'On ajoute de l’eau de dibrome à un composé, elle se décolore aussitôt. Ce composé contient probablement …', options: ['Une double liaison C=C', 'Seulement des liaisons simples C–C et C–H', 'Un groupe hydroxyle –OH'], bonne: 0, indice: 'Br₂ s’additionne sur la double liaison : il disparaît du mélange.', expl: <>Br₂ s'additionne sur C=C : le dibrome est consommé et la couleur brune disparaît. C'est un <strong>test caractéristique des alcènes</strong>.</> } },
    { titre: 'Le (Z)-but-2-ène', texte: <>Place-toi sur un alcène simple : le <strong>(Z)-but-2-ène</strong>, où les deux CH₃ sont du même côté de la double liaison.</>,
      retenirTitre: 'À RETENIR : LE TEST AU DIBROME',
      retenir: <>
        <FTest/>
        {puces(<>L’eau de dibrome est <strong>brune</strong> ; elle se <strong>décolore</strong> en présence d’une double liaison C=C : Br₂ s’additionne et il n’en reste plus.</>, <>Elle reste brune avec un composé à liaisons simples seulement : le test révèle une <strong>double liaison C=C</strong> (les alcanes ne décolorent pas l’eau de dibrome).</>)}
      </>,
      tache: ici('Z') },
    { titre: 'Un pont bromonium', texte: <>Lance l'animation, puis ouvre l'onglet <strong>Mécanisme en 3D</strong> (fais tourner la molécule pour voir l'alcène de côté). Br₂ ne se fixe pas simplement sur un carbone : le doublet π attaque Br et forme un <strong>pont à trois chaînons</strong>, l'ion bromonium, qui est un intermédiaire.</>,
      tache: { type: 'qcm', q: 'Pourquoi le pont bromonium est-il formé d’un seul côté du plan de l’alcène ?', options: ['Br₂ arrive par une face de l’alcène : le pont se forme de ce côté', 'Br⁺ traverse le plan de l’alcène et forme le pont des deux côtés', 'Les deux Br s’additionnent en même temps sur les deux faces de l’alcène'], bonne: 0, indice: 'Br₂ s’approche de la liaison π par le haut ou par le bas.', expl: <>Br₂ s'approche de la double liaison par <strong>une face</strong> : Br⁺ forme le pont de ce côté, et Br⁻ part. Cela décide de la suite : une face est occupée, l'autre est libre.</> } },
    { titre: 'L’attaque de Br⁻', texte: <>Dans la seconde étape, Br⁻ ouvre le pont. Avance jusqu’à l’ion bromonium, puis fais glisser Br⁻ vers un carbone : essaie du côté du pont, puis de la face opposée.</>,
      retenirTitre: 'À RETENIR : L’ION BROMONIUM',
      retenir: <>
        <FBromonium/>
        {puces(<><strong>Étape 1</strong> : le doublet π de C=C attaque Br₂ ; un <strong>pont à trois chaînons</strong>, l’ion bromonium, se forme sur <strong>une face</strong> de l’alcène, et Br⁻ est libéré.</>, <>Le bromonium est un <strong>intermédiaire</strong> : il n’est pas isolé, la seconde étape le consomme.</>)}
      </>,
      tache: { type: 'qcm', q: 'Par quelle face Br⁻ attaque-t-il l’ion bromonium ?', options: ['Par la face opposée au pont (attaque « par l’arrière »)', 'Par la même face que le pont, du côté où Br⁺ s’est fixé', 'Indifféremment, par l’une ou l’autre face du plan de l’alcène'], bonne: 0, indice: 'Comparer avec la SN2 : le nucléophile attaque du côté opposé au groupe partant.', expl: <>Br⁻ attaque <strong>par l'arrière</strong>, du côté opposé au pont, qui joue le rôle de groupe partant. Les deux Br sont donc de part et d'autre du plan de l'ancienne double liaison : <strong>addition anti</strong>.</> } },
    { titre: 'Combien de produits avec le (Z) ?', texte: <>Br⁻ peut ouvrir le pont sur l’un ou l’autre des deux carbones, avec la <strong>même probabilité</strong>. Change le carbone attaqué dans la simulation et observe les lettres R et S du produit.</>,
      retenirTitre: 'À RETENIR : L’ADDITION ANTI',
      retenir: <>
        <FAnti/>
        {puces(<><strong>Étape 2</strong> : Br⁻ ouvre le pont en attaquant un carbone par la face <strong>opposée</strong> (comme une SN2, le pont joue le rôle de groupe partant).</>, <>Les deux Br se retrouvent de part et d’autre du plan : addition <strong>anti</strong>.</>)}
      </>,
      tache: { type: 'qcm', q: 'Quel est le produit de l’addition de Br₂ sur le (Z)-but-2-ène ?', options: ['Un mélange racémique de (2R,3R)- et (2S,3S)-dibromobutane', 'Le composé méso (2R,3S)-2,3-dibromobutane, achiral', 'Un seul énantiomère (2R,3R)-2,3-dibromobutane pur'], bonne: 0, indice: 'Les deux carbones du pont sont attaqués avec la même probabilité.', expl: <>Selon le carbone attaqué, on obtient (2R,3R) ou (2S,3S), en proportions égales : un <strong>racémique</strong>, sans pouvoir rotatoire.</> } },
    { titre: 'Le (E)-but-2-ène', texte: <>Change d'alcène : le <strong>(E)-but-2-ène</strong> a ses deux CH₃ de part et d'autre de la double liaison.</>,
      retenirTitre: 'À RETENIR : LE MÉLANGE RACÉMIQUE',
      retenir: <>
        <FRacemique/>
        {puces(<><strong>Énantiomères</strong> : images l’un de l’autre dans un miroir, non superposables.</>, <><strong>Racémique</strong> : mélange en proportions égales de deux énantiomères, sans pouvoir rotatoire.</>)}
      </>,
      tache: ici('E') },
    { titre: 'Stéréospécificité', texte: <>La même addition anti, appliquée à l'autre stéréoisomère, donne un produit <strong>différent</strong> : on dit que la réaction est <strong>stéréospécifique</strong>.</>,
      tache: { type: 'qcm', q: 'Quel est le produit de l’addition de Br₂ sur le (E)-but-2-ène ?', options: ['Le composé méso (2R,3S)-2,3-dibromobutane', 'Un mélange racémique de (2R,3R) et (2S,3S)', 'Un mélange des trois stéréoisomères possibles'], bonne: 0, indice: 'Les deux faces donnent ici le même composé : il possède un plan de symétrie.', expl: <>L'addition anti sur le (E) donne le composé <strong>méso</strong>, quels que soient la face et le carbone attaqués : il possède un plan de symétrie, donc aucune activité optique et un seul produit.</> } },
    { titre: 'Le cyclohexène', texte: <>Sur un alcène cyclique, la même règle s'applique : les deux Br sont de part et d'autre du plan du cycle.</>,
      retenirTitre: 'À RETENIR : LE COMPOSÉ MÉSO ET LA STÉRÉOSPÉCIFICITÉ',
      retenir: <>
        <FMeso/>
        {puces(<><strong>Méso</strong> : molécule à plan de symétrie malgré ses carbones asymétriques : achirale, sans activité optique.</>, <><strong>Stéréospécifique</strong> : chaque stéréoisomère de départ donne un stéréoisomère d’arrivée différent.</>)}
      </>,
      tache: ici('cyclo') },
    { titre: 'Cis ou trans ?', texte: <>Compare la configuration relative des deux Br.</>,
      tache: { type: 'qcm', q: 'Quel stéréoisomère de 1,2-dibromocyclohexane obtient-on ?', options: ['Le trans (racémique de (1R,2R) et (1S,2S))', 'Le cis (méso)', 'Un mélange de cis et de trans à parts égales'], bonne: 0, indice: 'Addition anti : les deux Br sont de part et d’autre du cycle.', expl: <>L'addition anti place les deux Br de part et d'autre du plan moyen du cycle : on obtient le <strong>trans</strong>, racémique.</> } },
    { titre: 'Le bilan', texte: <>Tu sais prévoir le produit de l'addition de Br₂ sur un alcène.</>,
      retenirTitre: 'À RETENIR : PRÉVOIR LE PRODUIT',
      retenir: <>
        <FBilanBr/>
        {puces(<>L’eau de dibrome est décolorée par les alcènes : test de la double liaison.</>, <>Mécanisme en deux étapes : <strong>ion bromonium</strong> (pont), puis ouverture par Br⁻ <strong>par la face opposée</strong>.</>, <><strong>Addition anti</strong>, donc stéréospécifique : un stéréoisomère de départ différent donne un produit différent.</>)}
      </> },
  ];
}

function alea(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function defi(seed = Math.floor(Math.random() * 1e9)) {
  const r = alea(seed), cle = ['cyclo', 'Z', 'E'][Math.floor(r() * 3)], A = ALCENES[cle];
  const Q = [
    { id: 'inter', type: 'qcm', q: `Le ${A.nom} réagit avec Br₂. Quel intermédiaire se forme dans la première étape ?`, options: ['Un carbocation secondaire', 'Un ion bromonium (pont)', 'Un radical'], bonne: 1, detail: 'Br₂ polarisé forme un pont Br⁺ avec la double liaison : l\'ion bromonium.' },
    { id: 'config', type: 'qcm', q: 'Comment les deux atomes de brome se placent-ils par rapport au plan de l’ancienne double liaison ?', options: ['Du même côté (addition syn)', 'De part et d’autre (addition anti)', 'Les deux orientations en parts égales'], bonne: 1, detail: 'Br⁻ attaque la face opposée au pont : addition anti.' },
    { id: 'produit', type: 'qcm', q: `Quel est le résultat stéréochimique pour le ${A.nom} ?`, options: ['Un mélange racémique', 'Un composé méso', 'Un seul énantiomère pur'], bonne: A.resultat === 'racémique' ? 0 : 1, detail: A.resultat === 'racémique' ? `Les deux carbones du pont donnent chacun un énantiomère : racémique ${A.descripteurs.join(' + ')}.` : 'Les deux attaques donnent le même composé méso (plan de symétrie).' },
    { id: 'nb', type: 'num', q: `Combien de stéréoisomères différents obtient-on à partir du ${A.nom} (en comptant toutes les attaques possibles) ?`, unite: '', vrai: A.nbStereo, tol: 0.02, detail: `${A.nbStereo} : ${A.descripteurs.join(' et ')}.` },
  ];
  return { Q, reps: {}, verifie: false, cle };
}
const INDICE_Q = { inter: 'Le doublet π attaque Br et un pont à trois chaînons se forme.', config: 'Br⁻ attaque du côté opposé au pont.', produit: 'L’attaque de l’un ou de l’autre carbone donne-t-elle le même produit ?', nb: 'Compte les stéréoisomères distincts : un racémique en compte deux, un méso un seul.' };

const hypotheses = (
  <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, fontSize: 14 }}>
    <li>Les résultats stéréochimiques sont ceux du modèle classique de l'<strong>ion bromonium</strong>, qui explique l'addition anti observée.</li>
    <li>Br₂ arrive par l'une ou l'autre face de l'alcène, et Br⁻ attaque l'un ou l'autre carbone du pont, avec la <strong>même probabilité</strong> (pas de substituant chiral, pas de catalyseur).</li>
    <li>L'animation est un <strong>dessin en perspective schématique</strong> : elle ne représente pas les orbitales, et les positions des atomes sont interpolées.</li>
    <li>Dans l'eau de dibrome, l'eau peut elle-même ouvrir le pont et donner une halogénohydrine ; la simulation ne traite que l'addition de Br⁻.</li>
  </ul>
);

export function SimulationAdditionDibrome() {
  const [mode, setMode] = useState(() => modeOuverture('br-guide-v1'));
  useSignalerMode(mode);
  const [suiviDefi, noterDefi] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant('br-guide-v1', { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [alc, setAlc] = useState('Z');
  const [face, setFace] = useState('dessus');
  const [att, setAtt] = useState('C3');
  const [u, setU] = useState(0);
  const arret = useRef(1); // la lecture lancée en déposant Br₂ s’arrête à l’ion bromonium
  const [onglet, setOnglet] = useState('papier');
  const [lecture, setLecture] = useState(false);
  const [df, setDf] = useState(() => defi());
  const [hypoOuv, setHypoOuv] = useState(false);
  const A = ALCENES[alc];
  const regler = k => { setAlc(k); setU(0); setLecture(false); };

  useEffect(() => {
    if (!lecture) return;
    let raf, t0 = null, u0 = u >= 0.999 ? 0 : u;
    const pas = ts => {
      if (t0 === null) t0 = ts;
      const fin = u0 < arret.current ? arret.current : 1, nv = Math.min(fin, u0 + (ts - t0) / 6000);
      setU(nv);
      if (nv >= fin) { arret.current = 1; setLecture(false); return; }
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [lecture]);   // eslint-disable-line react-hooks/exhaustive-deps

  const etapes = etapesGuide({ alc }, regler);
  const finParcours = guide.etape >= etapes.length;
  const juste = k => k.type === 'num' ? proche(lireNombre(df.reps[k.id] ?? ''), k.vrai, k.tol) : df.reps[k.id] === k.bonne;
  const menu = { fontSize: 14, padding: '6px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: 'white', color: KIT.txt, width: '100%' };
  const fini = u >= 0.999;
  const lettres = lettresDessin(alc, face, att);
  const enantio = A.resultat === 'racémique' ? A.descripteurs[lettres[0] === 'R' ? 0 : 1] : A.descripteurs[0];
  // carbone que la vue 3D doit attaquer pour montrer le même stéréoisomère que le dessin
  const ca3D = ['C3', 'C2'].find(c => etat3D(alc, face, 1, false, c).lettres.join() === lettres.join()) || att;
  const scenes = useMemo(() => scenesBr(alc, face, att), [alc, face, att]);
  const etape1 = u < 0.5;
  const nomC = c => (alc === 'cyclo' ? (c === 'C2' ? 'carbone 1 (à gauche)' : 'carbone 2 (à droite)') : c === 'C2' ? 'carbone 2 (à gauche)' : 'carbone 3 (à droite)');
  // Br₂ ou Br⁻ lâché au bon endroit : la réaction repart de là
  const deposer = (id, v) => {
    if (etape1) { setFace(v.face); arret.current = 0.5; setU(0.001); setLecture(true); }
    else { setAtt(id); arret.current = 1; setU(0.501); setLecture(true); }
  };

  const visuel = (
    <div style={{ flex: '1 1 380px', minWidth: 280, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt }}>Alcène
          <select value={alc} onChange={e => regler(e.target.value)} style={menu} aria-label="Alcène">
            {Object.values(ALCENES).map(a => <option key={a.cle} value={a.cle}>{a.nom}</option>)}</select></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ flex: '1 1 150px', fontSize: 13.5, fontWeight: 700, color: KIT.txt }}>Br₂ arrive par
            <select value={face} onChange={e => { setFace(e.target.value); setU(0); setLecture(false); }} style={menu} aria-label="Face attaquée par Br₂">
              <option value="dessus">la face supérieure</option><option value="dessous">la face inférieure</option></select></label>
          <label style={{ flex: '1 1 150px', fontSize: 13.5, fontWeight: 700, color: KIT.txt }}>Br⁻ attaque le
            <select value={att} onChange={e => { setAtt(e.target.value); setU(u >= 0.5 ? 0.5 : u); setLecture(false); }} style={menu} aria-label="Carbone attaqué par Br⁻">
              <option value="C2">{nomC('C2')}</option><option value="C3">{nomC('C3')}</option></select></label>
        </div>
      </div>
      <OngletsVue onglets={[['papier', 'Écriture sur papier'], ['meca', 'Molécules à manipuler'], ['persp', 'Perspective (plan de l’alcène)'], ['3d', 'Mécanisme en 3D (dans l’espace)']]} actif={onglet} onChange={setOnglet} />
      {onglet === 'papier' && <BrMeca2D alc={alc} face={face} syn={false} u={u} ca={ca3D} />}
      {onglet === 'persp' && <AnimAddition alc={alc} re="Br2" u={u} face={face} />}
      {onglet === 'meca' && (<>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, lineHeight: 1.5 }}>{EQUATION[alc]}</div>
        <MolVivante key={`${alc}-${etape1}`} def={etape1 ? scenes.e1 : scenes.e2} temps={etape1 ? u / 0.5 : (u - 0.5) / 0.5} marquer fleches lecture={false}
          manipulable={!lecture && (u === 0 || u === 0.5)} onChoisir={deposer}
          invite={etape1 ? 'À vous : faites glisser Br₂ au-dessus ou au-dessous de la double liaison.' : 'À vous : faites glisser Br⁻ jusqu’à l’un des deux carbones du pont.'}
          aria={`Addition de Br₂ sur le ${A.nom}, atome par atome : ${etape1 ? 'formation de l’ion bromonium' : 'ouverture du pont par Br⁻'}.`} />
        <div style={{ textAlign: 'center', fontSize: 13, color: KIT.txt2 }}>Trait en coin : vers vous ; hachures : vers l’arrière.{alc === 'cyclo' ? ' Les deux CH₂ sont reliés par le cycle (non dessiné).' : ''}</div>
      </>)}
      {onglet === '3d' && <Suspense fallback={<div style={{ padding: 16, fontSize: 14, textAlign: 'center' }}>Chargement de la 3D…</div>}><Br3D alc={alc} face={face} syn={false} u={u} ca={ca3D} /></Suspense>}
      <BarreLecture lecture={lecture} setLecture={setLecture} u={u} setU={setU} />
      <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt, lineHeight: 1.55 }} aria-live="polite">{etat(u)}</div>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Profil d’énergie (allure qualitative, sans valeurs)</div>
      <ProfilEnergie pts={PROFIL_BR} valeurs={false} couleur="#9a3412" u={u} aria="Profil d'énergie qualitatif de l'addition de Br₂ : deux états de transition, ion bromonium intermédiaire" />
      {fini && <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>
        Produit : <strong>{A.produit}</strong>. Les deux Br sont de part et d'autre du plan : addition <strong>anti</strong>.
        {A.resultat === 'racémique' ? <> Cette attaque donne l'énantiomère <strong>{enantio}</strong> ; l'attaque de l'autre carbone donne l'autre énantiomère, en proportion égale : <strong>mélange racémique</strong>.</> : <> Quels que soient la face et le carbone attaqués, on obtient le même composé <strong>méso {A.descripteurs[0]}</strong>.</>}
      </div>}
    </div>
  );

  const voletDefi = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.6 }}>Alcène de ce défi : <strong>{ALCENES[df.cle].nom}</strong>. <button onClick={() => regler(df.cle)} style={stylePetitBouton(false, '#b45309')}>Choisir cet alcène</button></div>
      {df.Q.map((k, i) => {
        const ok = juste(k);
        return (
          <div key={k.id} style={{ borderLeft: `3px solid ${df.verifie ? (ok ? '#16a34a' : '#dc2626') : KIT.bord}`, paddingLeft: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{i + 1}. {avecIndices(k.q)}</div>
            <IndiceDefi cache={df.verifie && ok}>{avecIndices(INDICE_Q[k.id])}</IndiceDefi>
            {k.type === 'qcm' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {k.options.map((o, j) => (
                  <button key={j} onClick={() => setDf(d => ({ ...d, verifie: false, reps: { ...d.reps, [k.id]: j } }))}
                    style={{ textAlign: 'left', fontSize: 13.5, padding: '6px 10px', borderRadius: 8, cursor: 'pointer',
                      border: `1.5px solid ${df.reps[k.id] === j ? '#0284c7' : KIT.bord}`, background: df.reps[k.id] === j ? '#e0f2fe' : 'white', color: KIT.txt }}>{o}</button>))}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input value={df.reps[k.id] ?? ''} onChange={e => setDf(d => ({ ...d, verifie: false, reps: { ...d.reps, [k.id]: e.target.value } }))} inputMode="decimal" aria-label={k.q}
                  style={{ width: 90, padding: '6px 8px', fontSize: 14, borderRadius: 8, border: `1.5px solid ${KIT.bord}` }} />
              </div>)}
            {df.verifie && !ok && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 3 }}>{k.type === 'num' && <>Réponse attendue : <strong>{fmt(k.vrai, 0)}</strong> — </>}{avecIndices(k.detail)}</div>}
          </div>);
      })}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => { noterDefi(df.Q.every(juste)); setDf(d => ({ ...d, verifie: true })); }} style={styleBouton(true, '#16a34a')}>✓ Vérifier</button>
        <button onClick={() => setDf(defi())} style={styleBouton(false)}><Pic n="refresh" />Nouvelles données</button>
        {df.verifie && <span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{df.Q.filter(juste).length} / {df.Q.length} réponses justes</span>}
      </div>
    </div>
  );

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: 21 }}>Addition du dibrome sur un alcène</h2>
        <BoutonsModes mode={mode} setMode={setMode} />
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start', marginTop: 10 }}>
        {visuel}
        <div style={{ flex: '1 1 300px', minWidth: 280, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {mode === 'guide' && <CarteParcours etapes={etapes} etat={guide} setEtat={setGuide} fin={finParcours} />}
          {mode === 'explore' && <div style={styleBoite}>
            <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 6 }}>Bilan de l'addition</div>
            <LigneMesure nom="Produit" valeur={A.produit} couleur="#475569" />
            <LigneMesure nom="Stéréoisomères obtenus" valeur={String(A.nbStereo)} couleur="#0284c7" />
            <LigneMesure nom="Résultat" valeur={A.resultat} couleur="#ea580c" />
            <LigneMesure nom="Descripteurs" valeur={A.descripteurs.join(' + ')} couleur="#475569" />
            <div style={{ fontSize: 13.5, color: KIT.txt, marginTop: 8, lineHeight: 1.55 }}>Activité optique : <strong>{activiteOptique(A)}</strong>.</div>
          </div>}
          {mode === 'defi' && <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.principal`} etat={suiviDefi} /></div>}
        </div>
      </div>
      {finParcours && mode === 'guide' && <ARetenir titre="À RETENIR">Ion bromonium, puis ouverture par Br⁻ par la face opposée : addition anti, stéréospécifique. (Z) donne un racémique, (E) donne le méso.</ARetenir>}
      <div style={{ ...styleBoite, marginTop: 12 }}>
        <Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>
      </div>
    </div>
  );
}
