import { useState, useMemo, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./compMethodesModele";
import { SceneNuages, SceneBarres, SceneFisher, SceneRepetition, PictoCent, TableFisher, BoutonTable } from "./CompMethodesScenes";
import { SvgDeuxSources, SvgRapportF, SvgDegres, SvgSeuil, SvgPuissance } from "./CompMethodesSchemas";

// ====================================================
// SIM 398 — « Comparer deux méthodes : analyse de variance et test de Fisher » (BTS Métiers de la Chimie, Analyse).
//  Idée visuelle : un titrage = une goutte. Deux nuages de gouttes ; on compare l’écart entre les méthodes à la dispersion dans chaque méthode.
//  Parcours 1 « Voir la différence » : nuages, deux sources de variation, rapport Fexp, k / N / degrés de liberté, table de Fisher, conclusion.
//  Parcours 2 « Ce que le test ne voit pas » : non significatif ≠ équivalent, risque de 5 %, puissance, nombre d’essais, hypothèses.
//  « Mes données » : l’élève colle les deux colonnes du classeur (Méthode ; c en mmol/L) ; la simulation calcule Fexp ; l’élève renseigne k, N, les degrés de liberté,
//  Ftable, la comparaison et la conclusion. Les calculs de sommes de carrés ne sont jamais demandés (le test est un outil, la chimie reste l’objet).
//  Notations (ordre d’apparition) : c (mmol/L), k, n, N, ddl₁ = k − 1, ddl₂ = N − k, Fexp, Ftable, risque de 5 %.
//  Hypothèses : voir le panneau « Hypothèses de travail ».
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf, COUL = M.COUL;
const SIM_ID = 398, CLE_P1 = 'cmp-guide-p1', CLE_P2 = 'cmp-guide-p2';
declarerDefis(SIM_ID, [['essais', 'Choisir le nombre d’essais'], ['verdict', 'Conclure sur une comparaison de méthodes']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 40, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const A_ECART = M.anova(M.JEU_ECART), A_PROCHE = M.anova(M.JEU_PROCHE);
const FT_18 = M.fTable(1, 8);
const REP_N = 1000;
// Exemple de bloc exporté par le classeur (colonnes Méthode et c en mmol/L, virgule décimale)
const EXEMPLE = ['Méthode\tc (mmol/L)', ...M.JEU_PROCHE.flatMap(g => g.v.map(v => `${g.nom === 'Manuelle' ? 'Manuel colorimétrique' : 'Automatisé'}\t${String(v.toFixed(2)).replace('.', ',')}`))].join('\n');

const nombreEntier = s => { const x = lireNombre(s); return Number.isFinite(x) ? x : NaN; };
const ligneValeurs = a => a.moyennes.map((m, i) => `${a.n[i]} essais, moyenne ${M.nbs(m)}${NB}mmol/L, écart-type ${M.nbs(a.s[i], 3)}`);

function Verdict({ a }) {
  const ok = a.signif;
  return (
    <div role="status" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', borderRadius: 12, border: `2px solid ${ok ? '#dc2626' : '#15803d'}`, background: ok ? '#fef2f2' : '#f0fdf4', fontSize: 14, lineHeight: 1.45, color: KIT.txt }}>
      <span aria-hidden="true" style={{ flex: '0 0 auto', width: 22, height: 22, borderRadius: 22, background: ok ? '#dc2626' : '#15803d', boxShadow: `0 0 0 4px ${ok ? '#fecaca' : '#bbf7d0'}` }}/>
      <span><strong>{ok ? 'Écart significatif' : 'Aucun écart mis en évidence'}</strong>{' : '}{M.phraseVerdict(a)}</span>
    </div>);
}

// ---------- boîte d’analyse (scènes d’un jeu de données) ----------
function Analyse({ groupes, niveau = 3, F = true, seuil = true, barres = true, titre }) {
  const a = M.anova(groupes);
  if (!a) return null;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <SceneNuages groupes={groupes} titre={titre} moyennes={niveau >= 2} bande={niveau >= 2} fleches={niveau >= 2}/>
      {barres && niveau >= 3 && <SceneBarres a={a}/>}
      {niveau >= 4 && <SceneFisher d1={a.d1} d2={a.d2} F={a.F} montreF={F} montreSeuil={seuil}/>}
    </div>);
}

// ---------- 1 000 répétitions (résultat gardé : jeu reproductible) ----------
const rejouer = (n, biais, disp, graine) => M.repeter(REP_N, n, biais, disp, M.mulberry32(graine));

export function SimulationCompMethodes() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviV, noterV] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('cmp-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('essais');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, table: true, tableMes: false, page: true });
  // exploration
  const [biais, setBiais] = useState(2), [disp, setDisp] = useState(1.5), [n, setN] = useState(5), [graine, setGraine] = useState(7);
  const [repEx, setRepEx] = useState(null);
  // parcours 2 : répétitions demandées par l’élève
  const [copie, setCopie] = useState(null);   // null | 'ok' | 'texte' (copie automatique impossible : texte à copier à la main)
  const [rep0, setRep0] = useState(null), [rep2, setRep2] = useState(null), [nP2, setNP2] = useState(5);
  // mes données
  const [texte, setTexte] = useState(''), [sais, setSais] = useState({ k: '', n: '', N: '', d1: '', d2: '', ft: '', comp: '', concl: '' }), [commentaire, setCommentaire] = useState('');
  const refPage = useRef(null);

  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const serieEx = useMemo(() => M.deuxSeries(n, biais, disp, M.mulberry32(graine)), [n, biais, disp, graine]);
  const aEx = M.anova(serieEx);
  const lec = useMemo(() => M.lireDonnees(texte), [texte]), diag = M.diagnosticDonnees(lec), aMes = diag.ok ? M.anova(lec.groupes) : null;
  // Compte rendu en texte brut (l'outil Texte du site colle du texte brut : le tableau passe en colonnes séparées par des tabulations)
  const texteCR = () => {
    if (!aMes) return '';
    const v = x => (x === '' || x === undefined || x === null ? '…' : x);
    return ['Comparaison de deux méthodes de titrage : analyse de variance (risque de 5 %)', '',
      ['Méthode', 'Essais', 'Moyenne (mmol/L)', 'Écart-type (mmol/L)'].join('\t'),
      ...lec.groupes.map((g, i) => [g.nom, aMes.n[i], M.nbs(aMes.moyennes[i]), M.nbs(aMes.s[i], 3)].join('\t')), '',
      `k = ${v(sais.k)} ; n = ${v(sais.n)} ; N = ${v(sais.N)} ; ddl₁ = ${v(sais.d1)} ; ddl₂ = ${v(sais.d2)}`,
      `Fexp = ${nb(aMes.F, 2)} ; Ftable (risque de 5 %) = ${v(sais.ft)} ; comparaison : ${sais.comp === 'sup' ? 'Fexp > Ftable' : sais.comp === 'inf' ? 'Fexp < Ftable' : '…'}`,
      `Conclusion statistique : ${sais.concl === 'ecart' ? 'les méthodes diffèrent significativement' : sais.concl === 'pasEcart' ? 'aucun écart n’est mis en évidence (ce n’est pas une preuve d’équivalence)' : '…'}`,
      `Conclusion chimique : ${commentaire || '…'}`].join('\n');
  };
  const copierCR = async () => {
    try { await navigator.clipboard.writeText(texteCR()); setCopie('ok'); setTimeout(() => setCopie(null), 4000); } catch { setCopie('texte'); }
  };

  // ---------- étapes du parcours 1 ----------
  const BONNE_PUISS = (() => { const p = M.puissance(5, 2, 2) * 100; return [5, 30, 60, 95].reduce((b, v, i, t) => (Math.abs(v - p) < Math.abs(t[b] - p) ? i : b), 0); })();
  const ETAPES1 = [
    { id: 'nuages', titre: 'Deux méthodes, deux nuages de gouttes',
      texte: <>On dose le même fer(II) par du permanganate de potassium : <strong>5 titrages</strong> en méthode manuelle (colorimétrique) et <strong>5 titrages</strong> avec le titrateur automatique. Chaque goutte du schéma est <strong>un titrage</strong>, placée à sa concentration c (en mmol/L). Les jeux de valeurs de cette simulation sont fictifs.</>,
      tache: { type: 'qcm', q: 'Les 5 titrages d’une même méthode donnent-ils exactement la même concentration ?', ordreFixe: true, bonne: 1,
        options: ['Oui : la méthode donne toujours exactement le même résultat', 'Non : les résultats varient un peu d’un titrage à l’autre', 'Oui, sauf pour le titrateur automatique, qui varie davantage', 'On ne peut pas le savoir avec seulement 5 titrages de chaque'],
        expl: 'Les gouttes d’une même méthode sont étalées : à chaque titrage, la lecture du virage, le geste et la verrerie introduisent de petites différences. C’est la dispersion.',
        indice: 'Regardez les gouttes d’une même couleur : sont-elles toutes à la même hauteur ?' } },
    { id: 'sources', titre: 'Deux sources de variation',
      retenirTitre: 'Deux sources de variation', retenir: <><SvgDeuxSources/><ul style={ULS}><li>La <strong>dispersion</strong> : les résultats d’une même méthode ne sont pas identiques.</li><li>L’<strong>écart entre les méthodes</strong> : leurs moyennes diffèrent.</li></ul></>,
      texte: <>Les <strong>traits</strong> donnent la moyenne de chaque méthode ; les <strong>zones en pointillés</strong> montrent l’étalement des résultats (moyenne ± écart-type). La flèche bleue mesure la dispersion d’une méthode, la flèche orange l’écart entre les deux moyennes.</>,
      tache: { type: 'qcm', q: 'L’écart entre les deux moyennes est-il à lui seul une preuve que les méthodes diffèrent ?', ordreFixe: true, bonne: 2,
        options: ['Oui : si les moyennes sont différentes, les méthodes sont forcément différentes', 'Non : il faut ignorer les moyennes et regarder les écarts-types', 'Non : il faut le comparer à la dispersion, qui peut créer seule des écarts', 'Oui, dès que l’écart entre moyennes dépasse 1 % de la valeur'],
        expl: 'Même avec deux méthodes identiques, deux séries de 5 titrages n’ont jamais exactement la même moyenne. Un écart ne compte que s’il est grand par rapport à la dispersion.',
        indice: 'Si vous refaites 5 titrages avec la même méthode, retrouvez-vous exactement la même moyenne ?' } },
    { id: 'barres', titre: 'Comparer l’écart à la dispersion',
      texte: <>L’analyse de variance résume cette comparaison avec deux nombres : la variabilité <strong>entre</strong> les méthodes (barre orange) et la variabilité <strong>dans</strong> les méthodes, c’est-à-dire la dispersion (barre bleue). Leur rapport s’appelle <strong>Fexp</strong> (F expérimental).</>,
      tache: { type: 'qcm', q: 'Quand Fexp est-il grand ?', ordreFixe: true, bonne: 0,
        options: ['Quand la barre orange est bien plus grande que la barre bleue', 'Quand la barre bleue est bien plus grande que la barre orange', 'Quand les deux barres sont égales', 'Quand il y a beaucoup d’essais, quel que soit l’écart'],
        expl: 'Fexp est le rapport de la barre orange (écart entre méthodes) à la barre bleue (dispersion). Il est grand quand l’écart domine la dispersion.',
        indice: 'Fexp = barre orange sur barre bleue : une fraction est grande si son numérateur est grand devant son dénominateur.' } },
    { id: 'k', titre: 'Compter les méthodes',
      retenirTitre: 'Fexp : écart contre dispersion', retenir: <><SvgRapportF/><ul style={ULS}><li>Fexp = variabilité entre les méthodes sur variabilité dans les méthodes.</li><li>Plus Fexp est grand, plus l’écart est grand devant la dispersion.</li></ul></>,
      texte: <>Pour lire le résultat du test, il faut décrire l’expérience. Notez <strong>k</strong>, le nombre de <strong>méthodes</strong> comparées (ici les deux méthodes du schéma), et <strong>n</strong>, le nombre d’essais par méthode (ici 5).</>,
      tache: { type: 'num', q: 'Combien de méthodes comparez-vous (k) ?', unite: '', vrai: 2, tol: 0.001, affiche: v => nb(v, 0), carnet: 'k (nombre de méthodes)',
        calcul: () => ['Deux nuages de gouttes : méthode manuelle et méthode automatisée, donc k = 2.'], pieges: [[10, 'Ce sont les 10 titrages au total (nombre N plus loin) : k compte les méthodes, pas les titrages.', 0.001], [5, 'C’est le nombre d’essais par méthode (n) : k compte les méthodes.', 0.001]],
        expl: 'k = 2 : manuelle et automatisée.', indice: 'Comptez les couleurs de gouttes.' } },
    { id: 'N', titre: 'Compter les résultats',
      texte: <>Avec k = 2 méthodes et n = 5 essais par méthode, notez maintenant <strong>N</strong> : le <strong>nombre total de résultats</strong> utilisés par le test.</>,
      tache: { type: 'num', q: 'Combien de résultats au total (N) ?', unite: '', vrai: 10, tol: 0.001, affiche: v => nb(v, 0), carnet: 'N (résultats au total)',
        calcul: () => ['N = 2 méthodes × 5 essais = 10 résultats.'], pieges: [[5, 'C’est n, le nombre d’essais d’une seule méthode : N compte tous les titrages.', 0.001], [2, 'C’est k, le nombre de méthodes : N compte tous les titrages.', 0.001]],
        expl: 'N = k × n = 2 × 5 = 10 (chaque méthode a le même nombre d’essais).', indice: 'Chaque méthode a 5 titrages ; il y a 2 méthodes.' } },
    { id: 'ddl', titre: 'Les degrés de liberté',
      texte: <>Pour lire la table de Fisher, on a besoin de deux nombres, les <strong>degrés de liberté</strong> : <strong>ddl₁ = k − 1</strong> (liés à l’écart entre méthodes) et <strong>ddl₂ = N − k</strong> (liés à la dispersion). Rappel : k = 2 et N = 10, donc ddl₁ = 1.</>,
      tache: { type: 'num', q: 'Quelle est la valeur de ddl₂ = N − k ?', unite: '', vrai: 8, tol: 0.001, affiche: v => nb(v, 0), carnet: 'ddl₂ = N − k',
        calcul: () => ['ddl₂ = N − k = 10 − 2 = 8.'], pieges: [[9, 'C’est N − 1. Ici on retire le nombre de méthodes k = 2.', 0.001], [10, 'C’est N : il faut retirer k.', 0.001]],
        expl: 'ddl₂ = 10 − 2 = 8 (ddl₁ = 2 − 1 = 1).', indice: 'ddl₂ = N − k avec N = 10 et k = 2.' } },
    { id: 'table', titre: 'Lire la table de Fisher',
      retenirTitre: 'Compter pour lire la table', retenir: <><SvgDegres/><ul style={ULS}><li>ddl₁ = k − 1 ; ddl₂ = N − k.</li><li>Ftable se lit à la colonne ddl₁ et à la ligne ddl₂.</li></ul></>,
      texte: <>Le test donne ici <strong>Fexp = {nb(A_ECART.F, 2)}</strong>. Pour savoir si c’est « grand », on le compare à la valeur de la <strong>table de Fisher</strong> pour un risque de 5 % : <strong>Ftable</strong>. Lisez-la à la colonne ddl₁ = 1 et à la ligne ddl₂ = 8.</>,
      tache: { type: 'num', q: 'Quelle valeur lisez-vous pour Ftable ?', unite: '', vrai: FT_18, tol: 0.01, affiche: v => nb(v, 2), cs: 3, carnet: 'Ftable (ddl₁ = 1, ddl₂ = 8)',
        calcul: () => ['Colonne ddl₁ = 1, ligne ddl₂ = 8 de la table à 5 % : Ftable = 5,32.'], pieges: [[M.fTable(1, 10), 'Vous avez lu la ligne ddl₂ = 10 : ddl₂ vaut N − k = 8.', 0.01], [M.fTable(8, 1) , 'Colonnes et lignes sont inversées : colonne ddl₁ = 1, ligne ddl₂ = 8.', 0.01]],
        expl: `Ftable = ${nb(FT_18, 2)} (ddl₁ = 1, ddl₂ = 8, risque de 5 %).`, indice: 'Colonne 1, puis descendez à la ligne 8 du tableau.' } },
    { id: 'comparer', titre: 'Comparer Fexp à Ftable',
      texte: <>Vous avez Fexp = {nb(A_ECART.F, 2)} (donné par le test) et Ftable = {nb(FT_18, 2)} (lu dans la table). La cloche montre la répartition de F quand <strong>les deux méthodes sont en réalité identiques</strong> : la zone rouge regroupe les 5 % de cas les plus extrêmes. On teste l’hypothèse H₀ « les deux méthodes ont la même valeur moyenne » ; α = 5 % est le risque de conclure à tort à un écart (risque de première espèce).</>,
      tache: { type: 'qcm', q: 'Quelle comparaison est exacte ?', ordreFixe: true, bonne: 2,
        options: ['Fexp < Ftable', 'Fexp = Ftable', 'Fexp > Ftable', 'Ces deux nombres ne se comparent pas'],
        expl: `Fexp = ${nb(A_ECART.F, 2)} est plus grand que Ftable = ${nb(FT_18, 2)} : Fexp est dans la zone rouge.`, indice: 'Comparez simplement les deux nombres.' } },
    { id: 'conclure', titre: 'Conclure',
      texte: <>Fexp est dans la zone rouge : si les méthodes étaient identiques, un tel écart arriverait dans moins de 5 % des cas.</>,
      tache: { type: 'qcm', q: 'Quelle conclusion chimique est correcte ?', ordreFixe: true, bonne: 1,
        options: ['Les deux méthodes donnent exactement la même valeur de concentration', 'Les deux méthodes diffèrent significativement (risque de 5 %)', 'La méthode automatisée est fausse, la méthode manuelle est la bonne', 'Le test ne permet aucune conclusion sur les deux méthodes'],
        expl: 'Fexp > Ftable : l’écart entre les méthodes est trop grand pour n’être dû qu’à la dispersion. On dit que les méthodes diffèrent significativement. Le test ne dit pas laquelle est juste : il faut comparer à la valeur de référence.',
        indice: 'Fexp dépasse Ftable : écart ou pas d’écart ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Fexp contre Ftable', retenir: <><SvgSeuil/><ul style={ULS}><li>Fexp plus grand que Ftable : écart significatif.</li><li>Fexp plus petit que Ftable : aucun écart mis en évidence.</li></ul></>,
      texte: <>Vous savez décrire une comparaison (k, n, N), calculer les degrés de liberté, lire Ftable et conclure. Le test dit si les méthodes <em>diffèrent</em>, pas laquelle est la bonne : pour cela, comparez chaque moyenne à la concentration de référence. Le parcours 2 montre ce que le test <strong>ne</strong> voit <strong>pas</strong>.</> },
  ];

  // ---------- étapes du parcours 2 ----------
  const rep0ok = !!rep0, rep2ok = !!rep2;
  const p80 = M.puissance(nP2, 2, 2), ok80 = p80 >= 0.8;
  const ETAPES2 = [
    { id: 'proche', titre: 'Un autre jeu de données',
      texte: <>Un autre lot de 5 titrages par méthode, avec plus de dispersion. Le test donne <strong>Fexp = {nb(A_PROCHE.F, 2)}</strong>. Les degrés de liberté sont les mêmes (ddl₁ = 1, ddl₂ = 8), donc Ftable = {nb(FT_18, 2)} comme avant.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 1,
        options: ['Les méthodes diffèrent significativement entre elles', 'Aucun écart n’est mis en évidence avec ces essais', 'Les méthodes sont prouvées exactement équivalentes', 'Le titrateur automatique est validé définitivement'],
        expl: 'Fexp est plus petit que Ftable : le test ne met pas d’écart en évidence. Mais ce n’est pas la preuve que les méthodes sont équivalentes : les deux moyennes ne sont pas identiques et seuls 5 essais ont été faits.',
        indice: 'Comparez Fexp = 2,63 à Ftable = 5,32.' } },
    { id: 'refaire0', titre: 'Deux méthodes vraiment identiques',
      texte: <>Imaginons deux méthodes <strong>réellement identiques</strong> (aucun écart, dispersion de 2 %) et refaisons le TP 1 000 fois, avec 5 essais par méthode. Appuyez sur le bouton : chaque TP donne un Fexp.</>,
      tache: { type: 'action', ok: rep0ok, consigne: rep0ok ? '✓ Les 1 000 TP sont faits : regardez l’histogramme.' : 'Appuyez sur « Refaire 1 000 fois le TP ».', attente: rep0ok ? null : 'Le bouton est sous le schéma.' } },
    { id: 'faux', titre: 'Le risque de 5 %',
      texte: <>À droite de Ftable, les TP en rouge sont ceux où Fexp dépasse Ftable alors que les méthodes sont identiques : ce sont des <strong>fausses alarmes</strong>. Les 100 carrés montrent ce que cela donne sur 100 TP.</>,
      tache: { type: 'qcm', q: 'Sur 100 TP, environ combien concluent à tort à une différence ?', ordreFixe: true, bonne: 1,
        options: ['Aucun', 'Environ 5', 'Environ 20', 'Environ 50'],
        expl: 'Environ 5 sur 100 : c’est le risque de 5 % qui a servi à fabriquer la table. Le tirage au sort ne tombe jamais pile sur 5 % (relancez le bouton : vous verrez 4 %, 5 %, 6 %…). Ce risque est un choix : avec 1 % on aurait moins de fausses alarmes, mais on détecterait moins bien les vrais écarts.',
        indice: 'Comptez les carrés rouges sur les 100 TP, ou lisez le pourcentage sous l’histogramme.' } },
    { id: 'refaire2', titre: 'Un vrai écart de 2 %',
      texte: <>Cette fois, la méthode automatisée donne un résultat <strong>2 % plus élevé</strong> que la manuelle : un écart réel, de l’ordre de ce qu’on voudrait détecter. Avec la même dispersion (2 %) et 5 essais par méthode, refaites 1 000 fois le TP.</>,
      tache: { type: 'action', ok: rep2ok, consigne: rep2ok ? '✓ Regardez la part de TP en rouge.' : 'Appuyez sur « Refaire 1 000 fois le TP ».', attente: rep2ok ? null : 'Le bouton est sous le schéma.' } },
    { id: 'detection', titre: 'Un vrai écart peut passer inaperçu',
      texte: <>Ici l’écart de 2 % existe vraiment : un test idéal le verrait à chaque fois. Le manquer est le risque de seconde espèce β ; la part des TP qui le détectent est la puissance du test, 1 − β. En <strong>rouge</strong>, les TP qui le <strong>détectent</strong> (Fexp dépasse Ftable) ; en <strong>bleu</strong>, ceux qui passent à côté. Les 100 carrés résument la situation.</>,
      tache: { type: 'qcm', q: 'Sur 100 TP où l’écart de 2 % existe vraiment, combien le détectent (carrés rouges) ?', ordreFixe: true, bonne: BONNE_PUISS,
        options: ['Environ 5', 'Environ 30', 'Environ 60', 'Environ 95'],
        expl: `Environ 30 sur 100 (ici ${rep2 ? Math.round(rep2.part * 100) : nb(M.puissance(5, 2, 2) * 100, 0)}) : avec 5 essais et une dispersion de 2 %, environ 70 TP sur 100 ne voient pas l’écart. « Aucun écart mis en évidence » ne veut donc pas dire « méthodes équivalentes ».`,
        indice: 'Comptez les carrés rouges : ce sont les TP qui détectent l’écart.' } },
    { id: 'essais', titre: 'Augmenter le nombre d’essais',
      texte: <>Pour mieux détecter l’écart de 2 % (dispersion de 2 %), il faut plus d’essais par méthode. Réglez n jusqu’à ce que la probabilité de détection atteigne <strong>80 %</strong>.</>,
      tache: { type: 'action', ok: ok80, consigne: ok80 ? `✓ Avec ${nP2} essais par méthode, l’écart est détecté dans ${nb(p80 * 100, 0)} % des cas.` : `Pour l’instant : ${nb(p80 * 100, 0)} % de détection avec ${nP2} essais.`, attente: ok80 ? null : 'Augmentez n avec le curseur.' } },
    { id: 'hypo', titre: 'Quand le test n’est plus fiable',
      texte: <>Le test suppose, entre autres, des <strong>dispersions comparables</strong> entre les méthodes. Imaginez que le titrateur automatique donne des résultats une dizaine de fois plus dispersés que la méthode manuelle.</>,
      tache: { type: 'qcm', q: 'Que faire avant de conclure ?', ordreFixe: true, bonne: 2,
        options: ['Rien : le test fonctionne toujours, quelles que soient les dispersions', 'Supprimer les valeurs gênantes jusqu’à retrouver deux dispersions proches', 'Signaler que la condition n’est pas remplie et en chercher la cause', 'Doubler le risque à 10 % pour que le test passe quand même'],
        expl: 'Quand une méthode est bien plus dispersée, la comparaison par le test de Fisher n’est plus fiable. Il faut d’abord comprendre la dispersion (erreur de geste, de réglage, de réactif) plutôt que de retirer des points ou de changer le risque.',
        indice: 'Une hypothèse du test n’est pas vérifiée : le test est-il alors un bon juge ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Non significatif n’est pas équivalent', retenir: <><SvgPuissance/><ul style={ULS}><li>5 % de fausses alarmes : c’est le risque choisi.</li><li>Peu d’essais et forte dispersion : un écart réel passe inaperçu.</li></ul></>,
      texte: <>Retenez : le test ne prouve jamais que deux méthodes sont équivalentes ; il peut seulement mettre un écart en évidence. Pour valider un titrateur, il faut aussi regarder la valeur de référence, la dispersion et un nombre d’essais suffisant. Utilisez maintenant « Mes données » en exploration avec vos résultats du TP.</> },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const ordreP1 = ETAPES1.map(e => e.id), nivP1 = Math.max(0, ordreP1.indexOf(idE));

  // ---------- défis ----------
  const nouveauDefi = t => setDefi(t === 'essais' ? { ...M.tirageDefiEssais(), genre: 'essais', verifie: false, corr: false } : { ...M.tirageDefiVerdict(), genre: 'verdict', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const verifier = () => {
    const dq = defi.genre === 'essais' ? M.diagDefiEssais(defi) : M.diagDefiVerdict(defi);
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'essais' ? noterE : noterV)(dq.ok);
  };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  const OPT_VERDICT = [['ecart', 'Les méthodes diffèrent significativement'], ['pasEcart', 'Aucun écart n’est mis en évidence'], ['douteux', 'Le test n’est pas fiable : une hypothèse n’est pas remplie']];
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['essais', 'Nombre d’essais'], ['verdict', 'Conclure']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'essais' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : combien d’essais par méthode ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Le titrateur automatique donne un résultat <strong>{nb(defi.biais, 1)}{NB}% plus élevé</strong> que la méthode manuelle (écart réel). Dans chaque méthode, la dispersion (écart-type) est de <strong>{nb(defi.disp, 1)}{NB}%</strong>. On veut que le test détecte cet écart dans <strong>au moins 80 %</strong> des TP. Vous pouvez comparer des nombres d’essais en exploration libre (curseur n et bouton « Refaire 1 000 fois »).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>n minimal (par méthode) = <input inputMode="numeric" value={defi.txt} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, txt: v, verifie: false, corr: false })); }} aria-label="Nombre d’essais minimal par méthode" style={{ ...champ, width: 90 }}/></label>
      <IndiceDefi>Plus l’écart est petit devant la dispersion, plus il faut d’essais. Essayez des valeurs de n en exploration avec cet écart et cette dispersion, et lisez la part de TP qui détectent l’écart ; cherchez le plus petit n qui atteint 80 %.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : conclure sur une comparaison</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Deux méthodes, {defi.a.n[0]} essais chacune. {defi.a.moyennes.map((m, i) => <span key={i}><strong>{defi.g[i].nom}</strong> : moyenne {nb(m, 3)}{NB}mmol/L, écart-type {nb(defi.a.s[i], 3)}{NB}mmol/L{i === 0 ? ' ; ' : '. '}</span>)}Le test donne <strong>Fexp = {nb(defi.a.F, 2)}</strong>, avec ddl₁ = {defi.a.d1} et ddl₂ = {defi.a.d2} (risque de 5 %). Utilisez la table de Fisher ci-dessous.</div>
      <div role="radiogroup" aria-label="Conclusion" style={{ display: 'grid', gap: 6 }}>
        {OPT_VERDICT.map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${defi.rep === v ? BLEU : KIT.bord}`, background: defi.rep === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="verdict" checked={defi.rep === v} onChange={() => setDefi(d => ({ ...d, rep: v, verifie: false, corr: false }))} style={{ marginTop: 4 }}/>{t}</label>)}
      </div>
      <IndiceDefi>Regardez d’abord les deux écarts-types (l’un est-il bien plus grand que l’autre ?). Sinon, lisez Ftable à la colonne ddl₁ et à la ligne ddl₂, puis comparez-le à Fexp.</IndiceDefi>
      <div style={{ marginTop: 8 }}><TableFisher d1={defi.a.d1} d2={defi.a.d2}/></div>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'essais'
        ? <>Avec {defi.nmin - 1} essais, le test détecte l’écart dans {M.pcAff(M.puissance(defi.nmin - 1, defi.biais, defi.disp))} % des TP (moins de 80 %) ; avec {defi.nmin} essais, dans {nb(M.puissance(defi.nmin, defi.biais, defi.disp) * 100, 0)} %. La réponse est <strong>n = {defi.nmin}</strong>.</>
        : <>{defi.bonne === 'douteux' ? <>Rapport des écarts-types : {nb(defi.a.rapportS, 1)}. Une méthode est bien plus dispersée que l’autre : la condition de dispersions comparables n’est pas remplie, la comparaison par le test n’est pas fiable.</> : <>Ftable (ddl₁ = {defi.a.d1}, ddl₂ = {defi.a.d2}) = {nb(M.fTable(defi.a.d1, defi.a.d2), 2)} ; Fexp = {nb(defi.a.F, 2)}. {defi.bonne === 'ecart' ? 'Fexp est plus grand : écart significatif.' : 'Fexp est plus petit : aucun écart mis en évidence.'}</>}</>}
    </div>}
  </div>);

  // ---------- scène du guidé ----------
  const repAff = (res, n) => res ? <SceneRepetition res={res} n={n}/> : <div style={{ ...styleBoite, textAlign: 'center', color: KIT.txt2, fontSize: 14, padding: '34px 12px' }}>L’histogramme apparaît après les 1 000 TP.</div>;
  const boutonRep = (fn, lib = 'Refaire 1 000 fois le TP') => <button onClick={fn} style={styleBouton(true, BLEU)}><Pic n="refresh"/>{lib}</button>;
  const sceneGuide = () => {
    if (parc === 1) {
      const niv = idE === 'nuages' ? 1 : idE === 'sources' ? 2 : nivP1 < 6 ? 3 : 4;
      const seuilVisible = nivP1 >= 7;
      return (<div style={{ display: 'grid', gap: 10 }}>
        <SceneNuages groupes={M.JEU_ECART} moyennes={niv >= 2} bande={niv >= 2} fleches={niv >= 2}/>
        {niv >= 3 && idE !== 'k' && idE !== 'N' && idE !== 'ddl' && idE !== 'table' && nivP1 < 6 && <SceneBarres a={A_ECART}/>}
        {(idE === 'k' || idE === 'N' || idE === 'ddl') && <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><strong>Les données</strong><ul style={ULS}>{A_ECART.moyennes.map((m, i) => <li key={i}>{M.JEU_ECART[i].nom} : {A_ECART.n[i]} essais, moyenne {nb(m, 3)}{NB}mmol/L</li>)}</ul></div>}
        {idE === 'table' && <><SceneFisher d1={1} d2={8} F={A_ECART.F} montreF montreSeuil={false}/><BoutonTable/></>}
        {seuilVisible && <SceneFisher d1={1} d2={8} F={A_ECART.F} montreF montreSeuil/>}
        {idE === 'bilan1' && <Verdict a={A_ECART}/>}
      </div>);
    }
    if (idE === 'proche') return <div style={{ display: 'grid', gap: 10 }}><SceneNuages groupes={M.JEU_PROCHE} moyennes bande fleches/><SceneFisher d1={1} d2={8} F={A_PROCHE.F} montreF montreSeuil/></div>;
    if (idE === 'refaire0') return <div style={{ display: 'grid', gap: 10 }}>{repAff(rep0, 5)}{boutonRep(() => setRep0(rejouer(5, 0, 2, 2)))}</div>;
    if (idE === 'faux') return <div style={{ display: 'grid', gap: 10 }}>{repAff(rep0, 5)}{rep0 && <PictoCent part={rep0.part}/>}{boutonRep(() => setRep0(rejouer(5, 0, 2, 1000 + Math.floor(Math.random() * 1e6))))}</div>;
    if (idE === 'refaire2' || idE === 'detection') return <div style={{ display: 'grid', gap: 10 }}>{repAff(rep2, 5)}{rep2 && <PictoCent part={rep2.part} detecte/>}{idE === 'refaire2' && boutonRep(() => setRep2(rejouer(5, 2, 2, 12)))}</div>;
    if (idE === 'essais') return (<div style={{ display: 'grid', gap: 10 }}>
      <SvgPuissance/>
      <div style={styleBoite}><Curseur nom="n : essais par méthode" valeur={nP2} onChange={setNP2} min={3} max={40} pas={1} decimales={0} couleur={BLEU}/>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: ok80 ? '#15803d' : '#b45309' }}>Probabilité de détecter l’écart de 2 % : {nb(p80 * 100, 0)}{NB}%</div>
        <div style={{ height: 12, borderRadius: 6, background: '#e2e8f0', marginTop: 6, position: 'relative' }}><div style={{ width: `${Math.round(p80 * 100)}%`, height: '100%', borderRadius: 6, background: ok80 ? '#15803d' : '#ea580c' }}/><div style={{ position: 'absolute', left: '80%', top: -3, width: 2, height: 18, background: '#0f172a' }}/></div>
        <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Repère noir : 80 %</div></div></div>);
    if (idE === 'hypo') return <SceneNuages groupes={[{ nom: 'Manuelle', v: [5.02, 4.99, 5.01, 5.0, 4.98] }, { nom: 'Automatisée', v: [4.8, 5.25, 4.9, 5.2, 4.75] }]} moyennes bande/>;
    return <SvgPuissance/>;
  };

  // ---------- exploration ----------
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Mettez l’écart à 0 % et tirez plusieurs séries : Fexp dépasse-t-il parfois Ftable ? À quelle fréquence sur 1 000 TP ?</li>
        <li>Gardez un écart de 2 % : à partir de combien d’essais par méthode le test le détecte-t-il presque toujours ?</li>
        <li>Doublez la dispersion : que devient la part de TP qui détectent l’écart ?</li>
        <li>Avec 3 essais par méthode, un écart de 5 % est-il toujours détecté ? Pourquoi ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Fexp compare l’écart entre les méthodes à la dispersion dans les méthodes.</li>
        <li>ddl₁ = k − 1 ; ddl₂ = N − k ; Ftable se lit dans la table de Fisher (risque de 5 %).</li>
        <li>Fexp plus grand que Ftable : écart significatif. Sinon : aucun écart mis en évidence (pas une preuve d’équivalence).</li>
        <li>Plus il y a d’essais et moins il y a de dispersion, mieux un écart réel est détecté.</li>
      </ul>)}
    </Section>);
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Essais indépendants</strong> : chaque titrage est refait en entier (prise d’essai, titrage, lecture), pas recopié ni dérivé du précédent. Cinq lectures répétées sur le même échantillon ne sont pas cinq essais indépendants.</li>
      <li><strong>Résultats « en cloche »</strong> : dans une méthode, les résultats se répartissent à peu près en cloche (loi normale) autour de leur moyenne. Avec 5 essais, cette hypothèse ne se vérifie pas vraiment : on la suppose raisonnable pour des titrages soignés.</li>
      <li><strong>Dispersions comparables</strong> : les méthodes ont une dispersion du même ordre. Ici, règle simple : le plus grand écart-type ne dépasse pas trois fois le plus petit (règle de ce site, pas une norme).</li>
      <li><strong>Le risque de 5 %</strong> est un choix, pas une loi de la nature : environ 5 TP sur 100 concluent à tort à un écart quand les méthodes sont identiques.</li>
      <li><strong>Non significatif ne veut pas dire équivalent</strong> : avec peu d’essais ou une forte dispersion, le test ne voit pas un écart réel (risque de seconde espèce β ; la puissance 1 − β est la probabilité de détecter un écart réel). La puissance du test calculée ici suppose les trois hypothèses précédentes et des groupes de même taille.</li>
      <li><strong>Valeurs fictives</strong> : les jeux de données et la concentration de référence de 5,00{NB}mmol/L sont inventés. Le test ne dit pas laquelle des méthodes est juste : il faut comparer chaque moyenne à la valeur de référence.</li>
      <li><strong>Deux méthodes</strong> : l’analyse de variance de cette simulation compare deux méthodes ; pour trois méthodes ou plus, il faudrait des comparaisons deux à deux supplémentaires, non traitées ici.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);

  const lancerRep = () => setRepEx({ ...rejouer(n, biais, disp, graine * 31 + 5), n, biais, disp });
  const repAJour = repEx && repEx.n === n && repEx.biais === biais && repEx.disp === disp;
  const exploration = (
    <div className="cm-ex">
      <div className="cm-a">
        {aEx && <div style={{ display: 'grid', gap: 10 }}>
          <SceneNuages groupes={serieEx} moyennes bande fleches titre="Une série de titrages"/>
          <SceneBarres a={aEx}/>
          <SceneFisher d1={aEx.d1} d2={aEx.d2} F={aEx.F} montreF montreSeuil/>
          <Verdict a={aEx}/>
        </div>}
      </div>
      <div className="cm-c">
        <div style={styleBoite}>
          <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 8, lineHeight: 1.45 }}>On simule deux méthodes de titrage d’une solution à {nb(M.C0, 2)}{NB}mmol/L. Réglez l’écart réel et la dispersion, puis tirez des séries.</div>
          <Curseur nom="Écart réel entre les méthodes" valeur={biais} onChange={setBiais} min={0} max={6} pas={0.5} unite="%" decimales={1} couleur="#ea580c"/>
          <Curseur nom="Dispersion (écart-type) de chaque méthode" valeur={disp} onChange={setDisp} min={0.5} max={4} pas={0.5} unite="%" decimales={1} couleur={BLEU}/>
          <Curseur nom="n : essais par méthode" valeur={n} onChange={setN} min={3} max={40} pas={1} decimales={0} couleur="#15803d"/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            <button onClick={() => setGraine(g => g + 1)} style={styleBouton(true, BLEU)}><Pic n="drop"/>Tirer une série</button>
            <button onClick={lancerRep} style={styleBouton(true, '#334155')}><Pic n="refresh"/>Refaire 1 000 fois</button>
          </div>
          <div style={{ fontSize: 13.5, marginTop: 8, color: KIT.txt, lineHeight: 1.5 }}>Détection exacte de cet écart (calcul) : <strong>{M.pcAff(M.puissance(n, biais, disp))}{NB}%</strong>{biais === 0 ? ' (sans écart réel, c’est le risque de fausse alarme)' : ''}.</div>
        </div>
        {repEx && <div style={{ marginTop: 10 }}>{repAJour ? null : <div style={{ fontSize: 13, color: '#b45309', marginBottom: 4 }}>Réglages modifiés depuis ce tirage : relancez « Refaire 1 000 fois ».</div>}<SceneRepetition res={repEx} n={repEx.n}/></div>}
      </div>
    </div>);

  // ---------- Mes données ----------
  const maj = (k, v) => setSais(s => ({ ...s, [k]: v }));
  const attendus = aMes ? { k: aMes.k, n: aMes.n.every(x => x === aMes.n[0]) ? aMes.n[0] : null, N: aMes.N, d1: aMes.d1, d2: aMes.d2, ft: M.fTable(aMes.d1, aMes.d2) } : null;
  const eval1 = (cle, tol = 0.001) => { if (!attendus || sais[cle] === '' || attendus[cle] == null) return null; const x = nombreEntier(sais[cle]); return Number.isFinite(x) && Math.abs(x - attendus[cle]) <= Math.abs(attendus[cle]) * tol + (cle === 'ft' ? 0.006 : 0); };
  const compOk = aMes && sais.comp ? (sais.comp === 'sup') === (aMes.F > (attendus.ft)) && aMes.F !== attendus.ft : null;
  const conclOk = aMes && sais.concl ? (sais.concl === 'ecart') === aMes.signif : null;
  const marque = ok => ok == null ? null : <span style={{ fontWeight: 700, color: ok ? '#15803d' : '#dc2626', marginLeft: 6 }}>{ok ? '✓' : '✗ à revoir'}</span>;
  const caseNum = (cle, lib, aide) => (
    <label style={{ ...lbl, display: 'block' }}><span style={{ fontWeight: 700 }}>{lib}</span>
      <span style={{ display: 'flex', alignItems: 'center' }}><input inputMode="decimal" value={sais[cle]} onChange={ev => maj(cle, ev.target.value)} aria-label={lib} style={{ ...champ, width: 96 }}/>{marque(eval1(cle))}</span>
      {aide && <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2 }}>{aide}</span>}</label>);
  const mesDonnees = (
    <div className="cm-ex">
      <div className="cm-c" style={{ gridArea: 'auto' }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Collez vos résultats</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginBottom: 6 }}>Dans le classeur, copiez les deux colonnes <strong>Méthode</strong> et <strong>c (mmol/L)</strong> du bloc d’export (colonnes G et H de l’onglet de votre dosage), puis collez-les ici. La virgule ou le point décimal sont acceptés ; les lignes vides sont ignorées.</div>
          <textarea value={texte} onChange={ev => setTexte(ev.target.value)} rows={8} aria-label="Résultats collés depuis le classeur" placeholder={'Méthode\tc (mmol/L)\nManuel colorimétrique\t4,98\n…'} style={{ ...champ, width: '100%', boxSizing: 'border-box', fontFamily: 'ui-monospace, monospace', fontSize: 14, lineHeight: 1.4 }}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            <button onClick={() => setTexte(EXEMPLE)} style={styleBouton(false)}>Charger un exemple</button>
            {texte && <button onClick={() => { setTexte(''); setSais({ k: '', n: '', N: '', d1: '', d2: '', ft: '', comp: '', concl: '' }); }} style={styleBouton(false, '#b45309')}>Effacer</button>}
          </div>
          {texte && !diag.ok && <div role="alert" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, color: '#b45309', lineHeight: 1.5 }}>{diag.msg}</div>}
          {texte && diag.ok && lec.ignorees.length > 0 && <div style={{ marginTop: 6, fontSize: 13, color: KIT.txt2 }}>Lignes non lues (texte ou valeur incorrecte) : {lec.ignorees.slice(0, 8).join(', ')}.</div>}
        </div>
      </div>
      {aMes && <div className="cm-a" style={{ gridArea: 'auto' }}>
        <div style={{ display: 'grid', gap: 10 }}>
          <SceneNuages groupes={lec.groupes} moyennes bande fleches titre="Vos titrages"/>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}><strong>Résultat du test : Fexp = {nb(aMes.F, 2)}</strong><ul style={ULS}>{ligneValeurs(aMes).map((t, i) => <li key={i}><span style={{ color: COUL[i], fontWeight: 700 }}>{lec.groupes[i].nom}</span> : {t}</li>)}</ul></div>
          {Math.max(...lec.groupes.flatMap(g => g.v)) < 0.1 && <div style={{ padding: '8px 10px', borderRadius: 10, border: '1.5px solid #0369a1', background: '#f0f9ff', fontSize: 14, lineHeight: 1.5, color: KIT.txt }}><strong>Unités :</strong> vos valeurs sont très petites. Sont-elles en mol/L ? Les titrages de ce TP sont donnés en mmol/L (1 mol/L = 1 000 mmol/L). Fexp ne change pas, mais les unités affichées seraient fausses.</div>}
          {aMes.k === 2 && !M.dispersionsComparables(aMes) && <div role="alert" style={{ padding: '8px 10px', borderRadius: 10, border: '2px solid #f59e0b', background: '#fffbeb', fontSize: 14, lineHeight: 1.5, color: KIT.txt }}><strong>Attention :</strong> l’écart-type d’une méthode est plus de trois fois celui de l’autre. Le test suppose des dispersions comparables : cherchez d’abord la cause de cette différence avant de conclure.</div>}
        </div>
      </div>}
      {aMes && <div style={{ gridColumn: '1 / -1' }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>À vous : décrire, lire la table, conclure</div>
          <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            {caseNum('k', 'k : nombre de méthodes')}{caseNum('n', 'n : essais par méthode', 'Si les nombres diffèrent entre méthodes, laissez vide.')}{caseNum('N', 'N : résultats au total')}
            {caseNum('d1', 'ddl₁ = k − 1')}{caseNum('d2', 'ddl₂ = N − k')}{caseNum('ft', 'Ftable (table de Fisher, 5 %)', 'Colonne ddl₁, ligne ddl₂.')}
          </div>
          <div style={{ margin: '8px 0' }}><BoutonTable/></div>
          <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            <label style={{ ...lbl, display: 'block' }}><span style={{ fontWeight: 700 }}>Comparaison de Fexp = {nb(aMes.F, 2)} et Ftable</span>
              <select value={sais.comp} onChange={ev => maj('comp', ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}><option value="">Choisir…</option><option value="sup">Fexp &gt; Ftable</option><option value="inf">Fexp &lt; Ftable</option></select>{marque(compOk)}</label>
            <label style={{ ...lbl, display: 'block' }}><span style={{ fontWeight: 700 }}>Conclusion statistique</span>
              <select value={sais.concl} onChange={ev => maj('concl', ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}><option value="">Choisir…</option><option value="ecart">Les méthodes diffèrent significativement</option><option value="pasEcart">Aucun écart n’est mis en évidence</option></select>{marque(conclOk)}</label>
          </div>
          <label style={{ ...lbl, display: 'block', marginTop: 8 }}><span style={{ fontWeight: 700 }}>Conclusion chimique (vos mots) : le titrateur automatique est-il qualifié ? Pourquoi ?</span>
            <textarea value={commentaire} onChange={ev => setCommentaire(ev.target.value)} rows={3} style={{ ...champ, width: '100%', boxSizing: 'border-box' }}/></label>
        </div>
        <div style={{ marginTop: 10 }}>
          <Section titre="Page de conclusion à imprimer" ouvert={ouv.page} onBascule={() => setOuv(o => ({ ...o, page: !o.page }))}>
            <div className="cm-impr" ref={refPage} style={{ background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: 10, padding: 14, fontSize: 14, color: '#0f172a', lineHeight: 1.6 }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Comparaison de deux méthodes de titrage : analyse de variance</h3>
              <table style={{ borderCollapse: 'collapse', width: '100%', marginBottom: 8 }}>
                <thead><tr>{['Méthode', 'Essais', 'Moyenne (mmol/L)', 'Écart-type (mmol/L)'].map(h => <th key={h} style={{ border: '1px solid #94a3b8', padding: '3px 6px', textAlign: 'left', background: '#e2e8f0' }}>{h}</th>)}</tr></thead>
                <tbody>{lec.groupes.map((g, i) => <tr key={g.nom}><td style={{ border: '1px solid #94a3b8', padding: '3px 6px' }}>{g.nom}</td><td style={{ border: '1px solid #94a3b8', padding: '3px 6px' }}>{aMes.n[i]}</td><td style={{ border: '1px solid #94a3b8', padding: '3px 6px' }}>{M.nbs(aMes.moyennes[i])}</td><td style={{ border: '1px solid #94a3b8', padding: '3px 6px' }}>{M.nbs(aMes.s[i], 3)}</td></tr>)}</tbody>
              </table>
              <div>k = {sais.k || '…'} · n = {sais.n || '…'} · N = {sais.N || '…'} · ddl₁ = {sais.d1 || '…'} · ddl₂ = {sais.d2 || '…'}</div>
              <div>Fexp = <strong>{nb(aMes.F, 2)}</strong> · Ftable (risque de 5 %) = <strong>{sais.ft || '…'}</strong> · comparaison : <strong>{sais.comp === 'sup' ? 'Fexp > Ftable' : sais.comp === 'inf' ? 'Fexp < Ftable' : '…'}</strong></div>
              <div>Conclusion statistique : <strong>{sais.concl === 'ecart' ? 'les méthodes diffèrent significativement' : sais.concl === 'pasEcart' ? 'aucun écart n’est mis en évidence (ce n’est pas une preuve d’équivalence)' : '…'}</strong></div>
              <div style={{ marginTop: 6 }}>Conclusion chimique : {commentaire || '………………………………………………………………………………'}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <button onClick={copierCR} style={styleBouton(true, BLEU)}>📋 Copier pour mon compte rendu</button>
              <button onClick={() => window.print()} style={styleBouton(false, '#334155')}>Imprimer cette page</button>
            </div>
            {copie === 'ok' && <div role="status" style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: '#15803d' }}>✓ Copié. Ouvrez l’outil Texte de votre compte rendu et collez (Ctrl+V).</div>}
            {copie === 'texte' && <div style={{ marginTop: 6 }}><div role="status" style={{ fontSize: 14, color: '#b45309', fontWeight: 700, marginBottom: 4 }}>La copie automatique n’est pas possible ici : sélectionnez ce texte (Ctrl+A) puis copiez-le (Ctrl+C).</div><textarea readOnly value={texteCR()} onFocus={ev => ev.target.select()} rows={9} style={{ ...champ, width: '100%', boxSizing: 'border-box' }}/></div>}
          </Section>
        </div>
      </div>}
    </div>);

  const [vue, setVue] = useState('serie');
  const explorationComplete = (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
      {[['serie', 'Séries simulées'], ['donnees', 'Mes données']].map(([v, l]) => <button key={v} onClick={() => setVue(v)} aria-pressed={vue === v} style={stylePetitBouton(vue === v, '#334155')}>{l}</button>)}
    </div>
    {vue === 'serie' ? exploration : mesDonnees}
  </div>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cm-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cm-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .cm-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .cm-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .cm-ex { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } .cm-ex > .cm-a { grid-column: 1; grid-row: 1; } .cm-ex > .cm-c { grid-column: 2; grid-row: 1; align-self: start; } }
        @media print { body * { visibility: hidden !important; } .cm-impr, .cm-impr * { visibility: visible !important; } .cm-impr { position: absolute; left: 0; top: 0; width: 100%; border: none !important; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Comparer deux méthodes : analyse de variance et test de Fisher</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Deux méthodes de titrage donnent-elles le même résultat ? Chaque <strong>goutte</strong> est un titrage : on compare l’<strong>écart entre les méthodes</strong> à la <strong>dispersion</strong> dans chaque méthode.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Voir la différence'], [2, '2. Ce que le test ne voit pas']].map(([k, nm]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{nm}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`cm-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'essais' ? suiviE : suiviV}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && (defi.genre === 'verdict' ? <div style={{ display: 'grid', gap: 10 }}><SceneNuages groupes={defi.g}/></div> : <SvgPuissance/>)}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {explorationComplete}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
