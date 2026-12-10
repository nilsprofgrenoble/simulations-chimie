import { useState, useMemo, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Formule } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./budgetEtalonnageModele";
import { SvgProtocole, SceneZone, BarreBudget, GrapheDroite, SceneGroupes, SvgCarteZone, SvgCarteCarres, SvgCartePlusGrosse, SvgCarteCommune, SvgCartePrep } from "./budgetEtalonnageScenes";

// ====================================================
// SIM 401 — « Où se cache mon incertitude ? Budget d'un dosage par étalonnage » (BTS Métiers de la Chimie, Mesures et fiabilité).
//  Dosage du fer d'un comprimé (complexe fer(II)–phénanthroline, 510 nm) ; 4 sources : préparations de l'échantillon, droite
//  d'étalonnage, solution mère des étalons, verrerie de dilution. L'élève ne calcule pas : il lit le poids de chaque source, prévoit
//  l'effet d'un changement de protocole (« Et si… ? »), voit 20 groupes virtuels refaire le dosage, puis décide de la conformité.
//  Capacités visées (jamais affichées) : comparer le poids relatif des sources d'erreur pour optimiser un processus de mesure ;
//  identifier les sources d'erreur ; évaluer une incertitude composée à l'aide d'une formule fournie ou d'un logiciel ; associer
//  l'incertitude élargie à un niveau de confiance ; écrire U avec 2 chiffres significatifs ; distinguer erreur systématique et
//  aléatoire ; comparer un résultat à une spécification pour décider.
//  Notations (ordre d'apparition) : m (mg de fer), U (incertitude élargie, mg), A₀, c (mg/L), u (incertitude-type), k, p, n, ν.
//  Modèle et hypothèses : budgetEtalonnageModele.js (tests : budgetEtalonnageModele.test.mjs).
// ====================================================
const SIM_ID = 401, CLE_GUIDE = 'bie-guide-v1';
declarerDefis(SIM_ID, [['principal', 'Atteindre l’incertitude demandée au moindre effort']]);
const NB = M.NB, nb = M.nbf, COUL = M.COUL;
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const VIDE = { etape: 0, reps: {}, verifs: {} };
const DEF = { p: 1, n: 6, pipette: 'graduee', mere: 'pesee', k: 'deux' };
const fmtU = B => M.ecrire(B.m, B.U);
const mg = v => `${nb(v, 2)}${NB}mg`;

// ---------- formules (MathML) ----------
const mi = t => <mi>{t}</mi>;
const fr = (a, b) => <mfrac><mrow>{a}</mrow><mrow>{b}</mrow></mfrac>;
const carre = x => <msup><mrow>{x}</mrow><mn>2</mn></msup>;
const urel = id => <msub><mi>u</mi><mtext>r,{id}</mtext></msub>;          // incertitude RELATIVE d'une source (sans unité)
const uabs = id => <><msub><mi>u</mi><mtext>{id}</mtext></msub><mo stretchy="false">(</mo><msub><mi>c</mi><mn>0</mn></msub><mo stretchy="false">)</mo></>;   // incertitude sur c₀, en mg/L
const c0 = <msub><mi>c</mi><mn>0</mn></msub>;
const F_COMPOSEE = <Formule>{carre(<><mo>(</mo>{fr(<><mi>u</mi><mo>(</mo><mi>m</mi><mo>)</mo></>, mi('m'))}<mo>)</mo></>)}<mo>=</mo>{carre(urel('éch'))}<mo>+</mo>{carre(urel('droite'))}<mo>+</mo>{carre(urel('mère'))}<mo>+</mo>{carre(urel('dil'))}</Formule>;
const F_ELARGIE = <Formule><mi>U</mi><mo>=</mo><mi>k</mi><mo>×</mo><mi>u</mi><mo>(</mo><mi>m</mi><mo>)</mo></Formule>;
const F_DROITE = <Formule>{uabs('droite')}<mo>=</mo>{fr(mi('s'), mi('a'))}<msqrt><mrow>{fr(<mn>1</mn>, mi('n'))}<mo>+</mo>{fr(carre(<><mo>(</mo>{c0}<mo>−</mo><mover><mi>c</mi><mo>¯</mo></mover><mo>)</mo></>), <msub><mi>S</mi><mtext>xx</mtext></msub>)}</mrow></msqrt></Formule>;
const F_DROITE_R = <Formule>{urel('droite')}<mo>=</mo>{fr(uabs('droite'), c0)}</Formule>;
const F_ECH = <Formule>{uabs('éch')}<mo>=</mo>{fr(mi('s'), <><mi>a</mi><msqrt><mi>p</mi></msqrt></>)}</Formule>;
const F_ECH_R = <Formule>{urel('éch')}<mo>=</mo>{fr(uabs('éch'), c0)}</Formule>;

