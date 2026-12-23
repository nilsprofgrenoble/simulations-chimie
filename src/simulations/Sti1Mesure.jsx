import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, modeOuverture } from "../suivi";
import { useEtatPersistant, Formule, styleBoite, KIT } from "../commun";
import { useEtroit, Seg } from "./exploAnim";
import * as M from "./sti2dMesureModele";
import { VERT, ORANGE, VIOLET } from "./Sti2dPileCommun";
import { CadreMesure, Curseur, Puces, Bouton, ULS } from "./Sti2dMesureCadre";
import { SceneCoulisse, SceneSeries, CarteGrandeur, CarteJuste, CarteTypeA, CarteEcrire, CarteEcart } from "./Sti2dMesureScenes";

// ====================================================
// SIM 486 — « Mesure et incertitudes : comparer deux instruments et écrire un résultat » (1re STI2D, chapitre « Mesure et incertitudes »).
//  Capacités, modèle et valeurs : en-tête de sti2dMesureModele.js. Fil : une cale étalon de 12,00 mm contrôlée avec deux pieds à coulisse, valeurs inventées.
//  Notations : d (diamètre), n, s (écart-type), u(d) (incertitude-type).
// ====================================================
const { NB, nbf, SERIE_A, SERIE_B, REF_D } = M;
const SIM_ID = 486, CLE = 'sti1-mesure-p1';
declarerDefis(SIM_ID, [['juste', 'Juste ou fidèle ?'], ['typeA', 'Incertitude-type d’une série'], ['ecart', 'Écart à la valeur de référence']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const F_UA = <Formule><mi>u</mi><mo>=</mo><mfrac><mi>s</mi><msqrt><mi>n</mi></msqrt></mfrac></Formule>;
const F_UB = <Formule><mi>u</mi><mo>=</mo><mfrac><mtext>précision</mtext><msqrt><mn>3</mn></msqrt></mfrac></Formule>;
const F_Z = <Formule><mtext>écart</mtext><mo>=</mo><mfrac><mrow><mo>|</mo><mi>x</mi><mo>−</mo><msub><mi>x</mi><mtext>réf</mtext></msub><mo>|</mo></mrow><mi>u</mi></mfrac></Formule>;

export function SimulationMesureSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const ref = useRef(null), etroit = useEtroit(ref, 600);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [nA, setNA] = useState(0), [nB, setNB] = useState(0);
  const sA = SERIE_A.slice(0, nA), sB = SERIE_B.slice(0, nB);
  const bouton = (n, set, texte) => <div style={{ marginTop: 8 }}><Bouton clic={() => set(k => Math.min(10, k + 1))} on={n < 10}>{texte} ({n} sur 10)</Bouton></div>;
  const ETAPES = [
    { id: 'grandeur', titre: 'Un nombre tout seul',
      texte: <>À l’atelier, on contrôle une pièce avec un <strong>pied à coulisse</strong>. Sur la fiche, quelqu’un a écrit : « diamètre : 12,03 ».</>,
      tache: { type: 'qcm', q: 'Que manque-t-il pour que cette ligne ait un sens ?', ordreFixe: true, bonne: 1,
        options: ['Le nom de la grandeur mesurée', 'L’unité de la valeur mesurée', 'La marque de l’instrument'],
        expl: 'Le diamètre est la grandeur, 12,03 est la valeur, et il faut une unité : 12,03 mm n’est pas 12,03 cm.', indice: '12,03 quoi ?' } },
    { id: 'si', titre: 'Les unités de base', retenirTitre: 'Grandeur, valeur, unité', retenir: <CarteGrandeur/>,
      texte: <>Le Système international a <strong>sept unités de base</strong>. Le millimètre vient de l’une d’elles.</>,
      tache: { type: 'qcm', q: 'Quelle est l’unité de base d’une longueur ?', ordreFixe: true, bonne: 2,
        options: ['Le millimètre', 'Le centimètre', 'Le mètre'],
        expl: 'Les sept unités de base sont le mètre (m), le kilogramme (kg), la seconde (s), l’ampère (A), le kelvin (K), la mole (mol) et la candela (cd).', indice: 'Les préfixes milli et centi fabriquent des sous-multiples.' } },
    { id: 'serieA', titre: 'Mesurer plusieurs fois',
      texte: <>Voici une <strong>cale étalon</strong> : un cylindre dont le diamètre de référence vaut <strong>12,00{NB}mm</strong>. Mesurez-la dix fois avec l’instrument A.{bouton(nA, setNA, 'Mesurer')}</>,
      tache: { type: 'action', ok: nA >= 10, consigne: nA >= 10 ? 'Dix mesures de la même pièce, et pas toujours la même valeur.' : 'Continuez jusqu’à dix mesures.' } },
    { id: 'sources', titre: 'D’où viennent les écarts ?',
      texte: <>La pièce et l’instrument sont les mêmes. Pourtant les lectures vont de <strong>11,95</strong> à <strong>12,06{NB}mm</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle source d’erreur explique le mieux cette dispersion ?', ordreFixe: true, bonne: 0,
        options: ['La façon de serrer et de placer la pièce', 'Le diamètre qui change à chaque mesure', 'L’unité écrite sur la fiche de contrôle'],
        expl: 'À chaque mesure, on serre un peu plus ou un peu moins, on place la pièce un peu de travers. Ces causes dispersent les lectures.', indice: 'Qu’est-ce que l’opérateur ne refait jamais exactement pareil ?' } },
    { id: 'serieB', titre: 'Un second instrument',
      texte: <>On mesure la même cale dix fois avec un autre pied à coulisse, l’instrument B.{bouton(nB, setNB, 'Mesurer avec B')}</>,
      tache: { type: 'action', ok: nB >= 10, consigne: nB >= 10 ? 'Comparez les deux histogrammes et le trait vert.' : 'Continuez jusqu’à dix mesures.' } },
    { id: 'fidele', titre: 'Fidélité',
      texte: <>Un instrument est d’autant plus <strong>fidèle</strong> que ses lectures sont groupées.</>,
      tache: { type: 'qcm', q: 'Quel instrument est le plus fidèle ?', ordreFixe: true, bonne: 1,
        options: ['L’instrument A', 'L’instrument B', 'Aucun, ils sont identiques'],
        expl: 'Les lectures de B tiennent en 0,02 mm, celles de A en 0,11 mm.', indice: 'Regardez la largeur de chaque histogramme.' } },
    { id: 'justesse', titre: 'Justesse', retenirTitre: 'Juste et fidèle', retenir: <CarteJuste/>,
      texte: <>Un instrument est <strong>juste</strong> si la moyenne de ses lectures est proche de la valeur de référence (trait vert).</>,
      tache: { type: 'qcm', q: 'Que dire de l’instrument B ?', ordreFixe: true, bonne: 2,
        options: ['Juste, mais peu fidèle', 'Juste et fidèle à la fois', 'Fidèle, mais pas juste'],
        expl: 'B redonne presque toujours la même valeur, mais environ 0,08 mm trop grande : le zéro est sans doute mal réglé.', indice: 'Où est la moyenne de B par rapport au trait vert ?' } },
    { id: 'moyenne', titre: 'La moyenne',
      texte: <>Cinq lectures d’un autre opérateur, en mm : <strong>12,02 ; 11,97 ; 12,04 ; 11,99 ; 12,03</strong>.</>,
      tache: { type: 'num', q: 'Moyenne de ces cinq lectures', unite: 'mm', vrai: 12.01, tol: 0.0004, affiche: v => nbf(v, 2),
        calcul: () => ['Somme : 12,02 + 11,97 + 12,04 + 11,99 + 12,03 = 60,05 mm', 'Moyenne = frac(60,05|5) = 12,01 mm'],
        pieges: [[60.05, 'C’est la somme : divisez-la par le nombre de lectures.']], expl: 'La moyenne est la meilleure estimation du diamètre.', indice: 'Additionnez, puis divisez par 5.' } },
    { id: 'typeA', titre: 'L’incertitude-type d’une série', retenirTitre: 'Incertitude-type', retenir: <CarteTypeA/>,
      texte: <>La calculatrice donne pour les dix lectures de A l’<strong>écart-type s{NB}={NB}0,036{NB}mm</strong>, qui mesure la dispersion. L’incertitude-type de la moyenne de n{NB}={NB}10 lectures vaut :{F_UA}</>,
      tache: { type: 'num', q: 'Incertitude-type u de la moyenne de A', unite: 'mm', vrai: 0.036 / Math.sqrt(10), tol: 0.05, affiche: v => nbf(v, 3),
        calcul: () => ['u = frac(s|sqrt(n)) = frac(0,036|sqrt(10)) = 0,011 mm'],
        pieges: [[0.0036, 'Divisez par la racine de 10, pas par 10.'], [0.036, 'C’est l’écart-type : divisez-le par la racine de n.'], [0.036 * Math.sqrt(10), 'On divise par la racine de n.']],
        expl: 'On parle d’évaluation de type A : elle vient d’une série de mesures. Plus on mesure, plus u diminue.', indice: 'La racine de 10 vaut environ 3,16.' } },
    { id: 'unique', titre: 'Et avec une seule mesure ?',
      texte: <>Avec une seule mesure, pas d’écart-type. On utilise la notice : <strong>précision{NB}={NB}0,05{NB}mm</strong>, et la relation :{F_UB}</>,
      tache: { type: 'num', q: 'Incertitude-type d’une mesure unique', unite: 'mm', vrai: M.uTypeB(M.PREC), tol: 0.05, affiche: v => nbf(v, 3),
        calcul: () => ['u = frac(précision|sqrt(3)) = frac(0,05|1,73) = 0,029 mm'],
        pieges: [[0.05 / 3, 'Divisez par la racine de 3, pas par 3.'], [0.05, 'C’est la précision de la notice : divisez-la par la racine de 3.'], [0.05 * Math.sqrt(3), 'On divise par la racine de 3.']],
        expl: 'Une seule mesure laisse plus de doute (0,029 mm) que la moyenne de dix (0,011 mm).', indice: 'La racine de 3 vaut environ 1,73.' } },
    { id: 'ecrire', titre: 'Écrire le résultat', retenirTitre: 'Écrire un résultat', retenir: <CarteEcrire/>,
      texte: <>Pour A, la calculatrice affiche : moyenne <strong>12,008{NB}mm</strong> et u{NB}={NB}<strong>0,011431{NB}mm</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle écriture est correcte ?', ordreFixe: true, bonne: 1,
        options: ['d = 12,008 mm ; u = 0,011431 mm', 'd = 12,008 mm ; u = 0,011 mm', 'd = 12,00800 mm ; u = 0,01 mm'],
        expl: 'u s’écrit avec un ou deux chiffres significatifs, et la valeur s’arrête au même rang que u.', indice: 'u dit à partir de quel chiffre on doute.' } },
    { id: 'valide', titre: 'Comparer à la référence',
      texte: <>Pour l’instrument B : moyenne <strong>12,080{NB}mm</strong>, u{NB}={NB}<strong>0,002{NB}mm</strong>. Référence : 12,00{NB}mm. On compte l’écart en nombre d’incertitudes-types :{F_Z}</>,
      tache: { type: 'num', q: 'Écart, en nombre d’incertitudes-types', unite: '(sans unité)', vrai: 40, tol: 0.03, affiche: v => nbf(v, 0),
        calcul: () => ['écart = frac(|12,080 − 12,00||0,002|) = 40'],
        pieges: [[0.08, 'C’est l’écart en mm : divisez-le par u.'], [6040, 'Retranchez d’abord la référence.']],
        expl: 'Quarante incertitudes-types : la dispersion ne peut pas expliquer cet écart. Il y a un défaut systématique.', indice: 'Calculez d’abord 12,080 − 12,00.' } },
    { id: 'decider', titre: 'Décider', retenirTitre: 'Compatible ou non', retenir: <CarteEcart/>,
      texte: <>Pour A, l’écart vaut environ <strong>0,7</strong> incertitude-type. Pour B, environ <strong>40</strong>.</>,
      tache: { type: 'qcm', q: 'Que faire à l’atelier ?', ordreFixe: true, bonne: 0,
        options: ['Régler le zéro de B avant de l’utiliser', 'Mesurer 100 fois avec B pour corriger', 'Garder B, puisqu’il est très fidèle'],
        expl: 'Répéter les mesures ne corrige pas un décalage : il faut régler l’instrument, ou changer d’instrument.', indice: 'Un décalage se reproduit à chaque mesure.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Un résultat de mesure complet :<ul style={ULS}><li>une grandeur, une valeur et une unité ;</li><li>une incertitude-type u, tirée d’une série (s divisé par √n) ou d’une notice (précision divisée par √3) ;</li><li>une comparaison à la référence, comptée en incertitudes-types.</li></ul></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const sceneGuide = () => {
    if (['grandeur', 'si'].includes(idE)) return <SceneCoulisse lecture={12.03} etroit={etroit} ref={false}/>;
    if (['serieA', 'sources'].includes(idE)) { const k = idE === 'serieA' ? sA : SERIE_A; return <SceneSeries sa={k} etroit={etroit} lecture={k[k.length - 1]}/>; }
    if (idE === 'serieB') return <SceneSeries sa={SERIE_A} sb={sB} avecB etroit={etroit} lecture={sB[sB.length - 1]}/>;
    if (['moyenne', 'unique'].includes(idE)) return <SceneCoulisse lecture={idE === 'unique' ? 12.02 : null} etroit={etroit}/>;
    return <SceneSeries sa={SERIE_A} sb={SERIE_B} avecB etroit={etroit} moy={idx >= 6} outil={false}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [biais, setBiais] = useState(0), [disp, setDisp] = useState(0.03), [tirages, setTirages] = useState({ n: 10, graine: 5 }), [vue, setVue] = useState('serie');
  const xs = M.serie({ ref: REF_D, biais, sigma: disp, n: tirages.n, graine: tirages.graine }), m = M.moyenne(xs), s = M.ecartType(xs), u = M.uMoyenne(xs), z = u > 0 ? Math.abs(m - REF_D) / u : null;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous voir ?" valeur={vue} options={[['serie', 'Une série de mesures'], ['unique', 'Une seule mesure']]} onChange={setVue}/></div>
      <div className="ms-ex">
        <div className="ms-col">{vue === 'serie' ? <SceneSeries sa={xs} etroit={etroit} moy lecture={xs[xs.length - 1]}/> : <SceneCoulisse lecture={xs[0]} etroit={etroit}/>}</div>
        <div className="ms-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
            <Curseur nom="Décalage de l’instrument (zéro mal réglé)" texte={`${nbf(biais, 2)} mm`} v={biais} min={-0.06} max={0.06} pas={0.01} f={setBiais}/>
            <Curseur nom="Irrégularité de l’opérateur" texte={`${nbf(disp, 3)} mm`} v={disp} min={0.005} max={0.04} pas={0.005} f={setDisp}/>
            {vue === 'serie' && <Curseur nom="Nombre de mesures n" texte={`${tirages.n}`} v={tirages.n} min={3} max={100} pas={1} f={n => setTirages(t => ({ ...t, n }))}/>}
            <Bouton clic={() => setTirages(t => ({ ...t, graine: t.graine + 1 }))}>{vue === 'serie' ? 'Nouvelle série' : 'Nouvelle mesure'}</Bouton>
          </div>
          {vue === 'serie' ? <><Puces l={[['moyenne', `${nbf(m, 3)} mm`, ORANGE], ['écart-type s', `${nbf(s, 3)} mm`], ['u', `${nbf(u, 4)} mm`, VERT]]}/>
            <div role="status" style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>{z == null ? 'Toutes les lectures sont identiques.' : `Écart à la référence : ${nbf(z, 1)} incertitudes-types.`}</div></>
            : <Puces l={[['lecture', `${nbf(xs[0], 2)} mm`], ['précision', '0,05 mm'], ['u', `${nbf(M.uTypeB(M.PREC), 3)} mm`, VERT]]}/>}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Histogramme de 11,88 à 12,12{NB}mm, par pas de 0,01{NB}mm.</div>
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [genre, setGenre] = useState('juste'), [tir, setTir] = useState({ d: null, k: 0 });
  const nouveau = g => { setGenre(g); setTir(o => ({ d: M.tirage486(g, o.d), k: o.k + 1 })); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !tir.d) nouveau(genre); };
  if (mode === 'defi' && !tir.d) setTir({ d: M.tirage486(genre), k: 1 });
  const d = tir.d;
  const pres = (x, v, t = 0.05) => Math.abs(x - v) <= t * Math.abs(v);
  const nom = (j, f) => `${j ? 'juste' : 'pas juste'} et ${f ? 'fidèle' : 'peu fidèle'}`;
  const def = d && (d.genre === 'juste' ? { titre: 'juste ou fidèle ?', enonce: <>Un instrument a mesuré 40 fois une cale de référence <strong>12,00{NB}mm</strong>. Que dire de lui ?</>, choix: [['11', 'Juste et fidèle'], ['10', 'Juste, peu fidèle'], ['01', 'Fidèle, pas juste'], ['00', 'Ni juste ni fidèle']],
      juger: v => { const ok = v === `${+d.juste}${+d.fidele}`; return [ok, ok ? 'Juste.' : (v[0] === '1') !== d.juste ? 'Comparez la moyenne (le gros des points) au trait de référence.' : 'Regardez l’étalement des lectures.']; },
      indice: <>Fidèle : lectures groupées. Juste : moyenne proche de la référence.</>, correction: `L’instrument est ${nom(d.juste, d.fidele)}.` }
    : d.genre === 'typeA' ? { titre: 'l’incertitude-type d’une série', enonce: <>Une série de <strong>n{NB}={NB}{d.n}</strong> mesures a pour écart-type <strong>s{NB}={NB}{nbf(d.s, 2)}{NB}mm</strong>. Calculez l’incertitude-type u de la moyenne.</>, unite: 'mm',
      juger: x => { const ok = pres(x, d.vrai); return [ok, ok ? 'Juste.' : pres(x, d.s / d.n) ? 'Divisez par la racine de n, pas par n.' : pres(x, d.s) ? 'C’est l’écart-type : divisez-le par la racine de n.' : 'Reprenez : u = s divisé par la racine de n.']; },
      indice: F_UA, correction: `u = frac(${nbf(d.s, 2)}|sqrt(${d.n})) = ${nbf(d.vrai, 4)} mm.` }
    : { titre: 'l’écart à la référence', enonce: <>Référence : <strong>{nbf(d.ref, 3)}{NB}mm</strong>. Mesure : <strong>{nbf(d.m, 3)}{NB}mm</strong> avec u{NB}={NB}<strong>{nbf(d.u, 2)}{NB}mm</strong>. À combien d’incertitudes-types est l’écart ?</>, unite: 'fois u',
      juger: x => { const ok = pres(x, d.vrai, 0.04); return [ok, ok ? 'Juste.' : pres(x, Math.abs(d.m - d.ref), 0.04) ? 'C’est l’écart en mm : divisez-le par u.' : 'Retranchez les deux valeurs, puis divisez par u.']; },
      indice: F_Z, correction: `écart = frac(|${nbf(d.m, 3)} − ${nbf(d.ref, 3)}||${nbf(d.u, 2)}|) = ${nbf(d.vrai, 1)}.` });
  const defi = { d: def, cle: tir.k, genre, genres: [['juste', 'Juste, fidèle'], ['typeA', 'Série'], ['ecart', 'Référence']], setGenre: nouveau, nouveau: () => nouveau(genre),
    noter: { juste: noterA, typeA: noterB, ecart: noterC }[genre], suivi: { juste: suiviA, typeA: suiviB, ecart: suiviC }[genre],
    scene: d && (d.genre === 'juste' ? <SceneSeries key={tir.k} sa={d.serie} etroit={etroit} outil={false}/> : <SceneCoulisse lecture={d.genre === 'ecart' ? d.m : null} etroit={etroit} ref={false}/>) };

  return <CadreMesure refe={ref} etroit={etroit} simId={SIM_ID} mode={mode} changerMode={changerMode} titre="Mesure et incertitudes : comparer deux instruments et écrire un résultat"
    accroche="À l’atelier, deux pieds à coulisse ne disent pas la même chose. Lequel croire ?" etapes={ETAPES} guide={guide} setGuide={setGuide} sceneGuide={sceneGuide()} exploration={exploration} defi={defi}
    essayer={<><li>Réglez un décalage de 0,04{NB}mm : ajouter des mesures rapproche-t-il la moyenne de 12,00{NB}mm ?</li><li>Passez de 10 à 90 mesures : par combien u est-elle à peu près divisée ?</li><li>Sans décalage, l’écart dépasse-t-il souvent deux incertitudes-types ?</li></>}
    retenir={<ul style={ULS}><li style={{ color: VIOLET }}>Juste : moyenne proche de la référence. Fidèle : lectures groupées.</li><li>Série de n mesures :{F_UA}</li><li>Mesure unique :{F_UB}</li><li>Comparaison à la référence :{F_Z}</li></ul>}
    hypotheses={<><li><strong>La cale, les instruments et les lectures</strong> sont inventés. Le diamètre de référence (12,00{NB}mm) est supposé exact.</li><li><strong>Mesures indépendantes</strong> : u = s divisé par √n ne vaut que dans ce cas.</li><li><strong>Mesure unique</strong> : u = précision divisée par √3 est la relation retenue ici ; une notice ou un énoncé peut en donner une autre.</li><li><strong>Seuil</strong> : on juge souvent un résultat compatible quand l’écart ne dépasse pas 2 incertitudes-types. Ce seuil est une convention, qui dépend du contexte.</li></>}/>;
}
