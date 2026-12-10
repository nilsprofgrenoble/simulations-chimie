import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as H from "./hygroModele";
import { BancHygro, GrapheHygro, StyleHygro, useStabilise } from "./HygroScene";
import { SvgEtalonCarte, SvgCourbeEtaCarte, SvgValiderCarte, SvgGammeCarte, SvgDemarcheCarte } from "./HygroSchemas";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 373 — « Étalonner un capteur : courbe d'étalonnage et gamme adaptée » (première STL, SPCL, Instrumentation : instruments de mesure).
//  Une idée : on étalonne un capteur d'humidité avec des étalons (bocaux de solutions saturées de sels, d'humidité relative connue), on trace et on modélise
//  la courbe d'étalonnage, on s'en sert pour mesurer, on valide en comparant les écarts aux étalons à l'incertitude-type, et on vérifie que la gamme
//  d'étalonnage encadre la mesure (au-delà, la caractéristique s'incurve).
//  Capacités visées (jamais affichées) : tracer et exploiter une courbe d'étalonnage ; vérifier que le choix de la gamme d'étalonnage est adapté à la mesure ;
//  discuter de la validité d'un résultat en comparant l'écart à la référence et l'incertitude-type ; identifier des sources d'erreurs.
//  Notions reprises du Moodle SPCL « Instrumentation 1ère », séquence 3, sans ses situations (ni photodiode, ni thermocouple, ni masses, ni diiode, ni Pt100).
// ====================================================
const BLEU = '#0369a1', NB = H.NB, nb = H.nbf;
const SIM_ID = 373, CLE_GUIDE = 'eta1-guide-v1';
declarerDefis(SIM_ID, [['mesure', 'Mesurer avec un étalonnage'], ['gamme', 'Choisir les étalons']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const IDS = ['etalon', 'mesures', 'modele', 'mesurer', 'verifier', 'incert', 'hypothese', 'gamme', 'etendre', 'courbure', 'local', 'bilan'];
const G1 = H.gammeDe(H.ETALONS_1), G2 = H.gammeDe(H.ETALONS_2);
const AIR_SALLE = { id: 'air', f: 'air', nom: 'air de la salle de TP', hr: null };
const AIR_SERRE = { id: 'air', f: 'air', nom: 'air d’une serre', hr: null };
const U_AIR_PARCOURS = { salle: H.U_SALLE, serre: H.U_HUMIDE };
// ce que montre chaque étape
const SCENES = {
  etalon: { sels: H.ETALONS_1 },
  mesures: { sels: H.ETALONS_1, noter: true, graphe: true, table: true },
  modele: { sels: H.ETALONS_1, graphe: true, table: true, m1: true },
  mesurer: { sels: H.ETALONS_1, air: 'salle', graphe: true, table: true, m1: true, lecture: true },
  verifier: { sels: H.ETALONS_1, graphe: true, table: true, m1: true },
  incert: { sels: H.ETALONS_1, graphe: true, table: true, m1: true, ecarts: true },
  hypothese: { sels: H.ETALONS_1, graphe: true, table: true, m1: true, ecarts: true },
  gamme: { sels: H.ETALONS_1, air: 'serre', graphe: true, table: true, m1: true, lecture: true, ecarts: true },
  etendre: { sels: [...H.ETALONS_1, 'kcl', 'k2so4'], noter: true, graphe: true, table: true, m1: true, ecarts: true },
  courbure: { sels: [...H.ETALONS_1, 'kcl', 'k2so4'], graphe: true, table: true, m1: true, ecarts: true },
  local: { sels: [...H.ETALONS_1, 'kcl', 'k2so4'], air: 'serre', graphe: true, table: true, m1: true, m2: true, lecture: true, ecarts: true },
  bilan: { sels: [...H.ETALONS_1, 'kcl', 'k2so4'], graphe: true, table: true, m1: true, m2: true, ecarts: true },
};
const th = { padding: '4px 6px', borderBottom: `1.5px solid ${KIT.bord}`, textAlign: 'right', fontWeight: 700, color: KIT.txt2, fontSize: 13 };
const td = { padding: '3px 6px', textAlign: 'right', fontFamily: 'ui-monospace, monospace', fontSize: 13.5 };

// tableau des étalons mesurés
function TableEtalons({ ids, mesures, modele, ecarts, uhr, inclus, basculer }) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 6 }}>
      <thead><tr>
        {inclus && <th style={{ ...th, textAlign: 'center' }}>modèle</th>}
        <th style={{ ...th, textAlign: 'left' }}>étalon</th><th style={th}>HR réf. (%)</th><th style={th}>U (V)</th>
        {ecarts && <><th style={th}>HR calc. (%)</th><th style={th}>ER (%)</th></>}
      </tr></thead>
      <tbody>{ids.map(id => {
        const s = H.sel(id), u = mesures[id], hc = u != null && modele ? H.hrDeU(modele, u) : null, er = hc != null ? Math.abs(s.hr - hc) : null;
        return (<tr key={id}>
          {inclus && <td style={{ ...td, textAlign: 'center' }}>{u != null && <input type="checkbox" checked={inclus.includes(id)} onChange={() => basculer(id)} aria-label={`Utiliser ${s.f} pour le modèle`} style={{ width: 20, height: 20 }}/>}</td>}
          <td style={{ ...td, textAlign: 'left', fontFamily: 'inherit', fontWeight: 700 }}>{s.f}</td><td style={td}>{nb(s.hr, 1)}</td><td style={td}>{u != null ? nb(u, 3) : '—'}</td>
          {ecarts && <><td style={td}>{hc != null ? nb(hc, 1) : '—'}</td><td style={{ ...td, fontWeight: 700, color: er == null ? KIT.txt : uhr != null && er > uhr ? '#dc2626' : '#15803d' }}>{er != null ? nb(er, 2) : '—'}</td></>}
        </tr>);
      })}</tbody>
    </table>);
}
const Equation = ({ m, g, couleur, nom }) => (<div style={{ fontSize: 14, color: KIT.txt, background: '#fff', border: `1.5px solid ${couleur}`, borderRadius: 8, padding: '5px 8px', marginTop: 6, lineHeight: 1.45 }}>
  <strong style={{ color: couleur }}>{nom}</strong> : <strong>{H.equation(m)}</strong> (HR en %, U en V), établi de {nb(g[0], 1)} à {nb(g[1], 1)}{NB}%</div>);

