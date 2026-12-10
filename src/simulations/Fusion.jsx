import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { Seg, useLecture } from "./exploAnim";
import * as M from "./fusionModele";
import { BancScene } from "./FusionScene";
import { SvgBancCarte, SvgEtalonCarte, SvgImpureteCarte, SvgLimiteCarte } from "./FusionSchemas";

// ====================================================
// SIM 369 — « Température de fusion et pureté » (première STL, SPCL, Chimie et développement durable : synthèses chimiques, contrôle d’un produit).
//  Idées : (1) un solide pur fond à une température précise : banc Kofler (gradient de température) ; (2) étalonner le banc avec un étalon, corriger la lecture, incertitude ± 2 °C ;
//  (3) comparer à la valeur tabulée ; (4) une impureté abaisse et étale la fusion ; (5) limite : même température de fusion ne prouve pas l’identité (fusion mixte).
//  Capacités visées (jamais affichées) : mesurer une température de fusion ; commenter la pureté d’un produit à l’aide de sa température de fusion.
//  Modèle : fusionModele.js. Scène : FusionScene.jsx. Produit P, étalon E, corps Q fictifs ; modèle d’impureté linéaire pédagogique, annoncé dans les hypothèses.
// ====================================================
const VIOLET = '#7e22ce';
const SIM_ID = 369, CLE_GUIDE = 'fusion-guide-v1';
declarerDefis(SIM_ID, [['correction', 'Corriger la lecture'], ['conclusion', 'Que conclure ?']]);
const IDS = ['banc', 'lecture', 'etalon', 'incertitude', 'impur', 'plage', 'recrist', 'limite', 'fin'];
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const TFIN = 4;
const P0 = { nom: 'produit P', Tf: 148, w: 0 };
const DEF = {
  banc: { ech: [P0], b: 0, mig: true, etiquettes: ['gradient'] },
  lecture: { ech: [P0], b: 0, curs: 110, etiquettes: ['limite'] },
  etalon: { ech: [{ nom: 'étalon E', Tf: 100, w: 0 }], b: 3, curs: 80, etiquettes: [] },
  incertitude: { ech: [P0], b: 3, curs: 120, etiquettes: [] },
  impur: { ech: [P0, { nom: 'produit impur', Tf: 148, w: 0.03 }], b: 0, etiquettes: [] },
  plage: { ech: [{ nom: 'produit', Tf: 148, w: 0 }], b: 0, ctrlW: true, etiquettes: [] },
  recrist: { ech: [{ nom: 'brut', Tf: 148, w: 0.04 }, { nom: 'recristallisé', Tf: 148, w: 0.005 }, P0], b: 0, etiquettes: [] },
  limite: { ech: 'melange', b: 0, ctrlX: true, etiquettes: [] },
  fin: { ech: [P0], b: 0, etiquettes: [] },
};

