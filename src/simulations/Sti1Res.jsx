import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { StyleForces } from "./Sti1ForcesScenes";
import * as M from "./sti1ResModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneBanc, BarresRessort, CarteForce, CarteEpe, CarteMecanique } from "./Sti1ResScenes";

// ====================================================
// SIM 502 — « L’énergie d’un ressort » (première STI2D, « Énergie mécanique »).
//  Capacités et modèle : en-tête de sti1ResModele.js.
//  Notations : k (raideur, N/m), x (compression, m), F (force, N), Epe, Ec, Em (J), v (m/s), Δt (durée de coupure du faisceau).
// ====================================================
const { NB, nbf, DRAPEAU } = M;
const SIM_ID = 502, CLE = 'sti1-res-p1';
declarerDefis(SIM_ID, [['force', 'Force du ressort'], ['epe', 'Énergie du ressort'], ['vitesse', 'Vitesse au capteur'], ['lancer', 'Vitesse de lancement']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_F = <Formule><mi>F</mi><mo>=</mo><mi>k</mi><mo>×</mo><mi>x</mi></Formule>;
const F_E = <Formule><msub><mi>E</mi><mi>pe</mi></msub><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>×</mo><mi>k</mi><mo>×</mo><msup><mi>x</mi><mn>2</mn></msup></Formule>;
const F_C = <Formule><msub><mi>E</mi><mi>c</mi></msub><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>×</mo><mi>m</mi><mo>×</mo><msup><mi>v</mi><mn>2</mn></msup></Formule>;
const F_V = <Formule><mi>v</mi><mo>=</mo><mfrac><mi>d</mi><mi>Δt</mi></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sr-ps) { max-height: 46vh; } [data-scene-haut] .sr-ps svg { max-height: 40vh; } }';

