import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./longModele";
import { Boites, GrapheLog, Predominance, Flacons, GrapheIP, SvgFacteurs, SvgActions, SvgChallenge, SvgDenombrement, SvgAntiox, SvgCorrelation, SvgExpertise } from "./LongScenes";
const puissance = M.puissance;

// ====================================================
// SIM 451 — « Longévité d’un produit formulé : conservateurs, challenge test et vieillissement » (BTS Métiers de la chimie, Formulation, chapitre « Durabilité »).
//  Référentiel, « Comment augmenter la longévité d’un produit formulé ? » (texte exact) : notions « Agressions biologiques » ; « Facteurs influençant la prolifération
//  des bactéries, des moisissures et des algues » ; « Dégradation par oxydation » ; « Méthodes de contrôle : vieillissement naturel et vieillissement artificiel » ;
//  « Défauts des produits formulés ». Capacités : « Expliquer le choix d’une méthode de protection selon le problème rencontré (bactéries, algues, moisissure). » ;
//  « Décrire le mode d’action des conservateurs antimicrobiens (bactériostatique, bactéricide, fongistatique, fongicide). » ; « Mettre en œuvre une méthode de contrôle
//  bactériologique d’un produit. » ; « Expliquer le mode d’action des agents antioxydants. » ; « Mettre en œuvre une méthode de contrôle du vieillissement. » ;
//  « Évaluer la corrélation entre les deux méthodes de contrôle. » ; « Mettre en œuvre une démarche d’expertise. » ; « Distinguer les problèmes relevant de la formule
//  de ceux relevant des conditions d’utilisation. »
//  Notions du manuel de formulation (Antzoulatos, Éduscol, chap. 14), sans texte ni figure recopiés. Complète la protection des supports (450).
//  Notations : N (nombre de germes, UFC/g), log₁₀ N, aw (activité de l’eau), pKa, IP (indice de peroxyde, meq O₂/kg), AF (facteur d’accélération).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 451, CLE = 'long-guide-v1';
declarerDefis(SIM_ID, [['chal', 'Interpréter un challenge test'], ['af', 'Comparer deux enceintes de vieillissement']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1', COL_B = '#c2410c', COL_F = '#15803d';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const series = (o, tFin = 28) => { const pts = Array.from({ length: 57 }, (_, i) => { const j = Math.min(tFin, i / 2); return { j, ...M.logN(o, j) }; }); return [{ pts: pts.map(p => ({ j: p.j, L: p.B })), c: COL_B, nom: tFin >= 27 ? 'bactéries' : '' }, { pts: pts.map(p => ({ j: p.j, L: p.F })), c: COL_F, nom: tFin >= 27 ? 'champignons' : '' }]; };
const CHAL_PARC = { produit: 'creme', pH: 5.5, aw: 0.98, cons: 'melange' };

// démo : challenge test qui se déroule
function DemoChallenge({ o, etroit, graphe = true }) {
  const [t, setT] = useState(reduitMvt() ? 28 : 0), [cycle, setCycle] = useState(0);
  useEffect(() => {
    if (reduitMvt()) return undefined;
    let raf = 0, der = performance.now(), cur = 0;
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; cur = Math.min(28, cur + dt * 4); setT(cur); if (cur < 28) raf = requestAnimationFrame(pas); };
    const id = setTimeout(() => { raf = requestAnimationFrame(pas); }, 500);
    return () => { clearTimeout(id); cancelAnimationFrame(raf); };
  }, [cycle]);
  const L = M.JOURS.map(j => M.logN(o, j));
  return (<div style={{ display: 'grid', gap: 8 }}>
    <Boites L={L} tCur={t} etroit={etroit}/>
    {graphe && <GrapheLog series={series(o, t)} tCur={t} etroit={etroit}/>}
    <div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" onClick={() => { setT(reduitMvt() ? 28 : 0); setCycle(c => c + 1); }} style={stylePetitBouton(true, BLEU)}>↻ Refaire le challenge test</button></div>
  </div>);
}
function SvgSources() {
  const src = [['matières premières', 40, 40], ['eau de fabrication', 40, 110], ['matériel, personnel', 40, 180], ['consommateur (doigts)', 380, 110]];
  return (<svg viewBox="0 0 420 220" style={{ width: '100%', height: 'auto', display: 'block', margin: '0 auto', maxWidth: 440, background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }} role="img" aria-label="Sources de contamination d’un pot de crème : matières premières, eau, matériel et personnel pendant la fabrication ; consommateur qui prélève la crème avec les doigts pendant l’utilisation">
    <rect x="160" y="80" width="100" height="80" rx="12" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.6"/><rect x="154" y="64" width="112" height="20" rx="6" fill="#f472b6"/>
    <text x="210" y="128" textAnchor="middle" fontSize="14" fontWeight="700" fill="#9d174d">crème</text>
    {src.map(([t, x, y]) => <g key={t}><text x={x === 380 ? 400 : 20} y={y} textAnchor={x === 380 ? 'end' : 'start'} fontSize="13" fontWeight="700" fill="#334155" style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3 }}>{t}</text>
      <line x1={x === 380 ? 330 : 90} y1={y + 6} x2={x === 380 ? 270 : 152} y2={110 + (y - 110) * 0.25} stroke="#c2410c" strokeWidth="2" strokeDasharray="4 3"/></g>)}
    <text x="20" y="208" fontSize="12" fontWeight="600" fill="#64748b">fabrication</text><text x="400" y="208" textAnchor="end" fontSize="12" fontWeight="600" fill="#64748b">utilisation</text>
  </svg>);
}

