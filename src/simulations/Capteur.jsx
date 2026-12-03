import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as C from "./capteurModele";
import { Banc, Graphe, StyleCapteur } from "./CapteurScene";
import { SvgCapteurCarte, SvgCaractCarte, SvgSensCarte, SvgEtendueCarte, SvgIncertCarte, SvgChoixCarte } from "./CapteurSchemas";
import { Chips, StyleAnim } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 372 — « Mesurer avec un capteur : caractéristique et sensibilité » (première STL, SPCL, Instrumentation : chaîne de mesure).
//  Une idée : un capteur de pression transforme la pression de l'air d'une seringue (entrée) en tension (sortie). On trace sa caractéristique de transfert,
//  on la modélise par une droite, on définit sa sensibilité, son étendue de mesure, on déduit la pression d'une tension mesurée et on relie u(P) à u(U).
//  Capacités visées (jamais affichées) : identifier les grandeurs d'entrée et de sortie d'un capteur ; tracer et exploiter une caractéristique de transfert ;
//  définir et estimer la sensibilité ; évaluer la grandeur d'entrée à partir de la grandeur de sortie et relier leurs incertitudes-types par la sensibilité.
//  Notions reprises du Moodle SPCL « Instrumentation 1ère », séquence 2, sans ses situations (pas de Pt100, de CTN, de thermocouple ni de chauffage).
// ====================================================
const BLEU = '#0369a1', NB = C.NB, nb = C.nbf;
const SIM_ID = 372, CLE_GUIDE = 'capt-guide-v1';
declarerDefis(SIM_ID, [['P', 'Retrouver une pression'], ['choix', 'Choisir un capteur']]);
const { A: CA, B: CB } = C.CAPTEURS;
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const IDS = ['role', 'releve', 'allure', 'lire', 'sens', 'sensSens', 'etendue', 'deduire', 'incert', 'comparer', 'choisir', 'bilan'];
const P_LIRE = 70, U_LIRE = 2.60, P_DED = 86, U_DED = 3.24, U_U = 0.010;
const PTS_SENS = [[40, 1.40], [100, 3.80]];
// ce que montre chaque étape (le reste n'apparaît qu'avec l'étape qui s'en sert)
const SCENES = {
  role: { graphe: false, vMin: 25, vMax: 100 },
  releve: { graphe: true, points: true, courant: true, noter: true, vMin: 25, vMax: 100 },
  allure: { graphe: true, points: true, vMin: 25, vMax: 100 },
  lire: { graphe: true, points: true, modele: ['A'], lecture: U_LIRE, fixe: P_LIRE, uFixe: U_LIRE },
  sens: { graphe: true, modele: ['A'], deux: true, fixe: P_LIRE, uFixe: U_LIRE },
  sensSens: { graphe: true, modele: ['A'], fixe: P_LIRE, uFixe: U_LIRE },
  etendue: { graphe: true, reel: ['A'], courant: true, vMin: 15, vMax: 100, pAxe: 220 },
  deduire: { graphe: true, modele: ['A'], hors: true, equation: true, fixe: P_DED, uFixe: U_DED },
  incert: { graphe: true, modele: ['A'], hors: true, equation: true, fixe: P_DED, uFixe: U_DED },
  comparer: { graphe: true, modele: ['A', 'B'], noms: true, pAxe: 220, fixe: P_DED, uFixe: U_DED },
  choisir: { graphe: true, reel: ['A', 'B'], noms: true, pAxe: 220, vMin: 15, vMax: 100, courant: true },
  bilan: { graphe: true, reel: ['A', 'B'], noms: true, pAxe: 220, vMin: 15, vMax: 100, courant: true },
};
const EQ_A = 'U = 0,040 × P − 0,20';
const menu = { font: 'inherit', fontSize: 15, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', boxSizing: 'border-box' };
const sel = (id, lab, v, onChange, opts) => (<div style={{ minWidth: 0 }}>
  <label htmlFor={id} style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>{lab}</label>
  <select id={id} value={v} onChange={onChange} style={menu}>{opts}</select></div>);
// ajoute un point au relevé (remplace un point pris à moins de 1 kPa près)
const ajoute = (pts, q) => [...pts.filter(x => Math.abs(x.p - q.p) >= 1), q].sort((a, b) => a.p - b.p).slice(-24);

// ---------- scène du parcours ----------
function SceneGuide({ id, V, setV, releve, setReleve, touche, setTouche }) {
  const sc = SCENES[id], cap = CA;
  // le poussoir reste dans la plage permise par l'étape
  const Vf = sc.fixe ? C.vDeP(sc.fixe) : Math.max(sc.vMin ?? C.V_MIN, Math.min(sc.vMax ?? C.V_MAX, V));
  const P = C.pDeV(Vf), U = sc.uFixe ?? C.lectureU(cap, P);
  const pts = releve.length >= 5 ? releve : C.RELEVE_DEFAUT;
  const montrePts = sc.points ? (id === 'releve' ? releve : pts) : [];
  const masque = sc.fixe != null;
  const courbes = [...(sc.modele || []).map(k => ({ c: C.CAPTEURS[k], modele: true, nom: sc.noms ? C.CAPTEURS[k].nom : null })), ...(sc.reel || []).map(k => ({ c: C.CAPTEURS[k], reel: true, nom: sc.noms ? C.CAPTEURS[k].nom : null }))];
  const noter = () => { setTouche(true); setReleve(r => ajoute(r, { p: C.lectureP(P), u: C.lectureU(cap, P) })); };
  const ariaB = `Banc de mesure : seringue d’air reliée à un manomètre de référence${masque ? ' masqué' : ''} et à un capteur de pression branché sur un voltmètre qui indique ${nb(U, 2)} volts.`;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <Banc V={Vf} setV={v => { setTouche(true); setV(v); }} vMin={sc.vMin} vMax={sc.vMax} pAff={masque ? null : C.lectureP(P)} uAff={U} deplacable={!masque} invite={!touche && !masque} aria={ariaB}/>
        {!masque && <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '4px 6px 2px', lineHeight: 1.45 }}>Faites glisser le poussoir orange de la seringue (ou flèches du clavier) : l’air est comprimé ou détendu.</div>}
        {sc.noter && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 6px 2px' }}>
          <button onClick={noter} style={styleBouton(true, BLEU)}><Pic n="plus"/>Noter le point ({nb(C.lectureP(P), 1)}{NB}kPa ; {nb(C.lectureU(cap, P), 2)}{NB}V)</button>
          {releve.length > 0 && <button onClick={() => setReleve([])} style={styleBouton(false)}>Effacer</button>}
          <span style={{ alignSelf: 'center', fontSize: 13.5, color: KIT.txt2 }}>{releve.length} point{releve.length > 1 ? 's' : ''} noté{releve.length > 1 ? 's' : ''}</span>
        </div>}
      </div>
      {sc.graphe && <div className="cp-fondu" style={{ ...styleBoite, padding: 6 }}>
        <Graphe pAxe={sc.pAxe || 140} courbes={courbes} points={montrePts} courant={sc.courant ? { p: P, u: C.tension(cap, P) } : null}
          lectureU={sc.lecture != null ? { c: cap, u: sc.lecture } : null} deuxPoints={sc.deux ? PTS_SENS : null} hors={sc.hors ? cap : null} equation={sc.equation ? EQ_A : null}
          nouveau={id === 'releve' ? releve.length - 1 : null}
          aria={`Caractéristique de transfert : tension U en volts en fonction de la pression P en kilopascals${sc.modele || sc.reel ? ', avec la courbe du capteur' : ''}${montrePts.length ? `, ${montrePts.length} points mesurés` : ''}.`}/>
      </div>}
    </div>);
}

