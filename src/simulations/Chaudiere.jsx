import { useState } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, proche, ARetenir, Curseur, LigneMesure, IndiceDefi, Frac, avecIndices } from "../commun";
import { Seg, Chips, StyleAnim } from "./exploAnim";
import { ChaudiereSchema } from "./ChaudiereSchema";
import { chaudiere, COMBUSTIBLES, C_EAU, L_VAP } from "./chaudiereModele";

const SIM_ID = 605;
const F = ({ children }) => <div style={{ textAlign: 'center', fontSize: 16.5, fontWeight: 700, margin: '6px 0', color: '#0f172a' }}>{children}</div>;
declarerDefis(SIM_ID, [['eau', 'Quel débit de combustible pour chauffer l’eau ?'], ['vapeur', 'Quel débit de combustible pour produire la vapeur ?']]);

// ====================================================
//  SIM 605 (TSTL, SPCL) — CHAUDIÈRE : puissance thermique nécessaire (avec ou sans changement d'état), puis débit de combustible
// ====================================================
const NB = '\u00a0';
const fr = (v, d = 0) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const cs3 = v => Number(v).toLocaleString('fr-FR', { minimumSignificantDigits: 3, maximumSignificantDigits: 3 });
const kW = P => `${cs3(P / 1000)}${NB}kW`;

// Deux situations du parcours : eau chaude, puis vapeur
const CHAUFFE = { qmh: 1800, te: 20, ts: 80, vapeur: false, eta: 0.9, comb: 'gaz' };
const VAPEUR = { qmh: 500, te: 20, ts: 100, vapeur: true, eta: 0.9, comb: 'gaz' };
const R1 = chaudiere(CHAUFFE), R2 = chaudiere(VAPEUR);

function Scene({ p, r, recu = true, combustible = true, pertes = true, sortieConnue = true }) {
  const comb = COMBUSTIBLES[p.comb];
  return (<ChaudiereSchema vapeur={p.vapeur} flamme={combustible ? Math.sqrt(r.Pcomb / 1.2e6) : 0.4}
    entree={['eau froide', `${fr(p.qmh)}${NB}kg/h`, `${fr(p.te)}${NB}°C`]}
    sortie={p.vapeur ? ['vapeur', `${fr(p.qmh)}${NB}kg/h`, '100 °C'] : sortieConnue ? ['eau chaude', `${fr(p.ts)}${NB}°C`] : ['eau chaude']}
    recu={recu ? ['P reçue', 'par l’eau'] : null} pertes={pertes ? ['fumées', 'pertes'] : null}
    combustible={combustible ? [comb.nom.toLowerCase() + ' + air'] : null}/>);
}

// Barres : à quoi sert la puissance libérée par la combustion
function Barres({ r }) {
  const lignes = [['Chauffer l’eau liquide', r.P1, '#0369a1'], ['Vaporiser l’eau', r.P2, '#7c3aed'], ['Perdu dans les fumées', r.pertes, '#64748b']];
  return (
    <div style={styleBoite}>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>La combustion libère {kW(r.Pcomb)}</div>
      {lignes.map(([n, v, c]) => (
        <div key={n} style={{ marginBottom: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13.5, color: KIT.txt }}><span>{n}</span><strong style={{ color: c }}>{v ? kW(v) : `0${NB}kW`}</strong></div>
          <div style={{ height: 12, borderRadius: 6, background: '#f1f5f9' }}><div style={{ height: '100%', width: `${v / r.Pcomb * 100}%`, background: c, borderRadius: 6 }}/></div>
        </div>))}
    </div>);
}

const PetitSchema = ({ label, children }) => <svg viewBox="0 0 300 90" role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '6px auto 0', fontSize: 14 }}>{children}</svg>;
const bloc = (x, w, c, l1, l2) => <g><rect x={x} y="18" width={w} height="48" rx="8" fill={c}/><text x={x + w / 2} y="39" textAnchor="middle" fill="#fff" fontWeight="700">{l1}</text><text x={x + w / 2} y="57" textAnchor="middle" fill="#fff">{l2}</text></g>;

