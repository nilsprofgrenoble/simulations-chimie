import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./fpfModele";
import { Cuve, Jauge, SvgProportions, SvgAppareils, SvgOrdre, SvgControles, SvgFiche, SvgVitesse } from "./FpfScenes";

// ====================================================
// SIM 453 — « Fabriquer un produit formulé : composition, ordre d’introduction, appareils » (BTS Métiers de la chimie, Formulation, chapitre « Fabriquer un produit formulé »).
//  Référentiel, « Quelles sont les techniques de fabrication utilisées en formulation ? » (texte exact) : « Exploiter les informations des fiches techniques et des fiches
//  de sécurité des matières premières utilisées. » ; « Calculer les proportions massiques des matières premières à partir du cahier des charges. » ; « Utiliser le matériel
//  usuel du laboratoire de formulation : mélangeur, broyeur, émulsionneur, malaxeur, disperseur, centrifugeuse… » ; « Déterminer l’ordre d’introduction des différents
//  composants. » ; « Déterminer les conditions opératoires : température, pH, distribution granulométrique, viscosité… » ; « Mettre en œuvre des contrôles en cours
//  de fabrication. » ; « Rédiger une fiche de fabrication et un mode opératoire. »
//  Renvoie sans les refaire à « Mouiller, disperser, stabiliser une suspension » (225), aux émulsions et à la peinture à l’eau (14).
//  Notations : p (proportion massique, %), m (masse), v (vitesse périphérique, m/s), D (diamètre de la turbine, m), N (vitesse de rotation).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 453, CLE = 'fpf-guide-v1';
declarerDefis(SIM_ID, [['ordre', 'Ordre d’introduction'], ['vit', 'Comparer deux réglages du disperseur']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = M.PARC, V_PARC = M.parcV();
const avant = idx => M.fabriquer(M.BONNE_FAB.slice(0, idx));
const S_POUDRES = avant(5), S_DISP = avant(6), S_FIN = M.fabriquer(M.BONNE_FAB);
const tableFormule = mLot => (<div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt }}>
  <thead><tr>{['constituant', '%', mLot ? `masse (lot de ${mLot} g)` : 'rôle'].map(h => <th key={h} style={{ textAlign: 'left', padding: '3px 8px', borderBottom: `1px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
  <tbody>{M.FORMULE.map(([k, n, p, r]) => <tr key={k}><td style={{ padding: '3px 8px' }}>{n}</td><td style={{ padding: '3px 8px' }}>{nb(p, 1)}</td><td style={{ padding: '3px 8px' }}>{mLot ? `${nb(p / 100 * mLot, 1)} g` : r}</td></tr>)}</tbody></table></div>);

export function SimulationFabriquerBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviO, noterO] = useCompteurDefi(), [suiviV, noterV] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, formule: true });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'fiches', titre: 'Fiche technique et fiche de sécurité',
      texte: <>Avant de fabriquer une peinture à l’eau, on rassemble les documents des matières premières. La <strong>fiche technique</strong> (du fournisseur) décrit le produit et son emploi : composition, propriétés, dose conseillée, mode d’incorporation. La <strong>fiche de données de sécurité</strong> (FDS) décrit les dangers, les équipements de protection, le stockage et la conduite à tenir en cas d’accident. On cherche la dose de dispersant à employer pour 100{NB}g de poudres.</>,
      tache: { type: 'qcm', q: 'Dans quel document la trouve-t-on ?', ordreFixe: true, bonne: 2,
        options: ['Dans la fiche de données de sécurité', 'Sur le bon de livraison du fournisseur', 'Dans la fiche technique du dispersant', 'Dans le cahier des charges du client'],
        expl: 'La dose conseillée et le mode d’emploi sont donnés par la fiche technique. La FDS sert pour la sécurité : pour l’ammoniaque de la formule, elle indique par exemple les pictogrammes, le port de gants et de lunettes et la manipulation sous hotte.',
        indice: 'Lequel des deux documents décrit l’emploi du produit, et lequel ses dangers ?' } },
    { id: 'proportions', titre: 'Les proportions massiques',
      texte: <>La formule est donnée en proportions massiques p (en %). Pour un lot de masse m(lot), la masse de chaque constituant est
        <Formule><mi>m</mi><mo>=</mo><mfrac><mi>p</mi><mn>100</mn></mfrac><mo>×</mo><mi>m</mi><mo>(</mo><mtext>lot</mtext><mo>)</mo></Formule>
        Les 38{NB}% de poudres de la formule se répartissent en {nb(P.pTiO2, 0)}{NB}% de dioxyde de titane TiO₂ et 20{NB}% de carbonate de calcium. On décide de fabriquer un lot <strong>deux fois plus grand</strong> avec la même formule.</>,
      tache: { type: 'qcm', q: 'Que devient la masse de TiO₂ à peser ?', ordreFixe: true, bonne: 3,
        options: ['Elle reste la même, puisque la proportion ne change pas du tout', 'Elle est divisée par deux, car le lot est plus grand', 'Elle double, mais la proportion de TiO₂ double aussi', 'Elle double : elle est proportionnelle à la masse du lot'],
        expl: 'La proportion p est fixée par la formule : elle ne change pas. La masse pesée m = frac(p|100) × m(lot) est proportionnelle à la masse du lot : avec un lot deux fois plus grand, il faut peser deux fois plus de TiO₂, mais aussi deux fois plus de chaque autre constituant.',
        indice: 'La proportion p reste la même ; m(lot) double. Que devient m ?' } },
    { id: 'materiel', titre: 'Choisir l’appareil',
      retenirTitre: 'Proportions massiques', retenir: <><SvgProportions/><ul style={ULS}><li>La somme des proportions vaut 100 %.</li><li>Masse pesée = proportion × masse du lot.</li></ul></>,
      texte: <>Le laboratoire de formulation dispose d’un mélangeur à hélice, d’un <strong>disperseur</strong> (turbine dentée tournant très vite), d’un <strong>émulsionneur</strong> rotor-stator, d’un <strong>malaxeur</strong> pour les pâtes épaisses, d’un <strong>broyeur à billes</strong> et d’une <strong>centrifugeuse</strong>. Il faut incorporer le TiO₂ et la charge (des poudres) dans la phase aqueuse et casser leurs agglomérats.</>,
      tache: { type: 'qcm', q: 'Quel appareil choisir pour cette étape ?', ordreFixe: true, bonne: 0,
        options: ['Le disperseur à turbine dentée', 'L’émulsionneur rotor-stator', 'La centrifugeuse du laboratoire', 'Le mélangeur à hélice lente'],
        expl: 'Le disperseur, à turbine dentée rapide, cisaille la pâte et casse les agglomérats (voir la simulation « Mouiller, disperser, stabiliser une suspension »). L’émulsionneur sert à disperser un liquide dans un autre ; le mélangeur à hélice homogénéise sans cisailler ; le broyeur à billes réduit la taille des grains eux-mêmes, si la finesse ne suffit pas ; la centrifugeuse sépare ou désaère.',
        indice: 'Il faut cisailler fortement une pâte chargée en poudre.' } },
    { id: 'vitesse', titre: 'Régler la vitesse du disperseur',
      texte: <>L’efficacité d’un disperseur dépend de la <strong>vitesse périphérique</strong> v du bord de la turbine, que l’on vise entre 15 et 25{NB}m/s environ :
        <Formule><mi>v</mi><mo>=</mo><mi>π</mi><mo>×</mo><mi>D</mi><mo>×</mo><mi>N</mi></Formule>
        avec D le diamètre de la turbine et N la vitesse de rotation. Avec la turbine actuelle (D = 6,0{NB}cm) réglée à {P.N}{NB}tr/min, la vitesse périphérique est dans la plage visée. On la remplace par une turbine de <strong>plus petit diamètre</strong>, sans toucher à la vitesse de rotation.</>,
      tache: { type: 'qcm', q: 'Que devient la vitesse périphérique ?', ordreFixe: true, bonne: 2,
        options: ['Elle augmente : la petite turbine tourne plus facilement', 'Elle ne change pas : N est le même', 'Elle diminue : v est proportionnelle à D', 'Elle devient nulle tant que la pâte est épaisse'],
        expl: 'v = π × D × N : à N fixé, v est proportionnelle au diamètre D. Le bord d’une turbine plus petite parcourt moins de chemin à chaque tour, donc v diminue. Pour revenir dans la plage visée, on augmente la vitesse de rotation N.',
        indice: 'Dans v = π × D × N, N ne change pas et D diminue : que fait v ?' } },
    { id: 'ordre', titre: 'L’ordre d’introduction : la pâte pigmentaire',
      retenirTitre: 'Vitesse périphérique', retenir: <><SvgVitesse/><ul style={ULS}><li>v = π × D × N, D en m, N en tr/s.</li><li>Trop lent : dispersion inefficace ; trop rapide : échauffement, projections.</li></ul></>,
      texte: <>La fabrication commence par la <strong>pâte pigmentaire</strong> : dans l’eau, on introduit le dispersant et l’antimousse, puis on verse les poudres peu à peu sous agitation, avant la dispersion rapide.</>,
      tache: { type: 'qcm', q: 'Pourquoi mettre le dispersant dans l’eau avant les poudres ?', ordreFixe: true, bonne: 3,
        options: ['Pour que la pâte finale coûte moins cher à produire', 'Parce que le dispersant fait mousser s’il arrive tard', 'Pour colorer l’eau avant les pigments', 'Il mouille et stabilise chaque grain dès son arrivée'],
        expl: 'Les grains doivent être mouillés et stabilisés au fur et à mesure qu’ils sont séparés ; sinon ils restent en grumeaux ou se ré-agglomèrent. L’antimousse est mis avant l’agitation rapide, qui entraîne de l’air.',
        indice: 'Que deviendraient les grains de poudre arrivant dans une eau sans dispersant ?' } },
    { id: 'pate', titre: 'Une pâte assez épaisse',
      texte: <>Pendant la dispersion, la pâte doit rester assez visqueuse : la turbine crée alors un écoulement en « beignet » (on voit la surface s’enrouler autour de l’arbre, sans éclaboussure). Un opérateur a mis toute l’eau de la formule dès le début : la pâte, trop fluide, éclabousse et la finesse diminue très lentement.</>,
      tache: { type: 'qcm', q: 'Pourquoi la dispersion est-elle moins efficace ?', ordreFixe: true, bonne: 1,
        options: ['L’eau en excès dissout une partie des pigments', 'Une pâte fluide transmet mal le cisaillement', 'La turbine tourne moins vite dans un liquide fluide', 'Le dispersant ne marche que sans eau'],
        expl: 'C’est la viscosité de la pâte qui transmet les efforts de cisaillement aux agglomérats : une pâte trop fluide est seulement brassée. On disperse donc dans une partie de l’eau, puis on ajoute le reste (avec le liant) à l’étape suivante, appelée dilution.',
        indice: 'Qu’est-ce qui transmet l’effort de la turbine jusqu’aux grains ?' } },
    { id: 'finesse', titre: 'Contrôle en cours : la finesse',
      retenirTitre: 'Ordre d’introduction', retenir: <><SvgOrdre/><ul style={ULS}><li>Dispersant et antimousse avant les poudres.</li><li>Dispersion rapide, puis latex à vitesse lente.</li></ul></>,
      texte: <>Avant de passer à la suite, on contrôle la <strong>finesse de dispersion</strong> avec une jauge de finesse : on étale la pâte dans un sillon de profondeur décroissante, et on lit la profondeur où les grains apparaissent. Spécification : 25{NB}µm au plus. Après 20 minutes à {nb(V_PARC, 1)}{NB}m/s, la jauge ci-contre est lue.</>,
      tache: { type: 'qcm', q: 'Que décider ?', ordreFixe: true, bonne: 2,
        options: ['Disperser encore 20 minutes par précaution', 'Passer au broyeur à billes, la finesse est insuffisante', 'Passer à la suite : la finesse est conforme', 'Recommencer toute la pâte pigmentaire'],
        expl: `La finesse lue (≈ ${nb(S_DISP.finesse, 0)} µm) respecte la spécification (≤ 25 µm) : on peut passer à la dilution. Disperser plus longtemps ferait perdre du temps et chaufferait la pâte ; le broyeur à billes ne sert que si la finesse reste insuffisante.`,
        indice: 'Comparez la valeur lue à la spécification.' } },
    { id: 'liant', titre: 'Ajouter le liant',
      texte: <>On ajoute maintenant le liant, un latex acrylique (dispersion de particules de polymère dans l’eau), puis le reste de l’eau, le coalescent et le biocide. On baisse la vitesse du disperseur vers 1{NB}000{NB}tr/min.</>,
      tache: { type: 'qcm', q: 'Pourquoi baisser la vitesse après l’ajout du latex ?', ordreFixe: true, bonne: 0,
        options: ['Un fort cisaillement ferait coaguler le latex', 'Le latex mousse beaucoup moins à grande vitesse', 'Le latex ne se mélange bien qu’à vitesse lente', 'Pour faire remonter la finesse de la pâte'],
        expl: 'Les particules de latex sont stabilisées pour rester séparées, mais un cisaillement intense les fait coaguler : il apparaît des grains, et la peinture est perdue. On les incorpore donc à vitesse lente, après la dispersion des poudres.',
        indice: 'Que risquent des particules de polymère soumises à un cisaillement très fort ?' } },
    { id: 'ph', titre: 'Conditions opératoires : pH et viscosité',
      texte: <>On ajuste ensuite le pH avec un peu d’ammoniaque, sous hotte (gants et lunettes, d’après la FDS) : la spécification est un pH entre 8,5 et 9,5, où le latex et le dispersant sont stables. Puis on ajoute l’épaississant et on contrôle la viscosité au viscosimètre (spécification fictive : 2{NB}500 à 4{NB}500{NB}mPa·s). On mesure 1{NB}800{NB}mPa·s.</>,
      tache: { type: 'qcm', q: 'Que faire ?', ordreFixe: true, bonne: 3,
        options: ['Ajouter de l’eau pour diluer la peinture', 'Disperser à grande vitesse pour épaissir la peinture', 'Rien : 1 800 mPa·s est assez proche', 'Ajouter un peu d’épaississant et recontrôler'],
        expl: 'La viscosité est trop basse : on ajoute progressivement de l’épaississant sous agitation lente, puis on mesure à nouveau. On corrige toujours par petites quantités, en notant chaque ajout sur la fiche. Une agitation rapide ferait coaguler le latex.',
        indice: 'La valeur est-elle dans la spécification ? Quel constituant règle la viscosité ?' } },
    { id: 'fiche', titre: 'Rédiger la fiche de fabrication',
      retenirTitre: 'Contrôles en cours de fabrication', retenir: <><SvgControles/><ul style={ULS}><li>On contrôle à chaque étape clé : finesse, pH, viscosité.</li><li>Hors spécification : corriger, puis recontrôler.</li></ul></>,
      texte: <>Un collègue a rédigé une fiche : formule, masses à peser, appareils et ordre d’introduction, avec les vitesses et les durées. Elle doit permettre à n’importe quel opérateur de refaire le même lot.</>,
      tache: { type: 'qcm', q: 'Que manque-t-il d’essentiel à cette fiche ?', ordreFixe: true, bonne: 1,
        options: ['Le nom et la signature du collègue qui l’a écrite', 'Les contrôles en cours et leurs spécifications', 'Le prix de chaque matière première', 'La couleur des récipients de pesée'],
        expl: 'Sans les contrôles (finesse, pH, viscosité) et leurs spécifications, l’opérateur ne sait pas quand passer à l’étape suivante ni si le lot est conforme. Une fiche complète indique aussi la sécurité (EPI, hotte) et les températures.',
        indice: 'Comment l’opérateur saura-t-il que chaque étape est réussie ?' } },
    { id: 'creme', titre: 'Une autre fabrication : la crème',
      retenirTitre: 'Fiche de fabrication', retenir: <><SvgFiche/><ul style={ULS}><li>Tout ce qu’il faut pour refaire le même lot.</li><li>Sans contrôles ni spécifications, la fiche est incomplète.</li></ul></>,
      texte: <>Pour une crème H/E, on chauffe séparément la phase aqueuse et la phase grasse vers 75{NB}°C (les cires doivent être fondues), on verse la phase grasse dans la phase aqueuse sous émulsionneur, puis on refroidit sous agitation lente (voir les simulations sur les émulsions). La formule contient un parfum et une vitamine sensibles à la chaleur.</>,
      tache: { type: 'qcm', q: 'Quand les ajouter ?', ordreFixe: true, bonne: 2,
        options: ['Dans la phase grasse, avant de chauffer', 'Dans la phase aqueuse, à 75 °C', 'En fin de refroidissement, sous 40 °C', 'Après une nuit au repos, sans agitation'],
        expl: 'Les ingrédients volatils ou sensibles à la chaleur s’ajoutent en fin de fabrication, à basse température (souvent sous 40 °C), sous agitation lente pour bien les répartir. La température fait partie des conditions opératoires à écrire sur la fiche.',
        indice: 'Qu’arrive-t-il à un parfum ou une vitamine chauffés à 75 °C ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Choisir l’appareil', retenir: <><SvgAppareils/><ul style={ULS}><li>Chaque opération a son appareil.</li><li>Disperseur pour les poudres, émulsionneur pour les émulsions.</li></ul></>,
      texte: <>Vous savez exploiter les fiches techniques et de sécurité, calculer les masses à peser, choisir l’appareil et le régler (vitesse périphérique), fixer l’ordre d’introduction et les conditions opératoires, contrôler en cours de fabrication et rédiger une fiche de fabrication. En exploration, fabriquez vous-même la peinture : choisissez l’ordre, la vitesse, la durée, et contrôlez.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration : fabriquer la peinture ----------
  const [etapes, setEtapes] = useState([]), [N, setN] = useState(1000), [tourne, setTourne] = useState(false), [touche, setTouche] = useState(false), [controle, setControle] = useState(null);
  const S = M.fabriquer(etapes), B = M.bilan(S);
  const ajouter = k => { arreterDemo(); setTouche(true); setControle(null); setEtapes(e => [...e, { a: 'add', k }]); };
  const disperser = min => {
    arreterDemo(); setTouche(true); setControle(null); setEtapes(e => [...e, { a: 'disp', N, min }]);
    if (!reduitMvt()) { setTourne(true); setTimeout(() => setTourne(false), 1400); }
  };
  const minuteurs = useRef([]);
  const arreterDemo = () => { minuteurs.current.forEach(clearTimeout); minuteurs.current = []; };
  useEffect(() => arreterDemo, []);
  const demo = () => {
    arreterDemo(); setTouche(true); setControle(null); setEtapes([]);
    const pas = reduitMvt() ? 150 : 900;
    M.BONNE_FAB.forEach((e, i) => minuteurs.current.push(setTimeout(() => {
      setEtapes(x => [...x, e]);
      if (e.a === 'disp') { setN(e.N); if (!reduitMvt()) { setTourne(true); minuteurs.current.push(setTimeout(() => setTourne(false), pas - 100)); } }
      if (i === M.BONNE_FAB.length - 1) setControle('finesse');
    }, pas * (i + 1))));
  };
  const vEx = M.vitessePeripherique(M.D_TURBINE, N);
  const journal = etapes.map((e, i) => <li key={i}>{e.a === 'add' ? `Ajouter : ${M.NOMS[e.k]}` : `Disperser ${e.min} min à ${e.N} tr/min (v ≈ ${nb(M.vitessePeripherique(M.D_TURBINE, e.N), 1)} m/s)`}</li>);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('ordre'), [defi, setDefi] = useState(null);
  // défi « vitesse » : deux réglages, même N (le diamètre décide) ou même D (la vitesse de rotation décide) ; réponse par comparaison
  const tirageReglages = r => {
    const pick = t => t[Math.floor(r() * t.length) % t.length];
    const type = r() < 0.5 ? 'D' : 'N';
    let A, B;
    if (type === 'D') { const Da = pick([4, 5, 6, 8]), Db = pick([4, 5, 6, 8].filter(v => v !== Da)), N = pick([4500, 6000, 7500]); A = { Dcm: Da, N }; B = { Dcm: Db, N }; }
    else { const D = pick([4, 5, 6, 8]), Na = pick([3000, 4500, 6000, 7500]), Nb = pick([3000, 4500, 6000, 7500].filter(v => v !== Na)); A = { Dcm: D, N: Na }; B = { Dcm: D, N: Nb }; }
    const bonne = type === 'D' ? (A.Dcm > B.Dcm ? 'A' : 'B') : (A.N > B.N ? 'A' : 'B');
    return { type, A, B, bonne };
  };
  const nouveauDefi = ty => { const r = M.hasard(); setDefi(ty === 'ordre' ? { genre: 'ordre', d: M.tirageOrdre(r), choix: null, verifie: false } : { genre: 'vit', d: tirageReglages(r), choix: null, verifie: false }); };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    if (defi.genre === 'ordre') {
      const ok = defi.choix === defi.d.bonne, msg = defi.choix == null ? 'Choisissez un ordre.' : ok ? '✓ Bon ordre de fabrication.' : 'Repérez ce qui doit précéder quoi : agents de mouillage et antimousse avant l’agitation, constituants sensibles (latex, parfum, actif) au moment le plus doux.';
      setDefi(x => ({ ...x, verifie: true, ok, msg })); if (defi.choix != null) noterO(ok); return;
    }
    const d = defi.d, ok = defi.choix === d.bonne;
    const regle = d.type === 'D' ? 'Même vitesse de rotation : v = π × D × N est proportionnelle au diamètre, donc la plus grande turbine a la plus grande vitesse périphérique.' : 'Même turbine : v = π × D × N est proportionnelle à la vitesse de rotation, donc le réglage le plus rapide a la plus grande vitesse périphérique.';
    const msg = defi.choix == null ? 'Choisissez un réglage.' : ok ? `✓ Juste : le réglage ${d.bonne} donne la plus grande vitesse périphérique.` : regle;
    setDefi(x => ({ ...x, verifie: true, ok, msg })); if (defi.choix != null) noterV(ok);
  };
  const dd = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['ordre', 'Ordre d’introduction'], ['vit', 'Comparer deux réglages du disperseur']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'ordre' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel ordre de fabrication pour un(e) {M.ORDRES[dd.k].titre} ?</div>
      <div role="radiogroup" style={{ display: 'grid', gap: 6 }}>{dd.opts.map(o => <button key={o} type="button" role="radio" aria-checked={defi.choix === o} onClick={() => setDefi(x => ({ ...x, choix: o, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === o, BLEU), textAlign: 'left', minHeight: 44, whiteSpace: 'normal', lineHeight: 1.45 }}>{o}</button>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Ce qui mouille, disperse ou évite la mousse vient avant l’agitation forte ; ce qui est fragile (latex, parfum, actif, épaississant à neutraliser) vient au moment le plus doux ou en dernier.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel réglage donne la plus grande vitesse périphérique ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On compare deux réglages d’un disperseur. Réglage A : turbine de diamètre <strong>D = {dd.A.Dcm}{NB}cm</strong>, <strong>N = {dd.A.N}{NB}tr/min</strong>. Réglage B : turbine de <strong>D = {dd.B.Dcm}{NB}cm</strong>, <strong>N = {dd.B.N}{NB}tr/min</strong>. Lequel donne la plus grande vitesse périphérique ? Comparez, sans calculer.</div>
      <div role="radiogroup" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{['A', 'B'].map(k => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => setDefi(x => ({ ...x, choix: k, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === k, BLEU), minHeight: 44, minWidth: 110 }}>Réglage {k}</button>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>v = π × D × N : v est proportionnelle à D et à N. Regardez ce qui change entre les deux réglages, le diamètre ou la vitesse de rotation.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.choix != null} key={defi.msg}>
      {defi.genre === 'ordre' ? <>Bon ordre : <strong>{dd.bonne}</strong>.</> : <>v = π × D × N est proportionnelle à D et à N : c’est le réglage <strong>{dd.bonne}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'ordre' ? <SvgAppareils/> : <Cuve S={S_DISP} N={dd.A.N} tourne={!reduitMvt()} etroit={etroit} cacheV titre="Un disperseur en marche"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Formule fictive</strong> d’une peinture à l’eau d’intérieur, aux proportions d’ordre de grandeur réaliste ; spécifications (finesse ≤ 25 µm, pH 8,5 à 9,5, viscosité 2 500 à 4 500 mPa·s) choisies pour l’exemple : chaque fabricant fixe les siennes.</li>
      <li><strong>Règles de bonne pratique</strong> modélisées : dispersant avant les poudres, antimousse avant l’agitation rapide, dispersion à une vitesse périphérique de 15 à 25 m/s (ordre de grandeur usuel pour une turbine dentée), latex ajouté après la dispersion et à vitesse lente, pH et épaississant en fin, contrôles à chaque étape.</li>
      <li><strong>Finesse</strong> : diminue vers 15 µm avec un temps caractéristique de 5 min dans la bonne plage de vitesse (valeurs choisies) ; la viscosité et le pH suivent des règles simplifiées. Une pâte trop fluide n’est pas modélisée en exploration.</li>
      <li>Un disperseur casse les agglomérats mais ne réduit pas la taille des grains élémentaires : c’est le rôle d’un broyeur (voir « Mouiller, disperser, stabiliser une suspension »).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Versez les poudres avant le dispersant : que montre la jauge de finesse ?</li>
        <li>Dispersez à 4 000 tr/min au lieu de 6 000 : combien de temps faut-il pour descendre sous 25 µm ?</li>
        <li>Ajoutez le latex, puis remontez à 6 000 tr/min : que se passe-t-il ?</li>
        <li>Oubliez l’ammoniaque : quel contrôle le détecte ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>m = frac(p|100) × m(lot) ; v = π × D × N (D en m, N en tr/s).</li>
        <li>Dispersant et antimousse avant les poudres ; latex après la dispersion, à vitesse lente.</li>
        <li>Contrôles en cours : finesse, pH, viscosité ; une fiche de fabrication complète permet de refaire le lot.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'fiches' || idE === 'proportions') return <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Formule de la peinture (proportions massiques)</div>{tableFormule(0)}</div>;
    if (idE === 'materiel') return <Cuve S={S_POUDRES} N={0} etroit={etroit} titre="Les poudres sont dans la cuve"/>;
    if (idE === 'vitesse' || idE === 'ordre' || idE === 'pate') return <Cuve S={idE === 'ordre' ? avant(4) : S_POUDRES} N={P.N} tourne={!reduitMvt()} etroit={etroit} cacheV={idE === 'vitesse'}/>;
    if (idE === 'finesse') return <Jauge finesse={S_DISP.finesse} etroit={etroit}/>;
    if (idE === 'liant') return <Cuve S={avant(9)} N={1000} tourne={!reduitMvt()} etroit={etroit}/>;
    if (idE === 'ph') return <Cuve S={S_FIN} N={1000} tourne={!reduitMvt()} etroit={etroit}/>;
    if (idE === 'fiche') return <SvgOrdre/>;
    if (idE === 'creme') return <SvgAppareils/>;
    return <SvgFiche/>;
  };

  const exploration = (
    <div className="fpf-ex">
      <div className="fpf-duo">
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <Cuve S={S} N={N} tourne={tourne} etroit={etroit}/>
          <div style={{ display: 'grid', gap: 6, padding: '8px 10px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <label style={{ display: 'block' }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Vitesse du disperseur : {N}{NB}tr/min (v ≈ {nb(vEx, 1)}{NB}m/s)</span>
              <input type="range" min={500} max={9000} step={500} value={N} aria-label="Vitesse de rotation du disperseur en tours par minute" onChange={ev => { setTouche(true); setN(Number(ev.target.value)); }} style={{ width: '100%', minHeight: 32 }}/></label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {[1, 5, 10].map(m => <button key={m} type="button" disabled={!S.dans.length} onClick={() => disperser(m)} className={!touche && m === 5 ? 'fpf-pulse-btn' : undefined} style={styleBouton(m === 5, BLEU)}>Agiter {m}{NB}min</button>)}
            </div>
          </div>
          <div style={styleBoite}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Ajouter un constituant (dans l’ordre de votre choix)</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{M.FORMULE.map(([k]) => <button key={k} type="button" disabled={S.dans.includes(k)} onClick={() => ajouter(k)} style={stylePetitBouton(false)}>{M.COURTS[k]}</button>)}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={styleBoite}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Contrôles en cours</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 0' }}>
              {[['finesse', 'Jauge de finesse'], ['visco', 'Viscosité'], ['pH', 'pH']].map(([k, l]) => <button key={k} type="button" disabled={!S.dans.length} onClick={() => setControle(k)} style={stylePetitBouton(controle === k, BLEU)}>{l}</button>)}
            </div>
            {controle === 'finesse' && <Jauge finesse={S.finesse} etroit={etroit} titre=""/>}
            {controle === 'visco' && <div role="status" style={{ fontSize: 14.5, color: KIT.txt }}>Viscosité : <strong>{nb(S.viscosite, 0)}{NB}mPa·s</strong> (spécification 2{NB}500 à 4{NB}500)</div>}
            {controle === 'pH' && <div role="status" style={{ fontSize: 14.5, color: KIT.txt }}>pH : <strong>{nb(S.pH, 1)}</strong> (spécification 8,5 à 9,5)</div>}
          </div>
          <div style={styleBoite}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Ma fiche de fabrication</div>
            {etapes.length ? <ol style={{ margin: '6px 0 0', paddingLeft: 22, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>{journal}</ol> : <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 4 }}>Vide : commencez par ajouter un constituant.</div>}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              <button type="button" onClick={() => { arreterDemo(); setEtapes([]); setControle(null); }} style={styleBouton(false)}><Pic n="refresh"/>Recommencer</button>
              <button type="button" onClick={demo} style={styleBouton(false, BLEU)}>▶ Voir une bonne fabrication</button>
            </div>
          </div>
          <div role="status" style={{ ...styleBoite, fontSize: 14, color: KIT.txt }}>
            <div style={{ fontWeight: 700 }}>Le lot</div>
            {B.ok ? <div style={{ color: '#15803d', fontWeight: 700, marginTop: 4 }}>✓ Lot conforme : tous les constituants, bonnes conditions, contrôles dans les spécifications.</div>
              : <ul style={{ margin: '4px 0 0', paddingLeft: 18, lineHeight: 1.5 }}>{B.defauts.map(d => <li key={d}>{d}</li>)}</ul>}
          </div>
          <div style={styleBoite}><Section titre="Formule (lot de 2 000 g)" ouvert={ouv.formule} onBascule={() => setOuv(x => ({ ...x, formule: !x.formule }))}>{tableFormule(2000)}</Section></div>
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Ajoutez les constituants un à un, réglez la vitesse, agitez, contrôlez : la fiche s’écrit toute seule.</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .fpf-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .fpf-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .fpf-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .fpf-duo { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } }
        .fpf-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes fpfd { from { transform: translateX(0); } to { transform: translateX(18px); } } .fpf-dents { animation: fpfd linear infinite; }
        @keyframes fpfb { 0%, 100% { box-shadow: 0 0 0 0 rgba(234,88,12,.55); } 50% { box-shadow: 0 0 0 8px rgba(234,88,12,0); } } .fpf-pulse-btn { animation: fpfb 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .fpf-dents, .fpf-pulse-btn { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Fabriquer un produit formulé : composition, ordre d’introduction, appareils</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>De la formule à la fiche de fabrication : peser, choisir et régler l’appareil, introduire dans le bon ordre, contrôler en cours de fabrication.</div>
      {!enExplore && <div className={`fpf-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'ordre' ? suiviO : suiviV}/></div>}</div> : null}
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