// ---------- exploration ----------
const exInitial = () => ({ cap: 'A', V: 60, points: [], modele: true, hors: false, triangle: false, bande: false, uU: 0.05, auto: false });
function CapteurExplore({ ex, setEx }) {
  const [touche, setTouche] = useState(false);
  const c = C.CAPTEURS[ex.cap], P = C.pDeV(ex.V), U = C.lectureU(c, P), dans = C.dansEtendue(c, P);
  // balayage automatique : le poussoir avance lentement et un point est noté tous les 10 kPa
  useEffect(() => {
    if (!ex.auto) return undefined;
    let raf = 0, dernier = performance.now();
    const pas = now => {
      const dt = Math.min((now - dernier) / 1000, 0.05); dernier = now;
      setEx(x => {
        if (!x.auto) return x;
        const V2 = Math.max(C.V_MIN, x.V - dt * 14), p1 = C.pDeV(x.V), p2 = C.pDeV(V2), cc = C.CAPTEURS[x.cap];
        let pts = x.points;
        for (let p = Math.ceil(p1 / 10) * 10; p <= p2 + 1e-9; p += 10) pts = ajoute(pts, { p: C.lectureP(p), u: C.lectureU(cc, p) });
        return { ...x, V: V2, points: pts, auto: V2 > C.V_MIN + 1e-9 };
      });
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [ex.auto, setEx]);
  const lancerAuto = () => { setTouche(true); if (reduitMouvement()) { setEx(x => { let pts = []; const cc = C.CAPTEURS[x.cap]; for (let p = 30; p <= 200; p += 10) pts = ajoute(pts, { p, u: C.lectureU(cc, p) }); return { ...x, points: pts, V: C.V_MIN }; }); return; } setEx(x => ({ ...x, V: C.V_MAX, points: [], auto: true })); };
  const noter = () => { setTouche(true); setEx(x => ({ ...x, points: ajoute(x.points, { p: C.lectureP(P), u: U }) })); };
  const pDed = C.pDeU(c, U);
  const message = !touche ? 'Faites glisser le poussoir orange de la seringue : la pression change, la tension du capteur aussi, et le point orange se déplace sur la caractéristique. Notez des points ou lancez « Tracer automatiquement ».'
    : `P = ${nb(C.lectureP(P), 1)}${NB}kPa, U = ${nb(U, 2)}${NB}V. ${dans ? `On est dans l’étendue de mesure du capteur ${c.id} (de ${c.pMin} à ${c.pMax}${NB}kPa) : la droite modèle donne P = ${nb(pDed, 1)}${NB}kPa.` : `Hors de l’étendue de mesure du capteur ${c.id} (de ${c.pMin} à ${c.pMax}${NB}kPa) : la sortie sature, on ne peut pas en déduire P.`}`;
  const tog = (cle, lab) => <button type="button" onClick={() => setEx(x => ({ ...x, [cle]: !x[cle] }))} aria-pressed={ex[cle]} style={{ ...stylePetitBouton(ex[cle], '#0f766e'), minHeight: 40 }}>{lab}</button>;
  const ariaB = `Banc de mesure : seringue d’air comprimé à ${nb(P, 0)} kilopascals, manomètre de référence et capteur ${c.id} branché sur un voltmètre qui indique ${nb(U, 2)} volts.`;
  const pC = Math.round(c.pMin + (c.pMax - c.pMin) * 0.55);   // triangle de sensibilité, loin du point courant
  return (
    <div>
      <StyleAnim/>
      <div className="cp-ex">
        <div className="cp-banc" style={{ ...styleBoite, padding: 6 }}>
          <Banc V={ex.V} setV={v => { setTouche(true); setEx(x => ({ ...x, V: v, auto: false })); }} pAff={C.lectureP(P)} uAff={U} invite={!touche} aria={ariaB} nomCapteur={`capteur ${c.id}|de pression`}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 4px 2px' }}>
            <button onClick={noter} style={styleBouton(true, BLEU)}><Pic n="plus"/>Noter le point</button>
            <button onClick={ex.auto ? () => setEx(x => ({ ...x, auto: false })) : lancerAuto} style={styleBouton(true, '#334155')}>{ex.auto ? <><Pic n="pause"/>Pause</> : '▶ Tracer automatiquement'}</button>
            {ex.points.length > 0 && <button onClick={() => setEx(x => ({ ...x, points: [], auto: false }))} style={styleBouton(false)}>Effacer les points</button>}
          </div>
        </div>
        <div className="cp-regl" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          {sel('cp-cap', 'Capteur branché', ex.cap, ev => setEx(x => ({ ...x, cap: ev.target.value, points: [], auto: false })), [<option key="A" value="A">Capteur A : étendue de 20 à 120 kPa, sensibilité 0,040 V/kPa</option>, <option key="B" value="B">Capteur B : étendue de 0 à 220 kPa, sensibilité 0,020 V/kPa</option>])}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Afficher :</span>
            {tog('modele', 'Droite modèle')}{tog('hors', 'Étendue de mesure')}{tog('triangle', 'Sensibilité ΔU / ΔP')}{tog('bande', 'Incertitudes')}
          </div>
          {ex.bande && <div style={{ maxWidth: 420 }}>{sel('cp-uu', 'Incertitude-type du voltmètre u(U) (agrandie pour la voir)', String(ex.uU), ev => setEx(x => ({ ...x, uU: Number(ev.target.value) })), [['0.02', '0,02 V'], ['0.05', '0,05 V'], ['0.2', '0,20 V']].map(([v, l]) => <option key={v} value={v}>{l}</option>))}
            <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 4, lineHeight: 1.45 }}>Bande orange : U ± u(U) ; bande bleue : P ± u(P), avec u(P) = <Frac haut={<>u(U)</>} bas={<>sensibilité</>}/> = {nb(ex.uU / c.a, 2)}{NB}kPa. Comparez les deux capteurs.</div></div>}
        </div>
        <div className="cp-graphe" style={{ ...styleBoite, padding: 6, alignSelf: 'start' }}>
          <Graphe pAxe={220} courbes={[{ c, reel: true, couleur: '#94a3b8' }, ...(ex.modele ? [{ c, modele: true }] : [])]} points={ex.points} courant={{ p: P, u: C.tension(c, P) }} nouveau={ex.points.length - 1}
            hors={ex.hors ? c : null} triangle={ex.triangle ? { c, p: pC } : null} bande={ex.bande && dans ? { c, p: P, uU: ex.uU } : null}
            aria={`Caractéristique du capteur ${c.id} : tension en fonction de la pression, ${ex.points.length} points notés, point actuel à ${nb(P, 0)} kilopascals.`}/>
        </div>
      </div>
      <div role="status" aria-live="polite" style={{ minHeight: 48, margin: '10px auto 0', maxWidth: 920, fontSize: 15, lineHeight: 1.5, color: KIT.txt2 }}>{message}</div>
      <Chips items={[['P (manomètre)', `${nb(C.lectureP(P), 1)}${NB}kPa`, '#2563eb'], ['U (voltmètre)', `${nb(U, 2)}${NB}V`, '#ea580c'], ['P déduite de U', dans ? `${nb(pDed, 1)}${NB}kPa` : 'hors étendue', dans ? '#15803d' : '#dc2626'], ['Sensibilité', `${nb(c.a, 3)}${NB}V/kPa`, '#0f172a']]}/>
    </div>);
}

