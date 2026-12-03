import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./edpModele";
import { SceneDepot } from "./EdpScene";
import { SvgChargeCarte, SvgBilanCarte, SvgRendementCarte } from "./EdpSchemas";
import { Chips, Seg, useEtroit, useLecture } from "./exploAnim";

// ====================================================
// SIM 351 — « Électrodéposition : quantité d’électricité et rendement » (terminale STL, SPCL, Chimie et développement durable : aspects macroscopiques de l’électrolyse).
//  Une idée : Q = I Δt = n(e⁻) F ; n(M) = n(e⁻) / z ; m = n(M) M ; rendement R = m obtenue / m théorique × 100.
//  Capacités visées (jamais affichées à l’élève) : relier la quantité d’électricité, la quantité de matière formée et la masse déposée ; calculer un rendement d’électrolyse.
//  Modèle : edpModele.js. Valeurs fictives, masses molaires arrondies.
// ====================================================
const MARINE = '#0f766e';
const SIM_ID = 351, CLE_GUIDE = 'edp-guide-v1';
declarerDefis(SIM_ID, [['masse', 'Prévoir la masse déposée'], ['rend', 'Calculer un rendement']]);
const IDS = ['depot', 'demi', 'charge', 'ne', 'bilan', 'masse', 'pertes', 'rendement', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  depot: { metal: 'ag', I: 2, t: 20, frac: 0.6, noms: false, temps: true }, demi: { metal: 'ni', I: 2, t: 20, frac: 0.5, noms: true }, charge: { metal: 'ni', I: 2, t: 10, frac: 0.4, noms: true },
  ne: { metal: 'ni', I: 2, t: 20, frac: 0.5, noms: true, lectureT: false }, bilan: { metal: 'ni', I: 2, t: 20, frac: 0.5, noms: true }, masse: { metal: 'ag', I: 1.5, t: 20, frac: 0.7, noms: true },
  pertes: { metal: 'zn', I: 3, t: 15, frac: 0.5, noms: true, parasite: true, temps: true }, rendement: { metal: 'zn', I: 3, t: 15, frac: 0.5, noms: true }, fin: { metal: 'ag', I: 2, t: 20, frac: 0.6, noms: true },
};

const T_MAX = 60, ECH = 5;                                        // minutes simulées ; 1 s d’écran = 5 min

function PanneauEdp({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const [metal, setMetal] = useState(cfg.metal), [I, setI] = useState(cfg.I), [R, setR] = useState(90);
  const avecTemps = complet || !!cfg.temps;
  const L = useLecture(T_MAX / ECH, avecTemps);
  const S = M.METAUX[metal], t = avecTemps ? Math.max(0, L.t * ECH) : cfg.t, th = M.mTheo(metal, I, t), obt = th * (complet ? R : 100) / 100;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <SceneDepot metal={metal} I={I} tmin={Math.round(t)} frac={avecTemps ? obt / 3 : cfg.frac} parasite={complet ? R < 99 : !!cfg.parasite} anim={!avecTemps || L.joue} etroit={etroit} noms={complet || !!cfg.noms} lectureT={complet || cfg.lectureT !== false} sens={complet || !!cfg.temps}
        aria={`Une cuve d’électrodéposition contenant une solution de ${S.sel}. Un générateur impose ${nbs(I, 1)} A pendant ${Math.round(t)} minutes et le métal se dépose sur la cathode.`}/>
      {avecTemps && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={L.demarrer} style={styleBouton(true, '#0369a1')}>{L.fin ? '↻ Rejouer' : '▶ Lancer'}</button>}
        <label style={{ flex: '1 1 200px', minWidth: 0 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Durée écoulée : {nbs(t, 0)} min</span>
          <input type="range" min={0} max={T_MAX / ECH} step={0.05} value={Math.min(L.t, T_MAX / ECH)} aria-label="Durée écoulée" onChange={e => { L.setJoue(false); L.setT(Number(e.target.value)); }} style={{ width: '100%', minHeight: 32, accentColor: MARINE }}/></label>
        <Seg label="" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [2, '×2'], [4, '×4']]}/>
      </div>}
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Métal déposé</div><Seg label="" valeur={metal} onChange={v => { setMetal(v); L.reset(); }} options={M.IDS.map(i => [i, M.METAUX[i].nom])}/></div>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Intensité I</div><Seg label="" valeur={I} onChange={setI} options={[1, 2, 3, 4].map(v => [v, `${v} A`])}/></div>
        <div style={{ minWidth: 200, flex: '1 1 220px' }}>
          <label htmlFor="edp-r" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>Part du courant utile au dépôt</span><span style={{ color: MARINE }}>{R} %</span></label>
          <input id="edp-r" type="range" min={60} max={100} step={1} value={R} onChange={e => setR(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: MARINE, touchAction: 'pan-y' }}/>
        </div>
      </div>}
      {complet && <Chips items={[['Q = I Δt', `${nbs(M.charge(I, t), 0)} C`, '#b45309'], ['n(e⁻)', `${nbs(M.nElec(M.charge(I, t)) * 1000, 1)} mmol`, '#0369a1'], ['m théorique', `${nbs(th, 2)} g`, '#15803d'], ['m obtenue', `${nbs(obt, 2)} g`, '#be123c']]}/>}
    </div>);
}