const CARTE_EAU = (<>
  <F>P = Qₘ · C · (Tₛ − Tₑ)</F>
  <div>P en W, Qₘ en kg/s, C en J·kg⁻¹·K⁻¹.</div>
  <PetitSchema label="L’eau entre froide, reçoit la puissance P et sort chaude">{bloc(4, 80, '#0369a1', 'eau', 'Tₑ')}<text x="150" y="30" textAnchor="middle" fill="#c2410c" fontWeight="700">+ P</text><path d="M92 46 H206" stroke="#c2410c" strokeWidth="5"/><path d="M200 36 l16 10 -16 10 z" fill="#c2410c"/>{bloc(220, 76, '#dc2626', 'eau', 'Tₛ')}</PetitSchema>
</>);
const CARTE_VAP = (<>
  <F>P = Qₘ · C · (100 − Tₑ) + Qₘ · L</F>
  <div>Pendant la vaporisation, la température reste à 100{NB}°C.</div>
  <PetitSchema label="Deux puissances qui s’ajoutent : chauffer jusqu’à 100 °C puis vaporiser">{bloc(4, 118, '#0369a1', 'chauffer', 'Qₘ·C·ΔT')}<text x="135" y="47" textAnchor="middle" fontWeight="700" fontSize="20" fill="#0f172a">+</text>{bloc(148, 148, '#7c3aed', 'vaporiser', 'Qₘ·L')}</PetitSchema>
</>);
const CARTE_COMB = (<>
  <F><Frac haut="P" bas="η · PCI"/> = débit de combustible</F>
  <div>P en W, PCI en J·m⁻³ (débit en m³/s) ou en J·kg⁻¹ (débit en kg/s).</div>
  <PetitSchema label="La combustion libère plus que ce que l’eau reçoit : le reste part dans les fumées">{bloc(4, 190, '#0369a1', 'reçu par l’eau', 'P')}{bloc(198, 98, '#64748b', 'fumées', 'pertes')}<text x="150" y="84" textAnchor="middle" fill="#0f172a">libéré : débit × PCI</text></PetitSchema>
</>);