// ---------- scène du parcours ----------
function SceneGuide({ id, mesures, noter, cible, setCible }) {
  const sc = SCENES[id];
  const places = [...sc.sels.map(H.sel), ...(sc.air ? [sc.air === 'salle' ? AIR_SALLE : AIR_SERRE] : [])];
  const cibleEff = sc.air ? 'air' : places.some(p => p.id === cible) ? cible : null;
  const uCible = cibleEff === 'air' ? U_AIR_PARCOURS[sc.air] : cibleEff ? H.mesureSel(H.sel(cibleEff)) : null;
  const [uAff, stable] = useStabilise(uCible);
  const pts = sc.sels.filter(k => mesures[k] != null).map(k => ({ x: H.sel(k).hr, y: mesures[k], hors: !H.ETALONS_1.includes(k) }));
  const dejaNote = cibleEff && cibleEff !== 'air' && mesures[cibleEff] != null;
  const uhr = sc.ecarts ? H.uHR(H.U_U, H.M1.a) : null;
  const ariaB = `Banc d’étalonnage : ${places.length} emplacements (bocaux d’étalons et air), la sonde est ${cibleEff ? `dans ${cibleEff === 'air' ? 'l’air' : `le bocal de ${H.sel(cibleEff).nom}`}` : 'en attente'} ; le voltmètre indique ${uAff == null ? 'rien' : `${nb(uAff, 3)} volts`}.`;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <BancHygro places={places} cible={cibleEff} onChoisir={sc.air ? null : setCible} uAff={uAff} stable={stable} aria={ariaB} invite={!cibleEff && !sc.air}/>
        {sc.noter && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '6px 6px 2px' }}>
          <button onClick={() => noter(cibleEff)} disabled={!cibleEff || !stable || dejaNote} style={styleBouton(!!cibleEff && stable && !dejaNote, BLEU)}><Pic n="plus"/>Noter la tension</button>
          <span style={{ fontSize: 13.5, color: KIT.txt2 }}>{!cibleEff ? 'Touchez un bocal.' : !stable ? 'Attendez que la mesure soit stable.' : dejaNote ? 'Déjà noté : choisissez un autre bocal.' : 'Mesure stable : vous pouvez la noter.'}</span>
        </div>}
        {sc.table && <TableEtalons ids={sc.sels} mesures={mesures} modele={sc.ecarts ? H.M1 : null} ecarts={sc.ecarts} uhr={uhr}/>}
      </div>
      {sc.graphe && <div style={{ ...styleBoite, padding: 6 }}>
        <GrapheHygro points={pts} modele={sc.m1 ? H.M1 : null} gamme={sc.m1 ? G1 : null} modele2={sc.m2 ? H.M2 : null} gamme2={sc.m2 ? G2 : null}
          lectureU={sc.lecture ? { u: U_AIR_PARCOURS[sc.air], m: sc.m2 ? H.M2 : H.M1 } : null}
          aria={`Courbe d’étalonnage : tension U en volts en fonction de l’humidité relative en %, ${pts.length} étalons mesurés${sc.m1 ? ', avec la droite modèle' : ''}.`}/>
        {sc.m1 && <Equation m={H.M1} g={G1} couleur="#2563eb" nom="Modèle du tableur"/>}
        {sc.m2 && <Equation m={H.M2} g={G2} couleur="#7c3aed" nom="Modèle sur les étalons humides"/>}
      </div>}
    </div>);
}

