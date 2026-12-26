import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Curseur, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./cin1Modele";
import { PariDessine } from "../PariDessine";
import { analyserPariCinetique } from "../pariModele";
import { Suivi, Tableur, Tubes, COUL, CarteVitesse, CarteTableur, CarteDemi, CarteFacteurs, CarteCatalyse } from "./Cin1Scene";
import { Chips, StyleAnim } from "./exploAnim";
import Cuve from "./Cin1Cuve";

// ====================================================
// SIM 424 — « Cinétique : vitesse, temps de demi-réaction et catalyse » (première STL, PCM, Transformation chimique de la matière).
//  Parcours 1 « Mesurer une vitesse » : réactions lentes et rapides, courbes du réactif et du produit, vitesse de disparition (tangente), valeur approchée au tableur, temps de demi-réaction.
//  Parcours 2 « Facteurs cinétiques et catalyse » : concentration, température, catalyseur, catalyses homogène, hétérogène et enzymatique.
//  Capacités visées (jamais affichées) : partie « Cinétique d'une réaction chimique » du programme de PCM de 1STL (annexe 3). Notions de la séquence 4 du
//  Moodle PCM 1STL de Montpellier, sans ses situations, espèces ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 424, CLES = ['cin1-guide-p1', 'cin1-guide-p2'];
declarerDefis(SIM_ID, [['demi', 'Temps de demi-réaction'], ['catalyse', 'Quelle catalyse ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const EQ = <><span style={{ whiteSpace: 'nowrap' }}>CV⁺(aq) + HO⁻(aq)</span> <span style={{ whiteSpace: 'nowrap' }}>→ CVOH(aq)</span></>;
const K0 = M.kDe(), K2 = M.kDe(0.020), TAB = M.tableau(K0), U = 'µmol·L⁻¹·s⁻¹';
const v400 = M.vitesse(400, K0), vTab = M.vitesseApprochee(TAB, 2), th0 = M.tDemi(K0), th2 = M.tDemi(K2);
const tMaxDe = k => Math.max(400, Math.ceil(4 * M.tDemi(k) / 100) * 100);

// ---------- pari dessiné : [CV⁺] (µmol·L⁻¹) au cours du temps (s) ----------
const cPari = t => M.conc(t, K0);
const TXT_PARI = {
  depart: ['Le départ', { juste: 'La courbe part de 20 µmol·L⁻¹.', haut: 'à t = 0, [CV⁺] vaut 20 µmol·L⁻¹.', bas: 'à t = 0, [CV⁺] vaut 20 µmol·L⁻¹.' }],
  allure: ['L’allure', { juste: '[CV⁺] diminue vite au début, puis de plus en plus lentement.', droite: '[CV⁺] ne diminue pas régulièrement : la baisse est rapide au début, puis de plus en plus lente.', inverse: 'la baisse est la plus rapide au début, quand il reste beaucoup de réactif.', monte: 'on suit un réactif : il disparaît, sa concentration diminue.' }],
  fin: ['La fin', { juste: 'Presque tout le réactif finit par disparaître.', haut: 'le réactif suivi est limitant : sa concentration finit proche de zéro.' }],
};
const retoursPari = t => analyserPariCinetique(t, { c0: 20, xMax: 800 }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT_PARI[c.cle][0], txt: TXT_PARI[c.cle][1][c.code] }));

// ---------- exploration ----------
function Exploration() {
  const [ong, setOng] = useState('suivi'), [ho, setHo] = useState(0.010), [Tc, setTc] = useState(25), [t, setT] = useState(0);
  const [prod, setProd] = useState(false), [demi, setDemi] = useState(true), [ref, setRef] = useState(false), [ids, setIds] = useState(['aucun', 'fer', 'platine', 'catalase']);
  const k = M.kDe(ho, Tc), tMax = Math.max(tMaxDe(k), ref ? tMaxDe(K0) : 0), tt = Math.min(t, tMax);
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{[['suivi', 'Suivi et vitesse'], ['cata', 'Catalyse']].map(([kk, l]) => <button key={kk} role="tab" aria-selected={ong === kk} onClick={() => setOng(kk)} style={stylePetitBouton(ong === kk, BLEU)}>{l}</button>)}</div>
      {ong === 'suivi' && <div className="cin1-ex">
        <div style={{ ...styleBoite, padding: 6 }}>
          <div style={{ textAlign: 'center', fontSize: 15.5, fontWeight: 700, color: KIT.txt, margin: '4px 0' }}>{EQ}</div>
          <Cuve k={k} temps={tt} setTemps={setT} tMax={tMax} />
          <Suivi courbes={[{ k }, ...(ref ? [{ k: K0, couleur: '#94a3b8' }] : [])]} tMax={tMax} produit={prod} tangenteA={tt} demi={demi} />
          <Chips items={[['t (s)', String(Math.round(tt)), '#334155'], ['c (µmol·L⁻¹)', nb(M.conc(tt, k), 1), COUL.violet], [`v (${U})`, nb(M.vitesse(tt, k), 3), COUL.rouge], ['t½ (s)', String(Math.round(M.tDemi(k))), COUL.orange]]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Date de la tangente" valeur={tt} onChange={setT} min={0} max={tMax} pas={10} unite={`${NB}s`} decimales={0} couleur="#b91c1c" />
          <Curseur nom="Concentration des ions HO⁻" valeur={ho} onChange={setHo} min={0.005} max={0.030} pas={0.005} unite={`${NB}mol·L⁻¹`} decimales={3} couleur="#ea580c" />
          <Curseur nom="Température" valeur={Tc} onChange={setTc} min={5} max={45} pas={5} unite="°C" decimales={0} couleur="#ef4444" />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => setProd(v => !v)} aria-pressed={prod} style={stylePetitBouton(prod, COUL.bleu)}>Courbe du produit</button>
            <button onClick={() => setDemi(v => !v)} aria-pressed={demi} style={stylePetitBouton(demi, COUL.orange)}>Repère t½</button>
            <button onClick={() => setRef(v => !v)} aria-pressed={ref} style={stylePetitBouton(ref, '#475569')}>Courbe de référence (0,010 mol·L⁻¹ ; 25 °C)</button>
          </div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>La tangente (rouge) suit la date choisie : sa pente donne la vitesse de disparition du cristal violet.</div>
        </div></div>}
      {ong === 'cata' && <div className="cin1-ex">
        <div style={{ ...styleBoite, padding: 6 }}>
          <div style={{ textAlign: 'center', fontSize: 15.5, fontWeight: 700, color: KIT.txt, margin: '4px 0' }}>2 H₂O₂(aq) → 2 H₂O(l) + O₂(g)</div>
          <Tubes ids={ids} />
          <Chips items={ids.map(id => [`${id === 'aucun' ? 'sans catalyseur' : M.cata(id).type} : O₂ en 5 min (mL)`, nb(M.volumeO2(5, M.cata(id)), 0), id === 'aucun' ? '#64748b' : COUL.vert])} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>Tubes affichés</div>
          {M.CATAS.map(c => <button key={c.id} onClick={() => setIds(l => l.includes(c.id) ? (l.length > 1 ? l.filter(x => x !== c.id) : l) : M.CATAS.map(x => x.id).filter(x => l.includes(x) || x === c.id))} aria-pressed={ids.includes(c.id)} style={stylePetitBouton(ids.includes(c.id), COUL.vert)}>{c.nom}{c.type ? ` · ${c.type}` : ''}</button>)}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Même eau oxygénée dans chaque tube : seul le catalyseur change. Il se retrouve intact à la fin.</div>
        </div></div>}
    </div>);
}

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: CLES[0] + '-pari',
  xMax: 800,
  yMax: 25,
  pasX: 200,
  pasY: 5,
  unX: 's',
  nomY: '[CV⁺]',
  unY: 'µmol·L⁻¹',
  nomX: 'temps (s)',
  reference: cPari,
  retours: retoursPari,
  libelleLancer: 'Lancer le suivi',
  nomReference: 'les mesures',
  lecture: (t, y) => `${Math.round(t)} s · ${String(Math.round(y * 10) / 10).replace('.', ',')} µmol·L⁻¹`,
  conclusion: 'La forme de cette courbe renseigne sur la vitesse de la réaction : c’est la suite du parcours.',
  indice: <>La solution est violette au départ. Que devient sa couleur ? La réaction va-t-elle aussi vite quand il reste peu de CV⁺ ?</>,
};

