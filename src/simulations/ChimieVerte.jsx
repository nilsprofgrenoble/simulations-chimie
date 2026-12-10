import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, FormuleEnLigne, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./chimieVerteModele";
import { SceneBilanMasse } from "./ChimieVerteScene";
import { SvgPrincipesCarte, SvgUACarte, SvgUARendementCarte, SvgMatieresCarte } from "./ChimieVerteSchemas";
import { Chips, Seg, useEtroit } from "./exploAnim";

// ====================================================
// SIM 353 — « Chimie verte : économie d’atomes et choix d’un procédé » (première STL, SPCL, Chimie et développement durable : synthèses chimiques et environnement).
//  Idées : (1) les 12 principes de la chimie verte guident le choix d’une synthèse ; (2) utilisation atomique UA = M(produit voulu) / somme des M(réactifs) × 100, lue sur l’équation ajustée ;
//  (3) UA et rendement sont deux grandeurs distinctes, un bon procédé a les deux élevés ; (4) catalyse, matières premières (synthèse totale, hémisynthèse, agroressources), chimie douce.
//  Capacités visées (jamais affichées à l’élève) : citer les principes que respecte un protocole ; comparer des procédés de synthèse ; relation UA ; hémisynthèse et agroressources.
//  Modèle : chimieVerteModele.js. Masses molaires arrondies ; valeurs de rendement fictives.
// ====================================================
const VERT = '#15803d';
const SIM_ID = 353, CLE_GUIDE = 'chimie-verte-guide-v1';
declarerDefis(SIM_ID, [['ua', 'Calculer une utilisation atomique'], ['principe', 'Reconnaître le principe de la chimie verte']]);
const IDS = ['enjeux', 'principes', 'ua', 'ua-calcul', 'compare', 'ua-rend', 'les-deux', 'addition', 'catalyse', 'matieres', 'verts', 'choix', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
// scène de chaque étape : voie, rendement, jauges visibles, commandes introduites ; absent = pas de scène
const DEF = {
  ua: { voie: 'acide', R: 100, jUA: false, jR: false }, 'ua-calcul': { voie: 'acide', R: 100, jUA: false, jR: false }, compare: { voie: 'anhydride', R: 100, jUA: false, jR: false },
  'ua-rend': { voie: 'acide', R: 100, jUA: true, jR: true, ctrlR: true }, 'les-deux': { voie: 'acide', R: 60, jUA: true, jR: true, ctrlR: true, ctrlVoie: true, chips: true },
  addition: { voie: 'hydrog', R: 100, jUA: true, jR: true }, catalyse: { voie: 'acide', R: 100, jUA: true, jR: true },
};
const NOMS_COURTS = { acide: 'Estérification directe', chlorure: 'Chlorure d’acyle', anhydride: 'Anhydride', hydrog: 'Hydrogénation', elim: 'Déshydratation' };
const UAFormule = () => (
  <FormuleEnLigne><mi>UA</mi><mo>=</mo><mfrac><mrow><mi>M</mi><mo>(</mo><mtext>produit voulu</mtext><mo>)</mo></mrow><mrow><mtext>somme des </mtext><mi>M</mi><mo>(</mo><mtext>réactifs</mtext><mo>)</mo></mrow></mfrac><mo>×</mo><mn>100</mn></FormuleEnLigne>);

function PanneauCV({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const [voie, setVoie] = useState(cfg.voie), [R, setR] = useState(complet ? M.VOIES[cfg.voie].rend : (cfg.R ?? 100)), [rejeu, setRejeu] = useState(0);
  const v = M.VOIES[voie], total = M.reactifsPour(v, 10, R), dech = total - 10;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <SceneBilanMasse key={`${voie}-${rejeu}`} onLancer={() => setRejeu(r => r + 1)} voie={voie} R={R} etroit={etroit} jUA={complet || cfg.jUA} jR={complet || cfg.jR} noms={complet || !!cfg.ctrlVoie || cfg.noms !== false}
        aria={`Bilan de masse de la voie « ${v.nom} » : ${M.equation(v)}. Pour obtenir 10 g de produit voulu, on engage ${nbs(total, 1)} g de réactifs ; ${nbs(dech, 1)} g finissent en sous-produits ou en pertes.`}/>
      {(complet || cfg.ctrlVoie) && <div style={{ marginTop: 10 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Voie de synthèse</div>
        <Seg label="" valeur={voie} onChange={x => { setVoie(x); if (complet) setR(M.VOIES[x].rend); setRejeu(r => r + 1); }} options={(complet ? M.IDS : ['acide', 'chlorure', 'anhydride']).map(i => [i, NOMS_COURTS[i]])}/></div>}
      {(complet || cfg.ctrlR) && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <div style={{ minWidth: 200, flex: '1 1 240px' }}>
          <label htmlFor="cv-r" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>Rendement R de la synthèse</span><span style={{ color: VERT }}>{R} %</span></label>
          <input id="cv-r" type="range" min={50} max={100} step={1} value={R} onChange={e => setR(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: VERT, touchAction: 'pan-y' }}/>
          <div style={{ fontSize: 13, color: KIT.txt2 }}>Le rendement compare la masse obtenue à la masse théorique : il se mesure en pesant.{complet && <> Rendement typique de cette voie : environ <strong>{v.rend} %</strong> (ordre de grandeur).</>}</div></div>
        {complet && <button type="button" onClick={() => { setR(v.rend); setRejeu(r => r + 1); }} style={stylePetitBouton(R === v.rend, VERT)}>Rendement typique</button>}
        <button type="button" onClick={() => setRejeu(r => r + 1)} style={stylePetitBouton(false)}><Pic n="refresh"/>Rejouer</button>
      </div>}
      {(complet || cfg.chips) && <Chips items={[['UA', `${nbs(M.UA(v), 1)} %`, VERT], ['réactifs engagés', `${nbs(total, 1)} g`, '#0369a1'], ['déchets (pour 10 g)', `${nbs(dech, 1)} g`, '#c2410c']]}/>}
    </div>);
}

export function SimulationChimieVerte() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('ua');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const UA_AC = M.UA(M.VOIES.acide), UA_AN = M.UA(M.VOIES.anhydride);

  const ETAPES = [
    { id: 'enjeux', titre: 'Pourquoi une chimie « verte » ?',
      texte: <>Le <strong>développement durable</strong> répond aux besoins du présent sans compromettre la capacité des générations futures à répondre aux leurs. La <strong>chimie verte</strong> en est un concept : elle cherche à concevoir les synthèses pour que leur impact sur l’environnement soit le plus faible possible, dès le départ.</>,
      tache: { type: 'qcm', q: 'Que cherche à faire la chimie verte ?', options: ['limiter l’impact des synthèses dès leur conception', 'traiter les déchets en bout de chaîne, une fois produits', 'remplacer toute synthèse par des extractions', 'n’utiliser que des produits d’origine naturelle'], bonne: 0,
        expl: 'La chimie verte agit en amont : on choisit des réactifs, des solvants et des procédés qui évitent les déchets et réduisent les risques. Traiter les déchets après coup ne suffit pas, et elle ne se limite ni aux produits naturels ni aux extractions.', indice: 'Le mot clé est « dès la conception » : on prévient plutôt qu’on ne répare.' } },
    { id: 'principes', titre: 'Les douze principes',
      texte: <>Les <strong>12 principes de la chimie verte</strong> (Anastas et Warner, 1998) servent de ligne de conduite pour concevoir une synthèse ou comparer plusieurs voies. Ils portent sur les <strong>déchets</strong> (prévention, économie d’atomes, catalyse…), les <strong>matières et solvants</strong>, l’<strong>énergie</strong> et la <strong>sécurité</strong>. Un protocole remplace le dichlorométhane, un solvant chloré toxique, par de l’eau.</>,
      tache: { type: 'qcm', q: 'Quel principe ce changement applique-t-il ?', options: ['solvants et auxiliaires moins polluants', 'recherche d’un meilleur rendement énergétique', 'utilisation de ressources renouvelables', 'économie d’atomes'], bonne: 0,
        expl: 'Remplacer un solvant polluant par l’eau applique le principe 5 : solvants et auxiliaires moins polluants. L’économie d’atomes concerne la composition de l’équation, pas le choix du solvant.', indice: 'Le dichlorométhane est le solvant : quel principe parle des solvants ?' } },
    { id: 'ua', titre: 'Où vont les atomes ?', retenirTitre: 'À retenir : les 12 principes', retenir: <><SvgPrincipesCarte/><ul style={ULS}><li>Quatre idées : <strong>moins de déchets</strong>, <strong>matières et solvants</strong>, <strong>énergie</strong>, <strong>sécurité</strong>.</li></ul></>,
      texte: <>Le principe 2, l’<strong>économie d’atomes</strong>, regarde l’<strong>équation ajustée</strong> : combien d’atomes des réactifs se retrouvent dans le <strong>produit voulu</strong> ? La scène montre l’estérification directe d’un acide et d’un alcool pour obtenir <strong>10 g d’ester</strong>. Les 100 billes de gauche représentent les réactifs engagés ; touchez le réacteur pour les voir se transformer en ce qui se forme, à droite.</>,
      tache: { type: 'qcm', q: 'Que représentent les billes orange de la grille de droite ?', options: ['la masse des atomes des réactifs absents du produit voulu', 'la masse de catalyseur qu’on ne récupère pas en fin de réaction', 'la masse de produit qu’on a oublié de peser après la réaction', 'la masse de solvant utilisée pour dissoudre les réactifs'], bonne: 0,
        expl: 'Le sous-produit imposé par l’équation (ici l’eau) emporte des atomes des réactifs : ils ne seront jamais dans l’ester, quel que soit le soin de l’expérimentateur. Les catalyseurs et solvants n’apparaissent pas dans l’équation.', indice: 'Regardez l’équation en tête de la scène : que se forme-t-il en plus de l’ester ?' } },
    { id: 'ua-calcul', titre: 'Calculer l’utilisation atomique',
      texte: <>L’<strong>utilisation atomique</strong> (UA) mesure cette part : <UAFormule/> (équation ajustée ; la somme est faite avec les coefficients stœchiométriques, ici tous égaux à 1). Données : M(acide butanoïque) = <strong>88,11 g/mol</strong> ; M(éthanol) = <strong>46,07 g/mol</strong> ; M(butanoate d’éthyle, l’ester) = <strong>116,16 g/mol</strong> ; M(eau) = 18,02 g/mol.</>,
      tache: { type: 'num', q: 'Quelle est l’utilisation atomique de l’estérification directe, en % (3 chiffres significatifs) ?', unite: '%', vrai: UA_AC, tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['Réactifs : 88,11 + 46,07 = 134,18 g/mol (l’eau est un sous-produit : elle ne compte pas).', 'UA = frac(116,16|134,18) × 100 ≈ 86,6 %.'],
        pieges: [[116.16 / (134.18 + 18.02) * 100, 'Au dénominateur, ne comptez que les réactifs, pas l’eau formée.'], [134.18 / 116.16 * 100, 'Le rapport est inversé : UA = M(produit) / somme des M(réactifs), et ne dépasse pas 100 %.'], [116.16 / 134.18, 'Exprimez UA en pourcentage : multipliez le rapport par 100.']],
        expl: 'UA = frac(116,16|88,11 + 46,07) × 100 ≈ 86,6 % : environ 13 % de la masse des réactifs finit dans l’eau.', indice: 'Divisez la masse molaire de l’ester par la somme des masses molaires des deux réactifs, puis multipliez par 100.' } },
    { id: 'compare', titre: 'Une autre voie vers le même ester', retenirTitre: 'À retenir : l’utilisation atomique', retenir: <><SvgUACarte/><ul style={ULS}><li>UA se lit sur l’<strong>équation ajustée</strong> : elle ne dépend pas du rendement.</li><li>UA est inférieure ou égale à 100 % ; 100 % si aucun sous-produit.</li></ul></>,
      texte: <>On peut fabriquer le même ester à partir de l’éthanol et de l’<strong>anhydride butanoïque</strong>, plus réactif : l’équation donne l’ester et un autre produit, l’acide butanoïque (88,11 g/mol). Données : M(anhydride butanoïque) = <strong>158,20 g/mol</strong> ; M(éthanol) = <strong>46,07 g/mol</strong> ; M(ester) = <strong>116,16 g/mol</strong> (coefficients tous égaux à 1).</>,
      tache: { type: 'num', q: 'Quelle est l’utilisation atomique de cette voie, en % (3 chiffres significatifs) ?', unite: '%', vrai: UA_AN, tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['Réactifs : 158,20 + 46,07 = 204,27 g/mol.', 'UA = frac(116,16|204,27) × 100 ≈ 56,9 %.'],
        pieges: [[116.16 / (204.27 + 88.11) * 100, 'L’acide butanoïque est un sous-produit : il ne compte pas dans la somme des réactifs.'], [204.27 / 116.16 * 100, 'Le rapport est inversé : UA ne dépasse pas 100 %.'], [UA_AC, 'Vous avez gardé les réactifs de la première voie : ici l’anhydride remplace l’acide.']],
        expl: 'UA = frac(116,16|204,27) × 100 ≈ 56,9 % : beaucoup moins bonne que 86,6 %. Pour le même ester, près de la moitié de la masse des réactifs est perdue en sous-produit.', indice: 'Même démarche : M(ester) divisée par M(anhydride) + M(éthanol).' } },
    { id: 'ua-rend', titre: 'Et le rendement ?',
      texte: <>La scène affiche maintenant deux jauges. <strong>UA</strong> se lit sur l’équation. Le <strong>rendement R</strong> compare la masse obtenue à la masse théorique. Un nouveau curseur règle R : faites-le varier de 100 % à 60 %. Des billes jaunes, la matière perdue faute de rendement, apparaissent ; les billes orange, elles, sont toujours fixées par l’équation.</>,
      tache: { type: 'qcm', q: 'Quand le rendement R diminue, que devient l’utilisation atomique UA de cette voie ?', options: ['elle ne change pas', 'elle diminue comme R', 'elle augmente', 'elle devient nulle'], bonne: 0,
        expl: 'UA ne dépend que de l’équation (mêmes réactifs, mêmes produits) : elle ne change pas. Le rendement mesure autre chose : la part de la masse théorique effectivement obtenue.', indice: 'Regardez la jauge UA pendant que vous déplacez le curseur de rendement.' } },
    { id: 'les-deux', titre: 'Deux grandeurs, un choix', retenirTitre: 'À retenir : UA ou rendement ?', retenir: <><SvgUARendementCarte/><ul style={ULS}><li><strong>UA</strong> : lue sur l’équation. <strong>R</strong> : mesurée en pesant.</li></ul></>,
      texte: <>On veut fabriquer <strong>10 g d’ester</strong>. Voie 1 : estérification directe avec un rendement de <strong>60 %</strong>. Voie 2 : voie par le chlorure d’acyle (UA plus faible) avec un rendement de <strong>95 %</strong>. Un menu de voies apparaît : réglez chaque voie avec son rendement et lisez les déchets pour 10 g de produit.</>,
      tache: { type: 'qcm', q: 'Quelle voie produit le moins de déchets pour 10 g d’ester ?', options: ['la voie 2, par le chlorure d’acyle, à 95 %', 'la voie 1, directe, car son UA est plus grande', 'les deux produisent autant de déchets', 'on ne peut pas comparer sans connaître le catalyseur'], bonne: 0,
        expl: 'Les déchets viennent à la fois des sous-produits (UA) et de la matière perdue (R). Ici, la voie 2 évite beaucoup de pertes grâce à son rendement et l’emporte (environ 3,8 g de déchets contre 9,2 g). Un bon procédé cumule UA et R élevés.', indice: 'Réglez la voie directe à 60 %, relevez les déchets, puis la voie par le chlorure d’acyle à 95 %.' } },
    { id: 'addition', titre: 'Une réaction sans déchet',
      texte: <>Certaines réactions n’ont aucun sous-produit. Dans l’<strong>hydrogénation</strong> d’un alcène, le dihydrogène s’ajoute à la double liaison : <strong>C₂H₄ + H₂ → C₂H₆</strong>. C’est une <strong>addition</strong> : deux réactifs, un seul produit. Le catalyseur est du palladium sur charbon (Pd/C).</>,
      tache: { type: 'qcm', q: 'Pourquoi l’utilisation atomique d’une addition vaut-elle 100 % ?', options: ['tous les atomes des réactifs se retrouvent dans le produit', 'le catalyseur ne compte pas dans le calcul, donc UA = 100 %', 'le rendement est toujours de 100 % pour une addition', 'le produit est plus léger que la somme des réactifs'], bonne: 0,
        expl: 'Il n’y a qu’un seul produit : tous les atomes des réactifs y sont, donc M(produit) = somme des M(réactifs) et UA = 100 %. Le rendement, lui, reste une mesure à part (il peut être inférieur à 100 %).', indice: 'Comparez la masse du produit à la somme des masses des réactifs sur la scène.' } },
    { id: 'catalyse', titre: 'Le catalyseur',
      texte: <>Le principe 9 recommande la <strong>catalyse</strong>. Un <strong>catalyseur</strong> accélère la réaction, est <strong>régénéré</strong> à la fin et n’apparaît pas dans l’équation de la réaction. Dans l’estérification directe, quelques gouttes d’acide sulfurique jouent ce rôle : la scène l’indique au-dessus de la flèche.</>,
      tache: { type: 'qcm', q: 'Un catalyseur, que change-t-il à l’utilisation atomique ?', options: ['rien : il n’apparaît pas dans l’équation', 'elle augmente car la réaction va plus vite', 'elle diminue car il faut en ajouter', 'elle devient égale au rendement'], bonne: 0,
        expl: 'UA se calcule avec les réactifs de l’équation : le catalyseur n’y figure pas. Il agit sur la vitesse et l’énergie dépensée (moins de chauffage, moins de réactif en excès), donc sur d’autres principes (6 et 9).', indice: 'UA se lit sur l’équation. Le catalyseur y figure-t-il ?' } },
    { id: 'matieres', titre: 'D’où viennent les matières premières ?',
      texte: <>La <strong>synthèse totale</strong> part de briques élémentaires issues de la <strong>pétrochimie</strong>. L’<strong>hémisynthèse</strong> part d’une substance extraite de la nature. Les <strong>agroressources</strong> sont des matières premières issues de l’agriculture ; les végétaux sont faits de trois polymères : <strong>cellulose, lignine et hémicelluloses</strong>. Les <strong>biotechnologies</strong> utilisent le vivant (enzymes, cellules). Un chimiste extrait une molécule d’une écorce, puis la transforme par une réaction.</>,
      tache: { type: 'qcm', q: 'De quel type de synthèse s’agit-il ?', options: ['une hémisynthèse', 'une synthèse totale', 'une biotechnologie', 'une chimie douce'], bonne: 0,
        expl: 'On part d’une substance extraite de la nature, qu’on transforme : c’est une hémisynthèse. En synthèse totale on construit la molécule à partir de briques élémentaires de la pétrochimie.', indice: 'La matière de départ est extraite d’une plante : est-ce du pétrole ?' } },
    { id: 'verts', titre: 'Les principes d’un protocole', retenirTitre: 'À retenir : les matières premières', retenir: <><SvgMatieresCarte/><ul style={ULS}><li><strong>Chimie douce</strong> : s’inspirer de la nature pour dépenser peu d’énergie.</li></ul></>,
      texte: <>Un protocole indique : <strong>(a)</strong> la matière première est extraite de résidus de blé ; <strong>(b)</strong> la réaction se fait à 25 °C ; <strong>(c)</strong> on utilise quelques gouttes de catalyseur ; <strong>(d)</strong> le solvant est le dichlorométhane, chloré et toxique.</>,
      tache: { type: 'qcm', q: 'Quel principe de la chimie verte ce protocole ne respecte-t-il pas ?', options: ['solvants moins polluants', 'ressources renouvelables', 'rendement énergétique', 'catalyse'], bonne: 0,
        expl: 'Les résidus de blé sont une ressource renouvelable (7), 25 °C limite l’énergie dépensée (6) et le catalyseur applique le principe 9. C’est le dichlorométhane, toxique et chloré, qui contredit le principe 5.', indice: 'Associez chaque indication (a) à (d) à un principe, puis cherchez celle qui va à l’encontre du principe.' } },
    { id: 'choix', titre: 'Choisir un procédé',
      texte: <>Deux procédés fabriquent le même produit. <strong>Procédé 1</strong> : UA = 87 %, rendement 55 %, chauffage à 80 °C, solvant chloré. <strong>Procédé 2</strong> : UA = 76 %, rendement 92 %, 25 °C, éthanol comme solvant. Pour 10 g de produit, le procédé 1 engage environ 21 g de réactifs et le procédé 2 environ 14 g.</>,
      tache: { type: 'qcm', q: 'Quel procédé retenir dans une démarche de chimie verte ?', options: ['le procédé 2 : moins de matière et d’énergie, solvant moins polluant', 'le procédé 1 car son UA est la plus grande, c’est le seul critère', 'le procédé 1 car il chauffe plus fort et va plus vite, donc il coûte moins', 'aucun : il faut une UA de 100 % pour qu’un procédé soit vert'], bonne: 0,
        expl: 'On compare l’ensemble : le procédé 2 engage moins de matière (rendement élevé), dépense moins d’énergie (25 °C) et utilise un solvant moins polluant. Son UA plus faible est un point négatif, mais il ne suffit pas à l’emporter.', indice: 'Faites le bilan sur la matière, l’énergie et le solvant, pas sur UA seule.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez citer les principes qu’un protocole respecte, calculer une <strong>utilisation atomique</strong>, la distinguer du <strong>rendement</strong> et choisir entre deux procédés. Explorez librement : changez de voie et de rendement, et regardez la composition des déchets.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'ua' ? { genre: 'ua', d: M.tirageUA(), rep: '', verifie: false, corr: false } : { genre: 'principe', d: M.tirageAffirmation(), choix: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VERT)}><Pic n="target"/>Défis</button>
    </span>);
  const verifier = () => {
    if (defi.genre === 'ua') { const r = M.diagUA(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); }
    else { const ok = defi.choix === defi.d.p; setDefi(d => ({ ...d, verifie: true, ok })); noterB(ok); }
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="cv-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    if (defi.genre === 'ua') {
      const d = defi.d, v = M.VOIES[d.id];
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : calculer une utilisation atomique</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Voie : <strong>{M.equation(v)}</strong> (coefficients tous égaux à 1). {v.reactifs.map(([k]) => `M(${M.ESPECES[k].nom}) = ${nbs(M.ESPECES[k].M, 2)} g/mol`).join(' ; ')}. Produit voulu : {M.ESPECES[v.produit].nom}, M = <strong>{nbs(M.masseProduit(v), 2)} g/mol</strong>{v.sous.length ? `. Sous-produit : ${v.sous.map(([k]) => `${M.ESPECES[k].nom} (${nbs(M.ESPECES[k].M, 2)} g/mol)`).join(', ')}` : ''}. Quelle est l’utilisation atomique, en % (3 chiffres significatifs) ?</div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>UA = <input value={defi.rep} aria-label="Utilisation atomique en pourcentage" inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('cv-verif')?.click()} onChange={e => setDefi(x => ({ ...x, rep: e.target.value, verifie: false, corr: false }))} style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${KIT.bord}`, fontSize: 14 }}/> %</label>
        <IndiceDefi cache={false}>UA = M(produit voulu) / somme des M(réactifs) × 100. Ne comptez que les réactifs au dénominateur.</IndiceDefi>
        {boutons}
        {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : UA ≈ ${nbs(d.rep, 1)} %.` : `✗ ${defi.r.msg}`}</div>}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Réactifs : {v.reactifs.map(([k]) => nbs(M.ESPECES[k].M, 2)).join(' + ')} = {nbs(M.masseReactifs(v), 2)} g/mol ; UA = {nbs(M.masseProduit(v), 2)} / {nbs(M.masseReactifs(v), 2)} × 100 = <strong>{nbs(d.rep, 1)}{' '}%</strong>.</div>}
      </div>);
    }
    const d = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel principe est appliqué ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>« {d.txt} »</div>
      <div style={{ display: 'grid', gap: 6 }}>{d.options.map(n => (
        <button key={n} type="button" onClick={() => setDefi(x => ({ ...x, choix: n, verifie: false }))} aria-pressed={defi.choix === n} style={{ ...stylePetitBouton(defi.choix === n, VERT), textAlign: 'left', minHeight: 44 }}>{n}. {M.PRINCIPES[n - 1][1]}</button>))}</div>
      {boutons}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ Correct. ' : '✗ Pas tout à fait. '}Principe {d.p} : {M.PRINCIPES[d.p - 1][1]} ({M.PRINCIPES[d.p - 1][2]}).</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Utilisation atomique</strong> : UA = M(produit voulu) / somme des M(réactifs) × 100, avec les coefficients de l’équation ajustée ; catalyseurs et solvants n’y figurent pas. Les masses molaires sont arrondies à 0,01 g/mol.</li>
      <li><strong>Bilan de masse de la scène</strong> : on suppose que, pour un rendement R, la masse de réactifs engagée est celle d’une réaction totale divisée par R ; la matière non transformée ou perdue est représentée par les billes jaunes et n’est pas détaillée. Pour 10 g de produit voulu : m(réactifs) = {avecIndices('frac(10 × somme des M|M(produit) × R)')}.</li>
      <li><strong>Rendements typiques</strong> : les valeurs proposées en exploration (estérification directe 67 %, chlorure d’acyle 90 %, anhydride 85 %, hydrogénation 95 %, déshydratation 80 %) sont des ordres de grandeur indicatifs, pas des mesures ; le rendement réel dépend des conditions. 67 % correspond à la limite d’équilibre de l’estérification d’un alcool primaire avec des proportions équimolaires.</li>
      <li><strong>Déchets</strong> : on appelle ici « déchets » tout ce qui n’est pas le produit voulu (sous-produits et pertes). Un sous-produit sans danger (l’eau) reste compté dans UA ; UA ne mesure pas la toxicité.</li>
      <li><strong>Un bon procédé</strong> se juge sur l’ensemble des principes (énergie, solvant, matières premières, sécurité) : UA est un critère parmi d’autres.</li>
      <li><strong>Valeurs</strong> : rendements, protocoles et procédés des exercices sont fictifs ; les équations d’estérification, d’hydrogénation et de déshydratation sont réelles.</li>
      <li><strong>Défis</strong> : valeur acceptée à 3 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Quelle voie vers l’ester a la meilleure UA ? Et laquelle a la plus mauvaise ?</li>
        <li>Pour la même voie, que change le rendement ? Et que ne change-t-il pas ?</li>
        <li>Trouvez une voie dont l’UA vaut 100 % : de quel type de réaction s’agit-il ?</li>
        <li>Une voie à UA modeste mais à rendement de 100 % peut-elle produire moins de déchets qu’une voie à UA élevée et à rendement de 50 % ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>UA = {avecIndices('frac(M(produit voulu)|somme des M(réactifs))')} × 100, lue sur l’équation ajustée.</li>
        <li>R = m obtenue / m théorique × 100 : se mesure en pesant, indépendante de UA.</li>
        <li>Addition : UA = 100 %. Substitution et élimination : UA &lt; 100 %.</li>
        <li>Un bon procédé cumule UA et R élevés, peu d’énergie, un solvant peu polluant, des matières renouvelables.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cv-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cv-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .cv-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .cv-in { animation: cv-fondu 0.35s ease-out; } @keyframes cv-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Chimie verte : économie d’atomes et choix d’un procédé</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment juger qu’une synthèse est « verte » ? Les atomes, le rendement, l’énergie, les solvants.</div>
      {!enExplore && <div className={`cv-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'ua' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['ua', 'Utilisation atomique'], ['principe', 'Principe de la chimie verte']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VERT)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="cv-in" key="scene"><PanneauCV key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauCV cfg={{ voie: 'acide', R: 100 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