function Panneau({ cfg, idE }) {
  const [curs, setCurs] = useState(cfg.curs ?? null), [w, setW] = useState(0), [x, setX] = useState('P');
  const L = useLecture(TFIN, false);
  const chauffe = cfg.mig ? L.t / TFIN : 1;
  let ech = cfg.ech;
  if (cfg.ctrlW) ech = [{ nom: 'produit', Tf: 148, w }];
  if (cfg.ech === 'melange') ech = [{ nom: x === 'P' ? 'P seul' : 'Q seul', Tf: 148, w: 0 }, { nom: x === 'P' ? 'P + P' : 'Q + P', Tf: 148, w: x === 'P' ? 0 : 0.05 }];
  return (
    <div key={idE}>
      <BancScene echantillons={ech} chauffe={chauffe} b={cfg.b} curseur={cfg.curs != null ? curs : null} onCurseur={cfg.curs != null ? setCurs : null} etiquettes={cfg.etiquettes}/>
      {cfg.mig && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" onClick={L.demarrer} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}><Pic n="play"/>{L.touche ? 'Rejouer le chauffage' : 'Chauffer le banc'}</button></div>}
      {cfg.ctrlW && <div style={{ marginTop: 8 }}><Seg label="Fraction d’impuretés" valeur={w} options={[[0, 'aucune'], [0.01, '1 %'], [0.03, '3 %'], [0.05, '5 %']]} onChange={setW}/></div>}
      {cfg.ctrlX && <div style={{ marginTop: 8 }}><Seg label="Le produit X est" valeur={x} options={[['P', 'le produit P'], ['Q', 'un autre corps Q, de même température de fusion']]} onChange={setX}/></div>}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
const ECH = {
  pur: { nom: 'Produit P pur (valeur tabulée 148 °C)', Tf: 148, w: 0 },
  w1: { nom: 'Produit P avec 1 % d’impuretés', Tf: 148, w: 0.01 },
  w3: { nom: 'Produit P avec 3 % d’impuretés', Tf: 148, w: 0.03 },
  w5: { nom: 'Produit P avec 5 % d’impuretés', Tf: 148, w: 0.05 },
  autre: { nom: 'Un autre corps pur Q (fond à 160 °C)', Tf: 160, w: 0 },
};
function Exploration() {
  const [k, setK] = useState('w3'), [b, setB] = useState(3), [curs, setCurs] = useState(null);
  const L = useLecture(TFIN, true);
  const E = ECH[k], p = M.plage(E.Tf, E.w), j = M.jugement(p.debut + b, p.fin + b, b, M.PRODUIT.Tf);
  return (
    <div>
      <style>{`.fu-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .fu-ex { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>Le banc chauffe : l’échantillon fond là où la température atteint sa température de fusion. Choisissez l’échantillon et le décalage du banc, placez le curseur sur la limite pour lire une température, et comparez avec l’étalon (qui fond à 100 °C).</div>
      <div className="fu-ex">
        <div>
          <BancScene echantillons={[{ nom: 'échantillon', Tf: E.Tf, w: E.w }, { nom: 'étalon E', Tf: 100, w: 0 }]} chauffe={L.t / TFIN} b={b} curseur={curs} onCurseur={setCurs} etiquettes={[]}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" onClick={L.demarrer} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}><Pic n="play"/>Rejouer le chauffage</button></div>
        </div>
        <div>
          <div style={{ display: 'grid', gap: 8, marginBottom: 10 }}>
            <div><label htmlFor="fu-e" style={lab}>Échantillon</label>
              <select id="fu-e" value={k} onChange={ev => setK(ev.target.value)} style={sty}>{Object.entries(ECH).map(([c, v]) => <option key={c} value={c}>{v.nom}</option>)}</select></div>
            <div><label htmlFor="fu-b" style={lab}>Décalage de l’échelle du banc</label>
              <select id="fu-b" value={b} onChange={ev => setB(+ev.target.value)} style={sty}>{[0, 3, -4, 5].map(v => <option key={v} value={v}>{v === 0 ? 'aucun (banc bien réglé)' : `${v > 0 ? '+' : '−'}${Math.abs(v)} °C`}</option>)}</select></div>
          </div>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>Fusion de l’échantillon</div>
            Début : <strong>{M.nb(p.debut + b, 1)} °C</strong> lus, soit <strong>{M.nb(p.debut, 1)} °C</strong> corrigés.<br/>
            Fin : <strong>{M.nb(p.fin + b, 1)} °C</strong> lus, soit <strong>{M.nb(p.fin, 1)} °C</strong> corrigés.<br/>
            Étalement : <strong>{M.nb(p.fin - p.debut, 1)} °C</strong>.
            <div style={{ marginTop: 4, color: j.k === 'pur' ? '#15803d' : KIT.txt2 }}>{j.k === 'pur' ? 'Fusion nette, compatible avec P pur (148 ± 2 °C).' : j.k === 'impur' ? 'Fusion étalée et abaissée : le produit est impur.' : 'Fusion nette, mais loin de 148 °C : ce n’est pas P.'}</div>
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationFusion() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('correction');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'banc', titre: 'Un solide pur fond à une température précise',
      texte: <>Chaque solide pur fond à une <strong>température de fusion</strong> caractéristique. Pour la mesurer, on utilise un <strong>banc Kofler</strong> : une barre métallique chauffée dont la température <strong>augmente régulièrement d’une extrémité à l’autre</strong>. On y dépose une traînée de poudre. Cliquez sur « Chauffer le banc ».</>,
      tache: { type: 'qcm', q: 'Pourquoi dépose-t-on la poudre en traînée le long de la barre ?', options: ['pour avoir davantage de produit à faire fondre sur la barre', 'pour que la poudre se mélange mieux à la barre métallique chauffée', 'pour repérer où la barre atteint la température de fusion', 'pour chauffer plus vite la totalité de l’échantillon déposé'], bonne: 2,
        expl: 'La température varie le long de la barre : la poudre est solide du côté froid et fond du côté chaud. La limite entre les deux marque l’endroit où la température est égale à la température de fusion.', indice: 'Que change-t-on d’un bout à l’autre de la barre ?' } },
    { id: 'lecture', titre: 'Lire la température de fusion',
      texte: <>Le banc est chaud depuis un moment : l’échantillon est <strong>solide à gauche</strong>, <strong>liquide à droite</strong>. L’échelle graduée sous la barre donne la température en chaque point. Faites glisser le curseur orange jusqu’à la limite entre les deux zones.</>,
      tache: { type: 'qcm', q: 'Où lit-on la température de fusion sur l’échelle ?', options: ['à la limite entre la zone solide et la zone liquide', 'à l’extrémité la plus chaude de la barre', 'à l’extrémité la plus froide de la barre', 'au milieu de la zone liquide, là où le liquide est le plus épais'], bonne: 0,
        expl: 'La limite solide-liquide est l’endroit où la température locale est égale à la température de fusion : on y lit la valeur sur l’échelle.', indice: 'La fusion a lieu à un endroit précis de la barre.' } },
    { id: 'etalon', titre: 'Étalonner le banc', retenirTitre: 'Le banc Kofler', retenir: <><SvgBancCarte/></>,
      texte: <>Le banc n’est pas forcément bien réglé : son échelle peut être décalée. Pour le vérifier, on utilise un <strong>étalon</strong>, un corps pur dont la température de fusion est connue : ici l’étalon E fond à <strong>100 °C</strong>. Placez le curseur sur la limite : le banc affiche 103 °C.</>,
      tache: { type: 'qcm', q: 'Un produit est lu à 151 °C sur ce banc. Quelle est sa température de fusion corrigée ?', options: ['154 °C, en ajoutant le décalage de 3 °C', '151 °C, car le décalage ne concerne que l’étalon', '103 °C, la valeur lue pour l’étalon', '148 °C, en retirant le décalage de 3 °C'], bonne: 3,
        expl: 'Le banc lit 3 °C de trop (103 au lieu de 100) : on retire ce décalage à chaque lecture. 151 − 3 = 148 °C.', indice: 'Décalage = valeur lue pour l’étalon − valeur connue.' } },
    { id: 'incertitude', titre: 'Comparer à la valeur tabulée',
      texte: <>On dépose le produit P. La limite est lue <strong>151 °C</strong> sur ce banc ; après correction, 148 °C. Aucune mesure n’est parfaite : on estime l’incertitude de la lecture à <strong>± 2 °C</strong>. La valeur tabulée de P pur est 148 °C.</>,
      tache: { type: 'qcm', q: 'Un élève mesure 146 °C (valeur corrigée, ± 2 °C) pour ce produit. Que peut-il dire ?', options: ['la mesure est incompatible avec 148 °C, car 146 est différent de 148', 'la mesure est compatible avec 148 °C : l’écart est dans l’incertitude', 'la mesure ne vaut rien, car elle devrait être exactement égale à 148 °C', 'le produit est forcément impur, car il ne fond pas à 148 °C pile'], bonne: 1,
        expl: 'L’écart est de 2 °C, qui ne dépasse pas l’incertitude : les deux valeurs sont compatibles. On ne compare jamais deux mesures « à la décimale ».', indice: 'Comparez l’écart entre les deux valeurs à l’incertitude.' } },
    { id: 'impur', titre: 'Et si le solide est impur ?', retenirTitre: 'Étalonner, corriger', retenir: <><SvgEtalonCarte/></>,
      texte: <>On compare maintenant le produit P pur et le même produit contenant un peu d’impuretés (3 %), sur un banc bien réglé. Chauffez, puis regardez les deux traînées : où fond chacune ? Comment fond-elle ?</>,
      tache: { type: 'qcm', q: 'Que montre la fusion du produit impur par rapport au pur ?', options: ['il fond au même endroit que le pur, mais plus vite', 'il ne fond pas, car l’impureté bloque la fusion', 'il fond plus haut et plus nettement que le produit pur de départ', 'il fond plus bas, sur un intervalle de températures étalé'], bonne: 3,
        expl: 'Une impureté abaisse la température de fusion et étale la fusion : le solide devient pâteux sur plusieurs degrés avant d’être entièrement liquide.', indice: 'Regardez la zone grise (pâteuse) entre le solide et le liquide.' } },
    { id: 'plage', titre: 'Combien d’impuretés ?',
      texte: <>Faites varier la <strong>fraction d’impuretés</strong> avec le sélecteur et regardez la traînée : la zone pâteuse et la position de la fin de fusion changent. Le modèle est simplifié : voir les hypothèses.</>,
      tache: { type: 'qcm', q: 'Quand la fraction d’impuretés augmente, que devient la fusion ?', options: ['elle se termine à plus basse température et la zone pâteuse s’élargit', 'elle se termine à plus haute température et la zone pâteuse se rétrécit', 'elle ne change pas, seule la couleur de la poudre change', 'elle devient plus nette, comme celle d’un corps pur'], bonne: 0,
        expl: 'Plus il y a d’impuretés, plus la fusion est abaissée et étalée : la température de fusion et l’étalement renseignent sur la pureté.', indice: 'Comparez les traînées avec 0 %, 1 %, 3 % et 5 % d’impuretés.' } },
    { id: 'recrist', titre: 'Le produit a-t-il été purifié ?', retenirTitre: 'Pur ou impur', retenir: <><SvgImpureteCarte/></>,
      texte: <>On a recristallisé un produit brut (4 % d’impuretés) : voici le brut, le produit recristallisé et le produit P pur de référence, sur le même banc.</>,
      tache: { type: 'qcm', q: 'Quelle observation montre que la recristallisation a purifié le produit ?', options: ['le produit recristallisé est plus blanc et plus brillant que le brut', 'la masse du produit recristallisé est plus petite que celle du brut', 'sa fusion est plus étroite et plus proche de celle du produit pur', 'le produit recristallisé fond à plus basse température que le brut'], bonne: 2,
        expl: 'Un produit plus pur fond sur un intervalle plus étroit et plus près de la valeur de référence. La couleur et la masse ne renseignent pas sur la pureté.', indice: 'Pour un solide, la pureté se lit sur la fusion.' } },
    { id: 'limite', titre: 'Les limites de la mesure',
      texte: <>Un produit X fond à 148 °C, comme P. Est-ce P ? Pour trancher, on réalise une <strong>fusion mixte</strong> : on mélange X avec P et on regarde la fusion du mélange. Changez la nature de X avec le sélecteur et comparez les deux traînées.</>,
      tache: { type: 'qcm', q: 'Quand peut-on dire que X et P sont le même corps ?', options: ['quand X fond à la même température que P seul, au degré près', 'quand le mélange fond comme P, sans abaissement ni étalement', 'quand le mélange fond plus bas et plus nettement que P seul', 'quand X a un aspect plus blanc et plus brillant que P'], bonne: 1,
        expl: 'Si X est P, le mélange reste un corps pur : sa fusion ne change pas. Si X est un autre corps, chacun joue le rôle d’impureté pour l’autre : la fusion est abaissée et étalée. Une même température de fusion seule ne suffit pas.', indice: 'Que fait une impureté à la fusion ?' } },
    { id: 'fin', titre: 'Le bilan', retenirTitre: 'Les limites', retenir: <><SvgLimiteCarte/></>,
      texte: <>La <strong>température de fusion</strong> d’un solide se lit sur le banc Kofler, après <strong>étalonnage</strong>, avec une incertitude d’environ 2 °C. Un solide pur fond nettement à la valeur tabulée ; une <strong>impureté abaisse et étale</strong> la fusion. Une température conforme est compatible avec le produit attendu, sans le prouver : on recoupe avec la CCM ou une fusion mixte. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'correction' ? { genre: 'correction', d: M.tirageCorrection(), rep: null, verifie: false } : { genre: 'conclusion', d: M.tirageConclusion(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIOLET)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'correction' ? M.diagCorrection(defi.d, defi.rep) : M.diagConclusion(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'correction' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Bravo. ${defi.msg}` : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'correction') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : corriger la lecture</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Sur un banc Kofler, l’étalon E (température de fusion 100 °C) est lu <strong>{d.lecEtalon} °C</strong>. Un produit est lu <strong>{d.lecProduit} °C</strong>. Quelle est la température de fusion corrigée du produit ?</div>
        <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(v => <button key={v} type="button" onClick={() => repondre(v)} aria-pressed={defi.rep === v} style={{ ...stylePetitBouton(defi.rep === v, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{v} °C</button>)}</div>
        <IndiceDefi cache={false}>Le décalage est la différence entre la valeur lue pour l’étalon et sa valeur connue ; on le retire de la lecture du produit.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagCorrection(d, d.bonne).msg}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : que conclure ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On a synthétisé le produit P (valeur tabulée : 148 °C, incertitude ± 2 °C). Sur un banc Kofler, l’étalon E (100 °C) est lu <strong>{d.lecEtalon} °C</strong>. Le produit commence à fondre à <strong>{d.lecDebut} °C</strong> et finit de fondre à <strong>{d.lecFin} °C</strong> (valeurs lues). Que conclure ?</div>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(k => <button key={k} type="button" onClick={() => repondre(k)} aria-pressed={defi.rep === k} style={{ ...stylePetitBouton(defi.rep === k, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{M.CONCLUS[k]}</button>)}</div>
      <IndiceDefi cache={false}>Corrigez d’abord les deux lectures du décalage de l’étalon, puis regardez l’étalement de la fusion et la fin de fusion par rapport à 148 °C.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagConclusion(d, d.k).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Corps fictifs</strong> : le produit P (148 °C), l’étalon E (100 °C) et le corps Q (160 °C) n’existent pas ; leurs températures de fusion sont des valeurs pédagogiques.</li>
      <li><strong>Banc</strong> : la température varie linéairement le long de la barre (de 50 à 250 °C). L’échelle peut être décalée d’une valeur constante ; l’étalonnage consiste à la déterminer avec un corps de température de fusion connue.</li>
      <li><strong>Incertitude</strong> : fixée à ± 2 °C (lecture, positionnement, décalage résiduel). Deux valeurs sont dites compatibles si elles diffèrent de moins de cette incertitude : c’est un critère simplifié, pas un test statistique.</li>
      <li><strong>Impuretés</strong> : modèle linéaire simplifié. Pour une fraction massique w, la fin de fusion est abaissée de 100 w degrés et le début de fusion de 1 + 200 w degrés de plus. Un corps pur fond en 0,4 °C. Le comportement réel dépend du diagramme de phases du mélange (point eutectique, impureté insoluble dans le liquide…).</li>
      <li><strong>Négligé</strong> : vitesse de chauffe, sublimation, décomposition du produit, polymorphisme (un même corps peut avoir plusieurs températures de fusion selon sa forme cristalline).</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec un banc décalé de +3 °C, que lit-on pour l’étalon ? Que vaut la température de fusion corrigée du produit pur ?</li>
        <li>Comparez 1 %, 3 % et 5 % d’impuretés : comment évoluent la fin de fusion et l’étalement ?</li>
        <li>Avec l’autre corps Q (160 °C), la fusion est-elle étalée ? Est-ce P ?</li>
        <li>Un produit pur peut-il fondre à une température différente de la valeur tabulée ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un solide pur fond nettement à une température caractéristique. On l’étalonne avec un étalon et on donne la mesure avec son incertitude.</li>
        <li>Une impureté abaisse la température de fusion et étale la fusion.</li>
        <li>Une température conforme est compatible avec le produit attendu, sans le prouver : on recoupe par une CCM ou une fusion mixte.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .fu-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .fu-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .fu-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .fu-in { animation: fu-fondu-in 0.35s ease-out; } @keyframes fu-fondu-in { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Température de fusion et pureté</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Mesurer au banc Kofler, étalonner, comparer, commenter la pureté.</div>
      {!enExplore && <div className={`fu-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'correction' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['correction', 'Corriger la lecture'], ['conclusion', 'Que conclure ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIOLET)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="fu-in" key={idE}><Panneau cfg={cfg} idE={idE}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
