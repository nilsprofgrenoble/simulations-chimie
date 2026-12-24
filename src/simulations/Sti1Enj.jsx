import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1EnjModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneUsages, SceneFlux, SceneChaine2, SceneEchelle, SceneDuree, CarteFormes, CartePuissances, CarteDuree, CarteConversions, CarteRendement } from "./Sti1EnjScenes";

// ====================================================
// SIM 495 — « L'énergie : formes, chaînes et rendement » (1re STI2D).
//  Capacités et modèle : en-tête de sti1EnjModele.js. Fil : les formes autour de nous, les sources, les puissances,
//  l'énergie consommée ou stockée, les conversions, la conservation, le rendement d'une chaîne.
//  Notations : E (énergie, Wh ou J), P (puissance, W), Δt (durée, h ou s), η (rendement, sans unité ou en %).
// ====================================================
const { NB, nbf, CONVERTISSEURS, TYPES, APPAREILS, PUISSANCES, ORDRES, puissanceTexte } = M;
const SIM_ID = 495, CLE = 'sti1-enj-p1';
declarerDefis(SIM_ID, [['energie', 'Énergie consommée'], ['rendement', 'Rendement'], ['conversion', 'Type de conversion'], ['ordre', 'Ordre de grandeur']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>P</mi><mo>×</mo><mi>Δt</mi></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><mtext>énergie utile</mtext><mtext>énergie reçue</mtext></mfrac></Formule>;
const F_DT = <Formule><mi>Δt</mi><mo>=</mo><mfrac><mi>E</mi><mi>P</mi></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-enj) { max-height: 46vh; } [data-scene-haut] .sp-enj svg { max-height: 40vh; } }';

