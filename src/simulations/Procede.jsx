import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { Seg } from "./exploAnim";
import * as M from "./procedeModele";
import { SolvantScene, AnalyseScene, ImpactCartes } from "./ProcedeScene";
import { SvgHierarchieCarte, SvgImpactsCarte, SvgChoixCarte } from "./ProcedeSchemas";

// ====================================================
// SIM 364 — « Quel procédé choisir ? » (première STL, SPCL, Chimie et développement durable : recyclage, principes de la chimie verte, impacts).
//  Idées : (1) un solvant usagé peut être régénéré, valorisé (énergie) ou éliminé : ordre de préférence pour l’environnement ;
//  (2) on compare trois impacts séparés (environnement, coût, social) : le meilleur procédé dépend des conditions (quantité, contamination, prix) et de la priorité ;
//  (3) chaque choix se justifie par un principe de la chimie verte (1 déchets, 5 solvants et auxiliaires, 6 énergie, 12 accidents) ; (4) même raisonnement pour une méthode d’analyse.
//  Capacité visée (jamais affichée à l’élève) : appliquer les principes de la chimie verte pour choisir parmi différents procédés de synthèse ou d’analyse.
//  Modèle : procedeModele.js. Scènes : ProcedeScene.jsx.
// ====================================================
const ROUGE = '#b91c1c';
const SIM_ID = 364, CLE_GUIDE = 'procede-guide-v1';
declarerDefis(SIM_ID, [['conseil', 'Le conseil de direction'], ['principe', 'Quel principe ?']]);
const IDS = ['trois', 'regen', 'valo', 'elim', 'propre', 'petit', 'sale', 'securite', 'principe', 'analyse1', 'analyse2', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const C0 = { m: 100, x: 5, p: 2 };
const DEF = {
  trois: { d: 1, c: C0, focus: ['regen', 'valo', 'elim'] },
  regen: { d: 1, c: C0, voie: 'regen' },
  valo: { d: 1, c: C0, voie: 'valo' },
  elim: { d: 1, c: C0, voie: 'elim' },
  propre: { d: 1, c: { m: 400, x: 5, p: 2 }, impacts: true },
  petit: { d: 1, c: { m: 50, x: 5, p: 2 }, impacts: true },
  sale: { d: 1, c: { m: 100, x: 40, p: 2 }, impacts: true },
  securite: { d: 1, c: { m: 400, x: 5, p: 2 }, impacts: true, voie: 'regen' },
  principe: { d: 1, c: { m: 400, x: 5, p: 2 }, voie: 'regen' },
  analyse1: { d: 2, c: { N: 5 }, impacts: true },
  analyse2: { d: 2, c: { N: 60 }, impacts: true },
};
const nf = (v, d = 0) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

function Panneau({ cfg }) {
  return (
    <div>
      {cfg.d === 1 ? <SolvantScene c={cfg.c} voie={cfg.voie} focus={cfg.focus || []}/> : <AnalyseScene N={cfg.c.N}/>}
      {cfg.impacts && <div style={{ marginTop: 8 }}><ImpactCartes dossier={cfg.d} c={cfg.c}/></div>}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
function Exploration() {
  const [d, setD] = useState(1), [c, setC] = useState({ m: 200, x: 5, p: 2 }), [N, setN] = useState(10), [prio, setPrio] = useState('env');
  const [voie, setVoie] = useState('regen'), [meth, setMeth] = useState('spec');
  const cc = d === 1 ? c : { N }, best = M.meilleure(d, cc, prio);
  const v1 = d === 1 ? M.voie(voie, c) : null;
  return (
    <div>
      <style>{`.vp-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .vp-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>Vous dirigez un petit laboratoire. Réglez les conditions, cliquez sur une voie (ou une méthode) pour la voir fonctionner, et comparez ses trois impacts. Choisissez ensuite la priorité du conseil de direction.</div>
      <div style={{ marginBottom: 10 }}><Seg label="Dossier à traiter" valeur={d} options={[[1, 'Un solvant usagé'], [2, 'Une méthode d’analyse']]} onChange={setD}/></div>
      <div className="vp-ex">
        <div>
          {d === 1 ? <SolvantScene c={c} voie={voie} onVoie={setVoie}/> : <AnalyseScene N={N} methode={meth} onMethode={setMeth}/>}
          <div style={{ marginTop: 8 }}><ImpactCartes dossier={d} c={cc} choix={d === 1 ? voie : meth} onChoix={d === 1 ? setVoie : setMeth}/></div>
          {d === 1 && v1 && v1.possible && voie !== 'elim' && <div style={{ ...styleBoite, marginTop: 8, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            {voie === 'valo' ? <>Chaleur récupérée : Q = m × (1 − x) × PCI = {c.m} × {nf(1 - c.x / 100, 2)} × 23 MJ/kg ≈ <strong>{nf(v1.Q)} MJ par an</strong> (≈ {nf(v1.Q / 3.6)} kWh), qui remplace du gaz naturel. Le CO₂ du solvant brûlé est émis quand même : {nf(M.CO2_COMB, 1)} kg par kg brûlé.</>
              : <>Solvant récupéré : {nf(v1.R)} kg par an ; à acheter neuf : {nf(v1.achat)} kg. Énergie de distillation : ≈ {nf(v1.kwh)} kWh par an, surtout pour vaporiser le solvant.</>}
          </div>}
        </div>
        <div>
          {d === 1 ? <>
            <div style={{ marginBottom: 8 }}><label htmlFor="vp-m" style={lab}>Solvant usagé par an</label><select id="vp-m" value={c.m} onChange={e => setC(x => ({ ...x, m: +e.target.value }))} style={sty}>{M.M_OPT.map(v => <option key={v} value={v}>{v} kg</option>)}</select></div>
            <div style={{ marginBottom: 8 }}><label htmlFor="vp-x" style={lab}>Contaminants dans le solvant usagé</label><select id="vp-x" value={c.x} onChange={e => setC(x => ({ ...x, x: +e.target.value }))} style={sty}>{M.X_OPT.map(v => <option key={v} value={v}>{v} %</option>)}</select></div>
            <div style={{ marginBottom: 8 }}><label htmlFor="vp-p" style={lab}>Prix du solvant neuf</label><select id="vp-p" value={c.p} onChange={e => setC(x => ({ ...x, p: +e.target.value }))} style={sty}>{M.P_OPT.map(v => <option key={v} value={v}>{v} € par kg</option>)}</select></div>
          </> : <div style={{ marginBottom: 8 }}><label htmlFor="vp-n" style={lab}>Échantillons à analyser par semaine</label><select id="vp-n" value={N} onChange={e => setN(+e.target.value)} style={sty}>{M.N_OPT.map(v => <option key={v} value={v}>{v}</option>)}</select></div>}
          <div style={{ marginBottom: 8 }}><label htmlFor="vp-prio" style={lab}>Priorité du conseil de direction</label><select id="vp-prio" value={prio} onChange={e => setPrio(e.target.value)} style={sty}>{Object.entries(M.PRIOS).map(([k, v]) => <option key={k} value={k}>{v[0].toUpperCase() + v.slice(1).replace('l’e', 'l’e')}</option>)}</select></div>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>Décision pour cette priorité</div>
            {M.raisonConseil({ dossier: d, c: cc, prio, bonne: best })}
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationProcede() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('conseil');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'trois', titre: 'Trois voies pour un solvant usagé',
      texte: <>Un laboratoire rince sa verrerie à l’acétate d’éthyle (C₄H₈O₂). Après usage, ce solvant est sali par des <strong>contaminants</strong> (eau, résidus). Le fût de solvant usagé peut suivre trois voies : le <strong>régénérer</strong> sur place, <strong>valoriser l’énergie</strong> de sa combustion, ou l’<strong>éliminer</strong>.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces voies redonne du solvant utilisable ?', options: ['valoriser l’énergie : la combustion récupère le solvant liquide', 'aucune : un solvant sali ne se réutilise jamais', 'éliminer : l’incinérateur rend un solvant propre', 'régénérer : on distille le solvant pour le séparer'], bonne: 3,
        expl: 'La distillation vaporise le solvant puis le condense : le distillat est du solvant propre, réutilisable ; les contaminants restent dans le fond du ballon (le culot). Brûler le solvant, avec ou sans récupération de chaleur, le détruit.', indice: 'Quelle voie sépare le solvant de ses contaminants au lieu de le détruire ?' } },
    { id: 'regen', titre: 'Régénérer : le coût en énergie',
      texte: <>Distiller l’acétate d’éthyle demande de l’énergie. Pour 1 kg : le chauffer de 20 °C à sa température d’ébullition (77 °C) demande environ 0,11 MJ ; le <strong>vaporiser</strong> demande environ 0,40 MJ.</>,
      tache: { type: 'qcm', q: 'Pendant la distillation, qu’est-ce qui consomme le plus d’énergie ?', options: ['chauffer le liquide jusqu’à 77 °C', 'refroidir le réfrigérant à eau', 'vaporiser le solvant', 'agiter le contenu du ballon'], bonne: 2,
        expl: 'Vaporiser 1 kg (0,40 MJ) demande près de quatre fois plus d’énergie que le chauffer jusqu’à l’ébullition (0,11 MJ). Économiser l’énergie d’une distillation, c’est d’abord limiter le volume à vaporiser et les pertes de chaleur.', indice: 'Comparez les deux valeurs données : 0,11 MJ et 0,40 MJ.' } },
    { id: 'valo', titre: 'Valoriser : récupérer la chaleur',
      texte: <>Brûler 1 kg d’acétate d’éthyle libère environ 23 MJ de chaleur et 2,0 kg de CO₂. Dans un incinérateur équipé, cette chaleur chauffe de l’eau, qui chauffe des bâtiments à la place d’une chaudière à gaz.</>,
      tache: { type: 'qcm', q: 'Pourquoi valoriser l’énergie vaut-il mieux que brûler sans rien récupérer ?', options: ['la chaleur remplace du gaz qu’on ne brûle plus', 'récupérer la chaleur supprime le CO₂ du solvant brûlé', 'le solvant valorisé redevient un solvant propre', 'la combustion valorisée ne libère pas de chaleur'], bonne: 0,
        expl: 'Le CO₂ du solvant brûlé est émis dans les deux cas (2,0 kg par kg). Mais la chaleur récupérée remplace un combustible : le CO₂ de ce gaz, lui, n’est pas émis.', indice: 'Que devient la chaleur, et que permet-elle d’éviter ?' } },
    { id: 'elim', titre: 'Éliminer : le dernier recours',
      texte: <>La dernière voie confie le fût à une entreprise qui l’incinère sans récupérer la chaleur. Comparez avec les deux voies précédentes.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’élimination simple est-elle le dernier recours ?', options: ['elle est interdite pour les solvants organiques', 'elle émet du CO₂ sans rien récupérer en échange', 'elle rend le solvant plus toxique qu’avant sa combustion', 'elle demande de distiller le solvant sur place'], bonne: 1,
        expl: 'On paie pour détruire le solvant, on émet son CO₂, et on ne récupère ni solvant (comme en régénérant) ni chaleur (comme en valorisant). Elle reste utile pour ce qui ne peut suivre aucune autre voie.', indice: 'Que récupère-t-on avec chacune des deux autres voies ?' } },
    { id: 'propre', titre: 'Beaucoup de solvant peu sali',
      texte: <>Voici les impacts de chaque voie pour <strong>400 kg</strong> de solvant usagé par an, contaminé à <strong>5 %</strong>, avec un solvant neuf à <strong>2 € par kg</strong>. Le bilan de CO₂ compte aussi la fabrication du solvant neuf qu’il faut acheter.</>,
      tache: { type: 'qcm', q: 'Dans ces conditions, quelle voie émet le moins de CO₂ et coûte le moins ?', options: ['valoriser l’énergie, sur les deux impacts', 'éliminer, sur les deux impacts', 'aucune : la voie la moins émettrice est la plus chère', 'régénérer, sur les deux impacts'], bonne: 3,
        expl: 'Régénérer évite d’acheter la plus grande partie du solvant neuf (et le CO₂ de sa fabrication) et de brûler le solvant. Pour 400 kg par an, l’économie d’achat dépasse le prix de l’appareil : régénérer gagne aussi sur le coût.', indice: 'Lisez les lignes « Environnement » et « Coût » des trois cartes.' } },
    { id: 'petit', titre: 'Peu de solvant', retenirTitre: 'À retenir : l’ordre de préférence', retenir: <><SvgHierarchieCarte/><ul style={ULS}><li>Pour l’environnement ; le coût et la sécurité peuvent changer la décision.</li></ul></>,
      texte: <>Même solvant, même contamination (5 %) et même prix (2 € par kg), mais le laboratoire n’en utilise que <strong>50 kg</strong> par an. L’appareil de distillation coûte, lui, le même prix chaque année.</>,
      tache: { type: 'qcm', q: 'Que montrent maintenant les impacts ?', options: ['régénérer reste la voie la moins chère et la moins émettrice de CO₂', 'les trois voies sont équivalentes sur tous les impacts', 'régénérer émet le moins mais coûte le plus : la priorité décide', 'valoriser devient la voie qui émet le moins de CO₂ et qui coûte le moins'], bonne: 2,
        expl: 'Pour 50 kg, l’économie d’achat ne paie plus l’appareil : régénérer devient la voie la plus chère, tout en restant la moins émettrice. Il n’y a plus de voie meilleure sur tous les impacts : il faut choisir une priorité.', indice: 'Comparez la ligne « Coût » avec celle de l’étape précédente.' } },
    { id: 'sale', titre: 'Un solvant très sali',
      texte: <>Cette fois, le solvant usagé (100 kg par an) contient <strong>40 %</strong> de contaminants. Au-delà de 30 %, la distillation ne donne plus un solvant assez pur pour être réutilisé.</>,
      tache: { type: 'qcm', q: 'Quelle voie retenir si la priorité est l’environnement ?', options: ['valoriser l’énergie', 'régénérer quand même', 'éliminer', 'jeter à l’évier après dilution'], bonne: 0,
        expl: 'La régénération est impossible ici. Entre les deux voies restantes, valoriser émet moins de CO₂ que l’élimination simple, car la chaleur récupérée remplace du gaz. L’évier est exclu pour un solvant organique.', indice: 'Quelles voies restent possibles ? Laquelle récupère quelque chose ?' } },
    { id: 'securite', titre: 'L’impact social',
      texte: <>Retour aux 400 kg de solvant peu sali. Régénérer gagne sur le CO₂ et le coût. Regardez maintenant les lignes « Manipulation sur place » et « Risque d’incendie » : l’acétate d’éthyle est inflammable.</>,
      tache: { type: 'qcm', q: 'Quel est l’inconvénient de la régénération sur place ?', options: ['elle produit plus de déchets que l’élimination', 'elle émet plus de CO₂ que la valorisation', 'on chauffe un solvant inflammable sur place : risque d’incendie', 'elle oblige à rejeter le culot de distillation à l’évier du laboratoire'], bonne: 2,
        expl: 'Distiller 400 kg par an demande environ 80 h de manipulation et chauffe un liquide inflammable : c’est l’impact social (sécurité, exposition des personnes). On le réduit avec un appareil adapté, loin des flammes, ou en confiant la distillation à une entreprise équipée.', indice: 'Lisez les deux dernières lignes de chaque carte.' } },
    { id: 'principe', titre: 'Relier un choix à un principe', retenirTitre: 'À retenir : trois impacts', retenir: <><SvgImpactsCarte/></>,
      texte: <>Les choix se justifient par les <strong>principes de la chimie verte</strong>. En voici quatre : 1, prévenir les déchets plutôt que les traiter ; 5, utiliser moins de solvants et d’auxiliaires, et des solvants plus sûrs ; 6, réduire la dépense d’énergie ; 12, prévenir les accidents.</>,
      tache: { type: 'qcm', q: 'Régénérer le solvant usagé, au lieu d’en acheter du neuf et de brûler l’ancien, applique surtout quel principe ?', options: ['6, réduire la dépense d’énergie', '1, prévenir les déchets plutôt que les traiter', '12, prévenir les accidents', 'aucun : la régénération n’est pas un principe de la chimie verte'], bonne: 1,
        expl: 'Régénérer évite de produire un déchet (le solvant usagé) et d’en fabriquer du neuf : c’est le principe 1. La distillation consomme de l’énergie et chauffe un produit inflammable : les principes 6 et 12 rappellent ce qu’il faut surveiller.', indice: 'Que devient le solvant usagé quand on le régénère ?' } },
    { id: 'analyse1', titre: 'Choisir une méthode d’analyse',
      texte: <>Même raisonnement pour une analyse. Le laboratoire contrôle la concentration d’un produit dans <strong>5 échantillons par semaine</strong>. Deux méthodes : un <strong>titrage colorimétrique</strong> (burette, sans appareil) ou la <strong>spectrophotométrie</strong> (appareil à payer chaque année, peu de réactif, une gamme d’étalonnage par semaine).</>,
      tache: { type: 'qcm', q: 'Pour 5 échantillons par semaine, quelle méthode coûte le moins ?', options: ['la spectrophotométrie, car elle consomme moins de réactif', 'les deux coûtent autant', 'le titrage, car il n’y a pas d’appareil à payer', 'la spectrophotométrie, car elle est plus rapide'], bonne: 2,
        expl: 'Avec peu d’échantillons, le prix annuel de l’appareil pèse plus que l’économie de réactif : le titrage coûte moins. La spectrophotométrie produit pourtant moins de déchets : là encore, la priorité décide.', indice: 'Lisez la ligne « Coût » des deux cartes.' } },
    { id: 'analyse2', titre: 'Beaucoup d’échantillons',
      texte: <>Le laboratoire passe à <strong>60 échantillons par semaine</strong>. Comparez à nouveau les deux méthodes.</>,
      tache: { type: 'qcm', q: 'Que montrent les impacts pour 60 échantillons par semaine ?', options: ['le titrage reste le moins cher', 'la spectrophotométrie gagne sur les trois impacts', 'les deux méthodes produisent autant de déchets', 'la spectrophotométrie ne gagne que sur le temps de manipulation'], bonne: 1,
        expl: 'Le prix de l’appareil est maintenant réparti sur beaucoup d’échantillons. La spectrophotométrie coûte moins, produit environ huit fois moins de déchets (principes 1 et 5) et demande moins de temps de manipulation.', indice: 'Comparez chaque ligne des deux cartes.' } },
    { id: 'fin', titre: 'Le bilan', retenirTitre: 'À retenir : choisir un procédé', retenir: <><SvgChoixCarte/></>,
      texte: <>Pour <strong>choisir un procédé</strong>, on compare ses impacts environnemental (CO₂, déchets), économique (coût) et social (sécurité, exposition), sans les mélanger. Le meilleur choix dépend des conditions (quantité, contamination, prix) et de la priorité retenue, et se justifie par un principe de la chimie verte. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'conseil' ? { genre: 'conseil', d: M.tirageConseil(), rep: null, verifie: false } : { genre: 'principe', d: M.tiragePrincipe(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'conseil' ? M.diagConseil(defi.d, defi.rep) : M.diagPrincipe(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok })); (defi.genre === 'conseil' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="vp-verif" onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ Bravo. ' + M.raisonConseil(d).replace(/^[^:]*: /, '') : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    const statutP = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ Bravo.' : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'conseil') {
      const opts = d.dossier === 1 ? M.VOIES : M.METHODES;
      const cond = d.dossier === 1 ? `${d.c.m} kg d’acétate d’éthyle usagé par an, contaminé à ${d.c.x} %, solvant neuf à ${d.c.p} € par kg` : `${d.c.N} échantillons à analyser par semaine`;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : le conseil de direction</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Conditions : <strong>{cond}</strong>. Le conseil de direction donne la priorité à <strong>{M.PRIOS[d.prio]}</strong>. Lisez les impacts, puis cliquez sur {d.dossier === 1 ? 'la voie' : 'la méthode'} à retenir.</div>
        {d.dossier === 1 ? <SolvantScene c={d.c} voie={defi.rep} onVoie={repondre}/> : <AnalyseScene N={d.c.N} methode={defi.rep} onMethode={repondre}/>}
        <div style={{ marginTop: 8 }}><ImpactCartes dossier={d.dossier} c={d.c} choix={defi.rep} onChoix={repondre}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>{defi.rep ? `Votre choix : ${opts.find(o => o.id === defi.rep).nom}` : 'Cliquez sur une carte ou sur la scène.'}</div>
        <IndiceDefi cache={false}>Ne regardez que l’impact demandé : environnement (CO₂ ou déchets), coût, ou conditions de travail et sécurité (risque d’incendie, puis temps de manipulation). Une voie barrée est impossible.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.raisonConseil(d)}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel principe ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un laboratoire prend cette décision : <strong>« {d.texte} »</strong> Quel principe de la chimie verte applique-t-elle surtout ?</div>
      <div style={{ display: 'grid', gap: 6 }}>{d.options.map(n => <button key={n} type="button" onClick={() => repondre(n)} aria-pressed={defi.rep === n} style={{ ...stylePetitBouton(defi.rep === n, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{n}, {M.nomPr(n).toLowerCase()}</button>)}</div>
      <IndiceDefi cache={false}>Demandez-vous ce que la décision évite : un déchet (1), du solvant ou un solvant dangereux (5), de l’énergie (6), un accident (12).</IndiceDefi>
      {boutons}{statutP}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagPrincipe(d, d.bonne).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Trois impacts séparés</strong>, chacun dans son unité, sans note globale : additionner des kg de CO₂, des euros et des heures demanderait de choisir des poids, ce qui est déjà une décision.</li>
      <li><strong>Ordres de grandeur pédagogiques</strong> pour l’acétate d’éthyle : 23 MJ libérés et 2,0 kg de CO₂ (4 atomes de carbone par molécule, M = 88 g/mol) par kg brûlé ; 0,11 MJ/kg pour chauffer de 20 à 77 °C, 0,40 MJ/kg pour vaporiser, multipliés par 3 pour les pertes de l’appareil ; 2 kg de CO₂ pour fabriquer 1 kg de solvant neuf ; 0,056 kg de CO₂ par MJ de gaz remplacé ; 0,06 kg de CO₂ par kWh électrique.</li>
      <li><strong>Régénération</strong> : 90 % du solvant pur récupéré ; impossible au-delà de 30 % de contaminants ; le culot est éliminé ; le laboratoire a besoin chaque année d’autant de solvant qu’il en salit.</li>
      <li><strong>Contaminants</strong> supposés non combustibles (eau, sels) ; ils ne comptent ni dans la chaleur ni dans le CO₂.</li>
      <li><strong>Prix et durées fictifs</strong> (appareil de distillation 300 € par an, spectrophotomètre 400 € par an, élimination 0,60 € par kg, valorisation 0,30 € par kg, 36 semaines de travail par an) : ils servent à montrer comment le choix bascule, pas à chiffrer un vrai laboratoire.</li>
      <li><strong>Risque d’incendie</strong> : échelle qualitative ; seule la distillation sur place d’un solvant inflammable est classée « élevé ».</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>À partir de quelle masse annuelle la régénération devient-elle la moins chère, pour un solvant neuf à 2 € par kg ? Et à 4 € par kg ?</li>
        <li>Augmentez la contamination : que devient la quantité de solvant récupérée ? Quand la régénération devient-elle impossible ?</li>
        <li>Existe-t-il des conditions où l’élimination simple gagne sur un impact ?</li>
        <li>Pour la méthode d’analyse : à partir de combien d’échantillons par semaine la spectrophotométrie coûte-t-elle le moins ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Pour l’environnement : réduire, puis régénérer et réutiliser, puis valoriser l’énergie, enfin éliminer.</li>
        <li>On compare trois impacts séparés : environnemental, économique, social.</li>
        <li>Le meilleur procédé dépend des conditions et de la priorité ; il se justifie par un principe de la chimie verte (1 déchets, 5 solvants et auxiliaires, 6 énergie, 12 accidents).</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .vp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .vp-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .vp-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .vp-in { animation: vp-fondu 0.35s ease-out; } @keyframes vp-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Quel procédé choisir ?</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Régénérer, valoriser ou éliminer un solvant ; titrer ou mesurer au spectrophotomètre : comparer trois impacts pour choisir.</div>
      {!enExplore && <div className={`vp-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'conseil' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['conseil', 'Le conseil de direction'], ['principe', 'Quel principe ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="vp-in" key={idE}><Panneau cfg={cfg}/></div>}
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