const etapes = () => [
  { titre: 'Qui donne de l’énergie à qui ?', texte: 'Une chaudière à gaz chauffe de l’eau. Une paroi métallique sépare la flamme et l’eau.',
    tache: { type: 'qcm', q: 'Que se passe-t-il à travers la paroi ?', options: ['Les gaz très chauds de la combustion cèdent de l’énergie à l’eau', 'L’eau froide cède de l’énergie aux gaz chauds de la flamme', 'La flamme traverse la paroi et se mélange directement à l’eau'], bonne: 0,
      indice: 'Le transfert thermique se fait spontanément du corps chaud vers le corps froid.', expl: 'La chaudière est un échangeur de chaleur : le fluide chaud (les gaz brûlés) et le fluide froid (l’eau) ne se mélangent pas.' } },
  { titre: 'La puissance reçue par l’eau', texte: <>L’eau (C = 4{NB}180 J·kg⁻¹·K⁻¹) entre à <b>20{NB}°C</b>, sort à <b>80{NB}°C</b>, avec un débit <b>Qₘ = 0,500{NB}kg/s</b> (1{NB}800 kg/h). Elle reste liquide.</>,
    tache: { type: 'num', q: 'Puissance P reçue par l’eau, en kW', vrai: R1.P / 1000, tol: 0.02, unite: 'kW', cs: 3, indice: 'P = Qₘ · C · (Tsortie − Tentrée), en W. Puis 1 kW = 1 000 W.',
      pieges: [[R1.P, 'C’est la valeur en watts : divisez par 1 000.'], [0.5 * C_EAU * 80 / 1000, 'L’écart de température est 80 − 20, pas 80.']], expl: `P = 0,500 × 4 180 × 60 = 125 400 W, soit 125 kW.` } },
  { titre: 'Et si l’eau bout ?', retenirTitre: 'Sans changement d’état', retenir: CARTE_EAU, texte: <>La chaudière produit maintenant de la <b>vapeur</b> : l’eau entre à 20{NB}°C et ressort en vapeur à 100{NB}°C (pression atmosphérique).</>,
    tache: { type: 'qcm', q: 'Pendant que l’eau à 100 °C se transforme en vapeur, sa température…', options: ['continue à monter, puisqu’elle reçoit de l’énergie', 'reste égale à 100 °C tant qu’il reste du liquide', 'redescend, car la vaporisation produit du froid'], bonne: 1,
      indice: 'Pensez à une casserole d’eau qui bout sur le feu.', expl: 'L’énergie reçue sert à changer d’état, pas à élever la température.' } },
  { titre: 'Le débit en kg/s', texte: <>Il faut <b>500{NB}kg</b> de vapeur <b>par heure</b>.</>,
    tache: { type: 'num', q: 'Débit massique Qₘ, en kg/s', vrai: R2.qm, tol: 0.02, unite: 'kg/s', cs: 3, indice: '1 h = 3 600 s.', pieges: [[500 * 3600, 'En une seconde il passe moins d’eau qu’en une heure : divisez par 3 600.'], [500 / 60, '1 h = 3 600 s, pas 60 s.']], expl: 'Qₘ = 500 ÷ 3 600 = 0,139 kg/s.' } },
  { titre: 'D’abord chauffer', texte: <>Qₘ = 0,139{NB}kg/s. On commence par chauffer l’eau liquide de 20{NB}°C à 100{NB}°C (C = 4{NB}180 J·kg⁻¹·K⁻¹).</>,
    tache: { type: 'num', q: 'Puissance P₁ pour chauffer l’eau, en kW', vrai: R2.P1 / 1000, tol: 0.02, unite: 'kW', cs: 3, indice: 'P₁ = Qₘ · C · (100 − 20), en W.', pieges: [[R2.P1, 'C’est la valeur en watts : divisez par 1 000.'], [R2.qm * C_EAU * 100 / 1000, 'L’eau part de 20 °C : l’écart est de 80 °C.']], expl: 'P₁ = 0,139 × 4 180 × 80 = 46 400 W, soit 46,4 kW.' } },
  { titre: 'Puis vaporiser', texte: <>Il faut ensuite transformer en vapeur les 0,139{NB}kg d’eau qui passent chaque seconde. L’énergie massique de vaporisation est <b>L = 2,26×10⁶{NB}J·kg⁻¹</b>.</>,
    tache: { type: 'num', q: 'Puissance P₂ pour vaporiser l’eau, en kW', vrai: R2.P2 / 1000, tol: 0.02, unite: 'kW', cs: 3, indice: 'P₂ = Qₘ · L. Pas d’écart de température ici.', pieges: [[R2.P2, 'C’est la valeur en watts : divisez par 1 000.'], [R2.P2 * 80 / 1000, 'La température ne change pas pendant la vaporisation : pas de ΔT.']], expl: 'P₂ = 0,139 × 2,26×10⁶ = 314 000 W, soit 314 kW : presque 7 fois plus que pour chauffer.' } },
  { titre: 'La puissance totale', texte: <>P₁ = 46,4{NB}kW et P₂ = 314{NB}kW.</>,
    tache: { type: 'num', q: 'Puissance P reçue par l’eau, en kW', vrai: R2.P / 1000, tol: 0.02, unite: 'kW', cs: 3, indice: 'Les deux opérations ont lieu : leurs puissances s’ajoutent.', pieges: [[(R2.P2 - R2.P1) / 1000, 'Les deux puissances s’ajoutent.'], [R2.P2 / 1000, 'Le chauffage de l’eau liquide est oublié.']], expl: 'P = 46,4 + 314 = 360 kW.' } },
  { titre: 'Le gaz et ses pertes', retenirTitre: 'Avec vaporisation', retenir: CARTE_VAP, texte: <>L’eau reçoit P = 360{NB}kW. Mais une partie de l’énergie de la combustion part avec les fumées. Le <b>rendement</b> de la chaudière est <b>η = 90{NB}%</b> : c’est la part reçue par l’eau.</>,
    tache: { type: 'num', q: 'Puissance libérée par la combustion, en kW', vrai: R2.Pcomb / 1000, tol: 0.02, unite: 'kW', cs: 3, indice: 'η = P reçue ÷ P de combustion. La combustion doit libérer plus que ce que l’eau reçoit.', pieges: [[R2.P * 0.9 / 1000, 'Il faut libérer plus que 360 kW : on divise par 0,90, on ne multiplie pas.']], expl: '360 ÷ 0,90 = 400 kW.' } },
  { titre: 'Le pouvoir calorifique', texte: <>Le gaz naturel a un <b>pouvoir calorifique inférieur</b> <b>PCI = 36×10⁶{NB}J·m⁻³</b>.</>,
    tache: { type: 'qcm', q: 'Que signifie ce nombre ?', options: ['La chaudière consomme 36×10⁶ m³ de gaz à chaque seconde', 'La combustion complète de 1 m³ de gaz libère 36×10⁶ J', 'Il faut fournir 36×10⁶ J pour faire brûler 1 m³ de gaz'], bonne: 1,
      indice: 'Regardez l’unité : des joules par mètre cube.', expl: '« Inférieur » : l’eau produite par la combustion reste à l’état de vapeur dans les fumées.' } },
  { titre: 'Le débit de gaz', texte: <>La combustion doit libérer 400{NB}kW et PCI = 36×10⁶{NB}J·m⁻³.</>,
    tache: { type: 'num', q: 'Débit de gaz, en m³ par heure', vrai: R2.qh, tol: 0.03, unite: 'm³/h', cs: 2, indice: 'Volume par seconde = puissance (W) ÷ PCI (J·m⁻³). Puis × 3 600.', pieges: [[R2.q, 'C’est le débit par seconde : multipliez par 3 600.'], [R2.P / 36e6 * 3600, 'Utilisez la puissance de combustion (400 kW), pas celle reçue par l’eau.'], [R2.qh / 1000, 'La puissance doit être en watts : 400 kW = 400 000 W.']], expl: '400 000 ÷ 36×10⁶ = 0,0111 m³/s, soit 40 m³ par heure.' } },
  { titre: 'Une chaudière encrassée', texte: <>La paroi s’encrasse : le rendement tombe à 80{NB}%. L’usine a toujours besoin de la même quantité de vapeur.</>,
    tache: { type: 'qcm', q: 'Que devient le débit de gaz ?', options: ['Il diminue, puisque le rendement diminue', 'Il ne change pas, puisque la vapeur est la même', 'Il augmente, car les pertes sont plus grandes'], bonne: 2,
      indice: 'Débit = P ÷ (η × PCI) : que se passe-t-il quand η diminue ?', expl: 'Il faut 45 m³/h au lieu de 40 m³/h.' } },
  { titre: 'Le bilan', retenirTitre: 'Débit de combustible', retenir: CARTE_COMB, texte: <>La méthode tient en trois temps : la puissance reçue par l’eau (avec ou sans vaporisation), la puissance de combustion (rendement), puis le débit (PCI). Essayez l’exploration libre, puis les défis.</> },
];