export function SimulationEnergieSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi(), [suiviO, noterO] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [vusG, setVusG] = useState([]);
  const t = useHorloge(enGuide, `guide${guide.etape}`, 1.2);
  const toucher = k => setVusG(v => (v.includes(k) ? v : [...v, k]));
  const ETAPES = [
    { id: 'formes', titre: 'L’énergie autour de nous',
      texte: <>L’énergie se présente sous différentes <strong>formes</strong>. Touchez au moins quatre objets pour voir la leur.</>,
      tache: { type: 'action', ok: vusG.length >= 4, consigne: vusG.length >= 4 ? 'Rayonnante, thermique, cinétique, potentielle, chimique, nucléaire.' : `Objets touchés : ${vusG.length} sur 4 au moins.` } },
    { id: 'source', titre: 'Source ou forme ?',
      texte: <>Une éolienne tourne grâce au vent.</>,
      tache: { type: 'qcm', q: 'Le vent est :', ordreFixe: true, bonne: 1,
        options: ['une forme d’énergie électrique', 'une source d’énergie', 'un convertisseur'],
        expl: 'Le vent est la source. La forme d’énergie qu’il transporte est l’énergie cinétique, liée à son mouvement.', indice: 'La source est ce qui fournit l’énergie.' } },
    { id: 'renouvelable', titre: 'Renouvelable ou non ?',
      retenirTitre: 'Formes et sources', retenir: <CarteFormes/>,
      texte: <>Certaines ressources se reconstituent vite, d’autres mettent des millions d’années.</>,
      tache: { type: 'qcm', q: 'Quelle ressource est renouvelable ?', ordreFixe: true, bonne: 2,
        options: ['l’uranium des centrales', 'le gaz naturel', 'le rayonnement solaire'],
        expl: 'Le Soleil fournit sans cesse de l’énergie. L’uranium et le gaz existent en quantité limitée.', indice: 'Elle se renouvelle à l’échelle d’une vie humaine.' } },
    { id: 'puissances', titre: 'Des puissances très différentes',
      texte: <>La <strong>puissance</strong> P, en watts (W), dit à quelle vitesse l’énergie est transférée. L’échelle va de dix en dix.</>,
      tache: { type: 'qcm', q: 'Quelle est la puissance électrique d’un réacteur nucléaire ?', ordreFixe: true, bonne: 1,
        options: ['environ 1 kW', 'environ 1 GW', 'environ 1 MW'],
        expl: 'Un réacteur fournit environ 1 GW, soit un million de kilowatts : de quoi alimenter des centaines de milliers de foyers.', indice: 'Bien plus qu’une grande éolienne (quelques MW).' } },
    { id: 'energie', titre: 'Puissance, durée, énergie',
      retenirTitre: 'Les puissances', retenir: <CartePuissances/>,
      texte: <>Un radiateur de <strong>P = 2{NB}000{NB}W</strong> fonctionne pendant <strong>Δt = 3{NB}h</strong>.{F_E}</>,
      tache: { type: 'num', q: 'Énergie E consommée', unite: 'kWh', vrai: 6, tol: 0.02, affiche: v => nbf(v), aide: 'Passez la puissance en kilowatts.',
        calcul: () => ['E = P × Δt', 'E = 2 kW × 3 h = 6 kWh'], pieges: [[6000, '6 000, c’est en Wh. En kWh, divisez par 1 000.'], [0.67, 'Il faut multiplier la puissance par la durée.']],
        expl: 'C’est l’unité de la facture d’électricité.', indice: '2 000 W = 2 kW.' } },
    { id: 'stock', titre: 'L’énergie stockée',
      texte: <>La batterie d’un vélo électrique stocke <strong>E = 500{NB}Wh</strong>. Le moteur demande <strong>P = 250{NB}W</strong>.{F_DT}</>,
      tache: { type: 'num', q: 'Durée Δt de fonctionnement', unite: 'h', vrai: 2, tol: 0.02, affiche: v => nbf(v), aide: 'Divisez l’énergie par la puissance.',
        calcul: () => ['Δt = frac(E|P)', 'Δt = frac(500 Wh|250 W) = 2 h'], pieges: [[125000, 'Il faut diviser, pas multiplier.'], [0.5, 'L’énergie va en haut de la fraction.']],
        expl: 'Une batterie stocke l’énergie sous forme chimique.', indice: 'Partez de E = P × Δt.' } },
    { id: 'conversion', titre: 'Changer de forme',
      retenirTitre: 'Énergie et puissance', retenir: <CarteDuree/>,
      texte: <>Un <strong>convertisseur</strong> change la forme de l’énergie. Voici un panneau sur un toit.</>,
      tache: { type: 'qcm', q: 'Quelle conversion réalise-t-il ?', ordreFixe: true, bonne: 0,
        options: ['photoélectrique', 'électromécanique', 'électrochimique'],
        expl: 'Il reçoit de l’énergie rayonnante et fournit de l’énergie électrique.', indice: '« Photo » veut dire lumière.' } },
    { id: 'chaine', titre: 'La chaîne énergétique',
      texte: <>Dans une chaîne, on distingue la <strong>source</strong>, le <strong>convertisseur</strong> et les <strong>formes</strong> d’énergie.</>,
      tache: { type: 'qcm', q: 'Pour une voiture à essence, quel est le convertisseur ?', ordreFixe: true, bonne: 1,
        options: ['le pétrole du carburant', 'le moteur à essence', 'l’énergie mécanique'],
        expl: 'Le moteur convertit l’énergie chimique du carburant en énergie mécanique. C’est une machine thermique : conversion thermodynamique.', indice: 'C’est l’objet qui transforme l’énergie.' } },
    { id: 'conservation', titre: 'Où passe la différence ?',
      retenirTitre: 'Les conversions', retenir: <CarteConversions/>,
      texte: <>Un moteur électrique reçoit <strong>1{NB}000{NB}W</strong> et fournit <strong>900{NB}W</strong> mécaniques.</>,
      tache: { type: 'qcm', q: 'Que deviennent les 100 W restants ?', ordreFixe: true, bonne: 2,
        options: ['Ils disparaissent', 'Ils restent stockés dans les fils du moteur', 'Ils chauffent le moteur et l’air'],
        expl: 'L’énergie ne disparaît jamais : pour un système isolé, elle se conserve. Une partie est seulement transférée en chaleur, inutile ici.', indice: 'Touchez un moteur après usage.' } },
    { id: 'rendement', titre: 'Le rendement',
      texte: <>Un panneau reçoit <strong>1{NB}000{NB}W</strong> du Soleil et fournit <strong>200{NB}W</strong> électriques.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement η, en %', unite: '%', vrai: 20, tol: 0.02, affiche: v => nbf(v), aide: 'Utile divisé par reçu, puis en pourcentage.',
        calcul: () => ['η = frac(200 W|1 000 W) = 0,20', 'soit 20 %'], pieges: [[0.2, 'C’est juste en nombre : écrivez-le en pourcentage.'], [500, 'L’énergie utile va en haut.']],
        expl: 'Un rendement est toujours inférieur à 100 %.', indice: '0,20 s’écrit 20 %.' } },
    { id: 'global', titre: 'Deux convertisseurs à la suite',
      retenirTitre: 'Conservation et rendement', retenir: <CarteRendement/>,
      texte: <>Une batterie (η = <strong>0,9</strong>) alimente un moteur (η = <strong>0,8</strong>). Le rendement global est le <strong>produit</strong> des rendements.</>,
      tache: { type: 'num', q: 'Rendement global, en %', unite: '%', vrai: 72, tol: 0.02, affiche: v => nbf(v), aide: 'Multipliez les deux rendements.',
        calcul: () => ['η = 0,9 × 0,8 = 0,72', 'soit 72 %'], pieges: [[170, 'On multiplie les rendements, on ne les ajoute pas.'], [85, 'On multiplie les rendements, on ne fait pas la moyenne.']],
        expl: 'Chaque conversion fait perdre une part : une chaîne longue a un rendement plus faible.', indice: '0,9 × 0,8.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>une source fournit de l’énergie sous une forme{NB};</li><li>E = P × Δt{NB};</li><li>un convertisseur change la forme{NB};</li><li>l’énergie se conserve, le rendement est inférieur à 1.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : essayez les convertisseurs, les puissances et les durées.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-enj"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'formes') return boite(<SceneUsages vus={vusG} onSel={toucher} etroit={etroit}/>);
    if (idE === 'source') return boite(<SceneFlux k="eolienne" chiffres={false} formes={false} pertes={false} t={t} etroit={etroit}/>);
    if (idE === 'renouvelable') return boite(<SceneFlux k="panneau" chiffres={false} formes={reussi} pertes={false} t={t} etroit={etroit}/>);
    if (idE === 'puissances') return boite(<SceneEchelle cache={reussi ? [] : ['reacteur']} etroit={etroit}/>);
    if (idE === 'energie') return boite(<SceneDuree k="radiateur" nom="radiateur" P={2000} h={3} revele={reussi} t={t} etroit={etroit}/>);
    if (idE === 'stock') return boite(<SceneDuree k="velo" nom="vélo électrique" P={250} h={2} revele={reussi} chercheH t={t} etroit={etroit}/>);
    if (idE === 'conversion') return boite(<SceneFlux k="panneau" chiffres={false} formes={reussi} pertes={false} t={t} etroit={etroit}/>);
    if (idE === 'chaine') return boite(<SceneFlux k="essence" chiffres={false} nom={reussi} pertes={false} t={t} etroit={etroit}/>);
    if (idE === 'conservation') return boite(<SceneFlux k="moteur" chiffres={reussi} pertes={reussi} t={t} etroit={etroit}/>);
    if (idE === 'rendement') return boite(<SceneFlux k="panneau" t={t} etroit={etroit}/>);
    if (idE === 'global') return boite(<SceneChaine2 revele={reussi} etroit={etroit}/>);
    return <SceneFlux k="moteur" t={t} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('chaine'), [k, setK] = useState('panneau'), [Pin, setPin] = useState(1000), [selP, setSelP] = useState('radiateur'), [app, setApp] = useState('radiateur'), [h, setH] = useState(3);
  const tx = useHorloge(enExplore, `ex${vue}${k}${app}`, 1.2);
  const c = CONVERTISSEURS[k], b = M.bilan(k, Pin), a = APPAREILS.find(x => x[0] === app), pS = PUISSANCES.find(x => x.id === selP);
  const puce = (n, v, col) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15, fontWeight: 700, color: col || KIT.txt }}>{v}</div></div>;
  const grille = x => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{x}</div>;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['chaine', 'Convertir'], ['puissances', 'Puissances'], ['duree', 'Consommer']]} onChange={setVue}/></div>
      {vue === 'chaine' && <div className="en-ex">
        <div className="en-col"><div><SceneFlux k={k} Pin={Pin} t={tx} etroit={etroit}/></div></div>
        <div className="en-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Convertisseur<select value={k} onChange={ev => setK(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(CONVERTISSEURS).map(([id, x]) => <option key={id} value={id}>{x.nom}</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Puissance reçue : {nbf(Pin, 0)}{NB}W<input type="range" min="100" max="2000" step="100" value={Pin} onChange={ev => setPin(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>
          {grille([puce('source', c.source), puce('conversion', c.type, BLEU), puce('rendement usuel', `${nbf(c.eta * 100, 0)}${NB}%`, VERT), puce('pertes', `${nbf(b.pertes, 0)}${NB}W`, '#dc2626')])}
          <div style={lbl}>{c.renouvelable === null ? 'Elle redonne de l’énergie fournie auparavant : la ressource dépend de la façon dont on l’a produite.' : c.renouvelable ? 'Ressource renouvelable.' : 'Ressource non renouvelable.'}</div>
        </div>
      </div>}
      {vue === 'puissances' && <div className="en-ex">
        <div className="en-col"><div><SceneEchelle sel={selP} onSel={setSelP} etroit={etroit}/></div></div>
        <div className="en-col">
          <div style={lbl}>Touchez un appareil sur l’échelle.</div>
          {grille([puce('appareil', pS.nom), puce('secteur', pS.secteur), puce('puissance', puissanceTexte(pS.P), ORANGE), puce('énergie en 1 h', pS.P >= 1e6 ? `${nbf(pS.P / 1e6)}${NB}MWh` : pS.P >= 1e3 ? `${nbf(pS.P / 1e3)}${NB}kWh` : `${nbf(pS.P)}${NB}Wh`)])}
        </div>
      </div>}
      {vue === 'duree' && <div className="en-ex">
        <div className="en-col"><div><SceneDuree k={app} nom={a[1].split(' (')[0].toLowerCase()} P={a[2]} h={h} t={tx} etroit={etroit}/></div></div>
        <div className="en-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Appareil<select value={app} onChange={ev => setApp(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{APPAREILS.map(([id, n, P]) => <option key={id} value={id}>{n} ({puissanceTexte(P)})</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Durée : {h}{NB}h<input type="range" min="1" max="24" step="1" value={h} onChange={ev => setH(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>
          {grille([puce('énergie', `${nbf(a[2] * h / 1000, 3)}${NB}kWh`, ORANGE), puce('soit', `${nbf(M.enJoules(a[2] * h) / 1e6, 2)}${NB}MJ`)])}
          <div style={lbl}>Une batterie de vélo de 500{NB}Wh alimenterait cet appareil pendant {nbf(M.duree(500, a[2]), 2)}{NB}h.</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('energie');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const juger = (ok, msg) => { setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ energie: noterE, rendement: noterR, conversion: noterC, ordre: noterO })[d.genre](ok); };
  const verifier = () => {
    const x = lireNombre(defi.n);
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    const ok = Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    juger(ok, ok ? 'Juste.' : d.genre === 'energie' ? 'Passez la puissance en kW, puis multipliez par la durée.' : 'Divisez la puissance utile par la puissance reçue, puis écrivez en pourcentage.');
  };
  const saisie = d && (d.genre === 'energie' || d.genre === 'rendement');
  const boutonsChoix = (liste, noms, juste, msg) => <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>{liste.map(v => <button key={v} type="button" onClick={() => juger(juste(v), juste(v) ? 'Juste.' : msg)} style={{ ...styleBouton(true, BLEU), minWidth: 120 }}>{noms(v)}</button>)}</div>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['energie', 'Énergie'], ['rendement', 'Rendement'], ['conversion', 'Conversion'], ['ordre', 'Puissance']].map(([g, n]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{n}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi</div>
    {d.genre === 'energie' && <div style={lbl}>Un appareil de <strong>{nbf(d.P)}{NB}W</strong> fonctionne pendant <strong>{d.h}{NB}h</strong>. Quelle énergie consomme-t-il, en kWh ?</div>}
    {d.genre === 'rendement' && <div style={lbl}>Un convertisseur reçoit <strong>{nbf(d.recue)}{NB}W</strong> et fournit <strong>{nbf(d.utile)}{NB}W</strong> utiles. Quel est son rendement, en % ?</div>}
    {d.genre === 'conversion' && <><div style={lbl}>Quelle conversion réalise : <strong>{CONVERTISSEURS[d.k].nom}</strong> ?</div>{boutonsChoix(TYPES, v => v, v => v === d.vrai, 'Cherchez la forme d’énergie à l’entrée et à la sortie.')}</>}
    {d.genre === 'ordre' && <><div style={lbl}>Quel est l’ordre de grandeur de la puissance : <strong>{PUISSANCES.find(x => x.id === d.id).nom}</strong> ?</div>{boutonsChoix(ORDRES, v => puissanceTexte(v), v => v === d.vrai, 'Comparez avec un appareil que vous connaissez.')}</>}
    {saisie && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.genre === 'energie' ? 'kWh' : '%'}</span></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ energie: <>{F_E}1 kW = 1 000 W.</>, rendement: <>{F_ETA}</>, conversion: <>« Photo » : lumière. « Électromécanique » : mouvement et électricité. « Électrochimique » : réaction chimique et électricité. « Thermodynamique » : moteur qui brûle un combustible.</>, ordre: <>Une ampoule : 10 W. Un radiateur : quelques kW. Un réacteur : 1 GW.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {saisie && <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={saisie && defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}>
      {d.genre === 'energie' && <div>E = {nbf(d.P / 1000)} kW × {d.h} h = {nbf(d.vrai)} kWh</div>}
      {d.genre === 'rendement' && <div>η = {nbf(d.utile)} W divisé par {nbf(d.recue)} W = {nbf(d.vrai / 100)}, soit {nbf(d.vrai)}{NB}%</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'energie') return <SceneDuree k="radiateur" nom="appareil" P={d.P} h={d.h} revele={gagne} etroit={etroit}/>;
    if (d.genre === 'rendement') return <SceneFlux k="moteur" eta={d.utile / d.recue} Pin={d.recue} nom={false} formes={false} etroit={etroit}/>;
    if (d.genre === 'conversion') return <SceneFlux k={d.k} chiffres={false} formes={gagne} pertes={false} etroit={etroit}/>;
    return <SceneEchelle liste={gagne ? [d.id] : []} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Rendements</strong> : ordres de grandeur usuels. Ils changent d’un modèle à l’autre et selon l’usage.</li>
      <li><strong>Puissances</strong> : ordres de grandeur ; une éolienne ne fournit sa puissance maximale qu’avec assez de vent.</li>
      <li><strong>Pertes</strong> : représentées en chaleur ; une partie peut aussi être du bruit ou du rayonnement.</li>
      <li><strong>Chaîne</strong> : on suppose que toute la puissance utile du premier convertisseur est reçue par le second.</li>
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
        .en-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .en-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .en-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .en-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .en-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .en-ex > *, .en-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>L’énergie : formes, chaînes et rendement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>D’où vient l’énergie, sous quelle forme, et quelle part est vraiment utile ?</div>
      {!enExplore && <div className="en-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ energie: suiviE, rendement: suiviR, conversion: suiviC, ordre: suiviO }[d.genre]}/></div> : <div/>}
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
            <li>Quel convertisseur perd le moins d’énergie ? Lequel en perd le plus ?</li>
            <li>Quelles sources sont renouvelables ?</li>
            <li>Combien d’ampoules à DEL valent un radiateur ?</li>
            <li>Combien de temps faut-il à une box pour consommer autant qu’un radiateur en 1 h ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_E}{F_ETA}<ul style={ULS}><li>L’énergie se conserve.</li><li>Une ressource renouvelable se reconstitue vite.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
