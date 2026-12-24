import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1EmModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneSpectre, SceneCourse, SceneOeil, SceneSource, SceneFaisceau, CarteCelerite, CarteDomaines, CarteVisible, CarteSources, CarteLaser, CarteRisques } from "./Sti1EmScenes";

// ====================================================
// SIM 493 — « Ondes électromagnétiques : domaines, sources de lumière et laser » (1re STI2D, chapitre « Ondes électromagnétiques »).
//  Capacités et modèle : en-tête de sti1EmModele.js. Fil : l'échelle des ondes, l'œil, les lampes, puis un télémètre laser.
//  Notations (ordre d'apparition) : c (célérité dans le vide, m/s), λ (longueur d'onde, m ou nm), f (fréquence, Hz), T (température, K, corps chauffé).
// ====================================================
const { NB, nbf, SOURCES } = M;
const SIM_ID = 493, CLE = 'sti1-em-p1';
declarerDefis(SIM_ID, [['calc', 'Longueur d’onde et fréquence'], ['domaine', 'Quel domaine ?'], ['source', 'Reconnaître une source'], ['laser', 'La tache du laser']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_L = <Formule><mi>λ</mi><mo>=</mo><mfrac><mi>c</mi><mi>f</mi></mfrac></Formule>;
const F_F = <Formule><mi>f</mi><mo>=</mo><mfrac><mi>c</mi><mi>λ</mi></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-em) { max-height: 46vh; } [data-scene-haut] .sp-em svg { max-height: 40vh; } }';
const DOM_NOMS = Object.fromEntries(M.DOMAINES.map(d => [d.id, d.nom]));
const SRC_NOMS = { soleil: 'le Soleil', filament: 'lampe à filament', ledBlanche: 'DEL blanche', ledRouge: 'DEL rouge', laser: 'laser', spectrale: 'lampe spectrale', uv: 'lampe UV' };