// ---------- choix « Et si… ? » ----------
const CHOIX = [
  { cle: 'p', lib: 'Préparations de l’échantillon', opts: [[1, '1'], [2, '2'], [3, '3']], couleur: COUL.ech },
  { cle: 'n', lib: 'Nombre d’étalons', opts: [[4, '4'], [6, '6'], [8, '8']], couleur: COUL.droite },
  { cle: 'mere', lib: 'Solution mère des étalons', opts: [['pesee', 'sel de Mohr pesé'], ['certifiee', 'étalon certifié']], couleur: COUL.mere },
  { cle: 'pipette', lib: 'Pipette de 5 mL', opts: [['graduee', 'graduée'], ['jaugee', 'jaugée']], couleur: COUL.dil },
  { cle: 'k', lib: 'Marge à 95 %', opts: [['deux', 'k = 2'], ['student', 'Student']], couleur: '#334155' },
];
function EtSi({ reg, setReg, visibles = CHOIX.map(c => c.cle), base = DEF, B }) {
  return (
    <div data-etsi="1" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 12px' }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt }}>Et si… ? <span style={{ fontWeight: 400, fontSize: 13.5, color: KIT.txt2 }}>changez un choix : tout se recalcule</span></div>
      {CHOIX.filter(c => visibles.includes(c.cle)).map(c => (
        <div key={c.cle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <span style={{ fontSize: 14, color: KIT.txt, display: 'flex', alignItems: 'center', gap: 6 }}><span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 3, background: c.couleur }}/>{c.lib}</span>
          <span role="radiogroup" aria-label={c.lib} style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {c.opts.map(([v, t]) => <button key={String(v)} role="radio" aria-checked={reg[c.cle] === v} data-choix={`${c.cle}:${v}`} onClick={() => setReg(r => ({ ...r, [c.cle]: v }))}
              style={{ minHeight: 36, padding: '4px 11px', borderRadius: 16, fontSize: 13.5, cursor: 'pointer', border: `1.5px solid ${reg[c.cle] === v ? '#0b4f94' : '#cbd5e1'}`, background: reg[c.cle] === v ? '#0b4f94' : '#fff', color: reg[c.cle] === v ? '#fff' : KIT.txt, fontWeight: reg[c.cle] === v ? 700 : 500 }}>{t}</button>)}
          </span>
        </div>))}
      {B && (() => {
        const B0 = M.budget(base);
        const diff = Object.keys(DEF).some(k => reg[k] !== base[k]);
        return diff && <div role="status" style={{ marginTop: 10, fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Marge : <strong>± {nb(B0.U, 2)} → ± {nb(B.U, 2)}{NB}mg</strong>{B.U < B0.U * 0.95 ? ' : nettement mieux.' : B.U > B0.U * 1.05 ? ' : moins bien.' : ' : presque pareil.'}</div>;
      })()}
    </div>);
}

function Resultat({ B }) {
  const e = fmtU(B);
  return (
    <div data-resultat="1" style={{ textAlign: 'center', margin: '4px 0 2px' }}>
      <div style={{ fontSize: 24, fontWeight: 700, color: KIT.txt }}>m = {e.texte.split(' ± ')[0]} <span style={{ color: '#c2410c' }}>± {e.texte.split(' ± ')[1]}</span>{NB}mg</div>
      <div style={{ fontSize: 13.5, color: KIT.txt2 }}>{B.k === 2 ? 'k = 2' : `Student : k = ${nb(B.k, 2)} (ν = ${B.nuEff})`} · niveau de confiance ≈ 95{NB}%</div>
    </div>);
}

export function SimulationBudgetIncertitude() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suivi, noter] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, VIDE);
  const [regG, setRegG] = useEtatPersistant('bie-guide-reglages', DEF);
  const [regE, setRegE] = useState(DEF);
  const [gsG, setGsG] = useState(null), [gsE, setGsE] = useState(null);
  const [commune, setCommune] = useState(false), [communeE, setCommuneE] = useState(false);
  const [bilan, setBilan] = useState(null);
  const [ouv, setOuv] = useState({ calcul: false, essayer: false, retenir: false, hypo: false });
  const [defi, setDefi] = useState(null);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const BG = useMemo(() => M.budget(regG), [regG]), BE = useMemo(() => M.budget(regE), [regE]);
  const B0 = M.budget(DEF), e0 = fmtU(B0);
  const eG = fmtU(BG), decG = M.decision(eG.m, eG.U);

  const ETAPES = [
    { id: 'situation', titre: 'Le comprimé est-il conforme ?',
      texte: <>Une classe dose le fer d’un comprimé de complément alimentaire : le comprimé est dissous dans une fiole de 250{NB}mL, 5{NB}mL sont dilués dans une fiole de 100{NB}mL, puis on mesure l’absorbance à 510{NB}nm (complexe rouge-orange du fer avec la phénanthroline). Avec la droite d’étalonnage, la classe trouve <strong>m = {mg(B0.m)}</strong> de fer. Le fabricant (situation fictive) accepte les comprimés qui contiennent entre <strong>{nb(M.SPEC.min, 1)} et {nb(M.SPEC.max, 1)}{NB}mg</strong>.</>,
      tache: { type: 'qcm', q: 'Peut-on déjà dire que ce comprimé est conforme ?', ordreFixe: true, bonne: 2,
        options: ['Oui : 13,50 mg est entre 13,3 et 14,7 mg, donc dans la zone tolérée', 'Non : 13,50 mg est loin de la valeur de l’étiquette, qui annonce 14 mg par comprimé', 'Pas encore : il faut savoir de combien le résultat peut s’écarter du vrai', 'Oui, à condition d’arrondir à 14 mg le résultat du dosage'],
        expl: 'Un résultat de mesure n’est jamais exact. Tant qu’on ne connaît pas son incertitude, on ne sait pas si la valeur vraie peut être sous 13,3 mg.',
        indice: 'Si l’on refaisait le dosage, retrouverait-on exactement 13,50 mg ?' } },
    { id: 'sources', titre: 'D’où peuvent venir les erreurs ?',
      texte: <>Le schéma montre les <strong>quatre sources</strong> retenues : les préparations de l’échantillon (prise d’essai, dilution, mesure), la droite d’étalonnage (les points ne sont pas parfaitement alignés), la solution mère qui a servi à préparer tous les étalons, et la verrerie de dilution (fioles, pipette).</>,
      tache: { type: 'qcm', q: 'Laquelle de ces erreurs ne fausse PAS le résultat ?', ordreFixe: true, bonne: 3,
        options: ['La solution mère est un peu moins concentrée qu’on ne le croit : tous les étalons sont décalés', 'La pipette de 5 mL délivre en réalité 4,97 mL à chaque prélèvement', 'Les points des étalons s’écartent un peu de la droite d’étalonnage', 'Le spectrophotomètre est réglé à 508 nm au lieu de 510 nm, pour tous les points'],
        expl: 'Un même réglage pour les étalons et l’échantillon change la pente de la droite, mais l’échantillon est lu sur cette même droite : l’effet s’annule (tant que la loi de Beer-Lambert reste vérifiée). C’est tout l’intérêt de l’étalonnage.',
        indice: 'Cherchez l’erreur qui touche de la même façon les étalons ET l’échantillon : la lecture sur la droite la compense.' } },
    { id: 'zone', titre: 'Un résultat, c’est une valeur et une zone',
      texte: <>La simulation fait le calcul pour vous. Le résultat s’écrit <strong>m = {e0.texte}{NB}mg</strong> : U est l’<strong>incertitude élargie</strong> (en mg). La barre orange montre la zone de m − U à m + U.</>,
      tache: { type: 'qcm', q: `Que veut dire « m = ${e0.texte} mg » ?`, ordreFixe: true, bonne: 1,
        options: [`La masse vraie est à coup sûr entre ${nb(B0.m - B0.U, 2)} et ${nb(B0.m + B0.U, 2)} mg`, `La masse vraie est très probablement (environ 95 % de confiance) entre ${nb(B0.m - B0.U, 2)} et ${nb(B0.m + B0.U, 2)} mg`, 'Le résultat 13,50 mg est certainement faux, d’au moins 0,29 mg par rapport à la valeur vraie', 'Toutes les mesures faites par les groupes de la classe sont comprises entre ces deux valeurs, sans exception, quelle que soit la préparation'],
        expl: 'L’incertitude élargie définit une zone associée à un niveau de confiance (ici environ 95 %). Ce n’est ni une certitude, ni une erreur connue.',
        indice: 'Une incertitude n’est pas une erreur connue (sinon on la corrigerait). Que garantit un niveau de confiance de 95 % ?' } },
    { id: 'budget', titre: 'Où se cache le doute ?',
      retenirTitre: 'Un résultat = une valeur et une zone', retenir: <><SvgCarteZone/><ul style={ULS}><li>On écrit m ± U avec l’unité, U arrondie à <strong>2 chiffres significatifs</strong> et m au même rang.</li><li>La zone contient la valeur vraie avec un niveau de confiance annoncé (souvent ≈ 95 %).</li></ul></>,
      texte: <>La barre découpe l’incertitude selon les quatre sources : chaque morceau est la <strong>part</strong> de la source dans le total.</>,
      tache: { type: 'qcm', q: 'Quelle source pèse le plus dans cette analyse ?', ordreFixe: true, bonne: 0,
        options: ['L’unique préparation de l’échantillon', 'La droite d’étalonnage tracée avec les étalons', 'La solution mère des étalons', 'La verrerie jaugée utilisée pour les dilutions'],
        expl: `La préparation unique de l’échantillon représente environ ${Math.round(B0.comps[0].part * 100)} % du total : c’est elle qu’il faudra soigner en priorité.`,
        indice: 'Lisez la largeur des morceaux colorés de la barre.' } },
    { id: 'carres', titre: 'Les incertitudes ne s’additionnent pas simplement',
      texte: <>En valeur relative (u divisé par m), les quatre sources valent : {B0.comps.map((c, i) => <span key={c.id}>{i ? ' ; ' : ''}{c.nom.toLowerCase()} {nb(c.urel * 100, 2)}{NB}%</span>)}. Leur somme ferait {nb(B0.comps.reduce((t, c) => t + c.urel, 0) * 100, 2)}{NB}%, mais l’incertitude composée ne vaut que <strong>{nb(B0.urel * 100, 2)}{NB}%</strong>. La relation (fournie) utilisée par la simulation, où u<sub>r</sub> désigne l’incertitude relative d’une source (sans unité, comme u(m) divisée par m), est :{F_COMPOSEE}</>,
      tache: { type: 'qcm', q: 'Pourquoi le total est-il plus petit que la somme ?', ordreFixe: true, bonne: 2,
        options: ['Parce que la simulation arrondit les valeurs avant de les additionner dans le total', 'Parce que les sources les plus petites sont négligées, ce qui diminue l’incertitude totale', 'Parce que des erreurs indépendantes se compensent en partie : on additionne leurs carrés', 'Parce que la solution mère compte en moins dans le calcul du budget'],
        expl: 'Des erreurs indépendantes ont peu de chances de tomber toutes du même côté en même temps. On additionne les carrés : la plus grosse source domine nettement le total.',
        indice: 'Regardez la relation : ce sont des carrés qui s’ajoutent sous une racine.' } },
    { id: 'prep', titre: 'Et si l’on répétait la préparation ?',
      retenirTitre: 'Les incertitudes s’ajoutent en carrés', retenir: <><SvgCarteCarres/><ul style={ULS}><li>Sources indépendantes : on additionne les <strong>carrés</strong> des incertitudes relatives (relation fournie).</li><li>La plus grosse source pèse bien plus que sa simple valeur.</li></ul></>,
      texte: <>Dans le panneau « Et si… ? », passez à <strong>3 préparations</strong> de l’échantillon et regardez la zone et la barre. Attention : c’est une <strong>prévision</strong> statistique (ce qu’on gagne en moyenne), pas la valeur des prochaines mesures.</>,
      tache: { type: 'qcm', q: 'Concrètement, que doit faire la classe pour « 3 préparations » ?', ordreFixe: true, bonne: 1, bloque: regG.p !== 3 ? 'Choisissez d’abord « 3 » pour les préparations de l’échantillon.' : null,
        options: ['Mesurer 3 fois de suite la même cuve avec la même solution', 'Refaire 3 fois la prise d’essai, la dilution et la mesure', 'Préparer 3 fois plus d’étalons pour la droite d’étalonnage', 'Dissoudre 3 comprimés dans la même fiole, puis doser'],
        expl: 'Relire la même cuve ne répète que l’affichage de l’appareil. Pour que le gain prévu soit réel, chaque préparation doit être indépendante : nouvelle prise d’essai, nouvelle dilution, cuve vidée et remplie.',
        indice: 'Ce que l’on veut répéter, c’est tout ce qui peut varier d’une préparation à l’autre.' } },
    { id: 'pipette', titre: 'Et si l’on changeait la pipette ?',
      retenirTitre: 'Répéter, c’est tout refaire', retenir: <><SvgCartePrep/><ul style={ULS}><li>Répéter une mesure = refaire <strong>des préparations indépendantes</strong> (prise d’essai, dilution, cuve).</li><li>Le gain prévu sur l’incertitude n’est qu’une moyenne : il ne prédit pas les prochaines valeurs.</li></ul></>,
      texte: <>Gardez 3 préparations et remplacez la pipette graduée de 5{NB}mL par une <strong>pipette jaugée</strong>, deux fois plus précise.</>,
      tache: { type: 'qcm', q: 'La marge change à peine. Pourquoi ?', ordreFixe: true, bonne: 2, bloque: regG.pipette !== 'jaugee' ? 'Choisissez d’abord la pipette jaugée.' : null,
        options: ['La pipette jaugée est en réalité moins précise que ne l’indique son fabricant', 'La simulation ne prend pas en compte l’incertitude de la pipette dans le calcul du total', 'La verrerie ne pesait qu’une petite part du total : la diviser par deux change peu', 'Il faudrait aussi changer de spectrophotomètre pour que la marge diminue'],
        expl: 'On additionne des carrés : diviser par deux une petite source ne réduit presque pas le total. Pour gagner, il faut attaquer la plus grosse part.',
        indice: 'Quelle était la part de la verrerie dans la barre avant le changement ?' } },
    { id: 'mere', titre: 'Et si l’on changeait de solution mère ?',
      retenirTitre: 'Agir sur la plus grosse part', retenir: <><SvgCartePlusGrosse/><ul style={ULS}><li>Pour réduire l’incertitude, on agit sur la source qui a la <strong>plus grosse part</strong> du budget.</li><li>Améliorer une petite source coûte du temps pour presque rien.</li></ul></>,
      texte: <>La solution mère est préparée en pesant du sel de Mohr dont la pureté n’est garantie qu’à ± 1{NB}%. Choisissez à la place une <strong>solution étalon certifiée</strong>.</>,
      tache: { type: 'qcm', q: 'Une solution mère un peu trop diluée fausse tous les étalons. Pourquoi ne le voit-on pas sur la droite d’étalonnage ?', ordreFixe: true, bonne: 0, bloque: regG.mere !== 'certifiee' ? 'Choisissez d’abord l’étalon certifié.' : null,
        options: ['Tous les étalons sont décalés ensemble : les points restent alignés, mais la pente est fausse', 'Parce que l’erreur se compense entre les étalons, qui sont décalés en sens opposés', 'Parce que le spectrophotomètre corrige automatiquement l’erreur de concentration de la solution mère', 'On le voit : les points sont plus dispersés autour de la droite'],
        expl: 'Une erreur commune à tous les étalons ne disperse pas les points : elle décale toute la droite. Aucune répétition ne la révèle, seule une référence extérieure (étalon certifié, matériau de référence) la contrôle.',
        indice: 'Si chaque étalon est 1 % trop dilué, de combien chaque point s’écarte-t-il des autres ?' } },
    { id: 'groupes', titre: '20 groupes refont le dosage',
      texte: <>Le panneau « Et si… ? » revient au protocole de départ. La simulation peut faire refaire ce dosage complet par 20 groupes virtuels. Chacun a ses propres erreurs et calcule <strong>sa</strong> zone (k = 2). Elle connaît la valeur vraie, ce qui n’arrive jamais au laboratoire.</>,
      tache: { type: 'qcm', q: 'Sur 20 groupes, combien de zones devraient contenir la valeur vraie, en moyenne ?', ordreFixe: true, bonne: 1, bloque: !gsG || gsG.commune ? 'Cliquez d’abord sur « Faire refaire le dosage par 20 groupes ».' : null,
        options: ['Les 20, toujours : la zone contient toujours la valeur', 'Environ 19 : c’est le sens d’un niveau de confiance de 95 %', 'Environ 10 : une chance sur deux, comme pour une pièce de monnaie', 'Aucune : la valeur vraie est inconnue, donc on ne peut pas le savoir'],
        expl: 'Environ 95 % des zones contiennent la valeur vraie : sur 20 groupes, en moyenne 19. Un tirage donné peut en donner 17 ou 20 ; relancez pour le voir.',
        indice: '95 % de 20, combien cela fait-il ?' } },
    { id: 'commune', titre: 'Même solution mère pour toute la classe',
      texte: <>En TP, toute la classe utilise souvent <strong>la même</strong> solution mère. Cochez « Même solution mère pour toute la classe » et relancez les 20 groupes, plusieurs fois.</>,
      tache: { type: 'qcm', q: 'Que remarque-t-on ?', ordreFixe: true, bonne: 2, bloque: !gsG || !gsG.commune ? 'Cochez « Même solution mère pour toute la classe », puis relancez les 20 groupes.' : null,
        options: ['Les groupes sont plus dispersés qu’avant, car la solution mère varie davantage', 'Toutes les zones contiennent toujours la valeur vraie, puisque tous les groupes partagent la même solution mère', 'Tous les groupes se décalent ensemble : les comparer entre eux ne montre pas cette erreur', 'La solution mère n’a plus aucun effet sur le résultat, car elle est commune'],
        expl: 'L’erreur de la solution mère est commune à toute la classe : c’est une erreur systématique pour la classe. Elle joue sur la justesse, pas sur la fidélité (la dispersion entre groupes).',
        indice: 'Relancez plusieurs fois et regardez où se place le paquet de points par rapport à la ligne pointillée.' } },
    { id: 'student', titre: 'k = 2 ou facteur de Student ?',
      texte: <>Avec k = 2, environ 93{NB}% seulement des groupes virtuels couvrent la valeur vraie (calcul sur 20{NB}000 groupes) : l’écart-type des points autour de la droite est estimé avec seulement 6 étalons. Le <strong>facteur de Student</strong> tient compte de ce petit nombre (ν = degrés de liberté effectifs). Choisissez « Student » dans le panneau.</>,
      tache: { type: 'qcm', q: `Avec Student, k = ${nb(M.budget({ ...DEF, k: 'student' }).k, 2)}. Pourquoi plus que 2 ?`, ordreFixe: true, bonne: 3, bloque: regG.k !== 'student' ? 'Choisissez d’abord « Student » pour la marge.' : null,
        options: ['Parce que le résultat est faux et qu’il faut le corriger', 'Parce que Student vise un niveau de confiance de 99 % au lieu de 95 %', 'Parce que le comprimé est hors fourchette et qu’il faut élargir pour pouvoir le déclarer conforme', 'Parce que la dispersion est estimée sur peu de points : on élargit la zone pour garder 95 %'],
        expl: 'Avec peu de points, l’écart-type est mal connu ; le facteur de Student élargit la zone pour garder un niveau de confiance de 95 %. Avec beaucoup de données, il se rapproche de 2.',
        indice: 'Que se passe-t-il quand on estime une dispersion avec très peu de mesures ?' } },
    { id: 'decision', titre: 'Préparer un protocole qui permet de décider',
      retenirTitre: 'Erreur commune, erreur systématique', retenir: <><SvgCarteCommune/><ul style={ULS}><li>Une erreur commune à toutes les mesures (solution mère, étalon) les <strong>décale toutes</strong> : erreur systématique, elle touche la justesse.</li><li>Seule une référence extérieure (étalon certifié) la contrôle ; la dispersion ne la montre pas.</li></ul></>,
      texte: <>La fourchette du fabricant apparaît en vert. Combinez les choix du panneau (gardez la marge de Student) jusqu’à prévoir une zone <strong>entièrement dans la fourchette</strong>. Il faudra ensuite <strong>refaire réellement</strong> le dosage avec ce protocole : la prévision ne remplace pas la mesure.</>,
      tache: { type: 'action', ok: regG.k === 'student' && decG === 'conforme', consigne: regG.k !== 'student' ? 'Gardez la marge de Student.' : decG === 'conforme' ? null : 'La zone chevauche encore 13,3 mg : changez un autre choix (tous les réglages sont maintenant disponibles).' } },
    { id: 'bilan', titre: 'Bilan : pour mieux faire, il faudrait…',
      texte: <>Avec une seule préparation, la classe ne pouvait pas conclure. Le budget montre où agir : <strong>répéter les préparations</strong> et <strong>utiliser un étalon certifié</strong> ; changer la pipette rapporte peu. Avec la marge de Student, <strong>8 étalons</strong> aident aussi : la dispersion est mieux connue, k diminue. Dans un autre dosage, le classement des sources peut être tout autre : c’est le budget qui le dit.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const ordre = ETAPES.map(e => e.id), vu = id => idx >= ordre.indexOf(id);

  // À l'étape « groupes », le panneau revient au protocole de départ : les groupes refont le dosage de la classe
  useEffect(() => { if (idE === 'groupes') setRegG(DEF); }, [idE]);   // eslint-disable-line react-hooks/exhaustive-deps
  const lancerG = () => setGsG({ gs: M.groupes(20, { ...regG, mereCommune: commune }, Math.floor(Math.random() * 1e9)), commune });
  const lancerE = () => setGsE({ gs: M.groupes(20, { ...regE, mereCommune: communeE }, Math.floor(Math.random() * 1e9)), commune: communeE, reg: { ...regE } });
  const lancer1000 = () => {
    const gs = M.groupes(1000, regE, Math.floor(Math.random() * 1e9));
    setBilan({ part: M.partCouverte(gs), reg: { ...regE } });
  };

  // ---------- défi : atteindre l'incertitude demandée au moindre effort ----------
  const COUTS = { p: { 1: 0, 2: 15, 3: 30 }, n: { 4: -10, 6: 0, 8: 10 }, mere: { pesee: 0, certifiee: 10 }, pipette: { graduee: 0, jaugee: 0 } };
  const cout = r => COUTS.p[r.p] + COUTS.n[r.n] + COUTS.mere[r.mere] + COUTS.pipette[r.pipette];
  const nouveauDefi = () => {
    const fs = [0.7, 0.85, 1, 1.25, 1.5][Math.floor(Math.random() * 5)];
    const s = M.REG.syx * fs;
    const combos = [];
    for (const p of [1, 2, 3]) for (const n of [4, 6, 8]) for (const mere of ['pesee', 'certifiee']) for (const pipette of ['graduee', 'jaugee']) combos.push({ p, n, mere, pipette, k: 'deux' });
    const Uc = r => Math.round(M.budget({ ...r, s }).U * 100) / 100;   // U affichée (2 décimales)
    const uBase = Uc({ p: 1, n: 6, mere: 'pesee', pipette: 'graduee' });
    const ref = combos.filter(r => cout(r) > 0 && Uc(r) < uBase - 0.015);
    const cible = Uc(ref[Math.floor(Math.random() * ref.length)]);
    const ok = combos.filter(r => Uc(r) <= cible);
    const min = Math.min(...ok.map(cout));
    setDefi({ s, fs, cible, min, reg: { p: 1, n: 6, mere: 'pesee', pipette: 'graduee', k: 'deux' }, verifie: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const BD = defi ? M.budget({ ...defi.reg, s: defi.s }) : null;
  const verifierDefi = () => {
    const okU = Math.round(BD.U * 100) / 100 <= defi.cible + 1e-9, c = cout(defi.reg), ok = okU && c === defi.min;
    noter(ok);
    setDefi(d => ({ ...d, verifie: true, ok, msg: ok ? `✓ Bravo : U = ${nb(BD.U, 2)} mg ≤ ${nb(d.cible, 2)} mg avec ${c} min de travail en plus, le minimum possible.`
      : !okU ? `U = ${nb(BD.U, 2)} mg dépasse encore la cible de ${nb(d.cible, 2)} mg : agissez sur la plus grosse part de la barre.`
        : `La cible est atteinte, mais avec ${c} min de travail en plus : on peut y arriver en ${d.min} min. Cherchez quel changement ne sert presque à rien.` }));
  };
  const setRegD = f => setDefi(d => ({ ...d, reg: typeof f === 'function' ? f(d.reg) : f, verifie: false }));

  // ---------- panneaux communs ----------
  const calcul = (
    <Section titre="Voir comment c’est calculé" ouvert={ouv.calcul} onBascule={() => setOuv(o => ({ ...o, calcul: !o.calcul }))}>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <div>Masse de fer : m = c₀ × 20 × 0,250{NB}L, où c₀ (mg/L) est lue sur la droite A = a·c + b à partir de A₀.</div>
        <div style={{ marginTop: 6 }}>Les sources sont comparées en <strong>incertitudes relatives</strong> u<sub>r</sub> (une incertitude divisée par la valeur : un nombre <strong>sans unité</strong>, souvent écrit en %). Comme m = c<sub>0</sub> × F × V, l’incertitude relative de chaque facteur se reporte telle quelle sur m :</div>{F_COMPOSEE}
        <div>Les deux membres sont sans unité. Ensuite u(m) = u<sub>r</sub> × m, en mg.</div>
        <div>Droite (s : écart-type des points autour de la droite, sans unité comme l’absorbance ; a : pente, en L/mg ; c̄ : moyenne des étalons et S<sub>xx</sub> : somme des carrés des écarts des étalons à c̄, en mg/L et (mg/L)²). Le premier résultat est en mg/L ; divisé par c<sub>0</sub>, il devient sans unité :</div>{F_DROITE}{F_DROITE_R}
        <div>Préparations de l’échantillon (p préparations indépendantes), même démarche :</div>{F_ECH}{F_ECH_R}
        <div>Solution mère et verrerie : incertitudes relatives tirées des tolérances (une tolérance en mL divisée par √3 et par le volume en mL), donc déjà sans unité :</div>
        <div>Solution mère : pureté du sel de Mohr ± 1{NB}% (loi rectangulaire), pesée, fioles et pipettes ; étalon certifié : ± 2{NB}mg/L à k = 2 sur 1000{NB}mg/L, puis deux dilutions.</div>
        <div>Verrerie : tolérance de classe A divisée par √3 (loi rectangulaire) pour la fiole de 250{NB}mL (± 0,15{NB}mL), la pipette de 5{NB}mL (graduée ± 0,030{NB}mL, jaugée ± 0,015{NB}mL) et la fiole de 100{NB}mL (± 0,10{NB}mL).</div>
        <div style={{ marginTop: 6 }}>Incertitude élargie :</div>{F_ELARGIE}
        <div>k = 2, ou facteur de Student à 95{NB}% avec ν degrés de liberté effectifs (formule de Welch-Satterthwaite ; la droite et les préparations, estimées avec le même s, ont n − 2 degrés de liberté ; les autres sources sont supposées bien connues).</div>
        <div style={{ marginTop: 6 }}>Valeurs de la classe : s = {nb(M.REG.syx, 4)} ; a = {nb(M.REG.a, 4)}{NB}L/mg ; b = {nb(M.REG.b, 4)} ; A₀ = {nb(M.A0, 3)} ; c₀ = {nb(M.c0De(M.A0), 3)}{NB}mg/L.</div>
        <div style={{ marginTop: 6 }}>Vérification : la formule de la droite retrouve l’exemple corrigé du guide Eurachem/CITAC (dosage du cadmium, u(c₀) = 0,018{NB}mg/L) ; une simulation de 20{NB}000 dosages complets donne la même dispersion que le calcul, à moins de 5{NB}% près.</div>
      </div>
    </Section>);
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Sources indépendantes</strong> : on additionne les carrés des incertitudes relatives. Ce serait faux si deux sources étaient liées (même pipette utilisée pour les étalons et l’échantillon, par exemple).</li>
      <li><strong>Une préparation se disperse comme un étalon</strong> : la dispersion de l’échantillon est estimée par celle des points autour de la droite. Si de vraies répétitions sont faites, il faut comparer leur dispersion à celle-ci : un écart nettement plus grand signale un problème (cuve, bulle, dérive).</li>
      <li><strong>« Et si… ? » est une prévision</strong> : il donne le gain moyen attendu, pas la valeur des prochaines mesures. Pour conclure, il faut refaire le dosage.</li>
      <li><strong>Modèle linéaire valide</strong> : la loi de Beer-Lambert est supposée vérifiée sur la gamme (environ 0,4 à 4{NB}mg/L de fer) ; les résidus doivent être sans tendance.</li>
      <li><strong>Lois de probabilité</strong> : tolérances de verrerie et pureté en loi rectangulaire (u = tolérance divisée par √3) ; dispersions en loi normale. Ce sont des choix usuels, pas des certitudes.</li>
      <li><strong>Hors budget</strong> : dissolution incomplète du comprimé, interférences d’autres espèces, et <strong>variabilité entre comprimés</strong> (c’est la variabilité de fabrication, pas celle de la mesure).</li>
      <li><strong>Valeurs fictives</strong> : la fourchette du fabricant (13,3 à 14,7{NB}mg) et la valeur vraie des groupes virtuels (13,50{NB}mg) sont inventées. Ordres de grandeur réels : complexe à 510{NB}nm, environ 0,2 d’absorbance par mg/L de fer pour 1{NB}cm.</li>
      <li><strong>Décision</strong> : on déclare conforme si toute la zone est dans la fourchette, non conforme si elle est toute dehors ; sinon on ne conclut pas (règle simple de ce site ; les laboratoires suivent une règle de décision convenue avec le client).</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses de travail" ouvert={ouv.hypo} onBascule={() => setOuv(o => ({ ...o, hypo: !o.hypo }))}>{hypotheses}</Section>;
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Quelle est la combinaison la plus simple qui permet de déclarer le comprimé conforme ?</li>
        <li>Avec 3 préparations, quelle source devient la plus grosse ? Que faudrait-il faire ensuite ?</li>
        <li>Passez de 6 à 4 étalons : la droite pèse-t-elle beaucoup plus ? Et le facteur de Student ?</li>
        <li>Lancez 1 000 groupes avec k = 2 puis avec Student : quelle part de zones contient la valeur vraie ?</li>
      </ul>
    </Section>);
  const retenirEx = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un résultat s’écrit m ± U (U à 2 chiffres significatifs) avec un niveau de confiance.</li>
        <li>Les sources indépendantes s’ajoutent en carrés : la plus grosse domine, c’est elle qu’on attaque.</li>
        <li>Répéter = refaire des préparations indépendantes ; une erreur commune (solution mère) ne se voit pas dans la dispersion.</li>
        <li>On ne décide que si toute la zone est d’un côté de la limite.</li>
      </ul>
    </Section>);

  // ---------- scène du guidé ----------
  const visiblesG = ['p', 'pipette', 'mere', 'k', 'n'].filter((c, i) => vu(['prep', 'pipette', 'mere', 'student', 'decision'][i]));
  const BGa = vu('prep') ? BG : B0;   // avant « Et si… ? », la scène montre toujours le protocole de départ
  const sceneGuide = () => (
    <div style={{ display: 'grid', gap: 10 }}>
      {vu('zone') && <div style={{ ...styleBoite, padding: '10px 12px' }}><Resultat B={BGa}/><SceneZone m={BGa.m} U={BGa.U} montreSpec={vu('decision')}/></div>}
      {vu('budget') && <BarreBudget B={BGa}/>}
      {vu('prep') && <EtSi reg={regG} setReg={setRegG} visibles={visiblesG} B={BG}/>}
      {vu('groupes') && <div style={{ ...styleBoite, padding: '10px 12px' }}>
        {vu('commune') && <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}><input type="checkbox" checked={commune} onChange={ev => setCommune(ev.target.checked)} style={{ width: 20, height: 20 }}/>Même solution mère pour toute la classe</label>}
        <button onClick={lancerG} data-lancer="1" style={styleBouton(true, '#334155')}><Pic n="users"/>Faire refaire le dosage par 20 groupes</button>
        {gsG && <div style={{ marginTop: 8 }}><SceneGroupes gs={gsG.gs} titre={gsG.commune ? '20 groupes, même solution mère' : '20 groupes, chacun sa solution mère'}/>
          <div style={{ fontSize: 14, color: KIT.txt, marginTop: 4, textAlign: 'center' }}><strong>{gsG.gs.filter(g => g.couvre).length} zones sur 20</strong> contiennent la valeur vraie.</div></div>}
      </div>}
      <SvgProtocole montre={vu('sources') ? ['ech', 'droite', 'mere', 'dil'] : []} p={regG.p}/>
      {idx === 0 && <GrapheDroite/>}
    </div>);

  // ---------- exploration ----------
  const exploration = (
    <div className="bie-ex">
      <div className="bie-a" style={{ display: 'grid', gap: 10 }}>
        <div style={{ ...styleBoite, padding: '10px 12px' }}><Resultat B={BE}/><SceneZone m={BE.m} U={BE.U} montreSpec/></div>
        <BarreBudget B={BE}/>
      </div>
      <div className="bie-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>Dosage du fer d’un comprimé (droite à 6 étalons, A₀ = {nb(M.A0, 3)}). Changez le protocole : la zone et la barre se recalculent.</div>
        <EtSi reg={regE} setReg={setRegE} B={BE}/>
        <div style={{ ...styleBoite, padding: '10px 12px' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Groupes virtuels (protocole choisi)</div>
          <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}><input type="checkbox" checked={communeE} onChange={ev => setCommuneE(ev.target.checked)} style={{ width: 20, height: 20 }}/>Même solution mère pour toute la classe</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={lancerE} style={styleBouton(true, '#334155')}><Pic n="users"/>20 groupes</button>
            <button onClick={lancer1000} style={styleBouton(false, '#334155')}>1 000 groupes (bilan)</button>
          </div>
          {bilan && <div role="status" style={{ marginTop: 8, fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Sur 1 000 groupes ({bilan.reg.k === 'deux' ? 'k = 2' : 'Student'}, {bilan.reg.p} préparation{bilan.reg.p > 1 ? 's' : ''}, {bilan.reg.n} étalons) : <strong>{nb(bilan.part * 100, 1)}{NB}%</strong> des zones contiennent la valeur vraie.</div>}
        </div>
      </div>
      {gsE && <div className="bie-g"><SceneGroupes gs={gsE.gs} titre={gsE.commune ? '20 groupes, même solution mère' : '20 groupes, chacun sa solution mère'}/></div>}
      <div className="bie-g" style={{ display: 'grid', gap: 10 }}><GrapheDroite/><SvgProtocole p={regE.p}/></div>
    </div>);

  // ---------- défi ----------
  const voletDefi = defi && BD && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : atteindre l’incertitude demandée au moindre effort</div>
    <div style={{ ...lbl, marginBottom: 6 }}>Le client exige <strong>U ≤ {nb(defi.cible, 2)}{NB}mg</strong> (k = 2). {defi.fs === 1 ? 'Le spectrophotomètre est celui de la classe' : defi.fs < 1 ? 'Le spectrophotomètre est plus stable que celui de la classe' : 'Le spectrophotomètre est moins stable que celui de la classe'} (s = {nb(defi.s, 4)}). Chaque changement coûte du temps :</div>
    <ul style={{ ...ULS, fontSize: 14, marginBottom: 8 }}><li>une préparation de plus : 15{NB}min ;</li><li>4 étalons au lieu de 6 : 10{NB}min de moins ; 8 étalons : 10{NB}min de plus ;</li><li>étalon certifié (deux dilutions) : 10{NB}min ;</li><li>pipette jaugée : 0{NB}min.</li></ul>
    <div style={{ ...lbl, marginBottom: 8 }}>Trouvez un protocole qui atteint la cible avec <strong>le moins de temps en plus</strong>.</div>
    <EtSi reg={defi.reg} setReg={setRegD} visibles={['p', 'n', 'mere', 'pipette']}/>
    <div role="status" style={{ marginTop: 8, fontSize: 15, color: KIT.txt }}>U = <strong>{nb(BD.U, 2)}{NB}mg</strong> ; temps en plus : <strong>{cout(defi.reg) > 0 ? '+' : ''}{cout(defi.reg)}{NB}min</strong></div>
    <IndiceDefi>Regardez la barre : agissez d’abord sur la plus grosse part. Un changement qui ne réduit presque pas U ne vaut son temps que s’il est gratuit.</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifierDefi} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.msg}</div>}
  </div>);

  const fin = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0b4f94')}><Pic n="target"/>Défi</button></span>;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .bie-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .bie-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); } }
        .bie-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .bie-ex { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); } .bie-ex > .bie-a { grid-column: 1; grid-row: 1; } .bie-ex > .bie-c { grid-column: 2; grid-row: 1 / span 3; } .bie-ex > .bie-g { grid-column: 1; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Où se cache mon incertitude ? Budget d’un dosage par étalonnage</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 15, color: KIT.txt, margin: '2px 0 4px', whiteSpace: 'normal' }}>
        <span style={{ whiteSpace: 'nowrap' }}>Fe<sup>2+</sup> + 3 phen</span> <span style={{ whiteSpace: 'nowrap' }}>→ [Fe(phen)<sub>3</sub>]<sup>2+</sup></span> <span style={{ color: KIT.txt2, fontSize: 13.5 }}>(complexe rouge-orange, mesuré à 510{NB}nm ; phen : phénanthroline)</span>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Le fer d’un comprimé est dosé par étalonnage. D’où vient l’incertitude du résultat, et que faut-il changer pour pouvoir décider ?</div>
      {enGuide && <div className="bie-l1">
        <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
        <div>{sceneGuide()}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ display: 'grid', gap: 8 }}>{calcul}{panneauHypo}</div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1000, margin: '10px auto 0' }}>{calcul}{aEssayer}{retenirEx}{panneauHypo}</div>
      </div>}
      {enDefi && <div className="bie-l1">
        <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.principal`} etat={suivi}/></div>}</div>
        <div style={{ display: 'grid', gap: 10 }}>{BD && <BarreBudget B={BD}/>}{panneauHypo}</div>
      </div>}
    </div>
  );
}