// ---------- exploration ----------
const HR_AIR = [28, 37, 46, 58, 66, 81, 88, 93];
const exInitial = () => ({ cible: null, mesures: {}, inclus: [], hrAir: 46, reel: false });
function HygroExplore({ ex, setEx }) {
  const places = [...H.SELS, { id: 'air', f: 'air', nom: 'air d’une pièce', hr: null }];
  const uCible = ex.cible === 'air' ? H.mesureHR(ex.hrAir) : ex.cible ? H.mesureSel(H.sel(ex.cible)) : null;
  const [uAff, stable] = useStabilise(uCible);
  const m = ex.inclus.length >= 2 ? H.modeleDe(ex.inclus) : null, g = m ? H.gammeDe(ex.inclus) : null;
  const pts = H.SELS.filter(s => ex.mesures[s.id] != null).map(s => ({ x: s.hr, y: ex.mesures[s.id], hors: !ex.inclus.includes(s.id) }));
  const s = ex.cible && ex.cible !== 'air' ? H.sel(ex.cible) : null, dejaNote = s && ex.mesures[s.id] != null;
  const noter = () => setEx(x => ({ ...x, mesures: { ...x.mesures, [s.id]: H.mesureSel(s) }, inclus: x.inclus.includes(s.id) ? x.inclus : [...x.inclus, s.id] }));
  const basculer = id => setEx(x => ({ ...x, inclus: x.inclus.includes(id) ? x.inclus.filter(k => k !== id) : [...x.inclus, id] }));
  const hrc = m && uAff != null && stable ? H.hrDeU(m, uCible) : null;
  const message = !ex.cible ? 'Touchez un bocal : la sonde y entre et le voltmètre rejoint peu à peu sa valeur d’équilibre. Notez la tension de plusieurs étalons : la droite modèle apparaît dès deux étalons cochés. Touchez ensuite la fenêtre « air » pour mesurer une humidité inconnue.'
    : !stable ? 'La sonde se met à l’équilibre avec l’air du bocal : attendez une valeur stable avant de noter.'
      : ex.cible === 'air' ? (m ? `Avec le modèle, U = ${nb(uCible, 3)} V donne HR = ${nb(hrc, 1)} %. ${H.dansGamme(g, hrc) ? 'Cette valeur est dans la gamme des étalons cochés : le résultat est fiable.' : `Attention : cette valeur est hors de la gamme des étalons cochés (${nb(g[0], 1)} à ${nb(g[1], 1)} %) : c’est une extrapolation.`}` : 'Cochez au moins deux étalons mesurés pour obtenir un modèle.')
        : `Étalon ${s.f} : HR de référence ${nb(s.hr, 1)} %, U = ${nb(uCible, 3)} V.${m ? ` Le modèle donne ${nb(hrc, 1)} %, soit un écart de ${nb(Math.abs(s.hr - hrc), 2)} %.` : ''}`;
  return (
    <div>
      <StyleAnim/>
      <div className="hy-ex">
        <div className="hy-banc" style={{ ...styleBoite, padding: 6 }}>
          <BancHygro places={places} cible={ex.cible} onChoisir={id => setEx(x => ({ ...x, cible: id }))} uAff={uAff} stable={stable} invite={!ex.cible}
            aria={`Banc d’étalonnage : sept bocaux d’étalons d’humidité et l’air d’une pièce ; le voltmètre indique ${uAff == null ? 'rien' : `${nb(uAff, 3)} volts`}.`}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '6px 4px 2px' }}>
            <button onClick={noter} disabled={!s || !stable || dejaNote} style={styleBouton(!!s && stable && !dejaNote, BLEU)}><Pic n="plus"/>Noter la tension</button>
            <button onClick={() => setEx(x => ({ ...x, hrAir: HR_AIR[(HR_AIR.indexOf(x.hrAir) + 3) % HR_AIR.length], cible: 'air' }))} style={styleBouton(false, '#334155')}>Changer l’air à mesurer</button>
            {Object.keys(ex.mesures).length > 0 && <button onClick={() => setEx(x => ({ ...x, mesures: {}, inclus: [] }))} style={styleBouton(false)}>Tout effacer</button>}
          </div>
        </div>
        <div className="hy-regl" style={{ ...styleBoite, padding: 8 }}>
          <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 2 }}>Cochez les étalons utilisés pour le modèle : la gamme d’étalonnage va du plus petit au plus grand étalon coché.</div>
          <TableEtalons ids={H.SELS.map(x => x.id)} mesures={ex.mesures} modele={m} ecarts={!!m} uhr={m ? H.uHR(H.U_U, m.a) : null} inclus={ex.inclus} basculer={basculer}/>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, fontSize: 14, color: KIT.txt }}>
            <input type="checkbox" checked={ex.reel} onChange={() => setEx(x => ({ ...x, reel: !x.reel }))} style={{ width: 20, height: 20 }}/>Montrer la vraie réponse du capteur (pointillés gris)
          </label>
        </div>
        <div className="hy-graphe" style={{ ...styleBoite, padding: 6, alignSelf: 'start' }}>
          <GrapheHygro points={pts} modele={m} gamme={g} reel={ex.reel} courant={s && stable ? { x: s.hr, y: uCible } : null}
            lectureU={ex.cible === 'air' && stable && m ? { u: uCible, m } : null}
            aria={`Courbe d’étalonnage : ${pts.length} étalons mesurés${m ? `, modèle ${H.equation(m)}` : ''}.`}/>
          {m && <Equation m={m} g={g} couleur="#2563eb" nom="Modèle"/>}
        </div>
      </div>
      <div role="status" aria-live="polite" style={{ minHeight: 48, margin: '10px auto 0', maxWidth: 920, fontSize: 15, lineHeight: 1.5, color: KIT.txt2 }}>{message}</div>
      <Chips items={[['U (voltmètre)', uAff == null ? '—' : `${nb(uAff, 3)}${NB}V`, '#ea580c'], ['HR de référence', s ? `${nb(s.hr, 1)}${NB}%` : ex.cible === 'air' ? 'inconnue' : '—', '#2563eb'], ['HR calculée', hrc != null ? `${nb(hrc, 1)}${NB}%` : '—', hrc != null && !H.dansGamme(g, hrc) ? '#dc2626' : '#15803d'], ['u(HR)', m ? `${nb(H.uHR(H.U_U, m.a), 2)}${NB}%` : '—', '#0f172a']]}/>
    </div>);
}

