import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { Seg } from "./exploAnim";
import * as M from "./recristModele";
import { ErlenScene, SolubCourbe, BarresBilan } from "./RecristScene";
import { SvgPrincipeCarte, SvgSolvantCarte, SvgEtapesCarte, SvgPertesCarte } from "./RecristSchemas";

// ====================================================
// SIM 367 — « Recristalliser un solide » (première STL, SPCL, Chimie et développement durable : synthèses chimiques, séparation et purification).
//  Idées : (1) la solubilité d’un solide augmente avec la température : on dissout à chaud, il cristallise à froid ;
//  (2) le bon solvant dissout beaucoup le produit à chaud, peu à froid, et laisse l’impureté dissoute ; (3) on utilise le minimum de solvant bouillant ;
//  (4) refroidissement lent, filtration sous vide, lavage avec très peu de solvant froid, séchage ; (5) le rendement est toujours inférieur à 100 %.
//  Capacités visées (jamais affichées) : expliquer le principe d’une recristallisation en justifiant le choix du solvant ; réaliser une recristallisation (filtration, filtration sous vide, séchage).
//  Modèle : recristModele.js. Scène : RecristScene.jsx. Produit P et impureté I fictifs : solubilités arrondies, annoncées dans les hypothèses.
// ====================================================
const VIOLET = '#7e22ce';
const SIM_ID = 367, CLE_GUIDE = 'recrist-guide-v1';
declarerDefis(SIM_ID, [['solvant', 'Choisir le solvant'], ['cause', 'Pourquoi ça a raté ?']]);
const IDS = ['pourquoi', 'chaud', 'solvant', 'impurete', 'minimum', 'filtrechaud', 'lent', 'vide', 'lavage', 'rendement', 'controle', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const VM = M.Vmin('eau');
const pc = v => `${Math.round(v * 100)} %`;
const DEF = {
  pourquoi: { solv: 'eau', T: 20, vol: VM, etiquettes: ['solvant', 'cristaux'] },
  chaud: { solv: 'eau', T: 20, vol: VM, ctrlT: true, courbe: true, etiquettes: ['dissous', 'cristaux'] },
  solvant: { solv: 'eau', T: 20, vol: 'min', ctrlSolv: ['eau', 'ethanol', 'cyclohexane'], ctrlT: true, courbe: true, etiquettes: [] },
  impurete: { solv: 'eau', T: 20, vol: 'min', ctrlSolv: ['eau', 'toluene'], ctrlT: true, courbe: true, showI: true, barres: true, etiquettes: [] },
  minimum: { solv: 'eau', T: 0, vol: VM, bain: true, ctrlExc: true, barres: true, etiquettes: ['glace'] },
  filtrechaud: { solv: 'eau', T: 100, vol: VM, chauffe: true, etiquettes: ['chauffe', 'solvant'] },
  lent: { solv: 'eau', T: 100, vol: VM, ctrlT: true, barres: true, etiquettes: [] },
  vide: { solv: 'eau', T: 0, vol: VM, mode: 'buchner', etiquettes: ['buchner', 'papier', 'solide', 'filtrat', 'vide'] },
  lavage: { solv: 'eau', T: 0, vol: VM, mode: 'buchner', lave: true, etiquettes: ['papier', 'solide'] },
  rendement: { solv: 'eau', T: 0, vol: VM, mode: 'buchner', sec: true, etiquettes: ['solide'] },
  controle: { solv: 'eau', T: 0, vol: VM, mode: 'buchner', sec: true, etiquettes: [] },
  fin: { solv: 'eau', T: 0, vol: VM, bain: true, etiquettes: ['glace', 'cristaux'] },
};

function Panneau({ cfg, idE }) {
  const [solv, setSolv] = useState(cfg.solv), [T, setT] = useState(cfg.T), [exc, setExc] = useState(1);
  const Tb = M.SOLV[solv].Tb, vol = cfg.ctrlExc ? M.Vmin(solv) * exc : cfg.vol === 'min' ? M.Vmin(solv) : cfg.vol;
  const Te = Math.min(T, Tb);
  return (
    <div key={idE}>
      <ErlenScene solv={solv} T={Te} vol={vol} mode={cfg.mode || 'flask'} bain={cfg.bain} chauffe={cfg.chauffe || Te >= Tb - 1} lave={cfg.lave} sec={cfg.sec} etiquettes={cfg.etiquettes.filter(z => (z !== 'cristaux' || M.etat(solv, Te, vol).cP > 0.3) && (z !== 'dissous' || M.etat(solv, Te, vol).dP > 0.3))}/>
      {cfg.ctrlSolv && <div style={{ marginTop: 8 }}><Seg label="Solvant" valeur={solv} options={cfg.ctrlSolv.map(s => [s, M.SOLV[s].nom])} onChange={v => { setSolv(v); setT(20); }}/></div>}
      {cfg.ctrlT && <label style={{ display: 'block', marginTop: 8, fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Température : {Math.round(Te)} °C
        <input type="range" min={0} max={Tb} step={1} value={Te} onChange={ev => setT(+ev.target.value)} style={{ width: '100%', minHeight: 44 }} aria-label="Température du mélange"/></label>}
      {cfg.ctrlExc && <div style={{ marginTop: 8 }}><Seg label="Volume de solvant utilisé" valeur={exc} options={[[1, `minimum (${Math.round(VM)} mL)`], [2, `2 fois plus`], [4, '4 fois plus'], [8, '8 fois plus']]} onChange={setExc}/></div>}
      {cfg.courbe && <div style={{ marginTop: 10 }}><SolubCourbe solv={solv} T={Te} vol={vol} showI={cfg.showI}/></div>}
      {cfg.barres && <BarresBilan solv={solv} T={Te} vol={vol}/>}
    </div>);
}

// ---------- données tabulées (défi) ----------
function TableauDonnees({ ordre }) {
  const g = v => M.nbp(v, v < 10 ? 1 : 0);
  return (
    <div role="table" aria-label="Solubilités du produit P et de l’impureté I dans quatre solvants" style={{ border: `1.5px solid ${KIT.bord}`, borderRadius: 10, overflow: 'hidden' }}>
      <div role="row" style={{ padding: '6px 10px', background: '#f1f5f9', fontSize: 13.5, color: KIT.txt2 }}>On veut purifier <strong>5 g</strong> de P contenant <strong>0,5 g</strong> d’impureté I. Solubilités en g/L, à 20 °C puis à l’ébullition.</div>
      {ordre.map(id => { const S = M.SOLV[id]; return (
        <div key={id} role="row" style={{ padding: '6px 10px', borderTop: `1px solid ${KIT.bord}`, fontSize: 13.5, lineHeight: 1.5, color: KIT.txt }}>
          <div style={{ fontWeight: 800 }}>{S.nom} <span style={{ fontWeight: 400, color: KIT.txt2 }}>(ébullition {S.Tb} °C)</span></div>
          <div>P : <strong>{g(S.P[0])}</strong> à 20 °C, <strong>{g(S.P[1])}</strong> à {S.Tb} °C</div>
          <div>I : <strong>{g(S.I[0])}</strong> à 20 °C, <strong>{g(S.I[1])}</strong> à {S.Tb} °C</div>
        </div>); })}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
function Exploration() {
  const [solv, setSolv] = useState('eau'), [T, setT] = useState(100), [exc, setExc] = useState(1), [vue, setVue] = useState('flask');
  const S = M.SOLV[solv], Te = Math.min(T, S.Tb), vol = M.Vmin(solv) * exc, b = M.bilan(solv, exc, Te), j = M.jugement(solv);
  const pre = (v, titre) => <button type="button" onClick={() => setT(v)} aria-pressed={Te === v} style={{ ...stylePetitBouton(Te === v, '#334155'), minHeight: 44 }}>{titre}</button>;
  return (
    <div>
      <style>{`.rc-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .rc-ex { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>On recristallise 5 g d’un produit P qui contient 0,5 g d’une impureté I. Choisissez le solvant, le volume utilisé et la température, et regardez ce qui est dissous ou cristallisé. La courbe de solubilité de P et de I s’affiche à droite.</div>
      <div className="rc-ex">
        <div>
          <ErlenScene solv={solv} T={Te} vol={vol} mode={vue} bain={Te <= 5} chauffe={Te >= S.Tb - 1} etiquettes={vue === 'flask' ? ['solvant', ...(M.etat(solv, Te, vol).cP > 0.3 ? ['cristaux'] : []), ...(M.etat(solv, Te, vol).dP > 0.3 ? ['dissous'] : [])] : ['buchner', 'papier', 'solide', 'filtrat', 'vide']}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{pre(S.Tb, 'Au reflux')}{pre(20, 'Température ambiante')}{pre(0, 'Bain de glace')}</div>
          <label style={{ display: 'block', marginTop: 8, fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Température : {Math.round(Te)} °C
            <input type="range" min={0} max={S.Tb} step={1} value={Te} onChange={ev => setT(+ev.target.value)} style={{ width: '100%', minHeight: 44 }} aria-label="Température du mélange"/></label>
        </div>
        <div>
          <div style={{ display: 'grid', gap: 8, marginBottom: 10 }}>
            <div><label htmlFor="rc-s" style={lab}>Solvant</label>
              <select id="rc-s" value={solv} onChange={ev => { setSolv(ev.target.value); setT(20); }} style={sty}>{M.ORDRE.map(s => <option key={s} value={s}>{M.SOLV[s].nom} (ébullition {M.SOLV[s].Tb} °C)</option>)}</select></div>
            <div><label htmlFor="rc-v" style={lab}>Volume de solvant utilisé</label>
              <select id="rc-v" value={exc} onChange={ev => setExc(+ev.target.value)} style={sty}>{[1, 1.5, 2, 4, 8].map(f => <option key={f} value={f}>{f === 1 ? 'volume minimal' : `${String(f).replace('.', ',')} fois le volume minimal`} ({M.nbp(M.Vmin(solv) * f, 0)} mL)</option>)}</select></div>
            <Seg label="Vue" valeur={vue} options={[['flask', 'Erlenmeyer'], ['buchner', 'Filtration sous vide']]} onChange={setVue}/>
          </div>
          <SolubCourbe solv={solv} T={Te} vol={vol} showI/>
          <BarresBilan solv={solv} T={Te} vol={vol}/>
          <div style={{ ...styleBoite, marginTop: 10, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>Bilan à {Math.round(Te)} °C</div>
            Produit récupéré : <strong>{M.nbp(b.recu, 2)} g</strong> sur 5 g, soit un rendement de <strong>{pc(b.rendement)}</strong>. Pureté du solide : <strong>{pc(b.puretes)}</strong> (au départ : {pc(b.brut)}).
            <div style={{ marginTop: 4, color: j.ok ? '#15803d' : KIT.txt2 }}>{j.msg}</div>
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationRecrist() {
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
    { id: 'pourquoi', titre: 'Purifier un solide',
      texte: <>Une synthèse donne un solide <strong>brut</strong> : le produit <strong>P</strong>, mêlé à un peu d’une <strong>impureté</strong> I. Pour le purifier on le <strong>recristallise</strong> : on le dissout dans un solvant chaud, puis on laisse refroidir pour que P <strong>cristallise</strong>. Ici, 5 g de P et 0,5 g de I sont dans l’eau froide : le solide reste presque entier au fond.</>,
      tache: { type: 'qcm', q: 'Quel est le but d’une recristallisation ?', options: ['transformer P en un autre produit grâce à une réaction chimique avec le solvant', 'séparer P de ses impuretés en passant par une solution puis des cristaux', 'faire évaporer tout le solvant pour récupérer l’ensemble du solide brut sans rien séparer', 'rendre le produit liquide pour pouvoir le filtrer'], bonne: 1,
        expl: 'On purifie le solide sans le transformer : P est dissous puis cristallise de nouveau, plus pur, pendant que l’impureté reste en solution.', indice: 'Pensez au mot « purifier ».' } },
    { id: 'chaud', titre: 'Chaud, froid : la solubilité change',
      texte: <>La <strong>solubilité</strong> d’un solide dans un solvant est la masse maximale qui s’y dissout par litre. Elle <strong>augmente avec la température</strong> pour la plupart des solides. Faites varier la température avec le curseur : à 20 °C, il reste des cristaux ; vers 100 °C, tout est dissous. Quand la courbe passe au-dessus de la ligne violette (la quantité de P introduite), tout P est dissous.</>,
      tache: { type: 'qcm', q: 'Pourquoi des cristaux apparaissent-ils quand on refroidit la solution chaude ?', options: ['le solvant s’évapore peu à peu quand on le refroidit, ce qui concentre la solution', 'la solubilité de P baisse : il y a plus de P que le solvant ne peut en dissoudre', 'le froid transforme P dissous en une autre espèce solide insoluble', 'l’impureté se transforme en cristaux de P quand la température baisse'], bonne: 1,
        expl: 'En refroidissant, la solubilité de P diminue : le solvant ne peut plus garder tout P dissous, l’excédent cristallise.', indice: 'Regardez la courbe : que devient la solubilité quand la température baisse ?' } },
    { id: 'solvant', titre: 'Choisir le solvant', retenirTitre: 'Recristalliser', retenir: <><SvgPrincipeCarte/></>,
      texte: <>Le solvant doit convenir à P. Pour chaque solvant, faites varier la température et regardez la courbe de solubilité de P ; le volume de solvant est calculé pour dissoudre exactement les 5 g de P à l’ébullition.</>,
      tache: { type: 'qcm', q: 'Quel solvant convient le mieux pour P ?', options: ['le cyclohexane : P y est très peu soluble, à chaud comme à froid', 'l’éthanol : P y est très soluble, même à froid et à toute température', 'l’eau : P est peu soluble à froid, très soluble à chaud', 'aucun des trois'], bonne: 2,
        expl: 'Dans l’eau, la solubilité de P passe de 2 g/L à 20 °C à 60 g/L à 100 °C : on dissout à chaud, puis P cristallise à froid. Dans l’éthanol, P reste dissous à froid ; dans le cyclohexane, il ne se dissout presque pas, même bouillant (il faudrait plus de 8 L).', indice: 'Cherchez la courbe qui monte fortement et qui est basse à froid.' } },
    { id: 'impurete', titre: 'Et l’impureté ?',
      texte: <>Il faut aussi regarder l’<strong>impureté I</strong> (courbe orange) : elle doit rester <strong>dissoute à froid</strong>, pour ne pas cristalliser avec P. Comparez l’eau et le toluène à 20 °C avec le curseur, et regardez les barres : ce qui est cristallisé de P et de I.</>,
      tache: { type: 'qcm', q: 'Pourquoi le toluène ne convient-il pas pour purifier P ?', options: ['il bout à une température trop basse pour dissoudre le produit', 'il dissout trop de P même lorsque la solution est refroidie', 'l’impureté y cristallise aussi à froid, avec P', 'P ne s’y dissout pas à chaud'], bonne: 2,
        expl: 'Dans le toluène, l’impureté est peu soluble à froid : elle cristallise en même temps que P et le solide n’est pas purifié. Dans l’eau, elle reste dissoute et part dans le filtrat.', indice: 'Regardez la barre orange à 20 °C.' } },
    { id: 'minimum', titre: 'Le minimum de solvant', retenirTitre: 'Le bon solvant', retenir: <><SvgSolvantCarte/></>,
      texte: <>Le solide est dans l’eau bouillante, puis refroidi dans un bain de glace. On peut utiliser le <strong>volume minimal</strong> de solvant bouillant, juste ce qu’il faut pour dissoudre P, ou en mettre davantage. Changez le volume et regardez les barres : la masse de P cristallisée.</>,
      tache: { type: 'qcm', q: 'Pourquoi utilise-t-on le minimum de solvant bouillant ?', options: ['pour que P cristallise beaucoup plus vite pendant le refroidissement', 'pour qu’il reste le moins possible de P dissous à froid', 'pour que l’impureté se dissolve entièrement dans le solvant bouillant', 'pour que l’ébullition soit plus régulière'], bonne: 1,
        expl: 'À froid, il reste toujours de P dissous, proportionnellement au volume de solvant. Plus on en met, plus on en perd.', indice: 'À froid, la masse dissoute vaut la solubilité multipliée par le volume.' } },
    { id: 'filtrechaud', titre: 'Filtrer à chaud', retenirTitre: 'Le produit perdu', retenir: <><SvgPertesCarte/></>,
      texte: <>Le produit est dissous dans l’eau bouillante. Il arrive que le solide brut contienne un peu de <strong>poussière ou de sable</strong> qui ne se dissout pas, même à chaud.</>,
      tache: { type: 'qcm', q: 'Que fait-on avant de laisser refroidir ?', options: ['on refroidit tout de suite : le solide se retirera à la fin', 'on filtre la solution encore chaude pour retenir le solide non dissous', 'on ajoute du solvant froid pour le dissoudre à la fin de la manipulation', 'on laisse bouillir jusqu’à évaporation complète'], bonne: 1,
        expl: 'On filtre la solution chaude, pour retenir le solide insoluble. Il faut le faire à chaud, sinon P cristallise déjà dans le filtre.', indice: 'On cherche à retirer un solide qui n’est pas dissous.' } },
    { id: 'lent', titre: 'Refroidir lentement',
      texte: <>On laisse maintenant la solution refroidir. Faites baisser la température avec le curseur, de 100 °C vers 0 °C. On refroidit d’abord <strong>lentement</strong> à l’air, puis on termine dans un <strong>bain de glace</strong> pour faire cristalliser le plus de P possible.</>,
      tache: { type: 'qcm', q: 'Pourquoi laisse-t-on d’abord refroidir lentement ?', options: ['pour obtenir de plus gros cristaux, plus purs', 'pour que le solvant refroidisse en même temps que le thermomètre', 'pour que P se dissolve mieux pendant le refroidissement', 'pour éviter que l’impureté ne se dissolve'], bonne: 0,
        expl: 'Un refroidissement lent laisse des cristaux se former progressivement et réguliers, qui excluent l’impureté. Un refroidissement brutal donne une fine poudre qui piège de l’impureté. Le bain de glace, ensuite, fait cristalliser davantage.', indice: 'Des cristaux qui se forment lentement ont le temps de se ranger.' } },
    { id: 'vide', titre: 'Filtrer sous vide',
      texte: <>On sépare les cristaux du liquide par <strong>filtration sous vide</strong> : un entonnoir <strong>Büchner</strong>, garni d’un papier-filtre, sur une fiole à vide reliée à une trompe à eau. L’aspiration fait passer le liquide, appelé <strong>filtrat</strong> ou eaux-mères, et retient les cristaux.</>,
      tache: { type: 'qcm', q: 'Quel est l’intérêt de la filtration sous vide ?', options: ['elle transforme les eaux-mères en cristaux de P supplémentaires', 'elle chauffe les cristaux pour les sécher complètement', 'elle est rapide et laisse un solide assez essoré', 'elle élimine l’impureté solide en la faisant réagir avec le papier'], bonne: 2,
        expl: 'L’aspiration accélère le passage du liquide et essore le solide : on récupère des cristaux assez secs, alors qu’une filtration par gravité est plus lente.', indice: 'Pensez à la vitesse de la filtration et à l’état du solide.' } },
    { id: 'lavage', titre: 'Laver les cristaux',
      texte: <>Les cristaux sont encore mouillés d’<strong>eaux-mères</strong>, qui contiennent l’impureté dissoute. On les <strong>lave</strong> sur le Büchner en versant un petit peu de solvant et en aspirant.</>,
      tache: { type: 'qcm', q: 'Avec quel solvant lave-t-on les cristaux ?', options: ['beaucoup de solvant bouillant', 'très peu de solvant froid', 'du solvant à la température de la pièce, sans compter', 'on ne lave jamais, pour ne rien perdre'], bonne: 1,
        expl: 'Le solvant froid dissout très peu de P : on chasse les eaux-mères sans redissoudre les cristaux. Un solvant chaud ou en grande quantité en dissoudrait beaucoup.', indice: 'Il faut chasser l’eau-mère sans redissoudre P.' } },
    { id: 'rendement', titre: 'Sécher, puis peser',
      texte: <>On <strong>sèche</strong> les cristaux à l’air ou à l’étuve, puis on les <strong>pèse</strong>. Supposons qu’on récupère 4,7 g de P, alors qu’on en avait 5 g au départ.</>,
      tache: { type: 'qcm', q: 'Pourquoi récupère-t-on moins de P qu’au départ ?', options: ['P s’est évaporé peu à peu pendant le séchage à l’étuve', 'l’impureté s’est transformée en P pendant la filtration, ce qui fait baisser la masse', 'une petite part de P reste dissoute dans les eaux-mères', 'la balance affiche toujours un peu moins que la masse réelle'], bonne: 2,
        expl: 'À froid, P n’est jamais totalement insoluble : une petite part reste dissoute dans les eaux-mères. S’ajoutent de petites pertes de transfert. Le rendement d’une recristallisation est donc toujours inférieur à 100 %.', indice: 'Souvenez-vous de la courbe de solubilité à froid.' } },
    { id: 'controle', titre: 'Le solide est-il plus pur ?', retenirTitre: 'Les étapes', retenir: <><SvgEtapesCarte/></>,
      texte: <>Le solide obtenu est blanc et bien cristallisé, mais cela ne prouve pas qu’il soit pur. Pour le <strong>contrôler</strong>, on compare ses propriétés à celles de l’espèce pure : par exemple sa <strong>température de fusion</strong>, ou une <strong>chromatographie sur couche mince</strong> (CCM), qu’on étudiera dans d’autres simulations.</>,
      tache: { type: 'qcm', q: 'Comment vérifier que la recristallisation a bien purifié P ?', options: ['en pesant les cristaux : plus la masse est grande, plus P est pur, sans autre mesure', 'en regardant la couleur du solvant utilisé pour la recristallisation, sans autre mesure', 'en mesurant sa température de fusion et en la comparant à la valeur de P pur', 'en le recristallisant une seconde fois sans jamais rien contrôler ensuite'], bonne: 2,
        expl: 'Un solide pur fond à une température précise et connue. Une impureté abaisse et étale la fusion. La masse seule ne renseigne pas sur la pureté.', indice: 'Quelle propriété d’un solide pur est caractéristique ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Pour <strong>recristalliser</strong> un solide : choisir un solvant où il est très soluble à chaud et peu soluble à froid, et où l’impureté reste dissoute ; dissoudre dans le minimum de solvant bouillant ; filtrer à chaud si besoin ; refroidir lentement puis dans la glace ; filtrer sous vide ; laver avec très peu de solvant froid ; sécher et contrôler. Une part de produit est toujours perdue. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'solvant' ? { genre: 'solvant', d: M.tirageSolvant(), rep: null, verifie: false } : { genre: 'cause', d: M.tirageCause(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIOLET)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'solvant' ? M.diagSolvant(defi.d, defi.rep) : M.diagCause(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'solvant' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Bravo. ${defi.msg}` : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'solvant') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir le solvant</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Lisez le tableau, puis choisissez le solvant qui permet de purifier P par recristallisation. Un seul convient.</div>
        <TableauDonnees ordre={d.options}/>
        <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(s => <button key={s} type="button" onClick={() => repondre(s)} aria-pressed={defi.rep === s} style={{ ...stylePetitBouton(defi.rep === s, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{M.SOLV[s].nom[0].toUpperCase() + M.SOLV[s].nom.slice(1)}</button>)}</div>
        <IndiceDefi cache={false}>Éliminez le solvant où P est peu soluble même à chaud, celui où P est très soluble à froid, et celui où l’impureté est peu soluble à froid.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagSolvant(d, d.bonne).msg}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : pourquoi ça a raté ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{M.CAUSES[d.k].obs} Quelle est la cause la plus probable ?</div>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(k => <button key={k} type="button" onClick={() => repondre(k)} aria-pressed={defi.rep === k} style={{ ...stylePetitBouton(defi.rep === k, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{M.CAUSES[k].nom[0].toUpperCase() + M.CAUSES[k].nom.slice(1)}</button>)}</div>
      <IndiceDefi cache={false}>Pensez au volume de solvant, à la vitesse de refroidissement, à la température du solvant de lavage et au choix du solvant.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagCause(d, d.k).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Produit et impureté fictifs</strong> : P (5 g) et I (0,5 g) n’existent pas ; leurs solubilités sont des ordres de grandeur pédagogiques, choisis pour illustrer les critères de choix d’un solvant.</li>
      <li><strong>Solubilité en fonction de la température</strong> : interpolée entre la valeur à 20 °C et la valeur à l’ébullition par une loi exponentielle. Les valeurs à 0 °C sont extrapolées. Les solubilités de P et de I sont supposées indépendantes l’une de l’autre (pas d’effet de la présence de I sur P).</li>
      <li><strong>Équilibre atteint</strong> : à chaque température, le solide en excès cristallise complètement ; on ignore la sursaturation, la vitesse de cristallisation et l’effet de la vitesse de refroidissement sur la pureté (traité seulement qualitativement).</li>
      <li><strong>Impureté</strong> : elle cristallise dès que sa quantité dépasse sa solubilité à froid dans le volume utilisé. On néglige la co-cristallisation d’impureté piégée dans les cristaux de P (inclusions).</li>
      <li><strong>Solvants</strong> : eau, éthanol, cyclohexane et toluène. Températures d’ébullition 100, 78, 81 et 111 °C ; la sécurité (inflammabilité, toxicité) n’est qu’évoquée. Pas de pertes de transfert ni de filtration dans le calcul.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Dans l’eau, quel est le rendement avec le volume minimal ? Et avec 8 fois plus de solvant ?</li>
        <li>Pour chaque solvant, quelle est la pureté du solide récupéré dans la glace ? Quel solvant convient, et pourquoi ?</li>
        <li>Avec l’éthanol, pourquoi le rendement est-il faible ? Avec le cyclohexane, quel est le problème ?</li>
        <li>Passez à la vue « Filtration sous vide » : que contient le filtrat ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Solvant idéal : le produit y est très soluble à chaud et peu soluble à froid, et l’impureté reste dissoute à froid.</li>
        <li>On utilise le minimum de solvant bouillant ; on refroidit lentement, puis dans la glace.</li>
        <li>Filtration sous vide, lavage avec très peu de solvant froid, séchage. Une part de produit est toujours perdue : le rendement est inférieur à 100 %.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .rc-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .rc-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .rc-in { animation: rc-fondu-in 0.35s ease-out; } @keyframes rc-fondu-in { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Recristalliser un solide</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Choisir le solvant, dissoudre à chaud, cristalliser à froid, filtrer sous vide.</div>
      {!enExplore && <div className={`rc-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'solvant' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['solvant', 'Choisir le solvant'], ['cause', 'Pourquoi ça a raté ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIOLET)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="rc-in" key={idE}><Panneau cfg={cfg} idE={idE}/></div>}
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
