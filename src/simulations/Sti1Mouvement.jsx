import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./sti1MouvementModele";
import { StyleMouvement, SceneTram, Graphe, SvgCarteTranslation, SvgCarteMoyenne, SvgCarteDerivee, SvgCarteAccel, SvgCarteAire } from "./Sti1MouvementScenes";

// ====================================================
// SIM 468 — « Le mouvement d'un véhicule : position, vitesse, accélération » (première STI2D, chapitre « Énergie mécanique »).
//  Capacités et modèle : en-tête de sti1MouvementModele.js. Une seule scène (un tramway) et les graphiques x(t), v(t), a(t).
//  Notations (ordre d'apparition) : t (temps, s), x (position, m), Δt (durée), Δx (déplacement), v (vitesse, m/s), a (accélération, m/s²), d (distance, m).
//  Mouvement rectiligne dans un seul sens : distance parcourue = variation de la position.
// ====================================================
const { NB, nbf, nbc, TRAM } = M;
const SIM_ID = 468, CLE = 'sti1-mouvement-p1';
declarerDefis(SIM_ID, [['accel', 'Trouver une accélération sur la courbe de vitesse'], ['distance', 'Trouver la distance parcourue']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const ORANGE = '#ea580c', BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUREE = 10;   // secondes d'animation pour tout le trajet

const F_VMOY = <Formule><msub><mi>v</mi><mtext>moy</mtext></msub><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>x</mi></mrow><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_V = <Formule><mi>v</mi><mo>=</mo><mfrac><mrow><mi>d</mi><mi>x</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_A = <Formule><mi>a</mi><mo>=</mo><mfrac><mrow><mi>d</mi><mi>v</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_TRI = <Formule><mtext>aire du triangle</mtext><mo>=</mo><mfrac><mrow><mtext>base</mtext><mo>×</mo><mtext>hauteur</mtext></mrow><mn>2</mn></mfrac></Formule>;
const F_D = <Formule><mi>d</mi><mo>=</mo><mi>v</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></Formule>;

export function SimulationMouvementSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviAccel, noterAccel] = useCompteurDefi(), [suiviDist, noterDist] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [rg, setRg] = useEtatPersistant('sti1-mouvement-reglage', { depart: false, vt: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ── animation du parcours ──
  const L = useLecture(DUREE, false);
  const [vue, setVue] = useState('quai'), [dt, setDt] = useState(4);
  const enCours = L.joue || (L.t > 0 && !L.fin);
  const tsim = enCours ? L.t / DUREE * TRAM.t3 : TRAM.t3;
  const lancer = cle => () => { setRg(x => ({ ...x, [cle]: true })); if (!reduitMvt()) L.demarrer(); };
  const controles = (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
      {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
        : <button type="button" onClick={() => (enCours ? L.setJoue(true) : L.demarrer())} style={styleBouton(true, BLEU)}>{enCours ? '▶ Reprendre' : '↻ Rejouer le trajet'}</button>}
      {[1, 0.5].map(v => <button key={v} type="button" onClick={() => L.setVit(v)} aria-pressed={L.vit === v} style={stylePetitBouton(L.vit === v, BLEU)}>{v === 1 ? '×1' : '×½'}</button>)}
    </div>);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'referentiel', titre: 'Immobile ou en mouvement ?',
      texte: <>Un tramway va de la station A à la station B. Un passager est assis. Regardez la scène <strong>depuis le quai</strong>, puis <strong>depuis le tramway</strong> (boutons sous le dessin). Le <strong>référentiel</strong> est l’objet par rapport auquel on décrit un mouvement.</>,
      tache: { type: 'qcm', q: 'Par rapport à quoi le passager assis est-il immobile ?', ordreFixe: true, bonne: 1,
        options: ['Au quai, qui reste fixe par rapport au sol', 'Au tramway, qui l’emporte en avançant', 'À la station A, son point de départ'],
        expl: 'Dans le référentiel du tramway, le passager ne change pas de place : il est immobile. Dans le référentiel du quai, il avance. Il faut toujours préciser le référentiel.',
        indice: 'Dans quelle vue le passager ne change-t-il pas de place sur le dessin ?' } },
    { id: 'translation', titre: 'Un seul point pour tout le tramway',
      texte: <>Trois points sont suivis : un sur le <strong>toit</strong>, un au <strong>centre</strong> de la caisse, un au <strong>bord d’une roue</strong>. Chaque trace montre la <strong>trajectoire</strong> du point, vue du quai.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des trajectoires du toit et du centre ?', ordreFixe: true, bonne: 0,
        options: ['Elles sont identiques : deux droites', 'Elles diffèrent, car le toit avance plus vite que le reste', 'Elles sont courbes, comme celle du bord de la roue'],
        expl: 'La caisse est en translation rectiligne : tous ses points ont la même trajectoire, décalée. La roue, elle, tourne en avançant : ses points ont des trajectoires différentes.',
        indice: 'Comparez la forme et la longueur des traces rouge et orange.' } },
    { id: 'position', titre: 'La position au cours du temps',
      retenirTitre: 'Translation d’un solide', retenir: <><SvgCarteTranslation/><ul style={ULS}><li>Solide en translation : tous ses points ont des trajectoires identiques.</li><li>On l’étudie alors comme un seul point (son centre de masse), qui porte toute sa masse.</li></ul></>,
      texte: <>Le tramway est en translation : on suit un seul point, son centre (point orange). Sa <strong>position x</strong> est la distance à la station A, en mètres.</>,
      tache: { type: 'action', ok: rg.depart && (L.fin || !L.joue), attente: L.joue, label: 'Démarrer et tracer x(t)', faire: lancer('depart'), consigne: !rg.depart ? 'Touchez le bouton et regardez la courbe se tracer (animation 5 fois plus rapide que la réalité).' : null } },
    { id: 'moyenne', titre: 'La vitesse moyenne',
      texte: <>Entre A (t = 0) et B (t = 50{NB}s), on calcule la <strong>vitesse moyenne</strong> : distance parcourue divisée par la durée.{F_VMOY}</>,
      tache: { type: 'num', q: 'Vitesse moyenne entre A et B (lisez la position de B sur le graphique)', unite: 'm/s', vrai: TRAM.vmoy, tol: 0.04, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Lecture : au point B, x = 420 m à t = 50 s.', 'Formule littérale : v_moy = frac(Δx|Δt).', 'Application numérique : v_moy = frac(420|50) = 8,4 m/s.'],
        pieges: [[8, 'Relisez la position de B : le point est un petit carreau au-dessus de 400 m, et chaque petit carreau vaut 20 m.'], [50 / 420, 'C’est la distance divisée par la durée, et non l’inverse.'], [30.24, 'La valeur est demandée en m/s, pas en km/h.'], [12, 'C’est la vitesse au milieu du trajet, pas la moyenne sur tout le trajet.']],
        expl: 'v_moy = frac(420|50) = 8,4 m/s.', indice: 'Divisez la distance AB par la durée du trajet.' } },
    { id: 'limite', titre: 'La vitesse à un instant',
      retenirTitre: 'Vitesse moyenne', retenir: <><SvgCarteMoyenne/>{F_VMOY}<ul style={ULS}><li>Mouvement rectiligne : Δx en m, Δt en s, v en m/s.</li></ul></>,
      texte: <>Quelle est la vitesse à l’instant t = 5{NB}s ? Calculez la vitesse moyenne entre 5{NB}s et 5{NB}s + Δt, puis <strong>réduisez Δt</strong> avec les boutons sous le graphique.</>,
      tache: { type: 'qcm', q: 'Quand Δt devient très petit, vers quoi tend la vitesse moyenne ?', ordreFixe: true, bonne: 1,
        options: ['Vers zéro, car l’intervalle disparaît', 'Vers 6 m/s, qui est la vitesse à 5 s', 'Vers 8,4 m/s, la moyenne du trajet'],
        expl: 'Les valeurs 8,4 puis 7,2, 6,6 et 6,06 m/s se rapprochent de 6 m/s. La vitesse à l’instant t est la limite de la vitesse moyenne quand Δt tend vers zéro.',
        indice: 'Essayez les quatre valeurs de Δt et regardez la suite des résultats.' } },
    { id: 'pente', titre: 'Vitesse et pente de la courbe',
      texte: <>Cette limite s’appelle la <strong>dérivée</strong> de la position :{F_V}Sur le graphique, c’est la <strong>pente de la tangente</strong>. Entre 10{NB}s et 30{NB}s la courbe est une droite : la tangente est cette droite elle-même.</>,
      tache: { type: 'num', q: 'Vitesse à t = 20 s (pente entre les points M et N)', unite: 'm/s', vrai: 12, tol: 0.04, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Lecture : M (10 s ; 60 m) et N (30 s ; 300 m).', 'Formule littérale : v = frac(x_N − x_M|t_N − t_M).', 'Application numérique : v = frac(300 − 60|30 − 10) = 12 m/s.'],
        pieges: [[15, 'Il faut aussi retirer la position de M : la pente est un écart de positions divisé par un écart de temps.'], [10, 'C’est 300 divisé par 30 : la droite MN ne passe pas par l’origine.'], [1 / 12, 'La pente est Δx divisé par Δt, et non l’inverse.']],
        expl: 'v = frac(240|20) = 12 m/s.', indice: 'Calculez Δx et Δt entre M et N, puis leur quotient.' } },
    { id: 'vt', titre: 'La courbe de la vitesse',
      retenirTitre: 'Vitesse et pente', retenir: <><SvgCarteDerivee/>{F_V}<ul style={ULS}><li>La vitesse à un instant est la pente de la tangente à la courbe x(t).</li></ul></>,
      texte: <>En calculant la pente à chaque instant, on obtient une nouvelle courbe : la <strong>vitesse v(t)</strong>.</>,
      tache: { type: 'action', ok: rg.vt && (L.fin || !L.joue), attente: L.joue, label: 'Refaire le trajet et tracer v(t)', faire: lancer('vt'), consigne: !rg.vt ? 'Touchez le bouton et suivez le tramway et la courbe.' : null } },
    { id: 'nature', titre: 'Lire la nature du mouvement',
      texte: <>La courbe v(t) a trois parties. Regardez la dernière, entre 30{NB}s et 50{NB}s.</>,
      tache: { type: 'qcm', q: 'Comment est le mouvement entre 30 s et 50 s ?', ordreFixe: true, bonne: 2,
        options: ['Uniforme : la courbe est une droite bien régulière', 'Accéléré : la durée continue d’augmenter', 'Ralenti : la vitesse diminue au cours du temps'],
        expl: 'La vitesse passe de 12 m/s à 0 : le mouvement est ralenti. Une vitesse qui augmente donne un mouvement accéléré, une vitesse constante un mouvement uniforme.',
        indice: 'Regardez comment évolue la valeur de v, pas seulement la forme du trait.' } },
    { id: 'accel', titre: 'L’accélération du freinage',
      texte: <>L’<strong>accélération a</strong> indique de combien la vitesse change à chaque seconde. C’est la dérivée de la vitesse, donc la pente de la courbe v(t) :{F_A}Son unité est le m/s².</>,
      tache: { type: 'num', q: 'Accélération entre 30 s et 50 s, avec son signe', unite: 'm/s²', vrai: TRAM.a3, tol: 0.03, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['Lecture : v = 12 m/s à t = 30 s ; v = 0 à t = 50 s.', 'Formule littérale : a = frac(Δv|Δt).', 'Application numérique : a = frac(0 − 12|50 − 30) = −0,60 m/s².'],
        pieges: [[-TRAM.a3, 'Le signe : la vitesse diminue, donc Δv est négative.'], [-12 / 50, 'La durée du freinage va de 30 s à 50 s, soit 20 s.'], [-20 / 12, 'On divise la variation de vitesse par la durée, et non l’inverse.']],
        expl: 'a = frac(−12|20) = −0,60 m/s² : chaque seconde, la vitesse diminue de 0,60 m/s.', indice: 'Δv = vitesse finale moins vitesse initiale.' } },
    { id: 'constante', titre: 'À vitesse constante',
      retenirTitre: 'Accélération et nature du mouvement', retenir: <><SvgCarteAccel/>{F_A}<ul style={ULS}><li>Mouvement rectiligne dans le sens positif : a &gt; 0 accéléré, a = 0 uniforme, a &lt; 0 ralenti.</li></ul></>,
      texte: <>De 10{NB}s à 30{NB}s, le tramway roule à 12{NB}m/s.</>,
      tache: { type: 'qcm', q: 'Que vaut alors son accélération ?', ordreFixe: true, bonne: 1,
        options: ['12 m/s², la même valeur que la vitesse', 'Zéro : sa vitesse ne change pas', 'Une valeur positive, puisqu’il avance'],
        expl: 'La pente de v(t) est nulle : a = 0. On peut avancer vite sans accélérer.',
        indice: 'Quelle est la pente d’un trait horizontal ?' } },
    { id: 'aire', titre: 'Retrouver la distance',
      texte: <>À vitesse constante, la distance vaut {F_D}Sur le graphique v(t), c’est l’<strong>aire du rectangle vert</strong> entre 10{NB}s et 30{NB}s : sa hauteur est v, sa largeur est Δt.</>,
      tache: { type: 'num', q: 'Distance parcourue entre 10 s et 30 s', unite: 'm', vrai: 240, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : d = v × Δt.', 'Application numérique : d = 12 × 20 = 240 m.'],
        pieges: [[360, 'La durée du rectangle va de 10 s à 30 s : 20 s.'], [600, 'On ne prend que la durée entre 10 s et 30 s, pas tout le trajet.'], [120, 'C’est la moitié : un rectangle ne se divise pas par deux.']],
        expl: 'd = 12 × 20 = 240 m, ce que confirme x(t) : 300 m − 60 m.', indice: 'Aire d’un rectangle : hauteur fois largeur, en lisant v et Δt.' } },
    { id: 'freinage', titre: 'La distance de freinage',
      texte: <>La règle reste valable quand la vitesse varie : la distance est l’<strong>aire sous la courbe v(t)</strong>. Pendant le freinage, cette aire est un <strong>triangle</strong> (en orange).{F_TRI}Ici, la base est une durée (en s) et la hauteur une vitesse (en m/s).</>,
      tache: { type: 'num', q: 'Distance parcourue entre 30 s et 50 s', unite: 'm', vrai: 120, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['L’aire d’un triangle vaut la moitié de base × hauteur.', 'Formule littérale : d = frac(v × Δt|2).', 'Application numérique : d = frac(12 × 20|2) = 120 m.'],
        pieges: [[240, 'C’est l’aire du rectangle : un triangle en vaut la moitié.'], [420, 'C’est la distance totale du trajet.']],
        expl: 'd = 120 m. Total du trajet : 60 + 240 + 120 = 420 m.', indice: 'Base 20 s, hauteur 12 m/s.' } },
    { id: 'hypo', titre: 'Et dans un vrai tramway ?',
      retenirTitre: 'Distance et courbe de vitesse', retenir: <><SvgCarteAire/>{F_D}<ul style={ULS}><li>La distance parcourue est l’aire entre la courbe v(t) et l’axe des temps.</li></ul></>,
      texte: <>Sur la courbe a(t), l’accélération saute d’un coup d’une valeur à l’autre. Ouvrez l’encadré « Hypothèses de travail », puis répondez.</>,
      tache: { type: 'qcm', q: 'Dans la réalité, comment varie l’accélération au démarrage ?', ordreFixe: true, bonne: 0,
        options: ['Progressivement, pour ne pas bousculer les passagers', 'Instantanément, exactement comme sur la courbe', 'Pas du tout : elle reste nulle pendant le trajet'],
        expl: 'Un tramway réel passe progressivement de 0 à son accélération : la courbe v(t) a des angles arrondis. Le modèle en trois phases est une simplification.',
        indice: 'Que ressentirait un passager debout si l’accélération changeait d’un coup ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Vous savez choisir un référentiel, reconnaître une translation, calculer une vitesse moyenne, lire une vitesse et une accélération comme des pentes, et trouver une distance sous la courbe v(t). À vous d’explorer : déformez la courbe de vitesse avec le doigt.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  // Première étape : le tramway roule tout seul, vu du quai, et recommence (sauf « mouvement réduit »).
  const { joue: lJoue, demarrer: lDemarrer } = L;
  useEffect(() => {
    if (!enGuide || idE !== 'referentiel' || lJoue || reduitMvt()) return undefined;
    const id = setTimeout(lDemarrer, 1200);
    return () => clearTimeout(id);
  }, [enGuide, idE, lJoue, lDemarrer]);
  const iE = id => ETAPES.findIndex(e => e.id === id);
  const reussie = !!(guide.reussies && guide.reussies[idx]);

  const sceneGuide = () => {
    // instant montré par le tramway quand rien ne bouge (avant un lancement : au départ)
    const tFixe = { referentiel: 20, translation: 30, position: rg.depart ? TRAM.t3 : 0, limite: 5, pente: 20, vt: rg.vt ? TRAM.t3 : 0, constante: 20 }[idE] ?? TRAM.t3;
    const scene = <SceneTram T={TRAM} t={enCours ? tsim : tFixe}
      vue={idE === 'referentiel' ? vue : 'quai'} etroit={etroit} fleche={idx > iE('translation')} traces={idE === 'translation'}/>;
    const gr = (q, extra) => <Graphe key={q} q={q} T={TRAM} etroit={etroit} curseur={enCours ? tsim : null} {...extra}/>;
    // Au téléphone, le schéma reste collé en bas de l'écran : quand on lit un graphique, il est seul (tramway retiré) pour tenir en entier.
    const lecture = etroit && ['moyenne', 'limite', 'pente', 'nature', 'accel', 'constante', 'aire', 'freinage', 'hypo'].includes(idE);
    const double = etroit && ['position', 'vt'].includes(idE);
    let graphes = null;
    if (idE === 'position') graphes = gr('x', { t: rg.depart ? tsim : 0, bas: etroit });
    else if (idE === 'moyenne') graphes = gr('x', { points: [{ t: 0, nom: 'A' }, { t: 50, nom: 'B' }] });
    else if (idE === 'limite') graphes = gr('x', { bas: etroit, points: [{ t: 5, nom: '' }], secante: [5, 5 + dt, { triangle: dt >= 2 }] });
    else if (idE === 'pente') graphes = gr('x', { points: [{ t: 10, nom: 'M' }, { t: 30, nom: 'N' }], secante: [10, 30, { triangle: true }] });
    else if (idE === 'vt') graphes = gr('v', { t: rg.vt ? tsim : 0, bas: etroit });
    else if (idE === 'nature' || idE === 'accel') graphes = gr('v', idE === 'accel' && reussie ? { secante: [30, 50, { triangle: true }] } : {});
    else if (idE === 'constante') graphes = <div style={{ display: 'grid', gap: 8 }}>{gr('v', { bas: etroit && reussie })}{reussie && gr('a', { bas: true })}</div>;
    else if (idE === 'aire') graphes = gr('v', { aire: [[10, 30, '#15803d']] });
    else if (idE === 'freinage') graphes = gr('v', { aire: [[10, 30, '#15803d'], [30, 50, '#ea580c']] });
    else if (idE === 'hypo') graphes = gr('a', { bas: true });
    else if (idE === 'bilan') graphes = <div style={{ display: 'grid', gap: 8 }}>{gr('x', { bas: true })}{gr('v', { bas: true })}{gr('a', { bas: true })}</div>;
    const animable = idx >= iE('position') && (idE === 'position' ? rg.depart : idE === 'vt' ? rg.vt : true) && ['position', 'vt', 'bilan'].includes(idE);
    const boutons = <>
        {idE === 'referentiel' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[['quai', 'Vu du quai'], ['tram', 'Vu du tramway']].map(([v, l]) => <button key={v} type="button" onClick={() => { setVue(v); if (!reduitMvt()) L.demarrer(); }} aria-pressed={vue === v} style={stylePetitBouton(vue === v, BLEU)}>{l}</button>)}
        </div>}
        {idE === 'translation' && <div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" onClick={() => L.demarrer()} style={styleBouton(true, BLEU)}>▶ Rejouer les traces</button></div>}
    </>;
    const limite = idE === 'limite' && <div style={{ display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        {[4, 2, 1, 0.1].map(v => <button key={v} type="button" onClick={() => setDt(v)} aria-pressed={dt === v} style={stylePetitBouton(dt === v, ORANGE)}>Δt = {nbc(v)}{NB}s</button>)}
      </div>
      <div role="status" style={{ ...styleBoite, padding: '4px 8px', textAlign: 'center', fontSize: 15, fontWeight: 700, color: KIT.txt }}>Entre 5{NB}s et {nbc(5 + dt)}{NB}s : v<sub>moy</sub> = <span style={{ color: ORANGE }}>{nbc(Math.round(M.vMoyenne(TRAM, 5, 5 + dt) * 100) / 100)}{NB}m/s</span></div>
    </div>;
    const lect = animable && controles;
    return (
      <div className={double ? 'mv-double' : undefined} style={{ display: 'grid', gap: 8 }}>
        {lecture ? <>{graphes}{limite}</> : double ? <>{scene}{graphes}{lect}</> : <>{scene}{boutons}{lect}{limite}{graphes}</>}
      </div>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [X, setX] = useState({ vm: 12, d1: 10, d2: 20, d3: 20 }), [touche, setTouche] = useState(false);
  const [voir, setVoir] = useState('v');
  const Tx = M.trajet(X);
  const Lx = useLecture(DUREE, false);
  const enCoursX = Lx.joue || (Lx.t > 0 && !Lx.fin);
  const tx = enCoursX ? Lx.t / DUREE * Tx.t3 : Tx.t3;
  const borne = (k, v) => Math.min(M.BORNES[k][1], Math.max(M.BORNES[k][0], Math.round(v)));
  const regler = o => { Lx.reset(); setTouche(true); setX(x => { const y = { ...x }; for (const k in o) y[k] = borne(k, o[k]); return y; }); };
  const ECH = { t: { max: 80, maj: 10, min: 5 }, x: { min0: 0, max: 1000, maj: 200, min: 100 }, v: { min0: 0, max: 18, maj: 2, min: 1 }, a: { min0: -4, max: 4, maj: 1, min: 0.5 } };
  const poignees = [
    { id: 'p1', t: Tx.t1, v: Tx.vm, nom: 'Fin de la phase de démarrage : durée et vitesse atteinte', valeur: Tx.vm, texte: `${Tx.vm} m/s atteints en ${Tx.d1} s`,
      agir: (t, v) => regler({ d1: t, vm: v }), touche: (dx, dy) => regler({ d1: X.d1 + dx, vm: X.vm + dy }) },
    { id: 'p2', t: Tx.t2, v: Tx.vm, nom: 'Début du freinage', valeur: Tx.d2, texte: `vitesse constante pendant ${Tx.d2} s`,
      agir: (t, v) => regler({ d2: t - X.d1, vm: v }), touche: (dx, dy) => regler({ d2: X.d2 + dx, vm: X.vm + dy }) },
    { id: 'p3', t: Tx.t3, v: 0, nom: 'Arrêt : durée du freinage', valeur: Tx.d3, texte: `freinage de ${Tx.d3} s`,
      agir: t => regler({ d3: t - X.d1 - X.d2 }), touche: dx => regler({ d3: X.d3 + dx }) },
  ];
  const sel = (titre, cle, liste, unite) => (
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
      <select value={X[cle]} onChange={ev => regler({ [cle]: Number(ev.target.value) })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
        {[...new Set([...liste, X[cle]])].sort((a, b) => a - b).map(v => <option key={v} value={v}>{v} {unite}</option>)}</select>
    </label>);
  const vx = M.vitesse(Tx, tx), ax = M.acceleration(Tx, tx);
  const exploration = (
    <div className="mv-ex">
      <div style={{ minWidth: 0, display: 'grid', gap: 8 }}>
        <SceneTram T={Tx} t={tx} vue={vue} etroit={etroit}/>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end', justifyContent: 'center' }}>
          {Lx.joue ? <button type="button" onClick={() => Lx.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={() => { setTouche(true); if (reduitMvt()) return; if (enCoursX) Lx.setJoue(true); else Lx.demarrer(); }} style={styleBouton(true, ORANGE)}>{enCoursX ? '▶ Reprendre' : '▶ Lancer le trajet'}</button>}
          <Seg label="Vitesse de lecture" valeur={Lx.vit} onChange={Lx.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
          <Seg label="Point de vue" valeur={vue} onChange={setVue} options={[['quai', 'Quai'], ['tram', 'Tramway']]}/>
        </div>
        <label style={{ ...lbl, fontWeight: 700 }}>Instant : {nbf(tx, 1)}{NB}s
          <input type="range" min="0" max="1000" value={Math.round(tx / Tx.t3 * 1000)} onChange={ev => { Lx.setJoue(false); Lx.setT(Math.min(Number(ev.target.value) / 1000 * DUREE, DUREE)); setTouche(true); }} style={{ width: '100%', display: 'block' }}/></label>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touche ? 'Les points orange déforment la courbe de vitesse.' : 'Faites glisser un point orange, puis lancez le trajet.'}</div>
        <Graphe q="v" T={Tx} ech={ECH} etroit={etroit} curseur={enCoursX ? tx : null} poignees={poignees} invite={!touche}
          aire={voir === 'aire' ? [[0, Tx.t1, '#0369a1'], [Tx.t1, Tx.t2, '#15803d'], [Tx.t2, Tx.t3, '#ea580c']] : null}/>
        <Seg label="Sous la courbe de vitesse" valeur={voir} onChange={setVoir} options={[['v', 'rien'], ['aire', 'les aires (distances)']]}/>
        <Graphe q="x" T={Tx} ech={ECH} etroit={etroit} t={tx} curseur={enCoursX ? tx : null} bas/>
        <Graphe q="a" T={Tx} ech={ECH} etroit={etroit} t={tx} curseur={enCoursX ? tx : null} bas/>
      </div>
      <div style={{ minWidth: 0, display: 'grid', gap: 8, alignContent: 'start' }}>
        <div role="status" className="mv-chips">
          {[['Position x', `${nbf(M.position(Tx, tx), 0)}${NB}m`, '#2563eb'], ['Vitesse v', `${nbf(vx, 1)}${NB}m/s`, '#15803d'], ['Accélération a', `${nbf(ax, 2)}${NB}m/s²`, '#6d28d9'],
            ['Mouvement', M.phase(Tx, tx), KIT.txt], ['Distance totale', `${nbf(Tx.x3, 0)}${NB}m`, ORANGE], ['Vitesse moyenne', `${nbf(Tx.vmoy, 1)}${NB}m/s`, ORANGE]].map(([n, v, c]) => (
            <div key={n} style={{ ...styleBoite, padding: '6px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div>
              <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, fontWeight: 700, color: c }}>{v}</div>
            </div>))}
        </div>
        <div style={styleBoite}>
          <div style={{ fontWeight: 800, fontSize: 15, color: KIT.txt }}>Réglage précis</div>
          {sel('Vitesse de croisière', 'vm', [4, 6, 8, 10, 12, 14, 16], 'm/s')}
          {sel('Durée du démarrage', 'd1', [5, 10, 15, 20], 's')}
          {sel('Durée à vitesse constante', 'd2', [0, 5, 10, 15, 20, 25, 30], 's')}
          {sel('Durée du freinage', 'd3', [5, 10, 15, 20, 25], 's')}
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('accel'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ genre: g, d: M.tirageTrajet(), phase: M.tiragePhase(), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const dc = defi ? defi.d : null;
  const attendu = () => defi.genre === 'distance' ? dc.x3 : defi.phase === 1 ? dc.a1 : dc.a3;
  const bornes = () => defi.phase === 1 ? [0, dc.t1] : [dc.t2, dc.t3];
  const verifier = () => {
    const vrai = attendu(), ok = accepte(lireNombre(defi.rep), defi.rep, vrai, 0.03);
    const [ta, tb] = bornes();
    const msg = ok ? (defi.genre === 'distance' ? `✓ Juste : ${nbc(vrai)} m, l’aire sous la courbe de vitesse.` : `✓ Juste : ${nbc(vrai)} m/s², la pente de la courbe de vitesse.`)
      : defi.genre === 'distance'
        ? diagnostiquer(defi.rep, vrai, { pieges: [[dc.vm * dc.t3, 'Vous avez compté un grand rectangle : au démarrage et au freinage, l’aire est un triangle.'], [dc.vm * dc.d2, 'Ce n’est que la partie à vitesse constante : ajoutez les deux triangles.']], tol: 0.03 })
        : diagnostiquer(defi.rep, vrai, { pieges: [[-vrai, 'Le signe : regardez si la vitesse augmente ou diminue.'], [1 / vrai, 'Divisez la variation de vitesse par la durée, et non l’inverse.'], [dc.vm / (defi.phase === 1 ? tb : dc.t3), `La durée va de ${ta} s à ${tb} s.`]], tol: 0.03 });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (defi.genre === 'accel' ? noterAccel : noterDist)(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['accel', 'Accélération'], ['distance', 'Distance parcourue']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.genre === 'accel' ? 'Défi : lire une accélération' : 'Défi : lire une distance'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>{defi.genre === 'accel'
      ? <>Voici la courbe de vitesse d’un autre trajet. Que vaut l’accélération entre <strong>{bornes()[0]}{NB}s</strong> et <strong>{bornes()[1]}{NB}s</strong> (avec son signe) ?</>
      : <>Voici la courbe de vitesse d’un autre trajet. Quelle distance sépare le départ de l’arrêt ?</>}</div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(d => ({ ...d, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
      onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{defi.genre === 'accel' ? 'm/s²' : 'm'}</label>
    <IndiceDefi cache={defi.verifie && defi.ok}>{defi.genre === 'accel' ? <>L’accélération est la pente de v(t) : variation de vitesse divisée par la durée.</> : <>La distance est l’aire sous la courbe : deux triangles (moitié de base × hauteur) et un rectangle.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {defi.genre === 'accel'
        ? <div>Entre {bornes()[0]}{NB}s et {bornes()[1]}{NB}s, la vitesse passe de {defi.phase === 1 ? 0 : dc.vm} à {defi.phase === 1 ? dc.vm : 0}{NB}m/s : a = {nbc(defi.phase === 1 ? dc.vm : -dc.vm)} / {bornes()[1] - bornes()[0]} = <strong>{nbc(attendu())}{NB}m/s²</strong>.</div>
        : <div>Triangle du démarrage : {nbc(dc.x1)}{NB}m ; rectangle : {nbc(dc.x2 - dc.x1)}{NB}m ; triangle du freinage : {nbc(dc.x3 - dc.x2)}{NB}m. Total : <strong>{nbc(dc.x3)}{NB}m</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => dc && <Graphe q="v" T={dc} etroit={etroit} aire={defi.verifie && defi.ok && defi.genre === 'distance' ? [[0, dc.t1, '#0369a1'], [dc.t1, dc.t2, '#15803d'], [dc.t2, dc.t3, '#ea580c']] : null}
    secante={defi.verifie && defi.ok && defi.genre === 'accel' ? [...bornes(), { triangle: true }] : null}/>;

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Voie droite et un seul sens</strong> : le mouvement est rectiligne, la distance parcourue est égale à la variation de la position.</li>
      <li><strong>Trois phases à accélération constante</strong> : en réalité un tramway change d’accélération progressivement ; la courbe de vitesse a des angles arrondis.</li>
      <li><strong>Tramway vu comme un point</strong> : possible parce que sa caisse est en translation. Les roues, elles, tournent.</li>
      <li><strong>Dessin non à l’échelle</strong> : la longueur du tramway est très exagérée par rapport à la distance entre les stations.</li>
      <li><strong>Référentiel terrestre</strong> : positions, vitesses et accélérations sont mesurées par rapport au quai.</li>
      <li><strong>Animation accélérée</strong> : le temps affiché est celui du trajet, pas celui de l’écran.</li>
    </ul>);
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>;
  const bloc = (cle, titre, contenu) => <Section titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;

  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleMouvement/>
      <style>{`
        .mv-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .mv-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .mv-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .mv-ex { grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); } }
        .mv-chips { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Le mouvement d’un véhicule : position, vitesse, accélération</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un tramway entre deux stations : référentiel, translation, courbes x(t), v(t) et a(t), distance parcourue.</div>
      {!enExplore && <div className={`mv-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : enDefi && defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'accel' ? suiviAccel : suiviDist}/></div> : <div/>}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Raccourcissez le freinage : que devient l’accélération ? Qu’en penserait un passager debout ?</li>
            <li>Doublez la vitesse de croisière sans toucher aux durées : que devient la distance totale ?</li>
            <li>Supprimez la phase à vitesse constante : quelle forme prend l’aire sous v(t) ?</li>
            <li>Comparez la vitesse moyenne et la vitesse de croisière : laquelle est la plus grande ? Pourquoi ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_VMOY}{F_V}{F_A}<ul style={ULS}><li>La distance parcourue est l’aire sous la courbe v(t).</li><li>Un mouvement se décrit toujours par rapport à un référentiel.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && (idx >= ETAPES.length - 1 || idE === 'hypo') && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
