import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE, VoirCorrection } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./idt1Modele";
import { Tubes, BanqueTests, Chauffage, Pesee, CarteTest, CarteTemoin, CarteEbullition, CarteMasseVol } from "./Idt1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 413 — « Identifier une espèce : tests d'ions, témoins, température d'ébullition et masse volumique » (première STL, SPCL, Chimie et développement durable, Analyses physico-chimiques).
//  Parcours 1 « Tests d'ions et témoins » : banque de données, tests par précipitation, conclusion, témoin négatif et témoin positif, limite de détection.
//  Parcours 2 « Température d'ébullition et masse volumique » : palier d'ébullition, candidats d'une table, pesée d'un volume connu, ρ = m/V, identification.
//  Capacités visées (jamais affichées) : « Tests d'identification, témoin » et « Propriétés physiques d'espèces chimiques » du programme de SPCL de 1STL (annexe 4).
//  Notions de la séquence 4 du Moodle « CDD 1ère » de Montpellier, sans ses situations, espèces ni valeurs (liste interdite : claude/suivi_voieB_1STL.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 413, CLES = ['idt1-guide-p1', 'idt1-guide-p2'];
declarerDefis(SIM_ID, [['eau', 'Quels ions dans cette eau ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const TROIS = ['ag', 'ba', 'oh'];
// Parcours 2 : liquide inconnu = butanone ; palier lu à 79,5 °C ; pesée avec une fiole jaugée de 10,0 mL
const INC = M.liquide('butanone'), DEC = -0.5, TEB_LU = INC.teb + DEC;
const M_VIDE = 16.48, M_PLEINE = 24.53, RHO = (M_PLEINE - M_VIDE) / 10.0;

function TableLiquides({ marque = null }) {
  const td = { padding: '4px 6px', borderTop: `1px solid ${KIT.bord}`, fontSize: 14, textAlign: 'center' };
  return <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 460, margin: '6px auto', background: '#fff' }}>
    <caption style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, padding: 4 }}>Table : température d’ébullition (sous 1 bar) et masse volumique (20 °C)</caption>
    <thead><tr style={{ background: '#f1f5f9' }}><th style={{ ...td, textAlign: 'left' }}>liquide</th><th style={td}>θ<sub>éb</sub> (°C)</th><th style={td}>ρ (g/mL)</th></tr></thead>
    <tbody>{M.LIQUIDES.map(l => <tr key={l.id} style={{ background: marque && marque(l) ? '#fef3c7' : undefined }}><td style={{ ...td, textAlign: 'left', fontWeight: 700 }}>{l.nom}</td><td style={td}>{l.teb}</td><td style={td}>{nb(l.rho, 3)}</td></tr>)}</tbody>
  </table></div>;
}
function Resultats({ sol, faits }) {
  const td = { padding: '4px 6px', borderTop: `1px solid ${KIT.bord}`, fontSize: 14 };
  return <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 460, margin: '6px auto', background: '#fff' }}>
    <caption style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, padding: 4 }}>Mes observations</caption>
    <tbody>{TROIS.concat(['ox']).filter(r => faits.includes(r)).map(r => { const p = M.tester(sol, r); return <tr key={r}><td style={{ ...td, fontWeight: 700 }}>{M.reactif(r).nom}</td><td style={td}>{p.length ? p.map(x => x.obs).join(' ; ') : 'aucun précipité'}</td></tr>; })}</tbody></table>;
}

