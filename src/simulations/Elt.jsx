import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./eltModele";
import { SceneElectro } from "./EltScene";
import { SvgElectrolyseurCarte, SvgEauCarte, SvgSeuilCarte } from "./EltSchemas";
import { Chips, Seg, useEtroit, useLecture } from "./exploAnim";

// ====================================================
// SIM 350 — « Électrolyse : tension seuil et produits » (terminale STL, SPCL, Chimie et développement durable : aspects macroscopiques de l’électrolyse).
//  Une idée : le générateur force une réaction ; anode (+, oxydation), cathode (−, réduction) ; il faut dépasser la tension seuil E(anode) − E(cathode) ; eau : 2 H₂O = 2 H₂ + O₂.
//  Capacités visées (jamais affichées à l’élève) : prévoir les réactions aux électrodes, la tension minimale, les produits formés ; relier volumes de gaz et quantités de matière.
//  Modèle : eltModele.js. Valeurs de potentiels standard à 25 °C, surtensions ignorées (annoncé dans les hypothèses).
// ====================================================
const MARINE = '#b45309';
const SIM_ID = 350, CLE_GUIDE = 'elt-guide-v1';
declarerDefis(SIM_ID, [['seuil', 'Calculer la tension seuil'], ['gaz', 'Gaz produits à l’électrolyse'], ['duree', 'Durée pour obtenir un volume de gaz']]);
const IDS = ['idee', 'pole', 'eau', 'volumes', 'seuil0', 'duree', 'calc', 'metal', 'compare', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  idee: { sys: 'eau', U: 0, lectureI: false }, pole: { sys: 'eau', U: 1.8, sens: true, noms: false, eq: false },
  eau: { sys: 'eau', U: 1.8, noms: true, tubes: true, temps: true, eq: true, sens: true }, volumes: { sys: 'eau', U: 1.8, noms: true, tubes: true, temps: true, eq: true },
  seuil0: { sys: 'eau', U: 0.5, ctl: 'U', noms: true, tubes: true, temps: true, auto: false }, duree: { sys: 'eau', U: 1.6, ctl: 'U', noms: true, tubes: true, temps: true, mesures: true, auto: false },
  calc: { sys: 'cu', U: 0.5, noms: true, lectureI: false }, metal: { sys: 'cu', U: 1.8, noms: true, sens: true, temps: true, eq: true },
  compare: { sys: 'hg', U: 0.5, noms: true, lectureI: false }, fin: { sys: 'eau', U: 1.8, noms: true, tubes: true, temps: true, eq: true },
};