// Lancement animé du chariot (ralenti deux fois) : position et vitesse à l’instant affiché
function useLancer(k, x, m, f) {
  const [anim, setAnim] = useState({ cle: '', i: 0 });
  const cle = [k, x, m, f].join(), pts = M.trajet(k, x, m, f), actif = anim.cle === cle;
  const fin = pts.length - 1, i = actif ? Math.min(anim.i, fin) : 0;
  useEffect(() => {
    if (anim.cle !== cle || anim.i >= fin) return undefined;
    const calme = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let id, t0;
    const pas = t => { t0 ??= t - anim.i * 2; const n = calme ? fin : Math.min(fin, Math.round((t - t0) / 2)); setAnim({ cle, i: n }); if (n < fin) id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [cle, fin, anim.cle, anim.i >= fin]); // eslint-disable-line react-hooks/exhaustive-deps
  const passe = actif && pts[i].s >= M.D, v = M.vCapteur(k, x, m, f);
  // Les énergies et la vitesse affichées s’arrêtent à la mesure du capteur
  return { s: pts[i].s, v: passe ? v : pts[i].v, sE: Math.min(pts[i].s, M.D), parti: actif, dt: passe ? M.duree(v) : null, lancer: () => setAnim({ cle, i: 0 }), armer: () => setAnim({ cle: '', i: 0 }) };
}

export function SimulationRessortSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviF, noterF] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi(), [suiviV, noterV] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bouton = (k, actif, f, n) => <button key={k} type="button" onClick={f} aria-pressed={actif} style={stylePetitBouton(actif, BLEU)}>{n}</button>;
  const rangee = x => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{x}</div>;
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const curseur = (nom, v, min, max, step, set, unite) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {nbf(v, 3)}{NB}{unite}<input type="range" min={min} max={max} step={step} value={v} onChange={ev => set(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [xg, setXg] = useState(0.05), [arme, setArme] = useState(false), [fait, setFait] = useState({ sans: false, avec: false });
  const idx = Math.min(guide.etape, 12);
  const sans = useLancer(200, 0.1, 0.5, 0), avec = useLancer(200, 0.1, 0.5, 0.4);
  const ETAPES = [
    { id: 'armer', titre: 'Armer le lanceur',
      texte: <>Sur un banc de laboratoire, un ressort lance un chariot. Comprimez le ressort.
        {rangee([0.05, 0.1].map(v => bouton(v, arme && xg === v, () => { setXg(v); setArme(true); }, `de ${v * 100} cm`)))}</>,
      tache: { type: 'action', ok: arme, consigne: arme ? 'Le ressort comprimé pousse sur le chariot : c’est une force élastique.' : 'Choisissez une compression.' } },
    { id: 'double', titre: 'Deux fois plus comprimé',
      texte: <>La force d’un ressort de raideur <strong>k</strong> comprimé de <strong>x</strong> :{F_F}</>,
      tache: { type: 'qcm', q: 'Si x double, la force :', ordreFixe: true, bonne: 1, options: ['ne change presque pas', 'double aussi', 'est multipliée par quatre'],
        expl: 'La force est proportionnelle à la compression.', indice: 'Dans F = k × x, k reste le même.' } },
    { id: 'force', titre: 'Calculer la force',
      retenirTitre: 'Force élastique', retenir: <CarteForce/>,
      texte: <>Ce ressort a une raideur <strong>k = 200{NB}N·m⁻¹</strong>. On le comprime de <strong>10{NB}cm</strong>.</>,
      tache: { type: 'num', q: 'Force exercée sur le chariot', unite: 'N', vrai: 20, tol: 0.02, affiche: v => nbf(v), aide: 'Mettez x en mètres.',
        calcul: () => ['x = 10 cm = 0,10 m', 'F = k × x = 200 × 0,10 = 20 N'], pieges: [[2000, 'x doit être en mètres : 0,10 m.'], [2, 'Vérifiez la virgule : x = 0,10 m.']],
        expl: '20 N, environ le poids d’un objet de 2 kg.', indice: '200 × 0,10.' } },
    { id: 'epe', titre: 'L’énergie mise en réserve',
      texte: <>Le ressort comprimé garde une <strong>énergie potentielle élastique</strong> :{F_E}Ici k = 200{NB}N·m⁻¹ et x = 0,10{NB}m.</>,
      tache: { type: 'num', q: 'Énergie du ressort', unite: 'J', vrai: 1, tol: 0.02, affiche: v => nbf(v), aide: 'Calculez d’abord x².',
        calcul: () => ['Epe = ½ × k × x²', 'Epe = 0,5 × 200 × 0,10² = 1,0 J'], pieges: [[2, 'N’oubliez pas le ½.'], [10, 'x est au carré.'], [20, 'Il s’agit de l’énergie, pas de la force.']],
        expl: 'Cette énergie pourra être rendue au chariot.', indice: '0,5 × 200 × 0,01.' } },
    { id: 'lancer', titre: 'Lâcher le chariot',
      retenirTitre: 'Énergie élastique', retenir: <CarteEpe/>,
      texte: <>Un drapeau de <strong>5,0{NB}cm</strong> porté par le chariot coupe le faisceau du capteur. Le capteur mesure la durée de coupure.
        {rangee([bouton('l', false, () => { sans.lancer(); setFait(o => ({ ...o, sans: true })); }, 'Lancer')])}</>,
      tache: { type: 'action', ok: fait.sans, consigne: fait.sans ? 'Le capteur affiche la durée de coupure.' : 'Lancez le chariot.' } },
    { id: 'vitesse', titre: 'La vitesse mesurée',
      texte: <>Le capteur indique <strong>Δt = 25{NB}ms</strong> pour le drapeau de largeur <strong>d = 5,0{NB}cm</strong>.{F_V}</>,
      tache: { type: 'num', q: 'Vitesse du chariot', unite: 'm·s⁻¹', vrai: 2, tol: 0.02, affiche: v => nbf(v), aide: 'Passez en mètres et en secondes.',
        calcul: () => ['d = 0,050 m et Δt = 0,025 s', 'v = frac(0,050 m|0,025 s) = 2,0 m·s⁻¹'], pieges: [[200, 'La largeur en mètres : 0,050 m.'], [0.002, 'La durée en secondes : 0,025 s.'], [0.5, 'On divise la distance par la durée.']],
        expl: 'C’est la vitesse moyenne pendant le passage : la durée est si courte qu’on la prend comme vitesse à cet instant.', indice: '0,050 divisé par 0,025.' } },
    { id: 'ec', titre: 'L’énergie du chariot',
      texte: <>Le chariot a une masse <strong>m = 0,50{NB}kg</strong> et une vitesse de 2,0{NB}m·s⁻¹.{F_C}</>,
      tache: { type: 'num', q: 'Énergie cinétique', unite: 'J', vrai: 1, tol: 0.02, affiche: v => nbf(v), aide: 'La vitesse est au carré.',
        calcul: () => ['Ec = ½ × m × v²', 'Ec = 0,5 × 0,50 × 2,0² = 1,0 J'], pieges: [[0.5, 'La vitesse est au carré.'], [2, 'N’oubliez pas le ½.']],
        expl: 'Exactement l’énergie que le ressort avait en réserve.', indice: '0,5 × 0,50 × 4.' } },
    { id: 'echange', titre: 'Où est passée l’énergie ?',
      texte: <>Comparez : 1,0{NB}J dans le ressort au départ, 1,0{NB}J pour le chariot au capteur.</>,
      tache: { type: 'qcm', q: 'Entre le départ et le capteur :', ordreFixe: true, bonne: 2, options: ['le ressort a créé de l’énergie', 'le chariot a perdu son énergie', 'l’énergie a changé de forme'],
        expl: 'L’énergie élastique est devenue énergie cinétique. Leur somme, l’énergie mécanique, est conservée.', indice: 'Regardez les barres.' } },
    { id: 'quatre', titre: 'Et avec moitié moins ?',
      retenirTitre: 'Énergie mécanique', retenir: <CarteMecanique/>,
      texte: <>On ne comprime plus le ressort que de <strong>5{NB}cm</strong> au lieu de 10{NB}cm.</>,
      tache: { type: 'qcm', q: 'La vitesse du chariot est alors :', ordreFixe: true, bonne: 0, options: ['deux fois plus faible', 'quatre fois plus faible', 'à peu près la même'],
        expl: 'L’énergie est divisée par 4, et comme Ec varie comme v², la vitesse est divisée par 2.', indice: 'Comparez ½ k x² et ½ m v².' } },
    { id: 'frotte', titre: 'Avec des frottements',
      texte: <>On lance sur une piste rugueuse, avec la même compression de 10{NB}cm.
        {rangee([bouton('a', false, () => { avec.lancer(); setFait(o => ({ ...o, avec: true })); }, 'Lancer sur la piste rugueuse')])}</>,
      tache: { type: 'action', ok: fait.avec, consigne: fait.avec ? 'La durée de coupure est plus longue : le chariot va moins vite.' : 'Lancez le chariot.' } },
    { id: 'perte', titre: 'L’énergie manquante',
      texte: <>Au capteur, le chariot n’a plus que <strong>Ec = 0,80{NB}J</strong>. Au départ, l’énergie mécanique valait 1,0{NB}J.</>,
      tache: { type: 'num', q: 'Énergie mécanique perdue', unite: 'J', vrai: 0.2, tol: 0.02, affiche: v => nbf(v), aide: 'Faites la différence.',
        calcul: () => ['1,0 J − 0,80 J = 0,20 J'], pieges: [[0.8, 'C’est ce qui reste, pas ce qui manque.'], [1.8, 'On soustrait.']],
        expl: '0,20 J : le travail des frottements sur les 50 cm.', indice: '1,0 − 0,80.' } },
    { id: 'chaleur', titre: 'Rien ne disparaît',
      texte: <>Les 0,20{NB}J ne sont plus dans le mouvement.</>,
      tache: { type: 'qcm', q: 'Que sont-ils devenus ?', ordreFixe: true, bonne: 1, options: ['ils ont été détruits', 'ils ont chauffé la piste', 'ils sont restés au ressort'],
        expl: 'Les frottements échauffent la piste et les roues : l’énergie change de forme, elle ne disparaît pas.', indice: 'Frottez vos mains l’une contre l’autre.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>ressort : F = k × x et Epe = ½ k x²{NB};</li><li>le capteur donne v = d divisée par Δt{NB};</li><li>Em = Ec + Ep se conserve sans frottement, diminue avec.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : changez le ressort, la masse et la piste.</div></>,
      tache: null },
  ];
  const idE = ETAPES[idx].id;
  const sceneGuide = () => {
    const boite = x => <div className="sr-ps"><style>{STYLE_ETROIT}</style>{x}</div>;
    const banc = (l, f, plus) => <><SceneBanc x={0.1} s={l.s} dt={l.dt} frottement={f > 0} etroit={etroit} {...plus}/></>;
    const duo = (l, f, plus) => <>{banc(l, f, plus)}<BarresRessort k={200} x={0.1} m={0.5} f={f} s={l.sE} v={l.v}/></>;
    if (idE === 'armer') return boite(<SceneBanc x={arme ? xg : 0.001} cacheDt etroit={etroit}/>);
    if (idE === 'double') return boite(<SceneBanc x={xg} cacheDt montreForce etroit={etroit}/>);
    if (idE === 'force') return boite(<SceneBanc x={0.1} cacheDt montreForce etroit={etroit}/>);
    if (idE === 'epe') return boite(<SceneBanc x={0.1} cacheDt etroit={etroit}/>);
    if (idE === 'lancer') return boite(banc(sans, 0));
    if (idE === 'vitesse') return boite(<SceneBanc x={0.1} s={M.D + 0.05} dt={0.025} etroit={etroit}/>);
    if (idE === 'ec') return boite(<SceneBanc x={0.1} s={M.D + 0.05} dt={0.025} etroit={etroit}/>);
    if (idE === 'echange') return boite(<BarresRessort s={M.D} v={2} etroit={etroit}/>);
    if (idE === 'quatre') return boite(<SceneBanc x={0.05} cacheDt etroit={etroit}/>);
    if (idE === 'frotte') return boite(duo(avec, 0.4));
    if (idE === 'perte' || idE === 'chaleur') return boite(<SceneBanc x={0.1} s={M.D + 0.05} dt={M.duree(M.vCapteur(200, 0.1, 0.5, 0.4))} frottement etroit={etroit}/>);
    return boite(<BarresRessort f={0.4} s={M.D} v={M.vCapteur(200, 0.1, 0.5, 0.4)} etroit={etroit}/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [k, setK] = useState(200), [xc, setXc] = useState(10), [mg, setMg] = useState(500), [f, setF] = useState(0);
  const x = xc / 100, m = mg / 1000, L = useLancer(k, x, m, f), vCap = M.vCapteur(k, x, m, f);
  const exploration = (
    <div className="sr-ex">
      <div className="sr-col">
        <div><SceneBanc x={x} k={k} s={L.s} dt={L.dt} frottement={f > 0} etroit={etroit}/></div>
        <div><BarresRessort k={k} x={x} m={m} f={f} s={L.sE} v={L.v}/></div>
      </div>
      <div className="sr-col">
        {rangee([bouton('l', false, L.lancer, 'Lancer'), bouton('r', false, L.armer, 'Réarmer')])}
        {curseur('Raideur du ressort', k, 50, 400, 50, setK, 'N·m⁻¹')}
        {curseur('Compression', xc, 2, 12, 1, setXc, 'cm')}
        {curseur('Masse du chariot', mg, 100, 1000, 50, setMg, 'g')}
        <div><div style={{ ...lbl, fontWeight: 700 }}>Piste</div>{rangee([bouton('lisse', f === 0, () => setF(0), 'lisse'), bouton('rug', f > 0, () => setF(0.4), 'rugueuse')])}</div>
        {grille([puce('force au départ', `${nbf(M.force(k, x), 1)}${NB}N`, ORANGE), puce('vitesse', `${nbf(L.v)}${NB}m·s⁻¹`, BLEU)])}
        {L.parti && L.s < M.D && vCap === 0 && <div style={{ ...lbl, color: KIT.txt2 }}>Le chariot s’arrête avant le capteur : les frottements ont pris toute l’énergie.</div>}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('force');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const ONGLETS = [['force', 'Force'], ['epe', 'Énergie'], ['vitesse', 'Capteur'], ['lancer', 'Lancement']];
  const NOTER = { force: noterF, epe: noterE, vitesse: noterV, lancer: noterL };
  const SUIVIS = { force: suiviF, epe: suiviE, vitesse: suiviV, lancer: suiviL };
  const RATE = { force: 'Multipliez la raideur par la compression.', epe: 'Un demi, fois k, fois x au carré.', vitesse: 'Divisez la largeur par la durée, en mètres et secondes.', lancer: 'Toute l’énergie devient cinétique.' };
  const UNITE = { force: 'N', epe: 'J', vitesse: 'm·s⁻¹', lancer: 'm·s⁻¹' };
  const AIDE = { force: F_F, epe: F_E, vitesse: F_V, lancer: F_C };
  const cm = v => nbf((v || 0) * 100, 0);
  const ENONCE = !d ? {} : {
    force: <>Un ressort de raideur <strong>{d.k}{NB}N·m⁻¹</strong> est comprimé de <strong>{cm(d.x)}{NB}cm</strong>. Quelle force, en N ?</>,
    epe: <>Un ressort de raideur <strong>{d.k}{NB}N·m⁻¹</strong> est comprimé de <strong>{cm(d.x)}{NB}cm</strong>. Quelle énergie, en J ?</>,
    vitesse: <>Un drapeau de <strong>5,0{NB}cm</strong> coupe le faisceau pendant <strong>{nbf((d.dt || 0) * 1000, 0)}{NB}ms</strong>. Quelle vitesse, en m·s⁻¹ ?</>,
    lancer: <>Un ressort rend <strong>{nbf(d.e || 0)}{NB}J</strong> à un chariot de <strong>{nbf(d.m || 0)}{NB}kg</strong>, sans frottement. Quelle vitesse, en m·s⁻¹ ?</>,
  };
  const CORRIGE = !d ? {} : {
    force: <>F = {d.k} × {nbf(d.x || 0)} = {nbf(d.vrai)} N</>, epe: <>Epe = 0,5 × {d.k} × {nbf(d.x || 0)}² = {nbf(d.vrai, 3)} J</>,
    vitesse: <>v = 0,050 divisé par {nbf(d.dt || 0, 3)} = {nbf(d.vrai)} m·s⁻¹</>, lancer: <>v² = 2 × {nbf(d.e || 0)} divisé par {nbf(d.m || 0)}, donc v = {nbf(d.vrai)} m·s⁻¹</>,
  };
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'force' || d.genre === 'epe') return <SceneBanc x={d.x} cacheDt etroit={etroit}/>;
    if (d.genre === 'vitesse') return <SceneBanc x={0.1} s={M.D + 0.05} dt={d.dt} etroit={etroit}/>;
    return <SceneBanc x={0.1} cacheDt etroit={etroit}/>;
  };

  const verifier = () => {
    const rep = lireNombre(defi.n);
    const ok = Number.isFinite(rep) && rep > 0 && Math.abs(rep - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !Number.isFinite(rep) || rep <= 0 ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : RATE[d.genre] }));
    if (Number.isFinite(rep) && rep > 0) NOTER[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {ONGLETS.map(([g, n]) => bouton(g, typeDefi === g, () => choisirDefi(g), n))}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    <div style={lbl}>{ENONCE[d.genre]}</div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{UNITE[d.genre]}</span></label>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{AIDE[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}><div>{CORRIGE[d.genre]}</div></VoirCorrection>
  </div>);
  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Ressort</strong> idéal : sa force est proportionnelle à la compression et sa masse est négligée. Le chariot est seulement posé contre lui et le quitte quand le ressort a repris sa longueur.</li>
      <li><strong>Piste</strong> horizontale : l’énergie potentielle de pesanteur ne change pas. Sur la piste rugueuse, la force de frottement est prise constante (0,40 N).</li>
      <li><strong>Affichage</strong> : la vitesse et les énergies sont celles relevées au passage du capteur ; l’animation est montrée au ralenti.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc_(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .sr-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .sr-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .sr-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .sr-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .sr-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .sr-ex > *, .sr-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>L’énergie d’un ressort : lancer un chariot</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment un ressort met-il de l’énergie en réserve, et comment mesurer la vitesse qu’il donne ?</div>
      {!enExplore && <div className="sr-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={SUIVIS[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc_('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Que faut-il faire à la masse pour diviser la vitesse par deux ?</li>
            <li>Deux ressorts différents peuvent-ils donner la même vitesse ?</li>
            <li>Sur la piste rugueuse, le chariot atteint-il toujours le capteur ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_F}{F_E}{F_C}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
