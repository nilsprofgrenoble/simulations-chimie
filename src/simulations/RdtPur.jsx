import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { useLecture } from "./exploAnim";
import * as M from "./rdtPurModele";
import { CascadeScene } from "./RdtPurScene";
import { SvgLimitantCarte, SvgRendementCarte, SvgPertesCarte } from "./RdtPurSchemas";

// ====================================================
// SIM 370 — « Rendement d’une synthèse : du produit brut au produit purifié » (première STL, SPCL, Chimie et développement durable : synthèses chimiques).
//  Idées : (1) réactif limitant (n / coefficient) ; (2) masse théorique ; (3) rendement = masse obtenue / masse théorique ; (4) les pertes s’accumulent à chaque étape,
//  y compris la purification ; (5) un rendement supérieur à 100 % est impossible (produit humide ou impur).
//  Capacités visées (jamais affichées) : déterminer le réactif limitant ; calculer un rendement ; interpréter le rendement d’un produit purifié.
//  Modèle : rdtPurModele.js. Scène : RdtPurScene.jsx. Réaction A + 2 B → P fictive, masses molaires arrondies, annoncées dans les hypothèses.
// ====================================================
const VIOLET = '#7e22ce';
const SIM_ID = 370, CLE_GUIDE = 'rdtpur-guide-v1';
declarerDefis(SIM_ID, [['rendement', 'Calculer le rendement'], ['cause', 'Pourquoi ce rendement ?']]);
const IDS = ['bilan', 'quantites', 'limitant', 'theorique', 'rendement', 'pertes', 'purifie', 'cent', 'fin'];
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const MA = 12, MB = 9, CASC = M.cascade(MA, MB);
const DEF = { bilan: { niv: 1 }, quantites: { niv: 2 }, limitant: { niv: 3 }, theorique: { niv: 4 }, rendement: { niv: 5 }, pertes: { casc: 5, bars: true }, purifie: { casc: 5, focus: 3 }, cent: { cent: true }, fin: { casc: 5 } };

function Tableau({ niv }) {
  const b = M.bilan(MA, MB), c = { padding: '6px 8px', fontSize: 13.5, borderTop: `1px solid ${KIT.bord}`, color: KIT.txt };
  const th = { ...c, fontWeight: 800, color: KIT.txt2, borderTop: 'none', background: '#f1f5f9' };
  const lignes = [['A', 1, MA, M.MM.A, b.nA, b.xA], ['B', 2, MB, M.MM.B, b.nB, b.xB]];
  return (
    <div role="table" aria-label="Bilan de matière de la synthèse" style={{ border: `1.5px solid ${KIT.bord}`, borderRadius: 10, overflow: 'hidden' }}>
      <div role="row" style={{ padding: '6px 10px', background: '#f8fafc', fontSize: 14, fontWeight: 800, color: KIT.txt }}>A + 2 B → P</div>
      <div role="row" style={{ display: 'grid', gridTemplateColumns: `1fr 1fr ${niv >= 2 ? '1fr ' : ''}${niv >= 3 ? '1fr ' : ''}${niv >= 4 ? '1fr' : ''}` }}>
        <div role="columnheader" style={th}>Réactif</div><div role="columnheader" style={th}>Masse</div>
        {niv >= 2 && <div role="columnheader" style={th}>Masse molaire</div>}{niv >= 3 && <div role="columnheader" style={th}>Quantité</div>}{niv >= 4 && <div role="columnheader" style={th}>Quantité divisée par le coefficient</div>}
        {lignes.map(([n, co, m, , nn, x]) => [
          <div key={n + 'a'} role="cell" style={{ ...c, fontWeight: 800, background: niv >= 4 && b.lim === n ? '#fff7ed' : undefined }}>{n} (coefficient {co})</div>,
          <div key={n + 'b'} role="cell" style={c}>{M.nb(m, 1)} g</div>,
          niv >= 2 && <div key={n + 'c'} role="cell" style={c}>{M.MM[n]} g/mol</div>,
          niv >= 3 && <div key={n + 'd'} role="cell" style={c}>{M.nb(nn, 3)} mol</div>,
          niv >= 4 && <div key={n + 'e'} role="cell" style={{ ...c, fontWeight: b.lim === n ? 800 : 400, background: b.lim === n ? '#fff7ed' : undefined }}>{M.nb(x, 3)} mol{b.lim === n ? ' (le plus petit)' : ''}</div>])}
      </div>
      {niv >= 5 && <div style={{ ...c }}>Masse théorique de P : <strong>{M.nb(b.mth, 2)} g</strong>. Masse de produit sec et purifié obtenue : <strong>{M.nb(CASC.m[4], 1)} g</strong>.</div>}
    </div>);
}