export function SimulationCin1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('cin1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [Tg, setTg] = useState(25);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('demi');
  const [pari, setPari] = useEtatPersistant(CLES[0] + '-pari', { t: null, revele: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okChaud = Tg >= 35;

  const ETAPES1 = [
    { id: 'lent', titre: 'Réactions lentes, réactions rapides',
      texte: <>Certaines transformations semblent instantanées ; d’autres durent assez longtemps pour qu’on suive leur évolution. La <strong>cinétique</strong> étudie la vitesse des réactions.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces transformations est une réaction lente ?', ordreFixe: true, bonne: 2,
        options: ['La précipitation immédiate d’un solide à l’ajout d’une goutte', 'Le changement de couleur d’un indicateur coloré', 'La rouille qui se forme sur un clou en quelques jours', 'L’explosion d’un mélange de gaz'],
        expl: 'La rouille se forme en jours : son évolution se suit facilement. Précipitation, virage d’indicateur et explosion durent moins d’une seconde : réactions rapides.',
        indice: 'Laquelle peut-on suivre pendant longtemps ?' } },
    { id: 'pari', titre: 'Votre pari sur la courbe',
      texte: <>On suit la décoloration du cristal violet (CV⁺) par les ions hydroxyde, en large excès : {EQ}. Au départ, [CV⁺] = 20 µmol·L⁻¹. Avant de voir les mesures, <strong>dessinez</strong> l’allure de [CV⁺] que vous prévoyez pendant 800 s.</>,
      tache: { type: 'action', ok: !!pari.revele, consigne: pari.revele ? '✓ Votre pari est comparé aux mesures.' : 'Tracez votre pari sur le graphique, puis lancez le suivi' } },
    { id: 'courbes', titre: 'Réactif et produit',
      texte: <>On suit la décoloration du cristal violet (CV⁺, violet) par les ions hydroxyde, en large excès : {EQ}. Un spectrophotomètre donne à chaque instant les concentrations (ci-contre, en µmol·L⁻¹).</>,
      tache: { type: 'qcm', q: 'Quelle courbe représente la concentration du produit CVOH ?', ordreFixe: true, bonne: 1,
        options: ['La courbe violette, qui part de 20 µmol·L⁻¹ et descend', 'La courbe bleue, qui part de 0 et monte', 'Aucune : un produit garde une concentration constante', 'Les deux : elles décrivent la même espèce'],
        expl: 'Un produit se forme : sa concentration part de 0 et augmente. Celle d’un réactif diminue.',
        indice: 'Au départ, y a-t-il déjà du produit ?' } },
    { id: 'signe', titre: 'La vitesse de disparition',
      texte: <>La <strong>vitesse de disparition</strong> du réactif à la date t est l’opposé du nombre dérivé de sa concentration : <strong>v(t) = − dc/dt</strong>, en µmol·L⁻¹·s⁻¹. Graphiquement, dc/dt est le coefficient directeur (la pente) de la tangente à la courbe c(t).</>,
      tache: { type: 'qcm', q: 'Quel est le signe de la vitesse de disparition du cristal violet ?', ordreFixe: true, bonne: 3,
        options: ['Négatif, car la concentration diminue', 'Nul, car le volume du mélange ne change pas', 'Il change au cours de la réaction', 'Positif : opposé d’une pente négative'],
        expl: 'La concentration diminue : la pente de la tangente est négative, son opposé est positif. Une vitesse de disparition est toujours positive.',
        indice: 'La pente de la tangente est négative ; que donne son opposé ?' } },
    { id: 'v0', titre: 'La vitesse au départ',
      retenirTitre: 'Vitesse', retenir: <><CarteVitesse /><ul style={ULS}><li>Vitesse de disparition d’un réactif : v(t) = − dc/dt (opposé de la pente de la tangente).</li><li>Vitesse d’apparition d’un produit : + pente.</li></ul></>,
      texte: <>La tangente à la courbe à t = 0 (en rouge) passe par les points (0{NB}s ; 20{NB}µmol·L⁻¹) et (400{NB}s ; 0{NB}µmol·L⁻¹).</>,
      tache: { type: 'num', q: `Quelle est la vitesse de disparition à t = 0 (en ${U}) ?`, unite: U, vrai: 0.05, tol: 0.03, cs: 2, carnet: 'v(0)',
        calcul: () => ['Pente de la tangente : frac(0 − 20|400 − 0) = −0,050 µmol·L⁻¹·s⁻¹', 'v(0) = −pente = 0,050 µmol·L⁻¹·s⁻¹'],
        pieges: [[-0.05, 'Une vitesse de disparition est l’opposé de la pente : elle est positive.', 0.03], [20, 'Il faut diviser la variation de concentration par la durée.', 0.03], [20 * 400, 'On divise par la durée, on ne multiplie pas.', 0.03]],
        expl: 'v(0) = 0,050 µmol·L⁻¹·s⁻¹.', indice: 'Pente = variation de c divisée par variation de t, entre les deux points de la tangente.' } },
    { id: 'v400', titre: 'La vitesse plus tard',
      texte: <>Vitesse au départ (étape précédente) : 0,050{NB}µmol·L⁻¹·s⁻¹. La tangente à t = 400{NB}s passe maintenant par (400{NB}s ; 7,36{NB}µmol·L⁻¹) et (800{NB}s ; 0{NB}µmol·L⁻¹).</>,
      tache: { type: 'num', q: `Quelle est la vitesse de disparition à t = 400 s (en ${U}) ?`, unite: U, vrai: 7.36 / 400, tol: 0.05, cs: 2, carnet: 'v(400 s)',
        calcul: () => ['Pente : frac(0 − 7,36|800 − 400) = −0,0184 µmol·L⁻¹·s⁻¹', 'v(400 s) = 0,018 µmol·L⁻¹·s⁻¹ : moins qu’au départ'],
        pieges: [[7.36 / 800, 'La durée à prendre est celle entre les deux points de la tangente : 800 − 400 = 400 s.', 0.05], [-7.36 / 400, 'L’opposé de la pente est positif.', 0.05]],
        expl: `v(400 s) ≈ ${nb(v400, 3)} µmol·L⁻¹·s⁻¹.`, indice: 'Même méthode : pente entre les deux points donnés, puis son opposé.' } },
    { id: 'pourquoi', titre: 'Une vitesse qui diminue',
      texte: <>Vitesses trouvées : 0,050{NB}µmol·L⁻¹·s⁻¹ au départ, 0,018{NB}µmol·L⁻¹·s⁻¹ à t = 400{NB}s.</>,
      tache: { type: 'qcm', q: 'Pourquoi la réaction ralentit-elle ?', ordreFixe: true, bonne: 0,
        options: ['Le réactif s’épuise : sa concentration diminue', 'Le produit formé détruit peu à peu le réactif', 'La température du mélange monte', 'Le spectrophotomètre devient moins précis'],
        expl: 'La concentration d’un réactif est un facteur cinétique : moins il en reste, plus la réaction est lente.',
        indice: 'Que devient la quantité de réactif au cours du temps ?' } },
    { id: 'tableur', titre: 'Au tableur',
      texte: <>Sans tracer de tangente, un tableur donne une <strong>valeur approchée</strong> : v(t) ≈ − (c(t + Δt) − c(t)) divisé par Δt, avec les mesures prises toutes les Δt = 60{NB}s (ci-contre).</>,
      tache: { type: 'num', q: `Valeur approchée de la vitesse de disparition à t = 120 s (en ${U}) ?`, unite: U, vrai: vTab, tol: 0.05, cs: 2, carnet: 'v(120 s) au tableur',
        calcul: () => ['c(120 s) = 14,8 µmol·L⁻¹ ; c(180 s) = 12,8 µmol·L⁻¹', 'v ≈ − frac(12,8 − 14,8|60) = frac(2,0|60) = 0,033 µmol·L⁻¹·s⁻¹'],
        pieges: [[-vTab, 'Le signe moins rend la vitesse de disparition positive.', 0.05], [2.0, 'Divisez la variation par Δt = 60 s.', 0.05], [2 / 120, 'Δt vaut 60 s (deux mesures successives), pas 120 s.', 0.05]],
        expl: 'v(120 s) ≈ 0,033 µmol·L⁻¹·s⁻¹ (valeur approchée).', indice: 'Prenez la ligne t = 120 s et la suivante, t = 180 s.' } },
    { id: 'demi', titre: 'Le temps de demi-réaction',
      retenirTitre: 'Au tableur', retenir: <><CarteTableur /><ul style={ULS}><li>Valeur approchée : écart de deux mesures successives divisé par Δt.</li><li>Pas de calcul possible pour la dernière mesure.</li></ul></>,
      texte: <>Le <strong>temps de demi-réaction t½</strong> est la durée au bout de laquelle la concentration du réactif limitant (ici le cristal violet) vaut la <strong>moitié</strong> de sa valeur initiale. Lisez-le sur la courbe (c₀ = 20{NB}µmol·L⁻¹).</>,
      tache: { type: 'num', q: 'Quel est le temps de demi-réaction (en s) ?', unite: 's', vrai: th0, tol: 0.1, cs: 2, affiche: v => String(Math.round(v)), carnet: 't½',
        calcul: () => ['c₀ / 2 = 10 µmol·L⁻¹', 'La courbe passe par 10 µmol·L⁻¹ vers t ≈ 280 s'],
        pieges: [[400, 'C’est la date où la tangente à l’origine coupe l’axe : lisez où la courbe vaut 10 µmol·L⁻¹.', 0.08], [2 * th0, 'À cette date, il ne reste qu’un quart du réactif.', 0.08]],
        expl: `t½ ≈ ${Math.round(th0)} s.`, indice: 'Cherchez la date où c = 10 µmol·L⁻¹.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Temps de demi-réaction', retenir: <><CarteDemi /><ul style={ULS}><li>t½ : la moitié du réactif limitant a disparu.</li><li>Pour un produit : la moitié de sa valeur finale est atteinte.</li></ul></>,
      texte: <>Vous savez distinguer réactions lentes et rapides, mesurer une vitesse de disparition par la tangente ou au tableur et lire un temps de demi-réaction. Parcours suivant : « 2. Facteurs cinétiques et catalyse ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'conc', titre: 'La concentration, facteur cinétique',
      texte: <>On refait le suivi avec deux fois plus d’ions hydroxyde : 0,020{NB}mol·L⁻¹ (tirets) au lieu de 0,010{NB}mol·L⁻¹ (trait plein), à la même température.</>,
      tache: { type: 'qcm', q: 'Que montre la comparaison des deux courbes ?', ordreFixe: true, bonne: 2,
        options: ['La réaction est plus lente avec plus d’ions hydroxyde', 'La concentration des ions hydroxyde n’a pas d’effet', 'La réaction est plus rapide avec plus d’ions hydroxyde', 'Le cristal violet se décolore moins à la fin'],
        expl: 'La courbe en tirets descend plus vite : augmenter la concentration d’un réactif rend la réaction plus rapide. La concentration est un facteur cinétique.',
        indice: 'Quelle courbe descend le plus vite au départ ?' } },
    { id: 'demi2', titre: 'Et le temps de demi-réaction ?',
      texte: <>Avec 0,010{NB}mol·L⁻¹ d’ions hydroxyde, t½ ≈ 280{NB}s (parcours 1). Lisez t½ sur la courbe en tirets (0,020{NB}mol·L⁻¹).</>,
      tache: { type: 'num', q: 'Temps de demi-réaction avec 0,020 mol·L⁻¹ d’ions hydroxyde (en s) ?', unite: 's', vrai: th2, tol: 0.1, cs: 2, affiche: v => String(Math.round(v)), carnet: 't½ à 0,020 mol·L⁻¹',
        calcul: () => ['On lit la date où la courbe en tirets vaut 10 µmol·L⁻¹', 't½ ≈ 140 s : deux fois plus court'],
        pieges: [[th0, 'C’est t½ de la courbe en trait plein.', 0.08], [2 * th0, 'Plus de réactif rend la réaction plus rapide : t½ diminue.', 0.08]],
        expl: `t½ ≈ ${Math.round(th2)} s.`, indice: 'Lisez où la courbe en tirets coupe la ligne c = 10 µmol·L⁻¹.' } },
    { id: 'chaud', titre: 'La température',
      texte: <>Faites varier la température du mélange (ions hydroxyde à 0,010{NB}mol·L⁻¹) et comparez la courbe à celle à 25{NB}°C (en gris). Réglez au moins 35{NB}°C.<div style={{ marginTop: 8 }}><Curseur nom="Température" valeur={Tg} onChange={setTg} min={5} max={45} pas={5} unite="°C" decimales={0} couleur="#ef4444" /></div></>,
      tache: { type: 'action', ok: okChaud, consigne: okChaud ? `✓ À ${Tg} °C, t½ ≈ ${Math.round(M.tDemi(M.kDe(0.010, Tg)))} s contre 280 s à 25 °C : la réaction est plus rapide.` : 'Augmentez la température jusqu’à au moins 35 °C.', attente: null } },
    { id: 'frigo', titre: 'Ralentir une réaction',
      texte: <>La température et la concentration des réactifs sont deux <strong>facteurs cinétiques</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi range-t-on les aliments au réfrigérateur ?', ordreFixe: true, bonne: 1,
        options: ['Le froid détruit les espèces qui dégradent les aliments', 'Le froid ralentit les réactions de dégradation', 'Le froid accélère la conservation par catalyse', 'Le froid dilue les réactifs dans l’aliment'],
        expl: 'Une température plus basse rend les réactions (et la multiplication des microbes) plus lentes : les aliments se dégradent moins vite, sans arrêt complet.',
        indice: 'La température est un facteur cinétique : dans quel sens ?' } },
    { id: 'cata', titre: 'Un catalyseur',
      retenirTitre: 'Facteurs cinétiques', retenir: <><CarteFacteurs /><ul style={ULS}><li>Plus chaud ou plus concentré : plus rapide.</li><li>Refroidir ou diluer : ralentir (trempe).</li></ul></>,
      texte: <>L’eau oxygénée se décompose très lentement : 2{NB}H₂O₂(aq) → 2{NB}H₂O(l) + O₂(g). On ajoute quelques gouttes d’une solution d’ions fer(III) Fe³⁺ : un abondant dégagement de dioxygène apparaît. En fin de réaction, on retrouve les ions Fe³⁺ en même quantité.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle des ions Fe³⁺ ?', ordreFixe: true, bonne: 3,
        options: ['Ce sont des réactifs, consommés par la réaction', 'Ce sont des produits de la décomposition', 'Ils ralentissent la décomposition', 'Ils catalysent la décomposition'],
        expl: 'Ils accélèrent la réaction sans être consommés ni produits : ce sont des catalyseurs. Ils n’apparaissent pas dans l’équation.',
        indice: 'Ils sont retrouvés intacts et la réaction va plus vite.' } },
    { id: 'phase', titre: 'Homogène ou hétérogène ?',
      texte: <>Un catalyseur dans la <strong>même phase</strong> que les réactifs donne une catalyse <strong>homogène</strong> ; dans une <strong>autre phase</strong>, une catalyse <strong>hétérogène</strong>. Les ions Fe³⁺ sont dissous, comme l’eau oxygénée. On plonge maintenant un fil de platine (solide) dans l’eau oxygénée.</>,
      tache: { type: 'qcm', q: 'Quelle catalyse réalise le fil de platine ?', ordreFixe: true, bonne: 0,
        options: ['Hétérogène : le platine est solide', 'Homogène : il est plongé dans la solution', 'Enzymatique : le platine est un métal', 'Aucune : un métal ne peut pas catalyser'],
        expl: 'Le platine solide et l’eau oxygénée en solution sont dans deux phases différentes : catalyse hétérogène. La réaction a lieu à la surface du métal.',
        indice: 'Le platine est-il dans la même phase que l’eau oxygénée ?' } },
    { id: 'enzyme', titre: 'Une enzyme',
      texte: <>Un morceau de pomme de terre crue fait aussi mousser l’eau oxygénée : il contient la <strong>catalase</strong>, une protéine.</>,
      tache: { type: 'qcm', q: 'Comment appelle-t-on cette catalyse ?', ordreFixe: true, bonne: 2,
        options: ['Homogène, car la mousse est liquide', 'Hétérogène, car la pomme de terre est solide', 'Enzymatique, car la catalase est une enzyme', 'Thermique, car la mousse est chaude'],
        expl: 'Un catalyseur biologique (une protéine) est une enzyme : catalyse enzymatique, très efficace et spécifique d’une réaction. On la classe à part d’après la nature du catalyseur (une enzyme), quelle que soit sa phase.',
        indice: 'Quelle est la nature chimique de la catalase ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Catalyse', retenir: <><CarteCatalyse /><ul style={ULS}><li>Catalyseur : accélère, n’est pas consommé, absent de l’équation.</li><li>Homogène, hétérogène ou enzymatique.</li></ul></>,
      texte: <>Vous savez repérer l’effet de la concentration et de la température, identifier un catalyseur et qualifier la catalyse. En exploration, tracez les tangentes et comparez les catalyseurs ; en défi, lisez un t½ ou classez une catalyse.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(d => (t === 'demi' ? { genre: 'demi', ...M.tirageDemi(), verifie: false, corr: false } : { genre: 'catalyse', ...M.tirageCata(Math.random, d && d.genre === 'catalyse' ? d.k : null), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  const eqTete = <div style={{ textAlign: 'center', fontSize: 15.5, fontWeight: 700, color: KIT.txt, margin: '4px 0', padding: '0 78px 0 40px' }}>{EQ}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'lent') return b(<>{eqTete}<Cuve k={K0} mesure={false} /></>);
      if (idE === 'pari') return b(<div style={{ padding: 6 }}>{eqTete}
        <PariDessine {...PARI} etat={pari} setEtat={setPari}/></div>);
      if (idE === 'courbes') return b(<>{eqTete}<Cuve k={K0} mesure={false} /><Suivi courbes={[{ k: K0 }]} tMax={800} produit nomsCourbes={[['courbe violette', COUL.violet, 330, 160], ['courbe bleue', COUL.bleu, 300, 56]]} label="Deux courbes en fonction du temps : une violette qui part de 20 µmol·L⁻¹ et descend, une bleue qui part de 0 et monte vers 20 µmol·L⁻¹." /></>);
      if (idE === 'signe') return b(<>{eqTete}<Suivi courbes={[{ k: K0 }]} tMax={800} tangenteA={150} /></>);
      if (idE === 'v0') return b(<>{eqTete}<Suivi courbes={[{ k: K0 }]} tMax={800} tangenteA={0} label="Courbe de la concentration du cristal violet et sa tangente à l’origine, qui coupe l’axe des temps à 400 s." /></>);
      if (idE === 'v400' || idE === 'pourquoi') return b(<>{eqTete}<Suivi courbes={[{ k: K0 }]} tMax={800} tangenteA={400} label="Courbe de la concentration du cristal violet et sa tangente à 400 s, moins pentue que celle de l’origine." /></>);
      if (idE === 'tableur') return b(<>{eqTete}<Tableur tab={TAB.slice(0, 8)} surligne={[2, 3]} /></>);
      return b(<>{eqTete}<Suivi courbes={[{ k: K0 }]} tMax={800} grilleFine demi={idE === 'bilan1'} label="Concentration du cristal violet en fonction du temps, de 20 µmol·L⁻¹ à environ 3 µmol·L⁻¹ à 800 s, avec un quadrillage tous les 2 µmol·L⁻¹." /></>);
    }
    if (idE === 'conc' || idE === 'demi2') return b(<>{eqTete}<Suivi courbes={[{ k: K0 }, { k: K2, couleur: COUL.rouge }]} tMax={800} grilleFine={idE === 'demi2'} nomsCourbes={[['0,010 mol·L⁻¹', COUL.violet, 330, 150], ['0,020 mol·L⁻¹ (tirets)', COUL.rouge, 110, 60]]} label="Deux courbes de décoloration : en trait plein avec 0,010 mol·L⁻¹ d’ions hydroxyde, en tirets avec 0,020 mol·L⁻¹ ; la courbe en tirets descend plus vite." /></>);
    if (idE === 'chaud' || idE === 'frigo') return b(<>{eqTete}<Suivi courbes={[{ k: M.kDe(0.010, Tg), couleur: COUL.rouge }, { k: K0, couleur: '#94a3b8' }]} tMax={Math.max(800, tMaxDe(M.kDe(0.010, Tg)))} nomsCourbes={[[`${Tg} °C`, COUL.rouge, 330, 120], ['25 °C (tirets gris)', '#64748b', 330, 96]]} label={`Courbe de décoloration à ${Tg} °C comparée à celle à 25 °C en tirets gris.`} /></>);
    if (idE === 'cata') return b(<Tubes ids={['aucun', 'fer']} />);
    if (idE === 'phase') return b(<Tubes ids={['aucun', 'fer', 'platine']} />);
    return b(<Tubes />);
  }

  // ---------- défis ----------
  const verifier = () => {
    const dq = defi.genre === 'demi' ? M.diagDemi(defi, lireNombre(defi.rep)) : M.diagCata(defi);
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'demi' ? noterA : noterB)(dq.ok);
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['demi', 'Temps de demi-réaction'], ['catalyse', 'Quelle catalyse ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'demi' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : temps de demi-réaction</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Décoloration du cristal violet (c₀ = 20{NB}µmol·L⁻¹) avec <strong>{nb(defi.ho, 3)}{NB}mol·L⁻¹</strong> d’ions hydroxyde à <strong>{defi.T}{NB}°C</strong>. Lisez le temps de demi-réaction sur la courbe ci-contre.</div>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>t½ = <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label="Temps de demi-réaction, en secondes" style={{ ...sel, width: 110 }} /> s</label>
      <IndiceDefi>Cherchez la date où la concentration vaut 10{NB}µmol·L⁻¹ (la moitié de 20). Une lecture à 10 % près suffit.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : quelle catalyse ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{M.SITUATIONS[defi.k].txt}</div>
      <Choix nom="Type de catalyse" valeur={defi.rep} onChange={v => maj({ rep: v })} options={[['', 'choisir…'], ['homogène', 'homogène'], ['hétérogène', 'hétérogène'], ['enzymatique', 'enzymatique']]} />
      <IndiceDefi>Le catalyseur est-il une enzyme (protéine) ? Sinon, est-il dans la même phase que les réactifs ?</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && defi.genre === 'demi' && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && defi.genre === 'demi' && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      c₀ / 2 = 10{NB}µmol·L⁻¹. La courbe passe par cette valeur vers <strong>t½ ≈ {Math.round(M.tDemi(defi.k))}{NB}s</strong> (lecture à 10 % près acceptée).
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'demi'
    ? <Suivi courbes={[{ k: defi.k }]} tMax={tMaxDe(defi.k)} grilleFine label={`Concentration du cristal violet en fonction du temps, de 20 µmol·L⁻¹ à environ 1 µmol·L⁻¹ à ${tMaxDe(defi.k)} s, quadrillage tous les 2 µmol·L⁻¹.`} />
    : <Tubes />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Courbes de décoloration</strong> : données simulées par un modèle (décroissance exponentielle, ions hydroxyde en large excès) ; les valeurs (c₀ = 20{NB}µmol·L⁻¹, t½ ≈ 280{NB}s à 25{NB}°C) sont des ordres de grandeur, pas des mesures. La loi de vitesse elle-même est étudiée en terminale.</li>
      <li><strong>Température</strong> : effet calculé par un modèle usuel (la vitesse double environ tous les 10{NB}°C) ; seul le sens de variation est à retenir.</li>
      <li><strong>Tangentes</strong> : tracées exactement ; à la main, la lecture d’une pente reste approximative (quelques %).</li>
      <li><strong>Tableur</strong> : la valeur approchée dépend de Δt ; plus Δt est petit, plus elle est proche du nombre dérivé.</li>
      <li><strong>Catalyse de l’eau oxygénée</strong> : dégagements de dioxygène dessinés qualitativement (volumes indicatifs) ; l’efficacité réelle dépend des quantités de catalyseur.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>À quelle date la vitesse de disparition vaut-elle la moitié de sa valeur initiale ? Comparez à t½.</li>
        <li>Quelle température faut-il pour diviser t½ par deux par rapport à 25 °C ?</li>
        <li>Affichez la courbe du produit : à t½, combien de produit s’est formé ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Vitesse de disparition : opposé de la pente de la tangente à c(t) ; elle diminue quand le réactif s’épuise.</li>
        <li>Temps de demi-réaction : la moitié du réactif limitant a disparu.</li>
        <li>Facteurs cinétiques : température, concentration des réactifs.</li>
        <li>Catalyseur : accélère sans être consommé ; catalyse homogène, hétérogène ou enzymatique.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .cin1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cin1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .cin1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .cin1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .cin1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Cinétique : vitesse, temps de demi-réaction et catalyse</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Mesurer la <strong>vitesse</strong> d’une réaction (tangente, tableur), lire un <strong>temps de demi-réaction</strong>, reconnaître les <strong>facteurs cinétiques</strong> et le rôle d’un <strong>catalyseur</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Mesurer une vitesse'], [2, '2. Facteurs cinétiques et catalyse']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`cin1-l1${(enGuide && sceneGuide()) || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'demi' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration />
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