export function SimulationOndesEmSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviD, noterD] = useCompteurDefi(), [suiviS, noterS] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [lG, setLG] = useState(10), [visites, setVisites] = useState(['radio']), [nm, setNm] = useState(600), [temp, setTemp] = useState(2700), [lampeG, setLampeG] = useState('filament');
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const tc = useHorloge(enGuide, `course${guide.etape}`, 4);
  const bouger = l => { setLG(l); const d = M.domaineDe(l); if (d) setVisites(v => (v.includes(d.id) ? v : [...v, d.id])); };
  const ETAPES = [
    { id: 'decouvrir', titre: 'Une seule grande famille',
      texte: <>Radio, lumière, rayons X : ce sont toutes des <strong>ondes électromagnétiques</strong>. Déplacez le curseur sur l’échelle et visitez au moins trois domaines.</>,
      tache: { type: 'action', ok: visites.length >= 3, consigne: visites.length >= 3 ? 'La longueur d’onde λ et la fréquence f changent d’un domaine à l’autre.' : `Domaines visités : ${visites.length} sur 3 au moins.` } },
    { id: 'course', titre: 'Qui va le plus vite ?',
      texte: <>Dans le vide, on envoie en même temps une onde radio, de la lumière et des rayons X.</>,
      tache: { type: 'qcm', q: 'Que remarque-t-on ?', ordreFixe: true, bonne: 1,
        options: ['Les rayons X arrivent les premiers', 'Elles arrivent toutes en même temps', 'La radio arrive la première'],
        expl: 'Toutes les ondes électromagnétiques vont à la même vitesse dans le vide : c = 3,00 × 10⁸ m/s.', indice: 'Regardez les trois points qui avancent.' } },
    { id: 'radio', titre: 'La radio FM',
      retenirTitre: 'Une seule vitesse', retenir: <CarteCelerite/>,
      texte: <>Une radio émet à <strong>f = 100{NB}MHz</strong>. La longueur d’onde se calcule avec :{F_L}avec c = 3,00{NB}×{NB}10⁸{NB}m/s.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ de cette émission', unite: 'm', vrai: 3, tol: 0.03, affiche: v => nbf(v), aide: '1 MHz = 1 000 000 Hz.',
        calcul: () => ['λ = frac(c|f)', 'λ = frac(3,00 × 10⁸ m/s|100 × 10⁶ Hz) = 3,0 m'], pieges: [[3e6, 'La fréquence doit être en hertz : 100 MHz = 100 × 10⁶ Hz.'], [0.33, 'La célérité va en haut de la fraction.']],
        expl: 'Trois mètres : la taille d’un grand meuble.', indice: '100 MHz = 1,00 × 10⁸ Hz.' } },
    { id: 'ordre', titre: 'Ranger les domaines',
      texte: <>L’échelle range les ondes de la plus petite à la plus grande fréquence. Les noms sont effacés.</>,
      tache: { type: 'qcm', q: 'Dans quel ordre, de la plus petite à la plus grande fréquence ?', ordreFixe: true, bonne: 2,
        options: ['visible, radio, infrarouge, ultraviolet, gamma, X', 'gamma, X, ultraviolet, visible, infrarouge, radio', 'radio, infrarouge, visible, ultraviolet, X, gamma'],
        expl: 'Quand la fréquence augmente, la longueur d’onde diminue : les ondes radio ont les plus grandes longueurs d’onde, les rayons gamma les plus petites.', indice: 'La radio a de grandes longueurs d’onde.' } },
    { id: 'visible', titre: 'Ce que l’œil voit',
      retenirTitre: 'Les six domaines', retenir: <CarteDomaines/>,
      texte: <>L’œil ne voit qu’une petite partie de l’échelle. Déplacez la longueur d’onde de la source et observez quand l’œil voit.</>,
      tache: { type: 'qcm', q: 'Quelles longueurs d’onde l’œil perçoit-il ?', ordreFixe: true, bonne: 1,
        options: ['de 40 nm à 80 nm', 'de 400 nm à 800 nm', 'de 4000 nm à 8000 nm'],
        expl: 'La lumière visible va d’environ 400 nm (violet) à 800 nm (rouge). En dessous, les ultraviolets ; au-dessus, les infrarouges.', indice: '1 nm = 10⁻⁹ m. Cherchez les deux limites de l’arc-en-ciel.' } },
    { id: 'vert', titre: 'La fréquence d’une couleur',
      retenirTitre: 'Le domaine visible', retenir: <CarteVisible/>,
      texte: <>Une lumière verte a une longueur d’onde <strong>λ = 530{NB}nm</strong> et se propage à c = 3,00{NB}×{NB}10⁸{NB}m/s.{F_F}</>,
      tache: { type: 'num', q: 'Fréquence f de cette lumière', unite: '× 10¹⁴ Hz', vrai: 5.66, tol: 0.02, cs: 3, affiche: v => nbf(v), aide: '530 nm = 530 × 10⁻⁹ m.',
        calcul: () => ['f = frac(c|λ)', 'f = frac(3,00 × 10⁸ m/s|530 × 10⁻⁹ m) = 5,66 × 10¹⁴ Hz'], pieges: [[1.59, 'Il faut diviser c par λ, pas multiplier.'], [0.000566, 'Convertissez 530 nm en mètres : 1 nm = 10⁻⁹ m.']],
        expl: 'Des centaines de milliers de milliards d’oscillations par seconde.', indice: 'Divisez la célérité par la longueur d’onde en mètres.' } },
    { id: 'corps', titre: 'Les corps chauffés',
      texte: <>Un métal ou le filament d’une lampe qu’on chauffe émet de la lumière. Changez sa température <strong>T</strong>, en kelvins, et observez la courbe.
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{[1800, 2700, 4000, 5800].map(v => <button key={v} type="button" onClick={() => setTemp(v)} aria-pressed={temp === v} style={stylePetitBouton(temp === v, ORANGE)}>{v}{NB}K</button>)}</div></>,
      tache: { type: 'qcm', q: 'Quand la température augmente, le sommet de la courbe :', ordreFixe: true, bonne: 0,
        options: ['va vers les petites longueurs d’onde, vers le bleu', 'va vers les grandes longueurs d’onde, vers le rouge', 'reste exactement à la même longueur d’onde'],
        expl: 'Plus un corps est chaud, plus il émet du rayonnement de courte longueur d’onde. Il passe du rouge sombre au blanc bleuté.', indice: 'Comparez 1800 K et 5800 K.' } },
    { id: 'raies', titre: 'Reconnaître une lampe',
      texte: <>Voici le spectre d’une autre lampe : des pics étroits, séparés par des zones sans rayonnement.</>,
      tache: { type: 'qcm', q: 'Quelle source peut donner ce spectre ?', ordreFixe: true, bonne: 2,
        options: ['une lampe à filament', 'un laser', 'une lampe spectrale'],
        expl: 'Une lampe spectrale contient un gaz qui émet des raies isolées. Un laser n’en émet qu’une seule, un corps chauffé donne un spectre continu.', indice: 'Il y a plusieurs pics étroits.' } },
    { id: 'del', titre: 'Éclairer sans gaspiller',
      texte: <>On compare deux lampes qui éclairent une pièce. Touchez les deux boutons.
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{[['filament', 'Lampe à filament'], ['ledBlanche', 'DEL blanche']].map(([k, n]) => <button key={k} type="button" onClick={() => setLampeG(k)} aria-pressed={lampeG === k} style={stylePetitBouton(lampeG === k, ORANGE)}>{n}</button>)}</div></>,
      tache: { type: 'qcm', q: 'Pourquoi la DEL consomme-t-elle moins pour éclairer autant ?', ordreFixe: true, bonne: 1,
        options: ['Elle chauffe davantage le filament', 'Elle émet très peu d’infrarouge invisible', 'Elle émet surtout des ultraviolets'],
        expl: 'La lampe à filament rayonne surtout en infrarouge, qui n’éclaire pas. La DEL blanche émet presque tout dans le visible.', indice: 'Regardez la partie IR de chaque courbe.' } },
    { id: 'fiche', titre: 'La fiche d’un laser',
      retenirTitre: 'Les sources de lumière', retenir: <CarteSources/>,
      texte: <>Fiche d’un télémètre : <strong>λ = 635{NB}nm</strong>, puissance <strong>1{NB}mW</strong>, divergence <strong>1,0{NB}mrad</strong>. La divergence est l’angle d’ouverture du faisceau.</>,
      tache: { type: 'qcm', q: 'Quelle donnée dit que le faisceau reste étroit ?', ordreFixe: true, bonne: 2,
        options: ['La longueur d’onde de 635 nm', 'La puissance de 1 mW', 'La divergence de 1,0 mrad'],
        expl: 'La divergence mesure l’écartement du faisceau : très petite, le faisceau reste concentré. C’est la directivité du laser.', indice: 'On parle d’un angle.' } },
    { id: 'tache', titre: 'La tache à 50 mètres',
      texte: <>Le faisceau part presque comme un point. Sa tache a pour diamètre environ la <strong>distance multipliée par la divergence en radians</strong>. Ici 1,0{NB}mrad vaut 0,001{NB}rad.</>,
      tache: { type: 'num', q: 'Diamètre de la tache à 50 m', unite: 'cm', vrai: 5, tol: 0.03, affiche: v => nbf(v), aide: 'Multipliez 50 m par 0,001, puis convertissez en centimètres.',
        calcul: () => ['D = 50 m × 0,001 rad = 0,05 m', 'D = 5,0 cm'], pieges: [[0.05, 'La réponse est demandée en centimètres.'], [50, 'Utilisez la divergence en radians : 1 mrad = 0,001 rad.']],
        expl: 'Au bout de 50 m, la tache n’a que la largeur d’une balle de golf.', indice: 'Distance × angle en radians.' } },
    { id: 'risques', titre: 'Se protéger',
      retenirTitre: 'Le laser', retenir: <CarteLaser/>,
      texte: <>Ces sources ne sont pas toutes sans danger. Un agent de sécurité prépare les consignes du laboratoire.</>,
      tache: { type: 'qcm', q: 'Quelle consigne est juste ?', ordreFixe: true, bonne: 0,
        options: ['Ne jamais diriger un laser vers des yeux', 'Regarder une lampe UV pour vérifier qu’elle marche', 'Toucher une radiographie protège des rayons X'],
        expl: 'Un laser concentre sa puissance sur une petite surface de la rétine. Les UV abîment la peau et les yeux, les rayons X se limitent par la dose et le blindage.', indice: 'Pensez à la tache étroite du faisceau.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Les risques', retenir: <CarteRisques/>,
      texte: <><ul style={ULS}><li>toutes les ondes électromagnétiques vont à c dans le vide{NB};</li><li>λ = c divisée par f : radio en grandes longueurs d’onde, gamma en petites{NB};</li><li>l’œil voit de 400 à 800 nm{NB};</li><li>chaque source a son spectre, le laser est très directif.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : promenez le curseur, comparez les lampes, puis visez loin avec le laser.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-em"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'decouvrir') return boite(<SceneSpectre l={lG} onL={bouger} t={t} visites={visites} etroit={etroit}/>);
    if (idE === 'course') return boite(<SceneCourse u={Math.min(1, tc / 3.2)} etroit={etroit}/>);
    if (idE === 'radio') return boite(<SceneSpectre l={3} valeurs={reussi} t={t} etroit={etroit}/>);
    if (idE === 'ordre') return boite(<SceneSpectre noms={reussi} etroit={etroit}/>);
    if (idE === 'visible' || idE === 'vert') return boite(<SceneOeil nm={idE === 'vert' ? 530 : nm} onNm={idE === 'vert' ? undefined : setNm} etroit={etroit}/>);
    if (idE === 'corps') return boite(<SceneSource k="corps" T={temp} etroit={etroit}/>);
    if (idE === 'raies') return boite(<SceneSource k="spectrale" nom={reussi} etroit={etroit}/>);
    if (idE === 'del') return boite(<SceneSource k={lampeG} etroit={etroit}/>);
    if (idE === 'fiche') return boite(<SceneFaisceau d={50} t={t} etroit={etroit}/>);
    if (idE === 'tache') return boite(<SceneFaisceau d={50} t={t} lampe={false} tacheTexte={reussi ? '5 cm' : 'tache ?'} etroit={etroit}/>);
    if (idE === 'risques') return boite(<SceneFaisceau d={10} t={t} lampe={false} etroit={etroit}/>);
    return <SceneSpectre l={5e-7} t={t} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('spectre'), [l, setL] = useState(5.3e-7), [src, setSrc] = useState('soleil'), [tC, setTC] = useState(3000), [dist, setDist] = useState(50), [div, setDiv] = useState(1);
  const tx = useHorloge(enExplore, `ex${vue}`, 1.2);
  const dom = M.domaineDe(l);
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const spSrc = src === 'corps' ? (n => M.planck(n, tC) / M.planck(Math.min(M.NM_MAX, Math.max(M.NM_MIN, M.picCorps(tC))), tC)) : SOURCES[src].spectre;
  const pa = M.parts(spSrc), pct = x => `${Math.round(x * 100)}${NB}%`;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['spectre', 'L’échelle'], ['sources', 'Les sources'], ['laser', 'Le laser']]} onChange={setVue}/></div>
      {vue === 'spectre' && <div className="em-ex">
        <div className="em-col"><div><SceneSpectre l={l} onL={setL} t={tx} etroit={etroit}/></div></div>
        <div className="em-col">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['radio', 3], ['ir', 9.4e-7], ['visible', 5.3e-7], ['uv', 2.5e-7], ['x', 1e-10], ['gamma', 1e-12]].map(([k, v]) => <button key={k} type="button" onClick={() => setL(v)} aria-pressed={dom && dom.id === k} style={stylePetitBouton(!!dom && dom.id === k, BLEU)}>{DOM_NOMS[k]}</button>)}</div>
          {grille([puce('longueur d’onde λ', M.longueurTexte(l, 2), ORANGE), puce('fréquence f', M.freqTexte(M.frequence(l), 2)), puce('célérité c', '3,0 × 10⁸ m/s')])}
          {dom && <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.6 }}><strong>Usages</strong> : {dom.usage}.<br/><strong>Risques</strong> : {dom.risque}.</div>}
        </div>
      </div>}
      {vue === 'sources' && <div className="em-ex">
        <div className="em-col"><div><SceneSource k={src} T={tC} etroit={etroit}/></div></div>
        <div className="em-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Source<select value={src} onChange={ev => setSrc(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{[...Object.entries(SRC_NOMS), ['corps', 'corps chauffé (température réglable)']].map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          {src === 'corps' && <label style={{ ...lbl, fontWeight: 700 }}>Température T : {tC}{NB}K<input type="range" min={1500} max={6500} step={100} value={tC} onChange={ev => setTC(Number(ev.target.value))} style={{ display: 'block', width: '100%', minHeight: 40 }}/></label>}
          {grille([puce('ultraviolet', pct(pa.uv)), puce('visible', pct(pa.visible), VERT), puce('infrarouge', pct(pa.ir))])}
          <div style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Parts de la courbe entre 200 et 1600 nm. {src === 'corps' ? 'Plus la température monte, plus le sommet va vers le bleu.' : SOURCES[src].info}</div>
        </div>
      </div>}
      {vue === 'laser' && <div className="em-ex">
        <div className="em-col"><div><SceneFaisceau d={dist} th={div} t={tx} tacheTexte={`${nbf(Number((M.tache(dist, div) * 100).toPrecision(3)))} cm`} etroit={etroit}/></div></div>
        <div className="em-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Distance : {dist}{NB}m<input type="range" min={5} max={200} step={5} value={dist} onChange={ev => setDist(Number(ev.target.value))} style={{ display: 'block', width: '100%', minHeight: 40 }}/></label>
          <div style={lbl}>Divergence du laser</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[0.5, 1, 2].map(v => <button key={v} type="button" onClick={() => setDiv(v)} aria-pressed={div === v} style={stylePetitBouton(div === v, BLEU)}>{nbf(v)}{NB}mrad</button>)}</div>
          {grille([puce('distance', `${dist}${NB}m`), puce('divergence', `${nbf(div)}${NB}mrad`), puce('diamètre de la tache', `${nbf(Number((M.tache(dist, div) * 100).toPrecision(3)))}${NB}cm`, ORANGE)])}
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('calc');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const juger = (ok, msg) => { setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ calc: noterC, domaine: noterD, source: noterS, laser: noterL })[d.genre](ok); };
  const verifier = () => {
    const x = lireNombre(defi.n);
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    const ok = Math.abs(x - d.vrai) <= 0.03 * d.vrai;
    juger(ok, ok ? 'Juste.' : d.genre === 'laser' ? 'Multipliez la distance par la divergence en radians, puis convertissez en centimètres.' : d.q === 'l' ? 'Divisez la célérité par la fréquence, en hertz, puis convertissez.' : 'Divisez la célérité par la longueur d’onde en mètres.');
  };
  const uniteD = d && d.genre === 'calc' ? d.unite : d && d.genre === 'laser' ? 'cm' : '';
  const saisie = d && (d.genre === 'calc' || d.genre === 'laser');
  const boutonsChoix = (liste, noms) => <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>{liste.map(v => <button key={v} type="button" onClick={() => juger(v === d.vrai, v === d.vrai ? 'Juste.' : d.genre === 'domaine' ? 'Comparez avec la longueur d’onde du visible : 400 à 800 nm.' : 'Regardez la forme : une courbe large, des raies, ou une seule raie.')} style={{ ...styleBouton(true, BLEU), minWidth: 120 }}>{noms[v]}</button>)}</div>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['calc', 'Calculer'], ['domaine', 'Domaine'], ['source', 'Source'], ['laser', 'Laser']].map(([g, n]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{n}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'calc' && <div style={lbl}>{d.q === 'l' ? <>Une onde électromagnétique a une fréquence de <strong>{nbf(d.v)}{NB}{d.u}</strong>. Calculez sa longueur d’onde dans le vide, en centimètres.</> : <>Une lumière a une longueur d’onde de <strong>{d.v}{NB}nm</strong>. Calculez sa fréquence, en ×{NB}10¹⁴{NB}Hz.</>} (c = 3,00{NB}×{NB}10⁸{NB}m/s)</div>}
    {d.genre === 'laser' && <div style={lbl}>Un laser a une divergence de <strong>{nbf(d.th)}{NB}mrad</strong>. Calculez le diamètre de sa tache à <strong>{d.d}{NB}m</strong>, en centimètres.</div>}
    {d.genre === 'domaine' && <><div style={lbl}>Une onde a une longueur d’onde de <strong>{M.longueurTexte(d.l, 2)}</strong>. À quel domaine appartient-elle ?</div>{boutonsChoix(Object.keys(DOM_NOMS), DOM_NOMS)}</>}
    {d.genre === 'source' && <><div style={lbl}>Quelle source donne ce spectre ?</div>{boutonsChoix(['soleil', 'filament', 'ledBlanche', 'spectrale', 'laser', 'uv'], SRC_NOMS)}</>}
    {saisie && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{uniteD}</span></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ calc: <>{F_L}{F_F}1 nm = 10⁻⁹ m, 1 MHz = 10⁶ Hz, 1 GHz = 10⁹ Hz.</>, domaine: <>Visible : 400 à 800 nm. Grandes longueurs d’onde : infrarouge puis radio. Petites : ultraviolet, X, gamma.</>, source: <>Corps chauffé : courbe continue. Lampe spectrale : plusieurs raies. Laser : une seule raie.</>, laser: <>Diamètre ≈ distance × divergence en radians (1 mrad = 0,001 rad).</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {saisie && <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={saisie && defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'laser' && <div>D = {d.d} m × {nbf(d.th / 1000, 4)} rad = {nbf(Number(d.vrai.toPrecision(3)))} cm</div>}
      {d.genre === 'calc' && <div>{d.q === 'l' ? `λ = frac(c|f) = frac(3,00 × 10⁸ m/s|${nbf(d.v)} ${d.u}) = ${nbf(Number(d.vrai.toPrecision(3)))} cm` : `f = frac(c|λ) = frac(3,00 × 10⁸ m/s|${d.v} × 10⁻⁹ m) = ${nbf(Number(d.vrai.toPrecision(3)))} × 10¹⁴ Hz`}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'source') return <SceneSource k={d.k} nom={gagne} etroit={etroit}/>;
    if (d.genre === 'domaine') return <SceneSpectre noms={gagne} etroit={etroit}/>;
    if (d.genre === 'laser') return <SceneFaisceau d={d.d} th={d.th} lampe={false} tacheTexte={gagne ? `${nbf(Number(d.vrai.toPrecision(3)))} cm` : 'tache ?'} etroit={etroit}/>;
    return <SceneSpectre etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Célérité</strong> : c = 3,00 × 10⁸ m/s dans le vide ; dans l’air la valeur est pratiquement la même.</li>
      <li><strong>Limites des domaines</strong> : elles sont approximatives et ne sont pas à apprendre, sauf le visible (400 à 800 nm).</li>
      <li><strong>Échelle</strong> : elle est graduée en puissances de dix ; le dessin de l’onde n’est pas à l’échelle.</li>
      <li><strong>Spectres</strong> : allures simplifiées, pas des mesures. Les courbes sont toutes ramenées à la même hauteur.</li>
      <li><strong>Laser</strong> : la tache est calculée en négligeant la largeur du faisceau au départ ; elle est grossie sur le dessin.</li>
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
        .em-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .em-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .em-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .em-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .em-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .em-ex > *, .em-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Ondes électromagnétiques : domaines, sources de lumière et laser</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Qu’ont en commun une radio, une lampe et une radiographie ?</div>
      {!enExplore && <div className="em-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ calc: suiviC, domaine: suiviD, source: suiviS, laser: suiviL }[d.genre]}/></div> : <div/>}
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
            <li>Où se trouve le Wi-Fi sur l’échelle ?</li>
            <li>Que devient la fréquence quand la longueur d’onde est divisée par 10 ?</li>
            <li>À quelle température un corps chauffé émet-il le plus dans le visible ?</li>
            <li>De combien grandit la tache quand on double la distance ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_L}<ul style={ULS}><li>Dans le vide, toutes les ondes électromagnétiques vont à c = 3,00 × 10⁸ m/s.</li><li>L’œil voit de 400 à 800 nm environ.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
