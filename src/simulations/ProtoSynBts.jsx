import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./protoSynModele";
import { MontageScene, ProtocoleScene, CcmSuivi, SvgEtapesCarte, SvgMontagesCarte, SvgSecuCarte, SvgRendementCarte, SvgAugmenterCarte } from "./ProtoSynScenes";

// ====================================================
// SIM 458 — « Protocole de synthèse : montages, sécurité et rendement » (BTS Métiers de la chimie, S6 Synthèse).
//  Référentiel (texte exact). « Comment analyser et mettre en œuvre un protocole de synthèse ? » : « Extraire les informations contenues dans un
//  protocole expérimental rédigé en français ou en anglais. » ; « Identifier ou adapter le matériel nécessaire à la transformation à réaliser. » ;
//  « Rechercher les consignes de sécurité et les données physicochimiques des différentes espèces chimiques mises en jeu. » ; « Adapter un protocole
//  expérimental pour minimiser les impacts environnementaux. » ; « Réaliser un protocole au laboratoire en respectant les règles de sécurité. » ;
//  « Mettre en œuvre des méthodes permettant de suivre qualitativement ou quantitativement l’avancement d’une réaction au cours d’une transformation. »
//  « Quels paramètres faire évoluer pour optimiser une transformation chimique ? » (notions « Taux de conversion, rendement de synthèse » ;
//  « Optimisation du rendement : […] d’un excès d’un réactif ou de l’élimination d’un produit ») : « Déterminer un rendement de synthèse ou un taux
//  de conversion. » ; « Choisir le(s) paramètre(s) qui permet(tent) d'augmenter le rendement d'une transformation. »
//  Ne duplique pas : 447 (recristallisation), 440 et 455 (extractions), 445 (distillation sous pression réduite), 434 (rectification), ni les exercices
//  de montage (exosMontages.js) : leurs montages de référence et leurs raisons de refus sont réutilisés ici, sans les modifier.
//  Un seul calcul : le rendement (formule littérale d’abord).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 458, CLE = 'psyn-guide-v1';
declarerDefis(SIM_ID, [['mont', 'Choisir le montage'], ['ecart', 'Expliquer un rendement anormal']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1', ORANGE = '#c2410c';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pct = v => `${nb(100 * v, 0)}${NB}%`;
const ETA_HUMIDE = M.atelier({ sechage: 'incomplet' }).eta;

// équation de la réaction, en tête des trois modes
function Equation() {
  return (<div style={{ ...styleBoite, padding: '8px 12px', marginBottom: 10 }}>
    <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 2 }}>Synthèse de l’aspirine (réaction supposée totale)</div>
    <div style={{ fontSize: 17, fontWeight: 700, color: KIT.txt, display: 'flex', flexWrap: 'wrap', gap: '2px 8px', alignItems: 'baseline' }}>
      <span style={{ whiteSpace: 'nowrap' }}>C₇H₆O₃</span><span>+</span><span style={{ whiteSpace: 'nowrap' }}>C₄H₆O₃</span><span>→</span>
      <span style={{ whiteSpace: 'nowrap' }}>C₉H₈O₄</span><span>+</span><span style={{ whiteSpace: 'nowrap' }}>C₂H₄O₂</span></div>
    <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.45 }}>acide salicylique + anhydride éthanoïque → aspirine (acide acétylsalicylique) + acide éthanoïque ; catalyseur : acide sulfurique</div>
  </div>);
}
// le protocole, étapes numérotées ; natures affichées une fois la première question traitée
function ProtocoleCarte({ natures = false, encadre = null, titre = 'Protocole (rédigé pour la simulation)' }) {
  return (<div style={styleBoite}>
    <div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>{titre}</div>
    <ol style={{ margin: 0, paddingLeft: 24, color: KIT.txt, lineHeight: 1.55, fontSize: 14.5 }}>
      {M.PROTOCOLE.map((e, i) => <li key={i} style={{ marginBottom: 4, border: encadre === i ? '2px solid #fdba74' : '2px solid transparent', borderRadius: 8, padding: '1px 6px' }}>{e.txt}
        {natures && <span style={{ marginLeft: 6, fontSize: 12.5, fontWeight: 700, color: '#fff', background: M.COUL_NATURE[e.nature], borderRadius: 6, padding: '1px 6px', whiteSpace: 'nowrap' }}>{M.NATURES[e.nature]}</span>}</li>)}
    </ol></div>);
}
function Donnees({ lignes, titre }) {
  return (<div style={styleBoite}>{titre && <div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>{titre}</div>}
    <table style={{ borderCollapse: 'collapse', fontSize: 14.5, color: KIT.txt }}><tbody>{lignes.map(([a, b]) => <tr key={a}><td style={{ padding: '3px 10px 3px 0', color: KIT.txt2 }}>{a}</td><td style={{ padding: '3px 0', fontWeight: 600 }}>{b}</td></tr>)}</tbody></table></div>);
}