export function SimulationHygro() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviM, noterM] = useCompteurDefi(), [suiviG, noterG] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [mesures, setMesures] = useEtatPersistant('eta1-mesures-v1', {});
  const [cible, setCible] = useState(null);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('mesure');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const [ex, setEx] = useState(exInitial);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const noter = id => { if (id && id !== 'air') setMesures(m => ({ ...m, [id]: H.mesureSel(H.sel(id)) })); };
  // les étapes après les relevés retrouvent leurs mesures même si l'élève revient plus tard
  const mesuresVues = (() => {
    const m = { ...mesures };
    if (idx >= 2) H.ETALONS_1.forEach(k => { if (m[k] == null) m[k] = H.mesureSel(H.sel(k)); });
    if (idx >= 9) ['kcl', 'k2so4'].forEach(k => { if (m[k] == null) m[k] = H.mesureSel(H.sel(k)); });
    return m;
  })();
  const okReleve = H.ETALONS_1.every(k => mesures[k] != null), okEtendre = ['kcl', 'k2so4'].every(k => mesures[k] != null);
  const er = H.ecarts(H.M1, H.ETALONS_1), uhr = H.uHR(H.U_U, H.M1.a);
  const erTxt = er.map(e => nb(e.er, 2)).join(' ; ');

  // ---------- étapes du parcours ----------
  const ETAPES = [
    { id: 'etalon', titre: 'Des étalons d’humidité',
      texte: <>On veut étalonner un <strong>capteur d’humidité</strong> : sa tension de sortie <strong>U</strong> (en V) dépend de l’<strong>humidité relative HR</strong> de l’air (en %). Pour cela, on utilise des bocaux fermés contenant chacun une <strong>solution saturée d’un sel</strong> (avec des cristaux en excès). À 25{NB}°C, l’air enfermé au-dessus de chaque solution prend une humidité relative connue, indiquée sous le bocal (par exemple 75,3{NB}% pour le chlorure de sodium NaCl).</>,
      tache: { type: 'qcm', q: 'Quel rôle jouent ces bocaux dans l’étalonnage ?', ordreFixe: true, bonne: 2,
        options: ['Ils sèchent la sonde du capteur avant chaque nouvelle mesure', 'Ils mesurent l’humidité de l’air à la place du capteur', 'Ce sont des étalons : ils imposent une humidité connue', 'Ils rendent la caractéristique du capteur affine et linéaire'],
        expl: 'Chaque bocal impose une humidité relative de référence, connue à l’avance : c’est un étalon. On relève la tension du capteur pour chacun, ce qui donne des couples (HR, U).',
        indice: 'Un étalon est un objet dont la grandeur à mesurer a une valeur de référence connue.' } },
    { id: 'mesures', titre: 'Mesurer la tension pour chaque étalon',
      retenirTitre: 'Étalonner avec des étalons',
      retenir: <><SvgEtalonCarte/><ul style={ULS}>
        <li>Un <strong>étalon</strong> a une valeur de référence connue de la grandeur d’entrée E.</li>
        <li><strong>Étalonner</strong>, c’est relever la sortie S pour plusieurs étalons pour établir la relation S = f(E).</li></ul></>,
      texte: <>Touchez un bocal : la sonde y entre. L’air du bocal et la sonde doivent se mettre à l’<strong>équilibre</strong> : en vrai, il faut attendre de une à plusieurs heures, bocal fermé ; ici, l’attente est accélérée à quelques secondes. Attendez que la mesure soit stable, puis cliquez sur « Noter la tension ». Faites-le pour les <strong>quatre étalons</strong>.</>,
      tache: { type: 'action', ok: okReleve, consigne: okReleve ? '✓ Les quatre étalons sont mesurés : les points de la courbe d’étalonnage sont placés.' : 'Notez la tension stable des quatre étalons.', attente: okReleve ? null : `Étalons notés : ${H.ETALONS_1.filter(k => mesures[k] != null).length} / 4.` } },
    { id: 'modele', titre: 'Modéliser la courbe d’étalonnage',
      texte: <>La <strong>courbe d’étalonnage</strong> donne U en fonction de HR. Le tableur modélise les quatre points par une droite (encadré bleu sous le graphique) ; ce modèle n’est établi qu’entre le plus petit et le plus grand étalon : c’est la <strong>gamme d’étalonnage</strong> (bande verte).</>,
      tache: { type: 'qcm', q: 'Pourquoi utilise-t-on quatre étalons plutôt qu’un seul ?', ordreFixe: true, bonne: 0,
        options: ['Deux points définissent une droite : les autres vérifient l’alignement', 'Chaque étalon corrige la mesure faite avec l’étalon précédent', 'Le capteur s’use : il faut le recharger avec plusieurs solutions', 'Plusieurs étalons rendent le capteur plus sensible et plus fidèle'],
        expl: 'Un seul point ne fixe pas une droite (il faut trouver a et b). Avec plusieurs étalons, on vérifie que les points sont bien alignés et on répartit le modèle sur toute la gamme.',
        indice: 'Combien de points faut-il pour tracer une droite ? Et comment savoir si la relation est vraiment une droite ?' } },
    { id: 'mesurer', titre: 'Mesurer une humidité inconnue',
      retenirTitre: 'La courbe d’étalonnage',
      retenir: <><SvgCourbeEtaCarte/><ul style={ULS}>
        <li>On trace S en fonction de E pour les étalons, puis on <strong>modélise</strong> (souvent une droite).</li>
        <li>Pour une mesure : on part de S, on rejoint le modèle, on lit (ou on calcule) E.</li></ul></>,
      texte: <>On place la sonde dans l’<strong>air de la salle de TP</strong>. Une fois stable, le voltmètre indique <strong>U = 2,05{NB}V</strong> (trait orange). Le modèle du tableur est <strong>U = 0,0308 × HR + 0,809</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’humidité relative de la salle (en %) ?', unite: '%', vrai: H.hrDeU(H.M1, H.U_SALLE), tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'HR de la salle',
        calcul: () => ['U = 0,0308 × HR + 0,809, donc HR = frac(U − 0,809|0,0308).', 'HR = frac(2,05 − 0,809|0,0308) = frac(1,241|0,0308) = 40,3 %.', '40,3 % est dans la gamme d’étalonnage (11,3 à 75,3 %) : le résultat est fiable.'],
        pieges: [[2.05 / 0.0308, 'Vous avez fait frac(U|0,0308) en oubliant l’ordonnée à l’origine 0,809 V.', 0.01], [(2.05 + 0.809) / 0.0308, 'Erreur de signe : on retranche 0,809, HR = frac(U − 0,809|0,0308).', 0.01], [0.0308 * 2.05 + 0.809, 'Vous avez appliqué la relation à l’envers : on connaît U, on cherche HR.']],
        expl: 'HR = frac(2,05 − 0,809|0,0308) ≈ 40,3 %.', indice: 'Isolez HR dans U = 0,0308 × HR + 0,809 : retranchez 0,809, puis divisez par 0,0308.' } },
    { id: 'verifier', titre: 'Le modèle retrouve-t-il les étalons ?',
      texte: <>Pour vérifier l’étalonnage, on applique le modèle aux étalons eux-mêmes. Pour le chlorure de magnésium MgCl₂, la tension notée est <strong>U = {nb(H.mesureSel(H.sel('mgcl2')), 3)}{NB}V</strong> et l’humidité de référence <strong>32,8{NB}%</strong>.</>,
      tache: { type: 'num', q: 'Quelle humidité le modèle donne-t-il pour cet étalon (en %) ?', unite: '%', vrai: H.hrDeU(H.M1, H.mesureSel(H.sel('mgcl2'))), tol: 0.005, affiche: v => nb(v, 1), cs: 3, carnet: 'HR calculée pour MgCl₂',
        calcul: () => [`HR = frac(U − 0,809|0,0308) = frac(${nb(H.mesureSel(H.sel('mgcl2')), 3)} − 0,809|0,0308) = 32,5 %.`, 'L’écart avec la référence est ER = |32,8 − 32,5| ≈ 0,3 %.'],
        pieges: [[32.8, 'C’est la valeur de référence de l’étalon : on demande la valeur calculée avec le modèle.', 0.002]],
        expl: 'Le modèle donne 32,5 % au lieu de 32,8 % : écart ER ≈ 0,3 %. Le tableau affiche maintenant ces écarts pour les quatre étalons.', indice: 'Même calcul qu’à l’étape précédente, avec la tension notée pour MgCl₂.' } },
    { id: 'incert', titre: 'L’incertitude due au voltmètre',
      texte: <>D’après la notice du voltmètre, l’incertitude-type sur la tension est <strong>u(U) = 0,006{NB}V</strong>. Elle se reporte sur l’humidité par la sensibilité du capteur, le coefficient directeur du modèle (0,0308{NB}V/%) : <strong>u(HR) = <Frac haut={<>u(U)</>} bas={<>sensibilité</>}/></strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(HR) (en %) ?', unite: '%', vrai: uhr, tol: 0.06, affiche: v => nb(v, 2), cs: 2, carnet: 'u(HR) due au voltmètre',
        calcul: () => ['u(HR) = frac(u(U)|sensibilité) = frac(0,006 V|0,0308 V/%).', 'u(HR) ≈ 0,19 %.'],
        pieges: [[0.006 * 0.0308, 'Vous avez multiplié : il faut diviser u(U) par la sensibilité.'], [0.0308 / 0.006, 'Le rapport est inversé : u(HR) = frac(u(U)|sensibilité).']],
        expl: 'u(HR) = frac(0,006|0,0308) ≈ 0,19 %.', indice: 'u(HR) = frac(u(U)|sensibilité), avec u(U) en V et la sensibilité en V/%.' } },
    { id: 'hypothese', titre: 'Les écarts et l’incertitude',
      texte: <>Hypothèse : « l’incertitude sur HR ne vient que du voltmètre ». Si elle est vraie, tous les écarts ER aux étalons doivent être <strong>inférieurs à u(HR) = 0,19{NB}%</strong>. Le tableau donne les écarts des quatre étalons : {erTxt}{NB}% (en rouge ceux qui dépassent u(HR)).</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 3,
        options: ['Tous les écarts restent sous u(HR) : seule l’incertitude du voltmètre compte ici', 'Les écarts prouvent que le capteur est cassé', 'Il faut supprimer les étalons dont l’écart est trop grand', 'Des écarts dépassent u(HR) : d’autres sources d’erreur existent'],
        expl: 'Deux écarts (0,33 et 0,25 %) dépassent 0,19 % : le voltmètre n’explique pas tout. D’autres sources d’erreur interviennent : incertitude sur l’humidité des étalons eux-mêmes (quelques dixièmes de %), température qui n’est pas exactement 25 °C, équilibre pas tout à fait atteint, dispersion et hystérésis propres au capteur.',
        indice: 'Comparez chaque écart du tableau à 0,19 %.' } },
    { id: 'gamme', titre: 'Mesurer dans une serre très humide',
      retenirTitre: 'Valider l’étalonnage',
      retenir: <><SvgValiderCarte/><ul style={ULS}>
        <li>Pour chaque étalon : <strong>ER = |E(référence) − E(calculée)|</strong>.</li>
        <li>Si tous les ER ≤ u(E), l’étalonnage est validé ; sinon, d’autres <strong>sources d’erreur</strong> interviennent.</li></ul></>,
      texte: <>On emporte le capteur dans une <strong>serre très humide</strong>. Le voltmètre indique <strong>U = 3,60{NB}V</strong>. Avec le modèle U = 0,0308 × HR + 0,809, le calcul donne HR = 90,6{NB}%. Rappel : le modèle a été établi avec des étalons de 11,3 à 75,3{NB}%.</>,
      tache: { type: 'qcm', q: 'Ce résultat de 90,6 % est-il fiable ?', ordreFixe: true, bonne: 1,
        options: ['Oui, l’équation du modèle s’applique à toute tension mesurée', 'Non : 90,6 % est en dehors de la gamme des étalons', 'Oui, car la tension reste inférieure à 5 V', 'Non, car la tension mesurée n’est jamais stable'],
        expl: '90,6 % est au-delà du plus grand étalon (75,3 %) : on a prolongé la droite sans savoir si le capteur reste affine. C’est une extrapolation : rien ne garantit le résultat.',
        indice: 'Regardez la bande verte : la valeur cherchée est-elle dedans ?' } },
    { id: 'etendre', titre: 'Ajouter des étalons plus humides',
      texte: <>Pour le savoir, on mesure deux étalons plus humides : le chlorure de potassium <strong>KCl (84,3{NB}%)</strong> et le sulfate de potassium <strong>K₂SO₄ (97,3{NB}%)</strong>. Notez leur tension stable, comme pour les quatre premiers.</>,
      tache: { type: 'action', ok: okEtendre, consigne: okEtendre ? '✓ Les deux nouveaux étalons sont mesurés.' : 'Notez la tension stable de KCl et de K₂SO₄.', attente: okEtendre ? null : `Nouveaux étalons notés : ${['kcl', 'k2so4'].filter(k => mesures[k] != null).length} / 2.` } },
    { id: 'courbure', titre: 'Que montrent les étalons humides ?',
      texte: <>Comparez les deux nouveaux points (cercles violets) au prolongement de la droite (pointillés bleus). Le tableau donne leurs écarts avec le modèle de départ.</>,
      tache: { type: 'qcm', q: 'Que montrent les points de KCl et de K₂SO₄ ?', ordreFixe: true, bonne: 2,
        options: ['Ils sont sur le prolongement de la droite : le modèle reste valable', 'Le capteur devient plus sensible au-dessus de 80 %', 'Ils sont sous la droite : la caractéristique s’incurve', 'Ils prouvent que ces deux étalons sont faux'],
        expl: `Les points humides sont sous la droite prolongée, très nettement pour K₂SO₄ (écart de ${nb(H.ecarts(H.M1, ['k2so4'])[0].er, 1)} % pour K₂SO₄) : au-delà d’environ 76 %, la réponse du capteur s’incurve. L’extrapolation de 90,6 % était donc fausse.`,
        indice: 'Les cercles violets sont-ils sur les pointillés bleus, au-dessus ou en dessous ?' } },
    { id: 'local', titre: 'Un étalonnage adapté à la mesure',
      texte: <>On refait un modèle avec des étalons qui <strong>encadrent</strong> la mesure : NaCl (75,3{NB}%), KCl (84,3{NB}%) et K₂SO₄ (97,3{NB}%). Le tableur donne <strong>{H.equation(H.M2)}</strong> (encadré violet). La serre donnait toujours <strong>U = 3,60{NB}V</strong>.</>,
      retenirTitre: 'Une gamme qui encadre la mesure',
      retenir: <><SvgGammeCarte/><ul style={ULS}>
        <li>Un modèle ne vaut que sur la <strong>gamme des étalons</strong>.</li>
        <li>Hors de la gamme, c’est une extrapolation : choisir des étalons qui <strong>encadrent</strong> les valeurs à mesurer.</li></ul></>,
      tache: { type: 'num', q: 'Quelle est l’humidité relative de la serre (en %) ?', unite: '%', vrai: H.hrDeU(H.M2, H.U_HUMIDE), tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'HR de la serre',
        calcul: () => [`HR = frac(U − ${nb(H.M2.b, 3)}|${nb(H.M2.a, 4)}) = frac(3,60 − ${nb(H.M2.b, 3)}|${nb(H.M2.a, 4)}) = frac(${nb(3.6 - H.M2.b, 3)}|${nb(H.M2.a, 4)}).`, `HR ≈ ${nb(H.hrDeU(H.M2, H.U_HUMIDE), 1)} %, dans la gamme 75,3 à 97,3 % : résultat fiable (l’extrapolation donnait 90,6 %).`],
        pieges: [[90.6, `C’est le résultat extrapolé avec le premier modèle : utilisez le nouveau modèle ${H.equation(H.M2)}.`, 0.005], [3.6 / 0.0226, 'Vous avez oublié l’ordonnée à l’origine 1,447 V.', 0.01]],
        expl: `HR = frac(3,60 − ${nb(H.M2.b, 3)}|${nb(H.M2.a, 4)}) ≈ ${nb(H.hrDeU(H.M2, H.U_HUMIDE), 1)} % : environ 3 % de plus que l’extrapolation, bien plus que l’incertitude-type.`, indice: 'Même calcul qu’à l’étape « Mesurer une humidité inconnue », avec le nouveau modèle.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Étalonner en 4 étapes',
      retenir: <><SvgDemarcheCarte/><ul style={ULS}>
        <li>Choisir des étalons qui encadrent la mesure, noter S à l’équilibre, modéliser S = f(E), puis lire E.</li>
        <li>Vérifier les écarts aux étalons et rester dans la <strong>gamme d’étalonnage</strong>.</li></ul></>,
      texte: <>Vous savez étalonner un capteur avec des étalons, tracer et modéliser la courbe d’étalonnage, en déduire une mesure, valider l’étalonnage en comparant les écarts à l’incertitude-type et choisir une gamme d’étalonnage qui encadre la mesure. On peut aussi étalonner par <strong>comparaison</strong> : le capteur et un capteur étalon, déjà étalonné, sont soumis à la même grandeur. En exploration, choisissez vous-même vos étalons et mesurez l’air de pièces différentes.</>,
      tache: null },
  ];

  const nouveauDefi = t => setDefi(t === 'mesure' ? { ...H.tirageDefiMesure(), genre: 'mesure', verifie: false, corr: false } : { ...H.tirageDefiGamme(), genre: 'gamme', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  // ---------- défis ----------
  const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
  const champ = { width: 120, minHeight: 40, fontSize: 16, padding: '6px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, font: 'inherit' };
  const verifier = () => {
    if (defi.genre === 'mesure') {
      const dq = { hr: H.diagDefiMesure(defi, 'hr'), uhr: H.diagDefiMesure(defi, 'uhr'), fiable: H.diagDefiMesure(defi, 'fiable') };
      const ok = dq.hr.ok && dq.uhr.ok && dq.fiable.ok; setDefi(d => ({ ...d, verifie: true, ok, dq })); noterM(ok);
    } else { const dq = H.diagDefiGamme(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterG(dq.ok); }
  };
  const voletDefi = defi && (() => {
    const dM = defi.genre === 'mesure';
    const ligne = (cle, lab, unite) => (<div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
      <label htmlFor={`hy-d-${cle}`} style={{ ...lbl, minWidth: 150 }}>{lab}</label>
      <input id={`hy-d-${cle}`} inputMode="decimal" value={defi.rep[cle]} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, rep: { ...d.rep, [cle]: v }, verifie: false, corr: false })); }} style={champ}/>
      <span style={lbl}>{unite}</span>
      {defi.verifie && <span style={{ fontWeight: 800, color: defi.dq[cle].ok ? '#15803d' : '#dc2626' }}>{defi.dq[cle].ok ? '✓' : '✗'}</span>}
    </div>);
    return (<div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['mesure', 'Mesurer avec un étalonnage'], ['gamme', 'Choisir les étalons']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
      </div>
      {dM ? <>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : mesurer avec un étalonnage</div>
        <div style={{ ...lbl, marginBottom: 6 }}>Un capteur d’humidité a été étalonné avec les étalons {defi.ids.map(id => H.sel(id).f).join(', ')} (de {nb(defi.g[0], 1)} à {nb(defi.g[1], 1)}{NB}%). Le tableur donne le modèle <strong>U = {nb(defi.a, 4)} × HR + {nb(defi.b, 3)}</strong> (HR en %, U en V).</div>
        <div style={{ ...lbl, marginBottom: 4 }}>Dans une pièce, le voltmètre indique <strong>U = {nb(defi.u, 3)}{NB}V</strong>, avec <strong>u(U) = {nb(defi.uU, 3)}{NB}V</strong>. Donnez vos résultats avec 3 chiffres significatifs.</div>
        {ligne('hr', 'Humidité HR', '%')}{ligne('uhr', 'Incertitude-type u(HR)', '%')}
        <div role="radiogroup" aria-label="Le résultat est-il fiable ?" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
          <span style={lbl}>Résultat fiable ?</span>
          {[[true, 'Oui'], [false, 'Non']].map(([v, l]) => <button key={l} role="radio" aria-checked={defi.rep.fiable === v} onClick={() => setDefi(d => ({ ...d, rep: { ...d.rep, fiable: v }, verifie: false, corr: false }))} style={{ ...styleBouton(defi.rep.fiable === v, BLEU), minHeight: 40 }}>{l}</button>)}
          {defi.verifie && <span style={{ fontWeight: 800, color: defi.dq.fiable.ok ? '#15803d' : '#dc2626' }}>{defi.dq.fiable.ok ? '✓' : '✗'}</span>}
        </div>
        <IndiceDefi>HR = frac(U − b|a) ; u(HR) = frac(u(U)|a) ; le résultat est fiable s’il est dans la gamme des étalons.</IndiceDefi>
      </> : <>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir les étalons</div>
        <div style={{ ...lbl, marginBottom: 6 }}>On veut suivre l’humidité d’un local où elle varie de <strong>{defi.lo} à {defi.hi}{NB}%</strong>. Cochez les étalons à utiliser pour l’étalonnage (au moins trois), puis vérifiez.</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6 }}>
          {H.SELS.map(s => <label key={s.id} style={{ display: 'flex', gap: 8, alignItems: 'center', ...lbl, border: `1px solid ${KIT.bord}`, borderRadius: 8, padding: '6px 8px', background: '#fff' }}>
            <input type="checkbox" checked={defi.choix.includes(s.id)} onChange={() => setDefi(d => ({ ...d, choix: d.choix.includes(s.id) ? d.choix.filter(k => k !== s.id) : [...d.choix, s.id], verifie: false, corr: false }))} style={{ width: 20, height: 20 }}/>
            <span><strong>{s.f}</strong> : {nb(s.hr, 1)}{NB}%</span></label>)}
        </div>
        <IndiceDefi>Le plus petit étalon doit être sous {defi.lo} %, le plus grand au-dessus de {defi.hi} %, et un ou plusieurs étalons entre les deux vérifient l’alignement.</IndiceDefi>
      </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
        {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>
        {dM ? (defi.ok ? '✓ Tout est juste : humidité, incertitude-type et fiabilité.' : ['hr', 'uhr', 'fiable'].filter(k => !defi.dq[k].ok).map(k => <div key={k}>✗ {{ hr: 'Humidité', uhr: 'u(HR)', fiable: 'Fiabilité' }[k]} : {defi.dq[k].msg}</div>)) : (defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`)}
      </div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
        {dM ? <>
          <div>HR = <Frac haut={<>{nb(defi.u, 3)} − {nb(defi.b, 3)}</>} bas={<>{nb(defi.a, 4)}</>}/> = <strong>{nb(defi.hr, 1)}{NB}%</strong>.</div>
          <div>u(HR) = <Frac haut={<>{nb(defi.uU, 3)}</>} bas={<>{nb(defi.a, 4)}</>}/> = <strong>{nb(defi.uhr, 2)}{NB}%</strong>.</div>
          <div>{defi.fiable ? `${nb(defi.hr, 1)} % est dans la gamme ${nb(defi.g[0], 1)} à ${nb(defi.g[1], 1)} % : résultat fiable.` : `${nb(defi.hr, 1)} % est hors de la gamme ${nb(defi.g[0], 1)} à ${nb(defi.g[1], 1)} % : extrapolation, résultat non fiable.`}</div></>
          : <div>Une bonne sélection : {H.bonsEtalons(defi).map(s => `${s.f} (${nb(s.hr, 1)} %)`).join(', ')}{H.bonsEtalons(defi).length < 3 ? ', plus un autre étalon de votre choix' : ''}. Le plus petit est sous {defi.lo} %, le plus grand au-dessus de {defi.hi} %.</div>}
      </div>}
    </div>);
  })();
  const sceneDefi = defi && (defi.genre === 'mesure'
    ? <GrapheHygro modele={{ a: defi.a, b: defi.b }} gamme={defi.g} points={defi.ids.map(id => ({ x: H.sel(id).hr, y: defi.a * H.sel(id).hr + defi.b }))} aria="Courbe d’étalonnage du défi : la droite modèle, en trait plein sur la gamme des étalons et en pointillés au-delà."/>
    : <GrapheHygro gamme={defi.choix.length >= 2 ? H.gammeDe(defi.choix) : null} plage={[defi.lo, defi.hi]} points={defi.choix.map(id => ({ x: H.sel(id).hr, y: H.mesureSel(H.sel(id)) }))} aria="Plage d’humidité à mesurer (bande orange) et étalons choisis (points bleus, bande verte)."/>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Étalons</strong> : solutions saturées de sels à 25 °C ; les humidités relatives de référence (11,3 ; 32,8 ; 43,2 ; 52,9 ; 75,3 ; 84,3 ; 97,3 %) sont les valeurs tabulées usuelles (L. Greenspan, 1977), connues à quelques dixièmes de % près. Elles dépendent un peu de la température.</li>
      <li><strong>Capteur</strong> : capteur d’humidité à sortie en tension ; sa droite moyenne (U ≈ 0,031 × HR + 0,80 sous 5 V) est proche de celle d’un capteur capacitif courant du commerce. Au-delà de 76 %, la simulation la fait s’incurver (environ 4 % HR sous la droite à 97 %) : c’est un choix de la simulation ; les capteurs réels s’écartent de leur droite de quelques % HR, et leur précision est souvent moins bonne aux fortes humidités. Ils présentent aussi une hystérésis (de l’ordre de 1 à 3 % HR) non modélisée ici. <strong>Équilibre</strong> : en vrai, l’air du bocal fermé et la sonde mettent une à plusieurs heures à atteindre l’humidité de l’étalon ; la simulation accélère cette attente à quelques secondes. On ne note la tension qu’une fois stable.</li>
      <li><strong>Mesures</strong> : chaque tension lue s’écarte un peu de la réponse moyenne du capteur (de l’ordre de 0,01 V) : dispersion, température, équilibre imparfait. Le voltmètre affiche le millivolt.</li>
      <li><strong>Modèle</strong> : droite des moindres carrés calculée par le tableur sur les étalons choisis ; les coefficients sont arrondis (a à 3 chiffres significatifs, b au millivolt) et tous les calculs partent de ces valeurs arrondies.</li>
      <li><strong>Incertitudes</strong> : u(U) = 0,006 V est donnée (évaluée par ailleurs à partir de la notice). u(HR) = <Frac haut={<>u(U)</>} bas={<>sensibilité</>}/> ne tient compte que du voltmètre : c’est justement cette hypothèse que l’on teste en comparant les écarts aux étalons. Aucune hypothèse de loi normale n’est nécessaire pour cette comparaison.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Étalonnez avec LiCl et NaCl seulement, puis ajoutez MgCl₂ et Mg(NO₃)₂ : le modèle change-t-il beaucoup ?</li>
        <li>Étalonnez avec les sept étalons : que deviennent les écarts aux étalons du milieu ? Affichez la vraie réponse du capteur.</li>
        <li>Mesurez l’air d’une pièce très humide avec un modèle établi de 11 à 75 % : la valeur est-elle signalée comme fiable ?</li>
        <li>Notez une tension avant que la mesure soit stable : pourquoi le bouton est-il bloqué ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées et formules clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Étalonner : relever la sortie S pour des étalons de valeur connue E, puis modéliser S = f(E).</li>
        <li>Modèle affine S = a × E + b ; pour une mesure : E = frac(S − b|a).</li>
        <li>Valider : écarts ER = |E(référence) − E(calculée)| comparés à u(E).</li>
        <li>Le modèle ne vaut que sur la gamme des étalons : les étalons doivent encadrer les valeurs à mesurer.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleHygro/>
      <style>{`
        .hy-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .hy-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .hy-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .hy-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .hy-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "banc graphe" "regl graphe"; } .hy-ex > .hy-banc { grid-area: banc; } .hy-ex > .hy-graphe { grid-area: graphe; } .hy-ex > .hy-regl { grid-area: regl; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Étalonner un capteur : courbe d’étalonnage et gamme adaptée</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>On étalonne un <strong>capteur d’humidité</strong> avec des <strong>étalons</strong> (bocaux de solutions saturées de sels, d’humidité connue) : courbe d’étalonnage, mesure, validation et choix de la gamme.</div>
      {!enExplore && <div className={`hy-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'mesure' ? suiviM : suiviG}/></div>}</div> : null}
        <div>
          {enGuide && <SceneGuide id={idE} mesures={mesuresVues} noter={noter} cible={cible} setCible={setCible}/>}
          {enDefi && defi && <div key={`d${defi.genre}${defi.u}${defi.lo}`} style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <HygroExplore ex={ex} setEx={setEx}/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
