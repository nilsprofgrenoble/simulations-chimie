import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { Seg } from "./exploAnim";
import * as M from "./extractionSolvModele";
import { ExtractionScene } from "./ExtractionSolvScene";
import { SvgCriteresCarte, SvgDensiteCarte, SvgFractionnerCarte, SvgEtapesCarte } from "./ExtractionSolvSchemas";

// ====================================================
// SIM 365 — « Extraire une espèce : quel solvant ? » (première STL, SPCL, Chimie et développement durable : synthèses chimiques, extraction).
//  Idées : (1) extraire = faire passer l’espèce de l’eau vers un autre solvant, puis séparer les deux liquides ;
//  (2) un bon solvant d’extraction est non miscible à l’eau, dissout l’espèce bien mieux que l’eau, et reste sûr (principe 5 de la chimie verte) ;
//  (3) la densité place les phases (le robinet est en bas) ; (4) plusieurs petites extractions valent mieux qu’une grosse ; (5) on sèche la phase organique.
//  Capacités visées (jamais affichées) : justifier le choix d’un solvant d’extraction à l’aide de données tabulées ; réaliser une extraction par solvant et un séchage.
//  Modèle : extractionSolvModele.js. Scène : ExtractionSolvScene.jsx.
// ====================================================
const VIOLET = '#7e22ce';
const SIM_ID = 365, CLE_GUIDE = 'extrsolv-guide-v1';
declarerDefis(SIM_ID, [['solvant', 'Choisir le solvant'], ['phase', 'Haut ou bas ?']]);
const IDS = ['but', 'miscible', 'plus', 'securite', 'densite', 'agiter', 'decante', 'robinet', 'cafeine', 'fractionner', 'secher', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const TOUS_I = ['ethanol', 'acetone', 'cyclohexane', 'tetrachloromethane'];
const IMMISC = ['cyclohexane', 'dichloromethane', 'tetrachloromethane'];
const DEF = {
  but: { e: 'diiode', s: null, phase: 'eau', etagere: false },
  miscible: { e: 'diiode', s: 'ethanol', phase: 'verse', cliq: true },
  plus: { e: 'diiode', s: 'cyclohexane', phase: 'verse', cliq: true },
  securite: { e: 'diiode', s: 'tetrachloromethane', phase: 'verse', cliq: true, pictos: true },
  densite: { e: 'diiode', s: 'cyclohexane', phase: 'eau', cliq: true, solvants: IMMISC },
  agiter: { e: 'diiode', s: 'cyclohexane', phase: 'agite', etagere: false },
  decante: { e: 'diiode', s: 'cyclohexane', phase: 'decante', etagere: false },
  robinet: { e: 'diiode', s: 'cyclohexane', phase: 'robinet', etagere: false, robinet: true, focus: ['robinet'] },
  cafeine: { e: 'cafeine', s: 'cyclohexane', phase: 'decante', cliq: true },
  fractionner: { e: 'cafeine', s: 'dichloromethane', phase: 'decante', etagere: false },
  secher: { e: 'cafeine', s: 'dichloromethane', phase: 'soutire', etagere: false },
  fin: { e: 'cafeine', s: 'dichloromethane', phase: 'soutire', etagere: false },
};
const pc = v => `${Math.round(v * 100)} %`;
const nf = v => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: v < 1 ? 1 : 0 });

function Panneau({ cfg, idE }) {
  const [essai, setEssai] = useState({}), [rob, setRob] = useState({});
  const s = essai[idE] ?? cfg.s, ph = rob[idE] ?? cfg.phase;
  return (
    <ExtractionScene key={idE} e={cfg.e} solvant={s} phase={ph} etagere={cfg.etagere !== false} solvants={cfg.solvants} pictos={!!cfg.pictos} focus={cfg.focus || []}
      onSolvant={cfg.cliq ? id => setEssai(x => ({ ...x, [idE]: id })) : undefined}
      onRobinet={cfg.robinet ? () => setRob(x => ({ ...x, [idE]: ph === 'robinet' ? 'soutire' : 'robinet' })) : undefined}/>);
}