const tire = l => l[Math.floor(Math.random() * l.length)];
function nouveauDefi(type) {
  const vapeur = type === 'vapeur';
  const p = { qmh: tire([300, 600, 800, 1200, 1500, 2000]), te: tire([10, 15, 20, 40]), ts: tire([60, 70, 80, 90]), vapeur, eta: tire([0.85, 0.9, 0.92]), comb: tire(['gaz', 'fioul']) };
  return { type, p, r: chaudiere(p), rep: '', vu: false };
}

export function SimulationChaudiere() {
  const [mode, setMode] = useState(() => modeOuverture('chaudiere-guide-v1'));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant('chaudiere-guide-v1', { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [p, setP] = useState(CHAUFFE);
  const [defi, setDefi] = useState(null);
  const [suiviEau, noterEau] = useCompteurDefi(), [suiviVap, noterVap] = useCompteurDefi();
  const [hypo, setHypo] = useState(false);
  const maj = v => setP(x => ({ ...x, ...v }));
  const changerMode = m => { if (m === 'defi' && !defi) setDefi(nouveauDefi('eau')); setMode(m); };
  if (mode === 'defi' && !defi) setDefi(nouveauDefi('eau'));
  const k = guide.etape || 0;

  const hypotheses = (
    <Section titre="Hypothèses de travail" ouvert={hypo} onBascule={() => setHypo(!hypo)}>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Régime permanent : le débit d’eau et les températures ne changent pas au cours du temps.</li>
        <li>Eau : C = 4{NB}180 J·kg⁻¹·K⁻¹, considérée comme constante ; L = 2,26×10⁶ J·kg⁻¹ à 100{NB}°C et à la pression atmosphérique. Les chaudières industrielles travaillent souvent sous pression : la température d’ébullition et L sont alors différentes.</li>
        <li>La vapeur sort à 100{NB}°C (elle n’est pas surchauffée).</li>
        <li>PCI : valeurs usuelles ; elles varient avec la composition du combustible.</li>
        <li>Toutes les pertes sont regroupées dans le rendement η, donné.</li>
      </ul>
    </Section>);

  let gauche, droite;
  if (mode === 'guide') {
    const vap = k >= 2, ps = vap ? VAPEUR : CHAUFFE;
    gauche = (<div style={styleBoite}><Scene p={ps} r={vap ? R2 : R1} recu={k >= 1} combustible={true} pertes={k >= 7} sortieConnue={true}/></div>);
    droite = <CarteParcours etapes={etapes()} etat={guide} setEtat={setGuide} fin={<button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}>Explorer librement ▶</button>}/>;
  } else if (mode === 'explore') {
    const r = chaudiere(p), comb = COMBUSTIBLES[p.comb];
    gauche = (<>
      <div style={styleBoite}><Scene p={p} r={r}/></div>
      <Chips items={[['Reçu par l’eau', kW(r.P), '#c2410c'], ['Libéré par la combustion', kW(r.Pcomb)], [`${comb.nom} par heure`, `${cs3(r.qh)}${NB}${comb.unite}`, '#854d0e']]}/>
    </>);
    droite = (<div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ ...styleBoite, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Seg label="La chaudière produit" valeur={p.vapeur} onChange={v => maj({ vapeur: v })} options={[[false, 'de l’eau chaude'], [true, 'de la vapeur']]}/>
        <Curseur nom="Débit d’eau" valeur={p.qmh} onChange={v => maj({ qmh: v })} min={100} max={3000} pas={100} unite="kg/h"/>
        <Curseur nom="Température d’entrée" valeur={p.te} onChange={v => maj({ te: v })} min={5} max={60} pas={5} unite="°C"/>
        {!p.vapeur && <Curseur nom="Température de sortie" valeur={p.ts} onChange={v => maj({ ts: v })} min={65} max={95} pas={5} unite="°C"/>}
        <Seg label="Combustible" valeur={p.comb} onChange={v => maj({ comb: v })} options={Object.entries(COMBUSTIBLES).map(([c, v]) => [c, v.nom])}/>
        <Curseur nom="Rendement" valeur={Math.round(p.eta * 100)} onChange={v => maj({ eta: v / 100 })} min={60} max={95} pas={1} unite="%"/>
        <LigneMesure nom={`PCI (${comb.nom.toLowerCase()})`} valeur={`${fr(comb.pci / 1e6, comb.pci % 1e6 ? 1 : 0)}×10⁶${NB}J·${comb.unite === 'm³' ? 'm⁻³' : 'kg⁻¹'}`}/>
      </div>
      <Barres r={r}/>
      <ARetenir sansFiche><F>P = Qₘ · C · ΔT (+ Qₘ · L)</F><F>débit = <Frac haut="P" bas="η · PCI"/></F></ARetenir>
    </div>);
  } else if (defi) {
    const { p: d, r, type } = defi, comb = COMBUSTIBLES[d.comb];
    const x = lireNombre(defi.rep), juste = proche(x, r.qh, 0.05);
    const noter = type === 'eau' ? noterEau : noterVap;
    const diag = !isFinite(x) ? 'Entrez une valeur numérique.' : proche(x, r.qh / 3600, 0.08) ? 'C’est le débit par seconde : on le demande par heure.' : proche(x, r.qh * d.eta * d.eta, 0.04) || proche(x, r.qh * d.eta, 0.04) ? 'Vérifiez le rendement : il faut diviser la puissance reçue par η.' : d.vapeur && proche(x, r.qh * r.P2 / r.P, 0.06) ? 'Le chauffage de l’eau jusqu’à 100 °C est oublié.' : x > r.qh ? 'Trop grand : reprenez la puissance reçue par l’eau, puis les unités.' : 'Trop petit : reprenez la puissance reçue par l’eau, puis les unités.';
    gauche = (<div style={styleBoite}><Scene p={d} r={r} combustible={true}/></div>);
    droite = (<div style={{ ...styleBoite, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Seg label="Défi" valeur={type} onChange={v => setDefi(nouveauDefi(v))} options={[['eau', 'Eau chaude'], ['vapeur', 'Vapeur']]}/>
      <div style={{ fontSize: 15, color: KIT.txt, lineHeight: 1.6 }}>
        Une chaudière au {comb.nom.toLowerCase()} {d.vapeur ? <>transforme <b>{fr(d.qmh)}{NB}kg/h</b> d’eau prise à <b>{d.te}{NB}°C</b> en vapeur à 100{NB}°C.</> : <>chauffe <b>{fr(d.qmh)}{NB}kg/h</b> d’eau de <b>{d.te}{NB}°C</b> à <b>{d.ts}{NB}°C</b>.</>}
        <br/>Rendement : <b>{Math.round(d.eta * 100)}{NB}%</b>. PCI = <b>{fr(comb.pci / 1e6, comb.pci % 1e6 ? 1 : 0)}×10⁶{NB}J·{comb.unite === 'm³' ? 'm⁻³' : 'kg⁻¹'}</b>. C = 4{NB}180 J·kg⁻¹·K⁻¹{d.vapeur && <> ; L = 2,26×10⁶{NB}J·kg⁻¹</>}.
      </div>
      <label style={{ fontSize: 15, fontWeight: 700, color: KIT.txt }}>Combien de {comb.unite === 'm³' ? 'm³ de gaz' : 'kg de fioul'} par heure ?
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
          <input value={defi.rep} onChange={e => setDefi({ ...defi, rep: e.target.value, vu: false })} onKeyDown={e => { if (e.key === 'Enter') { setDefi({ ...defi, vu: true }); noter(juste); } }} inputMode="decimal" style={{ width: 130, fontSize: 16, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${KIT.bord}` }}/>
          <span style={{ fontWeight: 400 }}>{comb.unite}/h</span>
        </div>
      </label>
      {!(defi.vu && juste) && <IndiceDefi>{avecIndices(d.vapeur ? 'Qₘ en kg/s, puis P = Qₘ·C·(100 − Tₑ) + Qₘ·L, puis débit = P ÷ (η × PCI), et × 3 600.' : 'Qₘ en kg/s, puis P = Qₘ·C·(Tₛ − Tₑ), puis débit = P ÷ (η × PCI), et × 3 600.')}</IndiceDefi>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => { setDefi({ ...defi, vu: true }); noter(juste); }} style={styleBouton(true, '#16a34a')}>✓ Vérifier</button>
        <button onClick={() => setDefi(nouveauDefi(type))} style={styleBouton(false)}>Nouveau tirage</button>
      </div>
      <div role="status" aria-live="polite" style={{ fontSize: 14, lineHeight: 1.6 }}>
        {defi.vu && juste && <div style={{ color: '#15803d', fontWeight: 700 }}>Juste : {cs3(r.qh)}{NB}{comb.unite} par heure (P reçue = {kW(r.P)}).</div>}
        {defi.vu && !juste && <>
          <div style={{ color: '#b91c1c', fontWeight: 700 }}>Pas encore. <span style={{ fontWeight: 400, color: KIT.txt }}>{diag}</span></div>
          {isFinite(x) && <details><summary style={{ cursor: 'pointer', color: KIT.txt2 }}>Voir la correction</summary>
            <ol style={{ margin: '4px 0', paddingLeft: 20 }}>
              <li>Qₘ = {fr(d.qmh)} ÷ 3 600 = {cs3(r.qm)} kg/s</li>
              <li>Puissance reçue : {d.vapeur ? `${kW(r.P1)} + ${kW(r.P2)} = ` : ''}{kW(r.P)}</li>
              <li>Combustion : {kW(r.P)} ÷ {fr(d.eta, 2)} = {kW(r.Pcomb)}</li>
              <li>Débit : {cs3(r.qh)} {comb.unite} par heure</li>
            </ol></details>}
        </>}
      </div>
      <SuiviDefi cle={`${SIM_ID}:defi.${type}`} etat={type === 'eau' ? suiviEau : suiviVap}/>
    </div>);
  }

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}><StyleAnim/>
      <style>{`.ch-grille { display: grid; gap: 12px; align-items: start; grid-template-columns: minmax(0, 1fr) minmax(300px, 1fr); margin-bottom: 12px; } @media (max-width: 800px) { .ch-grille { grid-template-columns: minmax(0, 1fr); } }`}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Chaudière : combien de combustible ?</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div className="ch-grille"><div>{gauche}</div><div>{droite}</div></div>
      {mode === 'explore' && hypotheses}
      {mode !== 'explore' && (mode === 'defi' || (guide.etape || 0) >= 11) && hypotheses}
    </div>
  );
}