export function SimulationCapteur() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviP, noterP] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [releve, setReleve] = useEtatPersistant('capt-releve-v1', []);
  const [V, setV] = useState(60), [touche, setTouche] = useState(false);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('P');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const [ex, setEx] = useState(exInitial);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const releveOk = C.releveSuffisant(releve);

  // ---------- étapes du parcours ----------
  const ETAPES = [
    { id: 'role', titre: 'Un capteur de pression',
      texte: <>On enferme de l’air dans une seringue reliée à deux appareils : un <strong>manomètre de référence</strong>, qui affiche la pression <strong>P</strong> de l’air (en kilopascals, kPa), et un <strong>capteur de pression</strong>, alimenté par une carte, dont on mesure la tension de sortie <strong>U</strong> (en volts, V) avec un voltmètre. Poussez ou tirez le poussoir de la seringue et observez les deux affichages.</>,
      tache: { type: 'qcm', q: 'Pour ce capteur, quelle est la grandeur d’entrée (celle qu’il subit) et quelle est la grandeur de sortie (celle qu’il fournit) ?', ordreFixe: true, bonne: 1,
        options: ['Entrée : la tension U ; sortie : la pression P', 'Entrée : la pression P ; sortie : la tension U', 'Entrée : le volume d’air ; sortie : la pression P', 'Entrée : la tension de la carte ; sortie : la tension U'],
        expl: 'Le capteur est soumis à la pression de l’air (grandeur d’entrée, celle qu’on veut mesurer) et il fournit une tension (grandeur de sortie), que l’on mesure avec le voltmètre.',
        indice: 'L’entrée est la grandeur qui agit sur le capteur : c’est celle qu’on veut mesurer. La sortie est la grandeur électrique qu’il délivre.' } },
    { id: 'releve', titre: 'Tracer la caractéristique point par point',
      retenirTitre: 'Un capteur : de l’entrée à la sortie',
      retenir: <><SvgCapteurCarte/><ul style={ULS}>
        <li>Le capteur subit la <strong>grandeur d’entrée</strong> (celle qu’on veut mesurer) et fournit une <strong>grandeur de sortie</strong>, souvent électrique.</li>
        <li>La sortie varie avec l’entrée : elle en est l’<strong>image</strong>.</li></ul></>,
      texte: <>La courbe qui donne la sortie U en fonction de l’entrée P s’appelle la <strong>caractéristique de transfert</strong> du capteur. Pour la tracer, réglez la seringue, lisez P et U, puis cliquez sur « Noter le point ». Notez au moins <strong>5 points</strong>, bien répartis de 30 à 120{NB}kPa (au moins 60{NB}kPa d’écart entre le plus petit et le plus grand).</>,
      tache: { type: 'action', ok: releveOk, consigne: releveOk ? `✓ ${releve.length} points notés, bien répartis : la caractéristique apparaît.` : 'Notez au moins 5 points répartis sur au moins 60 kPa.', attente: releveOk ? null : `Points notés : ${releve.length}.` } },
    { id: 'allure', titre: 'L’allure de la caractéristique',
      texte: <>Observez les points que vous avez notés (si vous revenez plus tard sans vos mesures, un relevé de remplacement est affiché).</>,
      tache: { type: 'qcm', q: 'Comment décrire la caractéristique U = f(P) de ce capteur entre 30 et 120 kPa ?', ordreFixe: true, bonne: 3,
        options: ['Une courbe qui monte de plus en plus vite', 'Une droite qui passe par l’origine : U proportionnelle à P', 'Une courbe qui monte puis redescend', 'Une droite qui ne passe pas par l’origine (affine)'],
        expl: 'Les points sont alignés : la caractéristique est une droite. Prolongée, elle coupe l’axe vertical à une valeur non nulle (négative ici) : U = a × P + b est une fonction affine, pas une proportionnalité.',
        indice: 'Les points sont-ils alignés ? Si on prolonge la droite jusqu’à P = 0, passe-t-elle par U = 0 ?' } },
    { id: 'lire', titre: 'Lire une pression sur la caractéristique',
      retenirTitre: 'La caractéristique de transfert',
      retenir: <><SvgCaractCarte/><ul style={ULS}>
        <li>La <strong>caractéristique de transfert</strong> donne la sortie en fonction de l’entrée ; elle se trace point par point.</li>
        <li>Souvent, c’est une <strong>fonction affine</strong> : S = a × E + b.</li></ul></>,
      texte: <>La droite bleue est le modèle tracé à partir des mesures. Le manomètre est maintenant <strong>masqué</strong> : on ne connaît la pression que par le capteur. Le voltmètre indique <strong>U = 2,60{NB}V</strong> (trait orange sur le graphique).</>,
      tache: { type: 'num', q: 'Quelle est la pression P de l’air, lue sur la caractéristique (en kPa) ?', unite: 'kPa', vrai: P_LIRE, tol: 0.04, affiche: v => nb(v, 0), cs: 2, carnet: 'pression lue pour U = 2,60 V',
        calcul: () => ['Partir de U = 2,60 V sur l’axe vertical, aller horizontalement jusqu’à la droite (trait orange).', 'Descendre verticalement jusqu’à l’axe des pressions : P ≈ 70 kPa.'],
        pieges: [[2.6, 'Vous avez redonné la tension. On demande la pression correspondante, lue sur l’axe horizontal.'], [65, 'Lecture un peu basse : chaque petit carreau vaut 10 kPa horizontalement. Repartez du point où le trait orange touche la droite.', 0.04], [75, 'Lecture un peu haute : chaque petit carreau vaut 10 kPa horizontalement. Repartez du point où le trait orange touche la droite.', 0.04]],
        expl: 'Le trait orange (U = 2,60 V) coupe la droite au-dessus de P = 70 kPa : la pression vaut environ 70 kPa.', indice: 'Suivez le trait orange jusqu’à la droite, puis descendez à la verticale jusqu’à l’axe P (graduations tous les 10 kPa).' } },
    { id: 'sens', titre: 'La sensibilité du capteur',
      texte: <>La <strong>sensibilité</strong> d’un capteur est la variation de la sortie quand l’entrée varie d’une unité : ici, de combien U varie quand P augmente de 1{NB}kPa. Sur une droite, on la calcule avec deux points : sensibilité = <Frac haut={<>ΔU</>} bas={<>ΔP</>}/>. Lisez les coordonnées des points ① et ② de la droite.</>,
      tache: { type: 'num', q: 'Quelle est la sensibilité de ce capteur (en V/kPa) ?', unite: 'V/kPa', vrai: 0.040, tol: 0.05, affiche: v => nb(v, 3), cs: 2, carnet: 'sensibilité du capteur A',
        calcul: () => ['Point ① : P = 40 kPa, U = 1,40 V ; point ② : P = 100 kPa, U = 3,80 V.', 'ΔU = 3,80 − 1,40 = 2,40 V et ΔP = 100 − 40 = 60 kPa.', 'Sensibilité = frac(ΔU|ΔP) = frac(2,40 V|60 kPa) = 0,040 V/kPa.'],
        pieges: [[25, 'Vous avez calculé frac(ΔP|ΔU) : la sensibilité est la variation de la SORTIE (U) divisée par celle de l’ENTRÉE (P).'], [0.035, 'Vous avez divisé U par P pour un seul point, frac(1,40|40) : la droite ne passe pas par l’origine, il faut les variations entre deux points.', 0.02], [0.038, 'Vous avez divisé U par P pour un seul point, frac(3,80|100) : la droite ne passe pas par l’origine, il faut les variations entre deux points.', 0.02], [2.4, 'Vous avez donné ΔU seulement : il faut encore diviser par ΔP = 60 kPa.']],
        expl: 'Sensibilité = frac(3,80 − 1,40|100 − 40) = frac(2,40|60) = 0,040 V/kPa, soit 40 mV/kPa.', indice: 'ΔU = U₂ − U₁ (axe vertical) et ΔP = P₂ − P₁ (axe horizontal), puis sensibilité = frac(ΔU|ΔP).' } },
    { id: 'sensSens', titre: 'Que signifie cette sensibilité ?',
      texte: <>On vient de trouver une sensibilité de <strong>0,040{NB}V/kPa</strong> pour ce capteur (capteur A).</>,
      tache: { type: 'qcm', q: 'Que signifie « sensibilité = 0,040 V/kPa » ?', ordreFixe: true, bonne: 0,
        options: ['U augmente de 0,040 V quand P augmente de 1 kPa', 'U vaut 0,040 V quand la pression est nulle', 'Le capteur se trompe de 0,040 V sur chaque mesure', 'P augmente de 0,040 kPa quand U augmente de 1 V'],
        expl: 'La sensibilité est la variation de la sortie pour une variation de 1 unité de l’entrée : +1 kPa donne +0,040 V. C’est le coefficient directeur de la droite, et elle a une unité (V/kPa).',
        indice: 'Relisez la définition : variation de la sortie (U) quand l’entrée (P) varie de 1 kPa.' } },
    { id: 'etendue', titre: 'Jusqu’où peut-on mesurer ?',
      retenirTitre: 'La sensibilité',
      retenir: <><SvgSensCarte/><ul style={ULS}>
        <li>Sensibilité = <Frac haut={<>ΔS</>} bas={<>ΔE</>}/> : variation de la sortie quand l’entrée varie de 1 unité.</li>
        <li>C’est le <strong>coefficient directeur</strong> a de la caractéristique ; elle a une unité.</li></ul></>,
      texte: <>Le poussoir peut maintenant comprimer l’air jusqu’à 200{NB}kPa. Le graphique montre la vraie réponse du capteur A sur toute cette plage. Comprimez fortement l’air et regardez le point orange au-delà de 120{NB}kPa.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il au-delà de 120 kPa ?', ordreFixe: true, bonne: 2,
        options: ['La tension augmente plus vite : le capteur devient plus sensible', 'La tension redevient proportionnelle à la pression', 'La tension n’augmente presque plus : P n’est plus mesurable', 'La tension diminue : le capteur indique une pression plus faible'],
        expl: 'Au-delà de 120 kPa, la sortie sature : elle ne change presque plus quand P augmente. Une même tension correspondrait à des pressions très différentes : on ne peut plus mesurer P. Le capteur A ne s’utilise que sur son étendue de mesure, de 20 à 120 kPa.',
        indice: 'Comparez la pente de la courbe avant et après 120 kPa : quand P augmente de 20 kPa, de combien U change-t-elle ?' } },
    { id: 'deduire', titre: 'Déduire la pression d’une tension',
      retenirTitre: 'L’étendue de mesure',
      retenir: <><SvgEtendueCarte/><ul style={ULS}>
        <li>L’<strong>étendue de mesure</strong> est la plage de l’entrée où le capteur suit son modèle.</li>
        <li>En dehors, la sortie <strong>sature</strong> : on ne peut plus en déduire l’entrée.</li></ul></>,
      texte: <>Sur son étendue de mesure (de 20 à 120{NB}kPa), le capteur A suit le modèle <strong>{EQ_A}</strong>, avec P en kPa et U en V (0,040{NB}V/kPa est sa sensibilité). Le manomètre est masqué ; le voltmètre indique <strong>U = 3,24{NB}V</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la pression P de l’air (en kPa) ?', unite: 'kPa', vrai: P_DED, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'pression pour U = 3,24 V',
        calcul: () => ['U = 0,040 × P − 0,20, donc P = frac(U + 0,20|0,040).', 'P = frac(3,24 + 0,20|0,040) = frac(3,44|0,040) = 86 kPa.', 'Contrôle : 86 kPa est bien dans l’étendue de mesure (20 à 120 kPa).'],
        pieges: [[81, 'Vous avez fait frac(U|0,040) en oubliant le terme − 0,20 : la droite ne passe pas par l’origine.', 0.01], [76, 'Erreur de signe : U = 0,040 × P − 0,20 donne 0,040 × P = U + 0,20 (on ajoute 0,20).', 0.01], [0.1376, 'Vous avez calculé 0,040 × 3,44 : il faut diviser par la sensibilité, pas multiplier.']],
        expl: 'P = frac(3,24 + 0,20|0,040) = 86 kPa, dans l’étendue de mesure du capteur.', indice: 'Isolez P dans U = 0,040 × P − 0,20 : ajoutez 0,20 des deux côtés, puis divisez par 0,040.' } },
    { id: 'incert', titre: 'De l’incertitude sur U à l’incertitude sur P',
      texte: <>D’après la notice du voltmètre, l’incertitude-type sur la tension mesurée est <strong>u(U) = 0,010{NB}V</strong>. Elle se reporte sur la pression déduite (P = 86{NB}kPa) par la caractéristique : <strong>u(P) = <Frac haut={<>u(U)</>} bas={<>sensibilité</>}/></strong>. Rappel : sensibilité du capteur A = 0,040{NB}V/kPa.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(P) sur la pression (en kPa) ?', unite: 'kPa', vrai: 0.25, tol: 0.05, affiche: v => nb(v, 2), cs: 2, carnet: 'u(P) avec le capteur A',
        calcul: () => ['u(P) = frac(u(U)|sensibilité) = frac(0,010 V|0,040 V/kPa).', 'u(P) = 0,25 kPa (les volts se simplifient, il reste des kPa).'],
        pieges: [[0.0004, 'Vous avez multiplié u(U) par la sensibilité : il faut diviser, u(P) = frac(u(U)|sensibilité).'], [4, 'Vous avez divisé la sensibilité par u(U) : c’est l’inverse, u(P) = frac(u(U)|sensibilité).'], [0.010, 'Vous avez redonné u(U) : il faut la convertir en pression en divisant par la sensibilité.']],
        expl: 'u(P) = frac(0,010|0,040) = 0,25 kPa : on écrit P = 86,0 kPa avec u(P) = 0,3 kPa (incertitude-type arrondie à 1 chiffre significatif).', indice: 'u(P) = frac(u(U)|sensibilité), avec u(U) en V et la sensibilité en V/kPa : le résultat est en kPa.' } },
    { id: 'comparer', titre: 'Un capteur moins sensible',
      retenirTitre: 'De la sortie mesurée à l’entrée déduite',
      retenir: <><SvgIncertCarte/><ul style={ULS}>
        <li>On mesure la sortie, puis on lit ou on calcule l’entrée avec la caractéristique.</li>
        <li>Les incertitudes-types sont reliées par la sensibilité : <strong>u(E) = <Frac haut={<>u(S)</>} bas={<>sensibilité</>}/></strong>.</li></ul></>,
      texte: <>Un second capteur, le <strong>capteur B</strong> (en violet), mesure de 0 à 220{NB}kPa avec une sensibilité de <strong>0,020{NB}V/kPa</strong>. On le branche sur le même voltmètre : u(U) = 0,010{NB}V. Avec le capteur A, on avait trouvé u(P) = 0,25{NB}kPa.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(P) avec le capteur B (en kPa) ?', unite: 'kPa', vrai: 0.50, tol: 0.05, affiche: v => nb(v, 2), cs: 2, carnet: 'u(P) avec le capteur B',
        calcul: () => ['u(P) = frac(u(U)|sensibilité) = frac(0,010 V|0,020 V/kPa) = 0,50 kPa.', 'Le capteur B est deux fois moins sensible : u(P) est deux fois plus grande.'],
        pieges: [[0.25, 'C’est la valeur du capteur A : refaites le calcul avec la sensibilité du capteur B, 0,020 V/kPa.', 0.02], [0.0002, 'Vous avez multiplié u(U) par la sensibilité : il faut diviser.']],
        expl: 'u(P) = frac(0,010|0,020) = 0,50 kPa : deux fois moins sensible, deux fois moins précis sur P.', indice: 'Même formule qu’à l’étape précédente, avec la sensibilité du capteur B.' } },
    { id: 'choisir', titre: 'Choisir le capteur selon un cahier des charges',
      texte: <>Cahier des charges : mesurer des pressions de <strong>50 à 180{NB}kPa</strong> avec une incertitude-type <strong>u(P) ≤ 1{NB}kPa</strong>. Rappel : capteur A, étendue de 20 à 120{NB}kPa, u(P) = 0,25{NB}kPa ; capteur B, étendue de 0 à 220{NB}kPa, u(P) = 0,50{NB}kPa. Vous pouvez comprimer l’air jusqu’à 200{NB}kPa pour comparer les deux courbes.</>,
      tache: { type: 'qcm', q: 'Quel capteur faut-il choisir ?', ordreFixe: true, bonne: 1,
        options: ['Le capteur A, parce qu’il est le plus sensible des deux', 'Le capteur B, le seul qui couvre toute la plage', 'Les deux conviennent, ils ont la même sortie', 'Aucun, car u(P) dépasse 1 kPa avec les deux'],
        expl: 'Le capteur A est plus sensible, mais il sature au-delà de 120 kPa : il ne peut pas mesurer jusqu’à 180 kPa. Le capteur B couvre toute la plage (jusqu’à 220 kPa) et u(P) = 0,50 kPa ≤ 1 kPa : il respecte le cahier des charges.',
        indice: 'Vérifiez d’abord que toute la plage (de 50 à 180 kPa) est dans l’étendue de mesure, puis comparez u(P) à 1 kPa.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Choisir un capteur',
      retenir: <><SvgChoixCarte/><ul style={ULS}>
        <li>D’abord : toute la plage à mesurer doit être dans l’<strong>étendue de mesure</strong>.</li>
        <li>Ensuite : la <strong>sensibilité</strong> doit être assez grande pour que u(E) respecte le cahier des charges.</li></ul></>,
      texte: <>Vous savez identifier l’entrée et la sortie d’un capteur, tracer et exploiter sa caractéristique de transfert, calculer sa sensibilité, repérer son étendue de mesure, déduire l’entrée d’une sortie mesurée et relier les incertitudes-types par la sensibilité. En exploration, tracez la caractéristique du capteur B et comparez les bandes d’incertitude des deux capteurs.</>,
      tache: null },
  ];

  const nouveauDefi = t => setDefi(t === 'P' ? { ...C.tirageDefiP(), genre: 'P', verifie: false, corr: false } : { ...C.tirageDefiChoix(), genre: 'choix', verifie: false, corr: false });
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
    if (defi.genre === 'P') {
      const dq = { sens: C.diagDefiP(defi, 'sens'), p: C.diagDefiP(defi, 'p'), up: C.diagDefiP(defi, 'up') };
      const ok = dq.sens.ok && dq.p.ok && dq.up.ok; setDefi(d => ({ ...d, verifie: true, ok, dq })); noterP(ok);
    } else { const dq = C.diagDefiChoix(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterC(dq.ok); }
  };
  const voletDefi = defi && (() => {
    const dP = defi.genre === 'P';
    const ligne = (cle, lab, unite) => (<div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
      <label htmlFor={`cp-d-${cle}`} style={{ ...lbl, minWidth: 150 }}>{lab}</label>
      <input id={`cp-d-${cle}`} inputMode="decimal" value={defi.rep[cle]} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, rep: { ...d.rep, [cle]: v }, verifie: false, corr: false })); }} style={champ}/>
      <span style={lbl}>{unite}</span>
      {defi.verifie && <span style={{ fontWeight: 800, color: defi.dq[cle].ok ? '#15803d' : '#dc2626' }}>{defi.dq[cle].ok ? '✓' : '✗'}</span>}
    </div>);
    return (<div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['P', 'Retrouver une pression'], ['choix', 'Choisir un capteur']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
      </div>
      {dP ? <>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : retrouver une pression</div>
        <div style={{ ...lbl, marginBottom: 6 }}>Un capteur de pression a été étalonné avec un manomètre de référence ; sa caractéristique est affine sur l’étendue de mesure.</div>
        <table style={{ borderCollapse: 'collapse', fontSize: 14.5, margin: '4px 0 8px' }}><tbody>
          {[['Point d’étalonnage', '①', '②'], ['P (kPa)', defi.p1, defi.p2], ['U (V)', nb(defi.u1, 2), nb(defi.u2, 2)]].map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} style={{ border: `1px solid ${KIT.bord}`, padding: '4px 10px', fontWeight: i === 0 || j === 0 ? 700 : 400, background: i === 0 ? '#f1f5f9' : '#fff' }}>{x}</td>)}</tr>)}
        </tbody></table>
        <div style={{ ...lbl, marginBottom: 4 }}>Le manomètre est masqué ; le voltmètre indique <strong>U = {nb(defi.u, 2)}{NB}V</strong>, avec une incertitude-type <strong>u(U) = {nb(defi.uU, 2)}{NB}V</strong>. Donnez vos résultats avec 2 ou 3 chiffres significatifs.</div>
        {ligne('sens', 'Sensibilité', 'V/kPa')}{ligne('p', 'Pression P', 'kPa')}{ligne('up', 'Incertitude-type u(P)', 'kPa')}
        <IndiceDefi>Sensibilité = frac(U₂ − U₁|P₂ − P₁) ; puis P = P₁ + frac(U − U₁|sensibilité) ; enfin u(P) = frac(u(U)|sensibilité).</IndiceDefi>
      </> : <>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir un capteur</div>
        <div style={{ ...lbl, marginBottom: 6 }}>Cahier des charges : mesurer des pressions de <strong>{defi.pa} à {defi.pb}{NB}kPa</strong> avec une incertitude-type <strong>u(P) ≤ {nb(defi.umax, 1)}{NB}kPa</strong>. Le voltmètre donne u(U) = <strong>{defi.uU}{NB}mV</strong>.</div>
        <table style={{ borderCollapse: 'collapse', fontSize: 14.5, margin: '4px 0 8px' }}><tbody>
          <tr>{['Capteur', 'Étendue de mesure', 'Sensibilité'].map(x => <td key={x} style={{ border: `1px solid ${KIT.bord}`, padding: '4px 8px', fontWeight: 700, background: '#f1f5f9' }}>{x}</td>)}</tr>
          {defi.capteurs.map(c => <tr key={c.lettre}>{[c.lettre, `de 0 à ${c.pMax} kPa`, `${c.s} mV/kPa`].map((x, j) => <td key={j} style={{ border: `1px solid ${KIT.bord}`, padding: '4px 8px', fontWeight: j === 0 ? 700 : 400 }}>{x}</td>)}</tr>)}
        </tbody></table>
        <div role="radiogroup" aria-label="Capteur choisi" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {defi.capteurs.map(c => <button key={c.lettre} role="radio" aria-checked={defi.choix === c.lettre} onClick={() => setDefi(d => ({ ...d, choix: c.lettre, verifie: false, corr: false }))} style={{ ...styleBouton(defi.choix === c.lettre, BLEU), minHeight: 42 }}>Capteur {c.lettre}</button>)}
        </div>
        <IndiceDefi>Éliminez d’abord les capteurs dont l’étendue ne va pas jusqu’à {defi.pb} kPa. Puis calculez u(P) = frac(u(U)|sensibilité) (mV divisés par mV/kPa donnent des kPa).</IndiceDefi>
      </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
        {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>
        {dP ? (defi.ok ? '✓ Tout est juste : sensibilité, pression et incertitude-type.' : ['sens', 'p', 'up'].filter(k => !defi.dq[k].ok).map(k => <div key={k}>✗ {{ sens: 'Sensibilité', p: 'Pression', up: 'u(P)' }[k]} : {defi.dq[k].msg}</div>)) : (defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`)}
      </div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
        {dP ? <>
          <div>Sensibilité = <Frac haut={<>{nb(defi.u2, 2)} − {nb(defi.u1, 2)}</>} bas={<>{defi.p2} − {defi.p1}</>}/> = <strong>{nb(defi.sens, 3)}{NB}V/kPa</strong>.</div>
          <div>P = {defi.p1} + <Frac haut={<>{nb(defi.u, 2)} − {nb(defi.u1, 2)}</>} bas={<>{nb(defi.sens, 3)}</>}/> = <strong>{nb(defi.p, 1)}{NB}kPa</strong>.</div>
          <div>u(P) = <Frac haut={<>{nb(defi.uU, 2)}</>} bas={<>{nb(defi.sens, 3)}</>}/> = <strong>{nb(defi.up, 2)}{NB}kPa</strong>.</div></>
          : <>{defi.capteurs.map(c => <div key={c.lettre}>Capteur {c.lettre} : {c.pMax < defi.pb ? `étendue jusqu’à ${c.pMax} kPa seulement, trop petite.` : `étendue suffisante ; u(P) = frac(${defi.uU}|${c.s}) = ${nb(c.uP, 2)} kPa ${c.uP <= defi.umax + 1e-9 ? '≤' : '>'} ${nb(defi.umax, 1)} kPa.`}{c.ok ? ' C’est lui qu’il faut choisir.' : ''}</div>)}</>}
      </div>}
    </div>);
  })();
  const sceneDefi = defi && (defi.genre === 'P'
    ? <Banc V={C.clampV(C.vDeP(Math.min(Math.max(defi.p, 30), 200)))} pAff={null} uAff={defi.u} deplacable={false} aria={`Banc de mesure : manomètre masqué, le voltmètre indique ${nb(defi.u, 2)} volts.`}/>
    : <Graphe pAxe={Math.ceil(Math.max(...defi.capteurs.map(c => c.pMax)) * 1.15 / 50) * 50} uAxe={5}
        courbes={defi.capteurs.map((c, i) => ({ c: { id: c.lettre, nom: `Capteur ${c.lettre}`, a: c.s / 1000, b: 0, pMin: 0, pMax: c.pMax, margeH: 0.25, margeB: 0.05, couleur: ['#2563eb', '#7c3aed', '#0f766e'][i] }, reel: true, nom: c.lettre }))}
        aria="Caractéristiques des trois capteurs proposés : tension en fonction de la pression, chaque courbe sature à la fin de l’étendue de mesure."/>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Capteur</strong> : capteur de pression à sortie en tension, alimenté par une carte (5 V). Sur son étendue de mesure, sa caractéristique est modélisée par une droite (fonction affine) ; en dehors, sa sortie sature. Les valeurs des capteurs A et B sont des ordres de grandeur réalistes, pas celles d’un modèle commercial précis.</li>
      <li><strong>Mesures</strong> : chaque point est pris quand l’affichage est stable (piston immobile, air revenu à la température de la pièce) ; le temps de réponse du capteur n’est pas étudié ici. Les tensions lues présentent une petite dispersion (quelques millivolts) autour de la droite, d’où l’intérêt d’une droite modèle tracée à partir de plusieurs points.</li>
      <li><strong>Manomètre de référence</strong> : on considère qu’il donne la vraie valeur de la pression ; son incertitude est négligée devant celle du capteur.</li>
      <li><strong>Incertitudes</strong> : u(P) = <Frac haut={<>u(U)</>} bas={<>sensibilité</>}/> suppose que l’on reste dans le domaine affine et que l’incertitude sur le modèle (coefficients a et b de la droite) est négligeable ; seule l’incertitude-type de la tension compte. La valeur u(U) = 0,010 V est donnée (évaluation à partir de la notice du voltmètre, étudiée par ailleurs). Aucune hypothèse de loi normale n’est nécessaire pour cette relation.</li>
      <li><strong>Seringue</strong> : elle sert seulement à produire la pression (30 mL d’air à 100 kPa, température constante) ; la relation entre volume et pression n’est pas utilisée dans les calculs.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Lancez « Tracer automatiquement » avec le capteur A : à partir de quelle pression les points ne sont-ils plus alignés ?</li>
        <li>Affichez « Sensibilité ΔU / ΔP » : la valeur change-t-elle si vous déplacez le point orange le long de la droite ?</li>
        <li>Affichez « Incertitudes » avec u(U) = 0,20 V, puis passez du capteur A au capteur B : quelle bande bleue est la plus large ? Pourquoi ?</li>
        <li>Quel capteur choisiriez-vous pour mesurer une pression d’environ 180 kPa ? et pour mesurer 60 kPa le plus précisément possible ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées et formules clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un capteur transforme une grandeur d’entrée (ici P) en grandeur de sortie (ici U) : la caractéristique de transfert donne U en fonction de P.</li>
        <li>Caractéristique affine : U = a × P + b ; la sensibilité vaut a = <Frac haut={<>ΔU</>} bas={<>ΔP</>}/> (en V/kPa).</li>
        <li>Étendue de mesure : en dehors, la sortie sature et on ne peut plus en déduire P.</li>
        <li>u(P) = <Frac haut={<>u(U)</>} bas={<>sensibilité</>}/> : plus le capteur est sensible, plus u(P) est petite.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleCapteur/>
      <style>{`
        .cp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cp-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .cp-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .cp-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .cp-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "banc graphe" "regl graphe"; } .cp-ex > .cp-banc { grid-area: banc; } .cp-ex > .cp-graphe { grid-area: graphe; } .cp-ex > .cp-regl { grid-area: regl; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Mesurer avec un capteur : caractéristique et sensibilité</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un <strong>capteur de pression</strong> transforme la pression de l’air d’une seringue en une <strong>tension</strong> : on trace sa caractéristique, on mesure sa sensibilité et on s’en sert pour mesurer une pression.</div>
      {!enExplore && <div className={`cp-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'P' ? suiviP : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && <div key={`s${idE}`}><SceneGuide id={idE} V={V} setV={setV} releve={releve} setReleve={setReleve} touche={touche} setTouche={setTouche}/></div>}
          {enDefi && defi && <div key={`d${defi.genre}${defi.u}${defi.pb}`} style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <CapteurExplore ex={ex} setEx={setEx}/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
