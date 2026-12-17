import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect, useRef } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Curseur, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./ond1Modele";
import { Ola, Couches, Oscillo, Instantane, Sonar, EchelleDB, Audiogramme, COUL, CarteOnde, CarteCelerite, CarteLambda, CarteSon } from "./Ond1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 427 — « Ondes mécaniques et son : célérité, longueur d'onde, niveau sonore » (première STL, PCM, Ondes et signaux).
//  Parcours 1 « Ondes progressives » : onde sans transport de matière, transversale ou longitudinale, célérité et retard, milieu matériel, célérité du son selon le milieu.
//  Parcours 2 « Ondes sinusoïdales et son » : fréquence, longueur d'onde (λ = v T), double périodicité, temps de vol (sonar), domaine audible, hauteur, niveau sonore et risque, audiogramme.
//  Capacités visées (jamais affichées) : partie « Ondes mécaniques » du programme de PCM de 1STL (annexe 3). Notions de la séquence 10 du Moodle PCM 1STL de
//  Montpellier, sans ses situations ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');   // espace fine insécable des milliers
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 427, CLES = ['ond1-guide-p1', 'ond1-guide-p2'];
declarerDefis(SIM_ID, [['celerite', 'Célérité, retard, distance'], ['lambda', 'Longueur d’onde']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const titreRep = { fontSize: 14, fontWeight: 700, color: KIT.txt, lineHeight: 1.45, padding: '2px 4px 0' };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const reduit = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function useTemps(actif, max, vitesse = 1) {
  const [t, setT] = useState(0), [joue, setJoue] = useState(false), ref = useRef(null);
  useEffect(() => {
    if (!(actif && joue)) return undefined;
    let der = null;
    const pas = now => { if (der != null) setT(v => { const nv = v + (now - der) / 1000 * vitesse; if (nv >= max) { setJoue(false); return max; } return nv; }); der = now; ref.current = requestAnimationFrame(pas); };
    ref.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(ref.current);
  }, [actif, joue, max, vitesse]);
  return [Math.min(t, max), setT, joue, setJoue];
}

// ---------- exploration ----------
function Exploration() {
  const [ong, setOng] = useState('ola');
  const [c, setC] = useState(12), [type, setType] = useState('trans');
  const [tO, setTO, joueO, setJoueO] = useTemps(ong === 'ola' && type === 'trans', 5.5);
  // son vu de près : vraie échelle (tranche d'air de 1 m, c ≈ 340 m/s), date en ms, animation au ralenti (1 ms toutes les 2 s)
  const [fS, setFS] = useState(680), cS = 340;
  const [tS, setTS, joueS, setJoueS] = useTemps(ong === 'ola' && type === 'long', 3, 0.5);
  const son = type === 'long', tps = son ? tS : tO, setTps = son ? setTS : setTO, joue = son ? joueS : joueO, setJoue = son ? setJoueS : setJoueO, tMaxE = son ? 3 : 5.5;
  const [f, setF] = useState(500), [mil, setMil] = useState('air');
  const [L, setL] = useState(70);
  const cm = M.milieu(mil).c, l = cm / f;
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{[['ola', 'Onde progressive'], ['sinus', 'Onde sinusoïdale'], ['son', 'Niveau sonore et audition']].map(([k, n]) => <button key={k} role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={stylePetitBouton(ong === k, BLEU)}>{n}</button>)}</div>
      {ong === 'ola' && <div className="ond1-ex">
        <div style={{ ...styleBoite, padding: 6 }}>
          {!son ? <Ola t={tO} c={c} suivi={25} /> : <Couches t={tS} f={fS / 1000} c={cS * 0.396} regle />}
          <Chips items={!son ? [['t (s)', nb(tO, 2), '#334155'], ['position de la perturbation (m)', nb(Math.min(60, c * tO), 1), COUL.rouge], ['célérité (m/s)', nb(c, 0), BLEU]]
            : [['t (ms)', nb(tS, 2), '#334155'], ['position du front d’onde (m)', nb(Math.min(1, cS * tS / 1000), 2), COUL.rouge], ['célérité (m/s)', nb(cS, 0), BLEU]]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Onde" valeur={type} onChange={setType} options={[['trans', 'ola dans une tribune (transversale)'], ['long', 'son dans l’air, vu de près (longitudinale)']]} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => { if (tps >= tMaxE) setTps(0); setJoue(j => !j); }} style={styleBouton(true, '#15803d')}>{joue ? '⏸ Pause' : '▶ Lancer'}</button>
            <button onClick={() => { setTps(0); setJoue(false); }} style={styleBouton(false)}>⟲ Rejouer</button>
          </div>
          {!son ? <>
            <Curseur nom="Date t" valeur={tO} onChange={v => { setJoueO(false); setTO(v); }} min={0} max={5.5} pas={0.05} unite={`${NB}s`} decimales={2} couleur="#ea580c" />
            <Curseur nom="Célérité de l’ola" valeur={c} onChange={setC} min={6} max={20} pas={1} unite={`${NB}m/s`} decimales={0} couleur="#0369a1" />
          </> : <>
            <Curseur nom="Date t" valeur={tS} onChange={v => { setJoueS(false); setTS(v); }} min={0} max={3} pas={0.05} unite={`${NB}ms`} decimales={2} couleur="#ea580c" />
            <Curseur nom="Fréquence du son" valeur={fS} onChange={setFS} min={340} max={1700} pas={170} unite={`${NB}Hz`} decimales={0} couleur="#0369a1" />
          </>}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>{!son ? 'Suivez le spectateur colorié en orange : il se lève et se rassoit sur place pendant que la perturbation avance.'
            : 'Tranche d’air de 1 m, au ralenti : le son (340 m/s) la traverse en 3 ms environ. Suivez la couche d’air orange : elle vibre sur place pendant que les zones comprimées avancent.'} {reduit() ? 'Animation réduite : utilisez le curseur.' : ''}</div>
        </div></div>}
      {ong === 'sinus' && <div className="ond1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <div style={titreRep}><span style={{ color: '#a16207' }}>Représentation temporelle</span> : le signal reçu en UN point (un micro), en fonction du temps t. On y lit la période T.</div>
          <Oscillo f={f} tMax={f >= 2000 ? 0.002 : 0.01} />
          <div style={titreRep}><span style={{ color: COUL.violet }}>Représentation spatiale</span> : l’onde photographiée à UN instant, en fonction de la position x. On y lit la longueur d’onde λ.</div>
          <Instantane c={cm} f={f} xMax={Math.max(0.5, Math.min(200, Math.ceil(3 * l * 2) / 2))} t={10} />
          <Chips items={[['T (ms)', nb(1000 / f, 3), '#334155'], ['λ (m)', nb(l, l < 1 ? 3 : 2), COUL.orange], [M.audible(f) ? 'audible' : 'inaudible', M.audible(f) ? 'oui' : 'non', M.audible(f) ? COUL.vert : COUL.rouge]]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Fréquence f" valeur={f} onChange={setF} min={100} max={5000} pas={100} unite={`${NB}Hz`} decimales={0} couleur="#ea580c" />
          <Choix nom="Milieu" valeur={mil} onChange={setMil} options={M.MILIEUX.map(m => [m.id, `${m.nom} · ${m.c} m/s`])} />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>En haut, la représentation temporelle : ce que voit un micro au cours du temps (période T). En bas, la représentation spatiale : une photographie de l’onde (longueur d’onde λ = v divisé par f).</div>
        </div></div>}
      {ong === 'son' && <div className="ond1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <EchelleDB marque={L} />
          <Audiogramme courbes={['normal', 'trauma']} label="Deux audiogrammes : en bleu une audition normale (pertes inférieures à 20 dB), en rouge une perte marquée vers 4 000 Hz." />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Niveau sonore L" valeur={L} onChange={setL} min={20} max={130} pas={5} unite={`${NB}dB`} decimales={0} couleur="#1d4ed8" />
          <div style={{ fontSize: 14, fontWeight: 700, color: L >= 120 ? COUL.rouge : L >= 80 ? COUL.orange : COUL.vert }}>{L >= 120 ? 'Seuil de douleur : danger immédiat' : L >= 80 ? 'Risque pour l’audition si l’exposition dure' : 'Sans risque pour l’audition'}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Audiogramme : le creux rouge vers 4 000 Hz est typique d’une exposition répétée à des sons trop forts.</div>
        </div></div>}
    </div>);
}

export function SimulationOnd1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('ond1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('celerite');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];

  const ETAPES1 = [
    { id: 'ola', titre: 'Une ola dans une tribune',
      texte: <>Dans un stade, les spectateurs d’une tribune lancent une <strong>ola</strong> : chacun se lève puis se rassoit, un peu après son voisin. La « vague » parcourt toute la tribune.</>,
      tache: { type: 'qcm', q: 'Que fait le spectateur colorié en orange pendant le passage de la ola ?', ordreFixe: true, bonne: 0,
        options: ['Il se lève puis se rassoit sur place', 'Il est emporté le long de la tribune', 'Il court jusqu’au bout de la tribune', 'Il ne bouge pas du tout, il reste assis'],
        expl: 'Chaque spectateur bouge sur place : c’est la perturbation qui se déplace, pas les personnes. Une onde mécanique est la propagation d’une perturbation dans un milieu matériel, sans transport de matière.',
        indice: 'Regardez le spectateur orange avant et après le passage.' } },
    { id: 'trans', titre: 'Transversale ou longitudinale ?',
      texte: <>Une onde est <strong>transversale</strong> si le milieu se déforme perpendiculairement à la direction de propagation, <strong>longitudinale</strong> s’il se déforme parallèlement à elle.</>,
      tache: { type: 'qcm', q: 'La ola est-elle une onde transversale ou longitudinale ?', ordreFixe: true, bonne: 1,
        options: ['Longitudinale : les spectateurs bougent le long de la tribune', 'Transversale : ils se lèvent, la ola avance horizontalement', 'Ni l’une ni l’autre : ce n’est pas une onde', 'Les deux à la fois'],
        expl: 'Déformation verticale (se lever), propagation horizontale : la ola est une onde transversale.',
        indice: 'Comparez la direction du mouvement des spectateurs et celle de la propagation.' } },
    { id: 'long', titre: 'Le son',
      texte: <>Un haut-parleur fait vibrer l’air : les couches d’air se rapprochent puis s’écartent (ci-contre, vue de très près). Ces zones de <strong>surpression</strong> et de dépression se propagent ; l’écart de pression par rapport à l’air au repos s’appelle la <strong>pression acoustique</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle est la nature de l’onde sonore ?', ordreFixe: true, bonne: 3,
        options: ['Transversale : l’air monte et descend', 'Un transport d’air du haut-parleur à l’oreille', 'Une onde qui n’existe que dans les solides', 'Longitudinale : l’air vibre dans l’axe'],
        expl: 'Les couches d’air vibrent d’avant en arrière, parallèlement à la propagation : le son est une onde longitudinale. L’air ne voyage pas jusqu’à l’oreille.',
        indice: 'Suivez la couche orange : dans quelle direction bouge-t-elle ?' } },
    { id: 'cel', titre: 'La célérité',
      retenirTitre: 'Onde mécanique', retenir: <><CarteOnde /><ul style={ULS}><li>Propagation d’une perturbation, sans transport de matière.</li><li>Transversale ou longitudinale selon la direction de la déformation.</li></ul></>,
      texte: <>La perturbation atteint le repère A (x = 12{NB}m) puis le repère B (x = 48{NB}m) avec un <strong>retard</strong> τ = 3,0{NB}s. La vitesse de propagation s’appelle la <strong>célérité</strong> : v = AB divisé par τ.</>,
      tache: { type: 'num', q: 'Quelle est la célérité de la ola (en m/s) ?', unite: 'm/s', vrai: 12, tol: 0.02, cs: 2, carnet: 'célérité de la ola',
        calcul: () => ['AB = 48 − 12 = 36 m', 'v = frac(36|3,0) = 12 m/s'],
        pieges: [[16, 'Utilisez la distance entre A et B, pas l’abscisse de B.', 0.02], [4, 'Utilisez la distance AB, pas l’abscisse de A.', 0.02], [108, 'On divise la distance par le retard.', 0.02]],
        expl: 'v = 12 m/s (environ 20 spectateurs par seconde).', indice: 'v = AB divisé par τ, avec AB = 48 − 12.' } },
    { id: 'feu', titre: 'Voir puis entendre',
      texte: <>Lors d’un feu d’artifice, on voit l’explosion presque instantanément (la lumière va très vite), puis on l’entend avec un retard de 2,0{NB}s. Célérité du son dans l’air : 343{NB}m/s.</>,
      tache: { type: 'num', q: 'À quelle distance a eu lieu l’explosion (en m) ?', unite: 'm', vrai: 686, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: 'distance de l’explosion',
        calcul: () => ['d = v × τ = 343 × 2,0', 'd ≈ 6,9 × 10² m'],
        pieges: [[171.5, 'On multiplie la célérité par le retard.', 0.02], [343, 'Le retard vaut 2,0 s, pas 1 s.', 0.02]],
        expl: 'd ≈ 686 m, soit à peu près 0,7 km.', indice: 'd = v × τ.' } },
    { id: 'vide', titre: 'Et dans le vide ?',
      texte: <>Dans un film, un vaisseau spatial explose dans le vide de l’espace avec un grand fracas.</>,
      tache: { type: 'qcm', q: 'Un astronaute proche pourrait-il entendre l’explosion ?', ordreFixe: true, bonne: 2,
        options: ['Oui, et plus fort que sur Terre', 'Oui, mais avec un petit retard', 'Non : il faut un milieu matériel', 'Non, car le son va trop vite dans le vide'],
        expl: 'Le son est une onde mécanique : il faut un milieu matériel (gaz, liquide ou solide) dont les particules transmettent la perturbation. Dans le vide, il ne se propage pas.',
        indice: 'Qu’est-ce qui vibre quand le son se propage ?' } },
    { id: 'milieux', titre: 'Selon le milieu',
      texte: <>On tape sur un long rail d’acier ; une personne à l’autre bout, l’oreille contre le rail, entend deux bruits : l’un arrivé par l’acier, l’autre par l’air.</>,
      tache: { type: 'qcm', q: 'Quel bruit arrive en premier ?', ordreFixe: true, bonne: 1,
        options: ['Celui transmis par l’air', 'Celui transmis par l’acier', 'Les deux en même temps', 'Aucun : le son ne passe pas dans un solide'],
        expl: 'Le son va beaucoup plus vite dans un solide (environ 6 000 m/s dans l’acier) que dans un gaz (environ 340 m/s dans l’air) ; dans l’eau, environ 1 500 m/s.',
        indice: 'Dans quel milieu les particules sont-elles le plus serrées et liées ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Célérité', retenir: <><CarteCelerite /><ul style={ULS}><li>v = d divisé par τ ; τ = retard.</li><li>Son : environ 340 m/s (air), 1 500 m/s (eau), 6 000 m/s (acier).</li></ul></>,
      texte: <>Vous savez définir une onde mécanique, la dire transversale ou longitudinale, relier retard, distance et célérité, et comparer la célérité du son selon le milieu. Parcours suivant : « 2. Ondes sinusoïdales et son ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'f', titre: 'Fréquence d’un son pur',
      texte: <>Un micro enregistre un son pur (ci-contre) : 10 divisions de 1,0{NB}ms chacune. La <strong>période</strong> T est la durée d’un motif ; la <strong>fréquence</strong> f = 1 divisé par T, en hertz (Hz).</>,
      tache: { type: 'num', q: 'Quelle est la fréquence de ce son (en Hz) ?', unite: 'Hz', vrai: 500, tol: 0.03, cs: 2, affiche: v => String(Math.round(v)), carnet: 'fréquence f',
        calcul: () => ['5 motifs sur 10 ms : T = 2,0 ms = 2,0 × 10⁻³ s', 'f = frac(1|2,0 × 10⁻³) = 500 Hz'],
        pieges: [[0.5, 'T doit être en secondes : 2,0 ms = 2,0 × 10⁻³ s.', 0.03], [0.002, 'C’est la période : la fréquence est son inverse.', 0.03], [250, 'Comptez les motifs : 5 sur 10 ms.', 0.03]],
        expl: 'f = 500 Hz.', indice: 'Comptez le nombre de périodes sur les 10 ms, puis f = 1 divisé par T.' } },
    { id: 'lam', titre: 'La longueur d’onde',
      texte: <>Ce son (f = 500{NB}Hz) se propage dans l’air à 343{NB}m/s. La <strong>longueur d’onde</strong> λ est la distance parcourue par l’onde pendant une période : λ = v × T = v divisé par f.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde (en m) ?', unite: 'm', vrai: 0.686, tol: 0.02, cs: 2, carnet: 'λ du son à 500 Hz',
        calcul: () => ['λ = frac(v|f) = frac(343|500)', 'λ ≈ 0,69 m'],
        pieges: [[171500, 'On divise la célérité par la fréquence.', 0.02], [1.458, 'Fraction renversée : λ = v divisé par f.', 0.02], [686, 'Vérifiez l’unité : le résultat est en mètres, pas en millimètres.', 0.02]],
        expl: 'λ ≈ 0,69 m.', indice: 'λ = v divisé par f.' } },
    { id: 'double', titre: 'Deux périodicités',
      texte: <>En haut : l’enregistrement du micro en fonction du temps. En bas : une « photographie » de l’onde dans l’air à un instant donné.</>,
      tache: { type: 'qcm', q: 'Que lit-on sur la photographie de l’onde (en bas) ?', ordreFixe: true, bonne: 2,
        options: ['La période T, en secondes', 'La fréquence f, en hertz', 'La longueur d’onde λ, en m', 'L’amplitude seulement, en pascals'],
        expl: 'La photographie montre la répétition dans l’espace : la longueur d’onde. L’enregistrement au cours du temps montre la période. Une onde sinusoïdale est périodique dans le temps et dans l’espace.',
        indice: 'Quel est l’axe horizontal de la photographie ?' } },
    { id: 'sonar', titre: 'Mesurer par temps de vol',
      texte: <>Le sonar d’un bateau envoie une salve d’ultrasons vers le fond ; l’écho revient au bout de τ = 0,40{NB}s. Célérité du son dans l’eau : 1 480{NB}m/s. Attention : l’onde fait l’aller <strong>et</strong> le retour.</>,
      tache: { type: 'num', q: 'Quelle est la profondeur (en m) ?', unite: 'm', vrai: 296, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: 'profondeur',
        calcul: () => ['Distance totale parcourue : v × τ = 1 480 × 0,40 = 592 m (aller et retour)', 'd = frac(592|2) = 296 m'],
        pieges: [[592, 'L’onde fait l’aller et le retour : divisez par 2.', 0.02], [137, 'Utilisez la célérité dans l’eau, pas dans l’air.', 0.02], [68.6, 'Utilisez la célérité dans l’eau (1 480 m/s).', 0.02]],
        expl: 'd ≈ 296 m.', indice: 'd = v × τ divisé par 2 (aller et retour).' } },
    { id: 'audible', titre: 'Des sons qu’on n’entend pas',
      retenirTitre: 'Double périodicité', retenir: <><CarteLambda /><ul style={ULS}><li>T dans le temps, λ dans l’espace ; f = 1 divisé par T.</li><li>λ = v × T = v divisé par f.</li></ul></>,
      texte: <>Les salves du sonar ont une fréquence de 40{NB}kHz. L’oreille humaine perçoit les sons de 20{NB}Hz à 20{NB}kHz environ.</>,
      tache: { type: 'qcm', q: 'Les marins entendent-ils les salves du sonar ?', ordreFixe: true, bonne: 0,
        options: ['Non : ce sont des ultrasons, trop aigus', 'Oui : tout son qui se propage est audible', 'Non : ce sont des infrasons, trop graves', 'Oui, mais seulement sous l’eau'],
        expl: '40 kHz dépasse 20 kHz : ce sont des ultrasons, inaudibles pour l’humain (mais pas pour les dauphins ou les chauves-souris).',
        indice: 'Comparez 40 kHz à la limite haute du domaine audible.' } },
    { id: 'hauteur', titre: 'Grave ou aigu',
      texte: <>Deux notes jouées par une flûte : la première à 440{NB}Hz, la seconde à 880{NB}Hz, avec le même niveau sonore.</>,
      tache: { type: 'qcm', q: 'Comment la seconde note est-elle perçue ?', ordreFixe: true, bonne: 3,
        options: ['Plus forte', 'Plus grave', 'Identique à la première', 'Plus aiguë'],
        expl: 'La hauteur d’un son est liée à sa fréquence : plus elle est élevée, plus le son est aigu. Le « volume » perçu dépend, lui, du niveau sonore.',
        indice: 'Quelle grandeur fixe la hauteur d’un son ?' } },
    { id: 'db', titre: 'Le niveau sonore',
      texte: <>Le <strong>niveau sonore</strong> L, mesuré au sonomètre en décibels (dB), traduit le « volume » perçu. Au-delà d’environ 80{NB}dB, une exposition prolongée abîme l’audition ; vers 120{NB}dB, le son devient douloureux.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces situations présente un risque pour l’audition ?', ordreFixe: true, bonne: 2,
        options: ['Une conversation calme, à 60 dB', 'Une salle de classe silencieuse, à 35 dB', 'Un concert à 105 dB pendant deux heures', 'Une rue animée, à 70 dB, quelques minutes'],
        expl: '105 dB pendant deux heures dépasse largement le seuil de risque : il faut des bouchons, des pauses et s’éloigner des enceintes.',
        indice: 'Repérez les niveaux au-dessus de 80 dB sur l’échelle.' } },
    { id: 'audio', titre: 'Lire un audiogramme',
      texte: <>Un <strong>audiogramme</strong> indique, pour chaque fréquence, la perte d’audition en dB (plus le point est bas, plus la perte est grande). Ci-contre : une audition normale (bleu) et celle d’un musicien exposé à des sons forts (rouge).</>,
      tache: { type: 'qcm', q: 'Vers quelle fréquence la perte du musicien est-elle la plus forte ?', ordreFixe: true, bonne: 1,
        options: ['Vers 250 Hz, dans les graves', 'Vers 4 000 Hz, dans les aigus', 'Vers 125 Hz, la plus basse', 'Elle est la même partout'],
        expl: 'Le creux est vers 4 000 Hz (perte de 55 dB) : c’est la signature d’un traumatisme sonore. Les sons aigus de la parole deviennent difficiles à entendre.',
        indice: 'Cherchez le point rouge le plus bas.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Entendre un son', retenir: <><CarteSon /><ul style={ULS}><li>Fréquence : hauteur ; niveau sonore (dB) : volume perçu.</li><li>Audible de 20 Hz à 20 kHz ; risque au-delà de 80 dB.</li></ul></>,
      texte: <>Vous savez mesurer une fréquence, calculer une longueur d’onde, mesurer une distance par temps de vol et relier fréquence, niveau sonore et perception. En exploration, faites varier les ondes ; en défi, calculez célérités, retards, distances et longueurs d’onde.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(() => (t === 'celerite' ? { genre: 'celerite', ...M.tirageCelerite(), verifie: false, corr: false } : { genre: 'lambda', ...M.tirageLambda(), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'ola' || idE === 'trans') return b(<><Ola t={1.6} c={12} suivi={19} /><Ola t={2.1} c={12} suivi={19} label="La même tribune un peu plus tard : la ola a avancé ; le spectateur orange s’est rassis à sa place." /></>);
      if (idE === 'long') return b(<><Couches t={8.0} f={0.8} c={36} /><Couches t={8.4} f={0.8} c={36} compact label="La même tranche d’air un peu plus tard : les zones comprimées ont avancé ; la couche orange a seulement oscillé autour de sa position." /></>);
      if (idE === 'cel') return b(<Ola t={1.0} c={12} marques={[[12, 'A'], [48, 'B']]} label="Tribune avec deux repères : A à 12 m et B à 48 m." />);
      if (idE === 'feu') return b(<svg viewBox="0 0 480 170" style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', background: '#0f172a', borderRadius: 10 }} role="img" aria-label="Feu d’artifice au loin, de nuit, et un observateur : la lumière arrive presque tout de suite, le son 2,0 s plus tard."><circle cx="380" cy="50" r="6" fill="#fde047" />{Array.from({ length: 12 }, (_, i) => <line key={i} x1="380" y1="50" x2={380 + 30 * Math.cos(i / 12 * 2 * Math.PI)} y2={50 + 30 * Math.sin(i / 12 * 2 * Math.PI)} stroke={['#f472b6', '#60a5fa', '#fde047'][i % 3]} strokeWidth="2.5" />)}<rect x="0" y="140" width="480" height="30" fill="#1e293b" /><circle cx="60" cy="112" r="9" fill="#fde68a" /><rect x="53" y="121" width="14" height="20" rx="4" fill="#60a5fa" /><text x="220" y="100" fill="#e2e8f0" fontSize="14" textAnchor="middle">lumière : presque instantanée</text><text x="220" y="126" fill="#fdba74" fontSize="14" textAnchor="middle">son : 2,0 s plus tard</text></svg>);
      if (idE === 'vide' || idE === 'bilan1') return null;
      return b(<svg viewBox="0 0 480 150" style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img" aria-label="Long rail d’acier : un marteau frappe à gauche, une oreille écoute à droite, contre le rail."><rect x="20" y="90" width="440" height="14" fill="#94a3b8" stroke="#475569" /><rect x="20" y="104" width="440" height="6" fill="#64748b" /><rect x="26" y="40" width="10" height="44" fill="#a16207" transform="rotate(-20 31 84)" /><rect x="14" y="30" width="34" height="18" rx="3" fill="#334155" transform="rotate(-20 31 84)" /><ellipse cx="452" cy="80" rx="10" ry="14" fill="#fde68a" stroke="#334155" /><text x="240" y="134" fontSize="14" textAnchor="middle" fill="#475569">rail d’acier</text><text x="240" y="70" fontSize="14" textAnchor="middle" fill="#475569">air</text></svg>);
    }
    if (idE === 'f') return b(<Oscillo f={500} tMax={0.01} />);
    if (idE === 'lam') return b(<Instantane c={343} f={500} xMax={3} t={10} lam={false} label="Photographie de l’onde sonore dans l’air à un instant donné, sur 3 m." />);
    if (idE === 'double') return b(<><Oscillo f={500} tMax={0.01} /><Instantane c={343} f={500} xMax={3} t={10} lam={false} label="Photographie de l’onde sonore dans l’air à un instant donné, sur 3 m." /></>);
    if (idE === 'sonar' || idE === 'audible') return b(<Sonar />);
    if (idE === 'hauteur') return b(<><Oscillo f={440} tMax={0.01} label="Note à 440 Hz enregistrée sur 10 ms." /><Oscillo f={880} tMax={0.01} label="Note à 880 Hz enregistrée sur 10 ms : deux fois plus de motifs." /></>);
    if (idE === 'db') return b(<EchelleDB />);
    return b(<Audiogramme courbes={['normal', 'trauma']} label="Deux audiogrammes : en bleu, pertes inférieures à 20 dB à toutes les fréquences ; en rouge, une perte qui se creuse dans les aigus." />);
  }

  // ---------- défis ----------
  const verifier = () => {
    const dq = defi.genre === 'celerite' ? M.diagCelerite(defi, lireNombre(defi.rep)) : M.diagLambda(defi, lireNombre(defi.rep));
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'celerite' ? noterA : noterB)(dq.ok);
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const md = defi ? M.milieu(defi.mil) : null;
  const enonceCel = defi && defi.genre === 'celerite' && (defi.type === 'celerite'
    ? <>Un son parcourt <strong>{milliers(defi.D)}{NB}m</strong> dans un matériau inconnu avec un retard de <strong>{nb(defi.tau, 3)}{NB}s</strong>. Calculez sa célérité, puis identifiez le matériau dans la table.
      <div style={{ ...styleBoite, padding: '6px 10px', marginTop: 6, maxWidth: 300 }}>{M.MILIEUX.map(m => <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>{m.id === 'air' ? 'air (20 °C)' : m.id === 'eau' ? 'eau' : 'acier'}</span><strong>{milliers(m.c)}{NB}m/s</strong></div>)}</div></>
    : defi.type === 'retard'
      ? <>Avec quel retard un son parcourt-il <strong>{milliers(defi.D)}{NB}m</strong> dans l’{md.id === 'air' ? 'air' : md.id === 'eau' ? 'eau' : 'acier'} (célérité <strong>{milliers(md.c)}{NB}m/s</strong>) ?</>
      : <>Un son se propage dans l’{md.id === 'air' ? 'air' : md.id === 'eau' ? 'eau' : 'acier'} (célérité <strong>{milliers(md.c)}{NB}m/s</strong>) avec un retard de <strong>{nb(defi.tau, 3)}{NB}s</strong>. Quelle distance a-t-il parcourue ?</>);
  const unite = defi && (defi.genre === 'lambda' ? 'm' : defi.type === 'celerite' ? 'm/s' : defi.type === 'retard' ? 's' : 'm');
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['celerite', 'Célérité, retard, distance'], ['lambda', 'Longueur d’onde']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />{defi.genre === 'celerite' ? 'Défi : célérité, retard, distance' : 'Défi : longueur d’onde'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>{defi.genre === 'celerite' ? enonceCel : <>Un son de fréquence <strong>{milliers(defi.f)}{NB}Hz</strong> se propage dans l’{md.id === 'air' ? 'air' : md.id === 'eau' ? 'eau' : 'acier'} (célérité <strong>{milliers(md.c)}{NB}m/s</strong>). Quelle est sa longueur d’onde ?</>}</div>
    {defi.genre === 'celerite' && defi.type === 'celerite' && <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, marginBottom: 6 }}>Matériau : <select value={defi.repMil || ''} onChange={ev => maj({ repMil: ev.target.value })} style={{ ...sel, minHeight: 42 }}><option value="">choisir…</option><option value="air">air</option><option value="eau">eau</option><option value="acier">acier</option></select></label>}
    <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>{defi.genre === 'celerite' && defi.type === 'celerite' ? 'Célérité :' : 'Réponse :'} <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label={`Réponse en ${unite}`} style={{ ...sel, width: 120 }} /> {unite}</label>
    <IndiceDefi>{defi.genre === 'celerite' ? 'v = d divisé par τ : isolez la grandeur demandée.' : 'λ = v divisé par f.'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'lambda' ? <>λ = {milliers(md.c)} divisé par {milliers(defi.f)} = <strong>{nb(M.attenduLambda(defi), M.attenduLambda(defi) < 0.1 ? 4 : 3)}{NB}m</strong>.</>
        : defi.type === 'celerite' ? <>v = {milliers(defi.D)} divisé par {nb(defi.tau, 3)} ≈ <strong>{milliers(md.c)}{NB}m/s</strong> : c’est la valeur de la table pour <strong>{md.id === 'air' ? 'l’air' : md.id === 'eau' ? 'l’eau' : 'l’acier'}</strong>.</>
          : defi.type === 'retard' ? <>τ = {milliers(defi.D)} divisé par {milliers(md.c)} = <strong>{nb(defi.D / md.c, 3)}{NB}s</strong>.</> : <>d = {milliers(md.c)} × {nb(defi.tau, 3)} ≈ <strong>{milliers(defi.D)}{NB}m</strong>.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'lambda' ? <Oscillo f={defi.f} tMax={defi.f >= 2000 ? 10 / defi.f : 0.01} label={`Son de fréquence ${defi.f} Hz enregistré par un micro.`} /> : <Couches t={1.2} f={0.8} c={36} compact label="Son se propageant dans un milieu matériel." />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Célérités</strong> du son à 20 °C (ordres de grandeur) : air 343{NB}m/s, eau 1 480{NB}m/s, acier environ 5 900{NB}m/s ; elles dépendent de la température et du matériau.</li>
      <li><strong>Ola</strong> : modèle à une dimension, célérité constante ; dessin non à l’échelle. <strong>Son vu de près</strong> : tranche d’air de 1 m à l’échelle, célérité 340 m/s (air vers 15 °C), animation ralentie ; l’amplitude de vibration des couches est très exagérée (dans la réalité, bien moins d’un millimètre).</li>
      <li><strong>Lumière</strong> considérée comme instantanée devant le son (300 000 km/s).</li>
      <li><strong>Niveaux sonores</strong> : repères usuels ; le seuil de risque (environ 80 dB sur 8 h) dépend aussi de la durée d’exposition. Audiogrammes inventés mais typiques.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Pour un même son, comment change λ quand on passe de l’air à l’eau ?</li>
        <li>Quelle fréquence donne une longueur d’onde de 1 m dans l’air ?</li>
        <li>Avec la ola à 20 m/s, combien de temps pour parcourir les 60 m ?</li>
        <li>Son vu de près : à 680 Hz, combien de zones comprimées tiennent dans la tranche de 1 m ? Et à 1 360 Hz ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Onde mécanique : perturbation qui se propage sans transport de matière ; transversale ou longitudinale.</li>
        <li>v = d divisé par τ ; temps de vol (écho) : d = v × τ divisé par 2.</li>
        <li>λ = v × T = v divisé par f ; audible de 20 Hz à 20 kHz ; risque au-delà de 80 dB.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .ond1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ond1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .ond1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .ond1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .ond1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Ondes mécaniques et son : célérité, longueur d’onde, niveau sonore</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Reconnaître une <strong>onde mécanique</strong>, calculer une <strong>célérité</strong> et une <strong>longueur d’onde</strong>, mesurer une distance par <strong>temps de vol</strong>, relier <strong>fréquence</strong> et <strong>niveau sonore</strong> à ce que l’on entend.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Ondes progressives'], [2, '2. Ondes sinusoïdales et son']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`ond1-l1${(enGuide && sceneGuide()) || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'celerite' ? suiviA : suiviB} /></div>}</div> : null}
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