function Panneau({ cfg, idE }) {
  const [foc, setFoc] = useState(cfg.focus ?? null);
  const L = useLecture(2.5, !!cfg.casc);
  if (cfg.niv) return <div key={idE}><Tableau niv={cfg.niv}/></div>;
  if (cfg.cent) return <div key={idE}><CascadeScene m={[CASC.mth, 12.6]} montre={2} pertes={false} noms={['masse théorique', 'masse pesée par l’élève']}/></div>;
  return (
    <div key={idE}>
      <CascadeScene m={CASC.m} avance={L.t / 2.5} onBarre={cfg.bars ? i => setFoc(i) : null} focus={foc}/>
      {cfg.bars && <div style={{ ...lbl, marginTop: 8 }}>Cliquez sur une barre pour la repérer. La partie rose est le produit perdu à cette étape.</div>}
      {cfg.casc && <div style={{ display: 'flex', gap: 6, marginTop: 8 }}><button type="button" onClick={L.demarrer} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Rejouer</button></div>}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
const pcs = v => `${Math.round(v * 100)} %`;
function Exploration() {
  const [mA, setMA] = useState(12), [mB, setMB] = useState(9), [eta, setEta] = useState(M.defaut), [recris, setRecris] = useState(true);
  const L = useLecture(2.5, true);
  const e = { ...eta, recris: recris ? eta.recris : 1 }, c = M.cascade(mA, mB, e), b = M.bilan(mA, mB);
  const sel = (id, titre, val, opts, f) => <div key={id}><label htmlFor={`rd-${id}`} style={lab}>{titre}</label>
    <select id={`rd-${id}`} value={val} onChange={ev => f(+ev.target.value)} style={sty}>{opts.map(o => <option key={o} value={o}>{typeof o === 'number' && o <= 1 ? pcs(o) : `${o} g`}</option>)}</select></div>;
  const rend = (k, t) => sel(k, t, eta[k], [1, 0.98, 0.96, 0.92, 0.88, 0.8, 0.7, 0.6], v => setEta(x => ({ ...x, [k]: v })));
  return (
    <div>
      <style>{`.rd-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .rd-ex { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>La réaction A + 2 B → P est suivie d’un isolement, d’une recristallisation et d’un séchage. Choisissez les masses de réactifs et le rendement de chaque étape, et regardez la masse de produit qui reste.</div>
      <div className="rd-ex">
        <div>
          <CascadeScene m={c.m} avance={L.t / 2.5}/>
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}><button type="button" onClick={L.demarrer} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Rejouer</button></div>
        </div>
        <div>
          <div style={{ display: 'grid', gap: 8, marginBottom: 10, gridTemplateColumns: '1fr 1fr' }}>
            {sel('ma', 'Masse de A', mA, [6, 9, 12, 15, 18, 24], setMA)}{sel('mb', 'Masse de B', mB, [3, 6, 9, 12, 15, 18], setMB)}
            {rend('reac', 'Réaction')}{rend('filtre', 'Filtration')}{rend('recris', 'Recristallisation')}{rend('sech', 'Séchage')}
          </div>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 44, fontSize: 14, color: KIT.txt }}><input type="checkbox" checked={recris} onChange={ev => setRecris(ev.target.checked)} style={{ width: 22, height: 22 }}/>Recristalliser le produit</label>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt, marginTop: 6 }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>Bilan</div>
            Réactif limitant : <strong>{b.lim}</strong>. Avancement maximal : <strong>{M.nb(b.xmax, 3)} mol</strong>.<br/>
            Masse théorique : <strong>{M.nb(c.mth, 1)} g</strong>. Produit obtenu : <strong>{M.nb(c.m[4], 1)} g</strong>.<br/>
            Rendement final : <strong>{pcs(c.R)}</strong>.
            <div style={{ marginTop: 4, color: KIT.txt2 }}>{recris ? 'Le produit recristallisé est plus pur, au prix d’une perte.' : 'Sans recristallisation, le produit est plus abondant mais moins pur.'}</div>
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationRdtPur() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('rendement');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'bilan', titre: 'Une synthèse, un bilan de matière',
      texte: <>On réalise la synthèse d’un produit P selon l’équation <strong>A + 2 B → P</strong>. On introduit 12,0 g de A et 9,0 g de B. Le but : savoir quelle masse de P on peut espérer au maximum, puis comparer à la masse réellement obtenue.</>,
      tache: { type: 'qcm', q: 'Que signifie le coefficient 2 devant B dans l’équation ?', options: ['il faut 2 g de B pour 1 g de A', 'il se forme 2 mol de P pour 1 mol de B', 'il faut 2 mol de B pour consommer 1 mol de A', 'B est deux fois plus réactif que A'], bonne: 2,
        expl: 'Les coefficients sont des rapports de quantités de matière : 1 mol de A réagit avec 2 mol de B.', indice: 'Les coefficients stœchiométriques comptent des moles, pas des masses.' } },
    { id: 'quantites', titre: 'Passer des masses aux quantités',
      texte: <>On compare les réactifs en quantités de matière. Les masses molaires (arrondies) sont <strong>120 g/mol</strong> pour A et <strong>60 g/mol</strong> pour B. On a introduit 12,0 g de A et 9,0 g de B.</>,
      tache: { type: 'qcm', q: 'Quelle quantité de matière de B a-t-on introduite ?', options: ['0,15 mol', '540 mol', '0,10 mol', '0,075 mol'], bonne: 0,
        expl: 'n(B) = m(B) divisée par M(B) = 9,0 g divisés par 60 g/mol = 0,15 mol. Pour A : 12,0 divisés par 120 = 0,10 mol.', indice: 'n = m divisée par M.' } },
    { id: 'limitant', titre: 'Le réactif limitant',
      texte: <>On a introduit 0,100 mol de A et 0,150 mol de B. Mais B est consommé deux fois plus vite que A : pour comparer, on divise chaque quantité par son coefficient dans l’équation.</>,
      tache: { type: 'qcm', q: 'Quel est le réactif limitant ?', options: ['A', 'aucun des deux', 'B', 'les deux à la fois'], bonne: 2,
        expl: 'frac(n(A)|1) = 0,100 mol, frac(n(B)|2) = 0,075 mol. Le plus petit rapport désigne le réactif limitant : B, entièrement consommé en premier.', indice: 'Comparez 0,100 et 0,150 divisé par 2.' } },
    { id: 'theorique', titre: 'La masse théorique', retenirTitre: 'Réactif limitant', retenir: <><SvgLimitantCarte/></>,
      texte: <>B étant limitant, l’avancement maximal est <strong>0,075 mol</strong>. L’équation indique que 1 mol de P se forme par mole d’avancement. La masse molaire de P (arrondie) est <strong>150 g/mol</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle est la masse théorique de P ?', options: ['15,0 g', '11,3 g', '22,5 g', '1,13 g'], bonne: 1,
        expl: 'm théorique = 0,075 mol × 150 g/mol = 11,25 g, soit 11,3 g : c’est le maximum possible.', indice: 'Multipliez l’avancement maximal par la masse molaire de P.' } },
    { id: 'rendement', titre: 'Le rendement',
      texte: <>Après la synthèse, la filtration, la recristallisation et le séchage, on pèse <strong>8,4 g</strong> de produit purifié et sec. La masse théorique est 11,25 g. Le rendement compare ce qu’on a obtenu à ce qu’on aurait pu obtenir au maximum.</>,
      tache: { type: 'qcm', q: 'Quel est le rendement de cette synthèse ?', options: ['133 %', '56 %', '70 %', '75 %'], bonne: 3,
        expl: 'Rendement = masse obtenue divisée par masse théorique = 8,4 g divisés par 11,25 g ≈ 0,75, soit 75 %.', indice: 'Divisez la masse obtenue par la masse théorique.' } },
    { id: 'pertes', titre: 'Où sont passés les 2,9 g ?', retenirTitre: 'Rendement', retenir: <><SvgRendementCarte/></>,
      texte: <>Le rendement n’est pas de 100 % : du produit est perdu à chaque étape. La réaction n’est pas totale, de petites quantités restent sur les parois et le papier-filtre, une partie du produit reste dissoute à la recristallisation, et le séchage emporte un peu de matière. Regardez la masse de produit après chaque étape (partie rose : produit perdu).</>,
      tache: { type: 'qcm', q: 'À quelle étape perd-on le plus de produit ici ?', options: ['la recristallisation', 'le séchage', 'la filtration', 'ni l’une ni l’autre : ce sont les pertes de la balance'], bonne: 0,
        expl: 'La recristallisation perd 1,2 g, plus que la réaction (0,9 g), la filtration (0,4 g) et le séchage (0,3 g) : elle laisse du produit dans les eaux-mères.', indice: 'Comparez la longueur des parties roses.' } },
    { id: 'purifie', titre: 'Pourquoi accepter cette perte ?', retenirTitre: 'Les pertes', retenir: <><SvgPertesCarte/></>,
      texte: <>Avant recristallisation, le produit brut pèse 9,9 g ; après, 8,7 g. La recristallisation a donc réduit la masse de produit.</>,
      tache: { type: 'qcm', q: 'Pourquoi réalise-t-on quand même cette étape ?', options: ['pour augmenter la masse de produit obtenu à la fin de la synthèse', 'pour augmenter le rendement de la réaction elle-même, avant toute purification', 'pour éliminer des impuretés, au prix d’une perte de produit', 'pour sécher le produit et en retirer le solvant restant après la filtration'], bonne: 2,
        expl: 'On cherche un produit pur, pas la masse maximale : on accepte de perdre un peu de produit pour éliminer les impuretés. Le rendement en produit purifié est donc plus faible que le rendement de la réaction.', indice: 'Pensez à l’objectif d’une purification.' } },
    { id: 'cent', titre: 'Un rendement supérieur à 100 % ?',
      texte: <>Un élève pèse 12,6 g de produit alors que la masse théorique est 11,25 g. Il calcule un rendement de 112 %.</>,
      tache: { type: 'qcm', q: 'Que peut-on en penser ?', options: ['la synthèse est exceptionnelle, car elle a produit plus que la quantité prévue par la théorie', 'la masse théorique est fausse, car on peut toujours dépasser le maximum de l’équation', 'il manque du réactif limitant dans le calcul de la masse théorique de produit attendue', 'le produit pesé n’est pas sec ou pas pur : il contient du solvant ou des impuretés'], bonne: 3,
        expl: 'On ne peut pas obtenir plus que le maximum permis par le réactif limitant : la masse pesée inclut autre chose que le produit (solvant, impuretés).', indice: 'Peut-on obtenir plus que la masse théorique ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Pour calculer un <strong>rendement</strong> : on repère le <strong>réactif limitant</strong> (plus petit rapport de la quantité sur le coefficient), on calcule la <strong>masse théorique</strong> à partir de lui, puis on divise la masse obtenue par la masse théorique. Les pertes s’accumulent à chaque étape ; le rendement en produit purifié est inférieur à celui de la réaction. Un rendement supérieur à 100 % est impossible : le produit est humide ou impur. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'rendement' ? { genre: 'rendement', d: M.tirageRendement(), rep: null, verifie: false } : { genre: 'cause', d: M.tirageCause(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIOLET)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'rendement' ? M.diagRendement(defi.d, defi.rep) : M.diagCause(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'rendement' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Bravo. ${defi.msg}` : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'rendement') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : calculer le rendement</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Synthèse de P selon A + 2 B → P (masses molaires : A 120 g/mol, B 60 g/mol, P 150 g/mol). On introduit <strong>{d.mA} g</strong> de A et <strong>{d.mB} g</strong> de B, et on obtient <strong>{M.nb(d.mobt, 1)} g</strong> de P purifié et sec. Quel est le rendement ?</div>
        <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(v => <button key={v} type="button" onClick={() => repondre(v)} aria-pressed={defi.rep === v} style={{ ...stylePetitBouton(defi.rep === v, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{v} %</button>)}</div>
        <IndiceDefi cache={false}>Calculez les quantités de A et de B, trouvez le réactif limitant (quantité divisée par le coefficient), puis la masse théorique de P, et divisez la masse obtenue par elle.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagRendement(d, d.bonne).msg}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : pourquoi ce rendement ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{M.CAUSES[d.k].obs} Quelle est la cause la plus probable ?</div>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(k => <button key={k} type="button" onClick={() => repondre(k)} aria-pressed={defi.rep === k} style={{ ...stylePetitBouton(defi.rep === k, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{M.CAUSES[k].nom[0].toUpperCase() + M.CAUSES[k].nom.slice(1)}</button>)}</div>
      <IndiceDefi cache={false}>Un rendement supérieur à 100 % est impossible ; un rendement très bas après une étape vient de cette étape ; la masse théorique se calcule avec le réactif limitant.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagCause(d, d.k).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Réaction fictive</strong> : A + 2 B → P, avec des masses molaires arrondies (A 120, B 60, P 150 g/mol). Ces espèces n’existent pas.</li>
      <li><strong>Transformation unique</strong> : pas de réaction parasite ; le rendement de la réaction regroupe toutes les causes de réaction incomplète (équilibre, vitesse).</li>
      <li><strong>Pertes par étape</strong> : chaque étape (réaction, filtration, recristallisation, séchage) garde une fraction fixe du produit qu’elle reçoit. Les valeurs proposées (de 60 à 100 %) sont pédagogiques ; elles dépendent en réalité du protocole et du soin du manipulateur.</li>
      <li><strong>Pureté</strong> : le produit final est supposé pur si l’on recristallise, moins pur sinon ; la pureté n’est pas calculée.</li>
      <li><strong>Chiffres significatifs</strong> : les masses sont données avec 2 chiffres significatifs ; les rendements sont arrondis à l’unité (en %).</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Doublez la masse de A sans toucher à B : la masse théorique change-t-elle ? Pourquoi ?</li>
        <li>Désactivez la recristallisation : que devient le rendement ? Le produit est-il aussi pur ?</li>
        <li>Quelle étape faut-il améliorer en priorité pour gagner le plus de produit ?</li>
        <li>Comment arriver à un rendement de 100 % ? Est-ce réaliste ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Réactif limitant : le plus petit rapport de la quantité sur le coefficient. La masse théorique se calcule avec lui.</li>
        <li>Rendement : masse obtenue divisée par masse théorique ; jamais supérieur à 100 %.</li>
        <li>Les pertes s’accumulent à chaque étape ; la purification en ajoute, mais améliore la pureté.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rd-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .rd-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .rd-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .rd-in { animation: rd-fondu-in 0.35s ease-out; } @keyframes rd-fondu-in { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Rendement d’une synthèse : du produit brut au produit purifié</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Réactif limitant, masse théorique, rendement et pertes à chaque étape.</div>
      {!enExplore && <div className={`rd-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'rendement' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['rendement', 'Calculer le rendement'], ['cause', 'Pourquoi ce rendement ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIOLET)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="rd-in" key={idE}><Panneau cfg={cfg} idE={idE}/></div>}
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