// ---------- données tabulées (défi) : une ligne par solvant, lisible aussi sur téléphone ----------
function TableauDonnees({ e }) {
  const E = M.ESPECES[e];
  return (
    <div role="table" aria-label={`Données sur les solvants pour extraire ${M.leE(e)}`} style={{ border: `1.5px solid ${KIT.bord}`, borderRadius: 10, overflow: 'hidden' }}>
      <div role="row" style={{ padding: '6px 10px', background: '#f1f5f9', fontSize: 13.5, color: KIT.txt2 }}><strong>{E.nom}</strong> : solubilité dans l’eau {nf(E.solEau)} g/L</div>
      {E.candidats.map(id => { const S = M.SOLVANTS[id]; return (
        <div key={id} role="row" style={{ padding: '6px 10px', borderTop: `1px solid ${KIT.bord}`, fontSize: 13.5, lineHeight: 1.5, color: KIT.txt }}>
          <div style={{ fontWeight: 800 }}>{S.nom}</div>
          <div>{S.miscible ? <>miscible avec l’eau</> : <>non miscible avec l’eau · {E.nom} dissous : <strong>{nf(E.sol[id])} g/L</strong></>}</div>
          <div style={{ color: KIT.txt2 }}>{S.note}</div>
        </div>); })}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
function Exploration() {
  const [e, setE] = useState('diiode'), [s, setS] = useState(null), [phase, setPhase] = useState('eau'), [n, setN] = useState(1);
  const E = M.ESPECES[e], S = s ? M.SOLVANTS[s] : null, k = S && !S.miscible ? M.K(e, s) : null;
  const choisir = id => { setS(id); setPhase(p => (p === 'eau' ? 'verse' : p)); };
  const changerEspece = x => { setE(x); setS(null); setPhase('eau'); };
  const act = (p, titre, col) => <button type="button" onClick={() => setPhase(p)} disabled={!s} aria-pressed={phase === p} style={{ ...stylePetitBouton(phase === p, col || '#334155'), minHeight: 44 }}>{titre}</button>;
  return (
    <div>
      <style>{`.es-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .es-ex { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>Choisissez l’espèce à extraire, cliquez sur un flacon pour verser le solvant dans l’ampoule, puis enchaînez les gestes. Le robinet de l’ampoule est cliquable.</div>
      <div style={{ marginBottom: 10 }}><Seg label="Espèce à extraire" valeur={e} options={[['diiode', 'Le diiode d’une eau iodée'], ['cafeine', 'La caféine d’un thé']]} onChange={changerEspece}/></div>
      <div className="es-ex">
        <div>
          <ExtractionScene e={e} solvant={s} phase={phase} n={n} solvants={M.ORDRE_SOLVANTS} pictos onSolvant={choisir}
            onRobinet={s && !M.miscible(s) ? () => setPhase(p => (p === 'robinet' ? 'soutire' : p === 'decante' ? 'robinet' : p === 'soutire' ? 'decante' : p)) : undefined}/>
        </div>
        <div>
          <div style={{ ...lbl, marginBottom: 6 }}>Les gestes, dans l’ordre :</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
            {act('verse', '1 · Verser le solvant')}{act('agite', '2 · Agiter')}{act('decante', '3 · Laisser décanter')}{act('robinet', '4 · Ouvrir le robinet')}{act('soutire', '5 · Phase du bas soutirée')}
            <button type="button" onClick={() => { setS(null); setPhase('eau'); }} style={{ ...stylePetitBouton(false), minHeight: 44 }}><Pic n="refresh"/>Recommencer</button>
          </div>
          <div style={{ margin: '10px 0 8px' }}><label htmlFor="es-n" style={lab}>Nombre d’extractions avec {M.V_SOLV} mL de solvant au total</label>
            <select id="es-n" value={n} onChange={ev => setN(+ev.target.value)} style={sty}><option value={1}>1 extraction de {M.V_SOLV} mL</option><option value={3}>3 extractions de {M.V_SOLV / 3} mL</option><option value={6}>6 extractions de {M.V_SOLV / 6} mL</option></select></div>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>{S ? `Bilan avec ${M.leS(s)}` : 'Bilan'}</div>
            {!S ? 'Choisissez un solvant.' : <>
              <div>{M.analyse(e, s).msg}</div>
              {S && !S.miscible && <div style={{ marginTop: 4 }}>Densité {M.nbd(S.d)} : la phase organique est <strong>{S.d < 1 ? 'en haut' : 'en bas'}</strong>.{k != null && <> Quantité extraite en {n} fois : <strong>{pc(M.fractionExtraite(k, n))}</strong>.</>}</div>}
              <div style={{ marginTop: 4, color: KIT.txt2 }}>Ébullition : {S.teb} °C. {S.note.charAt(0).toUpperCase() + S.note.slice(1)}.</div></>}
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationExtractionSolv() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('solvant');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'but', titre: 'Extraire une espèce chimique',
      texte: <>Une solution aqueuse contient du <strong>diiode</strong> (I₂) : elle est brun-jaune. On voudrait récupérer le diiode. Pour cela on réalise une <strong>extraction par solvant</strong> : on met la solution en contact avec un autre liquide, le <strong>solvant d’extraction</strong>, où l’espèce passe de préférence. Il reste ensuite à séparer les deux liquides.</>,
      tache: { type: 'qcm', q: 'Quel est le principe d’une extraction par solvant ?', options: ['transformer le diiode en une autre espèce grâce à un réactif', 'évaporer l’eau jusqu’à ce que l’espèce reste seule dans le récipient', 'faire passer l’espèce de l’eau vers un autre liquide, puis séparer', 'filtrer la solution pour retenir l’espèce sur du papier-filtre'], bonne: 2,
        expl: 'L’espèce est dissoute dans l’eau ; on la fait passer dans un second liquide qui ne se mélange pas à l’eau, puis on sépare les deux liquides. Aucune transformation chimique n’a lieu.', indice: 'Le mot « extraire » : retirer l’espèce de son milieu pour la mettre ailleurs.' } },
    { id: 'miscible', titre: 'Un solvant qui se mélange à l’eau ?',
      texte: <>On verse un solvant sur 100 mL d’eau iodée dans une <strong>ampoule à décanter</strong>. Deux liquides sont <strong>miscibles</strong> s’ils forment un seul liquide homogène ; ils sont <strong>non miscibles</strong> s’ils restent en deux couches, appelées <strong>phases</strong>. Ici, on a versé de l’éthanol. Cliquez aussi sur les autres flacons pour comparer.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’éthanol ne peut-il pas servir à extraire le diiode ?', options: ['il est plus lourd que l’eau et reste toujours au fond', 'il se mélange à l’eau : une seule phase', 'il ne dissout pas du tout le diiode', 'il réagit avec le diiode et forme un précipité'], bonne: 1,
        expl: 'L’éthanol et l’eau se mélangent complètement : on obtient un seul liquide. Sans deux phases, l’ampoule ne sépare rien. Un solvant d’extraction doit être non miscible avec l’eau.', indice: 'Regardez l’ampoule : combien de couches voyez-vous ?' } },
    { id: 'plus', titre: 'L’espèce doit préférer le solvant',
      texte: <>Le cyclohexane ne se mélange pas à l’eau : on obtient deux phases. Cela ne suffit pas : l’espèce doit aussi <strong>passer dans le solvant</strong>. On compare sa <strong>solubilité</strong>, la masse maximale dissoute par litre de liquide. Solubilité du diiode : <strong>0,3 g/L</strong> dans l’eau ; <strong>25 g/L</strong> dans le cyclohexane.</>,
      tache: { type: 'qcm', q: 'Pourquoi le diiode quittera-t-il l’eau pour le cyclohexane ?', options: ['le cyclohexane est non miscible avec l’eau', 'il est plus soluble dans le cyclohexane que dans l’eau', 'le cyclohexane est moins dense que l’eau', 'il est moins soluble dans le cyclohexane que dans l’eau'], bonne: 1,
        expl: '25 g/L contre 0,3 g/L : le diiode est environ 80 fois plus soluble dans le cyclohexane, il s’y répartit donc de préférence. La non-miscibilité sépare les phases et la densité les place, mais seule la solubilité fait passer l’espèce.', indice: 'Comparez les deux solubilités.' } },
    { id: 'securite', titre: 'Un solvant sûr',
      texte: <>Le tétrachlorométhane (CCl₄) ne se mélange pas à l’eau et dissout très bien le diiode (30 g/L). Regardez maintenant les <strong>pictogrammes de danger</strong> sur son flacon.</>,
      tache: { type: 'qcm', q: 'Pourquoi n’utilise-t-on pas le tétrachlorométhane ?', options: ['il est trop inflammable pour entrer dans un laboratoire', 'il dissout moins bien le diiode que l’eau', 'il est toxique et détruit la couche d’ozone', 'il se mélange à l’eau et ne forme qu’une phase'], bonne: 2,
        expl: 'Chimiquement, il conviendrait. Mais il est toxique, cancérogène suspecté et détruit la couche d’ozone : on utilise un solvant plus sûr (principe 5 de la chimie verte). Le cyclohexane convient ; il reste inflammable et nocif pour l’environnement, donc on le manipule sous hotte, loin des flammes.', indice: 'Lisez les pictogrammes : tête de mort, santé, environnement.' } },
    { id: 'densite', titre: 'Haut ou bas ?', retenirTitre: 'Un bon solvant d’extraction', retenir: <><SvgCriteresCarte/><ul style={ULS}><li>Le bon solvant dépend de l’espèce à extraire.</li></ul></>,
      texte: <>On verse du cyclohexane (<strong>d = 0,78</strong>) sur l’eau (d = 1,00). La <strong>densité</strong> d compare la masse d’un volume de liquide à celle du même volume d’eau.</>,
      tache: { type: 'qcm', q: 'Où sera la phase de cyclohexane dans l’ampoule ?', options: ['en bas, car il est moins dense que l’eau', 'en haut, car il est moins dense que l’eau', 'en haut, car il est plus dense que l’eau', 'mélangée à l’eau dans toute l’ampoule à décanter'], bonne: 1,
        expl: 'Le liquide le moins dense flotte sur l’autre : le cyclohexane (0,78) se place au-dessus de l’eau (1,00). Un solvant de densité supérieure à 1, comme le dichlorométhane (1,33), formerait la phase du bas.', indice: 'Qu’est-ce qui flotte : le plus léger ou le plus lourd ?' } },
    { id: 'agiter', titre: 'Agiter, puis dégazer', retenirTitre: 'Haut ou bas ?', retenir: <><SvgDensiteCarte/></>,
      texte: <>On <strong>bouche</strong> l’ampoule, on la retourne et on <strong>agite</strong> : chaque phase se divise en fines gouttelettes, ce qui multiplie la surface de contact. Régulièrement, on retourne l’ampoule robinet vers le haut et on l’<strong>ouvre</strong> un instant pour <strong>dégazer</strong> : la vapeur du solvant fait monter la pression.</>,
      tache: { type: 'qcm', q: 'Pourquoi agite-t-on l’ampoule ?', options: ['pour chauffer le mélange et évaporer le solvant', 'pour que les deux liquides restent mélangés pour toujours', 'pour augmenter la surface de contact des deux phases', 'pour détruire le diiode avant la séparation'], bonne: 2,
        expl: 'En divisant une phase en gouttelettes dans l’autre, on agrandit la surface par laquelle l’espèce passe : la répartition entre les deux liquides est atteinte plus vite. Dès qu’on arrête, les liquides non miscibles se séparent de nouveau.', indice: 'L’espèce traverse la surface qui sépare les deux liquides.' } },
    { id: 'decante', titre: 'Laisser décanter',
      texte: <>On pose l’ampoule sur son support et on attend : les gouttelettes se rassemblent et les deux phases se séparent de nouveau. Regardez leurs couleurs : le diiode est <strong>brun-jaune</strong> dans l’eau et <strong>violet</strong> dans le cyclohexane.</>,
      tache: { type: 'qcm', q: 'Quelle phase contient maintenant la plus grande partie du diiode ?', options: ['la phase aqueuse, en bas de l’ampoule', 'la phase aqueuse, en haut', 'la phase organique, en bas', 'la phase organique, en haut'], bonne: 3,
        expl: 'La phase du haut est violette : c’est le cyclohexane, chargé de diiode. La phase aqueuse du bas est presque décolorée : elle en contient peu. Le transfert n’est pas total, mais il est très avancé.', indice: 'Quelle couleur est celle du diiode dans le cyclohexane ?' } },
    { id: 'robinet', titre: 'Séparer les deux phases',
      texte: <>On retire d’abord le <strong>bouchon</strong> : sans entrée d’air, le liquide coulerait mal. Puis on ouvre le <strong>robinet</strong> (cliquez dessus) : il est en bas de l’ampoule. On le ferme dès que la phase du bas est passée, sans laisser sortir celle du haut.</>,
      tache: { type: 'qcm', q: 'Quelle phase recueille-t-on en premier dans le bécher ?', options: ['la phase du haut (ici, le cyclohexane)', 'la phase du bas (ici, l’eau)', 'les deux en même temps, mélangées', 'celle qui contient le diiode, dans tous les cas'], bonne: 1,
        expl: 'Le robinet est au bas de l’ampoule : la phase la plus dense sort d’abord. Ici, c’est l’eau. Le cyclohexane violet reste dans l’ampoule ; on le versera ensuite par le haut dans un autre récipient.', indice: 'Où est le robinet ?' } },
    { id: 'cafeine', titre: 'Une autre espèce, un autre solvant',
      texte: <>On veut maintenant extraire la <strong>caféine</strong> d’un thé fort. La méthode est la même, mais le solvant convient-il encore ? La caféine est incolore : elle est dessinée par des points bleus. Cliquez sur chaque flacon et regardez où vont les points. Solubilité de la caféine : eau 22 g/L ; cyclohexane 0,5 g/L ; dichlorométhane 140 g/L.</>,
      tache: { type: 'qcm', q: 'Quel solvant retenir pour extraire la caféine du thé ?', options: ['le cyclohexane, qui convenait pour le diiode', 'l’éthanol, car la caféine s’y dissout bien', 'le dichlorométhane, non miscible, bon solvant', 'le tétrachlorométhane, non miscible avec l’eau'], bonne: 2,
        expl: 'Le dichlorométhane est non miscible à l’eau et la caféine y est environ six fois plus soluble que dans l’eau (140 g/L contre 22 g/L). Le cyclohexane convenait pour le diiode, pas pour la caféine (0,5 g/L) : le bon solvant dépend de l’espèce. Le dichlorométhane est suspecté cancérogène : on le manipule sous hotte.', indice: 'Cherchez le solvant non miscible dans lequel la caféine est plus soluble que dans l’eau, et qui reste autorisé.' } },
    { id: 'fractionner', titre: 'Une grosse extraction ou plusieurs petites ?',
      texte: <>Une seule extraction ne retire pas toute la caféine : il en reste dans l’eau (points bleus). On dispose de <strong>30 mL</strong> de dichlorométhane. Deux façons de faire : une extraction avec les 30 mL, ou trois extractions avec <strong>10 mL</strong> chacune (on soutire la phase organique, puis on remet du solvant neuf sur la phase aqueuse).</>,
      tache: { type: 'qcm', q: 'Quelle façon extrait le plus de caféine ?', options: ['une seule extraction avec les 30 mL en une fois, plus rapide', 'trois extractions de 10 mL : le solvant est renouvelé', 'les deux méthodes extraient exactement autant de caféine', 'cela ne dépend que de la durée d’agitation du mélange'], bonne: 1,
        expl: 'À chaque extraction, la caféine se répartit entre l’eau et du solvant neuf. En renouvelant le solvant, on en retire de nouveau : trois fois 10 mL extraient davantage qu’une fois 30 mL, pour le même volume total.', indice: 'À chaque fois, le solvant ajouté ne contient pas encore de caféine.' } },
    { id: 'secher', titre: 'Sécher la phase organique', retenirTitre: 'Plusieurs petites extractions', retenir: <><SvgFractionnerCarte/></>,
      texte: <>La phase organique recueillie contient encore des <strong>traces d’eau</strong>. On y ajoute un <strong>sel anhydre</strong>, par exemple du sulfate de magnésium (MgSO₄) : il fixe l’eau. Quand il ne forme plus d’amas et reste en poudre qui s’écoule, la phase est sèche ; on <strong>filtre</strong> alors le sel.</>,
      tache: { type: 'qcm', q: 'Pourquoi sèche-t-on la phase organique ?', options: ['pour éliminer les traces d’eau avant l’évaporation', 'pour augmenter la solubilité de l’espèce dans le solvant', 'pour séparer les deux phases dans l’ampoule à décanter', 'pour récupérer l’eau du solvant et la réutiliser'], bonne: 0,
        expl: 'Une phase organique qui vient d’être en contact avec l’eau en garde des traces. Le sel anhydre les retient ; on filtre ensuite pour ne garder que la solution de l’espèce dans le solvant. Il reste à évaporer le solvant pour récupérer l’espèce.', indice: 'Que contient encore la phase organique, à part la caféine et le solvant ?' } },
    { id: 'fin', titre: 'Le bilan', retenirTitre: 'Une extraction, pas à pas', retenir: <><SvgEtapesCarte/></>,
      texte: <>Pour <strong>extraire une espèce</strong> : choisir un solvant non miscible avec l’eau, dans lequel l’espèce est bien plus soluble que dans l’eau, et assez sûr ; agiter en dégazant, laisser décanter, soutirer la phase du bas, fractionner si besoin, puis sécher la phase organique. Le bon solvant dépend de l’espèce : le cyclohexane pour le diiode, le dichlorométhane pour la caféine. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'solvant' ? { genre: 'solvant', d: M.tirageSolvant(), rep: null, verifie: false } : { genre: 'phase', d: M.tiragePhase(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIOLET)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'solvant' ? M.diagSolvant(defi.d, defi.rep) : M.diagPhase(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'solvant' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="es-verif" onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Bravo. ${defi.msg}` : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'solvant') {
      const E = M.ESPECES[d.e];
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir le solvant</div>
        <div style={{ ...lbl, marginBottom: 8 }}>On veut extraire <strong>{M.leE(d.e)}</strong> d’{d.e === 'diiode' ? 'une eau iodée' : 'un thé fort'}. Lisez le tableau, puis cliquez sur le flacon du solvant à utiliser. Un seul convient.</div>
        <TableauDonnees e={d.e}/>
        <div style={{ marginTop: 8 }}><ExtractionScene e={d.e} solvant={defi.rep} phase={defi.rep ? 'verse' : 'eau'} solvants={d.options} pictos onSolvant={repondre}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>{defi.rep ? `Votre choix : ${M.leS(defi.rep)}` : 'Cliquez sur un flacon.'}</div>
        <IndiceDefi cache={false}>Éliminez d’abord les solvants miscibles à l’eau, puis ceux dans lesquels l’espèce est peu soluble, puis celui dont l’usage est proscrit.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagSolvant(d, d.bonne).msg}</div>}
      </div>);
    }
    const S = M.SOLVANTS[d.s];
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : haut ou bas ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{d.quoi === 'haut'
        ? <>On verse {S.art === 'l’' ? 'de l’' : 'du '}<strong>{S.nom}</strong> (densité {M.nbd(S.d)}) dans une ampoule qui contient de l’eau (densité 1,00). Quelle phase sera <strong>en haut</strong> ?</>
        : <>Après agitation et décantation d’un mélange d’eau et {S.art === 'l’' ? 'd’' : 'de '}<strong>{S.nom}</strong> (densité {M.nbd(S.d)}), on ouvre le robinet. Quelle phase <strong>sort la première</strong> ?</>}</div>
      <ExtractionScene e="diiode" solvant={d.s} phase={defi.verifie ? 'decante' : 'eau'} solvants={[d.s]} etiquettes={defi.verifie}/>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{[['eau', 'la phase aqueuse'], [d.s, 'la phase organique']].map(([v, l]) => <button key={v} type="button" onClick={() => repondre(v)} aria-pressed={defi.rep === v} style={{ ...stylePetitBouton(defi.rep === v, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{l}</button>)}</div>
      <IndiceDefi cache={false}>Le liquide le moins dense flotte sur l’autre. Le robinet est tout en bas de l’ampoule.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagPhase(d, M.bonnePhase(d)).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Ordres de grandeur pédagogiques</strong>, à 20 °C : densités (éthanol et acétone 0,79 ; cyclohexane 0,78 ; dichlorométhane 1,33 ; tétrachlorométhane 1,59), températures d’ébullition (éthanol 78 °C, acétone 56 °C, cyclohexane 81 °C, dichlorométhane 40 °C, tétrachlorométhane 77 °C) et solubilités arrondies (diiode : eau 0,3 g/L, cyclohexane 25 g/L, tétrachlorométhane 30 g/L ; caféine : eau 22 g/L, dichlorométhane 140 g/L, cyclohexane 0,5 g/L).</li>
      <li><strong>Rapport de solubilités</strong> : on prend comme rapport de concentrations à l’équilibre (coefficient de partage) le rapport des solubilités dans chaque liquide. C’est une approximation valable pour une espèce peu concentrée qui ne réagit pas avec le solvant ; les vraies valeurs mesurées diffèrent.</li>
      <li><strong>Quantité extraite</strong> : avec K le rapport des solubilités, 100 mL de solution aqueuse et un volume total de solvant de 30 mL partagé en n extractions, la fraction restant dans l’eau vaut 1 divisé par (1 + K × V/Ve) à la puissance n, avec V le volume de solvant de chaque extraction et Ve = 100 mL. Équilibre supposé atteint à chaque agitation, sans émulsion.</li>
      <li><strong>Solvant valable</strong> : non miscible avec l’eau, espèce au moins trois fois plus soluble dans le solvant que dans l’eau, usage non proscrit. Le tétrachlorométhane est écarté (toxique, détruit la couche d’ozone) ; le dichlorométhane, suspecté cancérogène, est conservé pour la caféine mais se manipule sous hotte, et on lui cherche un remplaçant.</li>
      <li><strong>Caféine</strong> : l’acidité de la solution et les autres espèces du thé sont ignorées ; la caféine est incolore et dessinée par des points. Phases supposées parfaitement séparées, volumes dessinés non à l’échelle.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec le diiode, essayez chaque solvant : lesquels donnent deux phases ? Dans lesquels le diiode passe-t-il ?</li>
        <li>Avec la caféine, quel solvant faut-il utiliser ? Le même que pour le diiode ?</li>
        <li>Pour chaque solvant non miscible, la phase organique est-elle en haut ou en bas ? Quelle phase sort la première ?</li>
        <li>Avec la caféine et le dichlorométhane, comparez 1, 3 et 6 extractions : que devient la quantité extraite ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un bon solvant d’extraction : non miscible avec l’eau, l’espèce y est bien plus soluble que dans l’eau, il est assez sûr.</li>
        <li>La densité place les phases ; le robinet est en bas, la phase du bas sort la première.</li>
        <li>Plusieurs petites extractions extraient davantage qu’une seule grosse. On sèche ensuite la phase organique.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .es-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .es-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .es-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .es-in { animation: es-fondu-in 0.35s ease-out; } @keyframes es-fondu-in { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Extraire une espèce : quel solvant ?</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Ampoule à décanter : choisir le solvant, agiter, décanter, soutirer, sécher.</div>
      {!enExplore && <div className={`es-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'solvant' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['solvant', 'Choisir le solvant'], ['phase', 'Haut ou bas ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIOLET)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="es-in" key={idE}><Panneau cfg={cfg} idE={idE}/></div>}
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