export function SimulationProtoSynBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviM, noterM] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'lire', titre: 'Lire un protocole de synthèse',
      texte: <>Un protocole de synthèse enchaîne quatre types d’étapes : la <strong>transformation</strong> (les réactifs réagissent), la <strong>séparation</strong> (on isole le produit brut), la <strong>purification</strong> (on élimine les impuretés) et l’<strong>identification</strong> (on contrôle le produit). Lisez le protocole affiché avec cette étape.</>,
      tache: { type: 'qcm', q: 'Quelle étape du protocole est une purification ?', ordreFixe: true, bonne: 2,
        options: ['L’étape 3 : ajouter l’eau glacée', 'L’étape 4 : filtrer et rincer', 'L’étape 5 : recristalliser', 'L’étape 6 : mesurer la température de fusion'],
        expl: 'Recristalliser élimine les impuretés d’un solide déjà isolé : c’est une purification. Les étapes 3 et 4 isolent le produit brut (séparation) ; l’étape 6 l’identifie et contrôle sa pureté.',
        indice: 'Purifier, c’est éliminer les impuretés d’un produit qu’on a déjà isolé.' } },
    { id: 'anglais', titre: 'Un protocole rédigé en anglais',
      retenirTitre: 'Les étapes d’un protocole de synthèse', retenir: <><SvgEtapesCarte/><ul style={ULS}><li>Transformation, séparation, purification, identification.</li><li>Chaque étape a un but : le reconnaître aide à adapter le protocole.</li></ul></>,
      texte: <>La fiche du fournisseur de l’anhydride éthanoïque précise : <em lang="en">« Acetic anhydride is a lachrymator and reacts violently with water. Dispense it in a fume hood and use dry glassware. »</em></>,
      tache: { type: 'qcm', q: 'Que demande cette consigne ?', ordreFixe: true, bonne: 3,
        options: ['Rincer la verrerie à l’eau juste avant de prélever l’anhydride', 'Prélever l’anhydride à la paillasse, fenêtre ouverte', 'Diluer l’anhydride dans l’eau avant de l’utiliser', 'Prélever l’anhydride sous la hotte, avec une verrerie sèche'],
        expl: '« Lachrymator » : ses vapeurs font pleurer et irritent ; « fume hood » : la hotte ; « reacts violently with water » : il réagit vivement avec l’eau, donc verrerie sèche (« dry glassware »). Le diluer dans l’eau le détruirait.',
        indice: '« fume hood » désigne la hotte ; « dry » signifie sec.' } },
    { id: 'secu', titre: 'Rechercher les consignes de sécurité',
      texte: <>Parmi les pictogrammes de l’anhydride éthanoïque : <strong>inflammable</strong> (SGH02) et <strong>corrosif</strong> (SGH05) ; ses vapeurs sont nocives. L’acide sulfurique concentré est corrosif (SGH05). Température d’ébullition de l’anhydride : 140{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quelles précautions prendre pour l’étape 1 ?', ordreFixe: true, bonne: 0,
        options: ['Hotte, blouse, gants, lunettes ; aucune flamme à proximité', 'Des gants suffisent : le danger n’existe qu’au contact de la peau', 'Aucune précaution particulière : les quantités utilisées sont faibles', 'Travailler près d’un bec Bunsen allumé pour chasser les vapeurs'],
        expl: 'Corrosif : blouse, gants, lunettes. Vapeurs nocives et lacrymogènes : hotte. Inflammable : aucune flamme. Même de petites quantités suffisent à brûler la peau ou les yeux.',
        indice: 'Un pictogramme par danger : que protège-t-on contre un corrosif ? contre un inflammable ? contre des vapeurs ?' } },
    { id: 'ordre', titre: 'L’ordre des opérations',
      texte: <>L’anhydride éthanoïque est en excès : il en reste à la fin du chauffage. L’eau le détruit en acide éthanoïque, par une transformation <strong>exothermique</strong> (elle libère de l’énergie thermique).</>,
      tache: { type: 'qcm', q: 'Comment ajouter les 50 mL d’eau glacée de l’étape 3 ?', ordreFixe: true, bonne: 1,
        options: ['D’un seul coup, dans le mélange encore chaud à 60 °C', 'Après refroidissement, lentement, sous la hotte', 'Avant le chauffage, en même temps que les réactifs', 'Goutte à goutte, en continuant de chauffer au bain-marie'],
        expl: 'Ajoutée à chaud et d’un coup, l’eau réagirait vivement avec l’anhydride restant : échauffement, projections, vapeurs. On refroidit d’abord, puis on ajoute lentement, sous la hotte. Avant le chauffage, l’eau détruirait l’anhydride avant qu’il ne réagisse avec l’acide salicylique.',
        indice: 'Une transformation exothermique : vaut-il mieux partir d’un mélange chaud ou froid ? ajouter vite ou lentement ?' } },
    { id: 'montage', titre: 'Le rôle du réfrigérant',
      retenirTitre: 'Travailler en sécurité', retenir: <><SvgSecuCarte/><ul style={ULS}><li>Lire la fiche de sécurité : un pictogramme, une protection.</li><li>Transformation exothermique : refroidir, ajouter lentement.</li></ul></>,
      texte: <>À l’étape 2, on chauffe 20{NB}min au bain-marie à 60{NB}°C, le ballon surmonté d’un réfrigérant à eau vertical : c’est un montage de <strong>chauffage à reflux</strong>. Les espèces du mélange sont volatiles.</>,
      tache: { type: 'qcm', q: 'Pourquoi surmonter le ballon d’un réfrigérant à eau ?', ordreFixe: true, bonne: 2,
        options: ['Pour refroidir le mélange réactionnel pendant toute la durée du chauffage', 'Pour mesurer la température du milieu au cours du chauffage', 'Pour condenser les vapeurs, qui retombent dans le ballon', 'Pour fermer le montage hermétiquement et éviter toute fuite'],
        expl: 'Les vapeurs montent dans le réfrigérant, s’y condensent au contact de la paroi froide et retombent dans le ballon : on chauffe longtemps sans perdre de matière ni répandre de vapeurs. Le haut du réfrigérant reste ouvert : un montage chauffé n’est jamais fermé.',
        indice: 'Que deviennent les vapeurs qui montent du ballon chauffé, au contact d’une paroi froide ?' } },
    { id: 'choix', titre: 'Choisir le montage selon le but',
      texte: <>Autre synthèse : on ajoute <strong>goutte à goutte</strong> du chlorure d’éthanoyle à une solution d’alcool benzylique, en gardant le milieu <strong>vers 0{NB}°C</strong> (transformation très exothermique). Le chlorure d’éthanoyle réagit aussi avec la vapeur d’eau de l’air.</>,
      tache: { type: 'qcm', q: 'Quel montage choisir ?', ordreFixe: true, bonne: 1,
        options: ['Chauffage à reflux : ballon, chauffe-ballon et réfrigérant à eau vertical', 'Tricol dans la glace, ampoule de coulée, thermomètre, tube de garde', 'Distillation simple, avec le thermomètre en tête de colonne de distillation', 'Montage de Dean-Stark surmonté d’un réfrigérant à boules'],
        expl: 'Bain eau-glace : il évacue l’énergie libérée et garde le milieu vers 0 °C. Ampoule de coulée : ajout goutte à goutte sans ouvrir le montage. Thermomètre : on suit la température. Tube de garde (chlorure de calcium) : il arrête l’humidité de l’air. Les trois cols du tricol reçoivent ces trois pièces.',
        indice: 'Trois besoins : refroidir, ajouter goutte à goutte, protéger de l’humidité. Quelle proposition répond aux trois ?' } },
    { id: 'suivi', titre: 'Suivre l’avancement par CCM',
      retenirTitre: 'Choisir le montage', retenir: <><SvgMontagesCarte/><ul style={ULS}><li>Reflux : chauffer longtemps sans perte ; ampoule de coulée : ajouter goutte à goutte.</li><li>Dean-Stark : retirer l’eau formée ; distillation : séparer des liquides.</li></ul></>,
      texte: <>Pendant le chauffage, on prélève une goutte du milieu au bout de 5, 15 et 25{NB}min et on réalise une chromatographie sur couche mince (CCM), avec deux références : l’acide salicylique (S) et l’aspirine pure (A).</>,
      tache: { type: 'qcm', q: 'Au bout de combien de temps la transformation est-elle terminée ?', ordreFixe: true, bonne: 2,
        options: ['5 min', '15 min', '25 min', 'On ne peut pas le savoir par CCM'],
        expl: 'L’acide salicylique, réactif limitant, est totalement consommé quand sa tache disparaît du dépôt du milieu réactionnel : c’est le cas à 25 min. À 5 et 15 min, une tache reste à la hauteur de la référence S. La CCM suit l’avancement qualitativement.',
        indice: 'Comparez la hauteur des taches de chaque prélèvement à celle de la référence S : quand n’y a-t-il plus d’acide salicylique ?' } },
    { id: 'limitant', titre: 'Le réactif limitant',
      texte: <>Quantités introduites : acide salicylique, m = 5,00{NB}g et M = 138,12{NB}g/mol, soit n = {nb(M.n_AS, 4)}{NB}mol ; anhydride éthanoïque, V = 7,0{NB}mL, ρ = 1,08{NB}g/mL et M = 102,09{NB}g/mol, soit n = {nb(M.n_ANH, 4)}{NB}mol. Les coefficients de l’équation valent tous 1.</>,
      tache: { type: 'qcm', q: 'Quel est le réactif limitant ?', ordreFixe: true, bonne: 0,
        options: ['L’acide salicylique', 'L’anhydride éthanoïque', 'Aucun : le mélange est stœchiométrique', 'L’acide sulfurique'],
        expl: `Coefficients égaux : le limitant est celui dont la quantité est la plus petite, ${nb(M.n_AS, 4)} mol d’acide salicylique contre ${nb(M.n_ANH, 4)} mol d’anhydride (environ le double). On met l’anhydride en excès : moins cher, il assure la consommation complète de l’acide salicylique. L’acide sulfurique est un catalyseur : il n’est pas consommé.`,
        indice: 'Les coefficients valent 1 : comparez directement les deux quantités de matière.' } },
    { id: 'rendement', titre: 'Calculer le rendement',
      texte: <>Le rendement η compare la masse de produit pur et sec obtenue, m<sub>exp</sub>, à la masse maximale qu’on pourrait obtenir :
        <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>m</mi><mtext>exp</mtext></msub><mrow><msub><mi>n</mi><mtext>max</mtext></msub><mo>×</mo><mi>M</mi></mrow></mfrac></Formule>
        n<sub>max</sub> : quantité maximale d’aspirine, égale ici à celle du réactif limitant, {nb(M.n_AS, 4)}{NB}mol (coefficients égaux à 1) ; M = 180,16{NB}g/mol, masse molaire de l’aspirine. On obtient m<sub>exp</sub> = 4,90{NB}g d’aspirine purifiée et sèche. η est sans unité ; on l’exprime en %.</>,
      tache: { type: 'num', q: 'Quel est le rendement de la synthèse ? (en %)', unite: '%', vrai: 100 * M.ETA, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'η',
        calcul: ['η = frac(m_exp|n_max × M)', `η = frac(4,90|${nb(M.n_AS, 4)} × 180,16) = frac(4,90|${nb(M.n_AS * M.M_ASP, 2)}) ≈ ${nb(M.ETA, 3)}, soit ${nb(100 * M.ETA, 0)} %`],
        pieges: [[100 * 4.90 / (M.n_ANH * M.M_ASP), 'Vous avez pris la quantité d’anhydride : la masse maximale se calcule avec le réactif limitant, l’acide salicylique.', 0.03],
          [100 * (M.n_AS * M.M_ASP) / 4.90, 'Le rapport est inversé : c’est la masse obtenue divisée par la masse maximale (un rendement ne dépasse pas 100 %).', 0.03],
          [M.ETA, 'Exprimez le rendement en % : multipliez par 100.', 0.03], [100 * 4.90 / 5.00, 'On ne compare pas la masse d’aspirine à celle d’acide salicylique : il faut la masse maximale d’aspirine, n_max × M.', 0.03]],
        expl: `η ≈ ${nb(100 * M.ETA, 0)} % : une partie du produit est perdue pendant la filtration, les rinçages et la recristallisation.`, indice: 'Masse maximale : n_max × M = 0,0362 × 180,16 ≈ 6,52 g ; divisez 4,90 g par cette masse.' } },
    { id: 'ecart', titre: 'Un rendement anormal',
      texte: <>Un autre binôme suit le même protocole et annonce un rendement de <strong>{pct(ETA_HUMIDE)}</strong>. Sa température de fusion vaut 134 à 136{NB}°C et sa CCM ne montre qu’une tache.</>,
      tache: { type: 'qcm', q: 'Quelle est la cause la plus probable ?', ordreFixe: true, bonne: 3,
        options: ['La transformation a formé plus d’aspirine que prévu', 'Le produit contient encore de l’acide salicylique', 'L’anhydride n’était pas le réactif limitant', 'Le produit n’était pas sec quand on l’a pesé'],
        expl: 'Un rendement ne peut pas dépasser 100 % : la masse pesée contient autre chose que de l’aspirine. Tf correcte et une seule tache : le produit est pur ; c’est donc de l’eau restée dans les cristaux. On sèche jusqu’à masse constante avant de peser. La quantité maximale d’aspirine est fixée par le réactif limitant.',
        indice: 'Peut-on obtenir plus que la masse maximale ? Que reste-t-il dans des cristaux rincés à l’eau puis mal séchés ?' } },
    { id: 'augmenter', titre: 'Augmenter le rendement d’une transformation limitée',
      retenirTitre: 'Le rendement d’une synthèse', retenir: <><SvgRendementCarte/><ul style={ULS}><li>η = m<sub>exp</sub> divisée par (n<sub>max</sub> × M) ; n<sub>max</sub> est fixée par le réactif limitant.</li><li>Produit pur et sec ; η &gt; 100 % : produit humide ou impur.</li></ul></>,
      texte: <>Une estérification (acide + alcool ⇌ ester + eau) est une transformation <strong>limitée</strong> : avec des quantités égales d’acide éthanoïque et d’un alcool primaire, le rendement plafonne vers 67{NB}%, même en chauffant longtemps.</>,
      tache: { type: 'qcm', q: 'Comment augmenter ce rendement ?', ordreFixe: true, bonne: 2,
        options: ['Ajouter davantage de catalyseur acide pour accélérer la réaction', 'Chauffer deux fois plus longtemps au même reflux', 'Mettre un réactif en excès ou retirer l’eau formée', 'Ajouter de l’eau au mélange de départ pour mieux dissoudre'],
        expl: 'Un excès d’un réactif (le moins cher) ou l’élimination d’un produit au fur et à mesure (l’eau, retenue par un appareil de Dean-Stark) déplace l’équilibre vers l’ester. Un catalyseur et une durée plus longue font atteindre l’équilibre plus vite, sans changer le rendement final. Ajouter de l’eau le diminue.',
        indice: 'L’état final d’un équilibre change si l’on modifie les quantités des espèces : lesquelles faut-il augmenter ou retirer ?' } },
    { id: 'environnement', titre: 'Adapter le protocole pour l’environnement',
      texte: <>Un ancien protocole de la même synthèse recristallise l’aspirine dans le toluène et rince les cristaux à l’éther diéthylique, deux solvants volatils, inflammables et nocifs.</>,
      tache: { type: 'qcm', q: 'Quelle adaptation réduit l’impact environnemental sans nuire à la synthèse ?', ordreFixe: true, bonne: 1,
        options: ['Doubler toutes les quantités pour obtenir plus de produit', 'Recristalliser dans eau-éthanol, rincer à l’eau glacée', 'Laisser le toluène s’évaporer sous la hotte après usage', 'Remplacer le bain-marie par un bec Bunsen, plus rapide'],
        expl: 'Remplacer des solvants nocifs et volatils par l’eau et l’éthanol diminue les déchets dangereux et les rejets ; c’est ce que fait le protocole actuel. Évaporer un solvant sous la hotte le rejette dans l’air ; doubler les quantités double les déchets ; une flamme près de vapeurs inflammables est dangereuse.',
        indice: 'Cherchez la proposition qui remplace un solvant dangereux par un solvant moins nocif.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Augmenter le rendement', retenir: <><SvgAugmenterCarte/><ul style={ULS}><li>Transformation limitée : excès du réactif le moins cher, ou élimination d’un produit.</li><li>Catalyseur et durée : on atteint l’équilibre plus vite, au même rendement.</li></ul></>,
      texte: <>Vous savez lire un protocole (en français ou en anglais), en reconnaître les étapes, rechercher les consignes de sécurité, choisir un montage selon le but, suivre l’avancement par CCM, trouver le réactif limitant, calculer et critiquer un rendement, l’augmenter et adapter un protocole pour l’environnement. En exploration : construisez six montages pièce par pièce et faites-les fonctionner, puis suivez le protocole de l’aspirine en faisant varier les gestes.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration : construire un montage ----------
  const [onglet, setOnglet] = useState('mont');
  const [cle, setCle] = useState('reflux');
  const [faites, setFaites] = useState([]);
  const [msg, setMsg] = useState(null);
  const [marche, setMarche] = useState(false), [tM, setTM] = useState(0);
  const [touche, setTouche] = useState(false);
  const plan = M.planMontage(cle);
  const complet = faites.length === plan.etapes.length;
  useEffect(() => {
    if (!marche) return undefined;
    const id = setInterval(() => setTM(t => { if (t >= 1) { setMarche(false); return 1; } return Math.min(1, t + 0.01); }), 120);
    return () => clearInterval(id);
  }, [marche]);
  const changerMontage = k => { setCle(k); setFaites([]); setMsg(null); setMarche(false); setTM(0); };
  const poserPiece = v => {
    setTouche(true);
    if (complet) return;
    const r = M.essayer(plan, faites, v);
    if (r.ok) { setFaites(f => [...f, r.etape]); setMsg({ ok: true, txt: `${M.NOM_PIECE[v] || v} : en place.` }); }
    else setMsg({ ok: false, txt: `${M.NOM_PIECE[v] || v} : ${r.raison}` });
  };
  const lancer = () => { if (reduitMvt()) { setTM(1); return; } if (tM >= 1) setTM(0); setMarche(true); };

  // ---------- exploration : suivre le protocole ----------
  const [choix, setChoix] = useState({ rincage: 'glace', recrist: 'juste', sechage: 'complet' });
  const [pas, setPas] = useState({ i: -1, enCours: false });
  useEffect(() => {
    if (!pas.enCours) return undefined;
    const id = setTimeout(() => setPas(p => (p.i >= 5 ? { ...p, enCours: false } : { i: p.i + 1, enCours: p.i + 1 < 5 })), pas.i < 0 ? 200 : 1600);
    return () => clearTimeout(id);
  }, [pas]);
  const suivre = () => { setTouche(true); if (reduitMvt()) { setPas({ i: 5, enCours: false }); return; } setPas({ i: 0, enCours: true }); };
  const res = M.atelier(choix), protoFini = pas.i === 5 && !pas.enCours;
  const regleChoix = (k, v) => { setChoix(c => ({ ...c, [k]: v })); setPas({ i: -1, enCours: false }); };

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('mont'), [defi, setDefi] = useState(null);
  const nouveauDefi = (ty, exclure) => { const r = M.hasard(); setDefi(ty === 'mont' ? { genre: 'mont', d: M.tirageMontage(r, exclure), choix: '', verifie: false } : { genre: 'ecart', d: M.tirageEcart(r), choix: '', verifie: false }); };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majD = o => setDefi(x => ({ ...x, ...o, verifie: false }));
  const verifier = () => {
    if (!defi.choix) { setDefi(x => ({ ...x, verifie: true, ok: false, msg: defi.genre === 'mont' ? 'Choisissez un montage.' : 'Choisissez une cause.' })); return; }
    if (defi.genre === 'mont') {
      const ok = defi.choix === defi.d.bon;
      setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? `✓ ${M.MONTAGES[defi.d.bon].nom} : ${M.MONTAGES[defi.d.bon].but}` : `Ce montage sert à autre chose : ${M.MONTAGES[defi.choix].but.charAt(0).toLowerCase()}${M.MONTAGES[defi.choix].but.slice(1)} Relisez les besoins de la situation.` }));
      noterM(ok); return;
    }
    const ok = defi.choix === defi.d.cause;
    setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? `✓ ${M.CAUSES[defi.d.cause].expl}` : 'Ce n’est pas la cause la plus probable : confrontez chaque observation du cahier (rendement, température de fusion, CCM, aspect) à la cause proposée.' }));
    noterE(ok);
  };
  const sitDefi = defi && defi.genre === 'mont' ? M.SITUATIONS.find(s => s.id === defi.d.sit) : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['mont', 'Choisir le montage'], ['ecart', 'Rendement anormal']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'mont' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir le montage</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{sitDefi.txt}</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Montage
        <select value={defi.choix} onChange={ev => majD({ choix: ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{defi.d.options.map(k => <option key={k} value={k}>{M.MONTAGES[k].nom}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Listez les besoins : faut-il chauffer longtemps sans perte ? ajouter un réactif en cours de route ? refroidir ? retirer un produit ? séparer deux liquides, et de températures d’ébullition proches ou éloignées ?</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : expliquer un rendement anormal</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Synthèse de l’aspirine, avec le protocole affiché. Le cahier de laboratoire d’un binôme indique un rendement de <strong>{pct(defi.d.eta)}</strong> (rendement habituel : 70 à 80{NB}%) et :</div>
      <ul style={{ ...lbl, margin: '0 0 8px', paddingLeft: 20 }}>{defi.d.obs.map(o => <li key={o}>{o}</li>)}</ul>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Cause la plus probable
        <select value={defi.choix} onChange={ev => majD({ choix: ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{defi.d.options.map(k => <option key={k} value={k}>{M.CAUSES[k].nom}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Rendement au-dessus de 100 % : la masse pesée contient autre chose que le produit. Rendement bas : du produit a été perdu (où ?). Température de fusion basse et étalée, deux taches : produit impur.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre, defi.genre === 'mont' ? defi.d.sit : null)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok} key={defi.msg}>
      {defi.genre === 'mont' ? <>Montage attendu : <strong>{M.MONTAGES[defi.d.bon].nom}</strong>. {M.MONTAGES[defi.d.bon].but}</>
        : <>Cause : <strong>{M.CAUSES[defi.d.cause].nom}</strong>. {M.CAUSES[defi.d.cause].expl}</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'mont'
    ? (defi.choix ? <MontageScene cle={defi.choix} etroit={etroit} titre={`Le montage choisi : ${M.MONTAGES[defi.choix].nom}`}/> : <div style={{ ...styleBoite, color: KIT.txt2, fontSize: 14 }}>Choisissez un montage : il s’affiche ici, légendé.</div>)
    : <><ProtocoleCarte titre="Protocole suivi par le binôme"/><div style={{ marginTop: 8 }}><ProtocoleScene etape={5} choix={{ humide: { sechage: 'incomplet' }, tiede: { rincage: 'tiede' }, exces: { recrist: 'exces' }, impur: { recrist: 'sans' } }[defi.d.cause]} etroit={etroit} titre="Pesée et contrôles"/></div></>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Réaction</strong> : synthèse de l’aspirine supposée totale (coefficients égaux à 1) ; l’acide sulfurique est un catalyseur. Masses molaires et masse volumique de l’anhydride (1,08{NB}g/mL) : valeurs réelles.</li>
      <li><strong>Protocole</strong> : rédigé pour la simulation, avec des quantités usuelles de TP ; la masse obtenue (4,90{NB}g) et les pertes de l’atelier « Suivre le protocole » sont <strong>fictives</strong>, d’ordres de grandeur réalistes.</li>
      <li><strong>Sécurité</strong> : seuls deux pictogrammes de l’anhydride sont cités ; selon les fiches de données de sécurité, il est classé nocif ou mortel par inhalation (pictogramme SGH07 ou SGH06) : toujours lire la fiche de son fournisseur.</li>
      <li><strong>CCM</strong> : positions des taches illustratives ; elles dépendent de l’éluant.</li>
      <li><strong>Rendement d’une estérification</strong> : environ 67{NB}% pour des quantités égales d’acide et d’alcool primaire (ordre de grandeur classique), sans excès ni élimination d’un produit.</li>
      <li><strong>Montages</strong> : mêmes pièces et mêmes règles que les exercices « Construire le montage » ; le fonctionnement est animé de façon qualitative (températures indicatives).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Essayez de poser le réfrigérant avant le ballon, ou un bouchon en haut du réfrigérant : que vous répond-on ?</li>
        <li>Faites fonctionner le Dean-Stark : quelle phase s’accumule au fond du tube gradué, et pourquoi ?</li>
        <li>Suivez le protocole en rinçant à l’eau tiède, puis en oubliant de sécher : que deviennent le rendement et les contrôles ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>On construit un montage de bas en haut : support élévateur, chauffage, ballon, puis ce qui s’y fixe ; on le tient par une pince ; l’eau entre par le bas du réfrigérant.</li>
        <li>Un montage chauffé n’est jamais fermé ; pas de flamme près de vapeurs organiques.</li>
        <li>Rendement : produit pur et sec, rapporté à la masse maximale fixée par le réactif limitant.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'lire') return <ProtocoleCarte/>;
    if (idE === 'anglais') return <ProtocoleCarte natures encadre={0}/>;
    if (idE === 'secu') return <ProtocoleScene etape={0} etroit={etroit} titre="Étape 1 : introduire les réactifs"/>;
    if (idE === 'ordre') return <ProtocoleScene etape={2} etroit={etroit} titre="Étape 3 : refroidir, ajouter l’eau glacée"/>;
    if (idE === 'montage' || idE === 'choix') return <ProtocoleScene etape={1} etroit={etroit} titre="Étape 2 : chauffage à reflux au bain-marie"/>;
    if (idE === 'suivi') return <CcmSuivi etroit={etroit} titre="Plaque de CCM révélée sous UV"/>;
    if (idE === 'limitant') return <Donnees titre="Quantités introduites" lignes={[['acide salicylique', `5,00 g, soit ${nb(M.n_AS, 4)} mol`], ['anhydride éthanoïque', `7,0 mL, soit ${nb(M.n_ANH, 4)} mol`], ['acide sulfurique', '5 gouttes (catalyseur)']]}/>;
    if (idE === 'rendement') return <ProtocoleScene etape={5} etroit={etroit} titre="Étape 6 : peser le produit sec et le contrôler"/>;
    if (idE === 'ecart') return <ProtocoleScene etape={5} choix={{ sechage: 'incomplet' }} etroit={etroit} titre="Pesée et contrôles du binôme"/>;
    if (idE === 'augmenter') return <MontageScene cle="dean" marche t={0.6} etroit={etroit} titre="Estérification avec un appareil de Dean-Stark"/>;
    if (idE === 'environnement') return <ProtocoleScene etape={4} etroit={etroit} titre="Étape 5 : recristalliser dans eau-éthanol"/>;
    return <MontageScene cle="dean" marche t={0.9} etroit={etroit} titre="L’eau formée est retirée : l’équilibre est déplacé"/>;
  };

  // ---------- exploration : rendu ----------
  const ctx = M.enonceMontage(cle);
  const ongletMont = (<div className="psy-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <div style={styleBoite}>
        <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Montage à construire
          <select value={cle} onChange={ev => changerMontage(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{M.ORDRE_MONTAGES.map(k => <option key={k} value={k}>{M.MONTAGES[k].nom}</option>)}</select></label>
        {ctx && <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>{ctx}</div>}
      </div>
      <MontageScene cle={cle} faites={faites} marche={marche || tM > 0} t={tM} etroit={etroit} sansZoom/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        {complet && (marche ? <button type="button" onClick={() => setMarche(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={lancer} className="psy-pulse" style={styleBouton(true, '#15803d')}>▶ Faire fonctionner</button>)}
        <button type="button" onClick={() => changerMontage(cle)} style={styleBouton(false)}><Pic n="refresh"/>Recommencer</button>
      </div>
      {complet && tM > 0 && <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5, textAlign: 'center' }}>{M.MONTAGES[cle].but}</div>}
      {msg && <div role="status" aria-live="polite" style={{ ...styleBoite, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: msg.ok ? '#15803d' : '#b91c1c', borderColor: msg.ok ? '#86efac' : '#fca5a5' }}>{msg.ok ? '✓ ' : '✗ '}{msg.txt}</div>}
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Matériel disponible {complet ? '' : '(touchez une pièce pour la poser)'}</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {plan.proposees.map(v => { const reste = plan.etapes.filter(e => e.v === v && !faites.includes(e.i)).length, utile = plan.etapes.some(e => e.v === v);
            return <button key={v} type="button" disabled={complet} onClick={() => poserPiece(v)} className={!touche && v === plan.etapes[0].v ? 'psy-pulse' : undefined}
              style={{ ...stylePetitBouton(false, BLEU), minHeight: 40, opacity: utile && !reste ? 0.55 : 1 }}>{M.NOM_PIECE[v] || v}{utile && !reste ? ' ✓' : ''}</button>; })}
        </div>
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Ordre de montage ({faites.length} / {plan.etapes.length})</div>
        {faites.length ? <ol style={{ margin: 0, paddingLeft: 24, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{faites.map((i, k) => <li key={i} style={{ fontWeight: k === faites.length - 1 ? 800 : 500, border: k === faites.length - 1 && !complet ? '2px solid #fdba74' : '2px solid transparent', borderRadius: 8, padding: '0 6px' }}>{M.NOM_PIECE[plan.etapes[i].v]}</li>)}</ol>
          : <div style={{ fontSize: 14, color: KIT.txt2 }}>On monte de bas en haut : commencez par ce qui est posé sur la paillasse.</div>}
        {complet && <div style={{ fontSize: 14, fontWeight: 700, color: '#15803d', marginTop: 6 }}>Montage complet : faites-le fonctionner.</div>}
      </div>
    </div>
  </div>);
  const selC = (k, lab, opts) => <label style={{ ...lbl, fontWeight: 700 }}>{lab} <select value={choix[k]} onChange={ev => regleChoix(k, ev.target.value)} style={{ ...champ, minHeight: 38, display: 'block' }}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const ongletProto = (<div className="psy-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <ProtocoleScene etape={Math.max(0, pas.i)} choix={choix} etroit={etroit}/>
      <ol style={{ margin: 0, paddingLeft: 26, fontSize: 14.5, color: KIT.txt, lineHeight: 1.6 }}>{M.ETAPES_ATELIER.map((t, i) => <li key={t} style={{ fontWeight: pas.i === i ? 800 : 500, color: pas.i === i ? ORANGE : pas.i > i ? KIT.txt : KIT.txt2, border: pas.i === i ? '2px solid #fdba74' : '2px solid transparent', borderRadius: 8, padding: '1px 6px' }}>{t}</li>)}</ol>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" onClick={suivre} disabled={pas.enCours} className={!touche ? 'psy-pulse' : undefined} style={styleBouton(true, BLEU)}>▶ Suivre le protocole</button>
        <button type="button" onClick={() => setPas({ i: -1, enCours: false })} style={styleBouton(false)}><Pic n="refresh"/>Recommencer</button>
      </div>
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Choisissez vos gestes, puis suivez le protocole de l’aspirine (5,00{NB}g d’acide salicylique).</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {selC('rincage', 'Rinçage (étape 4)', [['glace', 'eau glacée'], ['tiede', 'eau tiède']])}
          {selC('recrist', 'Recristallisation (étape 5)', [['juste', 'minimum de solvant chaud'], ['exces', 'beaucoup trop de solvant'], ['sans', 'omise']])}
          {selC('sechage', 'Séchage (étape 6)', [['complet', 'jusqu’à masse constante'], ['incomplet', 'trop court']])}
        </div>
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Résultats {protoFini ? '' : '(à la fin du protocole)'}</div>
        {protoFini ? <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
          <div>Masse maximale : {nb(res.mth, 2)}{NB}g ; masse pesée : <strong>{nb(res.mPesee, 2)}{NB}g</strong></div>
          <div>Rendement : <strong>{pct(res.eta)}</strong>{res.eta > 1 ? ' : impossible, le produit pesé n’est pas sec' : ''}</div>
          <div>Température de fusion : {res.tf} (aspirine pure : 135{NB}°C) ; CCM : {res.ccm === 1 ? 'une tache' : 'deux taches'}</div>
          <div style={{ fontWeight: 700, color: res.pur && res.sec && res.eta >= 0.7 ? '#15803d' : '#b91c1c', marginTop: 4 }}>
            {!res.sec ? 'Produit humide : sécher jusqu’à masse constante avant de peser.' : !res.pur ? 'Produit impur : il faut le recristalliser.' : res.eta < 0.7 ? 'Produit pur, mais beaucoup de pertes : quels gestes les ont causées ?' : 'Produit pur et sec, pertes limitées.'}</div>
        </div> : <div style={{ fontSize: 14, color: KIT.txt2 }}>Lancez « Suivre le protocole ».</div>}
      </div>
    </div>
  </div>);
  const exploration = (
    <div className="psy-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['mont', 'Construire un montage'], ['proto', 'Suivre le protocole']].map(([k, l]) => <button key={k} type="button" aria-pressed={onglet === k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, BLEU)}>{l}</button>)}</div>
      <div style={{ fontSize: 13.5, color: KIT.txt2 }}>{onglet === 'mont' ? 'Choisissez un montage, puis touchez les pièces du « Matériel disponible » (sous le schéma sur téléphone), de bas en haut ; une fois le montage complet, faites-le fonctionner.' : 'Choisissez vos gestes puis suivez le protocole : rendement, température de fusion et CCM en dépendent.'}</div>
      {onglet === 'mont' ? ongletMont : ongletProto}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .psy-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .psy-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .psy-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .psy-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .psy-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes psyB { 0% { transform: translateY(0); opacity: .95; } 100% { transform: translateY(-26px); opacity: 0; } } .psy-bulle { animation: psyB 1.8s ease-in infinite; transform-box: fill-box; }
        @keyframes psyG { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(46px); opacity: 0; } } .psy-goutte { animation: psyG 1.8s ease-in infinite; transform-box: fill-box; }
        @keyframes psyGL { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(34px); opacity: 0; } } .psy-goutte-l { animation: psyGL 2.1s ease-in infinite; transform-box: fill-box; }
        @keyframes psyE { to { stroke-dashoffset: -32; } } .psy-eau { animation: psyE 1.1s linear infinite; }
        @keyframes psyV { 0%, 100% { opacity: .35; } 50% { opacity: .7; } } .psy-vap { animation: psyV 2.4s ease-in-out infinite; }
        @keyframes psyA { 0%, 100% { opacity: .55; } 50% { opacity: 1; } } .psy-aspire { animation: psyA 2s ease-in-out infinite; }
        @keyframes psyP { 0%, 100% { box-shadow: 0 0 0 0 rgba(234,88,12,.6); } 50% { box-shadow: 0 0 0 8px rgba(234,88,12,0); } } .psy-pulse { animation: psyP 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .psy-bulle, .psy-goutte, .psy-goutte-l, .psy-eau, .psy-vap, .psy-aspire, .psy-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Protocole de synthèse : montages, sécurité et rendement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Lire un protocole, travailler en sécurité, choisir et construire le montage, suivre l’avancement, calculer et améliorer un rendement.</div>
      <Equation/>
      {!enExplore && <div className={`psy-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'mont' ? suiviM : suiviE}/></div>}</div> : null}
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