// ---------- exploration ----------
function Exploration() {
  const [ech, setEch] = useState('robinet'), [tem, setTem] = useState('nacl'), [reac, setReac] = useState('ag'), [ajoute, setAjoute] = useState(false), [touche, setTouche] = useState(false);
  const [liq, setLiq] = useState('ethanol'), [t, setT] = useState(300), [ouv, setOuv] = useState({ tests: true, phys: false });
  const act = f => { f(); setTouche(true); };
  const L = M.liquide(liq), pts = M.chauffage(L).filter(([u]) => u <= t);
  return (
    <div className="idt1-ex">
      <div style={{ ...styleBoite, padding: 6 }}>
        <Tubes reac={ajoute ? reac : null} tubes={[{ sol: ech, titre: 'échantillon', sousTitre: M.solution(ech).nom.split(' (')[0].slice(0, 22) }, { sol: 'eau', titre: 'témoin −', sousTitre: 'eau distillée' }, { sol: tem, titre: 'témoin +', sousTitre: M.solution(tem).nom.slice(0, 22) }]} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '6px 8px' }}>
          <span style={{ fontSize: 13.5, color: KIT.txt2, flex: '1 1 100%' }}>{touche ? 'Changez d’échantillon, de réactif ou de témoin, puis ajoutez le réactif.' : <><span className="idt1-pulse" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#ea580c', marginRight: 6 }} />Ajoutez quelques gouttes de réactif dans les trois tubes.</>}</span>
          <button onClick={() => act(() => setAjoute(true))} disabled={ajoute} style={stylePetitBouton(false, '#15803d')}>Ajouter quelques gouttes de {M.reactif(reac).nom.split(' (')[0]}</button>
          <button onClick={() => act(() => setAjoute(false))} style={stylePetitBouton(false, '#334155')}>Tubes propres</button>
        </div>
        <BanqueTests />
      </div>
      <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
        <Section titre={`Tests · ${M.reactif(reac).nom.split(' (')[0]}`} ouvert={ouv.tests} onBascule={() => setOuv(o => ({ ...o, tests: !o.tests }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Échantillon" valeur={ech} onChange={v => act(() => { setEch(v); setAjoute(false); })} options={M.SOLUTIONS.filter(s => !s.temoin).map(s => [s.id, s.nom])} />
            <Choix nom="Réactif" valeur={reac} onChange={v => act(() => { setReac(v); setAjoute(false); })} options={M.REACTIFS.map(r => [r.id, `${r.nom} (${r.f})`])} />
            <Choix nom="Témoin positif (solution connue)" valeur={tem} onChange={v => act(() => { setTem(v); setAjoute(false); })} options={M.SOLUTIONS.filter(s => s.temoin && s.id !== 'eau').map(s => [s.id, s.nom])} />
          </div>
        </Section>
        <Section titre={`Propriétés physiques · ${L.nom}`} ouvert={ouv.phys} onBascule={() => setOuv(o => ({ ...o, phys: !o.phys }))}>
          <Choix nom="Liquide chauffé" valeur={liq} onChange={setLiq} options={M.LIQUIDES.map(l => [l.id, l.nom])} />
          <Curseur nom="Durée de chauffage (s)" valeur={t} onChange={setT} min={0} max={600} pas={20} couleur="#ea580c" />
          <Chauffage pts={pts} />
          <Chips items={[['θ lue', `${nb(pts[pts.length - 1][1], 1)}${NB}°C`, '#ea580c'], ['ρ (table)', `${nb(L.rho, 3)}${NB}g/mL`, BLEU], ['10,0 mL pèsent', `${nb(L.rho * 10, 2)}${NB}g`, '#334155']]} />
        </Section>
      </div>
    </div>);
}

export function SimulationIdt1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suivi, noter] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('idt1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [r, setR] = useState({ faits: [], reac: null, t: 0, pese: 0 });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okTests = TROIS.every(x => r.faits.includes(x));
  const tester = re => setR(o => ({ ...o, reac: re, faits: o.faits.includes(re) ? o.faits : [...o.faits, re] }));

  const ETAPES1 = [
    { id: 'banque', titre: 'Une banque de données de tests',
      texte: <>Pour savoir si une eau contient un ion, on en prélève un peu dans un tube à essais et on ajoute quelques gouttes d’un <strong>réactif</strong>. Si l’ion est présent, il se forme un <strong>précipité</strong> (solide en suspension) de couleur caractéristique. La <strong>banque de données</strong> rassemble ces tests.</>,
      tache: { type: 'qcm', q: 'Quel réactif utiliser pour rechercher les ions sulfate ?', ordreFixe: true, bonne: 1,
        options: ['Le nitrate d’argent', 'Le chlorure de baryum', 'La soude (hydroxyde de sodium)', 'L’oxalate d’ammonium'],
        expl: 'D’après la banque, les ions sulfate SO₄²⁻ donnent un précipité blanc avec le chlorure de baryum (ions Ba²⁺).',
        indice: 'Cherchez la ligne SO₄²⁻ dans la banque de données.' } },
    { id: 'tester', titre: 'Tester une eau de source',
      texte: <>On analyse l’<strong>eau d’une source ferrugineuse</strong> (situation inventée). Faites les trois tests : nitrate d’argent, chlorure de baryum, soude. Chaque test se fait dans un nouveau tube.</>,
      tache: { type: 'action', ok: okTests, consigne: okTests ? '✓ Les trois tests sont faits : vos observations sont dans le tableau.' : `Tests faits : ${r.faits.filter(x => TROIS.includes(x)).length} sur 3.`, attente: null } },
    { id: 'conclure', titre: 'Exploiter les observations',
      texte: <>Comparez vos observations à la banque de données.</>,
      tache: { type: 'qcm', q: 'Quels ions ces tests mettent-ils en évidence dans l’eau de source ?', ordreFixe: true, bonne: 2,
        options: ['Des ions sulfate et des ions fer(II)', 'Des ions chlorure et des ions cuivre(II)', 'Des ions chlorure et des ions fer(III)', 'Seulement des ions fer(III), car la soude donne un précipité'],
        expl: 'Nitrate d’argent : précipité blanc, donc ions chlorure. Chlorure de baryum : rien, pas d’ions sulfate détectables. Soude : précipité rouille, donc ions fer(III).',
        indice: 'Pour chaque test qui donne un précipité, cherchez dans la banque l’ion qui donne cette couleur avec ce réactif.' } },
    { id: 'temoin', titre: 'Le témoin négatif',
      retenirTitre: 'Test de reconnaissance d’un ion', retenir: <><CarteTest /><ul style={ULS}><li>Réactif ajouté à l’échantillon : un précipité de couleur caractéristique signale l’ion.</li><li>On exploite l’observation avec une banque de données.</li></ul></>,
      texte: <>À côté de l’échantillon (eau du robinet), on fait le même test dans un tube d’<strong>eau distillée</strong>, avec le même réactif (nitrate d’argent).</>,
      tache: { type: 'qcm', q: 'À quoi sert le tube d’eau distillée ?', ordreFixe: true, bonne: 0,
        options: ['À montrer que le précipité ne vient ni du réactif ni de l’eau', 'À diluer l’échantillon pour mieux voir le précipité qui se forme', 'À mesurer la quantité d’ions chlorure de l’échantillon', 'À rien : il suffit de regarder le tube de l’échantillon'],
        expl: 'C’est un témoin négatif : sans l’ion recherché, rien ne doit se former. S’il se formait un précipité dans l’eau distillée, le réactif ou la verrerie seraient en cause.',
        indice: 'Que montre un tube qui contient tout, sauf l’ion recherché ?' } },
    { id: 'temoinPlus', titre: 'Choisir un témoin positif',
      texte: <>On veut aussi un <strong>témoin positif</strong> pour le test des ions sulfate (chlorure de baryum) : une solution connue qui contient l’ion recherché, pour vérifier que le test fonctionne. Solutions disponibles :</>,
      tache: { type: 'qcm', q: 'Quelle solution est un témoin positif pertinent ?', ordreFixe: true, bonne: 3,
        options: ['Le chlorure de sodium', 'L’eau distillée', 'Le nitrate de calcium', 'Le sulfate de sodium'],
        expl: 'Le sulfate de sodium contient des ions sulfate et des ions sodium, qui ne réagissent pas avec le chlorure de baryum : le précipité blanc obtenu montre que le test des ions sulfate fonctionne.',
        indice: 'Le témoin positif doit contenir l’ion recherché, ici SO₄²⁻.' } },
    { id: 'limite', titre: 'Pas de précipité : pas d’ion ?',
      retenirTitre: 'Témoins', retenir: <><CarteTemoin /><ul style={ULS}><li>Témoin négatif (sans l’ion) : rien ne doit se former.</li><li>Témoin positif (avec l’ion) : le test doit réussir.</li></ul></>,
      texte: <>Une eau très peu chargée ne donne <strong>aucun précipité</strong> avec le nitrate d’argent, alors que le témoin positif (chlorure de sodium) en donne un.</>,
      tache: { type: 'qcm', q: 'Peut-on conclure que cette eau ne contient aucun ion chlorure ?', ordreFixe: true, bonne: 1,
        options: ['Oui : sans précipité, il n’y a aucun ion chlorure', 'Non : il peut y en avoir trop peu pour le voir', 'Non : le nitrate d’argent ne détecte jamais les ions chlorure dans une eau', 'Oui, puisque le témoin positif a réagi'],
        expl: 'Chaque test a une limite de détection : en dessous d’une certaine concentration, le précipité est invisible. On conclut seulement que la concentration en ions chlorure est inférieure à cette limite.',
        indice: 'Un précipité très peu abondant est-il toujours visible ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez utiliser une banque de données pour exploiter des tests d’ions, choisir un témoin négatif et un témoin positif, et tenir compte de la limite de détection. Parcours suivant : « 2. Température d’ébullition et masse volumique ».</>, tache: null },
  ];

  const ETAPES2 = [
    { id: 'chauffer', titre: 'Chauffer un liquide inconnu',
      texte: <>Un flacon contient un liquide organique pur, inconnu. On le chauffe doucement à reflux, un thermomètre plongé dans le liquide (sous la pression de 1 bar). Faites glisser la durée de chauffage <strong>jusqu’à au moins 400{NB}s</strong>.</>,
      tache: { type: 'action', ok: r.t >= 400, consigne: r.t >= 400 ? '✓ La température ne monte plus : un palier apparaît.' : 'Faites glisser le curseur de la durée.', attente: null } },
    { id: 'teb', titre: 'Lire la température d’ébullition',
      texte: <>Pendant l’ébullition d’une espèce pure, la température reste constante : c’est le <strong>palier</strong>. Sa valeur est la <strong>température d’ébullition</strong> θ<sub>éb</sub>, caractéristique de l’espèce sous une pression donnée.</>,
      tache: { type: 'num', q: 'Quelle température d’ébullition lisez-vous (en °C) ?', unite: '°C', vrai: TEB_LU, tol: 0.015, cs: 2, affiche: v => nb(v, 1), carnet: 'θ éb du liquide inconnu',
        calcul: () => ['Palier horizontal de la courbe', `θéb ≈ ${nb(TEB_LU, 1)} °C`],
        pieges: [[20, 'C’est la température de départ : lisez la hauteur du palier.']],
        expl: `Le palier est vers ${nb(TEB_LU, 1)} °C. La lecture sur la courbe et sur le thermomètre se fait à environ 1,5 °C près : on garde cette incertitude.`,
        indice: 'Lisez sur l’axe vertical la hauteur de la partie horizontale de la courbe.' } },
    { id: 'candidats', titre: 'Les candidats de la table',
      texte: <>Avec l’incertitude de la mesure, on retient θ<sub>éb</sub> entre <strong>78 et 81{NB}°C</strong>. Comparez à la table.</>,
      tache: { type: 'qcm', q: 'Quels liquides de la table restent possibles ?', ordreFixe: true, bonne: 2,
        options: ['Seulement l’éthanol, qui bout à 78 °C', 'L’eau et le méthanol, qui bouillent plus loin', 'L’éthanol, la butanone et le cyclohexane', 'Aucun : la valeur lue n’est pas dans la table du site'],
        expl: 'Éthanol (78 °C), butanone (80 °C) et cyclohexane (81 °C) sont tous compatibles : une seule mesure ne suffit pas à conclure. Il faut une autre propriété physique.',
        indice: 'Repérez toutes les températures comprises entre 78 et 81 °C.' } },
    { id: 'pesee', titre: 'Peser un volume connu',
      retenirTitre: 'Température d’ébullition', retenir: <><CarteEbullition /><ul style={ULS}><li>Espèce pure : palier de température pendant l’ébullition (pression fixée).</li><li>Plusieurs espèces peuvent avoir des θ<sub>éb</sub> voisines.</li></ul></>,
      texte: <>On mesure la <strong>masse volumique</strong> ρ = <span style={{ whiteSpace: 'nowrap' }}>m divisé par V</span>. Pesez la fiole jaugée de 10,0{NB}mL vide et sèche, puis remplie de liquide jusqu’au trait de jauge.</>,
      tache: { type: 'action', ok: r.pese >= 2, consigne: r.pese >= 2 ? `✓ Fiole vide : ${nb(M_VIDE, 2)} g ; fiole pleine : ${nb(M_PLEINE, 2)} g.` : r.pese === 1 ? `Fiole vide : ${nb(M_VIDE, 2)} g. Remplissez-la jusqu’au trait de jauge.` : 'Posez la fiole vide sur la balance.', attente: null } },
    { id: 'rho', titre: 'Calculer la masse volumique',
      texte: <>Fiole vide : <strong>{nb(M_VIDE, 2)}{NB}g</strong> ; fiole pleine : <strong>{nb(M_PLEINE, 2)}{NB}g</strong> ; volume : <strong>10,0{NB}mL</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la masse volumique du liquide (en g/mL) ?', unite: 'g/mL', vrai: RHO, tol: 0.006, cs: 3, carnet: 'ρ du liquide inconnu',
        calcul: () => [`m = ${nb(M_PLEINE, 2)} − ${nb(M_VIDE, 2)} = ${nb(M_PLEINE - M_VIDE, 2)} g`, `ρ = frac(m|V) = frac(${nb(M_PLEINE - M_VIDE, 2)}|10,0) = ${nb(RHO, 3)} g/mL`],
        pieges: [[M_PLEINE / 10, 'Retirez d’abord la masse de la fiole vide.'], [M_PLEINE - M_VIDE, 'Divisez la masse par le volume.'], [10 / (M_PLEINE - M_VIDE), 'Fraction renversée : ρ = m divisé par V.']],
        expl: `m = ${nb(M_PLEINE - M_VIDE, 2)} g, puis ρ = frac(${nb(M_PLEINE - M_VIDE, 2)}|10,0) = ${nb(RHO, 3)} g/mL.`,
        indice: 'Masse du liquide = fiole pleine − fiole vide ; puis ρ = m divisé par V.' } },
    { id: 'identifier', titre: 'Identifier le liquide',
      texte: <>Avec l’incertitude de la pesée et de la fiole, on retient ρ = {nb(RHO, 3)}{NB}g/mL à <strong>0,004{NB}g/mL</strong> près. Les candidats restants sont l’éthanol, la butanone et le cyclohexane.</>,
      tache: { type: 'qcm', q: 'Quel est le liquide inconnu ?', ordreFixe: true, bonne: 1,
        options: ['L’éthanol (0,789 g/mL)', 'La butanone (0,805 g/mL)', 'Le cyclohexane (0,779 g/mL)', 'L’eau, dont la masse volumique est la plus proche de 1'],
        expl: 'Seule la butanone (0,805 g/mL) est compatible avec 0,805 ± 0,004 g/mL. L’éthanol et le cyclohexane sont trop loin. Les deux propriétés ensemble identifient le liquide.',
        indice: 'Quelles masses volumiques sont comprises entre 0,801 et 0,809 g/mL ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Masse volumique', retenir: <><CarteMasseVol /><ul style={ULS}><li>ρ = frac(m|V) : peser un volume connu (fiole jaugée, pipette).</li><li>Identifier : comparer plusieurs propriétés à une table, en tenant compte des incertitudes.</li></ul></>,
      texte: <>Vous savez évaluer une température d’ébullition et une masse volumique, et combiner plusieurs propriétés physiques avec une table pour identifier une espèce. En exploration, testez d’autres eaux et d’autres liquides ; en défi, trouvez les ions d’une eau inconnue.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = () => setDefi({ ...M.tirageDefi(), reac: null, faits: [], coches: [], verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défi</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  const boutonsTests = (onTest, courant, liste = TROIS) => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 8px', justifyContent: 'center' }}>
    {liste.map(re => <button key={re} onClick={() => onTest(re)} aria-pressed={courant === re} style={stylePetitBouton(courant === re, BLEU)}>Tester : {M.reactif(re).nom.split(' (')[0]}</button>)}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'banque') return b(<BanqueTests />);
      if (idE === 'tester' || idE === 'conclure') return b(<>
        <Tubes reac={r.reac} tubes={[{ sol: 'source', neutre: true, titre: 'eau de source', sousTitre: r.reac ? 'nouveau tube' : 'avant le test' }]} />
        {idE === 'tester' && boutonsTests(tester, r.reac)}
        <Resultats sol="source" faits={idE === 'conclure' ? TROIS : r.faits} /><BanqueTests /></>);
      if (idE === 'temoin') return b(<Tubes reac="ag" tubes={[{ sol: 'robinet', titre: 'échantillon', sousTitre: 'eau du robinet' }, { sol: 'eau', titre: 'tube 2', sousTitre: 'eau distillée' }]} />);
      if (idE === 'temoinPlus') return b(<Tubes reac={null} tubes={[{ sol: 'nacl', titre: 'A', sousTitre: 'chlorure de sodium' }, { sol: 'eau', titre: 'B', sousTitre: 'eau distillée' }, { sol: 'cano3', titre: 'C', sousTitre: 'nitrate de calcium' }, { sol: 'na2so4', titre: 'D', sousTitre: 'sulfate de sodium' }]} label="Quatre solutions connues : chlorure de sodium, eau distillée, nitrate de calcium, sulfate de sodium." />);
      if (idE === 'limite') return b(<Tubes reac="ag" tubes={[{ sol: 'trace', titre: 'échantillon', sousTitre: 'eau peu chargée' }, { sol: 'eau', titre: 'témoin −', sousTitre: 'eau distillée' }, { sol: 'nacl', titre: 'témoin +', sousTitre: 'chlorure de sodium' }]} />);
      return b(<BanqueTests />);
    }
    const pts = M.chauffage(INC, 600, 20, DEC);
    if (idE === 'chauffer') return b(<><Chauffage pts={pts.filter(([u]) => u <= r.t)} />
      <div style={{ margin: '4px 8px' }}><Curseur nom="Durée de chauffage (s)" valeur={r.t} onChange={v => set('t', v)} min={0} max={600} pas={20} couleur="#ea580c" /></div></>);
    if (idE === 'teb') return b(<Chauffage pts={pts} />);
    if (idE === 'candidats') return b(<><Chauffage pts={pts} repere={TEB_LU} /><TableLiquides /></>);
    if (idE === 'pesee') return b(<><Pesee m={r.pese === 0 ? null : r.pese === 1 ? M_VIDE : M_PLEINE} plein={r.pese >= 2} />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 8px', justifyContent: 'center' }}>
        <button onClick={() => set('pese', 1)} disabled={r.pese >= 1} style={stylePetitBouton(r.pese >= 1, BLEU)}>Peser la fiole vide</button>
        <button onClick={() => set('pese', 2)} disabled={r.pese !== 1} style={stylePetitBouton(r.pese >= 2, BLEU)}>Remplir au trait et peser</button>
        <button onClick={() => set('pese', 0)} style={stylePetitBouton(false, '#334155')}>Recommencer</button></div></>);
    if (idE === 'rho') return b(<Pesee m={M_PLEINE} plein />);
    return b(<TableLiquides marque={l => l.teb >= 78 && l.teb <= 81} />);
  }

  // ---------- défi ----------
  const SD = defi && { ions: defi.ions };
  const vrais = defi ? M.ionsDetectables(SD) : [];
  const toutOk = defi && vrais.length === defi.coches.length && vrais.every(i => defi.coches.includes(i));
  const majD = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => { setDefi(d => ({ ...d, verifie: true })); noter(toutOk); };
  const manque = defi ? vrais.filter(i => !defi.coches.includes(i)) : [], enTrop = defi ? defi.coches.filter(i => !vrais.includes(i)) : [];
  const voletDefi = defi && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : quels ions dans cette eau ?</div>
    <div style={{ ...lbl, marginBottom: 6 }}>Une eau inconnue contient un ou deux des ions de la banque de données. Faites les tests utiles (un nouveau tube à chaque fois), puis cochez les ions présents.</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6 }}>
      {M.IONS.map(i => <label key={i.id} style={{ fontSize: 15, display: 'flex', gap: 6, alignItems: 'center', minHeight: 40 }}>
        <input type="checkbox" checked={defi.coches.includes(i.id)} onChange={ev => majD({ coches: ev.target.checked ? [...defi.coches, i.id] : defi.coches.filter(x => x !== i.id) })} style={{ width: 22, height: 22 }} />{i.f} <span style={{ color: KIT.txt2, fontSize: 13.5 }}>({i.nom.replace('ion ', '')})</span></label>)}
    </div>
    <IndiceDefi cache={toutOk && defi.verifie}>Un test par réactif suffit : nitrate d’argent (Cl⁻), chlorure de baryum (SO₄²⁻), soude (Cu²⁺, Fe²⁺, Fe³⁺ selon la couleur), oxalate d’ammonium (Ca²⁺).</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: toutOk ? '#15803d' : '#dc2626' }}>
      {toutOk ? `✓ Bravo : ${vrais.map(i => M.ion(i).f).join(' et ')}.` : <ul style={{ margin: 0, paddingLeft: 18 }}>
        {enTrop.length > 0 && <li>{enTrop.map(i => M.ion(i).f).join(', ')} : aucun test ne le montre. {enTrop.some(i => !defi.faits.includes(M.ion(i).reactif)) ? 'Avez-vous fait le test correspondant ?' : 'Relisez la couleur du précipité dans la banque.'}</li>}
        {manque.length > 0 && <li>Il manque {manque.length > 1 ? 'deux ions' : 'un ion'}. {manque.some(i => !defi.faits.includes(M.ion(i).reactif)) ? 'Faites tous les tests de la banque.' : 'Un de vos tests a donné un précipité : lequel ?'}</li>}</ul>}</div>}
    {defi.verifie && !toutOk && <VoirCorrection>Ions présents : {vrais.map(i => `${M.ion(i).f} (${M.reactif(M.ion(i).reactif).nom.split(' (')[0]} : ${M.ion(i).obs})`).join(' ; ')}.</VoirCorrection>}
  </div>);
  const sceneDefi = defi && (<>
    <Tubes reac={defi.reac} tubes={[{ sol: SD, neutre: true, titre: 'eau inconnue', sousTitre: defi.reac ? 'nouveau tube' : 'avant le test' }, { sol: 'eau', titre: 'témoin −', sousTitre: 'eau distillée' }]} />
    {boutonsTests(re => setDefi(d => ({ ...d, reac: re, faits: d.faits.includes(re) ? d.faits : [...d.faits, re], verifie: false })), defi.reac, ['ag', 'ba', 'oh', 'ox'])}
    <Resultats sol={SD} faits={defi.faits} /><BanqueTests />
  </>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Banque de tests simplifiée</strong> : seuls six ions sont recherchés et chaque réactif ne réagit qu’avec les ions indiqués. En réalité, d’autres ions peuvent aussi précipiter (par exemple le carbonate avec le baryum, le magnésium avec la soude) : c’est pourquoi on utilise des témoins et plusieurs tests.</li>
      <li><strong>Limite de détection</strong> : un précipité n’est visible qu’au-dessus d’une concentration seuil, fixée ici entre 2 × 10⁻⁴ et 5 × 10⁻⁴ mol/L selon l’ion (ordres de grandeur). L’abondance dessinée croît avec la concentration.</li>
      <li><strong>Échantillons</strong> : eaux inventées (compositions plausibles, non mesurées). Le fer d’une eau de source est supposé à l’état fer(III).</li>
      <li><strong>Température d’ébullition</strong> : liquide pur, pression 1 bar ; lecture du thermomètre et de la courbe à environ 1,5 °C près ; légères fluctuations sur le palier ; puissance de chauffe supposée constante, courbe schématique.</li>
      <li><strong>Masse volumique</strong> : valeurs des tables à 20 °C ; incertitude retenue (0,004 g/mL) d’après la tolérance de la fiole jaugée, la résolution de la balance (0,01 g) et le remplissage au trait ; on ne la calcule pas ici.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Eau du robinet : quels ions détectez-vous avec chaque réactif ? Quel témoin positif choisir pour chaque test ?</li>
        <li>Eau très peu chargée : le témoin positif réagit-il ? Que peut-on conclure ?</li>
        <li>Le chlorure de fer(III) est-il un bon témoin positif pour les ions fer(III) ? et pour les ions chlorure ?</li>
        <li>Chauffez l’éthanol, puis le cyclohexane : pourrait-on les distinguer avec ce seul thermomètre ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Test d’un ion : réactif → précipité caractéristique, comparé à une banque de données.</li>
        <li>Témoin négatif (sans l’ion) et témoin positif (avec l’ion) pour valider le test.</li>
        <li>Pas de précipité : concentration inférieure à la limite de détection, pas forcément nulle.</li>
        <li>Espèce pure : palier de température à l’ébullition ; ρ = frac(m|V).</li>
        <li>Identifier : comparer plusieurs propriétés à une table, avec les incertitudes.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .idt1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .idt1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .idt1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .idt1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .idt1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        @keyframes idt1p { 0% { opacity: .9; } 70% { opacity: .1; } 100% { opacity: .9; } }
        .idt1-pulse { animation: idt1p 1.6s ease-in-out infinite; }
        @keyframes idt1c { 0% { transform: translateY(-40px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        .idt1-chute { animation: idt1c 1.2s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .idt1-pulse, .idt1-chute { animation: none; } .idt1-pulse { opacity: .5; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Identifier une espèce : tests d’ions, témoins, température d’ébullition et masse volumique</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Détecter un <strong>ion</strong> avec un réactif et une <strong>banque de données</strong>, choisir des <strong>témoins</strong>, puis identifier un liquide par sa <strong>température d’ébullition</strong> et sa <strong>masse volumique</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Tests d’ions et témoins'], [2, '2. Température d’ébullition et masse volumique']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`idt1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.eau`} etat={suivi} /></div>}</div> : null}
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