function SceneDefi({ metal, I, t }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  return <div ref={racine}><SceneDepot metal={metal} I={I} tmin={t} frac={0.6} etroit={etroit} aria={`Une cuve d’électrodéposition contenant une solution de ${M.METAUX[metal].sel}, reliée à un générateur.`}/></div>;
}

export function SimulationEdp() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('masse');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'depot', titre: 'Un métal se dépose',
      texte: <>On électrolyse une solution contenant des ions argent Ag⁺. Un <strong>dépôt d’argent</strong> se forme sur l’une des deux électrodes : c’est l’<strong>électrodéposition</strong>, utilisée pour recouvrir un objet d’une fine couche de métal. Observez l’électrode qui grossit.</>,
      tache: { type: 'qcm', q: 'Sur quelle électrode le métal se dépose-t-il, d’après la scène ?', options: ['l’électrode reliée à la borne −', 'l’électrode reliée à la borne +', 'les deux électrodes', 'aucune, il reste dissous'], bonne: 0,
        expl: 'Les ions métalliques sont réduits en métal : c’est une réduction, donc à la cathode, reliée à la borne −.', indice: 'Une réduction a lieu à la cathode ; regardez à quelle borne elle est reliée.' } },
    { id: 'demi', titre: 'Les électrons nécessaires',
      texte: <>À la cathode, l’ion métallique capte des électrons : <strong>Ag⁺ + e⁻ = Ag</strong> (1 électron par atome) ou <strong>Ni²⁺ + 2 e⁻ = Ni</strong> (2 électrons par atome). Le nombre d’électrons par ion est noté <strong>z</strong>.</>,
      tache: { type: 'qcm', q: 'Combien d’électrons faut-il pour déposer 1 mol de nickel à partir de Ni²⁺ ?', options: ['2 mol', '1 mol', '4 mol', '0,5 mol'], bonne: 0,
        expl: 'Ni²⁺ + 2 e⁻ = Ni : il faut 2 mol d’électrons par mole de nickel déposé.', indice: 'Lisez les coefficients de la demi-équation de réduction.' } },
    { id: 'charge', titre: 'La quantité d’électricité',
      texte: <>Le générateur impose une intensité <strong>I</strong> pendant une durée <strong>Δt</strong>. La <strong>quantité d’électricité</strong> qui a traversé le circuit est <strong>Q = I × Δt</strong>, avec Q en coulombs (C), I en ampères et Δt en <strong>secondes</strong>. Ici <strong>I = 2,0 A</strong> pendant <strong>10 min</strong>.</>,
      tache: { type: 'num', q: 'Quelle quantité d’électricité Q a traversé le circuit, en C (3 chiffres significatifs) ?', unite: 'C', vrai: 1200, tol: 0.03, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['Δt = 10 min = 600 s.', 'Q = 2,0 × 600 = 1 200 C.'],
        pieges: [[20, 'Vous avez multiplié par la durée en minutes : convertissez Δt en secondes.'], [72000, 'Vous avez multiplié par 60 deux fois : 10 min = 600 s.']],
        expl: 'Q = I × Δt = 2,0 × 600 = 1,20 × 10³ C.', indice: 'Convertissez d’abord 10 min en secondes.' } },
    { id: 'ne', titre: 'Les électrons échangés',
      texte: <>Une mole d’électrons porte une charge de <strong>F = 96 500 C/mol</strong> (constante de Faraday). La quantité d’électrons échangés est donc <strong>n(e⁻) = {avecIndices('frac(Q|F)')}</strong>. Une quantité d’électricité de <strong>Q = 2 400 C</strong> a traversé la cuve.</>,
      tache: { type: 'num', q: 'Quelle quantité d’électrons a été échangée, en mmol (3 chiffres significatifs) ?', unite: 'mmol', vrai: 2400 / 96500 * 1000, tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['n(e⁻) = frac(Q|F) = frac(2 400|96 500) = 0,0249 mol.', 'En mmol : 24,9 mmol.'],
        pieges: [[0.02487, 'Le résultat est en mol : convertissez en mmol (× 1 000).'], [2400 * 96500 / 1000, 'Il faut diviser Q par F, pas les multiplier.']],
        expl: 'n(e⁻) = frac(2 400|96 500) ≈ 0,0249 mol = 24,9 mmol.', indice: 'Divisez Q par F, puis exprimez le résultat en mmol.' } },
    { id: 'bilan', titre: 'De n(e⁻) au métal',
      retenirTitre: 'À retenir : la quantité d’électricité', retenir: <><SvgChargeCarte/><ul style={ULS}>
        <li><strong>Q = I × Δt</strong> (Δt en s) et <strong>Q = n(e⁻) × F</strong>.</li>
        <li><strong>F = 96 500 C/mol</strong> : charge d’une mole d’électrons.</li></ul></>,
      texte: <>Chaque ion Mᶻ⁺ capte <strong>z</strong> électrons pour donner un atome de métal, donc <strong>n(M) = {avecIndices('frac(n(e⁻)|z)')}</strong>. Dans une cuve de sulfate de nickel (Ni²⁺, z = 2), <strong>18,0 mmol</strong> d’électrons ont été échangées.</>,
      tache: { type: 'num', q: 'Quelle quantité de nickel s’est déposée, en mmol (3 chiffres significatifs) ?', unite: 'mmol', vrai: 9, tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['n(Ni) = frac(n(e⁻)|z) = frac(18,0|2).', 'n(Ni) = 9,00 mmol.'],
        pieges: [[36, 'Il faut diviser par z, pas multiplier : 2 électrons sont nécessaires pour chaque atome.'], [18, 'Vous avez oublié z : un atome de nickel consomme 2 électrons.']],
        expl: 'n(Ni) = frac(18,0|2) = 9,00 mmol.', indice: 'Divisez la quantité d’électrons par le nombre d’électrons par ion.' } },
    { id: 'masse', titre: 'La masse théorique',
      texte: <>Enchaînez les étapes : Q, puis n(e⁻), puis n(M), puis <strong>m = n(M) × M</strong>. On dépose de l’argent (<strong>M = 107,9 g/mol</strong>, z = 1) avec <strong>I = 1,5 A</strong> pendant <strong>20 min</strong>.</>,
      tache: { type: 'num', q: 'Quelle masse d’argent peut-on déposer au maximum, en g (3 chiffres significatifs) ?', unite: 'g', vrai: M.mTheo('ag', 1.5, 20), tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['Q = 1,5 × 1 200 = 1 800 C ; n(e⁻) = frac(1 800|96 500) = 18,65 mmol.', 'z = 1 : n(Ag) = 18,65 mmol ; m = 0,01865 × 107,9 ≈ 2,01 g.'],
        pieges: [[M.mTheo('ag', 1.5, 20) / 60, 'Δt doit être en secondes : 20 min = 1 200 s.'], [M.mTheo('ag', 1.5, 20) * 10, 'F vaut 96 500 C/mol, et non 9 650.']],
        expl: 'Q = 1 800 C ; n = frac(1 800|96 500) = 18,65 mmol ; m = 18,65 × 10⁻³ × 107,9 ≈ 2,01 g.', indice: 'Q = I × Δt en C, puis frac(Q|F), puis z = 1, puis la masse molaire.' } },
    { id: 'pertes', titre: 'Pourquoi un peu moins ?',
      retenirTitre: 'À retenir : du courant à la masse', retenir: <><SvgBilanCarte/><ul style={ULS}>
        <li><strong>n(M) = {avecIndices('frac(n(e⁻)|z)')}</strong>, puis <strong>m = n(M) × M</strong>.</li>
        <li>La masse trouvée est la masse <strong>théorique</strong> maximale.</li></ul></>,
      texte: <>On pèse le dépôt : on trouve en général une masse <strong>inférieure</strong> à la masse théorique. Sur la scène, des bulles se forment aussi à la cathode : du dihydrogène se dégage en même temps que le métal se dépose.</>,
      tache: { type: 'qcm', q: 'Pourquoi la masse déposée est-elle inférieure à la masse théorique ?', options: ['une partie du courant sert à une autre réaction', 'la constante de Faraday est trop grande', 'les électrons se perdent dans la solution', 'la masse molaire du métal change'], bonne: 0,
        expl: 'Une partie des électrons réduit autre chose (par exemple H⁺ en H₂) : moins de métal se dépose que prévu par le calcul.', indice: 'Regardez les bulles à la cathode : qu’est-ce que le courant fabrique d’autre ?' } },
    { id: 'rendement', titre: 'Le rendement',
      texte: <>Le <strong>rendement</strong> compare la masse réellement obtenue à la masse théorique : <strong>R = m obtenue / m théorique × 100</strong>. On dépose du zinc (<strong>M = 65,4 g/mol</strong>, z = 2) avec <strong>I = 3,0 A</strong> pendant <strong>15 min</strong> et on pèse <strong>0,82 g</strong> de dépôt.</>,
      tache: { type: 'num', q: 'Quel est le rendement R de l’électrodéposition, en % (3 chiffres significatifs) ?', unite: '%', vrai: M.rendement(0.82, M.mTheo('zn', 3, 15)), tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['Q = 3,0 × 900 = 2 700 C ; n(e⁻) = 27,98 mmol ; n(Zn) = 13,99 mmol ; m théorique = 0,915 g.', 'R = frac(0,82|0,915) × 100 ≈ 89,6 %.'],
        pieges: [[0.82 / M.mTheo('zn', 3, 15) * 100 / 100, 'Exprimez le rendement en pourcentage (× 100).'], [M.mTheo('zn', 3, 15) / 0.82 * 100, 'R = m obtenue / m théorique, et non l’inverse : un rendement ne dépasse pas 100 %.']],
        expl: 'm théorique = 0,915 g ; R = frac(0,82|0,915) × 100 ≈ 89,6 %.', indice: 'Calculez d’abord la masse théorique, puis divisez la masse pesée par elle.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : le rendement', retenir: <><SvgRendementCarte/><ul style={ULS}>
        <li><strong>R = m obtenue / m théorique × 100</strong>.</li>
        <li>R est inférieur ou égal à 100 % : une partie du courant sert à d’autres réactions.</li></ul></>,
      texte: <>Vous savez relier l’intensité et la durée à la masse de métal déposée, et calculer un rendement. Explorez librement : changez le métal, l’intensité, la durée et la part de courant utile.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'masse' ? { genre: 'masse', d: M.tirageDefiMasse(), rep: '', verifie: false, corr: false } : { genre: 'rend', d: M.tirageDefiRend(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, MARINE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifier = () => { const f = defi.genre === 'masse' ? M.diagDefiMasse : M.diagDefiRend; const r = f(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); (defi.genre === 'masse' ? noterA : noterB)(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const boutonsDefi = genre => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="edp-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d, ms = defi.genre === 'masse', S = M.METAUX[d.id], Q = M.charge(d.I, d.t);
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{ms ? 'Défi : prévoir la masse déposée' : 'Défi : calculer un rendement'}</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{ms
        ? <>On dépose du <strong>{S.nom}</strong> ({S.ion} ; M = <strong>{nbs(S.M, 1)} g/mol</strong>) avec une intensité <strong>I = {nbs(d.I, 1)} A</strong> pendant <strong>{d.t} min</strong>. F = 96 500 C/mol. Quelle masse de métal peut-on déposer au maximum, en g (3 chiffres significatifs) ?</>
        : <>On dépose du <strong>{S.nom}</strong> ({S.ion} ; M = <strong>{nbs(S.M, 1)} g/mol</strong>) avec <strong>I = {nbs(d.I, 1)} A</strong> pendant <strong>{d.t} min</strong>. On pèse <strong>{nbs(d.mObt, 2)} g</strong> de dépôt. F = 96 500 C/mol. Quel est le rendement, en % (3 chiffres significatifs) ?</>}</div>
      <SceneDefi metal={d.id} I={d.I} t={d.t}/>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>{ms ? 'm =' : 'R ='} <input value={defi.rep} aria-label={ms ? 'Masse en grammes' : 'Rendement en pourcentage'} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('edp-verif')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', fontSize: 15, borderRadius: 6, border: `1.5px solid ${KIT.bordure || '#cbd5e1'}` }}/> {ms ? 'g' : '%'}</label>
      <IndiceDefi cache={false}>{avecIndices(ms ? 'Q = I × Δt (Δt en s), n(e⁻) = frac(Q|F), n(M) = frac(n(e⁻)|z), puis m = n(M) × M.' : 'Calculez la masse théorique (Q, n(e⁻), n(M), m), puis R = frac(m obtenue|m théorique) × 100.')}</IndiceDefi>
      {boutonsDefi(defi.genre)}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : ${ms ? `m ≈ ${nbs(d.rep, 2)} g` : `R ≈ ${nbs(d.rep, 1)} %`}.` : `✗ ${defi.r.msg}`}</div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>
        Q = {nbs(d.I, 1)} × {d.t * 60} = {nbs(Q, 0)} C ; n(e⁻) = {nbs(Q / M.F * 1000, 2)} mmol ; n({S.sym}) = {nbs(Q / M.F / S.z * 1000, 2)} mmol ; m théorique = <strong>{nbs(M.mTheo(d.id, d.I, d.t), 2)}{' '}g</strong>.
        {!ms && <> R = <Frac haut={<>{nbs(d.mObt, 2)}</>} bas={<>{nbs(d.mTh, 2)} × 100</>} /> = <strong>{nbs(d.rep, 1)}{' '}%</strong>.</>}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Intensité constante</strong> : I est supposée constante pendant toute la durée Δt (Q = I × Δt).</li>
      <li><strong>Constante de Faraday</strong> : F = 96 500 C/mol (valeur arrondie) ; masses molaires arrondies à 0,1 g/mol.</li>
      <li><strong>Une seule réduction utile</strong> : le calcul de la masse théorique suppose que tous les électrons servent à réduire l’ion métallique. Le rendement mesure la part réellement utile ; l’écart vient surtout de réactions parasites (par exemple la réduction de H⁺ en H₂), non modélisées en détail : le curseur « part du courant utile » en donne seulement l’effet.</li>
      <li><strong>Dépôt</strong> : adhérent et uniforme, entièrement récupéré et pesé (pas de perte de matière) ; la masse affichée est proportionnelle à la quantité déposée.</li>
      <li><strong>Valeurs</strong> : métaux, intensités, durées et masses déposées sont fictifs et choisis pour la simulation.</li>
      <li><strong>Défis</strong> : valeur acceptée à 3 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Doublez la durée : que deviennent Q et la masse déposée ?</li>
        <li>Pour la même Q, quel métal donne la plus grande masse ? Comparez z et M.</li>
        <li>Quelle part de courant utile faut-il pour un rendement de 80 % ?</li>
        <li>Pour déposer 5 g de zinc, quelle intensité faut-il pendant 30 minutes ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Q = I × Δt (Δt en s) = n(e⁻) × F, avec F = 96 500 C/mol.</li>
        <li>n(M) = n{avecIndices('frac(e⁻|z)')}, puis m = n(M) × M : masse théorique maximale.</li>
        <li>R = m obtenue / m théorique × 100, inférieur ou égal à 100 %.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .edp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .edp-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .edp-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .edp-in { animation: edp-fondu 0.35s ease-out; } @keyframes edp-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Électrodéposition : quantité d’électricité et rendement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Quelle masse de métal dépose-t-on avec un courant donné, et quel est le rendement de l’opération ?</div>
      {!enExplore && <div className={`edp-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'masse' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['masse', 'Masse déposée'], ['rend', 'Rendement']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, MARINE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="edp-in" key="scene"><PanneauEdp key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauEdp cfg={{ metal: 'ag', I: 2, t: 20 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
