import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2ProtModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneTableau, SceneSeuils, CarteSeuils, CartePersonnes, CarteMateriel } from "./Sti2ProtScenes";

// ====================================================
// SIM 498 — « Protéger les personnes et le matériel » (terminale STI2D, « Énergie électrique »).
//  Capacités et modèle : en-tête de sti2ProtModele.js. Fil : le tableau électrique d'une maison. Aucune image de blessure ;
//  on ne fait jamais intervenir l'élève sur une installation sous tension.
//  Notations : I (intensité, A ou mA), P (puissance, W), U (tension, V), R (résistance, Ω).
// ====================================================
const { NB, nbf, APPAREILS, SENSIBILITE, CALIBRE, courant, coupure, effet } = M;
const SIM_ID = 498, CLE = 'sti2-prot-p1';
declarerDefis(SIM_ID, [['total', 'Courant d’un circuit'], ['fuite', 'Courant de fuite'], ['qui', 'Ce qui coupe'], ['seuil', 'Effet sur le corps']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_I = <Formule><mi>I</mi><mo>=</mo><mfrac><mi>P</mi><mi>U</mi></mfrac></Formule>;
const NOMS = { differentiel: 'le différentiel', disjoncteur: 'le disjoncteur', rien: 'rien' };
const EFFETS = ['rien de perceptible', ...M.SEUILS.map(s => s[1])];
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-pr) { max-height: 46vh; } [data-scene-haut] .sp-pr svg { max-height: 40vh; } }';

