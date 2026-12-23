import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, modeOuverture } from "../suivi";
import { useEtatPersistant, Formule, styleBoite, KIT } from "../commun";
import { useEtroit, Seg } from "./exploAnim";
import { useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dMesureModele";
import { VERT, ORANGE } from "./Sti2dPileCommun";
import { CadreMesure, Curseur, Puces, Bouton, ULS } from "./Sti2dMesureCadre";
import { SceneTrottinette, SceneTemps, ScenePoids, SceneEcart, Histo, CarteTypeA, CarteCompose, CartePoids, CarteEcart, CarteEcrire } from "./Sti2dMesureScenes";

// ====================================================
// SIM 487 — « Incertitude composée : la trottinette dépasse-t-elle 25 km/h ? » (Tle STI2D, chapitre « Mesure et incertitudes »).
//  Capacités, modèle et valeurs : en-tête de sti2dMesureModele.js. Fil : une vitesse mesurée avec un décamètre et un chronomètre, valeurs inventées.
//  Notations : Δt (durée), d (distance), v (vitesse), n, s (écart-type), u(…) (incertitude-type).
// ====================================================
const { NB, nbf, DIST, PREC_D, TEMPS_MAIN, V_REF } = M;
const SIM_ID = 487, CLE = 'sti2-mesure-p1';
declarerDefis(SIM_ID, [['compose', 'Incertitude composée'], ['ecart', 'Écart à une référence'], ['poids', 'La source qui pèse le plus']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const MAIN = M.bilanVitesse({}), TEMPS_CEL = M.passages({ methode: 'cellules', graine: 3 }), CEL = M.bilanVitesse({ temps: TEMPS_CEL });
const F_V = <Formule><mi>v</mi><mo>=</mo><mfrac><mi>d</mi><mi>Δt</mi></mfrac></Formule>;
const F_UA = <Formule><mi>u</mi><mo>(</mo><mi>Δt</mi><mo>)</mo><mo>=</mo><mfrac><mi>s</mi><msqrt><mi>n</mi></msqrt></mfrac></Formule>;
const F_UB = <Formule><mi>u</mi><mo>(</mo><mi>d</mi><mo>)</mo><mo>=</mo><mfrac><mtext>précision</mtext><msqrt><mn>3</mn></msqrt></mfrac></Formule>;
const F_C = <Formule><msup><mrow><mo>(</mo><mfrac><mrow><mi>u</mi><mo>(</mo><mi>v</mi><mo>)</mo></mrow><mi>v</mi></mfrac><mo>)</mo></mrow><mn>2</mn></msup><mo>=</mo><msup><mrow><mo>(</mo><mfrac><mrow><mi>u</mi><mo>(</mo><mi>d</mi><mo>)</mo></mrow><mi>d</mi></mfrac><mo>)</mo></mrow><mn>2</mn></msup><mo>+</mo><msup><mrow><mo>(</mo><mfrac><mrow><mi>u</mi><mo>(</mo><mi>Δt</mi><mo>)</mo></mrow><mi>Δt</mi></mfrac><mo>)</mo></mrow><mn>2</mn></msup></Formule>;
const F_Z = <Formule><mtext>écart</mtext><mo>=</mo><mfrac><mrow><mo>|</mo><mi>v</mi><mo>−</mo><msub><mi>v</mi><mtext>réf</mtext></msub><mo>|</mo></mrow><mrow><mi>u</mi><mo>(</mo><mi>v</mi><mo>)</mo></mrow></mfrac></Formule>;

function SceneMC({ xs, etroit }) {
  const H = 170;
  return (
    <svg viewBox={`0 ${etroit ? -58 : 0} 460 ${H + (etroit ? 58 : 0)}`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 14 }} role="img" data-scene-mc={xs.length} aria-label={xs.length ? `Histogramme de ${xs.length} vitesses calculées par tirages, autour de ${nbf(M.moyenne(xs), 2)} mètres par seconde.` : 'Histogramme vide : la simulation numérique n’est pas lancée.'}>
      <Histo y={6} h={160} xs={xs} lo={6.7} hi={7.5} pas={0.01} nom={xs.length ? `${xs.length} tirages` : 'à lancer'} unite="v (m/s)" moy={xs.length > 0} marques={5}/>
    </svg>);
}

export function SimulationMesureSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const ref = useRef(null), etroit = useEtroit(ref, 600);
  const enGuide = mode === 'guide';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [nb, setNb] = useState(0), [mc, setMc] = useState(false), [cel, setCel] = useState(false);
  const tg = useHorloge(enGuide, `passage${guide.etape}-${nb}`, 30), marche = enGuide && nb > 0 && tg < 1.6;
  const ETAPES = [
    { id: 'passages', titre: '25 km/h, pas plus',
      texte: <>En France, une trottinette électrique ne doit pas dépasser <strong>25{NB}km/h</strong>, soit <strong>6,94{NB}m/s</strong>. On chronomètre à la main son passage sur <strong>20,0{NB}m</strong>.<div style={{ marginTop: 8 }}><Bouton clic={() => setNb(k => Math.min(10, k + 1))} on={nb < 10}>Faire un passage ({nb} sur 10)</Bouton></div></>,
      tache: { type: 'action', ok: nb >= 10, consigne: nb >= 10 ? 'Dix passages, et des durées différentes.' : 'Faites dix passages.' } },
    { id: 'sources', titre: 'D’où vient la dispersion ?',
      texte: <>La trottinette roule toujours de la même façon. Les durées vont pourtant de <strong>2,68</strong> à <strong>2,99{NB}s</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle est la principale source de cette dispersion ?', ordreFixe: true, bonne: 1,
        options: ['La longueur du décamètre', 'Le déclenchement à la main', 'La masse du conducteur'],
        expl: 'On déclenche et on arrête le chronomètre un peu tôt ou un peu tard. La distance, elle, a été mesurée une seule fois : elle ne change pas d’un passage à l’autre.', indice: 'Qu’est-ce qui est refait à chaque passage ?' } },
    { id: 'typeA', titre: 'La durée : une série', retenirTitre: 'Incertitude-type', retenir: <CarteTypeA/>,
      texte: <>La calculatrice donne : moyenne <strong>Δt{NB}={NB}2,82{NB}s</strong>, écart-type <strong>s{NB}={NB}0,104{NB}s</strong>, pour n{NB}={NB}10.{F_UA}</>,
      tache: { type: 'num', q: 'Incertitude-type u(Δt)', unite: 's', vrai: MAIN.ut, tol: 0.05, affiche: v => nbf(v, 3),
        calcul: () => ['u(Δt) = frac(s|sqrt(n)) = frac(0,104|sqrt(10)) = 0,033 s'],
        pieges: [[0.0104, 'Divisez par la racine de 10, pas par 10.'], [0.104, 'C’est l’écart-type : divisez-le par la racine de n.']],
        expl: 'C’est une évaluation de type A, à partir d’une série.', indice: 'La racine de 10 vaut environ 3,16.' } },
    { id: 'typeB', titre: 'La distance : une mesure unique',
      texte: <>La distance a été reportée <strong>une seule fois</strong> au décamètre, avec une précision de <strong>{nbf(PREC_D, 2)}{NB}m</strong>.{F_UB}</>,
      tache: { type: 'num', q: 'Incertitude-type u(d)', unite: 'm', vrai: MAIN.ud, tol: 0.05, affiche: v => nbf(v, 3),
        calcul: () => ['u(d) = frac(0,10|sqrt(3)) = 0,058 m'],
        pieges: [[0.1 / 3, 'Divisez par la racine de 3, pas par 3.'], [0.1, 'C’est la précision : divisez-la par la racine de 3.'], [0.1 * Math.sqrt(3), 'On divise par la racine de 3.']],
        expl: 'Cette relation est donnée dans les sujets : il faut savoir l’appliquer.', indice: 'La racine de 3 vaut environ 1,73.' } },
    { id: 'vitesse', titre: 'La vitesse',
      texte: <>d{NB}={NB}20,0{NB}m et Δt{NB}={NB}2,82{NB}s.{F_V}</>,
      tache: { type: 'num', q: 'Vitesse v de la trottinette', unite: 'm/s', vrai: MAIN.v, tol: 0.005, affiche: v => nbf(v, 2),
        calcul: () => ['v = frac(d|Δt) = frac(20,0|2,82) = 7,09 m/s'],
        pieges: [[2.82 / 20, 'On divise la distance par la durée.'], [MAIN.v * 3.6, 'C’est la valeur en km/h : la question demande des m/s.']],
        expl: 'C’est plus que 6,94 m/s. Mais de combien peut-on se tromper ?', indice: 'Distance divisée par durée.' } },
    { id: 'compose', titre: 'Composer les incertitudes', retenirTitre: 'Incertitude composée', retenir: <CarteCompose/>,
      texte: <>v dépend de d et de Δt. La relation fournie est :{F_C}On prend la racine carrée, puis on multiplie par v. Ici u(d){NB}={NB}0,058{NB}m et u(Δt){NB}={NB}0,033{NB}s, d{NB}={NB}20,0{NB}m, Δt{NB}={NB}2,82{NB}s, v{NB}={NB}7,09{NB}m/s.</>,
      tache: { type: 'num', q: 'Incertitude-type u(v)', unite: 'm/s', vrai: MAIN.uv, tol: 0.06, affiche: v => nbf(v, 3),
        calcul: () => ['frac(u(d)|d) = 0,0029 et frac(u(Δt)|Δt) = 0,0117', 'u(v) = 7,09 × sqrt(0,0029² + 0,0117²) = 0,086 m/s'],
        pieges: [[MAIN.v * (MAIN.ud / 20 + MAIN.ut / 2.82), 'On additionne les carrés, pas les rapports eux-mêmes.'], [Math.hypot(MAIN.ud / 20, MAIN.ut / 2.82), 'Il reste à multiplier par v.'], [Math.hypot(MAIN.ud, MAIN.ut), 'Il faut diviser chaque incertitude par sa grandeur : des m et des s ne s’additionnent pas.']],
        expl: 'u(v) a la même unité que v.', indice: 'Calculez d’abord u(d) divisé par d, puis u(Δt) divisé par Δt.' } },
    { id: 'poids', titre: 'Quelle source pèse le plus ?', retenirTitre: 'Poids des sources', retenir: <CartePoids/>,
      texte: <>On compare les deux rapports : pour la distance <strong>0,0029</strong>, pour la durée <strong>0,0117</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle mesure faut-il améliorer en premier ?', ordreFixe: true, bonne: 2,
        options: ['La distance, avec un meilleur ruban', 'Les deux, car elles pèsent autant', 'La durée, avec un meilleur déclenchement'],
        expl: 'Le rapport de la durée est quatre fois plus grand. Au carré, elle représente plus de 90 % du total.', indice: 'Le plus grand rapport domine.' } },
    { id: 'ecrire', titre: 'Écrire le résultat', retenirTitre: 'Écrire un résultat', retenir: <CarteEcrire/>,
      texte: <>La calculatrice affiche v{NB}={NB}7,0922{NB}m/s et u(v){NB}={NB}0,08556{NB}m/s.</>,
      tache: { type: 'qcm', q: 'Quelle écriture est cohérente ?', ordreFixe: true, bonne: 0,
        options: ['v = 7,09 m/s ; u(v) = 0,09 m/s', 'v = 7,0922 m/s ; u(v) = 0,09 m/s', 'v = 7,1 m/s ; u(v) = 0,086 m/s'],
        expl: 'La valeur et son incertitude-type s’arrêtent au même rang, ici le centième.', indice: 'Les deux nombres doivent avoir autant de chiffres après la virgule.' } },
    { id: 'ecart', titre: 'Compter l’écart', retenirTitre: 'Écart à la référence', retenir: <CarteEcart/>,
      texte: <>La référence est la limite : <strong>6,94{NB}m/s</strong>. On a v{NB}={NB}7,09{NB}m/s et u(v){NB}={NB}0,086{NB}m/s.{F_Z}</>,
      tache: { type: 'num', q: 'Écart, en nombre d’incertitudes-types', unite: '(sans unité)', vrai: 0.15 / 0.086, tol: 0.06, affiche: v => nbf(v, 1),
        calcul: () => ['écart = frac(|7,09 − 6,94||0,086|) = 1,7'],
        pieges: [[0.15, 'C’est l’écart en m/s : divisez-le par u(v).'], [7.09 / 0.086, 'Retranchez d’abord la référence.']],
        expl: 'La limite est à moins de deux incertitudes-types du résultat.', indice: 'Calculez d’abord 7,09 − 6,94.' } },
    { id: 'conclure', titre: 'Peut-on conclure ?',
      texte: <>L’écart vaut <strong>1,7</strong> incertitude-type. Ici, on convient de ne conclure à un dépassement qu’au-delà de <strong>2</strong>.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire de la trottinette ?', ordreFixe: true, bonne: 1,
        options: ['Elle dépasse la limite, c’est prouvé', 'La mesure ne permet pas de trancher', 'Elle respecte la limite, c’est prouvé'],
        expl: 'La valeur dépasse 6,94 m/s, mais pas assez au regard du doute. Il faut une mesure plus précise. Le seuil choisi dépend de l’enjeu : une sanction en demande un plus sévère qu’un contrôle d’atelier.', indice: 'Comparez 1,7 au seuil convenu.' } },
    { id: 'ameliorer', titre: 'Améliorer le protocole',
      texte: <>La durée est la source dominante.<div style={{ marginTop: 8 }}><Bouton clic={() => setCel(true)} on={!cel}>Poser des cellules photoélectriques</Bouton></div>{cel && <div style={{ marginTop: 8 }}>Dix passages : Δt{NB}={NB}2,81{NB}s, u(Δt){NB}={NB}0,0047{NB}s. On obtient v{NB}={NB}7,11{NB}m/s et u(v){NB}={NB}0,024{NB}m/s.</div>}</>,
      tache: { type: 'action', ok: cel, consigne: cel ? `L’écart à la limite vaut maintenant environ ${nbf(CEL.z, 0)} incertitudes-types : le dépassement est établi.` : 'Posez les cellules et observez le résultat.' } },
    { id: 'numerique', titre: 'Vérifier avec l’ordinateur',
      texte: <>Un logiciel tire au hasard <strong>5000</strong> couples (d, Δt) selon leurs incertitudes (série à la main) et calcule v pour chacun.<div style={{ marginTop: 8 }}><Bouton clic={() => setMc(true)} on={!mc}>Lancer la simulation</Bouton></div>{mc && <div style={{ marginTop: 8 }}>Écart-type des 5000 vitesses : <strong>{nbf(M.ecartType(M.monteCarlo(MAIN)), 3)}{NB}m/s</strong>.</div>}</>,
      tache: { type: 'action', ok: mc, consigne: mc ? 'On retrouve la valeur de u(v) donnée par la relation.' : 'Lancez la simulation.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Pour juger un résultat :<ul style={ULS}><li>évaluer chaque incertitude-type (série ou mesure unique) ;</li><li>les composer avec la relation fournie ou un logiciel ;</li><li>améliorer d’abord la source qui pèse le plus ;</li><li>compter l’écart à la référence en incertitudes-types, et conclure selon le contexte.</li></ul></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    if (idE === 'passages') { const tv = TEMPS_MAIN[nb - 1]; return <SceneTrottinette u={nb ? tg / 1.6 : 0} temps={tv == null ? null : marche ? tv * tg / 1.6 : tv} marche={marche} etroit={etroit}/>; }
    if (idE === 'sources') return <SceneTemps xs={TEMPS_MAIN} etroit={etroit}/>;
    if (idE === 'typeA') return <SceneTemps xs={TEMPS_MAIN} etroit={etroit} stats/>;
    if (idE === 'typeB' || idE === 'vitesse') return <SceneTrottinette u={1} temps={idE === 'vitesse' ? 2.82 : null} etroit={etroit}/>;
    if (idE === 'compose') return <SceneTrottinette u={1} temps={2.82} etroit={etroit}/>;
    if (idE === 'poids') return <ScenePoids p={MAIN.p} etroit={etroit} revele={reussi}/>;
    if (idE === 'ecrire') return <SceneTrottinette u={1} temps={2.82} etroit={etroit}/>;
    if (idE === 'ecart' || idE === 'conclure') return <SceneEcart v={MAIN.v} u={MAIN.uv} etroit={etroit} revele={reussi || idE === 'conclure'}/>;
    if (idE === 'ameliorer') return cel ? <SceneEcart v={CEL.v} u={CEL.uv} etroit={etroit} revele/> : <SceneTrottinette u={1} temps={2.82} etroit={etroit}/>;
    if (idE === 'numerique') return <SceneMC xs={mc ? M.monteCarlo(MAIN) : []} etroit={etroit}/>;
    return <SceneEcart v={CEL.v} u={CEL.uv} etroit={etroit} revele/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [methode, setMethode] = useState('main'), [dX, setDX] = useState(DIST), [nX, setNX] = useState(10), [udX, setUdX] = useState(PREC_D), [graine, setGraine] = useState(1), [vue, setVue] = useState('mesure');
  const temps = M.passages({ d: dX, n: nX, methode, graine }), B = M.bilanVitesse({ d: dX, ud: M.uTypeB(udX), temps });
  const verdictX = B.z < 2 ? 'On ne peut pas trancher.' : B.v > V_REF ? 'Le dépassement est établi.' : 'La trottinette respecte la limite.';
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous voir ?" valeur={vue} options={[['mesure', 'La mesure'], ['mc', 'La simulation numérique']]} onChange={setVue}/></div>
      <div className="ms-ex">
        <div className="ms-col">
          {vue === 'mesure' ? <><SceneTrottinette u={1} d={dX} temps={B.t} cellules={methode === 'cellules'} etroit={etroit}/><SceneEcart v={B.v} u={B.uv} revele lo={6.6} hi={7.6}/><ScenePoids p={B.p}/></>
            : <SceneMC xs={M.monteCarlo(B)} etroit={etroit}/>}
          <div role="status" style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, textAlign: 'center' }}>Écart : {nbf(B.z, 1)} incertitudes-types. {verdictX}</div>
        </div>
        <div className="ms-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
            <Seg label="Chronométrage" valeur={methode} options={[['main', 'À la main'], ['cellules', 'Cellules']]} onChange={setMethode}/>
            <Curseur nom="Distance" texte={`${dX} m`} v={dX} min={5} max={50} pas={5} f={setDX}/>
            <Curseur nom="Précision sur la distance" texte={`${nbf(udX, 2)} m`} v={udX} min={0.01} max={0.3} pas={0.01} f={setUdX}/>
            <Curseur nom="Nombre de passages n" texte={`${nX}`} v={nX} min={3} max={30} pas={1} f={setNX}/>
            <Bouton clic={() => setGraine(g => g + 1)}>Refaire les passages</Bouton>
          </div>
          <Puces l={[['v', `${nbf(B.v, 3)} m/s`, ORANGE], ['u(v)', `${nbf(B.uv, 3)} m/s`, VERT], ['u(Δt)', `${nbf(B.ut, 4)} s`]]}/>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>La trottinette simulée roule à vitesse constante. Seuil retenu ici : 2 incertitudes-types.</div>
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [genre, setGenre] = useState('compose'), [tir, setTir] = useState({ d: null, k: 0 });
  const nouveau = g => { setGenre(g); setTir(o => ({ d: M.tirage487(g, o.d), k: o.k + 1 })); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !tir.d) nouveau(genre); };
  if (mode === 'defi' && !tir.d) setTir({ d: M.tirage487(genre), k: 1 });
  const d = tir.d;
  const pres = (x, v, t = 0.05) => Math.abs(x - v) <= t * Math.abs(v);
  const mesures = d && d.genre !== 'ecart' && <>Distance <strong>d{NB}={NB}{nbf(d.d, 1)}{NB}m</strong>, u(d){NB}={NB}<strong>{nbf(d.ud, 2)}{NB}m</strong>. Durée <strong>Δt{NB}={NB}{nbf(d.t, 2)}{NB}s</strong>, u(Δt){NB}={NB}<strong>{nbf(d.ut, 2)}{NB}s</strong>.</>;
  const def = d && (d.genre === 'compose' ? { titre: 'l’incertitude composée', enonce: <>{mesures} La vitesse vaut <strong>v{NB}={NB}{nbf(d.v, 2)}{NB}m/s</strong>. Calculez u(v).</>, unite: 'm/s',
      juger: x => { const ok = pres(x, d.vrai, 0.06); return [ok, ok ? 'Juste.' : pres(x, d.vrai / d.v, 0.06) ? 'Il reste à multiplier par v.' : pres(x, d.v * (d.ud / d.d + d.ut / d.t)) ? 'On additionne les carrés des rapports.' : 'Additionnez les carrés des deux rapports, prenez la racine carrée, puis multipliez par v.']; },
      indice: F_C, correction: `u(v) = ${nbf(d.v, 2)} × sqrt(frac(${nbf(d.ud, 2)}|${nbf(d.d, 1)})² + frac(${nbf(d.ut, 2)}|${nbf(d.t, 2)})²) = ${nbf(d.vrai, 3)} m/s.` }
    : d.genre === 'ecart' ? { titre: 'l’écart à la référence', enonce: <>Une mesure donne <strong>v{NB}={NB}{nbf(d.m, 2)}{NB}m/s</strong> avec u(v){NB}={NB}<strong>{String(d.u).replace('.', ',')}{NB}m/s</strong>. La référence vaut <strong>{nbf(d.ref, 2)}{NB}m/s</strong>. À combien d’incertitudes-types est l’écart ?</>, unite: 'fois u(v)',
      juger: x => { const ok = pres(x, d.vrai, 0.05); return [ok, ok ? 'Juste.' : pres(x, Math.abs(d.m - d.ref)) ? 'C’est l’écart en m/s : divisez-le par u(v).' : 'Retranchez les deux valeurs, puis divisez par u(v).']; },
      indice: F_Z, correction: `écart = frac(|${nbf(d.m, 2)} − ${nbf(d.ref, 2)}||${String(d.u).replace('.', ',')}|) = ${nbf(d.vrai, 1)}.` }
    : { titre: 'la source qui pèse le plus', enonce: <>{mesures} Quelle mesure faut-il améliorer en premier ?</>, choix: [['d', 'La distance'], ['t', 'La durée']],
      juger: v => [v === d.vrai, v === d.vrai ? 'Juste.' : 'Comparez les rapports u(d) divisé par d et u(Δt) divisé par Δt, pas u(d) et u(Δt).'],
      indice: <>Comparez les incertitudes relatives, sans unité.</>, correction: `frac(u(d)|d) = ${nbf(d.ud / d.d, 4)} et frac(u(Δt)|Δt) = ${nbf(d.ut / d.t, 4)}.` });
  const defi = { d: def, cle: tir.k, genre, genres: [['compose', 'Composer'], ['ecart', 'Référence'], ['poids', 'Poids']], setGenre: nouveau, nouveau: () => nouveau(genre),
    noter: { compose: noterA, ecart: noterB, poids: noterC }[genre], suivi: { compose: suiviA, ecart: suiviB, poids: suiviC }[genre],
    scene: d && (d.genre === 'ecart' ? <SceneEcart v={d.m} u={d.u} vref={d.ref} etroit={etroit} lo={Math.min(d.m, d.ref) - 4 * d.u} hi={Math.max(d.m, d.ref) + 4 * d.u}/> : <SceneTrottinette u={1} d={d.d} temps={d.t} etroit={etroit}/>) };

  return <CadreMesure refe={ref} etroit={etroit} simId={SIM_ID} mode={mode} changerMode={changerMode} titre="Incertitude composée : la trottinette dépasse-t-elle 25 km/h ?"
    accroche="Un décamètre, un chronomètre et une limite à ne pas dépasser : que peut-on vraiment affirmer ?" etapes={ETAPES} guide={guide} setGuide={setGuide} sceneGuide={sceneGuide()} exploration={exploration} defi={defi}
    essayer={<><li>En chronométrant à la main, quelle distance faut-il pour établir le dépassement ?</li><li>Avec les cellules, quelle source d’incertitude devient la plus importante ?</li><li>Multiplier par trois le nombre de passages divise-t-il u(Δt) par trois ?</li></>}
    retenir={<ul style={ULS}><li>Série :{F_UA}</li><li>Mesure unique :{F_UB}</li><li>Vitesse :{F_V}{F_C}</li><li>Référence :{F_Z}</li></ul>}
    hypotheses={<><li><strong>La trottinette et les mesures</strong> sont inventées. La limite de 25{NB}km/h est celle du code de la route pour ces engins en France.</li><li><strong>Vitesse supposée constante</strong> sur la distance chronométrée.</li><li><strong>Incertitude composée</strong> : la relation suppose d et Δt mesurés indépendamment.</li><li><strong>Mesure unique</strong> : u = précision divisée par √3 est la relation fournie ici.</li><li><strong>Seuil de 2 incertitudes-types</strong> : convention pour l’exercice. Un vrai contrôle suit des règles de métrologie légale, avec des marges propres.</li></>}/>;
}
