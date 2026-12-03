import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { Seg, useLecture } from "./exploAnim";
import * as M from "./distSimpleModele";
import { MontageScene, CourbeTete, BarresCompo } from "./DistSimpleScene";
import { SvgMontageCarte, SvgPalierCarte, SvgMelangeCarte, SvgEcartCarte } from "./DistSimpleSchemas";

// ====================================================
// SIM 366 — « Distiller : le principe de la distillation simple » (première STL, SPCL, Chimie et développement durable : synthèses chimiques, séparation et purification).
//  Idées : (1) la distillation sépare un liquide d’un soluté non volatil, ou deux liquides miscibles de volatilités différentes ;
//  (2) un montage correct : thermomètre au niveau de la sortie latérale, pierre ponce, ballon rempli aux deux tiers au plus, eau du bas vers le haut, montage jamais fermé ;
//  (3) la température en tête est celle du liquide qui distille : constante pour un liquide pur, croissante pour un mélange ; (4) plus l’écart d’ébullition est grand, mieux on sépare ; sinon, colonne.
//  Capacités visées (jamais affichées) : expliquer le principe d’une distillation simple ; réaliser une distillation simple.
//  Modèle : distSimpleModele.js (mélange idéal, Rayleigh). Scène : DistSimpleScene.jsx.
// ====================================================
const VIOLET = '#7e22ce';
const SIM_ID = 366, CLE_GUIDE = 'dsimple-guide-v1';
declarerDefis(SIM_ID, [['erreur', 'Trouvez l’erreur du montage'], ['technique', 'Quelle technique ?']]);
const IDS = ['pourquoi', 'thermo', 'pierre', 'eau', 'ferme', 'palier', 'melange', 'monte', 'ecart', 'limite', 'sec', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const TOUTES = ['chauffe', 'ballon', 'pierre', 'tete', 'thermo', 'refrigerant', 'eauin', 'eauout', 'allonge', 'recepteur'];
const DEF = {
  pourquoi: { mode: 'nv', lecteur: true, etiquettes: [] },
  thermo: { mode: 'nv', f: 0, etiquettes: ['chauffe', 'ballon', 'tete', 'thermo', 'refrigerant', 'recepteur'], focus: ['thermo'] },
  pierre: { mode: 'nv', f: 0, etiquettes: ['ballon', 'pierre', 'chauffe'], focus: ['ballon'] },
  eau: { mode: 'nv', f: 0, chauffe: true, etiquettes: ['eauin', 'eauout', 'refrigerant'], focus: ['refrigerant'] },
  ferme: { mode: 'nv', f: 0.3, chauffe: true, etiquettes: ['allonge', 'recepteur'], focus: ['recepteur'] },
  palier: { mode: 'nv', lecteur: true, courbe: true, etiquettes: [] },
  melange: { mode: 'bin', couple: 'grand', x0: 0.5, lecteur: true, courbe: true, barres: true, etiquettes: [] },
  monte: { mode: 'bin', couple: 'grand', x0: 0.5, lecteur: true, courbe: true, barres: true, etiquettes: [] },
  ecart: { mode: 'bin', choixCouple: true, x0: 0.5, lecteur: true, courbe: true, barres: true, etiquettes: [] },
  limite: { mode: 'bin', couple: 'petit', x0: 0.5, lecteur: true, courbe: true, barres: true, etiquettes: [] },
  sec: { mode: 'nv', f: 0.95, etiquettes: ['ballon'], focus: ['ballon'] },
  fin: { mode: 'nv', f: 0, etiquettes: ['chauffe', 'ballon', 'pierre', 'tete', 'thermo', 'refrigerant', 'recepteur'] },
};
const TFIN = 20;

// ---------- lecteur : Chauffer / Pause / Rejouer + curseur de la part distillée ----------
function Lecteur({ L }) {
  const f = Math.min(0.95, L.t / TFIN * 0.95);
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={() => { if (L.fin) L.demarrer(); else { L.setJoue(!L.joue); L.setTouche(true); } }} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}>{L.joue ? 'Pause' : L.fin ? 'Rejouer' : 'Chauffer'}</button>
        <button type="button" onClick={L.reset} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Remettre à zéro</button>
        <span style={{ fontSize: 13.5, color: KIT.txt2 }}>Distillé : <strong>{Math.round(f * 100)} %</strong> du mélange</span>
      </div>
      <label style={{ display: 'block', marginTop: 8, fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Faire avancer la distillation à la main
        <input type="range" min={0} max={TFIN} step={0.1} value={L.t} onChange={ev => { L.setJoue(false); L.setT(+ev.target.value); L.setTouche(true); }} style={{ width: '100%', minHeight: 44 }} aria-label="Part du mélange distillée"/></label>
    </div>);
}

function Panneau({ cfg, idE }) {
  const [cpl, setCpl] = useState(cfg.couple || 'grand');
  const L = useLecture(TFIN, false);
  const couple = M.COUPLES[cfg.choixCouple ? cpl : cfg.couple || 'grand'];
  const f = cfg.lecteur ? Math.min(0.95, L.t / TFIN * 0.95) : (cfg.f ?? 0);
  const chauffe = cfg.lecteur ? L.joue : !!cfg.chauffe;
  return (
    <div key={idE}>
      <MontageScene mode={cfg.mode} couple={couple} x0={cfg.x0 ?? 0.5} f={f} chauffe={chauffe} etiquettes={cfg.etiquettes} focus={cfg.focus || []}/>
      {cfg.choixCouple && <div style={{ marginTop: 8 }}><Seg label="Mélange" valeur={cpl} options={M.ORDRE_COUPLES.map(c => [c, `${M.LIQ[M.COUPLES[c].A].nom} + ${M.LIQ[M.COUPLES[c].B].nom} (écart ${M.ecart(M.COUPLES[c])} °C)`])} onChange={v => { setCpl(v); L.reset(); }}/></div>}
      {cfg.lecteur && <Lecteur L={L}/>}
      {cfg.courbe && <div style={{ marginTop: 10 }}><CourbeTete mode={cfg.mode} couple={couple} x0={cfg.x0 ?? 0.5} f={f}/></div>}
      {cfg.barres && <BarresCompo mode={cfg.mode} couple={couple} x0={cfg.x0 ?? 0.5} f={f}/>}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
function Exploration() {
  const [mode, setMode] = useState('bin'), [cpl, setCpl] = useState('grand'), [x0, setX0] = useState(0.5);
  const L = useLecture(TFIN, false);
  const couple = M.COUPLES[cpl], f = Math.min(0.95, L.t / TFIN * 0.95), bin = mode === 'bin';
  const e = bin ? M.etatA(couple, x0, f) : M.etatNV(f), A = M.LIQ[couple.A].nom;
  const rz = () => L.reset();
  return (
    <div>
      <style>{`.ds-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .ds-ex { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>Choisissez ce que vous distillez, puis cliquez sur Chauffer. Vous pouvez aussi faire avancer la distillation à la main avec le curseur. La courbe montre la température lue sur le thermomètre.</div>
      <div style={{ marginBottom: 10 }}><Seg label="Ce que l’on distille" valeur={mode} options={[['nv', 'Cyclohexane + soluté non volatil'], ['bin', 'Deux liquides miscibles']]} onChange={v => { setMode(v); rz(); }}/></div>
      <div className="ds-ex">
        <div>
          <MontageScene mode={mode} couple={couple} x0={x0} f={f} chauffe={L.joue} etiquettes={TOUTES}/>
          <Lecteur L={L}/>
        </div>
        <div>
          {bin && <div style={{ display: 'grid', gap: 8, marginBottom: 10 }}>
            <div><label htmlFor="ds-c" style={lab}>Les deux liquides</label>
              <select id="ds-c" value={cpl} onChange={ev => { setCpl(ev.target.value); rz(); }} style={sty}>{M.ORDRE_COUPLES.map(c => <option key={c} value={c}>{M.LIQ[M.COUPLES[c].A].nom} (Teb {M.LIQ[M.COUPLES[c].A].Tb} °C) + {M.LIQ[M.COUPLES[c].B].nom} (Teb {M.LIQ[M.COUPLES[c].B].Tb} °C)</option>)}</select></div>
            <div><label htmlFor="ds-x" style={lab}>Proportion de {A} au départ (en quantité de matière)</label>
              <select id="ds-x" value={x0} onChange={ev => { setX0(+ev.target.value); rz(); }} style={sty}>{[0.2, 0.5, 0.8].map(v => <option key={v} value={v}>{Math.round(v * 100)} %</option>)}</select></div>
          </div>}
          <CourbeTete mode={mode} couple={couple} x0={x0} f={f}/>
          <BarresCompo mode={mode} couple={couple} x0={x0} f={f}/>
          <div style={{ ...styleBoite, marginTop: 10, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>Bilan</div>
            {bin
              ? <>Écart des températures d’ébullition : <strong>{M.ecart(couple)} °C</strong>. Température en tête : <strong>{Math.round(e.T)} °C</strong>. {f > 0 ? <>Le distillat contient <strong>{Math.round(e.xD * 100)} %</strong> de {A}.</> : <>Au départ, la vapeur contient <strong>{Math.round(e.y * 100)} %</strong> de {A}.</>}</>
              : <>Température en tête : <strong>{Math.round(e.T)} °C</strong>, constante : c’est la température d’ébullition du cyclohexane. Le soluté reste dans le ballon, qui devient de plus en plus concentré.</>}
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationDistSimple() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('erreur');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const C = M.COUPLES;

  const ETAPES = [
    { id: 'pourquoi', titre: 'Pourquoi distiller ?',
      texte: <>On chauffe du <strong>cyclohexane</strong> qui contient un <strong>colorant jaune</strong>. Le liquide bout, la vapeur passe dans le <strong>réfrigérant</strong> (un tube refroidi par de l’eau), se <strong>condense</strong>, et le liquide obtenu, le <strong>distillat</strong>, tombe dans le récepteur. Cliquez sur « Chauffer » et observez.</>,
      tache: { type: 'qcm', q: 'Pourquoi le distillat est-il incolore ?', options: ['le colorant se vaporise aussi, mais le froid du réfrigérant le détruit', 'le colorant n’est pas volatil : il reste dans le ballon', 'le réfrigérant retient le colorant sur ses parois de verre', 'le cyclohexane perd sa couleur quand il se condense'], bonne: 1,
        expl: 'Le colorant ne passe pas à l’état de vapeur à cette température : seul le cyclohexane s’évapore, puis se condense. La distillation sépare un liquide d’une espèce non volatile.', indice: 'Qu’est-ce qui monte dans la tête de distillation : tout le contenu du ballon, ou seulement ce qui se vaporise ?' } },
    { id: 'thermo', titre: 'Le thermomètre',
      texte: <>Voici le montage : <strong>chauffe-ballon</strong>, ballon, <strong>tête de distillation</strong> avec son thermomètre, réfrigérant, récepteur. Le thermomètre doit mesurer la température de la <strong>vapeur</strong> qui part vers le réfrigérant. Cliquez sur les éléments pour les repérer.</>,
      tache: { type: 'qcm', q: 'Où place-t-on le bulbe du thermomètre ?', options: ['plongé dans le liquide qui bout, au fond du ballon', 'tout en haut de la tête, loin de la vapeur qui part', 'au niveau de la sortie latérale, dans la vapeur', 'dans le récepteur, au contact du distillat froid'], bonne: 2,
        expl: 'La vapeur monte, puis part par la sortie latérale vers le réfrigérant. Le bulbe doit être baigné par cette vapeur : il en lit la température. Trop haut, il ne la mesure plus.', indice: 'On veut la température de la vapeur au moment où elle part vers le réfrigérant.' } },
    { id: 'pierre', titre: 'Le ballon et la pierre ponce',
      texte: <>On verse le liquide dans le ballon, sans le remplir à plus des <strong>deux tiers</strong> : en bouillant, il monterait trop haut. On ajoute quelques grains de <strong>pierre ponce</strong> avant de chauffer.</>,
      tache: { type: 'qcm', q: 'À quoi sert la pierre ponce ?', options: ['à filtrer les impuretés avant qu’elles n’atteignent le réfrigérant', 'à refroidir la vapeur dès qu’elle monte dans la tête', 'à retenir la chaleur et à garder le liquide bien chaud', 'à régulariser l’ébullition et éviter les projections'], bonne: 3,
        expl: 'Les petites bulles qui se forment sur la pierre ponce rendent l’ébullition régulière. Sans elle, le liquide peut surchauffer puis bouillir d’un coup : risque de projections.', indice: 'Pensez à une ébullition brusque et irrégulière.' } },
    { id: 'eau', titre: 'Le sens de l’eau',
      texte: <>L’eau froide circule dans la gaine extérieure du réfrigérant. Elle est branchée sur deux tubulures, une en bas et une en haut.</>,
      tache: { type: 'qcm', q: 'Par où l’eau froide doit-elle entrer ?', options: ['par le haut, pour que l’eau descende vite dans la gaine', 'par le bas, pour que la gaine reste pleine d’eau', 'indifféremment : le sens ne change rien', 'par le côté, directement sur le tube central du réfrigérant'], bonne: 1,
        expl: 'L’eau entre par le bas et ressort par le haut : elle remplit toute la gaine et refroidit bien la vapeur. Dans l’autre sens, l’eau descendrait sans remplir le haut du réfrigérant.', indice: 'L’eau doit remplir toute la gaine, de bas en haut.' } },
    { id: 'ferme', titre: 'Un montage ouvert',
      texte: <>Le distillat tombe dans le récepteur, relié à l’<strong>allonge</strong>. La vapeur produite dans le ballon prend de la place : l’air du montage doit pouvoir s’échapper.</>,
      tache: { type: 'qcm', q: 'Pourquoi le récepteur doit-il communiquer avec l’air ?', options: ['pour que le distillat refroidisse plus vite', 'pour laisser entrer de l’air froid dans le réfrigérant', 'pour éviter qu’une pression ne monte dans le montage', 'pour que le thermomètre indique la bonne température'], bonne: 2,
        expl: 'Un montage fermé et chauffé verrait sa pression monter : danger d’explosion. On ne ferme jamais un montage de distillation.', indice: 'Que devient un gaz chauffé dans un récipient bouché ?' } },
    { id: 'palier', titre: 'La température en tête', retenirTitre: 'Le montage', retenir: <><SvgMontageCarte/></>,
      texte: <>Revenons au cyclohexane avec son colorant. Chauffez, puis regardez la <strong>température lue en tête</strong> pendant que le liquide distille, sur l’afficheur et sur la courbe.</>,
      tache: { type: 'qcm', q: 'Que dire de la température en tête pendant que le cyclohexane distille ?', options: ['elle augmente régulièrement pendant toute la distillation', 'elle est à peu près constante, égale à la température d’ébullition du cyclohexane', 'elle diminue peu à peu à cause du refroidissement du réfrigérant', 'elle est égale à la température d’ébullition du colorant jaune'], bonne: 1,
        expl: 'La vapeur est du cyclohexane pur : sa température est celle de l’ébullition du cyclohexane, tant qu’il en reste dans le ballon. Le colorant, non volatil, ne change rien à cette valeur.', indice: 'Regardez la courbe : y a-t-il un palier ?' } },
    { id: 'melange', titre: 'Un mélange de deux liquides', retenirTitre: 'Liquide + soluté non volatil', retenir: <><SvgPalierCarte/></>,
      texte: <>Cette fois, le ballon contient autant de <strong>dichlorométhane</strong> (température d’ébullition 40 °C) que de <strong>toluène</strong> (111 °C), deux liquides <strong>miscibles</strong>. Chauffez et regardez la composition du distillat sur les barres : orange pour le dichlorométhane, bleu pour le toluène.</>,
      tache: { type: 'qcm', q: 'Quel liquide est le plus abondant dans les premières gouttes de distillat ?', options: ['le toluène, qui bout à 111 °C', 'le dichlorométhane, qui bout à 40 °C', 'les deux, exactement à égalité', 'le liquide le plus dense, quel que soit le mélange'], bonne: 1,
        expl: 'Le liquide qui bout à la température la plus basse est le plus volatil : il passe plus facilement en phase vapeur. La vapeur, puis le premier distillat, en sont enrichis.', indice: 'Lequel passe le plus facilement à l’état de vapeur ?' } },
    { id: 'monte', titre: 'La température monte',
      texte: <>Reprenez la distillation du mélange dichlorométhane et toluène. Cette fois, regardez la <strong>courbe de température</strong> et la barre du liquide <strong>restant dans le ballon</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi la température en tête augmente-t-elle ?', options: ['le thermomètre chauffe peu à peu au contact du verre', 'l’eau du réfrigérant devient de plus en plus chaude', 'le chauffe-ballon est réglé de plus en plus fort', 'le ballon s’appauvrit en liquide volatil : ce qui reste bout plus haut'], bonne: 3,
        expl: 'Le composé volatil part en premier : le liquide du ballon en contient de moins en moins. Il bout alors à une température plus élevée, et la vapeur aussi. Avec un liquide pur, rien de tel : la température reste constante.', indice: 'Comparez la barre du ballon au début et à la fin.' } },
    { id: 'ecart', titre: 'L’écart des températures d’ébullition', retenirTitre: 'Deux liquides miscibles', retenir: <><SvgMelangeCarte/></>,
      texte: <>Comparez trois mélanges à moitié-moitié : <strong>grand écart</strong>, <strong>écart moyen</strong> et <strong>petit écart</strong> entre les températures d’ébullition. Pour chacun, chauffez un peu (jusqu’à 10 % environ) et regardez la composition du distillat.</>,
      tache: { type: 'qcm', q: 'Avec quel mélange le début du distillat est-il le moins pur ?', options: [`${M.LIQ[C.grand.A].nom} et ${M.LIQ[C.grand.B].nom} (écart ${M.ecart(C.grand)} °C)`, `${M.LIQ[C.moyen.A].nom} et ${M.LIQ[C.moyen.B].nom} (écart ${M.ecart(C.moyen)} °C)`, `${M.LIQ[C.petit.A].nom} et ${M.LIQ[C.petit.B].nom} (écart ${M.ecart(C.petit)} °C)`, 'aucun : le distillat est toujours pur'], bonne: 2,
        expl: 'Quand les deux liquides bouillent presque à la même température, ils passent ensemble en vapeur : le distillat reste très mélangé. Plus l’écart est grand, plus le début du distillat est riche en liquide volatil.', indice: 'Le mélange avec le plus petit écart de températures d’ébullition.' } },
    { id: 'limite', titre: 'Quand l’écart est petit', retenirTitre: 'Écart de températures et pureté', retenir: <><SvgEcartCarte/></>,
      texte: <>Avec l’hexane et le cyclohexane, la distillation simple sépare mal. On utilise alors une <strong>colonne de distillation fractionnée</strong> : montée sur le ballon, elle fait se condenser puis se revaporiser la vapeur plusieurs fois avant la tête, ce qui l’enrichit en composé volatil.</>,
      tache: { type: 'qcm', q: 'Que faire pour mieux séparer deux liquides aux températures d’ébullition proches ?', options: ['chauffer plus fort pour aller plus vite', 'utiliser une colonne : distillation fractionnée', 'ajouter davantage de pierre ponce dans le ballon', 'filtrer le mélange avant de le distiller'], bonne: 1,
        expl: 'La colonne multiplie les évaporations et condensations : la vapeur qui atteint la tête est plus riche en composé volatil. Chauffer plus fort ne change pas la composition de la vapeur.', indice: 'Il faut enrichir la vapeur avant qu’elle n’arrive à la tête.' } },
    { id: 'sec', titre: 'Arrêter la distillation',
      texte: <>Le ballon se vide peu à peu. Regardez l’état du ballon quand on a distillé presque tout le liquide.</>,
      tache: { type: 'qcm', q: 'Quand arrête-t-on de chauffer ?', options: ['quand le ballon est complètement sec', 'dès que la première goutte de distillat tombe', 'quand il reste encore un peu de liquide dans le ballon', 'quand l’eau du réfrigérant est devenue tout à fait chaude'], bonne: 2,
        expl: 'On ne distille jamais jusqu’à sec : un ballon chauffé sans liquide surchauffe, le verre peut casser et le résidu se décomposer. On arrête en laissant un peu de liquide, puis on laisse refroidir avant de couper l’eau.', indice: 'Que devient un ballon chauffé sans liquide pour absorber la chaleur ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>La <strong>distillation simple</strong> sépare un liquide d’un soluté non volatil, ou deux liquides miscibles dont les températures d’ébullition sont <strong>très différentes</strong>. Montage : thermomètre au niveau de la sortie latérale, pierre ponce, ballon rempli aux deux tiers au plus, eau du bas vers le haut, montage ouvert. Température constante pour un liquide pur, croissante pour un mélange. Écart faible : colonne. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'erreur' ? { genre: 'erreur', d: M.tirageErreur(), rep: null, verifie: false } : { genre: 'technique', d: M.tirageTechnique(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIOLET)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'erreur' ? M.diagErreur(defi.d, defi.rep) : M.diagTechnique(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'erreur' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const NOMZ = { thermo: 'le thermomètre', refrigerant: 'le réfrigérant', ballon: 'le ballon', recepteur: 'le récepteur' };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Bravo. ${defi.msg}` : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'erreur') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : trouvez l’erreur du montage</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un élève a monté sa distillation avec <strong>une erreur</strong>. Cliquez sur l’élément du montage où elle se trouve, puis vérifiez.</div>
        <MontageScene mode="nv" f={0.3} chauffe={false} etiquettes={TOUTES.filter(z => z !== 'pierre')} erreur={d.k} onZone={repondre} focus={defi.rep ? [defi.rep] : []}/>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>{defi.rep ? `Votre choix : ${NOMZ[defi.rep]}` : 'Cliquez sur un élément du montage.'}</div>
        <IndiceDefi cache={false}>Passez en revue : thermomètre, pierre ponce, remplissage du ballon, sens de l’eau, montage fermé ou ouvert.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagErreur(d, d.zone).msg}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quelle technique ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{d.txt}</div>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(v => <button key={v} type="button" onClick={() => repondre(v)} aria-pressed={defi.rep === v} style={{ ...stylePetitBouton(defi.rep === v, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{M.TECHNIQUES[v][0].toUpperCase() + M.TECHNIQUES[v].slice(1)}</button>)}</div>
      <IndiceDefi cache={false}>Le solide est-il dissous ? Les liquides se mélangent-ils ? Leurs températures d’ébullition sont-elles proches ?</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagTechnique(d, d.tech).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Mélange idéal</strong> : les deux liquides miscibles suivent la loi de Raoult. C’est une approximation raisonnable pour des liquides de même famille ; elle n’est plus valable pour des mélanges qui forment un azéotrope (mélange qui distille à composition constante), exclus ici.</li>
      <li><strong>Pressions de vapeur</strong> estimées avec la règle de Trouton (même énergie de vaporisation par kelvin pour tous les liquides, 88 J par mole et par kelvin environ) et la relation de Clausius-Clapeyron, sous 1 atm. Ce sont des ordres de grandeur pédagogiques.</li>
      <li><strong>Distillation lente et à l’équilibre</strong> : la vapeur est en équilibre avec le liquide du ballon à chaque instant ; le distillat cumulé est calculé par l’équation de Rayleigh (intégration numérique).</li>
      <li><strong>Avancement</strong> : il est exprimé en part de la quantité de matière du mélange distillée, jusqu’à 95 % ; la durée affichée est fictive.</li>
      <li><strong>Températures d’ébullition</strong> arrondies : dichlorométhane 40 °C, acétone 56 °C, hexane 69 °C, cyclohexane 81 °C, heptane 98 °C, toluène 111 °C. Pureté du premier quart distillé pour un mélange à 50 % : grand écart environ 88 %, écart moyen 75 %, petit écart 58 %.</li>
      <li><strong>Soluté non volatil</strong> : on suppose qu’il ne modifie pas la température d’ébullition du cyclohexane (solution diluée, palier à 81 °C). Volumes et formes du montage dessinés non à l’échelle.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec le soluté non volatil, la température change-t-elle pendant la distillation ?</li>
        <li>Avec deux liquides, comparez les trois couples : quel est l’effet de l’écart des températures d’ébullition sur la pureté du début du distillat ?</li>
        <li>Changez la proportion de départ (20 %, 50 %, 80 %) : que devient la courbe de température ?</li>
        <li>Faites avancer la distillation jusqu’à la fin : que contient le ballon, que contient le distillat ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Montage : thermomètre au niveau de la sortie latérale, pierre ponce, ballon rempli aux deux tiers au plus, eau du bas vers le haut, jamais de montage fermé.</li>
        <li>Liquide pur et soluté non volatil : température constante. Mélange de deux liquides : la température monte.</li>
        <li>Le composé le plus volatil passe en premier ; plus l’écart des températures d’ébullition est grand, mieux on sépare. Écart faible : colonne.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ds-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ds-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .ds-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ds-in { animation: ds-fondu-in 0.35s ease-out; } @keyframes ds-fondu-in { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Distiller : le principe de la distillation simple</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Montage de distillation : chauffer, lire la température, recueillir le distillat.</div>
      {!enExplore && <div className={`ds-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'erreur' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['erreur', 'Trouvez l’erreur'], ['technique', 'Quelle technique ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIOLET)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="ds-in" key={idE}><Panneau cfg={cfg} idE={idE}/></div>}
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