function PanneauElt({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const [sys, setSys] = useState(cfg.sys), [U, setU] = useState(cfg.U);
  const ctlU = complet || cfg.ctl === 'U', S = M.SYSTEMES[sys], avecTemps = complet || !!cfg.temps;
  const L = useLecture(M.T_FIN / 2, avecTemps && cfg.auto !== false);
  const tmin = avecTemps ? Math.max(0, L.t * 2) : undefined, P = M.produits(sys, U, tmin ?? 0);
  const eq = complet || !!cfg.eq;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <SceneElectro sys={sys} U={U} tmin={tmin} anim={!avecTemps || L.joue} mesures={complet || !!cfg.mesures} etroit={etroit} noms={complet || !!cfg.noms} sens={complet || !!cfg.sens} tubes={complet || !!cfg.tubes || (sys === 'eau' && avecTemps)} equations={eq} lectureI={complet || cfg.lectureI !== false}
        aria={`Un électrolyseur : un générateur de tension relié à deux électrodes plongeant dans une solution de ${S.nom}. À la tension réglée, ${M.circule(sys, U) ? 'un courant circule et des produits se forment aux électrodes' : 'aucun courant ne circule'}.`}/>
      {avecTemps && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={L.demarrer} style={styleBouton(true, '#0369a1')}>{L.fin ? '↻ Rejouer' : '▶ Lancer'}</button>}
        <label style={{ flex: '1 1 200px', minWidth: 0 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Durée écoulée : {nbs(tmin, 0)} min</span>
          <input type="range" min={0} max={M.T_FIN / 2} step={0.05} value={Math.min(L.t, M.T_FIN / 2)} aria-label="Durée écoulée" onChange={e => { L.setJoue(false); L.setT(Number(e.target.value)); }} style={{ width: '100%', minHeight: 32, accentColor: MARINE }}/></label>
        <Seg label="" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [2, '×2'], [4, '×4']]}/>
      </div>}
      {complet && <div style={{ marginTop: 10 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Solution électrolysée</div><Seg label="" valeur={sys} onChange={v => { setSys(v); L.reset(); }} options={M.IDS.map(i => [i, M.SYSTEMES[i].nom])}/></div>}
      {ctlU && <div style={{ minWidth: 200, marginTop: 10 }}>
        <label htmlFor="elt-u" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>Tension du générateur U</span><span style={{ color: MARINE }}>{nbs(U, 2)} V</span></label>
        <input id="elt-u" type="range" min={0} max={3} step={0.01} value={U} onChange={e => setU(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: MARINE, touchAction: 'pan-y' }}/>
      </div>}
      {complet && <Chips items={[['U seuil', `${nbs(M.seuil(sys), 2)} V`, '#0369a1'], ['Intensité', `${nbs(M.courant(sys, U) * 1000, 0)} mA`, '#15803d'], ['Q = I Δt', `${nbs(P.Q, 0)} C`, '#b45309'], [sys === 'eau' ? 'V(H₂) / V(O₂)' : 'Masse déposée', sys === 'eau' ? `${nbs(P.vH2, 1)} / ${nbs(P.vO2, 1)} mL` : `${nbs(P.m, 3)} g`, '#be123c']]}/>}
    </div>);
}

function SceneDefi({ sys, U, equations = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  return <div ref={racine}><SceneElectro sys={sys} U={U} etroit={etroit} noms equations={equations} lectureI={false} aria={`Un électrolyseur contenant une solution de ${M.SYSTEMES[sys].nom}, relié à un générateur de tension.`}/></div>;
}

export function SimulationElt() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('seuil');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'idee', titre: 'Forcer une réaction',
      texte: <>Une réaction spontanée évolue toute seule. Dans un <strong>électrolyseur</strong>, on utilise un <strong>générateur</strong> pour imposer une réaction qui <strong>ne se ferait pas spontanément</strong> : c’est une <strong>transformation forcée</strong>. Ici, une solution aqueuse est reliée au générateur par deux électrodes inertes.</>,
      tache: { type: 'qcm', q: 'Dans un électrolyseur, la transformation chimique est :', options: ['forcée par le générateur électrique', 'spontanée, sans apport d’énergie', 'impossible, même avec un générateur', 'toujours très lente, quelle que soit U'], bonne: 0,
        expl: 'Le générateur apporte l’énergie électrique qui force le système à évoluer dans le sens opposé à son sens spontané.', indice: 'Qui impose la réaction : le système tout seul, ou le générateur ?' } },
    { id: 'pole', titre: 'Anode et cathode',
      texte: <>Le générateur impose le sens du courant. Les <strong>électrons</strong> sortent par la borne <strong>+</strong>, passent dans les fils et reviennent par la borne <strong>−</strong>. L’électrode reliée à la borne <strong>+</strong> cède donc des électrons à la solution : on y observe une <strong>oxydation</strong>. Elle s’appelle l’<strong>anode</strong>. L’autre électrode, reliée à <strong>−</strong>, reçoit des électrons : c’est la <strong>cathode</strong>.</>,
      tache: { type: 'qcm', q: 'L’électrode reliée à la borne + du générateur est :', options: ['l’anode, siège d’une oxydation', 'la cathode, siège d’une oxydation', 'l’anode, siège d’une réduction', 'la cathode, siège d’une réduction'], bonne: 0,
        expl: 'À la borne + on retire des électrons à la solution : c’est une oxydation, sur l’anode.', indice: 'Anode et oxydation commencent par une voyelle ; la cathode va avec la borne −.' } },
    { id: 'eau', titre: 'Électrolyse de l’eau',
      retenirTitre: 'À retenir : anode et cathode', retenir: <><SvgElectrolyseurCarte/><ul style={ULS}>
        <li><strong>Anode</strong> = borne <strong>+</strong> = <strong>oxydation</strong>.</li>
        <li><strong>Cathode</strong> = borne <strong>−</strong> = <strong>réduction</strong>.</li></ul></>,
      texte: <>On électrolyse de l’eau acidifiée. À la <strong>cathode (−)</strong> : 2 H⁺ + 2 e⁻ = H₂. À l’<strong>anode (+)</strong> : 2 H₂O = O₂ + 4 H⁺ + 4 e⁻. Lancez le chronomètre : les gaz se forment peu à peu et s’accumulent dans les éprouvettes.</>,
      tache: { type: 'qcm', q: 'Quel gaz se dégage à l’anode ?', options: ['le dioxygène O₂', 'le dihydrogène H₂', 'le dichlore Cl₂', 'la vapeur d’eau'], bonne: 0,
        expl: 'À l’anode, l’eau est oxydée en O₂ ; H₂ se forme à la cathode.', indice: 'Cherchez la demi-équation écrite avec 4 e⁻.' } },
    { id: 'volumes', titre: 'Combien de gaz ?',
      texte: <>Pour obtenir 4 e⁻ échangés, il faut former <strong>2 H₂</strong> à la cathode (2 × 2 e⁻) et <strong>1 O₂</strong> à l’anode. Le bilan est <strong>2 H₂O = 2 H₂ + O₂</strong>. À même température et même pression, des quantités égales de gaz occupent le même volume. On a recueilli <strong>30 mL</strong> de dihydrogène.</>,
      tache: { type: 'num', q: 'Quel volume de dioxygène a-t-on recueilli, en mL (2 chiffres significatifs) ?', unite: 'mL', vrai: 15, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Bilan : n(H₂) = 2 n(O₂).', 'Même T et même P : V(O₂) = frac(V(H₂)|2) = frac(30|2) = 15 mL.'],
        pieges: [[60, 'Vous avez doublé : il se forme deux fois moins de O₂ que de H₂.'], [30, 'Il ne se forme pas autant de O₂ que de H₂ : le bilan donne 2 H₂ pour 1 O₂.']],
        expl: 'n(H₂) = 2 n(O₂), donc V(O₂) = frac(30|2) = 15 mL.', indice: 'Combien de H₂ pour un O₂ dans le bilan 2 H₂O = 2 H₂ + O₂ ?' } },
    { id: 'seuil0', titre: 'Le courant démarre-t-il toujours ?',
      texte: <>Augmentez la tension <strong>U</strong> du générateur à partir de 0, puis lancez le chronomètre : regardez l’ampèremètre et les éprouvettes. Il existe une tension <strong>minimale</strong>, appelée <strong>tension seuil</strong>, en dessous de laquelle rien ne se passe.</>,
      tache: { type: 'qcm', q: 'Quand U est inférieure à la tension seuil, l’intensité du courant est :', options: ['nulle', 'très grande', 'négative', 'égale à la tension seuil'], bonne: 0,
        expl: 'Sous la tension seuil, la réaction forcée ne démarre pas : aucun courant ne circule.', indice: 'Observez l’ampèremètre quand U est petite.' } },
    { id: 'duree', titre: 'Plus de tension, plus vite',
      texte: <>Réglez <strong>U</strong> au-dessus de la tension seuil, lancez le chronomètre et notez le volume de gaz au bout de <strong>10 min</strong>. Recommencez avec une autre tension, toujours au-dessus du seuil. Les nombres s’affichent sur les éprouvettes.</>,
      tache: { type: 'qcm', q: 'Pour une même durée, quand U augmente (au-dessus du seuil), le volume de gaz recueilli :', options: ['diminue', 'devient nul', 'augmente', 'ne change pas'], bonne: 2,
        expl: 'Au-dessus du seuil, une tension plus grande donne une intensité plus grande : plus d’électrons circulent par minute (Q = I × Δt), donc plus de gaz se forme dans le même temps.', indice: 'Comparez les volumes lus au bout de 10 min pour deux tensions différentes.' } },
    { id: 'calc', titre: 'Calculer la tension seuil',
      retenirTitre: 'À retenir : l’eau', retenir: <><SvgEauCarte/><ul style={ULS}>
        <li>Cathode : <strong>H₂</strong> ; anode : <strong>O₂</strong>.</li>
        <li>Bilan <strong>2 H₂O = 2 H₂ + O₂</strong> : deux fois plus de H₂ que de O₂ en volume.</li></ul></>,
      texte: <>La tension seuil est l’écart entre les potentiels des deux couples : <strong>U seuil = E(anode) − E(cathode)</strong>. On électrolyse une solution de sulfate de cuivre. À l’<strong>anode</strong>, l’eau est oxydée : <strong>E°(O₂/H₂O) = 1,23 V</strong>. À la <strong>cathode</strong>, Cu²⁺ est réduit : <strong>E°(Cu²⁺/Cu) = 0,34 V</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la tension seuil, en V (3 chiffres significatifs) ?', unite: 'V', vrai: M.seuil('cu'), tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['U seuil = E(anode) − E(cathode) = 1,23 − 0,34.', 'U seuil = 0,89 V.'],
        pieges: [[1.57, 'Il faut soustraire les potentiels, pas les additionner.'], [0.34, 'C’est le potentiel du couple du cuivre : U seuil = E(anode) − E(cathode).']],
        expl: 'U seuil = 1,23 − 0,34 = 0,89 V.', indice: 'L’anode a le potentiel le plus élevé : soustrayez le potentiel de la cathode.' } },
    { id: 'metal', titre: 'Un dépôt de métal',
      texte: <>Dans le sulfate de cuivre, lancez le chronomètre : la cathode se recouvre peu à peu d’un <strong>dépôt orangé</strong> qui s’épaissit avec le temps. On écrit à la cathode Cu²⁺ + 2 e⁻ = Cu et à l’anode 2 H₂O = O₂ + 4 H⁺ + 4 e⁻. Une <strong>électrolyse</strong> peut donc aussi produire un <strong>métal</strong> à la cathode.</>,
      tache: { type: 'qcm', q: 'Que se forme-t-il à la cathode quand on électrolyse une solution de Cu²⁺ ?', options: ['un dépôt de cuivre métallique', 'un dégagement de dioxygène', 'un dégagement de dihydrogène', 'des ions Cu²⁺ en plus dans l’eau'], bonne: 0,
        expl: 'Les ions Cu²⁺ sont réduits à la cathode : Cu²⁺ + 2 e⁻ = Cu, ce qui forme un dépôt de cuivre.', indice: 'La cathode est le siège d’une réduction : que devient Cu²⁺ qui capte des électrons ?' } },
    { id: 'compare', titre: 'Quelle solution est la plus facile ?',
      retenirTitre: 'À retenir : la tension seuil', retenir: <><SvgSeuilCarte/><ul style={ULS}>
        <li><strong>U seuil = E(anode) − E(cathode)</strong>.</li>
        <li>Sous le seuil : pas de courant ; au-dessus : électrolyse.</li></ul></>,
      texte: <>À l’anode, c’est toujours l’oxydation de l’eau (E° = 1,23 V). À la cathode, on a le choix : <strong>Ag⁺/Ag</strong> (0,80 V) ou <strong>Hg²⁺/Hg</strong> (0,85 V). Plus le potentiel du couple réduit est élevé, plus la tension seuil est <strong>faible</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la tension seuil de l’électrolyse du nitrate de mercure(II), en V (3 chiffres significatifs) ?', unite: 'V', vrai: M.seuil('hg'), tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['U seuil = 1,23 − 0,85.', 'U seuil = 0,38 V.'],
        pieges: [[0.43, 'Vous avez utilisé le couple Ag⁺/Ag : ici la cathode réduit Hg²⁺.'], [2.08, 'Il faut soustraire les potentiels, pas les additionner.']],
        expl: 'U seuil = 1,23 − 0,85 = 0,38 V.', indice: 'Prenez le potentiel du couple Hg²⁺/Hg pour la cathode.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez repérer l’anode et la cathode, écrire les demi-équations, prévoir les produits (gaz ou métal) et calculer la tension seuil. Explorez librement : changez la solution et la tension.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi({ genre: type, d: type === 'seuil' ? M.tirageDefiSeuil() : type === 'gaz' ? M.tirageDefiGaz() : M.tirageDefiDuree(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, MARINE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifier = () => { const f = defi.genre === 'seuil' ? M.diagDefiSeuil : defi.genre === 'gaz' ? M.diagDefiGaz : M.diagDefiDuree; const r = f(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); (defi.genre === 'seuil' ? noterA : defi.genre === 'gaz' ? noterB : noterC)(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const boutonsDefi = genre => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="elt-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d, seuil = defi.genre === 'seuil';
    if (defi.genre === 'duree') return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : combien de temps ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On électrolyse de l’eau acidifiée avec une intensité constante <strong>I = {nbs(d.I, 2)} A</strong>. On veut recueillir <strong>{d.vH2} mL</strong> de dihydrogène (volume molaire <strong>Vm = 24 L/mol</strong>, F = 96 500 C/mol). Quelle durée d’électrolyse faut-il, en minutes (3 chiffres significatifs) ?</div>
      <SceneDefi sys="eau" U={1.8}/>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>Δt = <input value={defi.rep} aria-label="Durée en minutes" inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('elt-verif')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', fontSize: 15, borderRadius: 6, border: `1.5px solid ${KIT.bordure || '#cbd5e1'}` }}/> min</label>
      <IndiceDefi cache={false}>n(H₂) = {avecIndices('frac(V|Vm)')} (V en L) ; 2 H⁺ + 2 e⁻ = H₂ donne n(e⁻) = 2 n(H₂) ; Q = n(e⁻) × F ; Δt = {avecIndices('frac(Q|I)')} (en s, puis en min).</IndiceDefi>
      {boutonsDefi('duree')}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : Δt ≈ ${nbs(d.rep, 1)} min.` : `✗ ${defi.r.msg}`}</div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>n(H₂) = {nbs(d.vH2 / 24, 2)} mmol ; n(e⁻) = {nbs(d.vH2 / 12, 2)} mmol ; Q = {nbs(d.vH2 / 12 * 96.5, 0)} C ; Δt = Q / I ≈ <strong>{nbs(d.rep, 1)}{' '}min</strong>.</div>}
    </div>);
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{seuil ? 'Défi : calculer la tension seuil' : 'Défi : les gaz de l’électrolyse'}</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{seuil
        ? <>On électrolyse une solution de <strong>{M.SYSTEMES[d.id].nom}</strong>. À l’anode, l’eau est oxydée : E°(O₂/H₂O) = 1,23 V. À la cathode, le couple <strong>{M.SYSTEMES[d.id].couple}</strong> est réduit : E° = <strong>{nbs(M.SYSTEMES[d.id].E, 2)} V</strong>. Quelle est la tension seuil, en V (3 chiffres significatifs) ?</>
        : <>On électrolyse de l’eau acidifiée. On recueille <strong>{d.vH2} mL</strong> de dihydrogène. Les gaz sont mesurés à la même température et à la même pression, avec un volume molaire <strong>Vm = {d.Vm} L/mol</strong>. Quelle quantité de dioxygène O₂ a-t-on formée, en mol ?</>}</div>
      <SceneDefi sys={seuil ? d.id : 'eau'} U={1.8}/>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>{seuil ? 'U seuil =' : 'n(O₂) ='} <input value={defi.rep} aria-label={seuil ? 'Tension seuil en volts' : 'Quantité de dioxygène en moles'} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('elt-verif')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', fontSize: 15, borderRadius: 6, border: `1.5px solid ${KIT.bordure || '#cbd5e1'}` }}/> {seuil ? 'V' : 'mol'}</label>
      <IndiceDefi cache={false}>{seuil ? 'U seuil = E(anode) − E(cathode), avec E(anode) = E°(O₂/H₂O).' : 'V(O₂) = V(H₂) / 2, puis n = V / Vm avec V en litres.'}</IndiceDefi>
      {boutonsDefi(defi.genre)}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : ${seuil ? `U seuil ≈ ${nbs(d.rep, 2)} V` : `n(O₂) ≈ ${(d.rep * 1000).toFixed(2).replace('.', ',')} × 10⁻³ mol`}.` : `✗ ${defi.r.msg}`}</div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{seuil
        ? <>U seuil = 1,23 − {nbs(M.SYSTEMES[d.id].E, 2)} = <strong>{nbs(d.rep, 2)}{' '}V</strong>.</>
        : <>V(O₂) = <Frac haut={<>{d.vH2}</>} bas={<>2</>} /> = {nbs(d.vH2 / 2, 1)} mL = {nbs(d.vH2 / 2000, 4)} L ; n = {nbs(d.vH2 / 2000, 4)} / {d.Vm} ≈ <strong>{(d.rep * 1000).toFixed(2).replace('.', ',')} × 10⁻³ mol</strong>.</>}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Électrodes inertes</strong> : elles ne participent pas à la réaction ; à l’anode, c’est toujours l’eau qui est oxydée en O₂ (les autres oxydations possibles ne sont pas traitées).</li>
      <li><strong>Tension seuil idéale</strong> : U seuil = E(anode) − E(cathode) avec les potentiels standard à 25 °C. En pratique, les <strong>surtensions</strong> aux électrodes (cinétique lente de certaines réactions, notamment O₂) rendent la tension minimale réelle plus élevée ; elles sont ignorées ici.</li>
      <li><strong>Intensité et temps</strong> : I = (U − U seuil) / R, avec une résistance de cellule R = 5 Ω fictive, I = 0 sous le seuil ; la quantité formée est Q = I × Δt, n(e⁻) = {avecIndices('frac(Q|F)')} (F = 96 500 C/mol). Le chronomètre est accéléré (1 s à l’écran = 2 min) ; en réalité la courbe I(U) dépend aussi des surtensions, que le modèle ignore.</li>
      <li><strong>Gaz</strong> : même température et même pression pour H₂ et O₂, volume molaire Vm = 24 L/mol (valeur à 20 °C, 1 atm environ) ; gaz non dissous, rendement faradique de 100 %.</li>
      <li><strong>Solutions</strong> : concentrations standard supposées (activités égales à 1) ; solutions et valeurs choisies pour la simulation.</li>
      <li><strong>Défis</strong> : valeur acceptée à 3 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Pour chaque solution, quelle tension minimale faut-il ? Quelle solution est la plus « facile » à électrolyser ?</li>
        <li>Au-dessus du seuil, que devient l’intensité quand on augmente U ?</li>
        <li>Lancez le chronomètre : pour la même durée, comparez le gaz formé à deux tensions différentes.</li><li>Dans l’eau, comparez le volume de gaz côté + et côté −.</li>
        <li>Pour quelles solutions voit-on un dépôt à la cathode ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Anode (borne +) : oxydation ; cathode (borne −) : réduction ; les électrons vont de l’anode à la cathode dans les fils.</li>
        <li>U seuil = E(anode) − E(cathode) ; sous le seuil, pas de courant.</li>
        <li>Eau : 2 H₂O = 2 H₂ + O₂ ; solution d’un sel métallique : dépôt de métal à la cathode.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .elt-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .elt-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .elt-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .elt-in { animation: elt-fondu 0.35s ease-out; } @keyframes elt-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Électrolyse : tension seuil et produits</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Que se passe-t-il aux électrodes quand un générateur force une réaction, et à partir de quelle tension ?</div>
      {!enExplore && <div className={`elt-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'seuil' ? suiviA : defi.genre === 'gaz' ? suiviB : suiviC}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['seuil', 'Tension seuil'], ['gaz', 'Gaz produits'], ['duree', 'Durée']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, MARINE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="elt-in" key="scene"><PanneauElt key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauElt cfg={{ sys: 'eau', U: 1.8 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