export function SimulationLongeviteBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviA, noterA] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'contamination', titre: 'D’où viennent les microbes ?',
      texte: <>Un produit formulé peut être contaminé pendant sa fabrication (matières premières, eau, matériel, personnel) et pendant son utilisation. Les bonnes pratiques de fabrication et un conditionnement adapté limitent la contamination en usine. Les micro-organismes changent ensuite l’odeur, la couleur, le pH ou l’aspect du produit.</>,
      tache: { type: 'qcm', q: 'Contre quoi un conservateur antimicrobien protège-t-il surtout ?', ordreFixe: true, bonne: 1,
        options: ['Contre l’oxydation des huiles de la formule', 'Contre les germes apportés par le consommateur à l’usage', 'Contre une fabrication faite sans les bonnes pratiques d’hygiène', 'Contre la chaleur pendant le transport du produit'],
        expl: 'Le produit sort de l’usine propre si les bonnes pratiques sont respectées ; c’est à chaque ouverture, quand le consommateur y met les doigts, qu’il est contaminé. Le conservateur doit alors empêcher ces germes de se multiplier, ou les tuer. Il ne remplace pas une fabrication propre et ne protège pas de l’oxydation.',
        indice: 'Le pot est ouvert et refermé des dizaines de fois : que s’y introduit-il à chaque fois ?' } },
    { id: 'microbes', titre: 'Bactéries, levures, moisissures, algues',
      texte: <>Les contaminants sont des <strong>bactéries</strong> (cellules sans noyau, par exemple Pseudomonas, Staphylococcus), des <strong>champignons microscopiques</strong> (levures comme Candida albicans, moisissures comme Aspergillus) et, dans les peintures et enduits de façade, des <strong>algues</strong>. Sur une boîte de Petri, les bactéries forment de petites colonies lisses ; les moisissures, des colonies duveteuses qui s’étendent. Après quelques semaines, une crème présente en surface des taches noires et duveteuses.</>,
      tache: { type: 'qcm', q: 'Quel micro-organisme est probablement en cause ?', ordreFixe: true, bonne: 3,
        options: ['Une bactérie, comme Pseudomonas aeruginosa', 'Une algue microscopique verte', 'Un virus apporté par la peau', 'Une moisissure, comme Aspergillus'],
        expl: 'Un aspect duveteux et coloré (ici noir) est typique d’une moisissure : un champignon pluricellulaire qui forme des filaments. Les colonies de bactéries sont lisses ; les algues ont besoin de lumière et apparaissent plutôt sur les façades ; les virus ne se multiplient pas dans un produit.',
        indice: 'Duveteux, avec des filaments : bactérie ou champignon ?' } },
    { id: 'facteurs', titre: 'Ce qui fait proliférer les microbes',
      texte: <>Les micro-organismes se multiplient d’autant plus que le produit contient de l’<strong>eau disponible</strong>, des nutriments (sucres, protéines, graisses, épaississants cellulosiques) et que la température est entre 20 et 45{NB}°C. La plupart des bactéries sont freinées sous pH{NB}≈{NB}4,5 ; les champignons, beaucoup moins sensibles au pH. L’<strong>activité de l’eau</strong> aw mesure l’eau disponible : 1 pour l’eau pure, moins quand beaucoup de sucre, de sel ou de glycérol est dissous. Une confiture se conserve longtemps après ouverture, alors qu’elle contient beaucoup d’eau.</>,
      tache: { type: 'qcm', q: 'Pourquoi la confiture se conserve-t-elle bien ?', ordreFixe: true, bonne: 0,
        options: ['Le sucre dissous rend l’eau peu disponible', 'Le sucre est un bactéricide très puissant', 'La confiture est conservée au réfrigérateur', 'Le sucre rend la confiture très basique'],
        expl: 'Le sucre dissous retient l’eau : l’activité de l’eau aw devient faible, les bactéries ne peuvent plus se multiplier (les moisissures résistent un peu mieux, d’où parfois un peu de moisi en surface). Même principe pour les salaisons. Le sucre ne tue pas les germes : il les prive d’eau.',
        indice: 'Que fait le sucre dissous à l’eau disponible pour les microbes ?' } },
    { id: 'types', titre: 'Bactériostatique ou bactéricide ?',
      retenirTitre: 'Ce qui fait proliférer les microbes', retenir: <><SvgFacteurs/><ul style={ULS}><li>Eau disponible (aw), nutriments, 20 à 45 °C : danger.</li><li>pH bas : bactéries freinées, champignons peu sensibles.</li></ul></>,
      texte: <>On classe les conservateurs selon leur action : <strong>bactériostatique</strong> (empêche les bactéries de se multiplier), <strong>bactéricide</strong> (les tue), <strong>fongistatique</strong> et <strong>fongicide</strong> (de même pour les champignons). Ils agissent en altérant les enzymes de la cellule, en dénaturant ses protéines ou en abîmant ses acides nucléiques. Dans une crème, on suit le nombre N de bactéries par gramme (en UFC/g, unités formant colonie) : avec le conservateur X, N reste à peu près égal à 10⁶ pendant 28 jours ; avec le conservateur Y, il descend sous 10 en une semaine.</>,
      tache: { type: 'qcm', q: 'Comment qualifier X et Y vis-à-vis des bactéries ?', ordreFixe: true, bonne: 2,
        options: ['X et Y sont bactéricides tous les deux', 'X bactéricide, Y bactériostatique', 'X bactériostatique, Y bactéricide', 'X fongistatique, Y fongicide'],
        expl: 'X empêche les bactéries de se multiplier sans en diminuer le nombre : il est bactériostatique. Y les tue : bactéricide. Les termes fongi- concernent les champignons, pas les bactéries.',
        indice: 'Le nombre de bactéries reste constant avec X, et diminue avec Y : lequel les tue ?' } },
    { id: 'spectre', titre: 'Choisir selon le problème',
      retenirTitre: 'Statique ou -cide', retenir: <><SvgActions/><ul style={ULS}><li>…statique : empêche la multiplication.</li><li>…cide : tue (bactéricide, fongicide).</li></ul></>,
      texte: <>Aucun conservateur n’agit sur tout : chacun a un <strong>spectre d’activité</strong> et des conditions d’emploi (pH, solubilité dans l’eau, réglementation : produits et doses autorisés). On associe souvent un bactéricide et un fongicide. Une peinture à l’eau (pH{NB}8,5, épaississant cellulosique) conservée au phénoxyéthanol, efficace sur les bactéries, se couvre de moisissures en pot.</>,
      tache: { type: 'qcm', q: 'Que proposer ?', ordreFixe: true, bonne: 1,
        options: ['Doubler la dose de phénoxyéthanol dans toute la peinture', 'Un conservateur aussi fongicide (isothiazolinones)', 'Baisser le pH de la peinture sous 4,5', 'Ajouter un antioxydant comme la vitamine E'],
        expl: 'Le problème vient des champignons, que le phénoxyéthanol arrête mal. Les dérivés de l’isothiazolinone sont bactéricides, fongicides et même algicides : ce sont les conservateurs de choix des peintures en phase aqueuse. Abaisser le pH d’une peinture n’est pas possible (et freinerait surtout les bactéries) ; l’antioxydant ne protège pas des microbes.',
        indice: 'Le défaut est une moisissure : quel type d’action faut-il ajouter ?' } },
    { id: 'acide', titre: 'Les acides organiques : une question de pH',
      texte: <>Les acides organiques (acide sorbique, acide benzoïque…) sont très utilisés en cosmétique et en alimentaire. Seule leur forme non dissociée AH, qui traverse la membrane des micro-organismes, est active. Une crème est formulée à pH{NB}6,5 avec de l’acide sorbique (couple acide sorbique / ion sorbate, pKa{NB}=4,76). Ci-contre, le diagramme de prédominance.</>,
      tache: { type: 'qcm', q: 'L’acide sorbique sera-t-il efficace dans cette crème ?', ordreFixe: true, bonne: 3,
        options: ['Oui : un acide est toujours actif contre les microbes', 'Oui : à pH 6,5, la forme AH prédomine nettement', 'Non : l’acide sorbique est inactif sur les champignons', 'Peu : à pH 6,5, il est presque tout sous forme A⁻'],
        expl: 'À pH 6,5, soit pH > pKa + 1, la forme basique (ion sorbate) prédomine très largement : il reste environ 2 % de forme AH active. Le conservateur est presque sans effet. Il faut un pH de formule inférieur ou proche du pKa (vers 4,5 à 5), ou un autre conservateur.',
        indice: 'Placez pH 6,5 sur le diagramme : quelle forme prédomine ?' } },
    { id: 'challenge', titre: 'Le challenge test',
      retenirTitre: 'Acides organiques : seule la forme AH agit', retenir: <><Predominance pKa={4.76} pH={null} carte/><ul style={ULS}><li>Le pH du produit doit être proche du pKa, ou en dessous.</li><li>Au-dessus, l’ion A⁻ prédomine : peu d’effet.</li></ul></>,
      texte: <>Pour contrôler l’efficacité du conservateur, on fait un <strong>challenge test</strong> : on contamine volontairement le produit fini avec environ 10⁶ germes par gramme (bactéries, levure, moisissure), on l’incube (37{NB}°C pour les bactéries, 28{NB}°C pour les champignons) et on dénombre les germes à 2, 7, 14 et 28{NB}jours. Critères simplifiés : bactéries divisées par 10² (−2{NB}log) à J2 et par 10³ (−3{NB}log) à J7 ; champignons divisés par 10² à J14 ; aucune remontée ensuite. Voici les résultats d’une crème à pH{NB}5,5 conservée par du phénoxyéthanol et de l’acide sorbique.</>,
      tache: { type: 'qcm', q: 'Quelle conclusion tirer ?', ordreFixe: true, bonne: 0,
        options: ['Bactéries : conforme ; champignons : non conforme', 'Conforme sur les deux : la crème est bien conservée', 'Bactéries : non conforme ; champignons : conforme', 'Impossible de conclure avant J28'],
        expl: 'Les bactéries chutent sous la limite de détection dès J7 : critère respecté. Les champignons restent vers 10⁶ : la réduction de 2 log à J14 n’est pas atteinte. À pH 5,5, l’acide sorbique est encore peu actif : on peut abaisser le pH vers 4,5 ou ajouter un fongicide.',
        indice: 'Comparez les colonies de bactéries (petits points) et de champignons (duveteux) à J7 et à J14.' } },
    { id: 'denombrement', titre: 'Dénombrer les germes',
      retenirTitre: 'Le challenge test', retenir: <><SvgChallenge/><ul style={ULS}><li>On inocule ≈ 10⁶ germes/g et on dénombre à J2, J7, J14, J28.</li><li>Le conservateur doit faire chuter N, sans remontée.</li></ul></>,
      texte: <>Pour dénombrer, on dilue 1{NB}g de produit dans 9{NB}mL de diluant (dilution 10⁻¹), puis de 10 en 10. On étale 0,1{NB}mL de plusieurs dilutions sur des boîtes de gélose ; après incubation, chaque colonie provient d’un germe. Pour que le comptage soit fiable, on retient une boîte qui porte <strong>entre 30 et 300 colonies</strong> : en dessous, trop peu de colonies pour être précis ; au-dessus, elles se touchent et on ne sait plus les compter. Puis on remonte au nombre N de germes par gramme de produit :
        <Formule><mi>N</mi><mo>=</mo><mfrac><mi>n</mi><mrow><mi>V</mi><mo>×</mo><mi>f</mi></mrow></mfrac></Formule>
        avec n le nombre de colonies, V le volume étalé et f le facteur de dilution de la boîte (N est en UFC par gramme). Résultats après incubation : dilution 10⁻² : un tapis de colonies qui se touchent ; dilution 10⁻³ : 47 colonies ; dilution 10⁻⁴ : 4 colonies.</>,
      tache: { type: 'qcm', q: 'Quelle boîte faut-il retenir pour dénombrer ?', ordreFixe: true, bonne: 1,
        options: ['La boîte 10⁻², car elle porte le plus de colonies, donc le plus de précision', 'La boîte 10⁻³ : 47 colonies, entre 30 et 300', 'La boîte 10⁻⁴, car c’est la plus diluée des trois', 'Les trois, en faisant la moyenne des trois résultats'],
        expl: 'Seule la boîte 10⁻³ a un nombre de colonies dans la zone fiable, entre 30 et 300. La boîte 10⁻² est incomptable, la boîte 10⁻⁴ en porte trop peu pour être précise. On rapporte ensuite le nombre de colonies au volume étalé et à la dilution pour obtenir N par gramme de produit.',
        indice: 'Quelle boîte porte entre 30 et 300 colonies ?' } },
    { id: 'rancissement', titre: 'L’autre ennemi : l’oxydation',
      texte: <>Une huile ou un beurre végétal <strong>rancit</strong> : ses chaînes insaturées s’oxydent avec le dioxygène de l’air. Il se forme d’abord des hydroperoxydes (mesurés par l’<strong>indice de peroxyde</strong> IP, en meq O₂/kg), qui se décomposent en molécules odorantes (aldéhydes, cétones) : c’est l’odeur de rance. La chaleur, la lumière et les traces de métaux (fer, cuivre) accélèrent la réaction ; elle se fait aussi à l’abri de la lumière (auto-oxydation). Une huile de soin, riche en acides gras insaturés, est vendue dans un flacon transparent posé en vitrine.</>,
      tache: { type: 'qcm', q: 'Quel changement de conditionnement limiterait son rancissement ?', ordreFixe: true, bonne: 2,
        options: ['Un flacon plus grand, pour diluer l’oxydation', 'Un flacon transparent mais rangé au réfrigérateur', 'Un flacon opaque, bien rempli et bien fermé', 'Aucun : le conditionnement ne joue aucun rôle'],
        expl: 'Un flacon opaque supprime la photo-oxydation ; bien rempli et bien fermé, il limite le dioxygène disponible. Le réfrigérateur ralentirait aussi, mais le flacon resterait exposé à la lumière en vitrine. Le conditionnement est un vrai moyen de protection.',
        indice: 'Quels facteurs accélèrent l’oxydation ? Lequel le conditionnement peut-il supprimer ?' } },
    { id: 'antiox', titre: 'Les antioxydants',
      texte: <>On ajoute un <strong>antioxydant</strong> : les dérivés phénoliques (BHT, vitamine E ou α-tocophérol) cèdent un atome d’hydrogène aux radicaux de la réaction en chaîne et forment un radical stable, peu réactif ; la vitamine C régénère la vitamine E. Les <strong>chélatants</strong> (EDTA, acide citrique) piègent les ions métalliques qui catalysent l’oxydation. Un antioxydant agit avant l’oxydation : il n’efface pas ses produits. Une crème riche en huile contient des traces d’ions cuivre(II) apportées par une matière première.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle de l’EDTA ajouté à cette crème ?', ordreFixe: true, bonne: 0,
        options: ['Complexer les ions cuivre(II) catalyseurs', 'Céder un atome H aux radicaux, comme la vitamine E', 'Tuer les bactéries apportées par le consommateur', 'Détruire les hydroperoxydes déjà formés'],
        expl: 'L’EDTA forme avec les ions métalliques des complexes stables : ils ne peuvent plus catalyser la formation des radicaux. C’est un chélatant, complémentaire des capteurs de radicaux comme la vitamine E. Il n’agit ni sur les microbes ni sur les produits d’oxydation déjà formés.',
        indice: 'L’EDTA est un ligand qui « pince » les ions métalliques.' } },
    { id: 'vieillissement', titre: 'Vieillissement naturel ou accéléré',
      retenirTitre: 'Antioxydants et chélatants', retenir: <><SvgAntiox/><ul style={ULS}><li>Antioxydant : arrête la chaîne radicalaire.</li><li>Chélatant : piège les ions métalliques catalyseurs.</li></ul></>,
      texte: <>Pour contrôler le vieillissement, on peut garder le produit dans ses conditions réelles (<strong>vieillissement naturel</strong>) : c’est fiable, mais il faut attendre la durée de vie annoncée, souvent deux ou trois ans. On l’accélère donc en enceinte (<strong>vieillissement artificiel</strong>) : étuve à 40 ou 45{NB}°C, cycles chaud-froid, lampe UV. Une équipe propose de passer l’étuve à 70{NB}°C pour aller plus vite ; mais à 70{NB}°C l’émulsion se sépare en quelques jours, ce qui n’arrive jamais à 25{NB}°C.</>,
      tache: { type: 'qcm', q: 'Pourquoi refuser l’étuve à 70 °C ?', ordreFixe: true, bonne: 3,
        options: ['Parce qu’une étuve à 70 °C consomme trop d’énergie', 'Parce que les microbes meurent tous au-dessus de 60 °C', 'Parce que plus chaud, c’est toujours mieux corrélé', 'Parce que ce défaut n’existe pas en conditions réelles'],
        expl: 'Trop chaud, le test provoque des phénomènes qui n’existent pas en usage normal (fusion des cires, rupture de l’émulsion) : il ne prédit plus le vieillissement réel. On choisit des conditions accélérées assez proches de la réalité pour que les mêmes défauts apparaissent, plus vite.',
        indice: 'Le test doit-il créer de nouveaux défauts, ou faire apparaître plus vite ceux de la vie réelle ?' } },
    { id: 'correlation', titre: 'Corréler les deux méthodes',
      texte: <>Pour une huile de soin, l’indice de peroxyde atteint la limite de 10{NB}meq/kg en t(nat) = {M.PARC_AF.tNat}{NB}semaines sur l’étagère à 25{NB}°C, et en t(acc) = {M.PARC_AF.tAcc}{NB}semaines à l’étuve à 45{NB}°C. Le <strong>facteur d’accélération</strong> AF compare les deux durées pour un même état :
        <Formule><mi>AF</mi><mo>=</mo><mfrac><mrow><mi>t</mi><mo>(</mo><mtext>nat</mtext><mo>)</mo></mrow><mrow><mi>t</mi><mo>(</mo><mtext>acc</mtext><mo>)</mo></mrow></mfrac></Formule></>,
      tache: { type: 'qcm', q: 'Que traduit un facteur d’accélération AF supérieur à 1 ?', ordreFixe: true, bonne: 1,
        options: ['L’étuve fait vieillir le produit moins vite que l’étagère', 'L’étuve fait vieillir le produit plus vite que l’étagère', 'L’étuve et l’étagère le font vieillir à la même vitesse', 'Le test n’est pas corrélé au vieillissement réel'],
        expl: 'L’état limite est atteint en moins de temps à l’étuve qu’à l’étagère : t(acc) est plus petite que t(nat), donc AF est supérieur à 1. Plus AF est grand, plus l’essai accélère le vieillissement. On ne peut s’en servir que si la corrélation a été vérifiée sur plusieurs formules : les deux méthodes doivent les classer dans le même ordre.',
        indice: 'Quelle durée est la plus courte, t(nat) ou t(acc) ? Que donne alors le rapport t(nat) / t(acc) ?' } },
    { id: 'expertise', titre: 'Une réclamation : la formule ou l’usage ?',
      retenirTitre: 'Vieillissement naturel et accéléré', retenir: <><SvgCorrelation/><ul style={ULS}><li>Accéléré : plus chaud, mais mêmes défauts que dans la réalité.</li><li>Corrélation : mêmes défauts, même classement des formules.</li></ul></>,
      texte: <>Un client se plaint : son shampooing sent mauvais et a changé de couleur deux mois après ouverture. Au laboratoire, on analyse l’échantillon du même lot conservé au laboratoire (lot témoin) : il est sain, et son challenge test de mise sur le marché était conforme. Le client explique qu’il rajoute de l’eau dans le flacon pour finir le produit, et qu’il le laisse ouvert dans la douche.</>,
      tache: { type: 'qcm', q: 'Que conclure de cette expertise ?', ordreFixe: true, bonne: 2,
        options: ['La formule est en cause : il faut doubler le conservateur', 'La fabrication du lot est en cause : il faut le rappeler', 'Le défaut vient de l’utilisation (eau ajoutée)', 'On ne peut rien conclure sans un nouveau challenge test'],
        expl: 'Le lot témoin est sain et la formule a passé le challenge test : le défaut ne vient ni de la formule ni de la fabrication. L’eau ajoutée dilue le conservateur et apporte des germes ; le flacon ouvert dans une pièce chaude et humide favorise leur prolifération. On peut répondre au client et, au besoin, améliorer l’étiquetage (« ne pas diluer ») ou le conditionnement.',
        indice: 'Le lot témoin a-t-il le défaut ? Qu’est-ce qui diffère chez le client ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Une démarche d’expertise', retenir: <><SvgExpertise/><ul style={ULS}><li>Lot témoin malade : formule ou fabrication.</li><li>Lot témoin sain : conditions d’utilisation.</li></ul></>,
      texte: <>Vous savez relier la prolifération des microbes à leurs facteurs (eau disponible, pH, température, nutriments), choisir un conservateur selon le germe et le pH, qualifier son action (bactériostatique, bactéricide, fongistatique, fongicide), interpréter un challenge test et un dénombrement, expliquer le rôle des antioxydants et des chélatants, comparer vieillissement naturel et accéléré, et mener une expertise. En exploration, lancez un challenge test en changeant le produit, le pH et le conservateur, puis faites vieillir une huile à l’étagère et à l’étuve.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [onglet, setOnglet] = useState('chal');
  const [R, setR] = useState({ produit: 'creme', pH: 5.5, aw: 0.98, cons: 'aucun' });
  const [t, setT] = useState(0), [joue, setJoue] = useState(false), [touche, setTouche] = useState(false);
  const [V, setV] = useState({ antiox: 'aucun', chelatant: false, transparent: true });
  const [sem, setSem] = useState(60), [jouV, setJouV] = useState(false);
  const tRef = useRef(0), sRef = useRef(0);
  useEffect(() => { tRef.current = t; }, [t]);
  useEffect(() => { sRef.current = sem; }, [sem]);
  useEffect(() => {
    if (!joue) return undefined;
    let raf = 0, der = performance.now(), cur = tRef.current;
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; cur = Math.min(28, cur + dt * 3.5); setT(cur); if (cur >= 28) setJoue(false); else raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [joue]);
  useEffect(() => {
    if (!jouV) return undefined;
    let raf = 0, der = performance.now(), cur = sRef.current;
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; cur = Math.min(60, cur + dt * 7); setSem(cur); if (cur >= 60) setJouV(false); else raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [jouV]);
  const regler = o => { setTouche(true); setR(v => ({ ...v, ...o })); };
  const choisirProduit = p => { setTouche(true); setR(v => ({ ...v, produit: p, pH: M.PRODUITS[p].pH, aw: M.PRODUITS[p].aw })); };
  const lancer = () => { setTouche(true); if (reduitMvt()) { setT(28); return; } setT(0); setJoue(true); };
  const lancerV = () => { setTouche(true); if (reduitMvt()) { setSem(60); return; } setSem(0); setJouV(true); };
  const Lx = M.JOURS.map(j => M.logN(R, j)), ch = M.challenge(R), vit = M.vitesses(R), C = M.CONSERVATEURS[R.cons];
  const oNat = { ...V, T: 25, lumiere: V.transparent }, oAcc = { ...V, T: 45, lumiere: false };
  const tNat = M.tLimite(oNat), tAcc = M.tLimite(oAcc);
  const selectChamp = (titre, valeur, opts, onCh) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={valeur} onChange={ev => onCh(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const etat = (okv, txt) => <div style={{ fontSize: 14, color: okv ? '#15803d' : '#b91c1c', fontWeight: 700 }}>{okv ? '✓' : '✗'} {txt}</div>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('chal'), [defi, setDefi] = useState(null);
  const ORDRE_V = ['conforme', 'bacteries', 'champignons', 'deux'];
  const nouveauDefi = ty => { const r = M.hasard(); if (ty === 'chal') { const o = M.tirageChallenge(r); setDefi({ genre: 'chal', o, choix: null, verifie: false }); } else { const pick = t => t[Math.floor(r() * t.length) % t.length]; const tNat = pick([36, 48, 60]), tA = pick([3, 4, 5, 6]), tB = pick([6, 8, 9, 12].filter(v => v >= tA + 2)); const inv = r() < 0.5; const A = inv ? tB : tA, B = inv ? tA : tB; setDefi({ genre: 'af', d: { tNat, A, B, bonne: A < B ? 'A' : 'B' }, choix: null, verifie: false }); } };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    if (defi.genre === 'chal') {
      const bonne = M.verdictChallenge(defi.o), ok = defi.choix === bonne;
      const msg = defi.choix == null ? 'Choisissez une conclusion.' : ok ? '✓ Bonne lecture du challenge test.' : 'Regardez, pour chaque germe, la réduction à J2 et J7 (bactéries) et à J14 (champignons), par rapport à 10⁶ au départ.';
      setDefi(x => ({ ...x, verifie: true, ok, msg })); if (defi.choix != null) noterC(ok); return;
    }
    const d = defi.d, ok = defi.choix === d.bonne;
    const msg = defi.choix == null ? 'Choisissez une enceinte.' : ok ? `✓ Juste : l’enceinte ${d.bonne} accélère le plus.` : 'AF = t(nat) / t(acc) : l’enceinte qui accélère le plus est celle où le vernis atteint le même état le plus vite, donc avec la plus courte durée.';
    setDefi(x => ({ ...x, verifie: true, ok, msg })); if (defi.choix != null) noterA(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['chal', 'Challenge test'], ['af', 'Facteur d’accélération']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'chal' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : conclure un challenge test</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Produit : {M.PRODUITS[defi.o.produit].nom}, pH{NB}{nb(defi.o.pH, 1)}, conservé par : {M.CONSERVATEURS[defi.o.cons].nom}. Départ : 10⁶ germes par gramme. Critères : bactéries −2{NB}log à J2 et −3{NB}log à J7 ; champignons −2{NB}log à J14 ; pas de remontée.</div>
      <div role="radiogroup" style={{ display: 'grid', gap: 6 }}>{ORDRE_V.map(k => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => setDefi(x => ({ ...x, choix: k, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === k, BLEU), textAlign: 'left', minHeight: 44, whiteSpace: 'normal' }}>{M.VERDICTS[k]}</button>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Lisez les puissances de 10 sous les boîtes : partir de 10⁶ et arriver à 10⁴ ou moins à J2, c’est une réduction de 2 log ou plus.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quelle enceinte accélère le plus ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un vernis jaunit au même point en <strong>{defi.d.tNat}{NB}semaines</strong> à l’extérieur. On le soumet à deux enceintes de vieillissement : il atteint le même état en <strong>{defi.d.A}{NB}semaines</strong> dans l’enceinte A et en <strong>{defi.d.B}{NB}semaines</strong> dans l’enceinte B. Laquelle a le plus grand facteur d’accélération ?</div>
      <div role="radiogroup" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{['A', 'B'].map(k => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => setDefi(x => ({ ...x, choix: k, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === k, BLEU), minHeight: 44, minWidth: 110 }}>Enceinte {k}</button>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>AF = <Frac haut="t(nat)" bas="t(acc)"/> : pour la même t(nat), plus t(acc) est courte, plus AF est grand.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.choix != null} key={defi.msg}>
      {defi.genre === 'chal' ? (() => { const c = M.challenge(defi.o); return <>Bactéries : {puissance(c.L[1].B)} à J2 et {puissance(c.L[2].B)} à J7 ({c.bOk ? 'critère respecté' : 'critère non respecté'}) ; champignons : {puissance(c.L[3].F)} à J14 ({c.fOk ? 'critère respecté' : 'critère non respecté'}). Conclusion : <strong>{M.VERDICTS[M.verdictChallenge(defi.o)]}</strong>.</>; })()
        : <>Le vernis atteint le même état plus vite dans l’enceinte {defi.d.bonne} : sa durée t(acc) est la plus courte, donc AF = <Frac haut="t(nat)" bas="t(acc)"/> y est le plus grand. C’est l’enceinte <strong>{defi.d.bonne}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'chal'
    ? <div style={{ display: 'grid', gap: 8 }}><Boites L={M.JOURS.map(j => M.logN(defi.o, j))} etroit={etroit}/><GrapheLog series={series(defi.o).map(s => ({ ...s, nom: '' }))} etroit={etroit}/></div>
    : <div style={styleBoite}><table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 15, color: KIT.txt }}>
        <caption style={{ textAlign: 'left', fontWeight: 700, paddingBottom: 6 }}>Durée pour atteindre le même état</caption>
        <tbody>{[['À l’extérieur, t(nat)', defi.d.tNat], ['Enceinte A, t(acc)', defi.d.A], ['Enceinte B, t(acc)', defi.d.B]].map(([n, v]) => <tr key={n}><th scope="row" style={{ textAlign: 'left', padding: '8px', borderBottom: `1px solid ${KIT.bord}` }}>{n}</th><td style={{ padding: '8px', borderBottom: `1px solid ${KIT.bord}` }}>{v}{NB}semaines</td></tr>)}</tbody>
      </table></div>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Microbes (modèle illustratif)</strong> : log₁₀ N varie à vitesse constante = croissance − destruction, entre 10 UFC/g (limite de détection) et 10⁸ UFC/g. Les vitesses sont <strong>choisies</strong> pour reproduire les tendances du manuel : bactéries freinées sous pH ≈ 4,5, champignons peu sensibles au pH, croissance réduite quand l’activité de l’eau baisse, spectre de chaque conservateur (phénoxyéthanol faible sur les champignons, isothiazolinones bactéricides et fongicides). Dans la réalité, les courbes ne sont pas des droites et chaque souche réagit différemment.</li>
      <li><strong>Acides organiques</strong> : seule la forme non dissociée AH agit ; sa fraction est 1 / (1 + 10<sup>pH − pKa</sup>) (pKa : acide sorbique 4,76 ; acide benzoïque 4,20, valeurs usuelles).</li>
      <li><strong>Challenge test</strong> : critères simplifiés du manuel de formulation ; les normes (cosmétique, pharmacopée) fixent des critères précis selon le germe et le produit. Un seul inoculum à J0, pas de recontamination.</li>
      <li><strong>Oxydation</strong> : indice de peroxyde IP en meq O₂/kg ; limite de 10 meq/kg (seuil courant pour une huile) ; vitesse choisie, ×2 tous les 10 °C, ×1,8 à la lumière, ×1,6 avec des traces de métaux sans chélatant ; l’antioxydant donne une période d’induction (durées choisies). Les hydroperoxydes se décomposent ensuite (l’IP peut redescendre) : non modélisé, l’IP est arrêté à 25 meq/kg.</li>
      <li><strong>Vieillissement accéléré</strong> : l’étuve est dans le noir ; si le produit réel est exposé à la lumière, le test à l’étuve ne reproduit pas cette cause : la corrélation se dégrade.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Crème avec acide sorbique : faites passer le pH de 6,5 à 4,5. Que deviennent les champignons ?</li>
        <li>Sans conservateur, baissez l’activité de l’eau à 0,90 : qui se multiplie encore ?</li>
        <li>Peinture : comparez phénoxyéthanol et isothiazolinones.</li>
        <li>Vieillissement : passez le flacon en opaque. Le facteur d’accélération change-t-il ? Pourquoi ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Prolifération : eau disponible (aw), nutriments, pH, température.</li>
        <li>…statique : bloque ; …cide : tue ; acides organiques actifs sous forme AH (pH ≤ pKa).</li>
        <li>Challenge test : 10⁶ germes/g, dénombrement à J2, J7, J14, J28 ; N = frac(n|V × f).</li>
        <li>Antioxydant : arrête la chaîne ; chélatant : piège les métaux ; AF = frac(t(nat)|t(acc)).</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'contamination') return <SvgSources/>;
    if (idE === 'microbes') return <Boites L={[{ B: 6, F: 6 }, { B: 6.5, F: 6.3 }, { B: 7.2, F: 6.9 }, { B: 7.6, F: 7.4 }, { B: 8, F: 8 }]} tCur={28} etroit={etroit} titre="Colonies sur gélose (bactéries et moisissure)"/>;
    if (idE === 'facteurs') return <SvgFacteurs/>;
    if (idE === 'types') return <GrapheLog criteres={false} series={[{ pts: [{ j: 0, L: 6 }, { j: 28, L: 6 }], c: '#ea580c', nom: 'X' }, { pts: [{ j: 0, L: 6 }, { j: 6, L: 1 }, { j: 28, L: 1 }], c: '#15803d', nom: 'Y' }]} etroit={etroit} titre="Bactéries dans la crème"/>;
    if (idE === 'spectre') return <DemoChallenge key="g-pei" o={{ produit: 'peinture', pH: 8.5, aw: 0.98, cons: 'phenoxy' }} etroit={etroit} graphe={false}/>;
    if (idE === 'acide') return <Predominance pKa={4.76} pH={6.5} etroit={etroit}/>;
    if (idE === 'challenge') return <DemoChallenge key="g-chal" o={CHAL_PARC} etroit={etroit}/>;
    if (idE === 'denombrement') return <SvgDenombrement/>;
    if (idE === 'rancissement' || idE === 'antiox') return <Flacons ipNat={M.indicePeroxyde({ antiox: 'aucun', T: 25, lumiere: true }, 16)} ipAcc={M.indicePeroxyde({ antiox: 'aucun', T: 45 }, 16)} sem={16} transparent etroit={etroit}/>;
    if (idE === 'vieillissement') return <SvgCorrelation/>;
    if (idE === 'correlation') return <GrapheIP fNat={s => 1 + 9 * s / M.PARC_AF.tNat} fAcc={s => 1 + 9 * s / M.PARC_AF.tAcc} sem={60} etroit={etroit}/>;
    if (idE === 'expertise') return <SvgExpertise/>;
    return <SvgChallenge/>;
  };

  const explorationChal = (
    <div className="long-duo">
      <div style={{ display: 'grid', gap: 8 }}>
        <Boites L={Lx} tCur={t} etroit={etroit}/>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {joue ? <button type="button" onClick={() => setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={lancer} className={!touche ? 'long-pulse-btn' : undefined} style={styleBouton(true, BLEU)}>{t >= 28 ? '↻ Refaire le challenge test' : '▶ Lancer le challenge test'}</button>}
        </div>
        <GrapheLog series={series(R, t)} tCur={t} etroit={etroit}/>
      </div>
      <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          {selectChamp('Produit', R.produit, M.ORDRE_PRODUITS.map(k => [k, M.PRODUITS[k].nom]), choisirProduit)}
          {selectChamp('Conservateur', R.cons, M.ORDRE_CONS.map(k => [k, M.CONSERVATEURS[k].nom]), v => regler({ cons: v }))}
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>pH du produit : {nb(R.pH, 1)}
            <input type="range" min={3} max={9} step={0.5} value={R.pH} onChange={ev => regler({ pH: Number(ev.target.value) })} aria-label="pH du produit" style={{ width: '100%', minHeight: 32 }}/></label>
          {selectChamp('Activité de l’eau aw', String(R.aw), [['0.99', '0,99 (presque que de l’eau)'], ['0.98', '0,98'], ['0.95', '0,95 (glycérol, sucre)'], ['0.9', '0,90'], ['0.85', '0,85 (très sucré)']], v => regler({ aw: Number(v) }))}
        </div>
        {C.pKa && <Predominance pKa={C.pKa} pH={R.pH} nom={R.cons === 'benzoique' ? 'acide benzoïque' : 'acide sorbique'} etroit={etroit}/>}
        <div role="status" style={{ ...styleBoite, display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Dans ces conditions</div>
          <div style={{ fontSize: 13.5, color: KIT.txt }}><span style={{ color: COL_B, fontWeight: 700 }}>Bactéries</span> : {M.action(vit.nB, 'B')} ; <span style={{ color: COL_F, fontWeight: 700 }}>champignons</span> : {M.action(vit.nF, 'F')}.</div>
          {t >= 28 - 1e-9 ? <>{etat(ch.bOk, 'critère bactéries (J2, J7)')}{etat(ch.fOk, 'critère champignons (J14)')}<div style={{ fontSize: 14, fontWeight: 800, color: ch.ok ? '#15803d' : '#b91c1c' }}>{ch.ok ? 'Challenge test conforme' : 'Challenge test non conforme'}</div></>
            : <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Verdict à J28 : lancez le challenge test.</div>}
        </div>
      </div>
    </div>);
  const explorationVieil = (
    <div className="long-duo">
      <div style={{ display: 'grid', gap: 8 }}>
        <Flacons ipNat={M.indicePeroxyde(oNat, sem)} ipAcc={M.indicePeroxyde(oAcc, sem)} sem={sem} transparent={V.transparent} etroit={etroit}/>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {jouV ? <button type="button" onClick={() => setJouV(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={lancerV} style={styleBouton(true, BLEU)}>▶ Faire vieillir (60 semaines)</button>}
        </div>
        <label style={{ display: 'block' }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Durée : {Math.round(sem)}{NB}semaines</span>
          <input type="range" min={0} max={60} step={1} value={Math.round(sem)} aria-label="Durée de vieillissement en semaines" onChange={ev => { setJouV(false); setSem(Number(ev.target.value)); }} style={{ width: '100%', minHeight: 32 }}/></label>
        <GrapheIP fNat={s => M.indicePeroxyde(oNat, s)} fAcc={s => M.indicePeroxyde(oAcc, s)} sem={sem} etroit={etroit}/>
      </div>
      <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <div style={{ ...lbl, fontSize: 13.5, color: KIT.txt2 }}>Huile de soin riche en acides gras insaturés.</div>
          {selectChamp('Antioxydant', V.antiox, M.ORDRE_ANTIOX.map(k => [k, M.ANTIOX[k].nom]), v => setV(x => ({ ...x, antiox: v })))}
          {selectChamp('Flacon sur l’étagère', V.transparent ? 'tr' : 'op', [['tr', 'transparent, à la lumière'], ['op', 'opaque']], v => setV(x => ({ ...x, transparent: v === 'tr' })))}
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: KIT.txt, minHeight: 44, marginTop: 6, cursor: 'pointer' }}>
            <input type="checkbox" checked={V.chelatant} onChange={() => setV(x => ({ ...x, chelatant: !x.chelatant }))} style={{ width: 20, height: 20 }}/><span><strong>chélatant</strong> (EDTA) : piège les traces de métaux</span></label>
        </div>
        <div role="status" style={{ ...styleBoite, display: 'grid', gap: 6, fontSize: 14, color: KIT.txt }}>
          <div>Rance (IP = 10) sur l’étagère : <strong>{nb(tNat, 0)}{NB}semaines</strong></div>
          <div>Rance à l’étuve : <strong>{nb(tAcc, 0)}{NB}semaines</strong></div>
          <div>Facteur d’accélération : AF = <Frac haut={`${nb(tNat, 0)}`} bas={`${nb(tAcc, 0)}`}/> ≈ <strong>{nb(tNat / tAcc, 1)}</strong></div>
          <div style={{ fontSize: 13, color: KIT.txt2 }}>{V.transparent ? 'Le flacon de l’étagère prend la lumière, pas celui de l’étuve : l’étuve ne reproduit pas cette cause.' : 'Mêmes causes dans les deux cas : seule la température diffère.'}</div>
        </div>
      </div>
    </div>);
  const exploration = (
    <div className="long-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['chal', 'Challenge test (microbes)'], ['vieil', 'Vieillissement (oxydation)']].map(([k, l]) => <button key={k} type="button" aria-pressed={onglet === k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, BLEU)}>{l}</button>)}
      </div>
      {onglet === 'chal' ? explorationChal : explorationVieil}
      {!touche && onglet === 'chal' && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Choisissez un produit et un conservateur, puis lancez le challenge test.</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .long-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .long-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .long-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .long-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .long-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes longb { 0%, 100% { box-shadow: 0 0 0 0 rgba(234,88,12,.55); } 50% { box-shadow: 0 0 0 8px rgba(234,88,12,0); } } .long-pulse-btn { animation: longb 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .long-pulse-btn { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Longévité d’un produit formulé : conservateurs, challenge test et vieillissement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Protéger un produit des microbes et de l’oxydation, contrôler la protection (challenge test, vieillissement naturel et accéléré) et mener une expertise.</div>
      {!enExplore && <div className={`long-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'chal' ? suiviC : suiviA}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1000, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