export function SimulationProtectionSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviT, noterT] = useCompteurDefi(), [suiviF, noterF] = useCompteurDefi(), [suiviQ, noterQ] = useCompteurDefi(), [suiviS, noterS] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [branches, setBranches] = useState([]), [defaut, setDefaut] = useState(false);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const basculer = k => setBranches(l => (l.includes(k) ? l.filter(x => x !== k) : [...l, k]));
  const bouton = (k, actif, f, n) => <button key={k} type="button" onClick={f} aria-pressed={actif} style={stylePetitBouton(actif, BLEU)}>{n}</button>;
  const rangee = x => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{x}</div>;
  const ETAPES = [
    { id: 'brancher', titre: 'Le circuit de la cuisine',
      texte: <>Sur ce circuit de prises, branchez plusieurs appareils avec les boutons, jusqu’à ce que quelque chose coupe.{rangee(['lampe', 'bouilloire', 'radiateur'].map(k => bouton(k, branches.includes(k), () => basculer(k), APPAREILS[k].nom)))}</>,
      tache: { type: 'action', ok: coupure(branches) === 'disjoncteur', consigne: coupure(branches) === 'disjoncteur' ? 'Le disjoncteur a coupé le circuit.' : 'Ajoutez un appareil puissant à un autre.' } },
    { id: 'total', titre: 'Le courant total',
      texte: <>Une bouilloire prend <strong>10{NB}A</strong> et un radiateur <strong>8,7{NB}A</strong> sur le même circuit.</>,
      tache: { type: 'num', q: 'Intensité totale dans le disjoncteur', unite: 'A', vrai: 18.7, tol: 0.02, affiche: v => nbf(v), aide: 'Les courants des appareils s’ajoutent.',
        calcul: () => ['I = 10 + 8,7 = 18,7 A'], pieges: [[1.3, 'Les courants s’ajoutent, ils ne se retranchent pas.'], [87, 'On ne multiplie pas les courants.']],
        expl: 'Le circuit est protégé à 16 A : le disjoncteur coupe.', indice: '10 + 8,7.' } },
    { id: 'calibre', titre: 'À quoi sert ce disjoncteur ?',
      texte: <>Le disjoncteur porte la mention <strong>16{NB}A</strong>.</>,
      tache: { type: 'qcm', q: 'Il coupe le circuit pour :', ordreFixe: true, bonne: 1,
        options: ['augmenter la puissance utile', 'éviter des fils trop chauds', 'faire baisser la tension'],
        expl: 'Un fusible ou un disjoncteur protège les câbles et le matériel contre un courant trop fort.', indice: 'Un courant fort échauffe les fils.' } },
    { id: 'danger', titre: 'Et une personne ?',
      retenirTitre: 'Protéger le matériel', retenir: <CarteMateriel/>,
      texte: <>Un fil abîmé peut mettre la carcasse d’une machine sous tension. Si une personne la touche, un courant la traverse. Voici les seuils publiés par l’INRS.</>,
      tache: { type: 'qcm', q: 'À partir de quel courant ne peut-on plus lâcher prise ?', ordreFixe: true, bonne: 0,
        options: ['10 mA', '16 A', '500 mA'],
        expl: 'Dès 10 mA, les muscles se contractent et la personne ne peut plus lâcher.', indice: 'Cherchez « lâcher » dans le tableau.' } },
    { id: 'comparer', titre: '16 A contre 40 mA',
      texte: <>À 40{NB}mA pendant 5{NB}s, le cœur peut fibriller. Le disjoncteur du circuit est à 16{NB}A.</>,
      tache: { type: 'num', q: 'Le calibre du disjoncteur, en mA', unite: 'mA', vrai: 16000, tol: 0.02, affiche: v => nbf(v), aide: '1 A vaut 1 000 mA.',
        calcul: () => ['16 A = 16 × 1 000 mA = 16 000 mA'], pieges: [[16, 'Convertissez en milliampères.'], [160, 'Il manque un facteur 100.']],
        expl: '16 000 mA, soit 400 fois le seuil de 40 mA : le disjoncteur ne protège pas une personne.', indice: 'Multipliez par 1 000.' } },
    { id: 'differentiel', titre: 'Le disjoncteur différentiel',
      retenirTitre: 'Les effets du courant', retenir: <CarteSeuils/>,
      texte: <>Le <strong>différentiel</strong> compare le courant qui part et celui qui revient. Simulez un défaut : {rangee(bouton('f', defaut, () => setDefaut(d => !d), 'créer une fuite de 40 mA'))}</>,
      tache: { type: 'action', ok: defaut, consigne: defaut ? 'La fuite de 40 mA a fait déclencher le différentiel.' : 'Créez la fuite.' } },
    { id: 'aller', titre: 'Le courant de fuite',
      texte: <>Il part <strong>4,04{NB}A</strong> et il revient <strong>4,00{NB}A</strong>.</>,
      tache: { type: 'num', q: 'Courant de fuite, en mA', unite: 'mA', vrai: 40, tol: 0.02, affiche: v => nbf(v), aide: 'La différence entre l’aller et le retour.',
        calcul: () => ['4,04 − 4,00 = 0,04 A', 'soit 40 mA'], pieges: [[0.04, 'Écrivez le résultat en milliampères.'], [8040, 'On fait la différence, pas la somme.']],
        expl: 'La différence est passée par la personne : au-delà de 30 mA, le différentiel coupe.', indice: 'Soustraire, puis convertir.' } },
    { id: 'pourquoi', titre: 'Pourquoi 30 mA ?',
      texte: <>Le différentiel d’une maison est réglé à <strong>30{NB}mA</strong>.</>,
      tache: { type: 'qcm', q: 'Ce réglage est choisi :', ordreFixe: true, bonne: 2,
        options: ['pour permettre 16 A aux appareils', 'pour chauffer moins les fils', 'sous le seuil de fibrillation'],
        expl: '30 mA reste sous les 40 mA de fibrillation, mais on peut déjà ne plus lâcher prise : il coupe très vite.', indice: 'Comparez 30 mA au seuil de 40 mA.' } },
    { id: 'isoler', titre: 'Éviter le contact',
      texte: <>Avant même que le différentiel agisse, on cherche à empêcher le courant de toucher quelqu’un.</>,
      tache: { type: 'qcm', q: 'Quel moyen évite le contact ?', ordreFixe: true, bonne: 0,
        options: ['une gaine isolante sur le fil', 'un fusible de calibre plus élevé', 'un fil nettement plus long'],
        expl: 'L’isolation, les boîtiers fermés et la très basse tension limitent le risque avant le défaut.', indice: 'Pensez au plastique autour des fils.' } },
    { id: 'tbt', titre: 'La très basse tension',
      retenirTitre: 'Protéger les personnes', retenir: <CartePersonnes/>,
      texte: <>Près de l’eau, on utilise parfois une <strong>très basse tension</strong>, par exemple 12{NB}V au lieu de 230{NB}V.</>,
      tache: { type: 'qcm', q: 'En quoi est-elle plus sûre ?', ordreFixe: true, bonne: 1,
        options: ['Elle augmente le courant dans le corps', 'Elle fait passer un courant plus faible', 'Elle supprime tout besoin de fils isolés'],
        expl: 'Pour un même corps, tension plus faible, courant plus faible (loi d’Ohm).', indice: 'I = U divisée par R.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>fusible et disjoncteur protègent le matériel contre un courant trop fort{NB};</li><li>le différentiel protège une personne en détectant une fuite{NB};</li><li>l’isolation et la très basse tension évitent ou limitent le courant dans le corps.</li></ul>
        <div style={{ marginTop: 6 }}>En cas d’accident électrique : couper le courant sans toucher la victime, puis appeler les secours (18 ou 112).</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-pr"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'brancher') return boite(<SceneTableau liste={branches} t={t} etroit={etroit}/>);
    if (idE === 'total') return boite(<SceneTableau liste={['bouilloire', 'radiateur']} etat={reussi ? 'auto' : null} masquer={!reussi} t={t} etroit={etroit}/>);
    if (idE === 'calibre') return boite(<SceneTableau liste={['bouilloire', 'radiateur']} t={t} etroit={etroit}/>);
    if (idE === 'danger') return boite(<SceneSeuils etroit={etroit}/>);
    if (idE === 'comparer') return boite(<SceneSeuils mA={40} etroit={etroit}/>);
    if (idE === 'differentiel') return boite(<SceneTableau liste={['lampe']} fuite={defaut ? 40 : 0} t={t} etroit={etroit}/>);
    if (idE === 'aller') return boite(<SceneTableau liste={[]} fuite={reussi ? 40 : 0} etat={reussi ? 'auto' : null} masquer t={t} etroit={etroit}/>);
    if (idE === 'pourquoi') return boite(<SceneSeuils mA={40} etroit={etroit}/>);
    return boite(<SceneTableau liste={['lampe']} t={t} etroit={etroit}/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('tableau'), [liste, setListe] = useState(['lampe']), [fuite, setFuite] = useState(0), [mA, setMA] = useState(5);
  const tx = useHorloge(enExplore, `ex${vue}${liste.length}`, 1.2);
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const ajouter = k => setListe(l => (l.includes(k) ? l.filter(x => x !== k) : [...l, k]));
  const cp = coupure(liste, fuite);
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['tableau', 'Le tableau'], ['corps', 'Le corps']]} onChange={setVue}/></div>
      {vue === 'tableau' && <div className="pr-ex">
        <div className="pr-col"><div><SceneTableau liste={liste} fuite={fuite} t={tx} etroit={etroit}/></div></div>
        <div className="pr-col">
          <div><div style={{ ...lbl, fontWeight: 700 }}>Brancher des appareils</div>{rangee(Object.keys(APPAREILS).map(k => bouton(k, liste.includes(k), () => ajouter(k), APPAREILS[k].nom)))}</div>
          <div><div style={{ ...lbl, fontWeight: 700 }}>Créer un défaut</div>{rangee([0, 20, 40, 100].map(f => bouton(f, fuite === f, () => setFuite(f), f ? `fuite ${f} mA` : 'aucun')))}</div>
          {grille([puce('courant total', `${nbf(courant(liste), 1)}${NB}A`, BLEU), puce('coupure', cp ? NOMS[cp] : 'aucune', cp ? '#dc2626' : VERT)])}
        </div>
      </div>}
      {vue === 'corps' && <div className="pr-ex">
        <div className="pr-col"><div><SceneSeuils mA={mA} etroit={etroit}/></div></div>
        <div className="pr-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Courant à travers le corps : {nbf(mA)}{NB}mA<input type="range" min="0.2" max="60" step="0.2" value={mA} onChange={ev => setMA(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>
          {grille([puce('effet', effet(mA), ORANGE), puce('différentiel 30 mA', mA >= SENSIBILITE ? 'coupe' : 'ne coupe pas', mA >= SENSIBILITE ? '#dc2626' : KIT.txt2)])}
          <div style={lbl}>La durée du contact compte aussi : plus elle est longue, plus le danger est grand.</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('total');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const num = d && (d.genre === 'total' || d.genre === 'fuite');
  const RATE = { total: 'Les courants des appareils s’ajoutent.', fuite: 'Faites la différence aller moins retour, puis convertissez en mA.', qui: 'Regardez d’abord s’il y a une fuite, puis le courant total.', seuil: 'Cherchez le plus grand seuil atteint.' };
  const noter = g => ({ total: noterT, fuite: noterF, qui: noterQ, seuil: noterS })[g];
  const verifier = () => {
    const x = lireNombre(defi.n);
    const ok = Number.isFinite(x) && x > 0 && Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !Number.isFinite(x) || x <= 0 ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : RATE[d.genre] }));
    if (Number.isFinite(x) && x > 0) noter(d.genre)(ok);
  };
  const choisir = v => { const ok = v === d.vrai; setDefi(o => ({ ...o, n: v, verifie: true, ok, msg: ok ? 'Juste.' : RATE[d.genre] })); noter(d.genre)(ok); };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['total', 'Courant'], ['fuite', 'Fuite'], ['qui', 'Qui coupe ?'], ['seuil', 'Effet']].map(([g, n]) => bouton(g, typeDefi === g, () => choisirDefi(g), n))}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'total' && <div style={lbl}>Sur un circuit, un appareil prend <strong>{nbf(d.I1)}{NB}A</strong> et un autre <strong>{nbf(d.I2)}{NB}A</strong>. Quel courant total, en ampères ?</div>}
    {d.genre === 'fuite' && <div style={lbl}>Il part <strong>{nbf(d.aller, 3)}{NB}A</strong> et il revient <strong>{nbf(d.retour, 3)}{NB}A</strong>. Quel courant de fuite, en mA ?</div>}
    {d.genre === 'qui' && <div style={lbl}>Branchés : <strong>{d.liste.map(k => APPAREILS[k].nom).join(', ')}</strong>{d.fuite ? <> ; fuite de <strong>{d.fuite}{NB}mA</strong></> : <> ; aucun défaut</>}. Différentiel {SENSIBILITE}{NB}mA, disjoncteur {CALIBRE}{NB}A. Qu’est-ce qui coupe ?</div>}
    {d.genre === 'seuil' && <div style={lbl}>Un courant de <strong>{nbf(d.mA)}{NB}mA</strong> traverse le corps. Quel est l’effet le plus grave atteint ?</div>}
    {num ? <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.genre === 'total' ? 'A' : 'mA'}</span></label>
      : rangee((d.genre === 'qui' ? ['differentiel', 'disjoncteur', 'rien'] : EFFETS).map(v => bouton(v, defi.n === v, () => choisir(v), d.genre === 'qui' ? NOMS[v] : v)))}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ total: <>I = I₁ + I₂</>, fuite: <>I<sub>fuite</sub> = I<sub>aller</sub> − I<sub>retour</sub>, puis 1 A = 1 000 mA.</>, qui: <>Fuite à partir de {SENSIBILITE} mA : différentiel. Courant total au-dessus de {CALIBRE} A : disjoncteur.</>, seuil: <>Seuils INRS : 0,5 ; 5 ; 10 ; 25 ; 40 mA.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {num && <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'total' && <div>I = {nbf(d.I1)} A + {nbf(d.I2)} A = {nbf(d.vrai)} A</div>}
      {d.genre === 'fuite' && <div>{nbf(d.aller, 3)} − {nbf(d.retour, 3)} = {nbf(d.vrai / 1000, 3)} A, soit {d.vrai} mA</div>}
      {d.genre === 'qui' && <div>Courant total : {nbf(courant(d.liste), 1)} A ; réponse : {NOMS[d.vrai]}.</div>}
      {d.genre === 'seuil' && <div>{nbf(d.mA)} mA : {d.vrai}.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'total') return <SceneTableau etat={null} masquer liste={[]} etroit={etroit}/>;
    if (d.genre === 'fuite') return <SceneTableau etat={gagne ? 'differentiel' : null} masquer liste={[]} etroit={etroit}/>;
    if (d.genre === 'qui') return <SceneTableau liste={d.liste} fuite={d.fuite} etat={gagne ? 'auto' : null} masquer etroit={etroit}/>;
    return <SceneSeuils mA={gagne ? d.mA : null} masque={gagne ? [] : [0, 1, 2, 3, 4]} etroit={etroit}/>;
  };
  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Seuils</strong> : INRS, « Accidents d’origine électrique », courant alternatif. Ils varient avec le trajet dans le corps et la durée.</li>
      <li><strong>Différentiel</strong> : 30 mA, valeur des installations domestiques ; il coupe aussi très vite.</li>
      <li><strong>Disjoncteur</strong> : modélisé par un seuil net à 16 A ; en réalité il coupe plus ou moins vite selon le dépassement.</li>
      <li><strong>Appareils</strong> : courants arrondis, valeurs choisies pour la situation.</li>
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
        .pr-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pr-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .pr-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .pr-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .pr-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .pr-ex > *, .pr-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Protéger les personnes et le matériel</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Qu’est-ce qui coupe le courant, et qui cela protège-t-il ?</div>
      {!enExplore && <div className="pr-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ total: suiviT, fuite: suiviF, qui: suiviQ, seuil: suiviS }[d.genre]}/></div> : <div/>}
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
            <li>Quels appareils peut-on brancher ensemble sans faire disjoncter ?</li>
            <li>Une fuite de 20 mA fait-elle déclencher le différentiel ? Est-elle sans danger ?</li>
            <li>Pourquoi le disjoncteur seul ne protège-t-il pas une personne ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_I}<ul style={ULS}><li>Fusible et disjoncteur : le matériel.</li><li>Différentiel : les personnes.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
